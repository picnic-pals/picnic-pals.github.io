// One invitation per deliberate Story entry. Saves, lesson returns, map
// re-renders and the replayable five-page book have their own lifecycles.
(function(A){
  'use strict';
  const url=new URL(location.href);
  let entry=url.searchParams.get('welcome')==='1' && url.searchParams.get('mode')==='story';
  if(entry){
    url.searchParams.delete('welcome');
    try{history.replaceState(history.state,'',url);}catch{}
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let finish=null;
  function takeEntry(){
    const requested=entry;
    entry=false;
    return requested;
  }
  function clip(id,text){
    // Don't queue an opening line for the first tap after the movie has ended.
    if(navigator.userActivation?.hasBeenActive===false || !A.Voice.ttsFor(id) ||
       A.Store.settings.ttsClips===false || A.Store.settings.muteAll)return;
    A.Voice.say([{id,text}],{kind:'name',bubble:false});
  }
  function play(root,p,book){
    // Stage.mount reparents the body at DOMContentLoaded. Moving an open
    // dialog would remove it from the browser's modal layer and lose focus.
    if(document.readyState==='loading'){
      return new Promise(resolve=>document.addEventListener('DOMContentLoaded',()=>{
        resolve(root.classList.contains('on') && play(root,p,book));
      },{once:true}));
    }
    const S=A.Story2, k=S.currentPlace(p), pl=S.PLACES[k];
    if(!pl || !pl.art || S.done(p,k) || !root.querySelector('.mm-cur') || finish)return;
    const hero=S.hero(p), friend=pl.art.friend;
    const focus=()=>root.querySelector('.s2-place.cur')?.focus({preventScroll:true});
    if(book==='skip' || motion.matches || document.hidden || !window.HTMLDialogElement?.prototype.showModal){
      focus();
      if(motion.matches && !book && !document.hidden)clip('map_'+pl.id,pl.name);
      return;
    }
    const key='picnic.arrival.'+p.id+'.'+pl.id;
    let recap=!book && hero!==friend;
    try{
      recap=recap && !sessionStorage.getItem(key);
      sessionStorage.setItem(key,'1');
    }catch{}
    const scene=document.createElement('dialog');
    scene.className='storyWelcome';
    scene.setAttribute('aria-label','On the way to '+pl.name);
    const size=innerWidth>720?512:256;
    const art=(id,pose)=>A.Blobs.art(id,pose,size);
    const action=hero===friend?'Follow the picnic trail!':'Find '+S.heroName(friend)+'!';
    const gust=A.StoryBook2Text[3].simple;
    const cue='Tap '+pl.name;
    scene.innerHTML=`
      <div class="sw-world" aria-hidden="true">
        <div class="sw-weather"></div><div class="sw-cloth"></div>
        <svg class="sw-wind" viewBox="0 0 840 300" fill="none" stroke="white" stroke-linecap="round">
          <path stroke-width="6" d="M0 123 Q159 36 280 130 T505 146 C592 67 481 2 464 79 S660 222 840 12"/>
          <path stroke-width="3" d="M4 146 Q165 61 270 150 T511 165 M540 145 Q701 210 850 32"/>
          <path stroke-width="5" d="M0 236 C180 225 150 132 284 211 S550 316 857 107"/>
        </svg>
        <div class="sw-leaves"></div>
        <img class="sw-pal" alt="">
      </div>
      <div class="sw-copy" role="status" aria-atomic="true"><strong></strong><span></span></div>
      <img class="sw-hero" alt="">
      <button type="button" autofocus>Skip <span aria-hidden="true">›</span></button>`;
    const q=selector=>scene.querySelector(selector);
    const actor=q('.sw-hero'), pal=q('.sw-pal');
    actor.src=art(hero,recap?'oops':'happy');
    const happy=new Image();
    happy.src=art(hero,'happy');
    if(recap){
      pal.src=art(friend,'oops');
      for(let i=0;i<12;i++){
        const leaf=document.createElement('i');
        leaf.style.top=(13+(i*41)%64)+'%';
        leaf.style.animationDelay=(.14+i*.12)+'s';
        leaf.style.color=['#fc9744','#8ab736','#e6464d','#ffcd4c'][i%4];
        q('.sw-leaves').append(leaf);
      }
    }
    function caption(title,line){
      q('strong').textContent=title;
      q('.sw-copy span').textContent=line;
    }
    scene.dataset.beat=recap?'wind':'trail';
    caption(recap?'Whoosh!':action,recap?gust.slice(gust.indexOf(' ')+1):cue);
    // Use the top layer so the hero can land on the actual marker even
    // when the fixed game stage is scaled or letterboxed.
    root.parentNode.append(scene);
    return new Promise(resolve=>{
      const events=new AbortController(), options={signal:events.signal};
      const timers=[];
      const later=(ms,fn)=>timers.push(setTimeout(fn,ms));
      function end(){
        if(finish!==end)return;
        finish=null;
        timers.forEach(clearTimeout);
        events.abort();
        A.Voice.stop();
        if(scene.open)scene.close();
        scene.remove();
        root.classList.remove('sw-landing');
        if(!document.hidden)focus();
        resolve();
      }
      finish=end;
      scene.addEventListener('cancel',end,options);
      scene.addEventListener('close',end,options);
      q('button').addEventListener('click',end,options);
      document.addEventListener('keydown',e=>{
        if(e.key==='Tab'){e.preventDefault();q('button').focus();}
        if(['Enter',' ','Escape'].includes(e.key)){
          e.preventDefault();e.stopImmediatePropagation();
          if(!e.repeat)end();
        }
      },{signal:events.signal,capture:true});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)end();},options);
      window.addEventListener('pagehide',end,options);
      motion.addEventListener?.('change',end,options);
      try{scene.showModal();}catch{end();return;}
      function trail(){
        scene.dataset.beat='trail';
        actor.src=happy.src;
        caption(action,cue);
        clip('map_'+pl.id,pl.name);
      }
      if(recap){
        if(navigator.userActivation?.hasBeenActive)A.Audio.tone(250,.5,{to:790,vol:.035});
        clip('storybook_4_simple',gust);
        later(2460,trail);
      }else trail();
      const landing=recap?4340:1540;
      later(landing,()=>{
        const target=root.querySelector('.mm-cur .mm-hero');
        if(!target || !actor.animate)return end();
        const a=actor.getBoundingClientRect(), b=target.getBoundingClientRect();
        if(!a.width || !b.width)return end();
        const x=b.left+b.width/2-a.left-a.width/2, y=b.top+b.height/2-a.top-a.height/2;
        root.classList.add('sw-landing');
        scene.dataset.beat='land';
        actor.animate([
          {transform:'translate(0,0) scale(1)'},
          {transform:'translate('+x*.42+'px,'+(y*.42-a.height*.5)+'px) scale(.85)',offset:.42},
          {transform:'translate('+x+'px,'+y+'px) scale('+b.width/a.width+')'}
        ],{duration:680,fill:'forwards',easing:'ease-in-out'});
        window.addEventListener('resize',end,options);
      });
      later(landing+690,()=>{
        if(navigator.userActivation?.hasBeenActive)A.Audio.sfx('step');
        end();
      });
    });
  }
  A.StoryWelcome={takeEntry,play,active:()=>!!finish,stop:()=>finish?.()};
})(window.Arcade);
