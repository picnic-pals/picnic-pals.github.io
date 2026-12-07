/* Picnic Pals — Garden art helpers. Anchors and visual bboxes from assets/garden/anchors.json. */
(function (A) {
  'use strict';
  var ROOT = A.ROOT || '../../';
  var DIR = ROOT + 'assets/garden/';
  var SCENE = ROOT + 'art/garden/';
  var ANCHORS = {
  "units": "1x stage px (multiply by 2 for -2x files)",
  "stage": {
    "landscape": [
      1024,
      640
    ]
  },
  "status": "locked",
  "option": "A-1205",
  "note": "Garden is sideways only (js/core/orient.js + stage lock). 8 slots, 4x2, from locked slots_A.json. Soil bounds from bg_A_landscape_soil_and_bed.json.",
  "seed_types": [
    "peapod",
    "potato",
    "tomato",
    "cherries",
    "pumpkin"
  ],
  "landscape": {
    "file": "bg_A_landscape.webp",
    "file_2x": "bg_A_landscape-2x.webp",
    "bed_bbox": [
      16,
      276,
      628,
      519.5
    ],
    "soil_top": 301.0,
    "soil_bottom": 468.5,
    "dirt_patch": {
      "bbox_xywh": [
        42.6,
        305.0,
        558.8,
        159.5
      ],
      "safe_drop_bbox_xyxy": [
        42.6,
        305.0,
        601.4,
        464.5
      ],
      "polygon": [
        [
          100.5,
          305.0
        ],
        [
          543.5,
          305.0
        ],
        [
          601.4,
          464.5
        ],
        [
          42.6,
          464.5
        ]
      ]
    },
    "col_spacing": 114.0,
    "row_spacing": 89,
    "drop_spots": [
      {
        "id": 1,
        "row": 0,
        "col": 0,
        "x": 150.8,
        "y": 355
      },
      {
        "id": 2,
        "row": 0,
        "col": 1,
        "x": 264.8,
        "y": 355
      },
      {
        "id": 3,
        "row": 0,
        "col": 2,
        "x": 378.9,
        "y": 355
      },
      {
        "id": 4,
        "row": 0,
        "col": 3,
        "x": 493.0,
        "y": 355
      },
      {
        "id": 5,
        "row": 1,
        "col": 0,
        "x": 150.8,
        "y": 444
      },
      {
        "id": 6,
        "row": 1,
        "col": 1,
        "x": 264.8,
        "y": 444
      },
      {
        "id": 7,
        "row": 1,
        "col": 2,
        "x": 378.9,
        "y": 444
      },
      {
        "id": 8,
        "row": 1,
        "col": 3,
        "x": 493.0,
        "y": 444
      }
    ],
    "friend": {
      "foot": [
        70,
        632
      ],
      "height": 108
    },
    "can": {
      "foot": [
        956,
        632
      ],
      "w": 86
    }
  }
};

  var BED_SPOTS = [
    { x: 335.2, y: 489.1, id: 1, row: 0, col: 0, name: 'back_left' },
    { x: 536.7, y: 504.4, id: 2, row: 0, col: 1, name: 'back_mid' },
    { x: 740.6, y: 522.6, id: 3, row: 0, col: 2, name: 'back_right' },
    { x: 264.0, y: 633.3, id: 4, row: 1, col: 0, name: 'front_left' },
    { x: 480.9, y: 653.0, id: 5, row: 1, col: 1, name: 'front_mid' },
    { x: 697.3, y: 669.2, id: 6, row: 1, col: 2, name: 'front_right' }
  ];
  var SHELF_SLOTS = [
    { index: 0, id: 'potato', x: 258.0, y: 760.0 },
    { index: 1, id: 'tomato', x: 396.0, y: 786.0 },
    { index: 2, id: 'pumpkin', x: 536.5, y: 812.0 },
    { index: 3, id: 'peapod', x: 679.0, y: 839.0 },
    { index: 4, id: 'cherries', x: 818.0, y: 836.0 }
  ];
  /* Opaque-body bbox in the 512 or 1024 canvas; packet foot is body bottom, not the contact shadow. */
  var BBOX = {
    soil_bed: [36, 331, 979, 992],
    seed_shelf: [40, 255, 975, 999],
    seed_packet_potato: [88, 28, 421, 484],
    seed_packet_tomato: [62, 28, 439, 484],
    seed_packet_pumpkin: [76, 28, 429, 484],
    seed_packet_peapod: [73, 28, 411, 481],
    seed_packet_cherries: [73, 28, 435, 489],
    watering_can_upright: [28, 146, 484, 483],
    watering_can_pour: [28, 99, 484, 478],
    water_stream: [155, 28, 357, 489],
    stage: [28, 28, 484, 489]
  };

  var STAGE_FILE = {
    seed: 'seed', sprout: 'sprout', small: 'small', grown: 'grown',
    peek: 'popout', popout: 'popout', hop: 'hop', wave: 'wave', pop: 'hop'
  };

  function src(name) { return DIR + name + '.webp'; }
  function packetSrc(id) { return SCENE + 'seedbag_' + id + '.webp'; }
  function packetSrc2x(id) { return SCENE + 'seedbag_' + id + '-2x.webp'; }
  function stageSrc(id, stage) {
    var file = STAGE_FILE[stage] || stage;
    return src('stage_' + id + '_' + file);
  }
  function bgSrc() { return SCENE + 'bg_A_landscape.webp'; }
  function bgSrc2x() { return SCENE + 'bg_A_landscape-2x.webp'; }
  function shadowSrc() { return SCENE + 'contact_shadow.webp'; }
  function pack() { return ANCHORS.landscape; }
  function stageSpots(land) { return pack(land).drop_spots; }
  function friendAnchor(land) { return pack(land).friend; }
  function dirtPatch(land) { return pack(land).dirt_patch; }

  function placeCanvas(el, canvas, bbox, destX, destY, destW) {
    var visW = bbox[2] - bbox[0], visH = bbox[3] - bbox[1];
    var scale = destW / visW;
    var img = canvas * scale;
    el.style.position = 'absolute';
    el.style.left = (destX - bbox[0] * scale) + 'px';
    el.style.top = (destY - bbox[1] * scale) + 'px';
    el.style.width = img + 'px';
    el.style.height = img + 'px';
    return { scale: scale, img: img, destW: destW, destH: visH * scale, left: destX - bbox[0] * scale, top: destY - bbox[1] * scale };
  }

  function canvasToScene(placed, cx, cy) {
    return { x: placed.left + cx * placed.scale, y: placed.top + cy * placed.scale };
  }

  A.GardenArt = {
    DIR: DIR,
    SCENE: SCENE,
    ANCHORS: ANCHORS,
    PACKET_SCALE: 0.36,
    /* Garden layout A (locked 12/5, card raised 12/5 evening): docks right of the bed, top just under the header row (y 90, was 262) so ask text stays readable on short phones; bottom stays at 566, clear of the can. Bags sit on the shelf bottom-left. Stage px, 1024x640. */
    CARD_LANDSCAPE: { x: 644, y: 90, w: 364, h: 476 },
    TRAY_LANDSCAPE: { left: 136, top: 527, w: 495, h: 113 },
    PLANT_SIZE: 76,
    SEED_ART: 72,
    SEED_TAP: 95,
    RING: { w: 80, h: 54, lift: 15 },
    CAN: ANCHORS.landscape.can,
    CANVAS: { sprite: 512, bed: 1024, shelf: 1024, landscape: [2048, 1280] },
    BED_SPOTS: BED_SPOTS,
    SHELF_SLOTS: SHELF_SLOTS,
    BBOX: BBOX,
    POUR_SPOUT: { x: 448.2, y: 288.8 },
    STREAM_TOP: { x: 256.0, y: 28.0 },
    PLAY_BAND: { x: 0, y: 640, w: 1080, h: 640 },
    CARD_BAND: { x: 0, y: 1280, w: 1080, h: 640 },
    src: src,
    packetSrc: packetSrc,
    packetSrc2x: packetSrc2x,
    stageSrc: stageSrc,
    bgSrc: bgSrc,
    bgSrc2x: bgSrc2x,
    shadowSrc: shadowSrc,
    pack: pack,
    stageSpots: stageSpots,
    friendAnchor: friendAnchor,
    dirtPatch: dirtPatch,
    placeCanvas: placeCanvas,
    canvasToScene: canvasToScene,
    packetFoot: function (id) {
      var b = BBOX['seed_packet_' + id] || [73, 28, 420, 484];
      return { x: (b[0] + b[2]) / 2, y: b[3] };
    },
    stageFoot: function () { return { x: 256, y: 489 }; }
  };
})(window.Arcade = window.Arcade || {});
