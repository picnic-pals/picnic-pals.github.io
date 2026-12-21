// One handoff for Story feedback. Progress belongs to the lesson, never to a timer.
(function(A){
  'use strict';
  A.afterStoryAnswer=function(dialog,voice,next,footer){
    let done=false,held=false;
    const events=new AbortController();
    const options={signal:events.signal};
    const pause=document.createElement('button'),go=document.createElement('button');
    function hold(){
      held=true;
      if(footer){
        pause.hidden=true;
        go.textContent='Continue';
        if(dialog.open && document.hasFocus())go.focus({preventScroll:true});
      }
    }
    function cleanup(){
      done=true;
      events.abort();
      clearTimeout(timer);
      clearTimeout(limit);
      pause.remove();
      go.remove();
    }
    function advance(){
      if(done||!dialog.open)return;
      cleanup();
      A.Voice.stop();
      next();
      if(dialog.open && dialog.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        dialog.animate([{opacity:.78},{opacity:1}],{duration:180,easing:'ease-out'});
      }
    }
    // No clip failure can block the next activity. Pause on leaving the app
    // or asking to hear the question again, even if playback was interrupted.
    let timer,limit;
    const explanation=dialog.querySelector('p')?.textContent || '';
    const minMs=dialog.id==="makeTen" ? 5200 : explanation.length>45 ? 3000 : 1600;
    const wait=new Promise(resolve=>{timer=setTimeout(resolve,minMs);});
    const timeout=new Promise(resolve=>{limit=setTimeout(resolve,12000);});
    const playback=Promise.resolve(voice).catch(()=>{});
    dialog.addEventListener('close',cleanup,options);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hold();},options);
    dialog.querySelector('.compareListen,.read')?.addEventListener('click',hold,options);
    if(footer){
      pause.textContent='Pause';
      pause.className='trailPause';
      go.className='trailNext';
      go.textContent='Next';
      pause.onclick=hold;
      go.onclick=advance;
      footer.append(pause,go);
      pause.focus({preventScroll:true});
    }
    if(document.hidden)hold();
    Promise.all([wait,Promise.race([playback,timeout])]).then(()=>{
      if(!done && !held && !document.hidden)advance();
    });
  };
})(window.Arcade);
