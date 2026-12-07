// paint-lamp.js — the lamp room at the top of Gullwick: the great saltglass
// lens on its pedestal, the clockwork that turns it, the keeper’s logbook,
// a brass telescope, and the storm pressing on every pane. Lit, the lens
// becomes the brightest thing in the game.

import {
  ellipse, flame, glow, line, planks, poly, roundRectPath, seededRandom,
  speckle, verticalGradient, vignette,
} from './paint-utils.js';

export function paintLampRoom(ctx, game, t) {
  const f = game.state.flags;
  paintLampWindows(ctx, game, t);
  paintLampFloor(ctx, game);
  paintStairsDoor(ctx);
  paintClockwork(ctx, game, t);
  paintGreatLamp(ctx, game, t);
  paintLogbookDesk(ctx, game, t);
  paintTelescope(ctx, t);
  if (f.lampLit) glow(ctx, 642, 272, 430, 'rgba(255,214,130,0.9)', 0.5);
  vignette(ctx, 1280, 552, 0.32);
}

function paintLampWindows(ctx, game, t) {
  const f = game.state.flags;
  // Iron-framed panes all round, storm sea beyond.
  verticalGradient(ctx, 0, 0, 1280, 470, [
    [0, '#16233c'], [0.5, '#24405a'], [0.78, '#2c5066'], [1, '#1a3648'],
  ]);
  const rand = seededRandom(163);
  for (let i = 0; i < 70; i += 1) {
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ellipse(ctx, rand() * 1280, rand() * 150, 1.4, 1.4, '#f4ecd8');
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, 1136, 74, 24, 24, '#f2e8ce');
  ellipse(ctx, 1148, 66, 21, 21, '#1a2c48');
  // Sea horizon and whitecaps through the glass.
  ctx.fillStyle = 'rgba(232,163,92,0.28)';
  ctx.fillRect(0, 300, 1280, 5);
  ctx.strokeStyle = 'rgba(220,238,244,0.5)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 131 + t * 26) % 1400) - 60;
    const y = 330 + (i % 4) * 30;
    ctx.beginPath();
    ctx.arc(x, y, 30, Math.PI * 1.12, Math.PI * 1.7);
    ctx.stroke();
  }
  // The Petrel’s lights, out in the storm.
  const boatX = f.lampLit ? 930 : 884;
  const boatY = 296 + Math.sin(t * 1.2) * 2.4;
  poly(ctx, [[boatX - 40, boatY], [boatX + 46, boatY], [boatX + 32, boatY + 11], [boatX - 30, boatY + 11]], '#0c1420');
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, boatX - 14 + i * 13, boatY - 8, 3, 3.4, '#ffd98a');
    glow(ctx, boatX - 14 + i * 13, boatY - 8, 13, 'rgba(255,205,110,0.9)', 0.55);
  }
  ellipse(ctx, boatX + 42, boatY - 3, 3.2, 3.2, '#ff6a55');
  // Rain streaking the panes.
  ctx.strokeStyle = 'rgba(200,225,238,0.34)';
  ctx.lineWidth = 1.8;
  const rain = seededRandom(167);
  ctx.beginPath();
  for (let i = 0; i < 80; i += 1) {
    const x = (rain() * 1400 + t * 90) % 1400 - 60;
    const y = (rain() * 560 + t * 260) % 560 - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
  // Mullions and the curved roof ring.
  ctx.fillStyle = '#141c26';
  ctx.fillRect(0, 0, 1280, 34);
  ctx.beginPath();
  ctx.ellipse(640, -180, 760, 240, 0, 0, Math.PI);
  ctx.fillStyle = '#1c2836';
  ctx.fill();
  for (let i = 0; i <= 8; i += 1) {
    const x = i * 160;
    line(ctx, x, 30, x + (640 - x) * 0.06, 452, '#141c26', 13);
  }
  line(ctx, 0, 196, 1280, 196, '#141c26', 10);
  line(ctx, 0, 452, 1280, 452, '#141c26', 16);
  // Condensation sheen on the glass.
  poly(ctx, [[120, 452], [360, 40], [470, 40], [250, 452]], 'rgba(220,238,244,0.055)');
  poly(ctx, [[820, 452], [1020, 40], [1090, 40], [910, 452]], 'rgba(220,238,244,0.045)');
}

