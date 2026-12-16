/* Picnic Pals - Spelling Basketball (hoops, 12/11): words, spelling levels, the round plan and the shot rules. No DOM here
   (games/hoops/hoops.js draws it; _test/hoops-1211-test.js checks it).
   - A round is 8 words. Every 2nd right word earns one free throw, taken right away (up to 4 shots).
   - A missed word has no penalty: "Let's try that one later". It comes back later in the round with a hint (the next right tile
     glows). The miss still uses up its spot in the round.
   - 7 or 8 of the 8 right at the first try: a bonus challenge word (one step harder). Spelling it earns the gold bonus shot.
   - Spelling stages: 1 short-vowel words (cat), 2 beginning blends (frog), 3 sh / ch / th (and ck) words (fish), 4 silent-e words (kite),
     5 vowel teams (rain), 6 r-controlled vowels (car), 7 ou / ow / oo (cow), 8 two-syllable words (window). Leveling runs through stages 1-8.
     progress-1213: the stage follows the shared step rule (js/core/progress.js): up after 5 of the last 6 first tries, down one
     stage after 3 first-try misses in a row (or 4 of the last 6), and a short warm-up after a break of 3+ days.
   - Shot: two taps. A marker bounces on the distance bar, a tap locks it; then a marker bounces on the aim bar, a tap locks it.
     Both in green = a make. Both at least in the yellow band (one or both just outside green) = a near miss that rolls in about half
     the time. Otherwise a miss. 2 missed shots in a row: slower (about 15%) and a wider green. 3 makes in a row: a little faster
     (capped). Nothing earned is ever taken away.
   Saved per player in p.games.hoops. */
