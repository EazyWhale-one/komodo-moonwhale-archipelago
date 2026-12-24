// world.js — Komodo Moonwhale Archipelago: the whole open world as data
// plus the quest state machine. Pure logic, no canvas, so a headless
// simulation can walk the quest chain end to end.
export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: 'village', name: 'Lantern Village', x: 620, y: 1880, icon: '🏮' },
  { id: 'dock', name: 'Moonwhale Dock', x: 330, y: 2240, icon: '🐋' },
  { id: 'mangrove', name: 'Mangrove Maze', x: 420, y: 900, icon: '🌿' },
  { id: 'savanna', name: 'Sunpetal Savanna', x: 1350, y: 1500, icon: '🌻' },
  { id: 'windmill', name: 'Windmill Hill', x: 1450, y: 760, icon: '🌀' },
  { id: 'pinewood', name: 'Pinewood Hollow', x: 900, y: 420, icon: '🌲' },
  { id: 'snowpeak', name: 'Snowpeak Shrine', x: 1950, y: 330, icon: '❄' },
  { id: 'lake', name: 'Crystal Lake Isle', x: 2250, y: 1450, icon: '💎' },
  { id: 'lighthouse', name: 'Tidepearl Lighthouse', x: 1750, y: 2320, icon: '🗼' },
  { id: 'ruins', name: 'Dune Ruins', x: 3050, y: 2150, icon: '🏺' },
  { id: 'volcano', name: 'Ember Volcano', x: 3050, y: 520, icon: '🌋' },
];
export const lm = (id) => LANDMARKS.find((l) => l.id === id);

