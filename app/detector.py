"""
YOLOv8 detection wrapper built on top of the Ultralytics library.
Handles model loading, inference, and drawing of bounding boxes / labels.
"""
from typing import List, Dict, Any, Tuple
import numpy as np
import cv2
import torch
import ultralytics.nn.tasks as tasks
import ultralytics.nn.modules.conv as uconv
import ultralytics.nn.modules.block as ublock
import ultralytics.nn.modules.head as uhead
from torch.nn.modules.upsampling import Upsample
from torch.nn.modules.activation import SiLU
from torch.nn.modules.batchnorm import BatchNorm2d
from torch.nn.modules.container import ModuleList, Sequential
from torch.nn.modules.pooling import MaxPool2d
from torch.nn.modules.conv import Conv2d
from ultralytics import YOLO

# Allow Ultralytics and PyTorch checkpoint classes when loading YOLO weights with PyTorch.
# These classes appear in the downloaded yolov8 checkpoint and must be safe-allowed.
torch.serialization.add_safe_globals([
    tasks.DetectionModel,
    uhead.Detect,
    uconv.Concat,
    uconv.Conv,
    ublock.SPPF,
    ublock.DFL,
    ublock.Bottleneck,
    ublock.C2f,
    Upsample,
    SiLU,
    BatchNorm2d,
    ModuleList,
    Sequential,
    MaxPool2d,
    Conv2d,
])

from app.config import settings

# BGR colors used for bounding boxes, one per class hash bucket
_PALETTE = [
    (66, 135, 245), (52, 199, 89), (255, 149, 0), (255, 59, 48),
    (175, 82, 222), (90, 200, 250), (255, 214, 10), (48, 176, 199),
    (255, 45, 85), (0, 199, 190), (162, 132, 94), (142, 142, 147),
]


class ObjectDetector:
    """Loads a YOLOv8 model once and exposes a simple predict() API."""

    def __init__(self, model_name: str = None):
        self.model_name = model_name or settings.YOLO_MODEL_NAME
        self.model = YOLO(str(settings.MODELS_DIR / self.model_name)
                           if (settings.MODELS_DIR / self.model_name).exists()
                           else self.model_name)
        self.class_names = self.model.names  # id -> name

    def predict(self, frame: np.ndarray) -> List[Dict[str, Any]]:
        """
        Run inference on a single BGR frame.
        Returns a list of detections: {bbox: [x1,y1,x2,y2], label, confidence, class_id}
        """
        results = self.model.predict(
            source=frame,
            conf=settings.CONFIDENCE_THRESHOLD,
            iou=settings.IOU_THRESHOLD,
            verbose=False,
        )
        detections = []
        if not results:
            return detections

        r = results[0]
        if r.boxes is None:
            return detections

        for box in r.boxes:
            cls_id = int(box.cls[0])
            label = self.class_names.get(cls_id, str(cls_id)) if isinstance(self.class_names, dict) else self.class_names[cls_id]
            if label not in settings.SUPPORTED_CLASSES:
                continue
            conf = float(box.conf[0])
            x1, y1, x2, y2 = [float(v) for v in box.xyxy[0]]
            detections.append({
                "bbox": [x1, y1, x2, y2],
                "label": label,
                "confidence": round(conf, 3),
                "class_id": cls_id,
            })
        return detections

    @staticmethod
    def color_for(identifier: int) -> Tuple[int, int, int]:
        return _PALETTE[identifier % len(_PALETTE)]

    def draw_detections(self, frame: np.ndarray, detections: List[Dict[str, Any]]) -> np.ndarray:
        """Draw bounding boxes + labels (+ optional track_id) on a copy of the frame."""
        output = frame.copy()
        for det in detections:
            x1, y1, x2, y2 = [int(v) for v in det["bbox"]]
            track_id = det.get("track_id")
            color = self.color_for(track_id if track_id is not None else det["class_id"])

            cv2.rectangle(output, (x1, y1), (x2, y2), color, 2)

            label_text = det["label"]
            if track_id is not None:
                label_text = f"{det['label'].title()} #{track_id}"
            label_text += f" {det['confidence']*100:.1f}%"

            (tw, th), baseline = cv2.getTextSize(label_text, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
            cv2.rectangle(output, (x1, max(0, y1 - th - baseline - 6)), (x1 + tw + 6, y1), color, -1)
            cv2.putText(output, label_text, (x1 + 3, y1 - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
        return output


# Singleton instance reused across requests to avoid reloading weights.
detector = ObjectDetector()
