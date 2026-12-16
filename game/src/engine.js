// DUSKFALL engine: round state, four modes, scoring, hints, drift.
// Pure logic with no DOM, so the test suite can drive it headlessly.

import { buildScene, changeSpot, decoySpot, SCENE_COUNT, isBossScene, chapterOf, CHAPTERS } from './scenes.js';

export const BOSS_SECONDS = 150;
export const BOSS_DECOY_PENALTY = 12;

export const MODES = {
  trail: { id: 'trail', name: 'Story Trail', blurb: '24 places unlock in order. Stars per scene, saved.' },
  trial: { id: 'trial', name: 'Time Trial', blurb: '90 seconds. Clear scene after scene.' },
  drift: { id: 'drift', name: 'Dusk Drift', blurb: 'Every 20s an unfound change moves house.' },
  chain: { id: 'chain', name: 'Chain Dusk', blurb: 'Find the next in 8s or the combo chain breaks.' },
  eclipse: { id: 'eclipse', name: 'Eclipse', blurb: 'Dusk deepens every second. Your lens is the light.' },
  zen: { id: 'zen', name: 'Zen Dusk', blurb: 'No clock, no penalties. Just looking.' },
};
export const DIFFICULTIES = {
  gentle: { id: 'gentle', name: 'Gentle', changes: 6, hints: 5 },
  classic: { id: 'classic', name: 'Classic', changes: 8, hints: 3 },
  sharp: { id: 'sharp', name: 'Sharp Eyes', changes: 10, hints: 2 },
  eclipse: { id: 'eclipse', name: 'Total Eclipse', changes: 12, hints: 1 },
};
export const WRONG_PENALTY_SECONDS = 5;
export const DECOY_PENALTY_SECONDS = 8;
export const TRIAL_SECONDS = 90;
export const DRIFT_EVERY_SECONDS = 20;
export const CHAIN_WINDOW_SECONDS = 8;

export function createGame(modeId = 'trail', difficultyId = 'classic', seed = 1) {
  return {
    mode: MODES[modeId] || MODES.trail,
    difficulty: DIFFICULTIES[difficultyId] || DIFFICULTIES.classic,
    seed, sceneIndex: 0, score: 0, streak: 0, bestStreak: 0,
    scenesCleared: 0, stars: {}, finished: false,
    stats: { clicks: 0, finds: 0, decoysHit: 0, hintsUsed: 0 },
    round: null,
  };
}

// Trail progression: scene i unlocks when scene i-1 has at least one star.
export function isUnlocked(stars, sceneIndex) {
  return sceneIndex === 0 || (stars[sceneIndex - 1] || 0) > 0;
}
export function accuracy(game) {
  return game.stats.clicks ? game.stats.finds / game.stats.clicks : 1;
}

export function startRound(game, sceneIndex = game.sceneIndex) {
  const scene = buildScene(sceneIndex);
  // Campaign boss: last district of a chapter — all 12 changes, tight
  // clock, one hint, crueller decoys, and a phase change at half found.
  const boss = game.mode.id === 'trail' && isBossScene(sceneIndex);
  const active = scene.changes.slice(0, boss ? 12 : game.difficulty.changes);
  game.round = {
    scene, sceneIndex, active, boss, phase: 1,
    keeper: boss ? CHAPTERS[chapterOf(sceneIndex)].keeper : null,
    found: new Set(), hintsLeft: boss ? 1 : game.difficulty.hints, hintsUsed: 0,
    wrong: 0, elapsed: 0, driftTimer: 0, hintSpot: null,
    chain: 0, chainLeft: 0, darkness: 0,
    timeLeft: boss ? BOSS_SECONDS : game.mode.id === 'trial' ? TRIAL_SECONDS : null,
    over: false, won: false,
  };
  return game.round;
}

export function remaining(game) {
  return game.round.active.length - game.round.found.size;
}

// A click at panel-relative (x, y). Either panel counts; the spot is the
// same in both because dusk is day with edits, not a reflection.
const hit = (x, y, spot) => {
  const dx = x - spot.x, dy = (y - spot.y) * 1.25;
  return dx * dx + dy * dy <= spot.r * spot.r;
};

