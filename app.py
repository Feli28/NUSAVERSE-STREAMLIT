"""Streamlit host for the existing NUSAVERSE interface."""
import base64
import binascii
import logging
import os
from io import BytesIO
from pathlib import Path
from threading import BoundedSemaphore

import httpx
import streamlit as st
import streamlit.components.v1 as components
from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parent
LIMIT = 5 * 1024 * 1024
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

    response = st.session_state.get("detect_response")
    request = nusaverse(
        config={"supabaseUrl": url, "supabasePublicKey": key, "publicAppUrl": public_url},
        response=response,
        default=None,
        key="main_ui",
    )
    if not isinstance(request, dict) or request.get("type") != "predict":
        return
    request_id = request.get("id")
    if not isinstance(request_id, str) or not request_id or len(request_id) > 64:
        return
    if response and response["id"] == request_id:
        return
    st.session_state.detect_response = {
        "id": request_id,
        **handle_prediction(request, url, key),
    }
    st.rerun()


if __name__ == "__main__":
    main()
