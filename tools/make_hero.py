"""v2 homepage hero: the palm walk (DSC_0844), graded vibrant and baked into the file.

Usage: python tools/make_hero.py
  -> site/src/assets/hero/palm-walk.jpg    (2560 wide, landscape)
  -> site/src/assets/hero/palm-walk-m.jpg  (portrait crop for phones, centred on the walk)
Grade (design doc v2): saturation 1.3, contrast 1.08, brightness 1.04.
"""
import os

from PIL import Image, ImageEnhance, ImageFilter

SRC = r"E:\ahira group\photos\landscaping-src\DSC_0844-scaled.jpg"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site", "src", "assets", "hero")
WALK_X = 0.52  # horizontal centre of the walk in the frame

im = Image.open(SRC).convert("RGB")
im = ImageEnhance.Color(im).enhance(1.3)
im = ImageEnhance.Contrast(im).enhance(1.08)
im = ImageEnhance.Brightness(im).enhance(1.04)
im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=80, threshold=2))  # crisp fronds and paving
im.save(os.path.join(OUT, "palm-walk.jpg"), quality=95, optimize=True, progressive=True)

w, h = im.size
cw = round(h * 0.6)  # 3:5 portrait
left = max(0, min(w - cw, round(w * WALK_X - cw / 2)))
im.crop((left, 0, left + cw, h)).save(os.path.join(OUT, "palm-walk-m.jpg"), quality=95, optimize=True, progressive=True)
print("saved", im.size, (cw, h))
