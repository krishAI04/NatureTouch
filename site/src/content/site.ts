// Site content for the Nature Touch concept demo.
// DEMO = written for the pitch, not supplied by Nature Touch. Listed in docs/BACKLOG.md
// ("Demo content to replace"). Real facts (names, services, clients, contacts) come from naturetouch.co.in.

export const DEMO = true;

export const company = {
  name: 'Nature Touch Landscape Pvt. Ltd.',
  short: 'Nature Touch',
  tagline: 'Go Green',
  address: 'B-65 Geekay Mile Stone, New Rajendra Nagar, Ring Road No.1, Raipur (C.G.)',
  phones: ['+91 999 355 0303', '(0771) 4009300', '+91 82249-19000'],
  email: 'info@naturetouch.co.in',
  whatsapp: 'https://wa.me/919993550303',
  associate: 'Rain Bird',
  clients: ['JSPL', 'NRDA', 'Wallfort', 'Avinash Group', 'Singhania'],
};

export type Project = {
  slug: string;
  name: string;
  type: string;
  place: string;
  year: string;        // DEMO
  area: string;        // DEMO
  scope: string[];     // DEMO (drawn from the real service list)
  story: string;       // DEMO
  photos: number;      // count of graded masters in src/assets/projects/<slug>/
};

export const projects: Project[] = [
  // 14 Dec 2026 photo set: sharp, recent photographs, so these lead the site.
  // Godrej Greenvale Estate was identified online from the hoardings in the photos (name, road and 47 acres are public).
  // The others are named for what the garden is (Krish, 15 Dec: descriptive names, not place names); no client addresses.
  {
    slug: 'godrej-greenvale-estate', name: 'Godrej Greenvale Estate', type: 'Residential township', place: 'Old Dhamtari Road, Raipur',
    year: '2025', area: '47 acres', photos: 12,
    scope: ['Show gardens', 'Linear park and water channel', 'Palm walks', 'Sales gallery landscape'],
    story: 'Show gardens for a plotted township: a long linear park with a stone water channel and foxtail palms, stepping-stone walks under young trees, and planting around the sales gallery.',
  },
  {
    slug: 'courtyard-farmhouse', name: 'Courtyard Farmhouse', type: 'Farmhouse', place: 'Raipur',
    year: '2025', area: 'Farmhouse estate', photos: 23,
    scope: ['Stamped drives', 'Verandah planting', 'Palm groves', 'Garden pavilion'],
    story: 'Curving stamped drives between clipped hedges lead to a bungalow, a Buddha in its own round garden, shaded lawns with palm groves and a steel pavilion under the trees.',
  },
  {
    slug: 'modern-house', name: 'Modern House', type: 'Residential', place: 'Raipur',
    year: '2025', area: 'Private residence', photos: 6,
    scope: ['Lawn and planting', 'Pool garden', 'Atrium planting', 'Green wall'],
    story: 'Soft curves of lawn against a crisp concrete house: palms and frangipani along the walls, planting round the pool, an alocasia atrium inside and a green wall at the gate.',
  },
  {
    slug: 'garden-villa', name: 'Garden Villa', type: 'Residential', place: 'Raipur',
    year: '2025', area: 'Private residence', photos: 6,
    scope: ['Verandah planting', 'Plunge pool garden', 'Stairwell topiary', 'Entrance planters'],
    story: 'Planting that runs from the garden into the house: a shaded verandah, a plunge pool tucked into greenery, a topiary in the stairwell and planters at every door.',
  },
  {
    slug: 'avenue-gardens', name: 'Avenue Gardens', type: 'Campus', place: 'Raipur',
    year: '2025', area: 'Campus avenues', photos: 12,
    scope: ['Avenue planting', 'Coleus and spider-plant borders', 'Palm walks', 'Lawns'],
    story: 'Long avenues of young trees over ribbons of red coleus and spider plants, fan-palm walks and open lawns that will grow into shade.',
  },
  {
    slug: 'riverside-woods', name: 'Riverside Woods', type: 'Farmhouse', place: 'Raipur region',
    year: '2025', area: 'Riverside estate', photos: 8,
    scope: ['Woodland clearing', 'Lawns under old trees', 'Orchard planting'],
    story: 'A stretch of old woodland on a river bend, cleared beneath the canopy so lawns run under the trees down to the water.',
  },
  {
    slug: 'khanuj-khanna', name: 'Khanuj Khanna Residence', type: 'Farmhouse', place: 'Dharampura, Raipur',
    year: '2021', area: '1.2 acres', photos: 8,
    scope: ['Landscape design', 'Pergola and deck', 'Swimming pool', 'Palm avenue', 'Irrigation'],
    story: 'A flat field turned into a sequence of rooms: a palm avenue that walks you in, a circular lawn for family evenings, and a timber pergola over the deck that steps down from the house.',
  },
  {
    slug: 'vinay-bajaj-farm-house', name: 'Vinay Bajaj Farm House', type: 'Farmhouse', place: 'Raipur outskirts',
    year: '2021', area: '2 acres', photos: 3,
    scope: ['Master plan', 'Serpentine paths', 'Pool and lily pond', 'Lawn and palms'],
    story: 'Built from bare red earth: a serpentine brick path loops the house, a lawn opens in front of the porch, and a lily pond with a timber bridge closes the walk.',
  },
  {
    slug: 'signature-home', name: 'Signature Homes', type: 'Residential', place: 'Raipur',
    year: '2020', area: '18,000 sq ft podium', photos: 3,
    scope: ['Podium landscape', 'Pool deck', 'Geometric paving', 'Play area'],
    story: 'A podium garden drawn as one zigzag: stepping-stone paths cut through lawns and planting to two pools and a play court, all over a concrete slab.',
  },
  {
    slug: 'avinash-new-county', name: 'Avinash New County', type: 'Residential township', place: 'Raipur',
    year: '2021', area: '3.5 acres of common greens', photos: 7,
    scope: ['Rooftop and podium lawns', 'Topiary', 'Play area', 'Pool surround'],
    story: 'Shared greens for a township: clipped topiary, stepping-stone lawns, a play garden and planting that keeps the pool deck shaded.',
  },
  {
    slug: 'avinash-maruti-home', name: 'Avinash Maruti Home', type: 'Residential', place: 'Raipur',
    year: '2021', area: 'Township avenues', photos: 3,
    scope: ['Avenue planting', 'Roundabout gardens', 'Terrace planting'],
    story: 'Street trees, roundabout gardens and terrace planting that give a new township its green spine.',
  },
  {
    slug: 'romansque', name: 'Romansque', type: 'Residential', place: 'Raipur',
    year: '2020', area: '1.5 acres', photos: 4,
    scope: ['Central garden', 'Gazebos', 'Seasonal beds', 'Play court'],
    story: 'A central garden ringed by villas, with red-roofed gazebos, seasonal colour beds and a play court at its heart.',
  },
  {
    slug: 'raipur-airport', name: 'Swami Vivekananda Airport', type: 'Government', place: 'Raipur',
    year: '2019', area: 'Forecourt and approach', photos: 5,
    scope: ['Forecourt landscape', 'Fountain', 'Flower beds', 'Water feature'],
    story: 'The city\'s welcome: forecourt lawns, a fountain and flowering beds along the approach, built to stay green through Raipur summers.',
  },
  {
    slug: 'jspl-naya-raipur', name: 'JSPL', type: 'Industrial', place: 'Naya Raipur',
    year: '2019', area: 'Campus greens', photos: 7,
    scope: ['Campus landscape', 'Avenue planting', 'Lawns', 'Maintenance'],
    story: 'Campus greens for an industrial client: avenue planting, broad lawns and beds kept in shape by our maintenance teams.',
  },
];

