/* Locked presentation refresh: asset integrity, loading, and tap-target sizes. */
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const http = require('http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const games = {
  tiny: { selector: '.ttile', age: 4 },
  flashcards: { selector: '.fc-ans', age: 6 },
  football: { selector: '.fb-ans', age: 6 }
};
const devices = {
  phone: [390, 844], ipad: [820, 1180], landscape: [844, 390], desktop: [1280, 800]
};

/* Answer-button dimensions on develop at 45f1bf9, before this refresh. */
const previous = {
  tiny: {
    phone: [[172,172],[172,172],[179,179]],
    ipad: [[300,300],[300,300],[312.3,312.3]],
    landscape: [[268,236],[268,236],[268,236]],
    desktop: [[280,280],[280,280],[280,280]]
  },
  flashcards: {
    phone: [165.8,81.9], ipad: [278.6,137.7], landscape: [126.1,123.7], desktop: [258.8,253.8]
  },
  football: {
    phone: [171,58], ipad: [377,64], landscape: [239.6,49], desktop: [375.4,88]
  }
};
/* The owner-approved 1280x800 Picnic Pass mockup places its answers inside a
   thicker wooden tray. Its specified dimensions take precedence on desktop. */
const approvedFootballDesktop = [361.3,66];

const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const assets = [];
for (const game of Object.keys(games)) {
  const dir = path.join(__dirname, 'fixtures', 'games-refresh', game);
  const doc = fs.readFileSync(path.join(dir, 'LOCKED.md'), 'utf8');
  let count = 0;
  for (const line of doc.split(/\r?\n/)) {
    const m = line.match(/^\| \x60(layers\/([^\x60]+))\x60 \| [^|]+ \| \x60([a-f0-9]{64})\x60/);
    if (!m) continue;
    const file = 'art/' + game + '/' + m[2];
    const full = path.join(root, file);
    assert(fs.existsSync(full), file + ' must exist');
    assert.equal(hash(fs.readFileSync(full)), m[3], file + ' must match LOCKED.md');
    assets.push({ game, file, sha: m[3] });
    count++;
  }
  assert.equal(count, game === 'football' ? 6 : 2, game + ' locked layer count');
  const installed = fs.readdirSync(path.join(root, 'art', game));
  assert(!installed.some(name => /_option_[A-Z]\.png$/i.test(name)), game + ': flattened mockup must not be installed');
}

