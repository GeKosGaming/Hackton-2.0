from fastapi import UploadFile, HTTPException

ALLOWED_TYPES = {"image/png", "image/jpeg", "image/jpg"}


def validate_upload(file: UploadFile, max_size_mb: int) -> None:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file type")
    max_bytes = max_size_mb * 1024 * 1024
    if file.size is not None and file.size > max_bytes:
        raise HTTPException(status_code=413, detail="File too large")
