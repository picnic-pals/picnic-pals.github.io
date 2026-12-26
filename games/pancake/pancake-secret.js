/* Pancake Stack Race — Story secret round (Melon Bay rowboat). Loaded after pancake.js and pancake-syrup.js.
   Only active with ?secret=bay, and only if the Story map started the trip (sessionStorage pp.secretTrip).
   Otherwise (no trip, another place, or another player) it sends the player back to the games list, like the Berry Meadow Fix-It round.
   A short round is 3 finished orders. Then a card invites the kid back to Melon Bay.
   Home / Map also returns to the Bay map (early leave: no charm). Pancake rules, orders and progress are unchanged; nothing is
   recorded for Story stops, mastery or scoring beyond what normal Pancake Stack Race play already records. */
(function (A) {
  'use strict';
  var m = /[?&]secret=([a-z]+)\b/.exec(location.search || ''); if (!m) return;
  var place = m[1];
  if (place !== 'bay') return;
  var K = window.__pancake; if (!K) return;
  var TRIP = 'pp.secretTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  // Same rule as the Berry Meadow Fix-It round: the trip must come from the Story map, for this place,
  // and belong to the player who is playing now. Otherwise go back to the games list.
  if (!trip || trip.place !== place || !trip.playerId || trip.playerId !== (A.Store.active() && A.Store.active().id)) {
    location.replace(A.ROOT + 'index.html?from=game#games'); return;
  }
  var P = A.Store.active(); if (!P) return;
  var NAME = 'Melon Bay', BACK = 'Back to Melon Bay';
  var mapURL = '../munch/index.html?mode=story&to=' + (A.Story2 ? A.Story2.LEVELS[5][0] : 0);

  function orders() { var s = P.games && P.games.pancake; return (s && s.orders) || 0; }
  var ROUND = 3, made = 0, ended = false, leaving = false, readyAt = 0;
  var initialOrders = orders(), lastOrders = initialOrders;

  var banner = document.createElement('div');
  banner.className = 'sl-game-banner sl-pancake'; banner.setAttribute('role', 'status');
  function showBanner() { banner.textContent = NAME + ' secret: ' + Math.min(made, ROUND) + ' of ' + ROUND + ' orders made'; }
  showBanner();
  document.body.appendChild(banner);

  function labelHome() {
    var h = document.getElementById('pcHome');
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
  A.secretRoundComplete = function () { return orders() - initialOrders >= ROUND; };
  A.returnFromSecret = function () { goBack(A.secretRoundComplete()); };

  function endCard() {
    if (ended) return; ended = true;
    var ov = document.createElement('div');
    ov.className = 'sl-game-end'; ov.id = 'slSecretEnd';
    ov.innerHTML = '<div class="sl-game-card" role="dialog" aria-modal="true" aria-label="Secret round done">' +
      '<h2>Secret round done!</h2><p>You made ' + ROUND + ' orders! Let\'s go back to ' + NAME + '.</p>' +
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
    try { A.Voice.say([{ text: 'Secret round done! You made ' + ROUND + ' orders! Let\'s go back to ' + NAME + '.' }], { kind: 'prompt' }); } catch (e) {}
    try { button.focus({ preventScroll: true }); } catch (e) {}
  }

  // Pancake adds one to its saved orders count each time an order is finished
  setInterval(function () {
    labelHome();
    var n = orders();
    if (n > lastOrders) { made += n - lastOrders; showBanner(); if (made >= ROUND && !readyAt) readyAt = Date.now() + 900; }
    lastOrders = n;
    // let the "Order up!" cheer play before the card
    if (readyAt && !ended && Date.now() >= readyAt) endCard();
  }, 250);

  window.__pancakeSecret = { place: place, made: function () { return made; }, round: ROUND, ended: function () { return ended; } };
})(window.Arcade);
