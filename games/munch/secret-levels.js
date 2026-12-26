/* Picnic Pals — Story secret levels (optional, cosmetic). One hidden spot per world map, away from the trail.
   Berry Meadow is the first: a blue picnic basket behind two strawberry bushes in the bottom-right corner. It appears once the
   kid has beaten stop 3 (stop 1 in the toddler / age 3-and-under simple version). A small moving clue and a spoken hint give it
   away. Tapping it plays a short reveal, a picnic friend pops out and invites the kid, then a short round of the secret game
   (Fix-It Shop for Berry Meadow) opens. Coming back after finishing the round puts a picnic charm on the map, once.
   Secret state lives in p.storySecrets[placeId] = { found, completed, charm, plays, hinted }, apart from Story stops.
   It never unlocks stops, bosses or worlds and never touches mastery or scoring.
   Other worlds reuse this by adding an entry to SPOTS (spot art position, friend, game page, texts).
   Art: Berry Meadow uses the locked secret-spot art (locked by owner) in art/worlds/meadow/secret/. */
(function (A) {
  'use strict';
  var S2 = A.Story2, ST = A.Story;
  if (!S2 || !ST) return;
  var ROOT = A.ROOT || '../../';

  /* ---------- per-world setup (only Berry Meadow is built) ---------- */
  /* Locked placement, in 1600x1000 map pixels: every sprite is anchored by its bottom-center at the ground point.
     w/h are the drawn sizes from the locked sheet; the top-left of each sprite is (gx - w/2, gy - h) rounded.
     The charm floats above the open basket: its bottom sits 18 px below the top of the drawn open basket. */
  var SPOTS = {
    meadow: {
      gx: 1340, gy: 925,
      // tap area on the map (x, y, w, h): covers the bushes and some grass around them, kept inside the map
      tap: [1206, 680, 268, 262],
      art: {
        dir: 'art/worlds/meadow/secret/',
        hidden: { file: 'hidden.png', w: 197, h: 195 },
        clue: { file: 'clue.png', w: 195, h: 229 },
        parting: { file: 'reveal2_parting.png', w: 218, h: 190 },
        open: { file: 'reveal3_open.png', w: 201, h: 213 },
        charm: { file: 'charm.png', w: 123, h: 138, lift: 18 }
      },
      friend: 'mochi', friendName: 'Mochi',
      game: 'fixit', gameURL: '../fixit/index.html?secret=meadow', gameName: 'Fix-It Shop',
      label: 'Secret picnic basket behind the bushes',
      hint: 'Psst! Look at the bushes in the corner. A picnic basket is hiding there!',
      invite: 'Hi! You found my secret picnic basket! Come and help me in the Fix-It Shop!',
      charmText: 'You earned the Berry Meadow picnic charm!',
      charmName: 'Berry Meadow picnic charm'
    }
  };

  /* ---------- state (separate from Story stops) ---------- */
  function all(p) { return p.storySecrets || (p.storySecrets = {}); }
  function state(p, id) { var a = all(p); return a[id] || (a[id] = {}); }
  function save() { try { A.Store.save(); } catch (e) {} }
  // shown once stop 3 is beaten; simple version (2 stops + boss): once stop 1 is beaten
  function unlocked(p, k) {
    var L = S2.LEVELS[k]; if (!L) return false;
    var need = S2.simple(p) ? 1 : 3;
    return S2.passed(p, L[need - 1]);
  }
  function reduceMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  function say(text) { try { return A.Voice.say([{ text: text }], { kind: 'name' }); } catch (e) { return Promise.resolve(); } }
  function tone(f0, f1, dur, type, vol, at) { try { if (A.Store.settings && A.Store.settings.sfx === false) return; A.Audio.tone(f0, dur, { to: f1, type: type, vol: vol, when: at }); } catch (e) {} }
  function sfxRustle() { tone(300, 900, .18, 'triangle', .05); tone(500, 1100, .16, 'triangle', .04, .14); }
  function sfxPop() { tone(520, 980, .09, 'sine', .1); }
  function sfxCheer() { [523, 659, 784, 1047].forEach(function (f, j) { tone(f, f, .16, 'triangle', .09, j * .11); }); }
  function friendImg(id, pose) { return ROOT + 'assets/picnic/friends/' + id + '/' + (pose || 'front') + '_256.webp'; }

  /* ---------- locked art placement ---------- */
  // sprite box on the map, in map pixels (same rounding as the locked sheet)
  function box(spot, key) {
    // round half to even, the same way the locked sheet rounded its positions
    var a = spot.art[key], left = roundHalfEven(spot.gx - a.w / 2), top = roundHalfEven(spot.gy - a.h);
    if (key === 'charm') { var o = spot.art.open; top = Math.round(spot.gy - o.h) - a.h + a.lift; }
    return { left: left, top: top, w: a.w, h: a.h };
  }
  function url(spot, key) { return ROOT + spot.art.dir + spot.art[key].file; }
  function roundHalfEven(v) { var f = Math.floor(v), d = v - f; if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1; return Math.round(v); }
  function pct(v, total) { return (v / total * 100).toFixed(4) + '%'; }
  // an <img> placed by map pixels inside a container whose map rect is (ox, oy, ow, oh)
  function sprite(spot, key, cls, ox, oy, ow, oh) {
    var b = box(spot, key);
    return '<img class="sl-spr ' + cls + '" alt="" draggable="false" src="' + url(spot, key) + '" style="left:' + pct(b.left - ox, ow) +
      ';top:' + pct(b.top - oy, oh) + ';width:' + pct(b.w, ow) + ';height:' + pct(b.h, oh) + '">';
  }

  /* ---------- return trip from the secret game (sessionStorage only, never saved to the profile) ---------- */
  var TRIP = 'pp.secretTrip';
  function readTrip() { try { return JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) { return null; } }
  function clearTrip() { try { sessionStorage.removeItem(TRIP); } catch (e) {} }
  function startTrip(id, playerId) { try { sessionStorage.setItem(TRIP, JSON.stringify({ place: id, playerId: playerId, done: false, at: Date.now() })); } catch (e) {} }

  /* ---------- map spot ---------- */
  var busyReveal = false;
  function mount(board, ctx) {
    var pl = ctx.pl, p = ctx.P, spot = SPOTS[pl.id];
    if (!spot || !board) return;
    var k = pl.ix, trip = readTrip(), returning = !!(trip && trip.place === pl.id);
    if (returning) {
      clearTrip();
      returning = !!p.id && trip.playerId === p.id;
    }
    if (!unlocked(p, k)) return;
    var st = state(p, pl.id), W = pl.art.size[0], H = pl.art.size[1];
    var firstCharm = false;
    if (returning && trip.done) {
      st.plays = (st.plays || 0) + 1;
      if (!st.completed) { st.completed = Date.now(); }
      if (!st.charm) { st.charm = Date.now(); firstCharm = true; }
      save();
    }
    var t = spot.tap, ox = t[0], oy = t[1], ow = t[2], oh = t[3];
    var inner = st.charm
      // beaten: the open basket stays on the map, with the charm floating above it
      ? sprite(spot, 'open', 'sl-open', ox, oy, ow, oh) +
        '<span class="sl-charm" role="img" aria-label="' + A.esc(spot.charmName) + '">' + sprite(spot, 'charm', 'sl-charm-img', ox, oy, ow, oh) + '</span>'
      // not beaten yet: the hidden spot, with the clue frame (lid open a crack, sparkles) popping in now and then
      : sprite(spot, 'hidden', 'sl-hidden', ox, oy, ow, oh) + sprite(spot, 'clue', 'sl-clue', ox, oy, ow, oh);
    var el = A.el('<button type="button" class="sl-spot' + (st.charm ? ' sl-has-charm' : '') + (reduceMotion() ? ' sl-still' : '') + '" data-secret="' + pl.id + '"' +
      ' aria-label="' + A.esc(spot.label + (st.charm ? ', ' + spot.charmName + ' earned, play again' : '')) + '"' +
      ' style="left:' + pct(ox, W) + ';top:' + pct(oy, H) + ';width:' + pct(ow, W) + ';height:' + pct(oh, H) + '">' + inner +
      '</button>');
    // the charm wrapper must not move the charm image: place the wrapper over the whole tap box
    var cw = el.querySelector('.sl-charm');
    if (cw) { cw.style.left = '0'; cw.style.top = '0'; cw.style.width = '100%'; cw.style.height = '100%'; }
    board.appendChild(el);
    el.addEventListener('click', function (e) { e.stopPropagation(); if (!busyReveal) reveal(board, ctx, spot, el, W, H); });
    A.SecretLevels.lastSpot = pl.id;

    if (returning) {
      // back from the secret game: stay at the same spot on the map
      requestAnimationFrame(function () { scrollToSpot(board.parentNode, el); });
      if (firstCharm) celebrate(board, ctx, spot, el);
      else if (returning && !trip.done) { /* left early: nothing changes */ }
      return;
    }
    if (!st.hinted) {
      st.hinted = Date.now(); save();
      setTimeout(function () { if (el.isConnected && !busyReveal) say(spot.hint); }, 900);
    }
  }
  function scrollToSpot(stage, el) {
    if (!stage || !el) return;
    try {
      stage.scrollLeft = Math.max(0, el.offsetLeft - stage.clientWidth / 2);
      stage.scrollTop = Math.max(0, Math.min(stage.scrollHeight - stage.clientHeight, el.offsetTop - stage.clientHeight / 2));
    } catch (e) {}
  }

  /* ---------- reveal ---------- */
  // the reveal plays on the map itself, at the spot: hidden, bushes shake open, basket opens; then Mochi pops out beside it
  function reveal(board, ctx, spot, el, W, H) {
    var pl = ctx.pl, p = ctx.P, root = ctx.root;
    busyReveal = true;
    var st = state(p, pl.id); if (!st.found) { st.found = Date.now(); save(); }
    sfxRustle();
    el.classList.add('sl-opening');
    var still = reduceMotion();
    // scene rect on the map: room to the left of the spot for Mochi
    var sx = 1010, sy = 560, sw = 440, sh = 380;
    var scene = '<div class="sl-rv-map' + (still ? ' sl-still' : '') + '" aria-hidden="true" style="left:' + pct(sx, W) + ';top:' + pct(sy, H) +
      ';width:' + pct(sw, W) + ';height:' + pct(sh, H) + '">' +
      sprite(spot, 'hidden', 'sl-rvf sl-rvf-1', sx, sy, sw, sh) +
      sprite(spot, 'parting', 'sl-rvf sl-rvf-2', sx, sy, sw, sh) +
      sprite(spot, 'open', 'sl-rvf sl-rvf-3', sx, sy, sw, sh) +
      '<img class="sl-rv-friend" alt="" draggable="false" src="' + friendImg(spot.friend, 'cheering') + '" style="left:' + pct(1018 - sx, sw) +
        ';top:' + pct(712 - sy, sh) + ';width:' + pct(180, sw) + ';height:' + pct(180, sh) + '">' +
      '</div>';
    board.insertAdjacentHTML('beforeend', scene);
    var sc = board.querySelector('.sl-rv-map');
    // keep the scene in view on maps that scroll (phone portrait)
    requestAnimationFrame(function () {
      var stage = board.parentNode; if (!stage || !sc) return;
      try {
        var l = sc.offsetLeft, r = l + sc.offsetWidth;
        if (l < stage.scrollLeft) stage.scrollLeft = Math.max(0, l - 8);
        else if (r > stage.scrollLeft + stage.clientWidth) stage.scrollLeft = r - stage.clientWidth + 8;
      } catch (e) {}
    });
    var ov = A.el('<div class="overlay on sl-reveal' + (still ? ' sl-still' : '') + '" role="dialog" aria-modal="true" aria-label="Secret picnic basket" data-secret="' + pl.id + '">' +
      '<div class="sl-rv-card">' +
        '<p class="sl-rv-text">' + A.esc(spot.invite) + '</p>' +
        '<div class="sl-rv-btns"><button type="button" class="sl-btn sl-btn-back" data-sl-back>Back to map</button>' +
        '<button type="button" class="sl-btn sl-btn-go" data-sl-go>Let\'s go!</button></div>' +
      '</div></div>');
    root.appendChild(ov);
    if (!still) {
      setTimeout(function () { if (sc) sc.classList.add('sl-p2'); }, 450);
      setTimeout(function () { if (sc) { sc.classList.add('sl-p3'); sfxRustle(); } }, 1000);
      setTimeout(function () { if (sc) { sc.classList.add('sl-p4'); sfxPop(); } }, 1550);
    } else { sc.classList.add('sl-p2', 'sl-p3', 'sl-p4'); }
    var prior = document.activeElement;
    var background = Array.from(root.children).filter(function (node) { return node !== ov && !node.inert; });
    background.forEach(function (node) { node.inert = true; });
    ov.tabIndex = -1;
    ov.focus({ preventScroll: true });
    var shut = function () {
      background.forEach(function (node) { node.inert = false; });
      busyReveal = false; ov.remove(); if (sc) sc.remove(); el.classList.remove('sl-opening');
      try { A.Voice.stop(); } catch (e) {}
      if (prior && prior.focus) try { prior.focus({ preventScroll: true }); } catch (e) {}
    };
    ov.querySelector('[data-sl-back]').addEventListener('click', shut);
    ov.querySelector('[data-sl-go]').addEventListener('click', function () {
      sfxPop(); startTrip(pl.id, p.id); save();
      try { A.Voice.stop(); } catch (e) {}
      location.href = spot.gameURL;
    });
    ov.addEventListener('keydown', function (e) { if (e.key === 'Tab') {
      e.preventDefault();
      var go = ov.querySelector('[data-sl-go]'), back = ov.querySelector('[data-sl-back]');
      (document.activeElement === go ? back : go).focus({ preventScroll: true });
    } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } }, true);
    setTimeout(function () { if (ov.isConnected) { say(spot.invite); var g = ov.querySelector('[data-sl-go]'); if (g) g.focus({ preventScroll: true }); } }, still ? 50 : 2000);
  }

  /* ---------- first charm celebration ---------- */
  function celebrate(board, ctx, spot, el) {
    var root = ctx.root, still = reduceMotion();
    var c = el.querySelector('.sl-charm'); if (c) c.classList.add('sl-charm-pop');
    var cheer = A.el('<div class="sl-cheer' + (still ? ' sl-still' : '') + '" role="status"><div class="sl-cheer-charm"><img class="sl-art" alt="" src="' + url(spot, 'charm') + '"></div>' +
      '<p>' + A.esc(spot.charmText) + '</p><div class="sl-confetti" aria-hidden="true">' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { return '<i style="--j:' + j + '"></i>'; }).join('') + '</div></div>');
    root.appendChild(cheer);
    sfxCheer();
    say('Hooray! ' + spot.charmText);
    A.SecretLevels.lastCharm = ctx.pl.id;
    var hide = function () { cheer.classList.add('sl-out'); setTimeout(function () { cheer.remove(); }, 400); };
    cheer.addEventListener('click', hide);
    setTimeout(hide, 4200);
  }

  A.SecretLevels = { SPOTS: SPOTS, mount: mount, unlocked: unlocked, state: function (p, id) { return (p.storySecrets || {})[id] || {}; }, lastSpot: null, lastCharm: null };
})(window.Arcade);
