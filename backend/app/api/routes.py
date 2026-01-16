import logging
import os
from typing import Any, Dict, Optional

from fastapi import APIRouter, File, Form, UploadFile
from fastapi.responses import JSONResponse

from app.config import settings
from app.services.vendor_inference import ModelAssetsMissing
from app.services.segment import SegmentService
from app.utils.hashing import sha256_bytes
from app.utils.image_io import load_image_from_bytes
from app.utils.metrics import metrics_tracker
from app.utils.validation import UploadValidationError, validate_upload

router = APIRouter()
logger = logging.getLogger(__name__)
segment_service = SegmentService()


@router.get("/health")
async def health():
    return {"status": "ok"}


@router.get("/version")
async def version():
    status = segment_service.model_status()
    return {
        "build_date": settings.build_date,
        "git_commit": settings.git_commit,
        "model_loaded": status.get("model_loaded", False),
        "model_version": settings.model_path.name,
        "model_path": str(settings.model_path),
        "vendor_path": str(settings.vendor_root),
        "inference_config": {
            "MODEL_THRESHOLD": float(os.getenv("MODEL_THRESHOLD", "0.65")),
            "MIN_COMPONENT_AREA": int(os.getenv("MIN_COMPONENT_AREA", "800")),
            "MORPH_KERNEL": int(os.getenv("MORPH_KERNEL", "7")),
            "MODEL_INPUT_SIZE": os.getenv("MODEL_INPUT_SIZE"),
        },
        "error": status.get("error"),
        "detail": status.get("detail"),
        "expected_paths": status.get("expected_paths"),
    }


@router.get("/metrics")
async def metrics():
    return metrics_tracker.snapshot()


def _error_response(
    code: str,
    detail: str,
    status_code: int,
    meta: Optional[Dict[str, Any]] = None,
) -> JSONResponse:
    payload: Dict[str, Any] = {"code": code, "detail": detail}
    if meta:
        payload["meta"] = meta
    return JSONResponse(status_code=status_code, content=payload)


@router.post("/api/v1/segment")
async def segment(
    file: UploadFile = File(...),
    model_threshold: float | None = Form(None),
    min_component_area: int | None = Form(None),
    morph_kernel: int | None = Form(None),
):
    metrics_tracker.record_request()
    input_hash = None
    try:
        validate_upload(file, settings.max_file_size_mb)
    except UploadValidationError as exc:
        metrics_tracker.record_error()
        return _error_response(exc.code, exc.detail, exc.status_code, exc.meta)
    raw = await file.read()
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    if len(raw) > max_bytes:
        metrics_tracker.record_error()
        return _error_response(
            "FILE_TOO_LARGE",
            f"File exceeds {settings.max_file_size_mb} MB limit.",
            413,
            meta={"max_size_mb": settings.max_file_size_mb},
        )
    input_hash = sha256_bytes(raw)
    try:
        image = load_image_from_bytes(raw)
        result, cache_hit, inference_ms = segment_service.segment(
            image,
            input_hash,
            model_threshold=model_threshold,
            min_component_area=min_component_area,
            morph_kernel=morph_kernel,
        )
    except ModelAssetsMissing as exc:
        logger.error("Model assets missing: %s", exc)
        metrics_tracker.record_error()
        return _error_response(
            "MODEL_ASSETS_MISSING",
            exc.detail,
            503,
            meta={"expected_paths": exc.expected_paths},
        )
    except ValueError as exc:
        metrics_tracker.record_error()
        return _error_response("INVALID_IMAGE", str(exc), 400)
    except Exception as exc:  # noqa: BLE001
        logger.exception("Segmentation failed")
        metrics_tracker.record_error()
        return _error_response("INTERNAL_ERROR", "Segmentation failed", 500)
    result["inference_ms"] = int(inference_ms)
    result["input_sha256"] = input_hash
    result["model_path"] = str(settings.model_path)
    result["cache_hit"] = cache_hit
    metrics_tracker.record_result(inference_ms, cache_hit)
    width, height = image.size
    logger.info(
        "segment_request input_sha256=%s filename=%s content_type=%s width=%s height=%s "
        "inference_ms=%s ulcer_area_px=%s ulcer_area_ratio=%s cache_hit=%s",
        input_hash,
        file.filename,
        file.content_type,
        width,
        height,
        int(inference_ms),
        result.get("ulcer_area_px"),
        result.get("ulcer_area_ratio"),
        cache_hit,
    )
    return JSONResponse(result)
