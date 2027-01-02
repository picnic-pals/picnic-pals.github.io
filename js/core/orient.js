/* Picnic Pals: one preferred orientation per screen (design: _design/orientation-1202.md).
   - Arcade.Orient.want('upright' | 'sideways' | 'any')  sets what the current screen wants (aliases: portrait, landscape).
   - If the device is held the wrong way on a touch device, a drawn "Turn your device" screen covers the game and the game waits:
     Arcade.Orient.blocked() is true, 'orient:block' / 'orient:unblock' ({ms}) events fire, nothing is lost, and it resumes by itself.
   - Where the browser allows it (Android, installed or full-screen) screen.orientation.lock() is tried first; failures are ignored.
     iPad / iPhone Safari have no lock, so the overlay is the way there.
   - Never forced: desktop (no touch), a connected game controller, a small/split-screen window, a text box in use,
     or when a grown-up turns on "Let screens turn freely" (settings.orientFree), or with ?noorient=1.
   - Pages: foodfight + packer want upright, racers + baseball + garden + room + stand (Lemonade Stand, 12/13) want sideways (PAGE below); Munch 2-player asks for sideways itself. Everything else is 'any'. */
(function (A) {
  'use strict';
  var PAGE = { foodfight: 'upright', packer: 'upright', racers: 'sideways', baseball: 'sideways', garden: 'sideways', room: 'sideways', stand: 'sideways', moon: 'sideways' };
  /* Pages whose turn screen is drawn in code (planter + live-text wood sign) instead of the shared PNG with baked-in text. */
  var CODE_ART = { garden: 'Turn sideways', room: 'Turn sideways' };
  var SETTLE = 200;                       // wait this long before showing or hiding, so a turn never flickers
  var NAMES = { upright: 'upright', portrait: 'upright', sideways: 'sideways', landscape: 'sideways', any: 'any' };

  var script = document.currentScript, root = '';
  try { if (script && script.src) root = script.src.replace(/js\/core\/orient\.js(\?.*)?$/, ''); } catch (e) {}
  if (!root) root = location.pathname.indexOf('/games/') >= 0 ? '../../' : '';

  function pageDefault() {
    var m = /\/games\/([^\/]+)\//.exec(location.pathname || '');
    return (m && PAGE[m[1]]) || 'any';
  }
  var wanted = pageDefault(), ov = null, blockedNow = false, since = 0, timer = 0, locked = '', lastShape = '';

  function flag(name) { try { return new RegExp('[?&]' + name + '=1(?:&|$)').test(location.search || ''); } catch (e) { return false; } }
  function freeSetting() {
    try { if (A.Store && A.Store.settings && A.Store.settings.orientFree) return true; } catch (e) {}
    try { if (localStorage.getItem('blobArcade.orient') === '0') return true; } catch (e) {}
    return false;
  }
  function touchy() { try { return (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window; } catch (e) { return false; } }
  function padOn() { try { return !!(A.Pad && A.Pad.pads && A.Pad.pads().length); } catch (e) { return false; } }
  function typing() {
    var a = document.activeElement, t = a && a.tagName;
    return !!(a && (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || a.isContentEditable));
  }
  // Safari and installed apps can report the previous orientation on return.
  // Match the viewport used by the game. Keep the current choice while typing.
  function shape() {
    if (typing() && lastShape) return lastShape;
    lastShape = window.innerWidth > window.innerHeight ? 'sideways' : 'upright';
    return lastShape;
  }
  function phone() { return Math.min(screen.width || innerWidth, screen.height || innerHeight) < 600; }
  // These games have layouts in both directions. Remember the child's choice
  // in this tab only. Do not change family preferences or player saves.
  var flexible = /\/games\/(baseball|moon|foodfight|pancake|packer|color|bakeshop)\//.test(location.pathname);
  var stay = false;
  try { stay = flexible && sessionStorage.getItem('pp.playThisWay') === '1'; } catch (e) {}
  // a small window (split view, Stage Manager) is treated as "any"
  function fullish() {
    try {
      var sl = Math.max(screen.width, screen.height), ss = Math.min(screen.width, screen.height);
      var wl = Math.max(window.innerWidth, window.innerHeight), ws = Math.min(window.innerWidth, window.innerHeight);
      if (!sl || !ss) return true;
      return wl >= 0.7 * sl && ws >= 0.7 * ss;
    } catch (e) { return true; }
  }
  function enforcing() {
    return wanted !== 'any' && phone() && !stay && touchy() && !flag('noorient') && !freeSetting() && !padOn() && fullish();
  }
  function wrongWay() { return enforcing() && shape() !== wanted; }

  /* ---------- the real lock, only where it works ---------- */
  function tryLock() {
    try {
      var so = screen.orientation;
      if (!so || !so.lock || flexible) return;
      var standalone = false;
      try { standalone = !!document.fullscreenElement || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches; } catch (e) {}
      if (!standalone) return;
      if (!enforcing()) { if (locked && so.unlock) { so.unlock(); locked = ''; } return; }
      var want = wanted === 'upright' ? 'portrait' : 'landscape';
      if (locked === want) return;
      var p = so.lock(want);
      locked = want;
      if (p && p.catch) p.catch(function () { locked = ''; });
    } catch (e) { locked = ''; }
  }

  /* ---------- the overlay ---------- */
  var CSS = '#orientTurn{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:#f3e9ff;' +
    'padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box;touch-action:none;-webkit-user-select:none;user-select:none}' +
    '#orientTurn.on{display:flex}' +
    '#orientTurn .orient-back{position:absolute;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:1;background:#fff;color:#392859;font:bold 18px/1.3 sans-serif;padding:13px 18px;border-radius:30px;box-shadow:0 3px 0 #c9b2ff;text-decoration:none}' +
    '#orientTurn img{display:block;height:min(88vh,720px);width:auto;max-width:92vw;object-fit:contain;pointer-events:none}' +
    '#orientTurn.rot{flex-direction:column;gap:34px;background:radial-gradient(120% 70% at 50% 38%,#fffdf6 0%,#fff8ec 55%,#ffeed2 100%)}' +
    '#orientTurn .rot-art{width:min(94vw,420px);max-height:60vh;filter:drop-shadow(0 4px 0 rgba(107,68,35,.08));pointer-events:none}' +
    '#orientTurn .rot-art svg{width:100%;height:auto;max-height:60vh;display:block;transform-origin:50% 60%;animation:rotRock 2.4s ease-in-out infinite}' +
    '#orientTurn .pp-kit-title{margin:0;pointer-events:none}' +
    '@keyframes rotRock{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}' +
    '@media (prefers-reduced-motion:reduce){#orientTurn .rot-art svg{animation:none}}' +
    '@media (orientation:landscape){#orientTurn.rot{flex-direction:row;gap:24px}#orientTurn .rot-art{width:min(46vw,360px);max-height:80vh}}' +
    'html.orient-hold *:not(#orientTurn):not(#orientTurn *){animation-play-state:paused !important}';
  /* Code-drawn turn screen (no baked-in text, no faces): ghost upright phone, orange turn arrow, sideways phone showing a wide planter. */
  var ROT_HEAD = '<svg viewBox="0 0 360 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="rtGl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="rtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6fb"/><stop offset="1" stop-color="#e6f6d8"/></linearGradient>' +
    '<filter id="rtSh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#6b4423" flood-opacity=".28"/></filter></defs>' +
    '<g transform="translate(40 40)" opacity=".38"><rect width="92" height="166" rx="18" fill="#3b2d55"/><rect x="7" y="9" width="78" height="148" rx="12" fill="#fff8ec"/>' +
    '<rect x="7" y="9" width="78" height="86" rx="12" fill="#bfe6fb"/><rect x="7" y="70" width="78" height="87" rx="12" fill="#c9e8a8"/>' +
    '<!--G--><rect x="34" y="4" width="24" height="3.5" rx="2" fill="#fff8ec" opacity=".7"/></g>' +
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M150 62 C 215 22, 300 52, 312 128" stroke="#3b2d55" stroke-width="22"/>' +
    '<path d="M150 62 C 215 22, 300 52, 312 128" stroke="#ffb02e" stroke-width="14"/><path d="M286 112 L314 150 L338 108 Z" fill="#ffb02e" stroke="#3b2d55" stroke-width="8"/>' +
    '<path d="M170 56 C 205 38, 245 40, 276 58" stroke="#fff" stroke-opacity=".55" stroke-width="4"/></g>';
  var ROT_FRAME = '<g transform="translate(120 190)" filter="url(#rtSh)"><rect width="200" height="112" rx="20" fill="#3b2d55"/><rect x="10" y="8" width="180" height="96" rx="13" fill="#fff8ec"/>' +
    '<rect x="10" y="8" width="180" height="52" rx="13" fill="url(#rtSky)"/><rect x="10" y="44" width="180" height="60" rx="13" fill="#c9e8a8"/><rect x="10" y="44" width="180" height="20" fill="#c9e8a8"/>';

  var ROT_GHOST = { garden: '<rect x="16" y="88" width="60" height="26" rx="4" fill="#8b5a2b"/><rect x="19" y="91" width="54" height="16" rx="3" fill="#5a3a1f"/>', room: '<rect x="14" y="92" width="64" height="30" rx="4" fill="url(#rtGing)"/>' };   // the faded upright phone shows a hint of the same scene
  var ROT_SCENES = {   // what the sideways phone shows, per page (code-drawn, no faces)
    garden: '<rect x="22" y="52" width="156" height="42" rx="6" fill="#d89a55"/><rect x="27" y="56" width="146" height="24" rx="4" fill="#5a3a1f"/>' +
    '<g fill="#79bf4a" stroke="#4b8a2a" stroke-width="1.5"><ellipse cx="52" cy="62" rx="5" ry="7"/><ellipse cx="86" cy="62" rx="5" ry="7"/><ellipse cx="120" cy="62" rx="5" ry="7"/><ellipse cx="152" cy="62" rx="5" ry="7"/></g>' +
    '<g fill="#6b4423" opacity=".9"><ellipse cx="52" cy="72" rx="9" ry="3.5"/><ellipse cx="86" cy="72" rx="9" ry="3.5"/><ellipse cx="120" cy="72" rx="9" ry="3.5"/><ellipse cx="152" cy="72" rx="9" ry="3.5"/></g>',
    room: '' +
'<defs><pattern id="rtGing" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#fff"/><rect width="5" height="10" fill="#ff8f9c" opacity=".55"/><rect width="10" height="5" fill="#ff8f9c" opacity=".55"/></pattern></defs>' +
    '<rect x="10" y="8" width="180" height="62" rx="13" fill="#ffe9d6"/><rect x="10" y="44" width="180" height="60" rx="13" fill="#f0c995"/><rect x="10" y="40" width="180" height="12" fill="#ffe9d6"/><rect x="10" y="62" width="180" height="6" fill="#f7d9b5" opacity=".7"/>' +
    '<rect x="26" y="18" width="46" height="32" rx="5" fill="#8b5a2b"/><rect x="30" y="22" width="38" height="24" rx="3" fill="url(#rtSky)"/><rect x="48" y="22" width="2.5" height="24" fill="#8b5a2b"/>' +
    '<path d="M44 82 L152 82 L166 98 L30 98 Z" fill="url(#rtGing)" stroke="#d96f7c" stroke-width="1.5"/>' +
    '<rect x="64" y="70" width="34" height="20" rx="5" fill="#d89a55" stroke="#8b5a2b" stroke-width="1.5"/><path d="M68 70 C 70 56, 92 56, 94 70" fill="none" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/><rect x="64" y="76" width="34" height="5" fill="#ff8f9c" opacity=".8"/>' +
    '<g><rect x="152" y="60" width="14" height="16" rx="3" fill="#d89a55"/><g fill="#79bf4a" stroke="#4b8a2a" stroke-width="1.2"><ellipse cx="159" cy="52" rx="5" ry="9"/><ellipse cx="151" cy="56" rx="4" ry="7" transform="rotate(-25 151 56)"/><ellipse cx="167" cy="56" rx="4" ry="7" transform="rotate(25 167 56)"/></g></g>'
  };
  var ROT_TAIL = '<rect x="10" y="8" width="180" height="96" rx="13" fill="url(#rtGl)"/><rect x="188" y="46" width="3.5" height="20" rx="2" fill="#fff8ec" opacity=".7"/></g></svg>';
  function rotSvg(key) { return ROT_HEAD.replace('<!--G-->', ROT_GHOST[key] || ROT_GHOST.garden) + ROT_FRAME + (ROT_SCENES[key] || ROT_SCENES.garden) + ROT_TAIL; }
  function pageKey() { var m = /\/games\/([^\/]+)\//.exec(location.pathname || ''); return m ? m[1] : ''; }
  function codeArt() { var k = pageKey(); return (wanted === 'sideways' && CODE_ART[k]) ? CODE_ART[k] : ''; }
  function paintOverlay() {
    if (!ov) return;
    var txt = codeArt(), img = ov.querySelector('img'), rot = ov.querySelector('.rot-art'), sign = ov.querySelector('.pp-kit-title');
    if (txt) {
      if (!rot) {
        rot = document.createElement('div'); rot.className = 'rot-art'; rot.innerHTML = rotSvg(pageKey());
        sign = document.createElement('div'); sign.className = 'pp-kit-title'; sign.textContent = txt;
        ov.appendChild(rot); ov.appendChild(sign);
      }
      ov.classList.add('rot'); ov.setAttribute('aria-label', 'Turn your device sideways');
      img.style.display = 'none';
    } else {
      if (rot) { rot.remove(); if (sign) sign.remove(); }
      ov.classList.remove('rot'); ov.setAttribute('aria-label', 'Turn your device');
      img.style.display = '';
      img.src = art();
    }
  }
  var back, keep, priorFocus;
  function build() {
    if (ov || !document.documentElement) return;
    try {
      var st = document.createElement('style'); st.id = 'orientCss'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
      ov = document.createElement('div'); ov.id = 'orientTurn'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Turn your device');
      var im = document.createElement('img'); im.alt = 'Turn your device'; im.draggable = false; ov.appendChild(im);
      var q = new URLSearchParams(location.search), story = q.get('mode') === 'story';
      var stop = q.get('stop');
      back = document.createElement('a');
      back.className = 'orient-back';
      back.href = root + (story ? 'games/munch/index.html?mode=story' + (/^\d+$/.test(stop) ? '&to=' + stop : '') : 'index.html?from=game#games');
      back.textContent = story ? '‹ Story map' : '‹ Free Play';
      ov.appendChild(back);
      if (flexible) {
        keep = document.createElement('button');
        keep.type = 'button';
        keep.className = 'orient-back orient-keep';
        keep.textContent = 'Play this way';
        keep.style.cssText = 'top:auto;background:#fff0af;color:#342351;border:2px solid #392859;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);min-height:46px;white-space:nowrap';
        keep.addEventListener('click', function () {
          stay = true;
          try { sessionStorage.setItem('pp.playThisWay', '1'); } catch (e) {}
          eval_(true);
        });
        ov.appendChild(keep);
      }
      ['pointerdown', 'touchstart', 'click', 'contextmenu'].forEach(function (ev) { ov.addEventListener(ev, function (e) { e.stopPropagation(); if (e.target !== back && e.target !== keep && e.cancelable) e.preventDefault(); }, { passive: false }); });
      document.documentElement.appendChild(ov);   // on <html>, so the stage never scales or moves it
    } catch (e) { ov = null; }
  }
  function art() { return root + 'art/orient/' + (wanted === 'upright' ? 'turnme-to-upright_text.png' : 'turnme-to-sideways_text.png'); }
  function setBlocked(on) {
    if (on === blockedNow) return;
    blockedNow = on;
    var h = document.documentElement;
    if (on) {
      build(); since = Date.now();
      if (ov) { paintOverlay(); priorFocus = document.activeElement; ov.classList.add('on'); back.focus({preventScroll:true}); }
      h.classList.add('orient-hold'); h.dataset.orient = 'turn';
      try { if (A.Voice && A.Voice.stop) A.Voice.stop(); } catch (e) {}
      A.emit && A.emit('orient:block', { want: wanted });
    } else {
      if (ov) ov.classList.remove('on');
      if (priorFocus && priorFocus.isConnected) priorFocus.focus({preventScroll:true});
      priorFocus = null;
      h.classList.remove('orient-hold'); h.dataset.orient = 'ok';
      var ms = since ? Date.now() - since : 0; since = 0;
      A.emit && A.emit('orient:unblock', { ms: ms, want: wanted });
    }
  }
  // keys (a keyboard on a tablet) must not move the game behind the overlay
  ['keydown', 'keyup'].forEach(function (ev) { window.addEventListener(ev, function (e) { if (!blockedNow) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (ev !== 'keydown' || !back || e.repeat) return;
    if (e.key === 'Tab') (keep && e.target === back ? keep : back).focus();
    if (e.key === 'Escape') back.click();
    if ((e.target === back || e.target === keep) && (e.key === 'Enter' || e.key === ' ')) e.target.click(); }, true); });

  function eval_(now) {
    clearTimeout(timer); timer = 0;
    if (typing() && !now) return;
    var wrong = wrongWay();
    if (wrong === blockedNow) { tryLock(); return; }
    if (now) { setBlocked(wrong); tryLock(); return; }
    timer = setTimeout(function () { timer = 0; setBlocked(wrongWay()); tryLock(); }, SETTLE);
  }

  var O = A.Orient = {
    want: function (mode) {
      var m = NAMES[String(mode || 'any').toLowerCase()] || 'any';
      if (m === wanted) return m;
      wanted = m;
      if (blockedNow && ov) paintOverlay();
      eval_(true);                          // a new screen is judged at once
      return m;
    },
    wanted: function () { return wanted; },
    blocked: function () { return blockedNow; },
    shape: shape,
    refresh: function () { eval_(true); },
    state: function () { return { want: wanted, shape: shape(), enforcing: enforcing(), blocked: blockedNow, touch: touchy(), free: freeSetting(), pad: padOn(), full: fullish(), locked: locked }; },
    PAGE: PAGE
  };

  function onChange() { eval_(false); }
  function restoreView() {
    if (document.hidden) return;
    requestAnimationFrame(function () {
      eval_(true);
      // A page restored from the back/forward cache may miss resize entirely.
      window.dispatchEvent(new Event('resize'));
    });
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) restoreView(); });
  document.addEventListener('visibilitychange', restoreView);
  if (window.visualViewport && window.visualViewport.addEventListener) window.visualViewport.addEventListener('resize', onChange);
  window.addEventListener('resize', onChange);
  window.addEventListener('orientationchange', onChange);
  window.addEventListener('focusout', function () { setTimeout(onChange, 50); });
  window.addEventListener('gamepadconnected', onChange);
  window.addEventListener('gamepaddisconnected', onChange);
  try { if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', onChange); } catch (e) {}
  document.documentElement.dataset.orient = 'ok';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { eval_(true); });
  else eval_(true);
})(window.Arcade = window.Arcade || {});
