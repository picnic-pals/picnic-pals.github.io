/* Blob Baseball — math baseball on the Blob Arcade core.
   SLUGGER 2 (2026-10-22, parent: "more variation and less automatic success"); the rules live in rules.js (A.SluggerRules):
   · a wrong answer is an OUT (pop-up / foul tip / grounder caught by a friendly fielder; gentle text + the coach's fact);
     a right answer is a hit most of the time, but a slow answer on an easy pitch can be a long fly ball that is caught.
   · a half-inning ends at 3 outs (4 outs at age 4 and under) or the mercy rule (5 runs; 4 at age 4 and under). No lineup cap.
   · solo games: the friendly rival Sprout Squad bats the top half (simulated, modest), real score by inning, win / tie /
     loss cards (a loss is "Good game! Rematch?"); a walk-off ends the last inning once she's ahead. Once per inning when
     behind or tied: a text-only scoreboard question (runs to tie / to win; age 4 and under count the runs as dots).
   · about 1 in 4 hits: a text-only base-running question (where does the runner end up / how many runs / how many bases).
     Bonus questions never change the score and are not coach answers.
   · stretch pitches come from the coach (the hardest of several at-level facts, or a next-level item) and come more often
     when she's cruising, less when it is hard (R.stretchRate). Stars: 1 + win + (win with the run goal and 2 stretch hits).
   · occasional walks; hits go left / center / right; runners sometimes take an extra base.
   Below is the older (ux3b) note, still true for the hit odds.
   Every pitch is ONE question at the kid's coached level (A.Questions + the coach's item pick; now and then a "stretch"
   pitch with bigger numbers at the same level). No swing picking (owner, ux3b): a right answer is always a hit and the
   kind of hit is a surprise, like real baseball — single, double, triple or (rarely) a home run. The odds lean toward
   bigger hits for a quick answer (scaled to age and her own usual time) and a harder question (stretch / tougher item /
   higher level); age 4 and under get friendlier odds (more doubles). See HIT ODDS below. Stars do not use the dice:
   stars and outs are now set by SLUGGER 2 above (no more strikes, no lineup cap).
   Controls: tap/click a big answer card, or keys 1–4, or arrows + Space/Enter (F works too). R repeats the question,
   M music. 2 players (same device): alternating half-innings, each kid with their own questions. */
