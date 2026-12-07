// paint-cottage.js — inside Tomas’s cottage: peat fire, storm window,
// bookshelf, sewing basket, Pickle on the rug, Tomas in his armchair with
// his bandaged foot up, the oil cupboard and the kettle. Warm lamplight
// against the blue storm outside.

import { paintCat, paintTomas } from './paint-people.js';
import {
  ellipse, flame, glow, line, planks, poly, roundRectPath, seededRandom,
  speckle, stonework, verticalGradient, vignette,
} from './paint-utils.js';

export function paintCottage(ctx, game, t) {
  const f = game.state.flags;
  paintCottageWalls(ctx, t);
  paintFireplace(ctx, t);
  paintStormWindow(ctx, t);
  paintBookshelf(ctx, t);
  paintOilCupboard(ctx, game);
  paintExitDoor(ctx);
  paintCottageFloor(ctx, t);
  paintTableAndKettle(ctx, game, t);
  paintSewingBasket(ctx, game);
  paintTomas(ctx, 859, 508, t, f.teaGiven);
  paintCat(ctx, 516, 518, t, f.catPets > 0 && (t % 6) < 2.4);
  paintHangingLamp(ctx, t);
  vignette(ctx, 1280, 552, 0.36);
}

function paintCottageWalls(ctx, t) {
  verticalGradient(ctx, 0, 0, 1280, 470, [
    [0, '#4a3826'], [0.5, '#5d4630'], [1, '#4c3822'],
  ]);
  speckle(ctx, 0, 0, 1280, 470, 131, ['#6e563c', '#3d2c1a', '#7a6248'], 420, 3.2);
  // Ceiling beams.
  for (const bx of [120, 420, 720, 1020]) {
    ctx.fillStyle = '#33241a';
    ctx.fillRect(bx, 0, 34, 64);
  }
  ctx.fillStyle = '#2a1d12';
  ctx.fillRect(0, 0, 1280, 26);
  // Wainscot line and a framed picture of the lighthouse in summer.
  ctx.fillStyle = '#3d2c1a';
  ctx.fillRect(0, 440, 1280, 10);
  ctx.fillStyle = '#6e5230';
  roundRectPath(ctx, 700, 84, 150, 104, 5);
  ctx.fill();
  verticalGradient(ctx, 708, 92, 134, 88, [[0, '#9fc4d4'], [0.62, '#cfe0da'], [1, '#5d8a96']]);
  poly(ctx, [[758, 180], [766, 116], [786, 116], [794, 180]], '#e9e2d2');
  ctx.fillStyle = '#2e6b5e';
  ctx.fillRect(762, 138, 28, 15);
  poly(ctx, [[760, 118], [776, 102], [792, 118]], '#274d42');
  ellipse(ctx, 728, 112, 13, 13, '#f6d98a');
  ctx.fillStyle = '#8a6d2f';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Gullwick, August', 775, 202);
  // A row of hooks with oilskins and a sou’wester by the door.
  for (let i = 0; i < 3; i += 1) ellipse(ctx, 1150 + i * 36, 96, 5, 5, '#c9a24a');
  poly(ctx, [[1136, 100], [1164, 100], [1172, 196], [1128, 196]], '#b97e10');
  poly(ctx, [[1188, 100], [1214, 100], [1220, 178], [1182, 178]], '#31556e');
  ellipse(ctx, 1201, 92, 30, 9, '#e8a91c');
  ellipse(ctx, 1201, 86, 16, 11, '#d99a16');
}

