// Practice recommendations. Never confer mastery or change arcade rewards.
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
  // Keep a bounded selection of evicted first answers for Story planning.
  // The last 400 events remain the only source for the general practice report.
  function trailHistory(p){
    return (p?.learn?.trailPast || []).concat(history(p).filter(x=>!x.retry));
  }
  function remember(p, row){
    if(row.retry)return;
    const group=x=>x.comparison || x.skill.startsWith('math:compare:') ? 'comparison' : x.skill;
    const key=group(row);
    if(key!=='comparison' && !/^(math:(Number bonds|Place value|Counting|Two steps)|word:(first|middle|last|story[01]))$/.test(key))return;
    const past=p.learn.trailPast ||= [];
    const {skill,game,item,ok,help,comparison,sequence,day}=row;
    past.push({skill,game,item,ok,help,comparison,sequence,day});
    const limit=key==='comparison'?20:6;
    if(past.filter(x=>group(x)===key).length>limit)past.splice(past.findIndex(x=>group(x)===key),1);
  }
  function reset(p,skill){
    if(p?.learn?.trailPast)p.learn.trailPast=p.learn.trailPast.filter(x=>x.skill!==skill);
    if(history(p).length) p.learn.practice=history(p).filter(x=>x.skill!==skill);
  }
  // A stable item fingerprint lets us detect repeats without saving prompts or responses.
  function fingerprint(value){
    let h=2166136261;
    for(const c of String(value)) h=Math.imul(h^c.charCodeAt(0),16777619);
    return h>>>0;
  }
  function record(p,game,skill,item,ok,{help=false,retry=false,level=0,clock=null,comparison=null,pattern=null,sequence=null}={}){
    if(!p || p.guest || !skill || item==null || typeof ok!=='boolean') return;
    const ms=clock && !help && !retry && !A.Age?.little?.(p) ? clock() : null;
    const list=history(p);
    list.push({game,skill,item:fingerprint(item),level,ok,help:!!help,retry:!!retry,ms,day:A.today()});
    const row=list[list.length-1];
    if(['large','small','difference'].includes(comparison)) row.comparison=comparison;
    if(['given','operation','near'].includes(pattern)) row.pattern=pattern;
    if(Number.isSafeInteger(sequence)) row.sequence=sequence;
    if(list.length>limit) list.splice(0,list.length-limit).forEach(x=>remember(p,x));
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
    const timed=solo.filter(x=>x.ok && x.ms!=null);
    const recent=timed.slice(-5), earlier=timed.slice(0,-5);
    const ratio=earlier.length>=8 && new Set(recent.map(x=>x.item)).size>=4 && new Set(timed.map(x=>x.item)).size>=6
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
  // Share the mathematical relationship across formats, never their response times.
  // A model is followed by a fresh independent check, even after a long run of misses.
  function comparisonPlan(p){
    const kinds=['large','small','difference'];
    const rows=trailHistory(p).filter(x=>x.comparison || x.skill.startsWith('math:compare:'));
    const local=rows.filter(x=>x.game==='math');
    const sequence=(local.at(-1)?.sequence ?? local.length-1)+1;
    const kind=x=>x.comparison || x.skill.split(':').pop();
    const last=rows.at(-1);
    const revisit=last && (!last.ok || last.help);
    // At most one bonus check per day across games. A same-day recovery
    // does not establish that the relationship stuck overnight.
    const today=A.today();
    const overdue=!revisit && last?.day<today && kinds.find(k=>{
      const recent=rows.filter(x=>kind(x)===k).slice(-5);
      const hard=recent.filter(x=>!x.ok||x.help);
      const day=hard.at(-1)?.day;
      return day && day<today && new Set(hard.map(x=>x.item)).size>=2 &&
        !recent.some(x=>x.day>day&&x.ok&&!x.help);
    });
    const missing=overdue || (!last ? kinds[0] : revisit ? kind(last) : kinds[(kinds.indexOf(kind(last))+1)%3]);
    const related=rows.filter(x=>kind(x)===missing);
    const model=!!(revisit && !last.ok && (last.help || related.at(-2)?.ok===false));
    const next=report(p,'math:compare:'+missing,'math').next;
    const harder=!overdue && !revisit && (next==='probe' || next==='stretch');
    const needsSupport=['hint','model','check prerequisite'].includes(next);
    // A corrected retry cannot clear a gap. Sample every unknown before adding
    // a second operation, including the smaller group and the difference.
    const solo=rows.slice(-5).filter(x=>x.ok&&!x.help);
    const readyForTwoSteps=!revisit && !overdue && !needsSupport &&
      new Set(solo.map(x=>x.item)).size>=4 && kinds.every(k=>solo.some(x=>kind(x)===k));
    return {sequence,missing,model,readyForTwoSteps,overdue:!!overdue,easier:!!revisit || needsSupport,harder,
      fewer:overdue || revisit || needsSupport ? false : next==='stretch' || sequence%6>=3};
  }
  A.PracticeEvidence={fingerprint,record,report,history,trailHistory,reset,clock,interrupt,comparisonPlan,get interruptCount(){return interruption;}};
})(window.Arcade);
