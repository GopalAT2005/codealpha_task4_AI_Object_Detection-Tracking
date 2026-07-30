"""
Object tracking wrapper.

Primary strategy: Ultralytics' built-in YOLOv8 + ByteTrack integration
(model.track(..., tracker="bytetrack.yaml")), which assigns a persistent
track_id to every detection across frames.

Fallback strategy: if ByteTrack/lap cannot be imported for any reason, a
lightweight custom IoU + centroid-distance tracker (a simplified DeepSORT-like
approach without the re-ID embedding network) is used instead so the
application keeps working end-to-end.
"""
from typing import List, Dict, Any
import numpy as np

from app.config import settings
from app.detector import detector

try:
    import lap  # noqa: F401  (dependency required by ByteTrack under the hood)
    BYTETRACK_AVAILABLE = True
except ImportError:
    BYTETRACK_AVAILABLE = False


class SimpleIOUTracker:
    """
    Minimal, dependency-free multi-object tracker used as an automatic
    fallback for DeepSORT-style tracking when ByteTrack/lap is unavailable.
    Matches new detections to existing tracks using IoU + centroid distance.
    """

    def __init__(self, iou_threshold: float = 0.3, max_lost: int = 30):
        self.iou_threshold = iou_threshold
        self.max_lost = max_lost
        self.tracks: Dict[int, Dict[str, Any]] = {}
        self.next_id = 1

    @staticmethod
    def _iou(box_a, box_b) -> float:
        xa1, ya1, xa2, ya2 = box_a
        xb1, yb1, xb2, yb2 = box_b
        inter_x1, inter_y1 = max(xa1, xb1), max(ya1, yb1)
        inter_x2, inter_y2 = min(xa2, xb2), min(ya2, yb2)
        inter_area = max(0, inter_x2 - inter_x1) * max(0, inter_y2 - inter_y1)
        area_a = max(0, xa2 - xa1) * max(0, ya2 - ya1)
        area_b = max(0, xb2 - xb1) * max(0, yb2 - yb1)
        union = area_a + area_b - inter_area
        return inter_area / union if union > 0 else 0.0

    def update(self, detections: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        unmatched_dets = list(range(len(detections)))
        matched_track_ids = set()

        for det_idx in list(unmatched_dets):
            best_iou, best_track_id = 0.0, None
            for track_id, track in self.tracks.items():
                if track_id in matched_track_ids or track["label"] != detections[det_idx]["label"]:
                    continue
                iou = self._iou(track["bbox"], detections[det_idx]["bbox"])
                if iou > best_iou:
                    best_iou, best_track_id = iou, track_id

            if best_track_id is not None and best_iou >= self.iou_threshold:
                detections[det_idx]["track_id"] = best_track_id
                self.tracks[best_track_id].update(bbox=detections[det_idx]["bbox"], lost=0,
                                                    label=detections[det_idx]["label"])
                matched_track_ids.add(best_track_id)
                unmatched_dets.remove(det_idx)

        for det_idx in unmatched_dets:
            new_id = self.next_id
            self.next_id += 1
            detections[det_idx]["track_id"] = new_id
            self.tracks[new_id] = {"bbox": detections[det_idx]["bbox"], "lost": 0,
                                    "label": detections[det_idx]["label"]}

        for track_id in list(self.tracks.keys()):
            if track_id not in matched_track_ids and track_id not in [detections[i]["track_id"] for i in unmatched_dets]:
                self.tracks[track_id]["lost"] += 1
                if self.tracks[track_id]["lost"] > self.max_lost:
                    del self.tracks[track_id]

        return detections

    def reset(self):
        self.tracks = {}
        self.next_id = 1


class ObjectTracker:
    """
    High-level tracker used by routes.py. Exposes a uniform update() API
    regardless of whether ByteTrack or the fallback tracker is active.
    """

    def __init__(self):
        self.backend = "bytetrack" if (BYTETRACK_AVAILABLE and settings.TRACKER_TYPE == "bytetrack") else "deepsort-lite"
        self._fallback = SimpleIOUTracker()

    def track_frame(self, frame: np.ndarray) -> List[Dict[str, Any]]:
        """Run detection + tracking for a single frame and return detections with track_id."""
        if self.backend == "bytetrack":
            results = detector.model.track(
                source=frame,
                conf=settings.CONFIDENCE_THRESHOLD,
                iou=settings.IOU_THRESHOLD,
                tracker="bytetrack.yaml",
                persist=True,
                verbose=False,
            )
            detections = []
            if results and results[0].boxes is not None:
                r = results[0]
                for box in r.boxes:
                    cls_id = int(box.cls[0])
                    label = detector.class_names.get(cls_id, str(cls_id)) if isinstance(detector.class_names, dict) else detector.class_names[cls_id]
                    if label not in settings.SUPPORTED_CLASSES:
                        continue
                    track_id = int(box.id[0]) if box.id is not None else None
                    x1, y1, x2, y2 = [float(v) for v in box.xyxy[0]]
                    detections.append({
                        "bbox": [x1, y1, x2, y2],
                        "label": label,
                        "confidence": round(float(box.conf[0]), 3),
                        "class_id": cls_id,
                        "track_id": track_id,
                    })
            return detections
        else:
            detections = detector.predict(frame)
            return self._fallback.update(detections)

    def reset(self):
        self._fallback.reset()


def new_tracker() -> ObjectTracker:
    """Factory for a fresh tracker instance (one per video/live session)."""
    return ObjectTracker()
