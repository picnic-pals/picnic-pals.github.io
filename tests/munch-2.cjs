/* Number Munch 2.0 — presentation, responsive layouts, accessibility, controls and unchanged progress. */
const assert = require('assert');
const { chromium } = require('playwright');

const BASE = process.env.TEST_URL || 'http://127.0.0.1:8056/';
const EXEC = process.env.CHROMIUM || undefined;
const SIZES = [[390,844],[430,932],[768,1024],[820,1180],[844,390],[1024,768],[1280,800]];

async function open(browser, opts = {}) {
  const w = opts.w || 1280, h = opts.h || 800;
  const touch = opts.touch ?? (w !== 1280);
  const context = await browser.newContext({
    viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference'
  });
  const page = await context.newPage();
  const errors = [], art = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (r.url().includes('/games/munch/art/')) art.push(r.url().split('/').pop()); });
  await context.addInitScript(() => {
    let s = 1234567;
    Math.random = () => {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  });
  if (opts.legacy) {
    await page.route('**/games/munch/munch-2.js', route => route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  }
  if (opts.storage) {
    await page.goto(BASE + 'games/munch/munch.css');
    await page.evaluate(data => {
      localStorage.clear();
      for (const [k,v] of Object.entries(data)) localStorage.setItem(k,v);
    }, opts.storage);
  } else {
    await page.goto(BASE + 'index.html');
    await page.evaluate(o => {
      localStorage.clear();
      const S = Arcade.Store, p = S.add('Tester', 'strawberry');
      p.age = o.age || 7;
      p.timerPace = 'relaxed';
      Arcade.Curriculum.ensure(p);
      Arcade.Curriculum.place(p, 'add20');
      S.setActive(p.id);
      if (o.silent) { S.settings.sound = false; S.settings.muteAll = true; S.settings.music = false; S.settings.voice = false; }
      S.save();
    }, { age: opts.age, silent: opts.silent });
  }
  const initial = await page.evaluate(() => Object.assign({}, localStorage));
  await page.goto(BASE + 'games/munch/index.html?' + (opts.query || 'mode=free'));
  if (!opts.query || !opts.query.includes('mode=story')) {
    if (opts.query && /mode=(team|versus)/.test(opts.query)) {
      const play = page.getByRole('button', { name: /Play/ }).first();
      await play.waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(750);
      await play.click();
    }
    await page.waitForFunction(() => window.__munch && window.__munch.G.active && document.querySelector('#board .cell'), null, { timeout: 12000 });
    await page.evaluate(() => { window.__munch.noBonus = true; });
  } else {
    await page.waitForFunction(() => window.__munch && window.__munch.playStop);
  }
  await page.waitForTimeout(250);
  return { context, page, errors, art, initial };
}

async function answer(page, ok, who = 0) {
  await page.waitForFunction(i => {
    const m = window.__munch;
    return !m.PL[i].busy && m.G.active;
  }, who, { timeout: 10000 });
  const result = await page.evaluate(({ ok, who }) => {
    const m = window.__munch, pl = m.PL[who];
    m.noBonus = true;
    m.B.cell = -1; m.B.used = true; m.B.shown = true;
    const idx = m.G.cells.findIndex(c => !c.eaten && !!c.ok === ok && !c.tried && (!m.two || c.owner === who) && !c.neutral);
    if (idx < 0) throw new Error('No matching cell for ' + (ok ? 'correct' : 'wrong') + ' answer');
    m.goTo(who, idx);
    const before = pl.correct + pl.wrong;
    m.munch(who);
    return { idx, before, after: pl.correct + pl.wrong, remaining: pl.remaining };
  }, { ok, who });
  assert.equal(result.after, result.before + 1, 'Answer should register');
  return result;
}

async function layout(page, label) {
  const result = await page.evaluate(async () => {
    const failures = [];
    const visible = e => {
      if (!e) return false;
      const c = getComputedStyle(e), r = e.getBoundingClientRect();
      return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const ids = ['rule','timer','board','hearts','munchBtn','bubble','homeBtn','moreBtn','m2Toggle','m2Combo','keys','touchHint'];
    const boxes = ids.map(id => ({ id, e: document.getElementById(id) })).filter(x => visible(x.e)).map(x => {
      const r = x.e.getBoundingClientRect();
      return { id: x.id, l: r.left, t: r.top, r: r.right, b: r.bottom };
    });
    for (let i = 0; i < boxes.length; i++) {
      const a = boxes[i];
      if (a.l < -1 || a.t < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1)
        failures.push(a.id + ' outside viewport: ' + [a.l,a.t,a.r,a.b].map(Math.round));
      for (let j = i + 1; j < boxes.length; j++) {
        const b = boxes[j];
        const x = Math.min(a.r,b.r) - Math.max(a.l,b.l), y = Math.min(a.b,b.b) - Math.max(a.t,b.t);
        if (x > 1 && y > 1) failures.push(a.id + ' overlaps ' + b.id + ' by ' + Math.round(x) + 'x' + Math.round(y));
      }
    }
    for (const sel of ['#game','#game .top','#game .bottom','#rule','#timer','#hearts','#bubble','#bubbleMsg']) {
      for (const e of document.querySelectorAll(sel)) {
        if (visible(e) && e.scrollWidth > e.clientWidth + (sel === '#game' || sel === '#board' ? 1 : 0))
          failures.push(sel + ' horizontal overflow ' + e.scrollWidth + ' > ' + e.clientWidth);
      }
    }
    // Invisible enlarged tap targets can extend the board's scroll area; check the actual tiles.
    const boardRect = document.getElementById('board').getBoundingClientRect();
    for (const c of document.querySelectorAll('#board > .cell')) {
      const r = c.getBoundingClientRect();
      if (r.left < boardRect.left - 1 || r.right > boardRect.right + 1 || r.top < boardRect.top - 1 || r.bottom > boardRect.bottom + 1)
        failures.push('tile outside board');
    }
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) failures.push('document horizontal overflow');
    for (const c of document.querySelectorAll('#board .cell')) {
      const eq = c.querySelector('.st-eq');
      if (!eq) continue;
      const l = c.querySelector('.lbl');
      if (eq.scrollWidth > eq.clientWidth) failures.push('equation overflow: ' + eq.textContent + ' ' + eq.scrollWidth + '>' + eq.clientWidth);
      const range = document.createRange(); range.selectNodeContents(eq);
      const a = c.getBoundingClientRect(), b = range.getBoundingClientRect();
      if (b.left < a.left - .5 || b.right > a.right + .5 || b.top < a.top - .5 || b.bottom > a.bottom + .5)
        failures.push('equation text outside tile: ' + eq.textContent);
  if (c.classList.contains('here')) {
        const holders = [...document.querySelectorAll('#board .actor.p1 .holder, #board .actor.p2 .holder')];
        for (const h of holders) {
          if (getComputedStyle(h.closest('.actor')).opacity === '0' || getComputedStyle(h.closest('.actor')).visibility === 'hidden') continue;
          // Friend sprites include transparent padding. Compare the equation with the pixels actually drawn.
          const sprites = [...h.querySelectorAll('svg image, img')].filter(e => e.checkVisibility({opacityProperty:true,visibilityProperty:true}));
          let overlapped = false;
          if (document.body.classList.contains('munch2') && sprites.length) {
            for (const sprite of sprites) {
              const r = sprite.getBoundingClientRect();
              if (!r.width || !r.height) continue;
              const left=Math.max(r.left,b.left), right=Math.min(r.right,b.right);
              const top=Math.max(r.top,b.top), bottom=Math.min(r.bottom,b.bottom-2);
              if (left>=right || top>=bottom) continue;
              const src=sprite.getAttribute('href') || sprite.currentSrc || sprite.src;
              let entry=window.__alphaCache && window.__alphaCache[src];
              if (!entry) {
                const img=new Image(); img.src=src; await img.decode();
                const canvas=document.createElement('canvas');
                canvas.width=img.naturalWidth; canvas.height=img.naturalHeight;
                const ctx=canvas.getContext('2d'); ctx.drawImage(img,0,0);
                entry={w:canvas.width,h:canvas.height,data:ctx.getImageData(0,0,canvas.width,canvas.height).data};
                window.__alphaCache=window.__alphaCache || {}; window.__alphaCache[src]=entry;
              }
              // Approximate the visible sprite by mapping the overlap into its image box.
              for(let y=top;y<bottom && !overlapped;y+=.5){
                for(let x=left;x<right && !overlapped;x+=.5){
                  const px=Math.min(entry.w-1,Math.floor((x-r.left)/r.width*entry.w));
                  const py=Math.min(entry.h-1,Math.floor((y-r.top)/r.height*entry.h));
                  if(entry.data[(py*entry.w+px)*4+3]>40) overlapped=true;
                }
              }
            }
          } else {
            const hr = h.getBoundingClientRect();
            overlapped=hr.top < b.bottom - 2 && hr.bottom > b.top && hr.left < b.right && hr.right > b.left;
          }
          if (overlapped && !c.classList.contains('eaten'))
            failures.push('character overlaps equation: ' + eq.textContent);
        }
      }
      if (!l) failures.push('missing label');
    }
    const bubble = document.getElementById('bubble').getBoundingClientRect();
    for (const id of ['bubbleMsg','levelChip']) {
      const e = document.getElementById(id);
      if (!visible(e)) continue;
      const r = e.getBoundingClientRect();
      if (r.left < bubble.left - 1 || r.right > bubble.right + 1 || r.top < bubble.top - 1 || r.bottom > bubble.bottom + 1 ||
          e.scrollHeight > e.clientHeight + 2)
        failures.push(id + ' clipped: ' + e.textContent);
    }
    const bg = document.querySelector('.m2-bg.on');
    return { failures, art: bg ? bg.dataset.art : null };
  });
  assert.deepEqual(result.failures, [], label + ': ' + result.failures.join('; '));
  return result;
}

async function setNight(page, on) {
  const current = await page.evaluate(() => document.body.classList.contains('m2-night'));
  if (current !== on) await page.locator('#m2Toggle').click();
  await expectedArt(page, on);
}
async function expectedArt(page, on) {
  const v = page.viewportSize();
  const name = 'meadow-picnic-' + (v.width <= v.height ? 'day-portrait' : on ? 'starlight' : 'day') + '.jpg';
  await page.waitForFunction(n => {
    const bg = document.querySelector('.m2-bg.on');
    return bg && bg.dataset.art === 'art/' + n;
  }, name, { timeout: 8000 });
  await page.waitForTimeout(120);
}

async function progress(page) {
  return page.evaluate(() => {
    const m = window.__munch, p = Arcade.Store.active(), pl = m.PL[0];
    return {
      correct: pl.correct, wrong: pl.wrong, remaining: pl.remaining, hearts: m.G.hearts,
      free: m.G.free, run: m.G.run, stars: p.stars,
      munch: p.games.munch && { rounds: p.games.munch.rounds, perfect: p.games.munch.perfect, streak: p.games.munch.streak },
      math: Object.fromEntries(Object.entries(p.math || {}).filter(([k]) => !['timeBoost'].includes(k)).map(([k,v]) =>
        [k, v && typeof v === 'object' && !Array.isArray(v) && 'level' in v ? { level: v.level, correct: v.correct, wrong: v.wrong } : (['string','number','boolean'].includes(typeof v) ? v : null)])),
      evidence: Arcade.PracticeEvidence.history(p).filter(r => r.game === 'munch')
        .map(r => [r.skill, r.item, r.ok, r.help, r.retry]),
      eaten: m.G.cells.map(c => !!c.eaten),
      saved: !!localStorage.length
    };
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXEC });
  const sessions = [];
  async function session(opts) { const s = await open(browser, opts); sessions.push(s); return s; }
  try {
    // Responsive layout: both themes, actual equations and long equation stress cases.
    const s = await session({ touch: false });
    const page = s.page;
    await expectedArt(page, false);
    assert.equal(await page.evaluate(() => document.body.classList.contains('munch2')), true);
    const initialArt = ['meadow-picnic-day.jpg', 'munch_A_plate_blue.png', 'munch_A_plate_pink.png', 'munch_A_plate_yellow_selected.png'];
    assert.deepEqual([...new Set(s.art)].sort(), initialArt.slice().sort(), 'Only the visible daytime artwork and picnic plates load initially');
    const plates = await page.evaluate(() => [...document.querySelectorAll('#board > .cell:not(.here)')].map(c => getComputedStyle(c).backgroundImage));
    assert(plates.length > 0 && plates.every(bg => /munch_A_plate_(blue|pink)\.png/.test(bg)), 'Tiles should use the locked picnic plates');

    for (const [w,h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(350);
      for (const night of [false,true]) {
        await setNight(page, night);
        await layout(page, w + 'x' + h + (night ? ' night' : ' day'));
        await page.evaluate(() => {
          const saved = [];
          document.querySelectorAll('#board .cell').forEach((c,i) => {
            const l = c.querySelector('.lbl');
            saved.push({ html: l.innerHTML, cls: c.className });
            if (i < 4) {
              const values = ['100 + 100','999 − 888','10 + 10','8 + 8'];
              l.innerHTML = '<span class="st-eq">' + values[i] + '</span>';
              c.classList.add('eq');
            }
          });
          window.__savedLabels = saved;
          window.__munch.fitCells();
          document.getElementById('bubbleMsg').textContent = 'Nice try! Look at both numbers and try another square.';
        });
        await page.waitForTimeout(100);
        await layout(page, w + 'x' + h + (night ? ' night' : ' day'));
        // Toggle and movement must not leave the combo or scene affecting scores.
        await page.evaluate(() => {
          document.querySelectorAll('#board .cell').forEach((c,i) => {
            const saved = window.__savedLabels[i];
            c.querySelector('.lbl').innerHTML = saved.html;
            c.className = saved.cls;
          });
          window.__munch.fitCells();
        });
      }
    }
    // A visual hint expands the question card; the board must still fit below it.
    for (const [w,h] of [[390,844],[820,1180],[844,390],[1280,800]]) {
      const hint = await session({ w, h });
      await answer(hint.page, false);
      await hint.page.waitForTimeout(800);
      for (const night of [false,true]) {
        await setNight(hint.page, night);
        await hint.page.waitForTimeout(450);
        await layout(hint.page, w + 'x' + h + ' after a miss' + (night ? ' night' : ' day'));
      }
      const explanation = await hint.page.evaluate(() => [...document.querySelectorAll('#board .cell .why')].map(e => {
        const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect();
        return a.left >= b.left - 3 && a.right <= b.right + 3 && a.top >= b.top - 3 && a.bottom <= b.bottom + 3;
      }));
      assert(explanation.every(Boolean), 'Miss explanations stay inside their tiles');
      await hint.context.close();
    }

    console.log('munch-2: layouts passed at ' + SIZES.length + ' sizes, day and night');

    // Gameplay reactions, combo reset, board clear and cleanup.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(350);
    await setNight(page, false);
    await page.evaluate(() => {
      const m = window.__munch;
      m.PL[0].round.boards = 3; m.PL[0].round.board = 1;
      m.PL[0].round.tot = m.PL[0].round.tot || { correct: 0, wrong: 0, nOk: 0 };
    });
    const starsBefore = await page.evaluate(() => Arcade.Store.active().stars);
    await answer(page, true);
    assert.equal(await page.evaluate(() => Munch2.state().combos[0]), 1);
    assert(await page.locator('#me.m2-chomp').count(), 'Correct answer plays the chomp');
    assert(await page.evaluate(() => Munch2.state().particles > 0), 'Correct answer releases particles');
    await page.waitForTimeout(500);
    if (await page.evaluate(() => window.__munch.PL[0].remaining > 2)) {
      await answer(page, true);
      assert.equal(await page.evaluate(() => Munch2.state().combos[0]), 2);
      await page.waitForTimeout(500);
    }
    await answer(page, false);
    assert.equal(await page.evaluate(() => Munch2.state().combos[0]), 0, 'Miss resets cosmetic combo');
    assert(await page.locator('#me.m2-miss').count(), 'Miss plays a gentle reaction');
    await page.waitForTimeout(500);

    // Clear the current board. Dismiss any coaching overlay through the existing game controls if necessary.
    for (let guard = 0; guard < 20; guard++) {
      const st = await page.evaluate(() => {
        const m = window.__munch;
        return { remaining: m.PL[0].remaining, active: m.G.active, done: m.PL[0].done,
          overlay: !!document.querySelector('.overlay.on'), hint: !document.getElementById('boardHint').hidden };
      });
      if (st.done || !st.active) break;
      if (st.overlay || st.hint) {
        await page.evaluate(() => {
          const m = window.__munch;
          if (Arcade.UI.cardOpen) { const b = document.querySelector('.overlay.on button.bigbtn, .overlay.on .bigbtn, .overlay.on button'); if (b) b.click(); }
          if (!document.getElementById('boardHint').hidden) m.hideBoardHint();
        });
        await page.waitForTimeout(300);
      }
      await answer(page, true);
      await page.waitForTimeout(90);
    }
    assert(await page.locator('#me.m2-dance').count(), 'Board clear starts a dance');
    assert.equal(await page.evaluate(() => Arcade.Store.active().stars), starsBefore, 'Cosmetic combo does not award extra stars');
    assert(await page.locator('#board .cell.eaten .m2-flower').count() > 0, 'Eaten tiles leave flowers');
    await page.waitForFunction(() => window.__munch.G.active && window.__munch.PL[0].correct === 0, null, { timeout: 8000 });
    const cross = await page.evaluate(() => {
      const g = document.querySelector('.m2-ghost');
      const c = document.querySelector('#board .cell').getBoundingClientRect();
      const hit = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2);
      return { ghost: !!g, pointer: g && getComputedStyle(g).pointerEvents, hit: !!(hit && hit.closest('#board')) };
    });
    assert.equal(cross.pointer, 'none');
    assert.equal(cross.hit, true, 'Crossfade must not block the new board');
    await page.waitForTimeout(500);
    let state = await page.evaluate(() => Munch2.state());
    assert.equal(state.particlePool, 32);
    assert.equal(await page.locator('.m2-ghost:not([hidden])').count(), 0);

    // Keyboard controls.
    const pos0 = await page.evaluate(() => Object.assign({}, window.__munch.PL[0].pos));
    await page.keyboard.press(pos0.c > 0 ? 'ArrowLeft' : 'ArrowRight');
    const pos1 = await page.evaluate(() => Object.assign({}, window.__munch.PL[0].pos));
    assert.notEqual(pos1.c, pos0.c, 'Arrow key moves');
    await page.keyboard.press(pos1.r > 0 ? 'ArrowUp' : 'ArrowDown');
    const pos2 = await page.evaluate(() => Object.assign({}, window.__munch.PL[0].pos));
    assert.notEqual(pos2.r, pos1.r, 'Vertical arrow key moves');

    await page.evaluate(() => {
      const m = window.__munch;
      m.B.cell = -1; m.B.used = true;
      const idx = m.G.cells.findIndex(c => c.ok && !c.eaten);
      m.goTo(0, idx);
      window.__keyCalls = { rule: 0, music: 0 };
      const originalMusic = Arcade.Music.toggle;
      Arcade.Music.toggle = function () { window.__keyCalls.music++; return originalMusic.apply(this, arguments); };
      const originalSay = Arcade.Voice.say;
      Arcade.Voice.say = function () { window.__keyCalls.rule++; return originalSay.apply(this, arguments); };
    });
    await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => window.__munch.PL[0].correct), 1, 'Space munches');
    await page.keyboard.press('r');
    await page.keyboard.press('m');
    const calls = await page.evaluate(() => ({ calls: window.__keyCalls, music: Arcade.Store.settings.music }));
    assert.equal(calls.calls.music, 1, 'M toggles music');
    assert(calls.calls.rule > 0, 'R repeats the rule');
    await page.keyboard.press('m');

    // Reload preserves saved progress.
    const beforeReload = await page.evaluate(() => { Arcade.Store.save(); const p = Arcade.Store.active(); return { id: p.id, stars: p.stars }; });
    await page.reload();
    await page.waitForFunction(() => window.__munch && window.__munch.G.active);
    assert.deepEqual(await page.evaluate(() => { const p = Arcade.Store.active(); return { id: p.id, stars: p.stars }; }), beforeReload);
    const left = await page.evaluate(() => {
      window.dispatchEvent(new Event('pagehide'));
      return Munch2.state();
    });
    assert.equal(left.timers, 0);
    assert.equal(left.pendingFrames, 0);
    assert.equal(left.particles, 0);
    await page.context().close();

    // Touch input.
    const t = await session({ w: 390, h: 844 });
    await expectedArt(t.page, false);
    assert.deepEqual([...new Set(t.art)].sort(), ['meadow-picnic-day-portrait.jpg', 'munch_A_plate_blue.png', 'munch_A_plate_pink.png', 'munch_A_plate_yellow_selected.png'].sort());
    const touchTarget = await t.page.evaluate(() => {
      const m = window.__munch, p = m.PL[0].pos;
      m.B.cell = -1; m.B.used = true;
      return p.r * m.COLS + p.c + 1;
    });
    await t.page.locator('#board > .cell').nth(touchTarget).tap();
    await t.page.waitForFunction(i => {
      const m = window.__munch, p = m.PL[0].pos; return p.r * m.COLS + p.c === i;
    }, touchTarget);
    await t.page.waitForTimeout(300);
    const expected = await t.page.evaluate(i => !!window.__munch.G.cells[i].ok, touchTarget);
    await t.page.locator('#munchBtn').tap();
    await t.page.waitForFunction(() => window.__munch.PL[0].correct + window.__munch.PL[0].wrong === 1);
    assert.equal(await t.page.evaluate(() => window.__munch.PL[0].correct), expected ? 1 : 0);
    await t.page.locator('#m2Toggle').tap();
    await expectedArt(t.page, true);
    assert.deepEqual([...new Set(t.art)].sort(), ['meadow-picnic-day-portrait.jpg', 'munch_A_plate_blue.png', 'munch_A_plate_pink.png', 'munch_A_plate_yellow_selected.png'].sort(), 'Portrait night reuses the portrait artwork');
    await t.page.waitForTimeout(700);
    await layout(t.page, 'touch portrait night after answer');
    await t.context.close();

    // Story rounds retain their original grid and never load the new scenery.
    const story = await session({ query: 'mode=story&starlight=1', w: 390, h: 844 });
    await story.page.evaluate(() => {
      const i = Arcade.Story.STOPS.findIndex((s,n) => n > 0 && !['slugger','stand','bubble'].includes(Arcade.Story.gameOf(Arcade.Store.active(),n)));
      window.__munch.playStop(i >= 0 ? i : 0, true);
      document.querySelectorAll('.screen').forEach(e => e.classList.toggle('on', e.id === 'game'));
      window.__munch.layout();
    });
    await story.page.waitForFunction(() => document.querySelector('#board .cell'));
    assert.deepEqual(await story.page.evaluate(() => ({
      cls: document.querySelectorAll('.munch2,.m2-night,.m2-scene,.m2-flower,.m2-fx').length,
      toggle: !!document.getElementById('m2Toggle'),
      stage: !!document.documentElement.style.getPropertyValue('--m2-stage-w')
    })), { cls: 0, toggle: false, stage: false });
    assert.deepEqual(story.art, [], 'Story must not load Number Munch 2.0 artwork');
    await story.context.close();

    // A secret launch must not load the Free Play artwork, even with an empty parameter.
    for (const value of ['meadow', '']) {
      const secret = await session({ query: 'mode=free&secret=' + value });
      assert.equal(await secret.page.evaluate(() => Munch2.active()), false);
      assert.deepEqual(secret.art, []);
      await secret.context.close();
    }

    // Two-player modes.
    for (const mode of ['team','versus']) {
      const two = await session({ query: 'mode=' + mode + '&p2=guest-medium&noorient=1', w: mode === 'team' ? 1280 : 844, h: mode === 'team' ? 800 : 390 });
      assert.equal(await two.page.evaluate(() => document.body.classList.contains('munch2') && window.__munch.two), true);
      await expectedArt(two.page, false);
      await layout(two.page, mode);
      await answer(two.page, true, 0);
      await answer(two.page, true, 1);
      assert.deepEqual(await two.page.evaluate(() => Munch2.state().combos), [1,1]);
      await two.context.close();
    }

    // Reduced motion and Starlight query.
    const red = await session({ reduced: true, query: 'mode=free&starlight=1' });
    await expectedArt(red.page, true);
    assert.deepEqual([...new Set(red.art)].sort(), ['meadow-picnic-starlight.jpg', 'munch_A_plate_blue.png', 'munch_A_plate_pink.png', 'munch_A_plate_yellow_selected.png'].sort());
    await answer(red.page, true);
    assert.deepEqual(await red.page.evaluate(() => {
      const s = Munch2.state();
      return { particles: s.particles, ambient: document.querySelectorAll('.m2-cloud,.m2-firefly').length,
        animated: [...document.querySelectorAll('#game *, #game')].filter(e => {
          const c = getComputedStyle(e); return c.animationName !== 'none' && c.display !== 'none';
        }).map(e => e.id || e.className.toString()).slice(0,10) };
    }), { particles: 0, ambient: 0, animated: [] });
    await red.page.emulateMedia({ reducedMotion: 'no-preference' });
    await red.page.waitForFunction(() => document.querySelectorAll('.m2-firefly').length > 0);
    await red.page.emulateMedia({ reducedMotion: 'reduce' });
    await red.page.waitForFunction(() => document.querySelectorAll('.m2-cloud,.m2-firefly').length === 0);
    await red.context.close();

    // Sound Off: record oscillator creation; no new audio is produced.
    const quiet = await session({ silent: true });
    await quiet.page.evaluate(() => {
      window.__oscillators = 0;
      const proto = window.AudioContext && AudioContext.prototype;
      if (proto) {
        const create = proto.createOscillator;
        proto.createOscillator = function () { window.__oscillators++; return create.apply(this, arguments); };
      }
      window.__tones = 0;
      const tone = Arcade.Audio.tone;
      Arcade.Audio.tone = function (f,d,o) {
        if (o && o.vol === .055) window.__tones++;
        return tone.apply(this, arguments);
      };
    });
    await answer(quiet.page, true);
    await quiet.page.waitForTimeout(500);
    await answer(quiet.page, true);
    await quiet.page.locator('#m2Toggle').click();
    assert.deepEqual(await quiet.page.evaluate(() => ({
      oscillators: window.__oscillators, tones: window.__tones, sound: Arcade.Store.settings.sound
    })), { oscillators: 0, tones: 0, sound: false });
    await quiet.context.close();

    // Compare identical answer sequences against the same page with presentation scripts disabled.
    const runs = [];
    for (const legacy of [true,false]) {
      const run = await session({ legacy, storage: runs.length ? runs[0].initial : undefined, reduced: true });
      const p = run.page;
      const steps = [];
      for (const ok of [true,true,false,true]) {
        await p.evaluate(() => {
          const m = window.__munch;
          // Keep each answer on the same test board until the final comparison.
          m.hideBoardHint();
        });
        await answer(p, ok);
        await p.waitForTimeout(700);
        steps.push(await progress(p));
      }
      const final = await p.evaluate(() => {
        const m = window.__munch;
        m.endRound('time');
        Arcade.Store.save();
        return window.Munch2 && window.Munch2.active() ? window.Munch2.state().combos : null;
      });
      steps.push(await progress(p));
      runs.push({ initial: run.initial, steps, final });
      await run.context.close();
    }
    assert.deepEqual(runs[1].steps, runs[0].steps, 'Scoring and progress must match the original presentation');
    console.log('munch-2: scoring, combo, Story, two-player, input and accessibility passed');

    for (const x of sessions) assert.deepEqual(x.errors, [], 'Browser errors');
    console.log('munch-2: all checks passed');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