function paintLampFloor(ctx, game) {
  const f = game.state.flags;
  // Iron floor plates with rivets, reflecting the lamp when lit.
  verticalGradient(ctx, 0, 452, 1280, 100, [[0, '#2c343e'], [1, '#1a212a']]);
  ctx.strokeStyle = 'rgba(10,14,20,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i += 1) line(ctx, i * 160, 452, i * 160 - 30, 552, 'rgba(10,14,20,0.7)', 3);
  line(ctx, 0, 500, 1280, 500, 'rgba(10,14,20,0.7)', 3);
  const rand = seededRandom(173);
  for (let i = 0; i < 60; i += 1) {
    ellipse(ctx, rand() * 1280, 460 + rand() * 84, 2.6, 2.6, 'rgba(190,205,218,0.4)');
  }
  if (f.lampLit) {
    const sheen = ctx.createRadialGradient(642, 470, 30, 642, 500, 420);
    sheen.addColorStop(0, 'rgba(255,214,130,0.4)');
    sheen.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(180, 452, 920, 100);
  }
  speckle(ctx, 0, 452, 1280, 100, 179, ['#3a4552', '#232c36'], 200, 2.6);
}

function paintStairsDoor(ctx) {
  ctx.fillStyle = '#1e3f35';
  roundRectPath(ctx, 40, 292, 106, 214, 10);
  ctx.fill();
  planks(ctx, 48, 300, 90, 198, '#274d42', '#163028', 6, 37);
  ctx.strokeStyle = '#10241e';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 40, 292, 106, 214, 10);
  ctx.stroke();
  ellipse(ctx, 93, 352, 20, 24, '#141c26');
  ellipse(ctx, 93, 352, 15, 19, '#c98c3a');
  glow(ctx, 93, 352, 42, 'rgba(255,196,100,0.85)', 0.45);
  ellipse(ctx, 126, 410, 6, 6, '#d8b45e');
  ctx.fillStyle = '#e6dcc4';
  roundRectPath(ctx, 58, 438, 70, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#4a3a26';
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('98 STAIRS', 93, 458);
}

function gear(ctx, x, y, radius, teeth, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    roundRectPath(ctx, -radius * 0.14, -radius * 1.16, radius * 0.28, radius * 0.34, 3);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(24,18,10,0.85)';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.58, Math.sin(a) * radius * 0.58, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintClockwork(ctx, game, t) {
  const f = game.state.flags;
  const turning = f.crankTurns > 0;
  const speed = turning ? t * 0.5 : Math.sin(t * 0.8) * 0.03;
  // Iron frame and the great weight hanging in its shaft.
  ctx.fillStyle = '#232c36';
  roundRectPath(ctx, 176, 300, 220, 206, 10);
  ctx.fill();
  ctx.strokeStyle = '#10161e';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 176, 300, 220, 206, 10);
  ctx.stroke();
  line(ctx, 366, 306, 366, 420, '#8a94a2', 3);
  ctx.fillStyle = '#39434e';
  roundRectPath(ctx, 344, 420 - f.crankTurns * 16, 44, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WEIGHT', 366, 456 - f.crankTurns * 16);
  // Gears, meshing and turning once wound.
  gear(ctx, 252, 386, 62, 14, speed, '#b8912f');
  gear(ctx, 338, 330, 40, 11, -speed * 1.55 + 0.2, '#96762a');
  gear(ctx, 238, 472, 34, 10, -speed * 1.8, '#a8842e');
  glow(ctx, 252, 386, 90, 'rgba(255,214,130,0.55)', 0.28);
  // The crank, handle out toward Mara, with a wooden grip.
  const crankAngle = -0.7 + f.crankTurns * 2.1 + (turning ? Math.sin(t * 0.5) * 0.04 : 0);
  const cx = 416;
  const cy = 404;
  ellipse(ctx, cx, cy, 17, 17, '#39434e');
  ellipse(ctx, cx, cy, 9, 9, '#c9a24a');
  const hx = cx + Math.cos(crankAngle) * 52;
  const hy = cy + Math.sin(crankAngle) * 52;
  line(ctx, cx, cy, hx, hy, '#8a94a2', 9);
  line(ctx, hx, hy, hx + 30, hy, '#7a5630', 15);
  ellipse(ctx, hx + 32, hy, 9, 9, '#5d4020');
  if (f.crankTurns < 3) {
    glow(ctx, hx + 16, hy, 44, 'rgba(255,230,170,0.9)', 0.4 + 0.2 * Math.sin(t * 3));
  }
  // A brass plate naming the mechanism.
  ctx.fillStyle = '#8a6d2f';
  roundRectPath(ctx, 206, 310, 128, 26, 5);
  ctx.fill();
  ctx.fillStyle = '#2a1f0e';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('CLOCKWORK · 1897', 270, 328);
}

