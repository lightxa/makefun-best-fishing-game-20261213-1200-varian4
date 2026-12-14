// Lantern Ice scene: aurora sky, frozen lake, cutaway water, fisher, HUD, logbook and shop.
import { BAITS, NIGHT, SHOP, SPOTS, VIEW, formatClock, speciesById } from './config.js';
import { drawFish } from './fishArt.js';

function panel(ctx, x, y, w, h, fill = 'rgba(8,22,38,0.82)') {
  ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(160,220,255,0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size = 16, color = '#eaf6ff', align = 'left', weight = '600') {
  ctx.fillStyle = color; ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2); ctx.fill();
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 1, 14, '#fff', 'center', '800');
}

function drawSky(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, 0, 330);
  g.addColorStop(0, '#071228'); g.addColorStop(0.65, '#12345e'); g.addColorStop(1, '#2a5a7d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, 335);
  for (let i = 0; i < 130; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 240;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + (i % 5) * 0.13) + ')';
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }
  // aurora ribbons
  const bands = [['rgba(90,255,190,0.34)', 58], ['rgba(120,200,255,0.26)', 96], ['rgba(255,140,220,0.18)', 132]];
  for (const [color, base] of bands) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, base + 46);
    for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, base + Math.sin(x * 0.006 + w.time * 0.35 + base) * 26);
    for (let x = 1280; x >= 0; x -= 64) ctx.lineTo(x, base + 58 + Math.sin(x * 0.006 + w.time * 0.35 + base) * 26);
    ctx.closePath(); ctx.fill();
  }
  // moon
  ctx.fillStyle = '#f6ecd2'; ctx.beginPath(); ctx.arc(72, 146, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(210,195,160,0.6)';
  ctx.beginPath(); ctx.arc(62, 136, 6, 0, 7); ctx.arc(84, 158, 5, 0, 7); ctx.fill();
  // pine ridge
  ctx.fillStyle = '#0d2c40';
  ctx.beginPath(); ctx.moveTo(0, 300);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x + 40, 252 + ((x * 7) % 34));
  ctx.lineTo(1280, 335); ctx.lineTo(0, 335); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#081f30';
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 50, h = 34 + (i * 29) % 38;
    ctx.beginPath(); ctx.moveTo(x, 306 - h); ctx.lineTo(x - 13, 306); ctx.lineTo(x + 13, 306); ctx.closePath(); ctx.fill();
  }
  if (w.weather.id === 'snow' || w.weather.id === 'wind') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 110; i++) {
      const drift = w.weather.id === 'wind' ? 130 : 24;
      const x = ((i * 137 + w.time * drift) % 1320) - 20;
      const y = (i * 83 + w.time * (46 + (i % 5) * 9)) % 720;
      ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, 7); ctx.fill();
    }
  }
}

