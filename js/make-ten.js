// Untimed practice. Demonstrations and retries never enter the skill record.
(function (A) {
  'use strict';
  A.makeTenTile = function () {
    var tile = A.el('<button class="tile" id="tenTile" data-nav><div class="scene"><strong>7 + 5</strong></div><span class="play">Play</span><span class="tn">Make Ten</span><span class="tsub">Move the dots</span></button>');
    tile._say = [{text:'Make ten'}];
    tile.addEventListener('click', openLesson);
    return tile;
  };

  function openLesson() {
    if (document.getElementById('makeTen')) return;
    var dialog = A.el('<dialog id="makeTen" aria-labelledby="tenTitle"><header><h2 id="tenTitle">Make Ten</h2><button>Close</button></header><div class="sum"></div><div class="model"></div><p aria-live="polite"></p><footer></footer></dialog>');
    var model = dialog.querySelector('.model'), actions = dialog.querySelector('footer');
    var pairs = [[7,5],[8,6],[6,7],[9,5],[8,8]], round = 0, a, b, moved, timer;
    document.getElementById('games').appendChild(dialog);
    dialog.querySelector('button').onclick = function () { dialog.close(); };
    dialog.onclose = function () { clearInterval(timer); A.Voice.stop(); dialog.remove(); };
    dialog.addEventListener('keydown', function (e) { e.stopPropagation(); });
    dialog.showModal();
    start();

    function prompt(text) {
      dialog.querySelector('p').textContent = text;
      A.Voice.say([{text:text}]);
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
      button('Show me', function () {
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
      var total = a+b;
      A.shuffle([total-1,total,total+1]).forEach(function (n) {
        button(n,function () {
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
      button('Help me',guide);
    }
  }
})(window.Arcade);