/** DEMO: plants that drift through each case study's site walk, by project type. */
export const plantsByType: Record<string, string[]> = {
  Campus: ['Bismarck palm', 'Fan palm', 'Coleus', 'Spider plant', 'Foxtail palm', 'Bermuda lawn', 'Cassia'],
  Farmhouse: ['Foxtail palm', 'Bougainvillea', 'Frangipani', 'Mango', 'Ixora', 'Bermuda lawn', 'Areca palm', 'Hibiscus'],
  Residential: ['Areca palm', 'Ficus', 'Mondo grass', 'Duranta', 'Cycas', 'Cordyline', 'Bougainvillea', 'Golden cypress'],
  'Residential township': ['Ficus', 'Topiary box', 'Areca palm', 'Mondo grass', 'Duranta', 'Ixora', 'Bermuda lawn'],
  Government: ['Royal palm', 'Bougainvillea', 'Canna', 'Bermuda lawn', 'Ixora', 'Golden duranta', 'Neem'],
  Industrial: ['Neem', 'Gulmohar', 'Royal palm', 'Bermuda lawn', 'Ixora', 'Bougainvillea', 'Cassia'],
};

/** Full project index, as listed on naturetouch.co.in/projects (names tidied; photographed ones link to case studies). */
export const projectIndex: { name: string; type: 'Farmhouse' | 'Residential' | 'Public'; slug?: string }[] = [
  { name: 'Godrej Greenvale Estate', type: 'Residential', slug: 'godrej-greenvale-estate' },
  { name: 'Courtyard Farmhouse', type: 'Farmhouse', slug: 'courtyard-farmhouse' },
  { name: 'Modern House', type: 'Residential', slug: 'modern-house' },
  { name: 'Garden Villa', type: 'Residential', slug: 'garden-villa' },
  { name: 'Avenue Gardens', type: 'Public', slug: 'avenue-gardens' },
  { name: 'Riverside Woods', type: 'Farmhouse', slug: 'riverside-woods' },
  { name: 'Khanuj Khanna Residence', type: 'Farmhouse', slug: 'khanuj-khanna' },
  { name: 'Vinay Bajaj Farm House', type: 'Farmhouse', slug: 'vinay-bajaj-farm-house' },
  { name: 'Ramesh Agrawal Farm House', type: 'Farmhouse' },
  { name: 'Kalpvriksh', type: 'Farmhouse' },
  { name: 'Signature Homes', type: 'Residential', slug: 'signature-home' },
  { name: 'Avinash New County', type: 'Residential', slug: 'avinash-new-county' },
  { name: 'Avinash Maruti Home', type: 'Residential', slug: 'avinash-maruti-home' },
  { name: 'Romansque', type: 'Residential', slug: 'romansque' },
  { name: 'Wallfort Orchid', type: 'Residential' },
  { name: 'Sun City', type: 'Residential' },
  { name: 'Twin City', type: 'Residential' },
  { name: 'Swami Vivekananda Airport', type: 'Public', slug: 'raipur-airport' },
  { name: 'Serikhedi', type: 'Public' }, // case study withdrawn 15 Dec 2026: only blurry video stills exist
  { name: 'JSPL', type: 'Public', slug: 'jspl-naya-raipur' },
  { name: 'Gaurav Path', type: 'Public' },
  { name: 'GMR Chowk', type: 'Public' },
  { name: 'NRDA', type: 'Public' },
  { name: 'Avinash Time Square', type: 'Public' },
];

