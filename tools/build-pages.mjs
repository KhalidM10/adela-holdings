// Builds the four field pages from one data set.  Run: node tools/build-pages.mjs
// Every line of copy below is taken from, or restates, what index.html already says.
// Nothing here adds projects, clients, figures or results.  Imagery is illustrative.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MEDIA, STATUS } from './media-manifest.mjs';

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
    shut: [['maize', 'In the hand'], ['agr-rows', 'Rows set for the season'], ['agr-maize', 'Bulk produce']],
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
    macro: { img: 'eng-hall', origin: '50% 50%', q: 'A generator order is usually a building that cannot lose power.', small: 'eng-beam' },
    shut: [['colonnade', 'Structure first'], ['eng-frame', 'On site, to programme'], ['crane', 'Handed over working']],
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

const VIDEOS = new Set(Object.values(MEDIA).filter(m => m.type === 'video').map(m => m.id));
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

const ALT = Object.fromEntries(Object.values(MEDIA).map(m => [m.id, m.alt]));

function nav(f) {
  return `<a class="skip" href="#main">Skip to content</a>
<div class="cursor" aria-hidden="true"><div class="cursor__ring"><span></span></div><div class="cursor__dot"></div></div>
<header class="nav" id="nav">
  <a class="brand" href="../" aria-label="Adela Holdings Limited, home"><i class="lgm brand__mark" aria-hidden="true"></i><i class="lgw brand__word" aria-hidden="true"></i></a>
  <div class="nav__right">
    <a class="nav__crumb" href="../#businesses"><i aria-hidden="true"></i><span>${f && f.key ? `${f.n} · ${esc(f.name)}` : f === 'ap' ? 'The Anatomy of Progress' : 'Capabilities'}</span></a>
    <button class="nav__menu" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><span class="burger" aria-hidden="true"><span></span><span></span></span></button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu">
  <div class="menu__bg"></div>
  <div class="menu__in" data-lenis-prevent>
    <div class="menu__top">
      <a class="brand" href="../" aria-label="Adela Holdings Limited, home"><i class="lgm brand__mark" aria-hidden="true"></i><i class="lgw brand__word" aria-hidden="true"></i></a>
      <button class="menu__close" type="button"><span>Close</span><span class="burger" aria-hidden="true"><span></span><span></span></span></button>
    </div>
    <nav class="menu__nav" aria-label="Main">
      <a href="../" style="--i:0"><span>Home</span></a>
${FIELDS.map((g, i) => `      <a href="../${g.slug}/" style="--i:${i + 1}"${f && f.key && g.key === f.key ? ' aria-current="page"' : ''}><span>${esc(g.name)}</span></a>`).join('\n')}
      <a href="../capabilities/" style="--i:5"${f === 'cap' ? ' aria-current="page"' : ''}><span>Capabilities</span></a>
      <a href="../anatomy-of-progress/" style="--i:6"${f === 'ap' ? ' aria-current="page"' : ''}><span>The Anatomy of Progress</span></a>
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
      <nav class="foot__links" aria-label="Footer">${FIELDS.map(g => `<a href="../${g.slug}/">${esc(g.name)}</a>`).join('')}<a href="../capabilities/">Capabilities</a><a href="../anatomy-of-progress/">The Anatomy of Progress</a><a href="../#contact">Contact</a></nav>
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
<script>document.documentElement.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(location.search))document.documentElement.classList.add('no-motion');</script>`;
}

const scripts = (extra = '') => `<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js"></script>
<script type="module" src="../assets/adela-pages.js"></script>
<script type="module" src="../assets/adela-motion.js"></script>
<script type="module" src="../assets/adela-film.js"></script>${extra}`;

const imgTag = (name, alt, { sizes = '100vw', eager = false, cls = '' } = {}) => VIDEOS.has(name)
  ? `<img${cls ? ` class="${cls}"` : ''} src="${M}/v/${name}.webp" alt="${esc(alt)}" width="1280" height="720" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
  : `<img${cls ? ` class="${cls}"` : ''} src="${M}/i/${name}-1600.webp" srcset="${M}/i/${name}-800.webp 800w, ${M}/i/${name}-1600.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" width="${MEDIA[name].w}" height="${MEDIA[name].h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
