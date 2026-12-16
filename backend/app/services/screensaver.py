"""월페이퍼(사진/영상) 미디어 저장·조회·Range 스트리밍 서비스."""

import datetime
import json
import os
import re
import uuid
from pathlib import Path
from typing import List, Optional, Tuple

from fastapi import HTTPException, UploadFile
from fastapi.responses import FileResponse, Response, StreamingResponse
from sqlalchemy.orm import Session

from app import models

SCREENSAVER_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "screensaver"

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}
ALLOWED_VIDEO_TYPES = {
    "video/mp4": ".mp4",
    "video/webm": ".webm",
}
EXT_FALLBACK_MIME = {
    ".jpg": ("image", "image/jpeg"),
    ".jpeg": ("image", "image/jpeg"),
    ".png": ("image", "image/png"),
    ".webp": ("image", "image/webp"),
    ".mp4": ("video", "video/mp4"),
    ".webm": ("video", "video/webm"),
}
ALLOWED_THUMB_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

MAX_IMAGE_BYTES = 20 * 1024 * 1024   # 20 MB
MAX_VIDEO_BYTES = 100 * 1024 * 1024  # 100 MB
MAX_THUMB_BYTES = 2 * 1024 * 1024    # 2 MB
UPLOAD_CHUNK_BYTES = 1024 * 1024     # 1 MB
STREAM_CHUNK_BYTES = 256 * 1024      # 256 KB

KST = datetime.timezone(datetime.timedelta(hours=9))
_SAFE_NAME_RE = re.compile(r"^[A-Za-z0-9._-]+$")
_TIME_RE = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
_RANGE_RE = re.compile(r"^bytes=(\d*)-(\d*)$")


def ensure_storage_dir() -> Path:
    SCREENSAVER_DIR.mkdir(parents=True, exist_ok=True)
    return SCREENSAVER_DIR


def safe_media_path(filename: str) -> Path:
    if not filename or not _SAFE_NAME_RE.match(filename) or ".." in filename:
        raise HTTPException(status_code=404, detail="파일을 찾을 수 없습니다.")
    base = ensure_storage_dir().resolve()
    target = (base / filename).resolve()
    if target.parent != base or not target.is_file():
        raise HTTPException(status_code=404, detail="파일을 찾을 수 없습니다.")
    return target


def media_url_for(file_name: Optional[str]) -> Optional[str]:
    if not file_name:
        return None
    return f"/api/screensaver/media/{file_name}"


def kst_today_str(now_utc: Optional[datetime.datetime] = None) -> str:
    if now_utc is None:
        now_kst = datetime.datetime.now(KST)
    else:
        if now_utc.tzinfo is None:
            now_utc = now_utc.replace(tzinfo=datetime.timezone.utc)
        now_kst = now_utc.astimezone(KST)
    return now_kst.strftime("%Y-%m-%d")