export function clickAt(game, x, y) {
  const round = game.round;
  if (!round || round.over) return { type: 'ignored' };
  game.stats.clicks += 1;
  for (const change of round.active) {
    if (round.found.has(change.id)) continue;
    const spot = changeSpot(round.scene, change);
    if (hit(x, y, spot)) {
      round.found.add(change.id);
      round.hintSpot = null;
      game.stats.finds += 1;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      // Chain Dusk: finds inside the window stack a multiplier.
      let mult = 1;
      if (game.mode.id === 'chain') {
        round.chain = round.chainLeft > 0 ? round.chain + 1 : 1;
        round.chainLeft = CHAIN_WINDOW_SECONDS;
        mult = Math.min(5, round.chain);
      }
      const gained = (100 + game.streak * 15) * mult;
      game.score += gained;
      if (remaining(game) === 0) return { ...finishRound(game, true, gained), spot, mult };
      // Boss phase 2: at half found the keeper deepens the dusk — the
      // clock drains half again as fast from here on.
      let phaseUp = false;
      if (round.boss && round.phase === 1 && round.found.size >= round.active.length / 2) {
        round.phase = 2; phaseUp = true;
      }
      return { type: 'found', change, spot, gained, mult, left: remaining(game), phaseUp };
    }
  }
  // False-dusk decoy: it really did change — but dusk does that for free.
  for (const decoy of round.scene.decoys) {
    if (hit(x, y, decoySpot(round.scene, decoy))) {
      round.wrong += 1;
      game.stats.decoysHit += 1;
      game.streak = 0; round.chain = 0; round.chainLeft = 0;
      const penalty = game.mode.id === 'zen' ? 0
        : round.boss ? BOSS_DECOY_PENALTY : DECOY_PENALTY_SECONDS;
      if (penalty) {
        if (round.timeLeft !== null) round.timeLeft = Math.max(0, round.timeLeft - penalty);
        round.elapsed += penalty;
      }
      return { type: 'decoy', decoy, penalty };
    }
  }
  round.wrong += 1;
  game.streak = 0; round.chain = 0; round.chainLeft = 0;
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
  round.hintsUsed += 1;
  game.stats.hintsUsed += 1;
  const cost = 40 * round.hintsUsed; // each next hint costs more
  game.score = Math.max(0, game.score - cost);
  round.hintSpot = changeSpot(round.scene, unfound[0]);
  // A hint that only rings a spot is half a hint: name what the day did
  // there and which quadrant, so the player learns the vocabulary.
  const verbs = {
    gone: 'something vanished', recolor: 'something changed colour',
    grow: 'something grew', shrink: 'something shrank',
    shift: 'something moved house', renumber: 'a number changed',
    rotate: 'something tilted', pattern: 'something gained a pattern',
    shadow: 'a shadow stretched', flip: 'something turned around',
    twin: 'something doubled',
  };
  const quad = `${round.hintSpot.y < 0.5 ? 'upper' : 'lower'} ${round.hintSpot.x < 0.5 ? 'left' : 'right'}`;
  return { ...round.hintSpot, kind: unfound[0].kind, verb: verbs[unfound[0].kind], quad, cost };
}
export function nextHintCost(game) {
  return game.round ? 40 * (game.round.hintsUsed + 1) : 40;
}

// Advance clocks. Returns events the UI should announce.
export function tick(game, dt) {
  const round = game.round;
  const events = [];
  if (!round || round.over) return events;
  round.elapsed += dt;
  if (round.timeLeft !== null) {
    round.timeLeft -= dt * (round.boss && round.phase === 2 ? 1.5 : 1);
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
  if (game.mode.id === 'chain' && round.chainLeft > 0) {
    round.chainLeft -= dt;
    if (round.chainLeft <= 0) {
      round.chainLeft = 0;
      if (round.chain > 1) events.push({ type: 'chain-broken', chain: round.chain });
      round.chain = 0;
    }
  }
  if (game.mode.id === 'eclipse') {
    // Dusk deepens to near-night over ~3 minutes; finds buy back light.
    round.darkness = Math.min(0.82, round.elapsed / 220);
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
