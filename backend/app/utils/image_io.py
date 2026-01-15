from io import BytesIO
from PIL import Image, UnidentifiedImageError


def load_image_from_bytes(data: bytes) -> Image.Image:
    try:
        with Image.open(BytesIO(data)) as image:
            image.verify()
        image = Image.open(BytesIO(data))
        image.load()
        return image.convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("Invalid or corrupted image file") from exc
