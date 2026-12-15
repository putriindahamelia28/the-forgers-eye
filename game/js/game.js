// The Forger's Eye — game state, marking, hint magnifier, zoom lens,
// keyboard crosshair, gallery wall and appraisal verdict.
import { buildScene, campaignLevel, timedLevel, zenLevel, dailyLevel, PANEL_W, PANEL_H } from './scene.js';
import { chooseDifferences, suspectRenderInputs, diffAt, diffLabel } from './differences.js';
import { renderPanel } from './paint.js';
import { themeName } from './themes.js';
import { dailySeed } from './rng.js';
import { loadSave, storeSave } from './save.js';
import { playFound, playWrong, playHint, playAppraisal, playClick, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  left: $('panelLeft'), right: $('panelRight'), counter: $('counter'),
  foundLabel: $('foundLabel'), meter: $('meter'), meterPct: $('meterPct'),
  paintingLabel: $('paintingLabel'), scoreLabel: $('scoreLabel'), timerLabel: $('timerLabel'),
  hintBtn: $('hintBtn'), zoomBtn: $('zoomBtn'), live: $('live'),
  gallery: $('gallery'), galleryGrid: $('galleryGrid'),
  dots: $('dots'), streakChip: $('streakChip'), toast: $('toast'),
  galleryProgress: $('galleryProgress'), appraisalList: $('appraisalList'),
  appraisal: $('appraisal'), verdict: $('verdict'), stars: $('stars'),
  appraisalStats: $('appraisalStats'), muteBtn: $('muteBtn'),
};
const save = loadSave();
setMuted(save.muted);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  spec: null, scene: null, diffs: [], leftArt: null, rightArt: null,
  score: 0, streak: 0, wrong: 0, hints: 0, elapsed: 0, timeLeft: 0,
  playing: false, zoom: false, hintStage: 0, hintDiff: null, hintUntil: 0,
  cursor: null, crosshair: { x: 280, y: 210, on: false },
  marks: [], wrongMarks: [], wrongStreak: 0, lockUntil: 0, lastFindAt: 0,
};

