/* ============================================================
   Album Textile — Script commun + pages
   Maquette : panier, favoris et stock sont simulés en local.
   Points de branchement production signalés par « BRANCHEMENT ».
   ============================================================ */
import { PRODUCTS, CATEGORIES, MENU, TAG_LABELS, GENERIC_TAGS, byId, catOf, unsplash, srcset, stockOf, priceOf, SHIPPING, FREE_SHIPPING } from './data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const euro = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
export const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée */ } },
};
export const params = new URLSearchParams(location.search);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- Icônes ---------------- */
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9v11h16V9"/><path d="M4 9a3 3 0 0 0 6 0 2 2 0 0 0 4 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/>',
  truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 14-5.3L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-14 5.3L4 16"/><path d="M4 20v-4h4"/>',
  r360: '<path d="M3 12c0 2.2 4 4 9 4s9-1.8 9-4-4-4-9-4"/><path d="m10 6 2 2-2 2"/>',
  drag: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/>',
  zin: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/>',
  zout: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.1"/><circle cx="12" cy="7.5" r="1.1"/><circle cx="16" cy="10" r="1.1"/>',
  ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
};
export const icon = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------------- Rendus 3D (vignettes) ---------------- */
// Rendus pré-calculés (fichiers rendu-*.webp, ~27 Ko) : les vignettes s'affichent sans charger
// le moteur 3D. Three.js n'est téléchargé que pour la vue 360° (fiche produit, bande de l'accueil).
const PRERENDERED = { 'costume-royale': 5, 'smoking-saint-joseph': 3, 'robe-mahury': 5, 'robe-kaw': 4 };
export const renderFile = (p, ci = 0) => ((PRERENDERED[p.id] || 0) > ci ? `rendu-${p.id}-${ci}.webp` : null);
const CARD_SIZES = '(max-width: 760px) 60vw, (max-width: 1100px) 34vw, 320px';
const HOVER = matchMedia('(hover: hover)').matches;
let V3D = null;
const loadV3D = () => (V3D ||= import('./viewer3d.js'));
const renderCache = new Map();
let renderChain = Promise.resolve();
export function renderShot(model, colors, angle = 22, w = 600, h = 750, zoom = 0) {
  const key = [model, JSON.stringify(colors), angle, w, h, zoom].join('|');
  if (renderCache.has(key)) return renderCache.get(key);
  const pr = renderChain = renderChain.then(async () => {
    const m = await loadV3D();
    await new Promise((r) => setTimeout(r, 0));
    return m.snapshot({ model, colors, angle, width: w, height: h, zoom });
  }).catch(() => null);
  renderCache.set(key, pr);
  return pr;
}
const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver((ens) => {
  ens.forEach((en) => { if (en.isIntersecting) { lazyIO.unobserve(en.target); en.target._render?.(); } });
}, { rootMargin: '300px' }) : null;
function lazyRender(img, fn) { img._render = fn; lazyIO ? lazyIO.observe(img) : fn(); }

/* Image d'un produit pour un coloris donné */
export function setProductImage(img, p, ci = 0, w = 700) {
  const c = p.colors[ci];
  if (p.model3d) {
    img.classList.add('render');
    img.alt = `${p.name} — ${c.name}, vue 3D à 360°`;
    const file = renderFile(p, ci);
    if (file) { img.srcset = ''; img.dataset.ci = ci; img.src = file; return; }
    const go = () => renderShot(p.model3d, c.parts, 22).then((u) => { if (u && img.dataset.ci == ci) img.src = u; });
    img.dataset.ci = ci;
    if (img.src && img.src.startsWith('data:')) go(); else lazyRender(img, go);
  } else {
    img.classList.remove('render');
    img.sizes = CARD_SIZES; img.srcset = srcset(c.img, [360, 540, 720]);
    img.src = unsplash(c.img, w);
    img.alt = `${p.name} ${c.name.toLowerCase()} — ${p.type}, Album Textile Kourou`;
  }
}
export const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/* ---------------- Favoris & panier ---------------- */
export const Wish = {
  all: () => store.get('at_wish', []),
  has: (id) => Wish.all().includes(id),
  toggle(id) {
    const w = Wish.all(); const i = w.indexOf(id);
    if (i >= 0) w.splice(i, 1); else w.push(id);
    store.set('at_wish', w); updateCounts();
    toast(i >= 0 ? 'Retiré de vos favoris' : 'Ajouté à vos favoris', 'heart');
    return i < 0;
  },
};
export const Cart = {
  all: () => store.get('at_cart', []),
  save(c) { store.set('at_cart', c); updateCounts(); renderCart(); },
  add(id, ci, size, qty = 1) {
    const c = Cart.all();
    const line = c.find((l) => l.id === id && l.ci === ci && l.size === size);
    if (line) line.qty += qty; else c.push({ id, ci, size, qty });
    Cart.save(c);
  },
  setQty(i, q) { const c = Cart.all(); if (q <= 0) c.splice(i, 1); else c[i].qty = q; Cart.save(c); },
  subtotal: () => Cart.all().reduce((s, l) => { const p = byId(l.id); return p ? s + priceOf(p, l.size) * l.qty : s; }, 0),
  count: () => Cart.all().reduce((s, l) => s + l.qty, 0),
  clear() { Cart.save([]); },
};

/* ---------------- Espace client (simulé en local) ----------------
   BRANCHEMENT : comptes clients Shopify (connexion sans mot de passe, par code
   à usage unique), commandes, adresses et points lus via l'API Customer Account,
   rendez-vous via l'outil de réservation choisi (cf. integrations.html). */
export const Account = {
  get: () => store.get('at_account', null),
  /* la session courante + une copie par e-mail, pour se reconnecter plus tard */
  save(a) { store.set('at_account', a); const all = store.get('at_accounts', {}); all[a.email.toLowerCase()] = a; store.set('at_accounts', all); },
  find: (email) => store.get('at_accounts', {})[String(email).toLowerCase()] || null,
  signIn(a) { Account.save(a); },
  signOut() { try { localStorage.removeItem('at_account'); } catch { /* navigation privée */ } },
  remove(a) { const all = store.get('at_accounts', {}); delete all[a.email.toLowerCase()]; store.set('at_accounts', all); Account.signOut(); },
  orders: () => Account.get()?.orders || [],
  /* 1 € dépensé = 1 point ; les retours remboursés sont déduits */
  points(a = Account.get()) {
    if (!a) return 0;
    const net = a.orders.reduce((s, o) => s + o.total - (o.returns || []).filter((r) => r.refund).reduce((t, r) => t + r.refund, 0), 0);
    return Math.max(0, Math.floor(net) + (a.pointsAdj || 0));
  },
  addOrder(o) { const a = Account.get(); if (!a) return false; a.orders.unshift(o); Account.save(a); return true; },
  /* taille enregistrée dans le profil, si elle existe pour ce produit */
  sizeFor(p) {
    const z = Account.get()?.sizes; if (!z) return null;
    const pick = p.sizeLabel === 'Pointure' ? z.shoe : p.sizeLabel.startsWith('Taille (veste)') ? z.suit : p.sizes.includes('XS') || p.sizes.includes('M') ? z.top : z.dress;
    return pick && p.sizes.includes(pick) ? pick : null;
  },
};
export const GuestOrders = {
  all: () => store.get('at_guest_orders', []),
  add(o) { const g = GuestOrders.all(); g.unshift(o); store.set('at_guest_orders', g.slice(0, 20)); },
};
export const Rdv = {
  all: () => store.get('at_rdv', []).sort((a, b) => a.date.localeCompare(b.date)),
  add(r) { const l = store.get('at_rdv', []); l.push({ id: 'R' + Date.now().toString(36), created: new Date().toISOString(), ...r }); store.set('at_rdv', l); },
  remove(id) { store.set('at_rdv', store.get('at_rdv', []).filter((r) => r.id !== id)); },
  update(id, patch) { store.set('at_rdv', store.get('at_rdv', []).map((r) => (r.id === id ? { ...r, ...patch } : r))); },
};
export function newAccount({ first = '', last = '', email = '', phone = '', birth = '' }, extra = {}) {
  const r4 = () => String(Math.floor(1000 + Math.random() * 9000));
  return {
    first, last, email, phone, birth, since: new Date().toISOString(), card: `AT ${r4()} ${r4()}`,
    sizes: {}, addresses: [], orders: [], pointsAdj: 0, vouchers: [],
    prefs: { orderEmail: true, orderSms: true, newsEmail: false, newsSms: false, rdvSms: true, birthday: true, whatsapp: false },
    ...extra,
  };
}
export const orderNumber = () => 'AT-' + new Date().getFullYear() + '-' + String(Math.floor(5000 + Math.random() * 4999));

export function updateCounts() {
  const n = Cart.count(), w = Wish.all().length;
  $$('[data-cart-count]').forEach((e) => { e.textContent = n; e.classList.toggle('on', n > 0); });
  $$('[data-wish-count]').forEach((e) => { e.textContent = w; e.classList.toggle('on', w > 0); });
}

/* ---------------- Gabarit commun ---------------- */
const menuLink = ([label, href]) => (href === '#size' ? `<a href="#" data-open="size">${label}</a>` : `<a href="${href}">${label}</a>`);

/* Méga-menu façon nike.com : au survol d'un univers, toutes ses sous-rubriques en colonnes */
function megaHTML(m) {
  return `<div class="mega" id="mega-${m.slug}" role="region" aria-label="${m.name}"><div class="wrap mega-grid">${m.cols.map((c, i) => `
    <div class="mega-col" style="--i:${i}">${c.href ? `<a class="mega-h" href="${c.href}">${c.title}</a>` : `<p class="mega-h">${c.title}</p>`}
      <ul>${c.links.map((l) => `<li>${menuLink(l)}</li>`).join('')}</ul>
    </div>`).join('')}
  </div></div>`;
}

