// Only academic answers reach the shared curriculum. Throws are local to Picnic Pass.
(function(A){
  'use strict';
  const C=A.Curriculum, L=A.Ladder, E=A.PracticeEvidence;
  const phonics={
    cvc:'Blend the three sounds slowly.',digraph:'Listen for the first two letters together.',
    longvowel:'Say the picture name. Listen for the vowel.',
    letters:'Look at the shape of the letter.',begsound:'Say each name slowly. Listen to the start.',
    rhymes:'Listen for the same ending sound.',nounverb:'A verb tells what someone does.',
    opposites:'Look for the opposite meaning.'
  };
  const byPlayer=new WeakMap();
  function parse(html){
    const el=document.createElement('template');
    el.innerHTML=html||'';
    return el.content;
  }
  function compact(q,step,subject){
    const reading=subject==='reading';
    if(reading && !Object.prototype.hasOwnProperty.call(phonics,q.skill))return;
    const body=parse(q.text);
    let prompt=body.textContent.trim(),picture=body.querySelector('img')?.getAttribute('src');
    const choices=q.choices.map(c=>({
      label:String(c.label),picture:reading?parse(c.html).querySelector('img')?.getAttribute('src'):null
    }));
    if(!choices[q.answer]||choices.length<2||choices.length>4||
       new Set(choices.map(c=>c.label)).size!==choices.length)return;
    const correct=choices[q.answer].label;
    let dots, hint=phonics[q.skill],say=q.say;
    if(!reading){
      if(!choices.every(c=>/^\d+$/.test(c.label)))return;
      if(/^How many/.test(prompt)&&/^(count10|pk_count10|pk_count20|teen|counting_visual_p)$/.test(q.skill)&&+correct>=1&&+correct<=20){
        dots=+correct;
        prompt='How many dots?';
        say=['bbq_how_many_dots'];
        hint='Count each row of five, then the extras.';
      }else if(q.pic||picture||!/^((What’s |What's )?\d+ [−+×-] (\d+|\?) ?(= \d+)?\??)$/.test(prompt))return;
      const fact=E.fact(prompt);
      if(fact?.topic==='Make Ten'){
        const [small,big]=fact.key.split('+').map(Number);
        hint='Move '+(10-big)+' from '+small+' to '+big+'. Add what’s left to 10.';
      }else if(fact?.topic==='Subtract'){
        const [whole,part]=fact.key.split('-').map(Number);
        if(whole>10 && part>whole-10)
          hint='Take away '+(whole-10)+' to reach 10. Then take away '+(part-(whole-10))+'.';
      }
      if(!hint)hint=prompt.includes('=')?'Count up from the first number to the total.':
        /[−-]/.test(prompt)?'Start with the first number. Count back.':
        prompt.includes('×')?'Add equal groups.':'Start with the larger number. Count on.';
    }
    if(!prompt||prompt.length>65||choices.some(c=>!c.picture&&c.label.length>12))return;
    const item=A.Questions.practiceKey(q);
    const assisted=!!(step.hint||step.guided||step.tierHint||q.tierHint);
    return {id:q.skill,kind:subject,skill:q.skill,level:q.level,prompt,picture,dots,say,hint,
      ask:reading?'Choose your play.':'Find the answer.',choices,answer:q.answer,item,assisted,link:E.question(q),
      review:!!step.review,guided:!!step.guided};
  }
  function provide(p,{track,seq}){
    // Keep toddler play and regular football sentence challenges in the rotation.
    if(track==='tod'||seq%4===2||!L.on(p)||p.guest)return;
    const subject=seq%2?'math':'reading';
    if(p.levels?.[subject]==='off')return;
    C.ensure(p);
    // Stage the pick so an unsupported diagram cannot consume a scheduled review.
    const original=L.state(p,subject);
    const trial={...p,learn:{...p.learn,rate:{...p.learn.rate,[subject]:JSON.parse(JSON.stringify(original))}}};
    const step=L.pick(trial,subject,{mc:true});
    const recent=byPlayer.get(p)||[];
    byPlayer.set(p,recent);
    const plan=!step.review&&!step.guided&&!step.hint&&!step.tierHint&&E.planner(p,'football',subject);
    let card, best=-Infinity;
    for(let i=0;i<32;i++){
      const q=A.Questions.make(step.skill,step.level,{choices:step.guided?2:track==='pk'?3:4,tier:step.tier});
      const candidate=compact(q,step,subject);
      if(!candidate){
        if(subject==='reading')return;
        continue;
      }
      const score=(recent.includes(candidate.item)?-10:0)+(plan?plan.rank(candidate.link):0);
      if(score>best){card=candidate;best=score;}
      if(best>0 || (best===0 && (!plan?.due || i>=5)) || (best>=-1 && i>=7))break;
    }
    if(!card){
      // A review for a different format must not block all later questions.
      if(step.review)original.q=trial.learn.rate[subject].q;
      return;
    }
    p.learn.rate[subject]=trial.learn.rate[subject];
    recent.push(card.item);
    if(recent.length>10)recent.shift();
    return card;
  }
  A.Football.setQuestionProvider(provide);
  const adaptive={
    shown(q,automatic){
      if(automatic && q.kind==='reading' && A.Store.settings.voice)q.listened=true;
      if(q.skill&&!automatic&&!q.assisted)q.clock=E.clock(A.PassTime ? A.PassTime.now : undefined);
    },
    listen(q){
      if(!q.skill||!A.Store.settings.voice||!A.Talk.allows('tap'))return;
      q.clock=null;
      if(q.kind==='reading')q.listened=q.assisted=true;
    },
    record(p,q,ok,retry,index){
      if(!q.skill||p.guest)return;
      const evidence=A.Evidence.classify({assisted:q.assisted,guided:q.guided,listened:q.listened,retry});
      const help=evidence.help;
      const ms=help?null:q.clock?.()??null;
      const choice=q.choices[index]?.label;
      const cue=!ok && E.arithmeticCue(q.link,choice);
      if(cue)q.hint=cue.text;
      E.record(p,'football',q.skill,q.item,ok,{...evidence,choice,link:q.link,level:q.level,clock:()=>ms});
      if(!retry)C.recordAnswer(p,q.skill,ok,{key:q.item,level:q.level,ms,...evidence,guided:q.guided,
        review:q.review,choices:q.choices.length});
    }
  };
  // Built-in sentence cards have no ladder step. Keep their attempts out
  // of curriculum scoring, while still reporting assistance to families.
  function noteSentenceVoice(q,kind){
    if(A.Store.settings.voice && !A.Store.settings.muteAll && A.vol.voice()>0 && A.Talk.allows(kind))
      q.narrated=true;
  }
  A.PassPractice={
    shown(q,automatic){
      if(!q.sentenceTrack)return adaptive.shown(q,automatic);
      if(automatic)noteSentenceVoice(q,'prompt');
    },
    listen(q){
      if(!q.sentenceTrack)return adaptive.listen(q);
      noteSentenceVoice(q,'tap');
    },
    record(p,q,ok,retry,index){
      if(q.mathTrack && q.link){
        if(p.guest || !L.on(p) || p.levels?.math==='off')return;
        const choice=q.choices[index]?.label;
        const cue=!ok && E.arithmeticCue(q.link,choice);
        if(cue)q.hint=cue.text;
        E.record(p,'football','pass:'+q.link.topic,q.link.key,ok,{
          link:q.link,level:q.mathTrack,choice,retry,help:!!(retry||q.assisted)
        });
        return;
      }
      if(!q.sentenceTrack)return adaptive.record(p,q,ok,retry,index);
      if(!p.guest && q.sentenceLevel && L.on(p) && p.levels?.reading!=='off'){
        E.record(p,'football','pass:sentence',q.id,ok,{level:q.sentenceLevel,
          retry,help:!!(retry||q.assisted||q.narrated),listened:!!q.narrated});
      }
    }
  };
})(window.Arcade);
