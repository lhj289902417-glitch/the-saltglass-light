// paint-ui.js — everything that is not scenery: the wooden bottom panel
// with the objective and inventory strip, item icons, the dialogue box
// with portraits and choice buttons, hotspot markers, the title card and
// the ending card. Layout numbers are exported for main.js hit-testing.

import { DIALOGUE_BOX, choiceRect, speakerName } from './dialogue.js';
import { paintPortrait } from './paint-people.js';
import { ellipse, glow, line, planks, poly, roundRectPath, wrapText } from './paint-utils.js';
import { hotspotsOf } from './scenes.js';
import { ITEMS, VIEW, objectiveFor } from './state.js';
import { labelFor, markerVisible } from './story.js';

export const SLOT_COUNT = 8;
export function slotRect(index) {
  return { x: 452 + index * 62, y: 600, w: 56, h: 68 };
}

export const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 972, y: 592, w: 128, h: 44 },
  { id: 'sound', label: 'Sound (M)', x: 1112, y: 592, w: 128, h: 44 },
  { id: 'restart', label: 'Restart', x: 972, y: 646, w: 268, h: 40 },
];
export const TITLE_BUTTON = { x: 490, y: 468, w: 300, h: 62 };
export const ENDING_BUTTON = { x: 420, y: 452, w: 240, h: 56 };

function brassButton(ctx, rect, label, active, t) {
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, active ? '#8a6d2f' : '#4c3a20');
  grad.addColorStop(1, active ? '#6e5622' : '#332612');
  ctx.fillStyle = grad;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#f6e8c4';
  ctx.font = '600 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

// Pulsing brass rings over usable things; the hovered one gets its label.
export function paintMarkers(ctx, game, t) {
  const s = game.state;
  if (!s.started || s.ended) return;
  for (const hotspot of hotspotsOf(s.scene)) {
    if (!markerVisible(game, hotspot)) continue;
    const { x, y } = hotspot.marker;
    const hovered = s.hoverId === hotspot.id;
    const pulse = 1 + Math.sin(t * 3.4 + x * 0.05) * 0.16;
    const r = (hovered ? 15 : 10.5) * pulse;
    glow(ctx, x, y, r * 2.6, 'rgba(255,214,130,0.85)', hovered ? 0.75 : 0.42);
    ctx.strokeStyle = hovered ? '#ffe9b0' : 'rgba(232,196,110,0.95)';
    ctx.lineWidth = hovered ? 3.6 : 2.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, x, y, hovered ? 4.4 : 3.2, hovered ? 4.4 : 3.2, '#ffe9b0');
    if (hovered) paintLabelPill(ctx, game, hotspot, x, y - r - 14);
  }
}

function paintLabelPill(ctx, game, hotspot, cx, cy) {
  const s = game.state;
  const { verb, label } = labelFor(game, hotspot);
  const text = s.selectedItem
    ? `Use ${ITEMS[s.selectedItem].name} on ${label}`
    : `${verb} ${label}`;
  ctx.font = '600 23px Georgia, serif';
  const w = ctx.measureText(text).width + 34;
  const x = Math.max(10, Math.min(VIEW.w - w - 10, cx - w / 2));
  const y = Math.max(8, cy - 40);
  ctx.fillStyle = 'rgba(18,24,38,0.92)';
  roundRectPath(ctx, x, y, w, 42, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, x, y, w, 42, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 29);
}

export function paintSparkles(ctx, game) {
  for (const sp of game.state.sparkles) {
    const age = game.now - sp.born;
    if (age > 900) continue;
    const k = age / 900;
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2 + sp.seed;
      const d = 12 + k * 52;
      const x = sp.x + Math.cos(a) * d;
      const y = sp.y + Math.sin(a) * d * 0.7 - k * 26;
      ellipse(ctx, x, y, 3.4 - k * 1.8, 3.4 - k * 1.8, '#ffe9b0');
    }
  }
  ctx.globalAlpha = 1;
}

