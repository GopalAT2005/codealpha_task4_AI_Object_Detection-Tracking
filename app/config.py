"""
Application configuration for the AI Object Detection & Tracking backend.
Values can be overridden via environment variables / .env file.
"""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings:
    APP_NAME: str = " AI Object Detection & Tracking API"
    APP_VERSION: str = "1.0.0"

    # Directories
    UPLOAD_DIR: Path = BASE_DIR / os.getenv("UPLOAD_DIR", "uploads")
    OUTPUT_DIR: Path = BASE_DIR / os.getenv("OUTPUT_DIR", "outputs")
    MODELS_DIR: Path = BASE_DIR / os.getenv("MODELS_DIR", "models")
    DB_PATH: Path = BASE_DIR / os.getenv("DB_PATH", "detection_history.db")

    # YOLO
    YOLO_MODEL_NAME: str = os.getenv("YOLO_MODEL_NAME", "yolov8n.pt")
    CONFIDENCE_THRESHOLD: float = float(os.getenv("CONFIDENCE_THRESHOLD", "0.35"))
    IOU_THRESHOLD: float = float(os.getenv("IOU_THRESHOLD", "0.45"))

    # Tracking
    TRACKER_TYPE: str = os.getenv("TRACKER_TYPE", "deepsort-lite")  # bytetrack | deepsort-lite

    # Upload constraints
    ALLOWED_IMAGE_EXT = {".jpg", ".jpeg", ".png"}
    ALLOWED_VIDEO_EXT = {".mp4", ".avi"}
    MAX_IMAGE_SIZE_MB = int(os.getenv("MAX_IMAGE_SIZE_MB", "15"))
    MAX_VIDEO_SIZE_MB = int(os.getenv("MAX_VIDEO_SIZE_MB", "200"))

    # CORS
    ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

    # Objects of interest (COCO class names supported by this app)
    SUPPORTED_CLASSES = {
        "person", "car", "truck", "bus", "bicycle", "motorcycle", "dog", "cat",
        "bottle", "chair", "laptop", "cell phone", "backpack", "traffic light", "stop sign"
    }


settings = Settings()

for d in (settings.UPLOAD_DIR, settings.OUTPUT_DIR, settings.MODELS_DIR):
    d.mkdir(parents=True, exist_ok=True)
