/* Picnic Pals - Moon Picnic (moon-1215) rules: tracks, levels, rounds, places, trips. No drawing (moon.js draws).
   Tracks (A.Age): toddler mode = 'tod' (one big star, each tap adds fuel, 6 taps fill the rocket, no levels);
   PreK/K and age not set = 'little' (picture + word tiles, Progress id 'moonk', levels 0-3);
   1st grade and up = 'read' (word-only tiles, planet facts + read-aloud stories, Progress id 'moon', levels 0-5).
   Levels use the shared step rule (js/core/progress.js: A.Progress.start / ask / answer / endRound), so they carry over between visits.
     little 0: name the picture, 2 choices (easy tiles) - 1: 3 choices, all 14 tiles - 2: 4 choices, about 1 in 4 a simple fact
            3: 4 choices, about half simple facts ("Which one gives us light in the daytime?")
     read   0: tier-1 facts, 1st-grade stories - 1: tiers 1-2 - 2: tier 2 - 3: tiers 2-3, 2nd-grade stories - 4: tier 3 - 5: tiers 3-4
     A new reader starts at 0 (age 6) or 3 (age 7+). 2 misses in a row: the next question has one fewer choice (min 2).
   A round = 8 fuel answers. A miss never drains fuel; the kid tries again (first tries only count for levels).
     read, 1st-grade stories: fact fact STORY(1) fact fact STORY(1) fact fact. 2nd-grade: fact STORY(2) fact fact STORY(2) fact.
   Places: the Moon from the start; Mars opens after 3 Moon trips. The first trip to each place earns its sticker (rewards.js moon_*).
   Save: p.games.moon = { trips: { moon, mars }, rounds, last, seenF: [], seenS: [], firstRight, answers }. */
