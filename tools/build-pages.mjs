// Builds the four field pages from one data set.  Run: node tools/build-pages.mjs
// Every line of copy below is taken from, or restates, what index.html already says.
// Nothing here adds projects, clients, figures or results.  Imagery is illustrative.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const M = '../assets/media';

const SECTORS = [
  ['Developers and investors', 'Co-investment and project finance, with our engineers on site through to handover.', ['inv', 'eng', 'it']],
  ['Commercial property and offices', 'Lifts, standby power and building networks, with project finance where it is needed.', ['inv', 'eng', 'it']],
  ['Farms and co-operatives', 'Seed, fertiliser and equipment each season, power for stores and pumps, and capital to grow.', ['inv', 'agr', 'eng']],
  ['Manufacturers and processors', 'Produce coming in, power and plant works on the floor, and the systems that track it.', ['inv', 'agr', 'eng', 'it']],
  ['Hospitals and clinics', 'Backup power for theatres and wards, lifts, and the computers behind patient records.', ['eng', 'it']],
  ['Schools and universities', 'Computer labs, campus Wi-Fi and printing, and generators for exam season.', ['eng', 'it']],
  ['County and national government', 'Public buildings, lifts and power, inputs for farm programmes, and office IT.', ['agr', 'eng', 'it']]
];

