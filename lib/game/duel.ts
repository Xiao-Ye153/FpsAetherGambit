import * as THREE from 'three'
import { toon, WHITE, BLACK } from './pieces'
import { makePiece } from './skins'
import { BGS } from './backgrounds'
import { tex } from './vfx'
const V = THREE.Vector3
// hp, dmg, cooldown, kecepatan peluru (0 = jarak dekat), spread
const W: any = { p: { hp: 100, d: 22, cd: .45, sp: 0, sx: 0 }, n: { hp: 110, d: 34, cd: .95, sp: 40, sx: 0 }, b: { hp: 90, d: 17, cd: .5, sp: 120, sx: .005 },
  r: { hp: 140, d: 60, cd: 1.5, sp: 400, sx: 0 }, q: { hp: 100, d: 6, cd: .09, sp: 110, sx: .03 }, k: { hp: 160, d: 42, cd: .65, sp: 0, sx: 0 } }
export const SKILL: any = { p: ['Dash', 'Dinding pion'], n: ['Gallop', 'Lompat tombak'], b: ['Dash', 'Blink'], r: ['Dash', 'Perisai'], q: ['Dash', 'Heal'], k: ['Dash', 'Hantaman'] }
export const inp = { mx: 0, mz: 0, fire: false, dash: false, abil: false, lx: 0, ly: 0 }
export type Hud = { hp: number; ehp: number; msg: string; big: string; dc: number; ac: number; hpv?: number; ehpv?: number; hit?: boolean }
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

