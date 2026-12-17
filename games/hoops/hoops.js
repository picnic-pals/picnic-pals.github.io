/* Picnic Pals - Spelling Basketball (hoops, 12/11). Portrait only. The locked design (Avatar, 12/11) is drawn here from the viewport size,
   the same way as the static mock (_incoming/spelling-basketball/locked/src/final.js): spelling card, shot, make, near miss, miss,
   bonus shot, golden swish and the sticker screen. Rules: hoops-core.js (A.Hoops).
   Spelling: tap a tile (it goes to the outlined box), or tap a box and then a tile, or drag a tile onto a box. Tap a filled box to
   take its letter back. Every way works in any order (site-wide tap-or-drag rule).
   Shot: two taps, anywhere on the screen or on the big ball. Tap 1 stops the ball on the distance bar, tap 2 on the aim bar. */
(function (A) {
  'use strict';
  var UI = A.UI, V = A.Voice, K = A.Hoops;
  UI.boot();
  var P = A.Store.active();
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }
  var qs = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var q = kv.split('='); if (q[0]) qs[decodeURIComponent(q[0])] = decodeURIComponent(q[1] || ''); });
  const meadow=qs.from==='meadow';
  const stop=meadow && A.Story2.LEVELS[0][1];
  if(meadow && (A.Story2.simple(P) || !A.Story2.playable(P,stop))){
    location.replace('../munch/index.html?mode=story&to=0');
    return;
  }
  var FAST = qs.fast === '1';
  var ART = A.ROOT + 'art/hoops/', ICONS = A.ROOT, BAN = ART + 'banana/';
  var app = document.getElementById('sb'), NS = 'http://www.w3.org/2000/svg';
  if (A.Orient && A.Orient.want) A.Orient.want(meadow?'any':'upright');
  var G = { R: null, W: null, view: '', shotS: 'aim', step: 'v', sp: null, lock: {}, letters: [], box: [], used: [], sel: 0, busy: false, gold: false,
    raf: 0, t0: 0, tLock: 0, start: [0, 0], tst: Date.now(), geo: null, endInfo: null, flying: false };
  var FORCE = { shot: null, roll: null };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, FAST ? Math.min(ms, 60) : ms); }); }
  function say(parts, kind) { try { return V.say(parts, { kind: kind || 'prompt', bubble: false }); } catch (e) { return Promise.resolve(); } }
  function sfx(n) { try { A.Audio.sfx(n); } catch (e) {} }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- the portrait frame (a sideways window keeps portrait proportions, centred) ---------- */
  var W = 412, H = 915, ph = true;
  function frame() {
    var vw = Math.max(1, window.innerWidth || 412), vh = Math.max(1, window.innerHeight || 915);
    H = vh; W = Math.min(vw, Math.round(vh * 0.8)); ph = W < 600;
    app.style.left = Math.round((vw - W) / 2) + 'px'; app.style.width = W + 'px'; app.style.height = H + 'px';
  }
  function v(a, b) { return ph ? a * W / 412 : (b == null ? a : b) * W / 768; }
  function E(k, cls, x, y, w, h, html, par, tag) {
    var d = document.createElement(tag || 'div'); d.className = cls; if (k) d.setAttribute('data-k', k);
    d.style.left = x + 'px'; d.style.top = y + 'px'; if (w != null) d.style.width = w + 'px'; if (h != null) d.style.height = h + 'px';
    if (html) d.innerHTML = html; if (tag === 'button') d.type = 'button'; (par || app).appendChild(d); return d;
  }
  function I(k, src, cls, x, y, w, h) {
    var d = document.createElement('img'); d.src = src; d.alt = ''; d.draggable = false; d.className = 'abs ' + (cls || ''); if (k) d.setAttribute('data-k', k);
    d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = w + 'px'; if (h != null) d.style.height = h + 'px'; app.appendChild(d); return d;
  }
  function svg(inner) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'sb-over'); s.setAttribute('width', W); s.setAttribute('height', H); s.innerHTML = inner; app.appendChild(s); return s; }
  function dash(d, w, da) { return '<path d="' + d + '" fill="none" stroke="#3b2d55" stroke-opacity=".55" stroke-width="' + (w + 4) + '" stroke-linecap="round" stroke-dasharray="' + da + '"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + da + '"/>'; }
  var SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5v5h4l5 4.5V5L7 9.5z" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.3 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var CHK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var XX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>';
  var ARW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h11M12 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function spark(x, y, r, c) { return E('fx', 'sb-spark', x - r, y - r, 2 * r, 2 * r, '<svg viewBox="-10 -10 20 20" width="100%" height="100%" aria-hidden="true"><path d="M0-10Q0 0 10 0Q0 0 0 10Q0 0-10 0Q0 0 0-10Z" fill="' + (c || '#fff') + '" stroke="#3b2d55" stroke-width=".8"/></svg>'); }

  /* ---------- shared: background + top bar ---------- */
  var IW = 768, IH = 1024;
  function base(o) {
    app.innerHTML = '';
    var s = Math.max(W / IW, H / IH), bw = IW * s, bh = IH * s, ox = (W - bw) / 2, oy = (H - bh) / 2;
    I('bg', ART + 'court_port.webp', 'sb-bg', ox, oy, bw, bh);
    if (o.gold) E('fx', 'sb-tint', 0, 0, W, H);
    if (o.soft) E('fx', 'sb-soft', 0, 0, W, H);
    var hb = Math.max(60, v(60, 84)), top = v(10, 18), mx = v(10, 24);
    var home = E('home', 'sb-rbtn sb-home', mx, top, hb, hb, '<img src="' + A.ROOT + 'art/ui/home-128.webp" alt="" draggable="false">', null, 'button');
    UI.bindHome(home, goHome); if(meadow) home.setAttribute('aria-label','Back to Berry Meadow');
    var R = G.R, five = !!(R && R.bonusOn);
    var slot = v(44, 62), gap = v(6, 10), nS = five ? 5 : 4, pad = v(20, 36), sh = slot + v(12, 16);
    var shotsW = nS * (slot + gap) + pad, shx = W - mx - shotsW, shy = top + (hb - sh) / 2;
    var sp = E('shots', 'sb-pill', shx, shy, shotsW, sh);
    sp.setAttribute('aria-label', 'Shots'); sp.setAttribute('role', 'img');
    slotStates(o).forEach(function (c) {
      var st = document.createElement('div'); st.className = 'sb-slot ' + c; st.style.width = st.style.height = slot + 'px'; st.style.margin = '0 ' + gap / 2 + 'px';
      st.innerHTML = '<img src="' + ART + (c.indexOf('star') >= 0 ? 'ball_gold_plain.webp' : 'ball.webp') + '" alt="" draggable="false">'; sp.appendChild(st);
    });
    var contentTop, pd = v(14, 20), pg = v(8, 9), pw = 8 * pd + 7 * pg + v(28, 30), ph2 = pd + v(14, 30);
    if (!o.noPips) {
      var px0, py0;
      if (ph) { px0 = (W - pw) / 2; py0 = top + hb + v(8, 0); } else { px0 = (mx + hb + shx) / 2 - pw / 2; py0 = top + (hb - ph2) / 2; }
      if (o.challenge) {
        var cp = E('pips', 'sb-banner gold', 0, 0, null, ph ? Math.max(ph2, v(40)) : v(0, 56), 'Challenge word!');
        cp.style.fontSize = v(24, 32) + 'px'; var cw = cp.offsetWidth, chh = cp.offsetHeight;
        cp.style.left = (ph ? W / 2 - cw / 2 : (mx + hb + shx) / 2 - cw / 2) + 'px'; cp.style.top = (ph ? py0 : top + (hb - chh) / 2) + 'px';
        contentTop = ph ? py0 + chh + v(10) : top + hb + 22;
      } else {
        var pp = E('pips', 'sb-pill', px0, py0, pw, ph2); pp.setAttribute('aria-label', 'Words'); pp.setAttribute('role', 'img');
        for (var i = 0; i < 8; i++) { var p = document.createElement('div'); p.className = 'sb-pip ' + pipState(i); p.style.width = p.style.height = pd + 'px'; p.style.margin = '0 ' + pg / 2 + 'px'; pp.appendChild(p); }
        contentTop = ph ? py0 + ph2 + v(10) : top + hb + 22;
      }
    } else contentTop = top + hb + v(10, 22);
    return { contentTop: contentTop, top: top, hb: hb, mx: mx, shx: shx, backY: oy + bh * (635 / 1024) };
  }
  function pipState(i) { var R = G.R, s = R && R.slots[i]; if (s) return s.ok ? 'done' : 'miss'; return R && i === R.idx ? 'now' : ''; }
  // ball slots: made = full, missed = miss (faded), half = one of the two words, the shot being taken = full (+ pop when it lands)
  function slotStates(o) {
    var R = G.R, out = [], k;
    for (k = 0; k < 4; k++) {
      var c = 'empty';
      if (R) {
        if (k < R.shots.length) c = R.shots[k] ? 'full' : 'miss';
        else if (k === R.shots.length && o.pending && !o.gold) c = 'full';
        else if (k === R.shots.length && R.correct % 2 === 1 && R.shots.length < 4) c = 'half';
        if (o.popIdx === k) c += ' pop';
      }
      out.push(c);
    }
    if (R && R.bonusOn) { var g = 'star'; if (R.bonusShot === true) g += ' pop'; else if (R.bonusShot === false) g += ' miss'; else if (o.gold && o.pending) g += ' pop'; else g += ' empty'; out.push(g); }
    return out;
  }

  /* ================= SPELLING ================= */
  function renderSpell() {
    G.view = 'spell';
    var W0 = G.W, word = W0.w, n = word.length;
    var B = base({ soft: true, gold: !!W0.bonus, challenge: !!W0.bonus }), cy = B.contentTop;
    var cm = v(8, 28), cx0 = cm, cw = W - 2 * cm, ch = H - cy - cm;
    E('card', 'sb-card', cx0, cy, cw, ch);
    var inner = cw - 2 * v(14, 34), tg = v(10, 22), ts = Math.max(60, Math.floor((inner - 3 * tg) / 4)), bs = Math.min(v(72, 118), ts), bg2 = v(10, 18);
    if (n * bs + (n - 1) * bg2 > inner) bs = Math.max(60, Math.floor((inner - (n - 1) * bg2) / n));
    if (n * bs + (n - 1) * bg2 > inner) bg2 = Math.max(4, (inner - n * bs) / (n - 1));
    // every word keeps its letter boxes on ONE row (splitting a word across rows teaches spelling wrong):
    // if the row still does not fit, use the card's side padding and then shrink the boxes, gaps and letters together
    var avail = inner;
    if (n * bs + (n - 1) * bg2 > avail) avail = cw - 2 * v(4, 8);
    if (n * bs + (n - 1) * bg2 > avail) { bg2 = Math.max(2, Math.min(bg2, v(4, 6))); bs = Math.max(24, Math.floor((avail - (n - 1) * bg2) / n)); }
    var picS = ph ? Math.min(cw * 0.62, v(250)) : Math.min(320 * W / 768, 330);
    var spk = Math.max(60, v(76, 104)), fr = v(180, 232);
    // tiles1211: more tiles on harder stages; more than 8 tiles use a third row. Then tiles shrink (never below 44px) so the rows fit.
    var nT = G.letters.length, cols = 4, tRows = Math.max(2, Math.ceil(nT / cols));
    var trayH = tRows * ts + (tRows - 1) * tg;
    function freeFor(ps) { return ch - (ps + (ph ? spk + v(10) : 0)) - bs - trayH; }
    var minGap = v(10, 16); if (freeFor(picS) / 4 < minGap) picS = Math.max(v(96, 140), picS - (minGap * 4 - freeFor(picS)));
    if (tRows > 2) {
      // vertical room for the tile rows once the picture is at its smallest and the gaps are small
      var picMin = v(96, 140), room = ch - (picMin + (ph ? spk + v(10) : 0)) - bs - 4 * 4 - v(6, 10);
      var tsFit = Math.floor((room - (tRows - 1) * tg) / tRows);
      if (tsFit < ts) { ts = Math.max(44, tsFit); tg = Math.min(tg, Math.max(6, Math.round(ts * 0.14))); trayH = tRows * ts + (tRows - 1) * tg; }
    }
    var blocks = [picS + (ph ? spk + v(10) : 0), bs, trayH], free = freeFor(picS), gp = Math.max(4, free / 4);
    var py = cy + gp, cxm = W / 2, spkX, spkY, frX, frY;
    var pic = I('pic', ICONS + W0.o.pic, 'sb-pic', cxm - picS / 2, py, picS, picS); pic.style.pointerEvents = 'auto';
    pic.setAttribute('alt', 'Picture of the word'); UI.onTap(pic, sayWord);
    if (ph) { var ry = py + picS + v(10); frX = cx0 + v(8, 12) - fr * 0.1328; frY = ry + spk / 2 - fr / 2; spkX = cxm + v(4) - spk / 2 + fr / 2; spkY = ry; }
    else { spkX = cxm + picS / 2 + v(30, 36); spkY = py + picS / 2 - spk / 2; frX = cx0 + v(8, 16) - fr * 0.1328; frY = py + picS / 2 - fr / 2; }
    var fi = I('friend', BAN + 'front_512.webp', 'sb-friend', frX, frY, fr, fr);
    var sk = E('speaker', 'sb-speak', spkX, spkY, spk, spk, SPK, null, 'button'); sk.setAttribute('aria-label', 'Hear the word again'); UI.onTap(sk, sayWord);
    var by = py + blocks[0] + gp, x0 = cxm - (n * bs + (n - 1) * bg2) / 2;
    G.boxEls = []; G.tileEls = []; G.bs = bs; G.ts = ts;
    for (var i = 0; i < n; i++) {
      var b = E('box', 'sb-box', x0 + i * (bs + bg2), by, bs, bs, '', null, 'button'); b.style.fontSize = bs * 0.68 + 'px'; b.setAttribute('data-i', i);
      (function (bi) { UI.onTap(b, function () { tapBox(bi); }); })(i); G.boxEls.push(b);
    }
    // phones: the friend sits on the boxes' top edge; when smaller boxes (long words) move that edge up, lift the friend with it
    if (ph && fi) { var fr0 = fi.getBoundingClientRect(), lift = Math.max(0, fr0.top + fr0.height * (480 / 512) - G.boxEls[0].getBoundingClientRect().top);   /* the drawing ends at 480/512 of its image */ if (lift > 0) fi.style.top = (parseFloat(fi.style.top) - lift) + 'px'; }
    var ty = by + bs + gp, tx0 = cxm - (cols * ts + (cols - 1) * tg) / 2;
    if (tRows > 2) { var left = cy + ch - v(6, 12) - trayH; if (ty > left) ty = Math.max(by + bs + 4, left); }
    G.letters.forEach(function (l, ti) {
      var rowN = Math.min(cols, nT - Math.floor(ti / cols) * cols), rx0 = cxm - (rowN * ts + (rowN - 1) * tg) / 2;
      var x = rx0 + (ti % cols) * (ts + tg), y = ty + Math.floor(ti / cols) * (ts + tg);
      E('', 'sb-sock', x, y, ts, ts);
      var t = E('tile', 'sb-tile', x, y, ts, ts, l, null, 'button'); t.style.fontSize = ts * 0.62 + 'px'; t.setAttribute('data-ti', ti); t.setAttribute('aria-label', 'Letter ' + l);
      bindTile(t, ti); G.tileEls.push(t);
    });
    if (fi) fi.setAttribute('data-pose', 'front');
    updateSpell();
  }
  function updateSpell() {
    if (G.view !== 'spell' || !G.boxEls) return;
    var hintL = null, W0 = G.W;
    if (W0.hint && !G.busy) { var si = G.sel >= 0 && G.box[G.sel] == null ? G.sel : G.box.indexOf(null); if (si >= 0) hintL = W0.w[si]; }
    var hinted = false;
    G.boxEls.forEach(function (b, i) {
      var ti = G.box[i], has = ti != null;
      b.textContent = has ? G.letters[ti] : '';
      b.classList.toggle('fill', has); b.classList.toggle('next', i === G.sel && !G.busy);
      b.setAttribute('aria-label', has ? 'Box ' + (i + 1) + ': ' + G.letters[ti] + '. Tap to take it back.' : 'Box ' + (i + 1) + ', empty');
    });
    G.tileEls.forEach(function (t, ti) {
      t.classList.toggle('gone', !!G.used[ti]);
      var h = !hinted && hintL && !G.used[ti] && G.letters[ti] === hintL; if (h) hinted = true;
      t.classList.toggle('hint', !!h);
    });
  }
  function firstEmpty() { return G.box.indexOf(null); }
  function nextEmptyAfter(bi) { var n = G.box.length; for (var k = 1; k <= n; k++) { var j = (bi + k) % n; if (G.box[j] == null) return j; } return -1; }
  function canEdit() { return G.view === 'spell' && !G.busy; }
  function placeTile(ti, bi, how) {
    if (!canEdit() || G.used[ti]) return false;
    if (bi == null) bi = G.sel >= 0 && G.box[G.sel] == null ? G.sel : firstEmpty();
    if (bi < 0) return false;
    if (G.box[bi] != null) { G.used[G.box[bi]] = false; G.box[bi] = null; }
    G.box[bi] = ti; G.used[ti] = true; G.sel = nextEmptyAfter(bi);
    G.log.push({ ev: 'place', ti: ti, bi: bi, how: how || 'tap' });
    sfx('pop');
    if (how !== 'drag') flyTile(ti, bi);
    if (G.W.hint) say([K.letterPart(G.letters[ti])], 'tap');
    if (firstEmpty() < 0) { G.busy = true; updateSpell(); wait(380).then(checkWord); return true; }
    updateSpell(); return true;
  }
  function tapBox(bi) {
    if (!canEdit()) return;
    if (G.box[bi] != null) { var ti = G.box[bi]; G.box[bi] = null; G.used[ti] = false; G.sel = bi; sfx('tap'); G.log.push({ ev: 'return', ti: ti, bi: bi }); }
    else { G.sel = bi; sfx('tap'); G.log.push({ ev: 'select', bi: bi }); }
    updateSpell();
  }
  function flyTile(ti, bi) {
    var t = G.tileEls[ti], b = G.boxEls[bi]; if (!t || !b || !t.animate) return;
    var f = E('', 'sb-tile fly', t.offsetLeft, t.offsetTop, G.ts, G.ts, G.letters[ti]); f.style.fontSize = G.ts * 0.62 + 'px';
    var dx = b.offsetLeft - t.offsetLeft + (G.bs - G.ts) / 2, dy = b.offsetTop - t.offsetTop + (G.bs - G.ts) / 2, sc = G.bs / G.ts;
    var an = f.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 0.4 }], { duration: FAST ? 40 : 200, easing: 'ease-out' });
    an.onfinish = function () { f.remove(); }; setTimeout(function () { if (f.parentNode) f.remove(); }, 400);
  }
  /* tile: a tap places it; a drag (more than 10px) carries it to a box */
  var drag = null;
  function bindTile(t, ti) {
    t.addEventListener('pointerdown', function (e) {
      if (!canEdit() || G.used[ti] || (e.button != null && e.button !== 0) || drag) return;
      e.preventDefault(); drag = { ti: ti, id: e.pointerId, x0: e.clientX, y0: e.clientY, el: t, moved: false, ghost: null, over: -1 };
      try { t.setPointerCapture(e.pointerId); } catch (er) {}
    });
    t.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId || drag.ti !== ti) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 10) {
        drag.moved = true; var g = E('drag', 'sb-tile drag', t.offsetLeft, t.offsetTop, G.ts, G.ts, G.letters[ti]); g.style.fontSize = G.ts * 0.62 + 'px'; drag.ghost = g; t.classList.add('gone');
      }
      if (drag.moved) {
        var r = app.getBoundingClientRect(); drag.ghost.style.left = (e.clientX - r.left - G.ts / 2) + 'px'; drag.ghost.style.top = (e.clientY - r.top - G.ts / 2) + 'px';
        var bi = boxAt(e.clientX, e.clientY); if (bi !== drag.over) { G.boxEls.forEach(function (b, i) { b.classList.toggle('over', i === bi); }); drag.over = bi; }
      }
    });
    function end(e, cancel) {
      if (!drag || drag.id !== e.pointerId || drag.ti !== ti) return;
      var d = drag; drag = null;
      try { t.releasePointerCapture(e.pointerId); } catch (er) {}
      if (d.ghost) d.ghost.remove();
      G.boxEls.forEach(function (b) { b.classList.remove('over'); });
      if (cancel) { updateSpell(); return; }
      if (d.moved) { var bi = boxAt(e.clientX, e.clientY); if (bi >= 0) placeTile(ti, bi, 'drag'); else { t.classList.remove('gone'); updateSpell(); } }
      else placeTile(ti, null, 'tap');
    }
    t.addEventListener('pointerup', function (e) { end(e, false); });
    t.addEventListener('pointercancel', function (e) { end(e, true); });
    t.addEventListener('click', function (e) { if (e.detail === 0) placeTile(ti, null, 'key'); });   // keyboard Enter / Space
  }
  function boxAt(x, y) {
    var best = -1, bd = 1e9, pad = 14;
    (G.boxEls || []).forEach(function (b, i) {
      var r = b.getBoundingClientRect();
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) { var d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = i; } }
    });
    return best;
  }
  function sayWord() { if (!G.W) return; var sk = app.querySelector('.sb-speak'); if (sk) { sk.classList.remove('talk'); void sk.offsetWidth; sk.classList.add('talk'); }
    var parts = [K.wordPart(G.W.w)]; if (G.W.hint && G.view === 'spell') { var si = G.sel >= 0 && G.box[G.sel] == null ? G.sel : firstEmpty(); if (si >= 0) parts.push(K.letterPart(G.W.w[si])); }
    G.log.push({ ev: 'say', w: G.W.w, n: parts.length }); return say(parts, 'listen'); }
  function cardBanner(text, gold) {
    var bx = G.boxEls[0], h = v(56, 76), bn = E('note', 'sb-banner in sb-note' + (gold ? ' gold' : ''), 0, 0, null, h, A.esc(text));
    bn.style.fontSize = v(26, 40) + 'px'; bn.style.maxWidth = (W - 2 * v(12, 30)) + 'px'; bn.style.whiteSpace = 'normal'; bn.style.textAlign = 'center';
    bn.style.left = (W / 2 - bn.offsetWidth / 2) + 'px'; bn.style.top = ((bx ? bx.offsetTop : H / 2) - h - v(10, 16)) + 'px'; return bn;
  }
  function checkWord() {
    var W0 = G.W, R = G.R, got = G.box.map(function (ti) { return G.letters[ti]; }).join(''), ok = got === W0.w;
    A.PracticeEvidence?.record(P,'hoops','spelling',W0.w,ok,{
      level:W0.stage || W0.o.stage, retry:W0.hint, help:W0.hint
    });
    G.log.push({ ev: 'check', w: W0.w, got: got, ok: ok });
    if (ok) {
      G.boxEls.forEach(function (b, i) { b.classList.remove('next'); setTimeout(function () { b.classList.add('good'); }, i * 70); });
      sfx('yay'); var fi = app.querySelector('[data-k=friend]'); if (fi) { fi.src = BAN + 'happy_512.webp'; fi.setAttribute('data-pose', 'happy'); fi.classList.add('hop'); }
      say([pickOne(['fb_great_job', 'fb_you_got_it', 'fb_super', 'fb_hooray'])], 'chatter');
      var res = K.wordDone(P, R, W0, true); A.Store.save();
      return wait(1100).then(function () {
        if (W0.bonus) return startShot(true);
        if (res.shot) return startShot(false);
        return nextWord();
      });
    }
    // a miss: never a penalty
    G.boxEls.forEach(function (b, i) { b.classList.remove('next'); if (G.letters[G.box[i]] !== W0.w[i]) b.classList.add('bad'); });
    sfx('soft');
    var later = !W0.hint && !W0.bonus && R.idx < K.SLOTS - 1, res2 = K.wordDone(P, R, W0, false); A.Store.save();
    if (later) { cardBanner("Let's try that one later"); say([{ text: "Let's try that one later." }], 'prompt'); return wait(1900).then(nextWord); }
    // the retry (with the hint) or the challenge word: show how it is spelled, then move on
    return wait(700).then(function () {
      G.boxEls.forEach(function (b, i) { b.classList.remove('bad'); b.classList.add('show'); b.textContent = W0.w[i]; });
      cardBanner('Good try!'); return say(['bonus_wrong', K.wordPart(W0.w)], 'prompt');
    }).then(function () { return wait(1600); }).then(function () { return W0.bonus ? endRound() : nextWord(); });
  }

  /* ================= SHOT FAMILY ================= */
  function grad(dir, sp) {
    var a = 0.5 - sp.g / 2, b = 0.5 + sp.g / 2, y1 = Math.max(0, a - sp.y), c = '#ff9db0', P1 = function (x) { return (x * 100).toFixed(2) + '%'; };
    return 'linear-gradient(' + dir + ',' + c + ' 0 ' + P1(y1) + ',#ffd84d ' + P1(y1) + ' ' + P1(a) + ',#4fcf7f ' + P1(a) + ' ' + P1(b) + ',#ffd84d ' + P1(b) + ' ' + P1(1 - y1) + ',' + c + ' ' + P1(1 - y1) + ' 100%)';
  }
  // S: aim | make | near | miss. o: { pending, popIdx, banner, gold }
  function renderShot(S, o) {
    o = o || {}; G.view = 'shot'; G.shotS = S;
    var gold = G.gold, sp = G.sp, R = G.R;
    var B = base({ gold: gold, noPips: gold, pending: o.pending, popIdx: o.popIdx }), contentTop = B.contentTop, backY = B.backY;
    var hoopImg = gold ? 'hoop_gold.webp' : 'hoop.webp', HR = gold ? 857 / 482 : 851 / 481;
    var barW = Math.max(52, v(54, 64)), mk = barW * 1.35, sd = v(36, 46), bd = v(30, 40), gapBar = v(8, 14), hcx = W / 2;
    var bnH = v(50, 76), hTop = contentTop + (gold ? bnH + v(6, 10) : 0), hBase = backY + v(8, 10);
    var wl = 2 * (W - hcx - gapBar - barW - (mk - barW) / 2 - bd * 0.45 - v(6, 8));
    var hh = Math.min(hBase - hTop, ph ? 9999 : 590 * W / 768, wl * HR), hw = hh / HR, hx = hcx - hw / 2, hy = hBase - hh;
    E('fx', 'sb-shadow', hcx - hw * 0.42, hBase - hw * 0.07, hw * 0.84, hw * 0.14);
    I('hoop', ART + hoopImg, 'sb-hoop', hx, hy, hw, hh);
    var rimY = hy + hh * (275 / 851), rimW = hw * (290 / 481), k;
    if (gold) for (k = 0; k < 7; k++) { var an = k / 7 * 6.28; spark(hcx + Math.cos(an) * rimW * 0.85, rimY - hh * 0.1 + Math.sin(an) * hh * 0.2, v(9, 14) + (k % 3) * v(3, 6), k % 2 ? '#fff' : '#ffe58a'); }
    var pose = { aim: 'front', make: 'cheering', near: 'oops', miss: 'sad' }[S];
    var fs0 = v(122, 200), fs = fs0 * 1.3, fyy = hBase + v(16, 22) - fs, fxx = Math.max(v(2, 10), hcx - hw * 0.58 - fs0 * 0.5) - (ph ? fs * 0.06 : fs * 0.24);
    E('fx', 'sb-shadow', fxx + fs * 0.2, fyy + fs * 0.86, fs * 0.6, fs * 0.1);
    var fi = I('friend', BAN + pose + '_512.webp', 'sb-friend' + (S === 'make' ? ' hop' : ''), fxx, fyy, fs, fs); fi.setAttribute('data-pose', pose);
    var vx = hx + hw + gapBar, vy = hy + sd + v(8, 10), vh = hBase - vy;
    var D = Math.max(v(150, 176), 100), bm = v(22, 38), ballX = (W - D) / 2, ballY = H - bm - D;
    var lh = v(44, 56), labelTop = ballY - lh * 0.55, aw = Math.min(W - 2 * v(14, 40), v(384, 640)), ax = (W - aw) / 2, ay = labelTop - v(20, 28) - barW;
    var isAim = S === 'aim';
    var vb = E('vbar', 'sb-bar' + (gold ? ' gold' : ''), vx, vy, barW, vh), ab = E('abar', 'sb-bar' + (gold ? ' gold' : ''), ax, ay, aw, barW);
    E('', 'sb-track', 0, 0, null, null, '', vb).style.background = grad('to bottom', sp); E('', 'sb-track', 0, 0, null, null, '', ab).style.background = grad('to right', sp);
    var ballSrc = ART + (gold ? 'ball_gold_plain.webp' : 'ball.webp');
    G.geo = { vx: vx, vy: vy, vh: vh, ax: ax, ay: ay, aw: aw, barW: barW, mk: mk, bd: bd, hcx: hcx, hx: hx, hy: hy, hw: hw, hh: hh, rimY: rimY, rimW: rimW, D: D, ballX: ballX, ballY: ballY, sb: rimW * 0.62 };
    function marker(k2, good, moving) {
      var r = E(k2 + 'ring', 'sb-ring', 0, 0, mk, mk); r.style.boxShadow = '0 0 0 5px #fff,0 0 0 9px ' + (moving ? '#9f78f0' : good ? '#3fb06c' : '#f2a516');
      var tr = []; if (moving) for (var t = 2; t >= 1; t--) { var g2 = I('', ballSrc, 'sb-trail', 0, 0, mk, mk); g2.style.opacity = 0.1 + 0.08 * t; tr.push(g2); }
      var m = I(k2, ballSrc, '', 0, 0, mk, mk); return { ring: r, img: m, trail: tr };
    }
    function placeV(M, pos) { var x = vx + barW / 2 - mk / 2, y = vy + vh * pos - mk / 2; M.ring.style.left = M.img.style.left = x + 'px'; M.ring.style.top = M.img.style.top = y + 'px'; return [x, y]; }
    function placeA(M, pos) { var x = ax + aw * pos - mk / 2, y = ay + barW / 2 - mk / 2; M.ring.style.left = M.img.style.left = x + 'px'; M.ring.style.top = M.img.style.top = y + 'px'; return [x, y]; }
    var L = G.lock, zv = L.v != null ? K.zoneOf(L.v, sp) : null, za = L.a != null ? K.zoneOf(L.a, sp) : null;
    var vm = marker('vmark', zv === 'green', L.v == null), am = null;
    G.mv = vm; G.placeV = placeV; G.placeA = placeA;
    var vpos = L.v != null ? L.v : K.bounce((performance.now() - G.t0) / 1000, sp.T, G.start[0]);
    var vxy = placeV(vm, vpos);
    if (L.v != null) { var b1 = E('fx', 'sb-badge' + (zv === 'green' ? '' : ' amber'), vxy[0] + mk - bd * 0.55, vxy[1] - bd * 0.25, bd, bd, zv === 'green' ? CHK : XX); if (!isAim) b1.classList.add('res'); }
    if (L.v != null || !isAim) {
      am = marker('amark', za === 'green', L.a == null); G.ma = am;
      var apos = L.a != null ? L.a : K.bounce((performance.now() - G.tLock) / 1000, sp.T, G.start[1]);
      var axy = placeA(am, apos);
      if (L.a != null) E('fx', 'sb-badge' + (za === 'green' ? '' : ' amber'), axy[0] + mk - bd * 0.55, axy[1] - bd * 0.25, bd, bd, za === 'green' ? CHK : XX);
    } else { G.ma = null; var park = marker('amark', false, false); placeA(park, 0.5); park.ring.style.boxShadow = '0 0 0 5px #fff,0 0 0 9px #c9bfdc'; park.ring.classList.add('sb-dim'); park.img.classList.add('sb-dim'); park.img.style.opacity = 0.45; }
    var s1 = E('step', 'sb-step', vx + barW / 2 - sd / 2, hy, sd, sd, '1'); s1.style.background = L.v == null ? '#9f78f0' : zv === 'green' ? '#3fb06c' : '#f2a516'; s1.style.fontSize = sd * 0.62 + 'px';
    var s2 = E('step', 'sb-step', ax + aw - sd - v(4, 6), ay - sd - v(8, 10), sd, sd, '2'); s2.style.background = L.v == null ? '#b9aed0' : L.a == null ? '#9f78f0' : za === 'green' ? '#3fb06c' : '#f2a516'; s2.style.fontSize = sd * 0.62 + 'px';
    if (S === 'near' || S === 'miss') app.querySelectorAll('.sb-bar,.sb-ring,[data-k=vmark],[data-k=amark],.sb-badge').forEach(function (e) { e.style.opacity = 0.62; });
    if (isAim) {
      var rp2 = v(10, 14), ring = E('tapring', 'sb-tapring', ballX - rp2, ballY - rp2, D + 2 * rp2, D + 2 * rp2);
      ring.style.boxShadow = gold ? '0 0 0 6px rgba(255,255,255,.9),0 0 30px 10px rgba(255,214,80,.8)' : '0 0 0 6px rgba(255,255,255,.85),0 0 24px 6px rgba(255,170,90,.6)';
      E('fx', 'sb-shadow', ballX + D * 0.1, ballY + D * 0.9, D * 0.8, D * 0.14);
      var tb = E('tapball', 'sb-tapball', ballX, ballY, D, D, '<img src="' + ballSrc + '" alt="" draggable="false">', null, 'button');
      tb.setAttribute('aria-label', L.v == null ? 'Tap to stop the distance ball' : 'Tap to stop the aim ball');
      var tl = E('label', 'sb-banner', 0, 0, v(110, 140), lh, 'Tap!'); tl.style.fontSize = v(30, 36) + 'px'; tl.style.padding = '0'; tl.style.left = (W / 2 - tl.offsetWidth / 2) + 'px'; tl.style.top = labelTop + 'px';
      if (gold) { var bn3 = E('banner', 'sb-banner gold', 0, 0, null, bnH, 'Bonus shot!'); bn3.style.fontSize = v(34, 46) + 'px'; bn3.style.left = (W / 2 - bn3.offsetWidth / 2) + 'px'; bn3.style.top = contentTop + 'px'; }
      return;
    }
    // result moments
    var sb = rimW * 0.62, gb = gold;
    if (S === 'make') {
      I('ball', gb ? ART + 'ball_gold_plain.webp' : ART + 'ball.webp', 'sb-ball', hcx - sb / 2, rimY + hh * 0.04, sb, sb);
      I('fx', ART + (gb ? 'hoop_gold_front.webp' : 'hoop_front.webp'), 'sb-hoopf', hx, hy, hw, hh);
      var sv = ''; for (k = 0; k < 3; k++) { var rx = rimW * (0.75 + k * 0.22), ry = rx; sv += '<path d="M' + (hcx - rx) + ' ' + (rimY - rimW * 0.1) + ' Q' + (hcx - rx * 1.05) + ' ' + (rimY - ry * 0.95) + ' ' + (hcx - rx * 0.2) + ' ' + (rimY - ry * 1.05) + '" fill="none" stroke="rgba(255,255,255,' + (0.9 - k * 0.25) + ')" stroke-width="' + v(5, 7) + '" stroke-linecap="round"/>'; }
      svg(sv);
      [[-1.05, -0.3], [1.05, -0.25], [-0.8, -0.85], [0.85, -0.8], [0, -1.05], [-1.25, 0.3], [1.25, 0.35]].forEach(function (q, i) { spark(hcx + q[0] * rimW, rimY + q[1] * rimW, v(11, 18) + (i % 3) * v(5, 8), i % 2 ? '#ffe58a' : '#fff'); });
    }
    if (S === 'near') {
      var bx1 = hcx + rimW * 0.5 - sb * 0.6, by1 = rimY - sb * 0.78, w5 = v(5, 6), da = v(12, 14) + ' ' + v(11, 13);
      svg(dash('M' + (hcx - rimW * 0.95) + ' ' + (rimY + hh * 0.30) + ' Q' + (hcx - rimW * 0.55) + ' ' + (rimY - hh * 0.28) + ' ' + (bx1 + sb * 0.3) + ' ' + (by1 + sb * 0.5), w5, da) + dash('M' + (bx1 + sb) + ' ' + (by1 + sb * 0.9) + ' q' + (sb * 0.28) + ' ' + (sb * 0.05) + ' ' + (sb * 0.38) + ' ' + (sb * 0.45), w5, v(8, 10) + ' ' + v(9, 11)));
      I('ball', gb ? ART + 'ball_gold_plain.webp' : ART + 'ball.webp', 'sb-ball', bx1, by1, sb, sb).style.transform = 'rotate(25deg)';
    }
    if (S === 'miss') {
      var bxm = Math.max(v(8, 12), hcx - hw * 0.62 - sb * 0.2), bym = rimY + hh * 0.20 - v(26, 44), w6 = v(5, 6);
      svg(dash('M' + (hcx - rimW * 0.5) + ' ' + (rimY - hh * 0.02) + ' Q' + (hcx - rimW * 0.95) + ' ' + (rimY - hh * 0.2) + ' ' + (bxm + sb * 0.5) + ' ' + (bym + sb * 0.45), w6, v(12, 14) + ' ' + v(11, 13)) +
        dash('M' + (hcx - rimW * 0.62) + ' ' + (rimY - hh * 0.1) + ' l' + (-rimW * 0.14) + ' ' + (-rimW * 0.1), w6, 'none') + dash('M' + (hcx - rimW * 0.68) + ' ' + rimY + ' l' + (-rimW * 0.17) + ' 0', w6, 'none') + dash('M' + (hcx - rimW * 0.62) + ' ' + (rimY + hh * 0.07) + ' l' + (-rimW * 0.14) + ' ' + (rimW * 0.1), w6, 'none'));
      I('ball', gb ? ART + 'ball_gold_plain.webp' : ART + 'ball.webp', 'sb-ball', bxm, bym, sb, sb).style.transform = 'rotate(-30deg)';
      E('fx', 'sb-shadow', bxm + sb * 0.1, bym + sb + hh * 0.06, sb * 0.8, sb * 0.12);
    }
    var txt = o.banner || { make: gold ? 'Golden swish!' : 'Swish!', near: 'So close!', miss: 'Oops!' }[S];
    if (S !== 'aim') G.log.push({ ev: 'screen', s: S, pose: pose, banner: txt, gold: !!gold });
    var bn2 = E('banner', 'sb-banner in' + (gold && S === 'make' ? ' gold' : ''), 0, 0, null, v(60, 84), txt); bn2.style.fontSize = v(38, 52) + 'px';
    bn2.style.left = (W / 2 - bn2.offsetWidth / 2) + 'px'; bn2.style.top = (ballY + D / 2 - bn2.offsetHeight / 2) + 'px';
    if (gold) { var bn4 = E('banner', 'sb-banner gold', 0, 0, null, bnH, 'Bonus shot!'); bn4.style.fontSize = v(34, 46) + 'px'; bn4.style.left = (W / 2 - bn4.offsetWidth / 2) + 'px'; bn4.style.top = contentTop + 'px'; }
  }
  function tick() {
    G.raf = 0; if (G.view !== 'shot' || G.shotS !== 'aim' || G.flying) return;
    var now = performance.now(), sp = G.sp;
    if (G.lock.v == null) { var p0 = K.bounce((now - G.t0) / 1000, sp.T, G.start[0]); G.curV = p0; G.placeV(G.mv, p0); trail(G.mv, G.placeV, now - G.t0, 0); }
    else if (G.lock.a == null && G.ma) { var p1 = K.bounce((now - G.tLock) / 1000, sp.T, G.start[1]); G.curA = p1; G.placeA(G.ma, p1); trail(G.ma, G.placeA, now - G.tLock, 1); }
    G.raf = requestAnimationFrame(tick);
  }
  function trail(M, place, ms, i) {
    M.trail.forEach(function (im, j) { var t = (ms / 1000) - (2 - j) * 0.06, pos = K.bounce(Math.max(0, t), G.sp.T, G.start[i]);
      var ghost = { ring: { style: {} }, img: im }; place(ghost, pos); });
  }
  function startShot(gold) {
    G.gold = !!gold; G.sp = K.shotParams(P, G.gold, G.R); G.lock = {}; G.step = 'v'; G.flying = false;
    G.start = [Math.random() * 0.5, Math.random() * 0.5]; G.t0 = performance.now(); G.tLock = G.t0;
    G.log.push({ ev: 'shot', gold: G.gold, T: G.sp.T, g: G.sp.g, ramp: G.sp.ramp, level: G.sp.level });
    renderShot('aim', { pending: true });
    sfx(gold ? 'bonus' : 'boing');
    var d = K.data(P);
    if (gold) say([{ text: 'Bonus shot! Tap, then tap again.' }], 'prompt');
    else if (!d.shots) say([{ text: 'Free throw! Tap to stop the ball. Then tap again.' }], 'prompt');
    G.busy = false;
    if (!G.raf) G.raf = requestAnimationFrame(tick);
  }
  function forcedPos(which) {
    var f = FORCE.shot, sp = G.sp; if (!f) return null;
    if (which === 'v') return f === 'miss' ? 0.97 : 0.5;
    return f === 'make' ? 0.5 : f === 'near' ? 0.5 + sp.g / 2 + sp.y / 2 : 0.5;
  }
  function shotTap(e) {
    if (G.view !== 'shot' || G.shotS !== 'aim' || G.flying) return;
    if (e && e.target && e.target.closest && e.target.closest('.sb-home')) return;
    if (e && e.preventDefault) e.preventDefault();
    var now = performance.now(), sp = G.sp;
    if (G.lock.v == null) {
      if (now - G.t0 < 250) return;
      var pv = forcedPos('v'); G.lock.v = pv != null ? pv : K.bounce((now - G.t0) / 1000, sp.T, G.start[0]);
      G.tLock = now; sfx('tap'); G.log.push({ ev: 'lock', bar: 'v', at: +G.lock.v.toFixed(3), zone: K.zoneOf(G.lock.v, sp) });
      renderShot('aim', { pending: true }); if (!G.raf) G.raf = requestAnimationFrame(tick); return;
    }
    if (G.lock.a == null) {
      if (now - G.tLock < 250) return;
      var pa = forcedPos('a'); G.lock.a = pa != null ? pa : K.bounce((now - G.tLock) / 1000, sp.T, G.start[1]);
      sfx('tap'); G.log.push({ ev: 'lock', bar: 'a', at: +G.lock.a.toFixed(3), zone: K.zoneOf(G.lock.a, sp) });
      if (G.raf) { cancelAnimationFrame(G.raf); G.raf = 0; }
      resolveShot();
    }
  }
  function resolveShot() {
    var out = K.judge(G.lock.v, G.lock.a, G.sp), roll = FORCE.roll ? FORCE.roll === 'in' : Math.random() < 0.5;
    var made = out === 'make' || (out === 'near' && roll), gold = G.gold, R = G.R;
    G.lastShot = { out: out, roll: out === 'near' ? (roll ? 'in' : 'out') : null, made: made, gold: gold };
    G.log.push({ ev: 'result', out: out, made: made, roll: G.lastShot.roll, gold: gold });
    G.flying = true; G.busy = true;
    return flight(out).then(function () {
      G.flying = false;
      var idx = R.shots.length;
      if (out === 'make') { finishShot(made); renderShot('make', { popIdx: gold ? null : idx }); sfx('win'); say([gold ? { text: 'Golden swish!' } : pickOne(['fb_wow', 'fb_hooray', 'fb_great_job'])], 'chatter'); return wait(1700); }
      if (out === 'near') {
        renderShot('near', { pending: true }); sfx('boing'); say(['fb_so_close'], 'chatter');
        return wait(1000).then(function () {
          finishShot(made);
          if (made) { renderShot('make', { popIdx: gold ? null : idx, banner: gold ? 'Golden swish!' : 'In it goes!' }); sfx('win'); return wait(1500); }
          renderShot('near', { popIdx: gold ? null : idx }); return wait(1200);
        });
      }
      finishShot(false); renderShot('miss', { popIdx: gold ? null : idx }); sfx('oops'); say(['fb_oops'], 'chatter'); return wait(1700);
    }).then(function () { G.busy = false; if (gold) return endRound(); return nextWord(); });
  }
  function finishShot(made) {
    if (G.gold) G.R.bonusShot = !!made;
    var ch = K.shotDone(P, G.R, made, G.gold); if (ch) G.log.push({ ev: 'adapt', ch: ch, adapt: K.data(P).adapt }); A.Store.save();
  }
  // the ball flies from the tap ball to the hoop (a short arc)
  function flight(out) {
    var g = G.geo, b = app.querySelector('[data-k=tapball]'); app.querySelectorAll('.sb-tapring,[data-k=label]').forEach(function (e) { e.remove(); });
    if (!g || !b || !b.animate || FAST) return wait(FAST ? 30 : 0);
    var sb = g.sb, tx, ty;
    if (out === 'make') { tx = g.hcx - sb / 2; ty = g.rimY - sb * 0.6; }
    else if (out === 'near') { tx = g.hcx + g.rimW * 0.5 - sb * 0.6; ty = g.rimY - sb * 0.78; }
    else { tx = Math.max(v(8, 12), g.hcx - g.hw * 0.62 - sb * 0.2); ty = g.rimY + g.hh * 0.2 - v(26, 44); }
    var sc = sb / g.D, dx = tx - g.ballX, dy = ty - g.ballY, apex = Math.min(g.hy - g.ballY - g.D * 0.2, dy - g.hh * 0.25);
    b.style.transformOrigin = '0 0'; b.style.zIndex = 8;
    var an = b.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx * 0.5 + 'px,' + apex + 'px) scale(' + (1 + sc) / 2 + ')', offset: 0.55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')' }], { duration: 720, easing: 'ease-in-out', fill: 'forwards' });
    return new Promise(function (r) { an.onfinish = r; setTimeout(r, 900); });
  }

  /* ================= END: the sticker screen ================= */
  function renderEnd() {
    G.view = 'end';
    var R = G.R, gold = !!R.bonusOn, info = G.endInfo || {};
    var B = base({ soft: true, gold: false }), contentTop = B.contentTop, cx = W / 2;
    var bnb = contentTop + v(2, 6) + v(54, 84), bdd = Math.max(76, v(84, 104)), byy = H - v(30, 50) - bdd;
    var rowTop = byy - v(46, 60) - v(14, 20) - v(34, 44), avail = rowTop - bnb - v(20, 30), sw = Math.min(W * 0.8, avail * 409 / 700), shh = sw * 700 / 409, sy = bnb + v(10, 16) + (avail - shh) / 2;
    var rr = Math.max(sw, shh) * 1.9; E('fx', 'sb-rays', cx - rr / 2, sy + shh / 2 - rr / 2, rr, rr); E('fx', 'sb-glow', cx - sw * 0.9, sy + shh / 2 - sw * 0.9, sw * 1.8, sw * 1.8);
    var stk = I('sticker', ART + 'sticker_bball.webp', 'sb-stk', cx - sw / 2, sy, sw, shh); stk.setAttribute('alt', 'Basketball sticker'); if (ph) stk.style.left = (cx - sw / 2 + (W < 400 ? 32 : 24)) + 'px';
    var bn = E('banner', 'sb-banner in' + (gold ? ' gold' : ''), 0, 0, null, v(54, 84), info.fresh ? 'New sticker!' : 'Great round!'); bn.style.fontSize = v(34, 52) + 'px'; bn.style.left = (cx - bn.offsetWidth / 2) + 'px'; bn.style.top = contentTop + v(2, 6) + 'px';
    var frs0 = v(130, 190), frs = frs0 * (ph ? 1.3 : 1.45);
    var fi = I('friend', BAN + 'happy_512.webp', 'sb-friend', ph ? 0 : Math.max(8, v(4, 40) - frs * 0.10), sy + shh - frs0 * 0.85 + frs0 - frs + (ph ? (W < 400 ? 14 : 16) : -v(20, 0)), frs, frs); fi.setAttribute('data-pose', 'happy');
    [[-0.62, 0.12, '#ffd23c'], [0.66, 0.05, '#ff7fa8'], [-0.5, 0.62, '#7bc4ff'], [0.58, 0.7, '#9f78f0'], [-0.78, 0.4, '#6fdc8c'], [0.8, 0.4, '#ffd23c']].forEach(function (q, i) { spark(cx + q[0] * sw * 1.3, sy + q[1] * shh + shh * 0.1, v(12, 18) + (i % 2) * v(5, 8), i % 2 ? '#fff' : '#ffe58a'); });
    for (var i = 0; i < 26; i++) { var cc = ['#ff7fa8', '#ffd23c', '#6fdc8c', '#7bc4ff', '#b48cff'][i % 5], cxp = ((i * 97) % 100) / 100 * W, cyp = contentTop + ((i * 53) % 100) / 100 * (H * 0.55);
      var f = E('fx', 'sb-conf', cxp, cyp, v(9, 13), v(15, 22)); f.style.background = cc; f.style.transform = 'rotate(' + ((i * 47) % 180) + 'deg)'; f.style.animationDelay = ((i % 7) * 0.12) + 's'; }
    var bk = E('book', 'sb-btn book', cx - bdd - v(16, 26), byy, bdd, bdd, '<img src="' + ICONS + 'art/icons/picture_words/words/book.png" alt="" draggable="false">', null, 'button'); bk.setAttribute('aria-label', 'Sticker book');
    if(meadow){
      bn.textContent=info.cleared?'Trail cleared!':'Try the words again';
      bn.style.left=(W-bn.offsetWidth)/2+'px';
      bk.textContent='←'; bk.style.fontSize='32px';
      bk.setAttribute('aria-label','Back to Berry Meadow');
    }
    var nx = E('next', 'sb-btn go', cx + v(16, 26), byy, bdd, bdd, ARW, null, 'button'); nx.setAttribute('aria-label', 'Play again');
    UI.onTap(bk, function () { sfx('tap'); if(meadow) return goHome(); leave(A.ROOT + 'index.html#stickers'); });
    if(meadow && info.cleared){
      nx.remove();
      bk.style.left=(W-bdd)/2+'px';
    } else UI.onTap(nx, function () { sfx('pop'); playAgain(); });
    var rd = v(46, 60), nb = 4 + (gold ? 1 : 0), rw = nb * rd + (nb - 1) * v(8, 12) + v(28, 40), ry2 = byy - rd - v(34, 44);
    var rp = E('row', 'sb-pill', cx - rw / 2, ry2, rw, rd + v(14, 20)); rp.setAttribute('aria-label', 'Your shots'); rp.setAttribute('role', 'img');
    var row = [0, 1, 2, 3].map(function (k) { return k < R.shots.length ? (R.shots[k] ? '' : ' miss') : ' empty'; });
    if (gold) row.push(R.bonusShot ? ' star' : ' star miss');
    row.forEach(function (c) { var d = document.createElement('div'); d.className = 'sb-slot' + c; d.style.width = d.style.height = rd + 'px'; d.style.margin = '0 ' + v(4, 6) + 'px';
      d.innerHTML = '<img src="' + ART + (c.indexOf('star') >= 0 ? 'ball_gold_plain.webp' : 'ball.webp') + '" alt="" draggable="false">'; rp.appendChild(d); });
  }

  /* ---------- the round ---------- */
  function nextWord() {
    var R = G.R;
    if (K.roundOver(R)) {
      if (K.bonusEarned(R) && !R.bonus && !R.bonusOn) { R.bonusOn = true; G.W = K.bonusWord(P, R); return beginSpell(); }
      return endRound();
    }
    G.W = K.nextWord(P, R); return beginSpell();
  }
  function beginSpell() {
    var W0 = G.W; G.letters = K.tiles(W0.w, null, W0.stage || (W0.o && W0.o.stage) || 1); G.box = W0.w.split('').map(function () { return null; }); G.used = G.letters.map(function () { return false; }); G.sel = 0; G.busy = false;
    G.log.push({ ev: 'word', w: W0.w, hint: !!W0.hint, bonus: !!W0.bonus, stage: W0.stage, idx: G.R.idx });
    renderSpell();
    var pre = W0.bonus ? ['ch_title'] : W0.hint ? ['fb_practice_again'] : [];
    if (W0.bonus) sfx('sparkle');
    G.log.push({ ev: 'say', w: W0.w, start: true });
    say(pre.concat([K.wordPart(W0.w)]).concat(W0.hint ? [K.letterPart(W0.w[0])] : []), 'listen');
  }
  function endRound() {
    var R = G.R; if (R.done) return; G.view = 'end';
    var res = K.finishRound(P, R), ms = Math.min(Date.now() - G.tst, 15 * 60000);
    try { A.Store.addTime(P, 'hoops', ms); } catch (e) {}
    A.Store.markPlayed(P); A.Store.earnStars(P, res.stars, 'hoops');
    var rewards = []; try { rewards = A.Rewards.check(P) || []; } catch (e) { if (A.debug) console.warn(e); }
    var fresh = rewards.some(function (x) { return x.kind === 'sticker' && /^hoops_/.test(x.id); }) || (!P.guest && !R.prevHad && !!(P.stickers && P.stickers.hoops_1));
    A.Store.save();
    // Court accuracy earns its usual rewards. The trail depends on spelling, not aiming.
    const cleared=meadow && K.roundOver(R) && R.correct>=K.PER_SHOT;
    if(cleared){
      A.Story.record(P,stop,{finished:true,correct:R.correct,wrong:R.idx-R.correct,stars:1});
      A.Store.save();
      setTimeout(goHome,2400);
    }
    G.endInfo = { cleared, fresh: fresh, stars: res.stars, made: res.made, rewards: rewards };
    G.log.push({ ev: 'end', fresh: fresh, stars: res.stars, made: res.made, bonus: !!R.bonusOn, bonusShot: R.bonusShot });
    renderEnd(); sfx('win');
    say([fresh ? 'hub_new_sticker' : 'fb_great_job'], 'prompt');
    try { A.Rewards.celebrate(P, rewards); } catch (e) {}
  }
  function start() {
    G.R = K.newRound(P); G.R.prevHad = !!(P.stickers && P.stickers.hoops_1); G.tst = Date.now(); G.log = G.log || []; G.endInfo = null;
    G.log.push({ ev: 'round' }); nextWord();
  }
  function playAgain() {
    var go = function () { start(); };
    if (A.PlayTime && A.PlayTime.checkpoint) A.PlayTime.checkpoint().then(function (ok) { if (ok !== false) go(); }); else go();
  }
  function leave(url) { V.stop(); A.Store.save(); if (window.__noNav) { G.left = url; return; } location.href = url; }
  function goHome() { if(meadow)return leave('../munch/index.html?mode=story&from='+stop+'&to='+A.Story2.current(P,0)); leave(A.ROOT + 'index.html?from=game#games'); }
  function render() {
    frame();
    if (G.view === 'spell') { renderSpell(); }
    else if (G.view === 'shot') { if (G.shotS === 'aim') { renderShot('aim', { pending: true }); if (!G.raf) G.raf = requestAnimationFrame(tick); } else renderShot(G.shotS, {}); }
    else if (G.view === 'end') renderEnd();
  }
  app.addEventListener('pointerdown', shotTap);
  document.addEventListener('keydown', function (e) {
    if (UI.cardOpen || (A.Parent && A.Parent.isOpen && A.Parent.isOpen())) return;
    if (e.key === 'Escape') return goHome();
    if (G.view === 'shot' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return shotTap(null); }
    if (G.view === 'spell' && /^[a-z]$/i.test(e.key)) { var l = e.key.toLowerCase(), ti = G.letters.findIndex(function (x, i) { return x === l && !G.used[i]; }); if (ti >= 0) placeTile(ti, null, 'key'); }
    if (G.view === 'spell' && e.key === 'Backspace') { for (var i = G.box.length - 1; i >= 0; i--) if (G.box[i] != null) { tapBox(i); break; } }
  });
  var rT = 0; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(render, 120); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(render, 120); });
  // test / debug hooks (no UI)
  window.__hoops = { G: G, K: K, FORCE: FORCE, P: function () { return P; }, render: render, startShot: startShot, endRound: endRound,
    measure: function () { var o = []; app.querySelectorAll('[data-k]').forEach(function (e) { var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return; var r = e.getBoundingClientRect();
      o.push({ k: e.getAttribute('data-k'), tag: e.tagName, t: (e.textContent || '').trim().slice(0, 14), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), cls: e.className && e.className.baseVal != null ? e.className.baseVal : e.className }); }); return o; } };
  G.log = [];
  frame();
  if (A.Music) try { A.Music.play('ballpark'); } catch (e) {}
  start();
})(window.Arcade);
