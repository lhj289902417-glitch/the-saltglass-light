// story.js — the plot of The Saltglass Light and every puzzle in it.
// Mara, apprentice keeper, must relight Gullwick lamp before the midnight
// mail boat rounds the rock: fish the spare key from the tide pool with a
// boat hook, warm the lamp oil by the fire, cut a cotton wick from
// sailcloth, fill and light the lamp, then wind the clockwork three turns.
// Tomas, laid up with a sprained ankle, remembers everything she does.

import { choose, say } from './dialogue.js';
import {
  ITEMS, giveItem, hasItem, objectiveFor, removeItem, replaceItem, stageFor,
} from './state.js';

export function openingLines(game) {
  say(game, 'mara', 'The lamp is dark, the storm is rising, and the mail boat rounds Gullwick Rock at midnight.');
  say(game, 'mara', 'Tomas will know what happened. His cottage window is lit — start there.');
}

// What the cursor label says for a hotspot right now.
export function labelFor(game, hotspot) {
  const f = game.state.flags;
  switch (hotspot.id) {
    case 'boat-hook':
      return f.hookTaken ? { verb: 'Look at', label: 'Mooring post' } : { verb: 'Take', label: 'Boat hook' };
    case 'sailcloth-crate':
      return f.clothTaken ? { verb: 'Look at', label: 'Fish crates' } : { verb: 'Take', label: 'Sailcloth on the crate' };
    case 'tide-pool':
      return f.keyTaken
        ? { verb: 'Look into', label: 'Tide pool' }
        : { verb: hasItem(game.state, 'hook') ? 'Fish in' : 'Look into', label: 'Tide pool — something glints' };
    case 'lighthouse-door':
      return f.doorUnlocked
        ? { verb: 'Go to', label: 'Lighthouse door' }
        : { verb: 'Open', label: 'Locked lighthouse door' };
    case 'cupboard':
      return f.oilTaken ? { verb: 'Look in', label: 'Oil cupboard' } : { verb: 'Take', label: 'Lamp oil in the cupboard' };
    case 'sewing-basket':
      return f.scissorsTaken ? { verb: 'Look in', label: 'Sewing basket' } : { verb: 'Take', label: 'Scissors in the sewing basket' };
    case 'fireplace':
      return hasItem(game.state, 'oil')
        ? { verb: 'Warm the oil at', label: 'Fireplace' }
        : { verb: 'Look at', label: 'Fireplace' };
    case 'kettle':
      return f.teaMade ? { verb: 'Look at', label: 'Kettle' } : { verb: 'Make tea with', label: 'Kettle' };
    case 'great-lamp':
      if (f.lampLit) return { verb: 'Look at', label: 'The great lamp, burning' };
      if (!f.lampOiled && hasItem(game.state, 'warmOil')) return { verb: 'Fill', label: 'The great lamp with warm oil' };
      if (f.lampOiled && !f.wickFitted && hasItem(game.state, 'wick')) return { verb: 'Fit the wick in', label: 'The great lamp' };
      if (f.lampOiled && f.wickFitted) return { verb: 'Light', label: 'The great lamp' };
      return { verb: 'Look at', label: 'The great lamp, dark' };
    case 'clockwork':
      return f.crankTurns >= 3
        ? { verb: 'Look at', label: 'Clockwork, fully wound' }
        : { verb: 'Wind', label: `Clockwork crank (${f.crankTurns} of 3 turns)` };
    default:
      return { verb: hotspot.verb, label: hotspot.label };
  }
}

// Brass markers pulse over things still worth doing; spent hotspots rest.
export function markerVisible(game, hotspot) {
  const f = game.state.flags;
  if (hotspot.id === 'boat-hook' && f.hookTaken) return false;
  if (hotspot.id === 'sailcloth-crate' && f.clothTaken) return false;
  if (hotspot.id === 'cupboard' && f.oilTaken) return false;
  if (hotspot.id === 'sewing-basket' && f.scissorsTaken) return false;
  if (hotspot.id === 'tide-pool' && f.keyTaken) return false;
  return true;
}

function sparkleAt(game, hotspot) {
  game.sparkle(hotspot.marker.x, hotspot.marker.y + 30);
}

function checkEnding(game) {
  const f = game.state.flags;
  if (f.lampLit && f.crankTurns >= 3 && !game.state.ended) {
    game.state.pendingEnding = true;
    say(game, 'mara', 'There — the lens takes the flame and throws it out to sea.');
    say(game, 'mara', 'Turn, old light. Turn, and bring them home.');
  }
}