function paintGreatLamp(ctx, game, t) {
  const f = game.state.flags;
  const cx = 642;
  // Pedestal with the oil reservoir and burner.
  ctx.fillStyle = '#232c36';
  poly(ctx, [[566, 506], [586, 404], [698, 404], [718, 506]], '#232c36');
  ctx.fillStyle = '#39434e';
  roundRectPath(ctx, 552, 498, 180, 16, 6);
  ctx.fill();
  const reservoir = ctx.createLinearGradient(586, 404, 698, 470);
  reservoir.addColorStop(0, '#c9a24a');
  reservoir.addColorStop(0.5, '#a8842e');
  reservoir.addColorStop(1, '#7a5f22');
  ctx.fillStyle = reservoir;
  roundRectPath(ctx, 592, 402, 100, 58, 12);
  ctx.fill();
  // Oil level window: empty, then full once filled.
  ctx.fillStyle = '#1a212a';
  roundRectPath(ctx, 630, 412, 24, 38, 6);
  ctx.fill();
  if (f.lampOiled) {
    ctx.fillStyle = '#e8a91c';
    roundRectPath(ctx, 633, 420, 18, 27, 5);
    ctx.fill();
  }
  ellipse(ctx, cx, 396, 44, 13, '#8a6d2f');
  // Burner and wick: charred stub, fresh cotton, then flame.
  ctx.fillStyle = '#39434e';
  roundRectPath(ctx, cx - 17, 362, 34, 34, 6);
  ctx.fill();
  if (!f.lampLit) {
    ctx.fillStyle = f.wickFitted ? '#f2ead2' : '#2a2118';
    roundRectPath(ctx, cx - 8, 340, 16, 26, 5);
    ctx.fill();
  }

  // The saltglass lens: a barrel of prisms in a brass cage.
  const lensTop = 116;
  const lensBottom = 362;
  const lensHalf = 118;
  const barrel = new Path2D();
  barrel.moveTo(cx - lensHalf * 0.72, lensTop);
  barrel.quadraticCurveTo(cx - lensHalf * 1.12, (lensTop + lensBottom) / 2, cx - lensHalf * 0.72, lensBottom);
  barrel.lineTo(cx + lensHalf * 0.72, lensBottom);
  barrel.quadraticCurveTo(cx + lensHalf * 1.12, (lensTop + lensBottom) / 2, cx + lensHalf * 0.72, lensTop);
  barrel.closePath();
  ctx.save();
  ctx.clip(barrel);
  const glass = ctx.createLinearGradient(cx - lensHalf, lensTop, cx + lensHalf, lensBottom);
  if (f.lampLit) {
    glass.addColorStop(0, '#ffe9b0');
    glass.addColorStop(0.45, '#ffd98a');
    glass.addColorStop(1, '#e89a4a');
  } else {
    glass.addColorStop(0, '#4a6e82');
    glass.addColorStop(0.45, '#33566c');
    glass.addColorStop(1, '#203c4e');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(cx - lensHalf - 14, lensTop, lensHalf * 2 + 28, lensBottom - lensTop);
  // Prism rings catching the light.
  for (let i = 0; i < 9; i += 1) {
    const y = lensTop + 16 + i * 27;
    const bulge = Math.sin((i / 8) * Math.PI) * 26;
    ctx.strokeStyle = f.lampLit ? 'rgba(255,252,230,0.85)' : 'rgba(205,230,238,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - lensHalf * 0.72 - bulge, y);
    ctx.quadraticCurveTo(cx, y + 13, cx + lensHalf * 0.72 + bulge, y);
    ctx.stroke();
    ctx.strokeStyle = f.lampLit ? 'rgba(190,110,30,0.5)' : 'rgba(16,30,44,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - lensHalf * 0.72 - bulge, y + 8);
    ctx.quadraticCurveTo(cx, y + 21, cx + lensHalf * 0.72 + bulge, y + 8);
    ctx.stroke();
  }
  // Vertical prism panels.
  for (let i = -2; i <= 2; i += 1) {
    line(ctx, cx + i * 44, lensTop, cx + i * 52, lensBottom,
      f.lampLit ? 'rgba(255,244,200,0.6)' : 'rgba(190,220,232,0.4)', 4);
  }
  if (f.lampLit) {
    glow(ctx, cx, 300, 190, 'rgba(255,240,190,0.98)', 0.9);
    flame(ctx, cx, 356, 92, t, 0.03);
    flame(ctx, cx, 356, 52, t + 3, -0.03);
  } else {
    poly(ctx, [[cx - 78, lensBottom], [cx - 18, lensTop], [cx + 26, lensTop], [cx - 34, lensBottom]],
      'rgba(230,244,248,0.14)');
  }
  ctx.restore();
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 7;
  ctx.stroke(barrel);
  // Brass crown, finial and side handles.
  ctx.fillStyle = '#a8842e';
  roundRectPath(ctx, cx - 96, lensTop - 18, 192, 20, 8);
  ctx.fill();
  ellipse(ctx, cx, lensTop - 30, 15, 13, '#c9a24a');
  line(ctx, cx, lensTop - 42, cx, lensTop - 64, '#8a6d2f', 6);
  ellipse(ctx, cx, lensTop - 70, 8, 8, '#c9a24a');
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#8a6d2f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx + side * (lensHalf + 8), 240, 22, side > 0 ? -1.2 : Math.PI - 1.2, side > 0 ? 1.2 : Math.PI + 1.2);
    ctx.stroke();
  }
}

