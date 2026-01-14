from io import BytesIO
from PIL import Image, UnidentifiedImageError


def load_image_from_bytes(data: bytes) -> Image.Image:
    try:
        image = Image.open(BytesIO(data))
        image.load()
        return image.convert("RGB")
    except UnidentifiedImageError as exc:
        raise ValueError("Invalid or corrupted image file") from exc
