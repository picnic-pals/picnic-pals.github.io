// Ungraded onset and rime practice. Boundaries in seconds in the bundled
// recordings, not letter names or speech synthesis of individual letters.
(function (A) {
  'use strict';
  const rounds = [
    ['sat', .17, 'mat', 'sit', 'map'],
    ['fan', .14, 'man', 'fin', 'mat'],
    ['fin', .15, 'fit', 'fan', 'sit'],
    ['sit', .17, 'sat', 'sip', 'mat'],
    ['set', .17, 'net', 'sit', 'not'],
    ['sum', .19, 'sun', 'sat', 'run']
  ];
  A.wordTile = function () {
    const tile=A.el('<button class="tile" id="wordTile" data-nav><div class="scene"><strong aria-hidden="true"><b>s</b>at</strong></div><span class="play">Play</span><span class="tn">Word Picnic</span><span class="tsub">Blend sounds</span></button>');
    tile._say=[{text:'Word Picnic'}];
    tile.addEventListener('click',()=>open());
    return tile;
  };

  A.storyWords=(trail,start)=>open(trail,start);
  function open(trail,start=0) {
    if (document.getElementById('wordPicnic')) return;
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
      const file=word==='sun'?'c_sun':'pw_'+word;
      function fallback() {
        if (token!==generation) return;
        if (parts.classList.contains('parts')) note.textContent='Sound parts unavailable. Read together.';
        else visualPrompt();
        A.Voice.say([file],{bubble:false});
      }
      if (!ctx || location.protocol==='file:') return fallback();
      if (!clips.has(file)) {
        clips.set(file,fetch(A.ROOT+'audio/voice-tts/'+file+'.mp3').then(r=>{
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
      const clue='Listen for a new '+place+' sound in '+word+'.';
      const settings=A.Store.settings;
      reset(settings.voice && settings.ttsClips ? clue+' Which word do you hear?' : '',false);
      for (const answer of A.shuffle([target,...others])) {
        button(parts,answer,()=>{
          A.PracticeEvidence?.record(A.Store.active(),'word','word:'+place,target,answer===target,{retry,help:retry||supported,level:replay.isConnected?'sound':'visual'});
          A.Store.save();
          retry=true;
          if(answer===target) supported=false;
          if(trail)trail.answer(answer===target);
          signal(answer===target?'correct':'miss');
          if(answer!==target) {
            const mismatch=[0,1,2].find(n=>answer[n]!==target[n]);
            message.textContent='Check the '+['first','middle','last'][mismatch]+' letter. Look for '+target[mismatch]+'.';
            play(target,[2]);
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
              else { index++; challenge(); }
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
          button(controls,'Next word',()=>{index=(index+1)%rounds.length;lesson();}).focus();
          play(target,[2]);
        });
      }
      if(trail)note.textContent='Find the lost clues · '+(solved+1)+' of '+trail.count;
      const replay=button(controls,'Hear again',()=>play(target,[2]));
      replay.dataset.replay='';
      replay.focus();
      button(controls,'Back to sounds',()=>{supported=true;signal('help-used');lesson();});
      play(target,[2]);
    }
    if(trail)challenge(); else lesson();
  }
})(window.Arcade);
