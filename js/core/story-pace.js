// A level has a fixed finish line. The lesson can change the examples along
// the way. No progress, timers or mastery are written by this planner.
(function(A){
  'use strict';
  function plan(p,game,focus){
    const E=A.PracticeEvidence;
    // Longer-term retention is handled by the existing review scheduler.
    // After a gap, start with a normal set instead of a stale pace decision.
    const today=Date.parse(A.today());
    const rows=E.trailHistory(p).filter(x=>x.game===game && !x.retry &&
      Date.parse(x.day)<=today && today-Date.parse(x.day)<14*86400000 &&
      (focus==='sounds' ? /^word:(first|middle|last)$/.test(x.skill) :
        focus.endsWith(':') ? x.skill.startsWith(focus) : x.skill===focus)).slice(-10);
    const solo=x=>x.ok&&!x.help;
    const recent=rows.slice(-4);
    const support=recent.length>=2 && recent.filter(x=>!solo(x)).length>=2;
    const distinct=new Set(rows.filter(solo).map(x=>x.skill+'|'+x.item)).size;
    const days=new Set(rows.filter(solo).map(x=>x.day)).size;
    // Speed can corroborate independent success on comparable items. Never
    // transfer a clock between subjects or add practice because of slow work.
    const last=rows.at(-1);
    const quick=last && E.report(p,last.skill,game,last.level).next==='stretch';
    const secure=distinct>=6 && recent.every(solo) && (days>=2 || quick);
    const reinforce=!support && !secure && recent.length===4 && recent.some(x=>!solo(x));
    const count={
      word:reinforce?7:6,
      math:support||secure?5:reinforce?7:6,
      hoops:support||A.Age.little(p)?8:reinforce?12:9,
      munch:reinforce?3:2
    }[game];
    return {count,support,secure,reinforce};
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
  function finish(p,game,pace,solved){
    if(!pace || solved<pace.count-2)return false;
    const n=pace.secure?2:3;
    const last=A.PracticeEvidence.trailHistory(p).filter(x=>x.game===game&&!x.retry).slice(-n);
    return last.length===n && last.every(x=>x.ok&&!x.help) &&
      new Set(last.map(x=>x.skill+'|'+x.item)).size===n;
  }
  A.StoryPace={plan,lesson,finish};
})(window.Arcade);
