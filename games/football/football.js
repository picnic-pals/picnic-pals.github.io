/* Picnic Pals - Picnic Pass (football) UI, SVG field, sweep physics, animations, tap/drag & read-aloud. */
(function (A) {
  'use strict';

  var F = A.Football;
  var UI = A.UI;
  var V = A.Voice;
  if (UI && UI.boot) UI.boot();

  var P = A.Store && A.Store.active ? A.Store.active() : null;
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }

  var qs = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
    var parts = kv.split('=');
    if (parts[0]) qs[decodeURIComponent(parts[0])] = decodeURIComponent(parts[1] || '');
  });
  var FAST = qs.fast === '1';

  var FR = A.ROOT + 'assets/picnic/friends/';
  var BALL_IMG = A.ROOT + 'art/icons/picture_words/words2/football.png';
  var app = document.getElementById('fb');

  var track = F.bandOf(P);
  var throwMode = F.throwModeFor(track);
  var throwerId = F.throwerFor(P);
  var receiverIds = F.receiversFor(throwerId);

  var G = {
    track: track,
    throwMode: throwMode,
    throwerId: throwerId,
    receiverIds: receiverIds,
    drive: 1,
    totalDrives: F.MAX_DRIVES,
    down: 1,
    ballOn: F.START_YARD,
    touchdowns: 0,
    phase: 'question', // question | aim_tap | aim_angle | aim_dist | flying | td | done
    qSeq: 0,
    q: null,
    missedChoices: {},
    qCardSelected: false,
    showHint: false,
    hitStreak: 0,
    missStreak: 0,
    targets: [],
    angleDeg: -20,
    angleDir: 1,
    distNorm: 0.45,
    distDir: 1,
    lockedAngle: 0,
    rafId: 0,
    lastTs: 0,
    timers: [],
    cheerId: null,
    bannerText: '',
    bannerCls: '',
    flick: null
  };

  window.__football = { G: G, F: F, renderPanel: function () { renderPanel(); } };

  /* Phones held upright show a turn card. Tablets keep playing in portrait. */
  var turnQuery = window.matchMedia('(orientation: portrait) and (max-width: 599.98px)');
  var tabletQuery = window.matchMedia('(orientation: portrait) and (min-width: 600px)');
  function phoneUpright() { return window.innerHeight > window.innerWidth && window.innerWidth < 600; }
  function turnBlocked() { return turnPaused || phoneUpright(); }
  var turnPaused = false, turnPausedAt = 0, turnPausedTotal = 0;
  var gameStarted = false, leavingGame = false;
  var pendingWaits = [], deferredActions = [];
  var sweepStep = null, sweepSuspended = false;
  var flightStep = null, flightRaf = 0;
  var answerDragCancels = [];
  var lastSpeech = null, resumeSpeech = null;

  function gameNow() {
    return (turnPaused ? turnPausedAt : performance.now()) - turnPausedTotal;
  }
  A.PassTime = { now: gameNow, paused: function () { return turnPaused; } };

  function save() {
    try { if (A.Store && A.Store.save) A.Store.save(); } catch (e) {}
  }

  function sfx(name) {
    try { if (A.Audio && A.Audio.sfx) A.Audio.sfx(name); } catch (e) {}
  }

  function speakText(text, kind) {
    if (!text) return;
    lastSpeech = { text: text, kind: kind };
    if (turnPaused) { resumeSpeech = lastSpeech; return; }
    try {
      if (V && V.say) {
        V.say(Array.isArray(text) ? text : [{ text: text }], { kind: kind || 'prompt', bubble: false });
        return;
      }
    } catch (e) {}
    try {
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function armWait(w) {
    if (turnPaused) return;
    w.started = performance.now();
    w.id = setTimeout(function () {
      if (turnPaused) return;
      pendingWaits = pendingWaits.filter(function (x) { return x !== w; });
      w.resolve();
    }, w.remaining);
    G.timers.push(w.id);
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      var w = { resolve: resolve, remaining: FAST ? Math.min(ms, 40) : ms, id: 0, started: 0 };
      pendingWaits.push(w);
      armWait(w);
    });
  }

  function afterWait(ms, fn) {
    wait(ms).then(function () { whenPlaying(fn); });
  }

  function whenPlaying(fn) {
    if (leavingGame) return;
    if (turnPaused) deferredActions.push(fn);
    else fn();
  }

  function clearTimers() {
    G.timers.forEach(clearTimeout);
    G.timers = [];
    pendingWaits = [];
    deferredActions = [];
    sweepSuspended = false;
    if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
  }

  function goHome() {
    leavingGame = true;
    clearTimers();
    if (A.returnFromSecret) return A.returnFromSecret();
    if (A.go) A.go('index.html#games');
    else location.href = A.ROOT + 'index.html#games';
  }

  function yardToX(yard) {
    return Math.round(140 + (Math.max(0, Math.min(100, yard)) / 100) * 884);
  }

  function setBanner(text, cls) {
    G.bannerText = text || '';
    G.bannerCls = cls || '';
    var b = document.getElementById('fbBanner');
    if (!b) return;
    b.textContent = G.bannerText;
    b.className = 'fb-banner' + (G.bannerText ? ' on' : '') + (G.bannerCls ? ' ' + G.bannerCls : '');
  }

  function updateScoreboard() {
    var dEl = document.getElementById('fbDrive');
    var dnEl = document.getElementById('fbDown');
    var yEl = document.getElementById('fbBallOn');
    var tdEl = document.getElementById('fbTds');
    if (dEl) dEl.textContent = G.drive + ' of ' + G.totalDrives;
    if (dnEl) dnEl.textContent = F.ordinal(G.down);
    if (yEl) yEl.textContent = G.ballOn >= 100 ? 'TD' : String(G.ballOn);
    if (tdEl) tdEl.textContent = String(G.touchdowns);
    var los = document.getElementById('fbLos');
    if (los) {
      var lx = yardToX(G.ballOn);
      los.setAttribute('x1', lx);
      los.setAttribute('x2', lx);
    }
  }

  function friendUrl(id, pose) {
    return FR + id + '/' + (pose || 'front') + '_512.webp';
  }

  function buildShell() {
    app.innerHTML =
      '<header class="fb-top">' +
        '<div class="fb-top-left">' +
          '<button type="button" class="fb-pill fb-home" id="fbHome" aria-label="Home"><img src="' + A.ROOT + 'art/ui/home-128.webp" alt="" draggable="false"></button>' +
          '<div class="fb-pill fb-title">Picnic Pass</div>' +
          '<button type="button" class="fb-pill fb-speak" id="fbSpeak" aria-label="Read aloud">' +
            '<svg width="26" height="24" viewBox="0 0 30 28" aria-hidden="true"><path d="M3 10 H9 L17 3 V25 L9 18 H3 Z" fill="#5aa9f0"/><path d="M21 8 Q25 14 21 20" stroke="#5aa9f0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 4 Q31 14 24 24" stroke="#5aa9f0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="fb-top-right">' +
          '<div class="fb-pill fb-board" aria-label="Scoreboard">' +
            '<div class="cell"><div class="k">DRIVE</div><div class="v" id="fbDrive">1 of 2</div></div><div class="sep"></div>' +
            '<div class="cell"><div class="k">DOWN</div><div class="v" id="fbDown">1st</div></div><div class="sep"></div>' +
            '<div class="cell"><div class="k">BALL ON</div><div class="v" id="fbBallOn">20</div></div>' +
          '</div>' +
          '<div class="fb-pill fb-tds" aria-label="Touchdowns">' +
            '<svg width="34" height="22" viewBox="0 0 44 28" aria-hidden="true"><ellipse cx="22" cy="14" rx="20" ry="12" fill="#a8652f" stroke="#6e3f1a" stroke-width="2.5"/><path d="M8 6 Q5 14 8 22" stroke="#fff" stroke-width="3" fill="none"/><path d="M36 6 Q39 14 36 22" stroke="#fff" stroke-width="3" fill="none"/><line x1="16" y1="14" x2="28" y2="14" stroke="#fff" stroke-width="2.5"/><line x1="19" y1="11" x2="19" y2="17" stroke="#fff" stroke-width="2"/><line x1="25" y1="11" x2="25" y2="17" stroke="#fff" stroke-width="2"/></svg>' +
            '<span>Touchdowns</span><b id="fbTds">0</b>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<section class="fb-field-wrap" id="fbFieldWrap" aria-label="Football field">' +
        '<div class="fb-banner" id="fbBanner" role="status" aria-live="polite"></div>' +
        '<svg class="fb-svg" id="fbSvg" viewBox="0 0 1180 420" preserveAspectRatio="xMidYMid meet"></svg>' +
      '</section>' +
      '<section class="fb-panel" id="fbPanel" aria-label="Play card"></section>';

    var homeBtn = document.getElementById('fbHome');
    if (UI && UI.bindHome) UI.bindHome(homeBtn, goHome);
    else homeBtn.addEventListener('click', goHome);

    document.getElementById('fbSpeak').addEventListener('click', function () {
      if (turnBlocked()) return;
      sfx('pop');
      if (G.phase === 'question' && G.q) readCard();
      else if (G.phase === 'aim_tap') speakText('Tap a target to throw the football!', 'tap');
      else if (G.phase === 'aim_angle') speakText('Tap to set the angle!', 'tap');
      else if (G.phase === 'aim_dist') speakText('Tap to set the distance!', 'tap');
    });

    bindFieldPointer();
  }

  /* In tablet portrait, extend the playing field down the available space.
     Only the drawing changes; targets and throwing keep their game coordinates. */
  var tabletView = null;
  var ballView = { x: F.ORIGIN.x, y: F.ORIGIN.y, rot: null };

  function fieldView() {
    if (!tabletQuery.matches) return null;
    var wrap = document.getElementById('fbFieldWrap');
    if (!wrap) return null;
    var w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return null;
    var height = Math.round(1180 * h / w);
    if (height <= 470) return null;
    var top = Math.round(80 * 1180 / w);
    return { height: height, top: top, k: (height - 4 - top) / 370, key: w + 'x' + h };
  }
  function viewY(y) {
    return tabletView ? tabletView.top + (y - 48) * tabletView.k : y;
  }
  function inverseY(y) {
    return tabletView ? 48 + (y - tabletView.top) / tabletView.k : y;
  }
  function attr(el, name, value) { if (el) el.setAttribute(name, value); }
  function num(el, name) { return parseFloat(el.getAttribute(name)) || 0; }

  function positionBall() {
    var ball = document.getElementById('fbBall');
    if (!ball) return;
    ball.setAttribute('transform', 'translate(' + ballView.x + ' ' + viewY(+ballView.y) + ')' +
      (ballView.rot == null ? '' : ' rotate(' + ballView.rot + ')'));
  }

  function layoutTabletField(svg) {
    tabletView = fieldView();
    svg.setAttribute('viewBox', tabletView ? '0 0 1180 ' + tabletView.height : '0 0 1180 420');
    if (!tabletView) return;
    var k = tabletView.k;
    var friendScale = Math.min(2.05, Math.max(1.2, k * 0.9));

    Array.prototype.forEach.call(svg.children, function (el) {
      var tag = el.tagName.toLowerCase();
      if (tag === 'defs') {
        var clip = el.querySelector('rect');
        attr(clip, 'y', viewY(num(clip, 'y')));
        attr(clip, 'height', num(clip, 'height') * k);
      } else if (tag === 'image' || tag === 'rect') {
        attr(el, 'y', viewY(num(el, 'y')));
        attr(el, 'height', num(el, 'height') * k);
      } else if (tag === 'line') {
        attr(el, 'y1', viewY(num(el, 'y1')));
        attr(el, 'y2', viewY(num(el, 'y2')));
      } else if (tag === 'text') {
        if (el.hasAttribute('transform')) {
          var cy = viewY(250);
          attr(el, 'y', cy);
          attr(el, 'transform', 'rotate(90 1102 ' + cy + ')');
          attr(el, 'font-size', 64);
        } else {
          attr(el, 'y', tabletView.top + 44);
          attr(el, 'font-size', 32);
        }
      } else if (tag === 'g') {
        if (el.id === 'fbThrower') {
          var size = Math.min(176, 114 * friendScale);
          var x = 18;
          var y = viewY(F.ORIGIN.y) - size * 0.55;
          var im = el.querySelector('image'), pill = el.querySelector('rect'), label = el.querySelector('text');
          attr(im, 'x', x); attr(im, 'y', y); attr(im, 'width', size); attr(im, 'height', size);
          attr(pill, 'x', x + size / 2 - 75); attr(pill, 'y', y + size + 6);
          attr(pill, 'width', 150); attr(pill, 'height', 38); attr(pill, 'rx', 19);
          attr(label, 'x', x + size / 2); attr(label, 'y', y + size + 33); attr(label, 'font-size', 25);
        } else if (el.id === 'fbAimGroup') {
          var points = [];
          for (var a = -60; a <= 60; a += 10) {
            var rad = a * Math.PI / 180;
            points.push((F.ORIGIN.x + Math.cos(rad) * 135).toFixed(1) + ' ' +
              viewY(F.ORIGIN.y + Math.sin(rad) * 135).toFixed(1));
          }
          attr(el.querySelector('path'), 'd', 'M ' + points.join(' L '));
        } else if (el.id === 'fbBall') {
          var ballImage = el.querySelector('image');
          attr(ballImage, 'x', -38); attr(ballImage, 'y', -38);
          attr(ballImage, 'width', 76); attr(ballImage, 'height', 76);
        } else if (el.id === 'fbFlickLineWrap' || el.id === 'fbFx') {
          // Dynamic drawing applies the tablet coordinates itself.
        } else if (el.classList.contains('fb-target-hit')) {
          var t = G.targets.filter(function (target) { return target.id === el.getAttribute('data-target'); })[0];
          if (!t) return;
          var ts = Math.min(1.5, friendScale);
          var cy2 = viewY(t.y);
          var r = t.r * ts;
          el.querySelectorAll('circle').forEach(function (c) {
            attr(c, 'cy', cy2);
            attr(c, 'r', num(c, 'r') * ts);
          });
          var fsize = 84 * friendScale;
          var fy = cy2 + r + 8;
          var labelH = 36;
          var bottom = tabletView.height - 22;
          if (fy + fsize + 2 + labelH > bottom) fsize = Math.max(84, bottom - fy - 2 - labelH);
          var pillY = fy + fsize + 2;
          var line = el.querySelector('line');
          attr(line, 'y1', cy2 + r - 4); attr(line, 'y2', fy + 24);
          var texts = el.querySelectorAll('text');
          attr(texts[0], 'y', cy2 - r - 15); attr(texts[0], 'font-size', 25);
          attr(texts[0], 'stroke-width', 6);
          var image = el.querySelector('image');
          attr(image, 'x', t.x - fsize / 2); attr(image, 'y', fy);
          attr(image, 'width', fsize); attr(image, 'height', fsize);
          var name = el.querySelector('rect');
          attr(name, 'x', t.x - 76); attr(name, 'y', pillY);
          attr(name, 'width', 152); attr(name, 'height', labelH); attr(name, 'rx', 18);
          attr(texts[1], 'y', pillY + 26); attr(texts[1], 'font-size', 24);
        } else if (el.querySelector('line')) {
          if (el.getAttribute('stroke') === '#ffd23f') {
            // Keep the goal post's proportions.
            attr(el, 'transform', 'translate(0 ' + (tabletView.top - 48) + ')');
          } else {
            Array.prototype.forEach.call(el.querySelectorAll('line'), function (line) {
              attr(line, 'y1', viewY(num(line, 'y1')));
              attr(line, 'y2', viewY(num(line, 'y2')));
            });
          }
        }
      }
    });
    drawAimGraphics();
  }

  // KG-94: a long thrower name (up to 16 letters) must sit inside its name pill, and the pill inside the field.
  function fitThrowerPill(svg) {
    var g = document.getElementById('fbThrower');
    if (!g || !svg.viewBox || !svg.viewBox.baseVal.width) return;
    var pill = g.querySelector('rect'), label = g.querySelector('text');
    if (!pill || !label) return;
    var len = 0;
    try { len = label.getComputedTextLength(); } catch (e) { return; }
    if (!len) return;
    var vb = svg.viewBox.baseVal;
    var sr = svg.getBoundingClientRect(), pr = pill.getBoundingClientRect();
    if (!sr.width || !pr.width) return;
    var unit = sr.width / vb.width;
    var attrW = num(pill, 'width');
    var scaleX = (pr.width / unit) / attrW || 1;
    var need = (len + 26) / scaleX;
    var w = Math.max(attrW, need);
    var cx = num(label, 'x');
    var x = cx - w / 2;
    var m = 10;
    if (x < vb.x + m) x = vb.x + m;
    if (x + w > vb.x + vb.width - m) x = vb.x + vb.width - m - w;
    attr(pill, 'width', w.toFixed(1));
    attr(pill, 'x', x.toFixed(1));
    if (Math.abs(x + w / 2 - cx) > 0.5) attr(label, 'x', (x + w / 2).toFixed(1));
  }

  function renderField() {
    var svg = document.getElementById('fbSvg');
    if (!svg) return;
    var targets = G.targets;
    var losX = yardToX(G.ballOn);
    var throwerPose = (G.phase === 'td' || G.phase === 'done') ? 'cheering' : (G.phase === 'question' ? 'front' : 'happy');

    var yardLines = '';
    var yardNums = [10, 20, 30, 40, 50, 40, 30, 20, 10];
    for (var i = 0; i < 10; i++) {
      var x = 96 + i * 96;
      yardLines += '<line x1="' + x + '" y1="48" x2="' + x + '" y2="412" stroke="#ffffff" stroke-width="4" opacity="0.88"/>';
    }
    var numsSvg = '';
    for (var j = 0; j < yardNums.length; j++) {
      var nx = 192 + j * 96;
      numsSvg += '<text x="' + nx + '" y="76" font-family="Fredoka Arcade, sans-serif" font-weight="700" font-size="22" fill="#ffffff" opacity="0.95" text-anchor="middle">' + yardNums[j] + '</text>';
    }

    var targetsSvg = targets.map(function (t) {
      var isCheering = (G.cheerId === t.id) || G.phase === 'td' || G.phase === 'done';
      var pose = isCheering ? 'cheering' : 'happy';
      var fx = t.x - 42;
      var fy = t.y + t.r + 6;
      var pillY = fy + 86;
      var fName = F.friendName(t.friend);
      var highlight = (G.phase === 'aim_tap') ? ' stroke="#ffd23f" stroke-width="4"' : '';
      return '<g class="fb-target-hit" data-target="' + t.id + '">' +
        '<line x1="' + t.x + '" y1="' + (t.y + t.r - 4) + '" x2="' + t.x + '" y2="' + (fy + 18) + '" stroke="#b5793f" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="' + t.x + '" cy="' + t.y + '" r="' + t.r + '" fill="#ffffff" stroke="' + t.color + '" stroke-width="9"/>' +
        '<circle cx="' + t.x + '" cy="' + t.y + '" r="' + Math.round(t.r * 0.42) + '" fill="' + t.color + '"/>' +
        (highlight ? '<circle cx="' + t.x + '" cy="' + t.y + '" r="' + (t.r + 8) + '" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="8 6"/>' : '') +
        '<text x="' + t.x + '" y="' + (t.y - t.r - 8) + '" font-family="Fredoka Arcade, sans-serif" font-weight="700" font-size="15" fill="#fffdf5" stroke="#3f6b4a" stroke-width="4" paint-order="stroke" text-anchor="middle">+' + t.yards + ' yds</text>' +
        '<image href="' + friendUrl(t.friend, pose) + '" x="' + fx + '" y="' + fy + '" width="84" height="84"/>' +
        '<rect x="' + (t.x - 46) + '" y="' + pillY + '" width="92" height="24" rx="12" fill="#fffdf5" stroke="#e3d6f5" stroke-width="2.5"/>' +
        '<text x="' + t.x + '" y="' + (pillY + 17) + '" font-family="Fredoka Arcade, sans-serif" font-weight="700" font-size="15" fill="#4a3b6b" text-anchor="middle">' + A.esc(fName) + '</text>' +
      '</g>';
    }).join('');

    var tName = F.friendName(G.throwerId);
    var showSweep = (G.phase === 'aim_angle' || G.phase === 'aim_dist');

    // 120-degree angle sweep arc centered on ORIGIN (x:135, y:225), radius 135, -60 to +60 deg
    var arcR = 135;
    var ax1 = F.ORIGIN.x + Math.cos(-60 * Math.PI / 180) * arcR;
    var ay1 = F.ORIGIN.y + Math.sin(-60 * Math.PI / 180) * arcR;
    var ax2 = F.ORIGIN.x + Math.cos(60 * Math.PI / 180) * arcR;
    var ay2 = F.ORIGIN.y + Math.sin(60 * Math.PI / 180) * arcR;

    var sweepSvg = '';
    if (showSweep) {
      sweepSvg =
        '<g id="fbAimGroup">' +
          '<path d="M ' + ax1.toFixed(1) + ' ' + ay1.toFixed(1) + ' A ' + arcR + ' ' + arcR + ' 0 0 1 ' + ax2.toFixed(1) + ' ' + ay2.toFixed(1) + '" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="9 8" opacity="0.9"/>' +
          '<line id="fbNeedle" x1="' + F.ORIGIN.x + '" y1="' + F.ORIGIN.y + '" x2="' + (F.ORIGIN.x + 135) + '" y2="' + F.ORIGIN.y + '" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>' +
          '<circle id="fbNeedleTip" cx="' + (F.ORIGIN.x + 135) + '" cy="' + F.ORIGIN.y + '" r="10" fill="#ffd23f" stroke="#ffffff" stroke-width="3"/>' +
          '<line id="fbDistLine" x1="' + F.ORIGIN.x + '" y1="' + F.ORIGIN.y + '" x2="' + F.ORIGIN.x + '" y2="' + F.ORIGIN.y + '" stroke="#ffffff" stroke-width="5" stroke-dasharray="6 10" stroke-linecap="round" opacity="' + (G.phase === 'aim_dist' ? '0.95' : '0') + '"/>' +
          '<circle id="fbDistDot" cx="' + F.ORIGIN.x + '" cy="' + F.ORIGIN.y + '" r="14" fill="#ff8f3f" stroke="#ffffff" stroke-width="4" opacity="' + (G.phase === 'aim_dist' ? '1' : '0') + '"/>' +
        '</g>';
    }

    svg.innerHTML =
      '<defs>' +
        '<clipPath id="fbEndzoneClip"><rect x="1024" y="48" width="156" height="372"/></clipPath>' +
      '</defs>' +
      '<image href="' + A.ROOT + 'art/football/football_A_field_grass_day.jpg" x="0" y="48" width="1180" height="372" preserveAspectRatio="xMidYMid slice"/>' +
      '<image href="' + A.ROOT + 'art/football/football_A_endzone.jpg" x="1024" y="48" width="156" height="372" preserveAspectRatio="xMidYMid slice" clip-path="url(#fbEndzoneClip)"/>' +
      '<g stroke="#ffffff" stroke-width="2.5" opacity="0.35">' +
        '<line x1="1024" y1="100" x2="1180" y2="100"/><line x1="1024" y1="150" x2="1180" y2="150"/><line x1="1024" y1="200" x2="1180" y2="200"/>' +
        '<line x1="1024" y1="250" x2="1180" y2="250"/><line x1="1024" y1="300" x2="1180" y2="300"/><line x1="1024" y1="350" x2="1180" y2="350"/>' +
      '</g>' +
      yardLines +
      '<line x1="1024" y1="48" x2="1024" y2="412" stroke="#ffffff" stroke-width="7"/>' +
      numsSvg +
      '<text x="1102" y="250" transform="rotate(90 1102 250)" font-family="Fredoka Arcade, sans-serif" font-weight="700" font-size="44" fill="#ffffff" text-anchor="middle" letter-spacing="6">PICNIC</text>' +
      '<g stroke="#ffd23f" stroke-width="7" stroke-linecap="round" fill="none">' +
        '<line x1="1136" y1="145" x2="1136" y2="98"/><line x1="1114" y1="98" x2="1158" y2="98"/>' +
        '<line x1="1114" y1="98" x2="1114" y2="68"/><line x1="1158" y1="98" x2="1158" y2="68"/>' +
      '</g>' +
      '<line id="fbLos" x1="' + losX + '" y1="84" x2="' + losX + '" y2="410" stroke="#ffd23f" stroke-width="5" stroke-dasharray="12 9"/>' +
      '<rect x="0" y="408" width="1180" height="10" fill="#ffffff" opacity="0.88"/>' +
      targetsSvg +
      sweepSvg +
      '<g id="fbFlickLineWrap"></g>' +
      '<g id="fbThrower">' +
        '<image href="' + friendUrl(G.throwerId, throwerPose) + '" x="26" y="180" width="114" height="114"/>' +
        '<rect x="34" y="300" width="98" height="26" rx="13" fill="#fffdf5" stroke="#e3d6f5" stroke-width="2.5"/>' +
        '<text x="83" y="318" font-family="Fredoka Arcade, sans-serif" font-weight="700" font-size="16" fill="#4a3b6b" text-anchor="middle">' + A.esc(tName) + '</text>' +
      '</g>' +
      '<g id="fbBall" transform="translate(' + F.ORIGIN.x + ' ' + F.ORIGIN.y + ')">' +
        '<image href="' + BALL_IMG + '" x="-26" y="-26" width="52" height="52"/>' +
      '</g>' +
      '<g id="fbFx"></g>';

    ballView = { x: F.ORIGIN.x, y: F.ORIGIN.y, rot: null };
    layoutTabletField(svg);
    fitThrowerPill(svg);
    if (tabletView) positionBall();

    // Tap target handlers in tap mode
    if (G.phase === 'aim_tap') {
      Array.prototype.forEach.call(svg.querySelectorAll('.fb-target-hit'), function (el) {
        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (G.phase !== 'aim_tap') return;
          var tid = el.getAttribute('data-target');
          launchThrow('tap', { targetId: tid });
        });
      });
    }
  }

  function readCard() {
    if (turnBlocked()) return;
    A.PassPractice.listen(G.q);
    speakText(G.q.say || G.q.prompt, 'tap');
  }

  // Picnic Pass only: drawn pictures replace emoji that survive question compaction.
  // Rhyme art is chosen by the word beside the emoji, so a look-alike emoji still shows the right picture.
  var PASS_WORD_PIC = {
    balloon: 'rhymes/balloon.png', bat: 'rhymes/bat.png', bear: 'rhymes/bear.png', bed: 'rhymes/bed.png',
    bee: 'rhymes/bee.png', boat: 'rhymes/boat.png', bread: 'rhymes/bread.png', car: 'rhymes/car.png',
    cat: 'rhymes/cat.png', chain: 'rhymes/chain.png', chair: 'rhymes/chair.png', clock: 'rhymes/clock.png',
    coat: 'rhymes/coat.png', eye: 'rhymes/eye.png', fly: 'rhymes/fly.png', goat: 'rhymes/goat.png',
    guitar: 'rhymes/guitar.png', hair: 'rhymes/hair.png', hat: 'rhymes/hat.png', head: 'rhymes/head.png',
    jar: 'rhymes/jar.png', key: 'rhymes/key.png', knee: 'rhymes/knee.png', lock: 'rhymes/lock.png',
    mat: 'rhymes/mat.png', moon: 'rhymes/moon.png', pear: 'rhymes/pear.png', pie: 'rhymes/pie.png',
    plane: 'rhymes/plane.png', raccoon: 'rhymes/raccoon.png', rain: 'rhymes/rain.png', rake: 'rhymes/rake.png',
    rat: 'rhymes/rat.png', red: 'rhymes/red.png', rock: 'rhymes/rock.png', sled: 'rhymes/sled.png',
    snake: 'rhymes/snake.png', snowflake: 'rhymes/snowflake.png', sock: 'rhymes/sock.png', spoon: 'rhymes/spoon.png',
    star: 'rhymes/star.png', three: 'rhymes/three_numeral.png', tie: 'rhymes/tie.png', train: 'rhymes/train.png',
    tree: 'rhymes/tree.png', six: 'rhymes/six_numeral.png', ten: 'rhymes/ten_numeral.png'
  };
  var PASS_EMOJI_PIC = {
    '6️⃣': 'rhymes/six_numeral.png',
    '6️⃣': 'rhymes/six_numeral.png',
    '🔟': 'rhymes/ten_numeral.png'
  };
  var EMOJI_RUN = /(?:[0-9#*]️?⃣|\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)/gu;

  function picUrl(file) {
    return A.ROOT + 'art/icons/picture_words/' + file;
  }

  function inlinePic(file, alt) {
    return '<img class="fb-inline-pic" src="' + A.esc(picUrl(file)) + '" alt="' + A.esc(alt || '') + '" draggable="false">';
  }

  function formatPromptHtml(text, q) {
    var prompt = String(text || '');
    // Picture-only clue: the picture was pulled out of the sentence, leaving "Which word goes with ?".
    if (q && q.picture && /^Which word goes with\s*\?$/.test(prompt.trim())) {
      prompt = 'Which word goes with this picture?';
    }
    var out = '';
    var last = 0;
    var m;
    EMOJI_RUN.lastIndex = 0;
    while ((m = EMOJI_RUN.exec(prompt))) {
      out += A.esc(prompt.slice(last, m.index));
      var after = prompt.slice(m.index + m[0].length);
      var wordMatch = after.match(/^\s*([A-Za-z]+)/);
      var word = wordMatch ? wordMatch[1].toLowerCase() : '';
      var file = (word && PASS_WORD_PIC[word]) || PASS_EMOJI_PIC[m[0]] || null;
      if (file) out += inlinePic(file, word || '');
      // Unknown emoji are dropped rather than shown. The Picnic Pass emoji test fails if one is dropped without art.
      last = m.index + m[0].length;
    }
    out += A.esc(prompt.slice(last));
    return out.replace(/___/g, '<span class="fb-blank" aria-label="blank"></span>');
  }

  function renderPanel() {
    var panel = document.getElementById('fbPanel');
    if (!panel) return;

    if (G.phase === 'question') {
      var q = G.q;
      var visHtml = '';
      if (q.visual) {
        var g1 = '', g2 = '';
        for (var a = 0; a < q.visual.a; a++) g1 += '<img src="' + A.ROOT + q.visual.icon + '" alt="" draggable="false">';
        for (var b = 0; b < q.visual.b; b++) g2 += '<img src="' + A.ROOT + q.visual.icon + '" alt="" draggable="false">';
        visHtml = '<div class="fb-visual"><span class="fb-vis-grp">' + g1 + '</span><span class="fb-vis-plus">+</span><span class="fb-vis-grp">' + g2 + '</span></div>';
      }
      var askText = G.showHint || q.assisted ? q.hint : q.ask;
      if (q.picture) visHtml = '<img class="fb-clue" alt="Picture clue" src="' + A.esc(q.picture) + '">';
      if (q.dots) visHtml = '<div class="fb-dots" role="img" aria-label="' + q.dots + ' dots">' + '<i></i>'.repeat(q.dots) + '</div>';
      var threeCls = q.choices.length === 3 ? ' three' : '';
      var answersHtml = q.choices.map(function (c, i) {
        var isWrong = !!G.missedChoices[i];
        var picHtml = c.img ? '<img src="' + A.ROOT + c.img + '" alt="" draggable="false">' : '';
        return '<button type="button" class="fb-ans' + (c.img ? ' has-pic' : '') + (isWrong ? ' wrong' : '') + '" data-idx="' + i + '"' + (isWrong ? ' disabled' : '') + '>' +
          picHtml + (c.picture ? '<img src="' + A.esc(c.picture) + '" alt="' + A.esc(c.label) + '">' : '<span>' + A.esc(c.label) + '</span>') + '</button>';
      }).join('');

      panel.innerHTML =
        '<div class="fb-qcard' + (G.qCardSelected ? ' selected' : '') + '" id="fbQCard" role="button" tabindex="0" aria-label="Play card">' +
          '<div class="fb-qlabel">PLAY CARD</div>' +
          '<div class="fb-prompt">' + formatPromptHtml(q.prompt, q) + '</div>' +
          visHtml +
          '<div class="fb-ask' + (G.showHint ? ' hint' : '') + '">' + A.esc(askText) + '</div>' +
        '</div>' +
        '<div class="fb-answers' + threeCls + '" id="fbAnswers">' + answersHtml + '</div>';

      var qCard = document.getElementById('fbQCard');
      qCard.addEventListener('click', function () {
        if (turnBlocked() || G.phase !== 'question') return;
        G.qCardSelected = true;
        qCard.classList.add('selected');
        readCard();
      });

      bindAnswerInteractions();
      return;
    }

    if (G.phase === 'aim_tap') {
      panel.innerHTML =
        '<div class="fb-throw-panel">' +
          '<div class="fb-throw-info">' +
            '<div class="fb-throw-title">Throw the football!</div>' +
            '<div class="fb-throw-sub">Tap any friend\'s target on the field, or drag the ball to a target!</div>' +
          '</div>' +
          '<button type="button" class="fb-action-btn green" id="fbQuickThrow">Throw to Jammy!</button>' +
        '</div>';
      var qt = document.getElementById('fbQuickThrow');
      var firstTarget = G.targets[0];
      qt.textContent = 'Throw to ' + F.friendName(firstTarget.friend) + '!';
      qt.addEventListener('click', function () {
        if (G.phase === 'aim_tap') launchThrow('tap', { targetId: firstTarget.id });
      });
      return;
    }

    if (G.phase === 'aim_angle') {
      panel.innerHTML =
        '<div class="fb-throw-panel">' +
          '<div class="fb-throw-info">' +
            '<div class="fb-throw-title">Step 1: Set the angle!</div>' +
            '<div class="fb-throw-sub">Tap the button, tap the field, or drag from the ball to throw!</div>' +
          '</div>' +
          '<button type="button" class="fb-action-btn" id="fbLockBtn">Lock Angle!</button>' +
        '</div>';
      document.getElementById('fbLockBtn').addEventListener('click', lockCurrentSweep);
      return;
    }

    if (G.phase === 'aim_dist') {
      panel.innerHTML =
        '<div class="fb-throw-panel">' +
          '<div class="fb-throw-info">' +
            '<div class="fb-throw-title">Step 2: Set the distance!</div>' +
            '<div class="fb-throw-sub">Tap when the orange dot reaches your receiver\'s target!</div>' +
            '<div class="fb-meter"><div class="fb-meter-fill" id="fbMeterFill"></div><div class="fb-meter-knob" id="fbMeterKnob"></div></div>' +
          '</div>' +
          '<button type="button" class="fb-action-btn green" id="fbLockBtn">Throw!</button>' +
        '</div>';
      document.getElementById('fbLockBtn').addEventListener('click', lockCurrentSweep);
      return;
    }

    if (G.phase === 'flying' || G.phase === 'td') {
      panel.innerHTML =
        '<div class="fb-throw-panel">' +
          '<div class="fb-throw-info">' +
            '<div class="fb-throw-title">' + (G.phase === 'td' ? 'Touchdown!' : 'Here goes the pass!') + '</div>' +
            '<div class="fb-throw-sub">' + (G.phase === 'td' ? 'The whole picnic team cheers!' : 'Watch the ball fly downfield!') + '</div>' +
          '</div>' +
        '</div>';
    }
  }

  function bindAnswerInteractions() {
    answerDragCancels = [];
    var qCard = document.getElementById('fbQCard');
    var btns = app.querySelectorAll('.fb-ans');
    Array.prototype.forEach.call(btns, function (btn) {
      var idx = +btn.getAttribute('data-idx');
      var dragState = null;

      // Enter, Space and assistive technology activate buttons without a pointer.
      btn.addEventListener('click', function (ev) {
        if (!ev.detail && !btn.disabled) submitAnswer(idx, btn);
      });
      btn.addEventListener('pointerdown', function (ev) {
        if (G.phase !== 'question' || btn.disabled) return;
        dragState = {
          id: ev.pointerId,
          startX: ev.clientX,
          startY: ev.clientY,
          moved: false,
          ghost: null
        };
        try { btn.setPointerCapture(ev.pointerId); } catch (e) {}
      });

      btn.addEventListener('pointermove', function (ev) {
        if (!dragState || ev.pointerId !== dragState.id) return;
        var dist = Math.hypot(ev.clientX - dragState.startX, ev.clientY - dragState.startY);
        if (!dragState.moved && dist > 12) {
          dragState.moved = true;
          var g = btn.cloneNode(true);
          g.className = btn.className + ' fb-drag-ghost';
          g.style.width = btn.offsetWidth + 'px';
          g.style.height = btn.offsetHeight + 'px';
          document.body.appendChild(g);
          dragState.ghost = g;
          if (qCard) qCard.classList.add('drop-ready');
        }
        if (dragState.ghost) {
          dragState.ghost.style.left = ev.clientX + 'px';
          dragState.ghost.style.top = ev.clientY + 'px';
        }
      });

      function finishPointer(ev, cancelled) {
        if (!dragState || ev.pointerId !== dragState.id) return;
        var st = dragState;
        dragState = null;
        if (st.ghost && st.ghost.parentNode) st.ghost.parentNode.removeChild(st.ghost);
        if (qCard) qCard.classList.remove('drop-ready');
        if (cancelled || G.phase !== 'question' || btn.disabled) return;
        if (!st.moved) {
          // Plain tap submits answer
          submitAnswer(idx, btn);
          return;
        }
        // Dropped onto Play Card (or anywhere near it) submits answer
        if (qCard) {
          var r = qCard.getBoundingClientRect();
          if (ev.clientX >= r.left - 30 && ev.clientX <= r.right + 30 && ev.clientY >= r.top - 30 && ev.clientY <= r.bottom + 30) {
            submitAnswer(idx, btn);
          }
        }
      }

      btn.addEventListener('pointerup', function (ev) { finishPointer(ev, false); });
      btn.addEventListener('pointercancel', function (ev) { finishPointer(ev, true); });
      answerDragCancels.push(function () {
        if (dragState) finishPointer({ pointerId: dragState.id }, true);
      });
    });
  }

  function submitAnswer(idx, btnEl) {
    if (turnBlocked()) return;
    if (G.phase !== 'question' || !G.q) return;
    var ok = (idx === G.q.answer);
    var firstTry = Object.keys(G.missedChoices).length === 0;
    A.PassPractice.record(P, G.q, ok, !firstTry, idx);
    if (!firstTry) save();
    if (firstTry) {
      F.recordAnswer(P, ok, G.q);
      save();
    }

    if (ok) {
      // Ignore repeated input while the success animation is playing.
      G.phase = 'answered';
      sfx('win');
      if (btnEl) btnEl.classList.add('right');
      setBanner('Great play! Time to throw!', 'good');
      speakText('Great play! Time to throw!');
      G.qSeq++;
      afterWait(420, function () {
        if (G.phase !== 'answered') return;
        enterThrowPhase();
      });
    } else {
      sfx('oops');
      G.missedChoices[idx] = true;
      G.showHint = true;
      if (btnEl) {
        btnEl.classList.add('wrong');
        btnEl.disabled = true;
      }
      setBanner('Incomplete, try again!', 'oops');
      speakText('Incomplete, try again! ' + (G.q.hint || ''));
      renderPanel();
    }
  }

  function enterThrowPhase() {
    G.targets = F.targetsFor(G.track, G.receiverIds, G.missStreak);
    G.cheerId = null;
    if (G.throwMode === 'tap') {
      G.phase = 'aim_tap';
      setBanner('Tap a target to throw!', '');
      renderField();
      renderPanel();
      return;
    }
    G.phase = 'aim_angle';
    G.angleDeg = -45;
    G.angleDir = 1;
    setBanner('Tap to set the angle!', '');
    renderField();
    renderPanel();
    startSweepLoop();
  }

  function startSweepLoop() {
    if (G.rafId) cancelAnimationFrame(G.rafId);
    G.lastTs = performance.now();
    var speed = F.sweepSpeedFor(G.track, G.hitStreak, G.missStreak);

    function step(ts) {
      if (turnPaused) { sweepSuspended = true; G.rafId = 0; return; }
      var dt = Math.min(0.05, (ts - G.lastTs) / 1000);
      G.lastTs = ts;

      if (G.phase === 'aim_angle') {
        G.angleDeg += G.angleDir * (92 * speed) * dt;
        if (G.angleDeg >= 60) { G.angleDeg = 60; G.angleDir = -1; }
        if (G.angleDeg <= -60) { G.angleDeg = -60; G.angleDir = 1; }
        drawAimGraphics();
        G.rafId = requestAnimationFrame(step);
      } else if (G.phase === 'aim_dist') {
        G.distNorm += G.distDir * (0.68 * speed) * dt;
        if (G.distNorm >= 1.0) { G.distNorm = 1.0; G.distDir = -1; }
        if (G.distNorm <= 0.25) { G.distNorm = 0.25; G.distDir = 1; }
        drawAimGraphics();
        G.rafId = requestAnimationFrame(step);
      } else {
        G.rafId = 0;
      }
    }
    sweepStep = step;
    if (turnPaused) { sweepSuspended = true; G.rafId = 0; }
    else G.rafId = requestAnimationFrame(step);
  }

  function drawAimGraphics() {
    var needle = document.getElementById('fbNeedle');
    var tip = document.getElementById('fbNeedleTip');
    var ang = (G.phase === 'aim_dist') ? G.lockedAngle : G.angleDeg;
    var rad = ang * Math.PI / 180;
    var nx = F.ORIGIN.x + Math.cos(rad) * 135;
    var ny = F.ORIGIN.y + Math.sin(rad) * 135;
    ny = viewY(ny);
    if (needle) needle.setAttribute('y1', tabletView ? viewY(F.ORIGIN.y) : F.ORIGIN.y);
    if (needle) { needle.setAttribute('x2', nx.toFixed(1)); needle.setAttribute('y2', ny.toFixed(1)); }
    if (tip) { tip.setAttribute('cx', nx.toFixed(1)); tip.setAttribute('cy', ny.toFixed(1)); }

    if (G.phase === 'aim_dist') {
      var distPx = G.distNorm * F.MAX_DIST;
      var dx = F.ORIGIN.x + Math.cos(rad) * distPx;
        var dy = viewY(F.ORIGIN.y + Math.sin(rad) * distPx);
        if (dl) dl.setAttribute('y1', viewY(F.ORIGIN.y));
      var dl = document.getElementById('fbDistLine');
      var dd = document.getElementById('fbDistDot');
      if (dl) { dl.setAttribute('x2', dx.toFixed(1)); dl.setAttribute('y2', dy.toFixed(1)); dl.setAttribute('opacity', '0.95'); }
      if (dd) { dd.setAttribute('cx', dx.toFixed(1)); dd.setAttribute('cy', dy.toFixed(1)); dd.setAttribute('opacity', '1'); }
      var pct = Math.round(((G.distNorm - 0.25) / 0.75) * 100);
      var fill = document.getElementById('fbMeterFill');
      var knob = document.getElementById('fbMeterKnob');
      if (fill) fill.style.width = pct + '%';
      if (knob) knob.style.left = pct + '%';
    }
  }

  function lockCurrentSweep() {
    if (turnBlocked()) return;
    if (G.phase === 'aim_angle') {
      sfx('pop');
      G.lockedAngle = G.angleDeg;
      if (G.throwMode === 'angle') {
        if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
        launchThrow('angle', { angleDeg: G.lockedAngle, missStreak: G.missStreak });
      } else {
        G.phase = 'aim_dist';
        G.distNorm = 0.25;
        G.distDir = 1;
        setBanner('Tap to set the distance!', '');
        renderPanel();
        drawAimGraphics();
      }
      return;
    }
    if (G.phase === 'aim_dist') {
      sfx('pop');
      if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
      launchThrow('both', { angleDeg: G.lockedAngle, distNorm: G.distNorm, missStreak: G.missStreak });
    }
  }

  function clientToSvg(clientX, clientY) {
    var svg = document.getElementById('fbSvg');
    if (!svg) return { x: 590, y: 210 };
    var rect = svg.getBoundingClientRect();
    if (tabletView) {
      var matrix = svg.getScreenCTM();
      if (matrix) {
        var point = svg.createSVGPoint();
        point.x = clientX; point.y = clientY;
        point = point.matrixTransform(matrix.inverse());
        return { x: point.x, y: inverseY(point.y) };
      }
    }
    var sx = 1180 / Math.max(1, rect.width);
    var sy = 420 / Math.max(1, rect.height);
    // Account for preserveAspectRatio="xMidYMid meet"
    var scale = Math.max(sx, sy);
    var dispW = 1180 / scale;
    var dispH = 420 / scale;
    var offX = rect.left + (rect.width - dispW) / 2;
    var offY = rect.top + (rect.height - dispH) / 2;
    return {
      x: (clientX - offX) * scale,
      y: (clientY - offY) * scale
    };
  }

  function bindFieldPointer() {
    var wrap = document.getElementById('fbFieldWrap');
    if (!wrap) return;
    wrap.addEventListener('pointerdown', function (ev) {
      if (G.phase !== 'aim_angle' && G.phase !== 'aim_dist' && G.phase !== 'aim_tap') return;
      var pt = clientToSvg(ev.clientX, ev.clientY);
      var hitEl = ev.target && ev.target.closest ? ev.target.closest('.fb-target-hit') : null;
      G.flick = { id: ev.pointerId, startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y, moved: false, targetId: hitEl ? hitEl.getAttribute('data-target') : null };
    });

    wrap.addEventListener('pointermove', function (ev) {
      if (!G.flick || ev.pointerId !== G.flick.id) return;
      var pt = clientToSvg(ev.clientX, ev.clientY);
      G.flick.curX = pt.x;
      G.flick.curY = pt.y;
      if (Math.hypot(pt.x - G.flick.startX, pt.y - G.flick.startY) > 22) {
        G.flick.moved = true;
        var flWrap = document.getElementById('fbFlickLineWrap');
        if (flWrap) {
          flWrap.innerHTML =
            '<line x1="' + F.ORIGIN.x + '" y1="' + viewY(F.ORIGIN.y) + '" x2="' + pt.x.toFixed(1) + '" y2="' + viewY(pt.y).toFixed(1) + '" stroke="#ffd23f" stroke-width="5" stroke-dasharray="8 8" stroke-linecap="round"/>' +
            '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="12" fill="#ff8f3f" stroke="#ffffff" stroke-width="3"/>';
        }
      }
    });

    function endFlick(ev, cancelled) {
      if (!G.flick || ev.pointerId !== G.flick.id) return;
      var fl = G.flick;
      G.flick = null;
      var flWrap = document.getElementById('fbFlickLineWrap');
      if (flWrap) flWrap.innerHTML = '';
      if (cancelled) return;

      if (fl.moved) {
        if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
        launchThrow('both', { point: { x: fl.curX, y: fl.curY }, missStreak: G.missStreak });
      } else if (G.phase === 'aim_tap' && fl.targetId) {
        launchThrow('tap', { targetId: fl.targetId });
      } else if (G.phase === 'aim_angle' || G.phase === 'aim_dist') {
        lockCurrentSweep();
      }
    }

    wrap.addEventListener('pointerup', function (ev) { endFlick(ev, false); });
    wrap.addEventListener('pointercancel', function (ev) { endFlick(ev, true); });
  }

  function animateBallFlight(endX, endY) {
    return new Promise(function (resolve) {
      var ball = document.getElementById('fbBall');
      if (!ball) { resolve(); return; }
      var startX = F.ORIGIN.x;
      var startY = F.ORIGIN.y;
      var dur = FAST ? 80 : 560;
      var t0 = gameNow();
      var arcH = Math.min(130, 55 + Math.abs(endX - startX) * 0.1);

      function frame(ts) {
        flightRaf = 0;
        if (leavingGame) return;
        if (turnPaused) return;
        var p = Math.min(1, (gameNow() - t0) / dur);
        var x = startX + (endX - startX) * p;
        var y = startY + (endY - startY) * p - Math.sin(p * Math.PI) * arcH;
        var rot = -25 + p * 60;
        ballView = { x: x, y: y, rot: rot.toFixed(1) };
        if (tabletView) positionBall();
        else ball.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ')');
        if (p < 1) flightRaf = requestAnimationFrame(frame);
        else { flightStep = null; resolve(); }
      }
      flightStep = frame;
      if (!turnPaused) flightRaf = requestAnimationFrame(frame);
    });
  }

  function showConfetti(cx, cy) {
    var fx = document.getElementById('fbFx');
    if (!fx) return;
    var colors = ['#ff8fb1', '#ffd23f', '#62d4a5', '#5aa9f0', '#c9b2ff', '#ff8f3f'];
    var dots = '';
    for (var i = 0; i < 18; i++) {
      var a = (i / 18) * Math.PI * 2;
      var r = 34 + (i % 3) * 24;
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      dots += '<circle cx="' + x.toFixed(1) + '" data-y="' + y.toFixed(1) + '" cy="' + viewY(y).toFixed(1) + '" r="7" fill="' + colors[i % colors.length] + '"/>';
    }
    fx.innerHTML = dots;
  }

  function launchThrow(mode, params) {
    if (turnBlocked()) return;
    if (G.phase === 'flying' || G.phase === 'td' || G.phase === 'done') return;
    G.phase = 'flying';
    var d = F.ensureData(P);
    d.throws++;
    var res = F.evaluateThrow(G.targets, mode, params);
    renderPanel();
    sfx('pop');

    animateBallFlight(res.endX, res.endY).then(function () { whenPlaying(finishThrow); });
    function finishThrow() {
      if (res.hit && res.target) {
        d.hits++;
        G.hitStreak++;
        G.missStreak = 0;
        G.cheerId = res.target.id;
        G.ballOn = Math.min(F.GOAL_YARD, G.ballOn + res.target.yards);
        G.down++;
        save();
        updateScoreboard();

        if (G.ballOn >= F.GOAL_YARD) {
          handleTouchdown();
          return;
        }

        sfx('win');
        renderField();
        showConfetti(res.target.x, res.target.y);
        var msg = 'Catch by ' + F.friendName(res.target.friend) + '! +' + res.target.yards + ' yards!';
        setBanner(msg, 'good');
        speakText(msg);
        afterWait(950, startNextQuestion);
      } else {
        // Gentle miss: ball stays where it is, earned throw is NOT lost!
        G.hitStreak = 0;
        G.missStreak++;
        save();
        sfx('oops');
        setBanner('Incomplete, try again!', 'oops');
        speakText('Incomplete, try again! Aim right for a target!');
        afterWait(850, function () {
          enterThrowPhase();
        });
      }
    }
  }

  function handleTouchdown() {
    G.phase = 'td';
    G.touchdowns++;
    var d = F.ensureData(P);
    d.touchdowns++;
    if (G.drive >= G.totalDrives) d.gamesPlayed++;
    save();
    updateScoreboard();
    sfx('win');
    renderField();
    renderPanel();
    showConfetti(1080, 220);
    setBanner('TOUCHDOWN!', 'td');
    speakText('Touchdown! Way to go!');

    afterWait(1500, function () {
      if (G.drive < G.totalDrives) {
        G.drive++;
        G.down = 1;
        G.ballOn = F.START_YARD;
        G.cheerId = null;
        updateScoreboard();
        startNextQuestion();
      } else {
        showEndScreen();
      }
    });
  }

  function showEndScreen() {
    G.phase = 'done';
    clearTimers();
    var castIds = [G.throwerId].concat(G.receiverIds);
    var castImgs = castIds.map(function (id) {
      return '<img src="' + friendUrl(id, A.Blobs.moment(id, 'win', 'cheering')) + '" alt="' + A.esc(F.friendName(id)) + '" draggable="false">';
    }).join('');

    var ov = document.createElement('div');
    ov.className = 'fb-end';
    ov.id = 'fbEnd';
    ov.innerHTML =
      '<div class="fb-end-card">' +
        '<h2>Picnic Touchdown Win!</h2>' +
        '<p>You scored <b>' + G.touchdowns + '</b> touchdowns in ' + G.totalDrives + ' drives!</p>' +
        '<div class="fb-end-cast">' + castImgs + '</div>' +
        '<div class="fb-end-btns">' +
          '<button type="button" class="fb-btn-again" id="fbAgain">Play Again</button>' +
          '<button type="button" class="fb-btn-home" id="fbEndHome">Back Home</button>' +
        '</div>' +
      '</div>';
    app.appendChild(ov);

    document.getElementById('fbAgain').addEventListener('click', function () {
      if (turnBlocked()) return;
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      resetGame();
    });
    document.getElementById('fbEndHome').addEventListener('click', goHome);
  }

  function startNextQuestion() {
    if (A.secretRoundComplete?.()) return;
    G.cheerId = null;
    G.missedChoices = {};
    G.qCardSelected = false;
    G.showHint = false;
    G.targets = F.targetsFor(G.track, G.receiverIds, G.missStreak);

    if (G.track === 'tod') {
      G.q = F.nextQuestion(P, G);
      enterThrowPhase();
      return;
    }

    G.phase = 'question';
    G.q = F.nextQuestion(P, G);
    setBanner('', '');
    renderField();
    renderPanel();
    updateScoreboard();

    A.PassPractice.shown(G.q, G.track === 'pk');
    if (G.track === 'pk') {
      speakText(G.q.say || G.q.prompt);
    }
  }

  function resetGame() {
    clearTimers();
    G.drive = 1;
    G.down = 1;
    G.ballOn = F.START_YARD;
    G.touchdowns = 0;
    G.hitStreak = 0;
    G.missStreak = 0;
    G.qSeq = 0;
    updateScoreboard();
    startNextQuestion();
  }

  function syncFieldLayout() {
    if (!gameStarted || leavingGame) return;
    var next = fieldView();
    var oldKey = tabletView ? tabletView.key : '';
    var newKey = next ? next.key : '';
    if (oldKey === newKey) return;
    var savedBall = ballView;
    var fx = document.getElementById('fbFx');
    var savedFx = fx ? fx.innerHTML : '';
    renderField();
    if (G.phase === 'flying') {
      ballView = savedBall;
      positionBall();
    }
    fx = document.getElementById('fbFx');
    if (fx && savedFx) {
      fx.innerHTML = savedFx;
      Array.prototype.forEach.call(fx.querySelectorAll('circle'), function (c) {
        c.setAttribute('cy', viewY(num(c, 'data-y')).toFixed(1));
      });
    }
  }

  function watchFieldLayout() {
    var wrap = document.getElementById('fbFieldWrap');
    if (wrap && window.ResizeObserver) {
      new ResizeObserver(function () { syncFieldLayout(); }).observe(wrap);
    }
  }

  // Keyboard support: 1-4 answer, Space/Enter throw/lock, R read aloud
  document.addEventListener('keydown', function (ev) {
    if (turnBlocked() || ev.repeat || document.getElementById('slSecretEnd')) return;
    if (ev.key === ' ' || ev.key === 'Enter') {
      if (ev.target.closest('button')) return;
      if (ev.target.id === 'fbQCard') {
        ev.preventDefault();
        ev.target.click();
        return;
      }
    }
    if (G.phase === 'question' && G.q && ev.key >= '1' && ev.key <= '4') {
      var idx = parseInt(ev.key, 10) - 1;
      var btn = app.querySelector('.fb-ans[data-idx="' + idx + '"]');
      if (btn && !btn.disabled) submitAnswer(idx, btn);
    } else if (ev.key === ' ' || ev.key === 'Enter') {
      if (G.phase === 'aim_angle' || G.phase === 'aim_dist') {
        ev.preventDefault();
        lockCurrentSweep();
      } else if (G.phase === 'aim_tap' && G.targets.length) {
        ev.preventDefault();
        launchThrow('tap', { targetId: G.targets[0].id });
      }
    } else if (ev.key === 'r' || ev.key === 'R') {
      var sp = document.getElementById('fbSpeak');
      if (sp) sp.click();
    }
  });

  var turnOverlay = null, turnInert = [], turnFocus = null, turnSpeechToken = 0;

  function turnRecording() {
    var text = 'Turn me sideways!';
    if (!V || !V.lessonParts) return null;
    var parts = V.lessonParts(text);
    var lines = A.VoiceLines && A.VoiceLines.all || [];
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].text === text) { parts = [lines[i].id]; break; }
    }
    return parts;
  }

  function narrateTurn(kind) {
    if (!turnPaused || !V || !V.hasRecording) return;
    var token = ++turnSpeechToken;
    var parts = turnRecording();
    if (!parts) return;
    V.hasRecording(parts).then(function (yes) {
      if (!yes || !turnPaused || leavingGame || token !== turnSpeechToken) return;
      var settings = A.Store.settings;
      if (!settings.voice || settings.muteAll) return;
      V.say(parts, { kind: kind, bubble: false, recordedOnly: true });
      var replay = document.getElementById('fbTurnSpeak');
      if (replay && A.Talk.allows('tap')) replay.hidden = false;
    }).catch(function (e) { console.warn(e); });
  }

  function buildTurnOverlay() {
    if (turnOverlay) return;
    turnOverlay = document.createElement('div');
    turnOverlay.id = 'fbTurn';
    turnOverlay.setAttribute('role', 'dialog');
    turnOverlay.setAttribute('aria-modal', 'true');
    turnOverlay.setAttribute('aria-label', 'Turn me sideways!');
    turnOverlay.tabIndex = -1;
    var friend = A.ROOT + 'assets/picnic/friends/' + G.throwerId + '/happy_512.webp';
    turnOverlay.innerHTML =
      '<button type="button" class="fb-pill fb-home fb-turn-home" id="fbTurnHome" aria-label="Home">' +
        '<img src="' + A.ROOT + 'art/ui/home-128.webp" alt="" draggable="false">' +
      '</button>' +
      '<div class="fb-turn-card">' +
        '<div class="fb-title fb-turn-title">Picnic Pass</div>' +
        '<h1>Turn me sideways!</h1>' +
        '<div class="fb-turn-picture" aria-hidden="true">' +
          '<svg class="fb-turn-phone" viewBox="0 0 320 250">' +

            '<path d="M65 92 C83 30 224 20 259 91" fill="none" stroke="#4a3b6b" stroke-width="20" stroke-linecap="round"/>' +
            '<path d="M65 92 C83 30 224 20 259 91" fill="none" stroke="#ffb84d" stroke-width="12" stroke-linecap="round"/>' +
            '<path d="M232 78 L270 110 L278 60 Z" fill="#ffb84d" stroke="#4a3b6b" stroke-width="5" stroke-linejoin="round"/>' +
            '<g class="fb-turn-device">' +
              '<rect x="116" y="66" width="88" height="152" rx="17" fill="#4a3b6b"/>' +
              '<rect x="123" y="78" width="74" height="126" rx="7" fill="#bfe8fa"/>' +
              '<path d="M123 133 H197 V197 Q197 204 190 204 H130 Q123 204 123 197 Z" fill="#74cf62"/>' +
              '<path d="M145 133 V204 M174 133 V204" stroke="#fffdf5" stroke-width="3" opacity=".85"/>' +
              '<circle cx="181" cy="119" r="10" fill="#f7c95c"/>' +
              '<path d="M151 72 H169" stroke="#fffdf5" stroke-width="4" stroke-linecap="round"/>' +
              '<circle cx="160" cy="211" r="2.5" fill="#fffdf5"/>' +
            '</g>' +
          '</svg>' +
          '<div class="fb-turn-sequence">' +
            '<svg viewBox="0 0 300 112">' +
              '<rect x="17" y="8" width="56" height="94" rx="12" fill="#4a3b6b"/>' +
              '<rect x="23" y="17" width="44" height="76" rx="5" fill="#bfe8fa"/>' +
              '<path d="M23 55 H67 V93 H23Z" fill="#74cf62"/>' +
              '<path d="M111 55 H163 M143 35 L164 55 L143 75" fill="none" stroke="#e8742a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<rect x="190" y="25" width="102" height="62" rx="12" fill="#4a3b6b"/>' +
              '<rect x="199" y="31" width="84" height="50" rx="5" fill="#74cf62"/>' +
              '<path d="M220 31 V81 M241 31 V81 M262 31 V81" stroke="#fffdf5" stroke-width="3"/>' +
            '</svg>' +
          '</div>' +
          '<img class="fb-turn-friend" src="' + friend + '" alt="" draggable="false">' +
        '</div>' +
      '</div>' +
      '<button type="button" class="fb-pill fb-speak fb-turn-speak" id="fbTurnSpeak" aria-label="Read aloud" hidden>' +
        '<svg width="26" height="24" viewBox="0 0 30 28" aria-hidden="true"><path d="M3 10 H9 L17 3 V25 L9 18 H3 Z" fill="#5aa9f0"/><path d="M21 8 Q25 14 21 20" stroke="#5aa9f0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 4 Q31 14 24 24" stroke="#5aa9f0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>' +
      '</button>';
    // Attach outside the body so other game dialogs cannot make Home inert.
    document.documentElement.appendChild(turnOverlay);
    document.getElementById('fbTurnHome').addEventListener('click', function () {
      sfx('tap');
      try { if (V && V.stop) V.stop(); } catch (e) {}
      goHome();
    });
    document.getElementById('fbTurnSpeak').addEventListener('click', function () { narrateTurn('tap'); });
    var img = turnOverlay.querySelector('.fb-turn-friend');
    img.addEventListener('error', function () {
      var fallback = FR + 'strawberry/happy_512.webp';
      if (img.getAttribute('src') !== fallback) img.src = fallback;
    });
  }

  function syncTurn() {
    if (leavingGame) return;
    var on = phoneUpright();
    if (on === turnPaused) return;
    turnPaused = on;
    if (on) {
      turnPausedAt = performance.now();
      pendingWaits.forEach(function (w) {
        clearTimeout(w.id);
        w.remaining = Math.max(0, w.remaining - (turnPausedAt - w.started));
      });
      if (G.rafId) {
        cancelAnimationFrame(G.rafId);
        G.rafId = 0;
        sweepSuspended = true;
      }
      if (flightRaf) { cancelAnimationFrame(flightRaf); flightRaf = 0; }

      answerDragCancels.forEach(function (cancel) { cancel(); });
      G.flick = null;
      var flWrap = document.getElementById('fbFlickLineWrap');
      if (flWrap) flWrap.innerHTML = '';
      document.querySelectorAll('.fb-drag-ghost').forEach(function (el) { el.remove(); });

      try {
        if (V) {
          if (gameStarted && V.isPending && V.isPending()) resumeSpeech = lastSpeech;
          if (V.pauseForTurn) V.pauseForTurn();
          else if (V.stop) V.stop();
        }
      } catch (e) {}

      buildTurnOverlay();
      turnFocus = document.activeElement;
      turnInert = [];
      Array.prototype.forEach.call(document.body.children, function (el) {
        if (el.tagName === 'SCRIPT') return;
        turnInert.push({ el: el, inert: el.inert });
        el.inert = true;
      });
      document.documentElement.classList.add('fb-turn-paused');
      turnOverlay.hidden = false;
      turnOverlay.focus({ preventScroll: true });
      narrateTurn('prompt');
    } else {
      var pausedMs = performance.now() - turnPausedAt;
      turnPausedTotal += pausedMs;
      if (turnOverlay) turnOverlay.hidden = true;
      document.documentElement.classList.remove('fb-turn-paused');
      turnInert.forEach(function (x) { x.el.inert = x.inert; });
      turnInert = [];
      turnSpeechToken++;
      try {
        var replayButton = document.getElementById('fbTurnSpeak');
        if (replayButton && !replayButton.hidden && V && V.stop) V.stop();
        if (replayButton) replayButton.hidden = true;
      } catch (e) {}

      if (!gameStarted) {
        gameStarted = true;
        resetGame();
      } else {
        pendingWaits.forEach(armWait);
        if (sweepSuspended && sweepStep) {
          sweepSuspended = false;
          G.lastTs = performance.now();
          G.rafId = requestAnimationFrame(sweepStep);
        }
        if (flightStep && !flightRaf) flightRaf = requestAnimationFrame(flightStep);
        var actions = deferredActions;
        deferredActions = [];
        actions.forEach(function (fn) { whenPlaying(fn); });
        if (resumeSpeech) {
          var said = resumeSpeech;
          resumeSpeech = null;
          speakText(said.text, said.kind);
        }
      }
      A.emit && A.emit('pass:resume', { ms: pausedMs });
      if (turnFocus && turnFocus.isConnected && !turnFocus.inert && turnFocus.focus) turnFocus.focus({ preventScroll: true });
      turnFocus = null;
    }
  }

  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'mousedown', 'mouseup', 'mousemove',
   'click', 'dblclick', 'auxclick', 'touchstart', 'touchmove', 'touchend', 'touchcancel',
   'keydown', 'keyup', 'keypress', 'contextmenu', 'wheel', 'dragstart'].forEach(function (name) {
    window.addEventListener(name, function (ev) {
      syncTurn();
      if (!turnPaused) return;
      var inside = turnOverlay && turnOverlay.contains(ev.target);
      var control = inside && ev.target.closest ? ev.target.closest('#fbTurnHome, #fbTurnSpeak') : null;
      if (name === 'keydown' || name === 'keyup' || name === 'keypress') {
        ev.stopImmediatePropagation();
        if (name === 'keydown' && !ev.repeat) {
          var home = document.getElementById('fbTurnHome');
          if (ev.key === 'Tab') {
            ev.preventDefault();
            var replay = document.getElementById('fbTurnSpeak');
            if (document.activeElement === home && replay && !replay.hidden) replay.focus();
            else home.focus();
          } else if (control && (ev.key === 'Enter' || ev.key === ' ')) {
            ev.preventDefault();
            control.click();
          } else {
            ev.preventDefault();
          }
        } else if (ev.cancelable) ev.preventDefault();
        return;
      }
      if (!control) {
        // Stop game handlers, while still allowing the shared audio unlock on touch.
        if ((name === 'pointerdown' || name === 'touchend') && A.Audio && A.Audio.unlock) {
          try { A.Audio.unlock(); } catch (e) {}
        }
        ev.stopImmediatePropagation();
        if (ev.cancelable) ev.preventDefault();
      } else if (name === 'pointerdown' && A.Audio && A.Audio.unlock) {
        try { A.Audio.unlock(); } catch (e) {}
      }
    }, { capture: true, passive: false });
  });


  // Boot!
  buildShell();
  if (phoneUpright()) syncTurn();
  else {
    gameStarted = true;
    resetGame();
  }
  watchFieldLayout();
  function orientationChanged() {
    syncTurn();
    syncFieldLayout();
  }
  window.addEventListener('resize', orientationChanged);
  window.addEventListener('orientationchange', orientationChanged);
  if (turnQuery.addEventListener) turnQuery.addEventListener('change', orientationChanged);
})(window.Arcade);