function announce(text) { els.live.textContent = text; }
let toastTimer = 0;
function showToast(text) {
  els.toast.textContent = text;
  els.toast.hidden = false;
  els.toast.classList.remove('show');
  void els.toast.offsetWidth; // restart the pop animation
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2400);
}
function foundCount() { return state.diffs.filter((d) => d.found).length; }
function leftCount() { return state.diffs.length - foundCount(); }
function fmtTime(sec) { return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`; }

function startLevel(spec) {
  state.spec = spec;
  state.scene = buildScene(spec.themeIndex, spec.seed);
  state.diffs = chooseDifferences(state.scene, spec.diffs);
  const { mutations, extras } = suspectRenderInputs(state.diffs);
  state.leftArt = renderPanel(state.scene);
  state.rightArt = renderPanel(state.scene, mutations, extras);
  Object.assign(state, {
    score: 0, streak: 0, wrong: 0, hints: 0, elapsed: 0,
    timeLeft: spec.mode === 'timed' ? 90 : 0, playing: true,
    hintStage: 0, hintDiff: null, marks: [], wrongMarks: [],
    wrongStreak: 0, lockUntil: 0, lastFindAt: performance.now(),
  });
  els.gallery.hidden = true;
  els.appraisal.hidden = true;
  updateHud();
  drawPanels();
  announce(`${spec.label}, ${themeName(spec.themeIndex)}. ${state.diffs.length} forged details to find.`);
}

function updateHud() {
  const left = leftCount(), total = state.diffs.length;
  els.counter.textContent = `${left} left`;
  els.foundLabel.textContent = `${foundCount()} of ${total} forged details found`;
  const pct = total ? Math.round(foundCount() / total * 100) : 0;
  els.meter.style.width = `${pct}%`;
  els.meterPct.textContent = `${pct}%`;
  els.paintingLabel.textContent =
    `${state.spec.label} · ${themeName(state.spec.themeIndex)} · seed ${state.spec.seed % 10000}`;
  els.scoreLabel.textContent = `Score ${state.score}`;
  els.timerLabel.textContent = state.spec.mode === 'timed'
    ? `Auction clock ${fmtTime(Math.max(0, state.timeLeft))}`
    : `Time ${fmtTime(state.elapsed)}`;
  els.dots.textContent = '●'.repeat(foundCount()) + '○'.repeat(left);
  els.streakChip.hidden = state.streak < 2;
  if (state.streak >= 2) els.streakChip.textContent = `Streak x${state.streak} · +${Math.min(50, (state.streak - 1) * 10)} bonus`;
  els.muteBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
  els.muteBtn.setAttribute('aria-pressed', String(isMuted()));
}

// ---- drawing one panel: art + found markers + hint + cursor tools ----
function drawPanel(canvas, art, side) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  ctx.drawImage(art, 0, 0);
  const now = performance.now();
  // hint magnifier: stage 1 quadrant glow, stage 2 tight circle
  if (state.hintDiff && now < state.hintUntil) {
    const d = state.hintDiff;
    const pulse = reducedMotion ? 0.5 : 0.35 + 0.25 * Math.sin(now / 160);
    ctx.save();
    if (state.hintStage === 1) {
      const qx = d.x < PANEL_W / 2 ? 0 : PANEL_W / 2;
      const qy = d.y < PANEL_H / 2 ? 0 : PANEL_H / 2;
      ctx.fillStyle = `rgba(255,217,77,${pulse * 0.4})`;
      ctx.fillRect(qx, qy, PANEL_W / 2, PANEL_H / 2);
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
      ctx.strokeRect(qx + 4, qy + 4, PANEL_W / 2 - 8, PANEL_H / 2 - 8);
    } else {
      ctx.strokeStyle = `rgba(255,217,77,${0.55 + pulse})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(d.x, d.y, 58, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(d.x, d.y, 66, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('hint', d.x, d.y - 74);
    }
    ctx.restore();
  }
  // found markers: double ring + tick, on BOTH panels
  for (const d of state.diffs) {
    if (!d.found) continue;
    const mx = side === 'right' ? d.x2 : d.x;
    const my = side === 'right' ? d.y2 : d.y;
    const pop = reducedMotion ? 1 : Math.min(1, (now - (d.foundAt || 0)) / 260);
    const r = Math.min(d.r + 4, 40) * (0.6 + 0.4 * pop);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.stroke();
    // small green check badge on the ring edge, never covering the detail
    const bx = mx + r * 0.72, by = my - r * 0.72;
    ctx.fillStyle = '#1e8449'; ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5);
    ctx.stroke();
  }
  // fading wrong-mark crosses
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 700);
  for (const m of state.wrongMarks) {
    if (m.side !== side) continue;
    ctx.strokeStyle = 'rgba(192,57,43,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  // mirrored hover ring / keyboard crosshair on both panels at once
  const focus = state.crosshair.on ? state.crosshair : state.cursor;
  if (focus && state.playing) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(focus.x, focus.y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,20,50,0.8)';
    ctx.beginPath(); ctx.arc(focus.x, focus.y, 20, 0, Math.PI * 2); ctx.stroke();
    if (state.crosshair.on) {
      line2(ctx, focus.x - 28, focus.y, focus.x - 10, focus.y);
      line2(ctx, focus.x + 10, focus.y, focus.x + 28, focus.y);
      line2(ctx, focus.x, focus.y - 28, focus.x, focus.y - 10);
      line2(ctx, focus.x, focus.y + 10, focus.x, focus.y + 28);
    }
  }
  // zoom lens: 2x inset following the cursor on both panels
  if (state.zoom && focus && state.playing) {
    const R = 88, zoom = 2;
    ctx.save();
    ctx.beginPath(); ctx.arc(focus.x, focus.y, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(art,
      focus.x - R / zoom, focus.y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      focus.x - R, focus.y - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(focus.x, focus.y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(focus.x, focus.y, R + 4, 0, Math.PI * 2); ctx.stroke();
    // labelled brass chip so the lens reads as a feature, not a blob
    ctx.fillStyle = '#c9a24b';
    ctx.beginPath(); ctx.roundRect(focus.x - 52, focus.y - R - 30, 104, 24, 12); ctx.fill();
    ctx.fillStyle = '#2a1e05'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('2x magnifier', focus.x, focus.y - R - 14);
  }
}
function line2(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function drawPanels() {
  if (!state.leftArt) return;
  drawPanel(els.left, state.leftArt, 'left');
  drawPanel(els.right, state.rightArt, 'right');
}
let rafOn = false;
function animateEffects() {
  if (rafOn) return;
  rafOn = true;
  const tick = () => {
    drawPanels();
    const busy = performance.now() < state.hintUntil || state.wrongMarks.length ||
      state.diffs.some((d) => d.found && performance.now() - (d.foundAt || 0) < 300);
    if (busy) requestAnimationFrame(tick);
    else rafOn = false;
  };
  requestAnimationFrame(tick);
}

// ---- marking a detail ----
function markAt(x, y, side) {
  if (!state.playing) return false;
  const now = performance.now();
  if (now < state.lockUntil) { announce('Steady — look before you mark.'); return false; }
  const diff = diffAt(state.diffs, x, y);
  if (diff) {
    diff.found = true;
    diff.foundAt = now;
    state.streak++;
    state.wrongStreak = 0;
    state.lastFindAt = now;
    if (state.hintDiff === diff) { state.hintDiff = null; state.hintStage = 0; }
    state.score += 100 + Math.min(50, (state.streak - 1) * 10);
    if (state.spec.mode === 'timed') state.timeLeft += 5;
    playFound(state.streak);
    showToast(`${diffLabel(diff)}! +${100 + Math.min(50, (state.streak - 1) * 10)}`);
    announce(`Found: ${diffLabel(diff)}. ${leftCount()} left.`);
    updateHud(); drawPanels(); animateEffects();
    if (leftCount() === 0) finishLevel(true);
    return true;
  }
  // wrong mark: gentle penalty, spam gets a short lockout
  state.wrong++;
  state.streak = 0;
  state.wrongStreak++;
  state.wrongMarks.push({ x, y, side, at: now });
  if (state.spec.mode !== 'zen') {
    state.score = Math.max(0, state.score - 25);
    if (state.spec.mode === 'timed') state.timeLeft -= 3;
  }
  if (state.wrongStreak >= 3) { state.lockUntil = now + 450; state.wrongStreak = 0; }
  playWrong();
  announce('Not a difference.');
  updateHud(); drawPanels(); animateEffects();
  return false;
}

function useHint() {
  if (!state.playing || leftCount() === 0) return;
  const remaining = state.diffs.filter((d) => !d.found);
  if (!state.hintDiff || state.hintDiff.found) {
    state.hintDiff = remaining[0];
    state.hintStage = 1;
  } else {
    state.hintStage = Math.min(2, state.hintStage + 1);
  }
  state.hints++;
  if (state.spec.mode !== 'zen') state.score = Math.max(0, state.score - 40);
  state.hintUntil = performance.now() + 2600;
  playHint();
  announce(state.hintStage === 1
    ? 'Hint: one forged detail glows in the highlighted quarter.'
    : 'Hint: look inside the golden circle.');
  updateHud(); animateEffects();
}

function starsFor() {
  const par = state.diffs.length * 100;
  const ratio = state.score / par;
  if (ratio >= 0.92 && state.wrong <= 2) return 3;
  if (ratio >= 0.68) return 2;
  return 1;
}

function finishLevel(won) {
  state.playing = false;
  const stars = won ? starsFor() : 0;
  if (won && state.spec.mode === 'campaign') {
    const n = state.spec.level;
    save.stars[n] = Math.max(save.stars[n] || 0, stars);
    save.unlocked = Math.min(12, Math.max(save.unlocked, n + 1));
    storeSave(save);
  }
  if (won && state.spec.mode === 'daily') {
    if (save.dailyBest === null || state.elapsed < save.dailyBest) save.dailyBest = Math.round(state.elapsed);
    storeSave(save);
  }
  els.verdict.textContent = won ? 'VERDICT: FORGERY EXPOSED' : 'VERDICT: THE FORGER SLIPS AWAY';
  els.stars.innerHTML = won
    ? '&#9733;'.repeat(stars) + '<span style="color:#6b5a8a">' + '&#9733;'.repeat(3 - stars) + '</span>'
    : '&#9734;&#9734;&#9734;';
  els.appraisalStats.innerHTML =
    `${state.spec.label} · ${themeName(state.spec.themeIndex)}<br>` +
    `Found ${foundCount()} of ${state.diffs.length} forged details · Score ${state.score}<br>` +
    `Time ${fmtTime(state.elapsed)} · Wrong marks ${state.wrong} · Hints ${state.hints}` +
    (state.spec.mode === 'daily' && save.dailyBest !== null ? `<br>Daily best ${fmtTime(save.dailyBest)}` : '');
  els.appraisalList.innerHTML = state.diffs
    .map((d) => `<li>${d.found ? '✓' : '✗'} ${diffLabel(d)}</li>`).join('');
  const artBox = $('appraisalArt');
  artBox.innerHTML = '';
  const framed = document.createElement('canvas');
  framed.width = PANEL_W; framed.height = PANEL_H;
  const fctx = framed.getContext('2d');
  fctx.drawImage(state.rightArt, 0, 0);
  for (const d of state.diffs) {
    if (!d.found) continue;
    fctx.strokeStyle = '#fff'; fctx.lineWidth = 5;
    fctx.beginPath(); fctx.arc(d.x2, d.y2, Math.min(d.r + 4, 38), 0, Math.PI * 2); fctx.stroke();
    fctx.strokeStyle = '#c0392b'; fctx.lineWidth = 3;
    fctx.beginPath(); fctx.arc(d.x2, d.y2, Math.min(d.r + 4, 38), 0, Math.PI * 2); fctx.stroke();
  }
  artBox.appendChild(framed);
  els.appraisal.hidden = false;
  if (won) playAppraisal();
  announce(els.verdict.textContent);
  updateHud(); drawPanels();
}

// ---- gallery wall with framed thumbnails and stars ----
function openGallery() {
  const exposed = Object.keys(save.stars).length;
  const starTotal = Object.values(save.stars).reduce((a, b) => a + b, 0);
  els.galleryProgress.textContent =
    `${exposed} of 12 forgeries exposed · ${starTotal} of 36 stars · next painting unlocked as you go`;
  els.galleryGrid.innerHTML = '';
  for (let n = 1; n <= 12; n++) {
    const spec = campaignLevel(n);
    const card = document.createElement('button');
    card.type = 'button';
    const locked = n > save.unlocked;
    card.className = 'galleryCard' + (locked ? ' locked' : '');
    const thumb = renderPanel(buildScene(spec.themeIndex, spec.seed));
    thumb.style.width = '100%';
    card.appendChild(thumb);
    const name = document.createElement('span');
    name.className = 'gName';
    name.textContent = locked
      ? `No. ${n} · ${themeName(spec.themeIndex)} · locked`
      : `No. ${n} · ${themeName(spec.themeIndex)} · ${spec.diffs} details`;
    const starRow = document.createElement('span');
    starRow.className = 'gStars';
    const got = save.stars[n] || 0;
    starRow.textContent = '★'.repeat(got) + '☆'.repeat(3 - got);
    card.append(name, starRow);
    if (!locked) card.addEventListener('click', () => { playClick(); startLevel(spec); });
    els.galleryGrid.appendChild(card);
  }
  els.gallery.hidden = false;
  els.appraisal.hidden = true;
}

// ---- input: pointer on either panel, mirrored cursor ----
function panelPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width * PANEL_W,
    y: (event.clientY - r.top) / r.height * PANEL_H,
  };
}
for (const [canvas, side] of [[els.left, 'left'], [els.right, 'right']]) {
  canvas.addEventListener('pointermove', (e) => {
    state.cursor = panelPoint(canvas, e);
    state.crosshair.on = false;
    drawPanels();
  });
  canvas.addEventListener('pointerleave', () => { state.cursor = null; drawPanels(); });
  canvas.addEventListener('click', (e) => {
    const p = panelPoint(canvas, e);
    markAt(p.x, p.y, side);
  });
}

// ---- keyboard: crosshair, mark, hint, zoom ----
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const step = e.shiftKey ? 26 : 13;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    e.preventDefault();
    state.crosshair.on = true;
    state.crosshair.x = Math.min(PANEL_W - 8, Math.max(8, state.crosshair.x + moves[key][0]));
    state.crosshair.y = Math.min(PANEL_H - 8, Math.max(8, state.crosshair.y + moves[key][1]));
    drawPanels();
  } else if ((key === 'enter' || key === ' ') && state.crosshair.on) {
    e.preventDefault();
    markAt(state.crosshair.x, state.crosshair.y, 'left');
  } else if (key === 'h') useHint();
  else if (key === 'z') toggleZoom();
  else if (key === 'escape') { els.gallery.hidden = true; els.appraisal.hidden = true; }
});

