// Untimed practice. Demonstrations and retries never enter the skill record.
(function (A) {
  'use strict';
  const pairs=[['spoons','forks'],['cups','plates'],['pears','apples'],['ducks','frogs'],['shells','stones'],['lemons','peaches'],['muffins','cookies']];
  const pictures={
    lemons:'food/lemon_48',peaches:'food/peach_48',
    muffins:'food/muffin_48',cookies:'food/cookie_48',
    spoons:'objects/spoon_48',forks:'picture_words/words2/fork',
    cups:'food/cup_with_straw_48',plates:'objects/plate_48',
    pears:'food/pear_48',apples:'food/red_apple_48',
    ducks:'animals/duck_48',frogs:'animals/frog_48',
    shells:'animals/seashell_48',stones:'nature/rock_48'
  };
  // Keep both rows on the same scale. Children can count the objects on
  // a hint, but the missing number stays blank until they solve the problem.
  function pictureRows(q,reveal) {
    const {big,small,largeName,smallName,missing}=q;
    const label=(value,type)=>!reveal&&missing===type?'?':value;
    const whole=label(big,'large'), part=label(small,'small'), gap=label(q.extra,'difference');
    const bars=A.el('<div class="pairedBars"></div>');
    function row(name,count,number){
      const title=document.createElement('div');
      title.textContent=name+' ('+number+')';
      const line=A.el('<div class="pairLine"></div>');
      for(let i=0;i<count;i++){
        const image=document.createElement('img');
        image.src=A.ROOT+'art/icons/'+pictures[name]+'.png';
        image.alt='';
        image.style.setProperty('--beat',i<small?i*32+'ms':(280+i*30)+'ms');
        line.append(image);
      }
      line.style.gridTemplateColumns='repeat('+big+',minmax(0,1fr))';
      const matched=document.createElement('b');
      matched.textContent=part;
      matched.style.gridColumn='1 / span '+small;
      line.append(matched);
      if(count===big){
        const extra=document.createElement('strong');
        extra.textContent='+'+gap;
        extra.style.gridColumn=(small+1)+' / -1';
        line.append(extra);
      }
      bars.append(title,line);
    }
    row(largeName,big,whole);
    row(smallName,small,part);
    return bars;
  }
  // All parts, totals and differences have matching spoken sentences.
  const amounts=[[5,7],[6,3],[4,6],[8,5],[5,4],[7,3],[9,6],[12,5],[8,6],[13,7],[9,4],
    [4,5],[6,4],[6,7],[7,5],[7,6],[8,4],[8,7],[9,3],[9,5],[12,3],[13,4]];
  // Only a missing total can use these sums. The other two formats
  // read the total aloud, and need a recorded sentence for that number.
  const sums=amounts.concat([[4,3],[4,7],[5,3],[5,6],[6,5],[7,4],[8,3],
    [9,7],[12,4],[12,6],[12,7],[13,3],[13,5],[13,6]]);
  // A response suggests what to show next, never a permanent learner label.
  function comparisonHint(q,pattern,value){
    if(pattern==='near')return 'Check the last pair. Is there one too many or one too few?';
    if(pattern==='given'){
      if(value===q.extra && q.missing!=='difference')return 'That is how many extra. '+q.hint;
      return 'That number is in the story. Look for the group with the question mark.';
    }
    if(pattern==='operation'){
      if(q.missing==='large')return 'Find the larger group. Start with one for each pair. Then add the extras.';
      if(q.missing==='small')return 'We need the smaller group. Take away the extras first.';
      return 'Find the difference. Count just the extras in the longer row.';
    }
    return q.hint;
  }
  function comparisonCard({sequence,missing,fewer,easier,harder}){
    const pool=(missing==='large'?sums:amounts).filter(([a,b])=>easier?a+b<=10:harder?a+b>=15:true);
    // Rotate the object pair on each pass through the numbers, even
    // when a small practice pool shares a factor with the seven pairs.
    const cycle=Math.floor(sequence/pool.length);
    const [small,extra]=pool[sequence%pool.length];
    const card=A.Curriculum.compareStory(small+extra,small,extra,...pairs[(sequence%pool.length+cycle)%pairs.length],missing,fewer);
    // Keep the question last. Reuse complete recorded sentences so the
    // child encounters both "given first" and "relationship first".
    const pass=Math.floor(cycle/pairs.length);
    if(!easier && (Math.floor((sequence%pool.length)/3)+pass)%2){
      const [first,second,ask]=card.text.split('. ');
      card.text=[second,first,ask].join('. ');
    }
    return card;
  }
  // Signed changes let the second event either add to or take from the first result.
  const tasks=[['pick',8,4,-5],['1',14,-6,-3],['2',7,6,-4],
    ['3',16,-5,-4],['straw',9,6,-7],['5',18,-4,-6],
    ['ribbons',13,-5,4],['buns',6,5,-4],['boats',17,-3,-6],
    ['flags',5,4,6],['birds',12,-7,3],['pears',8,7,-6],
    ['tickets',20,-8,-5],['stars',7,5,4],['frogs',15,-9,5],
    ['maps',9,8,-5],['pins',19,-6,-4],['shells',8,3,7],
    ["trail0", 8, 5, -4],
    ["trail1", 15, -6, -2],
    ["trail2", 12, -4, 7],
    ["trail3", 4, 6, 3],
    ["trail4", 10, -3, 5],
    ["trail5", 6, 3, 8],
    ["trail6", 7, 8, -6],
    ["trail7", 18, -7, -5],
    ["trail8", 5, 8, 4],
    ["trail9", 11, -6, 8],
    ["trail10", 20, -5, -9],
    ["trail11", 9, 4, -7],
    ["trail12", 17, -8, -3],
    ["trail13", 6, 7, -5],
    ["trail14", 3, 9, 6],
    ["trail15", 14, -5, 3],
    ["trail16", 8, 7, -3],
    ["trail17", 16, -7, 4],
    ["trail18", 7, 4, 8],
    ["trail19", 19, -8, -5],
    ["trail20", 15, -9, 7],
    ["trail21", 13, -4, -6],
    ["trail22", 6, 8, 5],
    ["trail23", 9, 7, -4]];
  function twoStepCard(index){
    const [id,a,b,c]=tasks[index%tasks.length], first=a+b;
    const expression=(n,d)=>n+(d>0?' + ':' − ')+Math.abs(d);
    const cue=b>0?(c>0?'join':'add'):(c>0?'return':'sub');
    return {id,a,b,c,first,answer:first+c,sum:expression(a,b),last:expression(first,c),cue};
  }
  // Keep a full rotation across visits. A miss or hint gets a new story
  // with the same pair of operations before we move to another pattern.
  function nextTwoStep(p){
    const past=A.PracticeEvidence.trailHistory(p).filter(r=>r.skill==='math:Two steps');
    const last=past.at(-1);
    const start=last?.sequence==null ? past.length : last.sequence+1;
    const candidates=tasks.map((_,i)=>(start+i)%tasks.length);
    const recent=new Set();
    for(const row of past){
      if(!Number.isInteger(row.sequence))continue;
      recent.add(row.sequence);
      if(recent.size===tasks.length)recent.clear();
    }
    const fresh=candidates.filter(i=>!recent.has(i));
    if(last && (!last.ok || last.help) && Number.isInteger(last.sequence)){
      const match=i=>twoStepCard(i).cue===twoStepCard(last.sequence).cue;
      const same=fresh.find(i=>i!==last.sequence && match(i));
      if(same!=null)return same;
    }
    return fresh[0] ?? candidates[0];
  }
  const makeTenPairs=[[7,5],[8,6],[6,7],[9,5],[8,8],[5,7],[9,8],[6,9],[4,8],[7,9],[8,4],[5,9],[9,3],[7,7],[8,9]];
  const pairKey=([x,y])=>Math.min(x,y)+'+'+Math.max(x,y);
  // Fill out the single-digit bridge facts, without adding reversed duplicates.
  for(let x=9;x>=6;x--)for(let y=2;y<x;y++){
    if(x+y>10 && !makeTenPairs.some(p=>pairKey(p)===pairKey([x,y])))makeTenPairs.push([x,y]);
  }
  const starts=[8,7,9,6,5,10,7,9,10,8,6,10,9,8,7,10,9,6];
  const takeAway=[3,3,4,2,1,5,2,6,4,5,4,7,2,6,4,8,5,3];
  // Append only. Previously saved examples keep their indices.
  for(let n=5;n<=10;n++)for(let take=1;take<n;take++){
    if(starts.some((v,i)=>v===n && takeAway[i]===take))continue;
    starts.push(n);
    takeAway.push(take);
  }
  function basketExamples(mode){
    const examples=[[3,4],mode===1?[5,4]:[4,5],[2,6],[5,3],[4,4],[3,6],[2,3],[3,5],[4,2],[3,3],[2,5],[4,6]];
    // Use only existing visual limits: up to five baskets, six per basket.
    if(mode===0){
      for(let count=2;count<=5;count++)for(let size=2;size<=6;size++){
        if(!examples.some(([a,b])=>a===count && b===size))examples.push([count,size]);
      }
    }
    return examples;
  }
  // Return copies for offline curriculum audits, never the live deck arrays.
  function factDecks(){
    return {bridge:makeTenPairs.map(p=>p.slice()),subtract:starts.map((n,i)=>[n,takeAway[i]]),
      multiply:basketExamples(0)};
  }
  A.PicnicProblems={factDecks,comparisonHint,comparisonCard,twoStepCard,nextTwoStep,count:tasks.length};
  A.makeTenTile = function () {
    var tile = A.el('<button class="tile" id="tenTile" data-nav><div class="scene"><strong>7 + 5</strong></div><span class="play">Play</span><span class="tn">Math Picnic</span><span class="tsub">Number games</span></button>');
    tile._say = [{text:'Math Picnic'}];
    tile.addEventListener('click', () => openLesson());
    return tile;
  };

  // Only offer a model when the expression and keyed answer agree.
  A.picnicFact = function (q) {
    if (!q || q.bonus || q.passage || q.listen || !q.choices) return null;
    const text = String(q.text).replace(/<[^>]*>/g,' ').trim();
    const match = /^(?:what[’']s\s+)?(\d+)\s*([+−-])\s*(\d+)\s*(?:=\s*)?\??$/i.exec(text);
    if (!match) return null;
    const x = Number(match[1]), y = Number(match[3]), plus = match[2]==='+';
    const total = plus ? x+y : x-y;
    const choice = q.choices[q.answer];
    if (x<1 || x>10 || y<1 || y>10 || total<0 || String(choice?.label ?? choice)!==String(total)) return null;
    return {x,y,plus,total};
  };
  A.picnicRetry = function (fact,resume) { openLesson({fact,resume}); };
  A.storyMath=trail=>openLesson(null,trail);
  function openLesson(retry,trail) {
    let solved=0;
    let basket;
    const jam=trail?.world==='meadow';
    function trailNext(next,voice,groupPractice=false){
      solved++;
      if(jam){
        basket.querySelector('.jamBlob')?.remove();
        basket.setAttribute('aria-label',solved+' of '+trail.count+' spills cleared');
        dialog.querySelector('h2').textContent=solved===trail.count?'Path clear!':'Jam cleared · '+solved+'/'+trail.count;
      }else{
        basket.insertAdjacentHTML('beforeend',A.Icons.html('food.red_apple',{size:25,decorative:true}));
        basket.style.setProperty('--packed',solved);
        basket.setAttribute('aria-label',solved+' of '+trail.count+' snacks packed');
        dialog.querySelector('h2').textContent=solved===trail.count?'Picnic packed!':'Packed '+solved+' of '+trail.count;
      }
      A.Audio.sfx('pop');
      A.afterStoryAnswer(dialog,voice,()=>{
        if(solved===trail.count) dialog.close();
        else {
          const p=A.Store.active();
          const transfer=trail.pace && !trail.changed && A.StoryPace.finish(p,'math',trail.pace,solved,
            groupPractice?'groups':trail.pace.focus);
          // Only a clean run earns the final two-step application. A model
          // or correction gets a fresh problem in the same format first.
          if(groupPractice && transfer && solved===trail.count-1 && A.TrailCards?.reason3){
            trail.puzzle={topic:'reason',level:3};
            return puzzle();
          }
          const fresh=!groupPractice && transfer && A.TrailPractice.plan(p);
          if(fresh && fresh.topic!==trail.plan.topic && !fresh.guide){
            trail.changed=true;
            startTopic(fresh);
          } else next();
          actions.querySelector('button')?.focus({preventScroll:true});
        }
      },actions);
    }
    if (document.getElementById('makeTen')) return;
    var dialog = A.el('<dialog id="makeTen" aria-labelledby="tenTitle"><header><h2 id="tenTitle">Make Ten</h2><button>Close</button></header><div class="sum"></div><div class="model"></div><p aria-live="polite"></p><footer></footer></dialog>');
    var model = dialog.querySelector('.model'), actions = dialog.querySelector('footer');
    var pairs = makeTenPairs, round = 0, a, b, moved, timer;
    (trail ? trail.mount || document.getElementById('s2map') : document.getElementById(retry?'game':'games')).appendChild(dialog);
    dialog.querySelector('button').onclick = function () { dialog.close(); };
    function closeOnEscape(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); dialog.close(); }
    }
    window.addEventListener("keydown",closeOnEscape,true);
    dialog.onclose = function () {
      window.removeEventListener("keydown",closeOnEscape,true);
      clearInterval(timer); A.Voice.stop(); signal('close'); dialog.remove();
      if(trail)trail.close(solved===trail.count);
      if (retry) retry.resume();
    };
    dialog.addEventListener('keydown', A.cycleDialogButtons);
    const back=A.el('<button aria-label="Lessons">‹</button>');
    back.onclick=menu;
    if(!trail)dialog.querySelector('header').prepend(back);
    else {
      dialog.classList.add('trailPack');
      basket=A.el('<div class="trailBasket" role="img" aria-label="Empty picnic basket"></div>');
      if(jam){
        dialog.classList.add('jamRescue');
        basket.setAttribute('aria-label',trail.count+' jam spills');
        basket.innerHTML='<i class="jamBlob"></i>'.repeat(trail.count);
      }
      dialog.querySelector('header').prepend(basket);
    }
    dialog.showModal();
    const signal=type=>dialog.dispatchEvent(new CustomEvent('picnic:lesson',{
      bubbles:true,detail:{activity:'math',type}
    }));
    signal('open');


    function observe(name,item,guided,retry=false,link=null,getClock=null) {
      return (ok,choice)=>{
        A.PracticeEvidence?.record(A.Store.active(),'math','math:'+name,item,ok,{help:guided||retry,retry,link,choice,clock:getClock?.()});
        A.Store.save();
        retry=true;
      };
    }
    const lessons = [
      {name:'Counting', icon:'1 2 3', values:[4,6,8,5,7,9,3,10,2], verb:'Count one',
       question:n=>'How many dots?', answer:n=>n, steps:n=>n,
       intro:'Count each dot once. Turn it green as you count.',
       hint:'Start on the left. Count the top row, then the bottom row.',
       explain:n=>'The last number you say is the total. There are '+n+' dots.',
       picture:(n,k)=>frame(k,n-k,0), alt:(n,k)=>k+' counted and '+(n-k)+' still to count.'},
      {name:'Number bonds', icon:'? + 3', values:[7,6,8,4,5,9,3,2,1], verb:'Fill one',
       question:n=>n+' + ? = 10', answer:n=>10-n, steps:n=>10-n,
       intro:'Fill the empty spaces. How many dots do you need to make ten?',
       hint:'Count only the spaces you need to fill.',
       explain:n=>n+' and '+(10-n)+' are partners that make ten.',
       picture:(n,k)=>frame(n,k,10-n-k), alt:(n,k)=>n+' to start, '+k+' added, '+(10-n-k)+' empty.'},
      {name:'Subtraction', icon:'8 − 3', values:starts, verb:'Take one',
       question:n=>n+' − 3 = ?', answer:n=>n-3, steps:()=>3,
       intro:'Take away three dots. How many will be left?',
       hint:'Count back three steps from the starting number.',
       explain:n=>'Taking three away from '+n+' leaves '+(n-3)+'.',
       picture:(n,k)=>frame(n-k,0,k), alt:(n,k)=>k+' taken away, '+(n-k)+' left.'},
      {name:'Doubles', icon:'4 + 4', values:[4,5,3,2,6,7], verb:'Match one',
       question:n=>n+' + '+n+' = ?', answer:n=>2*n, steps:n=>n,
       intro:'Build a matching row. How many dots in both rows?',
       hint:'Make two equal groups. Count both groups together.',
       explain:n=>'Two groups of '+n+' make '+2*n+'.',
       picture:(n,k)=>row(n,0,0)+row(0,k,n-k), alt:(n,k)=>n+' on top and '+k+' below.'},
      {name:'Place value', icon:'10 + 4', values:[4,6,2,8,3,7,5,9,1], verb:'Add one',
       question:n=>'1 ten + '+n+(n===1?' one':' ones'), answer:n=>10+n, steps:n=>n,
       intro:'The full frame is one ten. Add the extra ones below it.',
       hint:'Start at ten and count on once for each extra one.',
       explain:n=>'One ten and '+n+(n===1?' one':' ones')+' make '+(10+n)+'.',
       picture:(n,k)=>frame(10,0,0)+row(0,k,n-k), alt:(n,k)=>'One ten and '+k+(k===1?' one.':' ones.')}
    ];
    function dots(g,o,e) {
      return '<i class="green"></i>'.repeat(g)+'<i class="orange"></i>'.repeat(o)+'<i></i>'.repeat(e);
    }
    function frame(g,o,e) { return '<div class="frame">'+dots(g,o,e)+'</div>'; }
    function row(g,o,e) { return '<div class="pool">'+dots(g,o,e)+'</div>'; }
    function clearLesson(title) {
      clearInterval(timer);
      dialog.querySelector('h2').textContent=trail ? 'Pack the picnic · '+(solved+1)+'/'+trail.count : title;
      actions.replaceChildren();
      model.replaceChildren();
      model.removeAttribute('role');
      model.removeAttribute('aria-label');
      equation('');
    }
    function menu() {
      clearLesson('Math Picnic');
      back.hidden=true;
      actions.className='topics';
      prompt('Help Jammy pack a picnic! Start with Share equally.');
      dialog.querySelector('h2').insertAdjacentHTML('afterbegin','<span class="host" aria-hidden="true">'+A.Blobs.svg({blob:'strawberry',expr:'happy'})+'</span>');
      function topic(name,icon,begin) {
        button(name,function () {
          clearLesson(name);
          back.hidden=false;
          actions.className='';
          begin();
        });
        const badge=document.createElement('strong');
        badge.setAttribute('aria-hidden','true');
        badge.textContent=icon;
        actions.lastChild.dataset.lesson=name;
        actions.lastChild.prepend(badge);
      }
      topic('Make Ten','7 + 5',()=>{
        const E=A.PracticeEvidence, plan=E?.planner(A.Store.active(),'math','math');
        if(plan)round=pairs.indexOf(plan.best(pairs,pair=>E.fact(pair.join('+')))[0]);
        start();
      });
      lessons.forEach(l=>topic(l.name,l.icon,()=>{
        const p=A.Store.active(), skill='math:'+l.name;
        const recent=A.PracticeEvidence.recent(p).filter(x=>x.skill===skill);
        const next=A.PracticeEvidence.recommendation(p,skill,'math').next;
        // A stronger track starts unaided within the SAME skill. Keep Help me available.
        const E=A.PracticeEvidence;
        const solo=!E.lessonSupport(p,l.name) && (next==='probe'||next==='stretch'||next==='try unaided'||
          E.familiar(p,l.name));
        practice(l,opening(l,recent.length),!solo);
      }));
      topic('Compare groups','More or fewer',compare);
      topic('Multiply','3 × 4',()=>baskets(0,0,false));
      topic('Share equally','12 ÷ 3',()=>baskets(1,0,false));
      topic('Make groups','12 ÷ 4',()=>baskets(2,0,false));
    }
    // Match the shared part of each group. The extension is the difference.
    function compare(){
      const plan=A.PracticeEvidence.comparisonPlan(A.Store.active());
      const {sequence:index,missing}=plan;
      clearLesson('Compare groups');
      const q=A.PracticeEvidence.freshComparison(A.Store.active(),missing,
        offset=>comparisonCard({...plan,sequence:index+offset}));
      const {small,extra,big}=q;
      const key='math:compare:'+missing, player=A.Store.active();
      let help=false,retry=false;
      const story=A.el('<div class="compareStory"></div>');
      const replay=A.el('<button type="button" class="compareListen" aria-label="Read the question aloud">Listen</button>');
      const read=kind=>A.Voice.say(A.Voice.lessonParts(q.text),{kind,bubble:false});
      let clock=null, replayed=false;
      replay.onclick=()=>{replayed=true;clock=null;read('tap');};
      const words=document.createElement('span');
      const split=q.text.lastIndexOf('. ')+2;
      const ask=document.createElement('strong');
      ask.textContent=q.text.slice(split);
      words.append(q.text.slice(0,split),ask);
      story.append(replay,words);
      model.appendChild(story);
      function updateControl(){
        explore.textContent=missing==='difference'?'Cover pairs':'Cover extras';
        explore.onclick=toggleCover;
      }
      let explore;
      function showBars(reveal){
        if(!reveal && explore)updateControl();
        model.querySelector('.pairedBars')?.remove();
        model.appendChild(pictureRows(q,reveal));
      }
      // Cover the same part of both rows without moving the remaining objects.
      // This is a model control only. It never submits a response.
      function toggleCover(){
        const bars=model.querySelector('.pairedBars');
        const gap=missing==='difference';
        const covered=bars.classList.toggle(gap?'coverPairs':'coverExtras');
        bars.querySelectorAll('.pairLine').forEach(line=>{
          line.querySelectorAll('img').forEach((img,i)=>{
            img.classList.toggle('covered',covered && (gap ? i<small : i>=small));
          });
        });
        explore.textContent=covered?'Show all':gap?'Cover pairs':'Cover extras';
        const [id,text]=!covered?['teach_whole','Here are both rows again. Which part does the question ask for?']:
          gap?['teach_gap','The pairs are covered. Count only the extras.']:
          missing==='small'?['teach_take','The extras are covered. Count the pairs to find the smaller group.']:
          ['teach_pairs','Each pair has one of each. Now add the extras to the top row.'];
        dialog.querySelector('p').textContent=text;
        A.Voice.say([{id,text}],{kind:'tap',bubble:false});
      }
      function coach(pattern,value){
        showBars(false);
        const bars=model.querySelector('.pairedBars');
        // Model an operation mix-up with the matched objects first.
        // Leave answer buttons available to children who already see it.
        if(pattern==='operation' && missing==='large'){
          bars.classList.add('buildSum');
          const extras=[...bars.querySelector('.pairLine').querySelectorAll('img')].slice(small);
          extras.forEach((image,i)=>{
            image.classList.add('covered');
            image.style.setProperty('--beat',i*230+'ms');
          });
          explore.textContent='Add '+extra+' extras';
          explore.onclick=()=>{
            extras.forEach(image=>image.classList.remove('covered'));
            bars.classList.remove('buildSum');
            updateControl();
            prompt(q.hint);
          };
        }else if(pattern==='operation'||pattern==='near'){
          bars.classList.add(missing==='small'?'traceMatched':'traceExtras');
        }
        prompt(comparisonHint(q,pattern,value));
      }
      function guide(){
        help=true;signal('help-used');coach(plan.model?plan.pattern:null);
      }
      const startGuided=plan.model || (solved===0 && trail?.pace?.support);
      if(!startGuided){
        dialog.querySelector('p').textContent='';
        const start=A.PracticeEvidence.interruptCount;
        Promise.resolve(read('prompt')).then(()=>{
          if(!replayed && !help && !retry && story.isConnected && start===A.PracticeEvidence.interruptCount)
            clock=A.PracticeEvidence.clock();
        });
      }
      const wrong=missing==='large'?Math.abs(extra-small):big+(missing==='small'?extra:small);
      const given=missing==='difference'?small:extra;
      const near=q.answer===20 ? 19 : q.answer+1;
      const options=[...new Set([q.answer,given,index%2 ? near : wrong,near,small,big,q.answer-1].filter(n=>n>0 && n<=20))].slice(0,3);
      A.shuffle(options).forEach(value=>button(value,()=>{
        const ok=value===q.answer;
        // A distractor is a clue for feedback, not a diagnosis of the child.
        const pattern=ok ? null : value===given || value===small || value===big ? 'given' :
          value===wrong ? 'operation' : 'near';
        A.PracticeEvidence.record(player,'math',key,q.text,ok,{
          help:help||retry,retry,clock,comparison:missing,story:q,pattern,sequence:index
        });
        A.Store.save();signal(ok?'correct':'miss');
        if(trail)trail.answer(ok);
        if(!ok){
          retry=true;coach(pattern,value);
          if(pattern==='near'||pattern==='operation')equation(q.equation+' = ?');
          return;
        }
        actions.replaceChildren();showBars(true);
        equation(q.equation+' = '+q.answer);
        const feedback=prompt('Match '+small+' pairs. The '+extra+' extra '+q.largeName+' make the difference.');
        if(trail)return trailNext(compare,feedback);
        button('Next story',compare,'primary');
      },'choice'));
      button('Help me',guide);
      explore=actions.lastElementChild;
      if(startGuided)guide();
    }
    // Reuse the same picture for three different unknowns. The follow-up
    // changes the numbers and asks what the answer represents.
    function baskets(mode, round, solo, retrying=false) {
      const examples=basketExamples(mode);
      round%=examples.length;
      if(mode===0 && solo && !retrying){
        const E=A.PracticeEvidence, plan=E?.planner(A.Store.active(),'math','math');
        if(plan){
          const order=examples.map((_,i)=>(i+round)%examples.length);
          round=plan.best(order,i=>E.fact(examples[i].join('×')))[0];
        }
      }
      const [groups,size]=examples[round];
      const total=groups*size;
      const sharing=mode===1, packing=mode===2;
      const target=[total,size,groups][mode];
      const unit=['Apples in all','Apples in each basket','Number of baskets'][mode];
      const title=['Multiply','Share equally','Make groups'][mode];
      const question=[
        groups+' baskets hold '+size+' apples each. How many apples in all?',
        'Share '+total+' apples equally among '+groups+' baskets. How many apples in each basket?',
        'Pack '+total+' apples, '+size+' in each basket. How many baskets do you need?'
      ][mode];
      const clue=[
        'Add '+size+' once for every basket. Count every apple.',
        'Give each basket one apple at a time. Count the apples in just one full basket.',
        'Make groups of '+size+'. Count the baskets, not the apples.'
      ][mode];
      const expression=mode===0 ? groups+' × '+size : total+' ÷ '+(sharing?groups:size);
      const steps=sharing?size:groups;
      let progress=0, watching=false;
      const served=new Set();
      clearLesson(title);
      equation(expression+' = ?');
      if(sharing && !solo) dialog.querySelector('.sum').insertAdjacentHTML('afterbegin','<span class="host" aria-hidden="true">'+A.Blobs.svg({blob:'strawberry',expr:'happy'})+'</span>');
      function draw() {
        const shown=sharing?groups:packing?progress:groups;
        const used=progress*(sharing?groups:size)+served.size;
        const interactive=sharing && !watching && progress<steps;
        let html='<div class="basketGrid">';
        for(let j=0;j<shown;j++) {
          const count=sharing?progress+Number(served.has(j)):j<progress?size:0;
          if(interactive) {
            html+='<button class="appleBasket" aria-label="Basket '+(j+1)+', '+count+(count===1?' apple':' apples')+'" '+(served.has(j)?'disabled':'')+'>'+ '<i></i>'.repeat(count)+'</button>';
            continue;
          }
          html+='<div class="appleBasket">'+ '<i></i>'.repeat(count)+'</div>';
        }
        html+='</div>';
        const caption=mode===0
          ? (progress?Array(progress).fill(size).join(' + '):'Fill each basket')
          : (total-used)+(total-used===1?' apple left to ':' apples left to ')+(sharing?'share':'pack');
        model.innerHTML=html+'<div class="basketCaption">'+caption+'</div>';
        if(interactive){
          model.querySelector('.basketCaption').setAttribute('aria-live','polite');
          model.removeAttribute('role');
          model.removeAttribute('aria-label');
          model.querySelectorAll('button').forEach((basket,j)=>basket.onclick=()=>{
            served.add(j);
            A.Audio.sfx('pop');
            if(served.size===groups) step();
            else draw();
            const next=model.querySelector('button:enabled');
            if(next) next.focus({preventScroll:true});
          });
          return;
        }
        model.setAttribute('role','img');
        model.setAttribute('aria-label',(sharing?groups+' baskets with '+progress+' apples each':progress+' baskets filled with '+size+' apples each')+'. '+caption);
      }
      function finish() {
        actions.replaceChildren();
        equation(expression+' = '+target);
        const feedback=prompt([groups+' groups of '+size+' make '+total+' apples in all.',
          total+' apples shared across '+groups+' baskets gives '+size+' apples in each basket.',
          total+' apples packed in groups of '+size+' fill '+groups+' baskets.'][mode]);
        if(trail){
          // Count one academic response per snack. Keep the Free Play
          // follow-up about units outside the Story turn budget.
          return trailNext(()=>{
            const next=neededHint || !solo ? mode : (mode+1)%3;
            baskets(next,round+1,true);
          },feedback,true);
        }
        if(sharing){
          prompt('Jammy says, “Everyone gets '+size+' apples!” '+total+' ÷ '+groups+' = '+size+'.');
          dialog.querySelector('p').insertAdjacentHTML('afterbegin','<span class="host cheering" aria-hidden="true">'+A.Blobs.svg({blob:'strawberry',expr:'cheer'})+'</span>');
        }
        if (!solo) button('Try on my own',()=>baskets(mode,(round+1)%examples.length,true),'primary');
        else {
          button(['Share equally','Make groups','Multiply'][mode],()=>baskets((mode+1)%3,0,false),'primary');
          button('Another problem',()=>baskets(mode,(round+1)%examples.length,true));
        }
      }
      let neededHint=false;
      function meaning() {
        const note=observe(title+' meaning',expression,!solo||neededHint);
        actions.replaceChildren();
        equation(expression+' = '+target);
        prompt('What does '+target+' tell us in this problem?');
        A.shuffle(['Apples in all','Apples in each basket','Number of baskets']).forEach(label=>{
          button(label,()=>{
            note(label===unit);
            signal(label===unit?'correct':'miss');
            if(label===unit) finish();
            else prompt(['Count all the apples across every basket.','The friends share equally. Look inside just one basket.','Each basket holds '+size+'. Count the full baskets.'][mode]);
          });
        });
      }
      function ask() {
        const link=mode===0 ? A.PracticeEvidence?.fact(expression) : null;
        const note=observe(title,expression,!solo,retrying,link);
        actions.replaceChildren();
        prompt(question);
        const distractor=mode===0?groups+size:sharing?groups:size;
        const options=[target,target+1,distractor===target || distractor===target+1?target-1:distractor];
        A.shuffle(options).forEach(value=>button(value,()=>{
          note(value===target,value);
          if(trail)trail.answer(value===target);
          if(value!==target) neededHint=true;
          signal(value===target?'correct':'miss');
          if(value===target) return trail ? finish() : meaning();
          prompt(A.PracticeEvidence?.arithmeticCue(link,value)?.text || clue[mode]);
        },'choice'));
        if(solo) helpButton('Help me',()=>baskets(mode,round,false,neededHint));
      }
      function step() {
        served.clear();
        progress++;
        draw();
        if(progress===steps) {clearInterval(timer);ask();}
      }
      if(solo) return ask();
      draw();
      prompt(sharing?'Tap each basket to share '+total+' apples for Jammy. Keep it fair!':question);
      button(sharing?'Give one to each':'Fill one basket',step,'primary');
      helpButton('Show me',()=>{watching=true;actions.replaceChildren();draw();timer=setInterval(step,950);});
    }
    function factFor(l,i){
      const n=l.values[i];
      return A.PracticeEvidence?.fact(l.name==='Place value'?'10+'+n:
        l.name==='Subtraction'?n+'-'+takeAway[i]:l.question(n));
    }
    function opening(l,offset){
      const plan=A.PracticeEvidence?.planner(A.Store.active(),'math','math');
      const order=l.values.map((_,i)=>(i+offset)%l.values.length);
      return plan ? plan.best(order,i=>factFor(l,i))[0] : order[0];
    }
    function practice(l,index,guided,retrying=false) {
      clearLesson(l.name);
      if(l.name==='Subtraction'){
        const take=takeAway[index];
        l={...l,question:n=>n+' − '+take+' = ?',answer:n=>n-take,steps:()=>take,
          intro:'Take away '+take+'. How many dots will stay?',
          hint:'Start at '+l.values[index]+'. Count back '+take+' steps.',
          explain:n=>'Check by adding back. '+(n-take)+' + '+take+' = '+n+'.'};
      }
      const focus=()=>A.PracticeEvidence?.mathFocus(A.Store.active(),l.name);
      const following=()=>focus()?opening(l,index+1):(index+1)%l.values.length;
      let clock=null;
      const note=observe(l.name,index,guided,retrying,factFor(l,index),()=>clock);
      const n=l.values[index], answer=l.answer(n);
      let k=0;
      equation(l.question(n));
      function draw() {
        model.innerHTML=l.picture(n,k);
        model.setAttribute('role','img');
        model.setAttribute('aria-label',l.alt(n,k));
      }
      function ask() {
        actions.replaceChildren();
        if (guided) {
          prompt(l.name==='Number bonds'?'How many orange dots did you add?':
            l.name==='Subtraction'?'How many green dots are left?':'How many dots altogether?');
        } else {
          if (l.name==='Counting') draw();
          const epoch=A.PracticeEvidence?.interruptCount;
          const playback=prompt('Your turn. '+l.question(n).replace('−','minus').replace('+','plus').replace('= ?', 'equals what').replace('? =','what makes'));
          if(trail?.pace)Promise.resolve(playback).then(()=>{
            if(dialog.open&&!retrying && epoch===A.PracticeEvidence.interruptCount)clock=A.PracticeEvidence.clock();
          });
        }
        const other={'Number bonds':n,Subtraction:l.steps(n),Doubles:n,'Place value':n}[l.name];
        const distractor=other==null || other===answer || other===answer-1 ? answer+1 : other;
        A.shuffle([answer-1,answer,distractor]).forEach(value=>button(value,function () {
          note(value===answer,value);
          retrying=true;
          if(trail)trail.answer(value===answer);
          signal(value!==answer?'miss':'correct');
          if (value!==answer) {
            if(!guided){ k=l.steps(n); draw(); }
            const cue=A.PracticeEvidence?.arithmeticCue(factFor(l,index),value);
            // Use recorded, picture-specific cues when the model is visible.
            const visual={
              start:'Those dots were there first. Count the orange dots you added.',
              removed:'That many went away. Count the dots still here.',
              row:'That is one row. Count both rows together.',
              ones:'Those are the extra ones. Count the full ten first.'
            };
            prompt(visual[cue?.pattern] || cue?.text || (l.name==='Number bonds'?'Count just the orange dots.':l.hint));
            return;
          }
          equation(l.name==='Counting' ? String(answer) : l.name==='Place value' ? '10 + '+n+' = '+answer : l.question(n).replace('?',answer));
          const feedback=prompt(l.explain(n));
          actions.replaceChildren();
          if(trail)return trailNext(()=>{
            const next=A.TrailPractice.plan(A.Store.active());
            practice(l,following(),!guided && next.topic===l.name && next.guide);
          },feedback);
          button(guided?'Try on my own':'Play again',()=>{
            const next=A.PracticeEvidence.recommendation(A.Store.active(),'math','math:'+l.name).next;
            const demonstrate=!guided && !['probe','stretch','try unaided'].includes(next);
            practice(l,following(),demonstrate);
          },'primary');
        },'choice'));
        if (!guided) helpButton('Help me',()=>practice(l,index,true,retrying));
      }
      function step() {
        k++;
        draw();
        if (k===l.steps(n)) { clearInterval(timer); ask(); }
        else prompt(l.name==='Subtraction'?k+' taken away':l.name==='Place value'?String(10+k):String(k));
      }
      if (!guided) return ask();
      draw();
      const check={
        start:l.hint, row:l.hint, ones:l.hint,
        removed:l.intro+' Count the dots that stay.',
        ten:'Start at ten and count on once for each extra one.',
        short:l.intro+' Count each dot once.',
        over:l.intro+' Count each dot once.'
      }[focus()];
      prompt(check || l.intro);
      button(l.verb,step,'primary');
      helpButton('Show me',function () {
        actions.replaceChildren();
        timer=setInterval(step,850);
      });
    }
    if (retry) {
      const {x,y,plus,total}=retry.fact;
      const expression=x+(plus?' + ':' − ')+y;
      clearLesson('Math Picnic');
      back.hidden=true;
      equation(expression+' = ?');
      prompt(retry.fact.cue || 'Want to see '+x+(plus?' plus ':' minus ')+y+' with dots?');
      helpButton('Show me',demonstrate,'primary');
      button('Try again',()=>dialog.close());
      function demonstrate() {
        let k=0;
        const bridge=plus && total>10 && x<10;
        const steps=bridge ? 10-x : y;
        actions.replaceChildren();
        function paint() {
          const count=plus?x+k:x-k;
          if (plus) {
            const first=Math.min(10,count);
            model.innerHTML=frame(x,first-x,10-first)+row(0,bridge?y-k:count-first,0);
          } else model.innerHTML=frame(count,0,k);
          model.setAttribute('role','img');
          model.setAttribute('aria-label',bridge?count+' in the frame and '+(y-k)+' below':count+' dots, '+k+(plus?' added':' removed'));
          if (k===steps) {
            equation(expression+' = '+total);
            prompt(bridge?'Ten and '+(total-10)+' more make '+total+'.':
              plus?x+' and '+y+' make '+total+'.':x+' take away '+y+' leaves '+total+'.');
            actions.replaceChildren();
            button('Back to the pitch',()=>dialog.close(),'primary');
          } else if (k) prompt(bridge ? (10-count)+' more to make ten.' : String(count));
          else prompt(bridge?'Move dots up to make ten.':plus?'Add '+y+' dots, one at a time.':'Take away '+y+' dots, one at a time.');
        }
        paint();
        button(bridge?'Move one':plus?'Add one':'Take one',()=>{ k++; paint(); },'primary');
      }
    } else if(trail?.puzzle)puzzle();
    else if(trail)startTopic(trail.plan);
    else menu();
    function startTopic({topic,offset,guide}){
      const mode=['Multiply','Share equally','Make groups'].indexOf(topic);
      if(mode>=0)return baskets(mode,offset||0,!(guide || (solved===0 && trail.pace?.support)));
      const lesson=lessons.find(l=>l.name===topic);
      if(lesson)practice(lesson,opening(lesson,offset),guide || (solved===0 && trail.pace?.support));
      else if(topic==='Two steps')twoSteps();
      else compare();
    }
    // Edits are exploration. Only Check goes through the normal evidence path.
    function buildAnswer(strip,submit,unit='inch'){
      const plural={inch:'inches',foot:'feet',centimeter:'centimeters','hand span':'hand spans'}[unit];
      const bridge=strip && trail.world==='lagoon';
      const cookies=trail.world==='caves';
      const box=A.el('<div class="bossBuild"></div>');
      const instruction=document.createElement('strong');
      instruction.textContent=cookies?'Pack the answer in tens and ones.':
        bridge?'Build a bridge the same length.':strip?'Build a strip of the same length.':'Enter your answer.';
      const value=document.createElement('output');
      const keys=A.el('<div class="buildKeys"></div>');
      const units=A.el('<div class="inchStrip" aria-hidden="true"></div>');
      box.append(instruction,value);
      if(bridge)units.classList.add('lemonBridge');
      if(cookies)units.classList.add('cookieTray');
      if(strip || cookies)box.append(units);
      box.append(keys);
      actions.append(box);
      let entry='',last=null;
      function paint(){
        value.textContent=strip?(entry||'0')+' '+(entry==='1'?unit:plural):entry||'—';
        if(strip)units.innerHTML='<i></i>'.repeat(Number(entry));
        if(cookies){
          units.innerHTML='<b>10</b>'.repeat(Math.floor(Number(entry)/10))+
            '<i></i>'.repeat(Number(entry)%10);
        }
        check.disabled=!entry || entry===last;
      }
      function key(text,label,edit){
        const b=document.createElement('button');
        b.textContent=text;
        b.setAttribute('aria-label',label);
        b.onclick=()=>{entry=edit(entry);paint();};
        keys.append(b);
      }
      if(cookies){
        for(const change of [10,1,-1,-10]){
          const n=Math.abs(change);
          key((change>0?'+':'−')+n,(change>0?'Add ':'Remove ')+n+(n===1?' cookie':' cookies'),s=>{
            const total=Number(s)+change;
            return total<0 || total>49?s:total?String(total):'';
          });
        }
      }else if(strip){
        if(bridge)key('+ 5','Add five '+plural,s=>Number(s)>5?s:String(Number(s)+5));
        key('+ 1','Add one '+unit,s=>String(Math.min(10,Number(s)+1)));
        key('− 1','Remove one '+unit,s=>Number(s)>1?String(Number(s)-1):'');
      }else{
        for(const digit of '1234567890')
          key(digit,digit,s=>s.length<2?String(Number(s+digit)):s);
        key('⌫','Delete last digit',s=>s.slice(0,-1));
      }
      button(cookies?'Seal tray':'Check',()=>{
        last=entry;
        submit(Number(entry));
        if(box.isConnected){
          paint();
          keys.firstElementChild.focus({preventScroll:true});
        }
      },'primary');
      const check=actions.lastElementChild;
      paint();
    }
    function shapeGame(q,submit){
      const tower=trail.world==='hills';
      const options=A.shuffle([q.answer,...q.wrong]);
      const panel=A.el('<div class="shapeGame"></div>');
      const title=document.createElement('strong');
      title.textContent=tower?'Choose a block to stack.':'Pick a pancake to serve.';
      const tray=A.el('<div class="shapeTray"></div>');
      panel.append(title,tray);
      actions.append(panel);
      function face(value){
        const label=document.createElement('span');
        label.textContent=value;
        const shapes={
          Circle:'<circle cx="18" cy="18" r="15"/>',
          Square:'<rect x="4" y="4" width="28" height="28"/>',
          Rectangle:'<rect x="1" y="9" width="34" height="18"/>',
          Triangle:'<path d="M18 2L35 33H1Z"/>',
          Pentagon:'<path d="M18 1L35 14L28 33H8L1 14Z"/>',
          Hexagon:'<path d="M9 3H27L36 18L27 33H9L0 18Z"/>'
        };
        if(shapes[value])label.insertAdjacentHTML('afterbegin',
          '<svg aria-hidden="true" viewBox="0 0 36 36" fill="currentColor">'+shapes[value]+'</svg>');
        return label;
      }
      function control(text,fn){
        const b=document.createElement('button');
        b.textContent=text;
        b.onclick=fn;
        tray.append(b);
        return b;
      }
      let selected=-1;
      if(tower){
        const block=A.el('<output class="shapeBlock"></output>');
        function move(by){
          selected=(selected+by+options.length)%options.length;
          block.replaceChildren(face(options[selected]));
        }
        control('‹',()=>move(-1)).setAttribute('aria-label','Previous block');
        tray.append(block);
        control('›',()=>move(1)).setAttribute('aria-label','Next block');
        move(1);
      }else{
        options.forEach((value,i)=>{
          const cake=control('',()=>{
            selected=i;
            for(const other of tray.children)other.setAttribute('aria-pressed',String(other===cake));
            check.disabled=false;
          });
          cake.className='shapeCake';
          cake.append(face(value));
          cake.setAttribute('aria-pressed','false');
        });
      }
      button(tower?'Stack':'Serve',()=>submit(options[selected]),'primary');
      const check=actions.lastElementChild;
      check.disabled=!tower;
    }
    function puzzle(){
      const p=A.Store.active(),E=A.PracticeEvidence;
      const review=solved===0 && trail.puzzle.review;
      const {topic,level,guide}=review || trail.puzzle;
      const key='trail:'+topic, deck=A.TrailCards[topic+level];
      const context=topic==='context';
      const q=context?A.WordTrails.next(p,level):A.TrailCoach.nextCard(deck,
        E.trailHistory(p).filter(x=>x.skill===key&&x.level===level),
        !guide && E.skillChecks(p,key+':'+level).due,
        !guide && topic==='geometry' && A.Domains.automatic(p,'math') && A.Domains.floor(p)>=3);
      const index=q.index;
      clearLesson('Picnic Puzzle');
      dialog.classList.add('puzzle');
      dialog.querySelector('h2').textContent=review ? 'Review · 1/'+trail.count :
        A.Domains.labels[topic]+' · '+(solved+1)+'/'+trail.count;
      const story=A.el('<div class="compareStory"></div>');
      const replay=A.el('<button class="compareListen">Listen</button>');
      const say=()=>A.Voice.say(q.lessonVoice?A.Voice.lessonParts(q.text):[{id:q.id,text:q.text}],{kind:'tap',bubble:false});
      const note=dialog.querySelector('p');
      let help=false,retry=false;
      note.textContent='';
      if(!context && A.Store.settings.voice && A.Store.settings.ttsClips){
        replay.onclick=say;
        story.append(replay);
        if(A.ReadAloud.on(p))say();
      }
      story.append(document.createTextNode(q.text));
      model.append(story);
      if(q.strip){
        const {widths,marked}=q.strip;
        const strip=A.el('<div class="shareStrip" role="img"></div>');
        const parts=widths.map((width,i)=>{
          const piece=document.createElement('span');
          piece.style.flex=String(width);
          if(i<marked)piece.className='striped';
          strip.append(piece);
          return (i<marked?'striped':'plain')+' '+(width===3?'wide':width===1 && widths.length===2?'narrow':'equal')+' piece';
        });
        strip.setAttribute('aria-label','One whole, left to right: '+parts.join(', '));
        model.append(strip);
      }
      if(q.model){
        const [cols,rows,from]=q.model;
        const grid=A.el('<div class="tileGrid" role="img"></div>');
        grid.setAttribute('aria-label',from==null ? rows+' rows of '+cols+' tiles' :
          'Ruler marks from '+from+' to '+(from+cols));
        grid.style.gridTemplateColumns='repeat('+cols+',1fr)';
        for(let i=0;i<rows*cols;i++){
          const tile=document.createElement('span');
          const group=rows>1?Math.floor(i/cols):i;
          tile.style.setProperty('--count-order',group);
          if(rows>1 && group%2===0)tile.classList.add('countRow');
          grid.append(tile);
        }
        if(from!=null){
          grid.classList.add('ruler');
          for(let i=0;i<=cols;i++){
            const tick=document.createElement('b');
            tick.style.left=(100*i/cols)+'%';
            tick.textContent=from+i;
            grid.append(tick);
          }
        }
        model.append(grid);
      }
      function hint(value){
        help=true;
        note.textContent=value==null?q.hint:A.TrailCoach.feedback(q,value);
        if(q.strip)model.querySelector('.shareStrip').classList.add('comparePieces');
        if(q.model){
          const grid=model.querySelector('.tileGrid');
          grid.classList.add(q.model[1]>1?'countRows':'countSpaces');
        }
      }
      function submit(value){
        const ok=value===q.answer;
        E.record(p,'puzzle',key,q.id,ok,{help,retry,level,sequence:index,link:context?E.word(q.answer):null});
        A.Store.save();
        trail.answer(ok);
        signal(ok?'correct':'miss');
        if(!ok){retry=true;hint(value);return;}
        A.Voice.stop();
        actions.replaceChildren();
        note.textContent='You did it! '+q.answer+'. '+q.hint;
        const voice=context && A.Store.settings.voice && A.Store.settings.ttsClips ?
          A.Voice.say([A.Hoops.wordPart(q.answer)],{kind:'prompt',bubble:false}):null;
        trailNext(puzzle,voice);
      }
      if(trail.boss && topic==='geometry' && ['hills','peaks'].includes(trail.world)){
        shapeGame(q,submit);
      }else if(trail.boss && (solved || trail.count===1) && ['measure','reason'].includes(topic)){
        buildAnswer(topic==='measure' && level<3,submit,q.unit);
      }else A.shuffle([q.answer,...q.wrong]).forEach(value=>button(value,()=>submit(value),'choice'));
      helpButton('Help me',hint);
      if(guide && !solved)hint();
      actions.querySelector('button').focus({preventScroll:true});
    }
    function twoSteps(){
      const index=nextTwoStep(A.Store.active());
      clearLesson('Two steps');
      const {id,a,b,c,first,answer,sum,last,cue}=twoStepCard(index);
      const lines=window.ARCADE_TTS_MANIFEST.lessonLines;
      const line=id=>Object.keys(lines).find(text=>lines[text]==='lagoon_'+id);
      const text=line(id);
      const story=A.el('<div class="compareStory"></div>');
      const listen=A.el('<button class="compareListen">Listen</button>');
      let replayed=false, clock=null;
      listen.onclick=()=>{
        replayed=true;
        clock=null;
        A.Voice.say(A.Voice.lessonParts(text),{kind:'tap',bubble:false});
      };
      story.append(listen,document.createTextNode(text));
      model.appendChild(story);
      let help=false,retry=false;
      const start=A.PracticeEvidence.interruptCount;
      Promise.resolve(prompt(text)).then(()=>{
        if(!replayed && !help && !retry && story.isConnected && start===A.PracticeEvidence.interruptCount)
          clock=A.PracticeEvidence.clock();
      });
      dialog.querySelector('p').textContent='';
      function hint(reason=cue){
        help=true;
        const display=dialog.querySelector('.sum');
        function step(second){
          const start=second?first:a, change=second?c:b;
          const title=second?last+' = ?':sum+' = '+first;
          const dots=A.el('<span class="stepDots" aria-hidden="true"></span>');
          for(let i=0;i<start+Math.max(0,change);i++){
            const dot=document.createElement('i');
            if(i>=start)dot.className='joined';
            else if(i>=start+change)dot.className='taken';
            dots.append(dot);
          }
          display.replaceChildren((second?'2. ':'1. ')+title,dots);
          toggle.textContent=second?'See step 1':'See step 2';
          toggle.onclick=()=>step(!second);
        }
        const toggle=actions.lastElementChild;
        step(reason==='step_one');
        prompt(line(reason));
      }
      A.shuffle([answer,first,a+c]).forEach(value=>button(value,()=>{
        const ok=value===answer;
        A.PracticeEvidence.record(A.Store.active(),'math','math:Two steps',id,ok,{help,retry,clock,sequence:index});
        A.Store.save();
        trail.answer(ok);
        signal(ok?'correct':'miss');
        if(!ok){
          retry=true;
          hint(value===first?'step_one':'step_skip');
          return;
        }
        A.Voice.stop();
        actions.replaceChildren();
        equation(sum+' = '+first+' → '+last+' = '+answer);
        dialog.querySelector('p').textContent='You did it!';
        trailNext(()=>A.TrailPractice.plan(A.Store.active()).topic==='Two steps'?twoSteps():compare());
      },'choice'));
      helpButton('Help me',hint);
      if(!solved && trail.pace?.support)hint();
    }
    function prompt(text) {
      dialog.querySelector('p').textContent = text;
      const parts=text==='Help Jammy pack a picnic! Start with Share equally.' ?
        [{id:'picnic_math',text}] : A.Voice.lessonParts(text);
      return A.Voice.say(parts,{kind:parts[0].id?'prompt':'chatter',bubble:false});
    }
    function helpButton(label, fn, cls) {
      button(label,()=>{signal('help-used');fn();},cls);
    }
    function button(label, fn, cls) {
      var el = document.createElement('button');
      el.textContent = label;
      el.className = cls || '';
      el.onclick = fn;
      if (trail && cls==='choice') {
        // A tap or a drop submits once. Dropping elsewhere never scores.
        el.title=jam?'Tap or drag to the jam':'Tap or drag to the basket';
        el.setAttribute('aria-description',el.title);
        let start,dragged=false;
        const reset=()=>{
          el.style.transform='';
          el.classList.remove('carrying');
          basket.classList.remove('ready');
          start=null;
        };
        el.onpointerdown=e=>{
          if (!e.isPrimary || e.button!==0) return;
          dragged=false;
          start={x:e.clientX,y:e.clientY};
          el.setPointerCapture(e.pointerId);
        };
        el.onpointermove=e=>{
          if (!start || !e.isPrimary) return;
          const dx=e.clientX-start.x,dy=e.clientY-start.y;
          if(!dragged && Math.hypot(dx,dy)<10)return;
          dragged=true;
          el.classList.add('carrying');
          basket.classList.add('ready');
          el.style.transform='translate('+dx+'px,'+dy+'px)';
        };
        el.onpointercancel=el.onlostpointercapture=reset;
        el.onpointerup=e=>{
          if (!start || !e.isPrimary) return;
          const r=basket.getBoundingClientRect();
          reset();
          if(dragged && e.clientX>=r.left-12 && e.clientX<=r.right+12 &&
              e.clientY>=r.top-12 && e.clientY<=r.bottom+12)fn();
        };
        el.onclick=e=>{ if(!dragged || e.detail===0)fn(); };
      }
      actions.appendChild(el);
      if (actions.firstChild === el) el.focus();
    }
    function equation(text) { dialog.querySelector('.sum').textContent = text; }
    const shown=new Set();
    let makeRetry=false;
    function start() {
      makeRetry=false;
      shown.clear();
      a = pairs[round][0]; b = pairs[round][1];
      guide();
    }
    function guide() {
      shown.add(pairKey([a,b]));
      moved = 0;
      actions.replaceChildren();
      draw();
      const focus=A.PracticeEvidence?.mathFocus(A.Store.active(),'Make Ten');
      const tip=focus==='ten'||focus==='ones'?' Count on from ten using the dots below.':'';
      prompt(a+' plus '+b+'. Move orange dots to fill the empty spaces.'+tip);
      button('Move one', advance, 'primary');
      helpButton('Show me', function () {
        actions.replaceChildren();
        timer = setInterval(advance, 650);
      });
    }
    function draw() {
      var count = a+moved, left = b-moved;
      equation(count+' + '+left);
      model.innerHTML = '<div class="frame">' + '<i class="green"></i>'.repeat(a) +
        '<i class="orange"></i>'.repeat(moved) + '<i></i>'.repeat(10-count) +
        '</div><div class="pool">' + '<i class="orange"></i>'.repeat(left) + '</div>';
      model.setAttribute('role','img');
      model.setAttribute('aria-label',count+' dots in the frame and '+left+' below.');
    }
    function advance() {
      moved++;
      draw();
      if (a+moved < 10) return;
      clearInterval(timer);
      actions.replaceChildren();
      prompt('You made ten! '+(b-moved)+' left. How many altogether?');
      choices(true);
    }
    function choices(guided) {
      const link=A.PracticeEvidence?.fact(a+'+'+b);
      const note=observe('Make Ten',a+'+'+b,guided,makeRetry,link);
      var total = a+b;
      A.shuffle([total-1,total,!guided && total>11?10:total+1]).forEach(function (n) {
        button(n,function () {
          note(n===total,n);
          signal(n !== total?'miss':'correct');
          if (n !== total) {
            if(!guided){moved=10-a;draw();}
            makeRetry=true;
            prompt(A.PracticeEvidence?.arithmeticCue(link,n)?.text || 'We moved '+(10-a)+' to make ten. Count on from ten using the dots below.');
            return;
          }
          actions.replaceChildren();
          equation(a+' + '+b+' = '+total);
          prompt('Yes! Ten and '+(total-10)+' make '+total+'.');
          if (guided) button('Try on my own', solo, 'primary');
          else button('Play again',function () { round=(round+1)%pairs.length; start(); },'primary');
        },'choice');
      });
    }
    function solo() {
      // A model and its reversed sum are the same example.
      const [x,y]=pairs[round];
      const nearby=[[x+1,y-1],[x-1,y+1]].filter(([u,v])=>u<=9 && v<=9);
      const options=[[x,y-1],...nearby,...pairs].filter(([u,v])=>u+v>10 && u+v!==a+b);
      const next=options.find(pair=>!shown.has(pairKey(pair)));
      if(!next)shown.clear();
      [a,b]=next || options[0];
      makeRetry=false;
      model.replaceChildren();
      model.removeAttribute('role');
      model.removeAttribute('aria-label');
      actions.replaceChildren();
      equation(a+' + '+b+' = ?');
      prompt('Your turn! What is '+a+' plus '+b+'?');
      choices(false);
      helpButton('Help me',guide);
    }
  }
})(window.Arcade);