// The bottom panel: objective and action line on the left, the inventory
// strip in the middle, Hint / Sound / Restart on the right.
export function paintPanel(ctx, game, t, ui) {
  const s = game.state;
  planks(ctx, 0, VIEW.panelY, VIEW.w, VIEW.h - VIEW.panelY, '#4c3822', '#2a1d12', 4, 53);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(0, VIEW.panelY, VIEW.w, 4);
  ctx.fillStyle = 'rgba(255,220,160,0.16)';
  ctx.fillRect(0, VIEW.panelY + 4, VIEW.w, 3);

  // Objective block.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9a24a';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('OBJECTIVE', 26, VIEW.panelY + 30);
  ctx.fillStyle = '#f2e7c9';
  ctx.font = '20px Georgia, serif';
  const objectiveLines = wrapText(ctx, objectiveFor(s), 398).slice(0, 2);
  objectiveLines.forEach((text, i) => ctx.fillText(text, 26, VIEW.panelY + 58 + i * 25));
  // Action line: what a click will do right now.
  ctx.font = '600 23px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(ui.actionText, 26, VIEW.panelY + 138);

  // Inventory strip.
  ctx.fillStyle = '#c9a24a';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('INVENTORY — click an item, then a thing to use it on', 452, VIEW.panelY + 30);
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const rect = slotRect(i);
    const itemId = s.inventory[i];
    const selected = itemId && s.selectedItem === itemId;
    const hovered = ui.hoverSlot === i && itemId;
    const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    grad.addColorStop(0, selected ? '#6e5622' : '#2e2114');
    grad.addColorStop(1, selected ? '#4c3a16' : '#1e150c');
    ctx.fillStyle = grad;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9b0' : hovered ? '#e8c46e' : 'rgba(201,162,74,0.55)';
    ctx.lineWidth = selected ? 3.4 : 2;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 9);
    ctx.stroke();
    if (itemId) {
      if (selected) glow(ctx, rect.x + rect.w / 2, rect.y + rect.h / 2, 44, 'rgba(255,214,130,0.9)', 0.55);
      paintItemIcon(ctx, itemId, rect.x + rect.w / 2, rect.y + rect.h / 2, 46);
      ctx.fillStyle = 'rgba(242,231,201,0.85)';
      ctx.font = '600 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), rect.x + 11, rect.y + 16);
      ctx.textAlign = 'left';
    }
  }
  // Hovered / selected item name under the strip.
  const namedItem = ui.hoverSlot != null ? s.inventory[ui.hoverSlot] : s.selectedItem;
  if (namedItem) {
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '600 20px Georgia, serif';
    ctx.fillText(ITEMS[namedItem].name, 452, VIEW.panelY + 146);
  }

  for (const button of BUTTONS) {
    const label = button.id === 'sound' && game.sound.muted ? 'Sound off' : button.label;
    brassButton(ctx, button, label, ui.hoverButton === button.id, t);
  }
  ctx.fillStyle = 'rgba(242,231,201,0.72)';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click walk · E use · Space talk · right-click look', 1106, VIEW.panelY + 156);
  ctx.textAlign = 'left';
}

