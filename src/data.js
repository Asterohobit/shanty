// Static game data. All numbers are starting values (see requirements.md).
// World units: 1 unit ≈ 1 m. Map spans roughly -1600..1600 on x and z. North is -z.

export const KNOT = 1.8;            // world units per second per knot
export const DAY_SEC = 960;         // one in-game day = 16 real minutes
export const MAP_EDGE = 1600;

export const GOODS = {
  sardine:   { kind: 'fish',  base: 4,   slots: 1, spoil: 2 },
  mackerel:  { kind: 'fish',  base: 9,   slots: 1, spoil: 2 },
  tuna:      { kind: 'fish',  base: 22,  slots: 2, spoil: 3 },
  glowsquid: { kind: 'fish',  base: 35,  slots: 1, spoil: 1 },
  carp:      { kind: 'fish',  base: 120, slots: 1, spoil: 0 }, // 0 = never
  driftwood: { kind: 'wood',  base: 3,   slots: 1 },
  salt:      { kind: 'trade', base: 6,   slots: 1 },
  grain:     { kind: 'trade', base: 7,   slots: 1 },
  timber:    { kind: 'trade', base: 10,  slots: 2 },
  pottery:   { kind: 'trade', base: 14,  slots: 1 },
  cloth:     { kind: 'trade', base: 18,  slots: 1 },
  oil:       { kind: 'trade', base: 20,  slots: 1 },
  spice:     { kind: 'trade', base: 30,  slots: 1 },
  stone:     { kind: 'trade', base: 8,   slots: 2 },
  pearl:     { kind: 'find',  base: 60,  slots: 1 },
  amber:     { kind: 'find',  base: 80,  slots: 1 },
  compass:   { kind: 'find', base: 90, slots: 1 },
};

