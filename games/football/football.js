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

  window.__football = { G: G, F: F };

  function save() {
    try { if (A.Store && A.Store.save) A.Store.save(); } catch (e) {}
  }

  function sfx(name) {
    try { if (A.Audio && A.Audio.sfx) A.Audio.sfx(name); } catch (e) {}
  }

  function speakText(text, kind) {
    if (!text) return;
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

  function wait(ms) {
    return new Promise(function (resolve) {
      var id = setTimeout(resolve, FAST ? Math.min(ms, 40) : ms);
      G.timers.push(id);
    });
  }

  function clearTimers() {
    G.timers.forEach(clearTimeout);
    G.timers = [];
    if (G.rafId) { cancelAnimationFrame(G.rafId); G.rafId = 0; }
  }

  function goHome() {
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
      sfx('pop');
      if (G.phase === 'question' && G.q) readCard();
      else if (G.phase === 'aim_tap') speakText('Tap a target to throw the football!', 'tap');
      else if (G.phase === 'aim_angle') speakText('Tap to set the angle!', 'tap');
      else if (G.phase === 'aim_dist') speakText('Tap to set the distance!', 'tap');
    });

    bindFieldPointer();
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
        '<linearGradient id="fbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient>' +
        '<linearGradient id="fbEz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9fc0"/><stop offset="1" stop-color="#ff86ae"/></linearGradient>' +
      '</defs>' +
      '<rect x="0" y="0" width="1180" height="48" fill="url(#fbSky)"/>' +
      '<circle cx="1115" cy="24" r="18" fill="#ffe066" stroke="#f2c230" stroke-width="3"/>' +
      '<rect x="0" y="28" width="1180" height="24" fill="#6fcf6a"/>' +
      '<g fill="#5cbf5e" stroke="#4aa84e" stroke-width="2">' +
        '<circle cx="48" cy="34" r="18"/><circle cx="130" cy="30" r="22"/><circle cx="220" cy="36" r="17"/><circle cx="310" cy="30" r="20"/>' +
        '<circle cx="640" cy="30" r="22"/><circle cx="760" cy="36" r="18"/><circle cx="960" cy="30" r="20"/><circle cx="1040" cy="35" r="17"/>' +
      '</g>' +
      '<rect x="380" y="14" width="220" height="32" rx="6" fill="#f6e3c5" stroke="#d9bd93" stroke-width="3"/>' +
      '<rect x="392" y="20" width="196" height="10" rx="4" fill="#ff8fb1" opacity="0.85"/>' +
      '<rect x="0" y="48" width="1180" height="372" fill="#74cf62"/>' +
      '<g fill="#6cc65a">' +
        '<rect x="0" y="48" width="96" height="372"/><rect x="192" y="48" width="96" height="372"/><rect x="384" y="48" width="96" height="372"/>' +
        '<rect x="576" y="48" width="96" height="372"/><rect x="768" y="48" width="96" height="372"/><rect x="960" y="48" width="64" height="372"/>' +
      '</g>' +
      '<rect x="1024" y="48" width="156" height="372" fill="url(#fbEz)"/>' +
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
    A.PassPractice.listen(G.q);
    speakText(G.q.say || G.q.prompt, 'tap');
  }

  function formatPromptHtml(text) {
    return A.esc(text).replace(/___/g, '<span class="fb-blank" aria-label="blank"></span>');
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
          '<div class="fb-prompt">' + formatPromptHtml(q.prompt) + '</div>' +
          visHtml +
          '<div class="fb-ask' + (G.showHint ? ' hint' : '') + '">' + A.esc(askText) + '</div>' +
        '</div>' +
        '<div class="fb-answers' + threeCls + '" id="fbAnswers">' + answersHtml + '</div>';

      var qCard = document.getElementById('fbQCard');
      qCard.addEventListener('click', function () {
        if (G.phase !== 'question') return;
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
    });
  }

  function submitAnswer(idx, btnEl) {
    if (G.phase !== 'question' || !G.q) return;
    var ok = (idx === G.q.answer);
    var firstTry = Object.keys(G.missedChoices).length === 0;
    A.PassPractice.record(P, G.q, ok, !firstTry, idx);
    if (!firstTry) save();
    if (firstTry) {
      F.recordAnswer(P, ok);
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
      wait(420).then(function () {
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
    G.rafId = requestAnimationFrame(step);
  }

  function drawAimGraphics() {
    var needle = document.getElementById('fbNeedle');
    var tip = document.getElementById('fbNeedleTip');
    var ang = (G.phase === 'aim_dist') ? G.lockedAngle : G.angleDeg;
    var rad = ang * Math.PI / 180;
    var nx = F.ORIGIN.x + Math.cos(rad) * 135;
    var ny = F.ORIGIN.y + Math.sin(rad) * 135;
    if (needle) { needle.setAttribute('x2', nx.toFixed(1)); needle.setAttribute('y2', ny.toFixed(1)); }
    if (tip) { tip.setAttribute('cx', nx.toFixed(1)); tip.setAttribute('cy', ny.toFixed(1)); }

    if (G.phase === 'aim_dist') {
      var distPx = G.distNorm * F.MAX_DIST;
      var dx = F.ORIGIN.x + Math.cos(rad) * distPx;
      var dy = F.ORIGIN.y + Math.sin(rad) * distPx;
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
            '<line x1="' + F.ORIGIN.x + '" y1="' + F.ORIGIN.y + '" x2="' + pt.x.toFixed(1) + '" y2="' + pt.y.toFixed(1) + '" stroke="#ffd23f" stroke-width="5" stroke-dasharray="8 8" stroke-linecap="round"/>' +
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
      var t0 = performance.now();
      var arcH = Math.min(130, 55 + Math.abs(endX - startX) * 0.1);

      function frame(ts) {
        var p = Math.min(1, (ts - t0) / dur);
        var x = startX + (endX - startX) * p;
        var y = startY + (endY - startY) * p - Math.sin(p * Math.PI) * arcH;
        var rot = -25 + p * 60;
        ball.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(1) + ')');
        if (p < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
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
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="' + colors[i % colors.length] + '"/>';
    }
    fx.innerHTML = dots;
  }

  function launchThrow(mode, params) {
    if (G.phase === 'flying' || G.phase === 'td' || G.phase === 'done') return;
    G.phase = 'flying';
    var d = F.ensureData(P);
    d.throws++;
    var res = F.evaluateThrow(G.targets, mode, params);
    renderPanel();
    sfx('pop');

    animateBallFlight(res.endX, res.endY).then(function () {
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
        wait(950).then(startNextQuestion);
      } else {
        // Gentle miss: ball stays where it is, earned throw is NOT lost!
        G.hitStreak = 0;
        G.missStreak++;
        save();
        sfx('oops');
        setBanner('Incomplete, try again!', 'oops');
        speakText('Incomplete, try again! Aim right for a target!');
        wait(850).then(function () {
          enterThrowPhase();
        });
      }
    });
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

    wait(1500).then(function () {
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

  // Keyboard support: 1-4 answer, Space/Enter throw/lock, R read aloud
  document.addEventListener('keydown', function (ev) {
    if (ev.repeat || document.getElementById('slSecretEnd')) return;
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

  // Boot!
  buildShell();
  resetGame();
})(window.Arcade);
