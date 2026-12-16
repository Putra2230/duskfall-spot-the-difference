// DUSKFALL interface: menu, twin panels, markers, HUD, synthesized sound.
// The left panel is the place by day; the right is the same place at dusk.
// Spot what the day changed. Query hooks (?shot=play&seed=1) stage the
// exact states the screenshots show, so shots are real renders.

import { paintPanel } from './paint.js';
import { duskElement, decoyElement, THEMES, SCENE_COUNT, TOTAL_CHANGES,
  CHAPTERS, CHAPTER_SIZE, isBossScene, ENDING } from './scenes.js';
import {
  MODES, DIFFICULTIES, createGame, startRound, clickAt, useHint, tick,
  remaining, nextSceneIndex, totalStars, isUnlocked, accuracy, nextHintCost,
  CHAIN_WINDOW_SECONDS,
} from './engine.js';
import { changeSpot } from './scenes.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let game = createGame('trail', 'classic');
let screen = 'menu';
let markers = [];       // {x, y, born, side}
let ripples = [];       // wrong-click rings
let toast = '';
let toastUntil = 0;
let muted = false;
let lastFrame = performance.now();
let clock = 0;
let lensOn = false;
let mouse = { x: 0.5, y: 0.45, side: 'dusk' };

// Persistent trail progression: stars unlock the next place; lifetime stats.
const save = (() => {
  try { return JSON.parse(localStorage.getItem('duskfall-save') || '{}'); }
  catch { return {}; }
})();
save.stars = save.stars || {};
save.stats = save.stats || { finds: 0, clicks: 0, decoysHit: 0, scenes: 0 };
function persist() {
  try { localStorage.setItem('duskfall-save', JSON.stringify(save)); } catch { /* private mode */ }
}

const dayCanvas = $('day'), duskCanvas = $('dusk');
const dayCtx = dayCanvas.getContext('2d'), duskCtx = duskCanvas.getContext('2d');

// ---- synthesized sound -------------------------------------------------
let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.06, when = 0) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + when + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(audio.currentTime + when); osc.stop(audio.currentTime + when + dur);
  } catch { /* sound is decoration */ }
}
const sfx = {
  found: () => { beep(880, 0.14); beep(1320, 0.18, 'sine', 0.05, 0.07); },
  wrong: () => beep(160, 0.16, 'triangle', 0.07),
  hint: () => beep(660, 0.2, 'sine', 0.04),
  win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.22, 'sine', 0.06, i * 0.11)),
  drift: () => beep(440, 0.25, 'sine', 0.04),
};

// ---- screens -----------------------------------------------------------
function show(name) {
  screen = name;
  $('menu').hidden = name !== 'menu';
  $('play').hidden = name !== 'play';
  $('end').hidden = name !== 'end';
}

