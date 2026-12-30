/* Picnic Pass: rendered question cards must not show emoji, and every picture they use must exist. */
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon' };
function serve() {
  return new Promise(resolve => {
    const s = http.createServer((req, res) => {
      let p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (p.endsWith('/')) p += 'index.html';
      fs.readFile(p, (e, d) => {
        if (e) { res.writeHead(404); res.end(); }
        else { res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' }); res.end(d); }
      });
    });
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

const phonics = ['cvc', 'digraph', 'longvowel', 'letters', 'begsound', 'rhymes', 'nounverb', 'opposites'];
const math = ['count10', 'compare', 'add10', 'sub10', 'make10', 'teen', 'missing', 'add20', 'sub20', 'wordprob', 'evenodd', 'pk_count10', 'pk_count20', 'counting_visual_p', 'a_dbl', 'a_ndbl', 'a_ten', 'a_mix', 's_mix'];
const ages = [2, 4, 5, 6, 7, 8, 9];

(async () => {
  const server = await serve();
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + 'index.html');
  await page.evaluate(() => {
    const S = Arcade.Store;
    const p = S.add('Sunny', 'strawberry');
    p.age = 6;
    S.setActive(p.id);
    S.save();
  });
  await page.goto(base + 'games/football/index.html');
  await page.waitForSelector('.fb-qcard', { timeout: 15000 });

  const report = await page.evaluate(({ phonics, math, ages }) => {
    const A = Arcade;
    const picto = /\p{Extended_Pictographic}|\u20E3/u;
    const phonicsSet = new Set(phonics);
    const cards = [];

    function compact(q, subject) {
      const reading = subject === 'reading';
      if (reading && !phonicsSet.has(q.skill)) return null;
      const tpl = document.createElement('template');
      tpl.innerHTML = q.text || '';
      let prompt = tpl.content.textContent.trim();
      const picture = tpl.content.querySelector('img') ? tpl.content.querySelector('img').getAttribute('src') : null;
      const choices = (q.choices || []).map(c => {
        const t = document.createElement('template');
        t.innerHTML = c.html || '';
        const img = t.content.querySelector('img');
        return { label: String(c.label), picture: reading && img ? img.getAttribute('src') : null };
      });
      if (!choices[q.answer] || choices.length < 2) return null;
      let dots;
      if (!reading) {
        if (!choices.every(c => /^\d+$/.test(c.label))) return null;
        const correct = choices[q.answer].label;
        if (/^How many/.test(prompt) && /^(count10|pk_count10|pk_count20|teen|counting_visual_p)$/.test(q.skill) && +correct >= 1 && +correct <= 20) {
          dots = +correct;
          prompt = 'How many dots?';
        } else if (q.pic || picture || !/^((What’s |What's )?\d+ [−+×-] (\d+|\?) ?(= \d+)?\??)$/.test(prompt)) return null;
      }
      if (!prompt || prompt.length > 65 || choices.some(c => !c.picture && c.label.length > 12)) return null;
      return {
        id: q.skill, kind: subject, skill: q.skill, level: q.level, prompt, picture, dots,
        say: q.say, hint: 'hint', ask: reading ? 'Choose your play.' : 'Find the answer.',
        choices, answer: q.answer
      };
    }

    function show(card) {
      const G = window.__football.G;
      G.phase = 'question';
      G.q = card;
      G.missedChoices = {};
      G.showHint = true;
      const wrong = card.choices.findIndex((c, i) => i !== card.answer);
      const btn = document.querySelector('.fb-ans[data-idx="' + wrong + '"]');
      if (!btn) return null;
      window.__football.renderPanel();
      const panel = document.getElementById('fbPanel');
      const prompt = panel.querySelector('.fb-prompt');
      const text = panel.innerText || '';
      const emoji = text.match(/\p{Extended_Pictographic}|\u20E3/gu) || [];
      const imgs = [...panel.querySelectorAll('img')].map(img => ({
        src: img.getAttribute('src'),
        ok: true,
        w: img.naturalWidth
      }));
      return {
        prompt: prompt ? prompt.textContent.replace(/\s+/g, ' ').trim() : '',
        promptHtml: prompt ? prompt.innerHTML : '',
        emoji,
        imgs,
        skill: card.skill || card.id,
        stored: card.prompt
      };
    }

    // Built-in sentence and math cards for each age band.
    const bands = [];
    for (const age of ages) {
      const p = A.Store.active();
      p.age = age;
      const track = A.Football.bandOf ? A.Football.bandOf(p) : null;
      bands.push({ age, track });
    }

    const seenSkills = {};
    for (const skill of phonics.concat(math)) {
      const subject = phonicsSet.has(skill) ? 'reading' : 'math';
      let kept = 0;
      for (let level = 0; level < 5 && kept < 40; level++) {
        for (let n = 0; n < 60 && kept < 40; n++) {
          let q;
          try { q = A.Questions.make(skill, level, { choices: 4 }); } catch (e) { continue; }
          if (!q || !q.text) continue;
          const card = compact(q, subject);
          if (!card) continue;
          const shown = show(card);
          if (!shown) continue;
          kept++;
          cards.push(shown);
        }
      }
      seenSkills[skill] = kept;
    }

    // Built-in banks, including sentence prompts, sampled through the core.
    const built = [];
    const tracks = ['pk', 'g1', 'g2', 'g3'];
    for (const track of tracks) {
      const player = { guest: true, games: {} };
      const positions = new Set();
      for (let seq = 0; seq < 80; seq++) {
        const q = A.Football.nextQuestion(player, { track, qSeq: seq });
        if (!q || !q.choices || q.choices.length < 2) continue;
        const shown = show(q);
        if (q.sentenceTrack && shown) {
          positions.add(q.nextSentence);
          A.Football.recordAnswer(player, true, q);
        }
        if (shown) built.push(Object.assign({ track, seq, kind: q.kind }, shown));
      }
      if (positions.size !== 40) throw Error(track + ' rendered ' + positions.size + ' sentence positions');
    }
    return { cards, built, seenSkills, bands };
  }, { phonics, math, ages });

  const all = report.cards.concat(report.built);
  const emojiHits = all.filter(c => c.emoji.length);
  const missing = [];
  for (const c of all) {
    for (const img of c.imgs) {
      if (!img.src) { missing.push({ skill: c.skill, src: img.src }); continue; }
      const rel = img.src.split('?')[0].replace(/^\.\.\/\.\.\//, '');
      if (!fs.existsSync(path.join(root, rel))) missing.push({ skill: c.skill, src: img.src, rel });
    }
  }
  const dangling = all.filter(c => /goes with\s*\?/.test(c.prompt) && !/fb-inline-pic/.test(c.promptHtml) && !(c.imgs || []).length);
  const rhymes = all.filter(c => /^Which one rhymes with/.test(c.stored || ''));
  const rhymePics = rhymes.filter(c => /fb-inline-pic/.test(c.promptHtml));
  const numbers = all.filter(c => /goes with [0-9]?/.test(c.stored || '') && /six_numeral|ten_numeral|6️⃣|🔟/.test((c.stored || '') + c.promptHtml));

  console.log('generated cards', report.cards.length, 'built-in cards', report.built.length);
  console.log('skills', JSON.stringify(report.seenSkills));
  console.log('rhyme cards', rhymes.length, 'with inline picture', rhymePics.length);
  console.log('emoji hits', emojiHits.length);
  if (emojiHits.length) console.log(emojiHits.slice(0, 8));
  console.log('missing images', missing.length, missing.slice(0, 8));
  console.log('dangling', JSON.stringify(dangling, null, 2));
  console.log('page errors', errors);

  assert.equal(errors.length, 0, errors.join('\n'));
  assert.ok(report.cards.length > 200, 'expected a large sample');
  for (const skill of phonics) assert.ok(report.seenSkills[skill] >= 10, skill + ' sample too small: ' + report.seenSkills[skill]);
  assert.ok(rhymes.length >= 20, 'expected rhyme prompts');
  assert.equal(rhymePics.length, rhymes.length, 'every rhyme prompt should show a drawn picture');
  assert.equal(emojiHits.length, 0, 'emoji remained on a Picnic Pass question card');
  assert.equal(missing.length, 0, 'a referenced picture is missing');
  assert.equal(dangling.length, 0, 'picture-only prompt still has a dangling question mark');
  assert.ok(report.built.length >= 20, 'expected built-in cards');

  // Source files for the new numeral art.
  for (const f of ['six_numeral.png', 'ten_numeral.png']) {
    assert.ok(fs.existsSync(path.join(root, 'art/icons/picture_words/rhymes', f)), f);
  }

  await browser.close();
  server.close();
  console.log('football-emoji ok');
})().catch(err => { console.error(err); process.exit(1); });
