/* Snack Slugger 2.0 — Orchard Diamond, Starlight Stadium, animations, accessibility, viewports & academic integrity. */
const assert = require('assert');
const { chromium } = require('playwright');

const BASE = process.env.TEST_URL || 'http://127.0.0.1:8056/';
const EXEC = process.env.CHROMIUM || undefined;

async function waitReady(page) {
  await page.waitForFunction(() => !!(window.__bb && window.__bb.ready && window.__bb.ready()), null, { timeout: 12000 });
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXEC });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

    // Create a fictional player profile
    await page.goto(BASE + 'index.html');
    await page.evaluate(() => {
      localStorage.clear();
      const S = Arcade.Store;
      const p = S.add('SluggerTest', 'strawberry');
      p.age = 7;
      p.storySecrets = {};
      ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'].forEach(w => { p.storySecrets[w] = { charm: true }; });
      S.setActive(p.id);
      S.save();
    });

    // 1. Desktop daytime Orchard Diamond load, spectators, walk-up skip, and artwork check
    await page.goto(BASE + 'games/baseball/index.html?mode=solo&speed=6');
    await waitReady(page);

    const artCheck = await page.evaluate(async () => {
      const checkImg = url => new Promise(res => {
        const img = new Image();
        img.onload = () => res({ ok: true, w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => res({ ok: false, w: 0, h: 0 });
        img.src = url;
      });
      const day = await checkImg('art/stadium-orchard-day.jpg');
      const star = await checkImg('art/stadium-orchard-starlight.jpg');
      const fans = document.querySelectorAll('#crowd .fan-pal').length;
      const bgDay = !!document.querySelector('#bgDay');
      const bgStar = !!document.querySelector('#bgStarlight');
      const mode = window.__bb.getStadiumMode();
      return { day, star, fans, bgDay, bgStar, mode };
    });
    assert.equal(artCheck.day.ok, true, 'Day stadium artwork must load');
    assert.ok(artCheck.day.w >= 800, 'Day stadium artwork must be high resolution');
    assert.equal(artCheck.star.ok, true, 'Starlight stadium artwork must load');
    assert.equal(artCheck.fans, 10, 'Expected 10 Picnic Pal spectators in grandstands');
    assert.equal(artCheck.bgDay, true, '#bgDay SVG image must exist');
    assert.equal(artCheck.bgStar, true, '#bgStarlight SVG image must exist');
    assert.equal(artCheck.mode, 'day', 'Default mode should be day');

    // Walk-up skip via Space or helper
    await page.evaluate(() => { window.__bb.skipCinematic(); });
    const cineHidden = await page.evaluate(() => document.getElementById('cinematic').hidden);
    assert.equal(cineHidden, true, 'Walk-up cinematic must be skippable');

    // 2. Day <-> Starlight toggle via button and keyboard N
    await page.click('#stadiumBtn');
    assert.equal(await page.evaluate(() => window.__bb.getStadiumMode()), 'starlight');
    assert.equal(await page.evaluate(() => document.getElementById('park').classList.contains('starlight')), true);
    assert.equal(await page.evaluate(() => document.getElementById('stadiumBtn').getAttribute('aria-pressed')), 'true');

    await page.keyboard.press('n');
    assert.equal(await page.evaluate(() => window.__bb.getStadiumMode()), 'day');
    await page.keyboard.press('N');
    assert.equal(await page.evaluate(() => window.__bb.getStadiumMode()), 'starlight');
    await page.click('#stadiumBtn');
    assert.equal(await page.evaluate(() => window.__bb.getStadiumMode()), 'day');

    // 3. Keyboard answer + academic evidence integrity (athletic toggles/fireworks must not alter evidence)
    const evBefore = await page.evaluate(() => {
      const p = Arcade.Store.active();
      return JSON.stringify((p && p.practice && p.practice.events) || []);
    });
    await page.evaluate(() => {
      window.__bb.setStadiumMode('starlight');
      window.__bb.triggerFireworks(3);
      window.__bb.setStadiumMode('day');
    });
    const evAfterFx = await page.evaluate(() => {
      const p = Arcade.Store.active();
      return JSON.stringify((p && p.practice && p.practice.events) || []);
    });
    assert.equal(evAfterFx, evBefore, 'Stadium FX and toggles must never mutate academic practice evidence');

    // Answer correctly via keyboard digit (disable random bonus question for deterministic test)
    await page.evaluate(() => { window.__bb.speed = 10; window.__bb.G.forceBonus = false; window.__bb.G.qShown = 0; if (document.activeElement) document.activeElement.blur(); });
    const rightIdx = await page.evaluate(() => window.__bb.right());
    assert.ok(rightIdx >= 0, 'Question must have a valid answer index');
    await page.keyboard.press(String(rightIdx + 1));
    await page.waitForFunction(() => window.__bb.PL[0].right >= 1, null, { timeout: 10000 });

    // 4. Dramatic Bases Loaded spotlight & Grand Slam firework sequence
    await waitReady(page);
    await page.evaluate(() => {
      const B = window.__bb;
      const svg = document.getElementById('parkSvg');
      // Place 3 dummy runners to verify Bases Loaded spotlight
      B.G.bases = [
        document.createElementNS('http://www.w3.org/2000/svg', 'g'),
        document.createElementNS('http://www.w3.org/2000/svg', 'g'),
        document.createElementNS('http://www.w3.org/2000/svg', 'g')
      ];
      B.syncBaseGlow();
    });
    const loadedState = await page.evaluate(() => ({
      hasClass: document.getElementById('park').classList.contains('bases-loaded'),
      badgeVisible: !document.getElementById('basesBadge').hidden
    }));
    assert.equal(loadedState.hasClass, true, '#park.bases-loaded should activate with 3 runners');
    assert.equal(loadedState.badgeVisible, true, '#basesBadge should be visible when bases loaded');

    // Clear dummy bases cleanly
    await page.evaluate(() => { window.__bb.G.bases = [null, null, null]; window.__bb.syncBaseGlow(); });
    assert.equal(await page.evaluate(() => document.getElementById('park').classList.contains('bases-loaded')), false);

    // 5. Sound Off mode
    await page.evaluate(() => {
      const S = Arcade.Store.settings || Arcade.Store.get().settings;
      S.sound = false; S.music = false;
      Arcade.Store.save();
    });
    await page.reload();
    await waitReady(page);
    await page.evaluate(() => { window.__bb.speed = 10; window.__bb.G.forceBonus = false; window.__bb.G.qShown = 0; });
    const rightIdx2 = await page.evaluate(() => window.__bb.right());
    await page.click('.bcard:nth-child(' + (rightIdx2 + 1) + ')');
    await page.waitForFunction(() => window.__bb.PL[0].right >= 1, null, { timeout: 10000 });

    // 6. All 5 viewports (Desktop, iPad landscape/portrait, Phone portrait/landscape)
    const viewports = [
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 844, height: 390 }
    ];
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto(BASE + 'games/baseball/index.html?mode=solo&nointro=1');
      await waitReady(page);
      const layout = await page.evaluate(() => {
        const park = document.getElementById('park').getBoundingClientRect();
        const cards = [...document.querySelectorAll('.bcard')].map(el => el.getBoundingClientRect());
        const home = document.getElementById('homeBtn').getBoundingClientRect();
        const stadium = document.getElementById('stadiumBtn').getBoundingClientRect();
        return {
          parkW: Math.round(park.width),
          parkH: Math.round(park.height),
          cardsCount: cards.length,
          allCardsOnScreen: cards.every(r => r.width > 40 && r.height > 30 && r.bottom <= window.innerHeight + 2),
          homeVis: home.width > 20 && home.height > 20,
          stadiumVis: stadium.width > 20 && stadium.height > 20
        };
      });
      assert.ok(layout.parkW > 200 && layout.parkH > 120, 'Park must render at ' + vp.width + 'x' + vp.height);
      assert.ok(layout.cardsCount >= 3, 'Answer cards must render at ' + vp.width + 'x' + vp.height);
      assert.equal(layout.allCardsOnScreen, true, 'Answer cards must fit viewport at ' + vp.width + 'x' + vp.height);
      assert.equal(layout.homeVis, true, 'Home button visible at ' + vp.width + 'x' + vp.height);
      assert.equal(layout.stadiumVis, true, 'Stadium toggle visible at ' + vp.width + 'x' + vp.height);
    }

    // 7. Reduced motion support
    const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const rmPage = await rmCtx.newPage();
    rmPage.on('pageerror', e => errors.push('rm pageerror: ' + e.message));
    await rmPage.goto(BASE + 'index.html');
    await rmPage.evaluate(() => {
      const S = Arcade.Store;
      const p = S.add('ReducedTest', 'blueberry');
      p.age = 6;
      S.setActive(p.id);
      S.save();
    });
    await rmPage.goto(BASE + 'games/baseball/index.html?mode=solo');
    await waitReady(rmPage);
    const rmState = await rmPage.evaluate(() => ({
      reduced: window.__bb.isReducedMotion(),
      cineHidden: document.getElementById('cinematic').hidden
    }));
    assert.equal(rmState.reduced, true, 'Reduced motion must be detected');
    assert.equal(rmState.cineHidden, true, 'Walk-up cinematic must auto-skip under reduced motion');
    await rmCtx.close();

    // 8. ?starlight=slugger auto-activates Starlight Stadium + zero banner overlap
    await page.setViewportSize({ width: 1024, height: 768 });
    const activeId = await page.evaluate(() => Arcade.Store.active().id);
    await page.evaluate(id => sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'slugger', playerId: id, done: false })), activeId);
    await page.goto(BASE + 'games/baseball/index.html?mode=solo&starlight=slugger');
    await page.waitForSelector('.st-game-banner');
    await waitReady(page);
    const starState = await page.evaluate(() => {
      const bn = document.querySelector('.st-game-banner').getBoundingClientRect();
      const overlap = c => c.width && !(bn.left >= c.right || bn.right <= c.left || bn.top >= c.bottom || bn.bottom <= c.top);
      const cardOverlap = [...document.querySelectorAll('.bcard')].filter(e => overlap(e.getBoundingClientRect())).length;
      return {
        mode: window.__bb.getStadiumMode(),
        parkStar: document.getElementById('park').classList.contains('starlight'),
        cardOverlap
      };
    });
    assert.equal(starState.mode, 'starlight', '?starlight=slugger must auto-activate Starlight Stadium');
    assert.equal(starState.parkStar, true, '#park.starlight must be active in Starlight Remix');
    assert.equal(starState.cardOverlap, 0, 'Starlight banner must not overlap answer cards');

    // 9. Reload persistence check
    const savedBefore = await page.evaluate(() => Arcade.Store.active().name);
    await page.goto(BASE + 'games/baseball/index.html?mode=solo&nointro=1');
    await waitReady(page);
    const savedAfter = await page.evaluate(() => Arcade.Store.active().name);
    assert.equal(savedAfter, savedBefore, 'Active player profile must persist across reload');

    assert.deepEqual(errors, [], 'Unexpected console/page errors: ' + errors.join('; '));
    console.log('Snack Slugger 2.0 checks passed');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
