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
    ['Vocabulary',/^(affixes|opposites|homophones|nounverb|e_(homo|prefix)|third:(grammar|vocab|edit)|trail:vocab)/],
    ['Comprehension',/^(comprehension|passages|word:story|third:(story|craft|compareStories|info|sources))/],
    ['Mixed math',/^g2_(bb|mu)$/],
    ['Early concepts',/^(colors|p_color|t_|p_combo|o_)/],
    ['Topic practice',/^(an_|cs_|sw_|lt_|p_animal|bb_where|bonus_)/]
  ];
  const labels={geometry:'Geometry',measure:'Measurement',vocab:'Vocabulary',reason:'Math reasoning'};
  function domain(skill){return groups.find(([,pattern])=>pattern.test(skill))?.[0];}
  function grade(skill,level=0){
    // Slugger stores level/choice count/stretch together to keep timings comparable.
    if(typeof level==='string' && level.includes('/'))level=Number(level.split('/')[0]);
    if(skill.startsWith('trail:'))return level+2;
    if(skill.startsWith('third:'))return 5;
    if(skill.startsWith('math:compare:'))return 3;
    if(/^word:(first|middle|last)$/.test(skill))return 2.5;
    if(skill==='spelling')return [null,2.5,3,3,3,3.5,3.5,4,4][level]??null;
    if(/^math:(Share equally|Make groups|Multiply)/.test(skill))return 5;
    return A.Learn?.gl(skill,level)??({
      count100:3,placevalue:3,compare100:3,tens:3,skip:4,addsub100:4,
      'math:Number bonds':2,'math:Make Ten':2,'math:Counting':1,'math:Place value':3,
      'math:Two steps':4,'math:Doubles':3,'math:Subtraction':2.5,'word:story0':3,'word:story1':3.5
    })[skill]??null;
  }
  const solo=x=>x.ok&&!x.help&&!x.retry;
  const age=x=>(Date.parse(A.today())-Date.parse(x.day))/86400000;
  function recent(p){
    const today=Date.parse(A.today()),cutoff=today-42*86400000;
    return A.PracticeEvidence.trailHistory(p).filter(x=>{
      const day=Date.parse(x.day);
      return !x.retry && day<=today && day>cutoff;
    });
  }
  // Keep the first encounter with each item on each date. Replaying after
  // seeing an answer cannot turn that encounter into an independent check.
  function profile(rows){
    const distinct=new Map();
    for(const x of rows){
      const id=[x.day,x.skill,x.level,x.item].join('|');
      if(!distinct.has(id))distinct.set(id,x);
    }
    const last=[...distinct.values()].slice(-12), right=last.filter(solo);
    const items=new Set(right.map(x=>x.skill+'|'+x.item)).size;
    const days=new Set(right.map(x=>x.day)).size;
    const supported=rows.slice(-3).filter(x=>!solo(x)).length>=2;
    const ready=!supported && items>=4 && right.length>=.8*last.length && rows.slice(-2).every(solo);
    // A later date needs a fresh, independently solved example.
    const retained=ready&&days>=2&&right.some((x,i)=>right.slice(0,i).filter(y=>y.day!==x.day).length>=3&&
      right.slice(0,i).every(y=>x.skill!==y.skill||x.item!==y.item));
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
    const recentMath=recent(p).filter(x=>x.skill.startsWith('math:')||
      ['Operations','Number sense','Place value','Math reasoning'].includes(domain(x.skill))).slice(-8);
    const last=recentMath.at(-1);
    if(!last || !solo(last)||age(last)>=14)return 0;
    for(const tag of [3,2]){
      const rows=recentMath.filter(x=>grade(x.skill,x.level)>=tag);
      if(rows.filter(solo).length>=.8*rows.length &&
        new Set(rows.filter(solo).map(x=>x.item)).size>=3)return tag;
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
    const start=placement(p,subject);
    if(!start)return null;
    const history=recent(p);
    const rowsFor=(t,g)=>history.filter(x=>x.skill==='trail:'+t&&x.level===g);
    function pick(t){
      let level=start;
      // A new strand starts from its own placement. One rung per set,
      // with a delayed check before advancing again.
      // Related work can trigger support. Only examples in this exact deck
      // count for an independent promotion.
      const related=history.filter(x=>domain(x.skill)===labels[t] &&
        Math.abs((grade(x.skill,x.level)??-10)-(start+2))<=.5);
      const prev=history.filter(x=>x.skill==='trail:'+t).at(-1);
      if(!prev && profile(related).supported)level=Math.max(1,start-1);
      if(prev && Math.abs(prev.level-start)<=1)level=prev.level;
      const state=profile(rowsFor(t,level));
      if(state.supported)level=Math.max(1,level-1);
      else if(state.retained && !state.due)level=Math.min(3,start+1,level+1);
      const selected=profile(rowsFor(t,level));
      return {topic:t,level,state:selected,guide:state.supported || (!prev && profile(related).supported)};
    }
    const primary=pick(topic);
    if(subject==='math' && !primary.guide && !primary.state.due){
      for(const other of ['geometry','measure','reason']){
        if(other===topic)continue;
        const review=pick(other);
        if(review.state.due && Math.abs(review.level-primary.level)<=1) {
          primary.review=review;
          break;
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
    const rows=recent(p).filter(x=>domain(x.skill)===name &&
      Math.abs((grade(x.skill,x.level)??-10)-tag)<=.5).slice(-12);
    const state=profile(rows);
    if(state.supported)return Math.min(.94,base+.04);
    if(!state.ready)return base;
    const x=rows.at(-1);
    const fluent=A.PracticeEvidence.report(p,x.skill,x.game,x.level).next==='stretch';
    return Math.max(.80,base-((fluent||state.retained) ? .04 : .02));
  }
  A.Domains={target,domain,grade,profile,summary,floor,placement,plan,labels};
})(window.Arcade);
