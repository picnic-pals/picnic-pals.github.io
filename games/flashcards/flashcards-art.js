/* Picnic Pals — Flash Cards art manifest. ONE place that says which file each picture is (locked by the owner 12/2, 09:03).
   Source: _incoming/flashcards/locked/ (README.md there says what each piece is). Copies live in art/flashcards/.
   To swap a picture, replace the file in art/flashcards/ with the same name (or change a name below). Nothing else needs to change.
   Answer cards and number-line hops are drawn in code in the Set B colours (Avatar's note), so they have no files here. */
(function (A) {
  'use strict';
  var FILES = {
    basketBack: 'basket_back.png', basketFront: 'basket_front.png', basketEmpty: 'basket_0.png',   // locked picnic-packer basket layers (512x384); the foods go between them
    tray: 'pick_tray.webp', sceneA: 'scene_pink.webp', sceneB: 'scene_blue.webp',                   // blanket pink and blue (the mint blanket is not used: low contrast)
    cardFront: 'flashcard_front.png', cardBack: 'flashcard_back.png',   /* title deck */
    picnicTable: 'flashcards_B_background.jpg', picnicTableCard: 'flashcards_B_card_frame_wood.png', sticker: 'picnic_sticker.png',
    tenFrame: 'ten/frame.png', dotRed: 'ten/dot_red.png', dotYellow: 'ten/dot_yellow.png'
  };
  // the basket picture is 1024x768 at full size: [centre x, bottom y, size] for the 6 fixed spots (pick 1..6), drawn in DRAW order (from pick_order: basket.py)
  var BASKET = { w: 1024, h: 768, spots: [[470, 472, 300], [680, 480, 230], [575, 440, 260], [300, 455, 270], [725, 445, 260], [600, 498, 200]], draw: [3, 4, 5, 1, 2, 6] };
  var TRAY = { w: 1000, h: 420, slots: [[185, 232], [500, 232], [815, 232]], d: 268 };
  var TEN = { w: 600, h: 300, cells: [[87.2, 87], [193.6, 87], [300, 87], [406.4, 87], [512.8, 87], [87.2, 205], [193.6, 205], [300, 205], [406.4, 205], [512.8, 205]], d: 77 };
  var SCENE = { w: 1600, h: 900, friendX: [470, 1130], feetY: [560, 720] };
  function root() { var r = A.ROOT || ''; if (r && r.charAt(r.length - 1) !== '/') r += '/'; return r + 'art/flashcards/'; }
  A.FlashArt = {
    FILES: FILES, BASKET: BASKET, TRAY: TRAY, TEN: TEN, SCENE: SCENE,
    src: function (key) { return root() + (FILES[key] || key); },
    food: function (id) { return root() + 'food/' + id + '.png'; },
    badge: function (n) { return root() + 'badge/' + n + '.png'; },
    friend: function (id, pose) { var r = A.ROOT || ''; if (r && r.charAt(r.length - 1) !== '/') r += '/'; return r + 'assets/picnic/friends/' + id + '/' + (pose || 'cheering') + '_256.webp'; }
  };
})(window.Arcade = window.Arcade || {});