// A plain click on a hotspot: Mara does the sensible thing.
export function interactWith(game, hotspot) {
  const s = game.state;
  const f = s.flags;
  switch (hotspot.id) {
    case 'cottage-door':
      game.travel('cottage', 1146, 512, -1);
      break;
    case 'cottage-exit':
      game.travel('harbor', 372, 510, 1);
      break;
    case 'stairs-door':
      game.travel('harbor', 1055, 512, -1);
      break;
    case 'lighthouse-door':
      if (f.doorUnlocked) game.travel('lamp', 216, 512, 1);
      else if (hasItem(s, 'key')) unlockLighthouse(game, hotspot);
      else {
        say(game, 'mara', 'Locked fast. The spare key has to be somewhere — Tomas will know.');
        game.sound?.click();
      }
      break;
    case 'boat-hook':
      if (!f.hookTaken) {
        f.hookTaken = true;
        giveItem(s, 'hook');
        game.sound?.pickup();
        sparkleAt(game, hotspot);
        say(game, 'mara', 'The boat hook. Eight feet of ash and brass — reach, without the wet sleeves.');
      } else say(game, 'mara', 'A mooring post, rope-worn smooth. Nothing left to take.');
      break;
    case 'sailcloth-crate':
      if (!f.clothTaken) {
        f.clothTaken = true;
        giveItem(s, 'sailcloth');
        game.sound?.pickup();
        sparkleAt(game, hotspot);
        say(game, 'mara', 'A clean scrap of cotton sailcloth. Cotton drinks oil — Tomas always says so.');
      } else say(game, 'mara', 'Fish crates, smelling of mackerel and tar. The gulls have picked them clean.');
      break;
    case 'notice-board':
      f.readBoard = true;
      say(game, 'note', 'Harbour notice: “Mail boat Petrel due midnight, weather permitting. Lamp to burn from dusk.”');
      say(game, 'mara', '“Weather permitting.” The Petrel permits nothing — she comes through anything. She needs that light.');
      break;
    case 'tide-pool':
      fishInTidePool(game, hotspot);
      break;
    case 'rowboat':
      say(game, 'mara', '“Patience”, Tomas’s rowboat. She has bailed more storms than I have birthdays.');
      break;
    case 'lantern-post':
      say(game, 'mara', 'A magpie has built her nest in the lantern bracket. She collects shiny things and judges me.');
      game.sound?.gull();
      break;
    case 'gullwick-rock':
      say(game, 'mara', f.lampLit
        ? 'Gullwick Rock, and beyond it the Petrel’s lights, holding a safe line.'
        : 'Gullwick Rock, black teeth in the surf. Without the lamp, the Petrel could find it the hard way.');
      break;
    case 'tomas':
      talkToTomas(game);
      break;
    case 'cat':
      petCat(game);
      break;
    case 'fireplace':
      if (hasItem(s, 'oil')) warmTheOil(game, hotspot);
      else if (hasItem(s, 'warmOil')) say(game, 'mara', 'The oil is warm and pourable already. No sense cooking it.');
      else say(game, 'mara', 'A good peat fire. Tomas keeps it banked all winter, “for the kettle and the cat.”');
      break;
    case 'cupboard':
      if (!f.oilTaken) {
        f.oilTaken = true;
        giveItem(s, 'oil');
        game.sound?.pickup();
        sparkleAt(game, hotspot);
        say(game, 'mara', 'Lamp oil — but cold as the sea. It would pour like treacle and smoke like a chimney.');
        if (f.askedLamp) say(game, 'mara', 'Warm it by the fire first, Tomas said.');
      } else say(game, 'mara', 'Tins of wick-trimming tools and a spare chimney glass. Nothing I need.');
      break;
    case 'sewing-basket':
      if (!f.scissorsTaken) {
        f.scissorsTaken = true;
        giveItem(s, 'scissors');
        game.sound?.pickup();
        sparkleAt(game, hotspot);
        say(game, 'mara', 'Tomas’s stork scissors. Sharp enough to cut sailcloth — or a wick from it.');
      } else say(game, 'mara', 'Darning wool, buttons, and one sock with ambitions.');
      break;
    case 'bookshelf':
      f.readManual = true;
      say(game, 'note', '“Keeper’s Manual: warm thick oil before pouring. A cotton wick, cut square. Wind the clockwork three full turns.”');
      say(game, 'mara', 'Warm oil, cotton wick, three turns. Written down like it is easy.');
      break;
    case 'cottage-window':
      say(game, 'mara', 'The storm is combing the sea white. Somewhere out there, the Petrel is feeling her way in.');
      break;
    case 'kettle':
      if (!f.teaMade) {
        f.teaMade = true;
        giveItem(s, 'tea');
        game.sound?.pickup();
        sparkleAt(game, hotspot);
        say(game, 'mara', 'Tea with honey. Tomas will pretend he does not need it, then drink it all.');
      } else if (f.teaGiven) say(game, 'mara', 'The kettle sings quietly to itself. Tomas is content.');
      else say(game, 'mara', 'I have Tomas’s tea already. Best deliver it while it is hot.');
      break;
    case 'great-lamp':
      tendTheLamp(game, hotspot);
      break;
    case 'clockwork':
      windTheCrank(game, hotspot);
      break;
    case 'logbook':
      f.readLogbook = true;
      say(game, 'note', 'Log, this morning: “Wick charred through. Oil thick with cold. Ankle turned on the stair — fool. — T.”');
      say(game, 'mara', 'He knew the lamp was failing and tried to climb anyway. Stubborn old lighthouse of a man.');
      break;
    case 'telescope':
      say(game, 'mara', f.lampLit
        ? 'Through the glass: the Petrel, steady on her course, answering our light with her own.'
        : 'Through the glass I can just make out a ship’s light, pitching in the dark. She is closer than I hoped.');
      break;
    case 'storm-window':
      say(game, 'mara', 'Rain needling the glass, and the whole sea standing up. The lamp room feels like a ship’s bridge.');
      break;
    default:
      say(game, 'mara', 'Nothing to do there.');
  }
}

