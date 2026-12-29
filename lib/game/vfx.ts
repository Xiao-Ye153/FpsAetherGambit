import * as THREE from 'three'
// Tekstur dari VFX Essentials Free & Pixel Dreamer (putih/warna di atas hitam, dipakai dengan additive blending)
const loader = new THREE.TextureLoader(), T: any = {}
export const tex = (n: string): THREE.Texture => { if (!T[n]) { T[n] = loader.load('/vfx/' + n + '.jpg'); if (n.endsWith('fb')) T[n].repeat.set(1 / 8, 1 / 8) } return T[n] }
;['slash', 'slash2', 'bolt', 'seal', 'hit', 'puff', 'ring', 'circle', 'star', 'boomfb', 'swirlfb', 'sparkfb'].forEach(tex)
const spr = (n: string, color: number) => new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(n), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
const drop = (st: any, o: any) => { st.scene.remove(o); o.material.dispose() }
// billboard: membesar lalu memudar
export const sprite = (st: any, n: string, p: any, color: number, s0: number, s1: number, d: number, rot = 0, rise = 0) => { const o: any = spr(n, color); o.position.copy(p); o.material.rotation = rot; st.scene.add(o); const y = p.y
  st.tw(d, (k: number) => { const s = s0 + (s1 - s0) * (1 - (1 - k) * (1 - k)); o.scale.set(s, s, 1); o.material.opacity = Math.min(1, (1 - k) * 1.8); o.position.y = y + rise * k }).then(() => drop(st, o)) }
// flipbook 8x8 (ledakan, pusaran, percikan)
export const flip = (st: any, n: string, p: any, color: number, size: number, d: number) => { const o: any = spr(n, color), t = tex(n); o.position.copy(p); o.scale.set(size, size, 1); st.scene.add(o)
  st.tw(d, (k: number) => { const f = Math.min(63, Math.floor(k * 64)); t.offset.set((f % 8) / 8, 1 - (Math.floor(f / 8) + 1) / 8) }).then(() => drop(st, o)) }
// datar di lantai: lingkaran sihir & gelombang kejut
export const decal = (st: any, n: string, p: any, color: number, s0: number, s1: number, d: number, spin = 0) => { const o: any = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(n), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
  o.position.copy(p).setY(.09); o.rotation.x = -Math.PI / 2; st.scene.add(o)
  st.tw(d, (k: number) => { const s = s0 + (s1 - s0) * Math.min(1, k * 2.5); o.scale.set(s, s, 1); o.rotation.z = spin * k; o.material.opacity = Math.min(1, (1 - k) * 2.5) }).then(() => { drop(st, o); o.geometry.dispose() }) }
