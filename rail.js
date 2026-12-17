/* ============================================================
   Album Textile — Portant interactif
   Adaptation en JavaScript natif (sans React, Tailwind ni build)
   du composant « ClothingRailHero » de 21st.dev, pour garder la
   maquette en fichiers plats. Les pièces sont dessinées en SVG :
   t-shirt et chemise (dessins d'origine), robes, veste de costume
   et smoking (dessins ajoutés pour Album Textile).
   En production : remplacer les dessins par les photos détourées
   des vrais articles (face, dos, profil) sur le même gabarit 200 × 310.
   ============================================================ */

const VB_W = 200, VB_H = 310, ASPECT = VB_W / VB_H;
const HOOK_TOP = 4, RAIL_R = 4.6, REST = -70, PERSPECTIVE = 1100, GAP = 0.035;
const MAX_H = 400, MIN_WIDE_H = 200, CAROUSEL_H = 340;
const LABELS = { front: 'Face', back: 'Dos', close: 'Fermer', show: 'Afficher' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- Dessins des pièces ---------------- */
const CREW = 'M80,34 C88,45 112,45 120,34';
const TEE = {
  front: {
    body: `${CREW} C132,36 146,40 156,45 C160,48 163,52 164,57 C158,72 152,88 152,102 L153,236 C128,241 72,241 47,236 L48,102 C48,88 42,72 36,57 C37,52 40,48 44,45 C54,40 68,36 80,34 Z`,
    sleeves: ['M44,45 C38,47 33,50 31,55 C24,64 17,76 13,92 C18,100 24,106 30,110 C35,106 42,102 48,102 C47,84 45,62 44,45 Z', 'M156,45 C162,47 167,50 169,55 C176,64 183,76 187,92 C182,100 176,106 170,110 C165,106 158,102 152,102 C153,84 155,62 156,45 Z'],
    under: 'M80,34 C90,30 110,30 120,34 C112,45 88,45 80,34 Z',
    ribs: ['M80,34 C88,45 112,45 120,34 L124,36 C114,50 86,50 76,36 Z'],
    panels: [],
    seams: ['M80,34 C68,36 54,40 44,45', 'M120,34 C132,36 146,40 156,45', 'M48,102 C47,84 45,62 44,45', 'M152,102 C153,84 155,62 156,45'],
    stitches: ['M14,93 C19,101 25,106 30,109', 'M186,93 C181,101 175,106 170,109', 'M50,229 C74,233 126,233 150,229'],
    folds: ['M40,56 C58,76 76,94 90,120', 'M160,56 C142,76 124,94 110,120', 'M70,126 C66,164 72,204 66,234', 'M131,128 C135,164 129,204 134,234', 'M100,112 C98,160 103,204 100,236', 'M31,62 C27,74 23,84 21,96', 'M169,62 C173,74 177,84 179,96', 'M78,50 C88,58 112,58 122,50'],
  },
  back: {
    body: 'M80,34 C90,31 110,31 120,34 C132,36 146,40 156,45 C160,48 163,52 164,57 C158,72 152,88 152,102 L153,236 C128,241 72,241 47,236 L48,102 C48,88 42,72 36,57 C37,52 40,48 44,45 C54,40 68,36 80,34 Z',
    sleeves: ['M44,45 C38,47 33,50 31,55 C24,64 17,76 13,92 C18,100 24,106 30,110 C35,106 42,102 48,102 C47,84 45,62 44,45 Z', 'M156,45 C162,47 167,50 169,55 C176,64 183,76 187,92 C182,100 176,106 170,110 C165,106 158,102 152,102 C153,84 155,62 156,45 Z'],
    ribs: ['M80,34 C90,31 110,31 120,34 L121,38 C110,35 90,35 79,38 Z'],
    panels: [],
    seams: ['M80,34 C68,36 54,40 44,45', 'M120,34 C132,36 146,40 156,45'],
    stitches: ['M14,93 C19,101 25,106 30,109', 'M186,93 C181,101 175,106 170,109', 'M50,229 C74,233 126,233 150,229'],
    folds: ['M40,56 C60,74 80,88 96,104', 'M160,56 C140,74 120,88 104,104', 'M72,120 C68,164 74,204 68,234', 'M128,122 C132,164 126,204 132,234', 'M100,60 C98,150 102,200 100,236', 'M31,62 C27,74 23,84 21,96', 'M169,62 C173,74 177,84 179,96'],
  },
};

const SHIRT = {
  front: {
    body: 'M80,34 C88,40 112,40 120,34 L160,47 C164,53 165,60 165,70 L163,232 C150,244 124,242 100,238 C76,242 50,244 37,232 L35,70 C35,60 36,53 40,47 Z',
    sleeves: ['M40,47 C30,53 26,63 25,78 L21,204 L45,206 L47,98 C46,80 44,63 40,47 Z', 'M160,47 C170,53 174,63 175,78 L179,204 L155,206 L153,98 C154,80 156,63 160,47 Z'],
    under: 'M80,34 C90,29 110,29 120,34 L120,39 C110,34 90,34 80,39 Z',
    ribs: [],
    panels: [{ d: 'M21,204 L45,206 L45,218 C37,220 28,220 21,217 Z', t: -0.05 }, { d: 'M179,204 L155,206 L155,218 C163,220 172,220 179,217 Z', t: -0.05 }, { d: 'M96,46 L104,46 L104,238 L96,238 Z', t: -0.03 }, { d: 'M55,84 L87,84 L87,118 L71,124 L55,118 Z', t: 0.02 }, { d: 'M113,84 L145,84 L145,118 L129,124 L113,118 Z', t: 0.02 }, { d: 'M54,81 L88,81 L88,92 L71,96 L54,92 Z', t: -0.06 }, { d: 'M112,81 L146,81 L146,92 L129,96 L112,92 Z', t: -0.06 }, { d: 'M100,48 L80,34 C78,42 74,52 69,62 L90,64 Z', t: 0.04 }, { d: 'M100,48 L120,34 C122,42 126,52 131,62 L110,64 Z', t: 0.04 }],
    seams: ['M96,64 L96,238', 'M104,64 L104,238', 'M47,98 C46,80 44,63 40,47', 'M153,98 C154,80 156,63 160,47'],
    stitches: ['M57,116 L71,121 L85,116', 'M115,116 L129,121 L143,116', 'M39,230 C54,239 76,238 100,234 C124,238 146,239 161,230'],
    folds: ['M66,128 C62,170 68,200 62,234', 'M134,128 C138,170 132,200 138,234', 'M31,90 C29,130 31,170 28,200', 'M169,90 C171,130 169,170 172,200'],
    buttons: [[100, 72], [100, 102], [100, 132], [100, 162], [100, 192], [100, 222], [71, 92], [129, 92]],
  },
  back: {
    body: 'M80,34 C90,30 110,30 120,34 L160,47 C164,53 165,60 165,70 L163,232 C150,244 124,242 100,238 C76,242 50,244 37,232 L35,70 C35,60 36,53 40,47 Z',
    sleeves: ['M40,47 C30,53 26,63 25,78 L21,204 L45,206 L47,98 C46,80 44,63 40,47 Z', 'M160,47 C170,53 174,63 175,78 L179,204 L155,206 L153,98 C154,80 156,63 160,47 Z'],
    ribs: [],
    panels: [{ d: 'M21,204 L45,206 L45,218 C37,220 28,220 21,217 Z', t: -0.05 }, { d: 'M179,204 L155,206 L155,218 C163,220 172,220 179,217 Z', t: -0.05 }, { d: 'M80,34 C90,30 110,30 120,34 L122,41 C110,36 90,36 78,41 Z', t: 0.03 }, { d: 'M40,47 L80,34 C90,30 110,30 120,34 L160,47 C162,56 163,62 164,68 C130,74 70,74 36,68 C37,62 38,56 40,47 Z', t: 0.025 }],
    seams: ['M36,68 C70,74 130,74 164,68', 'M97,72 L97,238', 'M103,72 L103,238'],
    stitches: ['M39,230 C54,239 76,238 100,234 C124,238 146,239 161,230'],
    folds: ['M70,90 C66,150 72,200 66,234', 'M130,90 C134,150 128,200 134,234', 'M31,90 C29,130 31,170 28,200', 'M169,90 C171,130 169,170 172,200'],
  },
};

/* Chemise en lin à manches courtes (dérivée de la chemise) */
const SHORT = ['M40,47 C30,53 26,63 24,78 L20,110 C28,114 38,115 46,112 L47,98 C46,80 44,63 40,47 Z', 'M160,47 C170,53 174,63 176,78 L180,110 C172,114 162,115 154,112 L153,98 C154,80 156,63 160,47 Z'];
const SHIRT_SHORT = {
  front: { ...SHIRT.front, sleeves: SHORT, stitches: [...SHIRT.front.stitches, 'M21,106 C29,110 38,111 46,108', 'M179,106 C171,110 162,111 154,108'], folds: SHIRT.front.folds.slice(0, 2).concat(['M30,84 C28,94 27,100 25,106', 'M170,84 C172,94 173,100 175,106']) },
  back: { ...SHIRT.back, sleeves: SHORT, folds: SHIRT.back.folds.slice(0, 2) },
};

/* Veste de costume (revers crantés) et smoking (col châle satiné) */
const JK_SLEEVES = ['M38,48 C28,54 24,64 23,80 L19,218 C26,222 37,222 44,219 L46,100 C45,82 42,64 38,48 Z', 'M162,48 C172,54 176,64 177,80 L181,218 C174,222 163,222 156,219 L154,100 C155,82 158,64 162,48 Z'];
function blazerArt(tux) {
  const lapelL = tux ? 'M84,38 L74,42 C66,72 72,112 99,150 Z' : 'M84,38 L74,42 C70,56 67,71 64,86 L73,89 L67,94 C76,116 88,134 99,150 Z';
  const lapelR = tux ? 'M116,38 L126,42 C134,72 128,112 101,150 Z' : 'M116,38 L126,42 C130,56 133,71 136,86 L127,89 L133,94 C124,116 112,134 101,150 Z';
  const edgeL = tux ? 'M74,42 C66,72 72,112 99,150' : 'M74,42 C70,56 67,71 64,86 L73,89 L67,94 C76,116 88,134 99,150';
  const edgeR = tux ? 'M126,42 C134,72 128,112 101,150' : 'M126,42 C130,56 133,71 136,86 L127,89 L133,94 C124,116 112,134 101,150';
  const tie = tux
    ? ['M86,44 L98,48.5 L98,53.5 L86,58 Z', 'M114,44 L102,48.5 L102,53.5 L114,58 Z', 'M97.5,47.5 L102.5,47.5 L102.5,54.5 L97.5,54.5 Z']
    : ['M96,53 L104,53 L107,128 L100,137 L93,128 Z', 'M96.5,45 L103.5,45 L104.5,53 L95.5,53 Z'];
  const pockets = tux
    ? [{ d: 'M48,180 L86,180 L86,183.5 L48,183.5 Z', t: 0.14 }, { d: 'M114,180 L152,180 L152,183.5 L114,183.5 Z', t: 0.14 }]
    : [{ d: 'M46,178 L86,178 L86,187 L46,187 Z', t: -0.05 }, { d: 'M114,178 L154,178 L154,187 L114,187 Z', t: -0.05 }, { d: 'M116,98 L142,95 L142,101 L116,104 Z', t: -0.06 }];
  return {
    front: {
      body: 'M80,34 C88,40 112,40 120,34 L162,48 C166,54 167,61 167,72 L166,224 C166,231 150,235 122,234 C112,234 105,232 100,226 C95,232 88,234 78,234 C50,235 34,231 34,224 L33,72 C33,61 34,54 38,48 Z',
      sleeves: JK_SLEEVES,
      under: 'M80,34 C90,30 110,30 120,34 L122,40 C110,35 90,35 78,40 Z',
      ribs: [],
      inserts: [
        { d: 'M84,38 C90,42 110,42 116,38 L101,150 L99,150 Z', fill: '#F3F1EC' },
        { d: 'M86,37 C92,41 108,41 114,37 L108,52 L100,45 L92,52 Z', fill: '#FBFAF7' },
        ...tie.map((d) => ({ d, fill: 'trim' })),
      ],
      panels: [{ d: lapelL, t: tux ? 0.12 : 0.05 }, { d: lapelR, t: tux ? 0.12 : 0.05 }, { d: 'M100,150 L104,150 L104,229 L100,226 Z', t: -0.08 }, ...pockets],
      seams: [edgeL, edgeR, 'M92,52 L100,45 L108,52', 'M46,100 C45,82 42,64 38,48', 'M154,100 C155,82 158,64 162,48', 'M100,150 L100,226', ...(tux ? ['M95.5,60 L97,146', 'M104.5,60 L103,146'] : ['M46,187 L86,187', 'M114,187 L154,187'])],
      stitches: ['M22,208 L44,210', 'M178,208 L156,210'],
      folds: ['M70,100 C66,130 72,160 68,176', 'M132,108 C134,140 130,160 132,176', 'M30,92 C28,140 30,180 27,214', 'M170,92 C172,140 170,180 173,214', 'M68,192 C66,206 70,216 66,230', 'M132,192 C134,206 130,216 134,230'],
      buttons: tux ? [[102, 160]] : [[102, 160], [102, 194]],
      tonal: true,
    },
    back: {
      body: 'M80,34 C90,30 110,30 120,34 L162,48 C166,54 167,61 167,72 L166,230 L34,230 L33,72 C33,61 34,54 38,48 Z',
      sleeves: JK_SLEEVES,
      ribs: [],
      panels: [{ d: 'M80,34 C90,30 110,30 120,34 L124,44 C110,39 90,39 76,44 Z', t: tux ? 0.12 : -0.05 }, { d: 'M100,194 L103,194 L103,230 L100,230 Z', t: -0.07 }],
      seams: ['M100,42 L100,230', 'M46,100 C45,82 42,64 38,48', 'M154,100 C155,82 158,64 162,48'],
      stitches: [],
      folds: ['M70,90 C66,150 72,196 68,228', 'M130,90 C134,150 128,196 132,228', 'M30,92 C28,140 30,180 27,214', 'M170,92 C172,140 170,180 173,214'],
    },
  };
}

/* Robe à fines bretelles, encolure V (midi ou longue) */
function dressArt(hem, L) {
  const R = 200 - L;
  const sides = `C148,190 ${R - 8},${hem - 50} ${R},${hem} C${R - 30},${hem + 6} ${L + 30},${hem + 6} ${L},${hem} C${L + 8},${hem - 50} 52,190 64,146`;
  const top = 'M64,40 L70,40 L72,80';
  const rest = `L130,40 L136,40 L134,82 C140,90 146,96 148,100 C146,118 140,134 136,146 ${sides} C60,134 54,118 52,100 C54,96 60,90 66,82 Z`;
  const waist = { d: 'M64,140 C88,145 112,145 136,140 L136,148 C112,153 88,153 64,148 Z', t: -0.07 };
  const skirt = [`M84,156 C80,196 ${L + 34},${hem - 44} ${L + 24},${hem - 2}`, `M116,156 C120,196 ${R - 34},${hem - 44} ${R - 24},${hem - 2}`, `M100,154 C99,196 101,${hem - 44} 100,${hem}`, `M72,160 C66,196 ${L + 14},${hem - 40} ${L + 8},${hem - 6}`, `M128,160 C134,196 ${R - 14},${hem - 40} ${R - 8},${hem - 6}`];
  const hemStitch = `M${L + 4},${hem - 5} C${L + 40},${hem + 1} ${R - 40},${hem + 1} ${R - 4},${hem - 5}`;
  return {
    front: {
      body: `${top} C82,86 92,94 100,104 C108,94 118,86 128,80 ${rest}`,
      sleeves: [],
      under: 'M72,80 C84,85 92,86 100,86 C108,86 116,85 128,80 C118,86 108,94 100,104 C92,94 82,86 72,80 Z',
      ribs: [],
      panels: [waist],
      seams: ['M80,100 C82,116 84,128 84,140', 'M120,100 C118,116 116,128 116,140', 'M64,148 C88,153 112,153 136,148'],
      stitches: [hemStitch],
      folds: [...skirt, 'M92,110 C93,120 93,130 91,138', 'M60,104 C62,114 64,124 66,136', 'M140,104 C138,114 136,124 134,136'],
    },
    back: {
      body: `${top} C84,85 92,86 100,86 C108,86 116,85 128,80 ${rest}`,
      sleeves: [],
      ribs: [],
      panels: [waist],
      seams: ['M100,86 L100,148', 'M64,148 C88,153 112,153 136,148'],
      stitches: [hemStitch],
      folds: [...skirt, 'M60,104 C62,114 64,124 66,136', 'M140,104 C138,114 136,124 134,136'],
    },
  };
}

const ART = { tee: TEE, shirt: SHIRT, shirtShort: SHIRT_SHORT, blazer: blazerArt(false), tuxedo: blazerArt(true), dress: dressArt(238, 46), gown: dressArt(294, 28) };
const SIDE = {
  tee: { hem: 240, long: false, width: 0.23 },
  shirt: { hem: 244, long: true, width: 0.25 },
  shirtShort: { hem: 244, long: false, width: 0.25 },
  blazer: { hem: 234, long: true, width: 0.27 },
  tuxedo: { hem: 234, long: true, width: 0.27 },
  dress: { hem: 240, dress: true, width: 0.24 },
  gown: { hem: 296, dress: true, width: 0.28 },
};

function sideShapes(kind) {
  const side = SIDE[kind];
  const hem = side.hem;
  if (side.dress) {
    const mid = Math.round((146 + hem) / 2);
    return {
      body: `M91,42 C89,70 87,110 89,146 C84,${mid} 76,${hem - 30} 72,${hem} C90,${hem + 5} 110,${hem + 5} 128,${hem} C124,${hem - 30} 116,${mid} 111,146 C113,110 111,70 109,42 Z`,
      sleeve: 'M95,33 C97,31 103,31 105,33 L106,50 L94,50 Z',
      cuff: 146,
    };
  }
  const cuff = side.long ? hem - 24 : 104;
  const body = `M86,60 C85,96 88,132 85,168 C83,196 84,${hem - 18} 85,${hem} C92,${hem + 5} 109,${hem + 5} 116,${hem} C117,${hem - 18} 118,196 116,168 C113,132 116,96 114,60 Z`;
  const sleeve = `M84,56 C84,47 90,43 100,43 C110,43 116,47 116,56 C117,${Math.round(cuff * 0.62)} 119,${cuff - 14} 119,${cuff - 2} C119,${cuff + 4} 116,${cuff + 7} 111,${cuff + 7} C100,${cuff + 8} 90,${cuff + 6} 83,${cuff + 2} C80,${cuff - 1} 80,${cuff - 6} 81,${cuff - 10} C83,${cuff - 24} 83,70 84,56 Z`;
  return { body, sleeve, cuff };
}

const artFor = (kind, side) => ART[kind][side];
const silhouettePaths = (art) => [art.body, ...art.sleeves];

const maskCache = new Map();
function silhouetteMask(kind, side) {
  const key = `${kind}:${side}`;
  if (maskCache.has(key)) return maskCache.get(key);
  const paths = silhouettePaths(artFor(kind, side)).map((d) => `<path d='${d}'/>`).join('');
  const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${VB_W} ${VB_H}' preserveAspectRatio='xMidYMin meet'>${paths}</svg>`)}")`;
  maskCache.set(key, url);
  return url;
}

function mix(color, amount) {
  if (amount === 0) return color;
  const keep = Math.round((1 - Math.min(1, Math.abs(amount))) * 1000) / 10;
  return `color-mix(in oklab, ${color} ${keep}%, ${amount > 0 ? 'white' : 'black'})`;
}

function lambert(angle) {
  const r = (angle * Math.PI) / 180;
  const diffuse = Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91);
  return 0.66 + 0.34 * diffuse;
}

