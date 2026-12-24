// render.js — canvas painter for the archipelago: biome ground, roads,
// landmarks with labels, y-sorted trees/houses/characters, the dotted
// quest route, minimap, full parchment map, HUD, title and festival.
import { WORLD, LANDMARKS, ROUTE, QUESTS, WATERS, ISLES, lm, questTarget } from './world.js';

export const VIEW = { w: 1280, h: 720 };
const TAU = Math.PI * 2;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill();
}
function text(c, s, x, y, size = 16, color = '#fff', align = 'left', weight = 700) {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = 4; c.strokeStyle = ['#5b3a1e','#3d2b12','#1d3557','#c1440e','#4a3220'].includes(color) ? 'rgba(255,251,235,.85)' : 'rgba(20,24,40,.55)';
  c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
}

function ground(c, cam, t) {
  // Base grass with biome washes, all in world space.
  const g = c.createLinearGradient(0, 0, 0, WORLD.h);
  g.addColorStop(0, '#7fb069'); g.addColorStop(0.45, '#8fce62'); g.addColorStop(1, '#a7c957');
  c.fillStyle = g; c.fillRect(cam.x - 40, cam.y - 40, VIEW.w + 80, VIEW.h + 80);
  ellipse(c, 1400, 1500, 620, 470, 'rgba(233,196,106,.55)'); // savanna gold
  ellipse(c, 3050, 2150, 640, 520, 'rgba(244,162,97,.75)'); // dunes
  ellipse(c, 3050, 520, 620, 560, 'rgba(90,70,80,.65)'); // volcano ash
  ellipse(c, 1950, 330, 560, 330, 'rgba(241,250,238,.9)'); // snowpeak
  ellipse(c, 520, 1000, 430, 520, 'rgba(42,122,90,.45)'); // mangrove
  ellipse(c, 620, 1900, 430, 330, 'rgba(250,220,160,.5)'); // village green
  ellipse(c, 1450, 760, 380, 300, 'rgba(168,218,140,.6)'); // windmill hill
  // Roads: the quest route as a worn dirt path.
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [width, style] of [[34, 'rgba(196,154,108,.85)'], [22, 'rgba(222,184,135,.95)']]) {
    c.beginPath();
    ROUTE.forEach((id, i) => { const l = lm(id); i ? c.lineTo(l.x, l.y) : c.moveTo(l.x, l.y); });
    c.lineWidth = width; c.strokeStyle = style; c.stroke();
  }
  // Water with animated sparkle.
  for (const w of WATERS) {
    const wg = c.createRadialGradient(w.x, w.y, 40, w.x, w.y, Math.max(w.rx, w.ry));
    wg.addColorStop(0, '#48cae4'); wg.addColorStop(0.7, '#0096c7'); wg.addColorStop(1, '#0077b6');
    c.beginPath(); c.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, TAU); c.fillStyle = wg; c.fill();
    c.lineWidth = 10; c.strokeStyle = 'rgba(254,250,224,.85)'; c.stroke();
  }
  for (const i of ISLES) {
    ellipse(c, i.x, i.y, i.rx + 14, i.ry + 12, '#fefae0');
    ellipse(c, i.x, i.y, i.rx, i.ry, '#95d5b2');
  }
  c.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 90; i++) {
    const x = cam.x + ((i * 173 + Math.sin(t * 0.7 + i) * 14) % (VIEW.w + 60));
    const y = cam.y + ((i * 97) % (VIEW.h + 40));
    c.fillRect(x, y, 14, 2.4);
  }
  // Volcano cone + lava.
  const v = lm('volcano');
  ellipse(c, v.x, v.y + 90, 330, 150, '#6d6875');
  c.beginPath(); c.moveTo(v.x - 300, v.y + 120); c.lineTo(v.x, v.y - 260); c.lineTo(v.x + 300, v.y + 120); c.closePath();
  const vg = c.createLinearGradient(v.x, v.y - 260, v.x, v.y + 120);
  vg.addColorStop(0, '#8d6e63'); vg.addColorStop(1, '#5d4a4a');
  c.fillStyle = vg; c.fill();
  ellipse(c, v.x, v.y - 252, 74, 24, '#ff6d00');
  ellipse(c, v.x, v.y - 252, 42, 13, '#ffd166');
  c.strokeStyle = 'rgba(255,109,0,.9)'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(v.x - 10, v.y - 240); c.quadraticCurveTo(v.x - 90, v.y - 60, v.x - 150, v.y + 110); c.stroke();
  c.beginPath(); c.moveTo(v.x + 24, v.y - 238); c.quadraticCurveTo(v.x + 110, v.y - 40, v.x + 170, v.y + 110); c.stroke();
  // Snowpeak
  const s = lm('snowpeak');
  c.beginPath(); c.moveTo(s.x - 260, s.y + 130); c.lineTo(s.x, s.y - 230); c.lineTo(s.x + 260, s.y + 130); c.closePath();
  c.fillStyle = '#a8b8c8'; c.fill();
  c.beginPath(); c.moveTo(s.x - 88, s.y - 108); c.lineTo(s.x, s.y - 230); c.lineTo(s.x + 88, s.y - 108);
  c.lineTo(s.x + 40, s.y - 132); c.lineTo(s.x, s.y - 100); c.lineTo(s.x - 42, s.y - 134); c.closePath();
  c.fillStyle = '#ffffff'; c.fill();
}

function tree(c, d, t) {
  const sway = Math.sin(t * 1.1 + d.x * 0.01) * 2.4;
  ellipse(c, d.x + 8, d.y + 6, 30 * d.s, 10 * d.s, 'rgba(30,60,30,.28)');
  c.fillStyle = '#7f5539'; c.fillRect(d.x - 4 * d.s, d.y - 34 * d.s, 8 * d.s, 38 * d.s);
  const cols = {
    pine: ['#1b4332', '#2d6a4f', '#40916c'], snowpine: ['#35586c', '#5b8e7d', '#eaf6f6'],
    mangrove: ['#14532d', '#1f7a4d', '#34a853'], palm: ['#2d9d5f', '#43b581', '#74c69d'],
    acacia: ['#5a7d2a', '#7fb069', '#a7c957'],
  }[d.kind] || ['#2d6a4f', '#40916c', '#74c69d'];
  if (d.kind === 'palm') {
    c.strokeStyle = cols[0]; c.lineWidth = 7 * d.s; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + d.v;
      c.beginPath(); c.moveTo(d.x + sway, d.y - 52 * d.s);
      c.quadraticCurveTo(d.x + Math.cos(a) * 44 * d.s, d.y - 52 * d.s + Math.sin(a) * 20 * d.s - 16,
        d.x + Math.cos(a) * 66 * d.s, d.y - 52 * d.s + Math.sin(a) * 38 * d.s + 12); c.stroke();
    }
    return;
  }
  if (d.kind === 'acacia') {
    ellipse(c, d.x + sway, d.y - 58 * d.s, 62 * d.s, 24 * d.s, cols[0]);
    ellipse(c, d.x + sway - 16 * d.s, d.y - 68 * d.s, 44 * d.s, 19 * d.s, cols[1]);
    ellipse(c, d.x + sway + 20 * d.s, d.y - 64 * d.s, 36 * d.s, 15 * d.s, cols[2]);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const wdt = (46 - i * 11) * d.s, top = d.y - (52 + i * 34) * d.s;
    c.beginPath(); c.moveTo(d.x - wdt + sway * i * 0.4, top + 52 * d.s);
    c.lineTo(d.x + sway * (i + 1) * 0.5, top); c.lineTo(d.x + wdt + sway * i * 0.4, top + 52 * d.s);
    c.closePath(); c.fillStyle = cols[i]; c.fill();
  }
}