function buildMenu() {
  $('tagline').textContent =
    `The right world is the same city at dusk — spot what the day changed. ` +
    `4 chapters, ${SCENE_COUNT} crowded districts, ${TOTAL_CHANGES} changes, 4 boss keepers, 6 modes.`;
  const cleared = Object.keys(save.stars).length;
  const chap = Math.min(3, Math.floor(cleared / CHAPTER_SIZE));
  $('story-panel').innerHTML =
    `<h3>🕯 Mira, the last lamplighter</h3>` +
    `<p>Every evening the city changes behind her back — and four keepers hide ` +
    `the changes in the crowd. Walk each district by day, then at dusk, and ` +
    `spot what the day did before false dusk swallows it.</p>` +
    `<p><b>${CHAPTERS[chap].name}</b> — ${CHAPTERS[chap].story}</p>`;
  const starTotal = Object.values(save.stars).reduce((a, b) => a + b, 0);
  $('stats-line').textContent =
    `Trail: ${starTotal}/${SCENE_COUNT * 3} ★ · ${save.stats.scenes} scenes cleared · ` +
    `${save.stats.finds} changes found · accuracy ${save.stats.clicks ? Math.round(save.stats.finds / save.stats.clicks * 100) : 100}% · ` +
    `${save.stats.decoysHit} false-dusk traps sprung`;
  const modes = $('modes'); modes.innerHTML = '';
  for (const mode of Object.values(MODES)) {
    const b = document.createElement('button');
    b.className = 'card' + (game.mode.id === mode.id ? ' picked' : '');
    b.innerHTML = `<strong>${mode.name}</strong><span>${mode.blurb}</span>`;
    b.onclick = () => { game = createGame(mode.id, game.difficulty.id); buildMenu(); };
    modes.appendChild(b);
  }
  const diffs = $('diffs'); diffs.innerHTML = '';
  for (const d of Object.values(DIFFICULTIES)) {
    const b = document.createElement('button');
    b.className = 'pill' + (game.difficulty.id === d.id ? ' picked' : '');
    b.textContent = `${d.name} · ${d.changes} changes`;
    b.onclick = () => { game = createGame(game.mode.id, d.id); buildMenu(); };
    diffs.appendChild(b);
  }
  const trail = $('trail'); trail.innerHTML = '';
  CHAPTERS.forEach((chapter, ci) => {
    const block = document.createElement('div');
    block.className = 'chapter';
    block.innerHTML = `<h3>${chapter.name}</h3><p>${chapter.story} Boss: <b>${chapter.keeper}</b></p>`;
    const grid = document.createElement('div'); grid.className = 'trail';
    for (let k = 0; k < CHAPTER_SIZE; k++) {
      const i = ci * CHAPTER_SIZE + k, theme = THEMES[i], boss = isBossScene(i);
      const cell = document.createElement('button');
      const unlocked = isUnlocked(save.stars, i) || game.mode.id !== 'trail';
      const stars = save.stars[i] || 0;
      cell.className = 'scene-cell' + (unlocked ? '' : ' locked') + (boss ? ' boss' : '');
      cell.title = unlocked ? `${theme.name} — ${theme.story}` : 'Clear the district before to unlock';
      cell.innerHTML = `<span>${unlocked ? (boss ? '👑' : i + 1) : '🔒'}</span>` +
        `<small>${theme.name}${boss ? ' · BOSS' : ''}</small>` +
        `<em>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</em>`;
      cell.onclick = () => { if (unlocked) begin(i); };
      grid.appendChild(cell);
    }
    block.appendChild(grid); trail.appendChild(block);
  });
}

function begin(sceneIndex = 0) {
  const mode = game.mode.id, diff = game.difficulty.id;
  game = createGame(mode, diff);
  startRound(game, sceneIndex);
  markers = []; ripples = [];
  show('play');
  syncHud();
  say(game.round.boss
    ? `👑 BOSS — ${game.round.keeper} holds ${game.round.scene.theme.name}! 12 changes, 150s, traps cost 12s.`
    : `${game.round.scene.theme.name} — ${game.round.scene.theme.story}`);
}

function say(text) { toast = text; toastUntil = clock + 3.2; $('toast').textContent = text; }

function syncHud() {
  const round = game.round;
  if (!round) return;
  $('scene-name').textContent =
    `${round.sceneIndex + 1}/${SCENE_COUNT} · ${round.scene.theme.name}` +
    (round.boss ? ` · 👑 ${round.keeper} · phase ${round.phase}` : '');
  $('left-count').textContent = `${remaining(game)} left`;
  $('score').textContent = `Score ${game.score}`;
  $('streak').textContent = game.mode.id === 'chain' && round.chain > 0
    ? `Chain ×${Math.min(5, round.chain)} · ${round.chainLeft.toFixed(1)}s`
    : game.streak > 1 ? `Streak ×${game.streak}` : '';
  $('hint-btn').textContent = `Hint (H) · ${round.hintsLeft} · −${nextHintCost(game)}`;
  $('lens-btn').textContent = lensOn ? 'Lens on (Z)' : 'Lens (Z)';
  $('combo-fill').style.width = game.mode.id === 'chain'
    ? `${(round.chainLeft / CHAIN_WINDOW_SECONDS) * 100}%` : '0%';
  $('mode-name').textContent = `${game.mode.name} · ${game.difficulty.name}`;
  const timer = $('timer');
  if (round.timeLeft !== null) {
    timer.textContent = `${Math.ceil(round.timeLeft)}s`;
    timer.classList.toggle('urgent', round.timeLeft < 15);
  } else if (game.mode.id === 'zen') {
    timer.textContent = 'zen';
    timer.classList.remove('urgent');
  } else {
    const m = Math.floor(round.elapsed / 60), s = Math.floor(round.elapsed % 60);
    timer.textContent = `${m}:${String(s).padStart(2, '0')}`;
    timer.classList.remove('urgent');
  }
  $('progress').style.width =
    `${(round.found.size / round.active.length) * 100}%`;
}

