const assert=require('node:assert/strict');
const A={Age:{band:()=> 'g3'}};
global.window={Arcade:A};
require('../js/core/storage.js');
require('../js/core/progress.js');
require('../games/foodfight/foodfight-core.js');

// A blocked deck (above Grade 3) must not start a warm-up before a remix can offer practice.
const p={levels:{math:'4'}};
const r=A.Progress.rec(p,'foodfight');
Object.assign(r,{lvl:2,best:2,lastAt:Date.now()-9*86400000,recent:[1,1,1]});
const before=JSON.stringify(p);
const blocked=A.FoodFight.newMatch(p);
assert.equal(blocked.band.supported,false);
assert.equal(JSON.stringify(p),before);
assert.ok(!blocked.prof);

// Grade 3 is now natively supported without lowering placement.
p.levels.math='3';
const g3=A.FoodFight.newMatch(p);
assert.equal(g3.band.id,'g3');
assert.equal(g3.band.supported,true);
assert.equal(g3.prof,p);
assert.equal(p.levels.math,'3');

// Normal supported games still use the existing long-break warm-up.
const p2={levels:{math:'2'}};
const r2=A.Progress.rec(p2,'foodfight');
Object.assign(r2,{lvl:2,best:2,lastAt:Date.now()-9*86400000,recent:[1,1,1]});
const ordinary=A.FoodFight.newMatch(p2);
assert.equal(ordinary.band.supported,true);
assert.equal(ordinary.prof,p2);
assert.equal(r2.warm.kind,'long');
assert.equal(r2.lvl,1);
console.log('Food Fight placement checks passed');
