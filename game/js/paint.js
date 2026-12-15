// Painting renderer: layered sky, far silhouette, ground, then every
// registered object in layer order. The suspect panel paints the same
// list with the forger's mutations applied object by object.
import { PANEL_W, PANEL_H } from './scene.js';
import { themeAccent } from './themes.js';

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// Deterministic per-scene speckle stream (same on both panels, so
// texture never reads as a forged detail).
function speckle(scene, i, salt) {
  const n = Math.sin(scene.seed * 12.9898 + i * 78.233 + salt * 37.7) * 43758.5453;
  return n - Math.floor(n);
}

function paintSkyline(ctx, scene) {
  // distant rooftops / hills with tiny lit windows: a second depth
  // layer behind the registered objects, identical on both panels
  const { theme } = scene;
  ctx.fillStyle = theme.far;
  ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(0, 320);
  const peaks = [282, 252, 296, 240, 286, 258, 298];
  peaks.forEach((y, i) => ctx.lineTo(i * 94, y));
  ctx.lineTo(PANEL_W, 320); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,217,120,0.75)';
  for (let i = 0; i < 46; i++) {
    const x = 14 + speckle(scene, i, 1) * 532;
    const y = 258 + speckle(scene, i, 2) * 46;
    if (speckle(scene, i, 3) > 0.45) ctx.fillRect(x, y, 4, 5);
  }
  // nearer silhouette ridge
  ctx.fillStyle = theme.far; ctx.beginPath(); ctx.moveTo(0, 318);
  const ridge = [296, 272, 304, 264, 298, 278, 306];
  ridge.forEach((y, i) => ctx.lineTo(i * 94, y));
  ctx.lineTo(PANEL_W, 318); ctx.closePath(); ctx.fill();
}

