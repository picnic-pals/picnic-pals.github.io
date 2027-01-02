/* Picnic Pals (was Blob Arcade) — hub: who's playing, game picker, sticker book, friend collection, dress up. */
(function (A) {
  'use strict';
  var $ = A.$, B = A.Blobs, R = A.Rewards;
  A.UI.boot();
  var me = null, editing = false, closetHiName = null;
  function setHi(el, name) {
    if (!el) return;
    var pre = el.querySelector('.hi-pre'), nm = el.querySelector('.hi-name');
    if (!pre || !nm) {
      el.innerHTML = '<span class="hi-pre">Hi, </span><span class="hi-name"></span>';
      pre = el.querySelector('.hi-pre'); nm = el.querySelector('.hi-name');
    }
    nm.textContent = name + '!';
  }
  function showClosetHi(name) {
    var el = $('#closetHi'); if (!el) return;
    if (name) { el.hidden = false; el.textContent = "Hi, I'm " + name + '!'; }
    else { el.hidden = true; el.textContent = ''; }
  }


  // games registry: future games plug in here
  var GAMES = [
    { id: 'tiny', name: 'Tap & Giggle', sub: 'Find and tap the picture', cls: 'tiny', href: 'games/tiny/index.html', ready: true, toddler: true, voice: ['tp_title'], say: ['tp_title'], tip: 'Tap the picture that matches. Big pictures, no wrong answers!' },
    // story2: toddlers get the simple Story (2 levels + a mini boss per place) as a second big tile
    { id: 'story', name: 'Story', sub: 'Find our friends!', cls: 'story', href: 'games/munch/index.html?mode=story', ready: true, toddler: true, voice: ['menu_story'], say: ['menu_story'], tip: 'Go on a picnic adventure with your friend. Short and easy!' },
    { id: 'munch', name: A.TITLES.munch, sub: 'Number munching math', cls: 'munch', href: 'games/munch/index.html?mode=free', ready: true, voice: ['hub_lets_go'], say: ['munch_title'], tip: 'Walk around the picnic and munch the right answers. Math and words!' },
    { id: 'baseball', name: A.TITLES.baseball, sub: 'Math at the ballpark', cls: 'base', href: 'games/baseball/index.html?mode=solo', ready: true, voice: ['bb_play_ball'], say: ['bb_title'], tip: 'Beat the Sprout Squad! Right answers are hits, misses are outs. Score more runs to win.' },
    { id: 'stand', name: A.TITLES.stand, sub: 'Serve your friends', cls: 'stand', href: 'games/stand/index.html', ready: true, all: true, voice: ['ls_title'], say: ['ls_title'], tip: 'Run a lemonade stand! Fill each friend\'s order and count the tips.' },
    { id: 'foodfight', name: A.TITLES.foodfight, sub: 'Flip, compare & splat', cls: 'foodfight', href: 'games/foodfight/index.html', ready: true, all: true, voice: [{ text: 'Food Fight' }], say: [{ text: 'Food Fight' }], tip: 'Play picnic cards with Sunny. Tap who has more, or less. Ten flips, lots of splats!' },
    { id: 'packer', name: A.TITLES.packer, sub: 'Pack the picnic basket', cls: 'packer', href: 'games/packer/index.html', ready: true, all: true, voice: [{ text: 'Picnic Packer' }], say: [{ text: 'Picnic Packer' }], tip: 'A friend asks you to pack a basket. Tap or drag food in. When it matches, you place a decoration in the picnic!' },
    { id: 'racers', name: A.TITLES.racers, sub: 'Race your food car', cls: 'racers', href: 'games/racers/index.html', ready: true, all: true, voice: [{ text: 'Snack Racers' }], say: [{ text: 'Snack Racers' }], tip: 'Your food car drives itself. Answer questions to boost. Every fifth race is a picnic boss!' },
    { id: 'bakeshop', name: A.TITLES.bakeshop, sub: 'Set the oven clock', cls: 'bakeshop', href: 'games/bakeshop/index.html', ready: true, all: true, voice: [{ text: 'Bake Shop Clock' }], say: [{ text: 'Bake Shop Clock' }], tip: 'Friends want a treat ready on time. Match or set the oven clock so it comes out just right!' },
    { id: 'pancake', name: A.TITLES.pancake, sub: 'Stack and race a friend', cls: 'pancake', href: 'games/pancake/index.html', ready: true, all: true, voice: [{ text: 'Pancake Stack Race' }], say: [{ text: 'Pancake Stack Race' }], tip: 'Race a friend to finish breakfast orders. Stack pancakes to make the number, then serve!' },
    { id: 'fixit', name: A.TITLES.fixit, sub: 'Fix things with tools', cls: 'fixit', href: 'games/fixit/index.html', ready: true, all: true, voice: [{ text: 'Fix-It Shop' }], say: [{ text: 'Fix-It Shop' }], tip: 'Friends bring broken things. Pick the right tool to fix them, and build a birdhouse!' },
    { id: 'garden', name: A.TITLES.garden, sub: 'Grow a new friend', cls: 'garden', href: 'games/garden/index.html', ready: true, all: true, voice: [{ text: A.TITLES.garden }], say: [{ text: A.TITLES.garden }], tip: 'Each right answer does a garden job. Watch a plant grow, then a new friend pops out and joins you!' },
    // hoops1211: Spelling Basketball (spell words, every 2 right = a free throw). Older kids only (it is a reading game)
    { id: 'hoops', name: A.TITLES.hoops, sub: 'Spell words, shoot hoops', cls: 'hoops', href: 'games/hoops/index.html', ready: true, voice: [{ text: 'Spelling Basketball' }], say: [{ text: 'Spelling Basketball' }], tip: 'Spell the word for the picture. Every 2 right words, take a free throw: tap, then tap again!' },
    { id: 'flash', name: A.TITLES.flash, sub: 'Learn your math facts', cls: 'flash', href: 'games/flashcards/index.html', ready: true, voice: [{ text: 'Flash Cards' }], say: [{ text: 'Flash Cards' }], tip: 'Practice math facts like 8 + 5. Right answers fill your picnic basket, and your friends come to the picnic!' },
    // moon-1215: Moon Picnic (fuel the rocket with right answers, fly to a picnic on the Moon). All ages: toddlers tap a big star
    { id: 'moon', name: A.TITLES.moon, sub: 'Fuel the rocket, picnic in space', cls: 'moon', href: 'games/moon/index.html', ready: true, all: true, voice: [{ text: 'Moon Picnic' }], say: [{ text: 'Moon Picnic' }], tip: 'Answer space questions to fill the rocket with fuel. Then blast off for a picnic on the Moon!' },
    { id: 'football', name: A.TITLES.football, sub: 'Throw for touchdowns', cls: 'football', href: 'games/football/index.html', ready: true, all: true, voice: [{ text: 'Picnic Pass' }], say: [{ text: 'Picnic Pass' }], tip: 'Answer math and sentence questions, then throw the football at targets to score touchdowns!' },
    { id: 'bubble', name: A.TITLES.bubble, sub: 'Pop the right bubbles', cls: 'bubble', href: 'games/bubble/index.html', ready: true, all: true, voice: ['bp_title'], say: ['bp_title'], tip: 'Pop the bubbles your friend asks for: colors, animals, letters, numbers, words.' },
    // p4: Coloring (all ages; toddlers get Fill + Stickers). No stars, no right or wrong; pictures go to the kid's Gallery.
    { id: 'color', name: A.TITLES.color, sub: 'Color, stickers & gallery', cls: 'color', href: 'games/color/index.html', ready: true, all: true, voice: ['cl_title'], say: ['cl_title'], tip: 'Color pictures of your friends and places. Tap to fill, draw with a brush, add stickers, and save to your gallery.' },
    { id: 'room', name: A.TITLES.room, sub: 'Decorate & picnic friends', cls: 'room', href: 'games/room/index.html', ready: true, voice: ['rm_title'], say: ['rm_title'], tip: 'Your own picnic spot. Buy fun things with star bits and decorate!' },
    // design1 (2026-10-22): no "Coming soon" tiles (Penalty Kicks, Sight Words): only games that are ready are shown
  ];

  // "Hi, <name>!" is spoken by the browser voice (names have no clips); without one: "Welcome back!"
  function greet(p, tail, without) { return A.Voice.named(['hub_hi', A.Voice.name(p)], without.slice(0, 1)); }   // 2026-10-22 voice: short intro (no "What do you want to play?" tail)

  /* ---------- scenes for tiles ---------- */
  function scene(g, p) {
    if (g.id === 'color') {   // homescreen-1209 (locked): "Color Picnic" art (Jammy's page half painted, brush mid-stroke, palette); the name stays code-drawn in .tn
      return '<img class="colorart" src="art/home/color-picnic-tile.png" width="818" height="471" alt="" draggable="false">';
    }
    if (g.id === 'color-old') {   // a half-colored page with crayons (pre-1209 tile art, kept for reference)
      return '<div class="colorsc"><svg viewBox="0 0 200 140" aria-hidden="true"><rect x="8" y="8" width="184" height="124" rx="14" fill="#fff"/><path d="M8 100 C 60 86 140 110 192 96 V118 a14 14 0 0 1 -14 14 H22 a14 14 0 0 1 -14 -14Z" fill="#8fdc7a"/>' +
        '<circle cx="160" cy="34" r="16" fill="#ffd23f"/><path d="M100 30 C 60 30 56 70 70 92 C 80 108 120 108 130 92 C 144 70 140 30 100 30Z" fill="#ff6f8f"/><path d="M84 30 C 90 18 110 18 116 30 C 106 26 94 26 84 30Z" fill="#6fd36a"/>' +
        '<g fill="none" stroke="#3b2d55" stroke-width="3.5" stroke-linecap="round"><rect x="8" y="8" width="184" height="124" rx="14"/><path d="M100 30 C 60 30 56 70 70 92 C 80 108 120 108 130 92 C 144 70 140 30 100 30Z"/><circle cx="160" cy="34" r="16"/><path d="M36 48 c 8 -10 22 -10 30 0"/><path d="M88 62 a3 3 0 1 0 .1 0 M112 62 a3 3 0 1 0 .1 0 M90 78 q10 8 20 0"/></g></svg>' +
        '<span class="crayons"><i style="background:#ff5d5d"></i><i style="background:#ffe14d"></i><i style="background:#4fa3ff"></i><i style="background:#a77bff"></i></span></div>';
    }
    if (g.id === 'foodfight') {
      return '<svg class="sc" viewBox="0 0 100 75" aria-hidden="true"><g transform="translate(16 8) rotate(-10 20 28)"><image href="art/food-fight/back.png" width="35" height="51"/></g><g transform="translate(52 14) rotate(10 18 26)"><rect width="35" height="51" rx="5" fill="#fff8e7" stroke="#ad7954"/><text x="4" y="13" font-size="12" font-weight="700" fill="#b63442">5</text><image href="art/food-fight/strawberry-pip.png" x="10" y="16" width="18" height="24"/></g></svg>';
    }
    if (g.id === 'packer') {
      return '<div class="packsc" aria-hidden="true">' +
        (A.Icons ? A.Icons.html('object.basket', { size: 64, decorative: true, cls: 'pp-pic pk-hub-bask' }) : '') +
        (A.Icons ? A.Icons.html('🍓', { size: 48, decorative: true, cls: 'pp-pic' }) : '') +
        (A.Icons ? A.Icons.html('🍋', { size: 48, decorative: true, cls: 'pp-pic' }) : '') +
        '</div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'racers') {
      return '<div class="racesc" aria-hidden="true">' +
        (A.Icons ? A.Icons.html('🍌', { size: 64, decorative: true, cls: 'pp-pic sr-hub-body' }) : '') +
        (A.Icons ? A.Icons.html('🍩', { size: 48, decorative: true, cls: 'pp-pic' }) : '') +
        (A.Icons ? A.Icons.html('🍩', { size: 48, decorative: true, cls: 'pp-pic' }) : '') +
        '</div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'pancake') {
      return '<div class="pancsc" aria-hidden="true"><img src="art/pancake/stand_bg_portrait.webp" alt=""></div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'bakeshop') {
      return '<div class="bakesc" aria-hidden="true"><svg viewBox="0 0 80 80"><rect x="8" y="10" width="64" height="62" rx="8" fill="#6b3a4a" stroke="#3a2714" stroke-width="3"/><circle cx="40" cy="40" r="22" fill="#fff8e7" stroke="#c9a36a" stroke-width="3"/><line x1="40" y1="40" x2="40" y2="24" stroke="#b63442" stroke-width="3" stroke-linecap="round"/><line x1="40" y1="40" x2="52" y2="40" stroke="#3a2714" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="40" r="3" fill="#3a2714"/><circle cx="26" cy="64" r="3" fill="#e8d4a8"/><circle cx="40" cy="64" r="3" fill="#e8d4a8"/><circle cx="54" cy="64" r="3" fill="#e8d4a8"/></svg></div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'fixit') {   // fixit1124: the locked painted art: a hammer, a screwdriver and the painted birdhouse
      var FX = A.ROOT + 'games/fixit/art/';
      return '<div class="fixsc" aria-hidden="true"><img class="fxt-b" src="' + FX + 'birdhouse/stage4_paint_sm.webp" alt="" draggable="false">' +
        '<img class="fxt-h" src="' + FX + 'toolbox/hammer.webp" alt="" draggable="false"><img class="fxt-s" src="' + FX + 'toolbox/screwdriver.webp" alt="" draggable="false"></div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'moon') {   // moon-1215: the locked game icon (art/moon/icon/)
      return '<img class="moonart" src="art/moon/icon/icon_512.webp" width="512" height="512" alt="" draggable="false">';
    }
    if (g.id === 'football') {
      return '<div class="fbsc" aria-hidden="true"><div class="fb-ez"></div><img class="fb-t" src="art/icons/chrome/target.png" alt="" draggable="false"><img class="fb-b" src="art/icons/picture_words/words2/football.png" alt="" draggable="false"></div><div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'hoops') {   // hoops1211: the locked hoop and ball art (art/hoops/)
      return '<div class="hoopsc" aria-hidden="true"><img class="hp-h" src="art/hoops/hoop.webp" alt="" draggable="false"><img class="hp-b" src="art/hoops/ball.webp" alt="" draggable="false"></div><div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'flash') {   // flash1202: a stack of cards with a fact, and a little basket
      return '<div class="flashsc" aria-hidden="true"><i class="fc3"></i><i class="fc2"></i><i class="fc1"><b>8+5</b></i></div><div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'garden') {
      return '<div class="gardsc" aria-hidden="true"><svg viewBox="0 0 80 80"><rect x="0" y="0" width="80" height="46" fill="#9fe4ff"/><circle cx="62" cy="16" r="9" fill="#ffd23c"/><rect x="0" y="46" width="80" height="10" fill="#7ec86a"/><rect x="0" y="56" width="80" height="24" fill="#c4a06a"/><ellipse cx="40" cy="68" rx="22" ry="8" fill="#8a5a2a"/><path d="M40 68 C39 52 43 44 40 32" stroke="#2d7a32" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="38" rx="8" ry="4" fill="#7cbc3a" transform="rotate(-28 32 38)"/><ellipse cx="48" cy="40" rx="8" ry="4" fill="#8fd45a" transform="rotate(26 48 40)"/></svg></div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'tiny') {   // big, simple: three food friends on the picnic blanket
      var R0 = A.ROOT + 'assets/picnic/friends/';
      return '<div class="tinysc">' + ['strawberry', 'banana', 'blueberry'].map(function (id) { return '<img src="' + R0 + id + '/happy_256.webp" alt="" draggable="false">'; }).join('') + '</div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'story') {   // the hero on a little path with a map pin
      return '<div class="storysc"><span class="sp1" aria-hidden="true">🗺️</span><span class="sp2" aria-hidden="true">🌼</span><span class="sp3" aria-hidden="true">🪷</span></div>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'munch') {
      var cells = [[8, 10, '7', '#fff6cf'], [72, 8, '3+4', '#d4f7e8'], [6, 56, '5', '#dcefff'], [78, 54, '9', '#ffd6e3']];
      return '<svg class="sc" viewBox="0 0 100 75">' + cells.map(function (c) { return '<g transform="translate(' + c[0] + ' ' + c[1] + ') rotate(' + (c[0] > 50 ? 8 : -8) + ')"><rect width="20" height="16" rx="4" fill="' + c[3] + '" stroke="#fff" stroke-width="1.5"/><text x="10" y="11.5" font-size="' + (c[2].length > 1 ? 5.6 : 9) + '" text-anchor="middle" fill="#4a3b6b" font-weight="700" font-family="sans-serif">' + c[2] + '</text></g>'; }).join('') + '</svg>' +
        '<div class="who2 chomp-loop">' + B.forProfile(p, { expr: 'chomp' }) + '</div>';
    }
    if (g.id === 'baseball') {
      return '<svg class="sc" viewBox="0 0 100 75"><path d="M0 60 Q50 46 100 60 V75 H0Z" fill="#9fe0a8"/><path d="M50 50 L66 60 L50 70 L34 60Z" fill="#f2d6a2"/><rect x="47" y="58" width="6" height="4" fill="#fff"/>' +
        '<g transform="translate(80 18) rotate(20)"><circle r="7" fill="#fff" stroke="#ddd" stroke-width="1"/><path d="M-4 -5 Q-1 0 -4 5 M4 -5 Q1 0 4 5" stroke="#ff5a6e" stroke-width="1.1" fill="none"/></g>' +
        '</svg><div class="who2">' + B.forProfile(p, { outfit: 'helmet', expr: 'bat' }) + '</div>';
    }
    if (g.id === 'bubble') {   // bubble1: a friend with a bubble wand and floating bubbles (original SVG)
      return '<svg class="sc" viewBox="0 0 100 75"><defs><radialGradient id="hbb" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d4eeff" stop-opacity=".55"/><stop offset="1" stop-color="#8ccaff"/></radialGradient></defs>' +
        '<circle cx="62" cy="22" r="13" fill="url(#hbb)" stroke="#fff" stroke-width="1.5"/><circle cx="84" cy="36" r="9" fill="url(#hbb)" stroke="#fff" stroke-width="1.5"/><circle cx="74" cy="56" r="7" fill="url(#hbb)" stroke="#fff" stroke-width="1.5"/><circle cx="44" cy="10" r="6" fill="url(#hbb)" stroke="#fff" stroke-width="1.2"/>' +
        '<circle cx="58" cy="19" r="2.5" fill="#fff"/><text x="62" y="27" text-anchor="middle" font-size="13" font-weight="800" fill="#4a3b6b" font-family="sans-serif">7</text></svg>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'stand') {   // stand1: the lemonade jug on a striped stand, with two cups
      return '<svg class="sc" viewBox="0 0 100 75"><path d="M0 0 H100 V12 H0Z" fill="#ffd23c"/><path d="M0 12 Q6 20 12 12 Q18 20 25 12 Q31 20 37 12 Q43 20 50 12 Q56 20 62 12 Q68 20 75 12 Q81 20 87 12 Q93 20 100 12Z" fill="#ffd23c"/>' +
        '<path d="M8 50 H92 V74 H8Z" fill="#e9b97a"/><path d="M8 50 H92 V55 H8Z" fill="#d9a35f"/><image href="assets/picnic/room/lemonade_jug.webp" x="56" y="20" width="30" height="32"/>' +
        '<path d="M26 34 H40 L38 50 H28Z" fill="#ffe066" stroke="#fff" stroke-width="1.5"/><path d="M42 36 H54 L52 50 H44Z" fill="#ff9fc0" stroke="#fff" stroke-width="1.5"/></svg>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'happy' }) + '</div>';
    }
    if (g.id === 'room') {
      // the Picnic Spot scene (same painted room as games/room) with the blanket, basket and parasol
      return '<svg class="sc" viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice"><image href="assets/picnic/room/room_bg_tile.webp" x="-10" y="0" width="120" height="75" preserveAspectRatio="none"/>' +
        '<image href="assets/picnic/room/picnic_blanket.webp" x="22" y="52" width="56" height="24"/><image href="assets/picnic/room/parasol.webp" x="2" y="22" width="30" height="37"/>' +
        '<image href="assets/picnic/room/picnic_basket.webp" x="76" y="44" width="20" height="18"/></svg>' +
        '<div class="who2">' + B.forProfile(p, { expr: 'love' }) + '</div><span class="bitchip">✦ ' + ((p.wallet && p.wallet.bits) || 0) + '</span>';
    }
    if (g.id === 'kicks') {
      var net = ''; for (var i = 0; i <= 10; i++) net += '<path d="M' + (14 + i * 7.2) + ' 10 V44" stroke="#fff" stroke-width=".7" opacity=".8"/>';
      for (var j = 0; j <= 5; j++) net += '<path d="M14 ' + (10 + j * 6.8) + ' H86" stroke="#fff" stroke-width=".7" opacity=".8"/>';
      return '<svg class="sc" viewBox="0 0 100 75"><path d="M0 44 H100 V75 H0Z" fill="#8fdc9e"/>' + net + '<path d="M12 46 V8 H88 V46" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/>' +
        '<g transform="translate(82 64)"><circle r="7" fill="#fff" stroke="#4a3b6b" stroke-width="1"/><path d="M0 -3 L3 -1 L2 3 L-2 3 L-3 -1Z" fill="#4a3b6b"/></g></svg><div class="who2">' + B.svg({ blob: 'corn', outfit: 'cap', expr: 'kick' }) + '</div>';
    }
    return '<svg class="sc" viewBox="0 0 100 75"><g transform="translate(64 10) rotate(10)"><rect width="30" height="22" rx="4" fill="#fff" stroke="#c9b2ff" stroke-width="1.5"/><text x="15" y="15.5" font-size="11" text-anchor="middle" fill="#4a3b6b" font-weight="700" font-family="sans-serif">the</text></g>' +
      '<g transform="translate(6 14) rotate(-10)"><rect width="26" height="20" rx="4" fill="#fff" stroke="#ff9fc0" stroke-width="1.5"/><text x="13" y="14" font-size="10" text-anchor="middle" fill="#4a3b6b" font-weight="700" font-family="sans-serif">see</text></g></svg>' +
      '<div class="who2">' + B.svg({ blob: 'blueberry', outfit: 'flower', expr: 'think' }) + '</div>';
  }

  /* ---------- screens ---------- */
  // Transient navigation state only. Keep each player's last tile separate.
  function returnTile() {
    const player = A.Store.active();
    if (!player) return;
    try {
      const key = 'picnic.return.' + player.id;
      const last = sessionStorage.getItem(key);
      if (!last) return;
      const tile = Array.from($('#tiles').children).find(t => t.dataset.game === last);
      sessionStorage.removeItem(key);
      if (tile) {
        tile.scrollIntoView({block:'center',inline:'nearest'});
        tile.focus({preventScroll:true});
        return true;
      }
    } catch (_) {} // Storage may be disabled.
  }
  // Cancel pending launches when a child changes screens during the tap animation.
  var launchTimer = 0;
  function launch(fn) {
    if (launchTimer) return;
    launchTimer = setTimeout(function () { launchTimer = 0; fn(); }, 200);
  }
  function show(id) {
    $('#mode').classList.remove('departing');
    clearTimeout(launchTimer);
    launchTimer = 0;
    A.$$('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    var first = (id === 'mode' && A.$('#modeStory')) || (id === 'games' && A.$('#meBtn')) || A.$('#' + id + ' [data-nav], #' + id + ' .kid, #' + id + ' .tile');   // v2p1a: Story first; the game picker keeps its old first focus (not the new Back)
    function focusScreen() {
      if (!$('#'+id).classList.contains('on') || A.Parent.isOpen() || A.UI.cardOpen) return;
      if (id === 'games' && returnTile()) return;
      if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
    }
    // Stage.mount reparents the tiles at DOMContentLoaded, dropping earlier focus.
    if (id === 'games' && document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        requestAnimationFrame(focusScreen);
      }, { once: true });
    } else setTimeout(focusScreen, 30);
  }

  /* ---------- who's playing: pick a pal, peek, play (player picker B) ---------- */
  var picked = null;   // id of the pal shown on the big card
  // Hidden from the kid view: a profile flagged hidden, or the grown-up test profile named "Tester". Still listed (and editable) in Edit players.
  function hiddenFromKids(p) { return !!p && (p.hidden === true || /^tester$/i.test(String(p.name || '').trim())); }
  function kidProfiles() { return A.Store.profiles().filter(function (p) { return !hiddenFromKids(p); }); }
  function pic(id, cls) { return A.Icons ? A.Icons.html(id, { size: 48, decorative: true, cls: 'pkic ' + (cls || ''), fallback: '' }) : ''; }
  var MATH_ICON = '<svg class="pkic pkmath" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#bfe3ff"/><circle cx="24" cy="24" r="21" fill="none" stroke="#7fb8ee" stroke-width="2.5"/><path d="M24 12 V36 M12 24 H36" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M24 12 V36 M12 24 H36" stroke="#4a8fd6" stroke-width="4" stroke-linecap="round"/></svg>';
  function pickDefault(list) {
    var cur = A.Store.get(picked);
    if (cur && list.indexOf(cur) >= 0) return cur;
    var last = A.Store.last && A.Store.last();
    if (last && list.indexOf(last) >= 0) return last;
    return list[0] || null;
  }
  function playAs(p) {
    A.Audio.sfx('pop'); var av = $('#pickHero .av'); if (av) A.Blobs.anim(av, 'jump', 600);
    A.Store.setActive(p.id);
    setTimeout(function () { goHome(); A.Voice.say(homeSay(p, greet(p, 'hub_pick_game', ['hub_welcome_back', 'hub_pick_game']))); }, 260);
  }
  // the big card for the picked pal (avatar, name, stars, Math / Reading / Story / Friends, Play button)
  function renderHero(p) {
    var hero = $('#pickHero'); hero.innerHTML = '';
    hero.hidden = !p || editing; if (!p || editing) return;
    var sv = saveInfo(p), fr = sv.friends + ' friend' + (sv.friends === 1 ? '' : 's');
    function row(k, icon, label, val) { return '<div class="rw" data-k="' + k + '"><span class="ic">' + icon + '</span><span class="lb">' + label + '</span><span class="vl">' + A.esc(val) + '</span></div>'; }
    hero.setAttribute('data-id', p.id);
    hero.innerHTML = '<div class="head"><span class="av bd" style="' + B.backdrop(p.color) + '">' + B.forProfile(p, { expr: 'happy' }) + '</span><div class="hd"><div class="nm">' + A.esc(p.name) + '</div><span class="chip st">' + pic('ui.star', 'chipic') + '<b>' + p.stars + '</b></span></div></div>' +
      '<div class="rows">' + row('math', MATH_ICON, 'Math', sv.math) + row('reading', pic('object.book'), 'Reading', sv.reading) + row('story', pic('object.map'), 'Story', sv.story) + row('friends', pic('ui.heart'), 'Friends', fr) + '</div>' +
      '<button class="play" data-nav id="playBtn"><span class="pt">Play as ' + A.esc(p.name) + '</span><i class="pp-tri" aria-hidden="true"></i></button>';
    var pb = hero.querySelector('#playBtn');
    pb.setAttribute('aria-label', 'Play as ' + p.name + '. ' + sv.say);
    pb._say = [{ text: 'Play as ' + p.name }];
    pb.addEventListener('click', function () { playAs(p); });
  }
  function selectPal(id, fromClick) {
    var p = A.Store.get(id); if (!p || hiddenFromKids(p)) return;
    picked = p.id; renderHero(p);
    A.$$('#who .kid:not(.add)').forEach(function (t) { var on = t.getAttribute('data-id') === p.id; t.classList.toggle('sel', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (fromClick) { A.Audio.sfx('pop'); var av = $('#pickHero .av'); if (av) A.Blobs.anim(av, 'squish', 420); }
    // Rebuilding the card removes the old Play button. If that dropped focus to the page, put it back on Play.
    // A keyboard or tap selection that left focus on a roster tile keeps focus there.
    if (document.activeElement === document.body) { var pb2 = $('#playBtn'); if (pb2) try { pb2.focus({ preventScroll: true }); } catch (e) {} }
  }
  function renderPlayers() {
    // the Picnic Pals logo image is in index.html (#ppLogo)
    var who = $('#who'); who.innerHTML = ''; who.classList.toggle('editing', editing);
    var list = editing ? A.Store.profiles() : kidProfiles(), shown = kidProfiles();
    var pk = pickDefault(shown); picked = pk ? pk.id : null;
    var body = $('#pickBody'); body.classList.toggle('editing', editing); body.classList.toggle('nohero', editing || !pk); body.classList.toggle('many', list.length + (editing ? 0 : 1) > 6);
    list.forEach(function (p) {
      var hid = hiddenFromKids(p);
      var b = A.el('<button class="kid pick" data-nav data-id="' + p.id + '"><span class="av bd" style="' + B.backdrop(p.color) + '">' + B.forProfile(p) + '</span><span class="nm">' + A.esc(p.name) + '</span>' +
        (editing && hid ? '<span class="hidtag">Hidden from kids</span>' : '') + '<span class="del" aria-hidden="true">Edit</span></button>');
      b.setAttribute('aria-label', editing ? 'Edit ' + p.name : p.name + ', ' + p.stars + ' stars');
      if (!editing) { var on = pk && p.id === pk.id; if (on) b.classList.add('sel'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      b.addEventListener('click', function () {
        if (editing) { editPlayer(p); return; }
        selectPal(p.id, true);
      });
      b.addEventListener('pointerenter', function () { A.Blobs.anim(b, 'squish', 420); });
      b._say = [{ text: editing ? 'Edit ' + p.name : p.name }];
      who.appendChild(b);
    });
    if (!editing) {
      var add = A.el('<button class="kid add pick" data-nav id="addKid" aria-label="Make a new player"><span class="av"><span class="addplus" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 18 V82 M18 50 H82" stroke="currentColor" stroke-width="16" stroke-linecap="round"/></svg></span></span><span class="nm">New player</span></button>');
      add.addEventListener('click', function () { A.Audio.sfx('pop'); openNew(); }); add._say = [{ text: 'New player' }];
      who.appendChild(add);
    }
    renderHero(editing ? null : pk);
    var eb = $('#editKids'); eb.innerHTML = (editing ? pic('ui.check', 'ebic') + '<span>Done editing</span>' : pic('ui.lock', 'ebic') + '<span>Edit players</span>'); eb.setAttribute('aria-pressed', editing ? 'true' : 'false'); eb.classList.toggle('on', editing);
    eb.style.display = A.Store.profiles().length ? '' : 'none';
    $('#whoHint').textContent = editing ? 'Grown-ups: pick a player to rename or delete, or press Done.' : '';
  }

  // what a player's save slot shows: levels, story, friends, next goal
  function saveInfo(p) {
    var C = A.Curriculum, cur = function (subj) { try { if (!C.list(subj).length) return ''; var sk = C.current(p, subj); return sk ? sk.name : 'All done!'; } catch (e) { return ''; } };
    var ST = A.Story, sd = ST.data(p), stopN = 0; Object.keys(sd.stops || {}).forEach(function (k) { var i = +k.split(':')[1]; if (sd.stops[k].passed && !sd.stops[k].placed && !ST.isSide(i)) stopN++; });
    var at = ST.STOPS[ST.unlockedTo(p)], story = sd.finished ? 'Story finished!' : stopN ? at.area.name + ' · ' + stopN + ' stops' : 'Story not started';
    var x = R.stats(p), g = null, m = cur('math') || '—', rd = cur('reading') || '—';
    return { math: m, reading: rd, story: story, friends: x.friends, friendsAll: x.friendsAll, goal: g,
      say: 'Math: ' + m + '. Reading: ' + rd + '. ' + story + '. ' + x.friends + ' friend' + (x.friends === 1 ? '' : 's') + '.' + (g ? ' ' + g.name + ', ' + g.have + ' of ' + g.need + '.' : '') };
  }
  // design1 weekly play-days goal; batch1: no longer shown anywhere (kept only so old callers do not break)
  function weekGoal(p) { var W = (R.CONFIG && R.CONFIG.weekly) || { days: 3 }, have = Math.min(R.weekDays ? R.weekDays(p) : (R.stats(p).weekDays || 0), W.days);
    return { id: 'week', icon: '📅', name: 'Play days this week', have: have, need: W.days, pct: Math.round(100 * have / W.days), done: have >= W.days }; }
  // Edit players (rename / delete) is behind the grown-up gate; delete asks the grown-up again
  function editPlayer(p) {
    A.Audio.sfx('tap'); A.UI.cardOpen = true;
    var ov = A.el('<div class="overlay on confirm editp" id="editP" role="dialog" aria-modal="true"><div class="card"><div class="art">' + B.forProfile(p, { expr: 'happy' }) + '</div>' +
      '<h2>Edit ' + A.esc(p.name) + '</h2><label class="nkl small" for="epName">Name</label><input id="epName" class="nkin" maxlength="16" autocomplete="off" spellcheck="false" value="' + A.esc(p.name) + '">' +
      '<div class="row2"><button class="bigbtn mint" data-save>✓ Save name</button><button class="bigbtn plain" data-done>Done</button></div>' +
      '<button class="pill dellink" data-del>Delete this player…</button></div></div>');
    document.body.appendChild(ov);
    var inp = ov.querySelector('#epName');
    function close(then) { document.removeEventListener('keydown', onKey, true); ov.remove(); A.UI.cardOpen = !!document.querySelector('.overlay.on'); if (then) then(); else { renderPlayers(); var f = A.$('#who .kid[data-id="' + p.id + '"]') || A.$('#who .kid'); if (f) f.focus({ preventScroll: true }); } }
    function saveName() { var nm = inp.value.trim().replace(/\s+/g, ' '); if (nm && nm !== p.name) { A.Store.rename(p.id, nm); A.UI.toast('Renamed to ' + nm); } close(); }
    function onKey(e) { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); saveName(); } }
    document.addEventListener('keydown', onKey, true);
    ov.querySelector('[data-save]').addEventListener('click', saveName);
    ov.querySelector('[data-done]').addEventListener('click', function () { close(); });
    ov.querySelector('[data-del]').addEventListener('click', function () { close(function () { askDelete(p); }); });
    setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 40);
  }
  function askDelete(p) {
    A.Audio.sfx('tap');
    A.UI.confirm({ title: 'Delete ' + p.name + '?', sub: p.name + "'s stars, stickers and progress will be gone from this device. This can't be undone. A grown-up needs to answer one more question.", art: '<div>' + B.forProfile(p, { expr: 'sad' }) + '</div>', yes: 'Delete for good', no: '✓ Keep ' + p.name, danger: true, yesSmall: true, cls: 'delconfirm' })
      .then(function (yes) { return yes ? A.UI.gate() : false; })
      .then(function (yes) {
        if (yes) { A.Store.remove(p.id); A.UI.toast(p.name + ' was deleted.'); if (!A.Store.profiles().length) editing = false; }
        renderPlayers(); var f = A.$('#who .kid'); if (f) f.focus({ preventScroll: true });
      });
  }
  /* ---------- new player: name, starting level, blob and color ---------- */
  var nk = { blob: 'mochi', color: 'classic', age: null, grade: null, byGrade: false, levels: {} };
  var START_COLORS = ['classic', 'berry', 'mint', 'sunny', 'sky', 'grape', 'cocoa']; // a new player picks one starting color for free
  function openNew() {
    $("#nkGrownupPanel").hidden = true; $("#nkGrownup").hidden = false;
    nk = { blob: A.pick(A.Store.STARTER_BLOBS), color: 'classic', age: null, grade: null, byGrade: false, levels: {} };
    $('#nkName').value = ''; renderNew(); show('newkid');
    function fx() { if (A.$('#newkid').classList.contains('on') && !A.Parent.isOpen()) $('#nkName').focus(); }
    setTimeout(fx, 60);
    if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(fx, 80); }, { once: true }); // first visit: the page finishing loading can drop focus
    A.Voice.say(['hub_new_player']);
  }
  function startingLevels() {
    const levels = {...nk.levels};
    for (const subject of ['math','reading']) {
      if (nk.grade && (!levels[subject] || levels[subject]==='auto')) levels[subject]=nk.grade;
    }
    return levels;
  }
  function hasStart() {
    const levels=startingLevels();
    return nk.age!=null || ['math','reading'].every(s=>levels[s] && levels[s]!=='auto');
  }
  function renderNew() {
    var nm = $('#nkName').value.trim();
    $('#nkPrev').innerHTML = B.svg({ blob: nk.blob, color: nk.color, expr: 'happy', hi: true }); $('#nkPrev').setAttribute('style', B.backdrop(nk.color)); $('#nkPrev').classList.add('bd'); $('#nkShow').textContent = nm || '?';
    function opts(box, items, kind) {
      box.innerHTML = '';
      items.forEach(function (it) {
        if (kind === 'blob' && A.Store.STARTER_BLOBS.indexOf(it.id) < 0) return;   // design1: no locked "???" friends to hint at
        if (false) {
          var lb = A.el('<button class="opt blocked" data-nav data-k="blob" data-v="' + it.id + '" aria-label="Locked friend"><span class="oa still">' + B.svg({ blob: it.id }) + '</span><span class="on2">???</span><span class="lock">🔒</span><span class="hintx">Master skills to meet</span></button>');
          lb.addEventListener('click', function () { lb.classList.remove('nudge'); void lb.offsetWidth; lb.classList.add('nudge'); A.Audio.sfx('locked'); A.Voice.say(['hub_locked_blob']); });
          box.appendChild(lb); return;
        }
        var sel = nk[kind] === it.id, art = kind === 'blob' ? B.svg({ blob: it.id }) : B.svg({ blob: nk.blob, color: it.id });
        var b = A.el('<button class="opt' + (sel ? ' sel' : '') + '" data-nav data-k="' + kind + '" data-v="' + it.id + '"><span class="oa still' + (kind === 'color' ? ' bd" style="' + B.backdrop(it.id) : '') + '">' + art + '</span><span class="on2">' + A.esc(it.name) + '</span></button>');
        b.addEventListener('click', function () { nk[kind] = it.id; A.Audio.sfx('pop'); renderNew(); A.Blobs.anim($('#nkPrev'), 'jump', 600);
          if (kind === 'blob') A.Voice.say(['hub_im', 'blob_' + it.id]); var f = A.$('#newkid .opt.sel[data-k="' + kind + '"]'); if (f) f.focus({ preventScroll: true }); });
        box.appendChild(b);
      });
    }
    opts($('#nkBlob'), B.CAST.filter(function (c) { return c.starter; }).concat(B.CAST.filter(function (c) { return !c.starter; }).slice(0, 2)), 'blob');
    opts($('#nkColor'), START_COLORS.map(function (id) { return B.colorById[id]; }), 'color');
    var lv = $('#nkLv'); if (lv && A.Levels) { lv.innerHTML = '';   // per-subject start levels (Auto = by age)
      [['math', 'Math'], ['reading', 'Reading'], ['concepts', 'Early Concepts']].forEach(function (x) {
        if (!A.Curriculum.list(x[0]).length) return;
        var cur = nk.levels[x[0]] || 'auto', opts = [['auto', 'Auto: ' + (nk.grade && x[0]!=='concepts' ? gradeLabel(nk.grade) : A.Levels.autoName({ age: nk.age }, x[0]))]].concat(A.Levels.gradeOptions(x[0])).concat(x[0] === 'concepts' ? [['off', 'Off']] : []);
        var sel = A.el('<label class="lvsel">' + x[1] + ' <select data-nav data-nklv="' + x[0] + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>');
        A.UI.tip(sel.querySelector('select'), { math: 'Where Math starts. Auto uses your age or grade.', reading: 'Where Reading starts. Auto uses your age or grade.', concepts: 'Colors and shapes. Auto picks by age, or turn them off.' }[x[0]], { name: x[1] + ' level' });
        sel.querySelector('select').addEventListener('change', function (e) { nk.levels[x[0]] = e.target.value; A.Audio.sfx('tap'); });
        lv.appendChild(sel);
      });
      $('#nkStart').textContent = 'Choose a starting grade for each subject or use Auto to follow your selection above.';
    }
    $('#findStart').disabled = nk.age != null && nk.age < 4;
    const ag = $('#nkAge');
    ag.replaceChildren();
    ag.classList.toggle('grades', nk.byGrade);
    $('#nkAgeLabel').textContent = nk.byGrade ? '2. Pick your grade' : '2. Pick your age';
    const help=$('#nkAgeHelp');
    help.classList.remove('needed');
    help.textContent = nk.age === 2 ? 'Start with Tap & Giggle.' :
      nk.age != null && nk.age < 5 ? 'Play at your own pace with no timer.' :
      hasStart() ? 'We’ll adjust the questions as you play.' :
      'Choose your age or grade to get started.';
    const choices=nk.byGrade ? A.Levels.GRADES.slice(0,5) : [2,3,4,5,6,7,8].map(a=>[a,a===8?'8+':String(a)]);
    for (const [value,label] of choices) {
      const selected=(nk.byGrade ? nk.grade : nk.age)===value;
      const button=A.el('<button type="button" class="agechip" data-nav></button>');
      button.classList.toggle('sel',selected);
      button.textContent=label;
      button.setAttribute('aria-pressed',String(selected));
      const name=nk.byGrade ? gradeLabel(value) : 'Age '+(value===8?'8 and up':value);
      button.setAttribute('aria-label',name);
      button.onclick=()=>{
        nk.age=nk.byGrade ? null : value;
        nk.grade=nk.byGrade ? value : null;
        A.Audio.sfx('tap');
        renderNew();
        ag.querySelector('.sel').focus({preventScroll:true});
      };
      ag.appendChild(button);
    }
    const change=A.el('<button type="button" class="agechip" data-nav></button>');
    change.textContent=nk.byGrade?'Age':'Grade';
    change.onclick=()=>{
      nk.byGrade=!nk.byGrade;
      nk.age=nk.grade=null;
      renderNew();
      ag.querySelector('button').focus();
    };
    ag.appendChild(change);
  }
  function gradeLabel(g) {
    return g==='pk'?'Pre-K':g==='k'?'Kindergarten':'Grade '+g;
  }
  function createNew() {
    var nm = $('#nkName').value.trim().replace(/\s+/g, ' ');
    if (!nm) { var i = $('#nkName'); i.classList.remove('nudge'); void i.offsetWidth; i.classList.add('nudge'); A.Audio.sfx('locked'); A.Voice.say(['hub_new_player']); i.focus(); return; }
    if (!hasStart()) {
      const help=$('#nkAgeHelp');
      help.textContent=nk.byGrade?'Pick a grade before you play.':'Pick an age or choose Grade before you play.';
      help.classList.add('needed');
      $('#nkAge').scrollIntoView({block:'center'});
      $('#nkAge button').focus({preventScroll:true});
      return;
    }
    var p = A.Store.add(nm, nk.blob); p.color = nk.color; if (nk.color !== 'classic') p.unlocks.colors[nk.color] = Date.now(); p.age = nk.age; p.levels = startingLevels(); p.flags.madeByKid = true; A.Store.startByAge(p);
    A.Store.setActive(p.id); A.Store.save(); A.Audio.sfx('unlock');
    goHome(); A.UI.rain(30); A.Voice.say(homeSay(p, greet(p, 'hub_welcome', ['hub_welcome'])));
  }
  $('#nkName').addEventListener('input', function () { $('#nkShow').textContent = $('#nkName').value.trim() || '?'; });
  $('#nkName').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); var f = A.$('#nkAge button') || A.$('#nkBlob .opt.sel') || A.$('#nkBlob .opt'); if (f) f.focus(); } e.stopPropagation(); if (e.key === 'Escape') go('players'); });
  $('#nkGo').addEventListener('click', createNew);
  $('#nkBack').addEventListener('click', function () { A.Audio.sfx('tap'); go('players'); });
  $('#editKids').addEventListener('click', function () {
    A.Audio.sfx('tap');
    function apply(on) { editing = on; renderPlayers(); var f = on ? A.$('#who .kid') : (A.$('#playBtn') || A.$('#who .kid')); if (f) f.focus({ preventScroll: true }); }
    if (editing) return apply(false);
    A.UI.gate().then(function (ok) { if (ok) apply(true); else { var e = $('#editKids'); if (e) e.focus({ preventScroll: true }); } });   // grown-ups only
  });

  /* ---------- homescreen-1209 (locked by the grown-up, option B layout + option A's coloring tile) ----------
     Older-kid Free Play: a soft white left column holds a big star card ("My stars") and the three collection buttons, stacked, each with
     bigger art and a short second line; the games fill the right side, 5 columns x 3 rows, all on screen (css/hub.css "homescreen-1209").
     Toddler view: the star chip stays in the top bar and the buttons stay in the bottom row, with their old art and names (unchanged). */
  var HOME_BTN = {
    stickBtn: { kid: ['My stickers', 'Stickers you won'], tod: 'Sticker Book', bg: '#fff4dd' },
    closetBtn: { kid: ['Dress up', 'Pick a friend<br>& hat'], tod: 'Dress Up', bg: '#ffeef4' },
    friendsBtn: { kid: ['My friends', 'Friends you met'], tod: 'Friends', bg: '#eef8e6' }
  };
  var STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  function friendArt(id, sil) { return '<img class="hf' + (sil ? ' hsil' : '') + '" src="' + B.art(id, 'happy', 256) + '" alt="" draggable="false">'; }
  // "Friends you met": two friends this player has met, plus a grey silhouette standing for friends still to meet.
  // design1: a locked friend's picture is never shown, not even as a silhouette, so the grey shape is drawn from a friend already met.
  function friendTrio(p) {
    var ids = A.Store.STARTER_BLOBS.concat(B.ORDER || []), met = [];
    ((A.FoodData && A.FoodData.garden) || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    ids.forEach(function (id) { if (B.byId[id] && met.indexOf(id) < 0 && R.unlocked(p, 'blob', id)) met.push(id); });
    if (met.indexOf(p.blob) < 0 && B.byId[p.blob]) met.push(p.blob);
    var others = met.filter(function (id) { return id !== p.blob; }), two = others.slice(0, 2);
    if (two.length < 2) two.push(p.blob);
    var sil = others[2] || others[0] || p.blob;
    return friendArt(two[0], false).replace('class="hf', 'class="hf hf1') + friendArt(two[1] || two[0], false).replace('class="hf', 'class="hf hf2') + friendArt(sil, true).replace('class="hf', 'class="hf hf3');
  }
  function dressHat(p) {
    var o = p.outfit && B.outfitById && B.outfitById[p.outfit];
    if (o && o.hat) return o.id;
    return (B.HATS || []).some(function (h) { return h.id === 'wizard'; }) ? 'wizard' : 'bow';
  }
  function homeLayout(tod) {
    var g = $('#games'), side = $('#fpSide'), top = g.querySelector('.topbar'), sc = g.querySelector('.starchip'), acts = g.querySelector('.actions'), tiles = $('#tiles');
    g.classList.toggle('fpb', !tod);
    if (tod) {
      if (sc.parentNode !== top) top.insertBefore(sc, $('#goal'));
      if (acts.parentNode !== g || acts.previousElementSibling !== tiles) g.insertBefore(acts, tiles.nextSibling);
      side.hidden = true;
      sc.innerHTML = STAR_SVG + '<span id="meStars">' + me.stars + '</span>'; sc.setAttribute('aria-label', me.stars + (me.stars === 1 ? ' star' : ' stars') + '. Tap to see how far you have come');
    } else {
      if (sc.parentNode !== side) side.appendChild(sc);
      if (acts.parentNode !== side) side.appendChild(acts);
      side.hidden = false;
      sc.innerHTML = '<img class="hstar" src="art/coloring/toolbar/star_256.png" alt="" draggable="false"><span class="hst"><b id="meStars">' + me.stars + '</b><small>My stars</small></span>';
      sc.setAttribute('aria-label', me.stars + (me.stars === 1 ? ' star' : ' stars') + '. Tap to see how far you have come');
    }
    wireStars();
    Object.keys(HOME_BTN).forEach(function (id) {
      var b = $('#' + id), L = HOME_BTN[id], ic = b.querySelector('.ic'), dot = b.querySelector('.bkdot');
      b.textContent = ''; b.appendChild(ic); ic.setAttribute('style', 'background:' + L.bg);
      if (tod) b.appendChild(document.createTextNode(L.tod));
      else b.appendChild(A.el('<span class="hlab"><b>' + L.kid[0] + '</b><small>' + L.kid[1] + '</small></span>'));
      if (dot) b.appendChild(dot);
      b._say = [{ text: tod ? L.tod : L.kid[0] }];
    });
    if (tod) {
      $('#stickIc').innerHTML = '<img src="art/stickerbook/toast_1x.webp" alt="" draggable="false">';
      $('#closetIc').innerHTML = B.svg({ blob: me.blob, color: me.color, outfit: 'bow' });
      $('#friendsIc').innerHTML = B.svg({ blob: 'strawberry', expr: 'happy' });   // design1: a starter friend (Mochi is still to meet)
    } else {
      $('#stickIc').innerHTML = '<img class="hbook" src="art/stickerbook/toast_1x.webp" alt="" draggable="false"><img class="hstk" src="art/coloring/stickers/star_256.png" alt="" draggable="false">';
      $('#closetIc').innerHTML = '<span class="hdress">' + B.svg({ blob: me.blob, color: me.color, outfit: dressHat(me), expr: 'happy' }) + '</span>';
      $('#friendsIc').innerHTML = friendTrio(me);
    }
  }
  /* ---------- My Stars bubble (progress-1213, design: _plans/progress-memory-design.md, approved by the owner) ----------
     Tapping the star card (or the star chip) opens a bubble: the star total, a wrapped gift with a "?" and a bar filling toward the
     next friend (the friend is never named or shown), and "How far you've come": one row per game the player has played, with the
     best step reached (it never goes backward). Tapping a row or the gift says it out loud; the speaker button reads the whole bubble.
     Nothing is earned or changed by opening it. Close: the X, a tap outside, or Esc. Reads aloud on open. */
  var SB_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/></svg>';
  var SB_SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2v5.6h3.8l4.8 4V5.2l-4.8 4z" fill="#fff"/><path d="M15.6 8.6a4.6 4.6 0 010 6.8M18.2 6a8.3 8.3 0 010 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  function sbViz(r) {
    if (r.dots) { var h = ''; for (var i = 0; i < r.dots; i++) h += '<i class="sb-dot' + (i < r.at && i !== r.cur ? ' on' : '') + (i === r.cur ? ' cur' : '') + '"></i>'; return '<span class="sb-dots" aria-hidden="true">' + h + '</span>'; }
    if (r.bar != null) return '<span class="sb-bar" aria-hidden="true"><i style="width:' + Math.max(6, Math.min(100, Math.round(r.bar * 100))) + '%"></i></span>';
    return '';
  }
  function sbRowSay(r) { return r.name + (r.label ? ': ' + r.label + '.' : '.'); }
  function openStars() {
    var p = A.Store.active(); if (!p || document.querySelector('.overlay.starbub')) return;
    var P = A.Progress, tod = !!(A.toddler && A.toddler(p)), rows = P ? P.summary(p) : [], nf = P ? P.nextFriend(p) : null, n = p.stars || 0;
    var starTxt = n === 1 ? 'You have 1 star!' : 'You have ' + n + ' stars!';
    var giftTxt = nf ? nf.hint : 'You met every friend!';
    var html = '<div class="overlay on starbub' + (tod ? ' sb-tod' : '') + '" role="dialog" aria-modal="true" aria-label="My stars"><div class="card sb-card">' +
      '<button class="sb-x" data-sbx aria-label="Close">' + SB_X + '</button>' +
      '<div class="sb-head"><div class="sb-top"><img class="sb-star" src="art/coloring/toolbar/star_256.png" alt="" draggable="false"><div class="sb-num"><b>' + n + '</b><small>' + (n === 1 ? 'star earned' : 'stars earned') + '</small></div>' +
      '<button class="sb-say" data-sbsay aria-label="Read it to me">' + SB_SPK + '</button></div>' +
      '<button class="sb-next" data-sbgift aria-label="' + A.esc(giftTxt) + '"><span class="sb-gift"><img src="art/coloring/stickers/gift_box_256.png" alt="" draggable="false"><b aria-hidden="true">?</b></span>' +
      '<span class="sb-nx"><span class="sb-nt">' + A.esc(giftTxt) + '</span>' + (nf ? '<span class="sb-bar big" aria-hidden="true"><i style="width:' + Math.max(6, nf.pct) + '%"></i></span>' : '') + '</span></button></div>';
    if (!tod || rows.length) {
      html += '<div class="sb-body"><h3>How far you&rsquo;ve come</h3>';
      if (rows.length) html += '<div class="sb-rows">' + rows.map(function (r, i) { return '<button class="sb-row" data-sbrow="' + i + '" aria-label="' + A.esc(sbRowSay(r)) + '"><span class="sb-nm">' + A.esc(r.name) + '</span><span class="sb-lb">' + A.esc(r.label || '') + '</span>' + sbViz(r) + '</button>'; }).join('') + '</div>';
      else html += '<p class="sb-empty">Play a game to start your trail!</p>';
      html += '</div>';
    }
    html += '</div></div>';
    var ov = A.el(html); document.body.appendChild(ov); A.UI.cardOpen = true; var t0 = Date.now();
    var say = function (parts, tapped) { try { A.Voice.say(parts, tapped ? { picked: true, bubble: false } : { kind: 'prompt', bubble: false }); } catch (e) {} };
    function close() { if (Date.now() - t0 < 250 || !ov.parentNode) return; document.removeEventListener('keydown', onKey, true); try { A.Voice.stop(); } catch (e) {} ov.remove(); A.UI.cardOpen = !!document.querySelector('.overlay.on'); A.Audio.sfx('tap'); var sc = $('.screen.on .starchip'); if (sc) try { sc.focus({ preventScroll: true }); } catch (e) {} }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }
    document.addEventListener('keydown', onKey, true);
    // a tap outside the card closes it: on the dimmed overlay, or on the letterbox around the scaled stage (js/core/stage.js)
    function onOut(e) { if (!ov.parentNode) { document.removeEventListener('click', onOut, true); return; } if (Date.now() - t0 < 250) return; if (e.target.closest && e.target.closest('.sb-card')) return; e.stopPropagation(); e.preventDefault(); close(); if (!ov.parentNode) document.removeEventListener('click', onOut, true); }
    document.addEventListener('click', onOut, true);
    A.UI.onTap(ov.querySelector('[data-sbx]'), close);
    A.UI.onTap(ov.querySelector('[data-sbsay]'), function () { A.Audio.sfx('pop'); say([{ text: starTxt }, { text: giftTxt }].concat(rows.map(function (r) { return { text: sbRowSay(r) }; })), true); });
    A.UI.onTap(ov.querySelector('[data-sbgift]'), function () { var g = ov.querySelector('.sb-gift'); g.classList.remove('wig'); void g.offsetWidth; g.classList.add('wig'); say([{ text: giftTxt }], true); });
    A.$$('[data-sbrow]', ov).forEach(function (b) { A.UI.onTap(b, function () { var r = rows[+b.getAttribute('data-sbrow')]; if (r) say([{ text: sbRowSay(r) }], true); }); });
    A.Audio.sfx('pop');
    say([{ text: starTxt }, { text: giftTxt }], false);
    setTimeout(function () { try { ov.querySelector('[data-sbx]').focus({ preventScroll: true }); } catch (e) {} }, 30);
    return ov;
  }
  function wireStars() {
    A.$$('.starchip').forEach(function (sc) {
      if (sc._sbWired) return; sc._sbWired = true;
      sc.setAttribute('role', 'button'); sc.setAttribute('tabindex', '0'); sc.setAttribute('data-nav', ''); sc.classList.add('sb-open');
      A.UI.onTap(sc, function () { openStars(); });
      sc.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); openStars(); } });
    });
  }
  A.StarsBubble = { open: openStars, wire: wireStars };
  function renderGames() {
    me = A.Store.active(); if (!me) return go('players');
    $('#meAv').innerHTML = B.forProfile(me, { expr: B.moment(me.blob, 'greet', 'idle') }); B.preload(me.blob); $('#meAv').setAttribute('style', B.backdrop(me.color)); $('#meAv').classList.add('bd'); setHi($('#meHi'), me.name); $('#meStars').textContent = me.stars;
    // design1 (2026-10-22): no "Next friend" / "Next prize" bars (unlocks are a surprise). Only the weekly play-days goal stays.
    // batch1 (plan P1): the weekly play-days bar is gone too (a days-per-week target is pressure); no goal bars at all
    var gl = $('#goal'), lg = weekGoal(me), ng = $('#nextGoal');
    if (ng) { ng.innerHTML = ''; ng.style.display = 'none'; }
    if (false) { ng.innerHTML = '<div class="ngrow lg" aria-label="' + A.esc(lg.name) + ', ' + lg.have + ' of ' + lg.need + '"><span class="gi gic">' + lg.icon + '</span><span><span class="gt">' + A.esc(lg.name) + ' (' + lg.have + '/' + lg.need + ')</span><div class="gb"><i style="width:' + lg.pct + '%"></i></div></span></div>';
      var lgr = ng.querySelector('.lg'); if (lgr) { lgr.setAttribute('tabindex', '-1'); A.UI.tip(lgr, lg.done ? 'You played ' + lg.need + ' days this week. Hooray!' : 'Days you played this week: ' + lg.have + ' of ' + lg.need + '.', { label: false }); } }
    if (gl) { gl.innerHTML = ''; gl.style.display = 'none'; }
    var tiles = $('#tiles'); tiles.innerHTML = '';
    // toddler mode (age 2, or the grown-up setting): Tiny Picnic is the big first tile; grade-level games are tucked away
    var tod = A.toddler(me); $('#games').classList.toggle('toddler', tod); tiles.classList.toggle('toddler', tod);
    GAMES.filter(function (gm) { return tod ? gm.toddler || gm.all || gm.id === 'room' : !gm.toddler; }).forEach(function (gm) {
      var t = A.el('<button class="tile ' + gm.cls + (tod && gm.toddler ? ' big' : '') + (gm.ready ? '' : ' soon') + '" data-nav data-game="' + gm.id + '"><div class="scene">' + scene(gm, me) + '</div>' +
        (gm.ready ? '<span class="play">Play<i class="pp-tri" aria-hidden="true"></i></span>' : '<span class="ribbon">COMING SOON</span>') + '<span class="tn">' + gm.name + '</span><span class="tsub">' + gm.sub + '</span></button>');
      A.UI.onTap(t, function () {
        if (gm.ready) {
          if (launchTimer) return;
          A.Audio.sfx('pop'); A.Voice.say(gm.voice);
          launch(function () {
            if (!t.isConnected || !$('#games').classList.contains('on') || A.Store.active()?.id !== me.id) return;
            try { sessionStorage.setItem('picnic.return.' + me.id, gm.id); } catch (_) {}
            location.href = gm.href;
          });
        }
        else { t.classList.remove('nudge'); void t.offsetWidth; t.classList.add('nudge'); A.Audio.sfx('locked'); A.Voice.say(gm.voice); }
      });
      t._say = gm.ready ? gm.say : [{ text: gm.name + ', coming soon' }];
      A.UI.tip(t, gm.tip, { name: gm.name });
      tiles.appendChild(t);
    });
    if (A.Book) { A.Book.check(me); A.Store.save(); }
    if (!tod && A.makeTenTile) tiles.appendChild(A.makeTenTile());
    if (!tod && A.wordTile) tiles.appendChild(A.wordTile());
    if (!tod && A.Third) {
      var thirdTile = A.Third.tile(me);
      if (me.age >= 8 || (me.levels && (me.levels.math === "3" || me.levels.reading === "3"))) tiles.prepend(thirdTile);
      else tiles.appendChild(thirdTile);
    }
    function hostTile(id,blob,sign,label,description) {
      const tile=tiles.querySelector(id);
      if(!tile) return;
      const art=tile.querySelector('.scene');
      art.classList.add('palScene');
      art.setAttribute('aria-hidden','true');
      art.innerHTML='<span class="host">'+B.svg({blob,expr:'happy'})+'</span><strong>'+sign+'</strong>';
      tile.querySelector('.play').textContent='Practice';
      tile.querySelector('.tn').textContent=label;
      tile.querySelector('.tsub').textContent=description;
      tile._say=[{text:label+'. '+description}];
    }
    hostTile('#tenTile','strawberry','3 + 4','Math Picnic','Pack baskets with Jammy');
    hostTile('#wordTile','apple','s · at','Word Picnic','Build words with Crisp');
    hostTile('#thirdTile','corn','3','Grade 3 Trails','Explore math and reading with Niblet');

    homeLayout(tod);
    if (A.BookUI) A.BookUI.updateDot();
    // play-time limit / stretch break: the hub is always a safe stopping point (between rounds)
    if (A.PlayTime) hubCheckpoint(0);
  }
  function hubCheckpoint(n) {   // waits for any open card (e.g. today's prizes) to close first
    clearTimeout(hubCheckpoint.t);
    hubCheckpoint.t = setTimeout(function () {
      if (!(A.$('#games').classList.contains('on') || A.$('#mode').classList.contains('on')) || A.PlayTime.showing()) return;
      if ((A.UI.cardOpen || A.Parent.isOpen() || A.$('#gate')) && n < 60) return hubCheckpoint(n + 1);
      A.PlayTime.checkpoint({ home: function () { A.$$('.ptcard').forEach(function (x) { x.remove(); }); A.UI.cardOpen = false; go('players'); } });
    }, n ? 700 : 400);
  }

  function renderStickers() {
    me = A.Store.active(); if (!me) return go('players');
    A.BookUI.render(me);
  }

  function renderCloset() {
    me = A.Store.active(); if (!me) return go('players');
    if ((B.outfitById[me.outfit] || {}).held) { me.held = me.outfit; me.outfit = 'none'; A.Store.save(); } // the bow/sweatband became held items
    var c = B.byId[me.blob] || B.CAST[0];
    $('#prevBig').innerHTML = B.forProfile(me, { hi: true }); $('#prevBig').setAttribute('style', B.backdrop(me.color)); $('#prevBig').classList.add('bd'); $('#prevName').textContent = c.name; $('#prevLooks').textContent = c.personality;
    showClosetHi(closetHiName);
    function opt(box, items, kind) {
      box.innerHTML = '';
      items.forEach(function (it) {
        var bl = kind === 'blob' && !R.unlocked(me, 'blob', it.id);
        var uk = kind === 'held' ? 'outfit' : kind; // held items are outfit unlocks (same ids, stars and pacing)
        var locked = bl || (kind !== 'blob' && !R.unlocked(me, uk, it.id)), cost = uk === 'outfit' ? R.OUTFIT_COST[it.id] : R.COLOR_COST[it.id];
        var earn = locked && uk === 'outfit' && R.OUTFIT_EARN && R.OUTFIT_EARN[it.id] ? R.earnHint(me, it.id) : '';   // earn-rule hat/item: plain hint
        var sel = (kind === 'blob' ? me.blob : kind === 'color' ? me.color : kind === 'held' ? me.held || 'none' : me.outfit) === it.id;
        if ((bl || locked) && !sel) return;   // design1: Dress Up shows only friends and things already earned (no "???", prices or hints)
        var art = kind === 'blob' ? B.svg({ blob: it.id, color: 'classic', outfit: 'none' }) : kind === 'color' ? B.svg({ blob: me.blob, color: it.id })
          : kind === 'held' ? B.svg({ blob: me.blob, color: me.color, held: it.id, balloon: me.balloon, heldZoom: ['balloon', 'kite', 'umbrella', 'net'].indexOf(it.id) >= 0 ? 1.3 : 1.6 })   // Dress Up tiles: the item drawn bigger (grows from the paw) so it reads at tile size
          : B.svg({ blob: me.blob, color: me.color, outfit: it.id });
        var b = bl ? A.el('<button class="opt blocked" data-nav data-v="' + it.id + '" aria-label="' + A.esc(it.name) + ', locked. ' + A.esc(R.charHint(me, it.id)) + '"><span class="oa still">' + art + '</span><span class="on2">???</span><span class="lock">🔒</span><span class="hintx">' + A.esc(R.charHint(me, it.id)) + '</span></button>')
          : earn ? A.el('<button class="opt locked earn" data-nav data-v="' + it.id + '" aria-label="' + A.esc(it.name) + ', locked. ' + A.esc(earn) + '"><span class="oa still">' + art + '</span><span class="on2">' + A.esc(it.name) + '</span><span class="lock">🔒</span><span class="hintx">' + A.esc(R.earnShort ? R.earnShort(me, it.id) : earn) + '</span></button>')
          : A.el('<button class="opt' + (sel ? ' sel' : '') + (locked ? ' locked' : '') + '" data-nav data-v="' + it.id + '"' + (locked ? ' aria-label="' + A.esc(it.name) + ', ' + cost + ' stars"' : '') + '><span class="oa still' + (kind === 'color' ? ' bd" style="' + B.backdrop(it.id) : '') + '">' + art + '</span><span class="on2">' + A.esc(it.name) + '</span>' + (locked ? '<span class="lock">⭐ ' + cost + '</span>' : '') + '</button>');
        b.addEventListener('click', function () {
          if (bl) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); A.Audio.sfx('locked'); A.Voice.say(['hub_locked_blob']); A.UI.toast('🔒 ' + R.charHint(me, it.id)); return; }
          if (earn) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); A.Audio.sfx('locked'); A.Voice.say([{ id: 'ow_' + it.id + '_hint', text: R.earnHint({ stars: 0, days: {}, skills: {}, unlocks: { outfits: {}, colors: {}, blobs: {} }, story: { stops: {}, challenges: {} } }, it.id) }]); A.UI.toast('🔒 ' + earn); return; }
          if (locked) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); A.Audio.sfx('locked');
            var short = Math.max(1, (cost || 0) - me.stars);   // how many more stars (stars are never spent; the prize opens at that total)
            A.Voice.say(cost ? ['hub_you_need', short, short === 1 ? 'hub_more_star' : 'hub_more_stars'] : ['hub_locked']); if (cost) A.UI.toast('⭐ ' + short + ' more star' + (short === 1 ? '' : 's') + ' to go!'); return; }
          if (kind === 'blob') { var wasBlob = me.blob; me.blob = it.id; closetHiName = it.name; if (A.Story2 && A.Story2.switchHero) A.Story2.switchHero(me, it.id); if (A.Friends && A.Friends.dropSelfNews) A.Friends.dropSelfNews(me, wasBlob); }
          else if (kind === 'color') me.color = it.id; else if (kind === 'held') me.held = it.id; else me.outfit = it.id;
          me.flags.dressed = true; A.Store.save(); A.Audio.sfx('pop');
          renderCloset(); A.Blobs.anim($('#prevBig'), 'jump', 600);
          A.Voice.say(kind === 'blob' ? ['hub_im', 'blob_' + it.id] : (kind === 'outfit' || kind === 'held') && it.id !== 'none' ? ['ow_' + it.id] : ['hub_looking_good']);
          var f = A.$('#closet .opt.sel[data-k="' + kind + '"]'); if (f) f.focus({ preventScroll: true });
        });
        b.dataset.k = kind;
        box.appendChild(b);
      });
    }
    opt($('#optBlob'), B.CAST, 'blob');
    opt($('#optColor'), B.COLORS, 'color');
    opt($('#optOutfit'), B.HATS, 'outfit');
    opt($('#optHeld'), B.HELD, 'held');
    // balloon colour choices: shown while the balloon is held (free once the balloon is earned)
    var bc = $('#optBalloon'), holdingBalloon = me.held === 'bow' && R.unlocked(me, 'outfit', 'bow');
    $('#rackBalloon').hidden = !holdingBalloon; bc.innerHTML = '';
    if (holdingBalloon) (B.BALLOON_COLORS || []).forEach(function (bcol) {
      var sel = (me.balloon || 'red') === bcol.id, src = B.wearUrl('held', bcol.id === 'red' ? 'balloon' : 'balloon_' + bcol.id, 256);
      var b = A.el('<button class="opt bcol' + (sel ? ' sel' : '') + '" data-nav data-k="balloon" data-v="' + bcol.id + '" aria-label="' + A.esc(bcol.name) + ' balloon"><span class="oa still"><img src="' + src + '" alt="" draggable="false"></span><span class="on2">' + A.esc(bcol.name) + '</span></button>');
      b.addEventListener('click', function () {
        me.balloon = bcol.id === 'red' ? undefined : bcol.id; if (!me.balloon) delete me.balloon; me.flags.dressed = true; A.Store.save(); A.Audio.sfx('pop');
        renderCloset(); A.Blobs.anim($('#prevBig'), 'jump', 600); A.Voice.say(['ow_bow']);
        var f = A.$('#closet .opt.sel[data-k="balloon"]'); if (f) f.focus({ preventScroll: true });
      });
      bc.appendChild(b);
    });
  }

  /* ---------- friend collection: every food friend, with their bio (read aloud by the browser voice) ---------- */
  function bioText(c) { return c.name + '! ' + c.personality + ' Favorite thing: ' + c.favorite + '. ' + c.name + ' says: ' + c.catchphrase; }
  function renderFriends() {
    me = A.Store.active(); if (!me) return go('players');
    var ids = A.Store.STARTER_BLOBS.concat(B.ORDER || []);
    ((A.FoodData && A.FoodData.garden) || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    var got = ids.filter(function (id) { return R.unlocked(me, 'blob', id); }).length;
    // design1: only friends already met, and just a count (no total, no locked "???" cards or hints)
    $('#frTitle').textContent = me.name + "'s Picnic Pals"; $('#frCnt').textContent = got + ' friend' + (got === 1 ? '' : 's');
    var box = $('#frCards'); box.innerHTML = '';
    ids.forEach(function (id) {
      var c = B.byId[id]; if (!c) return; var has = R.unlocked(me, 'blob', id), hint = ''; if (!has) return;
      var d = A.el('<button class="frcard' + (has ? ' got' : ' locked') + '" data-nav data-id="' + id + '" aria-label="' + A.esc(has ? c.name + '. ' + c.personality : 'Locked friend. ' + hint) + '">' +
        (has || !R.lockedArt(id) ? '<span class="fa' + (has ? '' : ' sil') + '">' + B.svg({ blob: id, expr: has ? 'happy' : 'idle' }) + '</span>'
          : '<span class="fa lockart"><img src="' + R.lockedArt(id) + '" alt="" draggable="false"></span>') +   // basket-badge silhouette (art/theme/unlock)
        '<span class="fn">' + (has ? A.esc(c.name) : '???') + '</span>' +
        (has ? '<span class="fb">' + A.esc(c.personality) + '</span><span class="ff">💛 ' + A.esc(c.favorite) + '</span><span class="fq">' + A.esc(c.catchphrase) + '</span><span class="fs" aria-hidden="true">🔊</span>'
          : '<span class="fb">🔒 ' + A.esc(hint || 'Keep learning to meet this friend!') + '</span>') + '</button>');
      d.addEventListener('click', function () {
        if (!has) { d.classList.remove('nudge'); void d.offsetWidth; d.classList.add('nudge'); A.Audio.sfx('locked'); A.Voice.say(['hub_locked_blob']); return; }
        A.Audio.sfx('pop'); A.Blobs.anim(d.querySelector('.fa'), 'jump', 600); A.Voice.say([{ text: bioText(c) }]);
      });
      box.appendChild(d);
    });
  }

  /* ---------- v2p1a: Story or Free Play (the first choice after picking a player) ----------
     Story opens the Picnic Island map (Picnic Munch's story mode); Free Play opens the game picker. Toddlers (Tiny Picnic)
     never see the story map, so they go straight to their game picker. */
  function wantsMode(p) { return !!p && !A.toddler(p); }
  function goHome() { var p = A.Store.active(); go(wantsMode(p) ? 'mode' : 'games'); }
  function homeSay(p, parts) { return wantsMode(p) ? [].concat(parts || [], ['menu_story', 'menu_free']) : parts; }
  function renderMode() {
    me = A.Store.active(); if (!me) return go('players');
    if (!wantsMode(me)) return go('games');
    $('#modeBook').hidden=!Object.keys(me.stickers||{}).length && !Object.keys(me.book?.got||{}).length;
    $('#modeAv').innerHTML = B.forProfile(me, { expr: B.moment(me.blob, 'greet', 'idle') }); B.preload(me.blob); $('#modeAv').setAttribute('style', B.backdrop(me.color)); $('#modeAv').classList.add('bd'); setHi($('#modeHi'), me.name); $('#modeStars').textContent = me.stars; wireStars();
    var ST = A.Story, R = ST.run(me), sd = ST.data(me), sub = $('#modeStorySub');
    sub.textContent = sd.finished ? 'You finished it! Play again' : (R.stop ? 'Stop ' + (Math.min(R.stop, ST.mainCount() - 1) + 1) + ' on ' + ST.WORLD : ST.WORLD + ' adventure');
  }
  $('#modeStory')._say = ['menu_story']; $('#modeFree')._say = ['menu_free'];
  A.UI.tip($('#modeStory'), 'Follow the map from stop to stop on a picnic journey.', { name: 'Story' });
  A.UI.tip($('#modeFree'), 'Choose Chomp Champ, Snack Slugger, Picnic Spot or another game.', { name: 'Free Play' });
  $('#modeStory').addEventListener('click', function () {
    if (launchTimer) return;
    A.Blobs.anim($('#modeStory'), 'jump', 600);
    A.Audio.sfx('pop'); A.Voice.say(['menu_story']); A.Store.save();
    $('#mode').classList.add('departing');
    launch(function () { location.href = 'games/munch/index.html?mode=story&welcome=1'; });
  });
  window.addEventListener('pageshow',()=>$('#mode').classList.remove('departing'));
  $('#modeFree').addEventListener('click', function () { A.Blobs.anim($('#modeFree'), 'jump', 600); A.Audio.sfx('pop'); A.Voice.say(['menu_free']); go('games'); });
  $('#modeBack').addEventListener('click', function () { A.Audio.sfx('tap'); go('players'); A.Voice.say(['hub_whos_playing']); });
  $('#modeMe').addEventListener('click', function () { A.Audio.sfx('tap'); go('players'); A.Voice.say(['hub_whos_playing']); });
  $('#gamesBack').addEventListener('click', function () { A.Audio.sfx('tap'); var p = A.Store.active(); if (wantsMode(p)) go('mode'); else { go('players'); A.Voice.say(['hub_whos_playing']); } });
  $('#modeBack')._say = [{ text: 'Back' }]; $('#gamesBack')._say = [{ text: 'Back' }]; $('#modeMe')._say = [{ text: 'Switch player' }];

  function go(id) {
    if (id !== 'closet') closetHiName = null;
    if (id !== 'players') editing = false;
    if (id === 'friends') renderFriends();
    if (id === 'players') renderPlayers();
    if (id === 'games') renderGames();
    if (id === 'mode') renderMode();
    if (id === 'stickers') renderStickers();
    if (id === 'closet') renderCloset();
    show(id);
  }
  function leaveCloset() {
    // check rewards (e.g. the Dress Up sticker) when leaving dress-up
    var p = A.Store.active(); var items = p ? R.check(p) : []; A.Store.save();
    go('games'); if (items.length) R.celebrateSession(p).then(function () { go('games'); });   // already in the hub: show today's prizes now
  }

  $('#meBtn').addEventListener('click', function () { A.Audio.sfx('tap'); go('players'); A.Voice.say(['hub_whos_playing']); });
  $('#stickBtn')._say = [{ text: 'Sticker Book' }]; $('#closetBtn')._say = [{ text: 'Dress Up' }]; $('#friendsBtn')._say = [{ text: 'Friends' }]; $('#meBtn')._say = [{ text: 'Switch player' }];
  $('#editKids')._say = [{ text: 'Edit players. For grown-ups.' }];
  A.UI.tip($('#stickBtn'), 'See all the stickers you earned!', { name: 'Sticker Book' }); A.UI.tip($('#closetBtn'), 'Pick a friend, a color and fun things to wear.', { name: 'Dress Up' });
  A.UI.tip($('#friendsBtn'), 'Meet your food friends!', { name: 'Friends' }); A.UI.tip($('#meBtn'), 'Pick a different player.', { name: 'Switch player' });
  A.UI.tip($('#editKids'), 'For grown-ups: change a name or delete a player.', { name: 'Edit players' });
  let bookOrigin='games';
  $('#modeBook').onclick=()=>{
    bookOrigin='mode';
    A.Audio.sfx('pop');go('stickers');A.Voice.say(['hub_stickers']);
  };
  $('#stickBtn').addEventListener('click', function () { bookOrigin='games'; A.Audio.sfx('pop'); go('stickers'); A.Voice.say(['hub_stickers']); });
  $('#friendsBtn').addEventListener('click', function () { A.Audio.sfx('pop'); go('friends'); A.Voice.say(['rm_friends']); });
  // pickerB keyboard: Right from the Play button goes to the picked pal's tile (not to whichever tile is nearest); the other arrows keep the usual geometry
  $('#pickHero').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' || !e.target || e.target.id !== 'playBtn') return;
    var t = A.$('#who .kid.sel') || A.$('#who .kid'); if (!t) return;
    e.preventDefault(); e.stopPropagation(); t.focus({ preventScroll: true }); A.Audio.sfx('step');
  });
  $('#closetBtn').addEventListener('click', function () { A.Audio.sfx('pop'); go('closet'); A.Voice.say(['hub_closet']); });
  A.$$('[data-back]').forEach(function (b) { b.addEventListener('click', function () { A.Audio.sfx('tap'); if (A.$('#closet').classList.contains('on')) leaveCloset(); else go(A.$('#stickers').classList.contains('on')?bookOrigin:'games'); }); });
  document.addEventListener('keydown', function (e) {
    if (A.UI.cardOpen || A.Parent.isOpen() || A.$('#gate')) return;
    if (e.key === 'Escape' || e.key === 'Backspace') {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (A.$('#newkid').classList.contains('on')) go('players');
      else if (editing && A.$('#players').classList.contains('on')) { editing = false; renderPlayers(); }
      else if (A.$('#stickers').classList.contains('on')) go(bookOrigin);
      else if (A.$('#friends').classList.contains('on')) go('games');
      else if (A.$('#closet').classList.contains('on')) leaveCloset();
      else if (A.$('#games').classList.contains('on')) { if (wantsMode(A.Store.active())) go('mode'); else go('players'); }
      else if (A.$('#mode').classList.contains('on')) go('players');
    }
  });
  A.UI.arrowNav(function () { return A.$$('.screen.on [data-nav]'); });
  A.UI.gear({ onClose: function () { var cur = (A.$('.screen.on') || {}).id || 'players'; if (!A.Store.active() && cur !== 'players') cur = 'players'; go(cur); } });

  // back from a game: "Saved ✓", then today's prizes in one card (capped; extras wait for next session)
  function backFromGame() {
    var ref = document.referrer || '', fromGame = /\/games\//.test(ref) || /[?&]from=game/.test(location.search);
    var p = A.Store.active(); if (!fromGame || !p) return;
    A.Store.save(); setTimeout(function () { A.UI.toast('Saved ✓', 1800); var t = A.$$('.toast').slice(-1)[0]; if (t) t.classList.add('saved'); A.Voice.say(['rw_saved']); }, 250);
    setTimeout(function () { if (A.UI.cardOpen) return; R.celebrateSession(p).then(function (shown) { if (shown) go((A.$('.screen.on') || {}).id || 'games'); }); }, 1500);
  }
  window.__hubSession = function () { var p = A.Store.active(); return R.celebrateSession(p); };
  // first screen
  var h = (location.hash || '').slice(1);
  if (['mode', 'games', 'stickers', 'closet', 'friends'].indexOf(h) >= 0 && A.Store.active()) go(h);
  else if (!A.Store.profiles().length) { go('players'); openNew(); } // first visit: no players yet -> make one
  else go('players');
  window.__hub = { go: go, goHome: goHome, openNew: openNew, saveInfo: saveInfo };

  $("#findStart").addEventListener("click", function () {
    A.startingSkills(nk.levels, function (changes) {
      Object.assign(nk.levels, changes);
      renderNew();
    });
  });
  var nkGrown = document.getElementById('nkGrownup');
  if (nkGrown) {
    nkGrown.addEventListener('click', function () {
      A.Audio.sfx('tap');
      A.UI.gate().then(function (ok) {
        if (!ok) return;
        var pan = document.getElementById('nkGrownupPanel');
        nkGrown.hidden = true;
        if (pan) {
          pan.hidden = false;
          pan.scrollIntoView({block:'nearest'});
          pan.querySelector('button:enabled,select')?.focus({preventScroll:true});
        }
      });
    });
  }

  if (window.__brandBoot && __brandBoot.ready) __brandBoot.ready();

  backFromGame();
  A.Music.play('hub');
  $('#hubMusic').addEventListener('click', function () { A.Music.toggle(); hubMusic(); });
  function hubMusic() { $('#hubMusic').classList.toggle('off', A.Store.settings.music === false); }
  hubMusic();
})(window.Arcade);
