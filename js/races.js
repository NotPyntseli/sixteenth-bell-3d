// The elf and orc characters (Quaternius, Characters - Fantasy Races), dressed for the game.
// Clothes are cut from the body's own surface, so they bend with it. Humans are the elf model with round ears.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp } from './util.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), J = {}, MODEL = {}, tex = {}, mats = {};
['pelvis', 'spine1', 'spine2', 'spine3', 'neck', 'head', ...['L', 'R'].flatMap(s => ['clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball'].map(b => b + s)), 'cape'].forEach((n, i) => J[n] = i);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let ready = false; export const racesReady = () => ready;
export const RACES = { human: 'Human', elf: 'Elf', orc: 'Orc' }, TONES = { human: ['Fair', 'Golden', 'Brown', 'Dark'], elf: ['Sun', 'Violet', 'Night'], orc: ['Green', 'Red', 'Blue'] };
const HUMAN = [[1, 1, 1], [.86, .74, .62], [.62, .47, .38], [.4, .28, .22]];

export async function loadRaces() {
  const g = await new GLTFLoader().loadAsync('races/races.glb');
  g.scene.traverse(o => {
    if (!o.isSkinnedMesh) return; const [r, s, part] = o.name.split('_'), k = r + '_' + s, m = MODEL[k] ??= { key: k, inv: o.skeleton.boneInverses.map(x => x.clone()), at: [] }; m[part] = o.geometry;
    if (!m.at.length) { o.skeleton.bones.forEach((b, i) => { m.at[i] = b.position.clone(); }); m.at[J.pelvis] = o.skeleton.bones[0].position.clone(); }
  });
  for (const k in MODEL) study(MODEL[k]); ready = true;
}
const PARENT = []; { const p = (c, q) => PARENT[J[c]] = J[q]; p('spine1', 'pelvis'); p('spine2', 'spine1'); p('spine3', 'spine2'); p('neck', 'spine3'); p('head', 'neck'); p('cape', 'spine3'); for (const s of 'LR') { p('clavicle' + s, 'spine3'); p('upperarm' + s, 'clavicle' + s); p('lowerarm' + s, 'upperarm' + s); p('hand' + s, 'lowerarm' + s); p('thigh' + s, 'pelvis'); p('calf' + s, 'thigh' + s); p('foot' + s, 'calf' + s); p('ball' + s, 'foot' + s); } }

// measures a model once: where the joints are in the pose the file was made in, and how big the head and waist are
function study(m) {
  const w = m.world = []; m.at.forEach((p, i) => w[i] = PARENT[i] == null ? p.clone() : p.clone().add(w[PARENT[i]]));
  m.at[J.cape] = V(0, w[J.upperarmL].y - w[J.spine3].y + .03, -.1); w[J.cape] = m.at[J.cape].clone().add(w[J.spine3]); m.inv[J.cape] = m.inv[J.spine3].clone().premultiply(new THREE.Matrix4().makeTranslation(m.at[J.cape].clone().negate()));
  m.back = m.inv.map(x => x.clone().invert()); m.bind = m.back.map(x => V(0, 0, 0).applyMatrix4(x));
  const P = m.Body.attributes.position, S = m.Body.attributes._soft, si = m.Body.attributes.skinIndex, sw = m.Body.attributes.skinWeight, n = P.count, box = new THREE.Box3(), v = V(0, 0, 0);
  for (let i = 0; i < n; i++) if (si.getX(i) === J.head && sw.getX(i) > .9) { v.fromBufferAttribute(P, i); if (Math.abs(v.x) < .07) box.expandByPoint(v); } m.headBox = box;
  m.ring = (P, y) => { let x = 0, z0 = 9, z1 = -9; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3 + 1] - y) < .03 && Math.abs(P[i * 3]) < .35) { x = Math.max(x, Math.abs(P[i * 3])); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]); } return { x, z: (z1 - z0) / 2, c: (z1 + z0) / 2 }; };
  m.hip = m.bind[J.thighL].y; m.waistY = m.bind[J.spine1].y + .045;
  // normals of the smoothed body, shared across texture seams
  const map = new Map(), id = [], N = [], I = m.Body.index; for (let i = 0; i < n; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(q => Math.round(q * 1e4)).join(); id[i] = map.get(k) ?? (map.set(k, N.length), N.push(V(0, 0, 0)), N.length - 1); }
  const a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0); for (let i = 0; i < I.count; i += 3) { const q = [0, 1, 2].map(j => I.getX(i + j)); a.fromBufferAttribute(S, q[0]); b.fromBufferAttribute(S, q[1]).sub(a); c.fromBufferAttribute(S, q[2]).sub(a); b.cross(c); q.forEach(j => N[id[j]].add(b)); }
  N.forEach(x => x.normalize()); m.softN = id.map(i => N[i]);
}