function startServer() {
  const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png',
    '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.json':'application/json',
    '.mp3':'audio/mpeg', '.wav':'audio/wav', '.woff2':'font/woff2' };
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
      if (file.endsWith(path.sep)) file = path.join(file, 'index.html');
      if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); res.end(); }
        else { res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data); }
      });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  let server, browser;
  try {
    let base = process.env.TEST_URL;
    if (!base) {
      server = await startServer();
      base = 'http://127.0.0.1:' + server.address().port + '/';
    }
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });

    for (const asset of assets) {
      const res = await fetch(new URL(asset.file, base));
      assert(res.ok, asset.file + ' must be served');
      assert.equal(hash(Buffer.from(await res.arrayBuffer())), asset.sha, asset.file + ' served bytes');
    }

    for (const [game, config] of Object.entries(games)) {
      for (const [device, [width, height]] of Object.entries(devices)) {
        const label = game + ' ' + device;
        const touch = device !== 'desktop';
        const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, serviceWorkers: 'block' });
        try {
          const page = await context.newPage();
          const errors = [], requested = new Set();
          page.on('pageerror', e => errors.push(e.message));
          page.on('response', r => {
            const u = new URL(r.url());
            if (u.pathname.includes('/art/' + game + '/') || u.pathname.includes('/assets/picnic/friends/')) {
              requested.add(u.pathname.replace(/^\//, ''));
              if (r.status() >= 400) errors.push(r.status() + ' ' + u.pathname);
            }
          });
          await page.goto(base);
          await page.evaluate(age => {
            localStorage.clear();
            const S = Arcade.Store, p = S.add('Sunny', 'strawberry');
            p.age = age; S.setActive(p.id); S.save();
          }, config.age);
          await page.goto(new URL('games/' + game + '/index.html', base).href);
          await page.waitForSelector(config.selector);
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(700);

          const info = await page.evaluate(selector => {
            const rect = e => {
              const r = e.getBoundingClientRect();
              return { x:r.x, y:r.y, w:r.width, h:r.height, right:r.right, bottom:r.bottom };
            };
            const answers = [...document.querySelectorAll(selector)].map(rect);
            const eq = document.querySelector('#fcEq');
            const friend = document.querySelector('#fcHeaderFriend');
            return {
              answers,
              eq: eq ? { cls:eq.className, font:parseFloat(getComputedStyle(eq).fontSize) } : null,
              friend: friend ? { ...rect(friend), src:friend.getAttribute('src'), loaded:friend.complete && friend.naturalWidth > 0,
                pointer:getComputedStyle(friend).pointerEvents } : null,
              fieldText: document.querySelector('#fbSvg')?.textContent || '',
              broken: [...document.images].filter(i => i.getAttribute('src') && i.complete && !i.naturalWidth).map(i => i.src)
            };
          }, config.selector);

          const expectedCount = game === 'tiny' ? 3 : 4;
          assert.equal(info.answers.length, expectedCount, label + ' answer count');
          info.answers.forEach((a, i) => {
            const baseline = game === 'tiny' ? previous.tiny[device][i] :
              game === 'football' && device === 'desktop' ? approvedFootballDesktop : previous[game][device];
            assert(a.w + 0.6 >= baseline[0] && a.h + 0.6 >= baseline[1],
              label + ' answer ' + i + ' is ' + a.w.toFixed(1) + 'x' + a.h.toFixed(1) + ', expected at least ' + baseline.join('x'));
            assert(a.x >= -0.5 && a.y >= -0.5 && a.right <= width + 0.5 && a.bottom <= height + 0.5,
              label + ' answer ' + i + ' must be inside the viewport');
            for (let j = i + 1; j < info.answers.length; j++) {
              const b = info.answers[j];
              const overlap = Math.min(a.right,b.right)-Math.max(a.x,b.x) > 0.5 &&
                              Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y) > 0.5;
              assert(!overlap, label + ' answer buttons must not overlap');
            }
          });

          const displayed = assets.filter(a => a.game === game && !a.file.endsWith('football_A_stadium_background.jpg'));
          for (const a of displayed) assert(requested.has(a.file), label + ' must load ' + a.file);
          assert([...requested].some(p => p.startsWith('assets/picnic/friends/')), label + ' must use existing friend sprites');
          assert.deepEqual(info.broken, [], label + ' broken images');

          if (game === 'flashcards') {
            const portrait = device === 'phone' || device === 'ipad';
            const sizes = portrait ? { normal:92, long:78, xlong:66 } : { normal:130, long:112, xlong:96 };
            const classes = info.eq.cls.split(/\s+/);
            const kind = classes.includes('xlong') ? 'xlong' : classes.includes('long') ? 'long' : 'normal';
            assert.equal(info.eq.font, sizes[kind], label + ' equation size');
            assert(info.friend.loaded, label + ' decorative friend loaded');
            assert(info.friend.src.startsWith('assets/picnic/friends/pancake/thinking_') ||
                   info.friend.src.includes('/assets/picnic/friends/pancake/thinking_'), label + ' pancake thinking');
            assert.equal(info.friend.pointer, 'none');
            assert(info.friend.x >= 0 && info.friend.right <= width && info.friend.y >= 0, label + ' friend inside viewport');
          }
          if (game === 'football') {
            assert(info.fieldText.includes('PICNIC'), label + ' end-zone lettering');
            assert(await page.locator('#fbSvg line').count() >= 10, label + ' yard lines remain');
          }

          const choice = await page.evaluate(game => {
            if (game === 'tiny') return { correct:__tiny.st.q.ans, selector:'.ttile', attr:'data-k', count:__tiny.st.q.tiles.length };
            if (game === 'flashcards') return { correct:__fc.S.card.ch.answerIdx, selector:'.fc-ans', attr:'data-i', count:__fc.S.card.ch.list.length };
            return { correct:__football.G.q.answer, selector:'.fb-ans', attr:'data-idx', count:__football.G.q.choices.length };
          }, game);
          const activate = async i => {
            const l = page.locator(choice.selector + '[' + choice.attr + '="' + i + '"]');
            if (touch) await l.tap(); else await l.click();
          };
          await activate((choice.correct + 1) % choice.count);
          const feedback = async selector => page.locator(selector).first().evaluate(e => {
            const b = getComputedStyle(e, '::after');
            const a = getComputedStyle(e, '::before');
            return { after:b.content, before:a.backgroundColor, beforeDisplay:a.display, beforeBorder:a.borderStyle };
          });

          if (game === 'tiny') {
            assert.equal(await page.locator('.ttile.giggle').count(), 1);
            await page.waitForTimeout(750);
            await activate(choice.correct);
            assert.equal(await page.locator('.ttile.yay').count(), 1);
            assert.equal((await feedback('.ttile.yay')).after, '"✓"');
          } else {
            const wrong = game === 'flashcards' ? '.fc-ans.miss' : '.fb-ans.wrong';
            const wrongStyle = await feedback(wrong);
            assert.equal(wrongStyle.beforeDisplay, 'block', label + ' wrong feedback visible');
            assert.equal(wrongStyle.after, '"×"');
            await page.reload();
            await page.waitForSelector(config.selector);
            await page.waitForTimeout(300);
            const correct = await page.evaluate(game => game === 'flashcards' ? __fc.S.card.ch.answerIdx : __football.G.q.answer, game);
            // A resumed Flash Cards round can present the same or a different card.
            const correctSelector = page.locator(config.selector + '[' + choice.attr + '="' + correct + '"]');
            if (touch) await correctSelector.tap(); else await correctSelector.click();
            const right = game === 'flashcards' ? '.fc-ans.right' : '.fb-ans.right';
            const rightStyle = await feedback(right);
            assert.equal(rightStyle.beforeDisplay, 'block', label + ' correct feedback visible');
            assert.equal(rightStyle.after, '"✓"');
            assert.notEqual(rightStyle.before, wrongStyle.before, label + ' feedback colors differ');
          }
          assert.deepEqual(errors, [], label + ' page errors');
          console.log(label + ': passed');
        } finally {
          await context.close();
        }
      }
    }
    console.log('Games refresh: ' + assets.length + ' locked assets and 12 game/viewport combinations passed');
  } finally {
    if (browser) await browser.close();
    if (server) await new Promise(resolve => server.close(resolve));
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
