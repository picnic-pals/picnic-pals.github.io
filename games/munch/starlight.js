/* Picnic Pals — Starlight Picnic, the hidden 8th world (Star Road style, optional and cosmetic).
   Unlocks on the Story world-select screen for a player who has earned all 7 secret picnic charms
   (p.storySecrets[place].charm for meadow, lagoon, hills, woods, peaks, bay, caves).
   The island map has 4 Star Remix stops and the Grand Picnic Table party:
     Stop 1 (295, 741)  Snack Slugger        Starlight Home Run Derby   -> fireworks crate
     Stop 2 (557, 559)  Spelling Basketball  Starlight Shootout         -> giant cake
     Stop 3 (1039, 581) Lemonade Stand       Party Rush                -> dance arch
     Stop 4 (1300, 730) Food Fight           Championship Match        -> Golden Star Crown
     Grand Picnic Table (801, 346)           interactive party
   Progress lives in p.starlight = { stops: { slugger, hoops, stand, foodfight }, crown, seen }, per player.
   It never unlocks Story stops, bosses or worlds and never touches mastery, scoring or the 7-world Story count.
   Trips to a remix use sessionStorage pp.starlightTrip = { stop, playerId, done, at } (separate from pp.secretTrip).
   Art: owner-locked Starlight Picnic pack in art/worlds/starlight/. */
