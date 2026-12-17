// The one list of every photograph and film the extension uses.  build-pages.mjs reads it,
// and it is written out as assets/media/manifest.js for the browser.
// status: 'illustrative' for generated imagery; switch to 'verified' only for real, approved project media.
export const STATUS = { ILLUSTRATIVE: 'illustrative', VERIFIED: 'verified' };
const img = (id, w, h, sector, alt, focal = '50% 50%') => ({ id, type: 'image', sector, alt, focal, w, h, aspect: +(w / h).toFixed(4),
  src: `i/${id}-1600.webp`, mobile: `i/${id}-800.webp`, srcset: [[`i/${id}-800.webp`, 800], [`i/${id}-1600.webp`, 1600]], status: STATUS.ILLUSTRATIVE });
const clip = (id, sector, alt, { play = 'loop', focal = '50% 50%', audio = false } = {}) => ({ id, type: 'video', sector, alt, focal, w: 1280, h: 720, aspect: 1.7778,
  src: `v/${id}.mp4`, mobile: `v/${id}-m.mp4`, poster: `v/${id}.webp`, end: play === 'scrub' ? `v/${id}-end.webp` : null, playback: play, audio, status: STATUS.ILLUSTRATIVE });
export const MEDIA = Object.fromEntries([
  img('towers', 1600, 900, 'investment', 'Glass office towers among trees', '62% 45%'),
  img('tower', 1600, 2142, 'investment', 'A glass tower seen from below', '50% 40%'),
  img('boardroom', 1600, 1196, 'investment', 'Three people in a meeting room', '55% 45%'),
  img('plans', 1600, 1196, 'investment', 'A hand resting on building plans on a desk', '58% 60%'),
  img('rows', 1600, 899, 'agricultural-supply', 'Aerial view of crop rows and a red earth road', '68% 30%'),
  img('maize', 1600, 1196, 'agricultural-supply', 'Hands holding maize over a field', '50% 46%'),
  img('colonnade', 1600, 900, 'engineering-contracting', 'A row of steel columns in perspective', '50% 55%'),
  img('crane', 1600, 900, 'engineering-contracting', 'A building frame with a tower crane', '60% 40%'),
  img('panels', 1600, 1196, 'engineering-contracting', 'An engineer in a hard hat at electrical panels', '40% 40%'),
  img('corridor', 1600, 900, 'it-consultancy', 'A server room corridor', '50.6% 54.5%'),
  img('technician', 1600, 1196, 'it-consultancy', 'A technician working at a laptop in a server room', '55% 45%'),
  clip('inv-elevation', 'investment', 'A camera rising along the glass and concrete face of an office tower'),
  clip('inv-boardroom', 'investment', 'Two people in an office above the city, one reading a printed plan'),
  clip('inv-city', 'investment', 'Nairobi at dusk, seen from above'),
  clip('agr-rows', 'agricultural-supply', 'Curved crop rows across hillside farmland, from the air'),
  clip('agr-maize', 'agricultural-supply', 'Maize grain poured into an open hand'),
  clip('agr-field', 'agricultural-supply', 'Farmland in rows, seen from a low aerial pass'),
  clip('eng-frame', 'engineering-contracting', 'Workers inspecting a steel-framed building under construction'),
  clip('eng-beam', 'engineering-contracting', 'A crane lifting a structural steel beam into place'),
  clip('eng-hall', 'engineering-contracting', 'A steel-framed hall on a construction site'),
  clip('it-corridor', 'it-consultancy', 'A corridor between racks of servers'),
  clip('it-cables', 'it-consultancy', 'Network cables and a technician at a laptop beside server racks'),
  clip('it-racks', 'it-consultancy', 'Server racks with network cabling'),
  clip('mac-grain', 'agricultural-supply', 'Maize grain pouring from a scoop, held in a hand, then a processing hall', { play: 'scrub' }),
  clip('tun-corridor', 'it-consultancy', 'Moving forward down a server corridor', { play: 'scrub', focal: '50% 50%' }),
  clip('mc-capital-land', 'investment', 'An office above the city, a report on the table, then the grain it describes', { play: 'scrub' }),
  clip('mc-land-structure', 'agricultural-supply', 'Crop rows from the air, cutting to the grid of a steel frame', { play: 'scrub' }),
  clip('mc-structure-intel', 'engineering-contracting', 'A steel hall on site, its dark doorway opening onto a server corridor', { play: 'scrub' }),
  clip('mc-intel-capital', 'it-consultancy', 'Server racks giving way to an office over the city at night', { play: 'scrub' }),
  clip('sky-night', 'group', 'Nairobi at night from above, roads lit through the city', { play: 'loop' }),
  clip('film', 'group', 'Adela Holdings: The Anatomy of Progress', { play: 'film', audio: true })
].map(m => [m.id, m]));