// a film scrubbed by the scroll: its first frame is the still, so nothing flashes when it takes over
const scrubFilm = (name, cls = 'scrub') => `<div class="${cls}" data-scrub="${M}/v/${name}"><img src="${M}/v/${name}.webp" alt="${esc(ALT[name])}" width="1280" height="720" loading="lazy" decoding="async"><video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>`;
const bars = (f, extra = '') => `<div class="op__top"><p class="op__k">${f.n} · What we do</p><p class="op__name">${esc(f.name)}</p></div>
      <h1 class="op__title" id="pg-title"><span class="sr-only">${esc(f.name)}: </span><span><b>${esc(f.title[0])}</b></span><span><b>${esc(f.title[1])}</b></span></h1>
      <div class="op__low"><p class="op__hint" aria-hidden="true"><i></i>Scroll</p><p class="note">${esc(f.label)}</p></div>${extra}`;

/* ---- openers: each field enters through its own interaction ---- */
const OPENERS = {
  // 01 the typographic portal: the field's piece of the A is the doorway
  inv: f => `<section class="portal" data-portal data-piece="${f.piece}" aria-labelledby="pg-title">
    <div class="portal__pin">
      <div class="portal__media">${media(f.hero, ALT[f.hero], { cls: 'm portal__m', eager: true }).replace('class="m portal__m"', 'class="m portal__m" style="position:absolute;inset:0"')}</div>
      <div class="portal__shade" aria-hidden="true"></div>
      <svg class="portal__mask" aria-hidden="true"></svg>
      <div class="portal__top"><p class="portal__k">${f.n} · What we do</p><p class="portal__name">${esc(f.name)}</p></div>
      <h1 class="portal__title" id="pg-title"><span class="sr-only">${esc(f.name)}: </span><span><b>${esc(f.title[0])}</b></span><span><b>${esc(f.title[1])}</b></span></h1>
      <div class="portal__low"><p class="portal__hint" aria-hidden="true"><i></i>Scroll</p><p class="note">${esc(f.label)}</p></div>
    </div>
  </section>`,
  // 02 the colour awakening: colour comes up out of the road and runs along the rows
  agr: f => `<section class="awake op" data-awake aria-labelledby="pg-title">
    <div class="awake__pin op__pin">
      <svg class="awake__svg" viewBox="0 0 1600 899" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(ALT.rows)}">
        <defs>
          <filter id="aw-mono" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.06" intercept="-0.02"/><feFuncG type="linear" slope="1.06" intercept="-0.02"/><feFuncB type="linear" slope="1.06" intercept="-0.02"/></feComponentTransfer></filter>
          <mask id="aw-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="899"><rect width="1600" height="899" fill="#000"/><g class="aw-g" fill="none" stroke="#fff" stroke-linecap="round"></g><circle class="aw-spot" cx="1100" cy="236" r="0" fill="#fff"/><rect class="aw-all" width="1600" height="899" fill="#fff" opacity="0"/></mask>
        </defs>
        <image href="${M}/i/rows-1600.webp" width="1600" height="899" filter="url(#aw-mono)"/>
        <image class="aw-col" href="${M}/i/rows-1600.webp" width="1600" height="899" mask="url(#aw-mask)"/>
      </svg>
      <div class="awake__shade" aria-hidden="true"></div>
      ${bars(f, `<p class="awake__meter" aria-hidden="true"><span>Colour</span><i><b></b></i><em data-aw-n>0</em></p>`)}
    </div>
  </section>`,
  // 04 the architectural shutter: the steel columns part to show the site
  eng: f => `<section class="shut op" data-shut data-mode="columns" data-opener aria-labelledby="pg-title">
    <div class="shut__pin op__pin">
${f.shut.map(([m, t], k) => `      <figure class="shut__layer" data-cap="${esc(t)}" style="z-index:${f.shut.length - k}">${media(m, ALT[m], { eager: k === 0 })}</figure>`).join('\n')}
      <div class="op__veil" aria-hidden="true"></div>
      ${bars(f)}
      <div class="shut__hud" aria-hidden="true"><p class="shut__t" data-shut-cap>${esc(f.shut[0][1])}</p><p class="shut__count"><b data-shut-n>1</b><span>/ ${f.shut.length}</span></p></div>
    </div>
  </section>`,
  // 07 the photographic tunnel: into the corridor, through the door, down to the cable
  it: f => `<section class="tun op" data-tunnel aria-labelledby="pg-title">
    <div class="tun__pin op__pin">
      <div class="tun__photo" aria-hidden="true">${[0, 1, 2].map(k => `<div class="tun__l" data-z="${k}">${imgTag('corridor', '', { eager: k === 0 })}</div>`).join('')}</div>
      ${scrubFilm('tun-corridor', 'scrub tun__film')}
      <i class="tun__iris" aria-hidden="true"></i>
      <div class="tun__end">${media('it-cables', ALT['it-cables'])}</div>
      <p class="sr-only">${esc(ALT.corridor)}. ${esc(ALT['tun-corridor'])}. ${esc(ALT['it-cables'])}.</p>
      ${bars(f, `<p class="tun__depth" aria-hidden="true"><span>Depth</span><b data-tun-m>0</b></p><p class="tun__line" aria-hidden="true">${esc(f.line)}</p>`)}
    </div>
  </section>`
};

