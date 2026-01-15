import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Corneal Ulcer Segmentation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.on_event("startup")
def log_model_assets() -> None:
    logger.info(
        "Model assets base_dir=%s exists=%s",
        settings.base_dir,
        settings.base_dir.exists(),
    )
    logger.info(
        "Model assets vendor_root=%s exists=%s",
        settings.vendor_root,
        settings.vendor_root.exists(),
    )
    logger.info(
        "Model assets model_path=%s exists=%s",
        settings.model_path,
        settings.model_path.exists(),
    )
    missing = []
    if not settings.vendor_root.exists():
        missing.append(f"vendor_root={settings.vendor_root}")
    if not settings.vendor_inference_path.exists():
        missing.append(f"vendor_inference_path={settings.vendor_inference_path}")
    if not settings.vendor_src_dir.exists():
        missing.append(f"vendor_src_dir={settings.vendor_src_dir}")
    if not settings.model_path.exists():
        missing.append(f"model_path={settings.model_path}")
    if missing:
        logger.error(
            "Model assets missing. Ensure hack2-main/corneal_ulcer_segmentation "
            "is copied into the container. Missing: %s",
            ", ".join(missing),
        )
