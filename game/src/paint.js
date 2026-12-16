// DUSKFALL painter: every element kind drawn with canvas paths, animated
// from a shared clock so both panels live identically — water shimmers,
// the wheel turns, fire flickers, gulls flap — in day and dusk palettes.
// v3: each panel is a dense layered city (see city.js, 649+ objects a
// panel) and the authored changes hide inside that crowd.

import { cityFor, paintCityBack, paintCityFront } from './city.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function tri(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }

const PAINTERS = {
  cloud(ctx, e, t, u) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const drift = Math.sin(t * 0.3 + e.phase) * 6 * u;
    for (const [dx, dy, r] of [[-26, 4, 17], [0, -6, 24], [27, 4, 18], [2, 8, 20]]) {
      circ(ctx, drift + dx * u, dy * u, r * u); ctx.fill();
    }
  },
  gull(ctx, e, t, u) { PAINTERS.bird(ctx, e, t, u, '#ffffff'); },
  bird(ctx, e, t, u, color) {
    const flap = Math.sin(t * 6 + e.phase) * 8 * u;
    ctx.strokeStyle = color || e.c; ctx.lineWidth = 3.4 * u; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20 * u, flap); ctx.quadraticCurveTo(-7 * u, -7 * u, 0, 0);
    ctx.quadraticCurveTo(7 * u, -7 * u, 20 * u, flap); ctx.stroke();
    ctx.fillStyle = color || e.c; circ(ctx, 0, 1 * u, 4 * u); ctx.fill();
  },
  star(ctx, e, t, u) {
    const tw = 0.7 + 0.3 * Math.sin(t * 3 + e.phase);
    ctx.fillStyle = `rgba(255,240,180,${tw})`;
    tri(ctx, 0, -16 * u, 4 * u, -4 * u, 16 * u, -4 * u); ctx.fill();
    tri(ctx, 16 * u, -4 * u, 6 * u, 3 * u, 10 * u, 14 * u); ctx.fill();
    tri(ctx, 10 * u, 14 * u, 0, 7 * u, -10 * u, 14 * u); ctx.fill();
    tri(ctx, -10 * u, 14 * u, -6 * u, 3 * u, -16 * u, -4 * u); ctx.fill();
    tri(ctx, -16 * u, -4 * u, -4 * u, -4 * u, 0, -16 * u); ctx.fill();
  },
  pine(ctx, e, t, u) {
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-4 * u, 18 * u, 8 * u, 20 * u);
    ctx.fillStyle = e.c === '#7fb069' ? '#2f6b3a' : '#35684a';
    for (let i = 0; i < 3; i++) {
      const w = (34 - i * 8) * u, y = (22 - i * 22) * u;
      tri(ctx, -w / 2, y, w / 2, y, 0, y - 30 * u); ctx.fill();
    }
  },
  tree(ctx, e, t, u) {
    ctx.fillStyle = '#7a5230'; ctx.fillRect(-5 * u, 6 * u, 10 * u, 34 * u);
    ctx.fillStyle = '#4e8f4a';
    for (const [dx, dy, r] of [[0, -26, 30], [-24, -8, 21], [24, -8, 21]]) {
      circ(ctx, dx * u, dy * u, r * u); ctx.fill();
    }
    ctx.fillStyle = e.c;
    for (let i = 0; i < 6; i++) {
      const a = e.phase + i * 1.05;
      circ(ctx, Math.cos(a) * 22 * u, (-18 + Math.sin(a) * 16) * u, 4.5 * u); ctx.fill();
    }
  },
  palm(ctx, e, t, u) {
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 7 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 40 * u);
    ctx.quadraticCurveTo(6 * u, 0, 16 * u, -34 * u); ctx.stroke();
    ctx.strokeStyle = '#3e8f57'; ctx.lineWidth = 5 * u;
    for (let i = 0; i < 6; i++) {
      const a = -0.4 - i * 0.5 + Math.sin(t * 1.4 + e.phase) * 0.04;
      ctx.beginPath(); ctx.moveTo(16 * u, -34 * u);
      ctx.quadraticCurveTo((16 + Math.cos(a) * 26) * u, (-34 + Math.sin(a) * 18 - 8) * u,
        (16 + Math.cos(a) * 44) * u, (-34 + Math.sin(a) * 26 + 12) * u); ctx.stroke();
    }
    ctx.fillStyle = '#6b4a2f'; circ(ctx, 12 * u, -30 * u, 5 * u); ctx.fill();
    circ(ctx, 21 * u, -29 * u, 5 * u); ctx.fill();
  },
  house(ctx, e, t, u, dusk) {
    ctx.fillStyle = '#f7ead2'; ctx.fillRect(-30 * u, -18 * u, 60 * u, 52 * u);
    ctx.fillStyle = e.c; tri(ctx, -38 * u, -18 * u, 38 * u, -18 * u, 0, -48 * u); ctx.fill();
    ctx.fillStyle = '#7a5230'; rr(ctx, -8 * u, 4 * u, 16 * u, 30 * u, 3 * u); ctx.fill();
    ctx.fillStyle = dusk ? '#ffd97a' : '#bfe3f2';
    ctx.fillRect(-24 * u, -8 * u, 13 * u, 13 * u); ctx.fillRect(11 * u, -8 * u, 13 * u, 13 * u);
    ctx.fillStyle = '#9a6a44'; ctx.fillRect(16 * u, -44 * u, 9 * u, 18 * u);
  },
  barn(ctx, e, t, u, dusk) {
    ctx.fillStyle = e.c; ctx.fillRect(-36 * u, -14 * u, 72 * u, 50 * u);
    ctx.fillStyle = '#8a3b2e';
    ctx.beginPath(); ctx.moveTo(-42 * u, -14 * u); ctx.lineTo(-20 * u, -40 * u);
    ctx.lineTo(20 * u, -40 * u); ctx.lineTo(42 * u, -14 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 4 * u;
    ctx.strokeRect(-15 * u, 2 * u, 30 * u, 34 * u);
    ctx.beginPath(); ctx.moveTo(-15 * u, 2 * u); ctx.lineTo(15 * u, 36 * u);
    ctx.moveTo(15 * u, 2 * u); ctx.lineTo(-15 * u, 36 * u); ctx.stroke();
    ctx.fillStyle = dusk ? '#ffd97a' : '#fff3e0'; ctx.fillRect(-7 * u, -32 * u, 14 * u, 12 * u);
  },
  lighthouse(ctx, e, t, u, dusk) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#f4f1ea' : e.c;
      const w = (30 - i * 3) * u;
      ctx.fillRect(-w / 2, (30 - i * 26) * u, w, 26 * u);
    }
    ctx.fillStyle = '#33365e'; ctx.fillRect(-13 * u, -82 * u, 26 * u, 10 * u);
    ctx.fillStyle = dusk ? '#ffe89a' : '#fff6c9'; circ(ctx, 0, -66 * u, 8 * u); ctx.fill();
    if (dusk) {
      const a = Math.sin(t * 0.7 + e.phase) * 0.5;
      ctx.fillStyle = 'rgba(255,232,154,0.30)';
      tri(ctx, 0, -66 * u, Math.cos(a) * 150 * u, (-66 + Math.sin(a) * 60 - 16) * u,
        Math.cos(a) * 150 * u, (-66 + Math.sin(a) * 60 + 16) * u); ctx.fill();
    }
    ctx.fillStyle = '#5d6b7a'; tri(ctx, -34 * u, 42 * u, 34 * u, 42 * u, 12 * u, 28 * u); ctx.fill();
  },
  boat(ctx, e, t, u) {
    const bob = Math.sin(t * 1.8 + e.phase) * 3 * u;
    ctx.translate(0, bob);
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.moveTo(-36 * u, 8 * u); ctx.lineTo(36 * u, 8 * u);
    ctx.lineTo(24 * u, 26 * u); ctx.lineTo(-24 * u, 26 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(0, 8 * u); ctx.lineTo(0, -42 * u); ctx.stroke();
    ctx.fillStyle = '#fff8ec'; tri(ctx, 3 * u, -42 * u, 3 * u, 4 * u, 30 * u, 4 * u); ctx.fill();
    ctx.fillStyle = '#f2e3c9'; tri(ctx, -3 * u, -36 * u, -3 * u, 4 * u, -24 * u, 4 * u); ctx.fill();
    ctx.fillStyle = '#d64550'; tri(ctx, 0, -42 * u, 14 * u, -38 * u, 0, -33 * u); ctx.fill();
  },
  tent(ctx, e, t, u, dusk) {
    ctx.fillStyle = e.c; tri(ctx, -38 * u, 30 * u, 38 * u, 30 * u, 0, -34 * u); ctx.fill();
    ctx.fillStyle = dusk ? '#ffca7a' : '#4a3a2e';
    tri(ctx, -13 * u, 30 * u, 13 * u, 30 * u, 0, -6 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(0, -34 * u); ctx.lineTo(0, 30 * u); ctx.stroke();
  },
  fire(ctx, e, t, u) {
    ctx.fillStyle = '#6b4a2f';
    ctx.save(); ctx.rotate(0.5); ctx.fillRect(-20 * u, 22 * u, 40 * u, 7 * u); ctx.restore();
    ctx.save(); ctx.rotate(-0.5); ctx.fillRect(-20 * u, 22 * u, 40 * u, 7 * u); ctx.restore();
    for (let i = 0; i < 3; i++) {
      const f = 1 + Math.sin(t * 9 + e.phase + i * 2.1) * 0.18;
      ctx.fillStyle = ['#e4572e', '#f28c28', '#ffd23f'][i];
      const h = (44 - i * 11) * f * u, w = (22 - i * 5) * u;
      ctx.beginPath(); ctx.moveTo(-w / 2, 26 * u);
      ctx.quadraticCurveTo(-w / 2, 26 * u - h * 0.6, 0, 26 * u - h);
      ctx.quadraticCurveTo(w / 2, 26 * u - h * 0.6, w / 2, 26 * u);
      ctx.closePath(); ctx.fill();
    }
  },
  lamp(ctx, e, t, u, dusk) {
    ctx.strokeStyle = '#3c4157'; ctx.lineWidth = 5 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 38 * u); ctx.lineTo(0, -30 * u); ctx.stroke();
    if (dusk) {
      const glow = ctx.createRadialGradient(0, -38 * u, 2, 0, -38 * u, 44 * u);
      glow.addColorStop(0, 'rgba(255,217,122,0.85)');
      glow.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = glow; circ(ctx, 0, -38 * u, 44 * u); ctx.fill();
    }
    ctx.fillStyle = dusk ? '#ffd97a' : '#e8eef5'; circ(ctx, 0, -38 * u, 10 * u); ctx.fill();
    ctx.fillStyle = e.c; tri(ctx, -14 * u, -44 * u, 14 * u, -44 * u, 0, -58 * u); ctx.fill();
  },
  cat(ctx, e, t, u) {
    const tail = Math.sin(t * 2.4 + e.phase) * 0.35;
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 16 * u, 20 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, -16 * u, -2 * u, 13 * u); ctx.fill();
    tri(ctx, -27 * u, -10 * u, -24 * u, -24 * u, -16 * u, -13 * u); ctx.fill();
    tri(ctx, -13 * u, -13 * u, -6 * u, -25 * u, -4 * u, -10 * u); ctx.fill();
    ctx.strokeStyle = e.c; ctx.lineWidth = 6 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(17 * u, 20 * u);
    ctx.quadraticCurveTo(32 * u, 14 * u, (30 + Math.sin(tail) * 6) * u, -6 * u); ctx.stroke();
    ctx.fillStyle = '#22223b';
    circ(ctx, -20 * u, -4 * u, 2.2 * u); ctx.fill(); circ(ctx, -11 * u, -4 * u, 2.2 * u); ctx.fill();
  },
  stall(ctx, e, t, u) {
    ctx.fillStyle = '#a9744f'; ctx.fillRect(-32 * u, 2 * u, 64 * u, 30 * u);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#fff6e8' : e.c;
      ctx.beginPath();
      ctx.moveTo((-38 + i * 13) * u, -8 * u); ctx.lineTo((-25 + i * 13) * u, -8 * u);
      ctx.lineTo((-29 + i * 13) * u, -30 * u); ctx.lineTo((-34 + i * 13) * u, -30 * u);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e4572e';
    for (let i = 0; i < 5; i++) { circ(ctx, (-24 + i * 12) * u, -2 * u, 5.5 * u); ctx.fill(); }
    ctx.fillStyle = '#7fb069';
    for (let i = 0; i < 5; i++) { circ(ctx, (-18 + i * 12) * u, 8 * u, 5 * u); ctx.fill(); }
  },
  sign(ctx, e, t, u) {
    ctx.fillStyle = '#7a5230'; ctx.fillRect(-3 * u, -6 * u, 6 * u, 42 * u);
    ctx.fillStyle = e.c; rr(ctx, -24 * u, -38 * u, 48 * u, 34 * u, 6 * u); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.font = `bold ${26 * u}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(e.n), 0, -20 * u);
  },
  clock(ctx, e, t, u) {
    ctx.fillStyle = '#3c4157'; ctx.fillRect(-3 * u, 8 * u, 6 * u, 32 * u);
    ctx.fillStyle = '#fff8ec'; circ(ctx, 0, -14 * u, 24 * u); ctx.fill();
    ctx.strokeStyle = e.c; ctx.lineWidth = 5 * u; circ(ctx, 0, -14 * u, 24 * u); ctx.stroke();
    const m = t * 0.5 + e.phase, h = e.phase;
    ctx.strokeStyle = '#22223b'; ctx.lineWidth = 3.5 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -14 * u);
    ctx.lineTo(Math.sin(h) * 12 * u, (-14 - Math.cos(h) * 12) * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -14 * u);
    ctx.lineTo(Math.sin(m) * 18 * u, (-14 - Math.cos(m) * 18) * u); ctx.stroke();
  },
  train(ctx, e, t, u) {
    ctx.fillStyle = e.c; rr(ctx, -52 * u, -26 * u, 104 * u, 44 * u, 8 * u); ctx.fill();
    ctx.fillStyle = '#fff3d9';
    for (let i = 0; i < 4; i++) ctx.fillRect((-44 + i * 25) * u, -18 * u, 17 * u, 17 * u);
    ctx.fillStyle = '#33365e'; ctx.fillRect(-52 * u, 12 * u, 104 * u, 8 * u);
    for (const dx of [-36, -12, 14, 38]) { circ(ctx, dx * u, 26 * u, 8 * u); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const puff = (t * 0.7 + e.phase) % 1;
    circ(ctx, (-40 - puff * 16) * u, (-38 - puff * 20) * u, (6 + puff * 9) * u); ctx.fill();
  },
  umbrella(ctx, e, t, u) {
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(0, 36 * u); ctx.lineTo(0, -8 * u); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#fff6e8' : e.c;
      ctx.beginPath(); ctx.moveTo(0, -34 * u);
      ctx.arc(0, -6 * u, 42 * u, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
      ctx.closePath(); ctx.fill();
    }
  },
  crab(ctx, e, t, u) {
    const scuttle = Math.sin(t * 3 + e.phase) * 4 * u;
    ctx.translate(scuttle, 0);
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 8 * u, 20 * u, 13 * u, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, -24 * u, -6 * u, 9 * u); ctx.fill(); circ(ctx, 24 * u, -6 * u, 9 * u); ctx.fill();
    ctx.strokeStyle = e.c; ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(s * 16 * u, (12 + i * 5) * u);
      ctx.lineTo(s * 32 * u, (20 + i * 7) * u); ctx.stroke();
    }
    ctx.fillStyle = '#22223b';
    circ(ctx, -7 * u, -8 * u, 3 * u); ctx.fill(); circ(ctx, 7 * u, -8 * u, 3 * u); ctx.fill();
  },
  bucket(ctx, e, t, u) {
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.moveTo(-17 * u, -12 * u); ctx.lineTo(17 * u, -12 * u);
    ctx.lineTo(12 * u, 24 * u); ctx.lineTo(-12 * u, 24 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 3.5 * u;
    ctx.beginPath(); ctx.arc(0, -12 * u, 16 * u, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#fff6e8'; circ(ctx, 0, 4 * u, 6 * u); ctx.fill();
  },
  starfish(ctx, e, t, u) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 10 : 24) * u;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; circ(ctx, 0, 0, 4 * u); ctx.fill();
  },
  snowman(ctx, e, t, u) {
    ctx.fillStyle = '#ffffff';
    circ(ctx, 0, 18 * u, 22 * u); ctx.fill(); circ(ctx, 0, -14 * u, 15 * u); ctx.fill();
    ctx.fillStyle = e.c; ctx.fillRect(-13 * u, -4 * u, 26 * u, 7 * u);
    ctx.fillRect(6 * u, 0, 8 * u, 16 * u);
    ctx.fillStyle = '#e4572e'; tri(ctx, 0, -15 * u, 18 * u, -12 * u, 0, -10 * u); ctx.fill();
    ctx.fillStyle = '#22223b';
    circ(ctx, -5 * u, -19 * u, 2.4 * u); ctx.fill(); circ(ctx, 5 * u, -19 * u, 2.4 * u); ctx.fill();
    circ(ctx, 0, 12 * u, 2.6 * u); ctx.fill(); circ(ctx, 0, 22 * u, 2.6 * u); ctx.fill();
  },
  camel(ctx, e, t, u) {
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath(); ctx.ellipse(0, 0, 34 * u, 18 * u, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, -12 * u, -18 * u, 13 * u); ctx.fill(); circ(ctx, 12 * u, -18 * u, 13 * u); ctx.fill();
    ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 11 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(28 * u, -8 * u);
    ctx.quadraticCurveTo(44 * u, -26 * u, 46 * u, -40 * u); ctx.stroke();
    ctx.fillStyle = '#d9a05b'; ctx.beginPath();
    ctx.ellipse(52 * u, -42 * u, 12 * u, 8 * u, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c; ctx.fillRect(-16 * u, -26 * u, 32 * u, 12 * u);
    ctx.strokeStyle = '#c78d47'; ctx.lineWidth = 7 * u;
    for (const dx of [-24, -12, 16, 28]) {
      ctx.beginPath(); ctx.moveTo(dx * u, 14 * u); ctx.lineTo(dx * u, 40 * u); ctx.stroke();
    }
    ctx.fillStyle = '#22223b'; circ(ctx, 48 * u, -45 * u, 2.4 * u); ctx.fill();
  },
  bench(ctx, e, t, u) {
    ctx.fillStyle = e.c;
    ctx.fillRect(-36 * u, -12 * u, 72 * u, 8 * u);
    ctx.fillRect(-36 * u, 2 * u, 72 * u, 8 * u);
    ctx.fillRect(-36 * u, 16 * u, 72 * u, 8 * u);
    ctx.fillStyle = '#3c4157';
    ctx.fillRect(-32 * u, 24 * u, 7 * u, 16 * u); ctx.fillRect(25 * u, 24 * u, 7 * u, 16 * u);
  },
  duck(ctx, e, t, u) {
    const bob = Math.sin(t * 2.2 + e.phase) * 2.5 * u;
    ctx.translate(0, bob);
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.ellipse(0, 8 * u, 24 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 18 * u, -8 * u, 11 * u); ctx.fill();
    ctx.fillStyle = '#f28c28'; tri(ctx, 27 * u, -10 * u, 42 * u, -5 * u, 27 * u, -1 * u); ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(-4 * u, 6 * u, 14 * u, 8 * u, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22223b'; circ(ctx, 20 * u, -11 * u, 2.4 * u); ctx.fill();
  },
  hen(ctx, e, t, u) {
    const peck = Math.max(0, Math.sin(t * 2.6 + e.phase)) * 5 * u;
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.ellipse(0, 8 * u, 22 * u, 17 * u, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 17 * u, -8 * u + peck, 10 * u); ctx.fill();
    ctx.fillStyle = '#d64550';
    circ(ctx, 14 * u, -18 * u + peck, 5 * u); ctx.fill();
    circ(ctx, 20 * u, -19 * u + peck, 5 * u); ctx.fill();
    ctx.fillStyle = '#f28c28';
    tri(ctx, 26 * u, -9 * u + peck, 38 * u, -5 * u + peck, 26 * u, -2 * u + peck); ctx.fill();
    ctx.fillStyle = e.c;
    tri(ctx, -18 * u, 0, -34 * u, -18 * u, -8 * u, -8 * u); ctx.fill();
    ctx.strokeStyle = '#f28c28'; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(-4 * u, 24 * u); ctx.lineTo(-4 * u, 36 * u);
    ctx.moveTo(8 * u, 24 * u); ctx.lineTo(8 * u, 36 * u); ctx.stroke();
  },
  fish(ctx, e, t, u) {
    const leap = Math.sin(t * 2 + e.phase) * 8 * u;
    ctx.translate(0, leap); ctx.rotate(-0.4);
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 26 * u, 13 * u, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, -22 * u, 0, -40 * u, -14 * u, -40 * u, 14 * u); ctx.fill();
    ctx.fillStyle = '#ffffff'; circ(ctx, 14 * u, -4 * u, 4.5 * u); ctx.fill();
    ctx.fillStyle = '#22223b'; circ(ctx, 15 * u, -4 * u, 2.2 * u); ctx.fill();
  },
  mountain(ctx, e, t, u) {
    ctx.fillStyle = '#7d8db3';
    tri(ctx, -70 * u, 60 * u, 70 * u, 60 * u, 0, -70 * u); ctx.fill();
    ctx.fillStyle = '#5d6f96';
    tri(ctx, 0, -70 * u, 70 * u, 60 * u, 14 * u, 60 * u); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-18 * u, -38 * u); ctx.lineTo(0, -70 * u);
    ctx.lineTo(18 * u, -38 * u); ctx.lineTo(8 * u, -44 * u); ctx.lineTo(0, -36 * u);
    ctx.lineTo(-8 * u, -45 * u); ctx.closePath(); ctx.fill();
  },
  wheel(ctx, e, t, u, dusk) {
    ctx.strokeStyle = '#5d4a7a'; ctx.lineWidth = 6 * u;
    ctx.beginPath(); ctx.moveTo(0, -10 * u); ctx.lineTo(-34 * u, 62 * u);
    ctx.moveTo(0, -10 * u); ctx.lineTo(34 * u, 62 * u); ctx.stroke();
    const rot = t * 0.25 + e.phase;
    ctx.strokeStyle = e.c; ctx.lineWidth = 5 * u;
    circ(ctx, 0, -10 * u, 56 * u); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = rot + i * Math.PI / 4;
      const x = Math.cos(a) * 56 * u, y = -10 * u + Math.sin(a) * 56 * u;
      ctx.strokeStyle = 'rgba(93,74,122,0.7)'; ctx.lineWidth = 3 * u;
      ctx.beginPath(); ctx.moveTo(0, -10 * u); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = ['#e4572e', '#f2b134', '#2a9d8f', '#bc4b8c'][i % 4];
      rr(ctx, x - 9 * u, y - 2 * u, 18 * u, 15 * u, 4 * u); ctx.fill();
      if (dusk) { ctx.fillStyle = '#ffe89a'; circ(ctx, x, y + 5 * u, 3 * u); ctx.fill(); }
    }
    ctx.fillStyle = '#ffd23f'; circ(ctx, 0, -10 * u, 8 * u); ctx.fill();
  },
  balloon(ctx, e, t, u) {
    const sway = Math.sin(t * 1.6 + e.phase) * 5 * u;
    ctx.strokeStyle = 'rgba(60,65,87,0.8)'; ctx.lineWidth = 2 * u;
    ctx.beginPath(); ctx.moveTo(0, 40 * u);
    ctx.quadraticCurveTo(sway, 10 * u, sway, -12 * u); ctx.stroke();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(sway, -30 * u, 19 * u, 24 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(sway - 7 * u, -40 * u, 6 * u, 10 * u, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c; tri(ctx, sway - 4 * u, -7 * u, sway + 4 * u, -7 * u, sway, -1 * u); ctx.fill();
  },
  vine(ctx, e, t, u) {
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(-34 * u, -6 * u); ctx.lineTo(34 * u, -6 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30 * u, 34 * u); ctx.lineTo(-30 * u, -16 * u);
    ctx.moveTo(30 * u, 34 * u); ctx.lineTo(30 * u, -16 * u); ctx.stroke();
    ctx.fillStyle = '#4e8f4a';
    for (let i = 0; i < 7; i++) {
      circ(ctx, (-28 + i * 9.5) * u, (-12 + Math.sin(e.phase + i) * 5) * u, 9 * u); ctx.fill();
    }
    ctx.fillStyle = e.c;
    for (let i = 0; i < 4; i++) {
      const x = (-20 + i * 13) * u;
      circ(ctx, x, 4 * u, 4.5 * u); ctx.fill(); circ(ctx, x + 4 * u, 10 * u, 4.5 * u); ctx.fill();
      circ(ctx, x - 4 * u, 10 * u, 4.5 * u); ctx.fill();
    }
  },
  barrel(ctx, e, t, u) {
    ctx.fillStyle = '#a9744f';
    ctx.beginPath(); ctx.ellipse(0, 0, 20 * u, 27 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4 * u;
    for (const y of [-16, 0, 16]) {
      ctx.beginPath(); ctx.ellipse(0, y * u, 20 * u, 6 * u, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    }
    ctx.fillStyle = e.c; circ(ctx, 0, -24 * u, 5 * u); ctx.fill();
  },
  bike(ctx, e, t, u) {
    ctx.strokeStyle = '#33365e'; ctx.lineWidth = 4 * u;
    circ(ctx, -24 * u, 22 * u, 15 * u); ctx.stroke();
    circ(ctx, 26 * u, 22 * u, 15 * u); ctx.stroke();
    ctx.strokeStyle = e.c; ctx.lineWidth = 4.5 * u; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24 * u, 22 * u); ctx.lineTo(-4 * u, -8 * u); ctx.lineTo(20 * u, -6 * u);
    ctx.lineTo(26 * u, 22 * u); ctx.lineTo(2 * u, 22 * u); ctx.lineTo(-4 * u, -8 * u);
    ctx.moveTo(20 * u, -6 * u); ctx.lineTo(24 * u, -18 * u); ctx.stroke();
    ctx.strokeStyle = '#33365e';
    ctx.beginPath(); ctx.moveTo(-12 * u, -14 * u); ctx.lineTo(2 * u, -14 * u); ctx.stroke();
  },
  dome(ctx, e, t, u, dusk) {
    ctx.fillStyle = '#e8ecf5'; ctx.fillRect(-36 * u, 6 * u, 72 * u, 34 * u);
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.arc(0, 8 * u, 38 * u, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33365e';
    ctx.save(); ctx.translate(10 * u, -22 * u); ctx.rotate(-0.7);
    ctx.fillRect(-6 * u, -34 * u, 12 * u, 40 * u); ctx.restore();
    ctx.fillStyle = dusk ? '#ffd97a' : '#bfe3f2';
    ctx.fillRect(-24 * u, 16 * u, 12 * u, 14 * u); ctx.fillRect(12 * u, 16 * u, 12 * u, 14 * u);
    ctx.fillStyle = '#7a5230'; rr(ctx, -7 * u, 14 * u, 14 * u, 26 * u, 3 * u); ctx.fill();
  },
  rock(ctx, e, t, u) {
    ctx.fillStyle = '#8a93a5';
    ctx.beginPath(); ctx.moveTo(-30 * u, 24 * u); ctx.lineTo(-18 * u, -6 * u);
    ctx.lineTo(4 * u, -18 * u); ctx.lineTo(26 * u, -2 * u); ctx.lineTo(32 * u, 24 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aab3c2';
    ctx.beginPath(); ctx.moveTo(-18 * u, -6 * u); ctx.lineTo(4 * u, -18 * u);
    ctx.lineTo(10 * u, 6 * u); ctx.lineTo(-8 * u, 10 * u); ctx.closePath(); ctx.fill();
  },
  crate(ctx, e, t, u) {
    ctx.fillStyle = '#c99b6d'; ctx.fillRect(-20 * u, -16 * u, 40 * u, 38 * u);
    ctx.strokeStyle = '#9a6a44'; ctx.lineWidth = 4 * u;
    ctx.strokeRect(-20 * u, -16 * u, 40 * u, 38 * u);
    ctx.beginPath(); ctx.moveTo(-20 * u, -16 * u); ctx.lineTo(20 * u, 22 * u);
    ctx.moveTo(20 * u, -16 * u); ctx.lineTo(-20 * u, 22 * u); ctx.stroke();
    ctx.fillStyle = e.c; circ(ctx, 0, 3 * u, 6 * u); ctx.fill();
  },
  buoy(ctx, e, t, u) {
    const bob = Math.sin(t * 2 + e.phase) * 3.5 * u;
    ctx.translate(0, bob);
    ctx.fillStyle = e.c; tri(ctx, -16 * u, 22 * u, 16 * u, 22 * u, 0, -26 * u); ctx.fill();
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(-10 * u, 2 * u, 20 * u, 9 * u);
    ctx.fillStyle = '#ffd23f'; circ(ctx, 0, -30 * u, 6 * u); ctx.fill();
  },
  flower(ctx, e, t, u) {
    const sway = Math.sin(t * 1.8 + e.phase) * 3 * u;
    ctx.strokeStyle = '#4e8f4a'; ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 30 * u);
    ctx.quadraticCurveTo(sway, 8 * u, sway, -12 * u); ctx.stroke();
    ctx.fillStyle = '#5da354';
    ctx.beginPath(); ctx.ellipse(-9 * u, 14 * u, 10 * u, 5 * u, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      circ(ctx, sway + Math.cos(a) * 11 * u, -20 * u + Math.sin(a) * 11 * u, 8 * u); ctx.fill();
    }
    ctx.fillStyle = '#ffd23f'; circ(ctx, sway, -20 * u, 7 * u); ctx.fill();
  },
  windmill(ctx, e, t, u, dusk) {
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath(); ctx.moveTo(-22 * u, 46 * u); ctx.lineTo(-13 * u, -34 * u);
    ctx.lineTo(13 * u, -34 * u); ctx.lineTo(22 * u, 46 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = e.c; tri(ctx, -17 * u, -34 * u, 17 * u, -34 * u, 0, -52 * u); ctx.fill();
    ctx.fillStyle = dusk ? '#ffd97a' : '#bfe3f2'; ctx.fillRect(-7 * u, -16 * u, 14 * u, 14 * u);
    ctx.fillStyle = '#7a5230'; rr(ctx, -8 * u, 18 * u, 16 * u, 28 * u, 3 * u); ctx.fill();
    const rot = t * 0.9 + e.phase;
    ctx.save(); ctx.translate(0, -40 * u); ctx.rotate(rot);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2);
      ctx.fillStyle = 'rgba(255,248,236,0.95)';
      ctx.fillRect(4 * u, -52 * u, 15 * u, 50 * u);
      ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3 * u;
      ctx.strokeRect(4 * u, -52 * u, 15 * u, 50 * u);
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#5d4a2f'; circ(ctx, 0, -40 * u, 6 * u); ctx.fill();
  },
  bridge(ctx, e, t, u) {
    ctx.fillStyle = '#9a8a7a';
    ctx.beginPath(); ctx.moveTo(-78 * u, 34 * u);
    ctx.quadraticCurveTo(0, -26 * u, 78 * u, 34 * u);
    ctx.lineTo(78 * u, 46 * u); ctx.quadraticCurveTo(0, -8 * u, -78 * u, 46 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = e.c; ctx.lineWidth = 5 * u;
    ctx.beginPath(); ctx.moveTo(-78 * u, 30 * u);
    ctx.quadraticCurveTo(0, -30 * u, 78 * u, 30 * u); ctx.stroke();
    for (let i = -3; i <= 3; i++) {
      const x = i * 20 * u, y = 30 * u - (1 - (i / 3.6) ** 2) * 52 * u;
      ctx.strokeStyle = '#6b5a4a'; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16 * u); ctx.stroke();
    }
  },
  owl(ctx, e, t, u, dusk) {
    ctx.fillStyle = '#7a5a3d';
    ctx.beginPath(); ctx.ellipse(0, 4 * u, 19 * u, 25 * u, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, -17 * u, -16 * u, -12 * u, -30 * u, -4 * u, -19 * u); ctx.fill();
    tri(ctx, 17 * u, -16 * u, 12 * u, -30 * u, 4 * u, -19 * u); ctx.fill();
    ctx.fillStyle = '#e8d5b5';
    ctx.beginPath(); ctx.ellipse(0, 12 * u, 12 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill();
    const open = dusk ? 1 : 0.25 + 0.2 * Math.sin(t * 0.8 + e.phase);
    ctx.fillStyle = '#fff8ec';
    circ(ctx, -8 * u, -10 * u, 7.5 * u); ctx.fill(); circ(ctx, 8 * u, -10 * u, 7.5 * u); ctx.fill();
    ctx.fillStyle = '#22223b';
    circ(ctx, -8 * u, -10 * u, 3.4 * u * open + 0.8); ctx.fill();
    circ(ctx, 8 * u, -10 * u, 3.4 * u * open + 0.8); ctx.fill();
    ctx.fillStyle = '#f28c28'; tri(ctx, -4 * u, -2 * u, 4 * u, -2 * u, 0, 4 * u); ctx.fill();
    ctx.strokeStyle = '#5d422a'; ctx.lineWidth = 5 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30 * u, 30 * u); ctx.lineTo(30 * u, 30 * u); ctx.stroke();
  },
  fox(ctx, e, t, u) {
    const tail = Math.sin(t * 2 + e.phase) * 0.2;
    ctx.fillStyle = '#e07a2e';
    ctx.beginPath(); ctx.ellipse(0, 12 * u, 26 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, -24 * u, -4 * u, 13 * u); ctx.fill();
    tri(ctx, -36 * u, -12 * u, -34 * u, -28 * u, -25 * u, -16 * u); ctx.fill();
    tri(ctx, -20 * u, -16 * u, -13 * u, -29 * u, -11 * u, -13 * u); ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath(); ctx.ellipse(-30 * u, 3 * u, 9 * u, 7 * u, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(24 * u, 14 * u); ctx.rotate(tail);
    ctx.fillStyle = '#e07a2e';
    ctx.beginPath(); ctx.ellipse(14 * u, -6 * u, 18 * u, 9 * u, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3e0'; circ(ctx, 27 * u, -15 * u, 7 * u); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#b85a1e'; ctx.lineWidth = 6 * u; ctx.lineCap = 'round';
    for (const dx of [-16, 14]) {
      ctx.beginPath(); ctx.moveTo(dx * u, 24 * u); ctx.lineTo(dx * u, 38 * u); ctx.stroke();
    }
    ctx.fillStyle = '#22223b'; circ(ctx, -27 * u, -6 * u, 2.4 * u); ctx.fill();
    circ(ctx, -38 * u, 2 * u, 2.6 * u); ctx.fill();
  },
  beehive(ctx, e, t, u) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#e8a83d' : '#f2b134';
      const w = (30 - Math.abs(i - 1.5) * 5) * u;
      rr(ctx, -w / 2, (-26 + i * 15) * u, w, 16 * u, 7 * u); ctx.fill();
    }
    ctx.fillStyle = '#6b4a2f'; circ(ctx, 0, 8 * u, 6 * u); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const a = t * 2.4 + e.phase + i * 2.1;
      const x = Math.cos(a) * 34 * u, y = (-8 + Math.sin(a * 1.7) * 16) * u;
      ctx.fillStyle = '#ffd23f'; circ(ctx, x, y, 4 * u); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.ellipse(x, y - 5 * u, 5 * u, 2.6 * u, 0, 0, Math.PI * 2); ctx.fill();
    }
  },
  fountain(ctx, e, t, u, dusk) {
    ctx.fillStyle = '#aab3c2';
    ctx.beginPath(); ctx.ellipse(0, 34 * u, 52 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dusk ? '#7a86c9' : '#8fd0e8';
    ctx.beginPath(); ctx.ellipse(0, 31 * u, 44 * u, 11 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a93a5'; ctx.fillRect(-6 * u, -16 * u, 12 * u, 46 * u);
    ctx.beginPath(); ctx.ellipse(0, -16 * u, 26 * u, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dusk ? 'rgba(190,200,255,0.9)' : 'rgba(160,220,245,0.95)';
    ctx.lineWidth = 3.4 * u; ctx.lineCap = 'round';
    for (const s of [-1, -0.45, 0.45, 1]) {
      const wob = Math.sin(t * 5 + e.phase + s * 3) * 2 * u;
      ctx.beginPath(); ctx.moveTo(0, -34 * u);
      ctx.quadraticCurveTo(s * 26 * u, -46 * u + wob, s * 40 * u, 26 * u); ctx.stroke();
    }
    ctx.fillStyle = e.c; circ(ctx, 0, -38 * u, 6 * u); ctx.fill();
  },
  kite(ctx, e, t, u) {
    const sway = Math.sin(t * 1.5 + e.phase) * 7 * u;
    ctx.strokeStyle = 'rgba(60,65,87,0.7)'; ctx.lineWidth = 2 * u;
    ctx.beginPath(); ctx.moveTo(0, 52 * u);
    ctx.quadraticCurveTo(sway * 0.4, 18 * u, sway, -8 * u); ctx.stroke();
    ctx.save(); ctx.translate(sway, -22 * u); ctx.rotate(Math.sin(t * 1.5 + e.phase) * 0.22);
    ctx.fillStyle = e.c; tri(ctx, 0, -26 * u, 19 * u, 0, 0, 30 * u); ctx.fill();
    ctx.fillStyle = '#fff6e8'; tri(ctx, 0, -26 * u, -19 * u, 0, 0, 30 * u); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#e4572e', '#f2b134', '#2a9d8f'][i];
      const x = sway * (1 - i * 0.25), y = (6 + i * 15) * u;
      tri(ctx, x - 7 * u, y, x + 7 * u, y, x, y + 9 * u); ctx.fill();
    }
  },
  scarecrow(ctx, e, t, u) {
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -6 * u); ctx.lineTo(0, 44 * u);
    ctx.moveTo(-36 * u, 2 * u); ctx.lineTo(36 * u, -4 * u); ctx.stroke();
    ctx.fillStyle = e.c; rr(ctx, -17 * u, -8 * u, 34 * u, 36 * u, 6 * u); ctx.fill();
    ctx.fillStyle = '#e8c96a'; circ(ctx, 0, -24 * u, 14 * u); ctx.fill();
    ctx.fillStyle = '#c49a3d';
    ctx.beginPath(); ctx.ellipse(0, -33 * u, 24 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-11 * u, -46 * u, 22 * u, 14 * u);
    ctx.fillStyle = '#22223b';
    circ(ctx, -5 * u, -25 * u, 2.2 * u); ctx.fill(); circ(ctx, 5 * u, -25 * u, 2.2 * u); ctx.fill();
    ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 3.4 * u;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(s * 34 * u, -2 * u);
      ctx.lineTo(s * (42 + i * 3) * u, (4 + i * 5) * u); ctx.stroke();
    }
  },
  mushroom(ctx, e, t, u) {
    ctx.fillStyle = '#f7ead2'; rr(ctx, -7 * u, 0, 14 * u, 26 * u, 5 * u); ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.arc(0, 2 * u, 26 * u, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    circ(ctx, -11 * u, -12 * u, 4.5 * u); ctx.fill();
    circ(ctx, 7 * u, -18 * u, 5.5 * u); ctx.fill();
    circ(ctx, 15 * u, -6 * u, 3.5 * u); ctx.fill();
  },
};

// Weather particles, identical clock both panels so they never read as a
// difference: rain, snow, mist, petals by day; fireflies take over at dusk.
function paintWeather(ctx, scene, dusk, t, w, h) {
  const kind = dusk && scene.weather === 'petals' ? 'fireflies' : scene.weather;
  const N = 42;
  for (let i = 0; i < N; i++) {
    const seed = i * 137.5 + 31;
    const fall = kind === 'rain' ? 0.55 : kind === 'snow' ? 0.08 : 0.05;
    const x = ((seed % 100) / 100 + Math.sin(t * 0.4 + i) * 0.012) * w;
    const y = (((seed * 0.61) % 100) / 100 + t * fall * (0.7 + (i % 5) * 0.12)) % 1 * h;
    if (kind === 'rain') {
      ctx.strokeStyle = 'rgba(200,225,245,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13); ctx.stroke();
    } else if (kind === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; circ(ctx, x, y, 2.2 + (i % 3)); ctx.fill();
    } else if (kind === 'mist') {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.ellipse(x, h * 0.55 + (i % 6) * h * 0.06, w * 0.16, h * 0.035, 0, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'fireflies') {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.9 + i * 1.7));
      ctx.fillStyle = `rgba(255,240,150,${tw})`;
      circ(ctx, x, h * 0.45 + (y % (h * 0.5)), 2.4); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,190,205,0.75)';
      ctx.save(); ctx.translate(x, y); ctx.rotate(t + i);
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
}

// One element with its shadow, pattern, twin and decoy treatment.
function paintElement(ctx, el, t, h, dusk) {
  const painter = PAINTERS[el.kind] || PAINTERS.rock;
  const u = h / 460;
  // ground shadow: long by day, short at dusk — unless a change stretched it
  if (el.y > 0.4) {
    const len = (dusk ? 0.55 : 1) * (el.shadow || 1);
    ctx.fillStyle = dusk ? 'rgba(20,16,50,0.35)' : 'rgba(60,50,30,0.28)';
    ctx.beginPath();
    ctx.ellipse(el.x * 620 + 26 * len * el.s, el.y * h + 40 * u * el.s,
      34 * u * el.s * len, 7 * u * el.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const draw = (dx, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(el.x * 620 + dx, el.y * h);
    ctx.rotate(el.rot || 0);
    ctx.scale(el.flip * el.s * 0.84, el.s * 0.84);
    painter(ctx, el, t, u, dusk);
    if (el.pattern) {
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = '#ffffff';
      for (let i = -2; i <= 2; i++) {
        circ(ctx, i * 15 * u, (i % 2 ? -12 : 8) * u, 6 * u); ctx.fill();
      }
      ctx.strokeStyle = '#22223b'; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.moveTo(-34 * u, 20 * u); ctx.lineTo(34 * u, -18 * u); ctx.stroke();
    }
    ctx.restore();
  };
  if (el.twin) draw(44 * u * el.s, 0.92);
  draw(0, 1);
  if (el.decoy) {
    const x = el.x * 620, y = el.y * h;
    if (el.decoy === 'kindle') {
      const glow = ctx.createRadialGradient(x, y - 14 * u, 2, x, y - 14 * u, 52 * u);
      glow.addColorStop(0, 'rgba(255,217,122,0.75)');
      glow.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = glow; circ(ctx, x, y - 14 * u, 52 * u); ctx.fill();
    } else if (el.decoy === 'warm') {
      ctx.fillStyle = 'rgba(255,170,90,0.30)';
      ctx.beginPath(); ctx.ellipse(x, y, 40 * u * el.s, 34 * u * el.s, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ffe89a';
      for (let i = 0; i < 5; i++) {
        const a = t * 1.6 + i * 1.26;
        circ(ctx, x + Math.cos(a) * 34 * u, y - 22 * u + Math.sin(a) * 12 * u, 3); ctx.fill();
      }
    }
  }
}

// Paint one panel: sky, sun/moon, two parallax hill layers, water with
// element reflections where the theme has water, elements back-to-front,
// weather, and a foreground silhouette fringe.
export function paintPanel(ctx, scene, elements, palette, dusk, t, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette[0]); sky.addColorStop(0.62, palette[1]);
  sky.addColorStop(0.63, palette[2]); sky.addColorStop(1, palette[3]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  const sunX = w * 0.82, sunY = h * (dusk ? 0.34 : 0.16);
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, w * 0.22);
  glow.addColorStop(0, dusk ? 'rgba(255,170,120,0.9)' : 'rgba(255,240,170,0.95)');
  glow.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = glow; circ(ctx, sunX, sunY, w * 0.22); ctx.fill();
  ctx.fillStyle = dusk ? '#ff9e6d' : '#ffd23f';
  circ(ctx, sunX, sunY, w * 0.045); ctx.fill();
  if (dusk) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 26; i++) {
      const sx = ((i * 137.5) % 100) / 100 * w, sy = ((i * 61.3) % 40) / 100 * h;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.7 + i));
      ctx.globalAlpha = tw * 0.8;
      circ(ctx, sx, sy, 1.6); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // two parallax hill layers (far paler, near darker), slow drift
  for (const [alpha, base, amp, freq, drift] of [[0.35, 0.60, 0.07, 6, 0.004], [0.6, 0.63, 0.05, 9, 0.01]]) {
    ctx.fillStyle = palette[2];
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(0, h * 0.66);
    for (let x = 0; x <= w; x += w / 24) {
      ctx.lineTo(x, h * (base - amp * (0.5 + 0.5 * Math.sin(x / w * freq + 1.7 + t * drift))));
    }
    ctx.lineTo(w, h * 0.66); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;

  const city = cityFor(scene.index || 0);
  paintCityBack(ctx, city, palette, dusk, t, w, h);

  const sorted = [...elements].filter(Boolean).sort((a, b) => a.y - b.y);

  // water reflections: flipped, squashed, wobbling ghosts under elements
  if (scene.water) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, h * 0.66, w, h * 0.34); ctx.clip();
    for (const el of sorted) {
      if (el.y < 0.4) continue;
      const painter = PAINTERS[el.kind] || PAINTERS.rock;
      ctx.save();
      ctx.globalAlpha = 0.20;
      ctx.translate(el.x * w + Math.sin(t * 2 + el.phase) * 3, h * 1.32 - el.y * h);
      ctx.scale(el.flip * el.s, -el.s * 0.55);
      painter(ctx, el, t, h / 460, dusk);
      ctx.restore();
    }
    ctx.restore();
  }

  // shimmering band on the ground/water line
  ctx.strokeStyle = dusk ? 'rgba(255,190,140,0.5)' : 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = h * (0.68 + i * 0.035);
    const off = Math.sin(t * 1.3 + i * 1.9) * w * 0.012;
    ctx.beginPath();
    ctx.moveTo(w * (0.06 + (i % 3) * 0.3) + off, y);
    ctx.lineTo(w * (0.26 + (i % 3) * 0.3) + off, y);
    ctx.stroke();
  }

  for (const el of sorted) paintElement(ctx, el, t, h, dusk);

  paintCityFront(ctx, city, palette, dusk, t, w, h);
  paintWeather(ctx, scene, dusk, t, w, h);

  // foreground fringe: dark grass/reed silhouettes along the bottom edge
  ctx.fillStyle = dusk ? 'rgba(24,20,52,0.85)' : 'rgba(52,84,52,0.75)';
  for (let i = 0; i < 46; i++) {
    const x = (i / 46) * w + Math.sin(i * 7.3) * 5;
    const sway = Math.sin(t * 1.4 + i) * 3;
    const hh = h * (0.035 + ((i * 37) % 10) / 10 * 0.035);
    tri(ctx, x - 4, h, x + 4, h, x + sway, h - hh); ctx.fill();
  }
}