(function (A) {
  'use strict';
  var S2 = A.Story2; if (!S2) return;
  var ROOT = A.ROOT || '../../';
  var ART = ROOT + 'art/worlds/starlight/';
  var W = 1600, H = 1000;
  var CHARM_WORLDS = ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'];
  var FRIENDS = ['mochi', 'banana', 'cupcake', 'pretzel', 'pancake', 'watermelon', 'cookie'];
  var STOPS = [
    { id: 'slugger', n: 1, x: 295, y: 741, game: 'Snack Slugger', title: 'Starlight Home Run Derby', landmark: 'Mini starry ballpark',
      url: '../baseball/index.html?mode=solo&starlight=slugger', prop: 'fireworks', toy: 'Fireworks' },
    { id: 'hoops', n: 2, x: 557, y: 559, game: 'Spelling Basketball', title: 'Starlight Shootout', landmark: 'Starlit wooden basketball court',
      url: '../hoops/index.html?starlight=hoops', prop: 'cake', toy: 'Giant Cake' },
    { id: 'stand', n: 3, x: 1039, y: 581, game: 'Lemonade Stand', title: 'Party Rush', landmark: 'Festive glowing lemonade booth',
      url: '../stand/index.html?starlight=stand', prop: 'dance', toy: 'Dance Party' },
    { id: 'foodfight', n: 4, x: 1300, y: 730, game: 'Food Fight', title: 'Championship Match', landmark: 'Festive food-toss banquet spot',
      url: '../foodfight/index.html?starlight=foodfight', prop: 'crown', toy: 'Golden Star Crown' }
  ];
  var TABLE = { x: 801, y: 346 };
  /* Locked prop placement on the 1600x1000 map: bottom-center anchor, drawn size, drawn box [left, top, right, bottom]. */
  var PROPS = {
    fireworks: { file: 'prop_fireworks.png', ax: 578, ay: 302, w: 106, h: 150, box: [525, 152, 631, 302], stop: 'slugger', name: 'Fireworks crate' },
    cake: { file: 'prop_cake.png', ax: 636, ay: 458, w: 115, h: 150, box: [578, 308, 693, 458], stop: 'hoops', name: 'Giant starlight cake' },
    dance: { file: 'prop_dance.png', ax: 912, ay: 606, w: 135, h: 122, box: [844, 484, 979, 606], stop: 'stand', name: 'Fairy-light dance arch' },
    crown: { file: 'prop_crown.png', ax: 922, ay: 378, w: 90, h: 78, box: [877, 300, 967, 378], stop: 'foodfight', name: 'Golden Star Crown' }
  };
  var PROP_ORDER = ['fireworks', 'cake', 'dance', 'crown'];
  var STAR = '<svg class="st-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  var CHECK = '<svg class="st-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- helpers ---------- */
  function roundHalfEven(v) { var f = Math.floor(v), d = v - f; if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1; return Math.round(v); }
  function pct(v, total) { return (v / total * 100).toFixed(4) + '%'; }
  function reduceMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function say(text) { try { return A.Voice.say([{ text: text }], { kind: 'name' }); } catch (e) { return Promise.resolve(); } }
  function tone(f0, f1, dur, type, vol, at) { try { if (A.Store.settings && A.Store.settings.sfx === false) return; A.Audio.tone(f0, dur, { to: f1, type: type, vol: vol, when: at }); } catch (e) {} }
  function sfxPop() { tone(520, 980, .09, 'sine', .1); }
  function sfxCheer() { [523, 659, 784, 1047].forEach(function (f, j) { tone(f, f, .16, 'triangle', .09, j * .11); }); }
  function sfxBoom() { tone(180, 60, .35, 'sawtooth', .05); [1200, 1500, 1800].forEach(function (f, j) { tone(f, f * .7, .25, 'triangle', .05, .12 + j * .05); }); }
  function save() { try { A.Store.save(); } catch (e) {} }
  function friendImg(id, pose) { return ROOT + 'assets/picnic/friends/' + id + '/' + (pose || 'front') + '_256.webp'; }
  function palImg(p, pose) { try { return A.Blobs.art(S2.hero(p), pose || 'happy', 256); } catch (e) { return friendImg('mochi', pose); } }

  /* ---------- per-player state ---------- */
  function charmsFound(p) {
    var s = (p && p.storySecrets) || {};
    return CHARM_WORLDS.filter(function (id) { return !!(s[id] && s[id].charm); });
  }
  function charmCount(p) { return charmsFound(p).length; }
  function unlocked(p) { return charmCount(p) >= CHARM_WORLDS.length; }
  function data(p) {
    var d = p.starlight || (p.starlight = {});
    if (!d.stops || typeof d.stops !== 'object') d.stops = {};
    return d;
  }
  function stopDone(p, id) { return !!(p && p.starlight && p.starlight.stops && p.starlight.stops[id]); }
  function propUnlocked(p, key) { return stopDone(p, PROPS[key].stop); }
  function stopsDone(p) { return STOPS.filter(function (s) { return stopDone(p, s.id); }).length; }

  /* ---------- trip to a Star Remix (sessionStorage only) ---------- */
  var TRIP = 'pp.starlightTrip';
  function readTrip() { try { return JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) { return null; } }
  function clearTrip() { try { sessionStorage.removeItem(TRIP); } catch (e) {} }
  function startTrip(stop, playerId) { try { sessionStorage.setItem(TRIP, JSON.stringify({ stop: stop, playerId: playerId, done: false, at: Date.now() })); } catch (e) {} }

  /* ---------- dialog helper: focus trap, inert background, Escape closes, focus restored ---------- */
  function dialog(root, html, o) {
    o = o || {};
    var ov = A.el(html);
    root.appendChild(ov);
    var prior = o.prior || document.activeElement;
    var background = Array.prototype.filter.call(root.children, function (node) { return node !== ov && !node.inert; });
    background.forEach(function (node) { node.inert = true; });
    ov.tabIndex = -1;
    var closed = false;
    function focusables() {
      return Array.prototype.filter.call(ov.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])'), function (b) { return !b.disabled && b.offsetParent !== null; });
    }
    function close() {
      if (closed) return; closed = true;
      background.forEach(function (node) { node.inert = false; });
      ov.remove();
      try { A.Voice.stop(); } catch (e) {}
      if (o.onClose) o.onClose();
      var back = (prior && prior.isConnected) ? prior : o.fallback && o.fallback();
      if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {}
    }
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) { e.preventDefault(); return; }
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        if (i < 0) f[e.shiftKey ? f.length - 1 : 0].focus({ preventScroll: true });
        else f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus({ preventScroll: true });
      } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    }, true);
    ov.addEventListener('click', function (e) { if (e.target === ov && o.closeOnBackdrop !== false) close(); });
    return { el: ov, close: close, focusables: focusables };
  }

  /* ================= Story world select: 7-charm tracker + portal ================= */
  function mountSelect(stg, board, ctx) {
    var p = ctx.P, root = ctx.root;
    if (!stg || !p) return;
    var n = charmCount(p), open = n >= CHARM_WORLDS.length;
    var dots = CHARM_WORLDS.map(function (id, j) { return '<i class="st-dot' + (j < n ? ' got' : '') + '">' + STAR + '</i>'; }).join('');
    var hud = A.el('<div class="st-hud' + (open ? ' st-open' : '') + (reduceMotion() ? ' st-still' : '') + '" data-charms="' + n + '">' +
      '<div class="st-tracker" role="img" aria-label="Picnic charms found: ' + n + ' of 7">' +
        '<span class="st-dots" aria-hidden="true">' + dots + '</span><b class="st-count" aria-hidden="true">' + n + ' / 7</b></div>' +
      (open
        ? '<button type="button" class="st-portal" data-starlight-portal="open" aria-label="Starlight Picnic, open! Tap to visit the hidden star party.">' +
            '<span class="st-portal-glow" aria-hidden="true"></span><img alt="" draggable="false" src="' + ART + 'portal.png"><span class="st-portal-name">Starlight Picnic</span></button>'
        : '<button type="button" class="st-portal st-locked" data-starlight-portal="locked" aria-disabled="true" aria-label="Starlight Picnic is locked. Find all 7 secret picnic charms to open it. You have ' + n + ' of 7.">' +
            '<img alt="" draggable="false" src="' + ART + 'portal.png"><span class="st-portal-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#fff6d8" stroke="#6b4a2a" stroke-width="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#6b4a2a" stroke-width="2.2"/></svg></span>' +
            '<span class="st-portal-name">Starlight Picnic</span></button>') +
      '</div>');
    stg.appendChild(hud);
    var portal = hud.querySelector('.st-portal');
    portal.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!open) {
        sfxPop();
        hud.classList.remove('st-nudge'); void hud.offsetWidth; hud.classList.add('st-nudge');
        note(stg, 'Find all 7 secret picnic charms to open Starlight Picnic! (' + n + ' / 7)');
        say('Find all seven secret picnic charms to open Starlight Picnic! You have ' + n + '.');
        return;
      }
      sfxCheer();
      try { A.Voice.stop(); } catch (er) {}
      ctx.goStarlight();
    });
    // returning from Starlight Picnic: put focus back on the portal
    if (ctx.focusPortal && open) setTimeout(function () { if (portal.isConnected) portal.focus({ preventScroll: true }); }, 30);
    void board; void root;
  }
  function note(host, text) {
    var old = host.querySelector('.st-note'); if (old) old.remove();
    var el = A.el('<div class="st-note" role="status">' + A.esc(text) + '</div>');
    host.appendChild(el);
    setTimeout(function () { el.classList.add('st-out'); setTimeout(function () { el.remove(); }, 350); }, 2600);
  }

  /* ================= Starlight Picnic island map ================= */
  var api = null;   // { root, stage(), P(), toWorld(), renderWorldSelect }
  function attach(a) { api = a; }

  function wantsMap() { return /[?&]starlight=map\b/.test(location.search || ''); }

  // called by the Story map when it opens: returns true if the Starlight map should show instead
  function takeReturn(p) {
    var trip = readTrip();
    if (!trip) return { back: wantsMap(), first: null };
    clearTrip();
    if (!trip.playerId || trip.playerId !== p.id) return { back: false, first: null };
    var first = null;
    // Re-check the active player still has all 7 charms. A reset or replaced save awards nothing.
    if (trip.done && unlocked(p) && STOPS.some(function (s) { return s.id === trip.stop; })) {
      var d = data(p);
      d.stops[trip.stop] = d.stops[trip.stop] || {};
      d.stops[trip.stop].plays = (d.stops[trip.stop].plays || 0) + 1;
      if (!d.stops[trip.stop].done) { d.stops[trip.stop].done = Date.now(); first = trip.stop; }
      save();
    }
    return { back: true, first: first, stop: trip.stop };
  }

  function renderMap(stg, ctx) {
    var p = ctx.P, root = ctx.root;
    var ret = ctx.ret || { first: null };
    root.querySelector('#s2Title').innerHTML = '<span class="worldWelcome st-title">Starlight Picnic</span>';
    root.dataset.place = 'starlight';
    stg.classList.add('s2-art-stage', 'st-stage');
    stg.style.setProperty('--s2-map-width', Math.max(900, stg.clientHeight * 1.6) + 'px');
    root.appendChild(A.el('<div class="s2-pan-note">Swipe sideways to explore</div>'));
    var board = A.el('<div class="s2-art-board st-board"><img class="s2-map-paint" alt="Starlight Picnic island" src="' + ART + 'map.png"></div>');
    stg.appendChild(board);
    var still = reduceMotion();

    // party props that are unlocked
    PROP_ORDER.forEach(function (key) {
      if (!propUnlocked(p, key)) return;
      var pr = PROPS[key], b = pr.box;
      var left = roundHalfEven(pr.ax - pr.w / 2), top = pr.ay - pr.h;
      var isNew = ret.first && PROPS[key].stop === ret.first;
      var el = A.el('<button type="button" class="st-prop st-prop-' + key + (isNew ? ' st-prop-pop' : '') + (still ? ' st-still' : '') + '" data-prop="' + key + '"' +
        ' aria-label="' + A.esc(pr.name + ', tap to play') + '" data-box="' + b.join(',') + '"' +
        ' style="left:' + pct(left, W) + ';top:' + pct(top, H) + ';width:' + pct(pr.w, W) + ';height:' + pct(pr.h, H) + '">' +
        '<img alt="" draggable="false" src="' + ART + pr.file + '"></button>');
      el.addEventListener('click', function (e) { e.stopPropagation(); playToy(key, board, root, p, el); });
      board.appendChild(el);
    });

    // 4 Star Remix stops
    STOPS.forEach(function (s) {
      var done = stopDone(p, s.id);
      var b = A.el('<button type="button" class="s2-lv s2-art-lv st-stop' + (done ? ' pass st-done' : '') + '" data-stop="' + s.id + '"' +
        ' style="left:' + pct(s.x, W) + ';top:' + pct(s.y, H) + '" aria-label="' + A.esc('Stop ' + s.n + ', ' + s.game + ', ' + s.title + (done ? ', done, play again' : '')) + '">' +
        '<span class="n">' + s.n + '</span>' + (done ? '<span class="st-badge" aria-hidden="true">' + CHECK + '</span>' : '<span class="st-badge st-badge-star" aria-hidden="true">' + STAR + '</span>') +
        '<span class="s2-stop-label st-stop-label">' + A.esc(s.game) + '<small>' + A.esc(s.title) + '</small></span></button>');
      b.addEventListener('click', function (e) { e.stopPropagation(); stopCard(root, p, s, b); });
      board.appendChild(b);
    });

    // Grand Picnic Table
    var t = A.el('<button type="button" class="st-table" data-starlight-table style="left:' + pct(TABLE.x, W) + ';top:' + pct(TABLE.y, H) + '" aria-label="Grand Picnic Table, open the party!">' +
      '<span class="st-table-ring" aria-hidden="true"></span><span class="st-table-star" aria-hidden="true">' + STAR + '</span>' +
      '<span class="s2-stop-label st-table-label">Grand Picnic Table<small>Party!</small></span></button>');
    t.addEventListener('click', function (e) { e.stopPropagation(); party(root, p, t, board); });
    board.appendChild(t);

    // Star Champion badge once the crown has been worn
    if (data(p).crown) {
      board.appendChild(A.el('<div class="st-champion" role="img" aria-label="Star Champion">' + STAR + '<span>Star Champion</span></div>'));
    }

    // progress chip
    stg.appendChild(A.el('<div class="st-map-progress" role="status">' + STAR + '<b>' + stopsDone(p) + ' / 4</b><span>Star Remixes</span></div>'));

    // keep the stop we came back from in view on maps that scroll
    var focusStop = ret.stop && board.querySelector('.st-stop[data-stop="' + ret.stop + '"]');
    requestAnimationFrame(function () {
      var target = focusStop || board.querySelector('.st-stop[data-stop="' + (STOPS.filter(function (s) { return !stopDone(p, s.id); })[0] || STOPS[0]).id + '"]');
      if (!target) return;
      try {
        stg.scrollLeft = Math.max(0, target.offsetLeft - stg.clientWidth / 2);
        stg.scrollTop = Math.max(0, Math.min(stg.scrollHeight - stg.clientHeight, target.offsetTop - stg.clientHeight / 2));
      } catch (e) {}
      if (focusStop && ret.back) focusStop.focus({ preventScroll: true });
    });

    if (ret.first) celebrateProp(root, p, ret.first, board);
    else if (!data(p).seen) { data(p).seen = Date.now(); save(); setTimeout(function () { if (board.isConnected) say('Welcome to Starlight Picnic! Play the star games, and visit the Grand Picnic Table for a party!'); }, 700); }
  }

  function stopById(id) { for (var i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return STOPS[i]; return null; }

  function stopCard(root, p, s, btn) {
    sfxPop();
    var done = stopDone(p, s.id);
    var d = dialog(root, '<div class="overlay on st-card-ov" role="dialog" aria-modal="true" aria-labelledby="stCardTitle" data-stop="' + s.id + '">' +
      '<div class="st-card"><div class="st-card-star" aria-hidden="true">' + STAR + '</div>' +
      '<h2 id="stCardTitle">' + A.esc(s.title) + '</h2><p>' + A.esc(s.game + ' at the ' + s.landmark.toLowerCase() + '.') + ' ' +
      A.esc(done ? 'You already won the ' + s.toy + '! Play again for fun.' : 'Win it to unlock the ' + s.toy + ' for the party!') + '</p>' +
      '<div class="st-card-btns"><button type="button" class="st-btn st-btn-back" data-st-back>Back to map</button>' +
      '<button type="button" class="st-btn st-btn-go" data-st-go>' + (done ? 'Play again!' : 'Let\'s go!') + '</button></div></div></div>', { prior: btn });
    d.el.querySelector('[data-st-back]').addEventListener('click', d.close);
    d.el.querySelector('[data-st-go]').addEventListener('click', function () {
      if (!unlocked(p)) { d.close(); return; }
      sfxPop(); startTrip(s.id, p.id); save();
      try { A.Voice.stop(); } catch (e) {}
      location.href = s.url;
    });
    say(s.title + '! ' + (done ? 'Play again for fun.' : 'Win it to unlock the ' + s.toy + '!'));
    setTimeout(function () { var g = d.el.querySelector('[data-st-go]'); if (g) g.focus({ preventScroll: true }); }, 30);
  }

  function confettiHTML(n) {
    var out = '';
    for (var j = 0; j < (n || 14); j++) out += '<i style="--j:' + j + '"></i>';
    return '<div class="st-confetti" aria-hidden="true">' + out + '</div>';
  }

  function celebrateProp(root, p, stopId, board) {
    var s = stopById(stopId); if (!s) return;
    var pr = PROPS[s.prop], still = reduceMotion();
    var cheer = A.el('<div class="st-cheer' + (still ? ' st-still' : '') + '" role="status"><img alt="" src="' + ART + pr.file + '">' +
      '<p>Starlight Remix done! The ' + A.esc(pr.name) + ' is here for the party!</p>' + confettiHTML(16) + '</div>');
    root.appendChild(cheer);
    sfxCheer();
    say('Hooray! Starlight Remix done! The ' + pr.name + ' is here for the party!');
    var hide = function () { cheer.classList.add('st-out'); setTimeout(function () { cheer.remove(); }, 400); };
    cheer.addEventListener('click', hide);
    setTimeout(hide, 4600);
    void board;
  }

  /* ---------- party toys (used on the map and inside the party) ---------- */
  var fxCanvas = null, fxParts = [], fxRaf = 0;
  function fxLayer(host) {
    if (fxCanvas && fxCanvas.isConnected && fxCanvas.parentNode === host) return fxCanvas;
    if (fxCanvas) fxCanvas.remove();
    fxCanvas = document.createElement('canvas');
    fxCanvas.className = 'st-fx'; fxCanvas.setAttribute('aria-hidden', 'true');
    host.appendChild(fxCanvas);
    return fxCanvas;
  }
  function fxSize(c) {
    var r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(1, Math.round(r.width * dpr)); c.height = Math.max(1, Math.round(r.height * dpr));
    return dpr;
  }
  var COLORS = ['#ffd75e', '#ff7fa8', '#7bc4ff', '#6fdc8c', '#b48cff', '#fff6d8', '#ff9f43'];
  function burst(host, cx, cy, count, kind) {
    var c = fxLayer(host), dpr = fxSize(c), r = c.getBoundingClientRect();
    var x = (cx - r.left) * dpr, y = (cy - r.top) * dpr;
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2, sp = (kind === 'confetti' ? 2 : 3) + Math.random() * 5;
      fxParts.push({ x: x, y: y, vx: Math.cos(a) * sp * dpr, vy: Math.sin(a) * sp * dpr - (kind === 'confetti' ? 3 * dpr : 0),
        life: 1, decay: 0.012 + Math.random() * 0.012, col: COLORS[(Math.random() * COLORS.length) | 0], size: (kind === 'confetti' ? 5 : 3) + Math.random() * 3, dpr: dpr,
        kind: kind, rot: Math.random() * 6 });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(fxStep);
  }
  function fxStep() {
    fxRaf = 0;
    if (!fxCanvas || !fxCanvas.isConnected) { fxParts = []; return; }
    var g = fxCanvas.getContext('2d');
    g.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    fxParts = fxParts.filter(function (q) { return q.life > 0; });
    fxParts.forEach(function (q) {
      q.x += q.vx; q.y += q.vy; q.vy += 0.08 * q.dpr; q.vx *= 0.985; q.life -= q.decay; q.rot += 0.2;
      g.globalAlpha = Math.max(0, q.life);
      g.fillStyle = q.col;
      if (q.kind === 'confetti') { g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillRect(-q.size * q.dpr / 2, -q.size * q.dpr / 3, q.size * q.dpr, q.size * q.dpr * 0.6); g.restore(); }
      else { g.beginPath(); g.arc(q.x, q.y, Math.max(0.1, q.size * q.dpr * q.life), 0, Math.PI * 2); g.fill(); }
    });
    g.globalAlpha = 1;
    if (fxParts.length) fxRaf = requestAnimationFrame(fxStep); else g.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }
  function centerOf(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  // host: element that holds the fx canvas (the stage root). scope: element holding friends / pal for dance & crown.
  function playToy(key, scope, root, p, sourceEl, partyOv) {
    var host = root;
    var still = reduceMotion();
    if (key === 'fireworks') {
      sfxBoom();
      var spots = partyOv ? [[.25, .3], [.5, .2], [.75, .32]] : null;
      if (still) { note(root.querySelector('.s2-stage') || root, 'Boom! Starlight fireworks!'); return; }
      var hr = host.getBoundingClientRect();
      (spots || [[.3, .25], [.55, .18], [.72, .3]]).forEach(function (q, j) {
        setTimeout(function () { burst(host, hr.left + hr.width * q[0], hr.top + hr.height * q[1], 46, 'spark'); sfxBoom(); }, j * 380);
      });
    } else if (key === 'cake') {
      sfxCheer();
      var cake = (partyOv || scope).querySelector('[data-toy="cake"], .st-prop-cake') || sourceEl;
      if (cake) { cake.classList.remove('st-lit'); void cake.offsetWidth; cake.classList.add('st-lit'); }
      if (cake && !still) { var c = centerOf(cake); burst(host, c[0], c[1], 40, 'confetti'); }
      say('Yay! Happy starlight cake!');
    } else if (key === 'dance') {
      sfxCheer();
      var sc = partyOv || scope;
      sc.classList.remove('st-dancing'); void sc.offsetWidth; sc.classList.add('st-dancing');
      setTimeout(function () { sc.classList.remove('st-dancing'); }, 4200);
      say('Dance party!');
      if (!partyOv) { party(root, p, sourceEl, scope, 'dance'); }
    } else if (key === 'crown') {
      var d = data(p); d.crown = d.crown ? 0 : Date.now(); save();
      sfxCheer();
      var pals = root.querySelectorAll('.st-pal');
      Array.prototype.forEach.call(pals, function (pal) { pal.classList.toggle('st-crowned', !!d.crown); });
      var badge = scope.querySelector && scope.querySelector('.st-champion');
      var board = root.querySelector('.st-board');
      if (d.crown && board && !badge) board.appendChild(A.el('<div class="st-champion st-prop-pop" role="img" aria-label="Star Champion">' + STAR + '<span>Star Champion</span></div>'));
      if (!d.crown && badge) badge.remove();
      Array.prototype.forEach.call(root.querySelectorAll('[data-toy="crown"]'), function (b) { b.setAttribute('aria-pressed', d.crown ? 'true' : 'false'); });
      say(d.crown ? 'You are the Star Champion!' : 'Crown off!');
      if (d.crown && sourceEl && !still) { var cc = centerOf(sourceEl); burst(host, cc[0], cc[1] - 20, 30, 'spark'); }
    }
  }

  /* ---------- Grand Picnic Table party ---------- */
  function party(root, p, opener, board, autoToy) {
    if (root.querySelector('.st-party')) return;
    sfxPop();
    var found = charmsFound(p), still = reduceMotion();
    var charms = CHARM_WORLDS.map(function (id) {
      var got = found.indexOf(id) >= 0;
      return '<span class="st-pcharm' + (got ? ' got' : '') + '"><img alt="" draggable="false" src="' + ROOT + 'art/worlds/' + id + '/secret/charm.png"></span>';
    }).join('');
    var friends = FRIENDS.map(function (id, j) {
      return '<span class="st-friend" style="--j:' + j + '"><img alt="" draggable="false" src="' + friendImg(id, 'cheering') + '"><i class="st-note-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 18.5a2.5 2 0 1 1-1-1.6V6l10-2.5V15a2.5 2 0 1 1-1-1.6V6.2L9 8.2z" fill="#ffe27a" stroke="#8a5a1c" stroke-width="1.2"/></svg></i></span>';
    }).join('');
    var toys = PROP_ORDER.map(function (key) {
      var pr = PROPS[key], on = propUnlocked(p, key);
      var s = stopById(pr.stop);
      return '<button type="button" class="st-toy' + (on ? '' : ' st-toy-locked') + '" data-toy="' + key + '"' + (on ? '' : ' aria-disabled="true"') +
        (key === 'crown' ? ' aria-pressed="' + (data(p).crown ? 'true' : 'false') + '"' : '') +
        ' aria-label="' + A.esc(on ? pr.name + ', tap to play' : pr.name + ', locked. Win ' + s.title + ' to unlock it.') + '">' +
        '<img alt="" draggable="false" src="' + ART + pr.file + '"><span>' + A.esc(on ? s.toy : 'Win stop ' + s.n) + '</span></button>';
    }).join('');
    var d = dialog(root, '<div class="overlay on st-party' + (still ? ' st-still' : '') + '" role="dialog" aria-modal="true" aria-labelledby="stPartyTitle">' +
      '<div class="st-party-card">' +
        '<button type="button" class="st-party-close" data-st-close aria-label="Close the party">Close</button>' +
        '<h2 id="stPartyTitle">Grand Picnic Party</h2>' +
        '<div class="st-pcharms" role="img" aria-label="Your ' + found.length + ' picnic charms are glowing">' + charms + '</div>' +
        '<div class="st-scene"><div class="st-friends">' + friends + '</div>' +
          '<span class="st-pal' + (data(p).crown ? ' st-crowned' : '') + '"><span class="st-pal-crown" aria-hidden="true"><img alt="" draggable="false" src="' + ART + 'prop_crown.png"></span><img class="st-pal-img" alt="Your pal" draggable="false" src="' + palImg(p, 'happy') + '"></span></div>' +
        '<div class="st-toys">' + toys + '</div>' +
      '</div></div>', { prior: opener, fallback: function () { return root.querySelector('.st-table'); } });
    var ov = d.el;
    ov.querySelector('[data-st-close]').addEventListener('click', d.close);
    Array.prototype.forEach.call(ov.querySelectorAll('.st-toy'), function (b) {
      b.addEventListener('click', function () {
        var key = b.dataset.toy;
        if (b.classList.contains('st-toy-locked')) {
          sfxPop(); b.classList.remove('st-nudge'); void b.offsetWidth; b.classList.add('st-nudge');
          var s = stopById(PROPS[key].stop); say('Win ' + s.title + ' to unlock the ' + s.toy + '!');
          return;
        }
        playToy(key, board, root, p, b, ov);
      });
    });
    say('Welcome to the Grand Picnic Party! All your friends are here to cheer for you!');
    setTimeout(function () { var c = ov.querySelector('[data-st-close]'); if (c) c.focus({ preventScroll: true }); }, 30);
    if (autoToy) setTimeout(function () { if (ov.isConnected) playToy(autoToy, board, root, p, ov.querySelector('[data-toy="' + autoToy + '"]'), ov); }, 200);
  }

  A.Starlight = {
    STOPS: STOPS, PROPS: PROPS, CHARM_WORLDS: CHARM_WORLDS,
    charmCount: charmCount, unlocked: unlocked, stopDone: stopDone, data: data,
    mountSelect: mountSelect, renderMap: renderMap, takeReturn: takeReturn, wantsMap: wantsMap, attach: attach,
    party: party
  };
})(window.Arcade);
