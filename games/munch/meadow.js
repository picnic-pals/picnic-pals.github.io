// An optional story beat, never a placement or mastery attempt.
(function(A){
  'use strict';
  const S=A.Story2, meadow=S.PLACES[0];
  const colors=['red','blue','purple'];
  const names=['strawberry','blueberry','blackberry'];
  const lines={
    strawberry:'I have a plan! Follow the jam.',
    apple:'My map shows a trail through the bushes!',
    corn:'What a sticky situation!',
    blueberry:'Boing! I spotted a trail of jam!',
  };
  function fruit(i){
    return '<i aria-hidden="true" class="fruit '+colors[i]+'"></i>';
  }
  function trail(p,index,game){
    const stage=S.LEVELS[0].indexOf(index);
    const hero=S.hero(p), name=S.heroName(hero);
    const little=S.simple(p)||A.Story.path(p)==='little';
    const goal=little?3:5;
    const lead=[
      lines[hero]||'I found a trail of jam!',
      'Blue tracks! Someone ran this way.',
      'The tracks split at the blackberry bush.',
      'Two little baskets fell out of the crate!',
      'A sticky trail leads to the jam jar!'
    ][stage];
    const tasks=[
      'Pick '+goal+' strawberries.',
      'We have '+(goal-2)+'. Pick enough blueberries to make '+goal+'.',
      'Pick the branch with more berries.',
      'Give each basket '+(little?1:2)+' berries.',
      'Which berry comes next?'
    ];
    const end=['A blue footprint!','The trail turns purple!','The tracks lead to a crate!','Both baskets are ready!','I hear a friend calling!'];
    const dialog=A.el('<dialog id="berryBeat" aria-labelledby="berryTitle"><header><h2 id="berryTitle"></h2><button class="read">Listen</button></header>'+
      '<div class="pasture"><div class="pal">'+A.Blobs.forProfile(p,{expr:'happy'})+'</div><div class="speech"></div></div>'+
      '<p aria-live="polite"></p><div class="picks"></div><footer><span></span><button class="go"></button></footer></dialog>');
    const find=s=>dialog.querySelector(s), picks=find('.picks'), prompt=find('p'), go=find('.go');
    find('h2').textContent=meadow.art.markers[stage].landmark_name;
    find('.speech').textContent=name+' · '+lead;
    find('footer span').textContent='Next · '+game;
    go.textContent='Skip';
    prompt.textContent=tasks[stage];
    function speak(text){A.Voice.stop();A.Voice.say([{text}],{bubble:false});}
    function read(){speak(find('.speech').textContent+'. '+prompt.textContent);}
    find('.read').onclick=read;
    function control(label,html,action){
      const b=A.el('<button type="button">'+html+'</button>');
      b.setAttribute('aria-label',label);b.onclick=()=>action(b);picks.appendChild(b);
    }
    function tell(text){
      prompt.textContent=text;
      speak(text);
    }
    function win(message){
      dialog.classList.add('found');
      picks.querySelectorAll('button').forEach(b=>b.disabled=true);
      find('.speech').textContent=name+' · '+end[stage];
      go.textContent='Play';go.focus();
      A.Audio.sfx('pop');prompt.textContent=message;speak(message+' '+end[stage]);
    }
    if(stage<2){
      const start=stage?goal-2:0;
      let count=start;
      const row=A.el('<div class="collected"></div>');
      const draw=()=>{
        row.innerHTML=fruit(stage).repeat(count)+'<i class="fruit empty"></i>'.repeat(goal-count);
        row.setAttribute('aria-label',count+' of '+goal+' berries');
      };
      draw();picks.appendChild(row);
      const bush=A.el('<div class="berryBush" role="group" aria-label="Berry bush"></div>');
      // An unpicked berry stays on the bush when the basket is full.
      const available=stage?4:goal+1;
      for(let j=0;j<available;j++){
        control('Pick '+names[stage]+' '+(j+1),fruit(stage),b=>{
          b.disabled=true;
          b.classList.add('picked');
          count++;draw();
          if(count===goal){
            win(stage?start+' + 2 = '+goal+' blueberries!':goal+' strawberries!');
          }else{
            tell(count+' picked. '+(goal-count)+' to go!');
            bush.querySelector('button:enabled').focus({preventScroll:true});
          }
        });
        bush.appendChild(picks.lastChild);
      }
      picks.appendChild(bush);
    }else if(stage===2){
      const low=little?1:3,high=low+1;
      A.shuffle([low,high]).forEach(n=>control(n+' blackberries',fruit(2).repeat(n),b=>{
        if(n===high){b.classList.add('right');win(high+' is more than '+low+'!');}
        else {
          picks.classList.add('matchPairs');
          tell('Match the pairs. Which branch has one extra?');
        }
      }));
    }else if(stage===3){
      const size=little?1:2,counts=[0,0];
      counts.forEach((_,i)=>control('Basket '+(i+1)+', empty','<span class="basket">+</span>',b=>{
        if(counts[i]===size)return tell('That basket is full. Try the other one.');
        counts[i]++;
        b.firstChild.innerHTML=fruit(0).repeat(counts[i]);
        b.setAttribute('aria-label','Basket '+(i+1)+', '+counts[i]+' of '+size);
        if(counts.every(n=>n===size))win(size+' + '+size+' = '+(2*size)+' berries!');
        else tell(counts[i]===size?'One basket is full!':'Add one more to this basket.');
      }));
    }else{
      const first=A.rnd(0,1),second=1-first;
      const strip=A.el('<div class="collected" role="img">'+(fruit(first)+fruit(second)).repeat(2)+' ?</div>');
      strip.setAttribute('aria-label',([first,second,first,second].map(i=>names[i])).join(', '));
      picks.appendChild(strip);
      [0,1].forEach(i=>control(names[i],fruit(i),b=>{
        if(i===first){b.classList.add('right');strip.lastChild.replaceWith(b.firstChild.cloneNode());strip.setAttribute('aria-label',[first,second,first,second,first].map(n=>names[n]).join(', '));win('The pair repeats. Start with a '+names[first]+' again!');}
        else tell('Say the first two berries out loud. Which one starts each pair?');
      }));
    }
    return new Promise(resolve=>{
      const prior=A.UI.cardOpen;
      A.UI.cardOpen=true;
      document.getElementById('game').appendChild(dialog);
      dialog.onkeydown=A.cycleDialogButtons;
      dialog.onclose=()=>{A.Voice.stop();dialog.remove();A.UI.cardOpen=prior;resolve();};
      go.onclick=()=>dialog.close();
      dialog.showModal();picks.querySelector('button').focus();read();
    });
  }
  function progress(correct,total){
    const banner=document.querySelector('.s2-fight-banner.meadow');
    if(!banner)return;
    const track=banner.querySelector('.jamTrail');
    const pct=Math.round(100*correct/total);
    track.style.setProperty('--cleared',pct+'%');
    track.setAttribute('aria-valuenow',pct);
    banner.querySelector('output').textContent=correct+' / '+total;
  }
  A.Meadow={trail,progress};
})(window.Arcade);
