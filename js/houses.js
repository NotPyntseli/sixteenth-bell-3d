// Whole buildings put together from the kit's walls, doors, windows and roofs. Units are metres; a wall piece is 2 m wide and a storey 3 m high.
import * as THREE from 'three';
const PI = Math.PI;
export const palette = p => { if (p.plaster) PLASTER = p.plaster.map(c); if (p.roof) ROOF = p.roof.map(c); if (p.wood) WOOD = p.wood.map(c); };
const c = h => new THREE.Color(h);
let PLASTER = [0xfffaf0, 0xffffff, 0xf6e3c0, 0xf3cfa8, 0xe9d2c4, 0xdfe3d2, 0xf7e9a8].map(c);
let ROOF = [0xffffff, 0xe8c9b8, 0xc9a08c, 0xffe2cc, 0xa98f86, 0xd8b49a].map(c);
let WOOD = [0xffffff, 0xc9b6a6, 0x9c8474, 0xe6d3bd].map(c);

/* ---------- walls and houses ---------- */
// One 2 m wall module, with its door or window fitted.
export function wall(f, stone, kind, t, r) {
  const s = stone ? 'UnevenBrick' : 'Plaster', put = (n, ...a) => f.put(n, ...(a.length ? a : [0, 0, 0, 0, 1]), t);
  switch (kind) {
    case 'door': {
      const flat = r() < .4, q = flat ? 'Flat' : 'Round';
      put(`Wall_${s}_Door_${q}`); put(`DoorFrame_${q}_${stone || r() < .5 ? 'Brick' : 'WoodDark'}`); put(`Door_${[1, 2, 4, 8][r() * 4 | 0]}_${q}`, -.51, 0, -.1, 0, 1); break;
    }
    case 'opening': put(`Wall_${s}_Door_Round`); put('DoorFrame_Round_Brick'); break;
    case 'window': put(stone ? 'Wall_UnevenBrick_Window_Wide_Flat' : 'Wall_Plaster_Window_Wide_Flat'); put('Window_Wide_Flat1'); if (r() < .6) put('WindowShutters_Wide_Flat_Open'); break;
    case 'window2': put('Wall_Plaster_Window_Wide_Flat2'); put('Window_Wide_Flat1'); if (r() < .4) put('WindowShutters_Wide_Flat_Open'); break;
    case 'round': put(`Wall_${s}_Window_Wide_Round`); put('Window_Wide_Round1'); if (r() < .4) put('WindowShutters_Wide_Round_Open'); break;
    case 'thin': put(`Wall_${s}_Window_Thin_Round`); put('Window_Thin_Round1'); break;
    case 'base': put(stone ? 'Wall_UnevenBrick_Straight' : 'Wall_Plaster_Straight_Base'); break;
    case 'grid': put('Wall_Plaster_WoodGrid'); f.block('Plaster', 0, .02, -.24, 1.98, 2.94, .06); break;
    default: put(stone ? 'Wall_UnevenBrick_Straight' : 'Wall_Plaster_Straight');
  }
}
// Four walls of one storey. pick(side, i, n) returns the kind of each module; sides are f, b, l, r.
export function storey(f, W, L, y, stone, t, r, pick, post = 'Corner_Exterior_Wood') {
  for (const [side, n, ry, off] of [['f', W / 2, 0, L / 2], ['b', W / 2, PI, L / 2], ['r', L / 2, PI / 2, W / 2], ['l', L / 2, -PI / 2, W / 2]]) {
    const g = f.sub(0, y, 0, ry);
    for (let i = 0; i < n; i++) wall(g.sub(-n + 1 + i * 2, 0, off), stone, pick(side, i, n), t, r);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) f.put(post, a * W / 2, y, b * L / 2, a * b > 0 ? 0 : PI / 2, post.includes('Wide') ? 1 : [1.5, 1, 1.5], t);
}
const ROOFS = { 4: [4, 6, 8], 6: [4, 6, 8, 10, 12, 14], 8: [8, 10, 12, 14] };
export function roof(f, W, L, y, t, r, extras = true) {
  if (!ROOFS[W].includes(L)) throw new Error(`no roof ${W}x${L}`);
  f.put(`Roof_RoundTiles_${W}x${L}`, 0, y, 0, 0, 1, t);
  f.put('Roof_Front_Brick' + W, 0, y, L / 2, 0, 1, t).put('Roof_Front_Brick' + W, 0, y, -L / 2, PI, 1, t);
  const rise = { 4: 2.9, 6: 4.2, 8: 5.1 }[W], slope = rise / (W / 2);
  if (!extras) return null;
  const side = r() < .5 ? 1 : -1, cz = (r() - .5) * (L - 3.4), cx = side * W * .22;
  const h = y + rise - Math.abs(cx) * slope; // roof height where the chimney stands
  f.put(r() < .5 ? 'Prop_Chimney' : 'Prop_Chimney2', cx, h - .75, cz, side > 0 ? PI : 0, 1);
  if (W === 6 && L >= 8 && r() < .7) f.put('Roof_Dormer_RoundTile', -side * 1.2, y + .55, 0, side > 0 ? PI : 0, 1, t);
  return f.world(cx, h + 2.6, cz);
}
export function house(f, o, r, world, smoke) {
  const { W, L, floors, turned } = o, t = { Plaster: PLASTER[r() * PLASTER.length | 0], RoundTiles: ROOF[r() * ROOF.length | 0], WoodTrim: WOOD[r() * WOOD.length | 0] };
  const g = turned ? f.sub(0, 0, 0, PI / 2) : f, front = turned ? 'l' : 'f'; // turned: the ridge runs along the street
  const stone = r() < .45, nf = (turned ? L : W) / 2, door = r() * nf | 0, jut = !turned && o.jetty ? 2 : 0;
  storey(g, W, L, 0, stone, t, r, (s, i) => s === front ? (i === door ? 'door' : r() < .75 ? (r() < .3 ? 'round' : 'window') : 'base') : r() < .16 ? 'thin' : 'base', stone && r() < .5 ? 'Corner_ExteriorWide_Wood' : 'Corner_Exterior_Wood');
  for (let k = 1; k < floors; k++) storey(g, W, L + jut, k * 3, false, t, r, (s, i, n) => s === front || s === 'b' ? (r() < .62 ? 'window2' : r() < .3 ? 'grid' : 'plain') : r() < .2 ? 'thin' : 'plain');
  if (jut) for (const e of [1, -1]) for (let i = 0; i < W / 2; i++) { // the upper storey leans out over the street
    const x = -W / 2 + 1 + i * 2; g.put('Overhang_Roof_Plaster', x, 3, e * L / 2, e > 0 ? 0 : PI, 1, t);
    if (i < W / 2 - 1) g.put('Prop_Support', x + 1, 0, e * L / 2, e > 0 ? 0 : PI, [1.2, 1, .5], t);
  } else if (r() < .35 && floors > 1) { // or a little roof over the door
    const x = -nf + 1 + door * 2; f.put('Roof_Wooden_2x1', x, 2.62, o.d / 2 + .05, 0, [.85, .7, .7], t);
  }
  const s = roof(g, W, L + jut, floors * 3, t, r); if (s && r() < .4) smoke.push(s);
  if (r() < .32) f.put(['Prop_Vine1', 'Prop_Vine5', 'Prop_Vine6', 'Prop_Vine2'][r() * 4 | 0], (r() - .5) * (o.w - 3), 2.9 + r(), o.d / 2 + .1, 0, 1);
  world.solid(f, 0, 0, o.w + .15, o.d + .15);
  // something by the door
  const px = (door < nf / 2 ? 1 : -1) * (o.w / 2 - .75), pz = o.d / 2 + .55, q = r();
  if (q < .2) { f.put('Barrel', px, 0, pz); world.post(f, px, pz, .36, 1); }
  else if (q < .36) { f.put('Prop_Crate', px, 0, pz, r(), .72); world.post(f, px, pz, .45, .8); }
  else if (q < .52) { f.put('Bench', px * .55, 0, pz - .1); world.solid(f, px * .55, pz - .1, 1.9, .4, .6); }
}
export function brickTower(f, floors, t, r, world, kinds = {}) {
  for (let k = 0; k < floors; k++) storey(f, 4, 4, k * 3, true, t, r, (s, i) => kinds[k]?.(s, i) || (k && (k + i) % 2 && s !== 'b' ? 'thin' : 'plain'), 'Corner_Exterior_Brick');
  f.put('Roof_Tower_RoundTiles', 0, floors * 3, 0, 0, [1.04, 1.15, 1.04], t);
  world.solid(f, 0, 0, 4.3, 4.3);
}