function drawIceAndWater(ctx, w) {
  const water = ctx.createLinearGradient(0, 335, 0, 720);
  water.addColorStop(0, '#14506e'); water.addColorStop(0.55, '#0b3552'); water.addColorStop(1, '#051e33');
  ctx.fillStyle = water; ctx.fillRect(0, 335, 1280, 385);
  // light shafts under holes
  for (const s of SPOTS) {
    const lg = ctx.createLinearGradient(0, 335, 0, 700);
    lg.addColorStop(0, 'rgba(255,214,140,0.20)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = lg; ctx.beginPath();
    ctx.moveTo(s.x - 42, 338); ctx.lineTo(s.x + 42, 338); ctx.lineTo(s.x + 120, 700); ctx.lineTo(s.x - 120, 700);
    ctx.closePath(); ctx.fill();
  }
  // weeds and rocks on the lake bed
  ctx.strokeStyle = 'rgba(70,160,130,0.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 30 + i * 58, sway = Math.sin(w.time * 1.2 + i) * 7;
    ctx.beginPath(); ctx.moveTo(x, 716); ctx.quadraticCurveTo(x + sway, 668, x + sway * 1.6, 632 - (i % 4) * 16); ctx.stroke();
  }
  ctx.fillStyle = '#22455c';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(60 + i * 108, 706, 42, 15, 0, 0, 7); ctx.fill(); }
  // ice slab
  const ice = ctx.createLinearGradient(0, 288, 0, 352);
  ice.addColorStop(0, '#eaf7ff'); ice.addColorStop(0.55, '#b9dcf2'); ice.addColorStop(1, '#7fb6d9');
  ctx.fillStyle = ice; ctx.fillRect(0, 292, 1280, 52);
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(0, 292, 1280, 6);
  ctx.strokeStyle = 'rgba(90,150,190,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 92;
    ctx.beginPath(); ctx.moveTo(x, 322); ctx.lineTo(x + 34, 310 + (i % 3) * 7); ctx.lineTo(x + 62, 326); ctx.stroke();
  }
  // holes
  SPOTS.forEach((s, i) => {
    ctx.fillStyle = '#0a2c44'; ctx.beginPath(); ctx.ellipse(s.x, 316, 46, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = i === w.spot ? '#ffd27f' : 'rgba(255,255,255,0.65)'; ctx.lineWidth = i === w.spot ? 4 : 2;
    ctx.beginPath(); ctx.ellipse(s.x, 316, 46, 13, 0, 0, 7); ctx.stroke();
    text(ctx, s.name, s.x, 356, 15, i === w.spot ? '#ffd27f' : '#bfe2f5', 'center', '800');
    // lantern post
    ctx.strokeStyle = '#3a2c20'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(s.x + 62, 300); ctx.lineTo(s.x + 62, 238); ctx.lineTo(s.x + 40, 238); ctx.stroke();
    const glow = ctx.createRadialGradient(s.x + 36, 252, 2, s.x + 36, 252, 52);
    glow.addColorStop(0, 'rgba(255,205,110,0.95)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(s.x + 36, 252, 52, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffca6a'; ctx.beginPath(); ctx.roundRect(s.x + 27, 242, 18, 22, 4); ctx.fill();
  });
}

function drawHutAndFisher(ctx, w) {
  // warming hut
  ctx.fillStyle = '#5a3d28'; ctx.fillRect(36, 216, 118, 80);
  ctx.fillStyle = '#3d2a1c'; ctx.beginPath(); ctx.moveTo(24, 218); ctx.lineTo(95, 176); ctx.lineTo(166, 218); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(58, 238, 30, 30); ctx.fillRect(104, 238, 30, 30);
  ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = 3; ctx.strokeRect(58, 238, 30, 30); ctx.strokeRect(104, 238, 30, 30);
  text(ctx, 'WARMING HUT', 95, 284, 12, '#ffe2ae', 'center', '800');
  // sled + bucket
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(176, 288, 74, 9);
  ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.moveTo(258, 296); ctx.lineTo(266, 262); ctx.lineTo(292, 262); ctx.lineTo(300, 296); ctx.closePath(); ctx.fill();
  text(ctx, String(w.catches.length), 279, 280, 17, '#fff', 'center', '900');
  // fisher at the chosen hole
  const x = w.spotDef.x - 98, y = 296, bob = Math.sin(w.time * 2.2) * 1.6;
  const lean = w.phase === 'fight' ? (w.lean || 0) * 8 : 0;
  ctx.save(); ctx.translate(x + lean, y + bob);
  ctx.fillStyle = '#22303e'; ctx.fillRect(-13, -34, 11, 34); ctx.fillRect(4, -34, 11, 34); // legs
  ctx.fillStyle = '#d95f43'; ctx.beginPath(); ctx.roundRect(-19, -78, 38, 48, 13); ctx.fill(); // parka
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(2, -90, 14, 0, 7); ctx.fill(); // face
  ctx.fillStyle = '#2e6f8e'; ctx.beginPath(); ctx.arc(2, -96, 15, Math.PI, 0); ctx.fill(); // hat
  ctx.fillRect(-13, -98, 30, 7);
  ctx.strokeStyle = '#d95f43'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -66); ctx.lineTo(42, -52); ctx.stroke(); // arm
  ctx.restore();
  // rod, bent by tension
  const bend = w.phase === 'fight' ? Math.min(46, w.tension * 0.45) : w.phase === 'charging' ? w.power * 0.3 : 6;
  const handX = x + 44 + lean, handY = y - 52 + bob;
  const tipX = w.spotDef.x + 6, tipY = 196 + bend;
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(handX - 26, handY + 16);
  ctx.quadraticCurveTo(handX + 60, handY - 58, tipX, tipY); ctx.stroke();
  return { tipX, tipY };
}

