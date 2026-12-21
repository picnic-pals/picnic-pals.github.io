/* Picnic Pals — Mochi Munch story mode: "Picnic Island" journey data, scoring and high scores (no DOM here).
   The island has one themed area per math skill (in curriculum order) and two stops per area (skill level 1, level 2),
   so a full journey visits every level. Two paths keep it fair for different ages:
     Big Steps    — each stop plays its own level (level 1 then level 2).
     Little Steps — both stops in an area play the easier level, with fewer snacks; the timer pace is relaxed by age as usual.
   Adapts: after two tries that don't pass, a stop becomes a "helper" stop (fewer snacks, more time).
   Score per stop: 100 per snack + up to 200 for accuracy + time bonus (5 per second left, max 300; 100 flat with the timer off) + 150 if perfect.
   A journey's score adds up as you pass each new stop; the best journey per kid feeds the family high-score board. */
(function (A) {
  'use strict';
  var AREAS = [
    { id: 'meadow', skill: 'count10', name: 'Counting Cornfield', emoji: '🌽', friend: 'strawberry', bg: '#bff0b0', x: 12, y: 74,
      beat: "Hi, I'm Jammy! The star-snacks landed in the corn. Let's count and find them!" },
    { id: 'cliffs', skill: 'compare', name: 'Compare Berry Beach', emoji: '🏖️', friend: 'carrot', bg: '#e8d6c0', x: 24, y: 50,
      beat: 'Crunch here! On Berry Beach, big and small numbers are hiding in the sand. Which one is bigger?' },
    { id: 'beach', skill: 'add10', name: 'Add-Up Broccoli Woods', emoji: '🥦', friend: 'blueberry', bg: '#ffe9a8', x: 18, y: 24,
      beat: "Boing! I'm Bloop. The wind blew snacks under the broccoli trees. Let's add them up!" },
    { id: 'woods', skill: 'sub10', name: 'Take-Away Muffin Town', emoji: '🧁', friend: 'corn', bg: '#a8dca0', x: 38, y: 14,
      beat: "Hee hee! I'm Niblet. The squirrels nibbled some snacks. Take away and see what's left!" },
    { id: 'grove', skill: 'make10', name: 'Make-Ten Pancake Peaks', emoji: '🥞', friend: 'grapes', bg: '#c9f0c0', x: 52, y: 34,
      beat: "I'm Vinnie. The pancake gate only opens for numbers that make ten together!" },
    { id: 'town', skill: 'teen', name: 'Teen Cocoa Volcano', emoji: '🌋', friend: 'carrot', bg: '#ffd9c7', x: 48, y: 62,
      beat: 'Welcome to the cocoa volcano! Every number here is ten and some more.' },
    { id: 'caves', skill: 'missing', name: 'Mystery Melon Bay', emoji: '🍉', friend: 'blueberry', bg: '#d6cdea', x: 64, y: 80,
      beat: 'Ooh, a mystery at Melon Bay! A number is missing. Can you find the hidden one?' },
    { id: 'bay', skill: 'add20', name: 'Big Sum Lolly Lighthouse', emoji: '🍭', friend: 'strawberry', bg: '#b8e2ff', x: 80, y: 66,
      beat: 'The lolly lighthouse keeps lots of snacks. Time for bigger adding!' },
    { id: 'volcano', skill: 'sub20', name: 'Take-Away Apple Grove', emoji: '🍎', friend: 'corn', bg: '#ffc9b0', x: 76, y: 38,
      beat: 'So many apples! Take away big numbers to help the apple trees rest.' },
    { id: 'lighthouse', skill: 'evenodd', name: 'Even-Odd Cookie Caves', emoji: '🍪', friend: 'grapes', bg: '#e3dcff', x: 88, y: 14,
      beat: 'The cookie caves echo even, odd, even, odd. This is the last area!' }
  ];
  // World / place names (placeholders from art/theme/README.md; change them here). The map and menus read these.
  var WORLD = 'Picnic Island', FESTIVAL = 'Picnic Party';
  var PROLOGUE = 'Oh no! A big wind blew the star-snacks all over ' + WORLD + '. Help Jammy and friends find them before the ' + FESTIVAL + ' tonight!';
  var FINALE = 'You found every star-snack! Jammy, Crisp, Niblet and Bloop say thank you. The ' + FESTIVAL + ' can begin. Hooray for you!';
  var STOPS = [];
  AREAS.forEach(function (a, ai) { [0, 1].forEach(function (lv) { STOPS.push({ i: STOPS.length, area: a, ai: ai, lv: lv, n: STOPS.length + 1 }); }); });
  // Plug-in point: add an area (one skill, two stops) before games/munch/map.js loads, e.g. for a new subject skill.
  // area: { id, skill (a skill id registered with A.Curriculum), name, emoji, friend (blob id), bg, x, y (0–100 map position), beat }
  // The map lays out stops along the trail in AREAS order; give the area voice lines area_<id> and beat_<id> for the built-in voice.
  // Side areas ({side: true, stops: [skill ids]}) are a little trip off the main trail: one stop per skill, open from the start
  // (each stop opens when the one before it is passed), not part of the journey score. Add them after every main area, so
  // saved progress (stops are saved by index) never moves.
  function addArea(area) {
    var ai = AREAS.length; AREAS.push(area);
    if (area.side) (area.stops || [area.skill]).forEach(function (sk, k) { STOPS.push({ i: STOPS.length, area: area, ai: ai, lv: k, k: k, n: k + 1, skill: sk, side: true }); });
    else [0, 1].forEach(function (lv) { STOPS.push({ i: STOPS.length, area: area, ai: ai, lv: lv, n: STOPS.length + 1 }); });
    return area;
  }
  function mainCount() { var n = 0; STOPS.forEach(function (s) { if (!s.side) n++; }); return n; }
  function isSide(i) { return !!(STOPS[i] && STOPS[i].side); }
  function passedAny(p, i) { var s = data(p); return ['big', 'little'].some(function (pa) { var r = s.stops[pa + ':' + i]; return r && r.passed; }); }
  // can this stop be played now? main trail: up to the first unpassed stop; side trip: its first stop, then each one after a pass
  function playable(p, i) {
    var st = STOPS[i]; if (!st) return false;
    if (!st.side) return i <= unlockedTo(p);
    return st.k === 0 || passedAny(p, i - 1) || passedAny(p, i);
  }
  var PATHS = { little: { id: 'little', name: 'Little Steps', emoji: '🐣' }, big: { id: 'big', name: 'Big Steps', emoji: '🚀' } };

  // mixV 1 (2026-10-22, game mix): nothing in old saves moves. Stops are still saved by index and path, so passed stops stay
  // passed. Each stop's game comes from gameOf(), worked out from the player id, so an old save gets its mix with no rewrite.
  function data(p) { var s = p.story || (p.story = {}); if (!s.stops) s.stops = {}; if (!s.seen) s.seen = {}; if (!s.challenges) s.challenges = {}; if (!s.mixV) s.mixV = 1; if ((s.placeV || 0) < 2) unplace(s); return s; }
  // v2p1a migration: stops that were only "placed" (passed by the old placeAtLevel, never played) on a path whose journey has
  // not really started (no stop on it played yet) are taken back, so that journey starts at stop 1 like everyone's. A journey
  // already under way keeps its placed stops (nothing that was played ever moves). Idempotent (s.placeV = 2).
  function unplace(s) {
    s.placeV = 2;
    ['big', 'little'].forEach(function (pa) {
      var pre = pa + ':', keys = Object.keys(s.stops).filter(function (k) { return k.indexOf(pre) === 0; });
      var played = keys.some(function (k) { var r = s.stops[k]; return r.plays > 0 || (r.passed && !r.placed); });
      if (played) return;
      var n = 0; keys.forEach(function (k) { if (s.stops[k].placed) { delete s.stops[k]; n++; } });
      if (n && s.run && s.run.path === pa && !s.run.done && !s.run.score) s.run.stop = 0;
    });
  }

  /* ---------- game mix (owner, 2026-10-22: "the levels should be random… automatically, so the user's not picking") ----------
     Each stop plays Picnic Munch or Snack Slugger, picked for the kid (never a choice), and it is the same every time:
       · a seeded pick per player and stop (hash of player id + stop index), so replays, reloads and new journeys never reroll it
       · 30% raw chance of Slugger on a free stop; never 3 of the same game in a row on a trail (the 3rd one flips)
       · stop 1 of every trail (main trail, each side trip) and the last main stop (the finale) are always Munch
       → about 60% Munch / 40% Slugger on the main trail
     Friend challenges stay Munch (they are timed snack-munching races). Tiny Picnic is not in the mix: toddlers never see the
     story map (the hub hides Picnic Munch in toddler mode). */
  var GAMES = { munch: { id: 'munch', icon: '🍓', label: 'Munch' }, slugger: { id: 'slugger', icon: '⚾', label: 'Slugger' }, stand: { id: 'stand', icon: '🍋', label: 'Stand' }, bubble: { id: 'bubble', icon: '🫧', label: 'Bubbles' } };
  var SLUG_P = 0.3, mixCache = {};
  function seed01(str) { var x = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    x ^= x >>> 13; x = Math.imul(x, 0x5bd1e995) >>> 0; x ^= x >>> 15; return (x >>> 0) / 4294967296; }
  function trailOf(st) { return st.side ? 'side:' + st.ai : 'main'; }
  function gameMix(p) {
    var id = String((p && (p.id || p.name)) || 'player'), key = id + '#' + STOPS.length; if (mixCache[key]) return mixCache[key];
    var out = [], last = {}, M = mainCount();
    STOPS.forEach(function (st, i) {
      var tr = trailOf(st), prev = last[tr] || [], t;
      if (prev.length === 0 || (!st.side && i === M - 1)) t = 'munch';
      else {
        t = seed01(id + '|' + i) < SLUG_P ? 'slugger' : 'munch';
        if (prev.length >= 2 && prev[prev.length - 1] === t && prev[prev.length - 2] === t) t = t === 'munch' ? 'slugger' : 'munch';
        // the one before the (always Munch) finale: no Munch-Munch-Munch at the end
        if (!st.side && i === M - 2 && t === 'munch' && prev[prev.length - 1] === 'munch') t = 'slugger';
      }
      prev.push(t); last[tr] = prev; out.push(t);
    });
    return (mixCache[key] = out);
  }
  /* stand1 (2026-10-28): the Lemonade Stand is a possible stop type. It only takes a stop that would be Munch, never stop 1 of a
     trail, the finale, a side trip or two stands in a row (~20% of the free Munch stops). Nothing already played moves: the
     choice is made once for a stop that has never been played on either path and kept in s.gm (old saves keep every played
     stop's game; mixV stays 1). Never for toddlers (they never see the map). */
  var STAND_P = 0.2;
  function playedAny(s, i) { return ['big', 'little'].some(function (pa) { var r = s.stops[pa + ':' + i]; return r && (r.plays > 0 || r.passed); }); }
  function standOk(p, i, base) {
    var st = STOPS[i]; if (!p || base !== 'munch' || !st || st.side || !A.Stand || (A.toddler && A.toddler(p))) return false;
    var M = mainCount(); if (i === 0 || i >= M - 1) return false;
    return seed01(String(p.id || p.name || 'player') + '|stand|' + i) < STAND_P;
  }
  function gameOf(p, i) {
    var base = gameMix(p)[i] || 'munch'; if (!p || !p.story) return base;
    var s = data(p), gm = s.gm || (s.gm = {});
    if (gm[i] == null) {
      if (playedAny(s, i)) return base;   // played before the stand existed: keep its game
      gm[i] = standOk(p, i, base) && !(gm[i - 1] === 1) ? 1 : 0;
    }
    if (gm[i]) return 'stand';
    return bubbleOf(p, s, i, base);
  }
  /* bubble1 (2026-10-29): Bubble Pop takes about the same share (~20%) of the Munch stops the stand did not take: never stop 1,
     the finale, a side trip, a stand stop or right after another Bubble stop. Memoized separately (s.gb) so stops decided before
     Bubble Pop existed can still become one, but only while never played; a played stop never changes. Never for toddlers. */
  var BUBBLE_P = 0.2;
  function bubbleOf(p, s, i, base) {
    var gb = s.gb || (s.gb = {});
    if (gb[i] != null) return gb[i] ? 'bubble' : base;
    if (playedAny(s, i)) return base;
    var st = STOPS[i], M = mainCount();
    var ok = base === 'munch' && st && !st.side && A.Bubble && !(A.toddler && A.toddler(p)) && i > 0 && i < M - 1 && !(s.gm && s.gm[i - 1] === 1) && !(gb[i - 1] === 1) &&
      seed01(String(p.id || p.name || 'player') + '|bubble|' + i) < BUBBLE_P / (1 - STAND_P);
    gb[i] = ok ? 1 : 0; return ok ? 'bubble' : base;
  }
  // a Snack Slugger stop (slugger2, 2026-10-22): the stop's skill and level, 2 innings (wrong answer = an out, 3 outs an
  // inning; 4 at age 4 and under), goal = RUNS: 5 (design2: 6 at age 5 and 8 at 4 and under, where right answers are never caught; 4 outs at 4 and under), one fewer
  // on a "helper" stop after two misses. Sim (_test/slugger2-test.js): cleared ~80% at 80% accuracy (age 5-6), ~30% at 60%.
  function sluggerConfig(p, i) {
    // after9: ONE big inning with 4 outs at every age (was 2 innings, 3 outs / 4 at 4 and under: an 80% kid cleared 94-99%
    // and a 65% kid 67-85% on the first try). Goal 8 runs at 5 and under (no fly-outs there), 6 at 6+; a helper stop (after
    // two tries that didn't clear) is 2 runs fewer. Sim (_review/after9/sim/story-sim.js): first try ~80% kid 75-85%, 65% kid ~45%.
    // batch1 (2026-10-31, parent pick): 2 innings x 3 outs like the real game, "5 runs, switch sides" in each inning, goal 7
    // runs at 6+ and 8 at 5 and under (no fly-outs there); helper stop 2 fewer. Sim: _test/slugger2-test.js "story pass" column
    var c = A.Story.config(p, i), goal = A.Age && A.Age.preReader(p) ? 9 : 7;   // batch1 fix: 9 (was 8) at 5 and under so an 80% kid clears ~85%, not 91% (target 60-90%)
    if (c.helper) goal = Math.max(3, goal - 2);
    c.game = 'slugger'; c.innings = 2; c.outs = 3; c.mercy = 5; c.goal = goal; c.goalText = 'Score ' + goal + ' runs'; return c;
  }

  /* ---------- friend challenges: beat an area's challenge level under a target time to unlock a new blob ----------
     The challenge opens once both stops of its area are passed (on either path). Win = munch every snack before the clock
     runs out with at most 1 oops. Target time is tuned per skill (≈60% of the normal per-snack time) and scaled like the
     normal timer: Little Steps uses the easier level + fewer snacks, and the timer pace (Relaxed for age 5 and under) applies. */
  // the four challenge friends are the first four friends in the unlock ladder (art/foods/cast.json), as the old Clem, Dewdrop, Pickle, Nova were
  var CH = [
    { area: 'cliffs', blob: 'mochi', hi: "Hi hi! I'm Dora Dumpling! Squishy hugs for everyone! Let's munch some snacks together!" },
    { area: 'beach', blob: 'banana', hi: "Woo hoo! I'm Peel! Let's go bananas and munch together!" },
    { area: 'woods', blob: 'pear', hi: "Hello, I'm Petey Pear. We make a great pair! Let's be friends." },
    { area: 'grove', blob: 'carrot', hi: "Crunch time! I'm Crunch! Ready, set, go! Let's run and munch together!" }
  ];
  var CH_PER = { count10: [9, 10], compare: [10, 11], add10: [11, 12], sub10: [12, 13], make10: [12, 13], teen: [10, 11], missing: [13, 14], add20: [13, 14], sub20: [14, 15], evenodd: [9, 10] };
  var PACE = { relaxed: 1.4, normal: 1, speedy: 0.75 };
  function paceOf(p) { var x = p.timerPace; if (!x || x === 'auto') x = A.Age.preReader(p) ? 'relaxed' : 'normal'; return x; }
  CH.forEach(function (c) { c.ai = AREAS.findIndex(function (a) { return a.id === c.area; }); c.a = AREAS[c.ai]; });
  function chFor(blob) { return CH.filter(function (c) { return c.blob === blob; })[0] || null; }
  function chConfig(p, k) {
    var c = CH[k], little = path(p) === 'little', lv = little ? 0 : 1, nOk = little ? 5 : 7, sid = c.a.skill;   // challenges stay on the area's own skill (a timed race on a fluent skill; design1 lifts only the stops)
    var secs = (8 + (CH_PER[sid] || [12, 13])[lv] * .6 * nOk) * PACE[paceOf(p)] * (A.Age.little(p) ? 1.15 : 1);
    return { k: k, ch: c, skill: sid, level: lv, nOk: nOk, target: Math.max(25, Math.round(secs / 5) * 5), maxWrong: 1 };
  }
  function chOpen(p, k) { var c = CH[k], s = data(p); return [c.ai * 2, c.ai * 2 + 1].every(function (i) { return ['big', 'little'].some(function (pa) { var r = s.stops[pa + ':' + i]; return r && r.passed; }); }); }   // passed by playing OR by placement at the player's level (placeAtLevel)
  function chHint(p, blob) { var c = chFor(blob); if (!c) return ''; var cfg = chConfig(p, CH.indexOf(c)); return 'Beat the ' + c.a.name + ' challenge in under ' + cfg.target + ' seconds!'; }
  // record a challenge try; returns {won, firstWin, secs, newBest}
  function chRecord(p, k, r) {
    var c = CH[k], s = data(p), x = s.challenges[c.area] || (s.challenges[c.area] = { tries: 0, wins: 0, best: 0 }), cfg = chConfig(p, k);
    x.tries++; var won = !!(r.finished && r.wrong <= cfg.maxWrong && r.secs <= cfg.target), out = { won: won, secs: r.secs, target: cfg.target };
    if (won) { x.wins++; out.wins = x.wins; if (!x.best || r.secs < x.best) { out.newBest = !!x.best; x.best = Math.round(r.secs * 10) / 10; }
      if (!r.wrong) { x.perfect = (x.perfect || 0) + 1; out.perfect = true; }
      // friends are earned by MASTERING skills (js/core/rewards.js CONFIG.characters); a win here earns badges, not the friend
      var b = p.unlocks.blobs || (p.unlocks.blobs = {}); if (!A.Rewards && !b[c.blob]) { b[c.blob] = Date.now(); out.firstWin = true; } }
    return out;
  }
  function isGarden(id) { return A.GardenFriends && A.GardenFriends.isGarden && A.GardenFriends.isGarden(id); }
  function unlockAll(p) { var b = p.unlocks.blobs || (p.unlocks.blobs = {}); A.Blobs.CAST.forEach(function (c) { if (isGarden(c.id)) return; if (!b[c.id]) b[c.id] = Date.now(); }); }
  function defaultPath(p) { return A.Age.little(p) ? 'little' : 'big'; }   // Little Steps by default at 4 and under (A.Age)
  function path(p) { var s = data(p); return s.path || defaultPath(p); }
  function setPath(p, id) { var s = data(p); if (s.path === id) return; s.path = id; s.run = null; }   // a new path starts a new journey
  function stopInfo(p, i) { return data(p).stops[path(p) + ':' + i] || null; }
  function unlockedTo(p) { // highest playable stop index on the current path
    var s = data(p), n = 0, M = mainCount(); for (var i = 0; i < M; i++) { var r = s.stops[path(p) + ':' + i]; if (r && r.passed) n = i + 1; else break; }
    return Math.min(n, M - 1);
  }
  function run(p) { var s = data(p); if (!s.run || s.run.path !== path(p)) s.run = { path: path(p), stop: 0, score: 0, started: Date.now(), done: false }; return s.run; }
  function newRun(p) { var s = data(p); s.run = null; s.runs = (s.runs || 0) + 1; return run(p); }
  // what a stop plays: skill, level, number of snacks, extra time
  function config(p, i) {
    var st = STOPS[i], little = path(p) === 'little', info = stopInfo(p, i) || {}, helper = (info.fails || 0) >= 2 && !info.passed;
    // after9: Big Steps stops have 8 snacks (was 6-7; the hint-before-heart free try made 6-7 too easy for an 80% kid);
    // a helper stop (2 tries that didn't clear) now really has fewer snacks: 6 (Little Steps stays 5)
    var nBig = helper ? 6 : 8;
    if (st.side) return { skill: st.skill, level: little ? 0 : 1, nOk: little ? 5 : nBig, helper: helper, side: true, timeX: (helper ? 1.3 : 1) * (little ? 1.1 : 1) };
    var fit = fitStop(p, st.area.skill, st.lv, little);
    return { skill: fit.skill, lifted: fit.skill !== st.area.skill, capped: !!fit.capped, level: fit.level, nOk: little ? 5 : nBig, helper: helper, timeX: (helper ? 1.3 : 1) * (little ? 1.1 : 1) };
  }
  /* design1 (2026-10-22, parent-approved): the story is a multi-day journey for every age. Placement skips at most ONE area
     (PLACE_MAX_AREAS), so a 6-year-old starts near the beginning of the trail instead of at stop 15 of 20. So those early
     stops are not babyish, a main stop whose area skill is below the player's own current math skill plays the player's
     current skill instead ("lifted"; the area keeps its name, story card and friend). Once the trail reaches the player's
     skill, every stop plays its own area skill as before. */
  /* v2p1a (2026-10-25, parent-approved v2 plan): no placement skips at all (PLACE_MAX_AREAS 0): everyone starts at stop 1.
     Instead each main stop's difficulty fits the kid: think of the math ladder as steps (skill, level), e.g. Compare L1,
     Compare L2, Adding to 10 L1, ... A stop never plays BELOW the kid's current step (an easy area is "lifted" to her step) and
     never more than ONE step ABOVE it (a hard area is "capped"). Little Steps stays on the kid's own step; Big Steps plays the
     area's level, so the 2nd stop of a lifted area can be a one-step stretch. As the kid levels up, the stops follow. */
  var PLACE_MAX_AREAS = 0;
  function ladder(list) { var out = []; list.forEach(function (id, ix) { var sk = A.Curriculum.byId && A.Curriculum.byId[id], n = sk && sk.levels ? sk.levels.length : 2; for (var l = 0; l < n; l++) out.push({ id: id, ix: ix, lv: l }); }); return out; }
  function fitStop(p, sid, lv, little) {
    var cm = curMath(p), plain = { skill: sid, level: little ? 0 : lv }; if (!cm || cm.ix < 0) return plain;
    var ix = cm.list.indexOf(sid); if (ix < 0) return plain;
    var L = ladder(cm.list), kl = 0; try { kl = A.Curriculum.state(p, cm.id).level || 0; } catch (e) {}
    var find = function (i, l) { for (var k = 0; k < L.length; k++) if (L[k].ix === i && L[k].lv === l) return k; for (k = L.length - 1; k >= 0; k--) if (L[k].ix === i) return k; return 0; };
    var kOrd = find(cm.ix, kl), tOrd = ix < cm.ix ? kOrd + (little ? 0 : lv) : find(ix, little ? 0 : lv), maxOrd = Math.min(L.length - 1, kOrd + (little ? 0 : 1));
    // the one-step stretch never opens a new skill early: if the next step is a skill the kid hasn't opened yet, stay on her step
    if (maxOrd > kOrd && L[maxOrd].id !== cm.id) { var ns = null; try { ns = A.Curriculum.state(p, L[maxOrd].id); } catch (e) {} if (!ns || ns.status === 'locked') maxOrd = kOrd; }
    var o = Math.max(kOrd, Math.min(tOrd, maxOrd)), r = L[o];
    return { skill: r.id, level: r.lv, capped: o < tOrd };
  }
  function curMath(p) { var C = A.Curriculum; if (!C || !C.current || !C.list) return null; try { var list = C.list('math').map(function (k) { return k.id; }), cur = C.current(p, 'math'); return cur ? { id: cur.id, ix: list.indexOf(cur.id), list: list } : null; } catch (e) { return null; } }
  function skillFor(p, sid) {
    var cm = curMath(p); if (!cm || cm.ix < 0) return sid;
    var ix = cm.list.indexOf(sid); return ix >= 0 && ix < cm.ix ? cm.id : sid;
  }
  function scoreFor(r) { // r: {correct, wrong, finished, secsLeft, timerOn}
    var att = r.correct + r.wrong, acc = att ? r.correct / att : 0;
    var pts = { snacks: 100 * r.correct, accuracy: Math.round(200 * acc * (r.finished ? 1 : r.frac || 0)), time: 0, perfect: r.finished && r.wrong === 0 ? 150 : 0 };
    if (r.finished) pts.time = r.timerOn ? Math.min(300, Math.round(r.secsLeft) * 5) : 100;
    pts.total = pts.snacks + pts.accuracy + pts.time + pts.perfect;
    return pts;
  }
  // record a played stop; returns {pts, passed, runAdded, newBestStop, newBestRun, finale, firstPass}
  function record(p, i, r) {
    var s = data(p), key = path(p) + ':' + i, info = s.stops[key] || (s.stops[key] = { best: 0, stars: 0, passed: false, fails: 0, plays: 0 });
    var pts = scoreFor(r), passed = !!(r.finished || (r.frac >= .75 && !r.gaveUp));
    // design2: Gentle Munch can't run out of hearts or time, so a gentle stop only clears with misses <= half the snacks
    // (a "helper" stop, after 2 tries that didn't clear, allows up to one miss per snack, so a little one is never stuck)
    if (r.gentle && passed && r.wrong > (r.nOk || r.correct || 0) * ((info.fails || 0) >= 2 ? 1 : .5)) passed = false;
    var out = { pts: pts, passed: passed };
    info.plays++; out.firstPass = passed && !info.passed;
    if (passed) { info.passed = true; info.fails = 0; delete info.placed; } else info.fails = (info.fails || 0) + 1;
    if (pts.total > info.best) { out.newBestStop = info.best > 0; info.best = pts.total; }
    info.stars = Math.max(info.stars || 0, r.stars || 0);
    var R = run(p), st = STOPS[i];
    if (st.side) { if (passed && STOPS[i + 1] && STOPS[i + 1].side && STOPS[i + 1].ai === st.ai) out.sideNext = i + 1; if (passed && (!STOPS[i + 1] || STOPS[i + 1].ai !== st.ai)) out.sideDone = true; return out; }
    if (passed && !R.done && R.stop === i) {
      R.score += pts.total; R.stop++; out.runAdded = pts.total;
      if (R.stop >= mainCount()) { R.done = true; s.finished = (s.finished || 0) + 1; out.finale = true; }
      if (R.score > (s.bestRun || 0)) { out.newBestRun = (s.bestRun || 0) > 0; s.bestRun = R.score; s.bestRunAt = Date.now(); s.bestRunStops = R.stop; s.bestRunPath = R.path; }
    }
    return out;
  }
  // v2p1a (2026-10-25): every journey starts at stop 1 (nothing is pre-passed). Placement moved into config(): each stop
  // plays at the kid's own level (fitStop). Kept as a no-op so old callers (munch.js) still work.
  function placeAtLevel(p) { data(p); return 0; }
  /* The world-map place name (Berry Meadow, etc.) when Story v2 is on; otherwise the old area name. */
  function placeName(stopOrIndex) {
    var stop = typeof stopOrIndex === 'number' ? STOPS[stopOrIndex] : stopOrIndex;
    if (!stop) return '';
    var ix = stop.i != null ? stop.i : STOPS.indexOf(stop);
    try {
      if (A.Story && A.Story.ON2 && A.Story2 && A.Story2.placeOfStop) {
        var k = A.Story2.placeOfStop(ix);
        if (k >= 0 && A.Story2.PLACES[k]) return A.Story2.PLACES[k].name;
      }
    } catch (e) {}
    return (stop.area && stop.area.name) || '';
  }
  function placeIx(stopOrIndex) {
    var stop = typeof stopOrIndex === 'number' ? STOPS[stopOrIndex] : stopOrIndex;
    if (!stop) return -1;
    return stop.i != null ? stop.i : STOPS.indexOf(stop);
  }
  /* 1-based level inside the current Story2 place (Berry Meadow Level 1, not island Stop 5). 0 if unknown. */
  function placeLevel(stopOrIndex) {
    var ix = placeIx(stopOrIndex);
    if (ix < 0) return 0;
    try {
      if (A.Story && A.Story.ON2 && A.Story2 && A.Story2.placeOfStop) {
        var k = A.Story2.placeOfStop(ix), lv = k >= 0 && A.Story2.LEVELS[k];
        if (lv) { var pos = lv.indexOf(ix); if (pos >= 0) return pos + 1; }
      }
    } catch (e) {}
    var stop = typeof stopOrIndex === 'number' ? STOPS[stopOrIndex] : stopOrIndex;
    return (stop && stop.n) || 0;
  }
  function placeLevelLabel(stopOrIndex) {
    var ix = placeIx(stopOrIndex);
    try {
      if (A.Story && A.Story.ON2 && A.Story2 && A.Story2.isBoss && ix >= 0 && A.Story2.isBoss(ix)) return 'Mini boss';
    } catch (e) {}
    var n = placeLevel(stopOrIndex);
    if (A.Story && A.Story.ON2 && n) return 'Level ' + n;
    var stop = typeof stopOrIndex === 'number' ? STOPS[stopOrIndex] : stopOrIndex;
    return stop && stop.n ? ('Stop ' + stop.n) : '';
  }
  // family board: each player's best journey (all profiles on this device)
  function board(profiles) {
    return profiles.map(function (p) { var s = data(p); return { p: p, score: s.bestRun || 0, stops: s.bestRunStops || 0, path: s.bestRunPath || path(p), finished: s.finished || 0 }; })
      .sort(function (a, b) { return b.score - a.score || b.stops - a.stops || a.p.name.localeCompare(b.p.name); });
  }
  A.Story = { placeAtLevel: placeAtLevel, fitStop: fitStop, PLACE_MAX_AREAS: PLACE_MAX_AREAS, skillFor: skillFor, WORLD: WORLD, FESTIVAL: FESTIVAL, addArea: addArea, mainCount: mainCount, isSide: isSide, playable: playable, AREAS: AREAS, STOPS: STOPS, PATHS: PATHS, PROLOGUE: PROLOGUE, FINALE: FINALE, data: data, path: path, defaultPath: defaultPath, setPath: setPath,
    CH: CH, chFor: chFor, chConfig: chConfig, chOpen: chOpen, chHint: chHint, chRecord: chRecord, unlockAll: unlockAll,
    GAMES: GAMES, SLUG_P: SLUG_P, STAND_P: STAND_P, BUBBLE_P: BUBBLE_P, gameMix: gameMix, gameOf: gameOf, sluggerConfig: sluggerConfig, seed01: seed01,
    stopInfo: stopInfo, unlockedTo: unlockedTo, run: run, newRun: newRun, config: config, scoreFor: scoreFor, record: record, board: board, placeName: placeName, placeLevel: placeLevel, placeLevelLabel: placeLevelLabel };
})(window.Arcade);