// One painted icon per inventory item, centred at (x, y).
export function paintItemIcon(ctx, itemId, x, y, size) {
  const u = size / 46;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  switch (itemId) {
    case 'matches': {
      ctx.fillStyle = '#a83c32';
      roundRectPath(ctx, -17, -11, 34, 24, 4);
      ctx.fill();
      ctx.fillStyle = '#f2ead2';
      roundRectPath(ctx, -12, -6, 24, 14, 3);
      ctx.fill();
      line(ctx, -6, -16, 8, -26, '#d8b98a', 4);
      ellipse(ctx, 10, -27, 4.6, 4.6, '#e86a3a');
      ellipse(ctx, 10, -27, 2.2, 2.2, '#ffd98a');
      break;
    }
    case 'notebook': {
      ctx.fillStyle = '#31556e';
      roundRectPath(ctx, -14, -19, 28, 38, 4);
      ctx.fill();
      ctx.fillStyle = '#f2ead2';
      roundRectPath(ctx, -9, -14, 18, 28, 2);
      ctx.fill();
      ctx.strokeStyle = '#8a7a55';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) line(ctx, -5, -8 + i * 7, 5, -8 + i * 7, '#8a7a55', 2);
      ellipse(ctx, 0, -16, 4, 4, '#c9a24a');
      break;
    }
    case 'hook': {
      line(ctx, -14, 20, 10, -14, '#a87e4e', 6);
      ctx.strokeStyle = '#c9a24a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(14, -16, 10, Math.PI * 0.85, Math.PI * 2.1);
      ctx.stroke();
      break;
    }
    case 'key': {
      ctx.strokeStyle = '#d8b45e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-10, -8, 10, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, -3, -1, 17, 17, '#d8b45e', 6);
      line(ctx, 10, 10, 10, 19, '#d8b45e', 5);
      line(ctx, 17, 17, 17, 24, '#d8b45e', 5);
      break;
    }
    case 'oil':
    case 'warmOil': {
      ctx.fillStyle = itemId === 'warmOil' ? '#b8622e' : '#8a4a2e';
      roundRectPath(ctx, -15, -6, 30, 28, 6);
      ctx.fill();
      poly(ctx, [[-9, -6], [-3, -19], [5, -19], [10, -6]], '#a85a38');
      ellipse(ctx, 1, -21, 6, 4, '#c9a24a');
      ctx.strokeStyle = '#6e3a22';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.arc(17, 8, 10, -1.2, 1.2);
      ctx.stroke();
      ctx.fillStyle = '#f2ead2';
      roundRectPath(ctx, -10, 2, 20, 13, 3);
      ctx.fill();
      ctx.fillStyle = '#5d3a22';
      ctx.font = '700 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OIL', 0, 12);
      if (itemId === 'warmOil') {
        glow(ctx, 0, 4, 30, 'rgba(255,190,95,0.9)', 0.5);
      }
      break;
    }
    case 'sailcloth': {
      poly(ctx, [[-18, -14], [16, -18], [19, 10], [4, 4], [-6, 16], [-17, 8]], '#e6dcc4');
      poly(ctx, [[-18, -14], [16, -18], [17, -6], [-16, -2]], '#f2ead2');
      ctx.strokeStyle = 'rgba(160,145,110,0.8)';
      ctx.lineWidth = 2;
      line(ctx, -6, -15, -8, 10, 'rgba(160,145,110,0.8)', 2);
      line(ctx, 6, -17, 4, 6, 'rgba(160,145,110,0.8)', 2);
      break;
    }
    case 'scissors': {
      ctx.strokeStyle = '#d8dde2';
      ctx.lineWidth = 4.4;
      line(ctx, -12, 14, 13, -18, '#d8dde2', 4.4);
      line(ctx, 12, 14, -13, -18, '#c2c9d1', 4.4);
      ctx.beginPath();
      ctx.arc(-14, 18, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14, 18, 7, 0, Math.PI * 2);
      ctx.stroke();
      ellipse(ctx, 0, -2, 3.6, 3.6, '#8a6d2f');
      break;
    }
    case 'wick': {
      poly(ctx, [[-7, 20], [-7, -16], [7, -16], [7, 20], [0, 14]], '#f2ead2');
      ctx.strokeStyle = 'rgba(180,160,120,0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) line(ctx, -7, -8 + i * 8, 7, -8 + i * 8, 'rgba(180,160,120,0.8)', 2);
      glow(ctx, 0, -18, 18, 'rgba(255,230,170,0.9)', 0.45);
      break;
    }
    case 'tea': {
      ctx.fillStyle = '#31556e';
      roundRectPath(ctx, -15, -8, 30, 28, 5);
      ctx.fill();
      ctx.strokeStyle = '#31556e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(19, 5, 9, -1.2, 1.2);
      ctx.stroke();
      ellipse(ctx, 0, -8, 15, 4.4, '#6e4520');
      ctx.strokeStyle = 'rgba(255,250,238,0.85)';
      ctx.lineWidth = 2.6;
      for (const dx of [-6, 4]) {
        ctx.beginPath();
        ctx.moveTo(dx, -14);
        ctx.quadraticCurveTo(dx + 4, -22, dx, -29);
        ctx.stroke();
      }
      break;
    }
    default:
      ellipse(ctx, 0, 0, 12, 12, '#c9a24a');
  }
  ctx.restore();
}

