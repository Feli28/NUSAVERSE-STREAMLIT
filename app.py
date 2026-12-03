"""Streamlit host for the existing NUSAVERSE interface."""
import base64
import binascii
import logging
import os
import re
from io import BytesIO
from pathlib import Path
from threading import BoundedSemaphore

import httpx
import streamlit as st
import streamlit.components.v1 as components
from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parent
LIMIT = 5 * 1024 * 1024
ANTRO_MAX_IMAGE_SIDE = 1600
Image.MAX_IMAGE_PIXELS = 12_000_000
log = logging.getLogger(__name__)
nusaverse = components.declare_component("nusaverse_ui", path=str(ROOT / "frontend"))


@st.cache_resource
def inference_slot():
    return BoundedSemaphore(1)


def setting(name):
    if name in os.environ:
        return os.environ[name]
    try:
        return str(st.secrets.get(name, ""))
    except FileNotFoundError:
        return ""


def failure(status, message):
    return {"status": status, "error": message}


def handle_sign_in(message, supabase_url, public_key):
    username = message.get("username")
    password = message.get("password")
    invalid = failure(401, "Incorrect username or password.")
    unavailable = failure(503, "Sign-in is temporarily unavailable.")
    if not isinstance(username, str) or not re.fullmatch(r"[A-Za-z0-9_.]{3,30}", username):
        return invalid
    if not isinstance(password, str) or not password or len(password) > 1024:
        return invalid

    secret = setting("SUPABASE_SERVER_KEY")
    if not secret:
        log.error("SUPABASE_SERVER_KEY is required for username sign-in")
        return unavailable
    service_headers = {"apikey": secret}
    if secret.startswith("eyJ"):
        service_headers["Authorization"] = f"Bearer {secret}"
    base_url = supabase_url.rstrip("/")
    try:
        lookup = httpx.post(
            f"{base_url}/rest/v1/rpc/resolve_login_email",
            headers=service_headers,
            json={"p_username": username},
            timeout=5,
        )
        if lookup.status_code == 204:
            return invalid
        if lookup.status_code != 200:
            log.warning("Username lookup returned HTTP %s", lookup.status_code)
            return unavailable
        email = lookup.json()
        if not isinstance(email, str) or not email:
            return invalid
        login = httpx.post(
            f"{base_url}/auth/v1/token",
            params={"grant_type": "password"},
            headers={"apikey": public_key},
            json={"email": email, "password": password},
            timeout=8,
        )
        if login.status_code == 429:
            return failure(429, "Too many sign-in attempts. Please try again later.")
        if login.status_code >= 500:
            return unavailable
        if login.status_code != 200:
            return invalid
        tokens = login.json()
        if not isinstance(tokens, dict) or not all(
            isinstance(tokens.get(name), str) and tokens[name] for name in ("access_token", "refresh_token")
        ):
            return unavailable
        return {"status": 200, "access_token": tokens["access_token"], "refresh_token": tokens["refresh_token"]}
    except (httpx.RequestError, ValueError):
        log.warning("Username sign-in service could not complete a request")
        return unavailable


def handle_prediction(message, supabase_url, key):
    token = message.get("token")
    encoded = message.get("image")
    if not isinstance(token, str) or not token or len(token) > 8192:
        return failure(401, "Your session has expired. Please sign in again.")
    if not isinstance(encoded, str) or len(encoded) > 4 * ((LIMIT + 2) // 3):
        return failure(413, "Choose an image up to 5 MB.")

    try:
        auth = httpx.get(
            f"{supabase_url.rstrip('/')}/auth/v1/user",
            headers={"apikey": key, "Authorization": "Bearer " + token},
            timeout=5,
        )
    except httpx.RequestError:
        return failure(503, "The sign-in service is temporarily unavailable.")
    if auth.status_code != 200:
        return failure(401, "Your session has expired. Please sign in again.")

    try:
        raw = base64.b64decode(encoded, validate=True)
        if len(raw) > LIMIT:
            return failure(413, "Choose an image up to 5 MB.")
        with Image.open(BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as original:
            if original.width * original.height > Image.MAX_IMAGE_PIXELS:
                return failure(413, "Choose an image with a lower resolution.")
            image = ImageOps.exif_transpose(original).convert("RGB")
    except (binascii.Error, UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        return failure(400, "Choose a valid JPG, PNG, or WebP photo.")

    slot = inference_slot()
    if not slot.acquire(blocking=False):
        return failure(429, "The detection service is busy. Please try again.")
    try:
        from inference import load_models, load_mtcnn, predict_faces

        # Match the preprocessing used by the original Antro app.
        longest_side = max(image.size)
        if longest_side > ANTRO_MAX_IMAGE_SIDE:
            scale = ANTRO_MAX_IMAGE_SIDE / longest_side
            size = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
            image = image.resize(size, Image.Resampling.LANCZOS)

        faces = predict_faces(image, load_models(), load_mtcnn())
        return {
            "status": 200,
            "width": image.width,
            "height": image.height,
            "faces": [
                {
                    "box": face["box"].tolist(),
                    "detection_confidence": face["detection_confidence"],
                    "prediction": face["prediction"],
                    "error": "Face features could not be processed." if face["error"] else None,
                }
                for face in faces
            ],
        }
    except FileNotFoundError:
        log.exception("Missing Antro model asset")
        return failure(503, "The Antro model files are missing on the server.")
    except Exception:
        log.exception("Antro prediction failed")
        return failure(500, "The photo could not be analyzed. Please try again.")
    finally:
        slot.release()


def main():
    st.set_page_config(page_title="NUSAVERSE", layout="wide", initial_sidebar_state="collapsed")
    st.markdown(
        """<style>
        [data-testid="stHeader"], [data-testid="stToolbar"] {display:none}
        [data-testid="stMainBlockContainer"] {max-width:none;padding:0}
        iframe[title$="nusaverse_ui"] {display:block;width:100%;border:0}
        @media (max-width: 649px), (hover: none) and (pointer: coarse) {
          iframe[title$="nusaverse_ui"] {
            position: fixed;
            z-index: 10;
            top: 0;
            left: 0;
            height: 100vh !important;
            height: 100dvh !important;
          }
        }
        </style>""",
        unsafe_allow_html=True,
    )
    url = setting("SUPABASE_URL")
    key = setting("SUPABASE_PUBLIC_KEY")
    public_url = setting("PUBLIC_APP_URL")
    if not url or not key:
        st.warning("Set SUPABASE_URL and SUPABASE_PUBLIC_KEY in Streamlit Secrets first.")
        return

    response = st.session_state.get("component_response")
    request = nusaverse(
        config={"supabaseUrl": url, "supabasePublicKey": key, "publicAppUrl": public_url},
        response=response,
        default=None,
        key="main_ui",
    )
    if request is None:
        if response:
            del st.session_state.component_response
            st.rerun()
        return
    if not isinstance(request, dict) or request.get("type") not in ("predict", "sign-in"):
        return
    request_id = request.get("id")
    if not isinstance(request_id, str) or not request_id or len(request_id) > 64:
        return
    if response and response["id"] == request_id:
        return
    handler = handle_sign_in if request["type"] == "sign-in" else handle_prediction
    st.session_state.component_response = {"id": request_id, **handler(request, url, key)}
    st.rerun()


if __name__ == "__main__":
    main()
