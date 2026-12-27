const assert=require('node:assert/strict');
const A={Age:{band:()=> 'g3'}};
global.window={Arcade:A};
require('../js/core/progress.js');
require('../games/foodfight/foodfight-core.js');

// A blocked deck must not start a warm-up before a remix can offer practice.
const p={levels:{math:'3'}};
const r=A.Progress.rec(p,'foodfight');
Object.assign(r,{lvl:2,best:2,lastAt:Date.now()-9*86400000,recent:[1,1,1]});
const before=JSON.stringify(p);
const blocked=A.FoodFight.newMatch(p);
assert.equal(blocked.band.supported,false);
assert.equal(JSON.stringify(p),before);
assert.ok(!blocked.prof);

// Normal supported games still use the existing long-break warm-up.
p.levels.math='2';
const ordinary=A.FoodFight.newMatch(p);
assert.equal(ordinary.band.supported,true);
assert.equal(ordinary.prof,p);
assert.equal(r.warm.kind,'long');
assert.equal(r.lvl,1);
console.log('Food Fight placement checks passed');
