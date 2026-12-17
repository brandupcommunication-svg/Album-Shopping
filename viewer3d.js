/* ============================================================
   Album Textile — Visualiseur 3D 360°
   Vêtements seuls, effet « mannequin invisible » (costume, smoking,
   robe longue), rendus avec Three.js. Pas de rotation automatique :
   la pièce tourne quand on clique et fait glisser.
   Chaque coloris met à jour les matières en direct.
   En production : remplacer par un modèle .glb scanné / modélisé
   (CLO3D, Marvelous Designer) ou par une séquence de 36 photos.
   ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (th) => { th = ((th + Math.PI) % TAU + TAU) % TAU - Math.PI; return th; };

/* ---------- Interpolation Catmull-Rom sur une table de nœuds ---------- */
function cr(nodes, v) {
  const n = nodes.length - 1;
  const f = clamp(v, 0, 1) * n;
  const i = Math.min(Math.floor(f), n - 1);
  const t = f - i;
  const p0 = nodes[Math.max(i - 1, 0)], p1 = nodes[i], p2 = nodes[i + 1], p3 = nodes[Math.min(i + 2, n)];
  return p1.map((_, k) => {
    const a = p0[k], b = p1[k], c = p2[k], d = p3[k];
    return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  });
}
function vForY(nodes, y) { // inverse numérique (y croissant)
  let lo = 0, hi = 1;
  for (let k = 0; k < 28; k++) { const m = (lo + hi) / 2; if (cr(nodes, m)[0] < y) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function profAt(nodes, y) { return cr(nodes, vForY(nodes, y)); }

/* ---------- Géométrie paramétrique générique ---------- */
function param(rows, cols, fn, { closed = false } = {}) {
  const pos = [], uv = [], idx = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      fn(j / cols, i / rows, p);
      pos.push(p.x, p.y, p.z);
      uv.push(j / cols, i / rows);
    }
  }
  const w = cols + 1;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = i * w + j, b = a + 1, c = a + w, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closed) { // couture invisible : moyenne des normales des deux bords
    const n = g.attributes.normal;
    for (let i = 0; i <= rows; i++) {
      const a = i * w, b = i * w + cols;
      const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b);
      const l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
    }
  }
  return g;
}

/* Coque autour de l'axe Y. nodes = [y, rx, rz, cz]. θ = 0 face avant (+z). */
function shell(nodes, o = {}) {
  const { rows = 90, cols = 120, offset = 0, gap = null, wave = null, bump = null, vMax = null, start = -Math.PI } = o;
  const closed = !gap;
  return param(rows, cols, (u, v, p) => {
    let th, vv = v;
    if (gap) {
      const y0 = cr(nodes, v)[0];
      const [, rx0] = cr(nodes, v);
      const a = Math.asin(clamp(gap(y0) / rx0, 0, 0.97));
      th = a + u * (TAU - 2 * a);
    } else th = start + u * TAU;
    if (vMax) vv = v * vMax(th);
    const [y, rx, rz, cz] = cr(nodes, vv);
    let k = 1 + (wave ? wave(y, th) : 0) + (bump ? bump(y, th) : 0);
    p.set(Math.sin(th) * (rx + offset) * k, y, Math.cos(th) * (rz + offset) * k + cz);
  }, { closed });
}

/* Tube effilé le long d'une courbe, avec rayon variable et secteur optionnel */
function tube(curve, radius, { seg = 48, rad = 28, arc = null } = {}) {
  const frames = curve.computeFrenetFrames(seg, false);
  const P = new THREE.Vector3();
  return param(seg, rad, (u, v, p) => {
    const i = Math.round(v * seg);
    curve.getPointAt(v, P);
    const r = radius(v);
    const a = arc ? lerp(arc[0], arc[1], u) : u * TAU;
    const N = frames.normals[i], B = frames.binormals[i];
    p.set(P.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x),
          P.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y),
          P.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z));
  }, { closed: !arc });
}

