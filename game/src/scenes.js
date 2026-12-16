// DUSKFALL scene catalogue: 24 living places, each painted twice —
// once in daylight (left) and once at dusk (right). Every scene carries
// 16 elements, 12 authored "changes" the day made between the two visits
// (288 in all, 11 kinds) plus 3 "false dusk" decoys: things that always
// change at dusk (a lamp kindling, a window warming) and are NOT targets.
// Layouts are seeded, so a scene is identical on every load.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each theme: sky/ground palettes for day and dusk, the element kinds that
// populate it, and a one-line story shown on the trail map.
export const THEMES = [
  { id: 'harbor', name: 'Harbor Dawn', story: 'Boats wake before the town does.',
    day: ['#bfe3f2', '#eaf6fb', '#7fb6c9', '#5d8fa3'], dusk: ['#3b3a6b', '#e88ca0', '#4a4e7a', '#33365e'],
    kinds: ['boat', 'boat', 'gull', 'gull', 'lamp', 'crate', 'buoy', 'house', 'cloud', 'cat'] },
  { id: 'market', name: 'Market Street', story: 'Stalls open, awnings up, cats on crates.',
    day: ['#fdeec9', '#fff7e0', '#e8c39a', '#c99b6d'], dusk: ['#4a3566', '#f2a65a', '#6b4a5e', '#4e3450'],
    kinds: ['house', 'house', 'stall', 'stall', 'lamp', 'cat', 'crate', 'sign', 'bird', 'flower'] },
  { id: 'camp', name: 'Forest Camp', story: 'A fire, two tents, and pine shade.',
    day: ['#cdeedd', '#f2fbf0', '#8fbf8a', '#5e8f5a'], dusk: ['#24304d', '#7a6ba5', '#33475e', '#22303f'],
    kinds: ['pine', 'pine', 'pine', 'tent', 'tent', 'fire', 'cat', 'bird', 'mushroom', 'cloud'] },
  { id: 'lighthouse', name: 'Lighthouse Point', story: 'The beam sweeps; the gulls argue.',
    day: ['#c4e6f5', '#eef9ff', '#8fc3d9', '#6393ad'], dusk: ['#2e2a55', '#d97b8f', '#3d4470', '#2b2f52'],
    kinds: ['lighthouse', 'boat', 'gull', 'gull', 'rock', 'lamp', 'house', 'buoy', 'cloud', 'cat'] },
  { id: 'station', name: 'Train Station', story: 'One train, twelve pigeons, no hurry.',
    day: ['#e8e4f5', '#faf7ff', '#b9b3d9', '#8d86b8'], dusk: ['#3a2f5e', '#e08e6d', '#54456e', '#3c3157'],
    kinds: ['train', 'sign', 'lamp', 'lamp', 'bird', 'bird', 'crate', 'house', 'clock', 'cat'] },
  { id: 'rooftop', name: 'Rooftop Garden', story: 'Tomatoes above the traffic.',
    day: ['#d8f0e8', '#f4fff8', '#a8cbb0', '#7ba382'], dusk: ['#43305e', '#ef9a8a', '#5e4a66', '#44354f'],
    kinds: ['house', 'house', 'flower', 'flower', 'flower', 'cat', 'bird', 'lamp', 'crate', 'cloud'] },
  { id: 'beach', name: 'Beach Umbrellas', story: 'Stripes, buckets, and one brave crab.',
    day: ['#bdeef5', '#fff6d8', '#f2dd9b', '#e0c47a'], dusk: ['#4a3a6e', '#f79d84', '#c98a7a', '#9a6a72'],
    kinds: ['umbrella', 'umbrella', 'umbrella', 'boat', 'gull', 'crab', 'bucket', 'palm', 'cloud', 'starfish'] },
  { id: 'cabin', name: 'Snow Cabin', story: 'Smoke curls; the woodpile shrinks.',
    day: ['#dceefb', '#ffffff', '#eef4fa', '#c9d9e8'], dusk: ['#2c3358', '#8a7bb8', '#4a5480', '#333c63'],
    kinds: ['house', 'pine', 'pine', 'snowman', 'lamp', 'cat', 'bird', 'crate', 'cloud', 'sign'] },
  { id: 'oasis', name: 'Desert Oasis', story: 'Palms, still water, a patient camel.',
    day: ['#fde8c4', '#fff4dc', '#f0cf96', '#d9ae6b'], dusk: ['#5e3358', '#f28c6d', '#b87a63', '#8a5a55'],
    kinds: ['palm', 'palm', 'palm', 'tent', 'camel', 'lamp', 'rock', 'bird', 'cloud', 'flower'] },
  { id: 'park', name: 'City Park', story: 'Benches, ducks, and a very round tree.',
    day: ['#d2f0d8', '#f6fff2', '#9ccb92', '#6fa364'], dusk: ['#37406b', '#e8957a', '#4f5a63', '#39454e'],
    kinds: ['tree', 'tree', 'bench', 'duck', 'duck', 'lamp', 'flower', 'cat', 'bird', 'cloud'] },
  { id: 'farm', name: 'Farmyard', story: 'The barn is red; the hens are in charge.',
    day: ['#cfeef7', '#fffbe8', '#b5d98a', '#87b45e'], dusk: ['#46355f', '#f0a06a', '#7a6a52', '#584a42'],
    kinds: ['barn', 'hen', 'hen', 'hen', 'tree', 'crate', 'cat', 'flower', 'cloud', 'sign'] },
  { id: 'pier', name: 'Fishing Pier', story: 'Rods, buckets, and yesterday’s fish.',
    day: ['#c2e8f2', '#f0fbff', '#7db8cc', '#578aa0'], dusk: ['#33305e', '#e58aa5', '#454e78', '#30365c'],
    kinds: ['boat', 'lamp', 'lamp', 'bucket', 'fish', 'gull', 'crate', 'sign', 'cat', 'buoy'] },
  { id: 'lake', name: 'Mountain Lake', story: 'Peaks double themselves in the water.',
    day: ['#cfe9f7', '#f2fbff', '#93c4d9', '#6799b3'], dusk: ['#2f2c58', '#d98a9a', '#40486e', '#2c3254'],
    kinds: ['mountain', 'mountain', 'pine', 'pine', 'boat', 'duck', 'tent', 'bird', 'cloud', 'rock'] },
  { id: 'fair', name: 'Night Fair', story: 'The wheel turns; somebody wins a duck.',
    day: ['#f5e0f0', '#fff2fa', '#d9a8c9', '#b37fa3'], dusk: ['#2c2450', '#b86ba5', '#4a3a66', '#342a52'],
    kinds: ['wheel', 'stall', 'stall', 'lamp', 'lamp', 'balloon', 'balloon', 'cat', 'sign', 'bird'] },
  { id: 'vineyard', name: 'Vineyard Rows', story: 'Vines in lines, barrels in wait.',
    day: ['#e6f2cf', '#fcfff0', '#b3cc7d', '#86a355'], dusk: ['#4d3055', '#e88a6d', '#6e5a4a', '#50403c'],
    kinds: ['vine', 'vine', 'vine', 'barrel', 'barrel', 'house', 'cat', 'bird', 'flower', 'cloud'] },
  { id: 'canal', name: 'Canal Boats', story: 'Slow water, bright doors, one bicycle.',
    day: ['#d5ecf5', '#f4fcff', '#8fbcc9', '#64919f'], dusk: ['#38335f', '#e59a7a', '#4c5270', '#363b58'],
    kinds: ['boat', 'boat', 'house', 'house', 'lamp', 'bike', 'duck', 'cat', 'flower', 'sign'] },
  { id: 'observatory', name: 'Observatory Hill', story: 'A dome, a telescope, first stars.',
    day: ['#dfe6f7', '#f7faff', '#aab8d9', '#7d8db3'], dusk: ['#1f2348', '#6a5a9e', '#333a5e', '#252a4a'],
    kinds: ['dome', 'pine', 'pine', 'lamp', 'cat', 'bird', 'rock', 'sign', 'cloud', 'star'] },
  { id: 'bakery', name: 'Bakery Lane', story: 'Warm windows and a queue of cats.',
    day: ['#fdeeda', '#fff8ec', '#e5bd94', '#c29468'], dusk: ['#4a2f52', '#f29a6d', '#6b4a52', '#4e3644'],
    kinds: ['house', 'house', 'stall', 'sign', 'lamp', 'cat', 'cat', 'crate', 'flower', 'bird'] },
  { id: 'windmill', name: 'Windmill Fields', story: 'Sails turn; tulips argue about colour.',
    day: ['#d8f0f7', '#fffbe8', '#a9d18a', '#74a854'], dusk: ['#40335f', '#f09a7a', '#5e5a52', '#423e42'],
    kinds: ['windmill', 'house', 'flower', 'flower', 'flower', 'bike', 'cat', 'bird', 'cloud', 'sign'] },
  { id: 'bridge', name: 'River Bridge', story: 'Ducks commute under the arches.',
    day: ['#cdeaf5', '#f2fbff', '#7fb8cc', '#55879e'], dusk: ['#33305e', '#e58aa5', '#454e78', '#30365c'],
    kinds: ['bridge', 'boat', 'duck', 'duck', 'lamp', 'lamp', 'bike', 'gull', 'cat', 'buoy'] },
  { id: 'greenhouse', name: 'Glass Greenhouse', story: 'Orchids, mist, and one smug fox.',
    day: ['#dcf5e3', '#f6fff4', '#9ccb92', '#6fa364'], dusk: ['#2c3a52', '#8ab8a5', '#3d5248', '#2c3f38'],
    kinds: ['dome', 'flower', 'flower', 'mushroom', 'fox', 'beehive', 'cat', 'bird', 'crate', 'lamp'] },
  { id: 'fountain', name: 'Fountain Square', story: 'Pigeons bathe; kites negotiate.',
    day: ['#d5ecf7', '#fff8ec', '#c9b8a3', '#a08a6d'], dusk: ['#3a2f5e', '#e08e6d', '#5e4a52', '#44354a'],
    kinds: ['fountain', 'bench', 'bench', 'kite', 'bird', 'bird', 'lamp', 'cat', 'flower', 'sign'] },
  { id: 'harvest', name: 'Harvest Field', story: 'The scarecrow supervises the hens.',
    day: ['#fdeec9', '#fffbe8', '#e8c96a', '#c49a3d'], dusk: ['#4d3055', '#f28c6d', '#8a6a4a', '#5e4638'],
    kinds: ['scarecrow', 'barn', 'hen', 'hen', 'beehive', 'tree', 'crate', 'cat', 'cloud', 'sign'] },
  { id: 'owlwood', name: 'Owlwood Hollow', story: 'Day shift sleeps; night shift clocks in.',
    day: ['#d2ecd8', '#f2fbf0', '#7fae7a', '#527a4e'], dusk: ['#1f2a48', '#6a5a9e', '#2e4038', '#1f3028'],
    kinds: ['owl', 'pine', 'pine', 'pine', 'fox', 'mushroom', 'mushroom', 'fire', 'cat', 'star'] },
];