function footprint(h, angle, sideW = 0.4) {
  const e = clamp(1 - angle / REST, 0, 1);
  const ease = e * e * (3 - 2 * e);
  return h * ASPECT * (sideW + (0.94 - sideW) * ease);
}

/* ---------------- Gabarits SVG ---------------- */
const SVG_OPEN = `<svg aria-hidden="true" viewBox="0 0 ${VB_W} ${VB_H}" preserveAspectRatio="xMidYMin meet" class="rail-svg">`;
const RECT = `width="${VB_W}" height="${VB_H}"`;

function defsSVG(uid, kinds) {
  const stops = (arr) => arr.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('');
  const clips = kinds.map((k) => ['front', 'back'].map((s) => `<clipPath id="${uid}-clip-${k}-${s}">${silhouettePaths(artFor(k, s)).map((d) => `<path d="${d}"/>`).join('')}</clipPath>`).join('')).join('');
  const side = kinds.map((k) => { const sh = sideShapes(k); return `<clipPath id="${uid}-sb-${k}"><path d="${sh.body}"/></clipPath><clipPath id="${uid}-ss-${k}"><path d="${sh.sleeve}"/></clipPath>`; }).join('');
  return `<svg aria-hidden="true" width="0" height="0" class="rail-defs" focusable="false"><defs>${clips}${side}
    <linearGradient id="${uid}-volume" x1="0" x2="1" y1="0" y2="0">${stops([[0, 'black', 0.34], [0.16, 'black', 0.1], [0.42, 'white', 0.07], [0.58, 'white', 0.04], [0.84, 'black', 0.12], [1, 'black', 0.38]])}</linearGradient>
    <linearGradient id="${uid}-drape" x1="0" x2="0" y1="0" y2="1">${stops([[0, 'white', 0.16], [0.22, 'white', 0], [0.75, 'black', 0.04], [1, 'black', 0.2]])}</linearGradient>
    <linearGradient id="${uid}-sidevol" gradientUnits="userSpaceOnUse" x1="80" x2="120" y1="0" y2="0">${stops([[0, 'white', 0.14], [0.28, 'white', 0.04], [0.7, 'black', 0.08], [0.95, 'black', 0.3], [1, 'black', 0.18]])}</linearGradient>
    <filter id="${uid}-cloth" x="-12%" y="-4%" width="124%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="0.016 0.028" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>
    <linearGradient id="${uid}-wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:color-mix(in oklab, sienna 55%, white)"/><stop offset="0.45" style="stop-color:color-mix(in oklab, sienna 80%, black)"/><stop offset="1" style="stop-color:color-mix(in oklab, sienna 45%, black)"/></linearGradient>
    <linearGradient id="${uid}-woodgrain" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1="0" x2="11" y1="0" y2="0.6">${stops([[0, 'black', 0], [0.45, 'black', 0.16], [0.6, 'white', 0.08], [1, 'black', 0]])}</linearGradient>
    <linearGradient id="${uid}-chrome" gradientUnits="userSpaceOnUse" x1="98.5" x2="101.7" y1="0" y2="0"><stop offset="0" style="stop-color:color-mix(in oklab, white 45%, gray)"/><stop offset="0.35" stop-color="white"/><stop offset="0.78" style="stop-color:color-mix(in oklab, gray 65%, black)"/><stop offset="1" style="stop-color:color-mix(in oklab, gray 75%, white)"/></linearGradient>
    <pattern id="${uid}-rib" width="2.6" height="8" patternUnits="userSpaceOnUse"><rect width="1.1" height="8" fill="black" fill-opacity="0.2"/><rect x="1.3" width="0.7" height="8" fill="white" fill-opacity="0.08"/></pattern>
    <filter id="${uid}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.55"/></feComponentTransfer></filter>
    <filter id="${uid}-soft" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="2.4"/></filter>
  </defs></svg>`;
}