/* ---- 03 the infinite frame (investment) ---- */
const infSection = f => `<section class="inf" data-inf aria-label="${esc(f.infCap)}">
    <div class="inf__pin">
      <div class="inf__copy"><p class="kk">In motion</p><p class="h2">${esc(f.verb)}.</p><p class="lead" style="margin-top:18px">${esc(f.step)}</p></div>
      <i class="inf__plate" aria-hidden="true"></i>
      <div class="inf__media">${media(f.inf, ALT[f.inf])}</div>
      <div class="inf__words" aria-hidden="true"><p>${esc(f.infWords)}</p></div>
      <p class="inf__cap"><b>${esc(f.infCap)}</b><span>Illustrative film</span></p>
    </div>
  </section>`;

/* ---- 06 macro to monumental (agriculture) ---- */
const journey = f => `<section class="jrny" data-journey aria-labelledby="jr-title">
    <div class="jrny__pin">
      <div class="jrny__land">${media('agr-field', ALT['agr-field'])}</div>
      ${scrubFilm('mac-grain', 'scrub jrny__film')}
      <ol class="jrny__scale" aria-hidden="true">${['The grain', 'The hand', 'The store', 'The land'].map((t, k) => `<li data-k="${k}"><i></i><span>${t}</span></li>`).join('')}</ol>
      <div class="jrny__meaning"><p class="kk">From one grain to the land</p><h2 class="h2" id="jr-title">${esc(f.macro.q)}</h2><p class="lead">${esc(f.p)}</p><p class="note">Illustrative film</p></div>
    </div>
  </section>`;

/* ---- 10 the perspective fold (engineering) ---- */
const fold = f => `<section class="fold" data-fold aria-labelledby="fd-title">
    <div class="fold__pin">
      <div class="fold__copy"><p class="kk">Behind the structure</p><h2 class="h2" id="fd-title">The frame goes up first. <span class="mute">Then the power and plant inside it.</span></h2><p class="fold__step" data-fold-step>Structure</p></div>
      <div class="fold__stage">
        <figure class="fold__back">${imgTag('panels', ALT.panels, { sizes: '80vw' })}<i class="fold__cast" aria-hidden="true"></i></figure>
        <div class="fold__fixed">${imgTag('colonnade', '', { sizes: '80vw' })}</div>
        <div class="fold__door"><div class="fold__face">${imgTag('colonnade', ALT.colonnade, { sizes: '80vw' })}</div><i class="fold__shade" aria-hidden="true"></i></div>
        <i class="fold__hinge" aria-hidden="true"></i>
      </div>
      <p class="fold__cap"><b data-fold-cap>Civil and structural</b><span>Illustrative</span></p>
    </div>
  </section>`;

/* ---- a quiet composition: the detail, read slowly, nothing moving ---- */
const quiet = f => `<section class="macro light" data-theme="light" data-spread="Detail" aria-label="Detail">
    <div class="wrap macro__grid">
      <figure class="macro__fig" style="--mo:${f.macro.origin}">${media(f.macro.img, ALT[f.macro.img])}</figure>
      <div class="macro__side">
        <p class="macro__q">${esc(f.macro.q)}</p>
        <figure class="macro__small">${media(f.macro.small, ALT[f.macro.small])}</figure>
      </div>
    </div>
  </section>`;
const plates = f => `<section class="plates" data-spread="Gallery" aria-label="Gallery">
    <div class="wrap">
      <div class="plates__head"><p class="kk">${f.n} · Gallery</p><p class="note">Illustrative</p></div>
      <div class="plates__grid">
${f.shut.map(([m, t], k) => `        <figure class="plate plate--${k}">${media(m, ALT[m])}<figcaption><span>${String(k + 1).padStart(2, '0')}</span>${esc(t)}</figcaption></figure>`).join('\n')}
      </div>
    </div>
  </section>`;

