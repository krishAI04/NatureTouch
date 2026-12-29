// How each project is shown: its short name, the opening picture, and the photos you walk through.
// `open` names a photo when the sky could not be cut away; otherwise the cut-out in assets/skyline is used.
import { photosOf } from './project-photos';

interface Garden {
  label: string;
  line: number;             // how far down the picture the letters stand (share of its height)
  open?: string;
  pos?: string;             // what a phone's square crop keeps
  ar?: number;              // opening shown this wide (width / height), so the garden shows and not the roof; `pos` says which part
  tour: string[];           // photos in walking order
  to: [number, number];     // the spot you walk towards in the first photo (share of the photo)
  far?: number;             // share of the way there: how far you walk; short where something stands close to the camera
}
export const gardens: Record<string, Garden> = {
  'godrej-greenvale-estate': { label: 'Godrej Greenvale', line: 0.08, pos: '20% 50%', tour: ['04', '03', '06', '01', '09'], to: [0.42, 0.42], far: 0.05 },
  'courtyard-farmhouse': { label: 'Courtyard Farmhouse', line: 0, open: '01', tour: ['12', '03', '14', '09', '18', '07', '16'], to: [0.42, 0.36], far: 0.34 },
  'modern-house': { label: 'Modern House', line: 0.14, pos: '85% 50%', tour: ['02', '05', '06', '03'], to: [0.6, 0.5], far: 0.13 },
  'garden-villa': { label: 'Garden Villa', line: 0, open: '05', tour: ['01', '06', '03', '04'], to: [0.62, 0.45], far: 0.08 },
  'avenue-gardens': { label: 'Avenue Gardens', line: 0.06, tour: ['07', '08', '02', '12', '05'], to: [0.66, 0.62], far: 0.16 },
  'riverside-woods': { label: 'Riverside Woods', line: 0.16, tour: ['05', '01', '02', '04', '06'], to: [0.5, 0.7], far: 0.12 },
  'khanuj-khanna': { label: 'Khanuj Khanna', line: 0.15, tour: ['08', '01', '06', '02', '07', '05'], to: [0.5, 0.58], far: 0.24 },
  'vinay-bajaj-farm-house': { label: 'Vinay Bajaj', line: 0, open: '01', tour: ['03', '02'], to: [0.5, 0.3], far: 0.18 },
  'signature-home': { label: 'Signature Homes', line: 0, open: '02', tour: ['01', '03'], to: [0.5, 0.45], far: 0.14 },
  'avinash-new-county': { label: 'New County', line: 0, open: '02', tour: ['04', '06', '07'], to: [0.5, 0.2], far: 0.07 },
  'avinash-maruti-home': { label: 'Avinash Maruti', line: 0.05, tour: ['03', '02'], to: [0.5, 0.45], far: 0.14 },
  romansque: { label: 'Romansque', line: 0, open: '04', tour: ['01', '03', '05', '06', '02'], to: [0.5, 0.35], far: 0.14 },
  'raipur-airport': { label: 'Raipur Airport', line: 0.025, tour: ['05', '06', '07', '08', '02', '09', '10', '11', '01', '03'], to: [0.52, 0.2], far: 0.2 },
  'jspl-naya-raipur': { label: 'JSPL', line: 0.05, tour: ['04', '02', '03', '07', '06'], to: [0.4, 0.42], far: 0.1 },
  'sun-city': { label: 'Sun City', line: 0.2, pos: '30% 50%', tour: ['02', '05', '01', '06', '07', '04'], to: [0.7, 0.5], far: 0.2 },
  serikhedi: { label: 'Serikhedi', line: 0.015, tour: ['04', '05', '08', '02', '06', '07', '09', '10'], to: [0.62, 0.42], far: 0.14 },
  'iskcon-temple': { label: 'ISKCON', line: 0.2, tour: ['02', '04', '03', '05'], to: [0.4, 0.45], far: 0.36 },
  kalpvriksh: { label: 'Kalpvriksh', line: 0.15, pos: '70% 50%', tour: ['03', '04', '05', '06'], to: [0.5, 0.35], far: 0.24 },
  'lm-farm': { label: 'LM Farm', line: -0.04, pos: '30% 50%', tour: ['02', '03', '04', '05', '06', '07'], to: [0.5, 0.45], far: 0.12 },
  mantralaya: { label: 'Mantralaya', line: 0, open: '01', ar: 2.6, pos: '70% 90%', tour: ['02', '03', '04', '05'], to: [0.5, 0.4], far: 0.12 },
  'jindal-power-tamnar': { label: 'Jindal Power', line: 0.1, pos: '75% 50%', tour: ['03', '07', '08', '02', '04', '05', '06'], to: [0.5, 0.35], far: 0.12 },
  rockfield: { label: 'Rockfield', line: 0, open: '01', ar: 2.6, pos: '45% 75%', tour: ['02', '03', '04', '05', '06', '07'], to: [0.45, 0.45], far: 0.1 },
  'jindal-township': { label: 'Jindal Township', line: 0, open: '01', ar: 2.6, pos: '65% 70%', tour: ['07', '08', '02', '09', '03', '04', '05', '06'], to: [0.42, 0.6], far: 0.25 },
  'twin-city': { label: 'Twin City', line: 0.12, tour: ['05', '02', '03', '04'], to: [0.35, 0.55], far: 0.12 },
  'sainik-school': { label: 'Sainik School', line: 0, open: '01', ar: 2.6, pos: '40% 81%', tour: ['02', '03', '04', '05', '06'], to: [0.5, 0.4], far: 0.08 },
  'prem-nagar-udyan': { label: 'Prem Nagar', line: 0, open: '01', ar: 2.6, pos: '50% 50%', tour: ['02', '03', '04', '05', '06'], to: [0.5, 0.55], far: 0.25 },
  'ntpc-sipat': { label: 'NTPC Sipat', line: 0, open: '01', ar: 2.6, pos: '65% 55%', tour: ['02', '03', '04', '05', '06'], to: [0.4, 0.45], far: 0.1 },
  'jindal-patratu': { label: 'Jindal Patratu', line: 0, open: '01', ar: 2.6, pos: '60% 70%', tour: ['02', '03', '04', '05'], to: [0.6, 0.45], far: 0.08 },
  'jindal-regency': { label: 'Jindal Regency', line: 0, open: '01', ar: 2.6, pos: '25% 100%', tour: ['02', '03'], to: [0.7, 0.35], far: 0.14 },
  'wallfort-orchid': { label: 'Wallfort Orchid', line: 0, open: '01', ar: 2.6, pos: '45% 60%', tour: ['03', '02'], to: [0.6, 0.45], far: 0.16 },
  nrda: { label: 'NRDA', line: 0, open: '01', ar: 2.6, pos: '65% 100%', tour: ['02', '03'], to: [0.6, 0.6], far: 0.1 },
  nalwa: { label: 'Nalwa Steel', line: 0, open: '01', ar: 2.6, pos: '60% 78%', tour: ['02', '03', '04'], to: [0.4, 0.5], far: 0.1 },
  'circuit-house': { label: 'Circuit House', line: 0.1, tour: ['02', '03'], to: [0.48, 0.5], far: 0.25 },
  'kalindi-kunj': { label: 'Kalindi Kunj', line: 0, open: '01', ar: 2.6, pos: '30% 65%', tour: ['02', '03'], to: [0.5, 0.7], far: 0.12 },
  'avinash-time-square': { label: 'Time Square', line: 0, open: '03', ar: 2.6, pos: '35% 35%', tour: ['02', '01', '04', '05'], to: [0.5, 0.65], far: 0.12 },
  'ntpc-naya-raipur': { label: 'NTPC', line: 0, open: '01', ar: 2.6, pos: '45% 86%', tour: ['02', '03', '04', '05'], to: [0.5, 0.5], far: 0.1 },
};

const cuts = import.meta.glob<{ default: ImageMetadata }>('../assets/skyline/*.webp', { eager: true });
const sharp = import.meta.glob<{ default: ImageMetadata }>('../assets/walk/*.jpg', { eager: true });
export const photo = (slug: string, n: string) => photosOf(slug)[Number(n) - 1];
export const openingOf = (slug: string) => (gardens[slug].open ? photo(slug, gardens[slug].open!) : cuts[`../assets/skyline/${slug}.webp`].default);
/** A photo on the tour: a sharpened copy where the original was small. */
export const tourPhoto = (slug: string, n: string) => sharp[`../assets/walk/${slug}-${n}.jpg`]?.default ?? photo(slug, n);
/** Letter size that fits a name across `w` percent of the window. */
export const fitName = (label: string, w = 100) => Math.min(17, (w - 8) / (label.length * 0.575));
