"""
Shared helper utilities: file validation, id generation, image encode/decode,
and detection-summary aggregation.
"""
import base64
import uuid
from pathlib import Path
from typing import List, Dict, Any, Tuple

import numpy as np
import cv2
from fastapi import UploadFile, HTTPException

from app.config import settings


def validate_image(file: UploadFile, size_bytes: int) -> None:
    ext = Path(file.filename).suffix.lower()
    if ext not in settings.ALLOWED_IMAGE_EXT:
        raise HTTPException(status_code=400, detail=f"Invalid image type '{ext}'. Allowed: {sorted(settings.ALLOWED_IMAGE_EXT)}")
    if size_bytes == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if size_bytes > settings.MAX_IMAGE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"Image exceeds max size of {settings.MAX_IMAGE_SIZE_MB}MB.")


def validate_video(file: UploadFile, size_bytes: int) -> None:
    ext = Path(file.filename).suffix.lower()
    if ext not in settings.ALLOWED_VIDEO_EXT:
        raise HTTPException(status_code=400, detail=f"Invalid video type '{ext}'. Allowed: {sorted(settings.ALLOWED_VIDEO_EXT)}")
    if size_bytes == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if size_bytes > settings.MAX_VIDEO_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"Video exceeds max size of {settings.MAX_VIDEO_SIZE_MB}MB.")


def safe_filename(original_name: str) -> str:
    ext = Path(original_name).suffix.lower()
    return f"{uuid.uuid4().hex}{ext}"


def summarize_detections(detections: List[Dict[str, Any]]) -> Tuple[Dict[str, int], int]:
    """Aggregate a list of detections into {label: count} plus a total count."""
    summary: Dict[str, int] = {}
    for det in detections:
        summary[det["label"]] = summary.get(det["label"], 0) + 1
    return summary, len(detections)


def decode_base64_image(data_url: str) -> np.ndarray:
    """Decode a base64 (optionally data-URL-prefixed) JPEG/PNG string into a BGR numpy frame."""
    if "," in data_url:
        data_url = data_url.split(",", 1)[1]
    try:
        img_bytes = base64.b64decode(data_url)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image payload.")
    np_arr = np.frombuffer(img_bytes, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if frame is None:
        raise HTTPException(status_code=400, detail="Could not decode image frame.")
    return frame


def encode_frame_to_base64(frame: np.ndarray) -> str:
    ok, buffer = cv2.imencode(".jpg", frame)
    if not ok:
        raise HTTPException(status_code=500, detail="Failed to encode output frame.")
    return "data:image/jpeg;base64," + base64.b64encode(buffer).decode("utf-8")
