/* Picnic Pals - Spelling Basketball (hoops, 12/11): words, spelling levels, the round plan and the shot rules. No DOM here
   (games/hoops/hoops.js draws it; _test/hoops-1211-test.js checks it).
   - A round is 8 words. Every 2nd right word earns one free throw, taken right away (up to 4 shots).
   - A missed word has no penalty: "Let's try that one later". When space permits, it comes back with a hint in the round.
     The next independent checks are due tomorrow and three days after a successful return.
   - 7 or 8 of the 8 right at the first try: a bonus challenge word (one step harder). Spelling it earns the gold bonus shot.
   - Spelling stages: 1 short-vowel words (cat), 2 blends (frog), 3 sh / ch / th (and ck) words (fish), 4 silent-e words (kite),
     5 vowel teams (rain), 6 r-controlled vowels (car), 7 ou / ow / oo (cow), 8 longer words (window). Stages 9–13 cover endings, compounds, soft c/g, final -le and homophones.
     progress-1213: the stage follows the shared step rule (js/core/progress.js): up after 5 of the last 6 first tries, down one
     stage after 3 first-try misses in a row (or 4 of the last 6), and a short warm-up after a break of 3+ days.
   - Shot: two taps. A marker bounces on the distance bar, a tap locks it; then a marker bounces on the aim bar, a tap locks it.
     Both in green = a make. Both at least in the yellow band (one or both just outside green) = a near miss that rolls in about half
     the time. Otherwise a miss. 2 missed shots in a row: slower (about 15%) and a wider green. 3 makes in a row: a little faster
     (capped). Nothing earned is ever taken away.
   Saved per player in p.games.hoops. */
