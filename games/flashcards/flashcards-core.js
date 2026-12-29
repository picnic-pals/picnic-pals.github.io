/* Picnic Pals — Flash Cards core (design: _design/flashcards-1202.md).
   Pure logic, no DOM: the fact list, Leitner boxes, round dealing, answer choices, strategy hints and the picnic-basket reward.
   Everything is stored per profile in p.games.flash (this device only). No timers, no streak loss, a miss never removes a basket item. */
(function (A) {
  'use strict';
  var CFG = {
    BASKET_SIZE: 6,        // items that fill a picnic basket (owner: 6, not 12). One place to tune it.
    STREAK_FOR_PICK: 3,    // first-try correct answers in a row that earn one pick
    MIN_GROUPS: 3,         // a full basket has items from at least this many groups
    OFFER: 3,              // items offered per pick (each from a different group)
    ROUND_SIZE: 10,
    NEW_PER_ROUND: 3,
    BOX_MAX: 4,
    UNLOCK_PCT: 0.8,       // share of a level in box 3+ that opens the next level
    FAST_MS: 3500,         // a first-ever right answer this quick starts the fact in box 3 (never shown to the kid)
    BAND: 0.6,             // new facts are at most this much (grade units) harder than the hardest fact in box 2+
    INTERVAL: { 1: 0, 2: 2, 3: 4, 4: 8 }, // rounds between looks (box 3 and 4 also need a new day)
    BOX4_DAYS: 7
  };

  /* ---------- the facts ---------- */
  var LEVELS = [
    { id: 'A', name: 'Adding to 10', note: 'warm-ups' },
    { id: 'B1', name: 'Adding to 20: across ten', note: '8 + 5' },
    { id: 'B2', name: 'Adding to 20: ten and ones', note: '6 + 12' },
    { id: 'C', name: 'Adding to 30', note: '14 + 9' },
    { id: 'D1', name: 'Taking away to 10', note: '9 - 3' },
    { id: 'D2', name: 'Taking away to 20: across ten', note: '13 - 5' },
    { id: 'D3', name: 'Taking away to 20: teens', note: '20 - 8' },
    { id: 'D4', name: 'Taking away to 30', note: '30 - 12' }
  ];
  var PIN_ADD = ['8+5', '8+7', '8+9', '6+12', '6+14'];   // the owner's examples: always in the first rounds of level B
  var PIN_SUB = ['13-5', '20-8', '30-12'];               // the first subtraction facts offered once their addition partner is learned
  var FACTS = [], BY = {};
  function add(f) { f.id = f.a + f.op + f.b; if (BY[f.id]) return; f.ans = f.op === '+' ? f.a + f.b : f.a - f.b; FACTS.push(f); BY[f.id] = f; }
  function dAdd(l, a, b) { var s = a + b, x = Math.max(a, b), y = Math.min(a, b), d;
    if (l === 'A') d = 2.3 + 0.05 * s; else if (l === 'B1') d = 3.3 + 0.04 * (s - 11); else if (l === 'B2') d = 3.7 + 0.04 * (s - 12); else d = 4.2 + 0.04 * (s - 21);
    if (a === b) d -= 0.2; else if (Math.abs(a - b) === 1 && x <= 9) d -= 0.1; if (x === 9 || y === 9) d -= 0.1; return Math.round(d * 100) / 100; }
  var a, b;
  for (a = 1; a <= 9; a++) for (b = a; b <= 9; b++) if (a + b <= 10) add({ a: a, b: b, op: '+', lvl: 'A', d: dAdd('A', a, b) });
  for (a = 2; a <= 9; a++) for (b = 2; b <= 9; b++) if (a + b >= 11) add({ a: a, b: b, op: '+', lvl: 'B1', d: dAdd('B1', a, b) });
  for (a = 2; a <= 9; a++) for (b = 11; b <= 18; b++) if (a + b <= 20) add({ a: a, b: b, op: '+', lvl: 'B2', d: dAdd('B2', a, b) });
  for (a = 2; a <= 9; a++) for (b = 12; b <= 19; b++) if (a + b >= 21 && a + b <= 30) add({ a: a, b: b, op: '+', lvl: 'C', d: dAdd('C', a, b) });
  for (a = 11; a <= 19; a++) for (b = a; b <= 19; b++) if (a + b <= 30) add({ a: a, b: b, op: '+', lvl: 'C', d: dAdd('C', a, b) + 0.2 });
  for (a = 2; a <= 9; a++) add({ a: a, b: 20, op: '+', lvl: 'C', d: 3.9 });
  var ADDS = FACTS.slice();
  // subtraction = the inverse of each addition fact, n - x for both addends (so 8 + 5 teaches 13 - 5 and 13 - 8)
  ADDS.forEach(function (f) {
    var lv = f.lvl === 'A' ? 'D1' : f.lvl === 'B1' ? 'D2' : f.lvl === 'B2' ? 'D3' : 'D4', n = f.a + f.b;
    [f.a, f.b].forEach(function (x) { var y = n - x; if (y < 1) return; var s = { a: n, b: x, op: '-', lvl: lv, partner: f.id, d: Math.round((f.d + 0.1 + (n > 20 && x < 20 ? 0.1 : 0)) * 100) / 100 }; add(s); if (BY[s.id] && !BY[s.id].partner) BY[s.id].partner = f.id; });
  });
  // a subtraction fact can come from several addition facts (e.g. 18 - 6 from 6 + 12): keep every partner
  FACTS.forEach(function (f) { if (f.op === '-') f.partners = []; });
  ADDS.forEach(function (f) { var n = f.a + f.b; [f.a, f.b].forEach(function (x) { var s = BY[n + '-' + x]; if (s && s.partners.indexOf(f.id) < 0) s.partners.push(f.id); }); });
  function pinned(id) { return PIN_ADD.indexOf(id) >= 0 || PIN_SUB.indexOf(id) >= 0; }
  FACTS.forEach(function (f) { f.pinned = pinned(f.id); if (f.op === '+') f.strat = stratOf(f); else f.strat = 'think'; });
  function stratOf(f) {
    var x = Math.max(f.a, f.b), y = Math.min(f.a, f.b), s = f.a + f.b;
    if (f.a === f.b && x <= 10) return 'double';
    if (f.lvl === 'A') return 'count';
    if (f.lvl === 'B1') return 'make10';
    if (f.lvl === 'B2') return 'teen';
    if (y === 20 || x === 20) return 'tens';
    return 'next10';
  }
  function dayNo(ts) { var d = new Date(ts); return Math.floor((ts - d.getTimezoneOffset() * 60000) / 86400000); }

  /* ---------- the picnic basket: groups and items (art ids live in flashcards-art.js; no eggs, no baked sweets) ---------- */
  var GROUPS = [
    { id: 'fruit', name: 'Fruit' }, { id: 'drinks', name: 'Drinks' }, { id: 'mains', name: 'Sandwiches and snacks' },
    { id: 'treats', name: 'Treats' }, { id: 'extras', name: 'Blanket extras' }
  ];
  var ITEMS = [];
  function items(g, list) { list.forEach(function (x) { ITEMS.push({ id: x[0], name: x[1], group: g }); }); }
  items('fruit', [['apple', 'Apple'], ['strawberry', 'Strawberry'], ['banana', 'Banana'], ['grapes', 'Grapes'], ['watermelon', 'Watermelon'], ['orange', 'Orange'], ['pear', 'Pear'], ['cherries', 'Cherries']]);
  items('drinks', [['lemonade', 'Lemonade'], ['juice_box', 'Juice box'], ['milk', 'Milk'], ['water_bottle', 'Water']]);
  items('mains', [['cheese_sandwich', 'Sandwich'], ['jam_sandwich', 'Jam sandwich'], ['turkey_wrap', 'Turkey wrap'], ['pasta_salad', 'Pasta salad'], ['veggie_sticks', 'Veggie sticks']]);
  items('treats', [['pretzel', 'Pretzel'], ['popcorn', 'Popcorn'], ['cheese_crackers', 'Crackers'], ['fruit_cup', 'Fruit cup'], ['bread_roll', 'Bread roll']]);
  items('extras', [['napkin', 'Napkin'], ['flower_vase', 'Flowers'], ['ladybug', 'Ladybug'], ['sun_hat', 'Sun hat']]);
  var ITEM_BY = {}; ITEMS.forEach(function (i) { ITEM_BY[i.id] = i; });

  /* ---------- per-profile state ---------- */
  function blank() { return { v: 1, rounds: 0, facts: {}, basket: { items: [], streak: 0, pending: null, done: false }, picnics: 0, stars: 0, last: null, noPad: false, lastDay: 0 }; }
  function load(p) {
    var g = (p && p.games && p.games.flash), st = blank(), k;
    if (g && typeof g === 'object') {
      st.rounds = g.rounds | 0; st.picnics = g.picnics | 0; st.stars = g.stars | 0; st.noPad = !!g.noPad; st.last = g.last || null; st.lastDay = g.lastDay | 0;
      Object.keys(g.facts || {}).forEach(function (id) { if (BY[id]) { var s = g.facts[id]; st.facts[id] = { b: Math.min(CFG.BOX_MAX, Math.max(1, s.b | 0 || 1)), n: s.n | 0, r: s.r | 0, w: s.w | 0, lr: s.lr | 0, ld: s.ld | 0, m: s.m | 0, ms: s.ms | 0 }; } });
      var b0 = g.basket || {};
      st.basket = { items: (b0.items || []).filter(function (x) { return ITEM_BY[x]; }).slice(0, CFG.BASKET_SIZE), streak: b0.streak | 0, done: !!b0.done,
        pending: (b0.pending || []).filter(function (x) { return ITEM_BY[x]; }).length ? b0.pending.filter(function (x) { return ITEM_BY[x]; }) : null };
    }
    return st;
  }
  function save(p, st) {
    if (!p || p.guest) return;
    p.games = p.games || {};
    p.games.flash = JSON.parse(JSON.stringify(st));
    if (A.Store && A.Store.save) A.Store.save();
  }
  function fs(st, id) { return st.facts[id] || null; }
  function box(st, id) { var s = st.facts[id]; return s ? s.b : 0; }
  function isOn(st, id) { return box(st, id) >= 3; }
  function levelFacts(l) { return FACTS.filter(function (f) { return f.lvl === l; }); }
  function share(st, ls) { var all = []; ls.forEach(function (l) { all = all.concat(levelFacts(l)); }); if (!all.length) return 0; return all.filter(function (f) { return isOn(st, f.id); }).length / all.length; }
  function levelOpen(st, l) {
    if (l === 'A' || l === 'B1') return true;
    if (l === 'B2') return share(st, ['B1']) >= CFG.UNLOCK_PCT;
    if (l === 'C') return share(st, ['B1', 'B2']) >= CFG.UNLOCK_PCT;
    return true;   // subtraction opens fact by fact (see factOpen)
  }
  function factOpen(st, f) {
    if (f.op === '+') return levelOpen(st, f.lvl) || (f.pinned && PIN_ADD.indexOf(f.id) >= 0);
    // a subtraction fact opens once one of its addition partners is in box 3 or higher (8 + 5 first, then 13 - 5)
    return f.partners.some(function (id) { return isOn(st, id); });
  }

  /* ---------- Leitner ---------- */
  function due(st, f, round, day) {
    var s = st.facts[f.id]; if (!s) return false;
    if (s.b === 1) return true;
    if (s.b === 2) return round - s.lr >= CFG.INTERVAL[2];
    if (s.b === 3) return round - s.lr >= CFG.INTERVAL[3] && day !== s.ld;
    return day - s.ld >= CFG.BOX4_DAYS || (round - s.lr >= CFG.INTERVAL[4] && day !== s.ld && false);
  }
  /* A right answer moves a fact up one box (first-ever and quick: to box 3); a miss moves it down one box (never below 1).
     "first" = the first look at this fact in the round; later looks (a missed card coming back) never move it again. */
  function record(st, f, ok, ms, round, day, first) {
    var s = st.facts[f.id], isNew = !s;
    if (isNew) s = st.facts[f.id] = { b: 1, n: 0, r: 0, w: 0, lr: round, ld: day, m: 0, ms: 0 };
    var from = s.b;
    s.n++; s.lr = round; s.ld = day;
    if (ok) { s.r++; s.m = 0; if (ms) s.ms = s.ms ? Math.round(s.ms * 0.6 + ms * 0.4) : ms; }
    else { s.w++; s.m++; }
    if (A.Evidence.classify({retry:!first}).independent) {
      if (ok) s.b = Math.min(CFG.BOX_MAX, from + ((isNew && ms && ms <= CFG.FAST_MS) ? 2 : 1));
      else s.b = Math.max(1, from - 1);
    }
    return { from: isNew ? 0 : from, to: s.b };
  }

  /* ---------- dealing a round ---------- */
  function rngOf(r) { return typeof r === 'function' ? r : Math.random; }
  function shuf(r, arr) { var x = arr.slice(), i, j, t; for (i = x.length - 1; i > 0; i--) { j = Math.floor(rngOf(r)() * (i + 1)); t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function ord(l) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === l) return i; return 99; }
  function maxKnownD(st) { var m = 2.3; FACTS.forEach(function (f) { var s = st.facts[f.id]; if (s && s.b >= 2 && f.d > m) m = f.d; }); return m; }
  function newQueue(st) {
    var cap = maxKnownD(st) + CFG.BAND, q = [];
    PIN_ADD.forEach(function (id) { if (!st.facts[id]) q.push(BY[id]); });
    FACTS.forEach(function (f) { if (st.facts[f.id] || f.lvl === 'A' || q.indexOf(f) >= 0) return; if (!factOpen(st, f)) return; if (f.d > cap && !f.pinned) return; q.push(f); });
    var pinSub = q.filter(function (f) { return PIN_SUB.indexOf(f.id) >= 0; }), rest = q.filter(function (f) { return PIN_SUB.indexOf(f.id) < 0 && PIN_ADD.indexOf(f.id) < 0; });
    var head = q.filter(function (f) { return PIN_ADD.indexOf(f.id) >= 0; });
    rest.sort(function (x, y) { return x.d - y.d || ord(x.lvl) - ord(y.lvl); });
    // a subtraction fact joins after at most 2 addition facts, never next to its own partner (look-alike interference)
    return head.concat(pinSub, rest);
  }
  function easyPool(st, round, day, notId) {
    // leftover fill cards: adding-to-10 facts, used only after the real work cards
    var A1 = levelFacts('A').filter(function (f) { return f.id !== notId; });
    A1.sort(function (x, y) { return x.d - y.d; });
    return A1;
  }
  /* deal(st, opts): returns [{id, kind: 'new'|'weak'|'review'|'easy'}] for one round (ROUND_SIZE cards). New facts appear twice
     (the second look 3+ cards later, not counted as a box move). No warm-up card — the first card is real work. */
  function deal(st, opts) {
    opts = opts || {}; var r = opts.rng, round = st.rounds, day = opts.day != null ? opts.day : dayNo(opts.now || Date.now());
    var N = CFG.ROUND_SIZE;
    var known = FACTS.filter(function (f) { return st.facts[f.id]; });
    var weak = known.filter(function (f) { return st.facts[f.id].b <= 2 && due(st, f, round, day); });
    weak.sort(function (x, y) { return st.facts[x.id].b - st.facts[y.id].b || st.facts[x.id].lr - st.facts[y.id].lr; });
    var review = known.filter(function (f) { return st.facts[f.id].b >= 3 && due(st, f, round, day); });
    review = shuf(r, review);
    var nq = newQueue(st);
    var newN = weak.length >= 8 ? 1 : CFG.NEW_PER_ROUND;
    var news = nq.slice(0, newN);
    var reviewN = Math.min(review.length, 2), weakN;
    var slotsNew = news.length * 2;
    weakN = Math.min(weak.length, N - slotsNew - reviewN);
    if (weakN < 0) { weakN = 0; }
    var body = [];
    news.forEach(function (f) { body.push({ f: f, kind: 'new' }); });
    weak.slice(0, weakN).forEach(function (f) { body.push({ f: f, kind: 'weak' }); });
    review.slice(0, reviewN).forEach(function (f) { body.push({ f: f, kind: 'review' }); });
    // fill: more weak, more review, more new (once). Easy adding-to-10 cards pad the end only.
    var extra = [];
    weak.slice(weakN).forEach(function (f) { extra.push({ f: f, kind: 'weak' }); });
    review.slice(reviewN).forEach(function (f) { extra.push({ f: f, kind: 'review' }); });
    nq.slice(newN, newN + 2).forEach(function (f) { extra.push({ f: f, kind: 'new', once: true }); });
    var need = N - (body.reduce(function (n, x) { return n + (x.kind === 'new' ? 2 : 1); }, 0));
    var seen = {}; body.forEach(function (x) { seen[x.f.id] = 1; });
    extra.forEach(function (x) { if (need <= 0 || seen[x.f.id]) return; var cost = x.kind === 'new' && !x.once ? 2 : 1; if (cost > need) return; body.push(x); seen[x.f.id] = 1; need -= cost; });
    var easySeq = [];
    easyPool(st).forEach(function (f) { if (need <= 0 || seen[f.id]) return; easySeq.push({ id: f.id, kind: 'easy' }); seen[f.id] = 1; need -= 1; });
    // order: a shuffle with no look-alike pair back to back (a fact and its inverse, or two cards of one fact)
    var newIds = {}; news.forEach(function (f) { newIds[f.id] = 1; });
    var firsts = shuf(r, body.filter(function (x) { return !newIds[x.f.id]; })), newFirsts = shuf(r, body.filter(function (x) { return newIds[x.f.id]; }));
    // new facts take random spots among the first 4, leaving room for a second look 3+ cards later in a 10-card round
    var slotCap = Math.min(4, Math.max(body.length, newFirsts.length));
    if (slotCap < newFirsts.length) slotCap = newFirsts.length;
    var slots = []; while (slots.length < newFirsts.length) { var sp = Math.floor(rngOf(r)() * slotCap); if (slots.indexOf(sp) < 0) slots.push(sp); }
    var seq = [], ni = 0, oi = 0;
    for (var bi = 0; bi < body.length; bi++) { var x = slots.indexOf(bi) >= 0 ? newFirsts[ni++] : firsts[oi++]; if (x) seq.push({ id: x.f.id, kind: x.kind }); }
    while (ni < newFirsts.length) { var nx = newFirsts[ni++]; if (nx) seq.push({ id: nx.f.id, kind: nx.kind }); }
    while (oi < firsts.length) { var ox = firsts[oi++]; if (ox) seq.push({ id: ox.f.id, kind: ox.kind }); }
    // second looks of new facts, 3+ cards after the first look
    news.forEach(function (f) {
      var at = -1, i; for (i = 0; i < seq.length; i++) if (seq[i].id === f.id) { at = i; break; }
      var pos = Math.min(seq.length, at + 3 + Math.floor(rngOf(r)() * 2)); seq.splice(pos, 0, { id: f.id, kind: 'new', repeat: true });
    });
    function firstIx(id) { var k; for (k = 0; k < seq.length; k++) if (seq[k].id === id && !seq[k].repeat) return k; return -1; }
    function spaceRepeats() {
      var pass, ix, fi, t, moved;
      for (pass = 0; pass < 8; pass++) {
        moved = false;
        for (ix = 0; ix < seq.length; ix++) {
          if (!seq[ix].repeat) continue;
          fi = firstIx(seq[ix].id);
          if (fi < 0 || ix - fi >= 3) continue;
          if (ix < seq.length - 1 && seq[ix + 1].id !== seq[ix].id) {
            t = seq[ix]; seq[ix] = seq[ix + 1]; seq[ix + 1] = t; moved = true;
          } else if (easySeq.length) {
            seq.splice(ix, 0, easySeq.shift()); moved = true;
          }
        }
        if (!moved) break;
      }
    }
    spaceRepeats();
    // repair look-alike neighbours by swapping forward
    function alike(x, y) { var fx = BY[x.id], fy = BY[y.id]; if (x.id === y.id) return true; return !!(fx && fy && fx.op !== fy.op && ((fx.partners && fx.partners.indexOf(fy.id) >= 0) || (fy.partners && fy.partners.indexOf(fx.id) >= 0))); }
    for (var i = 1; i < seq.length - 1; i++) if (alike(seq[i - 1], seq[i])) { var t2 = seq[i]; seq[i] = seq[i + 1]; seq[i + 1] = t2; }
    spaceRepeats();
    easySeq.forEach(function (e) { if (seq.length < N) seq.push(e); });
    seq = seq.slice(0, N);
    spaceRepeats();
    // if a second look was pushed past N, we may have sliced it off: put it back at the end, dropping a trailing easy if needed
    news.forEach(function (f) {
      var n = 0, k; for (k = 0; k < seq.length; k++) if (seq[k].id === f.id) n++;
      if (n >= 2) return;
      var hasFirst = seq.some(function (e) { return e.id === f.id && !e.repeat; });
      if (!hasFirst) return;
      var drop = -1; for (k = seq.length - 1; k >= 0; k--) if (seq[k].kind === 'easy') { drop = k; break; }
      if (drop >= 0) seq.splice(drop, 1);
      else if (seq.length >= N) seq.pop();
      seq.push({ id: f.id, kind: 'new', repeat: true });
    });
    spaceRepeats();
    seq = seq.slice(0, N);
    return seq;
  }

  /* ---------- the answer cards ---------- */
  function choices(f, r, n) {
    n = n || 4; var ans = f.ans, c = {}, cand = [], a1 = f.a, b1 = f.b;
    var near = shuf(r, [ans - 1, ans + 1, ans - 2, ans + 2]);
    near.forEach(function (x) { cand.push(x); });
    if (f.op === '+') { cand.push(Math.abs(a1 - b1)); cand.push(ans + 10); cand.push(ans - 10); cand.push(Math.max(a1, b1) + 1); }
    else { cand.push(a1 + b1); cand.push(ans + 10); cand.push(ans - 10); cand.push(b1 + 1); }
    var out = [ans]; c[ans] = 1;
    // two near numbers first, then a "slip" answer, then anything near
    var order = [cand[0], cand[1], cand[4], cand[2], cand[3], cand[5], cand[6], cand[7]];
    order.forEach(function (x) { if (out.length < n && x >= (f.op === '+' ? 1 : 0) && x <= 40 && !c[x]) { c[x] = 1; out.push(x); } });
    for (var k = 3; out.length < n; k++) { [ans + k, ans - k].forEach(function (x) { if (out.length < n && x >= (f.op === '+' ? 1 : 0) && !c[x]) { c[x] = 1; out.push(x); } }); }
    out = shuf(r, out);
    return { list: out, answerIdx: out.indexOf(ans) };
  }
  function modeFor(st, f, opts) {
    var s = st.facts[f.id];
    if (s && s.m >= 2) return 'two';                                   // two misses in a row: a gentle 2-choice card
    if (s && s.b >= 4 && !st.noPad && !(opts && opts.noPad)) return 'pad';
    return 'four';
  }
  function makeCard(st, entry, opts) {
    opts = opts || {}; var f = BY[entry.id], mode = modeFor(st, f, opts), card = { fact: f, kind: entry.kind, repeat: !!entry.repeat, mode: mode };
    if (mode === 'four') card.ch = choices(f, opts.rng, 4);
    else if (mode === 'two') card.ch = choices(f, opts.rng, 2);
    card.say = sayParts(f);
    return card;
  }
  function sayParts(f) { return ['bbq_whats', f.a, f.op === '+' ? 'w_plus' : 'w_minus', f.b]; }
  function sayAnswer(f) { return [f.a, f.op === '+' ? 'w_plus' : 'w_minus', f.b, 'w_is', f.ans]; }

  /* ---------- strategy hints (shown after a miss; pictures drawn by the page) ---------- */
  function hint(f) {
    var a2 = f.a, b2 = f.b, ans = f.ans, big, small, need, rest;
    if (f.op === '-') {
      var n = f.a, m = f.b, hops = [], cur = m, t = Math.ceil((m + 1) / 10) * 10;
      if (t < n && t > m) { hops.push(t - m); cur = t; }
      hops.push(n - cur);
      return { kind: 'line', start: m, end: n, hops: hops,
        text: 'Think of adding: ' + m + ' + ' + ans + ' = ' + n + '. So ' + n + ' - ' + m + ' = ' + ans + '.',
        steps: ['Start at ' + m + ' and count up to ' + n + '.', hops.length > 1 ? 'Hop ' + hops[0] + ' to ' + (m + hops[0]) + ', then ' + hops[1] + ' more.' : 'Hop ' + hops[0] + ' to ' + n + '.'] };
    }
    if (f.strat === 'double') return { kind: 'double', a: a2, text: 'Doubles! ' + a2 + ' and ' + a2 + ' make ' + ans + '.', steps: ['Two rows of ' + a2 + '.'] };
    if (f.strat === 'make10') {
      big = Math.max(a2, b2); small = Math.min(a2, b2); need = 10 - big; rest = small - need;
      if (need <= 0 || rest < 0) return { kind: 'line', start: big, end: ans, hops: [small], text: 'Start at ' + big + ' and count on ' + small + ' to land on ' + ans + '.', steps: ['Count on ' + small + '.'] };
      return { kind: 'make10', big: big, need: need, rest: rest, text: 'Make ten! ' + big + ' needs ' + need + ' to fill the ten. ' + small + ' - ' + need + ' = ' + rest + ' left. Ten and ' + rest + ' make ' + ans + '.',
        steps: [big + ' and ' + need + ' make ten.', 'There are ' + rest + ' left over.', 'Ten and ' + rest + ' make ' + ans + '.'] };
    }
    if (f.strat === 'teen') {
      big = Math.max(a2, b2); small = Math.min(a2, b2); var ones = big - 10, sum1 = ones + small;
      if (sum1 === 10) return { kind: 'tens2', ones: ones, add: small, text: big + ' is ten and ' + ones + '. ' + ones + ' + ' + small + ' makes another ten! Ten and ten make ' + ans + '.', steps: ['Ten and ' + ones + '.', ones + ' and ' + small + ' make ten.', 'Ten and ten make ' + ans + '.'] };
      return { kind: 'teen', ones: ones, add: small, sum: sum1, text: big + ' is ten and ' + ones + '. ' + ones + ' + ' + small + ' = ' + sum1 + '. Ten and ' + sum1 + ' make ' + ans + '.', steps: ['Ten and ' + ones + '.', ones + ' + ' + small + ' = ' + sum1 + '.', 'Ten and ' + sum1 + ' make ' + ans + '.'] };
    }
    if (f.strat === 'tens') { big = Math.max(a2, b2); small = Math.min(a2, b2); return { kind: 'line', start: 20, end: ans, hops: [small], text: '20 and ' + small + ' more make ' + ans + '.', steps: ['Start at 20.', 'Count on ' + small + '.'] }; }
    if (f.strat === 'next10') {
      big = Math.max(a2, b2); small = Math.min(a2, b2); var nt = Math.ceil((big + 1) / 10) * 10; need = nt - big; rest = small - need;
      if (big % 10 !== 0 && need > 0 && rest >= 0 && small >= need) return { kind: 'line', start: big, end: ans, hops: rest > 0 ? [need, rest] : [need], text: big + ' needs ' + need + ' to reach ' + nt + '. Then ' + rest + ' more makes ' + ans + '.', steps: ['Hop ' + need + ' to ' + nt + '.', 'Then ' + rest + ' more.'] };
      return { kind: 'line', start: big, end: ans, hops: [small], text: 'Start at ' + big + ' and count on ' + small + '.', steps: ['Count on ' + small + '.'] };
    }
    big = Math.max(a2, b2); small = Math.min(a2, b2);
    return { kind: 'line', start: big, end: ans, hops: [small], text: 'Start at ' + big + ' (the bigger one) and count on ' + small + ' to land on ' + ans + '.', steps: ['Count on ' + small + '.'] };
  }

  /* ---------- the picnic basket ---------- */
  function groupsIn(itemsArr) { var g = {}; itemsArr.forEach(function (id) { g[ITEM_BY[id].group] = 1; }); return Object.keys(g); }
  function basketFull(bk) { return bk.items.length >= CFG.BASKET_SIZE && groupsIn(bk.items).length >= CFG.MIN_GROUPS; }
  /* offer(): 3 items from 3 different groups. Groups she has least of first, items she doesn't have yet. When the basket is getting full and
     still has too few groups, only new groups are offered (so the last pick can always make it full). */
  function offer(st, r) {
    var bk = st.basket, have = bk.items, gs = groupsIn(have), left = CFG.BASKET_SIZE - have.length, mustNew = (gs.length + (left - 1)) < CFG.MIN_GROUPS;
    var cnt = {}; have.forEach(function (id) { var g = ITEM_BY[id].group; cnt[g] = (cnt[g] || 0) + 1; });
    var gl = shuf(r, GROUPS.map(function (g) { return g.id; }));
    if (mustNew) gl = gl.filter(function (g) { return !cnt[g]; });
    gl.sort(function (x, y) { return (cnt[x] || 0) - (cnt[y] || 0); });
    var pickG = gl.slice(0, CFG.OFFER), out = [];
    pickG.forEach(function (g) {
      var pool = ITEMS.filter(function (i) { return i.group === g && have.indexOf(i.id) < 0; });
      if (!pool.length) pool = ITEMS.filter(function (i) { return i.group === g; });
      out.push(shuf(r, pool)[0].id);
    });
    return shuf(r, out);
  }
  /* streakRight(): a first-try correct answer. Returns true when a pick is now waiting. A miss only resets the count. */
  function streakRight(st, r) {
    var bk = st.basket; if (bk.pending || bk.done) return false;
    bk.streak++;
    if (bk.streak >= CFG.STREAK_FOR_PICK) { bk.pending = offer(st, r); bk.streak = 0; return true; }
    return false;
  }
  function streakMiss(st) { st.basket.streak = 0; }
  function pickItem(st, id) {
    var bk = st.basket; if (!bk.pending || bk.pending.indexOf(id) < 0 || bk.items.length >= CFG.BASKET_SIZE) return { ok: false };
    bk.items.push(id); bk.pending = null; bk.streak = 0;
    var full = basketFull(bk);
    if (full) { bk.done = true; st.picnics++; }
    return { ok: true, full: full, count: bk.items.length };
  }
  function newBasket(st) { st.basket = { items: [], streak: 0, pending: null, done: false }; }

  /* ---------- progress summaries ---------- */
  function counts(st) {
    var c = { total: 0, got: 0, learning: 0, seen: 0 }, byBox = [0, 0, 0, 0, 0];
    FACTS.forEach(function (f) { var s = st.facts[f.id]; if (!s) return; c.seen++; byBox[s.b]++; if (s.b >= 4) c.got++; else c.learning++; });
    c.total = FACTS.length; c.byBox = byBox; return c;
  }
  function shaky(st, n) {
    return FACTS.filter(function (f) { var s = st.facts[f.id]; return s && s.w > 0 && s.b <= 2; }).sort(function (x, y) { return st.facts[y.id].w - st.facts[x.id].w; }).slice(0, n || 8);
  }

  A.Flash = {
    CFG: CFG, LEVELS: LEVELS, FACTS: FACTS, BY: BY, PIN_ADD: PIN_ADD, PIN_SUB: PIN_SUB, GROUPS: GROUPS, ITEMS: ITEMS, ITEM_BY: ITEM_BY,
    blank: blank, load: load, save: save, box: box, due: due, record: record, deal: deal, newQueue: newQueue, levelOpen: levelOpen, factOpen: factOpen, share: share, levelFacts: levelFacts,
    choices: choices, makeCard: makeCard, modeFor: modeFor, sayParts: sayParts, sayAnswer: sayAnswer, hint: hint,
    offer: offer, streakRight: streakRight, streakMiss: streakMiss, pickItem: pickItem, newBasket: newBasket, basketFull: basketFull, groupsIn: groupsIn,
    counts: counts, shaky: shaky, dayNo: dayNo
  };
})(window.Arcade = window.Arcade || {});