function paintGroundTexture(ctx, scene) {
  // cobbles / grass blades / water sparkle / sand ripples by family
  const name = scene.theme.name;
  for (let i = 0; i < 150; i++) {
    const x = speckle(scene, i, 4) * PANEL_W;
    const y = 318 + speckle(scene, i, 5) * 96;
    const s = 0.5 + (y - 318) / 96;
    if (name === 'Harbour at Dusk') {
      ctx.strokeStyle = `rgba(255,220,170,${0.18 + speckle(scene, i, 6) * 0.3})`;
      ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 * s + speckle(scene, i, 7) * 16, y); ctx.stroke();
    } else if (name === 'Mountain Village' || name === 'City Park') {
      ctx.strokeStyle = `rgba(30,90,40,${0.35 + speckle(scene, i, 6) * 0.3})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 2, y - 7 * s, x + 5 * s, y - 10 * s); ctx.stroke();
    } else if (name === 'Desert Oasis') {
      ctx.strokeStyle = `rgba(140,90,40,${0.25 + speckle(scene, i, 6) * 0.25})`;
      ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 16 * s, y - 5 * s, x + 34 * s, y); ctx.stroke();
    } else { // night-market / rainy cobblestones
      ctx.fillStyle = `rgba(255,240,210,${0.05 + speckle(scene, i, 6) * 0.08})`;
      ctx.beginPath(); ctx.ellipse(x, y, 13 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }
  // a worn path / quay edge leading the eye to the focal row
  ctx.fillStyle = 'rgba(255,246,220,0.10)';
  ctx.beginPath();
  ctx.moveTo(196, PANEL_H); ctx.lineTo(262, 318); ctx.lineTo(330, 318); ctx.lineTo(408, PANEL_H);
  ctx.closePath(); ctx.fill();
}

function paintAtmosphere(ctx, scene) {
  // weather and air per family — the rainy street actually rains
  const name = scene.theme.name;
  if (name === 'Rainy Street') {
    ctx.strokeStyle = 'rgba(200,220,255,0.4)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const x = speckle(scene, i, 8) * PANEL_W;
      const y = speckle(scene, i, 9) * 330;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
    for (let i = 0; i < 9; i++) { // puddles catching the lamplight
      const x = 40 + speckle(scene, i, 10) * 480;
      const y = 352 + speckle(scene, i, 11) * 52;
      ctx.fillStyle = 'rgba(170,200,240,0.28)';
      ctx.beginPath(); ctx.ellipse(x, y, 26 + speckle(scene, i, 12) * 22, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,150,0.35)';
      ctx.beginPath(); ctx.ellipse(x - 6, y, 9, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (name === 'Night Market') {
    for (let i = 0; i < 34; i++) { // fireflies / drifting sparks
      const x = speckle(scene, i, 8) * PANEL_W;
      const y = 180 + speckle(scene, i, 9) * 210;
      circle(ctx, x, y, 1.8 + speckle(scene, i, 10) * 1.8, 'rgba(255,224,140,0.75)');
    }
  } else if (name === 'City Park' || name === 'Mountain Village') {
    for (let i = 0; i < 26; i++) { // drifting petals / pollen
      const x = speckle(scene, i, 8) * PANEL_W;
      const y = 90 + speckle(scene, i, 9) * 260;
      circle(ctx, x, y, 2.2, 'rgba(255,255,255,0.55)');
    }
  } else if (name === 'Desert Oasis') {
    ctx.fillStyle = 'rgba(255,240,210,0.055)'; // milky-way band
    ctx.save(); ctx.translate(280, 120); ctx.rotate(-0.42);
    ctx.beginPath(); ctx.ellipse(0, 0, 330, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function paintBackground(ctx, scene) {
  const { theme } = scene;
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, theme.sky[0]); sky.addColorStop(0.55, theme.sky[1]);
  sky.addColorStop(1, theme.ground);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, sky);
  // broad painterly brush bands across the sky
  for (let i = 0; i < 26; i++) {
    const y = speckle(scene, i, 13) * 300;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.beginPath();
    ctx.ellipse(speckle(scene, i, 14) * PANEL_W, y, 90 + speckle(scene, i, 15) * 130, 9 + speckle(scene, i, 16) * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintSkyline(ctx, scene);
  const ground = ctx.createLinearGradient(0, 312, 0, PANEL_H);
  ground.addColorStop(0, theme.ground); ground.addColorStop(1, theme.ink);
  rect(ctx, 0, 312, PANEL_W, PANEL_H - 312, ground);
  rect(ctx, 0, 312, PANEL_W, 7, 'rgba(255,255,255,0.18)');
  paintGroundTexture(ctx, scene);
  paintAtmosphere(ctx, scene);
  // woven canvas texture, deterministic speckle
  ctx.fillStyle = 'rgba(255,246,220,0.05)';
  for (let i = 0; i < 260; i++) {
    const x = (i * 173 + scene.seed * 7) % PANEL_W;
    const y = (i * 97 + scene.seed * 13) % PANEL_H;
    ctx.fillRect(x, y, 3, 2);
  }
  // vignette like an old varnished canvas
  const vig = ctx.createRadialGradient(280, 200, 190, 280, 210, 420);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(20,10,0,0.28)');
  rect(ctx, 0, 0, PANEL_W, PANEL_H, vig);
}

const PAINTERS = {
  star(ctx, o) {
    ctx.fillStyle = '#ffeeb0'; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? o.s * 0.22 : o.s * 0.5;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      ctx[i ? 'lineTo' : 'moveTo'](o.x + Math.cos(a) * r, o.y + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  },
  moon(ctx, o) {
    const halo = ctx.createRadialGradient(o.x, o.y, o.s * 0.4, o.x, o.y, o.s * 1.5);
    halo.addColorStop(0, 'rgba(247,234,208,0.4)'); halo.addColorStop(1, 'rgba(247,234,208,0)');
    circle(ctx, o.x, o.y, o.s * 1.5, halo);
    circle(ctx, o.x, o.y, o.s / 2, '#f7ead0');
    circle(ctx, o.x + o.s * 0.22, o.y - o.s * 0.1, o.s * 0.42, 'rgba(0,0,0,0)');
    ctx.fillStyle = '#e8d9b0';
    circle(ctx, o.x - o.s * 0.15, o.y + o.s * 0.12, o.s * 0.09, '#e0cfa0');
    circle(ctx, o.x + o.s * 0.14, o.y - o.s * 0.2, o.s * 0.07, '#e0cfa0');
  },
  sun(ctx, o) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(o.x + Math.cos(a) * o.s * 0.58, o.y + Math.sin(a) * o.s * 0.58);
      ctx.lineTo(o.x + Math.cos(a) * o.s * 0.78, o.y + Math.sin(a) * o.s * 0.78);
      ctx.stroke();
    }
    circle(ctx, o.x, o.y, o.s / 2, '#ffd94d');
    circle(ctx, o.x, o.y, o.s * 0.36, '#ffe98a');
  },
  cloud(ctx, o, theme) {
    const fill = o.c === 1 ? 'rgba(238,240,250,0.9)' : 'rgba(255,255,255,0.94)';
    const shade = o.c === 1 ? 'rgba(120,130,170,0.55)' : 'rgba(170,195,220,0.55)';
    // shaded underside first, lit crowns on top: a painted cloud
    circle(ctx, o.x - o.s * 0.3, o.y + 9, o.s * 0.26, shade);
    circle(ctx, o.x + o.s * 0.05, o.y + 11, o.s * 0.3, shade);
    circle(ctx, o.x + o.s * 0.34, o.y + 9, o.s * 0.24, shade);
    circle(ctx, o.x - o.s * 0.3, o.y + 2, o.s * 0.26, fill);
    circle(ctx, o.x, o.y - o.s * 0.1, o.s * 0.34, fill);
    circle(ctx, o.x + o.s * 0.32, o.y + 2, o.s * 0.25, fill);
    circle(ctx, o.x - o.s * 0.08, o.y - o.s * 0.24, o.s * 0.22, fill);
    rect(ctx, o.x - o.s * 0.5, o.y - 2, o.s, o.s * 0.22, fill);
    void theme;
  },
  bird(ctx, o, theme) {
    ctx.strokeStyle = theme.ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(o.x - o.s * 0.26, o.y, o.s * 0.28, Math.PI * 1.08, Math.PI * 1.92);
    ctx.arc(o.x + o.s * 0.26, o.y, o.s * 0.28, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  },
  bunting(ctx, o, theme) {
    const x0 = o.x - o.s / 2, x1 = o.x + o.s / 2;
    ctx.strokeStyle = 'rgba(30,20,40,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x0, o.y - 16);
    ctx.quadraticCurveTo(o.x, o.y + 22, x1, o.y - 16); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const px = x0 + (x1 - x0) * t;
      const py = (1 - t) * (1 - t) * (o.y - 16) + 2 * (1 - t) * t * (o.y + 22) + t * t * (o.y - 16);
      tri(ctx, px - 11, py, px + 11, py, px, py + 24, themeAccent(theme, i + o.c));
    }
  },
  lantern(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    const glow = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.s * 1.15);
    glow.addColorStop(0, 'rgba(255,220,130,0.55)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
    circle(ctx, o.x, o.y, o.s * 1.15, glow);
    line(ctx, o.x, o.y - o.s * 0.85, o.x, o.y - o.s * 0.42, theme.ink, 2.4);
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.s * 0.36, o.s * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.8;
    for (const dx of [-0.18, 0, 0.18]) {
      ctx.beginPath(); ctx.ellipse(o.x, o.y, Math.abs(dx) * o.s + 2, o.s * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, o.x - o.s * 0.2, o.y - o.s * 0.55, o.s * 0.4, o.s * 0.12, '#5e430f');
    rect(ctx, o.x - o.s * 0.2, o.y + o.s * 0.44, o.s * 0.4, o.s * 0.12, '#5e430f');
    circle(ctx, o.x, o.y, o.s * 0.13, '#fff3c4');
  },
  stall(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    const w = o.s, top = o.y - o.s * 0.52, base = o.y + o.s * 0.42;
    rect(ctx, o.x - w * 0.42, o.y - o.s * 0.05, w * 0.84, o.s * 0.47, '#6b4a2a');
    // plank shading + hanging cloth front so the counter reads as wood
    for (let i = 0; i < 6; i++)
      rect(ctx, o.x - w * 0.42 + i * w * 0.14, o.y - o.s * 0.05, 2.4, o.s * 0.47, 'rgba(0,0,0,0.22)');
    rect(ctx, o.x - w * 0.42, o.y + o.s * 0.16, w * 0.84, o.s * 0.2, col);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 7; i++) circle(ctx, o.x - w * 0.36 + i * w * 0.12, o.y + o.s * 0.26, 3.2, 'rgba(255,255,255,0.8)');
    rect(ctx, o.x - w * 0.46, o.y - o.s * 0.1, w * 0.92, o.s * 0.1, '#8a6420');
    // jars, sacks and fruit piled on the counter
    for (let i = 0; i < 5; i++) {
      const jx = o.x - w * 0.32 + i * w * 0.16;
      rect(ctx, jx - o.s * 0.045, o.y - o.s * 0.24, o.s * 0.09, o.s * 0.13, themeAccent(theme, i + 1));
      rect(ctx, jx - o.s * 0.055, o.y - o.s * 0.27, o.s * 0.11, o.s * 0.035, '#4a3319');
      circle(ctx, jx, o.y - o.s * 0.31, o.s * 0.045, themeAccent(theme, i + 3));
    }
    line(ctx, o.x - w * 0.44, base, o.x - w * 0.44, top + 14, '#4a3319', 5);
    line(ctx, o.x + w * 0.44, base, o.x + w * 0.44, top + 14, '#4a3319', 5);
    // awning: stripes (v=0) or polka dots (v=1) — pattern, never colour alone
    tri(ctx, o.x - w * 0.56, top + 26, o.x + w * 0.56, top + 26, o.x, top - o.s * 0.16, col);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(o.x - w * 0.56, top + 26); ctx.lineTo(o.x + w * 0.56, top + 26); ctx.lineTo(o.x, top - o.s * 0.16);
    ctx.closePath(); ctx.clip();
    if (o.v === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = -3; i <= 3; i += 2) ctx.fillRect(o.x + i * w * 0.11, top - o.s * 0.2, w * 0.055, o.s * 0.55);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let r = 0; r < 3; r++) for (let i = -3; i <= 3; i++)
        circle(ctx, o.x + i * w * 0.13 + (r % 2) * 8, top + 2 + r * 13, 4.6, 'rgba(255,255,255,0.9)');
    }
    ctx.restore();
  },
  sign(ctx, o, theme) {
    line(ctx, o.x, o.y + o.s * 0.7, o.x, o.y + o.s * 0.18, '#4a3319', 5);
    rect(ctx, o.x - o.s * 0.55, o.y - o.s * 0.55, o.s * 1.1, o.s * 0.78, '#f7ead0');
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3;
    ctx.strokeRect(o.x - o.s * 0.55, o.y - o.s * 0.55, o.s * 1.1, o.s * 0.78);
    ctx.fillStyle = theme.ink; ctx.font = `bold ${o.s * 0.62}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(o.v), o.x, o.y - o.s * 0.14);
  },
  house(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    const w = o.s, top = o.y - o.s * 0.34, base = o.y + o.s * 0.5;
    rect(ctx, o.x - w * 0.42, top, w * 0.84, base - top, '#e8dcc0');
    rect(ctx, o.x + w * 0.14, top, w * 0.28, base - top, 'rgba(90,60,30,0.16)'); // shaded wall
    // chimney with a curl of smoke
    rect(ctx, o.x + w * 0.24, top - o.s * 0.34, w * 0.13, o.s * 0.3, '#9a6a4a');
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    circle(ctx, o.x + w * 0.32, top - o.s * 0.42, o.s * 0.07, 'rgba(255,255,255,0.5)');
    circle(ctx, o.x + w * 0.4, top - o.s * 0.54, o.s * 0.1, 'rgba(255,255,255,0.4)');
    circle(ctx, o.x + w * 0.52, top - o.s * 0.68, o.s * 0.13, 'rgba(255,255,255,0.3)');
    tri(ctx, o.x - w * 0.54, top + 4, o.x + w * 0.54, top + 4, o.x, top - o.s * 0.42, col);
    // roof tile rows clipped to the gable
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(o.x - w * 0.54, top + 4); ctx.lineTo(o.x + w * 0.54, top + 4); ctx.lineTo(o.x, top - o.s * 0.42);
    ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2.4;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x - w * 0.56, top + 4 - i * o.s * 0.12);
      ctx.lineTo(o.x + w * 0.56, top + 4 - i * o.s * 0.12);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(o.x, top - o.s * 0.44, w * 0.56, o.s * 0.5);
    ctx.restore();
    // arched door with a brass knob and a step
    ctx.fillStyle = '#6b4a2a'; ctx.beginPath();
    ctx.moveTo(o.x - w * 0.1, base); ctx.lineTo(o.x - w * 0.1, base - o.s * 0.24);
    ctx.arc(o.x, base - o.s * 0.24, w * 0.1, Math.PI, 0);
    ctx.lineTo(o.x + w * 0.1, base); ctx.closePath(); ctx.fill();
    circle(ctx, o.x + w * 0.055, base - o.s * 0.16, 2.6, '#ffd94d');
    rect(ctx, o.x - w * 0.15, base, w * 0.3, 5, 'rgba(0,0,0,0.25)');
    // lit windows: count is a forgeable number detail
    for (let i = 0; i < 4; i++) {
      const wx = o.x - w * 0.33 + (i % 2) * w * 0.46;
      const wy = top + o.s * 0.14 + Math.floor(i / 2) * o.s * 0.3;
      rect(ctx, wx, wy, w * 0.17, o.s * 0.2, i < o.v ? '#ffd94d' : '#5a6a86');
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, w * 0.17, o.s * 0.2);
    }
  },
  clock(ctx, o, theme) {
    const w = o.s * 0.52, top = o.y - o.s * 0.52, base = o.y + o.s * 0.52;
    rect(ctx, o.x - w / 2, top + 26, w, base - top - 26, '#d9c9a8');
    tri(ctx, o.x - w * 0.68, top + 30, o.x + w * 0.68, top + 30, o.x, top - 8, themeAccent(theme, 0));
    circle(ctx, o.x, top + 62, w * 0.4, '#fff8e6');
    ctx.strokeStyle = theme.ink; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(o.x, top + 62, w * 0.4, 0, Math.PI * 2); ctx.stroke();
    const hourA = (o.v % 12) / 12 * Math.PI * 2 - Math.PI / 2;
    line(ctx, o.x, top + 62, o.x + Math.cos(hourA) * w * 0.26, top + 62 + Math.sin(hourA) * w * 0.26, theme.ink, 4.4);
    line(ctx, o.x, top + 62, o.x, top + 62 - w * 0.34, theme.ink, 3);
    rect(ctx, o.x - w * 0.16, base - o.s * 0.3, w * 0.32, o.s * 0.3, '#6b4a2a');
  },
  lighthouse(ctx, o, theme) {
    const top = o.y - o.s * 0.52, base = o.y + o.s * 0.52, w = o.s * 0.34;
    for (let i = 0; i < 4; i++) {
      const y0 = top + 24 + i * (base - top - 24) / 4;
      const shrink = i * 2.2;
      rect(ctx, o.x - w / 2 + shrink, y0, w - shrink * 2, (base - top - 24) / 4 + 1, i % 2 ? '#f5f0e1' : themeAccent(theme, o.c));
    }
    rect(ctx, o.x - w * 0.36, top + 6, w * 0.72, 20, theme.ink);
    circle(ctx, o.x, top + 16, 7, '#ffe98a');
    tri(ctx, o.x - w * 0.5, top + 8, o.x + w * 0.5, top + 8, o.x, top - 12, theme.ink);
    ctx.fillStyle = 'rgba(255,233,138,0.20)';
    ctx.beginPath(); ctx.moveTo(o.x - 6, top + 16); ctx.lineTo(o.x - 120, top + 52); ctx.lineTo(o.x - 120, top - 6); ctx.closePath(); ctx.fill();
  },
  boat(ctx, o, theme) {
    const w = o.s, hullY = o.y + o.s * 0.22;
    line(ctx, o.x, hullY, o.x, o.y - o.s * 0.52, '#4a3319', 4.4);
    tri(ctx, o.x + 4, o.y - o.s * 0.5, o.x + 4, hullY - 4, o.x + w * 0.4, hullY - 4, '#f5f0e1');
    tri(ctx, o.x - 4, o.y - o.s * 0.42, o.x - 4, hullY - 4, o.x - w * 0.3, hullY - 4, themeAccent(theme, o.c));
    ctx.fillStyle = '#7a4a22'; ctx.beginPath();
    ctx.moveTo(o.x - w * 0.5, hullY); ctx.lineTo(o.x + w * 0.5, hullY);
    ctx.lineTo(o.x + w * 0.34, hullY + o.s * 0.24); ctx.lineTo(o.x - w * 0.34, hullY + o.s * 0.24);
    ctx.closePath(); ctx.fill();
    tri(ctx, o.x, o.y - o.s * 0.52, o.x + 20, o.y - o.s * 0.45, o.x, o.y - o.s * 0.38, themeAccent(theme, o.c + 2));
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(o.x, hullY + o.s * 0.34, w * 0.34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  tree(ctx, o, theme) {
    line(ctx, o.x, o.y + o.s * 0.5, o.x, o.y + o.s * 0.08, '#5e3f1e', 7);
    if (o.v === 0) { // pine
      for (let i = 0; i < 3; i++) {
        const w = o.s * (0.62 - i * 0.15), y = o.y + o.s * 0.18 - i * o.s * 0.3;
        tri(ctx, o.x - w / 2, y, o.x + w / 2, y, o.x, y - o.s * 0.42, i % 2 ? '#2e7d4f' : '#256b42');
      }
    } else { // round canopy: shaded base, lit crown, fruit dots
      circle(ctx, o.x, o.y - o.s * 0.1, o.s * 0.42, '#2e7d4f');
      circle(ctx, o.x - o.s * 0.3, o.y + o.s * 0.04, o.s * 0.28, '#2e7d4f');
      circle(ctx, o.x + o.s * 0.3, o.y + o.s * 0.04, o.s * 0.28, '#2e7d4f');
      circle(ctx, o.x - o.s * 0.08, o.y - o.s * 0.26, o.s * 0.34, '#43a85c');
      circle(ctx, o.x - o.s * 0.24, o.y - o.s * 0.36, o.s * 0.2, '#57bc70');
      for (let i = 0; i < 6; i++) {
        const a = i * 1.13 + o.id;
        circle(ctx, o.x + Math.cos(a) * o.s * 0.3, o.y - o.s * 0.14 + Math.sin(a) * o.s * 0.26, 4.4, themeAccent(theme, o.c));
      }
    }
  },
  palm(ctx, o) {
    ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.52);
    ctx.quadraticCurveTo(o.x + o.s * 0.12, o.y, o.x + o.s * 0.3, o.y - o.s * 0.42); ctx.stroke();
    const tx = o.x + o.s * 0.3, ty = o.y - o.s * 0.42;
    ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = 5.4;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.05 + i * 0.19);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * o.s * 0.42, ty - Math.sin(a) * o.s * 0.3 - 12,
        tx + Math.cos(a) * o.s * 0.58, ty - Math.sin(a) * o.s * 0.18 + 18);
      ctx.stroke();
    }
    circle(ctx, tx - 6, ty + 8, 6, '#6b4a2a'); circle(ctx, tx + 7, ty + 9, 6, '#6b4a2a');
  },
  tent(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    tri(ctx, o.x - o.s * 0.55, o.y + o.s * 0.42, o.x + o.s * 0.55, o.y + o.s * 0.42, o.x, o.y - o.s * 0.5, col);
    if (o.v === 1) { // striped canvas
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(o.x - o.s * 0.55, o.y + o.s * 0.42); ctx.lineTo(o.x + o.s * 0.55, o.y + o.s * 0.42); ctx.lineTo(o.x, o.y - o.s * 0.5);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = -2; i <= 2; i += 2) ctx.fillRect(o.x + i * o.s * 0.16, o.y - o.s * 0.55, o.s * 0.07, o.s);
      ctx.restore();
    }
    tri(ctx, o.x - o.s * 0.16, o.y + o.s * 0.42, o.x + o.s * 0.16, o.y + o.s * 0.42, o.x, o.y - o.s * 0.08, '#2a1c10');
    tri(ctx, o.x, o.y - o.s * 0.5, o.x + 24, o.y - o.s * 0.43, o.x, o.y - o.s * 0.36, themeAccent(theme, o.c + 2));
  },
  fountain(ctx, o) {
    ctx.strokeStyle = 'rgba(150,220,255,0.9)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-0.34, -0.17, 0, 0.17, 0.34]) {
      ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.34);
      ctx.quadraticCurveTo(o.x + dx * o.s * 0.7, o.y - o.s * 0.52, o.x + dx * o.s * 1.15, o.y + o.s * 0.12);
      ctx.stroke();
    }
    rect(ctx, o.x - 5, o.y - o.s * 0.36, 10, o.s * 0.5, '#9aa5b1');
    circle(ctx, o.x, o.y - o.s * 0.4, 9, '#b8c4d0');
    ctx.fillStyle = '#7d8a99'; ctx.beginPath();
    ctx.ellipse(o.x, o.y + o.s * 0.24, o.s * 0.55, o.s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5fb8d9'; ctx.beginPath();
    ctx.ellipse(o.x, o.y + o.s * 0.19, o.s * 0.48, o.s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  },
  bench(ctx, o) {
    const w = o.s;
    rect(ctx, o.x - w / 2, o.y - o.s * 0.34, w, 8, '#7a4a22');
    rect(ctx, o.x - w / 2, o.y - o.s * 0.14, w, 8, '#8a5a2e');
    rect(ctx, o.x - w / 2, o.y + o.s * 0.08, w, 9, '#7a4a22');
    line(ctx, o.x - w * 0.4, o.y + o.s * 0.16, o.x - w * 0.4, o.y + o.s * 0.44, '#333', 5);
    line(ctx, o.x + w * 0.4, o.y + o.s * 0.16, o.x + w * 0.4, o.y + o.s * 0.44, '#333', 5);
  },
  lamp(ctx, o) {
    line(ctx, o.x, o.y + o.s * 0.5, o.x, o.y - o.s * 0.36, '#2c3444', 5.4);
    const glow = ctx.createRadialGradient(o.x, o.y - o.s * 0.44, 2, o.x, o.y - o.s * 0.44, o.s * 0.5);
    glow.addColorStop(0, 'rgba(255,230,150,0.7)'); glow.addColorStop(1, 'rgba(255,230,150,0)');
    circle(ctx, o.x, o.y - o.s * 0.44, o.s * 0.5, glow);
    circle(ctx, o.x, o.y - o.s * 0.44, o.s * 0.13, '#ffe98a');
    tri(ctx, o.x - o.s * 0.2, o.y - o.s * 0.5, o.x + o.s * 0.2, o.y - o.s * 0.5, o.x, o.y - o.s * 0.66, '#2c3444');
  },
  balloon(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    ctx.strokeStyle = 'rgba(40,30,50,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.42);
    ctx.quadraticCurveTo(o.x + 8, o.y + o.s * 0.75, o.x - 3, o.y + o.s * 1.05); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.s * 0.38, o.s * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath();
    ctx.ellipse(o.x - o.s * 0.13, o.y - o.s * 0.16, o.s * 0.11, o.s * 0.2, -0.4, 0, Math.PI * 2); ctx.fill();
    tri(ctx, o.x - 5, o.y + o.s * 0.44, o.x + 5, o.y + o.s * 0.44, o.x, o.y + o.s * 0.56, col);
  },
  umbrella(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    ctx.save();
    ctx.translate(o.x, o.y); ctx.rotate(o.v ? 0.3 : -0.08);
    ctx.fillStyle = col; ctx.beginPath();
    ctx.arc(0, 0, o.s * 0.55, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = -2; i <= 2; i += 2) {
      ctx.beginPath(); ctx.moveTo(0, -o.s * 0.55);
      ctx.arc(0, 0, o.s * 0.55, Math.PI / 2 + i * 0.32 - 0.15, Math.PI / 2 + i * 0.32 + 0.15);
      ctx.closePath(); ctx.fill();
    }
    // the pedestrian sheltering underneath: head, coat, boots
    circle(ctx, -o.s * 0.08, o.s * 0.14, o.s * 0.13, '#e8b98a');
    ctx.fillStyle = theme.ink; ctx.beginPath();
    ctx.moveTo(-o.s * 0.24, o.s * 0.78); ctx.lineTo(-o.s * 0.16, o.s * 0.26);
    ctx.lineTo(o.s * 0.02, o.s * 0.26); ctx.lineTo(o.s * 0.1, o.s * 0.78);
    ctx.closePath(); ctx.fill();
    line(ctx, -o.s * 0.16, o.s * 0.78, -o.s * 0.2, o.s * 0.92, theme.ink, 5);
    line(ctx, o.s * 0.04, o.s * 0.78, o.s * 0.1, o.s * 0.92, theme.ink, 5);
    line(ctx, 0, -o.s * 0.55, 0, o.s * 0.62, '#4a3319', 4.4);
    ctx.strokeStyle = '#4a3319'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(7, o.s * 0.62, 7, Math.PI, 0, true); ctx.stroke();
    ctx.restore();
  },
  barrel(ctx, o) {
    const w = o.s * 0.78, h = o.s;
    ctx.fillStyle = '#8a5a2e'; ctx.beginPath();
    ctx.ellipse(o.x, o.y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a06a38'; ctx.beginPath();
    ctx.ellipse(o.x, o.y - h * 0.42, w * 0.42, h * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3319'; ctx.lineWidth = 3.4;
    for (const dy of [-0.26, 0.05, 0.34]) {
      ctx.beginPath(); ctx.ellipse(o.x, o.y + h * dy, w * 0.49, h * 0.09, 0, 0, Math.PI); ctx.stroke();
    }
  },
  cat(ctx, o, theme) {
    const col = o.c === 4 ? '#f5f0e1' : themeAccent(theme, o.c);
    ctx.strokeStyle = col; ctx.lineWidth = o.s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.34, o.y + o.s * 0.3);
    ctx.quadraticCurveTo(o.x - o.s * 0.62, o.y, o.x - o.s * 0.5, o.y - o.s * 0.42); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x, o.y + o.s * 0.16, o.s * 0.4, o.s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x + o.s * 0.34, o.y - o.s * 0.18, o.s * 0.27, col);
    tri(ctx, o.x + o.s * 0.14, o.y - o.s * 0.36, o.x + o.s * 0.3, o.y - o.s * 0.62, o.x + o.s * 0.36, o.y - o.s * 0.34, col);
    tri(ctx, o.x + o.s * 0.4, o.y - o.s * 0.38, o.x + o.s * 0.56, o.y - o.s * 0.6, o.x + o.s * 0.58, o.y - o.s * 0.3, col);
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.2, 3, theme.ink);
    // tabby stripes + a bell collar: the museum cat, not a silhouette
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dx of [-0.18, -0.02, 0.14]) {
      ctx.beginPath();
      ctx.arc(o.x + o.s * dx, o.y + o.s * 0.02, o.s * 0.16, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();
    }
    line(ctx, o.x + o.s * 0.16, o.y + o.s * 0.02, o.x + o.s * 0.34, o.y + o.s * 0.1, '#c0392b', 4.4);
    circle(ctx, o.x + o.s * 0.27, o.y + o.s * 0.12, 3.6, '#ffd94d');
    line(ctx, o.x - o.s * 0.2, o.y + o.s * 0.4, o.x - o.s * 0.2, o.y + o.s * 0.52, col, o.s * 0.11);
    line(ctx, o.x + o.s * 0.24, o.y + o.s * 0.4, o.x + o.s * 0.24, o.y + o.s * 0.52, col, o.s * 0.11);
  },
  dog(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    ctx.strokeStyle = col; ctx.lineWidth = o.s * 0.11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.42, o.y - o.s * 0.05);
    ctx.quadraticCurveTo(o.x - o.s * 0.66, o.y - o.s * 0.3, o.x - o.s * 0.58, o.y - o.s * 0.48); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.s * 0.46, o.s * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x + o.s * 0.48, o.y - o.s * 0.24, o.s * 0.25, col);
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x + o.s * 0.66, o.y - o.s * 0.14, o.s * 0.16, o.s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(o.x + o.s * 0.4, o.y - o.s * 0.42, o.s * 0.1, o.s * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x + o.s * 0.54, o.y - o.s * 0.28, 3, theme.ink);
    circle(ctx, o.x + o.s * 0.8, o.y - o.s * 0.16, 3.6, theme.ink);
    for (const dx of [-0.32, -0.14, 0.2, 0.36])
      line(ctx, o.x + o.s * dx, o.y + o.s * 0.2, o.x + o.s * dx, o.y + o.s * 0.5, col, o.s * 0.1);
    rect(ctx, o.x + o.s * 0.3, o.y - o.s * 0.34, o.s * 0.12, o.s * 0.3, '#c0392b');
  },
  camel(ctx, o) {
    const col = '#c98d4e';
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x, o.y - o.s * 0.08, o.s * 0.48, o.s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x - o.s * 0.14, o.y - o.s * 0.3, o.s * 0.2, col);
    circle(ctx, o.x + o.s * 0.18, o.y - o.s * 0.3, o.s * 0.2, col);
    rect(ctx, o.x - o.s * 0.12, o.y - o.s * 0.46, o.s * 0.3, o.s * 0.2, '#b03a2e');
    ctx.strokeStyle = col; ctx.lineWidth = o.s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.4, o.y - o.s * 0.18);
    ctx.quadraticCurveTo(o.x + o.s * 0.62, o.y - o.s * 0.44, o.x + o.s * 0.6, o.y - o.s * 0.62); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x + o.s * 0.7, o.y - o.s * 0.62, o.s * 0.17, o.s * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    for (const dx of [-0.36, -0.2, 0.24, 0.4])
      line(ctx, o.x + o.s * dx, o.y + o.s * 0.12, o.x + o.s * dx, o.y + o.s * 0.52, col, o.s * 0.09);
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.46, o.y - o.s * 0.14);
    ctx.quadraticCurveTo(o.x - o.s * 0.58, o.y + o.s * 0.14, o.x - o.s * 0.52, o.y + o.s * 0.34); ctx.stroke();
  },
  flower(ctx, o, theme) {
    line(ctx, o.x, o.y + o.s * 0.5, o.x, o.y, '#2e7d4f', 3);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - Math.PI / 2;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.3, o.y - o.s * 0.12 + Math.sin(a) * o.s * 0.3, o.s * 0.24, themeAccent(theme, o.c));
    }
    circle(ctx, o.x, o.y - o.s * 0.12, o.s * 0.2, '#ffd94d');
  },
  // ---- set dressing: never forged, pure painting density ----
  crate(ctx, o) {
    rect(ctx, o.x - o.s * 0.5, o.y - o.s * 0.5, o.s, o.s, '#8a6420');
    rect(ctx, o.x - o.s * 0.5, o.y - o.s * 0.5, o.s, o.s * 0.18, '#a87c2e');
    ctx.strokeStyle = '#5e430f'; ctx.lineWidth = 3;
    ctx.strokeRect(o.x - o.s * 0.5, o.y - o.s * 0.5, o.s, o.s);
    line(ctx, o.x - o.s * 0.5, o.y - o.s * 0.5, o.x + o.s * 0.5, o.y + o.s * 0.5, '#5e430f', 3);
    line(ctx, o.x + o.s * 0.5, o.y - o.s * 0.5, o.x - o.s * 0.5, o.y + o.s * 0.5, '#5e430f', 3);
  },
  jar(ctx, o, theme) {
    const col = themeAccent(theme, o.c);
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.s * 0.42, o.s * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    rect(ctx, o.x - o.s * 0.24, o.y - o.s * 0.66, o.s * 0.48, o.s * 0.22, col);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath();
    ctx.ellipse(o.x - o.s * 0.16, o.y - o.s * 0.12, o.s * 0.11, o.s * 0.3, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.1, o.s * 0.4, o.s * 0.14, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  },
  bush(ctx, o, theme) {
    circle(ctx, o.x - o.s * 0.3, o.y, o.s * 0.32, '#2e7d4f');
    circle(ctx, o.x + o.s * 0.3, o.y, o.s * 0.3, '#2e7d4f');
    circle(ctx, o.x, o.y - o.s * 0.22, o.s * 0.38, '#35904a');
    circle(ctx, o.x - o.s * 0.12, o.y - o.s * 0.34, o.s * 0.24, '#43a85c');
    for (let i = 0; i < 5; i++) {
      const a = i * 1.37 + o.id * 0.7;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.34, o.y - o.s * 0.16 + Math.sin(a) * o.s * 0.22, 3.6, themeAccent(theme, o.c + i));
    }
  },
  rock(ctx, o) {
    ctx.fillStyle = '#8d94a6'; ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.55, o.y + o.s * 0.3);
    ctx.lineTo(o.x - o.s * 0.3, o.y - o.s * 0.28);
    ctx.lineTo(o.x + o.s * 0.12, o.y - o.s * 0.42);
    ctx.lineTo(o.x + o.s * 0.55, o.y + o.s * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.3, o.y - o.s * 0.28);
    ctx.lineTo(o.x + o.s * 0.12, o.y - o.s * 0.42);
    ctx.lineTo(o.x + o.s * 0.1, o.y + o.s * 0.3);
    ctx.lineTo(o.x - o.s * 0.2, o.y + o.s * 0.3);
    ctx.closePath(); ctx.fill();
  },
};

