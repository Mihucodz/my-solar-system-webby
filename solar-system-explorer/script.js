/* ==========================================================================
   SOLAR SYSTEM EXPLORER — script.js
   Vanilla JavaScript. No frameworks, no external assets.

   Contents
     1.  Planetary data
     2.  Configuration & helpers
     3.  Application state
     4.  Building the system (orbits, planets, asteroid belt)
     5.  Layout & responsive scaling
     6.  Animation loop
     7.  Starfield canvas (stars, shooting stars, comets, dust, parallax)
     8.  Information panel
     9.  Search
     10. Controls (pause, orbits, music, FX, reset, speed)
     11. Ambient music engine (Web Audio API — generated, no audio files)
     12. Keyboard shortcuts & boot
   ========================================================================== */

'use strict';

/* ==========================================================================
   1. PLANETARY DATA
   Distances/sizes are given in "layout units" that are deliberately
   compressed so the whole system fits on screen while keeping the real
   ordering (and a believable sense of relative scale).
   ========================================================================== */

/** The Sun — clickable, but not part of the planet rotation. */
const SUN = {
  id: 'sun',
  name: 'Sun',
  type: 'G-type main-sequence star',
  colors: { light: '#fff3c4', mid: '#fdb813', dark: '#c2410c', glow: 'rgba(253,184,19,.75)' },
  desc:
    'The Sun is the star at the heart of our solar system — a colossal sphere of hot plasma held ' +
    'together by its own gravity. It contains 99.86% of all the mass in the solar system and its ' +
    'fusion furnace converts about 600 million tonnes of hydrogen into helium every single second.',
  stats: {
    Diameter: ['1,392,700 km', '109 × Earth'],
    'Distance': ['0 km', 'the system’s centre'],
    Moons: ['8 planets', 'plus millions of small bodies'],
    'Length of day': ['25 Earth days', 'at the equator'],
    'Length of year': ['230 million yrs', 'one lap of the Milky Way'],
    'Surface temp.': ['5,500 °C', 'core reaches 15 million °C']
  },
  fact:
    'Light leaving the Sun’s surface reaches Earth in just 8 minutes 20 seconds — but the energy ' +
    'inside that light may have spent over 100,000 years bouncing its way out of the Sun’s core.'
};

