// Everything three.js: building the hand-made map, ships, loot meshes, water and lighting.
import * as THREE from 'three';
import { ISLANDS, ROCKS, PORTS, SHIPS, MAP_EDGE, BUOYS, SAILS, FLAGS } from './data.js';
import { islandPoly, inPoly, portGeo, seeded } from './logic.js';

const mats = {};
const mat = (color, extra = {}) => mats[color + JSON.stringify(extra)] ||=
  new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .95, metalness: 0, ...extra });
const windowMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, emissive: 0xffc060, emissiveIntensity: 0, flatShading: true });
const lampMats = [];                              // lighthouse lamps, lit at dusk

// soft additive glow for lamps at night (opacity follows darkness)
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const glows = [];
function glow(color, size) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
  sp.scale.setScalar(size); glows.push(sp);
  return sp;
}
const lampPostMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
function lampPost(scene, x, y, z) {
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 4, 5).translate(0, 2, 0), new THREE.MeshStandardMaterial({ color: 0x3a2a20, flatShading: true }));
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(.7, .8, .7).translate(0, 4.3, 0), lampPostMat);
  const g = glow(0xffc070, 14); g.position.set(0, 4.3, 0);
  const grp = new THREE.Group(); grp.add(post, lamp, g); grp.position.set(x, y, z); scene.add(grp);
}

// Keep in step with waveH in the water shader below: boats and loot bob on the same waves.
// (The shader adds a small chop on top that boats ignore.)
export const waveH = (x, z, t) =>
  .42 * Math.sin(x * .06 + t * .9) + .3 * Math.sin(z * .08 - t * .7) + .16 * Math.sin((x + z) * .11 + t * 1.3);

// Distance to the nearest coast or rock for the whole map, in metres (0–255), as a texture.
// The water shader reads it for shallows and foam.
const DIST_RES = 512, DIST_SIZE = MAP_EDGE * 2;
function distanceTexture(withHidden) {
  const data = new Uint8Array(DIST_RES * DIST_RES).fill(255), cell = DIST_SIZE / DIST_RES, M = 130;
  const toCol = x => Math.floor((x + MAP_EDGE) / cell);
  const visit = (x0, z0, x1, z1, fn) => {
    for (let r = Math.max(0, toCol(z0)); r <= Math.min(DIST_RES - 1, toCol(z1)); r++)
      for (let c = Math.max(0, toCol(x0)); c <= Math.min(DIST_RES - 1, toCol(x1)); c++) {
        const i = r * DIST_RES + c, d = fn((c + .5) * cell - MAP_EDGE, (r + .5) * cell - MAP_EDGE);
        if (d < data[i]) data[i] = Math.max(0, Math.min(255, Math.round(d)));
      }
  };
  for (const isl of ISLANDS) {
    if (isl.hidden && !withHidden) continue;
    const poly = islandPoly(isl), e = isl.r * 1.5 + M;
    visit(isl.x - e, isl.z - e, isl.x + e, isl.z + e, (x, z) => {
      if (inPoly(x, z, poly)) return 0;
      let d = Infinity;
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
        const [ax, az] = poly[b], [bx, bz] = poly[a], dx = bx - ax, dz = bz - az;
        const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        d = Math.min(d, Math.hypot(x - ax - dx * k, z - az - dz * k));
      }
      return d;
    });
  }
  for (const [rx, rz, rr] of ROCKS) visit(rx - M, rz - M, rx + M, rz + M, (x, z) => Math.hypot(x - rx, z - rz) - rr);
  const tex = new THREE.DataTexture(data, DIST_RES, DIST_RES, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}


// colours per island kind: [beach top, cliff side, upper top]
const KIND = {
  grass:  [0xe6cf94, 0x8d7f6a, 0x7fae5c],
  forest: [0xdcc68c, 0x7a6e5e, 0x5f8f4a],
  sand:   [0xf0dc9e, 0xc9ad74, 0xe8d18f],
  snow:   [0xc9c6bb, 0x6f7377, 0xe9eef0],
  desert: [0xe9c27e, 0xb5643c, 0xd99a5a],
  rock:   [0x8a8f8c, 0x6a706d, 0x7d8a6c],
};

// outline of the raised top (the upper extrusion is scaled to 82%), shrunk by `inset`
const topPoly = (isl, inset = 0) => islandPoly(isl).map(([x, z]) => {
  const dx = x - isl.x, dz = z - isl.z, d = Math.hypot(dx, dz), k = Math.max(0, (d * .82 - inset) / d);
  return [isl.x + dx * k, isl.z + dz * k];
});

function extrude(poly, cx, cz, depth, topColor, sideColor, scale = 1) {
  const shape = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2((x - cx) * scale, -(z - cz) * scale)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, [mat(topColor), mat(sideColor)]);
}

