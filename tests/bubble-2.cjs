/* Bubble Pop 2.0 — Sky Islands art, motion, reduced motion, Sound Off, cosmetic combo, and bubble overlap/clip checks. */
const assert = require('assert');
const { chromium } = require('playwright');

const BASE = process.env.TEST_URL || 'http://127.0.0.1:8056/';
const EXEC = process.env.CHROMIUM || '/usr/bin/google-chrome';
const SIZES = [[1280, 800], [390, 844], [844, 390], [768, 1024], [820, 1180], [1024, 768]];
let checks = 0;
function ok(cond, msg) { checks++; assert.ok(cond, msg); }

async function open(browser, w, h, opts = {}) {
  const touch = w !== 1280;
  const context = await browser.newContext({
    viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch,
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference'
  });
  if (opts.legacy) await context.route('**/games/bubble/bubble-2.js', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await context.addInitScript(() => {
    let s = 1234567;
    Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__plays = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__plays++; return play.apply(this, arguments); };
  });
  const page = await context.newPage();
  const errors = [], art = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.url().includes('/games/bubble/art/')) art.push({ url: r.url().split('/').pop(), status: r.status() }); });
  await page.goto(BASE + 'index.html');
  await page.evaluate(o => {
    localStorage.clear(); sessionStorage.clear();
    const S = Arcade.Store, p = S.add('Tester', 'strawberry');
    p.age = o.age || 7;
    Arcade.Curriculum.ensure(p);
    S.setActive(p.id);
    if (o.silent) { S.settings.sound = false; S.settings.muteAll = true; S.settings.music = false; S.settings.voice = false; }
    if (o.voiceOff) S.settings.voice = false;
    S.save();
  }, { age: opts.age, silent: opts.silent, voiceOff: opts.voiceOff });
  await page.goto(BASE + 'games/bubble/index.html');
  await page.waitForFunction(() => window.__bubble && window.__bubble.G.phase === 'play', null, { timeout: 15000 });
  await page.waitForTimeout(opts.wait == null ? 2500 : opts.wait);
  return { context, page, errors, art };
}

async function popGood(page) {
  await page.waitForFunction(() => !window.__bubble.G.busy && window.__bubble.G.phase === 'play', null, { timeout: 10000 });
  await page.evaluate(() => window.__bubble.popGood());
  await page.waitForTimeout(350);
}

// Geometry in screen px. Only bubbles that are visibly drawn (opacity > .05) are checked.
function geometry() {
  const root = document.getElementById('bubble');
  const stage = root.getBoundingClientRect();
  const rect = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const shown = e => { if (!e) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .05 && r.width > 0 && r.height > 0; };
  const bubbles = window.__bubble.G.bubbles.filter(b => !b.gone && b.el.isConnected && !b.el.classList.contains('popped') && !b.el.classList.contains('peekpop') && !b.el.classList.contains('fade'))
    .map(b => { const r = b.el.getBoundingClientRect(); return { id: b.id, l: r.left, t: r.top, r: r.right, b: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2, rad: r.width / 2, op: +getComputedStyle(b.el).opacity }; })
    .filter(b => b.op > .12);
  const problems = [];
  const card = document.getElementById('target');
  const header = [document.getElementById('dots'), document.getElementById('homeBtn'), document.getElementById('sayBtn'), document.querySelector('.b2-combo.show')].filter(shown).map(rect);
  const bar = document.getElementById('stormBar');
  if (bar && bar.classList.contains('on')) header.push(rect(bar));
  const friend = document.querySelector('#friend img') || document.getElementById('friend');
  const f = friend.getBoundingClientRect();
  const face = { l: f.left, r: f.right, t: f.top, b: f.top + f.height * .7 };
  const hit = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2;
  const cr = shown(card) ? rect(card) : null;
  for (const b of bubbles) {
    if (cr && hit(b, cr)) problems.push('bubble ' + b.id + ' overlaps the question card');
    if (header.some(h => hit(b, h))) problems.push('bubble ' + b.id + ' overlaps the header');
    // face and wand: circle vs box
    const nx = Math.max(face.l, Math.min(b.cx, face.r)), ny = Math.max(face.t, Math.min(b.cy, face.b));
    if (Math.hypot(b.cx - nx, b.cy - ny) < b.rad - 3) problems.push('bubble ' + b.id + ' covers the friend\'s face');
    const wandEl = document.querySelector('#bubble .wand');
    if (wandEl) {
      const wr = wandEl.getBoundingClientRect();
      const wx = Math.max(wr.left, Math.min(b.cx, wr.right)), wy = Math.max(wr.top, Math.min(b.cy, wr.bottom));
      if (Math.hypot(b.cx - wx, b.cy - wy) < b.rad - 4) problems.push('bubble ' + b.id + ' covers the friend\'s wand');
    }
    if (b.l < stage.left - 1 || b.r > stage.right + 1 || b.b > stage.bottom + 1 || b.t < stage.top - 1) problems.push('bubble ' + b.id + ' is clipped by the stage edge');
  }
  for (let i = 0; i < bubbles.length; i++) for (let j = i + 1; j < bubbles.length; j++) {
    const a = bubbles[i], b = bubbles[j];
    if (Math.hypot(a.cx - b.cx, a.cy - b.cy) < a.rad + b.rad - 4) problems.push('bubbles ' + a.id + ' and ' + b.id + ' overlap');
  }
  return { problems, visible: bubbles.length };
}