/* Menu du compte au survol de l'icône (façon nike.com : « Bonjour Prénom » + raccourcis) */
function accountMenuHTML() {
  const a = Account.get();
  const pop = a ? `
      <p class="acct-pop-h">Bonjour ${esc(a.first)}</p>
      <a href="compte.html">Tableau de bord</a>
      <a href="compte.html?s=commandes">Mes commandes</a>
      <a href="compte.html?s=fidelite">Carte Album · <b>${Account.points(a)} pts</b></a>
      <a href="compte.html?s=rendez-vous">Mes rendez-vous</a>
      <a href="compte.html?s=favoris">Favoris</a>
      <a href="compte.html?s=profil">Profil et tailles</a>
      <button type="button" data-logout>Se déconnecter</button>` : `
      <p class="acct-pop-h">Espace client</p>
      <a class="btn btn-dark" href="compte.html">Se connecter</a>
      <a href="compte.html?new=1">Créer un compte</a>
      <a href="suivi.html">Suivre une commande</a>
      <a href="aide.html">Aide & contact</a>`;
  return `<div class="acct-wrap hide-mobile">
        <a class="icon-btn" href="compte.html" aria-label="${a ? `Mon compte (${esc(a.first)})` : 'Se connecter à mon compte'}">${icon('user')}${a ? '<span class="acct-dot"></span>' : ''}</a>
        <div class="acct-pop">${pop}</div>
      </div>`;
}

function headerHTML(active) {
  const links = MENU.map((m) => `<div class="nav-item" data-mega="${m.slug}">
      <a href="${m.href}" class="nav-link${m.slug === active ? ' active' : ''}${m.hl ? ' nav-hl' : ''}" aria-expanded="false" aria-controls="mega-${m.slug}">${m.name}</a>${megaHTML(m)}
    </div>`).join('');
  return `
  <div class="announce" role="region" aria-label="Informations"><div class="wrap"><div class="announce-track">
    <span class="on">${icon('store')} Retrait <b>gratuit</b> en boutique à Kourou, prêt sous 2 h</span>
    <span>${icon('truck')} Livraison partout en Guyane · <b>offerte dès ${FREE_SHIPPING} €</b></span>
    <span>${icon('card')} Paiement en <b>3× sans frais</b> dès 100 €</span>
  </div></div></div>
  <header class="header">
    <div class="wrap"><div class="header-row">
      <div class="header-left">
        <button class="icon-btn only-mobile" data-open="menu" aria-label="Menu">${icon('menu')}</button>
        <button class="search-pill" data-open="search">${icon('search')}<span>Rechercher un article</span></button>
      </div>
      <a href="index.html" class="logo" aria-label="Album Textile, accueil"><span class="logo-word">ALBUM</span><span class="logo-sub">TEXTILE · KOUROU</span></a>
      <div class="header-right">
        <button class="icon-btn only-mobile" data-open="search" aria-label="Rechercher">${icon('search')}</button>
        ${accountMenuHTML()}
        <a class="icon-btn hide-mobile" href="boutique.html?fav=1" aria-label="Favoris">${icon('heart')}<span class="count" data-wish-count></span></a>
        <button class="icon-btn" data-open="cart" aria-label="Panier">${icon('bag')}<span class="count" data-cart-count></span></button>
      </div>
    </div></div>
    <nav class="nav" aria-label="Univers">${links}</nav>
  </header>
  <div class="mega-scrim" aria-hidden="true"></div>`;
}

/* Ouverture au survol (souris uniquement), léger délai à l'ouverture et à la fermeture,
   bascule instantanée d'un univers à l'autre une fois le panneau ouvert. */
function initMega() {
  const nav = $('.nav'), scrim = $('.mega-scrim'); if (!nav) return;
  let cur = null, tOpen = 0, tClose = 0;
  const set = (item) => {
    if (item === cur) return;
    const swap = !!(cur && item);
    nav.classList.toggle('swap', swap);
    if (cur) { cur.classList.remove('open'); $('.nav-link', cur).setAttribute('aria-expanded', 'false'); }
    cur = item;
    if (cur) { cur.classList.add('open'); $('.nav-link', cur).setAttribute('aria-expanded', 'true'); }
    nav.classList.toggle('is-open', !!cur);
    if (cur) scrim.style.top = `${Math.max(0, $('.header').getBoundingClientRect().top)}px`;
    scrim.classList.toggle('on', !!cur);
    if (swap) requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.remove('swap')));
  };
  $$('.nav-item', nav).forEach((it) => {
    it.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(tClose); clearTimeout(tOpen);
      if (cur) set(it); else tOpen = setTimeout(() => set(it), 130);
    });
    it.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(tOpen); tClose = setTimeout(() => set(null), 140);
    });
    $('.nav-link', it).addEventListener('focus', (e) => { if (e.target.matches(':focus-visible')) { clearTimeout(tClose); set(it); } });
  });
  nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) set(null); });
  nav.addEventListener('click', (e) => { if (e.target.closest('.mega a')) set(null); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !cur) return;
    const link = $('.nav-link', cur); set(null); link.focus({ preventScroll: true });
  });
}

/* Menu mobile à tiroirs : univers → sous-rubriques, avec retour */
function menuPane(slug) {
  const root = $('#menu .mnav'); if (!root) return;
  root.classList.toggle('sub-on', !!slug);
  $$('.mnav-sub', root).forEach((p) => p.classList.toggle('on', p.dataset.pane === slug));
  const target = slug ? $(`.mnav-sub[data-pane="${slug}"] .mnav-back`, root) : $(`.mnav-go[data-sub]`, root);
  if (target) setTimeout(() => target.focus({ preventScroll: true }), 60);
}

function footerHTML() {
  return `
  <footer class="footer"><div class="wrap">
    <div class="footer-grid">
      <div>
        <a href="index.html" class="logo" style="align-items:flex-start"><span class="logo-word">ALBUM</span><span class="logo-sub">TEXTILE · KOUROU</span></a>
        <p class="muted" style="max-width:320px;margin:18px 0 0">Prêt-à-porter, cérémonie, chaussures, bijoux, parfumerie et jouets. Votre boutique de Kourou, désormais ouverte en ligne 24 h/24.</p>
        <div class="pay-logos" aria-label="Moyens de paiement"><span>CB</span><span>VISA</span><span>MASTERCARD</span><span>APPLE PAY</span><span>PAYPAL</span><span>3× / 4×</span></div>
      </div>
      <div><h4>Boutique</h4><ul>${CATEGORIES.map((c) => `<li><a href="boutique.html?cat=${c.slug}">${c.name}</a></li>`).join('')}</ul></div>
      <div><h4>Aide & services</h4><ul>
        <li><a href="aide.html">Questions fréquentes</a></li>
        <li><a href="aide.html#livraison">Livraison & retrait</a></li>
        <li><a href="aide.html#retours">Échanges & retours</a></li>
        <li><a href="suivi.html">Suivre ma commande</a></li>
        <li><a href="#" data-open="size">Guide des tailles</a></li>
        <li><a href="index.html#rendez-vous">Essayage cérémonie</a></li>
        <li><a href="compte.html">Espace client</a> · <a href="compte.html?s=fidelite">Carte Album</a></li>
      </ul></div>
      <div><h4>Nous trouver</h4><ul>
        <li>Album Textile<br><span class="placeholder">adresse à compléter</span><br>97310 Kourou, Guyane</li>
        <li><span class="placeholder">horaires à compléter</span></li>
        <li><span class="placeholder">0594 XX XX XX</span></li>
        <li><a href="magasin.html">La boutique & contact</a></li>
        <li><a href="integrations.html">Guide technique de la maquette</a></li>
      </ul></div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} Album Textile — Kourou, Guyane française</span>
      <span class="legal-links"><a href="legal.html#mentions">Mentions légales</a><a href="legal.html#cgv">CGV</a><a href="legal.html#confidentialite">Confidentialité</a><button type="button" data-cookie-open>Cookies</button></span>
    </div>
  </div></footer>`;
}

function overlaysHTML() {
  return `
  <div class="scrim" data-close></div>
  <aside class="drawer left" id="menu" aria-label="Menu">
    <div class="drawer-head"><a href="index.html" class="logo"><span class="logo-word" style="font-size:22px">ALBUM</span></a><button class="icon-btn" data-close aria-label="Fermer">${icon('x')}</button></div>
    <div class="drawer-body mnav">
      <div class="mnav-pane mnav-root">
        ${MENU.map((m) => `<button class="mnav-go" data-sub="${m.slug}" aria-label="${m.name} : voir les sous-rubriques">${m.name}${icon('arrow')}</button>`).join('')}
        <a class="mnav-small" href="compte.html">${Account.get() ? `Mon compte · ${esc(Account.get().first)}` : 'Se connecter'}${icon('user')}</a>
        <a class="mnav-small" href="boutique.html?fav=1">Mes favoris${icon('heart')}</a>
        <a class="mnav-small" href="suivi.html">Suivre une commande${icon('box')}</a>
        <a class="mnav-small" href="index.html#rendez-vous">Essayage cérémonie${icon('calendar')}</a>
        <a class="mnav-small" href="aide.html">Aide & contact${icon('chat')}</a>
      </div>
      ${MENU.map((m) => `<div class="mnav-pane mnav-sub" data-pane="${m.slug}">
        <button class="mnav-back" data-back>${icon('arrowL')} Tous les univers</button>
        <p class="mnav-title">${m.name}</p>
        <a class="mnav-all" href="${m.href}">Tout voir ${icon('arrow')}</a>
        ${m.cols.map((c) => `<div class="mnav-sec"><p class="mnav-h">${c.href ? `<a href="${c.href}">${c.title}</a>` : c.title}</p>${c.links.map(menuLink).join('')}</div>`).join('')}
      </div>`).join('')}
    </div>
  </aside>
  <aside class="drawer" id="cart" aria-label="Panier">
    <div class="drawer-head"><h2>Votre panier</h2><button class="icon-btn" data-close aria-label="Fermer">${icon('x')}</button></div>
    <div class="drawer-body" id="cart-body"></div>
    <div class="drawer-foot" id="cart-foot"></div>
  </aside>
  <div class="search-panel" id="search" role="dialog" aria-label="Recherche"><div class="wrap">
    <div class="search-field">${icon('search')}<input type="search" id="q" placeholder="Costume, créoles, parfum, robe émeraude…" autocomplete="off"><button class="icon-btn" data-close aria-label="Fermer">${icon('x')}</button></div>
    <div class="search-sugg">${['Costume', 'Robe longue', 'Créoles', 'Bois de Rose', 'Sandales', 'Lin', 'Fusée'].map((s) => `<button class="chip" data-sugg="${s}">${s}</button>`).join('')}</div>
    <div class="search-results" id="search-results"></div>
  </div></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <div class="cookie" id="cookie" role="dialog" aria-label="Cookies">
    <b>Votre vie privée</b>
    Nous utilisons des cookies de mesure d'audience uniquement si vous l'acceptez. Le panier et vos favoris fonctionnent sans.
    <div class="row"><button class="btn btn-line" data-cookie="0">Refuser</button><button class="btn btn-dark" data-cookie="1">Accepter</button></div>
  </div>
  <div class="modal" id="size" role="dialog" aria-label="Guide des tailles"><div class="modal-card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2 class="h3" style="font-size:28px">Guide des tailles</h2><button class="icon-btn" data-close aria-label="Fermer">${icon('x')}</button></div>
    <p class="muted" style="margin:6px 0 0">Mesures du corps en centimètres. Entre deux tailles ? Prenez la plus grande, ou passez en boutique : les retouches d'ourlet se font sur place.</p>
    <table class="size-table"><thead><tr><th>Homme (veste)</th><th>Poitrine</th><th>Taille</th><th>Femme</th><th>Poitrine</th><th>Hanches</th></tr></thead><tbody>
      <tr><td>44</td><td>88</td><td>76</td><td>34</td><td>80</td><td>88</td></tr>
      <tr><td>46</td><td>92</td><td>80</td><td>36</td><td>84</td><td>92</td></tr>
      <tr><td>48</td><td>96</td><td>84</td><td>38</td><td>88</td><td>96</td></tr>
      <tr><td>50</td><td>100</td><td>88</td><td>40</td><td>92</td><td>100</td></tr>
      <tr><td>52</td><td>104</td><td>92</td><td>42</td><td>96</td><td>104</td></tr>
      <tr><td>54</td><td>108</td><td>98</td><td>44</td><td>100</td><td>108</td></tr>
      <tr><td>56</td><td>112</td><td>104</td><td>46</td><td>106</td><td>114</td></tr>
    </tbody></table>
  </div></div>`;
}

