import * as THREE from 'three'

/* Organic geometry generators: things that must not look like boxes. */

const smooth = (t) => t * t * (3 - 2 * t)

/** computeVertexNormals, then replace degenerate (NaN / zero) normals: a single NaN pixel would blank the frame through bloom. */
function safeNormals(g) {
  g.computeVertexNormals()
  const n = g.attributes.normal
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i), y = n.getY(i), z = n.getZ(i)
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || x * x + y * y + z * z < 1e-8) n.setXYZ(i, 0, 1, 0)
  }
  n.needsUpdate = true
}

/** Pillow: a box inflated in the middle and pinched at the seams. */
export function pillowGeometry(w, h, d, { puff = 1, seed = 0 } = {}) {
  const g = new THREE.BoxGeometry(1, 1, 1, 18, 6, 18)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const ex = Math.abs(v.x * 2)
    const ez = Math.abs(v.z * 2)
    const edge = Math.max(ex ** 3, ez ** 3)
    // thickness collapses toward the seam
    v.y *= 1 - 0.88 * edge
    // corners pull in, sides bow out slightly
    v.x *= 1 - 0.07 * ez ** 2
    v.z *= 1 - 0.07 * ex ** 2
    // soft irregularity
    v.y += Math.sin(v.x * 7 + seed) * Math.cos(v.z * 5 + seed) * 0.03 * (1 - edge) * Math.sign(v.y || 1)
    v.set(v.x * w, v.y * h * puff, v.z * d)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  safeNormals(g)
  return g
}

/**
 * Cloth draped over a rectangular top (W × L) at y = 0, falling `drop` over the
 * long sides and `footDrop` over the +z end. Gentle folds on top, hem ripples
 * on the hanging parts.
 */
export function drapeGeometry({ W, L, drop = 0.25, footDrop = 0.25, puff = 0.03, R = 0.05, folds = 1, seed = 1, seg = [48, 64] }) {
  const halfW = W / 2
  const halfL = L / 2
  const uMax = halfW + drop
  const vMax = halfL + footDrop
  const g = new THREE.PlaneGeometry(uMax * 2, halfL + vMax, seg[0], seg[1])
  g.rotateX(-Math.PI / 2) // into XZ plane; z from -(halfL+vMax)/2 … +
  const p = g.attributes.position
  const arc = (Math.PI / 2) * R
  const bend = (d) => (d < arc ? [R * Math.sin(d / R), -R * (1 - Math.cos(d / R))] : [R, -R - (d - arc)])
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i)
    const vz = p.getZ(i) + (halfL + vMax) / 2 - halfL // map to [-halfL, vMax]
    const overX = Math.max(0, Math.abs(u) - halfW)
    const overZ = Math.max(0, vz - halfL)
    const [bx, by] = bend(overX)
    const [bz, bzy] = bend(overZ)
    let x = Math.sign(u) * (Math.min(Math.abs(u), halfW) + (overX > 0 ? bx : 0))
    let z = Math.min(vz, halfL) + (overZ > 0 ? bz : 0)
    let y = (overX > 0 ? by : 0) + (overZ > 0 ? bzy : 0)
    // top puff + folds
    const inside = (1 - Math.min(1, overX / R)) * (1 - Math.min(1, overZ / R))
    const cx = Math.min(Math.abs(u) / halfW, 1)
    y += inside * (puff * (1 - cx ** 4) + folds * 0.006 * Math.sin(u * 9 + vz * 4 + seed) * Math.sin(vz * 6 - seed))
    // hem ripples on hanging parts
    const hangX = smooth(Math.min(1, overX / (drop * 0.6 + 1e-6)))
    const hangZ = smooth(Math.min(1, overZ / (footDrop * 0.6 + 1e-6)))
    x += Math.sign(u) * hangX * 0.009 * (0.6 + 0.4 * Math.sin(vz * 7 + seed)) * Math.sin(vz * 9 + seed * 2)
    z += hangZ * 0.008 * Math.sin(u * 8 + seed)
    p.setXYZ(i, x, y, z)
  }
  safeNormals(g)
  return g
}

/** Curtain panel with pinch-pleat folds (local: x across, y down from top, z depth). */
export function curtainGeometry(width, height, { folds = 9, depth = 0.05, seed = 0 } = {}) {
  const g = new THREE.PlaneGeometry(width, height, folds * 8, 24)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const t = (y + height / 2) / height // 0 bottom → 1 top
    const ph = (x / width) * folds * Math.PI * 2 + seed
    const amp = depth * (0.85 + 0.15 * Math.sin(x * 3 + seed)) * (1 + (1 - t) * 0.25)
    p.setZ(i, Math.sin(ph) * amp)
  }
  safeNormals(g)
  return g
}

/** Revolved profile (vases, lamp bases, feet). points = [[r, y], …] */
export function lathe(points, seg = 40) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg)
}
