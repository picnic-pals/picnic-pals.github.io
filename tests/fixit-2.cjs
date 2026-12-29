/* Fix-It Shop 2.0 — End-to-End Playwright & Programmatic Solvability Test */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const BASE = process.env.TEST_URL || 'http://127.0.0.1:8056/';
const SHOT_DIR = process.env.FIXIT_SHOT_DIR || '';

/* 1. Programmatic Puzzle Audit (>= 20 unique solvable variations per new mode across Pre-K..G3) */
function auditPuzzles() {
  const ctx = { window: {} };
  ctx.globalThis = ctx;
  const code = fs.readFileSync(path.join(__dirname, '../games/fixit/fixit-puzzles.js'), 'utf8');
  vm.runInNewContext(code, ctx);
  const Pz = ctx.window.FixItPuzzles || ctx.FixItPuzzles;
  assert.ok(Pz, 'FixItPuzzles loaded');
  const audit = Pz.auditAll();
  for(const [math,tier] of [['pk','preschool'],['k','k'],['1','g1'],['2','g2'],['3','g3']]){
    assert.equal(Pz.tierFromPlayer({age:8,levels:{math}}),tier);
  }
  const tiers = ['preschool', 'k', 'g1', 'g2', 'g3'];
  for (const mode of ['bridge', 'gears', 'power', 'rescue']) {
    const r = audit[mode];
    assert.ok(r.total >= 20, mode + ' should have >= 20 puzzles, got ' + r.total);
    assert.equal(r.uniqueIds, r.total, mode + ' puzzle IDs must be unique');
    assert.equal(r.solvable, r.total, mode + ' all puzzles must be verified solvable');
    for (const t of tiers) {
      assert.ok((r.byTier[t] || 0) >= 4, mode + ' tier ' + t + ' should have >= 4 puzzles');
    }
  }
  console.log('fixit-2 puzzle audit OK:', JSON.stringify(audit));
}

async function seedPlayer(page, { id, name, age, sound = true }) {
  await page.evaluate(({ name, age, sound }) => {
    const p = Arcade.Store.add(name, 'mochi');
    p.age = age;
    Arcade.Store.startByAge(p);
    p.sound = sound;
    if (Arcade.Store.settings) Arcade.Store.settings.sound = sound;
    Arcade.Store.setActive(p.id);
    Arcade.Store.save();
    window.__seededPlayerId = p.id;
  }, { name, age, sound });
  return await page.evaluate(() => window.__seededPlayerId);
}

async function shot(page, filename) {
  if (!SHOT_DIR) return;
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOT_DIR, filename) });
}

async function assertNoOverflow(page, label) {
  const m = await page.evaluate(() => {
    const doc = document.documentElement;
    const demo = document.getElementById('wsDemo');
    const r = demo ? demo.getBoundingClientRect() : null;
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      sw: doc.scrollWidth,
      sh: doc.scrollHeight,
      demoVisible: !!(demo && !demo.hidden && r && r.width > 100 && r.height > 100),
      demoRight: r ? Math.round(r.right) : 0,
      demoBottom: r ? Math.round(r.bottom) : 0
    };
  });
  assert.ok(m.demoVisible, label + ': #wsDemo must be visible');
  assert.ok(m.sw <= m.vw + 2, label + ': horizontal overflow ' + m.sw + ' > ' + m.vw);
  assert.ok(m.sh <= m.vh + 2, label + ': vertical overflow ' + m.sh + ' > ' + m.vh);
}

