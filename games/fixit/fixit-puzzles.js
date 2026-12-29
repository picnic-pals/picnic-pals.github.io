/* Fix-It Shop 2.0 — Progressive Puzzle Engine (Preschool through Grade 3).
   Pure deterministic module (works in browser and Node vm for programmatic solvability audits).
   Provides 25+ distinct, verified-solvable variations per new mode:
   - bridge (Repair the Bridge)
   - gears  (Gear Trouble)
   - power  (Picnic Power)
   - rescue (Wagon Rescue)
   Plus upgraded multi-tier Bench Plan (plan) and Wagon Check (wagon). */
(function (root) {
  'use strict';
  var A = root.Arcade = root.Arcade || {};

  var TIERS = [
    { id: 'preschool', label: 'Preschool', shortLabel: 'Pre-K', difficulty: 1, focus: 'Matching, shapes, and simple cause and effect' },
    { id: 'k',         label: 'Kindergarten', shortLabel: 'K',     difficulty: 2, focus: 'Counting, ordering, and basic patterns' },
    { id: 'g1',        label: 'Grade 1',   shortLabel: 'G1',    difficulty: 3, focus: 'Measurement, addition, subtraction, and sequencing' },
    { id: 'g2',        label: 'Grade 2',   shortLabel: 'G2',    difficulty: 4, focus: 'Multistep reasoning, measurement, and logical deduction' },
    { id: 'g3',        label: 'Grade 3',   shortLabel: 'G3',    difficulty: 5, focus: 'Multiplication, fractions, planning, and complex mechanical puzzles' }
  ];

  var TIER_BY = {};
  TIERS.forEach(function (t) { TIER_BY[t.id] = t; });

  var MODES = [
    { id: 'bridge', name: 'Repair the Bridge', shortName: 'Bridge',    tag: 'Measure & Build',  isNew: true,  skillPrefix: 'fixit:bridge' },
    { id: 'gears',  name: 'Gear Trouble',      shortName: 'Gears',     tag: 'Patterns & Cogs',  isNew: true,  skillPrefix: 'fixit:gears' },
    { id: 'power',  name: 'Picnic Power',      shortName: 'Power',     tag: 'Circuits & Logic', isNew: true,  skillPrefix: 'fixit:power' },
    { id: 'rescue', name: 'Wagon Rescue',      shortName: 'Rescue',    tag: 'Diagnose & Fix',   isNew: true,  skillPrefix: 'fixit:rescue' },
    { id: 'plan',   name: 'Bench Plan',        shortName: 'Bench',     tag: 'Plan Steps',       isNew: false, skillPrefix: 'fixit:plan' },
    { id: 'wagon',  name: 'Wagon Check',       shortName: 'Wagon',     tag: 'Inspect & Test',   isNew: false, skillPrefix: 'fixit:wagon' }
  ];

  var MODE_BY = {};
  MODES.forEach(function (m) { MODE_BY[m.id] = m; });

  function tierFromPlayer(player) {
    if (!player) return 'g1';
    var age = Number(player.age || 0);
    var band = String(player.band || player.ageBand || '').toLowerCase();
    var math = String((player.levels && player.levels.math) || '');
    var assigned = {pk:'preschool', k:'k', 1:'g1', 2:'g2', 3:'g3', 4:'g3', 5:'g3'};
    if (Object.prototype.hasOwnProperty.call(assigned, math)) return assigned[math];
    if (age >= 8) return 'g3';
    if (age === 7) return 'g2';
    if (age > 0 && age <= 4) return 'preschool';
    if (age === 5 || band === 'k') return 'k';
    if (age === 6) return 'g1';
    if (band === 'tiny' || band === 'young') return 'preschool';
    if (band === 'mid') return 'k';
    if (band === 'big') return 'g1';
    return 'g1';
  }

  /* =========================================================================
     1. REPAIR THE BRIDGE (25 distinct verified-solvable puzzles, 5 per tier)
     ========================================================================= */
  var BRIDGE_PUZZLES = [
    /* Preschool: matching shape & length */
    { id: 'br-pre-1', tier: 'preschool', difficulty: 1, skillId: 'fixit:bridge:shape_match',
      prompt: 'Pick the short round-notch plank to fill the brook gap.',
      hint: 'Match the round notch and short gap size.',
      gapUnits: 2, unitLabel: 'steps', pickCount: 1, modeType: 'single', shape: 'round',
      boards: [
        { id: 'a', len: 2, label: 'Short Round', shape: 'round', color: '#e6a866' },
        { id: 'b', len: 4, label: 'Long Round',  shape: 'round', color: '#d89552' },
        { id: 'c', len: 2, label: 'Short Square', shape: 'square', color: '#c9884a' }
      ],
      solution: ['a'] },
    { id: 'br-pre-2', tier: 'preschool', difficulty: 1, skillId: 'fixit:bridge:shape_match',
      prompt: 'Find the long square-notch board for the wide meadow gap.',
      hint: 'Look for the long board with square ends.',
      gapUnits: 4, unitLabel: 'steps', pickCount: 1, modeType: 'single', shape: 'square',
      boards: [
        { id: 'a', len: 2, label: 'Short Square', shape: 'square', color: '#e6a866' },
        { id: 'b', len: 4, label: 'Long Square',  shape: 'square', color: '#d89552' },
        { id: 'c', len: 4, label: 'Long Arch',    shape: 'arch',   color: '#c9884a' }
      ],
      solution: ['b'] },
    { id: 'br-pre-3', tier: 'preschool', difficulty: 1, skillId: 'fixit:bridge:size_match',
      prompt: 'The stepping bridge needs a medium plank. Pick the one that fits!',
      hint: 'Not too short and not too long — pick the medium board.',
      gapUnits: 3, unitLabel: 'steps', pickCount: 1, modeType: 'single', shape: 'round',
      boards: [
        { id: 'a', len: 1, label: 'Tiny',   shape: 'round', color: '#f0bc7c' },
        { id: 'b', len: 3, label: 'Medium', shape: 'round', color: '#e2a15e' },
        { id: 'c', len: 5, label: 'Giant',  shape: 'round', color: '#c78442' }
      ],
      solution: ['b'] },
    { id: 'br-pre-4', tier: 'preschool', difficulty: 1, skillId: 'fixit:bridge:shape_match',
      prompt: 'Fit the pointed-end plank into the pointed bridge gap.',
      hint: 'Match the pointed ends to the pointed gap.',
      gapUnits: 3, unitLabel: 'steps', pickCount: 1, modeType: 'single', shape: 'point',
      boards: [
        { id: 'a', len: 3, label: 'Square End',  shape: 'square', color: '#e6a866' },
        { id: 'b', len: 2, label: 'Short Point', shape: 'point',  color: '#d89552' },
        { id: 'c', len: 3, label: 'Pointed Fit', shape: 'point',  color: '#f0bc7c' }
      ],
      solution: ['c'] },
    { id: 'br-pre-5', tier: 'preschool', difficulty: 1, skillId: 'fixit:bridge:size_match',
      prompt: 'Match the wide bridge beam so our Pal can cross the stream.',
      hint: 'Compare the board width to the dashed gap outline.',
      gapUnits: 5, unitLabel: 'steps', pickCount: 1, modeType: 'single', shape: 'arch',
      boards: [
        { id: 'a', len: 5, label: 'Wide Arch',   shape: 'arch',  color: '#e2a15e' },
        { id: 'b', len: 3, label: 'Medium Arch', shape: 'arch',  color: '#d89552' },
        { id: 'c', len: 2, label: 'Small Arch',  shape: 'arch',  color: '#f0bc7c' }
      ],
      solution: ['a'] },

    /* Kindergarten: counting ruler units */
    { id: 'br-k-1', tier: 'k', difficulty: 2, skillId: 'fixit:bridge:count_units',
      prompt: 'Count the ruler marks across the gap, then pick the board of length 4.',
      hint: 'Count the glowing ruler spaces: 1, 2, 3, 4.',
      gapUnits: 4, unitLabel: 'units', pickCount: 1, modeType: 'single', shape: 'square',
      boards: [
        { id: 'a', len: 3, label: '3 units', color: '#e6a866' },
        { id: 'b', len: 4, label: '4 units', color: '#d89552' },
        { id: 'c', len: 6, label: '6 units', color: '#c9884a' }
      ],
      solution: ['b'] },
    { id: 'br-k-2', tier: 'k', difficulty: 2, skillId: 'fixit:bridge:count_units',
      prompt: 'Measure the gap on the ruler. Pick the board that is 5 units long.',
      hint: 'Count each block along the ruler up to 5.',
      gapUnits: 5, unitLabel: 'units', pickCount: 1, modeType: 'single', shape: 'square',
      boards: [
        { id: 'a', len: 5, label: '5 units', color: '#e2a15e' },
        { id: 'b', len: 4, label: '4 units', color: '#f0bc7c' },
        { id: 'c', len: 7, label: '7 units', color: '#c78442' }
      ],
      solution: ['a'] },
    { id: 'br-k-3', tier: 'k', difficulty: 2, skillId: 'fixit:bridge:count_units',
      prompt: 'How many ruler spaces wide is this gap? Pick the matching board!',
      hint: 'Count carefully from 1 to 6 on the ruler.',
      gapUnits: 6, unitLabel: 'units', pickCount: 1, modeType: 'single', shape: 'square',
      boards: [
        { id: 'a', len: 5, label: '5 units', color: '#e6a866' },
        { id: 'b', len: 8, label: '8 units', color: '#c9884a' },
        { id: 'c', len: 6, label: '6 units', color: '#d89552' }
      ],
      solution: ['c'] },
    { id: 'br-k-4', tier: 'k', difficulty: 2, skillId: 'fixit:bridge:count_units',
      prompt: 'Count the bridge gap marks and snap in the exact board.',
      hint: 'There are 3 glowing spaces on the ruler.',
      gapUnits: 3, unitLabel: 'units', pickCount: 1, modeType: 'single', shape: 'square',
      boards: [
        { id: 'a', len: 2, label: '2 units', color: '#f0bc7c' },
        { id: 'b', len: 3, label: '3 units', color: '#e2a15e' },
        { id: 'c', len: 5, label: '5 units', color: '#c78442' }
      ],
      solution: ['b'] },
    { id: 'br-k-5', tier: 'k', difficulty: 2, skillId: 'fixit:bridge:count_units',
      prompt: 'Measure the long brook gap on the ruler and pick the matching plank.',
      hint: 'Count the spaces on the ruler: 7 units total.',
      gapUnits: 7, unitLabel: 'units', pickCount: 1, modeType: 'single', shape: 'square',
      boards: [
        { id: 'a', len: 6, label: '6 units', color: '#e6a866' },
        { id: 'b', len: 7, label: '7 units', color: '#d89552' },
        { id: 'c', len: 9, label: '9 units', color: '#c9884a' }
      ],
      solution: ['b'] },

    /* Grade 1: addition & subtraction measurement */
    { id: 'br-g1-1', tier: 'g1', difficulty: 3, skillId: 'fixit:bridge:add_measure',
      prompt: 'The bridge gap is 7 feet. Pick 2 boards that add up to 7 feet!',
      hint: 'Look for two numbers that make 7 (like 3 + 4).',
      gapUnits: 7, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 3, label: '3 ft', color: '#e6a866' },
        { id: 'b', len: 4, label: '4 ft', color: '#d89552' },
        { id: 'c', len: 2, label: '2 ft', color: '#f0bc7c' },
        { id: 'd', len: 6, label: '6 ft', color: '#c9884a' }
      ],
      solution: ['a', 'b'] },
    { id: 'br-g1-2', tier: 'g1', difficulty: 3, skillId: 'fixit:bridge:add_measure',
      prompt: 'Span the 9-foot brook gap by joining 2 boards together.',
      hint: 'Which two boards add up to 9? Try 5 + 4.',
      gapUnits: 9, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 5, label: '5 ft', color: '#e2a15e' },
        { id: 'b', len: 3, label: '3 ft', color: '#f0bc7c' },
        { id: 'c', len: 4, label: '4 ft', color: '#d89552' },
        { id: 'd', len: 2, label: '2 ft', color: '#c78442' }
      ],
      solution: ['a', 'c'] },
    { id: 'br-g1-3', tier: 'g1', difficulty: 3, skillId: 'fixit:bridge:add_measure',
      prompt: 'Make a 10-foot bridge plank using 2 boards from the lumber rack.',
      hint: 'Find the pair that makes 10: 6 + 4.',
      gapUnits: 10, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 6, label: '6 ft', color: '#e6a866' },
        { id: 'b', len: 5, label: '5 ft', color: '#d89552' },
        { id: 'c', len: 4, label: '4 ft', color: '#f0bc7c' },
        { id: 'd', len: 3, label: '3 ft', color: '#c9884a' }
      ],
      solution: ['a', 'c'] },
    { id: 'br-g1-4', tier: 'g1', difficulty: 3, skillId: 'fixit:bridge:sub_measure',
      prompt: 'A 10-foot board is 3 feet too long! Pick the board size left after sawing 3 ft off.',
      hint: 'Subtract: 10 minus 3 equals 7.',
      gapUnits: 7, unitLabel: 'ft', pickCount: 1, modeType: 'single',
      boards: [
        { id: 'a', len: 6, label: '6 ft', color: '#e6a866' },
        { id: 'b', len: 7, label: '7 ft', color: '#d89552' },
        { id: 'c', len: 8, label: '8 ft', color: '#c9884a' },
        { id: 'd', len: 13, label: '13 ft', color: '#b8763b' }
      ],
      solution: ['b'] },
    { id: 'br-g1-5', tier: 'g1', difficulty: 3, skillId: 'fixit:bridge:add_measure',
      prompt: 'Join 2 boards to cover the 8-foot meadow gap cleanly.',
      hint: 'Add two boards to reach 8: 5 + 3.',
      gapUnits: 8, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 5, label: '5 ft', color: '#e2a15e' },
        { id: 'b', len: 4, label: '4 ft', color: '#d89552' },
        { id: 'c', len: 3, label: '3 ft', color: '#f0bc7c' },
        { id: 'd', len: 6, label: '6 ft', color: '#c9884a' }
      ],
      solution: ['a', 'c'] },

    /* Grade 2: multistep measurement & 3-board combos */
    { id: 'br-g2-1', tier: 'g2', difficulty: 4, skillId: 'fixit:bridge:multistep_measure',
      prompt: 'The gap is 14 ft. A 5 ft support is already placed. Pick 2 boards to finish the span!',
      hint: '14 minus 5 leaves 9 ft. Pick two boards that add to 9.',
      gapUnits: 9, totalSpan: 14, existingUnits: 5, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 4, label: '4 ft', color: '#e6a866' },
        { id: 'b', len: 5, label: '5 ft', color: '#d89552' },
        { id: 'c', len: 6, label: '6 ft', color: '#c9884a' },
        { id: 'd', len: 2, label: '2 ft', color: '#f0bc7c' }
      ],
      solution: ['a', 'b'] },
    { id: 'br-g2-2', tier: 'g2', difficulty: 4, skillId: 'fixit:bridge:multistep_measure',
      prompt: 'Build a 15-foot bridge deck using 3 boards from the stack.',
      hint: 'Find three boards that add up to 15 (such as 4 + 5 + 6).',
      gapUnits: 15, unitLabel: 'ft', pickCount: 3, modeType: 'sum',
      boards: [
        { id: 'a', len: 4, label: '4 ft', color: '#e6a866' },
        { id: 'b', len: 5, label: '5 ft', color: '#d89552' },
        { id: 'c', len: 6, label: '6 ft', color: '#c9884a' },
        { id: 'd', len: 8, label: '8 ft', color: '#b8763b' }
      ],
      solution: ['a', 'b', 'c'] },
    { id: 'br-g2-3', tier: 'g2', difficulty: 4, skillId: 'fixit:bridge:multistep_measure',
      prompt: 'Total bridge is 18 ft; 6 ft is intact. Pick 2 boards to fill the remaining gap!',
      hint: '18 minus 6 is 12 ft. Find two boards that total 12.',
      gapUnits: 12, totalSpan: 18, existingUnits: 6, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 7, label: '7 ft', color: '#e2a15e' },
        { id: 'b', len: 5, label: '5 ft', color: '#d89552' },
        { id: 'c', len: 4, label: '4 ft', color: '#f0bc7c' },
        { id: 'd', len: 9, label: '9 ft', color: '#c9884a' }
      ],
      solution: ['a', 'b'] },
    { id: 'br-g2-4', tier: 'g2', difficulty: 4, skillId: 'fixit:bridge:multistep_measure',
      prompt: 'Span a 16-foot stream with 3 boards. No overhang allowed!',
      hint: 'Check sums of three: 3 + 6 + 7 = 16.',
      gapUnits: 16, unitLabel: 'ft', pickCount: 3, modeType: 'sum',
      boards: [
        { id: 'a', len: 3, label: '3 ft', color: '#f0bc7c' },
        { id: 'b', len: 6, label: '6 ft', color: '#e2a15e' },
        { id: 'c', len: 7, label: '7 ft', color: '#d89552' },
        { id: 'd', len: 5, label: '5 ft', color: '#c9884a' }
      ],
      solution: ['a', 'b', 'c'] },
    { id: 'br-g2-5', tier: 'g2', difficulty: 4, skillId: 'fixit:bridge:multistep_measure',
      prompt: 'A 20-foot footbridge lost a middle section. 7 ft remains. Pick 2 boards to close it!',
      hint: '20 minus 7 is 13 ft. Combine 8 ft and 5 ft.',
      gapUnits: 13, totalSpan: 20, existingUnits: 7, unitLabel: 'ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 8, label: '8 ft', color: '#c9884a' },
        { id: 'b', len: 5, label: '5 ft', color: '#e2a15e' },
        { id: 'c', len: 6, label: '6 ft', color: '#d89552' },
        { id: 'd', len: 4, label: '4 ft', color: '#f0bc7c' }
      ],
      solution: ['a', 'b'] },

    /* Grade 3: fractions & multiplication */
    { id: 'br-g3-1', tier: 'g3', difficulty: 5, skillId: 'fixit:bridge:fractions',
      prompt: 'The bridge gap is 1 whole beam (4/4). Combine 2 fraction planks to equal 1 whole!',
      hint: 'Add the numerators: 3/4 + 1/4 = 4/4 = 1 whole.',
      gapUnits: 4, unitLabel: 'quarters', displayTarget: '1 whole (4/4)', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 3, label: '3/4 beam', color: '#e2a15e' },
        { id: 'b', len: 1, label: '1/4 beam', color: '#f0bc7c' },
        { id: 'c', len: 2, label: '2/4 beam', color: '#d89552' },
        { id: 'd', len: 4, label: '4/4 beam', color: '#c9884a' }
      ],
      solution: ['a', 'b'] },
    { id: 'br-g3-2', tier: 'g3', difficulty: 5, skillId: 'fixit:bridge:fractions',
      prompt: 'Fill a 2 1/2 ft gap (5 halves) using 2 boards from the workshop rack.',
      hint: '1 1/2 ft plus 1 ft equals 2 1/2 ft.',
      gapUnits: 5, unitLabel: 'halves', displayTarget: '2 1/2 ft', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 3, label: '1 1/2 ft', color: '#e2a15e' },
        { id: 'b', len: 2, label: '1 ft',     color: '#f0bc7c' },
        { id: 'c', len: 1, label: '1/2 ft',   color: '#d89552' },
        { id: 'd', len: 4, label: '2 ft',     color: '#c9884a' }
      ],
      solution: ['a', 'b'] },
    { id: 'br-g3-3', tier: 'g3', difficulty: 5, skillId: 'fixit:bridge:multiply_span',
      prompt: 'You need 4 equal planks to span a 24-foot gorge. Pick the right length for each plank!',
      hint: 'What times 4 equals 24? 4 x 6 = 24.',
      gapUnits: 6, unitLabel: 'ft each (x4 = 24 ft)', displayTarget: '24 ft / 4 planks', pickCount: 1, modeType: 'single',
      boards: [
        { id: 'a', len: 4, label: '4 ft (x4=16)', color: '#f0bc7c' },
        { id: 'b', len: 6, label: '6 ft (x4=24)', color: '#e2a15e' },
        { id: 'c', len: 8, label: '8 ft (x4=32)', color: '#d89552' },
        { id: 'd', len: 5, label: '5 ft (x4=20)', color: '#c9884a' }
      ],
      solution: ['b'] },
    { id: 'br-g3-4', tier: 'g3', difficulty: 5, skillId: 'fixit:bridge:fractions',
      prompt: 'Bridge gap is 2 whole beams (6/3). Pick 2 fraction boards that total 2 whole beams!',
      hint: '4/3 + 2/3 = 6/3 = 2 whole beams.',
      gapUnits: 6, unitLabel: 'thirds', displayTarget: '2 wholes (6/3)', pickCount: 2, modeType: 'sum',
      boards: [
        { id: 'a', len: 4, label: '4/3 beam', color: '#d89552' },
        { id: 'b', len: 2, label: '2/3 beam', color: '#f0bc7c' },
        { id: 'c', len: 1, label: '1/3 beam', color: '#e6a866' },
        { id: 'd', len: 3, label: '3/3 beam', color: '#c9884a' }
      ],
      solution: ['a', 'b'] },
    { id: 'br-g3-5', tier: 'g3', difficulty: 5, skillId: 'fixit:bridge:multiply_span',
      prompt: 'A 36-foot suspension span uses 6 identical cedar beams. Pick the beam size!',
      hint: 'Divide 36 by 6: 6 x 6 = 36.',
      gapUnits: 6, unitLabel: 'ft each (x6 = 36 ft)', displayTarget: '36 ft / 6 beams', pickCount: 1, modeType: 'single',
      boards: [
        { id: 'a', len: 5, label: '5 ft (x6=30)', color: '#e6a866' },
        { id: 'b', len: 7, label: '7 ft (x6=42)', color: '#c9884a' },
        { id: 'c', len: 6, label: '6 ft (x6=36)', color: '#d89552' },
        { id: 'd', len: 9, label: '9 ft (x6=54)', color: '#b8763b' }
      ],
      solution: ['c'] }
  ];

  /* =========================================================================
     2. GEAR TROUBLE (25 distinct verified-solvable puzzles, 5 per tier)
     ========================================================================= */
  var GEAR_PUZZLES = [
    /* Preschool: color & size matching */
    { id: 'gr-pre-1', tier: 'preschool', difficulty: 1, skillId: 'fixit:gears:color_match',
      prompt: 'Slot the sunny gold gear into the gold socket to start the machine!',
      hint: 'Match the gold gear to the gold outline.',
      train: [
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { missing: true, expectColor: '#f6c343', expectLabel: 'Gold' },
        { color: '#78c982', teeth: 8, label: 'Green', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#f6c343', teeth: 8, label: 'Gold' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Red' },
        { id: 'c', color: '#a98be8', teeth: 8, label: 'Purple' }
      ],
      solution: 'a' },
    { id: 'gr-pre-2', tier: 'preschool', difficulty: 1, skillId: 'fixit:gears:color_match',
      prompt: 'Drop the berry-red gear into the matching red slot!',
      hint: 'Look for the bright red gear.',
      train: [
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true },
        { color: '#78c982', teeth: 8, label: 'Green', fixed: true },
        { missing: true, expectColor: '#e67878', expectLabel: 'Red' }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 8, label: 'Blue' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Red' },
        { id: 'c', color: '#f6c343', teeth: 8, label: 'Gold' }
      ],
      solution: 'b' },
    { id: 'gr-pre-3', tier: 'preschool', difficulty: 1, skillId: 'fixit:gears:size_match',
      prompt: 'The middle socket is BIG! Pick the big gear so the teeth mesh.',
      hint: 'Pick the largest gear in the tray.',
      train: [
        { color: '#f6c343', teeth: 6, size: 'sm', label: 'Small', fixed: true },
        { missing: true, expectColor: '#6cb8e6', expectSize: 'lg', expectLabel: 'Big' },
        { color: '#f6c343', teeth: 6, size: 'sm', label: 'Small', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 6,  size: 'sm', label: 'Small' },
        { id: 'b', color: '#6cb8e6', teeth: 8,  size: 'md', label: 'Medium' },
        { id: 'c', color: '#6cb8e6', teeth: 12, size: 'lg', label: 'Big' }
      ],
      solution: 'c' },
    { id: 'gr-pre-4', tier: 'preschool', difficulty: 1, skillId: 'fixit:gears:color_match',
      prompt: 'Place the meadow-green cog to spin the acorn crusher!',
      hint: 'Choose the green gear.',
      train: [
        { missing: true, expectColor: '#78c982', expectLabel: 'Green' },
        { color: '#a98be8', teeth: 8, label: 'Purple', fixed: true },
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 8, label: 'Green' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Red' },
        { id: 'c', color: '#6cb8e6', teeth: 8, label: 'Blue' }
      ],
      solution: 'a' },
    { id: 'gr-pre-5', tier: 'preschool', difficulty: 1, skillId: 'fixit:gears:size_match',
      prompt: 'Fit the tiny gear into the small end socket.',
      hint: 'Pick the smallest gear.',
      train: [
        { color: '#e67878', teeth: 12, size: 'lg', label: 'Big', fixed: true },
        { color: '#f6c343', teeth: 8,  size: 'md', label: 'Medium', fixed: true },
        { missing: true, expectColor: '#a98be8', expectSize: 'sm', expectLabel: 'Small' }
      ],
      choices: [
        { id: 'a', color: '#a98be8', teeth: 12, size: 'lg', label: 'Big' },
        { id: 'b', color: '#a98be8', teeth: 6,  size: 'sm', label: 'Small' },
        { id: 'c', color: '#a98be8', teeth: 8,  size: 'md', label: 'Medium' }
      ],
      solution: 'b' },

    /* Kindergarten: AB / AAB / ABC patterns */
    { id: 'gr-k-1', tier: 'k', difficulty: 2, skillId: 'fixit:gears:pattern_ab',
      prompt: 'Finish the gear pattern: Gold, Blue, Gold, ___',
      hint: 'The colors take turns: Gold, Blue, Gold, Blue!',
      train: [
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true },
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true },
        { missing: true, expectLabel: '?' }
      ],
      choices: [
        { id: 'a', color: '#f6c343', teeth: 8, label: 'Gold' },
        { id: 'b', color: '#6cb8e6', teeth: 8, label: 'Blue' },
        { id: 'c', color: '#78c982', teeth: 8, label: 'Green' }
      ],
      solution: 'b' },
    { id: 'gr-k-2', tier: 'k', difficulty: 2, skillId: 'fixit:gears:pattern_ab',
      prompt: 'What gear goes in the middle? Red, ___, Red, Green',
      hint: 'Look at the end: Red is followed by Green.',
      train: [
        { color: '#e67878', teeth: 8, label: 'Red', fixed: true },
        { missing: true, expectLabel: '?' },
        { color: '#e67878', teeth: 8, label: 'Red', fixed: true },
        { color: '#78c982', teeth: 8, label: 'Green', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 8, label: 'Green' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Red' },
        { id: 'c', color: '#a98be8', teeth: 8, label: 'Purple' }
      ],
      solution: 'a' },
    { id: 'gr-k-3', tier: 'k', difficulty: 2, skillId: 'fixit:gears:pattern_aab',
      prompt: 'Complete the A-A-B pattern: Blue, Blue, Gold, Blue, Blue, ___',
      hint: 'After two Blues comes Gold!',
      train: [
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true },
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { missing: true, expectLabel: '?' }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 8, label: 'Blue' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Red' },
        { id: 'c', color: '#f6c343', teeth: 8, label: 'Gold' }
      ],
      solution: 'c' },
    { id: 'gr-k-4', tier: 'k', difficulty: 2, skillId: 'fixit:gears:pattern_abc',
      prompt: 'Continue the 3-color pattern: Red, Gold, Blue, Red, Gold, ___',
      hint: 'Red, Gold, Blue repeats — Blue comes next!',
      train: [
        { color: '#e67878', teeth: 8, label: 'Red', fixed: true },
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true },
        { color: '#6cb8e6', teeth: 8, label: 'Blue', fixed: true },
        { color: '#e67878', teeth: 8, label: 'Red', fixed: true },
        { color: '#f6c343', teeth: 8, label: 'Gold', fixed: true },
        { missing: true, expectLabel: '?' }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 8, label: 'Blue' },
        { id: 'b', color: '#f6c343', teeth: 8, label: 'Gold' },
        { id: 'c', color: '#78c982', teeth: 8, label: 'Green' }
      ],
      solution: 'a' },
    { id: 'gr-k-5', tier: 'k', difficulty: 2, skillId: 'fixit:gears:pattern_size',
      prompt: 'Follow the size pattern: Small, Big, Small, ___',
      hint: 'Small and Big take turns — Big is next!',
      train: [
        { color: '#78c982', teeth: 6,  size: 'sm', label: 'Small', fixed: true },
        { color: '#78c982', teeth: 12, size: 'lg', label: 'Big', fixed: true },
        { color: '#78c982', teeth: 6,  size: 'sm', label: 'Small', fixed: true },
        { missing: true, expectLabel: '?' }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 6,  size: 'sm', label: 'Small' },
        { id: 'b', color: '#78c982', teeth: 12, size: 'lg', label: 'Big' },
        { id: 'c', color: '#78c982', teeth: 8,  size: 'md', label: 'Medium' }
      ],
      solution: 'b' },

    /* Grade 1: number & skip-count sequencing */
    { id: 'gr-g1-1', tier: 'g1', difficulty: 3, skillId: 'fixit:gears:skip_count',
      prompt: 'The gear numbers count by 2s: 2, 4, ___, 8. Pick the missing gear!',
      hint: 'Add 2 after 4: 4 + 2 = 6.',
      train: [
        { color: '#f6c343', teeth: 6,  label: '2', fixed: true },
        { color: '#6cb8e6', teeth: 8,  label: '4', fixed: true },
        { missing: true, expectLabel: '?' },
        { color: '#78c982', teeth: 12, label: '8', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#e67878', teeth: 10, label: '6' },
        { id: 'b', color: '#e67878', teeth: 10, label: '5' },
        { id: 'c', color: '#e67878', teeth: 10, label: '7' }
      ],
      solution: 'a' },
    { id: 'gr-g1-2', tier: 'g1', difficulty: 3, skillId: 'fixit:gears:skip_count',
      prompt: 'Count by 5s along the gear train: 5, 10, 15, ___',
      hint: 'Add 5 to 15 to get 20.',
      train: [
        { color: '#78c982', teeth: 6,  label: '5', fixed: true },
        { color: '#6cb8e6', teeth: 8,  label: '10', fixed: true },
        { color: '#f6c343', teeth: 10, label: '15', fixed: true },
        { missing: true, expectLabel: '?' }
      ],
      choices: [
        { id: 'a', color: '#a98be8', teeth: 12, label: '18' },
        { id: 'b', color: '#a98be8', teeth: 12, label: '20' },
        { id: 'c', color: '#a98be8', teeth: 12, label: '25' }
      ],
      solution: 'b' },
    { id: 'gr-g1-3', tier: 'g1', difficulty: 3, skillId: 'fixit:gears:countdown',
      prompt: 'These gears count DOWN by 1: 9, 8, ___, 6.',
      hint: 'One less than 8 is 7.',
      train: [
        { color: '#e67878', teeth: 12, label: '9', fixed: true },
        { color: '#f6c343', teeth: 10, label: '8', fixed: true },
        { missing: true, expectLabel: '?' },
        { color: '#6cb8e6', teeth: 6,  label: '6', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 8, label: '5' },
        { id: 'b', color: '#78c982', teeth: 8, label: '10' },
        { id: 'c', color: '#78c982', teeth: 8, label: '7' }
      ],
      solution: 'c' },
    { id: 'gr-g1-4', tier: 'g1', difficulty: 3, skillId: 'fixit:gears:skip_count',
      prompt: 'Fill the skip-by-3 gear sequence: 3, 6, 9, ___',
      hint: 'Add 3 to 9: 9 + 3 = 12.',
      train: [
        { color: '#6cb8e6', teeth: 6,  label: '3', fixed: true },
        { color: '#78c982', teeth: 8,  label: '6', fixed: true },
        { color: '#f6c343', teeth: 10, label: '9', fixed: true },
        { missing: true, expectLabel: '?' }
      ],
      choices: [
        { id: 'a', color: '#e67878', teeth: 12, label: '12' },
        { id: 'b', color: '#e67878', teeth: 12, label: '11' },
        { id: 'c', color: '#e67878', teeth: 12, label: '15' }
      ],
      solution: 'a' },
    { id: 'gr-g1-5', tier: 'g1', difficulty: 3, skillId: 'fixit:gears:skip_count',
      prompt: 'Count by 10s to power the cider press: 10, ___, 30, 40.',
      hint: 'Ten more than 10 is 20.',
      train: [
        { color: '#f6c343', teeth: 6,  label: '10', fixed: true },
        { missing: true, expectLabel: '?' },
        { color: '#78c982', teeth: 10, label: '30', fixed: true },
        { color: '#6cb8e6', teeth: 12, label: '40', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#a98be8', teeth: 8, label: '15' },
        { id: 'b', color: '#a98be8', teeth: 8, label: '20' },
        { id: 'c', color: '#a98be8', teeth: 8, label: '25' }
      ],
      solution: 'b' },

    /* Grade 2: rotation direction & alternating mechanical reasoning */
    { id: 'gr-g2-1', tier: 'g2', difficulty: 4, skillId: 'fixit:gears:rotation_logic',
      prompt: 'Meshing gears spin OPPOSITE ways! Gear 1 turns Right (CW). Which way does Gear 3 turn?',
      hint: 'Gear 1: Right -> Gear 2: Left -> Gear 3: Right!',
      train: [
        { color: '#f6c343', teeth: 8, label: '1: CW', dir: 'cw', fixed: true },
        { color: '#6cb8e6', teeth: 8, label: '2: CCW', dir: 'ccw', fixed: true },
        { missing: true, expectLabel: '3: ?' }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 8, label: 'Right (CW)', dir: 'cw' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Left (CCW)', dir: 'ccw' },
        { id: 'c', color: '#a98be8', teeth: 8, label: 'Locked',     dir: 'none' }
      ],
      solution: 'a' },
    { id: 'gr-g2-2', tier: 'g2', difficulty: 4, skillId: 'fixit:gears:rotation_logic',
      prompt: 'Gear 1 spins Left (CCW). Every touching gear flips direction. Which way does Gear 4 spin?',
      hint: '1: Left -> 2: Right -> 3: Left -> 4: Right!',
      train: [
        { color: '#6cb8e6', teeth: 8, label: '1: CCW', dir: 'ccw', fixed: true },
        { color: '#f6c343', teeth: 8, label: '2: CW',  dir: 'cw', fixed: true },
        { color: '#78c982', teeth: 8, label: '3: CCW', dir: 'ccw', fixed: true },
        { missing: true, expectLabel: '4: ?' }
      ],
      choices: [
        { id: 'a', color: '#e67878', teeth: 8, label: 'Left (CCW)', dir: 'ccw' },
        { id: 'b', color: '#a98be8', teeth: 8, label: 'Right (CW)', dir: 'cw' },
        { id: 'c', color: '#f6c343', teeth: 8, label: 'Stops',      dir: 'none' }
      ],
      solution: 'b' },
    { id: 'gr-g2-3', tier: 'g2', difficulty: 4, skillId: 'fixit:gears:step_rule',
      prompt: 'Each gear adds 4 teeth: 6, 10, ___, 18. Pick the gear that fits!',
      hint: 'Add 4 to 10: 10 + 4 = 14.',
      train: [
        { color: '#f6c343', teeth: 6,  label: '6T', fixed: true },
        { color: '#6cb8e6', teeth: 10, label: '10T', fixed: true },
        { missing: true, expectLabel: '?T' },
        { color: '#78c982', teeth: 14, label: '18T', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#e67878', teeth: 12, label: '12T' },
        { id: 'b', color: '#e67878', teeth: 12, label: '14T' },
        { id: 'c', color: '#e67878', teeth: 12, label: '16T' }
      ],
      solution: 'b' },
    { id: 'gr-g2-4', tier: 'g2', difficulty: 4, skillId: 'fixit:gears:step_rule',
      prompt: 'Find the missing gear in the subtracting train: 25, 20, ___, 10.',
      hint: 'Subtract 5 each step: 20 - 5 = 15.',
      train: [
        { color: '#a98be8', teeth: 12, label: '25', fixed: true },
        { color: '#6cb8e6', teeth: 10, label: '20', fixed: true },
        { missing: true, expectLabel: '?' },
        { color: '#f6c343', teeth: 6,  label: '10', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 8, label: '15' },
        { id: 'b', color: '#78c982', teeth: 8, label: '14' },
        { id: 'c', color: '#78c982', teeth: 8, label: '16' }
      ],
      solution: 'a' },
    { id: 'gr-g2-5', tier: 'g2', difficulty: 4, skillId: 'fixit:gears:rotation_logic',
      prompt: 'We need the output wheel (Gear 3) to spin Left (CCW). Which direction must Gear 1 start?',
      hint: 'Work backwards: 3 is Left -> 2 is Right -> 1 must be Left!',
      train: [
        { missing: true, expectLabel: '1: ?' },
        { color: '#f6c343', teeth: 8, label: '2: CW',  dir: 'cw', fixed: true },
        { color: '#78c982', teeth: 8, label: '3: CCW', dir: 'ccw', fixed: true }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 8, label: 'Right (CW)', dir: 'cw' },
        { id: 'b', color: '#e67878', teeth: 8, label: 'Left (CCW)', dir: 'ccw' },
        { id: 'c', color: '#a98be8', teeth: 8, label: 'Neither',    dir: 'none' }
      ],
      solution: 'b' },

    /* Grade 3: gear ratios, doubling, multiplication */
    { id: 'gr-g3-1', tier: 'g3', difficulty: 5, skillId: 'fixit:gears:tooth_ratio',
      prompt: 'A 12-tooth driver turns 1 time. How many times does a 6-tooth follower turn?',
      hint: '12 divided by 6 equals 2 full turns!',
      train: [
        { color: '#f6c343', teeth: 12, size: 'lg', label: '12T (x1)', fixed: true },
        { missing: true, expectLabel: '6T (?)' }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 6, size: 'sm', label: '2 turns' },
        { id: 'b', color: '#e67878', teeth: 6, size: 'sm', label: '1 turn' },
        { id: 'c', color: '#78c982', teeth: 6, size: 'sm', label: '3 turns' }
      ],
      solution: 'a' },
    { id: 'gr-g3-2', tier: 'g3', difficulty: 5, skillId: 'fixit:gears:tooth_ratio',
      prompt: 'An 8-tooth driver spins 3 times (24 teeth moved). Pick the gear that turns 1 time!',
      hint: '8 x 3 = 24 teeth needed for 1 full turn.',
      train: [
        { color: '#78c982', teeth: 8, size: 'sm', label: '8T (x3)', fixed: true },
        { missing: true, expectLabel: '?T (x1)' }
      ],
      choices: [
        { id: 'a', color: '#f6c343', teeth: 10, size: 'md', label: '16 teeth' },
        { id: 'b', color: '#6cb8e6', teeth: 12, size: 'lg', label: '24 teeth' },
        { id: 'c', color: '#e67878', teeth: 12, size: 'lg', label: '32 teeth' }
      ],
      solution: 'b' },
    { id: 'gr-g3-3', tier: 'g3', difficulty: 5, skillId: 'fixit:gears:double_seq',
      prompt: 'Each gear DOUBLES the teeth of the last: 4, 8, 16, ___',
      hint: 'Double 16: 16 x 2 = 32.',
      train: [
        { color: '#6cb8e6', teeth: 6,  label: '4T', fixed: true },
        { color: '#78c982', teeth: 8,  label: '8T', fixed: true },
        { color: '#f6c343', teeth: 10, label: '16T', fixed: true },
        { missing: true, expectLabel: '?T' }
      ],
      choices: [
        { id: 'a', color: '#a98be8', teeth: 12, label: '24T' },
        { id: 'b', color: '#a98be8', teeth: 12, label: '28T' },
        { id: 'c', color: '#a98be8', teeth: 12, label: '32T' }
      ],
      solution: 'c' },
    { id: 'gr-g3-4', tier: 'g3', difficulty: 5, skillId: 'fixit:gears:tooth_ratio',
      prompt: 'A 20-tooth wheel turns 2 times (40 teeth). How many times does a 10-tooth gear spin?',
      hint: '40 divided by 10 equals 4 turns!',
      train: [
        { color: '#e67878', teeth: 12, size: 'lg', label: '20T (x2)', fixed: true },
        { missing: true, expectLabel: '10T (?)' }
      ],
      choices: [
        { id: 'a', color: '#78c982', teeth: 8, size: 'sm', label: '4 turns' },
        { id: 'b', color: '#f6c343', teeth: 8, size: 'sm', label: '2 turns' },
        { id: 'c', color: '#6cb8e6', teeth: 8, size: 'sm', label: '5 turns' }
      ],
      solution: 'a' },
    { id: 'gr-g3-5', tier: 'g3', difficulty: 5, skillId: 'fixit:gears:tooth_ratio',
      prompt: 'A 6-tooth motor spins 5 times (30 teeth). Pick the follower gear that turns 2 times!',
      hint: '30 divided by 2 equals 15 teeth.',
      train: [
        { color: '#f6c343', teeth: 6, size: 'sm', label: '6T (x5)', fixed: true },
        { missing: true, expectLabel: '?T (x2)' }
      ],
      choices: [
        { id: 'a', color: '#6cb8e6', teeth: 10, size: 'md', label: '12 teeth' },
        { id: 'b', color: '#78c982', teeth: 10, size: 'md', label: '15 teeth' },
        { id: 'c', color: '#a98be8', teeth: 12, size: 'lg', label: '18 teeth' }
      ],
      solution: 'b' }
  ];

  /* =========================================================================
     3. PICNIC POWER (25 distinct verified-solvable circuit puzzles, 5 per tier)
     Each puzzle has 2 or 3 toggle switches (A, B, C) and a gate/circuit rule
     so kids actually flip live switches and watch current flow to the bulbs!
     ========================================================================= */
  var POWER_PUZZLES = [
    /* Preschool: simple on/off cause & effect */
    { id: 'pw-pre-1', tier: 'preschool', difficulty: 1, skillId: 'fixit:power:cause_effect',
      prompt: 'Flip Switch A ON to light up the golden treehouse lantern!',
      hint: 'Tap Switch A so it turns ON.',
      switches: [{ id: 'A', label: 'Gold Switch', color: '#f6c343', start: false }],
      gate: 'SINGLE_A', targetDesc: 'Light the Gold Lantern',
      solution: { A: true } },
    { id: 'pw-pre-2', tier: 'preschool', difficulty: 1, skillId: 'fixit:power:cause_effect',
      prompt: 'Turn on the Blue Switch so the meadow fairy bulb glows!',
      hint: 'Tap the Blue Switch to ON, and leave Red OFF.',
      switches: [
        { id: 'A', label: 'Blue Switch', color: '#6cb8e6', start: false },
        { id: 'B', label: 'Red Switch',  color: '#e67878', start: false }
      ],
      gate: 'ONLY_A', targetDesc: 'Light the Blue Bulb only',
      solution: { A: true, B: false } },
    { id: 'pw-pre-3', tier: 'preschool', difficulty: 1, skillId: 'fixit:power:cause_effect',
      prompt: 'Turn on the Green Switch to power the picnic string lights!',
      hint: 'Tap the Green Switch ON.',
      switches: [
        { id: 'A', label: 'Gold Switch',  color: '#f6c343', start: false },
        { id: 'B', label: 'Green Switch', color: '#78c982', start: false }
      ],
      gate: 'ONLY_B', targetDesc: 'Light the Green String',
      solution: { A: false, B: true } },
    { id: 'pw-pre-4', tier: 'preschool', difficulty: 1, skillId: 'fixit:power:cause_effect',
      prompt: 'Flip BOTH switches ON to glow up the whole workbench!',
      hint: 'Tap Switch A and Switch B so both are ON.',
      switches: [
        { id: 'A', label: 'Left Switch',  color: '#f6c343', start: false },
        { id: 'B', label: 'Right Switch', color: '#6cb8e6', start: false }
      ],
      gate: 'AND_AB', targetDesc: 'Power both workbench lamps',
      solution: { A: true, B: true } },
    { id: 'pw-pre-5', tier: 'preschool', difficulty: 1, skillId: 'fixit:power:cause_effect',
      prompt: 'Uh-oh, the Red buzzer is ON! Flip Switch A OFF and Switch B ON.',
      hint: 'Turn A OFF and turn B ON.',
      switches: [
        { id: 'A', label: 'Buzzer A',  color: '#e67878', start: true },
        { id: 'B', label: 'Lantern B', color: '#78c982', start: false }
      ],
      gate: 'ONLY_B', targetDesc: 'Silence buzzer, light lantern',
      solution: { A: false, B: true } },

    /* Kindergarten: matching paths & counting lit bulbs */
    { id: 'pw-k-1', tier: 'k', difficulty: 2, skillId: 'fixit:power:path_match',
      prompt: 'Light exactly 2 fairy bulbs! Turn on A and B, keep C OFF.',
      hint: 'Switches A and B should be ON; C stays OFF.',
      switches: [
        { id: 'A', label: 'Bulb 1', color: '#f6c343', start: false },
        { id: 'B', label: 'Bulb 2', color: '#6cb8e6', start: false },
        { id: 'C', label: 'Bulb 3', color: '#78c982', start: false }
      ],
      gate: 'EXACT_AB', targetDesc: 'Light Bulbs 1 & 2',
      solution: { A: true, B: true, C: false } },
    { id: 'pw-k-2', tier: 'k', difficulty: 2, skillId: 'fixit:power:path_match',
      prompt: 'Light Bulbs 1 and 3 to guide the Picnic Pals home!',
      hint: 'Turn A and C ON, keep B OFF.',
      switches: [
        { id: 'A', label: 'Bulb 1', color: '#f6c343', start: false },
        { id: 'B', label: 'Bulb 2', color: '#e67878', start: false },
        { id: 'C', label: 'Bulb 3', color: '#78c982', start: false }
      ],
      gate: 'EXACT_AC', targetDesc: 'Light Bulbs 1 & 3',
      solution: { A: true, B: false, C: true } },
    { id: 'pw-k-3', tier: 'k', difficulty: 2, skillId: 'fixit:power:path_match',
      prompt: 'Turn on all 3 lantern switches to brighten the whole treehouse!',
      hint: 'Flip A, B, and C all to ON.',
      switches: [
        { id: 'A', label: 'Bulb 1', color: '#f6c343', start: false },
        { id: 'B', label: 'Bulb 2', color: '#6cb8e6', start: false },
        { id: 'C', label: 'Bulb 3', color: '#a98be8', start: false }
      ],
      gate: 'ALL_3', targetDesc: 'Light all 3 bulbs',
      solution: { A: true, B: true, C: true } },
    { id: 'pw-k-4', tier: 'k', difficulty: 2, skillId: 'fixit:power:path_match',
      prompt: 'Only the middle lantern (Bulb 2) needs power right now.',
      hint: 'Turn B ON and turn A and C OFF.',
      switches: [
        { id: 'A', label: 'Bulb 1', color: '#f6c343', start: true },
        { id: 'B', label: 'Bulb 2', color: '#6cb8e6', start: false },
        { id: 'C', label: 'Bulb 3', color: '#78c982', start: false }
      ],
      gate: 'EXACT_B', targetDesc: 'Light Bulb 2 only',
      solution: { A: false, B: true, C: false } },
    { id: 'pw-k-5', tier: 'k', difficulty: 2, skillId: 'fixit:power:path_match',
      prompt: 'Light Bulbs 2 and 3 to warm up the picnic cocoa pot!',
      hint: 'Keep A OFF, and flip B and C ON.',
      switches: [
        { id: 'A', label: 'Bulb 1', color: '#e67878', start: false },
        { id: 'B', label: 'Bulb 2', color: '#f6c343', start: false },
        { id: 'C', label: 'Bulb 3', color: '#78c982', start: false }
      ],
      gate: 'EXACT_BC', targetDesc: 'Light Bulbs 2 & 3',
      solution: { A: false, B: true, C: true } },

    /* Grade 1: series circuits & power sums */
    { id: 'pw-g1-1', tier: 'g1', difficulty: 3, skillId: 'fixit:power:series_circuit',
      prompt: 'Series wire! Power flows through A then B. Close both gates to light the lamp.',
      hint: 'In a series path, BOTH A and B must be ON.',
      switches: [
        { id: 'A', label: 'Gate A', color: '#f6c343', start: false },
        { id: 'B', label: 'Gate B', color: '#6cb8e6', start: false }
      ],
      gate: 'AND_AB', targetDesc: 'Complete series circuit A -> B',
      solution: { A: true, B: true } },
    { id: 'pw-g1-2', tier: 'g1', difficulty: 3, skillId: 'fixit:power:power_sum',
      prompt: 'The workshop lamp needs 5 volts! Pick switches that add up to 5V.',
      hint: '2V + 3V = 5V. Turn on A and B, leave C OFF.',
      switches: [
        { id: 'A', label: '2V Cell', color: '#f6c343', volts: 2, start: false },
        { id: 'B', label: '3V Cell', color: '#6cb8e6', volts: 3, start: false },
        { id: 'C', label: '4V Cell', color: '#78c982', volts: 4, start: false }
      ],
      gate: 'VOLTS_5', targetVolts: 5, targetDesc: 'Match exactly 5V',
      solution: { A: true, B: true, C: false } },
    { id: 'pw-g1-3', tier: 'g1', difficulty: 3, skillId: 'fixit:power:power_sum',
      prompt: 'The berry blender needs 7 volts! Combine cells to make 7V.',
      hint: '3V + 4V = 7V. Turn on B and C.',
      switches: [
        { id: 'A', label: '2V Cell', color: '#f6c343', volts: 2, start: false },
        { id: 'B', label: '3V Cell', color: '#6cb8e6', volts: 3, start: false },
        { id: 'C', label: '4V Cell', color: '#78c982', volts: 4, start: false }
      ],
      gate: 'VOLTS_7', targetVolts: 7, targetDesc: 'Match exactly 7V',
      solution: { A: false, B: true, C: true } },
    { id: 'pw-g1-4', tier: 'g1', difficulty: 3, skillId: 'fixit:power:power_sum',
      prompt: 'Power the 6-volt picnic radio without overloading it!',
      hint: '2V + 4V = 6V. Turn on A and C.',
      switches: [
        { id: 'A', label: '2V Cell', color: '#f6c343', volts: 2, start: false },
        { id: 'B', label: '5V Cell', color: '#e67878', volts: 5, start: false },
        { id: 'C', label: '4V Cell', color: '#78c982', volts: 4, start: false }
      ],
      gate: 'VOLTS_6', targetVolts: 6, targetDesc: 'Match exactly 6V',
      solution: { A: true, B: false, C: true } },
    { id: 'pw-g1-5', tier: 'g1', difficulty: 3, skillId: 'fixit:power:series_circuit',
      prompt: 'All 3 series breakers must close to run the treehouse lift!',
      hint: 'Flip A, B, and C ON so power reaches the top.',
      switches: [
        { id: 'A', label: 'Breaker A', color: '#f6c343', start: false },
        { id: 'B', label: 'Breaker B', color: '#6cb8e6', start: true },
        { id: 'C', label: 'Breaker C', color: '#78c982', start: false }
      ],
      gate: 'ALL_3', targetDesc: 'Close all 3 series breakers',
      solution: { A: true, B: true, C: true } },

    /* Grade 2: AND / OR logic junction boxes */
    { id: 'pw-g2-1', tier: 'g2', difficulty: 4, skillId: 'fixit:power:logic_and',
      prompt: 'AND Box! Light turns on ONLY when A AND B are ON, and Safety C is OFF.',
      hint: 'Set A=ON, B=ON, C=OFF.',
      switches: [
        { id: 'A', label: 'Input A',  color: '#f6c343', start: false },
        { id: 'B', label: 'Input B',  color: '#6cb8e6', start: false },
        { id: 'C', label: 'Bypass C', color: '#e67878', start: true }
      ],
      gate: 'EXACT_AB', logicLabel: '(A AND B) AND NOT C', targetDesc: 'A=ON, B=ON, C=OFF',
      solution: { A: true, B: true, C: false } },
    { id: 'pw-g2-2', tier: 'g2', difficulty: 4, skillId: 'fixit:power:logic_or',
      prompt: 'Rule: (A OR B) must be ON, AND C must be ON. Use the fewest switches (just 2 ON)!',
      hint: 'Turn on C plus either A or B (e.g., A=ON, B=OFF, C=ON).',
      switches: [
        { id: 'A', label: 'Branch A', color: '#f6c343', start: false },
        { id: 'B', label: 'Branch B', color: '#6cb8e6', start: false },
        { id: 'C', label: 'Main C',   color: '#78c982', start: false }
      ],
      gate: 'OR_AB_AND_C_TWO', logicLabel: '(A OR B) AND C [2 switches]', targetDesc: 'Main C + 1 branch',
      solution: { A: true, B: false, C: true } },
    { id: 'pw-g2-3', tier: 'g2', difficulty: 4, skillId: 'fixit:power:logic_xor',
      prompt: 'Balance Box! Light works when ONLY ONE of A or B is ON (not both!).',
      hint: 'Turn A ON and B OFF (or B ON and A OFF).',
      switches: [
        { id: 'A', label: 'Solar A', color: '#f6c343', start: true },
        { id: 'B', label: 'Wind B',  color: '#6cb8e6', start: true }
      ],
      gate: 'XOR_AB', logicLabel: 'A XOR B (exactly one ON)', targetDesc: 'Exactly 1 source ON',
      solution: { A: true, B: false } },
    { id: 'pw-g2-4', tier: 'g2', difficulty: 4, skillId: 'fixit:power:power_sum',
      prompt: 'Power the 11V treehouse projector using the right combination of cells!',
      hint: '3V + 8V = 11V. Turn on A and C.',
      switches: [
        { id: 'A', label: '3V Cell', color: '#f6c343', volts: 3, start: false },
        { id: 'B', label: '5V Cell', color: '#6cb8e6', volts: 5, start: false },
        { id: 'C', label: '8V Cell', color: '#78c982', volts: 8, start: false }
      ],
      gate: 'VOLTS_11', targetVolts: 11, targetDesc: 'Match exactly 11V',
      solution: { A: true, B: false, C: true } },
    { id: 'pw-g2-5', tier: 'g2', difficulty: 4, skillId: 'fixit:power:logic_and',
      prompt: 'Clue: A must be OFF, and BOTH B and C must be ON to light the star dome.',
      hint: 'Set A=OFF, B=ON, C=ON.',
      switches: [
        { id: 'A', label: 'Lock A',  color: '#e67878', start: true },
        { id: 'B', label: 'Power B', color: '#6cb8e6', start: false },
        { id: 'C', label: 'Dome C',  color: '#a98be8', start: false }
      ],
      gate: 'EXACT_BC', logicLabel: '(NOT A) AND B AND C', targetDesc: 'A=OFF, B=ON, C=ON',
      solution: { A: false, B: true, C: true } },

    /* Grade 3: multi-branch power budgeting & complex logic */
    { id: 'pw-g3-1', tier: 'g3', difficulty: 5, skillId: 'fixit:power:budget_logic',
      prompt: 'Target: exactly 15W! Each switch adds its wattage. Flip the exact set for 15W.',
      hint: '6W + 9W = 15W. Turn on A and C, leave B OFF.',
      switches: [
        { id: 'A', label: '6W Coil', color: '#f6c343', volts: 6, start: false },
        { id: 'B', label: '7W Coil', color: '#6cb8e6', volts: 7, start: false },
        { id: 'C', label: '9W Coil', color: '#78c982', volts: 9, start: false }
      ],
      gate: 'VOLTS_15', targetVolts: 15, targetDesc: 'Match exactly 15W',
      solution: { A: true, B: false, C: true } },
    { id: 'pw-g3-2', tier: 'g3', difficulty: 5, skillId: 'fixit:power:budget_logic',
      prompt: 'Target: 18W without blowing the 20W fuse! Pick switches summing to 18W.',
      hint: '4W + 6W + 8W = 18W — turn all three ON!',
      switches: [
        { id: 'A', label: '4W Cell', color: '#f6c343', volts: 4, start: false },
        { id: 'B', label: '6W Cell', color: '#6cb8e6', volts: 6, start: false },
        { id: 'C', label: '8W Cell', color: '#78c982', volts: 8, start: false }
      ],
      gate: 'VOLTS_18', targetVolts: 18, targetDesc: 'Match exactly 18W',
      solution: { A: true, B: true, C: true } },
    { id: 'pw-g3-3', tier: 'g3', difficulty: 5, skillId: 'fixit:power:logic_multi',
      prompt: 'Logic Gate: (A XOR B) AND C. Exactly one of A/B is ON, and C is ON!',
      hint: 'Keep C=ON, and turn on ONLY A or ONLY B.',
      switches: [
        { id: 'A', label: 'Relay A', color: '#f6c343', start: true },
        { id: 'B', label: 'Relay B', color: '#6cb8e6', start: true },
        { id: 'C', label: 'Master C', color: '#78c982', start: false }
      ],
      gate: 'XOR_AB_AND_C', logicLabel: '(A XOR B) AND C', targetDesc: 'One of A/B + C=ON',
      solution: { A: true, B: false, C: true } },
    { id: 'pw-g3-4', tier: 'g3', difficulty: 5, skillId: 'fixit:power:budget_logic',
      prompt: 'Workshop kiln needs 14W (2 x 7W). Flip the cells that total 14W!',
      hint: '5W + 9W = 14W. Turn on B and C.',
      switches: [
        { id: 'A', label: '4W Cell', color: '#e67878', volts: 4, start: false },
        { id: 'B', label: '5W Cell', color: '#f6c343', volts: 5, start: false },
        { id: 'C', label: '9W Cell', color: '#78c982', volts: 9, start: false }
      ],
      gate: 'VOLTS_14', targetVolts: 14, targetDesc: 'Match exactly 14W',
      solution: { A: false, B: true, C: true } },
    { id: 'pw-g3-5', tier: 'g3', difficulty: 5, skillId: 'fixit:power:budget_logic',
      prompt: 'Power the 12W lantern array using 2 equal 6W cells (half of 12W each)!',
      hint: '6W + 6W = 12W. Turn on A and B, keep C OFF.',
      switches: [
        { id: 'A', label: '6W Cell', color: '#f6c343', volts: 6, start: false },
        { id: 'B', label: '6W Cell', color: '#6cb8e6', volts: 6, start: false },
        { id: 'C', label: '3W Cell', color: '#a98be8', volts: 3, start: false }
      ],
      gate: 'VOLTS_12', targetVolts: 12, targetDesc: 'Match exactly 12W',
      solution: { A: true, B: true, C: false } }
  ];

  /* =========================================================================
     4. WAGON RESCUE (25 distinct verified-solvable diagnosis & repair puzzles)
     ========================================================================= */
  var RESCUE_PUZZLES = [
    /* Preschool: 1-step diagnosis */
    { id: 'wr-pre-1', tier: 'preschool', difficulty: 1, skillId: 'fixit:rescue:diagnose_1',
      prompt: 'Clue: The wagon wheel nut is loose and wobbling! Pick the right tool.',
      clue: 'Wobbly wheel nut', hint: 'A wrench tightens loose nuts!',
      faults: ['wheel'], tray: ['wrench', 'paintbrush', 'glue'],
      solution: ['wrench'] },
    { id: 'wr-pre-2', tier: 'preschool', difficulty: 1, skillId: 'fixit:rescue:diagnose_1',
      prompt: 'Clue: A sharp nail is sticking out of the wagon side rail! Pick the tool.',
      clue: 'Sticking-out nail', hint: 'Use the hammer to tap the nail flat!',
      faults: ['rail'], tray: ['hammer', 'tape', 'sandpaper'],
      solution: ['hammer'] },
    { id: 'wr-pre-3', tier: 'preschool', difficulty: 1, skillId: 'fixit:rescue:diagnose_1',
      prompt: 'Clue: The wooden pull handle feels rough and splintery! Smooth it out.',
      clue: 'Splintery handle', hint: 'Sandpaper makes rough wood smooth!',
      faults: ['handle'], tray: ['sandpaper', 'wrench', 'saw'],
      solution: ['sandpaper'] },
    { id: 'wr-pre-4', tier: 'preschool', difficulty: 1, skillId: 'fixit:rescue:diagnose_1',
      prompt: 'Clue: The wagon side panel is bare wood and needs fresh color!',
      clue: 'Bare faded side', hint: 'Pick the paintbrush to paint the wagon!',
      faults: ['body'], tray: ['paintbrush', 'hammer', 'screwdriver'],
      solution: ['paintbrush'] },
    { id: 'wr-pre-5', tier: 'preschool', difficulty: 1, skillId: 'fixit:rescue:diagnose_1',
      prompt: 'Clue: The picnic basket badge popped off the front of the wagon!',
      clue: 'Popped-off badge', hint: 'Glue sticks the wooden badge back on!',
      faults: ['badge'], tray: ['glue', 'saw', 'wrench'],
      solution: ['glue'] },

    /* Kindergarten: 2-step repair order */
    { id: 'wr-k-1', tier: 'k', difficulty: 2, skillId: 'fixit:rescue:order_2',
      prompt: 'The handle is rough AND needs paint. Pick the 2 tools in order!',
      clue: 'Rough bare handle', hint: 'First smooth with sandpaper, then paint with the paintbrush.',
      faults: ['handle', 'body'], tray: ['sandpaper', 'paintbrush', 'wrench', 'saw'],
      solution: ['sandpaper', 'paintbrush'] },
    { id: 'wr-k-2', tier: 'k', difficulty: 2, skillId: 'fixit:rescue:order_2',
      prompt: 'A spare board is too long for the wagon floor. Cut it, then nail it in!',
      clue: 'Long board & loose floor', hint: 'First cut with the saw, then tap nails with the hammer.',
      faults: ['rail', 'body'], tray: ['saw', 'hammer', 'glue', 'paintbrush'],
      solution: ['saw', 'hammer'] },
    { id: 'wr-k-3', tier: 'k', difficulty: 2, skillId: 'fixit:rescue:order_2',
      prompt: 'Measure the cracked axle bar first, then cut a new one to match!',
      clue: 'Cracked axle bar', hint: 'First measure with tape, then cut with the saw.',
      faults: ['wheel'], tray: ['tape', 'saw', 'paintbrush', 'glue'],
      solution: ['tape', 'saw'] },
    { id: 'wr-k-4', tier: 'k', difficulty: 2, skillId: 'fixit:rescue:order_2',
      prompt: 'The wheel bolt is loose AND the side rail nail popped up. Fix wheel first, then rail!',
      clue: 'Loose wheel bolt + rail nail', hint: 'First wrench the wheel, then hammer the rail nail.',
      faults: ['wheel', 'rail'], tray: ['wrench', 'hammer', 'sandpaper', 'glue'],
      solution: ['wrench', 'hammer'] },
    { id: 'wr-k-5', tier: 'k', difficulty: 2, skillId: 'fixit:rescue:order_2',
      prompt: 'Tighten the loose hinge screw first, then glue the star badge on top!',
      clue: 'Loose screw + detached badge', hint: 'First use the screwdriver, then use glue.',
      faults: ['body', 'badge'], tray: ['screwdriver', 'glue', 'saw', 'tape'],
      solution: ['screwdriver', 'glue'] },

    /* Grade 1: 3-step repair sequence */
    { id: 'wr-g1-1', tier: 'g1', difficulty: 3, skillId: 'fixit:rescue:sequence_3',
      prompt: 'Replace the broken wagon side board in 3 steps: Measure, Cut, Nail!',
      clue: 'Missing side slat', hint: 'Order: Tape -> Saw -> Hammer.',
      faults: ['rail'], tray: ['tape', 'saw', 'hammer', 'wrench', 'glue'],
      solution: ['tape', 'saw', 'hammer'] },
    { id: 'wr-g1-2', tier: 'g1', difficulty: 3, skillId: 'fixit:rescue:sequence_3',
      prompt: 'Refinish the splintery wagon rail: Sand it smooth, Glue the trim, then Paint it!',
      clue: 'Splintery trimless rail', hint: 'Order: Sandpaper -> Glue -> Paintbrush.',
      faults: ['rail', 'body'], tray: ['sandpaper', 'glue', 'paintbrush', 'wrench', 'saw'],
      solution: ['sandpaper', 'glue', 'paintbrush'] },
    { id: 'wr-g1-3', tier: 'g1', difficulty: 3, skillId: 'fixit:rescue:sequence_3',
      prompt: 'Full wheel rescue: Tighten the wheel nut, Sand the handle, then Tap the rail nail!',
      clue: 'Wheel nut + rough handle + rail nail', hint: 'Order: Wrench -> Sandpaper -> Hammer.',
      faults: ['wheel', 'handle', 'rail'], tray: ['wrench', 'sandpaper', 'hammer', 'tape', 'glue'],
      solution: ['wrench', 'sandpaper', 'hammer'] },
    { id: 'wr-g1-4', tier: 'g1', difficulty: 3, skillId: 'fixit:rescue:sequence_3',
      prompt: 'Build a new wagon tailgate: Measure the opening, Cut the plank, Screw the hinges!',
      clue: 'Missing tailgate', hint: 'Order: Tape -> Saw -> Screwdriver.',
      faults: ['body'], tray: ['tape', 'saw', 'screwdriver', 'paintbrush', 'wrench'],
      solution: ['tape', 'saw', 'screwdriver'] },
    { id: 'wr-g1-5', tier: 'g1', difficulty: 3, skillId: 'fixit:rescue:sequence_3',
      prompt: 'Prep the wagon for the parade: Hammer the loose nail, Sand the rail, Paint it bright!',
      clue: 'Popped nail + rough bare rail', hint: 'Order: Hammer -> Sandpaper -> Paintbrush.',
      faults: ['rail', 'body'], tray: ['hammer', 'sandpaper', 'paintbrush', 'wrench', 'tape'],
      solution: ['hammer', 'sandpaper', 'paintbrush'] },

    /* Grade 2: multi-clue deduction */
    { id: 'wr-g2-1', tier: 'g2', difficulty: 4, skillId: 'fixit:rescue:deduce_seq',
      prompt: 'Clues: "It rattles when rolling, then the plank needs cutting after measuring!" Pick 3 tools in order.',
      clue: 'Rattling bolt + unmeasured plank', hint: 'Stop the rattle (Wrench), Measure (Tape), then Cut (Saw).',
      faults: ['wheel', 'rail'], tray: ['wrench', 'tape', 'saw', 'glue', 'paintbrush', 'hammer'],
      solution: ['wrench', 'tape', 'saw'] },
    { id: 'wr-g2-2', tier: 'g2', difficulty: 4, skillId: 'fixit:rescue:deduce_seq',
      prompt: 'Clues: "Never paint before sanding! Fix the loose screw first, then smooth, then paint."',
      clue: 'Loose screw + rough bare side', hint: 'Order: Screwdriver -> Sandpaper -> Paintbrush.',
      faults: ['body', 'handle'], tray: ['screwdriver', 'sandpaper', 'paintbrush', 'hammer', 'saw', 'wrench'],
      solution: ['screwdriver', 'sandpaper', 'paintbrush'] },
    { id: 'wr-g2-3', tier: 'g2', difficulty: 4, skillId: 'fixit:rescue:deduce_seq',
      prompt: 'Clues: "Cut the spare board only after measuring it, then glue it into the slot."',
      clue: 'Missing floor insert', hint: 'Order: Tape -> Saw -> Glue.',
      faults: ['body'], tray: ['tape', 'saw', 'glue', 'wrench', 'hammer', 'sandpaper'],
      solution: ['tape', 'saw', 'glue'] },
    { id: 'wr-g2-4', tier: 'g2', difficulty: 4, skillId: 'fixit:rescue:deduce_seq',
      prompt: 'Clues: "First secure the wobbly wheel, next tighten the handle screw, last tap the loose nail."',
      clue: 'Wheel + handle screw + rail nail', hint: 'Order: Wrench -> Screwdriver -> Hammer.',
      faults: ['wheel', 'handle', 'rail'], tray: ['wrench', 'screwdriver', 'hammer', 'saw', 'tape', 'glue'],
      solution: ['wrench', 'screwdriver', 'hammer'] },
    { id: 'wr-g2-5', tier: 'g2', difficulty: 4, skillId: 'fixit:rescue:deduce_seq',
      prompt: 'Clues: "Cut the canopy pole, sand the cut edge smooth, then fasten it with a bolt!"',
      clue: 'Long canopy pole', hint: 'Order: Saw -> Sandpaper -> Wrench.',
      faults: ['rail', 'wheel'], tray: ['saw', 'sandpaper', 'wrench', 'paintbrush', 'glue', 'hammer'],
      solution: ['saw', 'sandpaper', 'wrench'] },

    /* Grade 3: 4-step planning & tool-budget sequencing */
    { id: 'wr-g3-1', tier: 'g3', difficulty: 5, skillId: 'fixit:rescue:plan_4',
      prompt: 'Master Rebuild! Measure the gap, Cut the board, Nail it down, then Paint it to match.',
      clue: 'Complete side rebuild', hint: 'Order: Tape -> Saw -> Hammer -> Paintbrush.',
      faults: ['rail', 'body'], tray: ['tape', 'saw', 'hammer', 'paintbrush', 'wrench', 'glue'],
      solution: ['tape', 'saw', 'hammer', 'paintbrush'] },
    { id: 'wr-g3-2', tier: 'g3', difficulty: 5, skillId: 'fixit:rescue:plan_4',
      prompt: 'Safety Inspection! Tighten wheel nut, Fasten handle screw, Sand splinters, Glue the badge.',
      clue: 'Full 4-point wagon rescue', hint: 'Order: Wrench -> Screwdriver -> Sandpaper -> Glue.',
      faults: ['wheel', 'handle', 'badge'], tray: ['wrench', 'screwdriver', 'sandpaper', 'glue', 'saw', 'tape'],
      solution: ['wrench', 'screwdriver', 'sandpaper', 'glue'] },
    { id: 'wr-g3-3', tier: 'g3', difficulty: 5, skillId: 'fixit:rescue:plan_4',
      prompt: 'Custom Floor Plan: Measure space, Cut oak plank, Sand rough edges, Screw into frame.',
      clue: 'Custom oak floor', hint: 'Order: Tape -> Saw -> Sandpaper -> Screwdriver.',
      faults: ['body', 'rail'], tray: ['tape', 'saw', 'sandpaper', 'screwdriver', 'hammer', 'paintbrush'],
      solution: ['tape', 'saw', 'sandpaper', 'screwdriver'] },
    { id: 'wr-g3-4', tier: 'g3', difficulty: 5, skillId: 'fixit:rescue:plan_4',
      prompt: 'Bridge-Crossing Wagon Prep: Wrench the axle, Hammer the loose rail, Sand the grip, Paint the stripe.',
      clue: 'Axle + rail + grip + stripe', hint: 'Order: Wrench -> Hammer -> Sandpaper -> Paintbrush.',
      faults: ['wheel', 'rail', 'handle', 'body'], tray: ['wrench', 'hammer', 'sandpaper', 'paintbrush', 'glue', 'saw'],
      solution: ['wrench', 'hammer', 'sandpaper', 'paintbrush'] },
    { id: 'wr-g3-5', tier: 'g3', difficulty: 5, skillId: 'fixit:rescue:plan_4',
      prompt: 'Picnic Parade Overhaul: Measure trim, Cut trim, Glue trim on, Paint the finish!',
      clue: 'Parade trim overhaul', hint: 'Order: Tape -> Saw -> Glue -> Paintbrush.',
      faults: ['body', 'badge'], tray: ['tape', 'saw', 'glue', 'paintbrush', 'wrench', 'hammer'],
      solution: ['tape', 'saw', 'glue', 'paintbrush'] }
  ];

  /* =========================================================================
     Circuit evaluator (shared by UI and solvability verifier)
     ========================================================================= */
  function evaluatePower(puzzle, state) {
    var A = !!state.A, B = !!state.B, C = !!state.C;
    var g = puzzle.gate;
    if (g === 'SINGLE_A') return A;
    if (g === 'ONLY_A') return A && !B;
    if (g === 'ONLY_B') return !A && B;
    if (g === 'AND_AB') return A && B;
    if (g === 'XOR_AB') return (A !== B);
    if (g === 'EXACT_AB') return A && B && !C;
    if (g === 'EXACT_AC') return A && !B && C;
    if (g === 'EXACT_BC') return !A && B && C;
    if (g === 'EXACT_B') return !A && B && !C;
    if (g === 'ALL_3') return A && B && C;
    if (g === 'OR_AB_AND_C_TWO') return C && (A !== B);
    if (g === 'XOR_AB_AND_C') return C && (A !== B);
    if (g && g.indexOf('VOLTS_') === 0) {
      var sum = 0;
      puzzle.switches.forEach(function (sw) {
        if (state[sw.id]) sum += (sw.volts || 0);
      });
      return sum === puzzle.targetVolts;
    }
    return false;
  }

  function powerVolts(puzzle, state) {
    var sum = 0;
    puzzle.switches.forEach(function (sw) {
      if (state[sw.id]) sum += (sw.volts || 0);
    });
    return sum;
  }

  /* =========================================================================
     Solvability Verifier (used by tests/fixit-2.cjs to guarantee 100% solvable)
     ========================================================================= */
  function verifyBridge(p) {
    if (!p || !Array.isArray(p.boards) || !Array.isArray(p.solution)) return false;
    var byId = {};
    p.boards.forEach(function (b) { byId[b.id] = b; });
    if (p.solution.length !== p.pickCount) return false;
    var sum = 0;
    for (var i = 0; i < p.solution.length; i++) {
      var b = byId[p.solution[i]];
      if (!b) return false;
      if (p.shape && b.shape && b.shape !== p.shape) return false;
      sum += b.len;
    }
    return sum === p.gapUnits;
  }

  function verifyGear(p) {
    if (!p || !Array.isArray(p.choices) || !p.solution) return false;
    var hasMissing = p.train.some(function (g) { return !!g.missing; });
    var hasSol = p.choices.some(function (c) { return c.id === p.solution; });
    return hasMissing && hasSol;
  }

  function verifyPower(p) {
    if (!p || !Array.isArray(p.switches) || !p.solution) return false;
    var startState = {};
    p.switches.forEach(function (sw) { startState[sw.id] = !!sw.start; });
    return evaluatePower(p, p.solution) === true && evaluatePower(p, startState) === false;
  }

  function verifyRescue(p) {
    if (!p || !Array.isArray(p.tray) || !Array.isArray(p.solution) || !p.solution.length) return false;
    return p.solution.every(function (t) { return p.tray.indexOf(t) >= 0; });
  }

  function getPool(mode, tier) {
    var all = mode === 'bridge' ? BRIDGE_PUZZLES
      : mode === 'gears' ? GEAR_PUZZLES
      : mode === 'power' ? POWER_PUZZLES
      : mode === 'rescue' ? RESCUE_PUZZLES
      : [];
    if (!tier || tier === 'all') return all.slice();
    return all.filter(function (p) { return p.tier === tier; });
  }

  function auditAll() {
    var report = {
      bridge: { total: BRIDGE_PUZZLES.length, uniqueIds: 0, solvable: 0, byTier: {} },
      gears:  { total: GEAR_PUZZLES.length,  uniqueIds: 0, solvable: 0, byTier: {} },
      power:  { total: POWER_PUZZLES.length, uniqueIds: 0, solvable: 0, byTier: {} },
      rescue: { total: RESCUE_PUZZLES.length, uniqueIds: 0, solvable: 0, byTier: {} }
    };
    function run(key, list, fn) {
      var seen = {};
      list.forEach(function (p) {
        if (!seen[p.id]) { seen[p.id] = true; report[key].uniqueIds++; }
        report[key].byTier[p.tier] = (report[key].byTier[p.tier] || 0) + 1;
        if (fn(p)) report[key].solvable++;
      });
    }
    run('bridge', BRIDGE_PUZZLES, verifyBridge);
    run('gears',  GEAR_PUZZLES,  verifyGear);
    run('power',  POWER_PUZZLES, verifyPower);
    run('rescue', RESCUE_PUZZLES, verifyRescue);
    return report;
  }

  var api = {
    TIERS: TIERS,
    TIER_BY: TIER_BY,
    MODES: MODES,
    MODE_BY: MODE_BY,
    tierFromPlayer: tierFromPlayer,
    BRIDGE_PUZZLES: BRIDGE_PUZZLES,
    GEAR_PUZZLES: GEAR_PUZZLES,
    POWER_PUZZLES: POWER_PUZZLES,
    RESCUE_PUZZLES: RESCUE_PUZZLES,
    getPool: getPool,
    evaluatePower: evaluatePower,
    powerVolts: powerVolts,
    verifyBridge: verifyBridge,
    verifyGear: verifyGear,
    verifyPower: verifyPower,
    verifyRescue: verifyRescue,
    auditAll: auditAll
  };

  A.FixItPuzzles = api;
  root.FixItPuzzles = api;
})(typeof window !== 'undefined' ? window : globalThis);
