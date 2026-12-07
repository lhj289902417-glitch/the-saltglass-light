// main.js — boot, input and the frame loop for The Saltglass Light.
// Clicking a hotspot walks Mara to it and then acts; clicking ground just
// walks. Keyboard: WASD/arrows move, E uses, Space talks, H hints,
// M mutes, 1-8 picks an inventory item. ?shot=cover|cottage|lamp|ending
// freezes a reproducible moment for screenshots (see shots.js).

import { SoundBoard } from './audio.js';
import {
  advanceDialogue, choiceRect, createDialogue, dialogueBusy, pickChoice,
} from './dialogue.js';
import { paintCottage, paintCottageForeground } from './paint-cottage.js';
import { paintHarbor, paintHarborForeground } from './paint-harbor.js';
import { paintLampForeground, paintLampRoom } from './paint-lamp.js';
import { paintMara } from './paint-people.js';
import {
  BUTTONS, ENDING_BUTTON, SLOT_COUNT, TITLE_BUTTON, paintDialogue,
  paintEnding, paintMarkers, paintPanel, paintSparkles, paintTitle, slotRect,
} from './paint-ui.js';
import { SCENES, hotspotAt, hotspotById, hotspotsOf } from './scenes.js';
import { applyShotState } from './shots.js';
import { ITEMS, VIEW, createState } from './state.js';
import {
  combineItems, examineHotspot, examineItem, hintFor, interactWith,
  labelFor, openingLines, useItemOnHotspot,
} from './story.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  state: createState(),
  dialogue: createDialogue(),
  sound: new SoundBoard(),
  now: performance.now(),
  sparkle(x, y) {
    game.state.sparkles.push({ x, y, born: game.now, seed: Math.random() * 6 });
  },
  travel(scene, x, y, face) {
    game.state.fadeTarget = { scene, x, y, face };
    game.state.pendingAction = null;
  },
};

const ui = {
  mouse: { x: 640, y: 300 },
  hoverSlot: null,
  hoverButton: null,
  hoverChoice: null,
  hoverTitle: false,
  hoverEnding: false,
  actionText: 'Click to walk — hover things to see what they are',
};

const shotName = new URLSearchParams(window.location.search).get('shot');
const frozen = Boolean(shotName);
if (frozen) applyShotState(game, shotName);

const keysDown = new Set();
let lastStepSound = 0;
let nextGullAt = 9000;

function resetGame(toTitle) {
  game.state = createState();
  game.dialogue = createDialogue();
  if (!toTitle) beginPlay();
}

function beginPlay() {
  const s = game.state;
  s.started = true;
  s.startedAt = game.now;
  openingLines(game);
}

function finishGame() {
  const s = game.state;
  s.pendingEnding = false;
  s.ended = true;
  s.beamAngle = 2.82;
  game.sound.chime();
  game.travel('harbor', 905, 512, -1);
}

function clampWalk(x, y) {
  const ground = SCENES[game.state.scene].ground;
  return {
    x: Math.max(46, Math.min(1234, x)),
    y: Math.max(ground.minY, Math.min(ground.maxY, y)),
  };
}

function walkTo(x, y, action) {
  const s = game.state;
  const target = clampWalk(x, y);
  s.mara.tx = target.x;
  s.mara.ty = target.y;
  s.pendingAction = action || null;
  if (Math.abs(target.x - s.mara.x) > 6) s.mara.facing = target.x > s.mara.x ? 1 : -1;
}

// Walk to a hotspot, then interact with it (or use the selected item).
function goAndUse(hotspot) {
  const s = game.state;
  const itemId = s.selectedItem;
  walkTo(hotspot.walk.x, hotspot.walk.y, () => {
    s.mara.facing = hotspot.walk.face;
    if (itemId) {
      useItemOnHotspot(game, itemId, hotspot);
      if (s.selectedItem === itemId) s.selectedItem = null;
    } else {
      interactWith(game, hotspot);
    }
  });
}

