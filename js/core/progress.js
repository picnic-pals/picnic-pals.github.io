/* Picnic Pals — progress memory (progress-1213; design: _plans/progress-memory-design.md, approved by the owner 12/13).
   Saved only on this device, inside the player profile (p.prog in localStorage 'blobArcade.data'). Nothing is sent anywhere.

   1. THE SHARED STEP RULE (A.Progress.step), used by every game whose level is a simple step number:
      Spelling Basketball (stage 1-8), Snack Racers (tier 0-2), Pancake Stack Race (tier 0-3), Picnic Packer (tier 0-2),
      Grow-a-Pal Garden (step 0-2) and Food Fight (step 0-2). Only FIRST tries count.
        - step up:   5 of the last 6 first tries right, and at least 6 answers since the last change. One step at a time.
        - ease off:  2 misses in a row = the game shows a hint / an easier question. No level change.
        - step down: 3 misses in a row, or 4 of the last 6 wrong. One step, never below the game's first step.
        - come back: after a step down, 4 of the next 5 right brings the level back up.
        - a hinted right answer counts half; a hinted miss is not counted (hints never cause a step down).
   2. THE BREAK WARM-UP (A.Progress.start / ask), read when a game session starts:
        - 3-6 days since the last answer in that game: start at the saved level, the first 2 questions one step easier.
        - 7+ days: start one step below the saved level, about 1 question in 3 is a review one more step down;
          4 of the first 5 right = straight back to the saved level in the same session.
   3. NEVER: a miss or a step down never removes stars, stickers, friends, story places or the best level reached (best only
      goes up, and My Stars shows best). Nothing is given for just opening a game.
   Games with their own richer rules keep them (see KEEP below and the design note); the bubble reads their own saved state.
   Record: p.prog = { v: 1, games: { id: { lvl, best, n, rounds, recent: [1,0,.5...], since, missRun, back, lastAt, warm, log } } } */
