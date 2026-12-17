// Untimed practice. Demonstrations and retries never enter the skill record.
(function (A) {
  'use strict';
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
  function openLesson(retry) {
    if (document.getElementById('makeTen')) return;
    var dialog = A.el('<dialog id="makeTen" aria-labelledby="tenTitle"><header><h2 id="tenTitle">Make Ten</h2><button>Close</button></header><div class="sum"></div><div class="model"></div><p aria-live="polite"></p><footer></footer></dialog>');
    var model = dialog.querySelector('.model'), actions = dialog.querySelector('footer');
    var pairs = [[7,5],[8,6],[6,7],[9,5],[8,8],[5,7],[9,8],[6,9],[4,8],[7,9],[8,4],[5,9],[9,3],[7,7],[8,9]], round = 0, a, b, moved, timer;
    document.getElementById(retry?'game':'games').appendChild(dialog);
    dialog.querySelector('button').onclick = function () { dialog.close(); };
    function closeOnEscape(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); dialog.close(); }
    }
    window.addEventListener("keydown",closeOnEscape,true);
    dialog.onclose = function () {
      window.removeEventListener("keydown",closeOnEscape,true);
      clearInterval(timer); A.Voice.stop(); signal('close'); dialog.remove();
      if (retry) retry.resume();
    };
    dialog.addEventListener('keydown', A.cycleDialogButtons);
    const back=A.el('<button aria-label="Lessons">‹</button>');
    back.onclick=menu;
    dialog.querySelector('header').prepend(back);
    dialog.showModal();
    const signal=type=>dialog.dispatchEvent(new CustomEvent('picnic:lesson',{
      bubbles:true,detail:{activity:'math',type}
    }));
    signal('open');


    function observe(name,item,guided) {
      let retry=false;
      return ok=>{
        A.PracticeEvidence?.record(A.Store.active(),'math','math:'+name,item,ok,{help:guided||retry,retry});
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
      {name:'Subtraction', icon:'8 − 3', values:[8,7,9,6,5,10], verb:'Take one',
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
      {name:'Place value', icon:'10 + 4', values:[4,6,2,8,3,7,5,9], verb:'Add one',
       question:n=>'1 ten + '+n+' ones', answer:n=>10+n, steps:n=>n,
       intro:'The full frame is one ten. Add the extra ones below it.',
       hint:'Start at ten and count on once for each extra one.',
       explain:n=>'One ten and '+n+' ones make '+(10+n)+'.',
       picture:(n,k)=>frame(10,0,0)+row(0,k,n-k), alt:(n,k)=>'One ten and '+k+' ones.'}
    ];
    function dots(g,o,e) {
      return '<i class="green"></i>'.repeat(g)+'<i class="orange"></i>'.repeat(o)+'<i></i>'.repeat(e);
    }
    function frame(g,o,e) { return '<div class="frame">'+dots(g,o,e)+'</div>'; }
    function row(g,o,e) { return '<div class="pool">'+dots(g,o,e)+'</div>'; }
    function clearLesson(title) {
      clearInterval(timer);
      dialog.querySelector('h2').textContent=title;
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
      topic('Make Ten','7 + 5',start);
      lessons.forEach(l=>topic(l.name,l.icon,()=>practice(l,0,true)));
      topic('Multiply','3 × 4',()=>baskets(0,0,false));
      topic('Share equally','12 ÷ 3',()=>baskets(1,0,false));
      topic('Make groups','12 ÷ 4',()=>baskets(2,0,false));
    }
    // Reuse the same picture for three different unknowns. The follow-up
    // changes the numbers and asks what the answer represents.
    function baskets(mode, round, solo) {
      const examples=[[3,4],mode===1?[5,4]:[4,5],[2,6],[5,3],[4,4],[3,6],[2,3],[3,5],[4,2],[3,3],[2,5],[4,6]];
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
        prompt([groups+' groups of '+size+' make '+total+' apples in all.',
          total+' apples shared across '+groups+' baskets gives '+size+' apples in each basket.',
          total+' apples packed in groups of '+size+' fill '+groups+' baskets.'][mode]);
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
            else prompt(question+' Think about what we counted.');
          });
        });
      }
      function ask() {
        const note=observe(title,expression,!solo);
        actions.replaceChildren();
        prompt(question);
        const distractor=mode===0?groups+size:sharing?groups:size;
        const options=[target,target+1,distractor===target || distractor===target+1?target-1:distractor];
        A.shuffle(options).forEach(value=>button(value,()=>{
          note(value===target);
          if(value!==target) neededHint=true;
          signal(value===target?'correct':'miss');
          if(value===target) meaning();
          else prompt(clue[mode]);
        },'choice'));
        if(solo) helpButton('Help me',()=>baskets(mode,round,false));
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
    function practice(l,index,guided) {
      clearLesson(l.name);
      const note=observe(l.name,index,guided);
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
          prompt('Your turn. '+l.question(n).replace('−','minus').replace('+','plus').replace('= ?', 'equals what').replace('? =','what makes'));
        }
        A.shuffle([answer-1,answer,answer+1]).forEach(value=>button(value,function () {
          note(value===answer);
          signal(value!==answer?'miss':'correct');
          if (value!==answer) {
            prompt(guided && l.name==='Number bonds'?'Count just the orange dots.':l.hint);
            return;
          }
          equation(l.name==='Counting' ? String(answer) : l.name==='Place value' ? '10 + '+n+' = '+answer : l.question(n).replace('?',answer));
          prompt(l.explain(n));
          actions.replaceChildren();
          button(guided?'Try on my own':'Play again',()=>practice(l,(index+1)%l.values.length,!guided),'primary');
        },'choice'));
        if (!guided) helpButton('Help me',()=>practice(l,index,true));
      }
      function step() {
        k++;
        draw();
        if (k===l.steps(n)) { clearInterval(timer); ask(); }
        else prompt(l.name==='Subtraction'?k+' taken away':l.name==='Place value'?String(10+k):String(k));
      }
      if (!guided) return ask();
      draw();
      prompt(l.intro);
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
      prompt('Want to see '+x+(plus?' plus ':' minus ')+y+' with dots?');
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
    } else menu();
    function prompt(text) {
      dialog.querySelector('p').textContent = text;
      A.Voice.say([{id:text==='Help Jammy pack a picnic! Start with Share equally.'?'picnic_math':undefined,text:text}]);
    }
    function helpButton(label, fn, cls) {
      button(label,()=>{signal('help-used');fn();},cls);
    }
    function button(label, fn, cls) {
      var el = document.createElement('button');
      el.textContent = label;
      el.className = cls || '';
      el.onclick = fn;
      actions.appendChild(el);
      if (actions.firstChild === el) el.focus();
    }
    function equation(text) { dialog.querySelector('.sum').textContent = text; }
    function start() {
      a = pairs[round][0]; b = pairs[round][1];
      guide();
    }
    function guide() {
      moved = 0;
      actions.replaceChildren();
      draw();
      prompt(a+' plus '+b+'. Move orange dots to fill the empty spaces.');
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
      const note=observe('Make Ten',a+'+'+b,guided);
      var total = a+b;
      A.shuffle([total-1,total,total+1]).forEach(function (n) {
        button(n,function () {
          note(n===total);
          signal(n !== total?'miss':'correct');
          if (n !== total) {
            prompt(guided ? 'Start at ten. Count each orange dot below.' : 'Try making ten first. How many does '+a+' need?');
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
      b = b === pairs[round][1] ? b-1 : pairs[round][1];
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
