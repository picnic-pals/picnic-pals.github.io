const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.TEST_URL || 'http://127.0.0.1:8000/';
const WORLDS = ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'];

function boxesOverlap(a, b, pad = 0) {
  if (!a || !b) return false;
  return !(a.x + a.w <= b.x + pad || b.x + b.w <= a.x + pad || a.y + a.h <= b.y + pad || b.y + b.h <= a.y + pad);
}

async function waitForSpell(page) {
  await page.waitForFunction(() => window.__hoops && __hoops.G.view === 'spell' && __hoops.G.W && !__hoops.G.busy, { timeout: 15000 });
}

async function waitForShotAim(page) {
  await page.waitForFunction(() => window.__hoops && __hoops.G.view === 'shot' && __hoops.G.shotS === 'aim' && !__hoops.G.busy, { timeout: 15000 });
}

async function spellCurrentWord(page, { wrong = false, useTouch = false } = {}) {
  await waitForSpell(page);
  const w = await page.evaluate(() => { window.__lastW = __hoops.G.W; return __hoops.G.W.w; });
  if (wrong) {
    // Pick tiles that intentionally mismatch the word
    await page.evaluate(() => {
      const G = __hoops.G;
      const target = G.W.w;
      const tiles = G.letters.map((l, i) => ({ l, i }));
      const picked = [];
      for (let pos = 0; pos < target.length; pos++) {
        let pick = tiles.find(t => !picked.includes(t.i) && (pos === 0 ? t.l !== target[0] : true));
        if (!pick) pick = tiles.find(t => !picked.includes(t.i));
        picked.push(pick.i);
      }
      picked.forEach(ti => {
        const el = document.querySelector('[data-k=tile][data-ti="' + ti + '"]');
        if (el) el.click();
      });
    });
    return w;
  }
  if (useTouch) {
    for (let i = 0; i < w.length; i++) {
      const ti = await page.evaluate((ch) => {
        const G = __hoops.G;
        return G.letters.findIndex((l, idx) => l === ch && !G.used[idx]);
      }, w[i]);
      assert.ok(ti >= 0, 'tile should exist for ' + w[i]);
      await page.locator('[data-k=tile][data-ti="' + ti + '"]').tap();
    }
  } else {
    await page.keyboard.type(w);
  }
  await page.waitForFunction(() => {
    const G = window.__hoops && __hoops.G;
    if (!G) return false;
    return G.view !== 'spell' || (G.W !== window.__lastW && !G.busy);
  }, { timeout: 10000 });
  return w;
}

async function takeShot(page, outcome = 'make') {
  await waitForShotAim(page);
  await page.evaluate((out) => {
    __hoops.FORCE.shot = out === 'make' ? 'make' : 'miss';
    __hoops.FORCE.roll = out === 'make' ? 'in' : 'out';
  }, outcome);
  // Two Space presses lock Power then Aim (respecting minGap & tapGate)
  await page.waitForTimeout(60);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => __hoops.G.lock && __hoops.G.lock.v != null, null, { timeout: 5000 });
  await page.waitForTimeout(130);
  await page.keyboard.press('Space');
}