const HOOK = 'M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2';
const HOOK_HI = 'M99.5,30 L99.5,-0.2 C99.5,-2.4 101,-3.2 102.4,-2.6';
const BAR = 'M38,57 Q70,38 100,36 Q130,38 162,57';
const BAR_HI = 'M40,54.5 Q71,35.5 100,33.5 Q129,35.5 160,54.5';

const hookSVG = (uid) => `<path d="${HOOK}" fill="none" stroke="black" stroke-opacity="0.28" stroke-width="3.4" stroke-linecap="round" transform="translate(0.9 1.1)"/>
  <path d="${HOOK}" fill="none" stroke="url(#${uid}-chrome)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="${HOOK_HI}" fill="none" stroke="white" stroke-opacity="0.6" stroke-width="0.6" stroke-linecap="round"/>
  <ellipse cx="105.9" cy="0.6" rx="1.9" ry="0.9" fill="black" fill-opacity="0.4"/>
  <rect x="96" y="27" width="8" height="9" rx="2" fill="url(#${uid}-chrome)"/>
  <rect x="97.2" y="28.2" width="2" height="6.6" rx="1" fill="white" fill-opacity="0.5"/>`;

function hangerSVG(uid, side, kind, material) {
  const art = artFor(kind, side);
  const bar = material === 'wood' ? `url(#${uid}-wood)` : 'currentColor';
  let s = SVG_OPEN.replace('class="rail-svg"', `class="rail-svg${material === 'matte' ? ' matte' : ''}"`);
  if (art.under) s += `<path d="${art.under}" style="fill:var(--garment-under)"/>`;
  if (material !== 'none') {
    s += `<path d="${BAR}" fill="none" stroke="black" stroke-opacity="0.25" stroke-width="9.5" stroke-linecap="round" transform="translate(0.6 1.6)"/>`
      + `<path d="${BAR}" fill="none" stroke="${bar}" stroke-width="8.5" stroke-linecap="round"/>`
      + (material === 'wood' ? `<path d="${BAR}" fill="none" stroke="url(#${uid}-woodgrain)" stroke-width="8.5" stroke-linecap="round"/>` : '')
      + `<path d="${BAR_HI}" fill="none" stroke="white" stroke-opacity="${material === 'wood' ? 0.3 : 0.14}" stroke-width="1.1" stroke-linecap="round"/>`
      + hookSVG(uid);
  }
  return s + '</svg>';
}