// ---- input -------------------------------------------------------------
function panelClick(side) {
  return (ev) => {
    if (screen !== 'play' || !game.round || game.round.over) return;
    const rect = ev.currentTarget.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width;
    const y = (ev.clientY - rect.top) / rect.height;
    const result = clickAt(game, x, y);
    if (result.type === 'found' || result.type === 'round-won') {
      const spot = result.spot || changeSpot(game.round.scene,
        game.round.active.find((c) => game.round.found.has(c.id)));
      markers.push({ x: spot.x, y: spot.y, born: clock });
      sfx.found();
      say(result.type === 'round-won' ? 'Every change found!' :
        result.phaseUp ? `Phase 2! ${game.round.keeper} deepens the dusk — the clock drains faster!` :
        `Found it! ${result.left} to go (+${result.gained}${result.mult > 1 ? `, chain ×${result.mult}` : ''})`);
      if (result.type === 'round-won') roundWon(result);
    } else if (result.type === 'decoy') {
      ripples.push({ x, y, side, born: clock });
      sfx.wrong();
      say(`False dusk! That changes every evening${result.penalty ? ` — −${result.penalty}s` : ''}.`);
    } else if (result.type === 'wrong') {
      ripples.push({ x, y, side, born: clock });
      sfx.wrong();
      say(result.penalty ? `Not there — −${result.penalty}s` : 'Not there. Keep looking.');
    }
    syncHud();
  };
}
dayCanvas.addEventListener('click', panelClick('day'));
duskCanvas.addEventListener('click', panelClick('dusk'));

function roundWon(result) {
  sfx.win();
  const idx = game.round.sceneIndex;
  save.stars[idx] = Math.max(save.stars[idx] || 0, result.stars);
  save.stats.scenes += 1;
  save.stats.finds += game.stats.finds;
  save.stats.clicks += game.stats.clicks;
  save.stats.decoysHit += game.stats.decoysHit;
  game.stats = { clicks: 0, finds: 0, decoysHit: 0, hintsUsed: 0 };
  persist();
  const stars = '★★★'.slice(0, result.stars) + '☆☆☆'.slice(0, 3 - result.stars);
  if (game.finished) return showEnd();
  $('banner').hidden = false;
  $('banner-title').textContent = `${game.round.scene.theme.name} cleared ${stars}`;
  $('banner-sub').textContent =
    `Score ${game.score} · ${game.scenesCleared} scene${game.scenesCleared === 1 ? '' : 's'} cleared`;
  $('next-btn').textContent = game.mode.id === 'trial' ? 'Next scene (time runs!)' : 'Next place →';
}

function showEnd() {
  show('end');
  $('end-title').textContent = game.mode.id === 'trial' ? 'Time!'
    : game.round && game.round.sceneIndex >= SCENE_COUNT - 1 && game.round.won
      ? '🕯 The city sleeps honest' : 'Dusk falls on the trail';
  if (game.mode.id === 'trail' && game.round && game.round.won &&
      game.round.sceneIndex >= SCENE_COUNT - 1)
    $('end-stats').innerHTML = `<p style="max-width:760px;margin:0 auto 14px;font-style:italic">${ENDING}</p>`;
  else $('end-stats').innerHTML = '';
  $('end-stats').innerHTML +=
    `<p>Final score <strong>${game.score}</strong></p>` +
    `<p>${game.scenesCleared} scenes cleared · best streak ×${game.bestStreak} · ` +
    `accuracy ${Math.round(accuracy(game) * 100)}% · ${game.stats.decoysHit} false-dusk traps</p><p>` +
    (game.mode.id === 'trail' ? ` · ${totalStars(game)}/${SCENE_COUNT * 3} stars` : '') + '</p>';
}

