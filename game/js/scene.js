// Scene builder: turns a theme recipe + seed into the registered
// object list both panels share. Panel space is 560x420.
import { THEMES } from './themes.js';
import { rngStream } from './rng.js';

export const PANEL_W = 560;
export const PANEL_H = 420;
const RADIUS = {
  stall: 0.52, house: 0.5, clock: 0.34, lighthouse: 0.3, fountain: 0.42,
  tent: 0.5, boat: 0.5, tree: 0.42, palm: 0.4, bunting: 0.3, sign: 0.55,
  cat: 0.55, dog: 0.55, camel: 0.5, umbrella: 0.5, bench: 0.5, lamp: 0.3,
};

export function buildScene(themeIndex, seed) {
  const theme = THEMES[themeIndex % THEMES.length];
  const rng = rngStream(seed, themeIndex + 7);
  const objects = [];
  let id = 0;
  const add = (kind, x, y, s, opts = {}) => {
    const obj = {
      id: id++, kind, x, y, s,
      c: opts.c ?? 0, v: opts.v ?? 0,
      flip: !!opts.flip, layer: opts.layer ?? 3,
      r: Math.max(17, s * (RADIUS[kind] ?? 0.5)),
    };
    objects.push(obj);
    return obj;
  };
  theme.build(rng, add);
  objects.sort((a, b) => a.layer - b.layer || a.y - b.y);
  return { theme, themeIndex: themeIndex % THEMES.length, seed, objects };
}

// Campaign: 12 paintings, themes rotate, forged details rise 5 -> 12.
export function campaignLevel(level) {
  const n = Math.min(12, Math.max(1, level));
  return {
    mode: 'campaign', level: n, themeIndex: (n - 1) % 6,
    seed: 4100 + n * 137, diffs: 5 + Math.round((n - 1) * 7 / 11),
    label: `Painting No. ${n}`,
  };
}
export function timedLevel(seed) {
  return { mode: 'timed', level: 0, themeIndex: seed % 6, seed, diffs: 10, label: 'Auction Rush' };
}
export function zenLevel(seed) {
  return { mode: 'zen', level: 0, themeIndex: (seed >> 3) % 6, seed, diffs: 8, label: 'Zen Restoration Room' };
}
export function dailyLevel(seed) {
  return { mode: 'daily', level: 0, themeIndex: (seed >> 5) % 6, seed, diffs: 8, label: 'Painting of the Day' };
}
