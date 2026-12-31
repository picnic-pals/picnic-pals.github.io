/* Fix-It Shop 2.0 — Codex Educational Integration Hooks & Per-Player Save Bridge.
   Isolated to games/fixit/. Never modifies shared/ or js/core/.
   - Academic attempts emit full evidence payloads (skillId, difficulty, gradeTier, mode,
     independentAttempt, hintsUsed, retries, accuracy, responseTimeMs, isAcademic: true)
     via window.FixItWorkshopHooks.onAttempt, CustomEvent('fixit:evidence'), and optional
     practice reporting to Arcade.PracticeEvidence when available.
   - Mechanical-only interactions (tool taps, decorative gear spins, demo replays) are
     strictly tagged isAcademic: false and NEVER award academic mastery. */
(function (root) {
  'use strict';
  var A = root.Arcade = root.Arcade || {};
  var MAX_LOG = 100;
  var listeners = [];
  var academicEvidence = [];
  var mechanicalLog = [];

  function clamp(n, lo, hi) {
    n = Number(n);
    if (!isFinite(n)) return lo;
    return Math.max(lo, Math.min(hi, n));
  }

  function activePlayerId() {
    try {
      var p = A.Store && A.Store.active && A.Store.active();
      return p && p.id ? String(p.id) : null;
    } catch (e) { return null; }
  }

  function isSecretRound() {
    try { return new URLSearchParams(location.search).has('secret'); } catch (e) { return false; }
  }

  function onAttempt(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () {
      var i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  // Motion, narration and construction time are mixed into responseTimeMs.
  // Keep that duration in the event only, outside adaptive speed scoring.
  function practice(detail, ok, replay) {
    var p = A.Store && A.Store.active();
    if (detail.isAcademic===false || !p || p.guest || isSecretRound() || detail.playerId !== activePlayerId() ||
        !detail.puzzleId || !detail.skillId || !A.PracticeEvidence) return;
    // Plan and Wagon currently have a single task across all grade tabs.
    var fixed = detail.mode === 'plan' || detail.mode === 'wagon';
    A.PracticeEvidence.record(p, 'fixit', detail.skillId, fixed ? detail.mode : detail.puzzleId, ok, {
      level: fixed ? 0 : detail.difficulty,
      retry: !!replay, retries:detail.retries, hintsUsed:detail.hintsUsed,
      independentAttempt:detail.independentAttempt
    });
  }

  function recordAttempt(raw) {
    if (!raw || raw.isAcademic === false) {
      return recordMechanical(raw && raw.action ? raw.action : 'non_academic', raw || {});
    }
    var hintsUsed = Math.max(0, Math.round(Number(raw.hintsUsed || 0)));
    var retries = Math.max(0, Math.round(Number(raw.retries || 0)));
    var accuracy = clamp(raw.accuracy !== undefined ? raw.accuracy : (retries === 0 ? 1 : 1 / (retries + 1)), 0, 1);
    var responseTimeMs = Math.max(0, Math.round(Number(raw.responseTimeMs || 0)));
    var independentAttempt = !isSecretRound() && raw.independentAttempt !== false &&
      !raw.replay && hintsUsed === 0 && retries === 0 && accuracy === 1;

    var detail = {
      game: 'fixit',
      version: '2.0.0',
      playerId: raw.playerId || activePlayerId(),
      mode: String(raw.mode || 'unknown'),
      puzzleId: String(raw.puzzleId || ''),
      skillId: String(raw.skillId || ('fixit:' + String(raw.mode || 'general'))),
      difficulty: clamp(raw.difficulty || 1, 1, 5),
      gradeTier: String(raw.gradeTier || 'g1'),
      independentAttempt: independentAttempt,
      hintsUsed: hintsUsed,
      retries: retries,
      accuracy: Math.round(accuracy * 1000) / 1000,
      responseTimeMs: responseTimeMs,
      isAcademic: true,
      secretRound: isSecretRound(),
      timestamp: Date.now()
    };

    // Save before notifying listeners. A listener may switch the active player.
    if (detail.secretRound || detail.playerId !== activePlayerId()) return detail;
    practice(detail, true, raw.replay);
    savePlayerProgress();
    Object.freeze(detail);
    academicEvidence.push(detail);
    if (academicEvidence.length > MAX_LOG) academicEvidence.shift();

    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](detail); } catch (e) {}
    }

    try {
      if (typeof CustomEvent === 'function' && root.dispatchEvent) {
        root.dispatchEvent(new CustomEvent('fixit:evidence', { detail: detail }));
      }
    } catch (e) {}

    return detail;
  }

  function recordMechanical(action, meta) {
    var entry = {
      game: 'fixit',
      playerId: activePlayerId(),
      action: String(action || 'tap'),
      mode: meta && meta.mode ? String(meta.mode) : 'hub',
      isAcademic: false,
      timestamp: Date.now()
    };
    mechanicalLog.push(entry);
    if (mechanicalLog.length > MAX_LOG) mechanicalLog.shift();
    try {
      if (typeof CustomEvent === 'function' && root.dispatchEvent) {
        root.dispatchEvent(new CustomEvent('fixit:mechanical', { detail: entry }));
      }
    } catch (e) {}
    return entry;
  }

  function getRecentEvidence(limit) {
    var n = limit ? Math.max(1, Math.min(MAX_LOG, Number(limit))) : academicEvidence.length;
    var id = activePlayerId();
    return academicEvidence.filter(function (r) { return r.playerId === id; }).slice(-n);
  }

  function getMechanicalLog(limit) {
    var n = limit ? Math.max(1, Math.min(MAX_LOG, Number(limit))) : mechanicalLog.length;
    var id = activePlayerId();
    return mechanicalLog.filter(function (r) { return r.playerId === id; }).slice(-n);
  }

  function getModes() {
    return root.FixItPuzzles ? root.FixItPuzzles.MODES.slice() : [];
  }

  function getCurriculumSummary() {
    var Pz = root.FixItPuzzles;
    if (!Pz) return { tiers: [], modes: [], audit: {} };
    var skillsByMode = {};
    ['bridge', 'gears', 'power', 'rescue'].forEach(function (m) {
      var seen = {};
      Pz.getPool(m, 'all').forEach(function (p) { seen[p.skillId] = true; });
      skillsByMode[m] = Object.keys(seen);
    });
    skillsByMode.plan = ['fixit:plan:tool_sequence'];
    skillsByMode.wagon = ['fixit:wagon:inspect_repair'];
    return {
      version: '2.0.0',
      tiers: Pz.TIERS.slice(),
      modes: Pz.MODES.slice(),
      skillsByMode: skillsByMode,
      audit: Pz.auditAll()
    };
  }

  /* Per-player save helper (stored under P.fixit2 so players stay strictly isolated) */
  function getPlayerProgress(player) {
    if (!player) return { tier: null, solved: {}, streak: 0, bestStreak: 0, demosSeen: {}, glowMode: false, modeCursor: {} };
    if (!player.fixit2 || typeof player.fixit2 !== 'object') {
      player.fixit2 = { tier: null, solved: {}, streak: 0, bestStreak: 0, demosSeen: {}, glowMode: false, modeCursor: {} };
    }
    var st = player.fixit2;
    if (!st.solved || typeof st.solved !== 'object') st.solved = {};
    if (!st.demosSeen || typeof st.demosSeen !== 'object') st.demosSeen = {};
    if (!st.modeCursor || typeof st.modeCursor !== 'object') st.modeCursor = {};
    if (typeof st.streak !== 'number') st.streak = 0;
    if (typeof st.bestStreak !== 'number') st.bestStreak = 0;
    return st;
  }

  function savePlayerProgress() {
    try { if (A.Store && A.Store.save) A.Store.save(); } catch (e) {}
  }

  var api = {
    version: '2.0.0',
    onAttempt: onAttempt,
    recordAttempt: recordAttempt,
    firstMiss: function (detail) { practice(detail, false, detail.replay); },
    recordMechanical: recordMechanical,
    getRecentEvidence: getRecentEvidence,
    getMechanicalLog: getMechanicalLog,
    getModes: getModes,
    getCurriculumSummary: getCurriculumSummary,
    getPlayerProgress: getPlayerProgress,
    savePlayerProgress: savePlayerProgress
  };

  A.FixItWorkshopHooks = api;
  root.FixItWorkshopHooks = api;
})(typeof window !== 'undefined' ? window : globalThis);
