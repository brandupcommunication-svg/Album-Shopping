/* ============================================================
   Album Textile — Espace client + suivi de commande (maquette)
   Tout est simulé dans le navigateur (localStorage).
   BRANCHEMENT : en production, comptes clients Shopify (connexion
   sans mot de passe par code à usage unique), commandes et retours
   via l'API Customer Account, points via l'appli de fidélité, et
   rendez-vous via l'outil de réservation (cf. integrations.html).
   ============================================================ */
import {
  $, $$, euro, store, esc, params, icon, Account, GuestOrders, Rdv, Wish, Cart, toast,
  cardHTML, hydrateCards, lineThumb, hydrateLineRenders, newAccount, COMMUNES, updateCounts,
} from './main.js';
import { PRODUCTS, byId, priceOf, SHIPPING } from './data.js';

const DAY = 864e5;
const ago = (d, h = 0) => new Date(Date.now() - d * DAY - h * 36e5).toISOString();
/* dates « jour » en heure locale (AAAA-MM-JJ), pour ne pas glisser d'un jour avec le fuseau */
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = (s) => (String(s).length === 10 ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) : new Date(s));
const inDays = (d) => { const x = new Date(Date.now() + d * DAY); if (x.getDay() === 0) x.setDate(x.getDate() + 1); return ymd(x); };
const dFmt = (iso, o = { day: 'numeric', month: 'long', year: 'numeric' }) => pd(iso).toLocaleDateString('fr-FR', o);
const dShort = (iso) => dFmt(iso, { day: 'numeric', month: 'short' });
const dLong = (iso) => dFmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
const hFmt = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const hash = (str) => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rid = (p) => `${p}-${Math.floor(1000 + Math.random() * 9000)}`;
const VOUCHER_EVERY = 300, VOUCHER_VALUE = 15, PRIVILEGE_FROM = 600;

/* ---------------- Compte de démonstration ---------------- */
export const DEMO_EMAIL = 'maelle.joseph@exemple.fr';
function mkOrder(num, date, ship, status, lines, extra = {}) {
  const L = lines.map(([id, ci, size, qty = 1]) => ({ id, ci, size, qty, price: priceOf(byId(id), size) }));
  const sub = L.reduce((t, l) => t + l.price * l.qty, 0);
  const sh = SHIPPING.find((x) => x.id === ship);
  const shipCost = sh.freeFrom && sub >= sh.freeFrom ? 0 : sh.price;
  const t0 = new Date(date).getTime();
  const steps = [0, 0.6, ship === 'retrait' ? 1.8 : 20, ship === 'retrait' ? 26 : 46].map((h) => new Date(t0 + h * 36e5).toISOString());
  return { num, date, ship, pay: 'card', status, events: steps.slice(0, status + 1), lines: L, sub, shipCost, total: Math.round((sub + shipCost) * 100) / 100, returns: [], ...extra };
}
function demoAccount() {
  const home = { id: 'A1', label: 'Domicile', name: 'Maëlle Joseph', line: 'Résidence Les Balisiers, bât. B, appt 12', zip: '97310', city: 'Kourou', phone: '0694 00 00 00', note: 'Portail blanc, sonner « Joseph »', def: true };
  const mum = { id: 'A2', label: 'Chez maman', name: 'Josette Joseph', line: 'Lotissement Les Ixoras, maison 8', zip: '97300', city: 'Cayenne', phone: '0694 00 00 01', note: '', def: false };
  return newAccount({ first: 'Maëlle', last: 'Joseph', email: DEMO_EMAIL, phone: '0694 00 00 00', birth: '1992-03-14' }, {
    demo: true, since: ago(420), card: 'AT 2604 8821', pointsAdj: -VOUCHER_EVERY,
    sizes: { top: 'S', dress: '38', shoe: '38', suit: '' },
    prefs: { orderEmail: true, orderSms: true, newsEmail: true, newsSms: false, rdvSms: true, birthday: true, whatsapp: true },
    vouchers: [{ code: 'ALBUM15-MJ48', amount: VOUCHER_VALUE, until: inDays(45), used: false }],
    addresses: [home, mum],
    orders: [
      mkOrder('AT-2026-4821', ago(0, 3), 'retrait', 2, [['robe-mahury', 0, '38'], ['sandales-brides-dorees', 0, '38']], { pickupCode: '4821' }),
      mkOrder('AT-2026-4799', ago(2, 2), 'guyane', 2, [['eau-bois-de-rose', 0, '100 ml'], ['ours-doudou', 0, 'Unique']], { address: mum, tracking: 'LIT-7730-2219', gift: 'Joyeux anniversaire maman ! Maëlle' }),
      mkOrder('AT-2026-4710', ago(11, 5), 'kourou', 3, [['chemise-lin-kourou', 0, 'M'], ['tshirt-essentiel', 0, 'S', 2]], { address: home }),
      mkOrder('AT-2026-4533', ago(38, 4), 'retrait', 3, [['creoles-epaisses', 0, 'Unique'], ['robe-pripri', 0, '38'], ['mules-pastel', 0, '38']], {
        returns: [{ id: 'R-1187', date: ago(33), items: [{ i: 2, qty: 1, reason: 'Taille trop petite' }], mode: 'boutique', refundTo: 'card', status: 2, amount: 45, refund: 45, events: [ago(33), ago(33), ago(32)] }],
      }),
    ],
  });
}
function seedDemoExtras() {
  if (!store.get('at_rdv', []).some((r) => r.demo)) Rdv.add({ demo: true, date: inDays(5), time: '11 h 00', motif: 'Mariage — tenue d’invitée', people: 2, notes: 'Robe longue Mahury en 36 et 38, sandales dorées. Venue avec ma sœur.', prep: ['robe-mahury', 'sandales-brides-dorees'] });
  if (!Wish.all().length) store.set('at_wish', ['robe-kaw', 'parure-ceremonie', 'eau-ambre-soleil', 'sandales-bicolores']);
}

/* ---------------- Règles commandes / retours ---------------- */
const FLOW = {
  retrait: [['Commande confirmée', 'Paiement validé, e-mail et SMS envoyés', 'lock'], ['En préparation', 'L’équipe rassemble vos articles en boutique', 'box'], ['Prête en boutique', 'Votre commande vous attend, gardée 7 jours', 'store'], ['Retirée', 'Facture envoyée par e-mail', 'check']],
  ship: [['Commande confirmée', 'Paiement validé, e-mail et SMS envoyés', 'lock'], ['En préparation', 'Vos articles sont emballés en boutique', 'box'], ['Expédiée', 'Colis remis au livreur, suivi par SMS', 'truck'], ['Livrée', 'Facture envoyée par e-mail', 'check']],
};
const flowOf = (o) => FLOW[o.ship === 'retrait' ? 'retrait' : 'ship'];
const statusOf = (o) => flowOf(o)[o.status][0];
const stCls = (o) => (o.status === 3 ? 'st-done' : o.status === 2 ? 'st-ready' : 'st-wip');
const shipName = (o) => SHIPPING.find((x) => x.id === o.ship)?.name || 'Livraison';
const PAY = { card: 'Carte bancaire', wallet: 'Apple Pay / Google Pay', split: 'Paiement en 3× sans frais', paypal: 'PayPal', store: 'Paiement au retrait en boutique' };
const RET_FLOW = ['Retour demandé', 'Article reçu en boutique', 'Remboursé'];
const REASONS = ['Taille trop petite', 'Taille trop grande', 'Ne me va pas / ne me plaît pas', 'Article défectueux', 'Reçu par erreur', 'Autre raison'];
const daysSince = (iso) => (Date.now() - new Date(iso).getTime()) / DAY;
const hygiene = (p) => p.cat === 'parfumerie' || /créole|boucle|parure/i.test(p.name);
const returnedQty = (o, i) => (o.returns || []).reduce((t, r) => t + r.items.filter((x) => x.i === i).reduce((u, x) => u + x.qty, 0), 0);
function returnInfo(o) {
  if (o.status < 3) return { ok: false, why: 'Le retour sera possible dès réception de la commande.' };
  const d = daysSince(o.events[3]);
  if (d > 30) return { ok: false, why: 'Le délai de 30 jours après réception est dépassé.' };
  const lines = o.lines.map((l, i) => ({ ...l, i, p: byId(l.id), left: l.qty - returnedQty(o, i) })).filter((l) => l.left > 0);
  const eligible = lines.filter((l) => !hygiene(l.p));
  if (!eligible.length) return { ok: false, why: 'Les articles restants ne peuvent pas être repris (hygiène ou déjà retournés).' };
  return { ok: true, refundable: d <= 14, daysLeft: Math.ceil((d <= 14 ? 14 : 30) - d), lines };
}

