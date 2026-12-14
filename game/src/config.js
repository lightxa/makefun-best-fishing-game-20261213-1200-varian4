// Lantern Ice data: species, baits, ice holes, night weather and shop gear.
export const VIEW = { width: 1280, height: 720 };
export const NIGHT = { startHour: 21, endHour: 27, goalCoins: 300 };
export const SPOTS = [
  { id: 'shelf', name: 'Reed Shelf', x: 330, depth: 0.45, note: 'shallow, perch and smelt', tint: '#7fd4c1' },
  { id: 'crack', name: 'Deep Crack', x: 640, depth: 0.92, note: 'deep, pike and burbot', tint: '#8fb7ff' },
  { id: 'glow', name: 'Lantern Glow', x: 950, depth: 0.68, note: 'lit water, rare char', tint: '#ffd27f' },
];
export const BAITS = [
  { id: 'grub', name: 'Glow Grub', key: '1', color: '#b6ff7a', attracts: ['perch', 'smelt', 'char'], note: 'steady glow' },
  { id: 'jig', name: 'Silver Jig', key: '2', color: '#e8f4ff', attracts: ['perch', 'trout', 'pike'], note: 'flash on the jig' },
  { id: 'worm', name: 'Bloodworm', key: '3', color: '#ff6b6b', attracts: ['smelt', 'trout', 'burbot'], note: 'deep scent' },
  { id: 'spoon', name: 'Moon Spoon', key: '4', color: '#ffe9a8', attracts: ['pike', 'char', 'burbot'], note: 'big fish only' },
];
export const SPECIES = [
  { id: 'smelt', name: 'Glass Smelt', rarity: 'common', minKg: 0.1, maxKg: 0.4, coins: 8, fight: 0.25, depth: 0.3, body: '#cfe8ef', fin: '#8fc3cf', pattern: 'glass' },
  { id: 'perch', name: 'Frost Perch', rarity: 'common', minKg: 0.3, maxKg: 1.1, coins: 16, fight: 0.4, depth: 0.45, body: '#e8b64c', fin: '#c96f2e', pattern: 'stripes' },
  { id: 'trout', name: 'Ember Trout', rarity: 'fine', minKg: 0.8, maxKg: 2.4, coins: 38, fight: 0.62, depth: 0.6, body: '#d97b4f', fin: '#8f3b2c', pattern: 'spots' },
  { id: 'pike', name: 'Pale Pike', rarity: 'fine', minKg: 1.5, maxKg: 4.2, coins: 65, fight: 0.8, depth: 0.75, body: '#9db98a', fin: '#5d7a4a', pattern: 'long' },
  { id: 'char', name: 'Aurora Char', rarity: 'rare', minKg: 1.2, maxKg: 3.0, coins: 130, fight: 0.9, depth: 0.68, body: '#3f7fbf', fin: '#7fe0c3', pattern: 'aurora' },
  { id: 'burbot', name: 'Old King Burbot', rarity: 'legendary', minKg: 3.5, maxKg: 7.5, coins: 220, fight: 1.15, depth: 0.95, body: '#6b5a8a', fin: '#3d3157', pattern: 'crown' },
];
export const WEATHERS = [
  { id: 'aurora', name: 'Clear Aurora', icon: 'AURORA', bite: 1.25, tension: 1.0, note: 'rare fish stir' },
  { id: 'snow', name: 'Soft Snowfall', icon: 'SNOW', bite: 1.1, tension: 0.9, note: 'calm line' },
  { id: 'wind', name: 'Wind Gusts', icon: 'WIND', bite: 0.8, tension: 1.3, note: 'line strains' },
  { id: 'frost', name: 'Still Frost', icon: 'FROST', bite: 0.95, tension: 0.8, note: 'slow, sure bites' },
];
export const SHOP = [
  { id: 'line', name: 'Braided Line', key: 'Z', price: 60, note: '+ tension limit' },
  { id: 'gloves', name: 'Warm Gloves', key: 'X', price: 50, note: 'faster reel' },
  { id: 'lantern', name: 'Bright Lantern', key: 'C', price: 80, note: 'rare fish +luck' },
];
export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
export function formatClock(hourFloat) {
  const h = Math.floor(hourFloat) % 24;
  const m = Math.floor((hourFloat % 1) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