const FIELDS = [
  {
    key: 'inv', slug: 'investment', n: '01', piece: 'TL', mode: 'rise', name: 'Investment',
    title: ['The architecture', 'of ambition'],
    label: 'Equity and project finance',
    line: 'Weighed carefully, held for the long term.',
    verb: 'Finance', step: 'We arrange the funding and bring in partners where needed.',
    p: 'We take equity stakes, form joint ventures and arrange project finance, mainly in agriculture, infrastructure and technology, and work with management after we invest.',
    who: 'Growing companies, project developers, co-investors and lenders.',
    services: [
      ['Equity investment', 'We take equity stakes and work with management after we invest.'],
      ['Joint ventures', 'We form joint ventures, mainly in agriculture, infrastructure and technology.'],
      ['Project finance', 'We arrange project finance, mainly in agriculture, infrastructure and technology.'],
      ['Asset management', 'One of our investment services. Ask us what it would cover for you.']
    ],
    faq: ['How does an investment conversation start?', 'Send a short summary of the business or project, how much capital it needs and what it will be used for. If it fits what we look for, we will ask for more detail and arrange a meeting.'],
    subject: 'Investment enquiry', cta: 'Investment enquiries',
    hero: 'inv-elevation', inf: 'inv-boardroom', infWords: 'Weighed carefully.', infCap: 'A plan, read closely',
    macro: { img: 'plans', origin: '58% 60%', q: 'We ask about the whole job first, then bring in the teams it needs.', small: 'boardroom' },
    shut: [['towers', 'Built to hold'], ['tower', 'Held for the long term'], ['inv-city', 'From Nairobi']],
    intro: 'Capital, set out with care.'
  },
  {
    key: 'agr', slug: 'agricultural-supply', n: '02', piece: 'TR', mode: 'rows', name: 'Agricultural supply',
    title: ['The geometry', 'of growth'],
    label: 'Inputs, equipment and produce',
    line: 'In the ground before the rains.',
    verb: 'Supply', step: 'We source the inputs, materials and equipment for the project.',
    p: 'We supply seed, fertiliser, crop protection products and farm equipment, and buy and sell bulk produce, planning orders around the planting and harvest seasons.',
    who: 'Farmers and co-operatives, agribusinesses, institutional buyers.',
    services: [
      ['Seed and fertiliser', 'Supplied each season, with orders planned around planting.'],
      ['Crop protection', 'Crop protection products, planned around the planting season.'],
      ['Farm equipment', 'Equipment for farms and co-operatives.'],
      ['Bulk produce', 'We buy and sell bulk produce, planned around the harvest.']
    ],
    faq: ['Can you supply equipment without installing it?', 'Yes, for most agricultural inputs and IT hardware. Lifts and generators usually need trained technicians to install and service them, so ask us first.'],
    subject: 'Supply quote request', cta: 'Request a quote',
    hero: 'agr-rows', inf: 'agr-maize', infWords: 'In the ground before the rains.', infCap: 'From the field to the store',
    macro: { img: 'maize', origin: '50% 46%', q: 'A seed order is a season that has to pay.', small: 'agr-field' },
    shut: [['rows', 'Rows set for the season'], ['agr-field', 'Planting to harvest'], ['maize', 'Bulk produce']],
    intro: 'Orders planned around the seasons.'
  },
  {
    key: 'eng', slug: 'engineering-contracting', n: '03', piece: 'BL', mode: 'columns', name: 'Engineering contracting',
    title: ['The weight', 'of precision'],
    label: 'Building, power and lifts',
    line: 'Measured twice, handed over working.',
    verb: 'Build', step: 'We carry out the works on site, to programme and budget.',
    p: 'We carry out civil, structural, electrical and mechanical works for commercial and public clients, including standby power, lifts and escalators, and maintain what we install.',
    who: 'Developers and contractors, commercial buildings, public institutions.',
    brands: ['KONE · Lifts and escalators', 'Cummins · Generators and power systems', 'Perkins · Engines and generator sets'],
    services: [
      ['Civil and structural', 'Civil and structural works for commercial and public clients.'],
      ['Electrical and mechanical', 'Electrical and mechanical works, maintained after we install them.'],
      ['Standby power', 'Generators for buildings that cannot lose power, with Cummins and Perkins.'],
      ['Lifts and escalators', 'Lifts and escalators with KONE, installed and serviced by trained technicians.']
    ],
    faq: ['Do you take on work outside Nairobi?', 'Our head office is in Nairobi. Tell us where your site is and we will confirm how we would staff and supply it before you commit to anything.'],
    subject: 'Engineering project', cta: 'Discuss a project',
    hero: 'eng-frame', inf: 'eng-beam', infWords: 'Measured twice.', infCap: 'Steel, set to the line',
    macro: { img: 'panels', origin: '40% 40%', q: 'A generator order is usually a building that cannot lose power.', small: 'eng-hall' },
    shut: [['colonnade', 'Structure first'], ['crane', 'On site, to programme'], ['eng-hall', 'Handed over working']],
    intro: 'Works carried out on site, to programme and budget.'
  },
  {
    key: 'it', slug: 'it-consultancy', n: '04', piece: 'BR', mode: 'depth', name: 'IT consultancy',
    title: ['The unseen', 'network'],
    label: 'Hardware, systems and support',
    line: 'Built to keep running after handover.',
    verb: 'Support', step: 'We install the IT systems and support them after handover.',
    p: 'We supply and install computers, servers and networks, advise on software, cloud and cybersecurity, and support systems after installation.',
    who: 'Businesses, schools and hospitals, public bodies.',
    brands: ['HP · Computers and printing', 'Lenovo · Computers, servers and storage'],
    services: [
      ['Hardware supply', 'Computers, servers and storage, with HP and Lenovo.'],
      ['Networks and servers', 'We supply and install servers and networks.'],
      ['Software and cloud', 'We advise on software and cloud.'],
      ['Cybersecurity', 'We advise on cybersecurity, and support systems after installation.']
    ],
    faq: ['Can you share company and compliance documents?', 'Yes. We can share our company registration, tax compliance and the licences relevant to your project with your procurement team on request.'],
    subject: 'IT consultation', cta: 'Book a consultation',
    hero: 'it-corridor', inf: 'it-cables', infWords: 'Built to keep running.', infCap: 'Installed, then supported',
    macro: { img: 'technician', origin: '55% 45%', q: 'We install the systems and support them after handover.', small: 'it-racks' },
    shut: [['corridor', 'Servers and networks'], ['it-racks', 'Installed with care'], ['technician', 'Supported after handover']],
    intro: 'Systems installed, then looked after.'
  }
];

const VIDEOS = new Set(['inv-elevation', 'inv-boardroom', 'inv-city', 'agr-rows', 'agr-maize', 'agr-field', 'eng-frame', 'eng-beam', 'eng-hall', 'it-corridor', 'it-cables', 'it-racks']);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ICON = '<svg viewBox="0 0 16 16"><path d="M3 12.5 8 3.5 13 12.5"/></svg>';
const btn = (href, label, attrs = '') => `<a class="btn" href="${href}"${attrs}><span class="btn__slab" aria-hidden="true"></span><span class="btn__label" data-roll>${esc(label)}</span><span class="btn__icon" aria-hidden="true">${ICON}</span></a>`;

