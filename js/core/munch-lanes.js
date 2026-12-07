/* Picnic Pals — Munch "skill lanes" (1202; design: _design/munch-continuity-1202.md).
   A Free Play round stays in ONE topic family (a lane: count, add, subtract, place value, even/odd and skip, time, money,
   shapes, colors and science, social studies (1204, library boards only), letters and sounds, words). Inside the lane every board is a step of an ordered ramp
   (add within 5 -> 10 -> 20 -> 30 -> 40 -> 60 -> 100, subtract the same, shapes from names to sides and corners):
   - board 1 is the round's own skill (the ladder's pick), which fixes the lane and the starting step;
   - a clean board (no miss) -> one step up; 2+ misses -> one step back; otherwise the same step;
   - on the rated ladder the steady band still holds: no step up past about +0.25 grade over her level (except the stretch board,
     about 1 board in 6, which is the next step in the SAME lane), and library / deck boards wait for about 12 rated answers;
   - lanes only change at round boundaries (the next round's skill);
   - rounds are 3-5 boards: 3 when the round is above her level or a hard step, 4 at her level, 5 when it is easy; each board then
     asks for fewer snacks (see munch.js setupBoards / buildLevel), so a round stays about as long as before.
   New steps are Munch-only generators (add / subtract within 30, 40, 60; six shape rules). No emoji, no names. */
