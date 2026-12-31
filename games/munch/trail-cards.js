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
  // The ruler has different starting marks. A strip has only its length.
  // Use nine inches for the second five-inch strip, retaining its clip.
  add('measure',1,'1.MD.A.2',[3,4,5,2,6,9,8,7].map(b=>[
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
  // Append only. Sequence numbers on old saves still identify the same problem.
  function append(key,text,answer,x,y,hint,model,skill){
    const deck=decks[key], {topic,grade,standard}=deck[0];
    deck.push({id:'trail_'+key+'_'+deck.length,topic,grade,standard,text,answer,wrong:[x,y],hint,model,skill});
  }
  // A second step changes the meaning of the first total. Alternate the
  // operation so the player has to read the story before choosing a strategy.
  ['plums','muffins','pears','buns','apples','berries','peaches','cookies','rolls','cherries'].forEach((food,i)=>{
    const a=2+i%4, b=3+(i*3)%7, d=2+i%5, total=a*b;
    const pack=(text,n,x,y,hint,skill)=>append('reason3',text,n,x,y,hint,null,skill);
    pack('Pip fills '+a+' trays with '+b+' '+food+' each. Bloop brings '+d+' more '+food+'. How many now?',total+d,total,total-d,
      'Multiply trays by the amount on each. Add what Bloop brings.','extra');
    pack('Split '+total+' '+food+' equally among '+a+' friends. Pip gets one share and eats 2. How many does Pip have left?',b-2,b,total-2,
      'Divide to find one share. Take 2 from that share.','share');
    pack('Jammy packs '+a+' bags of '+b+' '+food+' each. Then '+d+' '+food+' fall out. How many stay packed?',total-d,total,total+d,
      'Find the total in the bags, then subtract the ones that fell out.','lost');
    pack('Bloop has '+(total+d)+' '+food+' and saves '+d+' for later. The rest fill '+a+' equal bowls. How many in each?',b,total,b+d,
      'Subtract the saved fruit or snacks. Divide what is left by the number of bowls.','save');
  });

  const supplies=['ribbon','rope','scarf','banner','stick','string','belt'];
  supplies.forEach((item,i)=>{
    for(let j=0;j<4;j++){
      const b=2+(i+j*2)%7, a=1+((i*3+j)%7);
      const unit=['inch','foot','centimeter','hand span'][j];
      const plural=['inches','feet','centimeters','hand spans'][j];
      append('measure1','Each tile stands for one '+unit+'. How many '+plural+' long is the '+item+'?',b,b-1,b+1,
        'Touch each tile once. One whole tile is one unit.',[b,1]);
      decks.measure1.at(-1).unit=unit;
      append('measure2','The '+item+' starts at '+a+' and ends at '+(a+b)+' on an inch ruler. How many inches long is it?',b,a+b,b+(a===1?2:1),
        'Start at '+a+'. Count the spaces up to '+(a+b)+'.',[b,1,a]);
      const r=2+(i+j)%4,c=3+(i+2*j)%5;
      const object=['mat','garden','quilt','patio','flag','rug','poster'][i];
      append('measure3','The '+object+' has '+r+' rows of '+c+' unit squares. What is its area in square units?',r*c,r+c,r*c+c,
        'Count the squares in a row. Multiply by the number of rows.',[c,r]);
    }
  });

  function clues(key,rows){
    for(const [text,answer,x,y,hint] of rows)append(key,text,answer,x,y,hint);
  }
  clues('geometry1',[
    ['Pip joins three sticks into a closed shape. What is it?','Triangle','Square','Circle','Each stick makes a straight side.'],
    ['Bloop cuts a square from corner to opposite corner. What are the two pieces?','Triangles','Circles','Squares','Trace each piece along two edges and the cut.'],
    ['Which snack has a curved edge all the way around?','Round bun','Square toast','Triangle chip','Imagine sliding a finger around the edge without a sharp turn.'],
    ['A rectangle stands on a short end. How many corners does it have?',4,2,6,'Turning the rectangle keeps every corner.'],
    ['Which can you change and still have a square?','Its size','Side count','Corner count','A tiny square and a big square have the same number of sides.'],
    ['Which has exactly one more corner than a triangle?','Square','Circle','Triangle','Count three corners and one more.'],
    ['A triangle has one red corner. How many other corners are there?',2,3,1,'Count all its corners and leave out the red one.'],
    ['Which can roll like a ball in any direction?','Sphere','Cube','Box','Look for a solid with no flat faces.'],
    ['Which solid has six square faces?','Cube','Sphere','Cone','Picture a number die.'],
    ['Pip traces the flat end of a round can. What shape appears?','Circle','Triangle','Rectangle','Follow the rim of the can.'],
    ['A square napkin has a cherry on each corner. How many cherries?',4,3,5,'Count one at each turn around the edge.'],
    ['Which shape cannot be made with only straight sticks?','Circle','Triangle','Square','Look for a shape that needs a curve.']
  ]);
  clues('geometry2',[
    ['A tile has five corners and five straight sides. Name it.','Pentagon','Hexagon','Rectangle','Penta means five.'],
    ['How many corners does a hexagon have?',6,5,8,'One corner joins each pair of neighboring sides.'],
    ['Which has twice as many sides as a triangle?','Hexagon','Pentagon','Square','Double three sides.'],
    ['How many sides do a triangle and a separate square have altogether?',7,6,8,'Add three and four.'],
    ['How many fewer sides does a square have than a hexagon?',2,4,6,'Count up from four to six.'],
    ['A cube sits on a table. How many faces do not touch the table?',5,4,6,'One of the six faces is on the table.'],
    ['What shape is every face of a cube?','Square','Triangle','Circle','Picture the flat sides of a die.'],
    ['How many corners does a cube have?',8,6,4,'Count four on top and four underneath.'],
    ['Which shape has exactly one fewer side than a hexagon?','Pentagon','Square','Triangle','Take one side away from six.'],
    ['A six-sided tile has two blue edges. How many edges are not blue?',4,3,5,'Remove the two blue edges from the total.'],
    ['Which can be drawn with four right angles?','Rectangle','Triangle','Circle','A right angle looks like a book corner.'],
    ['How many sticks make two separate pentagons with one stick per side?',10,8,12,'Each shape needs five sticks.']
  ]);
  clues('geometry3',[
    ['Which group includes both squares and rectangles?','Quadrilaterals','Triangles','Hexagons','Count the sides that both shapes share.'],
    ['Which has four right angles but need not have equal sides?','Rectangle','Rhombus','Triangle','Imagine a long book cover.'],
    ['Which shape belongs to both the rectangle and rhombus families?','Square','Pentagon','Triangle','Combine four right angles with four equal sides.'],
    ['Which must every rhombus have?','Equal sides','Right angles','Five corners','A tilted diamond can be a rhombus.'],
    ['Pip draws a quadrilateral with no right angles. Which is impossible?','Square','Rhombus','Trapezoid','A square always has four right angles.'],
    ['Which is enough to prove a rectangle is a square?','Equal sides','Four corners','Two long sides','A rectangle already has four right angles.'],
    ['Which can never be a quadrilateral?','Pentagon','Rectangle','Rhombus','Compare the number of sides.'],
    ['How many pairs of opposite sides does a rectangle have?',2,4,1,'Match top with bottom and left with right.'],
    ['A rectangle is twice as long as it is wide. What can it never be?','Square','Quadrilateral','Polygon','A square is exactly as long as it is wide.'],
    ['Which property is shared by a square and a triangle?','Straight sides','Four corners','Right angles','Trace their edges.'],
    ['A rhombus has four right angles. What more specific name fits?','Square','Pentagon','Triangle','All four sides of a rhombus are equal.'],
    ['Which shape can have exactly three corners?','Polygon','Quadrilateral','Rectangle','A triangle is one kind of polygon.']
  ]);
  // Short contexts let children infer meaning before opening a hint.
  function vocabulary(grade,rows){
    for(const [word,story,answer,x,y,hint] of rows)
      append('vocab'+grade,story+' What does '+word+' mean?',answer,x,y,hint);
  }
  vocabulary(1,[
    ['soaked','Rain soaked my coat. Water dripped off it.','Made very wet','Dried out','Warmed up','What makes water drip from a coat?'],
    ['peek','Pip took a peek through a crack.','Quick look','Long nap','Big jump','What can your eyes do through a crack?'],
    ['tug','Give the rope a tug to pull the boat closer.','Pull','Push','Pat','Which way should the rope move?'],
    ['dim','One little candle lit the dim tent.','Not bright','Very bright','Noisy','One candle gives very little light.'],
    ['sip','Take a sip of hot soup to test it.','Small drink','Huge bite','Big gulp','Try only a little if the soup is hot.'],
    ['stroll','We had time for a slow stroll by the lake.','Easy walk','Fast race','Short swim','Nobody was in a hurry.'],
    ['bare','All the leaves fell. The tree was bare.','Uncovered','Full','Broken','What would you see on the branches?'],
    ['huge','A huge melon filled the whole wagon.','Very big','Very small','Very sweet','Think about how much room it took.'],
    ['neat','Pip lined up the cups in a neat row.','Tidy','Messy','Wet','Picture every cup in its place.'],
    ['dash','We had to dash to catch the train.','Run fast','Sit down','Wait','The train was leaving soon.'],
    ['grin','A funny joke made Bloop grin.','Smile','Cry','Frown','Think about your face when you laugh.'],
    ['snug','Pip felt snug under a warm blanket.','Cozy','Cold','Hungry','The blanket kept out the cold.']
  ]);
  vocabulary(2,[
    ['fragile','Pack the fragile glasses in towels so they do not break.','Easily broken','Very heavy','Hard to find','Why use a soft towel?'],
    ['scatter','Scatter the seeds so they land far apart.','Spread out','Collect','Wash','Look at the space between the seeds.'],
    ['steep','The steep path climbed sharply up the hill.','Sloping up fast','Mostly flat','Very muddy','Think about how quickly the path rises.'],
    ['vanish','We watched the last bit of ice vanish in the sun.','Disappear','Grow','Freeze','What was left of the ice?'],
    ['beneath','Bloop sat beneath the table to hide.','Under','Above','Beside','The table was over Bloop.'],
    ['rapid','A rapid stream swept the leaf away in seconds.','Fast','Still','Wide','Think about the time it took.'],
    ['repair','Pip used glue to repair the broken toy.','Fix','Drop','Trade','What can glue do for broken pieces?'],
    ['silent','The woods were silent. We heard nothing.','Quiet','Crowded','Dark','Use the clue about sound.'],
    ['select','Select one snack from the three on the tray.','Choose','Share','Make','You can have only one.'],
    ['enormous','The enormous tent fit our whole class.','Very large','Very small','Very old','Think about how many people fit.'],
    ['return','Please return the book you borrowed from me.','Give back','Read aloud','Keep','Who had the book first?'],
    ['uneven','The uneven path had bumps and dips.','Not flat','Not long','Not wide','What would your feet feel?']
  ]);
  vocabulary(3,[
    ['scarce','Rain was scarce. Only a few drops fell all month.','In short supply','Plentiful','Unpredictable','Focus on the amount that fell.'],
    ['cautious','Pip was cautious and tested the ice before stepping on it.','Careful','Careless','Impatient','Why test the ice first?'],
    ['predict','Dark clouds helped Bloop predict rain before it fell.','Tell in advance','Remember','Measure','Was the rain in the past or the future?'],
    ['sturdy','The sturdy bridge held even the heaviest wagon.','Strong','Narrow','Delicate','Think about the weight it carried.'],
    ['adjust','Adjust the strap until the helmet fits.','Change slightly','Throw away','Leave alone','What if the strap is a little loose?'],
    ['generous','Pip was generous and shared the last slice.','Willing to give','Very hungry','In a hurry','Pip could have kept it all.'],
    ['drowsy','After a long hike, Bloop felt drowsy and yawned.','Sleepy','Alert','Thirsty','When do you usually yawn?'],
    ['observe','Use a lens to observe the tiny ants at work.','Watch closely','Move away','Count quickly','What does the lens help your eyes do?'],
    ['ancient','The ancient tree was already old hundreds of years ago.','Very old','Very tall','Very rare','Use the time clue.'],
    ['frequent','Frequent showers made us open our umbrellas again and again.','Often repeated','Very heavy','Unexpected','How often did they need umbrellas?'],
    ['protect','A hard shell helps protect a turtle from danger.','Keep safe','Help grow','Make faster','Think about what a shield does.'],
    ['resourceful','With no spoon, resourceful Pip used a clean shell to scoop sand.','Inventive','Easy to fool','Quick to quit','Pip found a new use for something nearby.']
  ]);
  // Same word in context and, later, a contrast. Keep the two encounters
  // apart so that the first clue is not still on screen for the second.
  function contrasts(grade,rows){
    vocabulary(grade,rows.map(([w,story,meaning,opposite,other,cue])=>[w,story,meaning,opposite,other,cue]));
    for(const [w,,meaning,opposite,,cue,reverse,bad] of rows){
      append('vocab'+grade,reverse+' Which means the opposite of '+w+'?',opposite,meaning,bad,'Look for a word that turns the meaning around. '+cue);
    }
  }
  contrasts(1,[
    ['begin','At the bell we begin our game.','Start','Finish','Watch','Think about the first play.','We begin a race.','Play'],
    ['bright','The bright sun lit up the field.','Full of light','Dark','Cold','Think about how much light there is.','The room is bright.','Sunny'],
    ['quick','A quick rabbit ran past in a flash.','Fast','Slow','Big','How long did it take?','A quick fox races by.','Speedy'],
    ['soft','The soft pillow sank under my head.','Easy to press','Hard','Round','Think about how it feels.','The toy feels soft.','Fluffy'],
    ['wide','The wide gate let two carts pass together.','Broad','Narrow','Tall','Think about the space from side to side.','The road is wide.','Big'],
    ['near','The pond is near. We get there in ten steps.','Close','Far','Deep','Think about the distance.','My friend lives near.','Beside'],
    ['quiet','The quiet pup made no sound.','Silent','Loud','Fast','Think about what you hear.','Our class is quiet.','Calm'],
    ['glad','Pip felt glad and smiled all day.','Happy','Sad','Sleepy','Think about how Pip feels.','Bloop is glad.','Cheery'],
    ['full','The full jar had no room for another bean.','Packed','Empty','Small','Look for room inside.','The basket is full.','Heavy'],
    ['lift','Lift the lid so we can see inside.','Raise','Lower','Paint','Which way does the lid move?','I lift the flag.','Hold'],
    ['safe','Our tent kept us safe from the storm.','Protected','In danger','Wet','Think about being out of harm’s way.','The chicks are safe.','Cozy']
  ]);
  contrasts(2,[
    ['arrive','We arrive at the lake after a long walk.','Reach a place','Leave','Rest','Think about reaching the end of a trip.','The players arrive.','Meet'],
    ['ancient','An ancient wall stood here long before our town.','Very old','New','Very tall','Use the clue about age.','The vase is ancient.','Cracked'],
    ['brave','The brave pup faced the storm without fear.','Bold','Fearful','Tired','Think about courage.','The little mouse is brave.','Strong'],
    ['calm','The calm sea had no waves.','Still','Rough','Blue','Imagine how a boat moves.','The lake looks calm.','Flat'],
    ['cheerful','The cheerful child laughed and sang.','Happy','Gloomy','Sleepy','Use the clues about mood.','Jammy feels cheerful.','Excited'],
    ['deep','The deep pool was well over my head.','Far down','Shallow','Narrow','Where is the bottom?','The pond is deep.','Wide'],
    ['early','We got there early, before the gates opened.','Ahead of time','Late','Very quickly','Think about the time on the clock.','The bus came early.','Soon'],
    ['gentle','Use a gentle touch so the bubble stays whole.','Soft','Rough','Sudden','How much force keeps it safe?','The pat was gentle.','Light'],
    ['include','Include Pip by adding a place at the table.','Let in','Leave out','Stand up','Think about who gets to join.','We include our friends.','Invite'],
    ['smooth','The smooth stone had no bumps.','Even','Rough','Heavy','Imagine running a finger over it.','The path feels smooth.','Flat'],
    ['visible','The flag was visible from the hill. I could see it.','In sight','Hidden','Nearby','What can your eyes find?','The moon is visible.','Bright']
  ]);
  contrasts(3,[
    ['expand','Air made the balloon expand until it filled the box.','Grow larger','Shrink','Burst','Compare the size before and after.','Warm air makes it expand.','Stretch'],
    ['temporary','We used a temporary tent for just one night.','Short-term','Permanent','Portable','Think about how long it lasts.','The shelter is temporary.','Brief'],
    ['ordinary','It was an ordinary day. Nothing unusual happened.','Usual','Unusual','Busy','Compare it to a typical day.','The meal was ordinary.','Common'],
    ['flexible','The flexible branch bent without snapping.','Bendable','Rigid','Fragile','What happens when you press on it?','The rod is flexible.','Springy'],
    ['generous','A generous serving filled the whole plate.','Large','Tiny','Hot','Here the word describes the amount.','The portion was generous.','Plentiful'],
    ['increase','More guests will increase the number of plates we need.','Make greater','Reduce','Count','Think of the change in number.','We increase the amount.','Double'],
    ['permit','The rules permit dogs. They are allowed inside.','Allow','Forbid','Request','Think about what the rules let you do.','Signs permit swimming.','Welcome'],
    ['rapid','The rapid rise of the river took only minutes.','Fast','Slow','Dangerous','How much time passed?','The change was rapid.','Sudden'],
    ['reveal','Lift the cloth to reveal the prize underneath.','Show','Conceal','Move','Think about whether you can see it.','We reveal a surprise.','Display'],
    ['separate','Separate the red and blue beads into two piles.','Split apart','Combine','Count','How many groups are there?','We separate the teams.','Divide'],
    ['vacant','The seat was vacant. Nobody was sitting there.','Empty','Occupied','Broken','Look for a person in the seat.','The cabin was vacant.','Available']
  ]);
  // The contrast cards practice word relationships.
  for(let grade=1;grade<=3;grade++)
    for(const q of decks['vocab'+grade].slice(-11))q.standard='L.'+grade+'.5';
  clues('geometry1',[
    ['A slice has three straight edges. How many corners does it have?',3,2,4,'Trace each edge to its next corner.'],
    ['One edge of a square is blue. How many edges are not blue?',3,4,2,'Start with four and set one aside.'],
    ['Which is flat like a drawing on paper?','Square','Cube','Sphere','A solid shape takes up space above the paper.'],
    ['Which solid looks like a soup can?','Cylinder','Cube','Sphere','Look for two flat round ends.'],
    ['Which solid has one round base and a point?','Cone','Cube','Sphere','Picture a party hat.'],
    ['A triangle gets bigger. What stays the same?','Corner count','Side lengths','Size','Count the corners before and after.'],
    ['How many straight sides does a circle have?',0,1,2,'Follow the curve. Is any part straight?'],
    ['Which has a square face?','Cube','Sphere','Cone','Look at the bottom of a number die.'],
    ['A long rectangle has two long edges. How many short edges?',2,1,4,'A rectangle has four sides in all.'],
    ['You trace one face of a cube. What shape do you draw?','Square','Circle','Triangle','Imagine pressing one side of a die into clay.'],
    ['Which can have one corner pointing up and two below?','Triangle','Square','Circle','Count all the corners in the clue.'],
    ['Which solid has no corners at all?','Sphere','Cube','Pyramid','Imagine rolling the shape around.']
  ]);
  function partitions(grade,standard,rows){
    const deck=decks['geometry'+grade],old=deck.length;
    clues('geometry'+grade,rows);
    for(const q of deck.slice(old))q.standard=standard;
  }
  partitions(1,'1.G.A.3',[
    ['How many equal pieces make two halves of a sandwich?',2,3,4,'A half is one of two equal shares.'],
    ['Pip cuts a square into four equal pieces. What is one piece?','One fourth','One half','One whole','Look at how many equal shares made the whole.'],
    ['Which two pieces can be called halves?','Equal pieces','Unequal pieces','Any two','Check the sizes of the two shares.'],
    ['How many quarters cover one whole square?',4,2,3,'Quarter is another name for one fourth.'],
    ['Pip eats one half of a roll. What is left?','One half','A whole','One fourth','Start with two equal shares.'],
    ['Which share is bigger for the same pizza?','One half','One fourth','They match','Cutting more equal pieces makes each piece smaller.']
  ]);
  clues('geometry2',[
    ['How many sides are on a pair of separate hexagons?',12,10,8,'Double the number of sides on one hexagon.'],
    ['Which shape has fewer than four corners?','Triangle','Pentagon','Hexagon','Compare three, five and six.'],
    ['Which shape has more than five and fewer than seven sides?','Hexagon','Pentagon','Square','Find the number between five and seven.'],
    ['A pentagon has two red corners. How many other corners?',3,4,2,'Start with five corners.'],
    ['Three sides of a hexagon are blue. How many other sides?',3,6,2,'Subtract the blue sides from six.'],
    ['Which has two more corners than a triangle?','Pentagon','Hexagon','Rectangle','Count up two from three.'],
    ['Two cubes touch face to face. How many faces are on the outside?',10,12,11,'One face on each cube is hidden.'],
    ['A cube has two painted faces. How many faces still need paint?',4,6,3,'Count the six faces, then remove the two already painted.'],
    ['Which flat shape has exactly as many sides as a cube has faces?','Hexagon','Square','Pentagon','A cube has a top, a bottom and four more faces.'],
    ['Which has as many corners as two separate triangles combined?','Hexagon','Pentagon','Square','Find three plus three.']
  ]);
  partitions(2,'2.G.A.3',[
    ['Three equal parts cover a rectangle. What is each part?','One third','One half','One fourth','Name the share using the number of equal parts.'],
    ['Which whole is cut into thirds?','3 equal parts','3 unequal parts','4 equal parts','Check both the count and the sizes.'],
    ['How many fourths make one half of a pie?',2,3,4,'Pair four equal slices into two equal groups.'],
    ['A cracker has four equal pieces. Pip eats one. How many fourths remain?',3,2,1,'Count the pieces still on the plate.'],
    ['Which is smaller in the same sandwich?','One third','One half','They match','Imagine sharing with three people instead of two.'],
    ['A square is split along a diagonal. What does each triangle cover?','One half','One third','One fourth','The two triangles match exactly.'],
    ['Two equal halves are each cut in half. What shares do you have?','Four fourths','Two thirds','Three thirds','Double the number of pieces.'],
    ['One of three equal slices is gone. How many thirds are left?',2,1,3,'Count from the original three slices.']
  ]);
  clues('geometry3',[
    ['Which name fits any closed shape with four straight sides?','Quadrilateral','Hexagon','Pentagon','Count all the edges, even when they differ in length.'],
    ['A square is turned sideways. Which family does it still belong to?','Rectangles','Triangles','Pentagons','Turning keeps the right angles.'],
    ['A shape has five vertices. Which family fits?','Pentagons','Rhombuses','Rectangles','Vertices are corners.'],
    ['A polygon has six angles. How many sides does it have?',6,5,7,'Every side ends at a vertex.'],
    ['Which property rules out a square?','Unequal sides','Right angles','Four corners','A square needs four sides of the same length.'],
    ['A rectangle has no equal neighboring sides. Which name still fits?','Quadrilateral','Square','Rhombus','Use the total side count rather than the lengths.'],
    ['Which property do all rectangles share with squares?','Right angles','All sides equal','Only one angle','Check all four corners of a long rectangle.'],
    ['Which must be true of a triangle?','Three vertices','Equal sides','One right angle','Think of triangles with different side lengths.']
  ]);
  partitions(3,'3.G.A.2',[
    ['A quilt has six equal patches. What fraction is one patch?','One sixth','One third','One half','Use the total patch count as the denominator.'],
    ['A circle is split into eight equal wedges. What is one wedge?','One eighth','One fourth','One half','Count all the equal wedges.'],
    ['Four equal triangles fill a square. What is the area of one as a fraction of the square?','One fourth','One third','One half','The pieces have equal area. Count all four.'],
    ['Two rows of three equal tiles fill a mat. What part is one tile?','One sixth','One third','One fifth','Multiply rows by tiles per row.'],
    ['Pip colors one of three equal stripes on a flag. What part is colored?','One third','One half','Two thirds','Count colored parts first and all parts second.'],
    ['One half of a rectangle is split into two equal parts. What is each new part of the whole?','One fourth','One half','One third','A half of a half makes four equal shares of the whole.'],
    ['Each piece is one eighth of a square. How many pieces fill it?',8,4,6,'The denominator counts the equal parts.'],
    ['A mat has four equal rows of two tiles. What fraction is one tile?','One eighth','One sixth','One fourth','Find all the tiles, not just the rows.'],
    ['A square has six equal strips. How many strips cover half the square?',3,2,6,'Divide six strips into two equal groups.'],
    ['A rectangle has eight equal squares. How many cover one fourth?',2,4,1,'Split eight squares into four equal groups.']
  ]);

  // Keep old IDs and audio stable. The strip represents a single whole.
  // Widths use fourths so unequal slices can be compared side by side.
  const shares=[
    ['What part of the sandwich has stripes?','One half','One fourth','One whole','Count all equal parts first. Then count the striped parts.',[2,2],1],
    ['What part of the berry bar has stripes?','One fourth','One half','One whole','Four equal shares make the whole bar. Count the striped shares.',[1,1,1,1],1],
    ['Are these two pieces halves?','No','Yes','Cannot tell','Halves must be the same size. Compare the widths.',[1,3],1],
    ['Two pals share this toast equally. How many pieces does each get?',2,1,4,'Give each pal one piece at a time until all four are shared.',[1,1,1,1],0],
    ['What part of this wrap is plain?','One half','One fourth','One whole','Compare the plain piece with the striped piece.',[2,2],1],
    ['The striped pieces are packed. How many fourths are left to pack?',3,1,4,'Each piece is a fourth. Count just the plain pieces.',[1,1,1,1],1],
    ['Could two pals each take one piece and get the same amount?','Yes','No','Cannot tell','Compare the widths of the two pieces. Would they match if stacked?',[2,2],0],
    ['How many striped fourths cover half of this cracker?',2,1,4,'Find the middle of the cracker. Count the pieces on the striped side.',[1,1,1,1],2],
    ['Can these two pieces give each pal the same amount?','No','Yes','Cannot tell','Imagine laying one piece on the other. Would the edges line up?',[3,1],1],
    ['Which name fits one equal piece of this fruit bar?','A quarter','A half','A whole','A quarter is another name for one of four equal parts.',[1,1,1,1],0],
    ['Did Pip divide this sandwich into halves?','Yes','No','Cannot tell','Check that there are two pieces and both are the same size.',[2,2],1],
    ['Pip ate the striped pieces. What fraction of the snack is left?','One fourth','One half','One whole','Count the equal pieces in the whole. Then count the plain pieces.',[1,1,1,1],3]
  ];
  for(const [text,answer,x,y,hint,widths,marked] of shares){
    append('geometry1',text,answer,x,y,hint);
    Object.assign(decks.geometry1.at(-1),{standard:'1.G.A.3',strip:{widths,marked}});
  }

  // Rotate unknowns and phrasing while preserving the original two-step IDs.
  const comparisons=[
    ['spoons','forks',14,7],['red cups','blue cups',18,6],
    ['pears','apples',17,9],['plates','bowls',23,8],
    ['muffins','rolls',27,5],['berries','grapes',32,9],
    ['napkins','straws',35,16],['carrots','peas',46,18]
  ];
  const extra=[];
  function compare(skill,text,answer,x,y,hint){
    const deck=decks.reason2;
    extra.push(deck.length);
    append('reason2',text,answer,x,y,hint,null,skill);
  }
  comparisons.forEach(([more,less,big,gap],i)=>{
    const small=big-gap;
    compare('smaller',i%2 ?
      'We packed '+big+' '+more+'. We packed '+gap+' fewer '+less+' than '+more+'. How many '+less+' did we pack?' :
      'There are '+gap+' more '+more+' than '+less+'. There are '+big+' '+more+'. How many '+less+' are there?',
      small,big,big+gap,'Start with the '+big+' '+more+'. Take away the '+gap+' extras to match the '+less+'.');
    const n=small+4,d=gap+2;
    compare('larger',i%2 ?
      'There are '+n+' '+less+'. That is '+d+' fewer than the number of '+more+'. How many '+more+' are there?' :
      'We need '+d+' more '+more+' than '+less+'. We have '+n+' '+less+'. How many '+more+' do we need?',
      n+d,n,d,'Match each of the '+n+' '+less+' with one of the '+more+'. Then add the '+d+' extras.');
    const a=big+5,b=small+2;
    compare('difference','Pip packed '+a+' '+more+' and '+b+' '+less+'. How many '+(i%2 ?
      'fewer '+less+' than '+more : 'more '+more+' than '+less)+' did Pip pack?',
      a-b,a,b,'Match the groups in pairs. Count up from '+b+' to '+a+' to find the number left over.');
  });
  // Two old cards, one new card. Vary both the scene and the unknown.
  const order=[];
  let index=0;
  for(let i=0;i<24;i++){
    for(let j=0;j<2;j++){
      order.push(index);
      index=decks.reason2[index].nextIndex;
    }
    order.push(extra[(i%8)*3+(i%3)]);
  }
  order.forEach((id,i)=>decks.reason2[id].nextIndex=order[(i+1)%order.length]);

  // Use the relationship being practiced, not the player's chosen answer,
  // to find a different example. No new player data is needed.
  function strategy(q){
    if(q.skill)return q.skill;
    if(q.topic==='geometry'||q.topic==='vocab')return q.standard;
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
    if(q.topic==='geometry'||q.topic==='vocab')return q.hint;
    if(kind==='extra' && value===x)return 'You counted every tray. What did Bloop bring too?';
    if(kind==='extra' && value===y)return 'More snacks arrived. The total should grow.';
    if(kind==='share' && value===x)return 'That is one share before Pip eats. Take away the two Pip ate.';
    if(kind==='share' && value===y)return 'Find one friend’s share before subtracting.';
    if(kind==='lost' && value===x)return 'You counted the packed snacks. Take away the ones that fell out.';
    if(kind==='lost' && value===y)return 'Losing snacks makes the total smaller.';
    if(kind==='save' && value===x)return 'That is how many go into all the bowls. Divide to find one bowl.';
    if(kind==='save' && value===y)return 'The saved snacks stay out of the bowls. Subtract them before sharing.';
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
    if(kind==='difference' && (value===x || ((q.lessonVoice || q.grade===2) && value===y)))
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

  // Distribute equal shares and opposites through short sets. Keep saved
  // indices, audio IDs and the order within each strand stable.
  for(const deck of Object.values(decks)){
    if(!['geometry','vocab'].includes(deck[0].topic))continue;
    const split=deck.findIndex(q=>q.standard!==deck[0].standard);
    if(split<0)continue;
    const order=deck.slice(0,split),other=deck.slice(split);
    for(let i=0;i<other.length;i++){
      const slot=Math.floor(i*deck.length/other.length)+2;
      order.splice(slot,0,other[i]);
    }
    order.forEach((q,i)=>q.nextIndex=deck.indexOf(order[(i+1)%order.length]));
  }
  function nextCard(deck,rows,due,applied=false){
    const last=rows.at(-1), prev=deck[last?.sequence];
    if(!prev){
      // Keep the placed grade. Link fluent arithmetic to sides and
      // corners before asking for a shape name on a new trail.
      if(applied && deck[0].topic==='geometry'){
        const index={1:12,2:10}[deck[0].grade];
        if(index!=null)return deck[index];
      }
      return deck[0];
    }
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
    // Give immediate coaching priority. Then check the missed operation
    // on a different example, even if another topic was played since.
    const target=!follow && due && deck[due.sequence];
    let normal,fresh,same;
    for(let q=advance(prev);q!==prev;q=advance(q)){
      if(recent.has(q.index))continue;
      normal ||= q;
      if(!seen.has(q.index))fresh ||= q;
      const model=follow ? prev : target;
      if(model && strategy(q)===strategy(model) && q.index!==model.index && q.answer!==model.answer){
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
