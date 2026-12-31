// The surfaces of each ward: which roof, wall, wood, grass and paving pictures it uses (Tiny Texture Pack by Screaming Brain Studios, CC0).
// roof, wood: one is picked per house or prop. wall: castle walls and brick houses. stone: rubble walls. red: chimneys and trims.
import * as THREE from 'three';

export const SKIN = [
  { roof: [18, 25], wall: 20, stone: 19, red: 21, wood: [17, 10], grass: [25, 6], road: 17, plaza: 19 }, // cable
  { roof: [8, 20], wall: 24, stone: 17, red: 23, wood: [16, 18], grass: [8, 14], road: 9, plaza: 20 }, // ice
  { roof: [14, 1], wall: 18, stone: 4, red: 25, wood: [8, 15], grass: [12, 3], road: 2, plaza: 14 }, // lamps
  { roof: [5, 11], wall: 13, stone: 5, red: 15, wood: [12, 13], grass: [13, 11], road: 1, plaza: 8 }, // reef
  { roof: [15, 6], wall: 12, stone: 6, red: 4, wood: [3, 9], grass: [18, 14], road: 15, plaza: 16 }, // silk
  { roof: [20, 19], wall: 1, stone: 16, red: 17, wood: [22, 10], grass: [19, 4], road: 7, plaza: 25 }, // tower
  { roof: [9, 2], wall: 7, stone: 10, red: 11, wood: [24, 5], grass: [2, 22], road: 10, plaza: 5 }, // shop
  { roof: [13, 17], wall: 21, stone: 20, red: 19, wood: [7, 1], grass: [1, 15], road: 18, plaza: 24 }, // garden
  { roof: [10, 4], wall: 14, stone: 9, red: 15, wood: [14, 23], grass: [11, 2], road: 23, plaza: 6 }, // dunes
  { roof: [12, 8], wall: 23, stone: 8, red: 2, wood: [11, 19], grass: [21, 5], road: 12, plaza: 21 }, // machine
  { roof: [1, 12], wall: 24, stone: 17, red: 25, wood: [2, 4], grass: [20, 24], road: 11, plaza: 13 }, // chess
  { roof: [19, 25], wall: 17, stone: 1, red: 23, wood: [18, 20], grass: [9, 10], road: 2, plaza: 21 }, // storm
  { roof: [16, 3], wall: 25, stone: 18, red: 3, wood: [6, 21], grass: [7, 3], road: 22, plaza: 14 }, // soot
  { roof: [17, 18], wall: 19, stone: 21, red: 20, wood: [16, 25], grass: [6, 25], road: 7, plaza: 3 }, // wreck
  { roof: [22, 21, 23, 24, 7], wall: 22, stone: 11, red: 6, wood: [25, 15], grass: [16, 17, 23], road: 4, plaza: 12 }, // belfry
  { roof: [19, 1], wall: 16, stone: 1, red: 17, wood: [22, 10], grass: [25, 4], road: 25, plaza: 24 }, // abyss
];
const names = i => { const s = SKIN[i]; return s ? [...s.roof.map(n => 'Roofs_' + n), ...['wall', 'stone', 'red'].map(k => 'Bricks_' + s[k]), ...s.wood.map(n => 'Wood_' + n), ...s.grass.map(n => 'Grass_' + n), 'Tile_' + s.road, 'Tile_' + s.plaza] : []; };
const have = {}; let aniso = 4, waiting = 0; export const setSharpness = n => { aniso = n; };
// a plain colour stands in while a picture is on its way
const PLAIN = { Roofs: '#8a5a44', Bricks: '#8b857c', Wood: '#7a5638', Grass: '#4f6b35', Tile: '#9a958a' }, dots = {};
const blank = k => { if (!dots[k]) { const c = dots[k] = document.createElement('canvas'), g = (c.width = c.height = 4, c.getContext('2d')); g.fillStyle = PLAIN[k]; g.fillRect(0, 0, 4, 4); } return dots[k]; };
export function surface(name) { // starts loading at once and fills in when it arrives
  if (have[name]) return have[name]; const [k, n] = name.split('_'), t = have[name] = new THREE.TextureLoader().load(`tex/${k}_${String(n).padStart(2, '0')}.jpg`, () => { waiting--; t.dispose(); }, undefined, () => waiting--); waiting++;
  t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.image = blank(k); t.needsUpdate = true; return t;
}
// fetches the pictures of a ward ahead of time, and lets go of those no longer near
export function prepare(...wards) { const want = new Set(wards.flatMap(names)); want.forEach(surface); for (const k in have) if (!want.has(k)) { have[k].dispose(); delete have[k]; } return want.size; }
export async function settled(ms = 8000) { const t = performance.now(); while (waiting > 0 && performance.now() - t < ms) await new Promise(r => setTimeout(r, 40)); }
