// What the player can bump into and stand on.
import { clamp } from './util.js';
export class World {
  constructor() { this.solids = []; this.floors = []; this.plots = []; }
  // Rectangle centred at local (x, z) of a frame. y0..y1 is the height range it blocks.
  solid(f, x, z, w, d, y1 = 99, y0 = 0) { const p = f.world(x, 0, z), o = { x: p.x, z: p.z, c: Math.cos(f.ry), s: Math.sin(f.ry), hw: w / 2, hd: d / 2, y0, y1 }; this.solids.push(o); return o; }
  post(f, x, z, r, y1 = 99, y0 = 0) { const p = f.world(x, 0, z), o = { x: p.x, z: p.z, r, y0, y1 }; this.solids.push(o); return o; }
  // Walkable surface; height runs from ya at local -x to yb at local +x.
  floor(f, x, z, w, d, ya, yb = ya) { const p = f.world(x, 0, z); this.floors.push({ x: p.x, z: p.z, c: Math.cos(f.ry), s: Math.sin(f.ry), hw: w / 2, hd: d / 2, ya, yb }); }
  remove(o) { this.solids = this.solids.filter(s => s !== o); }
  groundAt(x, z, feet) {
    let h = 0;
    for (const f of this.floors) {
      const dx = x - f.x, dz = z - f.z, lx = dx * f.c - dz * f.s, lz = dx * f.s + dz * f.c;
      if (Math.abs(lx) > f.hw || Math.abs(lz) > f.hd) continue;
      const y = f.ya + (f.yb - f.ya) * (lx / f.hw * .5 + .5); if (y <= feet + .55 && y > h) h = y;
    }
    return h;
  }
  // Pushes p (x, z) out of everything solid at the height of the feet. Returns true if it touched something.
  resolve(p, r, feet, tall = 1.7) {
    let hit = false;
    for (let pass = 0; pass < 2; pass++) for (const o of this.solids) {
      if (feet >= o.y1 - .5 || feet + tall <= o.y0) continue;
      const dx = p.x - o.x, dz = p.z - o.z;
      if (o.r) { const m = o.r + r, q = dx * dx + dz * dz; if (q < m * m) { const l = Math.sqrt(q) || 1e-4; p.x = o.x + dx / l * m; p.z = o.z + dz / l * m; hit = true; } continue; }
      const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
      if (Math.abs(lx) >= o.hw + r || Math.abs(lz) >= o.hd + r) continue;
      let nx, nz; const qx = clamp(lx, -o.hw, o.hw), qz = clamp(lz, -o.hd, o.hd), ex = lx - qx, ez = lz - qz, l = Math.hypot(ex, ez);
      if (l >= r) continue;
      if (l > 1e-5) { nx = qx + ex / l * r; nz = qz + ez / l * r; }
      else if (o.hw - Math.abs(lx) < o.hd - Math.abs(lz)) { nx = Math.sign(lx || 1) * (o.hw + r); nz = lz; }
      else { nx = lx; nz = Math.sign(lz || 1) * (o.hd + r); }
      p.x = o.x + nx * o.c + nz * o.s; p.z = o.z - nx * o.s + nz * o.c; hit = true;
    }
    return hit;
  }
  // Building plots, so nothing is built on top of anything else.
  claim(x, z, w, d, ry, kind) { this.plots.push({ x, z, w, d, ry, kind }); }
  isFree(x, z, w, d, ry, gap = 0) {
    const A = corners(x, z, w + gap, d + gap, ry);
    return !this.plots.some(p => overlap(A, corners(p.x, p.z, p.w, p.d, p.ry)));
  }
}
export function corners(x, z, w, d, ry) { const c = Math.cos(ry), s = Math.sin(ry); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2 * c + b * d / 2 * s, z - a * w / 2 * s + b * d / 2 * c]); }
function overlap(A, B) {
  for (const P of [A, B]) for (let i = 0; i < 2; i++) {
    const nx = P[i + 1][1] - P[i][1], nz = P[i][0] - P[i + 1][0], f = Q => { const v = Q.map(q => q[0] * nx + q[1] * nz); return [Math.min(...v), Math.max(...v)]; };
    const a = f(A), b = f(B); if (a[1] <= b[0] || b[1] <= a[0]) return false;
  }
  return true;
}
