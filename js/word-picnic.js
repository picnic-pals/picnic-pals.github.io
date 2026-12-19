// Ungraded onset and rime practice. Boundaries in seconds in the bundled
// recordings, not letter names or speech synthesis of individual letters.
(function (A) {
  'use strict';
  const decks = [[
    ['sat', .17, 'mat', 'sit', 'map'],
    ['fan', .14, 'man', 'fin', 'mat'],
    ['fin', .15, 'fit', 'fan', 'sit'],
    ['sit', .17, 'sat', 'sip', 'mat'],
    ['set', .17, 'net', 'sit', 'not'],
    ['sum', .19, 'sun', 'sat', 'run']
  ], [
    ['sat', .17, 'cat', 'cap', 'sit'],
    ['fan', .14, 'fin', 'fun', 'man'],
    ['fin', .15, 'pin', 'pit', 'fan'],
    ['sit', .17, 'sip', 'tip', 'sat'],
    ['set', .17, 'vet', 'sit', 'van'],
    ['sum', .19, 'hum', 'him', 'sun']
  ], [
    ['sat', .17, 'sad', 'sit', 'mad'],
    ['fan', .14, 'pan', 'pin', 'fin'],
    ['fin', .15, 'fan', 'fit', 'fun'],
    ['sit', .17, 'kit', 'kin', 'sip'],
    ['set', .17, 'wet', 'win', 'sit'],
    ['sum', .19, 'gum', 'sun', 'get']
  ], [
    ['sat', .17, 'bat', 'bit', 'sad'],
    ['fan', .14, 'van', 'fin', 'vet'],
    ['fin', .15, 'tin', 'tan', 'fit'],
    ['sit', .17, 'hit', 'hat', 'sip'],
    ['set', .17, 'sit', 'sat', 'net'],
    ['sum', .19, 'yum', 'yam', 'sun']
  ]];
  const riddles={
    "riddle_sat_mat": "Change the first letter in sat. Wipe your feet on it.",
    "riddle_fan_man": "Change the first letter in fan. A grown-up boy.",
    "riddle_fin_fit": "Change the last letter in fin. These shoes are just my size.",
    "riddle_sit_sat": "Change the middle letter in sit. Yesterday we rested on a bench.",
    "riddle_set_net": "Change the first letter in set. Catch a butterfly with it.",
    "riddle_sum_sun": "Change the last letter in sum. It lights the sky by day.",
    "riddle_sat_cat": "Change the first letter in sat. It purrs and has whiskers.",
    "riddle_fan_fin": "Change the middle letter in fan. It helps a fish swim.",
    "riddle_fin_pin": "Change the first letter in fin. It holds a badge on your shirt.",
    "riddle_sit_sip": "Change the last letter in sit. Take a tiny drink.",
    "riddle_set_vet": "Change the first letter in set. A doctor for pets.",
    "riddle_sum_hum": "Change the first letter in sum. Sing with your lips closed.",
    "riddle_sat_sad": "Change the last letter in sat. How you might feel when you lose a toy.",
    "riddle_fan_pan": "Change the first letter in fan. Cook eggs in it.",
    "riddle_fin_fan": "Change the middle letter in fin. It blows cool air.",
    "riddle_sit_kit": "Change the first letter in sit. A set of tools.",
    "riddle_set_wet": "Change the first letter in set. How you feel after a splash.",
    "riddle_sum_gum": "Change the first letter in sum. You chew it but do not swallow it.",
    "riddle_sat_bat": "Change the first letter in sat. Swing it to hit a ball.",
    "riddle_fan_van": "Change the first letter in fan. A big car with sliding doors.",
    "riddle_fin_tin": "Change the first letter in fin. A metal used in cans.",
    "riddle_sit_hit": "Change the first letter in sit. What you do to a ball with a bat.",
    "riddle_set_sit": "Change the middle letter in set. Take a seat.",
    "riddle_sum_yum": "Change the first letter in sum. What you might say after a tasty bite."
};
  A.wordTile = function () {
    const tile=A.el('<button class="tile" id="wordTile" data-nav><div class="scene"><strong aria-hidden="true"><b>s</b>at</strong></div><span class="play">Play</span><span class="tn">Word Picnic</span><span class="tsub">Blend sounds</span></button>');
    tile._say=[{text:'Word Picnic'}];
    tile.addEventListener('click',()=>open());
    return tile;
  };

  A.storyWords=(trail,start)=>open(trail,start);
  function open(trail,start=0) {
    if (document.getElementById('wordPicnic')) return;
    // Count first attempts only. A saved sequence survives a capped history.
    const past=(A.PracticeEvidence?.history(A.Store.active()) || [])
      .filter(x=>x.game==='word' && /^word:(first|middle|last)$/.test(x.skill) && !x.retry);
    const bank=decks.flat(), size=decks[0].length;
    let cursor=((past.at(-1)?.sequence ?? (past.length-1))+1)%bank.length;
    // Short Free Play visits continue with a new word. Story still orders
    // a complete deck by the sound position that needs practice.
    const freeSet=()=>Array.from({length:size},(_,i)=>bank[(cursor+i)%bank.length]);
    let rounds=trail ? decks[Math.floor(cursor/size)] : freeSet();
    const d=A.el('<dialog id="wordPicnic" aria-label="Word Picnic"><header>Word Picnic<button>Close</button></header><p aria-live="polite"></p><section></section><footer></footer><small></small></dialog>');
    d.querySelector('header').firstChild.replaceWith(A.el('<span><span class="host" aria-hidden="true">'+A.Blobs.svg({blob:'apple',expr:'happy'})+'</span>Word Picnic</span>'));
    const parts=d.querySelector('section'), controls=d.querySelector('footer');
    const note=d.querySelector('small'), message=d.querySelector('p');
    let index=start, solved=0, advance, generation=0, source, delay;
    const clips=new Map();
    (trail ? document.getElementById('s2map') : document.getElementById('games')).appendChild(d);
    d.querySelector('button').onclick=()=>d.close();
    function escape(e) {
      if (e.key==='Escape') {e.preventDefault();e.stopImmediatePropagation();d.close();}
    }
    d.onkeydown=A.cycleDialogButtons;
    window.addEventListener('keydown',escape,true);
    d.onclose=()=>{stop();window.removeEventListener('keydown',escape,true);signal('close'); d.remove();clearTimeout(advance);
      if(trail)trail.close(solved===trail.count);};
    d.showModal();
    const signal=type=>d.dispatchEvent(new CustomEvent('picnic:lesson',{
      bubbles:true,detail:{activity:'word',type}
    }));
    signal('open');
    function stop() {
      generation++;
      clearTimeout(delay);
      if (source) {source.stop();source=null;}
      A.Voice.stop();
      for (const el of parts.children) el.classList.remove('active');
    }
    function button(parent,text,click) {
      const el=document.createElement('button');
      el.textContent=text; el.onclick=click; parent.appendChild(el);
      return el;
    }
    function reset(text,split) {
      stop();
      parts.replaceChildren(); controls.replaceChildren();
      parts.className=split?'parts':'';
      message.textContent=text;
      note.textContent='';
    }
    function visualPrompt() {
      const replay=controls.querySelector('[data-replay]');
      if (!replay) return;
      const [word,,target]=rounds[index];
      const i=[0,1,2].find(n=>word[n]!==target[n]);
      message.textContent='Change the '+['first','middle','last'][i]+' letter in '+word+' to '+target[i]+'. Which word did you make?';
      if (document.activeElement===replay) parts.firstChild.focus();
      replay.remove();
    }
    function play(word,sequence) {
      stop();
      const token=generation, settings=A.Store.settings;
      if (!settings.voice || !settings.ttsClips) {
        if (parts.classList.contains('parts')) note.textContent='Sound is off. Read the parts together.';
        else visualPrompt();
        return;
      }

      const ctx=A.Audio.context();
      const files=window.ARCADE_TTS_MANIFEST?.files || {};
      const file=['pw_','c_','spell_'].map(prefix=>prefix+word).find(id=>files[id]);
      function fallback() {
        if (token!==generation) return;
        if (parts.classList.contains('parts')) note.textContent='Sound parts unavailable. Read together.';
        else visualPrompt();
        A.Voice.say([file],{bubble:false});
      }
      if (!file) {
        if (parts.classList.contains('parts')) note.textContent='Sound parts unavailable. Read together.';
        else visualPrompt();
        return;
      }
      if (!ctx || location.protocol==='file:') return fallback();
      if (!clips.has(file)) {
        clips.set(file,fetch(A.ROOT+'audio/voice-tts/'+files[file]).then(r=>{
          if(!r.ok) throw Error('Missing word');
          return r.arrayBuffer();
        }).then(bytes=>ctx.decodeAudioData(bytes)));
      }
      clips.get(file).then(buffer=>{
        function next() {
          if (token!==generation || !d.open) return;
          const item=sequence.shift();
          const split=rounds[index][1];
          const start=item===1?split:0, end=item===0?split:buffer.duration;
          const rate=item===2?1:0.9;
          const gain=ctx.createGain(), now=ctx.currentTime;
          gain.gain.setValueAtTime(0,now);
          gain.gain.linearRampToValueAtTime(1,now+.006);
          gain.gain.setValueAtTime(1,now+(end-start)/rate-.006);
          gain.gain.linearRampToValueAtTime(0,now+(end-start)/rate);
          source=ctx.createBufferSource();
          source.buffer=buffer; source.playbackRate.value=rate;
          source.connect(gain); gain.connect(ctx.destination);
          if (parts.classList.contains('parts')) Array.from(parts.children).forEach((b,i)=>b.classList.toggle('active',item===2 || item===i));
          source.onended=()=>{
            if(token!==generation) return;
            source=null;
            for (const b of parts.children) b.classList.remove('active');
            if (sequence.length) delay=setTimeout(next,350);
          };
          source.start(now,start,end-start);
        }
        next();
      }).catch(fallback);
    }
    function lesson() {
      const [word]=rounds[index];
      reset('Help Crisp read the picnic clues. Tap both parts, then Blend.',true);
      button(parts,word[0],()=>play(word,[0])).focus();
      button(parts,word.slice(1),()=>play(word,[1]));
      button(controls,'Blend',()=>play(word,[0,1,2]));
      button(controls,'Try a new word',challenge);
      note.textContent='Word '+(index+1)+' of '+rounds.length;
      A.Voice.say([{id:'picnic_word',text:message.textContent}],{bubble:false});
    }
    let supported=false;
    function challenge() {
      let retry=false;
      const [word,,target,...others]=rounds[index];
      const i=[0,1,2].find(n=>word[n]!==target[n]);
      const place=['first','middle','last'][i];
      const id='riddle_'+word+'_'+target, clue=riddles[id];
      const settings=A.Store.settings;
      const voiced=settings.voice && !settings.muteAll && settings.ttsClips && A.Voice.ttsFor(id);
      reset(clue,false);
      function readClue(){
        stop();
        if(voiced)A.Voice.say([{id,text:clue}],{kind:'tap',bubble:false});
      }
      for (const answer of A.shuffle([target,...others])) {
        button(parts,answer,()=>{
          A.PracticeEvidence?.record(A.Store.active(),'word','word:'+place,target,answer===target,{retry,sequence:cursor,help:retry||supported,level:voiced?'spoken clue':'visual'});
          if(!retry) cursor=(cursor+1)%bank.length;
          A.Store.save();
          retry=true;
          if(answer===target) supported=false;
          if(trail)trail.answer(answer===target);
          signal(answer===target?'correct':'miss');
          if(answer!==target) {
            const mismatch=[0,1,2].find(n=>answer[n]!==target[n]);
            message.textContent='Check the '+['first','middle','last'][mismatch]+' letter. Look for '+target[mismatch]+'.';
            return;
          }
          reset(word+' → '+target+'. You changed the '+place+' letter!',false);
          if(trail){
            solved++;
            note.textContent=solved===trail.count?'Trail clues found!':'Clue '+solved+' of '+trail.count;
            play(target,[2]);
            advance=setTimeout(()=>{
              if(!d.open)return;
              if(solved===trail.count)d.close();
              else { index=order[solved]; challenge(); }
            },1800);
            return;
          }
          if(index===5)signal('set-complete');
          note.textContent=index===5?'All six clues! Crisp found the picnic!':'Crisp found clue '+(index+1)+' of 6!';
          const cluePath=A.el('<div class="clueTrail" aria-hidden="true"></div>');
          for(let n=0;n<6;n++){
            const stop=document.createElement('span');
            if(n===index){
              stop.className='host cheering';
              stop.innerHTML=A.Blobs.svg({blob:'apple',expr:'cheer'});
            }else stop.className=n<index?'visited':'ahead';
            cluePath.appendChild(stop);
          }
          cluePath.insertAdjacentHTML('beforeend',A.Icons.html('object.basket',{size:36,decorative:true}));
          note.prepend(cluePath);
          button(parts,target,()=>play(target,[2]));
          button(controls,'Next word',()=>{
            index=(index+1)%rounds.length;
            if(!index) rounds=freeSet();
            lesson();
          }).focus();
          play(target,[2]);
        });
      }
      if(trail)note.textContent='Find the lost clues · '+(solved+1)+' of '+trail.count;
      if(voiced) button(controls,'Hear clue',readClue);
      parts.firstChild.focus();
      button(controls,'Back to sounds',()=>{supported=true;signal('help-used');lesson();});
      readClue();
    }
    function passage(){
      const {level,stories}=trail.plan, bank=A.Grade1Words;
      // Mix the new clues into the trail without changing any saved passage IDs.
      const pool=[], start=bank.clueStart[level];
      for(let i=0;i<start;i++){
        if(i%3===0 && start+i/3<bank.RC[level].length)pool.push(start+i/3);
        if(!bank.RC_RETIRED[level].includes(i))pool.push(i);
      }
      const key='word:story'+level;
      const previous=stories.filter(x=>x.skill===key).at(-1);
      const id=pool[(pool.indexOf(previous?.sequence)+1+solved)%pool.length];
      const row=bank.RC[level][id], [story,question,answer]=row;
      let help=false,retry=false;
      reset(story,false);
      parts.className='passage';
      const q=document.createElement('strong');
      q.textContent=question;
      parts.appendChild(q);
      function hint(){
        help=true;
        const cues={who:'Look for a name.',where:'Look for a place.',when:'Look for a time or the order of events.',
          why:'What happened just before? Look for a reason.',how:'Find the part that explains what happened.'};
        note.textContent=row[5]||cues[question.split(' ')[0].toLowerCase()]||'Read the story again. Find a detail that fits the question.';
      }
      for(const value of A.shuffle([answer,...A.shuffle(bank.rcWrong(row)).slice(0,2)])){
        button(parts,value,()=>{
          const ok=value===answer;
          A.PracticeEvidence.record(A.Store.active(),'word',key,id,ok,{help,retry,sequence:id,level});
          A.Store.save();
          signal(ok?'correct':'miss');
          trail.answer(ok);
          if(!ok){retry=true;hint();return;}
          stop();
          parts.querySelectorAll('button').forEach(b=>b.disabled=true);
          controls.replaceChildren();
          note.textContent='You got it! '+answer;
          solved++;
          advance=setTimeout(()=>{
            if(d.open)solved===trail.count?d.close():passage();
          },1800);
        });
      }
      function readStory(){
        help=true;
        signal('help-used');
        A.Voice.say(['rc_'+level+'_'+id],{kind:'tap',bubble:false});
      }
      if(A.Store.settings.voice&&A.Store.settings.ttsClips){
        button(controls,'Read aloud',readStory);
        if(A.ReadAloud.on(A.Store.active()))readStory();
      }
      button(controls,'Help me',()=>{signal('help-used');hint();});
      note.textContent='Story '+(solved+1)+' of '+trail.count;
      parts.querySelector('button').focus();
    }
    if(!trail)return lesson();
    if(trail.plan.read)return passage();
    // Continue from the next clue, preferring fresh examples of missed sounds.
    const history=trail.plan.sounds;
    const weak=history.slice(-4).filter(x=>!x.ok||x.help).map(x=>x.skill);
    const order=rounds.map((_,i)=>(i+history.length)%rounds.length);
    const priority=i=>{
      const [word,,target]=rounds[i];
      return Number(weak.includes('word:'+['first','middle','last'].find((_,j)=>word[j]!==target[j])));
    };
    order.sort((a,b)=>priority(b)-priority(a));
    index=order[0];
    if(weak.length>=2){supported=true;lesson();}
    else challenge();

  }
})(window.Arcade);