const LAYOUT = {
  inv: f => [infSection(f), caps(f), triptych(f, 'towers', 'Architecture', 'Capital, set out with care: three views of one skyline.'), quiet(f), plates(f)],
  agr: f => [caps(f), quad(f, 'maize', 'Supply'), journey(f), plates(f)],
  eng: f => [caps(f), triptych(f, 'crane', 'Structure', 'Frame, power and plant: one site, seen three ways.'), fold(f), quiet(f)],
  it: f => [caps(f), quad(f, 'technician', 'Systems'), quiet(f)]
};

// one photograph seen through three windows that widen until they meet
function triptych(f, name, word, line) {
  return `<section class="tri" data-tri data-spread="${esc(word)}" aria-label="${esc(ALT[name] || word)}">
    <div class="tri__stage">
${[0, 1, 2].map(k => `      <div class="tri__w" data-k="${k}">${imgTag(name, k ? '' : (ALT[name] || ''), { sizes: '100vw' })}</div>`).join('\n')}
    </div>
    <div class="wrap tri__cap"><p class="tri__line">${esc(line)}</p><p class="note">Illustrative</p></div>
  </section>`;
}
// one photograph quartered by hairlines, a capability in each quarter
function quad(f, name, word) {
  return `<section class="quad" data-quad data-spread="${esc(word)}" aria-label="${esc(f.name)} capabilities">
    <div class="quad__stage">
      ${imgTag(name, ALT[name] || '', { sizes: '100vw', cls: 'quad__img' })}
      <i class="quad__v" aria-hidden="true"></i><i class="quad__h" aria-hidden="true"></i>
      <ul class="quad__cells">
${f.services.slice(0, 4).map((s2, k) => `        <li class="quad__c" style="--k:${k}"><span class="quad__n">${f.n}.${k + 1}</span><span class="quad__t">${esc(s2[0])}</span></li>`).join('\n')}
      </ul>
    </div>
  </section>`;
}

function caps(f) {
  return `<section class="caps light" data-theme="light" data-spread="Capabilities" aria-labelledby="cp-title">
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
  </section>`;
}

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

  ${OPENERS[f.key](f)}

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

  ${LAYOUT[f.key](f).join('\n\n  ')}

  <section class="who" data-spread="Sectors" aria-labelledby="wh-title">
    <div class="wrap who__grid">
      <div><p class="kk">Who we work for</p><h2 class="h2" id="wh-title">Where ${esc(f.name.toLowerCase())} <span class="mute">usually comes in.</span></h2>${brands}</div>
      <ol class="who__list">
${rows.map((r, k) => `        <li><em>${String(k + 1).padStart(2, '0')}</em><b>${esc(r[0])}</b><p>${esc(r[1])}</p></li>`).join('\n')}
      </ol>
    </div>
  </section>

  <section class="ask light" data-theme="light" data-spread="Enquire" aria-labelledby="ak-title">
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


