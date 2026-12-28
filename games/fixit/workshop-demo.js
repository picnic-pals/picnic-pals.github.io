/* Fix-It Shop 2.0 — Concept A Sunlit Treehouse Workbench Controller.
   All 6 modes (Repair the Bridge, Gear Trouble, Picnic Power, Wagon Rescue, Bench Plan, Wagon Check)
   across Preschool through Grade 3. Strictly isolated to games/fixit/.
   Preserves existing Fix-It Shop, ?secret=meadow, per-player saves, and window.__workshop API. */
(function (A) {
  'use strict';
  var K = A.FixIt, Pz = A.FixItPuzzles, Hooks = A.FixItWorkshopHooks;
  var $ = A.$, P = A.Store && A.Store.active();
  if (!P || !K || !Pz || !Hooks) return;

  var params = new URLSearchParams(location.search);
  var secret = params.has('secret');
  var direct = params.get('demo') === 'workshop' || params.has('mode');
  var root = $('#fixit');
  if (!root || secret) return;

  var TOOLS = K.TOOL_BY;
  var MOCHI = A.ROOT + 'assets/picnic/friends/mochi/';
  var PAL_ID = (P.blob && typeof P.blob === 'string') ? P.blob : 'mochi';
  var PAL_BASE = A.ROOT + 'assets/picnic/friends/' + PAL_ID + '/';
  var SPEAKER = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 15 H13 L22 7 V33 L13 25 H6 Z" fill="#4a3424"/><path d="M27 13 Q32 20 27 27 M31 9 Q39 20 31 31" fill="none" stroke="#4a3424" stroke-width="3.5" stroke-linecap="round"/></svg>';

  var prog = Hooks.getPlayerProgress(P);
  if (!prog.pending || typeof prog.pending !== 'object') prog.pending = {};
  if (!prog.tier || !Pz.TIER_BY[prog.tier]) {
    prog.tier = Pz.tierFromPlayer(P);
    Hooks.savePlayerProgress();
  }

  var demo = null, currentView = 'hub', timers = [], lastSay = '', runId = 0;
  var winReturn = null, decorSpins = 0;

  /* Active puzzle session state */
  var S = {
    mode: 'hub',
    puzzle: null,
    startedAt: 0,
    hintsUsed: 0,
    retries: 0,
    hintActive: false,
    demoActive: false,
    solved: false,
    animating: false,
    selected: [],
    swState: {},
    slots: [],
    activeTool: null,
    /* Classic Bench Plan & Wagon Check states (preserved for backwards compat) */
    plan: { slots: [null, null, null], state: 'idle', result: null, lit: -1 },
    wagon: { fixed: { nut: false, handle: false, nail: false }, sel: null, state: 'idle', lastFail: null }
  };

  function reducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function isSoundOn() {
    try {
      var g = A.Store && A.Store.get && A.Store.get();
      if (g && g.sound === false) return false;
      if (P && P.sound === false) return false;
    } catch (e) {}
    return true;
  }
  function sfx(name) {
    if (!isSoundOn()) return;
    try { A.Audio.sfx(name); } catch (e) {}
  }
  function say(text, kind) {
    if (!text) return;
    lastSay = text;
    if (!isSoundOn()) return;
    try { A.Voice.say([{ text: text }], { kind: kind || 'tap', bubble: false }); } catch (e) {}
  }
  function later(fn, ms) {
    var id = runId;
    var t = setTimeout(function () { if (id === runId) fn(); }, ms);
    timers.push(t);
    return t;
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; runId++; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function toolImg(id) { return 'art/toolbox/' + id + '.webp'; }
  function word(id) { return TOOLS[id] ? TOOLS[id].word : id; }
  function palImg(pose) { return MOCHI + (pose || 'front') + '_256.webp'; }

  function updateBackdrop() {
    if (!demo) return;
    demo.classList.remove('ws-bg-bridge', 'ws-bg-glow');
    if (currentView === 'bridge') {
      demo.classList.add('ws-bg-bridge');
    } else if (prog.glowMode || prog.streak >= 3) {
      demo.classList.add('ws-bg-glow');
    }
  }

  /* ======================= Entry Button ======================= */
  function addEntry() {
    if ($('#wsEntry')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'wsEntry';
    b.textContent = 'Workshop 2.0';
    b.setAttribute('aria-label', 'Open Fix-It Workshop 2.0');
    b.onclick = function () {
      sfx('tap');
      Hooks.recordMechanical('open_workshop', { mode: 'hub' });
      open('hub');
    };
    root.appendChild(b);
  }

  /* ======================= Shell Open / Close ======================= */
  function open(which) {
    if (!demo) {
      demo = document.createElement('div');
      demo.id = 'wsDemo';
      root.appendChild(demo);
    }
    demo.hidden = false;
    var entry = $('#wsEntry');
    if (entry) entry.hidden = true;
    try { A.Voice.stop(); } catch (e) {}
    show(which || 'hub');
  }

  function close() {
    var hadWin = !!(demo && demo.querySelector('.ws-win'));
    clearTimers();
    try { A.Voice.stop(); } catch (e) {}
    if (demo) demo.hidden = true;
    var entry = $('#wsEntry');
    if (entry) entry.hidden = false;
    if (direct) {
      direct = false;
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    }
    if (hadWin || winReturn) restoreWinFocus(true);
  }

  /* ======================= SVG Helper Artwork ======================= */
  function confettiSvg() {
    var cols = ['#ff8fab', '#ffd23c', '#7fd18f', '#8fd0f0', '#c9a0ff'], out = '<g class="ws-confetti">';
    for (var i = 0; i < 16; i++) {
      var x = 28 + (i * 35) % 540, d = (i % 5) * 0.1;
      out += '<rect x="' + x + '" y="0" width="10" height="14" rx="2" fill="' + cols[i % cols.length] + '" style="animation-delay:' + d + 's"/>';
    }
    return out + '</g>';
  }

  function gearPath(cx, cy, outerR, innerR, teeth) {
    var n = Math.max(6, teeth || 8);
    var step = (Math.PI * 2) / n;
    var d = '';
    for (var i = 0; i < n; i++) {
      var a0 = i * step;
      var a1 = a0 + step * 0.22;
      var a2 = a0 + step * 0.50;
      var a3 = a0 + step * 0.72;
      var p0x = cx + Math.cos(a0) * innerR, p0y = cy + Math.sin(a0) * innerR;
      var p1x = cx + Math.cos(a1) * outerR, p1y = cy + Math.sin(a1) * outerR;
      var p2x = cx + Math.cos(a2) * outerR, p2y = cy + Math.sin(a2) * outerR;
      var p3x = cx + Math.cos(a3) * innerR, p3y = cy + Math.sin(a3) * innerR;
      d += (i === 0 ? 'M' : 'L') + p0x.toFixed(1) + ' ' + p0y.toFixed(1) +
        ' L' + p1x.toFixed(1) + ' ' + p1y.toFixed(1) +
        ' L' + p2x.toFixed(1) + ' ' + p2y.toFixed(1) +
        ' L' + p3x.toFixed(1) + ' ' + p3y.toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  function modeIconSvg(id) {
    if (id === 'bridge') {
      return '<svg class="ws-mode-icon" viewBox="0 0 64 64" aria-hidden="true">' +
        '<path d="M4 46 Q32 36 60 46 L60 58 L4 58 Z" fill="#7ec8e3"/>' +
        '<rect x="6" y="28" width="16" height="12" rx="3" fill="#d89552" stroke="#4a3424" stroke-width="3"/>' +
        '<rect x="42" y="28" width="16" height="12" rx="3" fill="#d89552" stroke="#4a3424" stroke-width="3"/>' +
        '<rect x="23" y="24" width="18" height="12" rx="3" fill="#ffd978" stroke="#4a3424" stroke-width="3" stroke-dasharray="4 3"/>' +
        '<rect x="16" y="10" width="32" height="9" rx="2" fill="#ffe066" stroke="#4a3424" stroke-width="2.5"/>' +
        '</svg>';
    }
    if (id === 'gears') {
      return '<svg class="ws-mode-icon" viewBox="0 0 64 64" aria-hidden="true">' +
        '<path d="' + gearPath(24, 34, 18, 13, 8) + '" fill="#f6c343" stroke="#4a3424" stroke-width="3"/>' +
        '<circle cx="24" cy="34" r="5" fill="#fffdf6" stroke="#4a3424" stroke-width="2.5"/>' +
        '<path d="' + gearPath(46, 22, 13, 9, 6) + '" fill="#6cb8e6" stroke="#4a3424" stroke-width="3"/>' +
        '<circle cx="46" cy="22" r="3.5" fill="#fffdf6" stroke="#4a3424" stroke-width="2.5"/>' +
        '</svg>';
    }
    if (id === 'power') {
      return '<svg class="ws-mode-icon" viewBox="0 0 64 64" aria-hidden="true">' +
        '<circle cx="32" cy="24" r="15" fill="#ffe878" stroke="#4a3424" stroke-width="3"/>' +
        '<rect x="25" y="38" width="14" height="10" rx="3" fill="#c4c4c4" stroke="#4a3424" stroke-width="3"/>' +
        '<path d="M32 14 L27 25 L33 25 L30 34 L38 22 L32 22 Z" fill="#e67e22"/>' +
        '<path d="M10 52 H54" stroke="#58b963" stroke-width="4" stroke-linecap="round"/>' +
        '</svg>';
    }
    if (id === 'rescue') {
      return '<svg class="ws-mode-icon" viewBox="0 0 64 64" aria-hidden="true">' +
        '<rect x="14" y="22" width="38" height="18" rx="5" fill="#e25848" stroke="#4a3424" stroke-width="3"/>' +
        '<circle cx="24" cy="44" r="8" fill="#5b4636" stroke="#4a3424" stroke-width="3"/>' +
        '<circle cx="44" cy="44" r="8" fill="#5b4636" stroke="#4a3424" stroke-width="3"/>' +
        '<path d="M14 28 L6 16" stroke="#4a3424" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="24" cy="44" r="3" fill="#ffd978"/><circle cx="44" cy="44" r="3" fill="#ffd978"/>' +
        '</svg>';
    }
    if (id === 'plan') {
      return '<svg class="ws-mode-icon" viewBox="0 0 64 64" aria-hidden="true">' +
        '<rect x="10" y="26" width="44" height="12" rx="4" fill="#e0a866" stroke="#4a3424" stroke-width="3"/>' +
        '<path d="M16 38 L12 52 M48 38 L52 52" stroke="#4a3424" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="24" y="12" width="16" height="10" rx="3" fill="#ffd978" stroke="#4a3424" stroke-width="2.5"/>' +
        '</svg>';
    }
    return '<svg class="ws-mode-icon" viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle cx="30" cy="30" r="14" fill="#fffdf6" stroke="#4a3424" stroke-width="3.5"/>' +
      '<path d="M40 40 L54 54" stroke="#4a3424" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M24 30 L29 35 L38 24" fill="none" stroke="#4f9e5e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  /* ======================= Solved Counter Helper ======================= */
  function countSolved(modeId, tierId) {
    if (modeId === 'plan' || modeId === 'wagon') {
      return prog.solved[modeId + ':' + tierId] ? '1/1' : '0/1';
    }
    var pool = Pz.getPool(modeId, tierId);
    var done = 0;
    pool.forEach(function (p) { if (prog.solved[p.id]) done++; });
    return done + '/' + pool.length;
  }

  /* ======================= Workshop 2.0 Hub ======================= */
  function renderHub() {
    currentView = 'hub';
    S.mode = 'hub';
    updateBackdrop();
    var tierObj = Pz.TIER_BY[prog.tier] || Pz.TIERS[2];
    var glowOn = !!(prog.glowMode || prog.streak >= 3);

    demo.innerHTML =
      '<div class="ws-top">' +
        '<button type="button" class="ws-back" id="wsClose">Shop</button>' +
        '<div class="ws-top-title">Treehouse Workshop 2.0</div>' +
        '<button type="button" class="ws-streak-badge' + (glowOn ? ' glow-on' : '') + '" id="wsGlowToggle" aria-pressed="' + glowOn + '">' +
          'Streak ' + prog.streak + (glowOn ? ' | Glow' : '') +
        '</button>' +
      '</div>' +
      '<div class="ws-hub">' +
        '<div class="ws-hub-banner">' +
          '<img class="ws-hub-pal" src="' + palImg('happy') + '" alt="Workshop pal">' +
          '<div class="ws-hub-copy">' +
            '<h2>Pick a Repair Job!</h2>' +
            '<p>' + esc(tierObj.label) + ': ' + esc(tierObj.focus) + '</p>' +
          '</div>' +
          '<button type="button" class="ws-decor-gear-btn" id="wsDecorGear" aria-label="Spin workshop gear">' +
            '<svg viewBox="0 0 48 48" aria-hidden="true"><path class="' + (decorSpins > 0 ? 'ws-gear-pop' : 'ws-gear-cw') + '" d="' + gearPath(24, 24, 20, 14, 8) + '" fill="#f5b33d" stroke="#4a3424" stroke-width="3"/><circle cx="24" cy="24" r="6" fill="#fffdf6" stroke="#4a3424" stroke-width="2.5"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="ws-tier-bar" role="radiogroup" aria-label="Grade level">' +
          Pz.TIERS.map(function (t) {
            var on = t.id === prog.tier;
            return '<button type="button" class="ws-tier-btn' + (on ? ' on' : '') + '" data-tier="' + t.id + '" role="radio" aria-checked="' + on + '">' + esc(t.shortLabel) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="ws-mode-grid">' +
          Pz.MODES.map(function (m) {
            return '<button type="button" class="ws-mode-card" data-mode="' + m.id + '">' +
              (m.isNew ? '<span class="ws-mode-new">NEW</span>' : '') +
              modeIconSvg(m.id) +
              '<span class="ws-mode-name">' + esc(m.name) + '</span>' +
              '<span class="ws-mode-tag">' + esc(m.tag) + '</span>' +
              '<span class="ws-mode-prog">' + countSolved(m.id, prog.tier) + ' fixed</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    $('#wsClose').onclick = function () { sfx('tap'); close(); };
    $('#wsGlowToggle').onclick = function () {
      sfx('tap');
      prog.glowMode = !prog.glowMode;
      Hooks.savePlayerProgress();
      Hooks.recordMechanical('toggle_lantern_glow', { mode: 'hub' });
      renderHub();
    };
    $('#wsDecorGear').onclick = function () {
      sfx('tap');
      decorSpins++;
      Hooks.recordMechanical('spin_decor_gear', { mode: 'hub' });
      var path = demo.querySelector('#wsDecorGear path');
      if (path) {
        path.classList.remove('ws-gear-pop');
        void path.getBoundingClientRect();
        path.classList.add('ws-gear-pop');
      }
    };
    demo.querySelectorAll('.ws-tier-btn').forEach(function (btn) {
      btn.onclick = function () {
        sfx('tap');
        prog.tier = btn.getAttribute('data-tier');
        Hooks.savePlayerProgress();
        Hooks.recordMechanical('select_tier', { mode: 'hub', tier: prog.tier });
        renderHub();
      };
    });
    demo.querySelectorAll('.ws-mode-card').forEach(function (card) {
      card.onclick = function () {
        sfx('tap');
        show(card.getAttribute('data-mode'));
      };
    });
  }

  /* ======================= Mode Router ======================= */
  function pickPuzzleForMode(modeId, explicitIndex) {
    var pool = Pz.getPool(modeId, prog.tier);
    if (!pool.length) pool = Pz.getPool(modeId, 'g1');
    var key = modeId + ':' + prog.tier;
    var idx = typeof explicitIndex === 'number' ? explicitIndex : (prog.modeCursor[key] || 0);
    idx = ((idx % pool.length) + pool.length) % pool.length;
    S.index = idx;
    return { puzzle: pool[idx], index: idx, total: pool.length };
  }

  function advanceCursor(modeId) {
    var pool = Pz.getPool(modeId, prog.tier);
    var key = modeId + ':' + prog.tier;
    prog.modeCursor[key] = (S.index + 1) % Math.max(1, pool.length);
  }

  function show(which, opts) {
    var hadWin = !!(demo && demo.querySelector('.ws-win'));
    clearTimers();
    if (!which || which === 'hub') {
      renderHub();
      if (hadWin || winReturn) restoreWinFocus(false);
      return;
    }
    currentView = which;
    S.mode = which;
    S.startedAt = Date.now();

    S.hintActive = false;
    S.solved = false;
    S.animating = false;
    S.selected = [];
    S.slots = [];
    S.swState = {};
    S.activeTool = null;
    S.demoActive = !prog.demosSeen[which] && !reducedMotion();
    if (S.demoActive) {
      prog.demosSeen[which] = true;
      Hooks.savePlayerProgress();
      later(function () {
        if (S.demoActive) {
          S.demoActive = false;
          var db = $('#wsDemoBanner');
          if (db) db.hidden = true;
        }
      }, 2600);
    }
    updateBackdrop();

    var modeMeta = Pz.MODE_BY[which] || { name: 'Workshop' };
    var tierObj = Pz.TIER_BY[prog.tier] || Pz.TIERS[2];
    var subLabel = tierObj.shortLabel;

    if (which === 'bridge' || which === 'gears' || which === 'power' || which === 'rescue') {
      var pick = pickPuzzleForMode(which, opts && opts.index);
      S.puzzle = pick.puzzle;
      subLabel = tierObj.shortLabel + ' ' + (pick.index + 1) + '/' + pick.total;
      if (which === 'power') {
        S.puzzle.switches.forEach(function (sw) { S.swState[sw.id] = !!sw.start; });
      }
      if (which === 'rescue') {
        S.slots = S.puzzle.solution.map(function () { return null; });
      }
    } else if (which === 'plan') {
      S.puzzle = null;
      S.plan = { slots: [null, null, null], state: 'idle', result: null, lit: -1 };
    } else if (which === 'wagon') {
      S.puzzle = null;
      S.wagon = { fixed: { nut: false, handle: false, nail: false }, sel: null, state: 'idle', lastFail: null };
    }

    S.item = S.puzzle ? S.puzzle.id : which;
    // Immediate replays are practice. Allow independent recall on a later day.
    S.replay = A.PracticeEvidence.history(P).some(function (row) {
      return row.game === 'fixit' && row.ok && row.day === A.today() &&
        row.item === A.PracticeEvidence.fingerprint(S.item);
    });
    var pending = prog.pending[S.item] || {};
    S.hintsUsed = pending.hintsUsed || 0;
    S.retries = pending.retries || 0;
    S.hintActive = !!(S.hintsUsed || S.retries);

    demo.innerHTML =
      '<div class="ws-top">' +
        '<button type="button" class="ws-back" id="wsBack">Hub</button>' +
        '<div class="ws-top-title">' + esc(modeMeta.name) + '</div>' +
        '<div class="ws-streak-badge">' + esc(subLabel) + '</div>' +
      '</div>' +
      '<div class="ws-body">' +
        '<div class="ws-stage-col">' +
          '<div class="ws-scene' + (which === 'bridge' ? ' ws-scene-bridge' : '') + '" id="wsScene"></div>' +
        '</div>' +
        '<div class="ws-panel-col">' +
          '<div class="ws-prompt">' +
            '<img class="ws-prompt-pal" id="wsPromptPal" src="' + palImg('front') + '" alt="Workshop pal">' +
            '<div class="ws-ptext" id="wsPrompt"></div>' +
            '<button type="button" class="ws-speak" id="wsSpeak" aria-label="Hear instructions">' + SPEAKER + '</button>' +
          '</div>' +
          '<div class="ws-msg" id="wsMsg" aria-live="polite"></div>' +
          '<div class="ws-controls" id="wsControls"></div>' +
        '</div>' +
      '</div>';

    $('#wsBack').onclick = function () { sfx('tap'); show('hub'); };
    $('#wsSpeak').onclick = function () {
      Hooks.recordMechanical('replay_voice', { mode: which });
      say($('#wsPrompt').textContent, 'tap');
    };

    if (which === 'bridge') renderBridge();
    else if (which === 'gears') renderGears();
    else if (which === 'power') renderPower();
    else if (which === 'rescue') renderRescue();
    else if (which === 'plan') renderPlan();
    else if (which === 'wagon') renderWagon();

    if (hadWin || winReturn) restoreWinFocus(false);
  }

  function setPrompt(text) {
    var el = $('#wsPrompt');
    if (el) el.textContent = text;
  }
  function setPalPose(pose) {
    var el = $('#wsPromptPal');
    if (el) el.src = palImg(pose);
  }
  function setMsg(text, cls) {
    var el = $('#wsMsg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'ws-msg' + (cls ? ' ' + cls : '');
  }

  // Exiting after a hint or wrong submission must not restore first-try credit.
  function support(hint) {
    if (P !== A.Store.active() || S.solved) return;
    if (hint) S.hintsUsed++;
    else {
      if (!S.retries) Hooks.firstMiss({
        playerId: String(P.id), puzzleId: S.item, mode: S.mode, replay: S.replay,
        skillId: S.puzzle ? S.puzzle.skillId : S.mode === 'plan' ? 'fixit:plan:tool_sequence' : 'fixit:wagon:inspect_repair',
        difficulty: S.puzzle ? S.puzzle.difficulty : Pz.TIER_BY[prog.tier].difficulty,
        hintsUsed: S.hintsUsed, retries: 0
      });
      S.retries++;
    }
    prog.pending[S.item] = { hintsUsed: S.hintsUsed, retries: S.retries };
    Hooks.savePlayerProgress();
  }

  function completePuzzle(skillId, puzzleId, difficulty, winText) {
    if (P !== A.Store.active() || S.solved) return;
    delete prog.pending[S.item];
    S.solved = true;
    S.animating = false;
    prog.solved[puzzleId] = true;
    if (S.puzzle) advanceCursor(S.mode);
    prog.streak = (prog.streak || 0) + 1;
    if (prog.streak > (prog.bestStreak || 0)) prog.bestStreak = prog.streak;

    var accuracy = S.retries === 0 ? 1 : (1 / (S.retries + 1));
    Hooks.recordAttempt({
      playerId: String(P.id), replay: S.replay,
      mode: S.mode,
      puzzleId: puzzleId,
      skillId: skillId,
      difficulty: difficulty,
      gradeTier: prog.tier,
      independentAttempt: S.hintsUsed === 0 && S.retries === 0,
      hintsUsed: S.hintsUsed,
      retries: S.retries,
      accuracy: accuracy,
      responseTimeMs: Math.max(100, Date.now() - S.startedAt),
      isAcademic: true
    });

    setPalPose('cheering');
    setMsg(winText, 'good');
    sfx('win');
    say(winText, 'win');
    later(function () {
      showWinDialog(winText, S.mode);
    }, reducedMotion() ? 250 : 950);
  }

  /* =========================================================================
     MODE 1: REPAIR THE BRIDGE
     ========================================================================= */
  function bridgeSvg(view) {
    var p = S.puzzle;
    var filled = view === 'done' || view === 'nailing';
    var glowRuler = S.hintActive || S.demoActive;
    var maxUnits = Math.max(p.gapUnits, 5);
    var gapX = 180, gapW = 240;
    var s = '<svg class="ws-svg" viewBox="0 0 600 320" role="img" aria-label="Meadow brook bridge repair stage">';
    /* Stream & banks */
    s += '<rect x="0" y="210" width="600" height="110" fill="#7ec8e3" opacity=".28"/>';
    s += '<path d="M0 245 Q120 232 240 248 T480 244 T600 248" fill="none" stroke="#c8f0ff" stroke-width="5" stroke-linecap="round"/>';
    s += '<path d="M0 278 Q150 268 300 282 T600 276" fill="none" stroke="#c8f0ff" stroke-width="4" stroke-linecap="round"/>';
    /* Left & right wooden bridge abutments */
    s += '<g stroke="#4a3424" stroke-width="4" stroke-linejoin="round">';
    s += '<rect x="0" y="156" width="180" height="36" rx="6" fill="#c9884a"/>';
    s += '<rect x="420" y="156" width="180" height="36" rx="6" fill="#c9884a"/>';
    s += '<rect x="130" y="192" width="24" height="90" fill="#8c5a2b"/>';
    s += '<rect x="446" y="192" width="24" height="90" fill="#8c5a2b"/>';
    s += '</g>';

    /* Ruler across the gap */
    var ticks = Math.min(p.gapUnits, 12);
    s += '<g class="' + (glowRuler ? 'ws-anim-pulse' : '') + '">';
    s += '<rect x="' + gapX + '" y="200" width="' + gapW + '" height="26" rx="5" fill="' + (glowRuler ? '#fde047' : '#ffe885') + '" stroke="#4a3424" stroke-width="3"/>';
    for (var i = 0; i <= ticks; i++) {
      var tx = gapX + (gapW * i / ticks);
      s += '<line x1="' + tx.toFixed(1) + '" y1="200" x2="' + tx.toFixed(1) + '" y2="' + (i % 2 === 0 ? 214 : 210) + '" stroke="#4a3424" stroke-width="2.5"/>';
    }
    var targetText = p.displayTarget || (p.gapUnits + ' ' + p.unitLabel);
    var gapLabel = 'Gap: ' + targetText;
    var pillW = Math.max(110, Math.round(gapLabel.length * 11.5) + 30);
    s += '<rect class="ws-gap-pill" x="' + (300 - pillW / 2) + '" y="230" width="' + pillW + '" height="30" rx="15" fill="rgba(255,251,240,.88)" stroke="#8c5a2b" stroke-width="2.5"/>';
    s += '<text x="300" y="251" text-anchor="middle" font-size="20" font-weight="900" fill="#3a1f08">' + esc(gapLabel) + '</text>';
    s += '</g>';

    if (!filled) {
      /* Dashed gap outline + preview of selected boards */
      s += '<rect x="' + gapX + '" y="158" width="' + gapW + '" height="32" rx="6" fill="rgba(255,245,214,.45)" stroke="#6b4423" stroke-width="3.5" stroke-dasharray="9 6"/>';
      if (S.selected.length) {
        var curX = gapX + 4;
        var sumLen = 0;
        S.selected.forEach(function (bid) {
          var b = p.boards.find(function (x) { return x.id === bid; });
          if (!b) return;
          sumLen += b.len;
          var bw = Math.min(gapW - 8, Math.max(36, (b.len / p.gapUnits) * (gapW - 8)));
          s += '<rect x="' + curX.toFixed(1) + '" y="160" width="' + bw.toFixed(1) + '" height="28" rx="5" fill="' + b.color + '" stroke="#4a3424" stroke-width="3"/>';
          s += '<text x="' + (curX + bw / 2).toFixed(1) + '" y="179" text-anchor="middle" font-size="13" font-weight="900" fill="#3a1f08">' + esc(b.label) + '</text>';
          curX += bw + 2;
        });
        if (view === 'wrong') {
          var diffMsg = sumLen < p.gapUnits ? 'Too short!' : 'Too long!';
          s += '<text x="300" y="138" text-anchor="middle" font-size="22" font-weight="900" fill="#b3402a">' + diffMsg + '</text>';
        }
      }
      if (S.demoActive) {
        s += '<g class="ws-demo-hand"><circle cx="300" cy="174" r="14" fill="#ffe066" stroke="#4a3424" stroke-width="3"/><text x="300" y="179" text-anchor="middle" font-size="13" font-weight="900" fill="#4a3424">1</text></g>';
      }
    } else {
      /* Fixed bridge plank + animated mallet + cheering pal crossing */
      s += '<rect x="' + gapX + '" y="156" width="' + gapW + '" height="36" rx="6" fill="#f3c684" stroke="#4a3424" stroke-width="4"/>';
      s += '<circle cx="198" cy="174" r="4.5" fill="#555"/><circle cx="402" cy="174" r="4.5" fill="#555"/>';
      if (view === 'nailing') {
        s += '<g class="ws-anim-mallet"><rect x="330" y="96" width="16" height="58" rx="4" fill="#c98a4b" stroke="#4a3424" stroke-width="3"/><rect x="306" y="76" width="64" height="28" rx="6" fill="#8c5a2b" stroke="#4a3424" stroke-width="3"/></g>';
      }
      if (view === 'done') {
        s += '<image class="ws-anim-hop" href="' + palImg('cheering') + '" x="242" y="48" width="116" height="116"/>';
        s += confettiSvg();
      }
    }
    s += '</svg>';
    return s;
  }

  /* Mini wooden plank icon, width proportional to the board length (shared scale per puzzle). */
  function plankIcon(b, maxLen) {
    var len = Math.max(0.5, Number(b.len) || 1);
    var w = Math.round(26 + (len / Math.max(maxLen, len)) * 104);
    var x0 = (140 - w) / 2, x1 = x0 + w, y = 5, h = 26, yb = y + h, ym = y + h / 2;
    var color = b.color || '#d89552';
    var shape = b.shape || 'square';
    var body;
    if (shape === 'round') {
      body = '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"';
    } else if (shape === 'point') {
      var tip = Math.min(13, w / 3);
      body = '<path d="M' + (x0 + 4) + ' ' + y + ' H' + (x1 - tip).toFixed(1) + ' L' + x1 + ' ' + ym + ' L' + (x1 - tip).toFixed(1) + ' ' + yb + ' H' + (x0 + 4) + ' Q' + x0 + ' ' + yb + ' ' + x0 + ' ' + (yb - 4) + ' V' + (y + 4) + ' Q' + x0 + ' ' + y + ' ' + (x0 + 4) + ' ' + y + ' Z"';
    } else if (shape === 'arch') {
      body = '<path d="M' + x0 + ' ' + yb + ' V' + (ym + 2) + ' Q' + x0 + ' ' + y + ' ' + (x0 + 12) + ' ' + y + ' H' + (x1 - 12) + ' Q' + x1 + ' ' + y + ' ' + x1 + ' ' + (ym + 2) + ' V' + yb + ' Z"';
    } else {
      body = '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"';
    }
    body += ' fill="' + color + '" stroke="#4a3424" stroke-width="3" stroke-linejoin="round"/>';
    var grainL = x0 + (shape === 'round' ? 12 : 8), grainR = x1 - (shape === 'round' || shape === 'point' ? 14 : 8);
    var grain = '';
    if (grainR - grainL > 10) {
      grain = '<path d="M' + grainL.toFixed(1) + ' ' + (y + 9) + ' Q' + ((grainL + grainR) / 2).toFixed(1) + ' ' + (y + 6) + ' ' + grainR.toFixed(1) + ' ' + (y + 9) + '" fill="none" stroke="rgba(74,52,36,.35)" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M' + (grainL + 3).toFixed(1) + ' ' + (yb - 7) + ' Q' + ((grainL + grainR) / 2).toFixed(1) + ' ' + (yb - 10) + ' ' + (grainR - 2).toFixed(1) + ' ' + (yb - 7) + '" fill="none" stroke="rgba(74,52,36,.28)" stroke-width="2" stroke-linecap="round"/>';
    }
    var nailX1 = x0 + (shape === 'round' ? h / 2 : 7), nailX2 = x1 - (shape === 'round' ? h / 2 : (shape === 'point' ? 15 : 7));
    var nails = '<circle cx="' + nailX1.toFixed(1) + '" cy="' + ym + '" r="2.6" fill="#5b4636"/>';
    if (nailX2 - nailX1 > 14) nails += '<circle cx="' + nailX2.toFixed(1) + '" cy="' + ym + '" r="2.6" fill="#5b4636"/>';
    return '<svg class="ws-plank-icon" viewBox="0 0 140 36" aria-hidden="true" focusable="false">' + body + grain + nails + '</svg>';
  }

  function renderBridge(view) {
    var p = S.puzzle;
    setPrompt(p.prompt);
    var demoBanner = S.demoActive ? '<div class="ws-demo-banner" id="wsDemoBanner">Pick ' + p.pickCount + ' board' + (p.pickCount > 1 ? 's' : '') + ' to match the ruler!</div>' : '';
    $('#wsScene').innerHTML = demoBanner + bridgeSvg(view || (S.solved ? 'done' : 'idle'));
    if (!view && !S.solved) {
      setMsg(S.hintActive ? p.hint : 'Select ' + p.pickCount + ' board' + (p.pickCount > 1 ? 's' : '') + ', then press Build!', S.hintActive ? 'hint' : '');
    }

    var c = $('#wsControls');
    c.innerHTML =
      '<div class="ws-choices">' +
        (function () {
          var maxLen = p.boards.reduce(function (m, b) { return Math.max(m, Number(b.len) || 1); }, 1);
          return p.boards.map(function (b) {
          var sel = S.selected.indexOf(b.id) >= 0;
          var hintGlow = S.hintActive && p.solution.indexOf(b.id) >= 0 && !sel;
          return '<button type="button" class="ws-choice ws-board-choice' + (sel ? ' sel' : '') + (hintGlow ? ' hint-glow' : '') + '" data-bid="' + b.id + '" aria-label="' + esc(b.label) + '">' +
            plankIcon(b, maxLen) +
            '<span>' + esc(b.label) + '</span>' +
          '</button>';
          }).join('');
        })() +
      '</div>' +
      '<div class="ws-actions">' +
        '<button type="button" class="ws-btn ws-hint-btn" id="wsHintBtn">Hint</button>' +
        '<button type="button" class="ws-btn ws-go" id="wsBridgeGo"' + (S.selected.length !== p.pickCount || S.solved || S.animating ? ' disabled' : '') + '>Build!</button>' +
      '</div>';

    c.querySelectorAll('.ws-choice').forEach(function (btn) {
      btn.onclick = function () {
        if (S.solved || S.animating) return;
        S.demoActive = false;
        sfx('tap');
        var id = btn.getAttribute('data-bid');
        var idx = S.selected.indexOf(id);
        if (idx >= 0) S.selected.splice(idx, 1);
        else {
          if (S.selected.length >= p.pickCount) S.selected.shift();
          S.selected.push(id);
        }
        Hooks.recordMechanical('select_board', { mode: 'bridge' });
        renderBridge('idle');
      };
    });

    $('#wsHintBtn').onclick = function () {
      if (S.solved || S.animating) return;
      sfx('tap');
      support(true);
      S.hintActive = true;
      setMsg(p.hint, 'hint');
      say(p.hint, 'hint');
      renderBridge('idle');
    };

    $('#wsBridgeGo').onclick = function () {
      if (S.solved || S.animating || S.selected.length !== p.pickCount) return;
      var byId = {};
      p.boards.forEach(function (b) { byId[b.id] = b; });
      var sum = 0, shapeOk = true;
      S.selected.forEach(function (bid) {
        var b = byId[bid];
        if (b) {
          sum += b.len;
          if (p.shape && b.shape && b.shape !== p.shape) shapeOk = false;
        }
      });
      if (sum === p.gapUnits && shapeOk) {
        S.animating = true;
        sfx('tap');
        renderBridge('nailing');
        later(function () {
          renderBridge('done');
          completePuzzle(p.skillId, p.id, p.difficulty, 'Bridge repaired! Our Pal crosses safely!');
        }, reducedMotion() ? 150 : 750);
      } else {
        support(false);
        S.hintActive = true;
        sfx('wrong');
        setPalPose('front');
        setMsg(p.hint, 'hint');
        say(p.hint, 'hint');
        renderBridge('wrong');
      }
    };
  }

  /* =========================================================================
     MODE 2: GEAR TROUBLE
     ========================================================================= */
  function gearsSvg(view) {
    var p = S.puzzle;
    var spinning = view === 'done';
    var n = p.train.length;
    var spacing = Math.min(115, 480 / Math.max(2, n));
    var startX = 300 - ((n - 1) * spacing) / 2;
    var chosen = S.selected[0] ? p.choices.find(function (c) { return c.id === S.selected[0]; }) : null;

    var s = '<svg class="ws-svg" viewBox="0 0 600 320" role="img" aria-label="Workshop gear train puzzle">';
    /* Wooden gear board frame */
    s += '<rect x="34" y="54" width="532" height="212" rx="22" fill="#e8c38e" stroke="#4a3424" stroke-width="5"/>';
    s += '<rect x="52" y="72" width="496" height="176" rx="14" fill="#fff7e6" stroke="#b88a4a" stroke-width="3"/>';

    for (var i = 0; i < n; i++) {
      var g = p.train[i];
      var cx = startX + i * spacing;
      var cy = 160;
      var sizeR = (g.size === 'lg' || g.expectSize === 'lg') ? 46 : (g.size === 'sm' || g.expectSize === 'sm') ? 32 : 40;
      if (g.missing && !chosen) {
        var pulseCls = (S.hintActive || S.demoActive) ? ' ws-anim-pulse' : '';
        s += '<g class="' + pulseCls + '">';
        s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy + '" r="' + sizeR + '" fill="rgba(255,224,102,.32)" stroke="' + (g.expectColor || '#d97706') + '" stroke-width="5" stroke-dasharray="8 6"/>';
        s += '<text x="' + cx.toFixed(1) + '" y="' + (cy + 7) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#7c4a12">' + esc(g.expectLabel || '?') + '</text>';
        s += '</g>';
      } else {
        var item = g.missing ? chosen : g;
        var rOut = item.size === 'lg' ? 48 : item.size === 'sm' ? 32 : 40;
        var spinCls = spinning ? (i % 2 === 0 ? 'ws-gear-cw' : 'ws-gear-ccw') : (view === 'wrong' && g.missing ? 'ws-anim-shake' : '');
        s += '<g class="' + spinCls + '">';
        s += '<path d="' + gearPath(cx, cy, rOut, rOut - 9, item.teeth || 8) + '" fill="' + item.color + '" stroke="#4a3424" stroke-width="3.5"/>';
        s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy + '" r="11" fill="#fffdf6" stroke="#4a3424" stroke-width="3"/>';
        s += '</g>';
        s += '<text x="' + cx.toFixed(1) + '" y="' + (cy + rOut + 22) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#4a2a10">' + esc(item.label) + '</text>';
      }
    }

    if (spinning) {
      s += '<image class="ws-anim-hop" href="' + palImg('cheering') + '" x="470" y="18" width="96" height="96"/>';
      s += confettiSvg();
    }
    s += '</svg>';
    return s;
  }

  function renderGears(view) {
    var p = S.puzzle;
    setPrompt(p.prompt);
    var demoBanner = S.demoActive ? '<div class="ws-demo-banner" id="wsDemoBanner">Pick the missing gear to spin the train!</div>' : '';
    $('#wsScene').innerHTML = demoBanner + gearsSvg(view || (S.solved ? 'done' : 'idle'));
    if (!view && !S.solved) {
      setMsg(S.hintActive ? p.hint : 'Tap a gear below to slot it into the machine!', S.hintActive ? 'hint' : '');
    }

    var c = $('#wsControls');
    c.innerHTML =
      '<div class="ws-choices cols-3">' +
        p.choices.map(function (ch) {
          var sel = S.selected[0] === ch.id;
          var hintGlow = S.hintActive && ch.id === p.solution;
          return '<button type="button" class="ws-choice' + (sel ? ' sel' : '') + (hintGlow ? ' hint-glow' : '') + '" data-cid="' + ch.id + '">' +
            '<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><path d="' + gearPath(24, 24, 20, 14, ch.teeth || 8) + '" fill="' + ch.color + '" stroke="#4a3424" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="#fffdf6" stroke="#4a3424" stroke-width="2.5"/></svg>' +
            '<span>' + esc(ch.label) + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-actions">' +
        '<button type="button" class="ws-btn ws-hint-btn" id="wsHintBtn">Hint</button>' +
        '<button type="button" class="ws-btn ws-go" id="wsGearGo"' + (!S.selected.length || S.solved || S.animating ? ' disabled' : '') + '>Spin!</button>' +
      '</div>';

    c.querySelectorAll('.ws-choice').forEach(function (btn) {
      btn.onclick = function () {
        if (S.solved || S.animating) return;
        S.demoActive = false;
        sfx('tap');
        S.selected = [btn.getAttribute('data-cid')];
        Hooks.recordMechanical('preview_gear', { mode: 'gears' });
        renderGears('idle');
      };
    });

    $('#wsHintBtn').onclick = function () {
      if (S.solved || S.animating) return;
      sfx('tap');
      support(true);
      S.hintActive = true;
      setMsg(p.hint, 'hint');
      say(p.hint, 'hint');
      renderGears('idle');
    };

    $('#wsGearGo').onclick = function () {
      if (S.solved || S.animating || !S.selected.length) return;
      if (S.selected[0] === p.solution) {
        renderGears('done');
        completePuzzle(p.skillId, p.id, p.difficulty, 'Click-whirrr! The whole gear train is spinning!');
      } else {
        support(false);
        S.hintActive = true;
        sfx('wrong');
        setMsg(p.hint, 'hint');
        say(p.hint, 'hint');
        renderGears('wrong');
      }
    };
  }

  /* =========================================================================
     MODE 3: PICNIC POWER
     ========================================================================= */
  function powerSvg(view) {
    var p = S.puzzle;
    var lit = view === 'done';
    var hasVolts = typeof p.targetVolts === 'number';
    var curVolts = hasVolts ? Pz.powerVolts(p, S.swState) : 0;

    var s = '<svg class="ws-svg" viewBox="0 0 600 320" role="img" aria-label="Picnic Power circuit switchboard">';
    /* Switchboard wood panel */
    s += '<rect x="30" y="34" width="540" height="252" rx="22" fill="#5c4230" stroke="#362216" stroke-width="5"/>';
    s += '<rect x="46" y="50" width="508" height="220" rx="14" fill="#3a2a20" stroke="#8c6239" stroke-width="3"/>';

    /* Battery pack on left */
    s += '<rect x="66" y="114" width="76" height="92" rx="10" fill="#f6c343" stroke="#261810" stroke-width="4"/>';
    s += '<rect x="86" y="102" width="36" height="12" rx="3" fill="#c4c4c4" stroke="#261810" stroke-width="3"/>';
    s += '<text x="104" y="156" text-anchor="middle" font-size="14" font-weight="900" fill="#3a1f08">POWER</text>';
    s += '<text x="104" y="178" text-anchor="middle" font-size="13" font-weight="900" fill="#3a1f08">' + (hasVolts ? (curVolts + '/' + p.targetVolts + 'V') : 'CELL') + '</text>';

    /* Wires + switch nodes */
    var swCount = p.switches.length;
    for (var i = 0; i < swCount; i++) {
      var sw = p.switches[i];
      var on = !!S.swState[sw.id];
      var wy = swCount === 1 ? 148 : (swCount === 2 ? (108 + i * 80) : (86 + i * 54));
      var wireColor = on ? '#ffe066' : '#736257';
      s += '<path d="M142 160 L210 ' + wy + ' L370 ' + wy + ' L434 160" fill="none" stroke="' + wireColor + '" stroke-width="' + (on ? 7 : 4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<rect x="234" y="' + (wy - 18) + '" width="112" height="36" rx="10" fill="' + (on ? sw.color : '#594a40') + '" stroke="#261810" stroke-width="3"/>';
      s += '<text x="290" y="' + (wy + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (on ? '#2b1808' : '#e6d8c8') + '">' + esc(sw.id + ': ' + (on ? 'ON' : 'OFF')) + '</text>';
    }

    /* Logic / Target badge */
    s += '<rect x="150" y="230" width="300" height="30" rx="10" fill="#fff3c4" stroke="#4a3424" stroke-width="2.5"/>';
    s += '<text x="300" y="250" text-anchor="middle" font-size="13" font-weight="900" fill="#3a1f08">' + esc(p.logicLabel || p.targetDesc) + '</text>';

    /* Fairy Lantern Bulb on right */
    if (lit) {
      s += '<circle cx="484" cy="154" r="54" fill="rgba(255, 224, 102, .38)"/>';
    }
    s += '<circle cx="484" cy="154" r="36" fill="' + (lit ? '#ffe875' : '#6e645c') + '" stroke="#261810" stroke-width="4"/>';
    s += '<rect x="468" y="188" width="32" height="18" rx="4" fill="#c4c4c4" stroke="#261810" stroke-width="3"/>';
    s += '<text x="484" y="160" text-anchor="middle" font-size="14" font-weight="900" fill="' + (lit ? '#4a2a10' : '#d6ccc2') + '">' + (lit ? 'LIT!' : 'OFF') + '</text>';

    if (lit) {
      s += '<image class="ws-anim-hop" href="' + palImg('cheering') + '" x="444" y="18" width="88" height="88"/>';
      s += confettiSvg();
    }
    s += '</svg>';
    return s;
  }

  function renderPower(view) {
    var p = S.puzzle;
    setPrompt(p.prompt);
    var demoBanner = S.demoActive ? '<div class="ws-demo-banner" id="wsDemoBanner">Flip switches ON or OFF, then press Test!</div>' : '';
    $('#wsScene').innerHTML = demoBanner + powerSvg(view || (S.solved ? 'done' : 'idle'));
    if (!view && !S.solved) {
      setMsg(S.hintActive ? p.hint : 'Flip the switches to solve the circuit rule, then press Test Power!', S.hintActive ? 'hint' : '');
    }

    var c = $('#wsControls');
    c.innerHTML =
      '<div class="ws-switches">' +
        p.switches.map(function (sw) {
          var on = !!S.swState[sw.id];
          var needChange = S.hintActive && (!!p.solution[sw.id] !== on);
          return '<button type="button" class="ws-sw' + (on ? ' on' : '') + (needChange ? ' hint-glow' : '') + '" data-sw="' + sw.id + '" aria-pressed="' + on + '">' +
            '<span>' + esc(sw.label) + '</span>' +
            '<span class="ws-sw-pill">' + (on ? 'ON' : 'OFF') + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-actions">' +
        '<button type="button" class="ws-btn ws-hint-btn" id="wsHintBtn">Hint</button>' +
        '<button type="button" class="ws-btn ws-go" id="wsPowerGo"' + (S.solved ? ' disabled' : '') + '>Test Power!</button>' +
      '</div>';

    c.querySelectorAll('.ws-sw').forEach(function (btn) {
      btn.onclick = function () {
        if (S.solved) return;
        S.demoActive = false;
        sfx('tap');
        var id = btn.getAttribute('data-sw');
        S.swState[id] = !S.swState[id];
        Hooks.recordMechanical('toggle_switch', { mode: 'power', switchId: id });
        renderPower('idle');
      };
    });

    $('#wsHintBtn').onclick = function () {
      if (S.solved) return;
      sfx('tap');
      support(true);
      S.hintActive = true;
      setMsg(p.hint, 'hint');
      say(p.hint, 'hint');
      renderPower('idle');
    };

    $('#wsPowerGo').onclick = function () {
      if (S.solved) return;
      if (Pz.evaluatePower(p, S.swState)) {
        renderPower('done');
        completePuzzle(p.skillId, p.id, p.difficulty, 'Circuit complete! The treehouse lanterns glow!');
      } else {
        support(false);
        S.hintActive = true;
        sfx('wrong');
        setMsg(p.hint, 'hint');
        say(p.hint, 'hint');
        renderPower('wrong');
      }
    };
  }

  /* =========================================================================
     MODE 4: WAGON RESCUE
     ========================================================================= */
  function rescueSvg(view) {
    var p = S.puzzle;
    var done = view === 'done';
    var faults = done ? [] : (p.faults || []);

    var s = '<svg class="ws-svg" viewBox="0 0 600 320" role="img" aria-label="Picnic wagon diagnosis and repair">';
    s += '<ellipse cx="300" cy="284" rx="250" ry="18" fill="#d9b98a" opacity=".55"/>';
    s += '<g class="' + (done ? 'ws-anim-roll' : (view === 'wrong' ? 'ws-anim-shake' : '')) + '">';
    /* Handle */
    s += '<path d="M166 196 L84 128" stroke="' + (faults.indexOf('handle') >= 0 ? '#b3402a' : '#4a3424') + '" stroke-width="10" stroke-linecap="round"/>';
    s += '<circle cx="80" cy="124" r="14" fill="none" stroke="#4a3424" stroke-width="6"/>';
    /* Wagon body */
    var bodyFill = faults.indexOf('body') >= 0 ? '#d8b48a' : '#e05344';
    s += '<rect x="166" y="138" width="276" height="88" rx="14" fill="' + bodyFill + '" stroke="#4a3424" stroke-width="5"/>';
    s += '<rect x="176" y="128" width="256" height="18" rx="6" fill="#c98a4b" stroke="#4a3424" stroke-width="4"/>';
    /* Badge */
    if (faults.indexOf('badge') >= 0) {
      s += '<circle cx="304" cy="184" r="18" fill="none" stroke="#ffe066" stroke-width="4" stroke-dasharray="6 4"/>';
    } else {
      s += '<circle cx="304" cy="184" r="18" fill="#ffe066" stroke="#4a3424" stroke-width="3.5"/>';
    }
    /* Rail nail fault */
    if (faults.indexOf('rail') >= 0) {
      s += '<g class="ws-anim-pulse"><path d="M370 100 L370 130" stroke="#4a3424" stroke-width="5"/><path d="M360 100 L380 100" stroke="#4a3424" stroke-width="5"/></g>';
    }
    /* Wheels */
    s += '<circle cx="232" cy="242" r="34" fill="#594333" stroke="#4a3424" stroke-width="5"/>';
    s += '<circle cx="232" cy="242" r="14" fill="' + (faults.indexOf('wheel') >= 0 ? '#ffcf56' : '#e2d4c2') + '" stroke="#4a3424" stroke-width="3"/>';
    s += '<circle cx="386" cy="242" r="34" fill="#594333" stroke="#4a3424" stroke-width="5"/>';
    s += '<circle cx="386" cy="242" r="14" fill="#e2d4c2" stroke="#4a3424" stroke-width="3"/>';

    /* Clue tag */
    if (!done) {
      s += '<rect x="94" y="26" width="412" height="38" rx="14" fill="#fff3c4" stroke="#4a3424" stroke-width="3"/>';
      s += '<text x="304" y="52" text-anchor="middle" font-size="15" font-weight="900" fill="#4a2a10">Clue: ' + esc(p.clue) + '</text>';
    } else {
      s += '<image class="ws-anim-hop" href="' + palImg('cheering') + '" x="246" y="28" width="110" height="110"/>';
      s += confettiSvg();
    }
    s += '</g></svg>';
    return s;
  }

  function renderRescue(view) {
    var p = S.puzzle;
    setPrompt(p.prompt);
    var demoBanner = S.demoActive ? '<div class="ws-demo-banner" id="wsDemoBanner">Load ' + p.solution.length + ' tool' + (p.solution.length > 1 ? 's' : '') + ' in order, then press Fix!</div>' : '';
    $('#wsScene').innerHTML = demoBanner + rescueSvg(view || (S.solved ? 'done' : 'idle'));
    if (!view && !S.solved) {
      setMsg(S.hintActive ? p.hint : 'Tap tools to load the repair sequence, then press Fix!', S.hintActive ? 'hint' : '');
    }

    var nextEmpty = S.slots.indexOf(null);
    var expectedNext = (S.hintActive && nextEmpty >= 0) ? p.solution[nextEmpty] : null;
    var full = S.slots.every(Boolean);

    var c = $('#wsControls');
    c.innerHTML =
      '<div class="ws-slots">' +
        S.slots.map(function (tid, i) {
          var cls = 'ws-slot' + (tid ? ' full' : '') + (S.solved ? ' good' : '');
          return '<button type="button" class="' + cls + '" data-rslot="' + i + '" aria-label="Step ' + (i + 1) + (tid ? ': ' + word(tid) : ': empty') + '">' +
            '<span class="ws-num">' + (i + 1) + '</span>' +
            (tid ? '<img src="' + toolImg(tid) + '" alt=""><span class="ws-sword">' + esc(word(tid)) + '</span>' : '') +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-tray">' +
        p.tray.map(function (tid) {
          var used = S.slots.indexOf(tid) >= 0;
          var glow = expectedNext === tid;
          return '<button type="button" class="ws-tool' + (used ? ' used' : '') + (glow ? ' hint-glow' : '') + '" data-rtool="' + tid + '">' +
            '<img src="' + toolImg(tid) + '" alt=""><span>' + esc(word(tid)) + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-actions">' +
        '<button type="button" class="ws-btn ws-clear" id="wsRescueClear"' + (S.solved ? ' disabled' : '') + '>Clear</button>' +
        '<button type="button" class="ws-btn ws-hint-btn" id="wsHintBtn">Hint</button>' +
        '<button type="button" class="ws-btn ws-go" id="wsRescueGo"' + (!full || S.solved ? ' disabled' : '') + '>Fix!</button>' +
      '</div>';

    c.querySelectorAll('.ws-slot').forEach(function (b) {
      b.onclick = function () {
        if (S.solved) return;
        var idx = Number(b.getAttribute('data-rslot'));
        if (S.slots[idx]) {
          sfx('tap');
          S.slots[idx] = null;
          renderRescue('idle');
        }
      };
    });
    c.querySelectorAll('.ws-tool').forEach(function (b) {
      b.onclick = function () {
        if (S.solved) return;
        S.demoActive = false;
        sfx('tap');
        var tid = b.getAttribute('data-rtool');
        var slot = S.slots.indexOf(null);
        if (slot >= 0 && S.slots.indexOf(tid) < 0) {
          S.slots[slot] = tid;
          Hooks.recordMechanical('load_rescue_tool', { mode: 'rescue', tool: tid });
          renderRescue('idle');
        }
      };
    });
    $('#wsRescueClear').onclick = function () {
      if (S.solved) return;
      sfx('tap');
      S.slots = p.solution.map(function () { return null; });
      renderRescue('idle');
    };
    $('#wsHintBtn').onclick = function () {
      if (S.solved) return;
      sfx('tap');
      support(true);
      S.hintActive = true;
      setMsg(p.hint, 'hint');
      say(p.hint, 'hint');
      renderRescue('idle');
    };
    $('#wsRescueGo').onclick = function () {
      if (S.solved || !S.slots.every(Boolean)) return;
      var ok = S.slots.every(function (t, i) { return t === p.solution[i]; });
      if (ok) {
        renderRescue('done');
        completePuzzle(p.skillId, p.id, p.difficulty, 'Wagon rescued! Smooth, sturdy, and ready to roll!');
      } else {
        support(false);
        S.hintActive = true;
        sfx('wrong');
        setMsg(p.hint, 'hint');
        say(p.hint, 'hint');
        renderRescue('wrong');
      }
    };
  }

  /* =========================================================================
     MODE 5: BENCH PLAN (Upgraded existing PR #80 mode)
     ========================================================================= */
  var PLAN_TRAY = ['tape', 'saw', 'hammer', 'screwdriver', 'glue', 'paintbrush'];
  var PLAN_RIGHT = ['tape', 'saw', 'hammer'];
  var PLAN_PROMPT = 'This bench is missing a seat board. Plan the repair: put 3 tools in order, then press Go!';

  function judgePlan(slots) {
    if (slots[0] === 'tape' && slots[1] === 'saw' && slots[2] === 'hammer') {
      return { ok: true, msg: 'Measured, cut, and nailed tight! The picnic bench is ready!' };
    }
    if (slots.indexOf('paintbrush') >= 0) return { ok: false, at: slots.indexOf('paintbrush'), view: 'paint', msg: 'Paint looks pretty, but the bench still needs a wood board!' };
    if (slots.indexOf('glue') >= 0) return { ok: false, at: slots.indexOf('glue'), view: 'glue', msg: 'Glue will not hold a heavy bench seat! Try nails and a hammer.' };
    if (slots.indexOf('screwdriver') >= 0) return { ok: false, at: slots.indexOf('screwdriver'), view: 'screw', msg: 'We have nails here, not screws! Pick the hammer.' };
    if (slots.indexOf('saw') < slots.indexOf('tape')) return { ok: false, at: slots.indexOf('saw'), view: 'short', msg: 'Oops! We sawed before measuring — the board is too short!' };
    if (slots.indexOf('hammer') < slots.indexOf('saw')) return { ok: false, at: slots.indexOf('hammer'), view: 'long', msg: 'Whoa! We nailed the board before cutting it — way too long!' };
    return { ok: false, at: 0, view: 'short', msg: 'Try this order: measure with tape, cut with saw, nail with hammer!' };
  }

  function benchSvg(view) {
    view = view || 'start';
    var filled = view === 'placed' || view === 'done';
    var s = '<svg class="ws-svg" id="wsBench" viewBox="0 0 600 320" role="img" aria-label="Picnic bench repair scene">';
    s += '<ellipse cx="300" cy="294" rx="260" ry="16" fill="#d9b98a" opacity=".5"/>';
    s += '<g stroke="#4a3424" stroke-width="5" stroke-linejoin="round" fill="#a8703c">' +
      '<path d="M118 204 L92 288 L124 288 L150 204 Z"/><path d="M482 204 L508 288 L476 288 L450 204 Z"/></g>';
    s += '<g stroke="#4a3424" stroke-width="5"><rect x="62" y="176" width="206" height="30" rx="8" fill="#e0a866"/><rect x="332" y="176" width="206" height="30" rx="8" fill="#e0a866"/></g>';
    if (!filled) {
      s += '<rect x="270" y="178" width="60" height="26" rx="4" fill="#8a5e36" opacity=".5" stroke="#6b4423" stroke-width="3" stroke-dasharray="7 5"/>';
    } else {
      s += '<rect x="268" y="176" width="64" height="30" rx="6" fill="#f6cf9a" stroke="#4a3424" stroke-width="5"/>';
      s += '<circle cx="280" cy="191" r="4" fill="#555"/><circle cx="320" cy="191" r="4" fill="#555"/>';
    }
    if (view === 'measured') {
      s += '<rect x="262" y="212" width="76" height="18" rx="3" fill="#ffe066" stroke="#4a3424" stroke-width="3"/>';
    }
    if (view === 'cut') {
      s += '<g class="ws-anim-saw"><rect x="240" y="246" width="120" height="24" rx="5" fill="#f6cf9a" stroke="#4a3424" stroke-width="4"/></g>';
    }
    if (view === 'done') {
      s += '<image class="ws-anim-hop" href="' + palImg('cheering') + '" x="242" y="54" width="116" height="116"/>';
      s += confettiSvg();
    }
    s += '</svg>';
    return s;
  }

  function renderPlan() {
    var plan = S.plan;
    setPrompt(PLAN_PROMPT);
    var view = plan.state === 'won' ? 'done' : (plan.state === 'wrong' && plan.result ? plan.result.view : (plan.stepView || 'start'));
    $('#wsScene').innerHTML = benchSvg(view);
    if (plan.state === 'idle') setMsg('Pick 3 tools in order: Measure, Cut, Nail!', '');

    var nextEmpty = plan.slots.indexOf(null);
    var expectedNext = (S.hintActive && nextEmpty >= 0) ? PLAN_RIGHT[nextEmpty] : null;
    var full = plan.slots.every(Boolean);
    var locked = plan.state === 'running' || plan.state === 'won';

    var c = $('#wsControls');
    c.innerHTML =
      '<div class="ws-slots">' +
        plan.slots.map(function (id, i) {
          var cls = 'ws-slot' + (id ? ' full' : '') + (plan.lit === i ? ' lit' : '') + (plan.state === 'won' ? ' good' : '');
          return '<button type="button" class="' + cls + '" data-slot="' + i + '" aria-label="Step ' + (i + 1) + (id ? ': ' + word(id) : ': empty') + '">' +
            '<span class="ws-num">' + (i + 1) + '</span>' +
            (id ? '<img src="' + toolImg(id) + '" alt=""><span class="ws-sword">' + esc(word(id)) + '</span>' : '') +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-tray">' +
        PLAN_TRAY.map(function (id) {
          return '<button type="button" class="ws-tool' + (plan.slots.indexOf(id) >= 0 ? ' used' : '') + (expectedNext === id ? ' hint-glow' : '') + '" data-tool="' + id + '">' +
            '<img src="' + toolImg(id) + '" alt=""><span>' + esc(word(id)) + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-actions">' +
        '<button type="button" class="ws-btn ws-clear" id="wsClear"' + (locked ? ' disabled' : '') + '>Clear</button>' +
        '<button type="button" class="ws-btn ws-hint-btn" id="wsHintBtn">Hint</button>' +
        '<button type="button" class="ws-btn ws-go" id="wsGo"' + (!full || locked ? ' disabled' : '') + '>Go!</button>' +
      '</div>';

    c.querySelectorAll('.ws-slot').forEach(function (b) {
      b.onclick = function () {
        if (locked) return;
        var idx = Number(b.getAttribute('data-slot'));
        if (plan.slots[idx]) { sfx('tap'); plan.slots[idx] = null; plan.state = 'idle'; renderPlan(); }
      };
    });
    c.querySelectorAll('.ws-tool').forEach(function (b) {
      b.onclick = function () {
        if (locked) return;
        sfx('tap');
        var id = b.getAttribute('data-tool');
        var slot = plan.slots.indexOf(null);
        if (slot >= 0 && plan.slots.indexOf(id) < 0) {
          plan.slots[slot] = id;
          plan.state = 'idle';
          Hooks.recordMechanical('load_plan_tool', { mode: 'plan', tool: id });
          renderPlan();
        }
      };
    });
    $('#wsClear').onclick = function () {
      if (locked) return;
      sfx('tap');
      plan.slots = [null, null, null];
      plan.state = 'idle';
      renderPlan();
    };
    $('#wsHintBtn').onclick = function () {
      if (locked) return;
      sfx('tap');
      support(true);
      S.hintActive = true;
      setMsg('Order: Tape to measure, Saw to cut, Hammer to nail!', 'hint');
      renderPlan();
    };
    $('#wsGo').onclick = function () {
      if (locked || !plan.slots.every(Boolean)) return;
      var res = judgePlan(plan.slots);
      plan.result = res;
      if (res.ok) {
        plan.state = 'running';
        plan.lit = 0; plan.stepView = 'measured'; renderPlan();
        later(function () { plan.lit = 1; plan.stepView = 'cut'; renderPlan(); }, reducedMotion() ? 50 : 450);
        later(function () {
          plan.lit = -1; plan.state = 'won'; plan.stepView = 'done'; renderPlan();
          completePuzzle('fixit:plan:tool_sequence', 'plan:' + prog.tier, (Pz.TIER_BY[prog.tier] || Pz.TIERS[2]).difficulty, res.msg);
        }, reducedMotion() ? 100 : 950);
      } else {
        support(false);
        S.hintActive = true;
        plan.state = 'wrong';
        sfx('wrong');
        setMsg(res.msg, 'hint');
        say(res.msg, 'hint');
        renderPlan();
      }
    };
  }

  /* =========================================================================
     MODE 6: WAGON CHECK (Upgraded existing PR #80 mode)
     ========================================================================= */
  var WAGON_TRAY = ['wrench', 'screwdriver', 'sandpaper', 'saw', 'hammer', 'glue'];
  var WAGON_NEEDS = { nut: 'wrench', handle: 'sandpaper', nail: 'hammer' };

  function wagonCheckSvg() {
    var w = S.wagon;
    var done = w.state === 'won';
    var s = '<svg class="ws-svg" id="wsWagon" viewBox="0 0 600 320" role="img" aria-label="Picnic wagon inspection scene">';
    s += '<ellipse cx="300" cy="286" rx="250" ry="16" fill="#d9b98a" opacity=".5"/>';
    s += '<g class="' + (done ? 'ws-anim-roll' : '') + '">';
    /* Handle hotspot */
    s += '<g class="ws-hot" data-part="handle" style="cursor:pointer">' +
      '<path d="M168 196 L86 126" stroke="' + (w.fixed.handle ? '#4a3424' : '#b3402a') + '" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="80" cy="122" r="14" fill="none" stroke="#4a3424" stroke-width="6"/>' +
      (!w.fixed.handle ? '<circle cx="128" cy="162" r="16" fill="rgba(255,224,102,.55)" stroke="#d97706" stroke-width="3" class="ws-anim-pulse"/>' : '') +
      '</g>';
    /* Body */
    s += '<rect x="168" y="138" width="276" height="88" rx="14" fill="#e05344" stroke="#4a3424" stroke-width="5"/>';
    s += '<rect x="178" y="128" width="256" height="18" rx="6" fill="#c98a4b" stroke="#4a3424" stroke-width="4"/>';
    /* Rail nail hotspot */
    s += '<g class="ws-hot" data-part="nail" style="cursor:pointer">' +
      (!w.fixed.nail
        ? '<path d="M366 96 L366 130 M356 96 L376 96" stroke="#4a3424" stroke-width="5"/><circle cx="366" cy="112" r="18" fill="rgba(255,224,102,.5)" stroke="#d97706" stroke-width="3" class="ws-anim-pulse"/>'
        : '<circle cx="366" cy="136" r="4.5" fill="#555"/>') +
      '</g>';
    /* Wheel nut hotspot */
    s += '<g class="ws-hot" data-part="nut" style="cursor:pointer">' +
      '<circle cx="234" cy="242" r="34" fill="#594333" stroke="#4a3424" stroke-width="5"/>' +
      '<circle cx="234" cy="242" r="15" fill="' + (w.fixed.nut ? '#e2d4c2' : '#ffe066') + '" stroke="#4a3424" stroke-width="3.5"' + (!w.fixed.nut ? ' class="ws-anim-pulse"' : '') + '/>' +
      '</g>';
    s += '<circle cx="388" cy="242" r="34" fill="#594333" stroke="#4a3424" stroke-width="5"/><circle cx="388" cy="242" r="14" fill="#e2d4c2" stroke="#4a3424" stroke-width="3"/>';
    if (done) {
      s += '<image class="ws-anim-hop" href="' + palImg('cheering') + '" x="248" y="28" width="108" height="108"/>';
      s += confettiSvg();
    }
    s += '</g></svg>';
    return s;
  }

  function renderWagon() {
    var w = S.wagon;
    setPrompt('Inspect the picnic wagon! Pick a tool, tap each glowing problem (wheel nut, handle, rail nail), then press Test!');
    $('#wsScene').innerHTML = wagonCheckSvg();
    var left = Object.keys(w.fixed).filter(function (k) { return !w.fixed[k]; }).length;
    if (w.state !== 'won') {
      setMsg(left === 0 ? 'All 3 problems fixed! Press Test Wagon!' : (left + ' wagon problem' + (left > 1 ? 's' : '') + ' left to fix.'), left === 0 ? 'good' : '');
    }

    var c = $('#wsControls');
    c.innerHTML =
      '<div class="ws-tray">' +
        WAGON_TRAY.map(function (id) {
          var sel = w.sel === id;
          return '<button type="button" class="ws-tool' + (sel ? ' sel' : '') + '" data-wtool="' + id + '">' +
            '<img src="' + toolImg(id) + '" alt=""><span>' + esc(word(id)) + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="ws-actions">' +
        '<button type="button" class="ws-btn ws-hint-btn" id="wsHintBtn">Hint</button>' +
        '<button type="button" class="ws-btn ws-go" id="wsWagonTest"' + (w.state === 'won' ? ' disabled' : '') + '>Test Wagon!</button>' +
      '</div>';

    c.querySelectorAll('.ws-tool').forEach(function (b) {
      b.onclick = function () {
        if (w.state === 'won') return;
        sfx('tap');
        w.sel = b.getAttribute('data-wtool');
        Hooks.recordMechanical('select_wagon_tool', { mode: 'wagon', tool: w.sel });
        renderWagon();
      };
    });

    demo.querySelectorAll('.ws-hot').forEach(function (hot) {
      hot.onclick = function () {
        if (w.state === 'won') return;
        var part = hot.getAttribute('data-part');
        if (w.fixed[part]) return;
        if (!w.sel) {
          setMsg('Pick a tool from the tray first, then tap that spot!', 'hint');
          return;
        }
        if (WAGON_NEEDS[part] === w.sel) {
          sfx('tap');
          w.fixed[part] = true;
          renderWagon();
        } else {
          support(false);
          sfx('wrong');
          setMsg('Not that tool! Try ' + word(WAGON_NEEDS[part]) + ' on the ' + part + '.', 'hint');
        }
      };
    });

    $('#wsHintBtn').onclick = function () {
      if (w.state === 'won') return;
      sfx('tap');
      support(true);
      S.hintActive = true;
      setMsg('Wrench -> wheel nut, Sandpaper -> handle, Hammer -> rail nail!', 'hint');
    };

    $('#wsWagonTest').onclick = function () {
      if (w.state === 'won') return;
      if (w.fixed.nut && w.fixed.handle && w.fixed.nail) {
        w.state = 'won';
        renderWagon();
        completePuzzle('fixit:wagon:inspect_repair', 'wagon:' + prog.tier, (Pz.TIER_BY[prog.tier] || Pz.TIERS[2]).difficulty, 'The wagon rolls smoothly! Great inspection!');
      } else {
        Hooks.recordMechanical('test_incomplete', {mode: 'wagon'});
        sfx('wrong');
        setMsg('Fix every glowing spot on the wagon before testing!', 'hint');
      }
    };
  }

  /* ======================= Accessible Win Dialog (Focus Trapped) ======================= */
  function winFocusables(card) {
    return Array.prototype.slice.call(card.querySelectorAll('button:not([disabled])'));
  }
  function setWinBehindInert(card, on) {
    if (!demo) return;
    Array.prototype.forEach.call(demo.children, function (node) {
      if (node !== card) node.inert = !!on;
    });
  }
  function restoreWinFocus(leaving) {
    var prev = winReturn;
    winReturn = null;
    setWinBehindInert(null, false);
    var target = (!leaving && prev && prev.isConnected && !prev.disabled) ? prev : (leaving ? ($('#wsEntry') || $('#fxHome')) : $('#wsBack'));
    if (target && typeof target.focus === 'function') {
      try { target.focus(); } catch (e) {}
    }
  }
  function showWinDialog(text, modeId) {
    if (!demo) return;
    var old = demo.querySelector('.ws-win');
    if (old) old.remove();
    var oldBack = demo.querySelector('.ws-win-back');
    if (oldBack) oldBack.remove();
    winReturn = document.activeElement;

    var back = document.createElement('div');
    back.className = 'ws-win-back';
    demo.appendChild(back);

    var card = document.createElement('div');
    card.className = 'ws-win';
    card.id = 'wsWin';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'wsWinTitle');
    card.setAttribute('tabindex', '-1');
    var hasNext = (modeId === 'bridge' || modeId === 'gears' || modeId === 'power' || modeId === 'rescue');
    card.innerHTML =
      '<img src="' + palImg('cheering') + '" alt="Workshop pal cheering">' +
      '<h3 id="wsWinTitle">Awesome Repair!</h3>' +
      '<p>' + esc(text) + '</p>' +
      '<div class="ws-win-btns">' +
        (hasNext ? '<button type="button" class="ws-btn ws-go" id="wsWinNext">Next Puzzle</button>' : '') +
        '<button type="button" class="ws-btn" id="wsWinAgain">Play Again</button>' +
        '<button type="button" class="ws-btn ws-clear" id="wsWinHub">Back to Workshop Hub</button>' +
      '</div>';
    demo.appendChild(card);
    setWinBehindInert(card, true);

    card.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { sfx('tap'); show('hub'); return; }
      if (e.key !== 'Tab') return;
      var items = winFocusables(card);
      if (!items.length) { e.preventDefault(); return; }
      var i = items.indexOf(document.activeElement);
      if (e.shiftKey) {
        if (i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      } else if (i === items.length - 1 || i < 0) {
        e.preventDefault(); items[0].focus();
      }
    });

    var nextBtn = $('#wsWinNext');
    if (nextBtn) {
      nextBtn.onclick = function () { sfx('tap'); show(modeId); };
    }
    $('#wsWinAgain').onclick = function () { sfx('tap'); show(modeId, {index:S.index}); };
    $('#wsWinHub').onclick = function () { sfx('tap'); show('hub'); };
    (nextBtn || $('#wsWinAgain')).focus();
  }

  /* ======================= Boot & Public Debug/Test API ======================= */
  addEntry();
  if (direct) {
    var startMode = params.get('mode') || (params.get('sample') === 'wagon' ? 'wagon' : (params.get('sample') === 'plan' ? 'plan' : 'hub'));
    open(startMode);
  }

  window.__workshop = {
    open: open,
    close: close,
    show: show,
    tier: function () { return prog.tier; },
    setTier: function (t) { if (Pz.TIER_BY[t]) { prog.tier = t; Hooks.savePlayerProgress(); } },
    plan: function () { return S.plan; },
    wagon: function () { return S.wagon; },
    state: function () { return S; },
    progress: function () { return prog; },
    judgePlan: judgePlan,
    lastSay: function () { return lastSay; },
    sample: function () { return currentView; }
  };
})(window.Arcade = window.Arcade || {});
