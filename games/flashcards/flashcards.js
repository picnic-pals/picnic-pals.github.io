/* Picnic Pals — Flash Cards page. Opens on a real card with answers (no Play gate, no warm-up example).
   One big card, 4 answer cards (a number pad for facts she knows well), a hint picture after a miss,
   a picnic basket that fills as she answers (3 right in a row = pick 1 of 3), and a calm wrap-up. Logic: flashcards-core.js. */
(function (A) {
  'use strict';
  var F = A.Flash, Art = A.FlashArt, $ = A.$, UI = A.UI;
  var P = A.Store && A.Store.active();
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }
  var ST = F.load(P), CFG = F.CFG;
  var S = { phase: 'title', resume: false, seq: [], idx: 0, card: null, t0: 0, seen: {}, tries: {}, right: 0, firstRight: 0, answered: 0, learned: [], pad: '', autoMs: 1250, locked: false, round: 0, day: F.dayNo(Date.now()), autoT: 0, rightMs: 850 };
  var root = $('#fcStage'), lastSay = '';
  var BK = Art.BASKET, BW = 150;   // the basket in the strip is 150 wide; the foods sit at the locked picture's 6 fixed spots

  function now() { return Date.now(); }
  function persist() { F.save(P, ST); }
  function say(parts, kind) {
    if (!parts || !parts.length) return Promise.resolve();
    lastSay = parts.map(function (x) { return typeof x === 'object' ? x.text : x; }).join(' ');
    return A.Voice.say(parts, { kind: kind || 'tap', bubble: false });
  }
  function eqText(f) { return f.a + ' ' + (f.op === '+' ? '+' : '\u2212') + ' ' + f.b; }
  function eqCls(f) { var d = String(f.a).length + String(f.b).length + 1; return d >= 5 ? ' xlong' : d === 4 ? ' long' : ''; }
  function eqHtml(f, q) {
    return '<span class="n">' + f.a + '</span><span class="o">' + (f.op === '+' ? '+' : '\u2212') + '</span><span class="n">' + f.b + '</span>' + (q === undefined ? '' : '<span class="o">=</span><span class="n r">' + q + '</span>');
  }
  function img(src, cls, alt) { return '<img class="' + (cls || '') + '" src="' + src + '" alt="' + (alt || '') + '" draggable="false">'; }

  /* ---------- the basket strip (always on top of the play screens) ---------- */
  function spotBox(k, w) {   // where food number k (0..5) sits in a basket drawn w wide: left, top, size
    var sc = w / BK.w, s = BK.spots[k % BK.spots.length]; return { left: (s[0] - s[2] / 2) * sc, top: (s[1] - s[2] * 0.94) * sc, size: s[2] * sc };
  }
  function basketHtml(items, w) {
    w = w || BW; var h = Math.round(w * BK.h / BK.w);
    var out = '<div class="fc-basket" id="fcBasket" style="width:' + w + 'px;height:' + h + 'px" aria-label="Picnic basket: ' + items.length + ' of ' + CFG.BASKET_SIZE + ' things">' + img(Art.src('basketBack'), 'bk', '');
    items.forEach(function (id, i) { var b = spotBox(i, w), z = 2 + BK.draw.indexOf((i % 6) + 1); out += '<img class="it" data-slot="' + i + '" style="left:' + b.left.toFixed(1) + 'px;top:' + b.top.toFixed(1) + 'px;width:' + b.size.toFixed(1) + 'px;height:' + b.size.toFixed(1) + 'px;z-index:' + z + '" src="' + Art.food(id) + '" alt="' + A.esc(F.ITEM_BY[id].name) + '" draggable="false">'; });
    return out + img(Art.src('basketFront'), 'fr', '') + '</div>';
  }
  function stripHtml() {
    var bk = ST.basket, pips = '';
    for (var i = 0; i < CFG.STREAK_FOR_PICK; i++) pips += '<i class="pip' + (i < bk.streak || bk.pending ? ' on' : '') + '"></i>';
    return '<div class="fc-strip">' + basketHtml(bk.items) + '<div class="fc-info"><div class="fc-count" id="fcCount">' + bk.items.length + ' of ' + CFG.BASKET_SIZE + '</div>' +
      '<div class="fc-pips" id="fcPips" aria-label="Right in a row: ' + bk.streak + ' of ' + CFG.STREAK_FOR_PICK + '">' + pips + '</div></div></div>';
  }
  function updateStrip() { var s = $('.fc-strip', root); if (!s) return; var n = A.el(stripHtml()); s.replaceWith(n); }

  /* ---------- screens ---------- */
  var headerFriend = $('#fcHeaderFriend');
  headerFriend.src = Art.friend('pancake', 'thinking');
  function set(html, cls) {
    root.className = 'fc-stage ph-' + S.phase + (cls ? ' ' + cls : ''); root.innerHTML = html;
    headerFriend.hidden = S.phase !== 'card' && S.phase !== 'flipped';
  }
  function renderTitle() {
    S.phase = 'title';
    var c = F.counts(ST), know = c.byBox[3] + c.byBox[4];
    set(stripHtml() + '<div class="fc-title"><div class="fc-sign">Flash Cards</div><div class="fc-deck" aria-hidden="true"><i></i><i></i><i><b>8 + 5</b></i></div>' +
      '<p class="fc-sub">' + (know ? 'Facts you know: <b>' + know + '</b>' : 'Ten cards. Take your time.') + '</p>' +
      '<button type="button" class="fc-go" id="fcGo">Play</button></div>');
    UI.onTap($('#fcGo'), startRound);
    lastSay = 'Flash cards! Tap play.';
  }
  function startRound() {
    A.Audio.unlock && A.Audio.unlock();
    S.round = ST.rounds; S.day = F.dayNo(now());
    S.seq = F.deal(ST, { day: S.day }); S.idx = 0; S.seen = {}; S.tries = {}; S.right = 0; S.firstRight = 0; S.answered = 0; S.learned = [];
    S.resume = false;
    // a pick or a picnic that was left waiting last time comes first (an earned reward is never lost)
    if (ST.basket.done) { S.resume = true; return picnic(); }
    if (ST.basket.pending) { S.resume = true; set(stripHtml()); return openPick(); }
    nextCard();
  }
  function dotsHtml() {
    var h = '<div class="fc-dots" aria-label="Card ' + Math.min(S.idx + 1, S.seq.length) + ' of ' + S.seq.length + '">';
    for (var i = 0; i < S.seq.length; i++) h += '<i class="' + (i < S.idx ? 'done' : i === S.idx ? 'now' : '') + '"></i>';
    return h + '</div>';
  }
  function nextCard() {
    clearTimeout(S.autoT);
    if (S.idx >= S.seq.length) return finishRound();
    S.phase = 'card'; S.locked = false; S.pad = '';
    var e = S.seq[S.idx], card = F.makeCard(ST, e, {}); S.card = card; var f = card.fact;
    var body = '<div class="fc-main"><div class="fc-card-wrap"><div class="fc-card" id="fcCard"><div class="face front"><div class="eq' + eqCls(F.BY[f.id] || f) + '" id="fcEq">' + eqHtml(f, '?') + '</div></div><div class="face back" id="fcBack"></div></div></div>';
    if (card.mode === 'pad') {
      body += '<div class="fc-pad" id="fcPad" role="group" aria-label="Number pad">';
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (d) { body += '<button type="button" class="pk" data-d="' + d + '">' + d + '</button>'; });
      body += '<button type="button" class="pk wide" data-d="back" aria-label="Erase">Erase</button><button type="button" class="pk wide go" data-d="go" id="fcPadGo">Check</button></div>';
    } else {
      body += '<div class="fc-answers n' + card.ch.list.length + '" id="fcAns">' + card.ch.list.map(function (v, i) { return '<button type="button" class="fc-ans" data-i="' + i + '" aria-label="' + v + '"><span>' + v + '</span></button>'; }).join('') + '</div>';
    }
    body += '</div>' + dotsHtml();
    set(stripHtml() + body, card.mode === 'pad' ? 'padmode' : '');
    $('#fcCard').addEventListener('click', function () { if (S.phase === 'flipped' && !$('#fcBack .fc-next') && !ST.basket.pending && !ST.basket.done) next(); });
    if (card.mode === 'pad') A.$$('.pk', root).forEach(function (b) { UI.onTap(b, function () { padKey(b.dataset.d); }); });
    else A.$$('.fc-ans', root).forEach(function (b) { UI.onTap(b, function () { answer(card.ch.list[+b.dataset.i], b); }); });
    S.t0 = now();
    if (A.Audio && A.Audio.isUnlocked && A.Audio.isUnlocked()) say(card.say, 'tap');
    else lastSay = (card.say || []).map(function (x) { return typeof x === 'object' ? x.text : x; }).join(' ');
  }
  function padKey(d) {
    if (S.locked || S.phase !== 'card') return;
    if (d === 'back') S.pad = S.pad.slice(0, -1);
    else if (d === 'go') { if (S.pad) return answer(+S.pad, $('#fcPadGo')); return; }
    else if (S.pad.length < 2) S.pad += d;
    var f = S.card.fact; $('#fcEq').innerHTML = eqHtml(f, S.pad || '?'); A.Audio.sfx('tap');
  }

  /* ---------- answering ---------- */
  function answer(val, el) {
    if (S.locked || S.phase !== 'card') return;
    S.locked = true;
    var card = S.card, f = card.fact, ok = val === f.ans, ms = now() - S.t0, first = !S.seen[f.id];
    S.seen[f.id] = 1; S.answered++;
    var mv = F.record(ST, f, ok, ms, S.round, S.day, first && !card.repeat);
    if (ok) { S.right++; if (!S.tries[f.id]) S.firstRight++; if (mv.to >= 3 && mv.from < 3 && S.learned.indexOf(f.id) < 0) S.learned.push(f.id); }
    S.tries[f.id] = (S.tries[f.id] || 0) + 1;
    var pick = false;
    if (ok) pick = F.streakRight(ST); else F.streakMiss(ST);
    if (!ok && S.tries[f.id] < 3) { var at = Math.min(S.seq.length, S.idx + 3 + (S.tries[f.id] - 1)); S.seq.splice(at, 0, { id: f.id, kind: 'weak', repeat: true }); }
    persist(); updateStrip();
    // feedback
    if (el) el.classList.add(ok ? 'right' : 'miss');
    if (!ok && card.mode !== 'pad') { var ra = $('.fc-ans[data-i="' + card.ch.answerIdx + '"]', root); if (ra) ra.classList.add('show'); }
    A.$$('.fc-ans', root).forEach(function (b) { b.disabled = true; });
    A.$$('.pk', root).forEach(function (b) { b.disabled = true; });
    var back = $('#fcBack');
    if (ok) {
      back.innerHTML = '<div class="eq big">' + eqHtml(f, f.ans) + '</div>' + cheerSvg() + '<div class="yes">' + (['Yes!', 'You got it!', 'Nice!', 'That is right!'][S.answered % 4]) + '</div>';
      A.Voice.stop();   // a right answer is celebrated with a picture and a sound, not spoken; cut any question still playing
      A.Audio.sfx('pop'); UI.sparkle && UI.sparkle(window.innerWidth / 2, window.innerHeight * 0.35, 6);
    } else {
      var h = F.hint(f);
      back.innerHTML = '<div class="eq big">' + eqHtml(f, f.ans) + '</div><div class="look">Let\u2019s look</div><div class="hintvis">' + hintSvg(h) + '</div><p class="hint">' + A.esc(h.text) + '</p><button type="button" class="fc-next" id="fcNext">Next</button>';
      A.Audio.sfx('soft');
    }
    $('#fcCard').classList.add('flip'); if (ok) $('#fcCard').classList.add('quick'); S.phase = 'flipped';
    if (!ok) UI.onTap($('#fcNext'), next);
    var after = function () {
      if (ok) {
        // Right answers use the shorter rightMs, unless a test changed autoMs away from the old 1250 ms default.
        var wait = S.autoMs !== 1250 ? S.autoMs : S.rightMs;
        if (pick) S.autoT = setTimeout(openPick, Math.min(700, wait));
        else S.autoT = setTimeout(next, wait);
      }
    };
    if (!ok) say(F.sayAnswer(f), 'tap').then(function () { return say([{ text: F.hint(f).text }], 'tap'); });   // only a miss is spoken (the answer, then the hint)
    after();
  }
  /* a hand-drawn smiling star with sparkles: the quick "you got it" picture (replaces speaking on a right answer) */
  function cheerSvg() {
    var pts = [], i, r, a;
    for (i = 0; i < 10; i++) { r = i % 2 ? 21 : 43; a = -Math.PI / 2 + i * Math.PI / 5; pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (54 + r * Math.sin(a)).toFixed(1)); }
    var sp = function (x, y, k, d) { return '<path class="spk" style="animation-delay:' + d + 'ms" d="M' + x + ' ' + (y - k) + ' Q' + x + ' ' + y + ' ' + (x + k) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + k) + ' Q' + x + ' ' + y + ' ' + (x - k) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - k) + 'Z" fill="#ffd23c" stroke="#3b2d55" stroke-width="2" stroke-linejoin="round"/>'; };
    return '<svg class="cheer" viewBox="0 0 140 100" aria-hidden="true">' + sp(14, 26, 9, 60) + sp(128, 30, 8, 120) + sp(120, 82, 6, 180) + sp(22, 78, 6, 30) +
      '<g transform="translate(20 0)"><polygon class="cstar" points="' + pts.join(' ') + '" fill="#ffd23c" stroke="#3b2d55" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="40" cy="56" r="3.6" fill="#3b2d55"/><circle cx="60" cy="56" r="3.6" fill="#3b2d55"/><ellipse cx="33" cy="64" rx="5" ry="3.2" fill="#ff9fb5"/><ellipse cx="67" cy="64" rx="5" ry="3.2" fill="#ff9fb5"/>' +
      '<path d="M43 64 Q50 72 57 64" fill="none" stroke="#3b2d55" stroke-width="3" stroke-linecap="round"/></g></svg>';
  }
  function next() { clearTimeout(S.autoT); if (S.phase !== 'flipped') return; S.idx++; nextCard(); }

  /* ---------- hint pictures (code-drawn: ten-frames and a number line, no hands) ---------- */
  var INK = '#3b2d55', RED = '#e8665a', BUT = '#ffd23c', MINT = '#7fd3a0';
  function frame(x, y, fills) {   // the locked ten-frame with the locked red and yellow dots
    var T = Art.TEN, w = 122, sc = w / T.w, h = T.h * sc, out = '<image href="' + Art.src('tenFrame') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h.toFixed(1) + '"/>';
    for (var i = 0; i < 10; i++) { var c = fills[i]; if (!c) continue; var d = 96 * sc, cx = x + T.cells[i][0] * sc, cy = y + T.cells[i][1] * sc;
      out += '<image class="dot" style="animation-delay:' + (i * 70) + 'ms" href="' + Art.src(c === 1 ? 'dotRed' : 'dotYellow') + '" x="' + (cx - d / 2).toFixed(1) + '" y="' + (cy - d / 2).toFixed(1) + '" width="' + d.toFixed(1) + '" height="' + d.toFixed(1) + '"/>'; }
    return out;
  }
  function fillArr(parts) { var a = [], i; parts.forEach(function (p) { for (i = 0; i < p[0]; i++) a.push(p[1]); }); while (a.length < 10) a.push(null); return a.slice(0, 10); }
  function sign(x, y, t) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="30" font-weight="800" fill="' + INK + '">' + t + '</text>'; }
  function hintSvg(h) {
    var W = 330, H = 70, s = '<svg class="hv" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + A.esc(h.text) + '">';
    if (h.kind === 'make10') s += frame(8, 4, fillArr([[h.big, 1], [h.need, 2]])) + sign(166, 40, '+') + frame(200, 4, fillArr([[h.rest, 2]]));
    else if (h.kind === 'teen' || h.kind === 'tens2') s += frame(8, 4, fillArr([[10, 1]])) + sign(166, 40, '+') + frame(200, 4, fillArr([[h.ones, 1], [h.add, 2]]));
    else if (h.kind === 'double') s += frame(8, 4, fillArr([[h.a, 1]])) + sign(166, 40, '+') + frame(200, 4, fillArr([[h.a, 2]]));
    else {
      var x0 = 24, x1 = W - 24, lo = h.start, hi = h.end, sc = function (v) { return x0 + (v - lo) / Math.max(1, hi - lo) * (x1 - x0); }, y = 48, cur = lo;
      s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
      var stops = [lo]; h.hops.forEach(function (k) { cur += k; stops.push(cur); });
      stops.forEach(function (v, i) { s += '<circle cx="' + sc(v) + '" cy="' + y + '" r="6.5" fill="' + (i === 0 ? RED : i === stops.length - 1 ? MINT : BUT) + '" stroke="' + INK + '" stroke-width="2.4"/><text x="' + sc(v) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + INK + '">' + v + '</text>'; });
      for (var i = 0; i < h.hops.length; i++) { var xa = sc(stops[i]), xb = sc(stops[i + 1]), mx = (xa + xb) / 2; s += '<path class="hop" style="animation-delay:' + (i * 250) + 'ms" d="M' + xa + ' ' + (y - 8) + ' Q' + mx + ' ' + (y - 40) + ' ' + xb + ' ' + (y - 8) + '" fill="none" stroke="' + RED + '" stroke-width="3.5" stroke-linecap="round"/><text x="' + mx + '" y="' + (y - 30) + '" text-anchor="middle" font-size="16" font-weight="800" fill="' + RED + '">' + (h.hops[i] >= 0 ? '+' + h.hops[i] : h.hops[i]) + '</text>'; }
    }
    return s + '</svg>';
  }

  /* ---------- picking an item for the basket ---------- */
  function openPick() {
    clearTimeout(S.autoT);
    S.phase = 'pick';
    var offer = ST.basket.pending; if (!offer) return afterReward();
    var T = Art.TRAY, ov = A.el('<div class="fc-pick" id="fcPick" role="dialog" aria-label="Pick something for your picnic"><div class="sign">Pick something for your picnic!</div><div class="tray" style="aspect-ratio:' + T.w + '/' + T.h + '">' + img(Art.src('tray'), 'tbg', '') +
      offer.map(function (id, i) { var it = F.ITEM_BY[id], c = T.slots[i]; return '<button type="button" class="po" data-id="' + id + '" style="left:' + ((c[0] - T.d / 2) / T.w * 100).toFixed(2) + '%;top:' + ((c[1] - T.d / 2) / T.h * 100).toFixed(2) + '%;width:' + (T.d / T.w * 100).toFixed(2) + '%;height:' + (T.d / T.h * 100).toFixed(2) + '%">' + img(Art.food(id), '', '') + '<span>' + A.esc(it.name) + '</span></button>'; }).join('') + '</div></div>');
    root.appendChild(ov);
    A.Audio.sfx('sparkle'); say([{ text: 'Pick something for your picnic!' }], 'tap');
    A.$$('.po', ov).forEach(function (b) { UI.onTap(b, function () { choose(b); }); });
  }
  function choose(b) {
    if (S.phase !== 'pick') return; S.phase = 'picking';
    var id = b.dataset.id, ov = $('#fcPick'), r = F.pickItem(ST, id);
    if (!r.ok) { S.phase = 'pick'; return; }
    persist();
    // fly the picture to its spot in the basket
    var pic = b.querySelector('img'), pr = pic.getBoundingClientRect(), bs = $('#fcBasket'), br = bs.getBoundingClientRect();
    var fly = pic.cloneNode(); fly.className = 'fc-fly'; var sc = stageScale();
    var rr = root.getBoundingClientRect();
    fly.style.left = ((pr.left - rr.left) / sc) + 'px'; fly.style.top = ((pr.top - rr.top) / sc) + 'px'; fly.style.width = (pr.width / sc) + 'px'; fly.style.height = (pr.height / sc) + 'px';
    root.appendChild(fly); ov.classList.add('out'); A.Audio.sfx('pop');
    var sb = spotBox(r.count - 1, br.width / sc), tx = ((br.left - rr.left) / sc) + sb.left, ty = ((br.top - rr.top) / sc) + sb.top;
    requestAnimationFrame(function () { requestAnimationFrame(function () { fly.style.left = tx + 'px'; fly.style.top = ty + 'px'; fly.style.width = sb.size + 'px'; fly.style.height = sb.size + 'px'; }); });
    setTimeout(function () {
      fly.remove(); if (ov) ov.remove(); updateStrip();
      var last = $('.fc-basket .it[data-slot="' + (r.count - 1) + '"]', root); if (last) last.classList.add('pop');
      if (r.full) setTimeout(picnic, 650); else setTimeout(afterReward, 650);
    }, 750);
  }
  function afterReward() { if (S.resume) { S.resume = false; nextCard(); } else { S.phase = 'flipped'; next(); } }
  function stageScale() { var s = parseFloat(document.documentElement.style.getPropertyValue('--stage-scale')); return s > 0.05 ? s : 1; }

  /* ---------- the picnic ---------- */
  function friendIds() {
    var starters = ['strawberry', 'carrot', 'corn', 'blueberry'], have = Object.keys((P.unlocks && P.unlocks.blobs) || {}), out = starters.slice();
    have.forEach(function (id) { if (out.indexOf(id) < 0 && out.length < 8 && A.Blobs && A.Blobs.byId && A.Blobs.byId[id]) out.push(id); });
    return out;
  }
  function picnic() {
    S.phase = 'picnic';
    var items = ST.basket.items.slice(), fr = friendIds().slice(0, 4), scene = Art.src(ST.picnics % 2 ? 'sceneB' : 'sceneA'), stk = false;
    try { var got = (A.Rewards && A.Rewards.check) ? A.Rewards.check(P) : []; stk = (got || []).some(function (x) { return x.kind === 'sticker' && /^picnic_/.test(x.id); }); A.Store.save(); } catch (e) {}
    var h = '<div class="fc-picnic"><img class="scene" src="' + scene + '" alt="" draggable="false"><div class="pfriends">' + fr.map(function (id, i) { return '<img class="pfr" style="--i:' + i + '" src="' + Art.friend(id, 'cheering') + '" alt="" draggable="false">'; }).join('') + '</div>' +
      '<div class="pfood">' + items.map(function (id, i) { return '<img class="pf" style="--i:' + i + '" src="' + Art.food(id) + '" alt="' + A.esc(F.ITEM_BY[id].name) + '" draggable="false">'; }).join('') + '</div>' +
      '<img class="pbasket" src="' + Art.src('basketEmpty') + '" alt="Picnic basket" draggable="false">' +
      (stk ? '<div class="pstk">' + img(Art.src('sticker'), '', 'Picnic sticker') + '<span>New sticker!</span></div>' : '') +
      '<div class="ptext"><b>Picnic time!</b><span>Your basket is full and your friends are here.</span></div><button type="button" class="fc-go" id="fcNew">New basket</button></div>';
    set(h);
    A.$$('.pfr', root).forEach(function (im) { im.addEventListener('error', function () { im.style.display = 'none'; }); });
    UI.onTap($('#fcNew'), function () { F.newBasket(ST); persist(); afterReward(); });
    A.Audio.sfx('yay'); if (A.Kit && A.Kit.celebrate) A.Kit.celebrate({ count: 30, sfx: false });
    say([{ text: 'Picnic time! Your basket is full and your friends are here.' }], 'tap');
  }

  /* ---------- the end of a round ---------- */
  function finishRound() {
    S.phase = 'wrap'; ST.rounds++; ST.lastDay = S.day;
    var c = F.counts(ST), know = c.byBox[3] + c.byBox[4], learning = c.byBox[1] + c.byBox[2];
    if (S.firstRight >= 6 && A.Store && A.Store.earnStars && !P.guest) { A.Store.earnStars(P, 1, 'flash'); ST.stars++; }
    persist();
    try { if (A.Rewards && A.Rewards.check) A.Rewards.check(P); A.Store.save(); } catch (e) {}
    var learned = S.learned.slice(0, 3).map(function (id) { return eqText(F.BY[id]) + ' = ' + F.BY[id].ans; });
    set(stripHtml() + '<div class="fc-wrap"><h2>Nice work!</h2><div class="stacks"><div class="stk know">' + img(Art.badge(4), 'bdg', '') + '<b>' + know + '</b><span>facts you know</span></div>' +
      '<div class="stk grow">' + img(Art.badge(2), 'bdg', '') + '<b>' + learning + '</b><span>still growing</span></div></div>' +
      (learned.length ? '<p class="lrn">New today: ' + learned.map(A.esc).join(' \u00b7 ') + '</p>' : '') +
      '<div class="btns"><button type="button" class="fc-go" id="fcAgain">Play again</button><button type="button" class="fc-go alt" id="fcDone">Home</button></div></div>');
    UI.onTap($('#fcAgain'), startRound); UI.onTap($('#fcDone'), home);
    A.Audio.sfx('win'); say([{ text: 'Nice work! You know ' + know + ' facts.' }], 'tap');
  }

  function home() { A.Voice.stop(); clearTimeout(S.autoT); persist(); if (!window.__noNav) location.href = A.ROOT + 'index.html?from=game#games'; }
  $('#fcHome').onclick = home;
  $('#fcSpeak').onclick = function () { if (A.Audio && A.Audio.unlock) A.Audio.unlock(); if (S.card && (S.phase === 'card')) say(S.card.say, 'tap'); else if (lastSay) say([{ text: lastSay }], 'tap'); };
  if (A.Music && A.Music.play) A.Music.play('cozy');
  if (UI.gear) UI.gear({ tab: 'flash', onClose: function () { ST = F.load(P); if (A.Music && A.Music.apply) A.Music.apply(); if (S.phase === 'title') renderTitle(); } });
  document.addEventListener('keydown', function (e) {
    if (UI.cardOpen || (A.Parent && A.Parent.isOpen()) || $('#gate')) return;
    var k = e.key;
    if (S.phase === 'title' && (k === 'Enter' || k === ' ')) { e.preventDefault(); startRound(); }
    else if (S.phase === 'card' && S.card) {
      if (S.card.mode === 'pad') { if (/^[0-9]$/.test(k)) padKey(k); else if (k === 'Backspace') padKey('back'); else if (k === 'Enter') padKey('go'); }
      else if (/^[1-4]$/.test(k)) { var i = +k - 1, b = $('.fc-ans[data-i="' + i + '"]', root); if (b) answer(S.card.ch.list[i], b); }
      if (k === 'r' || k === 'R') say(S.card.say, 'tap');
    } else if (S.phase === 'flipped' && (k === 'Enter' || k === ' ')) { e.preventDefault(); next(); }
  });
  window.addEventListener('resize', function () { /* layout is pure CSS on the fixed stage */ });

  window.__fc = {
    ST: function () { return ST; }, S: S, F: F, startRound: startRound, next: next, openPick: openPick, picnic: picnic, finishRound: finishRound,
    renderTitle: renderTitle, state: function () { return { phase: S.phase, idx: S.idx, len: S.seq.length, mode: S.card && S.card.mode, fact: S.card && S.card.fact.id, answer: S.card && S.card.fact.ans }; },
    answerRight: function () { var c = S.card; if (c.mode === 'pad') { S.pad = String(c.fact.ans); answer(c.fact.ans, $('#fcPadGo')); } else answer(c.fact.ans, $('.fc-ans[data-i="' + c.ch.answerIdx + '"]', root)); },
    answerWrong: function () { var c = S.card, v = c.fact.ans + 1; if (c.mode === 'pad') { answer(v, $('#fcPadGo')); } else { var i = (c.ch.answerIdx + 1) % c.ch.list.length; answer(c.ch.list[i], $('.fc-ans[data-i="' + i + '"]', root)); } },
    choosePick: function (i) { var b = A.$$('.po', root)[i || 0]; if (b) choose(b); },
    show: function (id) { S.seq = [{ id: id, kind: 'weak' }]; S.idx = 0; S.seen = {}; nextCard(); },
    reload: function () { ST = F.load(P); }
  };
  startRound();
})(window.Arcade);