// one body at a given build, with round ears if asked
const bodies = {};
function shape(m, size, human) {
  const k = m.key + size + (human ? 'h' : ''); if (bodies[k]) return bodies[k]; const g = m.Body, n = g.attributes.position.count, P = g.attributes.position, Z = g.attributes._size, S = g.attributes._soft, pos = new Float32Array(n * 3), soft = new Float32Array(n * 3), si = g.attributes.skinIndex;
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const d = Z.getComponent(i, a) * size; pos[i * 3 + a] = P.getComponent(i, a) + d; soft[i * 3 + a] = S.getComponent(i, a) + d; }
  if (human) { const hb = m.headBox, y0 = hb.min.y, h = hb.max.y - y0; const ear = []; let by = 0, bz = 0, c = 0;
    for (let i = 0; i < n; i++) { const ax = Math.abs(pos[i * 3]), y = (pos[i * 3 + 1] - y0) / h; if (si.getX(i) !== J.head || ax < EAR.x || y < .2 || y > .85) continue; ear.push(i); if (ax < EAR.x + .012) { by += pos[i * 3 + 1]; bz += pos[i * 3 + 2]; c++; } }
    by /= c || 1; bz /= c || 1; // the long tip is drawn in towards the root, which leaves a small round ear
    for (const i of ear) { const x = pos[i * 3], t = Math.abs(x) - EAR.x, k = 1 / (1 + (t * EAR.pull) ** 2); pos[i * 3] = Math.sign(x) * (EAR.x + EAR.out * (1 - Math.exp(-t / EAR.out))); pos[i * 3 + 1] = by + (pos[i * 3 + 1] - by) * k; pos[i * 3 + 2] = bz + (pos[i * 3 + 2] - bz) * k; } }
  const o = new THREE.BufferGeometry(); for (const a of ['normal', 'uv', 'skinIndex', 'skinWeight']) o.setAttribute(a, g.attributes[a]); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setIndex(g.index); return bodies[k] = { g: o, pos, soft, m, waist: m.ring(pos, m.waistY), hips: m.ring(pos, m.hip - .03) };
}
const EAR = { x: .07, out: .022, pull: 34 };

