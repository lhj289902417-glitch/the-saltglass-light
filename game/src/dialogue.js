// dialogue.js — a tiny conversation engine. Lines queue up, the player
// clicks (or presses Space) to advance, and a choice line offers buttons
// that story.js answers. Layout constants live here so paint-ui.js draws
// the box and main.js hit-tests the choices from the same numbers.

export const DIALOGUE_BOX = { x: 190, y: 338, w: 900, h: 204 };
export const CHOICE_ROW_H = 40;

export function createDialogue() {
  return { queue: [], current: null, shownAt: 0, typed: 0 };
}

// Queue one spoken line. Speaker is 'mara' | 'tomas' | 'cat' | 'note'.
export function say(game, speaker, text) {
  game.dialogue.queue.push({ kind: 'line', speaker, text });
  pumpDialogue(game);
}

// Queue a line with clickable answers. onPick(index) runs when chosen.
export function choose(game, speaker, text, options, onPick) {
  game.dialogue.queue.push({ kind: 'choice', speaker, text, options, onPick });
  pumpDialogue(game);
}

export function pumpDialogue(game) {
  const d = game.dialogue;
  if (!d.current && d.queue.length > 0) {
    d.current = d.queue.shift();
    d.shownAt = game.now;
    d.typed = 0;
  }
}

export function dialogueBusy(game) {
  return Boolean(game.dialogue.current);
}

// Advance a plain line. Returns true when the click was consumed.
export function advanceDialogue(game) {
  const d = game.dialogue;
  if (!d.current) return false;
  if (d.current.kind === 'choice') return true; // must pick an answer
  // First click finishes the typewriter, second click moves on.
  if (d.typed < d.current.text.length) {
    d.typed = d.current.text.length;
    return true;
  }
  d.current = null;
  pumpDialogue(game);
  return true;
}

export function pickChoice(game, index) {
  const d = game.dialogue;
  if (!d.current || d.current.kind !== 'choice') return false;
  const { onPick } = d.current;
  d.current = null;
  if (onPick) onPick(index);
  pumpDialogue(game);
  return true;
}

// Rectangle of choice button i, shared by painter and input. Choices sit
// in a two-column grid under the spoken line, so four answers fit the box.
export function choiceRect(index, count) {
  const box = DIALOGUE_BOX;
  const columns = count > 2 ? 2 : 1;
  const gap = 10;
  const areaX = box.x + 128;
  const areaW = box.w - 156;
  const w = (areaW - gap * (columns - 1)) / columns;
  const col = index % columns;
  const row = Math.floor(index / columns);
  return {
    x: areaX + col * (w + gap),
    y: box.y + 104 + row * (CHOICE_ROW_H + 8),
    w,
    h: CHOICE_ROW_H,
  };
}

export function speakerName(speaker) {
  if (speaker === 'mara') return 'Mara';
  if (speaker === 'tomas') return 'Tomas, the keeper';
  if (speaker === 'cat') return 'Pickle';
  return 'Notebook';
}
