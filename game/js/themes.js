// Six painting families. Each build() lays out 40-70 registered
// objects (kind, place, size, palette slot, variant) from the seed;
// the suspect panel repaints the same list with forged mutations.
import { pick, range, intRange } from './rng.js';

function scatterStars(rng, add, n, yMax = 170) {
  for (let i = 0; i < n; i++) add('star', range(rng, 25, 535), range(rng, 22, yMax), range(rng, 9, 15), { layer: 1 });
}
function scatterClouds(rng, add, n, tint) {
  for (let i = 0; i < n; i++) add('cloud', range(rng, 60, 500), range(rng, 45, 130), range(rng, 55, 85), { c: tint, layer: 1 });
}
function scatterFlowers(rng, add, n, yLo = 352) {
  for (let i = 0; i < n; i++) add('flower', range(rng, 22, 538), range(rng, yLo, 404), range(rng, 15, 22), { c: intRange(rng, 0, 4), layer: 5 });
}
function scatterBirds(rng, add, n) {
  for (let i = 0; i < n; i++) add('bird', range(rng, 50, 510), range(rng, 55, 165), range(rng, 20, 30), { flip: rng() < 0.5, layer: 2 });
}
// Set dressing (crates, jars, bushes, rocks): never forged, it only
// makes the painting feel inhabited so real details can hide fairly.
function scatterDecor(rng, add, kinds, n, yLo = 356, yHi = 402) {
  for (let i = 0; i < n; i++)
    add(kinds[i % kinds.length], range(rng, 28, 532), range(rng, yLo, yHi),
      range(rng, 22, 36), { c: intRange(rng, 0, 4), layer: 4 });
}

