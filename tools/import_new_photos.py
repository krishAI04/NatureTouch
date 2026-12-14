"""Krish's 14 Dec 2026 photo set: rename the WhatsApp files into one folder per garden, record old -> new names,
score sharpness, and copy the web masters into the site.

Usage: python tools/import_new_photos.py
  assets/new-photos/<group>/<group>-NN.jpg   (renamed originals; 01 is the cover)
  assets/new-photos/renames.csv              (old name, new name, sharpness)
  site/src/assets/projects/<slug>/NN.jpg     (groups that became case studies)
  site/src/assets/gallery/<group>-NN.jpg     (groups shown in the homepage gallery only)
Grouping was done by eye from contact sheets (later, by hand: villa-details became garden-villa and six
mixed-gardens photos became modern-house, both case studies; see renames.csv for the final names); A was identified online (Godrej hoardings in the photos).
"""
import csv
import glob
import os
import shutil

from PIL import Image, ImageFilter, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets")
NEW = os.path.join(SRC, "new-photos")
SITE = os.path.join(ROOT, "site", "src", "assets")

# index into the sorted WhatsApp file list; the first number of each list is the cover
GROUPS = {
    "godrej-greenvale-estate": ("project", [17, 0, 1, 2, 3, 4, 5, 6, 15, 16, 18, 69]),
    "avenue-gardens": ("project", [61, 7, 14, 29, 30, 31, 32, 33, 59, 66, 67, 68]),
    "riverside-woods": ("project", [21, 19, 20, 22, 23, 24, 25, 26]),
    "courtyard-farmhouse": ("project", [60, 37, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 52, 53, 54, 55, 56, 57, 62, 63, 64, 65]),
    "villa-details": ("gallery", [13, 8, 9, 10, 11, 12]),
    "mixed-gardens": ("gallery", [35, 27, 28, 34, 36, 38, 39, 50, 58]),
}


def sharpness(path):
    """variance of the edge image: higher is crisper (comparable between photos of the same size)"""
    g = Image.open(path).convert("L")
    g.thumbnail((1600, 1600))
    return round(ImageStat.Stat(g.filter(ImageFilter.FIND_EDGES)).var[0], 1)


files = sorted(glob.glob(os.path.join(SRC, "WhatsApp Image *.jpeg")))
if not files:
    raise SystemExit("no WhatsApp files left in assets/ (already imported? see assets/new-photos/renames.csv)")
assert len(files) == 70, len(files)
used = sorted(i for _, ids in GROUPS.values() for i in ids)
assert used == list(range(70)), "every photo must be in exactly one group"

rows = []
for group, (kind, ids) in GROUPS.items():
    os.makedirs(os.path.join(NEW, group), exist_ok=True)
    for n, i in enumerate(ids, 1):
        old = files[i]
        new = os.path.join(NEW, group, f"{group}-{n:02d}.jpg")
        shutil.move(old, new)
        rows.append([os.path.basename(old), os.path.relpath(new, SRC).replace("\\", "/"), sharpness(new)])
        if kind == "project":
            dest = os.path.join(SITE, "projects", group)
            os.makedirs(dest, exist_ok=True)
            Image.open(new).convert("RGB").save(os.path.join(dest, f"{n:02d}.jpg"), quality=88, optimize=True, progressive=True)
        else:
            Image.open(new).convert("RGB").save(os.path.join(SITE, "gallery", f"{group}-{n:02d}.jpg"), quality=88, optimize=True, progressive=True)

with open(os.path.join(NEW, "renames.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["original", "renamed", "sharpness"])
    w.writerows(rows)
print("imported", len(rows))
