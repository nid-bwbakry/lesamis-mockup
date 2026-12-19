/* Rendert Inhalte aus den Daten-Dateien und steuert den Mockup-Umschalter. */
(function () {
  'use strict';

  var THEMES = ['modern', 'elegant'];
  var root = document.documentElement;
  var DATA = null;

  function get(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function mediaImg(id, opts) {
    var m = DATA.media.items[id] || {};
    var img = el('img');
    img.src = m.src || '';
    img.alt = m.alt || '';
    img.loading = (opts && opts.eager) ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.width = 1200; img.height = 800;
    return img;
  }

  /* ---------- Theme / Mockup-Umschalter ---------- */
  function currentTheme() {
    var p = new URLSearchParams(location.search).get('stil');
    return THEMES.indexOf(p) !== -1 ? p : 'modern';
  }

  function setTheme(theme, push) {
    root.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.setTheme === theme));
    });
    if (push) {
      var url = new URL(location.href);
      url.searchParams.set('stil', theme);
      history.replaceState(null, '', url);
    }
    if (DATA) bindTexts();
  }

  /* ---------- Bindings ---------- */
  function bindTexts() {
    var theme = root.getAttribute('data-theme');
    var site = DATA.site;
    var ctx = {
      hero: site.hero[theme],
      about: site.about,
      google: site.google,
      phoneDisplay: site.phoneDisplay
    };
    document.querySelectorAll('[data-bind]').forEach(function (n) {
      var v = get(ctx, n.dataset.bind);
      if (v != null) n.textContent = v;
    });
  }

  function bindLinks() {
    var g = DATA.site.google;
    var links = {
      'google.mapsUrl': g.mapsUrl,
      'google.writeReview': g.placeId ? g.writeReviewUrlTemplate.replace('{placeId}', encodeURIComponent(g.placeId)) : g.mapsUrl,
      'tel': 'tel:' + DATA.site.phoneE164
    };
    document.querySelectorAll('[data-href]').forEach(function (a) {
      if (links[a.dataset.href]) a.href = links[a.dataset.href];
    });
    document.querySelectorAll('[data-media]').forEach(function (img) {
      var m = DATA.media.items[img.dataset.media];
      if (m) { img.src = m.src; img.alt = m.alt; img.toggleAttribute('data-placeholder', !!m.isPlaceholder); }
    });
    document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }

  /* ---------- Sektionen ---------- */
  function renderServices() {
    var wrap = document.querySelector('[data-render="services"]');
    DATA.services.items.forEach(function (s) {
      var card = el('article', 'service-card');
      var fig = el('figure', 'service-card__media'); fig.appendChild(mediaImg(s.mediaId)); card.appendChild(fig);
      var body = el('div', 'service-card__body');
      body.appendChild(el('h3', 'service-card__title', s.name));
      body.appendChild(el('p', 'service-card__desc', s.desc));
      var meta = el('p', 'service-card__meta');
      meta.appendChild(el('span', 'service-card__price', s.price));
      meta.appendChild(el('span', 'service-card__duration', s.duration));
      body.appendChild(meta);
      var cta = el('a', 'service-card__cta', 'Termin anfragen');
      cta.href = '#termin';
      cta.addEventListener('click', function () { preselectService(s.id); });
      body.appendChild(cta);
      card.appendChild(body);
      wrap.appendChild(card);
    });
    if (!DATA.services.priceConfirmed) document.querySelector('[data-render="price-note"]').hidden = false;
  }

  function preselectService(id) {
    var box = document.querySelector('input[name="service"][value="' + id + '"]');
    if (box) box.checked = true;
  }

  var TYPE_LABEL = { angebot: 'Angebot', aktion: 'Aktion', news: 'News' };

  function activePosts() {
    var today = new Date().toISOString().slice(0, 10);
    return DATA.posts.items
      .filter(function (p) { return !p.validUntil || p.validUntil >= today; })
      .sort(function (a, b) { return (b.pinned - a.pinned) || b.date.localeCompare(a.date); });
  }

  function renderPosts(filter) {
    var wrap = document.querySelector('[data-render="posts"]');
    wrap.innerHTML = '';
    var list = activePosts().filter(function (p) { return filter === 'alle' || p.type === filter; });
    if (!list.length) { wrap.appendChild(el('p', 'empty', 'Aktuell keine Beiträge in dieser Kategorie.')); return; }
    list.forEach(function (p) {
      var card = el('article', 'post-card post-card--' + p.type + (p.pinned ? ' is-pinned' : ''));
      var fig = el('figure', 'post-card__media'); fig.appendChild(mediaImg(p.mediaId)); card.appendChild(fig);
      var body = el('div', 'post-card__body');
      var meta = el('p', 'post-card__meta');
      meta.appendChild(el('span', 'badge badge--' + p.type, TYPE_LABEL[p.type] || p.type));
      var t = el('time', null, new Date(p.date).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }));
      t.dateTime = p.date; meta.appendChild(t);
      body.appendChild(meta);
      body.appendChild(el('h3', 'post-card__title', p.title));
      body.appendChild(el('p', 'post-card__text', p.text));
      if (p.validUntil) body.appendChild(el('p', 'post-card__valid', 'Gültig bis ' + new Date(p.validUntil).toLocaleDateString('de-DE')));
      card.appendChild(body);
      wrap.appendChild(card);
    });
  }

  function initFilter() {
    var chips = document.querySelectorAll('[data-filter]');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        renderPosts(c.dataset.filter);
      });
    });
    renderPosts('alle');
  }

  function renderReviews() {
    var wrap = document.querySelector('[data-render="reviews"]');
    DATA.reviews.items.forEach(function (r) {
      var card = el('blockquote', 'review-card' + (r.placeholder ? ' is-placeholder' : ''));
      var stars = el('p', 'stars', '★★★★★'.slice(0, r.stars) + '☆☆☆☆☆'.slice(0, 5 - r.stars));
      stars.setAttribute('aria-label', r.stars + ' von 5 Sternen');
      card.appendChild(stars);
      card.appendChild(el('p', 'review-card__text', '„' + r.text + '“'));
      var foot = el('footer', 'review-card__author', r.author + (r.date ? ' · ' + r.date : '') + ' · via Google');
      card.appendChild(foot);
      if (r.placeholder) card.appendChild(el('span', 'review-card__flag', 'Platzhalter'));
      wrap.appendChild(card);
    });
  }

  function renderHours() {
    var dl = document.querySelector('[data-render="hours"]');
    DATA.site.openingHours.forEach(function (h) {
      dl.appendChild(el('dt', null, h.days));
      dl.appendChild(el('dd', null, h.time));
    });
  }

  function renderServiceOptions() {
    var wrap = document.querySelector('[data-render="service-options"]');
    DATA.services.items.forEach(function (s) {
      var label = el('label', 'service-option');
      var input = el('input'); input.type = 'checkbox'; input.name = 'service'; input.value = s.id;
      label.appendChild(input);
      var span = el('span', 'service-option__body');
      span.appendChild(el('strong', null, s.name));
      span.appendChild(el('small', null, s.duration));
      label.appendChild(span);
      wrap.appendChild(label);
    });
  }

  function initNav() {
    var btn = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
    });
  }

  /* ---------- Start ---------- */
  setTheme(currentTheme(), false);
  document.querySelectorAll('[data-set-theme]').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(b.dataset.setTheme, true); });
  });
  initNav();

  window.LesamisContent.load().then(function (data) {
    DATA = data;
    bindTexts();
    bindLinks();
    renderServices();
    initFilter();
    renderReviews();
    renderHours();
    renderServiceOptions();
    window.LesamisBooking.init(document.getElementById('booking-form'), data.site, data.services.items);
  }).catch(function (err) {
    console.error(err);
    var main = document.getElementById('main');
    var box = el('p', 'load-error', 'Inhalte konnten nicht geladen werden. Bitte die Seite über einen Webserver öffnen (z. B. „python3 -m http.server“) oder mockup-preview.html verwenden.');
    main.insertBefore(box, main.firstChild);
  });
})();