export const THEMES = [
  {
    name: 'Night Market', sky: ['#1d2a5e', '#7a3b69'], far: '#2c2150', ground: '#3a2a4a',
    accents: ['#e74c3c', '#f39c12', '#1abc9c', '#e84393', '#f1c40f'], ink: '#241736',
    build(rng, add) {
      add('moon', 478, 62, 44, { layer: 1 });
      scatterStars(rng, add, 16);
      add('bunting', 150, 108, 230, { layer: 2 });
      add('bunting', 415, 92, 210, { layer: 2 });
      for (let i = 0; i < 5; i++) add('lantern', 55 + i * 112 + range(rng, -14, 14), range(rng, 128, 168), range(rng, 30, 40), { c: i % 5, layer: 3 });
      add('stall', 105, 292, 150, { c: 0, v: 0, layer: 4 });
      add('stall', 282, 300, 165, { c: 2, v: 1, layer: 4 });
      add('stall', 458, 292, 148, { c: 3, v: 0, layer: 4 });
      add('sign', 105, 218, 44, { v: intRange(rng, 3, 9), layer: 4 });
      add('sign', 458, 220, 44, { v: intRange(rng, 3, 9), layer: 4 });
      add('cat', 196, 372, 46, { c: 1, layer: 5 });
      add('barrel', 368, 374, 42, { layer: 5 });
      add('barrel', 408, 380, 34, { layer: 5 });
      for (let i = 0; i < 6; i++) add('lantern', range(rng, 35, 525), range(rng, 330, 392), range(rng, 20, 27), { c: intRange(rng, 0, 4), layer: 5 });
      scatterFlowers(rng, add, 7, 386);
      scatterDecor(rng, add, ['crate', 'jar', 'crate', 'jar'], 6);
      add('bunting', 282, 66, 300, { layer: 2 });
    },
  },
  {
    name: 'Harbour at Dusk', sky: ['#35507e', '#e8845c'], far: '#4a4a72', ground: '#2e5f74',
    accents: ['#e74c3c', '#f5f0e1', '#f39c12', '#16a085', '#ecf0f1'], ink: '#26324a',
    build(rng, add) {
      add('sun', 108, 118, 58, { layer: 1 });
      scatterClouds(rng, add, 4, 1);
      scatterBirds(rng, add, 6);
      add('lighthouse', 492, 218, 150, { c: 0, layer: 3 });
      add('house', 66, 252, 86, { c: 3, v: intRange(rng, 2, 4), layer: 3 });
      add('house', 168, 262, 74, { c: 2, v: intRange(rng, 1, 4), layer: 3 });
      add('bunting', 300, 196, 190, { layer: 3 });
      add('boat', 150, 348, 118, { c: 0, layer: 5 });
      add('boat', 338, 366, 96, { c: 3, flip: true, layer: 5 });
      add('boat', 472, 340, 72, { c: 2, layer: 4 });
      add('barrel', 52, 384, 40, { layer: 5 });
      add('barrel', 96, 390, 32, { layer: 5 });
      add('cat', 252, 392, 40, { c: 4, layer: 5 });
      for (let i = 0; i < 5; i++) add('lantern', range(rng, 40, 520), range(rng, 292, 318), range(rng, 20, 27), { c: intRange(rng, 0, 4), layer: 4 });
      scatterDecor(rng, add, ['crate', 'rock', 'jar'], 5, 386, 406);
    },
  },
  {
    name: 'Mountain Village', sky: ['#7ec8e3', '#dff3e4'], far: '#6a9a8b', ground: '#5d9a5e',
    accents: ['#c0392b', '#e67e22', '#f1c40f', '#8e5a2b', '#ecf0f1'], ink: '#2f4a3a',
    build(rng, add) {
      add('sun', 76, 66, 52, { layer: 1 });
      scatterClouds(rng, add, 4, 4);
      scatterBirds(rng, add, 4);
      add('clock', 282, 216, 150, { v: intRange(rng, 1, 12), layer: 3 });
      add('house', 108, 282, 110, { c: 0, v: intRange(rng, 2, 4), layer: 4 });
      add('house', 448, 286, 104, { c: 1, v: intRange(rng, 2, 4), layer: 4 });
      for (let i = 0; i < 6; i++) add('tree', 34 + i * 98 + range(rng, -16, 16), range(rng, 300, 344), range(rng, 62, 92), { v: 0, layer: 4 });
      add('tree', 196, 356, 78, { v: 1, c: 2, layer: 5 });
      add('dog', 368, 386, 48, { c: 3, layer: 5 });
      add('bench', 128, 388, 66, { layer: 5 });
      add('sign', 492, 362, 40, { v: intRange(rng, 2, 9), layer: 5 });
      scatterFlowers(rng, add, 12);
      scatterDecor(rng, add, ['bush', 'rock', 'bush', 'crate'], 6);
    },
  },
  {
    name: 'City Park', sky: ['#8fd0f0', '#e8f7d9'], far: '#7ab5a0', ground: '#69b36a',
    accents: ['#e74c3c', '#9b59b6', '#f39c12', '#e84393', '#3498db'], ink: '#2c4a3e',
    build(rng, add) {
      add('sun', 492, 64, 50, { layer: 1 });
      scatterClouds(rng, add, 4, 4);
      scatterBirds(rng, add, 5);
      for (let i = 0; i < 5; i++) add('tree', 52 + i * 116 + range(rng, -18, 18), range(rng, 252, 292), range(rng, 84, 112), { v: 1, c: intRange(rng, 0, 4), layer: 3 });
      add('fountain', 280, 336, 130, { layer: 4 });
      add('bench', 104, 372, 72, { layer: 5 });
      add('bench', 462, 372, 72, { flip: true, layer: 5 });
      add('dog', 188, 392, 46, { c: 2, layer: 5 });
      add('cat', 386, 396, 40, { c: 0, layer: 5 });
      for (let i = 0; i < 4; i++) add('balloon', range(rng, 60, 500), range(rng, 120, 205), range(rng, 34, 46), { c: intRange(rng, 0, 4), layer: 3 });
      add('lamp', 34, 322, 96, { layer: 4 });
      add('lamp', 528, 322, 96, { layer: 4 });
      scatterFlowers(rng, add, 14);
      scatterDecor(rng, add, ['bush', 'bush', 'rock'], 6, 368, 406);
    },
  },
  {
    name: 'Rainy Street', sky: ['#3d4a6b', '#7d8aa8'], far: '#333f5c', ground: '#46536e',
    accents: ['#e74c3c', '#f1c40f', '#1abc9c', '#e84393', '#f39c12'], ink: '#232c42',
    build(rng, add) {
      add('moon', 70, 60, 40, { layer: 1 });
      scatterClouds(rng, add, 5, 1);
      add('clock', 492, 200, 138, { v: intRange(rng, 1, 12), layer: 3 });
      add('house', 92, 268, 122, { c: 1, v: intRange(rng, 2, 5), layer: 3 });
      add('house', 238, 282, 104, { c: 2, v: intRange(rng, 2, 5), layer: 3 });
      add('house', 372, 272, 96, { c: 4, v: intRange(rng, 1, 5), layer: 3 });
      for (let i = 0; i < 4; i++) add('umbrella', 84 + i * 128 + range(rng, -20, 20), range(rng, 352, 382), range(rng, 62, 80), { c: i % 5, v: i % 2, layer: 5 });
      add('lamp', 176, 318, 104, { layer: 4 });
      add('lamp', 428, 318, 104, { layer: 4 });
      add('sign', 306, 330, 42, { v: intRange(rng, 3, 9), layer: 5 });
      add('cat', 512, 396, 38, { c: 3, layer: 5 });
      for (let i = 0; i < 6; i++) add('lantern', range(rng, 40, 520), range(rng, 150, 205), range(rng, 20, 28), { c: intRange(rng, 0, 4), layer: 2 });
      scatterDecor(rng, add, ['crate', 'jar', 'bush'], 5, 382, 406);
    },
  },
  {
    name: 'Desert Oasis', sky: ['#141c4e', '#5e3a6e'], far: '#4a3060', ground: '#c98d4e',
    accents: ['#f39c12', '#e74c3c', '#1abc9c', '#f5f0e1', '#e84393'], ink: '#3a2440',
    build(rng, add) {
      add('moon', 92, 70, 54, { layer: 1 });
      scatterStars(rng, add, 22);
      add('tent', 150, 318, 150, { c: 1, v: 0, layer: 4 });
      add('tent', 408, 330, 118, { c: 2, v: 1, layer: 4 });
      add('palm', 282, 296, 150, { layer: 3 });
      add('palm', 512, 316, 116, { flip: true, layer: 4 });
      add('palm', 44, 330, 104, { layer: 4 });
      add('camel', 318, 384, 92, { layer: 5 });
      add('barrel', 196, 392, 36, { layer: 5 });
      add('sign', 452, 386, 40, { v: intRange(rng, 2, 9), layer: 5 });
      for (let i = 0; i < 6; i++) add('lantern', range(rng, 40, 520), range(rng, 352, 398), range(rng, 20, 28), { c: intRange(rng, 0, 4), layer: 5 });
      scatterFlowers(rng, add, 6, 392);
      scatterDecor(rng, add, ['jar', 'rock', 'jar', 'crate'], 6, 380, 406);
    },
  },
];
export const themeName = (i) => THEMES[i % THEMES.length].name;
export const themeAccent = (theme, slot) => theme.accents[((slot % 5) + 5) % 5];