function lurePos(w) {
  const x = w.spotDef.x + Math.sin(w.time * 1.7) * 7 + (w.phase === 'fight' ? Math.sin(w.time * 9) * 16 : 0);
  const y = 372 + w.lureDepth * 268 - w.jigPulse * 16;
  return { x, y };
}

function drawLineAndFish(ctx, w, tip) {
  for (const f of w.swimmers) {
    const s = speciesById(f.id);
    const y = f.y + Math.sin(w.time * 1.4 + f.phase) * 9;
    drawFish(ctx, s, f.x, y, 74 + s.fight * 46, f.dir, w.time + f.phase, 0.88);
  }
  if (['waiting', 'bite', 'fight'].includes(w.phase)) {
    const p = lurePos(w);
    ctx.strokeStyle = w.phase === 'fight' && w.tension > 70 ? '#ff7a6b' : 'rgba(240,250,255,0.92)';
    ctx.lineWidth = w.phase === 'fight' ? 2.6 : 1.8;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo(w.spotDef.x + 4, 316, p.x, p.y); ctx.stroke();
    // lure
    ctx.fillStyle = w.baitDef.color; ctx.beginPath(); ctx.ellipse(p.x, p.y, 9, 6, 0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#dfeef7'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x + 7, p.y + 8, 6, 0.4, 4.4); ctx.stroke();
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 34);
    glow.addColorStop(0, 'rgba(190,255,150,0.55)'); glow.addColorStop(1, 'rgba(190,255,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, 7); ctx.fill();
    if (w.phase === 'bite') {
      ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(p.x, p.y - 56, 25, 0, 7); ctx.fill();
      text(ctx, '!', p.x, p.y - 55, 34, '#5a3a00', 'center', '900');
      text(ctx, 'BITE! SPACE!', p.x, p.y - 96, 21, '#ffd23e', 'center', '900');
    }
    if (w.phase === 'fight' && w.fish) {
      const fx = p.x + 58 + Math.sin(w.time * 8) * 22, fy = p.y + 18 + Math.cos(w.time * 6.4) * 15;
      drawFish(ctx, w.fish, fx, fy, 98 + w.fish.fight * 72, -1, w.time * 2.2, 1);
      text(ctx, w.fish.name + '  ' + w.fish.kg + ' kg', fx, fy - 58, 19, '#fff', 'center', '900');
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = 'rgba(220,245,255,0.8)';
        ctx.beginPath(); ctx.arc(fx - 40 + (i * 37 + w.time * 90) % 110, fy - 22 - ((i * 23 + w.time * 55) % 44), 2.6, 0, 7); ctx.fill();
      }
    }
  }
  if (w.splash > 0) {
    ctx.strokeStyle = 'rgba(220,245,255,' + Math.min(0.9, w.splash) + ')'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(w.spotDef.x, 316, 26 + i * 22 + (1.4 - w.splash) * 26, 7 + i * 5, 0, 0, 7); ctx.stroke(); }
  }
}