$('next-btn').onclick = () => {
  $('banner').hidden = true;
  startRound(game, nextSceneIndex(game));
  markers = []; ripples = [];
  syncHud();
  say(`${game.round.scene.theme.name} — ${game.round.scene.theme.story}`);
};
$('start-btn').onclick = () => begin(0);
$('again-btn').onclick = () => { show('menu'); buildMenu(); };
$('menu-btn').onclick = () => { show('menu'); buildMenu(); };
$('hint-btn').onclick = () => {
  const spot = useHint(game);
  if (spot) { sfx.hint(); say(`${spot.quad}: ${spot.verb}… (−${spot.cost})`); }
  else say('No hints left.');
  syncHud();
};
$('mute-btn').onclick = () => {
  muted = !muted;
  $('mute-btn').textContent = muted ? 'Sound off (M)' : 'Sound on (M)';
};
$('lens-btn').onclick = () => { lensOn = !lensOn; syncHud(); };
for (const [canvas, side] of [[dayCanvas, 'day'], [duskCanvas, 'dusk']]) {
  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    mouse = { x: (ev.clientX - rect.left) / rect.width, y: (ev.clientY - rect.top) / rect.height, side };
  });
}
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') $('hint-btn').click();
  if (ev.key === 'z' || ev.key === 'Z') $('lens-btn').click();
  if (ev.key === 'm' || ev.key === 'M') $('mute-btn').click();
  if (ev.key === 'Escape') { show('menu'); buildMenu(); }
  if (ev.key === 'Enter' && screen === 'menu') begin(0);
  if (ev.key === 'Enter' && !$('banner').hidden) $('next-btn').click();
});