function sideHangerSVG(uid, material) {
  if (material === 'none') return '';
  const bar = material === 'wood' ? `url(#${uid}-wood)` : 'currentColor';
  return SVG_OPEN.replace('class="rail-svg"', `class="rail-svg${material === 'matte' ? ' matte' : ''}"`)
    + `<path d="M97.8,35 L102.2,35 L104.5,50 L95.5,50 Z" fill="${bar}"/><path d="M98.6,36 L100,36 L100,49 L97.3,49 Z" fill="white" fill-opacity="0.22"/>${hookSVG(uid)}</svg>`;
}

function fabricSVG(uid, kind, side, color, trim) {
  const art = artFor(kind, side);
  const overlays = `<rect ${RECT} fill="url(#${uid}-volume)"/><rect ${RECT} fill="url(#${uid}-drape)"/><rect ${RECT} filter="url(#${uid}-grain)" opacity="0.16" style="mix-blend-mode:multiply"/>`;
  let s = SVG_OPEN;
  s += `<path d="${art.body}" style="fill:${color}"/>`;
  s += art.sleeves.map((d) => `<path d="${d}" style="fill:${color}"/>`).join('');
  s += `<g clip-path="url(#${uid}-clip-${kind}-${side})">`;
  s += (art.inserts || []).map((p) => `<path d="${p.d}" style="fill:${p.fill === 'trim' ? trim : p.fill}"/>`).join('');
  s += art.panels.map((p) => `<path d="${p.d}" style="fill:${mix(color, p.t)}"/>`).join('');
  s += art.ribs.map((d) => `<path d="${d}" style="fill:${trim}"/><path d="${d}" fill="url(#${uid}-rib)"/>`).join('');
  s += `<g filter="url(#${uid}-soft)" fill="none" stroke-linecap="round">`
    + art.folds.map((d) => `<path d="${d}" stroke="black" stroke-opacity="0.22" stroke-width="4"/>`).join('')
    + art.folds.map((d) => `<path d="${d}" stroke="white" stroke-opacity="0.1" stroke-width="2" transform="translate(2.2 0)"/>`).join('')
    + art.sleeves.map((d) => `<path d="${d}" stroke="black" stroke-opacity="0.2" stroke-width="3"/>`).join('')
    + '</g>';
  s += overlays + '</g>';
  s += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'
    + art.seams.map((d) => `<path d="${d}" stroke="black" stroke-opacity="0.22" stroke-width="0.8"/>`).join('')
    + art.stitches.map((d) => `<path d="${d}" style="stroke:${mix(color, 0.35)}" stroke-opacity="0.5" stroke-width="0.6" stroke-dasharray="1.6 1.4"/>`).join('')
    + '</g>';
  const r = art.tonal ? 3.2 : 2.6;
  s += (art.buttons || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${art.tonal ? mix(color, -0.32) : mix(trim, -0.15)}"/><circle cx="${x - 0.6}" cy="${y - 0.7}" r="0.9" fill="white" fill-opacity="0.45"/>`).join('');
  return s + '</svg>';
}

function sideArtSVG(uid, kind, color, trim) {
  const { body, sleeve, cuff } = sideShapes(kind);
  const S = SIDE[kind];
  const hem = S.hem;
  const soft = `url(#${uid}-soft)`;
  const overlays = `<rect ${RECT} fill="url(#${uid}-sidevol)"/><rect ${RECT} fill="url(#${uid}-drape)"/><rect ${RECT} filter="url(#${uid}-grain)" opacity="0.16" style="mix-blend-mode:multiply"/>`;
  const line = (d, op, w, color2 = 'black') => `<path d="${d}" stroke="${color2}" stroke-opacity="${op}" stroke-width="${w}"/>`;
  let s = SVG_OPEN + `<g filter="url(#${uid}-cloth)">`;
  s += `<path d="${body}" style="fill:${color}"/>`;
  if (S.dress) {
    s += `<g clip-path="url(#${uid}-sb-${kind})"><g filter="${soft}" fill="none" stroke-linecap="round">`
      + line(`M95,150 C91,${Math.round(hem * 0.72)} 85,${hem - 22} 80,${hem - 2}`, 0.24, 2.6)
      + line(`M97,150 C93,${Math.round(hem * 0.72)} 87,${hem - 22} 82,${hem - 2}`, 0.14, 1.2, 'white')
      + line(`M106,150 C110,${Math.round(hem * 0.72)} 116,${hem - 22} 120,${hem - 2}`, 0.17, 2.2)
      + line(`M100,156 C99,${Math.round(hem * 0.72)} 101,${hem - 22} 100,${hem}`, 0.1, 2)
      + line('M90,60 C89,100 90,130 91,144', 0.2, 1.4, 'white')
      + line('M88,146 C96,151 104,151 112,146', 0.3, 3)
      + line(`M76,${hem + 1} C90,${hem + 6} 110,${hem + 6} 124,${hem + 1}`, 0.32, 6)
      + `</g>${overlays}</g>`;
    s += `<path d="${sleeve}" style="fill:${mix(color, -0.1)}"/></g>`;
    s += `<path d="M78,${hem - 3} C92,${hem + 1} 108,${hem + 1} 122,${hem - 3}" fill="none" style="stroke:${mix(color, 0.35)}" stroke-opacity="0.4" stroke-width="0.6" stroke-dasharray="1.6 1.4"/>`;
    return s + '</svg>';
  }
  s += `<g clip-path="url(#${uid}-sb-${kind})"><g filter="${soft}" fill="none" stroke-linecap="round">`
    + line(`M90,${cuff + 10} C87,150 92,190 88,${hem - 4}`, 0.24, 2.6)
    + line(`M92,${cuff + 10} C89,150 94,190 90,${hem - 4}`, 0.14, 1.2, 'white')
    + line(`M106,${cuff + 6} C109,140 104,186 108,${hem - 2}`, 0.17, 2.2)
    + line(`M107.6,${cuff + 6} C110.6,140 105.6,186 109.6,${hem - 2}`, 0.1, 1, 'white')
    + line(`M99,${cuff + 30} C97,170 101,205 98,${hem - 2}`, 0.1, 2)
    + line(`M112,${cuff + 40} C113,170 111,200 113,${hem - 10}`, 0.12, 1.6)
    + line(`M84,${cuff + 50} C86,160 85,200 86,${hem - 6}`, 0.2, 1.4, 'white')
    + line(`M80,${cuff + 6} C90,${cuff + 12} 110,${cuff + 12} 120,${cuff + 7}`, 0.4, 6)
    + line(`M84,${hem + 1} C92,${hem + 6} 108,${hem + 6} 116,${hem + 1}`, 0.32, 6)
    + `</g>${overlays}</g>`;
  s += `<path d="${sleeve}" style="fill:${color}"/>`;
  s += `<g clip-path="url(#${uid}-ss-${kind})"><g filter="${soft}" fill="none" stroke-linecap="round">`
    + line(`M91,62 C88,78 90,${cuff - 14} 91,${cuff}`, 0.16, 2.6)
    + line(`M92.6,62 C89.6,78 91.6,${cuff - 14} 92.6,${cuff}`, 0.12, 1.1, 'white')
    + line(`M109,58 C112,76 110,${cuff - 14} 109,${cuff}`, 0.2, 2.6)
    + line(`M86,72 C94,80 104,86 115,${cuff - 10}`, 0.1, 2.4)
    + line('M84,53 C92,49 108,49 116,53', 0.24, 3.6)
    + line(`M81,${cuff - 2} C92,${cuff + 4} 108,${cuff + 5} 119,${cuff + 2}`, 0.34, 3.2)
    + line(`M85,60 C84,80 85,${cuff - 20} 85,${cuff - 4}`, 0.22, 1.4, 'white')
    + '<ellipse cx="94" cy="47.5" rx="6" ry="2.4" fill="white" fill-opacity="0.22" stroke="none"/>'
    + `</g>${overlays}</g>`;
  const stitch = (d) => `<path d="${d}" fill="none" style="stroke:${mix(color, 0.35)}" stroke-opacity="0.45" stroke-width="0.6" stroke-dasharray="1.6 1.4"/>`;
  s += stitch(`M82,${cuff + 1} C92,${cuff + 6} 108,${cuff + 7} 118,${cuff + 4}`) + stitch(`M86,${hem - 3} C92,${hem + 1} 109,${hem + 1} 115,${hem - 3}`);
  s += '</g>';
  const neck = artFor(kind, 'front').tonal ? mix(color, -0.25) : trim;
  s += `<ellipse cx="100" cy="46" rx="10" ry="3.2" style="fill:${neck}"/><ellipse cx="100" cy="46" rx="10" ry="3.2" fill="url(#${uid}-rib)"/><ellipse cx="100" cy="46" rx="10" ry="3.2" fill="none" stroke="black" stroke-opacity="0.2" stroke-width="0.6"/>`;
  return s + '</svg>';
}

/* ---------------- Rendu figé (fluidité sur iPhone) ----------------
   Safari, donc tous les iPhone, recalcule les filtres SVG (grain, plis flous, ondulation du tissu)
   à chaque image dès qu'un vêtement bouge. Chaque tissu est dessiné une seule fois dans un
   <canvas> : l'animation ne déplace plus que des images toutes prêtes. */
const BAKE_DPR = Math.min(2, window.devicePixelRatio || 1);
const FABRIC_PAD = [0.06, 0.03], SHADOW_PAD = [0.18, 0.1];
const svgBody = (markup) => markup.slice(SVG_OPEN.length, -'</svg>'.length);
const defsBody = (markup) => markup.slice(markup.indexOf('<defs>') + 6, markup.lastIndexOf('</defs>'));
const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0));