/** The eight planets, ordered outward from the Sun. */
const PLANETS = [
  {
    id: 'mercury',
    name: 'Mercury',
    type: 'Terrestrial planet',
    orbit: 86,          // orbital radius in layout units
    size: 3.6,          // rendered diameter in layout units
    periodDays: 88,     // real orbital period, drives the animation speed
    spin: 26,           // seconds per surface-texture loop
    startAngle: 0.6,
    colors: { light: '#cfc7bd', mid: '#9a938a', dark: '#4a453f', glow: 'rgba(190,180,168,.5)' },
    bands:
      'radial-gradient(circle at 62% 22%, rgba(255,255,255,.35) 0 6%, transparent 7%),' +
      'radial-gradient(circle at 28% 68%, rgba(0,0,0,.4) 0 9%, transparent 10%),' +
      'radial-gradient(circle at 78% 74%, rgba(0,0,0,.32) 0 5%, transparent 6%)',
    bandAlpha: 0.75,
    desc:
      'The smallest planet and the closest to the Sun. Mercury is a scorched, cratered world with ' +
      'almost no atmosphere, so it swings between blistering heat and brutal cold within a single day.',
    stats: {
      Diameter: ['4,879 km', '0.38 × Earth'],
      'Distance from Sun': ['57.9 million km', '0.39 AU'],
      Moons: ['0', 'none'],
      'Length of day': ['58.6 Earth days', '1,408 hours'],
      'Length of year': ['88 Earth days', 'the fastest orbit'],
      'Surface temp.': ['−173 to 427 °C', 'the widest swing of any planet']
    },
    fact:
      'A single day on Mercury lasts two-thirds of its year. Stand in the right spot and you can ' +
      'watch the Sun rise, stop, reverse briefly, then continue across the sky.'
  },
  {
    id: 'venus',
    name: 'Venus',
    type: 'Terrestrial planet',
    orbit: 116,
    size: 6.4,
    periodDays: 224.7,
    spin: 34,
    startAngle: 2.4,
    colors: { light: '#fbe6bd', mid: '#e3b66c', dark: '#8a5a22', glow: 'rgba(240,196,121,.55)' },
    bands:
      'repeating-linear-gradient(-8deg, rgba(255,244,214,.5) 0 6%, rgba(196,140,60,.35) 6% 13%)',
    bandAlpha: 0.5,
    desc:
      'Earth’s "evil twin". Venus is almost identical in size to our world, but a runaway greenhouse ' +
      'effect has left it wrapped in crushing carbon-dioxide clouds laced with sulphuric acid.',
    stats: {
      Diameter: ['12,104 km', '0.95 × Earth'],
      'Distance from Sun': ['108.2 million km', '0.72 AU'],
      Moons: ['0', 'none'],
      'Length of day': ['243 Earth days', 'and it spins backwards'],
      'Length of year': ['225 Earth days', 'shorter than its day'],
      'Surface temp.': ['465 °C', 'hotter than Mercury']
    },
    fact:
      'Venus rotates backwards compared with almost everything else in the solar system, so the Sun ' +
      'there rises in the west and sets in the east — roughly twice per Venusian year.'
  },
  {
    id: 'earth',
    name: 'Earth',
    type: 'Terrestrial planet · Home',
    orbit: 150,
    size: 6.8,
    periodDays: 365.25,
    spin: 14,
    startAngle: 4.1,
    hasMoon: true,
    colors: { light: '#8ecdff', mid: '#2f77c9', dark: '#0d2c58', glow: 'rgba(87,176,255,.65)' },
    bands:
      'radial-gradient(ellipse at 30% 40%, rgba(74,163,94,.85) 0 14%, transparent 16%),' +
      'radial-gradient(ellipse at 66% 60%, rgba(88,150,80,.8) 0 12%, transparent 14%),' +
      'radial-gradient(ellipse at 48% 18%, rgba(255,255,255,.6) 0 9%, transparent 11%),' +
      'radial-gradient(ellipse at 82% 30%, rgba(120,180,110,.7) 0 8%, transparent 10%)',
    bandAlpha: 0.95,
    bandBlend: 'normal',   // keep the continents readable rather than blended away
    desc:
      'The only world known to host life. Earth’s liquid-water oceans, protective magnetic field and ' +
      'nitrogen–oxygen atmosphere combine into a rare and delicately balanced habitable system.',
    stats: {
      Diameter: ['12,756 km', 'the reference world'],
      'Distance from Sun': ['149.6 million km', '1 AU'],
      Moons: ['1', 'the Moon'],
      'Length of day': ['23h 56m', 'one sidereal rotation'],
      'Length of year': ['365.25 days', 'hence leap years'],
      'Surface temp.': ['−88 to 58 °C', 'avg. 15 °C']
    },
    fact:
      'Earth is not a perfect sphere — it bulges at the equator. Because of that bulge, the summit of ' +
      'Ecuador’s Mount Chimborazo, not Everest, is the point farthest from the planet’s centre.'
  },
  {
    id: 'mars',
    name: 'Mars',
    type: 'Terrestrial planet',
    orbit: 188,
    size: 4.8,
    periodDays: 687,
    spin: 15,
    startAngle: 5.6,
    colors: { light: '#f4a077', mid: '#c65a34', dark: '#5e2412', glow: 'rgba(255,122,77,.55)' },
    bands:
      'radial-gradient(circle at 50% 12%, rgba(255,255,255,.75) 0 10%, transparent 12%),' +
      'radial-gradient(circle at 50% 90%, rgba(255,255,255,.6) 0 8%, transparent 10%),' +
      'repeating-linear-gradient(6deg, rgba(120,45,20,.45) 0 8%, transparent 8% 18%)',
    bandAlpha: 0.7,
    desc:
      'The Red Planet owes its colour to iron oxide — rust — in its dust. Dry riverbeds, polar ice caps ' +
      'and ancient lakebeds make Mars the most promising place to look for past life beyond Earth.',
    stats: {
      Diameter: ['6,792 km', '0.53 × Earth'],
      'Distance from Sun': ['227.9 million km', '1.52 AU'],
      Moons: ['2', 'Phobos & Deimos'],
      'Length of day': ['24h 37m', 'a "sol"'],
      'Length of year': ['687 Earth days', '1.88 Earth years'],
      'Surface temp.': ['−153 to 20 °C', 'avg. −63 °C']
    },
    fact:
      'Olympus Mons on Mars is the tallest volcano in the solar system: about 22 km high and as wide ' +
      'as the state of Arizona — nearly three times the height of Mount Everest.'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gas giant',
    orbit: 262,
    size: 17,
    periodDays: 4331,
    spin: 8,
    startAngle: 1.5,
    colors: { light: '#f7ddb8', mid: '#c99a68', dark: '#6d4526', glow: 'rgba(240,192,122,.55)' },
    bands:
      'repeating-linear-gradient(2deg,' +
      'rgba(255,240,215,.55) 0 5%, rgba(180,125,75,.55) 5% 9%,' +
      'rgba(245,220,185,.5) 9% 14%, rgba(150,95,55,.5) 14% 18%),' +
      'radial-gradient(ellipse 14% 8% at 68% 62%, rgba(210,90,60,.9) 0 100%, transparent 100%)',
    bandAlpha: 0.85,
    desc:
      'The giant of the solar system — so massive that it is more than twice as heavy as every other ' +
      'planet combined. Jupiter has no solid surface, just deepening layers of hydrogen and helium.',
    stats: {
      Diameter: ['142,984 km', '11.2 × Earth'],
      'Distance from Sun': ['778.5 million km', '5.20 AU'],
      Moons: ['95 confirmed', 'incl. the four Galileans'],
      'Length of day': ['9h 56m', 'the fastest spin'],
      'Length of year': ['11.86 Earth years', '4,331 days'],
      'Cloud-top temp.': ['−145 °C', 'core may exceed 24,000 °C']
    },
    fact:
      'The Great Red Spot is a storm wider than Earth that has been raging for at least 190 years — ' +
      'and possibly for more than 350.'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    type: 'Gas giant',
    orbit: 322,
    size: 15,
    periodDays: 10747,
    spin: 9,
    startAngle: 3.4,
    hasRings: true,
    colors: { light: '#fbeccb', mid: '#dcb87c', dark: '#7d5a2c', glow: 'rgba(245,223,168,.55)' },
    bands:
      'repeating-linear-gradient(1deg,' +
      'rgba(255,246,220,.5) 0 7%, rgba(200,165,110,.45) 7% 13%,' +
      'rgba(250,235,200,.45) 13% 19%, rgba(180,140,90,.4) 19% 24%)',
    bandAlpha: 0.7,
    desc:
      'The jewel of the solar system. Saturn’s spectacular ring system spans roughly 280,000 km yet is ' +
      'often less than 30 metres thick — a shimmering sheet of ice, dust and rock.',
    stats: {
      Diameter: ['120,536 km', '9.4 × Earth'],
      'Distance from Sun': ['1.43 billion km', '9.58 AU'],
      Moons: ['146 confirmed', 'most of any planet'],
      'Length of day': ['10h 42m', 'rapid rotation'],
      'Length of year': ['29.4 Earth years', '10,747 days'],
      'Cloud-top temp.': ['−178 °C', 'avg.']
    },
    fact:
      'Saturn’s average density is lower than water’s. Find an ocean big enough and the whole planet ' +
      'would float in it.'
  },
  {
    id: 'uranus',
    name: 'Uranus',
    type: 'Ice giant',
    orbit: 375,
    size: 10,
    periodDays: 30589,
    spin: 12,
    startAngle: 0.2,
    colors: { light: '#d6fbfb', mid: '#7fd3de', dark: '#2c6d7c', glow: 'rgba(127,227,240,.55)' },
    bands:
      'repeating-linear-gradient(88deg, rgba(255,255,255,.28) 0 12%, rgba(90,180,196,.3) 12% 26%)',
    bandAlpha: 0.45,
    desc:
      'A frigid ice giant tipped almost completely onto its side, probably by an ancient collision. ' +
      'Methane in its atmosphere absorbs red light, giving Uranus its pale cyan colour.',
    stats: {
      Diameter: ['51,118 km', '4.0 × Earth'],
      'Distance from Sun': ['2.87 billion km', '19.2 AU'],
      Moons: ['28 confirmed', 'named after literary figures'],
      'Length of day': ['17h 14m', 'retrograde rotation'],
      'Length of year': ['84 Earth years', '30,589 days'],
      'Cloud-top temp.': ['−224 °C', 'the coldest atmosphere']
    },
    fact:
      'Uranus rolls around the Sun on its side with a 98° axial tilt, so each pole gets 42 years of ' +
      'continuous sunlight followed by 42 years of unbroken darkness.'
  },
  {
    id: 'neptune',
    name: 'Neptune',
    type: 'Ice giant',
    orbit: 424,
    size: 9.6,
    periodDays: 59800,
    spin: 11,
    startAngle: 2.9,
    colors: { light: '#8fb6ff', mid: '#3557c8', dark: '#122a6b', glow: 'rgba(90,143,255,.6)' },
    bands:
      'repeating-linear-gradient(4deg, rgba(190,215,255,.32) 0 9%, rgba(30,60,150,.4) 9% 20%),' +
      'radial-gradient(ellipse 12% 7% at 36% 58%, rgba(10,20,60,.9) 0 100%, transparent 100%)',
    bandAlpha: 0.6,
    desc:
      'The most distant planet — a deep-blue ice giant so far away that sunlight there is 900 times ' +
      'fainter than on Earth. It was found by mathematics before anyone ever saw it.',
    stats: {
      Diameter: ['49,528 km', '3.9 × Earth'],
      'Distance from Sun': ['4.50 billion km', '30.1 AU'],
      Moons: ['16 confirmed', 'largest is Triton'],
      'Length of day': ['16h 06m', 'rapid rotation'],
      'Length of year': ['164.8 Earth years', '~60,190 days'],
      'Cloud-top temp.': ['−214 °C', 'avg.']
    },
    fact:
      'Neptune has the most violent weather in the solar system: winds scream around the planet at ' +
      'up to 2,100 km/h, faster than the speed of sound on Earth.'
  }
];

