/* Moon Picnic — Story secret round (Pretzel Grove stump door). Loaded after moon.js.
   Only active with ?secret=woods, and only if the Story map started the trip (sessionStorage pp.secretTrip).
   Otherwise (no trip, another place, or another player) it sends the player back to the games list, like the Berry Meadow Fix-It round. A short round is one Moon Picnic trip: fill the rocket's fuel and land at the picnic.
   Then a card invites the kid back to Pretzel Grove. Home / Map also returns to the Grove map (early leave: no charm).
   Moon Picnic rules, questions and progress are unchanged; nothing is recorded for Story stops, mastery or scoring beyond what
   normal Moon Picnic play already records. */
(function (A) {
  'use strict';
  var m = /[?&]secret=([a-z]+)\b/.exec(location.search || ''); if (!m) return;
  var place = m[1];
  if (place !== 'woods') return;
  var MN = window.__moon; if (!MN) return;
  var TRIP = 'pp.secretTrip', trip = null;
  try { trip = JSON.parse(sessionStorage.getItem(TRIP) || 'null'); } catch (e) {}
  // Same rule as the Berry Meadow Fix-It round: the trip must come from the Story map, for this place,
  // and belong to the player who is playing now. Otherwise go back to the games list.
  if (!trip || trip.place !== place || !trip.playerId || trip.playerId !== (A.Store.active() && A.Store.active().id)) {
    location.replace(A.ROOT + 'index.html?from=game#games'); return;
  }
  var P = A.Store.active(); if (!P) return;
  var NAME = 'Pretzel Grove', BACK = 'Back to Pretzel Grove';
  var mapURL = '../munch/index.html?mode=story&to=' + (A.Story2 ? A.Story2.LEVELS[3][0] : 0);

  var ended = false, leaving = false, arrivedAt = 0;
  var G = MN.G;

  var banner = document.createElement('div');
  banner.className = 'sl-game-banner'; banner.setAttribute('role', 'status');
  banner.textContent = NAME + ' secret: fly to the picnic!';
  document.body.appendChild(banner);

  function atPicnic() { return G.view === 'pic' || G.view === 'book'; }
  function labelHome() {
    Array.prototype.forEach.call(document.querySelectorAll('.mp-home'), function (h) {
      if (h.getAttribute('aria-label') !== BACK) h.setAttribute('aria-label', BACK);
    });
    banner.classList.toggle('sl-gb-low', atPicnic());
    if (atPicnic() && banner.textContent.indexOf('landed') < 0) banner.textContent = NAME + ' secret: you made it to the picnic!';
  }

  function goBack(done) {
    if (leaving) return; leaving = true;
    try { trip.done = !!done || !!trip.done; sessionStorage.setItem(TRIP, JSON.stringify(trip)); } catch (e) {}
    try { A.Voice.stop(); } catch (e) {}
    try { A.Store.save(); } catch (e) {}
    if (!window.__noNav) location.href = mapURL;
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.mp-home');
    if (!t) return;
    e.stopImmediatePropagation(); e.preventDefault();
    goBack(atPicnic() || arrivedAt > 0);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    e.stopImmediatePropagation(); e.preventDefault();
    goBack(atPicnic() || arrivedAt > 0);
  }, true);

  function endCard() {
    if (ended) return; ended = true;
    var ov = document.createElement('div');
    ov.className = 'sl-game-end'; ov.id = 'slSecretEnd';
    ov.innerHTML = '<div class="sl-game-card" role="dialog" aria-modal="true" aria-label="Secret round done">' +
      '<h2>Secret round done!</h2><p>You flew to the picnic! Let\'s go back to ' + NAME + '.</p>' +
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
    try { A.Voice.say([{ text: 'Secret round done! You flew to the picnic! Let\'s go back to ' + NAME + '.' }], { kind: 'prompt' }); } catch (e) {}
    try { button.focus({ preventScroll: true }); } catch (e) {}
  }

  setInterval(function () {
    labelHome();
    if (atPicnic() && !arrivedAt) arrivedAt = Date.now();
    if (!arrivedAt || ended) return;
    // let the landing cheer (and a new sticker in My Space Book, if one lands) play first
    var bookBusy = G.view === 'book' || (G.newStk && !G.bookDone);
    if (!bookBusy && Date.now() - arrivedAt >= 2600) endCard();
  }, 250);

  window.__moonSecret = { place: place, arrived: function () { return arrivedAt > 0; }, ended: function () { return ended; } };
})(window.Arcade);