function update(dt) {
  const s = game.state;
  game.now = performance.now();
  game.sound.update();

  // Typewriter dialogue.
  if (game.dialogue.current) game.dialogue.typed += dt * 58;

  // Scene travel fade.
  if (s.fadeTarget) {
    s.fade = Math.min(1, s.fade + dt * 3.2);
    if (s.fade >= 1) {
      const target = s.fadeTarget;
      s.scene = target.scene;
      Object.assign(s.mara, { x: target.x, y: target.y, tx: target.x, ty: target.y, facing: target.face, walking: false });
      s.hoverId = null;
      s.fadeTarget = null;
      game.sound.setScene(s.scene);
    }
  } else if (s.fade > 0) {
    s.fade = Math.max(0, s.fade - dt * 3.2);
  }

  // The ending begins once the last line has been read.
  if (s.pendingEnding && !dialogueBusy(game) && !s.fadeTarget) finishGame();

  // The lit lens turns, sweeping the beam.
  if (s.flags.lampLit) s.beamAngle += dt * 0.34;

  // Occasional gull over the harbour.
  if (s.scene === 'harbor' && s.started && game.now > nextGullAt) {
    game.sound.gull();
    nextGullAt = game.now + 9000 + Math.random() * 9000;
  }

  if (!s.started || s.ended || dialogueBusy(game) || s.fadeTarget) {
    s.mara.walking = false;
    return;
  }

  // Keyboard walking.
  let kx = 0;
  let ky = 0;
  if (keysDown.has('a') || keysDown.has('arrowleft')) kx -= 1;
  if (keysDown.has('d') || keysDown.has('arrowright')) kx += 1;
  if (keysDown.has('w') || keysDown.has('arrowup')) ky -= 1;
  if (keysDown.has('s') || keysDown.has('arrowdown')) ky += 1;
  if (kx || ky) {
    s.pendingAction = null;
    const len = Math.hypot(kx, ky);
    const next = clampWalk(s.mara.x + (kx / len) * 290 * dt, s.mara.y + (ky / len) * 150 * dt);
    s.mara.x = next.x;
    s.mara.y = next.y;
    s.mara.tx = next.x;
    s.mara.ty = next.y;
    if (kx) s.mara.facing = kx > 0 ? 1 : -1;
    s.mara.walking = true;
    s.mara.stepPhase += dt * 10.5;
    return;
  }

  // Click-to-walk.
  const dx = s.mara.tx - s.mara.x;
  const dy = s.mara.ty - s.mara.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 4) {
    const speed = 305;
    const step = Math.min(dist, speed * dt);
    s.mara.x += (dx / dist) * step;
    s.mara.y += (dy / dist) * step * 0.72;
    if (Math.abs(dx) > 6) s.mara.facing = dx > 0 ? 1 : -1;
    s.mara.walking = true;
    s.mara.stepPhase += dt * 10.5;
    if (game.now - lastStepSound > 330) {
      game.sound.step();
      lastStepSound = game.now;
    }
  } else {
    s.mara.walking = false;
    if (s.pendingAction) {
      const action = s.pendingAction;
      s.pendingAction = null;
      action();
    }
  }
  s.sparkles = s.sparkles.filter((sp) => game.now - sp.born < 950);
}

function sceneScale() {
  const base = { harbor: 0.99, cottage: 1.05, lamp: 1.01 }[game.state.scene];
  return base * (0.93 + ((game.state.mara.y - 452) / 84) * 0.11);
}

