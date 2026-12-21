/* Picnic Pals — locked Story art set (Overview A Picnic Island, silhouettes, face-offs). Data from art/story; images live under arcade/art/story/. */
(function (A) {
  'use strict';
  var ROOT = (A.ROOT || '') + 'art/story/';
  var REGIONS = {"portrait":{"file":"overview_portrait.webp","size":[800,1440],"regions":{"meadow":{"center":[366,1310],"bbox":[80,1140,560,240],"bbox_xyxy":[80,1140,640,1380]},"lagoon":{"center":[394,1116],"bbox":[180,960,480,184],"bbox_xyxy":[180,960,660,1144]},"hills":{"center":[396,926],"bbox":[190,804,420,160],"bbox_xyxy":[190,804,610,964]},"woods":{"center":[400,770],"bbox":[196,630,424,170],"bbox_xyxy":[196,630,620,800]},"peaks":{"center":[400,600],"bbox":[224,444,376,180],"bbox_xyxy":[224,444,600,624]},"bay":{"center":[400,424],"bbox":[190,276,420,164],"bbox_xyxy":[190,276,610,440]},"caves":{"center":[420,246],"bbox":[200,64,424,200],"bbox_xyxy":[200,64,624,264]}}},"landscape":{"file":"overview_landscape.webp","size":[2048,1280],"regions":{"meadow":{"center":[206,690],"bbox":[40,380,340,520],"bbox_xyxy":[40,380,380,900]},"lagoon":{"center":[510,624],"bbox":[380,390,280,560],"bbox_xyxy":[380,390,660,950]},"hills":{"center":[790,636],"bbox":[660,380,270,520],"bbox_xyxy":[660,380,930,900]},"woods":{"center":[1054,630],"bbox":[924,380,270,540],"bbox_xyxy":[924,380,1194,920]},"peaks":{"center":[1320,624],"bbox":[1194,330,276,580],"bbox_xyxy":[1194,330,1470,910]},"bay":{"center":[1586,624],"bbox":[1470,360,266,580],"bbox_xyxy":[1470,360,1736,940]},"caves":{"center":[1836,624],"bbox":[1724,370,296,510],"bbox_xyxy":[1724,370,2020,880]}}},"style":"A","world_order":["meadow","lagoon","hills","woods","peaks","bay","caves"]};
  var CLOUDS = {"portrait":{"meadow":{"pct":{"left":3.38,"top":76.67,"width":81.38,"height":22.64},"plate":[183,655],"x":13.5,"y":552.0,"w":325.5,"h":163.0},"lagoon":{"pct":{"left":16.0,"top":64.51,"width":72.5,"height":18.47},"plate":[197,558],"x":64.0,"y":464.5,"w":290.0,"h":133.0},"hills":{"pct":{"left":17.12,"top":53.26,"width":63.75,"height":17.22},"plate":[198,463],"x":68.5,"y":383.5,"w":255.0,"h":124.0},"woods":{"pct":{"left":20.38,"top":41.04,"width":61.75,"height":16.18},"plate":[200,385],"x":81.5,"y":295.5,"w":247.0,"h":116.5},"peaks":{"pct":{"left":24.0,"top":28.33,"width":57.0,"height":16.6},"plate":[200,300],"x":96.0,"y":204.0,"w":228.0,"h":119.5},"bay":{"pct":{"left":17.25,"top":16.94,"width":65.25,"height":15.21},"plate":[200,212],"x":69.0,"y":122.0,"w":261.0,"h":109.5},"caves":{"pct":{"left":19.62,"top":2.01,"width":64.62,"height":19.86},"plate":[210,123],"x":78.5,"y":14.5,"w":258.5,"h":143.0}},"landscape":{"meadow":{"pct":{"left":-1.03,"top":25.78,"width":22.95,"height":50.08},"plate":[103,345],"x":-10.5,"y":165.0,"w":235.0,"h":320.5},"lagoon":{"pct":{"left":15.67,"top":27.89,"width":18.99,"height":48.44},"plate":[255,312],"x":160.5,"y":178.5,"w":194.5,"h":310.0},"hills":{"pct":{"left":29.39,"top":26.41,"width":18.8,"height":48.2},"plate":[395,318],"x":301.0,"y":169.0,"w":192.5,"h":308.5},"woods":{"pct":{"left":42.38,"top":26.33,"width":18.7,"height":50.0},"plate":[527,315],"x":434.0,"y":168.5,"w":191.5,"h":320.0},"peaks":{"pct":{"left":55.42,"top":22.58,"width":19.19,"height":52.81},"plate":[660,312],"x":567.5,"y":144.5,"w":196.5,"h":338.0},"bay":{"pct":{"left":69.58,"top":25.39,"width":17.92,"height":52.27},"plate":[793,312],"x":712.5,"y":162.5,"w":183.5,"h":334.5},"caves":{"pct":{"left":81.3,"top":25.55,"width":20.41,"height":45.39},"plate":[918,312],"x":832.5,"y":163.5,"w":209.0,"h":290.5}}};
  var ANCHORS = {"meadow":{"world":"meadow","boss":"Bramble","notes":"Option C Jam-Spill Overlook, locked by owner on Dec 20, 2026. Bramble is painted into both faceoff scenes, elevated on the wooden jam-stand overlook on the right. The lower-left sprinkle path is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. Owner asked for the player (Jammy) to look nervous or surprised, so the hero should use the oops pose. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_meadow_portrait.webp","size":[800,1440],"hero":{"anchor":[228,1180],"bbox":[100,860,256,320],"ground_y":1180,"recommended_height":320},"boss":{"anchor":[554,678],"bbox":[411,317,297,361],"ground_y":678,"height":361}},"landscape":{"file":"faceoff_meadow_landscape.webp","size":[2048,1152],"hero":{"anchor":[560,1000],"bbox":[436,690,248,310],"ground_y":1000,"recommended_height":310},"boss":{"anchor":[1490,496],"bbox":[1276,34,442,462],"ground_y":496,"height":462}}},"lagoon":{"world":"lagoon","boss":"Zest","notes":"Option C Citrus Waterfall Ridge, locked by owner on Dec 20, 2026. Zest is painted into both faceoff scenes, standing hands on hips on the grassy ridge on the upper-right beside the giant lemon-slice waterfall. The lower-left foreground ground spot is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. The hero should use the oops pose, as in Berry Meadow. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_lagoon_portrait.webp","size":[800,1440],"hero":{"anchor":[224,1180],"bbox":[54,860,340,320],"ground_y":1180,"recommended_height":320},"boss":{"anchor":[582,610],"bbox":[399,201,389,409],"ground_y":610,"height":409}},"landscape":{"file":"faceoff_lagoon_landscape.webp","size":[2048,1152],"hero":{"anchor":[470,1010],"bbox":[306,700,329,310],"ground_y":1010,"recommended_height":310},"boss":{"anchor":[1502,528],"bbox":[1261,20,506,508],"ground_y":528,"height":508}}},"hills":{"world":"hills","boss":"Tower","notes":"Option C Golden Oven-Glow Summit, locked by owner on Dec 20, 2026. Tower is painted into both faceoff scenes, standing hands on hips on the cooling rack on the top tier of the bakery terrace on the upper-right. The lower-left foreground sprinkle path is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. The hero should use the oops pose, as in Berry Meadow and Lemonade Lagoon. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_hills_portrait.webp","size":[800,1440],"hero":{"anchor":[224,1210],"bbox":[54,890,340,320],"ground_y":1210,"recommended_height":320},"boss":{"anchor":[600,597],"bbox":[423,229,362,368],"ground_y":597,"height":368}},"landscape":{"file":"faceoff_hills_landscape.webp","size":[2048,1152],"hero":{"anchor":[430,1060],"bbox":[266,750,329,310],"ground_y":1060,"recommended_height":310},"boss":{"anchor":[1400,641],"bbox":[1096,29,625,612],"ground_y":641,"height":612}}},"woods":{"world":"woods","boss":"Knot","notes":"Option C Lantern-Lit Pretzel Canopy Overlook, locked by owner on Dec 20, 2026. Knot is painted into both faceoff scenes, standing proudly on top of the braided pretzel-branch bridge overlook on the upper-right, backed by lantern-lit grove trees and golden sunbeams. The lower-left foreground winding path is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. The hero should use the oops pose, as in Berry Meadow, Lemonade Lagoon and Muffin Hills. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_woods_portrait.webp","size":[800,1440],"hero":{"anchor":[240,1210],"bbox":[85,890,310,320],"ground_y":1210,"recommended_height":320},"boss":{"anchor":[584,812],"bbox":[424,516,280,296],"ground_y":812,"height":296}},"landscape":{"file":"faceoff_woods_landscape.webp","size":[2048,1152],"hero":{"anchor":[430,1060],"bbox":[280,750,301,310],"ground_y":1060,"recommended_height":310},"boss":{"anchor":[1408,638],"bbox":[1120,66,620,572],"ground_y":638,"height":572}}},"peaks":{"world":"peaks","boss":"Flapjack","notes":"Option B Maple-Syrup Waterfall Overlook, locked by owner on Dec 20, 2026. Flapjack is painted into both faceoff scenes, standing on top of the towering pancake-stack cliff on the upper-right with one stubby fist raised, beside a massive glossy maple-syrup waterfall and a cast-iron griddle. The lower-left foreground dirt path is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. The hero should use the oops pose, as in Berry Meadow, Lemonade Lagoon, Muffin Hills and Pretzel Grove. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_peaks_portrait.webp","size":[800,1440],"hero":{"anchor":[152,1200],"bbox":[7,900,291,300],"ground_y":1200,"recommended_height":300},"boss":{"anchor":[521,639],"bbox":[265,273,450,366],"ground_y":639,"height":366}},"landscape":{"file":"faceoff_peaks_landscape.webp","size":[2048,1152],"hero":{"anchor":[400,1050],"bbox":[250,740,301,310],"ground_y":1050,"recommended_height":310},"boss":{"anchor":[1336,567],"bbox":[1014,40,650,527],"ground_y":567,"height":527}}},"bay":{"world":"bay","boss":"Rindy","notes":"Option C Tropical Watermelon-Wave Surf Reef, locked by owner on Dec 20, 2026. Rindy is painted into both faceoff scenes, perched on the floating sliced-watermelon reef on the right with one stubby arm raised triumphantly, with curling turquoise waves, pink watermelon-juice splash and flying black seeds behind. The lower-left foreground sandy shoreline is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. The hero should use the oops pose, as in Berry Meadow, Lemonade Lagoon and Pancake Peaks. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_bay_portrait.webp","size":[800,1440],"hero":{"anchor":[170,1260],"bbox":[25,960,291,300],"ground_y":1260,"recommended_height":300},"boss":{"anchor":[548,846],"bbox":[371,452,342,394],"ground_y":846,"height":394}},"landscape":{"file":"faceoff_bay_landscape.webp","size":[2048,1152],"hero":{"anchor":[400,1050],"bbox":[250,740,301,310],"ground_y":1050,"recommended_height":310},"boss":{"anchor":[1370,777],"bbox":[1062,62,630,715],"ground_y":777,"height":715}}},"caves":{"world":"caves","boss":"Crumble","notes":"Option A Glowing Sugar-Crystal Cookie Cavern, locked by owner on Dec 20, 2026. Crumble is painted into both faceoff scenes, standing hands-on-hips on the stepped chocolate-chip cookie ledge in the center-right, with glowing amethyst and rose sugar crystals, warm hanging lanterns, a pink strawberry milkshake pool and cookie-dough cavern arches behind. The lower-left foreground cookie-crumb stone floor is left empty for a code-drawn hero (soft ground spot only); no friend characters are painted in. The hero should use the oops pose, as in Berry Meadow and Lemonade Lagoon. Anchor is the feet-center / ground contact. bbox is [x, y, w, h] in pixels of that orientation's faceoff image.","portrait":{"file":"faceoff_caves_portrait.webp","size":[800,1440],"hero":{"anchor":[170,1260],"bbox":[25,960,291,300],"ground_y":1260,"recommended_height":300},"boss":{"anchor":[481,822],"bbox":[222,326,484,496],"ground_y":822,"height":496}},"landscape":{"file":"faceoff_caves_landscape.webp","size":[2048,1152],"hero":{"anchor":[400,1050],"bbox":[250,740,301,310],"ground_y":1050,"recommended_height":310},"boss":{"anchor":[1251,806],"bbox":[877,104,736,702],"ground_y":806,"height":702}}}};
  function orient() {
    try { return document.documentElement.getAttribute('data-stage') === 'landscape' ? 'landscape' : 'portrait'; }
    catch (e) { return 'portrait'; }
  }
  function region(id, o) {
    o = o || orient();
    var pack = REGIONS[o];
    return pack && pack.regions && pack.regions[id] ? pack.regions[id] : null;
  }
  function regionPct(id, o) {
    o = o || orient();
    var pack = REGIONS[o], r = region(id, o);
    if (!pack || !r) return null;
    var W = pack.size[0], H = pack.size[1];
    return {
      x: r.center[0] / W * 100,
      y: r.center[1] / H * 100,
      l: r.bbox[0] / W * 100,
      t: r.bbox[1] / H * 100,
      w: r.bbox[2] / W * 100,
      h: r.bbox[3] / H * 100
    };
  }
  function zoomScale(id, o) {
    var p = regionPct(id, o);
    if (!p || !p.w || !p.h) return 2;
    return Math.min(100 / p.w, 100 / p.h) * 0.9;
  }
  function face(id, o) {
    o = o || orient();
    var a = ANCHORS[id];
    return a && a[o] ? a[o] : null;
  }
  function cloud(id, o) {
    o = o || orient();
    return CLOUDS[o] && CLOUDS[o][id] ? CLOUDS[o][id] : null;
  }
  function cloudPct(id, o) {
    var c = cloud(id, o);
    if (!c || !c.pct) return null;
    return { l: c.pct.left, t: c.pct.top, w: c.pct.width, h: c.pct.height };
  }
  function cloudURL(id, o) {
    o = o || orient();
    return ROOT + 'overview/clouds/' + o + '/cloud_' + id + '-2x.webp';
  }
  A.StoryArt = {
    style: 'A',
    regions: REGIONS,
    clouds: CLOUDS,
    anchors: ANCHORS,
    orient: orient,
    overviewURL: function (o) { return ROOT + 'overview/overview_' + (o || orient()) + '.webp'; },
    silhouetteURL: function (id) { return ROOT + 'worlds/' + id + '/silhouette_' + id + '.png'; },
    faceoffURL: function (id, o) { return ROOT + 'worlds/' + id + '/faceoff_' + id + '_' + (o || orient()) + '.webp'; },
    region: region,
    regionPct: regionPct,
    zoomScale: zoomScale,
    cloud: cloud,
    cloudPct: cloudPct,
    cloudURL: cloudURL,
    face: face
  };
})(window.Arcade);