function decoDraw(c, d, t) {
  if (['pine', 'snowpine', 'mangrove', 'palm', 'acacia'].includes(d.kind)) return tree(c, d, t);
  if (d.kind === 'rock') {
    ellipse(c, d.x + 5, d.y + 5, 26 * d.s, 9 * d.s, 'rgba(0,0,0,.25)');
    c.beginPath(); c.moveTo(d.x - 26 * d.s, d.y + 6); c.lineTo(d.x - 12 * d.s, d.y - 24 * d.s);
    c.lineTo(d.x + 14 * d.s, d.y - 30 * d.s); c.lineTo(d.x + 28 * d.s, d.y + 6); c.closePath();
    c.fillStyle = '#8d99ae'; c.fill();
    c.beginPath(); c.moveTo(d.x - 12 * d.s, d.y - 24 * d.s); c.lineTo(d.x + 14 * d.s, d.y - 30 * d.s);
    c.lineTo(d.x + 8 * d.s, d.y - 4); c.lineTo(d.x - 16 * d.s, d.y); c.closePath();
    c.fillStyle = '#b8c4d4'; c.fill();
  } else if (d.kind === 'cactus') {
    c.strokeStyle = '#2a9d5f'; c.lineWidth = 15 * d.s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x, d.y - 58 * d.s); c.stroke();
    c.lineWidth = 10 * d.s;
    c.beginPath(); c.moveTo(d.x, d.y - 34 * d.s); c.lineTo(d.x - 22 * d.s, d.y - 34 * d.s); c.lineTo(d.x - 22 * d.s, d.y - 52 * d.s); c.stroke();
    c.beginPath(); c.moveTo(d.x, d.y - 24 * d.s); c.lineTo(d.x + 22 * d.s, d.y - 24 * d.s); c.lineTo(d.x + 22 * d.s, d.y - 44 * d.s); c.stroke();
    ellipse(c, d.x, d.y - 62 * d.s, 6, 6, '#ff5d8f');
  } else if (d.kind === 'sunflower') {
    c.strokeStyle = '#3d7a2e'; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + Math.sin(t + d.v * 9) * 3, d.y - 30 * d.s); c.stroke();
    const hx = d.x + Math.sin(t + d.v * 9) * 3, hy = d.y - 34 * d.s;
    c.fillStyle = '#ffb703';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ellipse(c, hx + Math.cos(a) * 10 * d.s, hy + Math.sin(a) * 10 * d.s, 7 * d.s, 4.4 * d.s, '#ffb703');
    }
    ellipse(c, hx, hy, 8 * d.s, 8 * d.s, '#7f4f24');
  } else if (d.kind === 'flower') {
    const cols = ['#ff5d8f', '#ffd166', '#c77dff', '#ffffff', '#ff8fa3'];
    ellipse(c, d.x, d.y, 4.6 * d.s, 4.6 * d.s, cols[Math.floor(d.v * 5) % 5]);
    ellipse(c, d.x, d.y, 1.8 * d.s, 1.8 * d.s, '#fff3b0');
  } else { // grass
    c.strokeStyle = 'rgba(46,110,52,.75)'; c.lineWidth = 2.2; c.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(d.x + i * 5, d.y);
      c.quadraticCurveTo(d.x + i * 7, d.y - 12 * d.s, d.x + i * 10 + Math.sin(t * 2 + d.v * 8) * 2, d.y - 18 * d.s); c.stroke();
    }
  }
}

function house(c, hse, t, lit) {
  ellipse(c, hse.x + 10, hse.y + 52, 78, 18, 'rgba(60,40,20,.3)');
  c.fillStyle = '#fff3e0'; rr(c, hse.x - 58, hse.y - 22, 116, 76, 8); c.fill();
  c.strokeStyle = 'rgba(120,80,50,.5)'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(hse.x - 72, hse.y - 18); c.lineTo(hse.x, hse.y - 86); c.lineTo(hse.x + 72, hse.y - 18); c.closePath();
  c.fillStyle = hse.c; c.fill();
  c.beginPath(); c.moveTo(hse.x - 72, hse.y - 18); c.lineTo(hse.x, hse.y - 86); c.lineTo(hse.x + 10, hse.y - 18); c.closePath();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  c.fillStyle = '#8a5a36'; rr(c, hse.x - 15, hse.y + 8, 30, 46, 12); c.fill();
  ellipse(c, hse.x + 8, hse.y + 32, 3.4, 3.4, '#ffd166');
  for (const wx of [-40, 40]) {
    c.fillStyle = lit ? '#ffe66d' : '#a9d6e5';
    rr(c, hse.x + wx - 13, hse.y - 2, 26, 26, 5); c.fill();
    c.strokeStyle = '#8a5a36'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(hse.x + wx, hse.y - 2); c.lineTo(hse.x + wx, hse.y + 24); c.stroke();
  }
  // Hanging lantern, brighter once the festival is lit.
  const flick = 0.75 + Math.sin(t * 7 + hse.x) * 0.25;
  ellipse(c, hse.x, hse.y - 34, lit ? 30 * flick : 15, lit ? 30 * flick : 15, lit ? 'rgba(255,209,102,.4)' : 'rgba(255,209,102,.16)');
  ellipse(c, hse.x, hse.y - 34, 9, 12, lit ? '#ffd166' : '#e9c46a');
  c.strokeStyle = '#b5651d'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(hse.x, hse.y - 34, 9, 12, 0, 0, TAU); c.stroke();
}