/* ---------- Textures procédurales (tissage) ---------- */
function weave(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  if (kind === 'wool') {
    for (let i = -256; i < 512; i += 3) {
      g.strokeStyle = `rgba(255,255,255,${0.06 + Math.random() * 0.08})`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    }
  }
  const img = g.getImageData(0, 0, 256, 256), d = img.data;
  const amp = kind === 'wool' ? 34 : 10;
  for (let p = 0; p < d.length; p += 4) { const n = (Math.random() - 0.5) * amp; d[p] += n; d[p + 1] += n; d[p + 2] += n; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(kind === 'wool' ? 10 : 4, kind === 'wool' ? 10 : 4);
  return t;
}
let TEX = null;
const tex = () => (TEX ||= { wool: weave('wool'), satin: weave('satin') });

/* Intérieur du vêtement (faces arrière) plus sombre, comme une doublure */
function lined(mat, k = 0.5) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (!gl_FrontFacing) diffuseColor.rgb *= ${k.toFixed(2)};`);
  };
  mat.customProgramCacheKey = () => `lined-${k}`;
  return mat;
}

function mats() {
  const t = tex();
  const cloth = (hex) => lined(new THREE.MeshPhysicalMaterial({
    color: hex, roughness: 0.78, metalness: 0, sheen: 0.6, sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xffffff).multiplyScalar(0.35), bumpMap: t.wool, bumpScale: 0.6, side: THREE.DoubleSide,
  }));
  const satin = (hex) => lined(new THREE.MeshPhysicalMaterial({
    color: hex, roughness: 0.32, metalness: 0.05, sheen: 1, sheenRoughness: 0.3,
    sheenColor: new THREE.Color(0xffffff).multiplyScalar(0.5), clearcoat: 0.15, clearcoatRoughness: 0.4,
    bumpMap: t.satin, bumpScale: 0.2, side: THREE.DoubleSide,
  }), 0.45);
  return {
    cloth, satin,
    skin: new THREE.MeshStandardMaterial({ color: 0xe9e3da, roughness: 0.5, metalness: 0, side: THREE.DoubleSide }),
    shirt: lined(new THREE.MeshPhysicalMaterial({ color: 0xf5f3ef, roughness: 0.85, sheen: 0.4, sheenRoughness: 0.8, sheenColor: 0xffffff, bumpMap: t.wool, bumpScale: 0.25, side: THREE.DoubleSide }), 0.62),
    leather: new THREE.MeshPhysicalMaterial({ color: 0x17120f, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    horn: new THREE.MeshPhysicalMaterial({ color: 0x2a211b, roughness: 0.35, clearcoat: 0.6 }),
    base: new THREE.MeshStandardMaterial({ color: 0xd3cbbf, roughness: 0.62, metalness: 0.0 }),
    baseEdge: new THREE.MeshStandardMaterial({ color: 0x8f877b, roughness: 0.4, metalness: 0.5 }),
    inner: new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 1, metalness: 0, side: THREE.DoubleSide }),
  };
}

function add(group, geo, mat, { shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow; m.receiveShadow = true;
  group.add(m); return m;
}

/* Normale d'une ellipse (pour orienter poches, boutons…) */
const ellAngle = (th, rx, rz) => Math.atan2(Math.sin(th) / rx, Math.cos(th) / rz);

/* ============================================================
   COSTUME / SMOKING (sans mannequin)
   ============================================================ */
function buildSuit(M, style = 'suit') {
  const g = new THREE.Group();
  const P = {}; // matières à recolorer
  P.jacket = M.cloth(0x1f2a44);
  P.trousers = M.cloth(0x1f2a44);
  P.lapel = style === 'tuxedo' ? M.satin(0x0d0d0d) : M.cloth(0x1f2a44);
  P.tie = style === 'tuxedo' ? M.satin(0x0d0d0d) : M.satin(0x6d1f2a);

  // --- Profil de la veste [y, rx, rz, cz]
  const J = [
    [0.80, 0.193, 0.141, -0.006],
    [0.90, 0.187, 0.137, -0.006],
    [1.00, 0.177, 0.127, -0.001],
    [1.08, 0.172, 0.122, 0.003],
    [1.18, 0.183, 0.131, 0.009],
    [1.30, 0.199, 0.141, 0.013],
    [1.40, 0.213, 0.137, 0.008],
    [1.46, 0.214, 0.122, 0.000],
    [1.50, 0.152, 0.100, -0.008],
    [1.535, 0.080, 0.074, -0.012],
  ];
  const BUTTON = style === 'tuxedo' ? 1.04 : 1.07;
  const VW = style === 'tuxedo' ? 0.078 : 0.066; // largeur max de l'ouverture
  const gap = (y) => {
    if (y < BUTTON) {
      const q = clamp((0.93 - y) / 0.13, 0, 1);
      return 0.055 * Math.pow(q, 1.6);
    }
    if (y < 1.42) return VW * Math.pow((y - BUTTON) / (1.42 - BUTTON), 0.95);
    return lerp(VW, 0.05, smooth(1.42, 1.535, y));
  };
  add(g, shell(J, { gap, rows: 110, cols: 140 }), P.jacket);

  // --- Chemise (visible dans le V) + col
  const S = J.filter(n => n[0] >= 1.0).map(n => [n[0], n[1] - 0.008, n[2] - 0.008, n[3]]);
  add(g, shell(S, { rows: 60, cols: 100 }), M.shirt);
  const neckZ = -0.006;
  const collar = shell([[1.515, 0.064, 0.062, neckZ], [1.55, 0.061, 0.059, neckZ], [1.58, 0.058, 0.056, neckZ]], {
    rows: 6, cols: 80, gap: () => 0.012,
  });
  add(g, collar, M.shirt);
  // pointes de col
  [-1, 1].forEach(s => {
    const geo = new THREE.BufferGeometry();
    const zf = 0.062 + neckZ;
    const A = [s * 0.010, 1.578, zf + 0.004], B = [s * 0.060, 1.545, zf - 0.006], C = [s * 0.026, 1.500, zf + 0.012];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(s > 0 ? [...A, ...C, ...B] : [...A, ...B, ...C], 3));
    geo.computeVertexNormals();
    add(g, geo, M.shirt);
  });

  // surface avant de la chemise (pour poser la cravate)
  const shirtFrontZ = (y, x) => {
    const [, rx, rz, cz] = profAt(S, y);
    const sn = clamp(x / rx, -0.99, 0.99);
    return Math.cos(Math.asin(sn)) * rz + cz;
  };

  if (style === 'tuxedo') {
    // nœud papillon
    const zf = 0.062 + neckZ + 0.012;
    [-1, 1].forEach(s => {
      const w = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), P.tie);
      w.scale.set(0.034, 0.02, 0.009); w.position.set(s * 0.03, 1.535, zf); w.rotation.z = s * 0.12;
      w.castShadow = true; g.add(w);
    });
    const k = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), P.tie);
    k.scale.set(0.012, 0.014, 0.01); k.position.set(0, 1.535, zf + 0.004); g.add(k);
    // plastron plissé : fines nervures
    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      const x = i * 0.013;
      const geo = param(40, 2, (u, v, p) => {
        const y = lerp(1.06, 1.49, v); const xx = x + (u - 0.5) * 0.004;
        p.set(xx, y, shirtFrontZ(y, xx) + 0.0015);
      });
      add(g, geo, M.shirt, { shadow: false });
    }
  } else {
    // cravate
    const tieW = (y) => y < 1.13 ? lerp(0.0, 0.072, smooth(1.085, 1.13, y)) : lerp(0.072, 0.034, smooth(1.13, 1.50, y));
    const tieGeo = param(60, 8, (u, v, p) => {
      const y = lerp(1.085, 1.505, v);
      const w = tieW(y);
      const x = (u - 0.5) * w;
      p.set(x, y, shirtFrontZ(y, x) + 0.004 + 0.002 * Math.cos((u - 0.5) * Math.PI));
    });
    add(g, tieGeo, P.tie);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), P.tie);
    knot.scale.set(0.02, 0.024, 0.013);
    knot.position.set(0, 1.522, 0.062 + neckZ + 0.008);
    knot.castShadow = true; g.add(knot);
  }

  // --- Revers (cran pour le costume, châle pour le smoking)
  const lapelW = style === 'tuxedo'
    ? (y) => y < BUTTON ? 0 : lerp(0, 0.066, smooth(BUTTON, 1.26, y)) * (1 - 0.48 * smooth(1.30, 1.53, y))
    : (y) => {
        if (y < BUTTON) return 0;
        if (y < 1.385) return lerp(0.004, 0.084, smooth(BUTTON, 1.37, y));
        if (y < 1.40) return lerp(0.084, 0.036, (y - 1.385) / 0.015);
        return 0.036;
      };
  const lapelTop = 1.53;
  [-1, 1].forEach(s => {
    const geo = param(90, 10, (u0, v, p) => {
      const u = s > 0 ? u0 : 1 - u0;
      const y = lerp(BUTTON, lapelTop, v);
      const [, rx, rz, cz] = profAt(J, y);
      const a = Math.asin(clamp(gap(y) / rx, 0, 0.97));
      const w = lapelW(y);
      const th = s * (a + u * (w / rx));
      const off = 0.003 + 0.006 * (1 - u) * smooth(BUTTON, BUTTON + 0.06, y);
      p.set(Math.sin(th) * (rx + off), y, Math.cos(th) * (rz + off) + cz);
    });
    add(g, geo, P.lapel);
    // tranche du revers (bord roulé)
    const edge = param(90, 2, (u0, v, p) => {
      const u = s > 0 ? u0 : 1 - u0;
      const y = lerp(BUTTON, lapelTop, v);
      const [, rx, rz, cz] = profAt(J, y);
      const a = s * Math.asin(clamp(gap(y) / rx, 0, 0.97));
      const off = u * (0.003 + 0.006 * smooth(BUTTON, BUTTON + 0.06, y));
      p.set(Math.sin(a) * (rx + off), y, Math.cos(a) * (rz + off) + cz);
    });
    add(g, edge, P.lapel, { shadow: false });
  });

  // --- Poches, boutons
  const onSurface = (y, x, dz = 0.004) => {
    const [, rx, rz, cz] = profAt(J, y);
    const th = Math.asin(clamp(x / rx, -0.99, 0.99));
    return { pos: new THREE.Vector3(Math.sin(th) * rx, y, Math.cos(th) * rz + cz + dz), rot: ellAngle(th, rx, rz) };
  };
  if (style !== 'tuxedo') {
    [-1, 1].forEach(s => {
      const { pos, rot } = onSurface(0.965, s * 0.112, 0.003);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.04, 0.006), P.jacket);
      flap.position.copy(pos); flap.rotation.y = rot; flap.castShadow = true; g.add(flap);
    });
    const { pos, rot } = onSurface(1.285, 0.112, 0.002);
    const welt = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.02, 0.005), P.jacket);
    welt.position.copy(pos); welt.rotation.y = rot; welt.rotation.z = 0.05; g.add(welt);
    const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 0.004), M.shirt);
    pocketSquare.position.copy(pos).add(new THREE.Vector3(0, 0.018, -0.002)); pocketSquare.rotation.y = rot; g.add(pocketSquare);
  } else {
    // poches passepoilées satin
    [-1, 1].forEach(s => {
      const { pos, rot } = onSurface(0.975, s * 0.112, 0.002);
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.008, 0.004), P.lapel);
      w.position.copy(pos); w.rotation.y = rot; g.add(w);
    });
  }
  const buttons = style === 'tuxedo' ? [BUTTON] : [BUTTON, 0.965];
  buttons.forEach(y => {
    const [, , rz, cz] = profAt(J, y);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.005, 24), style === 'tuxedo' ? P.lapel : M.horn);
    b.rotation.x = Math.PI / 2; b.position.set(0.002, y, rz + cz + 0.006); g.add(b);
  });

  // --- Manches, poignets (fond de manche sombre, sans main)
  [-1, 1].forEach(s => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.196, 1.445, -0.006),
      new THREE.Vector3(s * 0.224, 1.30, -0.018),
      new THREE.Vector3(s * 0.238, 1.13, -0.026),
      new THREE.Vector3(s * 0.246, 0.98, 0.002),
      new THREE.Vector3(s * 0.248, 0.88, 0.03),
    ]);
    const r = (v) => lerp(0.069, 0.049, smooth(0, 1, v)) - 0.004 * Math.sin(v * Math.PI);
    add(g, tube(curve, r, { seg: 60, rad: 36 }), P.jacket);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.069, 32, 20), P.jacket);
    cap.scale.set(0.9, 0.6, 0.94); cap.position.set(s * 0.194, 1.438, -0.006); cap.castShadow = true; g.add(cap);

    const end = curve.getPoint(1), dir = curve.getTangent(1);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.03, 28, 1, true), M.shirt);
    cuff.position.copy(end).addScaledVector(dir, 0.006);
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(cuff);
    const depth = new THREE.Mesh(new THREE.CircleGeometry(0.045, 28), M.inner);
    depth.position.copy(end).addScaledVector(dir, -0.05);
    depth.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir); g.add(depth);
  });

  // --- Pantalon
  const pelvis = [[0.79, 0.168, 0.124, -0.012], [0.90, 0.177, 0.128, -0.012], [1.0, 0.169, 0.118, -0.005], [1.08, 0.164, 0.114, 0]];
  add(g, shell(pelvis, { rows: 20, cols: 80 }), P.trousers);
  const crotch = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), P.trousers);
  crotch.scale.set(0.15, 0.06, 0.11); crotch.position.set(0, 0.80, -0.012); g.add(crotch);
  [-1, 1].forEach(s => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.088, 0.88, -0.012),
      new THREE.Vector3(s * 0.096, 0.62, 0.0),
      new THREE.Vector3(s * 0.101, 0.40, -0.004),
      new THREE.Vector3(s * 0.105, 0.055, -0.012),
    ]);
    const r = (v) => lerp(0.086, 0.057, smooth(0, 1, v)) + 0.004 * smooth(0.85, 1, v);
    add(g, tube(curve, r, { seg: 60, rad: 36 }), P.trousers);
    if (style === 'tuxedo') { // galon satin
      const stripe = tube(curve, (v) => r(v) + 0.0015, { seg: 60, rad: 4, arc: [s > 0 ? -0.09 : Math.PI - 0.09, s > 0 ? 0.09 : Math.PI + 0.09] });
      add(g, stripe, P.lapel, { shadow: false });
    }
  });

  // --- Encolure : fond intérieur sombre (pas de cou)
  const neckDepth = new THREE.Mesh(new THREE.CircleGeometry(0.062, 40), M.inner);
  neckDepth.rotation.x = -Math.PI / 2; neckDepth.position.set(0, 1.47, neckZ); g.add(neckDepth);

  g.userData.parts = P;
  g.userData.height = 1.62;
  return g;
}

/* ============================================================
   ROBE LONGUE (col V à bretelles ou bustier, sans mannequin)
   ============================================================ */
function buildGown(M, neck = 'v') {
  const g = new THREE.Group();
  const P = { dress: M.satin(0x0e5a49) };

  const bust = (y, th) => {
    const b = 0.085 * Math.exp(-Math.pow((y - 1.245) / 0.055, 2));
    const lobes = Math.exp(-Math.pow((Math.abs(Math.sin(th)) - 0.42) / 0.26, 2)) * Math.max(0, Math.cos(th));
    return b * lobes;
  };
  const T = [
    [0.96, 0.163, 0.124, -0.012],
    [1.05, 0.126, 0.094, -0.002],
    [1.15, 0.136, 0.101, 0.004],
    [1.25, 0.156, 0.117, 0.014],
    [1.32, 0.160, 0.108, 0.010],
    [1.385, 0.172, 0.094, 0.000],
    [1.425, 0.118, 0.074, -0.006],
    [1.46, 0.046, 0.044, -0.006],
  ];
  // (profil du buste conservé pour donner sa forme à la robe, sans le mannequin)
  const bodiceDepth = new THREE.Mesh(new THREE.CircleGeometry(1, 48), M.inner);
  bodiceDepth.scale.set(0.128, 0.094, 1); bodiceDepth.rotation.x = -Math.PI / 2; bodiceDepth.position.set(0, 1.12, 0.004); g.add(bodiceDepth);

  // Robe : jupe évasée + bustier
  const D = [
    [0.03, 0.385, 0.42, -0.07],
    [0.22, 0.335, 0.355, -0.05],
    [0.50, 0.255, 0.265, -0.03],
    [0.78, 0.190, 0.165, -0.016],
    [0.95, 0.170, 0.131, -0.012],
    [1.05, 0.133, 0.101, -0.002],
    [1.15, 0.143, 0.108, 0.004],
    [1.25, 0.163, 0.124, 0.014],
    [1.32, 0.167, 0.115, 0.010],
    [1.385, 0.179, 0.101, 0.000],
  ];
  const yTop = neck === 'bustier'
    ? (th) => { const t = wrap(th); return 1.315 - 0.028 * Math.exp(-Math.pow(t / 0.14, 2)) + 0.018 * Math.exp(-Math.pow((Math.abs(t) - 0.42) / 0.22, 2)) - 0.012 * (1 - Math.cos(t)) / 2; }
    : (th) => {
        const t = Math.abs(wrap(th));
        if (t < 0.55) return lerp(1.215, 1.335, Math.pow(t / 0.55, 0.9));
        if (t < 1.35) return lerp(1.335, 1.268, smooth(0.55, 1.35, t));
        if (t < Math.PI - 0.9) return 1.268;
        return lerp(1.268, 1.19, smooth(Math.PI - 0.9, Math.PI, t));
      };
  const vTop = (th) => vForY(D, yTop(th));
  const folds = (y, th) => {
    const A = 0.075 * smooth(0.95, 0.06, y);
    return A * (0.6 * Math.sin(9 * th + 0.7 * Math.sin(3 * th)) + 0.4 * Math.sin(17 * th + 1.3));
  };
  add(g, shell(D, { rows: 140, cols: 220, offset: 0.002, vMax: vTop, wave: folds, bump: bust }), P.dress);
  // ceinture fine
  const belt = shell([[1.045, 0.135, 0.103, -0.002], [1.075, 0.133, 0.102, -0.001]], { rows: 2, cols: 120, offset: 0.004 });
  add(g, belt, P.dress);

  if (neck !== 'bustier') { // bretelles
    [-1, 1].forEach(s => {
      const fy = yTop(s * 0.55);
      const [, rx, rz, cz] = profAt(D, fy);
      const fth = s * 0.55;
      const front = new THREE.Vector3(Math.sin(fth) * rx, fy, Math.cos(fth) * rz + cz);
      const by = yTop(s * (Math.PI - 0.6));
      const bp = profAt(D, by);
      const bth = s * (Math.PI - 0.6);
      const back = new THREE.Vector3(Math.sin(bth) * bp[1], by, Math.cos(bth) * bp[2] + bp[3]);
      const curve = new THREE.CatmullRomCurve3([
        front,
        new THREE.Vector3(s * 0.112, 1.415, 0.05),
        new THREE.Vector3(s * 0.106, 1.437, -0.006),
        new THREE.Vector3(s * 0.112, 1.405, -0.065),
        back,
      ]);
      add(g, tube(curve, () => 0.0065, { seg: 50, rad: 10 }), P.dress);
    });
  }

  g.userData.parts = P;
  g.userData.height = 1.48;
  return g;
}

/* ---------- Ombre de contact (pas de socle) ---------- */
function stage(M, radius) {
  const g = new THREE.Group();
  // ombre douce au sol
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 10, 64, 64, 64);
  gr.addColorStop(0, 'rgba(40,30,20,0.22)'); gr.addColorStop(1, 'rgba(40,30,20,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 3.2, radius * 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.001; g.add(sh);
  return g;
}

/* ---------- Construction d'un modèle par identifiant ---------- */
function buildModel(kind, M) {
  const root = new THREE.Group();
  let fig;
  if (kind === 'tuxedo') fig = buildSuit(M, 'tuxedo');
  else if (kind === 'suit') fig = buildSuit(M, 'suit');
  else if (kind === 'gown-bustier') fig = buildGown(M, 'bustier');
  else fig = buildGown(M, 'v');
  fig.position.y = 0.04;
  root.add(fig);
  root.add(stage(M, kind.startsWith('gown') ? 0.47 : 0.34));
  root.userData.parts = fig.userData.parts;
  root.userData.height = fig.userData.height;
  return root;
}

function applyColors(parts, colors, t = 1) {
  for (const k in colors) {
    const m = parts[k]; if (!m) continue;
    const target = new THREE.Color(colors[k]);
    if (t >= 1) m.color.copy(target); else m.color.lerp(target, t);
  }
}

function setupScene(renderer) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.add(new THREE.HemisphereLight(0xfff8ef, 0xcfc4b5, 0.55));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.1);
  key.position.set(1.6, 3.2, 2.6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 2.2, bottom: -0.2, near: 0.5, far: 8 });
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe8eefc, 1.1); rim.position.set(-2.2, 2.4, -2.4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5); fill.position.set(-2.5, 1.2, 2.0); scene.add(fill);
  return scene;
}

function makeRenderer(canvas, opts = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setClearColor(0x000000, 0);
  return r;
}

/* ============================================================
   API : visualiseur interactif
   ============================================================ */
export function createViewer(container, { model = 'suit', colors = null, autoRotate = false, interactive = true, onAngle = null, startAngle = 0.5 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'v3d-canvas';
  container.appendChild(canvas);
  const renderer = makeRenderer(canvas);
  const scene = setupScene(renderer);
  const M = mats();
  const obj = buildModel(model, M);
  scene.add(obj);
  if (colors) applyColors(obj.userData.parts, colors);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const H = obj.userData.height;
  const state = { rot: startAngle, vel: 0, pitch: 0.08, zoom: 0, zoomT: 0, auto: autoRotate, dragging: false, target: null, tween: null, visible: true, dirty: true, idle: 0 };
  obj.rotation.y = state.rot;

  function frame() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const fit = (H + 0.85) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const fitW = (1.0) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    state.base = Math.max(fit, fitW);
    camera.updateProjectionMatrix();
    state.dirty = true;
  }
  function place() {
    const d = lerp(state.base, state.base * 0.36, state.zoom);
    const ty = lerp(H * 0.5 - 0.17, H * 0.78, state.zoom);
    camera.position.set(0, ty + Math.sin(state.pitch) * d, Math.cos(state.pitch) * d);
    camera.lookAt(0, ty, 0);
  }
  const ro = new ResizeObserver(frame); ro.observe(container);
  frame();

  // interactions
  let lx = 0, ly = 0, pinch = 0;
  const pointers = new Map();
  if (interactive) {
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      state.dragging = true; state.vel = 0; state.tween = null; lx = e.clientX; ly = e.clientY; state.idle = 0;
      container.classList.add('is-dragging');
      container.dispatchEvent(new CustomEvent('v3d:interact'));
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) state.zoomT = clamp(state.zoomT + (d - pinch) * 0.004, 0, 1);
        pinch = d; return;
      }
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      state.rot += dx * 0.009; state.vel = dx * 0.009;
      state.pitch = clamp(state.pitch + dy * 0.003, -0.15, 0.45);
      state.dirty = true;
    });
    const up = (e) => {
      pointers.delete(e.pointerId); pinch = 0;
      if (!pointers.size) { state.dragging = false; container.classList.remove('is-dragging'); }
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => {
      if (!container.matches(':hover')) return;
      e.preventDefault();
      state.zoomT = clamp(state.zoomT - e.deltaY * 0.0015, 0, 1);
      container.dispatchEvent(new CustomEvent('v3d:interact'));
    }, { passive: false });
  }

  const io = new IntersectionObserver(([en]) => { state.visible = en.isIntersecting; }, { threshold: 0.01 });
  io.observe(container);

  let colorTween = null;
  let last = performance.now(), raf = 0, lastAngle = -1;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!state.visible || document.hidden) return;
    let moving = false;
    if (state.tween) {
      const tw = state.tween; tw.t = Math.min(1, tw.t + dt / tw.dur);
      const e = 1 - Math.pow(1 - tw.t, 3);
      state.rot = lerp(tw.from, tw.to, e); moving = true;
      if (tw.t >= 1) state.tween = null;
    } else if (!state.dragging) {
      if (Math.abs(state.vel) > 0.0002) { state.rot += state.vel; state.vel *= 0.88; moving = true; }
      else if (state.auto) { state.rot += dt * 0.38; moving = true; }
    }
    if (Math.abs(state.zoom - state.zoomT) > 0.001) { state.zoom = lerp(state.zoom, state.zoomT, 0.15); moving = true; }
    if (colorTween) {
      colorTween.t = Math.min(1, colorTween.t + dt / 0.45);
      applyColors(obj.userData.parts, colorTween.to, 0.18 + colorTween.t * 0.82);
      if (colorTween.t >= 1) { applyColors(obj.userData.parts, colorTween.to); colorTween = null; }
      moving = true;
    }
    if (!moving && !state.dirty && !state.dragging) return;
    state.dirty = false;
    obj.rotation.y = state.rot;
    place();
    renderer.render(scene, camera);
    if (onAngle) {
      const deg = Math.round(((-state.rot * 180 / Math.PI) % 360 + 360) % 360);
      if (deg !== lastAngle) { lastAngle = deg; onAngle(deg); }
    }
  }
  raf = requestAnimationFrame(loop);

  return {
    setColors(c) { colorTween = { to: c, t: 0 }; },
    setAutoRotate(v) { state.auto = v; state.dirty = true; },
    get autoRotate() { return state.auto; },
    setAngle(deg) {
      const target = -deg * Math.PI / 180;
      let delta = wrap(target - state.rot);
      state.tween = { from: state.rot, to: state.rot + delta, t: 0, dur: 0.8 };
      state.vel = 0;
    },
    zoomBy(d) { state.zoomT = clamp(state.zoomT + d, 0, 1); },
    renderNow() { frame(); obj.rotation.y = state.rot; place(); renderer.render(scene, camera); },
    resetView() { state.zoomT = 0; state.pitch = 0.08; state.dirty = true; },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); canvas.remove(); },
  };
}

/* ============================================================
   API : rendus fixes (vignettes produit, pastilles coloris)
   Un seul contexte WebGL partagé, modèles mis en cache.
   ============================================================ */
let SNAP = null;
export async function snapshot({ model, colors, angle = 20, width = 600, height = 750, zoom = 0 }) {
  if (!SNAP) {
    const canvas = document.createElement('canvas');
    const renderer = makeRenderer(canvas, { preserve: true, maxDpr: 1 });
    SNAP = { renderer, scene: setupScene(renderer), M: mats(), models: {}, camera: new THREE.PerspectiveCamera(28, 1, 0.1, 50) };
  }
  const { renderer, scene, M, models, camera } = SNAP;
  if (!models[model]) { models[model] = buildModel(model, M); }
  Object.values(models).forEach(m => scene.remove(m));
  const obj = models[model]; scene.add(obj);
  if (colors) applyColors(obj.userData.parts, colors);
  obj.rotation.y = -angle * Math.PI / 180;
  renderer.setSize(width, height, false);
  camera.aspect = width / height; camera.updateProjectionMatrix();
  const H = obj.userData.height;
  const fit = (H + 0.22) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const d = lerp(fit, fit * 0.42, zoom);
  const ty = lerp(H * 0.5, H * 0.74, zoom);
  camera.position.set(0, ty + Math.sin(0.08) * d, Math.cos(0.08) * d);
  camera.lookAt(0, ty, 0);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
}
