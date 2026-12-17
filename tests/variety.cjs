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
          for(let j=0;j<6;j++){
            const r=C.wordProblem(level,op);
            const {a,b,ans,setup}=r.wp;
            setups.add(setup);
            verify(ans===(op==='+'?a+b:a-b)&&ans>0&&Math.max(a,b,ans)<=(level?20:10),r.plain);
            verify(+r.good().label===ans && +r.bad().label!==ans,r.plain);
            if(setup>=2)verify(r.say[0].text===r.plain && r.hint && !/undefined/.test(r.plain),r.plain);
          }
          verify(setups.size===6,'Missing story type');
        }
      }
    }
    return counts;
  });
  assert.equal(result.length,2);
  console.log('Active stories per level',result,'and 600 math draws passed');
 }finally{await browser.close();}
})();
