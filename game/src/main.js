// main.js — input, fixed-step loop, touch controls and screenshot poses
// for Komodo Moonwhale Archipelago. Poses (?shot=) place the real game in
// real states so screenshots are honest renders of play.
import { makeWorld, step, lm } from './world.js';
import { draw, VIEW } from './render.js';
import { ensureAudio, toggleMute, sfx, setWhaleHum } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w; canvas.height = VIEW.h;

let world = makeWorld();
const state = { title: true, map: false, paused: false, celebrate: false };
const keys = new Set();
let pendingSwing = false, pendingInteract = false;
let lastQuest = 0, lastHp = world.hero.hp, lastMounted = false;

const shot = new URLSearchParams(location.search).get('shot');
function pose(name) {
  world = makeWorld();
  state.title = false; state.map = false; state.celebrate = false;
  const h = world.hero;
  if (name === 'start') {
    state.title = true;
    h.x = 760; h.y = 1985; h.dir = -0.5; world.time = 3.2;
  } else if (name === 'play') {
    world.quest = 1; world.petalCount = 2;
    world.petals[0].got = true; world.petals[1].got = true; world.shellCount = 5;
    h.x = 1250; h.y = 1620; h.dir = -0.7; h.walk = 2.2; world.time = 6.4;
    world.toast = 'Sunpetal 2/5 — three more glow in the savanna'; world.toastT = 99;
  } else if (name === 'map') {
    world.quest = 3; world.windmillOn = true; world.petalCount = 5; world.shellCount = 9;
    h.x = 1450; h.y = 880; h.dir = 0.5; world.time = 9.1; state.map = true;
  } else if (name === 'whale') {
    world.quest = 5; world.windmillOn = true; world.pearl = true; world.shellCount = 13; world.petalCount = 5;
    h.mounted = true; h.x = 2050; h.y = 1830; h.dir = 2.55; world.whale.x = h.x; world.whale.y = h.y + 26; world.whale.dir = h.dir; world.time = 12.7;
    world.toast = 'Tide Pearl aboard — glide to the lighthouse, moonwhale!'; world.toastT = 99;
  } else if (name === 'boss') {
    world.quest = 7; world.windmillOn = true; world.beaconLit = true;
    world.petalCount = 5; world.shardCount = 3; world.shellCount = 17;
    h.x = 2920; h.y = 760; h.dir = -0.85; h.swing = 0.2; world.time = 15.3;
    world.boss.hp = 8; world.boss.x = 3020; world.boss.y = 660;
  } else if (name === 'end') {
    world.quest = 8; world.finished = true; world.windmillOn = true; world.beaconLit = true;
    world.boss.alive = false; world.shellCount = 21;
    h.x = 620; h.y = 1985; h.dir = -Math.PI / 2; world.time = 18.9; state.celebrate = true;
  }
  lastQuest = world.quest; lastHp = h.hp; lastMounted = h.mounted;
  draw(ctx, world, state);
}
if (shot) pose(shot);

function startGame() {
  if (state.title) { state.title = false; ensureAudio(); sfx.quest(); }
  else if (state.celebrate) state.celebrate = false;
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  ensureAudio();
  if (k === 'enter') startGame();
  if (k === 'm' || k === 'tab') { e.preventDefault(); state.map = !state.map; }
  if (k === 'p' || k === 'escape') state.paused = !state.paused;
  if (k === 'r') { world = makeWorld(); state.title = false; state.celebrate = false; lastQuest = 0; }
  if (k === 'n') toggleMute();
  if (k === ' ') pendingSwing = true;
  if (k === 'e' || k === 'f') pendingInteract = true;
  keys.add(k);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (state.title || state.celebrate) { startGame(); return; }
  // Click aims the swing toward the pointer, then swings.
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * (VIEW.w / r.width);
  const py = (e.clientY - r.top) * (VIEW.h / r.height);
  world.hero.dir = Math.atan2(py - VIEW.h / 2, px - VIEW.w / 2);
  pendingSwing = true;
});

// Touch: left-half virtual stick, right-side tap = swing, two-finger = interact.
let stick = null;
canvas.addEventListener('touchstart', (e) => {
  ensureAudio();
  if (state.title || state.celebrate) { startGame(); return; }
  if (e.touches.length >= 2) { pendingInteract = true; return; }
  const t = e.touches[0], r = canvas.getBoundingClientRect();
  const px = (t.clientX - r.left) * (VIEW.w / r.width);
  if (px < VIEW.w * 0.45) stick = { id: t.identifier, x: px, y: (t.clientY - r.top) * (VIEW.h / r.height), dx: 0, dy: 0 };
  else pendingSwing = true;
}, { passive: true });
canvas.addEventListener('touchmove', (e) => {
  if (!stick) return;
  const r = canvas.getBoundingClientRect();
  for (const t of e.touches) if (t.identifier === stick.id) {
    stick.dx = (t.clientX - r.left) * (VIEW.w / r.width) - stick.x;
    stick.dy = (t.clientY - r.top) * (VIEW.h / r.height) - stick.y;
  }
}, { passive: true });
canvas.addEventListener('touchend', () => { stick = null; }, { passive: true });

function input() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  if (stick && Math.hypot(stick.dx, stick.dy) > 14) { x = stick.dx / 60; y = stick.dy / 60; }
  const out = {
    x, y,
    sprint: keys.has('shift'),
    swing: pendingSwing, interact: pendingInteract,
  };
  pendingSwing = false; pendingInteract = false;
  return out;
}

let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (shot) { draw(ctx, world, state); return; }
  if (!state.title && !state.paused && !state.map) {
    acc += dt;
    const stepDt = 1 / 60;
    while (acc >= stepDt) {
      const before = world.shellCount + world.petalCount + world.shardCount;
      step(world, input(), stepDt);
      const after = world.shellCount + world.petalCount + world.shardCount;
      if (after > before) sfx.pickup();
      if (world.quest !== lastQuest) { sfx.quest(); lastQuest = world.quest; }
      if (world.hero.hp < lastHp) sfx.hurt();
      lastHp = world.hero.hp;
      if (world.hero.mounted !== lastMounted) {
        lastMounted = world.hero.mounted;
        if (lastMounted) sfx.splash();
        setWhaleHum(lastMounted);
      }
      if (world.finished && !state.celebrate && !state.celebrated) {
        state.celebrate = true; state.celebrated = true; sfx.quest();
      }
      acc -= stepDt;
    }
  } else {
    world.time += dt; // title/map stay alive: sway, sparkle, route dashes
    if (pendingSwing) { sfx.swing(); pendingSwing = false; }
    pendingInteract = false;
  }
  draw(ctx, world, state);
}
requestAnimationFrame(frame);

// Keep the canvas crisp and letterboxed on any desktop window.
function fit() {
  const s = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * s)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * s)}px`;
}
addEventListener('resize', fit); fit();
