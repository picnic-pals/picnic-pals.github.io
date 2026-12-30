// Character polish phase 2: locked wear layers, renderer uses them, personality motion, reduced motion, taps don't change saves.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const url = process.env.TEST_URL || 'http://127.0.0.1:8000/';
const friends = ['strawberry', 'mochi', 'banana', 'cupcake', 'pretzel', 'pancake', 'watermelon', 'cookie'];
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

(async () => {
  // 1. wear hashes against assets/picnic/wear/LOCKED.md
  const lock = fs.readFileSync(path.join(root, 'assets/picnic/wear/LOCKED.md'), 'utf8');
  const rows = [...lock.matchAll(/^\| ([\w-]+\/[\w]+_(?:body|hand)_(?:256|512)\.webp) \| ([0-9a-f]{64}) \|$/gm)];
  assert.equal(rows.length, 256, 'LOCKED.md lists 256 wear layers');
  for (const [, rel, h] of rows) {
    assert.ok(friends.includes(rel.split('/')[0]), 'listed friend is a main friend: ' + rel);
    assert.equal(sha(path.join(root, 'assets/picnic/wear/layers', rel)), h, 'hash ' + rel);
  }
  for (const f of friends) assert.equal(fs.readdirSync(path.join(root, 'assets/picnic/wear/layers', f)).length, 32, f + ' has 32 layer files');
  // locked main friends art untouched
  const flock = fs.readFileSync(path.join(__dirname, 'fixtures/character-polish/friends-LOCKED.md'), 'utf8');
  let fok = 0;
  for (const line of flock.split('\n')) {
    const m = line.match(/([\w/.-]+\.webp)/), h = line.match(/\b([0-9a-f]{64})\b/);
    if (!m || !h) continue;
    const rel = m[1].replace(/^.*?(?=(?:strawberry|mochi|banana|cupcake|pretzel|pancake|watermelon|cookie)\/)/, '');
    assert.equal(sha(path.join(root, 'assets/picnic/friends', rel)), h[1], 'locked friend ' + rel);
    fok++;
  }
  assert.equal(fok, 240, 'checked 240 locked friend files');

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined) });
  try {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const boot = async () => { await page.waitForTimeout(700); const x = await page.$('#bootPlay'); if (x && await x.isVisible()) { await x.click(); await page.waitForTimeout(500); } };
    await page.goto(url); await boot();
    await page.fill('#nkName', 'Trial');
    const age = await page.$('#nkAge button[aria-label="Age 6"]'); if (age) await age.click();
    await page.click('#nkGo'); await page.waitForTimeout(800);
    await page.evaluate(() => { const A = Arcade; const m = A.Store.active(); m.blob = 'watermelon'; m.outfit = 'partyhat'; m.held = 'bow';
      A.Blobs.OUTFITS.forEach(o => { m.unlocks.outfits[o.id] = 1; }); A.Blobs.CAST.forEach(fr => { m.unlocks.blobs[fr.id] = 1; });
      A.Store.settings.muteAll = true; A.Store.save(); });

    // 2. renderer uses the wear layers for a held item, and they are the locked files
    await page.goto(url); await boot();
    await page.click('#playBtn'); await page.waitForTimeout(800);
    await page.click('#modeFree'); await page.waitForTimeout(900);
    await page.click('#closetBtn'); await page.waitForTimeout(900);
    const hrefs = await page.evaluate(() => [...document.querySelectorAll('#prevBig svg image')].map(i => i.getAttribute('href') || i.getAttribute('xlink:href')));
    assert.ok(hrefs.some(h => /wear\/layers\/watermelon\/\w+_body_\d+\.webp/.test(h)), 'preview draws a wear body: ' + hrefs.join(' '));
    assert.ok(hrefs.some(h => /wear\/layers\/watermelon\/\w+_hand_\d+\.webp/.test(h)), 'preview draws a wear hand');
    for (const h of hrefs.filter(h => h.includes('wear/layers/'))) {
      const rel = h.replace(/^.*assets\/picnic\/wear\/layers\//, '');
      const row = rows.find(r => r[1] === rel);
      assert.ok(row, 'rendered layer is listed in LOCKED.md: ' + rel);
      const res = await page.request.get(new URL(h, url).href);
      assert.equal(crypto.createHash('sha256').update(await res.body()).digest('hex'), row[2], 'served layer matches LOCKED.md: ' + rel);
    }

    // 3. idle loops run, staggered, and stop with reduced motion
    const idle = await page.evaluate(() => [...document.querySelectorAll('#optBlob .opt svg.blob')].map(s => { const c = getComputedStyle(s); return [s.getAttribute('class'), c.animationName, c.animationDelay]; }));
    const mains = idle.filter(r => friends.some(f => r[0].includes('blob-' + f + ' ') || r[0].endsWith('blob-' + f)));
    assert.ok(mains.length >= 4, 'main friends in Dress Up');
    for (const r of mains) assert.match(r[1], /^pal-idle-/, 'idle loop on ' + r[0]);
    assert.ok(new Set(mains.map(r => r[1] + r[2])).size === mains.length, 'idle loops are staggered');
    for (const r of idle.filter(r => !mains.includes(r))) assert.equal(r[1], 'none', 'other friends unchanged: ' + r[0]);

    // 4. tap reaction, and taps in My Friends don't change the saved friend/outfit/held
    const save = () => page.evaluate(() => { const m = Arcade.Store.active(); return JSON.stringify({ blob: m.blob, outfit: m.outfit, held: m.held, color: m.color, unlocks: m.unlocks }); });
    for (const b of await page.$$('.backbtn')) { if (await b.isVisible()) { await b.click(); break; } }
    await page.waitForTimeout(700);
    await page.click('#friendsBtn'); await page.waitForTimeout(900);
    const s0 = await save();
    await page.click('#frCards .frcard[data-id="banana"]'); await page.waitForTimeout(150);
    const tap = await page.evaluate(() => { const o = document.querySelector('#frCards .frcard[data-id="banana"]'); return o.classList.contains('pal-tap') ? getComputedStyle(o.querySelector('svg')).animationName : 'none'; });
    assert.equal(tap, 'pal-tap-peel', 'banana tap reaction');
    await page.waitForTimeout(1200);
    assert.equal(await page.evaluate(() => document.querySelector('#frCards .frcard[data-id="banana"]').classList.contains('pal-tap')), false, 'tap reaction ends');
    assert.equal(await save(), s0, 'tapping a friend in My Friends leaves friend, outfit, held, color and unlocks unchanged');

    // Keyboard navigation keeps a visible focus indicator on My Friends.
    await page.locator('#frCards .frcard[data-id="mochi"]').focus();
    await page.keyboard.press('Shift+Tab');
    const focused = await page.evaluate(() => {
      const e = document.activeElement, c = getComputedStyle(e);
      return { inside: !!e.closest('#frCards'), visible: e.matches(':focus-visible'), outline: c.outlineStyle, width: parseFloat(c.outlineWidth), color: c.outlineColor };
    });
    assert.ok(focused.inside && focused.visible, 'My Friends is reachable with Tab: ' + JSON.stringify(focused));
    assert.equal(focused.outline, 'solid');
    assert.ok(focused.width >= 4);
    assert.equal(focused.color, 'rgb(23, 74, 133)', 'keyboard focus has a high-contrast outline');

    await page.reload(); await boot();
    const savedProfile = await page.evaluate(() => {
      const m = JSON.parse(localStorage.getItem('blobArcade.data')).profiles.find(p => p.name === 'Trial');
      return m && { blob: m.blob, outfit: m.outfit, held: m.held };
    });
    assert.deepEqual(savedProfile, { blob: 'watermelon', outfit: 'partyhat', held: 'bow' }, 'returning player keeps friend, hat and held item');

    const rm = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, reducedMotion: 'reduce', storageState: await ctx.storageState() });
    const rp = await rm.newPage();
    await rp.goto(url); await rp.waitForTimeout(700);
    const x = await rp.$('#bootPlay'); if (x && await x.isVisible()) { await x.click(); await rp.waitForTimeout(500); }
    const red = await rp.evaluate(() => [...document.querySelectorAll('svg.blob')].map(s => getComputedStyle(s).animationName));
    assert.ok(red.length > 0 && red.every(n => n === 'none'), 'reduced motion stops idle loops: ' + red.join(','));
    await rm.close();
    assert.deepEqual(errors, [], 'no page errors');
    console.log('character-polish: 256 wear hashes ok, ' + fok + ' locked friends ok, renderer uses locked layers, idle + stagger, tap reaction, saves unchanged, reduced motion ok');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
