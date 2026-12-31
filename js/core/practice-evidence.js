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
  function clock(now){
    const time=typeof now==='function'?now:()=>performance.now();
    const epoch=interruption, start=time();
    if(document.hidden) return null;
    return ()=>{
      const ms=Math.round(time()-start);
      return epoch===interruption && !document.hidden && ms>=250 && ms<=60000 ? ms : null;
    };
  }
  function history(p){
    return Array.isArray(p?.learn?.practice) ? p.learn.practice : [];
  }
  // Keep a bounded selection of evicted first answers for Story planning.
  // The last 400 events remain the only source for the general practice report.
  function trailHistory(p){
    return (p?.learn?.trailPast || []).concat(history(p)).filter(x=>x.isAcademic!==false && !x.untouched && !x.retry);
  }
  // A short window for immediate placement, independent of rotation and
  // retention. Compare local calendar dates, including across DST changes.
  function recent(p,days=14){
    const now=Date.parse(A.today());
    return trailHistory(p).filter(x=>{
      const age=now-Date.parse(x.day);
      return age>=0 && age<days*86400000;
    });
  }
  function remember(p,row){
    if(row.retry || row.isAcademic===false || row.untouched)return;
    // Preserve first attempts in eviction order. Old snapshots have no
    // level. Slugger's choice count/stretch suffix is a timing detail.
    const group=x=>x.comparison || x.skill.startsWith('math:compare:') ? 'comparison' :
      x.skill+'|'+String(x.level??0).split('/')[0];
    const key=group(row);
    const past=p.learn.trailPast ||= [];
    const {skill,game,item,ok,help,comparison,quantities,scene,sequence,day,level,topic,link,listened,strategies,chunks,fractionPair,trailSkill}=row;
    past.push({skill,game,item,ok,help,comparison,quantities,scene,sequence,day,level,topic,link,listened,strategies,chunks,fractionPair,trailSkill});
    const max=key==='comparison'?20:12;
    let n=0;
    for(let i=past.length-1;i>=0;i--){
      if(group(past[i])===key && ++n>max){past.splice(i,1);break;}
    }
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
  // Shared practice changes the order of eligible items, never grade or mastery.
  // Keep the original item, skill and response format for the assessment record.
  function fact(text){
    const q=String(text).replace(/^What[’']s /i,'').replace(/\s/g,'').replace('−','-');
    const product=/^([1-9]|10)[×x*]([1-9]|10)=?\??$/.exec(q);
    if(product){
      const [a,b]=product.slice(1).map(Number);
      return {topic:'Multiply',key:Math.min(a,b)+'×'+Math.max(a,b)};
    }
    const bond=/^([1-9])\+\?=10$/.exec(q);
    if(bond)return {topic:'Number bonds',key:'bond:'+bond[1]};
    const gap=/^([1-9]\d?)\+\?=(100|\d{1,2})$/.exec(q);
    if(gap && +gap[2]>+gap[1] && +gap[2]<=100)
      return {topic:'Missing addend',key:'gap:'+gap[1]+':'+gap[2]};
    const m=/^(\d{1,2})([+-])(\d{1,2})=?\??$/.exec(q);
    if(!m)return null;
    const a=+m[1], b=+m[3];
    if(m[2]==='-')return a>=b ? {topic:a<=10?'Subtraction':'Subtract',key:a+'-'+b} : null;
    const x=Math.min(a,b),y=Math.max(a,b);
    const topic=x===y?'Doubles':y===10 && x>0?'Place value':y<10 && x+y>10?'Make Ten':'Add';
    return {topic,key:x+'+'+y};
  }
  // Keep regrouping, operation and response format separate. Factor pairs
  // share a strategy only when they have a table in common.
  function strategies(link){
    if(!link || channel(link.topic)!=='math' || link.topic==='Match')return [];
    const {topic,key}=link;
    if(topic==='Multiply'){
      const [x,y]=key.split('×').map(Number);
      return x===1 ? ['identity'] : [...new Set([x,y])].map(n=>'table-'+n);
    }
    if(topic==='Number bonds')return ['bond'];
    const gap=topic==='Missing addend';
    const [a,b]=gap ? key.split(':').slice(1).map(Number) : key.split(/[+-]/).map(Number);
    if(!Number.isInteger(a)||!Number.isInteger(b))return [];
    const minus=key.includes('-');
    const total=gap ? b : minus ? a : a+b;
    const cross=gap ? b%10<a%10 : minus ? a%10<b%10 : a%10+b%10>=10;
    const range=total<=10?'10':total<=20?'20':total<=100?'100':'above100';
    return [range+(cross?'-cross':'-direct')];
  }
  function related(row,item){
    return row.topic===item.topic && Array.isArray(row.strategies) &&
      Array.isArray(item.strategies) && row.strategies.some(k=>item.strategies.includes(k));
  }
  // Recognizing a true equation and producing its answer are separate tasks.
  function match(text){
    const item=fact(text);
    return item && {topic:'Match',key:item.key};
  }
  function word(value,spell=false){
    if(typeof value!=='string')return null;
    const key=value.toLowerCase();
    return /^[a-z]{2,12}$/.test(key)?{topic:spell?'Spell':'Read',key}:null;
  }
  function question(q){
    const answer=q.choices?.[q.answer]?.label;
    if(q.skill==='cvc')return word(q.target)||word(answer);
    const text=String(q.text||'').replace(/<[^>]*>/g,' ').trim();
    // A counter, picture or comparison may ask for something other than a sum.
    if(q.pic || q.passage || q.listen || !/^\d+$/.test(String(answer)))return null;
    return fact(text);
  }
  // A choice suggests a useful check. It cannot establish why a child missed.
  function arithmeticCue(link,value){
    if(!link || link.topic==='Match' || !/^\d+$/.test(String(value)))return null;
    const nChoice=Number(value);
    if(link.topic==='Multiply'){
      const [a,b]=link.key.split('×').map(Number);
      if(nChoice===a*b)return null;
      if(nChoice===a+b)return {pattern:'sum',text:'That is the sum. Count '+a+' equal groups of '+b+'.'};
      if(Math.abs(nChoice-a*b)===b)return {pattern:'groups',text:'Check the number of groups. Each group has '+b+'.'};
      return null;
    }
    if(link.topic==='Missing addend'){
      const [,start,end]=link.key.split(':').map(Number);
      if(nChoice===end-start)return null;
      return {pattern:nChoice===start||nChoice===end?'given':'gap',
        text:'Count up from '+start+' to '+end+'. How many steps did you take?'};
    }
    const m=/^(\d+)([+-])(\d+)$/.exec(link.key);
    const bond=/^bond:([1-9])$/.exec(link.key);
    if(!m&&!bond)return null;
    const x=Number((m||bond)[1]), minus=m?.[2]==='-';
    const y=bond?10:+m[3], total=bond?10-x:minus?x-y:x+y, n=+value;
    if(n===total)return null;
    if(total>20 || x>20 || y>20){
      if(!minus && x%10+y%10>=10 && n===total-10)
        return {pattern:'carry',text:'Ten ones make another ten. Add it to the tens.'};
      if(minus && x%10<y%10 && n===total+10)
        return {pattern:'borrow',text:'You used one ten for the ones. Count the tens left.'};
      return null;
    }
    if(bond && n===x)return {pattern:'start',text:'Those dots were there first. Count the empty spaces.'};
    if(minus && n===y)return {pattern:'removed',text:'That many went away. Count what is left.'};
    if(link.topic==='Doubles' && n===x)return {pattern:'row',text:'That is one group. Add another group of '+x+'.'};
    if(total>=10 && n===total-10)return {pattern:'ones',text:'You counted the ones. Include the full ten too.'};
    if(!minus && !bond && n===10 && total>10)return {pattern:'ten',text:'You reached ten. Count on with the extra ones.'};
    if(Math.abs(n-total)===1)return n<total ?
      {pattern:'short',text:'One more to count. What comes just after '+n+'?'} :
      {pattern:'over',text:'One too many. What comes just before '+n+'?'};
    return null;
  }
  // Require two independent, distinct problems. A corrected retry or a
  // memorized replay cannot resolve the need for a fresh transfer check.
  function focusFor(rows,topic){
    const seen=new Set(), modeled=new Set();
    let pattern=null;
    for(const r of rows.slice(-12)){
      if(r.topic!==topic || r.retry)continue;
      if(r.help){modeled.add(r.link);continue;}
      if(r.ok && (seen.has(r.link)||modeled.has(r.link)))continue;
      if(r.ok || !r.pattern || pattern!==r.pattern)seen.clear();
      pattern=r.ok ? null : r.pattern;
      if(pattern)seen.add(r.link);
    }
    return seen.size>=2 ? {pattern,seen} : null;
  }
  function mathFocus(p,topic){return focusFor(linked(p,'math'),topic)?.pattern;}
  // Word Picnic has two valid letter matches. Only a conflict with a
  // visible letter is a decoding signal. Missing the clue is ambiguous.
  function contrastIndex(target,answer,blank){
    if(!/^[a-z]{3}$/.test(answer))return -1;
    const diff=[0,1,2].filter(i=>i!==blank && target[i]!==answer[i]);
    return diff.length===1 ? diff[0] : -1;
  }
  function shortWord(w){
    return /^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqstvwxz]$/.test(w);
  }
  function markSound(p,row,target,choice,contrast){
    const spell=(row.game==='hoops' && row.skill==='spelling' && row.level===1) ||
      (row.game==='bubble' && row.skill==='e_spell');
    const letter=row.game==='bubble' && row.skill==='e_missing';
    const blank=['word:first','word:middle','word:last'].indexOf(row.skill);
    if(!spell && !letter && !(row.game==='word' && blank>=0))return;
    if(!shortWord(target) || row.help || row.retry)return;
    if(!row.ok){
      const i=contrastIndex(target,choice,blank);
      // Store just the position and expected letter, never the child's guess.
      if(i>=0 && (!letter || i===contrast))row.sound=i+target[i];
      return;
    }
    // Only close needs this item actually tested. A modeled word or an
    // exact replay does not demonstrate transfer to a different word.
    const recentRows=linked(p,'reading').filter(r=>r!==row).slice(-12);
    if(recentRows.some(r=>r.link===row.link))return;
    const checked=new Set();
    for(const r of recentRows){
      if(!r.sound)continue;
      const i=Number(r.sound[0]);
      if((spell || i===contrast) && target[i]===r.sound[1])checked.add(r.sound);
    }
    if(checked.size)row.checked=[...checked];
  }
  function soundFocus(p,format){
    const rows=linked(p,'reading').slice(-12);
    const pending=new Map();
    const needs=new Set();
    for(const r of rows){
      if(r.help || r.retry)continue;
      // Reading a word cannot discharge a spelling need or vice versa.
      if(r.topic===format && Array.isArray(r.checked)){
        for(const key of r.checked){
          pending.delete(key);
          needs.delete(key);
        }
      }
      if(!r.sound)continue;
      if(!pending.has(r.sound))pending.set(r.sound,new Set());
      if(pending.get(r.sound).add(r.link).size>=2){
        needs.delete(r.sound);
        needs.add(r.sound);
      }
    }
    const active=[...needs].at(-1);
    if(!active)return null;
    const index=Number(active[0]), letter=active[1];
    return {index,letter,matches(w){
      return shortWord(w) && w[index]===letter &&
        !rows.some(r=>r.link===fingerprint(w));
    }};
  }
  function enabled(p){
    return !!p && !p.guest && !!A.Ladder?.on(p);
  }
  function channel(topic){
    return ['Read','Spell','Letter'].includes(topic)?'reading':'math';
  }
  function linked(p,subject){
    if(!enabled(p)||p.levels?.[subject]==='off')return [];
    return recent(p).filter(r=>r.link!=null && r.topic &&
      channel(r.topic)===subject).slice(-60);
  }
  // Wait for other first attempts or a new day. Do not let reading a word
  // discharge a spelling need, or count an assisted correction as a solve.
  function planner(p,game,subject){
    const rows=linked(p,subject);
    // Arcade rounds lose their local lists on reload. Keep rotating the
    // child's recent facts even if this is the only game they play.
    const arcade=['munch','baseball','football','bubble','math'].includes(game);
    const focus=new Map();
    if(subject==='math'){
      for(const topic of new Set(rows.slice(-12).filter(r=>r.pattern).map(r=>r.topic))){
        const match=focusFor(rows,topic);
        if(match)focus.set(topic,match);
      }
    }
    const recall=subject==='math' && rows.length ? skillChecks(p,'fact',game) : null;
    if(!rows.length || (!recall?.due && !focus.size && !arcade && !rows.some(r=>r.game!==game)))return null;
    const today=A.today(), recent=new Set(), latest=new Map();
    rows.forEach((r,i)=>{
      if(r.day===today && i>=rows.length-3)recent.add(r.link);
      if(!r.help)latest.set(r.topic+':'+r.link,i);
    });
    // Space successful practice by days, not taps. Repeating a word in
    // one sitting cannot earn a longer interval. Keep response formats separate.
    const review=new Set(), frequent=new Set();
    for(const [id,i] of latest){
      const r=rows[i];
      if(!r.ok)continue;
      const same=rows.filter(x=>x.topic===r.topic && x.link===r.link);
      if(same.filter(x=>x.day===today).length>=2)frequent.add(id);
      if(r.game===game || same.at(-1).help || r.day===today)continue;
      const miss=same.findLastIndex(x=>!x.ok || x.help);
      const days=new Set(same.slice(miss+1).map(x=>x.day)).size;
      // Only reliable, faster performance in the same game, skill and
      // level extends spacing. Slow or absent timing never erases a win.
      const gap=days>=3 ? 7 : days===2 ? 4 : miss>=0 ? 2 : 3;
      const elapsed=(Date.parse(today)-Date.parse(r.day))/86400000;
      if(elapsed<gap)continue;
      const fluent=days>=2 && report(p,r.skill,r.game,r.level,rows).next==='stretch';
      if(elapsed>=gap+(fluent?1:0))review.add(id);
    }
    const local=new Set(arcade ? rows.filter(r=>r.game===game && r.day===today)
      .slice(-10).map(r=>r.link) : []);
    // A fresh example after a miss in another game. Replaying the model,
    // even with the operands reversed, cannot close the need.
    const needs=[], later=[];
    if(subject==='math'){
      const seen=new Set();
      for(const row of rows){
        if(!row.strategies)continue;
        if(!row.ok || row.help){
          if(row.game!==game)needs.push(row);
        }else if(!seen.has(row.link)){
          for(let i=needs.length-1;i>=0;i--)if(related(needs[i],row))needs.splice(i,1);
          if(row.game!==game && row.day<today)later.push(row);
        }
        // A single opportunity per strategy per day. Keep any scheduled
        // exact-item review and any current errors ahead of these checks.
        if(row.day===today){
          for(let i=later.length-1;i>=0;i--)if(related(later[i],row))later.splice(i,1);
        }
        seen.add(row.link);
      }
    }
    const due=new Map();
    for(const i of latest.values()){
      const r=rows[i];
      if(r.game===game || r.ok || recent.has(r.link))continue;
      due.set(r.link,Math.max(i,due.get(r.link)??-1));
    }
    return {
      due:!!recall?.due || focus.size>0 || due.size>0 || review.size>0 || needs.length>0 || later.length>0,
      rank(item){
        if(!item || channel(item.topic)!==subject)return 0;
        const key=fingerprint(item.key);
        if(recent.has(key))return -1;
        const check=focus.get(item.topic);
        if(check?.seen.has(key))return -1;
        if(recall?.due && !(game==='math' && lessonSupport(p,item.topic)) && !rows.some(r=>r.link===key) &&
           strategies(item).some(s=>'fact:'+item.topic+':'+s===recall.dueKey))return 2.5;
        const i=due.get(key);
        // A later independent success in this format clears its own prompt.
        const id=item.topic+':'+key;
        if(i!=null && !(latest.get(id)>i))return rows[i].day===today?1:2;
        if(frequent.has(id))return -1;
        // Preserve delayed review and the game's own teaching overrides.
        if(local.has(key) && !review.has(id))return -.25;
        if(check && !rows.some(r=>r.link===key))return .75;
        if((needs.length || later.length) && !rows.some(r=>r.link===key)){
          const candidate={topic:item.topic,strategies:strategies(item)};
          if(needs.some(row=>related(row,candidate)))return .65;
          if(later.some(row=>related(row,candidate)))return .35;
        }
        return review.has(id)?0.5:0;
      },
      // Keep the game's preferred order and random tie breaking.
      best(items,identify){
        let best=[],score=-Infinity;
        for(const item of items){
          const n=this.rank(identify(item));
          if(n>score){best=[];score=n;}
          if(n===score)best.push(item);
        }
        return best;
      }
    };
  }
  // Two different first-try misses warrant a model. A completed model gets
  // a fresh independent check. A single miss never changes the lesson.
  function lessonSupport(p,topic){
    const rows=linked(p,'math').filter(r=>r.topic===topic);
    const last=rows.at(-1);
    if(!last || last.help)return false;
    if(!last.ok && focusFor(linked(p,'math'),topic))return true;
    if(last.game==='math')return false;
    const tries=rows.filter(r=>!r.help).slice(-2);
    return tries.length===2 && tries.every(r=>!r.ok) && tries[0].link!==tries[1].link;
  }
  function familiar(p,topic){
    // Reopen an existing lesson independently only after new evidence.
    // Count local wins too, so returning to the lesson preserves the streak.
    const rows=linked(p,'math').filter(r=>r.topic===topic).slice(-3);
    return rows.every(r=>r.ok && A.Evidence.classify(r).independent)
      && new Set(rows.map(r=>r.link)).size===3;
  }
  // An observation is not a mastery award. Compare only the same topic
  // and response format. An exact replay is not evidence of generalization.
  function followUp(prior,row){
    if(!row.ok || !A.Evidence.classify(row).independent)return null;
    // A changed answer order, new game or new nouns alone don't demonstrate
    // generalization. Older rows without comparable quantities cannot certify it.
    if(row.comparison){
      if(row.quantities==null || row.scene==null)return null;
      const same=prior.filter(x=>x.comparison===row.comparison && x.isAcademic!==false);
      if(same.some(x=>x.quantities===row.quantities))return null;
      const wins=same.filter((x,i)=>x.ok && A.Evidence.classify(x).independent &&
        !same.slice(0,i).some(y=>y.quantities===x.quantities) &&
        x.quantities!=null && x.scene!=null && x.scene!==row.scene);
      const transfer=wins.some(x=>x.game!==row.game);
      const retention=wins.some(x=>x.day<row.day);
      return transfer || retention ? {transfer,retention} : null;
    }
    const linked=row.topic && row.link!=null;
    if(row.skill==='spelling' && row.level>=9 && !linked)return null;
    // This unit mixes multiplication, division and unknown factors.
    if(row.skill==='third:facts' && !linked)return null;
    const same=prior.filter(x=>x.isAcademic!==false).filter(x=>linked ? x.topic===row.topic && x.link!=null :
      x.game===row.game && x.skill===row.skill && x.level===row.level);
    const repeated=x=>row.fractionPair!=null ? x.fractionPair===row.fractionPair || x.item===row.item : linked ? x.link===row.link : x.item===row.item;
    if(same.some(repeated))return null;
    const wins=same.filter((x,i)=>{
      if(row.trailSkill && row.trailSkill!==x.trailSkill)return false;
      if(row.strategies && (!related(x,row) || same.slice(0,i).some(y=>y.link===x.link)))return false;
      if(!x.ok || !A.Evidence.classify(x).independent)return false;
      // Reading an initial sound and changing a vowel are distinct tasks.
      if(row.topic==='Read' || row.topic==='Spell'){
        if(x.skill!==row.skill || x.level!==row.level)return false;
        // Older upper-stage rows lack a pattern. Stage alone cannot prove retention.
        if((row.skill==='spelling' && row.level>=9) || row.chunks?.length || x.chunks?.length)
          return !!row.chunks?.some(k=>x.chunks?.includes(k));
      }
      return true;
    });
    const retention=wins.some(x=>x.day<row.day);
    const transfer=!!linked && wins.some(x=>x.game!==row.game);
    return retention || transfer ? {retention,transfer} : null;
  }
  function record(p,game,skill,item,ok,options={}){
    const {academic,help,retry,listened}=A.Evidence.classify(options);
    if(!academic)return;
    const {level=0,clock=null,comparison=null,pattern=null,choice=null,contrast=null,sequence=null}=options;
    let link=options.link ?? null;
    if(!p || p.guest || !skill || item==null || typeof ok!=='boolean') return;
    const ms=clock && !help && !retry && !A.Age?.little?.(p) ? clock() : null;
    const list=history(p);
    list.push({game,skill,item:fingerprint(item),level,ok,help:!!help,retry:!!retry,ms,day:A.today()});
    const row=list[list.length-1];
    if(game==='puzzle' && /^trail:(geometry|reason|measure|vocab)$/.test(skill)){
      const card=A.TrailCards?.[skill.slice(6)+level]?.[sequence];
      if(card && card.id===item)row.trailSkill=A.TrailCoach.strategy(card);
    }
    if(skill==='ff:g3:frac' && options.fractionPair)row.fractionPair=fingerprint(options.fractionPair);
    if(listened || options.listened===false)row.listened=listened;
    if(!link && game==='hoops' && skill==='spelling')link=word(item,true);
    if(!link && game==='word' && /^word:(first|middle|last)$/.test(skill))link=word(item);
    if(link && enabled(p) && p.levels?.[channel(link.topic)]!=='off'){
      row.link=fingerprint(link.key);
      row.topic=link.topic;
      const groups=strategies(link);
      if(groups.length)row.strategies=groups;
      if(game==='hoops' && skill==='spelling' && level>=2 && !help && !retry){
        const chunks=A.Hoops?.chunks?.(item,level,ok?item:choice);
        if(chunks?.length && (ok || typeof choice==='string'))row.chunks=chunks;
      }
      if(link.topic==='Read'||link.topic==='Spell'||link.topic==='Letter')markSound(p,row,item,choice,contrast);
      if(!ok && !help && !retry){
        const cue=arithmeticCue(link,choice);
        if(cue)row.pattern=cue.pattern;
      }
    }
    if(['large','small','difference'].includes(comparison)){
      row.comparison=comparison;
      const q=options.story;
      if(q?.missing===comparison){
        Object.assign(row,comparisonStamp(q));
        // Mirror Math Picnic's feedback cues without saving the selected number.
        if(!ok && !help && !retry && /^\d+$/.test(String(choice))){
          const n=Number(choice);
          const otherOp=comparison==='large' ? Math.abs(q.extra-q.small) :
            q.big+(comparison==='small'?q.extra:q.small);
          if([q.small,q.big,q.extra].includes(n))row.pattern='given';
          else if(n===otherOp)row.pattern='operation';
          else if(Math.abs(n-q.answer)===1)row.pattern='near';
        }
      }
    }
    if(['given','operation','near'].includes(pattern)) row.pattern=pattern;
    if(Number.isSafeInteger(sequence)) row.sequence=sequence;
    const check=followUp(list.slice(-61,-1),row);
    if(check)Object.assign(row,check);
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
  function recommendation(p,skill,game,level=0){
    return report(p,skill,game,level,recent(p));
  }
  function report(p,skill,game,level=0,source=history(p)){
    const rows=source.filter(x=>x.skill===skill && x.game===game && x.level===level);
    const first=rows.filter(x=>!x.retry && A.Evidence.classify(x).academic).slice(-20);
    const solo=first.filter(x=>A.Evidence.classify(x).independent);
    const correct=solo.filter(x=>x.ok).length, n=solo.length;
    const distinct=new Set(solo.filter(x=>x.ok).map(exampleKey)).size;
    const timed=solo.filter(x=>x.ok && x.ms!=null);
    const recent=timed.slice(-5), earlier=timed.slice(0,-5);
    const ratio=earlier.length>=8 && new Set(recent.map(exampleKey)).size>=4 && new Set(timed.map(exampleKey)).size>=6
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
    const listening=first.filter(x=>x.listened);
    const laterDay=solo.some(x=>x.ok && x.retention);
    const otherGame=solo.some(x=>x.ok && x.transfer);
    const pairs=new Set(solo.filter(x=>x.ok && x.quantities!=null).map(x=>x.quantities)).size;
    return {pairs,laterDay,otherGame,listening:listening.length,listeningCorrect:listening.filter(x=>x.ok).length,correct,independent:n,helped,retries:rows.filter(x=>x.retry).length,distinct,ratio,next};
  }
  // Reconstruct reviews from dated first attempts, including older saves.
  // Calendar gaps of 1, 2 and 4 days give checks on days 1, 3 and 7.
  // A late visit moves the remaining checks forward rather than stacking them.
  function reviewState(p,subject,identify,game,readingLevel,identity){
    const pending=new Map(), confirmed=new Map(), waiting=new Set();
    const result={due:null,waiting,confirmed};
    if(!enabled(p) || p.levels?.[subject]==='off')return result;
    const day=date=>Date.parse(date)/86400000;
    const today=day(A.today());
    let used=false;
    const exposed=new Set();
    for(const row of recent(p)){
      // Helped spelling attempts may lack a diagnosed letter pattern.
      // Remember the example before filtering by pattern.
      const token=identity && row.day+'|'+identity(row);
      const replay=identity && exposed.has(token);
      if(identity)exposed.add(token);
      for(const key of [].concat(identify(row))){
        if(!key)continue;
        const now=day(row.day), state=pending.get(key);
        const due=state && now>=state.due;
        if(due && now===today)used=true;
        if(!row.ok){
          pending.set(key,{due:now+1,stage:0,row,seen:new Set()});
          waiting.add(key);
          confirmed.delete(key);
        }else if(due){
          // A second look at today's model cannot substitute for recall.
          // A miss restarts the schedule. Other help leaves the check open.
          const id=identity?identity(row):subject==='reading'?row.sequence:exampleKey(row);
          const turn=now+'|'+id;
          if(replay || state.seen.has(turn))continue;
          state.seen.add(turn);
          if(!A.Evidence.classify(row).independent)continue;
          const fresh=identity ? id!==identity(state.row) : subject==='reading' ?
            (readingLevel==null ? row.sequence!==state.row.sequence :
              A.Grade1Words.sameReadingTask(readingLevel,row.sequence,state.row.sequence)) :
            row.quantities!=null && state.row.quantities!=null ?
              row.quantities!==state.row.quantities && row.scene!==state.row.scene :
              row.item!==state.row.item;
          if(!fresh)continue;
          waiting.delete(key);
          confirmed.set(key,row);
          if(state.stage===2)pending.delete(key);
          else pending.set(key,{due:now+(state.stage===0?2:4),stage:state.stage+1,row,seen:new Set()});
        }
      }
    }
    if(used)return result;
    // Prefer a change of game only on a tie. Never delay an older review
    // or require the child to leave a game to complete a check.
    let first;
    for(const [key,state] of pending){
      if(state.due>today)continue;
      if(!first || state.due<first.due ||
         (state.due===first.due && game && first.row.game===game && state.row.game!==game))first={...state,key};
    }
    if(first)result.dueKey=first.key;
    result.due=first?.row || null;
    return result;
  }
  // Compare only equivalent tasks. Arithmetic links already canonicalize
  // commuted facts. A spelling pattern stays within its spelling stage.
  function skillKeys(row){
    if(row.skill==='ff:g3:frac' && row.fractionPair!=null)return ['fraction'];
    // A saved index is safe to interpret only if its stable card ID
    // still matches the fingerprint. Never guess from the grade alone.
    if(row.skill.startsWith('trail:')){
      const card=A.TrailCards?.[row.skill.slice(6)+row.level]?.[row.sequence];
      const target=row.trailSkill || (card && fingerprint(card.id)===row.item && A.TrailCoach.strategy(card));
      if(target)return [row.skill+':'+row.level+':'+target];
    }
    if(row.skill==='trail:vocab' || row.skill==='trail:context')return [row.skill+':'+row.level];
    if(row.game==='hoops' && row.skill==='spelling' && row.link!=null)
      return (row.chunks||[]).map(c=>'spell:'+row.level+':'+c);
    if(row.link!=null)return (row.strategies||[]).map(s=>'fact:'+row.topic+':'+s);
    return [];
  }
  function skillChecks(p,group,game){
    const subject=group==='fact'||group==='fraction'||/^trail:(geometry|reason|measure)/.test(group)?'math':'reading';
    return reviewState(p,subject,r=>skillKeys(r).filter(k=>k===group || k.startsWith(group+':')),
      game,null,r=>r.fractionPair??r.link??r.item);
  }
  function spacedReview(p,subject,identify){
    return reviewState(p,subject,identify).due;
  }
  function comparisonChecks(p,game){
    return reviewState(p,'math',comparisonKind,game);
  }
  // Only fingerprints are saved. The question, names and answer stay in memory.
  // New characters or a different sentence order do not change the math.
  // Older profiles without a quantity fingerprint keep their item key.
  function exampleKey(x){
    return x.quantities==null ? x.item : 'pair:'+x.quantities;
  }
  function comparisonStamp(q){
    return {quantities:fingerprint([q.big,q.small]),scene:fingerprint([q.largeName,q.smallName])};
  }
  function freshComparison(p,kind,draw,story=card=>card){
    if(!enabled(p) || p.levels?.math==='off')return draw(0);
    const recentCards=recent(p).filter(x=>x.comparison===kind && x.quantities!=null).slice(-5);
    const last=recentCards.at(-1);
    if(!last)return draw(0);
    // The last card may be a same-day recovery, not the original miss.
    const due=spacedReview(p,'math',x=>x.comparison===kind && kind);
    const anchor=due?.comparison===kind && due.quantities!=null ? due : last;
    let best,score=-1;
    for(let i=0;i<12;i++){
      const card=draw(i), stamp=comparisonStamp(story(card));
      const rank=8*(stamp.quantities!==anchor.quantities && stamp.scene!==anchor.scene)+
        4*(stamp.quantities!==last.quantities)+2*(stamp.scene!==last.scene)+
        Number(!recentCards.some(x=>x.quantities===stamp.quantities));
      if(rank>score){best=card;score=rank;}
      if(rank===15)break;
    }
    return best;
  }
  const comparisonKind=x=>x.comparison || (x.skill.startsWith('math:compare:') && x.skill.split(':').pop());
  // Revisit the relationship in a different game, only inside a
  // word-problem slot. Never transfer reaction times between games.
  function pendingComparison(rows,game){
    // One outstanding need per unknown. A different comparison cannot
    // discharge it. A guided answer never closes a need.
    const pending=new Map();
    for(const row of rows){
      const kind=comparisonKind(row);
      if(!row.ok || row.help){
        pending.delete(kind);
        pending.set(kind,row);
      }else pending.delete(kind);
    }
    return [...pending.values()].reverse().find(row=>row.game!==game && row.day===A.today());
  }
  function comparisonReview(p,game){
    if(!enabled(p)||p.levels?.math==='off')return null;
    const rows=recent(p).filter(comparisonKind);
    if(!rows.length)return null;
    const today=pendingComparison(rows,game);
    if(today)return comparisonKind(today);
    const due=comparisonChecks(p,game).due;
    if(due)return comparisonKind(due);
    return null;
  }
  function comparisonPlan(p){
    const kinds=['large','small','difference'];
    const rows=recent(p).filter(x=>x.comparison || x.skill.startsWith('math:compare:'));
    const local=trailHistory(p).filter(x=>x.game==='math' && x.skill.startsWith('math:compare:'));
    const sequence=(local.at(-1)?.sequence ?? local.length-1)+1;
    const kind=x=>x.comparison || x.skill.split(':').pop();
    const pending=enabled(p) && p.levels?.math!=='off' && pendingComparison(rows);
    const last=pending || rows.at(-1);
    const revisit=last && (!last.ok || last.help);
    const checks=comparisonChecks(p,'math'), due=checks.due;
    const overdue=due && (!revisit || last.day!==A.today()) && kind(due);
    const missing=overdue || (!last ? kinds[0] : revisit ? kind(last) : kinds[(kinds.indexOf(kind(last))+1)%3]);
    const related=rows.filter(x=>kind(x)===missing);
    const model=!!(revisit && !last.ok && (last.help || related.at(-2)?.ok===false));
    const next=recommendation(p,'math:compare:'+missing,'math').next;
    const canStretch=!checks.waiting.has(missing) && !overdue && !revisit;
    const harder=canStretch && (next==='probe' || next==='stretch');
    const needsSupport=['hint','model','check prerequisite'].includes(next);
    // A corrected retry cannot clear a gap. Sample every unknown before adding
    // a second operation, including the smaller group and the difference.
    const windowRows=rows.slice(-5);
    const solo=windowRows.filter((x,i)=>x.ok&&!x.help &&
      !windowRows.slice(i+1).some(y=>kind(y)===kind(x)&&(!y.ok||y.help)));
    const readyForTwoSteps=!checks.waiting.size && !revisit && !overdue && !needsSupport &&
      new Set(solo.map(exampleKey)).size>=4 && kinds.every(k=>solo.some(x=>kind(x)===k));
    // Use the specific cue again only after two matching independent errors.
    const pattern=model && last.pattern && last.pattern===related.at(-2)?.pattern ? last.pattern : null;
    return {sequence,missing,model,pattern,readyForTwoSteps,overdue:!!overdue,easier:!!revisit || needsSupport,harder,
      fewer:canStretch && !needsSupport && (next==='stretch' || sequence%6>=3)};
  }
  A.PracticeEvidence={skillChecks,skillKeys,reviewState,comparisonChecks,exampleKey,freshComparison,followUp,contrastIndex,soundFocus,arithmeticCue,mathFocus,spacedReview,wordFingerprint:fingerprint,fact,match,word,question,planner,lessonSupport,familiar,fingerprint,record,report,recommendation,history,trailHistory,recent,reset,clock,interrupt,comparisonReview,comparisonPlan,get interruptCount(){return interruption;}};
})(window.Arcade);
