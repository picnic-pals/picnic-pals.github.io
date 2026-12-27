/* Food Fight — Story secret round (Cookie Caves crystal crack). Loaded after foodfight.js.
   Only active with ?secret=caves, and only if the Story map started the trip (sessionStorage pp.secretTrip).
   Otherwise (no trip, another place, or another player) it sends the player back to the games list, like the Berry Meadow Fix-It round.
   A short round is one Food Fight match (ten flips). Then a card invites the kid back to Cookie Caves.
   Home / Map also returns to the Caves map (early leave: no charm). Food Fight rules, cards and progress are unchanged; nothing is
   recorded for Story stops, mastery or scoring beyond what normal Food Fight play already records. */
(function (A) {
  'use strict';
  var m = /[?&]secret=([a-z]+)\b/.exec(location.search || ''); if (!m) return;
  var place = m[1];
  if (place !== 'caves') return;
  var FF = window.__foodfight; if (!FF) return;
  var TRIP = 'pp.secretTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  // Same rule as the Berry Meadow Fix-It round: the trip must come from the Story map, for this place,
  // and belong to the player who is playing now. Otherwise go back to the games list.
  if (!trip || trip.place !== place || !trip.playerId || trip.playerId !== (A.Store.active() && A.Store.active().id)) {
    location.replace(A.ROOT + 'index.html?from=game#games'); return;
  }
  var P = A.Store.active(); if (!P) return;
  var NAME = 'Cookie Caves', BACK = 'Back to Cookie Caves';
  var mapURL = '../munch/index.html?mode=story&to=' + (A.Story2 ? A.Story2.LEVELS[6][0] : 0);

  function matches() { var s = P.games && P.games.foodfight; return (s && s.matches) || 0; }
  var ended = false, leaving = false, finishedAt = 0;
  var initialMatches = matches();

  var banner = document.createElement('div');
  banner.className = 'sl-game-banner sl-foodfight'; banner.setAttribute('role', 'status');
  banner.textContent = NAME + ' secret: play one match!';
  document.body.appendChild(banner);

  function matchDone() {
    var G = FF.G;
    // The unsupported-level screen also uses .ff-results. Only a real finished match earns the charm.
    if (G && G.band && G.band.supported === false) return false;
    var notice = document.querySelector('.ff-results h2');
    if (notice && /bigger deck/i.test(notice.textContent || '')) return false;
    if (matches() > initialMatches) return true;
    return !!(G && G.phase === 'done' && (G.flips || 0) > 0);
  }
  function labelHome() {
    var h = document.getElementById('ffHome');
    if (h && h.getAttribute('aria-label') !== BACK) h.setAttribute('aria-label', BACK);
    if (matchDone() && !banner.classList.contains('sl-arrived')) {
      banner.classList.add('sl-arrived');
      banner.textContent = NAME + ' secret: match done!';
    }
  }
  labelHome();

  function goBack(done) {
    if (leaving) return; leaving = true;
    try { trip.done = !!done || !!trip.done; sessionStorage.setItem(TRIP, JSON.stringify(trip)); } catch (e) {}
    try { A.Voice.stop(); } catch (e) {}
    try { A.Store.save(); } catch (e) {}
    if (!window.__noNav) location.href = mapURL;
  }
  // Use the game's Home route for pointer release and keyboard alike.
  // Read live progress in case Home precedes the next banner refresh.
  A.secretRoundComplete = function () { return matchDone() || finishedAt > 0; };
  A.returnFromSecret = function () { goBack(A.secretRoundComplete()); };

  function endCard() {
    if (ended) return; ended = true;
    var ov = document.createElement('div');
    ov.className = 'sl-game-end'; ov.id = 'slSecretEnd';
    ov.innerHTML = '<div class="sl-game-card" role="dialog" aria-modal="true" aria-label="Secret round done">' +
      '<h2>Secret round done!</h2><p>You played a Food Fight match! Let\'s go back to ' + NAME + '.</p>' +
      '<button type="button" id="slSecretGo">' + BACK + '</button></div>';
    // Stage adopts body children. Keep the card outside the inert game layer.
    var host = document.querySelector('[data-stage-root]') || document.body;
    host.appendChild(ov);
    Array.prototype.forEach.call(host.children, function (node) { if (node !== ov) node.inert = true; });
    var button = document.getElementById('slSecretGo');
    button.onclick = function () { goBack(true); };
    button.onkeydown = function (e) {
      if (e.key === 'Tab') e.preventDefault();
      if (e.key === 'Escape') { e.stopPropagation(); goBack(true); }
    };
    try { A.Audio.sfx('win'); } catch (e) {}
    try { A.Voice.say([{ text: 'Secret round done! You played a Food Fight match! Let\'s go back to ' + NAME + '.' }], { kind: 'prompt' }); } catch (e) {}
    try { button.focus({ preventScroll: true }); } catch (e) {}
  }

  setInterval(function () {
    labelHome();
    if (matchDone() && !finishedAt) finishedAt = Date.now();
    // let the match results show before the card
    if (finishedAt && !ended && Date.now() - finishedAt >= 2600) endCard();
  }, 250);

  window.__foodfightSecret = { place: place, finished: function () { return finishedAt > 0; }, ended: function () { return ended; } };
})(window.Arcade);
