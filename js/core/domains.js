// Read-only view over the same first attempts used by Story. Grade tags use
// Learn.GL units (K = 2). Cross-domain placement is never a mastery award.
(function(A){
  'use strict';
  const groups=[
    ['Number sense',/^(count|pk_|t_count|compare$|p_(num|bigger|order)|e_numword|m_count|bb_(runs|count|onbase)|math:Counting)/],
    ['Place value',/^(pv_|teen|compare100|placevalue|tens|skip|e_(tens|skip)|math:Place value|third:(round|hundreds|tens)$)/],
    ['Operations',/^(a2?_|s2?_|add|sub|missing|make10|evenodd|arrays|e_(add|evenodd|make10)|m_(add|three|enough)|bb_(left|tied|towin|totie)|math:(Make Ten|Doubles|Number bonds|Subtraction|Share equally|Make groups|Multiply)|third:(groups|facts|split|patterns)$)/],
    ['Math reasoning',/^(wordprob|math:(compare:|Two steps)|third:steps|trail:reason)/],
    ['Geometry',/^(shapes|p_shape|sh_|third:(properties|shape)$|trail:geometry)/],
    ['Measurement',/^(time_|coin|money|m_change|third:(time|measure|area|join|graphs|plot)$|trail:measure)/],
    ['Fractions',/^third:(parts|line|whole|equal|compare)$/],
    ['Phonics',/^(letters|begsound|rhymes|cvc|digraph|longvowel|p_(letter|begin)|e_(rhyme|missing)|word:(first|middle|last)|third:decode)/],
    ['Spelling',/^(spelling|e_spell)/],
    ['Word recognition',/^(sight|e_sight|o_read)/],
    ['Vocabulary',/^(affixes|opposites|homophones|nounverb|e_(homo|prefix)|third:(grammar|vocab|edit)|trail:(vocab|context))/],
    ['Comprehension',/^(comprehension|passages|word:story|third:(story|craft|compareStories|info|sources))/],
    ['Mixed math',/^g2_(bb|mu)$/],
    ['Early concepts',/^(colors|p_color|t_|p_combo|o_)/],
    ['Topic practice',/^(an_|cs_|sw_|lt_|p_animal|bb_where|bonus_)/]
  ];
  const labels={context:'Which word fits?',geometry:'Geometry',measure:'Measurement',vocab:'Vocabulary',reason:'Math reasoning'};
  // Match the academic deck, never flip scores, streaks or prizes.
  const foodSkills=new Map([
    ['ff:compare:pk',['Number sense',2]],['ff:compare:g1',['Place value',3]],
    ['ff:compare:g2',['Place value',4]],['ff:g3:round3',['Place value',5]],
    ['ff:g3:frac',['Fractions',5]],['ff:g3:muldiv',['Operations',5]],
    ['ff:g3:equiv',['Operations',5]],['ff:g3:missing',['Operations',5]]
  ]);
  function domain(skill){return foodSkills.get(skill)?.[0] || groups.find(([,pattern])=>pattern.test(skill))?.[0];}
  function grade(skill,level=0){
    if(foodSkills.has(skill))return foodSkills.get(skill)[1];
    // Slugger stores level/choice count/stretch together to keep timings comparable.
    if(typeof level==='string' && level.includes('/'))level=Number(level.split('/')[0]);
    if(skill.startsWith('trail:'))return level+2;
    if(skill.startsWith('third:'))return 5;
    if(skill.startsWith('math:compare:'))return 3;
    if(/^word:(first|middle|last)$/.test(skill))return 2.5;
    if(skill==='spelling')return [null,2.5,3,3,3,3.5,3.5,4,4,4,4,4.5,4.5,5][level]??null;
    if(/^math:(Share equally|Make groups|Multiply)/.test(skill))return 5;
    return A.Learn?.gl(skill,level)??({
      count100:3,placevalue:3,compare100:3,tens:3,skip:4,addsub100:4,
      'math:Number bonds':2,'math:Make Ten':2,'math:Counting':1,'math:Place value':3,
      'math:Two steps':4,'math:Doubles':3,'math:Subtraction':2.5,'word:story0':3,'word:story1':3.5
    })[skill]??null;
  }
  const example=x=>A.PracticeEvidence.exampleKey(x);
  const solo=x=>x.ok && A.Evidence.classify(x).independent;
  const age=x=>(Date.parse(A.today())-Date.parse(x.day))/86400000;
  function recent(p){return A.PracticeEvidence.recent(p,42);}
  // Keep the first encounter with each item on each date. Replaying after
  // seeing an answer cannot turn that encounter into an independent check.
  function profile(rows,{round=false}={}){
    const distinct=new Map();
    rows=rows.filter(x=>!x.retry && x.isAcademic!==false);
    for(const x of rows){
      const id=[x.day,x.skill,x.level,example(x)].join('|');
      if(!distinct.has(id))distinct.set(id,x);
    }
    const last=[...distinct.values()].slice(-12), right=last.filter(solo);
    const items=new Set(right.map(x=>x.skill+'|'+example(x))).size;
    const days=new Set(right.map(x=>x.day)).size;
    const supported=rows.slice(-3).filter(x=>!solo(x)).length>=2;
    // Advancement uses the entire window. An isolated late miss has
    // the same weight as an early one. Repeated difficulty keeps support.
    const ready=!supported && items>=4 && right.length>=.8*last.length &&
      (round || rows.slice(-2).every(solo));
    // A later date needs a fresh, independently solved example.
    const retained=ready && days>=2 && last.some((x,i)=>{
      if(!solo(x))return false;
      const prior=last.slice(0,i);
      const same=y=>x.skill===y.skill && example(x)===example(y);
      // A previous miss or model on this item makes it practice, not
      // transfer. Allow older successes to rotate back into small decks.
      if(prior.slice(-3).some(same) || prior.some(y=>same(y)&&!solo(y)))return false;
      if((x.comparison || x.strategies) && !x.retention)return false;
      if(x.skill==='spelling' && x.level>=9 && !(x.retention && x.chunks?.length))return false;
      const earlier=prior.filter(y=>solo(y)&&y.day<x.day&&!same(y));
      return new Set(earlier.map(y=>y.skill+'|'+example(y))).size>=3;
    });
    const due=ready&&age(rows.at(-1))>=(retained?7:1);
    return {items,days,supported,ready,retained,due,correct:right.length,total:last.length};
  }
  function summary(p){
    const by=new Map();
    for(const x of recent(p)){
      const name=domain(x.skill);
      if(!name)continue;
      if(!by.has(name))by.set(name,[]);
      by.get(name).push(x);
    }
    return Array.from(by,([name,rows])=>({name,...profile(rows)}));
  }
  function floor(p){
    const recentMath=A.PracticeEvidence.recent(p).filter(x=>x.comparison||x.skill.startsWith('math:')||
      ['Operations','Number sense','Place value','Math reasoning'].includes(domain(x.skill))).slice(-8);
    // One late slip should not send a child back to shape recognition.
    // Repeated difficulty takes priority over older independent successes.
    if(recentMath.slice(-3).filter(x=>!solo(x)).length>=2)return 0;
    for(const tag of [3,2]){
      const seen=new Set();
      const rows=recentMath.filter(x=>{
        if((x.comparison?3:grade(x.skill,x.level))<tag || seen.has(example(x)))return false;
        seen.add(example(x));
        return true;
      });
      const correct=rows.filter(solo).length;
      if(correct>=3 && correct>=.8*rows.length)return tag;
    }
    return 0;
  }
  function placement(p,subject){
    const setting=p.levels?.[subject];
    if(['off','pk','k'].includes(setting)||p.math?.pin)return 0;
    return Math.min(3,Number(setting)||Math.max(0,(A.Age.of(p)||0)-5));
  }
  function plan(p,world){
    if(A.Story?.path(p)==='little')return null;
    const topic=['geometry','vocab','measure','reason','geometry'][world-2];
    if(!topic)return null;
    const subject=topic==='vocab'?'reading':'math';
    if(!placement(p,subject))return null;
    const history=recent(p),fresh=A.PracticeEvidence.recent(p);
    const attempts=A.PracticeEvidence.trailHistory(p);
    const rowsFor=(t,g)=>history.filter(x=>x.skill==='trail:'+t&&x.level===g);
    function pick(t){
      const start=placement(p,t==='vocab'?'reading':'math');
      if(!start)return null;
      let level=start;
      // A new strand starts from its own placement. One rung per set,
      // with a delayed check before advancing again.
      // Related work can trigger support. Only examples in this exact deck
      // count for an independent promotion.
      const related=fresh.filter(x=>domain(x.skill)===labels[t] &&
        Math.abs((grade(x.skill,x.level)??-10)-(start+2))<=.5);
      const prev=attempts.findLast(x=>x.skill==='trail:'+t && age(x)>=0);
      const needsHelp=!prev && profile(related).supported;
      if(needsHelp)level=Math.max(1,start-1);
      else if(!prev && start<3 && automatic(p,t==='vocab'?'reading':'math')){
        // Only direct practice in this strand can suggest a higher first
        // deck. Do not transfer a high overall math or reading score.
        const higher=fresh.filter(x=>domain(x.skill)===labels[t] &&
          grade(x.skill,x.level)===start+3);
        const skill=higher.at(-1)?.skill;
        if(sample(higher.filter(x=>x.skill===skill)).ready)level=start+1;
      }
      if(prev && Math.abs(prev.level-start)<=1)level=prev.level;
      const state=profile(rowsFor(t,level));
      const recall=t==='vocab' ? A.PracticeEvidence.skillChecks(p,'trail:vocab:'+level) : null;
      if(recall?.due)state.due=true;
      const support=state.supported && age(rowsFor(t,level).at(-1))<14;
      if(support)level=Math.max(1,level-1);
      else if(state.retained && !state.due && !recall?.waiting.size)level=Math.min(3,start+1,level+1);
      const selected=profile(rowsFor(t,level));
      if(recall?.due && !support)selected.due=true;
      return {topic:t,level,state:selected,guide:support || needsHelp};
    }
    const primary=pick(topic);
    if(!primary.guide && !primary.state.due){
      // The oldest due review gets the opening card. Each subject uses
      // its own placement. Do not take a question from a disabled subject.
      let oldest=0;
      for(const other of ['geometry','measure','reason','vocab']){
        if(other===topic)continue;
        const review=pick(other);
        if(!review?.state.due || review.guide)continue;
        const wait=age(rowsFor(other,review.level).at(-1));
        if(wait>oldest){
          oldest=wait;
          primary.review=review;
        }
      }
    }
    return primary;
  }
  // Small adjustment to the existing ladder target. Only compare work in
  // the same strand and grade band. A clock can corroborate, never demote.
  function target(p,skill,level,base){
    const tag=grade(skill,level),name=domain(skill);
    if(!name || tag==null)return base;
    const rows=A.PracticeEvidence.recent(p).filter(x=>domain(x.skill)===name &&
      Math.abs((grade(x.skill,x.level)??-10)-tag)<=.5).slice(-12);
    const state=profile(rows);
    if(state.supported)return Math.min(.94,base+.04);
    if(!state.ready)return base;
    const x=rows.at(-1);
    const fluent=A.PracticeEvidence.recommendation(p,x.skill,x.game,x.level).next==='stretch';
    return Math.max(.80,base-((fluent||state.retained) ? .04 : .02));
  }
  // First visits borrow only closely related evidence. An explicit family
  // level or a saved placement remains in charge. These are starting hints,
  // never mastery, and a slow correct answer weighs as much as a fast one.
  function automatic(p,subject){
    const age=A.Age?.of(p),setting=p?.levels?.[subject];
    return !!p && !p.guest && !p.math?.pin && (age==null || age>=6) &&
      (!setting || setting==='auto') && !p.learn?.probe?.[subject]?.asked &&
      A.Store?.settings?.placement!==false;
  }
  function sample(rows){
    const seen=new Set(), independent=[];
    for(const x of rows){
      if(x.retry || x.item==null || seen.has(example(x)))continue;
      seen.add(example(x));
      if(!x.help)independent.push(x);
    }
    const last=independent.slice(-6);
    const correct=last.filter(solo).length;
    const support=last.slice(-3).filter(x=>!x.ok).length>=2;
    return {support,ready:!support && correct>=4 && correct>=.8*last.length};
  }
  function entry(p,subject){
    if(!automatic(p,subject))return null;
    const rows=A.PracticeEvidence.recent(p);
    if(subject==='math'){
      const work=rows.filter(x=>foodSkills.has(x.skill) || x.skill==='trail:reason' || x.skill==='third:steps' || x.game==='math' &&
        /^math:(Number bonds|Make Ten|Place value|compare:|Two steps)/.test(x.skill));
      const skill=work.at(-1)?.skill;
      if(!skill)return null;
      if(foodSkills.has(skill)){
        // A comparison deck suggests a starting point, not mastery of
        // equations. Fractions and guided play cannot lift the opening.
        const last=work.at(-1);
        if(!solo(last) || domain(skill)==='Fractions' || grade(skill)<3 ||
           !sample(work.filter(x=>x.skill===skill && x.level===last.level)).ready)return null;
        return {skill:domain(skill)==='Place value'?'teen':'missing'};
      }
      const group=skill.startsWith('math:compare:')?'math:compare:':skill;
      const current=work.filter(x=>x.skill.startsWith(group));
      const {support,ready}=sample(current);
      // A missed story problem alone does not diagnose a calculation gap.
      if(group==='trail:reason' || group==='third:steps')return ready?{skill:'missing'}:null;
      if(support)return {skill:'make10',support:true};
      if(!ready)return null;
      if(group==='math:compare:' || group==='math:Two steps')return {skill:'missing'};
      return {skill:'teen'};
    }
    if(subject==='reading'){
      const work=rows.filter(x=>x.game==='word' && /^word:(first|middle|last|story[01])$/.test(x.skill));
      const story=work.at(-1)?.skill.startsWith('word:story');
      const current=work.filter(x=>x.skill.startsWith('word:story')===story);
      const {support,ready}=sample(current);
      if(support)return {skill:'cvc',support:true};
      if(!ready)return null;
      if(story)return {skill:'digraph'};
      if(new Set(current.filter(solo).map(x=>x.skill)).size===3)return {skill:'cvc',level:1};
    }
    return null;
  }
  A.Domains={automatic,sample,entry,target,domain,grade,profile,summary,floor,placement,plan,labels};
})(window.Arcade);
