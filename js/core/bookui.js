/* Picnic Pals — the sticker book screen ("Look What I Can Do!"): cover, three skill trails, the Story page, a grown-ups page and the
   old stickers. Locked art in art/stickerbook/, layout numbers in js/core/book-data.js (copied from page_*.json / cover.json /
   marker.json). Every position is a percentage of the 1200x1600 page, so the page scales with CSS only. The player's name and
   character come from the active profile when the page is drawn (nothing is baked into the art). */
(function (A) {
  'use strict';
  var BD = A.BookData, B = A.Book, ART = function (n) { return (A.ROOT || '') + 'art/stickerbook/' + n; };
  if (!BD || !B) return;
  var W = 1200, H = 1600, DOG = 170, DOG_CLIP = Math.round(DOG * .82);
  var root, box, spreadEl, bar, p, cur = 0, seq = [], busy = false, ro = null, startX = null;
  function esc(s) { return A.esc ? A.esc(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(x, total) { return (x / total * 100).toFixed(3) + '%'; }
  function img(src1, src2, alt, cls, extra) { return '<img class="' + (cls || '') + '" src="' + ART(src1) + '" srcset="' + ART(src1) + ' 1x, ' + ART(src2) + ' 2x" alt="' + esc(alt || '') + '" draggable="false"' + (extra || '') + '>'; }
  function rot(i) { return [-3, 2, -2, 4, -4, 1, 3, -1][i % 8]; }

  /* ---------- the player's picture: the active friend, in a circle (cover window and the "You are here" marker) ---------- */
  function face(prof) { try { return A.Blobs.forProfile(prof, { held: 'none', expr: 'happy' }); } catch (e) { return ''; } }

  /* ---------- pages ---------- */
  function pageShell(id, inner, cls) { return '<div class="bk-page ' + (cls || '') + '" data-page="' + id + '">' + inner + '</div>'; }
  function coverPage() {
    var c = BD.cover, w = c.window, name = (p && p.name) || '', fs = name.length > 10 ? Math.max(.042, .078 * 10 / name.length) : .078;
    var d = w.character_safe_diameter, nt = c.name_text_box, tt = c.title_area_box;
    return pageShell('cover',
      '<img class="bg" src="' + ART('cover_front_1x.webp') + '" srcset="' + ART('cover_front_1x.webp') + ' 600w, ' + ART('cover_front.webp') + ' 1200w" sizes="(min-width:1px) 50vw" alt="" draggable="false">' +
      '<div class="bk-covertitle" style="left:' + pct(tt[0], W) + ';top:' + pct(tt[1], H) + ';width:' + pct(tt[2] - tt[0], W) + ';height:' + pct(tt[3] - tt[1], H) + '">Look What<br>I Can Do!</div>' +
      '<div class="bk-face" style="left:' + pct(w.center[0] - d / 2, W) + ';top:' + pct(w.center[1] - d / 2, H) + ';width:' + pct(d, W) + ';height:' + pct(d, H) + '"><div class="bk-facein">' + face(p) + '</div></div>' +
      '<div class="bk-name" style="left:' + pct(nt[0], W) + ';top:' + pct(nt[1], H) + ';width:' + pct(nt[2] - nt[0], W) + ';height:' + pct(nt[3] - nt[1], H) + ';font-size:calc(var(--pw) * ' + fs + ')">' + esc(name) + '</div>', 'cover');
  }
  function backPage() { return pageShell('back', '<img class="bg" src="' + ART('cover_back_1x.webp') + '" srcset="' + ART('cover_back_1x.webp') + ' 600w, ' + ART('cover_back.webp') + ' 1200w" sizes="(min-width:1px) 50vw" alt="" draggable="false">', 'cover'); }
  function trailPage(id, fresh) {
    var v = B.view(p, id), L = BD.pages[id], s = '', mk = BD.marker, story = id === 'story';
    s += '<img class="bg" src="' + ART('page_' + id + '_1x.webp') + '" srcset="' + ART('page_' + id + '_1x.webp') + ' 600w, ' + ART('page_' + id + '.webp') + ' 1200w" sizes="(min-width:1px) 50vw" alt="" draggable="false">';
    s += '<div class="bk-title" style="left:' + pct(L.title[0], W) + ';top:' + pct(L.title[1], H) + ';width:' + pct(L.title[2] - L.title[0], W) + ';height:' + pct(L.title[3] - L.title[1], H) + '">' + esc(v.title) + '</div>';
    var sp = L.stickerPx;
    v.spots.forEach(function (st, i) {
      var P0 = L.spots[i], at = 'left:' + pct(P0.x, W) + ';top:' + pct(P0.y, H) + ';width:' + pct(sp, W);
      if (st.state === 'earned') {
        s += '<button type="button" class="bk-stk' + (st.fresh && fresh ? ' fresh' : '') + '" data-id="' + st.id + '" data-name="' + esc(st.name) + '" aria-label="' + esc(st.name) + '" style="' + at + ';--r:' + rot(i) + 'deg">' +
          img('stickers/' + st.id + '_1x.webp', 'stickers/' + st.id + '.webp', '', 'stk', '') + '</button>';
      } else if (st.state === 'open' && !story) {
        if (i === v.next) s += '<div class="bk-empty" style="' + at + '">' + img('empty_spot_1x.webp', 'empty_spot.webp', '', 'es') + '</div>';
        else if (v.faint.indexOf(i) >= 0) s += '<div class="bk-empty faint" style="' + at + '">' + img('empty_spot_faint_1x.webp', 'empty_spot_faint.webp', '', 'es') + '</div>';
      }
    });
    if (v.next >= 0) {   // "You are here": the tip of the pin touches the next empty spot; the player's face sits in the cream circle
      var P1 = L.spots[v.next], sc = L.markerPx / 512, mx = P1.x - mk.tip[0] * sc, my = P1.y + L.tip[1] - mk.tip[1] * sc, pc = mk.portrait_circle, rr = pc.safe_radius;
      s += '<div class="bk-marker" aria-hidden="true" style="left:' + pct(mx, W) + ';top:' + pct(my, H) + ';width:' + pct(L.markerPx, W) + '">' +
        '<div class="bk-mface" style="left:' + pct(pc.center[0] - rr, 512) + ';top:' + pct(pc.center[1] - rr, 512) + ';width:' + pct(rr * 2, 512) + ';height:' + pct(rr * 2, 512) + '"><div class="bk-facein">' + face(p) + '</div></div>' +
        img('marker_here_1x.webp', 'marker_here.webp', '', 'mk') + '</div>';
    }
    return pageShell(id, s, 'trail ' + id);
  }
  function grownPage() {
    return pageShell('grown', '<div class="bk-paper"><h2 class="bk-ptitle">For grown-ups</h2><div class="bk-gbody" id="bkGrown"><p class="bk-gnote">Plain details about what has been learned. A grown-up question first.</p><button type="button" class="bk-gbtn" id="bkGrownBtn">Show details</button></div></div>', 'paper');
  }
  function firstPage() {
    var R = A.Rewards, ids = Object.keys((p && p.stickers) || {}).filter(function (id) { return R && R.stickerById[id]; });
    var h = '<div class="bk-paper"><h2 class="bk-ptitle">First Stickers</h2><div class="bk-old">';
    ids.forEach(function (id, i) { var s = R.stickerById[id];
      const rounds=id==='hoops_1'?p.games?.hoops?.rounds:0;
      const repeats=rounds>1?' ×'+rounds:'';
      h += '<div class="bk-oldstk" style="--r:' + rot(i) + 'deg" data-name="' + esc(s.name) + '"><span>' + R.stickerSVG(s.art) + '</span><b>' + esc(s.name) + repeats + '</b></div>'; });
    return pageShell('first', h + '</div></div>', 'paper');
  }
  function hasOld() { return !!(p && p.stickers && Object.keys(p.stickers).length); }
  function pageList() { var l = ['cover', 'math', 'reading', 'world', 'story', 'grown']; if (hasOld()) l.push('first'); l.push('back'); return l; }
  function drawPage(id, fresh) {
    if (id === 'cover') return coverPage(); if (id === 'back') return backPage(); if (id === 'grown') return grownPage(); if (id === 'first') return firstPage();
    return trailPage(id, fresh);
  }

  /* ---------- the spread: one page in portrait, two in landscape (cover and back alone) ---------- */
  function landscape() { return document.documentElement.dataset.stage === 'landscape'; }
  function spreads() {
    var l = pageList(), out = [[l[0]]], rest = l.slice(1), i; for (i = 0; i < rest.length; i += 2) out.push(rest.slice(i, i + 2)); return out;
  }
  function seqNow() { return landscape() ? spreads() : pageList().map(function (x) { return [x]; }); }
  function indexOfPage(id) { var s = seqNow(), i; for (i = 0; i < s.length; i++) if (s[i].indexOf(id) >= 0) return i; return 0; }
  function sizeBox() {
    if (!box) return null; var aw = box.clientWidth, ah = box.clientHeight; if (!aw || !ah) return null;
    var n = seq[cur] ? seq[cur].length : 1, ph = Math.min(ah, aw / n / (W / H)); ph = Math.floor(ph); var pw = Math.floor(ph * W / H);
    return { pw: pw, ph: ph };
  }
  function build(idx, fresh) {
    var pgs = seq[idx], el = document.createElement('div'); el.className = 'bk-spread' + (pgs.length === 1 ? ' one' : ''); el.innerHTML = pgs.map(function (id) { return drawPage(id, fresh); }).join('');
    // dog-ear: the last page of the spread folds its top-right corner (tap = next page)
    if (idx < seq.length - 1) {
      var last = el.lastElementChild; last.classList.add('dog'); last.style.clipPath = 'polygon(0 0, calc(100% - ' + pct(DOG_CLIP, W) + ') 0, 100% ' + pct(DOG_CLIP, H) + ', 100% 100%, 0 100%)';
      var d = document.createElement('button'); d.type = 'button'; d.className = 'bk-dogear'; d.setAttribute('aria-label', 'Next page'); d.style.width = pct(DOG, W);
      d.innerHTML = '<img src="' + ART('page_dogear.webp') + '" alt="" draggable="false">'; d.addEventListener('click', function () { turn(1); }); last.appendChild(d);
    }
    return el;
  }
  function layout(el) {
    var s = sizeBox(); if (!s || !el) return;
    el.style.setProperty('--pw', s.pw + 'px'); Array.prototype.forEach.call(el.querySelectorAll('.bk-page'), function (pg) { pg.style.width = s.pw + 'px'; pg.style.height = s.ph + 'px'; pg.style.setProperty('--pw', s.pw + 'px'); });
  }
  function wire(el) {
    Array.prototype.forEach.call(el.querySelectorAll('.bk-stk, .bk-oldstk'), function (b) {
      b.addEventListener('click', function () { A.Audio.sfx('pop'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); if (A.Voice) A.Voice.say([{ text: b.getAttribute('data-name') || '' }]); });
    });
    var gb = el.querySelector('#bkGrownBtn'); if (gb) gb.addEventListener('click', function () { A.UI.gate().then(function (ok) { if (ok) grownDetails(el); }); });
  }
  function grownDetails(el) {
    var T = el.querySelector('#bkGrown'); if (!T) return; var week = Date.now() - 7 * 864e5, h = '';
    B.pages().forEach(function (pg) {
      var v = B.view(p, pg.id), done = v.spots.filter(function (s) { return s.state === 'earned'; }), nx = v.spots[v.next];
      var wk = done.filter(function (s) { return s.at > week; }).map(function (s) { return s.name; });
      var sk = v.spots.filter(function (s) { return s.state === 'skipped'; }).length;
      h += '<h3>' + esc(pg.title) + '</h3><p>' + (pg.id === 'story' ? done.length + ' of ' + v.spots.length + ' bosses beaten' : done.length + ' of ' + (v.spots.length - sk) + ' stickers' + (sk ? ' (' + sk + ' skipped: started past them)' : '')) +
        (nx ? '. Next: ' + esc(nx.name) : '. All done.') + (wk.length ? '<br>This week: ' + esc(wk.join(', ')) : '') + '</p>';
    });
    var days = A.Rewards && A.Rewards.stats ? A.Rewards.stats(p).weekDays : 0;
    h += '<h3>This week</h3><p>' + days + ' play day' + (days === 1 ? '' : 's') + '. Stickers come from real practice (about 3 to 4 good rounds in a skill) and the first win over each Story boss. Nothing is ever taken away.</p>';
    h += '<button type="button" class="bk-gbtn" id="bkFull">Open full progress</button>';
    T.innerHTML = h; var f = T.querySelector('#bkFull'); if (f) f.addEventListener('click', function () { if (A.Parent && A.Parent.open) A.Parent.open({}); });
  }
  function show(idx, dir, fresh) {
    idx = Math.max(0, Math.min(seq.length - 1, idx)); var old = spreadEl, el = build(idx, true); cur = idx;
    el.classList.add('in-' + (dir || 'none')); box.appendChild(el); layout(el); wire(el);
    if (old) { old.classList.add('out-' + (dir || 'none')); setTimeout(function () { if (old.parentNode) old.remove(); }, dir ? 520 : 0); }
    spreadEl = el; setTimeout(function () { el.classList.remove('in-next', 'in-prev', 'in-none'); }, 520);
    // newly added stickers drop onto their spots when the page is first seen; then they are "seen"
    seq[idx].forEach(function (pid) { if (B.PAGES.some(function (x) { return x.id === pid; })) B.markSeen(p, pid); if (pid === 'first') B.markOldSeen(p); });
    A.Store.save(); renderBar(); updateDot();
  }
  function turn(d) { if (busy) return; var n = cur + d; if (n < 0 || n >= seq.length) return; busy = true; A.Audio.sfx('tap'); show(n, d > 0 ? 'next' : 'prev'); setTimeout(function () { busy = false; }, 480); }
  function renderBar() {
    if (!bar) return; var l = seq[cur], on = function (id) { return l.indexOf(id) >= 0 ? ' on' : ''; };
    var tab = function (id, label) { return '<button type="button" class="bk-tab' + on(id) + '" data-go="' + id + '" aria-label="' + label + '">' + img('tabs/tab_' + id + '_1x.webp', 'tabs/tab_' + id + '.webp', '', 't') + '<span>' + label + '</span></button>'; };
    bar.innerHTML = '<button type="button" class="bk-arrow prev" data-turn="-1" aria-label="Previous page"' + (cur === 0 ? ' disabled' : '') + '><i></i></button>' +
      tab('math', 'Math') + tab('reading', 'Reading') + tab('world', 'Our World') + tab('story', 'Story') +
      '<button type="button" class="bk-arrow next" data-turn="1" aria-label="Next page"' + (cur >= seq.length - 1 ? ' disabled' : '') + '><i></i></button>';
    Array.prototype.forEach.call(bar.querySelectorAll('[data-turn]'), function (b) { b.addEventListener('click', function () { turn(+b.getAttribute('data-turn')); }); });
    Array.prototype.forEach.call(bar.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-go')); }); });
  }
  function go(id) { var i = indexOfPage(id); if (i === cur && spreadEl) return; A.Audio.sfx('tap'); show(i, i > cur ? 'next' : 'prev'); }
  function updateDot() {
    var btn = document.getElementById('stickBtn'); if (!btn) return; var n = B.unseenCount(A.Store.active()), d = btn.querySelector('.bkdot');
    if (n && !d) { d = document.createElement('i'); d.className = 'bkdot'; d.setAttribute('aria-hidden', 'true'); btn.appendChild(d); } else if (!n && d) d.remove();
  }
  function relayout() { seq = seqNow(); if (cur >= seq.length) cur = seq.length - 1; if (!spreadEl) return; var pid = spreadEl.querySelector('.bk-page') && spreadEl.querySelector('.bk-page').dataset.page; var i = pid ? indexOfPage(pid) : cur; if (i !== cur || (spreadEl.children.length !== (seq[i] || []).length)) { cur = i; var old = spreadEl; spreadEl = build(cur, false); box.appendChild(spreadEl); old.remove(); wire(spreadEl); renderBar(); } layout(spreadEl); }

  function render(prof, startPage) {
    p = prof || A.Store.active(); root = document.getElementById('bk'); if (!root || !p) return;
    B.check(p); A.Store.save();
    root.innerHTML = '<div class="bk-box" id="bkBox"></div><div class="bk-bar" id="bkBar"></div>';
    box = document.getElementById('bkBox'); bar = document.getElementById('bkBar'); spreadEl = null; busy = false;
    seq = seqNow(); cur = startPage ? indexOfPage(startPage) : 0;
    // layout needs the screen to be visible: wait a frame
    var go0 = function () { if (!box.clientWidth) return requestAnimationFrame(go0); show(cur, null); };
    requestAnimationFrame(go0);
    if (!ro && window.ResizeObserver) { ro = new ResizeObserver(function () { relayout(); }); ro.observe(root); }
    box.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    box.addEventListener('pointerup', function (e) { if (startX == null) return; var dx = e.clientX - startX; startX = null; if (Math.abs(dx) > 70) turn(dx < 0 ? 1 : -1); });
  }
  window.addEventListener('resize', function () { if (root && root.offsetParent) relayout(); });
  A.BookUI = { render: render, go: go, turn: turn, updateDot: updateDot, state: function () { return { cur: cur, seq: seq, page: seq[cur] }; } };
})(window.Arcade);
