"""
Lightweight SQLite persistence layer for detection history.
No ORM is used to keep the project dependency-light and easy to inspect.
"""
import sqlite3
import json
from datetime import datetime
from typing import Optional, List, Dict, Any

from app.config import settings


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(settings.DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            output_filename TEXT NOT NULL,
            file_type TEXT NOT NULL,           -- 'image' or 'video'
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            objects_detected TEXT NOT NULL,    -- JSON encoded list of {label, count}
            total_count INTEGER NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


def add_history_entry(
    filename: str,
    output_filename: str,
    file_type: str,
    objects_detected: Dict[str, int],
    total_count: int,
) -> Dict[str, Any]:
    now = datetime.now()
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO history (filename, output_filename, file_type, date, time, objects_detected, total_count)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            filename,
            output_filename,
            file_type,
            now.strftime("%Y-%m-%d"),
            now.strftime("%H:%M:%S"),
            json.dumps(objects_detected),
            total_count,
        ),
    )
    conn.commit()
    entry_id = cur.lastrowid
    conn.close()
    return get_history_entry(entry_id)


def get_history_entry(entry_id: int) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM history WHERE id = ?", (entry_id,))
    row = cur.fetchone()
    conn.close()
    if row is None:
        return None
    return _row_to_dict(row)


def get_all_history() -> List[Dict[str, Any]]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM history ORDER BY id DESC")
    rows = cur.fetchall()
    conn.close()
    return [_row_to_dict(r) for r in rows]


def delete_history_entry(entry_id: int) -> bool:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM history WHERE id = ?", (entry_id,))
    conn.commit()
    deleted = cur.rowcount > 0
    conn.close()
    return deleted


def get_stats() -> Dict[str, Any]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) as c FROM history")
    total_detections = cur.fetchone()["c"]
    cur.execute("SELECT COUNT(*) as c FROM history WHERE file_type = 'image'")
    images_processed = cur.fetchone()["c"]
    cur.execute("SELECT COUNT(*) as c FROM history WHERE file_type = 'video'")
    videos_processed = cur.fetchone()["c"]
    cur.execute("SELECT COALESCE(SUM(total_count), 0) as s FROM history")
    total_objects = cur.fetchone()["s"]
    conn.close()
    return {
        "total_detections": total_detections,
        "images_processed": images_processed,
        "videos_processed": videos_processed,
        "total_objects": total_objects,
    }


def _row_to_dict(row: sqlite3.Row) -> Dict[str, Any]:
    d = dict(row)
    d["objects_detected"] = json.loads(d["objects_detected"])
    return d
