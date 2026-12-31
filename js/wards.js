// The sixteen wards. Each one is a stretch of the same road, 104 m long, built from the medieval kit and dressed for its chapter.
// Inside a ward the road starts at z = 0 (the gate you came through) and ends at z = -104 (the gate its bell opens).
import * as THREE from 'three';
import { Frame } from './kit.js';
import { World, corners } from './world.js';
import { rng, clamp } from './util.js';
import * as H from './houses.js';
import { SKIN, surface } from './skins.js';

export const LEN = 104;
const PI = Math.PI, c = h => new THREE.Color(h), V = (x, y, z) => new THREE.Vector3(x, y, z);
export const roadX = z => 5 * Math.sin(z * 2 * PI / LEN);
const PLAZA = [[-18, 8.5], [-46, 11.5], [-65, 7.5], [-84, 14.5]]; // where you talk, fight, choose and meet the guardian
export const half = z => Math.max(4.3, ...PLAZA.map(([p, r]) => Math.abs(z - p) < r ? Math.sqrt(r * r - (z - p) ** 2) : 0));

const grey = [0xffffff, 0xdfe6e4, 0xc9d3d2, 0xb7c4c6];
// tint: colour of each kit material. ground: texture, colour, size. road: texture and colour. sun: colour, strength, direction. hemi: sky, ground, strength. air: fog start and end.
export const THEME = [
  { tint: { Plaster: [.72, .95, .9], RoundTiles: [.55, .85, .82], WoodTrim: [.75, .9, .85], Vine: [.5, 1.1, .8] }, ground: ['Dirt', 0x8fb09a, 3.4], road: ['UnevenBrick', 0x9dbdb0], sun: [0xc8fff0, 2.3, [-.4, .85, .35]], hemi: [0x9fe0d6, 0x3a5a50, 1.1], air: [16, 95], glow: .9, dens: .62, surf: 1, bits: ['bubble', 0xd9fff5], lamp: 0xffcf7a },
  { tint: { Plaster: [1.05, 1.15, 1.25], RoundTiles: [1, 1, 1], WoodTrim: [.8, .85, .95], Vine: [2, 2.4, 2.6], UnevenBrick: [1.1, 1.25, 1.4], Brick: [1.1, 1.25, 1.4], Wood: [1, 1.05, 1.15] }, ground: ['Noise', 0xf0fbff, 9], road: ['UnevenBrick', 0xcfe2ea], sun: [0xfff2dc, 2.7, [-.7, .42, .3]], hemi: [0xdff2ff, 0x9fb4c4, 1.25], air: [22, 120], glow: 1.4, dens: .75, cloud: .6, snow: 1, bits: ['snow', 0xffffff], lamp: 0xffb45c },
  { tint: { Plaster: [.85, .62, .58], RoundTiles: [.7, .5, .5], WoodTrim: [.7, .55, .55], UnevenBrick: [.75, .6, .62], Brick: [.7, .56, .58] }, ground: ['Dirt', 0x9a7274, 3], road: ['UnevenBrick', 0xc4a69c], sun: [0xffb48a, 2.2, [.3, .6, .7]], hemi: [0xd098a8, 0x7a4a3c, 1.5], air: [18, 105], glow: 2.4, dens: 1, stars: .5, bits: ['ember', 0xffb765], lamp: 0xffa24a },
  { tint: { Plaster: [1.15, .86, .72], RoundTiles: [1.2, .75, .7], Vine: [2.4, .6, .6], WoodTrim: [.95, .72, .66], Brick: [1.1, .85, .75], UnevenBrick: [1.15, .85, .75] }, ground: ['Dirt', 0xf0b090, 3], road: ['UnevenBrick', 0xe8b69a], sun: [0xffc892, 2.7, [-.5, .7, .3]], hemi: [0xffb890, 0x8a3a30, 1.05], air: [14, 88], glow: .8, dens: .7, surf: .8, bits: ['bubble', 0xffe2c4], lamp: 0xffd08a },
  { tint: { Plaster: [1.1, .86, 1], RoundTiles: [.85, .52, .75], WoodTrim: [.7, .48, .62], Vine: [1.6, .6, 1.4], Brick: [.95, .8, .92], UnevenBrick: [.95, .78, .9] }, ground: ['Noise', 0xb98aa4, 7], road: ['Brick', 0xe0bccf], sun: [0xffe0ea, 2.2, [-.3, .75, .6]], hemi: [0xf0c4dc, 0x6a3a58, 1.15], air: [18, 100], glow: 1.3, dens: .85, cloud: .4, bits: ['dust', 0xffeef6], lamp: 0xffc1d9 },
  { tint: { Plaster: [.8, .86, 1.05], RoundTiles: [.62, .66, .95], WoodTrim: [.6, .62, .78], Vine: [.35, .6, .5], Brick: [.8, .85, 1], UnevenBrick: [.8, .85, 1] }, ground: ['Grass', 0x7088a0, 3.2], road: ['UnevenBrick', 0xa3aecb], sun: [0xc8d6ff, 2.1, [.5, .7, .35]], hemi: [0x93a6da, 0x3a4260, 1.3], air: [22, 135], glow: 3, dens: .85, stars: 1, bits: ['dust', 0xdfe8ff], lamp: 0xffe1a0 },
  { tint: { Plaster: [1.12, 1, .74], RoundTiles: [1.05, .8, .6] }, ground: ['Dirt', 0xc9ae7c, 3], road: ['Brick', 0xf3dcb0], sun: [0xffdc9a, 2.9, [-.75, .4, .4]], hemi: [0xffe6b8, 0x7a5c30, 1.0], air: [24, 130], glow: 2.6, dens: 1, cloud: .7, bits: ['paper', 0xfff6de], lamp: 0xffd36a },
  { tint: { Plaster: [.7, .95, .92], RoundTiles: [.45, .75, .72], WoodTrim: [.55, .72, .7], Vine: [.5, 1.5, 1.35], Brick: [.7, .92, .9], UnevenBrick: [.7, .92, .9] }, ground: ['Grass', 0x59a08c, 3], road: ['UnevenBrick', 0x86b8ad], sun: [0xb8fff2, 1.9, [-.2, .9, .3]], hemi: [0x93e0d6, 0x2f625e, 1.3], air: [14, 90], glow: 2, dens: .55, aur: 1, stars: .4, bits: ['ember', 0x9dffe0], lamp: 0x8dffe0 },
  { tint: { Plaster: [1.15, 1.02, .8], RoundTiles: [1.1, .78, .55], WoodTrim: [1.05, .85, .65], Vine: [1.6, 1.1, .5], Brick: [1.2, 1.05, .8], UnevenBrick: [1.2, 1.05, .8] }, ground: ['Noise', 0xf2d296, 11], road: ['Dirt', 0xf4d6a0], sun: [0xffe4b0, 3.6, [-.5, .75, -.35]], hemi: [0xffeccb, 0xb08850, 1.15], air: [28, 150], glow: .3, dens: .7, cloud: .25, bits: ['dust', 0xf6dcae], lamp: 0xffd36a },
  { tint: { Plaster: [.88, 1.06, 1], RoundTiles: [.6, .82, .74], WoodTrim: [.85, .85, .6], Brick: [.9, 1.05, .98], UnevenBrick: [.9, 1.05, .98] }, ground: ['Noise', 0x9fc2b6, 7], road: ['Brick', 0xd4efe4], sun: [0xf2fff4, 2.4, [.3, .85, .4]], hemi: [0xcff2e4, 0x4a6a5e, 1.2], air: [22, 115], glow: 1.8, window: 0x9fffe0, dens: .9, cloud: .3, bits: ['dust', 0xe8fff6], lamp: 0xc4ffe8 },
  { tint: { Plaster: [1, .98, 1.12], RoundTiles: [.42, .4, .55], WoodTrim: [.42, .4, .5], Vine: [.4, .5, .5], Brick: [.86, .84, 1], UnevenBrick: [.86, .84, 1] }, ground: ['Noise', 0x7f7c98, 8], road: ['Brick', 0xc8c4d8], sun: [0xf4f0ff, 2.4, [.6, .6, .5]], hemi: [0xd4d0ec, 0x4a4860, 1.1], air: [24, 125], glow: 1.4, dens: .8, cloud: .5, bits: ['dust', 0xffffff], lamp: 0xe6dcff },
  { tint: { Plaster: [.74, .84, .96], RoundTiles: [.5, .6, .75], WoodTrim: [.6, .66, .76], Vine: [.35, .6, .5], Brick: [.72, .8, .92], UnevenBrick: [.72, .8, .92] }, ground: ['Grass', 0x7d929e, 3], road: ['UnevenBrick', 0x93a6b4], sun: [0xcfe2f4, 1.7, [-.2, .8, .5]], hemi: [0xa9c0d4, 0x37444f, 1.1], air: [16, 92], glow: 2.4, dens: .85, cloud: 1.3, storm: 1, bits: ['rain', 0xcfe4f2], lamp: 0xffd48a },
  { tint: { Plaster: [.85, .76, .7], RoundTiles: [.6, .5, .5], WoodTrim: [.5, .42, .4], Vine: [.5, .4, .3], Brick: [.62, .56, .54], UnevenBrick: [.66, .6, .58] }, ground: ['Dirt', 0xb8aaa0, 3], road: ['UnevenBrick', 0x8e8680], sun: [0xffb48a, 2.3, [-.8, .32, .3]], hemi: [0xf0d0bc, 0x5c504a, 1.4], air: [18, 105], glow: 1.8, dens: .8, cloud: 1, bits: ['ash', 0x2c2624], lamp: 0xff9a52 },
  { tint: { Plaster: [.55, .78, .78], RoundTiles: [.38, .62, .62], WoodTrim: [.45, .62, .6], Vine: [.4, .9, .75], Brick: [.55, .76, .76], UnevenBrick: [.55, .76, .76], Wood: [.6, .8, .78] }, ground: ['Dirt', 0x4f7470, 3], road: ['UnevenBrick', 0x6c9490], sun: [0xaef0e8, 1.9, [.2, .9, .3]], hemi: [0x7fcaca, 0x2a5654, 1.5], air: [10, 78], glow: 2.6, window: 0x7dffe0, dens: .7, surf: .35, bits: ['bubble', 0xaef5e8], lamp: 0x8df0dc },
  { tint: { Plaster: [1.02, .84, .92], RoundTiles: [.78, .5, .6], WoodTrim: [.66, .5, .55], Brick: [.92, .78, .86], UnevenBrick: [.92, .78, .86] }, ground: ['Grass', 0x9a8094, 3], road: ['UnevenBrick', 0xc0a3b2], sun: [0xffbfa8, 2.2, [-.75, .38, .45]], hemi: [0xd8a8c4, 0x4a3048, 1.05], air: [22, 125], glow: 2.6, dens: .95, cloud: .8, stars: .3, bits: ['dust', 0xffdce4], lamp: 0xffb87a },
  { tint: { Plaster: [.42, .6, .62], RoundTiles: [.3, .44, .46], WoodTrim: [.35, .46, .48], Brick: [.4, .55, .57], UnevenBrick: [.4, .55, .57], Vine: [.3, .7, .6] }, ground: ['Noise', 0x35565a, 8], road: ['Brick', 0x5d8286], sun: [0x9fe4e8, 1.8, [.15, .95, .25]], hemi: [0x6ab4ba, 0x1c3a3e, 1.6], air: [12, 88], glow: 1.6, window: 0x9ff5e6, dens: 0, surf: .12, bits: ['ember', 0x9fe0d2], lamp: 0xaef5e8 },
];