function drawHud(ctx, w) {
  panel(ctx, 16, 14, 352, 86);
  text(ctx, 'LANTERN ICE', 32, 40, 30, '#ffd27f', 'left', '900');
  text(ctx, 'night ice fishing under the aurora', 32, 70, 15, '#bfe2f5');
  panel(ctx, 382, 14, 496, 86);
  text(ctx, formatClock(w.hour) + '  ·  ' + w.weather.name, 630, 38, 23, '#fff', 'center', '900');
  text(ctx, 'GOAL: ' + NIGHT.goalCoins + ' coins + 1 Aurora Char before 03:00', 630, 66, 16, '#ffd27f', 'center', '800');
  bar(ctx, 452, 82, 356, 12, Math.min(1, w.coins / NIGHT.goalCoins), '#ffc94d', w.coins + ' / ' + NIGHT.goalCoins + ' coins');
  // logbook + shop, top right
  panel(ctx, 936, 14, 328, 252);
  text(ctx, 'NIGHT LOGBOOK', 952, 36, 19, '#ffd27f', 'left', '900');
  text(ctx, 'caught ' + w.catches.length + '  escaped ' + w.escaped + '  coins ' + w.coins, 952, 60, 15, '#eaf6ff', 'left', '700');
  const rows = w.catches.slice(-5).reverse();
  if (!rows.length) text(ctx, 'no fish yet, the ice is listening...', 952, 86, 14, '#9fc6dd');
  rows.forEach((c, i) => {
    const s = speciesById(c.id);
    drawFish(ctx, s, 976, 86 + i * 27, 44, 1, i, 1);
    text(ctx, c.name + '  ' + c.kg + ' kg', 1006, 86 + i * 27, 14.5, '#eaf6ff', 'left', '700');
    text(ctx, '+' + c.coins + 'c', 1246, 86 + i * 27, 14.5, '#ffc94d', 'right', '800');
  });
  text(ctx, 'SHOP  (click or Z / X / C)', 952, 228, 14, '#ffd27f', 'left', '900');
  SHOP.forEach((item, i) => {
    const x = 952 + i * 104;
    ctx.fillStyle = w.coins >= item.price ? 'rgba(255,201,77,0.22)' : 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.roundRect(x, 240, 96, 20, 6); ctx.fill();
    text(ctx, item.key + ' ' + item.name.split(' ')[1] + ' ' + item.price + 'c Lv' + w.gear[item.id], x + 48, 251, 11, '#fff', 'center', '800');
  });
  // bait bar, bottom left
  panel(ctx, 16, 632, 560, 74);
  text(ctx, 'BAIT  (keys 1-4, click)', 32, 650, 13, '#ffd27f', 'left', '900');
  BAITS.forEach((b, i) => {
    const x = 32 + i * 136;
    ctx.fillStyle = i === w.bait ? 'rgba(255,210,127,0.32)' : 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = i === w.bait ? '#ffd27f' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, 662, 128, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.color; ctx.beginPath(); ctx.ellipse(x + 16, 679, 8, 5, 0.5, 0, 7); ctx.fill();
    text(ctx, b.key + ' ' + b.name, x + 30, 679, 13.5, '#fff', 'left', '800');
  });
  // message + controls
  panel(ctx, 592, 632, 672, 74);
  const urgent = w.phase === 'bite' || (w.phase === 'fight' && w.surge > 0);
  text(ctx, w.message, 928, 656, 16.5, urgent ? '#ffd23e' : '#eaf6ff', 'center', '800');
  text(ctx, 'LEFT/RIGHT hole · hold SPACE cast + reel · UP/DOWN jig · A/D lean · P pause', 928, 686, 13.5, '#9fc6dd', 'center');
  if (w.phase === 'charging') {
    panel(ctx, 440, 520, 400, 58);
    text(ctx, 'CAST POWER = lure depth', 640, 538, 15, '#ffd27f', 'center', '900');
    bar(ctx, 466, 552, 348, 16, w.power / 100, '#7fe0c3', Math.round(w.power) + '%');
  }
  if (w.phase === 'fight' && w.fish) {
    panel(ctx, 360, 112, 560, 96, w.surge > 0 ? 'rgba(90,20,16,0.88)' : 'rgba(8,22,38,0.85)');
    text(ctx, w.surge > 0 ? 'IT SURGES! RELEASE SPACE!' : 'REEL! hold SPACE, ease off on the surge', 640, 134, 20, w.surge > 0 ? '#ffb3a3' : '#fff', 'center', '900');
    const frac = w.tension / w.tensionLimit;
    bar(ctx, 392, 152, 496, 20, frac, frac > 0.78 ? '#ff5a47' : frac > 0.5 ? '#ffb347' : '#7fe0c3',
      'LINE TENSION ' + Math.round(w.tension) + ' / ' + w.tensionLimit);
    bar(ctx, 392, 180, 240, 14, 1 - w.distance / 130, '#8fb7ff', 'fish close');
    bar(ctx, 648, 180, 240, 14, w.stamina / 100, '#c9a7ff', 'fish stamina');
  }
}

