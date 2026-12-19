/* Picnic Pals — the sticker book ("Look What I Can Do!"): which stickers a player has earned. Logic only; the pages are drawn by bookui.js.
   v1 (design: _design/rewards-scrapbook-1205.md, locked art: art/stickerbook/):
   - 3 subject trails (Math 13, Reading 7, Our World 6 skill stickers) plus the Story page (7 boss stickers, one per world boss).
   - A skill sticker is earned after ABOUT 3-4 good rounds of work in that skill group (a round = one finished round, a Story stop, a
     game round; 5+ answers, 70%+ right), or at once when a skill of the group is mastered by real play. Free Play and Story both count.
     Logging in, opening, or a placed (skipped) skill earns nothing. A miss never takes a sticker away: stickers only get added.
   - A boss sticker is added the first time that world's boss is beaten (Story2.bossBeaten), once.
   - A group whose skills were all placed (the player started past them) is "skipped": it shows nothing on the trail, no sticker.
   - Old saves: p.book is made from the skill history and boss data the first time it is needed, silently (no popups). p.stickers is
     never touched; the old stickers stay on the "First Stickers" page.
   State: p.book = { v, got: {id: time}, ev: {group: good rounds}, tmp: {group: [right, wrong]}, unseen: {id: 1}, touch: {group: 'YYYY-MM-DD'}, hint: {group: day} }. */
