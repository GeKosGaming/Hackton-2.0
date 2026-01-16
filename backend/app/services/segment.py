import logging
import os
import time
from typing import Any, Dict

import numpy as np
from cachetools import LRUCache
from PIL import Image

from app.config import settings
from app.services.vendor_inference import VendorInference
from app.utils.base64io import png_base64
from app.utils.overlay import create_overlay
from app.utils.postprocess import binarize, morph_smooth, remove_small_components

logger = logging.getLogger(__name__)


class SegmentService:
    def __init__(self) -> None:
        self._cache: LRUCache = LRUCache(maxsize=settings.cache_size)
        self._vendor = VendorInference()

    @property
    def model_ready(self) -> bool:
        return self._vendor.loaded

    def model_status(self) -> dict:
        return self._vendor.status(attempt_load=True)

    def segment(
        self,
        image: Image.Image,
        input_hash: str,
        model_threshold: float | None = None,
        min_component_area: int | None = None,
        morph_kernel: int | None = None,
    ) -> tuple[Dict[str, Any], bool, float]:
        thr = model_threshold if model_threshold is not None else float(os.getenv("MODEL_THRESHOLD", "0.65"))
        min_area = (
            min_component_area
            if min_component_area is not None
            else int(os.getenv("MIN_COMPONENT_AREA", "800"))
        )
        kernel_size = (
            morph_kernel if morph_kernel is not None else int(os.getenv("MORPH_KERNEL", "7"))
        )
        cache_key = f"{input_hash}:{thr:.4f}:{min_area}:{kernel_size}"
        if cache_key in self._cache:
            cached = self._cache[cache_key]
            return dict(cached), True, 0.0
        start = time.perf_counter()
        prob = self._vendor.predict(image)
        mask = binarize(prob, thr)
        mask = remove_small_components(mask, min_area)
        mask = morph_smooth(mask, kernel_size)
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
        self._cache[cache_key] = response
        return dict(response), False, elapsed
