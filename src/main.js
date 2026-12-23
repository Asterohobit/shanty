// Game loop, input, interactions and the HTML interface.
import * as L from './logic.js';
import { GOODS, PORTS, ISLANDS, ROCKS, SHIPS, PARTS, PERKS, STORY, KNOT, DAY_SEC, MAP_EDGE, BUOYS, SAILS, FLAGS } from './data.js';
import { t, tr, setLang, getLang, browserLang, LANGS } from './i18n.js';
import { createWorld } from './world.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gname = id => t('good.' + id), pname = id => t('port.' + id);

// ---------- save ----------
let stored = null;
try { stored = localStorage.getItem(L.SAVE_KEY); } catch { /* storage blocked: play without saving */ }
let S = (stored && L.loadSave(stored)) || L.newSave();
L.setCoveOpen(S.story.flags.coveFound);
function save() {
  if (mode === 'title') return;
  try { localStorage.setItem(L.SAVE_KEY, JSON.stringify(S)); } catch { /* full or blocked */ }
}
setInterval(save, 10000);
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else last = performance.now(); });

// ---------- runtime state (not saved) ----------
let mode = 'title';                 // title | sail | harbor | fish | menu | chart | perk
const mo = { vx: 0, vz: 0, ang: 0 }; // ship velocity (units/s) and turn rate; heading lives in S.ship
const speed = () => Math.hypot(mo.vx, mo.vz);
const halt = () => { mo.vx = mo.vz = mo.ang = 0; };
let braking = false, turnKey = 0, hitCool = 0, edgeCool = 0, tendT = 0, hudT = 0, clock = 0;
let shoals = [], shoalId = 1, action = null, here = null, tab = 'market', fishing = null;
const keys = new Set(), mouse = { steer: false, x: 0, y: 0 };

const world = createWorld($('c'));
addEventListener('resize', world.resize);
world.resize();

// ---------- language ----------
function langButtons(el) {
  el.innerHTML = Object.entries(LANGS).map(([k, n]) => `<button class="${k === getLang() ? '' : 'ghost'}" data-lang="${k}">${n}</button>`).join('');
}
function applyLang(l) {
  S.settings.lang = l; setLang(l);
  langButtons($('langs1')); langButtons($('langs2'));
  $('play').textContent = t(stored ? 'continue' : 'start');
  if (mode === 'harbor') renderHarbor();
  hudT = 0;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) applyLang(b.dataset.lang); });
applyLang(S.settings.lang || browserLang());
$('fresh').style.display = stored ? '' : 'none';

// ---------- toasts ----------
function toast(msg) {
  const d = document.createElement('div'); d.textContent = msg;
  $('toasts').append(d);
  setTimeout(() => d.remove(), 4000);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
}

// ---------- overlays ----------
function show(id, on) { $(id).classList.toggle('show', on); }
function setMode(m) {
  for (const id of ['title', 'fish', 'harbor', 'menu', 'perk', 'chart', 'dive']) show(id, id === m);
  mode = m;
  if (m === 'sail') $('c').focus();
}
$('play').onclick = () => { setMode('sail'); stored = 'x'; };
let sure = false;
function freshGame(btn) {
  if (!sure) { sure = true; btn.textContent = t('newGameSure'); return; }
  sure = false; btn.textContent = t('newGame');
  const lang = S.settings.lang;
  S = L.newSave(); S.settings.lang = lang; L.setCoveOpen(false);
  halt(); shoals = []; stored = 'x';
  setMode('sail'); save();
}
$('fresh').onclick = e => freshGame(e.currentTarget);
$('restart').onclick = e => freshGame(e.currentTarget);
$('resume').onclick = () => setMode('sail');
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('exp').value); $('copy').textContent = t('copied'); }
  catch { $('exp').select(); }
};
$('load').onclick = () => {
  const s = L.loadSave($('imp').value.trim());
  if (!s) { $('impmsg').textContent = t('badSave'); return; }
  S = s; L.setCoveOpen(S.story.flags.coveFound); halt(); shoals = []; $('imp').value = ''; $('impmsg').textContent = '';
  applyLang(S.settings.lang || getLang()); save(); setMode('sail');
};
function openMenu() {
  $('exp').value = JSON.stringify(S); $('copy').textContent = t('copy'); sure = false;
  $('restart').textContent = t('newGame');
  cosmetics(); setMode('menu');
}

function cosmetics() {
  const btns = (obj, kind) => Object.entries(obj).map(([id, color]) => ({ id, color })).filter(c => S.cosmetics.owned.includes(kind + '.' + c.id))
    .map(c => `<button class="${S.cosmetics[kind] === c.id ? '' : 'ghost'}" data-cos="${kind}.${c.id}"><i style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;background:#${c.color.toString(16).padStart(6, '0')}"></i>${t('col.' + c.id)}</button>`).join('');
  $('cosm').innerHTML = `<h3>${t('colours')}</h3><p class="mute">${t('sails')}</p><div class="row">${btns(SAILS, 'sail')}</div><p class="mute">${t('flag')}</p><div class="row">${btns(FLAGS, 'flag')}</div>`;
}
$('cosm').onclick = e => { const b = e.target.closest('[data-cos]'); if (!b) return; const [k, v] = b.dataset.cos.split('.'); S.cosmetics[k] = v; cosmetics(); };

