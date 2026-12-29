from io import BytesIO

import pytest
from PIL import Image

from app.photo import BadPhoto, clean_photo


def photo(width: int, height: int, **options) -> bytes:
    file = BytesIO()
    Image.new("RGB", (width, height)).save(file, "JPEG", **options)
    return file.getvalue()


def test_sideways_photo_is_turned_and_made_smaller():
    exif = Image.Exif()
    exif[0x0112] = 6  # what a phone writes when it is held upright
    cleaned = Image.open(BytesIO(clean_photo(photo(4000, 3000, exif=exif))))
    assert cleaned.size == (1200, 1600)


@pytest.mark.parametrize("data", [b"not a photo", photo(200, 200), photo(800, 800)[:500]])
def test_unusable_files_are_refused(data):
    with pytest.raises(BadPhoto):
        clean_photo(data)
