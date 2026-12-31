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
      const dialFits = await page.evaluate(() => {
        const clock = Arcade.MathG2Games.variations.g2_bb_clock[0];
        __bb.renderQuestion({text:clock.prompt, pic:clock.pic(), answer:0,
          choices:clock.choices.map(label=>({label}))});
        const dial = document.querySelector('#qPic .g2-clock svg').getBoundingClientRect();
        const sign = document.querySelector('#sign').getBoundingClientRect();
        return dial.width > 40 && dial.top >= 0 && dial.bottom <= innerHeight &&
          dial.left >= sign.left && dial.right <= sign.right &&
          (innerHeight > innerWidth || (dial.top >= sign.top - 1 && dial.bottom <= sign.bottom + 1));
      });
      assert.ok(dialFits, 'Entire clock must fit at ' + vp.width + 'x' + vp.height);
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


    // 10. Portrait overlap check: phone and iPad portrait, day and Starlight, with a picture / number-line question.
    //     Question card, speaker, speech bubble, Derby banner, inning call-out, scoreboard, batter and answers
    //     must each keep their own space, and nothing may spill sideways.
    {
      const hits = (a, b) => !!a && !!b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
          // Earlier checks move this player on to reading questions, so start the overlap checks with a fresh player.
          await page.goto(BASE + 'index.html');
          await page.evaluate(() => {
            const S = Arcade.Store;
            const p = S.add('PortraitCheck', 'strawberry');
            p.age = 6;
            p.storySecrets = {};
            ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'].forEach(w => { p.storySecrets[w] = { charm: true }; });
            S.setActive(p.id);
            S.save();
          });
      const portraitVps = [{ width: 390, height: 844 }, { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 820, height: 1180 }];
      for (const vp of portraitVps) {
        for (const star of ['day', 'slugger']) {
          const label = vp.width + 'x' + vp.height + ' ' + (star === 'day' ? 'day' : 'starlight');
          await page.setViewportSize(vp);
          const id = await page.evaluate(() => Arcade.Store.active().id);
          await page.evaluate(([id, star]) => {
            if (star === 'day') sessionStorage.removeItem('pp.starlightTrip');
            else sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'slugger', playerId: id, done: false }));
          }, [id, star]);
          const hasVisual = () => page.evaluate(() => {
            const pic = document.getElementById('qPic');
            return !!pic && pic.classList.contains('on') && pic.getBoundingClientRect().height > 8 && pic.children.length > 0;
          });
          let visual = false;
          for (let attempt = 0; attempt < 6 && !visual; attempt++) {
            await page.goto(BASE + 'games/baseball/index.html?mode=solo&nointro=1' + (star === 'day' ? '' : '&starlight=slugger'));
            await waitReady(page);
            await page.evaluate(() => { window.__bb.speed = 10; });
            for (let q = 0; q < 10 && !visual; q++) {
              await page.waitForTimeout(350);
              visual = await hasVisual();
              if (visual) break;
              // answer this pitch and wait for the next question
              const ri = await page.evaluate(() => { window.__bb.G.forceBonus = false; return window.__bb.right(); });
              if (ri < 0) break;
              await page.evaluate(i => { const c = document.querySelectorAll('.bcard')[i]; if (c) c.click(); }, ri);
              try { await page.waitForFunction(() => window.__bb.ready(), null, { timeout: 15000 }); } catch (e) { break; }
            }
          }
          assert.equal(visual, true, 'Could not get a question with a visual at ' + label);
          const m = await page.evaluate(() => {
            const vis = el => {
              if (!el || el.hidden) return false;
              const cs = getComputedStyle(el);
              if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
              const b = el.getBoundingClientRect();
              return b.width > 1 && b.height > 1;
            };
            const box = el => { const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom }; };
            const pick = sel => { const el = document.querySelector(sel); return vis(el) ? box(el) : null; };
            const bannerEl = document.getElementById('banner');
            const bannerSpan = bannerEl && bannerEl.querySelector('span');
            // text glyph boxes of the question title (the element box spans the full card width)
            const txt = document.getElementById('qTxt'), glyphs = [];
            const walk = document.createTreeWalker(txt, NodeFilter.SHOW_TEXT);
            while (walk.nextNode()) {
              if (!walk.currentNode.textContent.trim()) continue;
              const rg = document.createRange(); rg.selectNodeContents(walk.currentNode);
              for (const r of rg.getClientRects()) if (r.width > 0) glyphs.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
            }
            const pic = document.getElementById('qPic');
            return {
              stage: document.documentElement.dataset.stage,
              sign: pick('#sign'), speak: pick('#speakBtn'), glyphs,
              pic: vis(pic) && pic.classList.contains('on') ? box(pic) : null,
              bubble: pick('#friendBubble'), derby: pick('.sl-game-banner.sl-slugger'),
              callout: vis(bannerEl) && bannerEl.classList.contains('on') ? box(bannerSpan || bannerEl) : null,
              calloutText: bannerEl ? bannerEl.textContent : '',
              stadium: pick('#stadiumBtn'), tally: pick('#game .top .tally'),
              board: pick('#sboard'), batter: pick('#batterG'), cards: pick('#cards'),
              scrollW: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), innerW: window.innerWidth
            };
          });
          assert.equal(m.stage, 'portrait', 'Expected portrait stage at ' + label);
          assert.ok(m.sign && m.pic, 'Question card and its visual must be visible at ' + label);
          assert.ok(m.pic.bottom <= m.sign.bottom + 1 && m.pic.top >= m.sign.top - 1, 'Question visual must sit fully inside the question card at ' + label);
          if (star !== 'day') assert.ok(m.derby, 'Starlight Derby banner must be visible at ' + label);
          for (const [name, b] of [['speech bubble', m.bubble], ['Derby banner', m.derby], ['inning call-out', m.callout]])
            assert.ok(!hits(b, m.sign), name + ' overlaps the question card at ' + label);
          assert.ok(m.stadium && m.tally && Math.abs(m.stadium.top - m.tally.top) < 3,
            'Portrait controls wrapped above the question at ' + label);
          assert.ok(!hits(m.board, m.batter), 'Scoreboard overlaps the batter at ' + label +
            JSON.stringify({ board:m.board, batter:m.batter }));
          assert.ok(!hits(m.board, m.cards), 'Scoreboard overlaps the answer buttons at ' + label);
          assert.ok(!hits(m.sign, m.cards), 'Question card overlaps the answer buttons at ' + label);
          for (const g of m.glyphs) assert.ok(!hits(g, m.speak), 'Question title runs under the speaker button at ' + label);
          const pairs = [
            ['speech bubble', m.bubble, 'Derby banner', m.derby], ['speech bubble', m.bubble, 'inning call-out', m.callout],
            ['speech bubble', m.bubble, 'scoreboard', m.board], ['speech bubble', m.bubble, 'batter', m.batter], ['speech bubble', m.bubble, 'answers', m.cards],
            ['Derby banner', m.derby, 'inning call-out', m.callout], ['Derby banner', m.derby, 'scoreboard', m.board],
            ['Derby banner', m.derby, 'batter', m.batter], ['Derby banner', m.derby, 'answers', m.cards],
            ['inning call-out', m.callout, 'scoreboard', m.board], ['inning call-out', m.callout, 'batter', m.batter], ['inning call-out', m.callout, 'answers', m.cards],
            ['batter', m.batter, 'answers', m.cards], ['scoreboard', m.board, 'question card', m.sign]
          ];
          for (const [an, a, bn, b] of pairs) assert.ok(!hits(a, b), an + ' overlaps the ' + bn + ' at ' + label + ' ' + JSON.stringify({ a, b, sign: m.sign, callout: m.calloutText, batter: m.batter, cards: m.cards }));
          assert.ok(m.scrollW <= m.innerW + 1, 'Horizontal overflow at ' + label + ' (' + m.scrollW + ' > ' + m.innerW + ')');
          for (const [name, b] of [['question card', m.sign], ['scoreboard', m.board], ['answers', m.cards], ['Derby banner', m.derby]])
            if (b) assert.ok(b.left >= -1 && b.right <= vp.width + 1, name + ' spills past the screen edge at ' + label);
          console.log('portrait overlap ok: ' + label + ' callout="' + m.calloutText + '"');
        }
      }
      await page.evaluate(() => sessionStorage.removeItem('pp.starlightTrip'));
    }

    assert.deepEqual(errors, [], 'Unexpected console/page errors: ' + errors.join('; '));
    console.log('Snack Slugger 2.0 checks passed');
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
