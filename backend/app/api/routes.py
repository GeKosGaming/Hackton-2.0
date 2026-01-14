import logging
import time
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse

from app.config import settings
from app.services.vendor_inference import ModelAssetsMissing
from app.services.segment import SegmentService
from app.utils.hashing import sha256_bytes
from app.utils.image_io import load_image_from_bytes
from app.utils.validation import validate_upload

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
        "model_loaded": status.get("model_loaded", False),
        "model_path": str(settings.model_path),
        "vendor_path": str(settings.vendor_root),
        "error": status.get("error"),
        "detail": status.get("detail"),
        "expected_paths": status.get("expected_paths"),
    }


@router.post("/api/v1/segment")
async def segment(file: UploadFile = File(...)):
    validate_upload(file, settings.max_file_size_mb)
    raw = await file.read()
    max_bytes = settings.max_file_size_mb * 1024 * 1024
    if len(raw) > max_bytes:
        raise HTTPException(status_code=413, detail="File too large")
    input_hash = sha256_bytes(raw)
    start = time.perf_counter()
    try:
        image = load_image_from_bytes(raw)
        result = segment_service.segment(image, input_hash)
    except ModelAssetsMissing as exc:
        logger.error("Model assets missing: %s", exc)
        raise HTTPException(
            status_code=503,
            detail={
                "code": "MODEL_ASSETS_MISSING",
                "detail": exc.detail,
                "expected_paths": exc.expected_paths,
            },
        ) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        logger.exception("Segmentation failed")
        raise HTTPException(status_code=500, detail="Segmentation failed") from exc
    elapsed_ms = int((time.perf_counter() - start) * 1000)
    result["inference_ms"] = elapsed_ms
    result["input_sha256"] = input_hash
    result["model_path"] = str(settings.model_path)
    return JSONResponse(result)