// Pull the colours back a little so stone still reads as stone and wood as wood
for (const t of THEME) { for (const k in t.tint) t.tint[k] = t.tint[k].map(v => v > 1.3 ? v : v + (1 - v) * .34); const soft = (h, k) => new THREE.Color(h).lerp(new THREE.Color(1, 1, 1), k).getHex(); t.sun[0] = soft(t.sun[0], .22); t.hemi[0] = soft(t.hemi[0], .24); t.hemi[1] = soft(t.hemi[1], .12); t.ground[1] = soft(t.ground[1], .1); t.road[1] = soft(t.road[1], .22); }

THEME.forEach((t, i) => { t.skin = SKIN[i]; });

// ---- what makes each ward itself ----
const DRESS = {
  cable(w) {
    w.claimed(-1, -31, 5.8, 11, 6.2, f => H.tavern(f.sub(0, 0, 0, PI), w.r, w.world) && 0, 1);
    for (let z = -6; z > -100; z -= 2.05) { const z1 = z - 1; if (Math.abs(z + 31) < 0) continue; w.put('Cablebit', roadX(z) + half(z) * .0 - 3.4, 0, z, PI / 2 + Math.atan(w.dR(z1)) * 1, 1); }
    w.scatter(70, 'Kelp', 2, [.8, 1.6]); w.scatter(16, 'Rock', 3, [.5, 1.6], 0x7f9a90);
    w.hang('Boat', 4, 7.5, -26, .5, 1); w.hang('Boat', -9, 13, -58, -.7, 1.2); w.put('Anchor', 8.6, 0, -50, .6, 1.2, 0, .3); w.fish(26, 0xf3c04d, 9);
  },
  ice(w) {
    w.put('Ship', -22, -.6, -48, 1.3, 1, 0, 0, .1); w.put('Ship', 24, -.5, -72, 1.75, 1, 0, 0, -.12); w.world.claim(-20, -48, 12, 20, 0); w.world.claim(22, -72, 10, 20, 0);
    w.scatter(46, 'Ice', 1, [.5, 1.7]); w.scatter(22, 'IceFloe', 0, [.6, 1.6]); w.scatter(10, 'Rock', 3, [.6, 1.6], 0xdfeef4); w.eaves('Ice0', .28);
  },
  lamps(w) {
    w.claimed(1, -30, 5.2, 8, 8, f => H.church(f, w.r, w.world), 1);
    w.cliffs(0x4a3238); const N = 412, a = []; for (let i = 0; i < N; i++) { const z = -4 - w.r() * 96, s = w.r() < .5 ? -1 : 1; a.push([roadX(z) + (w.r() - .5) * 26, (half(z) > 6 ? 7.5 : 4) + w.r() * w.r() * 12, z, w.r() * 6]); } w.swarm(a, 'PaperLamp', 0xffa04a, 1.25);
    w.scatter(22, 'Rock', 3, [.5, 1.6], 0x5a3e44);
  },
  reef(w) { w.scatter(70, 'Coral', 3, [.6, 1.6]); w.scatter(20, 'Rock', 3, [.6, 1.7], 0xd99a80); w.scatter(20, 'Kelp', 2, [.5, 1], 0xff9a80); w.fish(40, 0xffd87a, 7); w.claimed(1, -31, 6, 13, 10, f => { H.hall(f.sub(0, 0, -1.5), w.r, w.world); }, 1); },
  silk(w) {
    const S = [0xf3e0ea, 0xc98aa8, 0xffffff, 0x9a5578, 0xe9c0d0]; for (let z = -5; z > -98; z -= 4.6) { const n = half(z) > 6 ? 3 : 2; for (let k = 0; k < n; k++) for (const s of [-1, 1]) w.sway('Silk' + (w.r() * 3 | 0), roadX(z) + s * (half(z) + .15 - (k > 1 ? 1.8 : 0) - k * .15), 6.2 + k * .4, z + k * 1.7, w.r() * .6 - .3, .95, S[w.r() * 5 | 0]); }
    for (let i = 0; i < 26; i++) { const z = -8 - w.r() * 88, s = w.r() < .5 ? -1 : 1; if (w.nearSpot(z, 3)) continue; const x = roadX(z) + s * (half(z) - .35); w.put('Shelf', x, 0, z, s > 0 ? -PI / 2 : PI / 2); w.world.solid(w.F(x, z), 0, 0, .7, 2, 3); }
  },
  tower(w) {
    w.claimed(1, -33, 6, 6, 6, f => { // the lighthouse, built from the kit's tower pieces
      const t = { Plaster: c(0xffffff), RoundTiles: c(0xffffff) }; H.brickTower(f, 9, t, w.r, w.world); f.block('Brick', 0, 26.6, 0, 5.4, .5, 5.4); for (const a of [-2.4, 2.4]) for (let q = -2; q < 3; q += 2) f.put('Balcony_Simple_Straight', a, 27.1, q, PI / 2).put('Balcony_Simple_Straight', q, 27.1, a);
      const p = f.world(0, 25.4, 0); w.beam(p); w.light(p.x, 24, p.z + 3, 0xffe7a8, 200, 60);
    }, 1);
    w.scatter(46, 'Tree', 3, [.7, 1.3]); w.scatter(16, 'Rock', 3, [.5, 1.5], 0x7480a0);
  },
  shop(w) {
    const T = [0xffffff, 0xe0b0a0, 0xb8c4c9, 0xd9c79a, 0xc9a4d0].map(c), G = ['Apples', 'Cloth', 'Cabbages', 'Pots', 'Bread', 'Mugs'];
    w.claimed(1, -31, 6.6, 13, 9, f => { for (let k = 0; k < 5; k++) H.storey(f, 8, 12, k * 3, k === 0, { Plaster: c(0xfff2cf), RoundTiles: c(0xe8b070) }, w.r, (s, i) => s === 'l' || s === 'r' || s === 'f' ? k ? 'window2' : i % 2 ? 'round' : 'window' : 'plain', 'Corner_Exterior_Brick'); H.roof(f, 8, 12, 15, { RoundTiles: c(0xd89058) }, w.r); w.world.solid(f, 0, 0, 8.4, 12.4); for (const a of [-3, 0, 3]) f.put('Banner', a, 13, 6.3, 0, 1.1); }, 1);
    let i = 0; for (const [z, s] of [[-10, 1], [-12, -1], [-40, 1], [-41, -1], [-50, 1], [-52, -1], [-68, 1], [-90, -1], [-91, 1], [-26, -1]]) { const x = roadX(z) + s * (half(z) - 1.1); H.stall(w.F(x, z, s > 0 ? -PI / 2 : PI / 2), G[i % 6], T[i++ % 5], w.world); }
    w.scatter(40, 'Prop_Crate', 0, [.6, 1]); w.pennants();
  },
  garden(w) { w.scatter(130, 'Glowplant', 0, [.7, 1.8], [0x7df0c0, 0xb99bff, 0xf2fff6, 0x4fd6d0]); w.scatter(26, 'Shroom', 0, [.7, 2.4], [0x9dffe0, 0xd0b0ff]); w.scatter(26, 'Tree', 3, [.8, 1.4]); for (let i = 0; i < 46; i++) { const z = -4 - w.r() * 98; w.put('Ice0', roadX(z) + (w.r() - .5) * 44, 21 + w.r() * 3, z, w.r() * 6, 1.6 + w.r() * 1.8, PI); } },
  dunes(w) {
    for (const [x, z, y] of [[-19, -44, .6], [20, -60, -.6], [-21, -80, .2]]) w.put('Ship', x, -.4, z, 1.5 + y, .9, 0, 0, .22 * Math.sign(x)), w.world.claim(x, z, 9, 17, 0); w.put('Crane', 13, 0, -40, 2.6, 1); w.put('Crane', -12.5, 0, -60, .5, 1); for (let i = 0; i < 9; i++) w.put('Pier', -9.5 - i * 0, 0, -14 - i * 0 + 2 * i * 0, 0); for (let i = 0; i < 6; i++) w.put('Pier', 9.5 + i * 2, 0, -16.5);
    w.scatter(12, 'Boat', 0, [.8, 1.1]); w.scatter(26, 'Rock', 3, [.5, 1.5], 0xe2bc80); w.scatter(14, 'Prop_Crate', 0, [.6, 1]); w.dunes(0xecc88a);
  },
  machine(w) {
    for (let z = -8; z > -98; z -= 2.6) for (const s of [-1, 1]) { const h = half(z); for (let k = (z < -62 && z > -82 || z < -26 && z > -44) ? 2 : 0; k < 3; k++) w.put('Horn', roadX(z) + s * (h + .7), 1.4 + k * 1.7 + (w.r() - .5) * .5, z, s > 0 ? -PI / 2 : PI / 2, .5 + w.r() * .3, (w.r() - .5) * .3); }
    for (let i = 0; i < 12; i++) { const z = -10 - i * 7.6, s = i % 2 ? 1 : -1; w.gear(roadX(z) + s * (half(z) + .4), 7.4 + (i % 3) * 1.2, z, 1.3 + (i % 3) * .7, s, i % 2 ? .5 : -.4); }
    w.scatter(10, 'Rock', 3, [.4, 1], 0x9ab8ac);
  },
  chess(w) {
    for (const [p, r] of PLAZA) { const n = Math.ceil(r / 2); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i * 2, j * 2) < r - .6) w.put('Tile', roadX(p) + i * 2, -.02, p + j * 2, 0, 1, 0, 0, (i + j) & 1 ? { Plain: c(0x3a3548) } : { Plain: c(0xf0ecf8) }); }
    const K = ['Pawn', 'Rook', 'Bishop', 'King', 'Pawn']; for (let i = 0; i < 34; i++) { const z = -8 - w.r() * 88, s = w.r() < .5 ? -1 : 1; if (w.nearSpot(z, 2.5)) continue; const x = roadX(z) + s * (half(z) + .2), k = K[w.r() * 5 | 0] + (s > 0 ? 'B' : 'W'), q = .8 + w.r() * .7; w.put(k, x, 0, z, 0, q); w.world.post(w.F(x, z), 0, 0, .6 * q, 2); }
    w.claimed(1, -31, 5, 6, 6, f => { H.brickTower(f, 5, { Plaster: c(0xffffff), RoundTiles: c(0xffffff) }, w.r, w.world); const p = f.world(0, 12, 2.4); w.clock(p, f.ry); }, 1);
  },
  storm(w) { w.scatter(40, 'Tree', 3, [.7, 1.2]); w.scatter(26, 'Rock', 3, [.6, 1.8], 0x6d7f8c); for (let i = 0; i < 7; i++) { const a = -2.35 + i * .784 + PI, x = roadX(-84) + Math.sin(a) * 12.6, z = -84 + Math.cos(a) * 12.6; if (Math.abs(x) < 3.5 && z < -92) continue; w.put('Throne', x, 0, z, a + PI, 1.15); w.world.post(w.F(x, z), 0, 0, 1.3, 3); } w.claimed(1, -31, 6.6, 13, 10, f => { H.hall(f.sub(0, 0, -1.5), w.r, w.world); }, 1); },
  soot(w) { w.scatter(40, 'DeadTree', 0, [.7, 1.5]); w.scatter(30, 'Flame', 0, [.6, 1.5], [0xff8a3c, 0xffb04a]); w.scatter(24, 'Rock', 3, [.5, 1.6], 0x5a524e); w.scatter(18, 'IceFloe', 0, [.6, 1.6], 0xb9b2ac); for (const [x, z, y] of [[1, -29, .4], [-1, -36, 2.4], [1, -57, .8], [-1, -73, 2.8]]) { const f = w.F(roadX(z) + x * (half(z) - .9), z, y); f.put('Prop_Wagon'); w.world.solid(f, 0, -1, 1.9, 3.6, 1.4); } },
  wreck(w) { w.put('Wreck', -20, -.3, -44, 1.2, 1.1, 0, 0, .3); w.put('Wreck', 21, -.2, -58, 1.9, 1.1, 0, 0, -.3); w.put('Ship', -24, .5, -84, 1.6, 1, 0, 0, .3); w.world.claim(-19, -44, 9, 17, 0); w.world.claim(19, -58, 9, 17, 0); w.scatter(60, 'Kelp', 2, [.7, 1.5], 0x8fd0c0); w.scatter(20, 'Rock', 3, [.6, 1.8], 0x55736f); w.fish(20, 0xa8e8dc, 6); w.arches(); },
  belfry(w) {
    w.claimed(-1, -31, 5.4, 8, 8, f => H.church(f, w.r, w.world), 1);
    const f = w.F(0, -118); for (const a of [-1, 1]) H.brickTower(f.sub(a * 6, 0, 0), 9, H.neat, w.r, w.world); for (let k = 0; k < 9; k++) H.storey(f, 8, 8, k * 3, true, H.neat, w.r, (s, i) => k > 6 ? 'opening' : k % 2 ? 'round' : 'thin', 'Corner_Exterior_Brick'); H.roof(f, 8, 8, 27, H.neat, w.r, false);
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + .2, x = roadX(-84) + Math.sin(a) * 11.8, z = -84 + Math.cos(a) * 11.8; w.put('Rope', x, 0, z); } w.scatter(26, 'Tree', 3, [.7, 1.2]);
  },
  abyss(w) { w.arches(1); w.scatter(80, 'Rock', 3, [.6, 3], 0x2c4448); w.scatter(26, 'Kelp', 2, [.6, 1.1], 0x4f9a90); w.scatter(20, 'Glowplant', 0, [.6, 1.2], [0x9ff0e0]); w.cliffs(0x1f3438); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, x = roadX(-84) + Math.sin(a) * 13.6, z = -84 + Math.cos(a) * 13.6; if (Math.abs(a - PI * 0) < .5 || a > 5.9) continue; w.put('Corner_ExteriorWide_Brick', x, 0, z, a, [1.6, 1.3, 1.6]); w.put('PaperLamp', x, 4, z, 0, 1.4, 0, 0, { Lume: c(0x9ff5e6) }); } },
};

