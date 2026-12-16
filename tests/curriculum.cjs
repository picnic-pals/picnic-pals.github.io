// Serve the repository locally and set TEST_URL to the hub URL.
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const p=await browser.newPage();
    await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8064/');
    const rows=await p.evaluate(()=>{
      const {Curriculum:C,Questions:Q,Levels:L}=Arcade;
      const child=Arcade.Store.add("Audit","mochi");
      child.age=8; Arcade.Store.startByAge(child); Arcade.Store.setActive(child.id);
      let seed=171;
      Math.random=()=> (seed=seed*16807%2147483647)/2147483647;
      return ['math','reading'].map(subject=>({
        subject,starts:['k','1','2','3','4','5'].map(g=>L.startFor(subject,g)),
        skills:C.list(subject).map(s=>{
          let checked=0;
          const errors=[];
          s.levels.forEach((_,level)=>{
            for(let i=0;i<5;i++){
              try {
                const q=Q.make(s,level,{choices:4});
                if(!Number.isInteger(q.answer)||!q.choices[q.answer]||q.choices.length<2)throw Error('Invalid choice index or count');
                checked++;
              } catch(e){ errors.push({level,error:e.message}); }
            }
          });
          return {id:s.id,name:s.name,levels:s.levels.length,checked,errors};
        })
      }));
    });
    console.log(JSON.stringify(rows,null,2));
  } finally {await browser.close();}
})();
