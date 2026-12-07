// paint-harbor.js — Gullwick harbour at dusk: a bruised storm sky, the
// dark lighthouse, Tomas’s lit cottage, the tide pool with its brass
// glint, and the mail boat feeling her way toward Gullwick Rock. When the
// lamp is lit the beam sweeps out over the water from here.

import {
  ellipse, flame, glow, line, planks, poly, roundRectPath, seededRandom,
  speckle, stonework, verticalGradient, vignette,
} from './paint-utils.js';

export function paintHarbor(ctx, game, t) {
  const f = game.state.flags;
  paintStormSky(ctx, t);
  paintSeaAndRock(ctx, game, t);
  paintShore(ctx, t);
  paintCottageExterior(ctx, t);
  paintCratesAndBoard(ctx, game, t);
  paintLanternPost(ctx, t);
  paintLighthouseTower(ctx, game, t);
  paintRowboat(ctx, game, t);
  paintTidePool(ctx, game, t);
  paintGulls(ctx, t);
  paintRain(ctx, t);
  vignette(ctx, 1280, 552, 0.3);
}

function paintStormSky(ctx, t) {
  verticalGradient(ctx, 0, 0, 1280, 320, [
    [0, '#141c3a'], [0.42, '#24355c'], [0.72, '#3d5a74'], [0.92, '#c97e4a'], [1, '#e8a35c'],
  ]);
  // Early stars in the clear patch overhead.
  const rand = seededRandom(41);
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * 1280;
    const y = rand() * 190;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
    ctx.globalAlpha = twinkle * (1 - y / 220);
    ellipse(ctx, x, y, 1.5, 1.5, '#f4ecd8');
  }
  ctx.globalAlpha = 1;
  // A thin moon, top left, with a halo in the sea mist.
  glow(ctx, 150, 74, 90, 'rgba(240,230,200,0.8)', 0.35);
  ellipse(ctx, 150, 74, 26, 26, '#f2e8ce');
  ellipse(ctx, 163, 66, 23, 23, '#1a2547');
  // Layered storm clouds with amber underbellies, drifting slowly.
  const cloud = (cx, cy, w, tone, drift) => {
    const x = cx + Math.sin(t * 0.05 + drift) * 14;
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = tone;
    for (const [dx, dy, rx, ry] of [[-0.34, 8, 0.26, 0.42], [-0.14, -6, 0.3, 0.62], [0.1, -12, 0.34, 0.72], [0.34, 2, 0.27, 0.5], [0.02, 12, 0.4, 0.4]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * w, cy + dy, rx * w, ry * 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(232,150,80,0.13)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.06, cy + 22, w * 0.34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(300, 66, 460, '#232f52', 1);
  cloud(760, 44, 560, '#1c2747', 4);
  cloud(1120, 92, 420, '#2a3757', 8);
  cloud(520, 128, 380, '#33415f', 12);
  cloud(980, 158, 340, '#3a4763', 16);
  // Far headland on the left horizon.
  poly(ctx, [[0, 302], [0, 252], [120, 232], [260, 262], [360, 302]], '#1d2c44');
  poly(ctx, [[0, 302], [0, 276], [150, 262], [300, 288], [380, 302]], '#16233a');
}

function paintSeaAndRock(ctx, game, t) {
  const f = game.state.flags;
  verticalGradient(ctx, 0, 300, 1280, 150, [
    [0, '#7a6a58'], [0.08, '#3d5a6e'], [0.45, '#274b5e'], [1, '#1a3648'],
  ]);
  // Amber sky reflection and moon glitter.
  const rand = seededRandom(97);
  for (let i = 0; i < 90; i += 1) {
    const y = 306 + rand() * 128;
    const w = 14 + rand() * 60 * ((y - 300) / 140 + 0.3);
    const x = rand() * 1280 + Math.sin(t * 1.3 + i) * 6;
    ctx.globalAlpha = 0.10 + rand() * 0.22;
    ctx.fillStyle = rand() > 0.45 ? '#e8a35c' : '#bcd4de';
    roundRectPath(ctx, x, y, w, 2.4, 1.2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Whitecaps marching in.
  for (let row = 0; row < 5; row += 1) {
    const y = 322 + row * 26;
    ctx.strokeStyle = `rgba(220,238,244,${0.16 + row * 0.07})`;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 9; i += 1) {
      const x = ((i * 173 + row * 61 + t * (14 + row * 5)) % 1400) - 60;
      ctx.beginPath();
      ctx.arc(x, y, 26 + row * 5, Math.PI * 1.12, Math.PI * 1.72);
      ctx.stroke();
    }
  }
  // Gullwick Rock: black teeth with foam at their feet.
  poly(ctx, [[676, 306], [700, 262], [736, 246], [772, 258], [806, 244], [838, 272], [852, 306]], '#101a26');
  poly(ctx, [[700, 306], [724, 268], [758, 258], [790, 276], [806, 306]], '#1a2838');
  for (let i = 0; i < 7; i += 1) {
    const x = 668 + i * 30;
    const foam = 10 + Math.sin(t * 2 + i * 1.4) * 5;
    ellipse(ctx, x, 308, 24 + foam, 5.5, 'rgba(232,244,246,0.75)');
  }
  // The mail boat Petrel, nearer once the light is lit.
  const boatX = f.lampLit ? 560 : 470;
  const boatY = 292 + Math.sin(t * 1.1) * 2.4;
  poly(ctx, [[boatX - 52, boatY], [boatX + 58, boatY], [boatX + 42, boatY + 13], [boatX - 38, boatY + 13]], '#0e1622');
  ctx.fillStyle = '#16222f';
  ctx.fillRect(boatX - 26, boatY - 20, 44, 20);
  ctx.fillRect(boatX + 24, boatY - 30, 9, 30); // funnel
  ellipse(ctx, boatX + 28, boatY - 36 - Math.sin(t * 2) * 2, 7, 5, 'rgba(200,205,215,0.5)');
  for (let i = 0; i < 4; i += 1) {
    ellipse(ctx, boatX - 18 + i * 13, boatY - 10, 3, 3.6, '#ffd98a');
    glow(ctx, boatX - 18 + i * 13, boatY - 10, 12, 'rgba(255,205,110,0.9)', 0.5);
  }
  ellipse(ctx, boatX + 54, boatY - 4, 3.4, 3.4, '#ff6a55');
  line(ctx, boatX - 44, boatY, boatX - 44, boatY - 34, '#0e1622', 3);
  ellipse(ctx, boatX - 44, boatY - 37, 3, 3, '#fff2cf');
}

function paintShore(ctx, t) {
  // Shingle and rough grass foreground.
  verticalGradient(ctx, 0, 428, 1280, 124, [
    [0, '#4d5a4a'], [0.35, '#3d4a3e'], [1, '#2b382e'],
  ]);
  speckle(ctx, 0, 436, 1280, 112, 123, ['#5d6e58', '#6e7a62', '#33402f', '#8a8a72'], 520, 3);
  // The pale stone path from cottage to lighthouse.
  const rand = seededRandom(55);
  for (let i = 0; i < 26; i += 1) {
    const x = 350 + i * 27 + (rand() - 0.5) * 12;
    const y = 492 + Math.sin(i * 0.55) * 13 + (rand() - 0.5) * 8;
    ellipse(ctx, x, y, 17 + rand() * 9, 6.5, i % 2 ? '#7d7f72' : '#8f9182');
    ellipse(ctx, x - 3, y - 2, 10, 3.4, 'rgba(240,235,215,0.28)');
  }
  // Grass tufts bending in the wind.
  const grass = seededRandom(77);
  ctx.strokeStyle = '#5d7350';
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i += 1) {
    const x = grass() * 1280;
    const y = 452 + grass() * 92;
    const bend = 7 + Math.sin(t * 2.2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + bend * 0.4, y - 9, x + bend, y - 15 - grass() * 8);
    ctx.stroke();
  }
  // Barrels and a rope coil by the path.
  for (const bx of [676, 716]) {
    ctx.fillStyle = '#5d4630';
    roundRectPath(ctx, bx, 428, 36, 48, 9);
    ctx.fill();
    ctx.strokeStyle = '#33241a';
    ctx.lineWidth = 3;
    for (const dy of [8, 24, 40]) {
      ctx.beginPath();
      ctx.moveTo(bx + 1, 428 + dy);
      ctx.lineTo(bx + 35, 428 + dy);
      ctx.stroke();
    }
    ellipse(ctx, bx + 18, 430, 17, 5, '#7a5c3e');
  }
  ctx.strokeStyle = '#a08a5e';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(872, 486 + i * 5, 30 - i * 6, 9 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintCottageExterior(ctx, t) {
  // Stone walls, slate roof, chimney with wind-bent smoke.
  stonework(ctx, 96, 302, 330, 174, 21);
  ctx.fillStyle = 'rgba(30,24,18,0.35)';
  ctx.fillRect(96, 452, 330, 24);
  // Slate roof: a filled gable with shingle rows and a ridge cap.
  poly(ctx, [[72, 314], [261, 204], [450, 314]], '#2c3542');
  poly(ctx, [[261, 204], [450, 314], [261, 314]], '#232c38');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(72, 314);
  ctx.lineTo(261, 204);
  ctx.lineTo(450, 314);
  ctx.closePath();
  ctx.clip();
  const rand = seededRandom(31);
  for (let row = 0; row < 6; row += 1) {
    const y = 232 + row * 15;
    ctx.strokeStyle = 'rgba(140,160,185,0.32)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(72, y + 26);
    ctx.lineTo(261, y - 18);
    ctx.lineTo(450, y + 26);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i += 1) {
    const x = 110 + rand() * 300;
    const y = 238 + rand() * 62;
    line(ctx, x, y, x + 20, y + 5, 'rgba(170,190,210,0.26)', 2);
  }
  ctx.restore();
  line(ctx, 72, 314, 261, 204, '#3d4a5c', 6);
  line(ctx, 261, 204, 450, 314, '#333f50', 6);
  ellipse(ctx, 261, 202, 12, 7, '#46566a');
  ctx.fillStyle = '#5d5348';
  ctx.fillRect(352, 196, 42, 74);
  ctx.fillRect(346, 188, 54, 12);
  for (let i = 0; i < 6; i += 1) {
    const age = (t * 0.24 + i / 6) % 1;
    ellipse(
      ctx, 373 + age * 118 + Math.sin(t + i) * 5, 182 - age * 66,
      11 + age * 26, 8 + age * 15, `rgba(205,205,218,${0.42 * (1 - age)})`,
    );
  }
  // Lit window with curtains and a plant on the sill.
  glow(ctx, 196, 376, 96, 'rgba(255,190,95,0.85)', 0.5);
  ctx.fillStyle = '#3a2c1e';
  roundRectPath(ctx, 146, 330, 100, 92, 6);
  ctx.fill();
  verticalGradient(ctx, 154, 338, 84, 76, [[0, '#ffd98a'], [1, '#e89a4a']]);
  poly(ctx, [[154, 338], [186, 338], [172, 414], [154, 414]], 'rgba(146,62,48,0.9)');
  poly(ctx, [[238, 338], [206, 338], [220, 414], [238, 414]], 'rgba(146,62,48,0.9)');
  line(ctx, 196, 338, 196, 414, '#3a2c1e', 5);
  line(ctx, 154, 376, 238, 376, '#3a2c1e', 5);
  ellipse(ctx, 196, 404, 13, 8, '#7a4630');
  for (let i = -2; i <= 2; i += 1) {
    line(ctx, 196, 400, 196 + i * 9, 382 - Math.abs(i) * -2, '#3d6b45', 3.4);
  }
  // Green door with brass knob, step, and a lantern beside it.
  ctx.fillStyle = '#274d42';
  roundRectPath(ctx, 296, 350, 70, 126, 8);
  ctx.fill();
  planks(ctx, 302, 356, 58, 114, '#2e5a4c', '#1c3a30', 5, 9);
  ctx.strokeStyle = '#183028';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 296, 350, 70, 126, 8);
  ctx.stroke();
  ellipse(ctx, 352, 416, 5.5, 5.5, '#d8b45e');
  ctx.fillStyle = '#6e6a5e';
  roundRectPath(ctx, 286, 472, 92, 14, 5);
  ctx.fill();
  glow(ctx, 386, 362, 52, 'rgba(255,196,100,0.9)', 0.65);
  ctx.fillStyle = '#22282e';
  roundRectPath(ctx, 376, 340, 20, 30, 4);
  ctx.fill();
  flame(ctx, 386, 364, 15, t, 0.14);
  // A small round window under the eaves.
  ellipse(ctx, 261, 282, 19, 19, '#3a2c1e');
  ellipse(ctx, 261, 282, 14, 14, '#f0b95e');
  line(ctx, 247, 282, 275, 282, '#3a2c1e', 3.4);
  line(ctx, 261, 268, 261, 296, '#3a2c1e', 3.4);
}

function paintCratesAndBoard(ctx, game, t) {
  const f = game.state.flags;
  // Fish crates; the sailcloth drapes the top one until taken.
  planks(ctx, 436, 398, 104, 70, '#7a5c3e', '#4c3822', 4, 13);
  planks(ctx, 452, 348, 84, 54, '#86664a', '#543e28', 3, 17);
  ctx.strokeStyle = '#3d2c1a';
  ctx.lineWidth = 4;
  ctx.strokeRect(436, 398, 104, 70);
  ctx.strokeRect(452, 348, 84, 54);
  if (!f.clothTaken) {
    const wave = Math.sin(t * 2.6) * 3;
    poly(ctx, [
      [446, 356], [542, 348], [550, 402 + wave], [516, 388], [492, 410 - wave],
      [466, 390], [442, 404 + wave],
    ], '#e6dcc4');
    poly(ctx, [[446, 356], [542, 348], [544, 366], [448, 372]], '#f2ead2');
    ctx.strokeStyle = 'rgba(160,145,110,0.7)';
    ctx.lineWidth = 2;
    for (const dx of [472, 498, 524]) line(ctx, dx, 354, dx - 4, 396, 'rgba(160,145,110,0.6)', 2);
  }
  // Notice board with pinned papers fluttering.
  ctx.fillStyle = '#4c3822';
  ctx.fillRect(596, 392, 14, 62);
  ctx.fillStyle = '#5d4630';
  roundRectPath(ctx, 558, 294, 98, 104, 6);
  ctx.fill();
  poly(ctx, [[550, 296], [607, 268], [664, 296]], '#2c3542');
  const papers = [[568, 306, 34, 42], [610, 310, 36, 30], [574, 356, 30, 34], [612, 348, 34, 42]];
  papers.forEach(([x, y, w, h], i) => {
    const lift = Math.sin(t * 3 + i * 1.8) * 1.6;
    ctx.fillStyle = i % 2 ? '#e8dfc6' : '#f2ead2';
    roundRectPath(ctx, x, y + lift, w, h, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(90,75,55,0.75)';
    for (let ln = 0; ln < 4; ln += 1) ctx.fillRect(x + 5, y + 8 + ln * 8 + lift, w - 10 - (ln % 2) * 7, 2.6);
    ellipse(ctx, x + w / 2, y + 4 + lift, 3, 3, '#a83c32');
  });
}

function paintLanternPost(ctx, t) {
  line(ctx, 916, 478, 916, 252, '#22282e', 9);
  line(ctx, 892, 478, 940, 478, '#22282e', 8);
  ctx.strokeStyle = '#22282e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(916, 286);
  ctx.quadraticCurveTo(888, 268, 884, 244);
  ctx.stroke();
  // Unlit harbour lantern.
  ctx.fillStyle = '#2c343c';
  roundRectPath(ctx, 896, 238, 40, 48, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,215,225,0.5)';
  roundRectPath(ctx, 902, 246, 28, 32, 4);
  ctx.fill();
  poly(ctx, [[890, 240], [916, 222], [942, 240]], '#22282e');
  // Magpie nest of twigs and ribbon, with its owner in residence.
  const rand = seededRandom(63);
  for (let i = 0; i < 22; i += 1) {
    const x = 884 + rand() * 64;
    line(ctx, x, 232 + rand() * 8, x + 18 - rand() * 36, 224 + rand() * 10, i % 5 ? '#5d4630' : '#a83c5e', 2.6);
  }
  const hop = Math.abs(Math.sin(t * 1.8)) > 0.96 ? -5 : 0;
  ellipse(ctx, 916, 214 + hop, 17, 12, '#1c2430');
  ellipse(ctx, 930, 204 + hop, 9.5, 9.5, '#232e3c');
  ellipse(ctx, 922, 216 + hop, 10, 7, '#e8e4da');
  poly(ctx, [[938, 202 + hop], [950, 206 + hop], [938, 210 + hop]], '#3a3a3a');
  poly(ctx, [[902, 218 + hop], [876, 240 + hop], [886, 244 + hop], [906, 226 + hop]], '#274b5e');
  ellipse(ctx, 933, 202 + hop, 2, 2, '#f2ead2');
}

function paintLighthouseTower(ctx, game, t) {
  const f = game.state.flags;
  // Tapered tower in white and saltglass-green bands.
  const tower = new Path2D();
  tower.moveTo(966, 478);
  tower.lineTo(1000, 150);
  tower.lineTo(1110, 150);
  tower.lineTo(1144, 478);
  tower.closePath();
  ctx.save();
  ctx.clip(tower);
  verticalGradient(ctx, 960, 140, 190, 340, [[0, '#e9e2d2'], [1, '#c9bfa6']]);
  ctx.fillStyle = '#2e6b5e';
  ctx.fillRect(960, 238, 190, 58);
  ctx.fillRect(960, 392, 190, 52);
  // Shading: lit left edge, shadowed right curve.
  verticalGradient(ctx, 960, 140, 60, 340, [[0, 'rgba(255,220,170,0.35)'], [1, 'rgba(255,220,170,0)']]);
  const shade = ctx.createLinearGradient(1050, 0, 1144, 0);
  shade.addColorStop(0, 'rgba(20,26,44,0)');
  shade.addColorStop(1, 'rgba(20,26,44,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(1050, 140, 94, 340);
  speckle(ctx, 966, 150, 178, 328, 71, ['#b8ac92', '#8a8272', '#e9e2d2'], 240, 2.6);
  ctx.restore();
  ctx.strokeStyle = 'rgba(24,30,44,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke(tower);
  // Small windows climbing the stair.
  for (const [wx, wy] of [[1042, 196], [1064, 322]]) {
    ctx.fillStyle = '#22282e';
    roundRectPath(ctx, wx - 13, wy - 19, 26, 38, 11);
    ctx.fill();
    ctx.fillStyle = f.doorUnlocked ? '#ffd98a' : '#31445a';
    roundRectPath(ctx, wx - 9, wy - 15, 18, 30, 8);
    ctx.fill();
  }
  // Door at the base, iron-bound, with a stone step.
  ctx.fillStyle = '#274d42';
  ctx.beginPath();
  ctx.moveTo(1012, 478);
  ctx.lineTo(1012, 392);
  ctx.quadraticCurveTo(1055, 358, 1098, 392);
  ctx.lineTo(1098, 478);
  ctx.closePath();
  ctx.fill();
  for (const dx of [1030, 1055, 1080]) line(ctx, dx, 380, dx, 476, 'rgba(14,34,28,0.7)', 3.4);
  for (const dy of [408, 448]) line(ctx, 1014, dy, 1096, dy, '#22282e', 6);
  ellipse(ctx, 1055, 428, 10, 12, '#22282e');
  ellipse(ctx, 1055, 424, 4.4, 4.4, f.doorUnlocked ? '#ffd98a' : '#0e141c');
  ctx.fillStyle = '#6e6a5e';
  roundRectPath(ctx, 1000, 474, 112, 14, 5);
  ctx.fill();

  // Gallery deck and railing.
  ctx.fillStyle = '#22282e';
  roundRectPath(ctx, 978, 140, 154, 14, 5);
  ctx.fill();
  ctx.strokeStyle = '#161c24';
  ctx.lineWidth = 3;
  for (let i = 0; i < 11; i += 1) line(ctx, 988 + i * 14, 140, 988 + i * 14, 116, '#161c24', 3);
  line(ctx, 984, 116, 1126, 116, '#161c24', 4);

  // Lamp room: dark glass, or a burning heart with a sweeping beam.
  if (f.lampLit) paintBeam(ctx, game, t);
  ctx.fillStyle = '#1c242e';
  roundRectPath(ctx, 996, 64, 118, 78, 8);
  ctx.fill();
  const glass = ctx.createLinearGradient(1000, 68, 1110, 140);
  if (f.lampLit) {
    glass.addColorStop(0, '#fff3c4');
    glass.addColorStop(0.5, '#ffd98a');
    glass.addColorStop(1, '#e89a4a');
  } else {
    glass.addColorStop(0, '#3d5a74');
    glass.addColorStop(0.5, '#243a52');
    glass.addColorStop(1, '#16283a');
  }
  ctx.fillStyle = glass;
  roundRectPath(ctx, 1004, 72, 102, 62, 6);
  ctx.fill();
  for (let i = 1; i < 4; i += 1) line(ctx, 1004 + i * 25.5, 72, 1004 + i * 25.5, 134, '#1c242e', 4.4);
  if (f.lampLit) {
    glow(ctx, 1055, 103, 130, 'rgba(255,214,130,0.95)', 0.85);
    flame(ctx, 1055, 122, 34, t, 0.05);
  } else {
    poly(ctx, [[1012, 134], [1046, 72], [1064, 72], [1032, 134]], 'rgba(220,238,244,0.16)');
  }
  // Conical roof and weathervane.
  poly(ctx, [[988, 68], [1055, 14], [1122, 68]], '#274d42');
  poly(ctx, [[1055, 14], [1122, 68], [1055, 68]], '#1e3f35');
  line(ctx, 1055, 14, 1055, -2, '#161c24', 3.4);
  poly(ctx, [[1055, -2], [1076, 3], [1055, 8]], '#c9a24a');
}

function paintBeam(ctx, game, t) {
  const angle = game.state.beamAngle;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [0, Math.PI]) {
    const a = angle + dir;
    const len = 900;
    const spread = 0.085;
    const grad = ctx.createRadialGradient(1055, 103, 10, 1055, 103, len);
    grad.addColorStop(0, 'rgba(255,232,170,0.55)');
    grad.addColorStop(0.5, 'rgba(255,214,130,0.20)');
    grad.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(1055, 103);
    ctx.lineTo(1055 + Math.cos(a - spread) * len, 103 + Math.sin(a - spread) * len);
    ctx.lineTo(1055 + Math.cos(a + spread) * len, 103 + Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintRowboat(ctx, game, t) {
  const f = game.state.flags;
  const bob = Math.sin(t * 1.4) * 2;
  // Waterline shadow and hull, hauled up on the shingle.
  ellipse(ctx, 192, 532, 168, 15, 'rgba(10,16,28,0.45)');
  const hull = new Path2D();
  hull.moveTo(44, 452 + bob);
  hull.quadraticCurveTo(70, 516, 150, 528);
  hull.lineTo(252, 528);
  hull.quadraticCurveTo(322, 514, 344, 446 + bob);
  hull.quadraticCurveTo(252, 474, 192, 476);
  hull.quadraticCurveTo(120, 474, 44, 452 + bob);
  hull.closePath();
  ctx.save();
  ctx.clip(hull);
  verticalGradient(ctx, 40, 440, 310, 92, [[0, '#3d6b7a'], [0.5, '#2c5566'], [1, '#1e3f4c']]);
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = 'rgba(12,30,40,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 472 + i * 15);
    ctx.quadraticCurveTo(192, 492 + i * 13, 348, 468 + i * 15);
    ctx.stroke();
  }
  ctx.fillStyle = '#e9e2d2';
  ctx.fillRect(40, 446 + bob, 310, 9);
  ctx.restore();
  ctx.strokeStyle = '#14242e';
  ctx.lineWidth = 3.4;
  ctx.stroke(hull);
  // Thwarts, oars and a coiled rope inside.
  planks(ctx, 108, 466 + bob, 168, 13, '#7a5c3e', '#4c3822', 1, 19);
  line(ctx, 96, 478 + bob, 300, 452 + bob, '#8a6a44', 6);
  poly(ctx, [[300, 452 + bob], [326, 444 + bob], [328, 456 + bob], [302, 460 + bob]], '#8a6a44');
  ctx.strokeStyle = '#a08a5e';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.ellipse(160, 492 + bob, 26, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'italic 600 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Patience', 196, 512);
  // Mooring post, with the boat hook leaning on it until taken.
  ctx.fillStyle = '#4c3822';
  roundRectPath(ctx, 330, 424, 20, 82, 6);
  ctx.fill();
  ellipse(ctx, 340, 426, 11, 5, '#6e5236');
  if (!f.hookTaken) {
    line(ctx, 326, 500, 352, 378, '#a87e4e', 7);
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(356, 370, 13, Math.PI * 0.9, Math.PI * 2.05);
    ctx.stroke();
    line(ctx, 352, 378, 362, 360, '#c9a24a', 5);
  }
}

function paintTidePool(ctx, game, t) {
  const f = game.state.flags;
  // Ring of wet rocks.
  const rand = seededRandom(83);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const x = 782 + Math.cos(a) * 138;
    const y = 506 + Math.sin(a) * 36;
    const r = 17 + rand() * 15;
    ellipse(ctx, x, y, r, r * 0.62, i % 2 ? '#4a4a52' : '#5a5a60');
    ellipse(ctx, x - r * 0.3, y - r * 0.28, r * 0.5, r * 0.24, 'rgba(210,225,230,0.35)');
  }
  // Pool water reflecting the dusk.
  const water = ctx.createRadialGradient(750, 492, 20, 782, 506, 140);
  water.addColorStop(0, '#7a8a7a');
  water.addColorStop(0.45, '#3d6b6e');
  water.addColorStop(1, '#24484e');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(782, 506, 128, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    ctx.strokeStyle = `rgba(240,220,180,${0.28 - i * 0.04})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(782, 506, 26 + i * 22 + Math.sin(t * 1.6 + i) * 3, 7 + i * 5.4, 0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // Seaweed fronds and a crab keeping watch.
  ctx.strokeStyle = '#2e5d3a';
  ctx.lineWidth = 4;
  for (const dx of [-88, -40, 52, 96]) {
    ctx.beginPath();
    ctx.moveTo(782 + dx, 522);
    ctx.quadraticCurveTo(782 + dx + Math.sin(t * 1.8 + dx) * 8, 504, 782 + dx + 6, 492);
    ctx.stroke();
  }
  ellipse(ctx, 868, 524, 13, 8, '#b8552e');
  ellipse(ctx, 852, 516, 7, 6, '#c96238');
  ellipse(ctx, 884, 516, 7, 6, '#c96238');
  ellipse(ctx, 864, 518, 2.2, 2.2, '#1c1408');
  ellipse(ctx, 872, 518, 2.2, 2.2, '#1c1408');
  // The spare key glinting on the pool floor until fished out.
  if (!f.keyTaken) {
    const glint = 0.55 + 0.45 * Math.sin(t * 3.2);
    ctx.save();
    ctx.translate(742, 512);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#d8b45e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, 7, 3, 26, 10, '#d8b45e', 4.4);
    line(ctx, 20, 8, 20, 15, '#d8b45e', 4);
    line(ctx, 26, 10, 26, 17, '#d8b45e', 4);
    ctx.restore();
    glow(ctx, 742, 512, 34, 'rgba(255,220,140,0.95)', 0.55 * glint);
  }
}

function paintGulls(ctx, t) {
  ctx.strokeStyle = 'rgba(232,238,244,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 293 + t * (22 + i * 4)) % 1450) - 80;
    const y = 96 + i * 34 + Math.sin(t * 0.9 + i * 2) * 12;
    const flap = Math.sin(t * 6 + i * 1.9) * 8;
    ctx.beginPath();
    ctx.moveTo(x - 17, y - flap);
    ctx.quadraticCurveTo(x - 6, y + 3, x, y);
    ctx.quadraticCurveTo(x + 6, y + 3, x + 17, y - flap);
    ctx.stroke();
  }
}

function paintRain(ctx, t) {
  ctx.strokeStyle = 'rgba(190,215,230,0.20)';
  ctx.lineWidth = 1.6;
  const rand = seededRandom(101);
  ctx.beginPath();
  for (let i = 0; i < 70; i += 1) {
    const x = (rand() * 1400 + t * 130) % 1400 - 60;
    const y = (rand() * 620 + t * 340) % 620 - 30;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 15);
  }
  ctx.stroke();
}

// Foreground fringe drawn over Mara’s feet for depth.
export function paintHarborForeground(ctx, t) {
  const rand = seededRandom(113);
  for (let i = 0; i < 26; i += 1) {
    const x = rand() * 1280;
    ellipse(ctx, x, 544 + rand() * 8, 22 + rand() * 26, 9, 'rgba(24,34,28,0.85)');
  }
}