/* ---------------- Ouverture / fermeture ---------------- */
let openEl = null;
export function open(id) {
  close();
  const el = document.getElementById(id); if (!el) return;
  el.classList.add('on'); openEl = el;
  if (id !== 'size') $('.scrim').classList.add('on');
  else el.onclick = (e) => { if (e.target === el) close(); };
  document.body.style.overflow = 'hidden';
  if (id === 'search') setTimeout(() => $('#q').focus(), 250);
  if (id === 'cart') renderCart();
  if (id === 'menu') menuPane(null);
}
export function close() {
  if (openEl) openEl.classList.remove('on');
  $('.scrim')?.classList.remove('on');
  openEl = null; document.body.style.overflow = '';
}

let toastT = 0;
export function toast(msg, ic = 'check') {
  const t = $('#toast'); if (!t) return;
  t.innerHTML = icon(ic) + `<span>${msg}</span>`;
  t.classList.add('on'); clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ---------------- Panier latéral ---------------- */
export function lineThumb(p, ci) {
  if (p.model3d) return `<img class="render" data-line-render="${p.id}|${ci}" src="${BLANK}" alt="">`;
  return `<img src="${unsplash(p.colors[ci].img, 200)}" alt="">`;
}
export function hydrateLineRenders(root) {
  $$('[data-line-render]', root).forEach((img) => {
    const [id, ci] = img.dataset.lineRender.split('|'); const p = byId(id);
    const file = renderFile(p, +ci); if (file) { img.src = file; return; }
    renderShot(p.model3d, p.colors[+ci].parts, 22).then((u) => { if (u) img.src = u; });
  });
}
function renderCart() {
  const body = $('#cart-body'), foot = $('#cart-foot'); if (!body) return;
  const lines = Cart.all();
  if (!lines.length) {
    body.innerHTML = `<div class="empty-cart"><p class="h3">Votre panier est vide</p><p>Découvrez la collection Cérémonie en 360°.</p><a class="btn btn-dark" href="boutique.html?cat=ceremonie" style="margin-top:14px">Voir la collection</a></div>`;
    foot.innerHTML = ''; return;
  }
  const sub = Cart.subtotal();
  const left = Math.max(0, FREE_SHIPPING - sub);
  body.innerHTML = `
    <div class="ship-progress">${left > 0 ? `Plus que <b>${euro(left)}</b> pour la livraison offerte en Guyane` : `<b>Livraison offerte</b> en Guyane ✓`}
      <div class="ship-bar"><i style="width:${Math.min(100, (sub / FREE_SHIPPING) * 100)}%"></i></div></div>
    ${lines.map((l, i) => {
      const p = byId(l.id); if (!p) return '';
      const c = p.colors[l.ci];
      return `<div class="line-item">
        <a class="thumb" href="produit.html?id=${p.id}&c=${l.ci}">${lineThumb(p, l.ci)}</a>
        <div><h4>${p.name}</h4><div class="meta">${c.name}${l.size !== 'Unique' ? ' · ' + l.size : ''}</div>
          <div class="qty"><button data-q="${i}|-1" aria-label="Retirer un">${icon('minus')}</button><span>${l.qty}</span><button data-q="${i}|1" aria-label="Ajouter un">${icon('plus')}</button></div>
        </div>
        <div><div class="price">${euro(priceOf(p, l.size) * l.qty)}</div><button class="remove" data-rm="${i}">Retirer</button></div>
      </div>`;
    }).join('')}`;
  foot.innerHTML = `
    <div class="totals"><span>Sous-total</span><b>${euro(sub)}</b></div>
    <p class="fine" style="margin:4px 0 14px">Frais de livraison calculés à l'étape suivante. Retrait en boutique gratuit.</p>
    <a href="panier.html" class="btn btn-dark btn-block">Commander ${icon('arrow')}</a>
    <button class="btn btn-line btn-block" data-close style="margin-top:8px">Continuer mes achats</button>`;
  hydrateLineRenders(body);
}

/* ---------------- Carte produit ---------------- */
export function cardHTML(p) {
  const badges = [];
  if (p.model3d) badges.push(`<span class="badge dark">${icon('r360')} 360°</span>`);
  if (p.isNew) badges.push('<span class="badge">Nouveau</span>');
  if (p.oldPrice) badges.push(`<span class="badge brass">−${Math.round((1 - p.price / p.oldPrice) * 100)} %</span>`);
  else if (p.badge && !p.model3d) badges.push(`<span class="badge brass">${p.badge}</span>`);
  const sw = p.colors.length > 1 ? p.colors.slice(0, 5).map((c, i) => `<button class="sw ${i === 0 ? 'on' : ''}" style="background:${c.hex}" data-sw="${i}" aria-label="${c.name}"></button>`).join('') + (p.colors.length > 5 ? `<span class="sw-more">+${p.colors.length - 5}</span>` : '') : '';
  const fromPrice = p.sizePrices ? 'dès ' : '';
  return `<article class="card" data-id="${p.id}">
    <a class="card-media" href="produit.html?id=${p.id}">
      <div class="card-badges">${badges.join('')}</div>
      <img src="${BLANK}" alt="" loading="lazy" data-main>
      ${p.colors[0].img2 && HOVER ? `<img class="img2" data-src="${p.colors[0].img2}" alt="">` : ''}
      <span class="quick">${p.sizes.length === 1 ? 'Ajouter au panier' : 'Voir les tailles'}</span>
    </a>
    <button class="wish ${Wish.has(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Ajouter aux favoris">${icon('heart')}</button>
    <div class="card-body">
      <div class="card-swatches">${sw}</div>
      <h3><a href="produit.html?id=${p.id}">${p.name}</a></h3>
      <div class="type">${p.type}</div>
      ${p.colors.length > 1 ? `<div class="colors-count">${p.colors.length} couleurs</div>` : ''}
      <div class="price">${fromPrice}${euro(p.price)}${p.oldPrice ? `<span class="old">${euro(p.oldPrice)}</span>` : ''}</div>
    </div>
  </article>`;
}
export function hydrateCards(root = document) {
  $$('.card', root).forEach((card) => {
    if (card._h) return; card._h = true;
    const p = byId(card.dataset.id); const img = $('[data-main]', card);
    setProductImage(img, p, 0);
    const i2 = $('.img2', card);
    if (i2) card.addEventListener('pointerenter', () => { i2.sizes = CARD_SIZES; i2.srcset = srcset(i2.dataset.src, [360, 540, 720]); i2.src = unsplash(i2.dataset.src, 700); }, { once: true });
    $$('[data-sw]', card).forEach((b) => {
      const ci = +b.dataset.sw;
      const pick = (e) => {
        e.preventDefault();
        $$('[data-sw]', card).forEach((x) => x.classList.toggle('on', x === b));
        setProductImage(img, p, ci);
        $('.card-media', card).href = `produit.html?id=${p.id}&c=${ci}`;
        $('h3 a', card).href = `produit.html?id=${p.id}&c=${ci}`;
      };
      b.addEventListener('mouseenter', pick); b.addEventListener('click', pick);
    });
    const q = $('.quick', card);
    if (q && p.sizes.length === 1) q.addEventListener('click', (e) => { e.preventDefault(); Cart.add(p.id, 0, p.sizes[0]); bumpCart(); toast(`${p.name} ajouté au panier`, 'bag'); });
  });
}
function bumpCart() {
  $$('[data-open="cart"]').forEach((b) => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
}

/* ---------------- Recherche ---------------- */
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function search(q) {
  const t = norm(q.trim()); if (!t) return [];
  return PRODUCTS.filter((p) => norm([p.name, p.type, catOf(p.cat).name, p.colors.map((c) => c.name).join(' '), p.desc].join(' ')).includes(t));
}
function renderSearch() {
  const q = $('#q').value; const res = search(q); const box = $('#search-results');
  if (!q.trim()) { box.innerHTML = ''; return; }
  box.innerHTML = res.length ? res.slice(0, 10).map(cardHTML).join('') : `<p class="muted">Aucun article pour « ${esc(q)} ». Essayez « robe », « costume » ou « créoles ».</p>`;
  hydrateCards(box);
}

/* ---------------- Révélation au défilement ---------------- */
function reveal() {
  const io = new IntersectionObserver((ens) => ens.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));
}

/* ============================================================
   VISUALISEUR 360° (composant)
   ============================================================ */
function stagePoster(p, ci) {
  const file = renderFile(p, ci);
  return file ? `<img class="stage-poster" src="${file}" alt="" aria-hidden="true">` : '';
}
async function mountStage(stage, p, ci = 0, opts = {}) {
  stage.innerHTML = `${stagePoster(p, ci)}<div class="loader">Chargement de la vue 3D…</div>`;
  const { createViewer } = await loadV3D();
  stage.innerHTML = `
    ${stagePoster(p, ci)}
    <div class="loader">Chargement de la vue 3D…</div>
    <div class="stage-top">
      ${opts.label ? `<a class="stage-label" href="produit.html?id=${p.id}"><b>${p.name}</b>${p.type} · ${euro(p.price)}</a>` : '<span></span>'}
      <span class="deg" aria-live="off">0°</span>
    </div>
    <div class="hint">${icon('drag')} Cliquez et faites glisser pour tourner</div>
    <div class="stage-bottom">
      <div class="color-dock"><span class="lbl">${p.colors[ci].name}</span>${p.colors.map((c, i) => `<button class="cswatch ${i === ci ? 'on' : ''}" style="background:${c.hex}" data-ci="${i}" aria-label="Couleur ${c.name}"></button>`).join('')}</div>
      <div class="ctrl">
        <button data-act="left" aria-label="Tourner vers la gauche">${icon('arrowL')}</button>
        <button data-act="right" aria-label="Tourner vers la droite">${icon('arrow')}</button>
        <button data-act="zin" aria-label="Zoomer">${icon('zin')}</button>
        <button data-act="zout" aria-label="Dézoomer">${icon('zout')}</button>
        <button data-act="full" aria-label="Plein écran">${icon('expand')}</button>
      </div>
    </div>`;
  const deg = $('.deg', stage);
  let curDeg = 0, stepTo = null;
  const viewer = createViewer(stage, {
    model: p.model3d, colors: p.colors[ci].parts, autoRotate: false, startAngle: opts.start ?? 0.45,
    onAngle: (d) => { curDeg = d; deg.textContent = d + '°'; opts.onAngle?.(d); },
  });
  requestAnimationFrame(() => stage.classList.add('ready'));
  const hint = $('.hint', stage);
  stage.addEventListener('v3d:interact', () => hint.classList.add('off'), { once: true });
  setTimeout(() => hint.classList.add('off'), 6000);
  const lbl = $('.color-dock .lbl', stage);
  $$('.cswatch', stage).forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.ci;
    $$('.cswatch', stage).forEach((x) => x.classList.toggle('on', x === b));
    lbl.textContent = p.colors[i].name;
    viewer.setColors(p.colors[i].parts);
    opts.onColor?.(i);
  }));
  $$('[data-act]', stage).forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.act;
    if (a === 'left' || a === 'right') {
      const now = performance.now();
      const base = stepTo && now - stepTo.t < 900 ? stepTo.deg : curDeg;
      stepTo = { deg: base + (a === 'right' ? 45 : -45), t: now };
      viewer.setAngle(stepTo.deg);
      $('.hint', stage).classList.add('off');
    }
    if (a === 'zin') viewer.zoomBy(0.34);
    if (a === 'zout') viewer.zoomBy(-0.34);
    if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen?.(); }
  }));
  viewer.selectColor = (i) => { const b = $(`.cswatch[data-ci="${i}"]`, stage); b?.click(); };
  return viewer;
}

