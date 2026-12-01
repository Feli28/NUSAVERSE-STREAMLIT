from functools import lru_cache
from pathlib import Path

import cv2
import joblib
import numpy as np
from facenet_pytorch import MTCNN
from PIL import Image

from feature_extraction import detect_landmarks, extract_antropometri22

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

IMAGE_SIZE = (510, 510)
DETECTION_THRESHOLD = 0.95

ANTRO_MODEL_PATH = MODEL_DIR / "antro_own_1738_svm.pkl"
ANTRO_SCALER_PATH = MODEL_DIR / "antro_own_1738_scaler.pkl"

@lru_cache(maxsize=1)
def load_models():
    for path in (ANTRO_MODEL_PATH, ANTRO_SCALER_PATH):
        if not path.is_file():
            raise FileNotFoundError(f"File model tidak ditemukan: {path}")
        if path.stat().st_size == 0:
            raise ValueError(f"File model kosong: {path}")

    model = joblib.load(ANTRO_MODEL_PATH)
    scaler = joblib.load(ANTRO_SCALER_PATH)
    if not hasattr(model, "predict") or not hasattr(scaler, "transform"):
        raise TypeError("Model atau scaler antropometri tidak valid.")
    return model, scaler


@lru_cache(maxsize=1)
def load_mtcnn():
    return MTCNN(
        keep_all=True,
        device="cpu",
    )


# =========================================================
# 3. DETEKSI WAJAH
# =========================================================

def detect_face_boxes(
    image_pil,
    mtcnn,
    threshold=DETECTION_THRESHOLD,
):

    image_pil = image_pil.convert("RGB")

    boxes, probabilities = mtcnn.detect(image_pil)

    if boxes is None or probabilities is None:
        return []

    detections = []

    for box, probability in zip(boxes, probabilities):

        if box is None or probability is None:
            continue

        box = np.asarray(box, dtype=np.float64)
        probability = float(probability)

        if box.shape != (4,) or not np.isfinite(box).all():
            continue

        if (
            not np.isfinite(probability)
            or probability < threshold
        ):
            continue

        x1, y1, x2, y2 = box

        if x2 > x1 and y2 > y1:
            detections.append((box, probability))

    # Urutkan wajah dari kiri ke kanan.
    detections.sort(key=lambda item: item[0][0])

    return detections


# =========================================================
# 4. CROP WAJAH
# =========================================================

def crop_face_from_box(image_pil, box):

    image_pil = image_pil.convert("RGB")

    image_width, image_height = image_pil.size

    x1, y1, x2, y2 = map(float, box)

    box_width = x2 - x1
    box_height = y2 - y1

    if box_width <= 0 or box_height <= 0:
        raise ValueError(
            "Bounding box wajah tidak valid."
        )

    center_x = x1 + box_width / 2

    center_y = (
        y1
        + box_height / 2
        + box_height * 0.05
    )

    half_side = max(
        box_width,
        box_height,
    ) * 0.95 / 2

    left = max(
        0,
        int(round(center_x - half_side)),
    )

    top = max(
        0,
        int(round(center_y - half_side)),
    )

    right = min(
        image_width,
        int(round(center_x + half_side)),
    )

    bottom = min(
        image_height,
        int(round(center_y + half_side)),
    )

    if right <= left or bottom <= top:
        raise ValueError(
            "Hasil crop wajah kosong atau tidak valid."
        )

    cropped = image_pil.crop(
        (left, top, right, bottom)
    )

    return cropped.resize(
        IMAGE_SIZE,
        Image.Resampling.LANCZOS,
    )


# =========================================================
# 5. PREDIKSI ANTROPOMETRI 22 FITUR
# =========================================================

def predict_antro(image_bgr, model, scaler):

    landmarks_list = detect_landmarks(image_bgr)

    if not landmarks_list:
        raise ValueError(
            "MediaPipe gagal mendeteksi landmark wajah."
        )

    features = np.asarray(
        extract_antropometri22(landmarks_list[0]),
        dtype=np.float32,
    ).reshape(1, -1)

    if features.shape[1] != 22:
        raise ValueError(
            "Model antropometri memerlukan 22 fitur, "
            f"ditemukan {features.shape[1]}."
        )

    if not np.isfinite(features).all():
        raise ValueError(
            "Fitur antropometri mengandung NaN atau infinity."
        )

    features_scaled = scaler.transform(features)

    prediction = model.predict(features_scaled)[0]

    # Mengikuti repository lama:
    # hasil predict ditampilkan secara langsung.
    return str(prediction)


# =========================================================
# 6. PREDIKSI SETIAP WAJAH
# =========================================================

def predict_faces(image_pil, models, mtcnn):
    antro_model, antro_scaler = models

    detections = detect_face_boxes(
        image_pil,
        mtcnn,
    )

    results = []

    for index, (box, detection_probability) in enumerate(
        detections,
        start=1,
    ):

        result = {
            "index": index,
            "box": box,
            "detection_confidence": detection_probability,
            "crop": None,
            "prediction": None,
            "error": None,
        }

        try:

            cropped = crop_face_from_box(
                image_pil,
                box,
            )

            image_bgr = cv2.cvtColor(
                np.asarray(cropped),
                cv2.COLOR_RGB2BGR,
            )

            prediction = predict_antro(image_bgr, antro_model, antro_scaler)

            result["crop"] = cropped
            result["prediction"] = prediction

        except Exception as exc:

            result["error"] = str(exc)

        results.append(result)

    return results
