// Keyboard and mouse: holes, baits, cast/reel on SPACE, jigging, leaning, shop keys.
import { CLICK_ZONES } from './render.js';
import { sfx, unlockAudio } from './audio.js';

export function attachInput(canvas, world, view) {
  const input = { reel: false, lean: 0, paused: false };
  const held = new Set();
  function syncLean() { input.lean = (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0); }
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.repeat) return;
    held.add(e.code); syncLean();
    if (e.code === 'Space') {
      e.preventDefault(); input.reel = true;
      if (world.phase === 'caught') world.continueAfterCatch();
      else { const was = world.phase; world.pressCast(); if (was === 'bite') sfx.hook(); }
    }
    if (e.code === 'ArrowLeft') world.chooseSpot(world.spot - 1);
    if (e.code === 'ArrowRight') world.chooseSpot(world.spot + 1);
    if (e.code === 'ArrowUp') { e.preventDefault(); world.jig(-1); }
    if (e.code === 'ArrowDown') { e.preventDefault(); world.jig(1); }
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) world.chooseBait(Number(e.code.slice(-1)) - 1);
    if (e.code === 'KeyZ') { world.buy('line'); sfx.coin(); }
    if (e.code === 'KeyX') { world.buy('gloves'); sfx.coin(); }
    if (e.code === 'KeyC') { world.buy('lantern'); sfx.coin(); }
    if (e.code === 'KeyP') input.paused = !input.paused;
    if (e.code === 'KeyR' && world.phase === 'over') world.reset();
  });
  window.addEventListener('keyup', (e) => {
    held.delete(e.code); syncLean();
    if (e.code === 'Space') { input.reel = false; if (world.phase === 'charging') { world.releaseCast(); sfx.cast(); } }
  });
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * view.width, y: (e.clientY - r.top) / r.height * view.height };
  }
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const p = toGame(e);
    const zone = CLICK_ZONES.find((z) => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h);
    if (zone) {
      if (zone.kind === 'spot') world.chooseSpot(zone.index);
      if (zone.kind === 'bait') world.chooseBait(zone.index);
      if (zone.kind === 'shop') { world.buy(zone.id); sfx.coin(); }
      return;
    }
    if (world.phase === 'over') { world.reset(); return; }
    if (world.phase === 'caught') { world.continueAfterCatch(); return; }
    input.reel = true;
    const was = world.phase; world.pressCast(); if (was === 'bite') sfx.hook();
  });
  window.addEventListener('pointerup', () => {
    input.reel = false;
    if (world.phase === 'charging') { world.releaseCast(); sfx.cast(); }
  });
  return input;
}
