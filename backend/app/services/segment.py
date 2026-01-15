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

    def segment(self, image: Image.Image, input_hash: str) -> tuple[Dict[str, Any], bool, float]:
        if input_hash in self._cache:
            cached = self._cache[input_hash]
            return dict(cached), True, 0.0
        start = time.perf_counter()
        prob = self._vendor.predict(image)
        thr = float(os.getenv("MODEL_THRESHOLD", "0.65"))
        min_area = int(os.getenv("MIN_COMPONENT_AREA", "800"))
        kernel_size = int(os.getenv("MORPH_KERNEL", "7"))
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
        self._cache[input_hash] = response
        return dict(response), False, elapsed