(function (A) {
  'use strict';
  var C = A.Curriculum, LD = A.Ladder, MR = A.MunchRules, MS = A.MunchSteady, ML = function () { return A.MunchLibrary; };
  if (!C || !MR || !MS) return;
  var CFG = { stepW: .12, win: .25, stretch: .6, stretchGap: 6, holdOther: 12, libShare: .3, deckShare: .15 };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function em(t) { return '<b class="hl">' + t + '</b>'; }

  /* ---------- new add / subtract steps: "Munch the equations that equal T", T inside the step's range ---------- */
  function fact(a, op, b) { return { a: a, b: b, op: op, v: op === '+' ? a + b : a - b, label: a + (op === '+' ? ' + ' : ' \u2212 ') + b }; }
  function cell(f) { return { label: f.label, fact: [f.a, f.op === '+' ? 'w_plus' : 'w_minus', f.b, 'w_is', f.v], f: f, k: f.label }; }
  function arith(op, lo, cap, id) {
    return function () {
      var T, goods = [], bads = [], a, b, g;
      if (op === '+') {
        T = Math.random() < .75 ? rnd(lo + 1, cap) : rnd(Math.max(6, Math.floor(lo / 2)), cap);
        for (a = 1; a < T; a++) { b = T - a; if (b >= 1 && (a >= 2 || Math.random() < .3)) goods.push(fact(a, '+', b)); }
      } else {
        T = rnd(2, Math.floor(cap * .6));
        for (a = Math.max(T + 1, lo + 1); a <= cap; a++) goods.push(fact(a, '-', a - T));
        if (goods.length < 4) for (a = T + 1; a <= cap; a++) if (a <= lo) goods.push(fact(a, '-', a - T));
      }
      var near = [1, -1, 2, -2, 10, -10, 3, -3];
      for (g = 0; g < 200 && bads.length < 24; g++) {
        var v = T + pick(near); if (v < 0 || v > cap + 10) continue;
        if (op === '+') { a = rnd(1, Math.max(1, v - 1)); b = v - a; if (b < 1) continue; bads.push(fact(a, '+', b)); }
        else { a = rnd(Math.max(v + 1, lo + 1), cap); b = a - v; if (b < 1 || a > cap) continue; bads.push(fact(a, '-', b)); }
      }
      goods = A.shuffle(goods); bads = A.shuffle(bads); var gi = 0, bi = 0;
      return { text: 'Munch the equations that equal ' + em(T), say: ['munch_rule_make', T], target: T, step: id, deckKind: id, laneStep: id, maxNum: cap,
        hint: op === '+' ? 'Start at the bigger number and count on.' : 'Count back, or think: what adds on to make the big number?',
        good: function () { return cell(goods[gi++ % goods.length]); }, bad: function () { return cell(bads[bi++ % bads.length]); } };
    };
  }

  /* ---------- new shape steps (picture + word tiles) ---------- */
  var COLORS = ['#E53935', '#FB8C00', '#F9C80E', '#43A047', '#1E88E5', '#8E24AA', '#EC5F9A', '#00ACC1'];
  function poly(n, r) { var p = [], i, a0 = -Math.PI / 2; for (i = 0; i < n; i++) { var a = a0 + i * 2 * Math.PI / n; p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1)); } return '<polygon points="' + p.join(' ') + '"/>'; }
  var SHAPE = {
    circle: function () { return '<circle cx="50" cy="50" r="40"/>'; },
    oval: function () { return '<ellipse cx="50" cy="50" rx="44" ry="27"/>'; },
    square: function () { return '<rect x="14" y="14" width="72" height="72" rx="3"/>'; },
    rectangle: function () { return '<rect x="8" y="28" width="84" height="44" rx="2"/>'; },
    triangle: function () { return pick(['<polygon points="50,10 92,86 8,86"/>', '<polygon points="50,6 80,90 20,90"/>', '<polygon points="14,12 14,88 88,88"/>']); },
    diamond: function () { return '<polygon points="50,4 80,50 50,96 20,50"/>'; },
    heart: function () { return '<path d="M50 88C24 70 6 52 14 30C22 12 44 12 50 30C56 12 78 12 86 30C94 52 76 70 50 88Z"/>'; },
    pentagon: function () { return poly(5, 42); }, hexagon: function () { return poly(6, 42); }, octagon: function () { return poly(8, 42); }
  };
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = Math.round((n >> 16) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function shapeTile(kind) {
    var col = pick(COLORS), s = (rnd(70, 100) / 100).toFixed(2), rot = kind === 'rectangle' || kind === 'oval' ? pick([0, 90]) : kind === 'triangle' ? pick([0, 0, 15, -15]) : 0;
    var svg = '<svg class="ea-svg" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50) rotate(' + rot + ') scale(' + s + ') translate(-50 -50)" fill="' + col + '" stroke="' + shade(col, .7) + '" stroke-width="4" stroke-linejoin="round">' + SHAPE[kind]() + '</g></svg>';
    var old = { circle: 1, square: 1, triangle: 1, heart: 1, rectangle: 1, oval: 1, diamond: 1 };
    return { label: kind, html: '<span class="ea-pw">' + svg + '<small class="picw">' + kind + '</small></span>', k: kind,
      fact: old[kind] ? ['w_thats', 'sh_' + kind] : [{ text: 'That is a ' + kind }], name: old[kind] ? ['sh_' + kind] : [{ text: kind }] };
  }
  function shapeRule(id, prompt, ok, no, hint) {
    return function () {
      return { text: prompt.replace(/(\d+|no corners|straight)/, function (x) { return em(x); }), plain: prompt, say: [{ id: 'lane_' + id, text: prompt }], target: 'lane:' + id, step: id, deckKind: id, laneStep: id, hint: hint,
        good: function () { return shapeTile(pick(ok)); }, bad: function () { return shapeTile(pick(no)); } };
    };
  }

  /* ---------- the lanes ---------- */
  var V = {   // virtual steps: id -> { lane, subj, d, gen }
    a30: { lane: 'add', subj: 'math', d: 3.30, gen: arith('+', 20, 30, 'a30') }, a40: { lane: 'add', subj: 'math', d: 3.45, gen: arith('+', 30, 40, 'a40') },
    a60: { lane: 'add', subj: 'math', d: 3.62, gen: arith('+', 40, 60, 'a60') },
    s30: { lane: 'subtract', subj: 'math', d: 3.32, gen: arith('-', 20, 30, 's30') }, s40: { lane: 'subtract', subj: 'math', d: 3.48, gen: arith('-', 30, 40, 's40') },
    s60: { lane: 'subtract', subj: 'math', d: 3.65, gen: arith('-', 40, 60, 's60') },
    sh_round: { lane: 'shapes', d: 1.60, gen: shapeRule('sh_round', 'Munch the shapes with no corners.', ['circle', 'oval'], ['square', 'triangle', 'rectangle', 'diamond'], 'Round all the way around: no pointy corners.') },
    sh_three: { lane: 'shapes', d: 1.75, gen: shapeRule('sh_three', 'Munch the shapes with 3 sides.', ['triangle'], ['square', 'rectangle', 'circle', 'diamond', 'pentagon'], 'Count the straight sides: 1, 2, 3.') },
    sh_four: { lane: 'shapes', d: 1.90, gen: shapeRule('sh_four', 'Munch the shapes with 4 sides.', ['square', 'rectangle', 'diamond'], ['triangle', 'circle', 'oval', 'pentagon', 'hexagon'], 'Count the sides. Squares, rectangles and diamonds all have 4.') },
    sh_straight: { lane: 'shapes', d: 2.05, gen: shapeRule('sh_straight', 'Munch the shapes with only straight sides.', ['square', 'triangle', 'rectangle', 'diamond', 'pentagon', 'hexagon'], ['circle', 'oval', 'heart'], 'Straight sides meet at corners. Curvy shapes do not count.') },
    sh_five: { lane: 'shapes', d: 2.20, gen: shapeRule('sh_five', 'Munch the shapes with 5 sides.', ['pentagon'], ['hexagon', 'square', 'triangle', 'octagon', 'rectangle'], 'A pentagon has 5 sides. Count them all the way around.') },
    sh_six: { lane: 'shapes', d: 2.35, gen: shapeRule('sh_six', 'Munch the shapes with 6 sides.', ['hexagon'], ['pentagon', 'octagon', 'square', 'triangle', 'diamond'], 'A hexagon has 6 sides, like a honeycomb cell.') }
  };
  var LANES = {
    count: { subj: 'math', next: ['add', 'subtract', 'placevalue', 'shapes'], skills: 't_count3 t_count5 count10 pk_count10 pk_count20 pk_count30 counting_visual_p pk_numid20 pk_next20 pk_before20 pk_next30 pk_more1 pk_less1 pk_compare pk_more1_30 compare count20',
      lib: /^(prek|k|g1|g2)-(math|read)-(count|numeral|all-numbers|more-than|fewer-than|after-fourteen|teen-numbers|big|small|tall|empty)/ },
    add: { subj: 'math', next: ['subtract', 'placevalue', 'count', 'evenodd', 'money', 'g2mix'], skills: 'pk_make5 make10 add10 add20 missing a_dbl a_ndbl a_ten a_9 a_8 a_mk10 a_mix wordprob a2_add a2_regroup',
      lib: /-math-(equals-(?!.*takeaway)|doubles|near-doubles|make-five|make-ten|true-equations)/ },
    subtract: { subj: 'math', next: ['add', 'placevalue', 'count', 'g2mix'], skills: 'sub10 s_teen1 s_teen10 s_10 s_noX s_split s_think s_mix s2_sub s2_regroup', lib: /-math-takeaway-/ },
    placevalue: { subj: 'math', next: ['add', 'subtract', 'evenodd', 'count', 'money', 'g2mix'], skills: 'teen pv_tens pv_compare pv_ten_more pv_hto pv_cmp3', lib: /-math-(\w+-tens|\w+-ones|\w+-hundreds?|ways-|greater-|less-)/ },
    evenodd: { subj: 'math', next: ['placevalue', 'add', 'g2mix'], skills: 'evenodd skip_count arrays', lib: /-math-(even|odd|skip|arrays?)/, deck: 'evenodd' },
    g2mix: { subj: 'math', next: ['add', 'subtract', 'placevalue', 'evenodd'], skills: 'g2_bb g2_mu' },   // algo review 1205: mixed grade-2 decks are their own lane (no mid-round jump to shapes / science)
    time: { subj: 'math', next: ['money', 'count'], skills: 'time_hour_half time_5min', lib: /-math-(on-the-hour|half-past|quarter|hour-later|five-past|am-pm)/ },
    money: { subj: 'math', next: ['time', 'add', 'placevalue'], skills: 'coin_values money_coins', lib: /-math-coins/ },
    shapes: { subj: 'concepts', next: ['count', 'world'], skills: 'shapes', lib: /-math-(shape|solid|3d-shapes)/ },
    world: { subj: 'concepts', next: ['shapes', 'words', 'social'], skills: 'colors', lib: /-sci-/ },
    social: { subj: 'concepts', next: ['world'], skills: '', lib: /-soc-/ },   // newboards 1204: social studies (community, maps); library boards only, no round skill yet
    phonics: { subj: 'reading', next: ['words'], skills: 'letters begsound rhymes cvc digraph longvowel',
      lib: /-read-(letter|lower|lowercase|all-letters|start|rhyme|short|cvc|word-family|syllables|silent-e|digraph|blend|soft-c|end-sound|vowel-team|r-controlled|soft-g|silent-letters)/, deck: 'letters begsound starts rhymes ending' },
    words: { subj: 'reading', next: ['phonics'], skills: 'sight sight2 sight3 opposites nounverb homophones affixes comprehension passages',
      lib: /-read-(sight|vegetables|action|opposite|antonym|synonyms|nouns|plurals|instruments|adjectives|fill|compound|prefix|suffix|homophone|contractions|past|irregular|collective|two-syllables|question)/, deck: 'sight sight2' }
  };
  var CONCEPT_D = { 'shapes:0': 1.2, 'shapes:1': 1.45, 'colors:0': 1.0, 'colors:1': 1.15 };
  var SKILL_LANE = {}; Object.keys(LANES).forEach(function (k) { LANES[k].skills.split(' ').filter(Boolean).forEach(function (id) { SKILL_LANE[id] = k; }); LANES[k].decks = (LANES[k].deck || '').split(' ').filter(Boolean); });
  Object.keys(V).forEach(function (id) { V[id].id = id; });
  function laneOfSkill(id) { return SKILL_LANE[id] || null; }
  function laneOfLib(b) { var id = b.id; for (var k in LANES) if (LANES[k].lib && LANES[k].lib.test(id)) return k; return null; }

  // every member of a lane, with its difficulty d (skill levels, new steps, library boards, deck kinds)
  var CACHE = {};
  function skillMembers(lane) {
    var L = LANES[lane], out = [];
    L.skills.split(' ').forEach(function (id) {
      var sk = C.byId[id]; if (!sk || !sk.gen) return;
      var subj = C.subjectOf ? C.subjectOf(sk) : L.subj, nL = sk.levels ? sk.levels.length : 1;
      for (var lv = 0; lv < Math.max(1, nL); lv++) {
        var d = CONCEPT_D[id + ':' + lv]; if (d == null && LD) { var r = LD.rungOf(subj, id, lv); d = r ? r.d : null; }
        if (d == null && LD && LD.fineD) d = LD.fineD(id, lv);
        if (d != null) out.push({ kind: 'skill', skill: id, level: lv, d: d, subj: subj, key: 'sk:' + id + ':' + lv });
      }
    });
    return out;
  }
  function members(lane) {
    if (CACHE[lane]) return CACHE[lane];
    var out = skillMembers(lane);
    Object.keys(V).forEach(function (id) { if (V[id].lane === lane) out.push({ kind: 'v', v: V[id], d: V[id].d, subj: V[id].subj || LANES[lane].subj, key: 'v:' + id }); });
    return (CACHE[lane] = out);
  }
  function libMembers(p, lane, mine) {
    var L = ML(); if (!L || !L.candidatesAll || !LANES[lane].lib) return [];
    return L.candidatesAll(p, { mine: mine }).filter(function (b) { return LANES[lane].lib.test(b.id); }).map(function (b) { return { kind: 'lib', board: b, d: L.dOf(b), subj: b.subj === 'reading' ? 'reading' : 'math', key: 'lib:' + b.id }; }).filter(function (c) { return c.d != null; });
  }
  function deckMembers(p, lane, used) {
    var band = MR.bandOf(p), allowed = (LANES[lane].subj === 'reading' ? MR.readingDeck : MR.mathDeck)(band), out = [];
    LANES[lane].decks.forEach(function (k) {
      if (allowed.indexOf(k) < 0) return; var R = null; try { R = MR.buildKind(k, band, used, p); } catch (e) { R = null; }
      if (!R) return; var d = MS.deckD ? MS.deckD(k, band, R) : null; if (d == null) return;
      out.push({ kind: 'deck', rule: R, dk: k, d: d, subj: LANES[lane].subj, key: 'deck:' + k });
    });
    return out;
  }
  // group members into steps (sorted by d, a new step every ~0.12 grade)
  function steps(list) {
    var s = list.slice().sort(function (a, b) { return a.d - b.d; }), out = [], cur = null;
    s.forEach(function (m) { if (!cur || m.d - cur.d0 > CFG.stepW) { cur = { d0: m.d, d: m.d, items: [] }; out.push(cur); } cur.items.push(m); cur.d = (cur.d * (cur.items.length - 1) + m.d) / cur.items.length; });
    return out;
  }

  /* ---------- number range of a step (so a round never jumps from "within 5" to "within 20"): rounded up to 5, 10, 20, 30, 40, 60, 100, ... ---------- */
  var BUCKET = [5, 10, 20, 30, 40, 60, 100, 200, 400, 600, 1000, 1e9], RCACHE = {};   // 1204: 400 and 600 so 3-digit place value can ramp 200 -> 400 -> 1000
  function nums(str) { return (String(str || '').replace(/<[^>]+>/g, ' ').match(/\d+/g) || []).map(Number); }
  function ruleNums(R) { var xs = []; if (R.target != null && isFinite(+R.target)) xs.push(+R.target); xs = xs.concat(nums(R.plain || R.text)); for (var i = 0; i < 6; i++) { var c = null; try { c = R.good(); } catch (e) {} if (c) xs = xs.concat(nums(c.label)); } return xs; }
  function bucket(n) { for (var i = 0; i < BUCKET.length; i++) if (n <= BUCKET[i]) return BUCKET[i]; return null; }
  function rangeOf(c) {
    if (RCACHE[c.key] !== undefined) return RCACHE[c.key];
    if ((c.kind === 'skill' && /^time_/.test(c.skill)) || (c.kind === 'lib' && LANES.time.lib.test(c.board.id))) return (RCACHE[c.key] = null);   // 1204: clock numbers are not a size ramp
    var xs = [], i;
    try {
      if (c.kind === 'v') xs = c.v.gen().maxNum ? [c.v.gen().maxNum] : ruleNums(c.v.gen());
      else if (c.kind === 'lib') { xs = nums(c.board.prompt); c.board.ok.forEach(function (x) { if (typeof x === 'string') xs = xs.concat(nums(x)); else if (x && x.count != null) xs.push(+x.count); }); }   // right tiles only (wrong tiles of a 'count 3' board can be 10)
      else if (c.kind === 'skill') { var sk = C.byId[c.skill]; for (i = 0; i < 96; i++) xs = xs.concat(ruleNums(sk.gen(c.level))); }   // 1205: 96 draws so a skill's range bucket is the same every visit (24 flipped arrays 20 / 30)
      else if (c.kind === 'deck' && c.rule) xs = ruleNums(c.rule);
    } catch (e) { xs = []; }
    var n = xs.length ? Math.max.apply(null, xs) : null;
    return (RCACHE[c.key] = n == null ? null : (n < 3 && c.kind !== 'lib') ? null : bucket(n));   // 1205: picture-count libs (1-5) keep a range so they are not served next to a 20-count board
  }
  function near(a, b) { return a == null || b == null || (Math.max(a, b) / Math.min(a, b) <= 2.01); }

  /* ---------- per player state ---------- */
  var MEM = {};
  function mem(p) { var id = (p && p.id) || 'anon'; return MEM[id] || (MEM[id] = { round: null, lane: null, step: 0, last: '', since: 0, n: 0, stretchN: 0 }); }
  function taught(p, sid, round) { var st = p.skills && p.skills[sid]; return !!(st && (st.introduced || st.attempts > 0)) || (round && round.skill && round.skill.id === sid); }
  function isOff(p) { var S = A.Store && A.Store.settings; return ML_OFF.off === true || (S && S.munchLanes === false) || (typeof window !== 'undefined' && window.__munchLanesOff) || (MS.off === true); }
  var ML_OFF = { off: false };
  function plain(r) { return !(r.review || r.testOut || r.placement || r.dropBack || r.check || r.topic || r.challenge || r.hard || r.story || r.tier); }

  function eligible(pl, opt) {
    opt = opt || {};
    var p = pl && pl.P, r = pl && pl.round;
    if (!p || !r || !r.skill || p.guest || isOff(p)) return false;
    if (opt.two || opt.hard || opt.tier || !plain(r)) return false;
    if (p.math && p.math.pin) return false;
    if (A.toddler && A.toddler(p)) return false;
    if (ML() && ML().forced && ML().forced()) return false;
    if (!laneOfSkill(r.skill.id)) return false;
    return (r.board || 1) > 1;
  }
  function levelOf(p, subj) { return (LD && (subj === 'math' || subj === 'reading') && LD.on && LD.on(p)) ? MS.targetOf(p, subj) : null; }

  function ruleFor(pl, opt) {
    var p = pl.P, r = pl.round, lane = laneOfSkill(r.skill.id), m = mem(p), L = LANES[lane], mine = (opt && opt.mine) || 20, used = r.deckUsed || (r.deckUsed = []);
    var rated = !!(r.ladder && LD && LD.on && LD.on(p)), subj = rated ? r.ladder.subj : L.subj, t = rated ? levelOf(p, subj) : null;
    var answers = rated ? (LD.state(p, subj).n || 0) : 99, other = answers >= CFG.holdOther;
    var all = members(lane).filter(function (c) { return c.kind !== 'skill' || taught(p, c.skill, r); });
    if (other) all = all.concat(libMembers(p, lane, mine), deckMembers(p, lane, used));
    var S = steps(all); if (!S.length) return null;
    var stepOf = function (pred) { for (var i = 0; i < S.length; i++) if (S[i].items.some(pred)) return i; return -1; };
    if (m.round !== r) {   // a new round: start at the round skill's own step
      m.round = r; m.lane = lane;
      var i0 = stepOf(function (c) { return c.kind === 'skill' && c.skill === r.skill.id && c.level === r.level; });
      if (i0 < 0) i0 = stepOf(function (c) { return c.kind === 'skill' && c.skill === r.skill.id; });
      if (i0 < 0) { var d0 = rated && r.ladder.d != null ? r.ladder.d : S[0].d; i0 = 0; S.forEach(function (s, i) { if (Math.abs(s.d - d0) < Math.abs(S[i0].d - d0)) i0 = i; }); }
      m.step = i0; m.dPrev = S[i0].d;
      m.range = m.range0 = rangeOf({ kind: 'skill', skill: r.skill.id, level: r.level, key: 'sk:' + r.skill.id + ':' + r.level });
    } else {
      // re-find the step she was on (the list can grow when library / deck boards open up)
      var j = 0; S.forEach(function (s, i) { if (Math.abs(s.d - m.dPrev) < Math.abs(S[j].d - m.dPrev)) j = i; }); m.step = j;
    }
    var missed = (pl.wrong || 0) >= 2, clean = (pl.wrong || 0) === 0 && (pl.correct || 0) > 0, s = m.step, stretch = false;
    var tierOk = function (i) { return i >= 0 && i < S.length && Math.abs(S[i].d - S[m.step].d) <= .5; };   // a step is never more than one tier (0.5 grade) away
    if (missed) { if (tierOk(s - 1) && (t == null || S[s - 1].d >= t - 2 * CFG.win)) s = s - 1; }   // steady band: never more than about 0.5 grade under her level
    else if (clean && tierOk(s + 1)) {
      var up = S[s + 1].d, room = t == null || up <= t + CFG.win;
      if (room) s = s + 1;
      else if (m.since >= CFG.stretchGap - 1 && up <= t + CFG.stretch) { s = s + 1; stretch = true; }
    }
    var step = S[s], items = step.items.filter(function (c) { return c.key !== m.last; }); if (!items.length) items = step.items;
    // numbers: never more than one range step (about 2x) from the board before, nor from the round's own skill
    var fits = function (c) { var g = rangeOf(c); return near(g, m.range) && near(g, m.range0); };
    var inRange = items.filter(fits);
    if (!inRange.length) { var alt = [s - 1, s + 1].filter(function (i) { return i >= 0 && i < S.length && Math.abs(S[i].d - S[m.step].d) <= .5; }); for (var ai = 0; ai < alt.length && !inRange.length; ai++) { inRange = S[alt[ai]].items.filter(fits); if (inRange.length) { s = alt[ai]; step = S[s]; } } }
    if (!inRange.length) inRange = [{ kind: 'skill', skill: r.skill.id, level: r.level, d: rated && r.ladder.d != null ? r.ladder.d : step.d, subj: subj, key: 'sk:' + r.skill.id + ':' + r.level }];   // nothing fits: the round's own skill
    items = inRange;
    var libs = items.filter(function (c) { return c.kind === 'lib'; }), decks = items.filter(function (c) { return c.kind === 'deck'; }), gens = items.filter(function (c) { return c.kind === 'skill' || c.kind === 'v'; });
    var x = Math.random(), c;
    if (libs.length && (x < CFG.libShare || !gens.length && !decks.length)) { var b = ML().pickFrom(p, libs.map(function (q) { return q.board; })); c = libs.filter(function (q) { return q.board.id === b.id; })[0] || libs[0]; }
    else if (decks.length && (x < CFG.libShare + CFG.deckShare || !gens.length)) c = pick(decks);
    else c = gens.length ? pick(gens) : (libs[0] || decks[0]);
    var R = null;
    if (c.kind === 'lib') R = ML().ruleOf(c.board);
    else if (c.kind === 'deck') { R = c.rule; if (R && !R.deckKind) R.deckKind = c.dk; if (R) R.dk = c.dk; }
    else if (c.kind === 'v') R = genNear(p, function () { return c.v.gen(); }, rangeOf(c));
    else { var sk = C.byId[c.skill], k2, tries = 0; do { R = genNear(p, function () { return sk.gen(c.level); }, rangeOf(c)); k2 = String((R && R.deckKind || sk.id) + ':' + (R && R.target != null ? R.target : '')); } while (used.indexOf(k2) >= 0 && tries++ < 6); if (R && !R.deckKind) R.deckKind = sk.id; }
    if (!R) return null;
    R.sd = c.d; R.lane = lane; R.laneStep = s; if (c.kind === 'skill') { R.laneSkill = c.skill; R.laneLevel = c.level; } R.bsubj = (c.subj === 'math' || c.subj === 'reading') ? c.subj : subj;
    if (rated && !(c.kind === 'skill' && c.skill === r.skill.id)) R.bd = c.d;
    R.steady = { kind: c.kind === 'v' ? 'skill' : c.kind, skill: c.skill || (c.v && c.v.id) || '', stretch: stretch, target: t == null ? null : +t.toFixed(3), lane: lane, step: s, steps: S.length };
    if (stretch) R.stretch = true;
    m.last = c.key; m.n++; var rg = rangeOf(c); if (rg != null) m.range = rg; m.since = stretch ? 0 : m.since + 1; if (!stretch) { m.step = s; m.dPrev = step.d; }
    return R;
  }

  // 3-5 boards per Free Play round: fewer when the round is above her level (or a hard step), more when it is easy
  function boards(p, r) {
    if (!p || !r || !r.skill || isOff(p)) return null;
    var a = A.Age && A.Age.of ? A.Age.of(p) : p.age; if (a != null && a <= 3) return null;
    var hardStep = /regroup|_mu$|_bb$/.test(r.skill.id);
    if (r.ladder && r.ladder.d != null && LD && LD.on && LD.on(p)) {
      var off = r.ladder.d - MS.targetOf(p, r.ladder.subj);
      if (hardStep || off >= .1) return 3; if (off <= -.2) return 5; return 4;
    }
    return hardStep ? 3 : 4;
  }
  // snacks per board in a 3-5 board round: one fewer for each board past 2 (never under 4)
  function snacks(n, boardsN, p) { if (!boardsN || boardsN <= 2 || isOff(p)) return n; return Math.max(4, n - (boardsN - 2)); }
  function reset() { MEM = {}; CACHE = {}; RCACHE = {}; }

  /* ---------- algo review 1205: the boards around a round boundary ----------
     NEIGHBORS: a lane's `next` list, both ways (count-add-subtract-place value, even/odd next to place value and add, money next to
     time, add and place value (dimes are tens), time next to money and count, shapes next to count and colors / science, science next
     to social studies and words, letters and sounds next to words). A new round may only open a lane that is the same as, or a
     neighbor of, the lane of the board before (same subject); when the ladder's pick is not, the round takes a taught rung of a
     neighbor lane within 0.3 grade (never harder by more than 0.1); the same when its numbers are more than 2x off the board before. The subject mix plays 2 rounds of a subject in a row (3 at age 6+) (the mix
     shares stay the same). A review round only uses a skill within 0.4 grade under the board before (ladder.js, opt.nearD). The
     menu's "pick a skill" plays that skill at the rung nearest her level without resetting her rating. Random-number boards keep
     their biggest number within 2x of the board before when a draw allows (best of 6 draws). */
  var RUN = 2, RUN6 = 3;   // rounds of a subject in a row (age 6+: 3)
  function runOf(p) { var a = A.Age && A.Age.of ? A.Age.of(p) : p.age; return a != null && a >= 6 ? RUN6 : RUN; }
  function isNb(a, b) { if (!a || !b) return true; if (a === b) return true; var A1 = LANES[a], B1 = LANES[b]; return !!((A1 && A1.next.indexOf(b) >= 0) || (B1 && B1.next.indexOf(a) >= 0)); }
  function laneOfRule(R, r) {
    if (!R) return r && r.skill ? laneOfSkill(r.skill.id) : null;
    if (R.lane) return R.lane;
    if (R.lib) return laneOfLib({ id: R.lib });
    var k = R.laneSkill || (R.steady && R.steady.skill) || '';
    if (k && laneOfSkill(k)) return laneOfSkill(k);
    if (R.deckKind && V[R.deckKind]) return V[R.deckKind].lane;
    if (R.deckKind && laneOfSkill(R.deckKind)) return laneOfSkill(R.deckKind);
    for (var l in LANES) if (R.deckKind && LANES[l].decks && LANES[l].decks.indexOf(R.deckKind) >= 0) return l;
    return r && r.skill ? laneOfSkill(r.skill.id) : null;
  }
  function maxOf(R) { var xs = []; try { xs = ruleNums(R); } catch (e) { xs = []; } return xs.length ? Math.max.apply(null, xs) : null; }
  // what was just served (every board, any path): munch-rules.js ruleFor calls this
  function note(pl, R) {
    var p = pl && pl.P, r = pl && pl.round; if (!p || !r || !r.skill || !R) return;
    var m = mem(p), subj = R.bsubj || (R.libBoard && R.libBoard.subj) || (C.subjectOf ? C.subjectOf(r.skill) : null);
    if (subj === 'science' || subj === 'social') subj = 'concepts';
    m.nSubj = subj; m.nLane = laneOfRule(R, r); m.nD = m.nD || {};
    var d = R.sd != null ? R.sd : (r.ladder && r.ladder.d != null ? r.ladder.d : null); if (d != null && subj) m.nD[subj] = d;
    m.nMax = subj === 'math' ? maxOf(R) : null;
  }
  // the best of up to 6 draws of a random-number generator: biggest number within 2x of the board before (math only)
  function genNear(p, fn, nominal) {   // nominal: the step's own range bucket; a board never leaves it to chase the board before
    var m = mem(p), want = m.nSubj === 'math' ? m.nMax : null; if (want && nominal) want = Math.min(want, nominal);
    var R = fn(); if (!want || want < 3 || isOff(p)) return R;
    var best = R, bs = 1e9;
    for (var i = 0; i < 6 && R; i++) {
      var x = maxOf(R); if (x == null || x < 3) return R;
      var sc = Math.max(x, want) / Math.min(x, want) + (nominal && bucket(x) > nominal ? 9 : 0); if (sc <= 2) return R;
      if (sc < bs) { bs = sc; best = R; }
      R = fn();
    }
    return best;
  }
  function chosen(p, sid) {   // the menu's "pick a skill": no rating reset (ladder.reseedAt is for the grown-up page)
    if (!C.byId[sid]) return false;
    if (!LD || !LD.on || !LD.on(p) || isOff(p)) { if (C.setCurrent) C.setCurrent(p, sid); return true; }
    p.munchPick = sid; p.nextSubject = C.subjectOf(C.byId[sid]); return true;
  }
  function chosenRound(p) {
    var sid = p.munchPick, sk = C.byId[sid]; p.munchPick = null; if (!sk) return null;
    var subj = C.subjectOf(sk); if (subj !== 'math' && subj !== 'reading') return null;
    var s = LD.state(p, subj), t = MS.targetOf(p, subj), best = null;
    LD.rungs(subj).forEach(function (x) { if (!x.sub && x.skill === sid && (!best || Math.abs(x.d - t) < Math.abs(best.d - t))) best = x; });
    if (!best) return null;
    var st = C.state(p, sid); if (st.status === 'locked') st.status = 'open';
    var T = C.track(p, subj); T.current = sid; T.returnTo = null; p.nextSubject = null;
    s.srv = { skill: sid, level: best.level, d: best.d, i: best.i, kind: 'current', tier: 0 }; s.by[sid] = { level: best.level, d: best.d };
    return { skill: sk, level: best.level, review: false, tier: 0, ladder: { subj: subj, i: best.i, d: best.d, kind: 'chosen', best0: s.best } };
  }
  function steer(p, r, m) {
    var subj = r.ladder.subj, lane1 = laneOfSkill(r.skill.id), lane0 = m.nLane;
    if (m.nSubj !== subj || !lane0 || !lane1) return false;
    var rgOf = function (sid, lv) { return lane1 === 'time' || /^time_/.test(sid) ? null : rangeOf({ kind: 'skill', skill: sid, level: lv, key: 'sk:' + sid + ':' + lv }); };
    var want = subj === 'math' && m.nMax >= 3 && lane0 !== 'time' ? bucket(m.nMax) : null, needRange = want != null && !near(rgOf(r.skill.id, r.level), want);
    if (isNb(lane0, lane1) && !needRange) return false;   // a neighbor lane, numbers within 2x: keep the ladder's pick
    var d0 = r.ladder.d, best = null, bs = 1e9;
    LD.rungs(subj).forEach(function (x) {
      if (x.sub || !C.byId[x.skill] || !C.byId[x.skill].gen) return; var L = laneOfSkill(x.skill); if (!L || !isNb(lane0, L)) return;
      if (Math.abs(x.d - d0) > .3 || x.d > d0 + .1 || !taught(p, x.skill)) return;
      if (want != null && !near(rgOf(x.skill, x.level), want)) return;
      var sc = Math.abs(x.d - d0) + (L === lane0 ? 0 : .05); if (sc < bs) { bs = sc; best = x; }
    });
    if (!best) return false;
    var s = LD.state(p, subj);
    r.skill = C.byId[best.skill]; r.level = best.level; r.ladder.d = best.d; r.ladder.i = best.i; r.ladder.steer = lane1 + '>' + laneOfSkill(best.skill);
    s.srv = { skill: best.skill, level: best.level, d: best.d, i: best.i, kind: 'current', tier: 0 }; s.by[best.skill] = { level: best.level, d: best.d };
    return true;
  }
  // 2-player boards (1205): a library board only from the round skill's lane or a neighbor, from 0.3 under to 0.2 over the round's rung
  // and within 2x of its numbers (the old 2P picker took any board of the grade band). undefined = not rated: keep the old picker.
  function libNear(pl, opt) {
    var p = pl && pl.P, r = pl && pl.round, L = ML(); if (!p || !r || !r.skill || !r.ladder || r.ladder.d == null || !LD || !LD.on(p) || isOff(p) || !L || !L.candidatesAll) return undefined;
    var lane = laneOfSkill(r.skill.id), d0 = r.ladder.d, rg0 = rangeOf({ kind: 'skill', skill: r.skill.id, level: r.level, key: 'sk:' + r.skill.id + ':' + r.level }), subj = C.subjectOf(r.skill);
    var cands = L.candidatesAll(p, { mine: (opt && opt.mine) || 10 }).filter(function (b) {
      var bl = laneOfLib(b), d = L.dOf(b); if (d == null || d < d0 - .3 || d > d0 + .2) return false;
      if (lane ? !(bl && isNb(lane, bl)) : b.subj !== subj) return false;
      return near(rangeOf({ kind: 'lib', board: b, key: 'lib:' + b.id }), rg0);
    });
    var same = cands.filter(function (b) { return laneOfLib(b) === lane; }); if (same.length) cands = same;
    return cands.length ? L.pickFrom(p, cands) : null;
  }
  function wireRound() {
    if (!C.pickRound || C.pickRound._lanes) return;
    var base = C.pickRound;
    C.pickRound = function (p, opt) {
      if (!p || p.guest || isOff(p) || !LD || !LD.on || !LD.on(p) || (p.math && p.math.pin) || (A.toddler && A.toddler(p))) return base.apply(this, arguments);
      var m = mem(p), o = {}, k; for (k in opt || {}) o[k] = opt[k];
      if (p.munchPick) { var rc = chosenRound(p); if (rc) { m.runSubj = rc.ladder.subj; m.run = 1; return rc; } }
      if (!o.subject && !p.nextSubject && m.runSubj && m.run < runOf(p) && C.mixWeights && (m.runSubj === 'math' || m.runSubj === 'reading')) {
        var w = C.mixWeights(p), sw = LD.state(p, m.runSubj).sw;
        if (w[m.runSubj] > 0 && w[m.runSubj] < 1 && !sw) { var c = p.mixCredit || (p.mixCredit = {}); Object.keys(w).forEach(function (j) { c[j] = (c[j] || 0) + w[j]; }); c[m.runSubj] -= 1; o.subject = m.runSubj; }
      }
      o.nearD = m.nD || null;
      var r = base.call(this, p, o);
      if (r && r.skill && r.ladder && !r.review && r.ladder.kind !== 'review') { try { steer(p, r, m); } catch (e) { if (A.debug) console.warn(e); } }
      var sj = r && r.skill ? C.subjectOf(r.skill) : null; if (sj && sj === m.runSubj) m.run = (m.run || 0) + 1; else { m.runSubj = sj; m.run = 1; }
      return r;
    };
    C.pickRound._lanes = true;
  }
  wireRound();

  var ME = A.MunchLanes = { CFG: CFG, LANES: LANES, V: V, laneOfSkill: laneOfSkill, laneOfLib: laneOfLib, members: members, steps: steps, eligible: eligible, ruleFor: ruleFor,
    boards: boards, snacks: snacks, reset: reset, mem: mem, rangeOf: rangeOf, near: near, isNb: isNb, note: note, libNear: libNear, genNear: genNear, choose: chosen, laneOfRule: laneOfRule, RUN: RUN, setOff: function (v) { ML_OFF.off = !!v; } };
  Object.defineProperty(ME, 'off', { get: function () { return ML_OFF.off; }, set: function (v) { ML_OFF.off = !!v; } });
})(window.Arcade);
