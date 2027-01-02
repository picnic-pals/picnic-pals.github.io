/* Snack Racers v1 — garage, race, questions, podium. Cars drive themselves. */
(function (A) {
  'use strict';
  A.UI.boot();
  if (A.Music) A.Music.play('racers');
  var P = A.Store.active();
  if (!P) { location.replace(A.ROOT + 'index.html#players'); return; }
  var K = A.Racers, $ = A.$, I = A.Icons;
  var family = A.Store.family ? A.Store.family() : ((A.Store.data.family = A.Store.data.family || { coins: 0, racers: {} }));
  K.garageOf(family);
  var stats = K.raceStats(P);   /* repairs a missing or odd racers save in place; never drops races, wins, best times or tier */
  var G = null, screen = 'menu', busy = false, askedAt = 0;
  var P2 = null, twoBusy = [false, false], askedAtTwo = [0, 0];
  var garageTab = 'body';
  /* KG-95: while the turn-sideways screen covers an upright phone, the race is frozen.
     Gameplay timers (cutaway end, next question, podium) keep their remaining time and finish only after the phone turns back. */
  var rotHeld = false, rotTimers = [];
  function later(fn, ms) {
    var rec = { fn: fn, left: Math.max(0, ms || 0), start: 0, id: 0, done: false, armed: false };
    rec.arm = function () {
      if (rec.done || rec.armed) return;
      rec.armed = true; rec.start = Date.now();
      var tick2 = function () {
        rec.done = true; rec.armed = false;
        var k = rotTimers.indexOf(rec); if (k >= 0) rotTimers.splice(k, 1);
        fn();
      };
      var tick = tick2;
      /* keep the callback's name so tests that watch named timers still see it */
      if (fn && fn.name === 'v4EndCut') tick = function v4EndCut() { tick2(); };
      rec.id = setTimeout(tick, rec.left);
    };
    rec.cancel = function () { rec.done = true; if (rec.armed) clearTimeout(rec.id); rec.armed = false; var k = rotTimers.indexOf(rec); if (k >= 0) rotTimers.splice(k, 1); };
    rec.pause = function () { if (rec.done || !rec.armed) return; clearTimeout(rec.id); rec.armed = false; rec.left = Math.max(0, rec.left - (Date.now() - rec.start)); };
    rec.resume = function () { rec.arm(); };
    rotTimers.push(rec);
    if (!rotHeld) rec.arm();
    return rec;
  }
  function rotBlocked() { return rotHeld || !!(A.Orient && A.Orient.blocked && A.Orient.blocked()); }
  A.on('orient:unblock', function (d) { var ms = d && d.ms || 0; if (!ms) return; if (askedAt) askedAt += ms; askedAtTwo = askedAtTwo.map(function (t) { return t ? t + ms : t; }); });   // orient1202: time on the turn-me screen is not answer time
  var params = new URLSearchParams(location.search || '');

  function icon(key, size, cls) {
    return I ? I.html(key, { size: size || 48, decorative: true, cls: 'pp-pic' + (cls ? ' ' + cls : '') }) : '';
  }
  function fname(id) {
    var c = (A.FoodData && A.FoodData.cast || []).filter(function (f) { return f.id === id; })[0];
    return (c && c.name) || (A.Blobs && A.Blobs.byId && A.Blobs.byId[id] && A.Blobs.byId[id].name) || 'Friend';
  }
  function friendImg(id, ex) {
    if (A.Blobs && A.Blobs.art) return A.Blobs.art(id, ex || 'front', 256);
    return A.ROOT + 'assets/picnic/friends/strawberry/' + (ex || 'front') + '_256.webp';
  }
  function say(text, kind) {
    if (!text) return;
    A.Voice.say([{ text: text }], { kind: kind || 'tap', bubble: false });
  }
  function persist() { K.garageOf(family); A.Store.save(); }
  function coinsEl() {
    var el = $('#srCoins');
    if (!el) return;
    el.innerHTML = icon('🪙', 22, 'coin') + '<b>' + (family.coins || 0) + '</b>';
  }

  function oppCarSpec() {
    var blank = { paint: 'natural', sticker: 'none', trail: 'none' };
    var track = (G && G.track) || 'picnic';
    var mode = (G && G.mode) || 'friend';
    if (mode === 'boss') return Object.assign({ body: 'hotdog_v2', wheels: 'waffle_v2', spoiler: 'lettuce_v2' }, blank);
    if (track === 'candy') return Object.assign({ body: 'cupcake_v1', wheels: 'waffle_v2', spoiler: 'candycane_v1' }, blank);
    if (track === 'pizza') return Object.assign({ body: 'hotdog_v2', wheels: 'pizza_v2', spoiler: 'lettuce_v2' }, blank);
    return Object.assign({ body: 'watermelon_v1', wheels: 'cucumber_v1', spoiler: 'candycane_v1' }, blank);
  }
  function carHtml(car, driver, cls, motion) {
    car = car || K.garageOf(family).car;
    var bodyId = K.migrateId('body', car.body) || 'banana_v1';
    var wheelId = K.migrateId('wheels', car.wheels) || 'donut_v1';
    var spoilerId = K.migrateId('spoiler', car.spoiler) || 'pretzel_v1';
    var mount = K.spoilerMount(bodyId);
    var foot = K.spoilerFoot(spoilerId);
    var seat = K.seatOf(bodyId);
    var trail = car.trail && car.trail !== 'none' ? ' trail-' + car.trail : '';
    var move = motion ? (' ' + motion) : '';
    var sticker = car.sticker && car.sticker !== 'none' ? K.findPart('sticker', car.sticker) : null;
    var pose = (motion === 'boosting') ? 'happy' : 'front';
    return '<div class="sr-kart sr-car ' + (cls || '') + trail + move + '" style="--mx:' + mount[0] + ';--my:' + mount[1] + ';--fx:' + foot[0] + ';--fy:' + foot[1] + ';--sx:' + seat[0] + ';--sy:' + seat[1] + '">' +
      '<div class="sr-k-wheel back"><img src="' + K.partSrc('wheels', wheelId, A.ROOT) + '" alt="" draggable="false"></div>' +
      '<div class="sr-k-wheel front"><img src="' + K.partSrc('wheels', wheelId, A.ROOT) + '" alt="" draggable="false"></div>' +
      '<img class="sr-k-body" src="' + K.partSrc('body', bodyId, A.ROOT) + '" alt="" draggable="false">' +
      (driver ? '<div class="sr-k-driver"><img src="' + friendImg(driver, pose) + '" alt="" draggable="false"></div>' : '') +
      '<img class="sr-k-front" src="' + K.partSrc('body_front', bodyId, A.ROOT) + '" alt="" draggable="false">' +
      (sticker && sticker.icon ? '<div class="sr-k-sticker">' + icon(sticker.icon, 32, 'sticker') + '</div>' : '') +
      '<img class="sr-k-spoiler" src="' + K.partSrc('spoiler', spoilerId, A.ROOT) + '" alt="" draggable="false">' +
    '</div>';
  }
  function partThumb(kind, id) {
    if (kind === 'body' || kind === 'wheels' || kind === 'spoiler') {
      return '<img class="sr-thumb sr-thumb-' + kind + '" src="' + K.partSrc(kind, id, A.ROOT) + '" alt="">';
    }
    return '';
  }

  function headerIcons() {
    var s = $('#srSpeak');
    if (s && !s.querySelector('.pp-icon')) s.innerHTML = icon('🔊', 32, 'speak');
    coinsEl();
  }

  /* racersD1205: menu D (big car, one Race button) and the separate track picker. */
  var MENU_ART = 'art/racers/menu/';
  function menuArt(name, px) { return (A.ROOT || '') + MENU_ART + name + '_' + (px || 256) + '.png'; }
  function menuImg(name, cls, alt) {
    return '<img class="' + cls + '" src="' + menuArt(name, 256) + '" srcset="' + menuArt(name, 256) + ' 1x, ' + menuArt(name, 512) + ' 2x" alt="' + (alt || '') + '" draggable="false">';
  }
  function twoFaces() {
    var mine = (P && P.blob) || 'strawberry';
    var other = mine === 'blueberry' ? 'apple' : 'blueberry';
    return '<span class="sr-two-faces" aria-hidden="true">' +
      '<span class="sr-face a"><img src="' + friendImg(mine, 'front') + '" alt="" draggable="false"></span>' +
      '<span class="sr-face b"><img src="' + friendImg(other, 'front') + '" alt="" draggable="false"></span></span>';
  }
  function bossTurn() { return K.nextMode(P) === 'boss'; }

  function renderMenu() {
    screen = 'menu';
    document.body.className = 'sr-on-home';
    pending = null;
    var g = K.garageOf(family);
    var boss = bossTurn();
    var n = K.raceIndex(P);
    var bossId = boss ? K.bossPal(P) : null;
    var pill = boss
      ? '<span class="sr-boss-pill boss" id="srBossPill">' + menuImg('boss_crown', 'sr-crown', '') + '<b>Boss</b></span>'
      : '<span class="sr-boss-pill" id="srBossPill">' + menuImg('boss_crown', 'sr-crown', '') + '<b>' + (n + 1) + '/' + K.BOSS_EVERY + '</b></span>';
    var lead = boss
      ? '<span class="sr-race-face" aria-hidden="true"><img src="' + friendImg(bossId, 'front') + '" alt="" draggable="false"></span>'
      : icon('ui.flag', 100, 'sr-race-flag');
    $('#srContent').innerHTML =
      '<div class="sr-home' + (boss ? ' boss-turn' : '') + '">' +
        '<button type="button" class="sr-h-car" id="srCar" aria-label="Build your racer">' + carHtml(g.car, P.blob) + '<span class="sr-h-shadow" aria-hidden="true"></span></button>' +
        '<div class="sr-h-side">' +
          '<button type="button" class="sr-h-race" id="srRace" aria-label="' + (boss ? 'Race. Boss race!' : 'Race') + '">' + pill + lead + '<span class="sr-race-label">Race</span></button>' +
          '<div class="sr-h-icons">' +
            '<div class="sr-h-ic"><button type="button" class="sr-h-round" id="srTwo" aria-label="Two players">' + twoFaces() + '</button><span class="sr-h-cap">Two players</span></div>' +
            '<div class="sr-h-ic"><button type="button" class="sr-h-round" id="srGarage" aria-label="Build your racer">' + menuImg('icon_build', 'sr-build-ico', '') + '</button><span class="sr-h-cap">Build your racer</span></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    $('#srRace').onclick = function () { renderTrackPicker('race'); };
    $('#srTwo').onclick = renderTwoPicker;
    $('#srGarage').onclick = renderGarage;
    $('#srCar').onclick = renderGarage;
    coinsEl();
    if (boss) say('Boss race!', 'tap');
  }

  /* Track picker: three big cards. Tapping an open track starts the race; a locked one is bought with family coins. */
  var pending = null;
  function trackLabel(t, open, secs) {
    return t.name + (open ? (secs ? '. Best time ' + secs + ' seconds' : '') : '. Locked, ' + t.cost + ' coins');
  }
  function renderTrackPicker(kind) {
    if (kind === 'two' && !P2) { renderTwoPicker(); return; }
    screen = 'tracks';
    document.body.className = 'sr-on-picker';
    pending = kind === 'two' ? 'two' : 'race';
    var g = K.garageOf(family);
    var boss = pending === 'race' && bossTurn();
    var cards = Object.keys(K.TRACKS).map(function (id) {
      var t = K.TRACKS[id], open = !!g.tracks[id], secs = open ? K.bestSeconds(P, id) : null;
      var extra = open
        ? (secs ? '<span class="sr-t-best" aria-hidden="true">' + icon('ui.timer', 32, 'sr-t-ico') + '<b>' + secs + '</b></span>' : '')
        : '<span class="sr-t-lock" aria-hidden="true">' + icon('ui.lock', 32, 'sr-t-ico') + '</span>' +
          '<span class="sr-t-cost" aria-hidden="true">' + icon('ui.coin', 32, 'sr-t-ico') + '<b>' + t.cost + '</b></span>';
      return '<button type="button" class="sr-t-card' + (open ? '' : ' lock') + '" data-track="' + id + '" aria-label="' + A.esc(trackLabel(t, open, secs)) + '">' +
        '<span class="sr-t-pic">' + menuImg('trackcard_' + id, 'sr-t-img', '') + extra + '</span>' +
        '<span class="sr-t-name">' + A.esc(t.name) + '</span>' +
      '</button>';
    }).join('');
    $('#srContent').innerHTML =
      '<div class="sr-picker-tracks' + (pending === 'two' ? ' two' : '') + '">' +
        '<h2 class="sr-vh">Pick a track</h2>' +
        '<div class="sr-t-row">' + cards + '</div>' +
        '<button type="button" class="sr-t-back" id="srTrackBack" aria-label="Back"><span class="sr-chev" aria-hidden="true"></span></button>' +
      '</div>';
    A.$$('.sr-t-card').forEach(function (el) {
      el.onclick = function () { pickTrack(el.getAttribute('data-track'), el); };
    });
    $('#srTrackBack').onclick = function () { if (pending === 'two') renderTwoPicker(); else renderMenu(); };
    coinsEl();
    say((boss ? 'Boss race! ' : '') + 'Pick a track.', 'tap');
  }
  function pickTrack(id, el) {
    var g = K.garageOf(family), t = K.TRACKS[id];
    if (!t) return;
    if (g.tracks[id]) {
      family.racers._track = id; persist();
      if (pending === 'two') beginTwoRace(P2); else beginRace('race');
      return;
    }
    var r = K.buy(family, 'track', id);
    if (r.ok) { persist(); coinsEl(); say(t.name + ' is unlocked!', 'chatter'); renderTrackPicker(pending); }
    else {
      say('You need more coins for that track.', 'chatter');
      var chip = el && el.querySelector('.sr-t-cost');
      if (chip) { chip.classList.remove('shake'); void chip.offsetWidth; chip.classList.add('shake'); }
    }
  }

  function renderGarage() {
    screen = 'garage';
    document.body.className = 'sr-on-garage';
    var g = K.garageOf(family);
    var tabs = [
      { id: 'body', label: 'Body', kinds: ['body'] },
      { id: 'wheels', label: 'Wheels', kinds: ['wheels'] },
      { id: 'spoiler', label: 'Spoiler', kinds: ['spoiler'] },
      { id: 'paint', label: 'Paint', kinds: ['paint'] },
      { id: 'more', label: 'More', kinds: ['sticker', 'horn', 'trail'], upgrades: true }
    ];
    var titles = { body: 'Body', wheels: 'Wheels', spoiler: 'Spoiler', paint: 'Paint', sticker: 'Stickers', horn: 'Horns', trail: 'Trails' };
    function section(kind, title) {
      var h = '<div class="sr-sec" data-sec="' + kind + '"><h2>' + title + '</h2><div class="sr-row">';
      (K.PARTS[kind] || []).forEach(function (item) {
        var have = K.owned(g, kind, item.id);
        var on = g.car[kind] === item.id;
        var thumb = partThumb(kind, item.id) || (item.icon ? icon(item.icon, 64, 'part') : '<span class="sr-swatch paint-' + item.id + '"></span>');
        h += '<button class="sr-part' + (on ? ' on' : '') + (have ? '' : ' lock') + '" data-kind="' + kind + '" data-id="' + item.id + '">' +
          thumb +
          '<span>' + A.esc(item.name) + '</span>' +
          (have ? (on ? '<span>On</span>' : '') : '<span class="sr-cost">' + item.cost + ' coins</span>') +
        '</button>';
      });
      return h + '</div></div>';
    }
    var up = '<div class="sr-sec" data-sec="upgrade"><h2>Little upgrades</h2><div class="sr-row">';
    [['speed', 'Speed', g.car.speedLv], ['handling', 'Handling', g.car.handleLv]].forEach(function (u) {
      up += '<button class="sr-part' + (u[2] >= 3 ? ' on' : '') + '" data-kind="upgrade" data-id="' + u[0] + '">' +
        '<span>' + u[1] + '</span><span>' + u[2] + ' / 3</span>' +
        (u[2] >= 3 ? '<span>Max</span>' : '<span class="sr-cost">' + K.upgradeCost(u[2]) + ' coins</span>') + '</button>';
    });
    up += '</div></div>';
    var tab = tabs.filter(function (t) { return t.id === garageTab; })[0] || tabs[0];
    garageTab = tab.id;
    var shop = '';
    tab.kinds.forEach(function (kind) { shop += section(kind, titles[kind] || kind); });
    if (tab.upgrades) shop += up;
    var tabBtns = tabs.map(function (t) {
      return '<button type="button" class="sr-g-tab' + (t.id === tab.id ? ' on' : '') + '" data-tab="' + t.id + '">' + t.label + '</button>';
    }).join('');
    $('#srContent').innerHTML =
      '<div class="sr-garage">' +
        '<div class="sr-panel sr-preview">' + carHtml(g.car, P.blob) + '</div>' +
        '<div class="sr-panel sr-g-lead"><p class="sr-lead">Build your racer</p>' +
          '<p class="sr-sub">Everyone shares these coins and parts. Upgrades only help a little.</p></div>' +
        '<div class="sr-g-tabs" role="tablist">' + tabBtns + '</div>' +
        '<div class="sr-shop-wrap"><div class="sr-shop" id="srShop">' + shop + '</div></div>' +
        '<button class="sr-action" id="srBack">Back</button>' +
      '</div>';
    A.$$('.sr-g-tab').forEach(function (el) {
      el.onclick = function () {
        garageTab = el.getAttribute('data-tab') || 'body';
        renderGarage();
      };
    });
    A.$$('.sr-part').forEach(function (el) {
      el.onclick = function () {
        var kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id');
        if (kind === 'upgrade' || !K.owned(K.garageOf(family), kind, id)) {
          var r = K.buy(family, kind, id);
          if (!r.ok) {
            say(r.why === 'coins' ? 'You need more coins.' : (r.why === 'max' ? 'That is as far as it goes.' : 'You already have that.'), 'chatter');
            return;
          }
          persist(); coinsEl();
          say('Nice!', 'chatter');
          A.Audio.sfx('pop');
          renderGarage();
          return;
        }
        K.equip(family, kind, id);
        persist();
        renderGarage();
      };
    });
    $('#srBack').onclick = renderMenu;
    coinsEl();
    bindShopScroll();
  }

  /* iOS/Safari often cannot natively scroll overflow inside a CSS-transformed
     stage, so the parts grid is scrolled here by wheel, pointer drag, and touch. */
  function bindShopScroll() {
    var shop = document.getElementById('srShop');
    var wrap = shop && shop.parentElement;
    if (!shop || !wrap || !wrap.classList.contains('sr-shop-wrap')) return;
    function scale() {
      var v = parseFloat(document.documentElement.style.getPropertyValue('--stage-scale') || '1');
      return (v && isFinite(v) && v > 0) ? v : 1;
    }
    function syncHint() {
      var more = shop.scrollHeight - shop.clientHeight - shop.scrollTop > 4;
      wrap.classList.toggle('sr-shop-more', more);
    }
    shop.addEventListener('scroll', syncHint, { passive: true });
    syncHint();
    requestAnimationFrame(syncHint);
    setTimeout(syncHint, 80);

    shop.addEventListener('wheel', function (e) {
      if (shop.scrollHeight <= shop.clientHeight + 1) return;
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      if (e.deltaMode === 2) dy *= shop.clientHeight;
      var max = Math.max(0, shop.scrollHeight - shop.clientHeight);
      var next = shop.scrollTop + dy / scale();
      if (next < 0) next = 0;
      if (next > max) next = max;
      if (next !== shop.scrollTop) {
        shop.scrollTop = next;
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });

    var pid = null, startY = 0, startScroll = 0, moved = false, vel = 0, lastY = 0, lastT = 0, coasting = 0;
    function eatClick(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      shop.removeEventListener('click', eatClick, true);
    }
    shop.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pid = e.pointerId;
      startY = lastY = e.clientY;
      startScroll = shop.scrollTop;
      moved = false;
      vel = 0;
      lastT = Date.now();
      coasting += 1;
    });
    shop.addEventListener('pointermove', function (e) {
      if (pid == null || e.pointerId !== pid) return;
      var sc = scale();
      var now = Date.now();
      if (!moved && Math.abs(e.clientY - startY) < 8) return;
      if (!moved) {
        moved = true;
        try { shop.setPointerCapture(e.pointerId); } catch (err) {}
      }
      var next = startScroll - ((e.clientY - startY) / sc);
      var max = Math.max(0, shop.scrollHeight - shop.clientHeight);
      if (next < 0) next = 0;
      if (next > max) next = max;
      var dt = Math.max(8, now - lastT);
      vel = ((lastY - e.clientY) / sc) / dt;
      lastY = e.clientY;
      lastT = now;
      shop.scrollTop = next;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function endPtr(e) {
      if (pid == null || (e && e.pointerId !== pid)) return;
      pid = null;
      if (moved) {
        shop.addEventListener('click', eatClick, true);
        var v = vel, token = coasting;
        (function coast() {
          if (token !== coasting || pid != null) return;
          v *= 0.92;
          if (Math.abs(v) < 0.02) return;
          shop.scrollTop += v * 16;
          requestAnimationFrame(coast);
        })();
      }
    }
    shop.addEventListener('pointerup', endPtr);
    shop.addEventListener('pointercancel', endPtr);
    shop.addEventListener('touchmove', function (e) {
      if (moved && e.cancelable) e.preventDefault();
    }, { passive: false });
  }


  function prop(id, size, cls) {
    return '<span class="sr-prop ' + (cls || '') + '">' + icon(id, size || 64, 'prop') + '</span>';
  }
  function picnicBlanket(topId) {
    return '<span class="sr-picnic"><span class="sr-blanket" aria-hidden="true"></span>' + icon(topId || 'object.basket', 40, 'prop') + '</span>';
  }
  function sceneryStrip(track, which) {
    var bits = '';
    var i;
    if (track === 'candy') {
      var sweets = ['food.candy', 'food.cupcake', 'food.donut', 'gaps.lollipop', 'food.cookie'];
      if (which === 'top') {
        bits += prop('scenery.deciduous_tree', 80, 'tree') + picnicBlanket('food.cupcake');
        for (i = 0; i < sweets.length; i++) bits += prop(sweets[i], 40, 'flower');
        bits += prop('scenery.evergreen_tree', 88, 'tree') + picnicBlanket('food.donut');
        bits += prop('object.balloon', 40, 'ball') + prop('scenery.sunflower', 36, 'flower');
      } else {
        bits += picnicBlanket('food.cookie') + prop('scenery.evergreen_tree', 70, 'tree');
        for (i = 0; i < 4; i++) bits += prop(sweets[i], 36, 'flower');
        bits += picnicBlanket('food.candy') + prop('scenery.deciduous_tree', 74, 'tree') + prop('object.balloon', 32, 'ball');
      }
    } else if (track === 'pizza') {
      if (which === 'top') {
        bits += prop('scenery.deciduous_tree', 80, 'tree') + picnicBlanket('food.pizza');
        bits += prop('food.tomato', 36, 'flower') + prop('food.cheese', 36, 'flower') + prop('scenery.mushroom', 36, 'flower');
        bits += prop('scenery.evergreen_tree', 88, 'tree') + picnicBlanket('food.tomato') + prop('scenery.herb', 32, 'flower');
      } else {
        bits += picnicBlanket('food.pizza') + prop('scenery.evergreen_tree', 70, 'tree');
        bits += prop('food.tomato', 32, 'flower') + prop('food.cheese', 32, 'flower') + picnicBlanket('object.plate');
        bits += prop('scenery.deciduous_tree', 74, 'tree');
      }
    } else {
      if (which === 'top') {
        bits += prop('scenery.deciduous_tree', 80, 'tree') + picnicBlanket('object.basket');
        bits += prop('scenery.tulip', 32, 'flower') + prop('scenery.sunflower', 36, 'flower');
        bits += prop('object.balloon', 40, 'ball') + prop('scenery.evergreen_tree', 88, 'tree');
        bits += picnicBlanket('food.red_apple') + prop('object.lantern', 36, 'ball') + prop('scenery.tulip', 32, 'flower');
        bits += prop('scenery.deciduous_tree', 76, 'tree') + picnicBlanket('object.basket');
      } else {
        bits += picnicBlanket('object.basket') + prop('scenery.evergreen_tree', 70, 'tree');
        bits += prop('scenery.sunflower', 32, 'flower') + prop('object.balloon', 32, 'ball');
        bits += picnicBlanket('food.strawberry') + prop('scenery.deciduous_tree', 74, 'tree');
        bits += prop('scenery.tulip', 30, 'flower') + picnicBlanket('object.basket') + prop('object.lantern', 32, 'ball');
      }
    }
    return '<div class="sr-scenery-strip">' + bits + bits + bits + '</div>';
  }
  function farHtml(track, cam) {
    var sun = track === 'candy' ? 'scenery.sun_with_face' : 'scenery.sun';
    var hills = '<div class="sr-hills" aria-hidden="true">' +
      '<i class="sr-hill a"></i><i class="sr-hill b"></i><i class="sr-hill c"></i>' +
      '<i class="sr-hill d"></i><i class="sr-hill e"></i><i class="sr-hill f"></i>' +
      '<i class="sr-hill g"></i><i class="sr-hill h"></i></div>';
    var treeSet = ['scenery.deciduous_tree', 'scenery.evergreen_tree', 'scenery.deciduous_tree', 'scenery.evergreen_tree'];
    var trees = '', i, left;
    for (i = 0; i < 16; i++) {
      left = 2 + i * 6.1 + (i % 3) * 0.8;
      trees += '<span class="sr-far-tree t' + (i % 4) + '" style="left:' + left + '%">' +
        icon(treeSet[i % 4], (i % 2) ? 40 : 52, 'fartree') + '</span>';
    }
    var clouds = '', spots = [
      [4, 10, 70, 1], [14, 18, 52, 2], [26, 8, 80, 3], [38, 16, 60, 1],
      [48, 6, 64, 2], [58, 14, 48, 3], [70, 10, 72, 1], [82, 18, 56, 2], [90, 8, 66, 3]
    ];
    for (i = 0; i < spots.length; i++) {
      clouds += '<span class="sr-cloud c' + spots[i][3] + '" style="left:' + spots[i][0] +
        '%;top:' + spots[i][1] + '%;width:' + spots[i][2] + 'px">' +
        icon('scenery.cloud', spots[i][2], 'cloud') + '</span>';
    }
    return '<div class="sr-far" style="transform:translateX(-' + (cam * 0.35).toFixed(3) + '%)">' +
      '<div class="sr-sky-wash"></div>' +
      '<div class="sr-sun">' + icon(sun, 72, 'sun') + '</div>' +
      '<div class="sr-clouds">' + clouds + '</div>' +
      hills +
      '<div class="sr-far-trees">' + trees + '</div>' +
    '</div>';
  }
  function midHtml(cam) {
    var bunts = '', i;
    for (i = 0; i < 8; i++) bunts += icon('object.bunting', 160, 'bunting');
    return '<div class="sr-mid" style="transform:translateX(-' + (cam * 0.6).toFixed(3) + '%)">' +
      '<div class="sr-festoon">' + bunts + '</div></div>';
  }
  function whooshHtml() {
    var bits = '', n;
    for (n = 0; n < 8; n++) {
      bits += '<i style="top:' + (8 + n * 12) + '%;width:' + (30 + (n % 3) * 16) + '%;left:' + (10 + (n % 4) * 18) + '%;animation-delay:' + (n * 0.05) + 's"></i>';
    }
    return '<div class="sr-whoosh" aria-hidden="true">' + bits + '</div>';
  }
  function progressHtml(race) {
    var len = K.TRACK_LEN || 1000;
    function row(who, dist, cls, face) {
      var pct = Math.max(2, Math.min(98, 100 * (dist / len)));
      var faceHtml = face === 'sil' ? '<div class="sr-sil"></div>' : '<img src="' + friendImg(face, 'front') + '" alt="">';
      return '<div class="sr-prog-row ' + cls + '">' + faceHtml +
        '<div class="sr-prog-track"><i style="left:' + pct + '%"></i></div>' +
        '<span class="sr-prog-flag"><img src="' + fxUrl('checker_flag') + '" alt=""></span></div>';
    }
    return '<div class="sr-progress" id="srProgress" aria-hidden="true">' +
      row('me', race.playerDist, 'me', P.blob) +
      row('opp', race.oppDist, 'opp', race.friend) +
    '</div>';
  }
  function silHtml() { return '<div class="sr-sil" aria-hidden="true"></div>'; }
  function thirdPlace() {
    if (!G || G.mode !== 'boss') return null;
    var ids = (A.Friends && A.Friends.of) ? A.Friends.of(P) : [];
    var i, id;
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      if (id !== P.blob && id !== G.friend) return id;
    }
    return null;
  }


  function makeGuest(kind) {
    var age = kind === 'easy' ? 4 : kind === 'hard' ? 8 : 6;
    var blob = kind === 'easy' ? 'carrot' : kind === 'hard' ? 'corn' : 'apple';
    var g = A.Store.blank('Guest', blob);
    g.id = 'guest-' + kind;
    g.guest = true;
    g.age = age;
    g.color = 'sky';
    return g;
  }
  function resolveP2(id) {
    if (!id) return null;
    var p = /^guest-/.test(id) ? makeGuest(String(id).replace(/^guest-/, '')) : (A.Store.get && A.Store.get(id));
    if (p && P && p.id === P.id) return null;
    return p || null;
  }
  function p2CarSpec() {
    var mine = (K.garageOf(family).car || {}).body;
    var blank = { paint: 'natural', sticker: 'none', trail: 'none' };
    if (mine === 'watermelon_v1') return Object.assign({ body: 'sandwich_v1', wheels: 'cookie_v1', spoiler: 'broccoli_v1' }, blank);
    return Object.assign({ body: 'watermelon_v1', wheels: 'cucumber_v1', spoiler: 'candycane_v1' }, blank);
  }
  function renderTwoPicker() {
    screen = 'picker';
    document.body.className = '';
    P2 = null;
    var others = (A.Store.profiles() || []).filter(function (p) { return P && p.id !== P.id; });
    var tiles = others.map(function (p) {
      return '<button class="sr-btn sr-pick" data-p2="' + A.esc(p.id) + '">' +
        '<img class="sr-pick-face" src="' + friendImg(p.blob, 'front') + '" alt="">' +
        '<span>' + A.esc(p.name) + '</span></button>';
    }).join('');
    var guests = [
      ['easy', 'carrot', 'Guest', 'Counting'],
      ['medium', 'apple', 'Guest', 'Adding'],
      ['hard', 'corn', 'Guest', 'Bigger math']
    ].map(function (g) {
      return '<button class="sr-btn sr-secondary sr-pick" data-p2="guest-' + g[0] + '">' +
        '<img class="sr-pick-face" src="' + friendImg(g[1], 'front') + '" alt="">' +
        '<span>' + g[2] + '<small>' + g[3] + '</small></span></button>';
    }).join('');
    $('#srContent').innerHTML =
      '<div class="sr-picker sr-panel">' +
        '<p class="sr-lead">Who is player two?</p>' +
        '<p class="sr-sub">Each of you gets your own questions and your own buttons.</p>' +
        '<div class="sr-actions sr-pick-list">' + tiles + guests +
          '<button class="sr-secondary" id="srPickBack">Back</button>' +
        '</div>' +
      '</div>';
    A.$$('[data-p2]').forEach(function (el) {
      el.onclick = function () { var p2 = resolveP2(el.getAttribute('data-p2')); if (!p2) return; P2 = p2; renderTrackPicker('two'); };
    });
    $('#srPickBack').onclick = renderMenu;
    coinsEl();
  }
  function beginTwoRace(p2) {
    if (!p2) { renderTwoPicker(); return; }
    P2 = p2;
    var track = (family.racers && family.racers._track) || 'picnic';
    if (!K.garageOf(family).tracks[track]) track = 'picnic';
    G = K.startRace(P, family, { mode: 'two', track: track, p2: P2, now: Date.now() });
    if (!G || G.mode !== 'two') { renderTwoPicker(); return; }
    function go() {
      screen = 'race';
      twoBusy = [false, false];
      askedAtTwo = [Date.now(), Date.now()];
      renderTwoRace();
    }
    if (wantIntro(arguments[1] || {})) renderIntro(go);
    else go();
  }
  function twoPips(side) {
    var html = '', i, cls;
    for (i = 0; i < side.n; i++) {
      cls = '';
      if (side.answers[i]) cls = side.answers[i].correct ? ' ok' : ' no';
      else if (i === side.i && !side.done && side.phase !== 'done') cls = ' on';
      html += '<i class="' + cls + '"></i>';
    }
    return html;
  }
  function racerFact(q) {
    var S = A.Steps;
    if (!q || !S || !S.F || q.a == null || q.b == null) return null;
    if (q.kind === 'add') return S.F(q.a, '+', q.b);
    if (q.kind === 'sub') return S.F(q.a, '-', q.b);
    if (q.kind === 'missing') return S.F(q.a, '+', Math.max(0, q.b - q.a));
    return null;
  }
  function racerFactHint(q, lvl) {
    if (q && (q.a > 20 || q.b > 20)) return '';   /* questions-1214: tens-and-ones questions use the words hint, not a ten-frame picture */
    var f = racerFact(q);
    if (f && A.Steps.factHint) return A.Steps.factHint(f, lvl, q.kind === 'sub' ? 's_mix' : 'a_mix');
    return '';
  }
  function qBits(q, who) {
    if (!q) return '';
    var pics = '';
    if (q.kind === 'count' && q.count != null && A.CountVisual) {
      var food = q.food && K.BY[q.food], item = food ? food.icon : q.food;
      pics = '<div class="sr-pics">' + A.CountVisual.html(q.count, { item: item, noun: (food && food.plural) || 'foods' }) + '</div>';
    } else if (q.kind === 'count' && q.pic && q.pic.length) {
      pics = '<div class="sr-pics">' + q.pic.map(function (id) {
        var f = K.BY[id]; return icon(f ? f.icon : id, 44, 'pic');
      }).join('') + '</div>';
    } else if ((q.kind === 'add' || q.kind === 'sub' || q.kind === 'missing') && A.CountVisual && q.a != null && q.a <= 20 && q.b <= 20) {
      var cvOpt = { noun: 'dots' }, factPic;
      if (q.kind === 'sub') factPic = A.CountVisual.html(q.a, cvOpt) + '<i class="pb-op">-</i>' + A.CountVisual.html(q.b, cvOpt);
      else if (q.kind === 'missing') factPic = A.CountVisual.html(q.a, cvOpt) + '<i class="pb-op">+</i><b class="sr-qmark">?</b>';
      else factPic = A.CountVisual.html(q.a, cvOpt) + '<i class="pb-op">+</i>' + A.CountVisual.html(q.b, cvOpt);
      pics = '<div class="sr-pics sr-fact">' + factPic + '</div>';
    }
    var choices = (q.choices || []).map(function (c, idx) {
      return '<button class="sr-choice" type="button" data-who="' + who + '" data-i="' + idx + '">' +
        (c.icon ? icon(c.icon, 48, 'ch') : '') +
        (c.icon ? '<span class="sr-visually-hidden">' + A.esc(c.label) + '</span>' : A.esc(c.label)) +
      '</button>';
    }).join('');
    return '<p class="sr-ask">' + A.esc(q.text) + '</p>' + pics +
      '<div class="sr-choices">' + choices + '</div>';
  }
  function sideCardHtml(who) {
    var side = G.sides[who];
    var face = friendImg(side.blob, side.done ? 'happy' : 'front');
    var body, q;
    if (side.done) {
      body = '<p class="sr-ask sr-wait">You finished! Waiting for the other racer.</p>';
    } else if (side.phase === 'drive') {
      var last = side.answers[side.answers.length - 1];
      body = '<p class="sr-ask sr-fx ' + (last && last.correct ? 'boost' : 'slip') + '">' + (last && last.correct ? 'Boost!' : 'Oops! Keep going.') + '</p>';
    } else {
      q = K.current(G, who);
      body = qBits(q, who);
    }
    return '<div class="sr-side p' + (who + 1) + '" data-who="' + who + '" id="srSide' + who + '">' +
      '<div class="sr-who-bar">' +
        '<img class="sr-who-face" src="' + face + '" alt="">' +
        '<b class="sr-who-name">' + A.esc(side.name) + '</b>' +
        '<button type="button" class="sr-side-hear" data-hear="' + who + '" aria-label="Hear ' + A.esc(side.name) + '\'s question">Hear</button>' +
        '<span class="sr-pips" aria-hidden="true">' + twoPips(side) + '</span>' +
      '</div>' +
      '<div class="sr-qcard" data-who="' + who + '">' + body + '</div>' +
    '</div>';
  }
  function bindTwoSide(who) {
    var root = document.getElementById('srSide' + who);
    if (!root) return;
    A.$$('#srSide' + who + ' .sr-choice').forEach(function (el) {
      var go = function (e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        pickTwoChoice(who, +el.getAttribute('data-i'));
      };
      el.addEventListener('pointerdown', go);
    });
    var hear = root.querySelector('[data-hear]');
    if (hear) hear.onclick = function (e) { if (e) e.stopPropagation(); sayTwoQuestion(who); };
    var ask = root.querySelector('.sr-ask');
    if (ask) ask.onclick = function () { sayTwoQuestion(who); };
  }
  function sayTwoQuestion(who) {
    var q = G && K.current(G, who);
    var side = G && G.sides && G.sides[who];
    if (q) say((q.say || q.text), 'prompt');
    else if (side && side.done) say(side.name + ' is finished.', 'tap');
    else say('Answer the questions on your side.', 'tap');
  }
  var START_AT = 3.2, FINISH_AT = 92, WORLD_SCREENS = 2.5;
  function worldPlace(dist, finished) {
    var trackLen = K.TRACK_LEN || 1000;
    var travel = FINISH_AT - START_AT;
    var pr = Math.min(1, Math.max(0, (dist || 0) / trackLen));
    /* While questions remain, keep the kart clearly behind the planted finish line. */
    if (!finished) pr = Math.min(pr, 0.80);
    return START_AT + travel * pr;
  }
  function worldCam(meLeft, opLeft, mid) {
    var view = 100 / WORLD_SCREENS;
    var cam = mid ? ((meLeft + opLeft) / 2 - view * 0.5) : (meLeft - view * 0.30);
    var lock = FINISH_AT - view + 3;
    if (cam > lock) cam = lock;
    if (cam < 0) cam = 0;
    if (cam > 100 - view) cam = 100 - view;
    return { cam: cam, view: view, locked: cam >= lock - 0.01 };
  }
  function raceWorld(opt) {
    opt = opt || {};
    var finished = !!opt.finished;
    var meLeft = worldPlace(opt.meDist, finished || !!opt.meDone);
    var opLeft = worldPlace(opt.opDist, finished || !!opt.opDone);
    var w = worldCam(meLeft, opLeft, !!opt.mid);
    w.meLeft = meLeft; w.opLeft = opLeft;
    return w;
  }
  function renderTwoRace() {
    if (!G || G.mode !== 'two') return;
    document.body.className = 'sr-two track-' + G.track;
    var W = raceWorld({ meDist: G.sides[0].dist, opDist: G.sides[1].dist, meDone: G.sides[0].done, opDone: G.sides[1].done, mid: true, finished: G.phase === 'podium' });
    var meLeft = W.meLeft, opLeft = W.opLeft, cam = W.cam, view = W.view;
    var b0 = G.sides[0].phase === 'drive' && G.sides[0].answers.length && G.sides[0].answers[G.sides[0].answers.length - 1].correct;
    var s0 = G.sides[0].phase === 'drive' && G.sides[0].answers.length && !G.sides[0].answers[G.sides[0].answers.length - 1].correct;
    var b1 = G.sides[1].phase === 'drive' && G.sides[1].answers.length && G.sides[1].answers[G.sides[1].answers.length - 1].correct;
    var s1 = G.sides[1].phase === 'drive' && G.sides[1].answers.length && !G.sides[1].answers[G.sides[1].answers.length - 1].correct;
    var move0 = b0 ? 'boosting' : (s0 ? 'slipping' : 'rolling');
    var move1 = b1 ? 'boosting' : (s1 ? 'slipping' : 'rolling');
    $('#srContent').innerHTML =
      '<div class="sr-two" id="srTwoPlay">' +
        sideCardHtml(0) +
        '<div class="sr-track ' + G.track + ' live' + ((b0 || b1) ? ' boosting' : '') + ((s0 || s1) ? ' slipping' : '') + (W.locked ? ' sr-finish-lock' : '') + '" id="srTrack">' +
          trackStageHtml(G.track, cam, {
            meLeft: meLeft, opLeft: opLeft, obsLeft: 0,
            me: carHtml(K.garageOf(family).car, G.sides[0].blob, '', move0),
            opp: carHtml(p2CarSpec(), G.sides[1].blob, '', move1),
            obs: '', boss: ''
          }) +
        '</div>' +
        sideCardHtml(1) +
      '</div>';
    bindTwoSide(0);
    bindTwoSide(1);
    coinsEl();
    fitTrack();
    fitTwoPics();
    fitQuestionCard();
  }
  function paintTwoSide(who) {
    var el = document.getElementById('srSide' + who);
    if (!el) { renderTwoRace(); return; }
    var fresh = document.createElement('div');
    fresh.innerHTML = sideCardHtml(who);
    el.replaceWith(fresh.firstChild);
    bindTwoSide(who);
    /* Keep the shared track in sync without rebuilding the other player's buttons. */
    var trackHost = document.getElementById('srTrack');
    if (!trackHost || !G || !G.sides) return;
    var W = raceWorld({ meDist: G.sides[0].dist, opDist: G.sides[1].dist, meDone: G.sides[0].done, opDone: G.sides[1].done, mid: true, finished: G.phase === 'podium' });
    var meLeft = W.meLeft, opLeft = W.opLeft, cam = W.cam, view = W.view;
    var b0 = G.sides[0].phase === 'drive' && G.sides[0].answers.length && G.sides[0].answers[G.sides[0].answers.length - 1].correct;
    var s0 = G.sides[0].phase === 'drive' && G.sides[0].answers.length && !G.sides[0].answers[G.sides[0].answers.length - 1].correct;
    var b1 = G.sides[1].phase === 'drive' && G.sides[1].answers.length && G.sides[1].answers[G.sides[1].answers.length - 1].correct;
    var s1 = G.sides[1].phase === 'drive' && G.sides[1].answers.length && !G.sides[1].answers[G.sides[1].answers.length - 1].correct;
    var move0 = b0 ? 'boosting' : (s0 ? 'slipping' : (G.sides[0].done ? '' : 'rolling'));
    var move1 = b1 ? 'boosting' : (s1 ? 'slipping' : (G.sides[1].done ? '' : 'rolling'));
    trackHost.className = 'sr-track ' + G.track + ' live' + ((b0 || b1) ? ' boosting' : '') + ((s0 || s1) ? ' slipping' : '') + (W.locked ? ' sr-finish-lock' : '');
    trackHost.innerHTML = trackStageHtml(G.track, cam, {
      meLeft: meLeft, opLeft: opLeft, obsLeft: 0,
      me: carHtml(K.garageOf(family).car, G.sides[0].blob, '', move0),
      opp: carHtml(p2CarSpec(), G.sides[1].blob, '', move1),
      obs: '', boss: ''
    });
    fitTrack();
    fitTwoPics();
    fitQuestionCard();
  }
  function pickTwoChoice(who, i) {
    if (rotBlocked()) return;
    who = who === 1 || who === '1' ? 1 : 0;
    if (!G || G.mode !== 'two' || twoBusy[who]) return;
    var side = G.sides[who];
    if (!side || side.done || side.phase !== 'question') return;
    twoBusy[who] = true;
    var ms = Date.now() - (askedAtTwo[who] || Date.now());
    var res = K.applyAnswer(G, i, family, P, { ms: ms, now: Date.now(), who: who });
    persist();
    if (!res) { twoBusy[who] = false; return; }
    var root = document.getElementById('srSide' + who);
    if (root) {
      A.$$('#srSide' + who + ' .sr-choice').forEach(function (el) {
        if (+el.getAttribute('data-i') === i) el.classList.add(res.correct ? 'ok' : 'no');
        if (!res.correct && +el.getAttribute('data-i') === i) el.classList.add('shake');
      });
    }
    if (res.correct) A.Audio.sfx('pop');
    paintTwoSide(who);
    if (res.done) {
      later(function () { twoBusy = [false, false]; renderTwoPodium(); }, 550);
      return;
    }
    later(function () {
      if (!G || G.mode !== 'two' || G.phase === 'podium') { twoBusy[who] = false; return; }
      K.nextQuestion(G, who);
      askedAtTwo[who] = Date.now();
      twoBusy[who] = false;
      paintTwoSide(who);
    }, res.correct ? 500 : 700);
  }
  function winChrome(on) {
    if (!on) return { top: '', bot: '' };
    return {
      top: '<div class="sr-win-logo" aria-hidden="true"></div>',
      bot: '<div class="sr-win-friends" aria-hidden="true"></div>'
    };
  }
  function renderTwoPodium() {
    screen = 'podium';
    if (!G) return;
    document.body.className = 'sr-two-over';
    var s0 = G.sides[0], s1 = G.sides[1];
    var tie = !!G.tie;
    var winWho = G.winner;
    var first = tie ? s0.blob : (winWho === 0 ? s0.blob : s1.blob);
    var second = tie ? s1.blob : (winWho === 0 ? s1.blob : s0.blob);
    var firstCar = (tie || winWho === 0) ? K.garageOf(family).car : p2CarSpec();
    var secondCar = (tie || winWho === 0) ? p2CarSpec() : K.garageOf(family).car;
    var title = tie ? "It's a tie!" : ((winWho === 0 ? s0.name : s1.name) + ' wins!');
    var msg = tie ? 'What a race! You finished together.' : 'What a race!';
    var colors = ['#ff8fa8', '#ffb36b', '#ffe58a', '#8fe3c0', '#9fd2ff', '#c9b2ff'];
    var bits = '', n;
    for (n = 0; n < 36; n++) {
      bits += '<i style="left:' + (2 + (n * 2.7) % 96) + '%;top:' + ((n % 7) * 10) + '%;background:' + colors[n % colors.length] + ';animation-delay:' + (n * 0.03) + 's"></i>';
    }
    function onstep(place, car, driver) {
      return '<div class="sr-onstep ' + place + '">' + carHtml(car, driver, 'pod') + '</div>';
    }
    var chrome = winChrome(true);
    var art;
    if (tie) {
      art = '<div class="sr-podium-art tie"><div class="sr-podium-stage"><div class="sr-tie-row">' +
        '<div class="sr-tie-col">' + onstep('tie-a', firstCar, first) + '<div class="sr-tie-block">1</div></div>' +
        '<div class="sr-tie-col">' + onstep('tie-b', secondCar, second) + '<div class="sr-tie-block">1</div></div>' +
      '</div></div></div>';
    } else {
      art = '<div class="sr-podium-art two"><div class="sr-podium-stage">' +
        '<img class="sr-podium-img" src="' + A.ROOT + 'art/racers/env/podium_v1_two.png" alt="">' +
        onstep('second', secondCar, second) +
        onstep('first', firstCar, first) +
      '</div></div>';
    }
    $('#srContent').innerHTML =
      '<div class="sr-podium sr-panel celebrate sr-two-podium" style="position:relative">' +
        '<div class="sr-confetti" aria-hidden="true">' + bits + '</div>' +
        chrome.top +
        '<h2 class="sr-title">' + A.esc(title) + '</h2>' +
        art +
        '<div class="sr-coins-won">' + icon('🪙', 110, 'won') + '<b>+' + G.coins + '</b><span>for the family</span></div>' +
        '<p>' + A.esc(msg) + '</p>' +
        '<div class="sr-actions" style="width:100%">' +
          '<button class="sr-action" id="srAgain">Try again</button>' +
          '<button class="sr-secondary" id="srToHome">Home</button>' +
        '</div>' +
        chrome.bot +
      '</div>';
    A.Audio.sfx('win');
    say(title + ' ' + msg, 'chatter');
    $('#srAgain').onclick = function () { beginTwoRace(P2); };
    $('#srToHome').onclick = home;
    coinsEl();
  }


  var INTRO = {
  "units": "1x stage px (double for -2x)",
  "variant": "b",
  "kart_canvas": 512,
  "ground": [
    262,
    408
  ],
  "landscape": {
    "road_kerbs_inner_y": [
      426,
      556
    ],
    "lane_ground_y": [
      465,
      551
    ],
    "near_post_x": [
      327,
      369
    ],
    "kart_scale": 0.3,
    "kart_ground": {
      "friend_far_lane": {
        "ground": [
          448.1,
          465
        ],
        "nose_x": 506,
        "chequer_left_x": 509
      },
      "you_near_lane": {
        "ground": [
          390.6,
          551
        ],
        "nose_x": 448.5,
        "chequer_left_x": 446
      }
    }
  },
  "portrait": {
    "road_kerbs_inner_y": [
      394,
      481
    ],
    "lane_ground_y": [
      420,
      478
    ],
    "near_post_x": [
      99,
      127
    ],
    "kart_scale": 0.21,
    "kart_ground": {
      "friend_far_lane": {
        "ground": [
          159.5,
          420
        ],
        "nose_x": 200,
        "chequer_left_x": 203
      },
      "you_near_lane": {
        "ground": [
          142.1,
          478
        ],
        "nose_x": 182.7,
        "chequer_left_x": 164
      }
    }
  }
};
  var introGo = null;
  function isLand() {
    var stage = document.documentElement.getAttribute('data-stage');
    if (stage === 'landscape') return true;
    if (stage === 'portrait') return false;
    return window.innerWidth > window.innerHeight;
  }
  /* KG-95: on phones Snack Racers plays sideways only; an upright phone gets the art-only rotate screen.
     iPad and desktop play both ways. The shared orient helper decides (phone = shorter screen side under 600 px, touch, not freed by a grown-up). */
  function racersPhone() { var s = window.screen || {}; return Math.min(s.width || 9999, s.height || 9999) < 600; }
  if (A.Orient && A.Orient.want) A.Orient.want(racersPhone() ? 'sideways' : 'any');
  function v5SyncRotate() {
    var up = !isLand() && racersPhone() && !!(A.Orient && A.Orient.blocked && A.Orient.blocked());
    var el = document.getElementById('srV5Rotate');
    document.documentElement.setAttribute('data-racers-rotate', up ? '1' : '');
    if (!up) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement('div');
    el.id = 'srV5Rotate';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Turn your device sideways');
    var img = document.createElement('img');
    img.src = (A.ROOT || '') + 'art/racers/v5/racers_A_rotate.png';
    img.alt = '';
    img.draggable = false;
    el.appendChild(img);
    document.documentElement.appendChild(el);
  }
  function rotJudgeNow() { try { if (A.Orient && A.Orient.refresh) A.Orient.refresh(); } catch (e) {} v5SyncRotate(); }
  window.addEventListener('resize', rotJudgeNow);
  window.addEventListener('orientationchange', rotJudgeNow);
  A.on('orient:block', function () {
    rotHeld = true;
    rotTimers.slice().forEach(function (t) { t.pause(); });
    v5SyncRotate();
  });
  A.on('orient:unblock', function () {
    rotHeld = false;
    rotTimers.slice().forEach(function (t) { t.resume(); });
    v5SyncRotate();
  });
  /* Touch, click and keys that reach the game while the turn screen is up are ignored (keys are also stopped by orient.js). */
  ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      if (!rotBlocked()) return;
      var t = e.target;
      if (t && t.closest && t.closest('#orientTurn')) return;
      e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
    }, true);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', v5SyncRotate);
  else v5SyncRotate();

  function wantIntro(opt) {
    opt = opt || {};
    if (opt.skipIntro) return false;
    if (opt.forceIntro) return true;
    // instant-start-1209: the "Go!" intro no longer plays by itself; the race opens on its first question (?intro=1 brings it back)
    try { if (/\bintro=1\b/.test(location.search || '') && !navigator.webdriver) return true; } catch (e) {}
    return false;
  }
  function introUrl(kind, land) {
    var o = land ? 'landscape' : 'portrait';
    var root = (A.ROOT || '') + 'art/racers/intro/';
    if (kind === 'fg') return root + 'intro_' + o + '_fg.webp';
    return root + 'intro_' + o + '.webp';
  }
  function introUrl2x(kind, land) {
    var o = land ? 'landscape' : 'portrait';
    var root = (A.ROOT || '') + 'art/racers/intro/';
    if (kind === 'fg') return root + 'intro_' + o + '_fg-2x.webp';
    return root + 'intro_' + o + '-2x.webp';
  }
  function kartSlot(ground, scale) {
    var canvas = INTRO.kart_canvas || 512;
    var gx = (INTRO.ground && INTRO.ground[0]) || 262;
    var gy = (INTRO.ground && INTRO.ground[1]) || 408;
    return {
      left: ground[0] - gx * scale,
      top: ground[1] - gy * scale,
      sz: canvas * scale
    };
  }
  function introKartHtml(lane, car, driver, box) {
    return '<div class="sr-intro-kart ' + lane + '" style="left:' + box.left.toFixed(1) + 'px;top:' + box.top.toFixed(1) + 'px;width:' + box.sz.toFixed(1) + 'px;height:' + box.sz.toFixed(1) + 'px">' +
      '<span class="sr-intro-shadow" aria-hidden="true"></span>' +
      carHtml(car, driver) +
    '</div>';
  }
  function layoutIntro() {
    var host = $('#srIntro');
    if (!host || !INTRO) return;
    var land = isLand();
    var pack = INTRO[land ? 'landscape' : 'portrait'];
    if (!pack) return;
    var scene = host.querySelector('.sr-intro-scene');
    var fg = host.querySelector('.sr-intro-fg');
    if (scene) {
      scene.src = introUrl('scene', land);
      scene.srcset = introUrl('scene', land) + ' 1x, ' + introUrl2x('scene', land) + ' 2x';
    }
    if (fg) {
      fg.src = introUrl('fg', land);
      fg.srcset = introUrl('fg', land) + ' 1x, ' + introUrl2x('fg', land) + ' 2x';
    }
    var scale = pack.kart_scale;
    var farEl = host.querySelector('.sr-intro-kart.far');
    var nearEl = host.querySelector('.sr-intro-kart.near');
    var far = kartSlot(pack.kart_ground.friend_far_lane.ground, scale);
    var near = kartSlot(pack.kart_ground.you_near_lane.ground, scale);
    function apply(el, box) {
      if (!el) return;
      el.style.left = box.left.toFixed(1) + 'px';
      el.style.top = box.top.toFixed(1) + 'px';
      el.style.width = box.sz.toFixed(1) + 'px';
      el.style.height = box.sz.toFixed(1) + 'px';
    }
    apply(farEl, far);
    apply(nearEl, near);
  }
  function leaveIntro(done) {
    var host = $('#srIntro');
    function go() { introGo = null; if (done) done(); }
    var cut = false;
    try { cut = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (cut || !host) { go(); return; }
    host.classList.add('leave');
    var finished = false;
    function end() { if (finished) return; finished = true; go(); }
    host.addEventListener('transitionend', end);
    later(end, 600);
  }
  function renderIntro(onGo) {
    screen = 'intro';
    introGo = onGo;
    document.body.className = 'sr-on-intro';
    var land = isLand();
    var pack = INTRO[land ? 'landscape' : 'portrait'];
    var scale = pack.kart_scale;
    var far = kartSlot(pack.kart_ground.friend_far_lane.ground, scale);
    var near = kartSlot(pack.kart_ground.you_near_lane.ground, scale);
    var g = K.garageOf(family);
    var youCar = g.car;
    var oppCar = oppCarSpec();
    var oppDriver = (G && G.mode === 'two' && P2 && (P2.blob || P2.friend)) ? (P2.blob || P2.friend) : ((G && G.friend) || 'apple');
    var scene = introUrl('scene', land);
    var fg = introUrl('fg', land);
    $('#srContent').innerHTML =
      '<div class="sr-intro" id="srIntro">' +
        '<img class="sr-intro-scene" src="' + scene + '" srcset="' + scene + ' 1x, ' + introUrl2x('scene', land) + ' 2x" alt="">' +
        introKartHtml('far', oppCar, oppDriver, far) +
        introKartHtml('near', youCar, P.blob, near) +
        '<img class="sr-intro-fg" src="' + fg + '" srcset="' + fg + ' 1x, ' + introUrl2x('fg', land) + ' 2x" alt="">' +
        '<button type="button" class="sr-btn sr-intro-go" id="srIntroGo">Go!</button>' +
      '</div>';
    $('#srIntroGo').onclick = function () {
      if ($('#srIntroGo').disabled) return;
      $('#srIntroGo').disabled = true;
      leaveIntro(function () { if (introGo) introGo(); else if (onGo) onGo(); });
    };
  }

  function beginRace(mode, opt) {
    opt = opt || {};
    if (mode === 'two') { if (P2) beginTwoRace(P2, opt); else renderTwoPicker(); return; }
    /* racersD1205: 'race' (the one Race button) = a boss every 5th race, else a friend; the boss pal is picked ahead of time. */
    if (!mode || mode === 'race') mode = K.nextMode(P);
    if (mode === 'boss' && !opt.friend) opt.friend = K.bossPal(P);
    var track = (family.racers && family.racers._track) || 'picnic';
    if (!K.garageOf(family).tracks[track]) track = 'picnic';
    G = K.startRace(P, family, { mode: mode, track: track, friend: opt.friend, now: Date.now() });
    function go() {
      screen = 'race';
      askedAt = Date.now();
      renderRace();
      sayQuestion();
    }
    if (wantIntro(opt)) renderIntro(go);
    else go();
  }

  function qWho() {
    if (!G) return '';
    if (G.boss) return 'Picnic Boss ' + fname(G.friend) + ' threw a snack on the track!';
    return fname(G.friend) + ' is racing too!';
  }


  function trackLayerUrl(track, layer) {
    return K.trackLayerSrc(track, layer, A.ROOT, isLand() ? 'landscape' : 'portrait');
  }
  function trackLayerUrl2x(track, layer) {
    return String(trackLayerUrl(track, layer) || '').replace(/\.webp$/, '-2x.webp');
  }
  function fxUrl(id) { return (A.ROOT || '') + 'art/racers/fx/' + id + '.webp'; }
  function fxUrl2x(id) { return (A.ROOT || '') + 'art/racers/fx/' + id + '-2x.webp'; }
  function atFinish(race) {
    if (!race) return false;
    if (race.phase === 'podium') return true;
    if (K.reachedFinish && K.reachedFinish(race.playerDist)) return true;
    if (race.playerDist >= (K.TRACK_LEN || 1000)) return true;
    if (race.i >= race.n && race.mode !== 'two') return true;
    return false;
  }
  function parHtml(track, layer, cam, cls) {
    var src = trackLayerUrl(track, layer);
    var src2 = trackLayerUrl2x(track, layer);
    var tiles = '', i, n = (cls === 'a') ? 8 : 2;
    for (i = 0; i < n; i++) {
      tiles += '<img src="' + src + '" srcset="' + src + ' 1x, ' + src2 + ' 2x" alt="" draggable="false">';
    }
    return '<div class="sr-par sr-par-' + layer + '" style="transform:translateX(-' + cam.toFixed(3) + '%)">' +
      '<div class="sr-par-art' + (cls ? ' sr-par-art-' + cls : '') + '">' + tiles + '</div>' +
    '</div>';
  }
  function finishFlagHtml() {
    return '<img class="sr-finish-flag" src="' + fxUrl('checker_flag') + '" srcset="' + fxUrl('checker_flag') + ' 1x, ' + fxUrl2x('checker_flag') + ' 2x" alt="">';
  }
  function kartFxHtml(kind) {
    return '<span class="sr-kart-fx" aria-hidden="true">' +
      '<img class="sr-fx-trail" src="' + fxUrl('puff_trail') + '" srcset="' + fxUrl('puff_trail') + ' 1x, ' + fxUrl2x('puff_trail') + ' 2x" alt="">' +
      '<img class="sr-fx-puff" src="' + fxUrl('dust_puff') + '" srcset="' + fxUrl('dust_puff') + ' 1x, ' + fxUrl2x('dust_puff') + ' 2x" alt="">' +
    '</span>';
  }
  function speedStreaksHtml() {
    return '<div class="sr-fx-streaks" aria-hidden="true">' +
      '<img src="' + fxUrl('speed_streaks') + '" srcset="' + fxUrl('speed_streaks') + ' 1x, ' + fxUrl2x('speed_streaks') + ' 2x" alt="">' +
      '<img src="' + fxUrl('speed_streaks') + '" srcset="' + fxUrl('speed_streaks') + ' 1x, ' + fxUrl2x('speed_streaks') + ' 2x" alt="">' +
      '<img src="' + fxUrl('speed_streaks') + '" srcset="' + fxUrl('speed_streaks') + ' 1x, ' + fxUrl2x('speed_streaks') + ' 2x" alt="">' +
    '</div>';
  }
  /* The approved Orchard Picnic oval is the default. Old preview query flags are ignored. */
  var V4 = true;
  var OV = 'A';
  var ovPrevious = {}, ovRace = null;
  function ovOn() { return !!OV && G && G.track === 'picnic' && G.mode !== 'two' && isLand(); }
  function ovUrl(name) { return (A.ROOT || '') + 'art/racers/' + (V4 ? 'v5' : 'v3') + '/' + name + '.png'; }
  /* v4: true overhead driver sprites (top of the head, arms on the wheel, facing up). */
  /* v5: every friend has a top-of-head overhead driver sprite. */
  var V4_DRIVERS = { apple:1, avocado:1, banana:1, blueberry:1, broccoli:1, carrot:1, cheese:1, cherries:1, cookie:1, corn:1, cupcake:1, donut:1, grapes:1, lemon:1, mochi:1, onigiri:1, pancake:1, peach:1, peapod:1, pear:1, pineapple:1, pizza:1, popcorn:1, potato:1, pretzel:1, pumpkin:1, strawberry:1, sushi:1, taco:1, tomato:1, waffle:1, watermelon:1 };
  function v4DriverSrc(driver, who) {
    if (driver && V4_DRIVERS[driver]) return ovUrl('drivers/racers_driver_' + driver + '_top');
    return friendImg(driver, 'front');
  }
  /* v5: top-down kart parts for every garage body, wheel and spoiler. */
  var V5_BODIES = { banana_v1:1, banana_v2:1, bread_v1:1, bread_v2:1, sandwich_v1:1, sandwich_v2:1, taco_v1:1, taco_v2:1, watermelon_v1:1, hotdog_v2:1, pickle_v1:1, cupcake_v1:1, muffin_v2:1 };
  var V5_WHEELS = { donut_v1:1, donut_v2:1, cookie_v1:1, cookie_v2:1, orange_v1:1, orange_v2:1, waffle_v1:1, waffle_v2:1, cucumber_v1:1, cucumber_v2:1, pizza_v1:1, pizza_v2:1 };
  var V5_SPOILERS = { pretzel_v1:1, carrot_v2:1, broccoli_v1:1, lettuce_v1:1, candycane_v1:1, lettuce_v2:1 };
  function v5Part(kind, id, fallback, known) {
    id = K.migrateId(kind, id) || fallback;
    if (!known[id]) id = fallback;
    return ovUrl('karts/parts/' + kind + '_' + id);
  }
  function v5KartParts(lane) {
    var car = lane === 'me' ? (K.garageOf(family).car || {}) : oppCarSpec();
    var bodyFallback = lane === 'me' ? 'banana_v1' : 'watermelon_v1';
    var wheelFallback = lane === 'me' ? 'donut_v1' : 'cucumber_v1';
    var spoilerFallback = lane === 'me' ? 'pretzel_v1' : 'candycane_v1';
    return {
      wheels: v5Part('wheels', car.wheels, wheelFallback, V5_WHEELS),
      body: v5Part('body', car.body, bodyFallback, V5_BODIES),
      spoiler: v5Part('spoiler', car.spoiler, spoilerFallback, V5_SPOILERS)
    };
  }
  function ovProgress(dist) {
    var pr = Math.max(0, Math.min(1, (dist || 0) / (K.TRACK_LEN || 1000)));
    return pr;
  }
  /* One counterclockwise lap from the bottom-center start/finish line.
     Arc-length lookup keeps speed even around each elliptical lane. */
  var ovLanes = { me: [757 / 1988, 177 / 696], opp: [855 / 1988, 275 / 696] };
  var ovTables = {};
  function ovAngleAt(lane, pr) {
    if (!ovTables[lane]) {
      var rad = ovLanes[lane], lengths = [0], prev = null, i;
      for (i = 0; i <= 360; i++) {
        var th = Math.PI / 2 - 2 * Math.PI * i / 360;
        var pt = [rad[0] * 1988 * Math.cos(th), rad[1] * 696 * Math.sin(th)];
        if (prev) lengths.push(lengths[i - 1] + Math.hypot(pt[0] - prev[0], pt[1] - prev[1]));
        prev = pt;
      }
      ovTables[lane] = lengths;
    }
    var tab = ovTables[lane], target = pr * tab[360], j = 1;
    while (j < 360 && tab[j] < target) j++;
    var f = (target - tab[j - 1]) / (tab[j] - tab[j - 1]);
    return Math.PI / 2 - 2 * Math.PI * (j - 1 + f) / 360;
  }
  function ovPose(lane, pr) {
    var rad = ovLanes[lane], th = ovAngleAt(lane, pr);
    var x = .5 + rad[0] * Math.cos(th), y = .5 + rad[1] * Math.sin(th);
    var dx = rad[0] * 1988 * Math.sin(th);
    var dy = -rad[1] * 696 * Math.cos(th);
    var angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    return { x: x * 100, y: y * 100, angle: angle };
  }
  function ovSet(el, lane, pr) {
    var p = ovPose(lane, pr);
    el.style.left = p.x.toFixed(4) + '%';
    el.style.top = p.y.toFixed(4) + '%';
    el.style.setProperty('--ov-angle', p.angle.toFixed(3) + 'deg');
    el.setAttribute('data-progress', pr.toFixed(4));
  }
  function ovKart(lane) {
    var me = lane === 'me';
    var who = me ? 'player' : 'opponent';
    var pr = ovProgress(me ? G.playerDist : G.oppDist);
    var driver = me ? P.blob : G.friend;
    var p = ovPose(lane, pr);
    return '<div class="sr-ov-kart sr-ov-' + who + '" data-lane="' + lane + '" data-progress="' + pr.toFixed(4) + '" style="left:' + p.x.toFixed(4) + '%;top:' + p.y.toFixed(4) + '%;--ov-angle:' + p.angle.toFixed(3) + 'deg">' +
      '<div class="sr-ov-body">' +
        '<img src="' + (V4 ? v5KartParts(lane).wheels : ovUrl('karts/racers_' + who + '_wheels')) + '" alt="" draggable="false">' +
        '<img src="' + (V4 ? v5KartParts(lane).body : ovUrl('karts/racers_' + who + '_body')) + '" alt="" draggable="false">' +
        '<img src="' + (V4 ? v5KartParts(lane).spoiler : ovUrl('karts/racers_' + who + '_spoiler')) + '" alt="" draggable="false">' +
      '</div>' +
      '<div class="sr-ov-driver-anchor"><img class="sr-ov-driver' + (V4 && driver && V4_DRIVERS[driver] ? ' sr-v4-top sr-v4-' + driver : '') + '" src="' + (V4 ? v4DriverSrc(driver, who) : friendImg(driver, 'front')) + '" alt="" draggable="false"></div>' +
    '</div>';
  }
  function ovStage() {
    var layers = ['ground', 'road', 'outer_scenery', 'infield', 'crowd', 'start_finish'];
    var html = layers.map(function (n) {
      return '<img class="sr-ov-layer sr-ov-' + n + '" src="' + ovUrl('racers_' + OV + '_' + n) + '" alt="" draggable="false">';
    }).join('');
    if (G.phase === 'question' && G.obstacle && G.boss) {
      var food = K.BY[G.obstacle] || { icon: '🍅', id: G.obstacle };
      var op = ovPose('me', Math.min(1, ovProgress(G.playerDist) + .09));
      html += '<div class="sr-obstacle sr-ov-obstacle" id="srObstacle" style="left:' + op.x + '%;top:' + op.y + '%">' + icon(food.icon, 96, 'obs') + '</div>';
    }
    var cut = (V4 && v4Cut && v4Cut.race === G) ? v4CutHtml() : '';
    return '<div class="sr-stage sr-oval' + (cut ? ' sr-v4-cutting' : '') + '">' + html + ovKart('opp') + ovKart('me') + cut + '</div>';
  }
  /* ---------- v4 side-view cutaway ---------- */
  var v4Cut = null, v4CutTimer = null, v4Hold = null;
  var V4_CUT_MS = 2100;
  function v4Reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function v4CutHtml() {
    var kind = v4Cut.correct ? 'player' : 'computer';
    var g = K.garageOf(family);
    var me = carHtml(g.car, P.blob, '', 'boosting');
    var opp = carHtml(oppCarSpec(), G.boss ? null : G.friend, '', 'rolling');
    var cu = function (n) { return ovUrl('cutaway/racers_A_cut_' + n); };
    return '<div class="sr-v4-cut sr-v4-cut-' + kind + (v4Cut.reduced ? ' reduced' : '') + '" aria-hidden="true">' +
      '<img class="sr-v4-back" src="' + cu('backdrop') + '" alt="" draggable="false">' +
      '<div class="sr-v4-road"><img src="' + cu('road') + '" alt="" draggable="false"><img src="' + cu('road') + '" alt="" draggable="false"><img src="' + cu('road') + '" alt="" draggable="false"><img src="' + cu('road') + '" alt="" draggable="false"></div>' +
      '<div class="sr-v4-speed"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="sr-v4-kart sr-v4-k-opp">' + opp + '<span class="sr-v4-dust"></span></div>' +
      '<div class="sr-v4-kart sr-v4-k-me">' + me + '<span class="sr-v4-dust"></span></div>' +
      '<div class="sr-v4-fore"><img src="' + cu('foreground') + '" alt="" draggable="false"><img src="' + cu('foreground') + '" alt="" draggable="false"><img src="' + cu('foreground') + '" alt="" draggable="false"><img src="' + cu('foreground') + '" alt="" draggable="false"></div>' +
    '</div>';
  }
  function v4StartCut(correct) {
    if (!V4 || !ovOn()) return 0;
    v4Cut = { race: G, correct: !!correct, reduced: v4Reduced() };
    v4Hold = { me: ovProgress(G.playerDist), opp: ovProgress(G.oppDist) };
    /* ovPrevious still holds the positions drawn before this answer. */
    if (ovPrevious.me != null) v4Hold.me = ovPrevious.me;
    if (ovPrevious.opp != null) v4Hold.opp = ovPrevious.opp;
    if (v4CutTimer) v4CutTimer.cancel();
    var ms = v4Cut.reduced ? 1200 : V4_CUT_MS;
    v4CutTimer = later(v4EndCut, ms);
    return ms;
  }
  function v4EndCut() {
    if (!v4Cut) return;
    v4Cut = null; v4Hold = null;
    if (G && screen === 'race') renderRace();
  }

  function ovAnimate() {
    if (!ovOn()) return;
    if (ovRace !== G) { ovRace = G; ovPrevious = {}; v4Cut = null; v4Hold = null; }
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    Array.prototype.forEach.call(document.querySelectorAll('.sr-ov-kart'), function (el) {
      var lane = el.getAttribute('data-lane');
      var to = parseFloat(el.getAttribute('data-progress'));
      if (V4 && v4Hold && v4Cut && v4Cut.race === G) {
        /* Keep the oval at the pre-answer positions until the cutaway ends. */
        ovSet(el, lane, v4Hold[lane]);
        return;
      }
      var from = ovPrevious[lane];
      ovPrevious[lane] = to;
      if (reduced || from == null || from === to || to < from) return;
      var start = null;
      ovSet(el, lane, from);
      var heldFrom = null, heldMs = 0;
      function frame(now) {
        if (!el.isConnected) return;
        if (rotBlocked()) { if (heldFrom == null) heldFrom = now; requestAnimationFrame(frame); return; }
        if (heldFrom != null) { heldMs += now - heldFrom; heldFrom = null; }
        if (start == null) start = now;
        var t = Math.min(1, (now - start - heldMs) / 650);
        var e = 1 - Math.pow(1 - t, 3);
        ovSet(el, lane, from + (to - from) * e);
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  function trackStageHtml(track, cam, bits) {
    if (ovOn()) return ovStage();
    var info = (K.TRACK_ART && K.TRACK_ART[track]) || (K.TRACK_ART && K.TRACK_ART.picnic);
    var actors =
      '<div class="sr-par sr-par-actors" style="transform:translateX(-' + cam.toFixed(3) + '%)">' +
        '<div class="sr-start" aria-hidden="true"></div>' +
        '<div class="sr-finish" style="left:' + FINISH_AT + '%" aria-hidden="true">' + finishFlagHtml() + '</div>' +
        '<div class="sr-lane opp"><div style="left:' + bits.opLeft + '%">' + (bits.opp || '') + kartFxHtml('opp') + '</div></div>' +
        '<div class="sr-lane me">' + (bits.obs || '') + '<div style="left:' + bits.meLeft + '%">' + (bits.me || '') + kartFxHtml('me') + '</div></div>' +
        (bits.boss || '') +
      '</div>';
    if (info && info.style === 'A') {
      var farRate = (info.farRate != null) ? info.farRate : 0.55;
      var roadRate = (info.roadRate != null) ? info.roadRate : 1;
      return '<div class="sr-stage sr-stage-a">' +
        parHtml(track, 'tile', cam * farRate, 'a') +
        parHtml(track, 'road', cam * roadRate, 'a') +
        actors +
        speedStreaksHtml() +
      '</div>';
    }
    var hasFar = !!(info && info.layers && info.layers.indexOf('far') >= 0);
    return '<div class="sr-stage">' +
      parHtml(track, 'sky', cam * 0.25) +
      (hasFar ? parHtml(track, 'far', cam * 0.35) : '') +
      parHtml(track, 'mid', cam * 0.6) +
      parHtml(track, 'road', cam) +
      parHtml(track, 'near', cam) +
      actors +
      speedStreaksHtml() +
    '</div>';
  }

  function renderRace() {
    if (!G) return;
    if (G.mode === 'two') { renderTwoRace(); return; }
    document.body.className = 'track-' + G.track;
    var q = K.current(G);
    var g = K.garageOf(family);
    /* World is 2.5 screens wide. Positions are % of that world. The finish line stays planted. */
    var W = raceWorld({ meDist: G.playerDist, opDist: G.oppDist, finished: G.phase === 'podium' });
    var meLeft = W.meLeft, opLeft = W.opLeft, cam = W.cam, view = W.view;
    var obs = '';
    var obsLeft = Math.min(meLeft + view * 0.28, cam + view * 0.82);
    if (obsLeft < meLeft + 5) obsLeft = meLeft + 5;
    if (G.phase === 'question' && G.obstacle && G.boss) {
      var food = K.BY[G.obstacle] || { icon: '🍅', id: G.obstacle };
      obs = '<div class="sr-obstacle" id="srObstacle" style="left:' + obsLeft + '%">' + icon(food.icon, 96, 'obs') + '</div>';
    }
    var boss = '';
    if (G.boss) {
      boss = '<div class="sr-boss" id="srBoss" style="left:' + (obsLeft + 3) + '%"><img src="' + friendImg(G.friend, 'happy') + '" alt=""><span>Boss</span></div>';
    }
    var lastAns = G.answers.length ? G.answers[G.answers.length - 1] : null;
    var boosting = G.phase === 'drive' && lastAns && lastAns.correct;
    var slipping = G.phase === 'drive' && lastAns && !lastAns.correct;
    var itemFx = '';
    if (boosting) itemFx = '<span class="sr-item boost" aria-hidden="true"><svg viewBox="0 0 32 32" width="36" height="36"><ellipse cx="16" cy="13" rx="13" ry="11" fill="#d94a4a" stroke="#5a3d1c" stroke-width="1.6"/><circle cx="11" cy="11" r="3.2" fill="#fff6dc"/><circle cx="19" cy="9" r="2.6" fill="#fff6dc"/><circle cx="21" cy="16" r="2.2" fill="#fff6dc"/><path d="M11 22h10v5c0 2.2-2.2 4-5 4s-5-1.8-5-4z" fill="#f4e2b8" stroke="#5a3d1c" stroke-width="1.5"/></svg></span>';
    if (slipping) itemFx = '<span class="sr-item slip" aria-hidden="true"><svg viewBox="0 0 32 32" width="36" height="36"><path d="M6 22c2-8 8-14 18-16 2 6-1 12-8 16-4 2-8 2-10 0z" fill="#f0c84a" stroke="#5a3d1c" stroke-width="1.6"/><path d="M10 20c3-3 8-6 14-7" fill="none" stroke="#c9a024" stroke-width="1.4"/></svg></span>';
    var pips = '';
    for (var i = 0; i < G.n; i++) {
      var cls = i === G.i && G.phase !== 'podium' ? ' on' : '';
      if (G.answers[i]) cls = G.answers[i].correct ? ' ok' : ' no';
      pips += '<i class="' + cls + '"></i>';
    }
    var card = '';
    var showQ = atFinish(G) ? null : ((G.phase === 'question' && q) ? q : (G.phase === 'drive' && G.missHint && G.missQ ? G.missQ : null));
    /* v4: keep the answered question panel visible while the cutaway plays, so the layout does not jump. */
    if (!showQ && V4 && ovOn() && G.phase === 'drive' && !atFinish(G)) showQ = G.missQ || G.items[Math.max(0, G.i - 1)] || null;
    if (showQ) {
      q = showQ;
      var pics = '';
      if (q.kind === 'count' && q.count != null && A.CountVisual) {
        var food = q.food && K.BY[q.food], item = food ? food.icon : q.food;
        pics = '<div class="sr-pics" id="srPics">' + A.CountVisual.html(q.count, { item: item, noun: (food && food.plural) || 'foods' }) + '</div>';
      } else if (q.kind === 'count' && q.pic && q.pic.length) {
        pics = '<div class="sr-pics" id="srPics">' + q.pic.map(function (id) {
          var f = K.BY[id]; return icon(f ? f.icon : id, 56, 'pic');
        }).join('') + '</div>';
      } else if ((q.kind === 'add' || q.kind === 'sub' || q.kind === 'missing') && A.CountVisual && q.a != null && q.a <= 20 && q.b <= 20) {
        var cvOpt = { noun: 'dots' };
        var factPic;
        if (q.kind === 'sub') factPic = A.CountVisual.html(q.a, cvOpt) + '<i class="pb-op">−</i>' + A.CountVisual.html(q.b, cvOpt);
        else if (q.kind === 'missing') factPic = A.CountVisual.html(q.a, cvOpt) + '<i class="pb-op">+</i><b class="sr-qmark">?</b>';
        else factPic = A.CountVisual.html(q.a, cvOpt) + '<i class="pb-op">+</i>' + A.CountVisual.html(q.b, cvOpt);
        pics = '<div class="sr-pics sr-fact" id="srPics">' + factPic + '</div>';
      }
      if (G.missHintHtml) pics = '<div class="sr-pics sr-hintpic" id="srPics">' + G.missHintHtml + '</div>';
      else if (G.missHint) pics += '<p class="sr-hint">' + A.esc(G.missHint) + '</p>';
      var choices = q.choices.map(function (c, idx) {
        return '<button class="sr-choice" data-i="' + idx + '">' +
          (c.icon ? icon(c.icon, 64, 'ch') : '') +
          (c.icon ? '<span class="sr-visually-hidden">' + A.esc(c.label) + '</span>' : A.esc(c.label)) +
        '</button>';
      }).join('');
      card = '<div class="sr-qcard' + (G.boss && G.obstacle ? ' boss' : '') + (G.phase === 'drive' && G.missHint ? ' hinting' : '') + '" id="srCard">' +
        '<div class="sr-qwho">' + A.esc(qWho()) + '</div>' +
        '<button id="srCardSpeak" aria-label="Read the question aloud">' + icon('🔊', 32, 'cardspeak') + '</button>' +
        '<p class="sr-ask" id="srAsk">' + A.esc(q.text) + '</p>' +
        pics +
        (G.phase === 'drive' && G.missHint ? '' : '<div class="sr-choices" id="srChoices">' + choices + '</div>') +
      '</div>';
    }
    if (ovOn() && boosting) {
      itemFx = '<span class="sr-item boost sr-ov-boost" aria-hidden="true"><img src="' + ovUrl('racers_' + OV + '_boost') + '" alt="" width="56" height="56"></span>';
    }
    document.documentElement.setAttribute('data-racers-v3', ovOn() ? OV : '');
    document.documentElement.setAttribute('data-racers-v4', (V4 && ovOn()) ? 'A' : '');
    $('#srContent').innerHTML =
      '<div class="sr-race">' +
        '<div class="sr-pips" aria-hidden="true">' + pips + '</div>' +
        progressHtml(G) +
        '<div class="sr-track ' + G.track + (boosting ? ' boosting' : '') + (slipping ? ' slipping' : '') + ((G.phase === 'question' || G.phase === 'drive') ? ' live' : '') + (W.locked ? ' sr-finish-lock' : '') + '" id="srTrack">' +
          trackStageHtml(G.track, cam, {
            meLeft: meLeft, opLeft: opLeft, obsLeft: obsLeft,
            me: carHtml(g.car, P.blob, '', boosting ? 'boosting' : (slipping ? 'slipping' : (G.phase === 'drive' || G.phase === 'question' ? 'rolling' : ''))),
            opp: carHtml(oppCarSpec(), G.boss ? null : G.friend, 'sm', boosting ? 'boosting' : (G.phase === 'drive' || G.phase === 'question' ? 'rolling' : '')),
            obs: obs, boss: boss
          }) +
          itemFx +
          whooshHtml() +
        '</div>' +
        card +
        '<p class="sr-status" id="srStatus">' + (G.phase === 'drive' ? (G.answers[G.answers.length - 1] && G.answers[G.answers.length - 1].correct ? 'Boost!' : 'Slip!') : '') + '</p>' +
      '</div>';
    var speak = $('#srCardSpeak');
    if (speak) speak.onclick = function () { sayQuestion(); };
    A.$$('.sr-choice').forEach(function (el) {
      el.onclick = function () { pickChoice(+el.getAttribute('data-i')); };
    });
    coinsEl();
    fitTrack();
    fitQuestionCard();
    ovAnimate();
  }

  function fitRacePics() {
    A.$$('.sr-race .sr-pics, .sr-qcard .sr-pics').forEach(function (pics) {
      if (pics.closest && pics.closest('.sr-two')) return;
      var sets = pics.querySelectorAll('.cv-set');
      if (!sets.length) return;
      var i;
      for (i = 0; i < sets.length; i++) {
        sets[i].style.removeProperty('--cv-d');
        sets[i].style.maxWidth = '';
        sets[i].style.transform = '';
      }
      pics.style.transform = '';
      pics.style.height = '';
      var cap = pics.clientWidth;
      if (cap < 8) return;
      var guard = 0, d, j, cs, cur;
      while (guard++ < 24 && pics.scrollWidth > cap + 1) {
        for (j = 0; j < sets.length; j++) {
          cs = window.getComputedStyle(sets[j]);
          cur = parseFloat(cs.getPropertyValue('--cv-d')) || 30;
          d = Math.max(8, Math.floor(cur * 0.88));
          if (d >= cur) d = cur - 1;
          if (d < 8) d = 8;
          sets[j].style.setProperty('--cv-d', d + 'px');
        }
        void pics.offsetWidth;
      }
    });
  }
  function fitQuestionCard() {
    fitRacePics();
    A.$$('.sr-qcard .sr-ask').forEach(function (ask) {
      if (!ask || !ask.textContent) return;
      ask.style.fontSize = '';
      var start = parseFloat(window.getComputedStyle(ask).fontSize) || 28;
      var size = start, i, card = ask.closest && ask.closest('.sr-qcard');
      function fits() {
        return ask.scrollHeight <= ask.clientHeight + 1 && (!card || card.scrollHeight <= card.clientHeight + 1);
      }
      if (fits()) return;
      for (i = 0; i < 12 && size > 22; i++) {
        size -= 1;
        ask.style.fontSize = size + 'px';
        if (fits()) return;
      }
    });
  }

  function fitTrack() {
    var el = document.getElementById('srTrack');
    if (!el) return;
    var two = (el.closest && el.closest('.sr-two')) || document.body.classList.contains('sr-two');
    /* Short landscape 1P keeps its CSS --box size. 2P has no fixed --box, so always scale. */
    if (!two && window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches) {
      el.style.removeProperty('--ts');
      el.style.removeProperty('--crop');
      return;
    }
    var h = el.clientHeight;
    if (h < 8) return;
    el.style.setProperty('--ts', String(h / 280));
    el.style.setProperty('--crop', '232');
  }

  function fitTwoPics() {
    A.$$('.sr-two .sr-pics').forEach(function (el) {
      el.style.transform = '';
      el.style.height = '';
      var cap = el.clientWidth;
      if (cap < 8) return;
      var sw = el.scrollWidth;
      if (sw > cap + 1) {
        var s = Math.max(0.55, cap / sw);
        el.style.transformOrigin = 'top center';
        el.style.transform = 'scale(' + s + ')';
        el.style.height = (el.scrollHeight * s) + 'px';
      }
    });
  }

  function sayQuestion() {
    var q = G && K.current(G);
    say((q && q.say) || qWho() || "Let's race!", q ? 'prompt' : 'tap');
  }

  function pickChoice(i) {
    if (busy || !G || G.phase !== 'question' || rotBlocked()) return;   // KG-95: iPad and desktop portrait play too; only the phone turn screen blocks
    busy = true;
    var ms = Date.now() - (askedAt || Date.now());
    var missed = K.current(G);
    var res = K.applyAnswer(G, i, family, P, { ms: ms, now: Date.now() });
    persist();
    if (!res) { busy = false; return; }
    A.$$('.sr-choice').forEach(function (el, idx) {
      if (idx === i && res.correct) el.classList.add('ok');
      if (idx === i && !res.correct) el.classList.add('no');
    });
    if (res.correct) A.Audio.sfx('pop');
    if (G.obstacle === null) {
      var o = $('#srObstacle'); if (o) o.classList.add('pop');
    }
    say(res.correct ? (G.boss && res.done === false && !G.obstacle ? 'Cleared! Boost!' : 'Boost!') : 'Slip! Keep going.', 'chatter');
    if (res.done) {
      var cutDone = v4StartCut(res.correct);
      if (cutDone) renderRace();
      later(function () { busy = false; v4Cut = null; v4Hold = null; renderPodium(); }, Math.max(550, cutDone + 250));
      return;
    }
    var wait = 700;
    if (!res.correct) {
      var food = missed && missed.food && K.BY[missed.food];
      G.missQ = missed;
      G.missHintHtml = '';
      if (missed && missed.kind === 'count') { G.missHint = 'Count the ' + ((food && food.plural) || 'foods') + '.'; wait = 1400; }
      else if (missed && (missed.kind === 'add' || missed.kind === 'sub' || missed.kind === 'missing')) {
        var html = racerFactHint(missed, 2);
        if (html) {
          G.missHintHtml = html;
          G.missHint = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        } else if (missed.kind === 'add') G.missHint = (missed.a + missed.b > 10) ? ('Make 10, then add the rest. ' + missed.a + ' + ' + missed.b + '.') : ('Count the dots: ' + missed.a + ' + ' + missed.b + '.');
        else if (missed.kind === 'sub') G.missHint = 'Start at ' + missed.a + ' and take away ' + missed.b + '.';
        else G.missHint = 'How many more to get from ' + missed.a + ' to ' + missed.b + '?';
        wait = 3000;
      } else { G.missHint = 'Look again, then try the next one.'; wait = 1400; }
    } else {
      G.missHint = '';
      G.missHintHtml = '';
      G.missQ = null;
    }
    var cutMs = v4StartCut(res.correct);
    if (cutMs) wait = Math.max(wait, cutMs + 900);
    renderRace();
    later(function () {
      G.missHint = ''; G.missHintHtml = ''; G.missQ = null;
      if (atFinish(G) || G.phase === 'podium') { busy = false; renderPodium(); return; }
      K.nextQuestion(G);
      if (atFinish(G) || G.phase === 'podium') { busy = false; renderPodium(); return; }
      askedAt = Date.now();
      busy = false;
      renderRace();
      sayQuestion();
    }, wait);
  }

  function renderPodium() {
    screen = 'podium';
    if (!G) return;
    if (G.mode === 'two') { renderTwoPodium(); return; }
    var win = !!G.win;
    var me = P.blob;
    var them = G.friend;
    var first = win ? me : them;
    var second = win ? them : me;
    var third = thirdPlace();
    var colors = ['#ff8fa8', '#ffb36b', '#ffe58a', '#8fe3c0', '#9fd2ff', '#c9b2ff'];
    var bits = '', n;
    if (win) {
      for (n = 0; n < 36; n++) {
        bits += '<i style="left:' + (2 + (n * 2.7) % 96) + '%;top:' + ((n % 7) * 10) + '%;background:' + colors[n % colors.length] + ';animation-delay:' + (n * 0.03) + 's"></i>';
      }
    }
    var myCar = K.garageOf(family).car;
    var theirCar = oppCarSpec();
    var extraCar = { body: 'muffin_v2', wheels: 'waffle_v1', spoiler: 'lettuce_v1', paint: 'natural', sticker: 'none', trail: 'none' };
    function onstep(place, car, driver) {
      return '<div class="sr-onstep ' + place + '">' + carHtml(car, (!driver || driver === 'sil') ? null : driver, 'pod') + '</div>';
    }
    var msg = win
      ? (G.newBest ? 'New best time! What a race!' : 'You won! What a race!')
      : 'Nice try. You still earned some coins.';
    var chrome = winChrome(win);
    $('#srContent').innerHTML =
      '<div class="sr-podium sr-panel' + (win ? ' celebrate' : '') + '" style="position:relative">' +
        (win ? '<div class="sr-confetti" aria-hidden="true">' + bits + '</div>' : '') +
        chrome.top +
        '<h2 class="sr-title">' + (win ? 'First place!' : 'So close!') + '</h2>' +
        '<div class="sr-podium-art' + (third ? '' : ' two') + '">' +
          '<div class="sr-podium-stage">' +
          '<img class="sr-podium-img" src="' + A.ROOT + 'art/racers/env/podium_v1' + (third ? '' : '_two') + '.png" alt="">' +
          (third ? onstep('third', extraCar, third) : '') +
          onstep('second', win ? theirCar : myCar, second) +
          onstep('first', win ? myCar : theirCar, first) +
          '</div>' +
        '</div>' +
        '<div class="sr-coins-won">' + icon('🪙', 110, 'won') + '<b>+' + G.coins + '</b><span>for the family</span></div>' +
        '<p>' + A.esc(msg) + '</p>' +
        '<div class="sr-actions" style="width:100%">' +
          '<button class="sr-action" id="srAgain">Try again</button>' +
          '<button class="sr-secondary" id="srToTracks">Change track</button>' +
          '<button class="sr-secondary" id="srToGarage">Build your racer</button>' +
          '<button class="sr-secondary" id="srToMenu">Two players</button>' +
          '<button class="sr-secondary" id="srToHome">Home</button>' +
        '</div>' +
        chrome.bot +
      '</div>';
    if (win) A.Audio.sfx('win');
    say(msg, 'chatter');
    $('#srAgain').onclick = function () { beginRace('race'); };
    $('#srToTracks').onclick = function () { renderTrackPicker('race'); };
    $('#srToMenu').onclick = renderTwoPicker;
    $('#srToGarage').onclick = renderGarage;
    $('#srToHome').onclick = home;
    coinsEl();
  }

  function home() {
    if (A.returnFromSecret) return A.returnFromSecret();
    A.Voice.stop();
    persist();
    location.href = A.ROOT + 'index.html?from=game#games';
  }

  $('#srHome').onclick = home;
  $('#srSpeak').onclick = function () {
    if (G && G.mode === 'two') say('Two players. Each of you answers the questions on your side.', 'tap');
    else if (G && G.phase === 'question') sayQuestion();
    else if (screen === 'tracks') say((pending === 'race' && bossTurn() ? 'Boss race! ' : '') + 'Pick a track.', 'tap');
    else if (screen === 'menu' && bossTurn()) say('Boss race! Tap Race.', 'tap');
    else say('Snack Racers. Race your food car.', 'tap');
  };
  headerIcons();
  if (A.HowTo) A.HowTo.button('racers', '#srHome');

  window.addEventListener('resize', function () {
    if (screen === 'intro') layoutIntro();
    /* A race opened upright must switch to the oval as soon as the window turns sideways. */
    /* KG-95: an upright phone is covered by the turn screen; keep the sideways race (and a running cutaway) as it was underneath. */
    var phoneUpright = racersPhone() && !isLand();
    if (!phoneUpright && screen === 'race' && G && G.mode !== 'two' && G.track === 'picnic') {
      var showingOval = !!document.querySelector('#srContent .sr-oval');
      if (showingOval !== !!ovOn()) {
        var active = document.activeElement;
        var focusI = active && active.classList.contains('sr-choice') ? active.getAttribute('data-i') : null;
        renderRace();
        if (focusI !== null) {
          var focused = document.querySelector('#srContent .sr-choice[data-i="' + focusI + '"]');
          if (focused) focused.focus({ preventScroll: true });
        }
      }
    }
    fitTrack(); fitQuestionCard();
  });

  window.__racers = {
    family: family, stats: stats,
    get G() { return G; },
    renderMenu: renderMenu, renderGarage: renderGarage, renderRace: renderRace, renderPodium: renderPodium,
    beginRace: beginRace, beginTwoRace: beginTwoRace, pickChoice: pickChoice, pickTwoChoice: pickTwoChoice,
    renderIntro: renderIntro, wantIntro: wantIntro, INTRO: INTRO, layoutIntro: layoutIntro,
    atFinish: atFinish, FINISH_AT: FINISH_AT,
    renderTwoPicker: renderTwoPicker,
    showQuestion: function () { if (G) { G.phase = 'question'; renderRace(); } },
    setObstacle: function (id) { if (G) { G.obstacle = id || 'tomato'; G.boss = true; G.phase = 'question'; renderRace(); } },
    setPlace: function (player, opp) {
      if (!G) return;
      G.playerDist = player;
      if (opp != null) G.oppDist = opp;
      renderRace();
    },
    gotoPodium: function (win) {
      if (!G) G = K.startRace(P, family, { mode: 'friend', now: Date.now() });
      G.phase = 'podium'; G.win = win !== false; G.place = G.win ? 1 : 2; G.coins = G.coins || 8; G.friend = G.friend || 'apple';
      renderPodium();
    },
    buy: function (kind, id) { var r = K.buy(family, kind, id); persist(); coinsEl(); return r; }
  };

  (A.HowTo && A.HowTo.first ? A.HowTo.first('racers') : Promise.resolve()).then(function () {
    if (params.get('mode') === 'two') {
      P2 = resolveP2(params.get('p2'));
      if (P2) beginTwoRace(P2);
      else renderTwoPicker();
      return;
    }
    // instant-start-1209: straight into a race on the last track used (first track the first time); ?menu=1 opens the Racers home
    if (params.get('menu') === '1') renderMenu(); else beginRace('race');
  });
})(window.Arcade);
