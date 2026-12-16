// A short, optional suggestion for the new-player form. No saved answers.
(function (A) {
  'use strict';
  const bands = ['pk','k','1','2'];
  const labels = {
    math:['Counting','Comparing numbers','Adding within 10','Adding within 20'],
    reading:['Letters','Beginning sounds','Short vowel words','Long vowels']
  };
  // Prompt, visual, correct choice, two alternatives. Speak only the prompt.
  const questions = {
    math:[
      [['How many dots?',4,'4','3','5'],['How many dots?',7,'7','8','6'],['How many dots?',5,'5','4','6']],
      [['Pick the biggest number.','','8','6','2'],['Pick the smallest number.','','3','9','5'],['Pick the biggest number.','','10','7','9']],
      [['What is four plus three?','4 + 3','7','6','8'],['What is six plus two?','6 + 2','8','9','7'],['What is five plus five?','5 + 5','10','9','11']]
    ],
    reading:[
      [['Find the little letter that matches.','M','m','n','w'],['Find the little letter that matches.','B','b','p','d'],['Find the little letter that matches.','T','t','f','l']],
      [['What is the first letter in sun?','☀️','s','t','n'],['What is the first letter in fish?','🐟','f','b','s'],['What is the first letter in moon?','🌙','m','o','n']],
      [['Find the word cat.','🐈','cat','cap','cot'],['Find the word pig.','🐖','pig','pin','peg'],['Find the word dog.','🐕','dog','dig','dot']]
    ]
  };

  A.startingSkills = function (levels, apply) {
    const subjects = Object.keys(questions).filter(s=>!levels[s] || levels[s]==='auto');
    const results = {};
    const d=A.el('<dialog id="startQuiz" aria-labelledby="startHeading"><h2 id="startHeading"></h2><section aria-live="polite"></section><footer><button>Cancel</button></footer></dialog>');
    const panel=d.querySelector('section');
    document.getElementById('newkid').appendChild(d);
    d.querySelector('button').onclick=()=>d.close();
    d.onclose=()=>{ A.Voice.stop(); d.remove(); };
    d.onkeydown=e=>e.stopPropagation();
    d.showModal();
    function screen(title) {
      A.Voice.stop();
      d.querySelector('h2').textContent=title;
      panel.replaceChildren();
    }
    function line(text,cls='') {
      const el=document.createElement('p');
      el.className=cls; el.textContent=text; panel.appendChild(el);
      return el;
    }
    function action(text,fn,parent=panel) {
      const b=document.createElement('button');
      b.textContent=text; b.onclick=fn; parent.appendChild(b);
      return b;
    }
    function review() {
      screen('Suggested starting skills');
      const changes={};
      for (const [subject,band] of Object.entries(results)) {
        line((subject==='math'?'Math · ':'Reading · ')+labels[subject][band]);
        changes[subject]=bands[band];
      }
      if (!Object.keys(changes).length) {
        line('No changes. Choose Auto for a subject to try it.');
        return;
      }
      line('A starting suggestion only. Adjust the levels before making your player.');
      action('Use suggestions',()=>{apply(changes); d.close();}).focus();
    }
    function next() {
      const subject=subjects.shift();
      if (!subject) return review();
      let band=0, index=0, correct=0;
      function ask() {
        screen((subject==='math'?'Math':'Reading')+' · '+(band*3+index+1)+' of up to 9');
        const [prompt,visual,answer,...others]=questions[subject][band][index];
        line(prompt);
        if (typeof visual==='number') {
          const dots=line('','dots');
          dots.innerHTML='<i></i>'.repeat(visual);
          dots.setAttribute('role','img');
          dots.setAttribute('aria-label',visual+' dots');
        } else if (visual) line(visual,'sample');
        const say=()=>A.Voice.say([{text:prompt}]);
        const row=line('','answers');
        for (const value of A.shuffle([answer,...others])) {
          action(value,()=>{
            if(value===answer) correct++;
            index++;
            // A split pair gets a third item. Two misses end this subject.
            if(correct===2) { band++; index=correct=0; }
            if(index-correct===2 || band===questions[subject].length) {
              results[subject]=band;
              next();
            } else ask();
          },row);
        }
        action('Hear again',say);
        action('Skip subject',next);
        row.firstChild.focus();
        say();
      }
      ask();
    }
    screen('Find my starting skills');
    line('Try up to nine questions per Auto subject. Read the prompts aloud if needed. Skip a subject to keep its settings.');
    line('No timer, points or mastery awards.');
    if(subjects.length) action('Start',next).focus();
    else review();
  };
})(window.Arcade);