(function (A) {
  'use strict';
  var D = A.MoonData, FUEL = 8, TOD_TAPS = 6;
  var LV = { little: { id: 'moonk', min: 0, max: 3 }, read: { id: 'moon', min: 0, max: 5 } };
  var TIERS = [[1], [1, 2], [2], [2, 3], [3], [3, 4]];
  var rand = Math.random;
  function pick(a) { return a[Math.floor(rand() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function data(p) {
    var g = p.games || (p.games = {}), d = g.moon;
    if (!d || typeof d !== 'object') d = g.moon = {};
    if (!d.trips || typeof d.trips !== 'object') d.trips = {};
    D.PLACES.forEach(function (pl) { d.trips[pl.id] = +d.trips[pl.id] || 0; });
    if (!Array.isArray(d.seenF)) d.seenF = []; if (!Array.isArray(d.seenS)) d.seenS = [];
    d.rounds = +d.rounds || 0; d.last = d.last || 'moon';
    return d;
  }
  function track(p) {
    if (A.toddler && A.toddler(p)) return 'tod';
    var b = A.Age && A.Age.band ? A.Age.band(p) : 'none';
    return (b === 'g1' || b === 'g2' || b === 'g3') ? 'read' : 'little';
  }
  function startLevel(p, tr) { if (tr !== 'read') return 0; var b = A.Age.band(p); return b === 'g1' ? 0 : 3; }
  // which places are open (never the closed ones: they are not shown at all)
  function places(p) {
    var d = data(p);
    return D.PLACES.filter(function (pl) { return !pl.after || (d.trips[pl.after] || 0) >= pl.trips; }).map(function (pl) { return pl.id; });
  }
  function placeName(id) { var f = D.PLACES.filter(function (x) { return x.id === id; })[0]; return f ? f.name : id; }

  /* a session starts: the break warm-up and a first-visit start level */
  function begin(p) {
    var tr = track(p), L = LV[tr]; if (!L || !A.Progress) return { track: tr, lvl: 0 };
    var had = !!(p.prog && p.prog.games && p.prog.games[L.id]);
    if (!A.Progress.DEF[L.id]) A.Progress.DEF[L.id] = { min: L.min, max: L.max, start: 0, seed: function () { return null; } };
    if (!had) A.Progress.sync(p, L.id, startLevel(p, tr));
    var s = A.Progress.start(p, L.id);
    return { track: tr, lvl: s.lvl, warm: s.warm };
  }

  /* ---------------- questions ---------------- */
  function seen(list, id, n) { var i = list.indexOf(id); if (i >= 0) list.splice(i, 1); list.push(id); if (list.length > n) list.splice(0, list.length - n); }
  function lookAlike(a, b) { return D.LOOK.some(function (pr) { return (pr[0] === a && pr[1] === b) || (pr[0] === b && pr[1] === a); }); }
  // never-seen questions first; once every question in the pool has been seen, the ones seen longest ago come first,
  // so a question is not asked again straight after the last round (the seen list remembers more ids than most pools hold)
  function freshPick(pool, seenList, avoid) {
    var fresh = pool.filter(function (x) { return seenList.indexOf(x.id) < 0 && avoid.indexOf(x.id) < 0; });
    if (fresh.length) return pick(fresh);
    var rest = pool.filter(function (x) { return avoid.indexOf(x.id) < 0; });
    if (!rest.length) rest = pool;
    var oldest = Math.min.apply(null, rest.map(function (x) { return seenList.indexOf(x.id); }));
    var old = rest.filter(function (x) { return seenList.indexOf(x.id) === oldest; });
    if (old.length < 2 && rest.length > 2) {   // a small pool: also allow the next-oldest, so the order is not fixed
      var next = Math.min.apply(null, rest.filter(function (x) { return seenList.indexOf(x.id) > oldest; }).map(function (x) { return seenList.indexOf(x.id); }));
      old = old.concat(rest.filter(function (x) { return seenList.indexOf(x.id) === next; }));
    }
    return pick(old);
  }
  // little track: one question at level lv with n choices
  function littleQ(p, lv, n, used) {
    var d = data(p), factP = lv >= 3 ? .5 : lv >= 2 ? .25 : 0;
    if (rand() < factP) {
      var f = freshPick(D.LITTLE, d.seenF, used); seen(d.seenF, f.id, 30);
      // wrong choices: none that looks like the answer, and no two that look like each other (e.g. Uranus and Neptune)
      var wr = [], cand = shuffle(f.w.filter(function (w) { return !lookAlike(w, f.a); })), c;
      for (c = 0; c < cand.length && wr.length < n - 1; c++) if (!wr.some(function (x) { return lookAlike(x, cand[c]); })) wr.push(cand[c]);
      for (c = 0; c < cand.length && wr.length < n - 1; c++) if (wr.indexOf(cand[c]) < 0) wr.push(cand[c]);   // only if there is no other choice
      return { kind: 'fact', id: f.id, q: f.q, say: f.q, a: f.a, choices: shuffle([f.a].concat(wr)).map(tileChoice), hint: f.hint, pics: true };
    }
    var pool = D.TILES.filter(function (t) { return lv === 0 ? t.easy : true; });
    var t = freshPick(pool.map(function (x) { return { id: 'n_' + x.id, t: x }; }), d.seenF, used).t; seen(d.seenF, 'n_' + t.id, 30);
    var others = shuffle(pool.filter(function (x) { return x.id !== t.id && !lookAlike(x.id, t.id); }));
    var ch = [t.id], k;
    for (k = 0; k < others.length && ch.length < n; k++) if (!ch.some(function (c) { return lookAlike(c, others[k].id); })) ch.push(others[k].id);
    return { kind: 'name', id: 'n_' + t.id, q: 'Tap ' + t.word + '!', say: 'Tap ' + t.word + '!', a: t.id, choices: shuffle(ch).map(tileChoice), hint: t.hint, pics: true };
  }
  function tileChoice(id) { return { id: id, word: D.TILE[id].word, pic: id }; }
  function factQ(p, lv, n, used) {
    var d = data(p), tiers = TIERS[Math.max(0, Math.min(5, lv))];
    var pool = D.FACTS.filter(function (f) { return tiers.indexOf(f.t) >= 0; });
    var f = freshPick(pool, d.seenF, used); seen(d.seenF, f.id, 30);
    var wr = shuffle(f.w).slice(0, n - 1);
    return { kind: 'fact', id: f.id, q: f.q, say: f.q, a: f.a, choices: shuffle([f.a].concat(wr)).map(function (w) { return { id: w, word: w }; }), hint: f.hint, pics: false };
  }
  function storyFor(p, grade, used) {
    var d = data(p), pool = D.STORIES.filter(function (s) { return s.g === grade; });
    var s = freshPick(pool, d.seenS, used); seen(d.seenS, s.id, 14);
    return s;
  }
  function storyQ(s, i, n) {
    var x = s.qs[i], wr = shuffle(x.w).slice(0, Math.max(1, n - 1));
    return { kind: 'story', id: s.id + '_' + i, story: s.id, q: x.q, say: x.q, a: x.a, choices: shuffle([x.a].concat(wr)).map(function (w) { return { id: w, word: w }; }), hint: x.hint, pics: false, why: x.why };
  }

  /* ---------------- a round ---------------- */
  function newRound(p, place) {
    var tr = track(p), d = data(p), R = { track: tr, place: place || d.last || 'moon', fuel: 0, need: tr === 'tod' ? TOD_TAPS : FUEL, taps: 0,
      slots: [], idx: 0, used: [], first: 0, answered: 0, ease: false, story: null, storyQ: 0, done: false, misses: 0 };
    if (tr === 'read') {
      var lv = A.Progress ? A.Progress.level(p, LV.read.id) : 0, g = lv >= 3 ? 2 : 1;
      R.storyGrade = g;
      R.slots = g === 1 ? ['f', 'f', 's', 'f', 'f', 's', 'f', 'f'] : ['f', 's', 'f', 'f', 's', 'f'];
    } else if (tr === 'little') R.slots = ['q', 'q', 'q', 'q', 'q', 'q', 'q', 'q'];
    return R;
  }
  // what comes next: { type: 'q', q } or { type: 'story', story } or null when the rocket is full
  function next(p, R) {
    if (R.fuel >= FUEL || R.track === 'tod') return null;
    var L = LV[R.track], ask = A.Progress ? A.Progress.ask(p, L.id) : { lvl: 0 }, lv = ask.lvl;
    if (R.story && R.storyQ < R.story.qs.length) { var q0 = storyQ(R.story, R.storyQ, R.ease ? 2 : 3); R.storyQ++; R.cur = q0; return { type: 'q', q: q0, lvl: lv }; }
    R.story = null;
    var slot = R.slots[R.idx++]; if (!slot) slot = R.track === 'read' ? 'f' : 'q';
    var q;
    if (slot === 's') { var g = R.storyGrade || 1; R.story = storyFor(p, g, R.used); R.storyQ = 0; R.used.push(R.story.id); return { type: 'story', story: R.story, lvl: lv }; }
    if (R.track === 'little') { var n = [2, 3, 4, 4][Math.max(0, Math.min(3, lv))]; if (R.ease) n = Math.max(2, n - 1); q = littleQ(p, lv, n, R.used); }
    else q = factQ(p, lv, R.ease ? 2 : 3, R.used);
    R.used.push(q.id); R.cur = q; R.ease = false;
    return { type: 'q', q: q, lvl: lv };
  }
  /* a tap on a choice. firstTry: no miss on this question yet. Returns { ok, fuel, full, change } */
  function answer(p, R, choiceId, firstTry) {
    var q = R.cur, ok = !!q && choiceId === q.a, out = { ok: ok, fuel: R.fuel, full: false, change: null };
    if (!q) return out;
    if (firstTry) {
      var L = LV[R.track];
      R.answered++; if (ok) R.first++;
      if (A.Progress && L) { var res = A.Progress.answer(p, L.id, ok); out.change = res.change; if (res.ease) R.ease = true; }
      // sticker-book evidence (first tries only): space facts and pictures -> Our World / Science; story questions -> Reading stories
      try { if (A.Book && !p.guest) { if (q.kind === 'story') A.Book.tally(p, 'comprehension', ok); else A.Book.munchBoard(p, { lib: 'moon-sci-space' }, ok); } } catch (e) {}
      var d = data(p); d.answers = (d.answers || 0) + 1; if (ok) d.firstRight = (d.firstRight || 0) + 1;
    }
    if (!ok) R.misses++;
    if (ok) { R.fuel = Math.min(FUEL, R.fuel + 1); R.cur = null; }
    out.fuel = R.fuel; out.full = R.fuel >= FUEL;
    return out;
  }
  // toddler: one tap on the big star (6 taps fill the 8 segments: 1 3 4 5 7 8)
  function todTap(R) { if (R.fuel >= FUEL) return { fuel: R.fuel, full: true }; R.taps++; R.fuel = Math.min(FUEL, Math.round(R.taps * FUEL / TOD_TAPS)); return { fuel: R.fuel, full: R.fuel >= FUEL }; }
  /* the rocket landed: count the trip. Returns { place, firstVisit, opened: [new place ids], stars } */
  function trip(p, R) {
    var d = data(p), before = places(p), pl = R.place, first = !(d.trips[pl] > 0);
    d.trips[pl] = (d.trips[pl] || 0) + 1; d.rounds++; d.last = pl;
    if (A.Progress && LV[R.track]) A.Progress.endRound(p, LV[R.track].id);
    var after = places(p), opened = after.filter(function (x) { return before.indexOf(x) < 0; });
    var stars = R.track === 'tod' ? 1 : 1 + (R.first >= 6 ? 1 : 0);
    R.done = true;
    return { place: pl, firstVisit: first, opened: opened, stars: stars };
  }
  A.Moon = { FUEL: FUEL, TOD_TAPS: TOD_TAPS, LV: LV, TIERS: TIERS, data: data, track: track, startLevel: startLevel, places: places, placeName: placeName, begin: begin,
    newRound: newRound, next: next, answer: answer, todTap: todTap, trip: trip, littleQ: littleQ, factQ: factQ, storyQ: storyQ, lookAlike: lookAlike,
    _rand: function (f) { rand = f || Math.random; } };
})(window.Arcade || (window.Arcade = {}));
