import importlib.util
import logging
import os
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any, List, Optional

import torch
from PIL import Image

from app.config import settings

logger = logging.getLogger(__name__)


@dataclass
class ModelAssetsMissing(RuntimeError):
    detail: str
    expected_paths: List[str]

    def __str__(self) -> str:
        return self.detail


class VendorInference:
    def __init__(self) -> None:
        self._module: Optional[Any] = None
        self._model: Optional[Any] = None
        self._loaded = False

    @property
    def loaded(self) -> bool:
        return self._loaded

    def _missing_assets(self) -> List[str]:
        expected = [
            str(settings.vendor_inference_path),
            str(settings.vendor_src_dir),
            str(settings.model_path),
        ]
        missing = [path for path in expected if not Path(path).exists()]
        return missing

    def _ensure_assets(self) -> None:
        missing = self._missing_assets()
        if missing:
            raise ModelAssetsMissing(
                detail="Model assets are missing.",
                expected_paths=missing,
            )

    def _load_module(self) -> Any:
        if self._module is not None:
            return self._module
        self._ensure_assets()
        inference_path = settings.vendor_inference_path
        spec = importlib.util.spec_from_file_location("vendor_inference", inference_path)
        if spec is None or spec.loader is None:
            raise RuntimeError(f"Unable to load vendor inference module from {inference_path}")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        self._module = module
        return module

    def load(self) -> None:
        if self._loaded:
            return
        module = self._load_module()
        device = torch.device("cpu")
        logger.info("Loading vendor model on CPU from %s", settings.model_path)
        self._model = module.load_model(str(settings.model_path), device)
        self._loaded = True

    def _prepare_input(self, image: Image.Image) -> tuple[Any, tuple[int, int], int]:
        module = self._load_module()
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
            tmp_path = tmp.name
        try:
            image.convert("RGB").save(tmp_path)
            tensor, original_shape, padded_size = module.preprocess_image(tmp_path)
        finally:
            try:
                os.remove(tmp_path)
            except OSError:
                logger.warning("Failed to remove temp file %s", tmp_path)
        return tensor, original_shape, padded_size

    def predict(self, image: Image.Image) -> Any:
        if not self._loaded:
            self.load()
        if self._model is None:
            raise RuntimeError("Vendor model failed to load")
        module = self._load_module()
        tensor, original_shape, padded_size = self._prepare_input(image)
        with torch.no_grad():
            output = self._model(tensor, inference=True)
        mask = module.postprocess_output(output, original_shape, padded_size)
        return mask

    def status(self, attempt_load: bool = False) -> dict:
        missing = self._missing_assets()
        if missing:
            return {
                "model_loaded": False,
                "error": "MODEL_ASSETS_MISSING",
                "detail": "Model assets are missing.",
                "expected_paths": missing,
            }
        if attempt_load and not self._loaded:
            try:
                self.load()
            except ModelAssetsMissing as exc:
                return {
                    "model_loaded": False,
                    "error": "MODEL_ASSETS_MISSING",
                    "detail": exc.detail,
                    "expected_paths": exc.expected_paths,
                }
            except Exception as exc:  # noqa: BLE001
                return {
                    "model_loaded": False,
                    "error": "MODEL_LOAD_FAILED",
                    "detail": str(exc),
                }
        return {"model_loaded": self._loaded}