function landmarkArt(c, w, t) {
  const lit = w.finished || w.beaconLit;
  for (const hse of w.houses) house(c, hse, t, lit);
  // Windmill
  const wm = lm('windmill');
  ellipse(c, wm.x + 12, wm.y + 66, 70, 16, 'rgba(60,40,20,.3)');
  c.beginPath(); c.moveTo(wm.x - 44, wm.y + 66); c.lineTo(wm.x - 26, wm.y - 92); c.lineTo(wm.x + 26, wm.y - 92); c.lineTo(wm.x + 44, wm.y + 66); c.closePath();
  c.fillStyle = '#f4ead5'; c.fill(); c.strokeStyle = 'rgba(120,90,60,.5)'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(wm.x - 34, wm.y - 88); c.lineTo(wm.x, wm.y - 128); c.lineTo(wm.x + 34, wm.y - 88); c.closePath();
  c.fillStyle = '#c75146'; c.fill();
  const rot = w.windmillOn ? t * 1.15 : 0.6;
  for (let i = 0; i < 4; i++) {
    const a = rot + (i * Math.PI) / 2;
    c.save(); c.translate(wm.x, wm.y - 96); c.rotate(a);
    c.fillStyle = '#fff8e7'; rr(c, 8, -11, 92, 22, 9); c.fill();
    c.strokeStyle = '#b08968'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  ellipse(c, wm.x, wm.y - 96, 11, 11, '#8a5a36');
  c.fillStyle = '#8a5a36'; rr(c, wm.x - 14, wm.y + 24, 28, 42, 11); c.fill();
  // Lighthouse
  const lh = lm('lighthouse');
  if (w.beaconLit) {
    const a = Math.sin(t * 0.55) * 0.7 + Math.PI / 2;
    const grad = c.createRadialGradient(lh.x, lh.y - 150, 10, lh.x, lh.y - 150, 520);
    grad.addColorStop(0, 'rgba(255,230,140,.55)'); grad.addColorStop(1, 'rgba(255,230,140,0)');
    c.fillStyle = grad;
    c.beginPath(); c.moveTo(lh.x, lh.y - 150);
    c.arc(lh.x, lh.y - 150, 520, a - 0.24, a + 0.24); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(lh.x, lh.y - 150);
    c.arc(lh.x, lh.y - 150, 520, a + Math.PI - 0.24, a + Math.PI + 0.24); c.closePath(); c.fill();
  }
  ellipse(c, lh.x + 10, lh.y + 58, 62, 15, 'rgba(60,40,20,.3)');
  for (let i = 0; i < 5; i++) {
    const y0 = lh.y + 56 - i * 42, wdt = 40 - i * 3.4;
    c.fillStyle = i % 2 ? '#e63946' : '#f8f9fa';
    c.beginPath(); c.moveTo(lh.x - wdt, y0); c.lineTo(lh.x - wdt + 3.4, y0 - 42);
    c.lineTo(lh.x + wdt - 3.4, y0 - 42); c.lineTo(lh.x + wdt, y0); c.closePath(); c.fill();
  }
  c.fillStyle = '#343a40'; rr(c, lh.x - 27, lh.y - 178, 54, 28, 7); c.fill();
  ellipse(c, lh.x, lh.y - 164, 15, 13, w.beaconLit ? '#ffe66d' : '#a9d6e5');
  if (w.beaconLit) ellipse(c, lh.x, lh.y - 164, 34 + Math.sin(t * 5) * 5, 30, 'rgba(255,230,140,.45)');
  c.beginPath(); c.moveTo(lh.x - 32, lh.y - 176); c.lineTo(lh.x, lh.y - 212); c.lineTo(lh.x + 32, lh.y - 176); c.closePath();
  c.fillStyle = '#e63946'; c.fill();
  // Lake shrine + pearl
  const lk = lm('lake');
  ellipse(c, lk.x, lk.y + 26, 86, 20, 'rgba(60,40,20,.25)');
  for (const px of [-52, 52]) { c.fillStyle = '#ced4da'; rr(c, lk.x + px - 11, lk.y - 86, 22, 112, 6); c.fill(); }
  c.fillStyle = '#e9ecef'; rr(c, lk.x - 76, lk.y - 112, 152, 28, 8); c.fill();
  c.beginPath(); c.moveTo(lk.x - 86, lk.y - 110); c.lineTo(lk.x, lk.y - 158); c.lineTo(lk.x + 86, lk.y - 110); c.closePath();
  c.fillStyle = '#2a9d8f'; c.fill();
  c.fillStyle = '#adb5bd'; rr(c, lk.x - 26, lk.y - 6, 52, 34, 7); c.fill();
  if (!w.pearl && !w.beaconLit) {
    ellipse(c, lk.x, lk.y - 34 + Math.sin(t * 2.2) * 5, 30, 30, 'rgba(168,240,255,.5)');
    ellipse(c, lk.x, lk.y - 34 + Math.sin(t * 2.2) * 5, 15, 15, '#e0fbff');
    ellipse(c, lk.x - 5, lk.y - 40 + Math.sin(t * 2.2) * 5, 5, 5, '#ffffff');
  }
  // Dune ruins: broken columns + arch
  const ru = lm('ruins');
  for (let i = 0; i < 5; i++) {
    const x = ru.x - 130 + i * 66, hgt = [120, 74, 140, 58, 104][i];
    ellipse(c, x + 6, ru.y + 44, 34, 10, 'rgba(90,60,30,.3)');
    c.fillStyle = '#e6ccb2'; rr(c, x - 17, ru.y + 42 - hgt, 34, hgt, 6); c.fill();
    c.fillStyle = 'rgba(160,120,80,.55)';
    for (let y = ru.y + 42 - hgt + 16; y < ru.y + 36; y += 22) c.fillRect(x - 17, y, 34, 4);
    c.fillStyle = '#d9b98f'; rr(c, x - 23, ru.y + 36 - hgt, 46, 13, 5); c.fill();
  }
  c.fillStyle = '#e6ccb2'; rr(c, ru.x - 156, ru.y - 118, 150, 22, 8); c.fill();
  // Dock planks
  const dk = lm('dock');
  c.fillStyle = '#a9744f';
  for (let i = 0; i < 7; i++) c.fillRect(dk.x - 26, dk.y + 16 + i * 21, 52, 16);
  c.fillStyle = '#7f5539';
  c.fillRect(dk.x - 30, dk.y + 10, 8, 160); c.fillRect(dk.x + 22, dk.y + 10, 8, 160);
  // Snow shrine + mangrove arch markers
  const sn = lm('snowpeak');
  c.fillStyle = '#e63946'; rr(c, sn.x - 8, sn.y + 66, 16, 74, 5); c.fill();
  rr(c, sn.x - 52, sn.y + 52, 104, 15, 6); c.fill();
  // Labels for nearby landmarks
  for (const l of LANDMARKS) {
    text(c, `${l.icon} ${l.name}`, l.x, l.y - 196, 19, '#ffffff', 'center', 800);
  }
}

function character(c, x, y, opts) {
  const { skin = '#f2c094', shirt = '#e4572e', hat = '#ffd166', dir = 0, walk = 0, scale = 1, hurt = 0 } = opts;
  const bob = Math.abs(Math.sin(walk)) * 4;
  ellipse(c, x, y + 22 * scale, 24 * scale, 8 * scale, 'rgba(30,40,30,.32)');
  const legSwing = Math.sin(walk) * 11 * scale;
  c.strokeStyle = '#3d405b'; c.lineWidth = 9 * scale; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x - 9 * scale + legSwing, y + 22 * scale); c.stroke();
  c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + 9 * scale - legSwing, y + 22 * scale); c.stroke();
  c.fillStyle = hurt > 0 && Math.floor(hurt * 14) % 2 ? '#ffffff' : shirt;
  rr(c, x - 17 * scale, y - 34 * scale - bob, 34 * scale, 40 * scale, 13 * scale); c.fill();
  // Arms swing opposite the legs; the hero's right arm carries the lantern staff.
  c.strokeStyle = skin; c.lineWidth = 8 * scale;
  c.beginPath(); c.moveTo(x - 15 * scale, y - 26 * scale - bob);
  c.lineTo(x - 24 * scale - legSwing * 0.7, y - 2 * scale - bob); c.stroke();
  c.beginPath(); c.moveTo(x + 15 * scale, y - 26 * scale - bob);
  c.lineTo(x + 25 * scale + legSwing * 0.7, y - 4 * scale - bob); c.stroke();
  ellipse(c, x, y - 50 * scale - bob, 16 * scale, 17 * scale, skin);
  // Straw ranger hat with a crimson ribbon.
  ellipse(c, x, y - 62 * scale - bob, 27 * scale, 9 * scale, hat);
  c.beginPath(); c.ellipse(x, y - 66 * scale - bob, 16 * scale, 11 * scale, 0, Math.PI, TAU); c.fillStyle = hat; c.fill();
  c.fillStyle = '#c1121f'; c.fillRect(x - 16 * scale, y - 66 * scale - bob, 32 * scale, 5 * scale);
  // Eyes look toward travel direction.
  const ex = Math.cos(dir) * 4, ey = Math.sin(dir) * 2.4;
  ellipse(c, x - 6 * scale + ex, y - 50 * scale - bob + ey, 2.2 * scale, 3 * scale, '#22223b');
  ellipse(c, x + 6 * scale + ex, y - 50 * scale - bob + ey, 2.2 * scale, 3 * scale, '#22223b');
  c.strokeStyle = '#9c6644'; c.lineWidth = 2 * scale;
  c.beginPath(); c.arc(x + ex, y - 43 * scale - bob + ey, 5 * scale, 0.25, Math.PI - 0.25); c.stroke();
  ellipse(c, x - 11 * scale, y - 44 * scale - bob, 4 * scale, 2.6 * scale, 'rgba(255,120,140,.55)');
  ellipse(c, x + 11 * scale, y - 44 * scale - bob, 4 * scale, 2.6 * scale, 'rgba(255,120,140,.55)');
}

