// Small things the kit does not include: barrels, bread, trees, tables, lamps.
import * as THREE from 'three';
import { rng } from './util.js';

const at = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(b, a, h, n);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const ball = (r, n = 8) => new THREE.SphereGeometry(r, n, Math.max(5, n - 2));

export function defineProps(kit) {
  const P = (geo, color) => ({ mat: 'Plain', geo, color }), W = geo => ({ mat: 'Wood', geo });
  // barrel
  const prof = [[0, 0], [.27, 0], [.33, .2], [.36, .45], [.33, .7], [.27, .9], [.25, .86], [0, .86]].map(p => new THREE.Vector2(...p));
  const hoop = (y, r) => P(at(new THREE.TorusGeometry(r, .018, 5, 18), 0, y, 0, Math.PI / 2), 0x3a3634);
  kit.define('Barrel', [W(new THREE.LatheGeometry(prof, 14)), hoop(.17, .325), hoop(.72, .328), hoop(.45, .362)]);
  // table and bench, 2 m long
  const legs = (w, d, h) => [-1, 1].flatMap(a => [-1, 1].map(b => W(at(box(.09, h, .09), a * w, h / 2, b * d))));
  kit.define('Table', [W(at(box(2, .07, .85), 0, .78, 0)), ...legs(.85, .32, .75), W(at(box(1.7, .06, .06), 0, .3, 0))]);
  kit.define('Bench', [W(at(box(1.9, .06, .34), 0, .46, 0)), ...legs(.8, .11, .44)]);
  kit.define('Counter', [W(at(box(2, .08, .8), 0, 1.02, 0)), W(at(box(1.94, 1, .6), 0, .5, 0))]);
  kit.define('Mugs', [[-.6, .1], [.1, -.2], [.55, .15]].flatMap(([x, z]) => [P(at(cyl(.05, .055, .15, 9), x, .89, z), 0x8d6a45), P(at(cyl(.045, .045, .02, 9), x, .965, z), 0xf3e6c4)]));
  const r = rng(4), pile = (n, w, d, y, f) => Array.from({ length: n }, (_, i) => f((r() - .5) * w, y + (i > n * .65 ? .1 : 0), (r() - .5) * d, r));
  kit.define('Bread', pile(14, 1.6, .55, .9, (x, y, z, r) => P(at(ball(.12, 9), x, y, z, 0, r() * 3, 0, 1.45, .75, .95), [0xc98743, 0xb87333, 0xdba45c][r() * 3 | 0])));
  kit.define('Apples', pile(34, 1.6, .55, .88, (x, y, z, r) => P(at(ball(.065, 7), x, y, z), [0xb7352a, 0xc94f33, 0x9cab3b][r() * 3 | 0])));
  kit.define('Cabbages', pile(13, 1.6, .55, .93, (x, y, z, r) => P(at(new THREE.IcosahedronGeometry(.14, 1), x, y, z, r(), r()), [0x7fa04a, 0x98b45f, 0x7b4a72][r() * 3 | 0])));
  kit.define('Cloth', Array.from({ length: 9 }, (_, i) => P(at(cyl(.1, .1, .7, 12), -.8 + i * .2, .92, 0, Math.PI / 2), [0x8b2f35, 0x2f4f7a, 0xc79a3a, 0x3f6b4b, 0x74406b, 0xd8c9a8][i % 6])));
  kit.define('Pots', pile(9, 1.6, .5, .82, (x, y, z, r) => P(at(new THREE.LatheGeometry([[.0, 0], [.07, 0], [.12, .1], [.09, .2], [.06, .24], [.08, .28]].map(p => new THREE.Vector2(...p)), 10), x, .82, z), [0xa8583a, 0x8c6b4e, 0x5e7580][r() * 3 | 0])));
  kit.define('Anvil', [W(at(cyl(.26, .23, .55, 12), 0, .275, 0)), P(at(box(.2, .16, .26), 0, .62, 0), 0x3d3f45), P(at(box(.55, .13, .22), 0, .76, 0), 0x54575e), P(at(cyl(.02, .09, .28, 8), -.4, .77, 0, 0, 0, -Math.PI / 2), 0x54575e)]);
  kit.define('Hay', [P(at(ball(.9, 12), 0, .2, 0, 0, 0, 0, 1, .85, 1), 0xc9a549), ...pile(26, 2, 2, .1, (x, y, z, r) => P(at(box(.5, .03, .05), x * .8, .1 + r() * .6 * (1 - Math.hypot(x, z) * .6), z * .8, r(), r() * 6, r()), 0xdabb62))]);
  kit.define('Lamp', [W(at(box(.13, 3.1, .13), 0, 1.55, 0)), W(at(box(.62, .08, .08), .26, 2.95, 0)), P(at(cyl(.02, .16, .12, 4), .5, 2.8, 0, Math.PI, 0, 0), 0x2f2c2b), P(at(box(.2, .03, .2), .5, 2.43, 0), 0x2f2c2b), { mat: 'Glow', geo: at(box(.13, .26, .13), .5, 2.59, 0) }]);
  kit.define('Embers', [{ mat: 'Glow', geo: at(box(1, .1, .7), 0, 0, 0) }]);
  kit.define('Candle', [P(at(cyl(.03, .03, .13, 7), 0, .065, 0), 0xf0e6cf), { mat: 'Glow', geo: at(ball(.022, 6), 0, .16, 0, 0, 0, 0, 1, 1.8, 1) }]);
  kit.define('Banner', (() => { // hanging cloth with a swallow tail
    const s = new THREE.Shape([[-.55, 0], [.55, 0], [.55, -3.2], [0, -2.6], [-.55, -3.2]].map(p => new THREE.Vector2(...p)));
    const d = new THREE.Shape([[0, -.6], [.3, -1.1], [0, -1.6], [-.3, -1.1]].map(p => new THREE.Vector2(...p)));
    return [P(new THREE.ShapeGeometry(s), 0x7d1f28), P(at(new THREE.ShapeGeometry(d), 0, 0, .015), 0xe0b04a), W(at(box(1.4, .08, .08), 0, 0, 0))];
  })());
  const pen = [0x9b2d2f, 0xd9a13b, 0x35557d, 0xe6d9b8];
  kit.define('Pennant', pen.map((c, i) => P(at(new THREE.ShapeGeometry(new THREE.Shape([[-.2, 0], [.2, 0], [0, -.5]].map(p => new THREE.Vector2(...p)))), i * .6, 0, 0), c)));
  // trees: a green core with cards of the kit's leaves around it
  for (let t = 0; t < 3; t++) {
    const R = rng(20 + t), parts = [W(at(cyl(.24, .12, 3.4, 8), 0, 1.7, 0, 0, 0, (R() - .5) * .12))], N = 5 + t;
    for (let b = 0; b < N; b++) {
      const a = b / N * 6.3 + R(), d = b ? .75 + R() * .5 : 0, cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = 3.4 + (b ? R() * 1.3 : 1.7), rad = 1 + R() * .4;
      parts.push(P(at(new THREE.IcosahedronGeometry(rad * .86, 1), cx, cy, cz), [0x35521f, 0x3e5c25, 0x2f4a1e][b % 3]));
      for (let i = 0; i < 26; i++) {
        const y = 1 - 2 * (i + .5) / 26, th = i * 2.4 + b, q = Math.sqrt(1 - y * y), n = new THREE.Vector3(q * Math.cos(th), y, q * Math.sin(th)), g = new THREE.PlaneGeometry(1.15, 1.15);
        const rot = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n.clone().add(new THREE.Vector3(R() - .5, R() - .2, R() - .5).multiplyScalar(.9)).normalize());
        g.applyMatrix4(new THREE.Matrix4().compose(n.clone().multiplyScalar(rad * .92).add(new THREE.Vector3(cx, cy, cz)), rot, new THREE.Vector3(1, 1, 1)));
        for (let k = 0; k < 4; k++) g.attributes.normal.setXYZ(k, n.x, n.y * .7 + .3, n.z);
        parts.push({ mat: 'Vine', geo: g });
      }
    }
    kit.define('Tree' + t, parts);
  }

  // ---- pieces made for the Undertow ----
  const L = geo => ({ mat: 'Lume', geo }), S = Math.sin, C = Math.cos;
  const bend = (g, f) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const v = f(a.getX(i), a.getY(i), a.getZ(i)); a.setXYZ(i, ...v); } g.computeVertexNormals(); return g; };
  const rock = (seed, d = 2, k = .35) => { const R = rng(seed), a = [R() * 6, R() * 6, R() * 6]; return bend(new THREE.IcosahedronGeometry(1, d), (x, y, z) => { const n = 1 + k * (S(x * 2.6 + a[0]) * S(z * 2.9 + a[1]) + .5 * S(y * 5 + a[2]) * S(x * 4.3)); return [x * n, y * n, z * n]; }); };
  for (let i = 0; i < 3; i++) kit.define('Rock' + i, [P(rock(i + 3), 0xffffff)]);
  for (let i = 0; i < 2; i++) { const R = rng(i + 50), q = []; for (let k = 0; k < 7; k++) { const h = 2.2 + R() * 3.6, a = R() * 6, d = R() * .5, ph = R() * 6, g = new THREE.PlaneGeometry(.34, h, 1, 9).translate(0, h / 2, 0); q.push(P(bend(g, (x, y, z) => { const t = y / h, w = x * (1 - t * .8); return [C(a) * w + C(a) * d + S(y * 1.3 + ph) * .28 * t + C(ph) * t * .6, y, S(a) * w + S(a) * d + C(y * 1.1 + ph) * .28 * t]; }), [0x3f8f5e, 0x57a05a, 0x2f7457][k % 3])); } kit.define('Kelp' + i, q); }
  for (let i = 0; i < 2; i++) { const R = rng(i + 70), q = [], c = [0xf2917c, 0xf7d9c4][i]; const br = (x, y, z, rx, rz, l, r, d) => { const g = cyl(r, r * .62, l, 7).translate(0, l / 2, 0); at(g, x, y, z, rx, 0, rz); q.push(P(g, c)); const up = new THREE.Vector3(0, l, 0).applyEuler(new THREE.Euler(rx, 0, rz)).add(new THREE.Vector3(x, y, z)); if (d) for (let k = 0; k < 3; k++) br(up.x, up.y, up.z, rx + (R() - .5) * 1.5, rz + (R() - .5) * 1.5, l * .72, r * .64, d - 1); else q.push(P(at(ball(r * .95, 6), up.x, up.y, up.z), 0xfff3e4)); }; br(0, 0, 0, 0, 0, .8, .2, 3); kit.define('Coral' + i, q); }
  kit.define('Coral2', Array.from({ length: 9 }, (_, i) => P(at(cyl(.22, .16, .7 + (i * 37 % 7) * .16, 9), S(i * 2.4) * .16 * i ** .8, .35 + (i * 37 % 7) * .08, C(i * 2.4) * .16 * i ** .8, C(i) * .16, 0, S(i) * .16), i % 3 ? 0xd9527a : 0xf2a24a)));
  kit.define('Ice0', [0, 1, 2, 3, 4].map(i => P(at(new THREE.ConeGeometry(.55 - i * .05, 3.4 - i * .45, 5), S(i * 2.1) * .65 * (i > 0), 1.6 - i * .22, C(i * 2.1) * .65 * (i > 0), C(i * 2.1) * .24 * (i > 0), i, -S(i * 2.1) * .24 * (i > 0)), [0xcdeaf4, 0xe8f7fb, 0xaed8ea][i % 3])));
  kit.define('IceFloe', [P(at(new THREE.CylinderGeometry(1.5, 1.7, .3, 7), 0, .1, 0), 0xe4f4f9)]);
  kit.define('Glowplant', Array.from({ length: 6 }, (_, i) => { const h = .7 + (i * 53 % 11) * .16, x = S(i * 2) * .5, z = C(i * 2) * .5; return [P(at(cyl(.035, .02, h, 5), x, h / 2, z), 0x2d6a59), L(at(ball(.1 + (i % 3) * .035, 8), x, h, z))]; }).flat());
  kit.define('Shroom', [P(at(cyl(.24, .15, 2.2, 10), 0, 1.1, 0), 0xcfe7dc), P(at(new THREE.SphereGeometry(1.1, 18, 8, 0, 6.29, 0, 1.6), 0, 1.95, 0, 0, 0, 0, 1, .55, 1), 0x3f9f97), ...Array.from({ length: 9 }, (_, i) => L(at(ball(.07, 6), S(i * 2.4) * .75, 2.35 - (i % 3) * .06, C(i * 2.4) * .75)))]);
  kit.define('PaperLamp', [L(at(new THREE.CylinderGeometry(.19, .15, .36, 8), 0, .25, 0)), P(at(cyl(.21, .21, .05, 8), 0, .05, 0), 0x5a2d25), P(at(cyl(.2, .2, .03, 8), 0, .44, 0), 0x5a2d25)]);
  kit.define('LampPole', [W(at(box(.13, 3.1, .13), 0, 1.55, 0)), W(at(box(.62, .08, .08), .26, 2.95, 0)), P(at(cyl(.02, .16, .12, 4), .5, 2.8, 0, Math.PI, 0, 0), 0x2f2c2b), P(at(box(.2, .03, .2), .5, 2.43, 0), 0x2f2c2b), L(at(box(.13, .26, .13), .5, 2.59, 0))]);
  const hull = (len, w, h) => { const g = new THREE.CylinderGeometry(1, .62, h, 20, 3, true); return bend(g, (x, y, z) => { const t = Math.abs(x), k = (1 - t ** 2.6) ** .5; return [x * len / 2 * (1 + (y / h) * .14), y + t ** 3 * h * .35, Math.sign(z) * Math.min(Math.abs(z), 1) * w / 2 * (.35 + .65 * k)]; }); };
  kit.define('Boat', [W(hull(3.4, 1.3, .7).translate(0, .4, 0)), W(at(box(2.6, .06, .8), 0, .15, 0)), W(at(box(.25, .06, 1.05), -.7, .5, 0)), W(at(box(.25, .06, 1.05), .6, .5, 0)), W(at(cyl(.035, .03, 2.6, 6), .2, .75, .7, 1.2, 0, .5)), W(at(cyl(.03, .03, .9, 6), 1.5, 1.1, 0)), L(at(box(.18, .24, .18), 1.5, 1.65, 0))]);
  kit.define('Ship', [W(hull(17, 5, 4.4).translate(0, 2.2, 0)), W(at(box(14, .2, 4.2), 0, 3.4, 0)), W(at(box(3.2, 2, 3.8), -5.4, 4.6, 0)), W(at(cyl(.24, .14, 13, 9), -1.4, 9.5, 0)), W(at(cyl(.2, .12, 10.5, 9), 3.6, 8.4, 0)), W(at(cyl(.12, .06, 5, 7), 9.6, 5.8, 0, 0, 0, -1.15)), W(at(cyl(.1, .1, 6.6, 7), -1.4, 12, 0, Math.PI / 2)), W(at(cyl(.1, .1, 5.4, 7), 3.6, 10.4, 0, Math.PI / 2)), P(bend(new THREE.PlaneGeometry(6, 4.4, 8, 6), (x, y, z) => [-1.1 + .7 * C(x * .5) * C(y * .6), y + 9.7, x]), 0xdcd6c6), P(bend(new THREE.PlaneGeometry(4.9, 3.6, 8, 6), (x, y, z) => [3.9 + .6 * C(x * .6) * C(y * .7), y + 8.5, x]), 0xcfc8b6)]);
  kit.define('Wreck', [W(hull(15, 5, 4).translate(0, 1.6, 0)), ...Array.from({ length: 7 }, (_, i) => W(at(new THREE.TorusGeometry(2.3 - Math.abs(i - 3) * .22, .13, 6, 14, Math.PI), -5 + i * 1.7, 2.2, 0, 0, Math.PI / 2, 0))), W(at(cyl(.24, .12, 9, 9), -1, 6, 0, 0, 0, .35))]);
  kit.define('Horn', [{ mat: 'Brass', geo: bend(new THREE.LatheGeometry([[.08, 0], [.1, .5], [.17, .9], [.34, 1.2], [.62, 1.4], [.66, 1.42], [.6, 1.4], [.3, 1.18], [.1, .8]].map(p => new THREE.Vector2(...p)), 18), (x, y, z) => [x, y, z]).rotateX(Math.PI / 2) }, { mat: 'Brass', geo: at(cyl(.05, .05, .7, 8), 0, -.3, .15) }]);
  const gear = (R, n, d) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, r = i % 4 < 2 ? R : R * .84; s[i ? 'lineTo' : 'moveTo'](C(a) * r, S(a) * r); } const h = new THREE.Path(); h.absarc(0, 0, R * .3, 0, Math.PI * 2, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
  kit.define('Gear', [{ mat: 'Brass', geo: gear(1, 14, .2) }]);
  const piece = (c, top) => [P(new THREE.LatheGeometry([[0, 0], [.62, 0], [.66, .12], [.55, .3], [.58, .38], [.34, .7], [.25, 1.5], [.3, 1.9], [.46, 2.02], [.44, 2.12], [.22, 2.2]].map(p => new THREE.Vector2(...p)), 22), c), ...top(c)];
  const tops = { Pawn: c => [P(at(ball(.4, 16), 0, 2.5, 0), c)], Bishop: c => [P(at(ball(.4, 16), 0, 2.75, 0, 0, 0, 0, 1, 1.55, 1), c), P(at(ball(.11, 8), 0, 3.42, 0), c)], King: c => [P(new THREE.LatheGeometry([[.22, 2.2], [.3, 2.9], [.5, 3.5], [.42, 3.62], [0, 3.8]].map(p => new THREE.Vector2(...p)), 20), c), P(at(box(.12, .6, .12), 0, 4.1, 0), c), P(at(box(.42, .12, .12), 0, 4.15, 0), c)], Rook: c => [P(at(cyl(.45, .5, .7, 18), 0, 2.5, 0), c), ...[0, 1, 2, 3, 4, 5].map(i => P(at(box(.24, .26, .2), S(i * 1.047) * .4, 2.95, C(i * 1.047) * .4, 0, i * 1.047), c))] };
  for (const [n, f] of Object.entries(tops)) { kit.define(n + 'W', piece(0xf2ecdf, f)); kit.define(n + 'B', piece(0x35303f, f)); }
  kit.define('Tile', [P(at(box(2, .06, 2), 0, .03, 0), 0xffffff)]);
  kit.define('Throne', [P(at(box(1.8, .5, 1.6), 0, .25, 0), 0x8a98a6), P(at(box(1.6, .7, 1.3), 0, .8, .05), 0x9caab8), P(at(box(1.7, 3.6, .35), 0, 2.2, -.6), 0x8a98a6), P(at(new THREE.ConeGeometry(.9, 1.2, 4), 0, 4.55, -.6, 0, Math.PI / 4, 0, 1.2, 1, .3), 0xa9b7c5), P(at(box(.3, .7, 1.2), -.75, 1.4, 0), 0x9caab8), P(at(box(.3, .7, 1.2), .75, 1.4, 0), 0x9caab8)]);
  for (let i = 0; i < 3; i++) kit.define('Silk' + i, [P(bend(new THREE.PlaneGeometry(1.7, 5, 10, 12).translate(0, -2.5, 0), (x, y, z) => [x * (1 - .06 * S(y)), y, .16 * S(x * 5 + i * 2 + y * .3) * (1 - y * .12)]), 0xffffff), W(at(cyl(.05, .05, 2, 7), 0, 0, 0, 0, 0, Math.PI / 2)), ...Array.from({ length: 9 }, (_, k) => P(at(box(.95 - (k * 29 % 5) * .1, .07, .02), -.06, -.7 - k * .42, .24), 0x5a2f46))]);
  kit.define('Shelf', [W(at(box(2, 3, .08), 0, 1.5, -.25)), W(at(box(.1, 3, .6), -1, 1.5, 0)), W(at(box(.1, 3, .6), 1, 1.5, 0)), ...[0, 1, 2, 3].map(k => W(at(box(2, .07, .6), 0, .1 + k * .95, 0))), ...pile(30, 1, 1, 0, (x, y, z, r) => { const row = r() * 3 | 0; return P(at(cyl(.08, .08, .5, 8), -.88 + r() * 1.76, .24 + row * .95 + (r() < .4 ? .16 : 0), .05, Math.PI / 2), [0xe6c3cf, 0xb9718d, 0xf3e6dc, 0x7b3f5f, 0xd9b56a][r() * 5 | 0]); })]);
  kit.define('Crane', [W(at(box(.5, 9, .5), 0, 4.5, 0)), W(at(box(7, .4, .4), 2.4, 8.6, 0)), W(at(box(.25, 4.6, .25), 1.5, 7, 0, 0, 0, -.8)), P(at(cyl(.03, .03, 4.5, 5), 5.4, 6.3, 0), 0x2f2b28), P(at(new THREE.TorusGeometry(.25, .06, 6, 12, 4.5), 5.4, 3.9, 0), 0x3a3634), W(at(box(1.6, .3, 1.6), 0, .15, 0))]);
  kit.define('Pier', [W(at(box(2, .14, 3), 0, .95, 0)), ...[-1.2, 1.2].map(z => W(at(cyl(.13, .13, 1.4, 8), 0, .5, z)))]);
  kit.define('Flame', [L(at(new THREE.ConeGeometry(.26, .9, 7), 0, .45, 0)), L(at(new THREE.ConeGeometry(.17, .6, 6), .22, .3, .1, 0, 0, -.2)), L(at(new THREE.ConeGeometry(.15, .5, 6), -.2, .25, -.1, 0, 0, .25))]);
  kit.define('DeadTree', (() => { const R = rng(91), q = []; const br = (x, y, z, rx, rz, l, r, d) => { q.push(W(at(cyl(r, r * .6, l, 7).translate(0, l / 2, 0), x, y, z, rx, 0, rz))); const u = new THREE.Vector3(0, l, 0).applyEuler(new THREE.Euler(rx, 0, rz)); if (d) for (let k = 0; k < 3; k++) br(x + u.x, y + u.y, z + u.z, rx + (R() - .5) * 1.5, rz + (R() - .5) * 1.5, l * .66, r * .6, d - 1); }; br(0, 0, 0, 0, 0, 2.2, .22, 3); return q; })());
  kit.define('Rope', [P(at(cyl(.045, .045, 14, 7), 0, 7, 0), 0xe8d6b4), P(at(cyl(.1, .1, 1.1, 10), 0, 1.7, 0), 0xb2333c), P(at(cyl(.1, .1, .3, 10), 0, 1.7, 0, 0, 0, 0, 1.03), 0xf0e6cf)]);
  kit.define('Cablebit', [P(at(cyl(.3, .3, 2.3, 12), 0, .28, 0, 0, 0, Math.PI / 2), 0x23292d), P(at(new THREE.TorusGeometry(.32, .06, 6, 16), -.6, .28, 0, 0, Math.PI / 2), 0xd3674a)]);
  kit.define('Anchor', [P(at(cyl(.14, .14, 3, 9), 0, 1.7, 0), 0x3d4448), P(at(new THREE.TorusGeometry(1.1, .15, 7, 18, Math.PI), 0, 1.3, 0, Math.PI), 0x3d4448), P(at(box(1.6, .16, .16), 0, 2.7, 0), 0x3d4448), P(at(new THREE.TorusGeometry(.28, .08, 6, 14), 0, 3.4, 0), 0x3d4448)]);
  kit.define('Chest', [W(at(box(1, .5, .62), 0, .25, 0)), W(at(new THREE.CylinderGeometry(.31, .31, 1, 12, 1, false, 0, Math.PI), 0, .5, 0, 0, 0, Math.PI / 2)), ...[-.42, 0, .42].map(x => P(at(box(.07, .54, .66), x, .26, 0), 0xc99a48)), P(at(box(.16, .2, .05), 0, .48, .33), 0xe8c060)]);
}
