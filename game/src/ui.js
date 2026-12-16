// DUSKFALL interface: menu, twin panels, markers, HUD, synthesized sound.
// The left panel is the place by day; the right is the same place at dusk.
// Spot what the day changed. Query hooks (?shot=play&seed=1) stage the
// exact states the screenshots show, so shots are real renders.

import { paintPanel } from './paint.js';
import { duskElement, THEMES, SCENE_COUNT, TOTAL_CHANGES } from './scenes.js';
import {
  MODES, DIFFICULTIES, createGame, startRound, clickAt, useHint, tick,
  remaining, nextSceneIndex, totalStars,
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
    `The right world is the same place at dusk — spot what the day changed. ` +
    `${SCENE_COUNT} living scenes, ${TOTAL_CHANGES} changes, 4 modes.`;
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
  THEMES.forEach((theme, i) => {
    const cell = document.createElement('button');
    cell.className = 'scene-cell';
    cell.title = `${theme.name} — ${theme.story}`;
    cell.innerHTML = `<span>${i + 1}</span><small>${theme.name}</small>`;
    cell.onclick = () => begin(i);
    trail.appendChild(cell);
  });
}

function begin(sceneIndex = 0) {
  const mode = game.mode.id, diff = game.difficulty.id;
  game = createGame(mode, diff);
  startRound(game, sceneIndex);
  markers = []; ripples = [];
  show('play');
  syncHud();
  say(`${game.round.scene.theme.name} — ${game.round.scene.theme.story}`);
}

function say(text) { toast = text; toastUntil = clock + 3.2; $('toast').textContent = text; }

function syncHud() {
  const round = game.round;
  if (!round) return;
  $('scene-name').textContent =
    `${round.sceneIndex + 1}/${SCENE_COUNT} · ${round.scene.theme.name}`;
  $('left-count').textContent = `${remaining(game)} left`;
  $('score').textContent = `Score ${game.score}`;
  $('streak').textContent = game.streak > 1 ? `Streak ×${game.streak}` : '';
  $('hint-btn').textContent = `Hint (H) · ${round.hintsLeft}`;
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
        `Found it! ${result.left} to go (+${result.gained})`);
      if (result.type === 'round-won') roundWon(result);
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
  $('end-title').textContent = game.mode.id === 'trial' ? 'Time!' : 'Dusk falls on the trail';
  $('end-stats').innerHTML =
    `<p>Final score <strong>${game.score}</strong></p>` +
    `<p>${game.scenesCleared} scenes cleared · best streak ×${game.bestStreak}` +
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
  if (spot) { sfx.hint(); say(`Around the ring, ${spot.verb}…`); }
  else say('No hints left.');
  syncHud();
};
$('mute-btn').onclick = () => {
  muted = !muted;
  $('mute-btn').textContent = muted ? 'Sound off (M)' : 'Sound on (M)';
};
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') $('hint-btn').click();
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

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  clock += dt;
  if (screen === 'play' && game.round) {
    for (const ev of tick(game, dt)) {
      if (ev.type === 'drift') { sfx.drift(); say('Dusk drifted — a change moved house!'); }
      if (ev.type === 'round-lost') { showEnd(); }
    }
    if (screen === 'play') {
      const round = game.round, scene = round.scene;
      const w = dayCanvas.width, h = dayCanvas.height;
      paintPanel(dayCtx, scene, scene.elements, scene.theme.day, false, clock, w, h);
      const duskEls = scene.elements
        .map((el) => duskElement(scene, el, round.active)).filter(Boolean);
      paintPanel(duskCtx, scene, duskEls, scene.theme.dusk, true, clock, w, h);
      drawMarkers(dayCtx, w, h); drawMarkers(duskCtx, w, h);
      drawRipples(dayCtx, w, h, 'day'); drawRipples(duskCtx, w, h, 'dusk');
      if (clock > toastUntil) $('toast').textContent = '';
      syncHud();
    }
  }
  requestAnimationFrame(frame);
}

// ---- staged states for screenshots -------------------------------------
function stageShot(name) {
  if (name === 'menu') { show('menu'); buildMenu(); return; }
  if (name === 'play' || name === 'drift' || name === 'win') {
    game = createGame(name === 'drift' ? 'drift' : 'trail', 'sharp');
    startRound(game, name === 'drift' ? 13 : 0);
    show('play');
    const toFind = name === 'win' ? game.round.active.length : 3;
    for (const change of game.round.active.slice(0, toFind)) {
      const spot = changeSpot(game.round.scene, change);
      clickAt(game, spot.x, spot.y);
      markers.push({ x: spot.x, y: spot.y, born: -10 });
    }
    game.score = name === 'win' ? 1840 : 465;
    if (name === 'win') {
      $('banner').hidden = false;
      $('banner-title').textContent = `${game.round.scene.theme.name} cleared ★★★`;
      $('banner-sub').textContent = `Score ${game.score} · 1 scene cleared`;
    }
    say(name === 'drift' ? 'Dusk drifted — a change moved house!' :
      name === 'win' ? 'Every change found!' : 'Found it! 5 to go (+145)');
    syncHud();
  }
}

buildMenu();
const shot = params.get('shot');
if (shot) stageShot(shot); else show('menu');
requestAnimationFrame(frame);