export async function runDuel(R: THREE.WebGLRenderer, pt: string, et: string, ui: (h: Hud) => void, sk = 0, bg = 0, rig: any = null): Promise<boolean> {
  const cv = R.domElement, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(cv.clientWidth < cv.clientHeight ? 88 : 75, cv.clientWidth / cv.clientHeight, .1, 80)
  const BD = BGS[bg]; sc.background = new THREE.Color(BD.sky); sc.fog = new THREE.Fog(BD.sky, 20, 46)
  sc.add(new THREE.HemisphereLight(BD.hemi[0], BD.hemi[1], BD.hemi[2] * 1.3)); const sun = new THREE.DirectionalLight(BD.sun[0], BD.sun[1] * .8); sun.position.set(6, 14, 8); sc.add(sun)
  // lantai papan catur, dinding kayu, pintu merah muda di ujung
  const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d')!; x.fillStyle = '#e5cfa6'; x.fillRect(0, 0, 2, 2); x.fillStyle = '#3a3a3d'; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1)
  const tx = new THREE.CanvasTexture(c); tx.magFilter = THREE.NearestFilter; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(8, 8)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 32), new THREE.MeshToonMaterial({ map: tx })); fl.rotation.x = -Math.PI / 2; sc.add(fl)
  const wm = toon(BD.table); for (const [px, pz, ry] of [[0, -16, 0], [0, 16, Math.PI], [-16, 0, Math.PI / 2], [16, 0, -Math.PI / 2]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(32, 12), wm); w.position.set(px, 6, pz); w.rotation.y = ry; sc.add(w) }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), toon(BD.acc)); door.position.set(0, 4.5, -15.9); sc.add(door)
  const cover: any[] = []; const addCover = (px: number, pz: number, t: string, w: boolean, life = 0) => { const m = makePiece(sk, t, w); m.scale.setScalar(2.6); m.position.set(px, 0, pz); sc.add(m); cover.push({ x: px, z: pz, r: 1, h: 2.8, m, life }) }
  for (let i = 0; i < 5; i++) { const px = (Math.random() - .5) * 18, pz = (Math.random() - .5) * 12; if (Math.abs(px) > 2.6) addCover(px, pz, 'prnbpb'[i % 6], i % 2 === 1) }
  const mk = (t: string, col: number, z: number, hp0: number) => ({ t, p: new V(0, 0, z), yaw: z > 0 ? 0 : Math.PI, hp: hp0, max: hp0, cd: 1, ds: 0, ab: 0, dt: 0, dv: new V(), sh: 0, m: null as any })
  const me = mk(pt, WHITE, 11, W[pt].hp), en = mk(et, BLACK, -11, W[et].hp); me.yaw = 0; en.yaw = Math.PI
  en.m = makePiece(sk, et, false); en.m.scale.setScalar(2.2); sc.add(en.m)
  // "lengan" bidak di depan kamera
  const sword = () => { const g = new THREE.Group(), add = (gm: any, col: number, y: number) => { const m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: col })); m.position.y = y; g.add(m) }
    add(new THREE.BoxGeometry(.07, .7, .02), 0xdfe8f2, .48); add(new THREE.ConeGeometry(.05, .14, 4), 0xdfe8f2, .9); add(new THREE.BoxGeometry(.26, .05, .07), 0xd9a63a, .11); add(new THREE.CylinderGeometry(.03, .03, .2, 8), 0x5a3420, 0); return g }
  const melee = !W[pt].sp, arm = new THREE.Group()
  if (melee) arm.add(sword()); else { const c0 = new THREE.Mesh(new THREE.ConeGeometry(.1, .9, 8), toon(WHITE)); c0.rotation.x = -Math.PI / 2; arm.add(c0) }
  const arc = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: tex('slash'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false })); arc.position.set(0, -.05, -1)
  const place = () => { const hw = .9 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect; arm.position.set(hw * .55, -.45, -.9); arc.scale.setScalar(Math.min(1.3, hw * 1.8)) }; place(); cam.add(arm, arc); sc.add(cam)
  if (!W[et].sp) { const s2 = sword(); s2.scale.setScalar(.75); s2.position.set(.42, .45, .1); s2.rotation.x = .5; en.m.add(s2) }
  const top = new THREE.Box3().setFromObject(en.m).max.y
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('hit'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sc.add(spark)
  const hb = new THREE.Group(), hbFg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .12), new THREE.MeshBasicMaterial({ color: 0xff5a4a, depthTest: false })), hbBg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .65, depthTest: false }))
  hbBg.renderOrder = 998; hbFg.renderOrder = 999; hbFg.position.z = .01; hb.add(hbBg, hbFg); sc.add(hb)
  const bullets: any[] = [], flash = new THREE.Mesh(new THREE.SphereGeometry(.12), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }))
  let sw = 0, hm = 0, pitch = 0, over = false, live = false, tm = 0, msg = ''; const keys: any = {}
  const eye = (a: any) => new V(a.p.x, 1.5, a.p.z), push = (a: any) => { a.p.x = Math.max(-14.5, Math.min(14.5, a.p.x)); a.p.z = Math.max(-14.5, Math.min(14.5, a.p.z)); for (const k of cover) { const dx = a.p.x - k.x, dz = a.p.z - k.z, d = Math.hypot(dx, dz), m = k.r + .5; if (d < m && d > 0) { a.p.x = k.x + dx / d * m; a.p.z = k.z + dz / d * m } } }
  const hurt = (a: any, d: number) => { a.hp = Math.max(0, a.hp - d * (a.sh > 0 ? .25 : 1)) }
  const spawn = (a: any, o: any, d: any, w: any, tg: any) => bullets.push({ p: o.clone(), d: d.clone(), s: w.sp, dmg: w.d, tg, life: 1.5, m: (() => { const m = flash.clone(); m.scale.setScalar(w.sp < 60 ? 1.6 : 1); sc.add(m); return m })() })
  const fire = (a: any, tg: any, dir: any) => { const w = W[a.t]; if (a.cd > 0 || !live) return; a.cd = w.cd
    if (!w.sp) { if (a === me) sw = .28; const to = tg.p.clone().sub(a.p); if (to.length() < 3.8 && to.normalize().dot(new V(dir.x, 0, dir.z).normalize()) > .5) { hurt(tg, w.d * (a === me ? 1.4 : 1)); if (a === me) hm = .18 } return }
    const d = dir.clone().add(new V((Math.random() - .5) * w.sx, (Math.random() - .5) * w.sx, (Math.random() - .5) * w.sx)).normalize(); spawn(a, eye(a).add(d.clone().multiplyScalar(.8)), d, w, tg) }
  const dash = (a: any, d: any) => { if (a.ds > 0 || !live) return; a.ds = W[a.t].sp ? 2.5 : 1.4; a.dt = .18; a.dv.copy(d).setY(0).normalize().multiplyScalar(22) }
  const ability = (a: any, tg: any, fw: any) => { if (a.ab > 0 || !live) return; a.ab = 6; const f = fw.clone().setY(0).normalize()
    if (a.t === 'p') for (const s of [-2.2, 0, 2.2]) { const q = a.p.clone().add(f.clone().multiplyScalar(3)).add(new V(-f.z, 0, f.x).multiplyScalar(s)); addCover(q.x, q.z, 'p', true, 4) }
    if (a.t === 'n') { a.p.add(f.clone().multiplyScalar(9)); push(a); if (a.p.distanceTo(tg.p) < 4) hurt(tg, 22) }
    if (a.t === 'b') { a.p.add(f.clone().multiplyScalar(9)); push(a) }
    if (a.t === 'r') a.sh = 3
    if (a.t === 'q') a.hp = Math.min(a.max, a.hp + 30)
    if (a.t === 'k' && a.p.distanceTo(tg.p) < 5) hurt(tg, 30) }
  const key = (e: KeyboardEvent, v: boolean) => { keys[e.code] = v; if (v && e.code === 'ShiftLeft') inp.dash = true; if (v && e.code === 'KeyE') inp.abil = true }
  const kd = (e: KeyboardEvent) => key(e, true), ku = (e: KeyboardEvent) => key(e, false)
  const mm = (e: MouseEvent) => { if (document.pointerLockElement === cv) { me.yaw -= e.movementX * .0025; pitch = Math.max(-1.2, Math.min(1.2, pitch - e.movementY * .0025)) } }
  const md = () => { if (document.pointerLockElement !== cv && !('ontouchstart' in window)) cv.requestPointerLock?.(); inp.fire = true }, mu = () => { inp.fire = false }
  let lt: any = null; const ts = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (t.clientX > innerWidth / 2) lt = { id: t.identifier, x: t.clientX, y: t.clientY } }
  const tmv = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (lt && t.identifier === lt.id) { me.yaw -= (t.clientX - lt.x) * .006; pitch = Math.max(-1.2, Math.min(1.2, pitch - (t.clientY - lt.y) * .006)); lt.x = t.clientX; lt.y = t.clientY } }
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('mousemove', mm); cv.addEventListener('mousedown', md); addEventListener('mouseup', mu); cv.addEventListener('touchstart', ts); cv.addEventListener('touchmove', tmv)
  const rs = () => { cam.aspect = cv.clientWidth / cv.clientHeight; cam.fov = cam.aspect < 1 ? 88 : 75; cam.updateProjectionMatrix(); place() }; addEventListener('resize', rs)
  let last = performance.now(), res!: (v: boolean) => void; const done = new Promise<boolean>(r => res = r)
  const hud = (big = '') => ui({ hp: me.hp / me.max, ehp: en.hp / en.max, msg, big, dc: Math.max(0, me.ds), ac: Math.max(0, me.ab), hpv: Math.ceil(me.hp), ehpv: Math.ceil(en.hp), hit: hm > 0 })
  const loop = (now: number) => { if (over) return; requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, .05); last = now; tm += live ? dt : 0
    for (const a of [me, en]) { a.cd -= dt; a.ds -= dt; a.ab -= dt; a.sh -= dt; if (a.dt > 0) { a.dt -= dt; a.p.addScaledVector(a.dv, dt) } }
    for (const k of cover) if (k.life && (k.life -= dt) <= 0) { sc.remove(k.m); k.r = 0; k.h = 0; k.x = 999 }
    me.yaw -= inp.lx * .007; pitch = Math.max(-1.2, Math.min(1.2, pitch - inp.ly * .007)); inp.lx = inp.ly = 0
    const fw = new V(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)), rt = new V(-fw.z, 0, fw.x).negate(), aim = new V(-Math.sin(me.yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(me.yaw) * Math.cos(pitch))
    if (live) { const mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + inp.mx, mz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + inp.mz, sp = 7 * (me.t === 'k' ? 1.1 : 1)
      me.p.addScaledVector(fw, -mz * sp * dt).addScaledVector(rt, -mx * sp * dt)
      if (inp.fire) { const te = eye(en).sub(eye(me)).normalize(); fire(me, en, Math.acos(Math.min(1, aim.dot(te))) < .16 ? aim.clone().lerp(te, .65).normalize() : aim) } if (inp.dash || keys.ShiftLeft && false) { dash(me, mz || mx ? fw.clone().multiplyScalar(-mz).addScaledVector(rt, -mx) : fw); inp.dash = false } if (inp.abil) { ability(me, en, fw); inp.abil = false }
      // AI musuh: dekati/jaga jarak, strafe, tembak kalau tidak terhalang
      const to = me.p.clone().sub(en.p), dist = to.length(); en.yaw = Math.atan2(-to.x, -to.z); const ef = to.clone().setY(0).normalize(), er = new V(-ef.z, 0, ef.x), want = W[en.t].sp ? 8 : 2.2
      en.p.addScaledVector(ef, (dist > want ? 1 : -.6) * 4.5 * dt).addScaledVector(er, Math.sin(tm * 1.3) * 2.5 * dt)
      const dir = eye(me).add(new V(0, -.2, 0)).sub(eye(en)).normalize(); fire(en, me, dir.add(new V((Math.random() - .5) * .24, (Math.random() - .5) * .14, (Math.random() - .5) * .24)).normalize())
      if (Math.random() < dt * .1) dash(en, er.clone().multiplyScalar(Math.random() < .5 ? 1 : -1)); if (en.hp < en.max * .5 && Math.random() < dt) ability(en, me, ef) }
    push(me); push(en); en.m.position.copy(en.p); en.m.rotation.y = en.yaw + Math.PI
    cam.position.set(me.p.x, 1.55, me.p.z); cam.rotation.set(pitch, me.yaw, 0, 'YXZ'); hm -= dt; sw -= dt; const sk2 = sw > 0 ? Math.sin((1 - sw / .28) * Math.PI) : 0; if (melee) arm.rotation.set(-.55 - sk2 * .9, 0, -.25 + sk2 * 1.5); arc.material.opacity = sk2; arc.rotation.z = .6 - sk2 * 1.6
    spark.visible = hm > 0; spark.position.set(en.p.x, top * .6, en.p.z); spark.scale.setScalar(2.6 - hm * 6); hb.position.set(en.p.x, top + .3, en.p.z); hb.quaternion.copy(cam.quaternion); const hr = Math.max(.001, en.hp / en.max); hbFg.scale.x = hr; hbFg.position.x = -.8 * (1 - hr)
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; let dead = (b.life -= dt) <= 0; const steps = Math.ceil(b.s * dt / .5)
      for (let s = 0; s < steps && !dead; s++) { b.p.addScaledVector(b.d, b.s * dt / steps); if (Math.abs(b.p.x) > 16 || Math.abs(b.p.z) > 16 || b.p.y < 0 || b.p.y > 11) dead = true
        for (const k of cover) if (k.h && b.p.y < k.h && Math.hypot(b.p.x - k.x, b.p.z - k.z) < k.r) dead = true
        if (Math.hypot(b.p.x - b.tg.p.x, b.p.z - b.tg.p.z) < 1.15 && b.p.y > 0 && b.p.y < 2.6) { hurt(b.tg, b.dmg * (b.tg === en ? 1.4 : 1)); if (b.tg === en) hm = .18; dead = true } }
      b.m.position.copy(b.p); if (dead) { sc.remove(b.m); bullets.splice(i, 1) } }
    const lim = 45; if (live && (me.hp <= 0 || en.hp <= 0 || tm > lim)) { live = false; over = true; msg = me.hp / me.max >= en.hp / en.max && me.hp > 0 ? 'Menang!' : 'Kalah'; hud(); res(me.hp / me.max >= en.hp / en.max && me.hp > 0); return }
    msg = 'Waktu ' + Math.max(0, Math.ceil(lim - tm)); hud(live ? '' : msg === '' ? '' : ''); (rig ? rig.render(sc, cam) : R.render(sc, cam)) }
  me.yaw = 0; requestAnimationFrame(loop)
  for (const n of ['3', '2', '1', 'GO']) { hud(n); await wait(n === 'GO' ? 450 : 700) } live = true; hud('')
  const win = await done; hud(win ? 'Menang!' : 'Kalah'); await wait(1100)
  removeEventListener('resize', rs); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('mousemove', mm); cv.removeEventListener('mousedown', md); removeEventListener('mouseup', mu); cv.removeEventListener('touchstart', ts); cv.removeEventListener('touchmove', tmv)
  if (document.pointerLockElement === cv) document.exitPointerLock(); inp.fire = false; return win
}