// ---------- input ----------
const sailUp = () => { S.ship.sail = Math.min(4, S.ship.sail + 1); braking = false; };
const sailDown = () => { S.ship.sail = Math.max(0, S.ship.sail - 1); };
addEventListener('keydown', e => {
  if (e.target.tagName === 'TEXTAREA') return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === 'Escape') {
    if (mode === 'sail') openMenu();
    else if (mode === 'fish') stopFishing();
    else if (mode === 'dive') { diving = null; setMode('sail'); }
    else if (['menu', 'chart', 'harbor'].includes(mode)) setMode('sail');
    return;
  }
  if (mode === 'fish' && e.code === 'KeyE') return castNet();
  if (mode === 'chart' && e.code === 'KeyM') return setMode('sail');
  if (mode !== 'sail' && mode !== 'chart') return;   // the chart is an overlay: you keep sailing
  if (e.code === 'KeyW' || e.code === 'ArrowUp') sailUp();
  if (e.code === 'KeyS' || e.code === 'ArrowDown') sailDown();
  if (e.code === 'Space') { S.ship.sail = 0; braking = true; }
  if (e.code === 'KeyE' && mode === 'sail') interact();
  if (e.code === 'KeyM') openChart();
  if (e.code === 'KeyR') { const why = L.emergencyRepair(S); toast(why ? tr(why) : t('patched')); }
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space') braking = false; });
addEventListener('blur', () => { keys.clear(); braking = false; mouse.steer = false; });
const cv = $('c');
cv.addEventListener('pointerdown', e => {
  cv.focus(); mouse.x = e.clientX; mouse.y = e.clientY;
  if (mode !== 'sail') return;
  if (e.button === 0) { mouse.steer = true; cv.setPointerCapture(e.pointerId); }
  if (e.button === 2) { S.ship.sail = 0; braking = true; }
});
cv.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
cv.addEventListener('pointerup', e => { if (e.button === 0) mouse.steer = false; if (e.button === 2) braking = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
// the wheel zooms: 0 = the default, furthest view; 1 = half as far and a flatter angle
let zoom = 0;
cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0, Math.min(1, zoom - Math.sign(e.deltaY) * .12)); }, { passive: false });
$('prompt').addEventListener('click', interact);

// ---------- time ----------
function advanceTime(dt) {
  S.t += dt;
  if (S.t < DAY_SEC) return;
  S.t -= DAY_SEC; S.day++;
  toast(t('newDay', { d: S.day }));
  const gone = L.dropSpoiled(S).reduce((a, c) => a + c.n, 0);
  if (gone) toast(t('spoiled', { n: gone }));
  for (const m of L.expireMissions(S)) toast(t('expired', { what: missionText(m) }));
}
const isNight = () => L.phase(S.t) === 'night';

// ---------- sailing ----------
function sail(dt) {
  const st = L.shipStats(S), sh = S.ship;
  const top = st.speed * KNOT * (L.wrecked(S) ? .5 : 1);
  let dir = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dir -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dir += 1;
  if (mouse.steer && !dir) {
    const p = world.pointerToWater(mouse.x, mouse.y);
    if (p) {
      let d = Math.atan2(p.x - sh.x, -(p.z - sh.z)) - sh.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      dir = Math.max(-1, Math.min(1, d * 2));
    }
  }
  const m = { vx: mo.vx, vz: mo.vz, heading: sh.heading, ang: mo.ang };
  L.stepShip(m, { target: braking ? 0 : top * sh.sail / 4, braking, dir }, st, top, SHIPS[sh.type].grip, dt);
  mo.vx = m.vx; mo.vz = m.vz; mo.ang = m.ang; sh.heading = m.heading;

  const fx = Math.sin(sh.heading), fz = -Math.cos(sh.heading), len = shipLen();
  const nx = sh.x + mo.vx * dt, nz = sh.z + mo.vz * dt;
  const solid = L.solidAt(nx + fx * len, nz + fz * len) || L.solidAt(nx, nz);
  hitCool -= dt;
  if (solid) {
    if (hitCool <= 0) {
      const dmg = L.damageFromSpeed(speed() / KNOT);
      if (dmg) {
        const wasOk = !L.wrecked(S), r = L.applyDamage(S, dmg, solid);
        toast(t('hit', { n: r.dmg }));
        if (r.broke) toast(t('broke'));
        if (wasOk && L.wrecked(S)) toast(t('wreckedNow'));
      }
      hitCool = 1;
    }
    halt();
  } else { sh.x = nx; sh.z = nz; }
  edgeCool -= dt;
  if (Math.abs(sh.x) > MAP_EDGE || Math.abs(sh.z) > MAP_EDGE) {
    sh.x = Math.max(-MAP_EDGE, Math.min(MAP_EDGE, sh.x)); sh.z = Math.max(-MAP_EDGE, Math.min(MAP_EDGE, sh.z));
    mo.vx *= .9; mo.vz *= .9;
    if (edgeCool <= 0) { toast(t('edge')); edgeCool = 6; }
  }
  if (speed() > 2) S.story.flags.sailed = true;

  tendT -= dt;
  if (tendT <= 0) { tendT = 1.5; tend(); }
  action = findAction();
}
const shipLen = () => ({ fishingBoat: 5, sloop: 6.5, cog: 8.5, schooner: 8 })[S.ship.type];