/* ============================================================
   PAGE : ACCUEIL
   ============================================================ */
function pageHome() {
  // Hero : le portant (pièces réelles du catalogue, dessinées en attendant les photos détourées)
  const RAIL = [
    ['tshirt-essentiel', 0, 'tee'], ['chemise-lin-kourou', 1, 'shirtShort'], ['robe-sinnamary', 0, 'dress'],
    ['costume-royale', 0, 'blazer'], ['robe-pripri', 0, 'gown'], ['robe-mahury', 0, 'gown'],
    ['smoking-saint-joseph', 0, 'tuxedo'], ['robe-montabo', 0, 'dress'], ['costume-royale', 2, 'blazer'], ['robe-maroni', 0, 'dress'],
  ];
  import('./rail.js').then(({ mountRail }) => mountRail($('#portant'), {
    caption: matchMedia('(hover: hover)').matches ? 'Survolez le portant, puis cliquez sur une pièce pour la voir de face et de dos.' : 'Faites défiler le portant, puis touchez une pièce pour la voir de face et de dos.',
    items: RAIL.map(([id, ci, kind]) => {
      const p = byId(id), c = p.colors[ci];
      return {
        id: `${id}-${ci}`, kind, name: `${p.name} · ${c.name}`, color: c.hex, trim: c.parts?.tie,
        tag: `${p.price} €`, price: euro(p.price), description: p.desc, details: p.details,
        href: `produit.html?id=${id}&c=${ci}`,
      };
    }),
  }));

  // Univers
  const layout = { ceremonie: 'big', parfumerie: 'wide', enfants: 'wide' };
  $('#universes').innerHTML = CATEGORIES.map((c) => {
    const n = PRODUCTS.filter((p) => p.cat === c.slug).length;
    return `<a class="uni ${layout[c.slug] || ''} ${c.render ? 'light' : ''} reveal" href="boutique.html?cat=${c.slug}">
      <img ${c.render ? `class="render" data-uni-render="${c.slug}" src="rendu-univers-${c.slug}.webp"` : `src="${unsplash(c.img, layout[c.slug] ? 1200 : 700)}" srcset="${srcset(c.img, layout[c.slug] ? [500, 750, 1000, 1400] : [300, 450, 600, 800])}" sizes="${layout[c.slug] ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 50vw, 25vw'}"`} alt="${c.name} — ${c.tagline}, boutique Album Textile à Kourou" loading="lazy">
      <div class="uni-txt"><div><h3>${c.name}</h3><p>${c.tagline} · ${n} articles</p></div><span class="arrow">${icon('arrow')}</span></div>
    </a>`;
  }).join('');
  const uniCer = $('[data-uni-render]')?.closest('.uni');
  if (uniCer) uniCer.style.background = 'radial-gradient(90% 70% at 50% 30%, #FBF8F3 0%, #E9E2D7 100%)';

  // Rails
  const rail = $('#rail-new');
  rail.innerHTML = PRODUCTS.filter((p) => p.isNew).map(cardHTML).join('');
  hydrateCards(rail);
  $$('[data-rail]').forEach((b) => b.addEventListener('click', () => {
    const r = document.getElementById(b.dataset.rail);
    r.scrollBy({ left: (b.dataset.dir === '1' ? 1 : -1) * r.clientWidth * 0.8, behavior: 'smooth' });
  }));
  const best = $('#grid-best');
  const picks = ['tshirt-essentiel', 'creoles-epaisses', 'eau-ambre-soleil', 'robe-pripri'].map(byId);
  best.innerHTML = picks.map(cardHTML).join('');
  hydrateCards(best);

  // Bande 360 (robe)
  const band = $('#band-stage');
  let bandViewer = null;
  band.innerHTML = stagePoster(byId('robe-mahury'), 0);
  const bio = new IntersectionObserver(async ([en]) => {
    if (en.isIntersecting && !bandViewer) { bio.disconnect(); bandViewer = await mountStage(band, byId('robe-mahury'), 0, { label: true, start: -0.4 }); }
  }, { threshold: 0.3 });
  bio.observe(band);

  // Rendez-vous essayage
  const days = $('#slots'); const now = new Date();
  const fmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });
  const out = []; let d = new Date(now); d.setDate(d.getDate() + 1);
  while (out.length < 8) { if (d.getDay() !== 0) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
  days.innerHTML = out.map((x, i) => `<button class="slot ${i === 1 ? 'on' : ''}" ${i === 3 ? 'disabled' : ''}>${fmt.format(x).replace('.', '')}<b>${x.getDate()}</b></button>`).join('');
  days.addEventListener('click', (e) => { const b = e.target.closest('.slot'); if (!b || b.disabled) return; $$('.slot', days).forEach((x) => x.classList.toggle('on', x === b)); });
  $('#times').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; $$('#times .chip').forEach((x) => x.classList.toggle('on', x === b)); });
  $('#rdv-go').addEventListener('click', () => {
    const b = $('.slot.on', days); const t = $('#times .chip.on')?.textContent;
    const d = out[$$('.slot', days).indexOf(b)];
    Rdv.add({ date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, time: t, motif: 'Essayage cérémonie', people: 1, notes: '' });
    toast(`Essayage réservé le ${b.textContent.trim().replace(/(\D)(\d)/, '$1 $2')} à ${t} — retrouvez-le dans votre espace client`, 'calendar');
  });

  // Newsletter
  $('#news-form').addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); toast('Merci ! Votre code de bienvenue −10 % arrive par e-mail', 'mail'); });
}

/* ============================================================
   PAGE : BOUTIQUE (catalogue + filtres)
   ============================================================ */
