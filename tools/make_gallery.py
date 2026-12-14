"""Extra homepage-gallery photos: originals in landscaping-src that no case study uses yet.
Graded like the rest (vibrant, light sharpen), saved at native size (wide ones capped at 1920).

Usage: python tools/make_gallery.py  -> site/src/assets/gallery/<slug>-<n>.jpg
"""
import os

from PIL import Image, ImageEnhance, ImageFilter

SRC = r"E:\ahira group\photos\landscaping-src"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site", "src", "assets", "gallery")
os.makedirs(OUT, exist_ok=True)

PICKS = {
    "khanuj-khanna": ["DSC_0861-scaled.jpg", "DSC_0862-scaled.jpg", "DSC_0924-scaled.jpg"],
    "avinash-new-county": ["IMG-20211009-WA0065.jpg", "IMG-20211009-WA0067.jpg"],
}

for slug, names in PICKS.items():
    for n, name in enumerate(names, 1):
        im = Image.open(os.path.join(SRC, name)).convert("RGB")
        if im.width > 1920:
            im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
        im = ImageEnhance.Color(im).enhance(1.25)
        im = ImageEnhance.Contrast(im).enhance(1.06)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=60, threshold=2))
        im.save(os.path.join(OUT, f"{slug}-{n}.jpg"), quality=92, optimize=True, progressive=True)
        print(slug, n, im.size)
