// Night-ice fishing rules: cast, jig, bite, hook, tension duel, logbook, shop, dawn verdict.
import { BAITS, NIGHT, SHOP, SPECIES, SPOTS, WEATHERS, speciesById } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export class IceWorld {
  constructor(seed = 7) { this.seed = seed; this.reset(); }
  reset() {
    this.rng = makeRng(this.seed);
    this.time = 0; this.hour = NIGHT.startHour; this.weatherIdx = 0; this.weatherTimer = 0;
    this.spot = 1; this.bait = 0; this.phase = 'ready'; // ready|charging|waiting|bite|fight|caught|over
    this.power = 0; this.lureDepth = 0.5; this.waitTimer = 0; this.biteWindow = 0; this.jigPulse = 0;
    this.fish = null; this.tension = 0; this.distance = 0; this.stamina = 0; this.surge = 0; this.surgeWarn = 0;
    this.lean = 0; this.message = 'Pick a hole and bait, then hold SPACE to cast.';
    this.coins = 0; this.catches = []; this.escaped = 0; this.best = null; this.gear = { line: 0, gloves: 0, lantern: 0 };
    this.lastCatch = null; this.won = false; this.shake = 0; this.splash = 0;
    this.swimmers = SPECIES.map((s, i) => ({ id: s.id, x: 120 + i * 185, y: 430 + s.depth * 190, dir: i % 2 ? -1 : 1, speed: 14 + i * 4, phase: i * 1.7 }));
  }
  get weather() { return WEATHERS[this.weatherIdx]; }
  get spotDef() { return SPOTS[this.spot]; }
  get baitDef() { return BAITS[this.bait]; }
  get tensionLimit() { return 100 + this.gear.line * 35; }
  get charCaught() { return this.catches.some((c) => c.id === 'char'); }
  chooseSpot(i) { if (this.phase === 'ready') { this.spot = Math.max(0, Math.min(2, i)); this.message = this.spotDef.name + ': ' + this.spotDef.note + '.'; } }
  chooseBait(i) { if (this.phase === 'ready' || this.phase === 'waiting') { this.bait = Math.max(0, Math.min(3, i)); this.message = 'Bait tied on: ' + this.baitDef.name + ' (' + this.baitDef.note + ').'; } }
  buy(id) {
    const item = SHOP.find((s) => s.id === id);
    if (!item || this.phase === 'fight' || this.phase === 'over') return;
    if (this.gear[id] >= 2) { this.message = item.name + ' is already top quality.'; return; }
    if (this.coins < item.price) { this.message = 'Not enough coins for ' + item.name + ' (' + item.price + 'c).'; return; }
    this.coins -= item.price; this.gear[id] += 1;
    this.message = 'Bought ' + item.name + ' Lv' + this.gear[id] + ': ' + item.note + '.';
  }
  pressCast() {
    if (this.phase === 'ready') { this.phase = 'charging'; this.power = 0; }
    else if (this.phase === 'bite') this.hookFish();
  }
  releaseCast() {
    if (this.phase !== 'charging') return;
    this.phase = 'waiting';
    this.lureDepth = 0.25 + (this.power / 100) * 0.7;
    this.waitTimer = 1.6 + this.rng() * 3.2 / this.weather.bite;
    this.splash = 1;
    this.message = 'Lure down the ' + this.spotDef.name + ' hole. Jig with UP / DOWN, watch for !';
  }
  jig(dir) {
    if (this.phase !== 'waiting') return;
    this.lureDepth = Math.max(0.12, Math.min(1, this.lureDepth + dir * 0.09));
    this.jigPulse = 1; this.waitTimer = Math.max(0.4, this.waitTimer - 0.25);
  }
  pickSpecies() {
    const bait = this.baitDef, spot = this.spotDef;
    const pool = SPECIES.map((s) => {
      let w = s.rarity === 'common' ? 30 : s.rarity === 'fine' ? 16 : s.rarity === 'rare' ? 6 : 2.5;
      if (bait.attracts.includes(s.id)) w *= 2.6; else w *= 0.35;
      w *= Math.max(0.25, 1.4 - Math.abs(s.depth - this.lureDepth) * 1.6);
      w *= Math.max(0.3, 1.35 - Math.abs(s.depth - spot.depth) * 1.2);
      if (s.id === 'char' && this.spot === 2) w *= 2.2;
      if (s.id === 'burbot' && this.spot === 1) w *= 2.0;
      if ((s.rarity === 'rare' || s.rarity === 'legendary')) w *= 1 + this.gear.lantern * 0.7 + (this.weather.id === 'aurora' ? 0.8 : 0);
      return { s, w };
    });
    let total = pool.reduce((a, p) => a + p.w, 0), roll = this.rng() * total;
    for (const p of pool) { roll -= p.w; if (roll <= 0) return p.s; }
    return pool[0].s;
  }
  hookFish() {
    const s = this.pendingSpecies || this.pickSpecies();
    const kg = +(s.minKg + this.rng() * (s.maxKg - s.minKg)).toFixed(2);
    this.fish = { ...s, kg, coins: Math.round(s.coins * (0.7 + kg / s.maxKg * 0.7)) };
    this.phase = 'fight'; this.distance = 55 + s.fight * 45; this.stamina = 100; this.tension = 35;
    this.surge = 0; this.surgeWarn = 1.4 + this.rng() * 1.6; this.shake = 1;
    this.message = 'HOOKED: ' + s.name + '! Hold SPACE to reel, release when it SURGES.';
  }
  landFish() {
    const c = { id: this.fish.id, name: this.fish.name, kg: this.fish.kg, coins: this.fish.coins, rarity: this.fish.rarity, at: this.hour };
    this.catches.push(c); this.coins += c.coins; this.lastCatch = c;
    if (!this.best || c.kg > this.best.kg) this.best = c;
    this.phase = 'caught'; this.splash = 1.4;
    this.message = 'LANDED ' + c.name + ' ' + c.kg + ' kg, +' + c.coins + ' coins. SPACE to fish on.';
    this.fish = null;
    if (this.coins >= NIGHT.goalCoins && this.charCaught) this.finish(true);
  }
  loseFish(why) {
    this.escaped += 1; this.phase = 'ready'; this.fish = null; this.tension = 0;
    this.message = why + ' The hole goes quiet. Cast again.';
  }
  finish(won) {
    this.won = won; this.phase = 'over';
    this.message = won ? 'WIN: 300 coins and an Aurora Char before dawn. Night Market Champion!'
      : 'Dawn breaks over the ice. The night logbook is closed.';
  }
  step(dt, input) {
    this.time += dt;
    for (const f of this.swimmers) {
      f.x += f.dir * f.speed * dt;
      if (f.x > 1240) f.dir = -1; if (f.x < 40) f.dir = 1;
    }
    if (this.phase === 'over') return;
    this.hour += dt * (6 / 300); // a full night in about five minutes
    this.weatherTimer += dt;
    if (this.weatherTimer > 45) { this.weatherTimer = 0; this.weatherIdx = (this.weatherIdx + 1) % WEATHERS.length; this.message = 'Weather turns: ' + this.weather.name + ' (' + this.weather.note + ').'; }
    if (this.hour >= NIGHT.endHour) { this.finish(this.coins >= NIGHT.goalCoins && this.charCaught); return; }
    this.jigPulse = Math.max(0, this.jigPulse - dt * 3);
    this.splash = Math.max(0, this.splash - dt * 1.6);
    this.shake = Math.max(0, this.shake - dt * 2);
    if (this.phase === 'charging') this.power = Math.min(100, this.power + dt * 85);
    else if (this.phase === 'waiting') {
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        this.pendingSpecies = this.pickSpecies();
        this.phase = 'bite'; this.biteWindow = 1.15;
        this.message = 'BITE! Press SPACE to set the hook!';
      }
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) { this.phase = 'ready'; this.message = 'Too slow, it spat the ' + this.baitDef.name + '. Cast again.'; }
    } else if (this.phase === 'fight' && this.fish) {
      const f = this.fish;
      this.lean = input.lean || 0;
      if (this.surge > 0) this.surge -= dt;
      else {
        this.surgeWarn -= dt;
        if (this.surgeWarn <= 0) { this.surge = 0.9 + this.rng() * 0.7; this.surgeWarn = 1.5 + this.rng() * 1.8; this.shake = 1; }
      }
      const reeling = !!input.reel;
      const counter = Math.abs(this.lean) > 0 ? 0.75 : 1; // leaning into the run eases strain
      if (reeling) {
        const gain = (this.surge > 0 ? 78 : 15) * f.fight * this.weather.tension * counter;
        this.tension += gain * dt;
        this.distance -= (this.surge > 0 ? 0.5 : 11 + this.gear.gloves * 3.5) * dt;
        this.stamina -= (this.surge > 0 ? 2 : 7) * dt;
      } else {
        this.tension -= 26 * dt;
        this.distance += (this.surge > 0 ? 7 * f.fight : 1.2) * dt;
        this.stamina -= 1.5 * dt;
      }
      this.tension = Math.max(0, this.tension);
      if (this.tension >= this.tensionLimit) this.loseFish('SNAP! The line broke under tension.');
      else if (this.distance <= 0 || this.stamina <= 0) this.landFish();
      else if (this.distance > 130) this.loseFish('It ran under the ice shelf and threw the hook.');
    }
  }
  continueAfterCatch() { if (this.phase === 'caught') { this.phase = 'ready'; this.message = 'Pick a hole and bait, then hold SPACE to cast.'; } }
  summary() {
    return { coins: this.coins, caught: this.catches.length, escaped: this.escaped, char: this.charCaught, won: this.won };
  }
}
export { speciesById };
