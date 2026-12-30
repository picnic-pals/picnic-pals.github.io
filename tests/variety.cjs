const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  const page=await browser.newPage();
  await page.goto(process.env.TEST_URL);
  const result=await page.evaluate(()=>{
    const {Grade1Words:G,Curriculum:C,VoiceLines:V}=Arcade;
    const verify=(ok,msg)=>{if(!ok) throw Error(msg);};
    for(const [level,id,other] of [[0,8,9],[0,8,37],[0,3,5],[1,1,4],[1,22,2],[1,35,19]]){
      verify(!G.sameReadingTask(level,id,other),'Unrelated tasks '+id+' and '+other);
    }
    const counts=[];
    for(const level of [0,1]){
      const size=G.RC[level].length-G.RC_RETIRED[level].length;
      counts.push(size);
      const trail=G.storyDeck(level);
      verify(size>=62 && trail.length===size && new Set(trail).size===size &&
        trail.every(i=>G.RC[level][i]&&!G.RC_RETIRED[level].includes(i)),'Story coverage');
      const record=(p,id,ok)=>Arcade.PracticeEvidence.record(p,'word','word:story'+level,id,ok,{level,sequence:id});
      const E=Arcade.PracticeEvidence;
      const find=(id)=>G.RC[level][id][0].toLowerCase().match(/[a-z]+/g)||[];
      const eligible=trail.slice(1,10).find(id=>find(id).some(w=>w.length>=3 &&
        !find(trail[0]).includes(w) && !String(G.RC[level][id][2]).toLowerCase().includes(w)));
      const w=find(eligible).find(w=>w.length>=3 && !find(trail[0]).includes(w) &&
        !String(G.RC[level][eligible][2]).toLowerCase().includes(w));
      for(const help of [true,false]){
        const reader={age:7,engine:'ladder'};
        E.record(reader,'hoops','spelling',w,true,{level:1,help});
        const id=G.nextStory(reader,level);
        verify(help?id===trail[0]:find(id).includes(w),'Familiar word in context');
        verify(!E.history(reader).some(r=>r.skill.startsWith('word:story')),'No automatic comprehension credit');
      }
      const fluent={age:7,engine:'ladder'};
      for(const id of trail){
        verify(G.nextStory(fluent,level)===id,'Normal rotation '+id);
        record(fluent,id,true);
        const child={age:7,engine:'ladder'};
        record(child,id,false);
        const next=G.nextStory(child,level);
        verify(trail.includes(next) && next!==id && !!G.readingSkill(level,id) &&
          G.readingSkill(level,id)===G.readingSkill(level,next) &&
          G.RC[level][id][2]!==G.RC[level][next][2],'Matched follow-up '+level+'/'+id);
        record(child,next,false);
        const expected=trail[(trail.indexOf(id)+1)%size];
        verify(G.nextStory(child,level)===(expected===next?trail[(trail.indexOf(id)+2)%size]:expected),'Resume after check '+id);
      }
      verify(G.nextStory(fluent,level)===trail[0],'Wrap normal rotation');
      if(level===0){
        const child={age:7,engine:'ladder'};
        for(const id of [63,64,9])record(child,id,id!==9);
        verify(G.nextStory(child,0)===trail[trail.indexOf(9)+1],'No fresh quantity example');
        for(const settings of [{engine:'classic'},{levels:{reading:'off'}},{guest:true}]){
          verify(!G.readingReview({...child,...settings},0),'Review disabled');
        }
      }
      let previous;
      for(let cycle=0;cycle<2;cycle++){
        const seen=new Set();
        for(let j=0;j<size;j++){
          const id=G.rcPick(level);
          verify(id!==previous&&!seen.has(id)&&!G.RC_RETIRED[level].includes(id),'Story rotation');
          seen.add(id);previous=id;
        }
      }
      G.RC[level].forEach(([story,question,answer],i)=>{
        if(!G.RC_RETIRED[level].includes(i)){
          verify(story.split(". ")[G.clueSentence[level][i]-1],"Missing clue "+level+"/"+i);
          for(const prefix of ['rc','rcq'])verify(Arcade.Voice.ttsFor(prefix+'_'+level+'_'+i),'Missing story audio '+level+'/'+i);
        }
        if(i<G.clueStart[level])return;
        verify(G.RC[level][i][5] && !story.includes("undefined"),question);
        const key='rc_'+level+'_'+i;
        window.__forceRC=key;
        const q=C.byId.comprehension.ask(level,4);
        verify(q.choices[q.answer].label===answer && new Set(q.choices.map(c=>c.label)).size===4,key);
        verify(V.byId[key].text===story+' '+question && V.byId['rcq_'+level+'_'+i].text===question,key+' narration');
      });
      delete window.__forceRC;
      for(const op of ['+','-']){
        for(let cycle=0;cycle<25;cycle++){
          const setups=new Set();
          for(let j=0;j<10;j++){
            const r=C.wordProblem(level,op);
            const {a,b,ans,setup}=r.wp;
            setups.add(setup);
            verify(ans===(op==='+'?a+b:a-b)&&ans>0&&Math.max(a,b,ans)<=(level?20:10),r.plain);
            verify(+r.good().label===ans && +r.bad().label!==ans,r.plain);
            if(setup>=2)verify(r.say[0].text===r.plain && r.hint && !/undefined/.test(r.plain),r.plain);
          }
          verify(setups.size===10,'Missing story type');
        }
      }
    }
    for(const fewer of [false,true]){
      for(const [missing,key] of [['large',12],['small',5],['difference',7]]){
        const r=C.compareStory(12,5,7,'spoons','forks',missing,fewer);
        verify(r.answer===key && r.text.includes(fewer?'fewer':'more') && r.hint,r.text);
      }
    }
    const sets=Arcade.MathG2Games.variations;
    const bank2=Arcade.MathG2Games;
    verify(bank2.BB.length===8 && bank2.BB.every(q=>sets[q.id]?.length===8),'Missing Grade 2 examples');
    for(const base of bank2.BB){
      const cards=[base,...sets[base.id]];
      verify(new Set(cards.map(q=>q.prompt+'|'+q.answer)).size===9,base.id+' repeated a card');
    }
    for(const [key,items] of Object.entries(sets))for(const item of items){
      verify(item.hint && new Set(item.choices).size===4 && item.choices.includes(item.answer),key);
      if(key==='g2_bb_cmp3'){
        const valid=item.choices.filter(choice=>{
          const [a,sign,b]=choice.split(' ');
          return sign==='<' ? +a<+b : sign==='>' ? +a>+b : +a===+b;
        });
        verify(valid.length===1 && valid[0]===item.answer,item.answer);
        continue;
      }
      if(key==='g2_bb_clock'){
        const [h,m]=item.answer.split(':').map(Number);
        const html=item.pic();
        verify(html.includes('between '+h+' and '+(h%12+1)+', long hand at '+m/5) &&
          !html.includes(item.answer),item.answer);
        continue;
      }
      if(key==='g2_bb_money'){
        const coins=document.createElement('div');
        coins.innerHTML=item.pic();
        const sum=[...coins.querySelectorAll('.qcoin')].reduce((n,el)=>n+parseInt(el.textContent,10),0);
        verify(sum+'¢'===item.answer,item.answer+' coin diagram');
        continue;
      }
      const [a,b]=item.prompt.match(/\d+/g).map(Number);
      const target={g2_bb_10more:b+10,g2_bb_100less:b-100,g2_bb_array:a*b,g2_bb_addreg:a+b,g2_bb_skip5:b+15}[key];
      verify(item.answer===target && item.hint && new Set(item.choices).size===4 && item.choices.includes(target),item.prompt);
    }
    function hasAudio(text){
      const parts=Arcade.Voice.lessonParts(text);
      verify(parts.every(x=>x.id && Arcade.Voice.ttsFor(x.id)) && Arcade.Voice.text(parts)===text,text);
    }
    const bank=Arcade.PicnicProblems, texts=new Set();
    for(let sequence=0;sequence<504;sequence++){
      for(const missing of ['large','small','difference'])for(const fewer of [false,true]){
        if(sequence>=308 && missing!=='large')continue;
        const q=bank.comparisonCard({sequence,missing,fewer});
        const {small,extra,big,largeName}=q;
        verify(q.answer===({large:big,small,difference:extra})[missing]&&big===small+extra,q.text);
        texts.add(q.text);
        hasAudio(q.text);
        hasAudio(q.hint);
        if(sequence===0)for(const pattern of ['near','given','operation'])
          hasAudio(bank.comparisonHint(q,pattern,-1));
        hasAudio('That is how many extra. '+q.hint);
        hasAudio('Match '+small+' pairs. The '+extra+' extra '+largeName+' make the difference.');
      }
    }
    verify(texts.size===2240,'Comparison coverage '+texts.size);
    for(const missing of ['large','small','difference'])for(const level of [0,1]){
      for(let i=0;i<50;i++){
        const q=C.wordProblem(level,null,missing), {a,b,ans,comparison}=q.wp;
        verify(comparison===missing && ans===(missing==='large'?a+b:a-b) &&
          Math.max(a,b,ans)<=(level?20:10) && q.hint,q.plain);
      }
    }
    const expected=[7,5,9,7,8,8,12,7,8,15,8,9,7,16,11,12,9,18,9,7,15,13,12,17,9,6,17,13,6,6,6,8,18,12,12,13,19,6,13,3,19,12];
    verify(bank.count===expected.length,'Two-step coverage');
    const lines=window.ARCADE_TTS_MANIFEST.lessonLines;
    expected.forEach((answer,i)=>{
      const q=bank.twoStepCard(i);
      const line=key=>Object.keys(lines).find(t=>lines[t]==='lagoon_'+key);
      const text=line(q.id);
      verify(text.match(/\d+/g).join() === [q.a,Math.abs(q.b),Math.abs(q.c)].join(),text);
      verify(q.answer===answer&&new Set([answer,q.first,q.a+q.c]).size===3,text);
      hasAudio(text);
      hasAudio(line(q.cue));
    });
    for(const id of ['lagoon_step_one','lagoon_step_skip']){
      hasAudio(Object.keys(lines).find(k=>lines[k]===id));
    }
    const E=Arcade.PracticeEvidence,p={age:7},seen=new Set();
    for(let n=0;n<bank.count;n++){
      const index=bank.nextTwoStep(JSON.parse(JSON.stringify(p)));
      verify(!seen.has(index),'Repeated story '+index);
      seen.add(index);
      const q=bank.twoStepCard(index);
      if(n===1)verify(q.cue==='add'&&index!==0,'Fresh story after miss');
      E.record(p,'math','math:Two steps',q.id,n!==0,{sequence:index});
      if(!n)E.record(p,'math','math:Two steps',q.id,true,{sequence:index,help:true,retry:true});
    }
    return counts;
  });
  assert.equal(result.length,2);
  console.log('Active stories per level',result,'and 1000 math draws passed');
 }finally{await browser.close();}
})();