def validate_date_str(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    try:
        parsed = datetime.date.fromisoformat(cleaned)
    except ValueError:
        raise HTTPException(status_code=400, detail="날짜 형식은 YYYY-MM-DD여야 합니다.")
    return parsed.isoformat()


def validate_date_range(starts_at: Optional[str], ends_at: Optional[str]) -> None:
    if starts_at and ends_at and starts_at > ends_at:
        raise HTTPException(status_code=400, detail="종료일은 시작일보다 빠를 수 없습니다.")


def validate_hhmm(value: str, field_label: str) -> str:
    cleaned = (value or "").strip()
    if not _TIME_RE.match(cleaned):
        raise HTTPException(status_code=400, detail=f"{field_label} 형식은 HH:MM(00:00~23:59)이어야 합니다.")
    return cleaned


def parse_item_ids(raw: Optional[str]) -> Optional[List[int]]:
    if raw is None:
        return None
    try:
        parsed = json.loads(raw)
        if not isinstance(parsed, list):
            return None
        return [int(x) for x in parsed if isinstance(x, (int, float)) or (isinstance(x, str) and x.isdigit())]
    except (ValueError, TypeError):
        return None


def detect_media_upload(upload: UploadFile) -> Tuple[str, str, str, int]:
    """업로드 파일의 MIME/확장자를 검사해 (media_type, canonical_mime, ext, max_bytes)를 반환."""
    raw_ct = (upload.content_type or "").split(";", 1)[0].strip().lower()
    if raw_ct in ALLOWED_IMAGE_TYPES:
        mime = "image/jpeg" if raw_ct == "image/jpg" else raw_ct
        return "image", mime, ALLOWED_IMAGE_TYPES[raw_ct], MAX_IMAGE_BYTES
    if raw_ct in ALLOWED_VIDEO_TYPES:
        return "video", raw_ct, ALLOWED_VIDEO_TYPES[raw_ct], MAX_VIDEO_BYTES

    ext = Path(upload.filename or "").suffix.lower()
    if ext in EXT_FALLBACK_MIME and raw_ct in ("", "application/octet-stream"):
        media_type, mime = EXT_FALLBACK_MIME[ext]
        norm_ext = ".jpg" if ext == ".jpeg" else ext
        max_bytes = MAX_IMAGE_BYTES if media_type == "image" else MAX_VIDEO_BYTES
        return media_type, mime, norm_ext, max_bytes

    raise HTTPException(
        status_code=400,
        detail="지원하지 않는 파일 형식입니다. JPG, PNG, WebP 사진 또는 MP4, WebM 영상만 올릴 수 있습니다.",
    )


def detect_thumb_ext(thumb: UploadFile) -> str:
    raw_ct = (thumb.content_type or "").split(";", 1)[0].strip().lower()
    if raw_ct in ALLOWED_THUMB_TYPES:
        return ALLOWED_THUMB_TYPES[raw_ct]
    ext = Path(thumb.filename or "").suffix.lower()
    if ext in (".jpg", ".jpeg", ".png", ".webp"):
        return ".jpg" if ext == ".jpeg" else ext
    raise HTTPException(status_code=400, detail="썸네일은 이미지 형식만 가능합니다.")


def new_unique_filename(ext: str, prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex}{ext}"


async def save_upload_to_disk(upload: UploadFile, dest: Path, max_bytes: int, too_large_msg: str) -> int:
    ensure_storage_dir()
    total = 0
    try:
        with dest.open("wb") as out:
            while True:
                chunk = await upload.read(UPLOAD_CHUNK_BYTES)
                if not chunk:
                    break
                total += len(chunk)
                if total > max_bytes:
                    raise HTTPException(status_code=413, detail=too_large_msg)
                out.write(chunk)
        if total == 0:
            raise HTTPException(status_code=400, detail="빈 파일은 올릴 수 없습니다.")
        return total
    except Exception:
        dest.unlink(missing_ok=True)
        raise


def delete_item_files(file_name: Optional[str], thumb_name: Optional[str]) -> None:
    base = ensure_storage_dir().resolve()
    for name in (file_name, thumb_name):
        if not name or not _SAFE_NAME_RE.match(name) or ".." in name:
            continue
        p = (base / name).resolve()
        if p.parent == base:
            p.unlink(missing_ok=True)


def scrub_deleted_item_from_kiosks(db: Session, deleted_id: int) -> None:
    devices = db.query(models.KioskDevice).filter(models.KioskDevice.screensaver_item_ids.isnot(None)).all()
    for dev in devices:
        ids = parse_item_ids(dev.screensaver_item_ids)
        if ids is None or deleted_id not in ids:
            continue
        dev.screensaver_item_ids = json.dumps([i for i in ids if i != deleted_id])


def serialize_item(item: models.ScreensaverItem) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "media_type": item.media_type,
        "file_name": item.file_name,
        "media_url": media_url_for(item.file_name),
        "thumb_url": media_url_for(item.thumb_name),
        "mime_type": item.mime_type,
        "file_size": item.file_size,
        "duration_sec": item.duration_sec,
        "sort_order": item.sort_order,
        "is_active": item.is_active,
        "starts_at": item.starts_at,
        "ends_at": item.ends_at,
        "created_at": item.created_at,
        "updated_at": item.updated_at,
    }


def list_active_kiosk_items(db: Session, device: Optional[models.KioskDevice], now_utc: Optional[datetime.datetime] = None) -> List[models.ScreensaverItem]:
    today = kst_today_str(now_utc)
    items = (
        db.query(models.ScreensaverItem)
        .filter(models.ScreensaverItem.is_active == True)
        .order_by(models.ScreensaverItem.sort_order.is_(None), models.ScreensaverItem.sort_order, models.ScreensaverItem.id)
        .all()
    )
    active_by_date = [
        it for it in items
        if (not it.starts_at or it.starts_at <= today) and (not it.ends_at or today <= it.ends_at)
    ]
    selected_ids = parse_item_ids(device.screensaver_item_ids) if device else None
    if selected_ids is None:
        return active_by_date
    selected_set = set(selected_ids)
    return [it for it in active_by_date if it.id in selected_set]


def _guess_mime_from_path(path: Path) -> str:
    ext = path.suffix.lower()
    if ext in EXT_FALLBACK_MIME:
        return EXT_FALLBACK_MIME[ext][1]
    return "application/octet-stream"


def _iter_file_range(path: Path, start: int, end: int):
    remaining = end - start + 1
    with path.open("rb") as f:
        f.seek(start)
        while remaining > 0:
            chunk = f.read(min(STREAM_CHUNK_BYTES, remaining))
            if not chunk:
                break
            remaining -= len(chunk)
            yield chunk


def build_media_response(path: Path, media_type: str, range_header: Optional[str]):
    file_size = path.stat().st_size
    cache_headers = {
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
    }
    if not range_header:
        return FileResponse(path, media_type=media_type, headers=cache_headers)

    match = _RANGE_RE.match(range_header.strip())
    if not match or file_size == 0:
        return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})

    start_s, end_s = match.group(1), match.group(2)
    if start_s == "" and end_s == "":
        return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})
    elif start_s == "":
        suffix_len = int(end_s)
        if suffix_len <= 0:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})
        start = max(0, file_size - suffix_len)
        end = file_size - 1
    else:
        start = int(start_s)
        end = int(end_s) if end_s != "" else file_size - 1

    if start >= file_size or end < start:
        return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})
    end = min(end, file_size - 1)
    content_length = end - start + 1

    headers = {
        **cache_headers,
        "Content-Range": f"bytes {start}-{end}/{file_size}",
        "Content-Length": str(content_length),
    }
    return StreamingResponse(
        _iter_file_range(path, start, end),
        status_code=206,
        media_type=media_type,
        headers=headers,
    )
