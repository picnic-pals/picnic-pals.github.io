/* Picnic Pals — Munch "steady band" (1202; design: _design/munch-difficulty-1202.md).
   Every Free Play board after the first in a round is served by its difficulty d (grade units, the scale of the rated ladder in
   js/core/ladder.js), from a narrow band around the player's measured level in that subject:
   - target = the ladder rating's level for about 78% right (A.Ladder.dFor), re-read for EVERY board (the rating moves after each answer);
   - band = target +-0.25 grade; a board never lands more than 0.5 grade (one tier) from the distance-to-level of the board before it;
   - candidates: taught skills' rungs, library boards of ANY band (games/munch/board-difficulty.js) and rule-deck boards; the grade
     setting no longer picks the library band, and library / deck boards wait until the rating has about 12 answers;
   - gentle ramp: the 2nd board of a session is a little easier, after 2+ misses the next board eases, after a clean board it creeps up;
   - a stretch board (about 0.35 grade up, only after a clean board and about 1 board in 6, from skills she has been taught);
   - library / deck / other-skill boards carry rule.bd so Munch rates them at their own difficulty (ladder.rateBoard), never as answers
     on the round's skill.
   Board 1 of a round is still the ladder's own pick. Review rounds, Story, topics, pinned skills, 2-player and the ?lib= debug board
   keep their old paths. A.MunchSteady.off = true (or Store.settings.munchSteady === false) turns it off. No emoji, no names. */