const COVE = ISLANDS.find(i => i.hidden);
function tend() {
  const sh = S.ship, coveOpen = !!S.story.flags.coveFound;
  L.tendLoot(S, sh.x, sh.z);
  for (const isl of ISLANDS) if ((!isl.hidden || coveOpen) && !S.world.seen.includes(isl.id) && Math.hypot(sh.x - isl.x, sh.z - isl.z) < isl.r + 220) S.world.seen.push(isl.id);
  const lh = L.portGeo('lanternhold').village;
  if (!S.world.seen.includes('lanternhold') && Math.hypot(sh.x - lh.x, sh.z - lh.z) < 260) S.world.seen.push('lanternhold');
  // shoals: three around the ship, never saved
  shoals = shoals.filter(s => Math.hypot(s.x - sh.x, s.z - sh.z) < 520 && s.casts > 0);
  for (let tries = 0; shoals.length < 3 && tries < 10; tries++) {
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
    const x = sh.x + Math.sin(a) * d, z = sh.z - Math.cos(a) * d;
    if (L.solidAt(x, z) || L.coastDistance(x, z) < 20) continue;
    shoals.push({ id: shoalId++, x, z, casts: 3 + Math.floor(Math.random() * 3) });
  }
  // verse 6: the spice race runs out after half a day
  if (L.storyIndex(S) === 11 && L.now(S) - S.story.flags.raceStart > DAY_SEC / 2) { delete S.story.flags.raceStart; toast(t('raceLate')); }
  // verse 7: on a full-moon night Granny's cove rises
  if (L.storyIndex(S) === 12 && isNight() && L.isFullMoon(S.day) && Math.hypot(sh.x - COVE.x, sh.z - COVE.z) < 320) {
    S.story.flags.coveFound = true; L.setCoveOpen(true); toast(t('storyDone.12'));
    if (L.solidAt(sh.x, sh.z)) {             // don't trap the ship inside the new island
      const a = Math.atan2(sh.x - COVE.x, sh.z - COVE.z);
      sh.x = COVE.x + Math.sin(a) * COVE.r * 1.5; sh.z = COVE.z + Math.cos(a) * COVE.r * 1.5;
    }
  }
}

// ---------- bell buoys: they chime through the fog; sail close to ring one ----------
let audio = null, chimeT = 0;
function bell(vol, pan) {
  try {
    audio ||= new AudioContext();
    const t0 = audio.currentTime, g = audio.createGain(), p = audio.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + 2.6);
    g.connect(p).connect(audio.destination);
    for (const [f, k] of [[660, 1], [1320, .4], [1980, .15]]) {
      const o = audio.createOscillator(), og = audio.createGain();
      o.frequency.value = f; og.gain.value = k; o.connect(og).connect(g); o.start(t0); o.stop(t0 + 2.7);
    }
  } catch { /* no audio: the rings still show */ }
}
function buoys(dt) {
  const sh = S.ship, f = S.story.flags;
  chimeT -= dt;
  const chime = chimeT <= 0;
  if (chime) chimeT = 3.5;
  BUOYS.forEach(([x, z], i) => {
    const d = Math.hypot(x - sh.x, z - sh.z);
    // buoys are numbered south to north; progress is the furthest one rung, so skipped ones never matter
    if (d < 22 && i + 1 > (f.bells || 0)) {
      f.bells = i + 1;
      world.ringBuoy(i, clock); bell(.35, 0);
      toast(t('bellRung', { n: f.bells }));
    }
    if (chime && d < 320) {                  // a distant chime, panned toward the buoy
      world.ringBuoy(i, clock - i * .3);
      const p = world.project(x, z);
      bell(.25 * (1 - d / 320) ** 1.5, (p.x / innerWidth) * 2 - 1);
    }
  });
}

