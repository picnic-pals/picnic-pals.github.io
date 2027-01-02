// Portrait tablets must keep the current Moon question and a readable Slugger picture.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const url = process.env.TEST_URL || 'http://127.0.0.1:8000/';
    const p = await browser.newPage({ viewport: { width: 820, height: 1180 }, hasTouch: true, reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(url);
    const trialId = await p.evaluate(() => {
      const S = Arcade.Store, player = S.add('Trial', 'mochi');
      player.age = 7;
      S.settings.muteAll = true;
      S.setActive(player.id);
      S.save();
      return player.id;
    });
    await p.goto(url + 'games/moon/index.html?fast=1');
    await p.waitForSelector('[data-k=go]');
    await p.waitForTimeout(500); // Moon ignores carry-over taps for the first 400ms.
    await p.tap('[data-k=go]');
    await p.waitForSelector('.mp-tile');
    const state = () => p.evaluate(() => {
      const { q, R, log, hint } = __moon.G;
      return [q.id, q.choices.map(c => c.id), R.fuel, log.length, hint];
    });
    async function checkMoon(width, height) {
      const before = await state();
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(450);
      assert.deepEqual(await state(), before);
      const boxes = await p.locator('.mp-rk,.mp-qcard,.mp-tile').evaluateAll(els => els.map(e => e.getBoundingClientRect().toJSON()));
      assert.equal(boxes.length, 2 + before[1].length);
      for (const r of boxes) {
        assert.ok(r.left >= 0 && r.right <= width && r.top >= 0 && r.bottom <= height && r.height >= 44 && r.width >= 44, JSON.stringify(r));
      }
    }
    await checkMoon(820, 1180);
    const right = await p.evaluate(() => __moon.G.q.a);
    await p.tap('.mp-tile:not([data-id="' + right + '"])');
    assert.equal((await state())[4], true);
    await checkMoon(1180, 820);
    await checkMoon(768, 1024);
    await p.tap('.mp-tile[data-id="' + right + '"]');
    await p.waitForFunction(() => __moon.G.log.some(e => e.ev === 'ans' && e.ok));

    // A touch release can also produce a click with detail zero.
    await p.evaluate(() => {
      const S = Arcade.Store, little = S.add('Tiny', 'mochi');
      little.age = 3;
      little.toddler = 'on';
      S.setActive(little.id);
      S.save();
    });
    await p.reload();
    const star = p.locator('.mp-bigstar');
    await star.tap();
    assert.equal(await p.evaluate(() => __moon.G.R.taps), 1);
    await star.press('Enter');
    assert.equal(await p.evaluate(() => __moon.G.R.taps), 2);
    await p.evaluate(id => { Arcade.Store.setActive(id); Arcade.Store.save(); }, trialId);

    await p.goto(url + 'games/baseball/index.html?mode=solo&speed=6');
    await p.waitForFunction(() => window.__bb?.ready());
    await p.evaluate(async () => {
      const skill = Arcade.Curriculum.byId.cvc;
      const words = Arcade.Grade1Words.CVC_PICS;
      const original = words.slice();
      try {
        for (const word of original) {
          words.splice(0, words.length, word);
          const q = skill.ask(0, 3);
          __bb.renderQuestion(q);
          const img = document.querySelector('#qPic.word-clue img');
          if (!img || document.querySelector('#qTxt .ea-emo') || q.choices[q.answer].label !== word) throw Error(word);
          await img.decode();
        }
      } finally { words.splice(0, words.length, ...original); }
    });
    for (const [width, height] of [[820,1180],[390,844],[1180,820],[844,390],[667,375]]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(450);
      await p.evaluate(() => __bb.renderQuestion(Arcade.Curriculum.byId.cvc.ask(0, 3)));
      // Take both measurements in the same frame after the two layout passes.
      const [clue,sign] = await p.evaluate(async () => {
        await document.fonts.ready;
        await document.querySelector('#qPic.word-clue img').decode();
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        return ['#qPic.word-clue img','#sign'].map(sel=>document.querySelector(sel).getBoundingClientRect().toJSON());
      });
      assert.ok(clue.width >= 44 && clue.height >= 44 && clue.y >= sign.y - 1 && clue.y + clue.height <= sign.y + sign.height + 1, JSON.stringify({width,clue,sign}));
    }
    await p.evaluate(() => __bb.renderQuestion(Arcade.Curriculum.byId.cvc.ask(1, 3)));
    assert.equal(await p.locator('#qPic.word-clue').count(), 0);
    assert.deepEqual(errors, []);
    console.log('Tablet layout, Moon rotation and Slugger picture clues passed');
  } finally { await browser.close(); }
})();