// ---------- the Capabilities sequence: four fields told with the motion of the reference recording ----------
// Every block is opaque and holds still once it reaches the screen; the next one slides up over it.
const rxSrc = n => VIDEOS.has(n) ? `${M}/v/${n}.webp` : `${M}/i/${n}-1600.webp`;
const rxPic = (n, cls = '', alt = true) => `<img${cls ? ` class="${cls}"` : ''} src="${rxSrc(n)}" alt="${alt ? esc(ALT[n] || '') : ''}" loading="lazy" decoding="async">`;
const rxWord = w => `<p class="rx-word" aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join('')}</p>`;
const rxFull = (n, cap) => `<figure class="rx-b rx-full" data-still>${rxPic(n)}${cap ? `<figcaption class="rx-cap">${cap}</figcaption>` : ''}</figure>`;
function rxSeq() {
  const [inv, agr, eng, it] = FIELDS;
  const sv = (f, k) => f.services[k];
  return `<section class="rx" data-rx aria-labelledby="ar-title">
    <header class="rx-b rx-hero">
      <p class="kk">Capabilities in focus</p>
      <h1 class="rx-hero__h" id="ar-title">Sixteen things <span class="mute">we do, in four fields.</span></h1>
      <div class="rx-cycle" aria-hidden="true">${['towers', 'maize', 'crane', 'technician'].map((n, i) => rxPic(n, i ? '' : 'is-on', false)).join('')}</div>
      <p class="rx-hero__sub">Investment · Agricultural supply<br>Engineering contracting · IT consultancy</p>
    </header>

    ${rxFull('towers', `01 · ${esc(inv.name)}`)}
    <div class="rx-b rx-dark rx-facade">
      ${rxWord('CAPITAL')}
      <div class="rx-thumbs">${['tower', 'boardroom', 'plans'].map(n => `<figure class="rx-thumb" data-drift>${rxPic(n)}</figure>`).join('')}</div>
      <p class="rx-lead">${esc(inv.p)}</p>
      <p class="rx-note">${esc(inv.label)}. Illustrative pictures.</p>
    </div>
    <div class="rx-b rx-cardblock">
      <figure class="rx-stage" data-still>${rxPic('inv-elevation')}</figure>
      <article class="rx-card">
        <p class="rx-card__k">${inv.n} · ${esc(inv.name)}</p>
        <ol class="rx-card__list">${inv.services.map((x, k) => `<li><span>${inv.n}.${k + 1}</span>${esc(x[0])}</li>`).join('')}</ol>
        <p class="rx-card__p">${esc(sv(inv, 0)[1])} ${esc(sv(inv, 2)[1])}</p>
      </article>
    </div>
    <div class="rx-b rx-dusk" data-dusk>
      <div class="rx-stage">${rxPic('inv-city', 'rx-dusk__a')}${rxPic('sky-night', 'rx-dusk__b', false)}
        <p class="rx-dusk__t">${esc(inv.intro)} <span>From the first evening meeting to the last light in the office.</span></p>
      </div>
    </div>

    <div class="rx-b rx-light rx-views">
      ${rxWord('LAND')}
      <figure class="rx-letter" data-letter>${rxPic('agr-rows')}</figure>
      <p class="rx-centre">${esc(agr.p)}</p>
    </div>
    ${rxFull('rows', `02 · ${esc(agr.name)}`)}
    <div class="rx-b rx-grey rx-walk">
      <p class="rx-centre rx-centre--top">${esc(agr.intro)}</p>
      <figure class="rx-float rx-float--a" data-speed="-0.18">${rxPic('maize')}</figure>
      <p class="rx-centre rx-centre--mid">${esc(sv(agr, 0)[1])}</p>
      <figure class="rx-float rx-float--b" data-speed="0.16">${rxPic('agr-maize')}</figure>
      <figure class="rx-float rx-float--c" data-speed="-0.1">${rxPic('agr-field')}</figure>
    </div>
    <div class="rx-b rx-grey rx-list">
      <p class="rx-small">${agr.n} · For the season ahead</p>
      ${[0, 1].map(k => `<div class="rx-row"><div><p class="rx-row__t">${esc(sv(agr, k)[0])}</p><p class="rx-row__d">${esc(sv(agr, k)[1])}</p><p class="rx-row__n"><b>${agr.n}.${k + 1}</b></p></div><figure class="rx-row__f" data-drift>${rxPic(['maize', 'agr-field'][k])}</figure></div>`).join('')}
    </div>
    <div class="rx-b rx-dark rx-list">
      <p class="rx-small">${agr.n} · For the harvest and after</p>
      ${[2, 3].map(k => `<div class="rx-row"><div><p class="rx-row__t">${esc(sv(agr, k)[0])}</p><p class="rx-row__d">${esc(sv(agr, k)[1])}</p><p class="rx-row__n"><b>${agr.n}.${k + 1}</b></p></div><figure class="rx-row__f" data-drift>${rxPic(['mac-grain', 'agr-rows'][k - 2])}</figure></div>`).join('')}
    </div>

    <figure class="rx-b rx-full rx-court" data-still>${rxPic('eng-frame')}${rxWord('STRUCTURE')}</figure>
    <div class="rx-b rx-light rx-garden">
      <p class="rx-lead rx-lead--dark">${esc(eng.p)}</p>
      <figure class="rx-float rx-float--d" data-speed="-0.14">${rxPic('crane')}</figure>
      <p class="rx-centre">${esc(eng.intro)}</p>
      <figure class="rx-float rx-float--e" data-speed="0.12">${rxPic('panels')}</figure>
    </div>
    <div class="rx-b rx-stack" data-stack>
      <div class="rx-stack__hud" aria-hidden="true"><p class="rx-stack__top"><span>${eng.n}</span><b data-k>${eng.n}.1</b></p><i class="rx-stack__line"></i><p class="rx-stack__bot"><span>Capability</span><b data-t>${esc(sv(eng, 0)[0])}</b></p></div>
      ${['colonnade', 'eng-hall', 'eng-beam'].map((n, k) => `<figure class="rx-stage rx-stack__s" data-still data-k="${eng.n}.${k + 1}" data-t="${esc(sv(eng, k)[0])}">${rxPic(n)}<figcaption class="rx-static">${eng.n}.${k + 1} · ${esc(sv(eng, k)[0])}</figcaption></figure>`).join('')}
    </div>

    <div class="rx-b rx-light rx-lobby" data-pan>
      <div class="rx-lobby__pin">
        ${rxWord('INTELLIGENCE')}
        <div class="rx-lobby__track">${['corridor', 'technician', 'it-racks'].map(n => `<figure class="rx-lobby__f">${rxPic(n)}</figure>`).join('')}</div>
        <p class="rx-centre">${esc(it.p)}</p>
      </div>
    </div>
    <div class="rx-b rx-dark rx-quad" data-rxquad>
      <div class="quad__stage">
        ${rxPic('it-cables', 'quad__img')}
        <i class="quad__v" aria-hidden="true"></i><i class="quad__h" aria-hidden="true"></i>
        <ul class="quad__cells">${it.services.map((x, k) => `<li class="quad__c"><span class="quad__n">${it.n}.${k + 1}</span><span class="quad__t">${esc(x[0])}</span></li>`).join('')}</ul>
      </div>
    </div>
    <figure class="rx-b rx-full rx-end" data-still>${rxPic('it-corridor', '', false)}
      <figcaption class="rx-end__c"><p class="rx-end__t">Capital. Land. Structure. Intelligence.</p><a class="tlink" href="../anatomy-of-progress/" data-roll>Enter The Anatomy of Progress</a></figcaption>
    </figure>
  </section>`;
}