// ---- clothes ----
class Cut { // triangles with colour and joints, ready to merge. kind as in Part
  constructor() { this.g = [[], [], []]; }
  tri(out, v) { for (const p of v) { out.p.push(p.x, p.y, p.z); out.n.push(p.nx, p.ny, p.nz); const e = Object.entries(p.w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = e.reduce((q, x) => q + x[1], 0); for (let i = 0; i < 4; i++) { out.i.push(e[i] ? +e[i][0] : 0); out.w.push(e[i] ? e[i][1] / s : 0); } } }
  end(out, color, kind) { if (!out.p.length) return; const g = new THREE.BufferGeometry(), n = out.p.length / 3, c = new THREE.Color(color), C = new Float32Array(n * 3); if (kind === 2) c.multiplyScalar(2.2); for (let i = 0; i < n; i++) c.toArray(C, i * 3); g.setAttribute('position', new THREE.Float32BufferAttribute(out.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(out.n, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(out.i, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(out.w, 4)); this.g[kind].push(g); }
  // part of the body's surface where f is positive, moved outwards by off
  shell(B, f, off, color, kind = 0, soft = 1) {
    const m = B.m, g = m.Body, I = g.index, N = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, memo = {}, out = { p: [], n: [], i: [], w: [] };
    const vert = i => { if (memo[i]) return memo[i]; const x = B.pos[i * 3], y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2], n = soft ? m.softN[i] : V(N.getX(i), N.getY(i), N.getZ(i)); let dx = 0, dy = 0, dz = 0, q = off; if (soft) { dx = (B.soft[i * 3] - x) * soft; dy = (B.soft[i * 3 + 1] - y) * soft; dz = (B.soft[i * 3 + 2] - z) * soft; q = Math.max(off, off * .6 - (dx * n.x + dy * n.y + dz * n.z)); } const w = {}; for (let k = 0; k < 4; k++) { const v = sw.getComponent(i, k); if (v) w[si.getComponent(i, k)] = v; } const X = x + dx + n.x * q, Y = y + dy + n.y * q, Z = z + dz + n.z * q; return memo[i] = { f: f(X, Y, Z, w), x: X, y: Y, z: Z, nx: n.x, ny: n.y, nz: n.z, w }; };
    const mid = (a, b) => { const t = a.f / (a.f - b.f), r = { f: 0, w: {} }; for (const k of ['x', 'y', 'z', 'nx', 'ny', 'nz']) r[k] = a[k] + (b[k] - a[k]) * t; for (const k in a.w) r.w[k] = a.w[k] * (1 - t); for (const k in b.w) r.w[k] = (r.w[k] || 0) + b.w[k] * t; return r; };
    for (let i = 0; i < I.count; i += 3) { const v = [vert(I.getX(i)), vert(I.getX(i + 1)), vert(I.getX(i + 2))], poly = []; for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; if (a.f >= 0) poly.push(a); if (a.f >= 0 !== b.f >= 0) poly.push(mid(a, b)); } for (let k = 2; k < poly.length; k++) this.tri(out, [poly[0], poly[k - 1], poly[k]]); }
    this.end(out, color, kind); if (off < .02 && soft === 1) { const h = B.hide; for (let i = 0; i < N.count; i++) if (!h[i] && memo[i]?.f > .016) h[i] = 1; } return this;
  }
  // cloth hanging from the waist. rows: [y, how far out from the hips]
  skirt(B, rows, color, kind = 0, grow = 0, open = 0) {
    const n = 32, out = { p: [], n: [], i: [], w: [] }, m = B.m, W = B.waist, H = B.hips, top = m.waistY, knee = m.bind[J.calfL].y, at = (r, a) => { const [y, e] = rows[r], t = smooth(top, m.hip, y), rx = (W.x + (H.x - W.x) * t) + e + grow, rz = (W.z + (H.z - W.z) * t) + e + grow, c = W.c + (H.c - W.c) * t, th = open + a / n * (2 * PI - open * 2), sx = Math.sin(th), cz = Math.cos(th), fold = 1 + (r > 1 ? .03 * Math.sin(th * 9) * (r / rows.length) : 0), d = smooth(top - .04, m.hip - .3, y) * .9, l = clamp(.5 + sx * .9, 0, 1), low = smooth(knee + .1, knee - .25, y) * .85; return { x: sx * rx * fold, y, z: c + cz * rz * fold, nx: sx, ny: .12, nz: cz, w: { [J.pelvis]: 1 - d + 1e-4, [J.thighL]: d * l * (1 - low), [J.thighR]: d * (1 - l) * (1 - low), [J.calfL]: d * l * low, [J.calfR]: d * (1 - l) * low } }; };
    for (let r = 0; r + 1 < rows.length; r++) for (let a = 0; a < n; a++) { const A = at(r, a), B = at(r, a + 1), C = at(r + 1, a), D = at(r + 1, a + 1); this.tri(out, [A, C, B]); this.tri(out, [B, C, D]); } this.end(out, color, kind); return this;
  }
  cape(m, color, len, wide) {
    const rows = 9, n = 14, out = { p: [], n: [], i: [], w: [] }, y0 = m.bind[J.upperarmL].y + .055, sh = Math.abs(m.bind[J.upperarmL].x), at = (r, a) => { const t = r / rows, th = (a / n - .5) * (2.5 - t * .5), sx = Math.sin(th), cz = Math.cos(th), rx = (sh + .035 + t * .13) * wide, rz = .172 + t * .15, fold = 1 + t * .07 * Math.sin(th * 8), k = smooth(0, .45, t); return { x: sx * rx * fold, y: y0 - t * len - Math.abs(sx) * .05 * (1 - t), z: -.015 - cz * rz * fold, nx: sx * .8, ny: .15, nz: -cz, w: { [J.spine3]: 1 - k + 1e-4, [J.cape]: k } }; };
    for (let r = 0; r < rows; r++) for (let a = 0; a < n; a++) { const A = at(r, a), B = at(r, a + 1), C = at(r + 1, a), D = at(r + 1, a + 1); this.tri(out, [A, B, C]); this.tri(out, [B, D, C]); } this.end(out, color, 0); return this;
  }
  // a stiff thing fixed to one joint. M places it relative to the joint in the game's rest pose
  fix(m, part, joint, M = new THREE.Matrix4()) { const T = m.back[joint].clone().multiply(M); part.g.forEach((l, k) => l.forEach(g => { g.applyMatrix4(T); const n = g.attributes.position.count, i = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let q = 0; q < n; q++) { i[q * 4] = joint; w[q * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(i, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); this.g[k].push(g); })); return this; }
}
const place = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));

function picture(name, srgb = true) { if (tex[name]) return tex[name]; const t = tex[name] = new THREE.TextureLoader().load(`races/${name}.jpg`); t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function skinMat(key, tone, tint) { const k = key + tone + tint; return mats[k] ??= new THREE.MeshStandardMaterial({ map: picture(`${key}_${tone}`), normalMap: picture(key + '_n', false), roughness: .72, color: new THREE.Color(...(tint || [1, 1, 1])) }); }
const hairMat = (n, tint) => mats['hair' + n + tint] ??= new THREE.MeshStandardMaterial({ map: picture('Hair_' + n), normalMap: picture('Hair_n', false), roughness: .8, side: THREE.DoubleSide, color: new THREE.Color(tint || 0xffffff) });
const eyeMat = n => mats['eye' + n] ??= new THREE.MeshStandardMaterial({ map: picture('Eye_' + n), roughness: .35 });

export function being(L, { Part, MAT, headgear }) {
  const human = L.race === 'human', orc = L.race === 'orc', key = (orc ? 'Orc' : 'Elf') + (L.female ? '_Female' : '_Male'), m = MODEL[key], T = L.tier || 0, tone = L.tone || 0, B = { ...shape(m, L.bulk ?? (L.female ? .15 : .35), human), hide: [] }, gold = 0xe0b04a, steel = L.steel || 0xb4bcc4, top = L.tunic, dark = (c, k) => new THREE.Color(c).multiplyScalar(k);
  const c = new Cut(), b = m.bind, sx = Math.abs(b[J.upperarmL].x), ex = Math.abs(b[J.lowerarmL].x), hx = Math.abs(b[J.handL].x), wy = m.waistY, ny = b[J.neck].y, knee = b[J.calfL].y, ankle = b[J.footL].y, robe = L.robe, boot = L.boot || 0x3a271a, leather = L.belt || 0x3b2618, A = Math.abs, min = Math.min;
  // legs and feet
  c.shell(B, (x, y) => min(wy + .02 - y, y - ankle + .02), .007, L.legs || 0x43372c); const bt = robe ? ankle + .12 : knee - .1; c.shell(B, (x, y) => bt - y, .017, boot); if (!robe) c.shell(B, (x, y) => min(bt + .015 - y, y - bt + .045), .026, dark(boot, 1.5));
  // chest and arms
  const neck = (y, z) => ny + .012 + (z > .02 ? -(z - .02) * .35 : 0) - y, sleeve = L.bare ? (L.fur ? 0 : sx + .02) : robe ? hx - .03 : hx - .05;
  if (!(L.bare && L.fur)) c.shell(B, (x, y, z) => min(y - wy + .06, sleeve - A(x), neck(y, z)), .013, top); else c.shell(B, (x, y, z) => min(y - wy + .06, wy + .14 - y), .013, top);
  if (!L.bare) c.shell(B, (x, y) => min(y - ny + .3, sleeve + .008 - A(x), A(x) - sleeve + .035), .02, robe ? (L.trim || gold) : dark(top, .65));
  if (robe) c.shell(B, (x, y, z) => min(y - ny + .3, A(x) - ex + .02, sleeve - A(x)), .02 + .012, top);
  c.shell(B, (x, y, z) => min(neck(y, z) + .012, y - ny + .03 + (z > 0 ? z * .4 : 0), sx * .75 - A(x)), .02, dark(top, .65));
  // below the belt
  const H = m.hip; if (robe) { const rows = [[wy + .01, .012], [H + .02, .03], [H - .12, .05], [knee + .06, .085], [knee - .16, .12], [ankle + .04, .165]]; c.skirt(B, rows, top); c.skirt(B, [[ankle + .1, .148], [ankle + .035, .166]], L.trim || gold, 0, .013); } else c.skirt(B, [[wy + .01, .012], [H + .02, .028], [H - .07, .04], [H - .17 - (L.plate ? .04 : 0), .062]], top);
  c.shell(B, (x, y) => min(y - wy + .03, wy + .035 - y, .3 - A(x)), .028, leather); c.fix(m, new Part().metal(new THREE.SphereGeometry(1, 10, 8), gold, 0, 0, 0, [0, 0, 0], [.036, .036, .016]), J.spine1, place(0, wy - m.world[J.spine1].y, B.waist.c + B.waist.z + .034 - m.world[J.spine1].z));
  if (L.plate) {
    c.shell(B, (x, y, z) => min(y - wy - .02, sx - .035 - A(x) + (y > ny - .12 ? -.02 : 0), neck(y, z) - .045), .03, steel, 1, .55); c.shell(B, (x, y, z) => min(y - wy - .02, wy + .045 - y, .3 - A(x)), .036, T > 0 ? gold : steel, 1, .8);
    c.shell(B, (x, y) => min(y - ny + .4, A(x) - ex - .035, hx - .02 - A(x)), .026, steel, 1, .6); c.shell(B, (x, y) => min(knee - .07 - y, y - ankle - .03), .03, steel, 1, .5); c.shell(B, (x, y, z) => min(knee + .065 - y, y - knee + .06, z - b[J.calfL].z), .034, steel, 1, .8);
    for (const s of [-1, 1]) { const p = new Part(); p.metal(new THREE.SphereGeometry(1, 16, 10, 0, 6.29, 0, 1.75), steel, s * .012, .012, 0, [0, 0, s * -.35], [.098 + T * .012, .1, .105]); p.metal(new THREE.TorusGeometry(.1 + T * .011, .011, 6, 20), T > 0 ? gold : dark(steel, .8), s * .008, -.008, 0, [PI / 2, s * .35, 0]); c.fix(m, p, J['upperarm' + (s > 0 ? 'L' : 'R')], place(0, 0, 0, 0, 0, 0, L.female ? .85 : 1.08)); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + PI / 6, p = new Part().metal(new THREE.BoxGeometry(.13, .2, .014), steel, 0, 0, 0); c.fix(m, p, J.pelvis, place(Math.sin(a) * (B.hips.x + .045), H - .02 - m.world[0].y, B.hips.c + Math.cos(a) * (B.hips.z + .045) - m.world[0].z, -.14 * Math.cos(a), a, 0)); }
  }
  if (L.vest) { c.shell(B, (x, y, z) => min(y - wy - .03, sx - .01 - A(x), neck(y, z) - .02), .024, L.vest); c.shell(B, (x, y) => min(y - wy - .12, wy + .16 - y, .3 - A(x)), .027, 0xf5f7d0, 2); }
  if (L.bracer) c.shell(B, (x, y) => min(y - ny + .4, A(x) - ex - .05, hx - .02 - A(x)), .022, L.bracer); if (L.glove) c.shell(B, (x, y) => A(x) - hx + .05, .01, L.glove, 0, .3);
  if (L.sash) { const yc = (wy + ny) / 2 + .03; c.shell(B, (x, y, z) => min(.036 - A((y - yc) * .62 + x * .78), y - wy, sx - A(x)), .03, L.sash); }
  if (L.cape) { c.cape(m, L.cape, (robe ? 1.12 : 1.02) * (ny / 1.5), L.female ? 1 : 1); const p = new Part(); for (const s of [-1, 1]) p.metal(new THREE.SphereGeometry(1, 10, 8), gold, s * sx * .72, 0, .085, [0, 0, 0], [.024, .024, .016]); c.fix(m, p, J.spine3, place(0, b[J.upperarmL].y - .01 - m.world[J.spine3].y, -m.world[J.spine3].z)); }
  if (L.fur) { const p = new Part(); for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2; p.add(new THREE.SphereGeometry(1, 8, 6), i % 2 ? 0x8a6a4a : 0x6f5238, Math.sin(a) * sx * .98, -.012 + (Math.cos(a) < 0 ? .03 : -.015), Math.cos(a) * .115 - .02, [0, a, 0], [.075, .058, .055]); } c.fix(m, p, J.spine3, place(0, b[J.upperarmL].y + .035 - m.world[J.spine3].y, -m.world[J.spine3].z)); }
  const backpack = (f, y, z) => { const p = new Part(); f(p); c.fix(m, p, J.spine3, place(0, y - m.world[J.spine3].y, z - m.world[J.spine3].z)); }, cyl = (r, R, h, n = 10) => new THREE.CylinderGeometry(R, r, h, n);
  if (L.pack) backpack(p => p.add(new THREE.BoxGeometry(.3, .34, .16), 0x7a5a38).add(cyl(.07, .07, .4), 0xc8b48a, 0, .22, 0, [0, 0, PI / 2]), ny - .3, -.23);
  if (L.quiver) backpack(p => { p.add(cyl(.05, .062, .46), 0x5b3a22, 0, 0, 0, [0, 0, .45]); for (let i = 0; i < 5; i++) p.add(cyl(.006, .006, .28, 4), 0xe8dcc0, -.12 + i * .012, .28, -.02 + i * .012, [0, 0, .45]).add(new THREE.BoxGeometry(.028, .08, .005), 0xd9534a, -.18 + i * .012, .37, -.02 + i * .012, [0, 0, .45]); }, ny - .22, -.21);
  // head
  if (L.hat === 'hood') c.shell(B, (x, y, z) => min(y - ny + .1 + (z > 0 ? .05 : 0), sx * .98 - A(x), ny + .055 - y - (z > .03 ? (z - .03) * .5 : 0)), .034, L.hood || dark(top, .75));
  const hb = m.headBox, hh = hb.max.y - hb.min.y, hc = V(0, hb.min.y + hh * .53, (hb.max.z + hb.min.z) / 2 - .004), sH = hh / .27 * 1.04, sD = (hb.max.z - hb.min.z) / .23, sW = .5 * (sH + sD) * .94, hp = new Part(); if (L.hat === 'hood') hp.add(new THREE.SphereGeometry(1, 26, 14, PI / 2 + .95, PI * 2 - 1.9, 0, 2.45), L.hood || dark(top, .75), 0, .1, -.022, [.62, 0, 0], [.135, .165, .158]).add(new THREE.ConeGeometry(.07, .16, 10), L.hood || dark(top, .75), 0, .17, -.17, [-2.1, 0, 0]); else headgear(L, hp);
  c.fix(m, hp, J.head, place(hc.x - m.world[J.head].x, hc.y - m.world[J.head].y, hc.z - m.world[J.head].z, 0, 0, 0, sW, sH, sD).multiply(place(0, -.12, 0)));
  // in the hands. A tool is gripped across the palm, so the elbow bends by whatever makes it point the right way
  const rest = [.16, .16], tool = (i, f, tilt = 1.25) => { const e = clamp(PI / 2 - tilt, .12, 1.35), j = J['hand' + (i ? 'L' : 'R')], p = new Part(); f(p); rest[i] = e; const palm = V(.0, 0, 0); c.fix(m, p, j, place(palm.x, -.085, .005, tilt + e, 0, 0, .95)); };
  if (L.right) tool(0, L.right, L.tilt); if (L.left) tool(1, L.left, L.tiltL);

  const root = new THREE.Group(), pivot = new THREE.Group(), bones = m.at.map((p, i) => { const o = new THREE.Bone(); o.position.copy(p); return o; }); bones.forEach((o, i) => (PARENT[i] == null ? pivot : bones[PARENT[i]]).add(o)); const sk = new THREE.Skeleton(bones, m.inv), I4 = new THREE.Matrix4(); root.add(pivot);
  const own = [], wear = (g, mat, cast = true) => { const o = new THREE.SkinnedMesh(g, mat); o.bind(sk, I4); o.frustumCulled = false; o.castShadow = cast; o.receiveShadow = true; pivot.add(o); return o; };
  const covered = ['helm', 'hood', 'horned', 'veil', 'hard', 'cap'].includes(L.hat), tint = human ? HUMAN[tone] : 0;
  const I = B.g.index, seen = []; for (let i = 0; i < I.count; i += 3) { const q = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (!q.every(j => B.hide[j])) seen.push(...q); } const bare = new THREE.BufferGeometry(); for (const a in B.g.attributes) bare.setAttribute(a, B.g.attributes[a]); bare.setIndex(seen); own.push(bare);
  wear(bare, skinMat(key, human ? 1 : tone + 1, tint)); wear(m.Eyes, eyeMat(orc ? 'orc' : tone % 2 ? 'brown' : 'green'), false);
  if (!(covered && L.hat !== 'veil') && L.hat !== 'bald') wear(m.Hair, hairMat(human ? 1 : tone + 1, human ? L.hairTint : 0)); if (m.Horns && !human && !['helm', 'hood', 'wizard'].includes(L.hat)) wear(m.Horns, hairMat(tone + 1, 0));
  c.g.forEach((l, k) => { if (l.length) { const g = mergeGeometries(l.map(x => { x.deleteAttribute('uv'); if (x.index) x = x.toNonIndexed(); x.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(x.attributes.skinIndex.array, 4)); return x; })); own.push(g); wear(g, MAT[k], k < 2); } });
  const s = (L.h || 1) * 1.1; pivot.scale.setScalar(s); const J3 = () => new THREE.Object3D();
  return { root, being: bones, rest, own, rig: { body: 0, head: J3(), arms: [J3(), J3()], legs: [J3(), J3()], up: J3(), pivot, long: 0, robe, right: L.right, left: L.left }, h: 1.86 * s, human: true, ph: Math.random() * 6 };
}

