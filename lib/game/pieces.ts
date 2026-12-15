import * as THREE from 'three'
const PR: Record<string, number[][]> = {
  p: [[0,0],[.32,0],[.34,.08],[.2,.16],[.12,.42],[.2,.46],[.12,.52],[.17,.62],[.13,.74],[.07,.8],[0,.82]],
  r: [[0,0],[.34,0],[.36,.08],[.24,.16],[.2,.56],[.3,.62],[.3,.8],[.22,.8],[.22,.72],[0,.72]],
  b: [[0,0],[.34,0],[.36,.08],[.2,.16],[.12,.5],[.22,.58],[.14,.82],[.06,.94],[0,.98]],
  q: [[0,0],[.36,0],[.38,.08],[.22,.18],[.14,.6],[.28,.74],[.2,.86],[.1,.96],[0,1.02]],
  k: [[0,0],[.38,0],[.4,.08],[.24,.18],[.16,.62],[.3,.76],[.2,.9],[0,.94]],
  n: [[0,0],[.34,0],[.36,.08],[.22,.18],[.2,.34],[0,.34]],
}
export const NAME: Record<string, string> = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }
const grad = new THREE.DataTexture(new Uint8Array([110, 180, 255]), 3, 1, THREE.LuminanceFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true
const mats = new Map<number, THREE.MeshToonMaterial>()
export const toon = (c: number) => { let m = mats.get(c); if (!m) { m = new THREE.MeshToonMaterial({ color: c, gradientMap: grad }); mats.set(c, m) } return m }
const geo = new Map<string, THREE.BufferGeometry>()
const lathe = (t: string) => { let g = geo.get(t); if (!g) { g = new THREE.LatheGeometry(PR[t].map(([r, y]) => new THREE.Vector2(r, y)), 20); geo.set(t, g) } return g }
export const WHITE = 0xdcc19a, BLACK = 0x2c2c30
export function makePiece(t: string, color: number) {
  const g = new THREE.Group(), m = toon(color), add = (geom: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0) => { const o = new THREE.Mesh(geom, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o }
  add(lathe(t))
  if (t === 'k') { add(new THREE.BoxGeometry(.08, .26, .08), 0, 1.06); add(new THREE.BoxGeometry(.24, .08, .08), 0, 1.08) }
  if (t === 'n') { add(new THREE.BoxGeometry(.26, .56, .34), 0, .6, -.02, .25); add(new THREE.BoxGeometry(.22, .2, .34), 0, .82, .2, .1) }
  return g
}