(function (A) {
  'use strict';
  var DAY = 864e5;
  var CFG = { upWin: 6, upNeed: 5, upMin: 6, downRun: 3, downWin: 6, downWrong: 4, easeRun: 2, backWin: 5, backNeed: 4,
    shortDays: 3, longDays: 7, warmShort: 2, warmLong: 5, warmLongNeed: 4, reviewEvery: 3 };
  // games on the shared rule: min / max step, where a brand-new player starts, and the old saved field (seeded once)
  var DEF = {
    hoops: { min: 1, max: 13, start: 1, seed: function (p) { var d = p.games && p.games.hoops; return d && d.stage; } },
    racers: { min: 0, max: 2, start: 0, seed: function (p) { var d = p.games && p.games.racers; return d && d.tier; } },
    pancake: { min: 0, max: 3, start: 0, seed: function (p) { var d = p.games && p.games.pancake; return d && d.tier; } },
    packer: { min: 0, max: 2, start: 0, seed: function () { return null; } },
    garden: { min: 0, max: 2, start: 1, seed: function () { return null; } },     // 1 = the numbers the garden always used; 0 = smaller, 2 = bigger
    foodfight: { min: 0, max: 2, start: 1, seed: function () { return null; } },   // 1 = today's match; 0 = wider gaps, 2 = closer numbers sooner
    // moon-1215: Moon Picnic. 'moon' = 1st grade and up (facts + stories, 0-5; a new 7-year-old starts at 3), 'moonk' = PreK/K picture tiles (0-3)
    moon: { min: 0, max: 5, start: 0, seed: function () { return null; } },
    moonk: { min: 0, max: 3, start: 0, seed: function () { return null; } }
  };
  var clock = function () { return Date.now(); };
  function now() { return clock(); }
  function clamp(v, lo, hi) { v = +v; if (!(v === v)) v = lo; return Math.max(lo, Math.min(hi, Math.round(v))); }

  function ensure(p) {
    if (!p) return null;
    var g = p.prog;
    if (!g || typeof g !== 'object' || g.v !== 1) g = p.prog = { v: 1, games: {} };
    if (!g.games || typeof g.games !== 'object') g.games = {};
    if (!g.seeded) {   // once: carry over levels the games already saved (nothing in the old fields is changed)
      Object.keys(DEF).forEach(function (id) { var v = DEF[id].seed(p); if (v != null && v === v && !g.games[id]) blankRec(g, id, v); });
      g.seeded = 1;
    }
    return g;
  }
  function blankRec(g, id, lvl) {
    var d = DEF[id] || { min: 0, max: 99, start: 0 }, v = clamp(lvl == null ? d.start : lvl, d.min, d.max);
    return (g.games[id] = { lvl: v, best: v, n: 0, rounds: 0, recent: [], since: 0, missRun: 0, back: 0, lastAt: 0, warm: null, log: [] });
  }
  function rec(p, id) {
    var g = ensure(p); if (!g) return null;
    var r = g.games[id] || blankRec(g, id), d = DEF[id];
    if (!Array.isArray(r.recent)) r.recent = []; if (!Array.isArray(r.log)) r.log = [];
    if (d) { r.lvl = clamp(r.lvl, d.min, d.max); r.best = Math.max(clamp(r.best == null ? r.lvl : r.best, d.min, d.max), r.lvl); }
    return r;
  }
  function note(r, k, from, to, why) { r.log.push({ t: now(), k: k, f: from, to: to, why: why }); if (r.log.length > 8) r.log.splice(0, r.log.length - 8); }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }

  /* the rule on any record r ({ lvl, best, recent, since, missRun, back }); d = { min, max }. Pure (no saving).
     o.hint: the answer was given with a hint showing. Returns { change: 'up' | 'down' | null, ease: bool, lvl }. */
  function step(r, ok, d, o) {
    o = o || {}; d = d || { min: 0, max: 99 };
    if (!Array.isArray(r.recent)) r.recent = [];
    var out = { change: null, ease: false, lvl: r.lvl };
    const evidence=A.Evidence.classify(o);
    if(!evidence.academic || evidence.retry)return out;
    if (evidence.help && !ok) return out;                                  // a hinted miss: not counted
    var v = ok ? (evidence.help ? .5 : 1) : 0;
    r.recent.push(v); if (r.recent.length > Math.max(CFG.upWin, CFG.downWin)) r.recent.shift();
    r.since = (r.since || 0) + 1;
    r.missRun = ok ? 0 : (r.missRun || 0) + 1;
    if (r.missRun === CFG.easeRun) out.ease = true;
    var last = function (n) { return r.recent.slice(-n); };
    var wrong = last(CFG.downWin).filter(function (x) { return x === 0; }).length;
    if (r.missRun >= CFG.downRun || (r.recent.length >= CFG.downWin && wrong >= CFG.downWrong)) {
      if (r.lvl > d.min) { r.lvl--; out.change = 'down'; r.back = 1; }
      r.recent = []; r.since = 0; r.missRun = 0;
    } else if (r.back ? (r.since >= CFG.backWin && sum(last(CFG.backWin)) >= CFG.backNeed)
                      : (r.since >= CFG.upMin && r.recent.length >= CFG.upWin && sum(last(CFG.upWin)) >= CFG.upNeed)) {
      if (r.lvl < d.max) { r.lvl++; out.change = 'up'; }
      r.back = 0; r.recent = []; r.since = 0; r.missRun = 0;
    }
    if (r.best == null || r.lvl > r.best) r.best = r.lvl;
    out.lvl = r.lvl;
    return out;
  }
  function daysSince(t) { return t ? (now() - t) / DAY : 0; }
  function breakKind(t) { var d = daysSince(t); return !t ? null : d >= CFG.longDays ? 'long' : d >= CFG.shortDays ? 'short' : null; }

  /* a game session starts: check for a break. Returns { lvl, warm: null | 'short' | 'long' }. Safe to call more than once. */
  function start(p, id) {
    var r = rec(p, id); if (!r) return { lvl: 0, warm: null };
    if (!r.warm) {
      var k = breakKind(r.lastAt), d = DEF[id] || { min: 0 };
      if (k === 'short') r.warm = { kind: 'short', left: CFG.warmShort, n: 0, ok: 0, q: 0 };
      else if (k === 'long') {
        var saved = r.lvl, to = Math.max(d.min, saved - 1);
        r.warm = { kind: 'long', left: CFG.warmLong, n: 0, ok: 0, q: 0, saved: saved };
        if (to !== saved) { r.lvl = to; note(r, 'break', saved, to, 'a long break, so one step easier to warm up'); }
      }
      if (r.warm) { r.recent = []; r.since = 0; r.missRun = 0; r.warmAt = now(); }
    }
    return { lvl: r.lvl, warm: r.warm ? r.warm.kind : null };
  }
  /* the level for the next question (call once per question). { lvl, warm, review } */
  function ask(p, id) {
    var r = rec(p, id); if (!r) return { lvl: 0, warm: false, review: false };
    var d = DEF[id] || { min: 0 }, w = r.warm;
    if (!w) return { lvl: r.lvl, warm: false, review: false };
    var q = w.q || 0; w.q = q + 1;
    if (w.kind === 'short') return q < CFG.warmShort ? { lvl: Math.max(d.min, r.lvl - 1), warm: true, review: false } : { lvl: r.lvl, warm: false, review: false };
    var rev = (q % CFG.reviewEvery) === CFG.reviewEvery - 1;
    return { lvl: rev ? Math.max(d.min, r.lvl - 1) : r.lvl, warm: true, review: rev };
  }
  /* levels for the next n questions at once (games that deal a whole race up front) */
  function plan(p, id, n) { var out = []; for (var i = 0; i < n; i++) out.push(ask(p, id).lvl); return out; }

  /* a first try. Returns { change: 'up' | 'down' | 'back' | null, ease, lvl, warmDone }. */
  function answer(p, id, ok, o) {
    o = o || {};
    var r = rec(p, id); if (!r) return { change: null, ease: false, lvl: 0 };
    const evidence=A.Evidence.classify(o);
    if(!evidence.academic || evidence.retry)return {change:null,ease:false,lvl:r.lvl};
    var d = DEF[id] || { min: 0, max: 99 }, w = r.warm, out;
    r.n = (r.n || 0) + 1; r.lastAt = now();
    if (w) {
      w.n++; if (ok) w.ok += evidence.help ? .5 : 1;
      r.missRun = ok ? 0 : (r.missRun || 0) + 1;
      out = { change: null, ease: r.missRun === CFG.easeRun, lvl: r.lvl, warm: w.kind };
      if (w.kind === 'short' && w.n >= CFG.warmShort) { r.warm = null; out.warmDone = true; }
      else if (w.kind === 'long' && w.n >= CFG.warmLong) {
        if (w.ok >= CFG.warmLongNeed && w.saved != null && w.saved > r.lvl) { var f = r.lvl; r.lvl = clamp(w.saved, d.min, d.max); out.change = 'back'; note(r, 'back', f, r.lvl, 'warm-up went well, so back to where you were'); }
        r.warm = null; out.warmDone = true;
      }
      if (out.warmDone) { r.recent = []; r.since = 0; r.missRun = 0; }
      out.lvl = r.lvl; if (r.lvl > r.best) r.best = r.lvl;
      return out;
    }
    var from = r.lvl;
    out = step(r, ok, d, o);
    if(id==='hoops' && o.opening && !out.change && r.n===3 && r.since===3){
      const score=sum(r.recent);
      const to=clamp(from+(score===3 ? 1 : score<=1 ? -1 : 0),d.min,d.max);
      if(to!==from){
        r.lvl=out.lvl=to;
        r.best=Math.max(r.best,to);
        r.back=to<from?1:0;
        r.missRun=r.since=0;
        r.recent=[];
        out.change=to>from?'up':'down';
        note(r,out.change,from,to,'first three independent spellings');
        return out;
      }
    }
    if (out.change) note(r, out.change, from, r.lvl, out.change === 'up' ? '5 of the last 6 right' : (r.back && from > r.lvl ? 'a few misses, so one step easier' : 'one step easier'));
    return out;
  }
  /* games that keep their own level field (hoops d.stage, racers / pancake tier) stay the main copy: sync it in before a call */
  function sync(p, id, v) { var r = rec(p, id), d = DEF[id]; if (r && v != null && v === v && d) { r.lvl = clamp(v, d.min, d.max); if (r.lvl > r.best) r.best = r.lvl; } return r; }
  function endRound(p, id) { var r = rec(p, id); if (r) r.rounds = (r.rounds || 0) + 1; return r; }
  function level(p, id) { var r = rec(p, id); return r ? r.lvl : 0; }

  /* ---------------- My Stars: how far the player has come in each game (reads each game's own save; never changes it) ---------------- */
  var HOOPS_ST = ['Short vowels', 'Blends', 'Consonant teams', 'Silent e', 'Vowel teams', 'Vowels with r', 'ou, ow, oo, oi', 'Longer words', 'Word endings', 'Compound words', 'Soft c and g', '-le words', 'Sound-alike words'];
  var CLOCK_LV = ["O'clock", 'Half past', 'Quarters', '5 minutes'];
  function T(id, fb) { return (A.TITLES && A.TITLES[id]) || fb; }
  function gm(p, id) { return (p && p.games && p.games[id]) || null; }
  function recBest(p, id) { var g = p && p.prog && p.prog.games && p.prog.games[id]; return g ? Math.max(g.best || 0, g.lvl || 0) : null; }
  function steps(p, data) { // Lemonade Stand / Bubble Pop step ladders: how many steps are learned
    var st = (data && data.steps) || {}, ids = Object.keys(st), m = ids.filter(function (k) { return st[k] && st[k].status === 'mastered'; }).length;
    return { m: m, open: ids.filter(function (k) { return st[k] && st[k].status !== 'locked'; }).length };
  }
  function mathTrack(p) {
    var C = A.Curriculum; if (!C || !C.list || !C.current) return null;
    try { var L = C.list('math'), cur = C.current(p, 'math'); if (!L.length || !cur) return null;
      var i = L.indexOf(cur); if (i < 0) L.forEach(function (s, k) { if (s.id === cur.id) i = k; });
      var m = L.filter(function (s) { var x = p.skills && p.skills[s.id]; return x && x.status === 'mastered'; }).length;
      return { name: cur.name || cur.short || '', at: Math.max(i, m), of: L.length }; } catch (e) { return null; }
  }
  function summary(p) {
    var rows = [], tod = !!(A.toddler && A.toddler(p));
    if (!p) return rows;
    p = JSON.parse(JSON.stringify(p));   // read-only: helpers such as the story map may tidy a save as they read it; do that on a copy
    function add(o) { rows.push(o); }
    // Story (Munch story map): places reached, never goes back
    try {
      var S2 = A.Story2, stops = p.story && p.story.stops && Object.keys(p.story.stops).length;
      if (S2 && stops) { var R = S2.reachedList(p), n = S2.PLACES.length, cp = S2.currentPlace(p), allDone = S2.finished && S2.finished(p);
        add({ id: 'story', name: 'Story', dots: n, at: allDone ? n : R.length, cur: allDone ? -1 : R.length - 1, label: allDone ? 'All done!' : (S2.PLACES[cp] && S2.PLACES[cp].name) || ('Place ' + R.length) }); }
    } catch (e) {}
    var mt = mathTrack(p);
    var mu = gm(p, 'munch'); if (mu && (mu.rounds || 0) > 0) add({ id: 'munch', name: T('munch', 'Chomp Champ'), bar: mt ? (mt.at + 1) / mt.of : 0, label: mt ? mt.name : '' });
    var bb = gm(p, 'baseball'); if (bb && (bb.games || 0) > 0) add({ id: 'baseball', name: T('baseball', 'Snack Slugger'), bar: mt ? (mt.at + 1) / mt.of : 0, label: mt ? mt.name : '' });
    var ho = gm(p, 'hoops'); if (ho && ((ho.words || 0) > 0 || (ho.rounds || 0) > 0)) { var hb = Math.max(recBest(p, 'hoops') || 0, ho.stage || 1); add({ id: 'hoops', name: T('hoops', 'Spelling Basketball'), dots: 13, at: hb, cur: hb - 1, label: HOOPS_ST[hb - 1] || ('Stage ' + hb) }); }
    var bk = gm(p, 'bakeshop'); if (bk && (bk.sessions || 0) > 0 && bk.v >= 2) { var bt = Math.max(0, Math.min(3, bk.top | 0)); add({ id: 'bakeshop', name: T('bakeshop', 'Bake Shop Clock'), dots: 4, at: bt + 1, cur: bt, label: CLOCK_LV[bt] }); }
    var sd = gm(p, 'stand'); if (sd && ((sd.customers || 0) > 0 || (sd.days || 0) > 0)) { var ss = steps(p, sd), tot = A.Stand && A.Stand.STEPS ? Object.keys(A.Stand.STEPS).length : Math.max(ss.open, 1); add({ id: 'stand', name: T('stand', 'Lemonade Stand'), bar: Math.min(1, (ss.m + 1) / Math.max(1, tot)), label: ss.m ? ss.m + (ss.m === 1 ? ' step learned' : ' steps learned') : 'Getting started' }); }
    var bp = gm(p, 'bubble'); if (bp && ((bp.rounds || 0) > 0 || (bp.pops || 0) > 0)) { var bs = steps(p, bp), bt2 = A.Bubble && A.Bubble.STEPS ? Object.keys(A.Bubble.STEPS).length : Math.max(bs.open, 1); add({ id: 'bubble', name: T('bubble', 'Bubble Pop'), bar: Math.min(1, (bs.m + 1) / Math.max(1, bt2)), label: bs.m ? bs.m + (bs.m === 1 ? ' step learned' : ' steps learned') : 'Getting started' }); }
    var LV = { racers: [3, ['Level 1', 'Level 2', 'Level 3']], pancake: [4, ['Level 1', 'Level 2', 'Level 3', 'Level 4']], packer: [3, ['Level 1', 'Level 2', 'Level 3']], garden: [3, ['Level 1', 'Level 2', 'Level 3']], foodfight: [3, ['Level 1', 'Level 2', 'Level 3']] };
    var PLAYED = { racers: function (g) { return (g.races || 0) > 0; }, pancake: function (g) { return (g.sessions || 0) > 0 || (g.scene && g.scene.length); }, packer: function (g) { return (g.sessions || 0) > 0 || (g.orders || 0) > 0; },
      garden: function (g) { return !!(g.plants && Object.keys(g.plants).some(function (k) { return (g.plants[k].answers || 0) > 0; })); }, foodfight: function (g) { return (g.matches || 0) > 0; } };
    Object.keys(LV).forEach(function (id) {
      var g = gm(p, id), r = p.prog && p.prog.games && p.prog.games[id];
      if (!((g && PLAYED[id](g)) || (r && r.n > 0))) return;
      var b = recBest(p, id); if (b == null) b = (g && g.tier) || 0; var d = LV[id][0];
      add({ id: id, name: T(id, id), dots: d, at: Math.min(d, b + 1), cur: Math.min(d, b + 1) - 1, label: LV[id][1][Math.min(d - 1, b)] });
    });
    var fl = gm(p, 'flash'); if (fl && fl.facts && Object.keys(fl.facts).length) { var F = A.Flash && A.Flash.FACTS, known = Object.keys(fl.facts).filter(function (k) { return fl.facts[k] && fl.facts[k].b >= 4; }).length;
      add({ id: 'flash', name: T('flash', 'Flash Cards'), bar: F && F.length ? Math.min(1, Math.max(known, 1) / F.length) : 0, label: known + (known === 1 ? ' fact known' : ' facts known') }); }
    var fx = gm(p, 'fixit'); if (fx && (fx.jobs || 0) > 0) { var fs = Math.min(5, fx.stage || 0); add({ id: 'fixit', name: T('fixit', 'Fix-It Shop'), dots: 5, at: fs, cur: fs < 5 ? fs : -1, label: (fx.built || 0) > 0 ? 'Birdhouse built!' : 'Birdhouse: ' + fs + ' of 5' }); }
    var ti = gm(p, 'tiny'); if (ti && (ti.rounds || 0) > 0) add({ id: 'tiny', name: 'Tap & Giggle', label: ti.rounds + (ti.rounds === 1 ? ' game played' : ' games played') });
    var ga = p.gallery && (p.gallery.items || p.gallery); var gn = Array.isArray(ga) ? ga.length : 0; if (gn) add({ id: 'color', name: T('color', 'Paint Party'), label: gn + (gn === 1 ? ' picture saved' : ' pictures saved') });
    var mo = gm(p, 'moon'); if (mo && (mo.rounds || 0) > 0) { var mt = mo.trips || {}, mn = Object.keys(mt).filter(function (k) { return mt[k] > 0; }).length; add({ id: 'moon', name: T('moon', 'Moon Picnic'), label: mo.rounds + (mo.rounds === 1 ? ' trip' : ' trips') + (mn > 1 ? ' to ' + mn + ' places' : '') }); }   // moon-1215
    if (tod) rows = rows.filter(function (r) { return r.id === 'moon' || r.id === 'tiny' || r.id === 'story' || r.id === 'color' || r.id === 'bubble' || r.id === 'packer' || r.id === 'foodfight' || r.id === 'stand'; });
    return rows;
  }
  /* the bar toward the next friend (never names or shows the friend). null when every friend is met. */
  function nextFriend(p) {
    var R = A.Rewards; if (!R || !R.nextFriend) return null;
    try { var nf = R.nextFriend(JSON.parse(JSON.stringify(p))); if (!nf) return null; return { pct: Math.max(0, Math.min(100, nf.pct || 0)), hint: nf.hint || 'Keep playing to meet a new friend!' }; } catch (e) { return null; }
  }

  A.Progress = { CFG: CFG, DEF: DEF, ensure: ensure, rec: rec, step: step, start: start, ask: ask, plan: plan, answer: answer, endRound: endRound, level: level, sync: sync,
    breakKind: breakKind, daysSince: daysSince, summary: summary, nextFriend: nextFriend,
    setClock: function (f) { clock = f || function () { return Date.now(); }; }, now: now };
})(window.Arcade);
