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
  year?: string;       // add only once the company confirms it; the page shows it when present
  area?: string;       // same
  scope: string[];     // DEMO (drawn from the real service list)
  story: string;       // DEMO
  plants?: string[];   // plants seen in the photos; otherwise the list for its type is used
  photos: number;      // count of graded masters in src/assets/projects/<slug>/
};

export const projects: Project[] = [
  // 14 Dec 2026 photo set: sharp, recent photographs, so these lead the site.
  // Godrej Greenvale Estate was identified online from the hoardings in the photos (name, road and 47 acres are public).
  // The others are named for what the garden is (Krish, 15 Dec: descriptive names, not place names); no client addresses.
  {
    slug: 'godrej-greenvale-estate', name: 'Godrej Greenvale Estate', type: 'Residential township', place: 'Old Dhamtari Road, Raipur',
    photos: 12,
    scope: ['Show gardens', 'Linear park and water channel', 'Palm walks', 'Sales gallery landscape'],
    story: 'Show gardens for a plotted township: a long linear park with a stone water channel and foxtail palms, stepping-stone walks under young trees, and planting around the sales gallery.',
  },
  {
    slug: 'courtyard-farmhouse', name: 'Courtyard Farmhouse', type: 'Farmhouse', place: 'Dharampura, Raipur',
    photos: 23,
    scope: ['Stamped drives', 'Verandah planting', 'Palm groves', 'Garden pavilion'],
    story: 'Curving stamped drives between clipped hedges lead to a bungalow, a Buddha in its own round garden, shaded lawns with palm groves and a steel pavilion under the trees.',
  },
  {
    slug: 'modern-house', name: 'Modern House', type: 'Residential', place: 'Raipur',
    photos: 6,
    scope: ['Lawn and planting', 'Pool garden', 'Atrium planting', 'Green wall'],
    story: 'Soft curves of lawn against a crisp concrete house: palms and frangipani along the walls, planting round the pool, an alocasia atrium inside and a green wall at the gate.',
  },
  {
    slug: 'garden-villa', name: 'Garden Villa', type: 'Residential', place: 'Raipur',
    photos: 6,
    scope: ['Verandah planting', 'Plunge pool garden', 'Stairwell topiary', 'Entrance planters'],
    story: 'Planting that runs from the garden into the house: a shaded verandah, a plunge pool tucked into greenery, a topiary in the stairwell and planters at every door.',
  },
  {
    slug: 'avenue-gardens', name: 'Avenue Gardens', type: 'Campus', place: 'Raipur',
    photos: 12,
    scope: ['Avenue planting', 'Coleus and spider-plant borders', 'Palm walks', 'Lawns'],
    story: 'Long avenues of young trees over ribbons of red coleus and spider plants, fan-palm walks and open lawns that will grow into shade.',
  },
  {
    slug: 'riverside-woods', name: 'Riverside Woods', type: 'Farmhouse', place: 'Raipur region',
    photos: 8,
    scope: ['Woodland clearing', 'Lawns under old trees', 'Orchard planting'],
    story: 'A stretch of old woodland on a river bend, cleared beneath the canopy so lawns run under the trees down to the water.',
  },
  {
    slug: 'khanuj-khanna', name: 'Khanuj Khanna Residence', type: 'Farmhouse', place: 'Nakti, Raipur',
    photos: 8,
    scope: ['Landscape design', 'Pergola and deck', 'Swimming pool', 'Palm avenue', 'Irrigation'],
    story: 'A flat field turned into a sequence of rooms: a palm avenue that walks you in, a circular lawn for family evenings, and a timber pergola over the deck that steps down from the house.',
  },
  {
    slug: 'vinay-bajaj-farm-house', name: 'Vinay Bajaj Farm House', type: 'Farmhouse', place: 'Raipur outskirts',
    photos: 3,
    scope: ['Master plan', 'Serpentine paths', 'Pool and lily pond', 'Lawn and palms'],
    story: 'Built from bare red earth: a serpentine brick path loops the house, a lawn opens in front of the porch, and a lily pond with a timber bridge closes the walk.',
  },
  {
    slug: 'signature-home', name: 'Signature Homes', type: 'Residential', place: 'Raipur',
    photos: 3,
    scope: ['Podium landscape', 'Pool deck', 'Geometric paving', 'Play area'],
    story: 'A podium garden drawn as one zigzag: stepping-stone paths cut through lawns and planting to two pools and a play court, all over a concrete slab.',
  },
  {
    slug: 'avinash-new-county', name: 'Avinash New County', type: 'Residential township', place: 'Raipur',
    photos: 7,
    scope: ['Rooftop and podium lawns', 'Topiary', 'Play area', 'Pool surround'],
    story: 'Shared greens for a township: clipped topiary, stepping-stone lawns, a play garden and planting that keeps the pool deck shaded.',
  },
  {
    slug: 'avinash-maruti-home', name: 'Avinash Maruti Home', type: 'Residential', place: 'Raipur',
    photos: 3,
    scope: ['Avenue planting', 'Roundabout gardens', 'Terrace planting'],
    story: 'Street trees, roundabout gardens and terrace planting that give a new township its green spine.',
  },
  {
    slug: 'romansque', name: 'Romansque', type: 'Residential', place: 'Raipur',
    photos: 6,
    scope: ['Central garden', 'Gazebos', 'Seasonal beds', 'Play court'],
    story: 'A central garden ringed by villas, with red-roofed gazebos, seasonal colour beds and a play court at its heart.',
  },
  {
    slug: 'raipur-airport', name: 'Swami Vivekananda Airport', type: 'Government', place: 'Raipur',
    photos: 11,
    scope: ['Forecourt landscape', 'Fountain', 'Flower beds', 'Water feature'],
    story: 'The city\'s welcome: forecourt lawns, a fountain and flowering beds along the approach, built to stay green through Raipur summers.',
  },
  {
    slug: 'jspl-naya-raipur', name: 'JSPL', type: 'Industrial', place: 'Naya Raipur',
    photos: 7,
    scope: ['Campus landscape', 'Avenue planting', 'Lawns', 'Maintenance'],
    story: 'Campus greens for an industrial client: avenue planting, broad lawns and beds kept in shape by our maintenance teams.',
  },
  // Dec 2026: the photos are Nature Touch's own (Google Maps uploads by their team, and the company presentation)
  {
    slug: 'sun-city', name: 'Sun City', type: 'Residential township', place: 'Raipur',
    photos: 8,
    scope: ['Clipped hedges and colour beds', 'Stepping-stone walks', 'Play area', 'Round lawn and seat wall'],
    story: 'The shared garden of a township: stepping stones between clipped green and copper hedges, a white pergola over the walk, a play area with painted pillars and a round lawn with its own seat wall.',
    plants: ['Copperleaf', 'Golden duranta', 'Red ixora', 'Palms', 'Frangipani', 'Lawn'],
  },
  {
    slug: 'serikhedi', name: 'Serikhedi Garden', type: 'Government', place: 'Naya Raipur',
    photos: 10,
    scope: ['Round garden at the interchange', 'City name in hedges', 'Fountain', 'Lawns and paths'],
    story: 'A round garden inside the road interchange at Naya Raipur, laid out to be read from the air: ringed paths, a fountain at the centre and the name of the city planted in hedges.',
    plants: ['Golden duranta', 'Lawn', 'Clipped hedges', 'Flowering beds'],
  },
  {
    slug: 'iskcon-temple', name: 'ISKCON Temple', type: 'Temple', place: 'Raipur',
    photos: 5,
    scope: ['Paved forecourt', 'Planted walks', 'Lawn and hedges', 'Young shade trees'],
    story: 'A quiet approach to a white temple: a broad paved forecourt, straight planted walks along both sides and young trees that will shade them.',
    plants: ['Lawn', 'Clipped hedges', 'Banana', 'Palms', 'Young shade trees'],
  },
  {
    slug: 'kalpvriksh', name: 'Kalpvriksh Resort and Villas', type: 'Resort', place: 'Raipur', area: '170 acres, with golf course',
    photos: 6,
    scope: ['Resort landscape', 'Golden hedges', 'Lawns', 'Sprinkler irrigation'],
    story: 'Lawns and low golden hedges around long sloping roofs, across a resort with its own golf course, all kept green by sprinklers.',
    plants: ['Golden duranta', 'Lawn', 'Palms', 'Clipped hedges'],
  },
  // 26 Dec 2026: Google Maps photos Krish says are by Nature Touch people (names in naturetouch-photos/GOOGLE-MAPS-NAMES.txt)
  {
    slug: 'lm-farm', name: 'LM Farm', type: 'Farmhouse', place: 'Bilaspur',
    photos: 7,
    scope: ['Pool terrace and date palms', 'Covered walk between pools', 'Clipped lawns', 'Flower beds'],
    story: 'Date palms line a long pool and timber deck. A covered walk crosses the water between creeper-clad pillars, and beyond the house the garden opens into lawns with rounded hedges and a bridge over the pond.',
    plants: ['Date palms', 'Canna', 'Bamboo', 'Clipped hedges', 'Lawn'],
  },
  {
    slug: 'mantralaya', name: 'Mantralaya', type: 'Government', place: 'Naya Raipur',
    photos: 5,
    scope: ['Courtyard lawns', 'Planters and paved walks', 'Hedge beds at the porch', 'Fountain court'],
    story: 'Green courts inside the state secretariat: lawns crossed by paved walks, small clipped trees, hedges and frangipani at the porch, and a fountain in its own pool.',
    plants: ['Lawn', 'Golden clipped trees', 'Frangipani', 'Flowering hedges'],
  },
  {
    slug: 'jindal-power-tamnar', name: 'Jindal Power, Tamnar', type: 'Industrial', place: 'Tamnar, Raigarh',
    photos: 8,
    scope: ['Broad lawns', 'Curved hedge beds', 'Potted borders', 'Roadside planting'],
    story: 'A power plant with a garden at its door: broad lawns in front of the low buildings, flower beds drawn in curves of clipped hedge and golden planting along the roads.',
    plants: ['Lawn', 'Golden duranta', 'Clipped hedges', 'Potted palms'],
  },
  {
    slug: 'rockfield', name: 'Rockfield', type: 'Farmhouse plots', place: 'Raipur',
    photos: 7,
    scope: ['Poolside planting', 'Stone paths', 'Pergola', 'Lawn and hedges'],
    story: 'White cottages with tiled roofs, set among palms and shade trees. Stone paths lead round a blue pool to a slatted pergola, with soft grasses and fan palms close to the walls.',
    plants: ['Fan palms', 'Coconut palms', 'Ornamental grass', 'Shade trees', 'Lawn'],
  },
  {
    slug: 'jindal-township', name: 'Jindal Township', type: 'Residential township', place: 'Raigarh',
    photos: 9,
    scope: ['Avenue trees', 'Paved lanes and planted beds', 'Terraced hedges', 'Seasonal flowers'],
    story: 'A steel town that lives under trees. Avenues close overhead, paved lanes run between planted beds, and hedges step up in green, gold and red with marigolds along the kerb.',
    plants: ['Marigold', 'Golden duranta', 'Clipped hedges', 'Palms', 'Shade trees'],
  },
  {
    slug: 'twin-city', name: 'Twin City', type: 'Residential township', place: 'Kumhari, Raipur',
    photos: 5,
    scope: ['Entrance circle', 'Palm-lined road', 'Topiary', 'Bamboo garden'],
    story: 'The welcome to a township: palms rise out of a curved entrance wall and line the road beyond. At the office, clipped trees stand in a row and a stone Buddha sits against bamboo.',
    plants: ['Palms', 'Bamboo', 'Clipped ficus', 'Lawn'],
  },
  {
    slug: 'sainik-school', name: 'Sainik School', type: 'School', place: 'Ambikapur',
    photos: 6,
    scope: ['Hedges and young trees', 'Planted roundabouts', 'Palm beds', 'Lawns'],
    story: 'A school campus with golden hedges along its drive, fan palms and sago palms by the paving, and round islands that mark each turn of the road, one of them with an aircraft on show.',
    plants: ['Golden duranta', 'Fan palms', 'Sago palms', 'Young shade trees'],
  },
  {
    slug: 'prem-nagar-udyan', name: 'Prem Nagar Udyan', type: 'Public garden', place: 'Raigarh',
    photos: 6,
    scope: ['Paved walking path', 'Clipped hedges', 'Lawn', 'Pool and statues'],
    story: 'A neighbourhood garden for the morning walk. A green gate opens to a paved path under old trees, past a lawn and a curving blue pool with a line of golden figures behind it.',
    plants: ['Old shade trees', 'Clipped hedges', 'Sago palms', 'Lawn'],
  },
  {
    slug: 'ntpc-sipat', name: 'NTPC Sipat', type: 'Township and stadium', place: 'Sipat, Bilaspur',
    photos: 6,
    scope: ['Lawns', 'Red salvia beds', 'Gazebos', 'Hedges and palms'],
    story: 'Open lawns for a power station township, with ribbons of red salvia, low hedges, small tiled gazebos to sit in and a bridge over a round pond.',
    plants: ['Red salvia', 'Clipped hedges', 'Sago palms', 'Lawn'],
  },
  {
    slug: 'jindal-patratu', name: 'Jindal, Patratu', type: 'Industrial', place: 'Patratu, Jharkhand',
    photos: 5,
    scope: ['Royal palm avenue', 'Potted flowers', 'Lawns', 'Lakeside planting'],
    story: 'Royal palms and pots of flowers along the campus road, a wide lawn in front of the long white building, and planting that carries on down to the lake.',
    plants: ['Royal palms', 'Dahlias in pots', 'Clipped hedges', 'Lawn'],
  },
  {
    slug: 'jindal-regency', name: 'Hotel Jindal Regency', type: 'Hotel', place: 'Raigarh',
    photos: 3,
    scope: ['Garden lawn', 'Palms at the front', 'Flowering shrubs', 'Entrance planters'],
    story: 'Palms soften the front of the hotel on the street side. Behind it a long lawn sweeps away between rows of trees and frangipani.',
    plants: ['Palms', 'Frangipani', 'Clipped shrubs', 'Lawn'],
  },
  {
    slug: 'wallfort-orchid', name: 'Wallfort Orchid', type: 'Residential', place: 'Raipur',
    photos: 3,
    scope: ['Narrow garden and play area', 'Rounded shrubs', 'Palms', 'Shaded entrance drive'],
    story: 'A garden made in a narrow strip beside the flats: rounded shrubs, a bench, a chequered path and a play area, with palms and a shaded drive at the entrance.',
    plants: ['Palms', 'Rounded shrubs', 'Frangipani', 'Lawn'],
  },
  {
    slug: 'nrda', name: 'NRDA', type: 'Government', place: 'Naya Raipur',
    photos: 3,
    scope: ['Round garden', 'Winding paths', 'Roadside planting', 'Palms'],
    story: 'A round garden held in the curve of a road in the new capital, with winding paths meeting at the centre, and planting that runs on along the roads and the water.',
    plants: ['Lawn', 'Flowering beds', 'Palms', 'Young shade trees'],
  },
  {
    slug: 'nalwa', name: 'Nalwa Steel and Power', type: 'Industrial', place: 'Raigarh',
    photos: 4,
    scope: ['Office garden', 'Potted drive', 'Sago palms', 'Flower beds'],
    story: 'A planted garden around the office of a steel plant: a curve of lawn, sago palms and clipped shrubs, and a long drive edged with golden hedges and pots of flowers.',
    plants: ['Sago palms', 'Areca palms', 'Golden duranta', 'Chrysanthemums', 'Lawn'],
  },
  {
    slug: 'circuit-house', name: 'Circuit House', type: 'Government', place: 'Ambikapur',
    photos: 3,
    scope: ['Garden inside the drive', 'Tree-lined approach', 'Palms and conifers', 'Clipped shrubs'],
    story: 'Old trees shade the way in from the gate. In front of the house a garden of palms and conifers fills the curve of the drive.',
    plants: ['Conifers', 'Palms', 'Old shade trees', 'Clipped shrubs'],
  },
  {
    slug: 'kalindi-kunj', name: 'Kalindi Kunj', type: 'Residential', place: 'Raigarh',
    photos: 3,
    scope: ['Central lawn', 'Rounded trees', 'Palms', 'Boundary planting'],
    story: 'One big shared lawn with the houses around it, edged with rounded trees, palms and small benches.',
    plants: ['Lawn', 'Clipped shade trees', 'Palms'],
  },
  {
    slug: 'avinash-time-square', name: 'Avinash Time Square', type: 'Commercial', place: 'Naya Raipur',
    photos: 5,
    scope: ['Clipped street trees', 'Palms in hedge planters', 'Lawn strips', 'Raised tree beds'],
    story: 'Clipped round trees make a green base for a tall curved building. At the entrance, palms stand in square hedges beside strips of lawn and stone-edged tree beds.',
    plants: ['Palms', 'Clipped ficus', 'Boxed hedges', 'Lawn'],
  },
  {
    slug: 'ntpc-naya-raipur', name: 'NTPC, Naya Raipur', type: 'Office campus', place: 'Naya Raipur',
    photos: 5,
    scope: ['Cactus and rock garden', 'Seasonal flower beds', 'Clipped trees', 'Grass paving'],
    story: 'Gardens around an office: a rock garden of tall cactus, clipped trees with flowers at their feet, and paving laid open so grass can grow through it.',
    plants: ['Cactus', 'Clipped ficus', 'Marigold', 'Petunia', 'Red salvia', 'Lawn'],
  },
];

