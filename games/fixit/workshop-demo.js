/* Workshop Challenge demo (age 6+): two harder Fix-It Shop sample jobs, placeholder SVG art.
   Sample 1 "Plan-then-Go": replace a missing bench seat board. Load 3 tools in order, then press Go.
     Right plan: tape measure, saw, hammer (measure the gap, cut the spare board, nail it in).
   Sample 2 "Inspect-and-Test": a picnic wagon with 3 hidden problems. Fix each, then press Test.
     Loose wheel nut -> wrench; splintery handle -> sandpaper; nail sticking up on the side rail -> hammer.
   Demo only: it never reads or writes Fix-It progress, stars, scoring or mastery.
   Opens from the "Workshop Challenge" button (age 6+ only, never in secret rounds) or games/fixit/index.html?demo=workshop. */
(function (A) {
  'use strict';
  var K = A.FixIt, $ = A.$, P = A.Store && A.Store.active();
  if (!P || !K) return;

  var params = new URLSearchParams(location.search);
  var secret = params.has('secret');
  var direct = params.get('demo') === 'workshop';
  var tier = K.tierOf(P);
  var root = $('#fixit');
  if (!root || secret) return;

  var TOOLS = K.TOOL_BY;
  var PLAN_TRAY = ['tape', 'saw', 'hammer', 'screwdriver', 'glue', 'paintbrush'];
  var WAGON_TRAY = ['wrench', 'screwdriver', 'sandpaper', 'saw', 'hammer', 'glue'];
  var RIGHT = ['tape', 'saw', 'hammer'];
  var MOCHI = A.ROOT + 'assets/picnic/friends/mochi/';
  var SPEAKER = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 15 H13 L22 7 V33 L13 25 H6 Z" fill="#4a3424"/><path d="M27 13 Q32 20 27 27 M31 9 Q39 20 31 31" fill="none" stroke="#4a3424" stroke-width="3.5" stroke-linecap="round"/></svg>';

  var demo = null, sample = 'plan', timers = [], lastSay = '', runId = 0;
  var plan = { slots: [null, null, null], state: 'idle', result: null };
  var wagon = { fixed: { nut: false, handle: false, nail: false }, sel: null, state: 'idle', lastFail: null };

  function later(fn, ms) { var id = runId; var t = setTimeout(function () { if (id === runId) fn(); }, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; runId++; }
  function sfx(n) { try { A.Audio.sfx(n); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(text, kind) {
    if (!text) return;
    lastSay = text;
    try { A.Voice.say([{ text: text }], { kind: kind || 'tap', bubble: false }); } catch (e) {}
  }
  function toolImg(id) { return 'art/toolbox/' + id + '.webp'; }
  function word(id) { return TOOLS[id] ? TOOLS[id].word : id; }

  /* ======================= entry button ======================= */
  function addEntry() {
    if (tier !== 'big' || $('#wsEntry')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'wsEntry'; b.textContent = 'Workshop Challenge';
    b.setAttribute('aria-label', 'Workshop Challenge demo');
    b.onclick = function () { sfx('tap'); open('plan'); };
    root.appendChild(b);
  }

  /* ======================= shell ======================= */
  function open(which) {
    if (!demo) {
      demo = document.createElement('div');
      demo.id = 'wsDemo';
      root.appendChild(demo);
    }
    demo.hidden = false;
    var entry = $('#wsEntry'); if (entry) entry.hidden = true;
    try { A.Voice.stop(); } catch (e) {}
    show(which || 'plan');
  }
  function close() {
    var hadWin = !!(demo && demo.querySelector('.ws-win'));
    clearTimers();
    try { A.Voice.stop(); } catch (e) {}
    if (demo) demo.hidden = true;
    var entry = $('#wsEntry'); if (entry) entry.hidden = false;
    if (direct) { direct = false; try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    if (hadWin || winReturn) restoreWinFocus(true);
  }

  function show(which) {
    var hadWin = !!(demo && demo.querySelector('.ws-win'));
    clearTimers();
    sample = which;
    demo.innerHTML =
      '<div class="ws-top">' +
        '<button type="button" class="ws-back" id="wsBack">Back</button>' +
        '<div class="ws-tabs" role="tablist">' +
          '<button type="button" class="ws-tab' + (which === 'plan' ? ' on' : '') + '" data-sample="plan" role="tab" aria-selected="' + (which === 'plan') + '">1 Bench Plan</button>' +
          '<button type="button" class="ws-tab' + (which === 'wagon' ? ' on' : '') + '" data-sample="wagon" role="tab" aria-selected="' + (which === 'wagon') + '">2 Wagon Check</button>' +
        '</div>' +
      '</div>' +
      '<div class="ws-prompt"><div class="ws-ptext" id="wsPrompt"></div><button type="button" class="ws-speak" id="wsSpeak" aria-label="Hear it">' + SPEAKER + '</button></div>' +
      '<div class="ws-scene" id="wsScene"></div>' +
      '<div class="ws-msg" id="wsMsg" aria-live="polite"></div>' +
      '<div class="ws-controls" id="wsControls"></div>';
    $('#wsBack').onclick = function () { sfx('tap'); close(); };
    demo.querySelectorAll('.ws-tab').forEach(function (t) {
      t.onclick = function () { sfx('tap'); if (t.getAttribute('data-sample') !== sample) show(t.getAttribute('data-sample')); };
    });
    $('#wsSpeak').onclick = function () { say($('#wsPrompt').textContent, 'tap'); };
    if (which === 'plan') { plan = { slots: [null, null, null], state: 'idle', result: null }; renderPlan(); }
    else { wagon = { fixed: { nut: false, handle: false, nail: false }, sel: null, state: 'idle', lastFail: null }; renderWagon(); }
    if (hadWin || winReturn) restoreWinFocus(false);
  }

  function setPrompt(t) { var p = $('#wsPrompt'); if (p) p.textContent = t; }
  function msg(t, cls) { var m = $('#wsMsg'); if (!m) return; m.textContent = t || ''; m.className = 'ws-msg' + (cls ? ' ' + cls : ''); }

  /* ======================= Sample 1: Plan-then-Go ======================= */
  var PLAN_PROMPT = 'This bench is missing a seat board. Plan the repair: put 3 tools in order, then press Go!';

  function benchSvg(view) {
    /* view: start | measured | cut | placed | done | short | long | glue | screw | paint */
    view = view || 'start';
    var S = 'stroke="#4a3424" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
    var filled = view === 'placed' || view === 'done';
    var s = '<svg class="ws-svg" id="wsBench" viewBox="0 0 600 340" role="img" aria-label="A picnic bench missing one seat board, with a long spare board and nails beside it">';
    s += '<ellipse cx="300" cy="312" rx="285" ry="18" fill="#d9b98a" opacity=".5"/>';
    /* legs */
    s += '<g ' + S + ' fill="#a8703c"><path d="M118 214 L92 306 L124 306 L150 214 Z"/><path d="M482 214 L508 306 L476 306 L450 214 Z"/>' +
      '<path d="M150 150 L150 214 L166 214 L166 150 Z"/><path d="M434 150 L434 214 L450 214 L450 150 Z"/></g>';
    /* table top (back) */
    s += '<g ' + S + '><rect x="196" y="118" width="208" height="24" rx="8" fill="#c98a4b"/><path d="M214 142 L214 196 M386 142 L386 196" stroke="#4a3424" stroke-width="10"/></g>';
    /* seat boards: left, gap, right */
    s += '<g ' + S + '><rect x="62" y="186" width="206" height="30" rx="8" fill="#e0a866"/><rect x="332" y="186" width="206" height="30" rx="8" fill="#e0a866"/></g>';
    if (view === 'paint') s += '<g><rect x="66" y="189" width="198" height="24" rx="6" fill="#8fd0f0" opacity=".85"/><rect x="336" y="189" width="198" height="24" rx="6" fill="#8fd0f0" opacity=".85"/></g>';
    if (!filled) {
      s += '<g id="wsGap"><rect x="270" y="188" width="60" height="26" rx="4" fill="#8a5e36" opacity=".55" stroke="#6b4423" stroke-width="3" stroke-dasharray="7 5"/>' +
        '<rect x="282" y="216" width="36" height="8" fill="#8a5e36" opacity=".35"/></g>';
    } else {
      s += '<g id="wsNewBoard"><rect x="268" y="186" width="64" height="30" rx="6" fill="#f6cf9a" ' + S + '/>';
      if (view === 'done') s += '<circle cx="280" cy="201" r="4" fill="#6b6b6b"/><circle cx="320" cy="201" r="4" fill="#6b6b6b"/>';
      else s += '<circle cx="280" cy="201" r="4.5" fill="#d0d0d0" stroke="#4a3424" stroke-width="2"/><circle cx="320" cy="201" r="4.5" fill="#d0d0d0" stroke="#4a3424" stroke-width="2"/>';
      s += '</g>';
    }
    /* spare board lying in front of the bench */
    var spareGone = filled || view === 'long';
    if (!spareGone) {
      var w = view === 'cut' ? 64 : view === 'short' ? 36 : 190;
      var x = view === 'short' ? 300 - w / 2 : 150 - w / 2;
      var y = view === 'short' ? 190 : 284;
      s += '<g id="wsSpare">' + (view === 'short' ? '<g class="ws-anim-drop">' : '') + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="26" rx="6" fill="#f6cf9a" ' + S + '/>' +
        '<path d="M' + (x + 10) + ' ' + (y + 13) + ' L' + (x + w - 10) + ' ' + (y + 13) + '" stroke="#d2a066" stroke-width="3" stroke-linecap="round"/>' + (view === 'short' ? '</g>' : '') + '</g>';
      if (view === 'cut') s += '<rect x="' + (x + w + 8) + '" y="284" width="40" height="26" rx="6" fill="#f6cf9a" stroke="#4a3424" stroke-width="3" stroke-dasharray="5 4" opacity=".6"/>';
      if (view === 'short') s += '<text x="300" y="160" text-anchor="middle" font-size="22" font-weight="800" fill="#b3402a">too short!</text>';
    }
    /* nails waiting on the ground */
    if (view !== 'done') s += '<g stroke="#4a3424" stroke-width="2.5" fill="#c4c4c4"><path d="M520 262 L546 262 L546 267 L520 267 Z"/><path d="M544 257 L550 257 L550 272 L544 272 Z"/>' +
      '<path d="M520 280 L546 280 L546 285 L520 285 Z"/><path d="M544 275 L550 275 L550 290 L544 290 Z"/></g>';
    /* long board nailed on top, sticking out past both ends */
    if (view === 'long') {
      s += '<g id="wsLong" class="ws-anim-bonk"><rect x="8" y="156" width="584" height="28" rx="6" fill="#f6cf9a" ' + S + '/>' +
        '<circle cx="280" cy="170" r="4" fill="#9a9a9a"/><circle cx="320" cy="170" r="4" fill="#9a9a9a"/>' +
        '<text x="300" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="#b3402a">too long!</text></g>';
    }
    if (view === 'measured') {
      s += '<g id="wsTape"><rect x="262" y="222" width="76" height="18" rx="3" fill="#ffe066" stroke="#4a3424" stroke-width="3"/>' +
        '<path d="M276 222 v8 M288 222 v12 M300 222 v8 M312 222 v12 M324 222 v8" stroke="#4a3424" stroke-width="2"/>' +
        '<rect x="236" y="218" width="28" height="26" rx="6" fill="#f2b632" stroke="#4a3424" stroke-width="3"/></g>';
    }
    if (view === 'glue') s += '<g class="ws-anim-shake"><path d="M272 186 q8 20 16 0 q8 22 16 0 q8 18 16 0" fill="none" stroke="#fff6d8" stroke-width="7" stroke-linecap="round"/><path d="M272 186 q8 20 16 0 q8 22 16 0 q8 18 16 0" fill="none" stroke="#dccb8c" stroke-width="2.5"/></g>';
    if (view === 'screw') s += '<g class="ws-anim-shake" stroke="#4a3424" stroke-width="3"><path d="M296 140 L304 140 L304 172 L300 180 L296 172 Z" fill="#b8b8b8"/><path d="M290 138 L310 138"/></g>';
    if (view === 'done') {
      s += '<image class="ws-mochi ws-anim-hop" href="' + MOCHI + 'cheering_256.webp" x="238" y="62" width="124" height="124"/>';
      s += confetti();
    }
    s += '</svg>';
    return s;
  }
  function confetti() {
    var cols = ['#ff8fab', '#ffd23c', '#7fd18f', '#8fd0f0', '#c9a0ff'], out = '<g class="ws-confetti">';
    for (var i = 0; i < 18; i++) {
      var x = 30 + (i * 31) % 540, d = (i % 5) * 0.12;
      out += '<rect x="' + x + '" y="0" width="10" height="14" rx="2" fill="' + cols[i % cols.length] + '" style="animation-delay:' + d + 's"/>';
    }
    return out + '</g>';
  }

  function renderPlan() {
    setPrompt(PLAN_PROMPT);
    var view = 'start';
    if (plan.state === 'won') view = 'done';
    else if (plan.state === 'wrong' && plan.result) view = plan.result.view;
    $('#wsScene').innerHTML = benchSvg(view);
    var c = $('#wsControls');
    var slots = plan.slots.map(function (id, i) {
      var cls = 'ws-slot' + (id ? ' full' : '');
      if (plan.lit === i) cls += ' lit';
      if (plan.state === 'wrong' && plan.result && plan.result.at === i) cls += ' bad';
      if (plan.state === 'won') cls += ' good';
      return '<button type="button" class="' + cls + '" data-slot="' + i + '" aria-label="Step ' + (i + 1) + (id ? ': ' + word(id) : ': empty') + '">' +
        '<span class="ws-num">' + (i + 1) + '</span>' + (id ? '<img src="' + toolImg(id) + '" alt=""><span class="ws-sword">' + esc(word(id)) + '</span>' : '') + '</button>';
    }).join('');
    var full = plan.slots.every(Boolean);
    var locked = plan.state === 'running' || plan.state === 'won';
    c.innerHTML = '<div class="ws-slots">' + slots + '</div>' +
      '<div class="ws-tray" id="wsTray">' + PLAN_TRAY.map(function (id) {
        return '<button type="button" class="ws-tool' + (plan.slots.indexOf(id) >= 0 ? ' used' : '') + '" data-tool="' + id + '" aria-label="' + esc(word(id)) + '"><img src="' + toolImg(id) + '" alt=""><span>' + esc(word(id)) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="ws-actions"><button type="button" class="ws-btn ws-clear" id="wsClear"' + (locked ? ' disabled' : '') + '>Clear</button>' +
      (plan.state === 'won' ? '<button type="button" class="ws-btn ws-go" id="wsAgain">Play Again</button>'
        : '<button type="button" class="ws-btn ws-go" id="wsGo"' + (!full || locked ? ' disabled' : '') + '>Go!</button>') + '</div>';
    c.querySelectorAll('.ws-slot').forEach(function (b) {
      b.onclick = function () {
        if (plan.state === 'running' || plan.state === 'won') return;
        var i = +b.getAttribute('data-slot');
        if (plan.slots[i]) { sfx('pop'); plan.slots[i] = null; plan.state = 'idle'; plan.result = null; plan.lit = -1; renderPlan(); msg('Pick a tool for step ' + (i + 1) + '.'); }
      };
    });
    c.querySelectorAll('.ws-tool').forEach(function (b) {
      b.onclick = function () {
        if (plan.state === 'running' || plan.state === 'won') return;
        var id = b.getAttribute('data-tool'), i = plan.slots.indexOf(null);
        sfx('tap');
        if (i < 0) { msg('All 3 steps are full. Tap a step to change it, or press Go!', 'hint'); say('All three steps are full. Tap a step to change it, or press Go!'); return; }
        plan.slots[i] = id; plan.state = 'idle'; plan.result = null; plan.lit = -1;
        say(word(id), 'tap');
        renderPlan();
        var left = plan.slots.filter(function (x) { return !x; }).length;
        msg(left ? 'Step ' + (i + 1) + ': ' + word(id) + '. Pick ' + left + ' more.' : 'Plan ready! Press Go! to try it.');
      };
    });
    $('#wsClear').onclick = function () {
      if (plan.state === 'running' || plan.state === 'won') return;
      sfx('pop'); plan = { slots: [null, null, null], state: 'idle', result: null }; renderPlan(); msg('Plan cleared. Put 3 tools in order.');
    };
    var go = $('#wsGo'); if (go) go.onclick = runPlan;
    var again = $('#wsAgain'); if (again) again.onclick = function () { sfx('tap'); plan = { slots: [null, null, null], state: 'idle', result: null }; renderPlan(); msg('Put 3 tools in order, then press Go!'); say(PLAN_PROMPT, 'prompt'); };
    if (plan.state === 'idle' && !$('#wsMsg').textContent) { msg('Tap tools to fill steps 1, 2 and 3.'); say(PLAN_PROMPT, 'prompt'); }
    if (plan.state === 'won') winCard('Nice plan! Measure, cut, nail!', 'plan');
  }

  /* Evaluate a full plan. Returns { ok, at, view, text } for the first problem, in play order. */
  function judgePlan(slots) {
    var seen = {};
    for (var i = 0; i < 3; i++) {
      var t = slots[i];
      if (seen[t]) return { ok: false, at: i, view: 'start', text: 'You used the ' + word(t) + ' twice! Each step needs its own tool.' };
      seen[t] = true;
      if (t === 'glue') return { ok: false, at: i, view: 'glue', text: "Glue won't hold a whole bench seat! You need nails and a hammer." };
      if (t === 'screwdriver') return { ok: false, at: i, view: 'screw', text: "These are nails, not screws. A screwdriver can't tap nails in!" };
      if (t === 'paintbrush') return { ok: false, at: i, view: 'paint', text: "Pretty paint, but there's still a big hole in the bench!" };
      if (t !== RIGHT[i]) {
        if (t === 'saw') return { ok: false, at: i, view: 'short', text: 'Oops! Without measuring first, the board came out too short!' };
        if (t === 'hammer' && slots.indexOf('tape') > i) return { ok: false, at: i, view: 'long', text: 'You need a measured, cut board before you can nail it in!' };
        if (t === 'hammer') return { ok: false, at: i, view: 'long', text: 'Bonk! That board is way too long to nail on yet!' };
        if (t === 'tape') return { ok: false, at: i, view: 'measured', text: 'Measuring again? The gap is already measured. What comes next?' };
      }
    }
    return { ok: true };
  }

  var STEP_OK = [
    { view: 'measured', text: 'Step 1: The tape measure zips across the gap. Now we know how long the board should be!' },
    { view: 'cut', text: 'Step 2: Zzzzip! The saw cuts the spare board to just the right length.' },
    { view: 'done', text: 'Step 3: The board fits in the gap, and the hammer taps the nails in.' }
  ];

  function runPlan() {
    if (plan.state === 'running' || !plan.slots.every(Boolean)) return;
    sfx('tap');
    plan.state = 'running'; plan.result = null; plan.lit = -1;
    var res = judgePlan(plan.slots);
    var stopAt = res.ok ? 3 : res.at;
    renderPlan();
    msg('Here goes your plan...');
    var i = 0;
    (function next() {
      if (i < stopAt) {
        plan.lit = i; renderPlan();
        $('#wsScene').innerHTML = benchSvg(STEP_OK[i].view === 'done' ? 'placed' : STEP_OK[i].view);
        msg(STEP_OK[i].text); say(STEP_OK[i].text);
        sfx('pop');
        i++;
        later(next, 1900);
        return;
      }
      plan.lit = -1;
      if (res.ok) {
        plan.state = 'won'; sfx('yay');
        renderPlan();
        msg('Nice plan! Measure, cut, nail. The bench is strong as new!', 'yay');
        say('Nice plan! Measure, cut, nail. The bench is strong as new!', 'chatter');
        return;
      }
      plan.state = 'wrong'; plan.result = res;
      sfx('boing');
      renderPlan();
      msg(res.text, 'oops');
      say(res.text + ' Change your plan and press Go again!');
      later(function () { if (plan.state === 'wrong') msg(res.text + ' Change your plan and press Go again!', 'oops'); }, 2600);
    })();
  }

  /* ======================= Sample 2: Inspect-and-Test ======================= */
  var WAGON_PROMPT = 'Mochi wants to ride this picnic wagon, but 3 things are broken. Find and fix all 3, then press Test!';
  var SPOTS = {
    nut: { name: 'wheel nut', tool: 'wrench' },
    handle: { name: 'handle', tool: 'sandpaper' },
    nail: { name: 'side rail nail', tool: 'hammer' }
  };
  var ORDER2 = ['nut', 'handle', 'nail'];
  var WRONG2 = {
    nut: {
      screwdriver: "A screwdriver can't grab a hex nut! Try something that grips nuts and bolts.",
      sandpaper: "Sanding won't tighten a loose nut. What turns nuts and bolts?",
      saw: "A saw cuts wood. It can't tighten a nut!",
      hammer: 'Bonk! Banging the nut only makes it looser. What turns nuts tight?',
      glue: 'Glue would stick the wheel so it cannot spin! What tightens a nut?'
    },
    handle: {
      wrench: "A wrench can't smooth rough wood. What rubs splinters smooth?",
      screwdriver: "A screwdriver can't smooth rough wood. What rubs splinters smooth?",
      saw: 'Sawing the handle would make it shorter, not smoother!',
      hammer: 'Bonking the splinters does not make them smooth. What rubs rough wood smooth?',
      glue: 'Sticky splinters! What rubs rough wood smooth?'
    },
    nail: {
      wrench: "A wrench can't push a nail down. What taps nails in?",
      screwdriver: "This is a nail, not a screw. A screwdriver can't tap it down!",
      sandpaper: 'Sanding around a pokey nail still leaves it sticking up!',
      saw: 'A saw would cut the rail, not fix the nail!',
      glue: 'Glue on a pokey nail is still pokey! What taps nails in?'
    }
  };
  var FIXED_SAY = { nut: 'Tight! The wheel nut is snug now.', handle: 'Smooth! No more splinters on the handle.', nail: 'Tap, tap! The nail is flat now.' };
  var FAIL_TEST = {
    nut: { text: 'Whoa! A wheel came loose!', view: 'nut' },
    handle: { text: 'Ouch! The handle is still rough and splintery!', view: 'handle' },
    nail: { text: 'Clank! Something on the side is still sticking out!', view: 'nail' }
  };

  function fixedCount() { return ORDER2.filter(function (k) { return wagon.fixed[k]; }).length; }

  function wagonSvg(opt) {
    opt = opt || {};
    var f = wagon.fixed, fail = opt.fail;
    var s = '<svg class="ws-svg" id="wsWagonSvg" viewBox="0 0 600 340" role="img" aria-label="A red picnic wagon on the workbench">';
    s += '<rect x="20" y="286" width="560" height="22" rx="6" fill="#b9854f" stroke="#4a3424" stroke-width="4"/>';
    s += '<rect x="60" y="308" width="22" height="26" fill="#9a6a3c" stroke="#4a3424" stroke-width="4"/><rect x="518" y="308" width="22" height="26" fill="#9a6a3c" stroke="#4a3424" stroke-width="4"/>';
    s += '<g id="wsWagon" class="ws-wagon-move"' + (opt.dx ? ' transform="translate(' + opt.dx + ' 0)"' : '') + '>';
    if (opt.mochi) s += '<image class="ws-mochi" href="' + MOCHI + (opt.mochiPose || 'happy') + '_256.webp" x="262" y="62" width="120" height="120"/>';
    /* handle: from front of wagon down-left */
    s += '<g id="wsHandle"><path d="M170 190 L70 236" stroke="#4a3424" stroke-width="16" stroke-linecap="round"/><path d="M170 190 L70 236" stroke="#d9a066" stroke-width="9" stroke-linecap="round"/>';
    s += '<rect x="44" y="226" width="34" height="18" rx="8" transform="rotate(-24 61 235)" fill="#c98a4b" stroke="#4a3424" stroke-width="4"/>';
    if (!f.handle) s += '<g id="wsSplinters" stroke="#5a3216" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="#f3cf9c"><path d="M90 226 l-6 -16 l8 12 l4 -10 l2 12 Z"/><path d="M108 218 l-2 -18 l7 13 l5 -9 l0 12 Z"/><path d="M126 210 l1 -17 l6 14 l6 -8 l-2 12 Z"/><path d="M98 232 l-14 10 l12 -4 l-4 8"/><path d="M120 222 l-14 12 l12 -5"/><path d="M138 212 l-12 12"/></g>';
    s += '</g>';
    /* body */
    s += '<rect x="160" y="150" width="300" height="90" rx="12" fill="#e2554b" stroke="#4a3424" stroke-width="5"/>';
    s += '<rect x="172" y="162" width="276" height="20" rx="6" fill="#ef7a6d"/>';
    /* side rail on top */
    s += '<g id="wsRail"><rect x="176" y="128" width="270" height="16" rx="6" fill="#e0a866" stroke="#4a3424" stroke-width="4"/>' +
      '<rect x="190" y="142" width="10" height="12" fill="#c98a4b" stroke="#4a3424" stroke-width="3"/><rect x="420" y="142" width="10" height="12" fill="#c98a4b" stroke="#4a3424" stroke-width="3"/></g>';
    if (!f.nail) s += '<g id="wsNail" class="' + (fail === 'nail' ? 'ws-anim-shake' : '') + '"><rect x="328" y="84" width="10" height="46" fill="#cfcfcf" stroke="#4a3424" stroke-width="3"/><path d="M328 130 L338 130 L333 136 Z" fill="#cfcfcf" stroke="#4a3424" stroke-width="2"/><rect x="316" y="78" width="34" height="9" rx="3" fill="#e2e2e2" stroke="#4a3424" stroke-width="3"/></g>';
    else s += '<rect x="318" y="123" width="30" height="6" rx="2" fill="#9a9a9a" stroke="#4a3424" stroke-width="2"/>';
    /* wheels */
    function wheel(cx, cls, gone) {
      return '<g class="' + cls + '"' + (gone ? ' transform="translate(' + (cx + 40) + ' 300) rotate(70) translate(' + (-cx) + ' -262)"' : '') + ' transform-origin="' + cx + ' 262">' +
        '<circle cx="' + cx + '" cy="262" r="36" fill="#3d3d3d" stroke="#4a3424" stroke-width="5"/><circle cx="' + cx + '" cy="262" r="22" fill="#f3e3c3" stroke="#4a3424" stroke-width="3"/>' +
        '<path d="M' + cx + ' 242 V282 M' + (cx - 20) + ' 262 H' + (cx + 20) + '" stroke="#4a3424" stroke-width="3"/></g>';
    }
    s += wheel(225, 'ws-backwheel' + (opt.roll ? ' ws-wheel-roll' : ''), false);
    var loose = !f.nut;
    s += '<g id="wsFrontWheel"' + (fail === 'nut' ? ' class="ws-wheel-off"' : '') + '>' + wheel(400, (opt.roll && !loose ? 'ws-wheel-roll' : '') + (loose && (opt.roll || fail === 'nut') ? ' ws-wheel-wobble' : ''), false) + '</g>';
    /* wheel nut on the front wheel hub */
    if (fail !== 'nut') {
      if (!f.nut) s += '<g id="wsNut" transform="translate(400 262) rotate(18)"><polygon points="0,-17 14.5,-8.5 14.5,8.5 0,17 -14.5,8.5 -14.5,-8.5" fill="#c8c8c8" stroke="#4a3424" stroke-width="3.5"/><circle r="5" fill="#8a8a8a"/></g>' +
        '<g stroke="#b3402a" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M421 240 q6 -8 12 -4"/><path d="M427 252 q9 -3 12 -9"/></g>';
      else s += '<g id="wsNut" transform="translate(400 262)"><polygon points="0,-11 9.5,-5.5 9.5,5.5 0,11 -9.5,5.5 -9.5,-5.5" fill="#d0d0d0" stroke="#4a3424" stroke-width="3"/><circle r="3.5" fill="#8a8a8a"/></g>';
    }
    s += '</g>';
    /* tap targets (invisible, generous) */
    if (!opt.testing) {
      s += '<circle class="ws-spot" data-spot="handle" cx="105" cy="222" r="52" fill="#fff" fill-opacity="0"/>';
      s += '<circle class="ws-spot" data-spot="nut" cx="400" cy="262" r="46" fill="#fff" fill-opacity="0"/>';
      s += '<circle class="ws-spot" data-spot="nail" cx="333" cy="116" r="40" fill="#fff" fill-opacity="0"/>';
      s += '<rect class="ws-spot" data-spot="" x="0" y="0" width="600" height="340" fill="#fff" fill-opacity="0"/>';
      /* put background first so spots win */
    }
    if (wagon.sel && !opt.testing) {
      var c = { nut: [400, 262, 50], handle: [105, 222, 56], nail: [333, 116, 40] }[wagon.sel];
      s += '<circle class="ws-spot-focus" cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" pointer-events="none"/>';
    }
    if (opt.win) s += confetti();
    s += '</svg>';
    /* reorder: background rect should be first in paint order for hit testing */
    return s.replace(/(<rect class="ws-spot" data-spot=""[^>]*\/>)/, '');
  }

  function renderWagon(opt) {
    opt = opt || {};
    setPrompt(WAGON_PROMPT);
    var html = wagonSvg(opt);
    $('#wsScene').innerHTML = html;
    /* background tap area goes behind the spots */
    var svg = $('#wsWagonSvg');
    if (svg && !opt.testing) {
      var bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      bg.setAttribute('class', 'ws-spot'); bg.setAttribute('data-spot', '');
      bg.setAttribute('x', '0'); bg.setAttribute('y', '0'); bg.setAttribute('width', '600'); bg.setAttribute('height', '340');
      bg.setAttribute('fill', '#fff'); bg.setAttribute('fill-opacity', '0');
      svg.insertBefore(bg, svg.firstChild.nextSibling.nextSibling);
    }
    var n = fixedCount();
    var dots = ''; for (var i = 0; i < 3; i++) dots += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    var busy = wagon.state === 'testing' || wagon.state === 'fixing';
    var c = $('#wsControls');
    c.innerHTML = '<div class="ws-status"><span class="ws-pill" id="wsCount">' + n + ' of 3 fixed' + dots + '</span></div>' +
      '<div class="ws-tray' + (wagon.sel ? '' : ' dim') + '" id="wsTray">' + WAGON_TRAY.map(function (id) {
        return '<button type="button" class="ws-tool" data-tool="' + id + '" aria-label="' + esc(word(id)) + '"><img src="' + toolImg(id) + '" alt=""><span>' + esc(word(id)) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="ws-actions">' + (wagon.state === 'won' ? '<button type="button" class="ws-btn ws-test" id="wsAgain">Play Again</button>'
        : '<button type="button" class="ws-btn ws-test" id="wsTest"' + (busy ? ' disabled' : '') + '>Test!</button>') + '</div>';
    if (svg) svg.addEventListener('click', onWagonTap);
    c.querySelectorAll('.ws-tool').forEach(function (b) { b.onclick = function () { onWagonTool(b.getAttribute('data-tool'), b); }; });
    var t = $('#wsTest'); if (t) t.onclick = testWagon;
    var again = $('#wsAgain'); if (again) again.onclick = function () { sfx('tap'); wagon = { fixed: { nut: false, handle: false, nail: false }, sel: null, state: 'idle', lastFail: null }; renderWagon(); msg('Find the 3 broken parts.'); say(WAGON_PROMPT, 'prompt'); };
    if (wagon.state === 'won') winCard('All fixed! Smooth ride!', 'wagon');
  }

  function onWagonTap(e) {
    if (wagon.state === 'testing' || wagon.state === 'fixing' || wagon.state === 'won') return;
    var el = e.target.closest('.ws-spot');
    var spot = el ? el.getAttribute('data-spot') : '';
    if (!spot) { sfx('soft'); msg('Look closer. Check the wheel, the handle, and the side!', 'hint'); say('Look closer. Check the wheel, the handle, and the side!'); return; }
    if (wagon.fixed[spot]) { sfx('soft'); wagon.sel = null; renderWagon(); msg('That part looks sturdy!', 'yay'); say('That part looks sturdy!'); return; }
    sfx('tap');
    wagon.sel = spot;
    renderWagon();
    var look = { nut: 'The wheel nut looks loose and crooked.', handle: 'The handle looks rough and splintery.', nail: 'A nail is sticking up on the side rail.' }[spot];
    msg(look + ' Pick a tool to fix it.'); say(look + ' Pick a tool to fix it.');
  }

  function onWagonTool(id, btn) {
    if (wagon.state === 'testing' || wagon.state === 'fixing' || wagon.state === 'won') return;
    if (!wagon.sel) { sfx('soft'); say(word(id), 'tap'); msg('First, tap a part of the wagon that looks broken.', 'hint'); return; }
    var spot = wagon.sel;
    if (id === SPOTS[spot].tool) {
      wagon.state = 'fixing';
      sfx('sparkle');
      later(function () {
        wagon.fixed[spot] = true; wagon.sel = null; wagon.state = 'idle';
        sfx('yay');
        renderWagon();
        var left = 3 - fixedCount();
        msg(FIXED_SAY[spot] + (left ? ' ' + left + ' more to find.' : ' All 3 fixed! Press Test!'), 'yay');
        say(FIXED_SAY[spot] + (left ? '' : ' All 3 fixed! Press Test!'));
      }, 500);
      return;
    }
    sfx('boing');
    if (btn) { btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong'); }
    var text = WRONG2[spot][id] || 'That tool does not fit this job.';
    msg(text, 'oops'); say(text);
  }

  function testWagon() {
    if (wagon.state === 'testing' || wagon.state === 'fixing' || wagon.state === 'won') return;
    sfx('tap');
    wagon.state = 'testing'; wagon.sel = null;
    var bad = ORDER2.filter(function (k) { return !wagon.fixed[k]; })[0];
    renderWagon({ testing: true, mochi: true, roll: true, dx: 0 });
    msg('Mochi hops in for a test ride...');
    var w = $('#wsWagon');
    later(function () { if (w) w.style.transform = 'translate(' + (bad ? 70 : 0) + 'px, 0)'; }, 60);
    if (bad) {
      later(function () {
        sfx('boing');
        renderWagon({ testing: true, mochi: true, fail: bad, mochiPose: 'oops', dx: 70 });
        msg(FAIL_TEST[bad].text, 'oops'); say(FAIL_TEST[bad].text);
      }, 1500);
      later(function () {
        wagon.state = 'idle'; wagon.lastFail = bad;
        renderWagon();
        msg(FAIL_TEST[bad].text + ' Back to the workbench. Keep fixing!', 'oops');
      }, 4200);
      return;
    }
    later(function () { var ww = $('#wsWagon'); if (ww) ww.style.transform = 'translate(120px, 0)'; }, 60);
    later(function () {
      wagon.state = 'won'; sfx('yay');
      renderWagon({ testing: true, mochi: true, roll: true, win: true, mochiPose: 'cheering', dx: 60 });
      msg('All fixed! Smooth ride!', 'yay'); say('All fixed! Smooth ride!', 'chatter');
    }, 2400);
  }

  /* ======================= win card ======================= */
  var winReturn = null;

  function winFocusables(card) {
    return Array.prototype.filter.call(card.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'), function (el) {
      return !el.hidden && el.getClientRects().length > 0;
    });
  }

  function setWinBehindInert(card, on) {
    if (!demo) return;
    Array.prototype.forEach.call(demo.children, function (node) {
      if (node !== card) node.inert = !!on;
    });
  }

  function restoreWinFocus(leaving) {
    var prev = winReturn;
    winReturn = null;
    var target = null;
    if (!leaving && prev && prev.isConnected && !prev.disabled && typeof prev.focus === 'function') target = prev;
    if (!target && leaving) {
      var entry = document.getElementById('wsEntry');
      if (entry && !entry.hidden) target = entry;
      else target = document.getElementById('fxHome');
    }
    if (!target && demo && !demo.hidden) target = document.getElementById('wsBack');
    if (target && typeof target.focus === 'function') {
      try { target.focus(); } catch (e) {}
    }
  }

  function trapWinFocus(card, e) {
    if (e.key !== 'Tab') return;
    var items = winFocusables(card);
    if (!items.length) { e.preventDefault(); card.focus(); return; }
    var i = items.indexOf(document.activeElement);
    if (e.shiftKey) {
      if (i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    } else if (i === items.length - 1 || i < 0) {
      e.preventDefault();
      items[0].focus();
    }
  }

  function winCard(text, which) {
    var old = demo.querySelector('.ws-win');
    if (old) {
      setWinBehindInert(old, false);
      old.remove();
    } else {
      var active = document.activeElement;
      winReturn = (active && active !== document.body && active !== document.documentElement) ? active : null;
    }
    var card = document.createElement('div');
    card.className = 'ws-win';
    card.id = 'wsWin';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'wsWinTitle');
    card.setAttribute('tabindex', '-1');
    var other = which === 'plan' ? 'wagon' : 'plan';
    card.innerHTML = '<img src="' + MOCHI + 'cheering_256.webp" alt="Mochi cheering"><p id="wsWinTitle">' + esc(text) + '</p>' +
      '<button type="button" class="ws-btn ws-go" id="wsWinNext">' + (which === 'plan' ? 'Try the Wagon Check' : 'Try the Bench Plan') + '</button>' +
      '<button type="button" class="ws-btn" id="wsWinAgain" style="margin-top:8px;width:100%">Play Again</button>';
    demo.appendChild(card);
    setWinBehindInert(card, true);
    card.addEventListener('keydown', function (e) { trapWinFocus(card, e); });
    $('#wsWinNext').onclick = function () { sfx('tap'); show(other); };
    $('#wsWinAgain').onclick = function () { sfx('tap'); show(which); };
    var primary = document.getElementById('wsWinNext');
    if (primary) primary.focus();
    else card.focus();
  }

  /* ======================= boot ======================= */
  addEntry();
  if (direct) open(params.get('sample') === 'wagon' ? 'wagon' : 'plan');

  window.__workshop = {
    open: open, close: close, show: show, tier: tier,
    plan: function () { return plan; }, wagon: function () { return wagon; },
    judgePlan: judgePlan, lastSay: function () { return lastSay; }, sample: function () { return sample; }
  };
})(window.Arcade = window.Arcade || {});