function whaleDraw(c, w, t) {
  const { x, y, dir } = w.whale;
  const mounted = w.hero.mounted;
  const bobY = Math.sin(t * 1.8) * 6;
  ellipse(c, x, y + 44, 118, 26, 'rgba(0,60,90,.35)');
  c.save(); c.translate(x, y + bobY); c.rotate(dir);
  // Tail fluke
  const wag = Math.sin(t * 3.2) * 0.28;
  c.save(); c.translate(-104, 0); c.rotate(wag);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-52, -44, -78, -52);
  c.quadraticCurveTo(-52, -8, -58, 0); c.quadraticCurveTo(-52, 8, -78, 52);
  c.quadraticCurveTo(-52, 44, 0, 0); c.fillStyle = '#4361ee'; c.fill(); c.restore();
  // Body: deep blue back, moon-pale belly, glowing spots.
  const bg = c.createLinearGradient(0, -52, 0, 52);
  bg.addColorStop(0, '#4895ef'); bg.addColorStop(0.55, '#4361ee'); bg.addColorStop(1, '#cdb4f6');
  c.beginPath(); c.ellipse(0, 0, 118, 50, 0, 0, TAU); c.fillStyle = bg; c.fill();
  c.beginPath(); c.ellipse(16, 24, 88, 26, 0, 0, TAU); c.fillStyle = 'rgba(237,242,255,.9)'; c.fill();
  for (let i = 0; i < 9; i++) {
    ellipse(c, -76 + i * 19, -26 + Math.sin(i * 2.1) * 9, 4.6, 4.6, 'rgba(255,240,170,.95)');
  }
  // Crescent marking + eye + smile
  c.fillStyle = '#ffe66d';
  c.beginPath(); c.arc(52, -26, 15, 0.6, TAU - 0.6); c.arc(60, -26, 12, TAU - 0.8, 0.8, true); c.fill();
  ellipse(c, 86, -8, 6, 7.5, '#14213d');
  ellipse(c, 88, -11, 2.2, 2.6, '#fff');
  c.strokeStyle = '#14213d'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.arc(88, 10, 16, 0.3, 1.7); c.stroke();
  ellipse(c, 72, 8, 9, 5.5, 'rgba(255,150,180,.6)');
  // Side fins
  for (const s of [-1, 1]) {
    c.save(); c.translate(6, s * 40); c.rotate(s * (0.55 + Math.sin(t * 3.2) * 0.16));
    c.beginPath(); c.ellipse(0, s * 30, 17, 38, 0, 0, TAU); c.fillStyle = '#3a56d4'; c.fill(); c.restore();
  }
  // Saddle blanket
  c.fillStyle = '#e63946'; rr(c, -34, -34, 68, 56, 14); c.fill();
  c.fillStyle = '#ffd166'; rr(c, -34, -34, 68, 12, 6); c.fill(); rr(c, -34, 10, 68, 12, 6); c.fill();
  c.restore();
  if (!mounted) text(c, '🐋 Moonwhale — press E to ride', x, y - 96, 17, '#e0fbff', 'center', 800);
}