/* ==========================================================================
   2. CONFIGURATION & HELPERS
   ========================================================================== */

const CFG = {
  maxUnit: 448,          // outermost layout unit that must stay on screen
  sunUnits: 34,          // rendered Sun diameter, in layout units
  earthYearSeconds: 14,  // how long Earth takes to orbit at 1× speed
  periodExponent: 0.45,  // compresses the huge outer-planet periods
  minBodyPx: 4.5,
  belt: { rings: 3, inner: 208, outer: 242, perRing: 62 },
  starDensity: 0.00095,  // stars per px² of viewport
  maxStars: 2600,
  dustCount: 90
};

const TAU = Math.PI * 2;
const $ = (sel) => document.querySelector(sel);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const prefersReducedMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Convert a real orbital period into an on-screen angular velocity (rad/s). */
function angularSpeed(periodDays) {
  const seconds = CFG.earthYearSeconds * Math.pow(periodDays / 365.25, CFG.periodExponent);
  return TAU / seconds;
}

/* ==========================================================================
   3. APPLICATION STATE
   ========================================================================== */

const state = {
  paused: false,
  orbitsVisible: true,
  fxEnabled: true,
  musicOn: false,
  speed: 1,
  scale: 1,
  selected: null,          // id of the body shown in the panel
  angles: {},              // planetId -> current orbital angle (radians)
  beltAngles: [],          // one angle per asteroid sub-ring
  moonAngle: 0,
  pointer: { x: 0, y: 0 }, // normalised −0.5…0.5
  parallax: { x: 0, y: 0 } // eased follower of `pointer`
};

/** DOM references, filled in by cacheDom(). */
const dom = {};

function cacheDom() {
  dom.body = document.body;
  dom.system = $('#system');
  dom.orbits = $('#orbits');
  dom.planets = $('#planets');
  dom.belt = $('#belt');
  dom.sun = $('#sun');
  dom.hint = $('#hint');
  dom.canvas = $('#starfield');
  dom.status = $('#status');

  dom.searchForm = $('#search-form');
  dom.searchInput = $('#search-input');
  dom.datalist = $('#planet-names');

  dom.panel = $('#panel');
  dom.panelClose = $('#panel-close');
  dom.panelKicker = $('#panel-kicker');
  dom.panelName = $('#panel-name');
  dom.panelDesc = $('#panel-desc');
  dom.panelStats = $('#panel-stats');
  dom.panelFact = $('#panel-fact');
  dom.panelPrev = $('#panel-prev');
  dom.panelNext = $('#panel-next');

  dom.dock = $('#dock');
  dom.dockToggle = $('#dock-toggle');
  dom.btnPlay = $('#btn-play');
  dom.btnPlayText = $('#btn-play-text');
  dom.btnOrbits = $('#btn-orbits');
  dom.btnMusic = $('#btn-music');
  dom.btnFx = $('#btn-fx');
  dom.btnReset = $('#btn-reset');
  dom.speed = $('#speed');
  dom.speedValue = $('#speed-value');
}

/* ==========================================================================
   4. BUILDING THE SYSTEM
   ========================================================================== */

/** Element registry so the animation loop never touches the DOM by selector. */
const nodes = {
  orbits: {},    // planetId -> orbit ring element
  planets: {},   // planetId -> planet button element
  beltRings: [],
  moon: null
};

function buildSystem() {
  buildOrbits();
  buildAsteroidBelt();
  buildPlanets();
  buildDatalist();

  dom.sun.style.setProperty('--sun-u', CFG.sunUnits);
}

/** Faint glowing circles marking each orbital path. */
function buildOrbits() {
  const frag = document.createDocumentFragment();

  PLANETS.forEach((p) => {
    const ring = document.createElement('div');
    ring.className = 'orbit';
    ring.style.setProperty('--d', p.orbit * 2); // diameter in layout units
    frag.appendChild(ring);
    nodes.orbits[p.id] = ring;
  });

  dom.orbits.appendChild(frag);
}

/**
 * The asteroid belt: three concentric sub-rings of small rocks, each drifting
 * at a slightly different rate. Positions are baked in at layout time; only
 * the parent ring's rotation changes per frame, so this stays cheap.
 */