// Hand-made islands. shape = radius multipliers going clockwise from north.
// kind sets colours and decoration.
export const ISLANDS = [
  { id: 'saltmere',   x: 0,     z: 600,   r: 110, h: 6,  kind: 'grass',  trees: 14, shape: [1, .9, 1.1, .95, .8, 1, 1.15, .9, 1, .85, 1.05, .95] },
  { id: 'pinecove',   x: 560,   z: 120,   r: 120, h: 9,  kind: 'forest', trees: 60, shape: [.9, 1.1, 1, .8, 1, 1.2, .95, 1, .85, 1.1, 1, .9] },
  { id: 'coralhaven', x: -380,  z: -620,  r: 55,  h: 3,  kind: 'sand',   trees: 8,  shape: [1, .8, 1, 1.1, .9, 1, .8, 1.1, 1, .9] },
  { id: 'mistreach',  x: 150,   z: -1250, r: 200, h: 16, kind: 'snow',   trees: 40, shape: [1, 1.2, .9, 1, .8, .7, 1, 1.1, .9, 1.2, 1, .85, 1, .9] },
  { id: 'sunspire',   x: 1200,  z: -350,  r: 150, h: 12, kind: 'desert', trees: 10, shape: [1, .9, 1.1, 1, .85, .9, 1.1, 1, .8, 1, 1.05, .95] },
  { id: 'whalerock',  x: 300,   z: -150,  r: 34,  h: 14, kind: 'rock',   trees: 0,  shape: [.6, 1, 1.3, 1, .7, .9, 1.4, .8] },
  { id: 'isle-w',     x: -250,  z: 350,   r: 50,  h: 5,  kind: 'forest', trees: 16, shape: [1, .9, 1.1, .8, 1, 1.1, .9, 1] },
  { id: 'palm',       x: -200,  z: -200,  r: 40,  h: 3,  kind: 'sand',   trees: 6,  shape: [1, 1.2, .9, 1, .8, 1.1, 1] },
  { id: 'isle-ne',    x: 700,   z: -700,  r: 70,  h: 6,  kind: 'grass',  trees: 12, shape: [1, .8, 1.1, 1, .9, 1.2, .9, 1] },
  { id: 'isle-far-w', x: -900,  z: -500,  r: 90,  h: 8,  kind: 'forest', trees: 30, shape: [1, 1.1, .9, 1, .8, 1, 1.1, .9, 1] },
  { id: 'isle-se',    x: 900,   z: 520,   r: 60,  h: 5,  kind: 'grass',  trees: 10, shape: [.9, 1, 1.1, 1, .8, 1, 1.1] },
  { id: 'isle-sw',    x: -1100, z: 650,   r: 80,  h: 10, kind: 'rock',   trees: 6,  shape: [1, .8, 1, 1.2, .9, 1, .8, 1.1] },
  { id: 'isle-n',     x: 520,   z: -1000, r: 60,  h: 9,  kind: 'snow',   trees: 8,  shape: [1, 1.1, .8, 1, .9, 1.2, 1] },
  { id: 'isle-nw',    x: -320,  z: -1120, r: 90,  h: 11, kind: 'snow',   trees: 14, shape: [.9, 1, 1.2, 1, .8, 1, 1.1, .9] },
  { id: 'isle-e',     x: 1400,  z: 220,   r: 70,  h: 7,  kind: 'desert', trees: 4,  shape: [1, .9, 1.1, 1, .8, 1.1, 1] },
  // small islands; the ones with a hut are listed in PORTS
  { id: 'kelp',       x: 360,   z: 400,   r: 30,  h: 3,  kind: 'sand',   trees: 3,  shape: [1, .9, 1.1, 1, .85, 1.05] },
  { id: 'birch',      x: -560,  z: -260,  r: 34,  h: 5,  kind: 'forest', trees: 10, shape: [1, 1.1, .9, 1, .85, 1] },
  { id: 'flint',      x: -60,   z: -760,  r: 32,  h: 7,  kind: 'rock',   trees: 2,  shape: [1, .8, 1.1, 1, .9, 1.2, .9] },
  { id: 'heron',      x: -800,  z: 900,   r: 30,  h: 4,  kind: 'grass',  trees: 5,  shape: [1, 1.1, .9, 1, .9, 1.1] },
  { id: 'drift',      x: 1100,  z: 750,   r: 30,  h: 3,  kind: 'sand',   trees: 4,  shape: [.9, 1, 1.1, 1, .9, 1.1] },
  { id: 'quarry',     x: 1350,  z: -1100, r: 35,  h: 9,  kind: 'rock',   trees: 2,  shape: [1, 1.1, .9, 1.2, 1, .8, 1] },
  { id: 'sandbar',    x: 200,   z: 1000,  r: 25,  h: 2,  kind: 'sand',   trees: 3,  shape: [1, 1.3, .8, 1, 1.2, .8] },
  { id: 'frostcap',   x: -1350, z: -900,  r: 40,  h: 8,  kind: 'snow',   trees: 6,  shape: [1, .9, 1.1, 1, .8, 1] },
  { id: 'clover',     x: 650,   z: 850,   r: 22,  h: 3,  kind: 'grass',  trees: 3,  shape: [1, 1.1, .9, 1, 1.1] },
  { id: 'greycrag',   x: -1300, z: 250,   r: 26,  h: 9,  kind: 'rock',   trees: 0,  shape: [.8, 1.1, 1, 1.2, .9, 1] },
  { id: 'gullkey',    x: 400,   z: -500,  r: 20,  h: 2,  kind: 'sand',   trees: 2,  shape: [1, 1.1, .9, 1, 1] },
  // Granny's cove only exists once revealed on a full-moon night (story verse 7)
  { id: 'cove',       x: -1250, z: -150,  r: 70,  h: 7,  kind: 'grass',  trees: 14, hidden: true, shape: [1, .9, 1.1, 1, .8, .9, 1.1, 1, .9] },
];

// Single rocks: [x, z, radius]. Twin rocks south-west of Pinecove are a landmark.
export const ROCKS = [
  [140, 260, 7], [156, 272, 6],
  [-330, -560, 5], [-440, -570, 6], [-450, -680, 5], [-320, -690, 6], [-300, -620, 4], [-460, -630, 4],
  [250, 430, 5], [-480, 140, 6], [820, -150, 7], [-60, -480, 5], [620, -420, 6], [-760, -250, 6],
  [1050, 120, 5], [-950, 250, 7], [380, -820, 6], [-600, -900, 6], [100, -900, 5], [980, -620, 6],
];

const FISH = ['sardine', 'mackerel', 'tuna', 'glowsquid', 'carp'], WOOD = ['driftwood', 'timber'], STONE = ['stone'];

