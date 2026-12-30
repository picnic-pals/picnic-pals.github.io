const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const url = process.env.TEST_URL || 'http://127.0.0.1:8000/';
const media = process.env.FRIENDS_MEDIA;
const friends = ['strawberry', 'mochi', 'banana', 'cupcake', 'pretzel', 'pancake', 'watermelon', 'cookie'];
const extra = ['surprised', 'brave', 'nervous', 'waving', 'proud'];
const poses = ['front', 'happy', 'sad', 'oops', 'sleepy', 'munching', 'thinking', 'cheering', 'batting', 'kicking', ...extra];

function webpSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', file);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP', file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') {
    const n = b.readUInt32LE(21);
    return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)];
  }
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  throw new Error('Unknown WebP: ' + file);
}

(async () => {
  let files = 0;
  for (const f of friends) for (const p of poses) for (const size of [256, 512]) {
    const file = path.join(root, 'assets/picnic/friends', f, p + '_' + size + '.webp');
    assert.ok(fs.existsSync(file), 'Missing ' + file);
    assert.deepEqual(webpSize(file), [size, size], file);
    files++;
  }
  assert.equal(files, 240);

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const errors = [];
  try {
    const views = media
      ? [['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }], ['ipad', { width: 820, height: 1180 }]]
      : [['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]];

    for (const [view, viewport] of views) {
      const context = await browser.newContext({ viewport, hasTouch: view !== 'desktop', isMobile: view === 'phone' });
      const p = await context.newPage();
      p.setDefaultTimeout(12000);
      p.on('pageerror', e => errors.push(view + ': ' + e.message));
      p.on('response', r => {
        if (r.status() >= 400 && r.url().includes('/assets/picnic/')) errors.push(r.status() + ' ' + r.url());
      });

      async function shot(name, delay = 500) {
        if (!media) return;
        await p.waitForTimeout(delay);
        await p.screenshot({ path: path.join(media, view + '-' + name + '.png') });
      }
      async function imgPose(selector, pose, friend = 'strawberry') {
        try {
          await p.waitForFunction(({ selector, pose, friend }) => {
            const el = document.querySelector(selector);
            if (!el) return false;
            const src = el.getAttribute('src') || el.getAttribute('href') || '';
            return src.includes('/' + friend + '/' + pose + '_');
          }, { selector, pose, friend });
        } catch (e) {
          const found = await p.locator(selector).first().evaluate(el => el.outerHTML).catch(() => 'missing');
          throw new Error(view + ': expected ' + selector + ' to show ' + friend + '/' + pose + '; found ' + found + '\n' + e.message);
        }
        const actual = await p.locator(selector).first().evaluate(async el => {
          const src = el.getAttribute('src') || el.getAttribute('href');
          const im = new Image(); im.src = new URL(src, location.href).href;
          await im.decode();
          const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
          return { width: im.naturalWidth, area: r.width * r.height, visible: cs.display !== 'none' && cs.visibility !== 'hidden' };
        });
        assert.ok(actual.width > 0 && actual.area > 0 && actual.visible, view + ': ' + selector + ' visible ' + JSON.stringify(actual));
      }
      async function svgPose(selector, pose, friend = 'strawberry') {
        const expected = '/' + friend + '/' + pose + '_';
        try {
          await p.waitForFunction(({ selector, expected }) => {
            const sv = document.querySelector(selector);
            if (!sv) return false;
            const shown = [...sv.querySelectorAll('.pz')].filter(g => getComputedStyle(g).display !== 'none');
            return shown.length === 1 && (shown[0].querySelector('image')?.getAttribute('href') || '').includes(expected);
          }, { selector, expected }, { timeout: 5000 });
        } catch (e) {
          const found = await p.locator(selector).first().evaluate(sv => sv.getAttribute('class') + ' ' +
            [...sv.querySelectorAll('.pz')].filter(g => getComputedStyle(g).display !== 'none').map(g => g.querySelector('image')?.getAttribute('href')).join(',')).catch(() => 'missing');
          throw new Error(view + ': expected ' + selector + ' to show ' + expected + '; found ' + found);
        }
        const state = await p.locator(selector).first().evaluate(async sv => {
          const shown = [...sv.querySelectorAll('.pz')].filter(g => getComputedStyle(g).display !== 'none');
          const src = shown[0].querySelector('image').getAttribute('href');
          const im = new Image(); im.src = new URL(src, location.href).href; await im.decode();
          const r = sv.getBoundingClientRect();
          return { width: im.naturalWidth, area: r.width * r.height };
        });
        assert.ok(state.width > 0 && state.area > 0, selector + ' loaded and has a size');
      }
      async function profile(friend, age = 7, extraFields = {}) {
        await p.evaluate(({ friend, age, extraFields }) => {
          const A = Arcade, me = A.Store.active();
          me.blob = friend; me.age = age;
          Object.assign(me, extraFields);
          A.Store.settings.voice = false;
          A.Store.settings.muteAll = true;
          A.Store.save();
        }, { friend, age, extraFields });
      }

      await p.addInitScript(() => { window.__noNav = true; });
      await p.goto(url);
      if (await p.locator('#bootPlay').isVisible()) await p.locator('#bootPlay').click();
      await p.fill('#nkName', 'Trial');
      await p.locator('#nkAge button[aria-label="Age 6"]').click();
      await p.locator('#nkGo').click();
      await p.waitForSelector('#modeAv svg');
      await profile('strawberry', 7);

      if (view === 'desktop') {
        const result = await p.evaluate(async ({ friends, poses, extra }) => {
          const A = Arcade, B = A.Blobs, host = document.createElement('div');
          host.style.cssText = 'position:fixed;left:0;top:0;width:120px;height:120px;opacity:0;pointer-events:none';
          document.body.appendChild(host);
          const saved = JSON.stringify(A.Store.active());
          let count = 0;
          const visible = () => [...host.querySelectorAll('.pz')].filter(g => getComputedStyle(g).display !== 'none');
          for (const friend of friends) {
            if (JSON.stringify(B.posesFor(friend).slice().sort()) !== JSON.stringify(poses.slice().sort())) throw new Error('Pose list for ' + friend);
            for (const pose of extra) for (const px of [256, 512]) {
              host.innerHTML = B.svg({ blob: friend, expr: pose, hi: px === 512 });
              const shown = visible();
              const src = shown[0]?.querySelector('image')?.getAttribute('href') || '';
              const expected = '/assets/picnic/friends/' + friend + '/' + pose + '_' + px + '.webp';
              if (shown.length !== 1 || !src.endsWith(expected)) throw new Error('Wrong render: ' + expected + ' ' + src);
              const im = new Image(); im.src = new URL(B.art(friend, pose, px), location.href).href;
              await im.decode();
              if (im.naturalWidth !== px || im.naturalHeight !== px) throw new Error('Bad size: ' + expected);

              host.innerHTML = B.svg({ blob: friend, expr: 'front', hi: px === 512, outfit: 'cap', held: 'bow' });
              const moment = { surprised: 'bonus', brave: 'challenge', nervous: 'timed', waving: 'greet', proud: 'win' }[pose];
              B.express(host.querySelector('svg'), moment);
              const dynamic = visible();
              const dsrc = dynamic[0]?.querySelector('image')?.getAttribute('href') || '';
              if (dynamic.length !== 1 || !dsrc.endsWith(expected)) throw new Error('Wrong dynamic render: ' + expected + ' ' + dsrc);
              if (!dynamic[0].querySelector('.held') || !dynamic[0].querySelector('.acc')) throw new Error('Accessory disappeared: ' + expected);
              count++;
            }
          }
          for (const c of B.CAST.filter(c => !friends.includes(c.id))) {
            for (const pose of extra) {
              host.innerHTML = B.svg({ blob: c.id, expr: pose });
              const shown = visible();
              if (shown.length !== 1) throw new Error('Missing fallback: ' + c.id + '/' + pose);
              for (const src of [shown[0].querySelector('image').getAttribute('href'), B.art(c.id, pose, 512)]) {
                if (extra.some(e => src.includes('/' + e + '_'))) throw new Error('Unavailable pose: ' + src);
                const im = new Image(); im.src = new URL(src, location.href).href; await im.decode();
              }
            }
            if (B.posesFor(c.id).some(p => extra.includes(p))) throw new Error('Unexpected pose list: ' + c.id);
          }
          host.remove();
          if (JSON.stringify(A.Store.active()) !== saved) throw new Error('Rendering changed the saved profile');
          return count;
        }, { friends, poses, extra });
        assert.equal(result, 80);
      }

      await p.goto(url + 'index.html#mode');
      await svgPose('#modeAv svg.blob', 'waving');
      await shot('waving-home', 700);
      await p.locator('#modeFree').click();
      await svgPose('#meAv svg.blob', 'waving');

      // Shared lesson buddy.
      await p.locator('#tenTile').click();
      await svgPose('#makeTen .ppBuddyArt svg', 'waving');
      const lesson = type => p.evaluate(type => {
        document.querySelector('#makeTen').dispatchEvent(new CustomEvent('picnic:lesson', { bubbles: true, detail: { type } }));
      }, type);
      await lesson('miss');
      await svgPose('#makeTen .ppBuddyArt svg', 'thinking');
      for (let i = 0; i < 3; i++) await lesson('correct');
      await svgPose('#makeTen .ppBuddyArt svg', 'surprised');
      await lesson('correct');
      await svgPose('#makeTen .ppBuddyArt svg', 'cheering');
      await lesson('correct');
      await svgPose('.ppPackedFriend svg', 'proud');

      // Bubble Pop chooses its host at random; reload the test page until it is Strawberry.
      async function openBubble() {
        for (let attempt = 0; attempt < 60; attempt++) {
          await p.goto(url + 'games/bubble/index.html?noorient=1');
          await p.waitForFunction(() => window.__bubble?.G.phase === 'play');
          const src = await p.locator('#friend img').getAttribute('src');
          if (src.includes('/strawberry/')) return;
        }
        throw new Error('Could not load Bubble Pop with strawberry');
      }
      await openBubble();
      await imgPose('#friend img', 'waving');
      await shot('waving-bubble', 450);
      await imgPose('#friend img', 'front');
      await p.evaluate(() => {
        const b = __bubble, c = b.G.t.good[0];
        b.pop(b.spawn(c, { golden: true }));
      });
      await imgPose('#friend img', 'surprised');
      await shot('surprised-bubble', 450);
      await p.evaluate(() => __bubble.popBad());
      await imgPose('#friend img', 'happy');
      await p.evaluate(() => { __bubble.offerStorm(); });
      await imgPose('.rushask .storm-pal', 'nervous');
      await shot('nervous-bubble', 700);
      await openBubble();
      await p.evaluate(() => { __bubble.endRound(); });
      await imgPose('.bubbledone img.hero', 'proud');
      await p.waitForTimeout(1200);
      const fits = await p.locator('.bubbledone img.hero').evaluate(el => {
        const a = el.getBoundingClientRect(), b = el.closest('.art').getBoundingClientRect();
        return a.width <= b.width + 2 && a.height <= b.height + 2;
      });
      assert.ok(fits, view + ': proud friend fits in the summary card');
      await shot('proud-bubble', 900);

      // Picnic Packer.
      await p.goto(url + 'games/packer/index.html?noorient=1');
      await p.waitForFunction(() => window.__packer?.G.phase === 'order');
      await p.evaluate(() => __packer.setOrder({ friend: 'strawberry' }));
      await imgPose('.pk-avatar > img', 'waving');
      await imgPose('.pk-avatar > img', 'front');
      await p.evaluate(() => {
        if (!__packer.G.timerOn) document.querySelector('#pkTimer').click();
        __packer.setOrder({ friend: 'strawberry' });
      });
      await imgPose('.pk-avatar > img', 'nervous');
      await p.evaluate(() => {
        document.querySelector('#pkTimer').click();
        __packer.G.i = __packer.G.nFriend;
        __packer.setOrder({ friend: 'strawberry' });
      });
      await imgPose('.pk-avatar > img', 'brave');
      await shot('brave-packer', 500);
      await p.evaluate(() => __packer.renderWin());
      await imgPose('.pk-winart', 'proud');

      // Younger children do not see the nervous reaction.
      await profile('strawberry', 4);
      await p.goto(url + 'games/packer/index.html?noorient=1');
      await p.waitForFunction(() => window.__packer?.G.phase === 'order');
      await p.evaluate(() => {
        if (!__packer.G.timerOn) document.querySelector('#pkTimer').click();
        __packer.setOrder({ friend: 'strawberry' });
      });
      await imgPose('.pk-avatar > img', 'waving');
      assert.equal(await p.evaluate(() => __packer.G.timerOn), true);
      await p.goto(url + 'games/bubble/index.html?noorient=1');
      await p.waitForFunction(() => window.__bubble?.G.phase === 'play');
      await p.evaluate(() => { __bubble.offerStorm(); });
      await p.waitForSelector('.rushask');
      assert.equal(await p.locator('img[src*="/nervous_"]').count(), 0);
      await profile('strawberry', 7);

      // Bake Shop Clock customer.
      await p.goto(url + 'games/bakeshop/index.html?noorient=1');
      await p.waitForSelector('.bs-tk-friend');
      const bakery = await p.evaluate(() => __bakeshop.G.order.friend);
      await imgPose('.bs-tk-friend', friends.includes(bakery) ? 'waving' : 'front', bakery);

      // Lemonade Stand arrival.
      await p.goto(url + 'games/stand/index.html?noorient=1');
      await p.waitForSelector('#friend img');
      const customer = await p.evaluate(() => __stand.G.c.friend);
      await imgPose('#friend img', friends.includes(customer) ? 'waving' : 'front', customer);

      // Picnic Spot, first visit and returning visit.
      await p.goto(url + 'games/room/index.html?noorient=1');
      await svgPose('.dpal svg.blob', 'waving');
      await shot('waving-picnic-intro', 700);
      await p.locator('#rdemo [data-go]').click();
      await p.goto(url + 'games/room/index.html?noorient=1');
      await svgPose('.friend[data-b="strawberry"] svg.blob', 'waving');
      await shot('picnic-spot', 100);

      // Story boss faceoff.
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.goto(url + 'index.html#mode');
      await p.locator('#modeStory').click();
      await p.locator('#sbkSkip').click();
      await p.waitForSelector('.s2-place');
      await p.evaluate(() => {
        const A = Arcade;
        A.StoryMap2.close();
        A.StoryMap2.encounter(A.Store.active(), A.Story2.LEVELS[1].at(-1));
      });
      await imgPose('.s2-faceoff-hero', 'brave');
      await shot('brave-boss', 2200);
      await p.emulateMedia({ reducedMotion: 'no-preference' });

      // Snack Slugger home run.
      await p.goto(url + 'games/baseball/index.html?mode=solo&noorient=1');
      await p.waitForFunction(() => window.__bb?.ready());
      await shot('baseball', 500);
      const hr = await p.evaluate(() => {
        const B = __bb;
        B.G.forceBonus = false;
        B.G.forceWalk = false;
        B.G.forceCatch = false;
        let seed = null;
        for (let i = 0; i < 1000 && seed === null; i++) {
          const v = i / 1000;
          const z = B.rollHit({ sec: 0, quick: 2, diff: 0, little: false, stretch: false, noFly: true }, () => v);
          if (z && z.k === 'hr') seed = v;
        }
        return { seed, hits: Object.keys(B.HITS || {}) };
      });
      if (hr.seed !== null) {
        await p.evaluate(seed => {
          const B = __bb;
          B.G.rnd = () => seed;
          B.G.qShown = 0;
          B.answer(B.right());
        }, hr.seed);
        await svgPose('#batterG svg.blob', 'surprised');
        await shot('surprised-baseball', 100);
        await svgPose('#batterG svg.blob', 'cheering');
      } else {
        throw new Error('Could not find a home-run value: ' + JSON.stringify(hr));
      }

      await context.close();
      console.log(view + ': friend hooks passed');
    }
    assert.deepEqual(errors, []);
    console.log('240 friend images, new expressions, fallbacks and game hooks passed');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