function buildAsteroidBelt() {
  const frag = document.createDocumentFragment();

  for (let r = 0; r < CFG.belt.rings; r++) {
    const ring = document.createElement('div');
    ring.className = 'belt__ring';

    const rocks = [];
    for (let i = 0; i < CFG.belt.perRing; i++) {
      const rock = document.createElement('div');
      rock.className = 'asteroid';
      rocks.push({
        el: rock,
        angle: Math.random() * TAU,
        radius: rand(CFG.belt.inner, CFG.belt.outer),
        size: rand(0.9, 2.4),          // layout units
        aspect: rand(0.7, 1),          // makes each rock slightly irregular
        opacity: rand(0.35, 0.95),
        tilt: Math.random() * 360
      });
      ring.appendChild(rock);
    }

    frag.appendChild(ring);
    nodes.beltRings.push({
      el: ring,
      rocks,
      // Drift speed sits between Mars' and Jupiter's orbital rates.
      speed: angularSpeed(rand(1180, 2100)) * (r % 2 === 0 ? 1 : 0.82)
    });
    state.beltAngles.push(Math.random() * TAU);
  }

  dom.belt.appendChild(frag);
}

/** One accessible <button> per planet, plus rings/moon where applicable. */
function buildPlanets() {
  const frag = document.createDocumentFragment();

  PLANETS.forEach((p) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'planet';
    el.dataset.id = p.id;
    el.setAttribute('aria-label', `${p.name} — view details`);

    el.style.setProperty('--c-light', p.colors.light);
    el.style.setProperty('--c-mid', p.colors.mid);
    el.style.setProperty('--c-dark', p.colors.dark);
    el.style.setProperty('--c-glow', p.colors.glow);

    // Saturn's rings sit behind the body.
    if (p.hasRings) {
      const rings = document.createElement('span');
      rings.className = 'rings';
      rings.setAttribute('aria-hidden', 'true');
      rings.style.setProperty('--ring-dur', `${p.spin * 2}s`);
      rings.innerHTML =
        '<span class="ring ring--1"></span>' +
        '<span class="ring ring--2"></span>' +
        '<span class="ring ring--3"></span>';
      el.appendChild(rings);
    }

    // The planet body: base sphere + drifting surface + terminator shading.
    const body = document.createElement('span');
    body.className = 'planet__body';
    body.setAttribute('aria-hidden', 'true');

    const surface = document.createElement('span');
    surface.className = 'planet__surface';
    surface.style.setProperty('--bands', p.bands);
    surface.style.setProperty('--band-alpha', p.bandAlpha);
    surface.style.setProperty('--spin', `${p.spin}s`);
    if (p.bandBlend) surface.style.setProperty('--band-blend', p.bandBlend);
    body.appendChild(surface);

    const shade = document.createElement('span');
    shade.className = 'planet__shade';
    body.appendChild(shade);

    el.appendChild(body);

    // Earth gets a companion Moon.
    if (p.hasMoon) {
      const moon = document.createElement('span');
      moon.className = 'moon';
      moon.setAttribute('aria-hidden', 'true');
      el.appendChild(moon);
      nodes.moon = moon;
    }

    const halo = document.createElement('span');
    halo.className = 'planet__halo';
    halo.setAttribute('aria-hidden', 'true');
    el.appendChild(halo);

    const label = document.createElement('span');
    label.className = 'planet__label';
    label.textContent = p.name;
    el.appendChild(label);

    el.addEventListener('click', () => selectBody(p.id));

    frag.appendChild(el);
    // `omega` is precomputed so the animation loop stays free of Math.pow;
    // `shadeDeg` caches the last written terminator angle (see positionBodies).
    nodes.planets[p.id] = { el, body, shade, data: p, omega: angularSpeed(p.periodDays), shadeDeg: null };
    state.angles[p.id] = p.startAngle;
  });

  dom.planets.appendChild(frag);
}

/** Native autocomplete for the search field. */
function buildDatalist() {
  const frag = document.createDocumentFragment();
  [SUN, ...PLANETS].forEach((b) => {
    const opt = document.createElement('option');
    opt.value = b.name;
    frag.appendChild(opt);
  });
  dom.datalist.appendChild(frag);
}

/* ==========================================================================
   5. LAYOUT & RESPONSIVE SCALING
   ========================================================================== */

/**
 * Work out how many pixels one layout unit is worth, then push the derived
 * pixel sizes onto every element. Called on load and on every resize.
 */
function layout() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  // Reserve room for the top bar and the control dock.
  const chromeTop = w < 760 ? 120 : 96;
  const chromeBottom = w < 760 ? 80 : 104;

  const availableRadius = Math.min(
    w / 2 - 16,
    (h - chromeTop - chromeBottom) / 2 + 10
  );

  state.scale = clamp(availableRadius / CFG.maxUnit, 0.16, 1.5);
  dom.system.style.setProperty('--scale', state.scale);

  // Small screens need a size boost or the inner planets vanish entirely.
  const boost = clamp(1.5 / Math.sqrt(state.scale), 1.5, 2.6);
  const touch = window.matchMedia('(hover: none)').matches;

  PLANETS.forEach((p) => {
    const node = nodes.planets[p.id];
    const bodyPx = Math.max(CFG.minBodyPx, p.size * state.scale * boost);
    const hitPx = Math.max(bodyPx + 22, touch ? 46 : 38);

    node.bodyPx = bodyPx;
    node.el.style.setProperty('--body', `${bodyPx.toFixed(2)}px`);
    node.el.style.setProperty('--hit', `${hitPx.toFixed(2)}px`);
  });

  // Bake asteroid positions for the current scale.
  nodes.beltRings.forEach((ring) => {
    ring.rocks.forEach((rock) => {
      const px = Math.max(1, rock.size * state.scale * 1.6);
      const x = Math.cos(rock.angle) * rock.radius * state.scale;
      const y = Math.sin(rock.angle) * rock.radius * state.scale;
      rock.el.style.width = `${px.toFixed(2)}px`;
      rock.el.style.height = `${(px * rock.aspect).toFixed(2)}px`;
      rock.el.style.opacity = rock.opacity;
      rock.el.style.transform =
        `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rock.tilt}deg)`;
    });
  });

  resizeCanvas();
}

/* ==========================================================================
   6. ANIMATION LOOP
   ========================================================================== */

let lastFrame = 0;

function frame(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.05); // clamp after tab switches
  lastFrame = now;

  easeParallax();
  if (!state.paused) advanceOrbits(dt);
  positionBodies();
  drawSky(now / 1000, dt);

  requestAnimationFrame(frame);
}

/** Advance every orbital angle by dt, scaled by the speed multiplier. */
function advanceOrbits(dt) {
  const k = dt * state.speed;

  PLANETS.forEach((p) => {
    state.angles[p.id] = (state.angles[p.id] + nodes.planets[p.id].omega * k) % TAU;
  });

  nodes.beltRings.forEach((ring, i) => {
    state.beltAngles[i] = (state.beltAngles[i] + ring.speed * k) % TAU;
  });

  state.moonAngle = (state.moonAngle + 1.35 * k) % TAU;
}