(function (A) {
  'use strict';
  var RNG = Math.random;
  function pick(a) { return a[Math.floor(RNG() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(RNG() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // No egg or egg foods. Each entry has a spelling target, optional picture and a clue for its meaning.
  var STAGES = [null,
    { id: 1, name: 'Short vowels', words: [
      ['cat', 'picture_words/rhymes/cat', 'A pet that purrs.'],
      ['dog', 'picture_words/words/dog', 'A pet that barks.'],
      ['sun', 'picture_words/words/sun', 'It lights up the day.'],
      ['pig', 'picture_words/words/pig', 'A farm animal that oinks.'],
      ['bus', 'picture_words/words/bus', 'It takes kids to school.'],
      ['map', 'picture_words/words/map', 'It shows where to go.'],
      ['fox', 'picture_words/words/fox', 'A wild animal with a bushy tail.'],
      ['bed', 'picture_words/words/bed', 'You sleep in it.'],
      ['hen', 'picture_words/words2/hen', 'A chicken that lays eggs.'],
      ['cup', 'picture_words/words2/cup', 'You drink from it.'],
      ['van', 'picture_words/words2/van', 'A big car with sliding doors.'],
      ['bat', 'picture_words/rhymes/bat', 'You swing it to hit a ball.'],
      ['hat', 'picture_words/rhymes/hat', 'You wear it on your head.'],
      ['fan', 'picture_words/words2/fan', 'It spins to cool you off.'],
      ['log', 'picture_words/words2/log', 'A piece of a tree trunk.'],
      ['pan', 'picture_words/words2/pan', 'You cook in it on a stove.'],
      ['net', 'picture_words/words2/net', 'It can catch fish.'],
      ['cap', 'picture_words/words2/cap', 'A hat with a brim in front.'],
      ['jam', 'picture_words/words2/jam', 'A fruity spread for toast.'],
      ['web', 'picture_words/words2/web', 'A spider spins it.'],
      ['bag', 'picture_words/words2/bag', 'You carry things in it.'],
      ['pen', 'objects/pen', 'It writes with ink.'],
      ['pin', 'objects/pin', 'It has a sharp point and a tiny head.'],
      ['box', 'objects/box', 'A carton with a lid.'],
      ['ant', 'animals/ant', 'A tiny bug that lives in a colony.'],
      ['leg', 'body/leg', 'It bends at the knee.'],
      ['pot', 'picture_words/words2/pot', 'A deep dish for cooking soup.'],
      ['mat', 'picture_words/rhymes/mat', 'A small rug by the door.'],
      ['rat', 'picture_words/rhymes/rat', 'A rodent bigger than a mouse.'],
      ['red', 'picture_words/rhymes/red', 'The color of a ripe cherry.'],
      ['six', null, 'One more than five.'],
      ['ten', null, 'One more than nine.']
    ] },
    { id: 2, name: 'Beginning and ending blends', words: [
      ['frog', 'picture_words/words2/frog', 'It hops and croaks.'],
      ['star', 'picture_words/rhymes/star', 'A light that twinkles in the night sky.'],
      ['sled', 'picture_words/rhymes/sled', 'You ride it down a snowy hill.'],
      ['drum', 'picture_words/words2/drum', 'You beat it with sticks.'],
      ['plum', 'picture_words/colors/plum', 'A purple fruit with a pit.'],
      ['clock', 'picture_words/rhymes/clock', 'It tells time.'],
      ['spoon', 'picture_words/rhymes/spoon', 'You use it to eat soup.'],
      ['tent', 'objects/tent', 'You sleep in it when camping.'],
      ['milk', 'picture_words/words/milk', 'A white drink from cows.'],
      ['crab', 'animals/crab', 'It walks sideways and has claws.'],
      ['grass', 'picture_words/words2/grass', 'It grows on a lawn.'],
      ['lamp', 'picture_words/words2/lamp', 'A light on a desk.'],
      ['stop', 'ui/stop', 'The red sign tells cars to ___.'],
      ['gift', 'ui/gift', 'A present you give a friend.'],
      ['wind', 'nature/wind', 'Moving air that lifts a kite.'],
      ['clap', null, 'Hit your palms together.'],
      ['grin', null, 'A big smile.'],
      ['drop', null, 'One tiny bit of rain.'],
      ['flag', null, 'It waves on a pole.'],
      ['plan', null, 'What you decide to do ahead of time.'],
      ['smell', null, 'Use your nose to ___ a rose.'],
      ['swim', null, 'Move through water like a fish.'],
      ['spin', null, 'Turn around and around.'],
      ['step', null, 'Put one foot forward.'],
      ['pond', null, 'A small body of water with frogs.'],
      ['nest', null, 'A bird builds it from twigs.'],
      ['fast', null, 'The opposite of slow.'],
      ['jump', null, 'Push off the ground with both feet.'],
      ['hand', null, 'It has fingers and a thumb.'],
      ['plug', null, 'It goes into a wall outlet.'],
      ['bend', null, 'Make your elbow less straight.'],
      ['dress', null, 'A skirt and top in one piece.']
    ] },
    { id: 3, name: 'Consonant teams', words: [
      ['fish', 'picture_words/words/fish', 'It swims with fins.'],
      ['ship', 'objects/ship', 'A very large boat.'],
      ['shell', 'picture_words/words/shell', 'A snail carries it on its back.'],
      ['chick', 'animals/chick', 'A baby chicken.'],
      ['chain', 'picture_words/rhymes/chain', 'A row of links joined together.'],
      ['tooth', 'picture_words/words/tooth', 'You wiggle a loose one in your mouth.'],
      ['duck', 'picture_words/words/duck', 'A bird that quacks.'],
      ['sock', 'picture_words/words/sock', 'You put it on before your shoe.'],
      ['sheep', 'animals/sheep', 'A farm animal with wool.'],
      ['shoe', 'objects/shoe', 'You tie its laces.'],
      ['shirt', 'objects/shirt', 'A top with sleeves.'],
      ['whale', 'animals/whale', 'A huge animal with a blowhole.'],
      ['rock', 'nature/rock', 'A hard chunk of stone.'],
      ['lock', 'objects/lock', 'You open it with a key.'],
      ['ring', 'objects/ring', 'You wear it on a finger.'],
      ['brick', 'nature/brick', 'A red block used to build a wall.'],
      ['wing', 'animals/wing', 'A bird flaps it to fly.'],
      ['trash', 'chrome/trash', 'Things you throw away.'],
      ['brush', null, 'You use it to smooth your hair.'],
      ['chip', null, 'A thin, crunchy potato snack.'],
      ['chin', null, 'The part just below your mouth.'],
      ['chat', null, 'Talk with a friend.'],
      ['thin', null, 'The opposite of thick.'],
      ['thick', null, 'The opposite of thin.'],
      ['bath', null, 'You take one in a tub.'],
      ['path', null, 'A trail you walk on.'],
      ['wish', null, 'Make one as you blow out candles.'],
      ['dish', null, 'A plate or bowl.'],
      ['cash', null, 'Money in bills and coins.'],
      ['shop', null, 'A store where you buy things.'],
      ['song', null, 'A tune with words to sing.'],
      ['bank', null, 'A place to save money.']
    ] },
    { id: 4, name: 'Silent e', words: [
      ['kite', 'picture_words/words/kite', 'It flies on a string.'],
      ['rose', 'picture_words/words/rose', 'A flower with a thorny stem.'],
      ['nose', 'picture_words/words/nose', 'You use it to smell.'],
      ['rake', 'picture_words/rhymes/rake', 'It gathers fallen leaves.'],
      ['bike', 'objects/bike', 'You pedal it on two wheels.'],
      ['bone', 'body/bone', 'A hard part of a skeleton.'],
      ['plane', 'picture_words/rhymes/plane', 'It flies with wings and engines.'],
      ['snake', 'picture_words/rhymes/snake', 'A reptile with no legs.'],
      ['home', 'ui/home', 'The place where you live.'],
      ['slide', 'objects/slide', 'You go down it at a playground.'],
      ['tire', 'picture_words/colors/tire', 'The rubber part of a wheel.'],
      ['lime', 'picture_words/words2/lime', 'A sour green fruit.'],
      ['plate', 'objects/plate', 'A flat dish for food.'],
      ['globe', 'nature/globe', 'A round map of Earth.'],
      ['ice', 'nature/ice', 'Frozen water.'],
      ['dice', 'objects/dice', 'Cubes with dots for games.'],
      ['fire', 'picture_words/words/fire', 'It burns and gives off heat.'],
      ['lake', null, 'A large body of water surrounded by land.'],
      ['wave', null, 'Move your hand to say hello.'],
      ['cape', null, 'A hero wears it on their back.'],
      ['gate', null, 'A door in a fence.'],
      ['grape', null, 'A small fruit that grows in bunches.'],
      ['rope', null, 'A thick cord you can jump over.'],
      ['cube', null, 'A solid shape with six square faces.'],
      ['tune', null, 'A melody you can hum.'],
      ['smile', null, 'Your mouth curves up when you do this.'],
      ['prize', null, 'Something you win in a contest.'],
      ['stone', null, 'A small rock.'],
      ['flame', null, 'The bright part of a burning candle.'],
      ['shade', null, 'A cool spot out of the sun.'],
      ['hive', null, 'A home for bees.'],
      ['note', null, 'A short written message.']
    ] },
    { id: 5, name: 'Vowel teams', words: [
      ['rain', 'picture_words/rhymes/rain', 'Water drops from clouds.'],
      ['train', 'objects/train', 'It runs on tracks.'],
      ['snail', 'animals/snail', 'It slides along with a spiral shell.'],
      ['paint', 'gaps/paint', 'You spread it with a brush to add color.'],
      ['tree', 'picture_words/rhymes/tree', 'It has a trunk and branches.'],
      ['bee', 'animals/bee', 'A buzzing insect that makes honey.'],
      ['leaf', 'nature/leaf', 'A flat green part of a plant.'],
      ['seal', 'animals/seal', 'A sea animal with whiskers and flippers.'],
      ['goat', 'animals/goat', 'A farm animal with horns and a beard.'],
      ['boat', 'objects/boat', 'You row it on water.'],
      ['coat', 'objects/coat', 'A warm layer over your shirt.'],
      ['soap', 'objects/soap', 'You wash your hands with it.'],
      ['peach', 'food/peach', 'A fuzzy fruit with a pit.'],
      ['three', 'picture_words/rhymes/three', 'One more than two.'],
      ['cheese', 'food/cheese', 'A dairy food that melts on pizza.'],
      ['sleep', 'objects/sleep', 'You do it at night with eyes closed.'],
      ['steam', 'scenery/steam', 'Hot vapor from boiling water.'],
      ['key', 'picture_words/rhymes/key', 'It fits in a lock.'],
      ['tie', 'picture_words/rhymes/tie', 'Fasten your laces in a bow.'],
      ['feet', 'body/feet', 'They go in your shoes.'],
      ['seed', null, 'A tiny start for a plant.'],
      ['beach', null, 'A sandy shore.'],
      ['team', null, 'Players who work together.'],
      ['green', null, 'The color of grass.'],
      ['road', null, 'Cars drive on it.'],
      ['loaf', null, 'Bread before you cut it into slices.'],
      ['mail', null, 'Letters delivered to your home.'],
      ['tail', null, 'A dog wags it.'],
      ['sail', null, 'It catches the wind on a boat.'],
      ['wait', null, 'Stay until it is your turn.'],
      ['dream', null, 'A story in your mind as you sleep.'],
      ['float', null, 'Stay on top of water.']
    ] },
    { id: 6, name: 'Vowels with r', words: [
      ['car', 'objects/car', 'A vehicle with four wheels.'],
      ['shark', 'animals/shark', 'A fish with rows of sharp teeth.'],
      ['bird', 'animals/bird', 'An animal with feathers.'],
      ['corn', 'food/corn', 'Yellow kernels on a cob.'],
      ['horse', 'animals/horse', 'A riding animal that neighs.'],
      ['fork', 'picture_words/words2/fork', 'You eat with its pointed tips.'],
      ['jar', 'picture_words/rhymes/jar', 'A glass container with a lid.'],
      ['chair', 'picture_words/rhymes/chair', 'A seat with a back.'],
      ['hair', 'picture_words/rhymes/hair', 'It grows on your head.'],
      ['bear', 'animals/bear', 'A large animal that may sleep all winter.'],
      ['storm', 'nature/storm', 'Wild weather with wind and rain.'],
      ['shorts', 'objects/shorts', 'Pants that end near your knees.'],
      ['worm', 'animals/worm', 'A long, soft animal in the soil.'],
      ['park', null, 'A public place to play outside.'],
      ['farm', null, 'A place to grow crops and raise animals.'],
      ['dark', null, 'The opposite of light or bright.'],
      ['arm', null, 'It reaches from shoulder to wrist.'],
      ['bark', null, 'The sound a dog makes.'],
      ['scarf', null, 'A warm wrap for your neck.'],
      ['yard', null, 'The ground around a house.'],
      ['barn', null, 'A farm building for hay.'],
      ['sport', null, 'A game like soccer or tennis.'],
      ['porch', null, 'A covered space by a front door.'],
      ['horn', null, 'A driver honks it.'],
      ['north', null, 'The direction opposite south.'],
      ['fort', null, 'A hideout made of blankets.'],
      ['turn', null, 'Go left or right at a corner.'],
      ['hurt', null, 'Feel pain after a fall.'],
      ['curl', null, 'A twist of hair.'],
      ['fern', null, 'A plant with feathery fronds.'],
      ['dirt', null, 'Loose soil on the ground.'],
      ['first', null, 'The place right before second.']
    ] },
    { id: 7, name: 'ou, ow, oo and oi', words: [
      ['cow', 'animals/cow', 'A farm animal that moos.'],
      ['cloud', 'scenery/cloud', 'A white puff in the sky.'],
      ['house', 'objects/house', 'A home with walls and a roof.'],
      ['mouse', 'animals/mouse', 'A tiny rodent that squeaks.'],
      ['book', 'objects/book', 'It has pages and a cover.'],
      ['moon', 'picture_words/rhymes/moon', 'It goes around Earth.'],
      ['coin', 'picture_words/words2/coin', 'A round piece of money.'],
      ['moose', 'picture_words/words2/moose', 'A huge deer with wide antlers.'],
      ['goose', 'picture_words/words2/goose', 'A bird that honks.'],
      ['door', 'picture_words/words/door', 'You knock on it to come in.'],
      ['owl', 'animals/owl', 'A bird that hoots at night.'],
      ['foot', 'picture_words/words/foot', 'It has five toes.'],
      ['boot', null, 'A tall shoe for rain.'],
      ['wood', 'nature/wood', 'The material we get from trees.'],
      ['good', null, 'The opposite of bad.'],
      ['look', null, 'Use your eyes to see.'],
      ['pool', null, 'A place to swim laps.'],
      ['cool', null, 'A little cold.'],
      ['food', null, 'What you eat when hungry.'],
      ['soon', null, 'In a little while.'],
      ['room', null, 'A space inside a house.'],
      ['roof', null, 'It covers the top of a house.'],
      ['loud', null, 'The opposite of quiet.'],
      ['shout', null, 'Speak in a very big voice.'],
      ['round', null, 'Shaped like a ball.'],
      ['found', null, 'I lost my key, then I ___ it!'],
      ['mouth', null, 'You open it to take a bite.'],
      ['south', null, 'The direction opposite north.'],
      ['town', null, 'A place smaller than a city.'],
      ['brown', null, 'The color of chocolate.'],
      ['crown', null, 'A king wears it on his head.'],
      ['down', null, 'The opposite of up.'],
      ['boil', null, 'Heat water until it bubbles.']
    ] },
    { id: 8, name: 'Longer words', words: [
      ['window', 'objects/window', 'You look outside through it.'],
      ['pumpkin', 'gaps/pumpkin', 'An orange squash you can carve.'],
      ['pencil', 'objects/pencil', 'You write with it and erase mistakes.'],
      ['magnet', 'objects/magnet', 'It pulls on iron.'],
      ['robot', 'objects/robot', 'A machine that can follow commands.'],
      ['rabbit', 'animals/rabbit', 'A furry hopper with long ears.'],
      ['basket', 'objects/basket', 'A woven container with a handle.'],
      ['butter', 'picture_words/words2/butter', 'A creamy spread for toast.'],
      ['table', 'picture_words/words2/table', 'A flat top with legs for meals.'],
      ['flower', 'picture_words/words2/flower', 'The colorful part of a plant with petals.'],
      ['tiger', 'animals/tiger', 'A big cat with stripes.'],
      ['turtle', 'animals/turtle', 'A reptile with a hard shell.'],
      ['spider', 'animals/spider', 'It has eight legs and spins webs.'],
      ['monkey', 'animals/monkey', 'An animal that swings from branches.'],
      ['penguin', 'animals/penguin', 'A bird that swims in a black and white coat.'],
      ['rocket', 'picture_words/words/rocket', 'It blasts off into space.'],
      ['carrot', 'food/carrot', 'A crunchy orange root.'],
      ['cactus', 'picture_words/words2/cactus', 'A desert plant with spines.'],
      ['candle', 'scenery/candle', 'A stick of wax with a wick.'],
      ['guitar', 'picture_words/rhymes/guitar', 'A string instrument you strum.'],
      ['hammer', 'picture_words/words/hammer', 'A tool for pounding nails.'],
      ['zebra', 'animals/zebra', 'A striped animal like a horse.'],
      ['panda', 'animals/panda', 'A black and white bear that eats bamboo.'],
      ['parrot', 'animals/parrot', 'A colorful bird that can copy words.'],
      ['lizard', 'animals/lizard', 'A scaly reptile that can shed its tail.'],
      ['feather', 'animals/feather', 'A light, soft part of a bird’s wing.'],
      ['hippo', 'picture_words/words/hippo', 'A huge river animal with a wide mouth.'],
      ['lantern', 'objects/lantern', 'A light you carry by a handle.'],
      ['sunset', 'nature/sunset', 'When the sun slips below the horizon.'],
      ['rainbow', 'picture_words/words/rainbow', 'An arc of colors after rain.'],
      ['snowman', 'nature/snowman', 'A figure made of snowballs.'],
      ['tomato', 'food/tomato', 'A juicy red fruit in pasta sauce.'],
      ['potato', 'food/potato', 'A vegetable used to make fries.'],
      ['chicken', 'animals/chicken', 'A farm bird that clucks.'],
      ['cheetah', 'animals/cheetah', 'The fastest land animal.'],
      ['dolphin', 'animals/dolphin', 'A sea mammal that clicks and whistles.'],
      ['picnic', null, 'A meal outdoors on a blanket.'],
      ['napkin', null, 'You wipe your mouth with it.'],
      ['pocket', null, 'A place in your pants to keep a coin.'],
      ['mitten', null, 'It keeps four fingers together and warm.'],
      ['ribbon', null, 'A narrow strip tied in a bow.'],
      ['button', null, 'A round fastener on a shirt.']
    ] }
  ];
  STAGES[1].words.push(
    ["bug", 'picture_words/words2/bug', "A tiny crawling insect."],
    ["bun", 'picture_words/words2/bun', "A small bread roll."],
    ["can", 'picture_words/words2/can', "A metal soup container."],
    ["cot", null, "A little camp bed."],
    ["cub", 'picture_words/words2/cub', "A baby bear."],
    ["cut", null, "Use scissors."],
    ["dig", null, "Make a hole in soil."],
    ["fin", null, "A fish uses it to steer."],
    ["fit", null, "Be the right size."],
    ["fix", null, "Repair a broken toy."],
    ["fog", null, "A cloud near the ground."],
    ["ham", 'picture_words/words2/ham', "Meat from a pig."],
    ["hid", null, "Stayed out of sight."],
    ["hip", null, "Joint above your thigh."],
    ["hit", null, "Strike a ball."],
    ["hop", null, "Jump on one foot."],
    ["hot", null, "The opposite of cold."],
    ["hum", null, "Sing with lips closed."],
    ["kit", null, "A set of tools."],
    ["man", null, "A grown-up boy."],
    ["mop", 'picture_words/words2/mop', "Clean a wet floor."],
    ["mud", 'picture_words/words2/mud', "Wet, sticky dirt."],
    ["peg", null, "A hook for your coat."],
    ["pup", 'picture_words/words2/pup', "A young dog."],
    ["ran", null, "Moved fast yesterday."],
    ["rug", 'picture_words/words2/rug', "A small floor covering."],
    ["run", null, "Move faster than a walk."],
    ["sip", null, "Take a tiny drink."],
    ["tap", null, "Touch very lightly."],
    ["tub", 'picture_words/words2/tub', "A place for a bath."]
  );
  STAGES[2].words.push(
    ["black", null, "The color of coal."],
    ["cold", null, "How snow feels."],
    ["left", null, "The opposite of right."],
    ["plant", null, "A living thing with roots."],
    ["sand", null, "Tiny grains on a beach."],
    ["small", null, "The opposite of big."],
    ["spring", null, "Season after winter."],
    ["flat", null, "Level like a tabletop."],
    ["last", null, "After all the others."],
    ["print", null, "Put words on paper."],
    ["sent", null, "Mailed a letter."],
    ["slap", null, "Hit with an open hand."],
    ["slid", null, "Moved down a chute."],
    ["slip", null, "Lose your footing."],
    ["snap", null, "A quick finger click."],
    ["soft", null, "How a pillow feels."],
    ["street", null, "A road in town."],
    ["blend", null, "Mix things together."],
    ["grab", null, "Take hold quickly."],
    ["skip", null, "Step and hop along."],
    ["grip", null, "Hold on tightly."],
    ["crust", null, "The edge of a pizza."],
    ["swing", null, "A seat that moves in an arc."],
    ["smash", null, "Break into pieces."],
    ["twin", null, "One of two born together."],
    ["best", null, "Better than all others."],
    ["desk", null, "A table for schoolwork."],
    ["belt", null, "Holds up your pants."],
    ["mask", null, "A cover for your face."],
    ["dust", null, "Fine dirt on a shelf."]
  );
  STAGES[3].words.push(
    ["bench", null, "A long seat in a park."],
    ["chest", null, "A box for treasure."],
    ["chop", null, "Cut into pieces."],
    ["kick", null, "Strike with your foot."],
    ["long", null, "The opposite of short."],
    ["shed", null, "A hut for tools."],
    ["shin", null, "Front of your lower leg."],
    ["shut", null, "Close a door."],
    ["sing", null, "Make music with your voice."],
    ["thumb", null, "Your widest finger."],
    ["tick", null, "A sound a clock makes."],
    ["catch", null, "Grab a flying ball."],
    ["lunch", null, "The midday meal."],
    ["pink", null, "A mix of red and white."],
    ["this", null, "The one right here."],
    ["that", null, "The one over there."],
    ["then", null, "Next in time."],
    ["them", null, "Give it to both of ___."],
    ["flash", null, "A sudden burst of light."],
    ["rush", null, "Move in a hurry."],
    ["crash", null, "A loud smash."],
    ["rich", null, "Having lots of money."],
    ["much", null, "How ___ milk is left?"],
    ["fresh", null, "Just picked from a tree."],
    ["math", null, "The study of numbers."],
    ["moth", null, "A winged insect near a lamp."],
    ["when", null, "At what time?"],
    ["back", null, "The opposite of front."],
    ["sack", null, "A bag for potatoes."],
    ["neck", null, "Joins your head to your body."]
  );
  STAGES[4].words.push(
    ["bake", null, "Cook in an oven."],
    ["bite", null, "Use teeth to take a piece."],
    ["cake", null, "A sweet birthday treat."],
    ["cane", null, "A stick to help you walk."],
    ["cone", null, "A holder for ice cream."],
    ["cute", null, "Sweet and adorable."],
    ["fine", null, "Very thin, like a thread."],
    ["flute", null, "A silver pipe you play."],
    ["hide", null, "Go out of sight."],
    ["hole", null, "An opening in the ground."],
    ["hope", null, "Wish for a good outcome."],
    ["hose", null, "A long watering tube."],
    ["like", null, "Enjoy something."],
    ["line", null, "A row of people."],
    ["make", null, "Build or create."],
    ["pine", null, "A tree with needles."],
    ["ride", null, "Travel on a bike."],
    ["robe", null, "A coat worn after a bath."],
    ["side", null, "An edge of a square."],
    ["take", null, "Carry something away."],
    ["tame", null, "Used to living with people."],
    ["tape", null, "A sticky strip."],
    ["tube", null, "A hollow pipe."],
    ["game", null, "Something you play."],
    ["time", null, "What a clock tells."],
    ["dime", null, "A coin worth ten cents."],
    ["five", null, "One more than four."],
    ["nine", null, "One less than ten."],
    ["name", null, "What friends call you."],
    ["face", null, "Where your nose is."]
  );
  STAGES[5].words.push(
    ["beat", null, "A steady drum sound."],
    ["day", null, "Sunrise to sunset."],
    ["deer", null, "An animal with antlers."],
    ["each", null, "Every one of a group."],
    ["eat", null, "Chew and swallow food."],
    ["feel", null, "Sense by touching."],
    ["free", null, "It costs nothing."],
    ["goal", null, "A target in soccer."],
    ["grain", null, "One tiny bit of rice."],
    ["greet", null, "Say hello."],
    ["lean", null, "Tilt to one side."],
    ["main", null, "Most important."],
    ["pain", null, "A feeling that hurts."],
    ["rail", null, "A bar to hold on stairs."],
    ["seat", null, "A place to sit."],
    ["sweet", null, "Tastes like honey."],
    ["tea", null, "A drink made from leaves."],
    ["toast", null, "Bread made crisp by heat."],
    ["trail", null, "A path in the woods."],
    ["tray", null, "A flat holder for dishes."],
    ["wheel", null, "A round part of a bike."],
    ["peel", null, "Remove a banana skin."],
    ["queen", null, "A royal woman with a crown."],
    ["meet", null, "Come together."],
    ["keep", null, "Hold on to something."],
    ["deep", null, "A long way down."],
    ["week", null, "Seven days."],
    ["play", null, "Have fun with toys."],
    ["stay", null, "Remain in one place."],
    ["hay", null, "Dried grass for animals."]
  );
  STAGES[6].words.push(
    ["air", null, "What we breathe."],
    ["fair", null, "A place with rides and games."],
    ["bore", null, "Drill a hole."],
    ["hard", null, "The opposite of soft."],
    ["heart", null, "It pumps your blood."],
    ["morning", null, "The first part of the day."],
    ["pear", null, "Fruit with a narrow top."],
    ["short", null, "The opposite of tall."],
    ["card", null, "A folded birthday greeting."],
    ["cart", null, "A basket on wheels."],
    ["art", null, "Drawing and painting."],
    ["start", null, "Begin a race."],
    ["far", null, "A long way away."],
    ["smart", null, "Quick to learn."],
    ["sharp", null, "Able to cut easily."],
    ["charm", null, "A tiny decoration on a bracelet."],
    ["harm", null, "Damage or injury."],
    ["march", null, "Walk in steady steps."],
    ["yarn", null, "Thread for knitting."],
    ["form", null, "Shape clay with your hands."],
    ["store", null, "A place to buy things."],
    ["shore", null, "Land beside water."],
    ["more", null, "A larger amount."],
    ["sort", null, "Put into groups."],
    ["worn", null, "Used so much it looks old."],
    ["stir", null, "Mix with a spoon."],
    ["girl", null, "A young female child."],
    ["skirt", null, "Clothing that hangs from the waist."],
    ["burn", null, "What fire can do to paper."],
    ["nurse", null, "A person who cares for patients."]
  );
  STAGES[7].words.push(
    ["cook", null, "Prepare a meal."],
    ["took", null, "Picked up and carried away."],
    ["hook", null, "A curved hanger."],
    ["shook", null, "Moved quickly back and forth."],
    ["brook", null, "A little stream."],
    ["wool", null, "Soft fiber from a sheep."],
    ["stood", null, "Was up on two feet."],
    ["crook", null, "A curved staff for a shepherd."],
    ["zoo", null, "A place to see wild animals."],
    ["noon", null, "Twelve in the daytime."],
    ["tool", null, "Something used to do a job."],
    ["broom", null, "Sweep the floor with it."],
    ["stool", null, "A seat without a back."],
    ["school", null, "A place to learn."],
    ["smooth", null, "The opposite of rough."],
    ["root", null, "Plant part under the soil."],
    ["loop", null, "A circle of string."],
    ["loose", null, "Not tight."],
    ["spoil", null, "Go bad, like old fruit."],
    ["join", null, "Connect two things."],
    ["soil", null, "Dirt where plants grow."],
    ["oil", null, "A liquid used to fry food."],
    ["foil", null, "A thin shiny metal sheet."],
    ["point", null, "Show where with a finger."],
    ["toy", null, "Something to play with."],
    ["boy", null, "A young male child."],
    ["joy", null, "Great happiness."],
    ["how", null, "In what way?"],
    ["now", null, "At this moment."],
    ["crowd", null, "A large group of people."]
  );
  STAGES[8].words.push(
    ["candy", null, "A sugary treat."],
    ["honey", null, "Bees make it."],
    ["orange", null, "A citrus fruit."],
    ["paper", null, "What you draw on."],
    ["purple", null, "Red and blue mixed."],
    ["silly", null, "Funny and playful."],
    ["summer", null, "The season after spring."],
    ["sunny", null, "Bright with lots of light."],
    ["winter", null, "The coldest season."],
    ["yellow", null, "The color of a lemon."],
    ["balloon", null, "A rubber bag filled with air."],
    ["banana", null, "A long curved fruit."],
    ["bottom", null, "The lowest part."],
    ["clover", null, "A plant with three leaflets."],
    ["cookie", null, "A small baked treat."],
    ["happy", null, "Feeling glad."],
    ["lemon", null, "A sour yellow fruit."],
    ["mushroom", null, "A fungus with a cap."],
    ["planet", null, "A world that orbits a star."],
    ["popcorn", null, "A snack made of puffed kernels."],
    ["salad", null, "A bowl of mixed greens."],
    ["sandwich", null, "Filling between bread slices."],
    ["taco", null, "A folded tortilla with filling."],
    ["apple", null, "Fruit that grows in an orchard."],
    ["pillow", null, "A cushion for your head."],
    ["jacket", null, "A light coat."],
    ["muffin", null, "A small bread baked in a cup."],
    ["forest", null, "A large area of trees."],
    ["kitten", null, "A baby cat."],
    ["garden", null, "A place to grow flowers."]
  );
  // Append to keep existing rotations and saved word identities intact.
  STAGES[1].words.push(
    ['sad',null,'How you might feel when a friend moves away.'],
    ['mad',null,'Another word for angry.'],
    ['sum',null,'The answer when you add numbers.'],
    ['sit',null,'Rest on a chair.'],
    ['sat',null,'Yesterday I ___ on a chair to rest.'],
    ['vet',null,'A doctor for animals.'],
    ['wet',null,'How a towel feels after a swim.'],
    ['gum','picture_words/words2/gum','A chewy treat you can blow bubbles with.'],
    ['tin',null,'A soft metal used to coat cans.'],
    ['pit',null,'The hard center of a peach.'],
    ['big',null,'The opposite of little.'],
    ['top','picture_words/words2/top','The highest part of a hill.']);
  // spelling-levels: easy picture words for pre-K and K (appended to keep saved rotations intact).
  STAGES[1].words.push(
    ['egg','picture_words/words2/egg','A hen lays it.'],
    ['ball','picture_words/words2/ball','You throw it and catch it.'],
    ['bell','objects/bell','It rings.']);
  STAGES[2].words.push(
    ['pant',null,'Breathe quickly after a run.'],
    ['strut',null,'Walk with proud, high steps.'],
    ['bolt',null,'A metal fastener that fits a nut.']);
  STAGES[3].words.push(
    ['stretch',null,'Reach your arms out as far as you can.'],
    ['what',null,'A question word for asking about a thing.']);
  STAGES[4].words.push(
    ['made',null,'Yesterday we built a fort. We ___ it ourselves.'],
    ['rode',null,'Yesterday I traveled on my bike. I ___ it to school.'],
    ['pane',null,'One sheet of glass in a window.'],
    ['cope',null,'Manage a difficult situation.']);
  STAGES[5].words.push(
    ['pie',null,'A dessert with a crust and filling.'],
    ['leaves',null,'Green parts of a tree that may fall in autumn.']);
  STAGES[6].words.push(['stars',null,'Bright points of light in the night sky.']);
  STAGES[7].words.push(
    ['slow',null,'The opposite of fast.'],
    ['throw',null,'Send a ball through the air with your hand.'],
    ['out',null,'The opposite of in.']);
  STAGES[8].words.push(
    ['castle',null,'A large stone home with towers and walls.'],
    ['mittens',null,'Warm hand coverings with a separate thumb.'],
    ['quiet',null,'Making very little noise.'],
    ['raccoon',null,'A masked animal with a striped tail.'],
    ['empty',null,'With nothing inside.']);
  // spelling-levels: stage 9, word endings. [word, picture of the base word (reused), clue, ending info].
  // ending info: base, add (the ending as written), rule: s | es | ed | ing | double | drop (drop the e) |
  //   y (y to i + ed) | ys (y to i + es) | keep (vowel + y, just add the ending).
  STAGES[9] = { id: 9, name: 'Word endings', words: [
    ['cats','picture_words/rhymes/cat','More than one cat.',{base:'cat',add:'s',rule:'s'}],
    ['dogs','picture_words/words/dog','More than one dog.',{base:'dog',add:'s',rule:'s'}],
    ['pigs','picture_words/words/pig','More than one pig.',{base:'pig',add:'s',rule:'s'}],
    ['cups','picture_words/words2/cup','More than one cup.',{base:'cup',add:'s',rule:'s'}],
    ['hats','picture_words/rhymes/hat','More than one hat.',{base:'hat',add:'s',rule:'s'}],
    ['beds','picture_words/words/bed','More than one bed.',{base:'bed',add:'s',rule:'s'}],
    ['bugs','picture_words/words2/bug','More than one bug.',{base:'bug',add:'s',rule:'s'}],
    ['boxes','objects/box','More than one box.',{base:'box',add:'es',rule:'es'}],
    ['foxes','picture_words/words/fox','More than one fox.',{base:'fox',add:'es',rule:'es'}],
    ['buses','picture_words/words/bus','More than one bus.',{base:'bus',add:'es',rule:'es'}],
    ['dishes',null,'More than one dish.',{base:'dish',add:'es',rule:'es'}],
    ['wishes',null,'More than one wish.',{base:'wish',add:'es',rule:'es'}],
    ['jumped',null,'Yesterday the frog went over the log. It ___.',{base:'jump',add:'ed',rule:'ed'}],
    ['jumping',null,'The frog is going over the log right now.',{base:'jump',add:'ing',rule:'ing'}],
    ['played',null,'Yesterday we had fun with toys.',{base:'play',add:'ed',rule:'ed'}],
    ['playing',null,'Having fun with toys right now.',{base:'play',add:'ing',rule:'ing'}],
    ['rained','picture_words/rhymes/rain','Yesterday water fell from the clouds.',{base:'rain',add:'ed',rule:'ed'}],
    ['raining','picture_words/rhymes/rain','Water is falling from the clouds right now.',{base:'rain',add:'ing',rule:'ing'}],
    ['helped',null,'Yesterday I gave my friend a hand.',{base:'help',add:'ed',rule:'ed'}],
    ['helping',null,'Giving my friend a hand right now.',{base:'help',add:'ing',rule:'ing'}],
    ['walked',null,'Yesterday I moved on my feet down the street.',{base:'walk',add:'ed',rule:'ed'}],
    ['walking',null,'Moving on my feet down the street right now.',{base:'walk',add:'ing',rule:'ing'}],
    ['wished',null,'Yesterday I made a wish and blew out the candles.',{base:'wish',add:'ed',rule:'ed'}],
    ['wishing',null,'Making a wish as the candles are blown out.',{base:'wish',add:'ing',rule:'ing'}],
    ['hopped',null,'Yesterday the bunny went away on one foot.',{base:'hop',add:'ed',rule:'double'}],
    ['hopping',null,'The bunny is going across the grass on one foot.',{base:'hop',add:'ing',rule:'double'}],
    ['dropped',null,'Yesterday the ball fell from my hands.',{base:'drop',add:'ed',rule:'double'}],
    ['dropping',null,'The ball is falling from my hands right now.',{base:'drop',add:'ing',rule:'double'}],
    ['stopped','ui/stop','Yesterday the car came to a halt at the red sign.',{base:'stop',add:'ed',rule:'double'}],
    ['stopping','ui/stop','The car is coming to a halt right now.',{base:'stop',add:'ing',rule:'double'}],
    ['hugged',null,'Yesterday I wrapped my arms around Mom.',{base:'hug',add:'ed',rule:'double'}],
    ['hugging',null,'Wrapping my arms around Mom right now.',{base:'hug',add:'ing',rule:'double'}],
    ['baked',null,'Yesterday we made cookies in the oven.',{base:'bake',add:'ed',rule:'drop'}],
    ['baking',null,'Making cookies in the oven right now.',{base:'bake',add:'ing',rule:'drop'}],
    ['riding',null,'Sitting on a bike and moving right now.',{base:'ride',add:'ing',rule:'drop'}],
    ['smiling',null,'Your mouth is curving up right now.',{base:'smile',add:'ing',rule:'drop'}],
    ['making',null,'Building or creating something right now.',{base:'make',add:'ing',rule:'drop'}],
    ['babies',null,'More than one baby.',{base:'baby',add:'es',rule:'ys'}],
    ['puppies',null,'More than one puppy.',{base:'puppy',add:'es',rule:'ys'}],
    ['cried',null,'Yesterday tears came out.',{base:'cry',add:'ed',rule:'y'}],
    ['carried',null,'Yesterday I held a box and moved it.',{base:'carry',add:'ed',rule:'y'}],
    ['flies',null,'More than one fly, the buzzing insect.',{base:'fly',add:'es',rule:'ys'}],
    ['trying',null,'Working hard to do something right now.',{base:'try',add:'ing',rule:'keep'}]
  ] };
  // spelling-levels phase 2: stage 10, compound words.
  STAGES[10] = { id: 10, name: "Compound words", words: [
    ["sunflower","scenery/sunflower","A tall yellow garden flower with a big brown center."],
    ["cupcake","food/cupcake","A little treat with frosting in a paper wrapper."],
    ["ladybug","picture_words/words/ladybug","A small red bug with black spots."],
    ["jellyfish","picture_words/words2/jellyfish","A wobbly sea animal with dangling tentacles."],
    ["butterfly","animals/butterfly","A colorful insect that grows from a caterpillar."],
    ["toothbrush","picture_words/words2/toothbrush","You use it and paste to clean your teeth."],
    ["pineapple","picture_words/words/pineapple","A tropical fruit with prickly skin and leafy top."],
    ["watermelon","picture_words/words/watermelon","A big juicy fruit, green outside and red inside."],
    ["football","picture_words/words2/football","A brown oval ball for throwing and kicking."],
    ["snowflake","picture_words/rhymes/snowflake","One tiny crystal that falls from a winter cloud."],
    ["basketball","objects/basketball","An orange ball you bounce and shoot into a hoop."],
    ["baseball","chrome/baseball","A white ball with red stitches, hit with a bat."],
    ["pancake","food/pancake","A flat, round breakfast cooked in a pan."],
    ["seashell","animals/seashell","Something hard you can pick up on the beach."],
    ["sunglasses","objects/sunglasses","Dark glasses that protect your eyes from bright light."],
    ["backpack","picture_words/words2/backpack","A bag you carry on your back."],
    ["starfish","picture_words/words2/starfish","A sea animal shaped like a star."],
    ["bathtub","picture_words/words2/bathtub","You sit in it to wash with soap and water."],
    ["raincoat","picture_words/words2/raincoat","A coat that keeps you dry in wet weather."],
    ["sandbox","picture_words/words2/sandbox","A box full of sand where kids play."],
    ["goldfish","picture_words/words2/goldfish","A small orange fish often kept as a pet."],
    ["doghouse","picture_words/words2/doghouse","A little outdoor home for a barking pet."],
    ["treehouse","picture_words/words2/treehouse","A playhouse built up among the branches."],
    ["mailbox","picture_words/words2/mailbox","Where the mail carrier leaves your letters."],
    ["hedgehog","animals/hedgehog","A small animal covered in prickly spines."],
    ["sailboat","picture_words/words2/sailboat","A boat with a big cloth that catches the wind."],
    ["notebook","picture_words/words2/notebook","Bound pages for writing and drawing."],
    ["bookshelf","picture_words/words2/bookshelf","A shelf that holds books."],
    ["playground","picture_words/words2/playground","An outdoor place with swings and slides."],
    ["waterfall","picture_words/words2/waterfall","Water that tumbles down over rocks."],
    ["armchair","picture_words/words2/armchair","A comfy chair with sides to rest your arms."],
    ["dragonfly","picture_words/words2/dragonfly","A long insect with four clear wings that hovers over ponds."]
  ] };
  // spelling-levels phase 2: stage 11, soft c and g.
  STAGES[11] = { id: 11, name: "Soft c and g", words: [
    ["city","picture_words/words2/city","A big town with tall buildings and busy streets."],
    ["mice","picture_words/words2/mice","More than one small animal that squeaks."],
    ["circle","picture_words/words2/circle","A round shape with no corners."],
    ["dance",null,"Move your body to music."],
    ["rice","picture_words/words2/rice","Tiny white grains served in a bowl."],
    ["slice",null,"One thin piece cut from a loaf of bread."],
    ["fence","picture_words/words2/fence","A barrier around a yard or garden."],
    ["juice","picture_words/words2/juice","A sweet drink squeezed from fruit."],
    ["celery",null,"A crunchy green vegetable with long stalks."],
    ["nice",null,"Kind and pleasant."],
    ["lace",null,"The string you tie on a shoe."],
    ["race",null,"Run as fast as you can to finish first."],
    ["bounce",null,"What a ball does when it hits the floor."],
    ["princess",null,"A king's or queen's daughter."],
    ["space",null,"Where astronauts travel beyond the moon."],
    ["voice",null,"The sound you make when you speak or sing."],
    ["giant","picture_words/words2/giant","A huge person from a story, taller than a house."],
    ["cage","picture_words/words2/cage","A home with bars for some pet birds."],
    ["page",null,"One side of a sheet in a book."],
    ["magic",null,"Wonderful tricks pulled out of a hat."],
    ["gem","ui/gem","A sparkly stone, like a diamond."],
    ["giraffe","animals/giraffe","An animal with a very long neck and spots."],
    ["ginger",null,"A spicy root used in some cookies and tea."],
    ["gym",null,"A room or building where people exercise."],
    ["pigeon",null,"A gray bird often seen walking in town squares."],
    ["engine",null,"The part that makes a car or train go."],
    ["germ",null,"A tiny thing that washing hands helps remove."],
    ["gentle",null,"Soft and careful, like petting a kitten."],
    ["change",null,"Make something different."],
    ["stage",null,"Where actors stand to perform a play."],
    ["large",null,"Very big in size."],
    ["energy",null,"The power you need to run and play."]
  ] };
  // spelling-levels phase 3: stage 12, words ending in -le.
  STAGES[12] = { id: 12, name: "Words ending in -le", words: [
    ["bubble","picture_words/words2/bubble","A thin, round ball of air made with soap."],
    ["bottle","picture_words/words2/bottle","A container with a narrow top for carrying water."],
    ["puddle","picture_words/words2/puddle","A small pool of rainwater on the ground."],
    ["kettle","picture_words/words2/kettle","You boil water in it to make tea."],
    ["beetle","picture_words/words2/beetle","An insect with a hard shell covering its wings."],
    ["noodle","picture_words/words2/noodle","A long, thin strand of pasta in soup."],
    ["pickle","picture_words/words2/pickle","A sour green cucumber kept in a jar."],
    ["puzzle","picture_words/words2/puzzle","A picture made of pieces that fit together."],
    ["maple","scenery/maple_leaf","A tree with pointed leaves that turns red in fall."],
    ["eagle","animals/eagle","A large bird with a white head and a hooked beak."],
    ["marble","picture_words/words2/marble","A small glass ball you can roll."],
    ["waffle","food/waffle","A breakfast food with little square pockets."],
    ["triangle","chrome/red_triangle","A shape with three sides and three corners."],
    ["sparkle","chrome/sparkle","Shine with tiny flashes of light."],
    ["needle","picture_words/words2/needle","A thin metal tool with a tiny hole for thread."],
    ["saddle","picture_words/words2/saddle","The seat you put on a horse for riding."],
    ["pebble","picture_words/words2/pebble","A small, smooth stone."],
    ["whistle","picture_words/words2/whistle","A coach blows it to make a loud, high sound."],
    ["paddle","picture_words/words2/paddle","A short oar used to move a small boat."],
    ["bicycle","picture_words/words2/bicycle","A ride with two wheels and pedals."],
    ["icicle","picture_words/words2/icicle","A pointy piece of ice hanging from a roof."],
    ["rattle","picture_words/words2/rattle","A toy a baby shakes to make noise."],
    ["ladle","picture_words/words2/ladle","A big deep spoon for serving soup."],
    ["jungle","picture_words/words2/jungle","A thick, warm forest full of tall plants and animals."],
    ["cradle","picture_words/words2/cradle","A small bed for a baby that rocks gently."],
    ["giggle","picture_words/words2/giggle","Laugh in a quiet, silly way."],
    ["uncle",null,"Your mom's or dad's brother."],
    ["little",null,"Small in size."],
    ["middle",null,"The center, halfway between the ends."],
    ["wiggle",null,"Move slightly from side to side."],
    ["snuggle",null,"Cuddle up close to feel warm and safe."],
    ["handle",null,"The part of a door you hold to open it."]
  ] };
  // spelling-levels phase 3: stage 13, sound-alike words.
  STAGES[13] = { id: 13, name: "Sound-alike words", words: [
    ["sea","scenery/water_wave","A large body of salty water with waves.","see"],
    ["see","body/eyes","Use your eyes to look at something.","sea"],
    ["two",null,"The number after one.","too"],
    ["too",null,"Another word for also or as well.","two"],
    ["blue","picture_words/colors/blue_balloon","The color of a clear sky.","blew"],
    ["blew","picture_words/words2/blew","The wind pushed the autumn leaves along yesterday.","blue"],
    ["hear","body/ear","Listen to a sound with your ears.","here"],
    ["here","picture_words/words2/here","In this spot, close to me.","hear"],
    ["night","picture_words/words/moon","The dark time when we go to sleep.","knight"],
    ["knight","picture_words/words2/knight","A fighter in armor from an old castle story.","night"],
    ["eight",null,"The number that comes after seven.","ate"],
    ["ate",null,"Finished a meal yesterday.","eight"],
    ["piece",null,"One part cut from a bigger whole.","peace"],
    ["peace",null,"A quiet time with no fighting.","piece"],
    ["our",null,"Belonging to me and my friends.","hour"],
    ["hour",null,"A length of time with sixty minutes.","our"],
    ["there",null,"In that place, farther away from me.","their"],
    ["their",null,"Belonging to those other kids.","there"],
    ["buy",null,"Pay money to get something from a store.","bye"],
    ["bye",null,"What you say when you leave a friend.","buy"],
    ["one",null,"The first number you count.","won"],
    ["won","ui/trophy","Finished in first place in a contest.","one"],
    ["right",null,"The opposite of left.","write"],
    ["write","objects/pen","Put words on paper with a pen.","right"],
    ["new",null,"Just made or bought, not used before.","knew"],
    ["knew",null,"Understood something yesterday.","new"],
    ["no",null,"The opposite of yes.","know"],
    ["know",null,"Be sure of a fact or understand it.","no"],
    ["wear",null,"Have clothes or shoes on your body.","where"],
    ["where",null,"The question word for asking about a place.","wear"],
    ["break",null,"Snap something into parts by accident.","brake"],
    ["brake","picture_words/words2/brake","The pedal you press to stop a car.","break"]
  ] };
  // spelling-levels: the ladder goes up to stage 13. TOPST is the highest stage that
  // has words, so nobody is sent to a stage that does not exist yet. PLAYST is the highest stage a word can be played from.
  var MAXST = 13, BY = {};
  STAGES.forEach(function (s) { if (!s) return; s.words = s.words.map(function (x) { var o = { w: x[0], pic: x[1] ? 'art/icons/' + x[1] + '.png' : null, clue: x[2], stage: s.id }; if (x[3]) { if (s.id === 13) o.pair = x[3]; else o.end = x[3]; } BY[o.w] = o; return o; }); });
  var TOPST = STAGES.reduce(function (m, s) { return s && s.words.length ? Math.max(m, s.id) : m; }, 1);
  function playStage(st) { return Math.max(1, Math.min(TOPST, st | 0 || 1)); }
  function clipFiles() { var M = window.ARCADE_TTS_MANIFEST; return (M && M.files) || {}; }
  // the voice part for a word: its built-in clip id when there is one (your own recording of that id still wins), else plain text
  function wordPart(w) {
    var f = clipFiles(), id = f['pw_' + w] ? 'pw_' + w : f['c_' + w] ? 'c_' + w : f['spell_' + w] ? 'spell_' + w : null;
    return id ? { id: id, text: w } : { text: w };
  }
  function cluePart(o) {
    if (!o || o.stage < 12) return [];
    var id = 'hoops_clue_' + o.w;
    return [clipFiles()[id] ? { id: id, text: o.clue } : { text: o.clue }];
  }
  function letterPart(l) { return clipFiles()['lt_' + l] ? { id: 'lt_' + l, text: l } : { text: l }; }

  /* ---------- saved state ---------- */
  /* ---------- the shot meter: how hard it is (12/13 review) ----------
     Base speed (seconds per sweep, T) and green share of the bar (g) come from the player's LEVEL: the reading grade a grown-up set
     (p.levels.reading: pk / k / 1 / 2 / 3+), else the age band. Younger = slower and a wider green; 1st / 2nd grade = faster and narrower.
       - adapt (saved, -3..+4): 3 makes in a row = one step harder, 2 misses in a row = one step easier (same rhythm as before).
       - within a round: every made shot speeds the bar up a little and shrinks the green a little (a miss takes one step back).
       - a harder spelling stage shrinks the green a touch.
     Every band has a floor (Tmin / gmin), so a 4-year-old is never asked to hit a bar faster than 1.5 s per sweep or a green under a third. */
  var LEVELS = {
    pk: { T: 1.9, g: 0.44, Tmin: 1.5, gmin: 0.34, y: 0.13, rampT: 0.03, rampG: 0.010, rampMax: 3, stageG: 0.004, goldT: 0.85, goldG: 0.22, goldTmin: 1.2 },
    k:  { T: 1.65, g: 0.40, Tmin: 1.3, gmin: 0.30, y: 0.12, rampT: 0.035, rampG: 0.012, rampMax: 3, stageG: 0.005, goldT: 0.80, goldG: 0.18, goldTmin: 1.0 },
    g1: { T: 1.25, g: 0.32, Tmin: 0.95, gmin: 0.22, y: 0.11, rampT: 0.04, rampG: 0.015, rampMax: 4, stageG: 0.007, goldT: 0.72, goldG: 0.14, goldTmin: 0.8 },
    g2: { T: 1.10, g: 0.28, Tmin: 0.85, gmin: 0.19, y: 0.10, rampT: 0.04, rampG: 0.015, rampMax: 4, stageG: 0.007, goldT: 0.72, goldG: 0.12, goldTmin: 0.7 },
    g3: { T: 1.00, g: 0.26, Tmin: 0.80, gmin: 0.17, y: 0.10, rampT: 0.04, rampG: 0.015, rampMax: 4, stageG: 0.007, goldT: 0.72, goldG: 0.12, goldTmin: 0.7 }
  };
  var ADAPT_MIN = -3, ADAPT_MAX = 4;
  var SP0 = { T: LEVELS.g1.T, g: LEVELS.g1.g };          // (kept for old saves / tests) the first-grade start
  var LIM = { Tmin: 0.8, Tmax: 2.9, gmin: 0.17, gmax: 0.56 };
  // which band: an explicit reading grade wins, else the age band (3 and under, and 4, are "pk"; no age set = like 5)
  function levelOf(p) {
    var v = p && p.levels && p.levels.reading, b = null;
    if (v && v !== 'auto') { b = { pk: 'pk', k: 'k', '1': 'g1', '2': 'g2' }[String(v)] || (+v >= 3 ? 'g3' : null); }
    if (!b) { var ab = A.Age && A.Age.band ? A.Age.band(p || {}) : 'none'; b = { toddler: 'pk', pre: 'pk', pk: 'pk', k: 'k', g1: 'g1', g2: 'g2', g3: 'g3', none: 'k' }[ab] || 'k'; }
    return b;
  }
  // An age estimate is only an opening set. Keep spelling separate
  // from comprehension, shooting, reading aloud and existing stages.
  function firstStage(p){
    if(!A.Domains?.automatic(p,'reading'))return 1;
    const age=A.Age.of(p);
    if(age>=8)return 3;
    if(age===7)return 2;
    return 1;
  }
  function data(p) {
    var g = p.games || (p.games = {}), d = g.hoops;
    if (!d || d.v !== 1) d = g.hoops = { v: 1, stage: firstStage(p), last: [], missRun: 0, rounds: 0, words: 0, right: 0, shots: 0, makes: 0, bonusWords: 0, goldMakes: 0,
      sp: { T: SP0.T, g: SP0.g }, adapt: 0, shotRun: { make: 0, miss: 0 }, recent: [] };
    if (!d.sp) d.sp = { T: SP0.T, g: SP0.g };
    if (d.adapt == null) d.adapt = 0;   // (d.sp is the old saved speed; the meter now starts from the player's level and uses adapt)
    if (!d.shotRun) d.shotRun = { make: 0, miss: 0 };
    if (!d.last) d.last = []; if (!d.recent) d.recent = [];
    if (!d.seen) d.seen = {};
    if (!d.revisit) d.revisit = {};
    d.stage = Math.max(1, Math.min(MAXST, d.stage | 0 || 1));
    return d;
  }
  /* a first try. progress-1213: the stage follows the shared step rule (js/core/progress.js): up after 5 of the last 6 first tries,
     down one stage after 3 misses in a row (or 4 of the last 6 wrong), back up after 4 of the next 5; a break warm-up first.
     d.stage stays the main copy (the meter and old saves read it); p.prog.games.hoops keeps the rule's counters.
     opt.warm: a warm-up word (one stage easier after a break) counts toward the warm-up even though its stage is lower. */
  function noteFirstTry(d, ok, stage, p, opt) {
    opt = opt || {}; var P = A.Progress;
    if (!opt.warm && stage !== d.stage) return null;
    if (P && p && !p.guest) {
      const record=P.sync(p,'hoops',d.stage);
      // checkWord has recorded this attempt. Only the first three
      // different, unaided words at the starting stage can fast-track.
      let opening=false;
      if(!opt.warm && !record.warm && record.n===2 && record.since===2 &&
          d.rounds===0 && A.Domains?.automatic(p,'reading')){
        const rows=A.PracticeEvidence.recent(p).filter(x=>x.game==='hoops' &&
          x.skill==='spelling' && x.level===stage && !x.help);
        opening=rows.length===3 && new Set(rows.map(x=>x.item)).size===3;
      }
      var res = P.answer(p, 'hoops', !!ok,{opening});
      d.stage = P.level(p, 'hoops'); d.missRun = P.rec(p, 'hoops').missRun || 0; d.last = [];
      if (d.stage > TOPST) { d.stage = TOPST; P.sync(p, 'hoops', TOPST); }   // spelling-levels: no stage without words yet
      return res.change === 'back' ? 'up' : res.change;
    }
    if (P) {   // no player (tools / tests): the same shared rule, counters kept with the hoops save
      var r = d.rule || (d.rule = { lvl: d.stage, best: d.stage, recent: [], since: 0, missRun: 0, back: 0 }); r.lvl = d.stage;
      var o = P.step(r, !!ok, { min: 1, max: TOPST }); d.stage = r.lvl; d.missRun = r.missRun; return o.change;
    }
    d.last.push(!!ok); if (d.last.length > 5) d.last.shift();   // (old rule, only if progress.js is missing)
    d.missRun = ok ? 0 : (d.missRun || 0) + 1;
    var good = d.last.filter(Boolean).length;
    if (d.last.length >= 5 && good >= 4 && d.stage < TOPST) { d.stage++; d.last = []; d.missRun = 0; return 'up'; }
    if (d.missRun >= 2 && d.stage > 1) { d.stage--; d.last = []; d.missRun = 0; return 'down'; }
    return null;
  }
  /* a round starts: the break check (3-6 days: 2 easier warm-up words; 7+ days: a stage easier, back up after 4 of 5) */
  function sessionStart(p) {
    var P = A.Progress; if (!P || !p || p.guest) return null;
    var d = data(p); P.sync(p, 'hoops', d.stage); var s = P.start(p, 'hoops'); d.stage = P.level(p, 'hoops'); if (d.stage > TOPST) { d.stage = TOPST; P.sync(p, 'hoops', TOPST); } return s;
  }

  /* ---------- the round ---------- */
  var SLOTS = 8, PER_SHOT = 2, MAX_SHOTS = 4, BONUS_AT = 7;
  function newRound(p, story=false) {
    const goal=story ? A.StoryPace.plan(p,'hoops','spelling').count : SLOTS;
    var ws = sessionStart(p); return { goal, perShot:goal===SLOTS?PER_SHOT:3, warm: ws && ws.warm, idx: 0, slots: [], used: {}, retry: [], reviews: 0, nextReview: 0, correct: 0, first: 0, shots: [], bonus: null, done: false }; }
  function today() {
    return A.Ladder && A.Ladder.dayN ? A.Ladder.dayN() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  }
  // Keep the rotation across visits. A scheduled review has its own slot,
  // even if the child has already moved on to a harder pattern.
  // Prefer a different example of the same spelling pattern between
  // an unaided miss and the assisted retry. Stay inside the current stage.
  function spellingPattern(w,stage) {
    if(stage===1)return w.slice(1);
    if(stage===4)return w.endsWith('e') ? w.slice(-3) : '';
    const re=[null,null,/^(?:bl|cl|fl|pl|sl|gr|dr|cr|st|sp|sw|sn|tr)|(?:nd|nt|mp|sk|st)$/,
      /sh|ch|th|ck|ng|wh|nk/,null,/ee|ea|ai|ay|oa|ie|ey/,/air|ear|ar|or|ir|ur|er/,/oo|ou|ow|oi|oy/][stage];
    return re ? (w.match(re)||[])[0] : '';
  }
  // A word can have a blend at each end. Match the actual error position.
  // Explicit boundaries avoid splitting by accidental substrings (butter + fly).
  const compounds = new Map(('sun+flower cup+cake lady+bug jelly+fish butter+fly tooth+brush pine+apple water+melon '+
    'foot+ball snow+flake basket+ball base+ball pan+cake sea+shell sun+glasses back+pack star+fish bath+tub '+
    'rain+coat sand+box gold+fish dog+house tree+house mail+box hedge+hog sail+boat note+book book+shelf '+
    'play+ground water+fall arm+chair dragon+fly').split(' ').map(s=>[s.replace('+',''),s.split('+')]));
  // Store a stable numeric family ID, never a child's submitted spelling.
  function familyId(part){
    // Standalone content checks run without the evidence module.
    return A.PracticeEvidence?.fingerprint?.(part) ?? part;
  }
  function upperCue(w,got,stage){
    const keys=chunks(w,stage,got);
    if(!keys.length)return '';
    if(stage===9)return endingHint(BY[w]).chip;
    if(stage===10)return compounds.get(w).join(' + ');
    if(stage===11)return keys[0]==='soft-c'?'C sounds like S':'G sounds like J';
    if(stage===12)return 'End with '+w.slice(-3).toUpperCase();
    if(stage===13)return 'Use '+w.toUpperCase()+' for this clue';
    return '';
  }
  // A one-letter substitution is useful evidence. Swaps and other ambiguous
  // guesses still get feedback, but cannot establish a recurring pattern.
  function chunks(w,stage,guess=w){
    if(!BY[w] || BY[w].stage!==stage || typeof guess!=='string')return [];
    const o=BY[w];
    if(stage===13){
      if(guess!==w && guess!==o.pair)return [];
      const pair=[w,o.pair].sort()[0];
      return ['pair-'+familyId(pair)];
    }
    if(guess.length!==w.length)return [];
    const diff=[...w].flatMap((letter,i)=>letter===guess[i]?[]:[i]);
    if(diff.length>1)return [];
    const parts=[];
    function add(key,...indices){
      if(!diff.length || indices.includes(diff[0]))parts.push(key);
    }
    if(stage===9){
      const rule=o.end.rule;
      const start=o.end.base.length-(['ys','y','drop'].includes(rule)?1:0);
      if(!diff.length || diff[0]>=start)parts.push('ending-'+rule);
    }else if(stage===10){
      const [left,right]=compounds.get(w);
      if(!diff.length || diff[0]<left.length)parts.push('part-'+familyId(left));
      if(!diff.length || diff[0]>=left.length)parts.push('part-'+familyId(right));
    }else if(stage===11){
      for(const m of w.matchAll(/[cg](?=[eiy])/g))add('soft-'+m[0],m.index);
    }else if(stage===12){
      add('final-'+w.slice(-3),w.length-3,w.length-2,w.length-1);
    }else if(stage===2){
      const start=/^(bl|cl|fl|pl|sl|gr|dr|cr|st|sp|sw|sn|tr|fr|sm|sk|tw)/.exec(w);
      const end=/(nd|nt|mp|sk|st|lk|ft|ld|lt)$/.exec(w);
      if(start)add(start[0],0,1);
      if(end)add(end[0],w.length-2,w.length-1);
    }else if(stage===3 || stage===5){
      const match=(stage===3 ? /tch|sh|ch|th|ck|ng|wh|nk/ : /ee|ea|ai|ay|oa|ie|ey/).exec(w);
      if(match)add(match[0],...[...match[0]].map((_,i)=>match.index+i));
    }else if(stage===4 && /[aiou][^aeiour]e$/.test(w)){
      // The consonant between the vowel and silent e is a separate skill.
      add(w.at(-3)+'_e',w.length-3,w.length-1);
    }
    return parts;
  }
  function chunkFocus(p,stage){
    const E=A.PracticeEvidence;
    if(stage<2 || (stage>5 && stage<9) || stage>13 || !E?.recent || !A.Ladder?.on?.(p) || p.guest || p.levels?.reading==='off')return null;
    const rows=E.recent(p).filter(r=>r.game==='hoops' && r.topic==='Spell' && r.level===stage).slice(-12);
    const check=E.skillChecks?.(p,'spell:'+stage,'hoops');
    if(check?.due){
      const key=check.dueKey.split(':').slice(2).join(':');
      return {matches:w=>chunks(w,stage).includes(key) &&
        check.due.link!==E.wordFingerprint(w) && !rows.some(r=>r.link===E.wordFingerprint(w))};
    }
    if(stage===13){
      // Check the other meaning on a later day, never immediately after
      // explaining a pair. Leave delayed retry and word rotation in control.
      const today=A.today();
      const due=new Set(rows.filter(r=>r.ok && !r.help && !r.retry && r.day<today)
        .flatMap(r=>r.chunks || []));
      const seen=new Set(rows.map(r=>r.link));
      return due.size ? {matches:w=>!seen.has(E.wordFingerprint(w)) &&
        due.has(chunks(w,stage)[0]) && !rows.some(r=>r.day===today &&
          r.link===E.wordFingerprint(BY[w].pair))} : null;
    }
    const seen=new Set(), misses=new Map();
    for(const row of rows){
      const fresh=!seen.has(row.link);
      seen.add(row.link);
      if(row.help || row.retry || !Array.isArray(row.chunks))continue;
      for(const key of row.chunks){
        if(row.ok){
          if(fresh)misses.delete(key);
        }else{
          const examples=misses.get(key)||new Set();
          misses.delete(key);
          misses.set(key,examples.add(row.link));
        }
      }
    }
    const key=[...misses].reverse().find(([,examples])=>examples.size>=2)?.[0];
    if(!key)return null;
    return {key,matches:w=>!seen.has(E.wordFingerprint(w)) && chunks(w,stage).includes(key)};
  }
  function chunkCue(w,got,stage,focus){
    if(!focus?.key || !chunks(w,stage,got).includes(focus.key))return '';
    if(stage>=9)return upperCue(w,got,stage);
    const letters=focus.key.toUpperCase();
    if(stage===4)return 'Silent E, long '+letters[0];
    if(stage===2)return 'Blend '+letters.split('').join(' + ');
    // Anchor feedback to an earlier example. Never display a transfer
    // candidate just before asking the child to spell it independently.
    const example=STAGES[stage].words.find(o=>o.w!==w && !focus.matches(o.w) &&
      chunks(o.w,stage).includes(focus.key));
    return example ? letters+' as in '+example.w : 'Look for '+letters;
  }
  // Coach only the part the child actually missed, after scoring.
  function spellingCue(word, got, stage) {
    if(stage>=9 && word!==got){
      const cue=upperCue(word,got,stage);
      if(cue)return cue;
      if(stage===13)return 'Check the word and its meaning';
    }
    const diff=Array.from(word,(_,i)=>i).filter(i=>word[i]!==got[i]);
    const [a,b]=diff;
    if(diff.length===2 && got[a]===word[b] && got[b]===word[a])return 'Switch these two';
    if(!diff.length)return '';
    const chunk=spellingPattern(word,stage);
    if(chunk){
      const start=word.lastIndexOf(chunk);
      if(diff.every(i=>i>=start && i<start+chunk.length)){
        if(stage===1 && a===1 && diff.length===1)return 'Middle vowel: '+word[1].toUpperCase();
        if(stage===4 && a===word.length-1)return 'End with E';
        return (word.endsWith(chunk)?'Ends in ':start===0?'Starts with ':'Look for ')+chunk.toUpperCase();
      }
    }
    return diff.length===1 ? 'Try '+word[a].toUpperCase()+' here' : 'Look at these letters';
  }
  // spelling-levels: pre-K and K meet stage 1 words with pictures first (within the normal rotation).
  function youngReader(p) { var b = levelOf(p || {}); return b === 'pk' || b === 'k'; }
  function draw(d, stage, R, plan, focus, p) {
    var seen = d.seen[stage] || (d.seen[stage] = []);
    var available = STAGES[stage].words.filter(function (o) { return !R.used[o.w]; });
    var normal = available.filter(function (o) { return !d.revisit[o.w]; });
    if (normal.length) available = normal;
    var pool = available.filter(function (o) { return seen.indexOf(o.w) < 0; });
    if (!pool.length) { seen.length = 0; pool = available; }
    var fresh = pool.filter(function (o) { return d.recent.indexOf(o.w) < 0; });
    let candidates=fresh.length ? fresh : pool;
    if (stage === 1 && youngReader(p)) {
      const pictured = pool.filter(function (o) { return o.pic; });
      if (pictured.length) { const fp = pictured.filter(function (o) { return d.recent.indexOf(o.w) < 0; }); candidates = fp.length ? fp : pictured; }
    }
    if(stage===13){
      const different=candidates.filter(o=>!R.used[o.pair]);
      if(different.length)candidates=different;
    }
    const preferred=plan ? plan.best(candidates,x=>A.PracticeEvidence.word(x.w,true)) : candidates;
    const last=R.slots[R.idx-1];
    const pattern=last && !last.ok && !last.hint && BY[last.w]?.stage===stage && spellingPattern(last.w,stage);
    const related=pattern && preferred.filter(x=>spellingPattern(x.w,stage)===pattern);
    // Preserve scheduled reviews, stage placement and the normal rotation.
    const transfer=focus && preferred.filter(x=>focus.matches(x.w));
    var o = pick(transfer?.length ? transfer : related?.length ? related : preferred);
    seen.push(o.w);
    return o;
  }
  function review(d, stage, R) {
    // Space due words out and leave most of the round for the current
    // pattern and retries. Never add a turn or push past a warm-up.
    if (R.reviews >= 3 || R.idx < R.nextReview) return null;
    var day = today(), queue = d.revisit;
    var word = Object.keys(queue).filter(function (w) {
      return BY[w] && BY[w].stage <= stage && !R.used[w] && queue[w].due <= day;
    }).sort(function (a, b) { return queue[a].due - queue[b].due; })[0];
    if (!word) return null;
    R.reviews = (R.reviews || 0) + 1;
    R.nextReview = R.idx + 2;
    return BY[word];
  }
  // Hinted retries and warm-ups take priority over delayed review.
  function nextWord(p, R) {
    var d = data(p);
    for (var i = 0; i < R.retry.length; i++) if (R.retry[i].due <= R.idx) { var r = R.retry.splice(i, 1)[0]; return { w: r.w, o: BY[r.w], hint: true, stage: BY[r.w].stage }; }
    var a = A.Progress && p && !p.guest ? (A.Progress.sync(p, 'hoops', d.stage), A.Progress.ask(p, 'hoops')) : null, st = playStage(a ? a.lvl : d.stage);
    var o = (!(a && a.warm) && review(d, st, R)) ||
      draw(d,st,R,!a?.warm && A.PracticeEvidence?.planner(p,'hoops','reading'),
        !a?.warm && (st===1 ? A.PracticeEvidence?.soundFocus?.(p,'Spell') : chunkFocus(p,st)), p);
    R.used[o.w] = 1;
    d.recent.push(o.w); if (d.recent.length > 14) d.recent.shift();
    return { w: o.w, o: o, hint: false, stage: o.stage, warm: !!(a && a.warm) };
  }
  // One stage harder, or a longer word from the final stage if available,
  // else the stage's longest words.
  function bonusWord(p, R) {
    var d = data(p), cur = playStage(d.stage), st = Math.min(TOPST, cur + 1), pool = STAGES[st].words.filter(function (o) { return !R.used[o.w]; });
    if (cur >= TOPST) {
      var hard = pool.filter(function (o) { return o.w.length >= 7; });
      if (!hard.length) hard = pool.filter(function (o) { return o.w.length >= 6; });
      if (!hard.length) { var m = Math.max.apply(null, pool.map(function (o) { return o.w.length; })); hard = pool.filter(function (o) { return o.w.length === m; }); }
      if (hard.length) pool = hard;
    }
    if (!pool.length) pool = STAGES[st].words;
    var fresh = pool.filter(function (o) { return d.recent.indexOf(o.w) < 0 && !d.revisit[o.w]; });
    var o = pick(fresh.length ? fresh : pool);
    d.recent.push(o.w); if (d.recent.length > 14) d.recent.shift();
    R.used[o.w] = 1; return { w: o.w, o: o, hint: false, stage: o.stage, bonus: true };
  }
  /* record a finished word. Returns { shot: true } when this right word earns a free throw now. */
  function wordDone(p, R, W, ok) {
    var d = data(p);
    if (W.bonus) { R.bonus = { w: W.w, ok: !!ok }; d.bonusWords++; return { shot: !!ok, gold: !!ok }; }
    R.slots[R.idx] = { w: W.w, ok: !!ok, hint: !!W.hint };
    d.words++;
    var lvl = null;
    if (!W.hint) {
      var day = today(), pending = d.revisit[W.w];
      if (!ok) d.revisit[W.w] = { due: day + 1, recalled: false };
      else if (pending && pending.due <= day) {
        if (pending.recalled) delete d.revisit[W.w];
        else d.revisit[W.w] = { due: day + 3, recalled: true };
      }
      lvl = noteFirstTry(d, ok, W.stage, p, { warm: W.warm });
      if (ok) R.first++;
    }
    if (ok) { R.correct++; d.right++; }
    else if (!W.hint && R.idx < R.goal - 1) R.retry.push({ w: W.w, due: Math.min(R.goal - 1, R.idx + 2) });
    R.idx++;
    var shot = !!ok && R.correct % R.perShot === 0 && R.shots.length < MAX_SHOTS;
    return { shot: shot, level: lvl };
  }
  function roundOver(R) { return R.idx >= R.goal; }
  function bonusEarned(R) { return R.first >= R.goal - (SLOTS-BONUS_AT); }

  /* ---------- the tiles: the word's letters plus distractors (8 in all) ---------- */
  var CLOSE = { b: 'dp', d: 'bp', p: 'bq', m: 'nw', n: 'mu', u: 'nv', e: 'ai', a: 'eo', o: 'au', i: 'ea', c: 'ks', k: 'c', s: 'zc', t: 'fl', f: 't', g: 'qj', h: 'n', l: 'it', r: 'n', w: 'v', v: 'w', j: 'g', x: 'k', z: 's' };
  /* tiles1211: more letter choices on harder stages. Extra distractors per stage: 1-2: +3, 3-6: +4, 7-8: +6.
     Total tiles are capped at 12 (3 rows of 4), and there is always at least 1 distractor. */
  var EXTRA = { 1: 3, 2: 3, 3: 4, 4: 4, 5: 4, 6: 4, 7: 6, 8: 6 }, MAX_TILES = 12;
  // spelling-levels: pre-K and K get 2 extra tiles (instead of 3) on stage 1 words.
  function tileCount(w, stage, p) {
    if(stage===13 && BY[w]?.pair)return Math.max(w.length,BY[w].pair.length)+3;
    var x = EXTRA[stage] || 3; if (stage === 1 && p && youngReader(p)) x = 2; return Math.max(w.length + 1, Math.min(MAX_TILES, w.length + x)); }
  // letters that spell the same sound a different way in this stage's patterns (pattern alternatives)
  function patternAlts(w, stage) {
    var a = [];
    function add(x) { x.split('').forEach(function (c) { if (a.indexOf(c) < 0) a.push(c); }); }
    if (stage === 3 || stage === 2) { if (/ck$/.test(w)) add('k'); if (/k$/.test(w) && !/ck$/.test(w)) add('c'); if (/sh|ch|th|wh/.test(w)) add('h'); }
    if (stage === 4) add('e');
    if (stage === 5) { if (/ai/.test(w)) add('y'); if (/ee|ea/.test(w)) add('ea'); if (/oa/.test(w)) add('ow'); }
    if (stage === 6) { if (/ar/.test(w)) add('e'); if (/ir/.test(w)) add('eu'); if (/or/.test(w)) add('au'); }
    if (stage === 7) { if (/ow|ou/.test(w)) add('owu'); if (/oo/.test(w)) add('uw'); }
    if (stage === 8) add('aeiou');
    return a;
  }
  function tiles(w, n, stage, p) {
    if (n == null && stage != null) n = tileCount(w, stage, p);
    n = n || 8; var need = Math.max(n, w.length), have = w.split(''), extra = [], cand = [], alt = [];
    have.forEach(function (l) { (CLOSE[l] || '').split('').forEach(function (c) { if (c && w.indexOf(c) < 0 && cand.indexOf(c) < 0) cand.push(c); }); });
    cand = shuffle(cand);
    if (stage != null) { alt = shuffle(patternAlts(w, stage).filter(function (c) { return w.indexOf(c) < 0 && cand.indexOf(c) < 0; })); cand = alt.concat(cand); }
    'aeiou'.split('').forEach(function (c) { if (w.indexOf(c) < 0 && cand.indexOf(c) < 0) cand.push(c); });
    'tnrdpmbclghfs'.split('').forEach(function (c) { if (w.indexOf(c) < 0 && cand.indexOf(c) < 0) cand.push(c); });
    // Both meanings must have the same tile bank, including repeated letters.
    // so the child has to use the clue. Only the requested spelling is accepted.
    if (stage === 13 && BY[w] && BY[w].stage === 13 && BY[w].pair) {
      if(BY[w].pair<w)return tiles(BY[w].pair,n,stage,p);
      var remaining = w.split('');
      BY[w].pair.split('').forEach(function (c) {
        var i = remaining.indexOf(c);
        if (i >= 0) remaining.splice(i, 1);
        else if (have.length + extra.length < Math.max(need, MAX_TILES)) extra.push(c);
      });
    }
    while (have.length + extra.length < need && cand.length) extra.push(cand.shift());
    return shuffle(have.concat(extra));
  }

  /* ---------- the shot ---------- */
  // R (the round) is optional: with it, each made shot so far speeds the bar up a little and shrinks the green a little
  function rampOf(R, L) {
    if (!R || !R.shots) return 0;
    var made = R.shots.filter(Boolean).length, missed = R.shots.length - made;
    return Math.max(0, Math.min(L.rampMax, made - missed));
  }
  function shotParams(p, gold, R) {
    var d = data(p), L = LEVELS[levelOf(p)], ad = d.adapt, ramp = rampOf(R, L), st = d.stage;
    var T = L.T * Math.pow(0.94, ad) * (1 - L.rampT * ramp);
    var g = L.g - 0.02 * ad - L.rampG * ramp - L.stageG * (st - 1);
    T = Math.max(L.Tmin, Math.min(L.T * 1.5, +T.toFixed(3))); g = Math.max(L.gmin, Math.min(L.g + 0.12, +g.toFixed(3)));
    if (gold) return { T: Math.max(L.goldTmin, +(T * L.goldT).toFixed(3)), g: L.goldG, y: L.y - 0.03, gold: true, level: levelOf(p) };
    return { T: T, g: g, y: L.y, gold: false, level: levelOf(p), ramp: ramp, adapt: ad };
  }
  // marker position 0..1 at time t (seconds) for a sweep time T: a bounce back and forth
  function bounce(t, T, start) { var ph = ((t / T) + (start || 0)) % 2; if (ph < 0) ph += 2; return ph < 1 ? ph : 2 - ph; }
  function zoneOf(x, sp) { var dd = Math.abs(x - 0.5); return dd <= sp.g / 2 ? 'green' : dd <= sp.g / 2 + sp.y ? 'yellow' : 'red'; }
  function judge(v, a, sp) {
    var zv = zoneOf(v, sp), za = zoneOf(a, sp);
    if (zv === 'green' && za === 'green') return 'make';
    if (zv !== 'red' && za !== 'red') return 'near';
    return 'miss';
  }
  // after a shot: gentle speed and size changes (never below / above the caps); nothing is taken away
  function shotDone(p, R, made, gold) {
    var d = data(p); d.shots++; if (made) d.makes++; if (gold && made) d.goldMakes++;
    if (!gold) R.shots.push(!!made);
    var s = d.shotRun, ch = null;
    if (gold) return null;
    if (made) { s.make++; s.miss = 0; if (s.make >= 3) { if (d.adapt < ADAPT_MAX) { d.adapt++; ch = 'harder'; } s.make = 0; } }
    else { s.miss++; s.make = 0; if (s.miss >= 2) { if (d.adapt > ADAPT_MIN) { d.adapt--; ch = 'easier'; } s.miss = 0; } }
    return ch;
  }
  function finishRound(p, R) {
    var d = data(p); d.rounds++; R.done = true;
    var made = R.shots.filter(Boolean).length + (R.bonusShot ? 1 : 0);
    return { stars: Math.min(3, 1 + (made >= 2 ? 1 : 0) + (R.bonusShot ? 1 : 0)), made: made };
  }

  // spelling-levels: the ending rule, said aloud on the hinted retry of a stage 9 word (never on a first try).
  var RULES = {
    s: ['hoops_rule_s', 'Just add S.'],
    es: ['hoops_rule_es', 'Add E, S.'],
    ed: ['hoops_rule_ed', 'Just add E, D.'],
    ing: ['hoops_rule_ing', 'Just add I, N, G.'],
    double: ['hoops_rule_double', 'Double the last letter, then add the ending.'],
    drop: ['hoops_rule_drop', 'Drop the E, then add the ending.'],
    y: ['hoops_rule_y', 'Change the Y to I, then add E, D.'],
    ys: ['hoops_rule_ys', 'Change the Y to I, then add E, S.'],
    keep: ['hoops_rule_keep', 'Keep the Y, and just add the ending.']
  };
  function endingHint(o) {
    if (!o || !o.end) return null;
    var r = RULES[o.end.rule]; if (!r) return null;
    var f = clipFiles();
    return { chip: o.end.base + ' + ' + o.end.add, text: r[1], say: f[r[0]] ? { id: r[0], text: r[1] } : { text: r[1] } };
  }

  A.Hoops = { LEVELS: LEVELS, levelOf: levelOf, ADAPT_MIN: ADAPT_MIN, ADAPT_MAX: ADAPT_MAX, STAGES: STAGES, BY: BY, MAXST: MAXST, TOPST: TOPST, playStage: playStage, endingHint: endingHint, SLOTS: SLOTS, PER_SHOT: PER_SHOT, MAX_SHOTS: MAX_SHOTS, BONUS_AT: BONUS_AT, SP0: SP0, LIM: LIM,
    chunks, chunkFocus, chunkCue, spellingCue: spellingCue, data: data, noteFirstTry: noteFirstTry, sessionStart: sessionStart, newRound: newRound, nextWord: nextWord, bonusWord: bonusWord, wordDone: wordDone, roundOver: roundOver,
    bonusEarned: bonusEarned, tiles: tiles, tileCount: tileCount, shotParams: shotParams, bounce: bounce, zoneOf: zoneOf, judge: judge, shotDone: shotDone, finishRound: finishRound,
    wordPart: wordPart, cluePart: cluePart, letterPart: letterPart, youngReader: youngReader, allWords: function () { var o = []; STAGES.forEach(function (s) { if (s) o = o.concat(s.words); }); return o; },
    _rng: function (f) { RNG = f || Math.random; } };
})(window.Arcade || (window.Arcade = {}));
