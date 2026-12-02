/* Picnic Pals: one preferred orientation per screen (design: _design/orientation-1202.md).
   - Arcade.Orient.want('upright' | 'sideways' | 'any')  sets what the current screen wants (aliases: portrait, landscape).
   - If the device is held the wrong way on a touch device, a drawn "Turn your device" screen covers the game and the game waits:
     Arcade.Orient.blocked() is true, 'orient:block' / 'orient:unblock' ({ms}) events fire, nothing is lost, and it resumes by itself.
   - Where the browser allows it (Android, installed or full-screen) screen.orientation.lock() is tried first; failures are ignored.
     iPad / iPhone Safari have no lock, so the overlay is the way there.
   - Never forced: desktop (no touch), a connected game controller, a small/split-screen window, a text box in use,
     or when a grown-up turns on "Let screens turn freely" (settings.orientFree), or with ?noorient=1.
   - Pages: foodfight + packer want upright, racers + baseball want sideways (PAGE below); Munch 2-player asks for sideways itself. Everything else is 'any'. */
(function (A) {
  'use strict';
  var PAGE = { foodfight: 'upright', packer: 'upright', racers: 'sideways', baseball: 'sideways' };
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
  // how the device is held: the device's own report first (a keyboard can make the window look sideways), the window as the last resort
  function shape() {
    try { var t = screen.orientation && screen.orientation.type; if (t) return /^portrait/.test(t) ? 'upright' : 'sideways'; } catch (e) {}
    try { if (typeof window.orientation === 'number') return Math.abs(window.orientation) === 90 ? 'sideways' : 'upright'; } catch (e) {}
    return (window.innerWidth > window.innerHeight) ? 'sideways' : 'upright';
  }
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
    return wanted !== 'any' && touchy() && !flag('noorient') && !freeSetting() && !padOn() && fullish();
  }
  function wrongWay() { return enforcing() && shape() !== wanted; }

  /* ---------- the real lock, only where it works ---------- */
  function tryLock() {
    try {
      var so = screen.orientation;
      if (!so || !so.lock) return;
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
    '#orientTurn img{display:block;height:min(88vh,720px);width:auto;max-width:92vw;object-fit:contain;pointer-events:none}' +
    'html.orient-hold *:not(#orientTurn):not(#orientTurn *){animation-play-state:paused !important}';
  function build() {
    if (ov || !document.documentElement) return;
    try {
      var st = document.createElement('style'); st.id = 'orientCss'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
      ov = document.createElement('div'); ov.id = 'orientTurn'; ov.setAttribute('role', 'alert'); ov.setAttribute('aria-label', 'Turn your device');
      var im = document.createElement('img'); im.alt = 'Turn your device'; im.draggable = false; ov.appendChild(im);
      ['pointerdown', 'touchstart', 'click', 'contextmenu'].forEach(function (ev) { ov.addEventListener(ev, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, { passive: false }); });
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
      if (ov) { ov.querySelector('img').src = art(); ov.classList.add('on'); }
      h.classList.add('orient-hold'); h.dataset.orient = 'turn';
      try { if (A.Voice && A.Voice.stop) A.Voice.stop(); } catch (e) {}
      A.emit && A.emit('orient:block', { want: wanted });
    } else {
      if (ov) ov.classList.remove('on');
      h.classList.remove('orient-hold'); h.dataset.orient = 'ok';
      var ms = since ? Date.now() - since : 0; since = 0;
      A.emit && A.emit('orient:unblock', { ms: ms, want: wanted });
    }
  }
  // keys (a keyboard on a tablet) must not move the game behind the overlay
  ['keydown', 'keyup'].forEach(function (ev) { window.addEventListener(ev, function (e) { if (blockedNow) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); });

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
      if (blockedNow && ov) ov.querySelector('img').src = art();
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
