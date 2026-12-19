// Pick a short Story set, never award mastery or overwrite arcade ratings.
(function(A){
  'use strict';
  function plan(p){
    const rows=A.PracticeEvidence.history(p).filter(x=>!x.retry);
    const recent=key=>rows.filter(x=>x.skill.startsWith(key)||
      (key==='math:compare:'&&x.comparison));
    function ready(key,n=3){
      const last=recent(key).slice(-n-1);
      return new Set(last.filter(x=>x.ok&&!x.help).map(x=>x.item)).size>=n;
    }
    function support(key){
      const last=recent(key).slice(-2);
      return last.length===2&&last.every(x=>!x.ok||x.help);
    }
    function band(subject){
      const grade=p.levels?.[subject];
      if(grade==='k'||grade==='pk')return 0;
      if(Number(grade)>0)return Number(grade);
      return p.age==null?null:Math.max(0,A.Age.of(p)-5);
    }
    const earned=id=>p.skills?.[id]?.status==='mastered'&&!p.skills[id].placed;
    // Carry independent arcade work into the next lesson without calling it mastery.
    const practiced=(subject,id)=>earned(id)||(p.learn?.rate?.[subject]?.independent?.[id]||0)>=3;
    const math=band('math'),reading=band('reading');
    const bonds='math:Number bonds', tens='math:Place value', compare='math:compare:', steps='math:Two steps';
    const comparisons=recent(compare);
    const kinds=new Set(comparisons.slice(-5).filter(x=>x.ok&&!x.help)
      .map(x=>x.comparison||x.skill.split(':').pop()));
    const strong=ready(compare,4)&&kinds.size>=2;
    const latestStory=rows.filter(x=>x.skill===steps||x.skill.startsWith(compare)||x.comparison).at(-1);
    const review=support(steps)&&latestStory?.skill===steps;
    let topic='Compare groups';
    if(strong&&!review&&!A.PracticeEvidence.comparisonPlan(p).overdue)topic='Two steps';
    else if(support(compare)&&!ready(tens))topic='Place value';
    else if(!comparisons.length&&math!=null){
      const counting=math===0&&!ready('math:Counting')&&!practiced('math','count10');
      const needsBonds=math<2&&!ready(bonds)&&!practiced('math','make10');
      if(!ready(tens)&&!practiced('math','teen')){
        if(needsBonds)topic=counting?'Counting':'Number bonds';
        else topic='Place value';
      }
    }
    const sounds=rows.filter(x=>/^word:(first|middle|last)$/.test(x.skill));
    const last=sounds.slice(-6);
    const fluent=new Set(last.filter(x=>x.ok&&!x.help).map(x=>x.item)).size>=5;
    const stories=recent('word:story');
    const lastWord=rows.filter(x=>x.game==='word').at(-1);
    const revisitSounds=support('word:story0')&&lastWord?.skill==='word:story0';
    const read=!revisitSounds&&(fluent||practiced('reading','cvc')||reading>=2||stories.length>0);
    const reviewStory=support('word:story1')&&lastWord?.skill==='word:story1';
    const level=ready('word:story0')&&!reviewStory?1:0;
    return {topic,guide:support('math:'+topic)&&!recent('math:'+topic).at(-1)?.help,
      sounds,read,level,stories,offset:recent('math:'+topic).length};
  }
  A.TrailPractice={plan};
})(window.Arcade);