function crabDraw(c, crab, t) {
  if (crab.hp <= 0) return;
  const wig = Math.sin(t * 9 + crab.phase * 4) * 4;
  ellipse(c, crab.x, crab.y + 18, 34, 10, 'rgba(30,30,50,.3)');
  c.strokeStyle = '#9d4edd'; c.lineWidth = 6; c.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(crab.x + s * 20, crab.y + 4 + i * 5);
    c.lineTo(crab.x + s * (44 + wig * (i % 2 ? 1 : -1)), crab.y + 14 + i * 6); c.stroke();
  }
  ellipse(c, crab.x, crab.y, 34, 24, crab.hurt > 0 ? '#ffffff' : '#7b2cbf');
  ellipse(c, crab.x, crab.y - 7, 26, 16, crab.hurt > 0 ? '#f1fa8c' : '#9d4edd');
  for (const s of [-1, 1]) {
    ellipse(c, crab.x + s * 42, crab.y - 18 + wig * s, 15, 12, '#c77dff');
    c.beginPath(); c.moveTo(crab.x + s * 42, crab.y - 18 + wig * s);
    c.lineTo(crab.x + s * 58, crab.y - 30 + wig * s); c.lineTo(crab.x + s * 50, crab.y - 10 + wig * s);
    c.closePath(); c.fillStyle = '#e0aaff'; c.fill();
    ellipse(c, crab.x + s * 11, crab.y - 26, 6, 7, '#fff');
    ellipse(c, crab.x + s * 11, crab.y - 25, 3, 3.6, '#22223b');
  }
}

function bossDraw(c, w, t) {
  const b = w.boss;
  if (!b.alive) {
    // Crumbled into garden statues with flowers.
    for (let i = 0; i < 3; i++) {
      const x = b.x - 60 + i * 60;
      ellipse(c, x, b.y + 20, 30, 10, 'rgba(0,0,0,.3)');
      c.fillStyle = '#9aa5b1'; rr(c, x - 18, b.y - 44 + (i % 2) * 14, 36, 62 - (i % 2) * 14, 10); c.fill();
      ellipse(c, x, b.y - 52 + (i % 2) * 14, 15, 15, '#b8c4d4');
      ellipse(c, x + 12, b.y - 62 + (i % 2) * 14, 6, 6, '#ff5d8f');
    }
    text(c, '🌸 The Warden, at peace', b.x, b.y - 104, 17, '#ffe5ec', 'center', 800);
    return;
  }
  const stomp = Math.abs(Math.sin(b.phase * 3.4)) * 7;
  ellipse(c, b.x, b.y + 58, 86, 22, 'rgba(0,0,0,.4)');
  c.fillStyle = b.hurt > 0 ? '#e8e8e8' : '#6c757d';
  rr(c, b.x - 58, b.y - 66 - stomp, 116, 118, 26); c.fill();
  c.fillStyle = b.hurt > 0 ? '#f8f9fa' : '#868e96';
  rr(c, b.x - 58, b.y - 66 - stomp, 116, 44, 26); c.fill();
  // Moss + ember cracks
  ellipse(c, b.x - 34, b.y - 58 - stomp, 24, 13, '#588157');
  ellipse(c, b.x + 38, b.y - 30 - stomp, 18, 11, '#6a994e');
  c.strokeStyle = '#ff8500'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(b.x - 8, b.y - 40 - stomp); c.lineTo(b.x + 8, b.y - 6 - stomp); c.lineTo(b.x - 6, b.y + 30 - stomp); c.stroke();
  ellipse(c, b.x + 2, b.y - 4 - stomp, 13, 16, '#ffb703');
  ellipse(c, b.x + 2, b.y - 4 - stomp, 7, 9, '#fff3b0');
  // Arms like boulders
  for (const s of [-1, 1]) {
    const swing = Math.sin(b.phase * 3.4 + (s > 0 ? Math.PI : 0)) * 12;
    ellipse(c, b.x + s * 76, b.y - 6 - stomp + swing, 30, 42, b.hurt > 0 ? '#dee2e6' : '#5a6268');
    ellipse(c, b.x + s * 80, b.y + 40 - stomp + swing, 26, 22, '#495057');
  }
  // Head with glowing eyes
  ellipse(c, b.x, b.y - 96 - stomp, 40, 34, b.hurt > 0 ? '#f1f3f5' : '#7d8590');
  c.fillStyle = '#495057'; rr(c, b.x - 44, b.y - 128 - stomp, 88, 20, 9); c.fill();
  for (const s of [-1, 1]) {
    ellipse(c, b.x + s * 16, b.y - 96 - stomp, 8, 9, '#ffd60a');
    ellipse(c, b.x + s * 16, b.y - 96 - stomp, 3.4, 4.4, '#7f1d1d');
  }
  c.fillStyle = '#343a40'; rr(c, b.x - 18, b.y - 72 - stomp, 36, 9, 4); c.fill();
  text(c, '🗿 STONE WARDEN', b.x, b.y - 158 - stomp, 20, '#ffe66d', 'center', 900);
}

function pickups(c, w, t) {
  for (const p of w.petals) if (!p.got) {
    const y = p.y + Math.sin(t * 2.6 + p.i * 1.7) * 6;
    ellipse(c, p.x, p.y + 16, 20, 7, 'rgba(120,80,0,.3)');
    ellipse(c, p.x, y, 30, 30, 'rgba(255,214,90,.35)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + t * 0.8;
      ellipse(c, p.x + Math.cos(a) * 13, y + Math.sin(a) * 13, 10, 6, '#ffb703');
    }
    ellipse(c, p.x, y, 9, 9, '#fff3b0');
  }
  for (const s of w.shards) if (!s.got) {
    const y = s.y + Math.sin(t * 3 + s.i * 2) * 6;
    ellipse(c, s.x, s.y + 16, 20, 7, 'rgba(90,30,0,.35)');
    ellipse(c, s.x, y, 32, 32, 'rgba(255,120,40,.35)');
    c.beginPath(); c.moveTo(s.x, y - 26); c.lineTo(s.x + 15, y + 8); c.lineTo(s.x, y + 22); c.lineTo(s.x - 15, y + 8);
    c.closePath(); c.fillStyle = '#ff6d00'; c.fill();
    c.beginPath(); c.moveTo(s.x, y - 26); c.lineTo(s.x + 15, y + 8); c.lineTo(s.x, y + 4); c.closePath();
    c.fillStyle = '#ffd166'; c.fill();
  }
  for (const s of w.shells) if (!s.got) {
    const y = s.y + Math.sin(t * 2 + s.i) * 3;
    ellipse(c, s.x, y, 13, 11, '#ffe5ec');
    c.strokeStyle = '#ff8fa3'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(s.x, y, 8, 0.4, TAU - 0.6); c.stroke();
    c.beginPath(); c.arc(s.x, y, 4.4, 0.4, TAU - 0.6); c.stroke();
  }
}

