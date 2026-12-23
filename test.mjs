// Self-check of the game rules. Run: node test.mjs
import assert from 'node:assert/strict';
import * as L from './src/logic.js';
import { DAY_SEC, PORTS, ISLANDS, CHESTS, BUOYS, MAIN_PORTS } from './src/data.js';

const s = L.newSave();

// start: in open water next to Saltmere, with a first crate nearby
assert.equal(L.solidAt(s.ship.x, s.ship.z), null, 'ship starts in water');
for (const p of PORTS) assert.equal(L.solidAt(L.portGeo(p.id).dock.x, L.portGeo(p.id).dock.z), null, `${p.id} dock is in water`);
for (const i of ISLANDS) if (!i.hidden) assert.equal(L.solidAt(i.x, i.z), 'island', `${i.id} centre is land`);
assert.equal(L.solidAt(-1250, -150), null, 'the cove is open sea until revealed');
L.setCoveOpen(true); assert.equal(L.solidAt(-1250, -150), 'island'); L.setCoveOpen(false);
// islands must not overlap each other
for (const a of ISLANDS) for (const b of ISLANDS) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > (a.r + b.r) * 1.25, `${a.id} and ${b.id} overlap`);
for (const c of CHESTS) assert.equal(L.solidAt(c.x, c.z), null, `chest ${c.id} is in water`);
for (const [x, z] of BUOYS) assert.equal(L.solidAt(x, z), null, 'buoy in water');
assert.equal(s.world.loot.length, 1);

// prices: made-here is cheapest, wanted is dearest, selling more lowers the price
assert.ok(L.quote(s, 'pinecove', 'timber').buy < L.quote(s, 'sunspire', 'timber').sell);
const before = L.quote(s, 'pinecove', 'salt').sell;
L.addCargo(s, 'salt', 12);
const earned = L.sell(s, 'pinecove', 'salt', 12);
assert.ok(earned > 0 && earned < before * 12, 'bulk selling earns less than 12 × first price');
assert.ok(L.quote(s, 'pinecove', 'salt').sell < before, 'price dropped after selling');
s.t += 3 * DAY_SEC;                               // days later the stock has drifted back
assert.equal(L.quote(s, 'pinecove', 'salt').sell, before);
s.t -= 3 * DAY_SEC;

// cargo: slots and timber taking 2
s.cargo = [];
assert.equal(L.addCargo(s, 'timber', 20), 8, 'fishing boat: 16 slots = 8 timber');
assert.equal(L.slotsUsed(s), 16);
assert.equal(L.addCargo(s, 'salt', 1), 0, 'full hold');
s.cargo = [];

// fish spoil after 2 days, the ice hold doubles that
L.addCargo(s, 'sardine', 3, 1);
s.day = 3; assert.equal(L.dropSpoiled(s).length, 1);
L.addCargo(s, 'sardine', 3, 3); s.upgrades.ice = 1; s.day = 6;
assert.equal(L.dropSpoiled(s).length, 0);
s.day = 1; s.upgrades.ice = 0; s.cargo = [];

// hull: 0 HP → emergency repair costs 3 wood and gives 5 HP
s.ship.hp = 3;
L.applyDamage(s, 20, 'island');
assert.ok(L.wrecked(s));
assert.deepEqual(L.emergencyRepair(s), ['needWood', { n: 3 }]);
L.addCargo(s, 'driftwood', 2); L.addCargo(s, 'timber', 1);
assert.equal(L.emergencyRepair(s), null);
assert.equal(s.ship.hp, 5);
assert.equal(L.slotsUsed(s), 0, 'wood used up');
assert.equal(L.repairQuote(s, 'saltmere').cost, 55 * 3);
assert.equal(L.repairQuote(s, 'pinecove').cost, Math.ceil(55 * 1.5), 'shipyard is half price');

// upgrades respect the ship's limits; buying a ship trades the old one in
s.coins = 10000;
assert.equal(L.buyUpgrade(s, 'sails'), null);
assert.deepEqual(L.buyUpgrade(s, 'sails'), ['maxLevel'], 'fishing boat sails max 1');
assert.deepEqual(L.buyUpgrade(s, 'bell'), ['cantCarry']);
assert.deepEqual(L.shipBlock(s, 'schooner'), ['needHonored', { port: 'pinecove' }]);
const coins = s.coins;
assert.equal(L.buyShip(s, 'sloop'), null);
assert.equal(s.coins, coins + 100 - 1200, 'trade-in = 50% of 200 spent on upgrades');
assert.equal(s.upgrades.sails, 0);
assert.equal(s.ship.hp, 100);

