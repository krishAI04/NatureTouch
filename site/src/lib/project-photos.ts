// Build-time helper: every graded master for a project, in order (01.jpg is the cover).
const all = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*/*.jpg', { eager: true });

export function photosOf(slug: string): ImageMetadata[] {
  return Object.entries(all)
    .filter(([path]) => path.includes(`/projects/${slug}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, m]) => m.default);
}

/** '<slug>/<NN>' for a photo, used to look up its alt text */
export function keyOf(img: ImageMetadata): string {
  const hit = Object.entries(all).find(([, m]) => m.default === img);
  const m = hit?.[0].match(/projects\/([^/]+)\/(\d+)\.jpg$/);
  return m ? `${m[1]}/${m[2]}` : '';
}

export const coverOf = (slug: string) => photosOf(slug)[0];

// Covers picked by measured sharpness (edge variance at a common size, 15 Dec 2026), not by pixel count:
// several older masters are large only because they were upscaled from small phone photos.
// Projects not listed keep their 01 photo, which was chosen by eye.
const SHARPEST: Record<string, string> = {
  'vinay-bajaj-farm-house': '02', romansque: '04', 'signature-home': '02', 'avinash-maruti-home': '01',
  'raipur-airport': '02', 'jspl-naya-raipur': '01', 'avinash-new-county': '02', 'khanuj-khanna': '01',
};

/** The photo a project leads with: its card, its page header and its pin-board print. */
export const heroOf = (slug: string) => {
  const all = photosOf(slug);
  const n = SHARPEST[slug] ?? '01';
  return all.find((img) => keyOf(img).endsWith(`/${n}`)) ?? all[0];
};