function fishInTidePool(game, hotspot) {
  const s = game.state;
  const f = s.flags;
  if (f.keyTaken) {
    say(game, 'mara', 'Crabs, anemones, and one very smug limpet. The pool keeps its other secrets.');
  } else if (hasItem(s, 'hook')) {
    f.keyTaken = true;
    giveItem(s, 'key');
    game.sound?.splash();
    sparkleAt(game, hotspot);
    say(game, 'mara', 'Steady… hook under the ring… got it! The spare key, cold and green and mine.');
  } else if (f.askedKey) {
    say(game, 'mara', 'I can see the key glinting down there, but the pool is deep and the crabs are unionised. I need something long to fish with.');
  } else {
    say(game, 'mara', 'Something brass glints at the bottom of the tide pool. Curious — but Tomas first.');
  }
}

function unlockLighthouse(game, hotspot) {
  const f = game.state.flags;
  f.doorUnlocked = true;
  game.sound?.unlock();
  sparkleAt(game, hotspot);
  say(game, 'mara', 'The key turns like it remembers me. Up the stairs, then — lamp room, here I come.');
  game.travel('lamp', 216, 512, 1);
}

function warmTheOil(game, hotspot) {
  const f = game.state.flags;
  f.oilWarm = true;
  replaceItem(game.state, 'oil', 'warmOil');
  game.sound?.pickup();
  sparkleAt(game, hotspot);
  say(game, 'mara', 'There — warmed by the peat fire, the oil pours like honey. The lamp will drink that gladly.');
}

function tendTheLamp(game, hotspot) {
  const s = game.state;
  const f = s.flags;
  if (f.lampLit) {
    say(game, 'mara', 'Burning steady and bright. Now the clockwork must turn her, or she only lights one patch of sea.');
  } else if (!f.lampOiled && hasItem(s, 'warmOil')) {
    f.lampOiled = true;
    removeItem(s, 'warmOil');
    game.sound?.splash();
    sparkleAt(game, hotspot);
    say(game, 'mara', 'Warm oil in, slow and careful. Not a drop wasted.');
  } else if (!f.lampOiled && hasItem(s, 'oil')) {
    say(game, 'mara', 'Cold oil would smoke and sulk. Warm it by the cottage fire first — the manual is firm on it.');
  } else if (f.lampOiled && !f.wickFitted && hasItem(s, 'wick')) {
    f.wickFitted = true;
    removeItem(s, 'wick');
    game.sound?.pickup();
    sparkleAt(game, hotspot);
    say(game, 'mara', 'The cotton wick sits square and proud. She is ready for a flame.');
  } else if (f.lampOiled && f.wickFitted) {
    lightTheLamp(game, hotspot);
  } else {
    const missing = [];
    if (!f.lampOiled) missing.push('warm oil');
    if (!f.wickFitted) missing.push('a fresh cotton wick');
    say(game, 'mara', `The great lamp is dark and cold. She needs ${missing.join(' and ')} before any match is struck.`);
  }
}