function routeDots(c, w, t, scale = 1, ox = 0, oy = 0) {
  c.save();
  c.setLineDash([2, 16 * scale]); c.lineCap = 'round';
  c.lineWidth = 7 * scale; c.strokeStyle = 'rgba(255,209,102,.95)';
  c.lineDashOffset = -t * 46 * scale;
  c.beginPath();
  ROUTE.forEach((id, i) => {
    const l = lm(id), x = ox + l.x * scale, y = oy + l.y * scale;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  });
  c.stroke(); c.restore();
}

function minimap(c, w, t) {
  const mw = 252, mh = 182, x = VIEW.w - mw - 18, y = 16;
  c.fillStyle = 'rgba(16,32,48,.78)'; rr(c, x - 6, y - 6, mw + 12, mh + 34, 16); c.fill();
  c.strokeStyle = 'rgba(255,209,102,.8)'; c.lineWidth = 2.4; c.stroke();
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  c.save(); rr(c, x, y, mw, mh, 11); c.clip();
  c.fillStyle = '#6a994e'; c.fillRect(x, y, mw, mh);
  ellipse(c, x + 3050 * sx, y + 2150 * sy, 640 * sx, 520 * sy, '#f4a261');
  ellipse(c, x + 1950 * sx, y + 330 * sy, 560 * sx, 330 * sy, '#edf6f9');
  ellipse(c, x + 3050 * sx, y + 520 * sy, 620 * sx, 560 * sy, '#7d6b7a');
  for (const wt of WATERS) ellipse(c, x + wt.x * sx, y + wt.y * sy, wt.rx * sx, wt.ry * sy, '#0096c7');
  routeDots(c, w, t, sx, x, y);
  for (const l of LANDMARKS) {
    ellipse(c, x + l.x * sx, y + l.y * sy, 4.4, 4.4, '#fff');
    ellipse(c, x + l.x * sx, y + l.y * sy, 2.6, 2.6, '#e63946');
  }
  const tgt = questTarget(w);
  const pulse = 7 + Math.sin(t * 5) * 2.6;
  c.strokeStyle = '#ffd60a'; c.lineWidth = 3;
  c.beginPath(); c.arc(x + tgt.x * sx, y + tgt.y * sy, pulse, 0, TAU); c.stroke();
  ellipse(c, x + w.hero.x * sx, y + w.hero.y * sy, 6, 6, '#ffffff');
  ellipse(c, x + w.hero.x * sx, y + w.hero.y * sy, 4, 4, '#4361ee');
  c.restore();
  text(c, '🗺 MAP  [M] full map · gold route = quest', x + mw / 2, y + mh + 15, 13.5, '#ffe9b8', 'center', 800);
}

export function fullMap(c, w, t) {
  c.fillStyle = 'rgba(10,18,34,.72)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 90, y = 44, mw = VIEW.w - 180, mh = VIEW.h - 118;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  c.fillStyle = '#f6e7c1'; rr(c, x - 16, y - 16, mw + 32, mh + 66, 22); c.fill();
  c.strokeStyle = '#9c6644'; c.lineWidth = 5; c.stroke();
  c.save(); rr(c, x, y, mw, mh, 14); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + mh);
  g.addColorStop(0, '#8fce62'); g.addColorStop(1, '#c9d96f');
  c.fillStyle = g; c.fillRect(x, y, mw, mh);
  ellipse(c, x + 1400 * sx, y + 1500 * sy, 620 * sx, 470 * sy, 'rgba(233,196,106,.7)');
  ellipse(c, x + 3050 * sx, y + 2150 * sy, 640 * sx, 520 * sy, '#f4a261');
  ellipse(c, x + 3050 * sx, y + 520 * sy, 620 * sx, 560 * sy, '#8a7384');
  ellipse(c, x + 1950 * sx, y + 330 * sy, 560 * sx, 330 * sy, '#f4fbf8');
  ellipse(c, x + 520 * sx, y + 1000 * sy, 430 * sx, 520 * sy, 'rgba(42,122,90,.55)');
  for (const wt of WATERS) {
    ellipse(c, x + wt.x * sx, y + wt.y * sy, wt.rx * sx, wt.ry * sy, '#0096c7');
    c.beginPath(); c.ellipse(x + wt.x * sx, y + wt.y * sy, wt.rx * sx, wt.ry * sy, 0, 0, TAU);
    c.strokeStyle = '#fefae0'; c.lineWidth = 4; c.stroke();
  }
  for (const i of ISLES) ellipse(c, x + i.x * sx, y + i.y * sy, i.rx * sx, i.ry * sy, '#95d5b2');
  routeDots(c, w, t, sx, x, y);
  c.restore();
  text(c, 'KOMODO MOONWHALE ARCHIPELAGO', VIEW.w / 2, y + mh + 26, 25, '#5b3a1e', 'center', 900);
  for (const l of LANDMARKS) {
    const lx = x + l.x * sx, ly = y + l.y * sy;
    ellipse(c, lx, ly, 13, 13, '#ffffff');
    c.strokeStyle = '#c1121f'; c.lineWidth = 3.4;
    c.beginPath(); c.arc(lx, ly, 13, 0, TAU); c.stroke();
    text(c, l.icon, lx, ly + 1, 15, '#222', 'center', 700);
    text(c, l.name, lx, ly - 27, 15.5, '#3d2b12', 'center', 900);
  }
  const tgt = questTarget(w);
  c.strokeStyle = '#ff8500'; c.lineWidth = 4.4;
  c.beginPath(); c.arc(x + tgt.x * sx, y + tgt.y * sy, 24 + Math.sin(t * 5) * 5, 0, TAU); c.stroke();
  text(c, '★ QUEST', x + tgt.x * sx, y + tgt.y * sy - 48, 16, '#c1440e', 'center', 900);
  const hx = x + w.hero.x * sx, hy = y + w.hero.y * sy;
  ellipse(c, hx, hy, 12, 12, '#4361ee');
  c.strokeStyle = '#fff'; c.lineWidth = 3.6;
  c.beginPath(); c.arc(hx, hy, 12, 0, TAU); c.stroke();
  text(c, '🧭 YOU', hx, hy + 28, 15, '#1d3557', 'center', 900);
  // Compass + legend
  text(c, 'N ↑', x + mw - 34, y + 34, 22, '#5b3a1e', 'center', 900);
  c.fillStyle = 'rgba(255,251,235,.92)'; rr(c, x + 14, y + mh - 76, 330, 62, 12); c.fill();
  text(c, '— — gold route: the quest road', x + 30, y + mh - 56, 15, '#5b3a1e', 'left', 800);
  text(c, '🐋 ride the moonwhale over any water', x + 30, y + mh - 32, 15, '#5b3a1e', 'left', 800);
}