function shadowArt(kind, h) {
  const sd = (Math.max(3, h * 0.022) * VB_H) / h;
  return `<filter id="b" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="${(sd * 1.4).toFixed(2)} ${sd.toFixed(2)}"/></filter>`
    + `<g filter="url(#b)">${silhouettePaths(artFor(kind, 'front')).map((p) => `<path d="${p}"/>`).join('')}</g>`;
}

function bakeCanvas(body, defs, pad, boxW, boxH, scale) {
  const px = VB_W * pad[0], py = VB_H * pad[1];
  const w = Math.max(1, Math.round(boxW * (1 + 2 * pad[0]) * scale));
  const h = Math.max(1, Math.round(boxH * (1 + 2 * pad[1]) * scale));
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-px} ${-py} ${VB_W + 2 * px} ${VB_H + 2 * py}" preserveAspectRatio="none">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.className = 'rail-bake';
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `left:${-pad[0] * 100}%;top:${-pad[1] * 100}%;width:${(1 + 2 * pad[0]) * 100}%;height:${(1 + 2 * pad[1]) * 100}%`;
      try { c.getContext('2d').drawImage(img, 0, 0, w, h); resolve(c); } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}

function faceHTML(uid, item, side, hanger, withShade) {
  const kind = item.kind, color = item.color, trim = item.trim;
  return `<span class="rail-face${side === 'back' ? ' is-back' : ''}" data-face="${side}" style="--garment-color:${color};--garment-under:${mix(color, -0.42)}">
    ${hangerSVG(uid, side, kind, hanger)}
    <span class="rail-drape"${side === 'front' ? ' data-drape' : ''}>
      ${fabricSVG(uid, kind, side, color, trim)}
      ${withShade ? `<span class="rail-shade"${side === 'front' ? ' data-shade' : ''} data-mask="${kind}:${side}"></span>` : ''}
    </span>
  </span>`;
}

function applyMasks(root) {
  root.querySelectorAll('[data-mask]').forEach((el) => {
    const [kind, side] = el.dataset.mask.split(':');
    const m = `${silhouetteMask(kind, side)} top center / contain no-repeat`;
    el.style.webkitMask = m; el.style.mask = m;
  });
}

let UID = 0;

/* ============================================================
   Montage du portant
   items : [{ id, name, description, kind, color, trim, tag, details, href, price }]
   ============================================================ */