// ---------- actions ----------
const placeName = id => { const p = PORTS.find(p => p.island === id); return p ? pname(p.id) : t('isl.' + id); };
const riddleText = h => t(h.deep ? 'riddleDeep' : 'riddle', { dir: t('dir.' + h.dir), place: placeName(h.place) });
function findAction() {
  const sh = S.ship, here = { x: sh.x, z: sh.z };
  let best = null;
  const consider = (d, a) => { if (!best || d < best.d) best = { ...a, d }; };
  for (const p of PORTS) {
    if (p.hidden && !S.story.flags.coveFound) continue;
    const d = L.dist(here, L.portGeo(p.id).dock); if (d < 26) consider(d, { kind: 'dock', port: p.id });
  }
  for (const l of S.world.loot) { const d = L.dist(here, l); if (d < 10) consider(d, { kind: l.kind, loot: l }); }
  for (const s of shoals) { const d = L.dist(here, s); if (d < 15) consider(d, { kind: speed() > 1.5 ? 'slow' : 'fish', shoal: s }); }
  for (const sp of L.diveSpots(S)) { const d = L.dist(here, sp); if (d < 14) consider(d, { kind: speed() > 1.5 ? 'slowDive' : 'dive', spot: sp }); }
  if (best && ['crate', 'bottle', 'moon'].includes(best.kind) && L.wrecked(S)) best.kind = 'wrecked';
  return best;
}
function actionText(a) {
  if (a.kind === 'dock') return t('act.dock', { port: pname(a.port) });
  return t({ crate: 'act.crate', drift: 'act.drift', fish: 'act.fish', slow: 'act.slow', wrecked: 'act.wrecked',
    bottle: 'act.bottle', moon: 'act.moon', dive: 'act.dive', slowDive: 'act.slowDive' }[a.kind]);
}
function gotBottle(h) { toast(h ? t('bottleGot', { riddle: riddleText(h) }) : t('bottleSoggy')); }
function gotCosmetic(c) {
  if (!c) return;
  const [kind, name] = c.split('.');
  toast(t('cosmeticGot', { what: `${t(kind === 'sail' ? 'sails' : 'flag')}: ${t('col.' + name)}` }));
}
function interact() {
  const a = action;
  if (mode !== 'sail' || !a) return;
  if (a.kind === 'dock') return openHarbor(a.port);
  if (a.kind === 'fish') return startFishing(a.shoal);
  if (a.kind === 'dive') return startDive(a.spot);
  if (['wrecked', 'slow', 'slowDive'].includes(a.kind)) return toast(actionText(a));
  if (a.kind === 'crate') {
    const first = !a.loot.left, r = L.openCrate(S, a.loot);
    if ('bottle' in r) gotBottle(r.bottle);
    else if (r.coins) toast(t('crateCoins', { n: r.coins }));
    else if (!r.n) toast(t('holdFull'));
    else toast(t(r.n < r.want ? 'crateFull' : 'crateGoods', { n: r.n, want: r.want, good: gname(r.id) }));
    if (first) { S.story.flags.crate = true; levelUpXp(10); }
    if (r.n < r.want) { a.loot.left = { id: r.id, n: r.want - r.n }; return; }   // the rest keeps floating
  }
  if (a.kind === 'bottle') { gotBottle(L.makeHunt(S)); levelUpXp(10); }
  if (a.kind === 'moon') { const r = L.openMoonChest(S); toast(t('moonGot', { c: r.coins })); gotCosmetic(r.cosmetic); levelUpXp(40); }
  if (a.kind === 'drift') {
    const n = L.addCargo(S, 'driftwood', 1 + Math.floor(L.rand(S) * 3), S.day);
    toast(n ? t('driftGot', { n }) : t('holdFull'));
    if (!n) return;
  }
  S.world.loot = S.world.loot.filter(l => l !== a.loot);
}

// ---------- diving ----------
let diving = null;
function startDive(spot) {
  const why = L.diveBlock(S, spot);
  if (why) return toast(tr(why));
  halt(); S.ship.sail = 0;
  diving = { spot, t: 0 };
  setMode('dive');
}
function diveTick(dt) {
  diving.t += dt;
  $('divebar').firstChild.style.width = Math.min(100, diving.t / L.diveTime(S) * 100) + '%';
  if (diving.t < L.diveTime(S)) return;
  const r = L.openChest(S, diving.spot);
  if (diving.spot.story) toast(t('storyDone.7'));
  else {
    toast(t('chestCoins', { c: r.coins }));
    if (r.finds.length) toast(t('chestFinds', { list: r.finds.map(gname).join(', ') }));
    gotCosmetic(r.cosmetic);
  }
  diving = null; setMode('sail'); save();
}

function levelUpXp(n) { if (L.addXp(S, n)) toast(t('levelUp', { n: L.levelFor(S.captain.xp) })); }

// ---------- fishing ----------
function startFishing(shoal) {
  halt(); S.ship.sail = 0;
  fishing = { shoal, zone: .2 + Math.random() * .6, t0: clock, msg: '' };
  setMode('fish'); drawFish();
}
function stopFishing() { fishing = null; setMode('sail'); }
const markerPos = () => (Math.sin((clock - fishing.t0) * 2.4 - Math.PI / 2) + 1) / 2;
function drawFish() {
  const w = L.shipStats(S).netZone;
  $('fishzone').style.left = (fishing.zone - w / 2) * 100 + '%';
  $('fishzone').style.width = w * 100 + '%';
  $('fishinfo').textContent = `${fishing.msg} ${t('castsLeft', { n: fishing.shoal.casts })}`;
}
function castNet() {
  const st = L.shipStats(S), off = Math.abs(markerPos() - fishing.zone), s = fishing.shoal;
  if (off < st.netZone / 2) {
    const ph = L.phase(S.t), coral = L.portGeo('coralhaven').dock;
    const fish = L.pickFish(S, { night: ph === 'night', dawn: ph === 'dawn', deep: L.coastDistance(s.x, s.z) > 150, reef: L.dist(s, coral) < 220 });
    const perfect = off < st.netZone / 6;
    const n = 1 + (perfect && S.upgrades.net >= 3 ? 1 : 0) + (S.captain.perks.includes('luckyHook') && L.rand(S) < .15 ? 1 : 0);
    const got = L.addCargo(S, fish, n, S.day);
    fishing.msg = got ? `${perfect ? t('perfect') + ' ' : ''}${t('caught', { n: got, fish: gname(fish) })}.` : t('holdFull');
    if (got) { S.story.flags.fish = true; levelUpXp(5 * got); }
  } else fishing.msg = t('missed');
  s.casts--;
  fishing.zone = .15 + Math.random() * .7;
  fishing.t0 = clock - Math.random() * 2;
  if (s.casts <= 0) { toast(fishing.msg); toast(t('shoalGone')); shoals = shoals.filter(x => x !== s); return stopFishing(); }
  drawFish();
}
$('fish').addEventListener('pointerdown', e => { if (mode === 'fish' && !e.target.closest('button')) castNet(); });

