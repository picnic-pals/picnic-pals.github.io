// Picnic Pals: play layer for the practice lessons (Math Picnic, Word Picnic, Grade 3 Trails).
// Adds a reacting buddy (the player's own friend) and a picnic basket that fills with snacks on right answers.
// It only WATCHES the lesson dialogs (MutationObserver). It never changes lesson logic, scoring, saves or answers.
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
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Grade 3: read Codex's saved trail record. Its own progress report calls a successful delayed check
  // "a correct return without help", so a lesson with at least one such check (checks >= 1) shows the ribbon.
  function grade3Mastered(p, name) {
    var units = A.ThirdUnits || [];
    for (var i = 0; i < units.length; i++) {
      if (units[i].name === name) {
        var s = p && p.third && p.third.units && p.third.units[units[i].id];
        return !!(s && s.checks >= 1);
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
    this.buddy.addEventListener('click', function () { self.repeat(); self.react('happy', 'I\'m here!', 1400); });
    this.place();
    this.face('happy');
    this.paintBasket();
  }
  Strip.prototype.place = function () {
    var d = this.d;
    var header = d.querySelector(':scope > header');
    // On the Math Picnic lesson menu the strip sits inside the header row, so every lesson button stays in view.
    var onMenu = this.activity === 'math' && d.querySelector('footer.topics');
    var shortLand = this.activity !== 'grade3' && window.innerHeight <= 620 && (window.innerWidth > window.innerHeight || window.innerHeight <= 500);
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
    var t = this.promptText();
    if (t && A.Voice && A.Voice.say) { try { A.Voice.say([{ text: t }]); } catch (e) {} }
  };
  Strip.prototype.promptText = function () {
    var d = this.d;
    if (this.activity === 'grade3') {
      var ask = d.querySelector('.ask');
      return ask ? ask.textContent.trim() : (d.querySelector('h2') || {}).textContent || '';
    }
    var p = d.querySelector(':scope > p');
    return p ? p.textContent.trim() : '';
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
    this.react('cheering', 'You did it!', 1800);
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
    var end = document.createElement('div');
    end.className = 'ppPacked';
    end.setAttribute('role', 'status');
    end.setAttribute('aria-label', 'Picnic packed!');
    var spread = '';
    for (var i = 0; i < GOAL; i++) spread += '<img src="' + snackUrl() + '" alt="">';
    end.innerHTML = '<div class="ppPackedCard"><div class="ppPackedFriend" aria-hidden="true">' + friendSvg('cheering') + '</div>' +
      '<h3>Picnic packed!</h3><div class="ppSpread" aria-hidden="true">' + spread + '</div><div class="ppPackedBadge"></div>' +
      '<button type="button" class="ppKeep primary">Keep playing</button></div>';
    var lesson = this.currentLesson();
    if (lesson && mastered(lesson) === true) end.querySelector('.ppPackedBadge').appendChild(ribbon('Mastered'));
    // Show the celebration inside the card, above the lesson buttons, so every lesson control stays usable.
    var anchor = this.activity === 'grade3' ? this.d.querySelector('.trailBody') : this.d.querySelector(':scope > footer');
    if (anchor) anchor.before(end); else this.d.appendChild(end);
    try { end.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    if (!reduced()) confetti(end);
    if (A.Audio && A.Audio.sfx) { try { A.Audio.sfx('yay'); } catch (e) {} }
    var keep = end.querySelector('.ppKeep');
    keep.addEventListener('click', function () { self.hidePacked(); });
    try { keep.focus({ preventScroll: true }); } catch (e) {}
    if (A.Voice && A.Voice.say) { try { A.Voice.say([{ text: 'Picnic packed!' }]); } catch (e) {} }
  };
  Strip.prototype.hidePacked = function () {
    var end = this.d.querySelector(':scope > .ppPacked');
    if (end) end.remove();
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

  // ---------- reading lesson state (no changes to lesson code) ----------
  function labels(list) { return Array.prototype.map.call(list, function (b) { return b.textContent.trim(); }); }
  function readMath(s) {
    var d = s.d, h2 = d.querySelector('h2');
    var title = h2 ? h2.textContent.trim() : '';
    if (title === 'Math Picnic' || d.querySelector('footer.topics')) return { mode: 'menu' };
    var p = (d.querySelector(':scope > p') || {}).textContent || '';
    p = p.trim();
    var foot = labels(d.querySelectorAll('footer button'));
    var choices = d.querySelectorAll('footer button.choice').length;
    var ask = '';
    if (choices) ask = /^What does .* tell us/.test(p) ? 'meaning' : 'number';
    var done = foot.some(function (t) { return t === 'Try on my own' || t === 'Play again' || t === 'Another problem'; });
    return { mode: 'lesson', title: title, p: p, ask: ask, done: done, retry: foot.indexOf('Back to the pitch') >= 0 };
  }
  function readWord(s) {
    var d = s.d;
    var p = ((d.querySelector(':scope > p') || {}).textContent || '').trim();
    var foot = labels(d.querySelectorAll('footer button'));
    if (foot.indexOf('Next word') >= 0) return { mode: 'correct', p: p };
    if (d.querySelector('section.parts')) return { mode: 'sounds', p: p };
    if (/^Check the /.test(p)) return { mode: 'miss', p: p };
    return { mode: 'challenge', p: p };
  }
  function readGrade3(s) {
    var d = s.d;
    var fb = d.querySelector('.trailBody .explain[aria-live]');
    var h = d.querySelector('.trailBody h2');
    var title = h ? h.textContent.trim() : '';
    if (!fb) return { mode: 'page', title: title };
    var t = fb.textContent.trim();
    if (/^You got it\./.test(t)) return { mode: 'correct', title: title };
    if (/^Let.s work it out\./.test(t)) return { mode: 'miss', title: title };
    return { mode: 'question', title: title };
  }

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
    if (s.activity === 'math') {
      var m = readMath(s);
      if (m.mode === 'menu') { s.mode = 'menu'; s.ask = ''; decorateMathMenu(s.d); return; }
      if (m.retry) { s.mode = 'retry'; return; }
      if (m.ask) { // a question is on screen
        if (s.ask === m.ask && s.prompt !== m.p) s.miss(); // same question, new hint text = a miss
        s.ask = m.ask; s.prompt = m.p; s.mode = 'ask';
        return;
      }
      if (m.done && s.ask) s.correct();
      s.ask = ''; s.mode = 'lesson';
      return;
    }
    if (s.activity === 'word') {
      var w = readWord(s);
      if (w.mode === 'correct' && s.mode !== 'correct') s.correct();
      else if (w.mode === 'miss' && s.prompt !== w.p) s.miss();
      else if (w.mode === 'miss' && s.mode !== 'miss') s.miss();
      s.mode = w.mode; s.prompt = w.p;
      return;
    }
    var g = readGrade3(s);
    if (g.mode === 'correct' && s.mode !== 'correct') s.correct();
    if (g.mode === 'miss' && s.mode !== 'miss') s.miss();
    s.mode = g.mode;
    decorateGrade3Map(s.d);
  }

  function decorateMathMenu(d) {
    d.querySelectorAll('footer.topics button').forEach(function (b) {
      var name = (b.childNodes[b.childNodes.length - 1].textContent || '').trim();
      var want = mastered({ activity: 'math', name: name }) === true;
      var has = b.querySelector(':scope > .ppRibbon');
      if (want && !has) b.appendChild(ribbon('Mastered'));
      if (!want && has) has.remove();
    });
  }
  function decorateGrade3Map(d) {
    d.querySelectorAll('.trailGrid button').forEach(function (b) {
      var first = b.childNodes[0];
      var txt = first && first.nodeType === 3 ? first.textContent.trim() : '';
      var m = /^\d+ · (.+)$/.exec(txt);
      if (!m) return;
      var want = mastered({ activity: 'grade3', name: m[1] }) === true;
      var has = b.querySelector(':scope > .ppRibbon');
      if (want && !has) b.appendChild(ribbon('Mastered'));
      if (!want && has) has.remove();
    });
  }

  var strips = new WeakMap();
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
  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === 'DIALOG' && DIALOGS[node.id]) attach(node);
    if (node.querySelectorAll) node.querySelectorAll('dialog').forEach(function (d) { if (DIALOGS[d.id]) attach(d); });
  }
  new MutationObserver(function (muts) {
    muts.forEach(function (mu) { mu.addedNodes.forEach(scan); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan(document.body);

  A.PicnicPal = {
    GOAL: GOAL,
    setMasteryProvider: function (fn) { provider = typeof fn === 'function' ? fn : null; document.querySelectorAll('dialog').forEach(function (d) { if (strips.has(d)) schedule(d); }); },
    mastered: mastered
  };
})(window.Arcade);
