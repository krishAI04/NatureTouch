// Sizes for a photo shown cropped to a frame of another shape (object-fit: cover).
// The image service crops to the frame's aspect, so the browser's `sizes` choice matches what is on screen
// instead of fetching a frame-width image and stretching it to cover. Widths never exceed the cropped original.
export function cropTo(img: { width: number; height: number }, aspect: number, candidates = [360, 540, 720, 960, 1280]) {
  const maxW = Math.floor(Math.min(img.width, img.height * aspect));
  const widths = [...new Set(candidates.filter((w) => w < maxW).concat(maxW))];
  return { width: maxW, height: Math.round(maxW / aspect), widths };
}
