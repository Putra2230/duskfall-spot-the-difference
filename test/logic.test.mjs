// DUSKFALL logic tests: scene data integrity + engine behaviour.
import assert from 'node:assert';
import {
  THEMES, buildScene, duskElement, changeSpot, decoySpot, TOTAL_CHANGES, TOTAL_DECOYS,
} from '../game/src/scenes.js';
import {
  createGame, startRound, clickAt, useHint, tick, remaining, driftOneChange,
  isUnlocked, nextHintCost,
} from '../game/src/engine.js';

let passed = 0;
const ok = (name, fn) => { fn(); passed += 1; console.log('ok -', name); };

ok('24 themes, 288 changes, 72 decoys', () => {
  assert.equal(THEMES.length, 24);
  assert.equal(TOTAL_CHANGES, 288);
  assert.equal(TOTAL_DECOYS, 72);
});

ok('every scene: 16 elements, 12 distinct changes, 3 decoys, no overlap', () => {
  for (let i = 0; i < THEMES.length; i++) {
    const scene = buildScene(i);
    assert.equal(scene.elements.length, 16, scene.theme.name);
    assert.equal(scene.changes.length, 12, scene.theme.name);
    assert.equal(scene.decoys.length, 3, scene.theme.name);
    const changed = new Set(scene.changes.map((c) => c.elementId));
    assert.equal(changed.size, 12);
    for (const d of scene.decoys) assert.ok(!changed.has(d.elementId), 'decoy overlaps change');
    assert.equal(new Set(scene.changes.map((c) => c.kind)).size, 11, '11 change kinds');
    for (const el of scene.elements) {
      assert.ok(el.x > 0 && el.x < 1 && el.y > 0 && el.y < 1, `${scene.theme.name} bounds`);
    }
  }
});

ok('scenes are deterministic', () => {
  assert.deepEqual(buildScene(3), buildScene(3));
  assert.notDeepEqual(buildScene(3).elements, buildScene(4).elements);
});

ok('dusk edits only the changed elements', () => {
  const scene = buildScene(0);
  const active = scene.changes.slice(0, 8);
  let changed = 0;
  for (const el of scene.elements) {
    const dusk = duskElement(scene, el, active);
    if (JSON.stringify(dusk) !== JSON.stringify(el)) changed += 1;
  }
  assert.equal(changed, 8);
});

ok('clicking every change spot wins the round', () => {
  const game = createGame('trail', 'sharp');
  startRound(game, 0);
  let result;
  for (const change of [...game.round.active]) {
    const spot = changeSpot(game.round.scene, change);
    result = clickAt(game, spot.x, spot.y);
  }
  assert.equal(result.type, 'round-won');
  assert.equal(remaining(game), 0);
  assert.ok(game.score > 1200);
  assert.equal(game.scenesCleared, 1);
});

ok('false-dusk decoy is a trap: -8s, streak broken, no find', () => {
  const game = createGame('trial', 'classic');
  startRound(game, 1);
  const before = game.round.timeLeft;
  const spot = decoySpot(game.round.scene, game.round.scene.decoys[0]);
  const result = clickAt(game, spot.x, spot.y);
  assert.equal(result.type, 'decoy');
  assert.equal(result.penalty, 8);
  assert.equal(game.round.timeLeft, before - 8);
  assert.equal(game.stats.decoysHit, 1);
  assert.equal(remaining(game), 8);
});

ok('wrong click costs 5s; zen is free even on decoys', () => {
  const game = createGame('trial', 'classic');
  startRound(game, 1);
  const before = game.round.timeLeft;
  assert.equal(clickAt(game, 0.5, 0.03).type, 'wrong');
  assert.equal(game.round.timeLeft, before - 5);
  const zen = createGame('zen', 'classic');
  startRound(zen, 1);
  assert.equal(clickAt(zen, 0.5, 0.03).penalty, 0);
  const spot = decoySpot(zen.round.scene, zen.round.scene.decoys[0]);
  assert.equal(clickAt(zen, spot.x, spot.y).penalty, 0);
});

ok('hints are limited, escalate in cost, name verb + quadrant', () => {
  const game = createGame('trail', 'classic');
  startRound(game, 2);
  assert.equal(nextHintCost(game), 40);
  const h1 = useHint(game);
  assert.ok(h1.verb && h1.quad && h1.cost === 40);
  assert.equal(nextHintCost(game), 80);
  assert.ok(useHint(game));
  assert.ok(useHint(game));
  assert.equal(useHint(game), null);
});

ok('time trial ends when the clock does', () => {
  const game = createGame('trial', 'gentle');
  startRound(game, 0);
  const events = tick(game, 91);
  assert.equal(events[0].type, 'round-lost');
  assert.equal(game.finished, true);
});

ok('dusk drift swaps an unfound change for a dormant one', () => {
  const game = createGame('drift', 'classic');
  startRound(game, 5);
  const before = game.round.active.map((c) => c.id);
  const arrived = driftOneChange(game);
  assert.ok(arrived);
  assert.ok(!before.includes(arrived.id));
  assert.equal(game.round.active.length, 8);
  const events = tick(game, 20);
  assert.equal(events[0].type, 'drift');
});

ok('chain dusk stacks a multiplier and breaks after 8s idle', () => {
  const game = createGame('chain', 'classic');
  startRound(game, 0);
  const spots = game.round.active.map((c) => changeSpot(game.round.scene, c));
  assert.equal(clickAt(game, spots[0].x, spots[0].y).mult, 1);
  tick(game, 3);
  assert.equal(clickAt(game, spots[1].x, spots[1].y).mult, 2);
  assert.equal(clickAt(game, spots[2].x, spots[2].y).mult, 3);
  const events = tick(game, 9);
  assert.equal(events[0].type, 'chain-broken');
  assert.equal(clickAt(game, spots[3].x, spots[3].y).mult, 1);
});

ok('eclipse darkness deepens with elapsed time', () => {
  const game = createGame('eclipse', 'eclipse');
  startRound(game, 0);
  assert.equal(game.round.active.length, 12);
  tick(game, 110);
  assert.ok(game.round.darkness > 0.4 && game.round.darkness <= 0.82);
  tick(game, 500);
  assert.equal(game.round.darkness, 0.82);
});

ok('trail unlocks in order from stars', () => {
  assert.equal(isUnlocked({}, 0), true);
  assert.equal(isUnlocked({}, 1), false);
  assert.equal(isUnlocked({ 0: 2 }, 1), true);
  assert.equal(isUnlocked({ 0: 2 }, 2), false);
});

ok('all 24 scenes are winnable on total eclipse (12 changes)', () => {
  for (let i = 0; i < THEMES.length; i++) {
    const game = createGame('trail', 'eclipse');
    startRound(game, i);
    for (const change of [...game.round.active]) {
      const spot = changeSpot(game.round.scene, change);
      clickAt(game, spot.x, spot.y);
    }
    assert.equal(game.round.won, true, THEMES[i].name);
  }
});

console.log(`\n${passed} tests passed`);
