import * as THREE from 'three'
import { makePiece } from './skins'
// Layar VS: latar terbelah diagonal (gelap | krem) + dua bidak 3D besar yang meluncur masuk dan berputar pelan, seperti referensi
export async function runVS(R: THREE.WebGLRenderer, rig: any, sk: number, left: string, right: string, ms = 2100) {
  const W = R.domElement.clientWidth, H = R.domElement.clientHeight, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W / H, .1, 100)
  cam.position.set(0, 2.4, 9); cam.lookAt(0, .2, 0)
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(256, Math.round(512 * H / W)); const x = c.getContext('2d')!, cw = c.width, ch = c.height
  let g = x.createLinearGradient(0, 0, cw, ch); g.addColorStop(0, '#5a5a5f'); g.addColorStop(1, '#303034'); x.fillStyle = g; x.fillRect(0, 0, cw, ch)
  g = x.createLinearGradient(cw, 0, 0, ch); g.addColorStop(0, '#f0dcb4'); g.addColorStop(1, '#d9bf92'); x.fillStyle = g; x.beginPath(); x.moveTo(cw * .47, 0); x.lineTo(cw, 0); x.lineTo(cw, ch); x.lineTo(cw * .53, ch); x.closePath(); x.fill()
  x.strokeStyle = '#fff'; x.lineWidth = cw * .012; x.beginPath(); x.moveTo(cw * .47, 0); x.lineTo(cw * .53, ch); x.stroke()
  for (const [px, col] of [[.27, 'rgba(0,0,0,.45)'], [.77, 'rgba(60,40,10,.35)']] as any) { const rg = x.createRadialGradient(cw * px + cw * .05, ch * .66, 0, cw * px + cw * .05, ch * .66, cw * .24); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, cw, ch) }
  sc.background = new THREE.CanvasTexture(c)
  sc.add(new THREE.HemisphereLight(0xffffff, 0x555560, .9)); const d = new THREE.DirectionalLight(0xffeedd, 1.5); d.position.set(-3, 6, 6); sc.add(d); const rim = new THREE.DirectionalLight(0x88aaff, .8); rim.position.set(4, 2, -4); sc.add(rim)
  const vh = 2 * 9.2 * Math.tan(16 * Math.PI / 180), vw = vh * W / H, ps: any[] = []
  for (const [t, white, side] of [[left, true, -1], [right, false, 1]] as any) {
    const p = makePiece(sk, t, white), bb = new THREE.Box3().setFromObject(p), sz = new THREE.Vector3(); bb.getSize(sz); p.scale.setScalar(Math.min(vh * .5 / sz.y, vw * .4 / Math.max(sz.x, sz.z)))
    const bb2 = new THREE.Box3().setFromObject(p); p.position.y = -bb2.min.y - vh * .22; p.userData = { side, x: side * vw * .25, y: p.position.y }; p.rotation.x = .55; sc.add(p); ps.push(p) }
  const t0 = performance.now(); let alive = true
  const loop = (n: number) => { if (!alive) return; requestAnimationFrame(loop); const t = (n - t0) / 1000, k = Math.min(1, t / .55), e = 1 - Math.pow(1 - k, 3)
    ps.forEach(p => { p.position.x = p.userData.x + p.userData.side * vw * .7 * (1 - e); p.position.y = p.userData.y + Math.sin(t * 2) * .05; p.rotation.y = t * .7 * -p.userData.side + (1 - e) * 2 * p.userData.side })
    rig ? rig.render(sc, cam) : R.render(sc, cam) }
  requestAnimationFrame(loop); await new Promise(r => setTimeout(r, ms)); alive = false; (sc.background as THREE.Texture).dispose()
}
