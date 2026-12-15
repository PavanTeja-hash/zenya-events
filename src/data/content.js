/**
 * All copy, imagery and venue data lives here so components stay presentational.
 * Every photo is Zenya's own (from the venue's WedMeGood portfolio), saved locally in /public/photos.
 * Facts come from the venue's public listing; contact numbers are placeholders until the client shares real ones.
 */

/** Photo path helpers. `p(12)` is the full-size image, `t(12)` the light thumbnail. */
const pad = (n) => String(n).padStart(3, '0');
export const p = (n) => `/photos/${pad(n)}.webp`;
export const t = (n) => `/photos/sm/${pad(n)}.webp`;

/* ------------------------------------------------------------------ */
/* Venue + contact                                                     */
/* ------------------------------------------------------------------ */
export const VENUE = {
  name: 'Zenya Events & Spaces',
  addressLines: ['189, 4th Cross, 4th Main Road', 'JP Nagar 4th Phase, Dollar Layout', 'Bengaluru 560078'],
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Zenya+Events+and+Spaces+JP+Nagar+4th+Phase+Bengaluru',
  phoneDisplay: '090000 00000', // placeholder
  phoneHref: 'tel:+919000000000',
  whatsapp: '919000000000', // placeholder
  email: 'hello@zenyaevents.in', // placeholder
  since: 2023,
  startingRent: '₹50,000',
  rating: '5.0',
  reviewCount: 4,
};

export const whatsappLink = (text) => `https://wa.me/${VENUE.whatsapp}?text=${encodeURIComponent(text)}`;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
export const NAV_LINKS = [
  { label: 'Walk through', href: '#walk' },
  { label: 'Spaces', href: '#spaces' },
  { label: 'Theme studio', href: '#studio' },
  { label: 'Lookbook', href: '#lookbook' },
  { label: 'Visit', href: '#visit' },
];

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
export const HERO = {
  slides: [72, 16, 30, 133, 20],
  stats: [
    { value: 100, suffix: '', label: 'guests on the garden lawn' },
    { value: 120, suffix: '', label: 'guests in the indoor banquet' },
    { value: 2023, suffix: '', label: 'hosting since', plain: true },
  ],
};

export const MARQUEE_WORDS = ['Birthdays', 'Baby showers', 'Mehendi', 'Haldi', 'Engagements', 'Bridal showers', 'Intimate weddings', 'Brand launches', 'Pop-ups'];

/* ------------------------------------------------------------------ */
/* Spaces                                                              */
/* ------------------------------------------------------------------ */
export const ZONES = {
  lawn: {
    id: 'lawn',
    label: 'The Garden Lawn',
    short: 'Garden Lawn',
    icon: 'Sun',
    capacity: '80 seated, 100 floating',
    blurb: 'An open lawn with a soft green carpet, white garden walls and trees overhead. Wide enough for an aisle, a stage and a dance floor at once.',
    photos: [72, 2, 105, 46, 133, 109],
  },
  covered: {
    id: 'covered',
    label: 'The Covered Dining',
    short: 'Covered Dining',
    icon: 'Umbrella',
    capacity: 'Seats your lawn guests',
    blurb: 'A glass-roofed pergola right off the lawn, hung with greenery. Dinner stays outdoors and dry, whatever the sky decides.',
    photos: [44, 45, 93, 103, 91, 106],
  },
  indoor: {
    id: 'indoor',
    label: 'The Indoor Banquet',
    short: 'Indoor Banquet',
    icon: 'Lamp',
    capacity: '100 seated, 120 floating',
    blurb: 'A bright, air-conditioned hall with a gloss floor, cove lighting and a stage wall that takes any backdrop you bring.',
    photos: [73, 98, 118, 113, 127, 1],
  },
};

export const OCCASIONS = ['Birthday', 'Baby Shower', 'Mehendi or Haldi', 'Engagement', 'Bridal Shower', 'Brand Launch or Pop-up'];
export const ALL_OCCASIONS = [...OCCASIONS, 'Intimate Wedding', 'Something else'];

/** The drawer shows a preview photo for the chosen space; keep the old shape it expects. */
export const SCENES = Object.fromEntries(
  Object.values(ZONES).map((z) => [z.id, Object.fromEntries(ALL_OCCASIONS.map((o) => [o, { image: p(z.photos[0]) }]).concat([['Engagement', { image: p(z.photos[0]) }]]))])
);

/* ------------------------------------------------------------------ */
/* 3D walk-through: real photos hung in space, zone by zone            */
/* ------------------------------------------------------------------ */
export const WALK = [
  { id: 'arrive', title: 'Arrive', note: 'Through the gate, the lawn opens up ahead.', photos: [72, 133, 105, 48] },
  { id: 'lawn', title: 'The Garden Lawn', note: '80 seated, 100 floating, under the trees.', photos: [2, 46, 109, 33, 89, 57] },
  { id: 'covered', title: 'The Covered Dining', note: 'A glass roof, hanging greens, dinner outdoors.', photos: [44, 45, 93, 103, 110] },
  { id: 'indoor', title: 'The Indoor Banquet', note: '100 seated, 120 floating, air-conditioned.', photos: [73, 98, 118, 113, 129] },
  { id: 'night', title: 'After Dark', note: 'Lights up, music on, the party moves outside.', photos: [30, 20, 130, 40] },
];