function lightTheLamp(game, hotspot) {
  const f = game.state.flags;
  f.lampLit = true;
  game.sound?.matchStrike();
  sparkleAt(game, hotspot);
  say(game, 'mara', 'A storm match, a held breath… and she catches! Oh, look at her burn.');
  if (f.crankTurns >= 3) checkEnding(game);
  else say(game, 'mara', 'Now wind the clockwork crank — three full turns to set the lens turning.');
}

function windTheCrank(game, hotspot) {
  const f = game.state.flags;
  if (f.crankTurns >= 3) {
    say(game, 'mara', 'Fully wound. The gears tick like a contented clock.');
    return;
  }
  f.crankTurns += 1;
  game.sound?.ratchet();
  sparkleAt(game, hotspot);
  const words = ['One turn — the gears wake, grumbling.', 'Two turns — the great lens stirs.', 'Three turns — she turns!'];
  say(game, 'mara', words[f.crankTurns - 1]);
  if (!f.lampLit && f.crankTurns >= 3) {
    say(game, 'mara', 'The lens turns, but a dark lamp guides nobody. Oil, wick, flame — in that order.');
  }
  checkEnding(game);
}

function petCat(game) {
  const f = game.state.flags;
  f.catPets += 1;
  game.sound?.purr();
  if (f.catPets === 1) say(game, 'cat', 'Mrrp. (Pickle approves. Pickle always approves of attention.)');
  else if (f.catPets === 2) say(game, 'cat', 'Purr purr purr. (The rug, the fire, a hand — a complete philosophy.)');
  else if (f.catPets === 3) {
    say(game, 'tomas', 'She has you trained already, Mara. Three pets and you are staff.');
    say(game, 'mara', 'We are negotiating my duties, Tomas.');
  } else say(game, 'cat', 'Mrrrow. (Pickle is asleep and dreaming of mackerel.)');
}

// Tomas remembers: greetings change with what Mara has done, and his
// answers unlock the knowledge the puzzles are built from.
export function talkToTomas(game) {
  const f = game.state.flags;
  if (!f.metTomas) {
    f.metTomas = true;
    say(game, 'tomas', 'Mara! Mind the — ah. You see the ankle. Turned it on the lighthouse stair this morning, like a fool.');
    say(game, 'mara', 'And the lamp is dark, and the Petrel is due at midnight. Tell me everything, quickly.');
  } else if (f.lampLit) {
    say(game, 'tomas', 'I can see the glow on the window glass from here. You did it, apprentice.');
  } else if (f.doorUnlocked) {
    say(game, 'tomas', 'You are in, then. Warm oil, cotton wick, three turns of the crank. You have got this.');
  } else if (hasItem(game.state, 'key')) {
    say(game, 'tomas', 'That is the key, green as a mermaid’s coin. In you go — mind the third stair, it bites.');
  } else if (f.catPets >= 2 && !f.askedKey) {
    say(game, 'tomas', 'Pickle has adopted you, I see. She only adopts competent people. Mostly.');
  } else {
    say(game, 'tomas', 'Still here, still horizontal. Ask away, Mara.');
  }
  tomasMenu(game);
}

function tomasMenu(game) {
  const f = game.state.flags;
  const options = [
    'How do I get into the lighthouse?',
    'What does the lamp need?',
    'When is the mail boat due?',
    'I will get the light turning.',
  ];
  choose(game, 'tomas', 'What do you need to know?', options, (pick) => {
    if (pick === 0) {
      if (!f.askedKey) {
        f.askedKey = true;
        say(game, 'tomas', 'The spare key — I dropped it through the dock planks yesterday. It is in the tide pool by the crates, glinting at the crabs.');
        say(game, 'mara', 'Fish it out with something long, then. The boat hook by “Patience” should reach.');
      } else {
        say(game, 'tomas', 'Tide pool, boat hook, steady hand. The crabs will file a complaint, ignore them.');
      }
      tomasMenu(game);
    } else if (pick === 1) {
      if (!f.askedLamp) {
        f.askedLamp = true;
        say(game, 'tomas', 'Three things. Warm oil — cold oil smokes, so warm the can by my fire. A fresh cotton wick; the old one charred through.');
        say(game, 'tomas', 'And when she is lit, wind the clockwork crank three full turns, or the lens will not turn.');
        say(game, 'mara', 'Oil in your cupboard, cotton from sailcloth, scissors in your sewing basket. I am making a list in my head.');
      } else {
        say(game, 'tomas', 'Warm oil, cotton wick, a match, three turns. In that order, and she will sing.');
      }
      tomasMenu(game);
    } else if (pick === 2) {
      if (!f.askedBoat) {
        f.askedBoat = true;
        say(game, 'tomas', 'The Petrel rounds Gullwick Rock at midnight, storm or no storm. Without our light she is guessing where the teeth are.');
      } else {
        say(game, 'tomas', 'Midnight, Mara. The Petrel waits for no weather.');
      }
      tomasMenu(game);
    } else {
      say(game, 'tomas', f.teaGiven
        ? 'Go on, then. And Mara — thank you for the tea. And the rest.'
        : 'Go on, then. I will keep the fire and the cat. It is a hard post, but someone must hold it.');
    }
  });
}

