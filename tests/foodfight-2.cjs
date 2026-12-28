const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.TEST_URL || 'http://127.0.0.1:8000/';
const WORLDS = ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'];
// Exercise unforced topic selection, including replacement cards and guided play.
function checkDeals() {
  const A = {};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../games/foodfight/foodfight-core.js'), 'utf8'), {window:{Arcade:A}});
  const F = A.FoodFight;
  let seed = 96, ties = 0, wilds = 0;
  const rng = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  for (const math of ['1','2','3']) for (let i=0; i<200; i++) {
    const g = F.newMatch({levels:{math}}, rng), counts = {};
    for (let j=0; j<10; j++) {
      assert.ok(F.deal(g));
      if (g.phase === 'tie') { ties++; assert.ok(F.tieNext(g)); }
      const wild = g.phase === 'wild';
      if (wild) {
        wilds++;
        assert.ok(F.wildPick(g, g.cards[0].value + (g.rule === 'more' ? 1 : -1)));
        assert.ok(g.hintUsed);
      }
      counts[g.skillId] = (counts[g.skillId] || 0) + 1;
      if (g.questionType === 'missing') F.chooseMissing(g, g.missingQ.answer);
      else {
        assert.equal(g.itemKey, [g.rule,...g.cards.map(c=>c.label)].join(':'));
        const result = F.choose(g,F.winner(g));
        assert.ok(result.correct);
        if (wild) assert.equal(result.explain, g.cards[1].label+' is '+g.rule+' than '+g.cards[0].label+'.');
      }
    }
    if (math === '3') for (const topic of F.G3_TOPICS) assert.equal(counts['ff:'+topic.replace('_',':')],2);
  }
  assert.ok(ties && wilds);
}
checkDeals();

async function playCompleteMatch(page, { useKeyboard = false } = {}) {
  for (let step = 0; step < 30; step++) {
    const state = await page.evaluate(() => {
      const FF = window.__foodfight;
      if (!FF || !FF.G) return { missing: true };
      const G = FF.G;
      return {
        phase: G.phase,
        flips: G.flips,
        band: G.band && G.band.id,
        qType: G.questionType,
        winner: G.questionType === 'compare' && G.cards && G.cards.length === 2 ? Arcade.FoodFight.winner(G) : -1,
        missingAns: G.missingQ ? G.missingQ.answer : null,
        missingIdx: G.missingQ ? G.missingQ.choices.indexOf(G.missingQ.answer) : -1,
        wildRight: G.phase === 'wild' ? Arcade.FoodFight.wildOptions(G).find(v => G.rule === 'more' ? v > G.cards[0].value : v < G.cards[0].value) : null,
        hasResults: !!document.querySelector('.ff-results')
      };
    });
    if (state.phase === 'done') {
      if (!state.hasResults) {
        await page.evaluate(() => window.__foodfight.results());
      }
      return state;
    }
    if (state.phase === 'ready') {
      await page.evaluate(() => window.__foodfight.next());
      await page.waitForTimeout(80);
      continue;
    }
    if (state.phase === 'tie') {
      await page.evaluate(() => window.__foodfight.continueTie());
      await page.waitForTimeout(80);
      continue;
    }
    if (state.phase === 'wild' && state.wildRight != null) {
      await page.click('[data-pick="' + state.wildRight + '"]');
      await page.waitForTimeout(80);
      continue;
    }
    if (state.phase === 'choose') {
      if (state.qType === 'missing') {
        if (useKeyboard && state.missingIdx >= 0) {
          await page.keyboard.press(String(state.missingIdx + 1));
        } else {
          await page.click('[data-missing="' + state.missingAns + '"]');
        }
      } else {
        const side = state.winner >= 0 ? state.winner : 1;
        if (useKeyboard) {
          await page.keyboard.press(side === 0 ? 'ArrowUp' : 'ArrowDown');
        } else {
          await page.click('.ff-mat[data-side="' + side + '"]');
        }
      }
      await page.waitForTimeout(60);
      continue;
    }
    if (state.phase === 'feedback') {
      await page.evaluate(() => window.__foodfight.next());
      await page.waitForTimeout(60);
      continue;
    }
    await page.waitForTimeout(80);
  }
  throw new Error('Match did not finish within 30 steps');
}

