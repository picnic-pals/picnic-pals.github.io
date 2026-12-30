// A level has a fixed finish line. The lesson can change the examples along
// the way. No progress, timers or mastery are written by this planner.
(function(A){
  'use strict';
  function matches(skill,focus){
    // A single basket set deliberately alternates the three unknowns
    // for equal groups before its final application.
    if(focus==='groups')return /^math:(Multiply|Share equally|Make groups)$/.test(skill);
    if(focus==='sounds')return /^word:(first|middle|last)$/.test(skill);
    return focus.endsWith(':') ? skill.startsWith(focus) : skill===focus;
  }
  function key(x){
    return x.quantities==null ? x.skill+'|'+x.item : A.PracticeEvidence.exampleKey(x);
  }
  function plan(p,game,focus){
    const E=A.PracticeEvidence;
    // Longer-term retention is handled by the existing review scheduler.
    // After a gap, start with a normal set instead of a stale pace decision.
    const rows=E.recent(p).filter(x=>x.game===game && matches(x.skill,focus)).slice(-10);
    const solo=x=>x.ok&&!x.help;
    const recent=rows.slice(-4);
    const support=recent.length>=2 && recent.filter(x=>!solo(x)).length>=2;
    const distinct=new Set(rows.filter(solo).map(key)).size;
    const days=new Set(rows.filter(solo).map(x=>x.day)).size;
    // Speed can corroborate independent success on comparable items. Never
    // transfer a clock between subjects or add practice because of slow work.
    const last=rows.at(-1);
    const quick=last && E.recommendation(p,last.skill,game,last.level).next==='stretch';
    const secure=distinct>=6 && recent.every(solo) && (days>=2 || quick);
    const reinforce=!support && !secure && recent.length===4 && recent.some(x=>!solo(x));
    const count={
      word:reinforce?7:6,
      math:support||secure?5:reinforce?7:6,
      hoops:support||A.Age.little(p)?8:reinforce?12:9,
      munch:reinforce?3:2
    }[game];
    return {focus,count,support,secure,reinforce};
  }

  function lesson(p,game,topic){
    const focus=game==='math' ? (topic.topic==='Compare groups'?'math:compare:':'math:'+topic.topic) :
      topic.read?'word:story'+topic.level:'sounds';
    const pace=plan(p,game,focus);
    // A sound deck contains six examples. Never loop it to fill a set.
    if(game==='word' && !topic.read)pace.count=6;
    return pace;
  }

  // Ask for a transfer example only after distinct unassisted successes.
  // One helped answer or error keeps the next example on familiar ground.
  function finish(p,game,pace,solved,focus=pace?.focus){
    if(!pace || !focus || solved<pace.count-2)return false;
    const n=pace.secure?2:3;
    // Require first attempts from this set. A previous lesson or a
    // different topic cannot supply a missing check at the boundary.
    if(solved<n)return false;
    const last=A.PracticeEvidence.recent(p).filter(x=>x.game===game).slice(-n);
    return last.length===n && last.every(x=>matches(x.skill,focus) && x.ok&&!x.help) &&
      new Set(last.map(key)).size===n;
  }
  A.StoryPace={plan,lesson,finish};
})(window.Arcade);
