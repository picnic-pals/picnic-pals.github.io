/* Number Munch 2.0 — presentation only. Free Play and two-player rounds. */
(function (A) {
  'use strict';
  if (!A) return;
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement, body = document.body;
  var game = $('game'), board = $('board'), wrap = $('boardWrap');
  var active = false, left = false, night = false, two = false, relayout = null;
  var scene, layers = [], front = 0, ambient, fx, comboEl, toggle, ghost, moon;
  var currentArt = '', loadToken = 0, preloader = null;
  var timers = new Set(), fitRaf = 0, particleRaf = 0, particles = [], particleIndex = 0;
  var combos = [0, 0], cells = [], hereMask = '', observer = null, screenObserver = null;
  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var colors = ['#e9788e', '#f5c64e', '#fff8df', '#ef9e59', '#b89bdb', '#8fc58a'];
  var FLOWER = '<svg class="m2-flower" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 23v21" stroke="#4e8b45" stroke-width="4" stroke-linecap="round"/><path d="M24 37c-10 1-13-5-13-8 8-1 12 2 13 8zm0-4c8 0 13-5 13-9-8 0-12 3-13 9z" fill="#70ae50" stroke="#4e8b45" stroke-width="1.5"/><g fill="#ff9eb5" stroke="#fff8e8" stroke-width="2"><circle cx="24" cy="9" r="7"/><circle cx="34" cy="16" r="7"/><circle cx="30" cy="27" r="7"/><circle cx="18" cy="27" r="7"/><circle cx="14" cy="16" r="7"/></g><circle cx="24" cy="18" r="6" fill="#ffda65" stroke="#e9ad39" stroke-width="1.5"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="#ffd15c" stroke="#ac792c" stroke-width="1.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" fill="none" stroke="#ac792c" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 15.8A8.5 8.5 0 0 1 8.2 4.1 8.5 8.5 0 1 0 19.5 15.8z" fill="#ffe58f" stroke="#715b91" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  function reduced() {
    var s = A.Store && A.Store.settings || {};
    return !!((motion && motion.matches) || s.reducedMotion || s.reduceMotion || root.classList.contains('reduce-motion') || body.classList.contains('reduce-motion'));
  }
  function soundAllowed() {
    var s = A.Store && A.Store.settings || {};
    return !left && !!s.sound && !s.muteAll && s.sfx !== false && (s.sfxVol == null || +s.sfxVol > 0);
  }
  function chime(clear) {
    if (!soundAllowed() || !A.Audio) return;
    if (clear || combos[0] > 1 || combos[1] > 1) {
      var notes = clear ? [784, 988, 1175] : [880];
      notes.forEach(function (n, i) { A.Audio.tone(n, .13, { type: 'sine', vol: .055, when: .08 + i * .09 }); });
    }
  }
  function later(fn, ms) {
    var id = setTimeout(function () { timers.delete(id); fn(); }, ms);
    timers.add(id);
    return id;
  }
  function make(tag, cls, parent) {
    var el = document.createElement(tag);
    el.className = cls || '';
    if (parent) parent.appendChild(el);
    return el;
  }
  function viewport() {
    var vv = window.visualViewport;
    return {
      w: Math.max(1, Math.round((vv && vv.width) || window.innerWidth || 400)),
      h: Math.max(1, Math.round((vv && vv.height) || window.innerHeight || 720))
    };
  }
  function isPortrait() { var v = viewport(); return v.w <= v.h; }

  function updateScene() {
    if (!active || left) return;
    var portrait = isPortrait();
    body.classList.toggle('m2-portrait', portrait);
    body.classList.toggle('m2-night', night);
    toggle.setAttribute('aria-pressed', night ? 'true' : 'false');
    toggle.setAttribute('aria-label', night ? 'Switch to daytime meadow' : 'Switch to Starlight night');
    toggle.title = toggle.getAttribute('aria-label');
    var toggleMode = night ? 'night' : 'day';
    if (toggle.dataset.mode !== toggleMode) {
      toggle.dataset.mode = toggleMode;
      toggle.innerHTML = (night ? MOON : SUN) + '<span>' + (night ? 'Night' : 'Day') + '</span>';
    }
    // Portrait night reuses the tall composition, with a twilight tint, so the blanket stays aligned.
    var url = 'art/meadow-picnic-' + (portrait ? 'day-portrait' : night ? 'starlight' : 'day') + '.jpg';
    if (url === currentArt) return;
    currentArt = url;
    var token = ++loadToken;
    if (preloader) { preloader.onload = null; preloader.onerror = null; }
    var im = new Image();
    preloader = im;
    im.decoding = 'async';
    im.fetchPriority = 'high';
    im.onload = function () {
      if (!active || left || token !== loadToken) return;
      preloader = null;
      var previous = layers[front];
      front = previous.classList.contains('on') ? 1 - front : front;
      var next = layers[front];
      next.style.backgroundImage = 'url("' + url + '")';
      next.dataset.art = url;
      next.classList.add('on');
      if (previous !== next) previous.classList.remove('on');
      scene.dataset.art = url;
      later(function () {
        layers.forEach(function (layer) {
          if (layer !== layers[front]) { layer.style.backgroundImage = ''; delete layer.dataset.art; }
        });
      }, reduced() ? 0 : 380);
    };
    im.onerror = function () { if (token === loadToken) { preloader = null; currentArt = ''; } };
    im.src = url;
    buildAmbient();
  }

  function buildAmbient() {
    if (!ambient) return;
    var wanted = reduced() || left ? 'none' : night ? 'night' : 'day';
    if (ambient.dataset.kind === wanted) return;
    ambient.textContent = '';
    ambient.dataset.kind = wanted;
    if (wanted === 'day') {
      for (var i = 0; i < 3; i++) {
        var c = make('div', 'm2-cloud', ambient);
        make('i', '', c);
        c.style.top = (i === 1 ? 13 : i === 2 ? 5 : 0) + '%';
        c.style.animationDelay = (-i * 11) + 's';
        c.style.animationDuration = (32 + i * 6) + 's';
      }
    } else if (wanted === 'night') {
      var spots = [[5,24],[10,43],[4,66],[12,83],[90,22],[96,39],[91,58],[96,77],[84,91],[28,17],[73,16],[50,18]];
      spots.forEach(function (p, i) {
        var f = make('i', 'm2-firefly', ambient);
        f.style.left = p[0] + '%'; f.style.top = p[1] + '%';
        f.style.animationDelay = (-i * .37) + 's';
        f.style.animationDuration = (2.8 + (i % 4) * .55) + 's';
      });
    }
  }

  function alignScene() {
    if (!active || left || !scene || !board.offsetWidth) return;
    var W = game.offsetWidth, H = game.offsetHeight;
    if (!W || !H) return;
    var g = game.getBoundingClientRect(), b = board.getBoundingClientRect();
    var scale = g.width / W;
    var bx = (b.left - g.left) / scale, by = (b.top - g.top) / scale;
    var bw = b.width / scale, bh = b.height / scale;
    var portrait = isPortrait();
    var aspect = portrait ? 720 / 1280 : 1280 / 720;
    var short = body.classList.contains('m2-short');
    var topFrac = portrait ? .267 : .264, botFrac = portrait ? .625 : .820;
    var coverH = Math.max(H, W / aspect);
    var desiredH = (bh + (portrait ? 16 : 32)) / (botFrac - topFrac);
    var zoomLimit = short ? 1.08 : portrait ? 1.56 : 1.12;
    var ih = Math.max(coverH, Math.min(desiredH, coverH * zoomLimit));
    var iw = ih * aspect;
    var centerFrac = portrait ? .535 : .532;
    var ix = bx + bw / 2 - iw * centerFrac;
    var iy = by + bh / 2 - ih * (topFrac + botFrac) / 2;
        ix = Math.min(0, Math.max(W - iw, ix));
    iy = Math.min(0, Math.max(H - ih, iy));
    layers.forEach(function (layer) {
      layer.style.backgroundSize = iw.toFixed(1) + 'px ' + ih.toFixed(1) + 'px';
      layer.style.backgroundPosition = ix.toFixed(1) + 'px ' + iy.toFixed(1) + 'px';
    });
  }

  function resize() {
    if (!active || left) return;
    var v = viewport(), portrait = v.w <= v.h;
    if (root.classList.contains('stage-on')) {
      var scale = portrait ? Math.min(v.w / 400, v.h / 720) : Math.min(v.w / 1024, v.h / 640);
      root.style.setProperty('--m2-stage-w', (v.w / scale) + 'px');
      root.style.setProperty('--m2-stage-h', (v.h / scale) + 'px');
      root.style.setProperty('--m2-scale', String(scale));
      body.classList.toggle('m2-tablet', portrait && v.w >= 600);
    }
    body.classList.toggle('m2-short', !portrait && v.h <= 500);
    var comboParent = portrait ? game.querySelector('.top') : game;
    if (comboEl.parentElement !== comboParent) comboParent.appendChild(comboEl);
    updateScene();
    scheduleFit();
  }

  function clearGhost() {
    if (!ghost) return;
    if (ghost.getAnimations) ghost.getAnimations().forEach(function (a) { a.cancel(); });
    ghost.textContent = '';
    ghost.hidden = true;
  }
  function clearTransient() {
    timers.forEach(function (id) { clearTimeout(id); });
    timers.clear();
    if (particleRaf) cancelAnimationFrame(particleRaf);
    particleRaf = 0;
    particles.forEach(function (p) { p.alive = false; p.el.style.display = 'none'; });
    clearGhost();
    board.querySelectorAll('.actor, .cell').forEach(function (el) {
      el.classList.remove('m2-chomp', 'm2-dance', 'm2-miss', 'm2-wobble');
    });
    board.classList.remove('m2-enter');
    if (comboEl) comboEl.classList.remove('m2-pop');
    layers.forEach(function (layer, i) {
      if (i !== front) { layer.classList.remove('on'); layer.style.backgroundImage = ''; delete layer.dataset.art; }
    });
  }

  function snapshot() {
    // Capture the old board before clearing so its flowers remain in the crossfade.
    var old = null;
    if (!reduced() && board.querySelector('.cell') && board.offsetWidth) {
      old = document.createDocumentFragment();
      var oldCells = board.querySelectorAll(':scope > .cell');
      Array.prototype.forEach.call(oldCells, function (c) {
        var t = document.createElement('div');
        t.className = 'm2-oldtile';
        var cs = getComputedStyle(c);
        t.style.background = cs.background;
        t.style.borderColor = cs.borderColor;
        if (c.classList.contains('eaten')) {
          var fl = c.querySelector('.m2-flower');
          if (fl) { var f = fl.cloneNode(true); f.style.width = '35%'; f.style.height = '35%'; t.appendChild(f); }
        } else {
          var label = c.querySelector('.lbl');
          if (label) {
            var copy = label.cloneNode(true);
            copy.style.cssText = 'display:flex;align-items:center;justify-content:center;max-width:90%;overflow:hidden;';
            copy.style.fontSize = getComputedStyle(label).fontSize;
            var eq = copy.querySelector('.st-eq'), srcEq = label.querySelector('.st-eq');
            if (eq && srcEq) eq.style.setProperty('--m2-eq', getComputedStyle(srcEq).fontSize);
            if (eq && srcEq) { eq.style.fontSize = getComputedStyle(srcEq).fontSize; eq.style.color = '#30213c'; }
            copy.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
            t.appendChild(copy);
          }
        }
        old.appendChild(t);
      });
      ghost._geometry = {
        left: board.offsetLeft, top: board.offsetTop,
        width: board.offsetWidth, height: board.offsetHeight,
        cols: board.style.gridTemplateColumns, rows: board.style.gridTemplateRows, gap: board.style.gap
      };
    }
    clearTransient();
    if (old) {
      var g = ghost._geometry;
      ghost.replaceChildren(old);
      ghost.style.left = g.left + 'px'; ghost.style.top = g.top + 'px';
      ghost.style.width = g.width + 'px'; ghost.style.height = g.height + 'px';
      ghost.style.gridTemplateColumns = g.cols; ghost.style.gridTemplateRows = g.rows; ghost.style.gap = g.gap;
      ghost.hidden = false;
      ghost.style.opacity = '1';
      if (ghost.animate) ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      later(clearGhost, 400);
    }
  }

  function tileWidth(o) {
    if (!active) return o.cw;
    var avail = Math.floor((o.width - o.gap * (o.cols - 1)) / o.cols);
    var ratio = isPortrait() ? 1.18 : 1.45;
    if (o.little) ratio = 1.12;
    if (!isPortrait()) {
      var share = body.classList.contains('m2-short') ? .70 : .74;
      avail = Math.min(avail, Math.floor((game.offsetWidth * share - o.gap * (o.cols - 1)) / o.cols));
    }
    return Math.max(Math.min(o.cw, Math.max(20, avail)), Math.min(avail, Math.round(o.cs * ratio)));
  }

  function fitEquations() {
    if (!active || left) return;
    cells = Array.prototype.slice.call(board.querySelectorAll(':scope > .cell'));
    var entries = [];
    cells.forEach(function (c) {
      var eq = c.querySelector('.st-eq');
      if (!eq) return;
      var w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) return;
      var text = eq.textContent || '';
      entries.push({ c: c, eq: eq, w: w, h: h, text: text });
    });
    // Measure natural text widths in batches to avoid repeated layout.
    entries.forEach(function (e) {
      e.eq.style.width = 'auto';
      e.eq.style.setProperty('--m2-eq', '30px');
    });
    entries.forEach(function (e) {
      var r = document.createRange();
      r.selectNodeContents(e.eq);
      var b = r.getBoundingClientRect(), cr = e.c.getBoundingClientRect();
      var scale = e.c.offsetWidth ? cr.width / e.c.offsetWidth : 1;
      e.natural = b.width / (scale || 1);
    });
    entries.forEach(function (e) {
      var here = e.c.classList.contains('here');
      var tried = !!e.c.querySelector('.why');
      var side = Math.max(two ? 12 : 16, e.w * (two || tried ? .14 : here ? .26 : .22));
      var availW = Math.max(8, e.w - side);
      var availH = Math.max(8, here ? e.h * .34 : tried ? e.h * .45 : e.h * .66);
      var max = Math.min(here ? 38 : 48, e.h * (here ? .32 : .44));
      var size = Math.min(max, e.natural ? 30 * availW / e.natural : max, availH / 1.12);
      size = Math.max(4, Math.floor(size * 2) / 2);
      e.eq.style.setProperty('--m2-eq', size + 'px');
      e.eq.style.width = '100%';
      e.size = size;
    });
    // Account for font rounding and fallback glyphs.
    for (var pass = 0; pass < 4; pass++) {
      var bad = entries.filter(function (e) { return e.eq.scrollWidth > e.eq.clientWidth && e.size > 4; });
      if (!bad.length) break;
      bad.forEach(function (e) {
        e.size = Math.max(4, e.size - (pass === 3 ? 2 : 1));
        e.eq.style.setProperty('--m2-eq', e.size + 'px');
      });
    }
    hereMask = cells.map(function (c) { return c.classList.contains('here') ? '1' : '0'; }).join('');
  }

  function fitMessage() {
    if (!active || left) return;
    var msg = $('bubbleMsg'), bubble = $('bubble');
    if (!msg || !bubble || !bubble.clientHeight) return;
    var size = body.classList.contains('m2-short') ? 23 : isPortrait() ? 16 : 19;
    bubble.style.setProperty('--m2-msg', size + 'px');
    var guard = 0;
    function overflow() {
      var b = bubble.getBoundingClientRect(), m = msg.getBoundingClientRect();
      return m.bottom > b.bottom - 2 || m.top < b.top + 1 || m.right > b.right - 2 ||
        msg.scrollWidth > msg.clientWidth + 1;
    }
    while (guard++ < 16 && size > 10 && overflow()) {
      size -= .5;
      bubble.style.setProperty('--m2-msg', size + 'px');
    }
  }
  var explainTimer = 0;
  function syncExplanations() {
    if (!active || left) return;
    var explained = Array.prototype.slice.call(board.querySelectorAll(':scope > .cell'));
    board.querySelectorAll(':scope > .cell > .why').forEach(function (why) {
      var c = why.parentElement;
      if (!c.clientHeight) return;
      why.style.removeProperty('font-size');
      var size = parseFloat(getComputedStyle(why).fontSize) || 12;
      var limit = c.clientHeight * .52;
      while (size > 7 && (why.offsetHeight > limit || why.scrollWidth > why.clientWidth + 1)) {
        size -= .5;
        why.style.setProperty('font-size', size + 'px', 'important');
      }
    });
    board.querySelectorAll(':scope > .actor.p1, :scope > .actor.p2').forEach(function (a) {
      var ar = a.getBoundingClientRect();
      var x = ar.left + ar.width / 2, y = ar.top + ar.height / 2;
      var hide = explained.some(function (c) {
        if (!c.querySelector(':scope > .why')) return false;
        var r = c.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
      a.classList.toggle('m2-explain', hide);
    });
  }

  function positionToast() {
    var bubble = $('bubble');
    if (!bubble) return;
    var b = bubble.getBoundingClientRect();
    var parent = game.parentElement || game;
    var p = parent.getBoundingClientRect();
    var scale = parent.offsetWidth ? p.width / parent.offsetWidth : 1;
    if (!b.width) return;
    root.style.setProperty('--m2-toast-x', ((b.left + b.width / 2 - p.left) / scale) + 'px');
    root.style.setProperty('--m2-toast-y', ((b.top + b.height / 2 - p.top) / scale) + 'px');
    root.style.setProperty('--m2-toast-w', (b.width / scale) + 'px');
    root.style.setProperty('--m2-toast-h', (b.height / scale) + 'px');
  }
  function scheduleFit() {
    if (!active || left || fitRaf) return;
    fitRaf = requestAnimationFrame(function () {
      fitRaf = 0;
      if (!active || left) return;
      fitEquations(); fitMessage(); positionToast(); alignScene(); syncExplanations();
    });
  }

  function renderCombo() {
    var label = two ? 'Combo ' + combos[0] + ' / ' + combos[1] : 'Combo ' + combos[0];
    comboEl.querySelector('span').textContent = label;
    comboEl.dataset.combo = String(combos[0]);
    comboEl.classList.toggle('m2-high', Math.max(combos[0], combos[1]) >= 3);
  }
  function localPoint(el) {
    var r = el.getBoundingClientRect(), g = game.getBoundingClientRect();
    var scale = game.offsetWidth ? g.width / game.offsetWidth : 1;
    return { x: (r.left + r.width / 2 - g.left) / scale, y: (r.top + r.height / 2 - g.top) / scale, w: r.width / scale, h: r.height / scale };
  }
  function burst(el, count, clear) {
    if (!el || reduced() || left) return;
    var p = localPoint(el);
    var now = performance.now();
    for (var i = 0; i < count; i++) {
      var part = particles[particleIndex++ % particles.length];
      var angle = -Math.PI / 2 + (i / Math.max(1, count - 1) - .5) * Math.PI * 1.7;
      var speed = (clear ? 100 : 48) + (i % 5) * (clear ? 23 : 15);
      var kind = night && (clear || i % 3 === 0) ? 'firefly' : clear ? 'confetti' : i % 2 ? 'petal' : 'crumb';
      part.el.className = 'm2-particle ' + kind;
      part.el.style.background = kind === 'crumb' ? '#b9783f' : colors[i % colors.length];
      part.el.style.display = 'block';
      part.x = clear ? p.x + ((i * 37) % 100 / 100 - .5) * p.w * .85 : p.x;
      part.y = clear ? p.y + ((i * 19) % 70 / 100 - .2) * p.h * .55 : p.y;
      part.vx = Math.cos(angle) * speed * (clear ? 1.5 : 1.3);
      part.vy = Math.sin(angle) * speed;
      part.start = now; part.duration = clear ? 1150 : 680;
      part.gravity = kind === 'firefly' ? -35 : 170;
      part.alive = true;
      part.el.style.transform = 'translate(' + part.x + 'px,' + part.y + 'px)';
      part.el.style.opacity = '1';
    }
    if (!particleRaf) particleRaf = requestAnimationFrame(tick);
  }
  function tick(now) {
    particleRaf = 0;
    var alive = false;
    particles.forEach(function (p) {
      if (!p.alive) return;
      var t = Math.max(0, (now - p.start) / 1000), k = t * 1000 / p.duration;
      if (k >= 1) { p.alive = false; p.el.style.display = 'none'; return; }
      alive = true;
      var x = p.x + p.vx * t, y = p.y + p.vy * t + .5 * p.gravity * t * t;
      p.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + Math.round(k * 240) + 'deg)';
      p.el.style.opacity = String(k < .55 ? 1 : Math.max(0, (1 - k) / .45));
    });
    if (alive && active && !left) particleRaf = requestAnimationFrame(tick);
  }
  function react(el, cls, ms) {
    if (!el || reduced()) return;
    el.classList.remove('m2-chomp', 'm2-dance', 'm2-miss', 'm2-wobble');
    void el.offsetWidth;
    el.classList.add(cls);
    later(function () { el.classList.remove(cls); }, ms);
  }

  function motionChanged() {
    if (!active || left) return;
    body.classList.toggle('m2-reduced', reduced());
    if (reduced()) clearTransient();
    buildAmbient();
  }
  function leave() {
    if (!active || left) return;
    clearTransient();
    if (fitRaf) cancelAnimationFrame(fitRaf);
    fitRaf = 0;
    left = true;
    loadToken++;
    currentArt = '';
    if (preloader) { preloader.onload = null; preloader.onerror = null; preloader.removeAttribute('src'); preloader = null; }
    ambient.textContent = ''; ambient.dataset.kind = 'none';
    layers.forEach(function (l) { l.classList.remove('on'); l.style.backgroundImage = ''; });
    scene.dataset.art = '';
  }
  function visibility() {
    body.classList.toggle('m2-paused', document.hidden);
  }
  function toggleNight() {
    night = !night;
    updateScene();
    buildAmbient();
    scheduleFit();
  }
  function init(options) {
    if (active || !game || !options) return;
    active = true; two = !!options.two; relayout = options.layout || null;
    var q = new URLSearchParams(location.search).get('starlight');
    night = q === '1' || q === 'true' || q === 'munch' || body.classList.contains('st-starlight-round');
    root.classList.add('munch2'); body.classList.add('munch2');
    body.classList.toggle('m2-reduced', reduced());

    scene = make('div', 'm2-scene');
    scene.id = 'm2Scene'; scene.setAttribute('aria-hidden', 'true');
    layers = [make('div', 'm2-bg', scene), make('div', 'm2-bg', scene)];
    make('div', 'm2-tint', scene);
    moon = make('div', 'm2-sky', scene);
    moon.innerHTML = '<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><path d="M36 33A17 17 0 0 1 16 7a17 17 0 1 0 20 26z" fill="#fff2b8"/></svg>';
    ambient = make('div', 'm2-ambient', scene);
    game.insertBefore(scene, game.firstChild);
    fx = make('div', 'm2-fx', game); fx.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 32; i++) particles.push({ el: make('i', 'm2-particle', fx), alive: false });
    ghost = make('div', 'm2-ghost', wrap); ghost.hidden = true; ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;

    comboEl = make('div', '', game); comboEl.id = 'm2Combo';
    comboEl.innerHTML = FLOWER + '<span></span>';
    comboEl.setAttribute('aria-label', 'Cosmetic combo');
    renderCombo();

    toggle = make('button', '', null);
    toggle.type = 'button'; toggle.id = 'm2Toggle';
    game.querySelector('.top').insertBefore(toggle, game.querySelector('.more-wrap'));
    toggle.addEventListener('click', function (e) {
      e.stopPropagation(); toggleNight();
      if (e.detail) toggle.blur();
    });

    // Existing floating effects use viewport coordinates; map them into the scaled stage.
    ['sparkle','plusText'].forEach(function (name) {
      var original = A.UI[name];
      if (typeof original !== 'function') return;
      A.UI[name] = function (x, y, extra) {
        var args = Array.prototype.slice.call(arguments);
        var stage = document.querySelector('.stage-scale');
        if (active && !left && stage && stage.offsetWidth) {
          var r = stage.getBoundingClientRect(), sc = r.width / stage.offsetWidth;
          args[0] = (x - r.left) / sc;
          args[1] = (y - r.top) / sc;
        }
        return original.apply(this, args);
      };
    });

    window.addEventListener('resize', resize, true);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
    if (motion) {
      if (motion.addEventListener) motion.addEventListener('change', motionChanged);
      else if (motion.addListener) motion.addListener(motionChanged);
    }
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted || !left) return;
      left = false; resize(); buildAmbient();
    });
    if (window.MutationObserver) {
      observer = new MutationObserver(function () {
        var b = $('bubbleMsg');
        if (!b) return;
        fitMessage(); positionToast();
        if (document.querySelector('.boardToast')) positionToast();
        scheduleFit();
      });
      var watched = [$('bubbleMsg'), $('levelChip'), $('ruleTxt')];
      watched.forEach(function (el) { if (el) observer.observe(el, { childList: true, characterData: true, subtree: true }); });
      screenObserver = new MutationObserver(function () {
        if (!game.classList.contains('on') && !left) leave();
      });
      screenObserver.observe(game, { attributes: true, attributeFilter: ['class'] });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleFit);
    document.addEventListener('DOMContentLoaded', resize);
    resize();
    buildAmbient();
  }

  function on(type, d) {
    if (!active) return;
    d = d || {};
    if (type === 'leave') { leave(); return; }
    if (left) return;
    if (type === 'before') { snapshot(); return; }
    if (type === 'start') {
      if (d.fresh) combos = [0, 0];
      renderCombo();
      return;
    }
    if (type === 'board') {
      cells = Array.prototype.slice.call(board.querySelectorAll(':scope > .cell'));
      cells.forEach(function (c) {
        var crumb = c.querySelector('.crumb');
        if (crumb) crumb.innerHTML = FLOWER;
      });
      fitEquations();
      if (!reduced()) {
        board.classList.add('m2-enter');
        later(function () { board.classList.remove('m2-enter'); }, 420);
      }
      scheduleFit();
      return;
    }
    if (type === 'fit') { fitEquations(); return; }
    if (type === 'place') {
      scheduleFit();
      clearTimeout(explainTimer); timers.delete(explainTimer);
      explainTimer = later(syncExplanations, 230);
      var mask = '';
      for (var j = 0; j < cells.length; j++) mask += cells[j].classList.contains('here') ? '1' : '0';
      if (mask !== hereMask) fitEquations();
      return;
    }
    if (type === 'correct') {
      var i = d.player || 0;
      combos[i]++;
      renderCombo();
      react(d.actor, 'm2-chomp', 560);
      burst(d.cell, night ? 10 : 12, false);
      if (!reduced()) {
        comboEl.classList.remove('m2-pop'); void comboEl.offsetWidth; comboEl.classList.add('m2-pop');
        later(function () { comboEl.classList.remove('m2-pop'); }, 420);
      }
      if (combos[i] >= 2 && combos[i] % 2 === 0) chime(false);
      return;
    }
    if (type === 'miss') {
      later(function () { if (relayout) relayout(); scheduleFit(); syncExplanations(); }, 250);
      combos[d.player || 0] = 0;
      renderCombo();
      react(d.actor, 'm2-miss', 620);
      react(d.cell, 'm2-wobble', 570);
      later(function () {
        if (relayout) relayout();
        scheduleFit(); syncExplanations();
      }, 0);
      return;
    }
    if (type === 'clear') {
      board.querySelectorAll('#me, #me2').forEach(function (a) { react(a, 'm2-dance', 880); });
      burst(board, 28, true);
      chime(true);
    }
  }

  window.Munch2 = {
    init: init, on: on, active: function () { return active; }, tileWidth: tileWidth,
    state: function () {
      return { active: active, left: left, night: night, reduced: reduced(), combos: combos.slice(),
        timers: timers.size, particles: particles.filter(function (p) { return p.alive; }).length,
        particlePool: particles.length, pendingFrames: (fitRaf ? 1 : 0) + (particleRaf ? 1 : 0), art: currentArt };
    }
  };
})(window.Arcade);
