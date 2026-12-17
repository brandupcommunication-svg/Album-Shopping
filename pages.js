/* ============================================================
   Album Textile — Pages de service (maquette)
   aide.html (FAQ filtrable), magasin.html (formulaire de contact),
   legal.html (sommaire actif), 404.html (recherche).
   BRANCHEMENT : formulaire → Shopify Forms / e-mail de la boutique,
   + événement GA4 « generate_lead » (après consentement cookies).
   ============================================================ */
import { $, $$, params, esc, icon, Account } from './main.js';

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function help() {
  const input = $('#help-q'); const none = $('#help-none');
  const items = $$('#help-list details').map((d) => ({ d, sec: d.closest('.help-sec'), txt: norm(d.textContent) }));
  const run = () => {
    const words = norm(input.value).trim().split(/\s+/).filter((w) => w.length > 1);
    let hits = 0;
    items.forEach((it) => {
      const ok = !words.length || words.every((w) => it.txt.includes(w));
      it.d.hidden = !ok; if (ok) hits++;
      it.d.open = ok && words.length > 0 && words.join('').length >= 3;
    });
    $$('#help-list .help-sec').forEach((s) => { s.hidden = !$$('details', s).some((d) => !d.hidden); });
    none.hidden = hits > 0;
  };
  input.addEventListener('input', run);
  const q = params.get('q'); if (q) { input.value = q; run(); }
  // ouvre la première question de la rubrique ciblée par l’ancre (#livraison, #retours…)
  const openFromHash = () => { const s = location.hash && document.getElementById(location.hash.slice(1)); const d = s && s.querySelector('details'); if (d) d.open = true; };
  openFromHash(); window.addEventListener('hashchange', openFromHash);
}

function storePage() {
  const f = $('#contact-form'); if (!f) return;
  const a = Account.get();
  if (a) { f.name.value = `${a.first} ${a.last}`.trim(); f.email.value = a.email; f.phone.value = a.phone || ''; }
  const sujet = { retour: 'Retour ou échange', commande: 'Commande en cours', essayage: 'Essayage ou retouches' }[params.get('sujet')];
  if (sujet) f.subject.value = sujet;
  if (params.get('o')) f.order.value = params.get('o');
  if (sujet || params.get('o')) setTimeout(() => $('#contact').scrollIntoView({ block: 'start' }), 200);
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#ct-err'); const v = (n) => f[n].value.trim();
    const msg = !v('name') ? 'Indiquez votre nom.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email')) ? 'Vérifiez votre adresse e-mail.' : v('message').length < 5 ? 'Écrivez votre message.' : '';
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    const ref = 'C-' + Math.floor(1000 + Math.random() * 8999);
    f.outerHTML = `<div class="panel ct-done" tabindex="-1">
      <span class="ct-ok">${icon('check')}</span>
      <h2>Message bien reçu</h2>
      <p class="lead" style="margin:0 0 6px">Merci ${esc(v('name').split(' ')[0])}. Nous vous répondons sous 24 h ouvrées à <b>${esc(v('email'))}</b>${v('phone') ? ' ou par téléphone' : ''}.</p>
      <p class="muted" style="margin:0 0 18px">Demande n° ${ref} · ${esc(v('subject'))}${v('order') ? ' · ' + esc(v('order')) : ''}</p>
      <div class="hero-cta"><a class="btn btn-dark" href="aide.html">Voir les questions fréquentes</a><a class="btn btn-line" href="magasin.html#contact">Écrire un autre message</a></div>
      <p class="fine" style="margin:16px 0 0">Maquette : aucun message n’est réellement envoyé.</p></div>`;
    $('.ct-done').focus();
  });
}

function legal() {
  const links = $$('.legal-toc a');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((l) => l.classList.toggle('on', l.hash === '#' + e.target.id));
  }), { rootMargin: '-30% 0px -60% 0px' });
  $$('.legal-sec').forEach((s) => io.observe(s));
}

function notFound() {
  $('#nf-form')?.addEventListener('submit', (e) => {
    e.preventDefault(); const q = $('#nf-q').value.trim();
    location.href = q ? 'boutique.html?q=' + encodeURIComponent(q) : 'boutique.html';
  });
}

export function pageStatic(page) {
  ({ help, store: storePage, legal, notfound: notFound })[page]?.();
}
