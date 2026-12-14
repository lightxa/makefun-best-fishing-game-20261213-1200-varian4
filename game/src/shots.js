// Deterministic screenshot scenes (?shot=cover|cast|catch|log): real world state, staged
// through the same rules a player uses, so each frame shows the actual game.
import { speciesById } from './config.js';

function seedLogbook(w) {
  const rows = [['perch', 0.84, 18], ['trout', 1.72, 44], ['smelt', 0.31, 9], ['pike', 2.86, 71]];
  for (const [id, kg, coins] of rows) {
    const s = speciesById(id);
    w.catches.push({ id, name: s.name, kg, coins, rarity: s.rarity, at: 22 });
    w.coins += coins;
  }
  w.best = w.catches[3];
}
function fightScene(w, speciesId, kg, tension, surge) {
  seedLogbook(w);
  w.spot = 2; w.bait = 3; w.hour = 23.65; w.weatherIdx = 0;
  w.lureDepth = 0.68; w.pendingSpecies = speciesById(speciesId);
  w.phase = 'bite'; w.hookFish();
  w.fish.kg = kg; w.tension = tension; w.distance = 34; w.stamina = 58;
  w.surge = surge; w.surgeWarn = 2.4; w.lean = 1; w.shake = 0.4;
  w.message = surge > 0 ? 'IT SURGES! RELEASE SPACE!' : 'HOOKED: Aurora Char! Hold SPACE to reel.';
}
export function stageShot(name, w) {
  w.reset();
  if (name === 'cast') {
    seedLogbook(w);
    w.spot = 0; w.bait = 1; w.hour = 22.2; w.weatherIdx = 1;
    w.phase = 'waiting'; w.lureDepth = 0.46; w.jigPulse = 0.8; w.splash = 0.7;
    w.message = 'Lure down the Reed Shelf hole. Jig with UP / DOWN, watch for !';
  } else if (name === 'catch') {
    seedLogbook(w);
    w.spot = 1; w.bait = 2; w.hour = 0.8; w.weatherIdx = 3; w.lureDepth = 0.9;
    const s = speciesById('burbot');
    w.lastCatch = { id: 'burbot', name: s.name, kg: 5.42, coins: 196, rarity: s.rarity, at: 0.8 };
    w.catches.push(w.lastCatch); w.coins += 196; w.best = w.lastCatch; w.phase = 'caught'; w.splash = 1.1;
    w.message = 'LANDED Old King Burbot 5.42 kg, +196 coins. SPACE to fish on.';
  } else if (name === 'log') {
    seedLogbook(w);
    const s = speciesById('char');
    const c = { id: 'char', name: s.name, kg: 2.31, coins: 168, rarity: s.rarity, at: 1.4 };
    w.catches.push(c); w.coins += 168; w.best = c; w.hour = 2.55; w.weatherIdx = 0;
    w.gear = { line: 1, gloves: 1, lantern: 1 };
    w.finish(true);
  } else {
    fightScene(w, 'char', 2.31, 62, 0.8); // cover: rare fish on the line, tension high
  }
  for (let i = 0; i < 90; i++) { // settle swimmers and aurora, keep staged phase intact
    const keep = { phase: w.phase, tension: w.tension, surge: w.surge, message: w.message, hour: w.hour };
    w.step(1 / 60, { reel: false, lean: 1 });
    Object.assign(w, keep);
  }
  return w;
}