function paintLogbookDesk(ctx, game, t) {
  // Desk with the open logbook, pencil, and a spare chimney glass.
  ctx.fillStyle = '#3d2c1a';
  for (const dx of [912, 1086]) ctx.fillRect(dx, 452, 16, 58);
  planks(ctx, 896, 424, 228, 34, '#6e5236', '#453118', 2, 43);
  ctx.fillStyle = '#543e28';
  ctx.fillRect(896, 452, 228, 10);
  // Open logbook.
  poly(ctx, [[934, 428], [1006, 418], [1006, 384], [934, 392]], '#f2ead2');
  poly(ctx, [[1006, 418], [1078, 428], [1078, 392], [1006, 384]], '#e9dfc6');
  line(ctx, 1006, 384, 1006, 418, '#c9b98f', 3);
  ctx.fillStyle = 'rgba(90,75,55,0.8)';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(944, 396 + i * 7, 50 - (i % 2) * 12, 2.6);
    ctx.fillRect(1018, 394 + i * 7, 46 - ((i + 1) % 2) * 14, 2.6);
  }
  line(ctx, 1040, 430, 1076, 416, '#c9862e', 5);
  poly(ctx, [[1076, 416], [1086, 412], [1078, 422]], '#33241a');
  // Oil can silhouette and tools in a tray.
  ctx.fillStyle = '#39434e';
  roundRectPath(ctx, 902, 396, 26, 30, 5);
  ctx.fill();
  poly(ctx, [[908, 396], [914, 382], [922, 382], [926, 396]], '#39434e');
  // A small shaded lamp over the desk, lit.
  line(ctx, 1108, 424, 1108, 356, '#22282e', 6);
  poly(ctx, [[1078, 356], [1138, 356], [1122, 330], [1094, 330]], '#274d42');
  glow(ctx, 1108, 366, 76, 'rgba(255,210,130,0.9)', 0.55);
  flame(ctx, 1108, 368, 17, t, 0.04);
}

function paintTelescope(ctx, t) {
  // Brass telescope on a tripod, aimed at the storm window.
  const sway = Math.sin(t * 0.7) * 1.4;
  for (const [fx, fy] of [[1112, 508], [1168, 514], [1216, 506]]) {
    line(ctx, 1164, 392, fx, fy, '#4c3822', 9);
  }
  ellipse(ctx, 1164, 392, 15, 15, '#39434e');
  ctx.save();
  ctx.translate(1164, 368 + sway);
  ctx.rotate(-0.42);
  const tube = ctx.createLinearGradient(0, -17, 0, 17);
  tube.addColorStop(0, '#e0bc62');
  tube.addColorStop(0.5, '#b8912f');
  tube.addColorStop(1, '#7a5f22');
  ctx.fillStyle = tube;
  roundRectPath(ctx, -118, -16, 196, 32, 9);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  roundRectPath(ctx, 58, -20, 30, 40, 7);
  ctx.fill();
  ellipse(ctx, 90, 0, 7, 17, '#9fc4d4');
  ellipse(ctx, 90, 0, 4, 11, '#d8ecf2');
  ctx.fillStyle = '#6e5230';
  roundRectPath(ctx, -142, -10, 28, 20, 6);
  ctx.fill();
  for (const dx of [-70, -6]) {
    ctx.fillStyle = '#6e4a12';
    ctx.fillRect(dx, -17, 9, 34);
  }
  ctx.restore();
}

export function paintLampForeground(ctx) {
  const grad = ctx.createLinearGradient(0, 526, 0, 552);
  grad.addColorStop(0, 'rgba(8,12,20,0)');
  grad.addColorStop(1, 'rgba(8,12,20,0.6)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 526, 1280, 26);
}