// ---------- harbor ----------
function openHarbor(id) {
  const p = PORTS.find(x => x.id === id), idx = L.storyIndex(S);
  halt(); S.ship.sail = 0; here = id; tab = p.home ? 'repair' : 'market';
  if (!S.world.seen.includes(id)) S.world.seen.push(id);
  for (const m of L.turnIn(S, id)) toast(t('turnedIn', { n: m.reward }));
  // story moments that happen on arrival
  if (id === 'pinecove' && L.storyIndex(S) === 4 && L.countOf(S, 'salt') >= 10) {
    L.removeCargo(S, 'salt', 10); S.coins += 200; L.addRep(S, id, 10); levelUpXp(100);
    S.story.flags.pinecoveSalt = true; toast(t('storyDone.4'));
  }
  if (id === 'lanternhold' && L.storyIndex(S) === 5 && isNight()) {
    S.coins += 150; L.addRep(S, id, 10); levelUpXp(100);
    S.story.flags.lanternNight = true; toast(t('storyDone.5'));
  }
  const story = (step, flag, coins, extra) => {
    if (idx !== step) return;
    S.story.flags[flag] = extra ?? true; S.coins += coins;
    if (coins) { L.addRep(S, id, 10); levelUpXp(100); }
    toast(t('storyDone.' + step));
  };
  if (id === 'coralhaven') story(6, 'coralArrive', 0);
  if (id === 'mistreach') story(9, 'mistreach', 150);
  if (id === 'sunspire') story(10, 'raceStart', 0, L.now(S));
  if (id === 'lanternhold' && idx === 11 && L.countOf(S, 'spice') >= 8) { L.removeCargo(S, 'spice', 8); story(11, 'raceDone', 300); }
  if (id === 'cove') story(13, 'coveHome', 0);
  setMode('harbor'); renderHarbor(); save();
}
function missionText(m) {
  return m.good === 'letter' ? t('courierLine', { port: pname(m.to) }) : t('missionLine', { n: m.n, good: gname(m.good), port: pname(m.to) });
}
function renderHarbor() {
  const p = PORTS.find(x => x.id === here), rep = S.rep[here] || 0;
  const closed = isNight() && !p.nightMarket && !p.hut;
  const tabs = p.hut ? ['market'] : p.home ? ['repair'] : ['market', 'board', ...(p.parts.length || p.shipyard ? ['shipyard'] : []), 'repair'];
  const name = { market: 'tabMarket', board: 'tabBoard', shipyard: 'tabShipyard', repair: 'tabRepair' };
  let body = '';
  if ((tab === 'market' || tab === 'shipyard') && closed) body = `<p>${esc(t('nightClosed'))}</p>`;
  else if (tab === 'market') body = marketHtml(p);
  else if (tab === 'board') body = boardHtml();
  else if (tab === 'shipyard') body = shipyardHtml(p);
  else body = repairHtml();
  $('harborc').innerHTML = `
    <div class="row" style="justify-content:space-between"><h2>${esc(pname(here))}</h2><button data-a="leave">${esc(t('castOff'))}</button></div>
    <p class="mute">${esc(t('blurb.' + here))}${p.hut || p.home ? '' : ` · ${esc(t('tier.' + L.repTier(rep)))} (${Math.floor(rep)})`} · <span class="coin"></span>${S.coins}</p>
    <div class="tabs">${tabs.map(k => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${esc(t(name[k]))}</button>`).join('')}</div>
    ${body}
    <p class="mute" style="margin-top:12px">${esc(t('hold', { a: L.slotsUsed(S), b: L.shipStats(S).hold }))}</p>`;
}
function marketHtml(p) {
  // huts only deal in their own kind of good
  const ids = p.hut ? p.wants : [...new Set([...p.makes, ...S.cargo.map(c => c.id), ...p.wants])];
  const rows = ids.map(id => {
    const q = L.quote(S, here, id), have = L.countOf(S, id), canBuy = L.canBuyHere(here, id);
    const tags = (p.makes.includes(id) ? `<span class="tag">${esc(t('made'))}</span>` : '') + (p.wants.includes(id) ? `<span class="tag w">${esc(t('wanted'))}</span>` : '');
    return `<tr><td>${esc(gname(id))}${tags}</td><td class="n">${have}</td>
      <td class="n">${canBuy ? q.buy : '–'}</td><td class="n">${q.sell}</td>
      <td><div class="row">
        ${canBuy ? `<button class="ghost" data-a="buy" data-g="${id}" data-n="1">${esc(t('buy1'))}</button><button class="ghost" data-a="buy" data-g="${id}" data-n="5">${esc(t('buy5'))}</button>` : ''}
        ${have ? `<button class="ghost" data-a="sell" data-g="${id}" data-n="1">${esc(t('sell1'))}</button><button data-a="sell" data-g="${id}" data-n="999">${esc(t('sellAll'))}</button>` : ''}
      </div></td></tr>`;
  }).join('');
  return `<table><thead><tr><th>${esc(t('colGood'))}</th><th>${esc(t('colHold'))}</th><th>${esc(t('colBuy'))}</th><th>${esc(t('colSell'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
}
function timeLimit(m) {
  const n = m.due ? Math.max(1, Math.ceil((m.due - L.now(S)) / DAY_SEC)) : m.days;
  return t((m.due ? 'daysLeft' : 'withinDays') + (n === 1 ? '1' : ''), { n });
}
function missionItem(m, button) {
  return `<div class="item"><div><b>${esc(t('mission.' + m.type))}</b> · ${esc(missionText(m))}
    <small>${m.days ? esc(timeLimit(m)) + ' · ' : ''}${esc(t('reward', { c: m.reward }))}${!button && L.missionReady(S, m) ? ' · ' + esc(t('ready')) : ''}</small></div>${button || ''}</div>`;
}
function boardHtml() {
  const offers = L.offers(S, here);
  return `<h3>${esc(t('offers'))}</h3>${offers.length ? offers.map(o => missionItem(o, `<button data-a="accept" data-id="${o.id}">${esc(t('accept'))}</button>`)).join('') : `<p class="mute">${esc(t('none'))}</p>`}
    <h3>${esc(t('active', { n: S.missions.active.length }))}</h3>${S.missions.active.map(m => missionItem(m)).join('') || `<p class="mute">${esc(t('none'))}</p>`}`;
}
function shipyardHtml(p) {
  const max = SHIPS[S.ship.type].max;
  let h = `<h3>${esc(t('upgrades'))} · ${esc(t('ship.' + S.ship.type))}</h3>`;
  h += p.parts.length ? p.parts.map(id => {
    const lvl = S.upgrades[id], why = L.upgradeBlock(S, id), c = L.upgradeCost(id, lvl + 1);
    const can = lvl < max[id];
    const cost = can ? (c.good ? t('costGoods', { c: c.coins, n: c.n, good: gname(c.good) }) : t('cost', { c: c.coins })) : '';
    return `<div class="item"><div><b>${esc(t('part.' + id))}</b> · ${esc(t('level', { a: lvl, b: max[id] }))}
      <small>${can ? esc(t(`fx.${id}.${lvl + 1}`)) + ' · ' + esc(cost) : esc(tr(why))}</small></div>
      ${can ? `<button data-a="upgrade" data-id="${id}" ${why ? 'disabled title="' + esc(tr(why)) + '"' : ''}>${esc(why ? tr(why) : t('buyIt'))}</button>` : ''}</div>`;
  }).join('') : `<p class="mute">${esc(t('noParts'))}</p>`;
  if (p.shipyard) {
    h += `<h3>${esc(t('ships'))}</h3><p class="mute">${esc(t('tradeIn', { ship: t('ship.' + S.ship.type), c: L.tradeIn(S) }))}</p>`;
    h += Object.entries(SHIPS).filter(([, b]) => b.price).map(([id, b]) => {
      const why = L.shipBlock(S, id);
      return `<div class="item"><div><b>${esc(t('ship.' + id))}</b> · <span class="coin"></span>${b.price}
        <small>${esc(t('shipStats', { kn: b.speed, hp: b.hp, hold: b.hold }))}</small></div>
        <button data-a="ship" data-id="${id}" ${why ? 'disabled' : ''}>${esc(why ? tr(why) : t('buyIt'))}</button></div>`;
    }).join('');
  }
  return h;
}
function repairHtml() {
  const st = L.shipStats(S), q = L.repairQuote(S, here);
  return `<p>${esc(t('repairStatus', { a: S.ship.hp, b: st.hp }))} · ${esc(t('perHp', { c: L.repairPerHp(S, here) }))}</p>
    ${q.missing ? `<div class="row"><button data-a="repair" ${S.coins < 1 ? 'disabled' : ''}>${esc(S.coins >= q.cost ? t('repairAll', { c: q.cost }) : t('repairSome'))}</button></div>` : `<p class="mute">${esc(t('repairFull'))}</p>`}`;
}
$('harbor').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; return renderHarbor(); }
  const { a, g, id } = b.dataset, n = +b.dataset.n;
  if (a === 'leave') return setMode('sail');
  if (a === 'sell') { const had = L.countOf(S, g), c = L.sell(S, here, g, n); toast(t('sold', { n: had - L.countOf(S, g), good: gname(g), c })); }
  if (a === 'buy') { const k = L.buy(S, here, g, n); toast(k ? t('bought', { n: k, good: gname(g) }) : t(L.slotsUsed(S) >= L.shipStats(S).hold ? 'holdFull' : 'noCoins')); }
  if (a === 'accept') {
    const o = L.offers(S, here).find(x => x.id === id), why = o && L.accept(S, o);
    toast(why ? tr(why) : t('accepted'));
  }
  if (a === 'upgrade') { const why = L.buyUpgrade(S, id); toast(why ? tr(why) : t('upgraded', { part: t('part.' + id), n: S.upgrades[id] })); }
  if (a === 'ship') { const why = L.buyShip(S, id); toast(why ? tr(why) : t('newShip', { ship: t('ship.' + id) })); }
  if (a === 'repair') toast(t('repaired', { n: L.repair(S, here) }));
  renderHarbor(); save();
});

