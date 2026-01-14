from PIL import Image
import numpy as np


def create_overlay(image: Image.Image, mask: np.ndarray, alpha: float = 0.4) -> Image.Image:
    base = image.convert("RGBA")
    overlay = Image.new("RGBA", base.size, (255, 0, 0, 0))
    mask_img = Image.fromarray((mask * 255).astype("uint8"), mode="L")
    overlay_mask = Image.new("RGBA", base.size, (255, 0, 0, int(255 * alpha)))
    overlay.paste(overlay_mask, mask=mask_img)
    return Image.alpha_composite(base, overlay)
