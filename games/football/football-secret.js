/* Picnic Pass — Story secret round (Muffin Hills bakery door). Loaded after football.js.
   Only active with ?secret=hills, and only if the Story map started the trip (sessionStorage pp.secretTrip).
   Otherwise (no trip, another place, or another player) it sends the player back to the games list, like the Berry Meadow Fix-It round. A short round is 3 catches (completed passes). Then a card invites the kid back to
   Muffin Hills. Home / Map also returns to the Hills map (early leave: no charm). Picnic Pass rules, questions and progress are
   unchanged; nothing is recorded for Story stops, mastery or scoring beyond what normal Picnic Pass play already records. */
(function (A) {
  'use strict';
  var m = /[?&]secret=([a-z]+)\b/.exec(location.search || ''); if (!m) return;
  var place = m[1];
  if (place !== 'hills') return;
  var FB = window.__football; if (!FB) return;
  var TRIP = 'pp.secretTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  // Same rule as the Berry Meadow Fix-It round: the trip must come from the Story map, for this place,
  // and belong to the player who is playing now. Otherwise go back to the games list.
  if (!trip || trip.place !== place || !trip.playerId || trip.playerId !== (A.Store.active() && A.Store.active().id)) {
    location.replace(A.ROOT + 'index.html?from=game#games'); return;
  }
  var P = A.Store.active(); if (!P) return;
  var NAME = 'Muffin Hills', BACK = 'Back to Muffin Hills';
  var mapURL = '../munch/index.html?mode=story&to=' + (A.Story2 ? A.Story2.LEVELS[2][0] : 0);

  function hits() { var d = P.games && P.games.football; return (d && d.hits) || 0; }
  var ROUND = 3, catches = 0, ended = false, leaving = false, readyAt = 0;
  var initialHits = hits(), lastHits = initialHits;

  var banner = document.createElement('div');
  banner.className = 'sl-game-banner'; banner.setAttribute('role', 'status');
  function showBanner() { banner.textContent = NAME + ' secret: ' + Math.min(catches, ROUND) + ' of ' + ROUND + ' catches'; }
  showBanner();
  document.body.appendChild(banner);

  function labelHome() {
    var h = document.getElementById('fbHome');
    if (h && h.getAttribute('aria-label') !== BACK) h.setAttribute('aria-label', BACK);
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
  A.secretRoundComplete = function () { return hits() - initialHits >= ROUND; };
  A.returnFromSecret = function () { goBack(A.secretRoundComplete()); };

  function endCard() {
    if (ended) return; ended = true;
    var ov = document.createElement('div');
    ov.className = 'sl-game-end'; ov.id = 'slSecretEnd';
    ov.innerHTML = '<div class="sl-game-card" role="dialog" aria-modal="true" aria-label="Secret round done">' +
      '<h2>Secret round done!</h2><p>You made ' + ROUND + ' catches! Let\'s go back to ' + NAME + '.</p>' +
      '<button type="button" id="slSecretGo">' + BACK + '</button></div>';
    document.body.appendChild(ov);
    Array.prototype.forEach.call(document.body.children, function (node) { if (node !== ov) node.inert = true; });
    var button = document.getElementById('slSecretGo');
    button.onclick = function () { goBack(true); };
    button.onkeydown = function (e) {
      if (e.key === 'Tab') e.preventDefault();
      if (e.key === 'Escape') { e.stopPropagation(); goBack(true); }
    };
    try { A.Audio.sfx('win'); } catch (e) {}
    try { A.Voice.say([{ text: 'Secret round done! You made ' + ROUND + ' catches! Let\'s go back to ' + NAME + '.' }], { kind: 'prompt' }); } catch (e) {}
    try { button.focus({ preventScroll: true }); } catch (e) {}
  }

  // Picnic Pass adds one to its saved hits count each time a pass is caught
  A.on('pass:resume', function (d) {
    if (readyAt && !ended) readyAt += d.ms;
  });
  setInterval(function () {
    if (A.PassTime && A.PassTime.paused()) return;
    labelHome();
    var n = hits();
    if (n > lastHits) { catches += n - lastHits; showBanner(); if (catches >= ROUND && !readyAt) readyAt = Date.now() + 1400; }
    lastHits = n;
    // let the catch (or touchdown) celebration play before the card
    if (readyAt && !ended && Date.now() >= readyAt) endCard();
  }, 250);

  window.__footballSecret = { place: place, catches: function () { return catches; }, round: ROUND, ended: function () { return ended; } };
})(window.Arcade);
