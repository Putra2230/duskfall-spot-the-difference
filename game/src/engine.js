// DUSKFALL engine: round state, four modes, scoring, hints, drift.
// Pure logic with no DOM, so the test suite can drive it headlessly.

import { buildScene, changeSpot, SCENE_COUNT } from './scenes.js';

export const MODES = {
  trail: { id: 'trail', name: 'Story Trail', blurb: 'All 18 places, day into dusk, star ratings.' },
  trial: { id: 'trial', name: 'Time Trial', blurb: '90 seconds. Clear scene after scene.' },
  drift: { id: 'drift', name: 'Dusk Drift', blurb: 'Every 20s an unfound change moves house.' },
  zen: { id: 'zen', name: 'Zen Dusk', blurb: 'No clock, no penalties. Just looking.' },
};
export const DIFFICULTIES = {
  gentle: { id: 'gentle', name: 'Gentle', changes: 5, hints: 5 },
  classic: { id: 'classic', name: 'Classic', changes: 6, hints: 3 },
  sharp: { id: 'sharp', name: 'Sharp Eyes', changes: 8, hints: 2 },
};
export const WRONG_PENALTY_SECONDS = 5;
export const TRIAL_SECONDS = 90;
export const DRIFT_EVERY_SECONDS = 20;

export function createGame(modeId = 'trail', difficultyId = 'classic', seed = 1) {
  return {
    mode: MODES[modeId] || MODES.trail,
    difficulty: DIFFICULTIES[difficultyId] || DIFFICULTIES.classic,
    seed, sceneIndex: 0, score: 0, streak: 0, bestStreak: 0,
    scenesCleared: 0, stars: {}, finished: false,
    round: null,
  };
}

export function startRound(game, sceneIndex = game.sceneIndex) {
  const scene = buildScene(sceneIndex);
  const active = scene.changes.slice(0, game.difficulty.changes);
  game.round = {
    scene, sceneIndex, active,
    found: new Set(), hintsLeft: game.difficulty.hints,
    wrong: 0, elapsed: 0, driftTimer: 0, hintSpot: null,
    timeLeft: game.mode.id === 'trial' ? TRIAL_SECONDS : null,
    over: false, won: false,
  };
  return game.round;
}

export function remaining(game) {
  return game.round.active.length - game.round.found.size;
}

// A click at panel-relative (x, y). Either panel counts; the spot is the
// same in both because dusk is day with edits, not a reflection.
export function clickAt(game, x, y) {
  const round = game.round;
  if (!round || round.over) return { type: 'ignored' };
  for (const change of round.active) {
    if (round.found.has(change.id)) continue;
    const spot = changeSpot(round.scene, change);
    const dx = x - spot.x, dy = (y - spot.y) * 1.25;
    if (dx * dx + dy * dy <= spot.r * spot.r) {
      round.found.add(change.id);
      round.hintSpot = null;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      const gained = 100 + game.streak * 15;
      game.score += gained;
      if (remaining(game) === 0) return finishRound(game, true, gained);
      return { type: 'found', change, spot, gained, left: remaining(game) };
    }
  }
  round.wrong += 1;
  game.streak = 0;
  if (game.mode.id !== 'zen') {
    if (round.timeLeft !== null) round.timeLeft = Math.max(0, round.timeLeft - WRONG_PENALTY_SECONDS);
    round.elapsed += WRONG_PENALTY_SECONDS;
  }
  return { type: 'wrong', penalty: game.mode.id === 'zen' ? 0 : WRONG_PENALTY_SECONDS };
}

export function useHint(game) {
  const round = game.round;
  if (!round || round.over || round.hintsLeft <= 0) return null;
  const unfound = round.active.filter((c) => !round.found.has(c.id));
  if (!unfound.length) return null;
  round.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 40);
  round.hintSpot = changeSpot(round.scene, unfound[0]);
  // A hint that only rings a spot is half a hint: name what the day did
  // there, so the player learns the change vocabulary as they play.
  const verbs = {
    gone: 'something vanished', recolor: 'something changed colour',
    grow: 'something grew', shrink: 'something shrank',
    shift: 'something moved house', renumber: 'a number changed',
  };
  return { ...round.hintSpot, kind: unfound[0].kind, verb: verbs[unfound[0].kind] };
}

// Advance clocks. Returns events the UI should announce.
export function tick(game, dt) {
  const round = game.round;
  const events = [];
  if (!round || round.over) return events;
  round.elapsed += dt;
  if (round.timeLeft !== null) {
    round.timeLeft -= dt;
    if (round.timeLeft <= 0) {
      round.timeLeft = 0;
      events.push(finishRound(game, false, 0));
      return events;
    }
  }
  if (game.mode.id === 'drift') {
    round.driftTimer += dt;
    if (round.driftTimer >= DRIFT_EVERY_SECONDS) {
      round.driftTimer = 0;
      const moved = driftOneChange(game);
      if (moved) events.push({ type: 'drift', change: moved });
    }
  }
  return events;
}

// Dusk Drift: swap one unfound change for a dormant slot in the same scene.
export function driftOneChange(game) {
  const round = game.round;
  const unfound = round.active.filter((c) => !round.found.has(c.id));
  const dormant = round.scene.changes.filter((c) => !round.active.includes(c));
  if (!unfound.length || !dormant.length) return null;
  const leaving = unfound[unfound.length - 1];
  const arriving = dormant[0];
  round.active = round.active.map((c) => (c === leaving ? arriving : c));
  round.hintSpot = null;
  return arriving;
}

export function starsFor(round) {
  if (!round.won) return 0;
  if (round.wrong === 0 && round.elapsed < 75) return 3;
  if (round.wrong <= 3) return 2;
  return 1;
}

function finishRound(game, won, gained) {
  const round = game.round;
  round.over = true;
  round.won = won;
  if (won) {
    game.scenesCleared += 1;
    const timeBonus = round.timeLeft !== null ? Math.round(round.timeLeft) * 5 : 0;
    game.score += 250 + timeBonus;
    game.stars[round.sceneIndex] = Math.max(game.stars[round.sceneIndex] || 0, starsFor(round));
  }
  const lastScene = round.sceneIndex >= SCENE_COUNT - 1;
  if (game.mode.id === 'trial' && !won) game.finished = true;
  if (game.mode.id !== 'trial' && lastScene && won) game.finished = true;
  return {
    type: won ? 'round-won' : 'round-lost', gained,
    stars: starsFor(round), left: remaining(game),
    gameFinished: game.finished,
  };
}

// Next scene for the mode: trail/drift/zen walk the catalogue, trial loops.
export function nextSceneIndex(game) {
  if (game.mode.id === 'trial') return (game.round.sceneIndex + 1) % SCENE_COUNT;
  return Math.min(SCENE_COUNT - 1, game.round.sceneIndex + 1);
}

export function totalStars(game) {
  return Object.values(game.stars).reduce((a, b) => a + b, 0);
}