function paintFireplace(ctx, t) {
  // Stone chimney breast and hearth.
  stonework(ctx, 118, 120, 196, 354, 139);
  ctx.fillStyle = '#5d4630';
  roundRectPath(ctx, 104, 214, 224, 20, 5);
  ctx.fill();
  // Mantel dressing: clock, candlesticks, a model boat.
  ctx.fillStyle = '#3d2c1a';
  roundRectPath(ctx, 192, 162, 52, 54, 8);
  ctx.fill();
  ellipse(ctx, 218, 188, 19, 19, '#f2ead2');
  const minute = (t * 0.6) % (Math.PI * 2);
  line(ctx, 218, 188, 218 + Math.sin(minute) * 13, 188 - Math.cos(minute) * 13, '#33241a', 2.6);
  line(ctx, 218, 188, 218 + 8, 188 - 7, '#33241a', 3.4);
  for (const cx of [140, 296]) {
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(cx - 3, 186, 6, 28);
    ctx.fillStyle = '#f2ead2';
    ctx.fillRect(cx - 5, 164, 10, 24);
    flame(ctx, cx, 164, 13, t + cx, 0.08);
    glow(ctx, cx, 156, 40, 'rgba(255,196,100,0.9)', 0.5);
  }
  poly(ctx, [[248, 208], [288, 208], [280, 196], [256, 196]], '#7a4630');
  line(ctx, 268, 196, 268, 168, '#5d4630', 3);
  poly(ctx, [[268, 170], [268, 192], [284, 192]], '#e6dcc4');
  // Firebox with logs and a lively peat fire.
  ctx.fillStyle = '#180f08';
  roundRectPath(ctx, 142, 330, 148, 144, 40);
  ctx.fill();
  glow(ctx, 216, 420, 170, 'rgba(255,150,60,0.9)', 0.62);
  for (const [lx, ly, ang] of [[176, 452, 0.16], [216, 458, -0.1], [252, 450, 0.24]]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = '#4c2f1a';
    roundRectPath(ctx, -42, -9, 84, 18, 8);
    ctx.fill();
    ellipse(ctx, -40, 0, 8, 9, '#a87e4e');
    ctx.restore();
  }
  flame(ctx, 188, 456, 74, t, 0.05);
  flame(ctx, 222, 460, 92, t + 2, -0.04);
  flame(ctx, 252, 454, 62, t + 4, 0.1);
  // Embers rising.
  const rand = seededRandom(149);
  for (let i = 0; i < 16; i += 1) {
    const age = (t * 0.32 + rand()) % 1;
    ctx.globalAlpha = 1 - age;
    ellipse(ctx, 216 + (rand() - 0.5) * 90 + age * 22, 448 - age * 104, 2.4, 2.4, '#ffb35c');
  }
  ctx.globalAlpha = 1;
  // Hearth stone and a kettle crane.
  ctx.fillStyle = '#5a5a60';
  roundRectPath(ctx, 108, 470, 216, 18, 6);
  ctx.fill();
  line(ctx, 150, 330, 150, 440, '#22282e', 6);
  line(ctx, 150, 338, 216, 338, '#22282e', 5);
  line(ctx, 206, 338, 206, 368, '#22282e', 3.4);
}

function paintStormWindow(ctx, t) {
  glow(ctx, 431, 214, 120, 'rgba(140,180,205,0.55)', 0.32);
  ctx.fillStyle = '#33241a';
  roundRectPath(ctx, 350, 120, 162, 190, 8);
  ctx.fill();
  // Night sea and rain beyond the glass.
  verticalGradient(ctx, 360, 130, 142, 170, [
    [0, '#1c2c4a'], [0.55, '#2c4a5e'], [1, '#1a3648'],
  ]);
  ellipse(ctx, 462, 158, 15, 15, '#e9e2ce');
  ellipse(ctx, 470, 152, 13, 13, '#22355a');
  ctx.strokeStyle = 'rgba(220,238,244,0.6)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(392 + i * 34 + Math.sin(t * 1.4 + i) * 4, 262 + (i % 2) * 16, 20, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(200,225,238,0.45)';
  ctx.lineWidth = 1.6;
  const rand = seededRandom(151);
  ctx.beginPath();
  for (let i = 0; i < 34; i += 1) {
    const x = 362 + ((rand() * 150 + t * 60) % 150);
    const y = 132 + ((rand() * 180 + t * 190) % 180);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 10);
  }
  ctx.stroke();
  line(ctx, 431, 130, 431, 300, '#33241a', 7);
  line(ctx, 360, 215, 502, 215, '#33241a', 7);
  // Checked curtains, tied back.
  for (const side of [-1, 1]) {
    const cx = 431 + side * 72;
    poly(ctx, [
      [cx - side * 6, 126], [cx + side * 22, 126], [cx + side * 16, 220],
      [cx + side * 24, 306], [cx - side * 2, 306], [cx + side * 4, 220],
    ], '#8a4638');
    ctx.strokeStyle = 'rgba(240,220,190,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      line(ctx, cx - side * 4, 150 + i * 40, cx + side * 20, 150 + i * 40, 'rgba(240,220,190,0.35)', 2);
    }
    ellipse(ctx, cx + side * 8, 222, 7, 10, '#c9a24a');
  }
  ctx.fillStyle = '#4c3822';
  roundRectPath(ctx, 342, 306, 178, 14, 5);
  ctx.fill();
  // Geranium on the sill.
  poly(ctx, [[410, 306], [452, 306], [446, 282], [416, 282]], '#a8552e');
  for (let i = 0; i < 7; i += 1) {
    const a = -0.9 + i * 0.3;
    ellipse(ctx, 431 + Math.sin(a) * 22, 272 - Math.cos(a) * 12, 9, 7, '#3d6b45');
  }
  for (const [fx, fy] of [[414, 262], [432, 254], [448, 264]]) ellipse(ctx, fx, fy, 6, 6, '#c94a4a');
}

