"""Homepage showcase photos: the sharpest shots of each featured project at native size (never upscaled),
graded vibrant like the hero, lightly sharpened.

Usage: python tools/make_featured.py  -> site/src/assets/featured/<slug>-<n>.jpg
"""
import glob
import os

from PIL import Image, ImageEnhance, ImageFilter

SRC = r"E:\ahira group\photos\landscaping-src"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site", "src", "assets", "featured")
os.makedirs(OUT, exist_ok=True)
for old in glob.glob(os.path.join(OUT, "*.jpg")):
    os.remove(old)

PICKS = {
    "khanuj-khanna": ["DSC_0868-scaled.jpg", "DSC_0862-scaled.jpg", "DSC_0875-scaled.jpg"],
    "raipur-airport": ["IMG-20211011-WA0063.jpg", "IMG-20211011-WA0053.jpg", "IMG-20211011-WA0060.jpg"],
    "jspl-naya-raipur": ["IMG-20211011-WA0036.jpg", "IMG-20211011-WA0038.jpg"],
}

for slug, names in PICKS.items():
    for n, name in enumerate(names, 1):
        im = Image.open(os.path.join(SRC, name)).convert("RGB")
        if im.width > 1920:
            im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
        im = ImageEnhance.Color(im).enhance(1.32)
        im = ImageEnhance.Contrast(im).enhance(1.08)
        im = ImageEnhance.Brightness(im).enhance(1.03)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=70, threshold=2))
        im.save(os.path.join(OUT, f"{slug}-{n}.jpg"), quality=90, optimize=True, progressive=True)
        print(slug, n, im.size)
