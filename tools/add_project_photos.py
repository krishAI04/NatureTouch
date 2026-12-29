"""Adds the owner's photos of 28 and 29 December 2026 to the project pages, with the same light grade as the others
(tools/grade_projects.py). Each was matched by eye to photos already on that page. Run once from the repo root,
then tools/make_walks.py for the depth maps."""
import glob
from PIL import Image, ImageEnhance, ImageOps

DAY = 'WhatsApp Image 2026-12-'
# project/number: file, and the part to keep (left, top, right, bottom as shares) where the edge had something in the way
ADD = {
    'raipur-airport/02': 'DSCN0785',  # the same photo as before, from the camera instead of WhatsApp
    'raipur-airport/06': 'DSCN0764', 'raipur-airport/07': 'DSCN0766', 'raipur-airport/08': 'DSCN0784',
    'raipur-airport/09': ('DSCN0778', (0, .04, 1, .80)), 'raipur-airport/10': ('DSCN0789', (.02, .12, 1, .86)), 'raipur-airport/11': 'DSCN0083',
    'serikhedi/08': DAY + '29 at 1.39.34 AM.jpeg', 'serikhedi/09': 'DSCN0798', 'serikhedi/10': 'DSCN0802',
    'romansque/05': ('DSCN9989', (0, .16, 1, .95)), 'romansque/06': DAY + '29 at 1.39.44 AM.jpeg',
    'jspl-naya-raipur/06': DAY + '29 at 1.39.35 AM (2)', 'jspl-naya-raipur/07': DAY + '28 at 10.29.05 PM (1)',  # the same photos, twice the size
    'jindal-township/08': DAY + '28 at 10.29.08 PM.jpeg', 'jindal-township/09': DAY + '29 at 1.39.29 AM (1)',
    'jindal-power-tamnar/07': DAY + '29 at 1.39.43 AM.jpeg', 'jindal-power-tamnar/08': DAY + '29 at 1.39.46 AM.jpeg',
}
for key, want in ADD.items():
    name, part = want if isinstance(want, tuple) else (want, None)
    found = [f for f in glob.glob('assets/**/*.jpeg', recursive=True) if name in f]
    assert len(found) == 1, (key, found)
    im = ImageOps.exif_transpose(Image.open(found[0])).convert('RGB')
    if part:
        im = im.crop([round(v * s) for v, s in zip(part, im.size * 2)])
    im.thumbnail((2560, 2560), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.15)).enhance(1.04)
    im.save(f'site/src/assets/projects/{key}.jpg', quality=92, optimize=True, progressive=True)
    print(key, im.size)
