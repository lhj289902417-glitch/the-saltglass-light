// scenes.js — the three rooms of Gullwick and every clickable thing in
// them: where it sits, what Mara calls it, and where she stands to use it.
// The painters draw to these same coordinates, so a hotspot always matches
// the painted object under the cursor. What a click *does* is story.js.

const rect = (x, y, w, h) => ({ kind: 'rect', x, y, w, h });
const ellipse = (cx, cy, rx, ry) => ({ kind: 'ellipse', cx, cy, rx, ry });
const spot = (id, label, verb, shape, marker, walk) => ({ id, label, verb, shape, marker, walk });

export const SCENES = {
  harbor: {
    name: 'Gullwick harbour, dusk',
    ground: { minY: 462, maxY: 536 },
    hotspots: [
      spot('cottage-door', 'Keeper’s cottage', 'Go to', rect(292, 348, 78, 128), { x: 331, y: 348 }, { x: 331, y: 508, face: -1 }),
      spot('sailcloth-crate', 'Crate with sailcloth', 'Look at', rect(432, 356, 112, 112), { x: 488, y: 356 }, { x: 488, y: 508, face: -1 }),
      spot('notice-board', 'Harbour notice board', 'Read', rect(560, 296, 94, 150), { x: 607, y: 296 }, { x: 607, y: 508, face: -1 }),
      spot('tide-pool', 'Tide pool', 'Look into', ellipse(782, 506, 138, 38), { x: 782, y: 468 }, { x: 782, y: 500, face: 1 }),
      spot('lantern-post', 'Lantern post and nest', 'Look at', rect(884, 206, 64, 150), { x: 916, y: 222 }, { x: 900, y: 508, face: 1 }),
      spot('lighthouse-door', 'Lighthouse door', 'Open', rect(1006, 360, 98, 118), { x: 1055, y: 360 }, { x: 1055, y: 510, face: -1 }),
      spot('rowboat', 'Rowboat “Patience”', 'Look at', ellipse(192, 492, 152, 46), { x: 192, y: 448 }, { x: 300, y: 512, face: -1 }),
      spot('boat-hook', 'Boat hook', 'Take', rect(318, 372, 46, 128), { x: 341, y: 372 }, { x: 352, y: 512, face: -1 }),
      spot('gullwick-rock', 'Gullwick Rock', 'Look at', ellipse(762, 282, 96, 34), { x: 762, y: 248 }, { x: 720, y: 500, face: 1 }),
    ],
  },
  cottage: {
    name: 'Inside the keeper’s cottage',
    ground: { minY: 452, maxY: 536 },
    hotspots: [
      spot('fireplace', 'Fireplace', 'Look at', rect(118, 226, 196, 248), { x: 216, y: 226 }, { x: 300, y: 512, face: -1 }),
      spot('cottage-window', 'Storm window', 'Look out of', rect(356, 126, 150, 178), { x: 431, y: 126 }, { x: 431, y: 500, face: -1 }),
      spot('bookshelf', 'Keeper’s bookshelf', 'Read', rect(538, 146, 148, 326), { x: 612, y: 146 }, { x: 612, y: 512, face: -1 }),
      spot('sewing-basket', 'Sewing basket', 'Look in', ellipse(690, 492, 52, 34), { x: 690, y: 456 }, { x: 690, y: 516, face: 1 }),
      spot('cat', 'Pickle the cat', 'Pet', ellipse(516, 502, 58, 30), { x: 516, y: 468 }, { x: 580, y: 518, face: -1 }),
      spot('tomas', 'Tomas, the keeper', 'Talk to', rect(748, 252, 222, 252), { x: 859, y: 252 }, { x: 700, y: 514, face: 1 }),
      spot('cupboard', 'Oil cupboard', 'Open', rect(990, 128, 154, 208), { x: 1067, y: 128 }, { x: 1067, y: 508, face: -1 }),
      spot('kettle', 'Kettle on the table', 'Look at', rect(962, 372, 120, 92), { x: 1022, y: 372 }, { x: 1000, y: 518, face: 1 }),
      spot('cottage-exit', 'Door to the harbour', 'Go to', rect(1172, 226, 96, 254), { x: 1220, y: 226 }, { x: 1212, y: 512, face: 1 }),
    ],
  },
  lamp: {
    name: 'The lamp room',
    ground: { minY: 446, maxY: 536 },
    hotspots: [
      spot('stairs-door', 'Stairs down', 'Go to', rect(34, 286, 118, 220), { x: 93, y: 286 }, { x: 150, y: 512, face: -1 }),
      spot('clockwork', 'Clockwork and crank', 'Look at', rect(168, 292, 268, 216), { x: 302, y: 292 }, { x: 452, y: 514, face: -1 }),
      spot('great-lamp', 'The great lamp', 'Look at', rect(498, 104, 288, 356), { x: 642, y: 104 }, { x: 642, y: 518, face: -1 }),
      spot('storm-window', 'Storm over the sea', 'Look at', rect(806, 84, 252, 226), { x: 932, y: 84 }, { x: 900, y: 508, face: 1 }),
      spot('logbook', 'Keeper’s logbook', 'Read', rect(898, 356, 224, 116), { x: 1010, y: 356 }, { x: 1006, y: 518, face: 1 }),
      spot('telescope', 'Brass telescope', 'Look through', rect(1076, 206, 172, 238), { x: 1162, y: 206 }, { x: 1120, y: 514, face: 1 }),
    ],
  },
};

export function hotspotsOf(sceneId) {
  return SCENES[sceneId].hotspots;
}

export function hotspotById(sceneId, id) {
  return SCENES[sceneId].hotspots.find((h) => h.id === id) || null;
}

export function shapeContains(shape, x, y) {
  if (shape.kind === 'rect') {
    return x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h;
  }
  const dx = (x - shape.cx) / shape.rx;
  const dy = (y - shape.cy) / shape.ry;
  return dx * dx + dy * dy <= 1;
}

// Topmost hotspot under a point: later definitions win, so small objects
// listed after big scenery (the boat hook over the rowboat) take the click.
export function hotspotAt(sceneId, x, y) {
  const list = SCENES[sceneId].hotspots;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (shapeContains(list[i].shape, x, y)) return list[i];
  }
  return null;
}
