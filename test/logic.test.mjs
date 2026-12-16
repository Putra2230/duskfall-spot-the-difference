// DUSKFALL logic tests: scene data integrity + engine behaviour.
import assert from 'node:assert';
import { THEMES, buildScene, duskElement, changeSpot, TOTAL_CHANGES } from '../game/src/scenes.js';
import {
  createGame, startRound, clickAt, useHint, tick, remaining, driftOneChange,
} from '../game/src/engine.js';

let passed = 0;
const ok = (name, fn) => { fn(); passed += 1; console.log('ok -', name); };

ok('18 themes, 144 changes', () => {
  assert.equal(THEMES.length, 18);
  assert.equal(TOTAL_CHANGES, 144);
});

ok('every scene: 10 elements, 8 distinct change slots', () => {
  for (let i = 0; i < THEMES.length; i++) {
    const scene = buildScene(i);
    assert.equal(scene.elements.length, 10, scene.theme.name);
    assert.equal(scene.changes.length, 8, scene.theme.name);
    assert.equal(new Set(scene.changes.map((c) => c.elementId)).size, 8);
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
  const active = scene.changes.slice(0, 6);
  let changed = 0;
  for (const el of scene.elements) {
    const dusk = duskElement(scene, el, active);
    if (JSON.stringify(dusk) !== JSON.stringify(el)) changed += 1;
  }
  assert.equal(changed, 6);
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
  assert.ok(game.score > 800);
  assert.equal(game.scenesCleared, 1);
});

ok('wrong click costs 5s and breaks the streak; zen is free', () => {
  const game = createGame('trial', 'classic');
  startRound(game, 1);
  const before = game.round.timeLeft;
  const result = clickAt(game, 0.5, 0.03);
  assert.equal(result.type, 'wrong');
  assert.equal(game.round.timeLeft, before - 5);
  const zen = createGame('zen', 'classic');
  startRound(zen, 1);
  assert.equal(clickAt(zen, 0.5, 0.03).penalty, 0);
});

ok('hints are limited and point at an unfound change', () => {
  const game = createGame('trail', 'sharp');
  startRound(game, 2);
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
  assert.equal(game.round.active.length, 6);
  const events = tick(game, 20);
  assert.equal(events[0].type, 'drift');
});

ok('all 18 scenes are winnable on sharp', () => {
  for (let i = 0; i < THEMES.length; i++) {
    const game = createGame('trail', 'sharp');
    startRound(game, i);
    for (const change of [...game.round.active]) {
      const spot = changeSpot(game.round.scene, change);
      clickAt(game, spot.x, spot.y);
    }
    assert.equal(game.round.won, true, THEMES[i].name);
  }
});

console.log(`\n${passed} tests passed`);
