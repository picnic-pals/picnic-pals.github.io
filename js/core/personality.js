/* Picnic Pals character personality (character polish phase 2): signature tap reactions.
   Adds .pal-tap to a tapped friend button for under a second; css/personality.css draws the movement.
   Never writes saves, never blocks or delays the existing click handlers. */
(function () {
  'use strict';
  var SEL = '#nkBlob .opt, #optBlob .opt, #prevBig, #frCards .frcard, #friendsL .friend';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function react(host) {
    if (!host || (reduce && reduce.matches)) return;
    if (!host.querySelector('svg.blob')) return;
    host.classList.remove('pal-tap'); void host.offsetWidth; host.classList.add('pal-tap');
    clearTimeout(host._palT); host._palT = setTimeout(function () { host.classList.remove('pal-tap'); }, 950);
  }
  var down = null;
  document.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  function onTap(e) {
    var t = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (!t) return;
    var key = ['id', 'data-v', 'data-id', 'data-b'].map(function (a) { return t.getAttribute(a) ? '[' + a + '="' + t.getAttribute(a) + '"]' : ''; }).join('');
    var tag = t.id ? '#' + t.id : null;
    // some screens redraw their buttons on click, so react on the fresh element after the redraw
    setTimeout(function () {
      var el = t.isConnected ? t : null;
      if (!el) { try { el = tag ? document.querySelector(tag) : document.querySelector(t.tagName.toLowerCase() + key); } catch (x) {} }
      react(el);
    }, 0);
  }
  document.addEventListener('click', onTap, true);
  /* Picnic Spot friends can sit under a drag layer, so the click lands elsewhere: use the release point instead. */
  document.addEventListener('pointerup', function (e) {
    if (!document.getElementById('friendsL') || !down) return;
    if (Math.abs(e.clientX - down.x) > 10 || Math.abs(e.clientY - down.y) > 10 || Date.now() - down.t > 700) return;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var f = el && el.closest ? el.closest('#friendsL .friend') : null;
    if (!f) { var all = document.querySelectorAll('#friendsL .friend'); for (var i = 0; i < all.length; i++) { var r = all[i].getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { f = all[i]; break; } } }
    if (f && !(e.target && e.target.closest && e.target.closest('#friendsL .friend'))) setTimeout(function () { react(f.isConnected ? f : null); }, 0);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (t && !e.repeat) setTimeout(function () { react(t.isConnected ? t : null); }, 0);
  }, true);

  /* pause idle loops for friends scrolled out of view (no per-frame work) */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle('pal-off', !en.isIntersecting); });
    }, { rootMargin: '40px' });
    var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
    var scan = function () {
      var list = document.querySelectorAll('svg.blob.food');
      for (var i = 0; i < list.length; i++) { if (seen && seen.has(list[i])) continue; if (seen) seen.add(list[i]); io.observe(list[i]); }
    };
    var queued = false;
    var mo = new MutationObserver(function () { if (queued) return; queued = true; setTimeout(function () { queued = false; scan(); }, 300); });
    var start = function () { scan(); mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('pal-hidden', document.hidden);
  });

  /* Phase 3: mark "Level up!" toasts and celebration cards so css/personality.css can add a small sparkle burst.
     Adds classes only; never changes text, timing, saves or sounds. */
  function markLevel(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.classList.contains('toast') && /level up/i.test(el.textContent || '')) el.classList.add('p3-levelup');
    var cards = el.matches && el.matches('.overlay') ? [el] : (el.querySelectorAll ? el.querySelectorAll('.overlay') : []);
    for (var i = 0; i < cards.length; i++) {
      var tag = cards[i].querySelector('.card .tag');
      if (tag && /level up|skipped ahead|skill mastered|step done/i.test(tag.textContent || '')) cards[i].classList.add('p3-levelup');
    }
  }
  if (typeof MutationObserver === 'function') {
    var lmo = new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) markLevel(a[j]); }
    });
    var lstart = function () { lmo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) lstart(); else document.addEventListener('DOMContentLoaded', lstart);
  }
})();
