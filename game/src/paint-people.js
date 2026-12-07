// paint-people.js — Mara in her mustard oilskin, Tomas in his armchair,
// Pickle the cat, and the round portraits that sit beside dialogue. Mara
// reads by silhouette first: bob haircut, teal scarf, flared coat, satchel.

import { ellipse, line, poly, roundRectPath, shadeColour } from './paint-utils.js';

// Mara standing with her feet at (x, y). scale ~1 makes her 168px tall.
// stepPhase advances while walking; facing is 1 (right) or -1 (left).
export function paintMara(ctx, x, y, scale, facing, stepPhase, t, walking) {
  const s = scale;
  const bob = walking ? Math.abs(Math.sin(stepPhase)) * 4 * s : Math.sin(t * 1.7) * 1.4 * s;
  const hipY = y - 74 * s - bob;
  const shoulderY = y - 128 * s - bob;
  const swing = walking ? Math.sin(stepPhase) : 0;

  ellipse(ctx, x, y + 4 * s, 34 * s, 8 * s, 'rgba(8,10,24,0.35)');

  // Legs in dark leggings and green wellingtons, scissoring as she walks.
  for (const side of [-1, 1]) {
    const phase = swing * side;
    const footX = x + phase * 24 * s * facing + side * 7 * s;
    const footY = y - Math.max(0, Math.cos(stepPhase) * side) * (walking ? 9 * s : 0);
    const kneeX = x + side * 10 * s + phase * 10 * s * facing;
    line(ctx, x + side * 8 * s, hipY, kneeX, y - 38 * s - bob, '#33414f', 13 * s);
    line(ctx, kneeX, y - 38 * s - bob, footX, footY - 12 * s, '#33414f', 11 * s);
    // Wellington boot.
    ctx.fillStyle = '#2e5d4b';
    roundRectPath(ctx, footX - 7 * s, footY - 22 * s, 14 * s, 22 * s, 4 * s);
    ctx.fill();
    poly(ctx, [
      [footX - 7 * s, footY], [footX + 15 * s * facing, footY],
      [footX + 15 * s * facing, footY - 7 * s], [footX + 6 * s, footY - 7 * s],
    ], '#26503f');
  }

  // The oilskin coat: a flared trapezoid with a darker storm flap.
  const coatGrad = ctx.createLinearGradient(x - 34 * s, shoulderY, x + 34 * s, hipY + 30 * s);
  coatGrad.addColorStop(0, '#e8a91c');
  coatGrad.addColorStop(0.55, '#d99a16');
  coatGrad.addColorStop(1, '#b97e10');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, shoulderY);
  ctx.quadraticCurveTo(x, shoulderY - 10 * s, x + 24 * s, shoulderY);
  ctx.quadraticCurveTo(x + 36 * s, hipY + 8 * s, x + 40 * s, hipY + 34 * s);
  ctx.quadraticCurveTo(x, hipY + 44 * s, x - 40 * s, hipY + 34 * s);
  ctx.quadraticCurveTo(x - 36 * s, hipY + 8 * s, x - 24 * s, shoulderY);
  ctx.fill();
  // Storm flap, buttons and belt.
  poly(ctx, [
    [x + 2 * s * facing, shoulderY + 4 * s], [x + 17 * s * facing, shoulderY + 8 * s],
    [x + 20 * s * facing, hipY + 30 * s], [x + 4 * s * facing, hipY + 34 * s],
  ], 'rgba(146,96,8,0.55)');
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, x + 9 * s * facing, shoulderY + (22 + i * 24) * s, 3.2 * s, 3.2 * s, '#5d3d07');
  }
  ctx.fillStyle = '#6e4a12';
  ctx.fillRect(x - 31 * s, hipY - 4 * s, 62 * s, 9 * s);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(x - 7 * s, hipY - 4 * s, 14 * s, 9 * s);
  // Coat pocket with a notebook corner peeking out.
  ctx.fillStyle = '#c98c12';
  roundRectPath(ctx, x - 30 * s, hipY + 12 * s, 20 * s, 16 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = '#f2e7c9';
  ctx.fillRect(x - 27 * s, hipY + 8 * s, 13 * s, 8 * s);

  // Arms in coat sleeves, swinging against the legs; hands are bare.
  for (const side of [-1, 1]) {
    const armSwing = walking ? -swing * side * 16 * s * facing : side * 4 * s;
    const handX = x + side * 36 * s + armSwing;
    const handY = hipY + 16 * s + (walking ? Math.abs(swing) * 3 * s : Math.sin(t * 1.7 + side) * 1.5 * s);
    line(ctx, x + side * 22 * s, shoulderY + 8 * s, x + side * 33 * s + armSwing * 0.5, (shoulderY + hipY) / 2 + 12 * s, '#d99a16', 15 * s);
    line(ctx, x + side * 33 * s + armSwing * 0.5, (shoulderY + hipY) / 2 + 12 * s, handX, handY, '#c98c12', 12 * s);
    ellipse(ctx, handX, handY + 4 * s, 6 * s, 7 * s, '#eec39b');
  }

  // Satchel on a strap across the coat.
  line(ctx, x - 20 * s * facing, shoulderY + 6 * s, x + 26 * s * facing, hipY + 18 * s, '#5d4020', 5 * s);
  ctx.fillStyle = '#7a5630';
  roundRectPath(ctx, x + 14 * s * facing - 15 * s, hipY + 14 * s, 30 * s, 24 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#66461f';
  roundRectPath(ctx, x + 14 * s * facing - 15 * s, hipY + 14 * s, 30 * s, 11 * s, 5 * s);
  ctx.fill();
  ellipse(ctx, x + 14 * s * facing, hipY + 27 * s, 3.4 * s, 3.4 * s, '#c9a24a');

  paintMaraHead(ctx, x, shoulderY - 26 * s, s, facing, t);
}

function paintMaraHead(ctx, x, y, s, facing, t) {
  // Teal scarf, one end fluttering behind her in the harbour wind.
  const flutter = Math.sin(t * 3.1) * 5 * s;
  poly(ctx, [
    [x - 8 * s * facing, y + 24 * s], [x - 34 * s * facing, y + 34 * s + flutter],
    [x - 30 * s * facing, y + 48 * s + flutter], [x - 4 * s * facing, y + 36 * s],
  ], '#1f7a72');
  // Hair bob behind the face.
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.ellipse(x, y + 4 * s, 23 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  const faceGrad = ctx.createRadialGradient(x - 5 * s, y - 6 * s, 4 * s, x, y, 24 * s);
  faceGrad.addColorStop(0, '#f6d3ab');
  faceGrad.addColorStop(1, '#e8b98a');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(x + 2 * s * facing, y + 2 * s, 17 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fringe sweeping across the forehead.
  ctx.fillStyle = '#33261b';
  ctx.beginPath();
  ctx.ellipse(x + 1 * s * facing, y - 12 * s, 18 * s, 11 * s, -0.12 * facing, Math.PI, Math.PI * 2);
  ctx.fill();
  poly(ctx, [
    [x - 17 * s, y - 14 * s], [x + 18 * s * facing, y - 16 * s],
    [x + 6 * s * facing, y - 4 * s], [x - 14 * s, y - 2 * s],
  ], '#33261b');
  // Side locks framing the cheeks.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#2c2118';
    ctx.beginPath();
    ctx.ellipse(x + side * 18 * s, y + 12 * s, 6.5 * s, 17 * s, side * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Eyes, brows, nose, mouth, and wind-reddened cheeks.
  for (const side of [-1, 1]) {
    const eyeX = x + (2 + side * 7) * s * (side === facing || true ? 1 : 1) + 2 * s * facing;
    ellipse(ctx, eyeX, y + 2 * s, 2.5 * s, 3.4 * s, '#241a12');
    ellipse(ctx, eyeX + 0.8 * s, y + 0.8 * s, 0.9 * s, 0.9 * s, '#fff6e8');
    line(ctx, eyeX - 4 * s, y - 4.5 * s, eyeX + 4 * s, y - 5.5 * s, '#4a3421', 1.8 * s);
  }
  line(ctx, x + 3 * s * facing, y + 5 * s, x + 5 * s * facing, y + 10 * s, '#c98f5f', 1.8 * s);
  ctx.strokeStyle = '#a8543c';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(x + 3 * s * facing, y + 12 * s, 5.5 * s, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ellipse(ctx, x - 10 * s, y + 10 * s, 5 * s, 3.4 * s, 'rgba(232,120,90,0.45)');
  ellipse(ctx, x + 13 * s, y + 10 * s, 5 * s, 3.4 * s, 'rgba(232,120,90,0.45)');
  // Scarf knot at the throat.
  ellipse(ctx, x, y + 25 * s, 17 * s, 8 * s, '#23837a');
  ellipse(ctx, x + 6 * s * facing, y + 27 * s, 7 * s, 6 * s, '#1a665e');
}

// Tomas in his wingback armchair, bandaged foot up on a stool. Drawn with
// the chair so the cottage painter just places him. (x, y) = chair centre
// at floor level. teaGiven puts a steaming mug in his hand.
export function paintTomas(ctx, x, y, t, teaGiven) {
  ellipse(ctx, x, y + 6, 118, 15, 'rgba(20,10,6,0.4)');
  // Wingback chair in worn green velvet.
  const chairGrad = ctx.createLinearGradient(x - 95, y - 250, x + 95, y);
  chairGrad.addColorStop(0, '#3d6b57');
  chairGrad.addColorStop(1, '#27493a');
  ctx.fillStyle = chairGrad;
  roundRectPath(ctx, x - 88, y - 252, 176, 240, 34);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = shadeColour('#35604c', side < 0 ? 1.05 : 0.9);
    ctx.beginPath();
    ctx.ellipse(x + side * 88, y - 196, 30, 74, side * 0.22, 0, Math.PI * 2);
    ctx.fill();
    roundRectPath(ctx, x + side * 104 - 24, y - 118, 48, 96, 18);
    ctx.fill();
  }
  ctx.fillStyle = '#2c5543';
  roundRectPath(ctx, x - 82, y - 92, 164, 62, 16);
  ctx.fill();
  // Button tufting.
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      ellipse(ctx, x - 54 + c * 36, y - 216 + r * 38, 3.4, 3.4, 'rgba(12,30,22,0.65)');
    }
  }

  // Legs: one in a trouser and slipper, the other bandaged on the stool.
  line(ctx, x - 34, y - 84, x - 48, y - 26, '#4c4238', 30);
  ellipse(ctx, x - 54, y - 14, 24, 11, '#6e4a2f'); // slipper
  line(ctx, x + 36, y - 84, x + 104, y - 58, '#4c4238', 30);
  // Stool.
  ctx.fillStyle = '#5d4020';
  roundRectPath(ctx, x + 92, y - 52, 76, 14, 5);
  ctx.fill();
  for (const dx of [102, 150]) ctx.fillRect(x + dx, y - 40, 9, 40);
  // Bandaged foot, toes peeking out.
  ctx.fillStyle = '#efe6d4';
  roundRectPath(ctx, x + 96, y - 78, 62, 30, 13);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) line(ctx, x + 104 + i * 16, y - 78, x + 98 + i * 16, y - 50, '#cfc2a8', 3);
  ellipse(ctx, x + 160, y - 66, 9, 8, '#e8b98a');

  // Rust sweater torso and arms resting on the chair.
  const sweater = ctx.createLinearGradient(x - 60, y - 210, x + 60, y - 80);
  sweater.addColorStop(0, '#a85a38');
  sweater.addColorStop(1, '#8a4527');
  ctx.fillStyle = sweater;
  ctx.beginPath();
  ctx.moveTo(x - 56, y - 196);
  ctx.quadraticCurveTo(x, y - 216, x + 56, y - 196);
  ctx.quadraticCurveTo(x + 66, y - 110, x + 52, y - 78);
  ctx.lineTo(x - 52, y - 78);
  ctx.quadraticCurveTo(x - 66, y - 110, x - 56, y - 196);
  ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = 'rgba(90,40,20,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 58, y - 168 + i * 24);
    ctx.quadraticCurveTo(x, y - 158 + i * 24, x + 58, y - 168 + i * 24);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    line(ctx, x + side * 52, y - 188, x + side * 92, y - 112, '#96502f', 27);
    ellipse(ctx, x + side * 96, y - 104, 13, 11, '#e0aa7e');
  }
  if (teaGiven) {
    ctx.fillStyle = '#31556e';
    roundRectPath(ctx, x + 84, y - 128, 26, 24, 4);
    ctx.fill();
    ctx.strokeStyle = '#31556e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 114, y - 116, 8, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,238,0.75)';
    ctx.lineWidth = 2.6;
    for (const dx of [90, 100]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - 134);
      ctx.quadraticCurveTo(x + dx + Math.sin(t * 2.4 + dx) * 4, y - 148, x + dx, y - 160);
      ctx.stroke();
    }
  }

  // Head: bald crown, grey beard, spectacles, kind eyes.
  const hy = y - 238;
  ellipse(ctx, x, hy, 34, 38, '#eec39b');
  ellipse(ctx, x - 34, hy + 2, 8, 12, '#e0aa7e');
  ellipse(ctx, x + 34, hy + 2, 8, 12, '#e0aa7e');
  // Beard.
  ctx.fillStyle = '#c9c2b4';
  ctx.beginPath();
  ctx.moveTo(x - 32, hy + 6);
  ctx.quadraticCurveTo(x - 30, hy + 58, x, hy + 74);
  ctx.quadraticCurveTo(x + 30, hy + 58, x + 32, hy + 6);
  ctx.quadraticCurveTo(x + 16, hy + 26, x, hy + 24);
  ctx.quadraticCurveTo(x - 16, hy + 26, x - 32, hy + 6);
  ctx.fill();
  for (let i = -2; i <= 2; i += 1) {
    line(ctx, x + i * 11, hy + 30, x + i * 8, hy + 62 - Math.abs(i) * 6, 'rgba(150,142,126,0.7)', 2.4);
  }
  // Moustache and mouth.
  ellipse(ctx, x - 11, hy + 22, 13, 6, '#d8d1c2');
  ellipse(ctx, x + 11, hy + 22, 13, 6, '#d8d1c2');
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, hy + 26, 8, 0.3, Math.PI - 0.3);
  ctx.stroke();
  // Nose, eyes, brows, spectacles.
  ellipse(ctx, x, hy + 10, 7, 10, '#e0aa7e');
  for (const side of [-1, 1]) {
    ellipse(ctx, x + side * 15, hy - 4, 3.4, 4.2, '#2a2018');
    line(ctx, x + side * 7, hy - 15, x + side * 23, hy - 17, '#b8b0a0', 4.4);
    ctx.strokeStyle = '#8a6d2f';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x + side * 15, hy - 3, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  line(ctx, x - 2, hy - 5, x + 2, hy - 5, '#8a6d2f', 2.6);
  // Grey hair over the ears.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#c9c2b4';
    ctx.beginPath();
    ctx.ellipse(x + side * 32, hy - 16, 10, 20, side * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x - 22, hy + 14, 8, 5.4, 'rgba(220,110,80,0.4)');
  ellipse(ctx, x + 22, hy + 14, 8, 5.4, 'rgba(220,110,80,0.4)');
}

