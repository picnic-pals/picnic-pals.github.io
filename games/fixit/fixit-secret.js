/* Fix-It Shop — Story secret round (Berry Meadow secret basket). Loaded after fixit.js.
   Only active with ?secret=meadow, and only if the Story map started the trip (sessionStorage pp.secretTrip).
   A short round is 3 fixed things. Then a card invites the kid back to Berry Meadow. Home / back also returns to the
   Meadow map (early leave: no charm). Fix-It rules, jobs, tools and project progress are unchanged; nothing is recorded
   for Story stops, mastery or scoring. Other worlds can reuse this with their own ?secret=<place>. */
(function (A) {
  'use strict';
  var F = window.__fixit; if (!F) return;
  var m = /[?&]secret=([a-z]+)\b/.exec(location.search || ''); if (!m) return;
  var place = m[1];
  var WORLDS = { meadow: { name: 'Berry Meadow', back: 'Back to Berry Meadow' } };
  var W = WORLDS[place];
  var TRIP = 'pp.secretTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  var mapURL = '../munch/index.html?mode=story&to=' + (A.Story2 ? A.Story2.LEVELS[0][0] : 0);
  if (!W || !trip || trip.place !== place || !trip.playerId || trip.playerId !== A.Store.active()?.id) { location.replace(A.ROOT + 'index.html?from=game#games'); return; }

  var ROUND = 3, fixed = 0, ended = false;
  var home = document.getElementById('fxHome');
  if (home) { home.textContent = 'Map'; home.setAttribute('aria-label', W.back); }
  var banner = document.createElement('div');
  banner.className = 'fx-secret'; banner.setAttribute('role', 'status');
  function showBanner() { banner.textContent = W.name + ' secret: ' + Math.min(fixed, ROUND) + ' of ' + ROUND + ' fixed'; }
  showBanner();
  document.getElementById('fixit').appendChild(banner);

  function goBack(done) {
    try { trip.done = !!done || !!trip.done; sessionStorage.setItem(TRIP, JSON.stringify(trip)); } catch (e) {}
    try { A.Voice.stop(); } catch (e) {}
    try { A.Store.save(); } catch (e) {}
    if (!window.__noNav) location.href = mapURL;
  }
  if (home) home.onclick = function () { goBack(fixed >= ROUND); };
  // the birdhouse "You built a birdhouse!" card has its own Home button
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#fxDoneHome')) { e.stopImmediatePropagation(); e.preventDefault(); goBack(fixed >= ROUND); } }, true);

  function endCard() {
    if (ended) return; ended = true;
    var host = document.getElementById('fxOverlay');
    host.innerHTML = '<div class="fx-ov-back" id="fxSecretBack"></div><div class="fx-card fx-secret-card" role="dialog" aria-modal="true" aria-labelledby="fxSecretTitle">' +
      '<h2 id="fxSecretTitle">Secret round done!</h2><p class="fx-card-text">You fixed ' + ROUND + ' things! Let\'s go back to ' + W.name + '.</p>' +
      '<div class="fx-cardbtns"><button type="button" class="fx-btn1" id="fxSecretGo">' + W.back + '</button></div></div>';
    host.hidden = false;
    Array.from(host.parentElement.children).forEach(function (node) {
      if (node !== host) node.inert = true;
    });
    var button = document.getElementById('fxSecretGo');
    button.focus();
    button.onkeydown = function (e) {
      if (e.key === 'Tab') e.preventDefault();
      if (e.key === 'Escape') goBack(true);
    };
    var go = function () { goBack(true); };
    document.getElementById('fxSecretGo').onclick = go;
    document.getElementById('fxSecretBack').onclick = go;
    try { A.Audio.sfx('win'); } catch (e) {}
    try { A.Voice.say([{ text: 'Secret round done! You fixed ' + ROUND + ' things! Let\'s go back to ' + W.name + '.' }], { kind: 'prompt' }); } catch (e) {}
  }

  // Count exactly once per completed repair. Keep the normal milestone
  // celebration, then return without generating or narrating a fourth job.
  F.G.secretRound = {
    record: function () { fixed++; showBanner(); },
    finish: function () {
      if (fixed < ROUND) return false;
      endCard();
      return true;
    }
  };

  window.__fixitSecret = { place: place, fixed: function () { return fixed; }, round: ROUND, ended: function () { return ended; } };
})(window.Arcade);
