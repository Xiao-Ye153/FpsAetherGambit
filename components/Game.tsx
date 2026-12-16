'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { init, gen, ap } from '../lib/engine/chess'
import { toon, NAME } from '../lib/game/pieces'
import { SKINS, applySkin, makePiece } from '../lib/game/skins'
import { loadWood, WOOD } from '../lib/game/wood'
import { Stage } from '../lib/game/stage'
import { Fx } from '../lib/game/fx'
import { KILLS } from '../lib/game/kills'
import { BGS } from '../lib/game/backgrounds'
import { au } from '../lib/game/audio'
import { runDuel, inp, SKILL, Hud } from '../lib/game/duel'
const VAL: any = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const wp = (i: number) => new THREE.Vector3((i & 7) - 3.5, 0, (i >> 3) - 3.5)
const isW = (p: string) => p === p.toUpperCase()

export default function Game() {
  const cv = useRef<HTMLCanvasElement>(null), api = useRef<any>({})
  const [phase, setPhase] = useState<'menu' | 'board' | 'vs' | 'duel' | 'end'>('menu')
  const [hud, setHud] = useState<Hud>({ hp: 1, ehp: 1, msg: '', big: '', dc: 0, ac: 0 })
  const [vs, setVs] = useState(['p', 'p']), [info, setInfo] = useState('Giliran putih'), [won, setWon] = useState(true), [pt, setPt] = useState('p'), [skin, setSkin] = useState(0), [bg, setBgS] = useState(0), pick = (i: number) => { setSkin(i); api.current.setSkin(i) }, pickBg = (i: number) => { setBgS(i); api.current.setBg(i) }

  useEffect(() => {
    const R = new THREE.WebGLRenderer({ canvas: cv.current!, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .1, 80); sc.background = new THREE.Color(0x6a2c14); sc.fog = new THREE.Fog(0x6a2c14, 16, 40)
    const hemi = new THREE.HemisphereLight(0xfff0dd, 0x7a3a1c, .85); sc.add(hemi); const sun = new THREE.DirectionalLight(0xffe2b8, 1); sun.position.set(-4, 12, 6); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); sc.add(sun)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -4.2; floor.receiveShadow = true; sc.add(floor)
    const mT = new THREE.MeshStandardMaterial({ roughness: .6 }), top = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, .3, 40), mT); top.position.y = -.75; top.receiveShadow = true; sc.add(top)
    for (const [x, z] of [[4.6, 4.6], [-4.6, 4.6], [4.6, -4.6], [-4.6, -4.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, 3.45, 10), mT); l.position.set(x, -2.5, z); sc.add(l) }
    const board = new THREE.Group(); sc.add(board); const mL = new THREE.MeshStandardMaterial({ roughness: .5 }), mD = new THREE.MeshStandardMaterial({ roughness: .5 }), mF = new THREE.MeshStandardMaterial({ roughness: .4, metalness: .5 })
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.6, .4, 9.6), mF); frame.position.y = -.22; frame.receiveShadow = true; board.add(frame)
    for (let i = 0; i < 64; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(1, .1, 1), ((i >> 3) + (i & 7)) % 2 ? mD : mL); q.position.copy(wp(i)).setY(-.03); q.receiveShadow = true; board.add(q) }
    const pcs = new THREE.Group(), marks = new THREE.Group(); sc.add(pcs, marks)
    let sk = 0, S: any = init(), sel = -1, busy = false, moves: any[] = []
    const A = api.current, st = new Stage(sc, hemi, sun, floor, mT), fx = new Fx(st), base = new THREE.Vector3(); st.PG = pcs
    const resize = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); const k = cam.aspect < .8 ? 1.5 : cam.aspect < 1.3 ? 1.2 : 1; cam.position.set(0, 10.5 * k, 7.6 * k); base.copy(cam.position); cam.lookAt(0, 0, .5) }
    resize(); addEventListener('resize', resize)
    const sync = (m?: any) => { pcs.children.slice().forEach(c => pcs.remove(c)); S.b.forEach((p: string, i: number) => { if (!p) return; const g = makePiece(sk, p.toLowerCase(), isW(p)); g.scale.setScalar(1.05); if (isW(p)) g.rotation.y = Math.PI; const to = wp(i); g.position.copy(m && m.t === i ? wp(m.f) : to); g.userData.to = to; g.userData.sq = i; pcs.add(g) }) }
    const mark = () => { marks.children.slice().forEach(c => marks.remove(c)); if (sel < 0) return; const add = (i: number, col: number, r: number) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .6, r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.copy(wp(i)).setY(.07); marks.add(m) }
      add(sel, 0x4aa8ff, .46); for (const m of moves) add(m.t, m.x ? 0xff4a3a : 0xffffff, m.x ? .44 : .22) }
    const over = (): string => S.b.includes('k') ? (S.b.includes('K') ? '' : 'b') : 'w'
    const finish = (w: string) => { setWon(w === 'w'); setPhase('end') }
    const settle = async (m: any, winnerAttacker: boolean | null, skip = false) => {
      if (winnerAttacker === false) { const b = S.b.slice(); b[m.f] = ''; S = { b, c: S.c, t: S.t === 'w' ? 'b' : 'w' }; sync() } else { S = ap(S, m); sync(skip ? undefined : m) }
      sel = -1; moves = []; mark(); const o = over(); if (o) return finish(o); setInfo(S.t === 'w' ? 'Giliran putih' : 'Bot berpikir…')
    }
    const kill = async (m: any, att: boolean) => { // animasi kill pemenang duel terhadap yang kalah
      const fs = att ? m.f : m.t, vs = att ? m.t : m.f, f: any = pcs.children.find((c: any) => c.userData.sq === fs), v: any = pcs.children.find((c: any) => c.userData.sq === vs); if (!f || !v) return false
      const list = KILLS[S.b[fs].toLowerCase()], k = list[Math.random() * list.length | 0], Aw = wp(fs), Vw = wp(vs), vp = { g: v, w: isW(S.b[vs]) }; f.userData.busy = true; setInfo(k.n); let done = false
      try { done = await k.f({ g: f, A: Aw, V: Vw, D: Vw.clone().sub(Aw).normalize(), hit: (big?: boolean) => { if (v.parent) fx.impact(Vw, vp, big) }, fx }) } catch (e) { console.error(e) }
      if (v.parent) fx.impact(Vw, vp); f.rotation.x = 0; f.scale.y = 1; return !!done && att }
    const play = async (m: any) => {
      busy = true; const mover = S.t === 'w'
      if (m.x) { // tangkapan → duel FPS
        const a = S.b[m.f].toLowerCase(), d = S.b[m.t].toLowerCase(), mine = mover ? a : d, theirs = mover ? d : a
        setVs(mover ? [a, d] : [d, a]); setPt(mine); setPhase('vs'); await new Promise(r => setTimeout(r, 1500)); setPhase('duel')
        const win = await runDuel(R, mine, theirs, setHud, sk, A.bg || 0); A.loop && A.loop(); setPhase('board')
        const dn = await kill(m, win === mover); await settle(m, win === mover, dn)
      } else await settle(m, null)
      busy = false; if (S.t === 'b' && !over()) { setTimeout(async () => { const ms = gen(S.b, S.c, false); if (!ms.length) return finish('w')
        const sc2 = (x: any) => (x.x ? (VAL[S.b[x.t].toLowerCase()] || 0) * 10 : 0) + Math.random() * 6 + (x.f >> 3 < x.t >> 3 ? 1 : 0), m2 = ms.sort((a: any, b: any) => sc2(b) - sc2(a))[0]; await play(m2) }, 700) }
    }
    const click = (e: PointerEvent) => { if (busy || S.t !== 'w' || over()) return
      const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), cam); const p = new THREE.Vector3(); if (!r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return
      const f = Math.round(p.x + 3.5), rk = Math.round(p.z + 3.5); if (f < 0 || f > 7 || rk < 0 || rk > 7) { sel = -1; moves = []; return mark() } const i = rk * 8 + f
      const m = moves.find(x => x.t === i); if (sel >= 0 && m) { sel = -1; const mm = m; moves = []; mark(); return void play(mm) }
      if (S.b[i] && isW(S.b[i])) { sel = i; moves = gen(S.b, S.c, true).filter((x: any) => x.f === i); mark() } else { sel = -1; moves = []; mark() } }
    cv.current!.addEventListener('pointerdown', click)
    A.newGame = () => { S = init(); sel = -1; moves = []; busy = false; sync(); mark(); setInfo('Giliran putih') }
    A.setSkin = async (i: number) => { const s = SKINS[i]; if (s.wood) { try { await loadWood() } catch { return } } sk = i; fx.cols = { w: s.w, b: s.b, ac: s.ac }; applySkin(s); mL.color.set(s.l || 0xe5cfa6); mD.color.set(s.d || 0x3a3a3d); mF.color.set(s.ac).multiplyScalar(.45)
      board.visible = !s.wood; if (WOOD.board) { if (s.wood) sc.add(WOOD.board); else sc.remove(WOOD.board) } sync(); mark() }
    A.setBg = (i: number) => { A.bg = i; st.setBg(i) }; A.setBg(0); A.setSkin(0)
    let raf = 0, t0 = performance.now(); const tick = (n: number) => { raf = requestAnimationFrame(tick); const dt = Math.min((n - t0) / 1000, .05); t0 = n
      if (A.dueling) return; st.frame(dt); for (const g of pcs.children) if (!g.userData.busy) g.position.lerp(g.userData.to, 1 - Math.pow(.0005, dt))
      cam.position.copy(base); if (st.shake > .003) { cam.position.x += (Math.random() - .5) * st.shake; cam.position.y += (Math.random() - .5) * st.shake; st.shake *= Math.pow(.01, dt) } cam.lookAt(0, 0, .5); R.render(sc, cam) }
    A.loop = () => { A.dueling = false; resize() }; raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); R.dispose() }
  }, [])
  useEffect(() => { api.current.dueling = phase === 'duel' }, [phase])
  const hold = (k: 'fire' | 'dash' | 'abil') => ({ onPointerDown: (e: any) => { e.preventDefault(); (inp as any)[k] = true }, onPointerUp: () => { if (k === 'fire') inp.fire = false } })
  const sk = SKILL[pt]
  return (<>
    <canvas ref={cv} />
    {phase === 'board' && <><div className="top serif">{info}</div><div style={{ position: 'fixed', right: 12, top: 'calc(10px + env(safe-area-inset-top,0px))', display: 'flex', gap: 8 }}><button onClick={() => pickBg((bg + 1) % BGS.length)}>Latar</button><button onClick={() => pick((skin + 1) % SKINS.length)}>Model</button></div></>}
    {phase === 'menu' && <div className="ov"><h1 className="serif">Gambit<br />Arena</h1><p>Catur biasa, sampai satu bidak mau menangkap yang lain. Lalu kalian saling tembak.</p><div className="sk">{SKINS.map((k, i) => <button key={k.n} className={skin === i ? 'on' : ''} onClick={() => pick(i)}>{k.n}</button>)}</div><div className="sk">{BGS.map((k, i) => <button key={k.n} className={bg === i ? 'on' : ''} onClick={() => pickBg(i)}>{k.n}</button>)}</div><button onClick={() => { au(); api.current.newGame(); setPhase('board') }}>Main lawan bot</button><p style={{ fontSize: 14 }}>WASD gerak · mouse bidik · klik tembak · Shift dash · E skill. Di HP: geser layar kanan untuk membidik.</p></div>}
    {phase === 'vs' && <div className="vs serif"><div className="a">{NAME[vs[0]]}</div><div className="b">{NAME[vs[1]]}</div></div>}
    {phase === 'duel' && <>
      <div className="hud"><div className="bar"><i style={{ width: hud.hp * 100 + '%' }} /></div><div className="bar e"><i style={{ width: hud.ehp * 100 + '%' }} /></div></div>
      <div className="top serif" style={{ top: 'calc(34px + env(safe-area-inset-top,0px))' }}>{hud.msg}</div><div className="cross" />{hud.big && <div className="big serif">{hud.big}</div>}
      <div className="btns"><button className="f" {...hold('fire')}>Tembak</button><div className="s"><button className={hud.dc > 0 ? 'cd' : ''} {...hold('dash')}>{sk[0]}</button><button className={hud.ac > 0 ? 'cd' : ''} {...hold('abil')}>{sk[1]}</button></div></div>
      <Stick /></>}
    {phase === 'end' && <div className="ov"><h1 className="serif">{won ? 'Skakmat' : 'Rajamu jatuh'}</h1><p>{won ? 'Raja hitam tumbang.' : 'Bot menjatuhkan rajamu.'}</p><button onClick={() => { api.current.newGame(); setPhase('board') }}>Main lagi</button></div>}
  </>)
}
// joystick kiri untuk layar sentuh
function Stick() {
  const o = useRef<any>(null)
  return <div style={{ position: 'fixed', left: 0, bottom: 0, width: '45%', height: '55%', touchAction: 'none' }}
    onTouchStart={e => { const t = e.changedTouches[0]; o.current = { x: t.clientX, y: t.clientY } }}
    onTouchMove={e => { const t = e.changedTouches[0], k = (v: number) => Math.max(-1, Math.min(1, v / 50)); inp.mx = k(t.clientX - o.current.x); inp.mz = k(t.clientY - o.current.y) }}
    onTouchEnd={() => { inp.mx = inp.mz = 0 }} />
}
