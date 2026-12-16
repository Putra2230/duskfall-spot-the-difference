// DUSKFALL v3 city layer: every district is a dense, layered cityscape —
// far skyline, mid buildings with lit windows / signs / AC units / roofs,
// overhead wires, street lamps, cars, crowds, stalls and trees. The layout
// is seeded per district and identical in both panels; only the palette
// (and which windows glow) changes between day and dusk, so the authored
// spot-the-difference changes hide inside real visual noise.

import { mulberry32 } from './scenes.js';

const SIGN_WORDS = ['CAFÉ', 'HOTEL', 'BAKERY', 'RAMEN', 'BOOKS', 'MARKET', 'CINEMA',
  'FLORIST', 'BARBER', 'TEA', 'NOODLE', 'PIZZA', 'PHOTO', 'RADIO', 'SUSHI', 'TOYS'];
const WALLS_DAY = ['#e8d5b5', '#d9b48f', '#c9d6df', '#e5c1a8', '#b8c9b8', '#e0c8d8', '#d5c9a8'];
const WALLS_DUSK = ['#4a3a5e', '#5e4258', '#3d4666', '#63485a', '#3f5248', '#58425e', '#544a52'];
const ROOFS = ['#8a4a3a', '#5e4a6e', '#3f5a6e', '#7a3a4a', '#4a6e5a'];
const CAR_COLORS = ['#d64550', '#2e86ab', '#f2b134', '#e8e3d8', '#4a6fa5', '#7fb069', '#bc4b8c'];
const COATS = ['#d64550', '#2e86ab', '#f2b134', '#7fb069', '#bc4b8c', '#e8e3d8', '#4a6fa5', '#e4572e'];

export function buildCity(themeIndex) {
  const rnd = mulberry32(77000 + themeIndex * 104729);
  const far = [], mid = [], lamps = [], cars = [], people = [], trees = [], stalls = [], birds = [], clouds = [];
  let x = -0.02;
  while (x < 1.02) {
    const w = 0.045 + rnd() * 0.05, hgt = 0.22 + rnd() * 0.30;
    const cols = 3 + Math.floor(rnd() * 3), rows = 5 + Math.floor(rnd() * 6);
    far.push({ x, w, h: hgt, cols, rows, antenna: rnd() < 0.55, tank: rnd() < 0.3,
      lit: Array.from({ length: cols * rows }, () => rnd()) });
    x += w + 0.004 + rnd() * 0.012;
  }
  x = -0.01;
  while (x < 1.01) {
    const w = 0.085 + rnd() * 0.055, hgt = 0.30 + rnd() * 0.26;
    const cols = 3 + Math.floor(rnd() * 3), rows = 4 + Math.floor(rnd() * 4);
    mid.push({ x, w, h: hgt, cols, rows,
      wall: Math.floor(rnd() * WALLS_DAY.length), roof: ROOFS[Math.floor(rnd() * ROOFS.length)],
      sign: SIGN_WORDS[Math.floor(rnd() * SIGN_WORDS.length)],
      signColor: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)],
      ac: 1 + Math.floor(rnd() * 3), awning: rnd() < 0.7,
      lit: Array.from({ length: cols * rows }, () => rnd()) });
    x += w + 0.006 + rnd() * 0.014;
  }
  for (let i = 0; i < 8; i++) lamps.push({ x: 0.04 + i * 0.13 + rnd() * 0.02 });
  for (let i = 0; i < 7; i++) cars.push({ x: rnd(), lane: i % 2, c: CAR_COLORS[i % CAR_COLORS.length],
    dir: i % 2 ? -1 : 1, speed: 0.012 + rnd() * 0.02, taxi: i === 2 });
  for (let i = 0; i < 28; i++) people.push({ x: rnd(), y: 0.852 + rnd() * 0.035,
    c: COATS[Math.floor(rnd() * COATS.length)], s: 0.7 + rnd() * 0.55,
    dir: rnd() < 0.5 ? -1 : 1, speed: 0.004 + rnd() * 0.008, hat: rnd() < 0.4, bag: rnd() < 0.35 });
  for (let i = 0; i < 10; i++) trees.push({ x: 0.02 + i * 0.105 + rnd() * 0.03, s: 0.7 + rnd() * 0.6 });
  for (let i = 0; i < 6; i++) stalls.push({ x: 0.05 + i * 0.16 + rnd() * 0.04,
    c: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)] });
  for (let i = 0; i < 14; i++) birds.push({ x: rnd(), y: 0.05 + rnd() * 0.2, s: 0.5 + rnd() * 0.7, ph: rnd() * 6 });
  for (let i = 0; i < 7; i++) clouds.push({ x: rnd(), y: 0.04 + rnd() * 0.16, s: 0.6 + rnd() * 0.9 });
  const city = { far, mid, lamps, cars, people, trees, stalls, birds, clouds };
  city.objectCount = countCityObjects(city);
  return city;
}