export function buildWard(kit, i, story, bellGeo) {
  const ch = story.chapters[i], th = THEME[i], r = rng(1000 + i * 77), group = new THREE.Group(), world = new World(), ticks = [], lights = [], trash = [], smoke = [];
  const F = (x, z, ry = 0) => Frame.at(kit, x, 0, z, ry), pick = a => Array.isArray(a) ? a[r() * a.length | 0] : a, dR = z => 5 * 2 * PI / LEN * Math.cos(z * 2 * PI / LEN);
  const w = {
    kit, r, F, world, dR, half, group,
    put: (n, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, tint) => F(x, z).put(n, 0, y, 0, ry, s, tint, rx, rz),
    light: (x, y, z, col, power, dist) => lights.push({ p: V(x, y, z), col: c(col), power, dist }),
    nearSpot: (z, m) => PLAZA.some(([p]) => Math.abs(z - p) < m),
    side(s, z, off) { const n = V(1, 0, -dR(z)).normalize().multiplyScalar(-s); return F(roadX(z) + s * (half(z) + off), z, Math.atan2(n.x, n.z)); },
    claimed(s, z, off, wd, dp, fn, big) { const f = w.side(s, z, off), p = f.world(); world.claim(p.x, p.z, wd + (big ? 1.5 : 0), dp + (big ? 1.5 : 0), f.ry); return fn(f); },
    scatter(n, name, kinds, [a, b], tint) { for (let k = 0, g = 0; k < n && g < n * 9; g++) { const z = 2 - r() * (LEN + 4), s = r() < .5 ? -1 : 1, x = roadX(z) + s * (half(z) + .9 + r() ** 1.6 * 26), q = a + r() * (b - a); if (!world.isFree(x, z, 1.4 * q, 1.4 * q, 0, .3) || (z > -3 || z < -LEN + 6) && Math.abs(x) < 12) continue; const t = tint && pick(tint); w.put(name + (kinds ? r() * kinds | 0 : ''), x, name === 'Rock' ? -.2 : 0, z, r() * 6, q, 0, 0, t ? { Plain: c(['Glowplant', 'Shroom', 'Flame'].includes(name) ? 0xffffff : t), Lume: c(t) } : undefined); if (Math.abs(x - roadX(z)) < half(z) + 4) world.post(F(x, z), 0, 0, .35 * q, 2); k++; } },
    hang(name, x, y, z, ry, s) { const m = solo(kit, name); m.scale.setScalar(s); m.position.set(roadX(z) + x, y, z); m.rotation.y = ry; group.add(m); const ph = r() * 6; ticks.push(t => { m.position.y = y + Math.sin(t * .7 + ph) * .25; m.rotation.z = Math.sin(t * .5 + ph) * .06; }); },
    sway(name, x, y, z, ry, s, tint) { w.put(name, x, y, z, PI / 2 + ry, s, 0, 0, { Plain: c(tint) }); },
    swarm(list, name, col, s) { for (const part of kit.pieces[name]) { const m = new THREE.InstancedMesh(part.geo, kit.mats[part.mat], list.length), M = new THREE.Matrix4(); if (part.mat === 'Lume') { m.material = kit.mats.Lume.clone(); m.material.color.copy(c(col)).multiplyScalar(1.5); trash.push(m.material); } m.frustumCulled = false; const set = t => { for (let k = 0; k < list.length; k++) { const [x, y, z, p] = list[k]; M.makeScale(s, s, s); M.setPosition(x + Math.sin(t * .2 + p) * .4, y + Math.sin(t * .8 + p) * .22, z); m.setMatrixAt(k, M); } m.instanceMatrix.needsUpdate = true; }; set(0); ticks.push(set); group.add(m); trash.push(m); } },
    fish(n, col, y0) { const g = new THREE.OctahedronGeometry(1, 1).scale(.42, .2, .09), tail = new THREE.ConeGeometry(.16, .3, 4).rotateZ(-PI / 2).scale(1, 1, .3).translate(-.5, 0, 0), a = new Float32Array([...g.toNonIndexed().attributes.position.array, ...tail.toNonIndexed().attributes.position.array]), q = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(a, 3)); q.computeVertexNormals(); const mt = new THREE.MeshStandardMaterial({ color: col, roughness: .4, flatShading: true }), m = new THREE.InstancedMesh(q, mt, n), o = new THREE.Object3D(), d = Array.from({ length: n }, () => [r() * 6, 5 + r() * 9, 4.5 + r() * y0, .12 + r() * .16, -12 - r() * 84]); m.frustumCulled = false; ticks.push(t => { d.forEach(([p, R, y, v, z], k) => { const A = t * v + p; o.position.set(roadX(z) + Math.cos(A) * R, y + Math.sin(t + p) * .3, z + Math.sin(A) * R); o.rotation.set(0, -A - PI / 2, 0); o.updateMatrix(); m.setMatrixAt(k, o.matrix); }); m.instanceMatrix.needsUpdate = true; }); group.add(m); trash.push(m, q, mt); },
    cliffs(col) { for (let z = 6; z > -LEN - 8; z -= 6) for (const s of [-1, 1]) { const q = 6 + r() * 5; w.put('Rock' + (r() * 3 | 0), roadX(z) + s * (half(z) + 17 + r() * 4), 1 + r() * 3, z, r() * 6, [q * .9, q * 1.9, q * .9], 0, 0, { Plain: c(col) }); } },
    dunes(col) { for (let k = 0; k < 46; k++) { const z = 10 - r() * (LEN + 20), s = r() < .5 ? -1 : 1, q = 5 + r() * 7; w.put('Rock' + (k % 3), roadX(z) + s * (half(z) + 19 + r() * 26), -2.6, z, r() * 6, [q * 1.7, q * .6, q * 1.2], 0, 0, { Plain: c(col) }); } },
    eaves(name, s) { for (const h of homes) for (let k = 0; k < 7; k++) h.f.put(name, (k / 6 - .5) * (h.o.w - .4) + (r() - .5) * .3, 2.95, h.o.d / 2 + (h.o.jetty ? 1 : .15), r() * 6, s * (.5 + r() * .7), undefined, PI); },
    arches(few) { for (const z of few ? [-8, -28, -36, -57, -73] : [-9, -29, -57, -74]) { const x = roadX(z), q = half(z), f = F(x, z, -Math.atan(-dR(z))); for (const a of [-1, 1]) { f.block('Brick', a * (q + .6), 0, 0, 1.4, 6 + (few ? 1 : r() * 2), 1.4); world.solid(f, a * (q + .6), 0, 1.4, 1.4); } const s = new THREE.Shape(); s.moveTo(-q - .1, 4.4); s.absellipse(0, 4.4, q - .1, 2.6, PI, 0, true); s.lineTo(q + .1, 7.8); s.lineTo(few ? -q - .1 : -q * .2, 7.8); if (!few) s.lineTo(-q * .5, 7.2); s.closePath(); if (few || r() < .6) f.shape('Brick', new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false, curveSegments: 16 }), 0, 0, -.55); } },
    pennants() { for (let z = -8; z > -98; z -= 6.5) { const q = half(z); if (q > 5) continue; const f = F(roadX(z), z); for (let k = 0; k < 4; k++) f.put('Pennant', -q + k * 2.2, 5.2 - .35 * Math.sin((k + .5) / 4 * PI), 0); } },
    gear(x, y, z, s, side, v) { const m = solo(kit, 'Gear'); m.scale.set(s, s, 1.4); m.position.set(x, y, z); m.rotation.y = side > 0 ? -PI / 2 : PI / 2; const g = m; group.add(g); ticks.push(t => g.rotation.z = t * v); },
    beam(p) { const g = new THREE.CylinderGeometry(.5, 6, 60, 20, 1, true).rotateZ(PI / 2).translate(30, 0, 0), m = new THREE.MeshBasicMaterial({ color: 0xffeeb8, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }), b = new THREE.Group(); b.add(new THREE.Mesh(g, m)); const o = new THREE.Mesh(new THREE.SphereGeometry(1.3, 18, 12), new THREE.MeshBasicMaterial({ color: c(0xffe7a8).multiplyScalar(2.5), fog: false })); b.add(o); b.position.copy(p).y += 3.4; group.add(b); ticks.push(t => b.rotation.y = t * .45); trash.push(g, m, o.geometry, o.material); },
    clock(p, ry) { const g = new THREE.Group(), face = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .2, 36).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: 0xf6f0e2, roughness: .5, emissive: 0xffeec8, emissiveIntensity: .35 })), H2 = (l, wd, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(wd, l, .06).translate(0, l / 2 - .1, .16), new THREE.MeshStandardMaterial({ color: col })); g.add(m); return m; }; g.add(face); const a = H2(1.25, .09, 0xb2333c), b = H2(.8, .13, 0x2c2838); g.position.copy(p); g.rotation.y = ry; group.add(g); ticks.push(t => { a.rotation.z = -t * .9; b.rotation.z = -t * .075; }); },
  };
  // landmarks first, then houses wherever there is room on the road
  H.palette({ plaster: [0xfffaf0, 0xffffff, 0xf6e3c0, 0xf3cfa8, 0xe9d2c4, 0xdfe3d2], roof: [0xffffff, 0xe8c9b8, 0xc9a08c, 0xffe2cc, 0xa98f86], wood: [0xffffff, 0xc9b6a6, 0x9c8474, 0xe6d3bd] });
  const homes = [], bs = -1, bellAt = i === 15 ? V(roadX(-84), 0, -84) : V(roadX(-96) + bs * (half(-96) + 1.7), 0, -96.5);
  if (i < 15) world.claim(bellAt.x, bellAt.z, 4.6, 4.6, 0); world.claim(0, 0, 40, 5, 0); world.claim(0, -LEN, 40, 6, 0);
  const chestS = i % 2 ? 1 : -1, chestZ = -33 - (i % 3) * 1.1 - (i % 2 ? 22 : 0), chest = V(roadX(chestZ) + chestS * (half(chestZ) + 1.8), 0, chestZ); world.claim(chest.x + chestS * 1.2, chest.z, 6.4, 4.2, 0);
  const late = ['ice', 'silk', 'machine']; if (!late.includes(ch.prop)) DRESS[ch.prop](w);
  if (ch.prop === 'ice') { world.claim(-20, -48, 12, 20, 0); world.claim(22, -72, 10, 20, 0); }
  for (const s of [-1, 1]) for (let z = -5; z > -LEN + 6;) {
    if (r() > th.dens) { z -= 3 + r() * 4; continue; }
    const turned = r() < .4, W = turned ? 6 : r() < .5 ? 4 : 6, L = turned ? (r() < .6 ? 8 : 6) : r() < .5 ? 8 : 6, jetty = !turned && r() < .5; let done = 0;
    for (const o of [{ W, L: jetty && W === 4 ? 6 : L, turned, jetty, floors: jetty ? 2 + (r() < .25) : r() < .2 ? 1 : r() < .8 ? 2 : 3 }, { W: 4, L: 6, floors: 2 }]) {
      o.w = o.turned ? o.L : o.W; o.d = o.turned ? o.W : o.L; const zc = z - o.w / 2, f = w.side(s, zc, o.d / 2 + (o.jetty ? 1 : .35)), p = f.world();
      if (zc - o.w / 2 < -LEN + 3 || !world.isFree(p.x, p.z, o.w, o.d, f.ry, .5) || corners(p.x, p.z, o.w, o.d, f.ry).some(([x, q]) => Math.abs(x - roadX(q)) < half(q) + (o.jetty ? .6 : .05))) continue;
      const pick2 = [-.25, 0, .25].some(k => Math.abs(p.x + Math.sin(f.ry) * o.d / 2 + Math.cos(f.ry) * k * 2 * o.w - roadX(p.z - Math.sin(f.ry) * k * 2 * o.w)) < half(p.z - Math.sin(f.ry) * k * 2 * o.w) - .1); if (pick2) continue;
      world.claim(p.x, p.z, o.w, o.d, f.ry, 'house'); H.house(f, o, r, world, smoke); homes.push({ f, o }); z -= o.w + .6 + r() * 1.6; done = 1; break;
    }
    if (!done) z -= 1;
  }
  if (late.includes(ch.prop)) DRESS[ch.prop](w);
  // street lamps, a few of them real lights
  for (let z = -7, s = 1; z > -LEN + 4; z -= 9.5, s = -s) { const x = roadX(z) + s * (half(z) - .25), f = F(x, z, s > 0 ? PI : 0); f.put('LampPole', 0, 0, 0, 0, 1, { Lume: c(th.lamp) }); world.post(f, 0, 0, .1); w.light(x - s * .5, 2.6, z, th.lamp, 16, 13); }
  // the bell, in its own little tower; the last one hangs over everything
  const bell = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ color: 0xc08a34, metalness: .85, roughness: .38, emissive: 0xffa030, emissiveIntensity: 0, side: THREE.DoubleSide }), body = new THREE.Mesh(bellGeo, bm); body.castShadow = true; bell.add(body); trash.push(bm);
  if (i < 15) { const f = F(bellAt.x, bellAt.z); for (const a of [-1, 1]) for (const b of [-1, 1]) { f.put('Corner_ExteriorWide_Wood', a * 1.35, 0, b * 1.35, 0, [1, 1.45, 1]); world.post(f, a * 1.35, b * 1.35, .2); } f.put('Roof_Tower_RoundTiles', 0, 4.35, 0, 0, [.72, .72, .72]); f.block('Wood', 0, 4.1, 0, 3.2, .22, .22); f.put('Floor_UnevenBrick', 0, .02, 0, 0, [1.7, 1, 1.7]); bell.position.set(bellAt.x, 3.05, bellAt.z); bell.scale.setScalar(1.05); }
  else { bell.position.set(bellAt.x, 13, bellAt.z - 3); bell.scale.setScalar(6.5); }
  group.add(bell);
  { const f = F(chest.x, chest.z, chestS > 0 ? -PI / 2 : PI / 2); f.put('Barrel', -1.3, 0, -.5).put('Prop_Crate', 1.4, 0, -.6, .3, .8); world.post(f, -1.3, -.5, .4); world.post(f, 1.4, -.6, .5); }
  const box = solo(kit, 'Chest'); box.position.copy(chest); box.rotation.y = chestS > 0 ? -PI / 2 : PI / 2; group.add(box);
  group.add(ground(kit, i, th)); const before = group.children.length; const stats = kit.build(group, th);
  const bits = particles(th.bits, r); group.add(bits.o); ticks.push(bits.tick);
  const at = (z, off = 0) => V(roadX(z) + off, 0, z);
  return {
    i, group, world, ticks, lights, bell, bm, box, th, stats,
    spots: { try: at(-18, -3.6), fight: at(-42), choice: at(-65, 3.4), boss: at(-76), bell: i === 15 ? at(-84) : bellAt.clone().add(V(2.4, 0, .6)), gate: at(-LEN - 1.5), chest },
    arena: { fight: at(-46), boss: at(-84) },
    dispose() { group.traverse(o => { if (o.isBatchedMesh || o.isInstancedMesh) o.dispose(); else if (o.isMesh && o.userData.own) { o.geometry.dispose(); } }); trash.forEach(x => x.dispose?.()); stats.own.forEach(x => x.dispose()); group.removeFromParent(); }
  };
}
const solo = (kit, name) => { const g = new THREE.Group(); for (const p of kit.pieces[name]) { const m = new THREE.Mesh(p.geo, kit.mats[p.mat]); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };

// The gatehouse between two wards. The portcullis is a separate object, so it can rise.
export function buildGate(kit, i) {
  const group = new THREE.Group(), th = THEME[Math.max(0, i)], r = rng(500 + i), world = new World(), g = Frame.at(kit, 0, 0, 0), T = 2.6;
  for (const a of [-1, 1]) { H.brickTower(g.sub(a * 5, 0, 0), 4, H.neat, r, world); g.block('Brick', a * 21, 0, 0, 28, 6.4, T); g.block('Brick', a * 21, 0, 0, 28, 1.1, T + .6); for (let k = 0; k < 16; k++) for (const z of [-1, 1]) g.block('Brick', a * (7.9 + k * 1.75), 6.4, z * (T / 2 - .2), .9, .8, .42); }
  const s = new THREE.Shape(); s.moveTo(-3, 3.2); s.absarc(0, 3.2, 2.9, PI, 0, true); s.lineTo(3, 3.2); s.lineTo(3, 8.4); s.lineTo(-3, 8.4); s.closePath(); g.shape('Brick', new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false, curveSegments: 18 }), 0, 0, -1.5);
  for (let k = -1; k < 2; k++) g.block('Brick', k * 2, 8.4, 1.3, 1, .8, .4).block('Brick', k * 2, 8.4, -1.3, 1, .8, .4);
  for (const a of [-1, 1]) { g.put('Banner', a * 5, 8.4, 2.35, 0, 1.1).put('Banner', a * 5, 8.4, -2.35, PI, 1.1); g.put('LampPole', a * 3.4, 0, 3, a > 0 ? PI : 0, 1, { Lume: c(th.lamp) }); }
  const { own } = kit.build(group, th); const port = new THREE.Group(); for (let k = -1; k < 2; k++) for (const p of kit.pieces.Prop_MetalFence_Simple) { const m = new THREE.Mesh(p.geo, kit.mats[p.mat]); m.position.x = k * 1.93; m.scale.y = 2.1; m.castShadow = true; port.add(m); }
  group.add(port); return { group, port, lift: 0, want: 0, dispose() { group.traverse(o => { if (o.isBatchedMesh) o.dispose(); }); own.forEach(x => x.dispose()); group.removeFromParent(); } };
}

