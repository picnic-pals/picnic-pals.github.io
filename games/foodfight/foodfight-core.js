/* Food Fight 2.0: pure match rules + native Grades K-3 curriculum.
   rng injection supports reproducible decks; no DOM here. */
(function (A) {
  'use strict';
  var METER = 5;
  var PICTURE_VALUE_MAX = 20;
  var PIP_VALUE_MAX = 10;

  function cardPictureKind(card, shown) {
    if (!shown || !card || card.value == null) return 'none';
    if (card.fraction) return 'fraction';
    if (card.value < 1) return 'none';
    var label = card.label || String(card.value);
    var isExpr = label !== String(card.value);
    if (isExpr && !card.model) return 'none';
    if (card.model) return card.value <= PIP_VALUE_MAX ? 'pips' : 'model';
    if (card.value <= PIP_VALUE_MAX) return 'pips';
    return 'none';
  }

  function bandFor(p) {
    p = p || {};
    var age = A.Age && A.Age.band ? A.Age.band(p) : 'pk';
    var explicit = p.levels && p.levels.math;
    var floor = A.Learn && A.Learn.floor ? A.Learn.floor(p, 'math') : 0;
    var id = age === 'toddler' || age === 'pre' ? 'toddler'
      : age === 'g1' ? 'g1'
      : age === 'g2' ? 'g2'
      : age === 'g3' ? 'g3'
      : 'pk';
    if (explicit && explicit !== 'auto') {
      var n = +explicit;
      if (n >= 3) id = 'g3';
      else if (n === 2) id = 'g2';
      else if (explicit === '1' || n === 1) id = 'g1';
      else id = 'pk';
    }
    if (floor >= 5) id = 'g3';
    else if (floor >= 4 && id !== 'g3') id = 'g2';
    else if (floor >= 3 && id !== 'g2' && id !== 'g3') id = 'g1';

    var supported = !(floor > 5 || (explicit && explicit !== 'auto' && +explicit > 3));
    return {
      id: id,
      toddler: id === 'toddler',
      min: id === 'g3' ? 100 : id === 'g2' ? 21 : id === 'g1' ? 11 : 1,
      max: id === 'g3' ? 999 : (id === 'g2' || id === 'g1') ? 120 : id === 'toddler' ? 5 : 10,
      supported: supported
    };
  }

  function num(g, lo, hi) {
    if (hi <= lo) return lo;
    return lo + Math.floor(g.rng() * (hi - lo + 1));
  }

  function pickOne(g, arr) {
    return arr[Math.floor(g.rng() * arr.length)];
  }

  function shuffle(g, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(g.rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function ruleOn(g) { return !!(g && g.prof && A.Progress && !g.band.toddler); }
  function effStreak(g) { var st = g.stepQ == null ? 1 : g.stepQ; return Math.max(0, (g.streak || 0) + 2 * (st - 1)); }

  function bandLevelNum(g) {
    var id = g && g.band ? g.band.id : 'pk';
    return id === 'g3' ? 5 : id === 'g2' ? 4 : id === 'g1' ? 3 : id === 'pk' ? 2 : 0;
  }

  function newMatch(p, rng) {
    var g = {
      band: bandFor(p),
      rng: rng || Math.random,
      flips: 0,
      score: [0, 0],
      judged: 0,
      correctN: 0,
      streak: 0,
      bestStreak: 0,
      wildUsed: 0,
      wild: false,
      phase: 'ready',
      cards: [],
      rule: 'more',
      pot: 2,
      recent: [],
      splats: 0,
      splatTotal: 0,
      parties: 0,
      giant: false,
      showdown: false,
      special: null,
      doubleActive: false,
      shield: false,
      shieldUsed: 0,
      doubleUsed: 0,
      hintUsed: false,
      retryMode: false,
      retries: 0,
      questionType: 'compare',
      missingQ: null,
      hintText: '',
      explainText: '',
      skillId: 'ff:compare',
      itemKey: '',
      g3Bag: [],
      academicAttempts: 0,
      academicCorrect: 0,
      academicMisses: 0,
      independentCorrect: 0,
      hintedCorrect: 0,
      gameplayEvents: 0
    };
    g.wildAt = g.rng() < .25 ? num(g, 3, 7) : -1;
    g.doubleAt = !g.band.toddler ? num(g, 4, 8) : -1;
    if (g.doubleAt === g.wildAt) g.doubleAt = g.doubleAt < 8 ? g.doubleAt + 1 : 4;
    g.step = 1; g.stepQ = 1;
    if (g.band.supported && A.Progress && p && !p.guest && !g.band.toddler) {
      Object.defineProperty(g, 'prof', { value: p, enumerable: false, writable: true });
      A.Progress.start(p, 'foodfight');
      g.step = g.stepQ = A.Progress.level(p, 'foodfight');
    }
    return g;
  }

  function card(v, suit, label, extra) {
    var c = { value: v, suit: suit, label: label || String(v) };
    if (extra) {
      Object.keys(extra).forEach(function (k) { c[k] = extra[k]; });
    }
    return c;
  }

  /* ---------------- K-2 Deck Builders (Preserved) ---------------- */
  function solveCard(g) {
    var q, v, label, b;
    if (g.band.id === 'g1') {
      if (A.Questions && A.Questions.ASK && A.Questions.ASK.add20) {
        q = A.Questions.ASK.add20(1, 3);
        if (q.fact && q.fact[1] === 'w_plus') { v = q.fact[4]; label = q.fact[0] + ' + ' + q.fact[2]; }
      }
      if (!label || !(v >= 11 && v <= 20)) { v = num(g, 11, 19); b = num(g, v - 10, 9); label = b + ' + ' + (v - b); }
    } else {
      var s = A.Curriculum && A.Curriculum.byId && A.Curriculum.byId[g.rng() < .5 ? 'a2_add' : 's2_sub'];
      if (s && s.ask) { q = s.ask(0, 3); if (q.f && q.f.v >= g.band.min) { v = q.f.v; label = q.f.label; } }
      if (!label) { v = num(g, 31, 89); b = num(g, 11, v - 11); label = b + ' + ' + (v - b); }
    }
    return card(v, 'strawberry', label);
  }

  function pairK2(g, allowTie) {
    var b = g.band, es = effStreak(g);
    var gap = b.toddler ? num(g, 3, 4) : b.id === 'pk' ? (es >= 3 ? 1 : num(g, 2, 4)) : num(g, 1, Math.max(2, 12 - es * 2));
    var a = num(g, b.min, b.max - gap), c = a + gap, left = card(a, 'lemon'), right = card(c, 'strawberry');
    if (!b.toddler && b.id !== 'pk' && g.rng() < .35) {
      right = solveCard(g);
      left = card(Math.max(b.min, Math.min(b.max, right.value + (g.rng() < .5 ? gap : -gap))), 'lemon');
      if (left.value === right.value) left.value = right.value + gap <= b.max ? right.value + gap : right.value - gap;
      left.label = String(left.value);
    }
    if (g.rng() < .5) { var t = left; left = right; right = t; }
    if (allowTie && !b.toddler && g.rng() < .09) right = card(left.value, 'strawberry');
    left.suit = 'lemon'; right.suit = 'strawberry';
    return {
      cards: [left, right],
      skillId: 'ff:compare:' + b.id,
      hintText: b.toddler ? 'Tap either card for a yummy splat!' : ('Compare ' + left.label + ' and ' + right.label + '. Which is ' + g.rule + '?'),
      explainFn: function (w) {
        var winC = w === 0 ? left : right, loseC = w === 0 ? right : left;
        if (b.toddler) return 'Splat! What a picnic!';
        var parts = [];
        if (left.label !== String(left.value)) parts.push(left.label + ' = ' + left.value);
        if (right.label !== String(right.value)) parts.push(right.label + ' = ' + right.value);
        var prefix = parts.length ? (parts.join(', and ') + '. ') : '';
        return prefix + winC.value + ' is ' + g.rule + ' than ' + loseC.value + '.';
      }
    };
  }

  /* ---------------- Native Grade 3 Curriculum ---------------- */
  var G3_TOPICS = ['g3_muldiv', 'g3_equiv', 'g3_round3', 'g3_frac', 'g3_missing'];

  function fractionPair(cards) {
    return cards.map(c=>c.label).sort().join('|');
  }
  function nextG3Topic(g) {
    if (!g.g3Bag || !g.g3Bag.length) {
      g.g3Bag = shuffle(g, G3_TOPICS);
      // Move one existing comparison forward without changing deck balance.
      if (g.flips === 1 && g.prof && A.PracticeEvidence?.skillChecks?.(g.prof,'fraction').due) {
        g.g3Bag.splice(g.g3Bag.indexOf('g3_frac'),1);
        g.g3Bag.push('g3_frac');
      }
      // Keep the first flip and showdown as comparisons without losing a skill.
      var blocked = g.flips === 1 ? 4 : 0;
      if (g.g3Bag[blocked] === 'g3_missing') {
        g.g3Bag[blocked] = g.g3Bag[2];
        g.g3Bag[2] = 'g3_missing';
      }
    }
    return g.g3Bag.pop();
  }

  function makeMulExpr(g, es) {
    var a = num(g, es >= 3 ? 4 : 3, 9);
    var b = num(g, es >= 3 ? 4 : 3, 10);
    if (a * b > 100) b = Math.floor(100 / a);
    return { value: a * b, label: a + ' × ' + b, a: a, b: b, op: '×' };
  }

  function makeDivExpr(g, es) {
    var divisor = num(g, es >= 3 ? 3 : 2, 9);
    var quotient = num(g, es >= 3 ? 4 : 3, 10);
    var dividend = divisor * quotient;
    if (dividend > 100) { quotient = Math.floor(100 / divisor); dividend = divisor * quotient; }
    return { value: quotient, label: dividend + ' ÷ ' + divisor, a: dividend, b: divisor, op: '÷' };
  }

  function buildG3MulDiv(g, allowTie) {
    var es = effStreak(g);
    var useDiv = g.rng() < .42;
    var leftE, rightE;
    if (useDiv) {
      leftE = makeDivExpr(g, es);
      // Meaningful close quotient distractor (off by 1 or 2)
      var delta = g.rng() < .65 ? 1 : 2;
      if (g.rng() < .5) delta = -delta;
      var targetQ = Math.max(2, Math.min(10, leftE.value + delta));
      if (targetQ === leftE.value) targetQ = leftE.value < 10 ? leftE.value + 1 : leftE.value - 1;
      var d2 = num(g, 2, 9);
      if (d2 === leftE.b) d2 = d2 < 9 ? d2 + 1 : d2 - 1;
      if (d2 * targetQ > 100) d2 = Math.max(2, Math.floor(100 / targetQ));
      rightE = { value: targetQ, label: (d2 * targetQ) + ' ÷ ' + d2, a: d2 * targetQ, b: d2, op: '÷' };
    } else {
      leftE = makeMulExpr(g, es);
      // Pick a close multiplication pair (e.g., 7x8=56 vs 6x9=54)
      var best = null;
      for (var tries = 0; tries < 24; tries++) {
        var cand = makeMulExpr(g, es);
        var diff = Math.abs(cand.value - leftE.value);
        if (cand.label !== leftE.label && diff >= 1 && diff <= (es >= 3 ? 6 : 12)) { best = cand; break; }
      }
      if (!best) {
        var altA = Math.max(2, Math.min(10, leftE.a + (g.rng() < .5 ? 1 : -1)));
        var altB = Math.max(2, Math.min(10, leftE.b + (altA > leftE.a ? -1 : 1)));
        if (altA * altB === leftE.value) altB = Math.min(10, altB + 1);
        best = { value: altA * altB, label: altA + ' × ' + altB, a: altA, b: altB, op: '×' };
      }
      rightE = best;
    }
    if (allowTie && g.rng() < .08 && !useDiv) {
      // Occasional equivalent multiplication tie
      var eqPairs = [
        ['4 × 6', '3 × 8', 24], ['2 × 9', '3 × 6', 18], ['4 × 9', '6 × 6', 36],
        ['3 × 4', '2 × 6', 12], ['6 × 8', '8 × 6', 48]
      ];
      var eq = pickOne(g, eqPairs);
      leftE = { value: eq[2], label: eq[0], op: '×' };
      rightE = { value: eq[2], label: eq[1], op: '×' };
    }
    if (g.rng() < .5) { var tmp = leftE; leftE = rightE; rightE = tmp; }
    var left = card(leftE.value, 'lemon', leftE.label, { topic: 'g3_muldiv' });
    var right = card(rightE.value, 'strawberry', rightE.label, { topic: 'g3_muldiv' });
    var hint = useDiv
      ? ('Think multiplication to divide! What times ' + leftE.b + ' makes ' + leftE.a + '?')
      : ('Solve each product first: try skip-counting or breaking a factor apart!');
    return {
      cards: [left, right],
      skillId: 'ff:g3:muldiv',
      hintText: hint,
      explainFn: function (w) {
        var winC = w === 0 ? left : right, loseC = w === 0 ? right : left;
        return left.label + ' = ' + left.value + ', and ' + right.label + ' = ' + right.value + '. ' + winC.value + ' is ' + g.rule + ' than ' + loseC.value + '!';
      }
    };
  }

  function buildG3Equiv(g, allowTie) {
    // Compare two expressions (multiplication vs addition/subtraction or division vs subtraction)
    var pairs = [
      { l: '4 × 6', lv: 24, r: '3 × 8', rv: 24, tie: true },
      { l: '45 + 18', lv: 63, r: '70 − 8', rv: 62 },
      { l: '6 × 7', lv: 42, r: '50 − 6', rv: 44 },
      { l: '36 ÷ 4', lv: 9, r: '40 ÷ 5', rv: 8 },
      { l: '5 × 8', lv: 40, r: '24 + 17', rv: 41 },
      { l: '9 × 4', lv: 36, r: '28 + 9', rv: 37 },
      { l: '81 ÷ 9', lv: 9, r: '56 ÷ 7', rv: 8 },
      { l: '7 × 6', lv: 42, r: '35 + 8', rv: 43 },
      { l: '8 × 8', lv: 64, r: '90 − 25', rv: 65 },
      { l: '48 ÷ 6', lv: 8, r: '27 ÷ 3', rv: 9 },
      { l: '3 × 9', lv: 27, r: '50 − 24', rv: 26 },
      { l: '6 × 6', lv: 36, r: '4 × 9', rv: 36, tie: true },
      { l: '7 × 5', lv: 35, r: '19 + 17', rv: 36 },
      { l: '54 ÷ 6', lv: 9, r: '64 ÷ 8', rv: 8 },
      { l: '8 × 7', lv: 56, r: '70 − 12', rv: 58 },
      { l: '9 × 6', lv: 54, r: '27 + 28', rv: 55 }
    ];
    var pool = allowTie ? pairs : pairs.filter(function (x) { return !x.tie; });
    var chosen = pickOne(g, pool);
    var l = { v: chosen.lv, label: chosen.l }, r = { v: chosen.rv, label: chosen.r };
    if (g.rng() < .5) { var t = l; l = r; r = t; }
    var left = card(l.v, 'lemon', l.label, { topic: 'g3_equiv' });
    var right = card(r.v, 'strawberry', r.label, { topic: 'g3_equiv' });
    return {
      cards: [left, right],
      skillId: 'ff:g3:equiv',
      hintText: 'Find the value of each expression before comparing them!',
      explainFn: function (w) {
        var winC = w === 0 ? left : right, loseC = w === 0 ? right : left;
        return left.label + ' = ' + left.value + ', and ' + right.label + ' = ' + right.value + '. ' + winC.value + ' is ' + g.rule + ' than ' + loseC.value + '!';
      }
    };
  }

  function roundTo(n, place) {
    return Math.round(n / place) * place;
  }

  function buildG3Round3(g) {
    var useRounding = g.rng() < .5;
    if (useRounding) {
      var to100 = g.rng() < .5;
      var place = to100 ? 100 : 10;
      var base = to100 ? num(g, 2, 8) * 100 : num(g, 3, 9) * 10;
      // Pick one that rounds up and one that rounds down around the same boundary (meaningful rounding trap!)
      var low = to100 ? (base - num(g, 12, 46)) : (base - num(g, 1, 4));
      var high = to100 ? (base + num(g, 52, 88)) : (base + num(g, 5, 9));
      var lv = roundTo(low, place), rv = roundTo(high, place);
      if (lv === rv) rv += place;
      var lLabel = 'Round ' + low + ' to ' + place;
      var rLabel = 'Round ' + high + ' to ' + place;
      var left = card(lv, 'lemon', lLabel, { topic: 'g3_round3', roundBase: low, roundPlace: place });
      var right = card(rv, 'strawberry', rLabel, { topic: 'g3_round3', roundBase: high, roundPlace: place });
      if (g.rng() < .5) { var tmp = left; left = right; right = tmp; left.suit = 'lemon'; right.suit = 'strawberry'; }
      return {
        cards: [left, right],
        skillId: 'ff:g3:round3',
        hintText: to100
          ? 'Look at the tens digit: 5 or more rounds UP to the next hundred, 4 or less stays down!'
          : 'Look at the ones digit: 5 or more rounds UP to the next ten, 4 or less stays down!',
        explainFn: function (w) {
          var winC = w === 0 ? left : right, loseC = w === 0 ? right : left;
          return left.roundBase + ' rounds to ' + left.value + ', and ' + right.roundBase + ' rounds to ' + right.value + '. ' + winC.value + ' is ' + g.rule + ' than ' + loseC.value + '!';
        }
      };
    } else {
      // Three-digit place-value comparison with meaningful digit-swap / zero-placeholder distractors
      var h = num(g, 2, 9), t1 = num(g, 1, 8), o1 = num(g, 1, 9);
      if (o1 === t1) o1 = (t1 + 1) % 10;
      var a = h * 100 + t1 * 10 + o1;
      var b;
      var mode = g.rng();
      if (mode < .4) {
        // Swapped tens and ones (e.g., 482 vs 428)
        b = h * 100 + o1 * 10 + t1;
      } else if (mode < .75) {
        // Zero-placeholder trap (e.g., 709 vs 790)
        var d = num(g, 2, 9);
        a = h * 100 + d;
        b = h * 100 + d * 10;
      } else {
        // Same tens/ones, adjacent hundreds (e.g., 589 vs 612)
        b = (h < 9 ? h + 1 : h - 1) * 100 + num(g, 0, 3) * 10 + num(g, 0, 9);
      }
      if (a === b) b = a + 10;
      if (g.rng() < .5) { var s = a; a = b; b = s; }
      var left = card(a, 'lemon', String(a), { topic: 'g3_round3' });
      var right = card(b, 'strawberry', String(b), { topic: 'g3_round3' });
      return {
        cards: [left, right],
        skillId: 'ff:g3:round3',
        hintText: 'Compare the hundreds digit first. If they match, check the tens digit!',
        explainFn: function (w) {
          var winC = w === 0 ? left : right, loseC = w === 0 ? right : left;
          var wh = Math.floor(winC.value / 100), lh = Math.floor(loseC.value / 100);
          var wt = Math.floor((winC.value % 100) / 10), lt = Math.floor((loseC.value % 100) / 10);
          if (wh !== lh) return winC.value + ' has ' + wh + ' hundreds and ' + loseC.value + ' has ' + lh + ' hundreds, so ' + winC.value + ' is ' + g.rule + '!';
          if (wt !== lt) return 'Both have ' + wh + ' hundreds, and ' + winC.value + ' has ' + wt + ' tens vs ' + lt + ' tens, so ' + winC.value + ' is ' + g.rule + '!';
          return winC.value + ' is ' + g.rule + ' than ' + loseC.value + '!';
        }
      };
    }
  }

  var DEN_WORDS = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths' };

  function buildG3Fractions(g) {
    var den = pickOne(g, [3, 4, 6, 8]);
    var n1 = num(g, 1, den - 1);
    var n2 = num(g, 1, den - 1);
    if (n2 === n1) n2 = n1 < den - 1 ? n1 + 1 : 1;
    var shape = g.rng() < .5 ? 'bar' : 'pie';
    var left = card(n1 / den, 'lemon', n1 + '/' + den, {
      topic: 'g3_frac',
      fraction: { num: n1, den: den, shape: shape },
      spoken: n1 + ' ' + (n1 === 1 ? DEN_WORDS[den].replace(/s$/, '') : DEN_WORDS[den])
    });
    var right = card(n2 / den, 'strawberry', n2 + '/' + den, {
      topic: 'g3_frac',
      fraction: { num: n2, den: den, shape: shape },
      spoken: n2 + ' ' + (n2 === 1 ? DEN_WORDS[den].replace(/s$/, '') : DEN_WORDS[den])
    });
    return {
      cards: [left, right],
      skillId: 'ff:g3:frac',
      hintText: 'Both fractions have ' + den + ' equal parts. Compare the top numbers (numerators)!',
      explainFn: function (w) {
        var winC = w === 0 ? left : right, loseC = w === 0 ? right : left;
        return 'Both have ' + den + ' equal parts. ' + winC.label + ' has ' + winC.fraction.num + ' shaded parts and ' + loseC.label + ' has ' + loseC.fraction.num + ', so ' + winC.label + ' is ' + g.rule + '!';
      }
    };
  }

  function buildG3Missing(g) {
    var kind = pickOne(g, ['mul', 'div', 'add', 'sub']);
    var prompt, answer, distractors, hint, explain;
    if (kind === 'mul') {
      var a = num(g, 3, 9), b = num(g, 3, 9), prod = a * b;
      prompt = a + ' × ? = ' + prod;
      answer = b;
      distractors = [b + 1, Math.max(2, b - 1), prod - a];
      hint = 'Count by ' + a + 's until you reach ' + prod + ', or think ' + prod + ' ÷ ' + a + '!';
      explain = a + ' × ' + b + ' = ' + prod + ', because ' + b + ' groups of ' + a + ' make ' + prod + '!';
    } else if (kind === 'div') {
      var d = num(g, 3, 9), q = num(g, 3, 9), dividend = d * q;
      if (g.rng() < .5) {
        prompt = '? ÷ ' + d + ' = ' + q;
        answer = dividend;
        distractors = [d + q, dividend - d, dividend + d];
        hint = 'Reverse division with multiplication: multiply ' + d + ' × ' + q + '!';
        explain = dividend + ' ÷ ' + d + ' = ' + q + ', because ' + d + ' × ' + q + ' = ' + dividend + '!';
      } else {
        prompt = dividend + ' ÷ ? = ' + q;
        answer = d;
        distractors = [d + 1, Math.max(2, d - 1), q];
        hint = 'Think: what number times ' + q + ' equals ' + dividend + '?';
        explain = dividend + ' ÷ ' + d + ' = ' + q + ', because ' + d + ' × ' + q + ' = ' + dividend + '!';
      }
    } else if (kind === 'add') {
      var x = num(g, 24, 58), y = num(g, 15, 39), sum = x + y;
      prompt = x + ' + ? = ' + sum;
      answer = y;
      // Meaningful distractors: regrouping error (+10 or -10), or ones-digit error
      distractors = [y + 10, Math.max(2, y - 10), y + 2];
      hint = 'Count up from ' + x + ' to ' + sum + ', or subtract ' + sum + ' − ' + x + '!';
      explain = x + ' + ' + y + ' = ' + sum + ' (and ' + sum + ' − ' + x + ' = ' + y + ')!';
    } else {
      var whole = num(g, 52, 96), part = num(g, 14, 38), rem = whole - part;
      prompt = whole + ' − ? = ' + rem;
      answer = part;
      distractors = [part + 10, Math.max(2, part - 10), part + 1];
      hint = 'Find the gap between ' + whole + ' and ' + rem + '!';
      explain = whole + ' − ' + part + ' = ' + rem + ', because ' + rem + ' + ' + part + ' = ' + whole + '!';
    }
    // Deduplicate distractors and pick 2 distinct plausible distractors + answer = 3 choices
    var uniq = [];
    distractors.forEach(function (v) {
      if (v > 0 && v !== answer && uniq.indexOf(v) < 0) uniq.push(v);
    });
    while (uniq.length < 2) {
      var fallback = answer + uniq.length + 2;
      if (uniq.indexOf(fallback) < 0) uniq.push(fallback);
    }
    var choices = shuffle(g, [answer, uniq[0], uniq[1]]);
    return {
      questionType: 'missing',
      missingQ: { prompt: prompt, answer: answer, choices: choices, kind: kind },
      skillId: 'ff:g3:missing',
      hintText: hint,
      explainText: explain,
      itemKey: prompt
    };
  }

  function buildG3Round(g, allowTie, forcedTopic) {
    var topic = forcedTopic || nextG3Topic(g);
    if (topic === 'g3_missing' && !g.giant && (forcedTopic === 'g3_missing' || g.flips > 1)) {
      return buildG3Missing(g);
    }
    var built;
    if (topic === 'g3_muldiv') built = buildG3MulDiv(g, allowTie);
    else if (topic === 'g3_equiv') built = buildG3Equiv(g, allowTie);
    else if (topic === 'g3_round3') built = buildG3Round3(g);
    else if (topic === 'g3_frac') built = buildG3Fractions(g);
    else built = buildG3MulDiv(g, allowTie);
    built.questionType = 'compare';
    built.topic = topic;
    return built;
  }

  /* ---------------- Deal & Turn Rules ---------------- */
  function deal(g, opts) {
    opts = opts || {};
    if (!g.band.supported || (g.phase !== 'ready' && g.phase !== 'feedback') || g.flips >= 10) return false;
    g.flips++;
    g.pot = 2;
    g.result = null;
    g.hintUsed = false;
    g.retryMode = false;
    g.special = null;
    g.doubleActive = false;
    g.missingQ = null;
    g.questionType = 'compare';
    g.showdown = g.flips === 10 && !g.band.toddler;
    g.giant = g.showdown;

    if (ruleOn(g)) g.stepQ = A.Progress.ask(g.prof, 'foodfight').lvl;

    g.rule = !g.band.toddler && (g.band.id !== 'pk' || effStreak(g) >= 4) && g.rng() < (g.band.id === 'pk' ? .2 : .32) ? 'less' : 'more';

    // Special Double Scoop card on a mid-match flip (strategic bonus, never hurts slow readers)
    if (!g.band.toddler && !g.showdown && g.flips === g.doubleAt && !g.doubleUsed) {
      g.special = 'double';
    }

    var built, key;
    if (g.band.id === 'g3') {
      var topic = opts.topic || nextG3Topic(g);
      var evidence = A.PracticeEvidence;
      var review = topic === 'g3_frac' && g.prof && evidence?.skillChecks?.(g.prof,'fraction').due;
      for (var i = 0; i < 10; i++) {
        built = buildG3Round(g, !g.showdown, topic);
        key = built.questionType === 'missing'
          ? ('missing:' + built.missingQ.prompt)
          : (g.rule + ':' + built.cards.map(function (c) { return c.label; }).join(':'));
        if (review && evidence.fingerprint(fractionPair(built.cards)) === review.fractionPair) continue;
        if (g.recent.indexOf(key) < 0) break;
      }
      g.recent.push(key); if (g.recent.length > 20) g.recent.shift();
      g.skillId = built.skillId;
      g.hintText = built.hintText;
      g.itemKey = key;

      if (built.questionType === 'missing') {
        g.questionType = 'missing';
        g.missingQ = built.missingQ;
        g.explainText = built.explainText;
        g.cards = [
          card(built.missingQ.answer, 'lemon', built.missingQ.prompt, { topic: 'g3_missing' }),
          card(built.missingQ.answer, 'strawberry', '?', { topic: 'g3_missing' })
        ];
        g.wild = false;
        g.phase = 'choose';
        return true;
      }
      g.cards = built.cards;
      g._explainFn = built.explainFn;
      g.wild = false;
      g.phase = g.cards[0].value === g.cards[1].value ? 'tie' : 'choose';
      return true;
    }

    // K-2 flow (100% preserved)
    for (var j = 0; j < 12; j++) {
      built = pairK2(g, !g.showdown);
      key = g.rule + ':' + built.cards.map(function (c) { return c.label; }).join(':');
      if (g.recent.indexOf(key) < 0) break;
    }
    g.cards = built.cards;
    g._explainFn = built.explainFn;
    g.skillId = built.skillId;
    g.hintText = built.hintText;
    g.itemKey = key;
    g.recent.push(key); if (g.recent.length > 20) g.recent.shift();
    g.wild = !g.showdown && g.flips === g.wildAt && !g.wildUsed;
    if (g.wild) {
      g.wildUsed++;
      g.special = 'wild';
      var lo = g.band.min + 1, hi = g.band.max - 1;
      g.cards[0] = card(Math.max(lo, Math.min(hi, g.cards[0].value)), 'lemon');
    }
    g.phase = g.wild ? 'wild' : g.cards[0].value === g.cards[1].value ? 'tie' : 'choose';
    return true;
  }

  function winner(g) {
    if (g.band.toddler) return 1;
    var a = g.cards[0].value, b = g.cards[1].value;
    if (a === b) return -1;
    return (g.rule === 'more' ? a > b : a < b) ? 0 : 1;
  }

  function wildOptions(g) { var v = g.cards[0].value; return [v - 1, v, v + 1]; }
  function wildPick(g, n) {
    if (g.phase !== 'wild' || wildOptions(g).indexOf(n) < 0) return false;
    if (!g.band.toddler && !(g.rule === 'more' ? n > g.cards[0].value : n < g.cards[0].value)) return false;
    g.gameplayEvents = (g.gameplayEvents || 0) + 1;
    g.cards[1] = card(n, 'strawberry');
    // The player already built a winning pair with guidance.
    g.hintUsed = true;
    g.hintText = 'You picked ' + n + '. Which card has ' + g.rule + '?';
    g._explainFn = null;
    refreshComparison(g);
    g.phase = 'choose';
    return true;
  }

  function activateDouble(g) {
    if (g.phase !== 'choose' || g.special !== 'double' || g.doubleActive) return false;
    g.doubleActive = true;
    g.doubleUsed = (g.doubleUsed || 0) + 1;
    g.gameplayEvents = (g.gameplayEvents || 0) + 1;
    return true;
  }

  function useHint(g) {
    if (g.phase !== 'choose') return '';
    g.hintUsed = true;
    return g.hintText || 'Take a close look at both cards!';
  }

  function refreshComparison(g) {
    g.itemKey = g.rule + ':' + g.cards.map(function (c) { return c.label; }).join(':');
    g.recent[g.recent.length - 1] = g.itemKey;
  }

  function tieNext(g) {
    if (g.phase !== 'tie') return false;
    g.gameplayEvents = (g.gameplayEvents || 0) + 1;
    if (g.band.id === 'g3') {
      var built = buildG3Round(g, false, g.cards[0].topic);
      g.cards = built.cards;
      g._explainFn = built.explainFn;
      g.skillId = built.skillId;
      g.hintText = built.hintText;
      g.questionType = 'compare';
    } else {
      var k2 = pairK2(g, false);
      g.cards = k2.cards;
      g._explainFn = k2.explainFn;
      g.hintText = k2.hintText;
    }
    refreshComparison(g);
    g.giant = true;
    g.showdown = true;
    g.pot = 2;
    g.phase = 'choose';
    return true;
  }

  function recordAcademic(g, ok, isRetry) {
    var usedHint = !!g.hintUsed;
    if (!isRetry) {
      g.academicAttempts = (g.academicAttempts || 0) + 1;
      if (ok) {
        g.academicCorrect = (g.academicCorrect || 0) + 1;
        if (usedHint) g.hintedCorrect = (g.hintedCorrect || 0) + 1;
        else g.independentCorrect = (g.independentCorrect || 0) + 1;
      } else {
        g.academicMisses = (g.academicMisses || 0) + 1;
      }
      if (ruleOn(g)) {
        var pr = A.Progress.answer(g.prof, 'foodfight', ok, { hint: usedHint });
        g.step = pr.lvl;
      }
    } else {
      g.retries = (g.retries || 0) + 1;
    }
    if (g.prof && A.PracticeEvidence && A.PracticeEvidence.record && !g.band.toddler) {
      A.PracticeEvidence.record(g.prof, 'foodfight', g.skillId || 'ff:compare', g.itemKey || 'flip', ok, {
        fractionPair: g.skillId === 'ff:g3:frac' ? fractionPair(g.cards) : null,
        help: usedHint || isRetry,
        retry: !!isRetry,
        level: bandLevelNum(g)
      });
    }
  }

  function finalizeOutcome(g, ok, w, message, explain, isRetry) {
    var add = 0, parties = 0, wasGiant = !!g.giant, wasDouble = !!g.doubleActive, shielded = false;
    if (!isRetry) g.judged = (g.judged || 0) + 1;

    if (ok) {
      if (!isRetry) {
        add = (wasGiant || wasDouble) ? 2 : 1;
        g.splatTotal = (g.splatTotal || 0) + add;
        g.splats = (g.splats || 0) + add;
        while (g.splats >= METER) { g.splats -= METER; parties++; }
        g.parties = (g.parties || 0) + parties;
        g.streak = (g.streak || 0) + 1;
        if (g.streak > (g.bestStreak || 0)) g.bestStreak = g.streak;
        g.correctN = (g.correctN || 0) + 1;
        g.score[1] = g.splatTotal;
        // Earn a Berry Shield on a 2-streak (gameplay perk, once per match)
        if (!g.band.toddler && g.streak === 2 && !g.shield && !g.shieldUsed) {
          g.shield = true;
          g.gameplayEvents = (g.gameplayEvents || 0) + 1;
        }
      }
    } else {
      if (g.shield && !isRetry) {
        shielded = true;
        g.shield = false;
        g.shieldUsed = (g.shieldUsed || 0) + 1;
        g.gameplayEvents = (g.gameplayEvents || 0) + 1;
      } else {
        g.streak = 0;
      }
    }

    if (!isRetry) g.giant = false;
    recordAcademic(g, ok, isRetry);

    g.result = {
      correct: ok,
      winner: w,
      taker: ok ? 1 : (shielded ? -1 : 0),
      pot: add,
      splatAdd: add,
      giant: wasGiant,
      doubleBoost: wasDouble,
      showdown: !!g.showdown,
      shielded: shielded,
      party: parties > 0,
      parties: parties,
      meter: g.splats || 0,
      streak: g.streak || 0,
      hintUsed: !!g.hintUsed,
      isRetry: !!isRetry,
      message: message,
      explain: explain || ''
    };
    g.phase = g.flips === 10 ? 'done' : 'feedback';
    return g.result;
  }

  function choose(g, side) {
    if (g.phase !== 'choose' || g.questionType !== 'compare' || (side !== 0 && side !== 1)) return null;
    var w = winner(g), ok = g.band.toddler || side === w;
    if (w < 0) { g.phase = 'tie'; return null; }
    var a = g.cards[w].label || String(g.cards[w].value);
    var b = g.cards[1 - w].label || String(g.cards[1 - w].value);
    var explain = g._explainFn ? g._explainFn(w) : (a + ' is ' + g.rule + ' than ' + b + '.');
    var msg;
    if (g.band.toddler) {
      msg = g.giant ? 'Double splat! What a picnic!' : 'Splat! What a picnic!';
    } else if (ok) {
      msg = g.showdown ? 'Showdown splat! ' + explain : (g.doubleActive ? 'Double scoop splat! ' + explain : explain);
    } else {
      msg = explain;
    }
    return finalizeOutcome(g, ok, w, msg, explain, false);
  }

  function chooseMissing(g, val) {
    if ((g.phase !== 'choose' && g.phase !== 'retry') || g.questionType !== 'missing' || !g.missingQ) return null;
    var isRetry = g.phase === 'retry';
    var ok = Number(val) === g.missingQ.answer;
    var explain = g.explainText || (g.missingQ.prompt.replace('?', String(g.missingQ.answer)) + '!');
    var msg = ok
      ? (isRetry ? ('Nice retry! ' + explain) : (g.showdown ? 'Showdown solved! ' + explain : (g.doubleActive ? 'Double scoop! ' + explain : 'Spot on! ' + explain)))
      : ('Not quite! ' + explain);
    return finalizeOutcome(g, ok, 1, msg, explain, isRetry);
  }

  function startRetry(g) {
    if (g.phase !== 'feedback' || !g.result || g.result.correct || g.questionType !== 'missing') return false;
    g.phase = 'retry';
    g.retryMode = true;
    g.hintUsed = true;
    return true;
  }

  function matchStars(g) {
    var n = g.correctN || 0;
    if (g.band && g.band.toddler) return 1;
    if (n >= 9) return 3;
    if (n >= 7) return 2;
    if (n >= 4) return 1;
    return 0;
  }

  A.FoodFight = {
    bandFor: bandFor,
    newMatch: newMatch,
    deal: deal,
    winner: winner,
    choose: choose,
    chooseMissing: chooseMissing,
    startRetry: startRetry,
    useHint: useHint,
    activateDouble: activateDouble,
    tieNext: tieNext,
    splatOff: tieNext,
    wildOptions: wildOptions,
    wildPick: wildPick,
    matchStars: matchStars,
    METER: METER,
    PICTURE_VALUE_MAX: PICTURE_VALUE_MAX,
    PIP_VALUE_MAX: PIP_VALUE_MAX,
    cardPictureKind: cardPictureKind,
    G3_TOPICS: G3_TOPICS
  };
})(window.Arcade);