function toggleZoom() {
  state.zoom = !state.zoom;
  els.zoomBtn.setAttribute('aria-pressed', String(state.zoom));
  announce(state.zoom ? 'Zoom lens on: hover either painting.' : 'Zoom lens off.');
  drawPanels();
}

// ---- toolbar and mode buttons ----
els.hintBtn.addEventListener('click', useHint);
els.zoomBtn.addEventListener('click', toggleZoom);
$('galleryBtn').addEventListener('click', () => { playClick(); openGallery(); });
$('galleryClose').addEventListener('click', () => { els.gallery.hidden = true; });
$('timedBtn').addEventListener('click', () => startLevel(timedLevel((Date.now() / 1000 | 0) % 100000)));
$('zenBtn').addEventListener('click', () => startLevel(zenLevel((Date.now() / 977 | 0) % 100000)));
$('dailyBtn').addEventListener('click', () => startLevel(dailyLevel(dailySeed())));
els.muteBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  save.muted = isMuted();
  storeSave(save);
  updateHud();
});
document.querySelectorAll('#galleryModes button').forEach((btn) => {
  btn.addEventListener('click', () => {
    playClick();
    const mode = btn.dataset.mode;
    if (mode === 'timed') startLevel(timedLevel((Date.now() / 1000 | 0) % 100000));
    else if (mode === 'zen') startLevel(zenLevel((Date.now() / 977 | 0) % 100000));
    else if (mode === 'daily') startLevel(dailyLevel(dailySeed()));
    else startLevel(campaignLevel(Math.min(12, save.unlocked)));
  });
});
$('nextBtn').addEventListener('click', () => {
  const next = state.spec.mode === 'campaign' ? Math.min(12, state.spec.level + 1) : 1;
  startLevel(campaignLevel(next));
});
$('appraisalGalleryBtn').addEventListener('click', openGallery);

