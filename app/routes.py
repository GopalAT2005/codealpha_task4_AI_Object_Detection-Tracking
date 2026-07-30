"""
All REST API endpoints for the AI Object Detection & Tracking backend.
"""
import time
import uuid
from pathlib import Path
from typing import Dict

import cv2
import numpy as np
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

from app.config import settings
from app.detector import detector
from app.tracker import new_tracker
from app import database, utils

router = APIRouter()

# One tracker instance kept per live-camera "session" (keyed by session id)
_live_sessions: Dict[str, "SessionState"] = {}


class SessionState:
    def __init__(self):
        self.tracker = new_tracker()
        self.frame_count = 0
        self.total_objects = 0
        self.last_ts = time.time()
        self.fps = 0.0


class LiveFramePayload(BaseModel):
    session_id: str
    image: str  # base64 data URL


@router.get("/")
def root():
    return {
        "message": "CodeAlpha AI Object Detection & Tracking API",
        "docs": "/docs",
        "version": settings.APP_VERSION,
    }


@router.get("/stats")
def get_stats():
    return database.get_stats()


@router.post("/detect-image")
async def detect_image(file: UploadFile = File(...)):
    contents = await file.read()
    utils.validate_image(file, len(contents))

    np_arr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if frame is None:
        raise HTTPException(status_code=400, detail="Could not decode uploaded image.")

    detections = detector.predict(frame)
    output_frame = detector.draw_detections(frame, detections)

    out_name = utils.safe_filename(file.filename)
    out_path = settings.OUTPUT_DIR / out_name
    cv2.imwrite(str(out_path), output_frame)

    summary, total = utils.summarize_detections(detections)
    entry = database.add_history_entry(file.filename, out_name, "image", summary, total)

    return {
        "success": True,
        "detections": detections,
        "objects_summary": summary,
        "total_objects": total,
        "output_image": utils.encode_frame_to_base64(output_frame),
        "download_url": f"/download/{out_name}",
        "history_id": entry["id"],
    }


@router.post("/detect-video")
async def detect_video(file: UploadFile = File(...)):
    contents = await file.read()
    utils.validate_video(file, len(contents))

    in_name = utils.safe_filename(file.filename)
    in_path = settings.UPLOAD_DIR / in_name
    with open(in_path, "wb") as f:
        f.write(contents)

    cap = cv2.VideoCapture(str(in_path))
    if not cap.isOpened():
        raise HTTPException(status_code=400, detail="Could not open uploaded video.")

    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    out_name = f"{Path(in_name).stem}_processed.mp4"
    out_path = settings.OUTPUT_DIR / out_name
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(str(out_path), fourcc, fps, (width, height))

    tracker = new_tracker()
    aggregate_summary: Dict[str, int] = {}
    unique_track_ids = set()
    frame_idx = 0

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        detections = tracker.track_frame(frame)
        for det in detections:
            aggregate_summary[det["label"]] = aggregate_summary.get(det["label"], 0) + 1
            if det.get("track_id") is not None:
                unique_track_ids.add((det["label"], det["track_id"]))
        output_frame = detector.draw_detections(frame, detections)
        writer.write(output_frame)
        frame_idx += 1

    cap.release()
    writer.release()

    total_unique_objects = len(unique_track_ids) if unique_track_ids else sum(aggregate_summary.values())
    entry = database.add_history_entry(file.filename, out_name, "video", aggregate_summary, total_unique_objects)

    return {
        "success": True,
        "frames_processed": frame_idx,
        "total_frames": total_frames,
        "objects_summary": aggregate_summary,
        "total_unique_objects": total_unique_objects,
        "download_url": f"/download/{out_name}",
        "history_id": entry["id"],
    }


@router.post("/live-session/start")
def start_live_session():
    session_id = uuid.uuid4().hex
    _live_sessions[session_id] = SessionState()
    return {"session_id": session_id}


@router.post("/live-session/stop")
def stop_live_session(session_id: str):
    _live_sessions.pop(session_id, None)
    return {"success": True}


@router.post("/live-frame")
def live_frame(payload: LiveFramePayload):
    session = _live_sessions.get(payload.session_id)
    if session is None:
        session = SessionState()
        _live_sessions[payload.session_id] = session

    frame = utils.decode_base64_image(payload.image)
    detections = session.tracker.track_frame(frame)
    output_frame = detector.draw_detections(frame, detections)

    session.frame_count += 1
    now = time.time()
    elapsed = now - session.last_ts
    if elapsed > 0:
        session.fps = round(1.0 / elapsed, 1)
    session.last_ts = now
    session.total_objects = len(detections)

    summary, total = utils.summarize_detections(detections)

    return {
        "success": True,
        "image": utils.encode_frame_to_base64(output_frame),
        "detections": detections,
        "objects_summary": summary,
        "total_objects": total,
        "fps": session.fps,
    }


@router.get("/history")
def get_history():
    return database.get_all_history()


@router.get("/download/{filename}")
def download_file(filename: str):
    safe_name = Path(filename).name  # strip any path traversal attempt
    file_path = settings.OUTPUT_DIR / safe_name
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found.")
    return FileResponse(str(file_path), filename=safe_name)


@router.delete("/history/{entry_id}")
def delete_history(entry_id: int):
    entry = database.get_history_entry(entry_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="History entry not found.")

    out_path = settings.OUTPUT_DIR / entry["output_filename"]
    if out_path.exists():
        out_path.unlink()

    deleted = database.delete_history_entry(entry_id)
    return {"success": deleted}