async function checkLayoutNoOverlap(page, label, checkBanner = false) {
  const m = await page.evaluate((chk) => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      home: rect('.sb-home'),
      shots: rect('[data-k=shots]'),
      pips: rect('[data-k=pips]'),
      streak: rect('[data-k=streak]'),
      banner: chk ? rect('.sl-game-banner.st-game-banner.sl-hoops') : null,
    };
  }, checkBanner);
  assert.ok(m.home, label + ': home button visible');
  assert.ok(m.shots, label + ': shots pill visible');
  assert.ok(!boxesOverlap(m.home, m.shots, 1), label + ': home and shots should not overlap');
  if (m.pips) {
    assert.ok(!boxesOverlap(m.home, m.pips, 1), label + ': home and pips should not overlap');
    assert.ok(!boxesOverlap(m.shots, m.pips, 1), label + ': shots and pips should not overlap');
  }
  if (checkBanner) {
    assert.ok(m.banner, label + ': starlight banner visible');
    assert.ok(m.banner.x >= -1 && m.banner.x + m.banner.w <= m.vw + 1, label + ': banner inside viewport');
    assert.ok(!boxesOverlap(m.banner, m.home, 1), label + ': banner clears home');
    assert.ok(!boxesOverlap(m.banner, m.shots, 1), label + ': banner clears shots');
    if (m.pips) assert.ok(!boxesOverlap(m.banner, m.pips, 1), label + ': banner clears pips');
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    page.setDefaultTimeout(15000);

    // 1) Younger player (Stage 1): complete Free Play round, touch + keyboard, Hot Hand streak, Moneyball, miss feedback, no timers
    await page.goto(BASE);
    const p1Id = await page.evaluate(() => {
      const S = Arcade.Store; S.resetAll();
      const pl = S.add('KidA', 'bloop'); pl.age = 6; pl.sound = false;
      pl.games = pl.games || {}; pl.games.hoops = { v: 1, stage: 1, words: 0, right: 0, rounds: 0, recent: [], seen: {}, revisit: {} };
      S.setActive(pl.id); S.save();
      return pl.id;
    });
    await page.goto(BASE + 'games/hoops/index.html?fast=1');
    await waitForSpell(page);
    const startStage1 = await page.evaluate(() => __hoops.G.W.stage);
    assert.equal(startStage1, 1, 'younger player starts on stage 1');
    assert.equal(await page.evaluate(() => !!document.querySelector('.sb-day-sun')), true, 'sunlit park atmosphere rendered');
    await checkLayoutNoOverlap(page, 'free-ipad-spell', false);

    // Spell 2 words with touch -> Shot 1 (make)
    await spellCurrentWord(page, { useTouch: true });
    await spellCurrentWord(page, { useTouch: false });
    await takeShot(page, 'make');
    await waitForSpell(page);
    assert.equal(await page.evaluate(() => __hoops.G.shotStreak), 1, 'streak is 1 after first make');

    // Spell 2 more words -> Shot 2 (make -> Hot Hand 2x!)
    await spellCurrentWord(page);
    await spellCurrentWord(page);
    await takeShot(page, 'make');
    await waitForSpell(page);
    const hot2 = await page.evaluate(() => ({ streak: __hoops.G.shotStreak, pill: !!document.querySelector('[data-k=streak]'), score: __hoops.G.arenaScore }));
    assert.equal(hot2.streak, 2, 'streak reaches 2');
    assert.equal(hot2.pill, true, 'Hot Hand streak pill visible');
    assert.ok(hot2.score >= 5, 'arena score incremented with Hot Hand bonus');

    // Spell 2 more words -> Shot 3 (Moneyball! Make -> On Fire 3x!)
    await spellCurrentWord(page);
    await spellCurrentWord(page);
    await waitForShotAim(page);
    const mbState = await page.evaluate(() => ({ moneyball: __hoops.G.moneyball, badge: !!document.querySelector('[data-k=shotbadge]'), hotBall: !!document.querySelector('.sb-tapball.sb-ball-hot') }));
    assert.equal(mbState.moneyball, true, '3rd shot is Moneyball');
    assert.equal(mbState.badge, true, 'Moneyball badge shown');
    assert.equal(mbState.hotBall, true, 'Hot Hand ball aura shown');
    await takeShot(page, 'make');
    await waitForSpell(page);
    assert.equal(await page.evaluate(() => __hoops.G.shotStreak), 3, 'streak reaches 3 (On Fire)');
    assert.equal(await page.evaluate(() => !!document.querySelector('.sb-streak-pill.fire')), true, 'On Fire pill rendered');

    // Spell last 2 words -> Shot 4 (Final Shot, test miss -> resets streak, preserves spelled words!)
    await spellCurrentWord(page);
    await spellCurrentWord(page);
    await waitForShotAim(page);
    assert.equal(await page.evaluate(() => __hoops.G.finalShot), true, '4th shot flagged as Final Shot');
    await takeShot(page, 'miss');
    // Bonus word unlocked since 8/8 first-try! Complete bonus word + golden shot to reach end screen.
    await waitForSpell(page);
    assert.equal(await page.evaluate(() => __hoops.G.shotStreak), 0, 'missed shot resets streak');
    assert.equal(await page.evaluate(() => __hoops.G.R.correct), 8, 'missed shot never erases spelled words');
    assert.equal(await page.evaluate(() => !!__hoops.G.W.bonus), true, 'bonus word unlocked');
    await spellCurrentWord(page);
    await takeShot(page, 'make');
    await page.waitForFunction(() => __hoops.G.view === 'end', { timeout: 15000 });
    const endStats = await page.evaluate(() => ({ rounds: __hoops.P().games.hoops.rounds, words: __hoops.P().games.hoops.words, stage: __hoops.P().games.hoops.stage }));
    assert.ok(endStats.rounds >= 1 && endStats.words >= 8, 'complete round saved');
    assert.ok(endStats.stage >= 1, 'stage never lowered below 1');

    // 2) Older player (Stage 6): coaching cue on miss + hinted retry does NOT grant independent mastery + reload & per-player isolation
    await page.goto(BASE);
    const p2Id = await page.evaluate(() => {
      const S = Arcade.Store;
      const pl = S.add('KidB', 'peach'); pl.age = 8; pl.sound = false;
      pl.games = pl.games || {}; pl.games.hoops = { v: 1, stage: 6, words: 40, right: 35, rounds: 5, recent: [], seen: {}, revisit: {} };
      S.setActive(pl.id); S.save();
      return pl.id;
    });
    await page.goto(BASE + 'games/hoops/index.html?fast=1');
    await waitForSpell(page);
    assert.equal(await page.evaluate(() => __hoops.G.W.stage), 6, 'older player keeps stage 6 (never lowered)');

    // Intentionally miss word 1 -> verify coaching cue & retry scheduled
    const missedWord = await spellCurrentWord(page, { wrong: true });
    await page.waitForFunction(() => document.querySelectorAll('.sb-note-coach').length > 0, { timeout: 5000 });
    // Advance until hinted retry appears and solve it
    let sawHint = false;
    for (let k = 0; k < 4; k++) {
      await waitForSpell(page);
      const cur = await page.evaluate(() => ({ w: __hoops.G.W.w, hint: !!__hoops.G.W.hint, first: __hoops.G.R.first }));
      if (cur.hint) {
        sawHint = true;
        const firstBefore = cur.first;
        await spellCurrentWord(page);
        const after = await page.evaluate(() => {
          const hist = Arcade.PracticeEvidence.history(__hoops.P());
          const last = hist[hist.length - 1];
          return { first: __hoops.G.R.first, last };
        });
        assert.equal(after.first, firstBefore, 'hinted retry must NOT increment first-try mastery count');
        assert.equal(after.last.retry, true, 'evidence marks hinted retry as retry=true');
        assert.equal(after.last.help, true, 'evidence marks hinted retry as help=true');
        break;
      }
      await spellCurrentWord(page);
      // If a shot triggered, make it
      await page.waitForFunction(() => !__hoops.G.busy, { timeout: 8000 });
      if (await page.evaluate(() => __hoops.G.view === 'shot')) {
        await takeShot(page, 'make');
      }
    }
    assert.ok(sawHint, 'missed word triggered hinted retry for ' + missedWord);

    // Reload persistence & per-player isolation
    await page.reload();
    await waitForSpell(page);
    const iso = await page.evaluate((id1) => {
      const a = Arcade.Store.get(id1);
      const b = Arcade.Store.active();
      return { aStage: a.games.hoops.stage, aWords: a.games.hoops.words, bStage: b.games.hoops.stage, bWords: b.games.hoops.words };
    }, p1Id);
    assert.ok(iso.aWords >= 8 && iso.bWords > 40, 'both players persisted independently across reload');
    assert.ok(iso.bStage >= 5 && iso.aStage <= 2, 'player stages strictly isolated');

    // 3) Starlight Shootout (?starlight=hoops): night court, skippable intro, early-leave no-unlock, full completion Giant Cake unlock, and layout checks across all 4 viewports!
    await page.goto(BASE);
    const slPlayerId = await page.evaluate((worlds) => {
      const S = Arcade.Store; S.resetAll();
      const pl = S.add('StarKid', 'berry'); pl.age = 6; pl.sound = false;
      pl.storySecrets = {};
      worlds.forEach(w => { pl.storySecrets[w] = { charm: true }; });
      S.setActive(pl.id); S.save();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'hoops', playerId: pl.id, done: false }));
      return pl.id;
    }, WORLDS);

    // Test skippable intro with non-reduced motion context
    const animCtx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
    const animPage = await animCtx.newPage();
    animPage.on('pageerror', e => errors.push('anim pageerror: ' + e.message));
    animPage.on('response', r => { if (r.status() >= 400) errors.push('anim ' + r.status() + ' ' + r.url()); });
    await animPage.goto(BASE);
    await animPage.evaluate((worlds) => {
      const S = Arcade.Store; S.resetAll();
      const pl = S.add('IntroKid', 'bloop'); pl.age = 6; pl.sound = false;
      pl.storySecrets = {}; worlds.forEach(w => { pl.storySecrets[w] = { charm: true }; });
      S.setActive(pl.id); S.save();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'hoops', playerId: pl.id, done: false }));
    }, WORLDS);
    await animPage.goto(BASE + 'games/hoops/index.html?starlight=hoops');
    await animPage.waitForSelector('[data-k=sl-intro]');
    await animPage.locator('[data-k=sl-go]').click();
    await animPage.waitForFunction(() => !document.querySelector('[data-k=sl-intro]'), { timeout: 3000 });
    await animCtx.close();

    // Early leave check
    await page.goto(BASE + 'games/hoops/index.html?starlight=hoops&fast=1');
    await page.waitForSelector('.sl-game-banner.st-game-banner.sl-hoops');
    await waitForSpell(page);
    assert.equal(await page.evaluate(() => document.body.classList.contains('sb-starlight') && !!document.querySelector('.sb-night-lights')), true, 'Starlight night court active');
    await page.evaluate(() => { window.__noNav = true; });
    await page.locator('.sb-home').click();
    const earlyTrip = await page.evaluate(() => JSON.parse(sessionStorage.getItem('pp.starlightTrip') || 'null'));
    assert.equal(earlyTrip.done, false, 'early leave must NOT mark Starlight trip done');

    // Layout checks across iPad (1024x768), Phone Portrait (390x844, 360x780), Phone Landscape (844x390)
    await page.evaluate((id) => {
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'hoops', playerId: id, done: false }));
    }, slPlayerId);
    await page.goto(BASE + 'games/hoops/index.html?starlight=hoops&fast=1');
    await page.waitForSelector('.sl-game-banner.st-game-banner.sl-hoops');
    await waitForSpell(page);

    for (const [w, h, tag] of [[1024, 768, 'ipad'], [390, 844, 'phone-390'], [360, 780, 'phone-360'], [844, 390, 'phone-land']]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(220);
      await checkLayoutNoOverlap(page, 'starlight-' + tag, true);
    }

    // Complete Starlight Shootout (age 6 -> goal = 3 shots) and verify Giant Cake celebration + unlock!
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(200);
    await page.evaluate(() => { window.__noNav = true; });
    const goal = await page.evaluate(() => window.__starlightRound.goal);
    for (let s = 0; s < goal; s++) {
      await spellCurrentWord(page);
      await spellCurrentWord(page);
      await takeShot(page, 'make');
      if (s < goal - 1) await waitForSpell(page);
    }
    await page.waitForFunction(() => window.__starlightRound && window.__starlightRound.done(), { timeout: 10000 });
    await page.waitForSelector('.sl-game-end .sl-game-card', { timeout: 5000 });
    const cakeCheck = await page.evaluate(() => {
      const img = document.querySelector('.sl-game-end .sb-sl-cake-img');
      return { hasCake: !!img, src: img ? img.getAttribute('src') : '', naturalW: img ? img.naturalWidth : 0 };
    });
    assert.ok(cakeCheck.hasCake && /prop_cake.png$/.test(cakeCheck.src), 'Starlight victory card displays locked prop_cake.png');
    await page.locator('.sl-game-end button').click();
    const doneTrip = await page.evaluate(() => JSON.parse(sessionStorage.getItem('pp.starlightTrip') || 'null'));
    assert.equal(doneTrip.done, true, 'completed Starlight Shootout marks trip done=true');

    assert.deepEqual(errors, [], 'expected zero runtime/404 errors');
    console.log('hoops-2.cjs: all checks passed');
  } catch (err) {
    if (errors.length) console.error('Captured browser errors:', errors);
    throw err;
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