// one media block: a still that is always there, and a film that loads only near the screen
function media(name, alt, { cls = 'm', eager = false } = {}) {
  if (VIDEOS.has(name)) {
    return `<div class="${cls}" data-media><img src="${M}/v/${name}.webp" alt="${esc(alt)}" width="1280" height="720" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><video data-v="${M}/v/${name}" muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"></video></div>`;
  }
  return `<div class="${cls}"><img src="${M}/i/${name}-1600.webp" srcset="${M}/i/${name}-800.webp 800w, ${M}/i/${name}-1600.webp 1600w" sizes="100vw" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}
const still = name => VIDEOS.has(name) ? `${M}/v/${name}.webp` : `${M}/i/${name}-1600.webp`;

const ALT = {
  'inv-elevation': 'A camera rising along the glass and concrete face of an office tower',
  'inv-boardroom': 'Two people in an office above the city, one reading a printed plan',
  'inv-city': 'Nairobi at dusk, seen from above',
  'agr-rows': 'Curved crop rows across hillside farmland, from the air',
  'agr-maize': 'Maize grain poured into an open hand',
  'agr-field': 'Farmland in rows, seen from a low aerial pass',
  'eng-frame': 'Workers inspecting a steel-framed building under construction',
  'eng-beam': 'A crane lifting a structural steel beam into place',
  'eng-hall': 'A steel-framed hall on a construction site',
  'it-corridor': 'A corridor between racks of servers',
  'it-cables': 'Network cables and a technician at a laptop beside server racks',
  'it-racks': 'Server racks with network cabling',
  towers: 'Glass office towers among trees', corridor: 'A server room corridor', crane: 'A building frame with a tower crane',
  boardroom: 'Three people in a meeting room', rows: 'Aerial view of crop rows and a red earth road', tower: 'A glass tower seen from below',
  maize: 'Hands holding maize over a field', plans: 'A hand resting on building plans on a desk', colonnade: 'A row of steel columns in perspective',
  technician: 'A technician working at a laptop in a server room', panels: 'An engineer in a hard hat at electrical panels'
};

function nav(f) {
  return `<a class="skip" href="#main">Skip to content</a>
<div class="cursor" aria-hidden="true"><div class="cursor__ring"><span></span></div><div class="cursor__dot"></div></div>
<header class="nav" id="nav">
  <a class="brand" href="../" aria-label="Adela Holdings Limited, home"><i class="lgm brand__mark" aria-hidden="true"></i><i class="lgw brand__word" aria-hidden="true"></i></a>
  <div class="nav__right">
    <a class="nav__crumb" href="../#businesses"><i aria-hidden="true"></i><span>${f ? `${f.n} · ${esc(f.name)}` : 'Capabilities'}</span></a>
    <button class="nav__menu" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><span class="burger" aria-hidden="true"><span></span><span></span></span></button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu">
  <div class="menu__bg"></div>
  <div class="menu__in">
    <div class="menu__top">
      <a class="brand" href="../" aria-label="Adela Holdings Limited, home"><i class="lgm brand__mark" aria-hidden="true"></i><i class="lgw brand__word" aria-hidden="true"></i></a>
      <button class="menu__close" type="button"><span>Close</span><span class="burger" aria-hidden="true"><span></span><span></span></span></button>
    </div>
    <nav class="menu__nav" aria-label="Main">
      <a href="../" style="--i:0"><span>Home</span></a>
${FIELDS.map((g, i) => `      <a href="../${g.slug}/" style="--i:${i + 1}"${f && g.key === f.key ? ' aria-current="page"' : ''}><span>${esc(g.name)}</span></a>`).join('\n')}
      <a href="../capabilities/" style="--i:5"${f ? '' : ' aria-current="page"'}><span>Capabilities</span></a>
    </nav>
    <div class="menu__foot">
      <div><button class="film-open" type="button" data-film><i aria-hidden="true"></i>Watch the film</button></div>
      <div><a href="mailto:info@adelaholdings.co.ke">info@adelaholdings.co.ke</a><br><a href="tel:+254715111116">+254 715 111 116</a> &nbsp;<a href="https://wa.me/254715111116" target="_blank" rel="noopener">WhatsApp</a></div>
    </div>
  </div>
</div>`;
}

function foot() {
  return `<footer class="foot">
  <div class="wrap">
    <div class="foot__top">
      <a class="foot__mark" href="../" aria-label="Adela Holdings Limited, home"><img src="../assets/logo-word.webp" alt="" width="810" height="180" loading="lazy"></a>
      <nav class="foot__links" aria-label="Footer">${FIELDS.map(g => `<a href="../${g.slug}/">${esc(g.name)}</a>`).join('')}<a href="../capabilities/">Capabilities</a><a href="../#contact">Contact</a></nav>
    </div>
    <div class="foot__row">
      <p>© <span data-year>2026</span> Adela Holdings Limited</p>
      <p>Images and film on this page are illustrative. They do not show specific Adela Holdings projects.</p>
      <a href="../">Back to the homepage</a>
    </div>
  </div>
</footer>`;
}

function head({ title, desc, path, image }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${image}">
<link rel="canonical" href="https://khalidm10.github.io/adela-holdings/${path}">
<link rel="icon" type="image/png" href="../assets/favicon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/host-grotesk@5/index.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.css">
<link rel="stylesheet" href="../assets/adela-pages.css">
<link rel="stylesheet" href="../assets/adela-film.css">
<script>document.documentElement.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('no-motion');</script>`;
}