// Pickle, a ginger cat sitting on the rug, tail flicking, eyes slow-blinking.
export function paintCat(ctx, x, y, t, petted) {
  ellipse(ctx, x, y + 4, 44, 9, 'rgba(20,10,6,0.35)');
  const tailSway = Math.sin(t * (petted ? 4.4 : 1.6)) * 12;
  ctx.strokeStyle = '#c96f2e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 8);
  ctx.quadraticCurveTo(x + 66, y - 16, x + 58 + tailSway, y - 52);
  ctx.stroke();
  line(ctx, x + 58 + tailSway, y - 52, x + 54 + tailSway, y - 62, '#f2e2cc', 11);
  // Body and chest.
  const body = ctx.createLinearGradient(x - 34, y - 66, x + 34, y);
  body.addColorStop(0, '#e08a3e');
  body.addColorStop(1, '#c96f2e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y - 30, 36, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, x - 4, y - 26, 17, 24, '#f2e2cc');
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = 'rgba(140,70,25,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 12, y - 44 + i * 14, 20, -0.5, 0.9);
    ctx.stroke();
  }
  // Front paws.
  ellipse(ctx, x - 16, y - 3, 11, 6, '#f2e2cc');
  ellipse(ctx, x + 8, y - 3, 11, 6, '#f2e2cc');
  // Head with ears.
  const hy = y - 76;
  for (const side of [-1, 1]) {
    poly(ctx, [
      [x + side * 24 - 10, hy - 12], [x + side * 24 + 2, hy - 36], [x + side * 24 + 14, hy - 10],
    ], '#d97e34');
    poly(ctx, [
      [x + side * 24 - 4, hy - 15], [x + side * 24 + 2, hy - 29], [x + side * 24 + 8, hy - 14],
    ], '#e8a0a0');
  }
  ellipse(ctx, x, hy, 30, 26, '#e08a3e');
  ellipse(ctx, x, hy + 10, 16, 12, '#f2e2cc');
  for (let i = -1; i <= 1; i += 1) line(ctx, x + i * 10, hy - 24, x + i * 10, hy - 14, 'rgba(140,70,25,0.6)', 3.4);
  const blink = (t % 4.6) > 4.42 || petted;
  for (const side of [-1, 1]) {
    if (blink) line(ctx, x + side * 13 - 6, hy - 2, x + side * 13 + 6, hy - 2, '#5d3410', 3);
    else {
      ellipse(ctx, x + side * 13, hy - 2, 5, 6.4, '#3f6b35');
      ellipse(ctx, x + side * 13, hy - 2, 2, 5, '#1c1408');
    }
  }
  poly(ctx, [[x - 4, hy + 7], [x + 4, hy + 7], [x, hy + 12]], '#c96a6a');
  ctx.strokeStyle = '#8a4a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 5, hy + 12, 5, 0.2, Math.PI * 0.8);
  ctx.arc(x + 5, hy + 12, 5, Math.PI * 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,230,0.8)';
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      line(ctx, x + side * 16, hy + 6 + i * 4, x + side * 40, hy + 2 + i * 6, 'rgba(255,246,230,0.8)', 1.6);
    }
  }
}

