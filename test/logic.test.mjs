// DUSKFALL logic tests: scene data integrity + engine behaviour.
import assert from 'node:assert';
import {
  THEMES, buildScene, duskElement, changeSpot, decoySpot, TOTAL_CHANGES, TOTAL_DECOYS,
  CHAPTERS, CHAPTER_SIZE, isBossScene, chapterOf, ENDING,
} from '../game/src/scenes.js';
import { buildCity } from '../game/src/city.js';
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

ok('campaign: 4 chapters of 6, boss closes each, ending written', () => {
  assert.equal(CHAPTERS.length, 4);
  assert.equal(CHAPTER_SIZE * CHAPTERS.length, THEMES.length);
  for (let i = 0; i < 24; i++) assert.equal(isBossScene(i), i % 6 === 5);
  assert.equal(chapterOf(23), 3);
  assert.ok(ENDING.length > 80);
  for (const c of CHAPTERS) assert.ok(c.story.length > 60 && c.keeper.length > 3);
});

ok('boss round: 12 changes, 150s, 1 hint, phase 2 at half, crueller decoy', () => {
  const game = createGame('trail', 'gentle');
  startRound(game, 5);
  assert.equal(game.round.boss, true);
  assert.equal(game.round.active.length, 12);
  assert.equal(game.round.timeLeft, 150);
  assert.equal(game.round.hintsLeft, 1);
  const decoy = game.round.scene.decoys[0];
  const ds = decoySpot(game.round.scene, decoy);
  assert.equal(clickAt(game, ds.x, ds.y).penalty, 12);
  let phaseUp = false;
  for (const change of [...game.round.active].slice(0, 6)) {
    const spot = changeSpot(game.round.scene, change);
    if (clickAt(game, spot.x, spot.y).phaseUp) phaseUp = true;
  }
  assert.equal(phaseUp, true);
  assert.equal(game.round.phase, 2);
  const before = game.round.timeLeft;
  tick(game, 10);
  assert.ok(Math.abs((before - game.round.timeLeft) - 15) < 0.01, 'phase 2 clock drains 1.5x');
});

ok('every district renders 649+ city objects per panel', () => {
  let total = 0;
  for (let i = 0; i < 24; i++) {
    const city = buildCity(i);
    assert.ok(city.objectCount >= 649, `${THEMES[i].name}: ${city.objectCount}`);
    assert.ok(city.people.length >= 28 && city.cars.length >= 7 && city.mid.length >= 8);
    total += city.objectCount;
  }
  assert.ok(total > 17000, `total ${total}`);
});

console.log(`\n${passed} tests passed`);