(function (A) {
  'use strict';
  var RNG = Math.random;
  function pick(a) { return a[Math.floor(RNG() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(RNG() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- words ----------
     pic = the picture under art/icons/ (picture_words first; three come from the matching object/animal pictures).
     No egg or egg foods (so no cake). The word clip is found at run time (pw_<word>, else c_<word>); a word without a clip is
     said by the browser voice. */
  var PW = 'picture_words/';
  var STAGES = [null,
    { id: 1, name: 'Short vowel words', words: [
      ['cat', PW + 'rhymes/cat'], ['dog', PW + 'words/dog'], ['sun', PW + 'words/sun'], ['pig', PW + 'words/pig'], ['bus', PW + 'words/bus'],
      ['map', PW + 'words/map'], ['fox', PW + 'words/fox'], ['bed', PW + 'words/bed'], ['hen', PW + 'words2/hen'], ['cup', PW + 'words2/cup'],
      ['van', PW + 'words2/van'], ['bat', PW + 'rhymes/bat'], ['hat', PW + 'rhymes/hat'], ['fan', PW + 'words2/fan'], ['log', PW + 'words2/log'],
      ['pan', PW + 'words2/pan'], ['net', PW + 'words2/net'], ['cap', PW + 'words2/cap'], ['jam', PW + 'words2/jam'], ['web', PW + 'words2/web'],
      ['bag', PW + 'words2/bag'], ['pen', 'objects/pen'], ['pin', 'objects/pin'], ['box', 'objects/box'],
      // 12/14 more words (art already in the game)
      ['ant', 'animals/ant'], ['leg', 'body/leg'], ['pot', PW + 'words2/pot'], ['mat', PW + 'rhymes/mat'],
      ['rat', PW + 'rhymes/rat'] ] },
    { id: 2, name: 'Beginning blends', words: [
      ['frog', PW + 'words2/frog'], ['star', PW + 'rhymes/star'], ['sled', PW + 'rhymes/sled'], ['drum', PW + 'words2/drum'], ['plum', PW + 'colors/plum'],
      ['clock', PW + 'rhymes/clock'], ['spoon', PW + 'rhymes/spoon'],
      ['tent', 'objects/tent'], ['milk', PW + 'words/milk'],
      // 12/14 more words (art already in the game)
      ['crab', 'animals/crab'], ['grass', PW + 'words2/grass'], ['lamp', PW + 'words2/lamp'], ['stop', 'ui/stop'],
      ['gift', 'ui/gift'], ['wind', 'nature/wind'] ] },
    { id: 3, name: 'sh, ch, th words', words: [
      ['fish', PW + 'words/fish'], ['ship', 'objects/ship'], ['shell', PW + 'words/shell'], ['chick', 'animals/chick'], ['chain', PW + 'rhymes/chain'],
      ['tooth', PW + 'words/tooth'], ['duck', PW + 'words/duck'], ['sock', PW + 'words/sock'],
      ['sheep', 'animals/sheep'], ['shoe', 'objects/shoe'], ['shirt', 'objects/shirt'], ['whale', 'animals/whale'], ['rock', 'nature/rock'],
      ['lock', 'objects/lock'], ['ring', 'objects/ring'],
      // 12/14 more words (art already in the game)
      ['brick', 'nature/brick'], ['wing', 'animals/wing'], ['trash', 'chrome/trash'] ] },
    { id: 4, name: 'Silent e words', words: [
      ['kite', PW + 'words/kite'], ['rose', PW + 'words/rose'], ['nose', PW + 'words/nose'], ['rake', PW + 'rhymes/rake'], ['bike', 'objects/bike'],
      ['bone', 'body/bone'], ['plane', PW + 'rhymes/plane'], ['snake', PW + 'rhymes/snake'],
      ['home', 'ui/home'],
      // 12/14 more words (art already in the game)
      ['slide', 'objects/slide'], ['tire', PW + 'colors/tire'], ['lime', PW + 'words2/lime'], ['plate', 'objects/plate'],
      ['globe', 'nature/globe'], ['ice', 'nature/ice'], ['dice', 'objects/dice'], ['fire', PW + 'words/fire'] ] },
    { id: 5, name: 'Vowel teams', words: [
      ['rain', PW + 'rhymes/rain'], ['train', 'objects/train'], ['snail', 'animals/snail'], ['paint', 'gaps/paint'], ['tree', PW + 'rhymes/tree'],
      ['bee', 'animals/bee'], ['leaf', 'nature/leaf'], ['seal', 'animals/seal'], ['goat', 'animals/goat'], ['boat', 'objects/boat'],
      ['coat', 'objects/coat'], ['soap', 'objects/soap'],
      // 12/14 more words (art already in the game)
      ['peach', 'food/peach'], ['three', PW + 'rhymes/three'], ['cheese', 'food/cheese'], ['sleep', 'objects/sleep'],
      ['steam', 'scenery/steam'], ['key', PW + 'rhymes/key'], ['tie', PW + 'rhymes/tie'], ['feet', 'body/feet'] ] },
    { id: 6, name: 'r-controlled vowels', words: [
      ['car', 'objects/car'], ['shark', 'animals/shark'], ['bird', 'animals/bird'], ['corn', 'food/corn'], ['horse', 'animals/horse'],
      ['fork', PW + 'words2/fork'],
      // 12/14 more words (art already in the game)
      ['jar', PW + 'rhymes/jar'], ['chair', PW + 'rhymes/chair'], ['hair', PW + 'rhymes/hair'], ['bear', 'animals/bear'],
      ['storm', 'nature/storm'], ['shorts', 'objects/shorts'], ['worm', 'animals/worm'] ] },
    { id: 7, name: 'ou, ow, oo words', words: [
      ['cow', 'animals/cow'], ['cloud', 'scenery/cloud'], ['house', 'objects/house'], ['mouse', 'animals/mouse'], ['book', 'objects/book'],
      ['moon', PW + 'rhymes/moon'],
      // 12/14 more words (art already in the game)
      ['coin', PW + 'words2/coin'], ['moose', PW + 'words2/moose'], ['goose', PW + 'words2/goose'], ['door', PW + 'words/door'],
      ['owl', 'animals/owl'], ['foot', PW + 'words/foot'] ] },
    { id: 8, name: 'Two-syllable words', words: [
      ['window', 'objects/window'], ['pumpkin', 'gaps/pumpkin'], ['pencil', 'objects/pencil'], ['magnet', 'objects/magnet'], ['robot', 'objects/robot'],
      // 12/14 more words (art already in the game)
      ['rabbit', 'animals/rabbit'], ['basket', 'objects/basket'], ['butter', PW + 'words2/butter'], ['table', PW + 'words2/table'],
      ['flower', PW + 'words2/flower'], ['tiger', 'animals/tiger'], ['turtle', 'animals/turtle'], ['spider', 'animals/spider'],
      ['monkey', 'animals/monkey'], ['penguin', 'animals/penguin'], ['rocket', PW + 'words/rocket'], ['carrot', 'food/carrot'],
      ['cactus', PW + 'words2/cactus'], ['candle', 'scenery/candle'], ['guitar', PW + 'rhymes/guitar'], ['hammer', PW + 'words/hammer'],
      ['zebra', 'animals/zebra'], ['panda', 'animals/panda'], ['parrot', 'animals/parrot'], ['lizard', 'animals/lizard'],
      ['feather', 'animals/feather'], ['hippo', PW + 'words/hippo'], ['lantern', 'objects/lantern'], ['sunset', 'nature/sunset'],
      ['rainbow', PW + 'words/rainbow'], ['snowman', 'nature/snowman'], ['tomato', 'food/tomato'], ['potato', 'food/potato'],
      ['chicken', 'animals/chicken'], ['cheetah', 'animals/cheetah'], ['dolphin', 'animals/dolphin'] ] }];
  var MAXST = 8, BY = {};
  STAGES.forEach(function (s) { if (!s) return; s.words = s.words.map(function (x) { var o = { w: x[0], pic: 'art/icons/' + x[1] + '.png', stage: s.id }; BY[o.w] = o; return o; }); });
  function clipFiles() { var M = window.ARCADE_TTS_MANIFEST; return (M && M.files) || {}; }
  // the voice part for a word: its built-in clip id when there is one (your own recording of that id still wins), else plain text
  function wordPart(w) {
    var f = clipFiles(), id = f['pw_' + w] ? 'pw_' + w : f['c_' + w] ? 'c_' + w : null;
    return id ? { id: id, text: w } : { text: w };
  }
  function letterPart(l) { return clipFiles()['lt_' + l] ? { id: 'lt_' + l, text: l } : { text: l }; }

  /* ---------- saved state ---------- */
  /* ---------- the shot meter: how hard it is (12/13 review) ----------
     Base speed (seconds per sweep, T) and green share of the bar (g) come from the player's LEVEL: the reading grade a grown-up set
     (p.levels.reading: pk / k / 1 / 2 / 3+), else the age band. Younger = slower and a wider green; 1st / 2nd grade = faster and narrower.
       - adapt (saved, -3..+4): 3 makes in a row = one step harder, 2 misses in a row = one step easier (same rhythm as before).
       - within a round: every made shot speeds the bar up a little and shrinks the green a little (a miss takes one step back).
       - a harder spelling stage shrinks the green a touch.
     Every band has a floor (Tmin / gmin), so a 4-year-old is never asked to hit a bar faster than 1.5 s per sweep or a green under a third. */
  var LEVELS = {
    pk: { T: 1.9, g: 0.44, Tmin: 1.5, gmin: 0.34, y: 0.13, rampT: 0.03, rampG: 0.010, rampMax: 3, stageG: 0.004, goldT: 0.85, goldG: 0.22, goldTmin: 1.2 },
    k:  { T: 1.65, g: 0.40, Tmin: 1.3, gmin: 0.30, y: 0.12, rampT: 0.035, rampG: 0.012, rampMax: 3, stageG: 0.005, goldT: 0.80, goldG: 0.18, goldTmin: 1.0 },
    g1: { T: 1.25, g: 0.32, Tmin: 0.95, gmin: 0.22, y: 0.11, rampT: 0.04, rampG: 0.015, rampMax: 4, stageG: 0.007, goldT: 0.72, goldG: 0.14, goldTmin: 0.8 },
    g2: { T: 1.10, g: 0.28, Tmin: 0.85, gmin: 0.19, y: 0.10, rampT: 0.04, rampG: 0.015, rampMax: 4, stageG: 0.007, goldT: 0.72, goldG: 0.12, goldTmin: 0.7 },
    g3: { T: 1.00, g: 0.26, Tmin: 0.80, gmin: 0.17, y: 0.10, rampT: 0.04, rampG: 0.015, rampMax: 4, stageG: 0.007, goldT: 0.72, goldG: 0.12, goldTmin: 0.7 }
  };
  var ADAPT_MIN = -3, ADAPT_MAX = 4;
  var SP0 = { T: LEVELS.g1.T, g: LEVELS.g1.g };          // (kept for old saves / tests) the first-grade start
  var LIM = { Tmin: 0.8, Tmax: 2.9, gmin: 0.17, gmax: 0.56 };
  // which band: an explicit reading grade wins, else the age band (3 and under, and 4, are "pk"; no age set = like 5)
  function levelOf(p) {
    var v = p && p.levels && p.levels.reading, b = null;
    if (v && v !== 'auto') { b = { pk: 'pk', k: 'k', '1': 'g1', '2': 'g2' }[String(v)] || (+v >= 3 ? 'g3' : null); }
    if (!b) { var ab = A.Age && A.Age.band ? A.Age.band(p || {}) : 'none'; b = { toddler: 'pk', pre: 'pk', pk: 'pk', k: 'k', g1: 'g1', g2: 'g2', g3: 'g3', none: 'k' }[ab] || 'k'; }
    return b;
  }
  function data(p) {
    var g = p.games || (p.games = {}), d = g.hoops;
    if (!d || d.v !== 1) d = g.hoops = { v: 1, stage: 1, last: [], missRun: 0, rounds: 0, words: 0, right: 0, shots: 0, makes: 0, bonusWords: 0, goldMakes: 0,
      sp: { T: SP0.T, g: SP0.g }, adapt: 0, shotRun: { make: 0, miss: 0 }, recent: [] };
    if (!d.sp) d.sp = { T: SP0.T, g: SP0.g };
    if (d.adapt == null) d.adapt = 0;   // (d.sp is the old saved speed; the meter now starts from the player's level and uses adapt)
    if (!d.shotRun) d.shotRun = { make: 0, miss: 0 };
    if (!d.last) d.last = []; if (!d.recent) d.recent = [];
    d.stage = Math.max(1, Math.min(MAXST, d.stage | 0 || 1));
    return d;
  }
  /* a first try. progress-1213: the stage follows the shared step rule (js/core/progress.js): up after 5 of the last 6 first tries,
     down one stage after 3 misses in a row (or 4 of the last 6 wrong), back up after 4 of the next 5; a break warm-up first.
     d.stage stays the main copy (the meter and old saves read it); p.prog.games.hoops keeps the rule's counters.
     opt.warm: a warm-up word (one stage easier after a break) counts toward the warm-up even though its stage is lower. */
  function noteFirstTry(d, ok, stage, p, opt) {
    opt = opt || {}; var P = A.Progress;
    if (!opt.warm && stage !== d.stage) return null;
    if (P && p && !p.guest) {
      P.sync(p, 'hoops', d.stage); var res = P.answer(p, 'hoops', !!ok);
      d.stage = P.level(p, 'hoops'); d.missRun = P.rec(p, 'hoops').missRun || 0; d.last = [];
      return res.change === 'back' ? 'up' : res.change;
    }
    if (P) {   // no player (tools / tests): the same shared rule, counters kept with the hoops save
      var r = d.rule || (d.rule = { lvl: d.stage, best: d.stage, recent: [], since: 0, missRun: 0, back: 0 }); r.lvl = d.stage;
      var o = P.step(r, !!ok, { min: 1, max: MAXST }); d.stage = r.lvl; d.missRun = r.missRun; return o.change;
    }
    d.last.push(!!ok); if (d.last.length > 5) d.last.shift();   // (old rule, only if progress.js is missing)
    d.missRun = ok ? 0 : (d.missRun || 0) + 1;
    var good = d.last.filter(Boolean).length;
    if (d.last.length >= 5 && good >= 4 && d.stage < MAXST) { d.stage++; d.last = []; d.missRun = 0; return 'up'; }
    if (d.missRun >= 2 && d.stage > 1) { d.stage--; d.last = []; d.missRun = 0; return 'down'; }
    return null;
  }
  /* a round starts: the break check (3-6 days: 2 easier warm-up words; 7+ days: a stage easier, back up after 4 of 5) */
  function sessionStart(p) {
    var P = A.Progress; if (!P || !p || p.guest) return null;
    var d = data(p); P.sync(p, 'hoops', d.stage); var s = P.start(p, 'hoops'); d.stage = P.level(p, 'hoops'); return s;
  }

  /* ---------- the round ---------- */
  var SLOTS = 8, PER_SHOT = 2, MAX_SHOTS = 4, BONUS_AT = 7;
  function newRound(p) { var ws = sessionStart(p); return { warm: ws && ws.warm, idx: 0, slots: [], used: {}, retry: [], correct: 0, first: 0, shots: [], bonus: null, done: false }; }
  function poolFor(d, stage, R) {
    var all = STAGES[stage].words, fresh = all.filter(function (o) { return !R.used[o.w] && d.recent.indexOf(o.w) < 0; });
    if (!fresh.length) fresh = all.filter(function (o) { return !R.used[o.w]; });
    return fresh.length ? fresh : all;
  }
  // the next word for slot R.idx: a due retry first (with the hint), else a new word at the player's stage
  function nextWord(p, R) {
    var d = data(p);
    for (var i = 0; i < R.retry.length; i++) if (R.retry[i].due <= R.idx) { var r = R.retry.splice(i, 1)[0]; return { w: r.w, o: BY[r.w], hint: true, stage: BY[r.w].stage }; }
    var a = A.Progress && p && !p.guest ? (A.Progress.sync(p, 'hoops', d.stage), A.Progress.ask(p, 'hoops')) : null, st = a ? Math.max(1, Math.min(MAXST, a.lvl)) : d.stage;
    var o = pick(poolFor(d, st, R)); R.used[o.w] = 1;
    d.recent.push(o.w); if (d.recent.length > 14) d.recent.shift();
    return { w: o.w, o: o, hint: false, stage: o.stage, warm: !!(a && a.warm) };
  }
  // one step harder than the player's stage. At the top stage (8) a harder word from the same stage: 7 letters (pumpkin), else 6,
  // else the stage's longest words.
  function bonusWord(p, R) {
    var d = data(p), st = Math.min(MAXST, d.stage + 1), pool = STAGES[st].words.filter(function (o) { return !R.used[o.w]; });
    if (d.stage >= MAXST) {
      var hard = pool.filter(function (o) { return o.w.length >= 7; });
      if (!hard.length) hard = pool.filter(function (o) { return o.w.length >= 6; });
      if (!hard.length) { var m = Math.max.apply(null, pool.map(function (o) { return o.w.length; })); hard = pool.filter(function (o) { return o.w.length === m; }); }
      if (hard.length) pool = hard;
    }
    if (!pool.length) pool = STAGES[st].words;
    var o = pick(pool); R.used[o.w] = 1; return { w: o.w, o: o, hint: false, stage: o.stage, bonus: true };
  }
  /* record a finished word. Returns { shot: true } when this right word earns a free throw now. */
  function wordDone(p, R, W, ok) {
    var d = data(p);
    if (W.bonus) { R.bonus = { w: W.w, ok: !!ok }; d.bonusWords++; return { shot: !!ok, gold: !!ok }; }
    R.slots[R.idx] = { w: W.w, ok: !!ok, hint: !!W.hint };
    d.words++;
    var lvl = null;
    if (!W.hint) { lvl = noteFirstTry(d, ok, W.stage, p, { warm: W.warm }); if (ok) R.first++; }
    if (ok) { R.correct++; d.right++; }
    else if (!W.hint && R.idx < SLOTS - 1) R.retry.push({ w: W.w, due: Math.min(SLOTS - 1, R.idx + 2) });
    R.idx++;
    var shot = !!ok && R.correct % PER_SHOT === 0 && R.shots.length < MAX_SHOTS;
    return { shot: shot, level: lvl };
  }
  function roundOver(R) { return R.idx >= SLOTS; }
  function bonusEarned(R) { return R.first >= BONUS_AT; }

  /* ---------- the tiles: the word's letters plus distractors (8 in all) ---------- */
  var CLOSE = { b: 'dp', d: 'bp', p: 'bq', m: 'nw', n: 'mu', u: 'nv', e: 'ai', a: 'eo', o: 'au', i: 'ea', c: 'ks', k: 'c', s: 'zc', t: 'fl', f: 't', g: 'qj', h: 'n', l: 'it', r: 'n', w: 'v', v: 'w', j: 'g', x: 'k', z: 's' };
  /* tiles1211: more letter choices on harder stages. Extra distractors per stage: 1-2: +3, 3-6: +4, 7-8: +6.
     Total tiles are capped at 12 (3 rows of 4), and there is always at least 1 distractor. */
  var EXTRA = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 4, 6: 4, 7: 6, 8: 6 }, MAX_TILES = 12;
  function tileCount(w, stage) { var x = EXTRA[stage] || 3; return Math.max(w.length + 1, Math.min(MAX_TILES, w.length + x)); }
  // letters that spell the same sound a different way in this stage's patterns (pattern alternatives)
  function patternAlts(w, stage) {
    var a = [];
    function add(x) { x.split('').forEach(function (c) { if (a.indexOf(c) < 0) a.push(c); }); }
    if (stage === 3 || stage === 2) { if (/ck$/.test(w)) add('k'); if (/k$/.test(w) && !/ck$/.test(w)) add('c'); if (/sh|ch|th|wh/.test(w)) add('h'); }
    if (stage === 4) add('e');
    if (stage === 5) { if (/ai/.test(w)) add('y'); if (/ee|ea/.test(w)) add('ea'); if (/oa/.test(w)) add('ow'); }
    if (stage === 6) { if (/ar/.test(w)) add('e'); if (/ir/.test(w)) add('eu'); if (/or/.test(w)) add('au'); }
    if (stage === 7) { if (/ow|ou/.test(w)) add('owu'); if (/oo/.test(w)) add('uw'); }
    if (stage === 8) add('aeiou');
    return a;
  }
  function tiles(w, n, stage) {
    if (n == null && stage != null) n = tileCount(w, stage);
    n = n || 8; var need = Math.max(n, w.length), have = w.split(''), extra = [], cand = [], alt = [];
    have.forEach(function (l) { (CLOSE[l] || '').split('').forEach(function (c) { if (c && w.indexOf(c) < 0 && cand.indexOf(c) < 0) cand.push(c); }); });
    cand = shuffle(cand);
    if (stage != null) { alt = shuffle(patternAlts(w, stage).filter(function (c) { return w.indexOf(c) < 0 && cand.indexOf(c) < 0; })); cand = alt.concat(cand); }
    'aeiou'.split('').forEach(function (c) { if (w.indexOf(c) < 0 && cand.indexOf(c) < 0) cand.push(c); });
    'tnrdpmbclghfs'.split('').forEach(function (c) { if (w.indexOf(c) < 0 && cand.indexOf(c) < 0) cand.push(c); });
    while (have.length + extra.length < need && cand.length) extra.push(cand.shift());
    return shuffle(have.concat(extra));
  }

  /* ---------- the shot ---------- */
  // R (the round) is optional: with it, each made shot so far speeds the bar up a little and shrinks the green a little
  function rampOf(R, L) {
    if (!R || !R.shots) return 0;
    var made = R.shots.filter(Boolean).length, missed = R.shots.length - made;
    return Math.max(0, Math.min(L.rampMax, made - missed));
  }
  function shotParams(p, gold, R) {
    var d = data(p), L = LEVELS[levelOf(p)], ad = d.adapt, ramp = rampOf(R, L), st = d.stage;
    var T = L.T * Math.pow(0.94, ad) * (1 - L.rampT * ramp);
    var g = L.g - 0.02 * ad - L.rampG * ramp - L.stageG * (st - 1);
    T = Math.max(L.Tmin, Math.min(L.T * 1.5, +T.toFixed(3))); g = Math.max(L.gmin, Math.min(L.g + 0.12, +g.toFixed(3)));
    if (gold) return { T: Math.max(L.goldTmin, +(T * L.goldT).toFixed(3)), g: L.goldG, y: L.y - 0.03, gold: true, level: levelOf(p) };
    return { T: T, g: g, y: L.y, gold: false, level: levelOf(p), ramp: ramp, adapt: ad };
  }
  // marker position 0..1 at time t (seconds) for a sweep time T: a bounce back and forth
  function bounce(t, T, start) { var ph = ((t / T) + (start || 0)) % 2; if (ph < 0) ph += 2; return ph < 1 ? ph : 2 - ph; }
  function zoneOf(x, sp) { var dd = Math.abs(x - 0.5); return dd <= sp.g / 2 ? 'green' : dd <= sp.g / 2 + sp.y ? 'yellow' : 'red'; }
  function judge(v, a, sp) {
    var zv = zoneOf(v, sp), za = zoneOf(a, sp);
    if (zv === 'green' && za === 'green') return 'make';
    if (zv !== 'red' && za !== 'red') return 'near';
    return 'miss';
  }
  // after a shot: gentle speed and size changes (never below / above the caps); nothing is taken away
  function shotDone(p, R, made, gold) {
    var d = data(p); d.shots++; if (made) d.makes++; if (gold && made) d.goldMakes++;
    if (!gold) R.shots.push(!!made);
    var s = d.shotRun, ch = null;
    if (gold) return null;
    if (made) { s.make++; s.miss = 0; if (s.make >= 3) { if (d.adapt < ADAPT_MAX) { d.adapt++; ch = 'harder'; } s.make = 0; } }
    else { s.miss++; s.make = 0; if (s.miss >= 2) { if (d.adapt > ADAPT_MIN) { d.adapt--; ch = 'easier'; } s.miss = 0; } }
    return ch;
  }
  function finishRound(p, R) {
    var d = data(p); d.rounds++; R.done = true;
    var made = R.shots.filter(Boolean).length + (R.bonusShot ? 1 : 0);
    return { stars: Math.min(3, 1 + (made >= 2 ? 1 : 0) + (R.bonusShot ? 1 : 0)), made: made };
  }

  A.Hoops = { LEVELS: LEVELS, levelOf: levelOf, ADAPT_MIN: ADAPT_MIN, ADAPT_MAX: ADAPT_MAX, STAGES: STAGES, BY: BY, MAXST: MAXST, SLOTS: SLOTS, PER_SHOT: PER_SHOT, MAX_SHOTS: MAX_SHOTS, BONUS_AT: BONUS_AT, SP0: SP0, LIM: LIM,
    data: data, noteFirstTry: noteFirstTry, sessionStart: sessionStart, newRound: newRound, nextWord: nextWord, bonusWord: bonusWord, wordDone: wordDone, roundOver: roundOver,
    bonusEarned: bonusEarned, tiles: tiles, tileCount: tileCount, shotParams: shotParams, bounce: bounce, zoneOf: zoneOf, judge: judge, shotDone: shotDone, finishRound: finishRound,
    wordPart: wordPart, letterPart: letterPart, allWords: function () { var o = []; STAGES.forEach(function (s) { if (s) o = o.concat(s.words); }); return o; },
    _rng: function (f) { RNG = f || Math.random; } };
})(window.Arcade || (window.Arcade = {}));
