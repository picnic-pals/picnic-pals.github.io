/* Picnic Packer — Story secret round (Lemonade Lagoon sugar sandcastle). Loaded after packer.js.
   Only active with ?secret=lagoon, and only if the Story map started the trip (sessionStorage pp.secretTrip).
   Otherwise (no trip, another place, or another player) it sends the player back to the games list, like the Berry Meadow Fix-It round. A short round is 3 packed orders. Then a card invites the kid back to Lemonade Lagoon.
   Home / Map also returns to the Lagoon map (early leave: no charm). Packer rules, orders and progress are unchanged; nothing is
   recorded for Story stops, mastery or scoring beyond what normal Packer play already records. */
(function (A) {
  'use strict';
  var m = /[?&]secret=([a-z]+)\b/.exec(location.search || ''); if (!m) return;
  var place = m[1];
  if (place !== 'lagoon') return;
  var K = window.__packer; if (!K) return;
  var TRIP = 'pp.secretTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  // Same rule as the Berry Meadow Fix-It round: the trip must come from the Story map, for this place,
  // and belong to the player who is playing now. Otherwise go back to the games list.
  if (!trip || trip.place !== place || !trip.playerId || trip.playerId !== (A.Store.active() && A.Store.active().id)) {
    location.replace(A.ROOT + 'index.html?from=game#games'); return;
  }
  var P = A.Store.active(); if (!P) return;
  var NAME = 'Lemonade Lagoon', BACK = 'Back to Lemonade Lagoon';
  var mapURL = '../munch/index.html?mode=story&to=' + (A.Story2 ? A.Story2.LEVELS[1][0] : 0);

  var ROUND = 3, packed = 0, ended = false, leaving = false;
  var stats = P.games.packer || {};
  var initialOrders = stats.orders || 0, lastOrders = initialOrders;

  function orders() { var s = P.games.packer; return (s && s.orders) || 0; }

  var banner = document.createElement('div');
  banner.className = 'sl-game-banner'; banner.setAttribute('role', 'status');
  function showBanner() { banner.textContent = NAME + ' secret: ' + Math.min(packed, ROUND) + ' of ' + ROUND + ' orders packed'; }
  showBanner();
  document.body.appendChild(banner);

  var home = document.getElementById('pkHome');
  if (home) { home.textContent = 'Map'; home.setAttribute('aria-label', BACK); }

  function goBack(done) {
    if (leaving) return; leaving = true;
    try { trip.done = !!done || !!trip.done; sessionStorage.setItem(TRIP, JSON.stringify(trip)); } catch (e) {}
    try { A.Voice.stop(); } catch (e) {}
    try { A.Store.save(); } catch (e) {}
    if (!window.__noNav) location.href = mapURL;
  }
  // Home (header) and the win card's Home both go back to the Lagoon map
  // Use the game's Home route for pointer release and keyboard alike.
  // Read live progress in case Home precedes the next banner refresh.
  A.secretRoundComplete = function () { return orders() - initialOrders >= ROUND; };
  A.returnFromSecret = function () { goBack(A.secretRoundComplete()); };

  function endCard() {
    if (ended) return; ended = true;
    var ov = document.createElement('div');
    ov.className = 'sl-game-end'; ov.id = 'slSecretEnd';
    ov.innerHTML = '<div class="sl-game-card" role="dialog" aria-modal="true" aria-label="Secret round done">' +
      '<h2>Secret round done!</h2><p>You packed ' + ROUND + ' orders! Let\'s go back to ' + NAME + '.</p>' +
      '<button type="button" id="slSecretGo">' + BACK + '</button></div>';
    // Stage adopts body children. Keep the card outside the inert game layer.
    var host = document.querySelector("[data-stage-root]") || document.body;
    host.appendChild(ov);
    Array.prototype.forEach.call(host.children, function (node) { if (node !== ov) node.inert = true; });
    var button = document.getElementById('slSecretGo');
    button.onclick = function () { goBack(true); };
    button.onkeydown = function (e) {
      if (e.key === 'Tab') e.preventDefault();
      if (e.key === 'Escape') { e.stopPropagation(); goBack(true); }
    };
    try { A.Audio.sfx('win'); } catch (e) {}
    try { A.Voice.say([{ text: 'Secret round done! You packed ' + ROUND + ' orders! Let\'s go back to ' + NAME + '.' }], { kind: 'prompt' }); } catch (e) {}
    try { button.focus({ preventScroll: true }); } catch (e) {}
  }

  // Packer adds one to its saved orders count each time an order is packed
  setInterval(function () {
    var n = orders();
    if (n > lastOrders) { packed += n - lastOrders; showBanner(); }
    lastOrders = n;
    if (packed >= ROUND && !ended) endCard();
  }, 250);

  window.__packerSecret = { place: place, packed: function () { return packed; }, round: ROUND, ended: function () { return ended; } };
})(window.Arcade);