// ---------- perks ----------
function offerPerk() {
  const open = PERKS.filter(p => !S.captain.perks.includes(p));
  if (!open.length) { S.captain.pendingPerks = 0; return; }
  $('perks').innerHTML = open.map(p => `<div class="item"><div><b>${esc(t('perk.' + p))}</b><small>${esc(t('perkfx.' + p))}</small></div><button data-perk="${p}">${esc(t('choose'))}</button></div>`).join('');
  setMode('perk');
}
$('perk').addEventListener('click', e => {
  const b = e.target.closest('[data-perk]'); if (!b) return;
  S.captain.perks.push(b.dataset.perk); S.captain.pendingPerks--;
  setMode('sail'); save();
});

// ---------- sea chart ----------
function openChart() {
  $('riddles').innerHTML = `<h3>${t('riddles')}</h3>` + (S.world.hunts.length ? S.world.hunts.map(h => `<p>• ${esc(riddleText(h))}</p>`).join('') : `<p class="mute">${t('noRiddles')}</p>`);
  drawChart(); setMode('chart');
}
function drawChart() {
  const c = $('chartc'), g = c.getContext('2d'), W = c.width, k = W / (MAP_EDGE * 2.1);
  const X = x => W / 2 + x * k, Y = z => W / 2 + z * k;
  g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, W, W);
  g.strokeStyle = 'rgba(107,90,58,.15)'; g.lineWidth = 1;
  for (let i = -1500; i <= 1500; i += 300) { g.beginPath(); g.moveTo(X(i), 0); g.lineTo(X(i), W); g.moveTo(0, Y(i)); g.lineTo(W, Y(i)); g.stroke(); }
  g.font = '600 20px Fredoka, sans-serif'; g.textAlign = 'center';
  for (const isl of ISLANDS) {
    if (!S.world.seen.includes(isl.id) || (isl.hidden && !S.story.flags.coveFound)) continue;
    g.beginPath(); L.islandPoly(isl).forEach(([x, z], i) => (i ? g.lineTo : g.moveTo).call(g, X(x), Y(z))); g.closePath();
    g.fillStyle = '#c9b88f'; g.fill(); g.strokeStyle = '#6b5a3a'; g.lineWidth = 2; g.stroke();
    for (const [rx, rz] of ROCKS) if (Math.hypot(rx - isl.x, rz - isl.z) < 300) { g.fillStyle = '#6b5a3a'; g.fillRect(X(rx) - 2, Y(rz) - 2, 4, 4); }
  }
  for (const p of PORTS) {
    if (!S.world.seen.includes(p.id) && !S.world.seen.includes(p.island)) continue;
    if (p.hidden && !S.story.flags.coveFound) continue;
    const d = L.portGeo(p.id).dock;
    g.fillStyle = p.hut ? '#6b5a3a' : '#9a3d28'; g.beginPath(); g.arc(X(d.x), Y(d.z), p.hut ? 4 : 6, 0, 7); g.fill();
    g.fillStyle = '#3a2a14'; g.fillText(pname(p.id), X(d.x), Y(d.z) - 12);
  }
  g.strokeStyle = '#9a3d28'; g.lineWidth = 3;          // riddle spots are not marked: the riddle text is the clue
  const sh = S.ship;
  g.save(); g.translate(X(sh.x), Y(sh.z)); g.rotate(sh.heading);
  g.fillStyle = '#1f5a63'; g.beginPath(); g.moveTo(0, -12); g.lineTo(7, 8); g.lineTo(-7, 8); g.closePath(); g.fill(); g.restore();
  g.fillStyle = '#3a2a14'; g.font = '700 26px Fredoka, sans-serif'; g.fillText('N', W - 50, 50);
  g.beginPath(); g.moveTo(W - 50, 60); g.lineTo(W - 42, 90); g.lineTo(W - 58, 90); g.closePath(); g.fill();
}

