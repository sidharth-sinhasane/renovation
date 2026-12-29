from io import BytesIO

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()  # iPhone photos


class BadPhoto(Exception):
    """The photo cannot be used. The message tells the user why."""


def clean_photo(data: bytes) -> bytes:
    """Takes any photo and returns an upright JPEG that is quick to send and show."""
    try:
        photo = ImageOps.exif_transpose(Image.open(BytesIO(data))).convert("RGB")
    except (OSError, SyntaxError, ValueError, Image.DecompressionBombError):
        raise BadPhoto("We could not open that file. Please choose a JPG, PNG or HEIC photo.")

    if min(photo.size) < 300:
        raise BadPhoto("That photo is too small to see the details. Please choose a larger one.")

    photo.thumbnail((1600, 1600))
    result = BytesIO()
    photo.save(result, "JPEG", quality=85)
    return result.getvalue()
