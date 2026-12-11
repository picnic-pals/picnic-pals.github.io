/* Picnic Pals pancake game — syrup pour sweep override (mock, Dec 10 2026).
   Runtime-only: watches #pcPour and, while it pours, moves the jug + stream across the pancakes
   and draws syrup spreading over them. Anchored to the measured pancake art, in the pour layer's
   own (stage-local) pixels, so the stage's scale() transform cannot shift it. */
(function () {
  'use strict';
  if (window.__psSyrup) return;
  var CANVAS = 1024;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function geomFor(cake) {
    var G = window.Arcade && Arcade.PancakeArt && Arcade.PancakeArt.GEOM;
    var img = cake.querySelector('.pc-cake-art');
    var id = (img && img.getAttribute('data-art')) || 'pancake_gold';
    return (G && (G[id] || G.pancake_gold)) || { bbox: [327, 524, 697, 800] };
  }
  // scale of the stage (screen px per stage-local px)
  function stageScale(el) {
    var s = 1, n = el;
    while (n && n !== document.documentElement) {
      var t = getComputedStyle(n).transform;
      if (t && t !== 'none') { var m = t.match(/matrix\(([^,]+),/); if (m) s *= parseFloat(m[1]); }
      n = n.parentElement;
    }
    return s || 1;
  }
  // drawn pancake rectangles in the pour layer's local px
  function cakeRects(pour) {
    var pr = pour.getBoundingClientRect();
    var k = stageScale(pour);
    var out = [];
    document.querySelectorAll('#pcPlate .pc-stack-stage .pc-cake').forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.width < 2) return;
      var bb = geomFor(c).bbox;
      out.push({
        l: (r.left + bb[0] / CANVAS * r.width - pr.left) / k,
        t: (r.top + bb[1] / CANVAS * r.height - pr.top) / k,
        r: (r.left + bb[2] / CANVAS * r.width - pr.left) / k,
        b: (r.top + bb[3] / CANVAS * r.height - pr.top) / k
      });
    });
    if (!out.length) { // empty plate: use the plate well
      var p = document.querySelector('#pcPlate .pc-plate-art');
      if (p) {
        var q = p.getBoundingClientRect();
        var cx = (q.left + q.width / 2 - pr.left) / k, cy = (q.top + q.height * 0.42 - pr.top) / k;
        var w = q.width / k * 0.22;
        out.push({ l: cx - w / 2, r: cx + w / 2, t: cy - w * 0.25, b: cy + w * 0.25 });
      }
    }
    return out;
  }
  // which pancakes show their top: those not covered from above by a pancake in front (lower on screen)
  function exposedTops(rs) {
    return rs.filter(function (c) {
      var cx = (c.l + c.r) / 2, w = c.r - c.l, h = c.b - c.t;
      return !rs.some(function (o) {
        if (o === c || o.t >= c.t) return false;          // only pancakes drawn higher up can cover c
        var ox = (o.l + o.r) / 2;
        if (Math.abs(ox - cx) >= w * 0.45) return false;   // different column
        return o.b > c.t + h * 0.2;                        // it really overlaps c's top surface (not a separate row above)
      });
    });
  }

  function ensureLayer(pour) {
    var layer = pour.querySelector('.ps-syrup');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'ps-syrup';
      layer.setAttribute('aria-hidden', 'true');
      pour.appendChild(layer);
    }
    return layer;
  }

  var PUDDLE_SRC = '../../art/pancake/topping_syrup.webp';
  var TP = { bbox: [362, 573, 662, 780], top: 722, drip: 779 }; // topping_syrup geometry (1024 canvas)
  // Syrup coats: one copy of the game's own glossy syrup-puddle art per exposed pancake top,
  // sized to that pancake.
  function buildSyrup(layer, rs, pour) {
    var tops = exposedTops(rs).sort(function (a, b) { return a.l - b.l; });
    var puddleImg = pour.querySelector('.pc-pour-puddle img');
    var src = puddleImg ? puddleImg.getAttribute('src') : PUDDLE_SRC;
    var reveal = document.createElement('div');
    reveal.className = 'ps-reveal';
    tops.forEach(function (c) {
      var w = c.r - c.l, h = c.b - c.t;
      var imgW = w * 1.02 * CANVAS / (TP.bbox[2] - TP.bbox[0]);
      var cx = (c.l + c.r) / 2;
      // line up the puddle's top surface with the pancake's top surface
      var surfY = c.t + h * ((722 - 524) / (800 - 524));
      var img = document.createElement('img');
      img.src = src; img.alt = ''; img.draggable = false;
      img.className = 'ps-puddle';
      img.style.width = imgW + 'px';
      img.style.left = (cx - 512 / CANVAS * imgW) + 'px';
      img.style.top = (surfY - TP.top / CANVAS * imgW) + 'px';
      reveal.appendChild(img);
    });
    layer.innerHTML = '';
    layer.appendChild(reveal);
    return { reveal: reveal, tops: tops };
  }

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }

  var state = null;
  function begin(pour) {
    pour.classList.add('ps-fix');
    var rs = cakeRects(pour);
    if (!rs.length) return;
    var layer = ensureLayer(pour);
    var built = buildSyrup(layer, rs, pour);
    // sweep range: across the exposed tops, inset so the stream lands on pancake, not past the rim
    var tops = built.tops;
    var tl = Math.min.apply(null, tops.map(function (c) { return c.l; }));
    var tr = Math.max.apply(null, tops.map(function (c) { return c.r; }));
    var tw = Math.max.apply(null, tops.map(function (c) { return c.r - c.l; }));
    var inset = Math.min(tw * 0.22, (tr - tl) * 0.2);
    var x0 = tl + inset, x1 = tr - inset;
    if (x1 - x0 < tw * 0.25) { var m = (tl + tr) / 2; x0 = m - tw * 0.18; x1 = m + tw * 0.18; }
    // landing height: a little into the top surface of the highest exposed top
    var topT = Math.min.apply(null, tops.map(function (c) { return c.t; }));
    var topH = Math.max.apply(null, tops.map(function (c) { return c.b - c.t; }));
    var landY = topT + topH * 0.30;
    state = { pour: pour, t0: performance.now(), x0: x0, x1: x1, landY: landY, reveal: built.reveal, tl: tl, tr: tr };
    pour.style.setProperty('--pour-dx', '0px');
    pour.style.setProperty('--pour-dy', '0px');
    tick();
  }
  function tick() {
    if (!state) return;
    var pour = state.pour;
    if (!pour.isConnected || pour.hidden || !pour.classList.contains('on')) { state = null; return; }
    var dur = 1300;
    var t = clamp01((performance.now() - state.t0) / dur);
    var rm = reduced && reduced.matches;
    var s;
    if (rm) s = 0.5; // reduced motion: steady stream in the middle
    else s = ease(clamp01((t - 0.30) / 0.60)); // sweep while the stream is flowing (stream starts ~30%)
    var x = state.x0 + (state.x1 - state.x0) * s;
    pour.style.setProperty('--aim-x', x.toFixed(2) + 'px');
    pour.style.setProperty('--aim-y', state.landY.toFixed(2) + 'px');
    pour.style.setProperty('--pour-dx', '0px');
    pour.style.setProperty('--pour-dy', '0px');
    // syrup reveal: follows the stream left->right; reduced motion shows it spread over the middle+all at once
    var reveal;
    if (rm) reveal = t >= 0.36 ? 1 : 0;
    else reveal = clamp01((t - 0.32) / 0.62);
    var pad = 8;
    var right = (state.tl - pad) + ((state.tr + pad) - (state.tl - pad)) * (rm ? 1 : ease(reveal));
    if (rm && reveal < 1) right = -9999;
    state.reveal.style.clipPath = 'inset(-600px ' + (-right).toFixed(2) + 'px -600px -600px)';
    requestAnimationFrame(tick);
  }

  var seen = new WeakMap();
  var mo = new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      var pour = m.target;
      if (!pour.id || pour.id !== 'pcPour') return;
      var on = pour.classList.contains('on') && !pour.hidden;
      if (on && !seen.get(pour)) { seen.set(pour, true); begin(pour); }
      if (!on) seen.set(pour, false);
    });
  });
  mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
  window.__psSyrup = { cakeRects: cakeRects, stageScale: stageScale };
})();
