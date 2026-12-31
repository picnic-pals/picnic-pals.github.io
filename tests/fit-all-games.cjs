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
        await p.waitForTimeout(3600);
        let seen = 0, tries = 0;
        for (let i = 0; i < 30 && seen < 2; i++) {
          const pv = await p.evaluate(() => { const pic = document.getElementById('qPic'); return !!(pic && pic.classList.contains('on') && pic.querySelector('.pv-pic')); });
          if (pv) {
            seen++;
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
          await p.evaluate(() => { const q = window.__bb && __bb.G && __bb.G.q; if (!q) return; const el = document.querySelector('#cards .bcard[data-i="' + q.answer + '"]'); if (el) el.click(); });
          await p.waitForTimeout(3200);
        }
        if (!seen) problems.push(tag + ': no hundreds question appeared');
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
