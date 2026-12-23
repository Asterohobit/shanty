// Pure game rules: no DOM, no three.js. Refusals are returned as [i18nKey, params].
// Everything here works on the plain save object,
// so it can be tested with node (see test.mjs).
import { GOODS, ISLANDS, ROCKS, PORTS, SHIPS, PARTS, DAY_SEC, STORY, MAIN_PORTS, CHESTS, SAILS, FLAGS, FULL_MOON_EVERY } from './data.js';

export const SAVE_KEY = 'shanty.save.v1';
const TARGET = 40;                 // target stock of every good in every port
const HOUR = DAY_SEC / 24;         // one in-game hour in real seconds

// ---------- random ----------
export function rand(save) {       // mulberry32 on save.rng, so loot rolls survive reloads
  let t = (save.rng = (save.rng + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function seeded(...parts) { // throwaway generator from a seed, e.g. for mission boards
  let h = 2166136261;
  for (const c of parts.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const st = { rng: h >>> 0 };
  return () => rand(st);
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));

// ---------- geometry ----------
export function islandPoly(isl, grow = 0) {
  const n = isl.shape.length;
  return isl.shape.map((m, i) => {
    const a = i / n * Math.PI * 2, rr = isl.r * m + grow;
    return [isl.x + Math.sin(a) * rr, isl.z - Math.cos(a) * rr];
  });
}
export function inPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
const polys = ISLANDS.map(i => islandPoly(i));
const padded = ISLANDS.map(i => islandPoly(i, 6));
export const island = id => ISLANDS.find(i => i.id === id);
export const port = id => PORTS.find(p => p.id === id);

function coastRadius(isl, a) {
  const poly = polys[ISLANDS.indexOf(isl)];
  let r = 0;
  while (r < isl.r * 2 && inPoly(isl.x + Math.sin(a) * r, isl.z - Math.cos(a) * r, poly)) r += 1;
  return r;
}
const portCache = {};
export function portGeo(id) {           // { dock, village, dir } for a port
  if (portCache[id]) return portCache[id];
  const p = port(id);
  if (p.stilts) return (portCache[id] = { dock: p.dock, village: p.stilts, dir: 0, coast: p.stilts });
  const isl = island(p.island), a = p.angle * Math.PI / 180, rc = coastRadius(isl, a);
  const at = d => ({ x: isl.x + Math.sin(a) * d, z: isl.z - Math.cos(a) * d });
  return (portCache[id] = { dock: at(rc + 14), coast: at(rc - 2), village: at(rc * .5), dir: a });
}

// Granny's cove is not part of the world until it has been revealed.
let coveOpen = false;
export const setCoveOpen = b => { coveOpen = !!b; };
const exists = isl => !isl.hidden || coveOpen;

// What solid thing is at (x, z)? `pad` keeps the hull a few metres off the coast.
export function solidAt(x, z, pad = true) {
  const set = pad ? padded : polys;
  for (let i = 0; i < ISLANDS.length; i++) {
    const isl = ISLANDS[i];
    if (!exists(isl)) continue;
    if (Math.abs(x - isl.x) < isl.r * 1.6 && Math.abs(z - isl.z) < isl.r * 1.6 && inPoly(x, z, set[i])) return 'island';
  }
  for (const [rx, rz, rr] of ROCKS) if (Math.hypot(x - rx, z - rz) < rr + (pad ? 3 : 0)) return 'rock';
  const lh = port('lanternhold'), dx = x - lh.stilts.x, dz = z - lh.stilts.z, m = pad ? 2 : 0;
  if (Math.abs(dx) < 60 && Math.abs(dz) < 60) {   // only the decks and the walkway you can see
    if (lh.plats.some(([px, pz]) => Math.abs(dx - px) < 9 + m && Math.abs(dz - pz) < 9 + m)) return 'stilts';
    if (Math.abs(dx) < lh.walk.w / 2 + m && dz > lh.walk.z0 - m && dz < lh.walk.z1 + m) return 'stilts';
    for (const b of lh.bridges) {
      if (b.hidden) continue;
      const [ax, az] = b.from, ex = b.to[0] - ax, ez = b.to[1] - az, k = Math.max(0, Math.min(1, ((dx - ax) * ex + (dz - az) * ez) / (ex * ex + ez * ez)));
      if (Math.hypot(dx - ax - ex * k, dz - az - ez * k) < 1.5 + m) return 'stilts';
    }
  }
  return null;
}
export function coastDistance(x, z) {   // rough distance to the nearest coast (for shallows, driftwood, fish)
  let d = Infinity;
  for (const isl of ISLANDS) if (exists(isl)) d = Math.min(d, Math.hypot(x - isl.x, z - isl.z) - isl.r);
  return d;
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------- time ----------
export const now = s => (s.day - 1) * DAY_SEC + s.t;
export function phase(t) {             // t = seconds into the day
  const f = t / DAY_SEC;
  return f < 1 / 16 ? 'dawn' : f < 10 / 16 ? 'day' : f < 11 / 16 ? 'dusk' : 'night';
}
export function darkness(t) {          // 0 = full day, 1 = full night
  const f = t / DAY_SEC;
  if (f < 1 / 16) return 1 - f * 16;
  if (f < 10 / 16) return 0;
  if (f < 11 / 16) return (f - 10 / 16) * 16;
  return 1;
}
export function clockText(t) {
  const f = t / DAY_SEC;
  // dawn 5–6, day 6–18, dusk 18–19, night 19–5
  const h = f < 1 / 16 ? 5 + f * 16 : f < 10 / 16 ? 6 + (f - 1 / 16) * 16 / 9 * 12
    : f < 11 / 16 ? 18 + (f - 10 / 16) * 16 : 19 + (f - 11 / 16) * 16 / 5 * 10;
  const m = Math.floor((h % 24) * 60);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

// ---------- ship ----------
const SAIL = [0, .15, .3, .5], RUD = [0, .2, .4, .6], HULL = [0, .3, .6, 1], HOLD = [0, .25, .5, .8];
export function shipStats(s) {
  const b = SHIPS[s.ship.type], u = s.upgrades, perk = p => s.captain.perks.includes(p);
  return {
    speed: b.speed * (1 + SAIL[u.sails]),
    turn: b.turn * (1 + RUD[u.rudder]),
    hp: Math.round(b.hp * (1 + HULL[u.hull])),
    hold: Math.round(b.hold * (1 + HOLD[u.hold])),
    lantern: [25, 60, 100, 160][u.lantern] * (perk('nightOwl') ? 1.3 : 1),
    spyglass: [150, 250, 400, 400][u.spyglass],
    netZone: [.14, .2, .26, .3][u.net],
    tuna: u.net >= 2,
    accel: perk('shantySinger') ? 1.5 : 1,
  };
}
// Ship movement with momentum. m = { vx, vz, heading, ang } (velocity, heading, turn rate), mutated.
// in = { target: wanted forward speed, braking, dir: rudder -1..1 }, top = top speed, grip = SHIPS[type].grip.
// The velocity is split into forward and sideways parts: thrust and drag act on the forward part,
// water drag slowly eats the sideways part, so the ship drifts through turns.
export function stepShip(m, inp, st, top, grip, dt) {
  const fx = Math.sin(m.heading), fz = -Math.cos(m.heading);
  let fwd = m.vx * fx + m.vz * fz;
  let lx = m.vx - fwd * fx, lz = m.vz - fwd * fz;
  const rate = inp.target > fwd ? 2.2 * st.accel : inp.braking ? 9 : 2.5;
  fwd = inp.target > fwd ? Math.min(inp.target, fwd + rate * dt) : Math.max(inp.target, fwd - rate * dt);
  const k = Math.exp(-grip * dt);
  lx *= k; lz *= k;
  // the rudder needs water flowing past it, and takes a moment to swing over
  const maxTurn = st.turn * .65 * (.35 + .65 * Math.min(1, Math.abs(fwd) / Math.max(top, 1)));
  const want = inp.dir * maxTurn, d = want - m.ang, step = 2.5 * dt;
  m.ang += Math.max(-step, Math.min(step, d));
  fwd -= fwd * .12 * Math.abs(m.ang) * dt;           // a hard turn bleeds some speed
  m.heading = (m.heading + m.ang * dt) % (Math.PI * 2);
  // the velocity keeps its old direction; the new heading turns it into drift next step
  m.vx = fwd * fx + lx; m.vz = fwd * fz + lz;
}

export function damageFromSpeed(knots) {
  return knots < 1.2 ? 0 : Math.max(5, Math.min(20, Math.round(knots * 3)));
}
export function applyDamage(s, dmg, solid) {
  if (s.upgrades.hull >= 2 && solid === 'rock') dmg = Math.ceil(dmg / 2);
  s.ship.hp = Math.max(0, s.ship.hp - dmg);
  let broke = false;
  if (countOf(s, 'pottery') && rand(s) < .1) { removeCargo(s, 'pottery', 1); broke = true; }
  return { dmg, broke };
}
export const wrecked = s => s.ship.hp <= 0;

export function emergencyRepair(s) {   // only at 0 HP: 3 wood (2 with Tough timbers) → 5 HP
  if (!wrecked(s)) return ['notBroken'];
  const need = s.captain.perks.includes('toughTimbers') ? 2 : 3;
  if (countOf(s, 'driftwood') + countOf(s, 'timber') < need) return ['needWood', { n: need }];
  const d = removeCargo(s, 'driftwood', need);
  removeCargo(s, 'timber', need - d);
  s.ship.hp = 5;
  return null;
}
export function repairPerHp(s, portId) {
  if (port(portId).home) return 0;
  return 3 * SHIPS[s.ship.type].repair * (port(portId).shipyard ? .5 : 1) * (s.captain.perks.includes('toughTimbers') ? .5 : 1);
}
export function repairQuote(s, portId) {
  const missing = shipStats(s).hp - s.ship.hp;
  return { missing, cost: Math.ceil(missing * repairPerHp(s, portId)) };
}
export function repair(s, portId) {
  const per = repairPerHp(s, portId);
  const hp = Math.min(shipStats(s).hp - s.ship.hp, per ? Math.floor(s.coins / per) : Infinity);
  const cost = Math.ceil(hp * per);
  s.ship.hp += hp; s.coins -= cost;
  return hp;
}

// ---------- upgrades & ships ----------
export function upgradeCost(partId, level) {
  const p = PARTS[partId];
  return { coins: p.coins * 2 ** (level - 1), good: level >= 2 ? p.good : null, n: level >= 2 ? 4 * level : 0 };
}
export function upgradeBlock(s, partId) {  // why an upgrade can't be bought, or null
  const lvl = s.upgrades[partId], max = SHIPS[s.ship.type].max[partId];
  if (lvl >= max) return [max ? 'maxLevel' : 'cantCarry'];
  const c = upgradeCost(partId, lvl + 1);
  if (s.coins < c.coins) return ['noCoins'];
  if (c.good && countOf(s, c.good) < c.n) return ['needGood', { n: c.n, good: c.good }];
  return null;
}
export function buyUpgrade(s, partId) {
  const why = upgradeBlock(s, partId);
  if (why) return why;
  const before = shipStats(s).hp;
  const c = upgradeCost(partId, s.upgrades[partId] + 1);
  s.coins -= c.coins; s.upgradeSpend += c.coins;
  if (c.good) removeCargo(s, c.good, c.n);
  s.upgrades[partId]++;
  s.ship.hp += shipStats(s).hp - before;   // new plating comes intact
  return null;
}
export const tradeIn = s => Math.floor(SHIPS[s.ship.type].price * .5 + s.upgradeSpend * .5);
export function shipBlock(s, type) {
  const b = SHIPS[type];
  if (type === s.ship.type) return ['currentShip'];
  if (b.needsHonored && (s.rep[b.needsHonored] || 0) < 70) return ['needHonored', { port: b.needsHonored }];
  if (s.coins + tradeIn(s) < b.price) return ['noCoins'];
  if (slotsUsed(s) > b.hold) return ['cargoFit'];
  return null;
}
export function buyShip(s, type) {
  const why = shipBlock(s, type);
  if (why) return why;
  s.coins += tradeIn(s) - SHIPS[type].price;
  s.ship.type = type;
  for (const k in s.upgrades) s.upgrades[k] = 0;
  s.upgradeSpend = 0;
  s.ship.hp = shipStats(s).hp;
  return null;
}

// ---------- cargo ----------
export const slotsUsed = s => s.cargo.reduce((a, c) => a + c.n * GOODS[c.id].slots, 0);
export const countOf = (s, id) => s.cargo.reduce((a, c) => a + (c.id === id ? c.n : 0), 0);
export function addCargo(s, id, n, day) {     // returns how many fit
  const fit = Math.min(n, Math.floor((shipStats(s).hold - slotsUsed(s)) / GOODS[id].slots));
  if (fit <= 0) return 0;
  const fish = GOODS[id].kind === 'fish';
  const stack = s.cargo.find(c => c.id === id && (!fish || c.day === day));
  if (stack) stack.n += fit; else s.cargo.push(fish ? { id, n: fit, day } : { id, n: fit });
  return fit;
}
export function removeCargo(s, id, n) {       // oldest fish first; returns how many were removed
  let left = n;
  for (const c of s.cargo.filter(c => c.id === id).sort((a, b) => (a.day || 0) - (b.day || 0))) {
    const k = Math.min(c.n, left); c.n -= k; left -= k;
    if (!left) break;
  }
  s.cargo = s.cargo.filter(c => c.n > 0);
  return n - left;
}
export function spoilDays(s, id) {
  const g = GOODS[id];
  if (g.kind !== 'fish' || !g.spoil || s.upgrades.ice >= 2) return Infinity;
  return g.spoil * (s.upgrades.ice ? 2 : 1) + (s.captain.perks.includes('oldSalt') ? 1 : 0);
}
export function dropSpoiled(s) {              // called at dawn; returns what was thrown overboard
  const gone = s.cargo.filter(c => c.day && s.day - c.day >= spoilDays(s, c.id));
  s.cargo = s.cargo.filter(c => !gone.includes(c));
  return gone;
}

// ---------- market ----------
export function stockNow(s, portId, goodId) {
  const m = s.markets[portId]?.[goodId];
  if (!m) return TARGET;
  return TARGET + (m.stock - TARGET) * .9 ** ((now(s) - m.at) / HOUR);
}
function setStock(s, portId, goodId, stock) {
  (s.markets[portId] ||= {})[goodId] = { stock: Math.round(stock * 100) / 100, at: Math.round(now(s)) };
}
export function midPrice(portId, goodId, stock) {
  const p = port(portId), g = GOODS[goodId];
  const mod = p.makes.includes(goodId) ? .7 : p.wants.includes(goodId) ? 1.4 : 1;
  return g.base * mod * Math.min(2.5, Math.max(.4, (TARGET / Math.max(stock, 1)) ** .6));
}
export const repTier = r => r >= 70 ? 'honored' : r >= 30 ? 'friend' : 'stranger';
export function quote(s, portId, goodId, stock = stockNow(s, portId, goodId)) {
  const mid = midPrice(portId, goodId, stock);
  const spread = .1 * (s.captain.perks.includes('haggler') ? .9 : 1);
  const r = s.rep[portId] || 0, disc = r >= 70 ? .1 : r >= 30 ? .05 : 0;
  return {
    buy: Math.max(1, Math.round(mid * (1 + spread) * (1 - disc))),
    sell: Math.max(1, Math.round(mid * (1 - spread) * (1 + disc))),
  };
}
export const canBuyHere = (portId, goodId) => port(portId).makes.includes(goodId);
export function sell(s, portId, goodId, n) {
  let stock = stockNow(s, portId, goodId), earned = 0, sold = 0;
  while (sold < n && countOf(s, goodId)) {
    earned += quote(s, portId, goodId, stock).sell;
    removeCargo(s, goodId, 1); stock++; sold++;
  }
  if (!sold) return 0;
  setStock(s, portId, goodId, stock);
  s.coins += earned;
  addRep(s, portId, earned / 80);
  addXp(s, Math.ceil(earned / 10));
  if (GOODS[goodId].kind === 'fish' && portId === 'saltmere') s.story.flags.soldFish = true;
  return earned;
}
export function buy(s, portId, goodId, n) {
  if (!canBuyHere(portId, goodId)) return 0;
  let stock = stockNow(s, portId, goodId), bought = 0;
  while (bought < n) {
    const p = quote(s, portId, goodId, stock).buy;
    if (s.coins < p || !addCargo(s, goodId, 1, s.day)) break;
    s.coins -= p; stock--; bought++;
  }
  if (bought) { setStock(s, portId, goodId, stock); addRep(s, portId, bought / 20); }
  return bought;
}
export function addRep(s, portId, n) {
  const k = s.captain.perks.includes('silverTongue') ? 1.25 : 1;
  s.rep[portId] = Math.max(0, Math.min(100, Math.round(((s.rep[portId] || 0) + n * k) * 10) / 10));
}

// ---------- captain ----------
export const levelFor = xp => Math.min(10, 1 + Math.floor(Math.sqrt(xp / 120)));
export function addXp(s, n) {
  const before = levelFor(s.captain.xp);
  s.captain.xp += n;
  const after = levelFor(s.captain.xp);
  s.captain.pendingPerks += after - before;
  return after > before;
}

// ---------- loot & fishing ----------
const CRATE_GOODS = ['salt', 'grain', 'timber', 'pottery', 'cloth', 'oil', 'driftwood'];
// What doesn't fit stays in the crate: the caller keeps it floating with crate.left = { id, n: want - n }.
export function openCrate(s, crate = {}) { // 60% goods · 25% coins · 10% a bottle · 5% a find
  if (crate.left) { const { id, n: want } = crate.left; return { id, n: addCargo(s, id, want, s.day), want }; }
  const r = rand(s);
  if (r >= .85 && r < .95) return { bottle: makeHunt(s) };
  if (r < .6) {
    const id = CRATE_GOODS[Math.floor(rand(s) * CRATE_GOODS.length)];
    const want = 2 + Math.floor(rand(s) * 4) + (s.captain.perks.includes('beachcomber') ? 1 : 0);
    return { id, n: addCargo(s, id, want, s.day), want };
  }
  if (r < .85) { const c = 20 + Math.floor(rand(s) * 41); s.coins += c; return { coins: c }; }
  const id = rand(s) < .6 ? 'pearl' : 'amber';
  return { id, n: addCargo(s, id, 1, s.day), want: 1 };
}
export function pickFish(s, { night, dawn, deep, reef }) {
  const r = rand(s);
  if (dawn && reef && r < .05) return 'carp';
  if (night && r < .35) return 'glowsquid';
  if (deep) return shipStats(s).tuna && r > .6 ? 'tuna' : 'mackerel';
  return r < .75 ? 'sardine' : 'mackerel';
}

// Keep a few crates and driftwood around the ship, out of sight (150–420 m away).
export function tendLoot(s, x, z) {
  const t = now(s);
  s.world.loot = s.world.loot.filter(l => l.until > t);
  const near = l => Math.hypot(l.x - x, l.z - z) < 480;
  const moon = isFullMoon(s.day) && phase(s.t) === 'night';
  for (const [kind, max] of [['crate', 2], ['drift', 2], ['bottle', 1], ...(moon ? [['moon', 1]] : [])]) {
    if (s.world.loot.filter(l => l.kind === kind && near(l)).length >= max) continue;
    for (let tries = 0; tries < 12; tries++) {
      const a = rand(s) * Math.PI * 2, d = 160 + rand(s) * 260;
      const lx = x + Math.sin(a) * d, lz = z - Math.cos(a) * d;
      const coast = coastDistance(lx, lz);
      if (solidAt(lx, lz) || Math.abs(lx) > 1500 || Math.abs(lz) > 1500) continue;
      if (kind === 'drift' ? coast > 90 : kind === 'bottle' ? coast > 70 || coast < 15 : coast < 25) continue;
      const until = kind === 'moon' ? t + DAY_SEC - s.t : t + DAY_SEC * (1 + rand(s));   // moonlit chests sink at dawn
      s.world.loot.push({ id: s.world.nextId++, kind, x: Math.round(lx), z: Math.round(lz), until: Math.round(until) });
      break;
    }
  }
  if (s.world.loot.length > 30) s.world.loot.splice(0, s.world.loot.length - 30);
}

// ---------- missions ----------
const TRADE = ['salt', 'grain', 'timber', 'pottery', 'cloth', 'oil', 'spice'];
export function offers(s, portId, day = s.day) {  // 3 per board per day, rebuilt from seed + day
  const r = seeded(s.seed, portId, day), from = portGeo(portId).dock, out = [];
  const others = PORTS.filter(p => p.id !== portId && MAIN_PORTS.includes(p.id));
  for (let i = 0; i < 3; i++) {
    const id = `${portId}-${day}-${i}`, kind = r();
    if (kind < .5) {                       // delivery of a trade good to a port that wants it
      const good = pick(r, TRADE), to = pick(r, others.filter(p => p.wants.includes(good)).concat(others)).id;
      const n = int(r, 5, 12), d = dist(from, portGeo(to).dock);
      out.push({ id, type: 'delivery', good, n, to,
        reward: Math.round(n * GOODS[good].base * .9 + d / 8 + 20) });
    } else if (kind < .8) {                // fishing order: fresh fish for a port that wants it, or here
      const good = pick(r, ['sardine', 'mackerel', 'mackerel', 'tuna', 'glowsquid']);
      const to = (others.find(p => p.wants.includes(good)) || port(portId)).id;
      const n = int(r, 3, 6), d = dist(from, portGeo(to).dock);
      out.push({ id, type: 'fishing', good, n, to,
        reward: Math.round(n * GOODS[good].base * 1.6 + d / 10 + 30) });
    } else {                               // courier: the only kind with a time limit, counted from accepting
      const to = pick(r, others).id, d = dist(from, portGeo(to).dock);
      out.push({ id, type: 'courier', good: 'letter', n: 1, to, days: 2 + Math.ceil(d / 600), reward: Math.round(d / 5 + 40) });
    }
  }
  return out.filter(o => !s.missions.taken[o.id]);
}
export function accept(s, offer) {
  if (s.missions.active.length >= 3) return ['maxMissions'];
  s.missions.taken[offer.id] = 1;
  s.missions.active.push(offer.days ? { ...offer, due: now(s) + offer.days * DAY_SEC } : { ...offer });
  return null;
}
export function missionReady(s, m) {
  return m.good === 'letter' || countOf(s, m.good) >= m.n;
}
export function turnIn(s, portId) {           // hand in every finished mission for this port
  const done = s.missions.active.filter(m => m.to === portId && missionReady(s, m));
  for (const m of done) {
    if (m.good !== 'letter') removeCargo(s, m.good, m.n);
    s.coins += m.reward;
    addRep(s, portId, 10);
    addXp(s, 50);
    s.missions.done++;
  }
  s.missions.active = s.missions.active.filter(m => !done.includes(m));
  return done;
}
export function expireMissions(s) {           // called at dawn
  const late = s.missions.active.filter(m => m.due && m.due < now(s));
  for (const m of late) addRep(s, m.to, -2);
  s.missions.active = s.missions.active.filter(m => !late.includes(m));
  // forget taken offers older than a few days so the save stays small
  for (const k in s.missions.taken) if (+k.split('-').at(-2) < s.day - 3) delete s.missions.taken[k];
  return late;
}

export const storyIndex = s => STORY.findIndex(st => !st.done(s.story));

// ---------- save ----------
export function newSave(seed = 7741) {
  const g = portGeo('saltmere');
  const s = {
    v: 1, day: 1, t: DAY_SEC * .1, seed, rng: seed,
    ship: { type: 'fishingBoat', x: g.dock.x + 10, z: g.dock.z - 20, heading: g.dir, sail: 0, hp: 60 },
    upgrades: { sails: 0, rudder: 0, hull: 0, hold: 0, ice: 0, lantern: 1, spyglass: 0, net: 0, bell: 0 },
    upgradeSpend: 0,
    captain: { xp: 0, perks: [], pendingPerks: 0 },
    coins: 120, cargo: [], rep: {}, markets: {},
    missions: { active: [], taken: {}, done: 0 },
    story: { flags: {} },
    world: { loot: [], seen: ['saltmere'], nextId: 1, hunts: [], looted: [] },
    cosmetics: { sail: 'cream', flag: 'coral', owned: ['sail.cream', 'flag.coral'] },
    settings: {},
  };
  // a first crate in view of the harbor for the tutorial
  s.world.loot.push({ id: s.world.nextId++, kind: 'crate', x: Math.round(g.dock.x + 70), z: Math.round(g.dock.z - 60), until: DAY_SEC * 2 });
  return s;
}
export function loadSave(text) {              // returns a save or null; never throws
  try {
    const s = JSON.parse(text);
    if (!s || s.v !== 1 || !SHIPS[s.ship?.type] || !Array.isArray(s.cargo)) return null;
    // fill whatever is missing (older or hand-edited saves) from a fresh game, one level deep
    const d = newSave(s.seed);
    for (const k in d) {
      if (s[k] == null || typeof s[k] !== typeof d[k]) s[k] = d[k];
      else if (typeof d[k] === 'object' && !Array.isArray(d[k])) for (const j in d[k]) if (s[k][j] == null) s[k][j] = d[k][j];
    }
    if (!Number.isFinite(s.ship.x) || !Number.isFinite(s.ship.z) || !Number.isFinite(s.day) || !Number.isFinite(s.t)) return null;
    for (const m of s.missions.active) if (m.due < DAY_SEC) delete m.due;   // old saves: due was a day number
    return s;
  } catch { return null; }
}

// ---------- moon, bottles, chests, cosmetics ----------
export const isFullMoon = day => day % FULL_MOON_EVERY === 0;
export const nextFullMoon = day => Math.ceil(day / FULL_MOON_EVERY) * FULL_MOON_EVERY;

const DIRS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
// A bottle's riddle: a chest some way off an island's shore, in one of 8 directions.
// One in five points to a deep wreck instead.
export function makeHunt(s) {
  if (s.world.hunts.length >= 5) return null;
  const id = 'h' + s.world.nextId++;
  const deep = CHESTS.filter(c => c.deep && !s.world.looted.includes(c.id) && !s.world.hunts.some(h => h.chest === c.id));
  const marks = ISLANDS.filter(i => !i.hidden && i.r >= 25);
  const bearing = (from, x, z) => DIRS[Math.round(((Math.atan2(x - from.x, -(z - from.z)) / (Math.PI * 2)) * 8 + 8)) % 8];
  if (deep.length && rand(s) < .2) {
    const c = deep[Math.floor(rand(s) * deep.length)];
    const near = marks.reduce((a, b) => (Math.hypot(b.x - c.x, b.z - c.z) < Math.hypot(a.x - c.x, a.z - c.z) ? b : a));
    const h = { id, chest: c.id, x: c.x, z: c.z, place: near.id, dir: bearing(near, c.x, c.z), deep: true };
    s.world.hunts.push(h);
    return h;
  }
  for (let tries = 0; tries < 20; tries++) {
    const isl = marks[Math.floor(rand(s) * marks.length)], k = Math.floor(rand(s) * 8), a = k * Math.PI / 4;
    const d = isl.r * 1.3 + 40 + rand(s) * 60, x = Math.round(isl.x + Math.sin(a) * d), z = Math.round(isl.z - Math.cos(a) * d);
    if (Math.abs(x) > 1500 || Math.abs(z) > 1500 || solidAt(x, z) || coastDistance(x, z) < 15) continue;
    const h = { id, x, z, place: isl.id, dir: DIRS[k] };
    s.world.hunts.push(h);
    return h;
  }
  return null;
}

// Every place you can dive right now: fixed chests not yet looted, and bottle chests.
export function diveSpots(s) {
  const fixed = CHESTS.filter(c => !s.world.looted.includes(c.id) && !s.world.hunts.some(h => h.chest === c.id))
    .map(c => ({ id: c.id, x: c.x, z: c.z, deep: !!c.deep, story: !!c.story }));
  return fixed.concat(s.world.hunts.map(h => ({ id: h.id, x: h.x, z: h.z, deep: !!h.deep, hunt: h })));
}
export function diveBlock(s, spot) {
  if (s.upgrades.bell < 1) return ['needBell'];
  if (spot.deep && s.upgrades.bell < 3) return ['needDeepBell'];
  return null;
}
export const diveTime = s => [0, 4, 2.5, 2][s.upgrades.bell];

const COSMETICS = [...Object.keys(SAILS).map(k => 'sail.' + k), ...Object.keys(FLAGS).map(k => 'flag.' + k)];
export function unlockCosmetic(s) {
  const left = COSMETICS.filter(c => !s.cosmetics.owned.includes(c));
  if (!left.length) return null;
  const c = left[Math.floor(rand(s) * left.length)];
  s.cosmetics.owned.push(c);
  return c;
}
// Loot of a sunken chest: 150–400 coins, 1–3 finds, 25% a cosmetic (deep wrecks: double, 60%).
export function openChest(s, spot) {
  const why = diveBlock(s, spot);
  if (why) return { why };
  const out = { coins: 0, finds: [], cosmetic: null };
  if (spot.story) {
    out.coins = 200; addCargo(s, 'compass', 1, s.day); out.finds.push('compass');
    s.story.flags.grannyChest = true;
  } else {
    const k = spot.deep ? 2 : 1;
    out.coins = Math.round((150 + rand(s) * 250) * k);
    for (let i = 1 + Math.floor(rand(s) * 3) + (spot.deep ? 1 : 0); i > 0; i--) {
      const id = ['pearl', 'amber', 'compass'][Math.floor(rand(s) * 3)];
      if (addCargo(s, id, 1, s.day)) out.finds.push(id);
    }
    if (rand(s) < (spot.deep ? .6 : .25)) out.cosmetic = unlockCosmetic(s);
  }
  s.coins += out.coins;
  if (spot.hunt) {
    s.world.hunts = s.world.hunts.filter(h => h !== spot.hunt);
    if (spot.hunt.chest) s.world.looted.push(spot.hunt.chest);
  } else s.world.looted.push(spot.id);
  addXp(s, spot.deep ? 120 : 60);
  return out;
}
// Moonlit chest: a guaranteed cosmetic (coins if you own them all) and 300+ coins.
export function openMoonChest(s) {
  const c = 300 + Math.floor(rand(s) * 150), cosmetic = unlockCosmetic(s);
  s.coins += c + (cosmetic ? 0 : 150);
  return { coins: c + (cosmetic ? 0 : 150), cosmetic };
}
