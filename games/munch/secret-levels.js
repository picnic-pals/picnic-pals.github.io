/* Picnic Pals — Story secret levels (optional, cosmetic). One hidden spot per world map, away from the trail.
   Berry Meadow is the first: a picnic basket peeking out behind the bushes in the bottom-right corner. It appears once the
   kid has beaten stop 3 (stop 1 in the toddler / age 3-and-under simple version). A small moving clue and a spoken hint give it
   away. Tapping it plays a short reveal, a picnic friend pops out and invites the kid, then a short round of the secret game
   (Fix-It Shop for Berry Meadow) opens. Coming back after finishing the round puts a picnic charm on the map, once.
   Secret state lives in p.storySecrets[placeId] = { found, completed, charm, plays, hinted }, apart from Story stops.
   It never unlocks stops, bosses or worlds and never touches mastery or scoring.
   Other worlds reuse this by adding an entry to SPOTS (spot art position, friend, game page, texts).
   Art: every drawn piece here is a PLACEHOLDER (inline SVG) until the final art is chosen. Swap by setting art URLs in SPOTS. */
(function (A) {
  'use strict';
  var S2 = A.Story2, ST = A.Story;
  if (!S2 || !ST) return;
  var ROOT = A.ROOT || '../../';

  /* ---------- per-world setup (only Berry Meadow is built) ---------- */
  var SPOTS = {
    meadow: {
      // centre of the spot on the 1600x1000 map art, bottom-right corner bushes
      x: 1445, y: 875, w: 210, h: 175,
      friend: 'mochi', friendName: 'Mochi',
      game: 'fixit', gameURL: '../fixit/index.html?secret=meadow', gameName: 'Fix-It Shop',
      label: 'Secret picnic basket behind the bushes',
      hint: 'Psst! Look at the bushes in the corner. A picnic basket is hiding there!',
      invite: 'Hi! You found my secret picnic basket! Come and help me in the Fix-It Shop!',
      charmText: 'You earned the Berry Meadow picnic charm!',
      charmName: 'Berry Meadow picnic charm',
      // final art goes here later: { basket: url, basketOpen: url, bush: url, charm: url, reveal: url }
      art: {}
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

  /* ---------- placeholder art (inline SVG, easy to swap for final art) ---------- */
  function basketSVG(open) {
    var weave = '<path d="M30 92 H132 M32 106 H130 M56 80 L52 118 M81 80 V119 M106 80 L110 118" stroke="#b97c3c" stroke-width="3"/>';
    var lid = open
      ? '<g class="sl-lid sl-lid-open" transform="rotate(-118 27 76)"><path d="M27 76 Q29 50 81 50 Q133 50 135 76 Z" fill="#e0aa66" stroke="#7a4a22" stroke-width="5" stroke-linejoin="round"/><path d="M40 70 Q46 58 60 56 M122 70 Q116 58 102 56 M81 52 V74" fill="none" stroke="#b97c3c" stroke-width="3"/></g>'
      : '<g class="sl-lid"><path d="M27 76 Q29 50 81 50 Q133 50 135 76 Z" fill="#e0aa66" stroke="#7a4a22" stroke-width="5" stroke-linejoin="round"/><path d="M40 70 Q46 58 60 56 M122 70 Q116 58 102 56 M81 52 V74" fill="none" stroke="#b97c3c" stroke-width="3"/></g>';
    return '<svg class="sl-basket-svg" viewBox="0 0 162 130" aria-hidden="true">' +
      '<path d="M50 74 Q50 6 81 6 Q112 6 112 74" fill="none" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/>' +
      (open ? '<ellipse cx="81" cy="78" rx="52" ry="9" fill="#5e3416"/>' + lid : '') +
      '<path d="M24 78 H138 L127 122 H35 Z" fill="#e8b46c" stroke="#7a4a22" stroke-width="5" stroke-linejoin="round"/>' + weave +
      (open ? '' : lid) + '</svg>';
  }
  function bushSVG(flip) {
    return '<svg class="sl-bush-svg" viewBox="0 0 120 90" aria-hidden="true"' + (flip ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path d="M8 84 Q-2 60 16 50 Q14 26 38 26 Q48 6 68 18 Q92 10 96 32 Q118 36 112 58 Q122 80 104 86 Z" fill="#5fae4e" stroke="#2f6b2c" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M30 60 Q40 48 52 54 M66 40 Q76 34 86 42" fill="none" stroke="#8fd27a" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="44" cy="70" r="5" fill="#e84d6f"/><circle cx="80" cy="64" r="5" fill="#6a63d8"/></svg>';
  }
  function sparkleSVG() {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#fff6b0" stroke="#f2b632" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  function charmSVG() {
    return '<svg class="sl-charm-svg" viewBox="0 0 80 96" aria-hidden="true">' +
      '<path d="M40 4 V22" stroke="#c9456b" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="40" cy="8" r="6" fill="none" stroke="#c9456b" stroke-width="4"/>' +
      '<circle cx="40" cy="56" r="32" fill="#ffd75e" stroke="#b5791c" stroke-width="5"/>' +
      '<circle cx="40" cy="56" r="23" fill="#fff3c4"/>' +
      '<path d="M27 62 H53 L50 72 H30 Z" fill="#d9a05b" stroke="#7a4a22" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M26 60 Q26 50 40 50 Q54 50 54 60 Z" fill="#e8b46c" stroke="#7a4a22" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M33 50 Q33 40 40 40 Q47 40 47 50" fill="none" stroke="#7a4a22" stroke-width="2.5"/>' +
      '<circle cx="33" cy="60" r="3.5" fill="#e84d6f"/><circle cx="47" cy="60" r="3.5" fill="#6a63d8"/></svg>';
  }
  function piece(spot, key, fallback) { return spot.art && spot.art[key] ? '<img class="sl-art" alt="" src="' + spot.art[key] + '">' : fallback; }

  /* ---------- return trip from the secret game (sessionStorage only, never saved to the profile) ---------- */
  var TRIP = 'pp.secretTrip';
  function readTrip() { try { return JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) { return null; } }
  function clearTrip() { try { sessionStorage.removeItem(TRIP); } catch (e) {} }
  function startTrip(id) { try { sessionStorage.setItem(TRIP, JSON.stringify({ place: id, done: false, at: Date.now() })); } catch (e) {} }

  /* ---------- map spot ---------- */
  var busyReveal = false;
  function mount(board, ctx) {
    var pl = ctx.pl, p = ctx.P, spot = SPOTS[pl.id];
    if (!spot || !board) return;
    var k = pl.ix, trip = readTrip(), returning = !!(trip && trip.place === pl.id);
    if (returning) clearTrip();
    if (!unlocked(p, k)) return;
    var st = state(p, pl.id), W = pl.art.size[0], H = pl.art.size[1];
    var firstCharm = false;
    if (returning && trip.done) {
      st.plays = (st.plays || 0) + 1;
      if (!st.completed) { st.completed = Date.now(); }
      if (!st.charm) { st.charm = Date.now(); firstCharm = true; }
      save();
    }
    var el = A.el('<button type="button" class="sl-spot' + (st.charm ? ' sl-has-charm' : '') + (reduceMotion() ? ' sl-still' : '') + '" data-secret="' + pl.id + '"' +
      ' aria-label="' + A.esc(spot.label + (st.charm ? ', ' + spot.charmName + ' earned, play again' : '')) + '"' +
      ' style="left:' + (spot.x / W * 100) + '%;top:' + (spot.y / H * 100) + '%;width:' + (spot.w / W * 100) + '%;height:' + (spot.h / H * 100) + '%">' +
      '<span class="sl-basket">' + piece(spot, 'basket', basketSVG(false)) + '</span>' +
      '<span class="sl-bush sl-bush-l">' + piece(spot, 'bush', bushSVG(false)) + '</span>' +
      '<span class="sl-bush sl-bush-r">' + piece(spot, 'bush', bushSVG(true)) + '</span>' +
      '<span class="sl-spark sl-spark-1">' + sparkleSVG() + '</span><span class="sl-spark sl-spark-2">' + sparkleSVG() + '</span>' +
      (st.charm ? '<span class="sl-charm" role="img" aria-label="' + A.esc(spot.charmName) + '">' + piece(spot, 'charm', charmSVG()) + '</span>' : '') +
      '</button>');
    board.appendChild(el);
    el.addEventListener('click', function (e) { e.stopPropagation(); if (!busyReveal) reveal(board, ctx, spot, el); });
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
  function reveal(board, ctx, spot, el) {
    var pl = ctx.pl, p = ctx.P, root = ctx.root;
    busyReveal = true;
    var st = state(p, pl.id); if (!st.found) { st.found = Date.now(); save(); }
    sfxRustle();
    el.classList.add('sl-opening');
    var still = reduceMotion();
    var ov = A.el('<div class="overlay on sl-reveal' + (still ? ' sl-still' : '') + '" role="dialog" aria-modal="true" aria-label="Secret picnic basket" data-secret="' + pl.id + '">' +
      '<div class="sl-rv-scene">' +
        '<div class="sl-rv-basket">' + piece(spot, 'basketOpen', basketSVG(true)) + '</div>' +
        '<img class="sl-rv-friend" alt="' + A.esc(spot.friendName) + '" src="' + friendImg(spot.friend, 'cheering') + '">' +
        '<div class="sl-rv-bush sl-rv-bush-l">' + bushSVG(false) + '</div>' +
        '<div class="sl-rv-bush sl-rv-bush-r">' + bushSVG(true) + '</div>' +
        '<span class="sl-spark sl-spark-1">' + sparkleSVG() + '</span><span class="sl-spark sl-spark-3">' + sparkleSVG() + '</span>' +
      '</div>' +
      '<div class="sl-rv-card">' +
        '<p class="sl-rv-text">' + A.esc(spot.invite) + '</p>' +
        '<div class="sl-rv-btns"><button type="button" class="sl-btn sl-btn-back" data-sl-back>Back to map</button>' +
        '<button type="button" class="sl-btn sl-btn-go" data-sl-go>Let\'s go!</button></div>' +
      '</div></div>');
    root.appendChild(ov);
    var prior = document.activeElement;
    var shut = function () {
      busyReveal = false; ov.remove(); el.classList.remove('sl-opening');
      try { A.Voice.stop(); } catch (e) {}
      if (prior && prior.focus) try { prior.focus({ preventScroll: true }); } catch (e) {}
    };
    ov.querySelector('[data-sl-back]').addEventListener('click', shut);
    ov.querySelector('[data-sl-go]').addEventListener('click', function () {
      sfxPop(); startTrip(pl.id); save();
      try { A.Voice.stop(); } catch (e) {}
      location.href = spot.gameURL;
    });
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } }, true);
    setTimeout(function () { sfxPop(); }, still ? 0 : 700);
    setTimeout(function () { if (ov.isConnected) { say(spot.invite); var g = ov.querySelector('[data-sl-go]'); if (g) g.focus({ preventScroll: true }); } }, still ? 50 : 1100);
  }

  /* ---------- first charm celebration ---------- */
  function celebrate(board, ctx, spot, el) {
    var root = ctx.root, still = reduceMotion();
    var c = el.querySelector('.sl-charm'); if (c) c.classList.add('sl-charm-pop');
    var cheer = A.el('<div class="sl-cheer' + (still ? ' sl-still' : '') + '" role="status"><div class="sl-cheer-charm">' + piece(spot, 'charm', charmSVG()) + '</div>' +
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
