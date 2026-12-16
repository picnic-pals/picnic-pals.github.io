/* v0.4 extra reading passages (reading_passages_e2). Live in play after the adult read-through.
   See arcade/_plans/passages-e2-review.md. Device voice via {id,text}; do NOT require generate-tts.py. */
(function (A) {
  'use strict';
  var E2 = [
  {
    "id": "p07",
    "title": "The Porch Lantern",
    "kind": "fiction",
    "level": "grade 2-3 stretch (estimated, not formally leveled)",
    "text": "{hero} and Mo hung a paper lantern on the porch. The wind tugged it, and the lantern bumped the railing. Mo ran inside to get tape. While Mo was gone, the lantern slipped and landed in a bush, still glowing. {hero} picked it up and hung it on a hook under the roof. When Mo came back with the tape, the lantern was already safe. \"The wind can't reach it now,\" said {hero}. Mo laughed. \"Then I brought the tape for nothing!\" \"No,\" said {hero}. \"We can use it tomorrow, when we hang the other one.\"",
    "questions": [
      {
        "type": "literal",
        "q": "Where did the lantern land after it slipped?",
        "choices": [
          "in a bush",
          "under the roof",
          "inside the house",
          "on the railing"
        ],
        "answer": 0,
        "evidence": "the lantern slipped and landed in a bush"
      },
      {
        "type": "sequence",
        "q": "What did Mo do first?",
        "choices": [
          "hung the lantern on the hook",
          "hung the other lantern",
          "ran inside to get tape",
          "picked up the lantern"
        ],
        "answer": 2,
        "evidence": "Mo ran inside to get tape"
      },
      {
        "type": "inference",
        "q": "Why did {hero} hang the lantern on a hook under the roof?",
        "choices": [
          "The bush was too dark.",
          "The wind had knocked it down, and the roof would block the wind.",
          "Mo asked for a higher hook.",
          "The hook only works under the roof."
        ],
        "answer": 1,
        "evidence": [
          "The wind tugged it",
          "landed in a bush",
          "The wind can't reach it now"
        ],
        "reasoning": "join the earlier wind problem with the reason {hero} gives after moving it"
      },
      {
        "type": "inference",
        "q": "Why does {hero} say the tape is still useful?",
        "choices": [
          "The lantern is still broken.",
          "Mo likes to carry tape.",
          "They will hang another lantern tomorrow.",
          "The roof needs more tape."
        ],
        "answer": 2,
        "evidence": [
          "Then I brought the tape for nothing",
          "We can use it tomorrow, when we hang the other one"
        ],
        "reasoning": "Mo thinks the tape is wasted, but {hero} already has a next job for it"
      }
    ]
  },
  {
    "id": "p08",
    "title": "A New Green",
    "kind": "fiction",
    "level": "grade 2-3 stretch (estimated, not formally leveled)",
    "text": "Pip wanted to paint the reeds by the pond, but her paint box held only blue and brown. \"I can't paint the green reeds,\" she said. Tully looked at the two colors. \"Try a little blue on the brown,\" he said. Pip mixed a tiny bit of each on a lid. A dark green showed up. She painted the reeds first, then the blue water, then a brown path. Tully grinned. \"You made a new color without a new tube of paint.\"",
    "questions": [
      {
        "type": "literal",
        "q": "Which colors were in Pip's paint box?",
        "choices": [
          "green and blue",
          "blue and brown",
          "red and yellow",
          "only brown"
        ],
        "answer": 1,
        "evidence": "her paint box held only blue and brown"
      },
      {
        "type": "cause_effect",
        "q": "Why did Pip think she could not paint the reeds?",
        "choices": [
          "She did not have green paint.",
          "The pond was too far away.",
          "Tully hid the paint.",
          "The lid was broken."
        ],
        "answer": 0,
        "evidence": "\"I can't paint the green reeds,\" she said"
      },
      {
        "type": "inference",
        "q": "How did the dark green show up?",
        "choices": [
          "Tully bought a new tube.",
          "The sun changed the blue paint.",
          "Pip mixed the blue and brown she already had.",
          "The water in the pond dripped on the lid."
        ],
        "answer": 2,
        "evidence": [
          "Try a little blue on the brown",
          "Pip mixed a tiny bit of each on a lid. A dark green showed up"
        ],
        "reasoning": "connect Tully's idea with what happened when Pip mixed the two colors"
      },
      {
        "type": "vocab",
        "q": "In this story, 'grinned' means Tully...",
        "choices": [
          "looked angry",
          "smiled widely",
          "fell asleep",
          "closed the box"
        ],
        "answer": 1,
        "evidence": "Tully grinned. \"You made a new color"
      }
    ]
  },
  {
    "id": "p09",
    "title": "Why We Have Day and Night",
    "kind": "nonfiction",
    "level": "grade 2-3 stretch (estimated, not formally leveled)",
    "text": "Earth is always spinning. It makes one full spin about every 24 hours. We call that a day. Day and night happen because Earth spins. When a place on Earth is facing toward the sun, it is daytime there. When that place is facing away from the sun, it is nighttime there. As Earth keeps spinning, the same place moves from light into dark and back into light again. Earth does this all year as it also travels around the sun.",
    "questions": [
      {
        "type": "literal",
        "q": "About how long does Earth take to make one full spin?",
        "choices": [
          "one year",
          "24 hours",
          "one season",
          "one hour"
        ],
        "answer": 1,
        "evidence": "It makes one full spin about every 24 hours"
      },
      {
        "type": "cause_effect",
        "q": "When is it nighttime in a place?",
        "choices": [
          "When that place is facing away from the sun.",
          "When Earth stops spinning.",
          "When clouds cover the moon.",
          "When Earth is farther from the sun."
        ],
        "answer": 0,
        "evidence": "When that place is facing away from the sun, it is nighttime there"
      },
      {
        "type": "sequence",
        "q": "What happens as Earth keeps spinning?",
        "choices": [
          "The sun moves to a new star.",
          "Day stays on one side forever.",
          "A place moves from light into dark and back into light.",
          "Night begins only in winter."
        ],
        "answer": 2,
        "evidence": "the same place moves from light into dark and back into light again"
      },
      {
        "type": "inference",
        "q": "If it is daytime where {hero} is, what must be true?",
        "choices": [
          "The moon is closer than the sun.",
          "That place is facing toward the sun.",
          "Earth has stopped for 24 hours.",
          "It is nighttime on the whole planet."
        ],
        "answer": 1,
        "evidence": [
          "When a place on Earth is facing toward the sun, it is daytime there",
          "When that place is facing away from the sun, it is nighttime there"
        ],
        "reasoning": "use the facing-toward rule, and rule out the facing-away case"
      }
    ],
    "source": "Fact-checked against NASA, 'What Is Earth? (Grades K-4)', section 'Why Do We Have Day and Night?' and 'How Does Earth Move?', https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-earth-grades-k-4/ , read Nov 11, 2026: Earth makes a full spin once every 24 hours (a day). Day and night happen as Earth spins. Places facing toward the sun have daytime; places facing away have nighttime."
  },
  {
    "id": "p10",
    "title": "Beaver Dams and Lodges",
    "kind": "nonfiction",
    "level": "grade 2-3 stretch (estimated, not formally leveled)",
    "text": "A beaver dam is a wall of trees, branches, grass, rocks, and mud that a beaver builds across a stream. Beavers cut the trees with their strong front teeth. The dam slows the water and makes a pond. Beavers do not live inside the dam. They build a home called a lodge in the pond. The lodge is made of sticks, rocks, and mud, and its door is under the water. In the lodge, beavers can sleep, raise their young, and hide from animals that hunt them. The pond is also useful to other animals, like birds and fish.",
    "questions": [
      {
        "type": "literal",
        "q": "What do beavers use to cut trees?",
        "choices": [
          "their front teeth",
          "rocks only",
          "the lodge door",
          "bird beaks"
        ],
        "answer": 0,
        "evidence": "Beavers cut the trees with their strong front teeth"
      },
      {
        "type": "vocab",
        "q": "In this text, a 'lodge' is...",
        "choices": [
          "the dam across the stream",
          "the beaver's home in the pond",
          "a kind of fish",
          "a pile of grass only"
        ],
        "answer": 1,
        "evidence": "They build a home called a lodge in the pond"
      },
      {
        "type": "inference",
        "q": "Why is the lodge door under the water?",
        "choices": [
          "So rain can fill the lodge.",
          "So the dam will stay dry.",
          "So animals that hunt beavers cannot walk in easily.",
          "So fish can live in the lodge."
        ],
        "answer": 2,
        "evidence": [
          "its door is under the water",
          "hide from animals that hunt them"
        ],
        "reasoning": "the underwater door is part of staying hidden from hunters"
      },
      {
        "type": "cause_effect",
        "q": "What happens when a beaver dam slows a stream?",
        "choices": [
          "The stream dries up at once.",
          "A pond forms.",
          "The lodge moves onto land.",
          "Birds can no longer visit."
        ],
        "answer": 1,
        "evidence": "The dam slows the water and makes a pond"
      }
    ],
    "source": "Fact-checked against U.S. National Park Service, 'Build a Beaver Dam', https://www.nps.gov/articles/buildabeaverdam.htm , read Nov 11, 2026: A dam of logs, branches, grass, rocks, and mud slows or blocks a stream and makes a pond. Beavers cut trees with their front teeth. They do not live in the dam. They build a lodge in the pond, with an underwater entrance, to stay safe from predators. The pond also helps other wetland animals, including birds and fish."
  },
  {
    "id": "p11",
    "title": "Why We Have Seasons",
    "kind": "nonfiction",
    "level": "grade 2-3 stretch (estimated, not formally leveled)",
    "text": "Earth is tilted as it travels around the Sun. That tilt is why we have seasons. When the North Pole tilts toward the Sun, the northern half of Earth gets more direct sunlight, and it is summer there. When the North Pole tilts away from the Sun, the northern half gets less direct sunlight, and it is winter there. Some people think summer comes because Earth is closer to the Sun, but that is not the reason. Earth's path is a little lopsided, and Earth is actually closer to the Sun in January, when it is winter in the north.",
    "questions": [
      {
        "type": "literal",
        "q": "What does the text say is the reason for seasons?",
        "choices": [
          "Earth's tilt as it travels around the Sun",
          "Clouds that block the Moon",
          "Earth stopping its spin",
          "The Sun moving closer in July"
        ],
        "answer": 0,
        "evidence": "Earth is tilted as it travels around the Sun. That tilt is why we have seasons"
      },
      {
        "type": "cause_effect",
        "q": "When is it summer in the northern half of Earth?",
        "choices": [
          "When Earth is closest to the Sun",
          "When the North Pole tilts toward the Sun",
          "When the North Pole tilts away from the Sun",
          "When January begins"
        ],
        "answer": 1,
        "evidence": "When the North Pole tilts toward the Sun, the northern half of Earth gets more direct sunlight, and it is summer there"
      },
      {
        "type": "vocab",
        "q": "In this text, 'lopsided' describes Earth's path as...",
        "choices": [
          "perfectly round",
          "a little uneven, not a perfect circle",
          "straight like a line",
          "too small to measure"
        ],
        "answer": 1,
        "evidence": "Earth's path is a little lopsided"
      },
      {
        "type": "inference",
        "q": "Why is being closer to the Sun not what makes summer in the north?",
        "choices": [
          "The Sun is colder in January.",
          "Earth does not travel around the Sun.",
          "Earth is closer to the Sun in January, when it is winter in the north.",
          "The North Pole never tilts."
        ],
        "answer": 2,
        "evidence": [
          "Some people think summer comes because Earth is closer to the Sun, but that is not the reason",
          "Earth is actually closer to the Sun in January, when it is winter in the north"
        ],
        "reasoning": "the closeness happens during northern winter, so closeness cannot be what causes summer"
      }
    ],
    "source": "Fact-checked against NASA Space Place, 'What Causes the Seasons?', https://spaceplace.nasa.gov/seasons/en/ , read Nov 11, 2026: Earth's tilted axis causes the seasons, not its changing distance from the Sun. When the North Pole tilts toward the Sun it is summer in the Northern Hemisphere; when it tilts away it is winter there. Earth's orbit is slightly lopsided, and in the Northern Hemisphere winter happens when Earth is closest to the Sun, so distance is not the cause."
  },
  /* 12/14 questions-1214: twelve more passages (p12-p23): six fiction, six nonfiction. Common-knowledge facts; an adult read-through is recommended. */
  {
    "id": "p12",
    "title": "The Snow Fort",
    "kind": "fiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "{hero} and Mo built a snow fort in the yard. They stacked big blocks of snow and packed them down with their mittens. Then the front wall fell over with a soft thump. Mo groaned. {hero} had an idea. \"Let us wet the snow a little,\" said {hero}. \"Wet snow sticks together.\" They rebuilt the wall with wet snow, and this time it stayed up. They cheered and went inside for hot cocoa.",
    "questions": [
      {
        "type": "literal",
        "q": "What did {hero} and Mo build?",
        "choices": [
          "a snow fort",
          "a sand castle",
          "a tree house"
        ],
        "answer": 0,
        "evidence": "{hero} and Mo built a snow fort in the yard."
      },
      {
        "type": "sequence",
        "q": "What happened right after the wall fell over?",
        "choices": [
          "They went inside for cocoa.",
          "{hero} had an idea.",
          "They stacked the snow blocks."
        ],
        "answer": 1,
        "evidence": "{hero} had an idea."
      },
      {
        "type": "inference",
        "q": "Why did the second wall stay up?",
        "choices": [
          "The snow was wet, so it stuck together.",
          "The snow was very cold.",
          "Mo pushed on it hard."
        ],
        "answer": 0,
        "evidence": "Wet snow sticks together."
      },
      {
        "type": "vocab",
        "q": "Mo 'groaned'. Groaned means…",
        "choices": [
          "made a sad sound",
          "sang a happy song",
          "fell asleep"
        ],
        "answer": 0,
        "evidence": "Mo groaned."
      }
    ]
  },
  {
    "id": "p13",
    "title": "The Library Card",
    "kind": "fiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "Today was the day {hero} got a library card. The librarian typed a name into the computer and handed over a shiny card. \"You can borrow five books,\" she said. {hero} walked slowly up and down the shelves. There were books about space, books about dogs, and books about trains. At last {hero} picked a book about a brave little tugboat. \"I will bring it back in two weeks,\" said {hero}, and held the card tight all the way home.",
    "questions": [
      {
        "type": "literal",
        "q": "How many books can {hero} borrow?",
        "choices": [
          "five",
          "two",
          "ten"
        ],
        "answer": 0,
        "evidence": "You can borrow five books"
      },
      {
        "type": "sequence",
        "q": "What did {hero} do right after getting the card?",
        "choices": [
          "walked up and down the shelves",
          "went home",
          "typed a name"
        ],
        "answer": 0,
        "evidence": "{hero} walked slowly up and down the shelves."
      },
      {
        "type": "inference",
        "q": "How does {hero} feel about the card?",
        "choices": [
          "proud and excited",
          "bored and sleepy",
          "scared"
        ],
        "answer": 0,
        "evidence": "held the card tight all the way home"
      },
      {
        "type": "vocab",
        "q": "The book was about a 'brave' tugboat. Brave means…",
        "choices": [
          "not afraid",
          "very slow",
          "very loud"
        ],
        "answer": 0,
        "evidence": "a brave little tugboat"
      }
    ]
  },
  {
    "id": "p14",
    "title": "Picnic Under the Table",
    "kind": "fiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "Mo and {hero} planned a picnic at the park. But in the morning, gray clouds covered the sky and rain tapped on the window. Mo frowned. \"No picnic,\" said Mo. {hero} thought for a moment. Then {hero} spread a blanket on the living room floor, put a pillow on each corner, and set the sandwiches under the big table. \"A picnic cave!\" said Mo. They ate their lunch while the rain kept tapping outside.",
    "questions": [
      {
        "type": "literal",
        "q": "Where did they eat their picnic?",
        "choices": [
          "under the table in the living room",
          "at the park",
          "in the car"
        ],
        "answer": 0,
        "evidence": "set the sandwiches under the big table"
      },
      {
        "type": "sequence",
        "q": "What did {hero} do after thinking for a moment?",
        "choices": [
          "spread a blanket on the floor",
          "went to the park",
          "called a friend"
        ],
        "answer": 0,
        "evidence": "{hero} spread a blanket on the living room floor"
      },
      {
        "type": "inference",
        "q": "Why did they not go to the park?",
        "choices": [
          "It was raining.",
          "It was too hot.",
          "The park was closed for the night."
        ],
        "answer": 0,
        "evidence": "rain tapped on the window"
      },
      {
        "type": "vocab",
        "q": "Mo 'frowned'. Frowned means…",
        "choices": [
          "looked unhappy",
          "looked sleepy",
          "looked surprised"
        ],
        "answer": 0,
        "evidence": "Mo frowned."
      }
    ]
  },
  {
    "id": "p15",
    "title": "The Wobbly Tooth",
    "kind": "fiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "{hero} had a wobbly tooth. It wiggled when {hero} touched it with a tongue. At breakfast, {hero} bit into a crunchy apple slice, and out popped the tooth! It landed on the plate with a tiny click. {hero} held it up and smiled a big gap-toothed smile. \"Now I can tuck it under my pillow,\" said {hero}. Mo said, \"Maybe the tooth fairy will leave a surprise.\" That night {hero} fell asleep with a happy grin.",
    "questions": [
      {
        "type": "literal",
        "q": "What was wobbly?",
        "choices": [
          "a tooth",
          "a chair",
          "a wheel"
        ],
        "answer": 0,
        "evidence": "{hero} had a wobbly tooth."
      },
      {
        "type": "sequence",
        "q": "What happened right after {hero} bit the apple slice?",
        "choices": [
          "The tooth popped out.",
          "{hero} went to bed.",
          "{hero} brushed teeth."
        ],
        "answer": 0,
        "evidence": "out popped the tooth"
      },
      {
        "type": "inference",
        "q": "Why did {hero} smile a big smile?",
        "choices": [
          "{hero} was excited about the tooth.",
          "{hero} was in trouble.",
          "{hero} was cold."
        ],
        "answer": 0,
        "evidence": "smiled a big gap-toothed smile"
      },
      {
        "type": "vocab",
        "q": "The apple slice was 'crunchy'. Crunchy means…",
        "choices": [
          "it makes a snapping sound when you bite it",
          "it is soft like jelly",
          "it is very hot"
        ],
        "answer": 0,
        "evidence": "a crunchy apple slice"
      }
    ]
  },
  {
    "id": "p16",
    "title": "Mo Learns to Whistle",
    "kind": "fiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "Mo wanted to learn how to whistle. Mo puckered both lips and blew, but only air came out. \"Whoosh,\" said the air. Mo tried again the next day, and the next. {hero} gave a tip: \"Make your lips small, like you are sipping from a straw.\" Mo tried the tip. Out came a thin, wobbly tweet. Mo grinned. By the end of the week Mo could whistle a whole tune.",
    "questions": [
      {
        "type": "literal",
        "q": "What did Mo want to learn?",
        "choices": [
          "how to whistle",
          "how to swim",
          "how to skate"
        ],
        "answer": 0,
        "evidence": "Mo wanted to learn how to whistle."
      },
      {
        "type": "sequence",
        "q": "What did Mo do right after hearing the tip?",
        "choices": [
          "tried the tip",
          "gave up",
          "went to sleep"
        ],
        "answer": 0,
        "evidence": "Mo tried the tip."
      },
      {
        "type": "inference",
        "q": "Why did Mo keep trying?",
        "choices": [
          "Mo wanted to get better at whistling.",
          "Mo was told to.",
          "Mo was hungry."
        ],
        "answer": 0,
        "evidence": "Mo tried again the next day, and the next."
      },
      {
        "type": "vocab",
        "q": "Mo 'puckered' both lips. Puckered means…",
        "choices": [
          "squeezed together",
          "licked",
          "painted"
        ],
        "answer": 0,
        "evidence": "Mo puckered both lips"
      }
    ]
  },
  {
    "id": "p17",
    "title": "The Night Walk",
    "kind": "fiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "After dinner, {hero} and Mo took a night walk with a flashlight. The streetlights glowed yellow and the sky was dark blue. Something rustled in the bushes. Mo froze. {hero} shined the flashlight and saw two shiny eyes. It was only a little rabbit! The rabbit blinked, then hopped away into the dark. Mo let out a big breath. \"That was a good surprise,\" said Mo.",
    "questions": [
      {
        "type": "literal",
        "q": "What did {hero} and Mo take with them on their walk?",
        "choices": [
          "a flashlight",
          "a kite",
          "an umbrella"
        ],
        "answer": 0,
        "evidence": "took a night walk with a flashlight"
      },
      {
        "type": "sequence",
        "q": "What happened after something rustled in the bushes?",
        "choices": [
          "Mo froze.",
          "The rabbit hopped away.",
          "They ate dinner."
        ],
        "answer": 0,
        "evidence": "Mo froze."
      },
      {
        "type": "inference",
        "q": "Why did Mo let out a big breath?",
        "choices": [
          "Mo was relieved it was only a rabbit.",
          "Mo was tired of walking.",
          "Mo wanted to sing."
        ],
        "answer": 0,
        "evidence": "It was only a little rabbit!"
      },
      {
        "type": "vocab",
        "q": "The bushes 'rustled'. Rustled means…",
        "choices": [
          "made a soft rubbing sound",
          "got very wet",
          "turned bright red"
        ],
        "answer": 0,
        "evidence": "Something rustled in the bushes."
      }
    ]
  },
  {
    "id": "p18",
    "title": "Penguins",
    "kind": "nonfiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "Penguins are birds, but they cannot fly. Their wings are short and stiff like flippers, and they use them to swim. A penguin can zoom through the water to catch fish. On land, many penguins walk with a waddle. Some penguins live where it is very cold. To stay warm, they stand close together in a big huddle. The penguins in the middle are warmest, so they take turns moving to the outside.",
    "questions": [
      {
        "type": "literal",
        "q": "What do penguins use their flippers for?",
        "choices": [
          "to swim",
          "to fly",
          "to dig"
        ],
        "answer": 0,
        "evidence": "they use them to swim"
      },
      {
        "type": "sequence",
        "q": "Why do penguins take turns in the huddle?",
        "choices": [
          "so each one gets a turn in the warm middle",
          "so they can catch fish",
          "so they can fly"
        ],
        "answer": 0,
        "evidence": "The penguins in the middle are warmest, so they take turns"
      },
      {
        "type": "inference",
        "q": "Why do penguins stand close together?",
        "choices": [
          "to stay warm",
          "to play a game",
          "to find the sun"
        ],
        "answer": 0,
        "evidence": "To stay warm, they stand close together"
      },
      {
        "type": "vocab",
        "q": "Penguins 'waddle'. Waddle means…",
        "choices": [
          "walk with short steps, swaying side to side",
          "fly very fast",
          "dig a hole"
        ],
        "answer": 0,
        "evidence": "many penguins walk with a waddle"
      }
    ],
    "source": "Standard facts about penguins (flightless birds with flipper-like wings; some species huddle to keep warm). Adult read-through recommended before release."
  },
  {
    "id": "p19",
    "title": "Why We See a Rainbow",
    "kind": "nonfiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "A rainbow appears when sunlight shines through raindrops. The drops bend the light and split it into many colors. You see red on the outside edge and violet on the inside edge, with orange, yellow, green and blue in between. To see a rainbow, the sun has to be behind you and the rain in front of you. Rainbows often show up after a shower, when the sun peeks out from behind the clouds.",
    "questions": [
      {
        "type": "literal",
        "q": "What two things make a rainbow?",
        "choices": [
          "sunlight and raindrops",
          "snow and wind",
          "moonlight and clouds"
        ],
        "answer": 0,
        "evidence": "sunlight shines through raindrops"
      },
      {
        "type": "sequence",
        "q": "When do rainbows often show up?",
        "choices": [
          "after a shower, when the sun comes out",
          "in the middle of the night",
          "before any clouds appear"
        ],
        "answer": 0,
        "evidence": "after a shower, when the sun peeks out"
      },
      {
        "type": "inference",
        "q": "Where should the sun be if you want to see a rainbow?",
        "choices": [
          "behind you",
          "in front of you",
          "under you"
        ],
        "answer": 0,
        "evidence": "the sun has to be behind you"
      },
      {
        "type": "vocab",
        "q": "The drops 'bend' the light. Bend means…",
        "choices": [
          "change its direction a little",
          "stop it",
          "make it louder"
        ],
        "answer": 0,
        "evidence": "The drops bend the light"
      }
    ],
    "source": "Standard facts (primary rainbow: red on the outer edge, violet on the inner edge; sun behind the observer). Adult read-through recommended before release."
  },
  {
    "id": "p20",
    "title": "The Water Cycle",
    "kind": "nonfiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "The water on Earth moves in a big circle. The sun warms water in oceans, lakes and puddles. The water rises into the air as a gas that we cannot see. High up, the air is cold. The gas cools and turns into tiny drops that gather into clouds. When the drops get big and heavy, they fall as rain or snow. The water runs into streams and rivers and flows back to the ocean, and the circle starts again.",
    "questions": [
      {
        "type": "literal",
        "q": "What warms the water in oceans and lakes?",
        "choices": [
          "the sun",
          "the wind",
          "the moon"
        ],
        "answer": 0,
        "evidence": "The sun warms water in oceans, lakes and puddles."
      },
      {
        "type": "sequence",
        "q": "What happens just before the water falls as rain?",
        "choices": [
          "tiny drops gather into clouds",
          "the water runs into a river",
          "the sun goes out"
        ],
        "answer": 0,
        "evidence": "turns into tiny drops that gather into clouds"
      },
      {
        "type": "inference",
        "q": "Why do the clouds form up high?",
        "choices": [
          "The air up high is cold.",
          "The air up high is hot.",
          "There is no air up high."
        ],
        "answer": 0,
        "evidence": "High up, the air is cold."
      },
      {
        "type": "vocab",
        "q": "The water goes in a 'circle'. In this story a circle means…",
        "choices": [
          "it keeps going around and starts again",
          "it stops forever",
          "it breaks into pieces"
        ],
        "answer": 0,
        "evidence": "the circle starts again"
      }
    ],
    "source": "Standard water-cycle facts (evaporation, condensation, precipitation, runoff). Adult read-through recommended before release."
  },
  {
    "id": "p21",
    "title": "Ants at Work",
    "kind": "nonfiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "Ants live together in big groups called colonies. Each ant has a job. Some ants look for food, some take care of the young ants, and some guard the nest. When a food-finding ant discovers a crumb, it leaves a scent trail on the ground. Other ants smell the trail and follow it to the food. Ants are strong for their size. One ant can carry a crumb many times heavier than itself.",
    "questions": [
      {
        "type": "literal",
        "q": "What is a group of ants called?",
        "choices": [
          "a colony",
          "a herd",
          "a flock"
        ],
        "answer": 0,
        "evidence": "big groups called colonies"
      },
      {
        "type": "sequence",
        "q": "What does a food-finding ant do after it discovers a crumb?",
        "choices": [
          "It leaves a scent trail.",
          "It guards the nest.",
          "It takes care of the young ants."
        ],
        "answer": 0,
        "evidence": "it leaves a scent trail on the ground"
      },
      {
        "type": "inference",
        "q": "How do the other ants know where the food is?",
        "choices": [
          "They smell the trail.",
          "They hear a loud sound.",
          "They see a sign."
        ],
        "answer": 0,
        "evidence": "Other ants smell the trail and follow it"
      },
      {
        "type": "vocab",
        "q": "Ants 'guard' the nest. Guard means…",
        "choices": [
          "keep it safe",
          "paint it",
          "move it"
        ],
        "answer": 0,
        "evidence": "some guard the nest"
      }
    ],
    "source": "Standard ant facts (colonies, division of labor, pheromone trails, carrying many times body weight). Adult read-through recommended before release."
  },
  {
    "id": "p22",
    "title": "Owls at Night",
    "kind": "nonfiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "Most owls sleep during the day and hunt at night. Their big eyes help them see in the dark. An owl can turn its head almost all the way around to look behind it, but it cannot move its eyes much. Soft feathers help an owl fly without making a sound. A mouse in the grass does not hear it coming. Owls hoot to talk to each other in the dark.",
    "questions": [
      {
        "type": "literal",
        "q": "When do most owls hunt?",
        "choices": [
          "at night",
          "in the morning",
          "at noon"
        ],
        "answer": 0,
        "evidence": "Most owls sleep during the day and hunt at night."
      },
      {
        "type": "sequence",
        "q": "Which happens during the day for most owls?",
        "choices": [
          "they sleep",
          "they hunt",
          "they hoot to the moon"
        ],
        "answer": 0,
        "evidence": "Most owls sleep during the day"
      },
      {
        "type": "inference",
        "q": "Why does a mouse not hear an owl coming?",
        "choices": [
          "The owl has soft feathers and flies silently.",
          "The owl is very small.",
          "The owl is far away."
        ],
        "answer": 0,
        "evidence": "Soft feathers help an owl fly without making a sound."
      },
      {
        "type": "vocab",
        "q": "An owl 'hunts'. Hunts means…",
        "choices": [
          "looks for food to catch",
          "takes a nap",
          "builds a house"
        ],
        "answer": 0,
        "evidence": "sleep during the day and hunt at night"
      }
    ],
    "source": "Standard owl facts (mostly nocturnal, large eyes fixed in sockets so they turn their heads, silent flight from soft feather edges). Adult read-through recommended before release."
  },
  {
    "id": "p23",
    "title": "Seeds on the Move",
    "kind": "nonfiction",
    "level": "grade 1-2 (estimated, not formally leveled)",
    "text": "A plant cannot walk, so its seeds need a way to travel. Some seeds, like dandelion seeds, have tiny fluffy parts that catch the wind and float far away. Some seeds, like burrs, have little hooks that stick to the fur of animals and ride along. Other seeds are inside a juicy fruit. When an animal eats the fruit, the seeds drop to the ground later in a new spot. Then a new plant can grow there.",
    "questions": [
      {
        "type": "literal",
        "q": "What do burrs have that sticks to animal fur?",
        "choices": [
          "little hooks",
          "bright colors",
          "sweet juice"
        ],
        "answer": 0,
        "evidence": "little hooks that stick to the fur of animals"
      },
      {
        "type": "sequence",
        "q": "What happens after an animal eats a fruit?",
        "choices": [
          "the seeds drop to the ground later",
          "the plant walks away",
          "the seed turns into a rock"
        ],
        "answer": 0,
        "evidence": "the seeds drop to the ground later in a new spot"
      },
      {
        "type": "inference",
        "q": "Why do dandelion seeds float far away?",
        "choices": [
          "They are fluffy and catch the wind.",
          "They are very heavy.",
          "They have wheels."
        ],
        "answer": 0,
        "evidence": "tiny fluffy parts that catch the wind"
      },
      {
        "type": "vocab",
        "q": "Seeds 'travel'. Travel means…",
        "choices": [
          "move from place to place",
          "stay in one place",
          "get smaller"
        ],
        "answer": 0,
        "evidence": "its seeds need a way to travel"
      }
    ],
    "source": "Standard seed-dispersal facts (wind, animal fur, eaten fruit). Adult read-through recommended before release."
  }
];

  function live() {
    if (A.PassagesE2 && A.PassagesE2.live === true) return true;
    try {
      if (A.Store && A.Store.settings && A.Store.settings.passagesE2) return true;
      if (typeof location !== 'undefined' && /(?:\?|&)e2=1\b/.test(location.search)) return true;
    } catch (e) {}
    return false;
  }

  A.PassagesE2 = {
    live: true,
    ALL: E2,
    isLive: live,
    byId: function (id) { return E2.filter(function (p) { return p.id === id; })[0] || null; }
  };
})(window.Arcade);