// ---------- the Capabilities archive: a contact sheet, then an exhibition that walks sideways ----------
const CAP_MEDIA = {
  inv: ['boardroom', 'inv-boardroom', 'plans', 'towers'],
  agr: ['agr-maize', 'rows', 'agr-field', 'maize'],
  eng: ['eng-frame', 'panels', 'eng-beam', 'crane'],
  it: ['it-racks', 'corridor', 'technician', 'it-cables']
};
// frame proportions on the sheet, in grid columns (of 12) and aspect: an edited sheet, not a uniform grid
const SHEET = [[5, '4/3'], [3, '3/4'], [4, '1/1'], [7, '16/9'], [5, '4/5'], [4, '3/4'], [4, '4/3'], [4, '1/1'], [6, '16/10'], [6, '4/3'], [3, '4/5'], [5, '16/9'], [4, '1/1'], [4, '4/3'], [4, '3/4'], [4, '16/10']];
const slugify = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function archive() {
  const items = FIELDS.flatMap(f => f.services.map((s, k) => ({ f, k, id: slugify(s[0]), t: s[0], d: s[1], m: CAP_MEDIA[f.key][k] })));
  const filters = [['all', 'All fields', items.length], ...FIELDS.map(f => [f.slug, f.name, f.services.length])];
  const conveyor = FIELDS.map(f => {
    const [a, b, c, d] = CAP_MEDIA[f.key];
    const film = [a, b, c, d].find(m => VIDEOS.has(m)), photo = [a, b, c, d].find(m => !VIDEOS.has(m));
    return `<div class="cv-group" data-cv-field="${f.slug}">
          <p class="cv-num" aria-hidden="true">${f.n}</p>
          <figure class="cv-item cv-wide" data-cv-film>${media(film, ALT[film])}<figcaption>${esc(f.name)} · Illustrative film</figcaption></figure>
          <div class="cv-say"><p class="kk">${f.n} · ${esc(f.name)}</p><p class="cv-st">${esc(f.intro)}</p><a class="tlink" href="../${f.slug}/" data-roll>Explore ${esc(f.name.toLowerCase())}</a></div>
          <figure class="cv-item cv-tall">${imgTag(photo, ALT[photo], { sizes: '30vw' })}<figcaption>${esc(f.label)}</figcaption></figure>
          <i class="cv-gap" aria-hidden="true"></i>
        </div>`;
  }).join('\n        ');
  return `${head({ title: 'Capabilities | Adela Holdings Limited', desc: 'What Adela Holdings Limited does across investment, agricultural supply, engineering contracting and IT consultancy.', path: 'capabilities/', image: '../assets/media/i/towers-1600.webp' })}
</head>
<body data-page="archive">
${nav('cap')}
<main id="main">
  ${rxSeq()}
  <section class="arc-head arc-head--sheet" aria-labelledby="sh-title">
    <div class="wrap">
      <p class="kk">The contact sheet</p>
      <h2 class="arc-h arc-h--sm" id="sh-title">Every service, <span class="mute">frame by frame.</span></h2>
      <div class="arc-sub">
        <p class="lead">Every frame on this sheet is a service listed by our teams. Point at one to see it in colour; open it to read where it fits.</p>
        <div class="arc-filter" role="group" aria-label="Filter by field">
${filters.map(([k, n, c], i) => `          <button type="button" data-filter="${k}" aria-pressed="${i ? 'false' : 'true'}"><span>${esc(n)}</span><em>${c}</em></button>`).join('\n')}
        </div>
      </div>
    </div>
  </section>
  <section class="arc" data-spread="Archive" aria-label="Contact sheet of capabilities">
    <div class="wrap">
      <p class="cs-edge" aria-hidden="true"><span>Adela Holdings · Capabilities in focus</span><span>Illustrative frames</span></p>
      <ol class="arc-list cs">
${items.map((it, n) => `        <li class="arc-item cs-cell" id="${it.id}" data-field="${it.f.slug}" style="--span:${SHEET[n][0]};--ar:${SHEET[n][1]}"${VIDEOS.has(it.m) ? ` data-preview="${M}/v/${it.m}"` : ''}>
          <a class="arc-link" href="#${it.id}" data-open="${it.id}" data-cursor="Open">
            <span class="cs-no" aria-hidden="true">${String(n + 1).padStart(2, '0')}A <i>▸</i> ${it.f.n}.${it.k + 1}</span>
            <span class="arc-plate">${imgTag(it.m, '', { sizes: '(max-width: 720px) 100vw, 40vw' })}</span>
            <span class="cs-info"><span class="arc-t">${esc(it.t)}</span><span class="arc-f">${esc(it.f.name)}</span><span class="cs-d">${esc(it.d)}</span></span>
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
${scripts('\n<script type="module" src="../assets/adela-archive.js"></script>\n<script type="module" src="../assets/adela-capseq.js"></script>')}
</body>
</html>
`;
}
mkdirSync(join(ROOT, 'capabilities'), { recursive: true });
writeFileSync(join(ROOT, 'capabilities', 'index.html'), archive());
console.log('wrote capabilities');

// ---------- 12 The Anatomy of Progress: one continuous exhibition, joined by the cuts in the footage itself ----------
const CHAPTERS = [
  { id: 'capital', n: '01', word: 'Capital', f: FIELDS[0], film: 'inv-elevation', a: 'towers', b: 'tower',
    cut: { clip: 'mc-capital-land', from: 'Capital', to: 'Land', say: 'A report on the boardroom table becomes the grain it describes.' } },
  { id: 'land', n: '02', word: 'Land', f: FIELDS[1], film: 'agr-rows', a: 'maize', b: 'rows',
    cut: { clip: 'mc-land-structure', from: 'Land', to: 'Structure', say: 'Rows seen from the air become the grid of a steel frame.' } },
  { id: 'structure', n: '03', word: 'Structure', f: FIELDS[2], film: 'eng-beam', a: 'colonnade', b: 'crane',
    cut: { clip: 'mc-structure-intel', from: 'Structure', to: 'Intelligence', say: 'The dark doorway of a hall on site opens onto a server corridor.' } },
  { id: 'intelligence', n: '04', word: 'Intelligence', f: FIELDS[3], film: 'it-cables', a: 'technician', b: 'corridor',
    cut: { clip: 'mc-intel-capital', from: 'Intelligence', to: 'Capital', say: 'The racks give way to an office above the city, and the circle closes.' } }
];
function anatomy() {
  const ch = CHAPTERS.map(c => `
  <section class="ap-ch" id="${c.id}" data-ap-ch aria-labelledby="${c.id}-t">
    <div class="ap-stage">${media(c.film, ALT[c.film])}<div class="ap-stage__word" aria-hidden="true"><span>${c.n}</span>${c.word}</div></div>
    <div class="wrap ap-read">
      <div class="ap-read__txt"><p class="kk">${c.n} · ${c.word} · ${esc(c.f.name)}</p><h2 class="h2" id="${c.id}-t">${esc(c.f.intro)} <span class="mute">${esc(c.f.line)}</span></h2><p class="lead">${esc(c.f.p)}</p><a class="tlink" href="../${c.f.slug}/" data-roll>Explore ${esc(c.f.name.toLowerCase())}</a></div>
      <figure class="ap-read__a">${imgTag(c.a, ALT[c.a], { sizes: '(max-width: 900px) 100vw, 45vw' })}</figure>
      <figure class="ap-read__b">${imgTag(c.b, ALT[c.b], { sizes: '(max-width: 900px) 60vw, 25vw' })}</figure>
    </div>
  </section>
  <section class="ap-cut" data-ap-cut aria-label="${esc(c.cut.from)} to ${esc(c.cut.to)}">
    <div class="ap-cut__pin">
      ${scrubFilm(c.cut.clip, 'scrub ap-cut__film')}
      <div class="ap-cut__end" aria-hidden="true"><img src="${M}/v/${c.cut.clip}-end.webp" alt="" loading="lazy" decoding="async"></div>
      <p class="ap-cut__say">${esc(c.cut.say)}</p>
      <div class="ap-cut__tl" aria-hidden="true"><span>${esc(c.cut.from)}</span><i><b></b><em></em></i><span>${esc(c.cut.to)}</span></div>
      <figure class="ap-cut__static"><img src="${M}/v/${c.cut.clip}.webp" alt="" loading="lazy"><img src="${M}/v/${c.cut.clip}-end.webp" alt="" loading="lazy"><figcaption>${esc(c.cut.say)}</figcaption></figure>
    </div>
  </section>`).join('\n');
  return `${head({ title: 'The Anatomy of Progress | Adela Holdings Limited', desc: 'Capital, land, structure and intelligence: the four fields of Adela Holdings Limited, in one continuous film exhibition.', path: 'anatomy-of-progress/', image: '../assets/media/v/mc-land-structure.webp' })}
</head>
<body data-page="anatomy">
${nav('ap')}
<nav class="ap-rail" aria-label="Chapters"><ol>${[['open', '00', 'Opening'], ...CHAPTERS.map(c => [c.id, c.n, c.word]), ['vision', '05', 'One vision']].map(([id, n, w]) => `<li><a href="#${id}" data-ap-to="${id}"><span>${n}</span><b>${w}</b></a></li>`).join('')}</ol><a class="ap-static" href="?static" data-ap-static>Read without motion</a></nav>
<main id="main">
  <section class="ap-open" id="open" data-ap-open aria-labelledby="ap-title">
    <div class="ap-open__pin">
      <div class="ap-open__film">${media('inv-city', ALT['inv-city'], { eager: true })}</div>
      <h1 class="ap-open__h" id="ap-title"><span class="sr-only">The Anatomy of Progress: </span>${['Capital.', 'Land.', 'Structure.', 'Intelligence.'].map((w, k) => `<span class="ap-open__w" data-k="${k}"><b>${w}</b></span>`).join('')}</h1>
      <p class="ap-open__k"><span>Adela Holdings Limited</span><span>The Anatomy of Progress</span></p>
      <p class="ap-open__hint" aria-hidden="true"><i></i>Scroll to enter</p>
    </div>
  </section>
${ch}
  <section class="ap-vision" id="vision" aria-labelledby="vs-title">
    <div class="ap-vision__film"><img class="ap-vision__dusk" src="${M}/v/inv-city.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">${media('sky-night', ALT['sky-night'])}</div>
    <div class="wrap ap-vision__in">
      <img class="ap-vision__word" src="../assets/logo-word.webp" alt="Adela Holdings Limited" width="810" height="180" loading="lazy">
      <h2 class="ap-vision__h" id="vs-title">Progress is never built alone.</h2>
      <p class="ap-vision__four">Capital. Land. Structure. Intelligence.</p>
      <nav class="ap-vision__nav" aria-label="Continue">${FIELDS.map(f => `<a href="../${f.slug}/"><span>${f.n}</span>${esc(f.name)}</a>`).join('')}<a href="../capabilities/"><span>—</span>Capabilities</a><a href="../"><span>—</span>Homepage</a><button class="film-open" type="button" data-film><i aria-hidden="true"></i>Watch the film</button></nav>
    </div>
  </section>
</main>
${foot()}
${scripts('\n<script type="module" src="../assets/adela-anatomy.js"></script>')}
</body>
</html>
`;
}
mkdirSync(join(ROOT, 'anatomy-of-progress'), { recursive: true });
writeFileSync(join(ROOT, 'anatomy-of-progress', 'index.html'), anatomy());
console.log('wrote anatomy-of-progress');

// ---------- the manifest, for the browser ----------
writeFileSync(join(ROOT, 'assets', 'media', 'manifest.js'), `// Generated by tools/build-pages.mjs from tools/media-manifest.mjs. Paths are relative to assets/media/.
// status 'illustrative' = generated imagery. Replace with real project media and mark it 'verified' only when approved.
export const STATUS = ${JSON.stringify(STATUS)};
export const MEDIA = ${JSON.stringify(MEDIA, null, 1)};
`);
console.log('wrote manifest');

export { FIELDS, SECTORS, nav, foot, head, scripts, media, still, ALT, esc, btn };