// ---- clocks: elapsed up, auction clock down, idle hint pulse ----
setInterval(() => {
  if (!state.playing) return;
  state.elapsed += 0.25;
  if (state.spec.mode === 'timed') {
    state.timeLeft -= 0.25;
    if (state.timeLeft <= 0) { state.timeLeft = 0; updateHud(); finishLevel(false); return; }
  }
  if (leftCount() === 1 && performance.now() - state.lastFindAt > 45000) {
    els.hintBtn.classList.add('pulse');
    setTimeout(() => els.hintBtn.classList.remove('pulse'), 3200);
    state.lastFindAt = performance.now();
  }
  updateHud();
}, 250);

// Opens straight into Painting No. 1, already playing.
startLevel(campaignLevel(1));

// Test/staging hook: lets a headless playtest mark real diffs,
// open the gallery and read state without faking screenshots.
window.__forger = {
  state: () => ({
    mode: state.spec.mode, level: state.spec.level,
    total: state.diffs.length, found: foundCount(), left: leftCount(),
    score: state.score, playing: state.playing,
    diffs: state.diffs.map((d) => ({ kind: d.kind, type: d.type, x: d.x, y: d.y, found: d.found })),
  }),
  markDiff: (i) => { const d = state.diffs[i]; return d ? markAt(d.x, d.y, 'left') : false; },
  markAt, useHint, toggleZoom, openGallery,
  startCampaign: (n) => startLevel(campaignLevel(n)),
  startDaily: () => startLevel(dailyLevel(dailySeed())),
  setCursor: (x, y) => { state.cursor = { x, y }; state.crosshair.on = false; drawPanels(); },
  setElapsed: (sec) => { state.elapsed = sec; updateHud(); },
  crosshairTo: (x, y) => { state.crosshair = { x, y, on: true }; drawPanels(); },
};
