/* Lemonade Stand 2.0 — Berry Meadow Roadside: scene layers, motion, streak, reduced motion, Sound Off, Starlight, portrait layout. */
const assert = require('assert');
const { chromium } = require('playwright');

const BASE = process.env.TEST_URL || 'http://127.0.0.1:8056/';
const EXEC = process.env.CHROMIUM || undefined;
const ART = ['berry-day.webp', 'berry-portrait.webp', 'berry-night.webp', 'berry-night-portrait.webp', 'stand-A.webp', 'stand-AW.webp'];

async function profile(page, opts) {
  opts = opts || {};
  await page.goto(BASE + 'index.html');
  await page.evaluate((o) => {
    localStorage.clear();
    const S = Arcade.Store;
    const p = S.add('StandTest', 'strawberry');
    p.age = o.age || 7;
    Arcade.Curriculum.ensure(p);
    if (o.charms) {
      p.storySecrets = {};
      ['meadow', 'lagoon', 'hills', 'woods', 'peaks', 'bay', 'caves'].forEach(w => { p.storySecrets[w] = { charm: true }; });
    }
    if (o.soundOff) S.settings.sound = false; S.settings.muteAll = true;
    S.setActive(p.id);
    S.save();
    if (o.starlight) sessionStorage.setItem('pp.starlightTrip', JSON.stringify({ stop: 'stand', playerId: p.id, done: false }));
  }, opts);
}

async function open(page, query) {
  await page.goto(BASE + 'games/stand/index.html?noorient=1' + (query || ''));
  await page.waitForFunction(() => window.__stand && window.__stand.G && window.__stand2, null, { timeout: 15000 });
  await page.waitForFunction(() => window.__stand.G.phase === 'order', null, { timeout: 15000 });
  await page.waitForTimeout(600);
}

