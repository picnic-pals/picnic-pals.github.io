/* Picnic Pals — Cinematic Berry Meadow & Bramble Boss Entrance.
   Dedicated animation, living-map, asset-preloading, and smooth-transition module for Berry Meadow.
   Preserves all WORLD_ART.meadow coordinates, unlock rules, Dora's dialogue, reduced-motion, and rematch flows. */
(function (A) {
  'use strict';
  var S2 = A.Story2, ST = A.Story, V = A.Voice, UI = A.UI;
  if (!S2) return;

  var preloaded = Object.create(null);
  var activeCleanup = null;
  var mapCleanup = null;
  var introCleanup = null;

  function reduceMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  /* ================= TARGETED MEADOW ASSET PRELOADING ================= */
  function preloadURL(url) {
    if (!url || preloaded[url]) return;
    preloaded[url] = 1;
    try {
      var im = new Image();
      im.decoding = 'async';
      im.src = url;
    } catch (e) {}
  }

  function meadowPlace() {
    for (var i = 0; i < S2.PLACES.length; i++) {
      if (S2.PLACES[i].id === 'meadow') return S2.PLACES[i];
    }
    return null;
  }

  function preloadMeadow(profile, opts) {
    opts = opts || {};
    var pl = meadowPlace();
    if (!pl || !pl.art) return;
    preloadURL(S2.artURL(pl, 'map'));
    var beaten = profile ? S2.bossBeaten(profile, pl.ix) : false;
    preloadURL(S2.artURL(pl, beaten ? 'portrait_rematch' : 'portrait'));
    if (opts.includeBoss && !beaten) {
      var orient = (A.StoryArt && A.StoryArt.orient && A.StoryArt.orient()) || (window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait');
      if (A.StoryArt && A.StoryArt.faceoffURL) preloadURL(A.StoryArt.faceoffURL('meadow', orient));
      if (A.Blobs && A.Blobs.art) preloadURL(A.Blobs.art(pl.art.friend || 'mochi', 'happy', 256));
    }
  }

  /* ================= TASTEFUL WEB AUDIO SFX ================= */
  function sfxEnabled() {
    var s = A.Store && A.Store.settings;
    if (!s) return true;
    if (s.sound === false || s.sfx === false || s.muteAll) return false;
    if (A.vol && typeof A.vol.sfx === 'function' && !A.vol.sfx()) return false;
    return true;
  }

  function playTone(f0, f1, dur, type, vol, when) {
    if (!sfxEnabled() || !A.Audio || !A.Audio.tone) return;
    try {
      A.Audio.tone(f0, dur, { to: f1, type: type || 'sine', vol: vol || 0.1, when: when || 0 });
    } catch (e) {}
  }

  var SFX = {
    rustle: function () {
      playTone(420, 620, 0.09, 'triangle', 0.045, 0);
      playTone(540, 390, 0.11, 'sine', 0.04, 0.08);
      playTone(490, 660, 0.1, 'triangle', 0.04, 0.18);
      playTone(610, 440, 0.12, 'sine', 0.035, 0.28);
    },
    flutter: function () {
      playTone(1480, 2100, 0.07, 'sine', 0.055, 0);
      playTone(1760, 2480, 0.08, 'sine', 0.05, 0.09);
      playTone(1980, 2640, 0.07, 'sine', 0.045, 0.19);
      playTone(1640, 2220, 0.09, 'triangle', 0.04, 0.28);
    },
    thump: function (power) {
      var p = power || 1;
      playTone(135, 58, 0.24, 'triangle', 0.15 * p, 0);
      playTone(96, 46, 0.28, 'sine', 0.17 * p, 0.02);
    },
    shadowSwish: function () {
      playTone(260, 145, 0.42, 'sine', 0.075, 0);
      playTone(196, 128, 0.38, 'triangle', 0.06, 0.08);
    },
    bramblePop: function () {
      playTone(262, 330, 0.12, 'triangle', 0.11, 0);
      playTone(330, 392, 0.14, 'triangle', 0.12, 0.1);
      playTone(392, 523, 0.24, 'triangle', 0.13, 0.2);
      playTone(523, 587, 0.28, 'sine', 0.09, 0.32);
    },
    jamPlop: function () {
      playTone(340, 180, 0.13, 'sine', 0.1, 0);
      playTone(210, 420, 0.12, 'triangle', 0.09, 0.11);
    },
    stepHop: function () {
      playTone(520, 760, 0.08, 'sine', 0.07, 0);
      playTone(760, 920, 0.07, 'triangle', 0.055, 0.06);
    },
    heroWave: function () {
      playTone(587, 784, 0.09, 'sine', 0.065, 0);
      playTone(784, 1046, 0.11, 'sine', 0.055, 0.08);
    }
  };

  /* ================= SVG ART HELPERS (NO EMOJIS) ================= */
  function butterflySVG(wingA, wingB, body) {
    return '<svg viewBox="0 0 44 36" aria-hidden="true">' +
      '<g class="mc-wing-l">' +
      '<path d="M21 18 C13 6, 2 7, 4 17 C5 22, 13 23, 21 19 Z" fill="' + wingA + '" stroke="#5d334c" stroke-width="1.5"/>' +
      '<path d="M21 20 C13 21, 7 28, 12 31 C16 33, 20 27, 21 21 Z" fill="' + wingB + '" stroke="#5d334c" stroke-width="1.3"/>' +
      '<circle cx="11" cy="15" r="2.3" fill="#fff7c4"/>' +
      '</g>' +
      '<g class="mc-wing-r">' +
      '<path d="M23 18 C31 6, 42 7, 40 17 C39 22, 31 23, 23 19 Z" fill="' + wingA + '" stroke="#5d334c" stroke-width="1.5"/>' +
      '<path d="M23 20 C31 21, 37 28, 32 31 C28 33, 24 27, 23 21 Z" fill="' + wingB + '" stroke="#5d334c" stroke-width="1.3"/>' +
      '<circle cx="33" cy="15" r="2.3" fill="#fff7c4"/>' +
      '</g>' +
      '<ellipse cx="22" cy="20" rx="2.4" ry="8" fill="' + body + '"/>' +
      '<path d="M21 12 Q18 7 15 8 M23 12 Q26 7 29 8" fill="none" stroke="' + body + '" stroke-width="1.3" stroke-linecap="round"/>' +
      '</svg>';
  }

  function leafSVG(fill, vein) {
    return '<svg viewBox="0 0 28 20" aria-hidden="true">' +
      '<path d="M3 13 C6 3, 18 1, 25 7 C20 17, 10 19, 3 13 Z" fill="' + fill + '" stroke="' + vein + '" stroke-width="1.2"/>' +
      '<path d="M4 13 Q14 9 23 7" fill="none" stroke="' + vein + '" stroke-width="1.1" stroke-linecap="round"/>' +
      '</svg>';
  }

  function grassTuftSVG(berryColor) {
    return '<svg viewBox="0 0 64 46" aria-hidden="true">' +
      '<path d="M18 44 Q12 24 6 15 Q16 21 22 44 Z" fill="#63b559" stroke="#3f8241" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M28 44 Q28 18 23 7 Q33 17 34 44 Z" fill="#78c963" stroke="#3f8241" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M36 44 Q43 21 53 13 Q45 27 42 44 Z" fill="#5da955" stroke="#3f8241" stroke-width="1.4" stroke-linejoin="round"/>' +
      (berryColor ? '<circle cx="15" cy="28" r="4" fill="' + berryColor + '" stroke="#5d2a45" stroke-width="1.1"/><circle cx="43" cy="26" r="3.4" fill="' + berryColor + '" stroke="#5d2a45" stroke-width="1.1"/><circle cx="14" cy="26.8" r="1.1" fill="#fff"/>' : '') +
      '</svg>';
  }

  function birdSVG(body, wing) {
    return '<svg viewBox="0 0 42 30" aria-hidden="true">' +
      '<ellipse cx="22" cy="17" rx="10" ry="7.5" fill="' + body + '" stroke="#4b3556" stroke-width="1.5"/>' +
      '<path class="mc-bird-wing" d="M19 16 C12 5, 4 7, 7 15 C9 19, 15 20, 20 18 Z" fill="' + wing + '" stroke="#4b3556" stroke-width="1.4"/>' +
      '<path d="M31 15 L39 17 L31 20 Z" fill="#ffb84d" stroke="#784b18" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle cx="26.5" cy="15" r="1.8" fill="#3a2847"/><circle cx="27.2" cy="14.4" r="0.6" fill="#fff"/>' +
      '</svg>';
  }

  function bushClusterSVG(side) {
    var flip = side === 'right' ? ' transform="scale(-1,1) translate(-260,0)"' : '';
    return '<svg viewBox="0 0 260 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<g' + flip + '>' +
      '<ellipse cx="64" cy="136" rx="76" ry="56" fill="#4e9f52" stroke="#2f6c39" stroke-width="3"/>' +
      '<ellipse cx="144" cy="146" rx="78" ry="50" fill="#63b95d" stroke="#2f6c39" stroke-width="3"/>' +
      '<ellipse cx="204" cy="156" rx="54" ry="38" fill="#77cb68" stroke="#2f6c39" stroke-width="3"/>' +
      '<ellipse cx="96" cy="108" rx="46" ry="34" fill="#7fd16e" opacity="0.55"/>' +
      '<circle cx="52" cy="112" r="11" fill="#e64d7d" stroke="#6f1d3e" stroke-width="2"/><circle cx="48" cy="108" r="3" fill="#ffd9e6"/>' +
      '<circle cx="118" cy="126" r="10" fill="#6e66de" stroke="#332b75" stroke-width="2"/><circle cx="115" cy="123" r="2.7" fill="#dce0ff"/>' +
      '<circle cx="164" cy="134" r="11" fill="#d94574" stroke="#6f1d3e" stroke-width="2"/><circle cx="160" cy="130" r="3" fill="#ffd9e6"/>' +
      '<circle cx="88" cy="146" r="9" fill="#8f4ec4" stroke="#472169" stroke-width="2"/><circle cx="85" cy="143" r="2.5" fill="#f0d9ff"/>' +
      '<circle cx="202" cy="148" r="8.5" fill="#6e66de" stroke="#332b75" stroke-width="2"/>' +
      '</g></svg>';
  }

  function sparkleSVG() {
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' +
      '<path d="M20 4 L23 15 L34 18 L23 21 L20 32 L17 21 L6 18 L17 15 Z" fill="#ffe27a" stroke="#d4891c" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="9" r="2.6" fill="#ff9bc0"/><circle cx="8" cy="30" r="2.2" fill="#8fd6ff"/>' +
      '</svg>';
  }

  /* ================= LIVING BERRY MEADOW MAP ================= */
  function buildTrailFootsteps(pl, L, cur, P) {
    var W = pl.art.size[0], H = pl.art.size[1];
    var ordered = [];
    for (var j = 0; j < L.length; j++) {
      var stopIdx = L[j];
      var boss = S2.isBoss(stopIdx);
      var markIdx = boss ? 5 : S2.LEVELS[pl.ix].indexOf(stopIdx);
      var mark = pl.art.markers[markIdx];
      if (mark) ordered.push({ stopIdx: stopIdx, x: mark.x, y: mark.y, pass: S2.passed(P, stopIdx), cur: stopIdx === cur, boss: boss });
    }
    if (ordered.length < 2) return '';

    var parts = ['<svg class="mc-trail-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">'];
    var stepIndex = 0;
    for (var s = 0; s < ordered.length - 1; s++) {
      var a = ordered[s], b = ordered[s + 1];
      var isCompleted = a.pass && b.pass;
      var isLeading = a.pass && b.cur;
      if (!isCompleted && !isLeading) continue;

      var mx = (a.x + b.x) / 2;
      var my = (a.y + b.y) / 2 + (s % 2 === 0 ? -24 : 24);
      var count = isLeading ? 6 : 5;
      for (var t = 1; t <= count; t++) {
        var u = t / (count + 1);
        var inv = 1 - u;
        var px = inv * inv * a.x + 2 * inv * u * mx + u * u * b.x;
        var py = inv * inv * a.y + 2 * inv * u * my + u * u * b.y;
        var dx = 2 * inv * (mx - a.x) + 2 * u * (b.x - mx);
        var dy = 2 * inv * (my - a.y) + 2 * u * (b.y - my);
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var sideOffset = (t % 2 === 0 ? 1 : -1) * 7;
        var nx = -Math.sin(ang * Math.PI / 180) * sideOffset;
        var ny = Math.cos(ang * Math.PI / 180) * sideOffset;
        var delay = (stepIndex * 0.24).toFixed(2);
        stepIndex++;
        var cls = isLeading ? 'mc-step mc-step-lead' : 'mc-step mc-step-done';
        parts.push(
          '<g class="' + cls + '" style="--mc-step-d:' + delay + 's" transform="translate(' + (px + nx).toFixed(1) + ',' + (py + ny).toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">' +
          '<ellipse cx="0" cy="0" rx="8" ry="5.5" fill="' + (isLeading ? '#d45a82' : '#9c6e54') + '" opacity="' + (isLeading ? '0.78' : '0.46') + '"/>' +
          '<circle cx="9.5" cy="-2.8" r="2.2" fill="' + (isLeading ? '#d45a82' : '#9c6e54') + '" opacity="' + (isLeading ? '0.72' : '0.42') + '"/>' +
          '<circle cx="9.5" cy="2.8" r="2.2" fill="' + (isLeading ? '#d45a82' : '#9c6e54') + '" opacity="' + (isLeading ? '0.72' : '0.42') + '"/>' +
          '</g>'
        );
      }
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function teardownMap() {
    if (mapCleanup) {
      try { mapCleanup(); } catch (e) {}
      mapCleanup = null;
    }
  }

  function enhanceMeadowMap(stg, board, ctx) {
    teardownMap();
    if (!stg || !board || !ctx || !ctx.pl || ctx.pl.id !== 'meadow') return;
    preloadMeadow(ctx.P, { includeBoss: true });

    board.classList.add('mc-living-board');
    if (reduceMotion()) board.classList.add('mc-reduced');

    // 1. Animated footsteps between completed stops & leading to the next playable destination
    var trailHtml = buildTrailFootsteps(ctx.pl, ctx.L, ctx.cur, ctx.P);
    if (trailHtml) {
      var paint = board.querySelector('.s2-map-paint');
      if (paint) paint.insertAdjacentHTML('afterend', trailHtml);
      else board.insertAdjacentHTML('afterbegin', trailHtml);
    }

    // 2. Enrich existing .meadowLife container (preserved for tests) with hand-drawn SVG butterflies, drifting leaves & gentle grass/bush sway
    var life = board.querySelector('.meadowLife');
    if (!life) {
      life = A.el('<div class="meadowLife" aria-hidden="true"></div>');
      board.appendChild(life);
    }
    life.classList.add('mc-meadow-life');
    life.innerHTML =
      '<span class="mc-bf mc-bf-1">' + butterflySVG('#f26b96', '#ffabc7', '#5a2d46') + '</span>' +
      '<span class="mc-bf mc-bf-2">' + butterflySVG('#f7a733', '#ffe08a', '#613c1e') + '</span>' +
      '<span class="mc-bf mc-bf-3">' + butterflySVG('#8f68dc', '#cbb6ff', '#402c6b') + '</span>' +
      '<span class="mc-leaf mc-leaf-1">' + leafSVG('#7fd16e', '#3f8241') + '</span>' +
      '<span class="mc-leaf mc-leaf-2">' + leafSVG('#9be07d', '#498f46') + '</span>' +
      '<span class="mc-leaf mc-leaf-3">' + leafSVG('#f7b5cc', '#b85a7d') + '</span>' +
      '<span class="mc-leaf mc-leaf-4">' + leafSVG('#78c963', '#3f8241') + '</span>' +
      '<span class="mc-grass mc-grass-1">' + grassTuftSVG('#e64d7d') + '</span>' +
      '<span class="mc-grass mc-grass-2">' + grassTuftSVG('#6e66de') + '</span>' +
      '<span class="mc-grass mc-grass-3">' + grassTuftSVG('') + '</span>' +
      '<span class="mc-grass mc-grass-4">' + grassTuftSVG('#e64d7d') + '</span>';

    // 3. Clear inviting visual emphasis on the next playable destination (calm halo ring, no jittery bouncing)
    var curBtn = board.querySelector('.s2-lv.cur');
    if (curBtn) {
      curBtn.classList.add('mc-next-stop');
      var halo = A.el('<span class="mc-beacon" aria-hidden="true"></span>');
      curBtn.insertBefore(halo, curBtn.firstChild);
    }

    // 4. Selected player character idle animation + interactive reactions
    var hero = board.querySelector('.s2-art-hero');
    var reactionTimer = 0;
    var sparkleEl = null;
    if (hero) {
      hero.classList.add('mc-hero-idle');
      if (curBtn && curBtn.classList.contains('boss')) {
        hero.classList.add('mc-hero-near-boss');
      }
      sparkleEl = A.el('<span class="mc-hero-sparkle" aria-hidden="true">' + sparkleSVG() + '</span>');
      sparkleEl.style.left = hero.style.left;
      sparkleEl.style.top = hero.style.top;
      board.appendChild(sparkleEl);

      // Allow tapping the hero friend itself for a cute reaction!
      hero.style.pointerEvents = 'auto';
      hero.setAttribute('role', 'button');
      hero.setAttribute('tabindex', '-1');
      hero.addEventListener('click', function (ev) {
        ev.stopPropagation();
        triggerHeroReact('wave');
      });
    }

    function triggerHeroReact(kind) {
      if (!hero || reduceMotion()) return;
      if (reactionTimer) { clearTimeout(reactionTimer); reactionTimer = 0; }
      hero.classList.remove('mc-react-hop', 'mc-react-wave', 'mc-react-look');
      if (sparkleEl) sparkleEl.classList.remove('on');
      void hero.offsetWidth;
      var cls = kind === 'look' ? 'mc-react-look' : (kind === 'wave' ? 'mc-react-wave' : 'mc-react-hop');
      hero.classList.add(cls);
      if (sparkleEl && kind !== 'look') {
        sparkleEl.style.left = hero.style.left;
        sparkleEl.style.top = hero.style.top;
        sparkleEl.classList.add('on');
      }
      if (kind === 'wave') SFX.heroWave();
      else if (kind === 'hop') SFX.stepHop();
      reactionTimer = setTimeout(function () {
        if (hero) hero.classList.remove('mc-react-hop', 'mc-react-wave', 'mc-react-look');
        if (sparkleEl) sparkleEl.classList.remove('on');
        reactionTimer = 0;
      }, 650);
    }

    // React gently on stop hover/focus/click
    var stopBtns = A.$$('.s2-lv', board);
    stopBtns.forEach(function (btn) {
      var isOff = btn.classList.contains('off');
      btn.addEventListener('mouseenter', function () {
        if (!isOff) triggerHeroReact('hop');
      });
      btn.addEventListener('focus', function () {
        if (!isOff) triggerHeroReact('hop');
      });
      btn.addEventListener('pointerdown', function () {
        triggerHeroReact(isOff ? 'look' : 'hop');
      });
    });

    // 5. Pause all animations cleanly when tab is hidden (iPad Safari memory & battery efficiency)
    function onVis() {
      if (!board || !board.isConnected) return;
      board.classList.toggle('mc-paused', !!document.hidden);
    }
    document.addEventListener('visibilitychange', onVis);
    onVis();

    mapCleanup = function () {
      document.removeEventListener('visibilitychange', onVis);
      if (reactionTimer) { clearTimeout(reactionTimer); reactionTimer = 0; }
      if (board) board.classList.add('mc-paused');
    };
  }

  /* ================= BRAMBLE CINEMATIC INTRODUCTION ================= */
  function heroImg(id, pose) {
    return A.Blobs.art(id, pose || 'happy', 256);
  }

  function playBrambleIntro(opts) {
    if (introCleanup) {
      try { introCleanup(); } catch (e) {}
      introCleanup = null;
    }
    return new Promise(function (resolve) {
      var pl = opts.pl;
      var heroId = opts.heroId;
      var fitFaceoff = opts.fitFaceoff;
      var faceoffHTML = opts.faceoffHTML;
      var prior = document.activeElement;
      var reduced = reduceMotion();

      preloadMeadow(opts.profile, { includeBoss: true });

      var doraName = S2.heroName(pl.art.friend || 'mochi');
      var doraArt = A.Blobs.art(pl.art.friend || 'mochi', 'happy', 256);
      var bramblePortrait = S2.artURL(pl, 'portrait');
      var dialogueText = 'Dora Dumpling calls out: “Help! Bramble’s jam blocks the path. Each right answer clears a step. Can you reach me?”';

      var ov = A.el(
        '<div class="overlay on s2-story s2-reveal boss-entry enter-meadow mc-cinematic' + (reduced ? ' is-on mc-phase-ready' : ' is-sil mc-phase-rustle') + '" role="dialog" aria-modal="true" aria-label="Bramble">' +
          '<div class="s2-story-card mc-card">' +
            '<div class="mc-head">' +
              '<h2 class="mc-title">' + (reduced ? 'Bramble' : 'Something rustles...') + '</h2>' +
              '<span class="mc-badge" aria-hidden="true">' + (reduced ? 'Berry Meadow' : 'Berry Meadow') + '</span>' +
            '</div>' +
            '<div class="s2-reveal-frame mc-frame">' +
              '<div class="mc-stage" data-beat="' + (reduced ? 'ready' : 'rustle') + '">' +
                // Official faceoff layer sits smoothly underneath so there is zero black flash on transition
                '<div class="mc-faceoff-layer">' + faceoffHTML + '</div>' +
                // Layered meadow scenery for the 7-beat cinematic entrance
                '<div class="mc-cine-layer" aria-hidden="true">' +
                  '<div class="mc-sky-wash"></div>' +
                  '<div class="mc-meadow-ground"></div>' +
                  '<div class="mc-shadow-blob"></div>' +
                  '<div class="mc-dust mc-dust-l"></div><div class="mc-dust mc-dust-r"></div>' +
                  '<div class="mc-bramble-rise">' +
                    '<div class="mc-bramble-glow"></div>' +
                    '<img class="mc-bramble-img" alt="" src="' + bramblePortrait + '">' +
                  '</div>' +
                  '<div class="mc-jam-splash">' +
                    '<svg viewBox="0 0 360 80" preserveAspectRatio="none">' +
                      '<path d="M24 54 C48 22, 118 14, 180 28 C236 12, 308 24, 336 52 C348 64, 314 74, 246 70 C196 76, 132 76, 82 70 C36 74, 12 66, 24 54 Z" fill="#c9366f" stroke="#7d1c45" stroke-width="3"/>' +
                      '<ellipse cx="132" cy="42" rx="34" ry="8" fill="#f078a6" opacity="0.55"/>' +
                      '<ellipse cx="238" cy="48" rx="22" ry="6" fill="#f078a6" opacity="0.45"/>' +
                    '</svg>' +
                  '</div>' +
                  '<div class="mc-dora-peek">' +
                    '<img alt="" src="' + doraArt + '">' +
                    '<span class="mc-dora-call">Help!</span>' +
                  '</div>' +
                  '<div class="mc-birds">' +
                    '<span class="mc-bird mc-bird-1">' + birdSVG('#ffd966', '#f4a835') + '</span>' +
                    '<span class="mc-bird mc-bird-2">' + birdSVG('#9fd4ff', '#62ace8') + '</span>' +
                    '<span class="mc-bird mc-bird-3">' + birdSVG('#ffabc7', '#eb6f9b') + '</span>' +
                  '</div>' +
                  '<div class="mc-cine-leaves">' +
                    '<span class="mc-cl mc-cl-1">' + leafSVG('#7fd16e', '#3f8241') + '</span>' +
                    '<span class="mc-cl mc-cl-2">' + leafSVG('#9be07d', '#498f46') + '</span>' +
                    '<span class="mc-cl mc-cl-3">' + leafSVG('#f7b5cc', '#b85a7d') + '</span>' +
                    '<span class="mc-cl mc-cl-4">' + leafSVG('#78c963', '#3f8241') + '</span>' +
                  '</div>' +
                  '<div class="mc-bush mc-bush-l">' + bushClusterSVG('left') + '</div>' +
                  '<div class="mc-bush mc-bush-r">' + bushClusterSVG('right') + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="mc-dialogue">' +
              '<div class="mc-speaker-pill" aria-label="Speaker: ' + A.esc(doraName) + '">' +
                '<img class="mc-speaker-ico" alt="" src="' + doraArt + '">' +
                '<span class="mc-speaker-name">' + A.esc(doraName) + '</span>' +
              '</div>' +
              '<p class="mc-speech">' + A.esc(dialogueText) + '</p>' +
            '</div>' +
            '<div class="s2-story-actions">' +
              '<button class="bigbtn s2-go s2-hit" data-action="next">Help Dora</button>' +
              '<button class="bigbtn s2-skip s2-hit" data-action="skip">Skip</button>' +
              '<button class="s2-read s2-hit" data-action="read">Hear again</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );

      var stageEl = ov.querySelector('.mc-stage');
      var titleEl = ov.querySelector('.mc-title');
      var badgeEl = ov.querySelector('.mc-badge');
      var timers = [];
      var done = false;
      var unveiled = reduced;

      // Only visible time counts toward the next beat. Keep the same timeline
      // as the CSS animations when a tablet is locked or the app is hidden.
      var paused = document.hidden;
      var reading = null, interrupted = null;
      function schedule(beat) {
        beat.due = performance.now() + beat.left;
        beat.id = setTimeout(function () {
          if (done || paused) return;
          if (document.hidden) return onVis();
          timers.splice(timers.indexOf(beat), 1);
          beat.fn();
        }, beat.left);
      }

      function addTimer(fn, ms) {
        var beat = { fn: fn, left: ms };
        timers.push(beat);
        if (!paused) schedule(beat);
      }

      function clearAllTimers() {
        timers.forEach(function (beat) { clearTimeout(beat.id); });
        timers = [];
      }

      function setTitle(t) {
        if (titleEl) titleEl.textContent = t;
        ov.setAttribute('aria-label', t);
      }

      function setBeat(beat, titleText, badgeText) {
        if (stageEl) stageEl.dataset.beat = beat;
        ov.classList.remove('mc-phase-rustle', 'mc-phase-scatter', 'mc-phase-thump', 'mc-phase-shadow', 'mc-phase-emerge', 'mc-phase-jam', 'mc-phase-ready');
        ov.classList.add('mc-phase-' + beat);
        if (titleText) setTitle(titleText);
        if (badgeText && badgeEl) badgeEl.textContent = badgeText;
      }

      function readDialogue(requested) {
        var kind = requested ? 'tap' : 'name';
        if (paused) { interrupted = kind; return; }
        // The global voice handler stops playback on hide. Only restart a line
        // that was still playing, keeping the player's original talking mode.
        var current = { kind: kind };
        reading = current;
        function ended() { if (reading === current) reading = null; }
        try {
          V.stop();
          Promise.resolve(V.say([{ id: 'meadow_rescue', text: 'Bramble. ' + dialogueText }],
            { kind: kind })).then(ended, ended);
        } catch (e) { ended(); }
      }

      function unveil(skipVoice) {
        if (unveiled || done) return;
        clearAllTimers();
        unveiled = true;
        ov.classList.remove('is-sil');
        ov.classList.add('is-on');
        setBeat('ready', 'Bramble', doraName + ' needs help');
        if (A.StoryMap2) A.StoryMap2.revealState = 'on';
        requestAnimationFrame(function () {
          if (fitFaceoff) fitFaceoff(ov);
        });
        var go = ov.querySelector('.s2-go');
        if (go) go.focus({ preventScroll: true });
        if (!skipVoice) readDialogue(false);
      }

      function cleanupOnly() {
        clearAllTimers();
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('visibilitychange', onVis);
        if (A.StoryMap2) A.StoryMap2.revealState = null;
        if (ov && ov.parentNode) ov.remove();
        if (UI) UI.cardOpen = !!document.querySelector('.overlay.on');
      }

      function finish(value) {
        if (done) return;
        done = true;
        unveiled = true;
        clearAllTimers();
        try { V.stop(); } catch (e) {}
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('visibilitychange', onVis);
        if (A.StoryMap2) A.StoryMap2.revealState = null;
        introCleanup = null;

        var finalize = function () {
          if (ov && ov.parentNode) ov.remove();
          if (UI) UI.cardOpen = !!document.querySelector('.overlay.on');
          if (prior && prior.isConnected) prior.focus({ preventScroll: true });
          resolve(value);
        };

        // Smooth crossfade directly into the already-mounted Chomp Champ board (no black flash!)
        if (reduced || value === 'skip') {
          finalize();
        } else {
          ov.classList.add('mc-closing');
          setTimeout(finalize, 200);
        }
      }

      function onVis() {
        if (!ov || !ov.isConnected) return;
        if (paused === document.hidden) return;
        paused = document.hidden;
        ov.classList.toggle('mc-paused', paused);
        if (paused) {
          var now = performance.now();
          timers.forEach(function (beat) {
            clearTimeout(beat.id);
            beat.left = Math.max(0, beat.due - now);
          });
          if (reading) { interrupted = reading.kind; reading = null; }
        } else {
          timers.forEach(schedule);
          if (interrupted) {
            var requested = interrupted === 'tap';
            interrupted = null;
            readDialogue(requested);
          }
        }
      }

      function onKey(e) {
        if (e.key === 'Escape') {
          e.preventDefault(); e.stopImmediatePropagation();
          return finish('skip');
        }
        if (e.key === 'Tab') {
          var bs = A.$$('button', ov).filter(function (b) { return getComputedStyle(b).visibility !== 'hidden' && !b.disabled; });
          if (!bs.length) return;
          var at = bs.indexOf(document.activeElement);
          e.preventDefault(); e.stopImmediatePropagation();
          bs[(at + (e.shiftKey ? bs.length - 1 : 1)) % bs.length].focus();
          return;
        }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault(); e.stopImmediatePropagation();
          if (e.repeat) return;
          if (!unveiled && document.activeElement && document.activeElement.dataset.action === 'skip') {
            return finish('skip');
          }
          if (!unveiled) {
            return unveil(false);
          }
          if (document.activeElement && ov.contains(document.activeElement)) {
            document.activeElement.click();
          } else {
            finish('next');
          }
        }
      }

      ov.addEventListener('click', function (e) {
        var b = e.target.closest('[data-action]');
        if (b) {
          var act = b.dataset.action;
          if (act === 'skip') { finish('skip'); return; }
          if (act === 'read') {
            if (!unveiled) unveil(false);
            else readDialogue(true);
            return;
          }
          if (act === 'next') {
            if (!unveiled) unveil(false);
            else finish('next');
            return;
          }
          finish(act);
          return;
        }
        // Tapping the animated stage skips straight to the Dora reveal so eager kids never feel stuck
        if (!unveiled) unveil(false);
      });

      ov.classList.toggle('mc-paused', paused);
      introCleanup = cleanupOnly;
      (A.Stage?.root() || document.body).appendChild(ov);
      if (UI) UI.cardOpen = true;
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('visibilitychange', onVis);

      requestAnimationFrame(function () {
        if (fitFaceoff) fitFaceoff(ov);
      });

      if (reduced) {
        if (A.StoryMap2) A.StoryMap2.revealState = 'on';
        setBeat('ready', 'Bramble', doraName + ' needs help');
        var goBtn = ov.querySelector('.s2-go');
        if (goBtn) goBtn.focus({ preventScroll: true });
        readDialogue(false);
      } else {
        if (A.StoryMap2) A.StoryMap2.revealState = 'sil';
        var skipBtn = ov.querySelector('.s2-skip');
        if (skipBtn) skipBtn.focus({ preventScroll: true });

        // 7-beat ~4.0s cinematic sequence (GPU-composited transform/opacity only)
        // Beat 1 (0ms): Berry bushes rustle
        if (paused) addTimer(SFX.rustle, 0); else SFX.rustle();

        // Beat 2 (650ms): Small birds & leaves scatter
        addTimer(function () {
          if (unveiled) return;
          setBeat('scatter', 'Look! Over there...', 'Berry Meadow');
          SFX.flutter();
        }, 650);

        // Beat 3 (1300ms): Heavy playful footstep + subtle camera nudge + dust puffs
        addTimer(function () {
          if (unveiled) return;
          setBeat('thump', 'Thump... Thump...', 'Berry Meadow');
          SFX.thump(1.0);
        }, 1300);

        // Beat 4 (1950ms): Mysterious shadow approaches across the meadow
        addTimer(function () {
          if (unveiled) return;
          setBeat('shadow', 'Who’s there?', 'Berry Meadow');
          SFX.thump(1.25);
          SFX.shadowSwish();
        }, 1950);

        // Beat 5 (2650ms): Bramble emerges expressively
        addTimer(function () {
          if (unveiled) return;
          setBeat('emerge', 'Bramble!', 'Mini boss');
          SFX.bramblePop();
        }, 2650);

        // Beat 6 (3350ms): Jam splashes onto the path & Dora calls out
        addTimer(function () {
          if (unveiled) return;
          setBeat('jam', 'Bramble!', doraName + ' calls out!');
          SFX.jamPlop();
        }, 3350);

        // Beat 7 (4000ms): Settle into interactive faceoff + Dora speaker pill & dialogue
        addTimer(function () {
          unveil(false);
        }, 4000);
      }
    });
  }

  /* ================= SMOOTH GAME TRANSITION HELPER ================= */
  function transitionToGame(gameEl) {
    if (!gameEl || reduceMotion()) return;
    gameEl.classList.remove('mc-game-enter');
    void gameEl.offsetWidth;
    gameEl.classList.add('mc-game-enter');
    if (activeCleanup) clearTimeout(activeCleanup);
    activeCleanup = setTimeout(function () {
      gameEl.classList.remove('mc-game-enter');
      activeCleanup = null;
    }, 340);
  }

  A.MeadowCinematic = {
    preloadMeadow: preloadMeadow,
    enhanceMeadowMap: enhanceMeadowMap,
    teardownMap: teardownMap,
    playBrambleIntro: playBrambleIntro,
    transitionToGame: transitionToGame,
    sfx: SFX
  };
})(window.Arcade);