/** Write the current angles out as transforms. */
function positionBodies() {
  const s = state.scale;

  PLANETS.forEach((p) => {
    const node = nodes.planets[p.id];
    const a = state.angles[p.id];
    const x = Math.cos(a) * p.orbit * s;
    const y = Math.sin(a) * p.orbit * s;

    node.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

    // Keep the dark side of every planet pointing away from the Sun. Quantised
    // to 4° steps so we aren't repainting eight gradients on every frame.
    const deg = Math.round(((a * 180) / Math.PI + 90) / 4) * 4;
    if (deg !== node.shadeDeg) {
      node.shadeDeg = deg;
      node.shade.style.setProperty('--shade-angle', `${deg}deg`);
    }
  });

  nodes.beltRings.forEach((ring, i) => {
    ring.el.style.transform = `rotate(${state.beltAngles[i].toFixed(4)}rad)`;
  });

  if (nodes.moon) {
    const earth = nodes.planets.earth;
    const r = earth.bodyPx * 1.15;
    nodes.moon.style.transform =
      `rotate(${state.moonAngle.toFixed(3)}rad) translateX(${r.toFixed(2)}px)`;
  }
}

/* ==========================================================================
   7. STARFIELD CANVAS
   Layers of parallax stars, twinkling, plus shooting stars, comets and
   slow-drifting cosmic dust. Everything is procedurally generated.
   ========================================================================== */

const sky = {
  ctx: null,
  dpr: 1,
  w: 0,
  h: 0,
  stars: [],
  bright: [],       // subset drawn with a pre-rendered glow sprite
  dust: [],
  shooters: [],
  comets: [],
  nextShooter: 2,
  nextComet: 7,
  glowSprite: null
};

const ALPHA_BUCKETS = 7;
const STAR_TINTS = ['255,255,255', '186,222,255', '255,226,186'];

function initSky() {
  sky.ctx = dom.canvas.getContext('2d', { alpha: true });
  sky.glowSprite = makeGlowSprite();
  // The starfield is sized by layout(), which runs immediately after this.
}

/** Pre-render a soft radial glow once; drawImage is far cheaper than shadowBlur. */
function makeGlowSprite() {
  const size = 34;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,.95)');
  grad.addColorStop(0.25, 'rgba(198,228,255,.5)');
  grad.addColorStop(1, 'rgba(140,190,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function resizeCanvas() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  sky.dpr = Math.min(window.devicePixelRatio || 1, 2);
  sky.w = w;
  sky.h = h;
  dom.canvas.width = Math.floor(w * sky.dpr);
  dom.canvas.height = Math.floor(h * sky.dpr);
  sky.ctx.setTransform(sky.dpr, 0, 0, sky.dpr, 0, 0);

  seedStars();
}

/** Generate the star population for the current viewport. */
function seedStars() {
  const area = sky.w * sky.h;
  let count = Math.round(area * CFG.starDensity);
  count = Math.min(count, CFG.maxStars);
  if (prefersReducedMotion) count = Math.round(count * 0.6);

  const pad = 140; // extra margin so parallax never reveals an empty edge
  sky.stars = [];
  sky.bright = [];

  for (let i = 0; i < count; i++) {
    // Three depth layers: distant/faint through near/bright.
    const layer = i < count * 0.6 ? 0 : i < count * 0.88 ? 1 : 2;
    const depth = [0.25, 0.6, 1][layer];

    const star = {
      x: rand(-pad, sky.w + pad),
      y: rand(-pad, sky.h + pad),
      size: layer === 0 ? rand(0.5, 1) : layer === 1 ? rand(0.9, 1.6) : rand(1.4, 2.4),
      base: layer === 0 ? rand(0.2, 0.5) : layer === 1 ? rand(0.4, 0.8) : rand(0.6, 1),
      twinkle: rand(0.4, 2.6),
      phase: Math.random() * TAU,
      depth,
      tint: Math.random() < 0.82 ? 0 : Math.random() < 0.6 ? 1 : 2
    };

    sky.stars.push(star);
    if (layer === 2 && Math.random() < 0.34) sky.bright.push(star);
  }

  // Floating cosmic particles — closest layer, strongest parallax.
  sky.dust = [];
  const dustCount = prefersReducedMotion ? 30 : CFG.dustCount;
  for (let i = 0; i < dustCount; i++) {
    sky.dust.push({
      x: Math.random() * sky.w,
      y: Math.random() * sky.h,
      r: rand(0.6, 2.2),
      vx: rand(-6, 6),
      vy: rand(-11, -2),
      a: rand(0.12, 0.42),
      phase: Math.random() * TAU,
      hue: Math.random() < 0.5 ? '56,189,248' : '253,184,19'
    });
  }
}

/** Main sky renderer. */
function drawSky(t, dt) {
  const ctx = sky.ctx;
  ctx.clearRect(0, 0, sky.w, sky.h);

  drawStars(ctx, t);

  if (state.fxEnabled && !prefersReducedMotion) {
    updateDust(ctx, dt, t);
    updateShooters(ctx, dt);
    updateComets(ctx, dt);
  }
}

/**
 * Stars are drawn in alpha buckets: quantising the twinkle into a handful of
 * opacity groups lets thousands of stars render in ~20 fill() calls.
 */
