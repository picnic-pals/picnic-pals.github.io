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
    const counts=[];
    for(const level of [0,1]){
      const size=G.RC[level].length-G.RC_RETIRED[level].length;
      counts.push(size);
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
          for(const prefix of ['rc','rcq'])verify(Arcade.Voice.ttsFor(prefix+'_'+level+'_'+i),'Missing story audio '+level+'/'+i);
        }
        if(i<G.RC[level].length-12)return;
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
    verify(Object.values(sets).flat().length===40,'Missing Grade 2 examples');
    for(const [key,items] of Object.entries(sets))for(const item of items){
      const [a,b]=item.prompt.match(/\d+/g).map(Number);
      const target={g2_bb_10more:b+10,g2_bb_100less:b-100,g2_bb_array:a*b,g2_bb_addreg:a+b,g2_bb_skip5:b+15}[key];
      verify(item.answer===target && item.hint && new Set(item.choices).size===4 && item.choices.includes(target),item.prompt);
    }
    function hasAudio(text){
      const parts=Arcade.Voice.lessonParts(text);
      verify(parts.every(x=>x.id && Arcade.Voice.ttsFor(x.id)) && Arcade.Voice.text(parts)===text,text);
    }
    for(let i=0;i<330;i++){
      const pair=[['spoons','forks'],['cups','plates'],['pears','apples'],['ducks','frogs'],['shells','stones']][i%5];
      const [small,extra]=[[5,7],[6,3],[4,6],[8,5],[5,4],[7,3],[9,6],[12,5],[8,6],[13,7],[9,4]][i%11];
      const q=C.compareStory(small+extra,small,extra,...pair,['large','small','difference'][i%3],i%6>=3);
      hasAudio(q.text);
      hasAudio(q.hint);
      hasAudio('That is how many extra. '+q.hint);
      hasAudio('Match '+small+' pairs. The '+extra+' extra '+pair[0]+' make the difference.');
    }
    return counts;
  });
  assert.equal(result.length,2);
  console.log('Active stories per level',result,'and 1000 math draws passed');
 }finally{await browser.close();}
})();
