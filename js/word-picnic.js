// Ungraded onset and rime practice. Boundaries in seconds in the bundled
// recordings, not letter names or speech synthesis of individual letters.
(function (A) {
  'use strict';
  const decks = [[
    ['sat', .24, 'mat', 'sit', 'cat'],
    ['fan', .20, 'man', 'fin', 'pan'],
    ['fin', .20, 'fit', 'fan', 'fig'],
    ['sit', .22, 'sat', 'sip', 'set'],
    ['set', .24, 'net', 'sit', 'pet'],
    ['sum', .24, 'sun', 'sat', 'sub']
  ], [
    ['sat', .17, 'cat', 'cap', 'bat'],
    ['fan', .14, 'fin', 'fun', 'man'],
    ['fin', .15, 'pin', 'pit', 'win'],
    ['sit', .17, 'sip', 'tip', 'six'],
    ['set', .17, 'vet', 'sit', 'jet'],
    ['sum', .19, 'hum', 'him', 'gum']
  ], [
    ['sat', .17, 'sad', 'sit', 'sag'],
    ['fan', .14, 'pan', 'pin', 'can'],
    ['fin', .15, 'fan', 'fit', 'fun'],
    ['sit', .17, 'kit', 'kin', 'pit'],
    ['set', .17, 'wet', 'win', 'get'],
    ['sum', .19, 'gum', 'sun', 'hum']
  ], [
    ['sat', .17, 'bat', 'bit', 'hat'],
    ['fan', .14, 'van', 'fin', 'ran'],
    ['fin', .15, 'tin', 'tan', 'win'],
    ['sit', .17, 'hit', 'hat', 'bit'],
    ['set', .17, 'sit', 'sat', 'net'],
    ['sum', .19, 'yum', 'yam', 'gum']
  ], [
    ["bag", null, "bug", "big", "bat"],
    ["cap", null, "can", "cat", "cup"],
    ["dig", null, "dug", "dog", "dip"],
    ["hip", null, "hid", "hit", "hop"],
    ["pen", null, "peg", "pet", "pin"],
    ["bun", null, "bus", "but", "sun"]
  ], [
    ["hat", null, "hot", "hit", "ham"],
    ["bat", null, "bad", "bag", "bit"],
    ["hen", null, "pen", "pin", "ten"],
    ["pit", null, "pot", "pet", "pin"],
    ["log", null, "leg", "lag", "dog"],
    ["fin", 0.15, "fix", "fit", "fan"]
  ], [
    ["cat", null, "cot", "cut", "cap"],
    ["man", null, "map", "mad", "men"],
    ["tap", null, "top", "tip", "tan"],
    ["cub", null, "cup", "cut", "tub"],
    ["rug", null, "run", "rub", "rag"],
    ["pig", null, "pit", "pin", "big"]
  ], [
    ["bug", null, "big", "bag", "bun"],
    ["red", null, "bed", "led", "rid"],
    ["hit", null, "hip", "his", "hat"],
    ["pin", null, "pig", "pit", "pan"],
    ["cop", null, "cap", "cup", "cot"],
    ["fog", null, "fox", "for", "fin"]
  ]];
  const questions={
    "swap_bag_bug": "What tiny creature might crawl on a leaf?",
    "swap_cap_can": "What metal container might hold soup?",
    "swap_dig_dug": "Yesterday I made a hole. What did I do?",
    "swap_hip_hid": "What did you do if you went where nobody could see you?",
    "swap_pen_peg": "What small hook can you hang a coat on?",
    "swap_bun_bus": "What takes many children to school?",
    "swap_hat_hot": "How does soup feel straight from the stove?",
    "swap_bat_bad": "What is the opposite of good?",
    "swap_hen_pen": "What can you write with that uses ink?",
    "swap_pit_pot": "What do you use to boil soup on a stove?",
    "swap_log_leg": "Which body part bends at the knee?",
    "swap_fin_fix": "What do you do to a broken toy to make it work again?",
    "swap_cat_cot": "What small bed might you sleep on at camp?",
    "swap_man_map": "What shows you where the trails go?",
    "swap_tap_top": "What toy spins on a point?",
    "swap_cub_cup": "What can you drink water from?",
    "swap_rug_run": "What do you do when you move faster than a walk?",
    "swap_pig_pit": "What hard part is in the middle of a peach?",
    "swap_bug_big": "What is the opposite of small?",
    "swap_red_bed": "Where do you sleep at night?",
    "swap_hit_hip": "Which body part is just below your waist?",
    "swap_pin_pig": "Which farm animal might roll in mud?",
    "swap_cop_cap": "What can you wear to shade your eyes?",
    "swap_fog_fox": "Which animal has a bushy tail and pointed ears?",

    "swap_sat_mat": "What do you wipe your feet on?",
    "swap_fan_man": "Which word describes a grown-up like Grandpa?",
    "swap_fin_fit": "Which word means to be the right size?",
    "swap_sit_sat": "Which word means you took a seat yesterday?",
    "swap_set_net": "What could you use to catch a butterfly?",
    "swap_sum_sun": "What lights up the sky during the day?",
    "swap_sat_cat": "Which pet purrs and has whiskers?",
    "swap_fan_fin": "What part of a fish helps it swim?",
    "swap_fin_pin": "What holds a badge on your shirt?",
    "swap_sit_sip": "What do you call a tiny drink?",
    "swap_set_vet": "Who helps a sick pet?",
    "swap_sum_hum": "How can you sing with your lips closed?",
    "swap_sat_sad": "How might you feel if you lost your favorite toy?",
    "swap_fan_pan": "What can you cook eggs in?",
    "swap_fin_fan": "What blows air to keep you cool?",
    "swap_sit_kit": "What do you call a set of supplies, like a first aid box?",
    "swap_set_wet": "How do you feel after a big splash?",
    "swap_sum_gum": "What do you chew to blow bubbles?",
    "swap_sat_bat": "What do you swing to hit a baseball?",
    "swap_fan_van": "Which vehicle can have sliding doors?",
    "swap_fin_tin": "Which word names a metal used to make cans?",
    "swap_sit_hit": "What do you do to a ball with a bat?",
    "swap_set_sit": "What do you do when you take a seat?",
    "swap_sum_yum": "What might you say after a tasty bite?"
  };
  // A second example for a child who matched the letters but missed the meaning.
  const hints={
    bug: "Look for six little legs.",
    can: "You may need an opener.",
    dug: "Think of using a shovel yesterday.",
    hid: "Think of playing hide and seek.",
    peg: "It sticks out from a wall.",
    bus: "Look for a big yellow vehicle.",
    hot: "Let it cool before eating.",
    bad: "Think of spoiled food.",
    pen: "It often has a cap.",
    pot: "It is deep and may have a lid.",
    leg: "It helps you walk.",
    fix: "Find the part that needs repair.",
    cot: "You can put a sleeping bag on it.",
    map: "Follow the lines to find a path.",
    top: "Give it a twist to make it spin.",
    cup: "It might have a handle.",
    run: "Both feet leave the ground.",
    pit: "It holds the seed.",
    big: "Think of the size of an elephant.",
    bed: "Look for a pillow and blanket.",
    hip: "Rest your hand on your side.",
    pig: "Listen for an oink.",
    cap: "Its brim blocks the sun.",
    fox: "It often has reddish fur.",

    mat:'Look on the floor by the door.', man:'Think of a grown-up who was once a boy.',
    fit:'Think of shoes that are just your size.', sat:'Today I sit. Yesterday I ___.',
    net:'It has a handle and tiny holes.', sun:'It rises in the morning.',
    cat:'This animal says meow.', fin:'Look for a flat part on its back.',
    pin:'It has a sharp point.', sip:'Take a little water at a time.',
    vet:'Think of a doctor for animals.', hum:'Try making music with an mmm sound.',
    sad:'You might start to cry.', pan:'It has a handle and goes on the stove.',
    fan:'Its blades spin around.', kit:'Think of bandages and tape packed together.',
    wet:'Think of your clothes in the rain.', gum:'You chew it and spit it out.',
    bat:'Hold it with both hands at home plate.', van:'A family can ride in it.',
    tin:'Think of a shiny, silver metal.', hit:'Swing and make the ball fly!',
    sit:'Think of resting in a chair.', yum:'Say it when you love the food!'
  };
  // Append complete six-clue sets so saved sequence numbers remain stable.
  // The clue and hint belong to a specific meaning, e.g. a bat can fly or hit a ball.
  const extra=[
    ["dug", "dog", "fog", "dig", "Which pet barks and wags its tail?", "It might fetch a stick."],
    ["ten", "hen", "hem", "pen", "Which farm bird lays eggs and clucks?", "It lives in a chicken coop."],
    ["bit", "bat", "mat", "but", "What do you swing to hit a baseball?", "Hold the handle with both hands."],
    ["lag", "log", "hog", "leg", "What piece of a fallen tree can you sit on?", "Look for the thick trunk on the ground."],
    ["ham", "jam", "nap", "yam", "What sweet fruit spread goes on toast?", "Crushed berries can fill a jar."],
    ["wet", "web", "peg", "wed", "What does a spider spin to trap flies?", "Look for sticky threads."],
    ["big", "bag", "tag", "beg", "What holds a picnic lunch and has handles?", "Carry it to the picnic."],
    ["fox", "box", "mop", "pox", "What has cardboard sides and folds shut?", "It might hold a present."],
    ["rot", "rat", "ram", "rut", "Which animal is like a big mouse with a long tail?", "Look for whiskers and tiny paws."],
    ["tan", "ten", "pen", "tin", "What number comes right after nine?", "Count all your fingers."],
    ["sip", "six", "mix", "sit", "What number comes right before seven?", "Count five fingers and one more."],
    ["cut", "cub", "cob", "cup", "What do we call a baby bear?", "It follows its mother in the woods."],
    ["cot", "cut", "but", "cat", "What do scissors help you do to paper?", "Make two pieces from one."],
    ["dog", "dig", "dip", "dug", "What can you do with a shovel in the sand?", "Make a hole."],
    ["log", "fog", "fig", "jog", "What looks like a cloud near the ground?", "It can hide the road on a misty day."],
    ["hat", "ham", "jam", "had", "Which meat from a pig might go on a sandwich?", "Look for thin pink slices."],
    ["hid", "hit", "hut", "hip", "What does a drumstick do to a drum?", "Think of making a loud beat."],
    ["top", "hop", "hot", "cop", "How can a rabbit move with a little jump?", "Think of landing on one foot."],
    ["pit", "kit", "lot", "fit", "What is a set of supplies for a job called?", "A first aid one holds bandages."],
    ["pop", "mop", "map", "cop", "What tool cleans a wet kitchen floor?", "It has a handle and a soft head."],
    ["mad", "mud", "bud", "mid", "What do rain and dirt make together?", "Boots get messy in it."],
    ["pop", "pup", "cup", "pep", "What is a short name for a baby dog?", "It might grow up to bark."],
    ["run", "rug", "tug", "rub", "What soft floor covering might go under a table?", "It looks like a small carpet."],
    ["tag", "tap", "nap", "tax", "What is a light touch with one finger?", "Try gently touching the screen once."],
    ["cub", "tub", "tug", "rub", "Where can you sit in warm water for a bath?", "Fill it with bubbles."],
    ["man", "mad", "mud", "mat", "How might you feel when someone breaks your toy on purpose?", "Think about an angry face."],
    ["net", "vet", "fit", "let", "Who helps a sick pet feel better?", "This doctor treats animals."],
    ["net", "wet", "wit", "set", "How does a towel feel after it soaks up water?", "It needs to dry."],
    ["tip", "tin", "fin", "tie", "What metal is used to coat some food cans?", "Think of a shiny metal container."],
    ["bed", "bid", "big", "bad", "What do you call a price you offer at an auction?", "The highest offer might win."],
    ["kit", "bit", "big", "hit", "I used my teeth on an apple yesterday. What did I do?", "Think of the past tense of bite."],
    ["cap", "cop", "top", "cup", "What is a short name for a police officer?", "This person might wear a badge."],
    ["tap", "tan", "can", "tax", "What color is light brown like sand?", "Think of a pale brown coat."],
    ["tin", "tip", "lip", "tic", "What is the pointed end of a pencil called?", "It touches the paper first."],
    ["red", "rid", "rim", "rod", "Which word fits? We got ___ of the trash. What goes in the blank?", "We took it away."],
    ["cob", "rob", "rib", "mob", "What word means to steal from someone?", "A thief might do this."],
    ["peg", "beg", "bug", "leg", "What do you do when you ask over and over, saying please?", "A puppy might do this for a treat."],
    ["leg", "lag", "lab", "log", "Slow runners may ___ behind. What goes in the blank?", "They fall back from the group."],
    ["hot", "not", "nod", "pot", "Which word makes this sentence true? Ice is ___ hot. What goes in the blank?", "Choose the word that means no."],
    ["not", "got", "job", "pot", "Which word fits? Yesterday I ___ a gift. What goes in the blank?", "Someone gave it to me."],
    ["win", "wit", "kit", "wig", "What helps you think of clever jokes quickly?", "Think of a quick, clever mind."],
    ["hum", "yum", "yam", "gum", "What might you say after a delicious bite?", "Imagine tasting your favorite snack."],
    ["lip", "lid", "bid", "lit", "What covers the top of a jar?", "Twist it to open the jar."],
    ["lap", "lip", "rip", "lop", "Which part of your mouth can touch the rim of a cup?", "You have an upper and lower one."],
    ["lab", "lap", "tap", "lad", "Where can a kitten sit on your legs when you sit down?", "Look just above your knees."],
    ["bad", "lad", "lab", "sad", "What is another word for a young boy?", "Think of a boy in an old story."],
    ["pan", "pad", "sad", "pal", "What is a stack of paper joined at one edge?", "You can write a note on it."],
    ["pad", "pal", "nap", "pat", "What is another word for a friend?", "Someone you enjoy playing with."],
    ["pot", "pat", "hat", "pet", "What is a gentle touch with a flat hand?", "You might give one on the back."],
    ["set", "pet", "pen", "vet", "What do you call an animal you care for at home?", "A kitten or a puppy can be one."],
    ["pet", "pit", "pin", "pat", "Which word means a large hole in the ground?", "Think of a deep hole in the sand."],
    ["but", "bud", "bed", "bug", "What grows on a stem before a flower opens?", "The petals are still folded up."],
    ["sun", "bun", "bus", "fun", "What soft round bread holds a burger?", "Slice the bread across the middle."],
    ["bug", "hug", "hut", "rug", "How can you wrap your arms around a friend with permission?", "Think of a warm squeeze."],
    ["rug", "jug", "jog", "bug", "What large container with a narrow neck holds juice?", "Tilt it to fill a cup."],
    ["mud", "mug", "dug", "mum", "What do you drink cocoa from that has a handle?", "Look for a sturdy cup."],
    ["not", "nut", "hut", "net", "What crunchy snack grows inside a hard shell on a tree?", "An almond is one example."],
    ["hum", "hut", "but", "hug", "What is a small simple house called?", "It might have a roof of straw."],
    ["pen", "hen", "hem", "den", "Which bird is the mother of a chick?", "She keeps the eggs warm."],
    ["vet", "jet", "ten", "bet", "Which fast airplane has powerful engines?", "It flies high above the clouds."],
    ["jug", "jog", "log", "jig", "How can you run at an easy pace?", "Go faster than a walk but slower than a sprint."],
    ["rob", "job", "jog", "mob", "What is a task you are asked to do?", "Setting the table might be yours."],
    ["pod", "nod", "not", "rod", "How can you say yes by moving your head?", "Move your head up and down."],
    ["rid", "rod", "nod", "red", "What long pole can you use for fishing?", "A line hangs from the end."],
    ["rat", "rot", "pot", "rut", "What happens when old fruit starts to decay?", "It turns soft and smells bad."],
    ["dog", "dot", "got", "don", "What is a tiny round mark?", "Look above a lowercase i."],
    ["let", "lot", "cot", "lit", "Which word fits? We parked in the parking ___. What goes in the blank?", "It is a place for cars."],
    ["top", "pop", "pod", "mop", "What sound can a bursting balloon make?", "Think of one short sharp noise."],
    ["pop", "pod", "rod", "pot", "What green shell holds a row of peas?", "Split it open to find the peas."],
    ["mop", "hop", "hot", "cop", "What do you do when you jump on one foot?", "Keep your other foot off the ground."],
    ["dip", "zip", "kit", "rip", "How do you close a jacket by pulling a slider?", "Pull the slider up."],
    ["rib", "rip", "lip", "rim", "What happens when you tear paper apart?", "You can do it without scissors."],
    ["dig", "dip", "rip", "dim", "What can you do with a chip and salsa?", "Put one end into the sauce."],
    ["ram", "rim", "dim", "rum", "What is the round edge of a basketball hoop called?", "The net hangs from this ring."],
    ["rim", "rib", "rob", "rip", "Which curved bone helps protect your lungs?", "Feel the bones in your chest."],
    ["bid", "bib", "rib", "bin", "What does a baby wear to catch spilled food?", "It goes under the chin."],
    ["bun", "bin", "bib", "ban", "Where might you put paper to recycle it?", "Look for a container marked for recycling."],
    ["fin", "win", "wit", "pin", "What do you do if you finish first in a race?", "You might get a trophy."],
    ["fig", "wig", "wag", "pig", "What pretend hair can you put on for a costume?", "It covers your own hair."],
    ["fit", "fig", "pig", "fix", "What small sweet fruit has lots of tiny seeds inside?", "It can be purple outside and pink inside."],
    ["fix", "mix", "dig", "six", "What do you do when you stir flour and water together?", "Combine them with a spoon."],
    ["tax", "wax", "wag", "sax", "What melts around the flame of a candle?", "It hardens again as it cools."],
    ["tap", "tax", "wax", "tan", "What extra amount might a store collect for the government?", "Look at the last lines on the receipt."],
    ["bag", "wag", "wig", "rag", "What can a happy dog do with its tail?", "Move it from side to side."],
    ["tug", "tag", "lag", "tog", "In which game does one player chase and touch the others?", "A touch makes someone else it."],
    ["ran", "rag", "bag", "rat", "What piece of old cloth can wipe up a spill?", "Think of a cleaning cloth."],
    ["jam", "ram", "rat", "dam", "What is a grown male sheep called?", "It can have big curled horns."],
    ["ram", "dam", "dim", "ham", "What does a beaver build to hold back water?", "Branches block the stream."],
    ["hem", "ham", "jam", "hum", "Which pink sandwich filling comes from a pig?", "It is a kind of meat."],
    ["gap", "nap", "hop", "cap", "What is a short sleep during the day?", "Rest your eyes after lunch."],
    ["gas", "gap", "nap", "gag", "What is an empty space between two things?", "Look between two missing fence boards."],
    ["gap", "gas", "wag", "gag", "What fuel do many cars get at a pump?", "It is short for gasoline."],
    ["cat", "cab", "cob", "can", "Which car do you hire for a ride?", "Another name for a taxi."],
    ["dab", "lab", "lad", "cab", "Where might a scientist do experiments?", "Look for beakers and test tubes."],
    ["dam", "dab", "lab", "dad", "What is a tiny amount of paint on a brush?", "Just a little spot of color."],
    ["yam", "jam", "cap", "dam", "Which word fits? Cars stopped in a traffic ___. What goes in the blank?", "The road is crowded and nobody can move."],
    ["wed", "web", "hen", "wet", "Which word can mean pages you visit on the internet?", "Think of the World Wide one."],
    ["bet", "bat", "bag", "but", "Which animal has wings and sleeps hanging upside down?", "This flying mammal is active at night."],
    ["fun", "fan", "man", "fin", "Who cheers for a favorite team in the stands?", "This person supports the players."],
    ["nap", "cap", "can", "map", "What do you twist off a water bottle?", "It keeps the water inside."],
    ["fog", "log", "lot", "jog", "What do you call a written record of a trip?", "Write down what happens each day."],
    ["pin", "pen", "pet", "pan", "What fenced place can keep pigs together?", "Look for a small enclosure."]
  ];
  const clueHints={};
  for(const [base,target,contrast,alternative,question,hint] of extra){
    const id='swap_'+base+'_'+target;
    questions[id]=question;
    clueHints[id]=hint;
    if(decks.at(-1).length===6)decks.push([]);
    decks.at(-1).push([base,null,target,contrast,alternative]);
  }
  A.wordTile = function () {
    const tile=A.el('<button class="tile" id="wordTile" data-nav><div class="scene"><strong aria-hidden="true"><b>s</b>at</strong></div><span class="play">Play</span><span class="tn">Word Picnic</span><span class="tsub">Change one letter</span></button>');
    tile._say=[{text:'Word Picnic'}];
    tile.addEventListener('click',()=>open());
    return tile;
  };

  A.storyWords=(trail,start)=>open(trail,start);
  function open(trail,start=0) {
    if (document.getElementById('wordPicnic')) return;
    // Count first attempts only. A saved sequence survives a capped history.
    const past=(A.PracticeEvidence?.trailHistory(A.Store.active()) || [])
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
    let index=start, solved=0, generation=0, source, delay;
    let followUp=false;
    const clips=new Map();
    (trail ? trail.mount || document.getElementById('s2map') : document.getElementById('games')).appendChild(d);
    d.querySelector('button').onclick=()=>d.close();
    function escape(e) {
      if (e.key==='Escape') {e.preventDefault();e.stopImmediatePropagation();d.close();}
    }
    d.onkeydown=A.cycleDialogButtons;
    window.addEventListener('keydown',escape,true);
    d.onclose=()=>{stop();window.removeEventListener('keydown',escape,true);signal('close'); d.remove();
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
      for(const el of d.querySelectorAll('.swapHelp .active'))el.classList.remove('active');
    }
    function button(parent,text,click) {
      const el=document.createElement('button');
      el.textContent=text; el.onclick=click; parent.appendChild(el);
      return el;
    }
    function reset(text) {
      note.setAttribute("role","status");
      stop();
      parts.replaceChildren(); controls.replaceChildren();
      parts.className='';
      d.classList.remove('swapping');
      d.querySelector('.swapHelp')?.remove();
      message.className='';
      message.textContent=text;
      note.textContent='';
    }
    function play(word,sequence) {
      stop();
      const token=generation, settings=A.Store.settings;
      if (!settings.voice || settings.muteAll || !settings.ttsClips || !A.vol.voice()) return;
      const sounds=d.querySelector('.swapHelp');
      const ctx=A.Audio.context();
      const files=window.ARCADE_TTS_MANIFEST?.files || {};
      const file=['pw_','c_','spell_'].map(prefix=>prefix+word).find(id=>files[id]);
      function fallback() {
        if (token!==generation) return;
        A.Voice.say([file],{bubble:false});
      }
      if (!file) return;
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
          gain.gain.linearRampToValueAtTime(A.vol.voice(),now+.006);
          gain.gain.setValueAtTime(A.vol.voice(),now+(end-start)/rate-.006);
          gain.gain.linearRampToValueAtTime(0,now+(end-start)/rate);
          source=ctx.createBufferSource();
          source.buffer=buffer; source.playbackRate.value=rate;
          source.connect(gain); gain.connect(ctx.destination);
          if (sounds) Array.from(sounds.children).forEach((b,i)=>b.classList.toggle('active',i<2 && (item===2 || item===i)));
          source.onended=()=>{
            if(token!==generation) return;
            source=null;
            if(sounds)for (const b of sounds.children)b.classList.remove('active');
            if (sequence.length) delay=setTimeout(next,350);
          };
          source.start(now,start,end-start);
        }
        next();
      }).catch(fallback);
    }
    function model(word,position,result) {
      const line=A.el('<span class="swapModel" aria-hidden="true"></span>');
      for(const text of [word,result]){
        if(line.childElementCount)line.append(' → ');
        const group=document.createElement('span');
        [...text].forEach((letter,j)=>{
          const tile=document.createElement('b');
          if(j===position)tile.className=letter==='_'?'blank':'changed';
          tile.textContent=letter;
          group.append(tile);
        });
        line.append(group);
      }
      return line;
    }
    function contrast(round){
      const [base,,target,...others]=round;
      const blank=[0,1,2].find(i=>base[i]!==target[i]);
      return others.map(other=>A.PracticeEvidence.contrastIndex(target,other,blank)).find(i=>i>=0);
    }
    function challenge(guided=false) {
      let retry=false, supported=false, clock=null, replay=false;
      const [word,,target,...others]=rounds[index];
      const i=[0,1,2].find(n=>word[n]!==target[n]);
      const place=['first','middle','last'][i];
      const id='swap_'+word+'_'+target;
      const clue=questions[id];
      const settings=A.Store.settings;
      const voiced=settings.voice && !settings.muteAll && A.vol.voice()>0 && settings.ttsClips && A.Voice.ttsFor(id);
      reset('');
      d.classList.add('swapping');
      const pattern=word.slice(0,i)+'_'+word.slice(i+1);
      const question=document.createElement('strong');
      question.textContent=clue;
      const tiles=model(word,i,pattern);
      tiles.removeAttribute('aria-hidden');
      tiles.setAttribute('role','img');
      tiles.setAttribute('aria-label',word+' to '+[...pattern].map(c=>c==='_'?'blank':c).join(', '));
      message.append(tiles,question);
      parts.setAttribute('aria-label','Choose the new word');
      note.textContent='Tap the word that fits.  ·  '+(trail?solved+1:index+1)+' of '+(trail?trail.count:rounds.length);
      const keep=['Keep the ending “'+word.slice(1)+'”.',
        'Keep “'+word[0]+'” and “'+word[2]+'” at the ends.',
        'Keep the start “'+word.slice(0,2)+'”.'][i];
      function help(){
        if(!supported){supported=true;signal('help-used');}
        note.textContent=keep+' Look for a word that fits the clue.';
        if(!voiced || d.querySelector('.swapHelp'))return;
        const sounds=A.el('<div class="swapHelp" role="group" aria-label="Sound out '+word+'"></div>');
        controls.before(sounds);
        // Only split clips with a measured onset. Other words use the full recording.
        if(rounds[index][1]==null){
          button(sounds,'Hear '+word,()=>play(word,[2]));
          return;
        }
        button(sounds,word[0],()=>play(word,[0]));
        button(sounds,word.slice(1),()=>play(word,[1]));
        button(sounds,'Blend',()=>play(word,[0,1,2]));
      }
      function readClue(event){
        stop();
        if(event){replay=true;clock=null;}
        const E=A.PracticeEvidence,epoch=E.interruptCount;
        const playback=voiced && A.Voice.say([{id,text:clue}],{kind:'tap',bubble:false});
        if(trail?.pace)Promise.resolve(playback).then(()=>{
          if(!replay&&!retry&&!supported&&question.isConnected&&epoch===E.interruptCount)clock=E.clock();
        });
      }
      for (const answer of A.shuffle([target,...others])) {
        button(parts,answer,()=>{
          A.PracticeEvidence?.record(A.Store.active(),'word','word:'+place,target,answer===target,{choice:answer,contrast:contrast(rounds[index]),retry,clock,sequence:cursor,help:retry||supported,level:voiced?'spoken clue':'visual'});
          if(!retry) cursor=(cursor+1)%bank.length;
          A.Store.save();
          const firstTry=!retry;
          retry=true;

          if(trail)trail.answer(answer===target);
          signal(answer===target?'correct':'miss');
          if(answer!==target) {
            stop();
            for(const mark of d.querySelectorAll('u'))mark.replaceWith(mark.textContent);
            const mismatch=[...answer].findIndex((letter,j)=>j!==i && letter!==word[j]);
            if(mismatch>=0){
              // Compare only the conflicting letter with the pattern. The
              // missing letter stays blank even when the audio is off.
              const chosen=[...parts.children].find(b=>b.textContent===answer);
              chosen.setAttribute('aria-label',answer);
              const mark=document.createElement('u');
              mark.textContent=answer[mismatch];
              chosen.replaceChildren(answer.slice(0,mismatch),mark,answer.slice(mismatch+1));
              const tile=tiles.lastElementChild.children[mismatch];
              const expected=document.createElement('u');
              expected.textContent=tile.textContent;
              tile.replaceChildren(expected);
              const focus=A.PracticeEvidence.soundFocus(A.Store.active(),'Read');
              const tip=focus && focus.index===mismatch && focus.letter===word[mismatch] ?
                ['Keep the first letter.','Keep the middle vowel.','Keep the last letter.'][mismatch] : keep;
              note.textContent=tip+' “'+answer+'” has “'+answer[mismatch]+'” where we need “'+word[mismatch]+'”.';
              if(voiced)A.Voice.say([{id:'teach_letters',text:'Look at the underlined letters. These letters need to match.'}],{kind:'tap',bubble:false});
            }else{
              note.textContent=answer+' fits the letters. '+(clueHints[id]||hints[target]);
              if(voiced)A.Voice.say([{id:'teach_meaning',text:'The letters fit. Which word also fits the clue?'}],{kind:'tap',bubble:false});
            }
            return;
          }
          reset(word+' becomes '+target+'. You changed '+word[i]+' to '+target[i]+'.');
          message.append(model(word,i,target));
          parts.removeAttribute('aria-label');
          if(trail){
            solved++;
            note.textContent=solved===trail.count?'Trail clues found!':'Clue '+solved+' of '+trail.count;
            const clip=['pw_','c_','spell_'].map(prefix=>prefix+target).find(id=>A.Voice.ttsFor(id));
            const voice=voiced && clip && A.Voice.say([{id:clip,text:target}],{kind:'tap',bubble:false});
            A.afterStoryAnswer(d,voice,()=>{
              if(solved===trail.count)d.close();
              else {
                const p=A.Store.active();
                const fresh=trail.pace && A.StoryPace.finish(p,'word',trail.pace,solved) && A.TrailPractice.plan(p);
                if(fresh?.read){trail.plan=fresh;return passage();}
                // One fresh transfer check, then resume mixed practice.
                // Swap unused clues so no extra turns or repeats are added.
                const check=!followUp && (!firstTry || supported);
                followUp=false;
                if(check){
                  const next=order.findIndex((n,k)=>{
                    if(k<solved)return false;
                    const [base,,goal]=rounds[n];
                    return goal!==target && base!==word && base[i]!==goal[i] &&
                      !seen.has(E.wordFingerprint(goal)) &&
                      !order.slice(0,solved).some(prev=>rounds[prev][2]===goal);
                  });
                  if(next>=0){
                    [order[solved],order[next]]=[order[next],order[solved]];
                    followUp=true;
                  }
                }
                index=order[solved];
                const recent=A.PracticeEvidence.trailHistory(p).filter(x=>x.game==='word').slice(-2);
                challenge(recent.length===2 && recent.every(x=>!x.ok));
              }
            },controls);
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
          button(parts,target,()=>play(target,[2])).dataset.readHelp='';
          button(controls,'Next word',()=>{
            index=(index+1)%rounds.length;
            if(!index) rounds=freeSet();
            challenge();
          }).focus();
          play(target,[2]);
        });
      }
      if(trail)note.textContent='Find the lost clues · '+(solved+1)+' of '+trail.count;
      if(voiced) button(controls,'Hear clue',readClue).dataset.readHelp='';
      parts.firstChild.focus();
      button(controls,'Help me',help);
      if(guided)help();
      readClue();
    }
    function passage(){
      // Re-read saved evidence at the boundary. Use the next unseen story
      // in that level's rotation even if the preceding task was a sound clue.
      const p=A.Store.active(),bank=A.Grade1Words;
      if(trail.pace && A.StoryPace.finish(p,'word',trail.pace,solved)){
        const fresh=A.TrailPractice.plan(p);
        if(fresh.read)trail.plan=fresh;
      }
      const level=trail.plan.level, key='word:story'+level;
      const id=bank.nextStory(p,level);
      const row=bank.RC[level][id], [story,question,answer]=row;
      let help=false,retry=false,narrated=false,scaffold=false;
      reset(story);
      parts.className='passage';
      const q=document.createElement('strong');
      q.textContent=question;
      parts.appendChild(q);
      const sentences=story.match(/[^.]+\.?/g).map(line=>line.trim());
      const at=bank.clueSentence[level][id]-1;
      const skill=bank.readingSkill(level,id);
      const cue={
        place:'Where did it happen? Look for a place.',
        character:'Who did it? Look for a name or a character.',
        quantity:'What are you counting? Find how many.',
        action:'Look for words that tell what someone did.',
        time:'Look for words that tell when it happened.',
        order:'Which event came first? What came next?',
        object:'Look for the thing the question asks about.',
        attribute:'Find a word that describes it.',
        outcome:'What changed at the end?',
        statedCause:'Find the reason. Look for “because” or “so”.',
        compare:'Check both details before you choose.',
        prediction:'What might happen next? Look for a hint in the last action.',
        feeling:'What did the character do or say that shows a feeling?',
        trait:'Which action shows what this character is like?',
        lesson:'What did the character learn from what happened?',
        inferPlace:'Look for objects or sounds that tell you where they are.',
        inferCharacter:'Which detail points to one character?',
        inferObject:'What could someone use to do that?',
        cause:'Look for the reason something changed.',
        solution:'What did someone do to fix the problem?',
        inferComparison:'Compare both details. What is different?',
        evidence:'Which detail supports your idea?'
      }[skill];
      function hint(){
        help=true;
        scaffold=true;
        message.classList.remove('findClue');
        if(seek)seek.hidden=true;
        if(sentences[at] && !message.querySelector('mark')){
          const mark=document.createElement('mark');
          mark.textContent=sentences[at];
          message.replaceChildren();
          sentences.forEach((line,i)=>{
            if(i)message.append(' ');
            message.append(i===at?mark:line);
          });
        }
        const cues={who:'Look for a name.',where:'Look for a place.',when:'Look for a time or the order of events.',
          why:'What happened just before? Look for a reason.',how:'Find the part that explains what happened.'};
        note.textContent=row[5]||cue||(row[4]==='inf' && 'Use the highlighted clue. What does it tell you?')||cues[question.split(' ')[0].toLowerCase()]||'Read the story again. Find a detail that fits the question.';
      }
      for(const value of A.shuffle([answer,...A.shuffle(bank.rcWrong(row)).slice(0,2)])){
        button(parts,value,()=>{
          const ok=value===answer;
          A.PracticeEvidence.record(A.Store.active(),'word',key,id,ok,{help,retry,clock,sequence:id,level,listened:narrated&&!scaffold});
          A.Store.save();
          signal(ok?'correct':'miss');
          trail.answer(ok);
          if(!ok){retry=true;hint();return;}
          stop();
          parts.querySelectorAll('button').forEach(b=>b.disabled=true);
          controls.replaceChildren();
          if(message.classList.contains('findClue'))hint();
          note.textContent='You got it! '+answer;
          solved++;
          A.afterStoryAnswer(d,null,()=>solved===trail.count?d.close():passage(),controls);
        });
      }
      function readStory(){
        narrated=true;
        help=true;
        signal('help-used');
        A.Voice.say(['rc_'+level+'_'+id],{kind:'tap',bubble:false});
      }
      if(A.Store.settings.voice&&A.Store.settings.ttsClips){
        button(controls,'Read aloud',readStory);
        if(A.ReadAloud.on(A.Store.active()))readStory();
      }
      let seek;
      if(cue && sentences[at] && sentences.length>1){
        seek=button(controls,'Find a clue',()=>{
          help=scaffold=true;
          signal('help-used');
          seek.hidden=true;
          note.textContent='Tap a sentence. '+cue;
          message.classList.add('findClue');
          message.replaceChildren();
          sentences.forEach((text,i)=>{
            if(i)message.append(' ');
            button(message,text,()=>{
              if(i===at){
                hint();
                parts.querySelector('button').focus({preventScroll:true});
              }else note.textContent='Look for another clue. '+cue;
            });
          });
          message.querySelector('button').focus({preventScroll:true});
        });
      }
      button(controls,'Help me',()=>{signal('help-used');hint();});
      note.textContent='Story '+(solved+1)+' of '+trail.count;
      if(!solved && trail.pace?.support)hint();
      const clock=trail.pace && !help ? A.PracticeEvidence.clock() : null;
      parts.querySelector('button').focus();
    }
    if(!trail)return challenge();
    if(trail.plan.read)return passage();
    // Continue from the next clue, preferring fresh examples of missed sounds.
    const history=trail.plan.sounds;
    const weak=history.slice(-4).filter(x=>!x.ok||x.help).map(x=>x.skill);
    // Look beyond the current deck for an under-practiced sound.
    // Keep the first visit predictable and Free Play in full rotations.
    const E=A.PracticeEvidence, focus=E.soundFocus(A.Store.active(),'Read');
    if(history.length || focus)rounds=bank;
    const order=rounds.map((_,i)=>(i+cursor)%rounds.length);
    const recent=history.slice(-6);
    const practiced=new Set(recent.filter(x=>x.ok&&!x.help).map(x=>x.skill));
    const priority=i=>{
      const [word,,target]=rounds[i];
      const skill='word:'+['first','middle','last'].find((_,j)=>word[j]!==target[j]);
      if(!recent.length)return 0;
      return Number(weak.includes(skill))+Number(!practiced.has(skill));
    };
    const plan=E.planner(A.Store.active(),'word','reading');
    const score=i=>plan ? plan.rank(E.word(rounds[i][2])) : 0;
    const seen=new Set(recent.map(x=>x.item));
    const repeated=i=>Number(seen.has(E.wordFingerprint(rounds[i][2])));
    order.sort((a,b)=>repeated(a)-repeated(b)||priority(b)-priority(a)||score(b)-score(a));
    // One new clue must actually contrast the missed letter. Keep due
    // reviews ahead of it and leave the Free Play rotation untouched.
    if(focus && score(order[0])<=0){
      const at=order.findIndex(i=>!repeated(i) && score(i)>=0 &&
        focus.matches(rounds[i][2]) && contrast(rounds[i])===focus.index);
      if(at>0)order.unshift(order.splice(at,1)[0]);
    }
    // Follow one focused example with a mix of sound positions.
    if(history.length){
      const used=new Set();
      const position=i=>[0,1,2].find(j=>rounds[i][0][j]!==rounds[i][2][j]);
      const mixed=order.filter(i=>{
        if(used.has(position(i)))return false;
        used.add(position(i));
        return true;
      });
      order.splice(0,order.length,...mixed,...order.filter(i=>!mixed.includes(i)));
    }
    index=order[0];
    challenge(weak.length>=2 || trail.pace?.support);

  }
})(window.Arcade);