// Ambience per theme: weather particles + whether the ground band is water
// (elements reflect in it). Everything else gets drifting petals/pollen.
export const AMBIENCE = {
  harbor: ['rain', 1], lighthouse: ['rain', 1], pier: ['rain', 1], bridge: ['rain', 1],
  lake: ['mist', 1], canal: ['mist', 1], beach: ['petals', 1], oasis: ['petals', 1],
  cabin: ['snow', 0], camp: ['fireflies', 0], owlwood: ['fireflies', 0],
  observatory: ['fireflies', 0], fair: ['fireflies', 0], greenhouse: ['mist', 0],
  fountain: ['petals', 1], park: ['petals', 0], rooftop: ['petals', 0],
};

const ACCENTS = ['#e4572e', '#2e86ab', '#f2b134', '#7fb069', '#bc4b8c', '#4a6fa5', '#d64550', '#2a9d8f'];

// Build one scene: placed elements plus its 8 change slots. A change names
// the element it alters and how, so the dusk panel is the day panel with
// exactly those edits — plus decoys that always happen at dusk.
export const CHANGE_KINDS = ['gone', 'recolor', 'grow', 'shift', 'rotate', 'pattern',
  'shadow', 'recolor', 'shrink', 'renumber', 'flip', 'twin'];
const EXTRA_KINDS = ['flower', 'bird', 'cat', 'lamp', 'crate', 'rock', 'mushroom', 'sign', 'cloud', 'star'];
const SKY_KINDS = new Set(['cloud', 'gull', 'bird', 'star', 'kite', 'balloon']);
const TALL_KINDS = new Set(['mountain', 'lighthouse', 'wheel', 'dome', 'windmill', 'bridge', 'fountain']);