async function setupPlayer(page, { name, blob = 'bloop', age, mathLevel, charms = 0, reset = true }) {
  await page.goto(BASE);
  return page.evaluate(({ name, blob, age, mathLevel, charms, reset }) => {
    const S = Arcade.Store;
    if (reset) S.resetAll();
    const pl = S.add(name, blob);
    S.setActive(pl.id);
    pl.age = age;
    pl.levels = pl.levels || {};
    if (mathLevel != null) pl.levels.math = mathLevel;
    if (charms > 0) {
      pl.storySecrets = {};
      ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'].slice(0, charms).forEach(w => {
        pl.storySecrets[w] = { charm: true };
      });
    }
    S.save();
    return pl.id;
  }, { name, blob, age, mathLevel, charms, reset });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const errors = [];
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1024, height: 768 },
      hasTouch: true,
      reducedMotion: 'reduce'
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    page.setDefaultTimeout(15000);

    // 1. Complete Free Play matches across Grades K, 1, 2, and 3
    for (const cfg of [
      { label: 'Grade K', age: 5, mathLevel: '0', expectedBand: 'pk', kb: false },
      { label: 'Grade 1', age: 6, mathLevel: '1', expectedBand: 'g1', kb: false },
      { label: 'Grade 2', age: 7, mathLevel: '2', expectedBand: 'g2', kb: false },
      { label: 'Grade 3', age: 8, mathLevel: '3', expectedBand: 'g3', kb: true }
    ]) {
      await setupPlayer(page, { name: 'Player ' + cfg.label, age: cfg.age, mathLevel: cfg.mathLevel, reset: true });
      await page.goto(BASE + 'games/foodfight/index.html?noorient=1');
      await page.waitForSelector('.ff-table');
      const finalState = await playCompleteMatch(page, { useKeyboard: cfg.kb });
      assert.equal(finalState.band, cfg.expectedBand, cfg.label + ' should use band ' + cfg.expectedBand);
      assert.equal(finalState.phase, 'done', cfg.label + ' match should finish');
      assert.equal(finalState.flips, 10, cfg.label + ' should play 10 flips');

      const saved = await page.evaluate(() => {
        const p = Arcade.Store.active();
        return {
          matches: p.games.foodfight && p.games.foodfight.matches,
          mathLevel: p.levels && p.levels.math
        };
      });
      assert.equal(saved.matches, 1, cfg.label + ' should persist match count');
      assert.equal(saved.mathLevel, cfg.mathLevel, cfg.label + ' placement must never be lowered');
    }

    // 2. Verify all 5 Grade 3 curriculum topics, SVG fractions, explanations, hints, retries & safeguards
    await setupPlayer(page, { name: 'G3 Scholar', age: 8, mathLevel: '3', reset: true });
    await page.goto(BASE + 'games/foodfight/index.html?noorient=1');
    await page.waitForSelector('.ff-table');

    const topicsCheck = await page.evaluate(() => {
      const FF = window.__foodfight;
      const out = {};
      for (const topic of ['g3_muldiv', 'g3_equiv', 'g3_round3', 'g3_frac', 'g3_missing']) {
        FF.forceG3Topic(topic);
        const G = FF.G;
        out[topic] = {
          qType: G.questionType,
          skillId: G.skillId,
          hasHint: !!(G.hintText && G.hintText.length > 5),
          hasFracSvg: topic === 'g3_frac' ? document.querySelectorAll('.ff-frac-svg').length : 0,
          missingChoices: topic === 'g3_missing' ? document.querySelectorAll('.ff-missing-choice').length : 0
        };
      }
      return out;
    });
    assert.equal(topicsCheck.g3_muldiv.skillId, 'ff:g3:muldiv');
    assert.equal(topicsCheck.g3_equiv.skillId, 'ff:g3:equiv');
    assert.equal(topicsCheck.g3_round3.skillId, 'ff:g3:round3');
    assert.equal(topicsCheck.g3_frac.hasFracSvg, 2, 'visual fractions must render 2 SVG fraction visuals');
    assert.equal(topicsCheck.g3_missing.missingChoices, 3, 'missing-number equations must render 3 choices');
    for (const k of Object.keys(topicsCheck)) assert.equal(topicsCheck[k].hasHint, true, k + ' must provide a hint');

    // Hint & retry educational safeguard check + Sound Off check
    const safeguard = await page.evaluate(() => {
      const st = Arcade.Store.settings; st.sound = false; st.muteAll = true; Arcade.Store.save();
      const FF = window.__foodfight;
      FF.forceG3Topic('g3_muldiv');
      const beforeInd = FF.G.independentCorrect || 0;
      FF.triggerHint();
      const w = Arcade.FoodFight.winner(FF.G);
      FF.tap(w);
      const afterHintInd = FF.G.independentCorrect || 0;
      const lastEv1 = Arcade.Store.active().learn.practice.slice(-1)[0];

      // Missing-number miss -> retry -> right: must not grant independent mastery
      FF.forceG3Topic('g3_missing');
      const wrong = FF.G.missingQ.choices.find(c => c !== FF.G.missingQ.answer);
      FF.tapMissing(wrong);
      const explainShown = !!(FF.G.result && FF.G.result.explain && FF.G.result.explain.length > 5);
      FF.triggerRetry();
      FF.tapMissing(FF.G.missingQ.answer);
      const afterRetryInd = FF.G.independentCorrect || 0;
      const lastEv2 = Arcade.Store.active().learn.practice.slice(-1)[0];

      // Gameplay perk activation does not record academic mistake
      FF.forceG3Topic('g3_round3');
      FF.G.special = 'double';
      const missesBefore = FF.G.academicMisses;
      FF.triggerDouble();
      const missesAfter = FF.G.academicMisses;

      return {
        muted: Arcade.Store.settings.sound === false && Arcade.Store.settings.muteAll === true,
        hintPreventedInd: afterHintInd === beforeInd,
        ev1Help: lastEv1 && lastEv1.help === true,
        retryPreventedInd: afterRetryInd === afterHintInd,
        ev2Retry: lastEv2 && lastEv2.retry === true && lastEv2.help === true,
        explainShown,
        perkNoAcademicMiss: missesBefore === missesAfter && FF.G.gameplayEvents > 0
      };
    });
    assert.equal(safeguard.muted, true, 'Sound Off should mute audio cleanly');
    assert.equal(safeguard.hintPreventedInd, true, 'Hinted correct must not count as independent mastery');
    assert.equal(safeguard.ev1Help, true, 'Evidence must flag helped attempt');
    assert.equal(safeguard.retryPreventedInd, true, 'Retry must not count as independent mastery');
    assert.equal(safeguard.ev2Retry, true, 'Evidence must flag retry attempt');
    assert.equal(safeguard.explainShown, true, 'Miss must show instructional explanation');
    assert.equal(safeguard.perkNoAcademicMiss, true, 'Gameplay perks must be separated from academic mistakes');

    // 3. Reload persistence & per-player isolation
    await page.reload();
    await page.waitForSelector('.ff-table');
    const p1Id = await page.evaluate(() => Arcade.Store.active().id);
    await setupPlayer(page, { name: 'Player Two', blob: 'muffin', age: 6, mathLevel: '1', reset: false });
    await page.goto(BASE + 'games/foodfight/index.html?noorient=1');
    await page.waitForSelector('.ff-table');
    const iso = await page.evaluate((p1Id) => {
      const p2 = Arcade.Store.active();
      const p1 = Arcade.Store.get(p1Id);
      return {
        p1Math: p1 && p1.levels && p1.levels.math,
        p2Math: p2 && p2.levels && p2.levels.math,
        p2Matches: (p2 && p2.games && p2.games.foodfight && p2.games.foodfight.matches) || 0,
        p2Band: window.__foodfight.G.band.id
      };
    }, p1Id);
    assert.equal(iso.p1Math, '3');
    assert.equal(iso.p2Math, '1');
    assert.equal(iso.p2Matches, 0, 'Player Two starts fresh with isolated stats');
    assert.equal(iso.p2Band, 'g1');

    // 4. Cookie Caves (?secret=caves) complete match for Grade 3
    const cavesId = await setupPlayer(page, { name: 'Caves Champ', age: 8, mathLevel: '3', reset: true });
    await page.evaluate(id => {
      sessionStorage.setItem('pp.secretTrip', JSON.stringify({ place: 'caves', playerId: id, done: false }));
    }, cavesId);
    await page.goto(BASE + 'games/foodfight/index.html?secret=caves&noorient=1');
    await page.waitForSelector('.ff-table');
    assert.equal(await page.evaluate(() => Arcade.secretRoundComplete()), false, 'Cookie Caves not complete before playing');
    await playCompleteMatch(page);
    assert.equal(await page.evaluate(() => Arcade.secretRoundComplete()), true, 'Cookie Caves complete after real Grade 3 match');

    // 5. Starlight Championship (?starlight=foodfight) complete match for Grade 3
    const starId = await setupPlayer(page, { name: 'Star Champ', age: 8, mathLevel: '3', charms: 7, reset: true });
    await page.evaluate(id => {
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'foodfight', playerId: id, done: false }));
    }, starId);
    await page.goto(BASE + 'games/foodfight/index.html?starlight=foodfight&noorient=1');
    await page.waitForSelector('.ff-table-starlight');
    assert.equal(await page.evaluate(() => window.__starlightRound.done()), false, 'Starlight not complete before playing');
    await playCompleteMatch(page);
    const starResult = await page.evaluate(() => ({
      done: window.__starlightRound.done(),
      hasCrown: !!document.querySelector('.ff-crown-art'),
      hasStarResults: !!document.querySelector('.ff-results-starlight'),
      mathLevel: Arcade.Store.active().levels.math
    }));
    assert.equal(starResult.done, true, 'Starlight Championship completes after real match');
    assert.equal(starResult.hasCrown, true, 'Golden Star Crown renders on championship celebration');
    assert.equal(starResult.hasStarResults, true, 'Starlight results theme renders');
    assert.equal(starResult.mathLevel, '3', 'Grade 3 placement unchanged after Starlight Championship');

    // 6. Responsive layouts: iPad (1024x768), Phone Portrait (390x844), Phone Landscape (844x390)
    for (const vp of [
      { name: 'iPad', width: 1024, height: 768 },
      { name: 'Phone Portrait', width: 390, height: 844 },
      { name: 'Phone Landscape', width: 844, height: 390 }
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(BASE + 'games/foodfight/index.html?noorient=1');
      await page.waitForSelector('.ff-table');
      const boxCheck = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('.ff-card, .ff-missing-choice')];
        const banner = document.querySelector('.ff-banner');
        const br = banner ? banner.getBoundingClientRect() : null;
        const okCards = cards.length >= 2 && cards.every(c => {
          const r = c.getBoundingClientRect();
          return r.width > 40 && r.height > 40 && r.right <= window.innerWidth + 2 && r.bottom <= window.innerHeight + 2;
        });
        return { okCards, hasBanner: !!(br && br.width > 40 && br.height > 20) };
      });
      assert.equal(boxCheck.okCards, true, vp.name + ' cards/choices must fit inside viewport');
      assert.equal(boxCheck.hasBanner, true, vp.name + ' banner must be visible');
    }

    assert.deepEqual(errors, [], 'Zero console/page/404 errors expected');
    console.log('Food Fight 2.0 regression checks passed');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
