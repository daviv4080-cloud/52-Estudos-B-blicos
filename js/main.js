(function () {
  'use strict';
  var cfg = window.SITE_CONFIG || {};

  /* ---------- UTMs ---------- */
  var STORE_KEY = 'utm_params_52estudos';
  function readStored() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function collectUtms() {
    var stored = readStored();
    var params = new URLSearchParams(window.location.search);
    params.forEach(function (v, k) { if (v) stored[k] = v; });
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(stored)); } catch (e) {}
    return stored;
  }
  var utms = collectUtms();

  function withUtms(url) {
    try {
      var u = new URL(url, window.location.href);
      Object.keys(utms).forEach(function (k) { if (utms[k] && !u.searchParams.has(k)) u.searchParams.set(k, utms[k]); });
      return u.toString();
    } catch (e) { return url; }
  }

  function scrollToPlans() {
    var el = document.getElementById('precos');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goCheckout(key) {
    var url = (cfg[key] || '').trim();
    if (!url) {
      closeDownsell();
      scrollToPlans();
      if (window.location.hash !== '#precos') history.replaceState(null, '', '#precos');
      return;
    }
    window.location.href = withUtms(url);
  }

  /* ---------- Pixel e UTMify (só se configurados) ---------- */
  if ((cfg.META_PIXEL_ID || '').trim()) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', cfg.META_PIXEL_ID.trim());
    window.fbq('track', 'PageView');
  }
  if ((cfg.UTMIFY_SCRIPT_URL || '').trim()) {
    var us = document.createElement('script');
    us.src = cfg.UTMIFY_SCRIPT_URL.trim();
    us.async = true;
    us.defer = true;
    us.setAttribute('data-utmify-prevent-xcod-sck', '');
    us.setAttribute('data-utmify-prevent-subids', '');
    document.head.appendChild(us);
  }

  /* ---------- Botões ---------- */
  document.querySelectorAll('[data-scroll-plans]').forEach(function (b) {
    b.addEventListener('click', scrollToPlans);
  });
  document.querySelectorAll('[data-checkout]').forEach(function (b) {
    b.addEventListener('click', function () { goCheckout(b.getAttribute('data-checkout')); });
  });

  /* ---------- Downsell ---------- */
  var pop = document.getElementById('downsell');
  var lastFocus = null;
  function openDownsell() {
    lastFocus = document.activeElement;
    pop.hidden = false;
    document.body.classList.add('locked');
    var first = pop.querySelector('.pop-close');
    if (first) first.focus({ preventScroll: true });
  }
  function closeDownsell() {
    if (pop.hidden) return;
    pop.hidden = true;
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-open-downsell]').forEach(function (b) {
    b.addEventListener('click', openDownsell);
  });
  pop.querySelectorAll('[data-close-downsell]').forEach(function (b) {
    b.addEventListener('click', function () { closeDownsell(); scrollToPlans(); });
  });

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.faq-q').forEach(function (o) {
        o.setAttribute('aria-expanded', 'false');
        document.getElementById(o.getAttribute('aria-controls')).hidden = true;
      });
      if (!open) {
        btn.setAttribute('aria-expanded', 'true');
        document.getElementById(btn.getAttribute('aria-controls')).hidden = false;
      }
    });
  });

  /* ---------- Lightbox das prévias ---------- */
  var pages = [{"src":"img/previa-estudo-02.webp","alt":"Página ampliada do Estudo 02: Comparação e filtros: a armadilha das redes sociais. Texto-base Gálatas 1:10."},{"src":"img/previa-estudo-03.webp","alt":"Página ampliada do Estudo 03: Ansiedade: o que fazer quando a mente não para. Texto-base Filipenses 4:6–7."},{"src":"img/previa-estudo-07.webp","alt":"Página ampliada do Estudo 07: Insegurança e a busca por aprovação. Texto-base 1 Samuel 16:7."},{"src":"img/previa-estudo-14.webp","alt":"Página ampliada do Estudo 14: Escolhendo amizades que aproximam de Deus. Texto-base Provérbios 13:20."},{"src":"img/previa-estudo-17.webp","alt":"Página ampliada do Estudo 17: Quando alguém fica de fora: acolhimento na prática. Texto-base Tiago 2:1–4."},{"src":"img/previa-estudo-24.webp","alt":"Página ampliada do Estudo 24: Lidando com traição e decepção nas amizades. Texto-base Salmo 55:12–14."},{"src":"img/previa-estudo-28.webp","alt":"Página ampliada do Estudo 28: Escola, provas e excelência para a glória de Deus. Texto-base Colossenses 3:23."},{"src":"img/previa-estudo-33.webp","alt":"Página ampliada do Estudo 33: Quando tenho dúvidas sobre a minha fé. Texto-base Marcos 9:24."},{"src":"img/previa-estudo-40.webp","alt":"Página ampliada do Estudo 40: Por que eu estou aqui? Descobrindo propósito em Deus. Texto-base Efésios 2:10."},{"src":"img/previa-estudo-04.webp","alt":"Página ampliada do Estudo 04: Quando o medo tenta travar o meu futuro. Texto-base Josué 1:9."}];
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img');
  var idx = 0;
  function showLb(i) {
    idx = (i + pages.length) % pages.length;
    lbImg.src = pages[idx].src;
    lbImg.alt = pages[idx].alt;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    showLb(i);
    lb.hidden = false;
    document.body.classList.add('locked');
    lb.querySelector('.close').focus({ preventScroll: true });
  }
  function closeLb() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-preview]').forEach(function (b) {
    b.addEventListener('click', function () { openLb(parseInt(b.getAttribute('data-preview'), 10) || 0); });
  });
  lb.querySelector('.close').addEventListener('click', closeLb);
  lb.querySelector('.prev').addEventListener('click', function () { showLb(idx - 1); });
  lb.querySelector('.next').addEventListener('click', function () { showLb(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDownsell(); closeLb(); }
    if (!lb.hidden && e.key === 'ArrowLeft') showLb(idx - 1);
    if (!lb.hidden && e.key === 'ArrowRight') showLb(idx + 1);
  });
})();