// ---- rendering ---------------------------------------------------------
function drawMarkers(ctx, w, h) {
  for (const m of markers) {
    const age = clock - m.born;
    const pop = age < 0.35 ? 1 + (0.35 - age) * 1.6 : 1;
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(m.x * w, m.y * h, 30 * pop, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(34,34,59,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(m.x * w, m.y * h, 35 * pop, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✓', m.x * w, m.y * h - 38 * pop);
  }
  const round = game.round;
  if (round && round.hintSpot) {
    const pulse = 46 + Math.sin(clock * 5) * 10;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(round.hintSpot.x * w, round.hintSpot.y * h, pulse, 0, Math.PI * 2);
    ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawRipples(ctx, w, h, side) {
  ripples = ripples.filter((r) => clock - r.born < 0.6);
  for (const r of ripples) {
    if (r.side !== side) continue;
    const age = clock - r.born;
    ctx.strokeStyle = `rgba(214,69,80,${1 - age / 0.6})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x * w, r.y * h, 10 + age * 46, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r.x * w - 8, r.y * h - 8); ctx.lineTo(r.x * w + 8, r.y * h + 8);
    ctx.moveTo(r.x * w + 8, r.y * h - 8); ctx.lineTo(r.x * w - 8, r.y * h + 8);
    ctx.stroke();
  }
}

// Magnifying lens: 2.2× crop of BOTH panels at the mouse spot, side by
// side inside the ring, so tiny pattern/tilt changes become readable.
function drawLens(w, h) {
  const ctx = mouse.side === 'day' ? dayCtx : duskCtx;
  const cx = mouse.x * w, cy = mouse.y * h, R = 96, zoom = 2.2;
  const snap = (canvas) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(canvas, 0, 0);
    return c;
  };
  const daySnap = snap(dayCanvas), duskSnap = snap(duskCanvas);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#1f1b3d'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  const src = R / zoom;
  ctx.drawImage(daySnap, mouse.x * w - src, mouse.y * h - src, src, src * 2,
    cx - R, cy - R, R, R * 2);
  ctx.drawImage(duskSnap, mouse.x * w, mouse.y * h - src, src, src * 2,
    cx, cy - R, R, R * 2);
  ctx.strokeStyle = 'rgba(255,210,63,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('☀ | ☾ 2.2×', cx, cy - R - 10);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  clock += dt;
  if (screen === 'play' && game.round) {
    for (const ev of tick(game, dt)) {
      if (ev.type === 'drift') { sfx.drift(); say('Dusk drifted — a change moved house!'); }
      if (ev.type === 'chain-broken') { sfx.wrong(); say(`Chain ×${ev.chain} broken!`); }
      if (ev.type === 'round-lost') { showEnd(); }
    }
    if (screen === 'play') {
      const round = game.round, scene = round.scene;
      const w = dayCanvas.width, h = dayCanvas.height;
      paintPanel(dayCtx, scene, scene.elements, scene.theme.day, false, clock, w, h);
      const duskEls = scene.elements
        .map((el) => duskElement(scene, el, round.active)).filter(Boolean)
        .map((el) => decoyElement(scene, el, scene.decoys));
      paintPanel(duskCtx, scene, duskEls, scene.theme.dusk, true, clock, w, h);
      if (game.mode.id === 'eclipse' && round.darkness > 0) {
        // Night falls on the dusk panel; a pool of light follows the mouse.
        const lx = mouse.side === 'dusk' ? mouse.x * w : w / 2;
        const ly = mouse.side === 'dusk' ? mouse.y * h : h / 2;
        const grad = duskCtx.createRadialGradient(lx, ly, 40, lx, ly, 240);
        grad.addColorStop(0, 'rgba(8,6,28,0)');
        grad.addColorStop(1, `rgba(8,6,28,${round.darkness})`);
        duskCtx.fillStyle = grad; duskCtx.fillRect(0, 0, w, h);
      }
      drawMarkers(dayCtx, w, h); drawMarkers(duskCtx, w, h);
      drawRipples(dayCtx, w, h, 'day'); drawRipples(duskCtx, w, h, 'dusk');
      if (lensOn) drawLens(w, h);
      if (clock > toastUntil) $('toast').textContent = '';
      syncHud();
    }
  }
  requestAnimationFrame(frame);
}

// ---- staged states for screenshots -------------------------------------
function stageShot(name) {
  if (name === 'menu') {
    save.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 1, 5: 2 };
    save.stats = { finds: 87, clicks: 104, decoysHit: 4, scenes: 6 };
    show('menu'); buildMenu(); return;
  }
  if (name === 'play' || name === 'drift' || name === 'win') {
    game = createGame(name === 'play' ? 'chain' : 'trail', 'sharp');
    startRound(game, name === 'drift' ? 5 : name === 'win' ? 23 : 1);
    show('play');
    const toFind = name === 'win' ? game.round.active.length : 3;
    for (const change of game.round.active.slice(0, toFind)) {
      const spot = changeSpot(game.round.scene, change);
      clickAt(game, spot.x, spot.y);
      markers.push({ x: spot.x, y: spot.y, born: -10 });
    }
    if (name === 'play') {
      lensOn = true;
      const next = game.round.active.find((c) => {
        if (game.round.found.has(c.id)) return false;
        const s = changeSpot(game.round.scene, c);
        return s.x > 0.3 && s.x < 0.72 && s.y > 0.35 && s.y < 0.8;
      }) || game.round.active.find((c) => !game.round.found.has(c.id));
      const spot = changeSpot(game.round.scene, next);
      mouse = { x: spot.x, y: spot.y, side: 'dusk' };
      game.round.chainLeft = 5.6;
    }
    game.score = name === 'win' ? 2640 : 1125;
    if (name === 'win') {
      $('banner').hidden = false;
      $('banner-title').textContent = `${game.round.scene.theme.name} cleared ★★★`;
      $('banner-sub').textContent = `Score ${game.score} · 1 scene cleared · next place unlocked`;
    }
    say(name === 'drift' ? '👑 BOSS — The Harbor Warden holds Rooftop Garden! 12 changes, 150s, traps cost 12s.' :
      name === 'win' ? 'Every change found — the Owlwood Keeper falls!' : 'Chain ×3! 7 to go — lens on (Z), beware false dusk');
    syncHud();
  }
}

buildMenu();
const shot = params.get('shot');
if (shot) stageShot(shot); else show('menu');
requestAnimationFrame(frame);