export function buildScene(themeIndex) {
  const theme = THEMES[themeIndex % THEMES.length];
  const rnd = mulberry32(1000 + themeIndex * 7919);
  const extra = [...EXTRA_KINDS].sort(() => rnd() - 0.5).slice(0, 6);
  const kinds = [...theme.kinds, ...extra];
  const elements = kinds.map((kind, i) => {
    const slot = i / kinds.length;
    return {
      id: i, kind,
      x: 0.05 + slot * 0.90 + (rnd() - 0.5) * 0.04,
      y: SKY_KINDS.has(kind) ? 0.09 + rnd() * 0.24
        : TALL_KINDS.has(kind) ? 0.52
          : 0.58 + rnd() * 0.30,
      s: 0.72 + rnd() * 0.5,
      c: ACCENTS[Math.floor(rnd() * ACCENTS.length)],
      flip: rnd() < 0.5 ? -1 : 1,
      n: 1 + Math.floor(rnd() * 9),
      phase: rnd() * Math.PI * 2,
      rot: 0, pattern: 0, shadow: 1, twin: 0,
    };
  });
  const order = elements.map((e) => e.id).sort(() => rnd() - 0.5);
  const changes = order.slice(0, 12).map((elementId, i) => ({
    id: i, elementId, kind: CHANGE_KINDS[i],
    alt: ACCENTS[Math.floor(rnd() * ACCENTS.length)],
    dx: (rnd() < 0.5 ? -1 : 1) * (0.05 + rnd() * 0.04),
  }));
  // False-dusk decoys: the 3 untouched elements nearest the lamps/windows
  // "change" at dusk for free — clicking one is a trap, never a find.
  const decoys = order.slice(12, 15).map((elementId, i) => ({
    id: i, elementId, kind: ['kindle', 'warm', 'wake'][i],
  }));
  const [weather, water] = AMBIENCE[theme.id] || ['petals', 0];
  return { theme, index: themeIndex % THEMES.length, elements, changes, decoys, weather, water: !!water };
}