async function fillOrder(page) {
  await page.evaluate(() => {
    const G = window.__stand.G, o = G.o;
    for (const id in o.need) { let have = G.tray[id] || 0; while (have < o.need[id]) { window.__stand.tapBin(id); have++; } }
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__stand.autoStir());
}

async function payIfNeeded(page) {
  for (let t = 0; t < 60; t++) {
    const ph = await page.evaluate(() => window.__stand.G.phase);
    if (ph === 'pay') break;
    // still 'order' right after stirring while the serve animation plays: keep waiting for payment
    if (ph === 'thanks' || ph === 'paid' || ph === 'tip') return;
    await page.waitForTimeout(200);
  }
  if ((await page.evaluate(() => window.__stand.G.phase)) !== 'pay') return;
  const m = await page.evaluate(() => window.__stand.G.m);
  if (m.kind === 'take') {
    for (let k = 0; k < m.total; k++) { await page.evaluate(() => window.__stand.addBill(1)); await page.waitForTimeout(80); }
    await page.evaluate(() => window.__stand.payAnswer(window.__stand.G.taken.slice()));
  } else {
    await page.evaluate((ans) => window.__stand.payAnswer(ans), !!m.ans);
  }
}

function watch(page) {
  return page.evaluate(() => {
    window.__seen = {};
    window.__phases = [];
    setInterval(() => {
      const q = s => document.querySelectorAll(s).length;
      const f = document.getElementById('friend');
      const c = {
        walk: !!(f && f.classList.contains('s2-walkin')), idle: !!(f && f.classList.contains('s2-idle')),
        hop: !!(f && f.classList.contains('s2-hop')), wave: !!(f && f.classList.contains('s2-wave')),
        drop: q('.s2-drop'), splash: q('.s2-splash'), swirl: q('.s2-swirl'), cup: q('.s2-cup'),
        slide: q('.s2-slide'), tip: q('.s2-tip'), spark: q('.s2-spark'), fade: q('.s2-fade.go'),
        next: q('.s2-next.on')
      };
      for (const k in c) if (c[k]) window.__seen[k] = true;
      const ph = window.__stand && window.__stand.G && window.__stand.G.phase;
      if (ph && !window.__phases.includes(ph)) window.__phases.push(ph);
    }, 60);
  });
}

// after a serve, pay and wait until the next customer (or the end of the day)
async function finishCustomer(page, i0) {
  await payIfNeeded(page);
  for (let t = 0; t < 80; t++) {
    const ph = await page.evaluate(() => window.__stand.G.phase);
    const i = await page.evaluate(() => window.__stand.G.i);
    if ((ph === 'order' && i !== i0) || ph === 'tip') return;
    await page.waitForTimeout(200);
  }
}
async function serveOne(page) {
  const i0 = await page.evaluate(() => window.__stand.G.i);
  await fillOrder(page);
  await payIfNeeded(page);
  await finishCustomer(page, i0);
  return page.evaluate(() => ({ ph: window.__stand.G.phase, i: window.__stand.G.i }));
}

function overlap(a, b) {
  if (!a || !b || a.width < 1 || b.width < 1 || a.height < 1 || b.height < 1) return false;
  return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
}

async function layout(page) {
  return page.evaluate(() => {
    const vis = el => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const txt = el => el ? (el.textContent || '').trim() : '';
    const next = document.querySelector('.s2-next');
    return {
      stage: document.documentElement.getAttribute('data-stage'),
      shop: vis(document.querySelector('#stand .shopchip')),
      bubble: vis(document.getElementById('bubble')),
      cust: vis(document.querySelector('#stand .cust')),
      friend: vis(document.getElementById('friend')),
      jar: vis(document.getElementById('jarChip')),
      next: next && next.classList.contains('on') ? vis(next) : null,
      nextText: txt(next),
      streak: vis(document.querySelector('.s2-streak.on')),
      bg: getComputedStyle(document.querySelector('.s2-bg')).backgroundImage,
      standLayer: getComputedStyle(document.querySelector('.s2-stand')).backgroundImage,
      standShown: getComputedStyle(document.querySelector('.s2-stand')).display !== 'none',
      vw: innerWidth, vh: innerHeight,
      scrollW: document.documentElement.scrollWidth
    };
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: EXEC });
  const errors = [];
  const hook = page => {
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push('console: ' + m.text()); });
    page.on('response', r => { if (r.status() >= 400 && /games\/stand/.test(r.url())) errors.push('http ' + r.status() + ' ' + r.url()); });
  };
  try {
    // 1. Layers load, preload, art files exist
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); hook(page);
      await profile(page);
      await open(page);
      for (const n of ART) {
        const res = await page.request.get(BASE + 'games/stand/art/' + n);
        assert.equal(res.status(), 200, n + ' must be served');
        assert.ok((await res.body()).length > 20000, n + ' should be real artwork');
      }
      const pre = await page.evaluate(() => [...document.querySelectorAll('link[rel=preload][as=image]')].map(l => l.getAttribute('href')));
      assert.ok(pre.some(h => /berry-day/.test(h)) && pre.some(h => /berry-portrait/.test(h)), 'Berry Meadow art is preloaded: ' + pre);
      const L = await layout(page);
      assert.ok(/berry-day/.test(L.bg), 'landscape day background is Berry Meadow: ' + L.bg);
      assert.ok(/stand-A/.test(L.standLayer) && L.standShown, 'stand layer is drawn separately: ' + L.standLayer);
      const parent = await page.evaluate(() => document.querySelector('.s2-bg').parentElement.className);
      assert.ok(/stage-frame/.test(parent), 'scene layers sit in the stage frame so letterbox areas are covered');
      const night = await page.evaluate(() => document.body.classList.contains('s2-night'));
      assert.equal(night, false, 'day mode by default');
      const emoji = await page.evaluate(() => [...document.querySelectorAll('.s2-next, .s2-streak, .s2-cup, .s2-tip, .s2-spark')].map(e => e.textContent).join(''));
      assert.ok(!/\p{Extended_Pictographic}/u.test(emoji), 'new elements use no emoji');
      await ctx.close();
    }

    // 2. Animations through real play, streak grows on first-try serves and never changes tips
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); hook(page);
      await profile(page);
      await open(page);
      await watch(page);
      const tips = [];
      for (let k = 0; k < 3; k++) {
        const before = await page.evaluate(() => window.__stand.G.res.tips);
        const r = await serveOne(page);
        const after = await page.evaluate(() => ({ tips: window.__stand.G.res.tips, streak: window.__stand2.streak(), served: window.__stand.G.res.served }));
        tips.push(after.tips - before);
        if (k < 2) assert.equal(after.streak, k + 1, 'first-try serves grow the streak');
        if (r.ph === 'tip') break;
      }
      const seen = await page.evaluate(() => window.__seen);
      for (const k of ['walk', 'idle', 'hop', 'drop', 'splash', 'swirl', 'cup', 'wave', 'tip', 'spark', 'fade', 'next']) {
        assert.ok(seen[k], 'animation/element should appear during play: ' + k + ' seen=' + JSON.stringify(seen));
      }
      const money = await page.evaluate(() => window.__stand.G.plan.money);
      if (money) assert.ok(seen.slide, 'bills slide over during payment');
      for (const t of tips) assert.ok(t === 3 || t === 1 || t === 0, 'tip per customer stays the normal amount, got ' + tips);
      assert.ok(tips.filter(t => t === 3).length >= 2, 'first-try tips stay 3 even with a streak: ' + tips);
      await ctx.close();
    }

    // 3. A miss resets the streak and scoring is unchanged
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); hook(page);
      await profile(page);
      await open(page);
      await serveOne(page);
      await serveOne(page);
      assert.equal(await page.evaluate(() => window.__stand2.streak()), 2);
      // wrong serve: add a forbidden item or an extra
      await page.evaluate(() => {
        const G = window.__stand.G, o = G.o;
        const bad = (o.no && o.no[0]) || o.bins.find(b => !o.need[b]);
        if (bad) window.__stand.tapBin(bad); else window.__stand.tapBin(Object.keys(o.need)[0]);
      });
      await page.waitForTimeout(300);
      await page.evaluate(() => window.__stand.autoStir());
      await page.waitForTimeout(1800);
      const st = await page.evaluate(() => ({ phase: window.__stand.G.phase, miss: window.__stand.G.miss }));
      if (st.phase === 'order' && st.miss > 0) {
        await serveOne(page);
        assert.equal(await page.evaluate(() => window.__stand2.streak()), 0, 'a serve after a miss resets the streak');
      }
      await ctx.close();
    }

    // 4. Reduced motion
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage(); hook(page);
      await profile(page);
      await open(page);
      assert.equal(await page.evaluate(() => window.__stand2.reduced), true);
      await watch(page);
      await serveOne(page);
      const seen = await page.evaluate(() => window.__seen);
      for (const k of ['walk', 'idle', 'hop', 'wave', 'drop', 'splash', 'swirl', 'cup', 'tip', 'spark', 'fade', 'slide']) {
        assert.ok(!seen[k], 'reduced motion: no ' + k + ' animation');
      }
      const L = await layout(page);
      assert.ok(/berry-day/.test(L.bg), 'reduced motion still shows the Berry Meadow scene');
      await ctx.close();
    }

    // 5. Sound Off: motion still plays, sound setting stays off
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); hook(page);
      await profile(page, { soundOff: true });
      await open(page);
      await watch(page);
      await serveOne(page);
      const seen = await page.evaluate(() => window.__seen);
      assert.ok(seen.hop || seen.cup || seen.drop, 'Sound Off still shows the motion: ' + JSON.stringify(seen));
      assert.equal(await page.evaluate(() => Arcade.Store.settings.sound), false, 'Sound Off stays off');
      await ctx.close();
    }

    // 6. Starlight Party Rush stop gets the night market
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); hook(page);
      await profile(page, { charms: true, starlight: true });
      await open(page, '&starlight=stand');
      assert.ok(/stand\/index\.html/.test(page.url()), 'Starlight stop stays in Lemonade Stand: ' + page.url());
      await page.waitForFunction(() => document.body.classList.contains('s2-night'), null, { timeout: 8000 });
      const L = await layout(page);
      assert.ok(/berry-night\.webp/.test(L.bg), 'Starlight uses the night market: ' + L.bg);
      assert.ok(await page.evaluate(() => !!window.__starlightRound), 'Starlight round is active');
      await ctx.close();

      const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const pp = await pctx.newPage(); hook(pp);
      await profile(pp, { charms: true, starlight: true });
      await open(pp, '&starlight=stand');
      await pp.waitForFunction(() => document.body.classList.contains('s2-night'), null, { timeout: 8000 });
      const PL = await layout(pp);
      assert.equal(PL.stage, 'portrait');
      assert.ok(/berry-night-portrait/.test(PL.bg), 'Starlight portrait uses the tall night market: ' + PL.bg);
      await pctx.close();
    }

    // 7. Layout overlap checks
    const sizes = [
      [390, 844, true], [768, 1024, true], [820, 1180, true],
      [844, 390, false], [1280, 800, false], [1024, 768, false]
    ];
    for (const [w, h] of sizes) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1280, isMobile: w < 1280 });
      const page = await ctx.newPage(); hook(page);
      await profile(page);
      await open(page);
      await page.waitForTimeout(500);
      const L = await layout(page);
      const tag = w + 'x' + h;
      const portrait = h > w;
      assert.equal(L.stage, portrait ? 'portrait' : 'landscape', tag + ' stage');
      if (portrait) {
        assert.ok(/berry-portrait/.test(L.bg), tag + ' portrait background');
        if (w / h < 1080 / 1920) {
          const bp = await page.evaluate(() => getComputedStyle(document.querySelector('.s2-bg')).backgroundPosition);
          assert.ok(/^0%( |$)/.test(bp), tag + ' tall phone portrait anchors the meadow left so the lemon tree and fence stay visible: ' + bp);
        }
        assert.ok(L.shop && L.bubble, tag + ' shop chip and order card visible');
        assert.ok(!overlap(L.shop, L.bubble), tag + ' Tip shop overlaps the order card ' + JSON.stringify({ shop: L.shop, bubble: L.bubble }));
        if (L.friend) assert.ok(!overlap(L.shop, L.friend), tag + ' Tip shop overlaps the customer');
      } else {
        assert.ok(/berry-day/.test(L.bg), tag + ' day background');
      }
      if (L.next) {
        assert.ok(L.next.left >= -1 && L.next.right <= w + 1 && L.next.top >= -1, tag + ' next-customer line is cut off ' + JSON.stringify(L.next));
        assert.ok(!overlap(L.next, L.bubble), tag + ' next line overlaps the order card');
        assert.ok(!overlap(L.next, L.jar), tag + ' next line overlaps the tip jar chip');
        assert.ok(!overlap(L.next, L.shop), tag + ' next line overlaps the Tip shop');
        const clip = await page.evaluate(() => { const n = document.querySelector('.s2-next'); const sp = n.querySelector('span');
          return { sw: n.scrollWidth, cw: n.clientWidth, ssw: sp.scrollWidth, scw: sp.clientWidth, text: sp.textContent }; });
        assert.ok(clip.sw <= clip.cw + 1 && clip.ssw <= clip.scw + 1, tag + ' next-customer label text is clipped ' + JSON.stringify(clip));
      }
      // scene covers the full viewport (no bare letterbox)
      const cover = await page.evaluate(() => {
        const r = document.querySelector('.s2-bg').getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom };
      });
      assert.ok(cover.l <= 0 && cover.t <= 0 && cover.r >= w && cover.b >= h, tag + ' background covers the viewport ' + JSON.stringify(cover));
      const payment = await page.evaluate(() => {
        const {G, payRender} = window.__stand;
        G.phase = 'pay';
        G.m = {kind:'take', prices:[9], total:9, say:[9]};
        G.taken = [1,1,1,1,1];
        payRender();
        const box = sel => document.querySelector(sel).getBoundingClientRect().toJSON();
        return {badge:box('.stack .run'), total:box('#payTally'), pile:box('.cashbox .pile')};
      });
      assert.ok(payment.badge.width && payment.total.width && !overlap(payment.badge, payment.total),
        tag + ' bill count and equation must both be visible');
      assert.ok(payment.badge.bottom <= payment.pile.bottom + 1 && payment.badge.top >= payment.pile.top - 1,
        tag + ' count must fit the pile');
      await ctx.close();
    }

    // 8. Turn your device prompt is unchanged on a phone held upright without noorient
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage(); hook(page);
      await profile(page);
      await page.goto(BASE + 'games/stand/index.html');
      await page.waitForTimeout(2000);
      // the shared turn screen is attached to <html> (not <body>) and its words are in the image alt text
      const turn = await page.evaluate(() => {
        const o = document.getElementById('orientTurn');
        if (!o || !Arcade.Orient.blocked()) return false;
        const r = o.getBoundingClientRect();
        return o.classList.contains('on') && getComputedStyle(o).display !== 'none' && r.width > 0 && r.height > 0;
      });
      assert.ok(turn, 'phone portrait still shows the Turn your device prompt');
      await ctx.close();
    }

    assert.deepEqual(errors, [], 'no page errors: ' + errors.join(' | '));
    console.log('stand-2: all checks passed');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
