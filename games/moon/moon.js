/* Picnic Pals - Moon Picnic (moon-1215). Sideways only. Draws the locked design (Avatar, locked by the owner 12/15 6:55 PM CT;
   reference mock _incoming/moon/locked/mocks/moon2.html, launch pad layout B) from the window size, the same way as the mock.
   Rules: moon-core.js (A.Moon). Content: moon-data.js (A.MoonData).
   Flow: launch pad (Off to the Moon! / Where to?) -> 8 fuel answers (questions, stories, or the toddler's big star) -> 3-2-1 ->
   liftoff -> about 5 s of flight (skippable after the first trip to that place) -> the picnic -> (first trip there) the sticker lands
   in My Space Book. Fly again / Home.
   Every target works with a tap or a drag: drag an answer onto the rocket (or let go anywhere on the rocket side), drag a place card
   onto the rocket or Go. A miss never drains fuel: the tile greys, the question card turns gold and Bloop gives a hint.
   Read aloud: A.Voice (clips, else the device voice); stories use the device voice with word boundaries for the highlight, as the
   storybook does (js/core/storybook.js). No new clips. */
(function (A) {
  'use strict';
  var UI = A.UI, V = A.Voice, K = A.Moon, D = A.MoonData;
  UI.boot();
  var P = A.Store.active();
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }
  var qs = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var q = kv.split('='); if (q[0]) qs[decodeURIComponent(q[0])] = decodeURIComponent(q[1] || ''); });
  var FAST = qs.fast === '1';
  var ART = A.ROOT + 'art/moon/', FR = A.ROOT + 'assets/picnic/friends/';
  var FRIENDS = ['strawberry', 'apple', 'corn', 'blueberry'];
  var app = document.getElementById('mp');
  function syncOrientation() {
    if (A.Orient && A.Orient.want) A.Orient.want(Math.min(innerWidth, innerHeight) >= 600 ? 'any' : 'sideways');
  }
  syncOrientation();
  var G = { view: '', R: null, sel: null, busy: false, missed: {}, hint: false, q: null, story: null, log: [], tst: Date.now(), res: null, rewards: [], newStk: null, bookOpen: false, skipOK: false, timers: [], narr: 0, word: -1 };
  window.__moon = { G: G, K: K };
  function wait(ms) { return new Promise(function (r) { G.timers.push(setTimeout(r, FAST ? Math.min(ms, 60) : ms)); }); }
  function clearTimers() { G.timers.forEach(clearTimeout); G.timers = []; }
  function say(parts, kind) { try { return V.say(parts, { kind: kind || 'prompt', bubble: false }); } catch (e) { return Promise.resolve(); } }
  function sfx(n) { try { A.Audio.sfx(n); } catch (e) {} }
  function save() { try { A.Store.save(); } catch (e) {} }

  /* ---------- geometry (from the mock) ---------- */
  var W, H, stacked, ph, u, M, homeS;
  function dims() { W = Math.max(1, window.innerWidth || 1024); H = Math.max(1, window.innerHeight || 768); stacked = H > W; ph = H < 600; u = Math.min(H / 768, W / 1024); M = Math.max(10, 14 * u); homeS = Math.max(64, 76 * u); }
  function px(v) { return Math.round(v) + 'px'; }
  function el(tag, cls, css, html, par) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) for (var k in css) e.style[k] = css[k]; if (html) e.innerHTML = html; if (tag === 'button') e.type = 'button'; (par || app).appendChild(e); return e; }
  function img(src, cls, css, par) { var e = el('img', cls, css, null, par); e.src = src; e.alt = ''; e.draggable = false; return e; }
  var SPK = function (s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#fff"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'; };
  var PLAY = function (s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M7 4.5v15c0 .8.9 1.3 1.6.8l11-7.5a1 1 0 000-1.6l-11-7.5C7.9 3.2 7 3.7 7 4.5z" fill="#fff"/></svg>'; };
  var AGAIN = function (s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M12 4a8 8 0 107.4 5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20.5 3.5v6h-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
  var SKIP = function (s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M4 5.5v13l8-6.5zM12 5.5v13l8-6.5z" fill="#6b4423"/></svg>'; };
  function sparkle(x, y, s, op, col, par) { return el('div', 'mp-spark', { left: px(x - s / 2), top: px(y - s / 2), opacity: op || 1, animationDelay: (Math.round(x + y) % 9) * .2 + 's' }, '<svg viewBox="0 0 20 20" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M10 0C11 7 13 9 20 10 13 11 11 13 10 20 9 13 7 11 0 10 7 9 9 7 10 0z" fill="' + (col || '#fff6c8') + '"/></svg>', par); }
  function twinkles() { for (var i = 0; i < 26; i++) { var x = ((i * .618034 + .13) % 1) * 100, y = ((i * .7548777 + .31) % 1) * 55; el('i', 'mp-tw', { left: x + '%', top: y + '%', transform: 'scale(' + (.5 + (i % 4) * .3) + ')', animationDelay: (i % 7) * .45 + 's' }); } }
  function base(bg) { G.viewAt = Date.now(); app.innerHTML = ''; app.style.background = bg || ''; G.rig = null; if (!bg) twinkles(); }
  function home() { var b = el('button', 'mp-home', { left: px(M), top: px(M), width: px(homeS), height: px(homeS) }, '<img src="' + A.ROOT + 'art/ui/home-128.webp" alt="" draggable="false">'); b.setAttribute('data-k', 'home'); UI.bindHome(b, goHome); return b; }
  function btn(x, y, w, h, label, cls, icon, k) {
    var b = el('button', 'mp-btn ' + (cls || ''), { left: px(x), top: px(y), width: px(w), height: px(h), fontSize: px(h * .46) }, (icon || PLAY)(Math.round(h * .42)) + '<span>' + label + '</span>');
    if (k) b.setAttribute('data-k', k); b.setAttribute('aria-label', label); return b;
  }

  /* ---------- the rocket rig: rocket on the pad with the 4 friends in the windows, the 8-segment gauge ---------- */
  function rocket(cx, bottom, h, fuel, pose, par) {
    var w = h * 599 / 782, r = el('div', 'mp-rk', { left: px(cx - w / 2), top: px(bottom - h), width: px(w), height: px(h) }, '<img class="body" src="' + ART + 'pieces/rocket.webp" alt="" draggable="false">', par);
    r.style.setProperty('--rw', w + 'px'); r.setAttribute('data-k', 'rocket');
    var pos = [[36.2, 39.8], [63.6, 39.8], [36.1, 58.8], [63.6, 58.8]], wins = [];
    pos.forEach(function (p, i) { var d = document.createElement('div'); d.className = 'win'; d.style.left = p[0] + '%'; d.style.top = p[1] + '%';
      d.innerHTML = '<img src="' + ART + 'pieces/win_' + FRIENDS[i] + '_' + (pose || 'front') + '.webp" alt="" draggable="false">'; r.appendChild(d); wins.push(d.firstChild); });
    var L = document.createElement('div'); L.className = 'lights'; var lights = [];
    for (var i = 0; i < 8; i++) { var k = document.createElement('i'); if (i < fuel) k.className = 'on'; L.appendChild(k); lights.push(k); }
    r.appendChild(L);
    if (fuel >= 8) flame(r, w);
    return { w: w, h: h, el: r, wins: wins, lights: lights };
  }
  function flame(r, w) { if (r.querySelector('.flame')) return; var f = document.createElement('img'); f.className = 'flame'; f.src = ART + 'pieces/flame.webp'; f.alt = ''; f.draggable = false; f.style.width = px(w * .62); r.appendChild(f); }
  function padImg(cx, bottom, w) { var h = w * 259 / 834; el('div', 'mp-pad', { left: px(cx - w / 2), top: px(bottom - h * .78), width: px(w), height: px(h) }, '<img src="' + ART + 'pieces/launchpad.webp" alt="" draggable="false">'); return h; }
  function gauge(x, y, w, h, fuel) {
    var g = el('div', 'mp-gauge', { left: px(x), top: px(y), width: px(w), height: px(h) }); g.style.setProperty('--gw', w + 'px'); g.setAttribute('data-k', 'gauge');
    var segs = []; for (var i = 0; i < 8; i++) { var s = document.createElement('div'); s.className = 'seg' + (i < fuel ? ' on' : ''); g.appendChild(s); segs.push(s); }
    var c = w * 1.25, cap = img(ART + 'pieces/fuelcan.webp', 'mp-gcap', { left: px(x + w / 2 - c / 2), top: px(y - c * .78), width: px(c) });
    return { el: g, segs: segs, cap: cap, x: x, y: y, w: w, h: h };
  }
  function leftRig(fuel, pose, small) {
    var rh = H * (ph ? .70 : (small ? .54 : .62)), bottom = H * .92, cx = W * (ph ? .21 : .235);
    // Leave the rocket and its drop targets together above the question on tall screens.
    if (stacked) { rh = Math.min(H * .30, W * .54); bottom = H * .34; cx = W * .45; }
    padImg(cx, bottom + rh * .02, rh * .95);
    var R = rocket(cx, bottom - rh * .03, rh, fuel, pose);
    var gw = Math.max(54, rh * .13), gh = rh * .74, gx = cx + R.w / 2 + gw * .7, g = gauge(gx, bottom - gh - rh * .06, gw, gh, fuel);
    G.rig = { rk: R, g: g, cx: cx, right: gx + gw, rh: rh, bottom: bottom };
    return G.rig;
  }
  function setFuel(n, pop) {
    var r = G.rig; if (!r) return;
    r.g.segs.forEach(function (s, i) { var on = i < n; if (on && !s.classList.contains('on') && pop) { s.classList.add('pop'); } s.classList.toggle('on', on); });
    r.rk.lights.forEach(function (l, i) { l.classList.toggle('on', i < n); });
  }
  function pose(p, ms) {
    var r = G.rig; if (!r) return;
    r.rk.wins.forEach(function (w, i) { w.src = ART + 'pieces/win_' + FRIENDS[i] + '_' + p + '.webp'; });
    if (ms) G.timers.push(setTimeout(function () { if (G.rig === r) pose('happy'); }, ms));
  }
  // a fuel can flies from (x, y) into the gauge, then one more segment lights up
  function fuelCan(x, y, n) {
    var r = G.rig; if (!r) { setFuel(n); return Promise.resolve(); }
    var c = r.g.w * 1.25, can = img(ART + 'pieces/fuelcan.webp', 'mp-can', { left: px(x - c / 2), top: px(y - c / 2), width: px(c), transform: 'scale(1.3)' });
    sfx('pop');
    return new Promise(function (res) {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        can.style.left = px(r.g.x + r.g.w / 2 - c / 2); can.style.top = px(r.g.y - c * .6); can.style.transform = 'scale(.8) rotate(-30deg)';
        G.timers.push(setTimeout(function () { can.style.opacity = '0'; setFuel(n, true); sfx('sparkle'); G.timers.push(setTimeout(function () { can.remove(); res(); }, FAST ? 10 : 260)); }, FAST ? 30 : 560));
      }); });
    });
  }
  function rightBox(L, top, bot) {
    if (stacked) return { x: M * 2, y: H * .39, w: W - M * 4, h: H * .61 - M * 2 };
    var x = L.right + M * 2.2, w = W - x - M * 1.5, y = ph ? M : H * top, h = H - y - (ph ? M : H * (bot == null ? top : bot)); return { x: x, y: y, w: w, h: h }; }

  /* ---------- tap or drag (site rule): a tap picks; a drag that ends on a drop zone picks; anything else springs back ---------- */
  function inRect(x, y, r, pad) { pad = pad || 0; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; }
  function pickable(node, onPick, zones) {
    var st = null;
    node.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return; if (st) return;
      st = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false }; try { node.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault();
    });
    node.addEventListener('pointermove', function (e) {
      if (!st || st.id !== e.pointerId) return;
      var dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.drag && Math.abs(dx) + Math.abs(dy) > 14) { st.drag = true; node.classList.remove('back'); node.classList.add('drag'); }
      if (st.drag) node.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.04)';
    });
    function end(e, cancel) {
      if (!st || st.id !== e.pointerId) return; var s = st; st = null;
      try { node.releasePointerCapture(e.pointerId); } catch (er) {}
      if (s.drag) {
        node.classList.remove('drag');
        var hit = !cancel && (zones ? zones() : []).some(function (z) { return z && inRect(e.clientX, e.clientY, z.getBoundingClientRect(), 10); });
        node.classList.add('back'); node.style.transform = '';
        if (hit) onPick(node, 'drag');
        return;
      }
      if (!cancel) onPick(node, 'tap');
    }
    node.addEventListener('pointerup', function (e) { end(e, false); });
    node.addEventListener('pointercancel', function (e) { end(e, true); });
    // Some touch browsers send a zero-detail click after pointerup. Only
    // handle clicks without a pointer here (keyboard / switch activation).
    node.addEventListener('click', function (e) {
      if (e.detail === 0 && !e.pointerType) onPick(node, 'key');
    });
  }
  // a tap that changes the screen must not also press the new button that appears under the finger (the browser's click follows the pointerup)
  function tapOnly(node, fn) { UI.onTap(node, function (e) { if (Date.now() - (G.viewAt || 0) < 400) return; fn(e); }); }
  function rocketZones() { var r = G.rig; return r ? [r.rk.el, r.g.el] : []; }

  /* ================= LAUNCH PAD ================= */
  function renderPad() {
    G.view = 'pad'; dims(); base(); home();
    var open = K.places(P), d = K.data(P), L = leftRig(G.R ? G.R.fuel : 0, 'front');
    if (open.indexOf(G.sel) < 0) G.sel = open.indexOf(d.last) >= 0 ? d.last : open[0];
    var B = rightBox(L, .1, .08); el('div', 'mp-panel', { left: px(B.x), top: px(B.y), width: px(B.w), height: px(B.h) });
    var th = ph ? 34 : Math.max(40, 52 * u), many = open.length > 1, title = many ? 'Where to?' : 'Off to the ' + K.placeName(open[0]) + '!';
    var tt = el('div', 'mp-ptitle', { left: px(B.x), top: px(B.y + (ph ? 10 : 22 * u)), width: px(B.w), fontSize: px(th) }, title); tt.setAttribute('data-k', 'title');
    var bh = Math.max(72, 90 * u), gap = Math.max(16, 24 * u), cTop = B.y + (ph ? 10 : 22 * u) + th + gap * .6, cH = B.h - (cTop - B.y) - bh - gap * 2.2;
    G.cards = [];
    if (many) {
      var n = open.length, cW = Math.min((B.w - gap * (n + 1)) / n, cH * 1.05), cx0 = B.x + (B.w - (cW * n + gap * (n - 1))) / 2;
      open.forEach(function (id, i) {
        var c = el('button', 'mp-dest' + (id === G.sel ? ' sel' : ''), { left: px(cx0 + i * (cW + gap)), top: px(cTop), width: px(cW), height: px(cH) }), s = Math.min(cW * .72, cH * .62);
        c.innerHTML = '<img src="' + ART + 'pieces/tile_' + id + '_plain.webp" alt="" draggable="false" style="width:' + px(s) + ';height:' + px(s) + '"><b style="font-size:' + px(Math.max(20, Math.min(cH * .17, cW * .2))) + ';margin-top:' + px(cH * .03) + '">' + K.placeName(id) + '</b>';
        c.setAttribute('data-k', 'dest-' + id); c.setAttribute('aria-label', K.placeName(id)); G.cards.push(c);
        pickable(c, function (node, how) { choosePlace(id); if (how === 'drag') go(); }, function () { return rocketZones().concat([G.goBtn]); });
      });
    } else {
      var s = Math.min(cH * .98, B.w * .6), pic = img(ART + 'pieces/tile_' + open[0] + '_plain.webp', '', { position: 'absolute', zIndex: 6, left: px(B.x + (B.w - s) / 2), top: px(cTop + (cH - s) / 2), width: px(s), filter: 'drop-shadow(0 0 18px rgba(255,230,160,.8))' });
      pic.setAttribute('data-k', 'dest-' + open[0]);
      sparkle(B.x + (B.w - s) / 2 - 4, cTop + s * .15, Math.max(18, 26 * u)); sparkle(B.x + (B.w + s) / 2 + 6, cTop + s * .7, Math.max(14, 20 * u), .8);
      pickable(pic, function (node, how) { if (how === 'drag') go(); else say([{ text: K.placeName(open[0]) }], 'target'); }, function () { return rocketZones().concat([G.goBtn]); });
    }
    var bw = Math.min(B.w * .62, 300);
    G.goBtn = btn(B.x + (B.w - bw) / 2, B.y + B.h - bh - gap * .9, bw, bh, 'Go!', 'green pulse', PLAY, 'go');
    tapOnly(G.goBtn, function () { go(); });
    if (!G.padSaid) { G.padSaid = true; say([{ text: title }], 'prompt'); }
  }
  function choosePlace(id) {
    G.sel = id; sfx('tap');
    (G.cards || []).forEach(function (c) { c.classList.toggle('sel', c.getAttribute('data-k') === 'dest-' + id); });
    say([{ text: K.placeName(id) }], 'target');
  }
  function go() {
    if (G.busy || G.view !== 'pad') return; sfx('pop');
    G.R = K.newRound(P, G.sel); G.R.place = G.sel; G.missed = {}; G.hint = false; G.padSaid = false;
    G.log.push({ ev: 'go', place: G.sel, track: G.R.track });
    if (G.R.track === 'tod') return renderTod(true);
    step();
  }

  /* ================= QUESTIONS ================= */
  function step() {
    var n = K.next(P, G.R); G.missed = {}; G.hint = false;
    if (!n) return launch();
    if (n.type === 'story') { G.story = n.story; G.q = null; return renderStory(true); }
    G.q = n.q; G.log.push({ ev: 'q', id: n.q.id, kind: n.q.kind, lvl: n.lvl, n: n.q.choices.length });
    renderQ(true);
  }
  function fit(node, maxPx, minPx, box) {   // shrink the font until the text fits its box
    var f = maxPx; node.style.fontSize = px(f);
    for (var i = 0; i < 40 && f > minPx && (node.scrollHeight > box.h + 1 || node.scrollWidth > node.clientWidth + 1); i++) { f *= .93; node.style.fontSize = px(f); }
    return f;
  }
  function renderQ(fresh) {
    G.view = 'q'; dims(); base(); home();
    var q = G.q, L = leftRig(G.R.fuel, 'happy', 1), B = rightBox(L, .06);
    el('div', 'mp-panel', { left: px(B.x), top: px(B.y), width: px(B.w), height: px(B.h) });
    var pad = ph ? 10 : 18 * u, Lx = B.x + pad, aw = B.w - pad * 2, gap = Math.max(14, 20 * u);
    var qh = stacked ? Math.min(B.h * .32, W * .21, 160) : ph ? Math.max(88, H * .245) : Math.min(H * .24, 180), qy = B.y + pad, th = B.y + B.h - pad - (qy + qh + gap);
    var card = el('div', 'mp-qcard' + (G.hint ? ' gold' : ''), { left: px(Lx), top: px(qy), width: px(aw), height: px(qh), padding: '0 ' + px(qh * .12) }); card.setAttribute('data-k', 'qcard');
    var sp = 48, lead;
    if (G.hint) { var fs = Math.min(92, qh * .85); lead = el('div', '', { width: px(fs * .85), flex: 'none' }, null, card); img(FR + 'blueberry/thinking_512.webp', 'mp-friend', { left: px(Lx - fs * .08), top: px(qy + qh - fs * .95), width: px(fs) }).setAttribute('data-k', 'bloop'); }
    else { lead = el('button', 'mp-spk', { width: px(sp), height: px(sp) }, SPK(Math.round(sp * .55)), card); lead.setAttribute('data-k', 'speak'); lead.setAttribute('aria-label', 'Hear it again'); tapOnly(lead, function () { sfx('tap'); say([{ text: q.say }], 'tap'); }); }
    var qt = el('div', 'q', null, G.hint ? q.hint : q.q, card); qt.setAttribute('data-k', 'qtext');
    var qbox = { w: aw - (G.hint ? fs * .85 : sp) - qh * .3, h: qh - 12 };
    qt.style.maxHeight = px(qbox.h); fit(qt, Math.min(qh * .34, ph ? aw / 14 : aw / 10.5, 36), 16, qbox);
    if (G.hint) tapOnly(card, function () { say([{ text: q.hint }], 'tap'); });
    // tiles: PreK/K picture + word; 1st grade and up word-only. Word-only choices sit in one centered row on phones and in a centered grid on iPad and desktop
    // (the word-only answers used to stack as wide rows on iPad and desktop, which looked long next to the short words).
    // Cards are sized to the space and capped, so they stay card-shaped on big screens.
    var n = q.choices.length, tTop = B.y + B.h - pad - th, boxes = [], k, cols, rowsN, cw, ch, gy, inRow, x0;
    if (q.pics) {   // PreK/K picture + word cards: one row, as before
      cw = (aw - gap * (n - 1)) / n;
      for (k = 0; k < n; k++) boxes.push({ left: Lx + k * (cw + gap), top: tTop, width: cw, height: th });
    } else if (ph || n <= 2) {   // phones sideways: one row of upright cards (as before); 2 choices: two cards side by side
      cw = Math.min((aw - gap * (n - 1)) / n, th * .72, 340 * Math.max(u, .8));
      ch = ph ? th : Math.min(th, Math.max(cw * 1.25, th * .5));
      x0 = Lx + (aw - (cw * n + gap * (n - 1))) / 2;
      for (k = 0; k < n; k++) boxes.push({ left: x0 + k * (cw + gap), top: tTop + (th - ch) / 2, width: cw, height: ch });
    } else {   // iPad and desktop, 3 or 4 word choices: a centered grid (2 on top; 1 centered below, or 2 below)
      cols = 2; rowsN = Math.ceil(n / cols);
      cw = Math.min((aw - gap) / cols, 330 * Math.max(u, .8));
      ch = Math.min((th - gap * (rowsN - 1)) / rowsN, cw * .62);
      gy = tTop + (th - (ch * rowsN + gap * (rowsN - 1))) / 2;
      for (k = 0; k < n; k++) {
        var row = Math.floor(k / cols); inRow = Math.min(cols, n - row * cols);
        x0 = Lx + (aw - (cw * inRow + gap * (inRow - 1))) / 2;
        boxes.push({ left: x0 + (k % cols) * (cw + gap), top: gy + row * (ch + gap), width: cw, height: ch });
      }
    }
    G.tiles = [];
    q.choices.forEach(function (c, i) {
      var box = boxes[i];
      var t = el('button', 'mp-tile' + (G.missed[c.id] ? ' miss' : '') + (fresh ? ' mp-in' : ''), { left: px(box.left), top: px(box.top), width: px(box.width), height: px(box.height), animationDelay: (i * .06) + 's' });
      t.setAttribute('data-k', 'tile-' + i); t.setAttribute('data-id', c.id); t.setAttribute('aria-label', c.word);
      if (c.pic) {
        var s = Math.min(box.width * .84, th * .64), wf = Math.min(th * .15, box.width * .2);
        t.innerHTML = '<img src="' + ART + 'tiles/' + c.pic + '.webp" alt="" draggable="false" style="width:' + px(s) + ';height:' + px(s) + '"><b style="font-size:' + px(wf) + ';margin-top:' + px(th * .02) + '">' + c.word + '</b>';
        var bb = t.querySelector('b'); fit(bb, wf, 12, { w: box.width - 14, h: box.height * .22 });
      } else {
        t.innerHTML = '<b>' + c.word + '</b>';
        fit(t.querySelector('b'), Math.min(box.height * .34, box.width * .2), 14, { w: box.width - 20, h: box.height - 14 });
      }
      pickable(t, function () { choose(c.id, t); }, rocketZones);
      G.tiles.push(t);
    });
    if (fresh) { say([{ text: q.say }], 'prompt'); }
  }
  function choose(id, node) {
    if (G.busy || G.view !== 'q' || !G.q || G.missed[id]) return;
    var q = G.q, first = !Object.keys(G.missed).length, res = K.answer(P, G.R, id, first);
    G.log.push({ ev: 'ans', id: q.id, pick: id, ok: res.ok, first: first, change: res.change }); save();
    if (!res.ok) {
      G.missed[id] = 1; sfx('soft'); node.classList.add('miss');
      G.hint = true; renderQ(false); say([{ text: q.hint }], 'answer');
      return;
    }
    G.busy = true; node.classList.add('glow'); sfx('yay'); pose('cheering', 900);
    var r = node.getBoundingClientRect();
    fuelCan(r.left + r.width / 2, r.top + r.height / 2, res.fuel).then(function () { return wait(380); }).then(function () { G.busy = false; step(); });
  }

  /* ================= STORY CARD (read aloud, each word lit as it is read) ================= */
  function renderStory(fresh) {
    G.view = 'story'; dims(); base(); home();
    var s = G.story, L = leftRig(G.R.fuel, 'happy', 1), B = rightBox(L, .08);
    el('div', 'mp-story', { left: px(B.x), top: px(B.y), width: px(B.w), height: px(B.h) }).setAttribute('data-k', 'story');
    var sp = Math.max(64, (ph ? 70 : 88) * u + (ph ? 8 : 0)), pd = ph ? 14 : 26 * u;
    var spk = el('button', 'mp-spk', { position: 'absolute', left: px(B.x + pd), top: px(B.y + pd), width: px(sp), height: px(sp) }, SPK(Math.round(sp * .55)));
    spk.setAttribute('data-k', 'speak'); spk.setAttribute('aria-label', 'Read it to me'); tapOnly(spk, function () { sfx('tap'); narrate(); });
    var im = ph ? Math.min(B.h * .26, sp * 1.1) : Math.min(B.h * .34, B.w * .3);
    img(ART + 'tiles/' + s.pic + '.webp', '', { position: 'absolute', zIndex: 7, left: px(B.x + B.w - im - pd), top: px(B.y + pd * .6), width: px(im) });
    var bh = Math.max(64, 76 * u), bw = Math.max(150, 190 * u);
    var top = B.y + pd + Math.max(sp, im * .8) + pd * .4, box = { w: B.w - pd * 2, h: B.y + B.h - bh - pd * 1.4 - top };
    if (ph) { top = B.y + pd + sp + pd * .3; box.h = B.y + B.h - bh - pd * 1.2 - top; }
    var p = el('div', 'mp-text', { left: px(B.x + pd), top: px(top), width: px(box.w) }); p.setAttribute('data-k', 'text');
    G.words = s.text.split(' ');
    p.innerHTML = G.words.map(function (w, i) { return '<span class="w" data-i="' + i + '">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(' ');
    fit(p, ph ? Math.min(40, Math.max(19, B.w / 13)) : Math.max(30, B.w / 12), 14, box);
    Array.prototype.forEach.call(p.querySelectorAll('.w'), function (w) { tapOnly(w, function () { stopNarr(); var t = w.textContent.replace(/[^A-Za-z0-9']/g, ''); if (t) say([{ text: t }], 'tap'); }); });
    var nx = btn(B.x + B.w - bw - pd, B.y + B.h - bh - pd * .8, bw, bh, 'Next', 'green', PLAY, 'next');
    tapOnly(nx, function () { if (G.view !== 'story') return; stopNarr(); sfx('tap'); step(); });
    hl(G.word);
    if (fresh) { G.log.push({ ev: 'story', id: s.id }); narrate(); }
  }
  function hl(i) { G.word = i; Array.prototype.forEach.call(app.querySelectorAll('.mp-text .w'), function (w) { w.classList.toggle('hl', +w.getAttribute('data-i') === i); }); }
  var narrRaf = 0, narrTimers = [];
  function stopNarr() { G.narr++; cancelAnimationFrame(narrRaf); narrTimers.forEach(clearTimeout); narrTimers = []; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} hl(-1); }
  function voiceOn() { return !(A.Store.settings && A.Store.settings.voice === false) && !(A.Talk && !A.Talk.allows('listen')); }
  function narrate() {
    stopNarr(); var tok = G.narr, s = G.story, text = s.text, words = text.split(' '), starts = [], c = 0;
    words.forEach(function (w) { starts.push(c); c += w.length + 1; });
    var times = [], t0 = 0; words.forEach(function (w) { times.push(t0); t0 += .16 + .062 * w.replace(/[^A-Za-z0-9]/g, '').length + (/[.!?,]["']?$/.test(w) ? .3 : 0); });
    var total = t0 + .2;
    G.log.push({ ev: 'narrate', id: s.id });
    function byClock() { var st = performance.now(); (function tick() { if (tok !== G.narr) return; var t = (performance.now() - st) / 1000; if (t >= total) { hl(-1); return; } var i = 0; for (var k = 0; k < times.length; k++) if (t >= times[k]) i = k; if (i !== G.word) hl(i); narrRaf = requestAnimationFrame(tick); })(); }
    if (!voiceOn()) return byClock();   // no voice: the words still light up in reading order
    try { V.stop(); } catch (e) {}
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return byClock();
    try {
      var ut = new SpeechSynthesisUtterance(text), gotB = false; ut.rate = .85; ut.lang = 'en-US';
      try { var vn = V.voiceName && V.voiceName(), vs = speechSynthesis.getVoices() || []; var vv = vs.filter(function (x) { return x.name === vn; })[0]; if (vv) ut.voice = vv; } catch (e) {}
      try { ut.volume = A.vol ? A.vol.voice() : 1; } catch (e) {}
      ut.onboundary = function (e) { if (tok !== G.narr || e.name === 'sentence') return; gotB = true; var i = 0; for (var k = 0; k < starts.length; k++) if (e.charIndex >= starts[k]) i = k; hl(i); };
      ut.onend = function () { if (tok === G.narr) hl(-1); };
      speechSynthesis.cancel(); speechSynthesis.speak(ut);
      narrTimers.push(setTimeout(function () { if (tok === G.narr && !gotB) byClock(); }, 400));
    } catch (e) { byClock(); }
  }

  /* ================= TODDLER: one big twinkling star ================= */
  function renderTod(fresh) {
    G.view = 'tod'; dims(); base(); home();
    var L = leftRig(G.R.fuel, 'happy'), x0 = L.right + M * 2, aw = W - x0 - M, s = Math.min(aw * .78, H * .66), cx = x0 + aw / 2, cy = H * .47;
    if (stacked) { s = Math.min(W * .64, H * .38); cx = W / 2; cy = H * .66; }
    var halo = el('div', 'mp-halo', { left: px(cx - s * .75), top: px(cy - s * .75), width: px(s * 1.5), height: px(s * 1.5) });
    for (var i = 0; i < 12; i++) { var r = document.createElement('i'); r.className = 'mp-ray'; r.style.height = px(s * (i % 2 ? .62 : .74)); r.style.transform = 'rotate(' + (i * 30 + 15) + 'deg) translateY(' + px(s * .38) + ')'; r.style.opacity = i % 2 ? .5 : .8; halo.appendChild(r); }
    var star = el('button', 'mp-bigstar', { left: px(cx - s / 2), top: px(cy - s / 2), width: px(s), height: px(s) }, '<img src="' + ART + 'tiles/star.webp" alt="" draggable="false">');
    star.setAttribute('data-k', 'star'); star.setAttribute('aria-label', 'Star');
    [[-.62, -.45, .11], [.6, -.5, .08], [.66, .42, .1], [-.58, .5, .07], [0, -.68, .06]].forEach(function (q) { sparkle(cx + q[0] * s, cy + q[1] * s, s * q[2]); });
    pickable(star, function () { todTap(star); }, function () { return [star].concat(rocketZones()); });
    if (fresh) say([{ text: 'Tap the star!' }], 'prompt');
  }
  function todTap(star) {
    if (G.view !== 'tod' || G.R.fuel >= K.FUEL || G.busy) return;
    var res = K.todTap(G.R); G.log.push({ ev: 'tod', fuel: res.fuel });
    star.classList.remove('squish'); void star.offsetWidth; star.classList.add('squish'); sfx('boing'); pose('cheering', 700);
    var r = star.getBoundingClientRect();
    if (res.full) G.busy = true;
    fuelCan(r.left + r.width / 2, r.top + r.height / 2, res.fuel).then(function () { if (res.full) { G.busy = false; launch(); } });
  }

  /* ================= 3-2-1, LIFTOFF, FLIGHT ================= */
  function renderLift() {
    G.view = 'lift'; dims(); base(); home();
    var L = leftRig(8, 'cheering'); return L;
  }
  function launch() {
    if (G.view === 'lift' || G.view === 'fly') return;
    G.busy = true; var L = renderLift(), x0 = L.right + M * 2, aw = W - x0 - M, cs = Math.min(aw * .5, H * .5), centerY = H / 2;
    if (stacked) { x0 = 0; aw = W; cs = Math.min(W * .5, H * .4); centerY = H * .65; }
    G.log.push({ ev: 'launch', place: G.R.place });
    var seq = [3, 2, 1], i = 0;
    function tick() {
      if (G.view !== 'lift') return;
      Array.prototype.forEach.call(app.querySelectorAll('.mp-count'), function (n) { n.remove(); });
      if (i < seq.length) {
        var n = seq[i++], c = el('div', 'mp-count', { left: px(x0), top: px(centerY - cs / 2), width: px(aw), fontSize: px(cs) }, String(n)); c.setAttribute('data-k', 'count');
        G.log.push({ ev: 'count', n: n }); sfx('tick'); say([n], 'listen'); return wait(1000).then(tick);
      }
      var b = el('div', 'mp-count', { left: px(x0), top: px(centerY - cs * .3), width: px(aw), fontSize: px(cs * .36) }, 'Blast off!'); b.setAttribute('data-k', 'count');
      say([{ text: 'Blast off!' }], 'listen'); sfx('win');
      var rk = G.rig.rk.el; rk.classList.add('shake');
      return wait(700).then(function () {
        if (G.view !== 'lift') return;
        rk.classList.remove('shake'); rk.classList.add('up'); rk.style.top = px(-G.rig.rh * 1.6);
        return wait(1200);
      }).then(function () { if (G.view === 'lift') renderFly(); });
    }
    wait(450).then(tick);
  }
  function renderFly() {
    G.view = 'fly'; dims(); base('#0e0a2a');
    var lw = H * 2048 / 768, spd = [46, 18, 8, 4.2];
    ['layer0_starfield', 'layer1_far_planets', 'layer2_near_planets', 'layer3_rocks'].forEach(function (f, i) {
      var l = el('div', 'mp-layer', { backgroundImage: 'url(' + ART + 'flight/' + f + '.webp)', zIndex: i === 3 ? 5 : 1, animationDuration: spd[i] + 's' }); l.style.setProperty('--lw', px(lw)); l.setAttribute('data-k', 'layer' + i);
    });
    var sv = '', k; for (k = 0; k < 14; k++) { var y = ((k * .618) % 1) * H, x = ((k * .383) % 1) * W * .6, ln = W * (.08 + (k % 4) * .04); sv += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + ln) + '" y2="' + y + '" stroke="rgba(255,255,255,' + (.15 + (k % 3) * .1) + ')" stroke-width="' + (2 + (k % 3)) + '" stroke-linecap="round"/>'; }
    el('div', 'mp-streaks', { width: px(W), height: px(H) }, '<svg width="' + W + '" height="' + H + '" aria-hidden="true">' + sv + '</svg>');
    var rh = stacked ? Math.min(H * .52, W * .70) : H * (ph ? .62 : .52), R = rocket(W * (ph ? .42 : .5), H * .47 + rh / 2, rh, 8, 'cheering');
    R.el.style.transform = 'rotate(62deg)'; R.el.style.zIndex = 4; R.el.classList.add('bob');
    var d = K.data(P), repeat = (d.trips[G.R.place] || 0) > 0; G.skipOK = repeat;
    var done = false;
    function land() { if (done || G.view !== 'fly') return; done = true; arrive(); }
    if (repeat) {
      var ss = Math.max(72, 84 * u), sk = el('button', 'mp-skip', { left: px(W - ss - M * 1.6), top: px(H - ss - M * 1.6), width: px(ss), height: px(ss) }, SKIP(Math.round(ss * .5)));
      sk.setAttribute('data-k', 'skip'); sk.setAttribute('aria-label', 'Skip'); tapOnly(sk, function () { G.log.push({ ev: 'skip' }); land(); });
      tapOnly(app.querySelector('.mp-streaks'), function () { G.log.push({ ev: 'skip' }); land(); });
    }
    wait(5200).then(function () { if (!window.__moonHold) land(); });   // __moonHold: test screenshots only
  }

  /* ================= THE PICNIC ================= */
  function arrive() {
    clearTimers(); var R = G.R, res = K.trip(P, R); G.res = res;
    var ms = Date.now() - G.tst; G.tst = Date.now();
    try { A.Store.addTime(P, 'moon', ms); } catch (e) {}
    try { A.Store.markPlayed(P); A.Store.earnStars(P, res.stars, 'moon'); } catch (e) {}
    var rewards = []; try { rewards = A.Rewards.check(P) || []; } catch (e) { if (A.debug) console.warn(e); }
    G.rewards = rewards; G.newStk = rewards.filter(function (x) { return x.kind === 'sticker' && x.id === 'moon_' + res.place; })[0] || null;
    if (!G.newStk && res.firstVisit && P.stickers && P.stickers['moon_' + res.place] && !P.guest) G.newStk = { id: 'moon_' + res.place };
    G.log.push({ ev: 'trip', place: res.place, first: res.firstVisit, stars: res.stars, sticker: G.newStk && G.newStk.id, opened: res.opened });
    save(); G.busy = false;
    renderPic(true);
  }
  var SPOTS = { moon: [[560, 250, -10, 'strawberry', 'cheering'], [740, 200, 8, 'apple', 'happy'], [910, 270, -6, 'corn', 'cheering'], [660, 370, 10, 'blueberry', 'happy']],
    mars: [[560, 230, -10, 'strawberry', 'happy'], [740, 190, 8, 'apple', 'cheering'], [910, 250, -6, 'corn', 'happy'], [680, 360, 10, 'blueberry', 'cheering']] };
  function renderPic(fresh) {
    G.view = 'pic'; dims(); var w = G.R.place;
    base('#120d2e'); el('div', 'mp-scene', { backgroundImage: 'url(' + ART + 'scenes/' + w + '_picnic_bg.webp)' }).setAttribute('data-k', 'scene');
    var fsz = Math.min(H * (ph ? .30 : .27), W * .2), sc = Math.max(W / 1280, H / 720), ox = (W - 1280 * sc) / 2, oy = H - 720 * sc;
    (SPOTS[w] || SPOTS.moon).forEach(function (s, i) {
      var X = stacked ? W * [.22, .5, .78, .39][i] : ox + s[0] * sc;
      var Y = oy + s[1] * sc, f = img(FR + s[3] + '/' + s[4] + '_512.webp', 'mp-float', { left: px(X - fsz / 2), top: px(Y - fsz / 2), width: px(fsz), transform: 'rotate(' + s[2] + 'deg)', animationDelay: (i * .7) + 's', animationDuration: (3.2 + i * .45) + 's' });
      f.setAttribute('data-k', 'friend-' + s[3]);
    });
    if (w === 'moon') { sparkle(ox + 1150 * sc, oy + 60 * sc, 26 * sc + 10); sparkle(ox + 330 * sc, oy + 40 * sc, 20 * sc + 8, .8); }
    else { sparkle(ox + 1000 * sc, oy + 90 * sc, 22 * sc + 8); }
    home();
    var bh = Math.max(72, 88 * u), bw = ph ? Math.max(200, 250 * u) : Math.max(240, 280 * u);
    var fa = btn(W - bw - M * 1.6, H - bh - M * 1.6, bw, bh, 'Fly again', 'green', AGAIN, 'again'); fa.style.fontSize = px(bh * .42);
    tapOnly(fa, flyAgain);
    if (fresh) {
      say([{ text: w === 'mars' ? 'Picnic time on Mars!' : 'Picnic time on the Moon!' }], 'chatter'); sfx('yay');
      if (G.newStk) { fa.style.visibility = 'hidden'; wait(2600).then(function () { if (G.view === 'pic') openBook(G.newStk.id); }); }
      else celebrateRest();
    } else if (G.newStk && !G.bookDone) fa.style.visibility = 'hidden';
  }
  function celebrateRest() { var r = G.rewards || []; G.rewards = []; try { if (r.length) A.Rewards.celebrate(P, r.filter(function (x) { return !(G.newStk && x.id === G.newStk.id); })); } catch (e) {} }
  function flyAgain() {
    if (G.view !== 'pic' || G.bookOpen) return; sfx('tap'); clearTimers();
    G.newStk = null; G.bookDone = false; G.R = K.newRound(P, K.data(P).last); G.R.fuel = 0; G.log.push({ ev: 'again' });
    if (G.R.track === 'tod' && K.places(P).length < 2) { G.sel = K.places(P)[0]; G.R.place = G.sel; return renderTod(true); }
    renderPad();
  }

  /* ================= MY SPACE BOOK: the new sticker lands in its spot ================= */
  function openBook(id) {
    G.bookOpen = true; G.view = 'book'; G.log.push({ ev: 'book', id: id }); drawBook(id, true);
    say(['hub_new_sticker'], 'prompt'); sfx('star');
  }
  function drawBook(newId, anim) {
    dims(); G.viewAt = Date.now(); var old = app.querySelector('.mp-book'); if (old) old.remove();
    var bk = el('div', 'mp-book'); bk.setAttribute('data-k', 'book');
    var hb = el('button', 'mp-home', { left: px(M), top: px(M), width: px(homeS), height: px(homeS) }, '<img src="' + A.ROOT + 'art/ui/home-128.webp" alt="" draggable="false">', bk); UI.bindHome(hb, goHome);
    var pw = Math.min(W - 2 * (homeS + M * 2), H * 1.55), phh = H - 2 * M - (ph ? 0 : H * .04), x0 = (W - pw) / 2, y0 = (H - phh) / 2;
    el('div', 'mp-pg', { left: px(x0), top: px(y0), width: px(pw), height: px(phh) }, null, bk);
    [[x0 + pw * .12, y0 - 10, -8], [x0 + pw * .78, y0 - 10, 7]].forEach(function (t) { el('div', 'mp-tape', { left: px(t[0]), top: px(t[1]), transform: 'rotate(' + t[2] + 'deg)' }, null, bk); });
    var tf = ph ? 30 : Math.max(36, 46 * u); el('div', 'mp-ptitle', { left: px(x0), top: px(y0 + (ph ? 12 : 24 * u)), width: px(pw), fontSize: px(tf) }, 'My Space Book', bk);
    var two = !ph, ss = two ? Math.min(pw * .25, phh * .33) : Math.min(pw * .27, phh * .56), sy = two ? y0 + phh * .37 - ss / 2 : y0 + phh * .58 - ss / 2;
    var xs = [x0 + pw * .2, x0 + pw * .5, x0 + pw * .8], spots = [];
    xs.forEach(function (x) { spots.push([x, sy]); }); if (two) xs.forEach(function (x) { spots.push([x, y0 + phh * .74 - ss / 2]); });
    spots.forEach(function (s) { el('div', 'mp-spot', { left: px(s[0] - ss / 2), top: px(s[1]), width: px(ss), height: px(ss) }, null, bk); });
    // earned place stickers sit in their spots (Moon = spot 1, Mars = spot 2); places not reached yet show only the empty dashed spot
    D.PLACES.forEach(function (pl, i) {
      var sid = 'moon_' + pl.id; if (!spots[i] || !(P.stickers && P.stickers[sid]) && sid !== newId) return;
      var ls = ss * 1.08, lx = spots[i][0] - ls / 2 + ss * .06, ly = spots[i][1] - ss * .16, isNew = sid === newId;
      el('div', 'mp-shadow', { left: px(spots[i][0] - ss * .42), top: px(spots[i][1] + ss * .1), width: px(ss * .84), height: px(ss * .84) }, null, bk);
      var st = img(ART + 'stickers/sticker_' + pl.id + '.webp', 'mp-stk' + (isNew && anim ? ' land' : ''), { left: px(lx), top: px(ly), width: px(ls), transform: 'rotate(-9deg)' }, bk);
      st.setAttribute('data-k', 'sticker-' + pl.id); st.setAttribute('alt', pl.name + ' sticker');
      if (isNew) [[-.15, -.05, .16], [1.05, .05, .12], [.95, .95, .1], [-.1, .85, .09]].forEach(function (q) { var sp = sparkle(lx + q[0] * ls, ly + q[1] * ls, ls * q[2], 1, '#f4c04e', bk); if (anim) sp.style.animationDelay = '1s'; });
    });
    var bh = Math.max(72, 84 * u), bw = Math.max(170, 200 * u), y = btn(W - bw - M * 1.4, H - bh - M * 1.4, bw, bh, 'Yay!', 'green', PLAY, 'yay');
    bk.appendChild(y); tapOnly(y, closeBook);
  }
  function closeBook() {
    if (!G.bookOpen) return; sfx('tap'); G.bookOpen = false; G.bookDone = true; G.log.push({ ev: 'bookclose' });
    var stk = G.newStk; renderPic(false); var fa = app.querySelector('[data-k="again"]'); if (fa) fa.style.visibility = ''; G.newStk = stk; celebrateRest(); G.newStk = null;
  }

  /* ---------- leave, resize, keys ---------- */
  function leave(url) { stopNarr(); try { V.stop(); } catch (e) {} save(); if (window.__noNav) { G.left = url; return; } location.href = url; }
  function goHome() { if (A.returnFromSecret) return A.returnFromSecret(); leave(A.ROOT + 'index.html?from=game#games'); }
  function redraw() {
    if (G.view === 'pad') renderPad(); else if (G.view === 'q') renderQ(false); else if (G.view === 'story') renderStory(false); else if (G.view === 'tod') renderTod(false);
    else if (G.view === 'pic') renderPic(false); else if (G.view === 'book') { renderPic(false); G.view = 'book'; drawBook(G.newStk && G.newStk.id, false); }
    else if (G.view === 'lift') { var L = renderLift(); if (L) {} } else if (G.view === 'fly') { /* the flight redraws itself on the next screen */ }
  }
  var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { syncOrientation(); redraw(); }, 120); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return goHome();
    if (G.view === 'q' && /^[1-4]$/.test(e.key)) { var t = G.tiles && G.tiles[+e.key - 1]; if (t) choose(t.getAttribute('data-id'), t); }
    if ((e.key === 'Enter' || e.key === ' ') && !(e.target && e.target.tagName === 'BUTTON')) {
      if (G.view === 'pad') go(); else if (G.view === 'story') { stopNarr(); step(); } else if (G.view === 'pic' && !G.bookOpen) flyAgain(); else if (G.view === 'book') closeBook();
    }
  });

  /* ---------- start ---------- */
  var st0 = K.begin(P); G.track = st0.track; G.log.push({ ev: 'begin', track: st0.track, lvl: st0.lvl, warm: st0.warm || null });
  G.R = K.newRound(P, K.data(P).last); save();
  window.__moon.go = go; window.__moon.choose = choose; window.__moon.step = step; window.__moon.renderPad = renderPad; window.__moon.launch = launch; window.__moon.arrive = arrive; window.__moon.closeBook = closeBook; window.__moon.flyAgain = flyAgain; window.__moon.redraw = redraw; window.__moon.renderFly = renderFly;
  // toddlers with one place open go straight to the star (fewer steps); everyone else starts on the launch pad
  if (G.R.track === 'tod' && K.places(P).length < 2) { G.sel = K.places(P)[0]; G.R.place = G.sel; renderTod(true); }
  else renderPad();
})(window.Arcade);
