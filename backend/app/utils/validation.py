from dataclasses import dataclass
from typing import Any, Dict, Optional

from fastapi import UploadFile

ALLOWED_TYPES = {"image/png", "image/jpeg", "image/jpg"}


@dataclass
class UploadValidationError(Exception):
    status_code: int
    code: str
    detail: str
    meta: Optional[Dict[str, Any]] = None


def validate_upload(file: UploadFile, max_size_mb: int) -> None:
    if file.content_type not in ALLOWED_TYPES:
        raise UploadValidationError(
            status_code=415,
            code="UNSUPPORTED_MEDIA_TYPE",
            detail="Only jpg/jpeg/png images are supported.",
            meta={"content_type": file.content_type},
        )
    max_bytes = max_size_mb * 1024 * 1024
    if file.size is not None and file.size > max_bytes:
        raise UploadValidationError(
            status_code=413,
            code="FILE_TOO_LARGE",
            detail=f"File exceeds {max_size_mb} MB limit.",
            meta={"max_size_mb": max_size_mb},
        )
