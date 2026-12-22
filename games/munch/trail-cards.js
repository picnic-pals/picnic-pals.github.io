// Stable order within each grade. Append new items to preserve review identities.
(function(A){
  'use strict';
  const decks={};
  function add(topic,grade,standard,rows){
    decks[topic+grade]=rows.map(([text,answer,x,y,hint,model],index)=>({
      id:'trail_'+topic+grade+'_'+index,topic,grade,standard,text,answer,wrong:[x,y],hint,model
    }));
  }
  add('geometry',1,'1.G.A.1',[
    ['Which shape has three straight sides?','Triangle','Square','Circle','Trace the edges and count each turn.'],
    ['Which shape has no corners?','Circle','Triangle','Rectangle','Look for a curve that goes all the way around.'],
    ['Turn a square on its corner. How many sides now?',4,3,5,'Turning a shape keeps all its edges.'],
    ['Which always has four equal sides?','Square','Triangle','Circle','Count the sides and compare their lengths.'],
    ['A red triangle turns blue. What stays the same?','Its sides','Its color','Neither','Only the paint changed.'],
    ['Which can have three corners and a very long side?','Triangle','Square','Circle','Count corners even on a skinny shape.']
  ]);
  add('geometry',2,'2.G.A.1',[
    ['What do we call a shape with five straight sides?','Pentagon','Hexagon','Triangle','Think of the five points of a star. Penta means five.'],
    ['A honeycomb cell has six sides. What shape is it?','Hexagon','Pentagon','Square','Hexa means six. Count around the edge.'],
    ['A closed shape has four straight sides. How many corners?',4,3,5,'Each pair of neighboring sides meets at one corner.'],
    ['How many more sides does a hexagon have than a triangle?',3,6,2,'A hexagon has six sides. Compare that with three.'],
    ['Which has one more side than a square?','Pentagon','Hexagon','Triangle','Start with four sides and add one.'],
    ['How many faces does a cube have?',6,8,4,'Count the top, the bottom and the faces around the middle.']
  ]);
  add('geometry',3,'3.G.A.1',[
    ['Which is always a rectangle?','Square','Triangle','Pentagon','A rectangle has four square corners.'],
    ['Which group includes squares and rhombuses?','Quadrilaterals','Triangles','Hexagons','Count sides. Quad means four.'],
    ['Every rectangle has four right angles. What else does too?','Square','Pentagon','Triangle','Think of the corners of a checkerboard tile.'],
    ['Which must a quadrilateral have?','Four sides','Equal sides','Right angles','The name tells how many sides it has.'],
    ['Which is always a rhombus?','Square','Circle','Hexagon','A rhombus has four equal straight sides.'],
    ['A rectangle has four equal sides. What is its most specific name?','Square','Triangle','Pentagon','Use both clues, equal sides and right angles.']
  ]);
  // A unit strip, a shifted ruler and a tiled blanket.
  const pairs=[[2,3],[3,4],[1,5],[4,2],[2,6],[3,5],[4,8],[1,7]];
  add('measure',1,'1.MD.A.2',pairs.map(([a,b])=>[
    'Each tile is one inch long. How long is the strip in inches?',b,b-1,b+1,
    'Count each tile once, from end to end.',[b,1]]));
  add('measure',2,'2.MD.B.6',pairs.map(([a,b])=>[
    'A ribbon runs from '+a+' to '+(a+b)+' on the ruler. How many inches long is it?',b,a+b,b+1+(a===1?1:0),
    'Count the spaces between the marks. Start at '+a+', not zero.',[b,1,a]]));
  add('measure',3,'3.MD.C.7',[[2,3],[3,4],[2,5],[4,4],[3,5],[4,2],[3,3],[4,5]].map(([a,b])=>[
    'The blanket has '+a+' rows of '+b+' squares. How many squares in all?',a*b,a+b,a*b+b,
    'Count one row. Add that many for each row.',[b,a]]));
  const groups=[['cups','plates',5,7],['pears','plums',8,4],['forks','spoons',6,3],['buns','rolls',7,5],['apples','pears',9,6],['bowls','cups',4,8],['mats','rugs',6,7],['jars','cans',8,5]];
  add('reason',1,'1.OA.A.1',groups.map(([x,y,n,d],i)=>i%2?
    ['Pip has '+(n+d)+' '+x+' and '+n+' '+y+'. How many more '+x+'?',d,n+d,d+1,'Match them in pairs. Count the extras.']:
    ['There are '+d+' more '+x+' than '+y+'. There are '+n+' '+y+'. How many '+x+'?',n+d,n,d,'Start with the same amount, then add the extras.']));
  add('reason',2,'2.OA.A.1',groups.map(([x,y,n,d])=>[
    'We have '+(n+d)+' '+x+'. That is '+d+' more than the number of '+y+'. How many '+y+'?',n,n+d,n+2*d,
    'The first group is bigger. Take away its extras.']));
  add('reason',3,'3.OA.D.8',groups.map(([x,y,n,d],i)=>[
    'Pip packs '+(i%3+2)+' bags of '+n+' '+x+' each. Then Pip gives away '+d+'. How many '+x+' are left?',(i%3+2)*n-d,(i%3+2)*n,(i%3+2)*n+d,
    'Multiply to find the total. Then subtract the gift.']));
  add('vocab',1,'L.1.4.A',[
    ['Pip took a tiny bite. How big was it?','Small','Huge','Loud','Picture a bite a little ant could take.'],
    ['The cup was empty. What was inside?','Nothing','Juice','Water','Pip drank the last drop.'],
    ['Bloop rushed to catch the bus. How did Bloop move?','Quickly','Slowly','Silently','The bus was about to leave.'],
    ['Pip is glad the sun is out. How does Pip feel?','Happy','Angry','Sleepy','Think of a big smile.'],
    ['The path was damp after rain. How did it feel?','Wet','Dry','Hot','Think of raindrops on your hand.'],
    ['Pip whispered so the baby could sleep. How did Pip talk?','Softly','Loudly','Rudely','What kind of voice keeps a baby asleep?']
  ]);
  add('vocab',2,'L.2.4.A',[
    ['The trail was narrow. Only one pal could fit. What does narrow mean?','Not wide','Very long','Too steep','Think about walking side by side.'],
    ['The ice began to melt in the sun. What did it become?','Water','Snow','Steam','Think about a warm ice cube.'],
    ['Pip gathered the scattered forks into a pile. What did Pip do?','Collected','Dropped','Washed','Look at where the forks ended up.'],
    ['The pond was shallow. Water barely covered our toes. What does shallow mean?','Not deep','Very cold','Quite wide','Use the water level as your clue.'],
    ['We paused for a sip and then kept hiking. What did we do?','Stopped briefly','Ran faster','Went home','What happened just before we kept hiking?'],
    ['The basket was sturdy. It held ten heavy melons. What does sturdy mean?','Strong','Fragile','Empty','Think about the weight it held.']
  ]);
  add('vocab',3,'L.3.4.A',[
    ['Pip was reluctant to dive and waited by the edge. What does reluctant mean?','Hesitant','Eager','Unable','Waiting tells you how ready Pip felt.'],
    ['The berries were abundant. Every basket overflowed. What does abundant mean?','Plentiful','Rare','Ripe','Use the amount in each basket.'],
    ['Bloop improvised a hat by folding a map. What did Bloop do?','Used what was handy','Followed a kit','Bought a hat','Think about what a map is usually for.'],
    ['The trail diverged. One path went left and one went right. What happened?','It split','It ended','It narrowed','Picture the two directions.'],
    ['Pip examined each leaf with a lens. What did Pip do?','Looked closely','Glanced away','Picked leaves','Think about why someone uses a lens.'],
    ['The bridge was fragile, so we crossed one at a time. What was the risk?','It could break','It was crowded','It was slippery','Why put less weight on it?']
  ]);
  A.TrailCards=decks;
})(window.Arcade);