// Using a chosen inventory item on a hotspot.
export function useItemOnHotspot(game, itemId, hotspot) {
  const s = game.state;
  const f = s.flags;
  const id = hotspot.id;
  if (itemId === 'key' && id === 'lighthouse-door' && !f.doorUnlocked) {
    unlockLighthouse(game, hotspot);
    return;
  }
  if (itemId === 'hook' && id === 'tide-pool') { fishInTidePool(game, hotspot); return; }
  if (itemId === 'oil' && id === 'fireplace') { warmTheOil(game, hotspot); return; }
  if (itemId === 'tea' && id === 'tomas') {
    removeItem(s, 'tea');
    f.teaGiven = true;
    game.sound?.chime();
    say(game, 'tomas', 'Tea with honey. You remembered. …Right. No more self-pity; we have a lamp to light, you and I.');
    say(game, 'mara', 'You supervise from the chair. I will do the stairs.');
    return;
  }
  if (id === 'great-lamp' && ['warmOil', 'oil', 'wick', 'matches'].includes(itemId)) {
    if (itemId === 'matches' && !(f.lampOiled && f.wickFitted)) {
      say(game, 'mara', 'Not yet — a match now would only light my disappointment. Oil and wick first.');
    } else {
      tendTheLamp(game, hotspot);
    }
    return;
  }
  if (itemId === 'matches' && id === 'fireplace') {
    say(game, 'mara', 'The fire is already lit, and storm matches are too precious to waste on showing off.');
    return;
  }
  if (itemId === 'hook' && id === 'lantern-post') {
    say(game, 'mara', 'I will not poke the magpie’s nest. She has a long memory and a sharp beak.');
    return;
  }
  if (itemId === 'scissors' && id === 'sailcloth-crate') {
    say(game, 'mara', 'Take the sailcloth first, then cut it somewhere the wind cannot steal the pieces.');
    return;
  }
  say(game, 'mara', `The ${ITEMS[itemId].name.toLowerCase()} will not help with that.`);
}

// Combining two inventory items.
export function combineItems(game, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'sailcloth+scissors') {
    removeItem(game.state, 'sailcloth');
    giveItem(game.state, 'wick');
    game.state.flags.wickMade = true;
    game.sound?.pickup();
    say(game, 'mara', 'Snip, snip — a neat cotton wick, cut square as the manual demands.');
    return true;
  }
  if (pair === 'matches+oil' || pair === 'matches+warmOil') {
    say(game, 'mara', 'Absolutely not. The oil goes in the lamp, the match goes to the wick, and we all stay un-singed.');
    return true;
  }
  if (pair === 'hook+key') {
    say(game, 'mara', 'The key is already rescued. The hook can retire with honours.');
    return true;
  }
  say(game, 'mara', 'Those two have nothing to say to each other.');
  return false;
}

export function examineItem(game, itemId) {
  say(game, 'mara', ITEMS[itemId].blurb);
  if (itemId === 'notebook') say(game, 'note', `Objective: ${objectiveFor(game.state)}`);
}