// angle: compass direction (degrees, 0 = north) from the island centre to its harbor.
// Lanternhold stands on stilts in open water, so it gives its dock and centre directly.
export const PORTS = [
  { id: 'saltmere', island: 'saltmere', angle: 30, light: 0xff5544,
    makes: ['salt', 'grain'], wants: ['timber'], parts: ['sails', 'hold'] },
  { id: 'pinecove', island: 'pinecove', angle: 235, light: 0x66ff88,
    makes: ['timber'], wants: ['salt', 'cloth'], parts: ['rudder', 'hull'], shipyard: true },
  { id: 'lanternhold', stilts: { x: -700, z: 80 }, dock: { x: -700, z: 140 }, light: 0xffc060,
    // 18 × 18 m decks around the centre, and a 4 m walkway from z -10 to +50 towards the dock; both are solid
    plats: [[0, 0], [-26, -10], [24, -14], [-14, 24], [20, 20], [0, -30]], walk: { w: 4, z0: -10, z1: 50 },
    // plank bridges, 3 m wide, between decks (by index in plats) or the walkway; from/to lie just inside
    // each end, which is also where townsfolk step on and off. The last link joins the walkway to the
    // centre deck it starts on, so it needs no planks.
    bridges: [
      { a: 0, b: 1, from: [-7, -5], to: [-19, -5] }, { a: 0, b: 2, from: [7, -7], to: [17, -7] },
      { a: 0, b: 3, from: [-7, 7], to: [-7, 17] }, { a: 0, b: 5, from: [0, -7], to: [0, -23] },
      { a: 'walk', b: 4, from: [0, 20], to: [13, 20] }, { a: 0, b: 'walk', from: [0, 7], to: [0, 11], hidden: true },
    ],
    makes: ['oil'], wants: ['mackerel', 'glowsquid', 'spice'], parts: ['lantern'], nightMarket: true },
  { id: 'coralhaven', island: 'coralhaven', angle: 120, light: 0xffffff,
    makes: ['pearl'], wants: ['timber', 'pottery', 'grain', 'stone'], parts: ['bell', 'ice'] },
  { id: 'mistreach', island: 'mistreach', angle: 180, light: 0x88aaff,
    makes: ['cloth', 'stone'], wants: ['spice', 'oil', 'salt'], parts: ['hull'] },
  { id: 'sunspire', island: 'sunspire', angle: 250, light: 0xffaa33,
    makes: ['spice', 'pottery'], wants: ['tuna', 'timber', 'cloth', 'sardine'], parts: ['spyglass', 'net'] },
  // single-house huts that only buy one kind of good
  { id: 'kelp',   island: 'kelp',   angle: 200, hut: 'fish',  makes: [], wants: FISH,  parts: [] },
  { id: 'heron',  island: 'heron',  angle: 60,  hut: 'fish',  makes: [], wants: FISH,  parts: [] },
  { id: 'birch',  island: 'birch',  angle: 110, hut: 'wood',  makes: [], wants: WOOD,  parts: [] },
  { id: 'drift',  island: 'drift',  angle: 300, hut: 'wood',  makes: [], wants: WOOD,  parts: [] },
  { id: 'flint',  island: 'flint',  angle: 160, hut: 'stone', makes: [], wants: STONE, parts: [] },
  { id: 'quarry', island: 'quarry', angle: 240, hut: 'stone', makes: [], wants: STONE, parts: [] },
  // Granny's cove: your home port at the end of the story (free repairs)
  { id: 'cove',   island: 'cove',   angle: 90,  hidden: true, home: true, light: 0xffd98a, makes: [], wants: [], parts: [] },
];
export const MAIN_PORTS = PORTS.filter(p => !p.hut && !p.hidden).map(p => p.id);