function hud(c, w, t, state) {
  const q = QUESTS[w.quest];
  c.fillStyle = 'rgba(16,32,48,.8)'; rr(c, 16, 16, 520, 96, 16); c.fill();
  c.strokeStyle = 'rgba(255,209,102,.85)'; c.lineWidth = 2.4; c.stroke();
  text(c, w.finished ? '🏮 FESTIVAL OF LANTERNS — YOU WIN!' : `⭐ ${q.title}`, 36, 42, 21, '#ffd166', 'left', 900);
  text(c, w.finished ? 'Keep exploring: moon shells, crabs and the whole archipelago await.' : q.text, 36, 72, 15.5, '#f1faee', 'left', 700);
  const tgt = questTarget(w);
  const d = Math.round(Math.hypot(w.hero.x - tgt.x, w.hero.y - tgt.y) / 10);
  text(c, w.finished ? `🐚 ${w.shellCount}/24 moon shells` : `➤ ${tgt.label} · ${d} m`, 36, 96, 14.5, '#a8dadc', 'left', 800);
  // Hearts + satchel
  let hx = 24;
  for (let i = 0; i < w.hero.maxHp; i++) {
    text(c, i < w.hero.hp ? '❤️' : '🤍', hx, 140, 21, '#fff', 'left', 700);
    hx += 27;
  }
  c.fillStyle = 'rgba(16,32,48,.72)'; rr(c, 16, 160, 392, 38, 12); c.fill();
  text(c, `🌻 ${Math.min(w.petalCount, 5)}/5   🔶 ${Math.min(w.shardCount, 3)}/3   🐚 ${w.shellCount}/24   ${w.pearl ? '💎 pearl!' : ''} ${w.hero.mounted ? '🐋 gliding' : '🚶 on foot'}`, 30, 180, 16, '#ffe9b8', 'left', 800);
  // Stamina
  c.fillStyle = 'rgba(16,32,48,.72)'; rr(c, 16, 206, 190, 15, 8); c.fill();
  c.fillStyle = '#8fce62'; rr(c, 19, 209, 184 * w.hero.stamina, 9, 5); c.fill();
  minimap(c, w, t);
  // Boss bar
  if (w.boss.alive && Math.hypot(w.hero.x - w.boss.x, w.hero.y - w.boss.y) < 760) {
    c.fillStyle = 'rgba(30,10,10,.8)'; rr(c, VIEW.w / 2 - 260, VIEW.h - 84, 520, 46, 14); c.fill();
    text(c, '🗿 STONE WARDEN', VIEW.w / 2, VIEW.h - 70, 16, '#ffe66d', 'center', 900);
    c.fillStyle = '#5a189a'; rr(c, VIEW.w / 2 - 240, VIEW.h - 56, 480, 12, 6); c.fill();
    c.fillStyle = '#ff8500'; rr(c, VIEW.w / 2 - 240, VIEW.h - 56, 480 * Math.max(0, w.boss.hp) / w.boss.maxHp, 12, 6); c.fill();
  }
  if (w.toastT > 0) {
    c.globalAlpha = Math.min(1, w.toastT);
    c.fillStyle = 'rgba(58,32,8,.88)';
    const tw = Math.min(980, 60 + w.toast.length * 9.4);
    rr(c, VIEW.w / 2 - tw / 2, 128, tw, 46, 15); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 2.4; c.stroke();
    text(c, w.toast, VIEW.w / 2, 152, 17.5, '#fff3d6', 'center', 800);
    c.globalAlpha = 1;
  }
  if (w.dialogT > 0) {
    c.fillStyle = 'rgba(255,251,235,.96)'; rr(c, VIEW.w / 2 - 460, VIEW.h - 150, 920, 64, 16); c.fill();
    c.strokeStyle = '#9c6644'; c.lineWidth = 3; c.stroke();
    text(c, w.dialog, VIEW.w / 2, VIEW.h - 118, 16.5, '#4a3220', 'center', 700);
  }
  c.fillStyle = 'rgba(16,32,48,.66)'; rr(c, 16, VIEW.h - 44, 760, 32, 11); c.fill();
  text(c, 'WASD/arrows move · SHIFT sprint · SPACE/click swing · E ride/talk · M map · P pause · R restart', 30, VIEW.h - 27, 14.5, '#e8f4ff', 'left', 700);
  if (state.paused) {
    c.fillStyle = 'rgba(8,14,28,.55)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
    text(c, '⏸ PAUSED', VIEW.w / 2, VIEW.h / 2, 54, '#ffd166', 'center', 900);
  }
}

