// Guarded save: stars, unlocks, daily best and mute survive reloads,
// but a sandbox that blocks localStorage never blocks the game.
const KEY = 'forgers-eye-save-v1';
const freshSave = () => ({ version: 1, stars: {}, unlocked: 1, dailyBest: null, muted: false });

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || typeof data.stars !== 'object') return freshSave();
    return {
      version: 1,
      stars: data.stars || {},
      unlocked: Math.min(12, Math.max(1, data.unlocked | 0 || 1)),
      dailyBest: typeof data.dailyBest === 'number' ? data.dailyBest : null,
      muted: !!data.muted,
    };
  } catch {
    return freshSave();
  }
}
export function storeSave(save) {
  try { window.localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* play on without saving */ }
}
