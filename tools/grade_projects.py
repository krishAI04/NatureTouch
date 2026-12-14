"""v2 colour grade for the case-study photos, baked into the files (replaces the old CSS saturate filter).
Same lift the gallery used in CSS: saturation 1.15, contrast 1.04.

Usage: python tools/grade_projects.py
Runs once: it writes site/src/assets/projects/.graded-v2 and refuses to run again, so photos are never graded twice.
"""
import glob
import os
import sys

from PIL import Image, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "site", "src", "assets", "projects")
MARK = os.path.join(DIR, ".graded-v2")

if os.path.exists(MARK):
    sys.exit("already graded (delete site/src/assets/projects/.graded-v2 only after restoring the originals from git)")

files = sorted(glob.glob(os.path.join(DIR, "*", "*.jpg")))
for f in files:
    im = Image.open(f).convert("RGB")
    im = ImageEnhance.Color(im).enhance(1.15)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    im.save(f, quality=92, optimize=True, progressive=True)
open(MARK, "w").write("graded: saturation 1.15, contrast 1.04\n")
print("graded", len(files))
