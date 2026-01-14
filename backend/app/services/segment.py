import logging
import time
from typing import Any, Dict, Tuple

import numpy as np
import torch
from cachetools import LRUCache
from PIL import Image

from app.config import settings
from app.services.model_loader import ModelAssetsMissing, ModelManager
from app.utils.base64io import png_base64
from app.utils.overlay import create_overlay

logger = logging.getLogger(__name__)


class SegmentService:
    def __init__(self) -> None:
        self._cache: LRUCache = LRUCache(maxsize=settings.cache_size)
        self._model = ModelManager()

    @property
    def model_ready(self) -> bool:
        return self._model.loaded

    def _extract_mask(self, output: Any, target_size: Tuple[int, int]) -> np.ndarray:
        if isinstance(output, dict):
            for key in ("mask", "pred", "output"):
                if key in output:
                    output = output[key]
                    break
        if isinstance(output, (list, tuple)):
            output = output[0]
        if isinstance(output, Image.Image):
            output = np.array(output.convert("L"))
        if torch.is_tensor(output):
            output = output.detach().cpu().numpy()
        if output is None:
            raise ValueError("Model returned empty output")
        if output.ndim == 3:
            output = np.squeeze(output)
        if output.ndim == 2:
            pass
        elif output.ndim == 4:
            output = np.squeeze(output, axis=0)
        if output.ndim != 2:
            raise ValueError("Unsupported mask output shape")
        if output.max() > 1.0:
            output = output / 255.0
        mask = (output >= settings.threshold).astype("uint8")
        mask_img = Image.fromarray(mask * 255, mode="L")
        mask_img = mask_img.resize(target_size, resample=Image.NEAREST)
        return (np.array(mask_img) > 0).astype("uint8")

    def _default_preprocess(self, image: Image.Image) -> torch.Tensor:
        resized = image.resize((settings.input_size, settings.input_size))
        arr = np.array(resized).astype("float32") / 255.0
        arr = arr.transpose(2, 0, 1)
        tensor = torch.from_numpy(arr).unsqueeze(0)
        return tensor

    def _default_forward(self, tensor: torch.Tensor) -> Any:
        if not self._model.loaded:
            self._model.load()
        if self._model._model is None:  # noqa: SLF001
            raise ModelAssetsMissing("Model is not available for default forward")
        with torch.no_grad():
            return self._model._model(tensor)  # noqa: SLF001

    def segment(self, image: Image.Image, input_hash: str) -> Dict[str, Any]:
        if input_hash in self._cache:
            return self._cache[input_hash]
        if not settings.vendor_src_dir.exists() or not settings.model_path.exists():
            raise ModelAssetsMissing(
                "MODEL_ASSETS_MISSING: expected vendor src at "
                f"{settings.vendor_src_dir} and weights at {settings.model_path}"
            )
        start = time.perf_counter()
        try:
            output = self._model.predict(image)
        except ModelAssetsMissing:
            raise
        except Exception as exc:  # noqa: BLE001
            logger.warning("Vendor predict failed, attempting default forward: %s", exc)
            tensor = self._default_preprocess(image)
            output = self._default_forward(tensor)
        mask = self._extract_mask(output, image.size)
        ulcer_area_px = int(mask.sum())
        ulcer_area_ratio = float(ulcer_area_px / (image.size[0] * image.size[1]))
        overlay = create_overlay(image, mask)
        response = {
            "mask_png_base64": png_base64(Image.fromarray(mask * 255, mode="L")),
            "overlay_png_base64": png_base64(overlay),
            "ulcer_area_px": ulcer_area_px,
            "ulcer_area_ratio": ulcer_area_ratio,
        }
        elapsed = (time.perf_counter() - start) * 1000
        logger.info("Inference completed in %.2f ms", elapsed)
        self._cache[input_hash] = response
        return response