function drawStars(ctx, t) {
  const buckets = [];
  for (let i = 0; i < STAR_TINTS.length * ALPHA_BUCKETS; i++) buckets.push(null);

  for (let i = 0; i < sky.stars.length; i++) {
    const s = sky.stars[i];
    const twinkle = 0.58 + 0.42 * Math.sin(t * s.twinkle + s.phase);
    const alpha = s.base * twinkle;
    if (alpha < 0.04) continue;

    const b = Math.min(ALPHA_BUCKETS - 1, Math.floor(alpha * ALPHA_BUCKETS));
    const key = s.tint * ALPHA_BUCKETS + b;
    if (!buckets[key]) buckets[key] = [];

    buckets[key].push(
      s.x + state.parallax.x * s.depth * 46,
      s.y + state.parallax.y * s.depth * 46,
      s.size
    );
  }

  for (let key = 0; key < buckets.length; key++) {
    const list = buckets[key];
    if (!list) continue;

    const tint = STAR_TINTS[Math.floor(key / ALPHA_BUCKETS)];
    const alpha = ((key % ALPHA_BUCKETS) + 1) / ALPHA_BUCKETS;

    ctx.fillStyle = `rgba(${tint},${alpha.toFixed(3)})`;
    ctx.beginPath();
    for (let i = 0; i < list.length; i += 3) {
      ctx.rect(list[i], list[i + 1], list[i + 2], list[i + 2]);
    }
    ctx.fill();
  }

  // A handful of hero stars get a soft bloom.
  for (let i = 0; i < sky.bright.length; i++) {
    const s = sky.bright[i];
    const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkle + s.phase);
    const size = 12 + s.size * 4 * twinkle;
    ctx.globalAlpha = 0.35 * twinkle;
    ctx.drawImage(
      sky.glowSprite,
      s.x + state.parallax.x * s.depth * 46 - size / 2,
      s.y + state.parallax.y * s.depth * 46 - size / 2,
      size,
      size
    );
  }
  ctx.globalAlpha = 1;
}

/** Slow-drifting luminous motes in the foreground. */
function updateDust(ctx, dt, t) {
  for (let i = 0; i < sky.dust.length; i++) {
    const d = sky.dust[i];
    d.x += d.vx * dt;
    d.y += d.vy * dt;

    // Wrap around the viewport.
    if (d.y < -12) { d.y = sky.h + 12; d.x = Math.random() * sky.w; }
    if (d.x < -12) d.x = sky.w + 12;
    if (d.x > sky.w + 12) d.x = -12;

    const pulse = 0.6 + 0.4 * Math.sin(t * 1.4 + d.phase);
    ctx.fillStyle = `rgba(${d.hue},${(d.a * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(
      d.x + state.parallax.x * 78,
      d.y + state.parallax.y * 78,
      d.r,
      0,
      TAU
    );
    ctx.fill();
  }
}

/** Fast, short-lived meteor streaks. */
function updateShooters(ctx, dt) {
  sky.nextShooter -= dt;
  if (sky.nextShooter <= 0) {
    spawnShooter();
    sky.nextShooter = rand(2.2, 7.5);
  }

  for (let i = sky.shooters.length - 1; i >= 0; i--) {
    const s = sky.shooters[i];
    s.life += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    const k = s.life / s.max;
    if (k >= 1) { sky.shooters.splice(i, 1); continue; }

    // Fade in quickly, fade out slowly.
    const alpha = k < 0.18 ? k / 0.18 : 1 - (k - 0.18) / 0.82;
    const tx = s.x - s.vx * s.tail;
    const ty = s.y - s.vy * s.tail;

    const grad = ctx.createLinearGradient(s.x, s.y, tx, ty);
    grad.addColorStop(0, `rgba(255,255,255,${(alpha * 0.95).toFixed(3)})`);
    grad.addColorStop(0.3, `rgba(125,211,252,${(alpha * 0.5).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(56,189,248,0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = s.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Bright head.
    ctx.globalAlpha = alpha;
    ctx.drawImage(sky.glowSprite, s.x - 9, s.y - 9, 18, 18);
    ctx.globalAlpha = 1;
  }
}

function spawnShooter() {
  const fromLeft = Math.random() < 0.5;
  const speed = rand(620, 1120);
  const angle = rand(0.25, 0.62); // downward diagonal

  sky.shooters.push({
    x: fromLeft ? rand(-80, sky.w * 0.55) : rand(sky.w * 0.45, sky.w + 80),
    y: rand(-60, sky.h * 0.45),
    vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
    vy: Math.sin(angle) * speed,
    tail: rand(0.09, 0.17),
    width: rand(1.1, 2.2),
    life: 0,
    max: rand(0.7, 1.25)
  });
}

/** Rare, slower, larger visitors with a glowing coma and a long ion tail. */
function updateComets(ctx, dt) {
  sky.nextComet -= dt;
  if (sky.nextComet <= 0) {
    spawnComet();
    sky.nextComet = rand(11, 24);
  }

  for (let i = sky.comets.length - 1; i >= 0; i--) {
    const c = sky.comets[i];
    c.life += dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;

    const k = c.life / c.max;
    if (k >= 1) { sky.comets.splice(i, 1); continue; }

    const alpha = Math.sin(Math.PI * k); // ease in and out
    const tx = c.x - c.vx * c.tail;
    const ty = c.y - c.vy * c.tail;

    // Broad dust tail.
    const grad = ctx.createLinearGradient(c.x, c.y, tx, ty);
    grad.addColorStop(0, `rgba(233,250,255,${(alpha * 0.8).toFixed(3)})`);
    grad.addColorStop(0.35, `rgba(125,211,252,${(alpha * 0.32).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(168,85,247,0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = c.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Sparkling debris shed along the tail.
    for (let s = 0; s < 6; s++) {
      const f = (s + 1) / 7;
      ctx.fillStyle = `rgba(255,255,255,${(alpha * (1 - f) * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(
        c.x + (tx - c.x) * f + rand(-6, 6),
        c.y + (ty - c.y) * f + rand(-6, 6),
        rand(0.5, 1.6),
        0,
        TAU
      );
      ctx.fill();
    }

    // Glowing coma.
    ctx.globalAlpha = alpha;
    ctx.drawImage(sky.glowSprite, c.x - c.head, c.y - c.head, c.head * 2, c.head * 2);
    ctx.globalAlpha = 1;
  }
}

function spawnComet() {
  const fromLeft = Math.random() < 0.5;
  const speed = rand(150, 260);
  const angle = rand(-0.35, 0.5);

  sky.comets.push({
    x: fromLeft ? -140 : sky.w + 140,
    y: rand(sky.h * 0.05, sky.h * 0.8),
    vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
    vy: Math.sin(angle) * speed,
    tail: rand(0.5, 0.85),
    width: rand(2.6, 4.6),
    head: rand(13, 22),
    life: 0,
    max: (sky.w + 320) / speed
  });
}

/* --- Mouse parallax ------------------------------------------------------ */

function easeParallax() {
  state.parallax.x += (state.pointer.x - state.parallax.x) * 0.055;
  state.parallax.y += (state.pointer.y - state.parallax.y) * 0.055;

  // The solar system drifts the opposite way for a sense of depth.
  dom.system.style.setProperty('--px', `${(-state.parallax.x * 26).toFixed(2)}px`);
  dom.system.style.setProperty('--py', `${(-state.parallax.y * 20).toFixed(2)}px`);
}

function bindParallax() {
  const move = (x, y) => {
    state.pointer.x = x / window.innerWidth - 0.5;
    state.pointer.y = y / window.innerHeight - 0.5;
  };

  window.addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });

  // Devices with a gyroscope get a gentle tilt-driven parallax instead.
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma == null || e.beta == null) return;
    state.pointer.x = clamp(e.gamma / 60, -0.5, 0.5);
    state.pointer.y = clamp((e.beta - 45) / 90, -0.5, 0.5);
  }, { passive: true });
}

/* ==========================================================================
   8. INFORMATION PANEL
   ========================================================================== */

const ALL_BODIES = [SUN, ...PLANETS];
const bodyById = (id) => ALL_BODIES.find((b) => b.id === id);

/** Open the panel for a given body id and highlight it in the system. */
function selectBody(id) {
  const data = bodyById(id);
  if (!data) return;

  state.selected = id;
  renderPanel(data);

  dom.panel.classList.add('is-open');
  dom.panel.setAttribute('aria-hidden', 'false');
  dom.body.classList.add('panel-open');
  dom.panel.classList.toggle('has-rings', Boolean(data.hasRings));

  markSelection(id);
  dismissHint();
}

function renderPanel(data) {
  dom.panelKicker.textContent = data.type;
  dom.panelName.textContent = data.name;
  dom.panelDesc.textContent = data.desc;
  dom.panelFact.textContent = data.fact;

  // Colour the whole panel from the body's own palette.
  dom.panel.style.setProperty('--p-light', data.colors.light);
  dom.panel.style.setProperty('--p-mid', data.colors.mid);
  dom.panel.style.setProperty('--p-dark', data.colors.dark);
  dom.panel.style.setProperty('--p-glow', data.colors.glow);

  // Stat grid.
  dom.panelStats.textContent = '';
  const frag = document.createDocumentFragment();

  Object.entries(data.stats).forEach(([label, [value, note]]) => {
    const cell = document.createElement('div');
    cell.className = 'stat';

    const dt = document.createElement('dt');
    dt.textContent = label;

    const dd = document.createElement('dd');
    dd.textContent = value;

    if (note) {
      const small = document.createElement('small');
      small.textContent = note;
      dd.appendChild(small);
    }

    cell.append(dt, dd);
    frag.appendChild(cell);
  });

  dom.panelStats.appendChild(frag);

  // Re-run the staggered content reveal without restarting the panel slide-in.
  dom.panel.classList.remove('is-revealing');
  void dom.panel.offsetWidth; // force reflow so the animation restarts
  dom.panel.classList.add('is-revealing');
}

function closePanel() {
  dom.panel.classList.remove('is-open');
  dom.panel.setAttribute('aria-hidden', 'true');
  dom.body.classList.remove('panel-open');
  state.selected = null;
  markSelection(null);
}

/** Apply active/hot classes for the selected body. */
function markSelection(id) {
  PLANETS.forEach((p) => {
    nodes.planets[p.id].el.classList.toggle('is-active', p.id === id);
    nodes.orbits[p.id].classList.toggle('is-hot', p.id === id);
  });
  dom.sun.classList.toggle('is-active', id === 'sun');
}

/** Step through the planets from the panel footer / arrow keys. */
function stepBody(dir) {
  const list = ALL_BODIES;
  const current = list.findIndex((b) => b.id === state.selected);
  const next = (current + dir + list.length) % list.length;
  selectBody(list[next].id);
}

/* ==========================================================================
   9. SEARCH
   ========================================================================== */

let statusTimer = null;

function showStatus(message) {
  dom.status.textContent = message;
  dom.status.classList.add('is-visible');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => dom.status.classList.remove('is-visible'), 2600);
}