function paintBookshelf(ctx, t) {
  ctx.fillStyle = '#3d2c1a';
  roundRectPath(ctx, 538, 146, 148, 328, 6);
  ctx.fill();
  const rand = seededRandom(157);
  const spineColours = ['#7a3b2e', '#31556e', '#2e6b5e', '#8a6d2f', '#5d3a5e', '#a8552e', '#40506e'];
  for (let shelf = 0; shelf < 4; shelf += 1) {
    const shelfY = 168 + shelf * 78;
    let x = 548;
    while (x < 664) {
      const w = 13 + rand() * 12;
      const h = 48 + rand() * 16;
      const lean = rand() > 0.88 ? 0.16 : 0;
      ctx.save();
      ctx.translate(x + w / 2, shelfY + 62);
      ctx.rotate(lean);
      ctx.fillStyle = spineColours[Math.floor(rand() * spineColours.length)];
      roundRectPath(ctx, -w / 2, -h, w, h, 2.4);
      ctx.fill();
      ctx.fillStyle = 'rgba(240,220,170,0.75)';
      ctx.fillRect(-w / 2 + 2, -h + 7, w - 4, 3);
      ctx.fillRect(-w / 2 + 2, -12, w - 4, 3);
      ctx.restore();
      x += w + 2.4;
    }
    ctx.fillStyle = '#543e28';
    ctx.fillRect(544, shelfY + 62, 136, 9);
  }
  // The Keeper’s Manual, pulled out a little, gilt title catching light.
  ctx.fillStyle = '#274d42';
  roundRectPath(ctx, 596, 240, 26, 66, 3);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(609, 273);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('KEEPER’S MANUAL', 0, 4);
  ctx.restore();
}

