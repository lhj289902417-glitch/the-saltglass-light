// state.js — the whole game state in one plain object, plus the item
// catalogue and the helpers that read or change it. No drawing, no DOM:
// story.js drives the plot by flipping flags here, and every painter only
// reads. Keeping state this small is what lets shots.js rebuild any moment
// of the game for a screenshot.

export const VIEW = { w: 1280, h: 720, sceneH: 552, panelY: 552 };

export const ITEMS = {
  matches: {
    name: 'Storm matches',
    blurb: 'Waxed matches in a tin box. They will light in a gale, the label swears.',
  },
  notebook: {
    name: "Keeper's notebook",
    blurb: 'Tomas lent it to me. Press H, or click Hint, and I will think out loud.',
  },
  hook: {
    name: 'Boat hook',
    blurb: 'A long ash pole with a brass hook. Good for reaching what hands cannot.',
  },
  key: {
    name: 'Brass key',
    blurb: 'The spare lighthouse key, green at the edges from its bath in the tide pool.',
  },
  oil: {
    name: 'Lamp oil',
    blurb: 'A dented can of lamp oil, thick and sluggish with the cold.',
  },
  warmOil: {
    name: 'Warm lamp oil',
    blurb: 'Warmed by the fire, the oil pours like honey now.',
  },
  sailcloth: {
    name: 'Sailcloth scrap',
    blurb: 'A clean square of cotton sailcloth from the crate on the dock.',
  },
  scissors: {
    name: 'Sewing scissors',
    blurb: 'Small, sharp, and shaped like a stork. Tomas mends his socks with these.',
  },
  wick: {
    name: 'Cotton wick',
    blurb: 'A neat strip of sailcloth, cut to wick width. It should drink the oil well.',
  },
  tea: {
    name: 'Mug of tea',
    blurb: 'Strong tea with honey, the way Tomas takes it when the weather turns.',
  },
};

export function createState() {
  return {
    scene: 'harbor', // 'harbor' | 'cottage' | 'lamp'
    started: false, // title screen dismissed
    ended: false, // the light is turning again
    mara: { x: 430, y: 508, tx: 430, ty: 508, facing: 1, walking: false, stepPhase: 0 },
    pendingAction: null, // runs when Mara arrives at her walk target
    hoverId: null, // hotspot under the cursor
    selectedItem: null, // inventory item chosen for "use X on ..."
    inventory: ['matches', 'notebook'],
    flags: {
      metTomas: false,
      askedKey: false,
      askedLamp: false,
      askedBoat: false,
      hookTaken: false,
      keyTaken: false,
      doorUnlocked: false,
      oilTaken: false,
      oilWarm: false,
      clothTaken: false,
      scissorsTaken: false,
      wickMade: false,
      lampOiled: false,
      wickFitted: false,
      lampLit: false,
      crankTurns: 0,
      teaMade: false,
      teaGiven: false,
      catPets: 0,
      readManual: false,
      readLogbook: false,
      readBoard: false,
    },
    hintsUsed: 0,
    hintTier: 0,
    startedAt: 0, // performance.now() when play began, for the ending card
    fade: 0, // 0..1 black overlay while travelling between scenes
    fadeTarget: null,
    sparkles: [], // little bursts where something was picked up or solved
    beamAngle: -0.6,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function replaceItem(state, from, to) {
  const at = state.inventory.indexOf(from);
  if (at >= 0) state.inventory[at] = to;
  else giveItem(state, to);
  if (state.selectedItem === from) state.selectedItem = to;
}

// The one-line objective shown in the bottom panel. It always names the
// next story beat, so a player who returns after a break knows the job.
export function objectiveFor(state) {
  const f = state.flags;
  if (state.ended) return 'The light turns again. Gullwick is safe tonight.';
  if (f.lampLit) return 'Wind the clockwork crank — three full turns.';
  if (f.lampOiled && f.wickFitted) return 'Light the lamp with the storm matches.';
  if (f.doorUnlocked && f.oilWarm && f.wickMade) return 'In the lamp room: fill the lamp and fit the wick.';
  if (f.doorUnlocked) return 'The lamp needs warm oil and a fresh cotton wick.';
  if (hasItem(state, 'key')) return 'Unlock the lighthouse door with the brass key.';
  if (f.askedKey) return 'Fish the spare key out of the tide pool.';
  if (f.metTomas) return 'Find a way into the lighthouse.';
  return 'The lamp is dark. Ask Tomas in the cottage what happened.';
}

// Which puzzle stage the player is on, for the tiered hint system.
export function stageFor(state) {
  const f = state.flags;
  if (state.ended) return 'done';
  if (f.lampLit) return 'crank';
  if (f.lampOiled && f.wickFitted) return 'light';
  if (f.doorUnlocked && f.oilWarm && f.wickMade) return 'fill';
  if (f.doorUnlocked && !f.oilWarm && !f.wickMade) return 'oil-and-wick';
  if (f.doorUnlocked && !f.oilWarm) return 'oil';
  if (f.doorUnlocked && !f.wickMade) return 'wick';
  if (hasItem(state, 'key')) return 'unlock';
  if (f.askedKey && hasItem(state, 'hook')) return 'fish-key';
  if (f.askedKey) return 'find-hook';
  if (f.metTomas) return 'ask-key';
  return 'meet-tomas';
}