(function (A) {
  'use strict';
  var C = A.Curriculum;
  function sk(s) { return s.split(' ').filter(Boolean); }
  /* groups, in trail order (art/stickerbook/page_*.json spots). need = good rounds; skills = curriculum skill ids; gens = Munch lane
     generators (munch-lanes.js); lib = Munch library board id pattern. */
  var PAGES = [
    { id: 'math', title: 'Math', groups: [
      { id: 'count_10', name: 'Count to 10', need: 3, skills: sk('t_count3 t_count5 count10 pk_count10 counting_visual_p') },
      { id: 'count_20', name: 'Count to 20 and 30', need: 3, skills: sk('pk_count20 pk_numid20 pk_next20 pk_before20 pk_count30 pk_next30') },
      { id: 'more_fewer', name: 'More and fewer', need: 3, skills: sk('pk_more1 pk_less1 pk_compare pk_more1_30') },
      { id: 'make_10', name: 'Make 10', need: 3, skills: sk('pk_make5 make10 a_mk10') },
      { id: 'add_10', name: 'Add to 10', need: 4, skills: sk('add10 a_dbl a_ndbl a_ten missing') },
      { id: 'add_20', name: 'Add to 20', need: 4, skills: sk('a_9 a_8 a_mix wordprob') },
      { id: 'add_big', name: 'Add bigger numbers', need: 4, skills: sk('a2_add a2_regroup'), gens: sk('a30 a40 a60') },
      { id: 'sub_10', name: 'Take away to 10', need: 4, skills: sk('sub10 s_10 s_teen1 s_teen10') },
      { id: 'sub_20', name: 'Take away to 20', need: 4, skills: sk('s_noX s_split s_think s_mix') },
      { id: 'sub_big', name: 'Take away bigger numbers', need: 4, skills: sk('s2_sub s2_regroup'), gens: sk('s30 s40 s60') },
      { id: 'place_value', name: 'Place value', need: 4, skills: sk('teen pv_tens pv_compare pv_ten_more pv_hto pv_cmp3') },
      { id: 'patterns', name: 'Number patterns', need: 4, skills: sk('evenodd skip_count arrays g2_mu') },
      { id: 'time_money', name: 'Time and money', need: 4, skills: sk('time_hour_half time_5min coin_values money_coins') }] },
    { id: 'reading', title: 'Reading', groups: [
      { id: 'letters', name: 'Letters', need: 3, skills: sk('letters tp_letters') },
      { id: 'beg_sounds', name: 'Beginning sounds', need: 3, skills: sk('begsound') },
      { id: 'rhymes', name: 'Rhymes', need: 3, skills: sk('rhymes') },
      { id: 'sounding_out', name: 'Sounding out words', need: 4, skills: sk('cvc digraph longvowel') },
      { id: 'sight_words', name: 'Sight words', need: 3, skills: sk('sight sight2 sight3') },
      { id: 'word_meanings', name: 'Word meanings', need: 4, skills: sk('opposites nounverb homophones affixes') },
      { id: 'stories', name: 'Reading stories', need: 4, skills: sk('comprehension passages') }] },
    { id: 'world', title: 'Our World', groups: [
      { id: 'colors', name: 'Colors', need: 3, skills: sk('colors tp_colors') },
      { id: 'shapes', name: 'Shapes', need: 3, skills: sk('shapes'), gens: sk('sh_round sh_three sh_four sh_straight sh_five sh_six') },
      { id: 'animals', name: 'Animals', need: 3, skills: sk('tp_animals') },
      { id: 'seasons', name: 'Seasons and weather', need: 3, skills: sk('tp_seasons') },
      { id: 'science', name: 'Science', need: 3, skills: [], lib: /-sci-/ },
      { id: 'community', name: 'Our community', need: 3, skills: [], lib: /-soc-/ }] },
    { id: 'story', title: 'Story', boss: true, groups: [
      { id: 'boss_bramble', name: 'Bramble', place: 0 }, { id: 'boss_zest', name: 'Zest', place: 1 }, { id: 'boss_tower', name: 'Tower', place: 2 },
      { id: 'boss_knot', name: 'Knot', place: 3 }, { id: 'boss_flapjack', name: 'Flapjack', place: 4 }, { id: 'boss_rindy', name: 'Rindy', place: 5 },
      { id: 'boss_crumble', name: 'Crumble', place: 6 }] }
  ];
  var BY = {}, SKILL_G = {}, GEN_G = {}, PAGE_OF = {};
  PAGES.forEach(function (pg) { pg.groups.forEach(function (g) { g.page = pg.id; g.boss = !!pg.boss; BY[g.id] = g; PAGE_OF[g.id] = pg.id;
    (g.skills || []).forEach(function (s) { SKILL_G[s] = g.id; }); (g.gens || []).forEach(function (s) { GEN_G[s] = g.id; }); }); });
  var MIN_ANS = 5, MIN_ACC = .7;
  var LEGACY_KEEP = /^(tiny_|hoops_|moon_)/;   // the toddler's Tiny Picnic stickers are still earned (the toddler has no skills to show) and live on "First Stickers"; hoops1211: the Spelling Basketball round sticker (hoops_1) is earned the same way; moon-1215: the Moon Picnic place stickers (moon_moon, moon_mars) too

  function today() { return A.today ? A.today() : new Date().toISOString().slice(0, 10); }
  function bk(p) { var b = p.book; if (!b || b.v !== 1) { b = p.book = { v: 1, got: {}, ev: {}, tmp: {}, unseen: {}, touch: {}, hint: {}, boot: 0 }; } ['got', 'ev', 'tmp', 'unseen', 'touch', 'hint'].forEach(function (k) { if (!b[k]) b[k] = {}; }); return b; }
  function skState(p, id) { return p && p.skills && p.skills[id] || null; }
  function isMastered(p, id) { var s = skState(p, id); return !!(s && s.status === 'mastered' && !s.placed); }
  function isPlaced(p, id) { var s = skState(p, id); return !!(s && s.status === 'mastered' && s.placed); }
  function activeSkills(g) { return (g.skills || []).filter(function (id) { return !C || !C.byId || C.byId[id]; }); }
  function histGood(s) {
    var n = 0; ((s && s.hist) || []).forEach(function (h) { var t = (h.c || 0) + (h.w || 0); if (!h.r && t >= 4 && h.c / t >= MIN_ACC) n++; }); return n;
  }
  // did the player earn this sticker from the evidence so far (without counting what is waiting in tmp)?
  function evidenceOk(p, g) {
    if (g.boss) return bossBeaten(p, g);
    var b = bk(p);
    if ((b.ev[g.id] || 0) >= g.need) return true;
    return (g.skills || []).some(function (id) { return isMastered(p, id); });
  }
  function bossBeaten(p, g) {
    try { return !!(A.Story2 && A.Story2.bossBeaten && A.Story2.bossBeaten(p, g.place)); } catch (e) { return false; }
  }
  function skipped(p, g) {
    if (g.boss) return false; var ids = activeSkills(g).filter(function (id) { return !/^tp_/.test(id); });   // topic ladders have no placement
    return ids.length > 0 && ids.every(function (id) { return isPlaced(p, id); });
  }
  /* first time for this profile: make the book from what the player has already done (silent: no unseen flags, no toast) */
  function backfill(p) {
    var b = bk(p); if (b.boot) return; b.boot = 1;
    PAGES.forEach(function (pg) { pg.groups.forEach(function (g) {
      if (g.boss) { if (bossBeaten(p, g) && !b.got[g.id]) b.got[g.id] = Date.now(); return; }
      var n = 0; activeSkills(g).forEach(function (id) { n += histGood(skState(p, id)); });
      if (n > (b.ev[g.id] || 0)) b.ev[g.id] = n;
      if (!b.got[g.id] && evidenceOk(p, g)) b.got[g.id] = Date.now();
    }); });
  }
  function ensure(p) { if (!p || p.guest) return null; var b = bk(p); backfill(p); return b; }

  /* ---------- evidence: every answer on a skill (all games) lands in tmp; check() turns 5+ answers at 70%+ into one good round ---------- */
  function add(p, gid, ok) {
    if (!gid || !BY[gid] || BY[gid].boss) return; var b = bk(p), t = b.tmp[gid] || (b.tmp[gid] = [0, 0]); t[ok ? 0 : 1]++;
  }
  function tally(p, sid, ok, opt) {
    if (!p || p.guest || !sid || (opt && (opt.review || opt.retry || opt.untouched))) return; add(p, SKILL_G[sid], ok);
  }
  /* Munch boards that are not the round's own skill (library science / social studies boards, new add/subtract and shape generators) */
  function munchBoard(p, R, ok) {
    if (!p || p.guest || !R) return; var g = null;
    if (R.lib) { for (var k in BY) if (BY[k].lib && BY[k].lib.test(R.lib)) { g = k; break; } }
    if (!g && R.deckKind && GEN_G[R.deckKind]) g = GEN_G[R.deckKind];
    if (g) add(p, g, ok);
  }
  function flush(p) {
    var b = bk(p), d = today(), res = [];
    Object.keys(b.tmp).forEach(function (gid) {
      var t = b.tmp[gid], n = t[0] + t[1]; if (n < MIN_ANS) return;
      if (t[0] / n >= MIN_ACC) { b.ev[gid] = (b.ev[gid] || 0) + 1; b.touch[gid] = d; res.push(gid); }
      delete b.tmp[gid];
    });
    return res;
  }

  /* ---------- check: called at the end of a round (Rewards.check) and when the hub opens ---------- */
  var lastHint = null;
  function check(p) {
    lastHint = null;
    if (!p || p.guest) return [];
    var b = ensure(p), touched = flush(p), out = [];
    PAGES.forEach(function (pg) { pg.groups.forEach(function (g) {
      if (b.got[g.id]) return;
      if (evidenceOk(p, g)) { b.got[g.id] = Date.now(); b.unseen[g.id] = 1; out.push({ kind: 'book', id: g.id, page: pg.id, tier: 'book', boss: !!g.boss }); }
    }); });
    if (!out.length) {   // gentle hint: this round got a group to one round away from its sticker (once a day per group)
      for (var i = 0; i < touched.length; i++) { var g = BY[touched[i]];
        if (g && !b.got[g.id] && !g.boss && (b.ev[g.id] || 0) === g.need - 1 && b.hint[g.id] !== today() && !skipped(p, g)) { b.hint[g.id] = today(); lastHint = g.id; break; } }
    }
    return out;
  }

  /* ---------- the picture of one page ---------- */
  function view(p, pageId) {
    var pg = PAGES.filter(function (x) { return x.id === pageId; })[0]; if (!pg) return null;
    var b = ensure(p) || bk(p), spots = [], nextIdx = -1;
    pg.groups.forEach(function (g, i) {
      var st = b.got[g.id] ? 'earned' : skipped(p, g) ? 'skipped' : 'open';
      if (st === 'open' && nextIdx < 0) nextIdx = i;
      spots.push({ index: i, id: g.id, name: g.name, state: st, at: b.got[g.id] || 0, fresh: !!b.unseen[g.id] });
    });
    var faint = [], j;
    if (nextIdx >= 0) { for (j = nextIdx + 1; j < spots.length && faint.length < 2; j++) if (spots[j].state === 'open') faint.push(j); }
    return { id: pg.id, title: pg.title, boss: !!pg.boss, spots: spots, next: nextIdx, faint: faint, earned: spots.filter(function (s) { return s.state === 'earned'; }).length };
  }
  function pages() { return PAGES.map(function (x) { return { id: x.id, title: x.title }; }); }
  function unseenCount(p) { var b = p && p.book; return b && b.unseen ? Object.keys(b.unseen).length + Object.keys(b.unseenOld || {}).length : 0; }
  // opening a page: returns the ids that were new (for the "sticks on" animation) and clears their flags
  function markSeen(p, pageId) {
    var b = bk(p), ids = [];
    Object.keys(b.unseen).forEach(function (id) { if (PAGE_OF[id] === pageId) { ids.push(id); delete b.unseen[id]; } });
    return ids;
  }
  // the toddler's old stickers: note a newly earned one so the hub shows the dot, then the First Stickers page clears it
  function noteOld(p, stickerId) { var b = bk(p); (b.unseenOld || (b.unseenOld = {}))[stickerId] = 1; }
  function markOldSeen(p) { var b = bk(p), ids = Object.keys(b.unseenOld || {}); b.unseenOld = {}; return ids; }
  function nameOf(id) { return BY[id] ? BY[id].name : id; }
  function pageOf(id) { return PAGE_OF[id] || null; }
  // wrap the one place every game records an answer
  if (C && C.recordAnswer && !C.recordAnswer._book) {
    var baseRec = C.recordAnswer;
    C.recordAnswer = function (p, id, ok, opt) { var out = baseRec.apply(this, arguments); try { tally(p, id, !!ok, opt); } catch (e) { if (A.debug) console.warn(e); } return out; };
    C.recordAnswer._book = 1;
  }
  A.Book = { PAGES: PAGES, byId: BY, ensure: ensure, check: check, view: view, pages: pages, tally: tally, munchBoard: munchBoard, unseenCount: unseenCount, markSeen: markSeen,
    noteOld: noteOld, markOldSeen: markOldSeen, nameOf: nameOf, pageOf: pageOf, legacyKeep: LEGACY_KEEP, hint: function () { return lastHint; }, hintText: function () { return lastHint ? '1 more round to your next sticker' : ''; },
    flush: flush, _evidenceOk: evidenceOk, _skipped: skipped, MIN_ANS: MIN_ANS, MIN_ACC: MIN_ACC };
})(window.Arcade);
