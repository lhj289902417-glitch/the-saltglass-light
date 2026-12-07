// shots.js — reproducible screenshot states. ?shot=cover (or cottage,
// lamp, ending) rebuilds a real moment of play — same state, flags,
// inventory and dialogue a player would have — and main.js freezes the
// clock, so the screenshots in screenshots/ are honest renders of the
// game exactly as shipped.

function setLine(game, speaker, text) {
  game.dialogue.queue = [];
  game.dialogue.current = { kind: 'line', speaker, text };
  game.dialogue.typed = text.length;
}

function placeMara(game, x, y, facing, walking = false) {
  Object.assign(game.state.mara, { x, y, tx: x, ty: y, facing, walking, stepPhase: 0.9 });
}

export function applyShotState(game, name) {
  const s = game.state;
  const f = s.flags;
  s.started = true;
  s.startedAt = game.now - 6 * 60000;

  if (name === 'cover') {
    // Mid-evening on the harbour: hook in hand, key still glinting,
    // the locked lighthouse door under the cursor.
    s.scene = 'harbor';
    s.inventory = ['matches', 'notebook', 'hook'];
    f.metTomas = true;
    f.askedKey = true;
    f.hookTaken = true;
    placeMara(game, 560, 512, 1, true);
    s.hoverId = 'lighthouse-door';
    setLine(game, 'mara', 'The mail boat rounds Gullwick Rock at midnight. That lamp has to burn — key first, then oil, wick and flame.');
  } else if (name === 'cottage') {
    // Tomas, horizontal and helpful, mid-conversation.
    s.scene = 'cottage';
    s.inventory = ['matches', 'notebook', 'oil', 'scissors'];
    f.metTomas = true;
    f.askedKey = true;
    f.hookTaken = true;
    f.keyTaken = true;
    f.oilTaken = true;
    f.scissorsTaken = true;
    f.catPets = 1;
    placeMara(game, 118, 516, 1);
    game.dialogue.queue = [];
    game.dialogue.current = {
      kind: 'choice',
      speaker: 'tomas',
      text: 'Warm oil, a cotton wick, and three turns of the crank. What else do you need to know?',
      options: [
        'How do I get into the lighthouse?',
        'What does the lamp need?',
        'When is the mail boat due?',
        'I will get the light turning.',
      ],
      onPick: null,
    };
    game.dialogue.typed = game.dialogue.current.text.length;
  } else if (name === 'lamp') {
    // The great lamp filled and wicked, storm match selected.
    s.scene = 'lamp';
    s.inventory = ['matches', 'notebook', 'key', 'scissors'];
    Object.assign(f, {
      metTomas: true, askedKey: true, askedLamp: true, hookTaken: true,
      keyTaken: true, doorUnlocked: true, oilTaken: true, oilWarm: true,
      clothTaken: true, scissorsTaken: true, wickMade: true,
      lampOiled: true, wickFitted: true,
    });
    placeMara(game, 842, 518, -1);
    s.selectedItem = 'matches';
    s.hoverId = 'great-lamp';
    setLine(game, 'mara', 'Warm oil in, cotton wick fitted square. Now — one storm match, and a steady hand.');
  } else if (name === 'ending') {
    // The beam sweeping the harbour, the Petrel safe, the card up.
    s.scene = 'harbor';
    s.inventory = ['matches', 'notebook', 'key', 'scissors'];
    Object.assign(f, {
      metTomas: true, askedKey: true, askedLamp: true, askedBoat: true,
      hookTaken: true, keyTaken: true, doorUnlocked: true, oilTaken: true,
      oilWarm: true, clothTaken: true, scissorsTaken: true, wickMade: true,
      lampOiled: true, wickFitted: true, lampLit: true, crankTurns: 3,
      teaMade: true, teaGiven: true, catPets: 3,
    });
    s.ended = true;
    s.beamAngle = 2.82;
    placeMara(game, 905, 512, -1);
  }
}