// Honest object count for the title: every building, window, sign, lamp,
// car, person, tree, stall, bird and cloud actually drawn per panel.
export function countCityObjects(city) {
  let n = city.lamps.length + city.cars.length + city.people.length +
    city.trees.length + city.stalls.length + city.birds.length + city.clouds.length;
  for (const b of city.far) n += 1 + b.cols * b.rows + (b.antenna ? 1 : 0) + (b.tank ? 1 : 0);
  for (const b of city.mid) n += 1 + b.cols * b.rows + 1 + b.ac + (b.awning ? 1 : 0);
  return n;
}

const cache = new Map();
export function cityFor(themeIndex) {
  if (!cache.has(themeIndex)) cache.set(themeIndex, buildCity(themeIndex));
  return cache.get(themeIndex);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Back layers: clouds, birds, far skyline, mid buildings, wires.
export function paintCityBack(ctx, city, palette, dusk, t, w, h) {
  const horizon = h * 0.82;
  ctx.fillStyle = dusk ? 'rgba(255,200,180,0.20)' : 'rgba(255,255,255,0.85)';
  for (const c of city.clouds) {
    const cx = (((c.x + t * 0.004) % 1.15) - 0.07) * w, cy = c.y * h, s = c.s * h / 460;
    for (const [dx, dy, r] of [[-34, 4, 20], [0, -8, 28], [34, 4, 21], [4, 9, 23]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = dusk ? 'rgba(30,24,60,0.8)' : 'rgba(60,70,90,0.75)';
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const b of city.birds) {
    const bx = (((b.x + t * 0.008) % 1.1) - 0.05) * w, by = b.y * h + Math.sin(t + b.ph) * 4;
    const flap = Math.sin(t * 7 + b.ph) * 5 * b.s;
    ctx.beginPath();
    ctx.moveTo(bx - 11 * b.s, by + flap); ctx.quadraticCurveTo(bx - 4 * b.s, by - 4 * b.s, bx, by);
    ctx.quadraticCurveTo(bx + 4 * b.s, by - 4 * b.s, bx + 11 * b.s, by + flap); ctx.stroke();
  }
  // far skyline, hazy
  for (const b of city.far) {
    const bx = b.x * w, bw = b.w * w, bh = b.h * h, by = horizon - bh;
    ctx.fillStyle = dusk ? 'rgba(52,44,92,0.85)' : 'rgba(140,165,190,0.55)';
    ctx.fillRect(bx, by, bw, bh);
    if (b.antenna) { ctx.fillRect(bx + bw / 2 - 1, by - h * 0.045, 2, h * 0.045);
      ctx.fillStyle = dusk && Math.sin(t * 2 + bx) > 0 ? '#ff5a5a' : 'rgba(255,90,90,0.4)';
      ctx.beginPath(); ctx.arc(bx + bw / 2, by - h * 0.048, 2.4, 0, Math.PI * 2); ctx.fill(); }
    if (b.tank) { ctx.fillStyle = dusk ? '#3d3468' : 'rgba(120,140,165,0.7)';
      ctx.fillRect(bx + bw * 0.2, by - h * 0.028, bw * 0.34, h * 0.028); }
    const cw = bw / b.cols, ch = bh / b.rows;
    for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) {
      const lit = b.lit[r * b.cols + c];
      ctx.fillStyle = dusk ? (lit > 0.45 ? 'rgba(255,214,120,0.95)' : 'rgba(24,20,52,0.9)')
        : (lit > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(90,120,150,0.45)');
      ctx.fillRect(bx + c * cw + cw * 0.22, by + r * ch + ch * 0.22, cw * 0.56, ch * 0.52);
    }
  }
  // mid buildings: detailed facades
  for (const b of city.mid) {
    const bx = b.x * w, bw = b.w * w, bh = b.h * h, by = horizon - bh;
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(bx + 5, by + 6, bw, bh);
    ctx.fillStyle = dusk ? WALLS_DUSK[b.wall] : WALLS_DAY[b.wall];
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = dusk ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(bx, by, bw * 0.16, bh);
    // roof + parapet
    ctx.fillStyle = b.roof;
    ctx.beginPath(); ctx.moveTo(bx - 3, by); ctx.lineTo(bx + bw / 2, by - h * 0.035);
    ctx.lineTo(bx + bw + 3, by); ctx.closePath(); ctx.fill();
    ctx.fillRect(bx - 2, by - 3, bw + 4, 5);
    const cw = bw / b.cols, ch = (bh * 0.78) / b.rows;
    for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) {
      const lit = b.lit[r * b.cols + c];
      const wx = bx + c * cw + cw * 0.18, wy = by + h * 0.02 + r * ch + ch * 0.16;
      ctx.fillStyle = dusk ? (lit > 0.38 ? '#ffd97a' : '#241e48')
        : (lit > 0.45 ? '#cfe8f5' : '#8fb4c9');
      ctx.fillRect(wx, wy, cw * 0.64, ch * 0.62);
      ctx.strokeStyle = dusk ? 'rgba(0,0,0,0.4)' : 'rgba(90,70,50,0.45)'; ctx.lineWidth = 1;
      ctx.strokeRect(wx, wy, cw * 0.64, ch * 0.62);
      ctx.beginPath(); ctx.moveTo(wx + cw * 0.32, wy); ctx.lineTo(wx + cw * 0.32, wy + ch * 0.62); ctx.stroke();
      if (dusk && lit > 0.38) { ctx.fillStyle = 'rgba(255,190,90,0.16)';
        ctx.fillRect(wx - 3, wy - 3, cw * 0.64 + 6, ch * 0.62 + 6); }
    }
    // AC units
    ctx.fillStyle = dusk ? '#332a52' : '#cfd6da';
    for (let i = 0; i < b.ac; i++)
      ctx.fillRect(bx + bw * (0.12 + i * 0.3), by + bh * (0.3 + (i % 2) * 0.28), bw * 0.16, h * 0.022);
    // shopfront + sign + awning
    const sy = horizon - h * 0.085;
    ctx.fillStyle = dusk ? '#2c2450' : '#f7ead2'; ctx.fillRect(bx + 2, sy, bw - 4, h * 0.085);
    ctx.fillStyle = dusk ? '#ffca7a' : '#bfe3f2';
    ctx.fillRect(bx + bw * 0.08, sy + h * 0.028, bw * 0.5, h * 0.045);
    ctx.fillStyle = b.signColor; rr(ctx, bx + bw * 0.06, sy - h * 0.034, bw * 0.88, h * 0.032, 4); ctx.fill();
    ctx.fillStyle = '#fff8ec'; ctx.font = `bold ${Math.max(9, h * 0.024)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.fillText(b.sign, bx + bw / 2, sy - h * 0.011);
    if (b.awning) for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#fff6e8' : b.signColor;
      ctx.beginPath();
      ctx.moveTo(bx + 2 + i * (bw - 4) / 6, sy); ctx.lineTo(bx + 2 + (i + 1) * (bw - 4) / 6, sy);
      ctx.lineTo(bx + 6 + (i + 1) * (bw - 4) / 6, sy + h * 0.02); ctx.lineTo(bx + 6 + i * (bw - 4) / 6, sy + h * 0.02);
      ctx.closePath(); ctx.fill();
    }
  }
  // overhead wires with sag, strung lamp to lamp
  ctx.strokeStyle = dusk ? 'rgba(16,12,40,0.85)' : 'rgba(70,70,90,0.6)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < city.lamps.length - 1; i++) {
    const x1 = city.lamps[i].x * w, x2 = city.lamps[i + 1].x * w, y = h * 0.30;
    ctx.beginPath(); ctx.moveTo(x1, y);
    ctx.quadraticCurveTo((x1 + x2) / 2, y + h * 0.055, x2, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y + h * 0.03);
    ctx.quadraticCurveTo((x1 + x2) / 2, y + h * 0.085, x2, y + h * 0.03); ctx.stroke();
  }
}

// Front layers: street, lamps, stalls, trees, cars, crowd, foreground.
export function paintCityFront(ctx, city, palette, dusk, t, w, h) {
  const horizon = h * 0.82, u = h / 460;
  // pavement + road
  ctx.fillStyle = dusk ? '#3a3158' : '#cbb99e'; ctx.fillRect(0, horizon, w, h * 0.045);
  ctx.fillStyle = dusk ? '#26204a' : '#6e7278'; ctx.fillRect(0, horizon + h * 0.045, w, h * 0.135);
  ctx.fillStyle = dusk ? 'rgba(255,217,122,0.75)' : 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 12; i++) ctx.fillRect(((i / 12 + 0.02) % 1) * w, horizon + h * 0.108, w * 0.045, 3.5);
  // stalls along the pavement
  for (const s of city.stalls) {
    const sx = s.x * w, sy = horizon + h * 0.038;
    ctx.fillStyle = '#8a6238'; ctx.fillRect(sx - 26 * u, sy - 20 * u, 52 * u, 20 * u);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#fff6e8' : s.c;
      ctx.fillRect(sx - 30 * u + i * 12 * u, sy - 34 * u, 12 * u, 13 * u); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = COATS[(i + 2) % COATS.length];
      ctx.beginPath(); ctx.arc(sx - 20 * u + i * 8 * u, sy - 23 * u, 3.6 * u, 0, Math.PI * 2); ctx.fill(); }
  }
  // trees
  for (const tr of city.trees) {
    const tx = tr.x * w, ty = horizon + h * 0.04, s = tr.s * u;
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(tx - 3 * s, ty - 34 * s, 6 * s, 34 * s);
    ctx.fillStyle = dusk ? '#2c4a3e' : '#4e8f4a';
    for (const [dx, dy, r] of [[0, -52, 24], [-17, -38, 16], [17, -38, 16], [0, -34, 18]]) {
      ctx.beginPath(); ctx.arc(tx + dx * s, ty + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = dusk ? 'rgba(255,190,90,0.5)' : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(tx - 8 * s, ty - 58 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
  }
  // lamps
  for (const l of city.lamps) {
    const lx = l.x * w, ly = horizon + h * 0.04;
    ctx.strokeStyle = dusk ? '#191436' : '#3c4157'; ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - 118 * u);
    ctx.quadraticCurveTo(lx, ly - 128 * u, lx + 16 * u, ly - 128 * u); ctx.stroke();
    if (dusk) {
      const glow = ctx.createRadialGradient(lx + 18 * u, ly - 124 * u, 2, lx + 18 * u, ly - 124 * u, 52 * u);
      glow.addColorStop(0, 'rgba(255,217,122,0.8)'); glow.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx + 18 * u, ly - 124 * u, 52 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,200,110,0.20)';
      ctx.beginPath(); ctx.ellipse(lx + 18 * u, ly + 4 * u, 30 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = dusk ? '#ffd97a' : '#e8eef5';
    ctx.beginPath(); ctx.arc(lx + 18 * u, ly - 124 * u, 6 * u, 0, Math.PI * 2); ctx.fill();
  }
  // cars on two lanes
  for (const car of city.cars) {
    const span = 1.25;
    let cx = ((car.x + t * car.speed * car.dir) % span + span) % span - 0.12;
    const cy = horizon + h * (car.lane ? 0.135 : 0.082), s = u * (car.lane ? 1.05 : 0.8);
    ctx.save(); ctx.translate(cx * w, cy); ctx.scale(car.dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 12 * s, 34 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = car.c; rr(ctx, -34 * s, -12 * s, 68 * s, 20 * s, 7 * s); ctx.fill();
    rr(ctx, -20 * s, -26 * s, 38 * s, 17 * s, 6 * s); ctx.fill();
    ctx.fillStyle = dusk ? '#ffd97a' : '#cfe8f5';
    ctx.fillRect(-16 * s, -23 * s, 14 * s, 11 * s); ctx.fillRect(2 * s, -23 * s, 13 * s, 11 * s);
    ctx.fillStyle = '#22223b';
    for (const wx of [-20, 20]) { ctx.beginPath(); ctx.arc(wx * s, 9 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cfd6da'; ctx.beginPath(); ctx.arc(wx * s, 9 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#22223b'; }
    if (car.taxi) { ctx.fillStyle = '#22223b'; ctx.fillRect(-7 * s, -33 * s, 15 * s, 7 * s);
      ctx.fillStyle = '#ffd23f'; ctx.font = `bold ${8 * s}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.fillText('TAXI', 0, -27 * s); }
    if (dusk) { ctx.fillStyle = 'rgba(255,240,180,0.35)';
      ctx.beginPath(); ctx.moveTo(34 * s, -4 * s); ctx.lineTo(74 * s, 2 * s); ctx.lineTo(74 * s, 10 * s);
      ctx.lineTo(34 * s, 4 * s); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  // crowd: little people walking the pavement
  for (const p of city.people) {
    const span = 1.1;
    let px = (((p.x + t * p.speed * p.dir) % span) + span) % span - 0.05;
    const py = p.y * h, s = p.s * u, step = Math.sin(t * 7 + p.x * 40) * 4 * s;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(px * w, py + 2 * s, 9 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dusk ? '#241e48' : '#4a4a5e'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px * w, py - 14 * s); ctx.lineTo(px * w + step, py);
    ctx.moveTo(px * w, py - 14 * s); ctx.lineTo(px * w - step, py); ctx.stroke();
    ctx.fillStyle = p.c; rr(ctx, px * w - 6 * s, py - 30 * s, 12 * s, 18 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = p.c; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(px * w, py - 26 * s); ctx.lineTo(px * w - step * 0.8, py - 14 * s); ctx.stroke();
    ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(px * w, py - 36 * s, 5.6 * s, 0, Math.PI * 2); ctx.fill();
    if (p.hat) { ctx.fillStyle = '#33365e'; ctx.fillRect(px * w - 7 * s, py - 42 * s, 14 * s, 3.4 * s);
      ctx.fillRect(px * w - 4.4 * s, py - 48 * s, 8.8 * s, 6 * s); }
    if (p.bag) { ctx.fillStyle = '#8a6238'; ctx.fillRect(px * w + 6 * s, py - 20 * s, 7 * s, 9 * s); }
  }
}