/* ---------------- Petits rendus ---------------- */
function qrSVG(text, size = 132) {
  const n = 25, h0 = hash(text); const cells = [];
  const inFinder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (inFinder(x, y)) continue;
    if ((hash(h0 + ':' + x + ',' + y) & 3) === 0 || (hash(text + y * n + x) % 5 === 1)) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  const fp = (a, b) => `<rect x="${a}" y="${b}" width="7" height="7"/><rect x="${a + 1}" y="${b + 1}" width="5" height="5" fill="#fff"/><rect x="${a + 2}" y="${b + 2}" width="3" height="3"/>`;
  return `<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" width="${size}" height="${size}" role="img" aria-label="QR code (factice dans la maquette)" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#171614">${fp(0, 0)}${fp(n - 7, 0)}${fp(0, n - 7)}${cells.join('')}</g></svg>`;
}
function barcodeSVG(text) {
  let x = 0; const bars = [];
  for (let i = 0; i < 46; i++) { const w = 1 + (hash(text + i) % 3); if (i % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w}" height="40"/>`); x += w; }
  return `<svg class="barcode" viewBox="0 0 ${x} 40" preserveAspectRatio="none" aria-hidden="true"><g fill="currentColor">${bars.join('')}</g></svg>`;
}
const thumbs = (o, max = 4) => `<div class="o-thumbs">${o.lines.slice(0, max).map((l) => `<span class="o-thumb">${lineThumb(byId(l.id), l.ci)}</span>`).join('')}${o.lines.length > max ? `<span class="o-more">+${o.lines.length - max}</span>` : ''}</div>`;
const nItems = (o) => o.lines.reduce((t, l) => t + l.qty, 0);
const badge = (o) => `<span class="st ${stCls(o)}">${statusOf(o)}</span>`;
const empty = (ic, title, txt, cta = '') => `<div class="acct-empty">${icon(ic)}<p class="h3">${title}</p><p>${txt}</p>${cta}</div>`;

function stepper(o) {
  const f = flowOf(o);
  return `<ol class="o-steps" style="--p:${o.status / 3}">${f.map(([t], i) => `<li class="${i <= o.status ? 'on' : ''} ${i === o.status ? 'cur' : ''}"><i>${i < o.status || o.status === 3 ? icon('check') : ''}</i><b>${t}</b><span>${o.events[i] ? `${dShort(o.events[i])} · ${hFmt(o.events[i])}` : i === o.status + 1 ? (o.ship === 'retrait' ? (i === 2 ? 'sous 2 h ouvrées' : 'quand vous voulez') : i === 2 ? 'sous 24 h' : o.ship === 'kourou' ? 'le jour même' : '24 à 72 h') : '—'}</span></li>`).join('')}</ol>`;
}

/* Détail d'une commande (espace client ou suivi invité) */
function orderDetailHTML(o, mode = 'account') {
  const retrait = o.ship === 'retrait';
  const ri = returnInfo(o);
  const ready = retrait && o.status === 2;
  const sim = o.status < 3 && mode !== 'readonly';
  return `
    <div class="o-head">
      <div><p class="eyebrow">Commande ${o.num}</p><h1 class="h2">${statusOf(o)}</h1><p class="muted" style="margin:6px 0 0">Passée le ${dFmt(o.date)} à ${hFmt(o.date)} · ${nItems(o)} article${nItems(o) > 1 ? 's' : ''} · ${euro(o.total)}</p></div>
      ${badge(o)}
    </div>
    ${stepper(o)}
    ${ready ? `<div class="pickup">
      <div class="pickup-qr">${qrSVG(o.num)}<span>Code de retrait <b>${o.pickupCode || o.num.slice(-4)}</b></span></div>
      <div><p class="eyebrow">À présenter en boutique</p><h3 class="h3" style="margin:8px 0 6px">Votre commande vous attend</h3>
        <p class="muted" style="margin:0 0 12px">Montrez ce QR code ou donnez le code de retrait en caisse. Commande gardée jusqu’au ${dFmt(new Date(new Date(o.events[2]).getTime() + 7 * DAY).toISOString(), { day: 'numeric', month: 'long' })}.</p>
        <div class="kv"><span>${icon('store')}Album Textile, <span class="placeholder">adresse à compléter</span>, 97310 Kourou</span><span>${icon('clock')}<span class="placeholder">horaires à compléter</span></span></div>
        <a class="link" href="magasin.html">Plan d’accès et horaires ${icon('arrow')}</a></div>
    </div>` : ''}
    ${!retrait && o.status === 2 ? `<div class="psp-box" style="margin:18px 0 0">${icon('truck')}<div><b style="color:var(--ink)">Colis en route${o.tracking ? ` · n° ${o.tracking}` : ''}</b><br>Livraison prévue ${o.ship === 'kourou' ? 'aujourd’hui' : 'sous 24 à 48 h'}. Le livreur vous appelle 30 minutes avant son passage. <button class="link" type="button" data-soon="Page de suivi du transporteur">Suivre le colis</button></div></div>` : ''}
    <div class="o-grid">
      <div class="panel o-lines"><h2>Articles</h2>
        ${o.lines.map((l, i) => {
          const p = byId(l.id); const c = p.colors[l.ci]; const back = returnedQty(o, i);
          return `<div class="line-item" style="grid-template-columns:72px 1fr auto">
            <a class="thumb" style="width:72px" href="produit.html?id=${p.id}&c=${l.ci}">${lineThumb(p, l.ci)}</a>
            <div><h4>${p.name}</h4><div class="meta">${c.name}${l.size !== 'Unique' ? ' · ' + l.size : ''} · ×${l.qty}</div>
              ${back ? `<div class="meta" style="color:var(--brass-ink)">${back} retourné${back > 1 ? 's' : ''}</div>` : ''}
              ${mode === 'account' ? `<button class="mini-link" data-rebuy="${o.num}|${i}">${icon('bag')}Racheter</button>` : ''}</div>
            <div class="price">${euro(l.price * l.qty)}</div></div>`;
        }).join('')}
      </div>
      <div>
        <div class="panel"><h2>Récapitulatif</h2>
          <div class="sum-line"><span>Sous-total</span><span>${euro(o.sub)}</span></div>
          <div class="sum-line"><span>${shipName(o).split(' — ')[0]}</span><span>${o.shipCost ? euro(o.shipCost) : 'Offert'}</span></div>
          ${(o.returns || []).filter((r) => r.refund).map((r) => `<div class="sum-line" style="color:var(--ok)"><span>Remboursement ${r.id}</span><span>−${euro(r.refund)}</span></div>`).join('')}
          <div class="sum-line total"><span>Total payé</span><span>${euro(o.total)}</span></div>
          <p class="fine" style="margin:8px 0 0">${PAY[o.pay] || 'Carte bancaire'} · Prix nets, TVA non applicable (art. 294 du CGI).</p>
        </div>
        <div class="panel"><h2>${retrait ? 'Retrait' : 'Livraison'}</h2>
          <p class="o-addr">${retrait ? `<b>Retrait en boutique</b><br>Album Textile — Kourou<br><span class="muted">Gratuit, prêt sous 2 h ouvrées</span>` : `<b>${esc(o.address?.name || '')}</b><br>${esc(o.address?.line || '')}<br>${esc(o.address?.zip || '')} ${esc(o.address?.city || '')}${o.address?.note ? `<br><span class="muted">${esc(o.address.note)}</span>` : ''}<br><span class="muted">${shipName(o)}</span>`}</p>
          ${o.gift ? `<p class="o-gift">${icon('mail')}<span>Message cadeau : « ${esc(o.gift)} »</span></p>` : ''}
        </div>
      </div>
    </div>
    <div class="o-actions">
      <button class="btn btn-line" data-invoice="${o.num}">${icon('mail')} Facture</button>
      ${mode === 'account' && ri.ok ? `<a class="btn btn-line" href="compte.html?s=retours&o=${o.num}">${icon('refresh')} Retourner un article</a>` : ''}
      <a class="btn btn-line" href="https://wa.me/" data-soon="WhatsApp de la boutique">${icon('chat')} Une question ?</a>
      ${sim ? `<button class="btn btn-ghost-demo" data-advance="${o.num}" title="Uniquement dans la maquette">Démo : étape suivante ${icon('arrow')}</button>` : ''}
    </div>
    ${mode === 'account' && !ri.ok && o.status === 3 ? `<p class="fine">${ri.why}</p>` : ''}`;
}

function invoiceHTML(o, a) {
  return `<div class="modal on" id="invoice" role="dialog" aria-label="Facture ${o.num}"><div class="modal-card invoice">
    <div class="inv-head"><div><span class="logo-word" style="font-size:24px">ALBUM</span><div class="logo-sub" style="margin-top:6px">TEXTILE · KOUROU</div></div>
      <div style="text-align:right"><b>Facture F-${o.num.slice(3)}</b><br><span class="muted">${dFmt(o.events[3] || o.date)}</span></div></div>
    <div class="inv-parties"><div><span class="muted">Vendeur</span><br>Album Textile<br><span class="placeholder">adresse, SIRET à compléter</span><br>97310 Kourou, Guyane</div>
      <div><span class="muted">Client</span><br>${esc(a ? `${a.first} ${a.last}` : `${o.contact?.first || ''} ${o.contact?.last || ''}`)}<br>${esc(o.address ? `${o.address.line}, ${o.address.zip} ${o.address.city}` : 'Retrait en boutique')}</div></div>
    <table class="size-table"><thead><tr><th>Article</th><th>Qté</th><th>Prix</th><th style="text-align:right">Total</th></tr></thead><tbody>
      ${o.lines.map((l) => { const p = byId(l.id); return `<tr><td>${p.name} — ${p.colors[l.ci].name}${l.size !== 'Unique' ? ' · ' + l.size : ''}</td><td>${l.qty}</td><td>${euro(l.price)}</td><td style="text-align:right">${euro(l.price * l.qty)}</td></tr>`; }).join('')}
      <tr><td>${shipName(o).split(' — ')[0]}</td><td>1</td><td>${euro(o.shipCost)}</td><td style="text-align:right">${euro(o.shipCost)}</td></tr>
    </tbody></table>
    <div class="sum-line total"><span>Total net à payer</span><span>${euro(o.total)}</span></div>
    <p class="fine">TVA non applicable, article 294 du CGI. Payé par ${PAY[o.pay] || 'carte bancaire'} le ${dFmt(o.date)}. Commande ${o.num}.</p>
    <div class="inv-actions"><button class="btn btn-line" data-close-inv>Fermer</button><button class="btn btn-dark" data-print>Imprimer / PDF</button></div>
  </div></div>`;
}

/* Actions communes aux pages commande (facture, démo, rachat) */
function bindOrderActions(root, getOrder, saveOrder, rerender) {
  root.addEventListener('click', (e) => {
    const inv = e.target.closest('[data-invoice]');
    if (inv) {
      const o = getOrder(inv.dataset.invoice); document.body.insertAdjacentHTML('beforeend', invoiceHTML(o, Account.get()));
      const m = $('#invoice'); document.body.style.overflow = 'hidden';
      const shut = () => { m.remove(); document.body.style.overflow = ''; };
      m.addEventListener('click', (ev) => { if (ev.target === m || ev.target.closest('[data-close-inv]')) shut(); if (ev.target.closest('[data-print]')) { document.body.classList.add('printing'); print(); document.body.classList.remove('printing'); } });
      return;
    }
    const adv = e.target.closest('[data-advance]');
    if (adv) {
      const o = getOrder(adv.dataset.advance); if (o.status >= 3) return;
      o.status++; o.events[o.status] = new Date().toISOString(); saveOrder(o);
      const msgs = o.ship === 'retrait'
        ? ['', 'SMS client : « Nous préparons votre commande »', 'SMS client : « Votre commande vous attend chez Album Textile »', 'E-mail client : facture + demande d’avis à J+5']
        : ['', 'E-mail client : « Commande en préparation »', 'SMS client : « Votre colis est en route, n° de suivi… »', 'E-mail client : facture + demande d’avis à J+5'];
      if (o.status === 2 && o.ship !== 'retrait' && !o.tracking) { o.tracking = rid('LIT'); saveOrder(o); }
      if (o.status === 2 && o.ship === 'retrait' && !o.pickupCode) { o.pickupCode = o.num.slice(-4); saveOrder(o); }
      toast(msgs[o.status], o.status === 3 ? 'mail' : 'bell'); rerender(); return;
    }
    const rb = e.target.closest('[data-rebuy]');
    if (rb) { const [num, i] = rb.dataset.rebuy.split('|'); const l = getOrder(num).lines[+i]; Cart.add(l.id, l.ci, l.size, 1); toast('Ajouté au panier', 'bag'); }
  });
}

/* ============================================================
   PAGE : ESPACE CLIENT
   ============================================================ */
const NAV = [
  ['', 'Tableau de bord', 'user'], ['commandes', 'Mes commandes', 'box'], ['retours', 'Retours & échanges', 'refresh'],
  ['fidelite', 'Carte Album', 'card'], ['rendez-vous', 'Rendez-vous', 'calendar'], ['favoris', 'Favoris', 'heart'],
  ['adresses', 'Adresses', 'pin'], ['profil', 'Profil & tailles', 'ruler'], ['preferences', 'Préférences', 'bell'],
];

export function pageAccount() {
  const root = $('#account');
  // Lien de présentation : compte.html?demo=1 ouvre directement le compte de démonstration
  if (params.get('demo') === '1') {
    if (!Account.get()?.demo) { Account.signIn(Account.find(DEMO_EMAIL) || demoAccount()); seedDemoExtras(); updateCounts(); }
    params.delete('demo'); history.replaceState(null, '', 'compte.html' + (params.toString() ? '?' + params : ''));
  }
  const a = Account.get();
  if (!a) return authView(root);
  const s = params.get('s') || '';
  const nav = NAV.find((n) => n[0] === s) || NAV[0];
  document.title = `${nav[1]} — Espace client Album Textile`;
  root.innerHTML = `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a><span>/</span>${s ? `<a href="compte.html">Espace client</a><span>/</span><span>${nav[1]}</span>` : '<span>Espace client</span>'}</nav>
    <div class="acct">
      <aside class="acct-side">
        <div class="acct-hello"><span class="avatar">${esc((a.first[0] || '') + (a.last[0] || ''))}</span><div><b>${esc(a.first)} ${esc(a.last)}</b><a href="compte.html?s=fidelite">${tierOf(a).name} · ${Account.points(a)} pts</a></div></div>
        <nav class="acct-nav" aria-label="Espace client">${NAV.map(([k, label, ic]) => `<a href="compte.html${k ? `?s=${k}` : ''}" class="${k === nav[0] ? 'on' : ''}" ${k === nav[0] ? 'aria-current="page"' : ''}>${icon(ic)}${label}${k === 'commandes' && a.orders.some((o) => o.status < 3) ? `<i class="nav-dot"></i>` : ''}</a>`).join('')}
          <button type="button" data-logout>${icon('arrowL')}Se déconnecter</button></nav>
        ${a.demo ? `<p class="fine acct-demo">Compte de démonstration. <button class="link" type="button" id="demo-reset">Réinitialiser</button></p>` : ''}
      </aside>
      <section class="acct-main" id="acct-main"></section>
    </div>`;
  const on = $('.acct-nav a.on'); if (on && innerWidth < 900) on.parentElement.scrollLeft = on.offsetLeft - 20;
  $('#demo-reset')?.addEventListener('click', () => { store.set('at_rdv', store.get('at_rdv', []).filter((r) => !r.demo)); Account.save(demoAccount()); seedDemoExtras(); location.href = 'compte.html'; });
  const main = $('#acct-main');
  ({ '': dashboard, commandes: orders, retours: returns, fidelite: loyalty, 'rendez-vous': appointments, favoris: favorites, adresses: addresses, profil: profile, preferences: preferences })[nav[0]](main, a);
  hydrateLineRenders(main);
}

/* ---------------- Connexion / création (sans mot de passe) ---------------- */
function authView(root) {
  const isNew = params.get('new') === '1';
  const next = params.get('next');
  const go = () => { location.href = next && /^[a-z0-9-]+\.html/i.test(next) ? next : 'compte.html'; };
  document.title = `${isNew ? 'Créer un compte' : 'Connexion'} — Espace client Album Textile`;
  const st = { step: 'email', email: '' };
  root.innerHTML = `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a><span>/</span><span>Espace client</span></nav>
    <div class="auth">
      <div class="auth-main">
        <p class="eyebrow">Espace client</p>
        <h1 class="h1" style="font-size:clamp(40px,5vw,60px);margin:12px 0 14px">${isNew ? 'Créer votre compte' : 'Bon retour parmi nous'}</h1>
        <p class="lead" style="margin:0 0 26px">Un e-mail suffit : pas de mot de passe à retenir, nous vous envoyons un code à 6 chiffres à chaque connexion.</p>
        <div class="panel" id="auth-panel"></div>
        <div class="auth-or"><span>ou</span></div>
        <div class="auth-social"><button class="btn btn-line" data-soon="Connexion avec Google">Continuer avec Google</button><button class="btn btn-line" data-soon="Connexion avec Apple">Continuer avec Apple</button></div>
        <p class="fine" style="margin-top:22px">Vous avez commandé sans compte ? <a class="link" href="suivi.html">Suivre une commande</a> · <a class="link" href="aide.html#compte">Aide</a></p>
      </div>
      <aside class="auth-side">
        <div class="demo-card">
          <p class="eyebrow" style="color:#D9BE8C">Maquette</p>
          <h2 class="h3" style="font-size:28px;margin:10px 0">Visiter avec un compte de démonstration</h2>
          <p>Maëlle, cliente depuis 2025 : une robe prête en boutique, un colis en route vers Cayenne, un essayage réservé, 276 points sur sa carte.</p>
          <button class="btn btn-light btn-block" id="demo-login">Ouvrir le compte de démonstration ${icon('arrow')}</button>
        </div>
        <ul class="perks">
          <li>${icon('box')}<div><b>Suivi en temps réel</b><span>Préparation, retrait, livraison : chaque étape par SMS.</span></div></li>
          <li>${icon('card')}<div><b>Carte Album</b><span>1 € = 1 point. Tous les ${VOUCHER_EVERY} points, un bon de ${VOUCHER_VALUE} €.</span></div></li>
          <li>${icon('refresh')}<div><b>Retours en 3 clics</b><span>En boutique ou par La Poste, remboursement suivi.</span></div></li>
          <li>${icon('calendar')}<div><b>Essayages privés</b><span>Réservez, modifiez, ajoutez à votre agenda.</span></div></li>
          <li>${icon('ruler')}<div><b>Vos tailles retenues</b><span>Présélectionnées sur chaque article.</span></div></li>
        </ul>
      </aside>
    </div>`;
  const panel = $('#auth-panel');
  function draw() {
    if (st.step === 'email') {
      panel.innerHTML = `<form id="f-email" novalidate><label class="field">Adresse e-mail<input id="au-email" type="email" autocomplete="email" placeholder="vous@exemple.fr" value="${esc(st.email)}" required></label>
        <p class="form-err" id="au-err" hidden></p>
        <button class="btn btn-dark btn-block" style="margin-top:14px">Recevoir mon code ${icon('arrow')}</button></form>`;
      $('#f-email').addEventListener('submit', (e) => {
        e.preventDefault(); const v = $('#au-email').value.trim();
        if (!/^\S+@\S+\.\S+$/.test(v)) { $('#au-err').textContent = 'Saisissez une adresse e-mail valide.'; $('#au-err').hidden = false; return; }
        st.email = v; st.step = 'code'; draw(); toast(`Code envoyé à ${v}`, 'mail');
      });
      setTimeout(() => $('#au-email')?.focus(), 50);
    }
    if (st.step === 'code') {
      panel.innerHTML = `<form id="f-code" novalidate><p style="margin:0 0 14px;font-size:14px">Code envoyé à <b>${esc(st.email)}</b> · <button class="link" type="button" id="au-edit">modifier</button></p>
        <label class="field">Code à 6 chiffres<input id="au-code" class="code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••"></label>
        <p class="form-err" id="au-err" hidden></p>
        <button class="btn btn-dark btn-block" style="margin-top:14px">Valider</button>
        <p class="fine" style="margin:12px 0 0">Maquette : saisissez 6 chiffres au choix. <button class="link" type="button" id="au-resend">Renvoyer le code</button></p></form>`;
      $('#au-edit').addEventListener('click', () => { st.step = 'email'; draw(); });
      $('#au-resend').addEventListener('click', () => toast('Nouveau code envoyé', 'mail'));
      $('#au-code').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
      $('#f-code').addEventListener('submit', (e) => {
        e.preventDefault();
        if ($('#au-code').value.length !== 6) { $('#au-err').textContent = 'Le code contient 6 chiffres.'; $('#au-err').hidden = false; return; }
        const known = Account.find(st.email);
        if (known) { Account.signIn(known); toast(`Bonjour ${known.first} !`, 'user'); setTimeout(go, 400); return; }
        if (st.email.toLowerCase() === DEMO_EMAIL) { openDemo(); return; }
        st.step = 'profile'; draw();
      });
      setTimeout(() => $('#au-code')?.focus(), 50);
    }
    if (st.step === 'profile') {
      panel.innerHTML = `<form id="f-prof" novalidate><p style="margin:0 0 14px;font-size:14px">Bienvenue ! Il nous manque quelques informations pour <b>${esc(st.email)}</b>.</p>
        <div class="fields">
          <label class="field">Prénom<input id="au-first" autocomplete="given-name" required></label>
          <label class="field">Nom<input id="au-last" autocomplete="family-name"></label>
          <label class="field">Mobile (SMS de suivi)<input id="au-phone" type="tel" autocomplete="tel" placeholder="0694 00 00 00"></label>
          <label class="field">Date de naissance <span class="muted" style="font-weight:400">(facultatif)</span><input id="au-birth" type="date"></label>
        </div>
        <label class="check" style="margin-top:12px"><input type="checkbox" id="au-news"> Recevoir les nouveautés et ventes privées (−10 % sur ma première commande)</label>
        <p class="form-err" id="au-err" hidden></p>
        <button class="btn btn-dark btn-block" style="margin-top:12px">Créer mon compte</button>
        <p class="fine" style="margin:12px 0 0">En créant un compte, vous acceptez nos <a class="link" href="legal.html#cgv">CGV</a>. Vos données : <a class="link" href="legal.html#confidentialite">politique de confidentialité</a>.</p></form>`;
      $('#f-prof').addEventListener('submit', (e) => {
        e.preventDefault(); const first = $('#au-first').value.trim();
        if (!first) { $('#au-err').textContent = 'Indiquez votre prénom.'; $('#au-err').hidden = false; return; }
        const acc = newAccount({ first, last: $('#au-last').value.trim(), email: st.email, phone: $('#au-phone').value.trim(), birth: $('#au-birth').value });
        acc.prefs.newsEmail = $('#au-news').checked;
        if (acc.prefs.newsEmail) acc.vouchers.push({ code: 'BIENVENUE10', amount: 0, pct: 10, until: inDays(60), used: false });
        Account.signIn(acc); toast('Compte créé — bienvenue !', 'user'); setTimeout(go, 400);
      });
      setTimeout(() => $('#au-first')?.focus(), 50);
    }
  }
  function openDemo() {
    Account.signIn(Account.find(DEMO_EMAIL) || demoAccount()); seedDemoExtras(); updateCounts();
    toast('Bonjour Maëlle !', 'user'); setTimeout(go, 350);
  }
  $('#demo-login').addEventListener('click', openDemo);
  draw();
}

/* ---------------- Tableau de bord ---------------- */
function tierOf(a) {
  const spent = a.orders.filter((o) => daysSince(o.date) <= 365).reduce((t, o) => t + o.total - (o.returns || []).reduce((u, r) => u + (r.refund || 0), 0), 0);
  return spent >= PRIVILEGE_FROM ? { name: 'Carte Privilège', key: 'privilege', spent, left: 0 } : { name: 'Carte Essentiel', key: 'essentiel', spent, left: PRIVILEGE_FROM - spent };
}
function dashboard(main, a) {
  const pts = Account.points(a);
  const live = a.orders.filter((o) => o.status < 3);
  const ready = live.find((o) => o.ship === 'retrait' && o.status === 2);
  const last = a.orders[0];
  const rdv = Rdv.all().filter((r) => r.date >= ymd(new Date()))[0];
  const wish = Wish.all().map(byId).filter(Boolean);
  const bought = new Set(a.orders.flatMap((o) => o.lines.map((l) => l.id)));
  const hasSizes = Object.values(a.sizes || {}).some(Boolean);
  const fits = (p) => !hasSizes || p.sizes.includes('Unique') || Account.sizeFor(p);
  const reco = PRODUCTS.filter((p) => !bought.has(p.id) && (p.isNew || p.badge) && fits(p)).slice(0, 4);
  const voucher = a.vouchers.find((v) => !v.used);
  main.innerHTML = `
    <div class="acct-title"><h1 class="h2">Bonjour ${esc(a.first)}</h1><p class="muted">Membre depuis ${dFmt(a.since, { month: 'long', year: 'numeric' })} · ${a.orders.length} commande${a.orders.length > 1 ? 's' : ''}</p></div>
    ${ready ? `<a class="alert-ready" href="compte.html?s=commandes&o=${ready.num}">${icon('store')}<div><b>Votre commande ${ready.num} vous attend en boutique</b><span>Présentez le QR code de retrait en caisse — gardée 7 jours.</span></div>${icon('arrow')}</a>` : ''}
    <div class="dash">
      <div class="dcard dcard-wide">
        <div class="dcard-h"><h2>Dernière commande</h2><a class="link" href="compte.html?s=commandes">Toutes mes commandes</a></div>
        ${last ? `<a class="last-order" href="compte.html?s=commandes&o=${last.num}">
          ${thumbs(last)}
          <div class="lo-txt"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>${last.num}</b>${badge(last)}</div>
            <span class="muted">${dFmt(last.date)} · ${nItems(last)} article${nItems(last) > 1 ? 's' : ''} · ${euro(last.total)}</span>
            <div class="mini-progress"><i style="width:${(last.status / 3) * 100}%"></i></div>
            <span class="muted" style="font-size:12.5px">${flowOf(last)[Math.min(3, last.status)][1]}</span></div>
        </a>` : empty('box', 'Pas encore de commande', 'Vos achats en ligne et en boutique apparaîtront ici.', '<a class="btn btn-dark" href="boutique.html">Découvrir la boutique</a>')}
      </div>
      <a class="dcard loyalty-mini" href="compte.html?s=fidelite">
        <div class="dcard-h"><h2>Carte Album</h2>${icon('arrow')}</div>
        <p class="pts"><b>${pts}</b> points</p>
        <div class="mini-progress light"><i style="width:${((pts % VOUCHER_EVERY) / VOUCHER_EVERY) * 100}%"></i></div>
        <span>${VOUCHER_EVERY - (pts % VOUCHER_EVERY)} points avant votre prochain bon de ${VOUCHER_VALUE} €</span>
        ${voucher ? `<span class="voucher-chip">${icon('star')} ${voucher.pct ? `−${voucher.pct} %` : `Bon de ${voucher.amount} €`} à utiliser</span>` : ''}
      </a>
      <div class="dcard">
        <div class="dcard-h"><h2>Rendez-vous</h2><a class="link" href="compte.html?s=rendez-vous">Gérer</a></div>
        ${rdv ? `<div class="rdv-mini"><span class="cal"><em>${dFmt(rdv.date, { month: 'short' }).replace('.', '')}</em><b>${pd(rdv.date).getDate()}</b></span><div><b>${esc(rdv.motif)}</b><span class="muted">${dLong(rdv.date)} · ${rdv.time} · 45 min</span></div></div>`
          : `<p class="muted" style="margin:0 0 14px">Aucun essayage prévu.</p><a class="btn btn-line" href="compte.html?s=rendez-vous">Réserver un essayage</a>`}
      </div>
      <div class="dcard">
        <div class="dcard-h"><h2>Favoris</h2><a class="link" href="compte.html?s=favoris">${wish.length} article${wish.length > 1 ? 's' : ''}</a></div>
        ${wish.length ? `<div class="o-thumbs">${wish.slice(0, 4).map((p) => `<a class="o-thumb" href="produit.html?id=${p.id}">${lineThumb(p, 0)}</a>`).join('')}</div>` : '<p class="muted" style="margin:0">Touchez le cœur d’un article pour le garder ici.</p>'}
      </div>
      <div class="dcard quick-links" style="grid-column:1/-1">
        ${[['compte.html?s=retours', 'refresh', 'Retourner un article'], ['compte.html?s=adresses', 'pin', 'Mes adresses'], ['compte.html?s=profil', 'ruler', 'Mes tailles'], ['aide.html', 'chat', 'Aide & contact']].map(([h, ic, t]) => `<a href="${h}">${icon(ic)}<span>${t}</span></a>`).join('')}
      </div>
    </div>
    <div class="section-head" style="margin:48px 0 22px"><div><p class="eyebrow">Sélectionné pour vous</p><h2 class="h2" style="font-size:34px;margin-top:8px">${hasSizes ? 'Disponibles dans vos tailles' : 'Nouveautés et best-sellers'}</h2></div><a class="link" href="boutique.html?t=nouveautes">Tout voir ${icon('arrow')}</a></div>
    <div class="grid" id="reco">${reco.map(cardHTML).join('')}</div>`;
  hydrateCards($('#reco'));
}

/* ---------------- Commandes ---------------- */
function orders(main, a) {
  const num = params.get('o');
  if (num) {
    const o = a.orders.find((x) => x.num === num);
    if (!o) { main.innerHTML = empty('box', 'Commande introuvable', 'Elle n’est pas rattachée à ce compte.', '<a class="btn btn-dark" href="compte.html?s=commandes">Mes commandes</a>'); return; }
    const draw = () => { main.innerHTML = `<a class="back-link" href="compte.html?s=commandes">${icon('arrowL')} Toutes mes commandes</a>${orderDetailHTML(o, 'account')}`; hydrateLineRenders(main); };
    bindOrderActions(main, () => o, (x) => { const acc = Account.get(); acc.orders = acc.orders.map((y) => (y.num === x.num ? x : y)); Account.save(acc); }, draw);
    draw(); return;
  }
  const f = params.get('f') || 'all';
  const list = a.orders.filter((o) => (f === 'live' ? o.status < 3 : f === 'done' ? o.status === 3 : true));
  main.innerHTML = `<div class="acct-title"><h1 class="h2">Mes commandes</h1><p class="muted">En ligne et réservées en boutique, avec leur suivi.</p></div>
    <div class="sub-chips" style="margin:0 0 18px">${[['all', 'Toutes'], ['live', 'En cours'], ['done', 'Terminées']].map(([k, l]) => `<a class="${k === f ? 'on' : ''}" href="compte.html?s=commandes${k === 'all' ? '' : `&f=${k}`}">${l}</a>`).join('')}</div>
    ${list.length ? `<div class="o-list">${list.map((o) => `<a class="o-row" href="compte.html?s=commandes&o=${o.num}">
      ${thumbs(o, 3)}
      <div class="o-meta"><b>${o.num}</b><span>${dFmt(o.date)} · ${o.ship === 'retrait' ? 'Retrait en boutique' : 'Livraison ' + (o.address?.city || '')}</span></div>
      <div class="o-status">${badge(o)}${(o.returns || []).length ? '<span class="st st-ret">Retour</span>' : ''}</div>
      <div class="o-total"><b>${euro(o.total)}</b><span>${nItems(o)} article${nItems(o) > 1 ? 's' : ''}</span></div>
      ${icon('arrow')}</a>`).join('')}</div>`
      : empty('box', 'Aucune commande ici', 'Vos prochaines commandes apparaîtront dans cette liste.', '<a class="btn btn-dark" href="boutique.html">Découvrir la boutique</a>')}
    <p class="fine" style="margin-top:18px">Un achat fait en boutique n’apparaît pas ? Présentez votre Carte Album en caisse : il sera rattaché à votre compte.</p>`;
}

/* ---------------- Retours & échanges ---------------- */
function returns(main, a) {
  const num = params.get('o');
  const all = a.orders.flatMap((o) => (o.returns || []).map((r) => ({ r, o })));
  if (num) return returnForm(main, a, a.orders.find((o) => o.num === num));
  const eligible = a.orders.filter((o) => returnInfo(o).ok);
  main.innerHTML = `<div class="acct-title"><h1 class="h2">Retours & échanges</h1><p class="muted">30 jours pour échanger en boutique, 14 jours pour être remboursé d’un achat en ligne.</p></div>
    <div class="panel"><h2>Retourner un article</h2>
      ${eligible.length ? eligible.map((o) => { const ri = returnInfo(o); return `<a class="o-row compact" href="compte.html?s=retours&o=${o.num}">${thumbs(o, 3)}<div class="o-meta"><b>${o.num}</b><span>Reçue le ${dFmt(o.events[3])} · ${ri.refundable ? `remboursement possible encore ${ri.daysLeft} j` : `échange ou avoir encore ${ri.daysLeft} j`}</span></div>${icon('arrow')}</a>`; }).join('')
        : '<p class="muted" style="margin:0">Aucune commande récente ne peut être retournée pour le moment.</p>'}
    </div>
    <div class="panel"><h2>Suivi de mes retours</h2>
      ${all.length ? all.map(({ r, o }) => `<div class="ret-row">
        <div><b>${r.id}</b> <span class="muted">· commande ${o.num} · ${dFmt(r.date)}</span><br>
          <span>${r.items.map((x) => `${byId(o.lines[x.i].id).name} (${x.reason.toLowerCase()})`).join(', ')}</span></div>
        <div class="ret-steps">${RET_FLOW.map((t, i) => `<span class="${i <= r.status ? 'on' : ''}">${t}${i === 2 && r.refund ? ` · ${euro(r.refund)}${r.refundTo === 'avoir' ? ' en avoir' : ''}` : ''}</span>`).join('')}</div>
        ${r.status < 2 ? `<button class="btn btn-ghost-demo" data-ret-adv="${o.num}|${r.id}">Démo : étape suivante</button>` : ''}
      </div>`).join('') : '<p class="muted" style="margin:0">Aucun retour en cours.</p>'}
    </div>
    <div class="ret-rules">
      <div>${icon('store')}<b>En boutique à Kourou</b><span>Gratuit. Échange immédiat, ou remboursement sur votre moyen de paiement.</span></div>
      <div>${icon('box')}<b>Par La Poste</b><span>Étiquette prépayée envoyée par e-mail, 6,90 € déduits du remboursement.</span></div>
      <div>${icon('shield')}<b>Hygiène</b><span>Boucles d’oreilles, parures et parfums ouverts ne sont pas repris. Articles retouchés à votre demande non plus.</span></div>
    </div>`;
  if (main.dataset.retBound) return; main.dataset.retBound = '1';
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ret-adv]'); if (!b) return;
    const [n, id] = b.dataset.retAdv.split('|'); const acc = Account.get(); const o = acc.orders.find((x) => x.num === n); const r = o.returns.find((x) => x.id === id);
    r.status++; r.events = [...(r.events || []), new Date().toISOString()];
    if (r.status === 2) r.refund = r.amount;
    Account.save(acc); toast(r.status === 2 ? `Remboursement de ${euro(r.amount)} effectué — e-mail envoyé` : 'Article reçu en boutique — e-mail envoyé', 'mail');
    returns(main, acc); hydrateLineRenders(main);
  });
}
function returnForm(main, a, o) {
  const ri = o ? returnInfo(o) : { ok: false, why: 'Commande introuvable.' };
  if (!ri.ok) { main.innerHTML = `<a class="back-link" href="compte.html?s=retours">${icon('arrowL')} Retours & échanges</a>${empty('refresh', 'Retour impossible', ri.why)}`; return; }
  const S = { items: {}, mode: 'boutique', refundTo: ri.refundable ? 'card' : 'echange' };
  main.innerHTML = `<a class="back-link" href="compte.html?s=retours">${icon('arrowL')} Retours & échanges</a>
    <div class="acct-title"><h1 class="h2">Retourner un article</h1><p class="muted">Commande ${o.num} · reçue le ${dFmt(o.events[3])} · ${ri.refundable ? `remboursement possible encore ${ri.daysLeft} jours` : `échange ou avoir possible encore ${ri.daysLeft} jours`}</p></div>
    <form id="ret-form">
      <div class="panel"><h2>1. Articles</h2>
        ${ri.lines.map((l) => { const no = hygiene(l.p); return `<div class="ret-item ${no ? 'disabled' : ''}">
          <label class="check"><input type="checkbox" data-ri="${l.i}" ${no ? 'disabled' : ''}></label>
          <span class="thumb">${lineThumb(l.p, l.ci)}</span>
          <div><b>${l.p.name}</b><span class="muted">${l.p.colors[l.ci].name}${l.size !== 'Unique' ? ' · ' + l.size : ''} · ${euro(l.price)}</span>
            ${no ? '<span class="fine">Hygiène : repris seulement sous emballage scellé, en boutique</span>' : `<select data-reason="${l.i}" aria-label="Motif du retour" disabled>${REASONS.map((r) => `<option>${r}</option>`).join('')}</select>`}</div>
        </div>`; }).join('')}
      </div>
      <div class="panel"><h2>2. Mode de retour</h2>
        <label class="radio-card on"><input type="radio" name="mode" value="boutique" checked><div><b>En boutique à Kourou</b><span>Gratuit — présentez le QR code du retour en caisse</span></div><span class="rc-price">Gratuit</span></label>
        <label class="radio-card"><input type="radio" name="mode" value="poste"><div><b>Par La Poste (Colissimo)</b><span>Étiquette prépayée envoyée par e-mail</span></div><span class="rc-price">6,90 €</span></label>
      </div>
      <div class="panel"><h2>3. Je souhaite</h2>
        ${ri.refundable ? `<label class="radio-card on"><input type="radio" name="refund" value="card" checked><div><b>Être remboursé·e</b><span>Sur le moyen de paiement d’origine, sous 14 jours après réception</span></div><span></span></label>` : ''}
        <label class="radio-card ${ri.refundable ? '' : 'on'}"><input type="radio" name="refund" value="echange" ${ri.refundable ? '' : 'checked'}><div><b>Échanger contre une autre taille</b><span>En boutique, selon disponibilité</span></div><span></span></label>
        <label class="radio-card"><input type="radio" name="refund" value="avoir"><div><b>Un avoir de +10 %</b><span>Bon d’achat valable 1 an, en ligne et en boutique</span></div><span class="rc-price">+10 %</span></label>
      </div>
      <p class="form-err" id="ret-err" hidden></p>
      <button class="btn btn-dark btn-block">Valider le retour</button>
    </form>`;
  const form = $('#ret-form');
  form.addEventListener('change', (e) => {
    const c = e.target.closest('[data-ri]');
    if (c) { const sel = $(`[data-reason="${c.dataset.ri}"]`, form); sel.disabled = !c.checked; }
    if (e.target.name === 'mode' || e.target.name === 'refund') $$(`input[name="${e.target.name}"]`, form).forEach((r) => r.closest('.radio-card').classList.toggle('on', r.checked));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const items = $$('[data-ri]:checked', form).map((c) => ({ i: +c.dataset.ri, qty: 1, reason: $(`[data-reason="${c.dataset.ri}"]`, form).value }));
    if (!items.length) { $('#ret-err').textContent = 'Cochez au moins un article.'; $('#ret-err').hidden = false; return; }
    const mode = $('input[name="mode"]:checked', form).value, refundTo = $('input[name="refund"]:checked', form).value;
    const base = items.reduce((t, x) => t + o.lines[x.i].price, 0);
    const amount = refundTo === 'echange' ? 0 : Math.round((refundTo === 'avoir' ? base * 1.1 : base - (mode === 'poste' ? 6.9 : 0)) * 100) / 100;
    const r = { id: rid('R'), date: new Date().toISOString(), items, mode, refundTo, status: 0, amount, events: [new Date().toISOString()] };
    const acc = Account.get(); acc.orders.find((x) => x.num === o.num).returns.push(r); Account.save(acc);
    main.innerHTML = `<div class="confirm" style="padding-top:10px">
      <div class="check-big">${icon('check')}</div><p class="eyebrow">Retour ${r.id}</p><h1 class="h2" style="margin:12px 0">Votre retour est enregistré</h1>
      <p class="lead">${mode === 'boutique' ? 'Présentez ce QR code en boutique avec le ou les articles, dans leur état d’origine.' : 'Votre étiquette prépayée vient de partir par e-mail : imprimez-la et déposez le colis dans un bureau de poste.'}
        ${refundTo === 'card' ? `Remboursement de ${euro(amount)} dès réception.` : refundTo === 'avoir' ? `Avoir de ${euro(amount)} crédité dès réception.` : 'L’échange se fait en boutique, selon disponibilité.'}</p>
      ${mode === 'boutique' ? `<div style="display:grid;place-items:center;margin:24px 0">${qrSVG(r.id, 150)}</div>` : ''}
      <div class="hero-cta" style="justify-content:center"><a class="btn btn-dark" href="compte.html?s=retours">Suivre mes retours</a><a class="btn btn-line" href="compte.html">Tableau de bord</a></div></div>`;
    toast('E-mail de confirmation du retour envoyé', 'mail'); scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------------- Carte Album (fidélité) ---------------- */
function loyalty(main, a) {
  const pts = Account.points(a), t = tierOf(a);
  const log = [
    ...a.orders.map((o) => ({ d: o.date, t: `Commande ${o.num}`, v: Math.floor(o.total) })),
    ...a.orders.flatMap((o) => (o.returns || []).filter((r) => r.refund).map((r) => ({ d: r.events?.[2] || r.date, t: `Retour ${r.id}`, v: -Math.floor(r.refund) }))),
    ...(a.pointsAdj ? [{ d: ago(60), t: `Bon de ${VOUCHER_VALUE} € généré`, v: a.pointsAdj }] : []),
  ].sort((x, y) => y.d.localeCompare(x.d));
  const bday = a.birth ? new Date(a.birth) : null;
  main.innerHTML = `<div class="acct-title"><h1 class="h2">Carte Album</h1><p class="muted">Vos points se cumulent en ligne et en boutique, sur présentation de la carte.</p></div>
    <div class="loyal">
      <div class="lcard ${t.key}">
        <div class="lcard-top"><span class="logo-word" style="font-size:22px;color:inherit">ALBUM</span><span>${t.name}</span></div>
        <div class="lcard-pts"><b>${pts}</b><span>points</span></div>
        <div class="lcard-bc">${barcodeSVG(a.card)}<span>${a.card}</span></div>
        <div class="lcard-name">${esc(a.first)} ${esc(a.last)}</div>
      </div>
      <div>
        <div class="panel"><h2>Prochain bon d’achat</h2>
          <div class="ship-bar" style="height:8px"><i style="width:${((pts % VOUCHER_EVERY) / VOUCHER_EVERY) * 100}%"></i></div>
          <p style="margin:12px 0 0"><b>${pts % VOUCHER_EVERY} / ${VOUCHER_EVERY} points</b> — encore ${VOUCHER_EVERY - (pts % VOUCHER_EVERY)} points (soit ${euro(VOUCHER_EVERY - (pts % VOUCHER_EVERY))} d’achats) pour un bon de ${VOUCHER_VALUE} €.</p>
          ${a.vouchers.filter((v) => !v.used).map((v) => `<div class="voucher"><div><b>${v.pct ? `−${v.pct} % sur votre première commande` : `Bon de ${euro(v.amount)}`}</b><span>Code ${v.code} · valable jusqu’au ${dFmt(v.until)}</span></div><button class="btn btn-line" data-copy="${v.code}">Copier</button></div>`).join('')}
        </div>
        <div class="panel"><h2>${t.key === 'privilege' ? 'Vous êtes Privilège' : 'Passer Privilège'}</h2>
          ${t.key === 'privilege' ? '<p class="muted" style="margin:0">Merci pour votre fidélité : tous les avantages Privilège sont actifs pendant 12 mois.</p>' : `<div class="ship-bar" style="height:8px"><i style="width:${(t.spent / PRIVILEGE_FROM) * 100}%"></i></div><p style="margin:12px 0 0">${euro(t.spent)} d’achats sur 12 mois — plus que <b>${euro(t.left)}</b> pour débloquer la carte Privilège.</p>`}
        </div>
        <div class="wallet"><button class="btn btn-dark" data-soon="Ajout à Apple Wallet">Ajouter à Apple Wallet</button><button class="btn btn-line" data-soon="Ajout à Google Wallet">Google Wallet</button></div>
      </div>
    </div>
    <div class="tiers">
      <table class="size-table"><thead><tr><th>Avantages</th><th>Essentiel</th><th>Privilège <span class="muted" style="text-transform:none;letter-spacing:0">(dès ${PRIVILEGE_FROM} €/an)</span></th></tr></thead><tbody>
        <tr><td>Points sur chaque achat</td><td>1 € = 1 point</td><td>1 € = 1,5 point</td></tr>
        <tr><td>Bon d’achat</td><td>${VOUCHER_VALUE} € tous les ${VOUCHER_EVERY} points</td><td>${VOUCHER_VALUE} € tous les ${VOUCHER_EVERY} points</td></tr>
        <tr><td>Offre anniversaire</td><td>−10 % le mois de votre anniversaire</td><td>−15 % le mois de votre anniversaire</td></tr>
        <tr><td>Ourlets et retouches simples</td><td>—</td><td>Offerts</td></tr>
        <tr><td>Ventes privées</td><td>24 h avant tout le monde</td><td>48 h avant + invitation en boutique</td></tr>
        <tr><td>Essayage privé</td><td>Sur réservation</td><td>Créneaux prioritaires, le samedi aussi</td></tr>
      </tbody></table>
    </div>
    <div class="loyal-bottom">
      <div class="panel"><h2>Historique des points</h2>${log.map((x) => `<div class="sum-line"><span>${x.t} <span class="muted">· ${dShort(x.d)}</span></span><b style="color:${x.v < 0 ? 'var(--muted)' : 'var(--ok)'}">${x.v > 0 ? '+' : ''}${x.v}</b></div>`).join('') || '<p class="muted">Aucun mouvement pour l’instant.</p>'}</div>
      <div class="panel"><h2>Anniversaire</h2>${bday ? `<p style="margin:0">Le ${dFmt(a.birth, { day: 'numeric', month: 'long' })}, un code de −${t.key === 'privilege' ? 15 : 10} % vous attend par ${a.prefs.newsSms ? 'SMS' : 'e-mail'}, valable tout le mois.</p>` : `<p style="margin:0 0 14px">Indiquez votre date de naissance pour recevoir votre offre anniversaire.</p><a class="btn btn-line" href="compte.html?s=profil">Compléter mon profil</a>`}</div>
    </div>`;
  main.addEventListener('click', (e) => { const c = e.target.closest('[data-copy]'); if (!c) return; navigator.clipboard?.writeText(c.dataset.copy).catch(() => {}); toast(`Code ${c.dataset.copy} copié`, 'check'); });
}

/* ---------------- Rendez-vous d'essayage ---------------- */
const MOTIFS = ['Mariage — tenue de marié·e', 'Mariage — tenue d’invité·e', 'Cortège / demoiselles d’honneur', 'Baptême ou communion', 'Gala, soirée', 'Conseil et retouches'];
const TIMES = ['9 h 30', '11 h 00', '14 h 00', '15 h 30', '17 h 00'];
function icsFor(r) {
  const [y, m, d] = r.date.split('-'); const [hh, mm] = r.time.replace(' h ', ':').split(':');
  const start = `${y}${m}${d}T${hh.padStart(2, '0')}${mm}00`; const endH = new Date(+y, +m - 1, +d, +hh, +mm + 45);
  const end = `${y}${m}${d}T${String(endH.getHours()).padStart(2, '0')}${String(endH.getMinutes()).padStart(2, '0')}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Album Textile//Essayage//FR', 'BEGIN:VEVENT', `UID:${r.id}@album-textile`, `DTSTART;TZID=America/Cayenne:${start}`, `DTEND;TZID=America/Cayenne:${end}`, `SUMMARY:Essayage Album Textile — ${r.motif}`, 'LOCATION:Album Textile, Kourou', `DESCRIPTION:${(r.notes || '').replace(/\n/g, ' ')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
}
function appointments(main, a) {
  const today = ymd(new Date());
  const list = Rdv.all(); const next = list.filter((r) => r.date >= today); const past = list.filter((r) => r.date < today);
  const days = []; const d = new Date(); d.setDate(d.getDate() + 1);
  while (days.length < 10) { if (d.getDay() !== 0) days.push(ymd(d)); d.setDate(d.getDate() + 1); }
  const wish = Wish.all().map(byId).filter(Boolean);
  const S = { edit: null, date: days[1], time: TIMES[1], motif: MOTIFS[1], people: 1, notes: '', prep: [] };
  const full = (day, time) => (hash(day + time) % 4 === 0);
  function form() {
    return `<div class="panel" id="rdv-form"><h2>${S.edit ? 'Modifier mon rendez-vous' : 'Réserver un essayage privé'}</h2>
      <p class="muted" style="margin:-8px 0 16px">45 minutes en boutique, rien que pour vous : nous préparons à l’avance les pièces choisies, dans vos tailles${a.sizes.dress || a.sizes.top ? ` (${[a.sizes.dress, a.sizes.top, a.sizes.shoe && 'pointure ' + a.sizes.shoe].filter(Boolean).join(', ')})` : ''}.</p>
      <div class="fields"><label class="field full">Occasion<select id="rv-motif">${MOTIFS.map((m) => `<option ${m === S.motif ? 'selected' : ''}>${m}</option>`).join('')}</select></label></div>
      <p class="field" style="margin:16px 0 8px">Jour</p>
      <div class="slots" style="grid-template-columns:repeat(5,1fr);margin:0">${days.map((x) => `<button type="button" class="slot ${x === S.date ? 'on' : ''}" data-day="${x}">${dFmt(x, { weekday: 'short' }).replace('.', '')}<b>${pd(x).getDate()}</b></button>`).join('')}</div>
      <p class="field" style="margin:16px 0 8px">Heure</p>
      <div class="times" style="margin:0">${TIMES.map((t) => { const f = full(S.date, t) && !(S.edit && t === S.time); return `<button type="button" class="chip ${t === S.time ? 'on' : ''}" data-time="${t}" ${f ? 'disabled title="Complet"' : ''}>${t}${f ? ' · complet' : ''}</button>`; }).join('')}</div>
      <div class="fields" style="margin-top:16px"><label class="field">Nombre de personnes<select id="rv-people">${[1, 2, 3, 4, 5, 6].map((n) => `<option ${n === S.people ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${wish.length ? `<p class="field" style="margin:16px 0 8px">Pièces à préparer (vos favoris)</p><div class="prep">${wish.map((p) => `<label class="prep-item"><input type="checkbox" value="${p.id}" ${S.prep.includes(p.id) ? 'checked' : ''}><span class="thumb">${lineThumb(p, 0)}</span><span>${p.name}</span></label>`).join('')}</div>` : ''}
      <label class="field full" style="margin-top:16px">Précisions (facultatif)<textarea id="rv-notes" rows="3" placeholder="Date de l’événement, tailles à prévoir, pièces repérées…">${esc(S.notes)}</textarea></label>
      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">${S.edit ? '<button type="button" class="btn btn-line" id="rv-cancel-edit">Annuler la modification</button>' : ''}<button type="button" class="btn btn-dark" id="rv-save" style="flex:1">${S.edit ? 'Enregistrer' : 'Réserver ce créneau'}</button></div>
      <p class="fine" style="margin-top:10px">Confirmation immédiate et rappel la veille par SMS${a.prefs.rdvSms ? '' : ' (désactivé dans vos préférences)'}.</p>
    </div>`;
  }
  function draw() {
    main.innerHTML = `<div class="acct-title"><h1 class="h2">Rendez-vous</h1><p class="muted">Essayages privés pour un mariage, un baptême ou une soirée.</p></div>
      ${next.length ? next.map((r) => `<div class="rdv-card">
        <span class="cal big"><em>${dFmt(r.date, { month: 'short' }).replace('.', '')}</em><b>${pd(r.date).getDate()}</b></span>
        <div class="rdv-info"><b>${esc(r.motif)}</b><span>${dLong(r.date)} à ${r.time} · 45 min · ${r.people || 1} pers.</span>
          ${r.notes ? `<span class="muted">${esc(r.notes)}</span>` : ''}
          ${(r.prep || []).length ? `<span class="muted">Préparé pour vous : ${r.prep.map((id) => byId(id)?.name).filter(Boolean).join(', ')}</span>` : ''}
          <span class="muted">${icon('pin')} Album Textile, Kourou — <span class="placeholder">adresse à compléter</span></span></div>
        <div class="rdv-acts"><a class="btn btn-line" href="${icsFor(r)}" download="essayage-album-textile.ics">${icon('calendar')} Agenda</a><button class="btn btn-line" data-edit="${r.id}">Modifier</button><button class="btn btn-line danger" data-cancel="${r.id}">Annuler</button></div>
      </div>`).join('') : ''}
      ${form()}
      ${past.length ? `<div class="panel"><h2>Rendez-vous passés</h2>${past.map((r) => `<div class="sum-line"><span>${esc(r.motif)}</span><span class="muted">${dFmt(r.date)}</span></div>`).join('')}</div>` : ''}`;
    hydrateLineRenders(main);
  }
  main.addEventListener('click', (e) => {
    const day = e.target.closest('[data-day]'); if (day) { S.date = day.dataset.day; if (full(S.date, S.time)) S.time = TIMES.find((t) => !full(S.date, t)) || S.time; keep(); draw(); return; }
    const tm = e.target.closest('[data-time]'); if (tm && !tm.disabled) { S.time = tm.dataset.time; keep(); draw(); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) { const r = Rdv.all().find((x) => x.id === ed.dataset.edit); Object.assign(S, { edit: r.id, date: days.includes(r.date) ? r.date : days[0], time: r.time, motif: r.motif, people: r.people || 1, notes: r.notes || '', prep: r.prep || [] }); draw(); $('#rdv-form').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (e.target.closest('#rv-cancel-edit')) { S.edit = null; draw(); return; }
    const cc = e.target.closest('[data-cancel]');
    if (cc) {
      if (cc.dataset.armed) { Rdv.remove(cc.dataset.cancel); toast('Rendez-vous annulé — SMS de confirmation envoyé', 'calendar'); refresh(); return; }
      cc.dataset.armed = '1'; cc.textContent = 'Confirmer l’annulation'; setTimeout(() => { if (cc.isConnected) { delete cc.dataset.armed; cc.textContent = 'Annuler'; } }, 4000); return;
    }
    if (e.target.closest('#rv-save')) {
      keep();
      const data = { date: S.date, time: S.time, motif: S.motif, people: S.people, notes: S.notes, prep: S.prep };
      if (S.edit) Rdv.update(S.edit, data); else Rdv.add(data);
      toast(`${S.edit ? 'Rendez-vous modifié' : 'Essayage réservé'} : ${dLong(S.date)} à ${S.time}`, 'calendar'); S.edit = null; refresh();
    }
  });
  function keep() {
    if (!$('#rv-motif')) return;
    S.motif = $('#rv-motif').value; S.people = +$('#rv-people').value; S.notes = $('#rv-notes').value;
    S.prep = $$('.prep input:checked', main).map((i) => i.value);
  }
  function refresh() { const l = Rdv.all(); next.splice(0, next.length, ...l.filter((r) => r.date >= today)); past.splice(0, past.length, ...l.filter((r) => r.date < today)); draw(); }
  draw();
}

/* ---------------- Favoris ---------------- */
function favorites(main) {
  const list = Wish.all().map(byId).filter(Boolean);
  main.innerHTML = `<div class="acct-title"><h1 class="h2">Favoris</h1><p class="muted">${list.length} article${list.length > 1 ? 's' : ''} gardé${list.length > 1 ? 's' : ''} de côté. Ajoutez-les à un essayage pour les trouver prêts en boutique.</p></div>
    ${list.length ? `<div class="grid grid-3" id="fav-grid">${list.map(cardHTML).join('')}</div><div class="hero-cta" style="margin-top:28px"><a class="btn btn-dark" href="compte.html?s=rendez-vous">${icon('calendar')} Les essayer en boutique</a></div>`
      : empty('heart', 'Aucun favori pour l’instant', 'Touchez le cœur d’un article pour le retrouver ici, sur tous vos appareils.', '<a class="btn btn-dark" href="boutique.html">Parcourir la boutique</a>')}`;
  if (list.length) hydrateCards($('#fav-grid'));
}

/* ---------------- Adresses ---------------- */
function addresses(main, a) {
  let editing = null;
  function draw() {
    const acc = Account.get();
    const cur = editing === 'new' ? { id: '', label: '', name: `${acc.first} ${acc.last}`, line: '', zip: '97310', city: 'Kourou', phone: acc.phone, note: '' } : acc.addresses.find((x) => x.id === editing);
    main.innerHTML = `<div class="acct-title"><h1 class="h2">Adresses</h1><p class="muted">Proposées automatiquement lors de vos commandes.</p></div>
      <div class="addr-grid">${acc.addresses.map((x) => `<div class="addr ${x.def ? 'def' : ''}">
        <div class="addr-top"><b>${esc(x.label)}</b>${x.def ? '<span class="st st-done">Par défaut</span>' : ''}</div>
        <p>${esc(x.name)}<br>${esc(x.line)}<br>${esc(x.zip)} ${esc(x.city)}${x.phone ? `<br>${esc(x.phone)}` : ''}${x.note ? `<br><span class="muted">${esc(x.note)}</span>` : ''}</p>
        <div class="addr-acts"><button class="link" data-a-edit="${x.id}">Modifier</button>${x.def ? '' : `<button class="link" data-a-def="${x.id}">Par défaut</button><button class="link danger" data-a-del="${x.id}">Supprimer</button>`}</div>
      </div>`).join('')}
        <button class="addr addr-add" data-a-edit="new">${icon('plus')}<span>Ajouter une adresse</span></button></div>
      ${cur ? `<form class="panel" id="addr-form" style="margin-top:20px"><h2>${editing === 'new' ? 'Nouvelle adresse' : 'Modifier l’adresse'}</h2>
        <div class="fields">
          <label class="field">Nom de l’adresse<input name="label" value="${esc(cur.label)}" placeholder="Domicile, Bureau, Chez maman…" required></label>
          <label class="field">Destinataire<input name="name" value="${esc(cur.name)}" autocomplete="name" required></label>
          <label class="field full">Adresse<input name="line" value="${esc(cur.line)}" autocomplete="street-address" placeholder="N° et rue, résidence, bâtiment" required></label>
          <label class="field">Commune<select name="city">${COMMUNES.map((c) => `<option ${c === cur.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
          <label class="field">Code postal<input name="zip" value="${esc(cur.zip)}" autocomplete="postal-code"></label>
          <label class="field">Téléphone<input name="phone" value="${esc(cur.phone || '')}" type="tel" autocomplete="tel"></label>
          <label class="field">Instructions au livreur<input name="note" value="${esc(cur.note || '')}" placeholder="Portail, étage, horaires…"></label>
        </div>
        <p class="form-err" id="addr-err" hidden></p>
        <div style="display:flex;gap:10px;margin-top:16px"><button type="button" class="btn btn-line" id="addr-cancel">Annuler</button><button class="btn btn-dark" style="flex:1">Enregistrer</button></div>
      </form>` : ''}`;
    const f = $('#addr-form');
    if (f) {
      f.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); f.querySelector('input').focus({ preventScroll: true });
      $('#addr-cancel').addEventListener('click', () => { editing = null; draw(); });
      f.addEventListener('submit', (e) => {
        e.preventDefault(); const v = Object.fromEntries(new FormData(f));
        if (!v.label.trim() || !v.line.trim() || !v.name.trim()) { $('#addr-err').textContent = 'Nom de l’adresse, destinataire et adresse sont nécessaires.'; $('#addr-err').hidden = false; return; }
        const acc2 = Account.get();
        if (editing === 'new') acc2.addresses.push({ ...v, id: 'A' + Date.now().toString(36), def: !acc2.addresses.length });
        else acc2.addresses = acc2.addresses.map((x) => (x.id === editing ? { ...x, ...v } : x));
        Account.save(acc2); editing = null; toast('Adresse enregistrée', 'pin'); draw();
      });
    }
  }
  main.addEventListener('click', (e) => {
    const ed = e.target.closest('[data-a-edit]'); if (ed) { editing = ed.dataset.aEdit; draw(); return; }
    const df = e.target.closest('[data-a-def]'); if (df) { const acc = Account.get(); acc.addresses.forEach((x) => { x.def = x.id === df.dataset.aDef; }); Account.save(acc); toast('Adresse par défaut mise à jour', 'pin'); draw(); return; }
    const del = e.target.closest('[data-a-del]');
    if (del) {
      if (!del.dataset.armed) { del.dataset.armed = '1'; del.textContent = 'Confirmer ?'; return; }
      const acc = Account.get(); acc.addresses = acc.addresses.filter((x) => x.id !== del.dataset.aDel); Account.save(acc); toast('Adresse supprimée', 'pin'); draw();
    }
  });
  draw();
}

/* ---------------- Profil & tailles ---------------- */
function profile(main, a) {
  const opt = (list, v) => `<option value="">—</option>${list.map((x) => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}`;
  main.innerHTML = `<div class="acct-title"><h1 class="h2">Profil & tailles</h1><p class="muted">Vos tailles sont présélectionnées sur chaque article et transmises à l’équipe pour vos essayages.</p></div>
    <form class="panel" id="prof-form"><h2>Informations personnelles</h2>
      <div class="fields">
        <label class="field">Prénom<input name="first" value="${esc(a.first)}" autocomplete="given-name" required></label>
        <label class="field">Nom<input name="last" value="${esc(a.last)}" autocomplete="family-name"></label>
        <label class="field">E-mail<input name="email" value="${esc(a.email)}" type="email" readonly aria-describedby="mail-help"></label>
        <label class="field">Mobile<input name="phone" value="${esc(a.phone || '')}" type="tel" autocomplete="tel"></label>
        <label class="field">Date de naissance<input name="birth" value="${esc(a.birth || '')}" type="date"></label>
        <label class="field">N° Carte Album<input value="${esc(a.card)}" readonly></label>
      </div>
      <p class="fine" id="mail-help" style="margin:10px 0 0">Pour changer d’e-mail, un code de vérification sera envoyé à la nouvelle adresse. <button class="link" type="button" data-soon="Changement d’adresse e-mail">Changer d’e-mail</button></p>
      <h2 style="margin-top:28px">Mes tailles</h2>
      <div class="fields sizes-fields">
        <label class="field">Hauts & chemises<select name="top">${opt(['XS', 'S', 'M', 'L', 'XL', 'XXL'], a.sizes.top)}</select></label>
        <label class="field">Robes<select name="dress">${opt(['34', '36', '38', '40', '42', '44', '46'], a.sizes.dress)}</select></label>
        <label class="field">Veste de costume<select name="suit">${opt(['44', '46', '48', '50', '52', '54', '56'], a.sizes.suit)}</select></label>
        <label class="field">Pointure<select name="shoe">${opt(['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'], a.sizes.shoe)}</select></label>
      </div>
      <p class="fine" style="margin:10px 0 0">Entre deux tailles ? <button class="link" type="button" data-open="size">Consultez le guide des tailles</button>.</p>
      <button class="btn btn-dark" style="margin-top:22px">Enregistrer</button>
    </form>
    <div class="panel"><h2>Sécurité</h2><p class="muted" style="margin:0">Votre compte n’a pas de mot de passe : chaque connexion se fait par un code à usage unique envoyé à ${esc(a.email)}. Personne ne peut se connecter sans accès à votre boîte mail.</p>
      <button class="btn btn-line" style="margin-top:14px" data-soon="Déconnexion de tous les appareils">Déconnecter tous mes appareils</button></div>`;
  $('#prof-form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); const acc = Account.get();
    Object.assign(acc, { first: v.first.trim() || acc.first, last: v.last.trim(), phone: v.phone.trim(), birth: v.birth, sizes: { top: v.top, dress: v.dress, suit: v.suit, shoe: v.shoe } });
    Account.save(acc); toast('Profil enregistré — vos tailles seront présélectionnées', 'check');
    $('.acct-hello b').textContent = `${acc.first} ${acc.last}`;
  });
}

/* ---------------- Préférences & confidentialité ---------------- */
function preferences(main, a) {
  const rows = [
    ['orderEmail', 'Confirmation et facture de commande', 'E-mail', true], ['orderSms', 'Suivi : commande prête, colis en route', 'SMS'],
    ['rdvSms', 'Confirmation et rappel des essayages', 'SMS'], ['whatsapp', 'Réponses de la boutique', 'WhatsApp'],
    ['newsEmail', 'Nouveautés, arrivages et ventes privées', 'E-mail'], ['newsSms', 'Ventes privées et offres flash', 'SMS'], ['birthday', 'Offre anniversaire', 'E-mail ou SMS'],
  ];
  main.innerHTML = `<div class="acct-title"><h1 class="h2">Préférences</h1><p class="muted">Choisissez ce que vous recevez, et comment. Vous pouvez changer d’avis à tout moment.</p></div>
    <div class="panel"><h2>Communications</h2>
      ${rows.map(([k, label, ch, locked]) => `<label class="toggle-row"><span><b>${label}</b><span class="muted">${ch}${locked ? ' · obligatoire pour toute commande' : ''}</span></span>
        <input type="checkbox" class="toggle" data-pref="${k}" ${a.prefs[k] ? 'checked' : ''} ${locked ? 'disabled' : ''}></label>`).join('')}
    </div>
    <div class="panel"><h2>Données et confidentialité</h2>
      <div class="priv-row"><div><b>Cookies</b><span class="muted">Mesure d’audience uniquement si vous l’acceptez.</span></div><button class="btn btn-line" data-cookie-open>Gérer</button></div>
      <div class="priv-row"><div><b>Télécharger mes données</b><span class="muted">Profil, adresses, commandes et préférences au format JSON.</span></div><button class="btn btn-line" id="export">Télécharger</button></div>
      <div class="priv-row"><div><b>Supprimer mon compte</b><span class="muted">Vos factures restent conservées 10 ans (obligation légale), le reste est effacé sous 30 jours.</span></div><button class="btn btn-line danger" id="delete">Supprimer</button></div>
      <p class="fine" style="margin:12px 0 0"><a class="link" href="legal.html#confidentialite">Politique de confidentialité</a></p>
    </div>`;
  main.addEventListener('change', (e) => {
    const t = e.target.closest('[data-pref]'); if (!t) return;
    const acc = Account.get(); acc.prefs[t.dataset.pref] = t.checked; Account.save(acc); toast('Préférence enregistrée', 'bell');
  });
  $('#export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(Account.get(), null, 2)], { type: 'application/json' }));
    const l = document.createElement('a'); l.href = url; l.download = 'mes-donnees-album-textile.json'; l.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  $('#delete').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Confirmer la suppression'; return; }
    Account.remove(Account.get()); toast('Compte supprimé', 'user'); setTimeout(() => { location.href = 'index.html'; }, 600);
  });
}

/* ============================================================
   PAGE : SUIVI DE COMMANDE (sans compte)
   ============================================================ */
export function pageTrack() {
  const root = $('#track');
  const demo = demoAccount().orders;
  function lookup(num, contact) {
    const n = num.trim().toUpperCase().replace(/^(\d)/, 'AT-$1');
    const c = contact.trim().toLowerCase().replace(/\s/g, '');
    const acc = Account.get();
    const pool = [...(acc ? acc.orders.map((o) => ({ o, src: 'acct' })) : []), ...GuestOrders.all().map((o) => ({ o, src: 'guest' })), ...demo.map((o) => ({ o, src: 'demo' }))];
    const hit = pool.find((x) => x.o.num === n);
    if (!hit) return null;
    if (hit.src === 'demo' || hit.src === 'acct') return hit;
    const em = (hit.o.contact?.email || '').toLowerCase(), ph = (hit.o.contact?.phone || '').replace(/\s/g, '');
    return c && (c === em || (ph && c === ph)) ? hit : null;
  }
  function show(hit) {
    const o = hit.o;
    const out = $('#track-out');
    const draw = () => { out.innerHTML = `<div class="track-res">${orderDetailHTML(o, hit.src === 'demo' ? 'readonly' : 'track')}</div>
      ${Account.get() ? '' : `<div class="psp-box" style="margin-top:22px">${icon('user')}<div><b style="color:var(--ink)">Retrouvez toutes vos commandes au même endroit</b><br>Avec un espace client, suivez vos colis, retournez un article en 3 clics et cumulez des points. <a class="link" href="compte.html?new=1">Créer mon compte</a></div></div>`}`;
      hydrateLineRenders(out); };
    bindOrderActions(out, () => o, (x) => {
      if (hit.src === 'guest') store.set('at_guest_orders', GuestOrders.all().map((y) => (y.num === x.num ? x : y)));
      if (hit.src === 'acct') { const acc = Account.get(); acc.orders = acc.orders.map((y) => (y.num === x.num ? x : y)); Account.save(acc); }
    }, draw);
    draw(); out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  root.innerHTML = `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a><span>/</span><span>Suivre une commande</span></nav>
    <div class="track-head">
      <div><p class="eyebrow">Sans compte</p><h1 class="h1" style="font-size:clamp(40px,5vw,60px);margin:12px 0 14px">Suivre une commande</h1>
        <p class="lead" style="margin:0">Le numéro de commande figure dans l’e-mail et le SMS de confirmation (il commence par AT-).</p></div>
      <form class="panel" id="track-form" novalidate>
        <div class="fields">
          <label class="field full">N° de commande<input id="tk-num" placeholder="AT-2026-0000" value="${esc(params.get('o') || '')}" autocomplete="off"></label>
          <label class="field full">E-mail ou mobile utilisé pour la commande<input id="tk-contact" placeholder="vous@exemple.fr ou 0694…" autocomplete="email"></label>
        </div>
        <p class="form-err" id="tk-err" hidden></p>
        <button class="btn btn-dark btn-block" style="margin-top:14px">Afficher le suivi</button>
        <p class="fine" style="margin:12px 0 0">Maquette : essayez <button class="link" type="button" data-try="AT-2026-4799">AT-2026-4799</button> (colis en route) ou <button class="link" type="button" data-try="AT-2026-4821">AT-2026-4821</button> (prête en boutique), avec n’importe quel e-mail.</p>
        <p class="fine" style="margin:6px 0 0">Vous avez un compte ? <a class="link" href="compte.html?s=commandes">Mes commandes</a></p>
      </form>
    </div>
    <div id="track-out"></div>`;
  $('#track-form').addEventListener('click', (e) => { const t = e.target.closest('[data-try]'); if (t) { $('#tk-num').value = t.dataset.try; $('#tk-contact').value = 'client@exemple.fr'; $('#track-form').requestSubmit(); } });
  $('#track-form').addEventListener('submit', (e) => {
    e.preventDefault(); const err = $('#tk-err');
    const num = $('#tk-num').value, contact = $('#tk-contact').value;
    if (!num.trim() || !contact.trim()) { err.textContent = 'Indiquez le numéro de commande et l’e-mail (ou le mobile) utilisé.'; err.hidden = false; return; }
    const hit = lookup(num, contact);
    if (!hit) { err.textContent = 'Aucune commande ne correspond. Vérifiez le numéro et l’e-mail, ou écrivez-nous sur WhatsApp.'; err.hidden = false; $('#track-out').innerHTML = ''; return; }
    err.hidden = true; show(hit);
  });
  if (params.get('o')) { const g = GuestOrders.all().find((x) => x.num === params.get('o')); if (g) { $('#tk-contact').value = g.contact?.email || ''; show({ o: g, src: 'guest' }); } }
}