// Water the hero cannot cross on foot (the moonwhale glides over all of it).
export const WATERS = [
  { x: 2250, y: 1450, rx: 430, ry: 300 }, // Crystal Lake
  { x: 1800, y: 2620, rx: 1900, ry: 240 }, // southern sea
  { x: 60, y: 1300, rx: 190, ry: 1500 }, // western sea
  { x: 3600, y: 1300, rx: 200, ry: 1500 }, // eastern sea
  { x: 1150, y: 2050, rx: 260, ry: 90 }, // village pond
];
export const ISLES = [{ x: 2250, y: 1450, rx: 150, ry: 105 }]; // lake isle is land
export function inWater(x, y) {
  for (const i of ISLES) {
    const dx = (x - i.x) / i.rx, dy = (y - i.y) / i.ry;
    if (dx * dx + dy * dy < 1) return false;
  }
  for (const w of WATERS) {
    const dx = (x - w.x) / w.rx, dy = (y - w.y) / w.ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

// The signed route the quest walks, drawn dotted on both maps.
export const ROUTE = ['village', 'savanna', 'windmill', 'dock', 'lake', 'lighthouse', 'ruins', 'volcano', 'village'];

export const QUESTS = [
  { title: '1 · The Dimming Lanterns', text: 'Speak with Elder Sari in Lantern Village', target: 'village', need: 'talk' },
  { title: '2 · Sunpetals', text: 'Gather 5 sunpetals in Sunpetal Savanna', target: 'savanna', need: 'petals', count: 5 },
  { title: '3 · Wake the Windmill', text: 'Carry the petals to Windmill Hill', target: 'windmill', need: 'reach' },
  { title: '4 · Ride the Moonwhale', text: 'Mount the moonwhale at the Dock (E) and glide to Crystal Lake Isle', target: 'lake', need: 'reach' },
  { title: '5 · The Tide Pearl', text: 'Take the Tide Pearl from the lake shrine', target: 'lake', need: 'pearl' },
  { title: '6 · Light the Coast', text: 'Set the pearl in Tidepearl Lighthouse', target: 'lighthouse', need: 'reach' },
  { title: '7 · Ember Shards', text: 'Recover 3 ember shards from the Dune Ruins', target: 'ruins', need: 'shards', count: 3 },
  { title: '8 · The Stone Warden', text: 'Face the Stone Warden on Ember Volcano — swing with SPACE / click', target: 'volcano', need: 'boss' },
  { title: '9 · Festival of Lanterns', text: 'Return to Lantern Village for the festival', target: 'village', need: 'reach' },
];

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function makeWorld() {
  const rnd = seeded(20261224);
  const deco = [];
  const scatter = (kind, n, x0, y0, x1, y1, s0 = 0.8, s1 = 1.3) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      if (inWater(x, y)) continue;
      deco.push({ kind, x, y, s: s0 + rnd() * (s1 - s0), v: rnd() });
    }
  };
  scatter('pine', 130, 250, 120, 1750, 820);
  scatter('pine', 40, 1700, 100, 2500, 620);
  scatter('mangrove', 90, 180, 620, 820, 1400);
  scatter('palm', 46, 250, 1950, 3400, 2450);
  scatter('acacia', 55, 950, 1050, 2050, 1950);
  scatter('sunflower', 120, 1000, 1150, 1750, 1850, 0.7, 1.1);
  scatter('flower', 160, 300, 300, 3300, 2400, 0.6, 1);
  scatter('grass', 260, 220, 180, 3400, 2450, 0.7, 1.2);
  scatter('rock', 70, 2400, 180, 3450, 1100);
  scatter('cactus', 42, 2550, 1650, 3450, 2450);
  scatter('snowpine', 55, 1650, 110, 2400, 520);
  deco.sort((a, b) => a.y - b.y);

  const houses = [
    { x: 500, y: 1800, c: '#e4572e' }, { x: 720, y: 1790, c: '#f2a541' },
    { x: 470, y: 1980, c: '#2a9d8f' }, { x: 760, y: 1990, c: '#e76f51' },
    { x: 610, y: 1720, c: '#9b5de5' }, { x: 880, y: 1900, c: '#f15bb5' },
  ];
  const npcs = [
    { name: 'Elder Sari', x: 620, y: 1905, c: '#ffd166', elder: true, line: 'The lanterns dim, little ranger. Bring sunpetals to the windmill, ride the moonwhale, and wake the coast again.' },
    { name: 'Bimo the Fisher', x: 400, y: 2180, c: '#4cc9f0', line: 'The moonwhale answers a kind hand. Press E at the dock and hold on to your hat.' },
    { name: 'Tala', x: 700, y: 1940, c: '#f72585', line: 'I counted 24 moon shells hidden across the isles. Can you find them all?' },
    { name: 'Old Bram', x: 1480, y: 820, c: '#90e0a8', line: 'Windmill first, then the lake. The Warden hates a lit lighthouse.' },
    { name: 'Nia', x: 1780, y: 2260, c: '#ffb703', line: 'When the pearl shines, every boat in the south sea finds home.' },
  ];
  const petals = Array.from({ length: 8 }, (_, i) => ({
    x: 1120 + rnd() * 560, y: 1260 + rnd() * 480, got: false, i,
  }));
  const shards = Array.from({ length: 5 }, (_, i) => ({
    x: 2850 + rnd() * 420, y: 1960 + rnd() * 380, got: false, i,
  }));
  const shells = Array.from({ length: 24 }, (_, i) => {
    let x, y, guard = 0;
    do { x = 300 + rnd() * 3000; y = 220 + rnd() * 2150; guard++; } while (inWater(x, y) && guard < 40);
    return { x, y, got: false, i };
  });
  const crabs = Array.from({ length: 14 }, (_, i) => ({
    x: 500 + rnd() * 2700, y: 500 + rnd() * 1800, hp: 2, vx: 0, vy: 0,
    phase: rnd() * 6.28, i, hurt: 0,
  })).filter((c) => !inWater(c.x, c.y));

  return {
    deco, houses, npcs, petals, shards, shells, crabs,
    hero: { x: 620, y: 2020, vx: 0, vy: 0, dir: -Math.PI / 2, hp: 6, maxHp: 6, stamina: 1, swing: 0, hurt: 0, mounted: false, walk: 0 },
    whale: { x: 330, y: 2330, dir: 0.4 },
    boss: { x: 3050, y: 620, hp: 12, maxHp: 12, phase: 0, hurt: 0, alive: true, vx: 0, vy: 0 },
    quest: 0, petalCount: 0, shardCount: 0, shellCount: 0, pearl: false,
    beaconLit: false, windmillOn: false, time: 0, dayT: 0.32, toast: '', toastT: 0,
    dialog: '', dialogT: 0, finished: false, startedAt: 0,
  };
}

