// Pick a short Story set, never award mastery or overwrite arcade ratings.
(function(A){
  'use strict';
  function plan(p){
    const rows=A.PracticeEvidence.recent(p);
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
    const practiced=id=>earned(id)||A.Ladder.evidence(p.skills?.[id]).practiced;
    const math=band('math'),reading=band('reading');
    const bonds='math:Number bonds', tens='math:Place value', compare='math:compare:', steps='math:Two steps';
    const comparisons=recent(compare);
    const latestStory=rows.filter(x=>x.skill===steps||x.skill.startsWith(compare)||x.comparison).at(-1);
    const review=support(steps)&&latestStory?.skill===steps;
    let topic='Compare groups';
    if(!review&&A.PracticeEvidence.comparisonPlan(p).readyForTwoSteps)topic='Two steps';
    else if(!comparisons.length&&math!=null){
      const counting=math===0&&!ready('math:Counting')&&!practiced('count10');
      const needsBonds=math<2&&!ready(bonds)&&!practiced('make10');
      if(!ready(tens)&&!practiced('teen')){
        if(needsBonds)topic=counting?'Counting':'Number bonds';
        else topic='Place value';
      }
    }
    // Borrow a start only until the lesson collects its own answers.
    // Never treat repeated tiles, assisted turns or a sports result as a test.
    let openingHelp=false;
    if(A.Domains?.automatic(p,'math') && !rows.some(x=>x.game==='math') && !comparisons.length){
      const mathWork=rows.filter(x=>['Operations','Place value'].includes(A.Domains.domain(x.skill))
        && ['munch','baseball','football','bubble','stand'].includes(x.game));
      const last=mathWork.at(-1)?.skill;
      const trial=A.Domains.sample(mathWork.filter(x=>x.skill===last));
      if(trial.support){
        topic='Number bonds';
        openingHelp=true;
      }else if(trial.ready){
        if(['pv_tens','teen','pv_compare','pv_ten_more','pv_hto'].includes(last))topic='Compare groups';
        else if(topic==='Number bonds' && A.Domains.grade(last)>=2)topic='Place value';
      }
    }
    // Fresh, independent work in one arithmetic skill can replace a
    // starter lesson. A weak comparison or a family override still wins.
    const D=A.Domains;
    if(D?.automatic(p,'math') && math>=1 && !comparisons.length && !openingHelp &&
        ['Number bonds','Place value'].includes(topic)){
      const related=rows.filter(x=>['Operations','Place value'].includes(D.domain(x.skill)));
      const last=related.at(-1);
      if(last && !last.help && last.ok && D.grade(last.skill,last.level)>=3 &&
         !D.profile(related).supported && D.sample(related.filter(x=>
           x.skill===last.skill && x.level===last.level)).ready)topic='Compare groups';
    }
    // Grade 3 starts with equal groups. Use a model on difficulty, not a
    // reset to making ten. Keep existing comparison remediation in place.
    const groups=['Multiply','Share equally','Make groups'];
    const groupRow=x=>groups.some(name=>x.skill==='math:'+name);
    const groupWork=rows.filter(groupRow);
    if(D?.placement(p,'math')===3 && !review && !support(compare) &&
        !p.guest && A.Store.settings.placement!==false){
      const facts=rows.filter(x=>x.skill==='ff:g3:muldiv'||x.skill==='third:facts'||groupRow(x));
      openingHelp=D.profile(facts).supported;
      topic=groups[(groupWork.length+Math.floor(groupWork.length/12))%3];
      if(openingHelp && groupWork.length)topic=groupWork.at(-1).skill.slice(5);
    }
    const sounds=rows.filter(x=>/^word:(first|middle|last)$/.test(x.skill));
    const last=sounds.slice(-6);
    const independent=last.filter(x=>x.ok&&!x.help);
    const fluent=new Set(independent.map(x=>x.item)).size>=5 &&
      new Set(independent.map(x=>x.skill)).size===3;
    const stories=recent('word:story');
    // Return from a support set after varied independent practice. A single
    // unrelated word or an assisted answer cannot erase the support need.
    function recovering(key,match){
      if(!support(key))return false;
      // A correct narrated story is listening practice. It doesn't establish
      // independent reading, but two such successes aren't reading failures.
      if(recent(key).slice(-2).every(x=>x.ok && (x.listened || (x.listened==null && A.ReadAloud?.on(p)))))return false;
      const since=rows.slice(rows.lastIndexOf(recent(key).at(-1))+1).filter(match).slice(-4);
      return !since.at(-1)?.ok || since.at(-1).help ||
        new Set(since.filter(x=>x.ok&&!x.help).map(x=>x.item)).size<3;
    }
    const revisitSounds=recovering('word:story0',x=>sounds.includes(x));
    const phonics=rows.filter(x=>['cvc','digraph','longvowel','begsound'].includes(x.skill));
    const startReading=A.Domains?.automatic(p,'reading') && !sounds.length && !stories.length ?
      A.Domains.sample(phonics.filter(x=>x.skill===phonics.at(-1)?.skill)) : null;
    const read=!revisitSounds && !startReading?.support &&
      (fluent||practiced('cvc')||reading>=2||stories.length>0||
       (startReading?.ready && phonics.at(-1)?.skill!=='begsound'));
    const reviewStory=recovering('word:story1',x=>x.skill==='word:story0');
    // Do not skip a pending first recall check by leaving its passage
    // bank. Keep established readers at their current level after a slip.
    const firstCheck=!stories.some(x=>x.skill==='word:story1') &&
      A.Grade1Words?.readingChecks(p,0,'word').waiting.size;
    const level=ready('word:story0')&&!reviewStory&&!firstCheck?1:0;
    const guide=openingHelp || A.PracticeEvidence.lessonSupport(p,topic) ||
      (support('math:'+topic)&&!recent('math:'+topic).at(-1)?.help);
    return {topic,guide,
      sounds,read,level,stories,offset:groups.includes(topic)?groupWork.length:recent('math:'+topic).length};
  }
  // The two Meadow paths borrow the grade decks without advancing
  // another world. A visit is cosmetic, only the actual answers count.
  function paths(p,k=0){
    if(A.Story2.simple(p) || A.Story.path(p)==='little')return [];
    const stops=A.Story2.LEVELS[k];
    const mathDeck=[0,4,2,5,2,4,5][k];
    const routes=k?[
      ['context',3,1,'Word Hunt','Complete the sentence.'],
      ['math',mathDeck,3,'Puzzle Hunt','Solve four '+({2:'shape',4:'measurement',5:'number'})[mathDeck]+' puzzles.']
    ]:[
      ['vocab',3,1,'Berry Clues','Find the word that fits.'],
      ['reason',5,3,'Basket Detective','Solve picnic number puzzles.']
    ];
    return routes.flatMap(([id,world,after,name,task])=>{
      if(!A.Story2.passed(p,stops[after]))return [];
      const puzzle=A.Domains.plan(p,world);
      if(!puzzle)return [];
      // Stay on the advertised subject, including when a review is due.
      delete puzzle.review;
      if(id==='context'){
        puzzle.topic='context';
        // A spelling or vocabulary score alone cannot raise the reading level.
        const start=A.Domains.placement(p,'reading');
        const recent=A.PracticeEvidence.recent(p).filter(x=>x.skill==='trail:context'&&Math.abs(x.level-start)<=1);
        const profile=A.Domains.profile(recent.filter(x=>x.level===start));
        const struggling=recent.slice(-3).filter(x=>!x.ok||x.help).length>=2;
        const checks=A.PracticeEvidence.skillChecks(p,'trail:context:'+start);
        puzzle.guide=struggling;
        puzzle.level=Math.max(1,Math.min(3,start+(struggling?-1:profile.retained&&!profile.due&&!checks.waiting.size&&!checks.due?1:0)));
      }
      const key=k?k+'-'+id:id;
      const due=A.PracticeEvidence.skillChecks(p,'trail:'+puzzle.topic+':'+puzzle.level).due;
      return [{id:key,name,task,puzzle,done:!!p.meadowPaths?.[key],due:due?.day}];
    }).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));
  }

  function rescue(p,k=0){
    if(k){
      // Use the world's decks even when the optional trails were skipped.
      // A guided first example is followed by a fresh independent attempt.
      // Keep a fluent strand brief and revisit a recent miss first.
      const recent=A.PracticeEvidence.recent(p);
      const set=paths(p,k).map(({puzzle})=>{
        const rows=recent.filter(x=>x.skill==='trail:'+puzzle.topic && x.level===puzzle.level);
        const last=rows.at(-1);
        const revisit=!!last && (!last.ok || last.help ||
          !!A.PracticeEvidence.skillChecks(p,'trail:'+puzzle.topic+':'+puzzle.level).due);
        const count=A.Domains.profile(rows).ready && !puzzle.guide ? 1 : 2;
        return {game:'math',puzzle,count,revisit};
      }).sort((a,b)=>Number(b.revisit)-Number(a.revisit));
      // Reuse one of the two context turns for a fresh reading challenge.
      // Keep a guided pair together and never add another required answer.
      const words=set.find(r=>r.puzzle.topic==='context');
      if(words?.count===2 && !words.puzzle.guide && !words.revisit &&
          p.levels?.reading!=='off' && !p.guest && A.Ladder?.on(p)){
        const practice=plan(p);
        const samples=practice.read ? recent.filter(r=>r.skill==='word:story'+practice.level ||
          (r.skill==='comprehension' && String(r.level).split('/')[0]===String(practice.level))) : practice.sounds;
        if(new Set(samples.filter(r=>r.ok && A.Evidence.classify(r).independent).map(r=>r.item)).size>=2){
          words.count=1;
          set.push({game:'word',count:1});
        }
      }
      return set;
    }
    const rounds=[];
    const practice=plan(p);
    for(const game of ['word','math']){
      if(p.levels?.[game==='word'?'reading':'math']==='off')continue;
      const pace=A.StoryPace.lesson(p,game,practice);
      rounds.push({game,count:pace.secure?3:2});
    }
    if(A.Ladder?.on(p) && !p.guest){
      const recent=A.PracticeEvidence.recent(p);
      const candidates=paths(p,k).filter(path=>path.done);
      // Sample a fresh card from one unfinished idea. A repeat with the
      // answer exposed cannot clear it, but independent success can.
      const duePath=candidates.find(({puzzle})=>A.PracticeEvidence.skillChecks(p,'trail:'+puzzle.topic+':'+puzzle.level).due);
      if(duePath)return rounds.concat({game:'math',count:1,puzzle:duePath.puzzle});
      for(const row of recent.slice().reverse()){
        const i=candidates.findIndex(x=>row.skill==='trail:'+x.puzzle.topic);
        if(i<0)continue;
        const [path]=candidates.splice(i,1);
        if(row.ok && !row.help)continue;
        rounds.push({game:'math',count:1,puzzle:path.puzzle});
        break;
      }
    }
    return rounds;
  }
  A.TrailPractice={plan,paths,rescue};
})(window.Arcade);
