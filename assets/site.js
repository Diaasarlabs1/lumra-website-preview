/* LUMRA site v08 (PROPOSED sample) - shared chrome: header + mega panel, mobile menu, pill bar,
   cart drawer (localStorage), product card renderer, footer. Data: window.LUMRA (data.js). */
(function () {
  'use strict';
  var D = window.LUMRA;
  var S = D.service;
  var CART_KEY = 'lumra_cart_v1';
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOGO = '<svg viewBox="236.253 523.165 607.494 126.058" aria-hidden="true" focusable="false"><path d="M236.253 647.225 L236.253 523.165 L255.071 523.165 L255.071 631.904 L306.191 631.904 L306.191 647.225 Z"/><path d="M424.259 599.599 C424.259 631.239 405.108 649.223 374.800 649.223 C344.161 649.223 326.009 632.738 326.009 600.598 L326.009 523.165 L344.826 523.165 L344.826 596.601 C344.826 621.581 356.152 632.903 374.969 632.903 C393.785 632.903 405.942 620.581 405.942 597.101 L405.942 523.165 L424.259 523.165 Z"/><path d="M516.684 644.060 L476.886 557.968 L474.554 647.225 L457.735 647.225 L462.063 523.165 L479.216 523.165 L523.679 619.914 L568.139 523.165 L584.791 523.165 L589.122 647.225 L571.136 647.225 L568.806 558.967 L529.340 644.060 Z"/><path d="M642.581 538.152 L642.581 585.278 L657.901 585.278 C677.551 585.278 686.710 577.118 686.710 561.798 C686.710 546.978 677.551 538.152 659.068 538.152 L642.581 538.152 M623.764 647.225 L623.764 523.165 L659.068 523.165 C690.041 523.165 706.026 536.321 706.026 560.966 C706.026 578.117 697.533 590.440 681.382 596.268 L693.039 614.919 C701.364 627.741 709.358 634.069 720.515 634.069 L723.678 634.069 L723.678 647.225 C720.515 648.057 716.352 648.724 712.521 648.724 C701.364 648.724 690.207 643.395 681.382 628.907 L663.565 599.599 C661.898 599.766 659.899 599.766 658.069 599.766 L642.581 599.766 L642.581 647.225 Z"/><path d="M809.277 601.930 L788.961 542.814 L768.646 601.930 Z M734.175 647.225 L778.803 523.165 L799.285 523.165 L843.747 647.225 L824.762 647.225 L814.439 617.251 L763.316 617.251 L752.992 647.225 Z"/></svg>';

  // ---------- helpers ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var byCode = {};
  D.products.forEach(function (p) { byCode[p.code] = p; });
  var lineBy = {};
  D.lines.forEach(function (l) { lineBy[l.name] = l; lineBy[l.slug] = l; });
  var concernBy = {};
  D.concerns.forEach(function (c) { concernBy[c.slug] = c; });
  // "Calm Veil" -> "<strong>Calm</strong> Veil"; first word bold (v07 contrast)
  function boldFirst(t) { var i = t.indexOf(' '); return i < 0 ? '<strong>' + esc(t) + '</strong>' : '<strong>' + esc(t.slice(0, i)) + '</strong>' + esc(t.slice(i)); }
  function when(p) { return (p.quand || '').split(',')[0]; }
  function img(o, sizes, cls, eager) {
    if (!o) return '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + o.s + '" srcset="' + o.s + ' ' + o.s.match(/_(\d+)\.webp$/)[1] + 'w, ' + o.l + ' ' + o.w + 'w" sizes="' + sizes + '" width="' + o.w + '" height="' + o.h + '" alt="' + esc(o.alt) + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
  }
  // ---------- offers (P2b, SALES_OFFERS_PREMIUM_PLAN_v02 §3-4). OFF by default: every element renders NOTHING until
  // D.offers (data.js, mirrored in build_data.py) has real values. Dev preview: ?offers=demo (kept for the session,
  // ?offers=off to leave) fills DEMO values and DEMO prices, flagged with a "DEMO" badge. Real prices: D.offers.prices {code: DA}.
  var OFF_DEF = { enabled: false, currency: 'DA', freeDeliveryThreshold: null, gift: { enabled: false, threshold: null, name: '', code: '' }, setSavingPct: null,
    launch: { enabled: false, headline: 'Get first access + a launch gift', whatsapp: '', email: true }, whatsappNumber: '', prices: null };
  var DEMO = false;
  try {
    var qo = new URLSearchParams(location.search).get('offers');
    if (qo === 'demo') sessionStorage.setItem('lumra_offers', 'demo'); if (qo === 'off') sessionStorage.removeItem('lumra_offers');
    DEMO = sessionStorage.getItem('lumra_offers') === 'demo';
  } catch (e) { DEMO = new URLSearchParams(location.search).get('offers') === 'demo'; }
  var O = JSON.parse(JSON.stringify(OFF_DEF)), osrc = D.offers || {};
  Object.keys(osrc).forEach(function (k) { var v = osrc[k]; O[k] = (v && typeof v === 'object' && !Array.isArray(v) && O[k] && typeof O[k] === 'object') ? Object.assign({}, O[k], v) : v; });
  if (DEMO) {   // DEMO ONLY: invented values so Diaa can see P2b. Never real prices or offers.
    var DP = { nettoyant: 2400, 'eau-micellaire': 2200, 'lotion-tonique': 2500, serum: 3900, masque: 2900, creme: 3600, 'protection-solaire': 3800, shampooing: 2600 };
    O.enabled = true; O.freeDeliveryThreshold = 6000; O.gift = { enabled: true, threshold: 6000, name: 'Cica Recovery Serum mini', code: 'AD01' }; O.setSavingPct = 10;
    O.launch = Object.assign({}, O.launch, { enabled: true }); O.prices = {};
    D.products.forEach(function (p) { O.prices[p.code] = DP[p.type] || 3000; });
  }
  var ON = !!O.enabled;
  function price(p) { return ON && O.prices && O.prices[p.code] ? O.prices[p.code] : null; }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0' + O.currency; }
  function launchOn() { return ON && O.launch && O.launch.enabled; }
  // "Notify me": opens the launch-list capture when P2b is on; otherwise a real link to the routine finder (never a dead button)
  function notifyHTML() { return '<a class="notify" href="index.html#routine" data-notify>Notify me</a>'; }
  function priceHTML(p) { var pr = price(p); return pr ? '<span class="price has">' + money(pr) + '</span>' : '<span class="price">Pay on delivery</span>' + notifyHTML(); }
  function setPriceHTML(codes) {   // "Set of 3: X DA · separately Y DA", only with real prices + a saving % (renders nothing otherwise)
    if (!ON || !O.setSavingPct || !codes || codes.length < 2) return '';
    var ps = codes.map(function (c) { return price(byCode[c]); }); if (ps.some(function (x) { return !x; })) return '';
    var y = ps.reduce(function (a, b) { return a + b; }, 0), x = Math.round(y * (1 - O.setSavingPct / 100) / 10) * 10;
    return '<p class="setp">Set of ' + codes.length + ': <b>' + money(x) + '</b> · separately ' + money(y) + '</p>';
  }
  // a routine for one concern, by step (cleanse / treat / protect; shampoos for hair), max 3
  function routineFor(slug) {
    var c = concernBy[slug]; if (!c) return [];
    var list = D.products.filter(function (p) { return p.concerns.indexOf(slug) >= 0; });
    if (c.group === 'Hair') return list.slice(0, 3).map(function (p) { return ['Wash', p]; });
    var steps = [['Cleanse', ['nettoyant', 'eau-micellaire']], ['Treat', ['serum', 'masque', 'lotion-tonique']], ['Protect', ['protection-solaire', 'creme']]], used = [], out = [];
    steps.forEach(function (st) { var x = list.filter(function (p) { return st[1].indexOf(p.type) >= 0 && used.indexOf(p) < 0; })
      .sort(function (a, b) { return (b.spf ? 1 : 0) - (a.spf ? 1 : 0); })[0];
      if (x) { used.push(x); out.push([st[0] === 'Protect' && !x.spf ? 'Moisturise' : st[0], x]); } });
    list.forEach(function (p) { if (out.length < 3 && used.indexOf(p) < 0) { used.push(p); out.push([p.typeLabel, p]); } });
    return out.slice(0, 3);
  }

  function hoverImg(p) { return (p.img.stills && p.img.stills[0]) || p.img.box || null; }

  // pack on a brand surface, scaled from its bounding box so every pack has the same visual height.
  // fill = share of the frame height the pack occupies; frame aspect = w/h of the frame.
  function pack(p, sizes, fill, frameAspect, eager) {
    var o = p.img.pack, bb = o.bb || [0, 0, 1, 1], ar = o.w / o.h;
    var hPct = fill / bb[3] * 100;                       // rendered image height, % of frame height
    var wPct = hPct * ar / frameAspect;                  // rendered image width, % of frame width
    var top = 50 - (bb[1] + bb[3] / 2) * hPct, left = 50 - (bb[0] + bb[2] / 2) * wPct;
    return '<img class="pack' + (o.cutout ? '' : ' mx') + '" style="height:' + hPct.toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;top:' + top.toFixed(2) + '%;left:' + left.toFixed(2) + '%" src="' + o.s + '" srcset="' + o.s + ' ' + o.s.match(/_(\d+)\.webp$/)[1] + 'w' + (o.s === o.l ? '' : ', ' + o.l + ' ' + o.w + 'w') + '" sizes="' + sizes + '" width="' + o.w + '" height="' + o.h + '" alt="' + esc(o.alt) + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
  }
  function lineIcon(line, tone, size) {
    var l = lineBy[line]; size = size || 16;
    return '<img class="li-ico" src="' + (tone === 'ivory' ? l.icon_ivory : l.icon_olive) + '" alt="" width="' + size + '" height="' + Math.round(size * 1.28) + '">';
  }
  function card(p, opt) {
    opt = opt || {};
    var feat = !!opt.feat;   // "Start here" anchor (plan §5.1): larger, benefit line, first in the rail and the shop grid
    var sizes = opt.sizes || '(max-width:860px) 40vw, 18vw';
    var pf = 'assets/img/premium/' + p.code + '_premium_';   // Diaa's final 3:4 premium visual (All-52 selections, 2026-11-11)
    var still = { s: pf + '540.webp', l: pf + '900.webp', w: 900, h: 1200, alt: 'LUMRA ' + p.name + ', ' + p.size + ', styled on stone and driftwood' };
    var url = 'product.html?id=' + p.code;
    return '<article class="pc' + (feat ? ' feat' : '') + '">' +
      '<div class="pc-img">' + pack(p, sizes, 0.6, 0.75) + (still ? img(still, '(max-width:860px) 46vw, 23vw', 'alt') : '') + '</div>' +
      '<div class="pc-meta">' + (feat ? '<p class="feat-k micro">Start here</p>' : '') + '<p class="pc-line micro">' + lineIcon(p.line) + '<span>' + esc(p.line) + '</span></p>' +
      '<h3><a href="' + url + '">' + esc(p.name) + '</a></h3>' +
      '<p class="pc-ben">' + esc(feat ? (p.subtitle || p.benefit) : p.benefit) + '</p>' +
      '<div class="pc-foot"><p class="pc-sz"><span class="sz">' + esc(p.size) + '</span><span class="pr">' + priceHTML(p) + '</span></p>' +
      '<button class="pc-add" type="button" data-add="' + p.code + '" aria-label="Add ' + esc(p.name) + ' to cart"><span class="t">Add</span><span class="pl" aria-hidden="true">+</span></button>' +
      '</div></div></article>';
  }

  // ---------- focus trap ----------
  var trapStack = [];
  function trap(el, onClose) {
    var prev = document.activeElement;
    trapStack.push({ el: el, prev: prev, onClose: onClose });
    setTimeout(function () { var f = focusables(el)[0]; if (f) f.focus(); }, 60);
  }
  function untrap(el) {
    for (var i = trapStack.length - 1; i >= 0; i--) {
      if (trapStack[i].el === el) { var t = trapStack.splice(i, 1)[0]; if (t.prev && t.prev.focus) t.prev.focus(); return; }
    }
  }
  function focusables(el) {
    return $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', el).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
  }
  document.addEventListener('keydown', function (e) {
    var top = trapStack[trapStack.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { top.onClose(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(top.el); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // ---------- chrome ----------
  var TYPES_NAV = D.types;
  function megaHTML() {
    var c = D.concerns.map(function (x) { return '<li><a href="shop.html?concern=' + x.slug + '"><span>' + esc(x.name) + '</span></a></li>'; }).join('');
    var t = TYPES_NAV.map(function (x) { return '<li><a href="shop.html?type=' + x.slug + '"><span>' + esc(x.label) + '</span></a></li>'; }).join('');
    var l = D.lines.map(function (x) { return '<li><a href="shop.html?line=' + x.slug + '"><img class="ico" src="' + x.icon_olive + '" alt="" width="22" height="22"><span>' + esc(x.name) + '</span></a></li>'; }).join('');
    var f = byCode.LT02.img.stills[0];
    return '<div class="g">' +
      '<div class="c1"><h2 class="micro">(01) By concern</h2><ul>' + c + '</ul></div>' +
      '<div class="c2"><h2 class="micro">(02) By step</h2><ul>' + t + '</ul><p class="all"><a class="link micro arrow" href="shop.html">All products (' + D.products.length + ')</a></p></div>' +
      '<div class="c3"><h2 class="micro">(03) Collections</h2><ul>' + l + '</ul></div>' +
      '<div class="c4"><a class="feat" href="index.html#routine"><img src="' + f.s + '" width="' + f.w + '" height="' + f.h + '" alt="' + esc(f.alt) + '" loading="lazy"><p class="lead"><strong>Find</strong> my routine</p><p class="small muted">' + esc(D.routine.intro) + '</p></a></div>' +
      '</div>';
  }
  function mobileHTML() {
    var c = D.concerns.map(function (x) { return '<a href="shop.html?concern=' + x.slug + '">' + esc(x.name) + '</a>'; }).join('');
    var t = TYPES_NAV.map(function (x) { return '<a href="shop.html?type=' + x.slug + '">' + esc(x.label) + '</a>'; }).join('');
    var l = D.lines.map(function (x) { return '<a href="shop.html?line=' + x.slug + '">' + esc(x.name) + '</a>'; }).join('');
    return '<div class="mnav-top"><a href="index.html" aria-label="LUMRA, home">' + LOGO + '</a><button class="x" type="button" data-close-menu aria-label="Close the menu">✕</button></div>' +
      '<nav aria-label="Main menu"><button class="big" type="button" aria-expanded="false" aria-controls="mshop" id="mshopBtn"><span><b>Shop</b></span><span class="chev" aria-hidden="true">↓</span></button>' +
      '<div class="sub" id="mshop" hidden><h3 class="micro">By concern</h3>' + c + '<h3 class="micro">By step</h3>' + t + '<h3 class="micro">Collections</h3>' + l + '<p style="margin-top:14px"><a class="link micro arrow" href="shop.html">All products</a></p></div>' +
      '<a class="big" href="index.html#routine">Find my routine</a><a class="big" href="index.html#maison">The house</a><a class="big" href="index.html#guides">Guides</a></nav>' +
      '<div class="foot-m micro"><div class="lang-m"><a href="#" lang="fr">FR</a> · <a href="#" aria-current="true" lang="en">EN</a> · <a href="#" lang="ar">AR</a></div><span>' + esc(S.cod_title) + '</span></div>';
  }
  function chrome() {
    var page = document.body.dataset.page;
    var top = document.createElement('header');
    top.className = 'top tone-light';
    top.innerHTML = '<div class="top-in">' +
      '<a class="logo" href="index.html" aria-label="LUMRA, home">' + LOGO + '</a>' +
      '<nav class="nav micro" aria-label="Main"><ul>' +
      '<li><button type="button" id="shopBtn" aria-expanded="false" aria-controls="mega">Shop <span class="chev" aria-hidden="true">↓</span></button></li>' +
      '<li><a href="index.html#routine">Find my routine</a></li><li><a href="index.html#maison">The house</a></li><li><a href="index.html#guides">Guides</a></li></ul></nav>' +
      '<div class="tools micro"><div class="lang" aria-label="Language"><a href="#" lang="fr">FR</a><a href="#" aria-current="true" lang="en">EN</a><a href="#" lang="ar">AR</a></div>' +
      '<button class="cart-btn" type="button" id="cartBtn" aria-controls="drawer" aria-expanded="false"><span>Cart</span><span class="n"><span id="cartN">0</span></span></button>' +
      '<button class="burger" type="button" id="burger" aria-label="Open the menu" aria-expanded="false" aria-controls="mnav"><svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M0 1h22M0 11h22" stroke="currentColor" stroke-width="1.6"/></svg></button></div></div>';
    var skip = '<a class="skip" href="#main">Skip to content</a>';
    document.body.insertAdjacentHTML('afterbegin', skip + '<div class="bezel" aria-hidden="true"></div>');
    document.body.insertBefore(top, document.body.children[2]);
    document.body.insertAdjacentHTML('beforeend',
      '<div class="mega" id="mega" role="region" aria-label="Shop">' + megaHTML() + '</div>' +
      '<div class="scrim" id="scrim"></div>' +
      '<div class="mnav" id="mnav" role="dialog" aria-modal="true" aria-label="Menu">' + mobileHTML() + '</div>' +
      (page === 'product' ? '' : '') +
      '<nav class="bar micro" id="bar" aria-label="Shortcuts"><a class="bar-r" href="index.html#routine"><span class="bdots" aria-hidden="true"><i></i><i></i><i></i></span><span class="roll"><span class="r1">Find my routine</span><span class="r2" aria-hidden="true">Find my routine</span></span></a><a class="bar-s" href="shop.html"><span>Shop</span><span class="bcnt" id="barN" hidden></span></a></nav>' +
      nudgeHTML() +
      '<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drTitle"><div class="dr-head"><h2 id="drTitle"><b>Your</b> cart</h2><button class="x" type="button" data-close-drawer aria-label="Close the cart">✕</button></div><div class="dr-body" id="drBody"></div><div class="dr-foot" id="drFoot"></div></aside>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>');
    if (document.body.dataset.footer !== 'none') document.body.insertAdjacentHTML('beforeend', footerHTML());
  }
  // ---------- smart nudge (non-modal card above the pill). Honest content only: no discount, timer or urgency. ----------
  var NUDGE_CHIPS = ['acne', 'dryness', 'sensitivity', 'hyperpigmentation'];
  var NUDGE_ASK = { acne: 'Acne-prone skin?', aging: 'Signs of ageing?', hyperpigmentation: 'Dark spots?', dullness: 'Dull complexion?', dryness: 'Dry skin?',
    sensitivity: 'Sensitive skin?', 'sun-damage': 'Sun protection?', 'hair-loss': 'Hair loss?', dandruff: 'Dandruff?', 'oily-scalp': 'Oily scalp?' };
  function nudgeHTML() {   // minimal card (Diaa: the first version was "too crowded"): motif, headline, one sentence, one button, close
    return '<aside class="nudge" id="nudge" role="dialog" aria-modal="false" aria-labelledby="nuT" hidden>' +
      '<button class="nx" type="button" id="nuX" aria-label="Close the suggestion">✕</button>' +
      '<span class="nmot" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<h2 id="nuT">Not sure where to start?</h2><p class="nl" id="nuL">3 questions. Your morning and evening routine.</p>' +
      '<a class="nbtn" id="nuGo" href="index.html#routine">Find my routine →</a></aside>' +
      '<p class="vh" id="nuLive" aria-live="polite"></p>';
  }

  function footerHTML() {
    var col = function (t, links) { return '<div class="foot-col"' + (t === 'Help' ? ' data-help' : '') + '><h2 class="micro">' + t + '</h2><ul>' + links.map(function (l) { return '<li><a href="' + l[1] + '"' + (l[2] ? ' data-todo="' + l[2] + '"' : '') + '>' + l[0] + '</a></li>'; }).join('') + '</ul></div>'; };
    var ph = D.diaa['01'];   // ONE landscape photo, shown whole in its own row; no text on it
    return '<footer class="foot" data-tone="dark">' +
      '<div class="foot-photo wrap" data-tone="light"><figure class="fph" data-reveal>' + img(ph, '(max-width:860px) 92vw, 92vw') + '</figure></div>' +
      '<div class="foot-in g">' +
      col('Shop', [['All products', 'shop.html'], ['By concern', 'shop.html?concern=sensitivity'], ['By step', 'shop.html?type=serum'], ['Collections', 'index.html#collections'], ['Find my routine', 'index.html#routine']]) +
      col('Help', [['Track an order', '#', 'track'], ['Verify a batch', '#', 'batch'], ['Delivery', '#', 'delivery'], ['FAQ', '#', 'faq']].concat(O.whatsappNumber ? [['WhatsApp', 'https://wa.me/' + String(O.whatsappNumber).replace(/\D/g, '')]] : [])) +
      col('The house', [['About LUMRA', 'index.html#maison'], ['Ingredients', '#', 'ingredients'], ['Guides', 'index.html#guides'], ['Instagram', '#', 'instagram']]) +
      '<div class="foot-col foot-svc"><h2 class="micro">Language</h2><p class="foot-lang micro"><a href="#" lang="fr">FR</a><a href="#" aria-current="true" lang="en">EN</a><a href="#" lang="ar">AR</a></p>' +
      '<p class="foot-line">' + esc(S.cod_title) + ' · ' + esc(S.ship_title) + '<br>' + esc(S.fees) + '.</p></div>' +
      '</div>' +
      '<div class="foot-word wrap">' + LOGO.replace('<svg ', '<svg class="mark" role="img" aria-label="LUMRA" ').replace(' aria-hidden="true" focusable="false"', '') + '</div>' +
      '<div class="legal micro"><span>© 2026 LUMRA · lumralab.com</span><span>' + esc(D.brand.tagline) + '</span></div></footer>';
  }

  // ---------- header tone (light/dark) from the section under it ----------
  function toneLoop() {
    var top = $('.top');
    var y = 10 + 36, ticking = false;
    function upd() {
      ticking = false;
      var tone = 'light', secs = $$('[data-tone]');
      var ink = '';
      for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { tone = secs[i].dataset.tone; ink = secs[i].dataset.ink || ''; } }
      top.style.color = ink;   // a section may set its own header ink (e.g. Biome Balance blue)
      barTone();
      top.classList.toggle('tone-dark', tone === 'dark'); top.classList.toggle('tone-light', tone !== 'dark');
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd); addEventListener('load', upd); upd();
    return upd;
  }

  // ---------- pill bar tone: re-tones by the section under it (like the header) ----------
  function barTone() {
    var bar = $('#bar'); if (!bar) return;
    var hero = document.getElementById('hero');
    var off = !!hero && hero.getBoundingClientRect().bottom > innerHeight - 4;   // still inside the pinned hero
    var fx = document.getElementById('fx'); if (fx) { var fr = fx.getBoundingClientRect(); if (fr.top < innerHeight * .8 && fr.bottom > innerHeight * .2) off = true; }   // hidden over the routine finder (plan §5.4)
    if (bar.classList.contains('off') !== off) {
      bar.classList.toggle('off', off); bar.setAttribute('aria-hidden', off ? 'true' : 'false');
      [].forEach.call(bar.querySelectorAll('a'), function (a) { if (off) a.setAttribute('tabindex', '-1'); else a.removeAttribute('tabindex'); });
      if (off && window.LUMRA_NUDGE) window.LUMRA_NUDGE.hide();
    }
    var r = bar.getBoundingClientRect(), y = r.top + r.height / 2, x = innerWidth / 2;
    var stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    var el = null;
    for (var i = 0; i < stack.length; i++) { if (!stack[i].closest('#bar,.nudge,.bezel,.top,.toast,.drawer,.sheet,.scrim,.sticky-atc')) { el = stack[i]; break; } }
    var sec = el && el.closest('[data-tone]'), ink = sec && sec.dataset.ink;
    var bg = null, n = el;
    while (n && n !== document.documentElement) { var c = getComputedStyle(n).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') { bg = c; break; } n = n.parentElement; }
    // tone from the ACTUAL surface under the pill (luminance), not from the header's data-tone: robust for pinned sections
    // whose colour changes per state (collections) and for photo sections (falls back to the section surface)
    var tone = 'light';
    if (bg) { var v = bg.match(/\d+(\.\d+)?/g).slice(0, 3).map(function (x) { x = x / 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
      tone = (.2126 * v[0] + .7152 * v[1] + .0722 * v[2]) < .3 ? 'dark' : 'light'; }
    var st = bar.style, nu = $('#nudge');
    if (ink) { st.setProperty('--b-bg', ink); st.setProperty('--b-fg', '#F4F2E9'); st.setProperty('--s-bg', '#F4F2E9'); st.setProperty('--s-fg', ink); }
    else if (tone === 'dark') {   // ivory pill, dark text; the Shop segment takes the section's own surface as its accent
      st.setProperty('--b-bg', '#F4F2E9'); st.setProperty('--b-fg', '#282D01'); st.setProperty('--s-bg', bg || '#282D01'); st.setProperty('--s-fg', '#F4F2E9');
    } else { st.setProperty('--b-bg', '#282D01'); st.setProperty('--b-fg', '#F4F2E9'); st.setProperty('--s-bg', '#F4F2E9'); st.setProperty('--s-fg', '#282D01'); }
    if (nu) ['--b-bg', '--b-fg', '--s-bg', '--s-fg'].forEach(function (k) { nu.style.setProperty(k, st.getPropertyValue(k)); });
  }

  // ---------- smart nudge ----------
  function nudgeInit() {
    var el = $('#nudge'); if (!el) return null;
    var KEY = 'lumra_nudge_v2', shown = false, closeT;
    try { shown = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked: show at most once per page view */ }
    var page = document.body.dataset.page, q = new URLSearchParams(location.search);
    function content(ctx) {
      var t = 'Not sure where to start?', l = '3 questions. Your morning and evening routine.', pre = null;
      if (ctx && ctx.concern && concernBy[ctx.concern]) { pre = ctx.concern; t = NUDGE_ASK[pre] + ' Start here.'; }
      else if (page === 'product') {
        var id = (q.get('id') || 'AD01').toUpperCase(), p = byCode[id];
        if (p) { t = 'Complete your routine.'; l = '3 questions to find what pairs with ' + p.name + '.'; }
      } else if (page === 'shop' && q.get('concern') && concernBy[q.get('concern')]) { pre = q.get('concern'); t = NUDGE_ASK[pre] + ' Start here.'; }
      $('#nuT').textContent = t; $('#nuL').textContent = l;
      $('#nuGo').href = pre ? 'index.html?rf=' + pre + '#routine' : 'index.html#routine';
    }
    function show(ctx, force) {
      if (document.getElementById('cons') || !free(HARD)) return;   // never on top of the consent banner, trust, guides, footer
      if (inFinder || (shown && !force) || $('#bar').classList.contains('off') || $('#drawer').classList.contains('open') || $('#mnav').classList.contains('open')) return;
      shown = true; try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
      content(ctx); el.hidden = false; track('overlay_shown', { id: 'nudge' });
      requestAnimationFrame(function () { el.classList.add('open'); });
      $('#nuLive').textContent = 'Suggestion: ' + $('#nuT').textContent;   // announced, focus is not moved
    }
    // auto-show only where the area under the card is empty (plan §4/§5.7): never over trust, guides, the finder,
    // the cart or any product/card grid. Samples the card's future rect with elementsFromPoint.
    var BUSY = '.seq,.trust,#guides,.gd,.marquee,#routine,#fx,.cards,.hrl,.hrl-all,.pc,.coll-idx,.cxpills,.cxp,.acards,.drawer,.seq .card,.pairs,.rrow,.cap,.plp-head,.foot';
    // P1 (CRO R3): never over the trust band, the guides or the footer, auto OR manual; an open card leaves when they arrive
    var HARD = '.trust,#guides,.gd,.foot';
    function free(sel) {
      sel = sel || BUSY;
      var w = Math.min(340, innerWidth - 40), h = 230, bottom = innerHeight - (innerWidth <= 860 ? 84 : 90), x0 = innerWidth / 2 - w / 2, y0 = bottom - h;
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        var st = document.elementsFromPoint(x0 + w * (i + .5) / 3, y0 + h * (j + .5) / 3);
        for (var k = 0; k < st.length; k++) { var n = st[k]; if (n.closest('#bar,.nudge,.bezel,.top,.toast,.cons')) continue; if (n.closest(sel)) return false; break; }
      }
      return true;
    }
    function autoShow(ctx) { if (shown || !free() || (window.LUMRA_CAP && window.LUMRA_CAP.isOpen())) return false; show(ctx); autoOpen = true; return true; }
    // an auto-opened card steps away as soon as the area under it fills up (cards, collections, trust, guides ...)
    var autoOpen = false, cT = false;
    addEventListener('scroll', function () { if (el.hidden || cT) return; cT = true; requestAnimationFrame(function () { cT = false; if (el.hidden) return; if ((autoOpen && !free()) || !free(HARD)) { autoOpen = false; hide(); } }); }, { passive: true });
    function hide() { clearTimeout(closeT); if (el.hidden) return; el.classList.remove('open'); setTimeout(function () { if (!el.classList.contains('open')) el.hidden = true; }, REDUCE ? 0 : 450); }
    $('#nuX').addEventListener('click', function () { track('overlay_dismiss', { id: 'nudge' }); hide(); });
    // never over the routine finder itself (Diaa 2026-11-11: "hide it"): close it when the finder is on screen
    var inFinder = false, fxEl = document.getElementById('fx');
    if (fxEl && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { inFinder = es[0].isIntersecting; if (inFinder) hide(); }, { threshold: 0.15 }).observe(fxEl);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.hidden) { track('overlay_dismiss', { id: 'nudge' }); hide(); } });
    $('#nuGo').addEventListener('click', function (e) {   // on the home page, open the finder in place
      if (!window.LUMRA_RF) return;
      var k = new URL(this.href).searchParams.get('rf'); e.preventDefault(); hide();
      if (k) window.LUMRA_RF.start(k); else document.getElementById('routine').scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth' });
    });
    // MANUAL trigger (Diaa): hover / focus on the 3-dot indicator or the "Find my routine" segment opens the card at once
    // (no session limit); it stays open while the pointer is over the pill or the card and closes 400 ms after leaving.
    var bar = $('#bar'), seg = bar.querySelector('.bar-r'), dots = bar.querySelector('.bdots');
    function keep() { clearTimeout(closeT); }
    function later() { clearTimeout(closeT); closeT = setTimeout(hide, 400); }
    seg.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') { keep(); if (el.hidden || !el.classList.contains('open')) show(null, true); } });
    seg.addEventListener('focus', function () { keep(); show(null, true); });
    [bar, el].forEach(function (n) { n.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') keep(); }); n.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') later(); }); });
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget) && e.relatedTarget !== seg) later(); });
    seg.addEventListener('blur', function (e) { if (!el.contains(e.relatedTarget)) later(); });
    // touch: a tap on the dots toggles the card; a tap on the label still goes to the routine finder
    dots.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (!el.hidden && el.classList.contains('open')) hide(); else show(null, true);
    });
    // AUTOMATIC triggers (once per session): past the collections section, ~35 s on the page (retries while the pill is
    // hidden, e.g. during the hero), or a 2 s hover on a concern line
    setTimeout(function auto() { if (shown) return; if ($('#bar').classList.contains('off') || $('#drawer').classList.contains('open') || !autoShow(null)) setTimeout(auto, 4000); }, 35000);
    var coll = document.getElementById('collections');
    var sT = false;
    if (coll) addEventListener('scroll', function () { if (shown || sT) return; sT = true; requestAnimationFrame(function () { sT = false; if (coll.getBoundingClientRect().bottom < 0) autoShow(null); }); }, { passive: true });
    var ht;
    document.addEventListener('mouseover', function (e) { var t = e.target.closest('.cx'); if (!t || shown) return; clearTimeout(ht); ht = setTimeout(function () { autoShow({ concern: new URL(t.href).searchParams.get('concern') }); }, 2000); });
    document.addEventListener('mouseout', function (e) { if (e.target.closest('.cx')) clearTimeout(ht); });
    var api = { show: show, hide: hide, auto: autoShow, isOpen: function () { return !el.hidden && el.classList.contains('open'); } };
    window.LUMRA_NUDGE = api;
    return api;
  }

  // ---------- mega ----------
  function megaInit() {
    var btn = $('#shopBtn'), mega = $('#mega'), scrim = $('#scrim'), top = $('.top'), t, byHover = false;
    function set(open) {
      btn.setAttribute('aria-expanded', open); mega.classList.toggle('open', open); scrim.classList.toggle('on', open); top.classList.toggle('open', open);
    }
    btn.addEventListener('click', function () { var open = btn.getAttribute('aria-expanded') === 'true'; set(byHover ? true : !open); byHover = false; });
    if (matchMedia('(hover:hover)').matches) {
      [btn.parentNode, mega].forEach(function (el) {
        el.addEventListener('mouseenter', function () { clearTimeout(t); if (btn.getAttribute('aria-expanded') !== 'true') byHover = true; set(true); });
        el.addEventListener('mouseleave', function () { t = setTimeout(function () { set(false); byHover = false; }, 180); });
      });
    }
    scrim.addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mega.classList.contains('open')) { set(false); btn.focus(); } });
    mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== btn) set(false); });
  }

  // ---------- mobile menu ----------
  function menuInit() {
    var b = $('#burger'), m = $('#mnav');
    function close() { m.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; untrap(m); }
    b.addEventListener('click', function () { m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; trap(m, close); });
    $('[data-close-menu]', m).addEventListener('click', close);
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').indexOf('#') > 0 || a.getAttribute('href').indexOf('shop') === 0) close(); }); });
    var sb = $('#mshopBtn'), sub = $('#mshop');
    sb.addEventListener('click', function () { var o = sb.getAttribute('aria-expanded') !== 'true'; sb.setAttribute('aria-expanded', o); sub.hidden = !o; });
  }

  // ---------- cart ----------
  function load() { try { var c = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); return Array.isArray(c) ? c.filter(function (i) { return byCode[i.code] && i.qty > 0; }) : []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) { /* storage blocked: cart lives for this page only */ } }
  var cart = load();
  function count() { return cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function add(code, qty, origin) {
    qty = qty || 1;
    track('add_to_cart', { code: code, origin: origin || 'card', qty: qty });
    var found = cart.filter(function (i) { return i.code === code; })[0];
    cart = found ? cart.map(function (i) { return i.code === code ? { code: code, qty: Math.min(9, i.qty + qty) } : i; }) : cart.concat([{ code: code, qty: qty }]);
    save(cart); renderCart(); toast(byCode[code].name + ' added to cart');
  }
  function setQty(code, q) {
    cart = q <= 0 ? cart.filter(function (i) { return i.code !== code; }) : cart.map(function (i) { return i.code === code ? { code: code, qty: Math.min(9, q) } : i; });
    save(cart); renderCart();
  }
  // complete your routine: 1-2 products that share a concern, a different step from what is in the cart
  function crossSell2() {
    var inCart = cart.map(function (i) { return i.code; }), cs = {}, types = {};
    inCart.forEach(function (c) { byCode[c].concerns.forEach(function (k) { cs[k] = 1; }); types[byCode[c].type] = 1; });
    var pool = D.products.filter(function (p) { return inCart.indexOf(p.code) < 0 && p.concerns.some(function (k) { return cs[k]; }); });
    pool.sort(function (a, b) { return (types[a.type] ? 1 : 0) - (types[b.type] ? 1 : 0) || a.typeOrder - b.typeOrder; });
    var out = [], seenT = {};
    pool.forEach(function (p) { if (out.length < 2 && !seenT[p.type] && !types[p.type]) { seenT[p.type] = 1; out.push(p); } });
    if (!out.length && pool[0]) out.push(pool[0]);
    return out;
  }
  function subtotal() { var t = 0, ok = !!cart.length; cart.forEach(function (i) { var pr = price(byCode[i.code]); if (!pr) ok = false; else t += pr * i.qty; }); return ok ? t : null; }
  var lastPct = 0;
  function renderCart() {
    var n = count();
    $('#cartN').textContent = n;
    var bn = $('#barN'); if (bn) { bn.textContent = n; bn.hidden = !n; bn.setAttribute('aria-label', n + ' in cart'); }
    $('#cartBtn').setAttribute('aria-label', 'Cart, ' + n + ' item' + (n > 1 ? 's' : ''));
    var body = $('#drBody'), foot = $('#drFoot');
    if (!cart.length) {
      body.innerHTML = '<div class="dr-empty"><p>Your cart is <strong>empty</strong>.</p><a class="btn" href="shop.html">Visit the shop</a><a class="link micro arrow" href="index.html#routine">Find my routine</a></div>';
      foot.innerHTML = ''; return;
    }
    var tot = subtotal(), html = '';
    // (P2b) free-delivery progress line: renders nothing unless a threshold AND real prices exist
    if (ON && O.freeDeliveryThreshold && tot != null) {
      var left = O.freeDeliveryThreshold - tot, pct = Math.min(100, tot / O.freeDeliveryThreshold * 100);
      html += '<div class="dr-prog' + (left <= 0 ? ' done' : '') + '"><p>' + (left > 0 ? 'Add <b>' + money(left) + '</b> for free delivery' : '<b>Free delivery unlocked</b>') + '</p><span class="trk"><i style="width:' + lastPct.toFixed(1) + '%" data-w="' + pct.toFixed(1) + '"></i></span></div>';
      lastPct = pct;
    }
    // (P2b) gift line, auto-shown at the threshold
    if (ON && O.gift && O.gift.enabled && O.gift.threshold && O.gift.name && tot != null && tot >= O.gift.threshold)
      html += '<p class="dr-gift">Complimentary <b>' + esc(O.gift.name) + '</b> with orders over ' + money(O.gift.threshold) + '</p>';
    html += cart.map(function (i) {
      var p = byCode[i.code], pr = price(p);
      return '<div class="dr-item"><a class="thumb" href="product.html?id=' + p.code + '" tabindex="-1">' + pack(p, '76px', 0.78, 0.8) + '</a>' +
        '<div><p class="micro muted pc-line">' + lineIcon(p.line, 'olive', 14) + '<span>' + esc(p.line) + '</span></p><h3>' + esc(p.name) + '</h3><p class="small muted">' + esc(p.size) + (pr ? ' · ' + money(pr) : '') + '</p>' +
        '<div class="row"><div class="qty" role="group" aria-label="Quantity ' + esc(p.name) + '"><button type="button" data-q="' + p.code + '" data-d="-1" aria-label="Remove one">−</button><output aria-live="polite">' + i.qty + '</output><button type="button" data-q="' + p.code + '" data-d="1" aria-label="Add one">+</button></div>' +
        '<button class="rm" type="button" data-rm="' + p.code + '">Remove</button></div></div></div>';
    }).join('');
    var xs = crossSell2();
    if (xs.length) html += '<div class="dr-x"><p class="micro">Complete your routine</p><ul>' + xs.map(function (x) {
        return '<li><span class="thumb">' + pack(x, '56px', 0.78, 0.8) + '</span><span><span class="micro muted">' + esc(x.typeLabel) + '</span><a href="product.html?id=' + x.code + '">' + esc(x.name) + '</a></span></li>'; }).join('') + '</ul>' +
      '<button class="btn" type="button" data-adds="' + xs.map(function (x) { return x.code; }).join(',') + '">' + (xs.length > 1 ? 'Add both' : 'Add') + '</button></div>';
    body.innerHTML = html;
    var bi = $('.dr-prog i', body); if (bi) requestAnimationFrame(function () { requestAnimationFrame(function () { bi.style.width = bi.dataset.w + '%'; }); });
    foot.innerHTML = '<p class="dr-sum"><span>' + (tot != null ? 'Subtotal' : 'Payment') + '</span><span>' + (tot != null ? money(tot) : 'Pay on delivery') + '</span></p>' +
      '<button class="btn full" type="button" id="checkout">Confirm my order — pay on delivery</button>' +
      (O.whatsappNumber ? '<a class="btn ghost full" href="' + waCart() + '" target="_blank" rel="noopener">Order on WhatsApp</a>' : '') +
      '<p class="dr-svc">' + esc(S.fees) + '. ' + esc(S.confirm) + '</p>';
    $('#checkout').addEventListener('click', checkoutForm);
  }
  function waCart() {
    var t = 'Hello LUMRA, I would like to order:\n' + cart.map(function (i) { return i.qty + ' × ' + byCode[i.code].name + ' (' + byCode[i.code].size + ')'; }).join('\n');
    return 'https://wa.me/' + String(O.whatsappNumber).replace(/\D/g, '') + '?text=' + encodeURIComponent(t);
  }
  var WILAYAS = ['Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa', 'Biskra', 'Béchar', 'Blida', 'Bouira', 'Tamanrasset', 'Tébessa', 'Tlemcen', 'Tiaret',
    'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel', 'Sétif', 'Saïda', 'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine', 'Médéa', 'Mostaganem', "M'Sila", 'Mascara',
    'Ouargla', 'Oran', 'El Bayadh', 'Illizi', 'Bordj Bou Arréridj', 'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt', 'El Oued', 'Khenchela', 'Souk Ahras', 'Tipaza', 'Mila',
    'Aïn Defla', 'Naâma', 'Aïn Témouchent', 'Ghardaïa', 'Relizane', 'Timimoun', 'Bordj Badji Mokhtar', 'Ouled Djellal', 'Béni Abbès', 'In Salah', 'In Guezzam', 'Touggourt',
    'Djanet', "El M'Ghair", 'El Meniaa'];   // the 58 wilayas (2021 numbering)
  function checkoutForm() {
    track('begin_checkout', { items: count() });
    var body = $('#drBody'), foot = $('#drFoot');
    body.innerHTML = '<form class="dr-form" id="coForm" novalidate><p class="micro muted">Confirm my order</p><h3><b>Pay</b> on delivery</h3>' +
      '<label>Full name<input name="name" autocomplete="name" required></label>' +
      '<label>Mobile number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="05 / 06 / 07 …" required></label>' +
      '<label>Wilaya<select name="wilaya" required><option value="">Choose your wilaya</option>' + WILAYAS.map(function (w, i) { var n = (i < 9 ? '0' : '') + (i + 1); return '<option value="' + n + '">' + n + ' · ' + esc(w) + '</option>'; }).join('') + '</select></label>' +
      '<label>Commune<input name="commune" autocomplete="address-level2" required></label>' +
      '<label>Address (optional — we confirm it by phone)<input name="address" autocomplete="street-address"></label>' +
      '<fieldset><legend>Delivery</legend><label class="rd"><input type="radio" name="mode" value="home" checked><span>Home delivery</span></label><label class="rd"><input type="radio" name="mode" value="desk"><span>Stop desk</span></label></fieldset>' +
      '<p class="co-err" id="coErr" role="alert" hidden></p></form>';
    foot.innerHTML = '<button class="btn full" type="submit" form="coForm">Confirm my order</button><button class="link micro co-back" type="button" id="coBack">Back to cart</button>' +
      '<p class="dr-svc">' + esc(S.confirm) + '</p>';
    $('#coBack').addEventListener('click', renderCart);
    $('#coForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, nm = f.name.value.trim(), ph = f.phone.value.replace(/[\s.-]/g, ''), wi = f.wilaya.value, cm = f.commune.value.trim(), ad = f.address.value.trim(), err = '', bad = null;
      if (nm.length < 2) { err = 'Please write your full name.'; bad = f.name; } else if (!/^0[5-7]\d{8}$/.test(ph)) { err = 'Please write a mobile number like 05xx xx xx xx.'; bad = f.phone; } else if (!wi) { err = 'Please choose your wilaya.'; bad = f.wilaya; } else if (cm.length < 2) { err = 'Please write your commune.'; bad = f.commune; }
      [].forEach.call(f.querySelectorAll('[aria-invalid]'), function (x) { x.removeAttribute('aria-invalid'); });
      var eb = $('#coErr'); eb.textContent = err; eb.hidden = !err; if (err) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); return; }
      // TODO(backend): send {name, phone, wilaya, commune, address, mode, cart} to the order endpoint. No network call in this sample.
      var tot = subtotal(), items = cart.slice(), mode = f.mode.value, n = count();
      var gift = ON && O.gift && O.gift.enabled && O.gift.name && tot != null && tot >= O.gift.threshold;
      track('order_submit', { items: n, wilaya: wi });
      cart = []; save(cart); renderCart();
      // confirmation screen (P1 CRO A4): summary, masked phone, delivery, what happens next; no network call
      body.innerHTML = '<div class="dr-done"><p class="micro muted">Order received</p><h3 class="big" tabindex="-1" id="doneT">Thank you, <b>' + esc(nm.split(' ')[0]) + '</b>.</h3>' +
        '<section class="dn-box" aria-labelledby="dnS"><p class="micro" id="dnS">Your order</p><ul class="dn-items">' + items.map(function (i) { var p = byCode[i.code], pr = price(p);
          return '<li><span>' + esc(p.name) + ' <span class="muted">× ' + i.qty + '</span></span><span>' + (pr ? money(pr * i.qty) : '') + '</span></li>'; }).join('') + '</ul>' +
        '<p class="dr-sum"><span>' + (tot != null ? 'Subtotal' : 'Price') + '</span><span>' + (tot != null ? money(tot) : 'Confirmed by phone') + '</span></p>' + (gift ? '<p class="small">Your gift is reserved: ' + esc(O.gift.name) + '.</p>' : '') + '</section>' +
        '<dl class="dn-to"><div><dt>Name</dt><dd>' + esc(nm) + '</dd></div><div><dt>Phone</dt><dd>' + ph.slice(0, 2) + ' •• •• •• ' + ph.slice(-2) + '</dd></div>' +
        '<div><dt>Delivery</dt><dd>' + esc(cm) + ', ' + wi + ' · ' + esc(WILAYAS[+wi - 1]) + '<br>' + (mode === 'desk' ? 'Stop desk' : 'Home delivery') + (ad ? ' · ' + esc(ad) : '') + '</dd></div></dl>' +
        '<section class="dn-next" aria-labelledby="dnN"><p class="micro" id="dnN">What happens next</p><ol>' +
        '<li><span class="micro">01</span><span>We confirm your order by phone or WhatsApp.</span></li><li><span class="micro">02</span><span>We ship to your wilaya.</span></li><li><span class="micro">03</span><span>You pay on delivery.</span></li></ol></section></div>';
      foot.innerHTML = '<button class="btn full" type="button" id="coCont">Continue shopping</button>';
      $('#coCont').addEventListener('click', function () { var x = $('[data-close-drawer]'); if (x) x.click(); });
      body.scrollTop = 0; $('#doneT').focus({ preventScroll: true });
    });
    setTimeout(function () { var i = $('#coForm input'); if (i) i.focus(); }, 60);
  }
  function drawerInit() {
    var dr = $('#drawer'), scrim = $('#scrim'), btn = $('#cartBtn');
    function close() { dr.classList.remove('open'); scrim.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; untrap(dr); }
    function open() { if (!dr.classList.contains('open')) track('view_cart', { items: count() }); if (window.LUMRA_NUDGE) window.LUMRA_NUDGE.hide(); if (window.LUMRA_CAP) window.LUMRA_CAP.close(false); dr.classList.add('open'); scrim.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; trap(dr, close); }
    btn.addEventListener('click', open);
    $('[data-close-drawer]').addEventListener('click', close);
    scrim.addEventListener('click', close);
    document.addEventListener('click', function (e) {
      var ms = e.target.closest('[data-adds]');
      if (ms) { e.preventDefault(); if (!dr.classList.contains('open')) open(); var og = originOf(ms); ms.dataset.adds.split(',').forEach(function (c) { if (byCode[c]) add(c, 1, og); }); return; }
      var nt = e.target.closest('[data-notify]');
      if (nt) track('notify_me_click', { section: sectionOf(nt) });
      if (nt && launchOn() && window.LUMRA_CAP) { e.preventDefault(); window.LUMRA_CAP.open(true); return; }
      var a = e.target.closest('[data-add]');
      if (a) { e.preventDefault(); if (!dr.classList.contains('open')) open(); add(a.dataset.add, +(a.dataset.qty || 1), originOf(a)); return; }
      var q = e.target.closest('[data-q]');
      if (q) { var it = cart.filter(function (i) { return i.code === q.dataset.q; })[0]; setQty(q.dataset.q, it.qty + +q.dataset.d); return; }
      var r = e.target.closest('[data-rm]');
      if (r) { setQty(r.dataset.rm, 0); $('[data-close-drawer]').focus(); return; }
      var t = e.target.closest('[data-todo]');
      if (t) e.preventDefault();
    });
    renderCart();
    return { open: open, close: close };
  }
  var toastT;
  function toast(msg) { if ($('#drawer').classList.contains('open')) return; var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2400); }

  // ---------- P2b overlays (OFF unless D.offers has values; storage wrapped in try/catch) ----------
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var DAY = 864e5, pv = (+ls('lumra_pv') || 0) + 1; ls('lumra_pv', String(pv));
  function stripInit() {   // thin strip above the nav, first visit; a close is remembered 30 days
    if (!launchOn() || (+ls('lumra_strip_until') || 0) > Date.now() || (pv > 1 && !DEMO)) return;
    document.body.insertAdjacentHTML('beforeend', '<div class="lstrip" id="lstrip" role="region" aria-label="Launch list"><p>' + esc(O.launch.headline) + '</p>' +
      '<button type="button" class="lsj" data-notify-cap>Join the list</button><button type="button" class="lsx" aria-label="Close">✕</button></div>');
    document.documentElement.classList.add('has-strip'); track('overlay_shown', { id: 'launch_strip' });
    $('.lsx').addEventListener('click', function () { track('overlay_dismiss', { id: 'launch_strip' }); ls('lumra_strip_until', String(Date.now() + 30 * DAY)); document.documentElement.classList.remove('has-strip'); $('#lstrip').remove(); });
    $('.lsj').addEventListener('click', function () { if (window.LUMRA_CAP) window.LUMRA_CAP.open(true); });
    addEventListener('scroll', function () { document.documentElement.classList.toggle('strip-up', scrollY > 80); }, { passive: true });
  }
  function captureInit() {   // ONE field (WhatsApp, email toggle); slide-in bottom-left / bottom sheet; never on first paint
    if (!launchOn()) return null;
    var useMail = false;
    document.body.insertAdjacentHTML('beforeend', '<aside class="cap" id="cap" role="dialog" aria-modal="false" aria-labelledby="capT" hidden>' +
      '<button type="button" class="capx" aria-label="Close">✕</button><p class="micro muted">Launch list</p><h2 id="capT">' + esc(O.launch.headline) + '</h2>' +
      '<form id="capF" novalidate><div class="caprow"><label class="vh" for="capI" id="capL">WhatsApp number</label><input id="capI" type="tel" inputmode="tel" autocomplete="tel" placeholder="WhatsApp number" required>' +
      '<button class="btn" type="submit">Join</button></div>' + (O.launch.email ? '<button type="button" class="capt" id="capSw">Use email instead</button>' : '') +
      '<p class="caperr" id="capE" role="alert" hidden></p></form><p class="capok" id="capOk" hidden>Thank you. You are on the list; we will write to you first.</p></aside>');
    var el = $('#cap'), t0 = Date.now(), auto = false;
    function isOpen() { return !el.hidden && el.classList.contains('open'); }
    function busy() { var fx = document.getElementById('fx'), r = fx && fx.getBoundingClientRect(); return $('#drawer').classList.contains('open') || (window.LUMRA_NUDGE && window.LUMRA_NUDGE.isOpen()) || (r && r.top < innerHeight && r.bottom > 0); }
    function open(manual) {
      if (isOpen()) return;
      if (!manual && (auto || busy() || Date.now() - t0 < 10000 || (+ls('lumra_cap_until') || 0) > Date.now())) return;
      if (!manual) auto = true;
      if (window.LUMRA_NUDGE) window.LUMRA_NUDGE.hide();
      el.hidden = false; requestAnimationFrame(function () { el.classList.add('open'); }); track('overlay_shown', { id: 'capture', manual: !!manual });
      if (manual) setTimeout(function () { $('#capI').focus(); }, 80);
    }
    function close(remember) { if (el.hidden) return; el.classList.remove('open'); if (remember !== false) ls('lumra_cap_until', String(Date.now() + 14 * DAY)); setTimeout(function () { if (!el.classList.contains('open')) el.hidden = true; }, REDUCE ? 0 : 400); }
    $('.capx', el).addEventListener('click', function () { track('overlay_dismiss', { id: 'capture' }); close(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { track('overlay_dismiss', { id: 'capture' }); close(true); } });
    var sw = $('#capSw'); if (sw) sw.addEventListener('click', function () { useMail = !useMail; var i = $('#capI');
      i.type = useMail ? 'email' : 'tel'; i.inputMode = useMail ? 'email' : 'tel'; i.autocomplete = useMail ? 'email' : 'tel'; i.placeholder = useMail ? 'Email address' : 'WhatsApp number';
      $('#capL').textContent = useMail ? 'Email address' : 'WhatsApp number'; sw.textContent = useMail ? 'Use WhatsApp instead' : 'Use email instead'; i.value = ''; i.focus(); });
    $('#capF').addEventListener('submit', function (e) {
      e.preventDefault(); var v = $('#capI').value.trim(), ok = useMail ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : /^\+?\d[\d\s]{7,15}$/.test(v);
      $('#capE').textContent = ok ? '' : (useMail ? 'Please check the email address.' : 'Please check the number.'); $('#capE').hidden = ok; if (!ok) return;
      // TODO(backend): store the contact for the launch list. No network call in this sample.
      $('#capF').hidden = true; $('#capOk').hidden = false; ls('lumra_cap_until', String(Date.now() + 365 * DAY));
    });
    // triggers: 2nd page view OR 45 % scroll, at least 10 s on the page
    function check() { var sc = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); if (pv >= 2 || sc >= .45) open(false); }
    setInterval(function () { if (!auto) check(); }, 3000);
    addEventListener('scroll', function () { if (!auto) check(); }, { passive: true });
    return { open: open, close: close, isOpen: isOpen };
  }
  function exitInit() {   // desktop leave intent with items in the cart, once per session; only with a real WhatsApp number
    if (!O.whatsappNumber || !matchMedia('(hover:hover)').matches) return;
    document.addEventListener('mouseout', function (e) {
      if (e.relatedTarget || e.clientY > 0 || !cart.length) return;
      try { if (sessionStorage.getItem('lumra_exit')) return; sessionStorage.setItem('lumra_exit', '1'); } catch (x) { /* ignore */ }
      document.body.insertAdjacentHTML('beforeend', '<aside class="exitc" id="exitc" role="dialog" aria-modal="false" aria-labelledby="exT"><button type="button" class="capx" aria-label="Close">✕</button><h2 id="exT">Keep your cart?</h2><p>Send it to WhatsApp and order when you are ready.</p><a class="btn full" href="' + waCart() + '" target="_blank" rel="noopener">Send my cart to WhatsApp</a></aside>');
      track('overlay_shown', { id: 'exit' });
      $('#exitc .capx').addEventListener('click', function () { track('overlay_dismiss', { id: 'exit' }); $('#exitc').remove(); });
    });
  }

  // ---------- P1 measurement layer (see ANALYTICS.md). track() ALWAYS pushes to window.dataLayer; Microsoft Clarity and
  // GA4 (gtag) load ONLY when D.analytics has ids AND the visitor accepted the consent banner (consent:true).
  // ?analytics=test fills dummy ids for preview: the banner and the event log work, NO external script is ever loaded.
  var AC = D.analytics || {}, A_TEST = new URLSearchParams(location.search).get('analytics') === 'test';
  var AIDS = A_TEST ? { clarityId: 'test0000', ga4Id: 'G-TEST000000' } : { clarityId: String(AC.clarityId || '').trim(), ga4Id: String(AC.ga4Id || '').trim() };
  var A_HAS = !!(AIDS.clarityId || AIDS.ga4Id), A_ON = false;
  window.dataLayer = window.dataLayer || [];
  function track(name, params) {
    var ev = { event: name, page: (document.body && document.body.dataset.page) || '' }, k;
    params = params || {}; for (k in params) if (Object.prototype.hasOwnProperty.call(params, k)) ev[k] = params[k];
    window.dataLayer.push(ev);
    if (A_ON && !A_TEST) {
      if (window.gtag && name !== 'page_view') window.gtag('event', name, params);   // GA4 sends its own page_view on config
      if (window.clarity) try { window.clarity('event', name); } catch (x) { /* ignore */ }
    }
    if (A_TEST && window.console) console.info('[track]', name, JSON.stringify(params));
  }
  function aStore(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } }
  function aLoad() {
    if (A_ON) return; A_ON = true;
    if (A_TEST) { if (window.console) console.info('[analytics test] consent accepted; real scripts are not loaded in test mode'); return; }
    if (/^G-[A-Z0-9]{4,}$/.test(AIDS.ga4Id)) {
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', AIDS.ga4Id);
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(AIDS.ga4Id); document.head.appendChild(g);
    }
    if (/^[a-z0-9]{6,}$/i.test(AIDS.clarityId)) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      var c = document.createElement('script'); c.async = true; c.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(AIDS.clarityId); document.head.appendChild(c);
    }
  }
  function consentInit() {   // minimal banner: one line + Accept / Decline; never shown while the ids are empty
    if (!A_HAS) return;
    if (AC.consent === false && !A_TEST) { aLoad(); return; }
    var KEY = A_TEST ? 'lumra_consent_test' : 'lumra_consent', v = aStore(KEY);
    if (v === 'granted') { aLoad(); return; }
    if (v === 'denied') return;
    document.body.insertAdjacentHTML('beforeend', '<div class="cons" id="cons" role="region" aria-label="Cookie choice"><p>We use cookies to understand how the site is used and to improve it.</p>' +
      '<div class="cons-b"><button type="button" class="cons-y" data-cons="granted">Accept</button><button type="button" class="cons-n" data-cons="denied">Decline</button></div></div>');
    if (window.LUMRA_NUDGE) window.LUMRA_NUDGE.hide();
    $('#cons').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cons]'); if (!b) return;
      aStore(KEY, b.dataset.cons); $('#cons').remove(); track('consent', { value: b.dataset.cons });
      if (b.dataset.cons === 'granted') aLoad();
    });
  }
  // where an add came from: explicit data-origin, else the surrounding block
  function originOf(el) {
    if (el.dataset.origin) return el.dataset.origin;
    if (el.closest('#satc')) return 'pdp';
    if (el.closest('.pairs')) return 'pairs';
    if (el.closest('.dr-x')) return 'cart_suggest';
    if (el.closest('#fx')) return 'finder';
    if (el.closest('.hrl')) return 'rail';
    if (el.closest('.rrow,#rrowW')) return 'set';
    return 'card';
  }
  function sectionOf(el) {
    var s = el.closest('section[id],aside[id],footer,header,nav,.drawer,.hero,[data-help]');
    if (!s) return 'page';
    return s.id || (s.classList && s.classList[0]) || s.tagName.toLowerCase();
  }
  function trackInit() {
    track('page_view', { path: location.pathname.split('/').pop() || 'index.html' });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('a,button'); if (!t) return;
      var label = (t.getAttribute('aria-label') || t.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (t.matches('[data-todo],[data-help] a,#guides a,a[href*="#guides"]')) { track('help_link_click', { label: label }); return; }
      if (t.matches('[data-add],[data-adds],[data-notify],[data-notify-cap],#checkout,[data-cons],.fx-o,.nx,.capx,.lsx')) return;   // these fire their own events
      var cm = t.matches('a[href*="concern="]') && /[?&]concern=([\w-]+)/.exec(t.getAttribute('href'));
      if (cm) track('concern_select', { concern: cm[1], origin: sectionOf(t) });
      if (t.matches('.btn,.nbtn,.link.arrow,.lsj,[data-cta]')) track('cta_click', { label: label, section: sectionOf(t) });
    }, true);
    var marks = [25, 50, 75, 90], hit = {}, st = false;
    addEventListener('scroll', function () {
      if (st) return; st = true;
      requestAnimationFrame(function () {
        st = false; var pc = (scrollY + innerHeight) / Math.max(1, document.documentElement.scrollHeight) * 100;
        marks.forEach(function (m) { if (!hit[m] && pc >= m) { hit[m] = 1; track('scroll_depth', { percent: m }); } });
      });
    }, { passive: true });
  }

  chrome();
  // DEMO badge removed (Diaa 2026-11-11: "REMOVE THIS"); exit the preview with ?offers=off
  stripInit();
  var retone = toneLoop();
  var nudge = nudgeInit();
  megaInit();
  menuInit();
  var drawer = drawerInit();
  window.LUMRA_CAP = captureInit();
  exitInit();
  trackInit();
  consentInit();

  // ---------- text motion (Diaa 2026-11-11: "add creative text animations too") ----------
  // Split by word/line only (never letters: Arabic must stay joined). Transform + opacity only.
  // Headings: line mask reveal, bold words land a beat later; restored to plain markup afterwards.
  var TX = (function () {
    var EASE_MS = 1000, STAGGER = 90, BOLD_BEAT = 220;
    function tokens(el) {
      var out = [];
      (function walk(node, bold) {
        [].forEach.call(node.childNodes, function (n) {
          if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(function (w) { if (w.trim()) out.push({ t: w, b: bold }); });
          else if (n.nodeName === 'BR') out.push({ br: 1 });
          else if (n.nodeType === 1) walk(n, bold || /^(STRONG|B)$/.test(n.nodeName));
        });
      })(el, false);
      return out;
    }
    function reveal(el) {
      if (el.dataset.txDone) return;
      el.dataset.txDone = 1;
      var orig = el.innerHTML, tk = tokens(el);
      el.innerHTML = tk.map(function (k, i) { return k.br ? '<br>' : '<span class="tw" data-i="' + i + '">' + (k.b ? '<strong>' + esc(k.t) + '</strong>' : esc(k.t)) + '</span>'; }).join(' ');
      var lines = [], last = null;
      $$('.tw', el).forEach(function (w) { var y = w.offsetTop; if (last === null || Math.abs(y - last) > 4) { lines.push([]); last = y; } lines[lines.length - 1].push(+w.dataset.i); });
      el.innerHTML = lines.map(function (ln, li) {
        return '<span class="tl"><span class="tli" style="transition-delay:' + (li * STAGGER) + 'ms">' + ln.map(function (i) {
          var k = tk[i]; return k.b ? '<strong class="tb"><span style="transition-delay:' + (li * STAGGER + BOLD_BEAT) + 'ms">' + esc(k.t) + '</span></strong>' : esc(k.t);
        }).join(' ') + '</span></span>';
      }).join('');
      el.classList.remove('tx-wait');
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('tx-in'); }); });
      setTimeout(function () { el.innerHTML = orig; el.classList.remove('tx-in'); el.classList.add('tx-done'); }, EASE_MS + lines.length * STAGGER + BOLD_BEAT + 120);
    }
    // "(02) By concern": the number rolls up through the previous values
    function counter(el) {
      var m = el.textContent.match(/^\((\d{2})\)/); if (!m || el.dataset.txDone) return;
      el.dataset.txDone = 1;
      var n = +m[1], col = [];
      col.push('&nbsp;&nbsp;', m[1]);
      var rest = el.innerHTML.replace(/^\(\d{2}\)/, '');
      el.innerHTML = '(<span class="roll-n" aria-hidden="true"><span style="--steps:' + (col.length - 1) + '">' + col.join('<br>') + '</span></span><span class="vh">' + m[1] + '</span>)' + rest;
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('tx-in'); }); });
    }
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); (e.target.dataset.tx === 'n' ? counter : reveal)(e.target); });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 }) : null;
    function scan(root) {
      if (REDUCE || !io) return;
      $$('.tx, .sh .ttl, .disp.h2, .disp.h3, .foot-tag, .two h2.disp, .plp-head h1', root).forEach(function (el) { if (!el.dataset.txDone && !el.dataset.txObs) { el.dataset.txObs = 1; el.classList.add('tx-wait'); io.observe(el); } });
      $$('.micro, .micro > span', root).forEach(function (el) { if (!el.children.length && /^\(\d{2}\)/.test(el.textContent) && !el.dataset.txObs) { el.dataset.txObs = 1; el.dataset.tx = 'n'; io.observe(el); } });
    }
    // rolling label on links/buttons outside the buying path
    function rollify(root) {
      if (REDUCE) return;
      $$('.btn, .link', root).forEach(function (b) {
        if (b.dataset.roll || b.closest('.pc, .drawer, .sticky-atc, .buy, .bar') || b.children.length) return;
        var t = b.textContent.trim(); if (!t) return;
        b.dataset.roll = 1;
        b.innerHTML = '<span class="roll"><span class="r1">' + esc(t) + '</span><span class="r2" aria-hidden="true">' + esc(t) + '</span></span>';
      });
    }
    return { reveal: reveal, scan: scan, rollify: rollify };
  })();

  // ---------- v10 motion engine: image curtains, parallax, staggers, colour wash, magnetic CTAs, wordmark rise, icon band ----------
  var MOTION = (function () {
    if (REDUCE || !('IntersectionObserver' in window)) return { scan: function () {} };
    document.documentElement.classList.add('mo');
    var par = [];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target;
        if (el.classList.contains('iconband')) { el.classList.toggle('run', e.isIntersecting); if (e.isIntersecting) el.classList.add('in'); return; }   // paused off-screen
        if (!e.isIntersecting || el.classList.contains('in')) return;
        // reveal an image curtain only once its image has decoded (never an empty block); 2.5 s safety net
        var im = el.hasAttribute('data-reveal') && el.querySelector('img'), done = false;
        var go = function () { if (!done) { done = true; el.classList.add('in'); } };
        if (im && !(im.complete && im.naturalWidth)) { im.loading = 'eager'; im.addEventListener('load', go, { once: true }); im.addEventListener('error', go, { once: true }); setTimeout(go, 2500); }
        else go();
        if (!el.hasAttribute('data-par')) io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    var pre = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var im = e.target.querySelector('img'); if (im) im.loading = 'eager'; pre.unobserve(e.target); } }); }, { rootMargin: '0px 0px 120% 0px' });
    function scan(root) {
      $$('[data-reveal], [data-stagger], .wash, .iconband, .foot .mark', root).forEach(function (el) {
        if (el.dataset.mo) return; el.dataset.mo = 1;
        if (el.hasAttribute('data-stagger')) [].forEach.call(el.children, function (c, i) { c.style.setProperty('--i', i); });
        if (el.classList.contains('wash')) el.style.setProperty('--from', el.dataset.from);
        if (el.hasAttribute('data-reveal')) pre.observe(el);
        io.observe(el);
      });
      $$('[data-par]', root).forEach(function (el) { if (par.indexOf(el) < 0) par.push(el); });
      $$('.mag', root).forEach(magnet);
    }
    function parallax() {
      par.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;   // -1..1 around the viewport centre
        var im = el.querySelector('img'); if (im) im.style.transform = 'translateY(' + (p * -6).toFixed(2) + '%) scale(1.12)';
      });
    }
    var tick = false;
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; parallax(); }); } }, { passive: true });
    function magnet(b) {
      if (b.dataset.mag || !matchMedia('(hover:hover)').matches) return; b.dataset.mag = 1;
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    }
    return { scan: function (r) { scan(r || document); parallax(); } };
  })();

  window.LUMRA_UI = { track: track, offers: O, demo: DEMO, price: price, priceHTML: priceHTML, setPriceHTML: setPriceHTML, money: money, routineFor: routineFor, notifyHTML: notifyHTML, $: $, $$: $$, esc: esc, byCode: byCode, lineBy: lineBy, concernBy: concernBy, card: card, img: img, boldFirst: boldFirst, when: when, add: add, drawer: drawer, reduce: REDUCE, trap: trap, untrap: untrap, logo: LOGO, retone: retone, pack: pack, lineIcon: lineIcon, tx: TX };
  function txAll() { TX.scan(document); TX.rollify(document); MOTION.scan(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', txAll); else txAll();
  new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && !n.closest('.tl')) { TX.rollify(n.parentNode || n); } }); }); }).observe(document.body, { childList: true, subtree: true });
})();
