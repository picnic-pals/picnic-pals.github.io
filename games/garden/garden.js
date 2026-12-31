/* Picnic Pals — Garden: 6-plot bed, seed shelf, Avatar r2 art, hop-then-wave pop-out. */
(function (A) {
  'use strict';
  var K = A.Garden, Art = A.GardenArt, $ = A.$, P = A.Store && A.Store.active();
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }

  var G = K.newSession(P);
  var lastSay = '';
  var busy = false;
  var cheerMs = 900;
  var hopMs = K.HOP_MS || 600;
  var popFrame = '';

  function friendSrc(id, pose, px) {
    if (A.Blobs && A.Blobs.art) return A.Blobs.art(id, pose || 'front', px || 256);
    return A.ROOT + 'assets/picnic/friends/' + id + '/' + (pose || 'front') + '_' + (px || 256) + '.webp';
  }
  function lockedSrc(id) {
    return A.ROOT + 'assets/picnic/friends/' + id + '/locked_256.webp';
  }
  /* Garden is sideways only (orient.js turn screen + data-stage-lock); there is no portrait layout any more. */
  function isLand() { return true; }
  var greeted = false;
  function say(text, kind) {
    if (!text) return;
    greeted = true;
    lastSay = typeof text === 'string' ? text : '';
    if (Array.isArray(text)) {
      lastSay = text.map(function (t) { return typeof t === 'string' ? t : (t && (t.text || t.id) || ''); }).join(' ');
      A.Voice.say(text, { kind: kind || 'tap', bubble: false });
      return;
    }
    A.Voice.say([{ text: text }], { kind: kind || 'tap', bubble: false });
  }
  function promptSpeech() {
    if (G.phase === 'pop') return K.jobLine('pop', K.nameOf(G.justUnlocked));
    if (G.phase === 'rest') return 'The plants are growing! They will still be here when you come back.';
    if (G.phase === 'done') return 'The garden is full of friends!';
    if (G.nudge) return G.nudge;
    if (G.heldPacket) return 'Drag or tap the seed onto a clear dirt spot to plant ' + K.nameOf(G.heldPacket) + '.';
    if (!K.selectedPlot(G.state) && K.packetsOpen(G.state).length) return 'Drag or tap a seed onto a clear dirt spot.';
    if (G.question) return G.question.say || G.question.text;
    if (G.band && G.band.toddler) return 'Tap Water to help the plant grow.';
    return lastSay;
  }
  function markStar() {
    if (G.state.starredThis) return;
    if (A.Store && A.Store.earnStars) A.Store.earnStars(P, 1, 'garden');
    G.state.sessions = (G.state.sessions || 0) + 1;
    G.state.starredThis = true;
    K.saveState(P, G.state);
  }

  function px(n) { return Math.round(n) + 'px'; }
  function stageScale() {
    var s = parseFloat((document.documentElement.style.getPropertyValue('--stage-scale') || window.getComputedStyle(document.documentElement).getPropertyValue('--stage-scale')).trim());
    return (s && s > 0.05) ? s : 1;
  }
  function renderedMin(n) { return Math.ceil(n / stageScale()); }
  function minHit(el, x, y, size) {
    var hit = Math.max(renderedMin(60), size);
    el.style.position = 'absolute';
    el.style.left = px(x - hit / 2);
    el.style.top = px(y - hit / 2);
    el.style.width = px(hit);
    el.style.height = px(hit);
  }

  function layoutWorld() {
    var scene = $('#gdScene');
    if (!scene || !Art) return;
    var land = isLand();
    var bg = $('#gdBg');
    if (bg) {
      bg.src = Art.bgSrc(land);
      if (Art.bgSrc2x) bg.srcset = Art.bgSrc(land) + ' 1x, ' + Art.bgSrc2x(land) + ' 2x';
    }
    var spots = Art.stageSpots ? Art.stageSpots(land) : Art.BED_SPOTS;
    var plantSize = Art.PLANT_SIZE || 76;
    spots.forEach(function (spot, i) {
      var wrap = document.querySelector('.gd-spot[data-i="' + i + '"]');
      if (!wrap) return;
      var img = wrap.querySelector('.gd-plant');
      var burst = wrap.querySelector('.gd-burst');
      var spark = wrap.querySelector('.gd-spark');
      var hit = Math.max(renderedMin(60), plantSize * 0.7);
      minHit(wrap, spot.x, spot.y, hit);
      wrap.style.zIndex = String(6 + (spot.row || 0) * 2);
      wrap.style.background = 'transparent';
      if (img) {
        img.style.position = 'absolute';
        img.style.width = px(plantSize);
        img.style.height = px(plantSize);
        img.style.left = '50%';
        img.style.top = '50%';
        img.style.transform = 'translate(-50%, -85%)';
      }
      if (burst) {
        burst.style.width = px(plantSize * 0.7);
        burst.style.height = px(plantSize * 0.7);
        burst.style.left = '50%';
        burst.style.top = '55%';
        burst.style.marginLeft = px(-plantSize * 0.35);
        burst.style.marginTop = px(-plantSize * 0.35);
        burst.style.transform = 'none';
      }
      if (spark) {
        spark.style.width = px(plantSize * 0.55);
        spark.style.height = px(plantSize * 0.55);
        spark.style.left = '50%';
        spark.style.top = '30%';
        spark.style.marginLeft = px(-plantSize * 0.275);
        spark.style.marginTop = px(-plantSize * 0.275);
        spark.style.transform = 'none';
      }
      wrap.dataset.sx = String(spot.x);
      wrap.dataset.sy = String(spot.y);
    });

    var fa = Art.friendAnchor ? Art.friendAnchor(land) : null;
    var buddy = $('#gdBuddy');
    var shadow = $('#gdBuddyShadow');
    if (fa && buddy) {
      var fh = fa.height || (land ? 150 : 78);
      /* Friend poses are square 256 canvases with ~24px empty pad under the feet.
         Use a square box and sit the opaque feet on the anchor, not the canvas edge. */
      var pad = 24 / 256;
      var fw = fh;
      buddy.style.position = 'absolute';
      buddy.style.left = px(fa.foot[0] - fw / 2);
      buddy.style.top = px(fa.foot[1] - fh * (1 - pad));
      buddy.style.width = px(fw);
      buddy.style.height = px(fh);
      buddy.style.objectPosition = 'center bottom';
      buddy.style.zIndex = '7';
      if (shadow) {
        var sw = Math.round(fw * 1.05);
        var sh = Math.round(sw * 44 / 160);
        shadow.style.position = 'absolute';
        shadow.style.left = px(fa.foot[0] - sw / 2);
        shadow.style.top = px(fa.foot[1] - sh * 0.55);
        shadow.style.width = px(sw);
        shadow.style.height = px(sh);
        shadow.style.zIndex = '6';
      }
    }
    layoutCan(null);
    layoutTall();
  }

  /* fit-audit: upright tablet (tall stage, see stage.js). The locked landscape scene is drawn bigger and moved down,
     the instruction card goes above the bed and the seed tray sits at the bottom. Scene coordinates stay 1024x640. */
  var TALL_S = 1.64;
  function tallStage() {
    var h = parseFloat(document.documentElement.style.getPropertyValue('--stage-h')) || 640;
    return h > 700 && window.innerWidth < window.innerHeight;
  }
  function tallGeom() {
    var H = parseFloat(document.documentElement.style.getPropertyValue('--stage-h')) || 640;
    var s = TALL_S;
    var left = Math.round(512 - 322 * s);
    var top = 0; /* scene starts at the top so its sky continues the screen; grass below is continued by CSS */
    return { H: H, s: s, left: left, top: top, bedTop: top + 276 * s, bedBottom: top + 520 * s };
  }
  function layoutTall() {
    var on = tallStage();
    document.documentElement.classList.toggle('gd-tall', on);
    var scene = $('#gdScene');
    if (!on) {
      if (scene && scene.dataset.tall) { scene.style.left = scene.style.top = scene.style.width = scene.style.height = scene.style.transform = ''; delete scene.dataset.tall; }
      return null;
    }
    var g = tallGeom();
    if (scene) {
      scene.dataset.tall = '1';
      scene.style.left = px(g.left);
      scene.style.top = px(g.top);
      scene.style.width = '1024px';
      scene.style.height = '640px';
      scene.style.transform = 'scale(' + g.s + ')';
    }
    return g;
  }

  function layoutCan() {
    var can = $('#gdCan'), stream = $('#gdStream');
    if (!can) return;
    var sel = document.querySelector('.gd-spot.selected');
    var sx, sy, canS, spout, top, left, streamS, spots, mid;
    if (sel && sel.dataset.sx) { sx = +sel.dataset.sx; sy = +sel.dataset.sy; }
    else if (Art.stageSpots) {
      spots = Art.stageSpots(isLand());
      mid = spots[4] || spots[0];
      if (!mid) return;
      sx = mid.x; sy = mid.y;
    } else return;
    canS = isLand() ? 96 : 80;
    spout = Art.POUR_SPOUT;
    if (can.classList.contains('pour')) {
      left = sx - (spout.x / 512) * canS;
      top = sy - 18 - (spout.y / 512) * canS;
      can.style.width = px(canS);
      can.style.height = px(canS);
      can.style.left = px(left);
      can.style.top = px(top);
      if (stream) {
        streamS = canS;
        stream.style.width = px(streamS);
        stream.style.height = px(streamS);
        stream.style.left = px((left + (spout.x / 512) * canS) - (Art.STREAM_TOP.x / 512) * streamS);
        stream.style.top = px((top + (spout.y / 512) * canS) - (Art.STREAM_TOP.y / 512) * streamS);
      }
    } else {
      can.style.width = px(canS * 0.85);
      can.style.height = px(canS * 0.85);
      can.style.left = px(sx + 24);
      can.style.top = px(sy - canS * 0.7);
    }
  }

  function renderScene(shot, job) {
    var land = isLand();
    var st = G.state;
    var html = '';
    html += '<img class="gd-bg" id="gdBg" src="' + Art.bgSrc(land) + '" alt="">';
    if (Art.shadowSrc) html += '<img class="gd-buddy-shadow" id="gdBuddyShadow" src="' + Art.shadowSrc() + '" alt="">';
    var hero = (P && (P.blob || P.friend)) || 'strawberry';
    html += '<img class="gd-buddy" id="gdBuddy" src="' + friendSrc(hero, 'front', 256) + '" alt="">';
    (st.plots || []).forEach(function (pl, i) {
      var selected = st.selected === i;
      var stage = 'empty';
      if (pl.id) {
        if (G.justUnlocked === pl.id && (job === 'hop' || popFrame === 'hop')) stage = 'hop';
        else if (G.justUnlocked === pl.id && (job === 'wave' || job === 'pop' || popFrame === 'wave')) stage = 'wave';
        else stage = K.stageOf(pl.answers, K.needOf(pl.id));
        if (stage === 'empty') stage = 'seed';
        if (stage === 'peek') stage = 'popout';
        if (stage === 'pop' && G.justUnlocked === pl.id) stage = popFrame || 'hop';
        if (stage === 'pop') stage = 'wave';
      }
      html += '<button type="button" class="gd-spot' + (selected ? ' selected' : '') + (pl.id ? ' planted' : ' empty') + '" data-i="' + i + '" aria-label="Plot ' + (i + 1) + '">';
      if (pl.id && stage && stage !== 'empty') {
        html += '<img class="gd-plant' + (job === 'plant' && selected ? ' gd-just' : '') + '" src="' + Art.stageSrc(pl.id, stage === 'popout' ? 'peek' : stage) + '" alt="">';
      }
      if (job === 'plant' && selected) html += '<img class="gd-burst" src="' + Art.src('soil_burst') + '" alt="">';
      if ((job === 'sun' || job === 'water' || job === 'plant') && selected) {
        html += '<img class="gd-spark" src="' + Art.src(job === 'water' ? 'sparkle_b' : 'sparkle_a') + '" alt="">';
      }
      html += '</button>';
    });
    var pour = job === 'water';
    html += '<img class="gd-can' + (pour ? ' pour' : '') + '" id="gdCan" src="' + Art.src(pour ? 'watering_can_pour' : 'watering_can_upright') + '" alt="">';
    if (pour) html += '<img class="gd-stream" id="gdStream" src="' + Art.src('water_stream') + '" alt="">';
    return html;
  }


  function hasPlant() {
    return !!K.selectedPlot(G.state);
  }

  function seedTrayHtml() {
    var st = G.state, html = '<div class="gd-seeds pp-kit-tray" id="gdSeeds">';
    K.ids().forEach(function (id) {
      var open = K.packetOpen(st, id);
      var held = G.heldPacket === id;
      var unlocked = !!(st.plants[id] && st.plants[id].unlocked);
      var growing = K.growingOn(st, id) >= 0;
      var gone = unlocked || growing;
      var cls = 'gd-seedbtn' + (open ? ' open' : ' shut') + (held ? ' held' : '') + (gone ? ' gone' : '');
      var aria = held ? 'Selected seed' : (open ? 'Seed, drag or tap to plant' : (gone ? 'Seed already planted' : 'Seed, still locked'));
      html += '<button type="button" class="' + cls + '" data-id="' + id + '" aria-label="' + aria + '"' + (open ? '' : ' disabled') + '>';
      html += '<img class="pkt" src="' + Art.packetSrc(id) + '" draggable="false"' + (Art.packetSrc2x ? ' srcset="' + Art.packetSrc(id) + ' 1x, ' + Art.packetSrc2x(id) + ' 2x"' : '') + ' alt="">';
      html += '</button>';
    });
    return html + '</div>';
  }
  /* Fit the docked question card (layout A). Start roomy, then shrink step by step (up to 80 steps) until the
     picture, question, nudge and every answer sit inside the card's content box (the art border counts) and the
     card does not scroll. The picture never collapses: .gd-pic is flex:none, so overflow is visible to this test. */
  var FIT_START = { icon: 52, ask: 36, choiceH: 110, choicePic: 52, cv: 22, choiceFs: 34 };
  function cardInner(card) {
    var r = card.getBoundingClientRect(), cs = getComputedStyle(card), sc = stageScale();
    function bw(n) { return (parseFloat(cs[n]) || 0) * sc; }
    /* Include padding so the picture panel and answers sit fully inside the frame, not flush against it. */
    return {
      l: r.left + bw('borderLeftWidth') + bw('paddingLeft'),
      t: r.top + bw('borderTopWidth') + bw('paddingTop'),
      r: r.right - bw('borderRightWidth') - bw('paddingRight'),
      b: r.bottom - bw('borderBottomWidth') - bw('paddingBottom')
    };
  }
  function cardOverflow(card) {
    /* Do not use scrollWidth: the kit card art border can report a false horizontal scroll.
       Check the picture box, not the inner .gd-array (subpixel tops were shrinking text to the floor). */
    var inner = cardInner(card), off = card.scrollHeight > card.clientHeight + 2;
    var boxes = [];
    /* Top-level blocks only in the overlap set (do not compare a choice to its own .gd-choices parent). */
    card.querySelectorAll('.gd-ask, .gd-nudge, .gd-pic, .gd-choices, .gd-water').forEach(function (el) {
      var q = el.getBoundingClientRect();
      if ((el.classList.contains('gd-choices') || el.classList.contains('gd-pic') || el.classList.contains('gd-ask')) && (q.width < 8 || q.height < 8)) { off = true; return; }
      if (!q.width && !q.height) return;
      if (q.bottom > inner.b + 2 || q.top < inner.t - 2 || q.right > inner.r + 2 || q.left < inner.l - 2) off = true;
      if (el.scrollHeight > el.clientHeight + 2) off = true;
      boxes.push(q);
    });
    card.querySelectorAll('.gd-choice').forEach(function (el) {
      var q = el.getBoundingClientRect();
      if (q.width < 8 || q.height < 8) off = true;
      else if (q.bottom > inner.b + 2 || q.top < inner.t - 2 || q.right > inner.r + 2 || q.left < inner.l - 2) off = true;
    });
    var i, j;
    for (i = 0; i < boxes.length; i++) for (j = i + 1; j < boxes.length; j++) {
      var a = boxes[i], b = boxes[j];
      if (a.bottom > b.top + 2 && a.top < b.bottom - 2 && a.right > b.left + 2 && a.left < b.right - 2) off = true;
    }
    /* Picture panel + icons must stay inside the padded content box (the cream panel used to clip on the left). */
    card.querySelectorAll('.gd-array, .gd-pic img, .gd-pic .gd-food').forEach(function (el) {
      var q = el.getBoundingClientRect();
      if (!q.width && !q.height) return;
      if (q.left < inner.l - 0.5 || q.right > inner.r + 0.5 || q.top < inner.t - 0.5 || q.bottom > inner.b + 0.5) off = true;
    });
    return off;
  }
  function layoutCard(pass) {
    var card = $('#gdCard');
    if (!card) return;
    placeCard();
    var f = { icon: FIT_START.icon, ask: FIT_START.ask, choiceH: FIT_START.choiceH, choicePic: FIT_START.choicePic, cv: FIT_START.cv, choiceFs: FIT_START.choiceFs };
    function apply() {
      card.style.setProperty('--gd-icon', f.icon + 'px');
      card.style.setProperty('--gd-ask', f.ask + 'px');
      card.style.setProperty('--gd-choice-h', f.choiceH + 'px');
      card.style.setProperty('--gd-choice-pic', f.choicePic + 'px');
      card.style.setProperty('--gd-cv', f.cv + 'px');
      card.style.setProperty('--gd-choice-fs', f.choiceFs + 'px');
      if (A.CountVisual && A.CountVisual.fit) A.CountVisual.fit(card);
    }
    /* Shrink one notch. Gentle steps first (ask 24, icon 24, answers 64); deep steps only as a last resort. */
    function shrink(deep) {
      /* Shrink the picture and answers first so ask can stay large (floor 27 stage px ~= 16 screen px at 844x390). */
      if (f.icon > 32) f.icon -= 2;
      else if (f.cv > 14) f.cv -= 1;
      else if (f.choiceH > 88) f.choiceH -= 4;
      else if (f.choicePic > 32) f.choicePic -= 4;
      else if (f.choiceFs > 30) f.choiceFs -= 1;
      else if (f.icon > 24) f.icon -= 2;
      else if (f.choiceH > 64) f.choiceH -= 4;
      else if (f.ask > 32) f.ask -= 1;
      else if (!deep) return false;
      else if (f.icon > 20) f.icon -= 2;
      else if (f.choicePic > 28) f.choicePic -= 4;
      else if (f.choiceFs > 28) f.choiceFs -= 1;
      else if (f.choiceH > 60) f.choiceH -= 4;
      else if (f.ask > 27) f.ask -= 1;
      else return false;
      return true;
    }
    var guard = 0;
    function settle(deep) {
      while (cardOverflow(card) && guard++ < 80) { if (!shrink(deep)) break; apply(); }
      return !cardOverflow(card);
    }
    function reset() { f.icon = FIT_START.icon; f.ask = FIT_START.ask; f.choiceH = FIT_START.choiceH; f.choicePic = FIT_START.choicePic; f.cv = FIT_START.cv; f.choiceFs = FIT_START.choiceFs; guard = 0; apply(); }
    card.classList.remove('gd-n3row', 'gd-pic-stack');
    /* 3 answers + a picture: stack (picture on top, answers in a row) so both can be large in the tall card. */
    if (card.querySelector('.gd-pic') && card.querySelector('.gd-choices.n3')) {
      card.classList.add('gd-pic-stack', 'gd-n3row');
    }
    apply();
    if (!settle(false)) {
      if (card.querySelector('.gd-pic') && card.querySelector('.gd-choices') && !card.classList.contains('gd-pic-stack')) {
        card.classList.add('gd-pic-stack');
        if (card.querySelector('.gd-choices.n3')) card.classList.add('gd-n3row');
        reset();
        if (!settle(false)) settle(true);
      } else if (card.classList.contains('gd-pic-stack')) {
        /* Stack did not fit: try side-by-side, then deep shrink. */
        card.classList.remove('gd-pic-stack', 'gd-n3row');
        reset();
        if (!settle(false)) settle(true);
      } else settle(true);
    }
    /* After the card fits, grow the picture and answer tiles into leftover space so the box is filled evenly. */
    function bump(dim, step, max) {
      if (f[dim] >= max) return false;
      var prev = f[dim];
      f[dim] = Math.min(max, f[dim] + step);
      apply();
      if (cardOverflow(card)) { f[dim] = prev; apply(); return false; }
      return true;
    }
    function choiceWidth() {
      var el = card.querySelector('.gd-choice');
      if (!el) return 999;
      return el.getBoundingClientRect().width / (stageScale() || 1);
    }
    var stacked = card.classList.contains('gd-pic-stack') || card.classList.contains('gd-n3row');
    var grown = 0;
    while (grown++ < 80) {
      var a = bump('icon', 2, 72);
      /* Side-by-side tiles may be a little taller than they are wide; stacked tiles are already wide, so let them grow to fill. */
      var allowH = stacked || f.choiceH <= choiceWidth() + 36;
      var b = allowH && bump('choiceH', 4, 160);
      var c = bump('choicePic', 2, 64);
      var d = bump('choiceFs', 1, 40);
      var e = bump('cv', 1, 28);
      if (!a && !b && !c && !d && !e) break;
    }
    card.dataset.fit = f.icon + '/' + f.ask + '/' + f.choiceH + (guard >= 80 ? '!' : '') + (card.classList.contains('gd-pic-stack') || card.classList.contains('gd-n3row') ? ' row' : '');
    if ((pass || 0) < 1) requestAnimationFrame(function () { layoutCard(1); });
  }
  function renderCard(shot) {
    if (!hasPlant()) {
      var ask = G.heldPacket ? plantPrompt(K.nameOf(G.heldPacket)) : plantPrompt();
      return '<div class="gd-card pp-kit-card" id="gdCard"><p class="gd-ask" id="gdAsk">' + A.esc(ask) + '</p></div>';
    }
    if (G.band && G.band.toddler) {
      return '<div class="gd-card pp-kit-card" id="gdCard"><p class="gd-ask" id="gdAsk">Tap Water to help the plant grow.</p>' +
        '<p class="gd-nudge" id="gdNudge">' + A.esc(G.nudge || '') + '</p>' +
        '<button type="button" class="gd-water" id="gdWater">Water</button></div>';
    }
    var q = G.question;
    if (!q) {
      var ask2 = G.heldPacket ? plantPrompt(K.nameOf(G.heldPacket)) : plantPrompt();
      return '<div class="gd-card pp-kit-card" id="gdCard"><p class="gd-ask" id="gdAsk">' + A.esc(ask2) + '</p></div>';
    }
    var html = '<div class="gd-card pp-kit-card gd-card-q" id="gdCard"><p class="gd-ask" id="gdAsk">' + (q.html || A.esc(q.text)) + '</p>';
    if (q.pic) html += '<div class="gd-pic">' + q.pic + '</div>';
    if (G.nudge && !(K.revealsAnswer && K.revealsAnswer(q, G.nudge))) {
      html += '<p class="gd-nudge" id="gdNudge">' + A.esc(G.nudge) + '</p>';
    }
    var n = (q.choices || []).length;
    var picAns = (q.choices || []).some(function (c) { return !!(c.html); });
    html += '<div class="gd-choices n' + n + (picAns ? ' has-pic' : '') + '" id="gdChoices">';
    (q.choices || []).forEach(function (c, i) {
      html += '<button type="button" class="gd-choice" data-i="' + i + '">' + (c.html || A.esc(c.label)) + '</button>';
    });
    html += '</div></div>';
    return html;
  }


  function placeCard() {
    var card = $('#gdCard');
    if (!card) return;
    var box = (Art && Art.CARD_LANDSCAPE) || { x: 644, y: 90, w: 364, h: 476 };
    card.style.position = 'absolute';
    card.style.zIndex = '12';
    card.style.margin = '0';
    card.style.left = px(box.x);
    card.style.top = px(box.y);
    card.style.width = px(box.w);
    card.style.minHeight = '0';
    /* Question cards fill the raised dock so the fit loop uses the extra height for larger text.
       Prompt cards shrink-wrap (taller than before, top still at the dock). */
    if (G.question) {
      card.style.height = px(box.h);
      card.style.maxHeight = px(box.h);
    } else {
      card.style.height = 'auto';
      card.style.maxHeight = px(G.band && G.band.toddler && hasPlant() ? 280 : 240);
    }
    card.style.right = 'auto';
    card.style.bottom = 'auto';
    var g = layoutTall();
    if (g) {
      var cw = 860, top = 176; /* below the title sign */
      card.style.left = px((1024 - cw) / 2);
      card.style.top = px(top);
      card.style.width = px(cw);
      var avail = Math.floor(g.bedTop - 28 - top);
      if (G.question) {
        var ch = Math.max(300, Math.min(box.h + 40, avail));
        card.style.height = px(ch);
        card.style.maxHeight = px(ch);
      } else {
        card.style.maxHeight = px(Math.min(300, avail));
      }
    }
  }
  function layoutTray() {
    var tray = $('#gdSeeds');
    if (!tray) return;
    var T = (Art && Art.TRAY_LANDSCAPE) || { left: 136, top: 527, w: 495, h: 113 };
    tray.style.position = 'absolute';
    tray.style.zIndex = '13';
    tray.style.left = px(T.left);
    tray.style.width = px(T.w);
    tray.style.right = 'auto';
    tray.style.bottom = 'auto';
    tray.style.top = px(T.top);
    tray.style.height = px(T.h);
    var g = layoutTall();
    if (g) {
      var tw = 960, th = 220;
      tray.style.left = px((1024 - tw) / 2);
      tray.style.width = px(tw);
      tray.style.height = px(th);
      tray.style.top = px(g.H - th - 50);
    }
  }

  function bindWorld() {
    document.querySelectorAll('.gd-packet').forEach(function (el) {
      el.onclick = function () { if (!busy) onPacket(el.getAttribute('data-id')); };
    });
    document.querySelectorAll('.gd-spot').forEach(function (el) {
      el.onclick = function (e) {
        if (busy) return;
        var i = +el.getAttribute('data-i');
        /* Front and back hit boxes can overlap a few px on a small phone. Pick the slot whose center is nearest the tap. */
        if (e && e.detail && e.clientX != null) {
          var p = scenePoint(e), spots = Art.stageSpots(true), best = i, bestD = Infinity;
          document.querySelectorAll('.gd-spot').forEach(function (o) {
            var r = o.getBoundingClientRect();
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
            var k = +o.getAttribute('data-i'), s = spots[k];
            if (!s) return;
            var d = Math.hypot(p.x - s.x, p.y - s.y);
            if (d < bestD) { bestD = d; best = k; }
          });
          i = best;
        }
        onSpot(i);
      };
    });
  }

  var drag = null;
  var scrollLockBound = false;

  function plantPrompt(name) {
    if (name) return 'Drag or tap the seed onto a clear dirt spot to plant ' + name + '.';
    return 'Drag or tap a seed onto a clear dirt spot.';
  }
  function playRoot() {
    return document.querySelector('.stage-scale') || document.querySelector('[data-stage-root]') || $('#gdStage') || document.getElementById('garden');
  }
  function ghostHost() {
    /* stage-frame is unscaled; position:fixed inside the scaled stage would miss the finger. */
    return document.querySelector('.stage-frame') || document.body;
  }
  function bindScrollLock() {
    if (scrollLockBound) return;
    scrollLockBound = true;
    function block(e) {
      if (!drag) return;
      if (e.cancelable) e.preventDefault();
    }
    document.addEventListener('touchmove', block, { passive: false, capture: true });
    document.addEventListener('wheel', block, { passive: false, capture: true });
  }
  function setDragging(on) {
    bindScrollLock();
    document.documentElement.classList.toggle('gd-dragging', !!on);
    try { document.body.style.overflow = on ? 'hidden' : ''; } catch (err) {}
  }
  function scenePoint(e) {
    var scene = $('#gdScene') || document.getElementById('garden');
    var x = e.clientX, y = e.clientY;
    if (e.touches && e.touches[0]) { x = e.touches[0].clientX; y = e.touches[0].clientY; }
    if (!scene) return { x: x, y: y };
    var r = scene.getBoundingClientRect();
    var sx = r.width / 1024;
    var sy = r.height / 640;
    return { x: (x - r.left) / (sx || 1), y: (y - r.top) / (sy || 1) };
  }
  function dirtBox() {
    var d = Art.dirtPatch && Art.dirtPatch(isLand());
    var pad = 48;
    if (!d) return null;
    if (d.safe_drop_bbox_xyxy) {
      var b = d.safe_drop_bbox_xyxy;
      return { x0: b[0] - pad, y0: b[1] - pad, x1: b[2] + pad, y1: b[3] + pad };
    }
    if (d.bbox_xywh) {
      var w = d.bbox_xywh;
      return { x0: w[0] - pad, y0: w[1] - pad, x1: w[0] + w[2] + pad, y1: w[1] + w[3] + pad };
    }
    return null;
  }
  function inDirt(p) {
    var b = dirtBox();
    if (!b) return false;
    return p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
  }
  function plotTargets() {
    var spots = (Art.stageSpots ? Art.stageSpots(isLand()) : []);
    var slop = (A.Kit && A.Kit.tapSlop) ? A.Kit.tapSlop() : 28;
    var r = 80 + slop;
    return spots.map(function (s, i) {
      return { x: s.x, y: s.y, r: r, i: i, empty: !(G.state.plots[i] && G.state.plots[i].id) };
    });
  }
  function closestEmpty(p) {
    var list = plotTargets().filter(function (t) { return t.empty; });
    var best = null, bestD = Infinity, i, d;
    for (i = 0; i < list.length; i++) {
      d = Math.hypot(p.x - list[i].x, p.y - list[i].y);
      if (d < bestD) { best = list[i]; bestD = d; }
    }
    return best;
  }
  function hitPlot(p) {
    var all = plotTargets();
    var empty = all.filter(function (t) { return t.empty; });
    var filled = all.filter(function (t) { return !t.empty; });
    var emptyNear = (A.Kit && A.Kit.nearest) ? A.Kit.nearest(p.x, p.y, empty) : null;
    if (emptyNear) return emptyNear;
    if (inDirt(p)) return closestEmpty(p);
    var filledNear = (A.Kit && A.Kit.nearest) ? A.Kit.nearest(p.x, p.y, filled) : null;
    if (filledNear) return filledNear;
    return null;
  }
  function markHot(i) {
    document.querySelectorAll('.gd-spot').forEach(function (el) {
      var idx = +el.getAttribute('data-i');
      var empty = el.classList.contains('empty');
      el.classList.toggle('drop-ready', !!(drag && empty));
      el.classList.toggle('drop-hot', !!(drag && empty && idx === i));
    });
  }
  function makeGhost(el) {
    var img = el.querySelector('.pkt');
    var g = document.createElement('img');
    g.className = 'gd-drag-ghost';
    g.src = img ? (img.currentSrc || img.src) : '';
    g.alt = '';
    g.setAttribute('aria-hidden', 'true');
    g.draggable = false;
    var sz = img ? img.getBoundingClientRect() : { width: 74, height: 74 };
    g.style.width = Math.max(60, Math.round(sz.width)) + 'px';
    g.style.height = Math.max(60, Math.round(sz.height)) + 'px';
    (ghostHost()).appendChild(g);
    return g;
  }
  function moveGhost(g, x, y) {
    if (!g) return;
    g.style.left = Math.round(x) + 'px';
    g.style.top = Math.round(y) + 'px';
  }
  function clearDrag() {
    if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
    if (drag && drag.el) drag.el.classList.remove('dragging');
    drag = null;
    setDragging(false);
    document.querySelectorAll('.gd-spot').forEach(function (el) {
      el.classList.remove('drop-ready', 'drop-hot');
    });
  }
  function afterPlant(name, plotIndex) {
    G.heldPacket = null;
    K.saveState(P, G.state);
    say('You planted ' + name + '!', 'chatter');
    renderPlay('plant');
    var wrap = document.querySelector('.gd-spot[data-i="' + plotIndex + '"]');
    if (A.Kit && A.Kit.celebrate) {
      var host = playRoot();
      var opt = { root: host, sfx: 'ok' };
      if (wrap && wrap.getBoundingClientRect) {
        var r = wrap.getBoundingClientRect();
        var hb = host && host.getBoundingClientRect ? host.getBoundingClientRect() : { left: 0, top: 0 };
        opt.x = r.left - hb.left + r.width / 2;
        opt.y = r.top - hb.top + r.height / 2;
        opt.around = wrap;
      }
      A.Kit.celebrate(opt);
    } else if (A.Audio && A.Audio.sfx) A.Audio.sfx('ok');
    busy = true;
    setTimeout(function () {
      busy = false;
      if (G.pendingGrowth) {
        G.pendingGrowth = false;
        afterCorrect(K.applyCorrect(P, G));
        return;
      }
      if (!G.question && !(G.band && G.band.toddler)) nextQuestion();
      else renderPlay('');
    }, cheerMs || 0);
  }
  function finishDrop(e) {
    if (busy) { clearDrag(); return; }
    var p = scenePoint(e);
    var hit = hitPlot(p);
    if (hit && G.heldPacket) {
      var pl = G.state.plots[hit.i];
      if (pl && pl.id) {
        say('That patch already has a plant. Try an empty one.', 'chatter');
        clearDrag();
        return;
      }
      if (K.plantAt(G.state, hit.i, G.heldPacket)) {
        var name = K.nameOf(G.heldPacket);
        clearDrag();
        afterPlant(name, hit.i);
        return;
      }
    }
    clearDrag();
  }
  function bindSeedDrag() {
    if (!A.Kit || !A.Kit.onDrag) return;
    document.querySelectorAll('.gd-seedbtn').forEach(function (el) {
      if (el.getAttribute('data-pp-kit-drag') === '1' || el.disabled) return;
      var id = el.getAttribute('data-id');
      el.setAttribute('data-pp-kit-drag', '1');
      try { el.style.touchAction = 'none'; } catch (err) {}
      A.Kit.onDrag(el, {
        slop: 8,
        onStart: function (e) {
          if (busy || el.disabled) return;
          if (e && e.preventDefault) e.preventDefault();
          onPacket(id, 'silent');
          setDragging(true);
          drag = { id: id, el: el, ghost: null };
          markHot(-1);
        },
        onMove: function (e, pt) {
          if (!drag || drag.id !== id) return;
          if (e && e.preventDefault) e.preventDefault();
          if (!drag.ghost) {
            drag.ghost = makeGhost(el);
            el.classList.add('dragging');
          }
          moveGhost(drag.ghost, pt.x, pt.y);
          var hit = hitPlot(scenePoint(e));
          var hot = (hit && !(G.state.plots[hit.i] && G.state.plots[hit.i].id)) ? hit.i : -1;
          markHot(hot);
        },
        onEnd: function (e) { finishDrop(e); },
        onCancel: function () { clearDrag(); },
        onTap: function () {
          clearDrag();
          if (!busy && !el.disabled) onPacket(id);
        }
      });
    });
  }
  function bindCard() {
    if ($('#gdWater')) $('#gdWater').onclick = function () { if (!busy) onToddlerTap(); };
    if ($('#gdSeeds')) {
      if (A.Kit && A.Kit.onDrag) bindSeedDrag();
      else {
        $('#gdSeeds').addEventListener('click', function (e) {
          var b = e.target.closest('.gd-seedbtn'); if (!b || busy || b.disabled) return;
          onPacket(b.getAttribute('data-id'));
        });
      }
    }
    if ($('#gdChoices')) {
      $('#gdChoices').addEventListener('click', function (e) {
        var b = e.target.closest('.gd-choice'); if (!b || busy) return;
        onPick(+b.dataset.i, b);
      });
    }
  }

  function renderPlay(job) {
    document.body.className = 'gd-on-play gd-land';
    var shot = K.snapshot(G);
    var showTray = !hasPlant() || !G.question;
    if (G.band && G.band.toddler && hasPlant()) showTray = false;
    if (G.question) showTray = false;
    $('#gdStage').innerHTML =
      '<div class="gd-play">' +
        '<div class="gd-scene" id="gdScene">' + renderScene(shot, job || '') + '</div>' +
        renderCard(shot) +
        (showTray ? seedTrayHtml() : '') +
      '</div>';
    bindWorld();
    bindCard();
    layoutWorld();
    layoutCard();
    layoutTray();
  }

  function renderPop(res) {
    document.body.className = 'gd-on-pop' + (isLand() ? ' gd-land' : ' gd-port');
    var name = res.name || K.nameOf(res.friend);
    var more = K.unlockedCount(G.state) < K.ids().length;
    $('#gdStage').innerHTML =
      '<div class="gd-msg" id="gdPop">' +
        '<img class="gd-bg gd-title-bg" src="' + Art.bgSrc(isLand()) + '" alt="">' +
        '<div class="gd-msg-ui">' +
          '<img src="' + Art.stageSrc(res.friend, 'wave') + '" alt="">' +
          '<h2>' + A.esc(name) + ' popped out!</h2>' +
          '<p>' + A.esc(name) + ' joined your friends.</p>' +
          '<div class="gd-actions">' +
            (more ? '<button type="button" class="gd-action" id="gdNext">Grow another</button>' : '') +
            '<button type="button" class="gd-action" id="gdPopHome">Home</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    if ($('#gdNext')) $('#gdNext').onclick = function () { continueAfterPop(); };
    $('#gdPopHome').onclick = home;
    say(name + ' popped out to join you!', 'chatter');
    if (A.Audio && A.Audio.sfx) A.Audio.sfx('win');
  }

  function continueAfterPop() {
    K.finishPop(G);
    K.saveState(P, G.state);
    G.sessionRight = 0;
    popFrame = '';
    if (K.unlockedCount(G.state) >= K.ids().length) { G.phase = 'done'; G.doneAll = true; render(); return; }
    G.phase = 'play';
    startPlay(true);
  }

  function renderRest() {
    document.body.className = 'gd-on-rest' + (isLand() ? ' gd-land' : ' gd-port');
    $('#gdStage').innerHTML =
      '<div class="gd-msg" id="gdRest">' +
        '<img class="gd-bg gd-title-bg" src="' + Art.bgSrc(isLand()) + '" alt="">' +
        '<div class="gd-msg-ui">' +
          '<h2>The plants are growing!</h2>' +
          '<p>They will still be here when you come back.</p>' +
          '<div class="gd-actions">' +
            '<button type="button" class="gd-action" id="gdKeep">Keep growing</button>' +
            '<button type="button" class="gd-action" id="gdRestHome">Home</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    $('#gdKeep').onclick = function () { G.sessionRight = 0; G.phase = 'play'; startPlay(true); };
    $('#gdRestHome').onclick = home;
    say('The plants are growing! They will still be here when you come back.', 'chatter');
  }

  function renderDone() {
    document.body.className = 'gd-on-done' + (isLand() ? ' gd-land' : ' gd-port');
    $('#gdStage').innerHTML =
      '<div class="gd-msg"><img class="gd-bg gd-title-bg" src="' + Art.bgSrc(isLand()) + '" alt="">' +
      '<div class="gd-msg-ui"><h2>The garden is full!</h2><p>Every garden friend has grown and joined you.</p>' +
      '<div class="gd-actions"><button type="button" class="gd-action" id="gdDoneHome">Home</button></div></div></div>';
    $('#gdDoneHome').onclick = home;
    say('The garden is full of friends!', 'chatter');
  }

  function render(job) {
    if (G.phase === 'title') return bootIntoPlay();
    if (G.phase === 'pop') return renderPop({ friend: G.justUnlocked, name: K.nameOf(G.justUnlocked) });
    if (G.phase === 'rest') return renderRest();
    if (G.phase === 'done' || G.doneAll) return renderDone();
    renderPlay(job);
  }

  function nextQuestion(opts) {
    G.nudge = '';
    if (!hasPlant()) {
      G.question = null;
      renderPlay('');
      if (!(opts && opts.deferSay)) say(promptSpeech(), 'prompt');
      return;
    }
    G.recent = G.recent || [];
    G.question = (G.band && G.band.toddler) ? null : K.makeQuestion(P, { band: G.band, recent: G.recent });
    renderPlay('');
    if (!(opts && opts.deferSay)) say(promptSpeech(), 'prompt');
  }

  function armFirstSay() {
    if (greeted) return;
    function onFirst() {
      document.removeEventListener('pointerdown', onFirst, true);
      document.removeEventListener('keydown', onFirst, true);
      setTimeout(function () {
        if (!greeted && (G.phase === 'play' || G.phase === 'done')) say(promptSpeech(), 'prompt');
      }, 0);
    }
    document.addEventListener('pointerdown', onFirst, true);
    document.addEventListener('keydown', onFirst, true);
  }

  /* Skip the old intro card. Open on the play (or done) screen.
     If audio is not unlocked yet (iPad Safari needs a tap), hold the first
     prompt until that first gesture so read-aloud still works. */
  function bootIntoPlay() {
    if (K.unlockedCount(G.state) >= K.ids().length && !K.selectedPlot(G.state)) {
      G.phase = 'done';
      G.doneAll = true;
      render();
      armFirstSay();
      return;
    }
    G.phase = 'play';
    G.justUnlocked = null;
    popFrame = '';
    var unlocked = A.Audio && A.Audio.isUnlocked && A.Audio.isUnlocked();
    nextQuestion({ deferSay: !unlocked });
    armFirstSay();
  }

  function startPlay(resume) {
    if (K.unlockedCount(G.state) >= K.ids().length && !K.selectedPlot(G.state)) { G.phase = 'done'; G.doneAll = true; render(); return; }
    G.phase = 'play';
    if (!resume) { G.justUnlocked = null; popFrame = ''; }
    if (A.Audio && A.Audio.sfx) A.Audio.sfx('ok');
    nextQuestion();
  }

  function afterCorrect(res) {
    markStar();
    if (A.Audio && A.Audio.sfx) A.Audio.sfx('ok');
    G.phase = res.unlocked ? 'pop' : (res.sessionDone ? 'rest' : 'play');
    var line = K.jobLine(res.job, res.name);
    say(line, 'chatter');
    if (res.unlocked) {
      popFrame = 'hop';
      renderPlay('hop');
      setTimeout(function () {
        popFrame = 'wave';
        renderPlay('wave');
        setTimeout(function () { busy = false; popFrame = 'wave'; renderPop(res); }, hopMs);
      }, hopMs);
      return;
    }
    renderPlay(res.job);
    setTimeout(function () {
      busy = false;
      if (res.sessionDone) renderRest();
      else nextQuestion();
    }, cheerMs);
  }

  function onPacket(id) {
    if (G.phase !== 'play' && G.phase !== 'title') return;
    if (!K.packetOpen(G.state, id)) {
      if (K.growingOn(G.state, id) >= 0) {
        K.selectPlot(G.state, K.growingOn(G.state, id));
        G.heldPacket = null;
        say(K.nameOf(id) + ' is already growing. Tap the plant you want to water.', 'chatter');
        renderPlay('');
        return;
      }
      if (G.state.plants[id] && G.state.plants[id].unlocked) {
        say(K.nameOf(id) + ' already joined you.', 'chatter');
        return;
      }
      say('Grow Pip first, then more seeds will open.', 'chatter');
      return;
    }
    G.heldPacket = id;
    G.nudge = plantPrompt(K.nameOf(id));
    say(G.nudge, 'chatter');
    if (arguments[1] === 'silent') {
      document.querySelectorAll('.gd-seedbtn').forEach(function (b) {
        b.classList.toggle('held', b.getAttribute('data-id') === id);
      });
      var askEl = $('#gdAsk'); if (askEl) askEl.textContent = G.nudge;
      var n = $('#gdNudge'); if (n) n.textContent = '';
      layoutCard();
      return;
    }
    renderPlay('');
    var n2 = $('#gdNudge'); if (n2) n2.textContent = G.nudge;
  }

  function onSpot(i) {
    if (G.phase !== 'play') return;
    var pl = G.state.plots[i];
    if (G.heldPacket) {
      if (pl && pl.id) {
        say('That patch already has a plant. Try an empty one.', 'chatter');
        return;
      }
      if (K.plantAt(G.state, i, G.heldPacket)) {
        var name = K.nameOf(G.heldPacket);
        afterPlant(name, i);
        return;
      }
    }
    if (pl && pl.id) {
      K.selectPlot(G.state, i);
      G.heldPacket = null;
      say('You will water ' + K.nameOf(pl.id) + ' next.', 'chatter');
      renderPlay('');
    }
  }

  function onPick(i, el) {
    var q = G.question; if (!q || G.phase !== 'play') return;
    busy = true;
    if (i === q.answer) {
      if (el) el.classList.add('right');
      if (q.skill && A.Curriculum && A.Curriculum.recordAnswer && !P.guest) {
        A.Curriculum.recordAnswer(P, q.skill, true, { retry: q.misses > 0 });
      }
      if (!q.misses && K.noteAnswer) K.noteAnswer(P, q, true);   // progress-1213: first try right (shared step rule)
      var res = K.applyCorrect(P, G);
      if (res.needPlant) {
        G.pendingGrowth = true;
        say(G.nudge || plantPrompt(), 'chatter');
        var n = $('#gdNudge'); if (n) n.textContent = G.nudge || '';
        busy = false;
        return;
      }
      afterCorrect(res);
    } else {
      q.misses = (q.misses || 0) + 1;
      if (q.skill && A.Curriculum && A.Curriculum.recordAnswer && !P.guest && q.misses === 1) {
        A.Curriculum.recordAnswer(P, q.skill, false, {});
      }
      if (q.misses === 1 && K.noteAnswer) K.noteAnswer(P, q, false);   // progress-1213: first try missed
      G.nudge = K.hintFor(q);
      if (K.revealsAnswer && K.revealsAnswer(q, G.nudge)) G.nudge = '';
      if (el) { el.classList.add('wrong'); setTimeout(function () { el.classList.remove('wrong'); }, 400); }
      if (A.Audio && A.Audio.sfx) A.Audio.sfx('locked');
      say(G.nudge, 'chatter');
      var nd = $('#gdNudge'); if (nd) nd.textContent = G.nudge;
      busy = false;
    }
  }

  function onToddlerTap() {
    if (!hasPlant()) {
      G.nudge = plantPrompt();
      say(G.nudge, 'chatter');
      var n = $('#gdNudge'); if (n) n.textContent = G.nudge;
      return;
    }
    busy = true;
    var res = K.applyCorrect(P, G);
    afterCorrect(res);
  }

  function plantHook(id, plot) {
    var ok = K.plantAt(G.state, plot, id);
    if (ok) {
      G.heldPacket = null;
      K.saveState(P, G.state);
      if (G.phase === 'title') G.phase = 'play';
      if (G.phase === 'play') {
        if (!G.question && !(G.band && G.band.toddler)) nextQuestion();
        else renderPlay('');
      }
    }
    return ok;
  }

  function home() {
    A.Voice.stop();
    if (G.phase === 'pop') K.finishPop(G);
    K.saveState(P, G.state);
    if (!window.__noNav) location.href = A.ROOT + 'index.html?from=game#games';
  }

  $('#gdHome').onclick = home;
  if (A.HowTo) A.HowTo.button('garden', '#gdHome');
  $('#gdSpeak').onclick = function () { say(promptSpeech(), 'tap'); };

  if (A.Music && A.Music.play) A.Music.play('cozy');

  window.addEventListener('resize', function () {
    if ($('#gdScene')) layoutWorld();
    if ($('#gdCard')) layoutCard();
    if ($('#gdSeeds')) layoutTray();
  });

  window.__garden = {
    G: G,
    snapshot: function () { return K.snapshot(G); },
    lastSay: function () { return lastSay; },
    startPlay: startPlay,
    nextQuestion: nextQuestion,
    plant: plantHook,
    selectPlot: function (i) { var ok = K.selectPlot(G.state, i); if (ok && G.phase === 'play') renderPlay(''); return ok; },
    answer: function (ok) {
      if (G.band && G.band.toddler) { onToddlerTap(); return; }
      if (!hasPlant()) return;
      if (!G.question) nextQuestion();
      if (!G.question) return;
      var i = ok ? G.question.answer : (G.question.answer + 1) % G.question.choices.length;
      var el = document.querySelector('.gd-choice[data-i="' + i + '"]');
      onPick(i, el);
    },
    tapWater: onToddlerTap,
    render: render,
    layout: function () { layoutWorld(); layoutCard(); layoutTray(); },
    setCheerMs: function (ms) { cheerMs = ms; hopMs = ms; },
    nameOf: K.nameOf,
    dragActive: function () { return !!drag; },
    dragState: function () {
      return drag ? { id: drag.id, hasGhost: !!drag.ghost } : null;
    }
  };

  (A.HowTo && A.HowTo.first ? A.HowTo.first('garden') : Promise.resolve()).then(bootIntoPlay);
})(window.Arcade);

/* KG-94: on phones Grow-a-Pal Garden plays sideways only (the shared turn screen covers an upright phone).
   Tablets (short screen side >= 600 px) and desktop keep both orientations. */
(function () {
  var A = window.Arcade;
  if (A && A.Orient && A.Orient.want) {
    var phone = Math.min(screen.width || 9999, screen.height || 9999) < 600;
    A.Orient.want(phone ? 'sideways' : 'any');
  }
})();