function paintOilCupboard(ctx, game) {
  const f = game.state.flags;
  ctx.fillStyle = '#3d2c1a';
  roundRectPath(ctx, 990, 128, 154, 208, 7);
  ctx.fill();
  ctx.fillStyle = '#2a1d12';
  roundRectPath(ctx, 1002, 142, 130, 180, 5);
  ctx.fill();
  // Shelves of tins and chimney glasses.
  for (const shelfY of [202, 262]) {
    ctx.fillStyle = '#543e28';
    ctx.fillRect(1002, shelfY, 130, 8);
  }
  const tin = (x, y, colour) => {
    ctx.fillStyle = colour;
    roundRectPath(ctx, x, y - 34, 30, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#e6dcc4';
    ctx.fillRect(x + 4, y - 26, 22, 13);
  };
  tin(1014, 202, '#7a3b2e');
  tin(1054, 202, '#31556e');
  tin(1094, 202, '#8a6d2f');
  for (const gx of [1022, 1058]) {
    ctx.strokeStyle = 'rgba(205,230,238,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, 262);
    ctx.quadraticCurveTo(gx - 4, 238, gx + 3, 222);
    ctx.lineTo(gx + 13, 222);
    ctx.quadraticCurveTo(gx + 20, 238, gx + 16, 262);
    ctx.stroke();
  }
  // The oil can itself, until Mara takes it.
  if (!f.oilTaken) {
    glow(ctx, 1100, 292, 46, 'rgba(255,214,130,0.8)', 0.4);
    ctx.fillStyle = '#8a4a2e';
    roundRectPath(ctx, 1078, 278, 44, 42, 7);
    ctx.fill();
    poly(ctx, [[1086, 278], [1096, 258], [1106, 258], [1112, 278]], '#a85a38');
    ellipse(ctx, 1101, 256, 8, 5, '#c9a24a');
    ctx.strokeStyle = '#6e3a22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(1126, 298, 13, -1.2, 1.2);
    ctx.stroke();
    ctx.fillStyle = '#f2ead2';
    roundRectPath(ctx, 1086, 290, 28, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#5d3a22';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 1100, 303);
  } else {
    tin(1086, 322, '#5d6e58');
  }
  // Open cupboard doors, swung wide.
  poly(ctx, [[990, 128], [952, 146], [952, 318], [990, 336]], '#543e28');
  poly(ctx, [[1144, 128], [1182, 146], [1182, 318], [1144, 336]], '#543e28');
  ellipse(ctx, 962, 232, 5, 5, '#c9a24a');
  ellipse(ctx, 1172, 232, 5, 5, '#c9a24a');
}

function paintExitDoor(ctx) {
  ctx.fillStyle = '#274d42';
  roundRectPath(ctx, 1176, 226, 92, 252, 8);
  ctx.fill();
  planks(ctx, 1184, 234, 76, 236, '#2e5a4c', '#1c3a30', 6, 23);
  ctx.strokeStyle = '#183028';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 1176, 226, 92, 252, 8);
  ctx.stroke();
  // Little window in the door, storm-blue.
  ellipse(ctx, 1222, 282, 22, 26, '#33241a');
  ellipse(ctx, 1222, 282, 17, 21, '#31556e');
  ellipse(ctx, 1216, 274, 6, 8, 'rgba(220,238,244,0.5)');
  ellipse(ctx, 1194, 362, 6, 6, '#d8b45e');
  ctx.fillStyle = '#6e6a5e';
  roundRectPath(ctx, 1170, 474, 104, 14, 5);
  ctx.fill();
}

function paintCottageFloor(ctx, t) {
  planks(ctx, 0, 470, 1280, 82, '#6e5236', '#453118', 4, 29);
  ctx.fillStyle = 'rgba(255,180,90,0.10)';
  ctx.beginPath();
  ctx.ellipse(300, 508, 330, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  // Braided rug under Pickle.
  const rugColours = ['#8a4638', '#c9a24a', '#31556e', '#e6dcc4', '#7a3b2e'];
  for (let i = 4; i >= 0; i -= 1) {
    ellipse(ctx, 516, 516, 128 - i * 4, 30 - i * 1.6, rugColours[i]);
    ellipse(ctx, 516, 516, 112 - i * 4, 25 - i * 1.6, rugColours[(i + 2) % rugColours.length]);
  }
  ellipse(ctx, 516, 516, 66, 16, '#8a4638');
}

function paintTableAndKettle(ctx, game, t) {
  const f = game.state.flags;
  // Table with a checked cloth.
  ctx.fillStyle = '#4c3822';
  for (const dx of [966, 1136]) ctx.fillRect(dx, 452, 14, 62);
  ctx.fillStyle = '#e6dcc4';
  roundRectPath(ctx, 946, 420, 220, 40, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(168,70,56,0.65)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) line(ctx, 962 + i * 36, 422, 962 + i * 36, 458, 'rgba(168,70,56,0.5)', 3);
  line(ctx, 948, 440, 1164, 440, 'rgba(168,70,56,0.5)', 3);
  // Kettle, steaming, until the tea is made.
  const kx = 1018;
  const ky = 420;
  ctx.fillStyle = '#2c343c';
  ctx.beginPath();
  ctx.moveTo(kx - 34, ky);
  ctx.quadraticCurveTo(kx - 38, ky - 44, kx - 14, ky - 52);
  ctx.lineTo(kx + 16, ky - 52);
  ctx.quadraticCurveTo(kx + 38, ky - 42, kx + 34, ky);
  ctx.closePath();
  ctx.fill();
  poly(ctx, [[kx + 28, ky - 34], [kx + 58, ky - 54], [kx + 62, ky - 44], [kx + 36, ky - 20]], '#2c343c');
  ctx.strokeStyle = '#1c242e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(kx, ky - 50, 26, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ellipse(ctx, kx, ky - 56, 9, 6, '#c9a24a');
  ellipse(ctx, kx - 14, ky - 30, 9, 16, 'rgba(220,238,244,0.28)');
  if (!f.teaGiven) {
    ctx.strokeStyle = 'rgba(255,250,238,0.8)';
    ctx.lineWidth = 3;
    for (const dx of [52, 60]) {
      ctx.beginPath();
      ctx.moveTo(kx + dx, ky - 58);
      ctx.quadraticCurveTo(kx + dx + Math.sin(t * 2.6 + dx) * 5, ky - 76, kx + dx - 2, ky - 92);
      ctx.stroke();
    }
  }
  // Honey pot and a plate of biscuits, untouched out of politeness.
  ctx.fillStyle = '#c9862e';
  roundRectPath(ctx, 1096, 392, 34, 30, 8);
  ctx.fill();
  ellipse(ctx, 1113, 392, 18, 6, '#8a5a1e');
  ellipse(ctx, 1146, 416, 26, 8, '#e9e2d2');
  for (const [bx, by] of [[1136, 410], [1152, 408], [1144, 402]]) ellipse(ctx, bx, by, 10, 6, '#c99a5e');
}

function paintSewingBasket(ctx, game) {
  const f = game.state.flags;
  ellipse(ctx, 690, 526, 58, 11, 'rgba(20,10,6,0.4)');
  // Wicker basket with cloth over the rim.
  const basket = new Path2D();
  basket.moveTo(640, 478);
  basket.lineTo(740, 478);
  basket.quadraticCurveTo(734, 524, 690, 526);
  basket.quadraticCurveTo(646, 524, 640, 478);
  basket.closePath();
  ctx.save();
  ctx.clip(basket);
  verticalGradient(ctx, 640, 478, 100, 50, [[0, '#a87e4e'], [1, '#7a5a34']]);
  ctx.strokeStyle = 'rgba(70,48,24,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) line(ctx, 640, 488 + i * 9, 740, 488 + i * 9, 'rgba(70,48,24,0.55)', 3);
  for (let i = 0; i < 7; i += 1) line(ctx, 650 + i * 14, 478, 646 + i * 15, 526, 'rgba(70,48,24,0.4)', 3);
  ctx.restore();
  ellipse(ctx, 690, 478, 52, 12, '#8a6a44');
  ellipse(ctx, 690, 476, 46, 10, '#e6dcc4');
  // Balls of wool and knitting needles.
  ellipse(ctx, 664, 466, 16, 14, '#a83c5e');
  ellipse(ctx, 706, 462, 15, 13, '#31556e');
  ctx.strokeStyle = 'rgba(255,240,220,0.5)';
  ctx.lineWidth = 2;
  for (const [wx, wy] of [[664, 466], [706, 462]]) {
    ctx.beginPath();
    ctx.arc(wx, wy, 10, 0.4, 2.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx, wy, 7, 2.8, 5.4);
    ctx.stroke();
  }
  line(ctx, 700, 462, 736, 428, '#c9c2b4', 3);
  line(ctx, 712, 464, 744, 436, '#c9c2b4', 3);
  // The stork scissors, glinting, until taken.
  if (!f.scissorsTaken) {
    glow(ctx, 690, 452, 38, 'rgba(255,230,170,0.9)', 0.5);
    ctx.strokeStyle = '#d8dde2';
    ctx.lineWidth = 4;
    line(ctx, 676, 466, 700, 436, '#d8dde2', 4);
    line(ctx, 700, 466, 678, 436, '#c2c9d1', 4);
    ctx.beginPath();
    ctx.arc(672, 472, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(704, 472, 8, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, 688, 452, 3.4, 3.4, '#8a6d2f');
  }
}

function paintHangingLamp(ctx, t) {
  const sway = Math.sin(t * 0.9) * 4;
  line(ctx, 640, 0, 640 + sway, 74, '#22282e', 4);
  glow(ctx, 640 + sway, 104, 190, 'rgba(255,200,110,0.9)', 0.42);
  ctx.fillStyle = '#274d42';
  poly(ctx, [[606 + sway, 88], [674 + sway, 88], [656 + sway, 66], [624 + sway, 66]], '#274d42');
  ctx.fillStyle = 'rgba(255,224,160,0.92)';
  roundRectPath(ctx, 622 + sway, 88, 36, 34, 8);
  ctx.fill();
  flame(ctx, 640 + sway, 116, 22, t, sway * 0.02);
  ctx.strokeStyle = '#1c242e';
  ctx.lineWidth = 3.4;
  roundRectPath(ctx, 620 + sway, 86, 40, 38, 8);
  ctx.stroke();
}

export function paintCottageForeground(ctx) {
  const grad = ctx.createLinearGradient(0, 528, 0, 552);
  grad.addColorStop(0, 'rgba(24,14,8,0)');
  grad.addColorStop(1, 'rgba(24,14,8,0.55)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 528, 1280, 24);
}
