// paint-utils.js — the shared paintbox: seeded randomness (so texture is
// identical every frame), gradients, glows, wood, stone and cloth. Every
// scene painter dips into these instead of re-inventing a plank.

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function glow(ctx, x, y, radius, colour, strength = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = strength;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, colour, width = 2) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Speckled painterly texture over a rectangle, deterministic per seed.
export function speckle(ctx, x, y, w, h, seed, colours, count = 260, size = 2.4) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = colours[Math.floor(rand() * colours.length)];
    ctx.globalAlpha = 0.12 + rand() * 0.25;
    const px = x + rand() * w;
    const py = y + rand() * h;
    ctx.beginPath();
    ctx.ellipse(px, py, size * (0.5 + rand()), size * 0.45, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Horizontal planks with grain, for doors, docks, crates and floors.
export function planks(ctx, x, y, w, h, base, dark, rows, seed = 7) {
  const rand = seededRandom(seed);
  const rowH = h / rows;
  for (let r = 0; r < rows; r += 1) {
    const shade = 0.9 + rand() * 0.22;
    ctx.fillStyle = shadeColour(base, shade);
    ctx.fillRect(x, y + r * rowH, w, rowH);
    ctx.fillStyle = dark;
    ctx.fillRect(x, y + (r + 1) * rowH - 2, w, 2);
    ctx.globalAlpha = 0.25;
    for (let gLine = 0; gLine < 3; gLine += 1) {
      const gy = y + r * rowH + rand() * rowH;
      line(ctx, x + 4, gy, x + w - 4, gy + (rand() - 0.5) * 3, dark, 1);
    }
    ctx.globalAlpha = 1;
  }
}

export function shadeColour(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) * factor);
  const g = clamp(((n >> 8) & 255) * factor);
  const b = clamp((n & 255) * factor);
  return `rgb(${r},${g},${b})`;
}

// A row of rough stones, for the cottage wall, fireplace and harbour edge.
export function stonework(ctx, x, y, w, h, seed = 11) {
  const rand = seededRandom(seed);
  ctx.fillStyle = '#4a4238';
  ctx.fillRect(x, y, w, h);
  const rowH = 26;
  for (let ry = y; ry < y + h; ry += rowH) {
    let rx = x - rand() * 30;
    while (rx < x + w) {
      const sw = 38 + rand() * 42;
      const tone = 0.82 + rand() * 0.4;
      ctx.fillStyle = shadeColour('#7d7264', tone);
      roundRectPath(ctx, rx + 2, ry + 2, sw - 4, rowH - 4, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,0.10)';
      roundRectPath(ctx, rx + 5, ry + 4, sw - 10, 6, 3);
      ctx.fill();
      rx += sw;
    }
  }
}

// Soft darkening at the corners, the last coat on every scene.
export function vignette(ctx, w, h, strength = 0.34) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, w * 0.72);
  g.addColorStop(0, 'rgba(10,8,20,0)');
  g.addColorStop(1, `rgba(10,8,20,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// A flickering candle/lamp flame at (x, y), the tip leaning with the wind.
export function flame(ctx, x, y, size, t, lean = 0) {
  const flicker = 1 + Math.sin(t * 11 + x) * 0.08 + Math.sin(t * 23 + y) * 0.05;
  const h = size * flicker;
  const tipX = x + lean * size + Math.sin(t * 7 + x * 0.1) * size * 0.06;
  const grad = ctx.createLinearGradient(x, y, x, y - h);
  grad.addColorStop(0, 'rgba(255,140,40,0.95)');
  grad.addColorStop(0.55, 'rgba(255,196,80,0.95)');
  grad.addColorStop(1, 'rgba(255,240,180,0.9)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.32, y);
  ctx.quadraticCurveTo(x - size * 0.3, y - h * 0.55, tipX, y - h);
  ctx.quadraticCurveTo(x + size * 0.3, y - h * 0.55, x + size * 0.32, y);
  ctx.quadraticCurveTo(x, y + size * 0.14, x - size * 0.32, y);
  ctx.fill();
  ellipse(ctx, x, y - h * 0.32, size * 0.13, h * 0.22, 'rgba(255,252,230,0.95)');
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}