// grip: how fast water drag removes sideways drift (higher = less drift)
export const SHIPS = {
  fishingBoat: { price: 0,    speed: 5,   turn: 1.1, grip: 1.6, hp: 60,  hold: 16, repair: 1,
    max: { sails: 1, rudder: 1, hull: 1, hold: 1, ice: 1, lantern: 1, spyglass: 0, net: 3, bell: 0 } },
  sloop:       { price: 1200, speed: 7,   turn: 1.1, grip: 1.3, hp: 100, hold: 28, repair: 1.5,
    max: { sails: 2, rudder: 2, hull: 2, hold: 2, ice: 2, lantern: 2, spyglass: 2, net: 2, bell: 1 } },
  cog:         { price: 3000, speed: 5.5, turn: .6,  grip: .7,  hp: 180, hold: 60, repair: 2,
    max: { sails: 1, rudder: 1, hull: 3, hold: 3, ice: 2, lantern: 2, spyglass: 1, net: 1, bell: 1 } },
  schooner:    { price: 5500, speed: 9,   turn: .85, grip: 1.1, hp: 130, hold: 36, repair: 2.5, needsHonored: 'pinecove',
    max: { sails: 3, rudder: 3, hull: 2, hold: 2, ice: 2, lantern: 3, spyglass: 3, net: 2, bell: 3 } },
};

// coins = cost of level 1, doubling per level. From level 2 on, also good × 4 per level.
export const PARTS = {
  sails:    { coins: 200, good: 'cloth' },
  rudder:   { coins: 150, good: 'timber' },
  hull:     { coins: 200, good: 'timber' },
  hold:     { coins: 150, good: 'timber' },
  ice:      { coins: 250, good: 'salt' },
  lantern:  { coins: 150, good: 'oil' },
  spyglass: { coins: 300, good: 'pottery' },
  net:      { coins: 120, good: 'cloth' },
  bell:     { coins: 900, good: 'timber' },
};

export const PERKS = ['haggler', 'oldSalt', 'luckyHook', 'nightOwl', 'beachcomber', 'silverTongue', 'toughTimbers', 'shantySinger'];

// Fixed sunken chests. The reef chests show their bubbles to anyone sailing by;
// deep wrecks need a level 3 diving bell. Bottles add more chests (S.world.hunts).
export const CHESTS = [
  { id: 'granny', x: -380, z: -525, story: true },
  { id: 'reef-1', x: -470, z: -720 },
  { id: 'reef-2', x: -290, z: -705 },
  { id: 'deep-1', x: 400,  z: 760,  deep: true },
  { id: 'deep-2', x: -1000, z: -1000, deep: true },
  { id: 'deep-3', x: 900,  z: -100, deep: true },
];

// Bell buoys leading north through the fog to Mistreach (verse 5), in order.
export const BUOYS = [[170, -640], [110, -750], [190, -860], [130, -960]];

export const SAILS = { cream: 0xf2ead8, crimson: 0xb5443a, ocean: 0x3f6f9a, forest: 0x4f7a4a, sunset: 0xe8a03a, night: 0x2f3550 };
export const FLAGS = { coral: 0xff6b4a, gold: 0xe8c04a, teal: 0x3fb5a8, violet: 0x8a5ab0, white: 0xf4f0e6 };

// A full moon rises every 8th night.
export const FULL_MOON_EVERY = 8;

// Story steps (texts in i18n.js under story.N). `target` points the compass marker at a port, or at { x, z }.
export const STORY = [
  { verse: 1, done: s => s.flags.sailed },
  { verse: 1, done: s => s.flags.crate },
  { verse: 1, done: s => s.flags.fish },
  { verse: 1, target: 'saltmere', done: s => s.flags.soldFish },
  { verse: 2, target: 'pinecove', done: s => s.flags.pinecoveSalt },
  { verse: 3, target: 'lanternhold', done: s => s.flags.lanternNight },
  { verse: 4, target: 'coralhaven', done: s => s.flags.coralArrive },
  { verse: 4, target: { x: -380, z: -525 }, done: s => s.flags.grannyChest },
  { verse: 5, buoys: true, done: s => (s.flags.bells || 0) >= BUOYS.length },
  { verse: 5, target: 'mistreach', done: s => s.flags.mistreach },
  { verse: 6, target: 'sunspire', done: s => s.flags.raceStart != null },
  { verse: 6, target: 'lanternhold', done: s => s.flags.raceDone },
  { verse: 7, target: { x: -1250, z: -150 }, done: s => s.flags.coveFound },
  { verse: 7, target: 'cove', done: s => s.flags.coveHome },
  { verse: 8, done: () => false },
];
