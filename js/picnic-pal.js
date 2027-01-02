// Picnic Pals: play layer for the practice lessons (Math Picnic, Word Picnic, Grade 3 Trails).
// Adds a reacting buddy (the player's own friend) and a picnic basket that fills with snacks on right answers.
// Lesson events trigger reactions. Observers handle layout only. It never changes lesson logic, scoring, saves or answers.
// A miss never removes a snack. No stars or stickers are awarded here.
(function (A) {
  'use strict';
  if (!A || !window.MutationObserver) return;
  var GOAL = 5;
  var ROOT = A.ROOT || '';
  var DIALOGS = { makeTen: 'math', wordPicnic: 'word', third: 'grade3' };

  // Optional mastery source. Codex owns mastery; this layer only reads.
  // A provider returns true (mastered), false (not yet) or null (no signal for this lesson).
  // lesson = { activity: 'math'|'word'|'grade3', name: <lesson title shown to the kid> }
  var provider = null;

  function profile() { try { return A.Store && A.Store.active ? A.Store.active() : null; } catch (e) { return null; } }
  function shortScreen() { return window.innerHeight <= 620 && (window.innerWidth > window.innerHeight || window.innerHeight <= 500); }
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Three distinct independent solves and a successful delayed review since the last miss/help.
  function grade3Mastered(p, name) {
    var units = A.ThirdUnits || [];
    for (var i = 0; i < units.length; i++) {
      if (units[i].name === name) {
        var s = p && p.third && p.third.units && p.third.units[units[i].id];
        return !!(s && s.seen?.length >= 3 && s.streak >= 1 && !s.support);
      }
    }
    return null;
  }
  function mastered(lesson) {
    var p = profile();
    if (provider) { try { var v = provider(p, lesson); if (v === true || v === false) return v; } catch (e) {} }
    if (lesson.activity === 'grade3') return grade3Mastered(p, lesson.name);
    return null; // Math Picnic and Word Picnic keep no mastery record today.
  }

  function friendSvg(expr) {
    var p = profile();
    try {
      if (p && p.blob && A.Blobs.forProfile) return A.Blobs.forProfile(p, { expr: expr });
      return A.Blobs.svg({ blob: 'strawberry', expr: expr });
    } catch (e) { return ''; }
  }
  // Light confetti that stays near the edges so it never covers the friend or the words.
  function confetti(host) {
    var cols = ['#ff7aa2', '#ffd34d', '#6fd3b4', '#9d8cf0', '#ff9f5a'];
    for (var i = 0; i < 22; i++) {
      var c = document.createElement('i');
      c.className = 'ppConfetti';
      c.setAttribute('aria-hidden', 'true');
      var side = i % 2 ? 1 : 0;
      c.style.left = (side ? 62 + Math.random() * 34 : 4 + Math.random() * 34) + '%';
      c.style.top = (-6 + Math.random() * 10) + '%';
      c.style.background = cols[i % cols.length];
      c.style.setProperty('--d', (1.6 + Math.random() * 0.8) + 's');
      c.style.setProperty('--r', Math.round(Math.random() * 720 - 360) + 'deg');
      c.style.animationDelay = (Math.random() * 0.4) + 's';
      if (i % 3 === 0) c.style.borderRadius = '50%';
      host.appendChild(c);
    }
  }
  function snackUrl() {
    try { return A.Blobs.art ? A.Blobs.art('strawberry', 'happy', 256) : ROOT + 'assets/picnic/friends/strawberry/happy_256.webp'; }
    catch (e) { return ROOT + 'assets/picnic/friends/strawberry/happy_256.webp'; }
  }
  function ribbon(label) {
    var s = document.createElement('span');
    s.className = 'ppRibbon';
    s.innerHTML = '<svg viewBox="0 0 120 44" aria-hidden="true" focusable="false">' +
      '<path d="M14 30 L4 42 L20 39 L26 44 L30 31 Z" fill="#d94f7a"/>' +
      '<path d="M106 30 L116 42 L100 39 L94 44 L90 31 Z" fill="#d94f7a"/>' +
      '<rect x="10" y="4" width="100" height="28" rx="9" fill="#ff6f9c" stroke="#c93d6b" stroke-width="2.5"/>' +
      '<circle cx="60" cy="18" r="0" fill="none"/></svg>';
    var t = document.createElement('b');
    t.textContent = label || 'Mastered';
    s.appendChild(t);
    return s;
  }

  // ---------- buddy + basket strip ----------
  function Strip(dialog, activity) {
    this.d = dialog; this.activity = activity; this.filled = 0; this.packed = false;
    this.mode = ''; this.prompt = ''; this.busy = false; this.timer = null;
    var bar = document.createElement('div');
    bar.className = 'ppStrip';
    bar.innerHTML = '<button type="button" class="ppBuddy" tabindex="-1" aria-label="Hear it again"><span class="ppBuddyArt" aria-hidden="true"></span><span class="ppBubble" aria-hidden="true" hidden></span></button>' +
      '<div class="ppBasketWrap" role="img" aria-label="Picnic basket: 0 of ' + GOAL + ' snacks">' +
      '<img class="ppBasketArt" src="' + ROOT + 'art/ui/basket-body.webp" alt="" aria-hidden="true"><span class="ppSnacks" aria-hidden="true"></span></div>';
    this.bar = bar;
    this.buddy = bar.querySelector('.ppBuddy');
    this.art = bar.querySelector('.ppBuddyArt');
    this.bubble = bar.querySelector('.ppBubble');
    this.wrap = bar.querySelector('.ppBasketWrap');
    this.snacks = bar.querySelector('.ppSnacks');
    var self = this;
    this.buddy.addEventListener('click', function () { self.repeat(); self.react(A.Blobs.moment((profile() || {}).blob || 'strawberry', 'greet', 'happy'), 'I\'m here!', 1400); });
    this.place();
    this.face(A.Blobs.moment((profile() || {}).blob || 'strawberry', 'greet', 'happy'));
    if (this.expr === 'waving') this.react('waving', '', 1800);
    this.paintBasket();
  }
  Strip.prototype.place = function () {
    var d = this.d;
    var header = d.querySelector(':scope > header');
    // On the Math Picnic lesson menu the strip sits inside the header row, so every lesson button stays in view.
    var onMenu = this.activity === 'math' && d.querySelector('footer.topics');
    var shortLand = (this.activity !== 'grade3' || window.innerWidth >= 540) && window.innerHeight <= 620 && (window.innerWidth > window.innerHeight || window.innerHeight <= 500);
    this.bar.classList.toggle('ppInHeader', !!onMenu);
    this.bar.classList.toggle('ppShort', !onMenu && !!shortLand);
    onMenu = onMenu || shortLand;
    if (onMenu && header) { var close = header.querySelector(':scope > button:last-of-type'); if (this.bar.parentNode !== header || this.bar.nextSibling !== close) header.insertBefore(this.bar, close); return; }
    if (this.bar.parentNode === d && (!header || header.nextSibling === this.bar)) return;
    if (header) header.after(this.bar); else d.prepend(this.bar);
  };
  Strip.prototype.face = function (expr) {
    if (this.expr === expr) return;
    this.expr = expr;
    this.art.innerHTML = friendSvg(expr);
  };
  Strip.prototype.react = function (expr, text, ms) {
    var self = this;
    this.face(expr);
    clearTimeout(this.timer);
    if (text) { this.bubble.textContent = text; this.bubble.hidden = false; } else this.bubble.hidden = true;
    this.buddy.classList.remove('ppHop');
    if ((expr === 'cheering') && !reduced()) { void this.buddy.offsetWidth; this.buddy.classList.add('ppHop'); }
    this.timer = setTimeout(function () {
      self.bubble.hidden = true;
      if (!self.packed) self.face('happy');
    }, ms || 1800);
  };
  Strip.prototype.repeat = function () {
    A.PracticeEvidence?.interrupt();
    var readHelp = this.d.querySelector('[data-read-help]:not([hidden])');
    if (readHelp) { readHelp.click(); return; }
    var t = this.promptText();
    if (t && A.Voice && A.Voice.say) { try { A.Voice.say(A.Voice.lessonParts(t),{kind:'tap',bubble:false}); } catch (e) {} }
  };
  Strip.prototype.promptText = function () {
    var d = this.d;
    if (this.activity === 'grade3') {
      var ask = d.querySelector('.ask');
      return ask ? ask.textContent.trim() : (d.querySelector('h2') || {}).textContent || '';
    }
    var p = d.querySelector(':scope > p');
    return p?.textContent.trim() || d.querySelector('.compareStory')?.lastChild?.textContent || '';
  };
  Strip.prototype.paintBasket = function (pop) {
    var html = '';
    for (var i = 0; i < this.filled; i++) html += '<img class="ppSnack' + (pop && i === this.filled - 1 ? ' ppPop' : '') + '" src="' + snackUrl() + '" alt="">';
    this.snacks.innerHTML = html;
    this.wrap.setAttribute('aria-label', 'Picnic basket: ' + this.filled + ' of ' + GOAL + ' snacks');
  };
  Strip.prototype.correct = function () {
    if (this.packed) return;
    if (this.filled < GOAL) this.filled++;
    this.paintBasket(true);
    this.react(this.filled === 3 ? A.Blobs.moment((profile() || {}).blob || 'strawberry', 'bonus', 'cheering') : 'cheering', 'You did it!', 1800);
    if (this.filled >= GOAL) this.showPacked();
  };
  Strip.prototype.miss = function () {
    this.react('thinking', 'Let\'s look together!', 2200);
    var target = this.activity === 'grade3' ? (this.d.querySelector('.diagram, .passage, .ask')) : this.d.querySelector('.model');
    if (target && this.activity !== 'word') {
      target.classList.remove('ppHint'); void target.offsetWidth; target.classList.add('ppHint');
      setTimeout(function () { target.classList.remove('ppHint'); }, 2400);
    }
  };
  Strip.prototype.showPacked = function () {
    var self = this;
    this.packed = true;
    this.d.classList.add('ppIsPacked');
    var end = document.createElement('div');
    end.className = 'ppPacked';
    end.setAttribute('role', 'status');
    end.setAttribute('aria-label', 'Picnic packed!');
    var spread = '';
    for (var i = 0; i < GOAL; i++) spread += '<img src="' + snackUrl() + '" alt="">';
    end.innerHTML = '<div class="ppPackedCard"><div class="ppPackedFriend" aria-hidden="true">' + friendSvg(A.Blobs.moment((profile() || {}).blob || 'strawberry', 'win', 'cheering')) + '</div>' +
      '<h3>Picnic packed!</h3><div class="ppSpread" aria-hidden="true">' + spread + '</div><div class="ppPackedBadge"></div>' +
      '<button type="button" class="ppKeep primary">Keep playing</button></div>';
    var lesson = this.currentLesson();
    if (lesson && mastered(lesson) === true) end.querySelector('.ppPackedBadge').appendChild(ribbon('Mastered'));
    // Show the celebration inside the card, above the lesson buttons, so every lesson control stays usable.
    var anchor = this.activity === 'grade3' ? this.d.querySelector('.trailBody') : this.d.querySelector(':scope > footer');
    if (anchor) anchor.before(end); else this.d.appendChild(end);
    // Sideways phones: the lesson may have scrolled (Grade 3 scrolls to its feedback), which pushed
    // "Picnic packed!" off the top. Start at the top so the celebration is the first thing seen.
    if (shortScreen()) { try { this.d.scrollTop = 0; } catch (e) {} }
    else {
      try {
        // Only scroll when the celebration or the lesson button under it is out of view, so the header stays put.
        var er = end.getBoundingClientRect(), dr = this.d.getBoundingClientRect();
        var foot = this.activity === 'grade3' ? null : this.d.querySelector(':scope > footer');
        var fb = foot ? foot.getBoundingClientRect().bottom : er.bottom;
        if (fb > dr.bottom + 1 || er.top < dr.top - 1) end.scrollIntoView({ block: 'nearest' });
      } catch (e) {}
    }
    if (!reduced()) confetti(end);
    if (A.Audio && A.Audio.sfx) { try { A.Audio.sfx('yay'); } catch (e) {} }
    var keep = end.querySelector('.ppKeep');
    keep.addEventListener('click', function () { self.hidePacked(); });
    try { keep.focus({ preventScroll: true }); } catch (e) {}
    if (A.Voice && A.Voice.say) { try { A.Voice.say(A.Voice.lessonParts('Picnic packed!')); } catch (e) {} }
  };
  Strip.prototype.hidePacked = function () {
    var end = this.d.querySelector(':scope > .ppPacked');
    if (end) end.remove();
    this.d.classList.remove('ppIsPacked');
    this.packed = false; this.filled = 0;
    this.paintBasket();
    this.face('happy');
    var f = this.d.querySelector('footer button, .trailBody button');
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  };
  Strip.prototype.currentLesson = function () {
    var d = this.d;
    if (this.activity === 'grade3') {
      var h = d.querySelector('.trailBody h2');
      return h ? { activity: 'grade3', name: h.textContent.trim() } : null;
    }
    if (this.activity === 'math') {
      var t = d.querySelector('h2');
      var name = t ? t.textContent.replace(/^\s*‹?\s*/, '').trim() : '';
      return name && name !== 'Math Picnic' ? { activity: 'math', name: name } : null;
    }
    return { activity: 'word', name: 'Word Picnic' };
  };

  // ---------- layout and celebration dismissal only ----------
  function labels(list) { return Array.prototype.map.call(list, function (b) { return b.textContent.trim(); }); }
  function lessonSig(s) {
    var d = s.d;
    var h = d.querySelector('h2');
    var sum = d.querySelector('.sum');
    var foot = d.querySelector('footer');
    var body = s.activity === 'grade3' ? d.querySelector('.trailBody') : null;
    return [h ? h.textContent : '', sum ? sum.textContent : '', foot ? labels(foot.querySelectorAll('button')).join('|') : '', body ? body.textContent.slice(0, 200) : '', s.activity === 'word' ? labels(d.querySelectorAll('footer button, section button')).join('|') : ''].join('#');
  }
  function update(s) {
    if (!s.d.isConnected) return;
    s.place();
    // If the kid moves on with a lesson button instead of "Keep playing", close the celebration and start a new basket.
    if (s.packed) {
      var sig = lessonSig(s);
      if (s.packedSig != null && sig !== s.packedSig) s.hidePacked();
      else if (s.packedSig == null) s.packedSig = sig;
    } else s.packedSig = null;
    // Grade 3 scrolls its feedback into view just after the celebration appears; keep the celebration in view.
    if (s.packed && shortScreen() && s.d.scrollTop !== 0) s.d.scrollTop = 0;
    if (s.activity === 'math') decorateMathMenu(s.d);
    if (s.activity === 'grade3') decorateGrade3Map(s.d);
    try { handsOn(s.d, s.activity); } catch (e) { if (window.console) console.warn('picnic-pal hands', e); }
  }

  function decorateMathMenu(d) {
    d.querySelectorAll('footer.topics button').forEach(function (b) {
      var name = b.dataset.lesson;
      var want = mastered({ activity: 'math', name: name }) === true;
      var has = b.querySelector(':scope > .ppRibbon');
      if (want && !has) b.appendChild(ribbon('Mastered'));
      if (!want && has) has.remove();
    });
  }
  function decorateGrade3Map(d) {
    d.querySelectorAll('.trailGrid button').forEach(function (b) {
      var unit = A.ThirdUnits.find(u=>u.id===b.dataset.unit);
      if (!unit) return;
      var want = mastered({ activity: 'grade3', name: unit.name }) === true;
      var has = b.querySelector(':scope > .ppRibbon');
      if (want && !has) b.appendChild(ribbon('Mastered'));
      if (!want && has) has.remove();
    });
  }


  // ---------- Idea 3: hands-on pieces (tap or drag) ----------
  // Presentation and input only. Every hands-on action presses the lesson's own button for that same step
  // ("Move one", "Count one", a basket in Share equally), so teaching, scoring and records stay exactly as they are.
  // Pieces work by tap (piece then spot, or spot then piece), by drag, by keyboard, with touch or a mouse.
  var handsSel = null; // { d, kind, el }
  function lessonButton(d, label) {
    var list = d.querySelectorAll('footer button');
    for (var i = 0; i < list.length; i++) if (list[i].textContent.trim() === label && !list[i].disabled) return list[i];
    return null;
  }
  function promote(node, label, role) {
    if (!node || node.tagName === 'BUTTON') return node;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = node.className;
    b.setAttribute('aria-label', label);
    b.dataset.ppHands = role;
    node.parentNode.replaceChild(b, node);
    return b;
  }
  function clearSel(d) {
    if (handsSel && handsSel.d === d) handsSel = null;
    d.querySelectorAll('.ppSel').forEach(function (x) { x.classList.remove('ppSel'); x.removeAttribute('aria-pressed'); });
    d.classList.remove('ppHasSel');
  }
  function select(d, el, kind) {
    clearSel(d);
    handsSel = { d: d, kind: kind, el: el };
    el.classList.add('ppSel');
    el.setAttribute('aria-pressed', 'true');
    d.classList.add('ppHasSel');
  }
  function press(btn) {
    if (!btn || !btn.isConnected || btn.disabled) return;
    // Keep keyboard focus inside the lesson: the lesson redraws its picture, which would drop focus to the page.
    var d = btn.closest('dialog');
    var hadFocus = d && d.contains(document.activeElement) && document.activeElement !== document.body;
    var handsFocus = hadFocus && document.activeElement.hasAttribute('data-pp-hands');
    btn.click();
    if (!handsFocus || !d.isConnected) return;
    Promise.resolve().then(function () {
      setTimeout(function () {
        if (d.contains(document.activeElement) && document.activeElement !== d) return;
        var next = d.querySelector('.model [data-pp-hands="piece"], .model [data-pp-hands="tap"], .model button.appleBasket:enabled') ||
          d.querySelector('footer button.primary, footer button');
        if (next) { try { next.focus({ preventScroll: true }); } catch (e) {} }
      }, 0);
    });
  }

  // Make Ten guided: orange dots below the ten-frame move into the empty spaces.
  function handsMakeTen(d) {
    var move = lessonButton(d, 'Move one');
    var model = d.querySelector('.model');
    if (!move || !model) return;
    var frame = model.querySelector('.frame'), pool = model.querySelector('.pool');
    if (!frame || !pool) return;
    model.classList.add('ppHands');
    pool.querySelectorAll('i.orange').forEach(function (dot, i) {
      promote(dot, 'Orange dot ' + (i + 1) + '. Drag it into the frame, or tap it and then tap the frame.', 'piece');
    });
    var spots = frame.querySelectorAll('i:not(.green):not(.orange)');
    spots.forEach(function (spot) { promote(spot, 'Empty space in the ten-frame', 'spot'); });
    frame.dataset.ppDrop = 'frame';
    pool.querySelectorAll('[data-pp-hands="piece"]').forEach(function (piece) {
      if (piece.dataset.ppBound) return;
      piece.dataset.ppBound = '1';
      bindPiece(d, piece, function () { return d.querySelector('.model .frame'); }, function () { return lessonButton(d, 'Move one'); });
    });
    frame.querySelectorAll('[data-pp-hands="spot"]').forEach(function (spot) {
      if (spot.dataset.ppBound) return;
      spot.dataset.ppBound = '1';
      spot.addEventListener('click', function () {
        if (handsSel && handsSel.d === d && handsSel.kind === 'piece') { clearSel(d); press(lessonButton(d, 'Move one')); return; }
        if (handsSel && handsSel.el === spot) { clearSel(d); return; }
        select(d, spot, 'spot');
      });
    });
  }

  // Counting, Number bonds, Subtraction, Doubles, Place value: tapping the dot or space does the lesson's one step.
  var STEP_LESSONS = {
    'Counting': { verb: 'Count one', pick: 'i.orange', label: 'Dot. Tap to count it.' },
    'Number bonds': { verb: 'Fill one', pick: 'i:not(.green):not(.orange)', label: 'Empty space. Tap to fill it.' },
    'Subtraction': { verb: 'Take one', pick: 'i.green', label: 'Dot. Tap to take it away.' },
    'Doubles': { verb: 'Match one', pick: '.pool i:not(.green):not(.orange)', label: 'Empty space. Tap to match one.' },
    'Place value': { verb: 'Add one', pick: '.pool i:not(.green):not(.orange)', label: 'Empty space. Tap to add one.' }
  };
  function handsSteps(d, title) {
    var cfg = STEP_LESSONS[title];
    if (!cfg || !lessonButton(d, cfg.verb)) return;
    var model = d.querySelector('.model');
    if (!model) return;
    model.classList.add('ppHands');
    model.querySelectorAll(cfg.pick).forEach(function (dot) {
      var b = promote(dot, cfg.label, 'tap');
      if (b.dataset.ppBound) return;
      b.dataset.ppBound = '1';
      b.addEventListener('click', function () { press(lessonButton(d, cfg.verb)); });
    });
  }

  // Share equally: an apple to drag into a basket, or tap the apple then a basket. Tapping a basket still works.
  function handsShare(d) {
    var model = d.querySelector('.model');
    if (!model || !lessonButton(d, 'Give one to each')) return;
    var baskets = model.querySelectorAll('button.appleBasket');
    if (!baskets.length) return;
    var cap = model.querySelector('.basketCaption');
    var left = cap ? parseInt(cap.textContent, 10) : 0;
    var tray = model.querySelector('.ppAppleTray');
    if (!tray) {
      tray = document.createElement('div');
      tray.className = 'ppAppleTray';
      var grid = model.querySelector('.basketGrid');
      if (grid) grid.after(tray); else model.appendChild(tray);
    }
    var want = Math.max(1, Math.min(isNaN(left) ? 1 : left, 6));
    while (tray.children.length > want) tray.lastChild.remove();
    while (tray.children.length < want) {
      var apple = document.createElement('button');
      apple.type = 'button';
      apple.className = 'ppApple';
      apple.dataset.ppHands = 'piece';
      apple.setAttribute('aria-label', 'Apple. Drag it into a basket, or tap it and then tap a basket.');
      apple.innerHTML = '<i aria-hidden="true"></i>';
      tray.appendChild(apple);
    }
    model.classList.add('ppHands');
    tray.querySelectorAll('.ppApple').forEach(function (apple) {
      if (apple.dataset.ppBound) return;
      apple.dataset.ppBound = '1';
      bindPiece(d, apple, function (target) {
        var basket = target && target.closest ? target.closest('button.appleBasket') : null;
        return basket;
      }, function (basket) { return basket && !basket.disabled ? basket : null; }, true);
    });
    baskets.forEach(function (basket) {
      basket.dataset.ppDrop = 'basket';
      if (basket.dataset.ppSpotBound) return;
      basket.dataset.ppSpotBound = '1';
      basket.addEventListener('click', function () {
        // The lesson's own handler already gives this basket an apple; just clear any selection.
        if (handsSel && handsSel.d === d) clearSel(d);
      }, true);
    });
  }

  // Pointer drag + tap for a piece. dropZone(target) finds the drop area under a point; action(zone) gives the button to press.
  function bindPiece(d, piece, dropZone, action, zoneIsButton) {
    var start = null, ghost = null, dragging = false, pid = null;
    function zoneAt(x, y) {
      var el = document.elementFromPoint(x, y);
      if (!el) return null;
      if (zoneIsButton) { var bk = el.closest && el.closest('button.appleBasket'); return bk && d.contains(bk) ? bk : null; }
      var f = el.closest && el.closest('.frame');
      return f && d.contains(f) ? f : null;
    }
    function highlight(zone) {
      d.querySelectorAll('.ppOver').forEach(function (x) { if (x !== zone) x.classList.remove('ppOver'); });
      if (zone && !zone.disabled) zone.classList.add('ppOver');
    }
    function endGhost(back) {
      if (!ghost) return;
      var g = ghost; ghost = null;
      if (back && !reduced()) {
        var r = piece.getBoundingClientRect();
        g.style.transition = 'transform .18s ease-out';
        g.style.transform = 'translate(' + (r.left + r.width / 2) + 'px,' + (r.top + r.height / 2) + 'px) scale(.8)';
        setTimeout(function () { g.remove(); }, 190);
      } else g.remove();
    }
    piece.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return;
      start = { x: e.clientX, y: e.clientY }; dragging = false; pid = e.pointerId;
      try { piece.setPointerCapture(pid); } catch (err) {}
    });
    piece.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== pid) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!dragging && Math.hypot(dx, dy) < 8) return;
      if (!dragging) {
        dragging = true;
        piece.classList.add('ppDragging');
        ghost = piece.cloneNode(true);
        ghost.className = piece.className + ' ppGhost';
        ghost.removeAttribute('id');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.tabIndex = -1;
        d.appendChild(ghost);
      }
      e.preventDefault();
      ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) scale(1.15)';
      highlight(zoneAt(e.clientX, e.clientY));
    });
    function finish(e, cancelled) {
      if (!start || (e && e.pointerId !== pid)) return;
      var wasDrag = dragging;
      start = null; dragging = false;
      piece.classList.remove('ppDragging');
      highlight(null);
      if (wasDrag) {
        var zone = cancelled ? null : zoneAt(e.clientX, e.clientY);
        var btn = zone ? action(zone) : null;
        endGhost(!btn);
        piece.dataset.ppSkipClick = '1';
        setTimeout(function () { delete piece.dataset.ppSkipClick; }, 350);
        if (btn) { clearSel(d); press(btn); }
        return;
      }
      endGhost(false);
    }
    piece.addEventListener('pointerup', function (e) { finish(e, false); });
    piece.addEventListener('pointercancel', function (e) { finish(e, true); });
    piece.addEventListener('click', function (e) {
      if (piece.dataset.ppSkipClick) { e.preventDefault(); return; }
      // Keyboard or tap.
      if (zoneIsButton) {
        // Tap an apple: select it, then tap a basket. Tap it again to put it back.
        if (handsSel && handsSel.el === piece) { clearSel(d); return; }
        select(d, piece, 'piece');
        return;
      }
      if (handsSel && handsSel.d === d && handsSel.kind === 'spot') { clearSel(d); press(action(null)); return; }
      if (handsSel && handsSel.el === piece) {
        // Second tap on the same dot: move it, so a plain double tap also works.
        clearSel(d); press(action(null)); return;
      }
      select(d, piece, 'piece');
    });
    // Keyboard on a basket after selecting an apple is the basket's own Enter/click, handled by the lesson.
    piece.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && handsSel && handsSel.el === piece) { clearSel(d); e.stopPropagation(); }
    });
  }

  function handsActive(d) {
    var h = d.querySelector('h2'), title = h ? h.textContent.trim() : '';
    if (d.classList.contains('ppIsPacked')) return false;
    if (lessonButton(d, 'Move one') && d.querySelector('.model .pool') && d.querySelector('.model .frame')) return true;
    if (STEP_LESSONS[title] && lessonButton(d, STEP_LESSONS[title].verb)) return true;
    if (lessonButton(d, 'Give one to each') && d.querySelector('.model button.appleBasket')) return true;
    return false;
  }
  function handsOn(d, activity) {
    if (activity !== 'math' || !d.isConnected) return;
    if (handsSel && handsSel.d === d && !handsSel.el.isConnected) clearSel(d);
    var h = d.querySelector('h2');
    var title = h ? h.textContent.replace(/^\s*\S?\s*/, '').trim() : '';
    title = h ? h.textContent.trim() : '';
    if (d.classList.contains('ppIsPacked')) { clearSel(d); d.querySelector('.model')?.classList.remove('ppHands'); return; }
    var model = d.querySelector('.model');
    // Only touch the picture when something changes, so these layout updates never loop on themselves.
    var sharing = !!lessonButton(d, 'Give one to each') && !!model && !!model.querySelector('button.appleBasket');
    if (model && !sharing) model.querySelector('.ppAppleTray')?.remove();
    if (model && model.classList.contains('ppHands') && !handsActive(d)) model.classList.remove('ppHands');
    handsMakeTen(d);
    handsSteps(d, title);
    handsShare(d);
    // Share equally: a selected apple plus a basket tap is handled by the basket's own click.
    if (handsSel && handsSel.d === d && handsSel.kind === 'spot' && !d.querySelector('.ppSel')) clearSel(d);
  }

  var strips = new WeakMap();
  window.addEventListener("resize",()=>document.querySelectorAll("dialog[open]").forEach(d=>strips.get(d)?.place()));
  var pending = false, queue = [];
  function schedule(d) { if (queue.indexOf(d) < 0) queue.push(d); if (!pending) { pending = true; Promise.resolve().then(flush); } }
  function flush() {
    pending = false;
    var list = queue; queue = [];
    list.forEach(function (d) { var s = strips.get(d); if (s) { try { update(s); } catch (e) { if (window.console) console.warn('picnic-pal', e); } } });
  }
  function attach(d) {
    if (strips.has(d) || !DIALOGS[d.id]) return;
    var s = new Strip(d, DIALOGS[d.id]);
    strips.set(d, s);
    new MutationObserver(function () { schedule(d); }).observe(d, { childList: true, subtree: true, characterData: true });
    schedule(d);
  }
  // The six-word trail is a finite set. Math and Grade 3 practice are open-ended.
  document.addEventListener('picnic:lesson', function (e) {
    var d=e.target, type=e.detail.type;
    if (type==='open') { attach(d); return; }
    var s=strips.get(d);
    if (!s) return;
    if (type==='close') { clearTimeout(s.timer); strips.delete(d); return; }
    if (type==='correct') s.correct();
    if (type==='miss') s.miss();
  });

  A.PicnicPal = {
    GOAL: GOAL,
    setMasteryProvider: function (fn) { provider = typeof fn === 'function' ? fn : null; document.querySelectorAll('dialog').forEach(function (d) { if (strips.has(d)) schedule(d); }); },
    mastered: mastered
  };
})(window.Arcade);
