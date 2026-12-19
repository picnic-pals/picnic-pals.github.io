/* Picnic Pals: Storybook (friend stories), opened from the Picnic Spot.
   A shelf of speech-bubble picture books. A story shows only when every friend in it has been met; locked stories are
   never drawn (no silhouettes, no "???", no counts). Read-aloud uses the device voice (Web Speech) with word highlighting,
   the same fallback pattern as the Picnic Storm book. Reading earns no stars, bits or friendship points.
   Saved per player in p.friendStories = { opened: { storyId: time }, mode: 'read' | 'self' }. No other code reads it. */
(function (A) {
  'use strict';
  if (!A) return;
  var ROOT = A.ROOT || '../../';
  var STARTERS = ['strawberry', 'apple', 'corn', 'blueberry'];

  /* ---------- stories (data) ----------
     spread: bg scene, chars [{id, pose, x (center %), h (height %), flip}], items (scene props), bubbles
     bubble: who (friend id or '' for a caption), text, x, y (top-left %), w (max width %), tail: 'l' | 'r' | 'dl' | 'dr' */
  var STORIES = [
    {
      id: 'parade', title: "Jammy and Crisp's Parade", friends: ['strawberry', 'apple'], cover: [['strawberry', 'happy'], ['apple', 'happy']], color: '#f26d8a',
      spreads: [
        { bg: 'morning', chars: [{ id: 'strawberry', pose: 'cheering', x: 30, h: 50 }, { id: 'apple', pose: 'front', x: 66, h: 48 }],
          bubbles: [{ who: 'strawberry', text: 'Good morning, Crisp! Today is parade day!', x: 5, y: 5, w: 48, tail: 'dl' },
                    { who: 'apple', text: 'A parade? Hooray! What is the plan?', x: 52, y: 30, w: 44, tail: 'dl' }] },
        { bg: 'morning', chars: [{ id: 'strawberry', pose: 'happy', x: 28, h: 50 }, { id: 'apple', pose: 'thinking', x: 58, h: 48 }, { id: 'corn', pose: 'happy', x: 78, h: 46 }, { id: 'blueberry', pose: 'happy', x: 92, h: 38 }],
          bubbles: [{ who: 'strawberry', text: 'Step one: I march in front. Step two: everyone follows me!', x: 5, y: 4, w: 60, tail: 'dl' },
                    { who: 'corn', text: 'Can the parade have snacks? Please?', x: 50, y: 34, w: 40, tail: 'dr' }] },
        { bg: 'morning', chars: [{ id: 'strawberry', pose: 'cheering', x: 80, h: 48, flip: true }, { id: 'apple', pose: 'front', x: 50, h: 46 }, { id: 'corn', pose: 'front', x: 32, h: 46 }, { id: 'blueberry', pose: 'front', x: 16, h: 38 }],
          items: ['flags'],
          bubbles: [{ who: 'strawberry', text: 'March, march, march! Follow me, friends!', x: 38, y: 4, w: 50, tail: 'dr' }] },
        { bg: 'morning', chars: [{ id: 'strawberry', pose: 'oops', x: 80, h: 48 }, { id: 'corn', pose: 'munching', x: 26, h: 46 }, { id: 'blueberry', pose: 'thinking', x: 46, h: 38 }],
          items: ['berries'],
          bubbles: [{ who: 'corn', text: 'Snack stop! Yum, yum, yum.', x: 6, y: 5, w: 40, tail: 'dl' },
                    { who: 'blueberry', text: 'Ooh, a ladybug! Why is it red?', x: 34, y: 30, w: 38, tail: 'dl' },
                    { who: 'strawberry', text: 'Hey! Where did everybody go?', x: 56, y: 6, w: 40, tail: 'dr' }] },
        { bg: 'morning', chars: [{ id: 'strawberry', pose: 'sad', x: 36, h: 50 }, { id: 'apple', pose: 'happy', x: 66, h: 48 }],
          bubbles: [{ who: 'strawberry', text: 'My parade is not working. I went too fast.', x: 5, y: 5, w: 52, tail: 'dl' },
                    { who: 'apple', text: 'That is okay. A good leader checks on friends.', x: 46, y: 32, w: 50, tail: 'dl' }] },
        { bg: 'morning', chars: [{ id: 'blueberry', pose: 'happy', x: 18, h: 38 }, { id: 'corn', pose: 'happy', x: 38, h: 46 }, { id: 'apple', pose: 'happy', x: 60, h: 46 }, { id: 'strawberry', pose: 'cheering', x: 84, h: 48 }],
          items: ['flags'],
          bubbles: [{ who: 'strawberry', text: 'I will march at the back and cheer for everyone!', x: 30, y: 4, w: 58, tail: 'dr' },
                    { who: 'apple', text: 'Nice and crisp. Let’s go, nice and slow.', x: 6, y: 34, w: 44, tail: 'dl' }] },
        { bg: 'sunset', chars: [{ id: 'blueberry', pose: 'cheering', x: 18, h: 38 }, { id: 'corn', pose: 'cheering', x: 38, h: 46 }, { id: 'apple', pose: 'cheering', x: 60, h: 46 }, { id: 'strawberry', pose: 'cheering', x: 84, h: 48 }],
          items: ['flags', 'bunting'],
          bubbles: [{ who: 'corn', text: 'Best. Parade. Ever!', x: 8, y: 6, w: 34, tail: 'dl' },
                    { who: 'blueberry', text: 'Again! Again!', x: 50, y: 6, w: 26, tail: 'dl' },
                    { who: 'strawberry', text: 'Going last can be leading too. Berry good job, friends!', x: 22, y: 32, w: 60, tail: 'dr' }] }
      ]
    },
    {
      id: 'big-puddle', title: 'Mellie and Nori and the Big Puddle', friends: ['watermelon', 'onigiri'], cover: [['watermelon', 'happy'], ['onigiri', 'happy']], color: '#8ccf6a',
      spreads: [
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'cheering', x: 32, h: 50 }, { id: 'onigiri', pose: 'front', x: 68, h: 46 }], items: ['puddle'],
          bubbles: [{ who: 'watermelon', text: 'Nori! Look! The biggest puddle ever!', x: 5, y: 5, w: 50, tail: 'dl' },
                    { who: 'onigiri', text: 'Oh. It is big.', x: 62, y: 28, w: 32, tail: 'dl' }] },
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'happy', x: 32, h: 50 }, { id: 'onigiri', pose: 'thinking', x: 68, h: 46 }], items: ['puddle'],
          bubbles: [{ who: 'watermelon', text: 'Let’s jump in! Cannonball!', x: 5, y: 5, w: 44, tail: 'dl' },
                    { who: 'onigiri', text: 'I think I will watch.', x: 56, y: 28, w: 38, tail: 'dl' }] },
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'cheering', x: 32, h: 50 }, { id: 'onigiri', pose: 'front', x: 68, h: 46 }], items: ['puddle'],
          bubbles: [{ who: 'watermelon', text: 'Come on, try one jump!', x: 5, y: 5, w: 42, tail: 'dl' },
                    { who: 'onigiri', text: 'I like watching.', x: 60, y: 28, w: 34, tail: 'dl' }] },
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'oops', x: 32, h: 50 }, { id: 'onigiri', pose: 'sad', x: 70, h: 46 }], items: ['puddle', 'splash'], caption: 'SPLASH!',
          bubbles: [{ who: 'onigiri', text: 'Oh.', x: 72, y: 8, w: 18, tail: 'dl' },
                    { who: 'watermelon', text: 'Oops. Sorry, Nori. Are you okay?', x: 5, y: 5, w: 46, tail: 'dl' }] },
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'sad', x: 32, h: 50 }, { id: 'onigiri', pose: 'front', x: 68, h: 46 }], items: ['puddle'],
          bubbles: [{ who: 'onigiri', text: 'I am okay. A little drippy.', x: 52, y: 4, w: 44, tail: 'dl' },
                    { who: 'watermelon', text: 'I didn’t ask if you wanted a splash.', x: 4, y: 26, w: 46, tail: 'dl' },
                    { who: 'onigiri', text: 'That is okay. Look down.', x: 56, y: 40, w: 40, tail: 'dl' }] },
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'happy', x: 30, h: 48 }, { id: 'onigiri', pose: 'happy', x: 70, h: 44 }], items: ['puddle', 'reflect'], caption: 'They look down into the puddle.',
          bubbles: [{ who: 'watermelon', text: 'Ha! My reflection looks like jelly!', x: 4, y: 4, w: 46, tail: 'dl' },
                    { who: 'onigiri', text: 'Mine looks like a wiggly triangle.', x: 52, y: 22, w: 44, tail: 'dl' }] },
        { bg: 'rain-after', chars: [{ id: 'watermelon', pose: 'front', x: 32, h: 48 }, { id: 'onigiri', pose: 'happy', x: 68, h: 44 }], items: ['puddle', 'ripples'],
          bubbles: [{ who: 'watermelon', text: 'Want to make little ripples with me? Just little ones.', x: 4, y: 4, w: 52, tail: 'dl' },
                    { who: 'onigiri', text: 'Little ripples. Yes.', x: 60, y: 30, w: 36, tail: 'dl' }] },
        { bg: 'sunset', chars: [{ id: 'watermelon', pose: 'cheering', x: 32, h: 50 }, { id: 'onigiri', pose: 'cheering', x: 68, h: 46 }], items: ['puddle', 'ripples'], caption: 'They tap the puddle together.',
          bubbles: [{ who: 'onigiri', text: 'This is fun.', x: 66, y: 6, w: 28, tail: 'dl' },
                    { who: 'watermelon', text: 'Big splashes and little ripples. Both are good! One in a melon!', x: 4, y: 4, w: 56, tail: 'dl' }] }
      ]
    }
  ];

  /* ---------- helpers ---------- */
  function esc(s) { return A.esc ? A.esc(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function profile() { try { return A.Store.active(); } catch (e) { return null; } }
  function save() { try { A.Store.save(); } catch (e) {} }
  function sfx(n) { try { A.Audio.sfx(n); } catch (e) {} }
  function state(p) { var s = p.friendStories; if (!s || typeof s !== 'object') s = p.friendStories = {}; if (!s.opened || typeof s.opened !== 'object') s.opened = {}; return s; }
  function starters() { return (A.FoodData && A.FoodData.starters) || STARTERS; }
  function met(p, id) {
    if (!p) return false;
    if (starters().indexOf(id) >= 0 || p.blob === id) return true;
    if (p.unlocks && p.unlocks.blobs && p.unlocks.blobs[id]) return true;
    var g = p.games && p.games.garden && p.games.garden.plants;
    return !!(g && g[id] && g[id].unlocked);
  }
  function unlocked(p) { return STORIES.filter(function (s) { return s.friends.every(function (f) { return met(p, f); }); }); }
  function isNew(p, s) { return !state(p).opened[s.id]; }
  function newCount(p) { return unlocked(p).filter(function (s) { return isNew(p, s); }).length; }
  function friendName(id) { var c = A.Blobs && A.Blobs.byId && A.Blobs.byId[id]; return c ? c.name : id; }
  function art(id, pose) { return A.Blobs && A.Blobs.art ? A.Blobs.art(id, pose, 512) : ROOT + 'assets/picnic/friends/' + id + '/' + pose + '_512.webp'; }
  function icon(n) { return ROOT + 'art/icons/' + n + '.png'; }
  function silent() { var S = A.Store.settings || {}; return S.voice === false || S.muteAll || (A.Talk && A.Talk.mode && A.Talk.mode() === 'off'); }
  function isReader(p) {
    if (!p || (A.toddler && A.toddler(p))) return false;
    var g = p.levels && p.levels.reading;
    if (g && g !== 'auto' && g !== 'off') return !(g === 'pk' || g === 'k');
    var b = A.Age && A.Age.band ? A.Age.band(p) : 'none';
    return b === 'g1' || b === 'g2' || b === 'g3';
  }

  /* ---------- speech + word highlight ---------- */
  var tok = 0, timers = [], raf = 0, curWords = [], speakingEl = null;
  function clearTimers() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); }
  function stopSpeech() {
    tok++; clearTimers();
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    try { if (A.Voice && A.Voice.stop) A.Voice.stop(); } catch (e) {}
    curWords.forEach(function (w) { w.classList.remove('hl'); });
    if (speakingEl) speakingEl.classList.remove('saying');
    speakingEl = null;
  }
  function wordsOf(text) { return String(text).split(/\s+/).filter(Boolean); }
  function estSec(words) { var t = 0.3; words.forEach(function (w) { t += 0.2 + 0.055 * w.replace(/[^a-z']/gi, '').length + (/[.!?]$/.test(w) ? 0.25 : /,$/.test(w) ? 0.12 : 0); }); return t; }
  /* speak text; words = spans to highlight (may be empty); done() after it finishes (or after the estimate when silent) */
  function speak(text, words, done, el) {
    stopSpeech();
    var my = tok, W = wordsOf(text), sec = estSec(W), finished = false;
    curWords = words || []; speakingEl = el || null; if (el) el.classList.add('saying');
    function hl(i) { curWords.forEach(function (w, k) { w.classList.toggle('hl', k === i); }); }
    function finish() { if (finished || my !== tok) return; finished = true; clearTimers(); hl(-1); if (el) el.classList.remove('saying'); speakingEl = null; if (done) done(); }
    function byClock(scale) {
      var t0 = performance.now(), starts = [], t = 0.1;
      W.forEach(function (w) { starts.push(t); t += (sec - 0.3) / Math.max(1, W.length) * (0.6 + 0.4 * w.length / 4); });
      var total = t + 0.2;
      (function tick() { if (my !== tok) return; var n = (performance.now() - t0) / 1000 / (scale || 1); if (n >= total) { finish(); return; } var i = -1; for (var k = 0; k < starts.length; k++) if (n >= starts[k]) i = k; hl(i); raf = requestAnimationFrame(tick); })();
    }
    if (silent() || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      byClock(1); timers.push(setTimeout(finish, (sec + 1) * 1000)); return;
    }
    try {
      var u = new SpeechSynthesisUtterance(text), starts = [], c = 0, gotB = false;
      W.forEach(function (w) { starts.push(c); c += w.length + 1; });
      u.rate = (A.Store.settings && A.Store.settings.rate) || 0.9; u.lang = 'en-US';
      try { var v = A.Voice && A.Voice.deviceVoice && A.Voice.deviceVoice(); if (v) { u.voice = v; u.lang = v.lang; } } catch (e) {}
      u.onboundary = function (e) { if (my !== tok || e.name === 'sentence') return; gotB = true; var i = 0; for (var k = 0; k < starts.length; k++) if (e.charIndex >= starts[k]) i = k; hl(i); };
      u.onend = function () { finish(); };
      u.onerror = function (e) {
        if (my !== tok || finished) return;
        /* 'interrupted'/'canceled' come from our own stop; anything else means the device voice failed, so keep the highlight on a clock */
        if (e && (e.error === 'interrupted' || e.error === 'canceled')) { finish(); return; }
        try { speechSynthesis.cancel(); } catch (x) {}
        byClock(1);
      };
      speechSynthesis.speak(u);
      timers.push(setTimeout(function () { if (my === tok && !gotB && !finished) byClock(0.9); }, 400));
      timers.push(setTimeout(finish, (sec * 2.5 + 3) * 1000));   // safety: never get stuck if the voice never reports the end
    } catch (e) { byClock(1); }
  }

  /* ---------- overlay ---------- */
  var ov = null, P = null, view = 'shelf', story = null, page = 0, mode = 'read', seq = 0;
  function build() {
    if (ov) return;
    ov = A.el('<div class="fsb" id="friendStorybook" role="dialog" aria-modal="true" aria-label="Storybook" hidden></div>');
    document.body.appendChild(ov);
    ov.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey, true);
    var x0 = null, y0 = 0, pid = null;
    ov.addEventListener('pointerdown', function (e) { if (view !== 'read') return; x0 = e.clientX; y0 = e.clientY; pid = e.pointerId; });
    ov.addEventListener('pointerup', function (e) {
      if (x0 == null || e.pointerId !== pid) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { ov.dataset.swiped = '1'; setTimeout(function () { delete ov.dataset.swiped; }, 50); if (dx < 0) next(); else prev(); }
    });
    ov.addEventListener('pointercancel', function () { x0 = null; });
  }
  function isOpen() { return !!ov && !ov.hidden; }

  function openShelf() {
    P = profile(); if (!P) return;
    build(); stopSpeech(); view = 'shelf'; story = null;
    ov.hidden = false; document.body.classList.add('fsb-open');
    renderShelf(); refreshButton();
  }
  function close() {
    if (!isOpen()) return;
    stopSpeech(); ov.hidden = true; document.body.classList.remove('fsb-open'); sfx('tap'); refreshButton();
    var b = document.getElementById('storybookBtn'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  }

  function renderShelf() {
    var list = unlocked(P);
    ov.innerHTML = '<div class="fsb-shelf">' +
      '<div class="fsb-top"><button class="fsb-round" data-act="close" aria-label="Back to the Picnic Spot"><img src="' + icon('ui/back') + '" alt=""></button>' +
      '<div class="fsb-title"><img src="' + icon('objects/book') + '" alt="">Storybook</div></div>' +
      '<div class="fsb-case"><div class="fsb-books">' + list.map(function (s) {
        return '<button class="fsb-book" data-act="open" data-id="' + s.id + '" style="background:' + s.color + '" aria-label="' + esc(s.title) + (isNew(P, s) ? ', new' : '') + '">' +
          '<span class="fsb-spine"></span>' + (isNew(P, s) ? '<span class="fsb-new">New!</span>' : '') +
          '<span class="fsb-bt">' + esc(s.title) + '</span><span class="fsb-art">' + s.cover.map(function (c) { return '<img src="' + art(c[0], c[1]) + '" alt="" draggable="false">'; }).join('') + '</span></button>';
      }).join('') + '</div></div>' +
      '<div class="fsb-hint"><span>Tap a book to read it</span></div></div>';
    ov.dataset.view = 'shelf';
    ov.querySelector('button').focus({ preventScroll: true });
  }

  function openStory(id) {
    var s = STORIES.filter(function (x) { return x.id === id && unlocked(P).indexOf(x) >= 0; })[0];
    if (!s) return;
    state(P).opened[s.id] = state(P).opened[s.id] || Date.now(); save();
    story = s; page = 0; view = 'read';
    var m = state(P).mode; mode = m === 'read' || m === 'self' ? m : (isReader(P) ? 'self' : 'read');
    sfx('pop'); renderRead(); refreshButton();
  }

  function wordSpans(text) { return wordsOf(text).map(function (w, i) { return '<span class="w" data-w="' + i + '">' + esc(w) + '</span>'; }).join(' '); }

  function sceneHTML(sp) {
    var h = '<div class="fsb-bg ' + sp.bg + '"><div class="fsb-sun"></div><i class="fsb-cloud c1"></i><i class="fsb-cloud c2"></i><div class="fsb-grass"></div></div>';
    (sp.items || []).forEach(function (it) {
      if (it === 'puddle') h += '<div class="fsb-puddle"></div>';
      if (it === 'ripples') h += '<div class="fsb-rip r1"></div><div class="fsb-rip r2"></div>';
      if (it === 'reflect') h += '<div class="fsb-reflect"></div>';
      if (it === 'splash') h += '<i class="fsb-drop d1"></i><i class="fsb-drop d2"></i><i class="fsb-drop d3"></i><i class="fsb-drop d4"></i><i class="fsb-drop d5"></i>';
      if (it === 'berries') h += '<img class="fsb-prop berries" src="' + ROOT + 'assets/picnic/friends/strawberry/munching_256.webp" alt="" style="display:none"><div class="fsb-snack"></div>';
      if (it === 'flags') h += '';
      if (it === 'bunting') h += '<div class="fsb-bunting"></div>';
    });
    sp.chars.forEach(function (c) {
      h += '<img class="fsb-ch" data-id="' + c.id + '" src="' + art(c.id, c.pose) + '" alt="' + esc(friendName(c.id)) + '" draggable="false" style="left:' + c.x + '%;height:' + c.h + '%;' + (c.flip ? 'transform:translateX(-50%) scaleX(-1);' : '') + '">';
    });
    if (sp.caption) h += '<div class="fsb-cap' + (sp.caption === 'SPLASH!' ? ' big' : '') + '" data-b="cap"><span class="fsb-btxt">' + wordSpans(sp.caption) + '</span></div>';
    sp.bubbles.forEach(function (b, i) {
      var cls = 'fsb-bub ' + (b.who ? 'who-' + b.who : 'narr') + (b.who === 'strawberry' || b.who === 'watermelon' ? ' lead' : '');
      h += '<div class="' + cls + '" data-b="' + i + '" role="button" tabindex="0" aria-label="' + esc((b.who ? friendName(b.who) + ' says: ' : '') + b.text) + '" style="left:' + b.x + '%;top:' + b.y + '%;max-width:' + b.w + '%">' +
        (b.who ? '<span class="fsb-who">' + esc(friendName(b.who)) + '</span>' : '') + '<span class="fsb-btxt">' + wordSpans(b.text) + '</span><i class="fsb-tail ' + (b.tail || 'dl') + '"></i></div>';
    });
    return h;
  }

  function renderRead() {
    stopSpeech();
    const prior = ov.contains(document.activeElement) ? document.activeElement.dataset : {};
    var sp = story.spreads[page], last = page === story.spreads.length - 1;
    ov.innerHTML = '<div class="fsb-read">' +
      '<div class="fsb-rbar"><button class="fsb-pill" data-act="shelf" aria-label="Back to the Storybook shelf"><img src="' + icon('objects/book') + '" alt="">Shelf</button>' +
      '<div class="fsb-rt">' + esc(story.title) + '</div>' +
      '<div class="fsb-modes" role="group" aria-label="Reading mode"><button data-act="mode" data-mode="read" aria-pressed="' + (mode === 'read') + '" class="' + (mode === 'read' ? 'on' : '') + '">Read to me</button><button data-act="mode" data-mode="self" aria-pressed="' + (mode === 'self') + '" class="' + (mode === 'self' ? 'on' : '') + '">I\'ll read</button></div></div>' +
      '<div class="fsb-scene" data-page="' + (page + 1) + '">' + sceneHTML(sp) + '</div>' +
      '<div class="fsb-ctl"><button class="fsb-big prev" data-act="prev" aria-label="Back"' + (page === 0 ? ' disabled' : '') + '><img src="' + icon('ui/back') + '" alt="">Back</button>' +
      '<button class="fsb-big ral" data-act="readaloud" aria-label="Read aloud"><img src="' + icon('ui/speaker') + '" alt="">Read aloud</button>' +
      '<span class="fsb-pg" aria-label="Page ' + (page + 1) + ' of ' + story.spreads.length + '">' + (page + 1) + ' / ' + story.spreads.length + '</span>' +
      '<button class="fsb-big next" data-act="next" aria-label="' + (last ? 'The end, back to the shelf' : 'Next') + '">' + (last ? 'The end' : 'Next') + '<img src="' + icon('ui/next') + '" alt=""></button></div></div>';
    ov.dataset.view = 'read'; ov.dataset.story = story.id;
    // Rebuilding a page removes its focused button. Keep navigation in the book.
    const controls = Array.from(ov.querySelectorAll('button:enabled'));
    const same = controls.find(b => b.dataset.act === prior.act && b.dataset.mode === prior.mode);
    (same || controls[0]).focus({ preventScroll: true });
    fitBubbles();
    if (mode === 'read') readSpread(0);
  }

  /* keep bubbles from running off the scene: shrink text a little if a bubble is too tall or wide */
  function fitBubbles() {
    var sc = ov.querySelector('.fsb-scene'); if (!sc) return;
    A.$$('.fsb-bub, .fsb-cap', sc).forEach(function (b) {
      var f = parseFloat(getComputedStyle(b).fontSize), n = 0;
      while (n++ < 12 && (b.getBoundingClientRect().bottom > sc.getBoundingClientRect().bottom - 4 || b.scrollWidth > b.clientWidth + 1) && f > 14) { f -= 1.5; b.style.fontSize = f + 'px'; }
    });
  }

  function bubbleEls() { return A.$$('.fsb-scene .fsb-bub, .fsb-scene .fsb-cap', ov); }
  function readSpread(from) {
    var els = bubbleEls(), my = ++seq;
    (function step(i) {
      if (my !== seq || view !== 'read' || i >= els.length) return;
      var el = els[i], text = wordsOf(el.querySelector('.fsb-btxt').textContent).join(' ');
      speak(text, A.$$('.w', el), function () { timers.push(setTimeout(function () { step(i + 1); }, 350)); }, el);
    })(from || 0);
  }
  function readBubble(el) {
    seq++;
    speak(wordsOf(el.querySelector('.fsb-btxt').textContent).join(' '), A.$$('.w', el), null, el);
  }
  function sayWord(w) {
    seq++; stopSpeech();
    var t = w.textContent.replace(/[^a-z']/gi, ''); if (!t) return;
    w.classList.add('hl'); setTimeout(function () { w.classList.remove('hl'); }, 800);
    if (silent()) return;
    try { if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(t); u.rate = 0.85; u.lang = 'en-US'; var v = A.Voice && A.Voice.deviceVoice && A.Voice.deviceVoice(); if (v) { u.voice = v; u.lang = v.lang; } speechSynthesis.speak(u); } } catch (e) {}
  }

  function next() { if (view !== 'read') return; seq++; stopSpeech(); if (page >= story.spreads.length - 1) { view = 'shelf'; story = null; sfx('pop'); renderShelf(); return; } page++; sfx('step'); renderRead(); }
  function prev() { if (view !== 'read' || page === 0) return; seq++; stopSpeech(); page--; sfx('step'); renderRead(); }
  function toShelf() { seq++; stopSpeech(); view = 'shelf'; story = null; sfx('tap'); renderShelf(); }

  function onClick(e) {
    if (ov.dataset.swiped) return;
    var w = e.target.closest('.fsb-btxt .w');
    if (w && view === 'read') { sayWord(w); return; }
    var bub = e.target.closest('.fsb-bub, .fsb-cap');
    if (bub && view === 'read') { readBubble(bub); return; }
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.dataset.act;
    if (a === 'close') close();
    else if (a === 'open') openStory(b.dataset.id);
    else if (a === 'shelf') toShelf();
    else if (a === 'next') next();
    else if (a === 'prev') prev();
    else if (a === 'readaloud') { seq++; readSpread(0); }
    else if (a === 'mode') { mode = b.dataset.mode === 'self' ? 'self' : 'read'; state(P).mode = mode; save(); seq++; renderRead(); }
  }
  function onKey(e) {
    if (!isOpen()) return;
    var k = e.key;
    if (k === 'Tab') {
      const controls = Array.from(ov.querySelectorAll('button:enabled, [tabindex="0"]'));
      const index = controls.indexOf(document.activeElement);
      const nextIndex = index < 0 ? (e.shiftKey ? controls.length - 1 : 0)
        : (index + (e.shiftKey ? -1 : 1) + controls.length) % controls.length;
      controls[nextIndex].focus();
    } else if ((k === 'Enter' || k === ' ') && e.target.closest?.('.fsb-bub, .fsb-cap')) {
      if (!e.repeat) readBubble(e.target.closest('.fsb-bub, .fsb-cap'));
    } else if (k === 'Escape' || k === 'Backspace') { if (view === 'read') toShelf(); else close(); }
    else if (view === 'read' && (k === 'ArrowRight' || k === ' ' || k === 'Enter') && !(e.target && e.target.closest && e.target.closest('button') && k !== 'ArrowRight')) next();
    else if (view === 'read' && k === 'ArrowLeft') prev();
    else return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  }
  window.addEventListener('resize', function () { placeButton(); if (isOpen() && view === 'read') fitBubbles(); });

  /* ---------- Picnic Spot button + New badge ---------- */
  function refreshButton() {
    var b = document.getElementById('storybookBtn'), p = profile(); if (!b || !p) return;
    var n = newCount(p);
    b.classList.toggle('hasnew', n > 0);
    b.setAttribute('aria-label', n > 0 ? 'Storybook, new story!' : 'Storybook');
  }
  function placeButton() {
    /* In the landscape dock layout the left dock is full, so the Storybook button goes in the right dock under Help and Music.
       While the "See what you unlocked" basket shows there, the button moves under Friends on the left dock. */
    var b = document.getElementById('storybookBtn'), u = document.getElementById('unlockBtn'); if (!b) return;
    var busy = !!u && !u.hidden;
    /* While the "See what you unlocked" basket shows in the right dock, the button hangs on the back wall instead. */
    b.classList.toggle('alt2', busy);
  }
  function hookRoom() {
    var bar = document.getElementById('mainBar'); if (!bar || document.getElementById('storybookBtn')) return;
    var b = A.el('<button class="rbtn sbook" id="storybookBtn" data-nav><span class="ri"><img src="' + icon('objects/book') + '" alt="" aria-hidden="true" draggable="false"></span>Storybook<span class="fsb-badge" aria-hidden="true">New!</span></button>');
    var fb = document.getElementById('friendBtn');
    if (fb && fb.nextSibling) bar.insertBefore(b, fb.nextSibling); else bar.appendChild(b);
    b.addEventListener('click', function () { sfx('pop'); try { A.Voice.stop(); } catch (e) {} openShelf(); });
    var u = document.getElementById('unlockBtn');
    if (u && window.MutationObserver) new MutationObserver(placeButton).observe(u, { attributes: true, attributeFilter: ['hidden'] });
    placeButton(); refreshButton();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookRoom); else hookRoom();

  A.FriendStories = { STORIES: STORIES, unlocked: unlocked, newCount: newCount, met: met, open: openShelf, close: close, refresh: refreshButton,
    view: function () { return isOpen() ? view : null; }, page: function () { return page; }, mode: function () { return mode; }, story: function () { return story && story.id; } };
})(window.Arcade);