const scripts = (extra = '') => `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js"></script>
<script type="module" src="../assets/adela-pages.js"></script>
<script type="module" src="../assets/adela-film.js"></script>${extra}`;

function page(f, i) {
  const nx = FIELDS[(i + 1) % FIELDS.length];
  const rows = SECTORS.filter(s => s[2].includes(f.key));
  const brands = f.brands ? `<div class="who__brands" aria-label="Manufacturers our teams work with">${f.brands.map(b => `<span>${esc(b)}</span>`).join('')}</div>` : '';
  const mail = `mailto:info@adelaholdings.co.ke?subject=${encodeURIComponent(f.subject)}`;
  return `${head({ title: `${f.name} | Adela Holdings Limited`, desc: `${f.p} Adela Holdings Limited, Nairobi.`, path: `${f.slug}/`, image: `../assets/media/v/${f.hero}.webp` })}
</head>
<body data-field="${f.key}">
${nav(f)}
<main id="main">

  <section class="portal" data-portal data-piece="${f.piece}" aria-labelledby="pg-title">
    <div class="portal__pin">
      <div class="portal__media">${media(f.hero, ALT[f.hero], { cls: 'm portal__m', eager: true }).replace('class="m portal__m"', 'class="m portal__m" style="position:absolute;inset:0"')}</div>
      <div class="portal__shade" aria-hidden="true"></div>
      <svg class="portal__mask" aria-hidden="true"></svg>
      <div class="portal__top"><p class="portal__k">${f.n} · What we do</p><p class="portal__name">${esc(f.name)}</p></div>
      <h1 class="portal__title" id="pg-title"><span class="sr-only">${esc(f.name)}: </span><span><b>${esc(f.title[0])}</b></span><span><b>${esc(f.title[1])}</b></span></h1>
      <div class="portal__low"><p class="portal__hint" aria-hidden="true"><i></i>Scroll</p><p class="note">${esc(f.label)}</p></div>
    </div>
  </section>

  <section class="intro" aria-labelledby="in-title">
    <div class="wrap">
      <p class="kk">${f.n} · ${esc(f.name)}</p>
      <div class="intro__grid">
        <h2 class="intro__h" id="in-title">${esc(f.intro)} <span class="mute">${esc(f.line)}</span></h2>
        <p class="intro__p">${esc(f.p)}</p>
      </div>
      <dl class="facts">
        <div class="fact"><dt>Who we work with</dt><dd>${esc(f.who)}</dd></div>
        <div class="fact"><dt>Our part in a joint job</dt><dd><b>${esc(f.verb)}.</b> ${esc(f.step)}</dd></div>
        <div class="fact"><dt>Part of the group</dt><dd>Adela Holdings Limited is the parent company. The group provides the capital and oversight behind each field.</dd></div>
      </dl>
    </div>
  </section>

  <section class="inf" data-inf aria-label="${esc(f.infCap)}">
    <div class="inf__pin">
      <div class="inf__copy"><p class="kk">In motion</p><p class="h2">${esc(f.verb)}.</p><p class="lead" style="margin-top:18px">${esc(f.step)}</p></div>
      <i class="inf__plate" aria-hidden="true"></i>
      <div class="inf__media">${media(f.inf, ALT[f.inf])}</div>
      <div class="inf__words" aria-hidden="true"><p>${esc(f.infWords)}</p></div>
      <p class="inf__cap"><b>${esc(f.infCap)}</b><span>Illustrative film</span></p>
    </div>
  </section>

  <section class="caps light" data-theme="light" aria-labelledby="cp-title">
    <div class="wrap">
      <div class="caps__head">
        <div><p class="kk">Capabilities</p><h2 class="h2" id="cp-title">What we do <span class="mute">in ${esc(f.name.toLowerCase())}.</span></h2></div>
        <p class="lead">Each field has its own specialists. Clients deal with one group whether they need one field or several.</p>
      </div>
      <ol class="caps__list">
${f.services.map((s, k) => `        <li class="cap"><span class="cap__n">${f.n}.${k + 1}</span><h3 class="cap__t">${esc(s[0])}</h3><p class="cap__d">${esc(s[1])}</p><span class="cap__f">${esc(f.name)}</span></li>`).join('\n')}
      </ol>
      <div class="caps__foot"><p><b>Services:</b> ${f.services.map(s => esc(s[0].toLowerCase())).join(', ')}.</p><a class="tlink" href="../capabilities/#${f.slug}" data-roll>See all capabilities</a></div>
    </div>
  </section>

  <section class="macro light" data-theme="light" aria-label="Detail">
    <div class="wrap macro__grid">
      <figure class="macro__fig" data-macro style="--mo:${f.macro.origin}">${media(f.macro.img, ALT[f.macro.img])}</figure>
      <div class="macro__side">
        <p class="macro__q">${esc(f.macro.q)}</p>
        <figure class="macro__small">${media(f.macro.small, ALT[f.macro.small])}</figure>
      </div>
    </div>
  </section>

  <section class="shut" data-shut data-mode="${f.mode}" aria-label="Gallery">
    <div class="shut__pin">
${f.shut.map(([m, t], k) => `      <figure class="shut__layer" data-cap="${esc(t)}" style="z-index:${f.mode === 'columns' ? f.shut.length - k : k + 1}">${media(m, ALT[m])}</figure>`).join('\n')}
      <div class="shut__top" aria-hidden="true"><p class="shut__k">${f.n} · Gallery</p><p class="note">Illustrative</p></div>
      <div class="shut__hud" aria-hidden="true"><p class="shut__t" data-shut-cap>${esc(f.shut[0][1])}</p><p class="shut__count"><b data-shut-n>1</b><span>/ ${f.shut.length}</span></p></div>
    </div>
  </section>

  <section class="who" aria-labelledby="wh-title">
    <div class="wrap who__grid">
      <div><p class="kk">Who we work for</p><h2 class="h2" id="wh-title">Where ${esc(f.name.toLowerCase())} <span class="mute">usually comes in.</span></h2>${brands}</div>
      <ol class="who__list">
${rows.map((r, k) => `        <li><em>${String(k + 1).padStart(2, '0')}</em><b>${esc(r[0])}</b><p>${esc(r[1])}</p></li>`).join('\n')}
      </ol>
    </div>
  </section>

  <section class="ask light" data-theme="light" aria-labelledby="ak-title">
    <div class="wrap ask__grid">
      <div>
        <p class="kk">Enquiry</p>
        <h2 class="ask__h" id="ak-title">${esc(f.cta)}.</h2>
        <div class="ask__acts">${btn(mail, 'Write to us')}<a class="tlink" href="../#enquiry" data-roll>Start an enquiry on the homepage</a></div>
      </div>
      <dl class="ask__faq"><dt>${esc(f.faq[0])}</dt><dd>${esc(f.faq[1])}</dd></dl>
    </div>
  </section>

  <a class="next" href="../${nx.slug}/" data-next data-cursor="Open">
    <div class="wrap next__row">
      <div><p class="next__k">Next field · ${nx.n}</p><p class="next__t">${esc(nx.name)}</p></div>
      <div class="next__plate"><img src="${still(nx.hero)}" alt="" loading="lazy" decoding="async"></div>
    </div>
  </a>

</main>
${foot()}
${scripts()}
</body>
</html>
`;
}