// copies the simple pose (arms, legs, body, head) to the joints, and bends elbows, knees, back and cape
export function poseBeing(u, dt, t) {
  const b = u.being, R = u.rig, a = u.act, k = u.k || 0, h = a ? Math.sin(k * PI) : 0, A = clamp(u.stride * .2, 0, R.robe ? .27 : .9), s = Math.sin(u.ph), c = Math.cos(u.ph), up = R.up.rotation;
  for (const j of ['spine1', 'spine2', 'spine3']) b[J[j]].rotation.set(up.x / 3, up.y / 3, up.z / 3); b[J.pelvis].position.y = u.pel ??= b[J.pelvis].position.y; b[J.pelvis].position.y = u.pel + R.up.position.y - (u.ready ? .035 : 0);
  b[J.neck].rotation.set(R.head.rotation.x * .4, R.head.rotation.y * .4, 0); b[J.head].rotation.set(R.head.rotation.x * .6 - up.x * .5, R.head.rotation.y * .6, 0);
  const strike = a && (a.k === 'swing' || a.k === 'bow' || a.k === 'cheer'), calm = strike ? 1 - Math.min(1, h * 1.6) : 1;
  [['R', 0], ['L', 1]].forEach(([S, i]) => {
    const arm = R.arms[i].rotation, leg = R.legs[i].rotation, swing = i ? -s : s, lift = i ? -c : c;
    b[J['upperarm' + S]].rotation.set(arm.x, arm.y, arm.z * .6); let e = u.rest[i] * calm + .12 + Math.max(0, -swing) * A * .4; if (a?.k === 'cast') e = .35 + (1 - h) * u.rest[i]; if (a?.k === 'bow') e = i ? .05 : .2 + 1.5 * h; if (a?.k === 'swing' && k < .42) e = u.rest[i] + 1.0 * Math.sin(k / .42 * PI / 2); if (a?.k === 'pull') e = .5; if (u.talk && !a && i) e = Math.max(e, .7);
    b[J['lowerarm' + S]].rotation.set(-e, 0, 0);
    const bend = Math.max(0, lift) * A * 1.15 + (u.ready && !a ? .3 : .03) + (a?.k === 'swing' ? .25 * h : 0); b[J['thigh' + S]].rotation.set(leg.x - bend * .45, 0, 0); b[J['calf' + S]].rotation.x = bend; b[J['foot' + S]].rotation.x = -(leg.x - bend * .45) * .35 - bend * .35;
  });
  b[J.cape].rotation.x = .04 + Math.min(.5, u.stride * .09) + Math.sin(t * 1.9 + (u.off || 0)) * .025 + up.x * -.6 + Math.sin(u.ph * 2) * A * .05;
}
export const discard = u => u.own?.forEach(g => g.dispose());
