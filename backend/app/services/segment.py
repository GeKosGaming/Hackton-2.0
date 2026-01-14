import logging
import time
from typing import Any, Dict

import numpy as np
from cachetools import LRUCache
from PIL import Image

from app.config import settings
from app.services.vendor_inference import VendorInference
from app.utils.base64io import png_base64
from app.utils.overlay import create_overlay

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

    def segment(self, image: Image.Image, input_hash: str) -> Dict[str, Any]:
        if input_hash in self._cache:
            return self._cache[input_hash]
        start = time.perf_counter()
        mask = self._vendor.predict(image)
        mask = (mask > 0).astype("uint8")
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
