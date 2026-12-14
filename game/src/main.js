// Lantern Ice entry: fixed-step loop, responsive canvas, screenshot scenes via ?shot=.
import { VIEW } from './config.js';
import { IceWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const world = new IceWorld(seed);
const shot = params.get('shot');
if (shot) stageShot(shot, world);
const input = attachInput(canvas, world, VIEW);

function resize() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.width = VIEW.width; canvas.height = VIEW.height;
  canvas.style.width = Math.floor(VIEW.width * scale) + 'px';
  canvas.style.height = Math.floor(VIEW.height * scale) + 'px';
}
addEventListener('resize', resize); resize();

let last = performance.now(), acc = 0, lastPhase = world.phase, reelTick = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (shot) { render(ctx, world); return; } // frozen staged frame for screenshots
  if (!input.paused) {
    acc += dt;
    while (acc >= 1 / 60) { world.step(1 / 60, input); acc -= 1 / 60; }
    if (world.phase !== lastPhase) {
      if (world.phase === 'bite') sfx.bite();
      if (world.phase === 'caught') sfx.land();
      if (lastPhase === 'fight' && world.phase === 'ready') sfx.snap();
      lastPhase = world.phase;
      status.textContent = world.message;
    }
    if (world.phase === 'fight' && input.reel && (reelTick += dt) > 0.09) { reelTick = 0; sfx.reel(); }
  }
  render(ctx, world);
  if (input.paused) {
    ctx.fillStyle = 'rgba(4,14,24,0.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff'; ctx.font = '900 44px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('PAUSED - P to resume', 640, 360);
  }
}
requestAnimationFrame(frame);