/* ---------- landmarks ---------- */
export const neat = { Plaster: c(0xfff6e6), RoundTiles: c(0xffffff) };
export function church(f, r, world) {
  const t = { Plaster: c(0xf4ecd8), RoundTiles: c(0xb9a7a4), WoodTrim: c(0x9c8474) }, nave = f.sub(0, 0, -9);
  for (let k = 0; k < 2; k++) storey(nave, 8, 14, k * 3, true, t, r, (s, i) => (s === 'l' || s === 'r') && i % 2 ? (k ? 'thin' : 'round') : 'base', 'Corner_Exterior_Brick');
  roof(nave, 8, 14, 6, t, r, false); world.solid(nave, 0, 0, 8.4, 14.4);
  for (let i = 0; i < 4; i++) for (const a of [-1, 1]) nave.block('Brick', a * 4.45, 0, -6 + i * 4, .9, 4.2, .7).block('Brick', a * 4.3, 4.2, -6 + i * 4, .5, 1, .7);
  for (let k = 0; k < 5; k++) storey(f, 4, 4, k * 3, true, t, r, (s, i) => k === 4 ? 'opening' : k && s !== 'b' ? (k % 2 ? 'round' : 'thin') : 'plain', 'Corner_Exterior_Brick');
  // the great door sits on the middle of the tower, between two modules
  f.put('DoorFrame_Round_Brick', 0, 0, 2.2, 0, [1.35, 1.25, 1]).put('Door_8_Round', -.7, 0, 2.18, 0, [1.36, 1.24, 1]);
  f.put('Roof_Tower_RoundTiles', 0, 15, 0, 0, [1.05, 1.7, 1.05], t);
  f.put('Prop_ExteriorBorder_Straight1', 0, 0, 2.1, 0, [1.2, 1, 1.6]);
  world.solid(f, 0, 0, 4.4, 4.4);
  f.put('Prop_Vine6', -3, 3.4, -1.9, 0, 1).put('Prop_Vine5', 2.9, 3.2, -1.9, 0, 1);
}
export function tavern(f, r, world) { // you can walk into this one
  const t = { Plaster: c(0xf6e0b4), RoundTiles: c(0xe8c9b8) }, W = 8, L = 10;
  storey(f, W, L, 0, true, t, r, (s, i) => s === 'f' ? ['window', 'opening', 'window', 'window'][i] : s === 'b' ? 'base' : i % 2 ? 'window' : 'base', 'Corner_ExteriorWide_Wood');
  storey(f, W, L, 3, false, t, r, (s, i) => s === 'f' ? ['window2', 'grid', 'grid', 'window2'][i] : i % 2 ? 'window2' : 'plain');
  roof(f, W, L, 6, t, r); f.put('Door_1_Round', -1.51, 0, 4.9, 1.75);
  for (let x = -3; x < 4; x += 2) for (let z = -4; z < 5; z += 2) f.put('Floor_WoodDark', x, .025, z).put('Floor_WoodLight', x, 2.96, z, 0, 1, { WoodTrim: c(0x9c8474) });
  for (let z = -4; z < 5; z += 2) for (let x = -3; x < 4; x += 2) f.put('HoleCover_Straight', x, 2.86, z + 1);
  world.solid(f, 0, -5, 8.3, .7); world.solid(f, -4, 0, .7, 10.3); world.solid(f, 4, 0, .7, 10.3);
  world.solid(f, -2.84, 5, 2.6, .7); world.solid(f, 1.85, 5, 4.6, .7); // the doorway is between these
  // bar along the back
  f.put('Counter', -1, 0, -2.6).put('Counter', 1, 0, -2.6).put('Mugs', .6, .26, -2.6).put('Candle', -1.6, 1.06, -2.5); world.solid(f, 0, -2.6, 4, .8, 1.1);
  for (const x of [-3, -2.2, -1.4, 1.5, 2.3]) f.put('Barrel', x, 0, -4.35); world.solid(f, 0, -4.4, 7, .8, 1);
  for (const x of [-2.6, -1.8]) f.put('Barrel', x, .88, -4.35, 1);
  // hearth
  f.block('Brick', 3.35, 0, 1, .7, 2.95, 2.6).block('Brick', 2.8, 0, .1, .5, 1, .35).block('Brick', 2.8, 0, 1.9, .5, 1, .35).block('Brick', 2.8, 1, 1, .5, .35, 2.15);
  f.put('Embers', 2.85, .1, 1, PI / 2, [1.2, 1.6, .5]); world.solid(f, 3.2, 1, 1.4, 2.7, 3);
  for (const [x, z] of [[-2.3, 1.2], [.6, 2.6]]) { f.put('Table', x, 0, z).put('Mugs', x, 0, z).put('Candle', x + .3, .815, z).put('Bench', x, 0, z + .75).put('Bench', x, 0, z - .75); world.solid(f, x, z, 2, 1.75, 1); }
  // tables outside
  f.put('Table', 2.2, 0, 7.4).put('Mugs', 2.2, 0, 7.4).put('Bench', 2.2, 0, 8.2).put('Bench', 2.2, 0, 6.6); world.solid(f, 2.2, 7.4, 2, 1.9, 1);
  f.put('Barrel', -3.4, 0, 5.8).put('Barrel', -2.7, 0, 5.9); world.solid(f, -3.05, 5.85, 1.4, .7, 1);
  f.put('Banner', 0, 8.4, 5.3, 0, [.9, .55, 1]);
  const l = new THREE.PointLight(0xff9a48, 26, 11, 1.7); l.position.copy(f.world(1.9, 1.5, 1)); return l;
}
export function smithy(f, r, world) {
  const t = { RoundTiles: c(0xa98f86), Plaster: c(0xf3cfa8) };
  for (const x of [-3, 3]) for (const z of [-3, 0, 3]) { f.put('Corner_ExteriorWide_Wood', x, 0, z, 0, [.95, 1, .95], t); world.post(f, x, z, .18); }
  for (const x of [-2, 0, 2]) f.put('Wall_UnevenBrick_Straight', x, 0, -3, PI, 1, t); world.solid(f, 0, -3, 6, .5);
  for (const x of [-2, 0, 2]) f.put('Wall_BottomCover', x, 3, 3, 0, 1, t); for (const z of [-2, 0, 2]) f.put('Wall_BottomCover', 3, 3, z, PI / 2, 1, t).put('Wall_BottomCover', -3, 3, z, -PI / 2, 1, t);
  roof(f, 6, 6, 3.05, t, r, false);
  f.block('Brick', 1.6, 0, -1.9, 1.8, .9, 1.5).block('Brick', 1.6, .9, -2.45, 1.8, 7, .7).block('Brick', 1.6, 2, -1.95, 1.8, .4, 1.4).put('Embers', 1.6, .93, -1.6, 0, [1.3, .8, .9]); world.solid(f, 1.6, -1.9, 1.8, 1.6);
  f.put('Anvil', -.3, 0, .3, .3); world.post(f, -.3, .3, .35, 1);
  f.put('Barrel', -2.4, 0, -2.2).put('Barrel', -1.6, 0, -2.3).put('Prop_Crate', 2.3, 0, 1.6, .3, .8).put('Prop_Wagon', -5, 0, .6, .15);
  world.solid(f, -2, -2.25, 1.6, .7, 1); world.post(f, 2.3, 1.6, .5, 1); world.solid(f, -5, -.4, 2, 3.6, 1.4);
  const l = new THREE.PointLight(0xff7a2a, 30, 10, 1.7); l.position.copy(f.world(1.4, 1.7, -.8));
  return { light: l, smoke: f.world(1.6, 8.2, -2.4) };
}
function bakery(f, r, world, smoke) {
  const t = { Plaster: c(0xf3cfa8), RoundTiles: c(0xffe2cc) };
  storey(f, 6, 6, 0, false, t, r, (s, i) => s === 'f' ? ['window', 'window', 'door'][i] : 'base'); storey(f, 6, 6, 3, false, t, r, (s, i) => s === 'f' ? 'window2' : 'plain');
  smoke.push(roof(f, 6, 6, 6, t, r)); world.solid(f, 0, 0, 6.2, 6.2);
  f.put('Roof_Wooden_2x1_L', -2, 2.6, 3.05, 0, 1).put('Roof_Wooden_2x1_R', 0, 2.6, 3.05, 0, 1);
  f.put('Table', -1.9, 0, 4).put('Table', .1, 0, 4).put('Bread', -1.9, 0, 4).put('Bread', .1, 0, 4, PI); world.solid(f, -.9, 4, 4, .9, 1);
  f.put('Prop_Crate', 2.7, 0, 3.9, .4, .6); world.post(f, 2.7, 3.9, .4, .7);
}
export function hall(f, r, world) {
  const t = { Plaster: c(0xffffff), RoundTiles: c(0xc9a08c), WoodTrim: c(0x9c8474) };
  for (let k = 0; k < 3; k++) storey(f, 8, 12, k * 3, k < 2, t, r, (s, i) => s === 'f' && !k ? 'plain' : k === 2 ? 'window2' : k && i % 2 === 0 ? 'round' : i % 2 ? 'thin' : 'base', 'Corner_Exterior_Brick');
  roof(f, 8, 12, 9, t, r); world.solid(f, 0, 0, 8.4, 12.4);
  for (const a of [-1, 1]) brickTower(f.sub(a * 6, 0, 4.5), 5, t, r, world);
  f.put('DoorFrame_Round_Brick', 0, 0, 6.2, 0, [1.6, 1.4, 1]).put('Door_2_Round', -.83, 0, 6.18, 0, [1.62, 1.39, 1]);
  for (const a of [-1, 1]) f.put('Banner', a * 2.6, 6.2, 6.3, 0, 1.1).put('Banner', a * 6, 11, 6.75, 0, 1.2);
  f.put('Prop_ExteriorBorder_Straight1', -1, 0, 6.1, 0, [1, 1, 2]).put('Prop_ExteriorBorder_Straight2', 1, 0, 6.1, 0, [1, 1, 2]);
}
export function stall(f, goods, tint, world) {
  for (const x of [-1, 1]) for (const z of [-.75, .75]) f.put('Corner_Exterior_Wood', x, 0, z, 0, [.55, .8, .55]);
  f.put('Roof_Wooden_2x1_Center', 0, 2.05, 0, 0, [1.25, 1, .95], { WoodTrim: tint }).put('Roof_Wooden_2x1_Center_Mirror', 0, 2.05, 0, 0, [1.25, 1, .95], { WoodTrim: tint });
  f.put('Table', 0, 0, .35).put(goods, 0, 0, .35).put('Prop_Crate', -.55, 0, -.5, .1, .55).put('Barrel', .6, 0, -.5, 0, .8);
  world.solid(f, 0, 0, 2.4, 1.9);
}

