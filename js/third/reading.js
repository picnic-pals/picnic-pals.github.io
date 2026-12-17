(function(A){
  'use strict';
  function lesson(id,name,standard,teach,items){
    A.ThirdUnits.push({id,subject:'Reading',name,standard,teach,count:items.length,generate(i){
      const [text,answer,x,y,why,model='']=items[i];
      return {text,answer,choices:[answer,x,y],why,model};
    }});
  }
  const kite='A tail for Blue\n\n1. Jo ran across the field, but her blue kite spun down like a falling leaf.\n2. “Too much wind,” she sighed. Eli pointed to a steady yellow kite with a long tail.\n3. Jo tied strips of cloth to her kite. This time it floated above the trees.\n4. When a younger child’s kite spun, Jo handed him her last ribbon.';
  const trail='The trail bell\n\n1. After the storm, a branch covered the trail sign. Mira knew the path, so she walked past it.\n2. At the creek she heard a bicycle bell. Two visitors were riding in circles.\n3. Mira led them to the fork. Together they lifted the branch.\n4. For the rest of summer Mira checked the signs on every walk.';
  const seeds='Traveling seeds\n\nWind\nA maple seed has a thin wing. As the seed falls, it spins. The spinning slows its fall, giving the wind more time to carry it away.\n\nFur\nA burr has tiny hooks that catch on fur. A fox may carry it a long way before it drops.\n\nSpace\nFar from the parent plant, a new plant may have more room and light.';
  const water='Where rain goes\n\nA. On the paved schoolyard, rain rushed into a drain.\nB. Students replaced a strip of pavement with a sunken garden. The low ground collected rain. Water slowly soaked into the soil.\nC. During the next shower, less water flowed into the drain.\n\nGlossary • paved means covered with a hard surface.';
  const poem='Morning train\n\nMy spoon taps twice against the bowl.\nThe kitchen clock ticks out the time.\n\nThe train wakes up beyond the hill.\nIts whistle threads the sky like twine.';
  const play='The last seat\n\n[The bus stops. Ren puts a bag on the empty seat.]\nAda: My brother needs a seat.\nRen: [lifting the bag] It can ride on my lap.\nAda: Thanks! [waves her brother over]';
  const fable='Squirrel hid a pile of acorns under a bare tree. “I will remember,” he said. Mouse marked her hiding spot with three stones. Snow erased every footprint. Mouse found her stones and shared her food. Next fall Squirrel brought a basket of stones.';
  lesson('story','Story detectives','RL.3.1–3','Notice what a character does before and after the problem. Use a sentence from the story to support your thinking.',[
    ['Why did Jo add cloth?','To help the kite fly steadily','To change its color','To make the wind stop','She saw that the steady kite had a tail.',kite],
    ['Which part best shows Jo sharing what she learned?','Part 4','Part 1','Part 2','Jo gives another flyer material for a tail.',kite],
    ['How does Mira change?','She starts thinking about people new to the path.','She decides to stay indoors.','She becomes afraid of bicycles.','Compare her first walk with her later sign checks.',trail],
    ['Which part shows why the hidden sign mattered?','Part 2','Part 3','Part 4','Visitors riding in circles had trouble finding their way.',trail],
    ['What lesson fits the fable?','Plan ahead for changes.','Never share a meal.','Always avoid snow.','Squirrel learns to mark a spot before snow comes.',fable],
    ['What shows Squirrel learned from Mouse?','He brings stones next fall.','He hides acorns.','Snow covers the tracks.','His last action copies her successful plan.',fable]
  ]);
  lesson('craft','Poetry and plays','RL.3.4–6','A stanza groups lines of poetry. Stage directions show actions. Compare your own ideas with a character’s view.',[
    ['What does “the train wakes up” suggest?','The train starts moving or making sound.','The train slept in a bed.','The clock has stopped.','The writer describes a machine as if it were alive.',poem],
    ['How does the second stanza build on the first?','It moves from kitchen sounds to sounds outside.','It lists foods.','It explains a recipe.','Follow the spoon and clock to the whistle.',poem],
    ['Which words tell an actor what to do?','[lifting the bag]','Thanks!','My brother needs a seat.','Brackets describe action rather than speech.',play],
    ['Jo thinks there is too much wind. Which other view has evidence?','The kite needs a tail.','The kite needs paint.','Jo should run indoors.','The yellow kite flies steadily in the same wind.',kite]
  ]);
  lesson('compareStories','Compare stories and pictures','RL.3.7, 9','Look for a shared theme, then compare the events. Ask what a picture adds to the words.',[
    ['What do both stories show?','A child learns how to help others.','A race ends in a tie.','Friends build new bicycles.','Jo shares a ribbon and Mira checks signs.',kite+'\n\n'+trail],
    ['How are the problems different?','One involves flight, the other directions.','Both involve lost pets.','Neither is solved.','Look at the first part of each story.',kite+'\n\n'+trail],
    ['What does the sketch add to “The kite flew”?','It shows the kite above the trees.','It gives the exact wind speed.','It explains who made the kite.','The kite is drawn higher than the trees.','The kite flew.\n       🪁\n🌲 🌳 🌲']
  ]);
  lesson('info','Main ideas and evidence','RI.3.1–4','Ask what most of the details explain. A supporting detail tells how or why. Use nearby sentences to define a word.',[
    ['What is the main idea?','Seeds travel in different ways.','All seeds have wings.','Foxes only eat seeds.','The wind and fur sections show two ways to travel.',seeds],
    ['What gives the wind longer to move the seed?','Spinning slows its fall.','A fox picks it up.','It grows larger.','Look for a cause in the Wind section.',seeds],
    ['What does “catch” mean here?','Stick to','Run after','Throw','Tiny hooks hold onto fur.',seeds],
    ['Which section reports a result of the change?','C','A','B','Less water enters the drain after the garden is built.',water],
    ['Why did the garden collect rain?','It was lower than the yard.','The students blocked the clouds.','The soil was paved.','The words low ground explain sunken.',water]
  ]);
  const second='A second school put a large barrel under a roof pipe. Rain filled the barrel instead of rushing to a drain. Students used the water for flowers.';
  lesson('sources','Read across sources','RI.3.5–9','Headings help you find facts. Check what a diagram adds. Compare how two authors explain a shared topic.',[
    ['Where would you look for a definition of paved?','Glossary','Section C','Title','A glossary explains special words.',water],
    ['Which statement is the author’s observation?','Less rain entered the drain.','Gardening is the most fun.','Every yard should have a pond.','Section C reports a change that could be observed.',water],
    ['Which phrase signals when the result was observed?','During the next shower','On the paved schoolyard','a sunken garden','The phrase places the result after the change.',water],
    ['How do both schools slow runoff?','They collect rain before it reaches a drain.','They both use barrels.','They both remove a roof.','The garden and barrel hold water in different ways.',water+'\n\n'+second],
    ['Where does the water go just before the barrel?','Through a pipe','Into the flowers','Into the ground','Follow the arrows in order.',second+'\n\nRoof → pipe → barrel → flowers']
  ]);
  lesson('decode','Word parts and syllables','RF.3.3, L.3.4','Find a base word, then read the beginning and ending. Check that the meaning fits the sentence.',[
    ['What does rebuild mean?','Build again','Stop building','Someone who builds','The prefix re- means again.'],
    ['Which part of careless means without?','less','care','car','The suffix -less means without.'],
    ['How many spoken syllables are in fantastic?','3','2','4','Clap fan • tas • tic.'],
    ['Which word ends in the sound heard at the end of station?','action','actor','active','The letters -tion often say shun.'],
    ['Which word is spelled correctly?','enough','enuf','enouf','The gh in enough sounds like f.'],
    ['A portable lamp can be …','carried','eaten','heard','The root port can mean carry.']
  ]);
  lesson('grammar','Sentence workshop','L.3.1–3','Match subjects with verbs. Check time words, capitals, punctuation and spelling before you publish.',[
    ['Yesterday the geese ___ south.','flew','fly','flies','Yesterday calls for the past form of fly.'],
    ['Which sentence agrees?','The leaves fall.','The leaves falls.','The leaf fall.','Leaves is plural. Use fall.'],
    ['Which word tells how Jo ran? “Jo ran quickly.”','quickly','Jo','ran','An adverb can describe how an action happens.'],
    ['Which shows a tail belonging to one fox?', 'the fox’s tail','the foxes tail','the foxs tail','Add apostrophe and s to fox.'],
    ['Choose the correctly punctuated dialogue.','“Hi,” said Jo.','“Hi” said Jo','Hi, said Jo.','Put quotation marks around speech and a comma inside.'],
    ['Which joins ideas with a reason?','We left because it rained.','We left and it rained.','We left before it rained.','Because explains why.'],
    ['Which is a title with correct capitals?','The Long Walk','the Long walk','The long Walk','Capitalize the first word and important words.']
  ]);
  lesson('vocab','Meaning in context','L.3.4–6','Try another word in the sentence. Consider how strong it sounds and whether it is literal.',[
    ['The crowd was silent. Nobody made a sound. Silent means …','quiet','cheerful','large','The next sentence gives a clue.'],
    ['Which means moving fastest?','sprint','stroll','walk','A sprint is a very fast run.'],
    ['“Keep an eye on the soup” means …','watch it','add a spoon','close your eyes','This phrase asks someone to pay attention.'],
    ['Choose a science word for water changing into vapor.','evaporation','addition','shadow','Evaporation turns liquid water into gas.'],
    ['Which makes the action more precise? “The mouse ___ past the cat without a sound.”','crept','crashed','shouted','Crept suggests slow, quiet movement.']
  ]);
  lesson('edit','Edit a field journal','L.3.1–3','Read your sentence aloud. Choose the right form of each word, then check punctuation and spelling.',[
    ['What kind of noun is courage?','An idea or quality','A place','A person','Courage names something you can feel but cannot touch.'],
    ['Which word can replace “the campers” in “The campers sang”?','They','She','It','A plural noun needs a plural pronoun.'],
    ['Which compares all three hills?','the tallest hill','the taller hill','a tall hill','Use the superlative to compare three or more.'],
    ['Which belongs in a mailing address?','Hinsdale, IL','Hinsdale IL,','Hinsdale. IL','A comma separates a city and its state.'],
    ['Which spells the past of hop?','hopped','hoped','hopping','Double p before adding ed to keep the vowel short.'],
    ['Which ending makes two or more babies?','ies in babies','ys in babys','es in babyes','Change the y after a consonant to i and add es.'],
    ['Which is most appropriate in a letter to the principal?','Could we visit the garden?','Yo, garden time!','Gimme the garden.','Match your language to the audience.']
  ]);
  A.ThirdProjects=[
    ['Compare two chapters','RL.3.5, 9','Read two stories by the same author about the same character. Draw a chart of the settings, events and themes. Explain how a later chapter builds on an earlier one.','','Ask for a specific example from each story and one similarity and difference.'],
    ['Record a reading','SL.3.5, W.3.6','With a grown-up, type a paragraph about a favorite place. Add a picture. If permitted, use a local recorder to read the paragraph and play it back together. Keep it private.','','Check whether the picture helps, the voice is clear and the reading uses meaningful pauses. No upload is needed.'],

    ['Read aloud','RF.3.4, RL.3.10, RI.3.10','Read this selection to a partner. Pause at punctuation. Reread a tricky line and explain it. Then choose a longer story and article from your library.',kite,'Listen for accurate words, expression, self-correction and a retelling in the reader’s own words.'],
    ['Opinion letter','W.3.1, W.3.4–6','Should our school plant a rain garden? Write a letter with an opinion and two reasons. Ask a friend for feedback, revise and type your final version.',water,'Look for an opinion, linked reasons, a conclusion and a change after feedback.'],
    ['Research notebook','W.3.2, W.3.7–8','Compare these two schools. Take notes under water collection and water use. Write a short report with a heading and list both sources.',water+'\n\nSchool barrel report\n'+second,'Check facts against both sources. Look for grouped ideas, linking words and a conclusion.'],
    ['Narrative journal','W.3.3, W.3.10','Write a new ending from Eli’s point of view. Add dialogue, feelings and time words. Revisit it tomorrow and read the revised ending aloud.',kite,'Check for a clear beginning, events in order, vivid details and a closing thought.'],
    ['Partner circle','SL.3.1–3','Have a partner read the text aloud. Take turns explaining the main idea. Ask a follow-up question, paraphrase the answer and name a detail that supports it.',seeds,'Listen for turn-taking, a relevant question, a response and evidence from the speaker.'],
    ['Mini presentation','SL.3.4–6','Draw the two ways seeds travel. Explain the picture to a partner, then present it in complete sentences as if speaking to your class.',seeds,'Listen for clear pace, organized facts and a visual that helps the audience.'],
    ['Measure a collection','3.MD.3–4','Measure five pencils to the nearest quarter inch. Draw a line plot, one dot per pencil. Make a bar chart of class votes using a key of two votes per square.','','Check the ruler starts at zero, intervals are equal, all five dots appear and the chart uses its key.'],
    ['Build two parks','3.MD.8, 3.G.1','Draw two different rectangles with area 12 square units. Label both perimeters. Draw a quadrilateral that is neither a rectangle nor a rhombus.','','A 3 by 4 park has perimeter 14. A 2 by 6 park has perimeter 16. Check four straight sides on the last drawing.']
  ];
})(window.Arcade);