// Round dialogue portraits, clipped to a circle of radius r at (x, y).
export function paintPortrait(ctx, who, x, y, r, t) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const bg = ctx.createLinearGradient(x, y - r, x, y + r);
  if (who === 'mara') { bg.addColorStop(0, '#2b4a63'); bg.addColorStop(1, '#16283a'); }
  else if (who === 'tomas') { bg.addColorStop(0, '#5d3a26'); bg.addColorStop(1, '#33200f'); }
  else if (who === 'cat') { bg.addColorStop(0, '#6e4520'); bg.addColorStop(1, '#3d2712'); }
  else { bg.addColorStop(0, '#4a4232'); bg.addColorStop(1, '#2a2519'); }
  ctx.fillStyle = bg;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (who === 'mara') paintMara(ctx, x, y + r * 1.95, r / 68, 1, 0, t, false);
  else if (who === 'tomas') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.62, 0.62);
    paintTomas(ctx, 0, 232, t, false);
    ctx.restore();
  }
  else if (who === 'cat') paintCat(ctx, x, y + r * 1.05, t, false);
  else {
    // Notebook: a little open book with ruled lines.
    ctx.fillStyle = '#f2e7c9';
    roundRectPath(ctx, x - r * 0.62, y - r * 0.45, r * 1.24, r * 0.95, 6);
    ctx.fill();
    line(ctx, x, y - r * 0.45, x, y + r * 0.5, '#c9b98f', 3);
    for (let i = 0; i < 4; i += 1) {
      line(ctx, x - r * 0.5, y - r * 0.25 + i * r * 0.18, x - r * 0.1, y - r * 0.25 + i * r * 0.18, '#8a7a55', 2.4);
      line(ctx, x + r * 0.1, y - r * 0.25 + i * r * 0.18, x + r * 0.5, y - r * 0.25 + i * r * 0.18, '#8a7a55', 2.4);
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}
