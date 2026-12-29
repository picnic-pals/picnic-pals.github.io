/* Bubble Pop 2.0 — Sky Islands presentation layer.
   Reads window.__bubble.G and decorates the existing DOM. It never writes game state, scores, saves,
   mastery, practice evidence, pace, or bubble positions, and it never plays sound. */
(function (A) {
  'use strict';
  var _seed = 0x5eeda11;
  function b2Rand() { _seed = (_seed + 0x6D2B79F5) | 0; var t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  if (!A || !window.__bubble) return;
  var G = window.__bubble.G, B = window.__bubble.B;
  var root = document.getElementById('bubble'), field = document.getElementById('field');
  if (!root || !field) return;
  var body = document.body, html = document.documentElement;
  body.classList.add('b2-on');

  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() {
    var s = (A.Store && A.Store.settings) || {};
    return !!((motion && motion.matches) || s.reducedMotion || s.reduceMotion || html.classList.contains('reduce-motion') || body.classList.contains('reduce-motion'));
  }
  function syncMotion() { body.classList.toggle('b2-reduced', reduced()); }
  syncMotion();
  if (motion && motion.addEventListener) motion.addEventListener('change', syncMotion);

  function portrait() { return html.getAttribute('data-stage') !== 'landscape'; }
  function scale() { var r = root.getBoundingClientRect(); var w = portrait() ? 400 : 1024; return r.width / w || 1; }

  /* ---------- preload both scenes so orientation changes never flash ---------- */
  ['art/sky-islands-day.webp', 'art/sky-islands-day-portrait.webp'].forEach(function (src) { var im = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {}); });

  /* ---------- drifting decorations ---------- */
  var CLOUD = '<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M26 48 C13 48 6 41 6 33 C6 25 14 19 24 20 C27 11 38 6 50 9 C58 5 72 6 79 15 C88 12 100 17 103 26 C111 27 115 33 114 39 C113 46 106 49 96 49 Z" fill="#fff9fd" stroke="#e8d6f0" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  function balloon(a, b, c) {
    return '<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M30 4 C48 4 56 20 54 34 C52 48 40 58 30 62 C20 58 8 48 6 34 C4 20 12 4 30 4 Z" fill="' + a + '" stroke="#6b557f" stroke-width="2.5"/>' +
      '<path d="M30 4 C36 16 36 48 30 62 C24 48 24 16 30 4 Z" fill="' + b + '"/><path d="M30 4 C42 14 46 46 30 62" fill="none" stroke="' + c + '" stroke-width="5" opacity=".9"/>' +
      '<path d="M24 62 L36 62 L34 68 L26 68 Z" fill="#c99a62" stroke="#6b557f" stroke-width="2"/><path d="M27 68 L25 76 L35 76 L33 68" fill="none" stroke="#6b557f" stroke-width="1.6"/>' +
      '<rect x="24" y="76" width="12" height="9" rx="2" fill="#d9a56c" stroke="#6b557f" stroke-width="2"/><ellipse cx="20" cy="20" rx="4" ry="7" fill="#fff" opacity=".7" transform="rotate(20 20 20)"/></svg>';
  }
  var deco = document.createElement('div');
  deco.className = 'b2-deco'; deco.setAttribute('aria-hidden', 'true');
  deco.innerHTML = '<span class="b2-cloud c1">' + CLOUD + '</span><span class="b2-cloud c2">' + CLOUD + '</span><span class="b2-cloud c3">' + CLOUD + '</span>' +
    '<span class="b2-balloon p1">' + balloon('#ffd1e6', '#fff4b8', '#bfe6ff') + '</span><span class="b2-balloon p2">' + balloon('#c9f0e4', '#ffe0a8', '#f7c6e0') + '</span>';
  root.insertBefore(deco, root.firstChild);

  /* ---------- drawn icons replace emoji ---------- */
  var BUBBLE_ICON = '<svg class="b2-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#bfe3ff" stroke="#49365f" stroke-width="2.4"/><ellipse cx="11.5" cy="11" rx="3.4" ry="2" fill="#fff" transform="rotate(-35 11.5 11)"/><circle cx="26" cy="6" r="3" fill="#ffd1e6" stroke="#49365f" stroke-width="1.6"/></svg>';
  var WIND_ICON = '<svg class="b2-ico" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 11h15a4 4 0 1 0-4-4" fill="none" stroke="#5b8fd6" stroke-width="3" stroke-linecap="round"/><path d="M4 17h21a4 4 0 1 1-4 4" fill="none" stroke="#8f7ad6" stroke-width="3" stroke-linecap="round"/><path d="M4 23h9" fill="none" stroke="#5b8fd6" stroke-width="3" stroke-linecap="round"/></svg>';
  var HOME_ICON = '<svg class="b2-ico" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15L16 5l12 10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 14v12h16V14" fill="#fffaf0" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><rect x="13" y="18" width="6" height="8" rx="1.5" fill="#f2a3c0"/></svg>';
  var STAR_ICON = '<svg class="b2-ico" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l3.8 8.6 9.2.9-7 6.2 2.1 9.1L16 23l-8.1 4.8 2.1-9.1-7-6.2 9.2-.9z" fill="#ffd95a" stroke="#8a5a1c" stroke-width="2" stroke-linejoin="round"/></svg>';
  var EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{FE0F}\u{2190}-\u{21FF}]/u;
  var LEAD = /^[\s\u2600-\u27BF\uFE0F]*(?:[\uD800-\uDBFF][\uDC00-\uDFFF])?[\s\uFE0F]*/;
  function swapEmojiText(el, icon) {
    if (!el || !EMOJI.test(el.textContent)) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, nodes = [];
    while ((n = walker.nextNode())) if (EMOJI.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (t) {
      var txt = t.nodeValue.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{FE0F}\u{2190}-\u{21FF}]/gu, '').replace(/\s+/g, ' ');
      var span = document.createElement('span');
      span.innerHTML = icon;
      t.parentNode.insertBefore(span.firstChild, t);
      t.nodeValue = txt;
    });
  }
  function tidyEmoji(scope) {
    scope = scope || document;
    var bar = document.querySelector('#stormBar b'); if (bar) swapEmojiText(bar, WIND_ICON);
    scope.querySelectorAll('.daysum').forEach(function (p) {
      // leading bubble, storm bonus
      var tn = p.firstChild;
      if (tn && tn.nodeType === 3 && EMOJI.test(tn.nodeValue)) {
        var span = document.createElement('span'); span.innerHTML = BUBBLE_ICON;
        p.insertBefore(span.firstChild, tn);
      }
      // the leading bubble is already drawn above; drop its leftover glyph so it is not redrawn as wind
      if (tn && tn.nodeType === 3 && tn.parentNode === p && p.querySelector(':scope > .b2-ico')) tn.nodeValue = tn.nodeValue.replace(LEAD, '')
      swapEmojiText(p, WIND_ICON);
    });
    scope.querySelectorAll('.rushart').forEach(function (r) {
      if (EMOJI.test(r.textContent)) r.innerHTML = WIND_ICON + BUBBLE_ICON;
    });
    scope.querySelectorAll('.rushask button, .rushask .bigbtn, .bubbledone button, .bubbledone .bigbtn, .card .tag, .tag').forEach(function (b) { swapEmojiText(b, b.textContent.indexOf('\uD83C\uDFE0') >= 0 ? HOME_ICON : BUBBLE_ICON); });
    scope.querySelectorAll('.toast').forEach(function (b) { swapEmojiText(b, STAR_ICON); });
    // peek / sound pop-outs and any icon that fell back to an emoji glyph
    scope.querySelectorAll('.popout, .bub .pp-emoji, .target .pp-emoji').forEach(function (e) {
      if (e.classList.contains('popout') && e.children.length === 0 && EMOJI.test(e.textContent)) {
        var key = e.textContent.trim();
        if (A.Icons && A.Icons.html) { var h = A.Icons.html(key, { size: 64, decorative: true, cls: 'pp-pic' }); if (h.indexOf('pp-emoji') < 0) { e.innerHTML = h; return; } }
        e.innerHTML = BUBBLE_ICON;
      }
    });
  }

  /* ---------- question card: mark cards that show a picture and a word ---------- */
  var target = document.getElementById('target');
  function markCard() {
    if (!target) return;
    var pic = target.querySelector(':scope > .emo, :scope > .sw, :scope > .shp');
    var word = target.querySelector(':scope > b:not(.sent)');
    target.classList.toggle('b2-pair', !!(pic && word));
    target.classList.toggle('b2-storm', !!(G.storm && G.storm.on));
    var bar = document.getElementById('stormBar');
    if (bar) {
      var rr = root.getBoundingClientRect(), sc = scale();
      var bottom = (target.getBoundingClientRect().bottom - rr.top) / sc;
      root.style.setProperty('--b2-storm-top', Math.round(bottom + 10) + 'px');
    }
  }

  /* ---------- bubbles: inner wrapper for wobble, fade near the card and the edges ---------- */
  function wrapBubble(el) {
    if (el.__b2) return;
    el.__b2 = true;
    var inner = document.createElement('span');
    inner.className = 'b2-inner';
    while (el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner);
    inner.style.setProperty('--b2-delay', (-b2Rand() * 3.6).toFixed(2) + 's');
  }
  function fadeBubbles() {
    var rr = root.getBoundingClientRect(), sc = scale();
    var cardBottom = target ? (target.getBoundingClientRect().bottom - rr.top) / sc : 0;
    var bar = document.getElementById('stormBar');
    if (bar && bar.classList.contains('on')) cardBottom = Math.max(cardBottom, (bar.getBoundingClientRect().bottom - rr.top) / sc);
    var dots = document.getElementById('dots');
    if (dots) cardBottom = Math.max(cardBottom, (dots.getBoundingClientRect().bottom - rr.top) / sc);
    var H = rr.height / sc, W = rr.width / sc;
    var fade = 46, edge = 34;
    var list = field.querySelectorAll('.bub');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      wrapBubble(el);
      if (el.classList.contains('popped') || el.classList.contains('peekpop') || el.classList.contains('fade')) continue;
      var r = el.getBoundingClientRect();
      var top = (r.top - rr.top) / sc, bottom = (r.bottom - rr.top) / sc, left = (r.left - rr.left) / sc, right = (r.right - rr.left) / sc;
      var h = bottom - top;
      // fully gone once the bubble has slid under the card; fades over the last stretch before that
      // hidden once fully under the card line, fading over the stretch before that
      // short, crisp fade right before the card so poppable bubbles stay solid and readable
      var a = Math.max(0, Math.min(1, (top - (cardBottom + 4)) / 20));
      // a bubble still crossing the bottom edge is hidden, then pops to full opacity quickly once inside
      if (bottom > H - 2) a = 0;
      else a *= Math.max(0, Math.min(1, (H - 2 - bottom) / 16));
      // iPad portrait letterboxes the sides: hide a bubble while crossing a side edge, fade in quickly once inside
      if (left < 1 || right > W - 1) a = 0;
      else a *= Math.max(0, Math.min(1, Math.min(left - 1, W - 1 - right) / 10));
      var v = a.toFixed(3);
      if (el.__b2op !== v) { el.__b2op = v; el.style.setProperty('--b2-op', v); }
    }
  }

  /* ---------- bursts ---------- */
  var STAR = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l3.8 8.6 9.2.9-7 6.2 2.1 9.1L16 23l-8.1 4.8 2.1-9.1-7-6.2 9.2-.9z" fill="#ffe27a" stroke="#8a5a1c" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  function burstAt(el, combo) {
    var rr = root.getBoundingClientRect(), sc = scale(), r = el.getBoundingClientRect();
    var cx = (r.left + r.width / 2 - rr.left) / sc, cy = (r.top + r.height / 2 - rr.top) / sc, d = r.width / sc;
    var fx = document.createElement('div');
    fx.className = 'b2-burst' + (combo > 1 ? ' combo' : '');
    fx.style.left = cx + 'px'; fx.style.top = cy + 'px';
    var tint = getComputedStyle(el).getPropertyValue('--tint').trim() || '#bfe3ff';
    if (el.classList.contains('golden')) tint = '#ffd95a';
    var ring = document.createElement('b'); ring.className = 'ring'; ring.style.width = d + 'px'; ring.style.height = d + 'px';
    fx.appendChild(ring);
    var n = reduced() ? 6 : (combo > 1 ? 14 : 10);
    for (var i = 0; i < n; i++) {
      var ang = (i / n) * Math.PI * 2 + b2Rand() * .3;
      var dist = d * (.55 + b2Rand() * .35) * (combo > 1 ? 1.2 : 1);
      var p = document.createElement('i');
      var star = combo > 1 && i % 3 === 0;
      if (star) { p.className = 'star'; p.innerHTML = STAR; }
      var s = star ? 22 : Math.round(d * (.09 + b2Rand() * .07));
      p.style.setProperty('--s', s + 'px');
      p.style.setProperty('--c', i % 2 ? tint : '#fffaf0');
      p.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      p.style.setProperty('--dy', (Math.sin(ang) * dist + d * .12).toFixed(1) + 'px');
      fx.appendChild(p);
    }
    root.appendChild(fx);
    setTimeout(function () { fx.remove(); }, 900);
    if (combo > 1) {
      var lab = document.createElement('div');
      lab.className = 'b2-combo-pop';
      lab.textContent = combo + ' in a row!';
      lab.style.left = cx + 'px'; lab.style.top = (cy - d * .55) + 'px';
      root.appendChild(lab);
      setTimeout(function () { lab.remove(); }, 1100);
    }
  }

  /* ---------- streak badge (cosmetic) ---------- */
  var badge = document.createElement('div');
  badge.className = 'b2-combo'; badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="15" cy="23" r="11" fill="#ffc6df" stroke="#49365f" stroke-width="2.5"/><circle cx="29" cy="12" r="7" fill="#b5ebdf" stroke="#49365f" stroke-width="2.5"/><circle cx="31" cy="30" r="4" fill="#ffe58b" stroke="#49365f" stroke-width="2"/><path d="M9 21q1-5 6-6" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></svg><span></span>';
  root.appendChild(badge);
  var combo = 0, lastPops = G.res.pops, lastTarget = G.t, lastPhase = G.phase, stormN = 0;
  function showBadge() {
    var s = badge.querySelector('span');
    if (combo >= 2 && G.phase === 'play') {
      s.textContent = combo + ' in a row!';
      badge.classList.add('show');
      badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
    } else badge.classList.remove('show');
  }
  function react(cls) {
    var f = document.getElementById('friend'); if (!f || reduced()) return;
    f.classList.remove('b2-cheer', 'b2-oops'); void f.offsetWidth; f.classList.add(cls);
    setTimeout(function () { f.classList.remove(cls); }, 900);
  }

  // Watch for pops by observing class changes on bubbles. The game adds popped/peekpop for correct pops
  // (and every toddler pop), boing for wrong ones.
  var seen = new WeakSet();
  function onBubbleClass(el) {
    if (!el.classList || !el.classList.contains('bub')) return;
    if ((el.classList.contains('popped') || el.classList.contains('peekpop')) && !seen.has(el)) {
      seen.add(el);
      var storm = G.storm && G.storm.on;
      if (storm) { stormN++; burstAt(el, stormN >= 3 ? Math.min(stormN, 9) : 1); return; }
      // combo counts consecutive correct pops; toddler rounds pop everything, so count those too
      combo++;
      burstAt(el, combo);
      showBadge();
      if (combo >= 3) react('b2-cheer');
    } else if (el.classList.contains('boing')) {
      combo = 0; stormN = 0; showBadge(); react('b2-oops');
    }
  }
  var mo = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'attributes') onBubbleClass(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1) { if (n.classList.contains('bub')) wrapBubble(n); tidyEmoji(n.parentNode || document); } }
    }
    markCard();
  });
  mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  var bodyMo = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) for (var j = 0; j < muts[i].addedNodes.length; j++) { var n = muts[i].addedNodes[j]; if (n.nodeType === 1) tidyEmoji(n); }
  });
  bodyMo.observe(document.body, { childList: true, subtree: true });


  /* ---------- keep bubbles from covering each other or the friend's face ----------
     Visual offsets only (CSS translate, which moves the drawn bubble and its tap area together).
     The game's own x/y, speeds, spawn rules and counts are never changed. */
  function faceBox(sc, rr) {
    var f = document.querySelector('#friend img') || document.getElementById('friend');
    if (!f) return null;
    var r = f.getBoundingClientRect();
    if (!r.width) return null;
    var l = (r.left - rr.left) / sc - 6;
    var ri = (r.right - rr.left) / sc + 6;
    var t = (r.top - rr.top) / sc - 8;
    var b = (r.bottom - rr.top) / sc + 4;
    var wand = root.querySelector('.wand');
    if (wand) {
      var wr = wand.getBoundingClientRect();
      if (wr.width && wr.height) {
        l = Math.min(l, (wr.left - rr.left) / sc - 6);
        ri = Math.max(ri, (wr.right - rr.left) / sc + 6);
        t = Math.min(t, (wr.top - rr.top) / sc - 8);
        b = Math.max(b, (wr.bottom - rr.top) / sc + 4);
      }
    }
    return { l: l, r: ri, t: t, b: b, cx: (l + ri) / 2, w: ri - l };
  }
  function clearFace(items, face, W) {
    if (!face) return;
    for (var i = 0; i < items.length; i++) {
      var a = items[i], d = a.d;
      var ax = a.x + a.o.tx, ay = a.y + a.o.ty;
      if (ax < face.r && ax + d > face.l && ay < face.b && ay + d > face.t) {
        var toRight = face.r + 4, toLeft = face.l - d - 4;
        var canRight = toRight + d <= W - 2, canLeft = toLeft >= 2;
        var goRight = canRight && (!canLeft || Math.abs(toRight - ax) <= Math.abs(ax - toLeft));
        if (!goRight && !canLeft && canRight) goRight = true;
        if (goRight) a.o.tx += toRight - ax;
        else if (canLeft) a.o.tx += toLeft - ax;
        else a.o.ty -= (ay + d - face.t + 4); // no room beside: lift above the head
      }
    }
  }
  function clampBox(it, face, W) {
    var d = it.d, x = it.x + it.o.tx, y = it.y + it.o.ty;
    if (face && x < face.r && x + d > face.l && y < face.b && y + d > face.t) {
      if (face.r + 4 + d <= W - 2 && (x + it.r >= face.cx || face.l - d - 4 < 2)) x = face.r + 4;
      else if (face.l - d - 4 >= 2) x = face.l - d - 4;
      else y = face.t - d - 4;
    }
    x = Math.max(2, Math.min(W - d - 2, x));
    it.o.tx = x - it.x;
    it.o.ty = y - it.y;
  }
  function relax(items, face, W) {
    for (var iter = 0; iter < 8; iter++) {
      for (var i = 0; i < items.length; i++) {
        var a = items[i], ax = a.x + a.o.tx, ay = a.y + a.o.ty;
        for (var j = i + 1; j < items.length; j++) {
          var c = items[j], cx = c.x + c.o.tx, cy = c.y + c.o.ty;
          var dx = (cx + c.r) - (ax + a.r), dy = (cy + c.r) - (ay + a.r);
          var dist = Math.sqrt(dx * dx + dy * dy), min = a.r + c.r + 6;
          if (dist < min) {
            if (dist < .01) { dx = 0; dy = -1; dist = 1; }
            var push = (min - dist) / 2, ux = dx / dist, uy = dy / dist;
            var aEdge = ax <= 2.5 || ax + a.d >= W - 2.5, cEdge = cx <= 2.5 || cx + c.d >= W - 2.5;
            var aPin = aEdge || (face && ax < face.r && ax + a.d > face.l && ay + a.d >= face.t - 8 && uy < 0);
            var cPin = cEdge || (face && cx < face.r && cx + c.d > face.l && cy + c.d >= face.t - 8 && uy > 0);
            if (aPin && !cPin) { c.o.tx += ux * push * 2; c.o.ty += uy * push * 2; }
            else if (cPin && !aPin) { a.o.tx -= ux * push * 2; a.o.ty -= uy * push * 2; }
            else { a.o.tx -= ux * push; a.o.ty -= uy * push; c.o.tx += ux * push; c.o.ty += uy * push; }
            clampBox(a, face, W); clampBox(c, face, W);
            var ax2 = a.x + a.o.tx, ay2 = a.y + a.o.ty, cx2 = c.x + c.o.tx, cy2 = c.y + c.o.ty;
            var dx2 = (cx2 + c.r) - (ax2 + a.r), dy2 = (cy2 + c.r) - (ay2 + a.r), d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
            if (d2 < min - .5) {
              var vneed = Math.sqrt(Math.max(0, min * min - dx2 * dx2)) - Math.abs(dy2);
              if (vneed > 0) {
                var dir = dy2 >= 0 ? 1 : -1;
                if (aPin && !cPin) c.o.ty += dir * vneed;
                else if (cPin && !aPin) a.o.ty -= dir * vneed;
                else { a.o.ty -= dir * vneed * .5; c.o.ty += dir * vneed * .5; }
                clampBox(a, face, W); clampBox(c, face, W);
              }
            }
            ax = a.x + a.o.tx; ay = a.y + a.o.ty;
          }
        }
      }
    }
  }
  function separate() {
    var rr = root.getBoundingClientRect(), sc = scale();
    var W = rr.width / sc;
    var list = G.bubbles.filter(function (b) { return !b.gone && b.el.isConnected; });
    var items = list.map(function (b) {
      var o = b.el.__b2off || (b.el.__b2off = { x: 0, y: 0, tx: 0, ty: 0 });
      var q = b.el.getBoundingClientRect();
      // drawn position in design px (includes the game's sway), minus our own current offset
      var wd = (q.width / sc) || b.d;
      return { b: b, o: o, d: wd, x: (q.left - rr.left) / sc - o.x, y: (q.top - rr.top) / sc - o.y, r: wd / 2 };
    });
    items.forEach(function (it) { it.o.tx = 0; it.o.ty = 0; });
    var face = faceBox(sc, rr);
    var gap = 6;
    for (var iter = 0; iter < 6; iter++) {
      for (var i = 0; i < items.length; i++) {
        var a = items[i];
        var ax = a.x + a.o.tx, ay = a.y + a.o.ty;
        for (var j = i + 1; j < items.length; j++) {
          var c = items[j];
          var cx = c.x + c.o.tx, cy = c.y + c.o.ty;
          var dx = (cx + c.r) - (ax + a.r), dy = (cy + c.r) - (ay + a.r);
          var dist = Math.sqrt(dx * dx + dy * dy), min = a.r + c.r + gap;
          if (dist < min) {
            if (dist < .01) { dx = 1; dy = 0; dist = 1; }
            var push = (min - dist) / 2;
            var ux = dx / dist, uy = dy / dist;
            a.o.tx -= ux * push; a.o.ty -= uy * push;
            c.o.tx += ux * push; c.o.ty += uy * push;
            ax = a.x + a.o.tx; ay = a.y + a.o.ty;
          }
        }
      }
    }
    for (var pass = 0; pass < 4; pass++) { clearFace(items, face, W); relax(items, face, W); }
    items.forEach(function (it) {
      var o = it.o, b = it.b;
      var nx = it.x + o.tx; nx = Math.max(2, Math.min(W - it.d - 2, nx)); o.tx = nx - it.x;
      var k = reduced() ? 1 : .55;
      var lx = o.x + (o.tx - o.x) * k, ly = o.y + (o.ty - o.y) * k;
      if (face && (it.x + lx) < face.r && (it.x + lx + it.d) > face.l && (it.y + ly) < face.b && (it.y + ly + it.d) > face.t) {
        lx = o.tx; ly = o.ty;
      }
      o.x = lx; o.y = ly;
    });
    for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
      var a = items[i], c = items[j];
      var dx = (c.x + c.o.x + c.r) - (a.x + a.o.x + a.r), dy = (c.y + c.o.y + c.r) - (a.y + a.o.y + a.r);
      if (Math.sqrt(dx * dx + dy * dy) < a.r + c.r + 2) {
        a.o.x = a.o.tx; a.o.y = a.o.ty; c.o.x = c.o.tx; c.o.y = c.o.ty;
      }
    }
    items.forEach(function (it) {
      var o = it.o, b = it.b;
      if (Math.abs(o.x) < .3 && Math.abs(o.tx) < .3) o.x = 0;
      if (Math.abs(o.y) < .3 && Math.abs(o.ty) < .3) o.y = 0;
      var v = o.x || o.y ? o.x.toFixed(1) + 'px ' + o.y.toFixed(1) + 'px' : '';
      if (b.el.__b2tr !== v) { b.el.__b2tr = v; b.el.style.translate = v; }
    });
  }

  function frame() {
    if (G.phase !== lastPhase || G.t !== lastTarget) {
      if (G.phase !== 'play' || (lastPhase !== 'play')) { combo = 0; stormN = 0; }
      lastPhase = G.phase; lastTarget = G.t; showBadge();
    }
    fadeBubbles();
    separate();
    requestAnimationFrame(frame);
  }
  Array.prototype.forEach.call(field.querySelectorAll('.bub'), wrapBubble);
  markCard(); tidyEmoji(document);
  requestAnimationFrame(frame);

  window.__bubble2 = {
    combo: function () { return combo; },
    reduced: reduced,
    badgeVisible: function () { return badge.classList.contains('show'); }
  };
})(window.Arcade);
