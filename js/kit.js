// Loads the building kit and places thousands of its pieces cheaply (one BatchedMesh per material).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { surface } from './skins.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const WHITE = new THREE.Color(1, 1, 1);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const local = (x, y, z, rx, ry, rz, s) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), typeof s === 'number' ? S.set(s, s, s) : S.set(...s));

export async function loadKit(renderer, onProgress) {
  const files = ['WoodTrim', 'RockTrim', 'Brick', 'UnevenBrick', 'Plaster', 'RoundTiles', 'MetalOrnaments', 'RedBrick', 'Grass', 'Dirt', 'Noise', 'Wood'];
  const jobs = [], tex = {}, tl = new THREE.TextureLoader(), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let done = 0;
  const get = (key, url, srgb) => jobs.push(tl.loadAsync(url).then(t => {
    t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    tex[key] = t; onProgress(++done / (jobs.length + 6));
  }));
  for (const f of files) {
    get(f, `kit/${f}.jpg`, f !== 'Noise');
    if (files.indexOf(f) < 6) get(f + '_n', `kit/${f}_n.jpg`);
    if (files.indexOf(f) < 7) get(f + '_r', `kit/${f}_r.jpg`);
  }
  get('Vine', 'kit/VineLeaf.png', true);
  const [gltf] = await Promise.all([new GLTFLoader().loadAsync('kit/kit.glb'), ...jobs]);
  onProgress(1);

  const std = o => new THREE.MeshStandardMaterial({ roughness: .9, ...o }), mats = {};
  for (const f of files.slice(0, 8)) {
    mats[f] = std({ map: tex[f], side: THREE.DoubleSide });
    if (tex[f + '_n']) { mats[f].normalMap = tex[f + '_n']; mats[f].normalScale.set(1, -1); }
    if (tex[f + '_r']) { mats[f].roughnessMap = tex[f + '_r']; mats[f].roughness = 1; }
  }
  mats.MetalOrnaments.metalness = .55;
  mats.Wood = std({ map: tex.Wood });
  mats.Vine = std({ map: tex.Vine, alphaTest: .45, roughness: 1, side: THREE.DoubleSide, color: new THREE.Color(.42, .85, .2) });
  mats.WindowGlass = std({ color: 0x3b4a58, roughness: .22, emissive: 0xffa348, emissiveIntensity: .22, side: THREE.DoubleSide });
  mats.Plain = std({ vertexColors: true, side: THREE.DoubleSide });
  mats.Glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.25, .3) });
  mats.Brass = std({ color: 0xc99a48, metalness: .85, roughness: .36, side: THREE.DoubleSide });
  mats.Lume = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 1.05, 1.05), side: THREE.DoubleSide }); // white light, coloured piece by piece
  const pieces = {};
  gltf.scene.updateMatrixWorld(true);
  for (const node of [...gltf.scene.children]) pieces[node.name] = (node.isMesh ? [node] : node.children).map(m => ({ mat: m.material.name, geo: m.geometry }));
  return new Kit(pieces, mats, tex);
}

