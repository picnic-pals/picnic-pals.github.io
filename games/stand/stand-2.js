/* Lemonade Stand 2.0 — Berry Meadow Roadside presentation.
   Watches the existing game and adds scenery layers and motion. It never changes
   orders, tips, stars, scoring, saves, or the shop. */
(function () {
  'use strict';
  var stand = document.getElementById('stand');
  if (!stand) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function art(name) { return 'art/' + name; }
  ['berry-day.webp', 'berry-portrait.webp', 'stand-A.webp', 'stand-AW.webp'].forEach(function (n) {
    var l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = art(n); document.head.appendChild(l);
  });

  var bg = document.createElement('div'); bg.className = 's2-bg'; bg.setAttribute('aria-hidden', 'true');
  var layer = document.createElement('div'); layer.className = 's2-stand'; layer.setAttribute('aria-hidden', 'true');
  function mount() {
    var frame = document.querySelector('.stage-frame');
    var scale = document.querySelector('.stage-scale');
    if (frame && scale && scale.parentNode === frame) {
      if (bg.parentNode !== frame) { frame.insertBefore(bg, scale); frame.insertBefore(layer, scale); }
    } else if (!bg.parentNode) {
      document.body.insertBefore(layer, document.body.firstChild);
      document.body.insertBefore(bg, document.body.firstChild);
    }
  }
  mount();
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
  document.body.classList.add('s2-on');

  function syncNight() {
    document.body.classList.toggle('s2-night', document.body.classList.contains('st-starlight-round'));
  }
  syncNight();
  new MutationObserver(syncNight).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  var fade = document.createElement('div'); fade.className = 's2-fade'; fade.setAttribute('aria-hidden', 'true');
  document.body.appendChild(fade);
  function transition() {
    if (reduced) return;
    fade.classList.remove('go'); void fade.offsetWidth; fade.classList.add('go');
  }

  /* streak badge */
  var streak = 0;
  var badge = document.createElement('div');
  badge.className = 's2-streak';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 C22 12 30 12 28 20 C34 18 36 26 30 30 C26 36 14 36 10 30 C4 26 6 18 12 20 C10 12 18 12 20 4 Z" fill="#ff9f43" stroke="#e07a1f" stroke-width="2"/><path d="M20 16 C21 20 25 20 24 25 C27 24 27 29 23 31 C20 33 16 32 15 29 C13 26 15 23 17 24 C16 20 19 20 20 16 Z" fill="#ffe27a"/></svg><b>0</b>';
  stand.appendChild(badge);
  function placeBadge() {
    var portrait = document.documentElement.getAttribute('data-stage') === 'portrait';
    if (portrait) { badge.style.left = '12px'; badge.style.top = '80px'; badge.style.bottom = 'auto'; }
    else { badge.style.left = '12px'; badge.style.top = '78px'; badge.style.bottom = 'auto'; }
  }
  function showStreak() {
    placeBadge();
    badge.querySelector('b').textContent = String(streak);
    badge.classList.toggle('on', streak >= 2);
    if (streak >= 2 && !reduced) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  }

  /* next customer line */
  var next = document.createElement('div');
  next.className = 's2-next';
  next.setAttribute('aria-hidden', 'true');
  next.innerHTML = '<img alt="" draggable="false"><span></span>';
  stand.appendChild(next);
  function placeNext() {
    var f = document.getElementById('friend');
    if (!f) return;
    var sr = stand.getBoundingClientRect(), fr = f.getBoundingClientRect();
    var k = sr.width / stand.offsetWidth || 1;
    /* keep the whole pill inside the stand and off the order card */
    var portrait = document.documentElement.getAttribute('data-stage') === 'portrait';
    var W = stand.offsetWidth, nw = next.offsetWidth || 120, nh = next.offsetHeight || 36;
    var left = (fr.left - sr.left) / k;
    var top = (fr.top - sr.top) / k - nh - 6;
    var bub = document.getElementById('bubble');
    if (bub && bub.getBoundingClientRect().width) {
      var br = bub.getBoundingClientRect();
      var bTop = (br.top - sr.top) / k, bBot = (br.bottom - sr.top) / k;
      var bLeft = (br.left - sr.left) / k, bRight = (br.right - sr.left) / k;
      if (portrait) {
        /* under the current customer, above the patience bar: clear of the tip jar chip and the order card */
        left = W - nw - 6;
        top = (fr.bottom - sr.top) / k + 4;
        var pat = document.querySelector('#stand .pat');
        if (pat && pat.getBoundingClientRect().height) {
          var pTop = (pat.getBoundingClientRect().top - sr.top) / k;
          if (top + nh > pTop - 2) top = pTop - nh - 2;
        }
      } else if (left + nw > bLeft - 4 && top < bBot && top + nh > bTop) {
        left = bLeft - nw - 6;
      }
    }
    left = Math.max(4, Math.min(left, W - nw - 4));
    next.style.left = left + 'px';
    next.style.top = Math.max(4, top) + 'px';
  }
  function showNext() {
    var S = window.__stand; if (!S || !S.G || !S.G.plan) return next.classList.remove('on');
    var list = S.G.plan.list || [];
    var n = list[S.G.i + 1];
    if (!n || S.G.phase === 'tip') { next.classList.remove('on'); return; }
    var img = next.querySelector('img');
    var root = (window.Arcade && Arcade.ROOT) || '../../';
    img.src = root + 'assets/picnic/friends/' + n.friend + '/front_256.webp';
    var name = (window.Arcade && Arcade.Blobs && Arcade.Blobs.byId[n.friend] && Arcade.Blobs.byId[n.friend].name) || '';
    next.querySelector('span').textContent = name ? 'Next: ' + name : 'Next friend';
    placeNext();
    next.classList.add('on');
  }

  function friendEl() { return document.getElementById('friend'); }
  function walkIn() {
    var f = friendEl(); if (!f || reduced) return;
    f.classList.remove('s2-walkin'); void f.offsetWidth; f.classList.add('s2-walkin');
    f.classList.add('s2-idle');
  }
  function hop() {
    var f = friendEl(); if (!f || reduced) return;
    f.classList.remove('s2-hop'); void f.offsetWidth; f.classList.add('s2-hop');
  }
  function wave() {
    var f = friendEl(); if (!f || reduced) return;
    f.classList.remove('s2-idle');
    f.classList.remove('s2-wave'); void f.offsetWidth; f.classList.add('s2-wave');
  }

  function stagePoint(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r };
  }

  function splashAt(pit) {
    if (reduced || !pit) return;
    var host = pit;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var d = document.createElement('i'); d.className = 's2-drop';
    d.style.left = '46%'; d.style.top = '18%';
    var s = document.createElement('i'); s.className = 's2-splash';
    s.style.left = '46%'; s.style.top = '42%';
    host.appendChild(d); host.appendChild(s);
    setTimeout(function () { d.remove(); s.remove(); }, 700);
  }
  var swirl = null;
  function stirOn(pit) {
    if (reduced || !pit || swirl) return;
    swirl = document.createElement('i'); swirl.className = 's2-swirl';
    swirl.style.left = '48%'; swirl.style.top = '48%';
    pit.appendChild(swirl);
  }
  function stirOff() { if (swirl) { swirl.remove(); swirl = null; } }

  function servedCup() {
    if (reduced) return;
    var pit = document.querySelector('#tray .pitcher');
    if (!pit) return;
    var pr = pit.getBoundingClientRect();
    var cup = document.createElement('div');
    cup.className = 's2-cup';
    cup.setAttribute('aria-hidden', 'true');
    cup.innerHTML = '<svg viewBox="0 0 72 84" width="72" height="84"><path d="M12 10 H56 L50 76 H18 Z" fill="#eaf7ff" stroke="#7fb7d8" stroke-width="3"/><g class="fill"><path d="M16 40 H52 L49 72 H19 Z" fill="#ffd23c"/></g><path d="M56 22 C70 22 70 48 54 48" fill="none" stroke="#7fb7d8" stroke-width="3"/></svg>';
    cup.style.left = (pr.right + 8) + 'px';
    cup.style.top = (pr.top + pr.height * 0.35) + 'px';
    document.body.appendChild(cup);
    var stream = document.createElement('i');
    stream.className = 's2-stream';
    stream.style.left = (pr.right - 6) + 'px';
    stream.style.top = (pr.top + pr.height * 0.25) + 'px';
    stream.style.height = Math.max(24, pr.height * 0.35) + 'px';
    document.body.appendChild(stream);
    requestAnimationFrame(function () { cup.classList.add('on'); });
    setTimeout(function () { cup.remove(); stream.remove(); }, 1300);
  }

  function tipDrop() {
    if (reduced) return;
    var jar = document.getElementById('jarChip');
    var from = document.querySelector('#bubble .tipfly') || document.getElementById('friend');
    if (!jar || !from) return;
    var a = stagePoint(from), b = stagePoint(jar);
    var tip = document.createElement('div');
    tip.className = 's2-tip';
    tip.innerHTML = '<svg viewBox="0 0 32 32" width="28" height="28"><circle cx="16" cy="16" r="13" fill="#ffd23c" stroke="#e0a800" stroke-width="2.5"/><path d="M16 8 L18.2 13.2 L24 13.6 L19.6 17.2 L21 23 L16 19.8 L11 23 L12.4 17.2 L8 13.6 L13.8 13.2 Z" fill="#fff6c8"/></svg>';
    tip.style.left = a.x + 'px'; tip.style.top = a.y + 'px';
    tip.style.setProperty('--dx', (b.x - a.x) + 'px');
    tip.style.setProperty('--dy', (b.y - a.y) + 'px');
    document.body.appendChild(tip);
    setTimeout(function () {
      var sp = document.createElement('div');
      sp.className = 's2-spark';
      sp.innerHTML = '<svg viewBox="0 0 46 46" width="46" height="46"><path d="M23 2 L26 18 L42 23 L26 28 L23 44 L20 28 L4 23 L20 18 Z" fill="#fff3b0" stroke="#ffd23c" stroke-width="2"/></svg>';
      sp.style.left = (b.x - 23) + 'px'; sp.style.top = (b.y - 23) + 'px';
      document.body.appendChild(sp);
      setTimeout(function () { sp.remove(); }, 750);
      tip.remove();
    }, 780);
  }

  var lastPhase = '';
  var lastTrayCount = -1;
  var lastFriend = '';
  var seenServed = false;

  function trayCount() { return document.querySelectorAll('#tray .ti').length; }

  function tick() {
    var S = window.__stand;
    if (!S || !S.G) return;
    var G = S.G;
    var phase = G.phase || '';
    var f = friendEl();
    var fid = f ? (f.querySelector('img') && f.querySelector('img').src) || '' : '';

    if (phase !== lastPhase) {
      if (phase === 'order') {
        walkIn();
        transition();
        seenServed = false;
      }
      if (phase === 'served') {
        hop();
        servedCup();
        if (G.miss === 0) streak++; else streak = 0;
        showStreak();
        seenServed = true;
      }
      if (phase === 'thanks') {
        wave();
        tipDrop();
      }
      if (phase === 'walk') {
        wave();
        streak = 0; showStreak();
      }
      if (phase === 'tip') {
        transition();
        next.classList.remove('on');
      }
      if (phase === 'paid') hop();
      lastPhase = phase;
    }
    if (phase === 'order' || phase === 'pay') {
      if (f && !f.classList.contains('s2-idle') && !reduced) f.classList.add('s2-idle');
      showNext();
    }

    var n = trayCount();
    if (lastTrayCount >= 0 && n > lastTrayCount && phase === 'order') splashAt(document.querySelector('#tray .pitcher'));
    lastTrayCount = n;

    var pit = document.querySelector('#tray .pitcher');
    if (pit && pit.classList.contains('stirring')) stirOn(pit); else stirOff();

    document.querySelectorAll('#tray .billbtn.in').forEach(function (b) {
      if (!b.__s2) { b.__s2 = true; if (!reduced) b.classList.add('s2-slide'); }
    });
  }

  setInterval(tick, 120);
  window.addEventListener('resize', function () { placeBadge(); placeNext(); });
  window.__stand2 = { streak: function () { return streak; }, reduced: reduced };
})();

/* KG-94: on phones Lemonade Stand plays sideways only (the shared turn screen covers an upright phone).
   Tablets (short screen side >= 600 px) and desktop keep both orientations. */
(function () {
  var A = window.Arcade;
  if (A && A.Orient && A.Orient.want) {
    var phone = Math.min(screen.width || 9999, screen.height || 9999) < 600;
    A.Orient.want(phone ? 'sideways' : 'any');
  }
})();