async function sample(page, ms, label, storm) {
  const seen = new Set();
  let frames = 0, visibleTotal = 0;
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const g = await page.evaluate(geometry);
    frames++; visibleTotal += g.visible;
    g.problems.forEach(p => seen.add(p.replace(/\d+/g, '#')));
    if (storm) await page.evaluate(() => { const G = window.__bubble.G; if (G.storm.on && !G.busy) window.__bubble.popGood(); });
    await page.waitForTimeout(storm ? 250 : 200);
  }
  ok(seen.size === 0, label + ': ' + [...seen].join('; '));
  return { frames, visibleTotal };
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXEC });
  try {
    // ---- art, decoration, animations, layout checks at every size, ages 4 and 7 ----
    for (const [w, h] of SIZES) for (const age of [4, 7]) {
      const label = w + 'x' + h + ' age ' + age;
      const { context, page, errors, art } = await open(browser, w, h, { age });
      ok(await page.evaluate(() => document.body.classList.contains('b2-on')), label + ': 2.0 layer on');
      const bg = await page.evaluate(async () => {
        const url = getComputedStyle(document.body).backgroundImage;
        const m = url.match(/url\("?([^")]+)"?\)/);
        if (!m) return { url, loaded: false };
        const im = new Image(); im.src = m[1];
        try { await im.decode(); } catch (e) { return { url: m[1], loaded: false }; }
        return { url: m[1], loaded: im.naturalWidth > 0, w: im.naturalWidth, h: im.naturalHeight };
      });
      const portrait = h > w;
      ok(bg.loaded, label + ': scene art loads (' + bg.url + ')');
      ok(bg.url.includes(portrait ? 'sky-islands-day-portrait.webp' : 'sky-islands-day.webp'), label + ': right scene for orientation ' + bg.url);
      ok(portrait ? bg.h > bg.w : bg.w > bg.h, label + ': scene aspect');
      const pre = await page.evaluate(() => [...document.querySelectorAll('link[rel=preload][as=image]')].map(l => l.getAttribute('href')));
      ok(pre.includes('art/sky-islands-day.webp') && pre.includes('art/sky-islands-day-portrait.webp'), label + ': both scenes preloaded');
      ok(art.every(a => a.status === 200), label + ': art responses ok');
      const deco = await page.evaluate(() => {
        const vis = e => e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
        const clouds = [...document.querySelectorAll('.b2-deco .b2-cloud')].filter(vis);
        const balloons = [...document.querySelectorAll('.b2-deco .b2-balloon')].filter(vis);
        const inner = document.querySelector('.bub .b2-inner');
        return { clouds: clouds.length, balloons: balloons.length, cloudAnim: clouds[0] && getComputedStyle(clouds[0]).animationName, balloonAnim: balloons[0] && getComputedStyle(balloons[0]).animationName, inner: !!inner, wobble: inner && getComputedStyle(inner).animationName };
      });
      ok(deco.clouds >= 2, label + ': drifting clouds present');
      ok(deco.balloons >= 1, label + ': drifting balloons present');
      ok(deco.cloudAnim === 'b2-drift' && deco.balloonAnim === 'b2-bob', label + ': clouds and balloons drift');
      ok(deco.inner && deco.wobble === 'b2-wobble', label + ': bubbles wobble');
      const decoClean = await page.evaluate(() => {
        const s = document.getElementById('bubble').getBoundingClientRect();
        const items = [...document.querySelectorAll('.b2-deco > span')];
        const clipped = [], opaqueBg = [], hardRect = [];
        for (const el of items) {
          const r = el.getBoundingClientRect();
          const bg = getComputedStyle(el).backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') opaqueBg.push(el.className);
          if (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1) clipped.push(el.className);
          if (el.classList.contains('b2-cloud') && el.querySelector('rect')) hardRect.push(el.className);
        }
        return { clipped, opaqueBg, hardRect };
      });
      ok(decoClean.clipped.length === 0, label + ': drift sprites stay inside stage (' + decoClean.clipped.join(', ') + ')');
      ok(decoClean.opaqueBg.length === 0, label + ': drift sprites have transparent backgrounds (' + decoClean.opaqueBg.join(', ') + ')');
      ok(decoClean.hardRect.length === 0, label + ': cloud sprites use soft paths, no <rect>');
      // wand fully inside the stage
      const wand = await page.evaluate(() => { const s = document.getElementById('bubble').getBoundingClientRect(); const w = document.querySelector('#bubble .wand').getBoundingClientRect(); return { l: w.left - s.left, r: s.right - w.right, w: w.width }; });
      ok(wand.w > 0 && wand.l >= -1 && wand.r >= -1, label + ': wand inside the stage ' + JSON.stringify(wand));
      // rhyme card: picture and word side by side, not drawn over each other
      const pair = await page.evaluate(() => {
        const t = document.getElementById('target');
        const pic = t.querySelector(':scope > .emo, :scope > .sw, :scope > .shp'), word = t.querySelector(':scope > b');
        if (!pic || !word) return null;
        const a = pic.getBoundingClientRect(), b = word.getBoundingClientRect();
        return { pair: t.classList.contains('b2-pair'), overlap: Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, card: t.innerText };
      });
      if (pair) { ok(pair.pair && !pair.overlap, label + ': rhyme picture and word separate ' + JSON.stringify(pair)); }
      await popGood(page);
      const fx = await page.evaluate(() => ({ burst: document.querySelectorAll('.b2-burst').length, combo: window.__bubble2.combo() }));
      ok(fx.burst >= 1, label + ': pop burst with droplets');
      await sample(page, 9000, label + ' play');
      ok(errors.length === 0, label + ': no page errors ' + errors.join(' | '));
      await context.close();
    }

    // ---- Bubble Storm at every size: bar under the card, question readable, drawn icons ----
    for (const [w, h] of SIZES) {
      const label = w + 'x' + h + ' storm';
      const { context, page, errors } = await open(browser, w, h, { age: 7 });
      await page.evaluate(() => { window.__bubble.offerStorm(); });
      await page.waitForTimeout(900);
      const offerEmoji = await page.evaluate(() => /\p{Extended_Pictographic}/u.test(document.querySelector('.rushask') ? document.querySelector('.rushask').textContent : ''));
      ok(!offerEmoji, label + ': storm offer has no emoji');
      await page.getByRole('button', { name: /pop/i }).first().click();
      await page.waitForTimeout(1200);
      const st = await page.evaluate(() => {
        const card = document.getElementById('target').getBoundingClientRect(), bar = document.getElementById('stormBar').getBoundingClientRect();
        const ask = document.querySelector('#target .ask');
        const stage = document.getElementById('bubble').getBoundingClientRect();
        return { on: window.__bubble.G.storm.on, gap: bar.top - card.bottom, askText: ask ? ask.textContent : '', askFits: ask ? ask.scrollWidth <= ask.clientWidth + 1 && ask.getBoundingClientRect().left >= card.left - 1 && ask.getBoundingClientRect().right <= card.right + 1 : false,
          barEmoji: /\p{Extended_Pictographic}/u.test(document.querySelector('#stormBar b').textContent), barIcon: !!document.querySelector('#stormBar b svg'), stageOk: bar.left >= stage.left - 1 && bar.right <= stage.right + 1 };
      });
      ok(st.on, label + ': storm running');
      ok(st.gap >= -1, label + ': storm bar sits below the card, gap ' + Math.round(st.gap));
      ok(st.askFits, label + ': storm question fits the card: ' + st.askText);
      ok(!st.barEmoji && st.barIcon, label + ': storm bar uses a drawn icon');
      await sample(page, 5000, label, true);
      ok(errors.length === 0, label + ': no page errors ' + errors.join(' | '));
      if (w === 1280) {
        // A muted rhyme may have only one pictured match. Force the next
        // regular Storm spawn while that answer is still on screen.
        await page.evaluate(() => {
          const {G, spawn} = window.__bubble;
          G.bubbles.forEach(b => b.el.remove());
          G.bubbles = [];
          const word = t => ({key:'w'+t, t, cls:'word pic', say:[{text:t}]});
          G.t = {good:[word('hat')], bad:[word('dog')], need:99};
          G.goldenShown = true;
          const b = spawn(G.t.good[0]);
          b.y = document.querySelector('#field').clientHeight - b.d;
          G.spawnT = 0;
        });
        await page.waitForFunction(() => __bubble.G.bubbles.length >= 2, null, {timeout:3000});
        const words = await page.evaluate(() => __bubble.G.bubbles.map(b => b.c.t));
        ok(words[0] === 'hat' && words[1] === 'dog', 'pictured rhyme should spawn a distinct decoy');
      }
      await context.close();
    }

    // ---- reduced motion ----
    {
      const { context, page } = await open(browser, 390, 844, { age: 7, reduced: true });
      const m = await page.evaluate(() => ({ reduced: document.body.classList.contains('b2-reduced'), cloud: getComputedStyle(document.querySelector('.b2-cloud')).animationName, balloon: getComputedStyle(document.querySelector('.b2-balloon.p1')).animationName, inner: getComputedStyle(document.querySelector('.bub .b2-inner')).animationName }));
      ok(m.reduced && m.cloud === 'none' && m.balloon === 'none' && m.inner === 'none', 'reduced motion stops drifting and wobble ' + JSON.stringify(m));
      await context.close();
    }

    // ---- Sound Off: the layer adds no sound ----
    {
      const { context, page } = await open(browser, 1280, 800, { age: 7, silent: true });
      await page.evaluate(() => { window.__plays = 0; });
      for (let i = 0; i < 3; i++) await popGood(page);
      await page.waitForTimeout(800);
      const plays = await page.evaluate(() => window.__plays);
      ok(plays === 0, 'Sound Off: no media playback, got ' + plays);
      const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'games/bubble/bubble-2.js'), 'utf8');
      ok(!/Audio|sfx\(|\.play\(|speechSynthesis/.test(src), 'Sound Off: bubble-2.js never plays sound');
      await context.close();
    }

    // ---- combo is cosmetic: same pops with and without the 2.0 layer give the same results, pace and saves ----
    for (const age of [4, 7]) {
      const runs = [];
      for (const legacy of [true, false]) {
        const { context, page } = await open(browser, 1280, 800, { age, legacy, wait: 0, voiceOff: true });
        const popPaced = async () => {
          await page.waitForFunction(() => !window.__bubble.G.busy && window.__bubble.G.phase === 'play' && (window.__bubble.pace().off || window.__bubble.pace().gateAt > 0), null, { timeout: 10000 });
          await page.evaluate(() => window.__bubble.popGood());
          await page.waitForTimeout(350);
        };
        for (let i = 0; i < 4; i++) await popPaced();
        await page.waitForFunction(() => !window.__bubble.G.busy && window.__bubble.G.phase === 'play', null, { timeout: 10000 });
        await page.evaluate(() => window.__bubble.popBad());
        await page.waitForTimeout(600);
        for (let i = 0; i < 2; i++) await popPaced();
        const combo = legacy ? null : await page.evaluate(() => window.__bubble2.combo());
        const badge = legacy ? null : await page.evaluate(() => window.__bubble2.badgeVisible());
        await page.evaluate(() => { window.__noNav = true; window.__bubble.endRound(); });
        await page.waitForTimeout(2500);
        const out = await page.evaluate(() => {
          const G = window.__bubble.G;
          const store = {};
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i), v = localStorage.getItem(k);
            try { store[k] = JSON.parse(v); } catch (e) { store[k] = v; }
          }
          // ignore wall-clock elapsed playtime ms (varies by ~10-30ms between runs)
          if (store['blobArcade.data'] && store['blobArcade.data'].profiles) {
            store['blobArcade.data'].profiles.forEach(p => { if (p.time) { p.time.total = 0; if (p.time.games) p.time.games.bubble = 0; } });
          }
          if (store['picnicpals-playtime'] && store['picnicpals-playtime'].kids) {
            Object.values(store['picnicpals-playtime'].kids).forEach(k => { k.ms = 0; });
          }
          const pace = window.__bubble.pace();
          const samplesCount = pace.samples.length;
          pace.samples = samplesCount; // reaction times in ms vary run to run; keep the exact count
          pace.gateAt = pace.gateAt ? 1 : 0;
          const clean = JSON.stringify({ res: G.res, result: G.result, pace, store })
            .replace(/p_[a-z0-9]+/g, 'p_ID')
            .replace(/"(createdAt|lastPlayed|updatedAt|at|seen|due)":\d+/g, '"$1":0');
          return { clean, samplesCount };
        });
        runs.push({ legacy, combo, badge, state: out.clean, samplesCount: out.samplesCount });
        await context.close();
      }
      ok(runs[0].samplesCount >= 2 && runs[1].samplesCount === runs[0].samplesCount, 'age ' + age + ': adaptive pace records same sample count (' + runs[0].samplesCount + ' vs ' + runs[1].samplesCount + ')');
      ok(runs[1].state === runs[0].state, 'age ' + age + ': combo never changes score, mastery, evidence, pace or saves');
      ok(runs[1].combo >= 2 && runs[1].badge, 'age ' + age + ': cosmetic combo badge shown after consecutive pops');
      console.log('age ' + age + ' combo after sequence: ' + runs[1].combo + ', badge ' + runs[1].badge + ', pace samples ' + runs[1].samplesCount);
    }
    console.log('bubble-2: ' + checks + ' checks passed');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