// missions: same board for the same day, taken offers disappear, delivery pays
const a = L.offers(s, 'saltmere'), b = L.offers(s, 'saltmere');
assert.deepEqual(a, b);
assert.equal(a.length, 3);
const m = { ...a[0], type: 'delivery', good: 'salt', n: 2, to: 'pinecove', due: 5, reward: 50 };
assert.equal(L.accept(s, m), null);
assert.equal(L.offers(s, 'saltmere').length, 2);
L.addCargo(s, 'salt', 2);
const c0 = s.coins;
assert.equal(L.turnIn(s, 'pinecove').length, 1);
assert.equal(s.coins, c0 + 50);

// clock and save
assert.equal(L.clockText(0), '05:00');
assert.equal(L.clockText(DAY_SEC / 16), '06:00');
assert.equal(L.phase(DAY_SEC * .9), 'night');
assert.deepEqual(L.loadSave(JSON.stringify(s)), s);
assert.equal(L.loadSave('{"v":2}'), null);
assert.equal(L.loadSave('nope'), null);

// loot keeps spawning around the ship, out of view
for (let i = 0; i < 5; i++) L.tendLoot(s, s.ship.x, s.ship.z);
assert.ok(s.world.loot.length >= 2);
for (const l of s.world.loot) assert.equal(L.solidAt(l.x, l.z), null);

// movement: straight sailing has no drift; a turn at speed drifts, and the drift fades
{
  const m = { vx: 0, vz: 0, heading: 0, ang: 0 }, st = { turn: 1.1, accel: 1 }, top = 9;
  for (let i = 0; i < 300; i++) L.stepShip(m, { target: 9, braking: false, dir: 0 }, st, top, 1.6, 1 / 60);
  assert.ok(Math.abs(m.vx) < 1e-9 && m.vz < -8, 'sails north at speed');
  for (let i = 0; i < 60; i++) L.stepShip(m, { target: 9, braking: false, dir: 1 }, st, top, 1.6, 1 / 60);
  const side = h => Math.abs(m.vx * Math.cos(h) + m.vz * Math.sin(h));   // speed across the heading
  const drift = side(m.heading);
  assert.ok(m.heading > .2 && drift > .5, 'turning at speed leaves sideways drift');
  for (let i = 0; i < 180; i++) L.stepShip(m, { target: 9, braking: false, dir: 0 }, st, top, 1.6, 1 / 60);
  assert.ok(side(m.heading) < drift * .1, 'drift fades once the rudder is straight');
  const slow = { vx: 0, vz: 0, heading: 0, ang: 0 };
  L.stepShip(slow, { target: 0, braking: false, dir: 1 }, st, top, 1.6, 1);
  assert.ok(slow.ang <= 2.5 && slow.ang < 1.1 * .65, 'rudder swings over gradually and turns slowly when stopped');
}

// huts buy only their kind of good, sell nothing, and never appear on mission boards
assert.ok(L.quote(s, 'kelp', 'mackerel').sell > L.quote(s, 'saltmere', 'mackerel').sell);
assert.equal(L.canBuyHere('kelp', 'mackerel'), false);
for (const p of MAIN_PORTS) for (const o of L.offers(s, p, 9)) assert.ok(MAIN_PORTS.includes(o.to), `${o.to} is a main port`);

// bottles point at chests in open water; diving needs a bell, deep wrecks a level 3 bell
{
  const t = L.newSave(99);
  for (let i = 0; i < 5; i++) assert.ok(L.makeHunt(t), 'a riddle');
  assert.equal(L.makeHunt(t), null, 'at most 5 riddles at a time');
  for (const h of t.world.hunts) assert.equal(L.solidAt(h.x, h.z), null);
  const spot = L.diveSpots(t).find(x => x.hunt && !x.deep);
  assert.deepEqual(L.openChest(t, spot).why, ['needBell']);
  t.upgrades.bell = 1;
  const c0 = t.coins, r = L.openChest(t, spot);
  assert.ok(r.coins >= 150 && t.coins === c0 + r.coins);
  assert.equal(t.world.hunts.includes(spot.hunt), false, 'looted chest is gone');
  const deep = L.diveSpots(t).find(x => x.deep);
  assert.deepEqual(L.diveBlock(t, deep), ['needDeepBell']);
  const g = L.diveSpots(t).find(x => x.story);
  L.openChest(t, g);
  assert.ok(t.story.flags.grannyChest && L.countOf(t, 'compass') >= 1);
  assert.ok(!L.diveSpots(t).some(x => x.story), 'granny chest only once');
  for (let i = 0; i < 20; i++) L.openMoonChest(t);
  assert.equal(t.cosmetics.owned.length, 11, 'all sail and flag colours unlocked');
}

