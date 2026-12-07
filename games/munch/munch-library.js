/* Picnic Munch question library (1129): turns a board from board-library.js into a Munch rule.
   - Each player gets boards for their band only (reading grade setting, then math grade setting, else age via MunchRules.bandOf).
   - Free Play mixes them with the skill boards: never two library boards in a row, never the same board twice in a session.
   - Tiles: single-answer boards show the answer on 1-3 tiles; multi boards up to 8 right tiles (20-tile grid), 3-4 (9-tile
     little grid), scaled for the 24-tile 2-player grid. Right and wrong tiles are distinct items; wrong tiles never repeat.
   - Boards that need sound are skipped when talk / sound is off or the device cannot speak.
   - PreK/K picture boards: hand-drawn picture + word on every tile; boards without enough locked art stay off (art gate below).
     Letters / numbers and K sight words are word-only, as are all 1st/2nd boards. Never emoji.
     Ten-frames (count groups, make 5 / make 10) and the equal-halves shapes are drawn with CSS / inline SVG. */
(function (A) {
  'use strict';
  var LIB = (A.MUNCH_LIBRARY && A.MUNCH_LIBRARY.boards) || [];
  var BY_ID = {}; LIB.forEach(function (b) { BY_ID[b.id] = b; });
  var KEY = 'munchLib1129', MEM = {}, PAGE = {};
  var COLORS = { red: '#ff6b7a', blue: '#5aa9f0', yellow: '#ffd23f', green: '#5fcf86', orange: '#ffa04a', purple: '#b38bff', pink: '#ff9ccf', brown: '#c08a5b' };
  var OBJ_COLORS = ['#ff6b7a', '#5aa9f0', '#ffd23f', '#5fcf86', '#ffa04a', '#b38bff', '#ff9ccf'];
  var uid = 0;

  function esc(s) { return A.esc ? A.esc(String(s)) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { if (A.shuffle) return A.shuffle(a); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a, b) { return A.rnd ? A.rnd(a, b) : a + Math.floor(Math.random() * (b - a + 1)); }
  function keyOf(it) { return typeof it === 'string' ? it : JSON.stringify(it); }
  function uniq(list) { var seen = {}, out = []; (list || []).forEach(function (x) { var k = keyOf(x); if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; }
  function MR() { return A.MunchRules || {}; }

  /* ---------- band ---------- */
  function gradeBand(v) {
    v = String(v == null ? '' : v).toLowerCase();
    if (v === 'pk' || v === 'prek') return 'PreK';
    if (v === 'k') return 'K';
    if (v === '1') return '1';
    if (/^[2-9]$/.test(v)) return '2';
    return null;
  }
  function bandFor(p) {
    var L = (p && p.levels) || {};
    var g = gradeBand(L.reading) || gradeBand(L.math);
    if (g) return g;
    var b = MR().bandOf ? MR().bandOf(p) : 'k';
    return b === 'pk' ? 'PreK' : b === 'k' ? 'K' : b === 'g1' ? '1' : '2';
  }
  // library-1130 art gate: a PreK/K picture board (kind 'pic') plays ONLY its items that have locked hand-drawn art, and is on
  // only when those are enough to fill the grid (1 answer for single boards, 3 for multi, plus enough distinct wrong tiles).
  // Checked at runtime against A.Icons, so a board turns on by itself once its missing art is added to the locked sets.
  // Letter / number (glyph), drawn ten-frame / shape, word-only boards and every 1st / 2nd grade board are not gated.
  var VIEW = {};
  // library-1130 close pairs: items one could pass for the other never share a board. If a wrong-pool item is close to a right
  // answer it is dropped; two close wrong items keep only the first. (Two close RIGHT answers, e.g. hen + goose on a birds board,
  // are both correct, so they may share.)
  var CLOSE = [['ball', 'football', 'marble'], ['lime', 'lemon'], ['sugar cube', 'ice cube'], ['rubber duck', 'duck'], ['hen', 'bird', 'goose'],
    // library-1201
    ['plum', 'purple balloon'], ['strawberry', 'heart'], ['blueberries', 'grapes'], ['cotton candy', 'pink cloud']];
  // same thing in another color: close only off the color boards (on a color board the color IS the question)
  var CLOSE_NONCOLOR = [['red crayon', 'blue crayon', 'purple crayon', 'pink crayon', 'black crayon', 'yellow crayon', 'green crayon', 'orange crayon', 'brown crayon', 'white crayon'],
    ['red balloon', 'blue balloon', 'purple balloon', 'pink balloon', 'yellow balloon', 'green balloon', 'orange balloon', 'white balloon']];
  var NONCOLOR_OF = {}; CLOSE_NONCOLOR.forEach(function (g, i) { g.forEach(function (w) { NONCOLOR_OF[w] = 'nc' + i; }); });
  var CLOSE_OF = {}; CLOSE.forEach(function (g, i) { g.forEach(function (w) { CLOSE_OF[w] = i + 1; }); });
  function closeOf(x, b) {   // an alias and its base word are one item
    if (typeof x !== 'string') return 0; var c = canon(x);
    if (CLOSE_OF[c]) return CLOSE_OF[c];
    if (NONCOLOR_OF[c] && !(b && boardColor(b))) return NONCOLOR_OF[c];
    return '=' + c;
  }
  function isRed(x) { var cs = colorsOf(x); return !!(cs && cs[0] === 'red'); }
  var BASE = {};
  function boardColor(b) { var m = b.label === 'Colors' && /-color-([a-z]+)-/.exec(b.id); return m ? m[1] : null; }
  function colorsOf(word) { var id = artId(word), C = A.ART_COLORS || {}; return id ? C[id] || [] : null; }
  function base(b) {
    if (BASE[b.id]) return BASE[b.id];
    var okG = {}, seen = {}, drop = [], cdrop = [], col = boardColor(b);
    uniq(b.ok).forEach(function (x) { var g = closeOf(x, b); if (g) okG[g] = 1; });
    var no = uniq(b.no).filter(function (x) { var g = closeOf(x, b); if (!g) return true; if (okG[g] || seen[g]) { drop.push(x); return false; } seen[g] = 1; return true; });
    // library-1201: the pink balloon could pass for a red thing: never right vs wrong, and with red wrong tiles it is the one dropped
    var okPB = uniq(b.ok).some(function (x) { return canon(x) === 'pink balloon'; }), okRed = uniq(b.ok).some(isRed);
    var redNo = no.some(function (x) { return canon(x) !== 'pink balloon' && isRed(x); });
    no = no.filter(function (x) {
      if (okPB && canon(x) !== 'pink balloon' && isRed(x)) { drop.push(x); return false; }
      if (canon(x) === 'pink balloon' && (okRed || redNo)) { drop.push(x); return false; }
      return true; });
    // library-1130 color boards: a wrong tile whose drawing visibly contains the board's color stays off (art-colors.js, from the PNGs)
    if (col) no = no.filter(function (x) { var cs = colorsOf(x); if (cs && cs.indexOf(col) >= 0) { cdrop.push(x); return false; } return true; });
    var out = (drop.length || cdrop.length) ? Object.assign({}, b, { no: no, closeDropped: drop, colorDropped: cdrop }) : b;
    if (A.Icons) BASE[b.id] = out;   // the color filter needs the art registry; cache only once it is loaded
    return out;
  }
  function gated(b) { return b.kind === 'pic' && (b.band === 'PreK' || b.band === 'K'); }
  function gateInfo(b, mine, extra) {
    b = base(b);
    var has = function (w) { return typeof w === 'string' && (hasPic(w) || !!(extra && extra[String(w).toLowerCase()])); };
    var ok = uniq(b.ok), no = uniq(b.no), okP = ok.filter(has), noP = no.filter(has);
    var needOk = b.type === 'single' ? 1 : 3, v = { ok: okP, no: noP, type: b.type, max: b.max };
    var M = mine || 9, cap = M <= 9 ? 4 : M < 20 ? Math.max(3, Math.round(8 * M / 20)) : 8;
    var needNo = b.type === 'single' ? Math.max(0, wrongNeed(v, M)) : Math.max(0, M - Math.min(okP.length, cap));   // keeps the right-tile cap (3-4 on 9 tiles)
    return { on: okP.length >= needOk && noP.length >= needNo, okP: okP, noP: noP, needOk: needOk, needNo: needNo,
      missOk: ok.filter(function (w) { return !has(w); }), missNo: no.filter(function (w) { return !has(w); }) };
  }
  function view(b) {
    b = base(b);
    if (!gated(b)) return b;
    if (VIEW[b.id]) return VIEW[b.id];
    var g = gateInfo(b, 9), v = Object.assign({}, b, { ok: g.okP, no: g.noP, gated: true, allOk: b.ok, allNo: b.no });
    if (A.Icons) VIEW[b.id] = v;        // cache only once the art registry is loaded
    return v;
  }
  function isOn(b, mine) { return !gated(b) || gateInfo(b, mine || 9).on; }
  function allFor(band) { return LIB.filter(function (b) { return b.band === band; }); }
  function boardsFor(band, mine) { return allFor(band).filter(function (b) { return isOn(b, mine); }).map(view); }
  function refresh() { VIEW = {}; PIC = {}; BASE = {}; }

  /* ---------- sound ---------- */
  function soundOk(p) {
    var S = A.Store && A.Store.settings;
    if (S && S.voice === false) return false;
    if (A.Talk && A.Talk.mode && A.Talk.mode(p) === 'off') return false;
    if (A.Voice && A.Voice.hasSpeech === false) return false;
    return true;
  }

  /* ---------- session memory (sessionStorage: this tab only) ---------- */
  function mem(p) {
    var id = (p && p.id) || 'anon', all = MEM;
    try { all = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { all = MEM; }
    return { all: all, me: all[id] || (all[id] = { used: [], last: 'skill', subj: '', fam: '' }), id: id };
  }
  function save(m) { MEM = m.all; try { sessionStorage.setItem(KEY, JSON.stringify(m.all)); } catch (e) {} }
  function famOf(id) { return String(id).replace(/-\d+$/, '').split('-').slice(0, 3).join('-'); }

  /* ---------- tiles ---------- */
  function wrongNeed(b, mine) { return b.type === 'single' ? mine - 3 : mine - Math.min(uniq(b.ok).length, 8); }
  function fits(b, mine) { return uniq(b.no).length >= Math.max(0, wrongNeed(b, mine)); }
  // how many right tiles: single 1-3; multi up to 8 on 20 tiles, 3-4 on the 9-tile little grid, scaled to a player's share of 24
  function count(b, mine, little, two, cpb) {
    var oks = uniq(b.ok).length, nos = uniq(b.no).length, n;
    if (b.type === 'single') { n = rnd(2, 3); n = Math.max(n, mine - nos); return Math.min(3, n); }   // 2-3: within the 1-3 rule, never a one-tap board
    var cap = little ? rnd(3, 4) : two ? Math.max(3, Math.round(8 * mine / 20)) : Math.min(8, cpb ? rnd(cpb[0], cpb[1]) : 8);
    n = Math.min(cap, b.max || 8, oks);
    n = Math.max(n, mine - nos);
    return Math.max(1, Math.min(n, oks, mine));
  }
  function pics(b) { return b.kind === 'pic' && (b.band === 'PreK' || b.band === 'K'); }   // glyph / word-only boards never get pictures
  // Library tiles use ONLY the locked hand-drawn picture-word sets (art/icons/picture_words/words, words2 + rhymes).
  // The generic food/animal/scenery icon PNGs are emoji-style, so they are never used here: no art = word only.
  // library-1130 aliases: a library word that uses another word's locked drawing (each checked against the picture).
  // The tile still shows the library word; the close-pair rule treats an alias as its base word.
  var ALIAS = { 'frying pan': 'pan', 'ice cream cone': 'ice cream', 'gold coin': 'coin', 'wooden table': 'table', 'red apple': 'apple',
    'blue cup': 'cup', 'white egg': 'egg', 'glass marble': 'marble', 'baseball cap': 'cap', 'small cactus': 'cactus',
    // library-1201 color pictures (each checked against the drawing)
    'blueberry': 'blueberries', 'purple grapes': 'grapes', 'pink pig': 'pig', 'whale': 'blue whale', 'sand bucket': 'blue bucket' };
  // an alias that must use one exact drawing (the pink color-board pig, not the mostly white words-set pig)
  var ALIAS_ART = { 'pink pig': 'colors.pig' };
  function canon(x) { if (typeof x !== 'string') return x; var k = x.toLowerCase(); return ALIAS[k] || k; }
  // the locked drawing a word uses (words -> rhymes -> words2), or null
  function artId(word) {
    var I = A.Icons; if (!I || !word) return null; var k = String(word).toLowerCase(), w = canon(word);
    if (ALIAS_ART[k] && I.BY_ID && I.BY_ID[ALIAS_ART[k]]) return ALIAS_ART[k];
    return (I.wordId && I.wordId(w)) || (I.rhymeId && I.rhymeId(w)) || (I.word2Id && I.word2Id(w)) || (I.colorArtId && I.colorArtId(w)) || null;
  }
  var CTX = { words: 'words', rhymes: 'rhymes', words2: 'words2', colors: 'colors' };
  function artHtml(word) {
    var I = A.Icons; if (!I || !I.html || !word) return '';
    var id = artId(word); if (!id) return '';
    var ctx = CTX[id.split('.')[0]]; if (!ctx) return '';
    var h = I.html(id, { word: canon(word), size: 64, label: word, decorative: true, fallback: '', cls: 'ea-emo pp-pic', context: ctx });
    if (!h || !/^<img [^>]*src="[^"]*picture_words\/(words|words2|rhymes|colors)\//.test(h) || h.indexOf('data-icon="' + id + '"') < 0) return '';
    return h;
  }
  var PIC = {};   // word -> has locked art (cleared by refresh())
  function hasPic(w) { var k = String(w); if (!(k in PIC)) { var h = !!artHtml(w); if (!A.Icons) return h; PIC[k] = h; } return PIC[k]; }
  function dot(color, img) {
    if (img) return '<i class="bl-d on pic">' + img + '</i>';
    return color ? '<i class="bl-d on" style="--c:' + color + '"></i>' : '<i class="bl-d"></i>';
  }
  function frames(fill) {   // fill: array of up to 20 [color, img] (null = empty)
    var n = fill.length > 10 ? 2 : 1, h = '<span class="bl-tf' + (n > 1 ? ' two' : '') + '" aria-hidden="true">', f, i;
    for (f = 0; f < n; f++) { h += '<span class="bl-fr">'; for (i = f * 10; i < f * 10 + 10; i++) h += fill[i] ? dot(fill[i][0], fill[i][1]) : dot(null); h += '</span>'; }
    return h + '</span>';
  }
  function objColor(o) { var s = 0; for (var i = 0; i < o.length; i++) s = (s * 31 + o.charCodeAt(i)) >>> 0; return OBJ_COLORS[s % OBJ_COLORS.length]; }
  function countTile(it) {
    var img = artHtml(it.object), col = objColor(it.object), fill = [], i, n = Math.max(0, Math.min(20, it.count | 0));
    for (i = 0; i < n; i++) fill.push([col, img]);
    while (fill.length < (n > 10 ? 20 : 10)) fill.push(null);
    return frames(fill);
  }
  function makeTile(it) {
    var c = it.colors || ['red', 'blue'], fill = [], i, tot = it.frame || 10;
    for (i = 0; i < it.a; i++) fill.push([COLORS[c[0]] || c[0], '']);
    for (i = 0; i < it.b; i++) fill.push([COLORS[c[1]] || c[1], '']);
    while (fill.length < tot) fill.push(null);
    return frames(fill);
  }
  var SHAPES = {
    circle: '<circle cx="50" cy="50" r="40"/>', oval: '<ellipse cx="50" cy="50" rx="44" ry="28"/>',
    square: '<rect x="12" y="12" width="76" height="76" rx="3"/>', rectangle: '<rect x="5" y="24" width="90" height="52" rx="3"/>',
    triangle: '<polygon points="50,10 92,88 8,88"/>', diamond: '<polygon points="50,5 88,50 50,95 12,50"/>',
    hexagon: '<polygon points="28,13 72,13 94,50 72,87 28,87 6,50"/>', pentagon: '<polygon points="50,7 93,39 77,90 23,90 7,39"/>',
    heart: '<path d="M50 88 C20 66 6 50 6 32 C6 18 17 9 29 9 C38 9 46 15 50 23 C54 15 62 9 71 9 C83 9 94 18 94 32 C94 50 80 66 50 88 Z"/>',
    star: '<polygon points="50,6 61,38 95,38 67,58 78,91 50,71 22,91 33,58 5,38 39,38"/>'
  };
  function halvesTile(it) {
    var id = 'blh' + (++uid), sh = SHAPES[it.shape] || SHAPES.circle, lines = '';
    String(it.cut || '').split(',').forEach(function (c) {
      var m = /^([vhd])(\d*)$/.exec(c.trim()); if (!m) return;
      var at = +(m[2] || 50);
      if (m[1] === 'v') lines += '<line x1="' + at + '" y1="0" x2="' + at + '" y2="100"/>';
      else if (m[1] === 'h') lines += '<line x1="0" y1="' + at + '" x2="100" y2="' + at + '"/>';
      else lines += '<line x1="12" y1="12" x2="88" y2="88"/>';
    });
    return '<svg class="bl-half" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="' + id + '">' + sh + '</clipPath></defs>' +
      '<g class="bl-sh">' + sh + '</g><g class="bl-cut" clip-path="url(#' + id + ')">' + lines + '</g><g class="bl-ol">' + sh + '</g></svg>';
  }
  function labelOf(it) {
    if (typeof it === 'string') return it;
    if (it.object != null) return it.count + ' ' + it.object + (it.count === 1 ? '' : 's');
    if (it.a != null) { var c = it.colors || ['red', 'blue']; return it.a + ' ' + c[0] + ' and ' + it.b + ' ' + c[1]; }
    if (it.shape) return it.shape + ' cut ' + it.cut;
    return keyOf(it);
  }
  function slug(w) { return String(w).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40); }
  function tile(b, it) {
    var html, name = null, drawn = false;
    if (typeof it === 'string') {
      var img = pics(b) ? artHtml(it) : '';
      if (pics(b) && !img && MR().notePic) MR().notePic(it);
      html = img ? '<span class="ea-pw">' + img + '<small class="picw">' + esc(it) + '</small></span>' : '<span class="ea-word">' + esc(it) + '</span>';
      name = [{ id: 'libw_' + slug(it), text: it }];
    } else if (it.object != null) { html = countTile(it); drawn = true; }
    else if (it.a != null) { html = makeTile(it); drawn = true; }
    else if (it.shape) { html = halvesTile(it); drawn = true; }
    else html = '<span class="ea-word">' + esc(labelOf(it)) + '</span>';
    var c = { label: labelOf(it), html: html, k: keyOf(it), fact: [], lib: true, drawn: drawn };
    if (b.label === 'Colors') c.neutral = true;   // plain cream tile on color boards
    if (name) c.name = name;
    if (!drawn && typeof it === 'string' && it.length >= 12) c.long = true;
    return c;
  }
  function ruleOf(b) {
    var oks = shuffle(uniq(b.ok)), nos = shuffle(uniq(b.no)), gi = 0, bi = 0;
    var words = oks.concat(nos).every(function (x) { return typeof x === 'string'; });
    var part = MR().part ? MR().part('lib_' + b.id, b.prompt) : { id: 'lib_' + b.id, text: b.prompt };
    return {
      lib: b.id, libBoard: b, libBand: b.band, deckKind: 'lib', target: 'lib:' + b.id,
      text: esc(b.prompt), plain: b.prompt, hint: esc(b.hint), say: [part],
      reading: words, sayWord: words, single: b.type === 'single', needsSound: !!b.sound,
      libCount: function (mine, little, two, cpb) { return count(b, mine, little, two, cpb); },
      good: function () { return tile(b, oks[gi++ % oks.length]); },
      bad: function () { return tile(b, nos[bi++ % nos.length]); }
    };
  }

  /* ---------- picking ---------- */
  function eligible(pl, opt) {
    if (!LIB.length || !pl || !pl.round || !pl.P || pl.P.guest) return false;
    var S = A.Store && A.Store.settings; if (S && S.munchLibrary === false) return false;
    var r = pl.round;
    if (r.review || r.testOut || r.placement || r.dropBack || r.check || r.topic || r.challenge || r.hard || r.story || r.tier) return false;
    if (opt && (opt.hard || opt.tier)) return false;
    if (pl.P.math && pl.P.math.pin) return false;      // a grown-up pinned skill stays that skill
    if (A.toddler && A.toddler(pl.P)) return false;
    return true;
  }
  function candidates(p, opt) {
    var band = bandFor(p), snd = soundOk(p), mine = (opt && opt.mine) || 20;
    return boardsFor(band, mine).filter(function (b) { return (!b.sound || snd) && fits(b, mine); });
  }
  function pickBoard(p, opt) {
    var m = mem(p), me = m.me, all = candidates(p, opt);
    if (!all.length) return null;
    var fresh = all.filter(function (b) { return me.used.indexOf(b.id) < 0; });
    if (!fresh.length) { me.used = me.used.slice(-1); fresh = all.filter(function (b) { return me.used.indexOf(b.id) < 0; }); if (!fresh.length) fresh = all; }
    var best = fresh.filter(function (b) { return b.subj !== me.subj && famOf(b.id) !== me.fam; });
    if (!best.length) best = fresh.filter(function (b) { return famOf(b.id) !== me.fam; });
    if (!best.length) best = fresh;
    var b = best[Math.floor(Math.random() * best.length)];
    me.used.push(b.id); me.subj = b.subj; me.fam = famOf(b.id); save(m);
    return b;
  }
  function forcedId() {
    if (window.__munchLibForce) return window.__munchLibForce;
    var m = /[?&]lib=([^&]+)/.exec(location.search || ''); return m ? decodeURIComponent(m[1]) : null;
  }
  // called by MunchRules.ruleFor for every board. Returns a library rule, or null (and remembers a skill board comes next).
  function ruleFor(pl, opt) {
    opt = opt || {};
    var m = mem(pl && pl.P), me = m.me, r = pl && pl.round, f = forcedId(), b = null;
    if (f && r && !r.libForcedDone && BY_ID[f] && isOn(BY_ID[f], opt.mine || 9)) {   // an off picture board is never forced (no text-only tiles)
      r.libForcedDone = true; b = view(BY_ID[f]); }
    else if (eligible(pl, opt) && me.last !== 'lib' && (opt.two ? !!PAGE[m.id] : (r.board || 1) > 1)) { b = opt.two && A.MunchLanes && A.MunchLanes.libNear ? A.MunchLanes.libNear(pl, opt) : undefined; if (b === undefined) b = pickBoard(pl.P, opt); }   // 1205: 2P library boards by lane + difficulty   // 2P: the first round of a visit is always the skill round
    if (!b) PAGE[m.id] = 1;
    m = mem(pl && pl.P); me = m.me;
    me.last = b ? 'lib' : 'skill'; save(m);
    return b ? ruleOf(b) : null;
  }
  /* ---------- steady band (1202): boards of ANY band, served by their difficulty d (games/munch/board-difficulty.js) ---------- */
  function dOf(b) { var D = A.MUNCH_DIFF && A.MUNCH_DIFF.d; return D && D[b.id] != null ? D[b.id] : ({ PreK: 1.1, K: 2.1, '1': 3.0, '2': 4.0 })[b.band]; }
  // every board that can play for this player on this grid (art gate, sound, enough wrong tiles), whatever its band
  function candidatesAll(p, opt) {
    var snd = soundOk(p), mine = (opt && opt.mine) || 20, out = [];
    ['PreK', 'K', '1', '2'].forEach(function (band) { boardsFor(band, mine).forEach(function (b) { if ((!b.sound || snd) && fits(b, mine)) out.push(b); }); });
    return out;
  }
  // pick one of `list` (never twice in a session, a different subject / family from the last when possible) and remember it
  function pickFrom(p, list) {
    var m = mem(p), me = m.me, fresh = list.filter(function (b) { return me.used.indexOf(b.id) < 0; });
    if (!fresh.length) { me.used = me.used.slice(-1); fresh = list.filter(function (b) { return me.used.indexOf(b.id) < 0; }); if (!fresh.length) fresh = list; }
    var best = fresh.filter(function (b) { return b.subj !== me.subj && famOf(b.id) !== me.fam; });
    if (!best.length) best = fresh.filter(function (b) { return famOf(b.id) !== me.fam; });
    if (!best.length) best = fresh;
    var b = best[Math.floor(Math.random() * best.length)];
    me.used.push(b.id); me.subj = b.subj; me.fam = famOf(b.id); me.last = 'lib'; save(m);
    return b;
  }
  function reset() { MEM = {}; PAGE = {}; try { sessionStorage.removeItem(KEY); } catch (e) {} }

  A.MunchLibrary = { dOf: dOf, candidatesAll: candidatesAll, pickFrom: pickFrom, forced: forcedId, boards: LIB, byId: BY_ID, bandFor: bandFor, boardsFor: boardsFor, soundOk: soundOk, candidates: candidates,
    pickBoard: pickBoard, ruleFor: ruleFor, ruleOf: ruleOf, count: count, fits: fits, tile: tile, hasPic: hasPic, labelOf: labelOf, reset: reset, eligible: eligible,
    allFor: allFor, gated: gated, base: base, CLOSE: CLOSE, CLOSE_NONCOLOR: CLOSE_NONCOLOR, ALIAS: ALIAS, ALIAS_ART: ALIAS_ART, closeOf: closeOf, canon: canon, artId: artId, colorsOf: colorsOf, boardColor: boardColor, gateInfo: gateInfo, isOn: isOn, view: view, refresh: refresh };
})(window.Arcade);