export class Kit {
  constructor(pieces, mats, tex) { this.pieces = pieces; this.mats = mats; this.tex = tex; this.placed = []; this.bins = new Map(); }
  // Adds a home-made piece. parts: [{ mat, geo, color? }]; colours only apply to the "Plain" material.
  define(name, parts) {
    const by = {};
    for (const { mat, geo, color = 0xffffff } of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count;
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (mat === 'Plain') { const c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
      (by[mat] ??= []).push(g);
    }
    this.pieces[name] = Object.entries(by).map(([mat, gs]) => {
      const geo = mergeGeometries(gs), n = geo.attributes.position.count, idx = new Uint32Array(n).map((_, i) => i);
      geo.setIndex(new THREE.BufferAttribute(idx, 1)); return { mat, geo };
    });
  }
  // Stone or wood masonry with textures tiled in metres; merged per city block.
  masonry(mat, geo, mx, tile = 2) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mx);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, -uv.getY(i) / tile);
    const e = mx.elements, key = mat + '|' + Math.floor(e[12] / 45) + '|' + Math.floor(e[14] / 45);
    if (!this.bins.has(key)) this.bins.set(key, []); this.bins.get(key).push(g);
  }
  // Turns everything placed so far into a few big meshes inside `scene`. G.tint colours a whole material, G.glow sets how brightly windows shine.
  build(scene, G = {}) {
    const T = {}, skin = G.skin, SK = skin ? { RoundTiles: ['Roofs_', skin.roof], Brick: ['Bricks_', [skin.wall]], UnevenBrick: ['Bricks_', [skin.stone]], RedBrick: ['Bricks_', [skin.red]], Wood: ['Wood_', skin.wood] } : {}, soft = m => SK[m] ? (G.keep ?? .42) : 1;
    const tone = m => T[m] ??= new THREE.Color(1, 1, 1).lerp(new THREE.Color(...(G.tint?.[m] || [1, 1, 1])), soft(m)), own = {}, col = new THREE.Color();
    const pick = (p, m) => { const l = SK[m]?.[1]; if (!l || l.length < 2) return 0; if (m === 'RoundTiles') return p.tint?.RoundTiles ? p.tint.RoundTiles.getHex() % 97 % l.length : 0; return (p.name.length + Math.floor(Math.abs(p.mx.elements[14]) / 7)) % l.length; };
    const matOf = (m, v = 0) => { if (SK[m] && !(m === 'RoundTiles' && G.snow)) { const [pre, l] = SK[m]; return own[m + v] ??= new THREE.MeshStandardMaterial({ map: surface(pre + l[v]), bumpMap: surface(pre + l[v]), bumpScale: 2.2, roughness: .88, side: THREE.DoubleSide }); } if (m === 'WindowGlass') { const x = own[m] ??= this.mats[m].clone(); x.emissiveIntensity = G.glow ?? .3; if (G.window) x.emissive.set(G.window); return x; } if (m === 'RoundTiles' && G.snow) { const x = own[m] ??= this.mats[m].clone(); x.map = null; x.color.set(0xf4fbff); return x; } return this.mats[m]; };
    const use = {};
    for (const p of this.placed) for (const part of this.pieces[p.name]) {
      const u = use[part.mat + '#' + pick(p, part.mat)] ??= { geos: new Set(), list: [] }; u.geos.add(part.geo); u.list.push([part.geo, p]);
    }
    let tris = 0;
    for (const [key, { geos, list }] of Object.entries(use)) { const [mat, vr] = key.split('#');
      let v = 0, ix = 0; for (const g of geos) { v += g.attributes.position.count; ix += g.index.count; }
      const bm = new THREE.BatchedMesh(list.length, v, ix, matOf(mat, +vr)), id = new Map();
      for (const g of geos) { if (g.index.array.BYTES_PER_ELEMENT !== 4) g.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index.array), 1)); id.set(g, bm.addGeometry(g)); }
      for (const [g, p] of list) { const i = bm.addInstance(id.get(g)); bm.setMatrixAt(i, p.mx); bm.setColorAt(i, col.copy(WHITE).lerp(p.tint?.[mat] || WHITE, SK[mat] ? .6 : 1).multiply(tone(mat))); tris += g.index.count / 3; }
      bm.sortObjects = false; bm.castShadow = mat !== 'Glow' && mat !== 'Lume'; bm.receiveShadow = true; bm.frustumCulled = false; scene.add(bm);
    }
    for (const [key, list] of this.bins) {
      const mn = key.split('|')[0], mm = own['b' + mn] ??= (SK[mn] ? matOf(mn) : this.mats[mn]).clone(); mm.color.copy(tone(mn)); const m = new THREE.Mesh(mergeGeometries(list), mm); m.castShadow = m.receiveShadow = true; scene.add(m);
    }
    const n = this.placed.length; this.placed = []; this.bins.clear();
    return { pieces: n, triangles: tris, own: Object.values(own) };
  }
}

// A local coordinate frame: x right, y up, z towards the front.
export class Frame {
  constructor(kit, mx, ry = 0) { this.kit = kit; this.m = mx; this.ry = ry; }
  static at(kit, x, y, z, ry = 0) { return new Frame(kit, local(x, y, z, 0, ry, 0, 1).clone(), ry); }
  sub(x, y, z, ry = 0) { return new Frame(this.kit, this.m.clone().multiply(local(x, y, z, 0, ry, 0, 1)), this.ry + ry); }
  put(name, x = 0, y = 0, z = 0, ry = 0, s = 1, tint, rx = 0, rz = 0) {
    if (!this.kit.pieces[name]) throw new Error('No such piece: ' + name);
    this.kit.placed.push({ name, mx: this.m.clone().multiply(local(x, y, z, rx, ry, rz, s)), tint }); return this;
  }
  // y is the bottom of the block
  block(mat, x, y, z, w, h, d, tile) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, k = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) uv.setXY(i, uv.getX(i) * k[i >> 2][0], uv.getY(i) * k[i >> 2][1]);
    this.kit.masonry(mat, g, this.m.clone().multiply(local(x, y + h / 2, z, 0, 0, 0, 1)), tile); return this;
  }
  shape(mat, geo, x, y, z, tile) { this.kit.masonry(mat, geo, this.m.clone().multiply(local(x, y, z, 0, 0, 0, 1)), tile); return this; }
  world(x = 0, y = 0, z = 0) { return new THREE.Vector3(x, y, z).applyMatrix4(this.m); }
}
