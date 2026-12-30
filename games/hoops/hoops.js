/* Picnic Pals - Spelling Basketball (hoops). Responsive portrait & landscape.
   Spelling: tap a tile (goes to outlined box), tap a box then a tile, or drag a tile onto a box. Tap a filled box to take it back.
   Shot: two taps (anywhere on the court or on the big basketball, or Space/Enter). Tap 1 stops Power (bar 1), tap 2 stops Aim (bar 2).
   A missed shot never erases a correctly spelled word or lowers learning progress. Rules: hoops-core.js (A.Hoops). */
(function (A) {
  'use strict';
  var UI = A.UI, V = A.Voice, K = A.Hoops;
  UI.boot();
  var P = A.Store.active();
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }
  var qs = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var q = kv.split('='); if (q[0]) qs[decodeURIComponent(q[0])] = decodeURIComponent(q[1] || ''); });
  const meadow = qs.from === 'meadow';
  const stop = meadow && A.Story2.LEVELS[0][1];
  if (meadow && (A.Story2.simple(P) || !A.Story2.playable(P, stop))) {
    location.replace('../munch/index.html?mode=story&to=0');
    return;
  }
  var FAST = qs.fast === '1';
  var starlight = !qs.secret && qs.starlight === 'hoops';
  var ART = A.ROOT + 'art/hoops/', ICONS = A.ROOT, BAN = ART + 'banana/', SL_CAKE = A.ROOT + 'art/worlds/starlight/prop_cake.png';
  var app = document.getElementById('sb'), NS = 'http://www.w3.org/2000/svg';
  if (starlight) {
    document.body.classList.add('sb-starlight');
    app.classList.add('sb-starlight');
  }
  if (A.Orient && A.Orient.want) A.Orient.want('any');
  var G = { R: null, W: null, view: '', shotS: 'aim', step: 'v', sp: null, lock: {}, letters: [], box: [], used: [], sel: 0, busy: false, gold: false,
    raf: 0, t0: 0, tLock: 0, start: [0, 0], tst: Date.now(), geo: null, endInfo: null, flying: false, moodTimer: 0,
    shotStreak: 0, bestStreak: 0, arenaScore: 0, moneyball: false, finalShot: false, slIntroShown: false, slIntroEl: null };
  function isStarlightDone() {
    try { return !!(starlight && window.__starlightRound && window.__starlightRound.done && window.__starlightRound.done()); } catch (e) { return false; }
  }
  function starlightLeft() {
    if (!starlight || !window.__starlightRound) return null;
    try {
      var g = window.__starlightRound.goal || 3;
      var p = window.__starlightRound.progress ? window.__starlightRound.progress() : 0;
      return Math.max(0, g - p);
    } catch (e) { return null; }
  }
  if (starlight && typeof MutationObserver !== 'undefined') {
    var slObs = new MutationObserver(function () {
      var card = document.querySelector('.sl-game-end .sl-game-card');
      if (!card || card.querySelector('.sb-sl-cake-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'sb-sl-cake-wrap';
      wrap.innerHTML = '<div class="sb-sl-cake-glow"></div><img class="sb-sl-cake-img" src="' + SL_CAKE + '" alt="Giant Cake" draggable="false">';
      card.insertBefore(wrap, card.firstChild);
    });
    slObs.observe(document.body, { childList: true, subtree: true });
  }
  var FORCE = { shot: null, roll: null };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, FAST ? Math.min(ms, 60) : ms); }); }
  function say(parts, kind) { try { return V.say(parts, { kind: kind || 'prompt', bubble: false }); } catch (e) { return Promise.resolve(); } }
  function sfx(n) { try { A.Audio.sfx(n); } catch (e) {} }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

  /* ---------- responsive frame: supports portrait & landscape on phones and iPads ---------- */
  var W = 412, H = 915, ph = true, isLand = false;
  function frame() {
    var vw = Math.max(1, window.innerWidth || 412), vh = Math.max(1, window.innerHeight || 915);
    isLand = vw > vh * 1.08;
    H = vh;
    if (isLand) {
      W = Math.min(vw, Math.round(vh * 2.35));
      ph = H < 520;
    } else {
      W = Math.min(vw, Math.round(vh * 0.8));
      ph = W < 600;
    }
    app.style.left = Math.round((vw - W) / 2) + 'px';
    app.style.width = W + 'px';
    app.style.height = H + 'px';
    app.classList.toggle('sb-land', isLand);
  }
  function v(a, b) {
    if (isLand) {
      var ref = ph ? 390 : 820;
      var baseVal = ph ? a * 0.72 : (b == null ? a : b);
      return baseVal * H / ref;
    }
    return ph ? a * W / 412 : (b == null ? a : b) * W / 768;
  }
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
  var FLAME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 2.5C13.8 6.4 17.8 8.3 17.8 13.4a5.8 5.8 0 0 1-11.6 0c0-2.5 1.1-4.8 2.8-6.4.1 1.7.9 2.9 2.1 3.3-.6-2.8.1-5.6 1.4-7.8Z" fill="#ff7b1c" stroke="#7c2800" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 10.6c1.2 1.6 2.5 2.8 2.5 4.9a2.5 2.5 0 0 1-5 0c0-1.4.8-2.8 2.5-4.9Z" fill="#fff2a6"/></svg>';
  var STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.7 5.7 6.3.8-4.6 4.4 1.2 6.2L12 16.5l-5.6 3 1.2-6.2L3 8.9l6.3-.8Z" fill="#ffe066" stroke="#7c4c00" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  function spark(x, y, r, c) { return E('fx', 'sb-spark', x - r, y - r, 2 * r, 2 * r, '<svg viewBox="-10 -10 20 20" width="100%" height="100%" aria-hidden="true"><path d="M0-10Q0 0 10 0Q0 0 0 10Q0 0-10 0Q0 0 0-10Z" fill="' + (c || '#fff') + '" stroke="#3b2d55" stroke-width=".8"/></svg>'); }

  function stageIn() {
    app.classList.remove('sb-stage-in');
    void app.offsetWidth;
    app.classList.add('sb-stage-in');
  }

  /* ---------- chosen player avatar + Peel reactions ---------- */
  function addPlayer(x, y, size, expr, extraCls) {
    var html = A.Blobs && A.Blobs.forProfile ? A.Blobs.forProfile(P, { expr: expr || 'idle' }) : '';
    var el = E('player', 'sb-player' + (extraCls ? ' ' + extraCls : ''), x, y, size, size, html);
    el.setAttribute('data-expr', expr || 'idle');
    el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function setMood(playerExpr, peelPose, anim) {
    clearTimeout(G.moodTimer);
    var pl = app.querySelector('[data-k=player]');
    if (pl && playerExpr) {
      pl.setAttribute('data-expr', playerExpr);
      var sv = pl.querySelector('svg.blob');
      if (sv) {
        sv.className.baseVal = sv.className.baseVal.replace(/\bx-[a-z]+\b/g, '').trim() + ' x-' + playerExpr;
      }
      if (anim) {
        pl.classList.remove('hop', 'cheer', 'nod', 'wobble', 'dribble', 'jump', 'rally');
        void pl.offsetWidth;
        pl.classList.add(anim);
      }
    }
    var fi = app.querySelector('[data-k=friend]');
    if (fi && peelPose) {
      fi.src = (G.view === 'spell' ? A.ROOT + 'assets/picnic/friends/banana/' : BAN) + peelPose + '_512.webp';
      fi.setAttribute('data-pose', peelPose);
      if (anim) {
        fi.classList.remove('hop', 'cheer', 'nod', 'wobble');
        void fi.offsetWidth;
        fi.classList.add(anim);
      }
    }
  }
  function pulseCharacters(playerExpr, peelPose, anim, ms) {
    setMood(playerExpr, peelPose, anim);
    G.moodTimer = setTimeout(function () {
      if (G.view === 'spell' && !G.busy) setMood('idle', 'front', '');
    }, FAST ? 50 : (ms || 420));
  }

  /* ---------- shared: background + top bar ---------- */
  var IW = 768, IH = 1024;
  function addCourtAtmosphere() {
    if (!starlight) {
      E('fx', 'sb-day-sun', 0, 0, W, H);
      return;
    }
    E('fx', 'sb-night-sky', 0, 0, W, H);
    var ns = document.createElementNS(NS, 'svg');
    ns.setAttribute('class', 'sb-night-lights');
    ns.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    ns.setAttribute('aria-hidden', 'true');
    var sy = Math.round(H * (isLand ? 0.16 : 0.12));
    var dip = Math.round(H * (isLand ? 0.05 : 0.038));
    var bulbs = '';
    var bCount = isLand ? 11 : 8;
    for (var bi = 1; bi < bCount; bi++) {
      var bt = bi / bCount;
      var bx = Math.round(W * bt);
      var by = Math.round(sy + 4 * dip * bt * (1 - bt));
      var col = bi % 3 === 0 ? '#ffe88a' : bi % 3 === 1 ? '#ffd06b' : '#fff6cf';
      bulbs += '<circle class="sb-bulb-glow" style="animation-delay:' + ((bi % 5) * 0.35).toFixed(2) + 's" cx="' + bx + '" cy="' + by + '" r="10" fill="' + col + '" opacity="0.28"/>' +
        '<circle cx="' + bx + '" cy="' + by + '" r="4.2" fill="' + col + '" stroke="#7d5616" stroke-width="1"/>';
    }
    var stars = '';
    var starPts = [[0.09,0.08,3.2],[0.21,0.05,2.4],[0.34,0.11,2.8],[0.67,0.09,3.0],[0.79,0.05,2.6],[0.91,0.10,3.2],[0.14,0.20,2.2],[0.86,0.19,2.4]];
    starPts.forEach(function (pt, si) {
      var sx = Math.round(W * pt[0]), sy2 = Math.round(H * pt[1]), sr = pt[2];
      stars += '<circle class="sb-star-twinkle" style="animation-delay:' + ((si % 4) * 0.5).toFixed(2) + 's" cx="' + sx + '" cy="' + sy2 + '" r="' + sr + '" fill="#fff6cc"/>';
    });
    var spot = '<polygon points="' + Math.round(W * 0.16) + ',0 ' + Math.round(W * 0.58) + ',' + Math.round(H * 0.72) + ' ' + Math.round(W * 0.04) + ',' + Math.round(H * 0.72) + '" fill="url(#sbSpotL)" opacity="0.24"/>' +
      '<polygon points="' + Math.round(W * 0.84) + ',0 ' + Math.round(W * 0.96) + ',' + Math.round(H * 0.72) + ' ' + Math.round(W * 0.42) + ',' + Math.round(H * 0.72) + '" fill="url(#sbSpotR)" opacity="0.24"/>';
    ns.innerHTML = '<defs>' +
      '<linearGradient id="sbSpotL" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe799"/><stop offset="100%" stop-color="#ffe799" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="sbSpotR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8c8ff"/><stop offset="100%" stop-color="#d8c8ff" stop-opacity="0"/></linearGradient>' +
      '</defs>' + spot + stars +
      '<path d="M0 ' + sy + ' Q' + Math.round(W / 2) + ' ' + (sy + dip * 2) + ' ' + W + ' ' + sy + '" fill="none" stroke="#46377a" stroke-width="2.4" opacity="0.78"/>' +
      bulbs;
    app.appendChild(ns);
  }
  function renderStreakPill(B) {
    if (G.shotStreak < 2 || !B) return;
    var fire = G.shotStreak >= 3;
    var label = (fire ? 'ON FIRE ' : 'HOT HAND ') + G.shotStreak + 'x';
    var fs = isLand ? clamp(Math.round(H * 0.036), 12, 16) : clamp(Math.round(v(13, 16)), 12, 16);
    var el = E('streak', 'sb-streak-pill' + (fire ? ' fire' : ''), 0, 0, null, null, FLAME_SVG + '<span>' + label + '</span>');
    el.style.fontSize = fs + 'px';
    el.style.left = Math.round(clamp(W - B.mx - el.offsetWidth, B.mx, W - el.offsetWidth - 8)) + 'px';
    el.style.top = Math.round(B.shy + B.sh + 6) + 'px';
    return el;
  }
  function base(o) {
    app.innerHTML = '';
    app.classList.remove('sb-day-court');
    document.body.classList.remove('sb-day-court-page');
    var s = Math.max(W / IW, H / IH), bw = IW * s, bh = IH * s, ox = (W - bw) / 2, oy = (H - bh) / 2;
    I('bg', ART + 'court_port.webp', 'sb-bg', ox, oy, bw, bh);
    addCourtAtmosphere();
    if (o.gold) E('fx', 'sb-tint', 0, 0, W, H);
    if (o.soft) E('fx', 'sb-soft', 0, 0, W, H);
    var hb = isLand ? clamp(Math.round(H * 0.115), 42, 72) : Math.max(52, v(58, 82));
    var slOffset = starlight ? ((isLand && ph) ? 32 : 40) : 0;
    var top = (isLand ? clamp(Math.round(H * 0.018), 6, 16) : v(8, 18)) + slOffset;
    var mx = isLand ? clamp(Math.round(W * 0.016), 10, 24) : v(10, 24);
    var home = E('home', 'sb-rbtn sb-home', mx, top, hb, hb, '<img src="' + A.ROOT + 'art/ui/home-128.webp" alt="" draggable="false">', null, 'button');
    UI.bindHome(home, goHome); if (meadow) home.setAttribute('aria-label', 'Back to Berry Meadow');
    var R = G.R, five = !!(R && R.bonusOn);
    var slot = isLand ? clamp(Math.round(hb * 0.72), 30, 52) : v(42, 60);
    var gap = isLand ? clamp(Math.round(slot * 0.15), 4, 10) : v(6, 10);
    var nS = shotCount(R) + Number(five), pad = isLand ? clamp(Math.round(slot * 0.45), 14, 28) : v(18, 34);
    var sh = slot + (isLand ? 10 : v(10, 16));
    var shotsW = nS * (slot + gap) + pad, shx = W - mx - shotsW, shy = top + (hb - sh) / 2;
    var sp = E('shots', 'sb-pill', shx, shy, shotsW, sh);
    sp.setAttribute('aria-label', 'Shots'); sp.setAttribute('role', 'img');
    fillShotPill(sp, o, slot, gap);
    var contentTop;
    var pd = isLand ? clamp(Math.round(hb * 0.28), 10, 18) : v(13, 20);
    var pg = isLand ? clamp(Math.round(pd * 0.48), 5, 9) : v(7, 9);
    var pw = 8 * pd + 7 * pg + (isLand ? 24 : v(26, 30));
    const goal=G.R?.goal || K.SLOTS;
    if(goal>K.SLOTS){pd*=K.SLOTS/goal;pg*=K.SLOTS/goal;}
    var ph2 = pd + (isLand ? 14 : v(12, 28));
    if (!o.noPips) {
      var px0, py0;
      var inlinePips = isLand || !ph;
      if (inlinePips) { px0 = (mx + hb + shx) / 2 - pw / 2; py0 = top + (hb - ph2) / 2; }
      else { px0 = (W - pw) / 2; py0 = top + hb + v(6, 0); }
      if (o.challenge) {
        var cph = inlinePips ? Math.max(ph2, hb * 0.72) : Math.max(ph2, v(38));
        var cp = E('pips', 'sb-banner gold', 0, 0, null, cph, 'Challenge word!');
        cp.style.fontSize = (inlinePips ? clamp(Math.round(cph * 0.56), 16, 30) : v(20, 30)) + 'px';
        cp.style.left = (inlinePips ? (mx + hb + shx) / 2 - cp.offsetWidth / 2 : (W - cp.offsetWidth) / 2) + 'px';
        cp.style.top = (inlinePips ? top + (hb - cph) / 2 : py0) + 'px';
        contentTop = inlinePips ? top + hb + (isLand ? 8 : 18) : py0 + cph + v(8);
      } else {
        var pp = E('pips', 'sb-pill', px0, py0, pw, ph2);
        pp.setAttribute('aria-label', 'Words'); pp.setAttribute('role', 'img');
        for (var i = 0; i < goal; i++) {
          var p = document.createElement('div'); p.className = 'sb-pip ' + pipState(i);
          p.style.width = p.style.height = pd + 'px'; p.style.margin = '0 ' + pg / 2 + 'px'; pp.appendChild(p);
        }
        contentTop = inlinePips ? top + hb + (isLand ? 8 : 18) : py0 + ph2 + v(8);
      }
    } else contentTop = top + hb + (isLand ? 8 : v(10, 20));
    return { contentTop: contentTop, top: top, hb: hb, mx: mx, shx: shx, shy: shy, sh: sh, slot: slot, gap: gap, backY: oy + bh * (635 / 1024) };
  }
  function fillShotPill(sp, o, slot, gap) {
    sp.innerHTML = '';
    slotStates(o).forEach(function (c) {
      var st = document.createElement('div'); st.className = 'sb-slot ' + c;
      st.style.width = st.style.height = slot + 'px'; st.style.margin = '0 ' + gap / 2 + 'px';
      st.innerHTML = '<img src="' + ART + (c.indexOf('star') >= 0 ? 'ball_gold_plain.webp' : 'ball.webp') + '" alt="" draggable="false">';
      sp.appendChild(st);
    });
  }
  function refreshTopPills(o) {
    var sp = app.querySelector('[data-k=shots]');
    if (sp && G.barMeta) fillShotPill(sp, o || {}, G.barMeta.slot, G.barMeta.gap);
    var pips = app.querySelectorAll('[data-k=pips] .sb-pip');
    pips.forEach(function (p, i) { p.className = 'sb-pip ' + pipState(i); });
  }
  function pipState(i) { var R = G.R, s = R && R.slots[i]; if (s) return s.ok ? 'done' : 'miss'; return R && i === R.idx ? 'now' : ''; }
  function shotCount(round) { return round ? round.goal / round.perShot : K.MAX_SHOTS; }
  function slotStates(o) {
    var R = G.R, out = [], k;
    for (k = 0; k < shotCount(R); k++) {
      var c = 'empty';
      if (R) {
        if (k < R.shots.length) c = R.shots[k] ? 'full' : 'miss';
        else if (k === R.shots.length && o.pending && !o.gold) c = 'full';
        else if (k === R.shots.length && R.correct % R.perShot !== 0 && R.shots.length < shotCount(R)) c = 'half';
        if (o.popIdx === k) c += ' pop';
      }
      out.push(c);
    }
    if (R && R.bonusOn) {
      var g = 'star';
      if (R.bonusShot === true) g += ' pop';
      else if (R.bonusShot === false) g += ' miss';
      else if (o.gold && o.pending) g += ' pop';
      else g += ' empty';
      out.push(g);
    }
    return out;
  }

  /* ================= SPELLING ================= */
  function fitSingleRowBoxes(n, avail, maxBs, maxGap) {
    var bg2 = maxGap;
    var bs = Math.min(maxBs, Math.floor((avail - (n - 1) * bg2) / n));
    if (bs < 44) {
      bg2 = Math.max(3, Math.min(maxGap, Math.floor(avail * 0.015)));
      bs = Math.floor((avail - (n - 1) * bg2) / n);
    }
    bs = Math.max(26, Math.min(maxBs, bs));
    if (n * bs + (n - 1) * bg2 > avail) {
      bg2 = Math.max(2, Math.floor((avail - n * bs) / Math.max(1, n - 1)));
      bs = Math.max(24, Math.floor((avail - (n - 1) * bg2) / n));
    }
    return { bs: bs, bg2: bg2 };
  }

  function wordCard(o, x, y, width, height) {
    var card = E('pic', 'sb-pic-wrap', x, y, width, height, '', null, 'button');
    card.setAttribute('aria-label', o.clue + ' Hear the word again.');
    if (o.pic) {
      var img = document.createElement('img');
      img.alt = '';
      img.src = ICONS + o.pic;
      card.appendChild(img);
    } else if (o.w === 'six' || o.w === 'ten' || (o.stage === 13 && (o.w === 'two' || o.w === 'eight' || o.w === 'one'))) {
      var number = document.createElement('strong');
      number.textContent = { six: '6', ten: '10', two: '2', eight: '8', one: '1' }[o.w];
      card.appendChild(number);
    }
    var clue = document.createElement('span');
    clue.textContent = o.clue;
    card.appendChild(clue);
    var size = clamp(Math.round(width * (o.pic ? .077 : .095)), 15, 27);
    card.style.fontSize = size + 'px';
    while (size > 13 && card.scrollHeight > card.clientHeight) card.style.fontSize = (--size) + 'px';
    // New stages: keep the clue and picture comfortably inside the card, including after fonts load.
    if (o.stage >= 10) {
      card.classList.add('sb-pic-roomy');
      var fitRoomy = function () {
        size = clamp(Math.round(width * (o.pic ? .077 : .095)), 15, 27);
        card.style.fontSize = size + 'px';
        var range = document.createRange(); range.selectNodeContents(clue);
        while (size > 13) {
          var cr = card.getBoundingClientRect(), tr = range.getBoundingClientRect(), inset = H <= 500 ? 2 : 8;
          if (card.scrollHeight <= card.clientHeight && tr.left >= cr.left + inset && tr.right <= cr.right - inset &&
              tr.top >= cr.top + inset && tr.bottom <= cr.bottom - inset) break;
          card.style.fontSize = (--size) + 'px';
        }
      };
      fitRoomy();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
        if (card.isConnected) { if (card.fitDayClue) card.fitDayClue(); else fitRoomy(); }
      });
    }
    else card.classList.add('sb-pic-earlier');
    UI.onTap(card, sayWord);
  }

  /* Daytime Court Boards: presentation only. Existing target sizes are retained. */
  function layoutDayCourt(B) {
    app.classList.add('sb-day-court');
    if (!starlight) {
      document.body.classList.add('sb-day-court-page');
      var bg = app.querySelector('.sb-bg');
      if (bg) bg.src = ART + 'hoops_A_background_day_court.png';
    }
    var card = app.querySelector('.sb-card');
    var board = E('', 'sb-letter-board', 0, 0, 0, 0);
    board.setAttribute('aria-hidden', 'true');
    app.insertBefore(board, card);

    var clue = app.querySelector('.sb-pic-wrap');
    var speaker = app.querySelector('.sb-speak');
    var player = app.querySelector('.sb-player');
    var friend = app.querySelector('.sb-friend');
    var tray = Array.prototype.slice.call(app.querySelectorAll('.sb-tile'));
    var socks = Array.prototype.slice.call(app.querySelectorAll('.sb-sock'));
    var slots = G.boxEls, n = slots.length, nT = tray.length;
    var bs = G.bs, ts = G.ts;
    var hoop = I('spelling-hoop', ART + 'hoop.webp', 'sb-spelling-hoop', 0, 0, 0, 0);
    var ref = W === 1280 && H === 800;
    var smallLand = isLand && (H < 520 || W < 1000);

    function put(el, x, y, w, h) {
      if (!el) return;
      el.style.left = x + 'px'; el.style.top = y + 'px';
      if (w != null) el.style.width = w + 'px';
      if (h != null) el.style.height = (h == null ? w : h) + 'px';
    }
    function rowX(cx, count, col, size, gap) {
      return cx - (count * size + (count - 1) * gap) / 2 + col * (size + gap);
    }
    function scene(cx, bottom, height, width) {
      // Place the hoop between the two friends, allowing them to stand in front of its lower sides.
      var hh = height, hw = hh * 481 / 851;
      if (hw > width * .62) { hw = width * .62; hh = hw * 851 / 481; }
      put(hoop, cx - hw / 2, bottom - hh, hw, hh);
    }

    var C, L, S, PL, FR, HP;
    var boxPos = [], tilePos = [];
    var cols = 4, courtStrip = 0;

    if (isLand && !smallLand) {
      // Desktop and large landscape tablets. Keep the approved 96 px desktop targets.
      var desk = W >= 1280 && H >= 800;
      if (desk) { bs = Math.max(bs, 96); ts = Math.max(ts, 96); }
      var ux = W / 1280, uy = H / 800;
      var compact = !ref && W < 1280;
      var left = ref ? 28 : Math.round(28 * ux);
      var right = ref ? 24 : Math.round(24 * Math.min(1, ux));
      var clueW = ref ? 430 : Math.round(430 * ux);
      var letterW = ref ? 500 : Math.max(Math.round(500 * ux), 4 * ts + 3 * 8 + 72);
      var letterX = W - right - letterW;
      var letterCx = ref ? 1004 : letterX + letterW / 2;
      var standard = n <= 4 && nT <= 8;

      if (standard) {
        var byTop = ref ? 150 : Math.max(B.contentTop + 12, 150 * uy);
        C = [left, byTop, clueW, ref ? 420 : Math.min(440, 420 * uy)];
        L = [letterX, byTop, letterW, ref ? 430 : Math.min(440, 430 * uy)];
        var bgap = ref ? 14 : 10;
        var tgap = ref ? 16 : 8;
        var slotY = ref ? 191 : byTop + 38;
        var tileGapV = ref ? 16 : 16;
        var tileY = ref ? 321 : slotY + bs + 34;
        for (var i = 0; i < n; i++) boxPos.push([rowX(letterCx, n, i, bs, bgap), slotY]);
        for (var t = 0; t < nT; t++) {
          var rr = Math.floor(t / 4), cnt = Math.min(4, nT - rr * 4);
          tilePos.push([rowX(letterCx, cnt, t % 4, ts, tgap), tileY + rr * (ts + tileGapV)]);
        }
        var neededBottom = tileY + 2 * ts + tileGapV + 35;
        if (L[1] + L[3] < neededBottom) L[3] = neededBottom - L[1];
      } else {
        // Longer words: one reading-order row of slots above both boards.
        bs = Math.max(bs, Math.min(96, Math.floor((W - 48 - (n - 1) * 8) / n)));
        var topY = Math.max(B.contentTop, ref ? 96 : B.contentTop) + 0;
        var longGap = Math.max(4, Math.min(14, Math.floor((W - 48 - n * bs) / Math.max(1, n - 1))));
        if (n * bs + (n - 1) * longGap > W - 24) {
          // Extremely wide words are wrapped only on unusually narrow screens.
          longGap = 4;
        }
        var slotRows = 1, slotCols = n;
        if (n * bs + (n - 1) * longGap > W - 24) { slotRows = 2; slotCols = Math.ceil(n / 2); }
        for (var li = 0; li < n; li++) {
          var lr = Math.floor(li / slotCols), lc = li % slotCols;
          var lcount = Math.min(slotCols, n - lr * slotCols);
          boxPos.push([rowX(W / 2, lcount, lc, bs, longGap), topY + lr * (bs + 8)]);
        }
        var boardsY = topY + slotRows * bs + (slotRows - 1) * 8 + 14;
        var rows = Math.ceil(nT / cols);
        var freeBottom = H - (ref ? 215 : Math.round(215 * uy));
        var boardH = Math.max(C ? 0 : 0, freeBottom - boardsY);
        var verticalPad = 38;
        var gapV = rows > 1 ? clamp((boardH - verticalPad * 2 - rows * ts) / (rows - 1), 6, 18) : 0;
        boardH = Math.max(boardH, verticalPad * 2 + rows * ts + (rows - 1) * gapV);
        // Wider boards are possible on large screens; keep the two boards evenly placed on either side.
        C = [left, boardsY, clueW, boardH - 10];
        L = [letterX, boardsY, letterW, boardH];
        var tileBlock = rows * ts + (rows - 1) * gapV;
        var firstTile = boardsY + (boardH - tileBlock) / 2;
        var tgLong = Math.max(6, Math.min(10, Math.floor((letterW - 84 - cols * ts) / (cols - 1))));
        for (var lt = 0; lt < nT; lt++) {
          var tr = Math.floor(lt / cols), tc = Math.min(cols, nT - tr * cols);
          tilePos.push([rowX(letterCx, tc, lt % cols, ts, tgLong), firstTile + tr * (ts + gapV)]);
        }
      }

      if (ref) {
        S = [204, 582, 74, 74];
        PL = [430, 545, 245, 245];
        FR = [705, 555, 230, 230];
        HP = [528, 214, 226, 400];
        if (!standard) S[1] = C[1] + C[3] + 12;
      } else {
        var sp = Math.max(74, speaker.offsetWidth);
        // The approved desktop speaker is 74 px; preserve larger tablet speakers.
        var midL = C[0] + C[2], midR = L[0], mid = (midL + midR) / 2;
        var centerW = midR - midL;
        S = [C[0] + (C[2] - sp) / 2, C[1] + C[3] + 12, sp, sp];
        var fsize = Math.min(245 * uy, (centerW + 190) / 2);
        var ps = Math.round(fsize), fs2 = Math.round(fsize * 230 / 245);
        PL = [mid - ps - 15 * ux, H - 10 - ps, ps, ps];
        FR = [mid + 30 * ux, H - 15 - fs2, fs2, fs2];
        var hoopH = Math.min(400 * uy, (centerW - 28) * 851 / 481);
        var hoopW = hoopH * 481 / 851;
        HP = [mid - hoopW / 2, H - 186 * uy - hoopH, hoopW, hoopH];
      }
    } else if (isLand) {
      // Short landscape phones: use the full height below the header.
      var m = 6, startY = B.contentTop + 4;
      Array.prototype.forEach.call(app.querySelectorAll('.sb-pill, .sb-home'), function (el) {
        startY = Math.max(startY, el.offsetTop + el.offsetHeight + 6);
      });
      var bottom = H - 5;
      var shortWord = n <= 4 && nT <= 8;
      var pgap = 5;
      cols = shortWord ? (nT > 6 ? 4 : 3) : 4;
      // Keep four columns when that matches a wider short-word tray.
      if (shortWord && nT > 6) cols = 4;
      var tileRows = Math.ceil(nT / cols);
      var tileGap = 6;
      var slotGap = 5;

      if (shortWord) {
        var neededW = cols * ts + (cols - 1) * tileGap;
        var neededSlots = n * bs + (n - 1) * slotGap;
        var rw = Math.max(neededW, neededSlots) + 52;
        // A three-column tray leaves more room for the court in the center.
        rw = Math.max(rw, W * .40);
        var rx = W - m - rw;
        L = [rx, startY, rw, bottom - startY];
        var block = bs + 14 + tileRows * ts + (tileRows - 1) * tileGap;
        var yy = startY + (L[3] - block) / 2;
        for (var a = 0; a < n; a++) boxPos.push([rowX(rx + rw / 2, n, a, bs, slotGap), yy]);
        for (var b = 0; b < nT; b++) {
          var br = Math.floor(b / cols), bc = Math.min(cols, nT - br * cols);
          tilePos.push([rowX(rx + rw / 2, bc, b % cols, ts, tileGap), yy + bs + 14 + br * (ts + tileGap)]);
        }
        C = [m, startY, Math.min(290, Math.max(220, (rx - 160))), 0];
      } else {
        // Long words: put all word slots in one row above the boards.
        var maxSlot = Math.floor((W - 2 * m - 24 - (n - 1) * 6) / n);
        var availableTileH = bottom - startY;
        // Preserve previous slot sizes; enlarge long-word slots when vertical space allows.
        var trialRows = Math.ceil(nT / 4);
        var budget = availableTileH - (trialRows * ts + (trialRows - 1) * tileGap + 30) - 8;
        var enlarged = Math.min(maxSlot, 76, Math.floor(budget));
        bs = Math.max(bs, enlarged);
        var sy0 = startY;
        for (var c = 0; c < n; c++) boxPos.push([rowX(W / 2, n, c, bs, 6), sy0]);
        var below = sy0 + bs + 7;
        var rw2 = Math.max(cols * ts + (cols - 1) * tileGap + 52, W * .43);
        // Use a wider five-column tray if three rows cannot fit.
        if (below + trialRows * ts + (trialRows - 1) * tileGap + 24 > bottom && nT > 8) {
          var fiveW = 6 * ts + 5 * 4 + 28;
          if (fiveW < W * .62) {
            cols = 6; tileGap = 4; rw2 = fiveW;
          } else if (5 * ts + 16 + 28 < W * .62) {
            cols = 5; tileGap = 4; rw2 = 5 * ts + 16 + 28;
          }
        }
        trialRows = Math.ceil(nT / cols);
        L = [W - m - rw2, below, rw2, bottom - below];
        var block2 = trialRows * ts + (trialRows - 1) * tileGap;
        var ty0 = below + (L[3] - block2) / 2;
        for (var d = 0; d < nT; d++) {
          var dr = Math.floor(d / cols), dc = Math.min(cols, nT - dr * cols);
          tilePos.push([rowX(L[0] + rw2 / 2, dc, d % cols, ts, tileGap), ty0 + dr * (ts + tileGap)]);
        }
        C = [m, below, Math.min(290, Math.max(210, L[0] - 150)), 0];
      }

      var spkS = speaker.offsetWidth;
      var areaTop = C[1], areaH = bottom - areaTop;
      // The clue and speaker occupy the left; the court scene sits between the boards.
      C[3] = areaH - spkS - 10;
      // Keep the clue readable without making an excessively tall board.
      C[3] = Math.min(C[3], Math.max(150, C[2] * .95));
      S = [C[0] + (C[2] - spkS) / 2, C[1] + C[3] + 8, spkS, spkS];

      var cxL = C[0] + C[2] + 4, cxR = L[0] - 4;
      var cent = (cxL + cxR) / 2, centW = cxR - cxL;
      var hH = Math.min(areaH * .62, (centW - 4) * 851 / 481);
      var hW = hH * 481 / 851;
      HP = [cent - hW / 2, areaTop + 4, hW, hH];
      var friendS = Math.min(112, Math.max(70, centW * .62));
      // Friends stand beside the base; their outer edges may extend beneath the boards.
      var lowerTop = Math.max(S[1] + S[3], L[1] + L[3]);
      PL = [cent - friendS - 2, bottom - friendS, friendS, friendS];
      var frS = Math.round(friendS * .94);
      FR = [cent + 2, bottom - frS, frS, frS];

      // If the center is narrow, stack the friends? Resolve by using the space beside the speaker.
      if (PL[0] < S[0] + S[2] + 3 || FR[0] + FR[2] > L[0]) {
        // Keep both friends within the central column when possible.
        var each = Math.floor((L[0] - (C[0] + C[2]) - 8) / 2);
        if (each >= 64) {
          PL = [cxL, bottom - each, each, each];
          FR = [cxR - each, bottom - each, each, each];
        }
      }
    } else {
      // Portrait phones and tablets: clue and court above a full-width letter board.
      var margin = ph ? 5 : 14;
      var pBottom = H - (ph ? 5 : 10);
      var pTop = B.contentTop;
      var lbW = W - 2 * margin;
      var innerW = lbW - (ph ? 44 : 96);
      cols = 4;
      var pTileGap = ph ? 6 : 8;
      if (cols * ts + (cols - 1) * pTileGap > innerW) {
        pTileGap = Math.max(3, (innerW - cols * ts) / (cols - 1));
      }
      var pRows = Math.ceil(nT / cols);
      var pSlotRows = n <= 5 ? 1 : 2;
      var pSlotCols = Math.ceil(n / pSlotRows);
      var pSlotGap = ph ? 5 : 10;

      if (n > 4) {
        var oneRow = Math.floor((innerW - (n - 1) * pSlotGap) / n);
        var twoRows = Math.floor((innerW - (Math.ceil(n / 2) - 1) * pSlotGap) / Math.ceil(n / 2));
        if (!ph && (oneRow >= 64 || n >= 9)) {
          pSlotRows = 1; pSlotCols = n;
          if (oneRow < 64) pSlotGap = 4;
          bs = Math.max(bs, Math.min(96, Math.floor((innerW - (n - 1) * pSlotGap) / n)));
        } else {
          // Wrapping gives long words larger slots than a single narrow row.
          pSlotRows = 2; pSlotCols = Math.ceil(n / 2);
          var verticalRoom = pBottom - pTop;
          var fixed = pRows * ts + (pRows - 1) * pTileGap + (ph ? 300 : 520);
          var byHeight = Math.floor((verticalRoom - fixed) / 2);
          bs = Math.max(bs, Math.min(twoRows, ph ? 56 : 100, Math.max(bs, byHeight)));
        }
      }
      if (n === 5 && ph) {
        // Five slots in one row remain smaller on a phone.
        var five = Math.floor((innerW - 4 * pSlotGap) / 5);
        if (five < 56) {
          pSlotRows = 2; pSlotCols = 3;
          bs = Math.max(bs, 56);
        }
      }
      pSlotCols = Math.ceil(n / pSlotRows);

      var pPadY = ph ? 27 : 44;
      var separation = ph ? 10 : 18;
      var vTileGap = pTileGap;
      var lbH = pPadY * 2 + pSlotRows * bs + (pSlotRows - 1) * pSlotGap + separation +
        pRows * ts + (pRows - 1) * vTileGap;
      // Reserve room for the clue, speaker and court.
      var minUpper = ph ? 270 : 410;
      if (pBottom - lbH - pTop < minUpper) {
        // Tighten gaps before touching any target size.
        pPadY = ph ? 23 : 38;
        vTileGap = ph ? 5 : 10;
        separation = ph ? 7 : 12;
        lbH = pPadY * 2 + pSlotRows * bs + (pSlotRows - 1) * pSlotGap + separation +
          pRows * ts + (pRows - 1) * vTileGap;
      }
      L = [margin, pBottom - lbH, lbW, lbH];
      for (var pi = 0; pi < n; pi++) {
        var pr = Math.floor(pi / pSlotCols);
        var pc = Math.min(pSlotCols, n - pr * pSlotCols);
        boxPos.push([rowX(W / 2, pc, pi % pSlotCols, bs, pSlotGap), L[1] + pPadY + pr * (bs + pSlotGap)]);
      }
      var pTileY = L[1] + pPadY + pSlotRows * bs + (pSlotRows - 1) * pSlotGap + separation;
      for (var pt = 0; pt < nT; pt++) {
        var ptr = Math.floor(pt / cols), ptc = Math.min(cols, nT - ptr * cols);
        tilePos.push([rowX(W / 2, ptc, pt % cols, ts, pTileGap), pTileY + ptr * (ts + vTileGap)]);
      }

      var upperBottom = L[1] - (ph ? 8 : 14);
      var upperH = upperBottom - pTop;
      var pSp = speaker.offsetWidth;

      if (!ph) {
        // Tablet: clue board on the left, speaker directly beneath; court on the right.
        var cwP = Math.round(W * .50);
        var chP = Math.min(upperH - pSp - 12, cwP * .95);
        C = [margin, pTop, cwP, chP];
        S = [C[0] + (cwP - pSp) / 2, C[1] + chP + 10, pSp, pSp];
        var sceneL = margin + cwP + 8, sceneR = W - margin;
        var sceneW = sceneR - sceneL, sceneC = (sceneL + sceneR) / 2;
        var phH = Math.min(upperH * .78, sceneW * .66 * 851 / 481);
        var phW = phH * 481 / 851;
        HP = [sceneC - phW / 2, upperBottom - phH - upperH * .14, phW, phH];
        var friendP = Math.min(sceneW * .50, upperH * .48, 220);
        PL = [sceneL, upperBottom - friendP, friendP, friendP];
        FR = [sceneR - friendP, upperBottom - friendP, friendP, friendP];
      } else {
        // Phone: a wide clue board keeps the clue readable. The speaker sits directly below it;
        // the hoop and friends share the scene area to either side and below.
        var reserve = Math.max(pSp + 8, 112);
        var phoneClueH = Math.min(230, upperH - reserve);
        // Leave a separate court strip beneath the speaker on phones.
        courtStrip = clamp(upperH * .32, 78, 132);
        if (upperH >= 390) phoneClueH = Math.min(210, upperH - pSp - 8 - courtStrip - 8);
        else courtStrip = 0;

        if (courtStrip > 0) {
          var cluePW = Math.min(W - 2 * margin, 320);
          C = [(W - cluePW) / 2, pTop, cluePW, phoneClueH];
          S = [(W - pSp) / 2, pTop + phoneClueH + 6, pSp, pSp];
          var courtTop = S[1] + pSp + 3;
          // Combine leftover space into the court.
          var courtH = upperBottom - courtTop;
          var hoopPhoneH = Math.min(Math.max(60, courtH - 12), 140);
          // The hoop is centered in the court strip.
          var hpW2 = hoopPhoneH * 481 / 851;
          HP = [W / 2 - hpW2 / 2, upperBottom - hoopPhoneH, hpW2, hoopPhoneH];
          var fp2 = Math.min(courtH + 8, 126);
          PL = [W / 2 - hpW2 / 2 - fp2 + 8, upperBottom - fp2, fp2, fp2];
          FR = [W / 2 + hpW2 / 2 - 8, upperBottom - fp2, fp2, fp2];
        } else {
          // Compact portrait: full-width clue, with the speaker and court below it.
          var cwC = W - 2 * margin;
          var roomC = Math.min(150, Math.max(100, upperH * .43));
          var chC = upperH - roomC - 8;
          C = [margin, pTop, cwC, chC];
          var rowTop = pTop + chC + 8;
          var rowH = upperBottom - rowTop;
          S = [margin + 8, rowTop, pSp, pSp];
          var leftC = S[0] + pSp + 8, rightC = W - margin;
          var midC = (leftC + rightC) / 2, widthC = rightC - leftC;
          var hh3 = Math.min(rowH, 160);
          var hw3 = hh3 * 481 / 851;
          HP = [midC - hw3 / 2, upperBottom - hh3, hw3, hh3];
          var f3 = Math.min(rowH, (widthC - hw3) / 2 + 12, 130);
          PL = [midC - hw3 / 2 - f3 + 10, upperBottom - f3, f3, f3];
          FR = [midC + hw3 / 2 - 10, upperBottom - f3, f3, f3];
        }
      }
    }

    app.classList.toggle('sb-day-portrait', !isLand);
    app.classList.toggle('sb-day-long', isLand && (n > 4 || nT > 8));
    app.classList.toggle('sb-day-compact', !isLand && ph && !courtStrip);
    put(clue, C[0], C[1], C[2], C[3]);
    if (clue) clue.classList.toggle('sb-day-reference', isLand && !smallLand);
    put(board, L[0], L[1], L[2], L[3]);
    put(speaker, S[0], S[1], S[2], S[3]);
    put(player, PL[0], PL[1], PL[2], PL[3]);
    put(friend, FR[0], FR[1], FR[2], FR[3]);
    put(hoop, HP[0], HP[1], HP[2], HP[3]);
    friend.src = A.ROOT + 'assets/picnic/friends/banana/front_512.webp';

    G.bs = bs; G.ts = ts;
    slots.forEach(function (el, idx) {
      put(el, boxPos[idx][0], boxPos[idx][1], bs, bs);
      el.style.fontSize = Math.round(bs * .66) + 'px';
    });
    tray.forEach(function (el, idx) {
      put(el, tilePos[idx][0], tilePos[idx][1], ts, ts);
      put(socks[idx], tilePos[idx][0], tilePos[idx][1], ts, ts);
      el.style.fontSize = Math.round(ts * .62) * (el.classList.contains('sb-finish') ? .42 : 1) + 'px';
      if (el.classList.contains('sb-finish')) el.style.fontSize = Math.max(12, Math.round(Math.round(ts * .62) * .42)) + 'px';
    });

    // Re-fit the clue for its new board dimensions.
    var clueText = clue && clue.querySelector('span:not(.sb-ending-chip)');
    if (clue && clueText) {
      var hasPic = !!clue.querySelector('img, strong');
      var font = clamp(Math.round(Math.min(C[2], 430) * (hasPic ? .065 : .075)), 14, 27);
      clue.style.fontSize = font + 'px';
      clueText.style.fontSize = '';
      // Keep a short clue on one line when a small font adjustment is enough.
      var mainWidth = isLand ? Math.min(C[2] - 70, C[2] * .88) : C[2] * .82;
      if (isLand && C[2] >= 380 && clueText.textContent.length <= 30) {
        var measure = document.createRange();
        measure.selectNodeContents(clueText);
        var initialFont = font;
        clueText.style.whiteSpace = 'nowrap';
        while (font > 18 && measure.getBoundingClientRect().width > mainWidth) clue.style.fontSize = (--font) + 'px';
        clueText.style.whiteSpace = '';
        if (font <= 18) { font = initialFont; clue.style.fontSize = font + 'px'; }
      }
      var inset = ph ? 10 : 22;
      function clueFits() {
        var range = document.createRange(); range.selectNodeContents(clueText);
        var cr = clue.getBoundingClientRect(), tr2 = range.getBoundingClientRect();
        return clue.scrollHeight <= clue.clientHeight + 1 &&
          tr2.left >= cr.left + inset * .5 && tr2.right <= cr.right - inset * .5 &&
          tr2.top >= cr.top + inset * .5 && tr2.bottom <= cr.bottom - inset * .65;
      }
      while (font > 12 && !clueFits()) clue.style.fontSize = (--font) + 'px';
      clue.fitDayClue = function () {
        // Refit within the new board after the rounded web font finishes loading.
        font = parseFloat(clue.dataset.dayFont || clue.style.fontSize);
        clue.style.fontSize = font + 'px';
        while (font > 12 && !clueFits()) clue.style.fontSize = (--font) + 'px';
      };
      clue.dataset.dayFont = String(font);
    }
  }

  function renderSpell() {
    G.view = 'spell';
    var W0 = G.W, word = W0.w, n = G.box.length;
    var B = base({ soft: true, gold: !!W0.bonus, challenge: !!W0.bonus }), cy = B.contentTop;
    G.barMeta = B;
    var cm = isLand ? clamp(Math.round(W * 0.014), 8, 22) : v(8, 26);
    var cx0 = cm, cw = W - 2 * cm, ch = H - cy - cm;
    E('card', 'sb-card', cx0, cy, cw, ch);

    G.doneTile = null;
    const tray = W0.shortLength ? G.letters.concat('Done') : G.letters;
    var nT = tray.length, cols = 4, tRows = Math.max(2, Math.ceil(nT / cols));
    G.boxEls = []; G.tileEls = [];

    if (isLand) {
      // Landscape two-column layout: left = picture + speaker + chosen player & Peel; right = single-row boxes + tile tray
      var padX = clamp(Math.round(cw * 0.024), 12, 28), padY = clamp(Math.round(ch * 0.045), 10, 24);
      var leftW = Math.round((cw - 3 * padX) * 0.40);
      var rightX = cx0 + padX + leftW + padX;
      var rightW = cw - 3 * padX - leftW;
      var leftCx = cx0 + padX + leftW / 2;

      // Left column: picture + speaker at top, chosen player + Peel at bottom
      var spk = clamp(Math.round(ch * 0.16), 44, 78);
      var charH = clamp(Math.round(ch * 0.34), 76, 170);
      var picAvailH = ch - padY * 2 - charH - 10;
      var picS = clamp(Math.min(leftW - spk * 0.65, picAvailH), 84, 280);
      var picY = cy + padY + Math.max(0, (picAvailH - picS) / 2);
      wordCard(W0.o, cx0 + padX, picY - 5, leftW - spk - 8, picS + 10);
      var sk = E('speaker', 'sb-speak', cx0 + padX + leftW - spk, picY + picS / 2 - spk / 2, spk, spk, SPK, null, 'button');
      sk.setAttribute('aria-label', 'Hear the word again'); UI.onTap(sk, sayWord);

      var plS = Math.min(charH, Math.round(leftW * 0.48));
      var peS = Math.round(plS * 0.90);
      var charY = cy + ch - padY - plS + 4;
      var plX = leftCx - plS - 4;
      var peX = leftCx + 4;
      addPlayer(Math.max(cx0 + padX, plX), charY, plS, 'idle');
      var fi = I('friend', BAN + 'front_512.webp', 'sb-friend', Math.min(cx0 + padX + leftW - peS, peX), cy + ch - padY - peS + 4, peS, peS);
      fi.setAttribute('data-pose', 'front');

      // Right column: single-row letter boxes on top, tile tray below
      var boxFit = fitSingleRowBoxes(n, rightW - 8, clamp(Math.round(ch * 0.24), 48, 96), clamp(Math.round(rightW * 0.022), 6, 14));
      var bs = boxFit.bs, bg2 = boxFit.bg2;
      var tg = clamp(Math.round(ch * 0.028), 6, 16);
      var maxTsW = Math.floor((rightW - (cols - 1) * tg) / cols);
      var trayAvailH = ch - padY * 2 - bs - clamp(Math.round(ch * 0.06), 14, 34);
      var maxTsH = Math.floor((trayAvailH - (tRows - 1) * tg) / tRows);
      var ts = clamp(Math.min(maxTsW, maxTsH), 40, 96);
      var trayH = tRows * ts + (tRows - 1) * tg;
      var totalRightH = bs + clamp(Math.round(ch * 0.06), 14, 34) + trayH;
      var rightTop = cy + Math.max(padY, Math.floor((ch - totalRightH) / 2));
      var rightCx = rightX + rightW / 2;
      var x0 = rightCx - (n * bs + (n - 1) * bg2) / 2;
      G.bs = bs; G.ts = ts;
      for (var i = 0; i < n; i++) {
        var b = E('box', 'sb-box', x0 + i * (bs + bg2), rightTop, bs, bs, '', null, 'button');
        b.style.fontSize = Math.round(bs * 0.66) + 'px'; b.setAttribute('data-i', i);
        (function (bi) { UI.onTap(b, function () { tapBox(bi); }); })(i);
        G.boxEls.push(b);
      }
      var ty = rightTop + bs + clamp(Math.round(ch * 0.06), 14, 34);
      tray.forEach(function (l, ti) {
        var rowN = Math.min(cols, nT - Math.floor(ti / cols) * cols);
        var rx0 = rightCx - (rowN * ts + (rowN - 1) * tg) / 2;
        var x = rx0 + (ti % cols) * (ts + tg), y = ty + Math.floor(ti / cols) * (ts + tg);
        E('', 'sb-sock', x, y, ts, ts);
        var t = E('tile', 'sb-tile', x, y, ts, ts, l, null, 'button');
        t.style.fontSize = Math.round(ts * 0.62) + 'px'; t.setAttribute('data-ti', ti); t.setAttribute('aria-label', 'Letter ' + l);
        if (l === 'Done') bindFinish(t);
        else { bindTile(t, ti); G.tileEls.push(t); }
      });
    } else {
      // Portrait layout (phones & iPad portrait): picture + chosen player (left) + speaker & Peel (right), 1-row boxes, tile tray
      var padX2 = v(12, 30), inner = cw - 2 * padX2;
      var tg2 = v(10, 20), ts2 = Math.max(54, Math.floor((inner - 3 * tg2) / 4));
      var boxFit2 = fitSingleRowBoxes(n, cw - 2 * v(10, 24), Math.min(v(68, 110), ts2), v(9, 16));
      var bs2 = boxFit2.bs, bg2p = boxFit2.bg2;
      var spk2 = clamp(Math.round(v(62, 96)), 52, 98);
      var picS2 = ph ? Math.min(cw * 0.50, v(200)) : Math.min(280 * W / 768, 300);
      var charRowH = ph ? clamp(Math.round(v(104)), 82, 128) : clamp(Math.round(v(0, 164)), 120, 184);
      var trayH2 = tRows * ts2 + (tRows - 1) * tg2;
      var topBlockH = ph ? (picS2 + Math.round(charRowH * 0.86)) : Math.max(picS2, charRowH);
      var needH = topBlockH + bs2 + trayH2 + v(42, 64);
      if (needH > ch) {
        var shrink = needH - ch;
        var picMin = v(96, 140);
        var takePic = Math.min(Math.max(0, picS2 - picMin), shrink);
        picS2 -= takePic; shrink -= takePic;
        if (shrink > 0 && ph) {
          var takeChar = Math.min(Math.max(0, charRowH - 72), shrink);
          charRowH -= takeChar; shrink -= takeChar;
        }
        if (shrink > 0) {
          var roomT = ch - (ph ? picS2 + Math.round(charRowH * 0.84) : Math.max(picS2, charRowH)) - bs2 - v(34, 48);
          var tsFit = Math.floor((roomT - (tRows - 1) * tg2) / tRows);
          if (tsFit < ts2) { ts2 = Math.max(44, tsFit); tg2 = Math.min(tg2, Math.max(6, Math.round(ts2 * 0.14))); trayH2 = tRows * ts2 + (tRows - 1) * tg2; }
        }
      }
      topBlockH = ph ? (picS2 + Math.round(charRowH * 0.84)) : Math.max(picS2, charRowH);
      var free = Math.max(16, ch - topBlockH - bs2 - trayH2);
      var gp = Math.max(6, free / 4);
      var py = cy + gp, cxm = W / 2;

      var clueWidth = ph ? cw * 0.84 : picS2 + 10;
      wordCard(W0.o, cxm - clueWidth / 2, py - 6, clueWidth, picS2 + 12);


      var plSize = ph ? Math.round(charRowH * 0.96) : Math.round(charRowH * 1.02);
      var peSize = Math.round(plSize * 0.88);
      if (ph) {
        var bandY = py + picS2 + Math.round(gp * 0.15);
        addPlayer(cx0 + v(10), bandY + charRowH * 0.84 - plSize, plSize, 'idle');
        var sk2 = E('speaker', 'sb-speak', cxm - spk2 / 2, bandY + (charRowH * 0.80 - spk2) / 2, spk2, spk2, SPK, null, 'button');
        sk2.setAttribute('aria-label', 'Hear the word again'); UI.onTap(sk2, sayWord);
        var fi2 = I('friend', BAN + 'front_512.webp', 'sb-friend', cx0 + cw - peSize - v(8), bandY + charRowH * 0.84 - peSize, peSize, peSize);
        fi2.setAttribute('data-pose', 'front');
      } else {
        addPlayer(cx0 + v(0, 22), py + picS2 / 2 - plSize / 2 + 8, plSize, 'idle');
        // Tablet portrait: stack Peel above the speaker in the right-hand space.
        var rightStart = cxm + picS2 / 2 + 5, rightEnd = cx0 + cw - v(0, 16);
        var rightCenter = (rightStart + rightEnd) / 2;
        var speakerY3 = py + picS2 - spk2 + 4;
        var friendSize3 = Math.max(40, Math.min(peSize, Math.floor(rightEnd - rightStart), Math.floor(speakerY3 - (py - 6) - 12)));
        var fi3 = I('friend', BAN + 'front_512.webp', 'sb-friend', rightCenter - friendSize3 / 2, py - 6, friendSize3, friendSize3);
        fi3.setAttribute('data-pose', 'front');
        var sk3 = E('speaker', 'sb-speak', rightCenter - spk2 / 2, speakerY3, spk2, spk2, SPK, null, 'button');
        sk3.setAttribute('aria-label', 'Hear the word again'); UI.onTap(sk3, sayWord);
      }

      var by = py + topBlockH + gp, x0p = cxm - (n * bs2 + (n - 1) * bg2p) / 2;
      G.bs = bs2; G.ts = ts2;
      for (var j = 0; j < n; j++) {
        var bp = E('box', 'sb-box', x0p + j * (bs2 + bg2p), by, bs2, bs2, '', null, 'button');
        bp.style.fontSize = Math.round(bs2 * 0.66) + 'px'; bp.setAttribute('data-i', j);
        (function (bi) { UI.onTap(bp, function () { tapBox(bi); }); })(j);
        G.boxEls.push(bp);
      }
      var ty2 = by + bs2 + gp;
      var maxTy = cy + ch - v(8, 14) - trayH2;
      if (ty2 > maxTy) ty2 = Math.max(by + bs2 + 6, maxTy);
      tray.forEach(function (l, ti) {
        var rowN = Math.min(cols, nT - Math.floor(ti / cols) * cols);
        var rx0 = cxm - (rowN * ts2 + (rowN - 1) * tg2) / 2;
        var x = rx0 + (ti % cols) * (ts2 + tg2), y = ty2 + Math.floor(ti / cols) * (ts2 + tg2);
        E('', 'sb-sock', x, y, ts2, ts2);
        var t = E('tile', 'sb-tile', x, y, ts2, ts2, l, null, 'button');
        t.style.fontSize = Math.round(ts2 * 0.62) + 'px'; t.setAttribute('data-ti', ti); t.setAttribute('aria-label', 'Letter ' + l);
        if (l === 'Done') bindFinish(t);
        else { bindTile(t, ti); G.tileEls.push(t); }
      });
    }
    layoutDayCourt(B);
    var restoredEnding = W0.hint && !W0.bonus && W0.o ? K.endingHint(W0.o) : null;
    if (restoredEnding) showEndingChip(restoredEnding.chip);
    renderStreakPill(B);
    updateSpell();
  }

  // A long and short sound-alike share the same tray. Either can be submitted
  // without first checking if the letters typed so far form the requested word.
  function canFinishShort() {
    const n = G.W.shortLength;
    return n && !G.busy && firstEmpty() === n && G.box.slice(n).every(x => x == null);
  }
  function finishShort() {
    if (!canEdit() || !canFinishShort()) return;
    G.busy = true;
    G.W.elapsed = G.W.clock?.();
    updateSpell();
    wait(360).then(checkWord);
  }
  function bindFinish(t) {
    G.doneTile = t;
    t.removeAttribute('data-ti');
    t.setAttribute('data-k', 'finish');
    t.setAttribute('aria-label', 'Check my word');
    t.style.fontSize = Math.max(12, Math.round(parseFloat(t.style.fontSize)*0.42))+'px';
    t.classList.add('sb-finish');
    UI.onTap(t, finishShort);
  }

  function updateSpell() {
    if (G.view !== 'spell' || !G.boxEls) return;
    if (G.doneTile) G.doneTile.disabled = !canFinishShort();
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
    G.W.started=true;
    if (bi == null) bi = G.sel >= 0 && G.box[G.sel] == null ? G.sel : firstEmpty();
    if (bi < 0) return false;
    if (G.box[bi] != null) { G.used[G.box[bi]] = false; G.box[bi] = null; }
    G.box[bi] = ti; G.used[ti] = true; G.sel = nextEmptyAfter(bi);
    G.log.push({ ev: 'place', ti: ti, bi: bi, how: how || 'tap' });
    sfx('pop');
    if (how !== 'drag') flyTile(ti, bi);
    if (G.W.hint) say([K.letterPart(G.letters[ti])], 'tap');
    if (firstEmpty() < 0) { G.busy = true; G.W.elapsed=G.W.clock?.(); updateSpell(); wait(360).then(checkWord); return true; }
    pulseCharacters('happy', 'happy', 'nod', 380);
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
    var f = E('', 'sb-tile fly', t.offsetLeft, t.offsetTop, G.ts, G.ts, G.letters[ti]); f.style.fontSize = Math.round(G.ts * 0.62) + 'px';
    var dx = b.offsetLeft - t.offsetLeft + (G.bs - G.ts) / 2, dy = b.offsetTop - t.offsetTop + (G.bs - G.ts) / 2, sc = G.bs / G.ts;
    var an = f.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 0.4 }], { duration: FAST ? 40 : 190, easing: 'ease-out' });
    an.onfinish = function () { f.remove(); }; setTimeout(function () { if (f.parentNode) f.remove(); }, 380);
  }
  /* tile: a tap places it; a drag (>10px) carries it to a box */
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
        drag.moved = true; var g = E('drag', 'sb-tile drag', t.offsetLeft, t.offsetTop, G.ts, G.ts, G.letters[ti]); g.style.fontSize = Math.round(G.ts * 0.62) + 'px'; drag.ghost = g; t.classList.add('gone');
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
    t.addEventListener('click', function (e) { if (e.detail === 0) placeTile(ti, null, 'key'); });
  }
  function boxAt(x, y) {
    var best = -1, bd = 1e9, pad = 16;
    (G.boxEls || []).forEach(function (b, i) {
      var r = b.getBoundingClientRect();
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) { var d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < bd) { bd = d; best = i; } }
    });
    return best;
  }
  function sayWord() {
    if (!G.W) return;
    G.W.replayed=true;
    G.W.clock=null;
    var sk = app.querySelector('.sb-speak');
    if (sk) { sk.classList.remove('talk'); void sk.offsetWidth; sk.classList.add('talk'); }
    var parts = [K.wordPart(G.W.w)].concat(K.cluePart(G.W.o));
    if (G.W.hint && G.view === 'spell') { var si = G.sel >= 0 && G.box[G.sel] == null ? G.sel : firstEmpty(); if (si >= 0) parts.push(K.letterPart(G.W.w[si])); }
    G.log.push({ ev: 'say', w: G.W.w, n: parts.length });
    return say(parts, 'listen');
  }
  function cardBanner(text, gold) {
    var bx = G.boxEls[0], h = isLand ? clamp(Math.round(H * 0.12), 40, 62) : v(50, 72);
    var bn = E('note', 'sb-banner in sb-note' + (gold ? ' gold' : ''), 0, 0, null, h, A.esc(text));
    bn.style.fontSize = (isLand ? clamp(Math.round(h * 0.48), 18, 30) : v(22, 36)) + 'px';
    bn.style.maxWidth = (W - 2 * v(14, 30)) + 'px'; bn.style.whiteSpace = 'normal'; bn.style.textAlign = 'center';
    var topY = bx ? Math.max(G.barMeta.contentTop + 8, bx.offsetTop - h - 10) : H * 0.42;
    bn.style.left = Math.round((W - bn.offsetWidth) / 2) + 'px';
    bn.style.top = Math.round(topY) + 'px';
    if (app.classList.contains('sb-day-court')) placeDayBanner(bn);
    return bn;
  }
  function shotBridgeBanner(text, gold) {
    var ballSrc = ART + (gold ? 'ball_gold_plain.webp' : 'ball.webp');
    var fs = isLand ? clamp(Math.round(H * 0.062), 18, 34) : v(24, 38);
    var bn = E('bridge', 'sb-bridge', 0, 0, null, null, '<img src="' + ballSrc + '" alt="" draggable="false"><span>' + A.esc(text) + '</span>');
    bn.style.fontSize = fs + 'px';
    bn.style.left = Math.round((W - bn.offsetWidth) / 2) + 'px';
    var bx = G.boxEls && G.boxEls[0];
    var y = bx ? Math.max(G.barMeta.contentTop + 10, bx.offsetTop - bn.offsetHeight - 12) : H * 0.42;
    bn.style.top = Math.round(y) + 'px';
    if (app.classList.contains('sb-day-court')) placeDayBanner(bn);
    return bn;
  }
  /* Feedback sits in the open area above the two boards, or over the upper court scene. */
  function placeDayBanner(bn) {
    var clue = app.querySelector('.sb-pic-wrap');
    if (!clue) return;
    // Temporary feedback stays inside the clue board, clear of letters, tiles and the speaker.
    var insetX = Math.max(18, clue.offsetWidth * .09);
    var insetY = Math.max(18, clue.offsetHeight * .13);
    bn.style.width = Math.round(clue.offsetWidth - 2 * insetX) + 'px';
    bn.style.boxSizing = 'border-box';
    bn.style.padding = '3px 10px';
    bn.style.whiteSpace = 'normal';
    bn.style.borderRadius = '18px';
    bn.style.height = 'auto';
    bn.style.minHeight = '0';
    var size = parseFloat(bn.style.fontSize) || 20;
    size = Math.min(size, isLand && H < 520 ? 18 : 28);
    bn.style.fontSize = size + 'px';
    bn.style.lineHeight = '1.15';
    var available = clue.offsetHeight - 2 * insetY;
    while (size > 13 && bn.offsetHeight > available) bn.style.fontSize = (--size) + 'px';
    var minH = Math.min(available, H < 520 ? 38 : 52);
    bn.style.minHeight = minH + 'px';
    // For a wrong answer the clue remains visible above the feedback when there is room.
    var y = clue.offsetTop + clue.offsetHeight - insetY - bn.offsetHeight;
    // Small clue boards cannot hold both the clue and feedback. Show only the feedback until it is removed.
    var overlaps = false;
    var clueRect = clue.getBoundingClientRect();
    var scale = clue.offsetHeight ? clueRect.height / clue.offsetHeight : 1;
    var feedbackTop = clueRect.top + (y - clue.offsetTop) * scale;
    clue.querySelectorAll(':scope > img, :scope > span').forEach(function (el) {
      if (getComputedStyle(el).display === 'none') return;
      var a = el.getBoundingClientRect();
      if (a.width && a.height && a.bottom > feedbackTop - 4 * scale) overlaps = true;
    });
    bn.classList.toggle('sb-day-feedback-only', overlaps);
    if (overlaps) y = clue.offsetTop + (clue.offsetHeight - bn.offsetHeight) / 2;
    bn.style.left = Math.round(clue.offsetLeft + insetX) + 'px';
    bn.style.top = Math.round(y) + 'px';
  }
  function burstBoxes() {
    if (!G.boxEls || !G.boxEls.length) return;
    var first = G.boxEls[0], last = G.boxEls[G.W.w.length - 1];
    var cx = (first.offsetLeft + last.offsetLeft + last.offsetWidth) / 2;
    var cy = first.offsetTop + first.offsetHeight / 2;
    var rw = (last.offsetLeft + last.offsetWidth - first.offsetLeft) * 0.55;
    [[-1, -0.7], [1, -0.7], [-0.45, -1.0], [0.45, -1.0], [0, 0.9]].forEach(function (q, i) {
      spark(cx + q[0] * rw, cy + q[1] * first.offsetHeight * 0.7, isLand ? clamp(Math.round(H * 0.025), 8, 14) : v(10, 14), i % 2 ? '#ffe58a' : '#fff');
    });
  }
  function checkWord() {
    var W0 = G.W, R = G.R, got = G.box.map(function (ti) { return G.letters[ti]; }).join(''), ok = got === W0.w;
    A.PracticeEvidence?.record(P, 'hoops', 'spelling', W0.w, ok, {
      choice: got, level: W0.stage || W0.o.stage, retry: W0.hint, help: W0.hint, clock:()=>W0.elapsed??null
    });
    if (W0.shortLength) {
      G.boxEls.forEach((b,i) => { if (i >= W0.w.length && (ok || i >= got.length)) b.hidden = true; });
    }
    G.log.push({ ev: 'check', w: W0.w, got: got, ok: ok });
    if (ok) {
      G.boxEls.forEach(function (b, i) { b.classList.remove('next'); setTimeout(function () { b.classList.add('good'); }, FAST ? 0 : i * 65); });
      sfx('yay');
      setMood('cheer', 'cheering', 'cheer');
      burstBoxes();
      var res = K.wordDone(P, R, W0, true); A.Store.save();
      var earnsShot = !!(W0.bonus || res.shot);
      if (earnsShot) {
        refreshTopPills({ pending: true, gold: !!W0.bonus, popIdx: W0.bonus ? null : R.shots.length });
        shotBridgeBanner(W0.bonus ? 'Bonus shot unlocked!' : 'Free throw time!', !!W0.bonus);
        say([pickOne(['fb_great_job', 'fb_you_got_it', 'fb_super', 'fb_hooray']), { text: W0.bonus ? 'Bonus shot!' : 'Time to shoot!' }], 'chatter');
      } else {
        refreshTopPills({});
        if (!W0.bonus && R.shots.length < shotCount(R)) {
          const left=R.perShot-R.correct%R.perShot;
          if(R.goal-R.idx>=left)cardBanner('Great! '+left+' more for a shot!');
        }
        say([pickOne(['fb_great_job', 'fb_you_got_it', 'fb_super', 'fb_hooray'])], 'chatter');
      }
      return wait(earnsShot ? 1250 : 1050).then(function () {
        if (W0.bonus) return startShot(true);
        if (res.shot) return startShot(false);
        return nextWord();
      });
    }
    // a miss: never a penalty
    G.boxEls.forEach(function (b, i) { b.classList.remove('next'); if (G.letters[G.box[i]] !== W0.w[i]) b.classList.add('bad'); });
    sfx('soft');
    setMood('wink', 'oops', 'wobble');
    var later = !W0.hint && !W0.bonus && R.idx < R.goal - 1, res2 = K.wordDone(P, R, W0, false); A.Store.save();
    refreshTopPills({});
    const stage=W0.stage || W0.o.stage;
    const focus=stage===1 && !W0.hint && A.PracticeEvidence?.soundFocus(P,'Spell');
    const pattern=!W0.hint && K.chunkFocus(P,stage);
    let cue=K.chunkCue(W0.w,got,stage,pattern) || K.spellingCue(W0.w,got,stage);
    if(focus && A.PracticeEvidence.contrastIndex(W0.w,got,-1)===focus.index &&
        W0.w[focus.index]===focus.letter){
      const letter=focus.letter.toUpperCase();
      const anchor={a:'cat',e:'bed',i:'pig',o:'hot',u:'sun'}[focus.letter];
      if(focus.index===1 && anchor!==W0.w)cue=letter+' as in '+anchor;
      if(focus.index!==1)cue=(focus.index===0?'Start with ':'End with ')+letter;
    }
    if (later) {
      const diff=Array.from(W0.w, (letter,i)=>letter===got[i] ? -1 : i).filter(i=>i>=0);
      const note=cardBanner(cue);
      note.classList.add('sb-note-coach');
      note.setAttribute('role','status');
      return wait(600).then(function(){
        if(G.W!==W0 || G.view!=='spell')return;
        G.boxEls.forEach((b,i)=>{ if(i>=W0.w.length)b.hidden=true; });
        diff.forEach(function(i){
          const box=G.boxEls[i];
          if (!box) return;
          box.classList.remove('bad');
          box.classList.add('show');
          box.textContent=W0.w[i];
          box.setAttribute('aria-label','Box '+(i+1)+', corrected to '+W0.w[i]);
        });
        say([K.wordPart(W0.w)],'prompt');
        return wait(1400).then(function(){ if(G.W===W0 && G.view==='spell')return nextWord(); });
      });
    }
    return wait(650).then(function () {
      G.boxEls.forEach(function (b, i) { b.hidden=i>=W0.w.length; b.classList.remove('bad'); b.classList.add('show'); b.textContent = W0.w[i] || ''; });
      var cn2 = cardBanner(cue); cn2.classList.add('sb-note-coach'); cn2.setAttribute('role','status'); return say(['bonus_wrong', K.wordPart(W0.w)], 'prompt');
    }).then(function () { return wait(1550); }).then(function () { return W0.bonus ? endRound() : nextWord(); });
  }

  /* ================= SHOT FAMILY ================= */
  function grad(dir, sp) {
    var a = 0.5 - sp.g / 2, b = 0.5 + sp.g / 2, y1 = Math.max(0, a - sp.y), c = '#ff9db0', P1 = function (x) { return (x * 100).toFixed(2) + '%'; };
    return 'linear-gradient(' + dir + ',' + c + ' 0 ' + P1(y1) + ',#ffd84d ' + P1(y1) + ' ' + P1(a) + ',#4fcf7f ' + P1(a) + ' ' + P1(b) + ',#ffd84d ' + P1(b) + ' ' + P1(1 - y1) + ',' + c + ' ' + P1(1 - y1) + ' 100%)';
  }
  function addSweetSpot(bar, vertical, barW) {
    var sw = document.createElement('div');
    sw.className = 'sb-sweet';
    if (vertical) {
      sw.style.left = '-4px'; sw.style.right = '-4px'; sw.style.height = '6px';
      sw.style.top = 'calc(50% - 3px)';
    } else {
      sw.style.top = '-4px'; sw.style.bottom = '-4px'; sw.style.width = '6px';
      sw.style.left = 'calc(50% - 3px)';
    }
    bar.appendChild(sw);
  }

  // S: aim | make | near | miss. o: { pending, popIdx, banner, sub, gold }
  function renderShot(S, o) {
    o = o || {}; G.view = 'shot'; G.shotS = S;
    var gold = G.gold, money = !!(gold || G.moneyball), hot = G.shotStreak >= 2, sp = G.sp;
    var B = base({ gold: gold, noPips: gold, pending: o.pending, popIdx: o.popIdx }), contentTop = B.contentTop, backY = B.backY;
    // Anchor the painted baseline under the hoop instead of cropping it off on wide screens.
    if (isLand) {
      var court = app.querySelector('[data-k=bg]');
      court.style.top = Math.round(H * .65 - court.offsetHeight * .623) + 'px';
    }
    G.barMeta = B;
    var hoopImg = (gold || money) ? 'hoop_gold.webp' : 'hoop.webp', HR = (gold || money) ? 857 / 482 : 851 / 481;
    var isAim = S === 'aim';
    var L = G.lock, zv = L.v != null ? K.zoneOf(L.v, sp) : null, za = L.a != null ? K.zoneOf(L.a, sp) : null;
    var vActive = isAim && L.v == null, aActive = isAim && L.v != null && L.a == null;

    var barW, mk, sd, bd, hcx, hx, hy, hw, hh, hBase, vx, vy, vh, ax, ay, aw, D, ballX, ballY, labelTop, lh, bnH;
    var plX, plY, plS, fxx, fyy, fs;

    if (isLand) {
      // Free throw from the child's viewpoint. Keep both meters outside the shot lane.
      bnH = clamp(Math.round(H * .09), 32, 56);
      barW = clamp(Math.round(H * .084), 30, 52);
      mk = Math.round(barW * 1.28);
      sd = clamp(Math.round(barW * .72), 24, 40);
      bd = clamp(Math.round(barW * .56), 21, 34);
      hcx = W / 2;
      hBase = Math.round(H * .665);
      hy = contentTop + (gold ? bnH + 4 : (G.moneyball || G.finalShot ? 34 : 0));
      hh = hBase - hy; hw = hh / HR; hx = hcx - hw / 2;
      D = clamp(Math.round(H * .247), 74, 192);
      ballX = hcx - D / 2; ballY = H - D - Math.round(H * .045);
      vx = Math.round(W * .81 - barW / 2);
      vy = contentTop + sd + 12;
      vh = H - vy - mk / 2 - 18;
      ax = Math.round(mk / 2 + 16);
      aw = Math.round(W * .36 - ax - mk / 2);
      ay = contentTop + sd + 16;
      lh = clamp(Math.round(H * .084), 32, 48);
      labelTop = ay + barW + mk * .5;
      fs = Math.min(Math.round(H * .25), Math.round(W * .15));
      fxx = Math.round(W * .68 - fs / 2);
      fyy = hBase - fs * .8;
      plS = fs; plX = W - fxx - fs; plY = fyy;
    } else {
      // Portrait court
      barW = Math.max(48, v(52, 64)); mk = barW * 1.34; sd = v(34, 44); bd = v(28, 38);
      var gapBar = v(8, 14); hcx = W / 2;
      bnH = v(46, 72);
      var hTop = contentTop + (gold ? bnH + v(6, 10) : (G.moneyball || G.finalShot ? v(30, 38) : 0));
      hBase = backY + v(8, 10);
      var wl = 2 * (W - hcx - gapBar - barW - (mk - barW) / 2 - bd * 0.45 - v(6, 8));
      hh = Math.min(hBase - hTop, ph ? 9999 : 570 * W / 768, wl * HR);
      hw = hh / HR; hx = hcx - hw / 2; hy = hBase - hh;
      vx = hx + hw + gapBar; vy = hy + sd + v(8, 10); vh = Math.max(140, hBase - vy);
      D = Math.max(v(134, 172), 96);
      var bm = v(18, 34); ballX = (W - D) / 2; ballY = H - bm - D;
      lh = v(40, 54); labelTop = ballY - lh * 0.62;
      aw = Math.min(W - 2 * v(14, 40), v(384, 640)); ax = (W - aw) / 2; ay = labelTop - v(18, 26) - barW;

      // Friends cheer from the baseline. The child holds the ball.
      plS = Math.min(v(116, 192), W * .28);
      plX = Math.max(2, hx - plS * .73);
      plY = hBase - plS * .93;
      fs = fxx = fyy = 0;
    }

    E('fx', 'sb-shadow', hcx - hw * 0.42, hBase - hw * 0.07, hw * 0.84, hw * 0.14);
    I('hoop', ART + hoopImg, 'sb-hoop', hx, hy, hw, hh);
    var rimY = hy + hh * (275 / 851), rimW = hw * (290 / 481), k;
    if (gold) for (k = 0; k < 7; k++) { var an = k / 7 * 6.28; spark(hcx + Math.cos(an) * rimW * 0.85, rimY - hh * 0.1 + Math.sin(an) * hh * 0.2, v(9, 14) + (k % 3) * v(3, 6), k % 2 ? '#fff' : '#ffe58a'); }

    // Chosen player + Peel with reactions
    var pExpr = { aim: L.v != null && zv === 'green' ? 'happy' : 'idle', make: 'cheer', near: 'wow', miss: 'wink' }[S] || 'idle';
    var pose = { aim: L.v != null && zv === 'green' ? 'happy' : 'front', make: 'cheering', near: 'oops', miss: 'oops' }[S] || 'front';
    var animCls = S === 'make' ? 'cheer' : S === 'miss' ? 'rally' : (S === 'aim' ? 'dribble' : '');
    E('fx', 'sb-shadow', plX + plS * 0.18, plY + plS * 0.86, plS * 0.64, plS * 0.10);
    addPlayer(plX, plY, plS, pExpr, animCls);
    if (S === 'aim') {
      var mbS = Math.round(plS * 0.28);
      I('miniball', ART + (money ? 'ball_gold_plain.webp' : 'ball.webp'), 'sb-mini-ball', plX + plS * 0.78, plY + plS * 0.64, mbS, mbS);
    }
    if (isLand) {
      E('fx', 'sb-shadow', fxx + fs * 0.2, fyy + fs * 0.86, fs * 0.6, fs * 0.1);
      var fi = I('friend', BAN + pose + '_512.webp', 'sb-friend' + (animCls ? ' ' + animCls : ''), fxx, fyy, fs, fs);
      fi.setAttribute('data-pose', pose);
    }

    // Distance (vertical) and Aim (horizontal) bars with active highlight & sweet-spot ticks
    var vb = E('vbar', 'sb-bar' + (gold ? ' gold' : '') + (vActive ? ' active' : isAim && !vActive ? '' : ''), vx, vy, barW, vh);
    var ab = E('abar', 'sb-bar' + (gold ? ' gold' : '') + (aActive ? ' active' : vActive ? ' wait' : ''), ax, ay, aw, barW);
    E('', 'sb-track', 0, 0, null, null, '', vb).style.background = grad('to bottom', sp);
    E('', 'sb-track', 0, 0, null, null, '', ab).style.background = grad('to right', sp);
    addSweetSpot(vb, true, barW);
    addSweetSpot(ab, false, barW);

    var ballSrc = ART + ((gold || money) ? 'ball_gold_plain.webp' : 'ball.webp');
    G.geo = { vx: vx, vy: vy, vh: vh, ax: ax, ay: ay, aw: aw, barW: barW, mk: mk, bd: bd, hcx: hcx, hx: hx, hy: hy, hw: hw, hh: hh, rimY: rimY, rimW: rimW, D: D, ballX: ballX, ballY: ballY, sb: rimW * 0.62 };
    function marker(k2, good, moving) {
      var r = E(k2 + 'ring', 'sb-ring', 0, 0, mk, mk);
      r.style.boxShadow = '0 0 0 5px #fff,0 0 0 9px ' + (moving ? '#8b5cf6' : good ? '#2c9656' : '#f2a516');
      var tr = []; if (moving) for (var t = 2; t >= 1; t--) { var g2 = I('', ballSrc, 'sb-trail', 0, 0, mk, mk); g2.style.opacity = 0.1 + 0.08 * t; tr.push(g2); }
      var m = I(k2, ballSrc, 'sb-mark', 0, 0, mk, mk); return { ring: r, img: m, trail: tr };
    }
    function placeV(M, pos) { var x = vx + barW / 2 - mk / 2, y = vy + vh * pos - mk / 2; M.ring.style.left = M.img.style.left = x + 'px'; M.ring.style.top = M.img.style.top = y + 'px'; return [x, y]; }
    function placeA(M, pos) { var x = ax + aw * pos - mk / 2, y = ay + barW / 2 - mk / 2; M.ring.style.left = M.img.style.left = x + 'px'; M.ring.style.top = M.img.style.top = y + 'px'; return [x, y]; }

    var vm = marker('vmark', zv === 'green', L.v == null), am = null;
    G.mv = vm; G.placeV = placeV; G.placeA = placeA;
    var vpos = L.v != null ? L.v : K.bounce((performance.now() - G.t0) / 1000, sp.T, G.start[0]);
    var vxy = placeV(vm, vpos);
    if (L.v != null) {
      var b1 = E('fx', 'sb-badge' + (zv === 'green' ? '' : ' amber'), vxy[0] + mk - bd * 0.55, vxy[1] - bd * 0.25, bd, bd, zv === 'green' ? CHK : XX);
      if (!isAim) b1.classList.add('res');
    }
    if (L.v != null || !isAim) {
      am = marker('amark', za === 'green', L.a == null); G.ma = am;
      var apos = L.a != null ? L.a : K.bounce((performance.now() - G.tLock) / 1000, sp.T, G.start[1]);
      var axy = placeA(am, apos);
      if (L.a != null) E('fx', 'sb-badge' + (za === 'green' ? '' : ' amber'), axy[0] + mk - bd * 0.55, axy[1] - bd * 0.25, bd, bd, za === 'green' ? CHK : XX);
    } else {
      G.ma = null; var park = marker('amark', false, false); placeA(park, 0.5);
      park.ring.style.boxShadow = '0 0 0 5px #fff,0 0 0 9px #c9bfdc'; park.ring.classList.add('sb-dim'); park.img.classList.add('sb-dim'); park.img.style.opacity = 0.45;
    }
    var s1 = E('step', 'sb-step' + (vActive ? ' active' : ''), vx + barW / 2 - sd / 2, Math.max(contentTop + 2, vy - sd - 8), sd, sd, '1');
    s1.style.background = L.v == null ? '#8b5cf6' : zv === 'green' ? '#2c9656' : '#f2a516'; s1.style.fontSize = Math.round(sd * 0.60) + 'px';
    var s2 = E('step', 'sb-step' + (aActive ? ' active' : ''), ax + aw - sd - 4, Math.max(contentTop + 2, ay - sd - 8), sd, sd, '2');
    s2.style.background = L.v == null ? '#b9aed0' : L.a == null ? '#8b5cf6' : za === 'green' ? '#2c9656' : '#f2a516'; s2.style.fontSize = Math.round(sd * 0.60) + 'px';
    if (S === 'near' || S === 'miss') app.querySelectorAll('.sb-bar,.sb-ring,[data-k=vmark],[data-k=amark],.sb-badge').forEach(function (e) { e.style.opacity = 0.62; });

    if (isAim) {
      var rp2 = isLand ? 8 : v(10, 14);
      var ring = E('tapring', 'sb-tapring', ballX - rp2, ballY - rp2, D + 2 * rp2, D + 2 * rp2);
      ring.style.boxShadow = gold ? '0 0 0 6px rgba(255,255,255,.9),0 0 30px 10px rgba(255,214,80,.8)' : '0 0 0 6px rgba(255,255,255,.85),0 0 24px 6px rgba(255,170,90,.65)';
      E('fx', 'sb-shadow', ballX + D * 0.1, ballY + D * 0.9, D * 0.8, D * 0.14);
      var tb = E('tapball', 'sb-tapball' + (hot ? ' sb-ball-hot' : ''), ballX, ballY, D, D, '<img src="' + ballSrc + '" alt="" draggable="false">', null, 'button');
      tb.setAttribute('aria-label', L.v == null ? 'Tap to stop Power bar 1' : 'Tap to stop Aim bar 2');
      var stepTxt = L.v == null ? '1 · Power — Tap!' : '2 · Aim — Tap!';
      var tl = E('label', 'sb-banner step', 0, 0, null, lh, stepTxt);
      tl.style.fontSize = (isLand ? clamp(Math.round(lh * 0.52), 16, 26) : v(22, 30)) + 'px';
      tl.style.left = Math.round(Math.max(6, (isLand ? ax + aw / 2 : hcx) - tl.offsetWidth / 2)) + 'px';
      tl.style.top = Math.round(labelTop) + 'px';
      if (gold) {
        var bn3 = E('banner', 'sb-banner gold', 0, 0, null, bnH, 'Bonus shot!');
        bn3.style.fontSize = (isLand ? clamp(Math.round(bnH * 0.54), 18, 30) : v(30, 44)) + 'px';
        bn3.style.left = Math.round((isLand ? hcx : W / 2) - bn3.offsetWidth / 2) + 'px';
        bn3.style.top = contentTop + 'px';
      } else if (G.moneyball || G.finalShot) {
        var bTxt = G.finalShot ? (starlight ? 'GAME POINT!' : 'FINAL SHOT!') : 'MONEYBALL +3';
        var bCls = G.finalShot && !G.moneyball ? 'final' : 'moneyball';
        var sb2 = E('shotbadge', 'sb-shot-badge ' + bCls, 0, 0, null, null, STAR_SVG + '<span>' + bTxt + '</span>');
        sb2.style.fontSize = (isLand ? clamp(Math.round(H * 0.038), 12, 18) : clamp(Math.round(v(14, 18)), 13, 19)) + 'px';
        sb2.style.left = Math.round(hcx - sb2.offsetWidth / 2) + 'px';
        sb2.style.top = (contentTop + 2) + 'px';
      }
      renderStreakPill(B);
      return;
    }

    // result moments
    var sb = rimW * 0.62, gb = gold || money;
    if (S === 'make') {
      I('ball', gb ? ART + 'ball_gold_plain.webp' : ART + 'ball.webp', 'sb-ball', hcx - sb / 2, rimY + hh * 0.04, sb, sb);
      I('fx', ART + (gb ? 'hoop_gold_front.webp' : 'hoop_front.webp'), 'sb-hoopf', hx, hy, hw, hh);
      var sv = ''; for (k = 0; k < 3; k++) { var rx = rimW * (0.75 + k * 0.22), ry = rx; sv += '<path d="M' + (hcx - rx) + ' ' + (rimY - rimW * 0.1) + ' Q' + (hcx - rx * 1.05) + ' ' + (rimY - ry * 0.95) + ' ' + (hcx - rx * 0.2) + ' ' + (rimY - ry * 1.05) + '" fill="none" stroke="rgba(255,255,255,' + (0.9 - k * 0.25) + ')" stroke-width="' + v(5, 7) + '" stroke-linecap="round"/>'; }
      svg(sv);
      [[-1.05, -0.3], [1.05, -0.25], [-0.8, -0.85], [0.85, -0.8], [0, -1.05], [-1.25, 0.3], [1.25, 0.35]].forEach(function (q, i) { spark(hcx + q[0] * rimW, rimY + q[1] * rimW, v(11, 18) + (i % 3) * v(5, 8), i % 2 ? '#ffe58a' : '#fff'); });
    }
    if (S === 'near' || S === 'miss') {
      var whyR = G.missWhy || 'short';
      var tgtR = flightTarget(S, whyR);
      var bxR = tgtR.x, byR = tgtR.y, wR = v(5, 6), daR = v(12, 14) + ' ' + v(11, 13);
      var fromX = whyR === 'right' ? hcx + rimW * 0.55 : whyR === 'left' ? hcx - rimW * 0.55 : hcx;
      var fromY = rimY + (whyR === 'long' ? -hh * 0.08 : hh * 0.18);
      var toX = bxR + sb * 0.5, toY = byR + sb * 0.45;
      var ctrlX = (fromX + toX) / 2, ctrlY = Math.min(fromY, toY) - hh * 0.16;
      var marks = dash('M' + fromX + ' ' + fromY + ' Q' + ctrlX + ' ' + ctrlY + ' ' + toX + ' ' + toY, wR, daR);
      if (S === 'miss') {
        var side = whyR === 'right' ? 1 : -1;
        if (whyR === 'long' || whyR === 'short') side = whyR === 'long' ? 1 : -1;
        marks += dash('M' + (toX + side * sb * 0.15) + ' ' + (toY - sb * 0.55) + ' l' + (side * rimW * 0.12) + ' ' + (-rimW * 0.08), wR, 'none');
        marks += dash('M' + (toX + side * sb * 0.42) + ' ' + toY + ' l' + (side * rimW * 0.14) + ' 0', wR, 'none');
        marks += dash('M' + (toX + side * sb * 0.15) + ' ' + (toY + sb * 0.42) + ' l' + (side * rimW * 0.12) + ' ' + (rimW * 0.08), wR, 'none');
      }
      svg(marks);
      var ballR = I('ball', gb ? ART + 'ball_gold_plain.webp' : ART + 'ball.webp', 'sb-ball', bxR, byR, sb, sb);
      ballR.setAttribute('data-why', whyR);
      ballR.style.transform = whyR === 'right' ? 'rotate(25deg)' : 'rotate(-25deg)';
      if (S === 'miss') E('fx', 'sb-shadow', bxR + sb * 0.1, byR + sb + hh * 0.04, sb * 0.8, sb * 0.12);
    }
    var txt = o.banner || { make: gold ? 'Golden swish!' : 'Swish!', near: 'So close!', miss: 'Good try!' }[S];
    if (S !== 'aim') G.log.push({ ev: 'screen', s: S, pose: pose, playerExpr: pExpr, banner: txt, gold: !!gold });
    var resCenter = hcx;
    var bnH2 = isLand ? clamp(Math.round(H * 0.13), 44, 72) : v(56, 80);
    var bn2 = E('banner', 'sb-banner in' + (gold && S === 'make' ? ' gold' : ''), 0, 0, null, bnH2, txt);
    bn2.style.fontSize = (isLand ? clamp(Math.round(bnH2 * 0.56), 22, 40) : v(34, 48)) + 'px';
    bn2.style.left = Math.round(clamp(resCenter - bn2.offsetWidth / 2, 10, W - bn2.offsetWidth - 10)) + 'px';
    bn2.style.top = Math.round(ballY + D * 0.35 - bn2.offsetHeight / 2) + 'px';
    if (!isLand) {
      // Leave the hoop and baseline visible.
      var lifted = Math.round(ay - bn2.offsetHeight - (o.sub ? v(40, 52) : v(8, 12)));
      bn2.style.top = Math.max(Math.round(hBase + 4), lifted) + 'px';
    } else {
      bn2.style.top = Math.round(ballY) + 'px';
    }
    if (o.sub) {
      var sub = E('subbanner', 'sb-subbanner', 0, 0, null, null, A.esc(o.sub));
      sub.style.fontSize = (isLand ? clamp(Math.round(H * 0.044), 14, 22) : v(17, 24)) + 'px';
      sub.style.left = Math.round(clamp(resCenter - sub.offsetWidth / 2, 10, W - sub.offsetWidth - 10)) + 'px';
      sub.style.top = Math.round(bn2.offsetTop + bn2.offsetHeight + 8) + 'px';
    }
    if (gold) {
      var bn4 = E('banner', 'sb-banner gold', 0, 0, null, bnH, 'Bonus shot!');
      bn4.style.fontSize = (isLand ? clamp(Math.round(bnH * 0.54), 18, 30) : v(30, 44)) + 'px';
      bn4.style.left = Math.round((isLand ? hcx : W / 2) - bn4.offsetWidth / 2) + 'px';
      bn4.style.top = contentTop + 'px';
    }
    renderStreakPill(B);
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
    G.gold = !!gold;
    var sLeft = starlightLeft();
    G.finalShot = !G.gold && (sLeft === 1 || (G.R && G.R.shots.length === shotCount(G.R) - 1));
    G.moneyball = G.gold || (G.R && G.R.shots.length === 2) || G.finalShot;
    G.sp = K.shotParams(P, G.gold, G.R); G.lock = {}; G.step = 'v'; G.flying = false;
    G.start = [Math.random() * 0.5, Math.random() * 0.5]; G.t0 = performance.now(); G.tLock = G.t0;
    G.log.push({ ev: 'shot', gold: G.gold, T: G.sp.T, g: G.sp.g, ramp: G.sp.ramp, level: G.sp.level });
    renderShot('aim', { pending: true });
    stageIn();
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
    if (e && e.isPrimary === false) return;
    if (e && e.repeat) return;
    if (e && e.target && e.target.closest && e.target.closest('.sb-home,.sb-rbtn')) return;
    if (e && e.preventDefault) e.preventDefault();
    var nowGate = performance.now();
    if (G.tapGate && nowGate - G.tapGate < 90) return;
    G.tapGate = nowGate;
    var tb = app.querySelector('[data-k=tapball]');
    if (tb) {
      tb.classList.remove('released');
      tb.classList.add('pressed');
    }
    var ring = app.querySelector('.sb-tapring');
    if (ring) { ring.classList.remove('pulse'); void ring.offsetWidth; ring.classList.add('pulse'); }
    var now = performance.now(), sp = G.sp;
    var minGap = FAST ? 30 : 180;
    if (G.lock.v == null) {
      if (now - G.t0 < minGap) return;
      var pv = forcedPos('v'); G.lock.v = pv != null ? pv : K.bounce((now - G.t0) / 1000, sp.T, G.start[0]);
      G.tLock = now; sfx(K.zoneOf(G.lock.v, sp) === 'green' ? 'pop' : 'tap');
      G.log.push({ ev: 'lock', bar: 'v', at: +G.lock.v.toFixed(3), zone: K.zoneOf(G.lock.v, sp) });
      renderShot('aim', { pending: true }); if (!G.raf) G.raf = requestAnimationFrame(tick); return;
    }
    if (G.lock.a == null) {
      if (now - G.tLock < minGap) return;
      var pa = forcedPos('a'); G.lock.a = pa != null ? pa : K.bounce((now - G.tLock) / 1000, sp.T, G.start[1]);
      sfx(K.zoneOf(G.lock.a, sp) === 'green' ? 'pop' : 'tap');
      G.log.push({ ev: 'lock', bar: 'a', at: +G.lock.a.toFixed(3), zone: K.zoneOf(G.lock.a, sp) });
      if (G.raf) { cancelAnimationFrame(G.raf); G.raf = 0; }
      resolveShot();
    }
  }
  function resolveShot() {
    var out = K.judge(G.lock.v, G.lock.a, G.sp), roll = FORCE.roll ? FORCE.roll === 'in' : Math.random() < 0.5;
    var made = out === 'make' || (out === 'near' && roll), gold = G.gold, R = G.R;
    G.missWhy = missWhy();
    G.lastShot = { out: out, roll: out === 'near' ? (roll ? 'in' : 'out') : null, made: made, gold: gold, why: G.missWhy };
    G.log.push({ ev: 'result', out: out, made: made, roll: G.lastShot.roll, gold: gold, why: G.missWhy });
    G.flying = true; G.busy = true;
    return flight(out).then(function () {
      G.flying = false;
      var idx = R.shots.length;
      if (out === 'make') {
        G.shotStreak++;
        if (G.shotStreak > G.bestStreak) G.bestStreak = G.shotStreak;
        var pts1 = (gold || G.moneyball ? 3 : 2) + (G.shotStreak >= 2 ? 1 : 0);
        G.arenaScore += pts1;
        finishShot(made);
        var mkBanner = gold ? 'Golden swish!' : (G.moneyball ? 'Moneyball swish!' : (G.shotStreak >= 3 ? 'On fire swish!' : 'Swish!'));
        renderShot('make', { popIdx: gold ? null : idx, banner: mkBanner });
        rippleNet(gold || G.moneyball); wobbleHoop('swish'); burstCelebrate(gold || G.moneyball || G.shotStreak >= 2);
        scorePop(pts1, G.shotStreak);
        if (isStarlightDone()) showStarlightFinale();
        sfx('win');
        say([gold ? { text: 'Golden swish!' } : pickOne(['fb_wow', 'fb_hooray', 'fb_great_job'])], 'chatter');
        return wait(1650);
      }
      if (out === 'near') {
        renderShot('near', { pending: true, banner: whyText(G.missWhy) });
        flashRim(); wobbleHoop('clank'); bounceResultBall(G.missWhy);
        sfx('boing'); say(['fb_so_close'], 'chatter');
        return wait(950).then(function () {
          if (made) {
            G.shotStreak++;
            if (G.shotStreak > G.bestStreak) G.bestStreak = G.shotStreak;
            var pts2 = (gold || G.moneyball ? 3 : 2) + (G.shotStreak >= 2 ? 1 : 0);
            G.arenaScore += pts2;
            finishShot(made);
            renderShot('make', { popIdx: gold ? null : idx, banner: gold ? 'Golden swish!' : 'In it goes!' });
            rippleNet(gold || G.moneyball); wobbleHoop('swish'); burstCelebrate(gold || G.moneyball || G.shotStreak >= 2);
            scorePop(pts2, G.shotStreak);
            if (isStarlightDone()) showStarlightFinale();
            sfx('win'); return wait(1450);
          }
          G.shotStreak = 0;
          finishShot(false);
          renderShot('near', { popIdx: gold ? null : idx, banner: whyText(G.missWhy), sub: 'Your words still count!' });
          wobbleHoop('clank'); bounceResultBall(G.missWhy);
          return wait(1350);
        });
      }
      G.shotStreak = 0;
      finishShot(false);
      renderShot('miss', { popIdx: gold ? null : idx, banner: whyText(G.missWhy), sub: 'Your words still count!' });
      flashRim(); wobbleHoop('clank'); bounceResultBall(G.missWhy);
      sfx('oops'); say(['fb_oops'], 'chatter'); return wait(1650);
    }).then(function () { G.busy = false; if (gold) return endRound(); return nextWord(); });
  }
  function finishShot(made) {
    // Shot result only updates shot counters/adaptation; never touches spelled words, stage, or learning progress.
    if (G.gold) G.R.bonusShot = !!made;
    var ch = K.shotDone(P, G.R, made, G.gold); if (ch) G.log.push({ ev: 'adapt', ch: ch, adapt: K.data(P).adapt }); A.Store.save();
  }
  function missWhy() {
    var sp = G.sp, lv = G.lock.v, la = G.lock.a;
    if (lv == null || la == null || !sp) return 'short';
    var dv = Math.abs(lv - 0.5), da = Math.abs(la - 0.5);
    var zv = K.zoneOf(lv, sp), za = K.zoneOf(la, sp);
    if (zv === 'green' && za !== 'green') return la < 0.5 ? 'left' : 'right';
    if (za === 'green' && zv !== 'green') return lv < 0.5 ? 'long' : 'short';
    if (da > dv + 0.001) return la < 0.5 ? 'left' : 'right';
    if (dv > da + 0.001) return lv < 0.5 ? 'long' : 'short';
    return la < 0.5 ? 'left' : 'right';
  }
  function whyText(why) {
    return { left: 'A little left!', right: 'A little right!', short: 'A little short!', long: 'A little long!' }[why] || 'So close!';
  }
  function reducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function flightTarget(out, why) {
    var g = G.geo, sb = g.sb;
    if (out === 'make') return { x: g.hcx - sb / 2, y: g.rimY - sb * 0.55 };
    if (out === 'near') {
      if (why === 'left') return { x: g.hcx - g.rimW * 0.62 - sb * 0.15, y: g.rimY - sb * 0.42 };
      if (why === 'right') return { x: g.hcx + g.rimW * 0.42, y: g.rimY - sb * 0.42 };
      if (why === 'long') return { x: g.hcx - sb * 0.15, y: g.rimY - sb * 1.05 };
      return { x: g.hcx + g.rimW * 0.18, y: g.rimY - sb * 0.15 }; // short: front rim
    }
    if (why === 'left') return { x: Math.max(6, g.hcx - g.hw * 0.72), y: g.rimY + g.hh * 0.08 };
    if (why === 'right') return { x: Math.min(W - sb - 6, g.hcx + g.rimW * 0.30), y: g.rimY + g.hh * 0.10 };
    if (why === 'long') return { x: g.hcx - sb * 0.5, y: Math.max(g.hy + 4, g.rimY - g.hh * 0.18) };
    return { x: g.hcx - sb * 0.5, y: g.rimY + g.hh * 0.28 };
  }
  function flight(out) {
    var g = G.geo, b = app.querySelector('[data-k=tapball]');
    app.querySelectorAll('.sb-tapring,[data-k=label],[data-k=miniball]').forEach(function (e) { e.remove(); });
    var pl = app.querySelector('[data-k=player]');
    if (pl && !reducedMotion()) {
      pl.classList.remove('dribble', 'hop', 'cheer', 'nod', 'wobble', 'rally', 'jump');
      void pl.offsetWidth;
      pl.classList.add('jump');
    }
    if (!g || !b || FAST || reducedMotion()) return wait(FAST ? 30 : 40);
    var why = G.missWhy || 'short', tgt = flightTarget(out, why), sb = g.sb;
    // The animation scales about the center. Keep that center on the rim trajectory.
    var inset = (g.D - sb) / 2;
    var x0 = g.ballX, y0 = g.ballY, x1 = tgt.x - inset, y1 = tgt.y - inset;
    var sc1 = sb / g.D;
    var cx = (x0 + x1) / 2 + (why === 'left' ? -g.D * 0.08 : why === 'right' ? g.D * 0.08 : 0);
    var cy = Math.min(y0, y1) - Math.max(g.D * 0.85, g.hh * 0.42);
    var img = b.querySelector('img') || b;
    b.style.transformOrigin = '50% 50%';
    b.style.zIndex = 12;
    var dur = 760, t0 = performance.now(), lastTrail = 0, spin = out === 'make' ? 420 : 520;
    var trailCol = G.shotStreak >= 2 ? '#ff962e' : (G.gold || G.moneyball || starlight ? '#ffd859' : '#ffb86b');
    return new Promise(function (resolve) {
      function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        var u = 1 - t;
        var x = u * u * x0 + 2 * u * t * cx + t * t * x1;
        var y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        var sc = 1 + (sc1 - 1) * t;
        // depth: slightly larger at the top of the arc, smaller as it reaches the hoop
        var depth = 1 + 0.08 * Math.sin(Math.PI * t);
        b.style.left = x + 'px';
        b.style.top = y + 'px';
        b.style.transform = 'scale(' + (sc * depth).toFixed(3) + ')';
        img.style.transform = 'rotate(' + (spin * t).toFixed(1) + 'deg)';
        if (now - lastTrail > 44 && t > 0.06 && t < 0.94) {
          lastTrail = now;
          var ds = Math.max(8, Math.round(g.D * sc * 0.24));
          var dot = E('fx', 'sb-trail-dot', x + (g.D - ds) / 2, y + (g.D - ds) / 2, ds, ds);
          dot.style.background = 'radial-gradient(circle, #fff8d6, ' + trailCol + ' 65%, transparent)';
          setTimeout(function () { if (dot.parentNode) dot.remove(); }, 460);
        }
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
      setTimeout(resolve, dur + 220);
    });
  }
  function burstCelebrate(gold) {
    var g = G.geo; if (!g) return;
    var n = gold ? 18 : 12;
    var colors = gold ? ['#ffe58a', '#ffd23c', '#fff6c9', '#ffb703', '#fff'] : ['#ff7fa8', '#ffd23c', '#6fdc8c', '#7bc4ff', '#b48cff', '#fff'];
    for (var i = 0; i < n; i++) {
      var ang = (i / n) * Math.PI * 2;
      var dist = g.rimW * (0.55 + (i % 4) * 0.18);
      var el = E('fx', 'sb-burst' + (gold ? ' gold' : ''), g.hcx - 6, g.rimY - 6, gold ? 14 : 11, gold ? 18 : 14);
      el.style.background = colors[i % colors.length];
      el.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      el.style.setProperty('--dy', (Math.sin(ang) * dist * 0.85 + 28).toFixed(1) + 'px');
      el.style.animationDelay = (i % 5) * 0.03 + 's';
    }
    if (gold) {
      for (var k = 0; k < 6; k++) spark(g.hcx + Math.cos(k) * g.rimW * 0.9, g.rimY + Math.sin(k * 1.7) * g.rimW * 0.55, 12 + (k % 3) * 4, k % 2 ? '#ffe58a' : '#fff');
    }
  }
  function rippleNet(gold) {
    var net = app.querySelector('[data-k=hoopf]') || app.querySelector('.sb-hoopf');
    if (!net) return;
    net.classList.add('sb-net-ripple');
    if (gold) net.classList.add('gold');
  }
  function bounceResultBall(why) {
    var ball = app.querySelector('[data-k=ball]');
    if (!ball || reducedMotion()) return;
    ball.classList.add('sb-rim-bounce', 'why-' + (why || 'short'));
  }
  function flashRim() {
    var g = G.geo; if (!g) return;
    var f = E('fx', 'sb-rimflash', g.hcx - g.rimW * 0.55, g.rimY - g.rimW * 0.18, g.rimW * 1.1, g.rimW * 0.42);
    setTimeout(function () { if (f.parentNode) f.remove(); }, 700);
  }
  function wobbleHoop(kind) {
    if (reducedMotion()) return;
    var hp = app.querySelector('[data-k=hoop]');
    if (!hp) return;
    hp.classList.remove('sb-hoop-swish', 'sb-hoop-clank');
    void hp.offsetWidth;
    hp.classList.add(kind === 'clank' ? 'sb-hoop-clank' : 'sb-hoop-swish');
  }
  function scorePop(pts, streak) {
    var g = G.geo; if (!g) return;
    var txt = '+' + pts + (streak >= 3 ? ' ON FIRE!' : streak >= 2 ? ' HOT HAND!' : '');
    var el = E('scorepop', 'sb-score-pop' + (streak >= 2 ? ' fire' : ''), 0, 0, null, null, txt);
    el.style.fontSize = (isLand ? clamp(Math.round(H * 0.044), 14, 22) : clamp(Math.round(v(16, 22)), 14, 22)) + 'px';
    el.style.left = Math.round(clamp(g.hcx - el.offsetWidth / 2, 10, W - el.offsetWidth - 10)) + 'px';
    el.style.top = Math.round(Math.max(G.barMeta.contentTop + 6, g.rimY - 32)) + 'px';
    setTimeout(function () { if (el.parentNode) el.remove(); }, 1120);
  }
  function showStarlightFinale() {
    if (app.querySelector('[data-k=sl-finale]')) return;
    var fin = E('sl-finale', 'sb-sl-finale', 0, 0, W, H,
      '<img class="sb-sl-finale-cake" src="' + SL_CAKE + '" alt="Giant Cake" draggable="false">' +
      '<div class="sb-sl-finale-tag">Giant Cake Unlocked!</div>');
    return fin;
  }
  function dismissStarlightIntro() {
    if (!G.slIntroEl) return;
    var el = G.slIntroEl; G.slIntroEl = null;
    if (el.parentNode) el.remove();
  }
  function showStarlightIntro() {
    if (!starlight || G.slIntroShown || FAST || reducedMotion()) return;
    G.slIntroShown = true;
    var goal = (window.__starlightRound && window.__starlightRound.goal) || 3;
    var palHtml = A.Blobs && A.Blobs.forProfile ? A.Blobs.forProfile(P, { expr: 'cheer' }) : '';
    var ov = E('sl-intro', 'sb-sl-intro', 0, 0, W, H,
      '<div class="sb-sl-intro-card" role="dialog" aria-label="Starlight Shootout">' +
        '<div class="sb-sl-intro-row">' +
          '<div class="sb-sl-intro-pal">' + palHtml + '</div>' +
          '<img class="sb-sl-intro-ball" src="' + ART + 'ball_gold_plain.webp" alt="" draggable="false">' +
        '</div>' +
        '<h2 class="sb-sl-intro-title">Starlight Shootout!</h2>' +
        '<p class="sb-sl-intro-sub">Sink ' + goal + ' shots under the stars for the Giant Cake!</p>' +
        '<button type="button" class="sb-sl-go" data-k="sl-go">Let&#39;s Shoot!</button>' +
      '</div>');
    G.slIntroEl = ov;
    ov.addEventListener('pointerdown', function (e) { e.stopPropagation(); dismissStarlightIntro(); });
    var btn = ov.querySelector('[data-k=sl-go]');
    if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); dismissStarlightIntro(); });
    setTimeout(dismissStarlightIntro, 1850);
  }

  /* ================= END: the sticker screen ================= */
  function renderEnd() {
    G.view = 'end';
    var R = G.R, gold = !!R.bonusOn, info = G.endInfo || {};
    var B = base({ soft: true, gold: false }), contentTop = B.contentTop, cx = W / 2;
    G.barMeta = B;

    if (isLand) {
      var leftCx = Math.round(W * 0.28), rightCx = Math.round(W * 0.69);
      var availH = H - contentTop - 24;
      var shh = Math.min(availH * 0.86, 360), sw = shh * 409 / 700;
      var sy = contentTop + Math.round((availH - shh) / 2);
      var rr = Math.max(sw, shh) * 1.7;
      E('fx', 'sb-rays', leftCx - rr / 2, sy + shh / 2 - rr / 2, rr, rr);
      E('fx', 'sb-glow', leftCx - sw * 0.9, sy + shh / 2 - sw * 0.9, sw * 1.8, sw * 1.8);
      var stkL = I('sticker', ART + 'sticker_bball.webp', 'sb-stk', leftCx - sw / 2, sy, sw, shh);
      stkL.setAttribute('alt', 'Basketball sticker');

      var bnH = clamp(Math.round(H * 0.13), 42, 72);
      var bnL = E('banner', 'sb-banner in' + (gold ? ' gold' : ''), 0, 0, null, bnH, info.fresh ? 'New sticker!' : 'Great round!');
      bnL.style.fontSize = clamp(Math.round(bnH * 0.56), 22, 42) + 'px';
      if (meadow) bnL.textContent = info.cleared ? 'Trail cleared!' : 'Try the words again';
      bnL.style.left = Math.round(rightCx - bnL.offsetWidth / 2) + 'px';
      bnL.style.top = contentTop + 8 + 'px';

      var charS = clamp(Math.round(H * 0.28), 86, 172);
      var charY = contentTop + bnH + 16;
      addPlayer(rightCx - charS - 8, charY, charS, 'cheer', 'cheer');
      var fiL = I('friend', BAN + 'happy_512.webp', 'sb-friend hop', rightCx + 8, charY + Math.round(charS * 0.08), Math.round(charS * 0.88), Math.round(charS * 0.88));
      fiL.setAttribute('data-pose', 'happy');

      var rd = clamp(Math.round(H * 0.095), 32, 54), nb = shotCount(R) + (gold ? 1 : 0);
      var rw = nb * rd + (nb - 1) * 8 + 26, ry2 = charY + charS + 8;
      var rp = E('row', 'sb-pill', Math.round(rightCx - rw / 2), ry2, rw, rd + 12);
      rp.setAttribute('aria-label', 'Your shots'); rp.setAttribute('role', 'img');
      var row = Array.from({length:shotCount(R)},function (_,k) { return k < R.shots.length ? (R.shots[k] ? '' : ' miss') : ' empty'; });
      if (gold) row.push(R.bonusShot ? ' star' : ' star miss');
      row.forEach(function (c) { var d = document.createElement('div'); d.className = 'sb-slot' + c; d.style.width = d.style.height = rd + 'px'; d.style.margin = '0 4px';
        d.innerHTML = '<img src="' + ART + (c.indexOf('star') >= 0 ? 'ball_gold_plain.webp' : 'ball.webp') + '" alt="" draggable="false">'; rp.appendChild(d); });

      var bdd = clamp(Math.round(H * 0.16), 56, 92), byy = Math.min(H - bdd - 12, ry2 + rd + 24);
      var bkL = E('book', 'sb-btn book', rightCx - bdd - 14, byy, bdd, bdd, '<img src="' + ICONS + 'art/icons/picture_words/words/book.png" alt="" draggable="false">', null, 'button');
      bkL.setAttribute('aria-label', meadow ? 'Back to Berry Meadow' : 'Sticker book');
      if (meadow) { bkL.textContent = '←'; bkL.style.fontSize = Math.round(bdd * 0.45) + 'px'; }
      var nxL = E('next', 'sb-btn go', rightCx + 14, byy, bdd, bdd, ARW, null, 'button');
      nxL.setAttribute('aria-label', 'Play again');
      UI.onTap(bkL, function () { sfx('tap'); if (meadow) return goHome(); leave(A.ROOT + 'index.html#stickers'); });
      if (meadow && info.cleared) { nxL.remove(); bkL.style.left = Math.round(rightCx - bdd / 2) + 'px'; }
      else UI.onTap(nxL, function () { sfx('pop'); playAgain(); });
    } else {
      var bnb = contentTop + v(2, 6) + v(54, 84), bdd2 = Math.max(72, v(82, 102)), byy2 = H - v(24, 46) - bdd2;
      var rowTop = byy2 - v(46, 60) - v(14, 20) - v(30, 42), avail = rowTop - bnb - v(18, 28);
      var sw2 = Math.min(W * 0.72, avail * 409 / 700), shh2 = sw2 * 700 / 409, sy2 = bnb + v(10, 16) + (avail - shh2) / 2;
      var rr2 = Math.max(sw2, shh2) * 1.9;
      E('fx', 'sb-rays', cx - rr2 / 2, sy2 + shh2 / 2 - rr2 / 2, rr2, rr2);
      E('fx', 'sb-glow', cx - sw2 * 0.9, sy2 + shh2 / 2 - sw2 * 0.9, sw2 * 1.8, sw2 * 1.8);
      var stk = I('sticker', ART + 'sticker_bball.webp', 'sb-stk', cx - sw2 / 2, sy2, sw2, shh2); stk.setAttribute('alt', 'Basketball sticker');
      var bn = E('banner', 'sb-banner in' + (gold ? ' gold' : ''), 0, 0, null, v(52, 82), info.fresh ? 'New sticker!' : 'Great round!');
      bn.style.fontSize = v(32, 50) + 'px'; bn.style.left = (cx - bn.offsetWidth / 2) + 'px'; bn.style.top = contentTop + v(2, 6) + 'px';

      var plEnd = clamp(Math.round(v(126, 198)), 96, 210);
      var peEnd = Math.round(plEnd * 0.88);
      addPlayer(Math.max(4, v(4, 24)), sy2 + shh2 - plEnd + v(10, 4), plEnd, 'cheer', 'cheer');
      var fi = I('friend', BAN + 'happy_512.webp', 'sb-friend hop', Math.min(W - peEnd - 4, W - peEnd - v(4, 24)), sy2 + shh2 - peEnd + v(10, 4), peEnd, peEnd);
      fi.setAttribute('data-pose', 'happy');

      [[-0.62, 0.12, '#ffd23c'], [0.66, 0.05, '#ff7fa8'], [-0.5, 0.62, '#7bc4ff'], [0.58, 0.7, '#9f78f0'], [-0.78, 0.4, '#6fdc8c'], [0.8, 0.4, '#ffd23c']].forEach(function (q, i) { spark(cx + q[0] * sw2 * 1.3, sy2 + q[1] * shh2 + shh2 * 0.1, v(12, 18) + (i % 2) * v(5, 8), i % 2 ? '#fff' : '#ffe58a'); });
      var bk = E('book', 'sb-btn book', cx - bdd2 - v(16, 26), byy2, bdd2, bdd2, '<img src="' + ICONS + 'art/icons/picture_words/words/book.png" alt="" draggable="false">', null, 'button'); bk.setAttribute('aria-label', 'Sticker book');
      if (meadow) {
        bn.textContent = info.cleared ? 'Trail cleared!' : 'Try the words again';
        bn.style.left = (W - bn.offsetWidth) / 2 + 'px';
        bk.textContent = '←'; bk.style.fontSize = '32px';
        bk.setAttribute('aria-label', 'Back to Berry Meadow');
      }
      var nx = E('next', 'sb-btn go', cx + v(16, 26), byy2, bdd2, bdd2, ARW, null, 'button'); nx.setAttribute('aria-label', 'Play again');
      UI.onTap(bk, function () { sfx('tap'); if (meadow) return goHome(); leave(A.ROOT + 'index.html#stickers'); });
      if (meadow && info.cleared) { nx.remove(); bk.style.left = (W - bdd2) / 2 + 'px'; }
      else UI.onTap(nx, function () { sfx('pop'); playAgain(); });
      var rd2 = v(44, 58), nb2 = shotCount(R) + (gold ? 1 : 0), rw2 = nb2 * rd2 + (nb2 - 1) * v(8, 12) + v(28, 40), ry2p = byy2 - rd2 - v(30, 42);
      var rp2 = E('row', 'sb-pill', cx - rw2 / 2, ry2p, rw2, rd2 + v(14, 20)); rp2.setAttribute('aria-label', 'Your shots'); rp2.setAttribute('role', 'img');
      var row2 = Array.from({length:shotCount(R)},function (_,k) { return k < R.shots.length ? (R.shots[k] ? '' : ' miss') : ' empty'; });
      if (gold) row2.push(R.bonusShot ? ' star' : ' star miss');
      row2.forEach(function (c) { var d = document.createElement('div'); d.className = 'sb-slot' + c; d.style.width = d.style.height = rd2 + 'px'; d.style.margin = '0 ' + v(4, 6) + 'px';
        d.innerHTML = '<img src="' + ART + (c.indexOf('star') >= 0 ? 'ball_gold_plain.webp' : 'ball.webp') + '" alt="" draggable="false">'; rp2.appendChild(d); });
    }
    if(meadow && info.fresh){
      const card=stkL||stk;
      const size=card.offsetHeight*.86;
      const x=card.offsetLeft+(card.offsetWidth-size)/2;
      const book=I('collection',A.ROOT+'art/stickerbook/toast_1x.webp','sb-arrival',x,card.offsetTop+card.offsetHeight-size,size,size);
      book.alt='Basketball sticker added to your Sticker Book';
      card.classList.add('sb-collect');
      (bnL||bn).textContent='New sticker!';
    }
    for (var i = 0; i < 24; i++) {
      var cc = ['#ff7fa8', '#ffd23c', '#6fdc8c', '#7bc4ff', '#b48cff'][i % 5], cxp = ((i * 97) % 100) / 100 * W, cyp = contentTop + ((i * 53) % 100) / 100 * (H * 0.55);
      var f = E('fx', 'sb-conf', cxp, cyp, v(8, 13), v(14, 22)); f.style.background = cc; f.style.transform = 'rotate(' + ((i * 47) % 180) + 'deg)'; f.style.animationDelay = ((i % 7) * 0.12) + 's';
    }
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
    var W0 = G.W;
    const pair = !W0.hint && W0.o?.pair;
    W0.shortLength = pair && pair.length !== W0.w.length ? Math.min(pair.length, W0.w.length) : 0;
    G.letters = K.tiles(W0.w, null, W0.stage || W0.o?.stage || 1, P);
    G.box = Array(Math.max(W0.w.length, pair?.length || 0)).fill(null);
    G.used = G.letters.map(function () { return false; }); G.sel = 0; G.busy = false;
    G.log.push({ ev: 'word', w: W0.w, hint: !!W0.hint, bonus: !!W0.bonus, stage: W0.stage, idx: G.R.idx });
    renderSpell();
    stageIn();
    var pre = W0.bonus ? ['ch_title'] : W0.hint ? ['fb_practice_again'] : [];
    if (W0.bonus) sfx('sparkle');
    G.log.push({ ev: 'say', w: W0.w, start: true });
    // Exclude the read-aloud, feedback animation and the entire shot. If
    // typing began during speech or the word was replayed, skip timing.
    const E=A.PracticeEvidence, epoch=E?.interruptCount;
    // spelling-levels: a hinted retry of an ending word shows "hop + ing" and says the rule. First tries never show the base word.
    var ending = W0.hint && !W0.bonus && W0.o ? K.endingHint(W0.o) : null;
    if (ending) showEndingChip(ending.chip);
    const playback=say(pre.concat([K.wordPart(W0.w)]).concat(K.cluePart(W0.o)).concat(ending ? [ending.say] : []).concat(W0.hint ? [K.letterPart(W0.w[0])] : []), 'listen');
    if(meadow && E && !W0.hint && !W0.bonus)Promise.resolve(playback).then(()=>{
      if(G.W===W0 && !W0.started && !W0.replayed && epoch===E.interruptCount)W0.clock=E.clock();
    });
  }
  function showEndingChip(text) {
    var old = app.querySelector('.sb-ending-chip'); if (old) old.remove();
    var chip = document.createElement('div');
    chip.className = 'sb-ending-chip'; chip.textContent = text;
    chip.setAttribute('role', 'status');
    // Sit inside the bottom edge of the word card, so the chip never covers the speaker, boxes or tiles.
    var card = app.querySelector('.sb-pic-wrap');
    if (card) {
      card.appendChild(chip); card.classList.add('sb-has-ending');
      chip.style.left = '50%'; chip.style.top = ''; chip.style.bottom = 'auto'; chip.style.transform = 'translateX(-50%)';
      if (app.classList.contains('sb-day-court')) {
        chip.style.left = '0'; chip.style.right = '0'; chip.style.width = 'max-content';
        chip.style.margin = '0 auto'; chip.style.transform = 'none';
        if (isLand && H > 520) {
          var chipTop = Math.ceil(card.offsetHeight * .13);
          chip.style.top = chipTop + 'px';
          var chipPad = chipTop + chip.offsetHeight + 4;
          if (chipPad > parseFloat(getComputedStyle(card).paddingTop)) card.style.paddingTop = chipPad + 'px';
        }
      }
    }
    else app.appendChild(chip);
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
    const cleared = meadow && K.roundOver(R) && R.correct >= K.PER_SHOT;
    if (cleared) {
      A.Story.record(P, stop, { finished: true, correct: R.correct, wrong: R.idx - R.correct, stars: 1 });
      A.Store.save();
      setTimeout(goHome, fresh ? 3450 : 2400);
    }
    G.endInfo = { cleared: cleared, fresh: fresh, stars: res.stars, made: res.made, rewards: rewards };
    G.log.push({ ev: 'end', fresh: fresh, stars: res.stars, made: res.made, bonus: !!R.bonusOn, bonusShot: R.bonusShot });
    renderEnd(); stageIn(); sfx('win');
    say([fresh && meadow ? 'book_arrival' : fresh ? 'hub_new_sticker' : 'fb_great_job'], 'prompt');
    try { A.Rewards.celebrate(P, rewards); } catch (e) {}
  }
  function start() {
    G.R = K.newRound(P,meadow); G.R.prevHad = !!(P.stickers && P.stickers.hoops_1); G.tst = Date.now(); G.log = G.log || []; G.endInfo = null;
    G.shotStreak = 0; G.bestStreak = 0; G.arenaScore = 0; G.moneyball = false; G.finalShot = false;
    G.log.push({ ev: 'round' }); nextWord();
    showStarlightIntro();
  }
  function playAgain() {
    var go = function () { start(); };
    if (A.PlayTime && A.PlayTime.checkpoint) A.PlayTime.checkpoint().then(function (ok) { if (ok !== false) go(); }); else go();
  }
  function leave(url) { if (A.returnFromSecret) return A.returnFromSecret(); V.stop(); A.Store.save(); if (window.__noNav) { G.left = url; return; } location.href = url; }
  function goHome() { if (meadow) return leave('../munch/index.html?mode=story&from=' + stop + '&to=' + A.Story2.current(P, 0)); leave(A.ROOT + 'index.html?from=game#games'); }
  function render() {
    frame();
    if (G.view === 'spell') { renderSpell(); }
    else if (G.view === 'shot') { if (G.shotS === 'aim') { renderShot('aim', { pending: true }); if (!G.raf) G.raf = requestAnimationFrame(tick); } else renderShot(G.shotS, {}); }
    else if (G.view === 'end') renderEnd();
  }
  app.addEventListener('pointerdown', shotTap);
  function shotRelease() {
    var tb = app.querySelector('[data-k=tapball]');
    if (!tb) return;
    tb.classList.remove('pressed');
    tb.classList.add('released');
    setTimeout(function () { tb.classList.remove('released'); }, 160);
  }
  app.addEventListener('pointerup', shotRelease);
  app.addEventListener('pointercancel', shotRelease);
  document.addEventListener('keydown', function (e) {
    if (UI.cardOpen || (A.Parent && A.Parent.isOpen && A.Parent.isOpen())) return;
    if (G.slIntroEl && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault(); dismissStarlightIntro(); return;
    }
    if (e.key === 'Escape') return goHome();
    if (G.view === 'shot' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (e.repeat) return; return shotTap(e); }
    if (G.view === 'end' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      var nx = app.querySelector('[data-k=next]'), bk = app.querySelector('[data-k=book]');
      if (nx) { sfx('pop'); playAgain(); } else if (bk) { sfx('tap'); if (meadow) goHome(); else leave(A.ROOT + 'index.html#stickers'); }
      return;
    }
    if (G.view === 'spell' && !G.busy) {
      if (/^[a-z]$/i.test(e.key)) { var l = e.key.toLowerCase(), ti = G.letters.findIndex(function (x, i) { return x === l && !G.used[i]; }); if (ti >= 0) placeTile(ti, null, 'key'); }
      else if (e.key === 'Backspace') { e.preventDefault(); for (var i = G.box.length - 1; i >= 0; i--) if (G.box[i] != null) { tapBox(i); break; } }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); G.sel = (G.sel - 1 + G.box.length) % G.box.length; updateSpell(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); G.sel = (G.sel + 1) % G.box.length; updateSpell(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (canFinishShort()) finishShort(); else sayWord(); }
    }
  });
  var rT = 0; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(render, 120); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(render, 120); });
  window.__hoops = { G: G, K: K, FORCE: FORCE, P: function () { return P; }, render: render, startShot: startShot, endRound: endRound, dismissStarlightIntro: dismissStarlightIntro,
    measure: function () { var o = []; app.querySelectorAll('[data-k]').forEach(function (e) { var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return; var r = e.getBoundingClientRect();
      o.push({ k: e.getAttribute('data-k'), tag: e.tagName, t: (e.textContent || '').trim().slice(0, 14), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), cls: e.className && e.className.baseVal != null ? e.className.baseVal : e.className }); }); return o; } };
  G.log = [];
  frame();
  if (A.Music) try { A.Music.play('ballpark'); } catch (e) {}
  start();
})(window.Arcade);