function render(t) {
  const s = game.state;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (s.scene === 'harbor') paintHarbor(ctx, game, t);
  else if (s.scene === 'cottage') paintCottage(ctx, game, t);
  else paintLampRoom(ctx, game, t);

  const mara = s.mara;
  paintMara(ctx, mara.x, mara.y, sceneScale(), mara.facing, mara.stepPhase, t, mara.walking);

  if (s.scene === 'harbor') paintHarborForeground(ctx, t);
  else if (s.scene === 'cottage') paintCottageForeground(ctx);
  else paintLampForeground(ctx);

  paintMarkers(ctx, game, t);
  paintSparkles(ctx, game);
  paintPanel(ctx, game, t, ui);
  paintDialogue(ctx, game, t, ui);
  if (!s.started) paintTitle(ctx, game, t, ui);
  if (s.ended && !s.fadeTarget) paintEnding(ctx, game, t, ui);

  if (s.fade > 0) {
    ctx.fillStyle = `rgba(6,8,18,${s.fade})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
}

function refreshActionText() {
  const s = game.state;
  if (!s.started) { ui.actionText = 'The evening is waiting.'; return; }
  if (s.ended) { ui.actionText = 'The Petrel is safe. Well kept, Mara.'; return; }
  if (ui.hoverSlot != null && s.inventory[ui.hoverSlot]) {
    const itemId = s.inventory[ui.hoverSlot];
    ui.actionText = itemId === 'notebook'
      ? 'Read the keeper’s notebook (hint)'
      : `Select ${ITEMS[itemId].name} — right-click to look`;
    return;
  }
  const hotspot = s.hoverId ? hotspotById(s.scene, s.hoverId) : null;
  if (hotspot) {
    const { verb, label } = labelFor(game, hotspot);
    ui.actionText = s.selectedItem
      ? `Use ${ITEMS[s.selectedItem].name} on ${label}`
      : `${verb} ${label}`;
    return;
  }
  ui.actionText = s.selectedItem
    ? `Use ${ITEMS[s.selectedItem].name} on… (Esc to put away)`
    : 'Click to walk — hover things to see what they are';
}

let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (!frozen) update(dt);
  else game.now = nowMs;
  refreshActionText();
  render(frozen ? 14.25 : nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input ---------------------------------------------------------------

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function updateHover(x, y) {
  const s = game.state;
  ui.mouse = { x, y };
  ui.hoverSlot = null;
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    if (inside(slotRect(i), x, y)) ui.hoverSlot = i;
  }
  ui.hoverButton = null;
  for (const button of BUTTONS) {
    if (inside(button, x, y)) ui.hoverButton = button.id;
  }
  ui.hoverChoice = null;
  const current = game.dialogue.current;
  if (current && current.kind === 'choice') {
    current.options.forEach((option, i) => {
      if (inside(choiceRect(i, current.options.length), x, y)) ui.hoverChoice = i;
    });
  }
  ui.hoverTitle = inside(TITLE_BUTTON, x, y);
  ui.hoverEnding = inside(ENDING_BUTTON, x, y);
  const hotspot = y < VIEW.sceneH && s.started && !s.ended ? hotspotAt(s.scene, x, y) : null;
  s.hoverId = hotspot ? hotspot.id : null;
  canvas.style.cursor = (hotspot || ui.hoverSlot != null || ui.hoverButton
    || ui.hoverChoice != null || ui.hoverTitle || ui.hoverEnding) ? 'pointer' : 'default';
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toGameCoords(event);
  updateHover(x, y);
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

canvas.addEventListener('mousedown', (event) => {
  canvas.focus();
  const { x, y } = toGameCoords(event);
  updateHover(x, y);
  game.sound.ensure();
  const s = game.state;
  const rightClick = event.button === 2;

  if (!s.started) {
    if (!rightClick && inside(TITLE_BUTTON, x, y)) {
      game.sound.click();
      beginPlay();
    }
    return;
  }
  if (s.ended) {
    if (!rightClick && inside(ENDING_BUTTON, x, y)) {
      game.sound.click();
      resetGame(false);
    }
    return;
  }

  // Dialogue swallows clicks until the conversation moves on.
  if (dialogueBusy(game)) {
    const current = game.dialogue.current;
    if (current.kind === 'choice') {
      if (ui.hoverChoice != null && !rightClick) {
        game.sound.click();
        pickChoice(game, ui.hoverChoice);
      }
    } else if (!rightClick) {
      advanceDialogue(game);
    }
    return;
  }

  // Panel buttons.
  if (ui.hoverButton && !rightClick) {
    if (ui.hoverButton === 'hint') { game.sound.click(); hintFor(game); }
    if (ui.hoverButton === 'sound') { game.sound.toggleMute(); game.sound.click(); }
    if (ui.hoverButton === 'restart') { game.sound.click(); resetGame(true); }
    return;
  }

  // Inventory slots.
  if (ui.hoverSlot != null) {
    const itemId = s.inventory[ui.hoverSlot];
    if (!itemId) return;
    if (rightClick) { examineItem(game, itemId); return; }
    if (s.selectedItem && s.selectedItem !== itemId) {
      combineItems(game, s.selectedItem, itemId);
      s.selectedItem = null;
    } else if (itemId === 'notebook') {
      game.sound.click();
      hintFor(game);
    } else {
      s.selectedItem = s.selectedItem === itemId ? null : itemId;
      game.sound.click();
    }
    return;
  }

  // The scene itself.
  if (y < VIEW.sceneH) {
    const hotspot = hotspotAt(s.scene, x, y);
    if (rightClick) {
      if (hotspot) examineHotspot(game, hotspot);
      else s.selectedItem = null;
      return;
    }
    if (hotspot) goAndUse(hotspot);
    else {
      s.selectedItem = null;
      walkTo(x, Math.max(y, SCENES[s.scene].ground.minY), null);
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  keysDown.add(key);
  game.sound.ensure();
  const s = game.state;

  if (!s.started && (key === ' ' || key === 'enter')) { beginPlay(); return; }
  if (s.ended && (key === ' ' || key === 'enter')) { resetGame(false); return; }
  if (!s.started || s.ended) return;

  const current = game.dialogue.current;
  if (current && current.kind === 'choice') {
    const pick = Number.parseInt(key, 10) - 1;
    if (pick >= 0 && pick < current.options.length) pickChoice(game, pick);
    return;
  }
  if (key === ' ' || key === 'enter') {
    if (dialogueBusy(game)) advanceDialogue(game);
    return;
  }
  if (dialogueBusy(game)) return;
  if (key === 'h') hintFor(game);
  else if (key === 'm') game.sound.toggleMute();
  else if (key === 'escape') s.selectedItem = null;
  else if (key === 'e') {
    const hovered = s.hoverId ? hotspotById(s.scene, s.hoverId) : null;
    const nearest = hovered || hotspotsOf(s.scene)
      .map((h) => ({ h, d: Math.hypot(h.marker.x - s.mara.x, h.marker.y - s.mara.y) }))
      .filter((entry) => entry.d < 240)
      .sort((a, b) => a.d - b.d)[0]?.h;
    if (nearest) goAndUse(nearest);
  } else if (/^[1-8]$/.test(key)) {
    const itemId = s.inventory[Number.parseInt(key, 10) - 1];
    if (itemId === 'notebook') hintFor(game);
    else if (itemId) s.selectedItem = s.selectedItem === itemId ? null : itemId;
  }
});

window.addEventListener('keyup', (event) => {
  keysDown.delete(event.key.toLowerCase());
});
