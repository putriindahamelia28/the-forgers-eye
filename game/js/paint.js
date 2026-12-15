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

export function paintBackground(ctx, scene) {
  const { theme } = scene;
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, theme.sky[0]); sky.addColorStop(0.72, theme.sky[1]);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, sky);
  // far silhouette: rolling hills / rooftops / dunes per family
  ctx.fillStyle = theme.far; ctx.beginPath(); ctx.moveTo(0, 318);
  const peaks = [268, 238, 282, 226, 272, 244, 286];
  peaks.forEach((y, i) => ctx.lineTo(i * 94, y));
  ctx.lineTo(PANEL_W, 318); ctx.closePath(); ctx.fill();
  rect(ctx, 0, 312, PANEL_W, PANEL_H - 312, theme.ground);
  rect(ctx, 0, 312, PANEL_W, 7, 'rgba(255,255,255,0.18)');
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
    const fill = o.c === 1 ? 'rgba(240,240,250,0.85)' : 'rgba(255,255,255,0.92)';
    circle(ctx, o.x - o.s * 0.3, o.y + 4, o.s * 0.26, fill);
    circle(ctx, o.x, o.y - o.s * 0.08, o.s * 0.34, fill);
    circle(ctx, o.x + o.s * 0.32, o.y + 4, o.s * 0.25, fill);
    rect(ctx, o.x - o.s * 0.5, o.y, o.s, o.s * 0.24, fill);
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
    rect(ctx, o.x - w * 0.46, o.y - o.s * 0.1, w * 0.92, o.s * 0.1, '#8a6420');
    for (let i = 0; i < 5; i++) circle(ctx, o.x - w * 0.32 + i * w * 0.16, o.y - o.s * 0.16, o.s * 0.055, themeAccent(theme, i + 1));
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
    tri(ctx, o.x - w * 0.54, top + 4, o.x + w * 0.54, top + 4, o.x, top - o.s * 0.42, col);
    rect(ctx, o.x - w * 0.1, base - o.s * 0.34, w * 0.2, o.s * 0.34, '#6b4a2a');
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
    } else { // round canopy with fruit dots
      circle(ctx, o.x, o.y - o.s * 0.18, o.s * 0.4, '#3f9a52');
      circle(ctx, o.x - o.s * 0.3, o.y, o.s * 0.28, '#35904a');
      circle(ctx, o.x + o.s * 0.3, o.y, o.s * 0.28, '#35904a');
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
};

export function paintObject(ctx, obj, theme) {
  const painter = PAINTERS[obj.kind];
  if (!painter) return;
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
