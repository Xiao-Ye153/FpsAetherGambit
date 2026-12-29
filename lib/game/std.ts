import * as THREE from 'three'
// Bidak Staunton standar turnamen: badan lathe berdetail, kepala kuda dari siluet yang di-extrude
const base = [[0, 0], [.36, 0], [.38, .05], [.36, .1], [.3, .12], [.31, .16], [.25, .2]]
const PR: any = {
  p: [...base, [.15, .3], [.11, .46], [.21, .5], [.21, .53], [.1, .56], [.16, .63], [.17, .7], [.13, .78], [.06, .82], [0, .83]],
  r: [...base, [.2, .3], [.18, .62], [.27, .68], [.27, .9], [.18, .9], [.18, .82], [0, .82]],
  b: [...base, [.16, .34], [.11, .66], [.23, .7], [.23, .73], [.12, .76], [.17, .86], [.17, .94], [.09, 1.08], [.03, 1.11], [.06, 1.15], [.04, 1.19], [0, 1.2]],
  q: [...base, [.17, .36], [.12, .82], [.25, .86], [.25, .9], [.14, .93], [.23, 1.16], [.14, 1.14], [.1, 1.22], [.04, 1.24], [.07, 1.29], [.04, 1.34], [0, 1.35]],
  k: [...base, [.18, .36], [.13, .9], [.27, .94], [.27, .98], [.15, 1.02], [.22, 1.24], [.1, 1.3], [0, 1.31]],
  n: [...base, [.24, .28], [.25, .34], [0, .34]],
}
const geo: any = {}
const lathe = (t: string) => geo[t] || (geo[t] = new THREE.LatheGeometry(PR[t].map(([r, y]: number[]) => new THREE.Vector2(r, y)), 40))
const horse = () => { if (geo.h) return geo.h; const s = new THREE.Shape(); s.moveTo(-.22, .3); s.quadraticCurveTo(-.3, .72, -.12, .98); s.lineTo(-.1, 1.14); s.lineTo(.02, 1.02); s.quadraticCurveTo(.2, .96, .36, .76); s.lineTo(.32, .64); s.lineTo(.2, .66); s.lineTo(.06, .7); s.quadraticCurveTo(.22, .5, .22, .3); s.closePath()
  const g: any = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .045, bevelThickness: .05, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -.08); g.rotateY(-Math.PI / 2); return (geo.h = g) }
export function stdPiece(t: string, mat: THREE.Material) {
  const g = new THREE.Group(), add = (gm: any, y = 0) => { const m = new THREE.Mesh(gm, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m) }
  add(lathe(t))
  if (t === 'n') add(horse())
  if (t === 'k') { add(new THREE.BoxGeometry(.07, .24, .07), 1.42); add(new THREE.BoxGeometry(.2, .07, .07), 1.45) }
  return g
}
