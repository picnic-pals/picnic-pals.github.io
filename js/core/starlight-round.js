/* Starlight Picnic — Star Remix rounds. Shared by Snack Slugger, Spelling Basketball, Lemonade Stand and Food Fight.
   Only active with ?starlight=<stop> (slugger, hoops, stand, foodfight), and only if the Starlight Picnic map started the trip
   (sessionStorage pp.starlightTrip) for the player who is playing now. Otherwise it sends the player back to the games list.
   ?secret=... rounds are untouched: if a secret param is present this file does nothing.
   Goals scale gently by age: little (under 5 or toddler), middle, older (7 and up).
     slugger: hit 2 / 3 / 4 balls      hoops: sink 2 / 3 / 4 shots      stand: serve 3 / 4 / 5 friends      foodfight: finish one match
   When the goal is reached a "Starlight Remix done!" card returns to Starlight Picnic and unlocks that stop's party prop.
   Home / Escape also returns to Starlight Picnic (early leave: no unlock). Game rules and progress are unchanged. */
(function (A) {
  'use strict';
  var search = location.search || '';
  if (/[?&]secret=/.test(search)) return;
  var m = /[?&]starlight=([a-z]+)\b/.exec(search); if (!m) return;
  var stop = m[1];
  var STOPS = {
    slugger: { game: 'Snack Slugger', title: 'Starlight Home Run Derby', unit: 'hits', verb: 'hit' },
    hoops: { game: 'Spelling Basketball', title: 'Starlight Shootout', unit: 'shots', verb: 'sink' },
    stand: { game: 'Lemonade Stand', title: 'Party Rush', unit: 'friends', verb: 'serve' },
    foodfight: { game: 'Food Fight', title: 'Championship Match', unit: 'match', verb: 'play' }
  };
  var S = STOPS[stop]; if (!S) return;
  var TRIP = 'pp.starlightTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  var active = A.Store.active();
  function hasAllCharms(p) {
    var worlds = ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'];
    var s = (p && p.storySecrets) || {};
    return worlds.every(function (id) { return !!(s[id] && s[id].charm); });
  }
  if (!trip || trip.stop !== stop || !trip.playerId || !active || trip.playerId !== active.id || !hasAllCharms(active)) {
    try { sessionStorage.removeItem(TRIP); } catch (e) {}
    location.replace(A.ROOT + 'index.html?from=game#games'); return;
  }
  var P = active;
  var MAP = '../munch/index.html?mode=story&starlight=map';
  var BACK = 'Back to Starlight Picnic';

  function tier() {
    var a = P.age == null || P.age === '' || isNaN(+P.age) ? null : +P.age;
    if ((A.toddler && A.toddler(P)) || (a != null && a < 5)) return 0;
    if (a != null && a >= 7) return 2;
    return 1;
  }
  var T = tier();
  var GOAL = { slugger: [2, 3, 4], hoops: [2, 3, 4], stand: [3, 4, 5], foodfight: [1, 1, 1] }[stop][T];

  /* ---------- progress readers (read only) ---------- */
  var hoopMakes = 0, hoopRound = null, hoopSeen = 0, hoopBonus = false;
  var standServed = 0, standG = null;
  function progress() {
    if (stop === 'slugger') {
      var B = window.__bb; if (!B || !B.PL || !B.PL[0]) return 0;
      return B.PL[0].hits || 0;
    }
    if (stop === 'hoops') {
      var H = window.__hoops, R = H && H.G && H.G.R;
      if (R) {
        if (R !== hoopRound) { hoopRound = R; hoopSeen = 0; hoopBonus = false; }
        var shots = R.shots || [];
        for (var i = hoopSeen; i < shots.length; i++) if (shots[i]) hoopMakes++;
        hoopSeen = shots.length;
        if (R.bonusShot === true && !hoopBonus) { hoopBonus = true; hoopMakes++; }
      }
      return hoopMakes;
    }
    if (stop === 'stand') {
      var G = window.__stand && window.__stand.G;
      if (G) {
        if (G !== standG) { standG = G; }
        standServed = Math.max(standServed, (G.res && G.res.served) || 0);
      }
      return standServed;
    }
    if (stop === 'foodfight') {
      var F = window.__foodfight, G2 = F && F.G;
      // The unsupported-level screen also uses .ff-results, so only a real finished match counts.
      if (!G2 || (G2.band && G2.band.supported === false)) return 0;
      var notice = document.querySelector('.ff-results h2');
      if (notice && /bigger deck/i.test(notice.textContent || '')) return 0;
      return G2.phase === 'done' && (G2.flips || 0) > 0 ? 1 : 0;
    }
    return 0;
  }

  var ended = false, leaving = false, finishedAt = 0;
  function done() { return progress() >= GOAL || finishedAt > 0; }

  function goalText() {
    if (stop === 'slugger') return 'hit ' + GOAL + (GOAL === 1 ? ' ball!' : ' balls!');
    if (stop === 'hoops') return 'sink ' + GOAL + (GOAL === 1 ? ' shot!' : ' shots!');
    if (stop === 'stand') return 'serve ' + GOAL + ' friends!';
    return 'play one championship match!';
  }
  function progressText() {
    var n = Math.min(progress(), GOAL);
    if (stop === 'foodfight') return '';
    return ' (' + n + ' / ' + GOAL + ')';
  }

  var banner = document.createElement('div');
  banner.className = 'sl-game-banner st-game-banner sl-' + stop + ' st-star-' + stop;
  banner.setAttribute('role', 'status');
  function bannerText() {
    banner.textContent = done() ? S.title + ': done!' : S.title + ': ' + goalText() + progressText();
    banner.classList.toggle('sl-arrived', done());
  }

  var HOME_SEL = { slugger: '#homeBtn', hoops: '.sb-home', stand: '#homeBtn', foodfight: '#ffHome' }[stop];
  function labelHome() {
    var h = document.querySelector(HOME_SEL);
    if (h && h.getAttribute('aria-label') !== BACK) h.setAttribute('aria-label', BACK);
  }

  function goBack(isDone) {
    if (leaving) return; leaving = true;
    try { trip.done = !!isDone || !!trip.done; sessionStorage.setItem(TRIP, JSON.stringify(trip)); } catch (e) {}
    try { A.Voice.stop(); } catch (e) {}
    restorePlacement();
    try { A.Store.save(); } catch (e) {}
    if (!window.__noNav) location.href = MAP;
  }
  // Home routes of these games call this when it is set (live completion check, so a last-moment Home still counts).
  A.secretRoundComplete = function () { return done(); };
  A.returnFromSecret = function () { goBack(done()); };

  // Safety net: any other way out of the game (end-of-day card, Escape confirm) still lands on Starlight Picnic.
  function starlightURL(u) {
    try {
      var url = new URL(u, location.href);
      if (url.origin !== location.origin) return null;
      if (/\/games\/munch\/index\.html$/.test(url.pathname) && /starlight=map/.test(url.search)) return null;
      if (/\/index\.html$/.test(url.pathname) || /\/games\/baseball\/index\.html$/.test(url.pathname)) return MAP;
    } catch (e) {}
    return null;
  }
  window.addEventListener('beforeunload', function () {
    // leaving early keeps done=false unless the goal was reached
    try { if (!leaving && done()) { trip.done = true; sessionStorage.setItem(TRIP, JSON.stringify(trip)); } } catch (e) {}
  });
  document.addEventListener('click', function (e) {
    // Food Fight results "Home" and the header Home both go through home(); other games are patched the same way.
    var b = e.target && e.target.closest && e.target.closest(HOME_SEL + ', #resultsHome');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    goBack(done());
  }, true);

  function endCard() {
    if (ended) return; ended = true;
    var line = stop === 'foodfight' ? 'You won the championship match!' :
      stop === 'slugger' ? 'You hit ' + GOAL + ' balls in the Home Run Derby!' :
      stop === 'hoops' ? 'You sank ' + GOAL + ' shots in the Shootout!' :
      'You served ' + GOAL + ' friends at the Party Rush!';
    var ov = document.createElement('div');
    ov.className = 'sl-game-end st-game-end'; ov.id = 'stStarlightEnd';
    ov.innerHTML = '<div class="sl-game-card" role="dialog" aria-modal="true" aria-labelledby="stStarlightEndTitle">' +
      '<h2 id="stStarlightEndTitle">Starlight Remix done!</h2><p>' + line + ' Let\'s go back to Starlight Picnic.</p>' +
      '<button type="button" id="stStarlightGo">' + BACK + '</button></div>';
    var host = document.querySelector('[data-stage-root]') || document.body;
    host.appendChild(ov);
    Array.prototype.forEach.call(host.children, function (node) { if (node !== ov) node.inert = true; });
    var button = document.getElementById('stStarlightGo');
    button.onclick = function () { goBack(true); };
    ov.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { e.preventDefault(); button.focus({ preventScroll: true }); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); goBack(true); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); goBack(true); }
    }, true);
    try { A.Audio.sfx('win'); } catch (e) {}
    try { A.Voice.say([{ text: 'Starlight Remix done! ' + line + ' Let\'s go back to Starlight Picnic.' }], { kind: 'prompt' }); } catch (e) {}
    try { button.focus({ preventScroll: true }); } catch (e) {}
  }

  /* Unsupported grades (for example Grade 3) normally see "A bigger deck is growing!".
     In a Starlight championship, offer the hardest supported deck instead, without changing saved placement. */
  var placementSnap = null, altRound = false;
  function placementOf(p) {
    return JSON.stringify({ levels: p.levels || null, prog: p.prog || null, learn: p.learn || null, skills: p.skills || null });
  }
  function restorePlacement() {
    if (!altRound || placementSnap == null) return;
    var now = placementOf(P);
    if (now === placementSnap) return;
    var snap = JSON.parse(placementSnap);
    if (snap.levels == null) delete P.levels; else P.levels = snap.levels;
    if (snap.prog == null) delete P.prog; else P.prog = snap.prog;
    if (snap.learn == null) delete P.learn; else P.learn = snap.learn;
    if (snap.skills == null) delete P.skills; else P.skills = snap.skills;
  }
  function playableAlternative() {
    if (stop !== 'foodfight') return;
    var FF = window.__foodfight, G = FF && FF.G;
    if (!G || !G.band || G.band.supported !== false) return;
    if (placementSnap == null) placementSnap = placementOf(P);
    altRound = true;
    G.band = { id: 'g2', toddler: false, min: 21, max: 120, supported: true };
    G.step = 2; G.stepQ = 2;
    try { G.prof = null; } catch (e) {}
    try { FF.next(); } catch (e) {}
    restorePlacement();
  }

  function boot() {
    document.body.appendChild(banner);
    document.body.classList.add('st-starlight-round');
    playableAlternative();
    bannerText(); labelHome();
    setInterval(function () {
      playableAlternative();
      restorePlacement();
      bannerText(); labelHome();
      if (done() && !finishedAt) finishedAt = Date.now();
      var wait = stop === 'foodfight' ? 2600 : 1400;
      if (finishedAt && !ended && Date.now() - finishedAt >= wait) endCard();
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.__starlightRound = { stop: stop, goal: GOAL, tier: T, progress: progress, done: done, ended: function () { return ended; }, starlightURL: starlightURL };
})(window.Arcade);