const GROUNDED = new Set(['stall', 'house', 'clock', 'lighthouse', 'tent', 'tree',
  'palm', 'fountain', 'bench', 'lamp', 'umbrella', 'barrel', 'cat', 'dog',
  'camel', 'crate', 'jar', 'bush', 'rock', 'sign']);

export function paintObject(ctx, obj, theme) {
  const painter = PAINTERS[obj.kind];
  if (!painter) return;
  // soft contact shadow grounds every foreground object
  if (GROUNDED.has(obj.kind) && obj.layer >= 3) {
    ctx.fillStyle = 'rgba(10,6,20,0.3)';
    ctx.beginPath();
    ctx.ellipse(obj.x, obj.y + obj.s * 0.52, obj.s * 0.52, Math.max(4, obj.s * 0.09), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  if (obj.flip) { ctx.translate(obj.x * 2, 0); ctx.scale(-1, 1); }
  painter(ctx, obj, theme);
  ctx.restore();
}

// Render one whole panel offscreen; mutations map id -> forged object
// (or null for a vanished detail, or an extra object list to add).
export function renderPanel(scene, mutations = new Map(), extras = []) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W; canvas.height = PANEL_H;
  const ctx = canvas.getContext('2d');
  paintBackground(ctx, scene);
  const all = [...scene.objects, ...extras].sort((a, b) => a.layer - b.layer || a.y - b.y);
  for (const obj of all) {
    if (mutations.has(obj.id)) {
      const forged = mutations.get(obj.id);
      if (forged) paintObject(ctx, forged, scene.theme);
    } else {
      paintObject(ctx, obj, scene.theme);
    }
  }
  return canvas;
}