/* ------------------------------------------------------------------ */
/* Theme studio: real setups at Zenya, by occasion                     */
/* ------------------------------------------------------------------ */
export const STUDIO = [
  { id: 'kids', label: 'Birthdays & kids', items: [13, 10, 25, 54, 41, 79, 112, 20, 68, 55] },
  { id: 'shower', label: 'Baby & bridal showers', items: [51, 71, 38, 42, 43, 69, 52, 135] },
  { id: 'haldi', label: 'Mehendi & haldi', items: [7, 16, 9, 15, 18, 22, 77, 96, 80] },
  { id: 'engage', label: 'Engagements & dinners', items: [4, 30, 26, 31, 36, 62, 100, 120, 61] },
  { id: 'brand', label: 'Launches & corporate', items: [34, 115, 116, 117, 104, 124] },
];

/* ------------------------------------------------------------------ */
/* Lookbook                                                            */
/* ------------------------------------------------------------------ */
export const LOOKBOOK = [
  { id: 'lb-1', n: 16, alt: 'Marigold and white floral stage with a cream sofa', occasion: 'Haldi', caption: 'Marigold, white and gold.', aspect: 'aspect-[4/5]', layout: 'md:col-span-5', speed: 60 },
  { id: 'lb-2', n: 13, alt: 'Pastel fairytale castle backdrop on the lawn', occasion: 'Birthday', caption: 'A castle, for one afternoon.', aspect: 'aspect-square', layout: 'md:col-span-4 md:col-start-8 md:mt-40', speed: -40 },
  { id: 'lb-3', n: 30, alt: 'Evening stage with warm string lights and white florals', occasion: 'Engagement', caption: 'The lights come on.', aspect: 'aspect-[3/4]', layout: 'md:col-span-4 md:col-start-2 md:-mt-16', speed: 60 },
  { id: 'lb-4', n: 44, alt: 'Round tables under hanging greenery in the covered dining', occasion: 'Dinner', caption: 'Dinner under the glass roof.', aspect: 'aspect-[5/4]', layout: 'md:col-span-6 md:col-start-7 md:mt-12', speed: -60 },
  { id: 'lb-5', n: 7, alt: 'Pink and orange canopy over a mehendi seating area', occasion: 'Mehendi', caption: 'Colour, overhead.', aspect: 'aspect-[4/5]', layout: 'md:col-span-4 md:col-start-2 md:-mt-8', speed: 50 },
  { id: 'lb-6', n: 62, alt: 'White and marigold floral frame with brass urlis on a wooden deck', occasion: 'Haldi', caption: 'Flowers, water and brass.', aspect: 'aspect-[4/5]', layout: 'md:col-span-5 md:col-start-7 md:mt-16', speed: -50 },
].map((m) => ({ ...m, src: p(m.n) }));

/* ------------------------------------------------------------------ */
/* Good to know (from the venue's listing)                             */
/* ------------------------------------------------------------------ */
export const POLICIES = [
  { k: 'Catering', n: 61, v: 'Bring your caterer or pick from the panel. A service kitchen is there for heating and plating; cooking on site is not allowed.' },
  { k: 'Decor', n: 4, v: 'Outside decorators are welcome. The stage walls and lawn take any theme.' },
  { k: 'Drinks', n: 44, v: 'No in-house bar. Outside alcohol is permitted.' },
  { k: 'Music', n: 30, v: 'A sound system with microphones is included. Bring your own DJ if you like.' },
  { k: 'Team', n: 115, v: 'In-house staff on the day: a manager and housekeeping to keep things running.' },
  { k: 'Parking', n: 72, v: 'Sufficient parking for your guests.' },
  { k: 'Stay', n: 1, v: 'One room on the property for getting ready or resting.' },
  { k: 'Rental', n: 133, v: 'From ₹50,000 per function, taxes extra. Quotes vary with date and guest count.' },
];

/* ------------------------------------------------------------------ */
/* Guest words (verbatim, from the venue's WedMeGood reviews)          */
/* ------------------------------------------------------------------ */
export const REVIEWS = [
  { name: 'Smitha', when: 'Mehendi party', text: 'Everything from the lighting to decor to the food was beyond perfect!' },
  { name: 'Seema Herle', when: 'WedMeGood review', text: '“Beautiful good things don’t come cheap” perfectly describes Zenya.' },
  { name: 'Umasuryaprakash', when: 'WedMeGood review', text: 'Very good venue, compact and good for birthday and small celebrations!' },
  { name: 'Hariank Devaiah', when: 'WedMeGood review', text: 'Beautiful place. Very aesthetic. Had a fun time.' },
];

export const FAQS = [
  { q: 'How many guests can Zenya host?', a: 'The garden lawn takes 80 seated or 100 standing. The indoor banquet takes 100 seated or 120 standing. Many hosts use both, welcome drinks outside and dinner inside.' },
  { q: 'Can we bring our own caterer and decorator?', a: 'Yes. Outside decorators are welcome and you can bring your caterer or choose from the venue panel. Food can be heated and plated in the service kitchen; cooking is not allowed on the property.' },
  { q: 'Is alcohol allowed?', a: 'There is no in-house bar, but outside alcohol is permitted.' },
  { q: 'Can we bring a DJ?', a: 'Yes. A sound system with microphones is included, and an outside DJ is permitted.' },
  { q: 'What does it cost?', a: 'Rental starts at ₹50,000 per function, taxes extra. The final quote depends on the date, space and guest count.' },
  { q: 'Is there parking?', a: 'Yes, there is sufficient parking for guests.' },
];
