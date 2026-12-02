/* Picnic Pals — Flash Cards grown-up page. Sits in the grown-up area (behind the grown-up question) as the "Flash Cards" tab.
   Shows every fact by level, coloured by box, the shakiest facts, and a few switches. Stays on this device. */
(function (A) {
  'use strict';
  var F = A.Flash;
  if (!F) return;
  var BOXNAME = ['Not seen yet', 'New or shaky', 'Getting there', 'Nearly there', 'Got it'];
  var CSS = '.fp-grid{display:flex;flex-wrap:wrap;gap:6px}.fp-t{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:64px;min-height:48px;padding:4px 6px;border-radius:12px;border:2px solid #d8cbf0;background:#f2ecfa;color:#5b4d7a;font:700 15px/1.1 system-ui,sans-serif}' +
    '.fp-t i{font-style:normal;font-size:9px;letter-spacing:1px;min-height:11px}.fp-t.b1{background:#fff0d8;border-color:#ffc66b}.fp-t.b2{background:#fff8c9;border-color:#f0d84a}.fp-t.b3{background:#e3f6d6;border-color:#9bd67a}.fp-t.b4{background:#bfe9cf;border-color:#4fb37e}' +
    '.fp-t.pin{box-shadow:inset 0 -3px 0 #ff8fa8}.fp-t.sel{outline:3px solid #5b4d7a}.fp-legend{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.fp-key{display:inline-flex;gap:6px;align-items:center}.fp-key i{display:inline-block;min-width:34px;padding:2px 6px;border-radius:8px;border:2px solid #d8cbf0;font-style:normal;font-size:9px;letter-spacing:1px;text-align:center}' +
    '.fp-key.b0 i{background:#f2ecfa;min-height:14px}.fp-key.b1 i{background:#fff0d8;border-color:#ffc66b}.fp-key.b2 i{background:#fff8c9;border-color:#f0d84a}.fp-key.b3 i{background:#e3f6d6;border-color:#9bd67a}.fp-key.b4 i{background:#bfe9cf;border-color:#4fb37e}' +
    '.fp-detail{position:sticky;top:0;z-index:2;background:#fbf9ff;border:2px solid #d8cbf0;border-radius:12px;padding:8px 12px;margin:8px 0;font-size:15px}.fp-row{display:flex;gap:8px;align-items:flex-start;margin:8px 0}';
  function css() { if (document.getElementById('fpCss')) return; var s = document.createElement('style'); s.id = 'fpCss'; s.textContent = CSS; document.head.appendChild(s); }
  function fmt(f) { return f.a + ' ' + (f.op === '+' ? '+' : '-') + ' ' + f.b; }
  function secs(ms) { return ms ? (Math.round(ms / 100) / 10) + ' s' : '-'; }
  function render(b, p) {
    if (!p) { b.innerHTML = '<p class="muted">No players yet.</p>'; return; }
    css(); var st = F.load(p), c = F.counts(st), h = '';
    h = '';
    var know = c.byBox[3] + c.byBox[4];
    h += '<div class="sum fp-sum"><div><b>' + know + '</b><span>facts known (box 3 or 4)</span></div><div><b>' + (c.byBox[1] + c.byBox[2]) + '</b><span>still learning</span></div>' +
      '<div><b>' + st.rounds + '</b><span>rounds played</span></div><div><b>' + st.picnics + '</b><span>picnics filled</span></div></div>';
    h += '<p class="muted fp-legend">Each tile is one fact. ' + [1, 2, 3, 4].map(function (i) { return '<span class="fp-key b' + i + '">' + (A.FlashArt ? '<img src="' + A.FlashArt.badge(i) + '" alt="" width="26" height="26" style="object-fit:contain">' : '') + '<i>' + '\u25CF'.repeat(i) + '</i> ' + BOXNAME[i] + '</span>'; }).join(' ') + ' <span class="fp-key b0"><i></i> Not seen yet</span></p>';
    var sh = F.shaky(st, 8);
    h += '<h3>Shakiest facts</h3>' + (sh.length ? '<p class="fp-shaky">' + sh.map(function (f) { return '<b>' + fmt(f) + '</b> = ' + f.ans + ' <small>(missed ' + st.facts[f.id].w + ')</small>'; }).join(' &nbsp; ') + '</p>' : '<p class="muted">Nothing shaky right now.</p>');
    h += '<div id="fpDetail" class="fp-detail" role="status" aria-live="polite">Tap a fact to see how it is going.</div>';
    F.LEVELS.forEach(function (lv) {
      var fl = F.levelFacts(lv.id), n = fl.filter(function (f) { return F.box(st, f.id) >= 3; }).length;
      h += '<h3>' + A.esc(lv.name) + ' <small class="muted">(' + A.esc(lv.note) + ') · ' + n + ' of ' + fl.length + ' known</small></h3><div class="fp-grid">' +
        fl.map(function (f) { var bx = F.box(st, f.id); return '<button type="button" class="fp-t b' + bx + (f.pinned ? ' pin' : '') + '" data-f="' + f.id + '" aria-label="' + fmt(f) + ', ' + BOXNAME[bx] + '"><span>' + fmt(f).replace(/ /g, '') + '</span><i>' + (bx ? '\u25CF'.repeat(bx) : '') + '</i></button>'; }).join('') + '</div>';
    });
    h += '<h3>Settings</h3><label class="fp-row"><input type="checkbox" id="fpPad"' + (st.noPad ? '' : ' checked') + '> Type the answer on a number pad for facts that are well known (otherwise answers are always picked from cards)</label>' +
      '<p><button type="button" class="sbtn" id="fpResetFact" disabled>Reset the selected fact</button> <button type="button" class="sbtn" id="fpResetAll">Reset all Flash Cards progress</button></p>';
    b.innerHTML = '<div class="fp">' + h + '</div>';
    var sel = null;
    A.$$('.fp-t', b).forEach(function (t) {
      t.addEventListener('click', function () {
        var f = F.BY[t.dataset.f], s = st.facts[f.id]; sel = f.id;
        A.$$('.fp-t', b).forEach(function (x) { x.classList.toggle('sel', x === t); });
        A.$('#fpResetFact', b).disabled = !s;
        A.$('#fpDetail', b).innerHTML = '<b>' + fmt(f) + ' = ' + f.ans + '</b> · ' + (s ? BOXNAME[s.b] + ' · seen ' + s.n + ' · right ' + s.r + ' · missed ' + s.w + ' · usual time ' + secs(s.ms) : 'not seen yet') + (f.pinned ? ' · one of the starter facts' : '');
      });
    });
    A.$('#fpPad', b).addEventListener('change', function (e) { st.noPad = !e.target.checked; F.save(p, st); });
    A.$('#fpResetFact', b).addEventListener('click', function () { if (!sel || !st.facts[sel]) return; delete st.facts[sel]; F.save(p, st); render(b, p); });
    A.$('#fpResetAll', b).addEventListener('click', function () {
      var go = A.UI && A.UI.confirm ? A.UI.confirm({ title: 'Reset all Flash Cards progress?', sub: 'This clears the facts and the picnic basket for this player. Stickers already earned stay.', yes: 'Reset', no: 'Keep it', danger: true }) : Promise.resolve(window.confirm('Reset all Flash Cards progress?'));
      go.then(function (ok) { if (!ok) return; var keep = st.picnics; var n = F.blank(); n.picnics = keep; F.save(p, n); render(b, p); });
    });
  }
  A.FlashParent = { render: render, BOXNAME: BOXNAME };
})(window.Arcade = window.Arcade || {});