/** Find a body by (partial, case-insensitive) name. */
function findBody(query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    ALL_BODIES.find((b) => b.name.toLowerCase() === q) ||
    ALL_BODIES.find((b) => b.name.toLowerCase().startsWith(q)) ||
    ALL_BODIES.find((b) => b.name.toLowerCase().includes(q)) ||
    null
  );
}

/** Highlight (but do not open) the best match as the user types. */
function handleSearchInput() {
  const match = findBody(dom.searchInput.value);
  dom.searchForm.classList.remove('is-empty');

  PLANETS.forEach((p) => {
    const isMatch = Boolean(match) && match.id === p.id;
    nodes.planets[p.id].el.classList.toggle('is-found', isMatch);
    nodes.orbits[p.id].classList.toggle('is-hot', isMatch || state.selected === p.id);
  });

  dom.sun.classList.toggle('is-found', Boolean(match) && match.id === 'sun');

  if (match) showStatus(`${match.name} located — press Enter for details`);
}

/** Enter opens the matching body's panel. */
function handleSearchSubmit(event) {
  event.preventDefault();
  const match = findBody(dom.searchInput.value);

  if (!match) {
    dom.searchForm.classList.remove('is-empty');
    void dom.searchForm.offsetWidth;
    dom.searchForm.classList.add('is-empty');
    showStatus('No such world in this system');
    return;
  }

  selectBody(match.id);
  dom.searchInput.blur();
}

function clearSearchHighlights() {
  PLANETS.forEach((p) => nodes.planets[p.id].el.classList.remove('is-found'));
  dom.sun.classList.remove('is-found');
}

/* ==========================================================================
   10. CONTROLS
   ========================================================================== */

function setPaused(paused) {
  state.paused = paused;
  dom.body.classList.toggle('is-paused', paused);
  dom.btnPlay.classList.toggle('is-on', paused);
  dom.btnPlay.setAttribute('aria-pressed', String(paused));
  dom.btnPlay.dataset.tip = paused ? 'Resume orbits' : 'Pause orbits';
  dom.btnPlayText.textContent = paused ? 'Resume' : 'Pause';
}

function setOrbitsVisible(visible) {
  state.orbitsVisible = visible;
  dom.body.classList.toggle('orbits-off', !visible);
  dom.btnOrbits.classList.toggle('is-on', visible);
  dom.btnOrbits.setAttribute('aria-pressed', String(visible));
}

function setFx(enabled) {
  state.fxEnabled = enabled;
  dom.body.classList.toggle('fx-off', !enabled);
  dom.btnFx.classList.toggle('is-on', enabled);
  dom.btnFx.setAttribute('aria-pressed', String(enabled));
}

