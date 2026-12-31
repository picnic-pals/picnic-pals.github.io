// Grade 3 runs alongside the arcade. No placement answers or student writing are saved.
(function(A){
  'use strict';
  const units=A.ThirdUnits;
  const byId=id=>units.find(u=>u.id===id);
  const day=()=>A.Ladder.dayN();
  const lessons=subject=>units.filter(u=>u.subject===subject);
  function record(p,id){return p.third?.units?.[id] || {next:0,seen:[],right:0,help:0,miss:0};}
  function status(s){
    if(s.due!=null && s.due<=day()) return 'Review today';
    if(s.checks) return 'Reviewed · '+s.checks;
    if(s.due!=null) return 'Review in '+(s.due-day())+' days';
    if(s.support) return 'Try with help';
    return s.right+s.help+s.miss ? 'Practicing' : 'Start';
  }
  function save(p){
    if(!p.third) p.third={units:{},starts:{}};
    return p.third;
  }
  function score(p,u,index,outcome){
    const s=record(p,u.id), today=day();
    const due=s.due!=null && today>=s.due;
    s[outcome]++;
    s.next=u.nextIndex?u.nextIndex(index):(index+1)%u.count;
    // Leave at least one eligible question even in a three-passage unit.
    const span=Math.min(3,u.count-1);
    const replay=(s.lastItems||[]).includes(index);
    s.lastItems=[...(s.lastItems||[]),index].slice(-span);
    if(u.followUp){
      if(Number.isInteger(s.resume)){
        s.next=s.resume;
        delete s.resume;
      }else if(outcome!=='right'){
        const follow=u.followUp(index,s.lastItems);
        if(follow!=null){s.resume=s.next;s.next=follow;}
      }
    }
    s.support=outcome!=='right';
    if(s.support){
      if(s.due!=null) s.due=today+1;
      s.streak=0;
    } else {
      if (s.seen.length<3) {
        const item=u.generate(index);
        if (!s.seen.some(n=>{const earlier=u.generate(n);return earlier.text===item.text && earlier.model===item.model;})) s.seen.push(index);
      }
      if(due && !replay){
        s.checks=(s.checks||0)+1;
        s.streak=(s.streak||0)+1;
        s.due=today+[2,7,14,30][Math.min(s.streak-1,3)];
      } else if(s.due==null && s.seen.length>=3) s.due=today+1;
    }
    save(p).units[u.id]=s;
    A.Store.save();
  }
  function recommended(p,subject){
    const list=lessons(subject);
    const first=byId(p.third?.starts?.[subject]);
    const start=Math.max(0,list.indexOf(first));
    const cycle=list.slice(start).concat(list.slice(0,start));
    return list.find(u=>record(p,u.id).due<=day()) ||
      cycle.find(u=>record(p,u.id).support) ||
      cycle.find(u=>record(p,u.id).due==null) ||
      list.slice().sort((a,b)=>record(p,a.id).due-record(p,b.id).due)[0];
  }
  function tile(p){
    const b=A.el('<button id="thirdTile" class="tile" data-nav><div class="scene"><strong>3</strong></div><span class="play">Play</span><span class="tn">Grade 3</span><span class="tsub">Picnic trails</span></button>');
    b._say=[{text:'Grade three picnic trails'}];
    b.onclick=()=>open(p);
    return b;
  }
  function open(p){
    if(document.getElementById('third'))return;
    let subject=p.levels?.reading==='3' && p.levels?.math!=='3'?'Reading':'Math';
    const d=A.el('<dialog id="third" aria-labelledby="trailTitle"><header><button>Trail map</button><b id="trailTitle">Grade 3</b><button>Close</button></header><div class="trailBody"></div></dialog>');
    const body=d.querySelector('.trailBody'),back=d.querySelector('button');
    d.querySelector('header button:last-child').onclick=()=>d.close();
    back.onclick=map;
    d.onkeydown=e=>e.stopPropagation();
    document.getElementById('games').appendChild(d);
    d.showModal();
    const signal=type=>d.dispatchEvent(new CustomEvent('picnic:lesson',{
      bubbles:true,detail:{activity:'grade3',type}
    }));
    signal('open');
    d.onclose=()=>{A.Voice.stop();signal('close'); d.remove();};
    function el(tag,text,cls='',parent=body){
      const node=document.createElement(tag);
      node.textContent=text;node.className=cls;parent.appendChild(node);return node;
    }
    function btn(text,fn,parent=body,cls=''){
      const b=el('button',text,cls,parent);b.onclick=fn;return b;
    }
    function reset(title){
      A.Voice.stop();
      body.replaceChildren();back.hidden=false;
      const h=el('h2',title);h.tabIndex=-1;h.focus();d.scrollTop=0;
    }
    function map(){
      reset('Pick a trail with Niblet');back.hidden=true;
      const nav=el('div','','trailNav');
      for(const key of ['Math','Reading','Projects']){
        btn(key,()=>{subject=key;map();},nav,key===subject?'main':'').setAttribute('aria-pressed',key===subject);
      }
      if(subject==='Projects'){
        el('p','Work on paper or with a partner. Use the checklist together. These tasks are not automatically scored.');
        const grid=el('div','','trailGrid');
        A.ThirdProjects.forEach(project=>btn(project[0],()=>projectPage(project),grid));
        return;
      }
      const pick=recommended(p,subject);
      btn('Up next · '+pick.name,()=>begin(pick),body,'main');
      btn('Find my start',()=>placement(subject));
      const grid=el('div','','trailGrid');
      lessons(subject).forEach((u,i)=>{
        const state=record(p,u.id),b=btn((i+1)+' · '+u.name,()=>begin(u),grid);
        b.dataset.unit=u.id;
        el('small',status(state),'',b);
      });
    }
    function projectPage([name,code,instructions,passage,rubric]){
      reset(name);
      el('small',code);el('p',instructions);
      if(passage)el('div',passage,'passage');
      const details=el('details','');
      el('summary','Review together','',details);
      el('p',rubric,'',details);
      btn('Return to projects',map);
    }
    function begin(u){
      const s=record(p,u.id);
      if(s.due!=null && s.due<=day()) return question(u,s.next);
      reset(u.name);
      el('small',u.standard);
      el('p',u.teach,'explain');
      const example=u.generate((s.next+u.count-1)%u.count);
      el('h3','Try this example');
      show(example);
      const reveal=btn('Show the reasoning',function(){
        reveal.remove();
        el('p',example.answer+' · '+example.why,'explain');
        practice.textContent='Try a different one';
        body.appendChild(practice);practice.focus();
      });
      const practice=btn('Start practice',()=>question(u,s.next),body,'main');
    }
    function show(q){
      if(q.model) {
        const model=el('div',q.model,q.model.length>98?'passage':'diagram');
        if(q.model.includes('▢'))model.classList.add('tileModel');
      }
      el('p',q.text,'ask');
    }
    function placement(which){
      const probes=which==='Math'?['groups','hundreds','parts','area','graphs']:['decode','story','info','grammar','sources'];
      let index=0,firstMiss;
      function next(){
        if(index===probes.length){
          const start=byId(firstMiss || (which==='Math'?'steps':'compareStories'));
          reset('Suggested start');
          el('p',start.name+' · '+start.teach);
          el('p','This changes the suggested lesson order only. Existing progress and reviews stay in place.');
          btn('Use this start',()=>{save(p).starts[which]=start.id;A.Store.save();begin(start);},body,'main');
          return;
        }
        const id=probes[index++],u=byId(id);
        reset(which+' · '+index+' of '+probes.length);
        const q=u.generate(u.count-1);
        show(q);
        const grid=el('div','','trailGrid');
        A.shuffle(q.choices.slice()).forEach(v=>btn(v,()=>{if(v!==q.answer&&!firstMiss) firstMiss=id;next();},grid));
        btn('Skip check',map);
      }
      next();
    }
    function question(u,i){
      const q=u.generate(i);
      reset(u.name);
      show(q);
      const clock=u.subject==='Math' ? A.PracticeEvidence?.clock() : null;
      let help=false,done=false,listened=false;
      const grid=el('div','','trailGrid');
      const feedback=el('p','','explain');feedback.setAttribute('aria-live','polite');
      const hint=btn('Help me',()=>{signal('help-used');help=true;feedback.textContent=u.coach?u.coach(i):u.teach;});
      if(u.subject==='Reading')btn('Read aloud with help',()=>{
        signal('help-used');listened=help=true;feedback.textContent='Listening practice · this answer will count as helped.';
        A.Voice.say([{text:(q.model||'')+' '+q.text}]);
      }).dataset.readHelp='true';
      A.shuffle(q.choices.slice()).forEach(v=>btn(v,function(){
        if(done)return;
        done=true;A.Voice.stop();
        const ok=v===q.answer;
        // Only the product prompt. Missing factors and quotients have their own goals.
        const link=u.id==='facts' ? A.PracticeEvidence?.fact(q.text) : null;
        A.PracticeEvidence?.record(p,'grade3','third:'+u.id,q.text+'|'+(q.model||''),ok,
          {help,listened,clock,link,choice:v});
        score(p,u,i,ok?(help?'help':'right'):'miss');
        grid.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.textContent===q.answer)b.classList.add('main');});
        hint.hidden=true;
        body.querySelectorAll(':scope > button').forEach(b=>b.hidden=true);
        feedback.textContent=(ok?'You got it. ':'Let’s work it out. ')+q.answer+' · '+q.why;
        const s=record(p,u.id);
        const cue=!ok && link && A.PracticeEvidence.arithmeticCue(link,v);
        if(cue){
          feedback.textContent=cue.text+' '+q.why;
        }else if(!ok && u.coach){
          feedback.textContent=u.coach(i,Number(v))+' '+q.why;
        }else if(!ok)el('p',u.teach);
        btn('Next problem',()=>question(u,s.next),body,'main').focus();
        btn('Choose a lesson',map);
        signal(ok?'correct':'miss');
        feedback.scrollIntoView({block:'nearest'});
      },grid));
    }
    map();
  }
  function report(p){
    const rows=units.filter(u=>p.third?.units?.[u.id]);
    if(!rows.length)return '';
    return '<div class="mixbox"><b>Grade 3 · Picnic trails</b><p>First answers by lesson. Three different correct items without help unlock a later check. A review is a correct return without help, not a grade-level rating.</p>'+
      ['Math','Reading'].map(sub=>{
        const seen=rows.filter(u=>u.subject===sub);
        if(!seen.length)return '';
        return '<details><summary>'+sub+' · '+seen.length+' lessons tried</summary>'+seen.map(u=>{
          const s=record(p,u.id);
          return '<p><b>'+A.esc(u.name)+'</b> · '+status(s)+'<br>'+s.right+' correct without help · '+s.help+' correct with help · '+s.miss+' missed<br>'+A.esc(u.teach)+'</p>';
        }).join('')+'</details>';
      }).join('')+'</div>';
  }
  A.Third={tile,report,score,recommended};
})(window.Arcade);
