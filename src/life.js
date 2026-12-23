// Life in the world: sea animals, townsfolk and chimney smoke. Purely visual: nothing here is saved,
// and everything only runs near the boat (or the docking camera).
import * as THREE from 'three';
import { solidAt, coastDistance } from './logic.js';

const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .9, ...extra });
const rnd = (a, b) => a + Math.random() * (b - a);
const near = (a, b, d) => Math.hypot(a.x - b.x, a.z - b.z) < d;

// open water with room to spare: no land, rock or stilt within `margin`, and not too close to the boat
function clearWater(x, z, margin, ship, shipGap) {
  if (near({ x, z }, ship, shipGap) || coastDistance(x, z) < margin || solidAt(x, z)) return false;
  for (let a = 0; a < 6.28; a += .785) if (solidAt(x + Math.cos(a) * margin, z + Math.sin(a) * margin)) return false;
  return true;
}
function spotNear(ship, dmin, dmax, margin, shipGap = dmin) {
  for (let i = 0; i < 12; i++) {
    const a = rnd(0, 6.28), d = rnd(dmin, dmax), x = ship.x + Math.cos(a) * d, z = ship.z + Math.sin(a) * d;
    if (clearWater(x, z, margin, ship, shipGap)) return { x, z };
  }
  return null;
}
// a straight flight or swim of `len` metres from (x, z) along (dx, dz) that never crosses land
const clearPath = (x, z, dx, dz, len) => { for (let d = 5; d <= len; d += 5) if (solidAt(x + dx * d, z + dz * d)) return false; return true; };

const ringGeo = new THREE.RingGeometry(.9, 1, 24).rotateX(-Math.PI / 2);
function splash(scene) {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xeef6f2, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(m); return { m, life: 0 };
}
function tickSplash(s, dt) {
  if (s.life <= 0) return;
  s.life -= dt * 1.2;
  s.m.material.opacity = Math.max(0, s.life) * .7; s.m.scale.setScalar(.6 + (1 - s.life) * 3);
}

// ---- a gull: body facing -z, two wings that flap ----
const gullBody = new THREE.OctahedronGeometry(.45, 0).scale(1, .8, 2.2);
const wingGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -.5), new THREE.Vector3(1.6, 0, .1), new THREE.Vector3(0, 0, .5)]);
wingGeo.setIndex([0, 1, 2, 2, 1, 0]); wingGeo.computeVertexNormals();
const gullMat = M(0xf4f2ec), wingMat = M(0xc9ced0, { side: THREE.DoubleSide });
function gull(scene) {
  const g = new THREE.Group(), l = new THREE.Mesh(wingGeo, wingMat), r = new THREE.Mesh(wingGeo, wingMat);
  r.scale.x = -1;
  g.add(new THREE.Mesh(gullBody, gullMat), l, r);
  scene.add(g);
  return { g, l, r };
}
const flap = (b, a) => { b.l.rotation.z = a; b.r.rotation.z = -a; };

