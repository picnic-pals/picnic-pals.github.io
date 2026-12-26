// Stable grade, item and answer identities. Each sentence has a second
// context so delayed checks need more than remembering the last clue.
(function(A){
  'use strict';
  const rows=[
    [
      ['map','mat','cap','Pip drew a ___ to show the way.','Find the trail on our ___.'],
      ['sun','bun','bus','The ___ warmed the blanket.','The ___ rose over the hill at dawn.'],
      ['net','nut','jet','Bloop caught a butterfly in a ___.','We scooped a fish out of the pond with a ___.'],
      ['frog','flag','log','A green ___ hopped onto a lily pad.','The ___ croaked by the pond.'],
      ['milk','silk','mint','We poured ___ on our cereal.','The farmer got ___ from a cow.'],
      ['drum','plum','drop','Tap a beat on the ___.','I hit the ___ with two sticks.'],
      ['fish','dish','wish','A ___ swam under the boat.','We saw a ___ with shiny scales.'],
      ['ship','shop','chip','We sailed across the sea on a ___.','The captain steered the ___ into port.'],
      ['tent','test','nest','We slept in a ___ at camp.','Pip put up a ___ with poles and pegs.'],
      ['clock','block','sock','Look at the ___ to tell the time.','The ___ ticked as we waited for noon.'],
      ['brush','brick','branch','Use a ___ to paint the fence.','Bloop dipped a ___ in blue paint.'],
      ['path','bath','pan','Follow this ___ through the woods.','The winding ___ led us to the lake.']
    ],[
      ['kite','kit','bite','The wind lifted my ___ high above the trees.','I held the string as my ___ flew higher.'],
      ['rake','lake','cake','Use a ___ to gather the fallen leaves.','The long teeth of my ___ pulled weeds into a pile.'],
      ['lime','line','time','We squeezed a sour green ___ into the drink.','A ___ is a fruit that looks like a green lemon.'],
      ['shade','shape','shake','We sat in the ___ to stay cool.','The oak gave us ___ from the hot sun.'],
      ['flame','frame','name','A tiny ___ flickered on the candle.','Pip blew out the last birthday candle and its ___ went dark.'],
      ['wave','cave','save','A big ___ splashed over the boat.','We rode a ___ back to the beach.'],
      ['seed','reed','feed','Plant a ___ and watch it sprout.','Our sunflower grew from one tiny ___.'],
      ['snail','sail','nail','A ___ left a shiny trail on the leaf.','A slow ___ carried its shell across the path.'],
      ['tail','tale','rail','The puppy wagged its ___.','A squirrel uses its fluffy ___ for balance.'],
      ['boat','boot','goat','We rowed a ___ to the island.','Pip tied the ___ to the dock.'],
      ['team','steam','beam','Our soccer ___ practiced passing the ball.','Every player on the ___ wore a red shirt.'],
      ['loaf','leaf','load','Slice the ___ of bread for sandwiches.','The baker took a warm ___ out of the oven.']
    ],[
      ['globe','glove','grove','Spin the ___ to find another continent.','We found the equator on our classroom ___.'],
      ['prize','price','praise','The winner received a shiny ___.','First ___ in the race was a silver medal.'],
      ['steam','stream','team','Hot ___ rose from the kettle.','Boiling water turns into ___.'],
      ['mail','male','mill','The letter arrived in the morning ___.','We sent invitations by ___.'],
      ['sail','sale','seal','The wind filled the ___ and pushed us forward.','We raised the ___ on the mast.'],
      ['road','rode','read','A fallen tree blocked the ___.','The ___ was closed to traffic.'],
      ['storm','store','stone','Thunder warned us that a ___ was approaching.','A fierce ___ blew the roof off the shed.'],
      ['bark','bank','park','The rough ___ protected the tree.','We saw deep grooves in the oak’s ___.'],
      ['horn','corn','thorn','The driver sounded the ___ to warn us.','The ferry blew its ___ in the fog.'],
      ['fork','fort','form','At the ___ in the trail, we turned left.','The path splits in two at the ___.'],
      ['yard','yarn','year','One ___ is the same length as three feet.','The ribbon measured exactly one ___ or 36 inches.'],
      ['north','mouth','month','The compass needle pointed ___.','We traveled ___ from Mexico to Canada.']
    ]
  ];
  const words=new Map(A.Hoops.allWords().map(w=>[w.w,w]));
  const alternate={brush:'A tool with bristles for spreading paint.',wave:'A moving rise in the water.',fork:'A place where one path divides into two.',yard:'A unit of length equal to three feet.',bark:'The protective outer layer of a tree.',horn:'A device that makes a loud warning sound.'};
  function next(p,level){
    const E=A.PracticeEvidence, deck=rows[level-1];
    const past=E.recent(p).filter(x=>x.skill==='trail:context'&&x.level===level);
    const recent=new Set(past.slice(-5).map(x=>x.sequence));
    const planner=E.planner(p,'puzzle','reading');
    const start=((past.at(-1)?.sequence??-1)+1)%deck.length;
    const available=deck.map((_,i)=>(i+start)%deck.length).filter(i=>!recent.has(i));
    const priority=i=>{
      const last=past.findLast(x=>x.sequence===i);
      const due=last && (!last.ok||last.help) && last.day!==A.today();
      return due?3:planner?.rank(E.word(deck[i][0]))||0;
    };
    const index=available.sort((a,b)=>priority(b)-priority(a))[0];
    const [answer,x,y,first,second]=deck[index];
    const again=past.filter(x=>x.sequence===index).length%2;
    return {index,id:'context_'+level+'_'+index,text:again?second:first,answer,wrong:[x,y],
      hint:alternate[answer]||words.get(answer).clue};
  }
  A.WordTrails={next,rows};
})(window.Arcade);