(function (A) {
  'use strict';
  // locked emoji-replacement art (art/icons/chrome): baseball, target, sparkle go through the icon registry
  function IC(e) { return (window.Arcade && Arcade.Icons && Arcade.Icons.has(e)) ? Arcade.Icons.html(e, { size: 32, decorative: true, cls: 'pp-pic' }) : ''; }
  function ICs(t) { return ((window.Arcade && Arcade.Icons && Arcade.Icons.embed) ? Arcade.Icons.embed(t, { size: 32, cls: 'pp-pic' }) : String(t)).replace(/\p{Extended_Pictographic}\uFE0F?/gu, ''); }
  // landscape1205: no emoji on screen. Registered emoji become the hand-drawn art; anything without art is dropped (never the glyph).
  function E(h) { return String(h == null ? '' : h).replace(/\p{Extended_Pictographic}\uFE0F?/gu, function (m) { var I = window.Arcade && Arcade.Icons; return (I && I.has && I.has(m)) ? I.html(m, { size: 32, decorative: true, cls: 'pp-pic' }) : ''; }).replace(/\uFE0F/g, ''); }
  var R = A.SluggerRules, $ = A.$, C = A.Curriculum, Q = A.Questions, V = A.Voice, SFX = A.Audio.SFX, UI = A.UI, M = A.Music, B = A.Blobs;
  UI.boot();
  // fit-audit: on phones Snack Slugger plays sideways only. The shared turn screen covers an upright phone and holds the game.
  // Tablets (short screen side >= 600 px) and desktop keep both orientations.
  if (A.Orient && A.Orient.want) {
    var bbPhone = Math.min(screen.width || 9999, screen.height || 9999) < 600;
    A.Orient.want(bbPhone ? 'sideways' : 'any');
  }
  if (A.HowTo) A.HowTo.button('baseball', '#homeBtn');
  var P1 = A.Store.active();
  if (!P1) { location.replace(A.ROOT + 'index.html#players'); return; }
  C.ensure(P1);
  var S = A.Store.settings;
  var qs = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) qs[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
  // a player's name (browser voice); without speech: "Player 1" / "Player 2" in a 2-player game, nothing otherwise
  function nameParts(p, alt) { var i = (typeof PL !== 'undefined' && PL) ? PL.findIndex(function (pl) { return pl.P === p; }) : -1; return A.Voice.name(p, alt || (TWO && i >= 0 ? [i === 1 ? 'pl_two' : 'pl_one'] : [])); }
  function bb(p) { return p.games.baseball; }
  var GUEST = { easy: ['count10', 1], medium: ['add10', 1], hard: ['add20', 1] };
  function makeGuest(kind) {
    var g = A.Store.blank('Guest', 'carrot'); g.id = 'guest'; g.color = 'sky'; g.guest = true; g.age = kind === 'easy' ? 4 : null; C.ensure(g);
    var lv = GUEST[kind] || GUEST.medium; C.place(g, lv[0]); C.state(g, lv[0]).level = lv[1]; C.state(g, lv[0]).introduced = true; return g;
  }
  var SPEED = 1;                      // tests speed the animations up
  var _rafs = new Set(), _fxTimers = new Set();
  function isReducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function fxTimer(fn, ms) {
    var id = setTimeout(function () { _fxTimers.delete(id); fn(); }, ms);
    _fxTimers.add(id);
    return id;
  }
  function fxCleanup() {
    _rafs.forEach(function (id) { cancelAnimationFrame(id); });
    _rafs.clear();
    _fxTimers.forEach(function (id) { clearTimeout(id); });
    _fxTimers.clear();
    var fxEl = document.getElementById('fx');
    if (fxEl) fxEl.innerHTML = '';
    var tg = document.getElementById('trailG');
    if (tg) tg.innerHTML = '';
    var dg = document.getElementById('dustG');
    if (dg) dg.innerHTML = '';
  }
  window.addEventListener('pagehide', fxCleanup);
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms / SPEED); }); }
  function tween(ms, fn, ease) {
    if (isReducedMotion()) { fn(1); return Promise.resolve(); }
    ms = ms / SPEED;
    if (ms <= 0) { fn(1); return Promise.resolve(); }
    return new Promise(function (res) {
      var t0 = performance.now();
      function f(now) {
        var t = Math.min(1, (now - t0) / ms);
        fn(ease ? ease(t) : t);
        if (t < 1) { var id = requestAnimationFrame(function (n2) { _rafs.delete(id); f(n2); }); _rafs.add(id); }
        else res();
      }
      var first = requestAnimationFrame(function (n1) { _rafs.delete(first); f(n1); });
      _rafs.add(first);
    });
  }
  function eio(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function eout(t) { return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sayWait(parts, cap) { return Promise.race([V.say(parts, { bubble: false }), wait(cap || 4000)]); }
  function sayWaitMix(list, cap, o) { return Promise.race([V.sayMix(list, o), wait(cap || 4000)]); }

  /* ================= sound effects (Web Audio, made on the fly) ================= */
  function ac() { if (!S.sound) return null; return A.Audio.context(); }
  function noiseBuf(a, sec) { var n = Math.floor(a.sampleRate * sec), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function noise(sec, type, freq, q, vol, attack, when) {
    var a = ac(); if (!a) return; var t = a.currentTime + (when || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf(a, sec + .05); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (attack || .005)); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + sec + .05);
  }
  var FX = {
    crack: function () { noise(.09, 'highpass', 1800, .7, .5, .002); A.Audio.tone(2300, .05, { vol: .12, type: 'square', to: 900 }); A.Audio.tone(140, .08, { vol: .18, type: 'triangle', to: 70 }); },
    whoosh: function () { var a = ac(); if (!a) return; var t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf(a, .35);
      f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2600, t + .25);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .12); g.gain.exponentialRampToValueAtTime(0.0001, t + .3); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + .35); },
    mitt: function () { noise(.12, 'lowpass', 500, .8, .35, .003); A.Audio.tone(110, .1, { vol: .14, type: 'triangle', to: 70 }); },
    pitch: function () { A.Audio.tone(520, .18, { vol: .05, to: 760 }); },
    cheer: function (big) { // a crowd: a bed of filtered noise that swells, plus little "yay" chirps
      noise(big ? 2.6 : 1.4, 'bandpass', 1100, .5, big ? .26 : .16, big ? .35 : .2);
      noise(big ? 2.2 : 1.2, 'bandpass', 2400, .9, big ? .12 : .07, .3);
      for (var i = 0; i < (big ? 14 : 6); i++) A.Audio.tone(600 + Math.random() * 700, .12, { vol: .03, type: 'triangle', to: 900 + Math.random() * 700, when: .1 + Math.random() * (big ? 1.8 : .9) });
    },
    aww: function () { A.Audio.tone(420, .5, { vol: .05, to: 300, type: 'triangle' }); },
    step: function () { A.Audio.tone(300 + Math.random() * 60, .05, { vol: .05, type: 'triangle' }); },
    boom: function () { noise(.5, 'lowpass', 300, .7, .3, .01); A.Audio.tone(1500 + Math.random() * 800, .25, { vol: .03, to: 400 }); }
  };

  /* ================= who's playing ================= */
  var TWO = qs.mode === 'two', P2 = null;
  if (TWO && qs.p2) { P2 = /^guest/.test(qs.p2) ? makeGuest(qs.p2.split('-')[1]) : A.Store.get(qs.p2); if (P2 && P2.id === P1.id) P2 = null; if (P2) C.ensure(P2); }
  if (TWO && !P2) TWO = false;
  var COLORS = [{ c: '#3d8ef0', d: '#2a6cc4', soft: '#e3efff', name: 'blue' }, { c: '#ff8a2a', d: '#d96a10', soft: '#ffeedd', name: 'orange' }];
  var INNINGS = 3;
  /* story mode (game mix, 2026-10-22): a Picnic Island stop that plays Snack Slugger (?mode=story&stop=i, from the Munch map).
     The stop's skill and level (Story.sluggerConfig), 2 short innings, goal = hits (3; 2 at age 4 and under via A.Age; one
     fewer on a "helper" stop after two misses). Reaching the goal clears the stop at once. The stop is saved with
     Story.record, the same as a Munch stop (journey score, stars, rewards, challenge unlocks). Every answer goes to the coach
     (C.recordAnswer), as in Munch story stops, which also skip the free-play round scoring. Then back to the map. */
  var ST = A.Story, STORYB = qs.mode === 'story', SI = STORYB ? +qs.stop : -1, SC = null;
  if (STORYB) {
    if (!ST || !ST.STOPS[SI] || ST.gameOf(P1, SI) !== 'slugger' || !ST.playable(P1, SI)) { location.replace('../munch/index.html?mode=story'); return; }
    SC = ST.sluggerConfig(P1, SI);
    A.Ladder?.beginStory?.(P1,SC,'baseball');
    INNINGS = SC.innings; TWO = false; P2 = null;
  }
  var MAPURL = '../munch/index.html?mode=story';
  function capFor(p) { if (TWO) return 5; return A.Age.little(p) ? 4 : A.Age.preReader(p) ? 5 : 6; }
  function nChoices(p) { return A.Age.choices(p); }   // 3 choices at 4 and under (A.Age)
  /* ================= HIT ODDS (ux3b) =================
     A right answer is always a hit; WHICH hit is gameplay randomness (never a reward drop — stars/stickers don't roll dice).
     power (0..1) = 0.55 × speed + 0.45 × difficulty
       speed: 1 when the answer comes within "quick" seconds (2.5 s; 3.5 s age 5; 4.5 s age 4 and under — nudged toward her
              own usual time on this skill), sliding to 0 at 3 × quick. Answering before the question is read out counts as quick.
       difficulty: 1 for a stretch pitch (bigger numbers); otherwise from the coach's expected success for the item
              (82.5 % target → 0, 60 % → 1), plus a little for higher levels (+0.15 per level, up to +0.3).
     odds = blend of SLOW_EASY and FAST_HARD by power. Age 4 and under: 14 points move from singles to doubles. */
  var HITS = R.HITS, ORDER = R.ORDER;
  function quickSec(p, sid) {
    var base = A.Age.little(p) ? 4.5 : A.Age.preReader(p) ? 3.5 : 2.5, rt = p && !p.guest && p.games && p.games.baseball && p.games.baseball.rt ? p.games.baseball.rt[sid] : null;
    return rt ? Math.min(base * 1.6, Math.max(base * .6, rt * .85)) : base;
  }
  var speedOf = R.speedOf, hitOdds = R.hitOdds, rollHit = R.rollHit;
  function diffOf(q) {
    var d = q.hard || q.offset > 0 ? 1 : q.coachP != null ? Math.min(1, Math.max(0, (.825 - q.coachP) / .225)) : 0;
    return Math.min(1, d + Math.min(.3, .15 * (q.level || 0)));
  }

  /* ================= menu (1 player / 2 players / high scores) ================= */
  if (!qs.mode) return showMenu();
  function tile(id, title, sub, art, cls) { return '<button class="mtile ' + (cls || '') + '" data-nav data-id="' + id + '"><span class="ma">' + art + '</span><span class="mt">' + A.esc(title) + '</span>' + (sub ? '<span class="ms">' + sub + '</span>' : '') + '</button>'; }
  function showMenu() {
    var sec = $('#menu'), step = 'main';
    A.$$('.screen').forEach(function (s) { s.classList.toggle('on', s === sec); }); document.body.classList.add('menu');
    $('#menuAv').innerHTML = B.forProfile(P1, { expr: 'happy', outfit: 'helmet', helmet: COLORS[0].c, helmetDark: COLORS[0].d });
    $('#menuHi').textContent = 'Hi, ' + P1.name + '! Best: ' + (bb(P1).best || 0) + ' runs';
    function mus() { $('#menuMusic').classList.toggle('off', S.music === false); }
    function go(q) { SFX.pop(); V.say(['bb_play_ball']); setTimeout(function () { location.href = 'index.html?' + q; }, 420); }
    var entry = qs.menu === 'partner';   // instant-start-1209: opened on the friend pick from the in-game "2 Players" button
    function back() { SFX.tap(); if (step === 'partner' && entry) location.href = 'index.html?mode=solo'; else if (step === 'partner') render('main'); else location.href = A.ROOT + 'index.html#games'; }
    function render(s) {
      step = s; var box = $('#menuTiles'), fns = {};
      if (s === 'main') {
        $('#menuQ').textContent = 'One player, or two players?';
        box.innerHTML = tile('one', '1 Player', '3 innings vs the Sprout Squad · Right answers hit, misses are outs!', '<span class="one bat">' + B.forProfile(P1, { expr: 'bat', outfit: 'helmet', helmet: COLORS[0].c, helmetDark: COLORS[0].d }) + '</span>', 'onep') +
          tile('two', '2 Players', 'Take turns at bat, each with your own questions', '<span class="pair">' + B.forProfile(P1, { expr: 'happy', outfit: 'helmet', helmet: COLORS[0].c, helmetDark: COLORS[0].d }) + B.svg({ blob: P1.blob === 'apple' ? 'strawberry' : 'apple', expr: 'happy', outfit: 'helmet', helmet: COLORS[1].c, helmetDark: COLORS[1].d }) + '</span>', 'two');
        fns = { one: function () { go('mode=solo'); }, two: function () { V.say(['hub_pick_friend']); render('partner'); } };
      } else {
        $('#menuQ').textContent = 'Who is playing with ' + P1.name + '?';
        var h = '';
        A.Store.profiles().filter(function (p) { return p.id !== P1.id; }).forEach(function (p) {
          h += tile('p:' + p.id, p.name, E('⭐ ') + p.stars + ' · best ' + (bb(p).best || 0), '<span class="one">' + B.forProfile(p, { expr: 'happy' }) + '</span>', 'kidt');
          fns['p:' + p.id] = function () { V.say([nameParts(p)]); go('mode=two&p2=' + encodeURIComponent(p.id)); };
        });
        [['easy', 'Guest · Easy', 'Counting'], ['medium', 'Guest · Medium', 'Adding to 10'], ['hard', 'Guest · Hard', 'Adding to 20']].forEach(function (g) {
          h += tile('g:' + g[0], g[1], g[2], '<span class="one">' + B.svg({ blob: 'corn', color: 'sky', expr: 'happy' }) + '</span>', 'guest');
          fns['g:' + g[0]] = function () { go('mode=two&p2=guest-' + g[0]); };
        });
        box.innerHTML = h + '<button class="mtile backt" data-nav data-id="back"><span class="mt">◀ Back</span></button>'; fns.back = back;
      }
      var one = A.$('#menuTiles .mtile[data-id=one]'); if (one) one._say = ['hub_one_player', 'bb_one_player_sub'];   // keyboard focus reads the tile
      // short descriptions on hover / focus / long-press (never spoken; 2026-10-22)
      var BTIPS = { one: 'Play the Sprout Squad! Right answers are hits, wrong ones are outs. Score more runs to win.', two: 'Take turns at bat with a friend.', back: 'Go back one step.', 'g:easy': 'Play with a guest who is learning to count.', 'g:medium': 'Play with a guest who adds to 10.', 'g:hard': 'Play with a guest who adds to 20.' };
      A.$$('#menuTiles .mtile').forEach(function (b) { var id = b.dataset.id, nm = (b.querySelector('.mt') || b).textContent.trim(), t = BTIPS[id] || (/^p:/.test(id) ? 'Take turns at bat with ' + nm + '.' : ''); if (t) UI.tip(b, t, { name: nm }); });
      A.$$('#menuTiles .mtile').forEach(function (b) { b.addEventListener('click', function () { var f = fns[b.dataset.id]; if (f) f(); }); b.addEventListener('pointerenter', function () { B.anim(b, 'squish', 420); }); });
      // 2-player setup: controllers join with A, X swaps seats (js/core/gamepad.js)
      A.Pad.context({ setup: s === 'partner' });
      if (s === 'partner') A.Pad.mountSeats($('#menuSeats'), function () { return [P1.name, 'friend']; }); else $('#menuSeats').innerHTML = '';
      $('#menuPadKeys').innerHTML = A.Pad.keys([['dpad', 'choose'], ['a', 'pick'], ['b', 'back'], ['x', s === 'partner' ? 'swap controllers' : 'high scores']], 'mk');
      var first = box.querySelector('[data-nav]'); setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
    $('#menuHome').addEventListener('click', function () { SFX.tap(); M.stop(); location.href = A.ROOT + 'index.html#games'; });
    $('#menuScores').addEventListener('click', function () { SFX.pop(); scores(); });
    $('#menuMusic').addEventListener('click', function () { M.toggle(); mus(); });
    document.addEventListener('keydown', function (e) {
      if (UI.cardOpen || A.Parent.isOpen() || A.$('#gate')) return;
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); back(); }
      else if (e.key === 'm' || e.key === 'M') { M.toggle(); mus(); }
      else if (e.key === 'h' || e.key === 'H') scores();
      else if ((e.key === 'f' || e.key === 'F') && document.activeElement && document.activeElement.matches('#menu button')) { e.preventDefault(); if (!e.repeat) document.activeElement.click(); }
    });
    UI.arrowNav(function () { return A.$$('#menu [data-nav]'); });
    UI.gear({ onClose: function () { mus(); M.apply(); render(step); } });
    render(entry ? 'partner' : 'main'); mus(); V.say([entry ? 'hub_pick_friend' : 'bb_title']); M.play('ballpark');
    window.__bbMenu = { render: render, step: function () { return step; } };
  }

  /* ---------- family leaderboard (best runs in one game, per profile) ---------- */
  function boardHTML(hiIds) {
    var rows = A.Store.profiles().slice().sort(function (a, b) { return (bb(b).best || 0) - (bb(a).best || 0) || (bb(b).homers || 0) - (bb(a).homers || 0); });
    return '<div class="lboard">' + rows.map(function (p, i) {
      var x = bb(p);
      return '<div class="lrow' + (hiIds && hiIds.indexOf(p.id) >= 0 ? ' me' : '') + '"><span class="lr">' + (x.games ? [E('🥇'), E('🥈'), E('🥉')][i] || (i + 1) : '·') + '</span><span class="la">' + B.forProfile(p, { expr: 'happy' }) + '</span>' +
        '<span class="ln">' + A.esc(p.name) + '</span><span class="lb"><b>' + (x.best || 0) + '</b> runs</span><span class="lh">' + IC('⚾') + ' ' + (x.homers || 0) + ' HR · ' + (x.games ? x.games + (x.games === 1 ? ' game' : ' games') : 'no games yet') + '</span></div>';
    }).join('') + '</div>';
  }
  function scores() { V.say(['bb_high_scores']); return UI.card({ tag: 'Family', title: 'High scores', html: boardHTML([P1.id]) + '<p class="small">Most runs in one game. Fast, tricky answers hit the most home runs!</p>', btn: 'OK', cls: 'scores', minMs: 300 }); }

  /* ================= the game ================= */
  var sec = $('#game'); A.$$('.screen').forEach(function (s) { s.classList.toggle('on', s === sec); });
  document.body.classList.toggle('two', TWO);
  function mkPlayer(P, i) { return { i: i, P: P, name: P.name, col: COLORS[i], runsBy: [], hits: 0, homers: 0, right: 0, wrong: 0, pitches: 0, outs: 0, round: null, hr: 0, hw: 0, sw: {}, tricky: 0, log: [], t0: 0, cap: capFor(P), times: [] }; }
  var PL = [mkPlayer(P1, 0)]; if (TWO) PL.push(mkPlayer(P2, 1));
  // the friendly rival team (solo free play only; story stops and 2-player games have no rival)
  function rivalIcon() {
    return (A.Icons && A.Icons.html) ? A.Icons.html('🥦', { size: 28, decorative: true, cls: 'pp-pic', slot: 'bb:sprout' }) : '';
  }
  var RIVALON = !TWO && !STORYB, RIV = { name: R.RIVAL.name, icon: rivalIcon(), runsBy: [], hits: 0, col: { c: '#4caf50', d: '#2e7d32' } };
  var LITTLE = A.Age.little(P1);
  function maxOuts() { return STORYB && SC && SC.outs ? SC.outs : R.outsFor(A.Age.little(bat().P)); }   // after9: a story stop is one big inning with SC.outs (4) outs
  function mercy() { return STORYB ? (SC && SC.mercy ? SC.mercy : 99) : R.mercyFor(A.Age.little(bat().P)); }   // batch1: Story caps an inning at 5 runs too
  var G = { phase: 'intro', inning: 1, half: 0, outs: 0, strikes: 0, pa: 0, halfRuns: 0, missLast: false, recentAt: [], scoreQ: {}, bonusN: 0, hitN: 0, walkoff: false, bases: [null, null, null], q: null, accept: false, busy: false, sel: -1, qT0: 0, voiceDone: false, over: false, t0: Date.now(), recent: [], pitchN: 0, clockT: null, timer: null };
  function bat() { return PL[G.half]; }

  /* ---------- the ballpark (Concept B: Cider Mill Orchard Diamond + Starlight Stadium, 16:9 SVG) ---------- */
  var VB = { x: 40, y: -15, w: 1520, h: 855 };
  var W = 1600, H = 900, HOME = { x: 800, y: 706 }, BASES = [{ x: 1305, y: 562 }, { x: 800, y: 455 }, { x: 295, y: 562 }], MOUND = { x: 800, y: 556 };
  var PATH = [HOME, BASES[0], BASES[1], BASES[2], HOME];
  var FIELDERS = [{ x: 460, y: 392 }, { x: 800, y: 365 }, { x: 1140, y: 392 }];
  function spectatorBlobs() {
    var cast = (B && B.CAST && B.CAST.length) ? B.CAST.map(function (c) { return c.id; }) : ['strawberry', 'blueberry', 'corn', 'carrot', 'grapes', 'mochi', 'apple', 'banana', 'peach', 'watermelon'];
    var activeBlob = P1 && P1.blob ? P1.blob : '';
    var pool = cast.filter(function (id) { return id !== activeBlob; });
    if (pool.length < 10) pool = cast;
    return pool;
  }
  function parkSVG() {
    var s = '<svg id="parkSvg" viewBox="' + VB.x + ' ' + VB.y + ' ' + VB.w + ' ' + VB.h + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>' +
      '<linearGradient id="gSkyDay" x1="0" y1="-400" x2="0" y2="260" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7bc6f7"/><stop offset="1" stop-color="#cbeeff"/></linearGradient>' +
      '<linearGradient id="gSkyStar" x1="0" y1="-400" x2="0" y2="260" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#191642"/><stop offset="1" stop-color="#3c2f73"/></linearGradient>' +
      '<linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4b8" stop-opacity=".68"/><stop offset="1" stop-color="#fff4b8" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="gLoaded" cx="50%" cy="52%" r="48%"><stop offset="0" stop-color="#ffe066" stop-opacity=".42"/><stop offset="65%" stop-color="#ffb830" stop-opacity=".18"/><stop offset="100" stop-color="#ffb830" stop-opacity="0"/></radialGradient></defs>';
    s += '<rect x="-2400" y="-1200" width="6400" height="1600" fill="url(#gSkyDay)"/>';
    s += '<rect class="sky-bleed-star" x="-2400" y="-1200" width="6400" height="1600" fill="url(#gSkyStar)"/>';
    s += '<rect x="-2400" y="680" width="6400" height="1600" fill="#7ab248"/>';
    s += '<image id="bgDay" href="art/stadium-orchard-day.jpg" x="-40" y="-88" width="1680" height="822" preserveAspectRatio="none"/>';
    s += '<image id="bgStarlight" href="art/stadium-orchard-starlight.jpg" x="-40" y="-88" width="1680" height="822" preserveAspectRatio="none"/>';
    s += '<g class="orch-clouds">';
    [[340, 22, .72, 'oc0'], [840, 10, .62, 'oc1'], [1260, 34, .68, 'oc2']].forEach(function (c) {
      s += '<g class="orch-cloud ' + c[3] + '" transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')" opacity=".42"><ellipse cx="0" cy="18" rx="74" ry="20" fill="#fffdf6"/><ellipse cx="-30" cy="6" rx="34" ry="24" fill="#fffdf6"/><ellipse cx="24" cy="0" rx="40" ry="28" fill="#fffdf6"/></g>';
    });
    s += '</g>';
    s += '<g class="sl-stars">';
    [[260, 18, 4, 0], [420, 44, 3, .6], [620, 14, 4.5, 1.1], [760, 38, 3.2, .3], [920, 22, 4, 1.5], [1160, 42, 3.5, .9], [1310, 16, 4.2, 1.9], [520, 62, 2.8, 1.3], [1020, 56, 3, .4]].forEach(function (st) {
      s += '<circle class="sl-star" cx="' + st[0] + '" cy="' + st[1] + '" r="' + st[2] + '" fill="#fff6bf" style="--d:' + st[3] + 's"/>';
    });
    s += '</g>';
    s += '<g class="sl-lights">' +
      '<polygon class="sl-beam b0" points="165,20 265,20 560,540 220,540" fill="url(#gBeam)"/>' +
      '<polygon class="sl-beam b1" points="515,72 595,72 860,520 540,520" fill="url(#gBeam)"/>' +
      '<polygon class="sl-beam b2" points="1010,72 1090,72 1060,520 740,520" fill="url(#gBeam)"/>' +
      '<polygon class="sl-beam b3" points="1335,20 1435,20 1380,540 1040,540" fill="url(#gBeam)"/>' +
      '</g>';
    s += '<g class="bunting-sway b1" opacity=".88"><path d="M585 206 Q790 258 996 206" fill="none" stroke="#fff6d6" stroke-width="2.5" opacity=".75"/>';
    for (var b1 = 0; b1 < 9; b1++) {
      var bx1 = 608 + b1 * 44, by1 = 213 + Math.sin((b1 + .5) / 9 * Math.PI) * 24;
      s += '<polygon points="' + (bx1 - 12) + ',' + by1 + ' ' + (bx1 + 12) + ',' + by1 + ' ' + bx1 + ',' + (by1 + 22) + '" fill="' + ['#ff7899', '#ffd23c', '#74d6a8', '#7ac2ff', '#c5a6ff'][b1 % 5] + '" opacity=".88"/>';
    }
    s += '</g>';
    s += '<g class="bunting-sway b2" opacity=".88"><path d="M996 206 Q1125 244 1255 198" fill="none" stroke="#fff6d6" stroke-width="2.5" opacity=".75"/>';
    for (var b2 = 0; b2 < 6; b2++) {
      var bx2 = 1018 + b2 * 40, by2 = 208 + Math.sin((b2 + .5) / 6 * Math.PI) * 18;
      s += '<polygon points="' + (bx2 - 11) + ',' + by2 + ' ' + (bx2 + 11) + ',' + by2 + ' ' + bx2 + ',' + (by2 + 20) + '" fill="' + ['#ffd23c', '#74d6a8', '#ff7899', '#c5a6ff', '#7ac2ff'][b2 % 5] + '" opacity=".88"/>';
    }
    s += '</g>';
    var seats = [
      [118, 298, 48, 0.0], [174, 308, 50, 0.45], [224, 316, 48, 0.9], [150, 340, 54, 0.25], [352, 344, 48, 0.7],
      [1248, 344, 48, 0.15], [1376, 316, 48, 0.6], [1426, 308, 50, 1.05], [1482, 298, 48, 0.4], [1450, 340, 54, 0.85]
    ];
    var pals = spectatorBlobs();
    s += '<g id="crowd">';
    seats.forEach(function (st, idx) {
      var palId = pals[idx % pals.length];
      var palSvg = B && B.svg ? B.svg({ blob: palId, color: 'classic', outfit: 'none', expr: 'happy' }) : '';
      s += '<g class="fan-pal" style="--d:' + st[3].toFixed(2) + 's"><g transform="translate(' + st[0] + ' ' + st[1] + ')">' +
        '<g transform="translate(' + (-st[2] / 2) + ' ' + (-st[2]) + ')"><svg width="' + st[2] + '" height="' + st[2] + '" viewBox="0 0 120 120" overflow="visible">' + palSvg + '</svg></g></g></g>';
    });
    s += '</g>';
    s += '<ellipse class="loaded-aura" cx="800" cy="566" rx="560" ry="155" fill="url(#gLoaded)"/>';
    BASES.forEach(function (b, k) {
      s += '<g class="base-g b' + k + '" transform="translate(' + b.x + ' ' + b.y + ')">' +
        '<ellipse class="base-ring" cx="0" cy="2" rx="34" ry="16"/>' +
        '<rect class="base" x="-14" y="-10" width="28" height="20" rx="4" fill="#fffdf7" fill-opacity="0" stroke="none"/></g>';
    });
    s += '<g id="dustG"></g><g id="fielders"></g><g id="runners"></g><g id="pitcherG"></g><g id="batterG"></g><g id="swingFx"></g><g id="trailG"></g><g id="ballG"><ellipse id="ballShadow" rx="12" ry="5" fill="#2d2547" opacity="0"/><g id="ball" opacity="0"><g id="ballSpin"><circle r="13" fill="#fff" stroke="#d9d2c4" stroke-width="2"/><path d="M-7 -10 Q-2 0 -7 10 M7 -10 Q2 0 7 10" stroke="#ff5a6e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g></g>';
    return s + '</svg>';
  }
  var NS = 'http://www.w3.org/2000/svg';
  function actor(parent, html, w, opts) { // a blob inside the park SVG, feet at (0,0) of its <g>
    opts = opts || {};
    var g = document.createElementNS(NS, 'g'), inner = document.createElementNS(NS, 'g'); inner.setAttribute('class', 'aw ' + (opts.cls || ''));
    inner.innerHTML = html; var sv = inner.querySelector('svg'), h = w * 128 / 120;
    sv.setAttribute('x', -w / 2); sv.setAttribute('y', -h + w * .1); sv.setAttribute('width', w); sv.setAttribute('height', h);
    // Older Chromium lets the shared .blob 100% rule override nested SVG
    // dimensions, scaling the batter and fielders to the whole park.
    sv.style.width = w + 'px'; sv.style.height = h + 'px';
    g.appendChild(inner); parent.appendChild(g); g._w = w; return g;
  }
  function place(g, x, y, s) { g._x = x; g._y = y; g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (s && s !== 1 ? ' scale(' + s.toFixed(3) + ')' : '')); }
  function blobOf(pl, extra) { var o = { expr: 'happy', outfit: 'helmet', helmet: pl.col.c, helmetDark: pl.col.d }; for (var k in extra || {}) o[k] = extra[k]; return B.forProfile(pl.P, o); }

  var park = $('#park'); park.insertAdjacentHTML('afterbegin', parkSVG());
  var svg = $('#parkSvg'), ball = $('#ball'), ballSpin = $('#ballSpin'), shadow = $('#ballShadow');
  function setExpr(g, expr) {
    if (!g) return;
    var sv = g.querySelector('svg.blob'); if (!sv) return;
    var cls = (sv.getAttribute('class') || '').replace(/\bx-[a-z]+\b/g, '').trim();
    sv.setAttribute('class', cls + ' x-' + (expr || 'happy'));
  }
  function syncBaseGlow() {
    var count = 0;
    for (var k = 0; k < 3; k++) {
      var on = !!(G && G.bases && G.bases[k]);
      if (on) count++;
      var bg = svg.querySelector('.base-g.b' + k);
      if (bg) { bg.classList.toggle('occupied', on); bg.classList.toggle('lit', on); }
    }
    var loaded = count === 3;
    park.classList.toggle('bases-loaded', loaded);
    var bbEl = $('#basesBadge');
    if (bbEl) bbEl.hidden = !loaded;
  }
  function pulseBase(idx) {
    if (idx < 0 || idx > 2) return;
    var bg = svg.querySelector('.base-g.b' + idx);
    if (!bg) return;
    bg.classList.remove('tag'); void bg.getBoundingClientRect(); bg.classList.add('tag');
    setTimeout(function () { bg.classList.remove('tag'); }, 520 / SPEED);
  }
  function dustAt(x, y, n, col) {
    var dg = $('#dustG'); if (!dg) return;
    for (var i = 0; i < (n || 3); i++) {
      var c = document.createElementNS(NS, 'circle');
      var ox = (Math.random() - .5) * 28, oy = (Math.random() - .5) * 10, r = 6 + Math.random() * 7;
      c.setAttribute('cx', (x + ox).toFixed(1)); c.setAttribute('cy', (y + oy).toFixed(1));
      c.setAttribute('r', r.toFixed(1)); c.setAttribute('fill', col || '#f7e5c6');
      c.setAttribute('class', 'dust'); dg.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 560 / SPEED); })(c);
    }
  }
  function swingFx(hit, kind) {
    var fx = $('#swingFx'); if (!fx) return;
    var arc = document.createElementNS(NS, 'path');
    arc.setAttribute('d', hit ? 'M 688 618 Q 790 618 854 676' : 'M 696 632 Q 782 642 838 692');
    arc.setAttribute('fill', 'none');
    arc.setAttribute('stroke', kind === 'hr' ? '#ffd23c' : kind === 'tr' ? '#ff9f6b' : kind === 'db' ? '#8ec9ff' : '#ffffff');
    arc.setAttribute('stroke-width', kind === 'hr' ? '14' : hit ? '10' : '7');
    arc.setAttribute('stroke-linecap', 'round');
    arc.setAttribute('class', 'swing-arc');
    fx.appendChild(arc);
    setTimeout(function () { arc.remove(); }, 340 / SPEED);
    if (!hit) return;
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', 'translate(790 660)');
    g.setAttribute('class', 'hit-burst ' + (kind || 'sg'));
    var col = kind === 'hr' ? '#ffd23c' : kind === 'tr' ? '#ff9f6b' : kind === 'db' ? '#8ec9ff' : '#8fe3c0';
    var rays = kind === 'hr' ? 10 : kind === 'tr' ? 8 : 6;
    var rad = kind === 'hr' ? 54 : kind === 'tr' ? 42 : kind === 'db' ? 36 : 28;
    var inner = '<circle r="' + (rad * .45).toFixed(0) + '" fill="#fff" opacity=".95"/><circle r="' + (rad * .75).toFixed(0) + '" fill="none" stroke="' + col + '" stroke-width="5"/>';
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2;
      var x1 = Math.cos(a) * (rad * .45), y1 = Math.sin(a) * (rad * .45), x2 = Math.cos(a) * rad, y2 = Math.sin(a) * rad;
      inner += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="' + (kind === 'hr' ? 6 : 4.5) + '" stroke-linecap="round"/>';
    }
    g.innerHTML = inner; fx.appendChild(g);
    setTimeout(function () { g.remove(); }, 460 / SPEED);
  }
  var rival = P1.blob === 'corn' || (P2 && P2.blob === 'corn') ? 'carrot' : 'corn';
  var pitcher = null;
  function pitcherHtml() {
    if (TWO) {
      var other = PL[1 - (G.half || 0)];
      return blobOf(other, { expr: 'happy', outfit: 'cap' });
    }
    return B.svg({ blob: rival, color: 'grape', outfit: 'cap', expr: 'happy' });
  }
  function setPitcher() {
    if (pitcher) pitcher.remove();
    pitcher = actor($('#pitcherG'), pitcherHtml(), 118, { cls: 'pitcher' });
    place(pitcher, MOUND.x, MOUND.y - 4);
  }
  setPitcher();
  var fielders = FIELDERS.map(function (f, k) { var g = actor($('#fielders'), B.svg({ blob: ['blueberry', 'apple', 'corn'][k], color: 'grape', outfit: 'cap', expr: 'happy' }), 70, { cls: 'fielder' }); place(g, f.x, f.y); return g; });
  var batter = null, batEl = null;
  var STADIUM_MODE = 'day';
  function isStarlightMode() { return STADIUM_MODE === 'starlight'; }
  function setStadiumMode(mode) {
    STADIUM_MODE = mode === 'starlight' ? 'starlight' : 'day';
    var on = STADIUM_MODE === 'starlight';
    park.classList.toggle('starlight', on);
    if (document.body) document.body.classList.toggle('bb-starlight', on);
    var sb = $('#stadiumBtn');
    if (sb) {
      sb.classList.toggle('is-starlight', on);
      sb.setAttribute('aria-pressed', on ? 'true' : 'false');
      sb.setAttribute('aria-label', on ? 'Switch to Daytime Orchard Diamond (N)' : 'Switch to Starlight Stadium (N)');
    }
  }
  function initStadiumMode() {
    var starParam = /[?&]starlight=(?:slugger|1|true)\b/i.test(location.search || '');
    var starBody = !!(document.body && document.body.classList.contains('st-starlight-round'));
    setStadiumMode((starParam || starBody) ? 'starlight' : 'day');
  }
  initStadiumMode();

  var _cineSkip = null;
  function skipCinematic() {
    if (_cineSkip) { var fn = _cineSkip; _cineSkip = null; fn(); return true; }
    return false;
  }
  function showCinematic(opts) {
    opts = opts || {};
    var el = $('#cinematic');
    if (!el || isReducedMotion() || /[?&]nointro=1(?:&|$)/.test(location.search || '')) return Promise.resolve();
    skipCinematic();
    el.className = 'bb-cinematic' + (isStarlightMode() ? ' starlight-cine' : '');
    el.innerHTML = '<div class="cine-av">' + (opts.art || '') + '</div>' +
      '<div class="cine-txt"><span class="cine-kicker">' + A.esc(opts.kicker || '') + '</span>' +
      '<span class="cine-title">' + A.esc(opts.title || '') + '</span>' +
      '<span class="cine-skip">Tap or press Space to skip</span></div>';
    el.hidden = false;
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        _cineSkip = null;
        el.hidden = true;
        el.innerHTML = '';
        el.removeEventListener('click', finish);
        resolve();
      }
      _cineSkip = finish;
      el.addEventListener('click', finish);
      fxTimer(finish, (opts.ms || 1550) / SPEED);
    });
  }

  function chaseFielder(idx, to) {
    var f = fielders[idx], base = FIELDERS[idx];
    if (!f || !base) return Promise.resolve();
    var tx = lerp(base.x, Math.max(240, Math.min(1360, to.x)), 0.58);
    var ty = lerp(base.y, Math.max(335, Math.min(480, to.y)), 0.58);
    return tween(420, function (t) {
      place(f, lerp(base.x, tx, t), lerp(base.y, ty, t) - Math.abs(Math.sin(t * Math.PI * 2)) * 10);
    }, eout).then(function () {
      B.anim(f.firstChild, 'hop', 420);
      return wait(220);
    }).then(function () {
      return tween(460, function (t) { place(f, lerp(tx, base.x, t), lerp(ty, base.y, t)); }, eio);
    });
  }

  function newBatter(walkIn) {
    if (batter) batter.remove();
    var pl = bat();
    batter = actor($('#batterG'), blobOf(pl, { expr: 'bat' }), 180, { cls: 'batter locked-in' });
    batEl = document.createElementNS(NS, 'g'); batEl.setAttribute('class', 'bat'); batEl.style.display = 'none';
    batEl.innerHTML = '<path d="M-6 -4 L10 -5 L112 -11 Q124 -10 124 0 Q124 10 112 11 L10 5 L-6 4 Z" fill="#e0a868" stroke="#a8743a" stroke-width="2.5"/><rect x="-10" y="-6" width="20" height="12" rx="4" fill="#4a3b6b"/><path d="M30 -5 L100 -9" stroke="#fff" stroke-width="2" opacity=".5"/>';
    batter.appendChild(batEl); setBat(-118);
    if (walkIn) { place(batter, 560, 760); return tween(520, function (t) { place(batter, lerp(560, 712, t), 760 - 40 * t - Math.abs(Math.sin(t * Math.PI * 3)) * 12); }); }
    place(batter, 712, 720); return Promise.resolve();
  }
  function setBat(a) { batEl._a = a; batEl.setAttribute('transform', 'translate(50 -66) rotate(' + a.toFixed(1) + ')'); }
  function swing(hit, kind) {
    FX.whoosh();
    if (batter && batter.firstChild) {
      batter.firstChild.classList.remove('locked-in');
      B.anim(batter.firstChild, kind === 'hr' ? 'bat-flip' : 'swing', kind === 'hr' ? 850 : 420);
    }
    swingFx(hit, kind);
    return tween(170, function (t) { setBat(lerp(-118, hit ? 8 : 40, t)); }, eout).then(function () { return wait(hit ? 120 : 260); })
      .then(function () { return tween(260, function (t) { setBat(lerp(hit ? 8 : 40, 70, t)); }); });
  }
  function ballAt(x, y, s, op, rot) {
    ball.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (s || 1).toFixed(3) + ')');
    ball.setAttribute('opacity', op == null ? 1 : op);
    if (ballSpin && rot != null) ballSpin.setAttribute('transform', 'rotate(' + rot.toFixed(0) + ')');
  }
  function shadowAt(x, y, op, s) { shadow.setAttribute('cx', x); shadow.setAttribute('cy', y); shadow.setAttribute('opacity', op); shadow.setAttribute('rx', 12 * (s || 1)); shadow.setAttribute('ry', 5 * (s || 1)); }
  function throwPitch() {
    setExpr(pitcher, 'happy');
    B.anim(pitcher.firstChild, 'windup', 560); FX.pitch();
    return wait(320).then(function () {
      var a = { x: 818, y: 494 }, b = { x: 790, y: 666 };
      return tween(350, function (t) {
        ballAt(lerp(a.x, b.x, t), lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 28, lerp(.55, 1.16, t), 1, t * 540);
        shadowAt(lerp(a.x, b.x, t), lerp(560, 706, t), .2 * t, lerp(.6, 1.05, t));
      });
    });
  }
  var TRAIL = { sg: '#8fe3c0', db: '#9fd2ff', tr: '#ffb08a', hr: '#ffd23c' };
  function fly(to, peak, ms, endScale, keep, kind, opt) {
    opt = opt || {};
    var a = { x: 790, y: 660 }, lastT = -1, tg = $('#trailG'), hops = opt.hops || 0, bounce = opt.bounce || 0;
    return tween(ms, function (t) {
      var x = lerp(a.x, to.x, t), gy = lerp(706, to.y, t), arcH;
      if (hops > 0) {
        arcH = Math.abs(Math.sin(t * Math.PI * hops)) * peak * (1 - t * .55);
      } else {
        arcH = Math.sin(t * Math.PI) * peak;
      }
      var y = gy - arcH - (1 - t) * 46, s = lerp(1.12, endScale, t);
      var shOp = kind === 'hr' && t > .65 ? .22 * Math.max(0, 1 - (t - .65) / .35) : .24 * (1 - t * .45);
      ballAt(x, y, s, 1, t * (kind === 'hr' ? 1100 : 760));
      shadowAt(x, gy, shOp, lerp(1, endScale, t) * Math.max(.55, 1 - arcH / 700));
      if (kind && tg && t - lastT > (kind === 'hr' ? .032 : .045) && t < .97) {
        lastT = t; var c = document.createElementNS(NS, 'circle'), rr = (kind === 'hr' ? 12 : kind === 'tr' ? 9.5 : 7.5) * s;
        c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', rr.toFixed(1));
        c.setAttribute('fill', TRAIL[kind]); c.setAttribute('class', 'trail'); tg.appendChild(c);
        setTimeout(function () { c.remove(); }, 900 / SPEED);
      }
    }).then(function () {
      if (bounce > 0 && kind !== 'hr') {
        dustAt(to.x, to.y, 4, '#d9f2cc');
        var bx = to.x + (to.x < 800 ? -42 : 42), by = Math.max(362, to.y - 18);
        return tween(280, function (t) {
          var x = lerp(to.x, bx, t), gy = lerp(to.y, by, t), y = gy - Math.sin(t * Math.PI) * bounce;
          ballAt(x, y, endScale * .92, 1, 760 + t * 260);
          shadowAt(x, gy, .16 * (1 - t * .5), endScale * .85);
        });
      }
    }).then(function () { if (!keep) { ball.setAttribute('opacity', 0); shadow.setAttribute('opacity', 0); } });
  }
  function hideBall() { ball.setAttribute('opacity', 0); shadow.setAttribute('opacity', 0); }

  /* ---------- runners ---------- */
  function runnerEl(pl) { var g = actor($('#runners'), blobOf(pl), 96, { cls: 'runner' }); return g; }
  function posOnPath(p) { // p in bases: 0 = home, 1 = first … 4 = home again
    var i = Math.min(3, Math.floor(p)), f = p - i, a = PATH[i], b = PATH[i + 1];
    return { x: lerp(a.x, b.x, f) + 28, y: lerp(a.y, b.y, f) + 6 };
  }
  function runTo(r, from, to, msPerBase, isHr) {
    var n = to - from; if (n <= 0) return Promise.resolve();
    var lastBase = Math.floor(from), lastDust = 0;
    if (isHr) setExpr(r, 'cheer');
    return tween(msPerBase * n, function (t) {
      var p = from + n * t, q = posOnPath(p);
      place(r, q.x, q.y - Math.abs(Math.sin(p * Math.PI * 2.5)) * (isHr ? 18 : 14));
      var curB = Math.floor(p);
      if (curB > lastBase && curB >= 1 && curB <= 3) { lastBase = curB; pulseBase(curB - 1); dustAt(BASES[curB - 1].x, BASES[curB - 1].y + 6, 3); }
      if (t - lastDust > .16) { lastDust = t; dustAt(q.x - 16, q.y + 4, 1, isHr ? '#ffe98a' : '#f7e5c6'); }
      if (Math.random() < .05) FX.step();
    }, eio);
  }
  function scoreRun(pl, r) {
    pl.runsBy[G.inning - 1] = (pl.runsBy[G.inning - 1] || 0) + 1; renderBoard();
    SFX.star(); popText('+1 RBI!', HOME.x, HOME.y - 134, 'run rbi');
    setExpr(r, 'cheer'); B.anim(r.firstChild, 'jump', 600); dustAt(HOME.x, HOME.y + 8, 4, '#ffe98a');
    return wait(400).then(function () { return tween(320, function (t) { r.setAttribute('opacity', 1 - t); }); }).then(function () { r.remove(); });
  }
  // advance runners with the rules (R.advance: extra bases now and then, walks force runners). Returns { runs, done }.
  function advance(n, msPerBase, opt) {
    var pl = bat(), moves = [], plan = R.advance(G.bases, n, G.rnd || Math.random, opt), br = null, isHr = !!(opt && opt.hr);
    if (plan.moves.some(function (m) { return m.r === 'B'; })) { br = runnerEl(pl); br.__who = pl.P && pl.P.blob; var p0 = posOnPath(0); place(br, p0.x - 60, p0.y + 14); batter.setAttribute('opacity', 0); }
    plan.moves.forEach(function (m) {
      var r = m.r === 'B' ? br : m.r;
      if (m.to >= 4) moves.push(runTo(r, m.from, 4, msPerBase, isHr).then(scoreRun.bind(null, pl, r)));
      else moves.push(runTo(r, m.from, m.to, msPerBase, isHr).then(function () { pulseBase(m.to - 1); setExpr(r, 'happy'); }));
    });
    G.bases = plan.bases.map(function (r) { return r === 'B' ? br : r || null; });
    G.halfRuns += plan.runs;
    var done = Promise.all(moves).then(function () { syncBaseGlow(); });
    syncBaseGlow();
    return { runs: plan.runs, done: done, plan: plan };
  }
  function clearBases() { G.bases.forEach(function (r) { if (r) { tween(300, function (t) { r.setAttribute('opacity', 1 - t); }).then(function () { r.remove(); }); } }); G.bases = [null, null, null]; syncBaseGlow(); }

  /* ---------- effects: banner, pop text, fireworks, crowd ---------- */
  function banner(text, cls, ms) {
    var b = $('#banner'); b.className = 'on ' + (cls || ''); b.innerHTML = '<span>' + text + '</span>';
    clearTimeout(b._t); b._t = setTimeout(function () { b.className = ''; }, (ms || 1300) / SPEED);
  }
  function pct(x, y) { return 'left:' + ((x - VB.x) / VB.w * 100).toFixed(2) + '%;top:' + ((y - VB.y) / VB.h * 100).toFixed(2) + '%'; }
  function popText(t, x, y, cls) { var e = A.el('<span class="pop ' + (cls || '') + '" style="' + pct(x, y) + '">' + A.esc(t) + '</span>'); $('#fx').appendChild(e); setTimeout(function () { e.remove(); }, 1400); }
  function fireworks(n) {
    if (isReducedMotion()) return;
    var count = Math.min(12, Math.max(1, n || 4));
    for (var k = 0; k < count; k++) (function (k) {
      fxTimer(function () {
        var fxEl = $('#fx'); if (!fxEl) return;
        var x = 220 + Math.random() * 1160, y = 36 + Math.random() * 170;
        var palette = isStarlightMode() ? ['#ffe359', '#ff7fb0', '#7af2c2', '#82c8ff', '#d0a8ff', '#ff9f4a'] : ['#ffd23c', '#ff8fb1', '#8fe3c0', '#9fd2ff', '#c9b2ff', '#ff9f4a'];
        var col = palette[k % palette.length], box = A.el('<div class="fw" style="' + pct(x, y) + '"></div>');
        var sparks = isStarlightMode() ? 20 : 16;
        for (var i = 0; i < sparks; i++) { var a = i / sparks * Math.PI * 2, d = 52 + Math.random() * 62; box.insertAdjacentHTML('beforeend', '<i style="--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d).toFixed(0) + 'px;background:' + col + '"></i>'); }
        fxEl.appendChild(box); FX.boom(); fxTimer(function () { box.remove(); }, 1450);
      }, k * 320 / SPEED);
    })(k);
  }
  function crowd(on, big) { var c = $('#crowd'); c.classList.toggle('cheer', on); if (on) { FX.cheer(big); clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove('cheer'); }, (big ? 3200 : 1800) / SPEED); } }

  /* ---------- scoreboard ---------- */
  function renderBoard() {
    var h = '<div class="sbt">' + A.TITLES.baseball.toUpperCase() + '</div><table><tr><th></th>';
    for (var i = 1; i <= INNINGS; i++) h += '<th class="' + (i === G.inning ? 'cur' : '') + '">' + i + '</th>';
    h += '<th class="tot">R</th><th>H</th></tr>';
    var rows = (RIVALON ? [RIV] : []).concat(PL);
    rows.forEach(function (pl) {
      var tot = totalRuns(pl), up = !G.over && (pl === RIV ? G.top : !G.top && pl === bat());
      h += '<tr class="' + (up ? 'up' : '') + (pl === RIV ? ' riv' : '') + '"><td class="nm"><i style="background:' + pl.col.c + '"></i>' + (pl === RIV ? pl.icon + ' ' : '') + A.esc(pl.name) + '</td>';
      for (var j = 0; j < INNINGS; j++) h += '<td>' + (pl.runsBy[j] != null ? pl.runsBy[j] : '') + '</td>';
      h += '<td class="tot">' + tot + '</td><td>' + pl.hits + '</td></tr>';
    });
    var mo = maxOuts(), mc = mercy();
    h += '</table>' + (STORYB ? '<div class="sgoal">' + IC('🎯') + ' ' + A.esc(SC.goalText) + ': <b>' + Math.min(totalRuns(PL[0]), SC.goal) + '</b>/' + SC.goal + '</div>' : '') + '<div class="sbf"><span class="lt">OUT ' + Array.apply(null, Array(mo)).map(function (_, i) { return '<i class="' + (i < G.outs ? 'on o' : '') + '"></i>'; }).join('') + '</span>' +
      (mc < 99 ? '<span class="mercy" title="An inning ends at ' + mc + ' runs">max ' + mc + ' runs</span>' : '') + '</div>';
    $('#sboard').innerHTML = h;
  }
  function totalRuns(pl) { return pl.runsBy.reduce(function (a, b) { return a + (b || 0); }, 0); }
  function renderTurn() {
    var pl = bat();
    $('#turn').innerHTML = '<span class="tav">' + blobOf(pl) + '</span><span class="tn" style="color:' + pl.col.d + '">' + A.esc(pl.name) + '<small>at bat</small></span>';
    $('#turn').style.setProperty('--pc', pl.col.c); document.body.style.setProperty('--pc', pl.col.c); document.body.style.setProperty('--pcs', pl.col.soft);
  }
  $('#starCount').textContent = P1.stars;

  /* ---------- the pitch: question + answer cards ---------- */
  function wordFact(q) { return !!(q && q.fact && q.fact.length && (q.listen || q.cloze || q.pic || q.fact[0] === "sw_that_says" || q.fact[0] === "w_thats")); }
  function newQuestion() {
    // her coached level; now and then (never right after a miss) a STRETCH pitch. Stretch odds follow her recent at-level
    // answers (R.stretchRate: more when cruising, fewer when it's hard). A stretch is the coach's idea of "tricky": the
    // hardest of several at-level facts by the coach's expected success (e.g. 7 + 5 over 10 + 4), or 1 time in 3 an item
    // from the next level / skill (Q.step +1). Without a coach model it falls back to the old bigger-numbers step.
    var pl = bat(), r = pl.round, q, n = nChoices(pl.P);
    // v2p2b: after a miss on a step, the same pitch comes back once with its picture hint (strategy first), choices reshuffled
    if (G.retry && G.retry.who === pl) { q = G.retry.q; var hl = G.retry.lvl; G.retry = null; var right = q.choices[q.answer];
      var keepOrder = true;   // lc1115b: never reshuffle on a retry so a remembered tile stays put
      if (!keepOrder) { q.choices = A.shuffle ? A.shuffle(q.choices.slice()) : q.choices.slice().sort(function () { return Math.random() - .5; }); q.answer = q.choices.indexOf(right); }
      q.retry = true; q.hard = false; q.hintHtml = hl >= 2 ? q.hint2 || q.hint : q.hint; q.stretch = false; return q; }
    var stretch = !G.missLast && (G.forceStretch != null ? !!G.forceStretch : Math.random() < R.stretchRate(G.recentAt.slice(-6)));
    if (r.review) { var cs = C.current(pl.P, (r.skill && r.skill.subject) || 'math'); if (cs) r = { skill: cs, level: C.state(pl.P, cs.id).level, review: false }; }
    var coach = A.Coach && A.Coach.pickItem && !pl.P.guest, st;
    if (stretch && coach && G.forceStretch == null && Math.random() < 1 / 3) { st = Q.step(pl.P, r, 1); if (st.offset !== 1 || st.hard) st = Q.step(pl.P, r, .5); }
    else st = Q.step(pl.P, r, stretch && !coach ? .5 : 0);
    if (st.choices) n = st.choices;   // ladder1121: a 2-choice guided item after 3 misses in a row
    // Prefer an unseen pitch. For a small bank keep the least recently
    // played candidate instead of accepting a random repeat after retries.
    const E=A.PracticeEvidence;
    // Only replace a normal, independent word-problem pitch. Preserve the
    // child's level, number of options, stretch, review and guided rounds.
    const focus=st.skill.id==='wordprob' && !stretch && !G.missLast &&
      !pl.round.review && !pl.round.hint && !pl.round.guided && !pl.round.tierHint &&
      !st.hard && !st.tier && !st.review && !st.hint && !st.guided && !st.tierHint &&
      E?.comparisonReview(pl.P,'baseball');
    const pool = new Map();
    const wanted = !focus && !st.hard && !st.tier && coach ? (stretch ? 9 : 5) : 1;
    for (let draw=0; draw<wanted+8 && pool.size<wanted; draw++) {
      const makePitch=()=>Q.make(st.skill,st.level,{choices:n,hard:st.hard,tier:st.tier || 0,comparison:focus});
      const candidate=focus ? E.freshComparison(pl.P,focus,makePitch,q=>q.comparisonStory) : makePitch();
      const key = itemKey(candidate);
      if (!G.recent.includes(key)) pool.set(key,candidate);
      else if (!q || G.recent.indexOf(key) < G.recent.indexOf(itemKey(q))) q = candidate;
    }
    let cands = Array.from(pool.values());
    if(cands.length>1 && !stretch && !G.missLast && !st.review && !st.hint && !st.guided && !st.tierHint){
      const plan=E?.planner(pl.P,'baseball',C.subjectOf(st.skill));
      if(plan)cands=plan.best(cands,E.question);
    }
    if (cands.length) q = cands[0];
    if (cands.length > 1) {
      if (stretch && st.offset === 0) {   // the hardest fact by the coach's model
        var best = null; cands.forEach(function (c) { var pr = A.Coach.prob(pl.P, st.skill.id, itemKey(c), factPrior(itemKey(c))); if (pr != null && (!best || pr < best.p)) best = { q: c, p: pr }; });
        if (best) { q = best.q; q.coachP = best.p; } q.hard = true;
      } else {
        var pick = A.Coach.pickItem(pl.P, st.skill.id, cands.map(function (c) { return { key: itemKey(c), q: c }; }), G.missLast ? { easeOff: true } : undefined);   // after a miss the coach eases off
        q = pick.q; if (pick.p != null) q.coachP = pick.p;
        if (stretch) q.hard = true;
      }
    }
    q.atLevel = st.atLevel; q.offset = stretch ? Math.max(st.offset, .5) : st.offset; q.stretch = stretch;
    // ladder1121: after 2 misses in a row the next question comes with its picture hint up front; a guided item too
    if ((st.hint || st.guided || st.tierHint) && !q.retry) { if (!q.hint) bbHint(q); if (!q.hint) { try { var gr = C.byId[q.skill].gen(q.level); q.hint = gr.stepHint ? gr.stepHint(null, 1) : gr.hint || null; } catch (e) {} }
      if (st.hint || st.guided) q.ladderHint = !!q.hint; else q.tierShow = !!q.hint; }   // tierShow: the easiest tier of a new skill shows its hint up front (part of the item, rated as such)
    if (st.guided) q.guided = true;
    if (st.ladder && st.ladder.review) q.review = true;
    const key = itemKey(q);
    G.recent = G.recent.filter(k=>k!==key);
    G.recent.push(key);
    if (G.recent.length > 6) G.recent.shift();
    return q;
  }
  // a difficulty guess for a fact the coach hasn't seen yet (0 = average; bigger = harder): crossing ten / borrowing and
  // bigger small-numbers are harder, doubles and +0/+1 are easier. Only used to rank stretch candidates.
  function factPrior(key) {
    var m = String(key).match(/^(\d+) ([+−]) (\d+)$/); if (!m) return 0;
    var a = +m[1], b = +m[3], lo = Math.min(a, b);
    if (m[2] === '+') return (a + b > 10 && a < 10 && b < 10 ? .8 : 0) + lo * .08 - (a === b ? .3 : 0) - (lo <= 1 ? .5 : 0);
    return (a > 10 && b > a - 10 && b < 10 ? .8 : 0) + Math.min(b, a - b) * .07 - (b <= 1 ? .5 : 0) - (b === a - b ? .2 : 0);
  }
  // the coach's item id for a pitch: the fact / word (e.g. "3 + 4"), like Picnic Munch's cells
  function itemKey(q) { return Q.practiceKey(q); }
  // hint for a step pitch whose generator has none (the old two-level skills): the strategy picture for its fact
  function bbHint(q) {
    var f = A.Steps && A.Steps.parseFact && A.Steps.parseFact(itemKey(q));
    if (f && A.Steps.factHint) { q.hint = A.Steps.factHint(f, 1, q.skill); q.hint2 = A.Steps.factHint(f, 2, q.skill); return; }
    var blob = String(q.pic || '') + ' ' + String(q.text || '');
    if (/cv-set|cv-frame|cv-dice|st-pic|st-objs|sbpic|rdot|How many/.test(blob)) {
      q.hint = q.hint2 = 'Count the dots.';
    }
  }
  function choiceLabel(c) {
    if (c == null) return '';
    if (typeof c === 'string' || typeof c === 'number') return String(c);
    return String(c.label == null ? '' : c.label);
  }
  function isPhraseChoice(c) {
    if (!c) return false;
    if (c.long || c.html) return true;
    var s = choiceLabel(c).replace(/<[^>]*>/g, '')
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')
      .replace(/[\u2600-\u27BF]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    // Short answers like "Home" or "Home" are not phrases — they stay in a compact grid.
    return s.length > 8 || /\s/.test(s);
  }
  function fitCard(b) {
    var cv = b.querySelector('.cv'); if (!cv || !b.classList.contains('phrase')) return;
    b.style.fontSize = '30px';
    var lo = 22, hi = 30, best = lo, padY = 28, padX = 20;
    for (var px = hi; px >= lo; px--) {
      b.style.fontSize = px + 'px';
      // allow wrapping; require the label to fit inside the card box
      if (cv.scrollHeight <= b.clientHeight - padY && cv.scrollWidth <= b.clientWidth - padX) { best = px; break; }
    }
    b.style.fontSize = best + 'px';
  }
  function fitLabel(b) {
    var cv = b.querySelector('.cv'); if (!cv) return;
    var start = parseFloat(window.getComputedStyle(b).fontSize) || 22;
    var lo = 14, px, best = lo;
    for (px = Math.max(lo, Math.round(start)); px >= lo; px--) {
      b.style.fontSize = px + 'px';
      if (cv.scrollWidth <= cv.clientWidth + 1 && cv.scrollHeight <= b.clientHeight + 1) { best = px; break; }
    }
    b.style.fontSize = best + 'px';
  }
  /* fit-audit: picture answers (dot frames, dice, food groups) must sit fully inside their card.
     The card is a grid whose column grew to the picture's natural width, so the picture spilled past the card edge.
     Size each picture to the card's own content box, lay frames out horizontally, and show the numeral beside a
     count picture so the answer can be read at a glance. Compare answers keep their pictures (the count is the task). */
  function fitPictureChoices() {
    var list = A.$$('#cards .bcard');
    list.forEach(function (b) {
      var cv = b.querySelector('.cv'), set = cv && cv.querySelector('.cv-set');
      if (!set) return;
      b.classList.add('picchoice');
      var q = G.q || {}, idx = +b.dataset.i, c = (q.choices || [])[idx] || {};
      var label = String(c.label == null ? '' : c.label).trim();
      if (/^\d+$/.test(label) && !cv.querySelector('.bb-ansnum')) {
        var num = document.createElement('b'); num.className = 'bb-ansnum'; num.textContent = label; num.setAttribute('aria-hidden', 'true');
        cv.insertBefore(num, cv.firstChild);
      }
    });
    list.forEach(function (b) {
      if (!b.classList.contains('picchoice')) return;
      var cv = b.querySelector('.cv'), set = cv.querySelector('.cv-set');
      var cs = window.getComputedStyle(b);
      var W = b.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      var H = b.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
      var num = cv.querySelector('.bb-ansnum');
      if (num) { var stacked = W < 150; cv.classList.toggle('bb-stack', stacked); W -= stacked ? 0 : num.offsetWidth + 8; if (stacked) H -= num.offsetHeight + 2; }
      W = Math.max(20, W - 4); H = Math.max(20, H - 4);
      var dice = !!set.querySelector('.cv-dice'), five = !!set.querySelector('.cv-five') && !set.querySelector('.cv-frame:not(.cv-five)');
      var F = set.querySelectorAll('.cv-frame').length || 1;
      set.classList.add('cv-tile'); set.classList.remove('cv-tall'); set.classList.add('cv-wide');
      // horizontal layouts: five-frame 5x1, ten-frame 5x2, dice 3x3; frames side by side
      var cols = dice ? 3 : 5, rows = dice ? 3 : (five ? 1 : 2);
      var gap = 0.35, pad = 0.25, border = 4, setGap = 0.5;
      var kw = F * (cols + (cols - 1) * gap + 2 * pad) + (F - 1) * setGap, kh = rows + (rows - 1) * gap + 2 * pad;
      var d = Math.min((W - F * border) / kw, (H - border) / kh, 34);
      d = Math.max(5, Math.floor(d * 10) / 10);
      set.style.setProperty('--cv-d', d + 'px');
      set.style.flexWrap = 'nowrap'; set.style.maxWidth = '100%';
      var guard = 0;
      while (guard++ < 20 && d > 5 && (set.offsetWidth > W + 1 || set.offsetHeight > H + 1 || set.scrollWidth > set.offsetWidth + 1)) {
        d = Math.max(5, Math.floor(d * 9) / 10); set.style.setProperty('--cv-d', d + 'px');
      }
    });
  }
  /* fit-audit: base-ten block pictures (tens rods, ones cubes, hundreds flats) in the question card.
     Redraw the picture as tidy place-value groups (hundreds, then tens, then ones). Every hundred is the same
     SVG 10x10 flat, so no flat loses its grid lines, and each group carries a small label so it reads at a glance.
     Landscape: the picture hangs from the question card's bottom-right corner, on the right side of the field,
     clear of the middle "Inning" banner, the batter and the speech bubble. Portrait (tablets): it sits inside the
     question card under the text, sized so it does not swallow the card. */
  function flatSvg() {
    var g = '';
    for (var i = 1; i < 10; i++) g += '<path d="M' + (i * 10) + ' 0V100M0 ' + (i * 10) + 'H100"/>';
    return '<svg class="pv-flat bb-flat" viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98" rx="3" fill="#98d7b0" stroke="#2f6b4e" stroke-width="2"/><g stroke="#3f7f60" stroke-width="1.6">' + g + '</g></svg>';
  }
  function rodSvg() {
    var g = '';
    for (var i = 1; i < 10; i++) g += '<path d="M0 ' + (i * 10) + 'H100"/>';
    return '<svg class="pv-rod bb-rod" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true"><rect x="6" y="6" width="88" height="988" rx="30" fill="#5aa8ff" stroke="#2f6fb5" stroke-width="12"/><g stroke="#2f6fb5" stroke-width="14">' + g + '</g></svg>';
  }
  function buildGroups(pic) {
    if (pic.querySelector('.bb-pvgroups')) return;
    var src = pic.querySelector('.pv-pic');
    if (!src) return;
    var h = src.querySelectorAll('.pv-flat').length, t = src.querySelectorAll('.pv-rod').length, o = src.querySelectorAll('.pv-one').length;
    var three = !!src.querySelector('.pv-flat') || src.classList.contains('pv3');
    function group(kind, n, label, piece) {
      var inner = '';
      for (var i = 0; i < n; i++) inner += piece();
      return '<span class="bb-pvg bb-pvg-' + kind + '" data-n="' + n + '"><span class="bb-pvitems bb-pvitems-' + kind + '">' + inner + '</span><span class="bb-pvlab">' + label + '</span></span>';
    }
    var html = '<span class="pv-pic bb-pvgroups' + (three ? ' pv3' : '') + '">';
    if (three) html += group('h', h, h + (h === 1 ? ' hundred' : ' hundreds'), flatSvg);
    html += group('t', t, t + (t === 1 ? ' ten' : ' tens'), rodSvg);
    html += group('o', o, o + (o === 1 ? ' one' : ' ones'), function () { return '<i class="pv-one bb-one"></i>'; });
    html += '</span>';
    pic.innerHTML = html;
  }
  function fitBlocks() {
    var sign = document.getElementById('sign'), pic = document.getElementById('qPic');
    if (!sign || !pic) return;
    var has = pic.classList.contains('on') && !!pic.querySelector('.pv-pic');
    sign.classList.toggle('bb-pv', has);
    pic.style.zoom = ''; pic.style.left = ''; pic.style.top = ''; pic.style.right = ''; pic.style.transform = '';
    pic.classList.remove('bb-pv-nowrap');
    if (!has) return;
    buildGroups(pic);
    var cards = document.getElementById('cards');
    var sr = sign.getBoundingClientRect();
    var scale = sr.width / (sign.offsetWidth || 1) || 1;
    var land = wideOn();
    var limitB = cards ? cards.getBoundingClientRect().top - 10 * scale : sr.bottom;
    var top = sr.bottom + 8 * scale;
    if (land) {
      var hint = sign.querySelector('.bb-hint'), tag = document.getElementById('swingTag');
      [tag, hint].forEach(function (t) {
        if (!t || t.hidden || !t.offsetHeight || getComputedStyle(t).display === 'none') return;
        var tr = t.getBoundingClientRect();
        if (tr.height > 2 && tr.bottom + 6 * scale > top) top = tr.bottom + 6 * scale;
      });
      pic.style.left = 'auto';
      pic.style.right = '0px';
      pic.style.transform = 'none';
      pic.style.top = ((top - sr.top) / scale) + 'px';
      pic.style.zoom = '';
      fitBlockLabels(pic, scale, true);
      // a tag ("Tricky pitch!", hit / home-run tags) can appear under the bar after the fit: keep the block card below it
      // when the two would overlap sideways.
      var pr0 = pic.getBoundingClientRect();
      [tag, hint].forEach(function (t) {
        if (!t || t.hidden || !t.offsetHeight || getComputedStyle(t).display === 'none') return;
        var tr = t.getBoundingClientRect();
        if (tr.height < 3 || tr.right < pr0.left - 4 || tr.left > pr0.right + 4) return;
        if (tr.bottom + 6 * scale > pr0.top) {
          top = tr.bottom + 6 * scale;
          pic.style.top = ((top - sr.top) / scale) + 'px';
          pr0 = pic.getBoundingClientRect();
        }
      });
    }
    // keep the picture modest: at most ~46% of the field height, and on landscape no wider than the right half
    var game = document.getElementById('game');
    var gw = game ? game.getBoundingClientRect().width : sr.width;
    var availH = (limitB - top) / scale - 14;
    availH = Math.min(availH, (land ? 0.5 : 0.62) * (limitB - sr.bottom) / scale + (land ? 0 : 40));
    var availW = land ? Math.min(sr.width + 40, gw * 0.5) : (pic.clientWidth || sign.clientWidth - 28);
    availW = Math.max(80, availW - 8);
    availH = Math.max(40, availH);
    var w = Math.max(pic.scrollWidth, pic.offsetWidth), hh = Math.max(pic.scrollHeight, pic.offsetHeight);
    var s = Math.min(1, availW / Math.max(1, w), availH / Math.max(1, hh));
    if (s < 0.999) pic.style.zoom = String(Math.max(0.2, Math.floor(s * 100) / 100));
    fitBlockLabels(pic, scale, land);
    if (land) {
      // labels grew: shrink the blocks a little more if the card now runs past the answer row
      var guard2 = 0, z = parseFloat(pic.style.zoom) || 1;
      while (guard2++ < 8 && pic.getBoundingClientRect().bottom > limitB && z > 0.3) {
        z = Math.floor((z - 0.05) * 100) / 100; pic.style.zoom = String(z);
      }
      fitBlockLabels(pic, scale, land);
      // Chrome's zoom also scales the top offset, which pulled the card up over the question bar on short phones.
      // Nudge it down until it sits fully below the question bar (and any tag under it).
      var guard3 = 0;
      while (guard3++ < 12) {
        var minTop = sr.bottom + 6 * scale;
        [tag, hint].forEach(function (t) {
          if (!t || t.hidden || !t.offsetHeight || getComputedStyle(t).display === 'none') return;
          var tr = t.getBoundingClientRect(), pr = pic.getBoundingClientRect();
          if (tr.height < 3 || tr.right < pr.left - 4 || tr.left > pr.right + 4) return;
          if (tr.bottom + 6 * scale > minTop) minTop = tr.bottom + 6 * scale;
        });
        var pt = pic.getBoundingClientRect().top;
        if (pt >= minTop - 0.5) break;
        var zNow = parseFloat(pic.style.zoom) || 1;
        var cur = parseFloat(pic.style.top) || 0;
        pic.style.top = (cur + (minTop - pt) / scale / zNow + 1) + 'px';
      }
    }
  }
  // fit-audit: the place-value labels ("9 hundreds") stay readable on short sideways phones, where the picture card
  // is shrunk and the stage is scaled down. Target about 14 screen px, never larger than the blocks around them.
  function fitBlockLabels(pic, scale, land) {
    var labs = pic.querySelectorAll('.bb-pvlab');
    if (!labs.length) return;
    var z = parseFloat(pic.style.zoom) || 1;
    var px = 15;
    if (land) {
      var want = 14 / Math.max(0.2, scale * z);
      px = Math.max(15, Math.min(30, Math.round(want)));
    }
    for (var i = 0; i < labs.length; i++) {
      labs[i].style.fontSize = px + 'px';
      labs[i].style.padding = land && px > 15 ? '3px 10px' : '';
    }
  }
  (function () {
    var tag = document.getElementById('swingTag'), sign = document.getElementById('sign');
    if (!window.MutationObserver) return;
    var pending = false;
    var mo = new MutationObserver(function () {
      if (pending || !sign || !sign.classList.contains('bb-pv')) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; fitBlocks(); });
    });
    if (tag) mo.observe(tag, { attributes: true, childList: true, subtree: true });
    if (sign) mo.observe(sign, { attributes: true, attributeFilter: ['class'] });
  })();

  // fit-audit: portrait question text grows or shrinks with the words, preferring one line when it stays readable,
  // so the card hugs its content instead of leaving a big empty area.
  function portraitQuestionFit() {
    if (!portraitOn() || document.body.classList.contains('passage-read') || document.body.classList.contains('passage-ask')) return;
    var txt = $('#qTxt');
    if (!txt || !txt.textContent.trim()) return;
    var scale = wideScale() || 1;
    var cs = getComputedStyle(txt);
    var avail = txt.clientWidth - (parseFloat(cs.paddingRight) || 0) - (parseFloat(cs.paddingLeft) || 0);
    if (avail < 40) return;
    function lineCount() {
      var fs = parseFloat(getComputedStyle(txt).fontSize) || 20;
      var lh = parseFloat(getComputedStyle(txt).lineHeight);
      if (!(lh > 0)) lh = fs * 1.15;
      var byH = Math.max(1, Math.round(txt.scrollHeight / lh));
      var r = document.createRange(); r.selectNodeContents(txt);
      var tops = [], rects = r.getClientRects();
      for (var i = 0; i < rects.length; i++) {
        var rc = rects[i]; if (rc.width < 1 || rc.height < 1) continue;
        var mid = (rc.top + rc.bottom) / 2, seen = false;
        for (var j = 0; j < tops.length; j++) if (Math.abs(tops[j] - mid) < lh * 0.55) { seen = true; break; }
        if (!seen) tops.push(mid);
      }
      return Math.max(byH, tops.length || 1);
    }
    function over() { return txt.scrollWidth > txt.clientWidth + 1; }
    function set(px) { txt.style.setProperty('font-size', px + 'px', 'important'); }
    var hi = Math.round(64 / scale), lo = Math.max(14, Math.round(20 / scale));
    var one = 0, two = 0, three = 0, px;
    for (px = hi; px >= lo; px--) {
      set(px);
      var n = lineCount();
      if (over()) continue;
      if (n <= 1) { one = px; break; }
      if (n === 2 && !two) two = px;
      if (n === 3 && !three) three = px;
      // keep going down until a one-line size is found
    }
    var pick = 0;
    if (one && one * scale >= 24) pick = one;
    else if (two) pick = two;
    else if (one) pick = one;
    else if (three) pick = three;
    else pick = lo;
    set(pick);
  }
  // fit-audit: keep a comma or other punctuation glued to the highlighted word before it, so a wrapped line
  // never starts with a stray ",". Display only; the question text and read-aloud are unchanged.
  function gluePunctuation(root) {
    if (!root) return;
    var kids = Array.prototype.slice.call(root.childNodes);
    for (var i = 1; i < kids.length; i++) {
      var n = kids[i], prev = kids[i - 1];
      if (n.nodeType !== 3 || !/^\s*[,.;:?!]/.test(n.nodeValue || '')) continue;
      if (prev.nodeType !== 1 || !prev.classList || !prev.classList.contains('hl')) continue;
      var tail = /^\s*[,.;:?!]+/.exec(n.nodeValue)[0];
      var span = document.createElement('span');
      span.className = 'bb-nowrap';
      root.insertBefore(span, prev);
      span.appendChild(prev);
      span.appendChild(document.createTextNode(tail.replace(/^\s+/, '')));
      n.nodeValue = n.nodeValue.slice(tail.length);
    }
  }
  function fitCards() {
    if (wideOn()) { wideFit(); return; }   // slugger-wide-1210: the wide layout fits its own answers and question
    A.$$('#cards .bcard').forEach(function (b) {
      if (b.classList.contains('phrase')) fitCard(b);
      else fitLabel(b);
    });
  }
  function renderQuestion(q, opt) {
    opt = opt || {};
    var txt = opt.text != null ? opt.text : q.text;
    var plain = String(txt || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^How many\??$/i.test(plain)) txt = 'How many dots?';
    var parts = (A.CountVisual && A.CountVisual.display) ? A.CountVisual.display({ text: txt, pic: q.pic || '' }) : { text: txt, pic: q.pic || '' };
    txt = parts.text;
    // Use the contextual picture from the prompt once. The raw pic can be
    // an ambiguous emoji or even the spelling of the answer.
    var prompt = $('#qTxt');
    prompt.innerHTML = txt;
    gluePunctuation(prompt);
    var clue = opt.text == null && q.say && q.say[0] === 'q_cvc_word' && prompt.querySelector('.ea-emo');
    if (clue) {
      if (q.target === 'six' || q.target === 'ten') {
        clue = document.createElement('img');
        clue.className = 'ea-emo';
        clue.src = A.ROOT + 'art/icons/picture_words/rhymes/' + q.target + '_numeral.png';
        clue.alt = q.target === 'six' ? '6' : '10';
      }
      parts.pic = clue.outerHTML;
      prompt.textContent = 'Which word goes with the picture?';
    }
    $('#qPic').classList.toggle('word-clue', !!clue);
    var hintRaw = (q.retry || q.ladderHint || q.tierShow) ? (q.hintHtml || q.hint || '') : '';
    if (hintRaw && /cv-set|cv-frame|cv-dice|st-pic|qcoin/.test(String(hintRaw))) hintRaw = (!/cv-set|cv-frame|cv-dice|st-pic/.test(String(q.hint || ''))) ? (q.hint || 'Count the dots.') : 'Count the dots.';
    var hintText = String(hintRaw || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var hintEl = $('#qHint');
    if (!hintEl) {
      hintEl = A.el('<p class="bb-hint" id="qHint" hidden></p>');
      var sign = $('#sign') || ($('#qTxt') && $('#qTxt').parentNode);
      if (sign) sign.appendChild(hintEl);
    }
    if (hintEl) { hintEl.textContent = hintText; hintEl.hidden = !hintText; }
    $('#qPic').innerHTML = parts.pic || '';
    $('#qPic').classList.toggle('on', !!parts.pic);
    var box = $('#cards'); box.innerHTML = '';
    var phrases = !opt.hideCards && q.choices.some(isPhraseChoice);
    var allPhrases = !!phrases && q.choices.every(isPhraseChoice);
    var narrow = (document.documentElement.getAttribute('data-stage') === 'portrait') || window.innerWidth <= 500;
    box.classList.toggle('n3', q.choices.length === 3);
    box.classList.toggle('phrases', !!phrases);
    // Only stack when every choice is a long phrase. "Home" must not force a full-width column.
    box.classList.toggle('stack', allPhrases && q.choices.length >= 3 && q.choices.length <= 4 && narrow);
    if (opt.hideCards) { G.sel = -1; if (wideOn()) wideFit(); return; }
    q.choices.forEach(function (c, i) {
      var phrase = isPhraseChoice(c);
      var b = A.el('<button class="bcard enter c' + i + (c.html ? ' rich' : '') + (phrase ? ' phrase' : '') + '" style="animation-delay:' + (i * 35) + 'ms" data-i="' + i + '" aria-label="Answer ' + (i + 1) + ': ' + A.esc(c.label) + '"><span class="kk">' + (i + 1) + '</span><span class="cv">' + (c.html || A.esc(c.label)) + '</span></button>');
      b.addEventListener('click', function () { if (G.accept) { G.sel = i; markSel(); answer(i, 'click'); } });
      box.appendChild(b);
    });
    G.sel = -1; markSel(false);   // no card highlighted until a tap / arrow / number (never looks like a free tip)
    requestAnimationFrame(function () {
      fitCards();
      fitQuestion();
      if (A.CountVisual && A.CountVisual.fit) A.CountVisual.fit(document.getElementById('sign') || box);
      fitPictureChoices(); fitBlocks();
      requestAnimationFrame(function () { fitCards(); fitQuestion(); if (A.CountVisual && A.CountVisual.fit) A.CountVisual.fit(document.getElementById('sign') || box); fitPictureChoices(); if (wideOn() || portraitOn()) wideFit(); fitPictureChoices(); fitBlocks(); portraitQuestionFit(); });
    });
  }
  function fitQuestion() {
    var txt = $('#qTxt'), sign = $('#sign'), cards = $('#cards');
    if (!txt || !sign) return;
    var stage = document.getElementById('stage') || document.getElementById('game') || document.documentElement;
    var start = parseFloat(window.getComputedStyle(txt).fontSize) || 22;
    function fits() {
      var sr = stage.getBoundingClientRect();
      var pic = $('#qPic');
      if (txt.scrollHeight > txt.clientHeight + 2 && txt.clientHeight > 0) return false;
      if (pic && pic.classList.contains('on')) {
        var pr = pic.getBoundingClientRect();
        if (pr.height > 8 && (pr.bottom > sr.bottom + 2 || (cards && pr.bottom > cards.getBoundingClientRect().top + 6))) return false;
      }
      if (cards) {
        var cr = cards.getBoundingClientRect();
        if (cr.bottom > sr.bottom + 2) return false;
        var ok = true;
        A.$$('#cards .bcard').forEach(function (b) {
          var r = b.getBoundingClientRect();
          if (r.height < 8 || r.bottom > sr.bottom + 2 || r.top < sr.top - 2) ok = false;
        });
        if (!ok) return false;
      }
      return sign.getBoundingClientRect().bottom <= sr.bottom + 2;
    }
    txt.style.fontSize = '';
    var px, lo = 14, hi = Math.min(28, Math.max(lo, Math.round(start)));
    for (px = hi; px >= lo; px--) {
      txt.style.fontSize = px + 'px';
      if (fits()) return;
    }
    txt.style.fontSize = lo + 'px';
  }
  function ensurePassUI() {
    var sign = $('#sign'); if (!sign || $('#passActions')) return;
    var row = A.el('<div class="pass-actions" id="passActions"><button type="button" class="pass-ready" id="passReady">I\'m ready ▶</button><button type="button" class="pass-again" id="passAgain" hidden>Read again</button></div>');
    sign.appendChild(row);
    $('#passReady').addEventListener('click', function () { SFX.tap(); if (G.q && G.q.passage) enterPassageAsk(G.q); });
    $('#passAgain').addEventListener('click', function () { SFX.tap(); if (G.q && G.q.passage) enterPassageRead(G.q, true); });
  }
  function hideFriendBubble() {
    var fb = $('#friendBubble'); if (fb) { fb.classList.remove('on'); fb.style.display = 'none'; }
  }
  function clearPassageMode() {
    document.body.classList.remove('passage-read', 'passage-ask');
    var fb = $('#friendBubble'); if (fb) fb.style.display = '';
    var pa = $('#passActions'); if (pa) pa.hidden = true;
    var pr = $('#passReady'); if (pr) pr.hidden = true;
    var ag = $('#passAgain'); if (ag) { ag.hidden = true; }
  }
  // Latch support at dispatch. Muting the voice after a question was
  // spoken cannot turn that attempt back into independent reading.
  function noteNarration(q,kind,parts){
    if((q.rc || q.passage) && parts?.length && parts!==q.sayAuto && S.voice && !S.muteAll && A.Talk.allows(kind))q.listened=true;
  }
  function enterPassageRead(q, fromAsk) {
    ensurePassUI();
    G.phase = 'pass-read';
    G.accept = false; G.busy = false;
    document.body.classList.add('passage-read');
    document.body.classList.remove('passage-ask');
    hideFriendBubble();
    var html = q.passageHtml || q.text;
    renderQuestion(q, { text: html, hideCards: true });
    $('#passActions').hidden = false;
    $('#passReady').hidden = false;
    $('#passAgain').hidden = true;
    $('#sign').classList.remove('done');
    var say = q.sayPass || q.say;
    noteNarration(q,'tap',say);
    V.stop();
    Promise.race([V.say(say, { kind: 'tap', bubble: false }), wait(8000)]).then(function () {});
    if (window.__bbPassRead) window.__bbPassRead(q);
  }
  function enterPassageAsk(q) {
    ensurePassUI();
    G.phase = 'pitch';
    document.body.classList.remove('passage-read');
    document.body.classList.add('passage-ask');
    hideFriendBubble();
    var qHtml = (q.questionHtml || '') + '<button type="button" class="pass-again-inline" id="passAgainInline">Read again</button>';
    renderQuestion(q, { text: qHtml });
    var inl = $('#passAgainInline');
    if (inl) inl.addEventListener('click', function (e) { e.stopPropagation(); SFX.tap(); enterPassageRead(q, true); });
    $('#passActions').hidden = false;
    $('#passReady').hidden = true;
    $('#passAgain').hidden = false;
    G.accept = true; G.busy = false; G.voiceDone = false; G.qT0 = G.qShown = Date.now();
    var my = G.pitchN;
    var say = A.ReadAloud ? A.ReadAloud.auto(bat().P, q) : q.sayAuto || q.say;
    noteNarration(q,q.listen?'listen':'prompt',say);
    V.stop();
    Promise.race([V.say(say, { kind: q.listen ? 'listen' : 'prompt', bubble: false }), wait(6000)]).then(function () {
      if (G.pitchN === my && !G.voiceDone) { G.voiceDone = true; G.qT0 = Date.now(); }
    });
    clearInterval(G.timer); G.timer = setInterval(tick, 100); tick();
    if (window.__bbPassAsk) window.__bbPassAsk(q);
  }
  function markSel(say) {
    A.$$('#cards .bcard').forEach(function (b, i) { b.classList.toggle('sel', G.sel >= 0 && i === G.sel); });
    if (say && G.sel >= 0 && G.q && G.q.choices[G.sel].say) { G.practiceClock=null; G.repeatedPrompt=true; }
    if (say && G.sel >= 0 && G.q && G.q.choices[G.sel].say) V.say(G.q.choices[G.sel].say, { kind: 'name', bubble: false });
  }
  function elapsed() { return G.voiceDone ? (Date.now() - G.qT0) / 1000 : 0; }
  function tick() {
    if (!G.q || !G.accept) return;
    if (UI.cardOpen || (A.Orient && A.Orient.blocked())) { G.practiceClock=null; var nowP = Date.now(); G.qT0 += nowP - (G.lastTick || nowP); G.lastTick = nowP; return; }  // paused (e.g. a controller came unplugged): the clock waits
    G.lastTick = Date.now();
    var e = elapsed();
    if (S.bbClock > 0 && G.voiceDone) {
      var left = Math.max(0, Math.ceil(S.bbClock - e)); $('#shot').innerHTML = (A.Icons ? A.Icons.html('⏱', { size: 28, decorative: true, cls: 'pp-pic', slot: 'bb:shot' }) : '⏱') + ' ' + left; $('#shot').classList.toggle('low', left <= 5);
      if (e >= S.bbClock) timeout();
    }
  }
  /* ---------- next pitch (no swing picking: straight to the question) ---------- */
  function nextPitch() {
    if (G.over) return;
    G.q = null; G.accept = false; G.busy = false; clearInterval(G.timer);
    $('#shot').textContent = '';
    // a new batter: now and then a walk (never the first batter of a half; tests can force it with G.forceWalk)
    if (G.pa > 0 && !G.walkedPA && (G.forceWalk != null ? G.forceWalk : Math.random() < R.WALK)) { G.walkedPA = true; G.phase = 'walk'; return doWalk().then(afterPitch); }
    G.walkedPA = false;
    return startPitch();
  }
  function startPitch() {
    if (G.over) return;
    clearPassageMode();
    G.phase = 'pitch';
    var q = G.q = newQuestion(); G.pitchN++;
    var fact = q.retry && A.picnicFact && A.picnicFact(q);
    if (fact && A.picnicRetry && !$('#makeTen')) {
      G.accept = false; G.busy = true; clearInterval(G.timer);
      fact.cue=q.choiceCue;
      return A.picnicRetry(fact, function () {
        if (!G.over && G.q === q) showPitch(q);
      });
    }
    showPitch(q);
  }
  function showPitch(q) {
    G.practiceClock=null; G.repeatedPrompt=false;
    if (!G.keepTag) { $('#swingTag').innerHTML = q.stretch ? '<small>' + E('🔥 Tricky pitch!') + '</small>' : ''; $('#swingTag').className = 'swingtag' + (q.stretch ? ' on tricky' : ''); }
    renderBoard(); if (batEl) setBat(-118);
    $('#sign').classList.remove('done'); B.anim($('#sign'), 'signpop', 400);
    $('#pitcherG').classList.add('set');
    // qpassages: two-step read → question (full passage first, then choices)
    if (q.passage) {
      G.accept = false; G.busy = false; G.voiceDone = false; G.qT0 = G.qShown = Date.now();
      $('#shot').textContent = '';
      return enterPassageRead(q);
    }
    renderQuestion(q);
    G.accept = true; G.busy = false; G.voiceDone = false; G.qT0 = G.qShown = Date.now(); $('#shot').innerHTML = S.bbClock > 0 ? ((A.Icons ? A.Icons.html('⏱', { size: 28, decorative: true, cls: 'pp-pic', slot: 'bb:shot' }) : '⏱') + ' ' + S.bbClock) : '';
    var my = G.pitchN;
    const parts=A.ReadAloud ? A.ReadAloud.auto(bat().P, q) : q.say;
    noteNarration(q,q.listen?'listen':'prompt',parts);
    const spoken=V.say(parts, { kind: q.listen ? 'listen' : 'prompt' });
    Promise.resolve(spoken).then(()=>{
      if(G.pitchN===my && G.accept && !q.listen && !q.passage && !G.repeatedPrompt)
        G.practiceClock=A.PracticeEvidence?.clock();
    });
    Promise.race([spoken, wait(6000)]).then(function () { if (G.pitchN === my && !G.voiceDone) { G.voiceDone = true; G.qT0 = Date.now(); } });
    clearInterval(G.timer); G.timer = setInterval(tick, 100); tick();
  }
  function lockCards(ok, i, q) {
    A.$$('#cards .bcard').forEach(function (b, k) { b.disabled = true; if (k === q.answer) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); else b.classList.add('dim'); });
    $('#sign').classList.add('done');
  }
  function answer(i, how) {
    if (!G.q || !G.accept || G.busy || G.over || UI.cardOpen) return;
    if (Date.now() - (G.qShown || 0) < A.Pace.CFG.FRESH_Q * A.Pace.scale) { A.Pace.log.push({ tag: 'bb:fresh', dropped: true }); return; }   // a press left over from the last pitch (js/core/pace.js)
    if (G.q.bonus) return bonusAnswer(i);
    G.accept = false; G.busy = true; clearInterval(G.timer);
    var q = G.q, pl = bat(), ok = i === q.answer, e = elapsed();
    // v2p2b: answer time (from when the question finished being read) feeds the step fast-skip; a retry after a hint is hinted
    const assisted=!!(q.retry || q.ladderHint || q.tierShow || q.guided);
    const evidence=A.Evidence.classify({assisted,retry:q.retry,listened:q.listened});
    const measured=evidence.help || A.Age.little(pl.P) ? null : G.practiceClock?.() ?? null;
    A.PracticeEvidence?.record(pl.P,'baseball',q.skill,itemKey(q),ok,{
      choice:q.choices[i]?.label,link:A.PracticeEvidence.question(q), level:[q.level||0,q.choices.length,q.hard||q.stretch?1:0].join('/'),
      sequence:q.rc ? Number(q.rc.split('_')[2]) : null,
      ...evidence, clock:()=>measured, comparison:q.comparison, story:q.comparisonStory
    });
    pl.pitches++; var sig = C.recordAnswer(pl.P, q.skill, ok, { key: itemKey(q), level:q.level, ...evidence, ms: measured, review:!!q.review, tierHint: !!q.tierShow, guided: !!q.guided, choices: q.choices ? q.choices.length : null });
    if (sig && sig.speedy) pl.speedy = true;
    if(!ok && !q.retry && A.PracticeEvidence)
      q.choiceCue=A.PracticeEvidence.arithmeticCue(A.PracticeEvidence.question(q),q.choices[i]?.label)?.text;
    if (!ok && !q.retry && !pl.P.guest) { if (!q.hint) bbHint(q); if ((A.picnicFact && A.picnicFact(q)) || q.hint && (q.skill==='wordprob' || q.story || q.meta?.id?.startsWith('g2_bb_') || q.bonus || (A.Steps && A.Steps.STEPS[q.skill]) || /How many|Count the/.test(String(q.text || '')))) G.retry = { q: q, who: pl, lvl: (G.missRun = (G.missRun || 0) + 1) >= 2 ? 2 : 1 }; }
    if (ok && !q.retry) G.missRun = 0;
    if (q.atLevel && evidence.independent) { if (ok) pl.hr++; else pl.hw++; }
    if (!q.stretch && !assisted && !q.review) { G.recentAt.push(ok); if (G.recentAt.length > 10) G.recentAt.shift(); }
    if (!q.retry) G.missLast = !ok;
    if (ok) {
      pl.right++; pl.times.push(e);
      if (!pl.P.guest && measured!=null) {
        const rt=bb(pl.P).rt, seconds=measured/1000;
        rt[q.skill]=+(rt[q.skill] ? rt[q.skill]*.8+seconds*.2 : seconds).toFixed(2);
      }
    }
    else pl.wrong++;
    var tricky = !!q.hard;
    if (ok && tricky) pl.tricky++;
    // the surprise: which hit? (gameplay odds only — see HIT ODDS); a slow answer on an easy pitch is sometimes a caught fly
    var odds = ok ? { sec: G.voiceDone ? e : 0, quick: quickSec(pl.P, q.skill), diff: diffOf(q), little: A.Age.little(pl.P), stretch: tricky, noFly: R.noFly(A.Age.of(pl.P)) } : null;   // design2: no fly-outs on right answers at 5 and under
    var caught = ok && G.forceCatch == null ? (G.rnd || Math.random)() < R.caughtChance(odds) : ok && !!G.forceCatch;
    var z = ok && !caught ? rollHit(odds, G.rnd) : null;
    var key = z ? z.k : ok ? 'fly' : 'miss', sw = pl.sw[key] || (pl.sw[key] = { n: 0, ok: 0 }); sw.n++; if (ok) sw.ok++;
    pl.log.push({ hit: key, skill: q.skill, level: q.level, hard: tricky, atLevel: q.atLevel, ok: ok });
    lockCards(ok, i, q); V.stop();
    G.last = { ok: ok, sec: +e.toFixed(2), how: how, zone: z ? z.k : null, caught: caught, odds: ok ? hitOdds(odds) : null, skill: q.skill, level: q.level, hard: tricky, atLevel: q.atLevel, offset: q.offset, coachP: q.coachP };
    var p = z ? doHit(z, q, odds) : doOut(q, false, caught);
    p.then(afterPitch);
  }
  function timeout() { // optional shot clock ran out: an out (not counted as a wrong answer for the skill)
    if (!G.accept || G.busy || (G.q && G.q.bonus)) return;
    G.accept = false; G.busy = true; clearInterval(G.timer); bat().pitches++;
    lockCards(false, -1, G.q); V.stop(); G.last = { ok: false, timeout: true };
    doOut(G.q, true, false).then(afterPitch);
  }

  /* ---------- bonus questions (text only, never change the score, not coach answers) ---------- */
  function choiceSet(ans, n, lo, hi) {
    var c = [ans], d = 1; while (c.length < n && d < 30) { [ans + d, ans - d].forEach(function (v) { if (c.length < n && v >= lo && v <= hi && c.indexOf(v) < 0) c.push(v); }); d++; }
    c.sort(function (a, b) { return a - b; }); return c;
  }
  function dots(n, cls) { var h = ''; for (var i = 0; i < n; i++) h += '<i class="rdot ' + (cls || '') + '"></i>'; return '<span class="rdots' + (cls ? ' rdots-' + cls : '') + '" aria-label="' + n + ' ' + (cls === 'runner' ? (n === 1 ? 'runner' : 'runners') : (cls || 'marks')) + '">' + h + (cls === 'runner' ? '<b class="rdot-cap">' + (n === 1 ? '1 runner' : n + ' runners') + '</b>' : '') + '</span>'; }
  function ask(bq) {
    // bq: { text, pic, choices: [labels], answer, explain, kind }
    return new Promise(function (res) {
      G.phase = 'pitch'; G.bonusN++;
      // the question is read like a pitch: one unclipped line (the browser voice says it) when "How much talking" allows prompts;
      // otherwise the friend's bubble shows these words (A.Voice.say), replacing the last pitch's words
      var spoken = String(bq.spoken || bq.text).replace(/<[^>]*>/g, ' ').replace(/ = /g, ' is ').replace(/\s+/g, ' ').trim();
      var q = G.q = { bonus: true, kind: bq.kind, text: bq.text, pic: bq.pic || '', answer: bq.answer, explain: bq.explain, choices: bq.choices.map(function (l) { return { label: String(l) }; }), say: [{ id: 'bbq_' + bq.kind, text: spoken }] };
      $('#swingTag').innerHTML = '<small>' + E(bq.tag || (IC('⚾') + ' Baseball question!')) + '</small>'; $('#swingTag').className = 'swingtag on bonusq';
      renderQuestion(q); document.body.classList.add('bonusing'); if (bq.kind === 'onbase') document.body.classList.add('count-runners'); $('#sign').classList.remove('done');
      G._bonusRes = res; G.accept = true; G.busy = false; G.voiceDone = false; G.qT0 = G.qShown = Date.now();
      var fb = A.$('#friendBubble'); if (fb) fb.classList.remove('on');   // never leave the last pitch's words up
      V.say(q.say, { kind: 'prompt' });
    });
  }
  function bonusAnswer(i) {
    var q = G.q, ok = i === q.answer; G.accept = false; G.busy = true;
    lockCards(ok, i, q); (ok ? SFX.star : SFX.tap)();
    G.bonusLog = G.bonusLog || []; G.bonusLog.push({ kind: q.kind, ok: ok });
    $('#swingTag').innerHTML = E(ok ? '✅ Yes! ' + A.esc(q.explain || '') : '💡 ' + A.esc(q.explain || ('It was ' + q.choices[q.answer].label + '.')));
    $('#swingTag').className = 'swingtag on bonusq ' + (ok ? 'yes' : 'hint');
    var res = G._bonusRes; G._bonusRes = null;
    if (A.Age.preReader(bat().P) && q.explain) V.say([{ id: 'bbq_explain', text: (ok ? 'Yes! ' : '') + String(q.explain).replace(/<[^>]*>/g, ' ') }], { kind: ok ? 'chatter' : 'answer' });   // design2: read the answer aloud too
    G.bonusWait = ok ? A.Pace.ms('RESULT') : A.Pace.ms('HINT', q.explain || ''); return wait(G.bonusWait).then(function () {   // the beat: long enough to read the explanation
 document.body.classList.remove('bonusing', 'count-runners'); G.q = null; G.busy = false; $('#cards').innerHTML = ''; $('#qTxt').innerHTML = ''; $('#qPic').innerHTML = ''; if (G.tagLater && G.top) rivalTag(G.tagLater); G.tagLater = null; if (res) res(ok); });
  }
  var BASEN = ['home', '1st', '2nd', '3rd', 'home'];
  function whereChoices(from) { return [1, 2, 3, 4].filter(function (x) { return x !== from; }); }   // 1st / 2nd / 3rd / Home minus the runner's base
  // a base-running question about the hit that just happened (before the runners move for "where", after for the others)
  function runQuestion(z, plan, before, little) {
    var n = nChoices(bat().P);
    if (before) {   // "where does the runner end up?" — a runner on base, plain rule (no extra base)
      var lead = -1; for (var b = 2; b >= 0; b--) if (G.bases[b]) { lead = b; break; }
      // always 1st / 2nd / 3rd / Home minus the base the runner starts on (3 cards, so a runner on 3rd never gets a lone "Home")
      // quality1 A8: plain words about ONE runner (her friend's name when she is the only runner), and a little diamond of the path
      var from = lead + 1, only = G.bases.filter(Boolean).length === 1, who = only && G.bases[lead] && G.bases[lead].__who, fr = who && A.Blobs && A.Blobs.byId[who];
      var wq = R.whereQ(from, z.bases, fr ? fr.name : null, z.name);
      return ask({ kind: 'where', text: wq.text, pic: R.diamondSvg(from, z.bases), choices: wq.choices, answer: wq.answer, explain: wq.explain, tag: '🏃 Base-running question!' });
    }
    var onb = G.bases.filter(Boolean).length;
    // quality1 band lock: only the question kinds in this child's band (js/core/learn.js sluggerKinds); none in band = no question
    var okK = A.Learn && A.Learn.sluggerKinds ? A.Learn.sluggerKinds(bat().P) : null, kOk = function (k) { return !okK || okK.indexOf('bb_' + k) >= 0; };
    if (okK && !little) { if (plan.runs > 0 && kOk('runs')) { /* below */ } else if (kOk('left') && plan.runs === 0) { /* below */ } else return Promise.resolve(); }
    if (little || (plan.runs === 0 && Math.random() < .5 && (!okK || kOk('onbase')))) {
      if (little || (A.Age.preReader && A.Age.preReader(bat().P))) return Promise.resolve();   // lc1115: pre-K baseball has no runner/scoreboard questions
      var ans = plan.runs > 0 && Math.random() < .5 ? plan.runs : onb, isRuns = plan.runs > 0 && ans === plan.runs;
      if (isRuns) return ask({ kind: 'runs', text: 'How many runs scored? Count the run dots!', pic: dots(plan.runs, 'run'), choices: choiceSet(plan.runs, n, 0, 8), answer: choiceSet(plan.runs, n, 0, 8).indexOf(plan.runs), explain: plan.runs + (plan.runs === 1 ? ' run!' : ' runs!'), tag: '⭐ Count the runs!' });
      return ask({ kind: 'onbase', text: 'How many runners are on base now?', pic: dots(onb, 'runner'), choices: choiceSet(onb, n, 0, 3), answer: choiceSet(onb, n, 0, 3).indexOf(onb), explain: onb + (onb === 1 ? ' runner' : ' runners') + ' on base.', tag: '🏃 Count the runners!' });
    }
    if (plan.runs > 0) { var cs = choiceSet(plan.runs, n, 0, 4); return ask({ kind: 'runs', text: 'How many runs scored on that ' + z.name.toLowerCase() + '?', choices: cs, answer: cs.indexOf(plan.runs), explain: plan.runs + (plan.runs === 1 ? ' run scored.' : ' runs scored.'), tag: '🏃 Base-running question!' }); }
    var left = 4 - z.bases, cl = choiceSet(left, n, 1, 4);
    return ask({ kind: 'left', text: 'You hit a ' + z.name.toLowerCase() + ' and stand on ' + BASEN[z.bases] + '. How many more bases to get home?', choices: cl, answer: cl.indexOf(left), explain: z.bases + ' + ' + left + ' = 4 bases all the way around.', tag: '🏃 Base-running question!' });
  }
  // once per inning, behind or tied: a scoreboard question at her level (age 4 and under: count the rival's runs as dots)
  function scoreQuestion() {
    if (!RIVALON || G.scoreQ[G.inning]) return Promise.resolve();
    var me = totalRuns(PL[0]), them = totalRuns(RIV), n = nChoices(P1);
    if (them < me || them === 0) return Promise.resolve();
    G.scoreQ[G.inning] = 1; renderBoard();   // v2p1a: the stadium board and the question's picture always show the same score (both use totalRuns)
    var tag = '📋 Scoreboard question!';
    // v2p1a: every scoreboard question shows the score as a picture (a dot per run, in rows of 5 next to the number) and uses short words
    if (A.Age.preReader(P1)) return Promise.resolve();   // lc1115: pre-K stays off the scoreboard (no runner/score questions)
    if (them === me && A.Learn && A.Learn.sluggerKinds && A.Learn.sluggerKinds(P1).indexOf('bb_tied') < 0) return Promise.resolve();   // quality1: below her band
    if (them === me) { var add = A.rnd(1, 3), c1 = choiceSet(me + add, n, 0, 30); return ask({ kind: 'tied', text: 'You have ' + me + ' runs. You get ' + add + ' more. How many runs now?', pic: sbPic([['me', me, false, add]]), spoken: 'You have ' + me + ' runs. You get ' + add + ' more. How many runs now?', choices: c1, answer: c1.indexOf(me + add), explain: me + ' + ' + add + ' = ' + (me + add) + '.', tag: tag }); }
    var win = Math.random() < .5, need = them - me + (win ? 1 : 0), c2 = choiceSet(need, n, 1, 30);
    var toWinTxt = 'How many more runs do you need to ' + (win ? '<b>win</b>' : '<b>tie</b>') + '?';
    var toWinSay = 'The Sprouts have ' + them + ' runs. You have ' + me + ' runs. How many more runs do you need to ' + (win ? 'win' : 'tie') + '?';
    return ask({ kind: win ? 'towin' : 'totie', text: toWinTxt, pic: sbPic([['riv', them], ['me', me]]), spoken: toWinSay, choices: c2, answer: c2.indexOf(need), explain: win ? (them - me) + ' more ties it. 1 more wins: ' + need + '.' : me + ' + ' + need + ' = ' + them + '. A tie!', tag: tag });
  }
  // v2p1a: a little scoreboard picture. rows: [who ('riv' | 'me'), runs, hideNumber, extra runs drawn as new dots]
  function sbPic(rows) {
    return '<span class="sbpic">' + rows.map(function (r) {
      var who = r[0], k = r[1], extra = r[3] || 0, h = '', i;
      for (i = 0; i < k + extra; i++) h += (i && i % 5 === 0 ? '<i class="gap"></i>' : '') + '<i class="rdot ' + (who === 'riv' ? 'riv' : 'me') + (i >= k ? ' new' : '') + '"></i>';
      return '<span class="sbrow ' + who + '"><span class="sbn">' + E(who === 'riv' ? '🌱 Sprouts' : IC('⚾') + ' You') + '</span><span class="sbd">' + (k + extra > 24 ? '' : h) + '</span>' + (r[2] ? '' : '<b class="sbv">' + k + (extra ? ' <span class="plus">+ ' + extra + '</span>' : '') + '</b>') + '</span>';
    }).join('') + '</span>';
  }

  /* ---------- outcomes ---------- */
  var HITLINE = { sg: 'bb_single', db: 'bb_double', tr: 'bb_triple', hr: 'bb_home_run' };
  var HITNAME = { sg: 'SINGLE!', db: 'DOUBLE!', tr: 'TRIPLE!', hr: 'HOME RUN!' };
  var FIELD = ['left field', 'center field', 'right field'];
  function doHit(z, q, o) {
    var pl = bat(); pl.hits++; if (z.k === 'hr') pl.homers++; G.hitN++;
    var why = o ? [speedOf(o.sec, o.quick) >= 1 ? (A.Icons ? A.Icons.html('⚡', { size: 28, decorative: true, cls: 'pp-pic', slot: 'bb:fast' }) + ' Fast!' : 'Fast!') : '', o.diff >= .7 ? E('🔥 Tricky!') : ''].filter(Boolean).join(' ') : '';
    var hEl = $('#qHint'); if (hEl) hEl.hidden = true;
    $('#swingTag').innerHTML = ICs(z.icon) + ' ' + z.name + ' = ' + z.bases + (z.bases === 1 ? ' base' : ' bases') + '!' + (why ? ' <small>' + why + '</small>' : ''); $('#swingTag').className = 'swingtag on ' + z.k;
    var loaded = G.bases.every(Boolean), anyOn = G.bases.some(Boolean);
    // about 1 in 4 hits gets a base-running question ("where" needs a runner on base and no home run)
    var pre = A.Age.preReader(pl.P);   // design2: 5 and under: no "where does the runner end up?", only count-the-dots questions
    var bq = G.forceBonus != null ? G.forceBonus : (STORYB ? .2 : .25) > Math.random() ? (anyOn && z.k !== 'hr' && !pre && Math.random() < .5 ? 'where' : 'after') : null;
    if (bq === 'where' && (!anyOn || z.k === 'hr' || pre)) bq = 'after';
    if (bq && A.Learn && A.Learn.sluggerKinds && G.forceBonus == null) {   // quality1 band lock: only kinds in her band
      var okK = A.Learn.sluggerKinds(pl.P), canWhere = anyOn && z.k !== 'hr' && !pre && okK.indexOf('bb_where') >= 0;
      if (bq === 'where' && !canWhere) bq = 'after';
      if (bq === 'after' && !okK.some(function (k) { return /bb_(runs|onbase|left)/.test(k); })) bq = canWhere ? 'where' : null;
    }
    return throwPitch().then(function () {
      FX.crack(); swing(true, z.k);
      setExpr(batter, z.k === 'hr' || z.k === 'tr' ? 'cheer' : 'happy');
      if (z.k === 'hr' || z.k === 'tr') {
        if (pitcher) B.express(pitcher.querySelector('svg.blob'), 'bonus', 'oops');
        B.anim(pitcher.firstChild, 'hop', 450);
      }
      if (z.k === 'hr' && batter && B.moment(pl.P.blob, 'bonus') === 'surprised') {
        var hrBatter = batter, hrSvg = hrBatter.querySelector('svg.blob');
        B.express(hrSvg, 'bonus', 'cheer');
        setTimeout(function () {
          if (hrSvg.isConnected && hrSvg.classList.contains('x-surprised')) setExpr(hrBatter, 'cheer');
        }, 900 / SPEED);
      }
      var dir = A.rnd(0, 2), side = dir - 1, to, peak, ms, sc, fOpt = {};
      if (z.k === 'sg') { var gr = Math.random() < .5; to = { x: 800 + side * A.pick([210, 310]), y: gr ? 482 : 452 }; peak = gr ? 28 : 96; ms = gr ? 640 : 720; sc = .7; fOpt = gr ? { hops: 3 } : { bounce: 26 }; }
      else if (z.k === 'db') { to = { x: 800 + side * (side ? 460 : 0) + (side ? 0 : A.pick([-130, 130])), y: 396 }; peak = 265; ms = 880; sc = .55; fOpt = { bounce: 42 }; }
      else if (z.k === 'tr') { to = { x: 800 + (side || A.pick([-1, 1])) * 610, y: 372 }; peak = 330; ms = 980; sc = .5; fOpt = { bounce: 58 }; }
      else {
        to = { x: 800 + side * A.rnd(90, 400), y: 95 }; peak = 590; ms = 1320; sc = .28;
        park.classList.remove('hr-shake'); void park.offsetWidth; park.classList.add('hr-shake');
        setTimeout(function () { park.classList.remove('hr-shake'); }, 520);
      }
      var bText = z.k === 'hr' && loaded ? 'GRAND SLAM!' : HITNAME[z.k];
      banner(bText, 'hit ' + z.k, z.k === 'hr' ? 2800 : 1400);
      popText(z.k === 'hr' ? (loaded ? '4 runs! Over the wall!' : 'Over the wall!') : 'To ' + FIELD[to.x < 700 ? 0 : to.x > 900 ? 2 : 1] + '!', to.x, Math.max(190, to.y - 40), 'dir');
      var flight = fly(to, peak, ms, sc, false, z.k, fOpt);
      if (z.k !== 'hr') {
        var fIdx = to.x < 700 ? 0 : to.x > 900 ? 2 : 1;
        chaseFielder(fIdx, to);
      } else if (loaded) {
        park.classList.remove('grand-slam'); void park.offsetWidth; park.classList.add('grand-slam');
        fxTimer(function () { park.classList.remove('grand-slam'); }, 1500);
        popText('GRAND SLAM! +4 RBI!', HOME.x, 340, 'slam');
        fireworks(isStarlightMode() ? 10 : 7);
        crowd(true, true);
      } else if (isStarlightMode()) {
        fireworks(5);
      }
      var pre = bq === 'where' ? flight.then(function () { return runQuestion(z, null, true); }) : Promise.resolve();
      return pre.then(function () {
        var adOpt = bq === 'where' ? { extra: false } : (z.k === 'hr' ? { hr: true } : null);
        var ad = advance(z.bases, z.k === 'hr' ? 540 : 380, adOpt);
        var voice = [HITLINE[z.k]];
        if (z.k === 'hr' && loaded) voice = ['bb_grand_slam'];
        if (ad.runs === 1 && z.k !== 'hr') voice.push('bb_run_scores'); else if (ad.runs >= 2) voice.push(ad.runs, 'bb_runs_score');
        var vp = bq === 'where' ? Promise.resolve() : sayWaitMix([[wordFact(q) ? q.fact : [], 'listen'], [voice, 'chatter']], 4500, { bubble: false });
        if (z.k === 'hr') { crowd(true, true); fireworks(loaded ? 9 : 7); M.charge(); UI.rain(loaded ? 55 : 44); A.Pad.rumble(G.half, 'big'); } else if (z.k !== 'sg' || ad.runs) crowd(true, false);
        return Promise.all([flight, ad.done, vp]).then(function () { return wait(250); }).then(function () {
          if (bq === 'after' && !G.over) return runQuestion(z, ad.plan, false, pre);
        });
      }).then(function () { return endPA(); });
    });
  }
  function doWalk() {
    var pl = bat(); G.walks = (G.walks || 0) + 1; pl.walks = (pl.walks || 0) + 1;
    banner('BALL FOUR!', 'hit walk', 1500);
    $('#swingTag').innerHTML = E('🚶 A walk! The pitch was too wide. Take your base!'); $('#swingTag').className = 'swingtag on walk';
    return throwPitch().then(function () {
      return tween(260, function (t) { ballAt(lerp(790, 690, t), lerp(666, 720, t), 1.15, 1 - t); });
    }).then(function () { hideBall(); var ad = advance(1, 420, { walk: true }); if (ad.runs) crowd(true, false); return ad.done; }).then(function () { return wait(500); }).then(endPA);
  }
  // an out: wrong answer (pop-up / foul tip / grounder) or a right answer hit softly and caught (a long fly ball)
  var OUTKIND = ['pop', 'foul', 'ground'];
  function doOut(q, isTimeout, rightCaught) {
    var pl = bat(), kind = rightCaught ? 'deep' : isTimeout ? 'k' : A.pick(OUTKIND);
    G.outs++; pl.outs++; G.lastOut = kind;
    var f = fielders[A.rnd(0, 2)];
    return throwPitch().then(function () {
      if (kind === 'k') { swing(false); return tween(220, function (t) { ballAt(lerp(790, 812, t), lerp(666, 760, t), lerp(1.15, 1.3, t), 1 - t, t * 240); }).then(function () { FX.mitt(); hideBall(); banner('STRIKE!', 'strike', 1300); }); }
      FX.crack(); swing(true, 'sg');
      if (kind === 'deep') { setExpr(batter, 'happy'); banner('WHAT A CATCH!', 'out', 1600); B.anim(f.firstChild, 'hop', 400); return fly({ x: f._x, y: f._y - 20 }, 380, 1200, .45, true).then(function () { hideBall(); FX.mitt(); setExpr(f, 'cheer'); B.anim(f.firstChild, 'jump', 600); crowd(true, false); setTimeout(function () { setExpr(f, 'happy'); }, 900 / SPEED); }); }
      if (kind === 'pop') { var inf = { x: A.pick([700, 900]), y: 600 }; banner('POP-UP… CAUGHT!', 'out', 1500); return fly(inf, 560, 1150, .7, true).then(function () { hideBall(); FX.mitt(); setExpr(pitcher, 'cheer'); B.anim(pitcher.firstChild, 'jump', 600); setTimeout(function () { setExpr(pitcher, 'happy'); }, 900 / SPEED); }); }
      if (kind === 'foul') { banner('FOUL TIP… CAUGHT!', 'out', 1500); return tween(500, function (t) { ballAt(lerp(790, 760, t), lerp(660, 560, t) - Math.sin(t * Math.PI) * 140, lerp(1.1, 1.4, t), 1, t * 480); }).then(function () { hideBall(); FX.mitt(); }); }
      banner('GROUNDER… OUT!', 'out', 1500); return tween(600, function (t) { var gx = lerp(790, MOUND.x + 20, t), gy = lerp(690, MOUND.y + 10, t); ballAt(gx, gy - Math.abs(Math.sin(t * Math.PI * 3)) * 22 * (1 - t), lerp(1.1, .8, t), 1, t * 600); shadowAt(gx, gy + 8, .18, .9); if (Math.abs(Math.sin(t * Math.PI * 3)) < .12 && t > .1 && t < .9) dustAt(gx, gy + 6, 1); }).then(function () { hideBall(); FX.mitt(); B.anim(pitcher.firstChild, 'hop', 500); });
    }).then(function () {
      FX.aww();
      if (rightCaught) { setExpr(batter, 'happy'); B.anim(batter.firstChild, 'jump', 550); }
      else {
        setExpr(batter, 'oops');
        if (batter && batter.firstChild) B.anim(batter.firstChild, 'dust-off', 650);
        popText('Nice swing! Next pitch!', HOME.x, HOME.y - 128, 'encourage');
        fxTimer(function () { setExpr(batter, 'bat'); }, 750 / SPEED);
      }
      var hEl = $('#qHint'); if (hEl) hEl.hidden = true;
      var outTxt = 'Out ' + G.outs + (G.outs >= maxOuts() ? '' : ' of ' + maxOuts());
      var right = q && !q.bonus && q.choices && q.choices[q.answer] ? q.choices[q.answer].label : '';
      $('#swingTag').innerHTML = E(rightCaught ? '🧤 Great answer! Your answer counts — nice catch! <small>' + outTxt + '</small>' : isTimeout ? '⏱ Time ran out — next pitch! <small>' + outTxt + '</small>' : 'Good try!' + (right ? ' It was <b>' + A.esc(right) + '</b>.' : '') + ' Next pitch! <small>' + outTxt + '</small>');
      $('#swingTag').className = 'swingtag on outtag';
      var voice = isTimeout ? ['bb_time_strike'] : ['bb_caught'];
      renderBoard();
      return sayWaitMix([[voice, 'chatter'], [rightCaught ? [] : (q && q.fact) || [], q && q.listen ? 'listen' : 'answer']], 6500).then(function () { return wait(rightCaught ? 900 : 650); });
    }).then(function () {
      return tween(420, function (t) { batter.setAttribute('opacity', 1 - t); place(batter, lerp(712, 600, t), 720 + 30 * t); }).then(endPA);
    });
  }
  function endPA() {
    G.pa++; renderBoard(); A.Store.save();
    if (G.walkoffOn && totalRuns(PL[0]) > totalRuns(RIV)) { G.walkoff = true; return 'half'; }
    if (G.outs >= maxOuts() || G.halfRuns >= mercy()) return 'half';
    if (TWO && G.pa >= 3) return 'half';
    return 'next';
  }
  function afterPitch(what) {
    if (G.over) return;
    if (STORYB && totalRuns(PL[0]) >= SC.goal) return endStory();   // story goal reached: the stop is cleared right away
    if (what === 'next') return newBatter(true).then(nextPitch);
    return endHalf();
  }

  /* ---------- innings ---------- */
  // the rival's top half: simulated with the same rules, shown as a quick count-up on the scoreboard (no questions)
  function rivalHalf() {
    G.top = true; G.outs = 0; RIV.runsBy[G.inning - 1] = 0; renderBoard(); clearBases(); hideBall();
    $('#qTxt').innerHTML = ''; $('#qPic').innerHTML = ''; $('#cards').innerHTML = '';
    var sim = G.forceRival != null ? { runs: G.forceRival, hits: G.forceRival, events: [] } : R.simHalf({ acc: R.rivalAcc(LITTLE, A.Age.of(P1)), little: LITTLE });
    RIV.hits += sim.hits;
    banner('Inning ' + G.inning + '<small>' + RIV.icon + ' ' + A.esc(RIV.name) + ' at bat</small>', 'inning rivalb', 1800);
    rivalTag(RIV.icon + ' The ' + A.esc(RIV.name) + ' are batting…');
    var chain = wait(1500);
    for (var k = 0; k < sim.runs; k++) chain = chain.then(function () { RIV.runsBy[G.inning - 1]++; renderBoard(); SFX.tap(); popText('+1 Sprouts', HOME.x, HOME.y - 120, 'run riv'); B.anim(fielders[A.rnd(0, 2)].firstChild, 'hop', 400); return wait(420); });
    return chain.then(function () {
      var r = sim.runs;
      rivalTag(RIV.icon + ' The ' + A.esc(RIV.name) + (r === 0 ? ' got no runs.' : ' scored ' + r + (r === 1 ? ' run' : ' runs') + '.'));
      return wait(1400);
    }).then(function () { G.top = false; });
  }
  // quality1 polish: the rival team's news never covers a question on the sign; it waits until the question is done
  function rivalTag(html) { if (G.q) { G.tagLater = html; return; } G.tagLater = null; $('#swingTag').innerHTML = html; $('#swingTag').className = 'swingtag on rival'; }
  /* batch1: Slugger warm-up. A new player whose first game is Slugger gets the same short warm-up as Munch (UI.placement:
     the step warm-up or the reading probe), so her first pitches are at her level, not at the age start. Was: C.pickRound(P)
     with no warm-up (baseball.js:708), so a strong kid's first Slugger games were all age-start pitches. */
  function slugWarm(P) {
    if ((A.Store.settings && A.Store.settings.placement === false) || (A.toddler && A.toddler(P)) || P.guest) return Promise.resolve();
    var r0 = C.pickRound(P, { placement: true }); if (!r0 || !r0.skill) return Promise.resolve();
    if (!r0.placement) { G.firstRound = r0; return Promise.resolve(); }
    var subj0 = C.subjectOf(r0.skill);
    var check = function (sk) { return UI.placement(P, sk).then(function (r) { var nx = r && r.result === 'skip' && C.track(P, subj0).current; if (nx && A.Coach.wantsPlacement(P, nx) && A.Store.settings.placement !== false) return check(C.byId[nx]); }); };
    return check(r0.skill).then(function () { A.Store.save(); }, function () { A.Store.save(); });
  }
  function startHalf() {
    var pl = bat(); G.outs = 0; G.strikes = 0; G.pa = 0; G.halfRuns = 0; G.walkoffOn = false;
    var warm = !TWO && !STORYB && !G.warmed ? slugWarm(pl.P) : Promise.resolve(); G.warmed = true;
    // instant-start-1209: the player's team bats first in every inning; the rival's half comes after it (see endHalf)
    return warm.then(function () {
      var first = G.firstRound; G.firstRound = null;
      pl.round = STORYB ? { skill: C.byId[SC.skill], level: SC.level, story: true, review: false, tier: SC.tier || 0 } : first || C.pickRound(pl.P); pl.hr = 0; pl.hw = 0; pl.t0 = Date.now();
      if (pl.runsBy[G.inning - 1] == null) pl.runsBy[G.inning - 1] = 0;
      G.walkoffOn = false;   // the rival bats after the player now, so there is no walk-off
      renderTurn(); renderBoard();
      setPitcher();
      clearBases(); hideBall();
      $('#qTxt').innerHTML = ''; $('#qPic').innerHTML = ''; $('#cards').innerHTML = ''; $('#swingTag').innerHTML = ''; $('#swingTag').className = 'swingtag';
      var last = G.inning === INNINGS && (!TWO || G.half === 0);
      banner((last ? 'Last inning!' : 'Inning ' + G.inning) + (TWO ? '<small>' + A.esc(pl.name) + ' up to bat</small>' : RIVALON ? '<small>' + A.esc(pl.name) + ' at bat</small>' : ''), 'inning', 2000);
      var voice = last && !TWO ? ['bb_last_inning'] : ['bb_inning', G.inning];
      if (TWO || G.inning === 1) voice = voice.concat(['bb_batter_up', nameParts(pl.P)]);
      if (G.inning === 1 || TWO) M.charge();
      // the very first inning of a solo game does not wait for the inning call-out: the first question comes straight up
      var quick = !TWO && !STORYB && G.inning === 1;
      if (G.inning === 1 && !G.walkupShown) {
        G.walkupShown = true;
        showCinematic({
          kicker: isStarlightMode() ? 'STARLIGHT STADIUM' : 'NOW BATTING',
          title: pl.name + ' steps up!',
          art: blobOf(pl, { expr: 'cheer' }),
          ms: 1550
        });
      }
      return Promise.all([newBatter(true), quick ? Promise.resolve() : sayWait(voice, 7000)]).then(function () { return quick ? null : wait(200); }).then(scoreQuestion).then(nextPitch);
    });
  }
  function endHalf() {
    var pl = bat(), threeOuts = G.outs >= maxOuts();
    $('#cards').innerHTML = ''; $('#qTxt').innerHTML = ''; $('#qPic').innerHTML = '';
    var ms = Date.now() - pl.t0, out = !STORYB && pl.hr + pl.hw ? C.finishRound(pl.P, pl.round, { correct: pl.hr, wrong: pl.hw, ms: ms }) : { say: [], events: {} };
    if (!pl.P.guest) A.Store.addTime(pl.P, 'baseball', ms);
    A.Store.save();
    var switchHit = TWO && G.pa >= 3 && !threeOuts && G.halfRuns < mercy() && !G.walkoff;
    banner(G.walkoff ? 'WALK-OFF WIN!' : threeOuts ? (maxOuts() === 3 ? 'THREE OUTS!' : 'FOUR OUTS!') : G.halfRuns >= mercy() ? 'WHAT AN INNING!<small>' + mercy() + ' runs, switch sides</small>' : switchHit ? 'SWITCH HITTERS!<small>' + A.esc(pl.name) + ' had 3 pitches</small>' : 'INNING OVER', 'inning', 1700);
    var line = threeOuts ? (TWO ? 'bb_three_outs' : 'bb_three_outs_next') : 'bb_inning_over';
    var lastHalf = G.walkoff || (G.inning === INNINGS && (!TWO || G.half === 1));
    if (lastHalf) line = 'bb_inning_over';
    if (G.walkoff) { crowd(true, true); fireworks(4); }
    var chain = sayWait([line], 4000).then(function () { return wait(300); });
    if (!pl.P.guest && out.events.newSkill) chain = chain.then(function () { return A.Rewards.celebrate(pl.P, [{ kind: 'skill', id: out.events.newSkill }], TWO ? pl.name : null); });
    else if (out.events.levelUp) chain = chain.then(function () { UI.toast((TWO ? pl.name + ': ' : '') + 'Level up! The next ones are a little trickier.'); });
    if (RIVALON && !TWO && !STORYB) chain = chain.then(function () { return rivalHalf(); });   // instant-start-1209: the rival bats after the player
    return chain.then(function () {
      if (lastHalf) return STORYB ? endStory() : endGame();
      if (TWO && G.half === 0) G.half = 1; else { G.half = 0; G.inning++; }
      return startHalf();
    });
  }

  /* ---------- game over ---------- */
  // stars (R.stars): 1 for playing, +1 for a win, +1 more for a win that also reaches the run goal with 2+ right stretch
  // pitches. In 2 players "win" = more runs than the other player (a tie counts for both). The hit dice never decide stars.
  function wonBy(pl) { var other = RIVALON ? RIV : TWO ? PL[1 - pl.i] : null; return other ? totalRuns(pl) > totalRuns(other) || (TWO && totalRuns(pl) === totalRuns(other)) : true; }
  function starsFor(pl) { return R.stars({ won: wonBy(pl), runs: totalRuns(pl), goal: R.runGoal(A.Age.little(pl.P), A.Age.of(pl.P)), tricky: pl.tricky }); }
  function endGame() {
    G.over = true; clearInterval(G.timer); renderBoard(); clearBases();
    var res = PL.map(function (pl) {
      var P = pl.P, runs = totalRuns(pl), st = starsFor(pl), x = bb(P), newBest = !P.guest && runs > (x.best || 0);
      if (!P.guest) {
        A.Store.earnStars(P, st, 'baseball'); x.games++; x.runs += runs; x.hits += pl.hits; x.homers += pl.homers; x.outs += pl.outs; x.pitches += pl.pitches; x.right += pl.right;
        x.swings = x.swings || {}; Object.keys(pl.sw).forEach(function (k) { var a = x.swings[k] || (x.swings[k] = { n: 0, ok: 0 }); a.n += pl.sw[k].n; a.ok += pl.sw[k].ok; });
        if (newBest) { x.best = runs; x.bestAt = Date.now(); }
        if (RIVALON) { x.vsGames = (x.vsGames || 0) + 1; if (runs > totalRuns(RIV)) x.vsWins = (x.vsWins || 0) + 1; }
        x.last = { at: Date.now(), runs: runs, them: RIVALON ? totalRuns(RIV) : null, hits: pl.hits, homers: pl.homers, byInning: pl.runsBy.slice(), right: pl.right, wrong: pl.wrong, swings: pl.sw, tricky: pl.tricky, two: TWO, vs: TWO ? PL[1 - pl.i].name : null };
        if (TWO) x.twoGames++;
        A.Store.markPlayed(P);
      }
      return { pl: pl, runs: runs, stars: st, newBest: newBest };
    });
    var winner = null;
    if (TWO) { winner = res[0].runs > res[1].runs ? 0 : res[1].runs > res[0].runs ? 1 : null; if (winner != null && !PL[winner].P.guest) bb(PL[winner].P).twoWins++; }
    var rewards = res.map(function (r) { return r.pl.P.guest ? [] : A.Rewards.check(r.pl.P); });
    A.Store.save(); $('#starCount').textContent = P1.stars;
    var them = RIVALON ? totalRuns(RIV) : 0, soloRes = RIVALON ? (res[0].runs > them ? 'win' : res[0].runs === them ? 'tie' : 'loss') : null;
    if (soloRes !== 'loss') { M.jingle(); crowd(true, true); fireworks(soloRes === 'win' || !RIVALON ? 5 : 2); } else crowd(true, false);
    var title, voice, sub, btn = 'Play again ▶';
    if (!TWO) {
      var r0 = res[0];
      if (soloRes === 'win') { title = 'You win! ' + r0.runs + ' to ' + them; sub = (G.walkoff ? 'A walk-off win! ' : '') + (r0.newBest ? 'And a new high score!' : 'Great game, ' + P1.name + '!'); }
      else if (soloRes === 'tie') { title = 'Tie game! ' + r0.runs + ' to ' + them; sub = 'So close! The Sprout Squad says: rematch?'; btn = 'Rematch ▶'; }
      else { title = 'Good game! ' + r0.runs + ' to ' + them; sub = 'The Sprout Squad won this time. Rematch?'; btn = 'Rematch ▶'; }
      voice = ['bb_you_scored', r0.runs, r0.runs === 1 ? 'bb_run' : 'bb_runs'].concat(r0.newBest ? ['bb_new_high'] : ['bb_good_game']);
    } else if (winner != null) { title = PL[winner].name + ' wins!'; voice = [nameParts(PL[winner].P), 'bb_wins_game', 'bb_good_game']; sub = 'Great batting, both of you!'; }
    else { title = 'Tie game!'; voice = ['bb_tie_game']; sub = 'You both did great!'; }
    var html = '<div class="final">' + $('#sboard').innerHTML + '</div>' + (RIVALON ? '<p class="vsline">' + A.esc(P1.name) + ' <b>' + res[0].runs + '</b> · ' + RIV.icon + ' ' + A.esc(RIV.name) + ' <b>' + them + '</b></p>' : '') + '<div class="fcols">' + res.map(function (r, k) {
      return '<div class="fcol' + (winner === k ? ' win' : '') + '" style="--pc:' + r.pl.col.c + '"><div class="fa dance">' + blobOf(r.pl) + '</div>' + (winner === k ? '<span class="crownb">' + E('🏆') + '</span>' : '') +
        '<div class="fi"><b>' + A.esc(r.pl.name) + '</b><span>' + r.runs + ' runs · ' + r.pl.hits + ' hits' + (r.pl.homers ? ' · ' + r.pl.homers + ' HR' : '') + '</span>' +
        '<span class="stars">' + [0, 1, 2].map(function (i) { return '<svg viewBox="0 0 24 24" class="' + (i < r.stars ? 'got' : '') + '" style="animation-delay:' + (.3 + i * .35 + k * .9) + 's"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>'; }).join('') + '</span>' + (r.newBest ? '<span class="nb">New best!</span>' : '') + '</div></div>';
    }).join('') + '</div><h4>' + E('🏆') + ' Family high scores</h4>' + boardHTML(PL.map(function (p) { return p.P.id; }));
    for (var s1 = 0; s1 < res[0].stars + (res[1] ? res[1].stars : 0); s1++) setTimeout(SFX.star, 400 + s1 * 300);
    G.result = { res: res.map(function (r) { return { name: r.pl.name, runs: r.runs, stars: r.stars, newBest: r.newBest }; }), winner: winner, them: RIVALON ? them : null, outcome: soloRes, walkoff: G.walkoff };
    var celeb = soloRes !== 'loss'
      ? (fireworks(isStarlightMode() ? 8 : 4), crowd(true, true), showCinematic({
          kicker: isStarlightMode() ? 'STARLIGHT CHAMPIONSHIP' : 'BALLGAME!',
          title: (res[0] && res[0].pl ? res[0].pl.name : 'Slugger') + ' shines!',
          art: res[0] && res[0].pl ? blobOf(res[0].pl, { expr: B.moment(res[0].pl.P.blob, 'win', 'cheer') }) : '',
          ms: 1850
        }))
      : wait(900);
    return celeb.then(function () {
      return UI.card({ tag: 'Final score', title: title, html: html, sub: sub, btn: btn, voice: voice, cls: 'celebrate bbend' + (soloRes ? ' ' + soloRes : ''), confetti: soloRes !== 'loss', sfx: soloRes === 'loss' ? 'soft' : undefined, minMs: 900 });
    }).then(function () {
      var chain = Promise.resolve();
      res.forEach(function (r, k) { chain = chain.then(function () { return A.Rewards.celebrate(r.pl.P, rewards[k], TWO ? r.pl.name : null); }); });
      return chain;
    }).then(function () { return A.PlayTime ? A.PlayTime.checkpoint().then(function (ok) { if (!ok) return new Promise(function () {}); }) : null; }).then(function () { if (A.returnFromSecret && A.secretRoundComplete && A.secretRoundComplete()) return A.returnFromSecret(); location.reload(); });   // play-time limit: only after the game's end card
  }

  /* ---------- story stop: result -> Story.record (same as a Munch stop) -> back to the map ---------- */
  function endStory() {
    if (G.over) return; G.over = true; clearInterval(G.timer); renderBoard(); clearBases();
    var pl = PL[0], P = P1, st = ST.STOPS[SI], ms = Math.min(Date.now() - G.t0, 15 * 60000), fin = totalRuns(pl) >= SC.goal, frac = Math.min(1, totalRuns(pl) / SC.goal);
    var R0 = ST.run(P), practice = !st.side && (R0.done || SI !== R0.stop), runBefore = R0.score;
    // stars like a Munch stop: cleared = 3 (no misses) / 2 (1-2 misses) / 1; not cleared = 2 if close, else 1
    var stars = fin ? (pl.wrong <= 1 ? 3 : pl.wrong <= 3 ? 2 : 1) : (frac >= .75 && pl.wrong <= 1 ? 2 : 1);
    // score on the same scale as a Munch stop: the goal counts as the stop's snacks (6-7), so a Slugger stop is worth about the same
    A.Ladder?.finishStory?.(P,SC);
    var out = ST.record(P, SI, { correct: Math.round(SC.nOk * frac), wrong: pl.wrong, finished: fin, frac: frac, gaveUp: false, secsLeft: 0, timerOn: false, stars: stars });
    var x = bb(P); x.storyGames = (x.storyGames || 0) + 1; x.hits += pl.hits; x.homers += pl.homers; x.runs += totalRuns(pl); x.outs += pl.outs; x.pitches += pl.pitches; x.right += pl.right;
    A.Store.addTime(P, 'baseball', ms); A.Store.markPlayed(P);
    A.Store.earnStars(P, stars, 'story'); var rewards = A.Rewards.check(P); A.Store.save(); $('#starCount').textContent = P.stars;
    if (out.passed) { M.jingle(); crowd(true, true); }
    var R = ST.run(P), pts = out.pts, next = out.runAdded ? Math.min(SI + 1, ST.mainCount() - 1) : out.sideNext != null ? out.sideNext : SI;
    G.result = { story: true, stop: SI, passed: out.passed, hits: pl.hits, runs: totalRuns(pl), goal: SC.goal, stars: stars, pts: pts.total, next: next, out: out };
    var rows = [[IC('⚾') + ' Runs', pts.snacks], [IC('🎯') + ' Accuracy', pts.accuracy], ['Game bonus', pts.time], [IC('✨') + ' Perfect', pts.perfect]].filter(function (r) { return r[1] > 0 || r[0].indexOf('Runs') >= 0; });
    var html = '<p class="chgoal">' + A.esc(SC.goalText) + ': <b>' + Math.min(totalRuns(pl), SC.goal) + '</b> of ' + SC.goal + ' · ' + pl.hits + (pl.hits === 1 ? ' hit' : ' hits') + '</p>' +
      '<div class="stars">' + [0, 1, 2].map(function (i) { return '<span>' + UI.STAR.replace('<svg', '<svg class="' + (i < stars ? 'got' : '') + '" style="animation-delay:' + (.3 + i * .3).toFixed(2) + 's"') + '</span>'; }).join('') + '</div>' +
      '<div class="score"><table>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="v">' + r[1] + '</td></tr>'; }).join('') + '<tr class="tot"><td>Stop score</td><td class="v" data-v="' + pts.total + '">' + pts.total + '</td></tr></table>' +
      (out.runAdded ? '<div class="journey">Journey score <b>' + R.score + '</b> <small>(+' + (R.score - runBefore) + ')</small></div>' : practice ? '<div class="journey soft">Practice round · best here ' + (ST.stopInfo(P, SI) || {}).best + '</div>' : '') +
      (out.newBestRun ? '<div class="newbest">' + E('🏆') + ' New high score!</div>' : out.newBestStop ? '<div class="newbest">' + E('🏅') + ' New best for this stop!</div>' : '') + '</div>';
    for (var s1 = 0; s1 < stars; s1++) setTimeout(SFX.star, 400 + s1 * 300);
    var voice = out.passed ? ['fb_hooray', 'fb_you_got', stars, stars === 1 ? 'fb_star' : 'fb_stars'] : ['story_try_again'];   // existing lines only
    return wait(900).then(function () {
      return UI.card({ tag: st.area.emoji + (st.side ? ' ' + C.byId[SC.skill].name : ' Stop ' + st.n) + ' · ' + st.area.name, title: out.passed ? 'Stop cleared!' : 'So close!', html: html,
        art: '<div class="' + (out.passed ? 'dance' : '') + '">' + blobOf(pl, { expr: out.passed ? 'happy' : 'idle' }) + '</div>', sub: out.passed ? '' : 'Try again! ' + SC.goalText + '.',
        btn: out.passed ? 'Map ▶' : 'Try again ▶', sfx: out.passed ? 'win' : 'soft', confetti: out.passed, voice: voice, cls: 'celebrate storyres bbstory' + (out.passed ? '' : ' tryagain'), minMs: 900 });
    }).then(function () { return A.Rewards.celebrate(P, rewards); })
      .then(function () { return A.PlayTime ? A.PlayTime.checkpoint().then(function (ok) { if (!ok) return new Promise(function () {}); }) : null; })
      .then(function () {
        M.stop(); G.left = out.passed ? 'map' : 'retry';
        if (window.__noNav) return;
        if (!out.passed) { location.reload(); return; }   // "Try again": the same stop (a helper stop after two misses)
        location.href = MAPURL + '&from=' + SI + '&to=' + next;
      });
  }

  /* ---------- input ---------- */
  document.addEventListener('keydown', function (e) {
    if (UI.cardOpen || A.Parent.isOpen() || A.$('#gate') || A.$('.overlay.on')) return;
    var k = e.key;
    if (k === 'm' || k === 'M') { M.toggle(); musicBtn(); return; }
    if (k === 'r' || k === 'R') { G.practiceClock=null; G.repeatedPrompt=true; if (G.q) { var parts = G.phase === 'pass-read' ? (G.q.sayPass || G.q.say) : (G.q.sayAuto || G.q.say); noteNarration(G.q,'tap',parts); V.say(parts, { kind: 'tap', bubble: false }); } return; }
    if (k === 'n' || k === 'N') { e.preventDefault(); SFX.tap(); setStadiumMode(isStarlightMode() ? 'day' : 'starlight'); return; }
    if ((k === ' ' || k === 'Enter' || k === 'Escape') && _cineSkip) { e.preventDefault(); skipCinematic(); return; }
    if (k === 'Escape') { e.preventDefault(); UI.confirm({ title: 'Stop this game?', sub: 'You can play again any time.', yes: 'Stop', no: 'Keep playing' }).then(function (y) { if (y) { V.stop(); M.stop(); if (A.returnFromSecret) return A.returnFromSecret(); location.href = STORYB ? MAPURL : 'index.html'; } }); return; }
    if (!G.q || !G.accept) { if (k === ' ' || k === 'Enter') e.preventDefault(); return; }
    var n = G.q.choices.length;
    if (/^[1-4]$/.test(k) && +k <= n) { e.preventDefault(); G.sel = +k - 1; markSel(); answer(G.sel, 'key'); return; }
    if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'a' || k === 'A' || k === 'w' || k === 'W') { e.preventDefault(); G.sel = G.sel < 0 ? n - 1 : (G.sel + n - 1) % n; markSel(true); SFX.step(); return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'd' || k === 'D' || k === 's' || k === 'S') { e.preventDefault(); G.sel = G.sel < 0 ? 0 : (G.sel + 1) % n; markSel(true); SFX.step(); return; }
    if (k === ' ' || k === 'Enter' || k === 'f' || k === 'F') { e.preventDefault(); if (!e.repeat && G.sel >= 0) answer(G.sel, 'key'); }
  });
  function musicBtn() { var b = $('#musicBtn'); b.classList.toggle('off', S.music === false); b.setAttribute('aria-label', S.music === false ? 'Music is off (M)' : 'Music is on (M)'); }
  $('#musicBtn').addEventListener('click', function () { M.toggle(); musicBtn(); });
  var stadiumBtn = $('#stadiumBtn');
  if (stadiumBtn) stadiumBtn.addEventListener('click', function () { SFX.tap(); setStadiumMode(isStarlightMode() ? 'day' : 'starlight'); });
  $('#speakBtn').addEventListener('click', function () { G.practiceClock=null; G.repeatedPrompt=true; if (!G.q) return; var parts = G.phase === 'pass-read' ? (G.q.sayPass || G.q.say) : (G.q.sayAuto || G.q.say); noteNarration(G.q,'tap',parts); V.say(parts, { kind: 'tap', bubble: false }); });
  // instant-start-1209: solo opens straight on the field; 2 Players is one tap away here
  var twoBtn = $('#twoBtn');
  if (twoBtn) { if (TWO || STORYB) twoBtn.hidden = true; else twoBtn.addEventListener('click', function () { V.stop(); M.stop(); SFX.tap(); A.Store.save(); location.href = 'index.html?menu=partner'; }); }
  $('#homeBtn').addEventListener('click', function () { if (A.returnFromSecret) return A.returnFromSecret(); V.stop(); M.stop(); SFX.tap(); A.Store.save(); location.href = STORYB ? MAPURL : A.ROOT + 'index.html#games'; });
  UI.gear({ onClose: function () { musicBtn(); M.apply(); } });
  musicBtn();

  /* ---------- go! ---------- */
  // game controllers: D-pad picks a card, A swings (= Space / F). In 2P only the batter's controller works.
  A.Pad.context({ game: true, two: TWO, names: PL.map(function (p) { return p.name; }), only: TWO ? function (slot) { return slot === G.half; } : null });
  function padKeys() {
    var old = A.$('#padKeys'); if (old) old.remove();
    var el = A.el(A.Pad.keys([['dpad', 'pick'], ['a', 'choose / swing!'], ['y', 'hear again'], ['b', 'pause']])); el.id = 'padKeys'; $('#keys').after(el);
  }
  padKeys();
  renderTurn(); renderBoard(); newBatter(false);
  M.play('ballpark');
  window.__bb = {
    G: G, PL: PL, two: TWO, HITS: HITS, hitOdds: hitOdds, rollHit: rollHit, speedOf: speedOf, diffOf: diffOf, quickSec: quickSec,
    swingReady: function () { return false; },   // there is no swing picker any more (ux3b); kept so older tests' helpers still run
    answer: answer, right: function () { return G.q ? G.q.answer : -1; }, wrongIdx: function () { return G.q ? (G.q.answer + 1) % G.q.choices.length : -1; },
    setElapsed: function (sec) { G.voiceDone = true; G.qT0 = Date.now() - sec * 1000; },
    ready: function () { return !!(G.phase === 'pitch' && G.q && G.accept && !G.busy); },
    pitcherBlob: function () { return TWO ? PL[1 - G.half].P.blob : rival; },
    passReading: function () { return G.phase === 'pass-read' && !!(G.q && G.q.passage); },
    enterPassageAsk: function () { if (G.q && G.q.passage) enterPassageAsk(G.q); },
    enterPassageRead: function () { if (G.q && G.q.passage) enterPassageRead(G.q, true); },
    fitCards: fitCards, renderQuestion: renderQuestion,
    setStadiumMode: setStadiumMode, getStadiumMode: function () { return STADIUM_MODE; },
    skipCinematic: skipCinematic, triggerFireworks: fireworks, syncBaseGlow: syncBaseGlow,
    isReducedMotion: isReducedMotion, fxCleanup: fxCleanup,

    set speed(v) { SPEED = v; }, get speed() { return SPEED; },
    scoreQ: scoreQuestion, sbPic: sbPic, runQ: runQuestion,   // v2p1a test hooks (+ quality1: runQ for the base-running picture)
    total: totalRuns, endGame: endGame, R: R, RIV: RIV, rival: RIVALON, maxOuts: maxOuts, mercy: mercy, isBonus: function () { return !!(G.q && G.q.bonus); }, whereChoices: function (from) { return whereChoices(from).map(function (x) { return x === 4 ? 'Home' : BASEN[x]; }); }, story: STORYB ? { stop: SI, cfg: SC, end: endStory } : null, bases: function () { return G.bases.map(Boolean); }
  };
  if (STORYB) {
    document.body.classList.add('story');
    var sst = ST.STOPS[SI], ssk = C.byId[SC.skill];
    wait(400).then(function () { return A.HowTo && A.HowTo.first ? A.HowTo.first('baseball') : Promise.resolve(); }).then(function () { return UI.card({ tag: (sst.side ? ssk.name : 'Stop ' + sst.n) + ' · ' + sst.area.name, title: A.TITLES.baseball, art: '<div class="dance">' + blobOf(PL[0]) + '</div>',
      html: '<p class="howto"><b class="sgoalbig">' + IC('🎯') + ' ' + A.esc(SC.goalText) + '!</b><br>Answer the pitch to swing. Right answers are hits, misses are outs. ' + (SC.outs || R.outsFor(LITTLE)) + ' outs and the inning is over.</p><p class="small">' + A.esc(ssk.name) + (ssk.levels[SC.level] === ssk.name ? '' : ' · ' + A.esc(ssk.levels[SC.level])) + (SC.helper ? ' · a little easier' : '') + '</p>',
      sub: SC.innings === 1 ? 'One big inning' : SC.innings + ' short innings', btn: 'Play ball! ▶', voice: ['bb_title'], cls: 'bbintro bbstory', minMs: 500 }); }).then(startHalf);
  } else
  // instant-start-1209: solo goes straight to the first pitch (no "Play ball!" card); only 2 players keeps its who-is-up card
  (TWO ? wait(400).then(function () { return A.HowTo && A.HowTo.first ? A.HowTo.first('baseball') : Promise.resolve(); }).then(function () { return UI.card({ tag: TWO ? PL[0].name + ' vs ' + PL[1].name : 'Batter up!', title: A.TITLES.baseball, art: '<div class="dance">' + blobOf(PL[0]) + '</div>',
    html: '<p class="howto">' + (RIVALON ? 'Beat the ' + RIV.icon + ' <b>' + A.esc(RIV.name) + '</b>! They bat first, then you.<br>' : '') + 'Answer the pitch to swing! Get it right and you hit it:<br><span class="zchip sg">' + IC('⚾') + ' single</span> <span class="zchip db">' + IC('⚾') + IC('⚾') + ' double</span> <span class="zchip tr">' + IC('🔥') + ' triple</span> <span class="zchip hr">' + IC('💥') + ' home run</span><br>Fast, tricky answers hit farther! A miss is an out.</p>' + (TWO && (A.Pad.seats()[0] || A.Pad.seats()[1]) ? '<p class="small">' + A.esc(PL[0].name) + ': ' + A.Pad.label(0, 'keyboard') + ' · ' + A.esc(PL[1].name) + ': ' + A.Pad.label(1, 'keyboard') + '</p>' : ''),
    sub: INNINGS + ' innings · ' + R.outsFor(LITTLE) + ' outs (or ' + R.mercyFor(LITTLE) + ' runs) each inning', btn: 'Play ball! ▶', voice: ['bb_title'], cls: 'bbintro', minMs: 500 }); }) : Promise.resolve()).then(startHalf);
  // slugger-wide-1210: wide-phone layout (Option A "full-bleed field + answer row"). Only when <html data-stage-wide> is on the landscape stage:
  // the field (#park) is sized from the free space between the top row and the answer row so the scenery bleeds edge to edge, the score
  // plate (#sboard) lives on #game, long answers go 2x2, and a long question grows the card downward. Portrait / any other page: everything is
  // put back exactly as the original markup (sboard inside #park, park unstyled, no inline sizes), so the old layout is unchanged.
  var wGuard = false;
  function wideOn() { return document.documentElement.hasAttribute('data-stage-wide') && document.documentElement.classList.contains('stage-on') && document.documentElement.dataset.stage === 'landscape'; }
  function portraitOn() { return document.documentElement.hasAttribute('data-stage-wide') && document.documentElement.classList.contains('stage-on') && document.documentElement.dataset.stage === 'portrait'; }
  function wideScale() { return parseFloat(document.documentElement.style.getPropertyValue('--stage-scale')) || 1; }
  function wideOff() {
    var park = $('#park'), sb = $('#sboard'), sign = $('#sign'), cards = $('#cards');
    if (sb && park && sb.parentNode !== park) park.insertBefore(sb, park.firstChild);
    if (park && park.style.width) { park.style.width = park.style.height = park.style.left = park.style.top = ''; }
    if (sign) { sign.classList.remove('grow'); sign.style.removeProperty('--qfs'); }
    if (cards) cards.classList.remove('grid2');
    document.documentElement.classList.remove('bbw-on', 'bbw-keys'); document.documentElement.style.removeProperty('--bbw-cardsH');
  }
  function wideCards() {
    var box = $('#cards'), list = A.$$('#cards .bcard'); if (!box || !list.length) return;
    var sc = wideScale(), lo = Math.max(12, Math.ceil(17 / sc));
    function fitAll() {
      var ok = true;
      list.forEach(function (b) {
        var cv = b.querySelector('.cv'); if (!cv) return;
        b.style.fontSize = '';
        var hi = Math.round(parseFloat(window.getComputedStyle(b).fontSize) || 30), px, good = false;
        var floor = b.classList.contains('phrase') ? lo : 12;
        for (px = hi; px >= floor; px--) {
          b.style.fontSize = px + 'px';
          if (cv.scrollHeight <= b.clientHeight - 2 && cv.scrollWidth <= cv.clientWidth + 1) { good = true; break; }
        }
        if (!good) { ok = false; b.style.fontSize = floor + 'px'; }
      });
      return ok;
    }
    box.classList.remove('grid2');
    if (!fitAll() && list.length >= 3) {   // long answers: two rows of two instead of four skinny cards
      box.classList.add('grid2'); fitAll();
      var again = false; list.forEach(function (b) { var cv = b.querySelector('.cv'); if (cv && cv.scrollHeight > b.clientHeight - 2) again = true; });
      if (again) list.forEach(function (b) { var cv = b.querySelector('.cv'), px = parseFloat(b.style.fontSize) || lo; while (px > 12 && cv && cv.scrollHeight > b.clientHeight - 2) { px--; b.style.fontSize = px + 'px'; } });
    }
  }
  function wideQuestion() {
    var sign = $('#sign'), txt = $('#qTxt'); if (!sign || !txt) return;
    sign.classList.remove('grow'); sign.style.removeProperty('--qfs');
    if (document.body.classList.contains('passage-read')) {   // the passage panel: biggest comfortable size that fits without scrolling (never under 15 px on screen)
      var sr = wideScale(), top = Math.round(19 / sr), bot = Math.max(12, Math.ceil(15 / sr)), q;
      for (q = top; q >= bot; q--) { sign.style.setProperty('--qfs', q + 'px'); if (txt.scrollHeight <= txt.clientHeight + 1) break; }
      return;
    }
    var sc = wideScale(), barPx = parseFloat(window.getComputedStyle(sign).height) || 72, hi = Math.round(barPx * .38), lo = Math.max(12, Math.ceil(17 / sc)), px;
    function textH() {   // height of the words themselves (not the box, not the absolutely placed "Read again" chip)
      var r = document.createRange(), a = 1e9, z = -1e9, w = document.createTreeWalker(txt, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest && n.parentNode.closest('.pass-again-inline') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), rs, i;
      while (w.nextNode()) { r.selectNodeContents(w.currentNode); rs = r.getClientRects(); for (i = 0; i < rs.length; i++) { a = Math.min(a, rs[i].top); z = Math.max(z, rs[i].bottom); } }
      return z > a ? z - a : 0;
    }
    function fits() { return Math.max(textH(), txt.scrollHeight * 0) <= sign.getBoundingClientRect().height - 8 * sc - 6; }
    for (px = hi; px >= lo; px--) { sign.style.setProperty('--qfs', px + 'px'); if (fits()) return; }
    sign.classList.add('grow');   // still too long at the smallest readable size: the card grows downward over the field
  }
  // portrait-stack: put #banner (inning call-out, hit banners) on the visible field, centred horizontally,
  // in the grass between the top of the field band (y0P) and the pitcher's head.
  function portraitBanner(game, park, sP, y0P) {
    var kP = (parseFloat(sP.width) || 0) / 1360; if (!(kP > 0)) return;
    var left = parseFloat(sP.left) || 0, top = parseFloat(sP.top) || 0;
    var visL = Math.max(0, -left), visR = Math.min(parseFloat(sP.width), game.offsetWidth - left);
    var bandTop = y0P - top;                       // top of the visible field band, in park px
    var pitcher = $('#pitcherG'), headY = null;
    if (pitcher) { var pr = pitcher.getBoundingClientRect(), kr = park.getBoundingClientRect(), sc = wideScale();
      if (pr.height > 0) headY = (pr.top - kr.top) / sc; }
    var u = Math.min(parseFloat(sP.width), parseFloat(sP.height) * 16 / 9) / 100 || 8;
    var bh = u * 6.2;                               // banner text height in park px
    var y = bandTop + 6;
    if (headY !== null && headY - bandTop > bh + 10) y = bandTop + (headY - bandTop - bh) / 2;
    park.style.setProperty('--bbp-banL', visL + 'px');
    park.style.setProperty('--bbp-banW', Math.max(80, visR - visL) + 'px');
    park.style.setProperty('--bbp-banTop', Math.max(0, y) + 'px');
  }
  function wideFit() {
    if (wGuard) return; wGuard = true;
    try {
      var game = $('#game'), park = $('#park'), sb = $('#sboard');
      if (!game || !park || !sb) return;
      if (!wideOn() && !portraitOn()) { wideOff(); return; }
      if (portraitOn()) {
        document.documentElement.classList.add('bbw-on');
        document.documentElement.classList.remove('bbw-keys');
        if (sb.parentNode !== game) game.appendChild(sb);
        var topP = game.querySelector('.top'), cardsP = $('#cards');
        var WP = game.offsetWidth, HP = game.offsetHeight; if (!WP || !HP) return;
        var readP = document.body.classList.contains('passage-read');
        var cardsH = cardsP ? cardsP.offsetHeight : 170;
        var barBP = topP ? topP.offsetHeight : 150;
        document.documentElement.style.setProperty('--bbw-cardsH', cardsH + 'px');
        document.documentElement.style.setProperty('--bbw-topH', barBP + 'px');
        // portrait-stack: keep a row under the question card for the Starlight Derby banner
        var derby = document.querySelector('.sl-game-banner.sl-slugger'), derbyH = 0;
        if (derby && !readP) { var dr = derby.getBoundingClientRect(); if (dr.height > 0 && getComputedStyle(derby).display !== 'none') derbyH = derby.offsetHeight + 12; }
        document.documentElement.style.setProperty('--bbp-derby', derbyH + 'px');
        var y0P = barBP + 4 + derbyH, y1P = HP - (readP ? 0 : cardsH + 22);
        // Leave room for the batter's feet even with tall picture clues.
        var kP = Math.min(WP / 780, Math.max(1, y1P - y0P) / 474); if (!(kP > 0)) return;
        var cyP = (y0P + y1P) / 2, sP = park.style;
        sP.width = (1360 * kP) + 'px'; sP.height = (765 * kP) + 'px';
        // Keep the plate slightly left of centre, clear of the right-hand score.
        sP.left = (WP * .455 - (800 - 120) * kP) + 'px'; sP.top = (cyP - (515 - 66) * kP) + 'px';
        portraitBanner(game, park, sP, y0P);
        return;
      }
      document.documentElement.classList.add('bbw-on');
      if (sb.parentNode !== game) game.appendChild(sb);
      var top = game.querySelector('.top'), cards = $('#cards'), keys = $('#keys');
      // laptop: keep the keyboard hint row under the answers when the stage is tall enough to spare it
      var keysOn = !!keys && window.innerHeight >= 680 && !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      document.documentElement.classList.toggle('bbw-keys', keysOn);
      wideCards(); wideQuestion();
      var W = game.offsetWidth, H = game.offsetHeight; if (!W || !H) return;
      var read = document.body.classList.contains('passage-read');
      document.documentElement.style.setProperty('--bbw-cardsH', cards.offsetHeight + 'px');
      var barB = parseFloat(window.getComputedStyle(top).height) || top.offsetHeight;
      var y0 = barB - 4, y1 = H - (read ? 0 : cards.offsetHeight + 22) - (keysOn ? (keys.offsetHeight || 30) : 0);
      // the scene band that must stay visible: x 360-1240 (fielders), y 292-735 (centre fielder's head to home plate)
      var k = Math.min(W / 880, (y1 - y0) / 443); if (!(k > 0)) return;
      var cy = (y0 + y1) / 2, s = park.style;
      s.width = (1360 * k) + 'px'; s.height = (765 * k) + 'px';
      s.left = (W / 2 - (800 - 120) * k) + 'px'; s.top = (cy - (513.5 - 66) * k) + 'px';
    } finally { wGuard = false; }
  }
  window.__bbWideFit = wideFit;
  window.addEventListener('resize', function () { wideFit(); setTimeout(wideFit, 60); });
  wideFit(); setTimeout(wideFit, 300);
  // portrait-stack: the question card grows when the hit / bonus tag or a visual appears, and the Starlight
  // Derby banner arrives after load; refit so the banner row and the field follow the card's bottom edge.
  if (window.ResizeObserver) {
    var pTop = $('#game .top');
    var fieldObserver = new ResizeObserver(function () { if (portraitOn()) wideFit(); });
    if (pTop) fieldObserver.observe(pTop);
    if ($('#cards')) fieldObserver.observe($('#cards'));
  }
  if (window.MutationObserver) new MutationObserver(function () { if (portraitOn()) wideFit(); }).observe(document.body, { childList: true });
  // design1: keep the friend's speech bubble above the answer cards in landscape (baseball.css uses --bbCardsTop)
  (function () { var cs = document.getElementById('cards'); if (!cs) return;
    function upd() { var t = cs.getBoundingClientRect().top; if (t > 0) document.documentElement.style.setProperty('--bbCardsTop', Math.round(t) + 'px'); } fitCards();
    upd(); window.addEventListener('resize', upd); if (window.ResizeObserver) new ResizeObserver(upd).observe(cs); setInterval(upd, 1000); })();
})(window.Arcade);