function drawCards(ctx, w) {
  if (w.phase === 'caught' && w.lastCatch) {
    const c = w.lastCatch, s = speciesById(c.id);
    panel(ctx, 390, 196, 500, 252, 'rgba(8,26,40,0.94)');
    text(ctx, 'CATCH COUNTED IN THE LOGBOOK', 640, 230, 17, '#ffd27f', 'center', '900');
    drawFish(ctx, s, 640, 306, 250, 1, w.time, 1);
    text(ctx, c.name, 640, 372, 32, '#fff', 'center', '900');
    text(ctx, c.rarity.toUpperCase() + '  ·  ' + c.kg + ' kg  ·  +' + c.coins + ' coins', 640, 404, 18, '#ffc94d', 'center', '800');
    text(ctx, 'SPACE: fish on   ·   total ' + w.coins + ' coins, ' + w.catches.length + ' caught', 640, 430, 15, '#bfe2f5', 'center');
  }
  if (w.phase === 'over') {
    panel(ctx, 330, 150, 620, 330, 'rgba(8,26,40,0.95)');
    text(ctx, w.won ? 'NIGHT MARKET CHAMPION!' : 'DAWN OVER THE ICE', 640, 196, 36, w.won ? '#ffd23e' : '#bfe2f5', 'center', '900');
    text(ctx, w.won ? '300 coins and an Aurora Char, all before 03:00.' : 'The goal was 300 coins and an Aurora Char.', 640, 234, 17, '#eaf6ff', 'center');
    text(ctx, 'LOGBOOK: ' + w.catches.length + ' fish caught · ' + w.coins + ' coins · ' + w.escaped + ' escaped', 640, 272, 18, '#ffc94d', 'center', '800');
    if (w.best) { drawFish(ctx, speciesById(w.best.id), 640, 336, 220, 1, w.time, 1);
      text(ctx, 'best: ' + w.best.name + ' ' + w.best.kg + ' kg', 640, 392, 17, '#fff', 'center', '800'); }
    text(ctx, 'press R or click to fish another night', 640, 440, 16, '#bfe2f5', 'center');
  }
}

export function render(ctx, w) {
  ctx.save();
  if (w.shake > 0) ctx.translate(Math.sin(w.time * 60) * 3 * w.shake, Math.cos(w.time * 52) * 2 * w.shake);
  drawSky(ctx, w);
  drawIceAndWater(ctx, w);
  const tip = drawHutAndFisher(ctx, w);
  drawLineAndFish(ctx, w, tip);
  ctx.restore();
  drawHud(ctx, w);
  drawCards(ctx, w);
}
export const CLICK_ZONES = [
  ...SPOTS.map((s, i) => ({ kind: 'spot', index: i, x: s.x - 60, y: 238, w: 150, h: 110 })),
  ...BAITS.map((b, i) => ({ kind: 'bait', index: i, x: 32 + i * 136, y: 662, w: 128, h: 34 })),
  ...SHOP.map((s, i) => ({ kind: 'shop', id: s.id, x: 952 + i * 104, y: 240, w: 96, h: 20 })),
];
