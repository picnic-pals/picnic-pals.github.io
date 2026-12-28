/* Food Fight 2.0 — visual banquet arena, native K-3 curriculum, animated SVG projectiles & Starlight Championship. */
(function (A) {
  'use strict';
  A.UI.boot();
  var P = A.Store.active(); if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }
  var F = A.FoodFight, $ = A.$, ART = A.ROOT + 'art/food-fight/', G = F.newMatch(P);
  var example = '', returning = false, firstSpoken = false, saved = false;
  var stats = P.games.foodfight = P.games.foodfight || { matches: 0, best: 0, rules: false, less: false };
  var pose = ['thinking', 'thinking'];
  var advanceT = null, advanceGen = 0, celebrating = false;
  var facedown = false, wildCelebrated = false, pendingLessTip = false, started = false;
  var introShown = false, throwingSide = -1;
  var CORRECT_WAIT = 1750, MISS_WAIT = 2900, TIE_WAIT = 1200, GIANT_WAIT = 1750, PARTY_WAIT = 2000, VOICE_POLL = 200, VOICE_CAP = 2500;
  var METER = F.METER || 5;

  function isStarlight() {
    if (document.body && document.body.classList.contains('st-starlight-round')) return true;
    try {
      var q = new URLSearchParams(location.search || '');
      return q.get('starlight') === 'foodfight';
    } catch (e) { return false; }
  }

  function applyTheme() {
    var star = isStarlight();
    if (document.body) document.body.classList.toggle('ff-starlight-body', star);
    var root = $('#foodfight');
    if (root) root.classList.toggle('ff-starlight', star);
    var h1 = $('.ff-header h1');
    if (h1) h1.textContent = star ? 'Starlight Food Fight' : 'Food Fight';
  }

  function cancelAdvance() {
    if (advanceT) { clearTimeout(advanceT); advanceT = null; }
    advanceGen++;
  }
  function voiceQuiet() { return !(A.Voice && A.Voice.isSpeaking && A.Voice.isSpeaking()); }
  function afterFeedback(ms, fn) {
    cancelAdvance();
    var gen = advanceGen, waited = 0;
    function tick() {
      advanceT = null;
      if (gen !== advanceGen) return;
      if (A.Orient && A.Orient.blocked()) { advanceT = setTimeout(tick, VOICE_POLL); return; }
      if (!voiceQuiet() && waited < VOICE_CAP) {
        waited += VOICE_POLL;
        advanceT = setTimeout(tick, VOICE_POLL);
        return;
      }
      fn();
    }
    advanceT = setTimeout(tick, ms);
  }
  function goForward() {
    celebrating = false;
    throwingSide = -1;
    if (G.phase === 'done') results();
    else next();
  }
  function continueTie() {
    if (example || G.phase !== 'tie') return;
    F.tieNext(G);
    pose = ['thinking', 'thinking'];
    render();
    if (!example) reveal();
  }
  function startParty() {
    if (celebrating) return;
    celebrating = true;
    pose[1] = 'cheering';
    var you = $('.ff-you .ff-friend');
    if (you) you.classList.add('ff-dance', 'ff-cheer');
    var meterEl = $('.ff-meter');
    if (meterEl) meterEl.classList.add('ff-meter-party');
    fillMeter(METER);
    A.Audio.sfx('bonus');
    confetti();
  }
  function afterJudged() {
    var r = G.result;
    if (!r) return;
    if (r.party && r.correct) {
      afterFeedback(r.giant ? GIANT_WAIT : 400, function () {
        startParty();
        afterFeedback(PARTY_WAIT, goForward);
      });
      return;
    }
    var ms = r.giant ? GIANT_WAIT : (r.correct ? CORRECT_WAIT : MISS_WAIT);
    if (!r.correct && r.giant) ms = Math.max(MISS_WAIT, GIANT_WAIT);
    afterFeedback(ms, goForward);
  }
  function scheduleAdvance() {
    if (example) return;
    if (G.phase === 'tie' && !G.result) { afterFeedback(TIE_WAIT, continueTie); return; }
    if (!G.result) return;
    if (G.phase !== 'feedback' && G.phase !== 'done') return;
    afterJudged();
  }

  function img(src, cls) { return '<img class="' + (cls || '') + '" src="' + src + '" alt="" draggable="false">'; }
  function pip(suit) { return img(ART + suit + '-pip.png'); }

  function splatArt(filled) {
    return '<svg class="ff-splat-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3c3 0 4 3 6 4 3 1 6 0 7 3 1 3-1 5 0 8 1 3 3 5 1 8-2 3-5 2-8 3-2 1-3 4-6 4s-4-3-6-4c-3-1-6 0-8-3-2-3 0-5 1-8 1-3-1-5 0-8 1-3 4-2 7-3 2-1 3-4 6-4z"/><ellipse cx="12" cy="11" rx="4" ry="2.8" fill="#fff" opacity=".45"/>' +
      (filled ? '<g fill="#6b2a3a"><circle cx="12.5" cy="15" r="1.25"/><circle cx="19.5" cy="15" r="1.25"/><path d="M13 19c2 2 4 2 6 0" fill="none" stroke="#6b2a3a" stroke-width="1.25" stroke-linecap="round"/></g>' : '') + '</svg>';
  }

  /* Crisp hand-crafted SVG food projectiles (zero emojis) */
  function projectileSvg(kind) {
    if (kind === 'star-tart') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<circle cx="32" cy="34" r="24" fill="#d98a2b" stroke="#6e3d10" stroke-width="3"/>' +
        '<circle cx="32" cy="34" r="18" fill="#ffe178"/>' +
        '<polygon points="32,16 36.5,27.5 49,28.5 39.2,36.2 42.4,48.2 32,41.5 21.6,48.2 24.8,36.2 15,28.5 27.5,27.5" fill="#fff6cc" stroke="#c77b16" stroke-width="2"/>' +
        '<circle cx="14" cy="16" r="3" fill="#fff3a8"/><circle cx="52" cy="14" r="2.5" fill="#fff3a8"/>' +
        '</svg>';
    }
    if (kind === 'cupcake') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<path d="M16 34h32l-5 20H21z" fill="#e59a4a" stroke="#6e3d10" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M24 34v20M32 34v20M40 34v20" stroke="#c77b2d" stroke-width="2"/>' +
        '<path d="M14 35c0-10 8-15 18-15s18 5 18 15c-6 4-30 4-36 0z" fill="#ff8ab2" stroke="#8a2a4f" stroke-width="3"/>' +
        '<circle cx="32" cy="15" r="5" fill="#e63956" stroke="#7d1629" stroke-width="2"/>' +
        '<circle cx="24" cy="27" r="2" fill="#fff5b8"/><circle cx="40" cy="26" r="2" fill="#9ae6b4"/><circle cx="32" cy="30" r="2" fill="#fff"/>' +
        '</svg>';
    }
    if (kind === 'melon') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<path d="M8 42A24 24 0 0 1 56 42Z" fill="#3da35d" stroke="#1e5e32" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M13 42A19 19 0 0 1 51 42Z" fill="#fff6d6"/>' +
        '<path d="M16 42A16 16 0 0 1 48 42Z" fill="#ff5c77"/>' +
        '<ellipse cx="26" cy="35" rx="1.6" ry="2.6" fill="#3b2016"/><ellipse cx="32" cy="31" rx="1.6" ry="2.6" fill="#3b2016"/><ellipse cx="38" cy="35" rx="1.6" ry="2.6" fill="#3b2016"/>' +
        '</svg>';
    }
    // berry-pie default
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<ellipse cx="32" cy="38" rx="25" ry="15" fill="#d99341" stroke="#6e3d10" stroke-width="3"/>' +
      '<ellipse cx="32" cy="33" rx="20" ry="11" fill="#a8326a"/>' +
      '<path d="M16 33c6-5 26-5 32 0M20 26l16 14M28 24l14 14M44 26L28 40" stroke="#f0bc74" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="24" cy="32" r="2.6" fill="#ff8fb8"/><circle cx="38" cy="34" r="2.6" fill="#ff8fb8"/>' +
      '</svg>';
  }

  function splatBurstSvg(color) {
    var fill = color || '#e8618c';
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<path fill="' + fill + '" d="M60 12c8 0 10 14 18 16 9 2 18-7 23 1 5 8-6 16-4 24 2 8 15 11 13 20-2 9-15 8-20 15-5 7 1 19-9 21-9 2-13-11-21-11s-12 13-21 11c-10-2-4-14-9-21-5-7-18-6-20-15-2-9 11-12 13-20 2-8-9-16-4-24 5-8 14 1 23-1 8-2 10-16 18-16z"/>' +
      '<circle cx="18" cy="24" r="6" fill="' + fill + '"/><circle cx="104" cy="30" r="5" fill="' + fill + '"/>' +
      '<circle cx="102" cy="96" r="6" fill="' + fill + '"/><circle cx="20" cy="98" r="5" fill="' + fill + '"/>' +
      '<ellipse cx="47" cy="44" rx="11" ry="7" fill="#fff" opacity=".42" transform="rotate(-18 47 44)"/>' +
      '</svg>';
  }

  function garlandSvg() {
    var bulbs = '';
    var xs = [40, 110, 180, 250, 320, 390, 460, 530, 600];
    var ys = [14, 24, 28, 25, 19, 25, 28, 24, 14];
    var cols = ['#ffe47a', '#ff9cc4', '#8fe8ff', '#ffe47a', '#fff6bd', '#ff9cc4', '#8fe8ff', '#ffe47a', '#fff6bd'];
    for (var i = 0; i < xs.length; i++) {
      bulbs += '<circle cx="' + xs[i] + '" cy="' + (ys[i] + 5) + '" r="8" fill="' + cols[i] + '" opacity=".28"/>' +
        '<circle cx="' + xs[i] + '" cy="' + (ys[i] + 5) + '" r="4.2" fill="' + cols[i] + '"/>';
    }
    return '<svg class="ff-garland" viewBox="0 0 640 42" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 6 Q160 36 320 18 Q480 36 640 6" fill="none" stroke="#c8a86b" stroke-width="2.2" opacity=".75"/>' +
      bulbs + '</svg>';
  }

  /* Crisp SVG visual fractions with common denominators */
  function fractionSvg(frac, suit) {
    var num = frac.num, den = frac.den;
    var fill = suit === 'strawberry' ? '#e85d88' : '#e0a928';
    var empty = '#fff7e6';
    var stroke = suit === 'strawberry' ? '#8c2848' : '#855c0e';
    if (frac.shape === 'pie') {
      var slices = '', cx = 36, cy = 36, r = 30;
      for (var i = 0; i < den; i++) {
        var a0 = (i / den) * Math.PI * 2 - Math.PI / 2;
        var a1 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
        var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        var large = (a1 - a0) > Math.PI ? 1 : 0;
        var d = 'M' + cx + ',' + cy + ' L' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ',1 ' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' Z';
        slices += '<path d="' + d + '" fill="' + (i < num ? fill : empty) + '" stroke="' + stroke + '" stroke-width="2.2"/>';
      }
      return '<svg class="ff-frac-svg ff-frac-pie" viewBox="0 0 72 72" aria-hidden="true">' + slices + '</svg>';
    }
    var w = 132, h = 34, segW = w / den, rects = '';
    for (var j = 0; j < den; j++) {
      rects += '<rect x="' + (4 + j * segW).toFixed(1) + '" y="4" width="' + segW.toFixed(1) + '" height="' + h + '" fill="' + (j < num ? fill : empty) + '" stroke="' + stroke + '" stroke-width="2.2"/>';
    }
    return '<svg class="ff-frac-svg ff-frac-bar" viewBox="0 0 140 42" aria-hidden="true">' + rects + '</svg>';
  }

  function meterShow() {
    var r = G.result, n = G.splats || 0;
    if (celebrating || (r && r.party && r.correct)) n = METER;
    return n;
  }
  function meter() {
    var n = meterShow(), i, slots = '', r = G.result;
    var add = (r && r.correct && !celebrating && r.splatAdd) ? r.splatAdd : 0;
    for (i = 0; i < METER; i++) {
      var filled = i < n;
      var just = add > 0 && filled && i >= n - add;
      slots += '<span class="ff-slot' + (filled ? ' ff-slot-full' : '') + (just ? ' ff-slot-pop' : '') + '">' + splatArt(filled) + '</span>';
    }
    var bonus = add > 1 ? '<span class="ff-meter-add" aria-hidden="true">+' + add + '</span>' : '';
    return '<div class="ff-meter' + (celebrating ? ' ff-meter-party' : '') + '" role="status" aria-label="' + n + ' of ' + METER + ' splats' + (add > 1 ? ', plus ' + add : '') + '">' + slots + bonus + '</div>';
  }
  function fillMeter(n) {
    var el = $('.ff-meter'), i, slots;
    if (!el) return;
    el.setAttribute('aria-label', n + ' of ' + METER + ' splats');
    slots = el.querySelectorAll('.ff-slot');
    for (i = 0; i < slots.length; i++) {
      slots[i].className = 'ff-slot' + (i < n ? ' ff-slot-full' : '');
      slots[i].innerHTML = splatArt(i < n);
    }
  }

  function pipLayout(n) {
    var L = 24, R = 76, M = 50, i, out = [];
    if (n === 1) return [[M, 50]];
    if (n === 2) return [[M, 22], [M, 78]];
    if (n === 3) return [[M, 22], [M, 50], [M, 78]];
    if (n === 4) return [[L, 22], [R, 22], [L, 78], [R, 78]];
    if (n === 5) return [[L, 22], [R, 22], [M, 50], [L, 78], [R, 78]];
    if (n === 6) return [[L, 20], [R, 20], [L, 50], [R, 50], [L, 80], [R, 80]];
    if (n === 7) return [[L, 18], [R, 18], [L, 50], [M, 50], [R, 50], [L, 82], [R, 82]];
    if (n === 8) return [[L, 18], [M, 18], [R, 18], [L, 50], [R, 50], [L, 82], [M, 82], [R, 82]];
    if (n === 9) return [[L, 18], [M, 18], [R, 18], [L, 50], [M, 50], [R, 50], [L, 82], [M, 82], [R, 82]];
    if (n === 10) { for (i = 0; i < 10; i++) out.push([14 + (i % 5) * 18, i < 5 ? 28 : 72]); return out; }
    return [[M, 50]];
  }
  var layouts = {}; for (var n = 1; n <= 10; n++) layouts[n] = pipLayout(n);

  function exprParts(label) {
    var raw = String(label || ''), m = raw.match(/^s*(d+)s*([+-−–×÷])s*(d+)s*$/);
    if (!m) {
      var len = raw.replace(/s+/g, ' ').trim().length;
      return { html: A.esc(raw), n: len || 1, two: len > 11, n2: Math.max(1, Math.ceil(len / 2)) };
    }
    var op = m[2] === '-' ? '−' : m[2];
    var len2 = m[1].length + 3 + m[3].length, two = len2 > 10;
    return {
      html: two ? (A.esc(m[1]) + ' <b>' + op + '</b><br>' + A.esc(m[3])) : (A.esc(m[1]) + ' <b>' + op + '</b> ' + A.esc(m[3])),
      n: len2,
      two: two,
      n2: Math.max(m[1].length, m[3].length)
    };
  }

  function card(c, side, glow, wild) {
    var down = !example && facedown;
    var suit = side ? 'strawberry' : 'lemon';
    var label = c.label || String(c.value);
    var isFrac = !!c.fraction;
    var solve = !isFrac && label !== String(c.value);
    var shown = isFrac || !solve || !!G.result;
    var kind = F.cardPictureKind(c, shown);
    var cls = 'ff-card ffx ffx-' + suit;
    var style = '';
    if (down) cls += ' ffx-back ff-back';
    if (wild) cls += ' ffx-wild ff-wild';
    if (glow) cls += ' ffx-win ff-glow';
    if (isFrac) cls += ' ffx-frac';
    if (solve && !G.result) cls += ' ffx-solve';
    if (solve && G.result) cls += ' ffx-solved ff-solved';
    if (!down && !wild && kind === 'pips') cls += ' ffx-pips';
    if (!down && !wild && !solve && !isFrac) style = ' style="--n:' + String(c.value).length + '"';

    var ariaVal = wild ? 'Picnic Basket wild' : (isFrac ? (c.spoken || label) : A.esc(shown ? String(c.value) : label));
    var h = '<button type="button" class="' + cls + '" data-side="' + side + '"' + style +
      ' aria-label="' + (side ? 'Your' : 'Sunny’s') + ' card' + (down ? ', face down' : ': ' + ariaVal) + '"' +
      (down || example || G.phase !== 'choose' ? ' disabled' : '') + '>';
    if (down) return h + '<span class="ffx-emblem" aria-hidden="true"></span></button>';
    if (wild) return h + '<i class="ffx-motif" aria-hidden="true"></i>' + img(ART + 'wild.png', 'ff-wild-art') + '</button>';
    h += '<i class="ffx-motif" aria-hidden="true"></i>';
    if (glow) h += '<i class="ffx-star" aria-hidden="true"></i>';

    if (kind === 'fraction') {
      h += '<div class="ff-frac-wrap">' + fractionSvg(c.fraction, suit) +
        '<span class="ff-frac-num" aria-hidden="true"><b>' + c.fraction.num + '</b><i class="ff-frac-barline"></i><b>' + c.fraction.den + '</b></span></div>';
      return h + '</button>';
    }
    if (kind === 'pips') {
      h += '<span class="ff-pips" data-pips="' + c.value + '" aria-hidden="true">' +
        layouts[c.value].map(function (p) { return '<i style="left:' + p[0] + '%;top:' + p[1] + '%">' + pip(suit) + '</i>'; }).join('') +
        '</span>';
      return h + '</button>';
    }
    if (solve && !G.result) {
      var e = exprParts(label);
      var chip = c.roundBase != null ? 'Round first' : 'Solve first';
      h += '<span class="ffx-expr' + (e.two ? ' ffx-two' : '') + '" style="--n:' + e.n + (e.two ? ';--n2:' + e.n2 : '') + '">' + e.html + '</span><span class="ffx-chip">' + chip + '</span>';
      return h + '</button>';
    }
    if (solve && G.result) {
      var e2 = exprParts(label);
      h += '<span class="ffx-num" style="--n:' + String(c.value).length + '">' + c.value + '</span><span class="ffx-expr' + (e2.two ? ' ffx-two' : '') + '" style="--n:' + e2.n + (e2.two ? ';--n2:' + e2.n2 : '') + '">' + e2.html + '</span>';
      return h + '</button>';
    }
    h += '<span class="ffx-num">' + c.value + '</span>';
    return h + '</button>';
  }

  function missingBoard() {
    var mq = G.missingQ;
    var down = !example && facedown;
    var solved = !!G.result && (G.result.correct || G.phase === 'done');
    var promptText = solved ? mq.prompt.replace('?', String(mq.answer)) : mq.prompt;
    var topHtml = '<div class="ff-mat ff-yellow ff-missing-mat">' +
      '<div class="ff-card ffx ffx-lemon ff-missing-prompt' + (down ? ' ffx-back ff-back' : '') + (solved ? ' ffx-win ff-glow' : '') + '">' +
      (down ? '<span class="ffx-emblem" aria-hidden="true"></span>' :
        '<i class="ffx-motif" aria-hidden="true"></i><span class="ff-missing-eq">' + A.esc(promptText) + '</span><span class="ffx-chip">Find the missing number</span>') +
      '</div></div>';

    var choicesHtml = mq.choices.map(function (val, idx) {
      var isAns = val === mq.answer;
      var cls = 'ff-missing-choice';
      if (G.result && isAns) cls += ' ff-mc-right';
      else if (G.result && !G.result.correct && G._lastMissingPick === val) cls += ' ff-mc-wrong';
      var dis = (down || (G.phase !== 'choose' && G.phase !== 'retry')) ? ' disabled' : '';
      return '<button type="button" class="' + cls + '" data-missing="' + val + '" data-idx="' + idx + '"' + dis + '>' + val + '</button>';
    }).join('');

    var botHtml = '<div class="ff-mat ff-pink ff-missing-choices-mat"><div class="ff-missing-choices" role="group" aria-label="Missing number choices">' + choicesHtml + '</div></div>';
    return { top: topHtml, bot: botHtml };
  }

  function glyphOverflow(el, host, pad) {
    var hr = host.getBoundingClientRect();
    var left = hr.left + pad, right = hr.right - pad, top = hr.top + pad, bottom = hr.bottom - pad;
    if (el.scrollWidth > el.clientWidth + 1) return true;
    var range, rects, i, r, walker, n;
    try {
      walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      while ((n = walker.nextNode())) {
        if (!String(n.textContent).trim()) continue;
        range = document.createRange();
        range.selectNodeContents(n);
        rects = range.getClientRects();
        for (i = 0; i < rects.length; i++) {
          r = rects[i];
          if (r.width < 0.5 || r.height < 0.5) continue;
          if (r.left < left - 0.5 || r.right > right + 0.5 || r.top < top - 0.5 || r.bottom > bottom + 0.5) return true;
        }
      }
    } catch (e) {}
    return false;
  }
  function fitFaceText() {
    A.$$('.ff-card .ff-face-text, .ff-card .ff-face-sub, .ff-card .ffx-num, .ff-card .ffx-expr, .ff-card .ff-missing-eq').forEach(function (el) {
      var cardEl = el.closest ? el.closest('.ff-card') : null;
      if (!cardEl) return;
      el.style.fontSize = '';
      el.style.whiteSpace = '';
      var size = parseFloat(getComputedStyle(el).fontSize) || 28;
      var min = 13;
      var pad = Math.max(8, Math.min(cardEl.clientWidth, cardEl.clientHeight) * 0.1);
      var guard = 0;
      while (size > min && glyphOverflow(el, cardEl, pad) && guard++ < 48) {
        size -= 1;
        el.style.fontSize = size + 'px';
      }
      if (glyphOverflow(el, cardEl, pad)) {
        el.style.whiteSpace = 'normal';
        guard = 0;
        while (size > min && glyphOverflow(el, cardEl, pad) && guard++ < 24) {
          size -= 1;
          el.style.fontSize = size + 'px';
        }
      }
    });
  }
  var fitGen = 0;
  function scheduleFit() {
    var gen = ++fitGen;
    fitFaceText();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (gen === fitGen) fitFaceText(); });
    }
  }

  function palArt(expr) {
    if (P.blob && A.FoodData && A.FoodData.cast && A.FoodData.cast.some(function (f) { return f.id === P.blob; })) {
      return A.Blobs.forProfile(P, { expr: expr });
    }
    return img(ART + 'muffin.png');
  }

  function friend(side) {
    var expr = pose[1] === 'cheering' ? 'cheer' : pose[1] === 'oops' ? 'oops' : 'think';
    var art = side ? palArt(expr) : img(A.ROOT + 'assets/picnic/friends/lemon/' + pose[0] + '_256.webp');
    var r = G.result, taker = r && (r.taker != null ? r.taker : r.winner);
    var cheer = (celebrating && side === 1) || (r && ((r.correct && side === 1) || (r.giant && taker === side)));
    var hit = r && taker != null && taker !== side && taker >= 0 && (r.correct || r.giant);
    var wobble = r && !r.correct && side === 1 && !r.shielded;
    var throwCls = throwingSide === side ? ' ff-throw' : '';
    var cls = 'ff-friend' + (cheer ? ' ff-cheer' : '') + (celebrating && side === 1 ? ' ff-dance' : '') + (wobble ? ' ff-oops' : '') + throwCls;

    var badge = '';
    if (side === 1 && G.shield) {
      badge = '<span class="ff-perk-pill ff-shield-pill" title="Berry Shield active">Shield</span>';
    }
    if (side === 0 && isStarlight()) {
      badge = '<span class="ff-perk-pill ff-rival-pill">Rival</span>';
    }

    var extra = side ? (meter() + badge) : ('<span class="ff-progress">Flip ' + (example ? '—' : (G.flips || 0)) + ' of 10</span>' + badge);
    var labelName = side ? (P.name && P.name.length <= 12 ? A.esc(P.name) : 'You') : 'Sunny';
    return '<div class="ff-friend-row ' + (side ? 'ff-you' : 'ff-sunny') + '"><div class="' + cls + '">' + art +
      (hit ? '<span class="ff-splat' + (r && r.giant ? ' ff-splat-lg' : '') + '" aria-hidden="true"></span>' : '') +
      '</div><b class="ff-name">' + labelName + '</b>' + extra + '</div>';
  }

  function say(text, kind) {
    try { A.Voice.say([{ text: text }], { kind: kind || 'tap', bubble: false }); } catch (e) {}
  }

  function instruction() {
    if (!example && G.result && G.result.message) return G.result.message;
    if (!example && G.phase === 'tie') return "It's a tie! The next flip is a Showdown for a giant splat!";
    if (!example && G.questionType === 'missing' && G.missingQ) {
      return 'Find the missing number in ' + G.missingQ.prompt.replace('?', 'blank') + '.';
    }
    if (!example && G.showdown && G.phase === 'choose') return 'Final Showdown! Tap who has ' + G.rule + ' for double splats!';
    if (!example && G.giant && G.phase === 'choose') return 'Tap who has ' + G.rule + '. This flip is for a giant splat.';
    return example === 'more'
      ? 'More means a bigger amount. Sunny has 3. You have 5. 5 is more than 3. Tap the card with more.'
      : example === 'less'
      ? 'Less means a smaller amount. Sunny has 3. You have 5. 3 is less than 5. Tap the card with less.'
      : G.phase === 'wild'
      ? wildSpeech()
      : 'Tap who has ' + G.rule + '.';
  }

  function wildSpeech() {
    var n = (G.cards && G.cards[0] && G.cards[0].value) || 0;
    return 'A Wild is your pick! Choose a number ' + G.rule + ' than ' + n + '.';
  }
  function wildChoices() {
    var opts = F.wildOptions(G);
    if (G.band && G.band.toddler) {
      opts = opts.filter(function (n) { return G.rule === 'more' ? n > G.cards[0].value : n < G.cards[0].value; });
      if (!opts.length) opts = [G.rule === 'less' ? G.cards[0].value - 1 : G.cards[0].value + 1];
    }
    return opts;
  }
  function wildPopup() {
    if (example || facedown || G.phase !== 'wild') return '';
    var n = G.cards[0].value;
    var line = 'Choose a number that is ' + G.rule.toUpperCase() + ' than ' + n + '. That number goes on your card.';
    var picks = wildChoices().map(function (v) { return '<button type="button" class="ff-pick" data-pick="' + v + '">' + v + '</button>'; }).join('');
    return '<div class="ff-wild-pop" id="ffWildPop" role="dialog" aria-labelledby="ffWildTitle" aria-describedby="wildHint">' +
      '<div class="ff-wild-card">' +
      '<h2 id="ffWildTitle">Wild card!</h2>' +
      '<p id="wildHint">' + line + '</p>' +
      '<div class="ff-picker">' + picks + '</div>' +
      '</div></div>';
  }

  function footer() {
    if (example) {
      return '<div class="ff-footer"><p class="ff-example-line">' +
        (example === 'more' ? '5 is MORE! More means a bigger amount.' : '3 is LESS! Less means a smaller amount.') +
        '</p><button type="button" class="ff-action" id="' + (example === 'less' ? 'lessStart' : 'ruleStart') + '">Back to play</button></div>';
    }
    if (G.phase === 'tie') return '<div class="ff-footer"><p>Showdown! The next flip is for a giant splat!</p></div>';
    if (G.phase === 'wild') return '<div class="ff-footer"><p id="wildHintLine">A Wild is your pick.</p></div>';
    if (G.result) {
      var retryBtn = (!G.result.correct && G.questionType === 'missing' && G.phase === 'feedback')
        ? '<button type="button" class="ff-mini-btn ff-retry-btn" id="ffRetry">Try again</button>' : '';
      var shieldNote = G.result.shielded ? ' (Berry Shield blocked the splat!)' : '';
      return '<div class="ff-footer ff-footer-feedback"><p role="status">' + A.esc(G.result.message + shieldNote) + '</p>' + retryBtn + '</div>';
    }
    if (facedown) return '<div class="ff-footer"><p>Here come the cards.</p></div>';

    var hintLine = G.hintUsed ? ('<p class="ff-hint-box" role="status">' + A.esc(G.hintText || 'Take a close look at both cards!') + '</p>') : '';
    var tools = '';
    if (!G.band.toddler && (G.phase === 'choose' || G.phase === 'retry')) {
      var hintBtn = !G.hintUsed ? '<button type="button" class="ff-mini-btn ff-hint-btn" id="ffHint">Hint</button>' : '';
      var dblBtn = (G.special === 'double' && !G.doubleActive)
        ? '<button type="button" class="ff-mini-btn ff-double-btn" id="ffDouble">2x Scoop</button>'
        : (G.doubleActive ? '<span class="ff-active-perk">2x Active!</span>' : '');
      if (hintBtn || dblBtn) tools = '<div class="ff-tools">' + dblBtn + hintBtn + '</div>';
    }
    var baseLine = G.questionType === 'missing'
      ? (G.phase === 'retry' ? 'Give it another try! Pick the missing number.' : 'Pick the number that makes the equation true. Take your time.')
      : (G.showdown ? 'Final Showdown! Double splats on the line!' : G.giant ? 'This flip is for a giant splat!' : G.band.toddler ? 'Tap either card. Let’s splat!' : 'Both cards are up. Take your time.');

    return '<div class="ff-footer">' + (hintLine || ('<p>' + baseLine + '</p>')) + tools + '</div>';
  }

  function bannerText(rule, tie) {
    var streakPill = (!example && G.streak >= 2 && G.phase !== 'done')
      ? ' <span class="ff-streak-pill">' + G.streak + 'x Streak!</span>' : '';
    if (tie) return "It's a tie! Showdown!";
    if (celebrating) return 'Splat party!';
    if (G.result && G.result.party && G.result.correct) return 'Splat party!';
    if (G.result && G.result.correct && G.result.doubleBoost) return 'Double scoop splat!' + streakPill;
    if (G.result && G.result.correct && G.result.giant) return 'Giant splat!' + streakPill;
    if (G.result && G.result.correct) return 'Splat!' + streakPill;
    if (G.result && !G.result.correct && G.result.shielded) return 'Shield block!';
    if (!example && facedown) return G.showdown ? 'Final Showdown!' : 'Get ready!';
    if (!example && G.phase === 'wild') return 'Wild card!';
    if (!example && G.questionType === 'missing') return 'Solve the equation!' + streakPill;
    if (!example && G.showdown) return 'SHOWDOWN: Tap <strong>' + rule.toUpperCase() + '</strong>' + streakPill;
    return 'Tap who has <strong>' + rule.toUpperCase() + '</strong>' + streakPill;
  }

  function render() {
    cancelAdvance();
    applyTheme();
    if (!G.band.supported) {
      $('#ffContent').innerHTML = '<div class="ff-results"><h2>A bigger deck is growing!</h2><p>This deck covers Grades K through 3. Your level stays just where it is.</p><button type="button" class="ff-action" id="resultsHome">Home</button></div>';
      $('#resultsHome').onclick = home;
      return;
    }
    var cards = example ? [{ value: 3, suit: 'lemon' }, { value: 5, suit: 'strawberry' }] : G.cards;
    var rule = example || G.rule, tie = !example && G.phase === 'tie';
    var winning = example ? (example === 'less' ? 0 : 1) : G.result ? G.result.winner : -1;
    var star = isStarlight();

    var middleHtml;
    if (!example && G.questionType === 'missing' && G.missingQ) {
      var mb = missingBoard();
      middleHtml = mb.top + '<div class="ff-banner" role="status">' + bannerText(rule, tie) + '</div>' + mb.bot;
    } else {
      middleHtml = '<div class="ff-mat ff-yellow">' + card(cards[0], 0, winning === 0, false) + '</div>' +
        '<div class="ff-banner" role="status">' + bannerText(rule, tie) + '</div>' +
        '<div class="ff-mat ff-pink">' + card(cards[1], 1, winning === 1, !example && !facedown && G.wild && G.phase === 'wild') + '</div>';
    }

    var tableCls = 'ff-table' +
      (example ? ' ff-example' : '') +
      (rule === 'less' && G.questionType !== 'missing' ? ' ff-less' : '') +
      (G.giant && !G.result ? ' ff-giant-ready' : '') +
      (G.showdown ? ' ff-showdown' : '') +
      (G.doubleActive ? ' ff-double-on' : '') +
      (star ? ' ff-table-starlight' : '');

    $('#ffContent').innerHTML = '<div class="' + tableCls + '">' +
      (star ? garlandSvg() : '') +
      friend(0) + middleHtml + friend(1) + footer() + wildPopup() + '</div>';

    function bindTap(el, fn) { if (!el) return; if (A.UI && A.UI.onTap) A.UI.onTap(el, fn); else el.onclick = fn; }
    if (!example && G.questionType === 'missing') {
      A.$$('.ff-missing-choice').forEach(function (el) {
        bindTap(el, function () { tapMissing(+el.dataset.missing); });
      });
    } else {
      A.$$('.ff-mat').forEach(function (mat) {
        var cardEl = mat.querySelector('.ff-card'); if (!cardEl) return;
        mat.setAttribute('data-side', cardEl.getAttribute('data-side'));
        bindTap(mat, function () { tap(+cardEl.dataset.side); });
      });
    }
    A.$$('.ff-pick').forEach(function (el) { bindTap(el, function () { pickWild(+el.dataset.pick, el); }); });
    bindTap($('#ffHint'), triggerHint);
    bindTap($('#ffDouble'), triggerDouble);
    bindTap($('#ffRetry'), triggerRetry);
    var start = $('#ruleStart') || $('#lessStart'); if (start) bindTap(start, closeExample);
    scheduleFit();
    if (!example && !facedown && G.phase === 'wild') onWildShown();
    scheduleAdvance();
  }

  function triggerHint() {
    if (example || (G.phase !== 'choose' && G.phase !== 'retry')) return;
    var text = F.useHint(G);
    A.Audio.sfx('tap');
    render();
    if (text) say(text, 'prompt');
  }

  function triggerDouble() {
    if (example || G.phase !== 'choose') return;
    if (F.activateDouble(G)) {
      A.Audio.sfx('bonus');
      render();
    }
  }

  function triggerRetry() {
    if (example || G.phase !== 'feedback') return;
    if (F.startRetry(G)) {
      cancelAdvance();
      G.result = null;
      G._lastMissingPick = null;
      pose = ['thinking', 'thinking'];
      render();
    }
  }

  function pickWild(n, el) {
    if (G.phase !== 'wild') return;
    if (F.wildPick(G, n)) {
      wildCelebrated = false;
      facedown = false;
      render();
      tap(1);
      return;
    }
    var hint = $('#wildHint');
    if (hint) hint.textContent = 'Look for ' + G.rule.toUpperCase() + ' than ' + G.cards[0].value + '.';
    if (el) el.classList.add('ff-try');
    var right = F.wildOptions(G).filter(function (v) { return G.rule === 'more' ? v > G.cards[0].value : v < G.cards[0].value; })[0];
    var good = $('[data-pick="' + right + '"]');
    if (good) good.classList.add('ff-glow');
  }

  function skipMotion() {
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {}
    try { if (navigator.webdriver) return true; } catch (e2) {}
    try { if (/[?&]nointro=1(?:&|$)/.test(location.search || '')) return true; } catch (e3) {}
    return false;
  }

  function showStarlightEntrance(done) {
    if (introShown || !isStarlight() || skipMotion()) { introShown = true; done(); return; }
    introShown = true;
    var ov = document.createElement('div');
    ov.className = 'ff-starlight-intro';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Starlight Championship entrance');
    ov.innerHTML = '<div class="ff-si-card">' +
      '<div class="ff-si-badge">Starlight Championship</div>' +
      '<div class="ff-si-versus">' +
      '<div class="ff-si-pal">' + palArt('cheer') + '<span>You</span></div>' +
      '<b class="ff-si-vs">VS</b>' +
      '<div class="ff-si-pal">' + img(A.ROOT + 'assets/picnic/friends/lemon/cheering_256.webp') + '<span>Sunny</span></div>' +
      '</div>' +
      '<p>Finish the match to win the Golden Star Crown!</p>' +
      '<button type="button" class="ff-action" id="ffIntroGo">Let’s Play!</button>' +
      '</div>';
    document.body.appendChild(ov);
    var closed = false;
    function close() {
      if (closed) return; closed = true;
      ov.remove();
      done();
    }
    var btn = ov.querySelector('#ffIntroGo');
    if (btn) btn.onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    setTimeout(close, 1600);
  }

  function onWildShown() {
    if (wildCelebrated) return;
    wildCelebrated = true;
    if (A.Kit && A.Kit.celebrate) A.Kit.celebrate({ root: $('.ff-table') || $('#foodfight') || document.body, sfx: 'yay' });
    else { A.Audio.sfx('bonus'); confetti(); }
    say(wildSpeech(), 'prompt');
  }
  function kitRevealCards() {
    if (A.Kit && A.Kit.reveal) {
      A.$$('.ff-card').forEach(function (el) { A.Kit.reveal(el); });
    }
    flipCards();
  }
  function closeExample() {
    if (example === 'more') stats.rules = true; else stats.less = true;
    example = ''; A.Store.save();
    if (returning) { returning = false; render(); } else if (!G.flips) next(); else { render(); speakFirst(); }
  }
  function speakFirst() { if (!firstSpoken) { firstSpoken = true; say(instruction(), 'prompt'); } }

  function flipUp() {
    facedown = false;
    render();
    if (example) return;
    kitRevealCards();
    if (G.phase === 'wild') return;
    speakFirst();
    if (pendingLessTip && G.rule === 'less') {
      pendingLessTip = false;
      say('Less means a smaller amount. Tap the card with less.', 'prompt');
    }
    if (G.phase === 'tie') say("It's a tie! Showdown!", 'prompt');
  }
  function next() {
    cancelAdvance();
    celebrating = false;
    wildCelebrated = false;
    throwingSide = -1;
    G._lastMissingPick = null;
    pose = ['thinking', 'thinking'];
    F.deal(G);
    if (G.rule === 'less' && !stats.less) { stats.less = true; pendingLessTip = true; A.Store.save(); }
    facedown = true;
    render();
    if (skipMotion()) flipUp();
    else setTimeout(flipUp, started ? 280 : 50);
    started = true;
  }
  function beginPlay() {
    applyTheme();
    stats.rules = true;
    facedown = true;
    if (!G.cards || !G.cards.length) {
      G.cards = [{ value: 0, suit: 'lemon', label: '' }, { value: 0, suit: 'strawberry', label: '' }];
      G.phase = 'ready';
    }
    render();
    function go() {
      showStarlightEntrance(function () { if (!G.flips) next(); });
    }
    if (skipMotion()) go();
    else setTimeout(go, (A.Kit && A.Kit.INTRO_MS) ? A.Kit.INTRO_MS + 40 : 600);
  }
  function flipCards() {
    if (skipMotion()) return;
    A.$$('.ff-card').forEach(function (el) {
      if (el.animate) el.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], { duration: 320, easing: 'ease-out' });
    });
  }
  function reveal() { kitRevealCards(); }

  function handleOutcomeEffects(r) {
    pose = ['thinking', 'thinking'];
    if (r.correct) {
      pose[1] = 'cheering';
      pose[0] = 'oops';
      throwingSide = 1;
      A.Audio.sfx('pop');
      var base = 560 + Math.min(G.streak || 0, 5) * 45;
      [base, base + 180, base + 100, base + 260].forEach(function (f, i) {
        A.Audio.tone(f, .10, { vol: .085, to: f * .88, when: .12 + i * .09 });
      });
    } else {
      pose[1] = 'oops';
      if (r.giant && !r.shielded) { pose[0] = 'cheering'; throwingSide = 0; }
      else throwingSide = -1;
      if (r.shielded) A.Audio.sfx('boing');
    }
    render();
    if (r.giant && !r.shielded) launchProjectile(r.taker, true);
    else if (r.correct) launchProjectile(1, !!r.doubleBoost);
    if (G.phase === 'done') saveMatch();
  }

  function tap(side) {
    if (example || G.phase !== 'choose' || G.questionType !== 'compare') return;
    var r = F.choose(G, side); if (!r) { render(); return; }
    handleOutcomeEffects(r);
  }

  function tapMissing(val) {
    if (example || (G.phase !== 'choose' && G.phase !== 'retry') || G.questionType !== 'missing') return;
    G._lastMissingPick = val;
    var r = F.chooseMissing(G, val); if (!r) { render(); return; }
    handleOutcomeEffects(r);
  }

  function pickProjectileKind(giant) {
    if (isStarlight() || giant) return 'star-tart';
    var kinds = ['berry-pie', 'cupcake', 'melon'];
    return kinds[(G.flips || 0) % kinds.length];
  }

  function launchProjectile(fromSide, giant) {
    var table = $('.ff-table'); if (!table) return;
    var friends = A.$$('.ff-friend');
    if (friends.length < 2 || fromSide < 0 || fromSide > 1) return;
    var tr = table.getBoundingClientRect();
    var from = friends[fromSide].getBoundingClientRect(), to = friends[1 - fromSide].getBoundingClientRect();
    var kind = pickProjectileKind(giant);
    var splatColor = kind === 'star-tart' ? '#f5b82e' : kind === 'melon' ? '#ff5c77' : kind === 'cupcake' ? '#ff79a8' : '#b83372';

    if (skipMotion()) {
      spawnSplatBurst(table, to.left - tr.left + to.width / 2, to.top - tr.top + to.height / 2, splatColor, giant);
      return;
    }

    var size = giant ? 74 : 52;
    var el = A.el('<span class="ff-projectile' + (giant ? ' ff-proj-giant' : '') + (isStarlight() ? ' ff-proj-star' : '') + '" aria-hidden="true">' + projectileSvg(kind) + '</span>');
    table.appendChild(el);
    var sx = from.left - tr.left + from.width / 2 - size / 2;
    var sy = from.top - tr.top + from.height / 2 - size / 2;
    var dx = (to.left - from.left);
    var dy = (to.top - from.top);
    var arcX = (fromSide === 1 ? -46 : 46);
    var arcY = dy * 0.5 - (giant ? 54 : 34);
    el.style.left = sx + 'px';
    el.style.top = sy + 'px';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    var dur = giant ? 900 : 620;
    if (giant) A.Audio.sfx('boing');

    if (el.animate) {
      el.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(.65)', opacity: 1 },
        { transform: 'translate(' + (dx * 0.5 + arcX) + 'px,' + arcY + 'px) rotate(190deg) scale(' + (giant ? 1.45 : 1.2) + ')', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(380deg) scale(' + (giant ? 1.15 : 0.95) + ')', opacity: 0.95 }
      ], { duration: dur, easing: 'cubic-bezier(.25,.7,.35,1)' });
    }
    setTimeout(function () {
      el.remove();
      spawnSplatBurst(table, to.left - tr.left + to.width / 2, to.top - tr.top + to.height / 2, splatColor, giant);
      if (table.animate) {
        table.animate([
          { transform: 'translateY(0)' },
          { transform: 'translateY(' + (giant ? '-5px' : '-3px') + ')' },
          { transform: 'translateY(0)' }
        ], { duration: 180, easing: 'ease-out' });
      }
    }, dur - 40);
  }

  function spawnSplatBurst(table, cx, cy, color, giant) {
    var sz = giant ? 116 : 82;
    var burst = A.el('<span class="ff-splat-burst' + (giant ? ' ff-splat-burst-lg' : '') + '" aria-hidden="true">' + splatBurstSvg(color) + '</span>');
    burst.style.left = (cx - sz / 2) + 'px';
    burst.style.top = (cy - sz / 2) + 'px';
    burst.style.width = sz + 'px';
    burst.style.height = sz + 'px';
    table.appendChild(burst);
    setTimeout(function () { burst.remove(); }, giant ? 1100 : 750);
  }

  function confetti() {
    var colors = isStarlight() ? ['#ffe47a', '#fff6bd', '#8fe8ff', '#ff9cc4'] : ['#e87699', '#74b99c', '#eac74c', '#ef799d'];
    var bits = Array.from({ length: 24 }, function (_, i) {
      var edge = i % 2 === 0;
      var left = edge ? (i % 4 === 0 ? 3 + (i % 10) : 86 + (i % 10)) : (8 + (i * 7) % 84);
      var top = edge ? (6 + (i * 5) % 70) : (4 + (i % 5) * 3);
      return '<i style="left:' + left + '%;--y:' + top + '%;--r:' + (i % 2 ? 25 : -30) + 'deg;--c:' + colors[i % 4] + '"></i>';
    }).join('');
    var el = A.el('<span class="ff-confetti" aria-hidden="true">' + bits + '</span>');
    var table = $('.ff-table'); if (table) table.appendChild(el);
    setTimeout(function () { el.remove(); }, 2000);
  }

  function saveMatch() {
    if (saved) return;
    stats.matches++;
    stats.best = Math.max(stats.best || 0, G.splatTotal || 0);
    stats.correct = Math.max(stats.correct || 0, G.correctN || 0);
    stats.parties = Math.max(stats.parties || 0, G.parties || 0);
    var stars = F.matchStars(G);
    stats.lastStars = stars;
    if (stars) A.Store.earnStars(P, stars, 'foodfight');
    A.Store.save();
    saved = true;
    return stars;
  }

  function results() {
    cancelAdvance();
    celebrating = false;
    applyTheme();
    var stars = saveMatch();
    if (stars == null) stars = F.matchStars(G);
    var right = G.correctN || 0, judged = G.judged || 10, splats = G.splatTotal || 0, parties = G.parties || 0;
    var star = isStarlight();

    var spot = G.band.toddler
      ? 'You played all 10 flips together.'
      : ('You nailed ' + right + ' of ' + judged + ' rounds' + (G.bestStreak >= 3 ? (' with a ' + G.bestStreak + 'x streak!') : '.'));
    var splatLine = parties > 0
      ? ('You landed ' + splats + ' splats and threw ' + parties + (parties === 1 ? ' Splat Party!' : ' Splat Parties!'))
      : ('You landed ' + splats + (splats === 1 ? ' splat.' : ' splats.'));
    var starLine = stars > 0
      ? ('You earned ' + stars + (stars === 1 ? ' star' : ' stars') + '.')
      : 'Nice picnic. Want to try another round?';

    var heroHtml = star
      ? '<div class="ff-crown-stage"><div class="ff-crown-halo" aria-hidden="true"></div>' +
        img(A.ROOT + 'art/worlds/starlight/prop_crown.png', 'ff-crown-art') +
        '<div class="ff-crown-pal">' + palArt('cheer') + '</div></div>'
      : '<div class="ff-results-pals">' + palArt('cheer') + img(A.ROOT + 'assets/picnic/friends/lemon/cheering_256.webp') + '</div>';

    var heading = star ? 'Golden Star Crown Champion!' : 'What a food fight!';

    $('#ffContent').innerHTML = '<div class="ff-results' + (star ? ' ff-results-starlight' : '') + '">' +
      heroHtml +
      '<h2>' + heading + '</h2><p>' + A.esc(spot) + '</p>' +
      '<div class="ff-result-scores"><span>Solved<b>' + right + '</b>of ' + judged + '</span>' +
      '<span>Splats<b>' + splats + '</b>landed</span><span>Parties<b>' + parties + '</b>celebrations</span></div>' +
      '<p>' + A.esc(splatLine) + ' ' + A.esc(starLine) + '</p>' +
      '<div class="ff-result-btns"><button type="button" class="ff-action" id="playAgain">Play again</button><button type="button" class="ff-secondary" id="resultsHome">Home</button></div></div>';

    if (star) {
      A.Audio.sfx('win');
      confetti();
    }
    var restart = function () {
      G = F.newMatch(P); window.__foodfight.G = G;
      saved = false; firstSpoken = false; celebrating = false;
      next();
    };
    if (A.UI && A.UI.onTap) { A.UI.onTap($('#playAgain'), restart); A.UI.onTap($('#resultsHome'), home); }
    else { $('#playAgain').onclick = restart; $('#resultsHome').onclick = home; }
  }

  /* Keyboard support (cards, missing-number choices, Hint, Speak) */
  document.addEventListener('keydown', function (e) {
    if (!G || !G.band || !G.band.supported || example) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (G.phase === 'choose' || G.phase === 'retry') {
      if (G.questionType === 'compare' && G.phase === 'choose') {
        if (e.key === 'ArrowUp' || e.key === '1') { e.preventDefault(); tap(0); }
        else if (e.key === 'ArrowDown' || e.key === '2') { e.preventDefault(); tap(1); }
      } else if (G.questionType === 'missing' && G.missingQ) {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          var v = G.missingQ.choices[+e.key - 1];
          if (v != null) { e.preventDefault(); tapMissing(v); }
        }
      }
      if (e.key === 'h' || e.key === 'H') { e.preventDefault(); triggerHint(); }
    }
    if (e.key === 'r' || e.key === 'R') { e.preventDefault(); say(instruction()); }
  });

  function home() {
    if (A.returnFromSecret) return A.returnFromSecret();
    cancelAdvance(); A.Voice.stop(); A.Store.save();
    location.href = A.ROOT + 'index.html?from=game#games';
  }
  if (A.UI && A.UI.bindHome) A.UI.bindHome($('#ffHome'), home); else $('#ffHome').onclick = home;
  if (A.UI && A.UI.onTap) {
    A.UI.onTap($('#ffSpeak'), function () { say(instruction()); });
    A.UI.onTap($('#ffHelp'), function () { if (!G.band.supported) return; cancelAdvance(); returning = G.flips > 0; example = 'more'; render(); });
  } else {
    $('#ffSpeak').onclick = function () { say(instruction()); };
    $('#ffHelp').onclick = function () { if (!G.band.supported) return; cancelAdvance(); returning = G.flips > 0; example = 'more'; render(); };
  }

  window.__foodfight = {
    G: G, render: render, next: next, results: results, cancelAdvance: cancelAdvance, continueTie: continueTie,
    tap: tap, tapMissing: tapMissing, triggerHint: triggerHint, triggerDouble: triggerDouble, triggerRetry: triggerRetry,
    pipLayout: pipLayout, fitFaceText: fitFaceText,
    PICTURE_VALUE_MAX: F.PICTURE_VALUE_MAX, PIP_VALUE_MAX: F.PIP_VALUE_MAX, cardPictureKind: F.cardPictureKind,
    forceFlip: function (a, b, aLabel, bLabel) {
      example = false; facedown = false; wildCelebrated = false;
      if (!G) { G = F.newMatch(P); window.__foodfight.G = G; }
      G.questionType = 'compare'; G.missingQ = null;
      G.cards = [{ value: a, suit: 'lemon', label: aLabel || String(a) }, { value: b, suit: 'strawberry', label: bLabel || String(b) }];
      G.phase = 'choose'; G.result = null; G.wild = false; G.giant = false;
      if (G.band && G.band.supported === false) G.band = { id: 'pk', min: 1, max: 10, supported: true, toddler: false };
      render();
    },
    forceG3Topic: function (topic) {
      example = false; facedown = false; wildCelebrated = false;
      if (!G || G.band.id !== 'g3') {
        G = F.newMatch({ age: 8, levels: { math: '3' } });
        window.__foodfight.G = G;
      }
      G.phase = 'ready'; G.flips = Math.min(G.flips || 0, 8);
      F.deal(G, { topic: topic });
      if (G.phase === 'tie') F.tieNext(G);
      render();
    },
    forceWild: function (v, rule) {
      example = false; facedown = false; wildCelebrated = false;
      if (!G) { G = F.newMatch(P); window.__foodfight.G = G; }
      v = v == null ? 6 : v; G.rule = rule || 'more'; G.questionType = 'compare';
      G.cards = [{ value: v, suit: 'lemon', label: String(v) }, { value: v, suit: 'strawberry', label: 'wild' }];
      G.phase = 'wild'; G.wild = true; G.result = null; G.giant = false;
      if (G.band && G.band.supported === false) G.band = { id: 'pk', min: 1, max: 10, supported: true, toddler: false };
      render();
    },
    showFacedown: function () {
      example = false; facedown = true;
      if (!G.cards || !G.cards.length) {
        G.cards = [{ value: 0, suit: 'lemon', label: '' }, { value: 0, suit: 'strawberry', label: '' }];
        G.phase = 'ready';
      }
      G.result = null; render();
    },
    CORRECT_WAIT: CORRECT_WAIT, MISS_WAIT: MISS_WAIT, TIE_WAIT: TIE_WAIT, GIANT_WAIT: GIANT_WAIT, PARTY_WAIT: PARTY_WAIT
  };

  window.addEventListener('resize', scheduleFit);
  beginPlay();
})(window.Arcade);