// Right-click examination lines, one per hotspot.
export function examineHotspot(game, hotspot) {
  const lines = {
    'cottage-door': 'Tomas’s cottage, windows glowing. Smoke from the chimney bends sideways in the wind.',
    'sailcloth-crate': 'Crates of salt fish and a scrap of clean cotton sailcloth, weighted against the wind.',
    'notice-board': 'Tide tables, a lost-dog notice, and the harbour master’s very firm handwriting.',
    'tide-pool': 'A rock pool full of green water, crabs, and — down deep — a brass glint.',
    'lantern-post': 'The harbour lantern, unlit, with a magpie’s nest of twigs and stolen ribbon in its bracket.',
    'lighthouse-door': 'Iron-bound oak, painted saltglass green. The lock is big, brass, and unimpressed by me.',
    'rowboat': '“Patience”, tarred and tidy, oars shipped, bailer ready. Tomas trusts her more than the pier.',
    'boat-hook': 'An ash boat hook, brass-tipped, leaning where Tomas left it.',
    'gullwick-rock': 'Black rock and white water. The reason this lighthouse exists.',
    fireplace: 'Peat fire, kettle crane, and a cat-shaped scorch of contentment on the rug.',
    'cottage-window': 'Rain, sea, and the first stars fighting through cloud.',
    bookshelf: 'Tide tables, knot manuals, and a Keeper’s Manual with a cracked spine.',
    'sewing-basket': 'Wool, buttons, darning mushroom — and stork scissors, sharp as gossip.',
    cat: 'Pickle: ginger, round, and entirely in charge of the cottage.',
    tomas: 'Tomas, keeper of Gullwick for thirty years, currently defeated by one stair.',
    cupboard: 'The oil cupboard: lamp oil, chimney glasses, and tools in labelled tins.',
    kettle: 'A blackened kettle, always on the verge of singing.',
    'cottage-exit': 'The door to the harbour, and the weather beyond it.',
    'stairs-door': 'Ninety-eight iron stairs down. I counted them as a child and I count them still.',
    clockwork: 'Brass gears, a great weight, and the crank that turns the lens. It ticks even at rest.',
    'great-lamp': 'The great lamp inside her saltglass lens — prisms, brass, and a hundred years of light.',
    'storm-window': 'The storm, framed in iron and glass, doing its worst beautifully.',
    logbook: 'The keeper’s log: weather, ships, and Tomas’s dry remarks in pencil.',
    telescope: 'A brass telescope on a tripod, polished by thirty years of sleeves.',
  };
  say(game, 'mara', lines[hotspot.id] || 'Nothing remarkable.');
}

const HINTS = {
  'meet-tomas': [
    'Tomas’s cottage is the lit building on the left. Click its door.',
    'Go into the cottage and talk to Tomas — he knows why the lamp is dark.',
  ],
  'ask-key': [
    'Tomas knows where the spare lighthouse key is. Ask him.',
    'Talk to Tomas and choose “How do I get into the lighthouse?”',
  ],
  'find-hook': [
    'The key is in the tide pool, too deep for hands. Something long would reach it.',
    'Take the boat hook leaning by the rowboat “Patience”, then click the tide pool.',
  ],
  'fish-key': [
    'You have the boat hook. The tide pool glints with brass.',
    'Click the tide pool and Mara will fish the key out with the hook.',
  ],
  unlock: [
    'Brass key, green door. You know the way.',
    'Click the lighthouse door — Mara will unlock it with the key.',
  ],
  'oil-and-wick': [
    'The lamp needs warm oil and a cotton wick. Both start in the cottage.',
    'Oil is in Tomas’s cupboard (warm it at his fire); cut sailcloth from the dock crate with his sewing scissors.',
  ],
  oil: [
    'Cold oil smokes. Tomas’s fire is warm, and so is his cupboard’s oil can.',
    'Take the oil from the cottage cupboard, then click the fireplace to warm it.',
  ],
  wick: [
    'Cotton drinks oil. There is cotton sailcloth on the dock, and scissors in the cottage.',
    'Take the sailcloth and the sewing scissors, then use the scissors on the sailcloth in your inventory.',
  ],
  fill: [
    'Warm oil and a wick, both ready. The lamp room waits.',
    'Click the great lamp to fill it, again to fit the wick, again to light it.',
  ],
  light: [
    'Oil in, wick fitted. What is in your pocket that strikes?',
    'Click the great lamp — Mara will light it with a storm match.',
  ],
  crank: [
    'A lit lamp that does not turn only lights one patch of sea.',
    'Click the clockwork crank three times to set the lens turning.',
  ],
  done: ['The light turns again. Sit back and watch the Petrel come home.'],
};

// Tiered hints: first a nudge, then the plain answer. Counted for the
// ending card, because honest bookkeeping is a keeper’s virtue.
export function hintFor(game) {
  const stage = stageFor(game.state);
  const tiers = HINTS[stage] || HINTS.done;
  const tier = Math.min(game.state.hintTier, tiers.length - 1);
  game.state.hintTier += 1;
  game.state.hintsUsed += 1;
  say(game, 'note', tiers[tier]);
}