(function (A) {
  'use strict';
  var C = A.Curriculum, LD = A.Ladder, MR = A.MunchRules, ML = function () { return A.MunchLibrary; };
  if (!C || !LD || !MR) return;
  var CFG = { P: .78, win: .25, maxStep: .5, warm1: -.1, ease: -.15, creep: .05, stretch: .35, stretchGap: 6, holdOther: 12, libShare: .35, deckShare: .12 };
  var MEM = {};
  var READING_KINDS = { letters: 1, begsound: 1, rhymes: 1, sight: 1, ending: 1 };
  var DECK_D = { greater10: 3.0, less10: 3.0, greater20: 3.8, even100: 4.2, ends: 4.2, ending: 3.4 };

  function mem(p) { var id = (p && p.id) || 'anon'; return MEM[id] || (MEM[id] = { n: 0, since: 0, off: null, kind: '', lastSkill: '', lastLib: false, flag: '' }); }
  function choices(p) { return A.Age && A.Age.choices ? A.Age.choices(p) : 4; }
  function targetOf(p, subj) { var s = LD.state(p, subj); return LD.dFor(s.th, CFG.P, 1 / Math.max(2, choices(p))); }
  function subjTarget(p, subj) {
    if (subj === 'math' || subj === 'reading') return targetOf(p, subj);
    var a = targetOf(p, 'math'), b = C.list('reading').length ? targetOf(p, 'reading') : a; return (a + b) / 2;
  }
  function taught(p, sid, round) { var st = p.skills && p.skills[sid]; return !!(st && (st.introduced || st.attempts > 0)) || (round && round.skill && round.skill.id === sid); }
  function isOff(p) { var S = A.Store && A.Store.settings; return MS.off === true || (S && S.munchSteady === false) || (typeof window !== 'undefined' && window.__munchSteadyOff); }

  function eligible(pl, opt) {
    opt = opt || {};
    var p = pl && pl.P, r = pl && pl.round;
    if (!p || !r || !r.skill || !r.ladder || p.guest || isOff(p) || !LD.on(p)) return false;
    if (opt.two || opt.hard || opt.tier) return false;
    if (r.review || r.testOut || r.placement || r.dropBack || r.check || r.topic || r.challenge || r.hard || r.story || r.tier) return false;
    if (p.math && p.math.pin) return false;
    if (A.toddler && A.toddler(p)) return false;
    if (ML() && ML().forced && ML().forced()) return false;     // the ?lib= debug board keeps its old path
    return (r.board || 1) > 1;
  }

  /* ---------- difficulty of a rule-deck board ---------- */
  function ruleMax(R) { var s = String((R && (R.plain || R.text)) || '').replace(/<[^>]+>/g, ' '), n = 0, m, re = /\d+/g; while ((m = re.exec(s))) n = Math.max(n, +m[0]); if (R && R.target != null && isFinite(+R.target)) n = Math.max(n, Math.abs(+R.target)); return n; }
  function rungD(subj, sid, lv) { var r = LD.rungOf(subj, sid, lv); return r ? r.d : null; }
  function skillOfKind(kind, band) {
    var lv = (band === 'k' || band === 'g2') ? 1 : 0;
    if (kind === 'sight') { if (band === 'g2' && C.byId.sight3) return ['sight3', lv]; if ((band === 'g1' || band === 'g2') && C.byId.sight2) return ['sight2', lv]; return ['sight', lv]; }
    return [kind, lv];
  }
  function deckD(kind, band, R) {
    if (DECK_D[kind] != null) return DECK_D[kind];
    if (READING_KINDS[kind]) { var sk = skillOfKind(kind, band); return rungD('reading', sk[0], sk[1]); }
    var M = ruleMax(R);
    if (kind === 'find') return M <= 5 ? 1.0 : 2.0;
    if (kind === 'bigger' || kind === 'smaller') return band === 'pk' ? 1.3 : 2.0;
    if (kind === 'evenodd') return band === 'g2' ? 3.8 : band === 'g1' ? 3.0 : 2.3;
    if (kind === 'multiples') return +R.target >= 3 && +R.target <= 4 ? 4.2 : 3.4;
    if (kind === 'equals') return M <= 10 ? (rungD('math', 'add10', band === 'pk' ? 0 : 1) || 2.3) : (rungD('math', 'add20', 0) || 3.2);
    return null;
  }

  /* ---------- candidates ---------- */
  function skillCands(p, round, subj, lo, hi, out) {
    LD.rungs(subj).forEach(function (r) {
      if (r.sub || r.d < lo || r.d > hi || !taught(p, r.skill, round)) return;
      var s = C.byId[r.skill]; if (!s || !s.gen || (p.age != null && +p.age >= 4 && r.d < .7)) return;
      out.push({ kind: 'skill', subj: subj, d: r.d, skill: r.skill, level: r.level });
    });
  }
  function libCands(p, round, subj, lo, hi, mine, out) {
    var L = ML(); if (!L || !L.candidatesAll) return;
    L.candidatesAll(p, { mine: mine }).forEach(function (b) {
      if (b.subj !== subj && b.subj !== 'science') return;
      var d = L.dOf(b); if (d >= lo && d <= hi) out.push({ kind: 'lib', subj: b.subj, d: d, board: b });
    });
  }
  function deckCands(p, round, subj, lo, hi, used, out) {
    var band = MR.bandOf(p), kinds = (subj === 'reading' ? MR.readingDeck : MR.mathDeck)(band);
    kinds.forEach(function (k) {
      var R = null; try { R = MR.buildKind(k, band, used, p); } catch (e) { R = null; }
      if (!R) return; var d = deckD(k, band, R); if (d == null || d < lo || d > hi) return;
      out.push({ kind: 'deck', subj: subj, d: d, rule: R, dk: k });
    });
  }
  function rand(a) { return a[Math.floor(Math.random() * a.length)]; }

  function ruleFor(pl, opt) {
    var p = pl.P, r = pl.round, m = mem(p), subj = r.ladder.subj, mine = (opt && opt.mine) || 20, used = r.deckUsed || (r.deckUsed = []);
    var answers = LD.state(p, subj).n || 0, other = answers >= CFG.holdOther;
    var missed = (pl.wrong || 0) >= 2, clean = (pl.wrong || 0) === 0 && (pl.correct || 0) > 0;
    var adj = m.n <= 1 ? CFG.warm1 : 0; if (missed) adj += CFG.ease; else if (clean) adj += CFG.creep;
    var stretch = !missed && clean && m.n >= 3 && m.since >= CFG.stretchGap - 1 && m.flag !== 'review' && !(opt && opt.noStretch);
    var t0 = subjTarget(p, subj), t = t0 + adj + (stretch ? CFG.stretch : 0), w = CFG.win, lo = t - w, hi = t + w;
    if (stretch) { lo = t - .15; hi = t + .15; }
    var cands = [];
    skillCands(p, r, subj, lo, hi, cands);
    if (other && !stretch) {
      if (!m.lastLib) libCands(p, r, subj, lo, hi, mine, cands);
      deckCands(p, r, subj, lo, hi, used, cands);
    } else if (other && stretch && !m.lastLib) libCands(p, r, subj, lo, hi, mine, cands);
    // never more than one tier (0.5 grade) from the distance-to-level of the board before
    var ok = cands;
    if (m.off != null) { var po = m.pd != null ? m.pd - subjTarget(p, m.psj) : m.off;      // the board before, measured from her level NOW (the rating moved while she answered it)
      var jump = function (c) { return Math.abs((c.d - subjTarget(p, c.subj === 'science' ? subj : c.subj)) - po); };
      ok = cands.filter(function (c) { return jump(c) <= CFG.maxStep; });
      if (!ok.length && stretch) return ruleFor(pl, Object.assign({}, opt || {}, { noStretch: true }));   // algo review 1205: no stretch board when none sits within a tier of the board before
      if (!ok.length && cands.length) { var best = Math.min.apply(null, cands.map(jump)); ok = cands.filter(function (c) { return jump(c) <= best + .02; }); } }   // none within a tier: the nearest one
    if (!ok.length) { m.lastLib = false; return null; }      // nothing near: the round skill's own generator (MunchRules falls back)
    var libs = ok.filter(function (c) { return c.kind === 'lib'; }), decks = ok.filter(function (c) { return c.kind === 'deck'; }), skills = ok.filter(function (c) { return c.kind === 'skill'; });
    var x = Math.random(), pickFrom;
    if (libs.length && (x < CFG.libShare || !skills.length && !decks.length)) pickFrom = 'lib';
    else if (decks.length && (x < CFG.libShare + CFG.deckShare || !skills.length)) pickFrom = 'deck';
    else pickFrom = skills.length ? 'skill' : (libs.length ? 'lib' : 'deck');
    var c, R;
    if (pickFrom === 'lib') { var b = ML().pickFrom(p, libs.map(function (q) { return q.board; })); c = libs.filter(function (q) { return q.board.id === b.id; })[0]; R = ML().ruleOf(b); }
    else if (pickFrom === 'deck') { c = rand(decks); R = c.rule; if (R && !R.deckKind) R.deckKind = c.dk; if (R) R.dk = c.dk; }
    else {
      var fresh = skills.filter(function (q) { return q.skill !== m.lastSkill; }); c = rand(fresh.length ? fresh : skills);
      var sk = C.byId[c.skill], t2 = 0, k; do { R = sk.gen(c.level); k = String((R && R.deckKind || sk.id) + ':' + (R && R.target != null ? R.target : '')); } while (used.indexOf(k) >= 0 && t2++ < 8);
      if (R && !R.deckKind) R.deckKind = sk.id;
    }
    if (!R) return null;
    R.sd = c.d; R.bsubj = (c.subj === 'math' || c.subj === 'reading') ? c.subj : subj;
    if (!(c.kind === 'skill' && c.skill === r.skill.id)) R.bd = c.d;     // not the round's own skill: rated at its own difficulty
    R.steady = { kind: c.kind, skill: c.skill || '', stretch: !!stretch, target: +t.toFixed(3) };
    if (stretch) R.stretch = true;
    return R;
  }

  /* what was served (any board of a Free Play round on the ladder): feeds the next board's band and the stretch count */
  function note(pl, R) {
    var p = pl && pl.P, r = pl && pl.round; if (!p || !r || !R || !r.ladder || isOff(p)) return;
    if (r.review) { reviewNote(p); return; }
    var m = mem(p), subj = r.ladder.subj, d = R.sd != null ? R.sd : (r.ladder.d != null ? r.ladder.d : null);
    if (d == null) return;
    var sj = R.bsubj || subj; m.off = +(d - subjTarget(p, sj)).toFixed(3); m.pd = d; m.psj = sj;
    m.n++; m.since = (R.stretch ? 0 : m.since + 1);
    m.kind = R.steady ? R.steady.kind : 'skill'; m.lastLib = m.kind === 'lib'; m.lastSkill = R.steady ? (R.steady.skill || '') : r.skill.id;
    m.flag = '';
  }
  /* ---------- munch-polish-1210: one board, one size band ----------
     A skill's own generator draws every tile independently, so one board could hold "2 + 1" next to "9 + 8" (item sizes 6x apart).
     For a board of number sentences (a + b, a - b, a + ? = c; bare numbers in the mix are left alone) the first draws set the board's size (the median of 6 good and 6 wrong
     tiles); every later tile is re-drawn (up to 16 tries, then the closest one is kept) until its biggest number is within about
     1.4x of that size either way, so no tile is more than ~2x the size of another on the board. Only picks among tiles the generator
     itself made, so every tile still follows its rule. Boards that are not number sentences (even/odd, clocks, coins, place value,
     pictures, words, library boards) are untouched. A.MunchSteady.bandOff = true (or Store.settings.munchBand === false) turns it off. */
  var EQ = /^\s*\d+\s*[+\u2212\-]\s*(\d+|\?)\s*(=\s*\d+)?\s*$|^\s*\d+\s*[+\u2212\-]\s*\?\s*=\s*\d+\s*$/;
  function bigNum(label) { var m = String(label == null ? '' : label).match(/\d+/g), n = 0; (m || []).forEach(function (x) { n = Math.max(n, +x); }); return n; }
  function bandOff() { var S = A.Store && A.Store.settings; return MS.bandOff === true || (S && S.munchBand === false) || (typeof window !== 'undefined' && window.__munchBandOff); }
  // skills whose tile SIZE is the point (place value digit swaps 19 / 91, clocks, coins, skip counting, even / odd, word problems): never banded
  var NO_BAND = /^(pv_|pv\b|time|coin|money|teen|skip_count|wordprob|arrays|counting|evenodd|g2_)/;
  function band(R, opt) {
    if (!R || R.lib || R.rc || R.banded || R.noBand || typeof R.good !== 'function' || typeof R.bad !== 'function' || bandOff()) return R;
    var sid = String(R.laneSkill || (R.steady && R.steady.skill) || R.deckKind || (opt && opt.skill) || '');
    if (NO_BAND.test(sid) || NO_BAND.test(String(R.laneStep || ''))) return R;
    var g0 = R.good, b0 = R.bad, sz = [], i, c;
    try { for (i = 0; i < 6; i++) { c = g0.call(R); if (c && EQ.test(String(c.label))) sz.push(bigNum(c.label)); c = b0.call(R); if (c && EQ.test(String(c.label))) sz.push(bigNum(c.label)); } } catch (e) { return R; }
    if (sz.length < 5) return R;                                  // not a board of number sentences (fewer than 5 of 12 probe tiles)
    sz.sort(function (x, y) { return x - y; });
    var m = Math.max(1, (sz[(sz.length - 1) >> 1] + sz[sz.length >> 1]) / 2), pad = m <= 6 ? 1 : 0, lo = m / 1.41 - pad, hi = m * 1.41 + pad;
    function pick(fn) {
      var best = null, bd = 1e9, t, c, n;
      for (t = 0; t < 16; t++) {
        c = fn.call(R); if (!c) return c;
        if (!EQ.test(String(c.label))) return c;                  // a bare number or other tile: left as the generator made it
        n = bigNum(c.label); if (n >= lo && n <= hi) return c;
        var d = Math.abs(Math.log(Math.max(1, n) / m)); if (d < bd) { bd = d; best = c; }
      }
      return best;
    }
    var out = Object.assign({}, R); out.banded = true; out.bandSize = m;
    out.good = function () { return pick(g0); }; out.bad = function () { return pick(b0); };
    return out;
  }
  function reviewNote(p) { var m = mem(p); m.off = null; m.pd = null; m.flag = 'review'; m.since += 1; m.n++; }
  function reset() { MEM = {}; }

  var MS = A.MunchSteady = { CFG: CFG, off: false, eligible: eligible, ruleFor: ruleFor, note: note, reviewNote: reviewNote, band: band, bandOff: false, reset: reset, mem: mem, targetOf: targetOf, subjTarget: subjTarget, deckD: deckD };
})(window.Arcade);
