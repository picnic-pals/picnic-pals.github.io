// WC ("working counter") mock: marks the page so WC.css applies, and makes a tap on the pitcher stir (same as tapping the spoon).
// Lock fix: lays a "front glass" copy of the pitcher over the wooden spoon, so the spoon reads as inside the pitcher.
(function () {
  document.documentElement.setAttribute('data-wc', '1');
  var tray = document.getElementById('tray');
  if (!tray || tray.__wcBound) return; tray.__wcBound = true;
  tray.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.spoon')) return;          // the spoon has its own tap/drag
    if (!e.target.closest || !e.target.closest('.pitcher')) return;
    /* wiring note (not in the designer file): only where the WC layout is on (aspect 6:5 and wider; portrait keeps the old behaviour),
       and not when the tap is on a piece in the cup (a tap there takes the piece out, as before). */
    if (window.matchMedia && !window.matchMedia('(min-aspect-ratio: 6/5)').matches) return;
    if (e.target.closest('.pile')) return;
    if (window.__stand && __stand.autoStir) __stand.autoStir();
  });

  var uid = 0;
  function front() {
    var pit = tray.querySelector('.cupspot .pitcher'), sp = tray.querySelector('.cupspot .spoon');
    var old = tray.querySelector('.wc-front');
    if (!pit || !sp) { if (old) old.remove(); return; }
    var svg = pit.querySelector('svg.psvg'); if (!svg) return;
    if (old && old.__src === svg) { place(old, pit); return; }
    if (old) old.remove();
    var c = svg.cloneNode(true); c.__src = svg;
    // unique ids so the clip path points at this copy
    var n = ++uid;
    c.querySelectorAll('[id]').forEach(function (el) { var o = el.id; el.id = o + '_wf' + n; c.querySelectorAll('[clip-path]').forEach(function (g) { if (g.getAttribute('clip-path') === 'url(#' + o + ')') g.setAttribute('clip-path', 'url(#' + el.id + ')'); }); });
    c.removeAttribute('class');
    var d = document.createElement('div'); d.className = 'wc-front'; d.__src = svg; d.setAttribute('aria-hidden', 'true');
    d.appendChild(c);
    sp.parentElement.insertBefore(d, sp.nextSibling);
    place(d, pit);
  }
  function place(d, pit) {
    var pr = pit.parentElement.getBoundingClientRect(), r = pit.getBoundingClientRect();
    var k = r.width / pit.offsetWidth || 1;
    d.style.left = ((r.left - pr.left) / k) + 'px'; d.style.top = ((r.top - pr.top) / k) + 'px';
    d.style.width = pit.offsetWidth + 'px'; d.style.height = pit.offsetHeight + 'px';
  }
  new MutationObserver(front).observe(tray, { childList: true, subtree: true });
  window.addEventListener('resize', front);
  front();
})();