/** DEMO: plants that drift through each case study's site walk, by project type. */

/** Every project named by Krish, naturetouch.co.in or the company presentation (slide 6 and the captioned slides). */
export type IndexKind = 'Farmhouse' | 'Residential' | 'Public' | 'Industrial';
export const cities = ['Raipur', 'Raigarh', 'Bilaspur and Ambikapur', 'Jharkhand'] as const;
export const projectIndex: { name: string; kind: IndexKind; city: (typeof cities)[number]; slug?: string; note?: string }[] = [
  { name: 'Swami Vivekananda Airport', kind: 'Public', city: 'Raipur', slug: 'raipur-airport', note: 'New terminal' },
  { name: 'Serikhedi Garden', kind: 'Public', city: 'Raipur', slug: 'serikhedi', note: 'Naya Raipur interchange' },
  { name: 'ISKCON Temple', kind: 'Public', city: 'Raipur', slug: 'iskcon-temple' },
  { name: 'Mantralaya', kind: 'Public', city: 'Raipur', slug: 'mantralaya', note: 'Naya Raipur' },
  { name: 'Gaurav Path', kind: 'Public', city: 'Raipur' },
  { name: 'GMR Chowk', kind: 'Public', city: 'Raipur' },
  { name: 'Visual corridors', kind: 'Public', city: 'Raipur' },
  { name: 'NRDA', kind: 'Public', city: 'Raipur', slug: 'nrda', note: 'Naya Raipur' },
  { name: 'Avinash Time Square', kind: 'Public', city: 'Raipur', slug: 'avinash-time-square' },
  { name: 'Avenue Gardens', kind: 'Public', city: 'Raipur', slug: 'avenue-gardens' },
  { name: 'Godrej Greenvale Estate', kind: 'Residential', city: 'Raipur', slug: 'godrej-greenvale-estate' },
  { name: 'Sun City', kind: 'Residential', city: 'Raipur', slug: 'sun-city' },
  { name: 'Kalpvriksh Resort and Villas', kind: 'Residential', city: 'Raipur', slug: 'kalpvriksh', note: '170 acres' },
  { name: 'G.K. Township', kind: 'Residential', city: 'Raipur', note: 'Siltara, 50 acres' },
  { name: 'Romansque', kind: 'Residential', city: 'Raipur', slug: 'romansque' },
  { name: 'Signature Homes', kind: 'Residential', city: 'Raipur', slug: 'signature-home' },
  { name: 'Avinash New County', kind: 'Residential', city: 'Raipur', slug: 'avinash-new-county' },
  { name: 'Avinash Maruti Home', kind: 'Residential', city: 'Raipur', slug: 'avinash-maruti-home' },
  { name: 'Twin City', kind: 'Residential', city: 'Raipur', slug: 'twin-city' },
  { name: 'Wallfort Orchid', kind: 'Residential', city: 'Raipur', slug: 'wallfort-orchid' },
  { name: 'Wallfort Ozone', kind: 'Residential', city: 'Raipur' },
  { name: 'Rockfield', kind: 'Residential', city: 'Raipur', slug: 'rockfield' },
  { name: 'Modern House', kind: 'Residential', city: 'Raipur', slug: 'modern-house' },
  { name: 'Garden Villa', kind: 'Residential', city: 'Raipur', slug: 'garden-villa' },
  { name: 'Khanuj Khanna Residence', kind: 'Farmhouse', city: 'Raipur', slug: 'khanuj-khanna', note: 'Nakti' },
  { name: 'Courtyard Farmhouse', kind: 'Farmhouse', city: 'Raipur', slug: 'courtyard-farmhouse', note: 'Dharampura' },
  { name: 'Vinay Bajaj Farm House', kind: 'Farmhouse', city: 'Raipur', slug: 'vinay-bajaj-farm-house' },
  { name: 'Riverside Woods', kind: 'Farmhouse', city: 'Raipur', slug: 'riverside-woods' },
  { name: 'Ramesh Agrawal Farm House', kind: 'Farmhouse', city: 'Raipur' },
  { name: 'Jindal Steel and Power', kind: 'Industrial', city: 'Raipur', slug: 'jspl-naya-raipur' },
  { name: 'NMDC', kind: 'Industrial', city: 'Raipur' },
  { name: 'NTPC', kind: 'Industrial', city: 'Raipur', slug: 'ntpc-naya-raipur' },
  { name: 'Jindal Township', kind: 'Residential', city: 'Raigarh', slug: 'jindal-township' },
  { name: 'Alliance Builders Friends Colony', kind: 'Residential', city: 'Raigarh' },
  { name: 'Kalindi Kunj', kind: 'Residential', city: 'Raigarh', slug: 'kalindi-kunj' },
  { name: 'Krishna Vatika', kind: 'Residential', city: 'Raigarh' },
  { name: 'Krishna Crown', kind: 'Residential', city: 'Raigarh' },
  { name: 'Prem Nagar Udyan', kind: 'Public', city: 'Raigarh', slug: 'prem-nagar-udyan', note: 'Public garden' },
  { name: 'Hotel Jindal Regency', kind: 'Public', city: 'Raigarh', slug: 'jindal-regency' },
  { name: 'Red Queen Marriage Hall', kind: 'Public', city: 'Raigarh' },
  { name: 'Murli Agrawal Farm House', kind: 'Farmhouse', city: 'Raigarh' },
  { name: 'Murli Agrawal Guest House, Utsav', kind: 'Farmhouse', city: 'Raigarh' },
  { name: 'Jindal Power, Tamnar', kind: 'Industrial', city: 'Raigarh', slug: 'jindal-power-tamnar' },
  { name: 'Nalwa Steel and Power', kind: 'Industrial', city: 'Raigarh', slug: 'nalwa' },
  { name: 'Raigarh Ispat and Power', kind: 'Industrial', city: 'Raigarh' },
  { name: 'Ambika Ispat', kind: 'Industrial', city: 'Raigarh' },
  { name: 'LM Farm', kind: 'Farmhouse', city: 'Bilaspur and Ambikapur', slug: 'lm-farm', note: 'Bilaspur' },
  { name: 'NTPC Sipat Stadium', kind: 'Public', city: 'Bilaspur and Ambikapur', slug: 'ntpc-sipat', note: 'Bilaspur' },
  { name: 'Sainik School', kind: 'Public', city: 'Bilaspur and Ambikapur', slug: 'sainik-school', note: 'Ambikapur' },
  { name: 'Circuit House', kind: 'Public', city: 'Bilaspur and Ambikapur', slug: 'circuit-house', note: 'Ambikapur' },
  { name: 'Jharkhand Airport', kind: 'Public', city: 'Jharkhand' },
  { name: 'Jindal, Patratu', kind: 'Industrial', city: 'Jharkhand', slug: 'jindal-patratu' },
];