export function draw(c, w, state) {
  const t = w.time;
  const cam = {
    x: Math.max(0, Math.min(WORLD.w - VIEW.w, w.hero.x - VIEW.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - VIEW.h, w.hero.y - VIEW.h / 2)),
  };
  c.save();
  c.translate(-cam.x, -cam.y);
  ground(c, cam, t);
  routeDots(c, w, t);
  // Quest beacon pillar
  const tgt = questTarget(w);
  if (!w.finished) {
    const grad = c.createLinearGradient(0, tgt.y - 340, 0, tgt.y);
    grad.addColorStop(0, 'rgba(255,214,10,0)'); grad.addColorStop(1, 'rgba(255,214,10,.5)');
    c.fillStyle = grad; c.fillRect(tgt.x - 17, tgt.y - 340, 34, 340);
    ellipse(c, tgt.x, tgt.y, 46 + Math.sin(t * 4) * 8, 17, 'rgba(255,214,10,.5)');
    text(c, '★', tgt.x, tgt.y - 96 + Math.sin(t * 3) * 8, 44, '#ffd60a', 'center', 900);
  }
  pickups(c, w, t);
  // Y-sorted scenery + actors
  const actors = [];
  for (const d of w.deco) {
    if (d.x > cam.x - 130 && d.x < cam.x + VIEW.w + 130 && d.y > cam.y - 190 && d.y < cam.y + VIEW.h + 130) {
      actors.push({ y: d.y, fn: () => decoDraw(c, d, t) });
    }
  }
  actors.push({ y: lm('windmill').y + 66, fn: () => {} });
  const sorted = actors.sort((a, b) => a.y - b.y);
  // Landmark buildings sit under tall trees near them but over ground.
  landmarkArt(c, w, t);
  for (const a of sorted) a.fn();
  for (const crab of w.crabs) crabDraw(c, crab, t);
  bossDraw(c, w, t);
  for (const n of w.npcs) {
    character(c, n.x, n.y + Math.sin(t * 2 + n.x) * 2, { shirt: n.c, hat: n.elder ? '#e63946' : '#f4e1c1', dir: Math.PI / 2, walk: 0, scale: n.elder ? 1.06 : 0.96 });
    text(c, n.elder ? '⭐ Elder Sari' : n.name, n.x, n.y - 96, 15.5, '#ffffff', 'center', 900);
  }
  whaleDraw(c, w, t);
  const h = w.hero;
  const heroY = h.mounted ? h.y - 34 : h.y;
  if (h.swing > 0) {
    c.save(); c.translate(h.x, heroY - 26); c.rotate(h.dir);
    c.strokeStyle = 'rgba(255,240,180,.95)'; c.lineWidth = 9; c.lineCap = 'round';
    const prog = 1 - h.swing / 0.34;
    c.beginPath(); c.arc(0, 0, 82, -1.15 + prog * 1.5, -0.25 + prog * 1.5); c.stroke();
    c.restore();
  }
  character(c, h.x, heroY, {
    shirt: '#e4572e', hat: '#ffd166', dir: h.dir,
    walk: h.mounted ? 0 : h.walk, scale: 1.12, hurt: h.hurt,
  });
  // Lantern staff glow in the hero's hand.
  const lx = h.x + 34, ly = heroY - 18 + Math.sin(t * 3) * 3;
  ellipse(c, lx, ly, 34, 34, 'rgba(255,209,102,.32)');
  ellipse(c, lx, ly, 10, 13, '#ffd166');
  c.strokeStyle = '#b5651d'; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(lx, ly, 10, 13, 0, 0, TAU); c.stroke();
  text(c, '🧭 Ranger Kala', h.x, heroY - 108, 16, '#ffffff', 'center', 900);
  // Fireflies / festival confetti
  for (let i = 0; i < (w.finished ? 130 : 42); i++) {
    const fx = cam.x + ((i * 211 + t * (18 + (i % 5) * 7)) % (VIEW.w + 40));
    const fy = cam.y + ((i * 131 + Math.sin(t * 1.6 + i) * 26) % (VIEW.h + 30));
    ellipse(c, fx, fy, w.finished ? 4.6 : 3, w.finished ? 4.6 : 3,
      w.finished ? ['#ff5d8f', '#ffd166', '#4cc9f0', '#8fce62'][i % 4] : 'rgba(255,240,170,.85)');
  }
  c.restore();
  // Day-cycle wash + vignette
  const night = Math.max(0, Math.sin((w.dayT - 0.25) * TAU)) * 0.24;
  if (night > 0.02) { c.fillStyle = `rgba(24,28,72,${night})`; c.fillRect(0, 0, VIEW.w, VIEW.h); }
  const vg = c.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.52, VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.98);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,16,34,.34)');
  c.fillStyle = vg; c.fillRect(0, 0, VIEW.w, VIEW.h);
  // Off-screen quest arrow
  if (!w.finished && !state.map) {
    const sx = tgt.x - cam.x, sy = tgt.y - cam.y;
    if (sx < 30 || sx > VIEW.w - 30 || sy < 30 || sy > VIEW.h - 30) {
      const ax = Math.max(54, Math.min(VIEW.w - 54, sx));
      const ay = Math.max(150, Math.min(VIEW.h - 80, sy));
      const ang = Math.atan2(sy - VIEW.h / 2, sx - VIEW.w / 2);
      c.save(); c.translate(ax, ay); c.rotate(ang);
      c.fillStyle = '#ffd60a';
      c.beginPath(); c.moveTo(26, 0); c.lineTo(-14, -15); c.lineTo(-6, 0); c.lineTo(-14, 15); c.closePath(); c.fill();
      c.restore();
      text(c, tgt.label, ax, ay + 34, 14, '#ffe9b8', 'center', 900);
    }
  }
  if (!state.title) hud(c, w, t, state);
  if (state.map) fullMap(c, w, t);
  if (state.title) titleScreen(c, w, t);
  if (w.finished && state.celebrate) {
    c.fillStyle = 'rgba(20,16,48,.42)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
    text(c, '🏮 FESTIVAL OF LANTERNS 🏮', VIEW.w / 2, 250, 56, '#ffd166', 'center', 900);
    text(c, 'The windmill turns, the lighthouse blazes, the Warden naps among flowers.', VIEW.w / 2, 316, 22, '#ffffff', 'center', 800);
    text(c, `Moon shells ${w.shellCount}/24 · Press ENTER to keep exploring the open world`, VIEW.w / 2, 362, 20, '#a8dadc', 'center', 800);
  }
}

function titleScreen(c, w, t) {
  const g = c.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, 'rgba(16,24,64,.34)'); g.addColorStop(0.55, 'rgba(16,24,64,.1)'); g.addColorStop(1, 'rgba(16,24,64,.62)');
  c.fillStyle = g; c.fillRect(0, 0, VIEW.w, VIEW.h);
  text(c, 'KOMODO', VIEW.w / 2, 118, 74, '#ffd166', 'center', 900);
  text(c, 'MOONWHALE ARCHIPELAGO', VIEW.w / 2, 182, 54, '#ffffff', 'center', 900);
  text(c, 'An open world of lantern villages, a rideable moonwhale, and one very grumpy Stone Warden', VIEW.w / 2, 232, 20, '#e0fbff', 'center', 800);
  const cards = [
    ['🗺', '11 landmarks', 'village → volcano'],
    ['🐋', 'Ride the whale', 'glide over any water'],
    ['⭐', '9-step quest', 'follow the gold route'],
    ['🗿', 'Boss fight', 'swing SPACE / click'],
  ];
  cards.forEach((card, i) => {
    const x = 150 + i * 252, y = 470;
    c.fillStyle = 'rgba(14,28,48,.82)'; rr(c, x, y, 228, 118, 18); c.fill();
    c.strokeStyle = 'rgba(255,209,102,.9)'; c.lineWidth = 2.6; c.stroke();
    text(c, card[0], x + 114, y + 34, 36, '#fff', 'center', 700);
    text(c, card[1], x + 114, y + 74, 19, '#ffd166', 'center', 900);
    text(c, card[2], x + 114, y + 98, 14.5, '#d8f3dc', 'center', 700);
  });
  const pulse = 1 + Math.sin(t * 4) * 0.035;
  c.save(); c.translate(VIEW.w / 2, 656); c.scale(pulse, pulse);
  c.fillStyle = '#e4572e'; rr(c, -250, -30, 500, 60, 30); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3.4; c.stroke();
  text(c, '▶  PRESS ENTER OR CLICK TO EXPLORE', 0, 1, 22, '#ffffff', 'center', 900);
  c.restore();
}
