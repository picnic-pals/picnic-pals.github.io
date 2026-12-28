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
  // Preserve every original sequence index. Reuse recorded sentence clips.
  function extendReason(grade,rows){
    const deck=decks['reason'+grade];
    for(const [text,answer,x,y,hint] of rows){
      deck.push({id:'trail_reason'+grade+'_'+deck.length,topic:'reason',grade,
        standard:deck[0].standard,text,answer,wrong:[x,y],hint,lessonVoice:true});
    }
    // Mix each original card with five new ones, including on old saves.
    const order=Array.from({length:8},(_,i)=>[i,8+3*i,32+2*i,9+3*i,33+2*i,10+3*i]).flat();
    order.forEach((index,i)=>deck[index].nextIndex=order[(i+1)%order.length]);
  }
  extendReason(1,[
    ["There are 7 more spoons than forks. There are 5 forks. How many spoons are there?",12,5,7,"Start with the forks. Add the extra spoons."],
    ["There are 5 fewer frogs than ducks. There are 12 ducks. How many frogs are there?",7,12,5,"Start with the ducks. Take away the difference to find the frogs."],
    ["There are 3 more cups than plates. There are 12 plates. How many cups are there?",15,12,3,"Start with the plates. Add the extra cups."],
    ["There are 4 fewer stones than shells. There are 9 shells. How many stones are there?",5,9,4,"Start with the shells. Take away the difference to find the stones."],
    ["There are 6 more cups than plates. There are 7 plates. How many cups are there?",13,7,6,"Start with the plates. Add the extra cups."],
    ["There are 7 fewer stones than shells. There are 12 shells. How many stones are there?",5,12,7,"Start with the shells. Take away the difference to find the stones."],
    ["There are 5 more pears than apples. There are 4 apples. How many pears are there?",9,4,5,"Start with the apples. Add the extra pears."],
    ["There are 4 fewer forks than spoons. There are 9 spoons. How many forks are there?",5,9,4,"Start with the spoons. Take away the difference to find the forks."],
    ["There are 3 more pears than apples. There are 9 apples. How many pears are there?",12,9,3,"Start with the apples. Add the extra pears."],
    ["There are 3 fewer plates than cups. There are 14 cups. How many plates are there?",11,14,3,"Start with the cups. Take away the difference to find the plates."],
    ["There are 6 more ducks than frogs. There are 4 frogs. How many ducks are there?",10,4,6,"Start with the frogs. Add the extra ducks."],
    ["There are 4 fewer plates than cups. There are 9 cups. How many plates are there?",5,9,4,"Start with the cups. Take away the difference to find the plates."],
    ["There are 5 more ducks than frogs. There are 12 frogs. How many ducks are there?",17,12,5,"Start with the frogs. Add the extra ducks."],
    ["There are 7 fewer apples than pears. There are 9 pears. How many apples are there?",2,9,7,"Start with the pears. Take away the difference to find the apples."],
    ["There are 6 more shells than stones. There are 7 stones. How many shells are there?",13,7,6,"Start with the stones. Add the extra shells."],
    ["There are 3 fewer apples than pears. There are 12 pears. How many apples are there?",9,12,3,"Start with the pears. Take away the difference to find the apples."],
    ["There are 5 more spoons than forks. There are 13 forks. How many spoons are there?",18,13,5,"Start with the forks. Add the extra spoons."],
    ["There are 6 fewer frogs than ducks. There are 9 ducks. How many frogs are there?",3,9,6,"Start with the ducks. Take away the difference to find the frogs."],
    ["There are 6 more spoons than forks. There are 8 forks. How many spoons are there?",14,8,6,"Start with the forks. Add the extra spoons."],
    ["There are 7 fewer frogs than ducks. There are 13 ducks. How many frogs are there?",6,13,7,"Start with the ducks. Take away the difference to find the frogs."],
    ["There are 7 more cups than plates. There are 4 plates. How many cups are there?",11,4,7,"Start with the plates. Add the extra cups."],
    ["There are 3 fewer stones than shells. There are 9 shells. How many stones are there?",6,9,3,"Start with the shells. Take away the difference to find the stones."],
    ["There are 5 more cups than plates. There are 12 plates. How many cups are there?",17,12,5,"Start with the plates. Add the extra cups."],
    ["There are 6 fewer stones than shells. There are 9 shells. How many stones are there?",3,9,6,"Start with the shells. Take away the difference to find the stones."],
    ["There are 9 pears. There are 4 apples. How many more pears than apples are there?",5,9,4,"Match one pear to each apple. Count the extra pears."],
    ["There are 12 spoons. There are 8 forks. How many fewer forks than spoons are there?",4,12,8,"Match one spoon to each fork. Count the extra spoons."],
    ["There are 15 ducks. There are 7 frogs. How many more ducks than frogs are there?",8,15,7,"Match one duck to each frog. Count the extra ducks."],
    ["There are 9 cups. There are 6 plates. How many fewer plates than cups are there?",3,9,6,"Match one cup to each plate. Count the extra cups."],
    ["There are 12 shells. There are 5 stones. How many more shells than stones are there?",7,12,5,"Match one shell to each stone. Count the extra shells."],
    ["There are 14 pears. There are 4 apples. How many fewer apples than pears are there?",10,14,4,"Match one pear to each apple. Count the extra pears."],
    ["There are 17 spoons. There are 4 forks. How many more spoons than forks are there?",13,17,4,"Match one spoon to each fork. Count the extra spoons."],
    ["There are 10 ducks. There are 8 frogs. How many fewer frogs than ducks are there?",2,10,8,"Match one duck to each frog. Count the extra ducks."],
    ["There are 13 cups. There are 7 plates. How many more cups than plates are there?",6,13,7,"Match one cup to each plate. Count the extra cups."],
    ["There are 17 shells. There are 6 stones. How many fewer stones than shells are there?",11,17,6,"Match one shell to each stone. Count the extra shells."],
    ["There are 9 lemons. There are 5 peaches. How many more lemons than peaches are there?",4,9,5,"Match one lemon to each peach. Count the extra lemons."],
    ["There are 12 lemons. There are 4 peaches. How many fewer peaches than lemons are there?",8,12,4,"Match one lemon to each peach. Count the extra lemons."],
    ["There are 15 muffins. There are 4 cookies. How many more muffins than cookies are there?",11,15,4,"Match one muffin to each cookie. Count the extra muffins."],
    ["There are 10 muffins. There are 8 cookies. How many fewer cookies than muffins are there?",2,10,8,"Match one muffin to each cookie. Count the extra muffins."],
    ["There are 12 pears. There are 7 apples. How many more pears than apples are there?",5,12,7,"Match one pear to each apple. Count the extra pears."],
    ["There are 14 spoons. There are 6 forks. How many fewer forks than spoons are there?",8,14,6,"Match one spoon to each fork. Count the extra spoons."]
  ]);
  extendReason(2,[
    ["Bloop puts 8 lemons in a basket. Crisp adds 4 lemons. They use 5 for lemonade. How many lemons are left?",7,12,8,"First 8 + 4 = 12. Then subtract 5."],
    ["There are 14 cups at the stand. Jammy fills 6. Bloop fills 3 more. How many cups are still empty?",5,8,6,"First 14 − 6 = 8. Then subtract 3."],
    ["Crisp has 7 mint leaves. He picks 6 more. He gives 4 to Jammy. How many does Crisp have now?",9,13,10,"First 7 + 6 = 13. Then subtract 4."],
    ["There are 16 ice cubes. Bloop puts 5 in one jug and 4 in another. How many ice cubes are left?",7,11,8,"First 16 − 5 = 11. Then subtract 4."],
    ["Jammy has 9 yellow straws and 6 green straws. Jammy gives out 7 straws. How many are left?",8,15,9,"First 9 + 6 = 15. Then subtract 7."],
    ["Crisp packs 18 napkins. He uses 4 at lunch and 6 at the stand. How many napkins are left?",8,14,9,"First 18 − 4 = 14. Then subtract 6."],
    ["Bloop has 13 ribbons. She ties 5 to baskets. Jammy gives her 4 more. How many ribbons does Bloop have now?",12,8,13,"First 13 − 5 = 8. Then add 4."],
    ["Crunch puts 6 buns on a tray. He adds 5 more. The pals eat 4. How many buns are left?",7,11,8,"First 6 + 5 = 11. Then subtract 4."],
    ["There are 17 toy boats on the pond. Crisp pulls out 3 red boats and 6 blue boats. How many boats are still on the pond?",8,14,9,"First 17 − 3 = 14. Then subtract 6."],
    ["Jammy hangs 5 flags by the gate and 4 by the pond. Then he hangs 6 by the stand. How many flags does he hang in all?",15,9,16,"First 5 + 4 = 9. Then add 6."],
    ["There are 12 birds on a fence. Then 7 fly away and 3 land on the fence. How many birds are there now?",8,5,9,"First 12 − 7 = 5. Then add 3."],
    ["Crisp picks 8 pears in the morning and 7 in the afternoon. He packs 6 for lunch. How many pears are still unpacked?",9,15,10,"First 8 + 7 = 15. Then subtract 6."],
    ["Bloop has 20 tickets. She spends 8 on a boat ride and 5 on a snack. How many tickets does she have left?",7,12,8,"First 20 − 8 = 12. Then subtract 5."],
    ["Crunch draws 7 stars. Bloop draws 5 stars. Jammy draws 4 stars. How many stars do they draw altogether?",16,12,17,"First 7 + 5 = 12. Then add 4."],
    ["There are 15 frogs on a log. Then 9 jump into the pond and 5 climb onto the log. How many frogs are on the log now?",11,6,12,"First 15 − 9 = 6. Then add 5."],
    ["Crisp finds 9 maps in a box and 8 in a bag. He hands out 5 maps. How many maps does he have left?",12,17,13,"First 9 + 8 = 17. Then subtract 5."],
    ["Jammy has 19 pins. He uses 6 for a poster and 4 for a banner. How many pins are left?",9,13,10,"First 19 − 6 = 13. Then subtract 4."],
    ["Bloop finds 8 shells on the sand, 3 by the rocks and 7 in the water. How many shells does she find in all?",18,11,19,"First 8 + 3 = 11. Then add 7."],
    ["Pip picks 8 berries. Bloop adds 5 more. They eat 4 on the trail. How many berries are left?",9,13,10,"First 8 + 5 = 13. Then subtract 4."],
    ["Jammy has 15 grapes. She gives 6 to Pip and 2 to Bloop. How many grapes does Jammy have left?",7,9,8,"First 15 − 6 = 9. Then subtract 2."],
    ["There are 12 ducks in the pond. Then 4 swim away and 7 swim back. How many ducks are in the pond now?",15,8,16,"First 12 − 4 = 8. Then add 7."],
    ["Pip finds 4 red leaves, 6 gold leaves and 3 green leaves. How many leaves does Pip find in all?",13,10,14,"First 4 + 6 = 10. Then add 3."],
    ["Bloop has 10 coins. She spends 3 on juice and earns 5 at the stand. How many coins does she have now?",12,7,13,"First 10 − 3 = 7. Then add 5."],
    ["There are 6 tents by the lake. The pals set up 3 more in the morning and 8 more at noon. How many tents are there now?",17,9,18,"First 6 + 3 = 9. Then add 8."],
    ["Pip puts 7 muffins on a tray. Jammy adds 8 more. The pals eat 6. How many muffins are left?",9,15,10,"First 7 + 8 = 15. Then subtract 6."],
    ["Crisp brings 18 carrots. He feeds 7 to rabbits and 5 to ponies. How many carrots are left?",6,11,7,"First 18 − 7 = 11. Then subtract 5."],
    ["Jammy packs 5 pears, 8 apples and 4 peaches. How many pieces of fruit does she pack?",17,13,18,"First 5 + 8 = 13. Then add 4."],
    ["There are 11 bees on a flower. Then 6 fly away and 8 land. How many bees are there now?",13,5,14,"First 11 − 6 = 5. Then add 8."],
    ["The pals have 20 balloons. Then 5 pop and 9 float away. How many balloons are left?",6,15,7,"First 20 − 5 = 15. Then subtract 9."],
    ["Bloop has 9 postcards. She buys 4 more and mails 7. How many postcards does she have left?",6,13,7,"First 9 + 4 = 13. Then subtract 7."],
    ["Pip has 17 crackers. Pip eats 8 and gives 3 to Crisp. How many crackers does Pip have left?",6,9,7,"First 17 − 8 = 9. Then subtract 3."],
    ["Jammy makes 6 sandwiches. Bloop makes 7 more. They pack 5 for a hike. How many still need packing?",8,13,9,"First 6 + 7 = 13. Then subtract 5."],
    ["Crisp sees 3 blue boats, 9 red boats and 6 white boats. How many boats does he see in all?",18,12,19,"First 3 + 9 = 12. Then add 6."],
    ["There are 14 shells in a bucket. Pip takes out 5 and puts in 3 new ones. How many shells are in the bucket now?",12,9,13,"First 14 − 5 = 9. Then add 3."],
    ["Pip picks 8 flowers. Crisp picks 7 more. They give 3 to Bloop. How many flowers are left?",12,15,13,"First 8 + 7 = 15. Then subtract 3."],
    ["Bloop has 16 sticks. She uses 7 to build a raft and finds 4 more. How many sticks does she have now?",13,9,14,"First 16 − 7 = 9. Then add 4."],
    ["Pip draws 7 fish. Bloop draws 4 fish. Crisp draws 8 fish. How many fish do they draw in all?",19,11,20,"First 7 + 4 = 11. Then add 8."],
    ["Bloop packs 19 cups. She sets 8 on a table and 5 on a blanket. How many cups are still packed?",6,11,7,"First 19 − 8 = 11. Then subtract 5."],
    ["There are 15 birds in a tree. Then 9 fly away and 7 land. How many birds are in the tree now?",13,6,14,"First 15 − 9 = 6. Then add 7."],
    ["Crisp has 13 stickers. He puts 4 on his bag and 6 on his book. How many stickers are left?",3,9,4,"First 13 − 4 = 9. Then subtract 6."]
  ]);
  // Use the relationship being practiced, not the player's chosen answer,
  // to find a different example. No new player data is needed.
  function strategy(q){
    if(q.topic==='measure')return ['','length','ruler','area'][q.grade];
    if(q.topic!=='reason')return null;
    if(q.grade===3)return 'groups';
    if(q.grade===2)return q.lessonVoice?A.PicnicProblems.twoStepCard(q.index-8).cue:'smaller';
    if(q.text.includes('How many more')||q.text.includes('How many fewer'))return 'difference';
    return q.text.includes(' fewer ')?'smaller':'larger';
  }

  function feedback(q,value){
    const [x,y]=q.wrong;
    const kind=strategy(q);
    if(kind==='ruler' && value===x)return 'That is the end mark. Count the spaces from the circled '+q.model[2]+'.';
    if(kind==='area'){
      if(value===x)return 'That counts rows plus columns. Each row has '+q.model[0]+' squares. Count by rows.';
      if(value===y)return 'Check for an extra row. There are '+q.model[1]+' rows.';
    }
    if(kind==='larger'){
      if(value===x)return 'That is the smaller group. Start with '+x+' and add the extras.';
      if(value===y)return 'That is just the extra amount. Add it to the group of '+x+'.';
    }
    if(kind==='smaller'){
      if(value===x)return 'That is the larger group. Take away the extras to find the smaller group.';
      if(value===y && q.grade===2)return 'Adding makes a larger group. Which group has fewer?';
      if(value===y)return 'That is the difference. Start with '+x+' and subtract it.';
    }
    if(kind==='difference' && (value===x || (q.lessonVoice && value===y)))
      return 'That counts a whole group. Pair them up. How many are left without a partner?';
    if(kind==='groups'){
      if(value===x)return 'That is the total in all the bags. Now take away what Pip gave away.';
      if(value===y)return 'Giving some away makes the total smaller. Subtract the gift.';
    }
    if(q.topic==='reason' && q.grade===2 && q.lessonVoice){
      const {first,c}=A.PicnicProblems.twoStepCard(q.index-8);
      if(value===first)return 'You found the first total! Now '+(c>0?'add ':'take away ')+Math.abs(c)+'.';
      if(value===first-c)return 'Check the last change. Does the amount get '+(c>0?'bigger':'smaller')+'?';
    }
    if(kind && Math.abs(value-q.answer)===1)return 'Check for one more or one less. '+q.hint;
    return q.hint;
  }

  function nextCard(deck,rows){
    const last=rows.at(-1), prev=deck[last?.sequence];
    if(!prev)return deck[0];
    const advance=q=>deck[q.nextIndex??(q.index+1)%deck.length];
    const kind=strategy(prev);
    if(!kind)return advance(prev);
    const recent=new Set(rows.slice(-4).map(x=>x.sequence));
    // One targeted follow-up, then resume the rotation. Prefer unseen
    // cards, including after leaving a round and returning to it later.
    const seen=new Set();
    for(const row of rows){
      if(!deck[row.sequence])continue;
      seen.add(row.sequence);
      if(seen.size===deck.length)seen.clear();
    }
    const prior=rows.at(-2);
    const follow=(!last.ok||last.help) && !(prior && (!prior.ok||prior.help));
    let normal,fresh,same;
    for(let q=advance(prev);q!==prev;q=advance(q)){
      if(recent.has(q.index))continue;
      normal ||= q;
      if(!seen.has(q.index))fresh ||= q;
      if(follow && strategy(q)===kind && q.answer!==prev.answer){
        if(!seen.has(q.index))return q;
        same ||= q;
      }
    }
    return same||fresh||normal||advance(prev);
  }
  for(const deck of Object.values(decks))deck.forEach((q,index)=>q.index=index);
  A.TrailCoach={strategy,feedback,nextCard};
  A.TrailCards=decks;
})(window.Arcade);