/** The services in the company presentation (slides 3, 4, 13-20, 22-25), in the order a site meets them. */
export type Service = { id: string; name: string; blurb: string; includes: string[] };
export const services: Service[] = [
  { id: 'landscape-gardening', name: 'Landscape gardening', blurb: 'The whole garden, drawn by our architects and built by our own crews.', includes: ['Landscape design', 'Lawns', 'Trees and shrubs'] },
  { id: 'farmhouse', name: 'Farmhouse development', blurb: 'From an open field to drives, lawns, palms, a pool and a place to sit.', includes: ['Master plan', 'Drives and paths', 'Pools', 'Orchards'] },
  { id: 'township', name: 'Township planning', blurb: 'Avenues, parks and shared greens for estates, campuses and public land.', includes: ['Central gardens', 'Avenue trees', 'Play areas'] },
  { id: 'home-gardening', name: 'Home gardening', blurb: 'Verandahs, terraces, courtyards and the green corners inside the house.', includes: ['Terrace gardens', 'Rock gardens', 'Indoor plants'] },
  { id: 'vertical-gardens', name: 'Vertical gardens', blurb: 'Living walls for gates, lobbies and courtyards with no ground to spare.', includes: ['Green walls', 'Pot walls', 'Built-in watering'] },
  { id: 'stamp-concrete', name: 'Stamp concrete', blurb: 'Drives and paths pressed with the look of stone, brick or slate.', includes: ['Drives', 'Forecourts', 'Garden paths'] },
  { id: 'irrigation', name: 'Drip and sprinkler irrigation', blurb: 'Automatic watering with Rain Bird equipment, set for each bed and lawn.', includes: ['Drip lines', 'Pop-up sprinklers', 'Timers and valves'] },
  { id: 'water', name: 'Pools, fountains and water', blurb: 'Water to swim in, to listen to, and to save for the summer.', includes: ['Swimming pools', 'Fountains and ponds', 'Rainwater harvesting', 'Sewage treatment (STP)'] },
  { id: 'polyhouse', name: 'Greenhouse and polyhouse', blurb: 'Covered growing houses, built the way we build our own.', includes: ['Polyhouses', 'Greenhouses', 'Shade nets'] },
  { id: 'maintenance', name: 'Garden maintenance', blurb: 'Regular visits that keep a garden the way it was drawn.', includes: ['Lawn care', 'Weed control', 'Plant disease treatment', 'Renovation'] },
  { id: 'nursery', name: 'Plants and pots', blurb: 'Plants from our own nursery, and pots from Milan, Mali, Blossom, Fox, Harshdeep and Sharman.', includes: ['Small to full-grown plants', 'Pots', 'Wholesale and retail'] },
];
/** Named in the presentation or on naturetouch.co.in, without a photo of their own. */
export const alsoDo = ['Decks and pergolas', 'Paving and walkways', 'Garden lighting', 'Sculpture and garden art', 'Waterproofing', 'Pots and garden equipment', 'Interior landscapes', 'Consulting on design'];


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