(async () => {
  auditPuzzles();

  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  const errors = [];
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
  });

  /* Seed fictional player 1 and open Fix-It Shop */
  await page.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded' });
  await seedPlayer(page, { id: 'test-p1', name: 'KidOne', age: 7, sound: true });
  await page.goto(BASE + 'games/fixit/index.html', { waitUntil: 'networkidle' });

  await page.waitForSelector('#wsEntry', { state: 'visible' });
  await page.click('#wsEntry');
  await page.waitForSelector('#wsDemo:not([hidden])');
  await page.waitForSelector('.ws-mode-card[data-mode="bridge"]');

  /* Capture Desktop Hub screenshot */
  await shot(page, '01-hub-desktop.png');

  /* 2. Mechanical-only interactions must NEVER award academic mastery */
  await page.click('#wsDecorGear');
  await page.click('#wsGlowToggle');
  await page.click('#wsGlowToggle');
  const mechCheck = await page.evaluate(() => ({
    mech: window.FixItWorkshopHooks.getMechanicalLog().length,
    acad: window.FixItWorkshopHooks.getRecentEvidence().length
  }));
  assert.ok(mechCheck.mech >= 3, 'Mechanical interactions logged');
  assert.equal(mechCheck.acad, 0, 'Mechanical interactions must NEVER emit academic evidence');

  /* Listen to fixit:evidence CustomEvent */
  await page.evaluate(() => {
    window.__evCount = 0;
    window.addEventListener('fixit:evidence', () => { window.__evCount++; });
  });

  /* 3. Solve Repair the Bridge (with 1 intentional hint + solve) */
  await page.click('.ws-mode-card[data-mode="bridge"]');
  await page.waitForSelector('#wsBridgeGo');
  await shot(page, '02-repair-bridge.png');
  await page.click('#wsHintBtn');
  const brSol = await page.evaluate(() => window.__workshop.state().puzzle.solution);
  for (const bid of brSol) {
    await page.click('.ws-choice[data-bid="' + bid + '"]');
  }
  await page.click('#wsBridgeGo');
  await page.waitForSelector('#wsWin', { timeout: 5000 });
  /* Verify keyboard focus trap & Escape to Hub */
  const activeInDialog = await page.evaluate(() => !!document.getElementById('wsWin').contains(document.activeElement));
  assert.ok(activeInDialog, 'Focus must move inside win dialog');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.ws-mode-card[data-mode="gears"]');

  /* 4. Solve Gear Trouble (clean independent attempt) */
  await page.click('.ws-mode-card[data-mode="gears"]');
  await page.waitForSelector('#wsGearGo');
  await shot(page, '03-gear-trouble.png');
  const grSol = await page.evaluate(() => window.__workshop.state().puzzle.solution);
  await page.click('.ws-choice[data-cid="' + grSol + '"]');
  await page.click('#wsGearGo');
  await page.waitForSelector('#wsWin', { timeout: 5000 });
  await page.click('#wsWinHub');
  await page.waitForSelector('.ws-mode-card[data-mode="power"]');

  /* 5. Solve Picnic Power */
  await page.click('.ws-mode-card[data-mode="power"]');
  await page.waitForSelector('#wsPowerGo');
  await shot(page, '04-picnic-power.png');
  const pwDiff = await page.evaluate(() => {
    const st = window.__workshop.state();
    const p = st.puzzle;
    return p.switches.filter(sw => !!st.swState[sw.id] !== !!p.solution[sw.id]).map(sw => sw.id);
  });
  for (const swId of pwDiff) {
    await page.click('.ws-sw[data-sw="' + swId + '"]');
  }
  await page.click('#wsPowerGo');
  await page.waitForSelector('#wsWin', { timeout: 5000 });
  await page.click('#wsWinHub');
  await page.waitForSelector('.ws-mode-card[data-mode="rescue"]');

  /* 6. Solve Wagon Rescue */
  await page.click('.ws-mode-card[data-mode="rescue"]');
  await page.waitForSelector('#wsRescueGo');
  await shot(page, '05-wagon-rescue.png');
  const wrSol = await page.evaluate(() => window.__workshop.state().puzzle.solution);
  for (const tid of wrSol) {
    await page.click('.ws-tool[data-rtool="' + tid + '"]');
  }
  await page.click('#wsRescueGo');
  await page.waitForSelector('#wsWin', { timeout: 5000 });
  await page.click('#wsWinHub');
  await page.waitForSelector('.ws-mode-card[data-mode="plan"]');

  /* 7. Solve Bench Plan */
  await page.click('.ws-mode-card[data-mode="plan"]');
  await page.waitForSelector('#wsGo');
  for (const tid of ['tape', 'saw', 'hammer']) {
    await page.click('.ws-tool[data-tool="' + tid + '"]');
  }
  await page.click('#wsGo');
  await page.waitForSelector('#wsWin', { timeout: 5000 });
  await page.click('#wsWinHub');
  await page.waitForSelector('.ws-mode-card[data-mode="wagon"]');

  /* 8. Solve Wagon Check */
  await page.click('.ws-mode-card[data-mode="wagon"]');
  await page.waitForSelector('#wsWagonTest');
  await page.click('#wsWagonTest'); // Checking an unfinished wagon is mechanical.
  const pairs = [['wrench', 'nut'], ['sandpaper', 'handle'], ['hammer', 'nail']];
  for (const [tool, part] of pairs) {
    await page.click('.ws-tool[data-wtool="' + tool + '"]');
    await page.click('.ws-hot[data-part="' + part + '"]');
  }
  await page.click('#wsWagonTest');
  await page.waitForSelector('#wsWin', { timeout: 5000 });
  await page.click('#wsWinHub');

  /* 9. Audit Codex Evidence Payloads */
  const evAudit = await page.evaluate(() => ({
    events: window.__evCount,
    list: window.FixItWorkshopHooks.getRecentEvidence(10),
    summary: window.FixItWorkshopHooks.getCurriculumSummary()
  }));
  assert.equal(evAudit.events, 6, 'Should dispatch 6 fixit:evidence events for 6 solved modes');
  assert.equal(evAudit.list.length, 6, 'Should store 6 academic evidence records');
  for (const e of evAudit.list) {
    assert.equal(e.isAcademic, true);
    assert.ok(typeof e.skillId === 'string' && e.skillId.startsWith('fixit:'));
    assert.ok(e.difficulty >= 1 && e.difficulty <= 5);
    assert.ok(typeof e.independentAttempt === 'boolean');
    assert.ok(typeof e.hintsUsed === 'number');
    assert.ok(typeof e.retries === 'number');
    assert.ok(e.accuracy > 0 && e.accuracy <= 1);
    assert.ok(typeof e.responseTimeMs === 'number' && e.responseTimeMs >= 0);
  }
  assert.equal(evAudit.list[0].independentAttempt, false, 'Bridge used a hint so independentAttempt must be false');
  assert.equal(evAudit.list[1].independentAttempt, true, 'Gears had zero hints/retries so independentAttempt must be true');

  /* 10. Reload Persistence & Player Isolation */
  await page.reload({ waitUntil: 'networkidle' });
  await page.click('#wsEntry');
  await page.waitForSelector('#wsDemo:not([hidden])');
  const p1Persisted = await page.evaluate(() => ({
    streak: window.__workshop.progress().streak,
    solvedCount: Object.keys(window.__workshop.progress().solved).length
  }));
  assert.equal(p1Persisted.streak, 6, 'Player 1 streak must persist across reload');
  assert.equal(p1Persisted.solvedCount, 6, 'Player 1 solved puzzles must persist across reload');

  const evidence=()=>page.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active())
    .filter(r=>r.game==='fixit').map(r=>[r.ok,r.help,r.retry,r.ms,r.level]));
  const rows=await evidence();
  assert.equal(rows.length,6);
  assert.deepEqual(rows.slice(-2),[[true,false,false,null,0],[true,false,false,null,0]]);
  assert.deepEqual(rows.slice(0,2),[[true,true,false,null,4],[true,false,false,null,4]]);
  await page.click('[data-mode="gears"]');
  const gear=await page.evaluate(()=>window.__workshop.state().puzzle);
  assert.notEqual(gear.id, evAudit.list[1].puzzleId);
  const submit=async id=>{
    await page.click('[data-cid="'+id+'"]');
    await page.click('#wsGearGo');
  };
  await submit(gear.choices.find(c=>c.id!==gear.solution).id);
  assert.deepEqual((await evidence()).at(-1),[false,false,false,null,4]);
  await page.reload({waitUntil:'networkidle'});
  await page.click('#wsEntry');
  await page.click('[data-mode="gears"]');
  assert.equal(await page.evaluate(()=>window.__workshop.state().puzzle.id),gear.id);
  await submit(gear.solution);
  await page.click('#wsWinAgain');
  await submit(gear.solution);
  await page.waitForSelector('#wsWin');
  assert.deepEqual((await evidence()).slice(6),[
    [false,false,false,null,4],[true,true,true,null,4],[true,true,true,null,4]
  ]);
  assert.deepEqual(await page.evaluate(()=>FixItWorkshopHooks.getRecentEvidence().map(x=>x.independentAttempt)),[false,false]);

  /* Switch to Player 2 (Preschool age 4, Sound Off, Reduced Motion) */
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const p2Id = await seedPlayer(page, { id: 'test-p2', name: 'KidTwo', age: 4, sound: false });
  assert.deepEqual(await evidence(),[]);
  assert.equal(await page.evaluate(()=>FixItWorkshopHooks.getRecentEvidence().length),0);
  await page.goto(BASE + 'games/fixit/index.html?demo=workshop', { waitUntil: 'networkidle' });
  await page.waitForSelector('#wsDemo:not([hidden])');
  const p2Check = await page.evaluate(() => ({
    tier: window.__workshop.tier(),
    streak: window.__workshop.progress().streak,
    solvedCount: Object.keys(window.__workshop.progress().solved).length
  }));
  assert.equal(p2Check.tier, 'preschool', 'Age 4 player should default to preschool tier');
  assert.equal(p2Check.streak, 0, 'Player 2 streak must be isolated from Player 1');
  assert.equal(p2Check.solvedCount, 0, 'Player 2 solved count must be isolated from Player 1');

  /* 11. Multi-Viewport Zero-Overflow Checks */
  const viewports = [
    { name: 'phone-portrait',  width: 390,  height: 844 },
    { name: 'phone-landscape', width: 844,  height: 390 },
    { name: 'ipad-portrait',   width: 768,  height: 1024 },
    { name: 'ipad-landscape',  width: 1024, height: 768 },
    { name: 'desktop',         width: 1280, height: 800 }
  ];
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(120);
    await assertNoOverflow(page, vp.name + '-hub');
    if (vp.name === 'phone-portrait') {
      await shot(page, '06-mobile-portrait-hub.png');
    }
  }

  /* 12. Verify ?secret=meadow hides Workshop 2.0 entry cleanly */
  await page.evaluate((id) => { window.__p2Id = id;
    sessionStorage.setItem('pp.secretTrip', JSON.stringify({ place: 'meadow', playerId: id, done: false }));
  }, p2Id);
  await page.goto(BASE + 'games/fixit/index.html?secret=meadow', { waitUntil: 'networkidle' });
  const secretCheck = await page.evaluate(() => ({
    hasSecret: !!window.__fixitSecret,
    hasWsEntry: !!document.getElementById('wsEntry')
  }));
  await page.evaluate(()=>FixItWorkshopHooks.recordAttempt({mode:'gears',puzzleId:'g',skillId:'fixit:gears'}));
  assert.deepEqual(await evidence(),[]);
  assert.equal(await page.evaluate(()=>FixItWorkshopHooks.getRecentEvidence().length),0);
  assert.equal(secretCheck.hasSecret, true, 'Berry Meadow secret round must stay active');
  assert.equal(secretCheck.hasWsEntry, false, 'Workshop 2.0 entry must stay hidden during secret rounds');

  assert.equal(errors.length, 0, 'Expected zero page/console errors, got: ' + errors.join('; '));
  await browser.close();
  console.log('fixit-2.cjs PASSED all checks!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
