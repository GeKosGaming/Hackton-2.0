from __future__ import annotations

from typing import Any

import cv2
import numpy as np


def binarize(prob: Any, thr: float) -> np.ndarray:
    mask01 = (np.asarray(prob) >= thr).astype("uint8")
    return mask01


def remove_small_components(mask01: np.ndarray, min_area: int) -> np.ndarray:
    if min_area <= 0:
        return mask01
    _, labels, stats, _ = cv2.connectedComponentsWithStats(mask01, connectivity=8)
    keep = np.zeros_like(mask01, dtype="uint8")
    for label in range(1, stats.shape[0]):
        area = stats[label, cv2.CC_STAT_AREA]
        if area >= min_area:
            keep[labels == label] = 1
    return keep


def morph_smooth(mask01: np.ndarray, k: int) -> np.ndarray:
    if k <= 1:
        return mask01
    if k % 2 == 0:
        k += 1
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    opened = cv2.morphologyEx(mask01, cv2.MORPH_OPEN, kernel)
    closed = cv2.morphologyEx(opened, cv2.MORPH_CLOSE, kernel)
    return (closed > 0).astype("uint8")
