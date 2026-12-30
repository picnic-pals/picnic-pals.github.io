/* Picnic Pals - Picnic Pass (football) core logic: tracks, question bank, provider hook,
   drive/target physics, and saved progress. No DOM here.
   Exposes window.Arcade.Football (also supports Codex plugging in a custom question provider
   via Arcade.Football.setQuestionProvider(fn)). */
(function (A) {
  'use strict';

  var STARTERS = ['strawberry', 'corn', 'blueberry', 'apple'];
  var MAX_DRIVES = 2;
  var START_YARD = 20;
  var GOAL_YARD = 100;
  var ORIGIN = { x: 135, y: 225 };
  var MAX_DIST = 835;

  var customProvider = null;

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function bandOf(p) {
    if (A.toddler && A.toddler(p)) return 'tod';
    var b = (A.Age && A.Age.band) ? A.Age.band(p) : 'none';
    if (b === 'toddler') return 'tod';
    if (b === 'g1') return 'g1';
    if (b === 'g2') return 'g2';
    if (b === 'g3') return 'g3';
    return 'pk';
  }

  function throwModeFor(track) {
    if (track === 'tod' || track === 'pk') return 'tap';
    if (track === 'g1') return 'angle';
    return 'both';
  }

  function hasFriend(p, id) {
    if (!p) return false;
    if (p.blob === id) return true;
    return !!(p.unlocks && p.unlocks.blobs && p.unlocks.blobs[id]);
  }

  function throwerFor(p) {
    if (hasFriend(p, 'carrot')) return 'carrot';
    return (p && p.blob) ? p.blob : 'strawberry';
  }

  function receiversFor(throwerId) {
    return STARTERS.filter(function (id) { return id !== throwerId; }).slice(0, 3);
  }

  function friendName(id) {
    var c = A.Blobs && A.Blobs.byId && A.Blobs.byId[id];
    return c ? c.name : id;
  }

  function ensureData(p) {
    if (!p) return { touchdowns: 0, gamesPlayed: 0, level: 0, bestLevel: 0, streak: 0, hits: 0, throws: 0, recent: [] };
    var g = p.games || (p.games = {});
    var d = g.football;
    if (!d || typeof d !== 'object') d = g.football = {};
    d.touchdowns = +d.touchdowns || 0;
    d.gamesPlayed = +d.gamesPlayed || 0;
    d.level = +d.level || 0;
    d.bestLevel = Math.max(+d.bestLevel || 0, d.level);
    d.streak = +d.streak || 0;
    d.hits = +d.hits || 0;
    d.throws = +d.throws || 0;
    if (!Array.isArray(d.recent)) d.recent = [];
    return d;
  }

  function targetsFor(track, receivers, missStreak) {
    var bonusR = missStreak >= 2 ? 12 : 0;
    var g3Tight = track === 'g3' ? -6 : 0;
    return [
      { id: 'short', friend: receivers[0], x: 455, y: 148, r: 42 + bonusR, yards: 25, color: '#e8465f', name: 'Short pass (+25 yds)' },
      { id: 'mid',   friend: receivers[1], x: 690, y: 248, r: 37 + bonusR, yards: 35, color: '#5aa9f0', name: 'Mid pass (+35 yds)' },
      { id: 'deep',  friend: receivers[2], x: 905, y: 148, r: Math.max(28, 33 + g3Tight + bonusR), yards: 50, color: '#9b6bea', name: 'Deep pass (+50 yds)' }
    ].map(function (t) {
      var dx = t.x - ORIGIN.x;
      var dy = t.y - ORIGIN.y;
      t.angleDeg = Math.atan2(dy, dx) * 180 / Math.PI;
      t.dist = Math.sqrt(dx * dx + dy * dy);
      t.distNorm = Math.min(1, t.dist / MAX_DIST);
      return t;
    });
  }

  function sweepSpeedFor(track, hitStreak, missStreak) {
    var base = track === 'g3' ? 1.25 : track === 'g2' ? 0.98 : 0.85;
    var up = Math.min(0.32, (hitStreak || 0) * 0.06);
    var slow = (missStreak || 0) >= 2 ? 0.82 : 1;
    return +(Math.min(1.55, (base + up) * slow)).toFixed(3);
  }

  // Evaluate a throw given locked angleDeg (-60..60) and distNorm (0.25..1.0) or direct point
  function evaluateThrow(targets, mode, params) {
    if (mode === 'tap' && params.targetId) {
      var hitT = targets.filter(function (t) { return t.id === params.targetId; })[0] || targets[0];
      return { hit: true, target: hitT, endX: hitT.x, endY: hitT.y };
    }
    if (mode === 'angle') {
      var ang = params.angleDeg;
      var best = null, bestDiff = 999;
      targets.forEach(function (t) {
        var diff = Math.abs(t.angleDeg - ang);
        if (diff < bestDiff) { bestDiff = diff; best = t; }
      });
      var tol = (params.missStreak >= 2) ? 18 : 14;
      if (best && bestDiff <= tol) {
        return { hit: true, target: best, endX: best.x, endY: best.y };
      }
      var rad = ang * Math.PI / 180;
      var d = 560;
      return {
        hit: false,
        target: null,
        endX: Math.max(220, Math.min(990, ORIGIN.x + Math.cos(rad) * d)),
        endY: Math.max(60, Math.min(380, ORIGIN.y + Math.sin(rad) * d))
      };
    }
    // 'both' or 'flick'
    var lx, ly;
    if (params.point) {
      lx = params.point.x; ly = params.point.y;
    } else {
      var r2 = params.angleDeg * Math.PI / 180;
      var distPx = Math.max(180, Math.min(MAX_DIST, params.distNorm * MAX_DIST));
      lx = ORIGIN.x + Math.cos(r2) * distPx;
      ly = ORIGIN.y + Math.sin(r2) * distPx;
    }
    var caught = null, minD = 9999;
    targets.forEach(function (t) {
      var d2 = Math.hypot(lx - t.x, ly - t.y);
      var catchR = t.r + ((params.missStreak >= 2) ? 44 : 34);
      if (d2 <= catchR && d2 < minD) { minD = d2; caught = t; }
    });
    if (caught) {
      return { hit: true, target: caught, endX: caught.x, endY: caught.y };
    }
    return {
      hit: false,
      target: null,
      endX: Math.max(210, Math.min(1000, lx)),
      endY: Math.max(65, Math.min(380, ly))
    };
  }

  /* ---------- Question Banks ---------- */
  // Verified picture paths under art/icons/ for PreK/K picture+word tiles
  var PK_SENTENCES = [
    {
      id: 'pk_s1',
      prompt: 'The ___ swims in the pond.',
      ask: 'Pick the missing word.',
      say: 'The blank swims in the pond. Pick the missing word.',
      hint: 'Which animal loves to swim in a pond?',
      answer: 'duck',
      choices: [
        { label: 'duck', img: 'art/icons/picture_words/words/duck.png' },
        { label: 'bus', img: 'art/icons/picture_words/words/bus.png' },
        { label: 'hat', img: 'art/icons/picture_words/rhymes/hat.png' }
      ]
    },
    {
      id: 'pk_s2',
      prompt: 'I wear a ___ on my head.',
      ask: 'Pick the missing word.',
      say: 'I wear a blank on my head. Pick the missing word.',
      hint: 'Which one goes on top of your head?',
      answer: 'hat',
      choices: [
        { label: 'hat', img: 'art/icons/picture_words/rhymes/hat.png' },
        { label: 'fish', img: 'art/icons/picture_words/words/fish.png' },
        { label: 'bed', img: 'art/icons/picture_words/words/bed.png' }
      ]
    },
    {
      id: 'pk_s3',
      prompt: 'The ___ shines in the sky.',
      ask: 'Pick the missing word.',
      say: 'The blank shines in the sky. Pick the missing word.',
      hint: 'Look for the bright yellow thing in the daytime sky.',
      answer: 'sun',
      choices: [
        { label: 'sun', img: 'art/icons/picture_words/words/sun.png' },
        { label: 'dog', img: 'art/icons/picture_words/words/dog.png' },
        { label: 'cup', img: 'art/icons/picture_words/words2/cup.png' }
      ]
    },
    {
      id: 'pk_s4',
      prompt: 'A ___ can fly to a flower.',
      ask: 'Pick the missing word.',
      say: 'A blank can fly to a flower. Pick the missing word.',
      hint: 'Which little bug buzzes and flies?',
      answer: 'bee',
      choices: [
        { label: 'bee', img: 'art/icons/picture_words/words/bee.png' },
        { label: 'car', img: 'art/icons/picture_words/rhymes/car.png' },
        { label: 'sock', img: 'art/icons/picture_words/words/sock.png' }
      ]
    },
    {
      id: 'pk_s5',
      prompt: 'I sleep in my cozy ___.',
      ask: 'Pick the missing word.',
      say: 'I sleep in my cozy blank. Pick the missing word.',
      hint: 'Where do you lie down at bedtime?',
      answer: 'bed',
      choices: [
        { label: 'bed', img: 'art/icons/picture_words/words/bed.png' },
        { label: 'frog', img: 'art/icons/picture_words/words2/frog.png' },
        { label: 'kite', img: 'art/icons/picture_words/words/kite.png' }
      ]
    },
    {
      id: 'pk_s6',
      prompt: 'The green ___ hops on a log.',
      ask: 'Pick the missing word.',
      say: 'The green blank hops on a log. Pick the missing word.',
      hint: 'Which green animal likes to hop?',
      answer: 'frog',
      choices: [
        { label: 'frog', img: 'art/icons/picture_words/words2/frog.png' },
        { label: 'book', img: 'art/icons/picture_words/words/book.png' },
        { label: 'bell', img: 'art/icons/picture_words/words/bell.png' }
      ]
    }
  ];

  var PK_MATH = [
    { id: 'pk_m1', a: 2, b: 1, icon: 'art/icons/picture_words/words2/apple.png', noun: 'apples' },
    { id: 'pk_m2', a: 2, b: 2, icon: 'art/icons/picture_words/words2/football.png', noun: 'footballs' },
    { id: 'pk_m3', a: 3, b: 2, icon: 'art/icons/picture_words/rhymes/star.png', noun: 'stars' },
    { id: 'pk_m4', a: 4, b: 1, icon: 'art/icons/picture_words/words/banana.png', noun: 'bananas' },
    { id: 'pk_m5', a: 3, b: 3, icon: 'art/icons/picture_words/words2/ball.png', noun: 'balls' },
    { id: 'pk_m6', a: 4, b: 3, icon: 'art/icons/picture_words/words2/carrot.png', noun: 'carrots' }
  ];

  var G1_SENTENCES = [
    { id: 'g1_s1', kind: 'sentence', prompt: 'The bunny ___ over the fence.', ask: 'Pick the missing word.', say: 'The bunny blank over the fence. Pick the missing word.', hint: 'Look for an action word that tells how a bunny moves.', answer: 'hops', choices: ['hops', 'blue', 'under', 'happy'] },
    { id: 'g1_s2', kind: 'sentence', prompt: 'Jammy ___ a big red ball.', ask: 'Pick the missing word.', say: 'Jammy blank a big red ball. Pick the missing word.', hint: 'Pick the word that tells what Jammy does with the ball.', answer: 'throws', choices: ['throws', 'sunny', 'table', 'soft'] },
    { id: 'g1_s3', kind: 'verb', prompt: 'Which word tells what a player can do?', ask: 'Pick the verb.', say: 'Which word tells what a player can do? Pick the verb.', hint: 'An action word is something you can do with your body.', answer: 'jump', choices: ['jump', 'chair', 'apple', 'green'] },
    { id: 'g1_s4', kind: 'verb', prompt: 'Which word is an action word (verb)?', ask: 'Pick the verb.', say: 'Which word is an action word? Pick the verb.', hint: 'Can you do this word on the field?', answer: 'run', choices: ['run', 'cloud', 'hat', 'purple'] },
    { id: 'g1_s5', kind: 'sentence', prompt: 'The puppy ___ its fluffy tail.', ask: 'Pick the missing word.', say: 'The puppy blank its fluffy tail. Pick the missing word.', hint: 'What does a happy puppy do with its tail?', answer: 'wags', choices: ['wags', 'tall', 'shoe', 'pink'] },
    { id: 'g1_s6', kind: 'verb', prompt: 'Which word is an action word (verb)?', ask: 'Pick the verb.', say: 'Which word is an action word? Pick the verb.', hint: 'Pick the word that tells something you can do.', answer: 'clap', choices: ['clap', 'grass', 'sunny', 'tiny'] }
  ];

  var G2_SENTENCES = [
    { id: 'g2_s1', kind: 'sentence', prompt: 'The team ___ the ball down the field.', ask: 'Pick the best missing word.', say: 'The team blank the ball down the field. Pick the best missing word.', hint: 'Look for the verb that fits a football pass.', answer: 'passes', choices: ['passes', 'passing', 'passed by', 'passer'] },
    { id: 'g2_s2', kind: 'verb', prompt: 'In "The dog chases the ball," which word is the verb?', ask: 'Pick the verb.', say: 'In the sentence, The dog chases the ball, which word is the verb?', hint: 'The verb tells the action the dog is doing.', answer: 'chases', choices: ['chases', 'dog', 'ball', 'the'] },
    { id: 'g2_s3', kind: 'noun', prompt: 'In "Niblet wears a bright helmet," which word is a noun?', ask: 'Pick the naming word (noun).', say: 'In the sentence, Niblet wears a bright helmet, which word is a noun?', hint: 'A noun names a person, place, or thing.', answer: 'helmet', choices: ['helmet', 'wears', 'bright', 'a'] },
    { id: 'g2_s4', kind: 'sentence', prompt: 'Bloop ___ the football right on the line.', ask: 'Pick the best missing word.', say: 'Bloop blank the football right on the line. Pick the best missing word.', hint: 'Which action word makes sense for catching a pass?', answer: 'catches', choices: ['catches', 'catchy', 'catcher', 'caughts'] },
    { id: 'g2_s5', kind: 'verb', prompt: 'In "Crunch sprints to the end zone," which word is the verb?', ask: 'Pick the verb.', say: 'In the sentence, Crunch sprints to the end zone, which word is the verb?', hint: 'What action is Crunch doing?', answer: 'sprints', choices: ['sprints', 'Crunch', 'end', 'zone'] },
    { id: 'g2_s6', kind: 'sentence', prompt: 'The friends ___ loudly after the touchdown.', ask: 'Pick the best missing word.', say: 'The friends blank loudly after the touchdown. Pick the best missing word.', hint: 'Pick the action word that fits "The friends" (more than one).', answer: 'cheer', choices: ['cheer', 'cheers', 'cheering', 'cheerful'] }
  ];

  var G3_SENTENCES = [
    { id: 'g3_s1', kind: 'tense', prompt: 'Yesterday, Jammy ___ a berry pie for the team.', ask: 'Pick the past-tense verb.', say: 'Yesterday, Jammy blank a berry pie for the team. Pick the past tense verb.', hint: '"Yesterday" means it already happened.', answer: 'baked', choices: ['baked', 'bake', 'bakes', 'baking'] },
    { id: 'g3_s2', kind: 'tense', prompt: 'Tomorrow, the team ___ on the sunny field.', ask: 'Pick the future-tense verb.', say: 'Tomorrow, the team blank on the sunny field. Pick the future tense verb.', hint: '"Tomorrow" means it has not happened yet.', answer: 'will play', choices: ['will play', 'played', 'plays', 'playing'] },
    { id: 'g3_s3', kind: 'grammar', prompt: 'In "The quick carrot threw a spiral," which word is an adjective?', ask: 'Pick the describing word.', say: 'In the sentence, The quick carrot threw a spiral, which word is an adjective?', hint: 'An adjective describes a noun (like the carrot).', answer: 'quick', choices: ['quick', 'threw', 'carrot', 'spiral'] },
    { id: 'g3_s4', kind: 'tense', prompt: 'Last week, Bloop ___ the longest pass of the day.', ask: 'Pick the past-tense verb.', say: 'Last week, Bloop blank the longest pass of the day. Pick the past tense verb.', hint: 'What is the past tense of "catch"?', answer: 'caught', choices: ['caught', 'catches', 'catch', 'catching'] },
    { id: 'g3_s5', kind: 'grammar', prompt: 'In "The crowd cheered happily," which word is an adverb?', ask: 'Pick the adverb.', say: 'In the sentence, The crowd cheered happily, which word is an adverb?', hint: 'An adverb tells HOW the crowd cheered.', answer: 'happily', choices: ['happily', 'crowd', 'cheered', 'the'] },
    { id: 'g3_s6', kind: 'tense', prompt: 'Every Saturday, the friends ___ together at the park.', ask: 'Pick the present-tense verb.', say: 'Every Saturday, the friends blank together at the park. Pick the present tense verb.', hint: '"The friends" is plural, so pick the matching present-tense verb.', answer: 'practice', choices: ['practice', 'practices', 'practiced', 'practicing'] }
  ];

  function makeMathChoices(ans, count, spread) {
    var set = [ans];
    var deltas = spread || [-3, -2, -1, 1, 2, 3, 4, -4, 5, -5, 10, -10];
    var tries = 0;
    while (set.length < count && tries++ < 80) {
      var cand = ans + pick(deltas);
      if (cand >= 0 && set.indexOf(cand) < 0) set.push(cand);
    }
    var n = 1;
    while (set.length < count) { if (set.indexOf(ans + n) < 0) set.push(ans + n); n++; }
    return shuffle(set).map(function (v) { return { label: String(v), value: v }; });
  }

  function makeMathQ(track, seq) {
    if (track === 'pk') {
      var m = PK_MATH[seq % PK_MATH.length];
      var ans = m.a + m.b;
      var ch = makeMathChoices(ans, 3, [-2, -1, 1, 2, 3]).map(function (c) {
        return { label: c.label, img: m.icon, countBadge: c.value };
      });
      return {
        id: m.id,
        kind: 'math',
        prompt: m.a + ' + ' + m.b + ' = ___',
        visual: { a: m.a, b: m.b, icon: m.icon },
        ask: 'How many ' + m.noun + ' in all?',
        say: m.a + ' plus ' + m.b + ' equals what? How many ' + m.noun + ' in all?',
        hint: 'Count both groups together: ' + m.a + ' and ' + m.b + ' more.',
        choices: ch,
        answer: ch.map(function (x) { return x.label; }).indexOf(String(ans))
      };
    }
    if (track === 'g1') {
      var isSub = seq % 3 === 2;
      var a, b, ans1, prompt1, say1, hint1;
      if (isSub) {
        a = 10 + Math.floor(Math.random() * 9);
        b = 3 + Math.floor(Math.random() * 6);
        ans1 = a - b;
        prompt1 = a + ' - ' + b + ' = ___';
        say1 = 'What is ' + a + ' minus ' + b + '?';
        hint1 = 'Start at ' + a + ' and count back ' + b + '.';
      } else {
        a = 5 + Math.floor(Math.random() * 7);
        b = 4 + Math.floor(Math.random() * 7);
        ans1 = a + b;
        prompt1 = a + ' + ' + b + ' = ___';
        say1 = 'What is ' + a + ' plus ' + b + '?';
        hint1 = 'Start at ' + Math.max(a, b) + ' and count on ' + Math.min(a, b) + '.';
      }
      var ch1 = makeMathChoices(ans1, 4, [-3, -2, -1, 1, 2, 3, 4]);
      return {
        id: 'g1_m_' + a + '_' + b,
        kind: 'math',
        prompt: prompt1,
        ask: 'Solve the play!',
        say: say1,
        hint: hint1,
        choices: ch1,
        answer: ch1.map(function (x) { return x.label; }).indexOf(String(ans1))
      };
    }
    if (track === 'g2') {
      var isSub2 = seq % 2 === 1;
      var a2, b2, ans2, prompt2, say2, hint2;
      if (isSub2) {
        a2 = 42 + Math.floor(Math.random() * 48);
        b2 = 12 + Math.floor(Math.random() * 25);
        ans2 = a2 - b2;
        prompt2 = a2 + ' - ' + b2 + ' = ___';
        say2 = 'What is ' + a2 + ' minus ' + b2 + '?';
        hint2 = 'Subtract the tens first, then the ones.';
      } else {
        a2 = 24 + Math.floor(Math.random() * 45);
        b2 = 13 + Math.floor(Math.random() * 28);
        ans2 = a2 + b2;
        prompt2 = a2 + ' + ' + b2 + ' = ___';
        say2 = 'What is ' + a2 + ' plus ' + b2 + '?';
        hint2 = 'Add the tens together, then add the ones.';
      }
      var ch2 = makeMathChoices(ans2, 4, [-10, -2, -1, 1, 2, 10, -5, 5]);
      return {
        id: 'g2_m_' + a2 + '_' + b2,
        kind: 'math',
        prompt: prompt2,
        ask: 'Solve the play!',
        say: say2,
        hint: hint2,
        choices: ch2,
        answer: ch2.map(function (x) { return x.label; }).indexOf(String(ans2))
      };
    }
    // g3: multiplication or missing number
    var mode3 = seq % 2;
    if (mode3 === 0) {
      var f1 = 4 + Math.floor(Math.random() * 6);
      var f2 = 3 + Math.floor(Math.random() * 7);
      var prod = f1 * f2;
      var ch3 = makeMathChoices(prod, 4, [-f1, f1, -2, 2, -4, 4, 6]);
      return {
        id: 'g3_mul_' + f1 + '_' + f2,
        kind: 'math',
        prompt: f1 + ' x ' + f2 + ' = ___',
        ask: 'Solve the play!',
        say: 'What is ' + f1 + ' times ' + f2 + '?',
        hint: 'Skip-count by ' + f1 + ', ' + f2 + ' times.',
        choices: ch3,
        answer: ch3.map(function (x) { return x.label; }).indexOf(String(prod))
      };
    }
    var mA = 8 + Math.floor(Math.random() * 14);
    var miss = 7 + Math.floor(Math.random() * 15);
    var tot = mA + miss;
    var chM = makeMathChoices(miss, 4, [-3, -2, -1, 1, 2, 3, 5]);
    return {
      id: 'g3_miss_' + mA + '_' + tot,
      kind: 'math',
      prompt: mA + ' + ___ = ' + tot,
      ask: 'Find the missing number!',
      say: mA + ' plus what number equals ' + tot + '?',
      hint: 'Think: what do you add to ' + mA + ' to reach ' + tot + '?',
      choices: chM,
      answer: chM.map(function (x) { return x.label; }).indexOf(String(miss))
    };
  }

  // Each entry is a whole sentence. Keep distractors plausible but give
  // the child just one grammatical answer in the requested tense.
  function sentence(bank,band,prompt,choices,hint,ask) {
    bank.push({id:band+'_s'+(bank.length+1),kind:'sentence',prompt:prompt,
      ask:ask,say:prompt.replace('___','blank')+' '+ask,hint:hint,answer:choices[0],choices:choices});
  }
  const pictures=new Map(PK_SENTENCES.flatMap(q=>q.choices.map(c=>[c.label,c])));
  for(const [prompt,a,b,c,hint] of [
    ['The ___ rings at school.','bell','cup','hat','Listen for a ringing sound.'],
    ['I turn a page in my ___.','book','car','sock','Find something you read.'],
    ['The ___ flies on a string.','kite','duck','car','Look for a toy that needs wind.'],
    ['I pull a ___ onto my foot.','sock','hat','bell','Think about getting dressed.'],
    ['The ___ takes the whole class to school.','bus','bee','bed','It has many seats.'],
    ['I pour milk into a ___.','cup','book','kite','Look for something to drink from.'],
    ['The ___ barks at the gate.','dog','duck','fish','Listen for a woof.'],
    ['A ___ has fins to swim.','fish','bee','dog','Which one lives underwater?'],
    ['We buckle up in the ___.','car','bed','cup','Think about a seat belt.'],
    ['The ___ has feathers and a bill.','duck','dog','frog','Which one can quack?'],
    ['A ___ keeps my head warm.','hat','cup','bus','Which one fits on your head?'],
    ['The ___ makes honey.','bee','frog','duck','Think of a buzzing hive.']
  ])PK_SENTENCES.push({id:'pk_s'+(PK_SENTENCES.length+1),prompt,ask:'Pick the missing word.',
    say:prompt.replace('___','blank')+' Pick the missing word.',hint,answer:a,choices:[a,b,c].map(x=>pictures.get(x))});

  for(const [prompt,a,b,c,hint] of [
    ['I peel a yellow ___ for a snack.','banana','pencil','tent','Find a curved fruit.'],
    ['A ___ shows the trail to camp.','map','sock','rose','Look for a drawing of places.'],
    ['Our ___ has long strings to strum.','guitar','balloon','door','Which one makes music?'],
    ['The ___ has black and white fur and eats bamboo.','panda','pig','lion','Look for dark patches around the eyes.'],
    ['I wash my hands with water and ___.','soap','milk','popcorn','Find something that makes bubbles.'],
    ['The ___ can unlock a door.','key','map','sock','What fits in a lock?'],
    ['A ___ has a shell and walks slowly.','turtle','tiger','worm','Look for a hard back.'],
    ['The ___ tastes sour and is yellow.','lemon','banana','pear','Find the fruit in lemonade.'],
    ['At night we camp in a ___.','tent','shell','door','Which shelter can we pack?'],
    ['I tap a nail with a ___.','hammer','leaf','balloon','Look for a tool with a handle.'],
    ['A ___ blasts off into space.','rocket','penguin','guitar','Find a vehicle with a fiery tail.'],
    ['The ___ has stripes and roars.','tiger','panda','ladybug','Think of a big cat.'],
    ['We use a ___ to draw on paper.','pencil','pizza','shell','Look for a tool with a point.'],
    ['The ___ can hop and has a pouch.','kangaroo','seal','penguin','Where does a joey ride?'],
    ['We squeeze red juice from a ripe ___.','tomato','lemon','banana','Look for a red fruit.'],
    ['The ___ shines with many colors after rain.','rainbow','moon','door','Look for colored bands in the sky.'],
    ['A ___ has spots on its red wings.','ladybug','worm','monkey','Which little insect can fly?'],
    ['My ___ helps me smell the flowers.','nose','foot','tooth','What do you sniff with?'],
    ['The ___ grows on a tree branch.','leaf','soap','pig','Find the green part of a tree.'],
    ['A ___ sticks to the metal on our fridge.','magnet','pear','pencil','Which object pulls on iron?'],
    ['I open the ___ to walk inside.','door','window','lock','Find the tall entrance to a house.'],
    ['A ___ is a bird that swims but cannot fly.','penguin','turtle','dolphin','Which one has feathers?']
  ])PK_SENTENCES.push({id:'pk_s'+(PK_SENTENCES.length+1),prompt,ask:'Pick the missing word.',
    say:prompt.replace('___','blank')+' Pick the missing word.',hint,answer:a,
    choices:[a,b,c].map(label=>({label,img:'art/icons/picture_words/words/'+label+'.png'}))});

  // One subject or several, mixed with choices about meaning.
  for(const [i,[one,many,base,verb,past,end]] of [
    ['Pip','The pals','pack','packs','packed','a lunch'],
    ['Bloop','The kids','kick','kicks','kicked','the ball'],
    ['Jammy','The friends','pick','picks','picked','red berries'],
    ['A bird','Two birds','sing','sings','sang','at dawn'],
    ['The pup','The dogs','dig','digs','dug','in the sand'],
    ['A frog','The frogs','jump','jumps','jumped','over a log'],
    ['The duck','Three ducks','swim','swims','swam','to the dock'],
    ['The fan','The fans','wave','waves','waved','a flag'],
    ['A runner','The runners','run','runs','ran','up the hill'],
    ['The chef','The cooks','make','makes','made','soup'],
    ['The coach','Two players','blow','blows','blew','a whistle'],
    ['The goalie','The twins','catch','catches','caught','the ball'],
    ['The bear','Two bears','eat','eats','ate','some grapes'],
    ['A mouse','The mice','hide','hides','hid','under a leaf'],
    ['The baker','The helpers','bring','brings','brought','fresh rolls'],
    ['The kitten','Two kittens','sleep','sleeps','slept','in the shade'],
    ['A child','Three children','ride','rides','rode','to the park']
  ].entries()){
    const single=i%2===0, who=single?one:many;
    sentence(G1_SENTENCES,'g1',who+' ___ '+end+'.',[single?verb:base,single?base:verb,past],
      single?'In the present, try “he” or “she”.':'In the present, try “they”.','Pick the present tense.');
    sentence(G2_SENTENCES,'g2','Yesterday, '+(single?many:one).replace(/^The /,'the ').replace(/^A /,'a ').replace(/^Two /,'two ').replace(/^Three /,'three ')+' ___ '+end+'.',
      [past,base,verb,'will '+base],'Yesterday means the action already happened.','Pick the past tense.');
    sentence(G3_SENTENCES,'g3',(single?many:one)+' ___ '+end+' every day.',
      [single?base:verb,single?verb:base,'to '+base,'will '+base],
      single?'Present tense for a group. Try “they”.':'Present tense for one. Try “she” or “he”.','Choose the simple present.');
  }
  function fill(bank,band,rows){
    for(const [prompt,good,x,y,hint] of rows)
      sentence(bank,band,prompt,[good,x,y],hint,'Which word fits?');
  }
  fill(G1_SENTENCES,'g1',[
    ['I use my ears to ___.','hear','smell','see','Think about a sound.'],
    ['The ball rolled ___ the hill to the bottom.','down','up','over','Where is the bottom?'],
    ['It is dark. Turn ___ the lamp so I can see.','on','off','under','We need light.'],
    ['An ice cube feels ___.','cold','hot','fuzzy','Think about frozen water.'],
    ['To cut the paper, use ___.','scissors','socks','cups','What has two blades?'],
    ['Pip is thirsty. Pip needs a ___.','drink','nap','pen','Think of water.'],
    ['A baby cat is a ___.','kitten','puppy','cub','Which animal meows?'],
    ['Birds build a ___ for their eggs.','nest','kite','hat','Picture twigs in a tree.'],
    ['A fish lives ___ the water.','in','above','beside','Fish use gills to breathe.'],
    ['A wheel is ___.','round','square','flat-sided','Which shape rolls smoothly?'],
    ['A snail moves very ___.','slowly','quickly','loudly','Think about a race with a rabbit.'],
    ['We put our shoes on our ___.','feet','ears','knees','Where do your toes go?'],
    ['We dry our hands with a ___.','towel','fork','bell','Which soaks up water?'],
    ['The opposite of tall is ___.','short','high','big','Think of a low plant beside a tree.'],
    ['The opposite of open is ___.','shut','wide','empty','Think about closing a door.'],
    ['At night I see stars in the ___.','sky','soil','grass','Look up.'],
    ['We smell flowers with our ___.','noses','eyes','hands','How do you sniff?']
  ]);
  fill(G2_SENTENCES,'g2',[
    ['One mouse hid. Two ___ ran.','mice','mouses','mouse','The whole word changes for more than one.'],
    ['One leaf fell. Three ___ stayed.','leaves','leafs','leaf','The last sound changes to a v.'],
    ['One child reads. Two ___ listen.','children','childs','child','This plural ends in ren.'],
    ['I washed both ___.','feet','foot','foots','Think about a pair of shoes.'],
    ['A fox ran past two ___.','boxes','boxs','box','Add an extra syllable after x.'],
    ['One puppy met two ___.','puppies','puppys','puppy','Change the final y before adding the ending.'],
    ['The runners tied ___ shoes.','their','there','they','Who owns the shoes?'],
    ['The picnic is over ___.','there','their','they','We are pointing to a place.'],
    ['Pip and I packed. ___ are ready.','We','She','He','Include the speaker and Pip.'],
    ['The dog wagged ___ tail.','its','it','they','Whose tail is it?'],
    ['We ate ___ we were hungry.','because','but','or','Give the reason we ate.'],
    ['Do you want milk ___ water? Pick one.','or','but','so','Show a choice.'],
    ['The sun set, ___ we lit a lamp.','so','or','unless','Show what happened as a result.'],
    ['Pip is taller ___ Bloop.','than','then','when','Compare their heights.'],
    ['Two birds ___ on the fence now.','are','is','was','More than one bird is there.'],
    ['Yesterday I ___ at the park.','was','am','were','Think about the past with “I”.'],
    ['Tomorrow we ___ to the lake.','will go','went','gone','The trip has not happened yet.']
  ]);
  fill(G3_SENTENCES,'g3',[
    ['Of all five paths, this one is the ___.','shortest','shorter','more short','Compare one path with all the others.'],
    ['This melon is heavier ___ that one.','than','then','when','Two weights are being compared.'],
    ['The runner moved ___ to avoid a puddle.','quickly','quickness','quicken','Describe how the runner moved.'],
    ['The crowd cheered ___ after the catch.','loudly','loudness','cheers','Which word describes the cheering?'],
    ['Neither of the two bags ___ empty.','is','are','be','Think of each bag separately.'],
    ['Each of the players ___ a turn.','gets','get','getting','Each refers to one at a time.'],
    ['The basket of apples ___ heavy.','is','are','be','Find the subject before “of”.'],
    ['Pip and Jammy ___ waiting by the gate.','are','is','am','Two people make a plural subject.'],
    ['Bloop has ___ the last goal.','scored','score','scores','Use the form that follows “has”.'],
    ['The birds have ___ south.','flown','flew','fly','Think of the forms fly, flew, flown.'],
    ['By noon, we had ___ the meal.','eaten','ate','eat','Use the form that follows “had”.'],
    ['Pip carried an umbrella ___ rain was likely.','because','unless','but','Explain why Pip carried it.'],
    ['We stayed dry ___ it rained.','although','so','or','Show a surprising contrast.'],
    ['We cannot play ___ the field dries.','until','during','so','We must wait for something to happen.'],
    ['The kite belongs to us. It is ___.','ours','our','us','Use a word that can stand alone.'],
    ['Jammy gave the map to Pip and ___.','me','I','my','Try saying it without Pip.'],
    ['The team packed ___ own snacks.','its','it','itself','Choose the form showing ownership.']
  ]);
  // Alternate targeted grammar and context instead of a 17-question block.
  for(const bank of [G1_SENTENCES,G2_SENTENCES,G3_SENTENCES]){
    const block=bank.splice(6);
    for(let i=0;i<17;i++)bank.push(block[i],block[i+17]);
  }

  function formatSentenceQ(raw) {
    var ch = shuffle(raw.choices.map(function (c) {
      return typeof c === 'string' ? { label: c } : { label: c.label, img: c.img };
    }));
    var idx = -1;
    for (var i = 0; i < ch.length; i++) if (ch[i].label === raw.answer) { idx = i; break; }
    return {
      id: raw.id,
      kind: raw.kind || 'sentence',
      prompt: raw.prompt,
      ask: raw.ask,
      say: [{id:'pass_'+raw.id,text:raw.say}],
      hint: raw.hint,
      choices: ch,
      answer: idx
    };
  }

  function builtInQuestion(track, seq, player) {
    if (track === 'tod') {
      return {
        id: 'tod_tap',
        kind: 'toddler',
        prompt: 'Tap a target to throw!',
        ask: 'Tap any friend!',
        say: 'Tap a target to throw the football!',
        hint: 'Tap any bright target on the field.',
        choices: [],
        answer: 0
      };
    }
    // Alternate sentence structure and math (sentence first so it shines right away)
    var wantSentence = (seq % 2 === 0);
    if(player?.levels?.reading==='off')wantSentence=false;
    else if(player?.levels?.math==='off')wantSentence=true;
    if (!wantSentence) {
      const math=player?.levels?.math;
      const mathTrack=['pk','k'].includes(math)?'pk':['1','2','3'].includes(String(math))?'g'+math:track;
      const index=player?.levels?.reading==='off'?seq:Math.floor(seq/2);
      const E=A.PracticeEvidence;
      if(!E || !player || !['g1','g2','g3'].includes(mathTrack) ||
         player.guest || math==='off' || !A.Ladder?.on(player))return makeMathQ(mathTrack,index);
      // Keep this play's track and operation. Native cards have no ladder
      // pick and therefore must never be reported as curriculum answers.
      const plan=E.planner(player,'football','math');
      const draw=()=>{
        const q=makeMathQ(mathTrack,index);
        q.link=E.fact(q.prompt.replace('___','?'));
        q.mathTrack=mathTrack;
        return q;
      };
      const first=draw();
      if(!plan || (!plan.due && plan.rank(first.link)>=0))return first;
      return plan.best([first,...Array.from({length:7},draw)],q=>q.link)[0];
    }
    // A reading placement can differ from the throwing controls and math.
    const reading=player?.levels?.reading;
    if (['pk','k'].includes(reading)) track='pk';
    else if (['1','2','3'].includes(String(reading))) track='g'+reading;
    var bank = track === 'pk' ? PK_SENTENCES : track === 'g1' ? G1_SENTENCES : track === 'g2' ? G2_SENTENCES : G3_SENTENCES;
    // The provider consumes some reading slots. Advance only when this
    // particular sentence is attempted, even across restarts and reloads.
    const cursor=player?.games?.football?.sentences?.[track];
    const index=Number.isSafeInteger(cursor) && cursor>=0 ? cursor%bank.length : 0;
    const q=formatSentenceQ(bank[index]);
    q.sentenceTrack=track;
    // Only the sentence strand supplies its own readiness evidence.
    // A recent struggle on closely related reading can offer a clue.
    const level=track==='pk'?0:Number(track[1]);
    q.sentenceLevel=level;
    if(level && !player?.guest && A.Ladder?.on(player) && A.Domains && A.PracticeEvidence){
      const recent=A.PracticeEvidence.recent(player);
      const local=recent.filter(r=>r.skill==='pass:sentence' && r.level===level);
      const latest=local.at(-1);
      const related=recent.filter(r=>['trail:context','trail:vocab'].includes(r.skill) && r.level===level);
      const evidence=latest ? local : related;
      q.assisted=!evidence.at(-1)?.help && A.Domains.profile(evidence).supported;
    }
    q.nextSentence=(index+1)%bank.length;
    return q;
  }

  function nextQuestion(player, state) {
    var track = (state && state.track) || bandOf(player);
    var seq = (state && state.qSeq) || 0;
    if (typeof customProvider === 'function') {
      try {
        var provided = customProvider(player, { track: track, seq: seq, state: state });
        if (provided && provided.prompt) return provided;
      } catch (e) {
        console.warn('Picnic Pass custom questionProvider error, falling back:', e);
      }
    }
    return builtInQuestion(track, seq, player);
  }

  function recordAnswer(p, ok, question) {
    var d = ensureData(p);
    if (question?.sentenceTrack) {
      if (!d.sentences || typeof d.sentences!=='object' || Array.isArray(d.sentences)) d.sentences={};
      d.sentences[question.sentenceTrack]=question.nextSentence;
    }
    d.recent.push(ok ? 1 : 0);
    if (d.recent.length > 12) d.recent = d.recent.slice(-12);
    if (ok) {
      d.streak++;
      if (d.recent.length >= 6) {
        var last6 = d.recent.slice(-6).reduce(function (a, b) { return a + b; }, 0);
        if (last6 >= 5) {
          d.level = Math.min(5, d.level + 1);
          d.bestLevel = Math.max(d.bestLevel, d.level);
        }
      }
    } else {
      d.streak = 0;
      if (d.recent.length >= 3) {
        var last3 = d.recent.slice(-3).reduce(function (a, b) { return a + b; }, 0);
        if (last3 === 0) d.level = Math.max(0, d.level - 1);
      }
    }
    return d;
  }

  function ordinal(n) {
    if (n === 1) return '1st';
    if (n === 2) return '2nd';
    if (n === 3) return '3rd';
    return n + 'th';
  }

  A.Football = {
    MAX_DRIVES: MAX_DRIVES,
    START_YARD: START_YARD,
    GOAL_YARD: GOAL_YARD,
    ORIGIN: ORIGIN,
    MAX_DIST: MAX_DIST,
    bandOf: bandOf,
    throwModeFor: throwModeFor,
    throwerFor: throwerFor,
    receiversFor: receiversFor,
    friendName: friendName,
    ensureData: ensureData,
    targetsFor: targetsFor,
    sweepSpeedFor: sweepSpeedFor,
    evaluateThrow: evaluateThrow,
    nextQuestion: nextQuestion,
    recordAnswer: recordAnswer,
    ordinal: ordinal,
    setQuestionProvider: function (fn) { customProvider = (typeof fn === 'function') ? fn : null; },
    getQuestionProvider: function () { return customProvider; }
  };
})(window.Arcade);