// ---------- HUD ----------
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
$('compass').innerHTML = DIRS.map((d, i) => `<span class="${i ? '' : 'n'}" data-a="${i * 45}">${d}</span>`).join('') + '<b id="cmark"></b>';
const compassEls = [...$('compass').querySelectorAll('span')];
function wrapDeg(d) { return ((d + 540) % 360) - 180; }
function questTarget() {
  const step = STORY[L.storyIndex(S)];
  if (step?.buoys) {   // the next buoy north of the furthest one rung
    const b = BUOYS[S.story.flags.bells || 0];
    if (b) return { x: b[0], z: b[1] };
  }
  const tg = step?.target || S.missions.active[0]?.to;
  return typeof tg === 'string' ? L.portGeo(tg).dock : tg;
}
function questParams(idx) {
  if (idx === 8) return { n: S.story.flags.bells || 0 };
  if (idx === 11) return { left: Math.max(0, Math.ceil((DAY_SEC / 2 - (L.now(S) - S.story.flags.raceStart)) / DAY_SEC * 24)) + ' h' };
  if (idx === 12) { const n = L.nextFullMoon(S.day) - S.day; return { d: n ? t(n === 1 ? 'moonIn1' : 'moonIn', { n }) : t('moonTonight') }; }
}
function hud() {
  const st = L.shipStats(S), idx = L.storyIndex(S), step = STORY[idx];
  $('coins').textContent = S.coins;
  $('qv').textContent = `${t('verseN', { n: step.verse })} · ${t('verse.' + step.verse)}`;
  $('qt').textContent = t('story.' + idx, questParams(idx));
  $('clock').textContent = `${t('day', { d: S.day })} · ${L.clockText(S.t)}` + (L.isFullMoon(S.day) ? ` · ${t('fullMoon')}` : '');
  $('captain').textContent = t('captain', { n: L.levelFor(S.captain.xp) });
  $('hold').textContent = t('hold', { a: L.slotsUsed(S), b: st.hold });
  $('holdbar').firstChild.style.width = Math.min(100, L.slotsUsed(S) / st.hold * 100) + '%';
  $('hull').textContent = t('hull', { a: S.ship.hp, b: st.hp });
  $('hullbar').firstChild.style.width = S.ship.hp / st.hp * 100 + '%';
  [...$('sailbars').children].forEach((el, i) => el.classList.toggle('on', i < S.ship.sail));
  $('damaged').style.display = L.wrecked(S) ? 'block' : 'none';
  $('damaged').textContent = t('damaged', { n: S.captain.perks.includes('toughTimbers') ? 2 : 3 });
}
function compass() {
  const h = S.ship.heading * 180 / Math.PI;
  for (const el of compassEls) {
    const off = wrapDeg(+el.dataset.a - h);
    el.style.display = Math.abs(off) < 95 ? '' : 'none';
    el.style.left = 50 + off / 95 * 50 + '%';
  }
  const tg = questTarget(), m = $('cmark');
  if (tg) {
    const b = Math.atan2(tg.x - S.ship.x, -(tg.z - S.ship.z)) * 180 / Math.PI;
    const off = wrapDeg(b - h);
    m.style.display = ''; m.style.left = 50 + Math.max(-1, Math.min(1, off / 95)) * 50 + '%';
  } else m.style.display = 'none';
}
const edgeEls = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.className = 'edge'; $('edges').append(d); return d; });
function edgeMarkers() {
  const range = L.shipStats(S).spyglass, w = innerWidth, h = innerHeight;
  let i = 0;
  for (const l of S.world.loot) {
    if (i >= edgeEls.length || mode !== 'sail') break;
    if (L.dist(S.ship, l) > range) continue;
    const p = world.project(l.x, l.z);
    if (!p.behind && p.x > 0 && p.x < w && p.y > 0 && p.y < h) continue;
    const cx = w / 2, cy = h / 2, dx = p.x - cx, dy = p.y - cy, k = Math.min((w / 2 - 24) / Math.abs(dx || 1), (h / 2 - 24) / Math.abs(dy || 1));
    edgeEls[i].style.display = ''; edgeEls[i].style.left = cx + dx * k + 'px'; edgeEls[i].style.top = cy + dy * k + 'px';
    edgeEls[i].style.background = ({ crate: '#fff2a0', bottle: '#9fe0d0', moon: '#e8eeff' })[l.kind] || '#c9a27a';
    i++;
  }
  for (; i < edgeEls.length; i++) edgeEls[i].style.display = 'none';
}
function prompt() {
  const el = $('prompt');
  if (mode !== 'sail' || !action) { el.style.display = 'none'; return; }
  const p = world.project(S.ship.x, S.ship.z);
  el.style.display = 'block'; el.style.left = p.x + 'px'; el.style.top = p.y - 70 + 'px';
  $('promptt').textContent = actionText(action);
}