// old saves gain the new fields
{
  const old = L.newSave(); delete old.cosmetics; delete old.world.hunts; delete old.world.looted;
  const back = L.loadSave(JSON.stringify(old));
  assert.ok(back.cosmetics.owned.length && Array.isArray(back.world.hunts) && Array.isArray(back.world.looted));
}
assert.ok(L.isFullMoon(8) && !L.isFullMoon(9) && L.nextFullMoon(9) === 16);
assert.equal(L.repairPerHp(s, 'cove'), 0, 'repairs at home are free');

// a crate's leftovers stay in it
{
  const c = L.newSave(); c.cargo = []; L.addCargo(c, 'salt', L.shipStats(c).hold - 1, 1);  // one slot left
  const r = L.openCrate(c, { left: { id: 'salt', n: 4 } });
  assert.equal(r.n, 1, 'only one salt fits'); assert.equal(r.want, 4);
}

// only couriers have a time limit, counted from when you accept
{
  const c = L.newSave(); let all = [];
  for (let d = 1; d < 30; d++) all = all.concat(L.offers(c, 'saltmere', d));
  assert.ok(all.every(o => o.type === 'courier' ? o.days >= 2 : !o.days), 'no limits on deliveries or fishing');
  const cour = all.find(o => o.type === 'courier'); c.day = 4;
  L.accept(c, cour); const m = c.missions.active[0];
  assert.equal(m.due, L.now(c) + cour.days * DAY_SEC);
  c.day += cour.days; assert.equal(L.expireMissions(c).length, 0, 'not yet late');
  c.day += 1; assert.equal(L.expireMissions(c).length, 1);
  const free = all.find(o => o.type !== 'courier'); L.accept(c, free); c.day += 50;
  assert.equal(L.expireMissions(c).length, 0, 'no limit never expires');
}

// Lanternhold collides with its decks and walkway, not a big circle around them
{
  const c = { x: -700, z: 80 };
  assert.equal(L.solidAt(c.x, c.z), 'stilts', 'centre deck');
  assert.equal(L.solidAt(c.x, c.z + 30), 'stilts', 'walkway');
  assert.equal(L.solidAt(c.x + 20, c.z), null, 'open water between decks east of the centre');
  assert.equal(L.solidAt(c.x, c.z + 70), null, 'the dock is free water');
  assert.equal(L.solidAt(c.x + 45, c.z - 14), null, 'a few metres past the east deck');
  assert.equal(L.solidAt(c.x - 13, c.z - 5), 'stilts', 'the bridge to the west deck');
  assert.equal(L.solidAt(c.x, c.z - 15), 'stilts', 'the bridge to the north deck');
  assert.equal(L.solidAt(c.x - 20, c.z + 10), null, 'open water between the west and south-west decks');
}

// a partial save gets its missing parts from a fresh game; garbage is refused
{
  const p = L.loadSave(JSON.stringify({ v: 1, day: 3, t: 10, ship: { type: 'sloop', x: 5, z: 6, heading: 0, sail: 0, hp: 90 }, cargo: [] }));
  assert.ok(p && p.world.seen.length && p.captain.perks && p.missions.active && p.cosmetics.owned.length);
  assert.equal(p.ship.type, 'sloop');
  const bare = L.loadSave('{"v":1,"ship":{"type":"sloop"},"cargo":[]}');
  assert.ok(Number.isFinite(bare.ship.x) && bare.day === 1, 'no position or clock: start at Saltmere');
  assert.equal(L.loadSave('{"v":1,"ship":{"type":"sloop","x":"a","z":0},"cargo":[]}'), null, 'a broken position is refused');
  assert.equal(L.loadSave('not json'), null);
}

console.log('all checks passed');