function setMusic(on) {
  state.musicOn = on;
  dom.btnMusic.classList.toggle('is-on', on);
  dom.btnMusic.setAttribute('aria-pressed', String(on));
  dom.btnMusic.dataset.tip = on ? 'Mute ambient music' : 'Play ambient music';
  if (on) audio.start(); else audio.stop();
}

function setSpeed(value) {
  state.speed = value;
  dom.speed.value = value;
  dom.speedValue.textContent = `${Number(value).toFixed(1)}×`;
}

/** Return the simulation to its opening state. */
function resetSimulation() {
  PLANETS.forEach((p) => { state.angles[p.id] = p.startAngle; });
  state.beltAngles = state.beltAngles.map(() => Math.random() * TAU);
  state.moonAngle = 0;

  setPaused(false);
  setOrbitsVisible(true);
  setFx(true);
  setSpeed(1);

  closePanel();
  clearSearchHighlights();
  dom.searchInput.value = '';
  dom.searchForm.classList.remove('is-empty');

  sky.shooters.length = 0;
  sky.comets.length = 0;
  seedStars();

  showStatus('Simulation reset');
}

function dismissHint() {
  dom.hint.classList.add('is-gone');
}

function bindControls() {
  dom.btnPlay.addEventListener('click', () => setPaused(!state.paused));
  dom.btnOrbits.addEventListener('click', () => setOrbitsVisible(!state.orbitsVisible));
  dom.btnFx.addEventListener('click', () => setFx(!state.fxEnabled));
  dom.btnMusic.addEventListener('click', () => setMusic(!state.musicOn));
  dom.btnReset.addEventListener('click', resetSimulation);

  dom.speed.addEventListener('input', (e) => setSpeed(parseFloat(e.target.value)));

  dom.sun.addEventListener('click', () => selectBody('sun'));

  dom.panelClose.addEventListener('click', closePanel);
  dom.panelPrev.addEventListener('click', () => stepBody(-1));
  dom.panelNext.addEventListener('click', () => stepBody(1));

  dom.searchForm.addEventListener('submit', handleSearchSubmit);
  dom.searchInput.addEventListener('input', handleSearchInput);
  dom.searchInput.addEventListener('search', () => {
    if (!dom.searchInput.value) clearSearchHighlights();
  });

  // Collapsible dock on small screens.
  dom.dockToggle.addEventListener('click', () => {
    const open = dom.dock.classList.toggle('is-open');
    dom.dockToggle.setAttribute('aria-expanded', String(open));
  });

  window.addEventListener('resize', debounce(layout, 140));
  window.addEventListener('orientationchange', () => setTimeout(layout, 250));

  // Pause the audio when the tab is hidden so it never plays in the background.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.musicOn) audio.suspend();
    else if (!document.hidden && state.musicOn) audio.resume();
  });
}

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/* ==========================================================================
   11. AMBIENT MUSIC ENGINE
   A generated soundtrack — a slowly filtered drone plus sparse pentatonic
   chimes. No audio files, so nothing to download and nothing to license.
   ========================================================================== */

const audio = (() => {
  let ctx = null;
  let master = null;
  let voices = [];
  let chimeTimer = null;
  let delay = null;

  // A minor pentatonic scale, spread over three octaves.
  const SCALE = [220, 261.63, 293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 880];

  function build() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();

    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // A long feedback delay gives the chimes a cathedral-sized space.
    delay = ctx.createDelay(4);
    delay.delayTime.value = 0.62;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.42;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;

    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);

    // --- Drone pad: three detuned voices under a slowly sweeping filter ---
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    filter.Q.value = 3.5;
    filter.connect(master);

    // LFO that opens and closes the filter, creating a slow breathing swell.
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.045;
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    voices.push(lfo);

    [55, 82.41, 110, 164.81].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (i - 1.5) * 7;
      gain.gain.value = 0.09 / (i + 1);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      voices.push(osc);
    });

    return true;
  }

  /** One soft bell tone with a long decay. */
  function chime() {
    if (!ctx || ctx.state !== 'running') return;

    const freq = SCALE[Math.floor(Math.random() * SCALE.length)];
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    osc.connect(gain);
    gain.connect(master);
    gain.connect(delay);

    osc.start(now);
    osc.stop(now + 3.6);
  }

  function scheduleChimes() {
    clearTimeout(chimeTimer);
    chimeTimer = setTimeout(() => {
      chime();
      scheduleChimes();
    }, rand(2200, 6000));
  }

  return {
    start() {
      if (!ctx && !build()) {
        showStatus('Audio is unavailable in this browser');
        return;
      }
      ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 2.4);
      scheduleChimes();
      showStatus('Ambient soundtrack engaged');
    },

    stop() {
      if (!ctx) return;
      clearTimeout(chimeTimer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
    },

    suspend() { if (ctx) ctx.suspend(); },
    resume() { if (ctx) ctx.resume(); }
  };
})();

/* ==========================================================================
   12. KEYBOARD SHORTCUTS & BOOT
   ========================================================================== */

function bindKeyboard() {
  window.addEventListener('keydown', (e) => {
    const typing = e.target === dom.searchInput;

    if (e.key === 'Escape') {
      if (typing) { dom.searchInput.blur(); return; }
      closePanel();
      return;
    }

    if (typing) return;

    if (e.key === ' ') {
      e.preventDefault();
      setPaused(!state.paused);
    } else if (e.key === 'ArrowRight' && state.selected) {
      stepBody(1);
    } else if (e.key === 'ArrowLeft' && state.selected) {
      stepBody(-1);
    } else if (e.key === 'o' || e.key === 'O') {
      setOrbitsVisible(!state.orbitsVisible);
    } else if (e.key === '/') {
      e.preventDefault();
      dom.searchInput.focus();
    }
  });
}

function init() {
  cacheDom();
  buildSystem();
  initSky();
  layout();
  bindControls();
  bindKeyboard();
  bindParallax();

  setPaused(false);
  setOrbitsVisible(true);
  setFx(true);
  setSpeed(1);
  dom.dock.classList.add('is-open');
  dom.dockToggle.setAttribute('aria-expanded', 'true');

  // Fade the on-screen hint away once the visitor starts exploring.
  ['pointerdown', 'keydown'].forEach((evt) =>
    window.addEventListener(evt, dismissHint, { once: true })
  );
  setTimeout(dismissHint, 14000);

  lastFrame = performance.now();
  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', init);
