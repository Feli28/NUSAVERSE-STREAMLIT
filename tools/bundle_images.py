"""Pack local NusaQuest images into the Streamlit component's JS module."""
import base64
import json
from pathlib import Path

FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
CONTENT_TYPES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
paths = [FRONTEND / "logo.png", *sorted((FRONTEND / "assets").rglob("*"))]
images = {}
for path in paths:
    if path.is_file() and path.suffix.lower() in CONTENT_TYPES:
        file_type = CONTENT_TYPES[path.suffix.lower()]
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        images[path.relative_to(FRONTEND).as_posix()] = f"data:{file_type};base64,{encoded}"

source = (
    "const images = " + json.dumps(images, separators=(",", ":")) + ";\n\n"
    "export function imageAsset(path) {\n"
    "  return Object.hasOwn(images, path) ? images[path] : './' + path;\n"
    "}\n"
)
(FRONTEND / "image-assets.js").write_text(source, encoding="utf-8")