export function createLife(scene, waveH, towns) {
  // ---- jumping fish: a short silver arc with a splash at each end ----
  const fishGeo = new THREE.ConeGeometry(.28, 1.4, 4).rotateX(-Math.PI / 2), fishMat = M(0xa9bcc4, { metalness: .4, roughness: .4 });
  const fish = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(fishGeo, fishMat); m.visible = false; scene.add(m);
    return { m, p: 1, x: 0, z: 0, dx: 0, dz: 0, a: splash(scene), b: splash(scene) };
  });
  let fishT = 2;

  // ---- gulls circling over water, high above any island ----
  const flocks = Array.from({ length: 2 }, () => ({ x: 1e9, z: 1e9, r: 0, h: 0, a: rnd(0, 6), dir: Math.random() < .5 ? 1 : -1, birds: Array.from({ length: 3 }, () => gull(scene)) }));

  // ---- gulls resting on the water; they take off when the boat comes close ----
  const rafts = Array.from({ length: 2 }, () => ({ x: 1e9, z: 1e9, birds: Array.from({ length: 3 }, () => ({ ...gull(scene), ox: 0, oz: 0, fly: 0, vx: 0, vz: 0 })) }));

  // ---- a whale: surfaces in deep water, blows, glides, dives. Rare. ----
  const whale = new THREE.Group();
  const wMat = M(0x2f3c48);
  const back = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0).scale(2.6, 1.2, 8), wMat);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.2, 4).translate(0, 1.3, 2.5), wMat);
  const tail = new THREE.Group(), fluke = new THREE.Mesh(new THREE.BoxGeometry(5, .25, 1.6), wMat);
  fluke.position.z = 1.2; tail.add(fluke); tail.position.z = 8;
  whale.add(back, fin, tail); whale.visible = false; scene.add(whale);
  const spoutGeo = new THREE.IcosahedronGeometry(.5, 0);
  const spout = Array.from({ length: 12 }, () => {
    const m = new THREE.Mesh(spoutGeo, new THREE.MeshBasicMaterial({ color: 0xf2f6f6, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(m); return { m, life: 0, vx: 0, vy: 0, vz: 0 };
  });
  let whaleT = rnd(40, 90), wh = null;

  // ---- townsfolk ----
  const SKIN = [0xe8c4a0, 0xc99a74, 0x8f6446], CLOTH = [0x4f6f9a, 0xb9493a, 0x7a8a5a, 0xd9a441, 0x6a4a6a, 0xe8dcc4, 0x3f5f5a];
  const bodyGeo = new THREE.CylinderGeometry(.32, .42, 1.15, 6).translate(0, .58, 0), headGeo = new THREE.IcosahedronGeometry(.28, 0).translate(0, 1.45, 0);
  const headMats = SKIN.map(c => M(c)), clothMats = CLOTH.map(c => M(c));
  const people = [];
  for (const town of towns) for (let i = 0; i < town.people; i++) {
    const area = town.areas[i % town.areas.length], p0 = area.pick();
    if (!p0) continue;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(bodyGeo, clothMats[(i * 3 + town.areas.length) % clothMats.length]), new THREE.Mesh(headGeo, headMats[i % headMats.length]));
    g.position.set(p0.x, town.y, p0.z);
    town.parent.add(g);
    people.push({ g, town, area, state: 'stand', wait: rnd(0, 4), to: null, route: [], speed: rnd(1, 1.5) });
  }
  function nextGoal(p) {
    const r = Math.random(), here = { x: p.g.position.x, z: p.g.position.z };
    if (r < .3) { p.state = 'stand'; p.wait = rnd(2, 7); return; }
    // walk into a house now and then, or to another spot in town
    const houses = p.area.houses;
    const goal = r < .5 && houses.length ? { ...houses[Math.floor(Math.random() * houses.length)].door, enter: true } : p.area.pick();
    const route = goal && p.area.route(here, goal);   // waypoints, e.g. over Lanternhold's bridges
    if (route) { p.state = 'walk'; p.route = route; p.to = route.shift(); }
    else { p.state = 'stand'; p.wait = rnd(1, 3); }
  }
  function tickPerson(p, dt, t) {
    if (p.state === 'stand' || p.state === 'inside') {
      p.wait -= dt;
      if (p.wait <= 0) { p.g.visible = true; nextGoal(p); }
      p.g.position.y = p.town.y;
      return;
    }
    const dx = p.to.x - p.g.position.x, dz = p.to.z - p.g.position.z, d = Math.hypot(dx, dz);
    if (d < .3) {
      if (p.route.length) { p.to = p.route.shift(); return; }
      if (p.to.enter) { p.state = 'inside'; p.wait = rnd(4, 14); p.g.visible = false; }   // leaves again through the same door
      else { p.state = 'stand'; p.wait = rnd(1, 5); }
      return;
    }
    const s = Math.min(d, p.speed * dt);
    p.g.position.x += dx / d * s; p.g.position.z += dz / d * s;
    p.g.position.y = p.town.y + Math.abs(Math.sin(t * 9 + p.speed * 7)) * .12;
    p.g.rotation.y = Math.atan2(dx, dz);
  }

  // ---- chimney smoke ----
  const puffGeo = new THREE.IcosahedronGeometry(.6, 0);
  const puffs = Array.from({ length: 50 }, () => {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: 0xd8d8d4, flatShading: true, transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false; scene.add(m); return { m, life: 0 };
  });
  let puffI = 0;
  const chimneys = towns.flatMap(tw => tw.chimneys.map(c => ({ ...c, town: tw, t: rnd(0, 1.2) })));

  function update({ ship, focus, t, dt, dark, coveOpen }) {
    // fish
    fishT -= dt;
    if (fishT <= 0) {
      fishT = rnd(1.5, 4.5);
      const f = fish.find(f => f.p >= 1), s = f && spotNear(ship, 30, 140, 8, 25);
      if (s) {
        const a = rnd(0, 6.28);
        Object.assign(f, { p: 0, x: s.x, z: s.z, dx: Math.cos(a), dz: Math.sin(a) });
        f.m.visible = true; f.a.life = 1; f.a.m.position.set(s.x, waveH(s.x, s.z, t) + .3, s.z);
      }
    }
    for (const f of fish) {
      tickSplash(f.a, dt); tickSplash(f.b, dt);
      if (f.p >= 1) continue;
      f.p += dt / .9;
      const x = f.x + f.dx * f.p * 4, z = f.z + f.dz * f.p * 4;
      f.m.position.set(x, waveH(x, z, t) - .2 + Math.sin(Math.min(1, f.p) * Math.PI) * 2.2, z);
      f.m.rotation.set(-Math.cos(f.p * Math.PI) * .9, Math.atan2(-f.dx, -f.dz), 0, 'YXZ');
      if (f.p >= 1) { f.m.visible = false; f.b.life = 1; f.b.m.position.set(x, waveH(x, z, t) + .3, z); }
    }

    // circling gulls: a new circle when the boat has left the old one behind
    for (const fl of flocks) {
      if (!near(fl, ship, 280)) {
        fl.r = rnd(12, 22);
        const s = spotNear(ship, 60, 220, fl.r + 20, 40);
        if (s) Object.assign(fl, s, { h: rnd(30, 38) });
      }
      fl.a += dt * fl.dir * 7 / fl.r;
      fl.birds.forEach((b, i) => {
        const a = fl.a + i * 2.1, r = fl.r + i * 3;
        b.g.position.set(fl.x + Math.cos(a) * r, fl.h + i * 1.5 + Math.sin(t + i) * .6, fl.z + Math.sin(a) * r);
        b.g.rotation.set(0, fl.dir > 0 ? -a : Math.PI - a, fl.dir * .35, 'YXZ');
        flap(b, Math.sin(t * 2 + i) > .6 ? Math.sin(t * 14 + i) * .5 : .08);   // mostly gliding, a few flaps
      });
    }

    // resting gulls
    for (const rf of rafts) {
      const flying = rf.birds.some(b => b.fly > 0);
      if (!flying && (!near(rf, ship, 320) || rf.x > 1e8)) {
        const s = spotNear(ship, 170, 260, 14, 170);   // just outside the view, so nobody sees them land
        if (s) { Object.assign(rf, s); rf.birds.forEach(b => { b.ox = rnd(-3, 3); b.oz = rnd(-3, 3); b.fly = 0; b.g.visible = true; b.g.rotation.set(0, rnd(0, 6.28), 0); }); }
      }
      if (!flying && rf.birds[0].g.visible && near(rf, ship, 26)) {
        // take off away from the boat, along a path with no land under it
        const a0 = Math.atan2(rf.z - ship.z, rf.x - ship.x);
        let dir = null;
        for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6, 3.14]) { const a = a0 + k; if (clearPath(rf.x, rf.z, Math.cos(a), Math.sin(a), 60)) { dir = a; break; } }
        if (dir == null) dir = a0;
        rf.birds.forEach(b => { const a = dir + rnd(-.3, .3); b.fly = .001; b.vx = Math.cos(a); b.vz = Math.sin(a); });
      }
      for (const b of rf.birds) {
        if (b.fly > 0) {
          b.fly += dt;
          b.g.position.x += b.vx * 9 * dt; b.g.position.z += b.vz * 9 * dt;
          b.g.position.y = Math.min(40, waveH(b.g.position.x, b.g.position.z, t) + b.fly * 6);
          b.g.rotation.set(0, Math.atan2(-b.vx, -b.vz), 0);
          flap(b, Math.sin(t * 16 + b.vx * 9) * .6);
          if (b.fly > 7) { b.fly = 0; b.g.visible = false; rf.x = 1e9; }   // gone; the raft settles somewhere else
        } else if (b.g.visible) {
          const x = rf.x + b.ox, z = rf.z + b.oz;
          b.g.position.set(x, waveH(x, z, t) + .15, z);
          flap(b, -.15);
        }
      }
    }

    // whale
    whaleT -= dt;
    if (!wh && whaleT <= 0) {
      whaleT = rnd(90, 180);
      const s = spotNear(ship, 80, 220, 50, 70), a = rnd(0, 6.28);
      if (s && clearPath(s.x, s.z, Math.cos(a), Math.sin(a), 40)) { wh = { ...s, dx: Math.cos(a), dz: Math.sin(a), p: 0 }; whale.visible = true; }
    }
    if (wh) {
      wh.p += dt;
      const p = wh.p, x = wh.x + wh.dx * p * 2.2, z = wh.z + wh.dz * p * 2.2;
      const rise = Math.min(1, p / 1.5), sink = Math.max(0, (p - 7) / 2);
      whale.position.set(x, waveH(x, z, t) - 2.6 + rise * 2.2 - sink * 4, z);
      whale.rotation.set(-sink * .4, Math.atan2(-wh.dx, -wh.dz), 0, 'YXZ');
      tail.rotation.x = p > 6.5 ? -Math.min(1.2, (p - 6.5) * 1.2) : Math.sin(p * 2) * .1;
      if (p > 1.6 && p < 2.4) for (const s of spout) if (s.life <= 0 && Math.random() < .3) {   // the blow
        s.life = 1; s.m.position.set(x - wh.dx * 3, whale.position.y + 1.4, z - wh.dz * 3);
        s.vx = rnd(-.6, .6); s.vz = rnd(-.6, .6); s.vy = rnd(4, 6);
      }
      if (p > 9) { wh = null; whale.visible = false; }
    }
    for (const s of spout) if (s.life > 0) {
      s.life -= dt * .7;
      s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt; s.vy -= 3 * dt;
      s.m.material.opacity = Math.max(0, s.life) * .8; s.m.scale.setScalar(1 + (1 - s.life) * 2);
    }

    // townsfolk and smoke only where someone could see them
    for (const tw of towns) tw.awake = (!tw.hidden || coveOpen) && near(tw.center, focus, 320);
    for (const p of people) if (p.town.awake) tickPerson(p, dt, t);
    for (const c of chimneys) {
      if (!c.town.awake || (c.t -= dt) > 0) continue;
      c.t = rnd(.7, 1.3);
      const pf = puffs[puffI++ % puffs.length];
      pf.life = 1; pf.m.visible = true; pf.m.position.set(c.x, c.y, c.z);
      pf.m.material.color.setScalar(.85 - dark * .55);
    }
    for (const pf of puffs) if (pf.life > 0) {
      pf.life -= dt / 3.5;
      pf.m.position.y += dt * 1.1; pf.m.position.x += dt * .5;   // a light breeze from the west
      pf.m.material.opacity = Math.max(0, pf.life) * .55; pf.m.scale.setScalar(.6 + (1 - pf.life) * 1.8);
      if (pf.life <= 0) pf.m.visible = false;
    }
  }
  // test hooks (used by headless checks via ?dev)
  const whaleNow = () => { whaleT = 0; };
  const raftAt = (x, z) => { const rf = rafts[0]; Object.assign(rf, { x, z }); rf.birds.forEach(b => { b.ox = rnd(-3, 3); b.oz = rnd(-3, 3); b.fly = 0; b.g.visible = true; }); };
  return { update, whaleNow, raftAt, whale, people };
}