// Instanced helper: collect matrices, then build one InstancedMesh per part.
class Batch {
  constructor(geo, material) { this.geo = geo; this.mat = material; this.items = []; }
  add(x, y, z, s = 1, ry = 0, color) { this.items.push({ x, y, z, s, ry, color }); }
  build(scene) {
    if (!this.items.length) return;
    const m = new THREE.InstancedMesh(this.geo, this.mat, this.items.length), o = new THREE.Object3D();
    this.items.forEach((it, i) => {
      o.position.set(it.x, it.y, it.z); o.rotation.set(0, it.ry, 0); o.scale.setScalar(it.s); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (it.color != null) m.setColorAt(i, new THREE.Color(it.color));
    });
    scene.add(m);
  }
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xaecfcf, 150, 380);
  scene.background = new THREE.Color(0xaecfcf);
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 1500);

  const hemi = new THREE.HemisphereLight(0xdff3f2, 0x3a5a50, 1.2);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2);
  sun.position.set(-60, 120, 40);
  scene.add(hemi, sun, sun.target);
  const lantern = new THREE.PointLight(0xffc070, 0, 80, 0);
  const portGlow = new THREE.PointLight(0xffc060, 0, 150, 0);
  scene.add(lantern, portGlow);

  // ---- water: a low-poly grid that follows the ship. It moves in steps of two cells, so every
  // triangle stays at the same place in the world; the waves, colours and foam are all computed
  // on the GPU from world position, so nothing jumps while sailing. ----
  const CELL = 8, N = 72, half = N * CELL / 2, STEP = CELL * 2;
  const pos = [], ctr = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = i * CELL - half, z0 = j * CELL - half, x1 = x0 + CELL, z1 = z0 + CELL;
    const tris = (i + j) % 2 ? [[[x0, z0], [x0, z1], [x1, z0]], [[x1, z0], [x0, z1], [x1, z1]]]
                             : [[[x0, z0], [x0, z1], [x1, z1]], [[x0, z0], [x1, z1], [x1, z0]]];
    for (const tri of tris) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      for (const [x, z] of tri) { pos.push(x, 0, z); ctr.push(cx, cz); }
    }
  }
  const wgeo = new THREE.BufferGeometry();
  wgeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  wgeo.setAttribute('center', new THREE.Float32BufferAttribute(ctr, 2));
  const lin = h => new THREE.Color(h);                 // THREE.Color converts to linear for the shader
  const wuni = {
    uTime: { value: 0 }, uDist: { value: distanceTexture(false) }, uSize: { value: DIST_SIZE },
    uShallow: { value: lin(0x5fb5b0) }, uMid: { value: lin(0x2f7f86) }, uDeep: { value: lin(0x1f5a63) }, uFoam: { value: lin(0xe8f2ee) },
  };
  const wmat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: .45, metalness: .05 });
  wmat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, wuni);
    const common = `uniform float uTime; uniform sampler2D uDist; uniform float uSize;
      uniform vec3 uShallow, uMid, uDeep, uFoam; varying vec3 vWorld; varying vec3 vCol; varying float vCap;
      float coast(vec2 p) { return texture(uDist, p / uSize + .5).r * 255.; }\n`;
    sh.vertexShader = common + `attribute vec2 center;
      float waveH(vec2 p, float t) { return .42 * sin(p.x * .06 + t * .9) + .3 * sin(p.y * .08 - t * .7) + .16 * sin((p.x + p.y) * .11 + t * 1.3); }
      float chop(vec2 p, float t) { return .2 * sin(p.x * .23 + p.y * .11 + t * 2.1) + .14 * sin(p.y * .29 - p.x * .07 - t * 1.7) + .08 * sin(p.x * .41 - t * 2.9); }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n`
      + sh.vertexShader.replace('#include <begin_vertex>', `
        vec3 transformed = position;
        vec2 wxz = (modelMatrix * vec4(position, 1.)).xz;
        vec2 wc = (modelMatrix * vec4(center.x, 0., center.y, 1.)).xz;   // same for all 3 corners: flat colour per facet
        float k = clamp(coast(wc) / 120., 0., 1.), calm = .35 + .65 * smoothstep(0., 30., coast(wxz));  // flatter close to shore
        transformed.y += waveH(wxz, uTime) + chop(wxz, uTime) * calm;
        float hc = waveH(wc, uTime) + chop(wc, uTime) * calm, rnd = hash(floor(wc));
        vCol = mix(mix(uShallow, uMid, clamp(k * 2., 0., 1.)), uDeep, clamp(k * 2. - 1., 0., 1.));
        vCol *= .92 + rnd * .12 + .05 * sin(uTime * .8 + rnd * 6.28) + hc * .12;            // shimmer, lighter crests
        float glint = pow(max(0., sin(uTime * 1.6 + rnd * 60.)), 40.) * step(.94, hash(floor(wc) + .37));
        float cap = smoothstep(.95, 1.25, hc + .2 * sin(wc.x * .05 - wc.y * .04 + uTime * .5)) * step(.6, rnd);
        vCap = cap * k * .3 + glint * .22;                                               // a few whitecaps and sun glints
        vWorld = vec3(wxz.x, transformed.y, wxz.y);`);
    sh.fragmentShader = common + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
        float fd = coast(vWorld.xz);
        float foam = 1. - smoothstep(1.5, 6., fd);                                       // surf on the shore
        foam += smoothstep(.6, .85, sin(fd * .7 - uTime * 1.4)) * (1. - smoothstep(4., 16., fd)) * .65;  // rolling lines
        foam += vCap;
        vec4 diffuseColor = vec4(mix(vCol, uFoam, clamp(foam, 0., 1.) * .85), opacity);`);
  };
  const water = new THREE.Mesh(wgeo, wmat);
  water.frustumCulled = false;
  scene.add(water);
  function updateWater(x, z, t) {
    water.position.set(Math.round(x / STEP) * STEP, 0, Math.round(z / STEP) * STEP);
    wuni.uTime.value = t;
  }

  // ---- islands, trees, villages ----
  // two sets of instanced parts: the visible world, and Granny's cove (shown once revealed)
  const coveGroup = new THREE.Group(); coveGroup.visible = false; scene.add(coveGroup);
  const mk = () => ({
    pine: new Batch(new THREE.ConeGeometry(2.4, 7, 5).translate(0, 4.5, 0), mat(0x3f6b45)),
    pineDark: new Batch(new THREE.ConeGeometry(2.4, 7, 5).translate(0, 4.5, 0), mat(0x2f523a)),
    trunk: new Batch(new THREE.CylinderGeometry(.4, .5, 2, 5).translate(0, 1, 0), mat(0x5a3d2b)),
    palmTrunk: new Batch(new THREE.CylinderGeometry(.35, .5, 6, 5).translate(0, 3, 0), mat(0x8a6a48)),
    palmTop: new Batch(new THREE.ConeGeometry(3.4, 1.6, 6).translate(0, 6.4, 0), mat(0x4f8f4a)),
    walls: new Batch(new THREE.BoxGeometry(5, 4, 5).translate(0, 2, 0), mat(0xf0e4c8)),
    roofs: new Batch(new THREE.ConeGeometry(4.4, 3.6, 4).rotateY(Math.PI / 4).translate(0, 5.8, 0), mat(0xffffff)),
    wins: new Batch(new THREE.BoxGeometry(1.4, 1.4, .3).translate(0, 2.2, 2.55), windowMat),
  });
  const main = mk(), cove = mk();
  const stilts = new Batch(new THREE.CylinderGeometry(.35, .35, 6, 5).translate(0, -1, 0), mat(0x4a3424));

  for (const isl of ISLANDS) {
    const [beach, cliff, top] = KIND[isl.kind], poly = islandPoly(isl);
    const b = isl.hidden ? cove : main, tgt = isl.hidden ? coveGroup : scene;
    const g = new THREE.Group();
    g.position.set(isl.x, -1.5, isl.z);
    if (isl.kind !== 'rock') g.add(extrude(poly, isl.x, isl.z, 2.5, beach, cliff));
    const upper = extrude(poly, isl.x, isl.z, isl.h + 1.5, top, cliff, isl.kind === 'rock' ? 1 : .82);
    g.add(upper);
    // a middle ledge breaks up tall cliffs
    if (isl.h > 8) { const ledge = extrude(poly, isl.x, isl.z, isl.h * .55, top, cliff, .9); g.add(ledge); }
    tgt.add(g);

    const topY = isl.h - .1, inner = topPoly(isl, 3), r = seeded('trees', isl.id);
    const villagePort = PORTS.find(p => p.island === isl.id);
    const village = villagePort && portGeo(villagePort.id).village;
    for (let k = 0, tries = 0; k < isl.trees && tries < isl.trees * 20; tries++) {
      const x = isl.x + (r() - .5) * isl.r * 2, z = isl.z + (r() - .5) * isl.r * 2;
      if (!inPoly(x, z, inner) || (village && Math.hypot(x - village.x, z - village.z) < (villagePort.hut ? 9 : 34))) continue;
      const s = .8 + r() * .6, ry = r() * 6;
      if (isl.kind === 'sand' || isl.kind === 'desert') { b.palmTrunk.add(x, topY, z, s, ry); b.palmTop.add(x, topY, z, s, ry); }
      else { b.trunk.add(x, topY, z, s); (r() < .5 ? b.pine : b.pineDark).add(x, topY, z, s, ry); }
      k++;
    }
  }

  const ROOF = [0xc4553f, 0xd98b3a, 0x4f6f9a, 0x8a4a6a, 0x5f7d7c];
  for (const p of PORTS) {
    const g = portGeo(p.id), r = seeded('village', p.id);
    if (p.stilts) {
      // platforms on stilts around the centre, joined by walkways
      for (const [dx, dz] of p.plats) {
        const x = g.village.x + dx, z = g.village.z + dz;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(18, 1, 18), mat(0x7a5a40));
        deck.position.set(x, 2.5, z); scene.add(deck);
        for (const [sx, sz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) stilts.add(x + sx, 2, z + sz);
        lampPost(scene, x + 7, 3, z + 7);
        for (let k = 0; k < 2; k++) {
          const hx = x + (k ? 4 : -4), hz = z + (k ? -3 : 3), ry = Math.floor(r() * 4) * Math.PI / 2;
          main.walls.add(hx, 3, hz, .9, ry); main.roofs.add(hx, 3, hz, .9, ry, ROOF[Math.floor(r() * ROOF.length)]); main.wins.add(hx, 3, hz, .9, ry);
        }
      }
      const w = p.walk, walk = new THREE.Mesh(new THREE.BoxGeometry(w.w, .6, w.z1 - w.z0), mat(0x6a4c36));
      walk.position.set(g.village.x, 2.6, g.village.z + (w.z0 + w.z1) / 2); scene.add(walk);
      lampPost(scene, g.dock.x + 3, 2.9, g.dock.z - 6);
      continue;
    }
    const isl = ISLANDS.find(i => i.id === p.island), y = isl.h - .1, inner = topPoly(isl, 4);
    const b = isl.hidden ? cove : main, tgt = isl.hidden ? coveGroup : scene;
    if (p.hut) {        // a single house facing the pier
      const ry = Math.PI - g.dir;   // front (+z) towards the pier
      b.walls.add(g.village.x, y, g.village.z, 1.2, ry); b.roofs.add(g.village.x, y, g.village.z, 1.2, ry, ROOF[1]); b.wins.add(g.village.x, y, g.village.z, 1.2, ry);
    }
    for (let k = 0, tries = 0; !p.hut && k < (p.home ? 4 : 11) && tries < 200; tries++) {
      const a = r() * Math.PI * 2, d = 6 + r() * 26;
      const x = g.village.x + Math.cos(a) * d, z = g.village.z + Math.sin(a) * d;
      if (!inPoly(x, z, inner)) continue;
      const ry = Math.floor(r() * 4) * Math.PI / 2, s = .9 + r() * .4;
      b.walls.add(x, y, z, s, ry); b.roofs.add(x, y, z, s, ry, ROOF[Math.floor(r() * ROOF.length)]); b.wins.add(x, y, z, s, ry);
      k++;
    }
    // pier from the coast to the dock
    const dx = g.dock.x - g.coast.x, dz = g.dock.z - g.coast.z, len = Math.hypot(dx, dz);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(4, .8, len), mat(0x7a5a40));
    pier.position.set((g.dock.x + g.coast.x) / 2, 1.6, (g.dock.z + g.coast.z) / 2);
    pier.rotation.y = Math.atan2(dx, dz);
    tgt.add(pier);
    lampPost(tgt, g.dock.x - dx / len * 3 + dz / len * 2.5, 2, g.dock.z - dz / len * 3 - dx / len * 2.5);
    if (p.hut) continue;
    // lighthouse on the coast, a little to the side of the pier
    // walk out along a bearing beside the pier until just before the edge of the raised top
    const side = g.dir + .5, top = topPoly(isl, 3);
    let rr = 0;
    while (inPoly(isl.x + Math.sin(side) * (rr + 1), isl.z - Math.cos(side) * (rr + 1), top)) rr++;
    const lx = isl.x + Math.sin(side) * rr, lz = isl.z - Math.cos(side) * rr;
    const lh = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 14, 6).translate(0, 7, 0), mat(0xece6d8));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.2, 2.5, 6).translate(0, 5, 0), mat(0xb9493a));
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: p.light, emissiveIntensity: 0 });
    lampMats.push(lampMat);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.2, 6).translate(0, 15.1, 0), lampMat);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2, 2, 6).translate(0, 17.2, 0), mat(0x3a4140));
    const lg = glow(p.light, 40); lg.position.y = 15.1;
    lh.add(tower, band, lamp, cap, lg);
    lh.position.set(lx, isl.h - .2, lz);
    tgt.add(lh);
  }
  for (const k of Object.keys(main)) { main[k].build(scene); cove[k].build(coveGroup); }
  stilts.build(scene);

  // bell buoys through the fog to Mistreach
  const buoys = BUOYS.map(([x, z]) => {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.4, 6).translate(0, 1.2, 0), mat(0xa8432f));
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 2.2, 4, 1, true).translate(0, 3.9, 0), mat(0x2b2f2f, { side: THREE.DoubleSide, wireframe: true }));
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(.25, .55, .8, 6).translate(0, 3.7, 0), mat(0xc9a24a));
    const lg = glow(0xff8a6a, 16); lg.position.y = 5;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8f2ee, transparent: true, opacity: 0, depthWrite: false }));
    ring.position.y = .4;
    g.add(cone, cage, bell, lg, ring);
    g.position.set(x, 0, z); scene.add(g);
    return { g, ring, x, z, rang: -99 };
  });
  const ringBuoy = (i, t) => { buoys[i].rang = t; };

  // bubbles over chest spots
  const bubbleGeo = new THREE.SphereGeometry(.8, 6, 4), bubbleMat = new THREE.MeshBasicMaterial({ color: 0xe8f6f2, transparent: true, opacity: .8 });
  const bubbles = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.visible = false; scene.add(m); return m; });

  // rocks
  for (const [x, z, rr] of ROCKS) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), mat(0x7d8582));
    m.position.set(x, rr * .3, z); m.scale.y = 1.3; m.rotation.y = x;
    scene.add(m);
  }

  // ---- ships ----
  function hullShape(L, B) {
    return new THREE.Shape([[-B / 2, L / 2], [B / 2, L / 2], [B / 2 + .2, -L * .1], [B * .3, -L * .38], [0, -L / 2], [-B * .3, -L * .38], [-B / 2 - .2, -L * .1]]
      .map(([x, z]) => new THREE.Vector2(x, -z)));
  }
  let sailColor = SAILS.cream, flagColor = FLAGS.coral;
  function sailMesh(w, h, tri) {
    const s = tri ? new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(w, 0), new THREE.Vector2(0, h)])
                  : new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2 * .9, h), new THREE.Vector2(-w / 2 * .9, h)]);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat(sailColor, { side: THREE.DoubleSide }));
    return m;
  }
  function buildShip(type) {
    const L = { fishingBoat: 10, sloop: 13, cog: 17, schooner: 16 }[type], B = { fishingBoat: 3.8, sloop: 4.2, cog: 6.5, schooner: 4.6 }[type];
    const hullCol = { fishingBoat: 0x7a3e2c, sloop: 0x3f5f7a, cog: 0x6a4a30, schooner: 0x2f3a40 }[type];
    const g = new THREE.Group(), sails = [];
    const low = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape(L * .9, B * .75), { depth: 1.2, bevelEnabled: false }).rotateX(-Math.PI / 2), mat(hullCol));
    low.position.y = -1.2;
    const up = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape(L, B), { depth: 1.3, bevelEnabled: false }).rotateX(-Math.PI / 2), [mat(0xa9825c), mat(hullCol)]);
    const trim = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape(L * 1.01, B * 1.02), { depth: .25, bevelEnabled: false }).rotateX(-Math.PI / 2), mat(0xe8dcc4));
    trim.position.y = 1.1;
    g.add(low, up, trim);
    const mast = (z, h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, h, 5).translate(0, h / 2 + 1, 0), mat(0x4a2e20)); m.position.z = z; g.add(m); return m; };
    if (type === 'fishingBoat') {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(B * .7, 2.4, L * .3).translate(0, 2.4, L * .18), mat(0xe8dcc4));
      const roof = new THREE.Mesh(new THREE.BoxGeometry(B * .8, .35, L * .34).translate(0, 3.7, L * .18), mat(0xb9493a));
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.4, 5).translate(-.6, 4.4, L * .26), mat(0x3a3f3c));
      const w = new THREE.Mesh(new THREE.BoxGeometry(B * .72, .7, L * .2).translate(0, 2.8, L * .18), windowMat);
      g.add(cabin, roof, chimney, w);
      mast(-L * .12, 6);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 5, 4).rotateX(-1).translate(0, 5, -L * .3), mat(0x4a2e20));
      g.add(boom);
      const sail = sailMesh(2.6, 4, true); sail.rotation.y = Math.PI / 2; sail.position.set(0, 2.2, -L * .14); g.add(sail); sails.push(sail);
    } else if (type === 'cog') {
      mast(0, 12);
      const sail = sailMesh(9, 8); sail.position.set(0, 4, -.4); g.add(sail); sails.push(sail);
      const castle = new THREE.Mesh(new THREE.BoxGeometry(B * .9, 2.2, L * .22).translate(0, 2.2, L * .36), mat(0x8a6a48));
      const cw = new THREE.Mesh(new THREE.BoxGeometry(B * .92, .6, L * .14).translate(0, 2.4, L * .36), windowMat);
      g.add(castle, cw);
    } else {
      const masts = type === 'schooner' ? [-L * .18, L * .14] : [-L * .05];
      for (const z of masts) {
        mast(z, type === 'schooner' ? 12 : 11);
        const sail = sailMesh(L * .32, 9, true); sail.rotation.y = -Math.PI / 2; sail.position.set(0, 2, z + .2); g.add(sail); sails.push(sail);
      }
      const jib = sailMesh(L * .28, 7, true); jib.rotation.y = Math.PI / 2; jib.position.set(0, 2, masts[0] - .2); g.add(jib); sails.push(jib);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(B * .5, 1.2, L * .16).translate(0, 1.9, L * .3), mat(0xa9825c));
      g.add(cabin);
    }
    const flag = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.6, -.5), new THREE.Vector2(0, -1)])), mat(flagColor, { side: THREE.DoubleSide }));
    flag.rotation.y = Math.PI / 2; flag.position.set(0, type === 'fishingBoat' ? 7 : type === 'cog' ? 13 : 12, type === 'schooner' ? -L * .18 : type === 'fishingBoat' ? -L * .12 : 0);
    g.add(flag);
    const lampM = new THREE.Mesh(new THREE.SphereGeometry(.35, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd98a }));
    lampM.position.set(0, 2.2, -L * .42); g.add(lampM);
    const lg = glow(0xffc070, 12); lg.position.copy(lampM.position); g.add(lg);
    return { group: g, sails, length: L };
  }
  let ship = null, shipKey = '';
  function setShip(type, sail, flag) {
    if (ship) scene.remove(ship.group);
    sailColor = SAILS[sail] ?? SAILS.cream; flagColor = FLAGS[flag] ?? FLAGS.coral;
    ship = buildShip(type); shipKey = type + sail + flag; scene.add(ship.group);
  }

  // ---- loot, shoals, wake ----
  const lootMeshes = new Map();
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff2a0 });
  function lootMesh(kind) {
    const g = new THREE.Group();
    if (kind === 'crate') {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), mat(0x9a6a42)));
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(.8, 0), sparkMat); sp.position.y = 3.2; sp.name = 'spark'; g.add(sp);
    } else if (kind === 'bottle') {
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1.8, 6).rotateZ(1.3), mat(0x5f9a7a, { transparent: true, opacity: .85 })));
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .5, 5).rotateZ(1.3), mat(0xa9825c)); cork.position.set(1.05, .25, 0); g.add(cork);
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(.5, 0), sparkMat); sp.position.y = 2.2; sp.name = 'spark'; g.add(sp);
    } else if (kind === 'moon') {
      g.add(new THREE.Mesh(new THREE.BoxGeometry(3, 1.8, 2).translate(0, .5, 0), mat(0x6a5a8a)));
      g.add(new THREE.Mesh(new THREE.BoxGeometry(3.1, .7, 2.1).translate(0, 1.7, 0), mat(0xc9c2e8)));
      const lg = glow(0xbfd0ff, 18); lg.position.y = 2; lg.material.opacity = 1; g.add(lg);
      glows.splice(glows.indexOf(lg), 1);   // always lit
    } else {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 4.5, 5).rotateZ(Math.PI / 2), mat(0x8a7058));
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.3, .35, 3, 5).rotateZ(Math.PI / 2).rotateY(1), mat(0x7a6048));
      b.position.set(.4, .1, .6); g.add(a, b);
    }
    return g;
  }
  function syncLoot(loot, t) {
    const ids = new Set(loot.map(l => l.id));
    for (const [id, m] of lootMeshes) if (!ids.has(id)) { scene.remove(m); lootMeshes.delete(id); }
    for (const l of loot) {
      let m = lootMeshes.get(l.id);
      if (!m) { m = lootMesh(l.kind); lootMeshes.set(l.id, m); scene.add(m); }
      m.position.set(l.x, waveH(l.x, l.z, t) + .4, l.z);
      m.rotation.y = t * .3 + l.id;
      const sp = m.getObjectByName('spark');
      if (sp) { sp.rotation.y = t * 3; sp.scale.setScalar(.8 + .3 * Math.sin(t * 4 + l.id)); }
    }
  }
  const shoalMeshes = new Map();
  const ringGeo = new THREE.RingGeometry(.94, 1, 32).rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xe8f2ee, transparent: true, opacity: .5, depthWrite: false });
  const fishGeo = new THREE.ConeGeometry(.6, 2.4, 4).rotateX(Math.PI / 2);
  const fishMat = new THREE.MeshBasicMaterial({ color: 0x0e2a2f, transparent: true, opacity: .55 });
  function syncShoals(shoals, t) {
    const ids = new Set(shoals.map(s => s.id));
    for (const [id, m] of shoalMeshes) if (!ids.has(id)) { scene.remove(m); shoalMeshes.delete(id); }
    for (const s of shoals) {
      let g = shoalMeshes.get(s.id);
      if (!g) {
        g = new THREE.Group();
        for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(ringGeo, ringMat.clone()); r.name = 'r' + k; g.add(r); }
        for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(fishGeo, fishMat); f.name = 'f' + k; g.add(f); }
        shoalMeshes.set(s.id, g); scene.add(g);
      }
      g.position.set(s.x, waveH(s.x, s.z, t) + .3, s.z);
      for (let k = 0; k < 3; k++) {
        const r = g.getObjectByName('r' + k), p = (t * .4 + k / 3) % 1;
        r.scale.setScalar(2 + p * 12); r.material.opacity = .55 * (1 - p);
      }
      for (let k = 0; k < 6; k++) {
        const f = g.getObjectByName('f' + k), a = t * .8 + k * 1.05, rr = 3 + (k % 3) * 2;
        f.position.set(Math.cos(a) * rr, -.6, Math.sin(a) * rr); f.rotation.y = -a;
      }
    }
  }
  const wakeGeo = new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 2);
  const wake = Array.from({ length: 40 }, () => {
    const m = new THREE.Mesh(wakeGeo, new THREE.MeshBasicMaterial({ color: 0xeef6f2, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(m); return { m, life: 0 };
  });
  let wakeI = 0, wakeTimer = 0;
  // bow waves: thin foam crests that peel off both sides of the bow and drift outward
  const bowGeo = new THREE.PlaneGeometry(1, .3).rotateX(-Math.PI / 2);
  const bow = Array.from({ length: 48 }, () => {
    const m = new THREE.Mesh(bowGeo, new THREE.MeshBasicMaterial({ color: 0xeef6f2, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(m); return { m, life: 0, vx: 0, vz: 0, k: 0 };
  });
  let bowI = 0, bowTimer = 0, bowSide = 1;

  // ---- lighting through the day ----
  const C = (h) => new THREE.Color(h);
  const DAYC = { fog: C(0xaecfcf), sky: C(0xdff3f2), sun: C(0xfff1d6) };
  const DUSK = { fog: C(0xd6a585), sky: C(0xf0c49a), sun: C(0xff9a5a) };
  const NIGHT = { fog: C(0x14283f), sky: C(0x4a5f8f), sun: C(0x9aaee0) };
  const fogC = new THREE.Color(), skyC = new THREE.Color(), sunC = new THREE.Color();
  function light(dark, lanternRange, mist, fullMoon) {
    const a = dark < .5 ? DAYC : DUSK, b = dark < .5 ? DUSK : NIGHT, k = dark < .5 ? dark * 2 : (dark - .5) * 2;
    fogC.copy(a.fog).lerp(b.fog, k); skyC.copy(a.sky).lerp(b.sky, k); sunC.copy(a.sun).lerp(b.sun, k);
    scene.fog.color.copy(fogC); scene.background.copy(fogC);
    hemi.color.copy(skyC); hemi.intensity = 1.25 - dark * .6;
    sun.color.copy(sunC); sun.intensity = 2.1 - dark * 1.4 + (fullMoon ? dark * .8 : 0);
    const nightFar = 150 + lanternRange * 1.3;
    // the camera is ~140 m from the boat: full mist keeps the boat and its surroundings faintly visible
    scene.fog.near = (175 - dark * 50) * (1 - mist * .45);
    scene.fog.far = Math.max(scene.fog.near + 60, (420 + (nightFar - 420) * dark) * (1 - mist * .5));
    windowMat.emissiveIntensity = dark * 1.6 + .1;
    for (const m of lampMats) m.emissiveIntensity = .3 + dark * 2.5;
    lantern.intensity = dark * 2.2; lantern.distance = 20 + lanternRange * 1.2;
    portGlow.intensity = dark * 3;
    for (const sp of glows) sp.material.opacity = Math.min(1, dark * 1.2);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  // one frame: ship pose, camera, effects
  function frame({ x, z, heading, speed, roll = 0, sail, type, sailColor: sc, flagColor: fc, t, dark, fullMoon, lanternRange, loot, shoals, nearPort, dt, coveOpen, dive = [] }) {
    if (type + sc + fc !== shipKey) setShip(type, sc, fc);
    if (coveOpen !== coveGroup.visible) { coveGroup.visible = coveOpen; wuni.uDist.value = distanceTexture(coveOpen); }
    // buoys bob; a rung bell sends out a ring
    for (const b of buoys) {
      b.g.position.y = waveH(b.x, b.z, t) - .2;
      b.g.rotation.z = Math.sin(t * 1.3 + b.x) * .08;
      const k = Math.min(1, (t - b.rang) / 2.5);
      b.ring.scale.setScalar(2 + k * 14); b.ring.material.opacity = (1 - k) * .7;
    }
    // bubbles rise over nearby chest spots
    let bi = 0;
    for (const sp of dive) for (let k = 0; k < 6 && bi < bubbles.length; k++, bi++) {
      const m = bubbles[bi], ph = (t * .6 + k / 6 + sp.x * .01) % 1;
      m.visible = true;
      m.position.set(sp.x + Math.sin(k * 2.1 + t * .3) * 5, waveH(sp.x, sp.z, t) + .8 + ph * 1.5, sp.z + Math.cos(k * 1.7) * 5);
      m.scale.setScalar(1 - ph * .6);
    }
    for (; bi < bubbles.length; bi++) bubbles[bi].visible = false;
    const y = waveH(x, z, t);
    ship.group.position.set(x, y + .2, z);
    ship.group.rotation.set(
      (waveH(x + Math.sin(heading) * 4, z - Math.cos(heading) * 4, t) - y) * .08,
      -heading,
      (waveH(x + Math.cos(heading) * 2, z + Math.sin(heading) * 2, t) - y) * .1 - roll * .22, 'YXZ');
    for (const s of ship.sails) s.scale.y = .15 + .85 * sail / 4;
    lantern.position.set(x + Math.sin(heading) * 4, 5, z - Math.cos(heading) * 4);
    if (nearPort) portGlow.position.set(nearPort.x, 10, nearPort.z);
    camera.position.set(x, 112, z + 88);
    camera.lookAt(x, 0, z - 4);
    updateWater(x, z, t);
    syncLoot(loot, t);
    syncShoals(shoals, t);
    // wake puffs behind the stern
    wakeTimer -= dt;
    if (speed > 1.5 && wakeTimer <= 0) {
      wakeTimer = .12;
      const w = wake[wakeI++ % wake.length], back = ship.length * .5;
      w.m.position.set(x - Math.sin(heading) * back + (Math.random() - .5) * 2, y + .5, z + Math.cos(heading) * back + (Math.random() - .5) * 2);
      w.life = 1;
    }
    // bow waves: a faint lapping at rest, a V of crests when sailing
    bowTimer -= dt;
    if (bowTimer <= 0) {
      const k = Math.min(1, speed / 6), fx = Math.sin(heading), fz = -Math.cos(heading), rx = -fz, rz = fx;
      bowTimer = speed > .5 ? Math.max(.05, .35 / speed) : .7;
      bowSide = -bowSide;
      const b = bow[bowI++ % bow.length], fwd = ship.length * (.15 + .25 * k), side = ship.length * .12;
      b.m.position.set(x + fx * fwd + rx * side * bowSide, y + .45, z + fz * fwd + rz * side * bowSide);
      const out = .6 + speed * .3;                       // outward drift; the boat itself sails on and leaves the V
      b.vx = rx * bowSide * out; b.vz = rz * bowSide * out;
      const ax = -fx + rx * bowSide * .45, az = -fz + rz * bowSide * .45;   // crest lies along the V's arm
      b.m.rotation.y = Math.atan2(-az, ax);
      b.k = .12 + .5 * k; b.life = 1;
    }
    for (const b of bow) if (b.life > 0) {
      b.life -= dt * .55;
      b.m.position.x += b.vx * dt; b.m.position.z += b.vz * dt;
      b.m.position.y = waveH(b.m.position.x, b.m.position.z, t) + .45;
      b.m.material.opacity = Math.max(0, Math.sin(Math.PI * Math.min(1, b.life * 1.2))) * b.k;
      b.m.scale.set(1.5 + (1 - b.life) * (2 + b.k * 6), 1, 1 + (1 - b.life) * .8);
    }
    for (const w of wake) if (w.life > 0) {
      w.life -= dt * .5;
      w.m.material.opacity = Math.max(0, w.life) * .6;
      w.m.scale.setScalar(1 + (1 - w.life) * 3);
    }
    // the fog bank on the way to Mistreach
    const mist = Math.max(0, Math.min(1, (-z - 600) / 250)) * Math.max(0, Math.min(1, 1 - (Math.abs(x - 150) - 350) / 200));
    light(dark, lanternRange, mist, fullMoon);
    renderer.render(scene, camera);
  }

  // world → screen, for prompts and edge markers
  const v3 = new THREE.Vector3();
  function project(x, z) {
    v3.set(x, 1, z).project(camera);
    return { x: (v3.x + 1) / 2 * canvas.clientWidth, y: (1 - v3.y) / 2 * canvas.clientHeight, behind: v3.z > 1 };
  }
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function pointerToWater(px, py) {
    ray.setFromCamera({ x: px / canvas.clientWidth * 2 - 1, y: -(py / canvas.clientHeight) * 2 + 1 }, camera);
    return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
  }

  return { frame, resize, project, pointerToWater, ringBuoy, ships: Object.keys(SHIPS) };
}
