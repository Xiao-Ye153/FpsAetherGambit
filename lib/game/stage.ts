import * as THREE from 'three'
import { BGS } from './backgrounds'
export const PI = Math.PI
// Stage ringan: hanya antarmuka yang dibutuhkan fx.ts & kills.ts (tween, update, cahaya kilat, goyang kamera) + ganti latar
const G: any = { b: new THREE.BoxGeometry(1, 1, 1), s: new THREE.SphereGeometry(1, 14, 10), c: new THREE.CylinderGeometry(1, 1, 1, 14), k: new THREE.ConeGeometry(1, 1, 12) }
const pm = new Map<string, THREE.MeshStandardMaterial>()
const pmat = (c: number, e = 0) => { const k = c + '_' + e; let m = pm.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: .9, emissive: e ? c : 0, emissiveIntensity: e }); pm.set(k, m) } return m }
export class Stage {
  T: any[] = []; upd: ((dt: number) => void)[] = []; shake = 0; fl = new THREE.PointLight(0xffffff, 0, 12); PG: THREE.Group = new THREE.Group(); env = new THREE.Group()
  constructor(public scene: THREE.Scene, public hemi: THREE.HemisphereLight, public sun: THREE.DirectionalLight, public ground: THREE.Mesh, public tableMat: THREE.Material) { scene.add(this.fl, this.env) }
  tw(d: number, f: (k: number) => void) { return new Promise<void>(r => this.T.push({ t: 0, d, f, r })) }
  frame(dt: number) {
    for (const t of this.T.slice()) { t.t += dt; const k = Math.min(t.t / t.d, 1); t.f(k); if (k >= 1) { this.T.splice(this.T.indexOf(t), 1); t.r() } }
    for (const u of this.upd) u(dt); this.fl.intensity *= Math.pow(.01, dt)
  }
  setBg(i: number) {
    const d = BGS[i], s = this.scene, K = 2.6; this.env.scale.setScalar(K); this.env.position.y = 4.2 * (K - 1); this.env.children.slice().forEach(c => this.env.remove(c))
    ;(s.background as THREE.Color).set(d.sky); const f = s.fog as THREE.Fog; f.color.set(d.sky); f.near = d.fog[0] * K; f.far = d.fog[1] * K
    this.hemi.color.set(d.hemi[0]); this.hemi.groundColor.set(d.hemi[1]); this.hemi.intensity = d.hemi[2] * .9
    this.sun.color.set(d.sun[0]); this.sun.intensity = d.sun[1] * .8; this.sun.position.set(...(d.sun[2] as [number, number, number]))
    ;((this.ground.material) as THREE.MeshStandardMaterial).color.set(d.ground); (this.tableMat as THREE.MeshStandardMaterial).color.set(d.table); this.ground.visible = !d.noGround
    for (const p of d.props()) {
      const t = p[0]; let o: THREE.Mesh
      if (t === 'b') { o = new THREE.Mesh(G.b, pmat(p[7], p[8] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[5], p[6]) }
      else if (t === 'c' || t === 'k') { o = new THREE.Mesh(G[t], pmat(p[6], p[7] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[5], p[4]) }
      else { o = new THREE.Mesh(G.s, pmat(p[5], p[6] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[4] * (p[7] || 1), p[4]) }
      o.updateMatrix(); o.matrixAutoUpdate = false; this.env.add(o)
    }
  }
}