function pageShop() {
  const cat = params.get('cat'); const fav = params.get('fav'); const q = params.get('q');
  const c = cat && catOf(cat);
  const t = params.get('t'), tl = t && TAG_LABELS[t];
  const tagTitle = tl && (c && GENERIC_TAGS.includes(t) ? `${c.name} — ${tl}` : tl);
  const title = fav ? 'Mes favoris' : tagTitle || (c ? c.name : q ? `Résultats pour « ${q} »` : 'Toute la boutique');
  $('#shop-title').textContent = title;
  $('#crumb-cur').textContent = tl || title;
  if (c && tl) $('#crumb-cur').insertAdjacentHTML('beforebegin', `<a href="boutique.html?cat=${c.slug}">${c.name}</a><span>/</span>`);
  $('#shop-sub').textContent = fav ? 'Les articles que vous avez gardés de côté.' : c ? `${c.tagline}. Disponibles en ligne et dans notre boutique de Kourou.` : 'Prêt-à-porter, cérémonie, chaussures, bijoux, parfumerie et jouets — livrés en Guyane ou à retirer en boutique.';
  if (c || tl) {
    document.title = `${title} — Album Textile, boutique à Kourou`;
    if (c) $('meta[name="description"]').setAttribute('content', `${title} chez Album Textile à Kourou : ${c.tagline.toLowerCase()}. Retrait gratuit en boutique sous 2 h ou livraison en Guyane.`);
  }
  $('#cat-chips').innerHTML = `<a class="chip ${!cat && !fav && !t ? 'on' : ''}" href="boutique.html">Tout</a>` + CATEGORIES.map((x) => `<a class="chip ${x.slug === cat ? 'on' : ''}" href="boutique.html?cat=${x.slug}">${x.name}</a>`).join('');

  let base = PRODUCTS.filter((p) => (!cat || p.cat === cat) && (!fav || Wish.has(p.id)) && (!t || p.tags.includes(t)));
  if (q) base = base.filter((p) => search(q).includes(p));

  // sous-rubriques de l'univers (mêmes liens que le méga-menu), seulement celles qui ont des articles
  const m = MENU.find((x) => x.slug === cat);
  if (m) {
    const seen = new Set();
    const subs = m.cols.flatMap((col) => (col.href ? [[col.title, col.href], ...col.links] : col.links)).filter(([, href]) => href.startsWith('boutique.html')).map(([label, href]) => [label, new URL(href, location.href)])
      .filter(([, u]) => u.pathname.endsWith('boutique.html') && u.searchParams.get('t'))
      .map(([label, u]) => [label, u.searchParams.get('t'), u.searchParams.get('cat')])
      .filter(([, tag]) => !seen.has(tag) && seen.add(tag) && PRODUCTS.some((p) => p.cat === cat && p.tags.includes(tag)));
    if (subs.length) $('#cat-chips').insertAdjacentHTML('afterend', `<div class="sub-chips" aria-label="Sous-rubriques">
      <a class="${!t ? 'on' : ''}" href="boutique.html?cat=${cat}">Tout</a>${subs.map(([label, tag]) => `<a class="${tag === t ? 'on' : ''}" href="boutique.html?cat=${cat}&t=${tag}">${label}</a>`).join('')}</div>`);
  }
  // sur mobile, ramener la pastille active dans le champ de vision
  ['#cat-chips', '.sub-chips'].forEach((sel) => { const row = $(sel), on = row && $('.on', row); if (on) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 24); });
  const f = { sizes: new Set(), price: '', stock: false, v360: false, sort: 'rel' };

  // Filtres disponibles
  const allSizes = [...new Set(base.flatMap((p) => p.sizes))].filter((s) => s !== 'Unique');
  $('#filters').innerHTML = `
    ${allSizes.length ? `<div class="filter-group"><h5>Taille / pointure</h5><div class="filter-opts">${allSizes.map((s) => `<button class="chip" data-fsize="${s}">${s}</button>`).join('')}</div></div>` : ''}
    <div class="filter-group"><h5>Prix</h5>${[['', 'Tous les prix'], ['0-50', 'Moins de 50 €'], ['50-100', '50 à 100 €'], ['100-200', '100 à 200 €'], ['200-9999', 'Plus de 200 €']].map(([v, l]) => `<label class="check"><input type="radio" name="price" value="${v}" ${v === '' ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <div class="filter-group"><h5>Disponibilité</h5><label class="check"><input type="checkbox" id="f-stock"> En stock en boutique à Kourou</label><label class="check"><input type="checkbox" id="f-360"> Vue 3D 360° disponible</label></div>`;
  $$('[data-fsize]').forEach((b) => b.addEventListener('click', () => { const s = b.dataset.fsize; f.sizes.has(s) ? f.sizes.delete(s) : f.sizes.add(s); b.classList.toggle('on'); apply(); }));
  $$('input[name="price"]').forEach((i) => i.addEventListener('change', () => { f.price = i.value; apply(); }));
  $('#f-stock').addEventListener('change', (e) => { f.stock = e.target.checked; apply(); });
  $('#f-360').addEventListener('change', (e) => { f.v360 = e.target.checked; apply(); });
  $('#sort').addEventListener('change', (e) => { f.sort = e.target.value; apply(); });
  $('#reset-filters').addEventListener('click', () => {
    f.sizes.clear(); f.price = ''; f.stock = f.v360 = false;
    $$('[data-fsize]').forEach((b) => b.classList.remove('on'));
    $('input[name="price"][value=""]').checked = true; $('#f-stock').checked = $('#f-360').checked = false; apply();
  });

  function apply() {
    let list = base.filter((p) => {
      if (f.sizes.size && !p.sizes.some((s) => f.sizes.has(s) && p.colors.some((_, ci) => stockOf(p, ci, s) > 0))) return false;
      if (f.price) { const [a, b] = f.price.split('-').map(Number); if (p.price < a || p.price >= b) return false; }
      if (f.stock && !p.sizes.some((s) => stockOf(p, 0, s) > 0)) return false;
      if (f.v360 && !p.model3d) return false;
      return true;
    });
    if (f.sort === 'new') list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    if (f.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (f.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
    const n = f.sizes.size + (f.price ? 1 : 0) + (f.stock ? 1 : 0) + (f.v360 ? 1 : 0);
    $('#filter-count').textContent = n ? `(${n})` : '';
    $('#count').textContent = `${list.length} article${list.length > 1 ? 's' : ''}`;
    const g = $('#grid');
    g.innerHTML = list.length ? list.map(cardHTML).join('') : `<div class="no-results"><p class="h3" style="color:var(--ink)">${fav ? 'Aucun favori pour l’instant' : 'Aucun article ne correspond'}</p><p>${fav ? 'Touchez le cœur d’un article pour le retrouver ici.' : 'Essayez d’élargir vos filtres.'}</p></div>`;
    hydrateCards(g);
    $('#apply-filters').textContent = `Voir ${list.length} article${list.length > 1 ? 's' : ''}`;
  }
  apply();
}

/* ============================================================
   PAGE : FICHE PRODUIT
   ============================================================ */
function pageProduct() {
  const p = byId(params.get('id')) || byId('costume-royale');
  let ci = Math.min(+(params.get('c') || 0), p.colors.length - 1);
  let size = p.sizes.length === 1 ? p.sizes[0] : null;
  const mySize = Account.sizeFor(p);
  if (!size && mySize && stockOf(p, ci, mySize) > 0) size = mySize;
  const cat = catOf(p.cat);

  document.title = `${p.name} — ${p.type} | Album Textile Kourou`;
  $('meta[name="description"]').setAttribute('content', `${p.name}, ${p.type.toLowerCase()} à ${euro(p.price)}. ${p.colors.length > 1 ? p.colors.length + ' coloris. ' : ''}Retrait gratuit en boutique à Kourou ou livraison en Guyane.`);
  $('#crumb-cat').textContent = cat.name; $('#crumb-cat').href = `boutique.html?cat=${cat.slug}`;
  $('#crumb-cur').textContent = p.name;

  // Données structurées Product (SEO)
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, category: cat.name,
    brand: { '@type': 'Brand', name: 'Album Textile' },
    offers: { '@type': 'Offer', priceCurrency: 'EUR', price: p.price, availability: 'https://schema.org/InStock', seller: { '@type': 'ClothingStore', name: 'Album Textile' } },
  });
  document.head.appendChild(ld);

  const info = $('#pdp-info');
  info.innerHTML = `
    <div style="display:flex;gap:6px;flex-wrap:wrap">${p.model3d ? `<span class="badge dark">${icon('r360')} Vue 3D 360°</span>` : ''}${p.isNew ? '<span class="badge" style="background:var(--surface)">Nouveau</span>' : ''}${p.badge && !p.model3d ? `<span class="badge brass">${p.badge}</span>` : ''}</div>
    <h1 class="h1">${p.name}</h1>
    <div class="pdp-type">${p.type}</div>
    <div class="pdp-price"><span id="price">${euro(p.price)}</span>${p.oldPrice ? `<span class="old">${euro(p.oldPrice)}</span>` : ''}<small>Prix net · TVA non applicable en Guyane</small></div>
    <div class="pay3" id="pay3"></div>

    <div class="opt">
      <div class="opt-head"><b>Couleur</b><span id="color-name">${p.colors[ci].name}</span></div>
      <div class="color-tiles" id="color-tiles">${p.colors.map((c, i) => `<button class="color-tile ${i === ci ? 'on' : ''}" data-ci="${i}" aria-label="${c.name}">${p.model3d || c.img ? `<img src="${BLANK}" alt="">` : `<span class="chip-c" style="background:${c.hex}"></span>`}</button>`).join('')}</div>
    </div>

    <div class="opt" ${p.sizes.length === 1 ? 'hidden' : ''}>
      <div class="opt-head"><b>${p.sizeLabel || 'Taille'}</b>${/Taille/.test(p.sizeLabel || 'Taille') ? `<button class="link" data-open="size" style="font-size:13px">${icon('ruler')} Guide des tailles</button>` : ''}</div>
      <div class="sizes" id="sizes"></div>
    </div>
    <div class="stock-msg" id="stock-msg"></div>
    <div class="notify" id="notify">
      <b style="font-size:14px">${icon('bell')} Cette taille revient bientôt</b>
      <div class="fine" style="margin-top:4px">Recevez un SMS ou un e-mail dès son retour en stock.</div>
      <form id="notify-form"><input type="text" placeholder="E-mail ou n° de mobile" aria-label="E-mail ou mobile" required><button class="btn btn-dark" style="height:44px">M'alerter</button></form>
    </div>

    <div class="pdp-actions">
      <button class="btn btn-dark" id="add">${icon('bag')} Ajouter au panier</button>
      <button class="wish-big ${Wish.has(p.id) ? 'on' : ''}" id="wish" aria-label="Favoris">${icon('heart')}</button>
    </div>
    ${p.cat === 'ceremonie' ? `<a class="btn btn-line btn-block" href="index.html#rendez-vous" style="margin-top:10px">${icon('calendar')} Réserver un essayage privé en boutique</a>` : ''}

    <div class="avail">
      <div class="avail-row">${icon('store')}<div><b id="avail-store"></b><span>Album Textile Kourou · retrait gratuit, prêt sous 2 h</span></div></div>
      <div class="avail-row">${icon('truck')}<div><b>Livraison à Kourou : ${deliveryDay()}</b><span>Guyane littoral 24–72 h · offerte dès ${FREE_SHIPPING} €</span></div></div>
      <div class="avail-row">${icon('refresh')}<div><b>Échange 30 jours en boutique</b><span>Retour par courrier sous 14 jours</span></div></div>
    </div>

    <div class="acc">
      <details open><summary>Description ${icon('chev')}</summary><div class="acc-body"><p style="margin:0">${p.desc}</p><ul>${(p.details || []).map((d) => `<li>${d}</li>`).join('')}</ul></div></details>
      ${p.fit ? `<details><summary>Coupe & taille ${icon('chev')}</summary><div class="acc-body">${p.fit} Retouches d'ourlet et de manches réalisées en boutique.</div></details>` : ''}
      <details><summary>Livraison & retours ${icon('chev')}</summary><div class="acc-body">Retrait gratuit en boutique sous 2 h ouvrées (SMS quand c'est prêt). Livraison à Kourou le jour même pour toute commande avant 14 h, Guyane littoral sous 24 à 72 h, autres communes par Colissimo. Échange en boutique sous 30 jours, droit de rétractation de 14 jours pour les achats en ligne.</div></details>
      <details><summary>Paiement sécurisé ${icon('chev')}</summary><div class="acc-body">Carte bancaire, Apple Pay, Google Pay, PayPal, paiement en 3× ou 4× sans frais dès 100 €. Paiement 3-D Secure : aucune donnée bancaire n'est stockée sur le site.</div></details>
    </div>`;

  // Vignettes coloris
  $$('#color-tiles .color-tile').forEach((t) => {
    const i = +t.dataset.ci; const img = $('img', t); if (!img) return;
    if (p.model3d) { img.classList.add('render'); const f = renderFile(p, i); if (f) img.src = f; else renderShot(p.model3d, p.colors[i].parts, 22, 240, 300).then((u) => u && (img.src = u)); }
    else img.src = unsplash(p.colors[i].img, 200);
  });

  // Médias
  const media = $('#pdp-media');
  let viewer = null;
  if (p.model3d) {
    const views = [['Face', 0], ['3/4', 35], ['Profil', 90], ['Dos', 180]];
    media.innerHTML = `
      <div class="pdp-gallery">
        <div class="thumbs" id="thumbs">${views.map(([l, a], i) => `<button data-angle="${a}" class="${i === 0 ? '' : ''}" aria-label="Vue ${l}"><img class="render" src="${BLANK}" alt=""></button>`).join('')}<button data-zoom aria-label="Gros plan"><img class="render" src="${BLANK}" alt=""></button></div>
        <div>
          <div class="stage pdp-stage" id="pdp-stage"></div>
          <div class="angle-bar"><span class="fine" style="min-width:64px">${icon('r360')}</span><input type="range" min="0" max="359" value="0" id="angle" aria-label="Angle de vue"><div class="view-btns">${views.map(([l, a]) => `<button class="chip" data-view="${a}" style="height:32px;padding:0 12px;font-size:12.5px">${l}</button>`).join('')}</div></div>
        </div>
      </div>`;
    const thumbsRender = () => {
      $$('#thumbs [data-angle]').forEach((b) => renderShot(p.model3d, p.colors[ci].parts, +b.dataset.angle, 240, 300).then((u) => u && ($('img', b).src = u)));
      renderShot(p.model3d, p.colors[ci].parts, 20, 240, 300, 0.75).then((u) => u && ($('#thumbs [data-zoom] img').src = u));
    };
    $$('#thumbs img').forEach((im) => { const f = renderFile(p, ci); if (f) im.src = f; });
    const range = $('#angle');
    mountStage($('#pdp-stage'), p, ci, {
      start: 0, auto: true,
      onAngle: (d) => { if (document.activeElement !== range) range.value = d; },
      onColor: (i) => { selectColor(i, true); thumbsRender(); },
    }).then((v) => {
      viewer = v; thumbsRender();
      range.addEventListener('input', () => { viewer.setAngle(+range.value); });
      $$('[data-view], #thumbs [data-angle]').forEach((b) => b.addEventListener('click', () => { viewer.setAngle(+(b.dataset.view ?? b.dataset.angle)); }));
      $('#thumbs [data-zoom]').addEventListener('click', () => { viewer.setAngle(20); viewer.zoomBy(1); });
    });
    media._recolor = thumbsRender;
  } else {
    const imgs = p.colors.flatMap((c, i) => [{ id: c.img, ci: i }, ...(c.img2 ? [{ id: c.img2, ci: i }] : [])]);
    media.innerHTML = `
      <div class="pdp-gallery">
        <div class="thumbs" id="thumbs">${imgs.map((m, k) => `<button data-img="${m.id}" data-ci="${m.ci}" class="${m.ci === ci && k === imgs.findIndex((x) => x.ci === ci) ? 'on' : ''}"><img src="${unsplash(m.id, 200)}" alt=""></button>`).join('')}</div>
        <div class="main-photo" id="main-photo"><img src="${unsplash(p.colors[ci].img, 1100)}" srcset="${srcset(p.colors[ci].img, [600, 900, 1200])}" sizes="(max-width: 980px) 100vw, 640px" alt="${p.name} ${p.colors[ci].name} — ${p.type}"></div>
      </div>
      <p class="fine" style="margin-top:10px">Survolez ou touchez la photo pour zoomer.</p>`;
    const mp = $('#main-photo'), mi = $('img', mp);
    mp.addEventListener('mousemove', (e) => { const r = mp.getBoundingClientRect(); mi.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; });
    mp.addEventListener('mouseenter', () => mp.classList.add('zoom'));
    mp.addEventListener('mouseleave', () => mp.classList.remove('zoom'));
    mp.addEventListener('click', () => mp.classList.toggle('zoom'));
    $$('#thumbs button').forEach((b) => b.addEventListener('click', () => {
      $$('#thumbs button').forEach((x) => x.classList.toggle('on', x === b));
      mi.srcset = srcset(b.dataset.img, [600, 900, 1200]); mi.src = unsplash(b.dataset.img, 1100);
      if (+b.dataset.ci !== ci) selectColor(+b.dataset.ci, false, true);
    }));
  }

  function selectColor(i, fromViewer = false, fromThumb = false) {
    ci = i;
    $$('#color-tiles .color-tile').forEach((t) => t.classList.toggle('on', +t.dataset.ci === i));
    $('#color-name').textContent = p.colors[i].name;
    history.replaceState(null, '', `produit.html?id=${p.id}&c=${i}`);
    if (p.model3d && !fromViewer && viewer) viewer.selectColor(i);
    if (!p.model3d && !fromThumb) { const b = $(`#thumbs button[data-ci="${i}"]`); b?.click(); }
    renderSizes(); updateStock();
  }
  $$('#color-tiles .color-tile').forEach((t) => t.addEventListener('click', () => selectColor(+t.dataset.ci)));

  function renderSizes() {
    $('#sizes').innerHTML = p.sizes.map((s) => {
      const n = stockOf(p, ci, s);
      return `<button class="size ${n === 0 ? 'out' : ''} ${s === size ? 'on' : ''}" data-size="${s}" aria-label="${s}${n === 0 ? ' — épuisé' : ''}">${s}${n > 0 && n <= 2 ? '<i class="lowdot"></i>' : ''}</button>`;
    }).join('');
    $$('#sizes .size').forEach((b) => b.addEventListener('click', () => { size = b.dataset.size; renderSizes(); updateStock(); }));
  }
  function updateStock() {
    const msg = $('#stock-msg'); const nt = $('#notify'); const add = $('#add');
    const pr = priceOf(p, size || p.sizes[0]);
    $('#price').textContent = euro(pr);
    $('#pay3').innerHTML = pr >= 100 ? `ou <b>3 × ${euro(Math.round(pr / 3 * 100) / 100)}</b> sans frais` : '';
    const anyStock = p.sizes.some((s) => stockOf(p, ci, s) > 0);
    $('#avail-store').innerHTML = anyStock ? '<span class="dot"></span>&nbsp; Disponible aujourd’hui en boutique' : '<span class="dot out"></span>&nbsp; Réassort en cours';
    nt.classList.remove('on'); msg.className = 'stock-msg';
    if (!size) { msg.innerHTML = `<span class="muted">Sélectionnez une ${(p.sizeLabel || 'taille').toLowerCase().replace(' (veste)', '')}.</span>`; add.disabled = false; return; }
    const n = stockOf(p, ci, size);
    if (n === 0) { msg.innerHTML = '<span class="dot out"></span> Épuisé dans cette taille'; nt.classList.add('on'); add.disabled = true; }
    else if (n <= 2) { msg.classList.add('low'); msg.innerHTML = `<span class="dot low"></span> Plus que ${n} pièce${n > 1 ? 's' : ''} — commandez vite`; add.disabled = false; }
    else { msg.innerHTML = `<span class="dot"></span> En stock — expédié ou prêt en boutique aujourd’hui`; add.disabled = false; }
    $('#sb-price').textContent = euro(pr);
  }
  renderSizes(); updateStock();

  const addFn = () => {
    if (!size) { $('#stock-msg').innerHTML = `<span style="color:var(--danger)">Choisissez d'abord votre ${(p.sizeLabel || 'taille').toLowerCase().replace(' (veste)', '')}.</span>`; $('#sizes').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); $('#sizes').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (stockOf(p, ci, size) === 0) return;
    Cart.add(p.id, ci, size); bumpCart(); open('cart');
  };
  $('#add').addEventListener('click', addFn);
  $('#sb-add').addEventListener('click', addFn);
  $('#sb-name').innerHTML = `<b>${p.name}</b>${p.type}`;
  $('#wish').addEventListener('click', (e) => { const on = Wish.toggle(p.id); e.currentTarget.classList.toggle('on', on); });
  $('#notify-form').addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); toast(`Alerte créée : ${p.name} ${size} — vous serez prévenu(e) au retour`, 'bell'); });

  // Barre d'achat mobile
  const sb = $('#sticky-buy');
  new IntersectionObserver(([en]) => sb.classList.toggle('on', !en.isIntersecting && en.boundingClientRect.top < 0)).observe($('#add'));

  // Look & suggestions
  const pairs = (p.pair || []).map(byId).filter(Boolean);
  const same = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id);
  const look = (pairs.length ? pairs : same).slice(0, 4);
  $('#look').innerHTML = look.map(cardHTML).join(''); hydrateCards($('#look'));
  const more = PRODUCTS.filter((x) => x.id !== p.id && !look.includes(x)).sort((a, b) => (a.cat === p.cat ? -1 : 0) - (b.cat === p.cat ? -1 : 0)).slice(0, 8);
  $('#more').innerHTML = more.map(cardHTML).join(''); hydrateCards($('#more'));
}
export const COMMUNES = ['Kourou', 'Cayenne', 'Matoury', 'Rémire-Montjoly', 'Macouria', 'Sinnamary', 'Saint-Laurent-du-Maroni', 'Autre commune'];