export type Chapter = { id: string; title: string; services: { name: string; blurb: string; seen?: boolean }[] };

// Service names are exact (naturetouch.co.in/services); blurbs are DEMO.
export const chapters: Chapter[] = [
  // The original 12 service names are exact (naturetouch.co.in/services). Services marked `seen` were added on
  // 15 Dec 2026 from what the delivered gardens' photographs show; blurbs are written for the site.
  {
    id: 'design-build', title: 'Design & build',
    services: [
      { name: 'Creative Landscape design & Development', blurb: 'Drawn by our in-house architects, built by our own teams.' },
      { name: 'Show gardens & sales-gallery landscapes', blurb: 'Themed gardens, linear parks and arrival courts that sell a township before it is built.', seen: true },
      { name: 'Township & campus landscapes', blurb: 'Avenues, parks and shared greens planned for whole estates.', seen: true },
      { name: 'Terrace garden & Rock Garden', blurb: 'Light soils, proper waterproofing and planting that suits a roof.' },
      { name: 'Interior landscape Services', blurb: 'Atrium planters, indoor greens and planted offices.' },
      { name: 'Landscape renovation / enhancement & maintenance', blurb: 'We revive tired gardens and keep new ones in shape.' },
    ],
  },
  {
    id: 'planting', title: 'Planting',
    services: [
      { name: 'Avenue & roadside planting', blurb: 'Tree-lined drives and medians, planted to grow into shade.', seen: true },
      { name: 'Palm groves & palm walks', blurb: 'Foxtail, fan and Bismarck palms set out in rows and groves.', seen: true },
      { name: 'Seasonal colour beds', blurb: 'Ribbons of coleus, cannas and lilies that hold colour year round.', seen: true },
      { name: 'Topiary & clipped hedges', blurb: 'Shaped shrubs, hedges and screens kept crisp.', seen: true },
      { name: 'Lawns & turf', blurb: 'Even, hard-wearing lawns laid and kept green.', seen: true },
      { name: 'Woodland & orchard planting', blurb: 'Old trees kept and cleared beneath; orchards planted to fruit.', seen: true },
    ],
  },
  {
    id: 'water', title: 'Water',
    services: [
      { name: 'Swimming pools & spas', blurb: 'Pools designed with the garden around them, not after it.' },
      { name: 'Waterfalls Fountains, Ponds & Other Water Features', blurb: 'Rills, ponds and fountains that sound as good as they look.' },
      { name: 'Water channels & reflecting rills', blurb: 'Long stone channels that run water through a park.', seen: true },
      { name: 'Sprinkler Irrigation System', blurb: 'Automated irrigation with Rain Bird equipment.' },
      { name: 'Water management (STP Plant)', blurb: 'Treated water reused for the garden.' },
      { name: 'Rain Water harvesting', blurb: 'Monsoon water stored and returned to the ground.' },
    ],
  },
  {
    id: 'built', title: 'Built outdoors',
    services: [
      { name: 'Decks pergolas & custom outdoor structures', blurb: 'Timber decks, pergolas and steel pavilions made for the site.' },
      { name: 'Patios Walkways & paving', blurb: 'Stone, brick and stepping-stone paths that age well.' },
      { name: 'Stamped-concrete drives & forecourts', blurb: 'Curving patterned drives edged with hedges.', seen: true },
      { name: 'Green walls & vertical gardens', blurb: 'Planted walls and pot-walls at gates and courtyards.', seen: true },
      { name: 'Garden art & sculpture', blurb: 'Sculptures and statues given a garden setting of their own.', seen: true },
    ],
  },
  {
    id: 'light', title: 'Light',
    services: [
      { name: 'Electrical & Landscape lighting', blurb: 'Uplights, path lights and warm pergola light for evenings outdoors.' },
      { name: 'Bollards & garden lamps', blurb: 'Low lights along paths, lawns and stepping stones.', seen: true },
    ],
  },
];

