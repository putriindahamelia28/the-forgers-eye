// The forger's toolkit: seven mutation kinds, chosen seeded with
// sector spread and minimum spacing so details hide fairly — never
// microscopic, never clustered, never colour alone.
import { rngStream, pick, range } from './rng.js';

const FORGEABLE = {
  lantern: ['vanish', 'recolor', 'resize'],
  stall: ['recolor'], tent: ['recolor'], lighthouse: ['recolor'],
  bunting: ['recolor'], umbrella: ['recolor', 'flip'],
  sign: ['number'], clock: ['number'], house: ['number', 'recolor'],
  cat: ['flip', 'vanish', 'shift'], dog: ['flip', 'shift'],
  camel: ['flip', 'shift'], boat: ['flip', 'shift'],
  barrel: ['vanish', 'shift'], bench: ['shift'], cloud: ['shift', 'vanish'],
  moon: ['resize'], sun: ['resize'], tree: ['resize', 'recolor'],
  palm: ['flip', 'resize'], balloon: ['recolor', 'vanish', 'resize'],
  star: ['vanish'], bird: ['vanish'], flower: ['vanish', 'recolor'],
  lamp: ['vanish'], fountain: ['resize'],
};
const EXTRA_KINDS = ['star', 'flower', 'bird', 'balloon', 'lantern'];

function forge(obj, type, rng) {
  const f = { ...obj };
  if (type === 'vanish') return null;
  if (type === 'recolor') { f.c = obj.c + 2; f.v = obj.v ? 0 : 1; }
  if (type === 'resize') f.s = obj.s * (rng() < 0.5 ? 0.66 : 1.42);
  if (type === 'flip') { f.flip = !obj.flip; if (obj.kind === 'umbrella') f.v = obj.v ? 0 : 1; }
  if (type === 'shift') f.x = obj.x + (obj.x > 300 ? -1 : 1) * Math.max(46, obj.s * 0.85);
  if (type === 'number') {
    if (obj.kind === 'clock') f.v = (obj.v + 3) % 12 + 1;
    else if (obj.kind === 'house') f.v = obj.v >= 4 ? 1 : obj.v + 2;
    else f.v = obj.v >= 8 ? obj.v - 5 : obj.v + 3;
  }
  f.r = Math.max(19, f.s * 0.55);
  return f;
}

// Human name for a forgery, shown in the found-toast and the
// appraisal list so every detail reads as a story beat.
const KIND_NAME = {
  lantern: 'lantern', stall: 'market stall', tent: 'tent', lighthouse: 'lighthouse',
  bunting: 'bunting', umbrella: 'umbrella', sign: 'price sign', clock: 'clock tower',
  house: 'house', cat: 'cat', dog: 'dog', camel: 'camel', boat: 'boat',
  barrel: 'barrel', bench: 'bench', cloud: 'cloud', moon: 'moon', sun: 'sun',
  tree: 'tree', palm: 'palm', balloon: 'balloon', star: 'star', bird: 'bird',
  flower: 'flower', lamp: 'street lamp', fountain: 'fountain',
};
export function diffLabel(diff) {
  const name = KIND_NAME[diff.kind] || diff.kind;
  switch (diff.type) {
    case 'vanish': return `The ${name} vanished`;
    case 'appear': return `An extra ${name} appeared`;
    case 'recolor': return `The ${name} changed colour and pattern`;
    case 'resize': return `The ${name} grew or shrank`;
    case 'flip': return `The ${name} faces the other way`;
    case 'shift': return `The ${name} moved`;
    case 'number': return `The ${name} shows a different number`;
    default: return `The ${name} was forged`;
  }
}

export function chooseDifferences(scene, count) {
  const rng = rngStream(scene.seed, 991);
  // fair hiding places only: nothing microscopic (s >= 24 on a 560px panel)
  const candidates = scene.objects.filter((o) => FORGEABLE[o.kind] && o.s >= 24);
  // seeded shuffle
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const diffs = [];
  const sectors = new Map();
  const usedTypes = [];
  const tryAdd = (obj, minDist, sectorCap, kindCap = 1) => {
    if (diffs.filter((d) => d.kind === obj.kind).length >= kindCap) return false;
    const sector = `${Math.min(2, obj.x / 187 | 0)}:${Math.min(1, obj.y / 210 | 0)}`;
    if ((sectors.get(sector) || 0) >= sectorCap) return false;
    if (diffs.some((d) => Math.hypot(d.x - obj.x, d.y - obj.y) < minDist)) return false;
    const types = FORGEABLE[obj.kind].filter((t) => usedTypes.filter((u) => u === t).length < 2);
    const type = pick(rng, types.length ? types : FORGEABLE[obj.kind]);
    const forged = forge(obj, type, rng);
    diffs.push({
      id: obj.id, kind: obj.kind, type, found: false,
      x: obj.x, y: obj.y, x2: forged ? forged.x : obj.x, y2: forged ? forged.y : obj.y,
      r: Math.max(26, obj.r + 8), forged, extra: null,
    });
    sectors.set(sector, (sectors.get(sector) || 0) + 1);
    usedTypes.push(type);
    return true;
  };
  // first two details are big and welcoming (found in under 30s),
  // the rest hide at full density
  const bigFirst = [...candidates].sort((a, b) => b.s - a.s);
  for (const obj of bigFirst) {
    if (diffs.length >= Math.min(2, count - 1)) break;
    if (obj.s >= 44) tryAdd(obj, 120, 2);
  }
  for (const obj of candidates) { if (diffs.length >= count - 1) break; if (!diffs.some((d) => d.id === obj.id)) tryAdd(obj, 98, 2); }
  for (const obj of candidates) {
    if (diffs.length >= count - 1) break;
    if (!diffs.some((d) => d.id === obj.id)) tryAdd(obj, 64, 3, 2);
  }
  // one detail the forger ADDED that was never in the original
  if (diffs.length < count) {
    for (let attempt = 0; attempt < 40 && diffs.length < count; attempt++) {
      const kind = pick(rng, EXTRA_KINDS);
      const extra = {
        id: 10000 + diffs.length, kind,
        x: range(rng, 45, 515), y: kind === 'flower' ? range(rng, 360, 400) : range(rng, 55, 200),
        s: kind === 'balloon' ? 42 : kind === 'lantern' ? 30 : 24,
        c: Math.floor(rng() * 5), v: 0, flip: false, layer: 4, r: 24,
      };
      if (diffs.some((d) => Math.hypot(d.x - extra.x, d.y - extra.y) < 90)) continue;
      diffs.push({
        id: extra.id, kind, type: 'appear', found: false,
        x: extra.x, y: extra.y, x2: extra.x, y2: extra.y,
        r: 30, forged: null, extra,
      });
    }
  }
  return diffs;
}

// Split diffs into the render inputs paint.renderPanel expects.
export function suspectRenderInputs(diffs) {
  const mutations = new Map();
  const extras = [];
  for (const d of diffs) {
    if (d.extra) extras.push(d.extra);
    else mutations.set(d.id, d.forged);
  }
  return { mutations, extras };
}

export function diffAt(diffs, x, y) {
  return diffs.find((d) => !d.found &&
    (Math.hypot(d.x - x, d.y - y) <= d.r || Math.hypot(d.x2 - x, d.y2 - y) <= d.r));
}