function ground(kit, i, th) {
  const X = kit.tex, [gt, gc, gs] = th.ground, [rt, rc] = th.road, m = new THREE.MeshStandardMaterial({ roughness: th.storm ? .35 : .93 }), s0 = th.skin, bare = [1, 8].includes(i), white = (h, k) => c(h).lerp(c(0xffffff), k);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tG: { value: bare ? X.Noise : surface('Grass_' + s0.grass[0]) }, tV: { value: surface('Grass_' + s0.grass[s0.grass.length - 1]) }, tW: { value: surface('Grass_' + s0.grass[1]) }, tR: { value: surface('Tile_' + s0.road) }, tP: { value: surface('Tile_' + s0.plaza) }, tN: { value: X.Noise }, cG: { value: white(gc, bare ? 0 : .55) }, cR: { value: white(rc, .4) }, uP: { value: PLAZA.map(p => new THREE.Vector2(...p)) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D tG,tV,tW,tR,tP,tN; float lum(vec3 q){return dot(q,vec3(.3,.6,.1));} uniform vec3 cG,cR; uniform vec2 uP[4]; vec3 gN;`)
      .replace('#include <map_fragment>', `vec2 P=vW.xz; float rx=5.*sin(P.y*${(2 * PI / LEN).toFixed(6)}), hw=4.3, pz=0.;
        for(int k=0;k<4;k++){ float d=P.y-uP[k].x, q=uP[k].y*uP[k].y-d*d; if(q>0.) hw=max(hw,sqrt(q)); pz=max(pz,1.-smoothstep(uP[k].y-1.6,uP[k].y-1.2,length(P-vec2(5.*sin(uP[k].x*${(2 * PI / LEN).toFixed(6)}),uP[k].x)))); }
        float n1=texture2D(tN,P/23.).r, n2=texture2D(tN,P/5.3).r, e=abs(P.x-rx)-hw;
        float road=smoothstep(.9,-.6,e+(n1*.6+n2*.4-.5)*3.2);
        vec3 g=texture2D(tG,P/${(bare ? gs : 3.6).toFixed(1)}).rgb, v=texture2D(tV,P/4.1).rgb, w2=texture2D(tW,P/3.3).rgb; ${bare ? 'g=vec3(.72+.28*g.r)*(.86+.2*texture2D(tN,P/2.3).r); g*=cG*1.25; g=mix(g,v*cG,smoothstep(.62,.72,n1)*.55);' : 'g=mix(g,v,smoothstep(.5,.62,n1)); g=mix(g,w2,smoothstep(.5,.6,texture2D(tN,P/37.+.4).r)*.8); g*=cG*1.3;'}
        vec2 uR=P/3., uQ=P/3.6; vec3 a=texture2D(tR,uR).rgb*cR*.98, b=texture2D(tP,uQ).rgb*cR*.95; float a0=lum(a),b0=lum(b); vec3 col=mix(g,mix(a,b,pz),road);
        col*=.8+.4*n1; col*=1.-.38*smoothstep(3.,-.2,abs(e-.6))*(1.-smoothstep(14.,40.,abs(P.x)));
        diffuseColor.rgb*=col; vec2 ra=vec2(a0-lum(texture2D(tR,uR+vec2(.005,0.)).rgb*cR),a0-lum(texture2D(tR,uR+vec2(0.,.005)).rgb*cR)), rb=vec2(b0-lum(texture2D(tP,uQ+vec2(.005,0.)).rgb*cR),b0-lum(texture2D(tP,uQ+vec2(0.,.005)).rgb*cR)), nn=mix(ra,rb,pz)*road*(1.-smoothstep(12.,34.,length(vViewPosition))); gN=normalize(vec3(nn.x*1.6,1.,nn.y*1.6));`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
  };
  m.customProgramCacheKey = () => 'g' + i; const z0 = i ? 0 : 60, z1 = i === 15 ? 120 : 0, L = LEN + z0 + z1;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(320, L).rotateX(-PI / 2).translate(0, 0, z0 - L / 2), m); o.receiveShadow = true; o.userData.own = 1; return o;
}

let dotT; const dot = () => { if (dotT) return dotT; const e = document.createElement('canvas'); e.width = e.height = 32; const x = e.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return dotT = new THREE.CanvasTexture(e); };
function particles([kind, col], r) { // snow, bubbles, embers... in a box that follows the party
  const n = kind === 'rain' ? 1400 : kind === 'snow' ? 900 : 420, a = new Float32Array(n * 3), B = 34, Hh = 17, v = { snow: -1.3, rain: -17, ash: -.8, bubble: 1.1, ember: .5, dust: .06, paper: -.7 }[kind], g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { a[i * 3] = r() * B; a[i * 3 + 1] = r() * Hh; a[i * 3 + 2] = r() * B; } g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const m = new THREE.PointsMaterial({ color: col, size: { rain: .07, paper: .2, ember: .13, bubble: .12 }[kind] || .1, map: kind === 'paper' ? null : dot(), transparent: true, opacity: { dust: .5, rain: .6 }[kind] || .85, depthWrite: false }), o = new THREE.Points(g, m), base = a.slice(); o.frustumCulled = false;
  return { o, tick(t, dt, me) { if (!me) return; const ox = me.x - B / 2, oz = me.z - B / 2; for (let i = 0; i < n; i++) { const s = i * 2.4, wob = kind === 'rain' ? 0 : Math.sin(t * .7 + s) * .5; let y = (base[i * 3 + 1] + v * t * (1 + (i % 5) * .12)) % Hh; if (y < 0) y += Hh; const x = base[i * 3] + wob, z = base[i * 3 + 2] + wob * .6; a[i * 3] = ox + (((x - ox) % B) + B) % B; a[i * 3 + 1] = y; a[i * 3 + 2] = oz + (((z - oz) % B) + B) % B; } g.attributes.position.needsUpdate = true; } };
}

// Sky dome, blended from one ward to the next
export function makeSky() {
  const U = { a: { value: c(0) }, b: { value: c(0) }, sun: { value: V(0, 1, 0) }, sc: { value: c(0xffffff) }, t: { value: 0 }, surf: { value: 0 }, stars: { value: 0 }, cloud: { value: 0 }, aur: { value: 0 }, flash: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,sun,sc; uniform float t,surf,stars,cloud,aur,flash;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float q=.5,s=0.;for(int i=0;i<4;i++){s+=q*n(p);p=p*2.03+7.1;q*=.5;}return s;}
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.), s=max(dot(v,sun),0.); vec3 col=mix(b,a,smoothstep(0.,.62,y)); vec2 q=v.xz/(y+.14);
        col+=sc*(pow(s,8.)*.25+pow(s,90.)*.5); if(surf<.05) col+=sc*4.*smoothstep(.9988,.9994,s);
        if(cloud>0.){ float f=fb(q*1.1+vec2(t*.01,0.)); float k=smoothstep(.62-.18*cloud,.86-.12*cloud,f)*smoothstep(.02,.2,y); col=mix(col,mix(b*1.25+.06,a*.75+.08,smoothstep(.5,.9,f)),min(1.,k*.9)); }
        if(surf>0.){ float w=abs(sin(fb(q*2.2+t*.05)*9.+t*.4)); col+=(b+.12)*surf*pow(1.-w,3.)*smoothstep(.12,.7,y)*.9; col+=(b+.1)*surf*.35*smoothstep(.35,1.,y); }
        if(stars>0.){ vec2 g=v.xz/(y+.35)*60.; float z=h(floor(g)); col+=stars*step(.985,z)*smoothstep(.45,.0,length(fract(g)-.5))*smoothstep(.05,.3,y)*(.6+.4*sin(t*2.+z*900.)); }
        if(aur>0.){ float f=fb(vec2(q.x*.8+t*.03,q.y*.25)); col+=aur*vec3(.15,.75,.55)*pow(max(0.,1.-abs(f-.5)*6.),2.)*smoothstep(.1,.45,y)*.8; }
        col+=flash*vec3(.7,.8,1.); gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); o.frustumCulled = false; o.renderOrder = -1; return { o, U };
}