export const about = {
  // DEMO
  lede: 'We are landscape designers and builders from Raipur. Our architects draw the garden, our teams build it, and our own nursery grows the plants that go into it.',
  steps: [
    { title: 'Visit the site', text: 'We walk the plot, test the soil and look at sun, wind and water.' },
    { title: 'Draw the plan', text: 'Our architects prepare a plan with paths, lawns, water and planting.' },
    { title: 'Build it', text: 'Our teams handle earthwork, paving, water features, lighting and planting.' },
    { title: 'Look after it', text: 'Maintenance visits keep the garden growing the way it was drawn.' },
  ],
};

/** Plants photographed at the nursery (cut-outs in src/assets/plants/). Groups follow naturetouch.co.in. */
export const nurseryPlants = [
  { n: 'coleus', name: 'Coleus', latin: 'Coleus scutellarioides', group: 'Ornamental' },
  { n: 'begonia', name: 'Begonia', latin: 'Begonia semperflorens', group: 'Ornamental' },
  { n: 'cordyline', name: 'Cordyline', latin: 'Cordyline fruticosa', group: 'Ornamental' },
  { n: 'echeveria', name: 'Agave', latin: 'Agave potatorum', group: 'Decorative' },
  { n: 'anthurium', name: 'Anthurium', latin: 'Anthurium andraeanum', group: 'Decorative' },
  { n: 'rubber-plant', name: 'Rubber plant', latin: 'Ficus elastica', group: 'Indoor-Outdoor' },
  { n: 'dracaena', name: 'Song of India', latin: 'Dracaena reflexa', group: 'Indoor-Outdoor' },
  { n: 'ficus', name: 'Ficus Audrey', latin: 'Ficus benghalensis', group: 'Indoor-Outdoor' },
  { n: 'areca-palm', name: 'Areca palm', latin: 'Dypsis lutescens', group: 'Palms' },
  { n: 'sago-palm', name: 'Sago palm', latin: 'Cycas revoluta', group: 'Palms' },
];

export const nursery = {
  name: 'Nature Care',
  site: 'https://natureecarenursery.in', // the nursery's own website (Krish, 15 Dec 2026)
  // Plant groups as named on naturetouch.co.in
  groups: ['Ornamental', 'Decorative', 'Indoor-Outdoor', 'Avenue', 'Fruits', 'Palms'],
  // DEMO: one line per group, and the unphotographed groups as names
  notes: {
    Ornamental: 'Colour and pattern for beds, borders and seasonal displays.',
    Decorative: 'Sculptural plants for pots, courtyards and rockeries.',
    'Indoor-Outdoor': 'Hardy foliage that is as happy on a verandah as in a living room.',
    Palms: 'Grown on to size for avenues, pool edges and courtyards.',
    Avenue: 'Neem, Gulmohar, Kadam, Cassia and Royal palm, grown to transplant size.',
    Fruits: 'Mango, guava, lemon, chikoo and pomegranate, grafted for farmhouse orchards.',
  } as Record<string, string>,
};
