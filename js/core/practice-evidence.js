// Observational only. No changes to placement, mastery, rewards or game speed.
(function(A){
  'use strict';
  const limit=400;
  let interruption=0;
  function interrupt(){ interruption++; }
  document.addEventListener('visibilitychange',interrupt);
  window.addEventListener('blur',interrupt);
  window.addEventListener('pagehide',interrupt);

  // Start only once controls are ready and narration has finished. Discard
  // interrupted samples instead of guessing how long the interruption lasted.
  function clock(){
    const epoch=interruption, start=performance.now();
    if(document.hidden) return null;
    return ()=>{
      const ms=Math.round(performance.now()-start);
      return epoch===interruption && !document.hidden && ms>=250 && ms<=60000 ? ms : null;
    };
  }
  function history(p){
    return Array.isArray(p?.learn?.practice) ? p.learn.practice : [];
  }
  function reset(p,skill){
    if(history(p).length) p.learn.practice=history(p).filter(x=>x.skill!==skill);
  }
  // A stable item fingerprint lets us detect repeats without saving prompts or responses.
  function fingerprint(value){
    let h=2166136261;
    for(const c of String(value)) h=Math.imul(h^c.charCodeAt(0),16777619);
    return h>>>0;
  }
  function record(p,game,skill,item,ok,{help=false,retry=false,level=0,clock=null}={}){
    if(!p || p.guest || !skill || item==null || typeof ok!=='boolean') return;
    const ms=clock && !help && !retry && !A.Age?.little?.(p) ? clock() : null;
    const list=history(p);
    list.push({game,skill,item:fingerprint(item),level,ok,help:!!help,retry:!!retry,ms,day:A.today()});
    if(list.length>limit) list.splice(0,list.length-limit);
    p.learn ||= {v:1,probe:{}};
    p.learn.practice=list;
    // Store the recommendation before the next attempt for later comparison.
    if(!retry) list[list.length-1].next=report(p,skill,game,level).next;
  }
  function median(values){
    const a=values.slice().sort((a,b)=>a-b), n=a.length;
    return (a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2;
  }
  // Compare like tasks within this child's history. Never demote for slow work.
  function report(p,skill,game,level=0){
    const rows=history(p).filter(x=>x.skill===skill && x.game===game && x.level===level);
    const first=rows.filter(x=>!x.retry).slice(-20);
    const solo=first.filter(x=>!x.help);
    const correct=solo.filter(x=>x.ok).length, n=solo.length;
    const distinct=new Set(solo.filter(x=>x.ok).map(x=>x.item)).size;
    const timed=rows.filter(x=>x.ok && !x.retry && !x.help && x.ms!=null).slice(-20);
    const recent=timed.slice(-5), earlier=timed.slice(0,-5);
    const ratio=earlier.length>=8 && new Set(timed.map(x=>x.item)).size>=6
      ? median(recent.map(x=>x.ms))/median(earlier.map(x=>x.ms)) : null;
    const last=first.slice(-2), helped=first.length-n;
    let next='observe';
    if(last.length===2 && last.every(x=>!x.ok && !x.help)) next='hint';
    else if(first.length>=5 && helped>=first.length/2)
      next=first.filter(x=>x.help && x.ok).length>=helped*.8 ? 'try unaided' : 'model';
    else if(n>=8){
      const rate=correct/n;
      if(rate<.60) next='check prerequisite';
      else if(rate<.75) next='model';
      else if(rate>=.90 && distinct>=6 && last.every(x=>x.ok && !x.help))
        next=rate>=.95 && ratio!==null && ratio<=.75 ? 'stretch' : 'probe';
      else next='practice';
    }
    return {correct,independent:n,helped,retries:rows.filter(x=>x.retry).length,distinct,ratio,next};
  }
  A.PracticeEvidence={record,report,history,reset,clock,interrupt};
})(window.Arcade);