export function mountRail(host, { items, hanger = 'wood', caption = '', labels = LABELS, ctaLabel = "Voir l'article" } = {}) {
  const uid = `rail${++UID}`;
  const count = items.length;
  items = items.map((it) => ({ ...it, kind: ART[it.kind] ? it.kind : 'tee', color: it.color || '#8A8279', trim: it.trim || mix(it.color || '#8A8279', -0.12) }));
  const kinds = [...new Set(items.map((it) => it.kind))];
  const sideWidths = items.map((it) => SIDE[it.kind].width);
  const bottom = Math.max(...items.map((it) => SIDE[it.kind].hem + 8)) / VB_H;

  const defs = defsSVG(uid, kinds);
  host.classList.add('garment-rail');
  host.innerHTML = `${defs}
    <div class="rail-stage" data-stage role="group" aria-label="Portant de vêtements">
      <div class="rail-bar" aria-hidden="true">
        <div class="rail-bar-shadow"></div><div class="rail-bar-metal"></div><div class="rail-bar-brush"></div>
        <div class="rail-bracket" style="left:6px"><span></span><span></span></div>
        <div class="rail-bracket" style="right:6px"><span></span><span></span></div>
      </div>
      ${items.map((item, i) => `
        <button type="button" class="rail-item" data-garment="${i}" tabindex="${i === 0 ? 0 : -1}" aria-label="${esc(item.name)}" aria-describedby="${uid}-caption" aria-pressed="false">
          <span class="rail-swing" style="transform-origin:50% ${(HOOK_TOP / VB_H) * 100}%">
            <span class="rail-shadow-wrap" aria-hidden="true"><span class="rail-shadow" data-mask="${item.kind}:front"></span></span>
            <span class="rail-side" data-face="side">${sideHangerSVG(uid, hanger)}${sideArtSVG(uid, item.kind, item.color, item.trim)}</span>
            <span class="rail-turn" style="transform:perspective(${PERSPECTIVE}px) rotateY(${REST}deg);opacity:0">
              ${faceHTML(uid, item, 'front', hanger, true)}${faceHTML(uid, item, 'back', hanger, true)}
            </span>
            ${item.tag ? `<span class="rail-tag" aria-hidden="true"><span class="rail-tag-string"></span><span class="rail-tag-label"><i></i>${esc(item.tag)}</span></span>` : ''}
          </span>
        </button>`).join('')}
    </div>
    <div class="rail-dots" role="group" aria-label="${labels.show}" hidden>${items.map((it, i) => `<button type="button" aria-label="${labels.show} ${esc(it.name)}" data-dot="${i}"></button>`).join('')}</div>
    <div class="rail-caption" id="${uid}-caption" aria-live="polite"><p class="rail-cap-name"></p><p class="rail-cap-desc"></p></div>`;
  applyMasks(host);

  const stage = host.querySelector('[data-stage]');
  const bar = host.querySelector('.rail-bar');
  const slots = [...host.querySelectorAll('.rail-item')];
  const swings = slots.map((s) => s.querySelector('.rail-swing'));
  const turns = slots.map((s) => s.querySelector('.rail-turn'));
  const sides = slots.map((s) => s.querySelector('.rail-side'));
  const drapes = slots.map((s) => s.querySelector('[data-drape]'));
  const shades = slots.map((s) => s.querySelector('[data-shade]'));
  const shadows = slots.map((s) => s.querySelector('.rail-shadow'));
  const shadowWraps = slots.map((s) => s.querySelector('.rail-shadow-wrap'));
  const tags = slots.map((s) => s.querySelector('.rail-tag'));
  const dots = [...host.querySelectorAll('[data-dot]')];
  const capName = host.querySelector('.rail-cap-name');
  const capDesc = host.querySelector('.rail-cap-desc');

  /* ---- rendu figé des tissus et des ombres (voir bakeCanvas) ---- */
  const defsInner = defsBody(defs);
  const bakeJobs = [];
  slots.forEach((slot, i) => {
    const it = items[i];
    slot.querySelectorAll('.rail-turn > .rail-face').forEach((face) => {
      const side = face.dataset.face;
      bakeJobs.push({ i, el: face.querySelector('.rail-drape > svg'), body: () => svgBody(fabricSVG(uid, it.kind, side, it.color, it.trim)) });
    });
    bakeJobs.push({ i, el: sides[i].lastElementChild, body: () => svgBody(sideArtSVG(uid, it.kind, it.color, it.trim)) });
    bakeJobs.push({ i, shadow: true, body: (h) => shadowArt(it.kind, h) });
  });
  const shadowBaked = [];
  let bakedH = 0, bakeTimer = 0, bakeDone = null;
  async function bake(h) {
    bakedH = h;
    const centre = size.carousel ? (active ?? carouselIndex) : null;
    const order = centre === null ? bakeJobs : [...bakeJobs].sort((a, b) => Math.abs(a.i - centre) - Math.abs(b.i - centre));
    for (const job of order) {
      if (bakedH !== h) return;
      const c = await bakeCanvas(job.body(h), job.shadow ? '' : defsInner, job.shadow ? SHADOW_PAD : FABRIC_PAD, h * ASPECT, h, job.shadow ? 0.5 : BAKE_DPR);
      if (c && bakedH === h) {
        if (job.shadow) {
          const sh = shadows[job.i];
          sh.replaceChildren(c);
          sh.style.background = 'none'; sh.style.webkitMask = 'none'; sh.style.mask = 'none';
          shadowWraps[job.i].style.filter = 'none';
          shadowBaked[job.i] = true;
        } else if (job.el?.isConnected) {
          job.el.replaceWith(c);
          job.el = c;
        }
      }
      await nextTask();
    }
  }
  function scheduleBake() {
    const h = size.h;
    if (!size.width || !h || (bakedH && Math.abs(h - bakedH) / bakedH < 0.12)) return;
    if (!bakeDone) { bakeDone = bake(h); return; }
    clearTimeout(bakeTimer);
    bakeTimer = setTimeout(() => bake(size.h), 300);
  }

  const sim = { x: [], vx: [], tx: [], turn: [], vturn: [], tturn: [], swing: [], vswing: [], tag: [], vtag: [], drag: -1, grab: 0, free: 0, last: 0, raf: 0 };
  let size = { width: 0, h: 300, carousel: false };
  let active = null, focusIndex = 0, openIndex = null, carouselIndex = 0, lifted = null, pendingOpen = -1, brushed = false;
  let pointer = { id: -1, index: -1, x: 0, y: 0, t: 0, moved: false, kind: '', swipe: 0, lastX: 0, lastT: 0, v: 0 };
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = media.matches;
  media.addEventListener?.('change', () => { reduced = media.matches; relayout(); });

  /* ---- mise en page ---- */
  function targets(h, width, carousel, front) {
    const feet = items.map((_, i) => footprint(h, i === front ? 0 : REST, sideWidths[i]) + h * GAP);
    if (carousel) {
      const centre = front ?? 0;
      const xs = feet.map(() => 0);
      xs[centre] = width / 2;
      for (let i = centre + 1; i < feet.length; i++) xs[i] = xs[i - 1] + (feet[i - 1] + feet[i]) / 2;
      for (let i = centre - 1; i >= 0; i--) xs[i] = xs[i + 1] - (feet[i + 1] + feet[i]) / 2;
      return xs;
    }
    const total = feet.reduce((sum, f) => sum + f, 0);
    let cursor = (width - total) / 2;
    return feet.map((f) => { const x = cursor + f / 2; cursor += f; return x; });
  }

  function layoutSlots() {
    const h = size.h, boxW = h * ASPECT;
    const railY = Math.round(h * 0.07) + 10;
    const railR = Math.max(3, Math.round((RAIL_R / VB_H) * h * 10) / 10);
    stage.style.height = `${Math.round(railY + h * bottom + h * 0.05 + 12)}px`;
    bar.style.top = `${railY - railR}px`; bar.style.height = `${railR * 2}px`;
    bar.querySelector('.rail-bar-shadow').style.top = `${railR * 2 + 1}px`;
    slots.forEach((slot, i) => {
      slot.style.top = `${railY - (HOOK_TOP / VB_H) * h}px`;
      slot.style.width = `${boxW}px`; slot.style.height = `${h}px`;
      if (!shadowBaked[i]) shadowWraps[i].style.filter = `blur(${Math.max(3, h * 0.022).toFixed(1)}px)`;
      if (tags[i]) tags[i].style.top = `${(32 / VB_H) * h}px`;
    });
    host.dataset.mode = size.carousel ? 'carousel' : 'rail';
    host.querySelector('.rail-dots').hidden = !(size.carousel && count > 1);
  }

  function syncActive() {
    slots.forEach((slot, i) => {
      const on = active === i;
      slot.toggleAttribute('data-front', on);
      slot.setAttribute('aria-pressed', on ? 'true' : 'false');
      slot.tabIndex = i === (active ?? focusIndex) ? 0 : -1;
      slot.style.zIndex = on ? 30 : 10 + i;
    });
    const ci = size.carousel ? (active ?? carouselIndex) : null;
    dots.forEach((d, i) => { const on = ci === i; d.classList.toggle('on', on); d.setAttribute('aria-current', on ? 'true' : 'false'); });
    const cur = active === null ? null : items[active];
    const name = cur ? `${cur.name}${cur.tag ? ` · ${cur.tag}` : ''}` : caption;
    if (capName.textContent !== name) {
      capName.textContent = name;
      capName.classList.remove('fade'); void capName.offsetWidth; capName.classList.add('fade');
    }
    capDesc.textContent = cur?.description || '';
    host.dataset.active = active ?? '';
  }

  function relayout() {
    if (!size.width) return;
    const front = size.carousel ? (active ?? carouselIndex) : active;
    const xs = targets(size.h, size.width, size.carousel, front);
    const fresh = sim.x.length !== count;
    for (let i = 0; i < count; i++) {
      sim.tx[i] = xs[i] + (size.carousel ? pointer.swipe : 0);
      sim.tturn[i] = i === front ? 0 : REST;
      if (fresh || reduced) {
        sim.x[i] = sim.tx[i]; sim.vx[i] = 0;
        sim.turn[i] = sim.tturn[i]; sim.vturn[i] = 0;
        sim.swing[i] = sim.swing[i] ?? 0; sim.vswing[i] = sim.vswing[i] ?? 0; sim.tag[i] = 0; sim.vtag[i] = 0;
      }
    }
    if (fresh) { sim.x.length = count; for (let i = 0; i < count; i++) paint(i); }
    kick();
  }

  function measure(width) {
    const sideW = sideWidths.reduce((sum, w) => sum + w, 0) / Math.max(1, sideWidths.length);
    const restK = footprint(1, REST, sideW) + GAP;
    const activeK = footprint(1, 0, sideW) + GAP;
    const fit = (width - 24) / (count * restK + (activeK - restK));
    const carousel = fit < MIN_WIDE_H;
    const h = Math.round(carousel ? Math.min(CAROUSEL_H, Math.max(220, width * 0.86)) : Math.min(MAX_H, fit));
    if (Math.abs(size.width - width) < 0.5 && size.carousel === carousel && Math.abs(size.h - h) < 0.5) return;
    size = { width, h, carousel };
    layoutSlots(); syncActive(); relayout(); scheduleBake();
    if (!brushed && !reduced && width) {
      brushed = true;
      const brush = () => items.forEach((_, i) => setTimeout(() => impulse(i, 46 - i * 2.5), 120 + i * 55));
      (bakeDone || Promise.resolve()).then(brush);
    }
  }

  /* ---- simulation (ressorts, balancement, collisions) ---- */
  function paint(i) {
    const h = size.h, w = h * ASPECT;
    const slot = slots[i]; if (!slot) return;
    const angle = sim.turn[i] ?? REST;
    const swing = sim.swing[i] ?? 0;
    slot.style.transform = `translate3d(${((sim.x[i] ?? 0) - w / 2).toFixed(2)}px,0,0)`;
    swings[i].style.transform = `rotate(${swing.toFixed(3)}deg)`;
    const e = clamp(1 - angle / REST, 0, 1);
    turns[i].style.transform = `perspective(${PERSPECTIVE}px) rotateY(${angle.toFixed(2)}deg)`;
    turns[i].style.opacity = clamp((e - 0.44) / 0.12, 0, 1).toFixed(3);
    sides[i].style.opacity = clamp((0.56 - e) / 0.12, 0, 1).toFixed(3);
    sides[i].style.transform = `perspective(${PERSPECTIVE}px) rotateY(${(Math.min(1, e * 2) * -84).toFixed(2)}deg)`;
    drapes[i]?.style.setProperty('--drape', `${clamp(-(sim.vswing[i] ?? 0) * 0.018, -5, 5).toFixed(3)}deg`);
    shades[i]?.style.setProperty('--shade', (1 - lambert(angle)).toFixed(3));
    shadows[i].style.transform = `translate3d(${(w * 0.05).toFixed(1)}px, ${(h * 0.035).toFixed(1)}px, 0) scaleX(${Math.max(0.12, Math.abs(Math.cos((angle * Math.PI) / 180))).toFixed(3)})`;
    if (tags[i]) tags[i].style.transform = `rotate(${(-12 + (sim.tag[i] ?? 0)).toFixed(2)}deg)`;
  }

  function step(now) {
    const s = sim, n = count;
    const dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60;
    s.last = now;
    const { h, width, carousel } = size;
    let busy = false;
    const sub = 2, sdt = dt / sub;
    for (let k = 0; k < sub; k++) {
      for (let i = 0; i < n; i++) {
        const before = s.vx[i] ?? 0;
        if (i !== s.drag) {
          const restoring = now > s.free;
          const stiff = restoring ? 130 : 0;
          const damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2;
          const ax = -stiff * ((s.x[i] ?? 0) - (s.tx[i] ?? 0)) - damp * before;
          s.vx[i] = before + ax * sdt;
          s.x[i] = (s.x[i] ?? 0) + s.vx[i] * sdt;
        }
        const accel = ((s.vx[i] ?? 0) - before) / sdt;
        const ta = -150 * ((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) - 2 * Math.sqrt(150) * 0.78 * (s.vturn[i] ?? 0);
        s.vturn[i] = (s.vturn[i] ?? 0) + ta * sdt;
        s.turn[i] = (s.turn[i] ?? 0) + s.vturn[i] * sdt;
        const sa = -24 * (s.swing[i] ?? 0) - 2.1 * (s.vswing[i] ?? 0) - clamp(accel, -6000, 6000) * 0.0045;
        s.vswing[i] = (s.vswing[i] ?? 0) + sa * sdt;
        s.swing[i] = clamp((s.swing[i] ?? 0) + s.vswing[i] * sdt, -12, 12);
        const tagA = -46 * ((s.tag[i] ?? 0) - s.swing[i] * 0.6) - 3.4 * (s.vtag[i] ?? 0) - s.vswing[i] * 0.9;
        s.vtag[i] = (s.vtag[i] ?? 0) + tagA * sdt;
        s.tag[i] = clamp((s.tag[i] ?? 0) + s.vtag[i] * sdt, -30, 30);
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < n - 1; i++) {
          const a = s.x[i] ?? 0, b = s.x[i + 1] ?? 0;
          const minGap = (footprint(h, s.turn[i] ?? REST, sideWidths[i]) + footprint(h, s.turn[i + 1] ?? REST, sideWidths[i + 1])) / 2 + h * 0.012;
          const overlap = minGap - (b - a);
          if (overlap <= 0) continue;
          if (i === s.drag) s.x[i + 1] = b + overlap;
          else if (i + 1 === s.drag) s.x[i] = a - overlap;
          else { s.x[i] = a - overlap / 2; s.x[i + 1] = b + overlap / 2; }
          const va = s.vx[i] ?? 0, vb = s.vx[i + 1] ?? 0;
          if (va > vb) {
            const shared = (va + vb) / 2;
            if (i !== s.drag) s.vx[i] = shared;
            if (i + 1 !== s.drag) s.vx[i + 1] = shared;
          }
        }
      }
      if (!carousel && n > 0) {
        const edge = h * 0.06;
        const first = edge + footprint(h, s.turn[0] ?? REST, sideWidths[0]) / 2;
        const last = width - edge - footprint(h, s.turn[n - 1] ?? REST, sideWidths[n - 1]) / 2;
        if ((s.x[0] ?? 0) < first) { s.x[0] = first; s.vx[0] = Math.abs(s.vx[0] ?? 0) * 0.3; }
        if ((s.x[n - 1] ?? 0) > last) { s.x[n - 1] = last; s.vx[n - 1] = -Math.abs(s.vx[n - 1] ?? 0) * 0.3; }
      }
    }
    for (let i = 0; i < n; i++) {
      paint(i);
      if (Math.abs(s.vx[i] ?? 0) > 0.4 || (now > s.free && Math.abs((s.x[i] ?? 0) - (s.tx[i] ?? 0)) > 0.25) || Math.abs((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) > 0.05 || Math.abs(s.vturn[i] ?? 0) > 0.05 || Math.abs(s.swing[i] ?? 0) > 0.02 || Math.abs(s.vswing[i] ?? 0) > 0.05 || Math.abs(s.tag[i] ?? 0) > 0.05 || Math.abs(s.vtag[i] ?? 0) > 0.08) busy = true;
    }
    if (s.drag >= 0 || now < s.free) busy = true;
    if (busy) s.raf = requestAnimationFrame(step);
    else {
      s.raf = 0; s.last = 0;
      for (let i = 0; i < n; i++) { if (now > s.free) s.x[i] = s.tx[i] ?? 0; s.swing[i] = 0; s.vswing[i] = 0; s.tag[i] = 0; s.vtag[i] = 0; paint(i); }
    }
  }

  function kick() {
    if (reduced) {
      for (let i = 0; i < count; i++) { sim.x[i] = sim.tx[i] ?? 0; sim.turn[i] = sim.tturn[i] ?? REST; sim.vx[i] = 0; sim.vturn[i] = 0; sim.swing[i] = 0; sim.vswing[i] = 0; paint(i); }
      return;
    }
    if (!sim.raf) { sim.last = 0; sim.raf = requestAnimationFrame(step); }
  }

  function impulse(i, amount) {
    if (reduced || i < 0 || i >= count) return;
    sim.vswing[i] = (sim.vswing[i] ?? 0) + amount;
    kick();
  }

  function choose(index) {
    if (active === index) return;
    if (index !== null) { impulse(index - 1, -30); impulse(index + 1, 30); }
    if (active !== null) { impulse(active - 1, 14); impulse(active + 1, -14); }
    if (index !== null) carouselIndex = index;
    active = index;
    syncActive(); relayout();
  }

  function nearest(clientX, clientY) {
    const box = stage.getBoundingClientRect();
    const x = clientX - box.left, y = clientY - box.top;
    if (y < 0 || y > size.h + 46) return null;
    let best = null, distance = Infinity;
    for (let i = 0; i < count; i++) {
      const half = footprint(size.h, sim.turn[i] ?? REST, sideWidths[i]) / 2 + 4;
      const d = Math.abs(x - (sim.x[i] ?? 0));
      if (d < half && d < distance) { best = i; distance = d; }
    }
    return best;
  }

  /* ---- interactions ---- */
  stage.addEventListener('pointermove', (event) => {
    const p = pointer, s = sim;
    if (p.id === event.pointerId) {
      const dx = event.clientX - p.x;
      const now = performance.now();
      if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y)) {
        p.moved = true;
        stage.setPointerCapture(event.pointerId);
        if (!size.carousel && p.index >= 0) {
          s.drag = p.index;
          s.grab = (event.clientX - stage.getBoundingClientRect().left) - (s.x[p.index] ?? 0);
        }
      }
      if (p.moved) {
        const v = (event.clientX - p.lastX) / Math.max(1, now - p.lastT);
        p.v = p.v * 0.6 + v * 0.4;
        p.lastX = event.clientX; p.lastT = now;
        if (s.drag >= 0) {
          s.vx[s.drag] = p.v * 1000;
          s.x[s.drag] = event.clientX - stage.getBoundingClientRect().left - s.grab;
          s.free = now + 900;
          kick();
        } else if (size.carousel) {
          p.swipe = dx;
          const xs = targets(size.h, size.width, true, active ?? carouselIndex);
          for (let i = 0; i < count; i++) s.tx[i] = xs[i] + dx;
          kick();
        }
      }
      return;
    }
    if (event.pointerType !== 'mouse' || size.carousel || openIndex !== null) return;
    const hit = nearest(event.clientX, event.clientY);
    if (active !== null && hit !== active) {
      const box = stage.getBoundingClientRect();
      const keep = Math.abs(event.clientX - box.left - (s.x[active] ?? 0)) < footprint(size.h, 0) / 2 + 14;
      if (keep && (hit === null || Math.abs(event.clientY - box.top) < size.h + 40)) return;
    }
    if (hit !== null) choose(hit);
  });

  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const hit = nearest(event.clientX, event.clientY);
    const now = performance.now();
    pendingOpen = -1;
    pointer = { id: event.pointerId, index: hit ?? -1, x: event.clientX, y: event.clientY, t: now, moved: false, kind: event.pointerType, swipe: 0, lastX: event.clientX, lastT: now, v: 0 };
  });

  function finishPointer(event, cancelled) {
    const p = pointer;
    if (p.id !== event.pointerId) return;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    pointer = { ...p, id: -1 };
    if (sim.drag >= 0) { sim.drag = -1; sim.free = performance.now() + 700; kick(); return; }
    if (p.moved && size.carousel) {
      const dx = event.clientX - p.x;
      const current = active ?? carouselIndex;
      const stepBy = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      pointer.swipe = 0;
      const next = clamp(current + stepBy, 0, count - 1);
      if (next === active) relayout(); else choose(next);
      for (let i = 0; i < count; i++) impulse(i, clamp(-p.v * 22, -30, 30));
      return;
    }
    if (cancelled || p.moved || p.index < 0) return;
    const touch = p.kind !== 'mouse';
    if (touch && active !== p.index) choose(p.index);
    else pendingOpen = p.index;
  }
  stage.addEventListener('pointerup', (e) => finishPointer(e, false));
  stage.addEventListener('pointercancel', (e) => finishPointer(e, true));
  stage.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && pointer.id < 0 && !size.carousel && !document.activeElement?.matches('[data-garment]:focus-visible')) choose(null);
  });
  stage.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const from = active ?? focusIndex;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : clamp(from + (event.key === 'ArrowRight' ? 1 : -1), 0, count - 1);
    focusIndex = next;
    choose(next);
    slots[next].focus({ preventScroll: true });
  });
  slots.forEach((slot, i) => {
    slot.addEventListener('focus', () => { focusIndex = i; if (pointer.id < 0) choose(i); });
    slot.addEventListener('click', (event) => { const pending = pendingOpen; pendingOpen = -1; if (event.detail === 0 || pending === i) openDetail(i); });
  });
  dots.forEach((d, i) => d.addEventListener('click', () => choose(i)));

  new ResizeObserver((entries) => { const box = entries[0]; if (box) measure(box.contentRect.width); }).observe(stage);
  measure(stage.clientWidth);
  syncActive();

  /* ---------------- Fiche détaillée (face / dos) ---------------- */
  function openDetail(index) {
    const item = items[index];
    active = index; openIndex = index; syncActive(); relayout();
    const titleId = `${uid}-detail-title`;
    const dlg = document.createElement('div');
    dlg.className = 'rail-dialog';
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', titleId);
    dlg.innerHTML = `
      <div class="rail-dialog-bg" aria-hidden="true"></div>
      <button type="button" class="rail-dialog-close">${labels.close}<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
      <div class="rail-dialog-grid">
        <div class="rail-fig">
          <div class="rail-fig-string" aria-hidden="true" style="top:calc(-40vh + ${(HOOK_TOP / VB_H) * 100}%)"></div>
          <div class="rail-fig-drag"><div class="rail-fig-spin">${faceHTML(uid, item, 'front', hanger, false)}${faceHTML(uid, item, 'back', hanger, false)}</div></div>
        </div>
        <div class="rail-info">
          <p class="rail-count">${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}</p>
          <h3 id="${titleId}">${esc(item.name)}</h3>
          ${item.price ? `<p class="rail-price">${esc(item.price)}</p>` : ''}
          ${item.description ? `<p class="rail-desc">${esc(item.description)}</p>` : ''}
          ${item.details?.length ? `<ul class="rail-details">${item.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          <div class="rail-sides" role="group" aria-label="${labels.front} / ${labels.back}">
            <button type="button" data-side="front" aria-pressed="true">${labels.front}<span></span></button>
            <button type="button" data-side="back" aria-pressed="false">${labels.back}<span></span></button>
          </div>
          <p class="rail-hint">Cliquez et faites glisser la pièce pour la retourner.</p>
          ${item.href ? `<div class="rail-actions"><a class="btn btn-dark" href="${esc(item.href)}">${esc(ctaLabel)}</a></div>` : ''}
        </div>
      </div>`;
    document.body.appendChild(dlg);

    const figure = dlg.querySelector('.rail-fig');
    const spinEl = dlg.querySelector('.rail-fig-spin');
    const drag = dlg.querySelector('.rail-fig-drag');
    const closeBtn = dlg.querySelector('.rail-dialog-close');
    const sideBtns = [...dlg.querySelectorAll('[data-side]')];
    const a = { value: 0, target: 0, velocity: 0, raf: 0, last: 0, dragging: false, startX: 0, startAngle: 0 };
    let side = 'front', closing = false;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.focus({ preventScroll: true });

    const source = () => turns[index]?.getBoundingClientRect() ?? null;
    const setLift = (on) => { lifted = on ? index : null; slots[index].style.visibility = on ? 'hidden' : ''; };

    function spin() {
      const loop = (now) => {
        const dt = a.last ? Math.min(0.034, (now - a.last) / 1000) : 1 / 60;
        a.last = now;
        const accel = -90 * (a.value - a.target) - 2 * Math.sqrt(90) * 0.82 * a.velocity;
        a.velocity += accel * dt; a.value += a.velocity * dt;
        spinEl.style.transform = `rotateY(${a.value.toFixed(2)}deg)`;
        if (Math.abs(a.value - a.target) < 0.05 && Math.abs(a.velocity) < 0.05) { a.value = a.target; spinEl.style.transform = `rotateY(${a.value}deg)`; a.raf = 0; a.last = 0; return; }
        a.raf = requestAnimationFrame(loop);
      };
      if (reduced) { a.value = a.target; spinEl.style.transform = `rotateY(${a.value}deg)`; return; }
      if (!a.raf) a.raf = requestAnimationFrame(loop);
    }
    function turnTo(next) {
      const base = Math.round(a.value / 360) * 360;
      a.target = base + (next === 'back' ? 180 : 0);
      if (Math.abs(a.target - a.value) > 180) a.target -= 360 * Math.sign(a.target - a.value);
      side = next;
      sideBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.side === side ? 'true' : 'false'));
      spin();
    }
    sideBtns.forEach((b) => b.addEventListener('click', () => turnTo(b.dataset.side)));

    drag.addEventListener('pointerdown', (event) => { a.dragging = true; a.startX = event.clientX; a.startAngle = a.value; cancelAnimationFrame(a.raf); a.raf = 0; a.last = 0; drag.setPointerCapture(event.pointerId); });
    drag.addEventListener('pointermove', (event) => { if (!a.dragging) return; a.value = clamp(a.startAngle + (event.clientX - a.startX) * 0.45, a.startAngle - 220, a.startAngle + 220); spinEl.style.transform = `rotateY(${a.value.toFixed(2)}deg)`; });
    drag.addEventListener('pointerup', () => { if (!a.dragging) return; a.dragging = false; const facing = ((a.value % 360) + 360) % 360; turnTo(facing > 90 && facing < 270 ? 'back' : 'front'); });
    drag.addEventListener('pointercancel', () => { a.dragging = false; turnTo(side); });

    // Envol depuis le portant
    let flight = null;
    const from = source();
    if (from && !reduced && from.width > 0) {
      const to = figure.getBoundingClientRect();
      const scale = from.height / to.height;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top - to.top;
      const lift = Math.min(90, Math.abs(dy) * 0.25 + 30);
      setLift(true);
      flight = figure.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(${((scale + 1) / 2) * 1.03}) rotate(${dx > 0 ? -2.5 : 2.5}deg)`, offset: 0.5 },
        { transform: 'none' },
      ], { duration: 680, easing: 'cubic-bezier(.22,.85,.3,1)' });
    }
    requestAnimationFrame(() => dlg.classList.add('shown'));
    const bakeFigure = async () => {
      const h = spinEl.clientHeight;
      if (!h || closing) return;
      for (const face of dlg.querySelectorAll('.rail-fig-spin > .rail-face')) {
        const svg = face.querySelector('.rail-drape > svg');
        if (!svg) continue;
        const c = await bakeCanvas(svgBody(fabricSVG(uid, item.kind, face.dataset.face, item.color, item.trim)), defsInner, FABRIC_PAD, h * ASPECT, h, BAKE_DPR);
        if (c && svg.isConnected) svg.replaceWith(c);
        await nextTask();
      }
    };
    if (flight) flight.finished.then(bakeFigure, () => {}); else bakeFigure();

    function cleanup() {
      flight?.cancel();
      cancelAnimationFrame(a.raf);
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onDocKey);
      dlg.remove();
      setLift(false);
      openIndex = null;
      slots[index].focus({ preventScroll: true });
      impulse(index, (index % 2 ? 1 : -1) * 44);
    }
    function dismiss() {
      if (closing) return;
      closing = true;
      dlg.classList.remove('shown');
      const to = source();
      if (!to || reduced || to.width === 0) { cleanup(); return; }
      const fr = figure.getBoundingClientRect();
      const scale = to.height / fr.height;
      const dx = to.left + to.width / 2 - (fr.left + fr.width / 2);
      const dy = to.top - fr.top;
      const back = figure.animate([
        { transform: 'none' },
        { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 30}px) scale(${(scale + 1) / 2})`, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      ], { duration: 560, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
      back.onfinish = cleanup;
    }
    closeBtn.addEventListener('click', dismiss);
    dlg.querySelector('.rail-dialog-bg').addEventListener('click', dismiss);

    function onDocKey(event) {
      if (dlg.contains(event.target)) return;
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') turnTo(side === 'front' ? 'back' : 'front');
      else if (event.key === 'Tab') { event.preventDefault(); closeBtn.focus(); }
    }
    document.addEventListener('keydown', onDocKey);
    dlg.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); return; }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { turnTo(side === 'front' ? 'back' : 'front'); return; }
      if (event.key !== 'Tab') return;
      const controls = [...dlg.querySelectorAll('button, a[href]')];
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  }

  return { choose, open: openDetail };
}