// The dialogue box: portrait, name, typewriter text, choice buttons.
// A plain line gets a compact box low in the scene so Mara and the
// hotspots stay visible above it; a choice grows taller for its buttons.
export function paintDialogue(ctx, game, t, ui) {
  const current = game.dialogue.current;
  if (!current) return;
  const box = current.kind === 'choice'
    ? DIALOGUE_BOX
    : { ...DIALOGUE_BOX, y: 414, h: 128 };
  ctx.fillStyle = 'rgba(14,20,34,0.94)';
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,74,0.4)';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, box.x + 7, box.y + 7, box.w - 14, box.h - 14, 13);
  ctx.stroke();

  paintPortrait(ctx, current.speaker, box.x + 66, box.y + box.h / 2, 46, t);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(speakerName(current.speaker), box.x + 128, box.y + 34);

  ctx.fillStyle = '#f6eedd';
  ctx.font = '24px Georgia, serif';
  const visible = current.text.slice(0, Math.floor(game.dialogue.typed));
  const lines = wrapText(ctx, visible, box.w - 164).slice(0, 3);
  lines.forEach((text, i) => ctx.fillText(text, box.x + 128, box.y + 66 + i * 30));

  if (current.kind === 'choice') {
    current.options.forEach((option, i) => {
      const rect = choiceRect(i, current.options.length);
      const hovered = ui.hoverChoice === i;
      const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
      grad.addColorStop(0, hovered ? '#6e5622' : '#2c3a52');
      grad.addColorStop(1, hovered ? '#4c3a16' : '#1c283c');
      ctx.fillStyle = grad;
      roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#ffe9b0' : 'rgba(201,162,74,0.7)';
      ctx.lineWidth = hovered ? 3 : 2;
      roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '600 20px Georgia, serif';
      ctx.fillText(`${i + 1}. ${option}`, rect.x + 16, rect.y + rect.h / 2 + 7);
    });
  } else {
    ctx.fillStyle = 'rgba(255,233,176,0.85)';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'right';
    const blink = Math.sin(t * 4) > -0.2;
    if (blink) ctx.fillText('click / Space ▸', box.x + box.w - 24, box.y + box.h - 20);
    ctx.textAlign = 'left';
  }
}

export function paintTitle(ctx, game, t, ui) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.sceneH);
  grad.addColorStop(0, 'rgba(10,14,30,0.55)');
  grad.addColorStop(0.55, 'rgba(10,14,30,0.28)');
  grad.addColorStop(1, 'rgba(10,14,30,0.62)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.sceneH);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a24a';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('G U L L W I C K   H A R B O U R   ·   D U S K', 640, 104);
  ctx.font = '700 92px Georgia, serif';
  ctx.fillStyle = 'rgba(8,10,22,0.65)';
  ctx.fillText('The Saltglass Light', 644, 196);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('The Saltglass Light', 640, 190);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillStyle = '#f2e7c9';
  const blurb = wrapText(
    ctx,
    'The lamp is dark, the keeper is laid up with a sprained ankle, and the mail boat rounds the rock at midnight. You are Mara, the apprentice. Relight the light.',
    820,
  );
  blurb.forEach((text, i) => ctx.fillText(text, 640, 252 + i * 38));
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = 'rgba(242,231,201,0.92)';
  ctx.fillText('Click to walk and use · right-click to look · WASD + E · H for a hint', 640, 402);
  ctx.fillText('A short point-and-click adventure in three scenes', 640, 436);
  brassButton(ctx, TITLE_BUTTON, 'Begin the evening ▸', ui.hoverTitle, t);
  ctx.textAlign = 'left';
}

export function paintEnding(ctx, game, t, ui) {
  const s = game.state;
  ctx.fillStyle = 'rgba(8,12,26,0.42)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.sceneH);
  const card = { x: 250, y: 84, w: 580, h: 428 };
  const cx = card.x + card.w / 2;
  ctx.fillStyle = 'rgba(16,24,42,0.94)';
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 22);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3.4;
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 22);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('The light turns again', cx, card.y + 76);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#f2e7c9';
  const lines = wrapText(
    ctx,
    'The beam sweeps the storm, the Petrel answers with her own lights, and Gullwick Rock slides safely past her hull. Tomas is already planning to tell the story as if he climbed the stairs himself.',
    500,
  );
  lines.forEach((text, i) => ctx.fillText(text, cx, card.y + 126 + i * 34));
  const minutes = Math.max(1, Math.round((game.now - s.startedAt) / 60000));
  const stats = [
    `Evening’s work: about ${minutes} minute${minutes === 1 ? '' : 's'}`,
    `Hints taken: ${s.hintsUsed} · Cat petted: ${s.flags.catPets} time${s.flags.catPets === 1 ? '' : 's'}`,
    s.flags.teaGiven ? 'Tomas got his tea. A keeper’s thanks, earned.' : 'Tomas never got his tea. He will mention it.',
  ];
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  stats.forEach((text, i) => ctx.fillText(text, cx, card.y + 126 + lines.length * 34 + 26 + i * 32));
  brassButton(ctx, ENDING_BUTTON, 'Play again', ui.hoverEnding, t);
  ctx.textAlign = 'left';
}