for (const [i, f] of FIELDS.entries()) {
  const out = join(ROOT, f.slug, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, page(f, i));
  console.log('wrote', f.slug);
}

// ---------- the Capabilities archive ----------
const CAP_MEDIA = {
  inv: ['boardroom', 'inv-boardroom', 'plans', 'towers'],
  agr: ['maize', 'rows', 'agr-field', 'agr-maize'],
  eng: ['eng-frame', 'panels', 'eng-hall', 'tower'],
  it: ['technician', 'corridor', 'it-racks', 'it-cables']
};
const slugify = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function archive() {
  const items = FIELDS.flatMap(f => f.services.map((s, k) => ({ f, k, id: slugify(s[0]), t: s[0], d: s[1], m: CAP_MEDIA[f.key][k] })));
  const filters = [['all', 'All fields', items.length], ...FIELDS.map(f => [f.slug, f.name, f.services.length])];
  return `${head({ title: 'Capabilities | Adela Holdings Limited', desc: 'What Adela Holdings Limited does across investment, agricultural supply, engineering contracting and IT consultancy.', path: 'capabilities/', image: '../assets/media/i/towers-1600.webp' })}
</head>
<body data-page="archive">
${nav(null)}
<main id="main">
  <section class="arc-head" aria-labelledby="ar-title">
    <div class="wrap">
      <p class="kk">Capabilities in focus</p>
      <h1 class="arc-h" id="ar-title">Sixteen things <span class="mute">we do, in four fields.</span></h1>
      <div class="arc-sub">
        <p class="lead">Every line here is a service listed by our teams. Choose a field, or open one to see where it fits.</p>
        <div class="arc-filter" role="group" aria-label="Filter by field">
${filters.map(([k, n, c], i) => `          <button type="button" data-filter="${k}" aria-pressed="${i ? 'false' : 'true'}"><span>${esc(n)}</span><em>${c}</em></button>`).join('\n')}
        </div>
      </div>
    </div>
  </section>
  <section class="arc" aria-label="Capabilities">
    <div class="wrap">
      <ol class="arc-list">
${items.map(it => `        <li class="arc-item" id="${it.id}" data-field="${it.f.slug}">
          <a class="arc-link" href="#${it.id}" data-open="${it.id}" data-cursor="Open">
            <span class="arc-n">${it.f.n}.${it.k + 1}</span>
            <span class="arc-plate"><img src="${still(it.m)}" alt="" loading="lazy" decoding="async"></span>
            <span class="arc-t">${esc(it.t)}</span>
            <span class="arc-f">${esc(it.f.name)}</span>
          </a>
          <template><p class="kk">${it.f.n} · ${esc(it.f.name)}</p><h2 class="arc-dt">${esc(it.t)}</h2><p class="arc-dd">${esc(it.d)}</p><p class="arc-ctx">${esc(it.f.p)}</p><dl class="arc-meta"><div><dt>Who we work with</dt><dd>${esc(it.f.who)}</dd></div><div><dt>Case studies</dt><dd>None published yet. Projects will appear here once they can be shared and checked.</dd></div></dl><div class="arc-acts">${btn(`../${it.f.slug}/`, `Explore ${it.f.name.toLowerCase()}`)}<a class="tlink" href="mailto:info@adelaholdings.co.ke?subject=${encodeURIComponent(it.f.subject + ': ' + it.t)}" data-roll>Ask about this</a></div></template>
        </li>`).join('\n')}
      </ol>
    </div>
  </section>
  <section class="cases light" data-theme="light" aria-labelledby="cs-title">
    <div class="wrap">
      <p class="kk">Case studies</p>
      <h2 class="h2" id="cs-title">Our work, <span class="mute">in detail.</span></h2>
      <div class="cases__list" data-cases><p class="cases__empty">No case studies are published yet. When completed projects can be shared and checked with the client, they will be listed here with the client, location, date, scope and results.</p></div>
    </div>
  </section>
</main>
<div class="arc-detail" role="dialog" aria-modal="true" aria-labelledby="dt-title" hidden>
  <div class="arc-detail__bg"></div>
  <figure class="arc-detail__fig"><img alt=""></figure>
  <div class="arc-detail__body" data-lenis-prevent><button class="arc-detail__x" type="button"><span>Close</span><span class="burger" aria-hidden="true"><span></span><span></span></span></button><div class="arc-detail__in"></div></div>
</div>
${foot()}
${scripts('\n<script type="module" src="../assets/adela-archive.js"></script>')}
</body>
</html>
`;
}
mkdirSync(join(ROOT, 'capabilities'), { recursive: true });
writeFileSync(join(ROOT, 'capabilities', 'index.html'), archive());
console.log('wrote capabilities');

export { FIELDS, SECTORS, nav, foot, head, scripts, media, still, ALT, esc, btn };