// ---------- loop ----------
let last = performance.now();
function tick(ms) {
  const dt = Math.min(.1, (ms - last) / 1000); last = ms;
  clock += dt;
  if (mode !== 'title' && mode !== 'menu' && mode !== 'harbor') advanceTime(dt);
  // only the harbor and the Esc menu stop the ship; fishing stops it itself
  if (mode === 'sail' || mode === 'chart' || mode === 'perk') { sail(dt); buoys(dt); }
  if (mode === 'dive') diveTick(dt);
  if (mode === 'chart') drawChart();
  if (mode === 'sail' && S.captain.pendingPerks > 0) offerPerk();
  if (mode === 'fish') $('fishmark').style.left = markerPos() * 100 + '%';
  const sh = S.ship, np = PORTS.map(p => L.portGeo(p.id).village).sort((a, b) => L.dist(a, sh) - L.dist(b, sh))[0];
  world.frame({ x: sh.x, z: sh.z, heading: sh.heading, speed: mode === 'menu' || mode === 'title' ? 0 : speed(), roll: mo.ang,   // paused: the boat stands still, so do its waves
    sail: sh.sail, type: sh.type, t: clock, dt,
    dark: L.darkness(S.t), lanternRange: L.shipStats(S).lantern, loot: S.world.loot, shoals, nearPort: np,
    sailColor: S.cosmetics.sail, flagColor: S.cosmetics.flag, fullMoon: L.isFullMoon(S.day), coveOpen: !!S.story.flags.coveFound,
    dive: L.diveSpots(S).filter(sp => L.dist(sp, sh) < 70), zoom, docked: mode === 'harbor' ? here : null });
  compass(); prompt(); edgeMarkers();
  hudT -= dt;
  if (hudT <= 0) { hudT = .2; hud(); }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ponytail: test hook for headless checks, only with ?dev in the URL
if (location.search.includes('dev')) window.dev = { L, world, S: () => S, set: s => { S = s; }, shoals: () => shoals, fish: () => startFishing(shoals[0]), mode: () => mode };