export const SCENE_COUNT = THEMES.length;
export const TOTAL_CHANGES = THEMES.length * 12;
export const TOTAL_DECOYS = THEMES.length * 3;

// Campaign: the 24 districts form 4 chapters of 6. Mira, the city's last
// lamplighter, walks each district by day and again at dusk, hunting what
// the day changed before the false dusk swallows it. The last district of
// every chapter is a BOSS: all 12 changes, a tight clock, crueller traps,
// and a second phase halfway through.
export const CHAPTERS = [
  { name: 'Chapter I — The Waking Harbor', keeper: 'The Harbor Warden',
    story: 'Mira lights her first lamp at Harbor Dawn. By dusk the boats have '
      + 'moved, the gulls have lied, and the Warden is hiding changes in the crowd.' },
  { name: 'Chapter II — Streets of Small Hours', keeper: 'The Stationmaster',
    story: 'Inland now: stations, rooftops, beaches and snow. The Stationmaster '
      + 'runs his trains on false dusk and dares Mira to spot the real changes.' },
  { name: 'Chapter III — The Festival Quarter', keeper: 'The Fairground Queen',
    story: 'Wheels, vines, canals and telescopes. The Queen seeds her fair with '
      + 'traps that glow like answers — every lamp a little lie.' },
  { name: 'Chapter IV — Where the Owls Clock In', keeper: 'The Owlwood Keeper',
    story: 'Windmills to Owlwood Hollow. The Keeper has saved the densest streets '
      + 'for last; clear him and the whole city sleeps honest.' },
];
export const CHAPTER_SIZE = 6;
export const chapterOf = (sceneIndex) => Math.floor(sceneIndex / CHAPTER_SIZE);
export const isBossScene = (sceneIndex) => sceneIndex % CHAPTER_SIZE === CHAPTER_SIZE - 1;
export const ENDING = 'The last lamp is lit. Twenty-four districts, four keepers, '
  + 'and a city that finally looks the same at dusk as it did by day — except '
  + 'for the things Mira chose to remember. The owls clock in. Duskfall ends.';

// The dusk version of an element after its change (or null when it is gone).
export function duskElement(scene, element, activeChanges) {
  const change = activeChanges.find((c) => c.elementId === element.id);
  if (!change) return element;
  if (change.kind === 'gone') return null;
  const copy = { ...element };
  if (change.kind === 'recolor') copy.c = change.alt === element.c ? '#22223b' : change.alt;
  if (change.kind === 'grow') copy.s = element.s * 1.45;
  if (change.kind === 'shrink') copy.s = element.s * 0.55;
  if (change.kind === 'shift') copy.x = Math.min(0.95, Math.max(0.05, element.x + change.dx));
  if (change.kind === 'renumber') copy.n = element.n % 9 + 1;
  if (change.kind === 'rotate') copy.rot = 0.55;
  if (change.kind === 'pattern') copy.pattern = 1;
  if (change.kind === 'shadow') copy.shadow = 2.6;
  if (change.kind === 'flip') copy.flip = -element.flip;
  if (change.kind === 'twin') copy.twin = 1;
  return copy;
}

// A decoy's dusk form: kindled (glow ring), warmed (amber wash) or woken
// (eyes/star). Visible, tempting, and worth nothing.
export function decoyElement(scene, element, decoys) {
  const decoy = decoys.find((d) => d.elementId === element.id);
  if (!decoy) return element;
  return { ...element, decoy: decoy.kind };
}

export function decoySpot(scene, decoy) {
  const el = scene.elements[decoy.elementId];
  return { x: el.x, y: el.y, r: 0.07 * el.s + 0.018 };
}

// Where a change is clicked: the element's spot in either panel.
export function changeSpot(scene, change) {
  const el = scene.elements[change.elementId];
  const dusk = duskElement(scene, el, [change]);
  return { x: dusk ? (el.x + dusk.x) / 2 : el.x, y: el.y, r: 0.075 * el.s + 0.02 };
}