function deliveryDay() {
  const h = new Date().getHours();
  return h < 14 ? 'aujourd’hui' : 'demain';
}

/* ============================================================
   PAGE : COMMANDE (panier → livraison → paiement → confirmation)
   ============================================================ */
function pageCheckout() {
  const acct = Account.get();
  const S = {
    step: 1, ship: 'retrait', pay: 'card', create: true, news: false,
    contact: { first: acct?.first || '', last: acct?.last || '', email: acct?.email || '', phone: acct?.phone || '' },
    addrId: acct?.addresses.find((x) => x.def)?.id || acct?.addresses[0]?.id || 'new',
    addr: { line: '', city: 'Kourou', zip: '97310', note: '' },
  };
  const bind = (root) => $$('[data-k]', root).forEach((i) => {
    const upd = () => { const [o, k] = i.dataset.k.split('.'); const v = i.type === 'checkbox' ? i.checked : i.value; if (k) S[o][k] = v; else S[o] = v; };
    i.addEventListener('input', upd); i.addEventListener('change', upd);
  });
  const root = $('#checkout');

  function summary() {
    const lines = Cart.all();
    const sub = Cart.subtotal();
    const sh = SHIPPING.find((x) => x.id === S.ship);
    const shipCost = sh.freeFrom && sub >= sh.freeFrom ? 0 : sh.price;
    const total = sub + shipCost;
    $('#summary').innerHTML = `
      <h3>Récapitulatif</h3>
      <div>${lines.map((l) => { const p = byId(l.id); return `<div class="line-item" style="grid-template-columns:64px 1fr auto"><div class="thumb" style="width:64px">${lineThumb(p, l.ci)}</div><div><h4>${p.name}</h4><div class="meta">${p.colors[l.ci].name}${l.size !== 'Unique' ? ' · ' + l.size : ''} · ×${l.qty}</div></div><div class="price">${euro(priceOf(p, l.size) * l.qty)}</div></div>`; }).join('')}</div>
      <div class="promo"><input placeholder="Code promo ou carte cadeau" aria-label="Code promo"><button class="btn btn-line" style="height:44px" type="button" onclick="this.previousElementSibling.value='';">Appliquer</button></div>
      <div class="sum-line"><span>Sous-total</span><span>${euro(sub)}</span></div>
      <div class="sum-line"><span>${sh.name.split(' — ')[0]}</span><span>${shipCost ? euro(shipCost) : 'Offert'}</span></div>
      <div class="sum-line total"><span>Total</span><span>${euro(total)}</span></div>
      <p class="fine" style="margin:8px 0 0">Prix nets — TVA non applicable, art. 294 du CGI (Guyane).</p>
      <div class="avail" style="margin-top:18px;background:var(--bg)">
        <div class="avail-row">${icon('lock')}<div><b>Paiement 100 % sécurisé</b><span>3-D Secure, données bancaires jamais stockées</span></div></div>
        <div class="avail-row">${icon('chat')}<div><b>Une question ?</b><span>Écrivez-nous sur WhatsApp, réponse en boutique</span></div></div>
      </div>`;
    hydrateLineRenders($('#summary'));
    return total;
  }

  function stepsBar() {
    const names = ['Coordonnées', 'Livraison', 'Paiement'];
    return `<div class="steps">${names.map((n, i) => `${i ? '<span class="step-sep"></span>' : ''}<span class="step ${S.step === i + 1 ? 'on' : ''} ${S.step > i + 1 ? 'done' : ''}"><i>${S.step > i + 1 ? '✓' : i + 1}</i>${n}</span>`).join('')}</div>`;
  }

  function render() {
    if (!Cart.all().length && S.step < 4) {
      root.innerHTML = `<div class="confirm"><p class="eyebrow">Panier</p><h1 class="h2" style="margin:12px 0">Votre panier est vide</h1><p class="lead">Ajoutez un article pour tester le parcours de commande complet : coordonnées, livraison, paiement et confirmation.</p>
        <div class="hero-cta" style="justify-content:center;margin-top:24px"><a class="btn btn-dark" href="produit.html?id=costume-royale">Voir le Costume Royale en 360°</a><button class="btn btn-line" id="demo-fill">Remplir un panier d'exemple</button></div></div>`;
      $('#demo-fill').addEventListener('click', () => { Cart.add('robe-mahury', 0, '38'); Cart.add('sandales-brides-dorees', 0, '38'); Cart.add('creoles-epaisses', 0, 'Unique'); render(); });
      return;
    }
    if (S.step === 4) return;
    root.innerHTML = `<div class="checkout"><div>${stepsBar()}<div id="step"></div></div><aside class="summary" id="summary"></aside></div>`;
    const st = $('#step');
    if (S.step === 1) {
      const c = S.contact;
      st.innerHTML = `<div class="panel"><h2>Vos coordonnées</h2>
        ${acct ? `<div class="psp-box" style="margin:0 0 16px">${icon('user')}<div><b style="color:var(--ink)">Connecté·e : ${esc(acct.first)} ${esc(acct.last)}</b><br>Vos coordonnées et adresses sont pré-remplies. Cette commande rapportera <b>${Math.floor(Cart.subtotal())} points</b> sur votre Carte Album.</div></div>` : ''}
        <div class="fields">
          <label class="field">Prénom<input data-k="contact.first" value="${esc(c.first)}" autocomplete="given-name" placeholder="Prénom" required></label>
          <label class="field">Nom<input data-k="contact.last" value="${esc(c.last)}" autocomplete="family-name" placeholder="Nom"></label>
          <label class="field full">E-mail<input data-k="contact.email" value="${esc(c.email)}" type="email" autocomplete="email" placeholder="vous@exemple.fr" required></label>
          <label class="field full">Mobile (pour les SMS de suivi)<input data-k="contact.phone" value="${esc(c.phone)}" type="tel" autocomplete="tel" placeholder="0694 00 00 00"></label>
        </div>
        <p class="form-err" id="err" hidden></p>
        ${acct ? '' : `<label class="check" style="margin-top:14px"><input type="checkbox" data-k="create" ${S.create ? 'checked' : ''}> Créer mon espace client pour suivre mes commandes et cumuler des points Carte Album</label>`}
        <label class="check"><input type="checkbox" data-k="news" ${S.news ? 'checked' : ''}> Recevoir les nouveautés et offres (e-mail / SMS)</label>
      </div><button class="btn btn-dark btn-block" id="next">Continuer vers la livraison ${icon('arrow')}</button>
      ${acct ? `<p class="fine" style="text-align:center;margin-top:12px">Ce n'est pas vous ? <button class="link" type="button" data-logout>Se déconnecter</button></p>` : `<p class="fine" style="text-align:center;margin-top:12px">Déjà client ? <a class="link" href="compte.html?next=panier.html">Se connecter</a> pour retrouver vos adresses et vos points.</p>`}`;
    }
    if (S.step === 2) {
      const sub = Cart.subtotal();
      st.innerHTML = `<div class="panel"><h2>Mode de livraison</h2>
        ${SHIPPING.map((x) => { const cost = x.freeFrom && sub >= x.freeFrom ? 0 : x.price; return `<label class="radio-card ${S.ship === x.id ? 'on' : ''}"><input type="radio" name="ship" value="${x.id}" ${S.ship === x.id ? 'checked' : ''}><div><b>${x.name}</b><span>${x.note}</span></div><span class="rc-price">${cost ? euro(cost) : 'Gratuit'}</span></label>`; }).join('')}
        <div id="addr" ${S.ship === 'retrait' ? 'hidden' : ''} style="margin-top:18px">
          ${acct?.addresses.length ? `<p class="field" style="margin:4px 0 10px">Adresse de livraison</p>${acct.addresses.map((x) => `<label class="radio-card ${S.addrId === x.id ? 'on' : ''}"><input type="radio" name="addr" value="${x.id}" ${S.addrId === x.id ? 'checked' : ''}><div><b>${esc(x.label)}${x.def ? ' · par défaut' : ''}</b><span>${esc(x.name)} — ${esc(x.line)}, ${esc(x.zip)} ${esc(x.city)}</span></div><span></span></label>`).join('')}
            <label class="radio-card ${S.addrId === 'new' ? 'on' : ''}"><input type="radio" name="addr" value="new" ${S.addrId === 'new' ? 'checked' : ''}><div><b>Nouvelle adresse</b><span>Elle sera ajoutée à votre carnet</span></div><span></span></label>` : ''}
          <div class="fields" ${acct?.addresses.length && S.addrId !== 'new' ? 'hidden' : ''} style="margin-top:8px">
            <label class="field full">Adresse<input data-k="addr.line" value="${esc(S.addr.line)}" autocomplete="street-address" placeholder="N° et rue, résidence, bâtiment"></label>
            <label class="field">Commune<select data-k="addr.city" autocomplete="address-level2">${COMMUNES.map((x) => `<option ${S.addr.city === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
            <label class="field">Code postal<input data-k="addr.zip" value="${esc(S.addr.zip)}" autocomplete="postal-code" placeholder="97310"></label>
            <label class="field full">Instructions au livreur (facultatif)<input data-k="addr.note" value="${esc(S.addr.note)}" placeholder="Portail bleu, appeler en arrivant…"></label>
          </div>
        </div>
        <div id="pickup" ${S.ship !== 'retrait' ? 'hidden' : ''} class="psp-box" style="margin-top:14px">${icon('store')}<div><b style="color:var(--ink)">Album Textile — Kourou</b><br><span class="placeholder">adresse et horaires à compléter</span><br>Vous recevrez un SMS dès que votre commande est prête (2 h ouvrées en moyenne). Pièce d'identité ou SMS demandé au retrait.</div></div>
      </div>
      <div style="display:flex;gap:10px"><button class="btn btn-line" id="back">${icon('arrowL')} Retour</button><button class="btn btn-dark" style="flex:1" id="next">Continuer vers le paiement ${icon('arrow')}</button></div>`;
      $$('input[name="ship"]').forEach((r) => r.addEventListener('change', () => { S.ship = r.value; render(); }));
      $$('input[name="addr"]').forEach((r) => r.addEventListener('change', () => { S.addrId = r.value; render(); }));
    }
    if (S.step === 3) {
      const pays = [
        ['card', 'Carte bancaire', 'CB, Visa, Mastercard — 3-D Secure'],
        ['wallet', 'Apple Pay / Google Pay', 'Validez avec Face ID ou empreinte'],
        ['split', 'Paiement en 3× ou 4× sans frais', 'Dès 100 € d’achat, accord immédiat'],
        ['paypal', 'PayPal', 'Payez avec votre compte PayPal'],
        ...(S.ship === 'retrait' ? [['store', 'Payer au retrait en boutique', 'Article réservé 48 h, paiement sur place']] : []),
      ];
      if (!pays.find((x) => x[0] === S.pay)) S.pay = 'card';
      st.innerHTML = `<div class="panel"><h2>Paiement</h2>
        ${pays.map(([id, n, d]) => `<label class="radio-card ${S.pay === id ? 'on' : ''}"><input type="radio" name="pay" value="${id}" ${S.pay === id ? 'checked' : ''}><div><b>${n}</b><span>${d}</span></div><span></span></label>`).join('')}
        <div class="psp-box">${icon('shield')}<div><b style="color:var(--ink)">Zone du module de paiement sécurisé</b><br>En production, le formulaire de carte de votre prestataire (Stripe, PayPlug ou la solution de votre banque) s'affiche ici dans un cadre sécurisé : le site ne voit ni ne stocke jamais les numéros de carte.</div></div>
        <label class="check" style="margin-top:14px"><input type="checkbox" id="cgv"> <span>J'ai lu et j'accepte les <a class="link" href="legal.html#cgv" target="_blank" style="font-size:inherit;padding:0">conditions générales de vente</a>, dont le droit de rétractation de 14 jours.</span></label>
        <p class="form-err" id="err3" hidden>Merci d'accepter les conditions générales de vente pour finaliser la commande.</p>
      </div>
      <div style="display:flex;gap:10px"><button class="btn btn-line" id="back">${icon('arrowL')} Retour</button><button class="btn btn-dark" style="flex:1" id="next">${icon('lock')} <span id="pay-lbl"></span></button></div>`;
      $$('input[name="pay"]').forEach((r) => r.addEventListener('change', () => { S.pay = r.value; render(); }));
    }
    const total = summary();
    if ($('#pay-lbl')) $('#pay-lbl').textContent = S.pay === 'store' ? 'Réserver ma commande' : `Payer ${euro(total)}`;
    bind(st);
    $('#next')?.addEventListener('click', () => {
      if (S.step === 1) {
        const err = !S.contact.first.trim() ? 'Indiquez votre prénom.' : !/^\S+@\S+\.\S+$/.test(S.contact.email.trim()) ? 'Indiquez une adresse e-mail valide : elle sert à vous envoyer la confirmation.' : '';
        if (err) { $('#err').textContent = err; $('#err').hidden = false; return; }
      }
      if (S.step === 3 && !$('#cgv').checked) { $('#err3').hidden = false; return; }
      if (S.step < 3) { S.step++; render(); scrollTo({ top: 0, behavior: 'smooth' }); } else confirmOrder(total);
    });
    $('#back')?.addEventListener('click', () => { S.step--; render(); });
  }

  function confirmOrder(total) {
    // BRANCHEMENT : ici la plateforme crée la commande, décrémente le stock
    // (site + caisse), déclenche e-mails/SMS et la notification boutique.
    const num = orderNumber();
    const retrait = S.ship === 'retrait';
    const lines = Cart.all();
    const sub = Cart.subtotal();
    const now = new Date();
    let a = Account.get();
    const fullName = `${S.contact.first} ${S.contact.last}`.trim();
    const saved = a && S.addrId !== 'new' ? a.addresses.find((x) => x.id === S.addrId) : null;
    const address = retrait ? null : saved || { label: 'Adresse de livraison', name: fullName, line: S.addr.line.trim() || 'Adresse à préciser', city: S.addr.city, zip: S.addr.zip || '973XX', note: S.addr.note };
    const order = {
      num, date: now.toISOString(), ship: S.ship, pay: S.pay, status: 0, events: [now.toISOString()],
      lines: lines.map((l) => ({ id: l.id, ci: l.ci, size: l.size, qty: l.qty, price: priceOf(byId(l.id), l.size) })),
      sub, shipCost: Math.round((total - sub) * 100) / 100, total, contact: { ...S.contact }, address, returns: [],
    };
    let created = false;
    if (!a && S.create) {
      a = newAccount(S.contact, { addresses: address ? [{ ...address, id: 'A1', label: 'Domicile', def: true }] : [] });
      a.prefs.newsEmail = a.prefs.newsSms = !!S.news;
      Account.save(a); created = true;
    } else if (a && address && !saved) {
      a.addresses.push({ ...address, id: 'A' + Date.now().toString(36), label: 'Nouvelle adresse', def: !a.addresses.length }); Account.save(a);
    }
    if (a) Account.addOrder(order); else GuestOrders.add(order);
    const follow = a ? `compte.html?s=commandes&o=${num}` : `suivi.html?o=${num}`;
    Cart.clear();
    S.step = 4;
    const t = new Date(); const hh = (d) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    root.innerHTML = `<div class="confirm">
      <div class="check-big">${icon('check')}</div>
      <p class="eyebrow">Commande ${num}</p>
      <h1 class="h2" style="margin:12px 0">Merci, votre commande est confirmée</h1>
      <p class="lead">${euro(total)} · ${lines.reduce((s, l) => s + l.qty, 0)} article(s). Un e-mail et un SMS de confirmation viennent de partir. ${retrait ? 'Nous vous prévenons par SMS dès que votre commande est prête en boutique.' : 'Vous recevrez le numéro de suivi par SMS dès l’expédition.'}</p>
      <div class="timeline">
        <div class="tl done"><span class="ti">${icon('lock')}</span><div><b>Paiement validé</b><span>Le stock est décrémenté sur le site et en caisse</span></div><em>${hh(t)}</em></div>
        <div class="tl done"><span class="ti">${icon('mail')}</span><div><b>Confirmation envoyée au client</b><span>E-mail + SMS automatiques</span></div><em>${hh(t)}</em></div>
        <div class="tl done"><span class="ti">${icon('bell')}</span><div><b>Notification à la boutique</b><span>Alerte sur le téléphone de l’équipe + bon de préparation</span></div><em>${hh(t)}</em></div>
        <div class="tl"><span class="ti">${icon(retrait ? 'store' : 'box')}</span><div><b>${retrait ? 'Commande prête au retrait' : 'Colis préparé et expédié'}</b><span>${retrait ? 'SMS « Votre commande vous attend »' : 'Étiquette générée, n° de suivi envoyé par SMS'}</span></div><em>${retrait ? 'sous 2 h ouvrées' : 'sous 24 h'}</em></div>
        <div class="tl"><span class="ti">${icon(retrait ? 'check' : 'truck')}</span><div><b>${retrait ? 'Retrait en boutique' : 'Livraison'}</b><span>${retrait ? 'Facture envoyée par e-mail' : 'Notification de livraison'}</span></div><em>${retrait ? 'sous 48 h' : '24–72 h'}</em></div>
        <div class="tl"><span class="ti">${icon('star')}</span><div><b>Demande d’avis</b><span>E-mail automatique 5 jours après réception</span></div><em>J+5</em></div>
      </div>
      ${created ? `<div class="psp-box" style="margin-top:26px;text-align:left">${icon('user')}<div><b style="color:var(--ink)">Votre espace client est créé</b><br>Suivez cette commande, retrouvez vos factures et vos ${Math.floor(total)} premiers points Carte Album. Connexion par code envoyé à ${esc(S.contact.email)}, sans mot de passe.</div></div>` : ''}
      <div class="hero-cta" style="justify-content:center;margin-top:28px"><a class="btn btn-dark" href="${follow}">Suivre ma commande</a><a class="btn btn-line" href="index.html">Retour à l'accueil</a></div>
      <p class="fine" style="margin-top:16px"><a class="link" href="integrations.html">Voir comment tout s'automatise en production</a></p>
    </div>`;
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  render();
}

/* ============================================================
   INITIALISATION
   ============================================================ */
function init() {
  const page = document.body.dataset.page;
  const active = page === 'shop' ? (params.get('cat') || (params.get('t') === 'nouveautes' ? 'nouveautes' : null)) : page === 'product' ? byId(params.get('id'))?.cat : null;
  $('#site-header').outerHTML = headerHTML(active);
  $('#site-footer')?.insertAdjacentHTML('afterend', '');
  if ($('#site-footer')) $('#site-footer').outerHTML = footerHTML();
  document.body.insertAdjacentHTML('beforeend', overlaysHTML());
  updateCounts();
  initMega();

  // bandeau défilant
  const spans = $$('.announce-track span'); let k = 0;
  setInterval(() => { spans[k].classList.remove('on'); k = (k + 1) % spans.length; spans[k].classList.add('on'); }, 4200);
  // en-tête au défilement
  const hd = $('.header');
  addEventListener('scroll', () => hd.classList.toggle('scrolled', scrollY > 10), { passive: true });

  // délégation globale
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open); return; }
    const sub = e.target.closest('[data-sub]'); if (sub) { menuPane(sub.dataset.sub); return; }
    if (e.target.closest('[data-back]')) { menuPane(null); return; }
    if (e.target.closest('#menu a[href*="#"]')) close();
    if (e.target.closest('[data-close]')) { close(); return; }
    const w = e.target.closest('[data-wish]'); if (w) { e.preventDefault(); const on = Wish.toggle(w.dataset.wish); w.classList.toggle('on', on); return; }
    const q = e.target.closest('[data-q]'); if (q) { const [i, d] = q.dataset.q.split('|').map(Number); Cart.setQty(i, Cart.all()[i].qty + d); return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { Cart.setQty(+rm.dataset.rm, 0); return; }
    const sg = e.target.closest('[data-sugg]'); if (sg) { $('#q').value = sg.dataset.sugg; renderSearch(); return; }
    const soon = e.target.closest('[data-soon]'); if (soon) { e.preventDefault(); toast(`${soon.dataset.soon} — prévu dans la version en ligne`, 'user'); return; }
    if (e.target.closest('[data-logout]')) { Account.signOut(); toast('Vous êtes déconnecté·e', 'user'); setTimeout(() => { location.href = document.body.dataset.page === 'account' ? 'compte.html' : location.href; }, 500); return; }
    if (e.target.closest('[data-cookie-open]')) { $('#cookie').classList.add('on'); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $('#q').addEventListener('input', renderSearch);
  $('#q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && $('#q').value.trim()) location.href = `boutique.html?q=${encodeURIComponent($('#q').value.trim())}`; });

  // cookies (aucun traceur chargé dans la maquette)
  const ck = $('#cookie');
  if (store.get('at_cookie', null) === null) setTimeout(() => ck.classList.add('on'), 1800);
  $$('[data-cookie]').forEach((b) => b.addEventListener('click', () => { store.set('at_cookie', b.dataset.cookie === '1'); ck.classList.remove('on'); }));

  if (page === 'home') pageHome();
  if (page === 'shop') pageShop();
  if (page === 'product') pageProduct();
  if (page === 'checkout') pageCheckout();
  if (page === 'account' || page === 'track') import('./compte.js').then((m) => (page === 'account' ? m.pageAccount() : m.pageTrack()));
  if (['help', 'store', 'legal', 'notfound'].includes(page)) import('./pages.js').then((m) => m.pageStatic(page));
  renderCart();
  reveal();
}
init();
