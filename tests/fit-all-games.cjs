// fit-audit: questions, answers and controls fit on screen, do not overlap, text does not spill,
// and phones held the wrong way for a sideways game see the "turn your device" screen.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const PHONE = [[390, 844], [360, 740], [844, 390], [740, 360]];
const BIG = [[820, 1180], [1180, 820], [1440, 900]];
const problems = [];

function visible(el) {
  if (!el) return false;
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
  const r = el.getBoundingClientRect();
  return r.width > 1 && r.height > 1;
}

// Runs in the page. Returns a list of problems for the given selectors.
function audit(spec) {
  const out = [];
  const W = window.innerWidth, H = window.innerHeight;
  const vis = (el) => {
    if (!el) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    for (let p = el.parentElement; p; p = p.parentElement) {
      const pc = getComputedStyle(p);
      if (pc.display === 'none' || pc.visibility === 'hidden') return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const rect = (el) => el.getBoundingClientRect();
  const name = (el) => (el.id ? '#' + el.id : el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : el.tagName) +
    ' "' + (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '"';
  const groups = {};
  for (const [key, sel] of Object.entries(spec)) {
    groups[key] = Array.from(document.querySelectorAll(sel)).filter(vis);
  }
  const inside = [].concat(groups.question || [], groups.choices || [], groups.controls || []);
  for (const el of inside) {
    const r = rect(el);
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)
      out.push('outside viewport: ' + name(el) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(','));
  }
  const overlap = (a, b) => {
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return x > 2 && y > 2;
  };
  const pairs = [['question', 'choices'], ['question', 'controls'], ['choices', 'controls']];
  for (const [g1, g2] of pairs) {
    for (const a of groups[g1] || []) for (const b of groups[g2] || []) {
      if (a.contains(b) || b.contains(a)) continue;
      if (overlap(rect(a), rect(b))) out.push(g1 + ' overlaps ' + g2 + ': ' + name(a) + ' / ' + name(b));
    }
  }
  const ch = groups.choices || [];
  for (let i = 0; i < ch.length; i++) for (let j = i + 1; j < ch.length; j++)
    if (overlap(rect(ch[i]), rect(ch[j]))) out.push('choices overlap: ' + name(ch[i]) + ' / ' + name(ch[j]));
  // text overflow: an element whose text is wider or taller than its box, unless it is meant to scroll or clip with ellipsis
  for (const el of [].concat(groups.question || [], groups.choices || [])) {
    const nodes = [el].concat(Array.from(el.querySelectorAll('*')));
    for (const n of nodes) {
      if (!vis(n)) continue;
      if (!Array.from(n.childNodes).some(c => c.nodeType === 3 && c.nodeValue.trim())) continue;
      const cs = getComputedStyle(n);
      if (cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis') continue;
      if (n.scrollWidth > n.clientWidth + 2 && n.clientWidth > 0)
        out.push('text overflows: ' + name(n) + ' ' + n.scrollWidth + '>' + n.clientWidth);
    }
  }
  return out;
}

async function setup(page, age, skill) {
  await page.evaluate(({ age, skill }) => {
    const S = Arcade.Store, pl = S.add('Trial', 'mochi');
    pl.age = age; S.settings.muteAll = true; S.setActive(pl.id); S.save();
    if (skill && Arcade.Curriculum && Arcade.Curriculum.place) { Arcade.Curriculum.place(pl, skill); pl.math.pin = true; S.save(); }
  }, { age, skill });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/google-chrome' });
  const url = process.env.TEST_URL || 'http://127.0.0.1:8000/';
  try {
    // ---- Snack Slugger ----
    for (const [w, h] of PHONE.concat(BIG)) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 7, 'pv_hto');
      await p.goto(url + 'games/baseball/index.html');
      await p.waitForTimeout(1200);
      const phonePortrait = w < h && w < 600;
      const turn = await p.evaluate(() => { const t = document.querySelector('#orientTurn'); return !!(t && t.classList.contains('on')); });
      const tag = 'slugger ' + w + 'x' + h;
      if (phonePortrait) {
        if (!turn) problems.push(tag + ': rotate screen missing on upright phone');
      } else {
        if (turn) problems.push(tag + ': rotate screen shown when the game should play');
        try { await p.locator('#menu .mtile.onep').click({ timeout: 4000 }); } catch (e) { problems.push(tag + ': could not start 1 player'); }
        await p.waitForFunction(() => window.__bb?.ready());
        // Only some pitches use blocks. Render two distinct real questions without
        // playing through a random inning or waiting on batting animations.
        for (const seed of [13, 97]) {
          await p.evaluate(seed => {
            const random = Math.random;
            try {
              Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
              for (let n = 0; n < 40; n++) {
                const q = Arcade.Curriculum.byId.pv_hto.ask(0, 3);
                if (q.variant === 'blocks3') return __bb.renderQuestion(q);
              }
              throw Error('Missing pv_hto blocks3 variant');
            } finally { Math.random = random; }
          }, seed);
          await p.locator('#qPic.on .pv-pic .bb-pvlab').first().waitFor({timeout:3000});
          await p.evaluate(() => document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
          const found = await p.evaluate(audit, {
            question: '#sign',
            choices: '#cards .bcard',
            controls: '#speakBtn, #homeBtn, #musicBtn',
          });
          const extra = await p.evaluate(() => {
            const out = [];
            const pic = document.getElementById('qPic'), sign = document.getElementById('sign');
            const land = document.documentElement.dataset.stage === 'landscape';
            if (land && pic && sign && getComputedStyle(pic).position === 'absolute') {
              const a = pic.getBoundingClientRect(), b = sign.getBoundingClientRect();
              if (a.top < b.bottom - 1) out.push('block picture covers the question bar');
            }
            const sp = document.getElementById('speakBtn');
            if (sp) { const r = sp.getBoundingClientRect(); if (r.width < 42 || r.width > 50) out.push('speaker is ' + Math.round(r.width) + ' px'); }
            for (const lab of document.querySelectorAll('#qPic .bb-pvlab')) {
              const r = lab.getBoundingClientRect();
              if (r.height < 12) out.push('block label only ' + Math.round(r.height) + ' px tall');
            }
            const q = document.getElementById('qTxt');
            if (q) {
              const walker = document.createTreeWalker(q, NodeFilter.SHOW_TEXT);
              let n;
              while ((n = walker.nextNode())) {
                const t = n.nodeValue;
                for (let k = 0; k < t.length; k++) {
                  if (!/[,.;:]/.test(t[k])) continue;
                  const rg = document.createRange(); rg.setStart(n, k); rg.setEnd(n, k + 1);
                  const cr = rg.getBoundingClientRect();
                  if (!cr.width) continue;
                  // a punctuation mark that starts a line: nothing but whitespace before it on the same line
                  const before = document.createRange(); before.setStart(q, 0); before.setEnd(n, k);
                  const rects = Array.from(before.getClientRects()).filter(r => r.width > 0);
                  const sameLine = rects.some(r => Math.abs((r.top + r.bottom) / 2 - (cr.top + cr.bottom) / 2) < cr.height * 0.6 && r.right <= cr.left + 1);
                  if (!sameLine && rects.length) out.push('line starts with "' + t[k] + '"');
                }
              }
            }
            return out;
          });
          for (const f of found.concat(extra)) problems.push(tag + ': ' + f);
        }
      }
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }

    // ---- Picnic Pass: upright phones show its rotate screen ----
    for (const [w, h] of [[390, 844], [360, 740]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
      const p = await ctx.newPage();
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/football/index.html');
      await p.waitForTimeout(1500);
      const turn = await p.evaluate(() => { const t = document.getElementById('fbTurn'); if (!t || t.hidden) return false; const cs = getComputedStyle(t); const r = t.getBoundingClientRect(); return cs.display !== 'none' && r.width >= window.innerWidth * 0.9 && r.height >= window.innerHeight * 0.9; });
      if (!turn) problems.push('picnic pass ' + w + 'x' + h + ': rotate screen missing on upright phone');
      await ctx.close();
    }
    // ---- Picnic Pass: the thrower's name pill holds the whole name and stays inside the field ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      if (w < h && w < 600) continue; // upright phones see the rotate screen
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/football/index.html');
      await p.waitForTimeout(1800);
      const bad = await p.evaluate(() => {
        const svg = document.getElementById('fbSvg'), g = document.getElementById('fbThrower');
        if (!svg || !g) return ['thrower missing'];
        const pill = g.querySelector('rect').getBoundingClientRect(), text = g.querySelector('text').getBoundingClientRect();
        const sr = svg.getBoundingClientRect(), out = [];
        if (text.left < pill.left + 2 || text.right > pill.right - 2) out.push('name spills out of its pill');
        if (pill.left < sr.left - 1 || pill.right > sr.right + 1) out.push('name pill is cut by the field edge');
        return out;
      });
      for (const b of bad) problems.push('picnic pass ' + w + 'x' + h + ': ' + b);
      await ctx.close();
    }

    // ---- Fix-It Shop: read-aloud buttons about 44-48 px, Workshop text readable on phones ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 7);
      await p.goto(url + 'games/fixit/index.html');
      await p.waitForTimeout(1600);
      const tag = 'fixit ' + w + 'x' + h;
      const sp = await p.evaluate(() => { const e = document.getElementById('fxSpeak'); const r = e.getBoundingClientRect(); return Math.round(r.width); });
      if (sp < 42 || sp > 50) problems.push(tag + ': speaker is ' + sp + ' px');
      const found = await p.evaluate(audit, { question: '#fxOrder', choices: '#fxTray .fx-tool', controls: '#fxHome, #fxSpeak' });
      for (const f of found) problems.push(tag + ': ' + f);
      await p.evaluate(() => { document.getElementById('wsEntry').click(); setTimeout(() => document.querySelector('.ws-mode-card').click(), 700); });
      await p.waitForTimeout(2000);
      const ws = await p.evaluate(() => {
        const out = [];
        const sp = document.querySelector('.ws-speak');
        if (sp) { const r = sp.getBoundingClientRect(); if (r.width < 42 || r.width > 50) out.push('workshop speaker is ' + Math.round(r.width) + ' px'); }
        if (Math.min(window.innerWidth, window.innerHeight) < 600) {
          for (const sel of ['.ws-ptext', '.ws-choice']) for (const e of document.querySelectorAll(sel)) {
            const r = e.getBoundingClientRect(); if (!r.width) continue;
            const px = parseFloat(getComputedStyle(e).fontSize) * (r.height / e.offsetHeight);
            if (px < 15) out.push('workshop ' + sel + ' text is ' + px.toFixed(1) + ' screen px');
          }
        }
        const pal = document.querySelector('.ws-prompt-pal'), txt = document.querySelector('.ws-ptext');
        if (pal && txt) { const a = pal.getBoundingClientRect(), b = txt.getBoundingClientRect(); if (a.width && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3) out.push('workshop friend picture covers the question text'); }
        return out;
      });
      for (const f of ws) problems.push(tag + ': ' + f);
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }

    // ---- Lemonade Stand: sideways on phones only, iPad portrait plays, read-aloud button about 46 px ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/stand/index.html');
      await p.waitForTimeout(1800);
      const tag = 'lemonade ' + w + 'x' + h;
      const turn = await p.evaluate(() => { const t = document.getElementById('orientTurn'); return !!(t && t.classList.contains('on')); });
      const phoneUpright = w < h && w < 600;
      if (phoneUpright && !turn) problems.push(tag + ': rotate screen missing on upright phone');
      if (!phoneUpright && turn) problems.push(tag + ': rotate screen shown where the game should play');
      if (!turn) {
        const sp = await p.evaluate(() => Math.round(document.getElementById('sayBtn').getBoundingClientRect().width));
        if (sp < 42 || sp > 50) problems.push(tag + ': speaker is ' + sp + ' px');
        const found = await p.evaluate(audit, { question: '.ticket', choices: '.bin', controls: '#homeBtn, #sayBtn' });
        for (const f of found) problems.push(tag + ': ' + f);
      }
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }


    // ---- Bubble Pop: read-aloud button about 46 px, question card and bubbles on screen ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/bubble/index.html');
      await p.waitForTimeout(1800);
      const tag = 'bubble ' + w + 'x' + h;
      const sp = await p.evaluate(() => Math.round(document.getElementById('sayBtn').getBoundingClientRect().width));
      if (sp < 42 || sp > 50) problems.push(tag + ': speaker is ' + sp + ' px');
      const found = await p.evaluate(audit, { question: '#target', choices: '#noSuchChoice', controls: '#homeBtn, #sayBtn, #howtoBtn' });
      for (const f of found) problems.push(tag + ': ' + f);
      const scroll = await p.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1);
      if (scroll) problems.push(tag + ': page scrolls');
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }


    // ---- Picnic Packer: upright on phones only, iPad landscape plays, read-aloud buttons about 46 px ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/packer/index.html');
      await p.waitForTimeout(1800);
      const tag = 'packer ' + w + 'x' + h;
      const turn = await p.evaluate(() => { const t = document.getElementById('orientTurn'); return !!(t && t.classList.contains('on')); });
      const phoneSideways = w > h && h < 600;
      if (phoneSideways && !turn) problems.push(tag + ': rotate screen missing on sideways phone');
      if (!phoneSideways && turn) problems.push(tag + ': rotate screen shown where the game should play');
      if (!turn) {
        const sp = await p.evaluate(() => ['pkSpeak'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().width)));
        for (const v of sp) if (v < 42 || v > 50) problems.push(tag + ': speaker is ' + v + ' px');
        const found = await p.evaluate(audit, { question: '#pkCard', choices: '.pk-bin', controls: '#pkHome, #pkSpeak' });
        for (const f of found) problems.push(tag + ': ' + f);
      }
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }


    // ---- Bake Shop Clock: upright on phones only; Grow-a-Pal Garden: sideways on phones only; iPad and desktop play both ways ----
    for (const g of [{ dir: 'bakeshop', name: 'bakeshop', sidewaysPhone: true, speak: 'bsSpeak', q: '.bs-ticket' },
                     { dir: 'garden', name: 'garden', sidewaysPhone: false, speak: 'gdSpeak', q: '#gdStage' }]) {
      for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
        const touch = w < 1300;
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
        const p = await ctx.newPage();
        const errors = [];
        p.on('pageerror', e => errors.push(e.message));
        await p.goto(url);
        await setup(p, 6);
        await p.goto(url + 'games/' + g.dir + '/index.html');
        await p.waitForTimeout(1800);
        const tag = g.name + ' ' + w + 'x' + h;
        const turn = await p.evaluate(() => { const t = document.getElementById('orientTurn'); return !!(t && t.classList.contains('on')); });
        const wrong = g.sidewaysPhone ? (w > h && h < 600) : (w < h && w < 600);
        if (wrong && !turn) problems.push(tag + ': rotate screen missing on phone held the wrong way');
        if (!wrong && turn) problems.push(tag + ': rotate screen shown where the game should play');
        if (!turn) {
          const sp = await p.evaluate((id) => { const e = document.getElementById(id); return e ? Math.round(e.getBoundingClientRect().width) : -1; }, g.speak);
          if (sp < 42 || sp > 50) problems.push(tag + ': speaker is ' + sp + ' px');
          const q = await p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return 'missing'; const r = e.getBoundingClientRect(); return (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) ? 'offscreen' : 'ok'; }, g.q);
          if (q !== 'ok') problems.push(tag + ': question card ' + q);
        }
        for (const e of errors) problems.push(tag + ': page error ' + e);
        await ctx.close();
      }
    }

    // ---- Coloring: upright on phones only; picker friend bubble must not cover the picture cards ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/color/index.html');
      await p.waitForTimeout(1800);
      const tag = 'color ' + w + 'x' + h;
      const turn = await p.evaluate(() => { const t = document.getElementById('orientTurn'); return !!(t && t.classList.contains('on')); });
      const wrong = w > h && h < 600;
      if (wrong && !turn) problems.push(tag + ': rotate screen missing on sideways phone');
      if (!wrong && turn) problems.push(tag + ': rotate screen shown where the game should play');
      if (!turn) {
        const hit = await p.evaluate(() => {
          const b = document.querySelector('.friend-bubble.on');
          if (!b) return 'none';
          const parts = [...b.children].map(e => e.getBoundingClientRect()).filter(r => r.width > 1);
          for (const c of document.querySelectorAll('#vPick .cpage')) {
            const r = c.getBoundingClientRect();
            for (const q of parts) if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) return 'covers ' + (c.innerText || '').trim().slice(0, 20);
          }
          return 'ok';
        });
        if (hit.startsWith('covers')) problems.push(tag + ': friend bubble ' + hit);
      }
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }

    // ---- Flashcards, Tiny: read-aloud button about 46 px; Moon: about 48 px, sideways on phones ----
    for (const g of [{ dir: 'flashcards', speak: '#fcSpeak' }, { dir: 'tiny', speak: '#sayBtn' }, { dir: 'moon', speak: '.mp-spk', go: true }]) {
      for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
        const touch = w < 1300;
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
        const p = await ctx.newPage();
        const errors = [];
        p.on('pageerror', e => errors.push(e.message));
        await p.goto(url);
        await setup(p, 6);
        await p.goto(url + 'games/' + g.dir + '/index.html');
        await p.waitForTimeout(1800);
        if (g.go) { await p.evaluate(() => { const b = document.querySelector('.mp-btn'); if (b) b.click(); }); await p.waitForTimeout(2200); }
        const tag = g.dir + ' ' + w + 'x' + h;
        const turn = await p.evaluate(() => { const t = document.getElementById('orientTurn'); return !!(t && t.classList.contains('on')); });
        if (g.dir === 'moon') {
          const wrong = w < h && w < 600;
          if (wrong && !turn) problems.push(tag + ': rotate screen missing on upright phone');
          if (!wrong && turn) problems.push(tag + ': rotate screen shown where the game should play');
        } else if (turn) problems.push(tag + ': rotate screen shown where the game should play');
        if (!turn) {
          const sp = await p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return -1; const r = e.getBoundingClientRect(); return Math.round(Math.max(r.width, r.height)); }, g.speak);
          if (sp < 42 || sp > 50) problems.push(tag + ': speaker is ' + sp + ' px');
          const off = await p.evaluate(() => [...document.querySelectorAll('.fc-ans, .ttile, .mp-tile')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1); }).length);
          if (off) problems.push(tag + ': ' + off + ' answer card(s) off screen');
        }
        for (const e of errors) problems.push(tag + ': page error ' + e);
        await ctx.close();
      }
    }


    // ---- Picnic Spot: sideways on phones only; iPad portrait plays, and My things tools sit below the room ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url + 'games/room/index.html');
      await p.waitForTimeout(1600);
      const tag = 'room ' + w + 'x' + h;
      const turn = await p.evaluate(() => { const t = document.getElementById('orientTurn'); return !!(t && t.classList.contains('on')); });
      const wrong = w < h && w < 600;
      if (wrong && !turn) problems.push(tag + ': rotate screen missing on upright phone');
      if (!wrong && turn) problems.push(tag + ': rotate screen shown where the room should play');
      if (!turn && w < h && w >= 600) {
        await p.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(e => /Got it/i.test(e.textContent)); if (b) b.click(); await new Promise(r => setTimeout(r, 400)); const d = document.querySelector('#decoBtn'); if (d) d.click(); });
        await p.waitForTimeout(900);
        const hit = await p.evaluate(() => {
          const room = document.getElementById('roomWrap').getBoundingClientRect();
          const bad = [];
          for (const id of ['flipBtn', 'awayBtn', 'undoBtn', 'doneBtn']) {
            const e = document.getElementById(id); if (!e) continue;
            const r = e.getBoundingClientRect();
            if (r.width < 2) continue;
            if (r.left < room.right && r.right > room.left && r.top < room.bottom && r.bottom > room.top) bad.push(id + ' over room');
            if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1) bad.push(id + ' off screen');
          }
          return bad;
        });
        for (const x of hit) problems.push(tag + ' decor: ' + x);
      }
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }

    // ---- Home: on the Story / Free Play choice, the friend bubble must not cover the Free Play title ----
    for (const [w, h] of PHONE.concat(BIG, [[768, 1024], [1024, 768]])) {
      const touch = w < 1300;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.goto(url);
      await setup(p, 6);
      await p.goto(url);
      await p.waitForTimeout(1500);
      await p.evaluate(async () => {
        const vis = e => e.getBoundingClientRect().width > 0;
        const c = t => [...document.querySelectorAll('button,a')].find(e => new RegExp(t).test(e.textContent.trim()) && vis(e));
        const play = c('^Play!?$'); if (play) play.click();
        await new Promise(r => setTimeout(r, 1200));
        const e = c('Play as Trial') || c('Trial'); if (e) e.click();
        await new Promise(r => setTimeout(r, 1600));
      });
      const tag = 'home ' + w + 'x' + h;
      const hit = await p.evaluate(() => {
        const mode = document.getElementById('mode');
        if (!mode || !mode.classList.contains('on')) return 'mode screen not shown';
        const b = document.querySelector('.friend-bubble.on');
        const free = document.querySelector('#modeFree .ml');
        if (!b || !free) return 'ok';
        const f = free.getBoundingClientRect();
        for (const q of [...b.children].map(e => e.getBoundingClientRect()).filter(r => r.width > 1))
          if (q.left < f.right && q.right > f.left && q.top < f.bottom && q.bottom > f.top) return 'bubble covers Free Play';
        return 'ok';
      });
      if (hit !== 'ok') problems.push(tag + ': ' + hit);
      for (const e of errors) problems.push(tag + ': page error ' + e);
      await ctx.close();
    }

  } finally {
    await browser.close();
  }
  if (problems.length) {
    console.error('fit-all-games: ' + problems.length + ' problem(s)');
    for (const p of problems) console.error('  ' + p);
    process.exit(1);
  }
  console.log('fit-all-games: questions, answers and controls fit; rotate screens show on phones held the wrong way');
})().catch(e => { console.error(e); process.exit(1); });