export function questTarget(w) {
  const q = QUESTS[Math.min(w.quest, QUESTS.length - 1)];
  if (q.need === 'petals') {
    const p = w.petals.find((p) => !p.got);
    if (p) return { x: p.x, y: p.y, label: 'sunpetal' };
  }
  if (q.need === 'shards') {
    const s = w.shards.find((s) => !s.got);
    if (s) return { x: s.x, y: s.y, label: 'ember shard' };
  }
  const l = lm(q.target);
  return { x: l.x, y: l.y, label: l.name };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function advance(w, msg) {
  w.quest++;
  w.toast = msg; w.toastT = 4.5;
  if (w.quest >= QUESTS.length) { w.finished = true; w.quest = QUESTS.length - 1; }
}

// One fixed step. input: {x,y,sprint,swing,interact} in world units.
export function step(w, input, dt) {
  w.time += dt;
  w.dayT = (w.dayT + dt / 240) % 1;
  if (w.toastT > 0) w.toastT -= dt;
  if (w.dialogT > 0) w.dialogT -= dt;
  const h = w.hero;
  const mag = Math.hypot(input.x, input.y) || 1;
  const moving = Math.abs(input.x) > 0.01 || Math.abs(input.y) > 0.01;
  const sprinting = input.sprint && h.stamina > 0.02 && moving && !h.mounted;
  const speed = h.mounted ? 430 : sprinting ? 315 : 212;
  if (sprinting) h.stamina = Math.max(0, h.stamina - dt * 0.32);
  else h.stamina = Math.min(1, h.stamina + dt * 0.22);
  if (moving) {
    h.dir = Math.atan2(input.y, input.x);
    h.walk += dt * (h.mounted ? 4 : 10);
    const nx = h.x + (input.x / mag) * speed * dt;
    const ny = h.y + (input.y / mag) * speed * dt;
    // Slide along water edges on foot; the whale crosses anything.
    if (h.mounted || !inWater(nx, h.y)) h.x = Math.max(90, Math.min(WORLD.w - 90, nx));
    if (h.mounted || !inWater(h.x, ny)) h.y = Math.max(90, Math.min(WORLD.h - 90, ny));
  }
  if (h.mounted) { w.whale.x = h.x; w.whale.y = h.y + 26; w.whale.dir = h.dir; }
  if (h.swing > 0) h.swing -= dt;
  if (h.hurt > 0) h.hurt -= dt;
  if (input.swing && h.swing <= 0) {
    h.swing = 0.34;
    const reach = { x: h.x + Math.cos(h.dir) * 74, y: h.y + Math.sin(h.dir) * 74 };
    for (const c of w.crabs) {
      if (c.hp > 0 && dist(reach, c) < 78) { c.hp--; c.hurt = 0.4; c.x += Math.cos(h.dir) * 46; c.y += Math.sin(h.dir) * 46; }
    }
    if (w.boss.alive && dist(reach, w.boss) < 120) {
      w.boss.hp--; w.boss.hurt = 0.4;
      if (w.boss.hp <= 0) {
        w.boss.alive = false;
        if (QUESTS[w.quest].need === 'boss') advance(w, 'The Stone Warden crumbles into garden statues. The lanterns flare gold!');
      }
    }
  }
  if (input.interact) {
    if (!h.mounted && dist(h, w.whale) < 150) {
      h.mounted = true; h.x = w.whale.x; h.y = w.whale.y - 26;
      w.toast = 'You glide onto the moonwhale. E to hop off on land.'; w.toastT = 3.5;
    } else if (h.mounted && !inWater(h.x, h.y)) {
      h.mounted = false; w.whale.x = h.x + 40; w.whale.y = h.y + 30;
      w.toast = 'The moonwhale waits where you left her.'; w.toastT = 3;
    } else {
      for (const n of w.npcs) {
        if (dist(h, n) < 95) {
          w.dialog = `${n.name}: “${n.line}”`; w.dialogT = 6;
          if (n.elder && QUESTS[w.quest].need === 'talk') advance(w, 'Quest accepted: gather 5 sunpetals in the savanna (follow the gold route).');
          break;
        }
      }
    }
  }
  // Pickups
  for (const p of w.petals) if (!p.got && dist(h, p) < 46) {
    p.got = true; w.petalCount++;
    w.toast = `Sunpetal ${Math.min(w.petalCount, 5)}/5`; w.toastT = 2.2;
    if (QUESTS[w.quest].need === 'petals' && w.petalCount >= 5) advance(w, 'Five sunpetals glow in your satchel. To Windmill Hill!');
  }
  for (const s of w.shards) if (!s.got && dist(h, s) < 46) {
    s.got = true; w.shardCount++;
    w.toast = `Ember shard ${Math.min(w.shardCount, 3)}/3`; w.toastT = 2.2;
    if (QUESTS[w.quest].need === 'shards' && w.shardCount >= 3) advance(w, 'The shards hum like a struck bell. Ember Volcano awaits.');
  }
  for (const s of w.shells) if (!s.got && dist(h, s) < 40) {
    s.got = true; w.shellCount++;
    w.toast = `Moon shell ${w.shellCount}/24`; w.toastT = 2;
    if (w.shellCount % 8 === 0 && h.maxHp < 9) { h.maxHp++; h.hp = h.maxHp; w.toast = 'Eight moon shells! +1 heart, fully healed.'; w.toastT = 3.5; }
  }
  // Reach objectives
  const q = QUESTS[w.quest];
  if (!w.finished && q.need === 'reach' && dist(h, lm(q.target)) < 130) {
    if (q.target === 'windmill') { w.windmillOn = true; advance(w, 'Petals spin into the sails — the windmill wakes, pointing south to the dock.'); }
    else if (q.target === 'lake') advance(w, 'Crystal Lake Isle. The shrine pearl waits at its heart.');
    else if (q.target === 'lighthouse') { w.beaconLit = true; w.pearl = false; advance(w, 'The Tide Pearl blazes! Every boat on the south sea turns for home.'); }
    else if (q.target === 'village' && w.quest === QUESTS.length - 1) advance(w, 'Festival of Lanterns! The archipelago glows again. You win — keep exploring for moon shells.');
  }
  if (!w.finished && q.need === 'pearl' && dist(h, lm('lake')) < 90) {
    w.pearl = true; advance(w, 'Tide Pearl taken. Glide south-west to the lighthouse.');
  }
  // Crabs wander and pinch
  for (const c of w.crabs) {
    if (c.hp <= 0) continue;
    if (c.hurt > 0) c.hurt -= dt;
    c.phase += dt;
    const d = dist(h, c);
    if (d < 300 && !h.mounted) {
      c.x += ((h.x - c.x) / (d || 1)) * 62 * dt;
      c.y += ((h.y - c.y) / (d || 1)) * 62 * dt;
    } else {
      c.x += Math.cos(c.phase * 0.7 + c.i) * 26 * dt;
      c.y += Math.sin(c.phase * 0.9 + c.i * 2) * 26 * dt;
    }
    if (d < 44 && h.hurt <= 0 && !h.mounted) {
      h.hp--; h.hurt = 1.1;
      if (h.hp <= 0) { h.hp = h.maxHp; h.x = 620; h.y = 2020; w.toast = 'Pinched senseless! You wake in Lantern Village, quest intact.'; w.toastT = 4; }
    }
  }
  // Boss stomps toward the hero on the volcano
  const b = w.boss;
  if (b.alive) {
    if (b.hurt > 0) b.hurt -= dt;
    b.phase += dt;
    const d = dist(h, b);
    if (d < 560 && d > 96) {
      b.x += ((h.x - b.x) / d) * 74 * dt;
      b.y += ((h.y - b.y) / d) * 74 * dt;
    }
    if (d < 92 && h.hurt <= 0 && !h.mounted) {
      h.hp--; h.hurt = 1.2;
      h.x -= Math.cos(h.dir) * 60; h.y -= Math.sin(h.dir) * 60;
      if (h.hp <= 0) { h.hp = h.maxHp; h.x = 620; h.y = 2020; w.toast = 'The Warden flattens you. You wake in the village — try again, ranger.'; w.toastT = 4; }
    }
  }
  return w;
}
