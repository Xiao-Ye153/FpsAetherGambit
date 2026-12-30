'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { init, gen, ap } from '../lib/engine/chess'
import { toon, NAME } from '../lib/game/pieces'
import { SKINS, applySkin, makePiece } from '../lib/game/skins'
import { loadWood, WOOD } from '../lib/game/wood'
import { Stage } from '../lib/game/stage'
import { Fx } from '../lib/game/fx'
import { BGS } from '../lib/game/backgrounds'
import { au } from '../lib/game/audio'
import { Rig, PRESETS, loadCfg } from '../lib/game/gfx'
import { FINISH } from '../lib/game/finishers'
import { runVS } from '../lib/game/vs'
import { runDuel, inp, ctl, Hud } from '../lib/game/duel'
import Settings from './Settings'
import { loadOpt, saveOpt } from '../lib/game/opts'
import { KIT, SPELLS, DIFF } from '../lib/game/kits'
import { pick as botPick } from '../lib/engine/bot'
import Lobby from './Lobby'
const VAL: any = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const wp = (i: number) => new THREE.Vector3((i & 7) - 3.5, 0, (i >> 3) - 3.5)
const isW = (p: string) => p === p.toUpperCase()

export default function Game() {
  const cv = useRef<HTMLCanvasElement>(null), api = useRef<any>({}), lp = useRef<any>(null)
  const [phase, setPhase] = useState<'menu' | 'board' | 'vs' | 'duel' | 'end'>('menu')
  const [hud, setHud] = useState<Hud>({ hp: 1, ehp: 1, hpv: 0, ehpv: 0, msg: '', big: '', hit: false, hurt: false, cd: [0, 0, 0, 0] })
  const [vs, setVs] = useState(['p', 'p']), [info, setInfo] = useState('Giliran putih'), [won, setWon] = useState(true), [pt, setPt] = useState('p'), [diff, setDiff] = useState(1), [spell, setSpell] = useState(0), [killing, setKilling] = useState(false), [setOpen, setSetOpen] = useState(false), [opt, setOpt] = useState<any>(loadOpt), [run, setRun] = useState(false), full = () => { const d: any = document, e: any = d.documentElement; if (d.fullscreenElement) d.exitFullscreen(); else (e.requestFullscreen || e.webkitRequestFullscreen)?.call(e) }, [skin, setSkin] = useState(0), [gp, setGp] = useState(false), [et, setEt] = useState('p'), [cine, setCine] = useState(''), [gfx, setGfxS] = useState<any>(loadCfg), setG = (c: any) => { setGfxS(c); try { localStorage.setItem('ga_gfx2', JSON.stringify(c)) } catch {} api.current.setGfx(c) }, [bg, setBgS] = useState(0), pick = (i: number) => { setSkin(i); api.current.setSkin(i) }, pickBg = (i: number) => { setBgS(i); api.current.setBg(i) }

  useEffect(() => {
    const R = new THREE.WebGLRenderer({ canvas: cv.current!, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .1, 400); sc.background = new THREE.Color(0x6a2c14); sc.fog = new THREE.Fog(0x6a2c14, 16, 40)
    const hemi = new THREE.HemisphereLight(0xfff0dd, 0x7a3a1c, .85); sc.add(hemi); const sun = new THREE.DirectionalLight(0xffe2b8, 1); sun.position.set(-4, 12, 6); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); sc.add(sun)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(180, 48), new THREE.MeshStandardMaterial({ roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -4.2; floor.receiveShadow = true; sc.add(floor)
    const mT = new THREE.MeshStandardMaterial({ roughness: .6 }), top = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, .3, 40), mT); top.position.y = -.75; top.receiveShadow = true; sc.add(top)
    for (const [x, z] of [[4.6, 4.6], [-4.6, 4.6], [4.6, -4.6], [-4.6, -4.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, 3.45, 10), mT); l.position.set(x, -2.5, z); sc.add(l) }
    const board = new THREE.Group(); sc.add(board); const mL = new THREE.MeshStandardMaterial({ roughness: .5 }), mD = new THREE.MeshStandardMaterial({ roughness: .5 }), mF = new THREE.MeshStandardMaterial({ roughness: .4, metalness: .5 })
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.6, .4, 9.6), mF); frame.position.y = -.22; frame.receiveShadow = true; board.add(frame)
    for (let i = 0; i < 64; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(1, .1, 1), ((i >> 3) + (i & 7)) % 2 ? mD : mL); q.position.copy(wp(i)).setY(-.03); q.receiveShadow = true; board.add(q) }
    const pcs = new THREE.Group(), marks = new THREE.Group(); sc.add(pcs, marks)
    let sk = 0, S: any = init(), sel = -1, busy = false, moves: any[] = []
    const A = api.current, st = new Stage(sc, hemi, sun, floor, mT), fx = new Fx(st), base = new THREE.Vector3(), rig = new Rig(R), orb = { az: 0, el: .95, d: 13 }, tgt = new THREE.Vector3(0, 0, .5), cin: any = { on: false, pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 42 }, cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)); st.PG = pcs
    const camPos = () => new THREE.Vector3(Math.sin(orb.az) * Math.cos(orb.el), Math.sin(orb.el), Math.cos(orb.az) * Math.cos(orb.el)).multiplyScalar(orb.d).add(tgt), ease = (k: number) => k * k * (3 - 2 * k)
    const cx = { cam: (p: any, l: any, d: number) => { const p0 = cin.on ? cin.pos.clone() : camPos(), l0 = cin.on ? cin.look.clone() : tgt.clone(); cin.on = true; return st.tw(d, (k: number) => { k = ease(k); cin.pos.lerpVectors(p0, p, k); cin.look.lerpVectors(l0, l, k) }) },
      fov: (f: number) => { cin.fov = f }, slow: (k: number, ms: number) => { A.ts = k; setTimeout(() => { A.ts = 1 }, ms) },
      flash: (col: string, o = .8) => { const e = document.getElementById('flash'); if (!e) return; e.style.transition = 'none'; e.style.background = col; e.style.opacity = String(o); requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transition = 'opacity .6s'; e.style.opacity = '0' })) },
      reset: () => { cin.on = false; cin.fov = 42; A.ts = 1 },
      stop: () => { A.ts = .01; setTimeout(() => { A.ts = .25; setTimeout(() => { A.ts = 1 }, 650) }, 110) },
      inv: (ms = 85) => { const e = cv.current; if (!e) return; e.style.filter = 'invert(1) contrast(1.5)'; setTimeout(() => { e.style.filter = '' }, ms) },
      lines: () => { const e = document.getElementById('lines'); if (!e) return; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') },
      orbit: (P: any, r: number, h: number, a0: number, a1: number, d: number) => { cin.on = true; return st.tw(d, (k: number) => { const a = a0 + (a1 - a0) * ease(k); cin.pos.set(P.x + Math.sin(a) * r, h, P.z + Math.cos(a) * r); cin.look.set(P.x, .8, P.z) }) } }
    const resize = () => { R.setPixelRatio(Math.min(devicePixelRatio, 2 * (api.current.gfx?.pr || 1), Math.sqrt(2.1e6 * (api.current.gfx?.pr || 1) / (innerWidth * innerHeight)))); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); const tall = cam.aspect < .8; orb.d = tall ? 17 : cam.aspect < 1.3 ? 11.5 : 9.4; if (tall) orb.el = 1.1; rig.resize(innerWidth, innerHeight) }
    resize(); addEventListener('resize', resize)
    const sync = (m?: any) => { pcs.children.slice().forEach(c => pcs.remove(c)); S.b.forEach((p: string, i: number) => { if (!p) return; const g = makePiece(sk, p.toLowerCase(), isW(p)); g.scale.setScalar(SKINS[sk].std ? 1.12 : 1.22); if (isW(p)) g.rotation.y = Math.PI; const to = wp(i); g.position.copy(m && m.t === i ? wp(m.f) : to); g.userData.to = to; g.userData.sq = i; pcs.add(g) }) }
    const mark = () => { marks.children.slice().forEach(c => marks.remove(c)); pcs.children.forEach((g: any) => { g.userData.to.y = g.userData.sq === sel ? .38 : 0 }); if (sel < 0) return; const add = (i: number, col: number, r: number) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .6, r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.copy(wp(i)).setY(.07); marks.add(m) }
      add(sel, 0x4aa8ff, .46); for (const m of moves) add(m.t, m.x ? 0xff4a3a : 0xffffff, m.x ? .44 : .22) }
    const over = (): string => S.b.includes('k') ? (S.b.includes('K') ? '' : 'b') : 'w'
    const finish = (w: string) => { setWon(w === 'w'); setPhase('end') }
    const settle = async (m: any, winnerAttacker: boolean | null, skip = false) => {
      if (winnerAttacker === false) { const b = S.b.slice(); b[m.f] = ''; S = { ...S, b, t: S.t === 'w' ? 'b' : 'w' }; sync() } else { S = ap(S, m); sync(skip ? undefined : m) }
      sel = -1; moves = []; mark(); const o = over(); if (o) return finish(o); setInfo(S.t === 'w' ? 'Giliran putih' : 'Bot berpikir…')
    }
    const kill = async (m: any, att: boolean) => {
      const fs = att ? m.f : m.t, vs = att ? m.t : m.f, f: any = pcs.children.find((c: any) => c.userData.sq === fs), v: any = pcs.children.find((c: any) => c.userData.sq === vs); if (!f || !v) return false
      const ty = S.b[fs].toLowerCase(), list = FINISH[ty], k = list[Math.random() * list.length | 0], Aw = wp(fs), Vw = wp(vs), vp = { g: v, w: isW(S.b[vs]) }; f.userData.busy = true; setInfo(k.n); setCine(k.n); setKilling(true)
      try { await k.f({ g: f, A: Aw, V: Vw, D: Vw.clone().sub(Aw).normalize(), hit: (big?: boolean) => { if (v.parent) fx.impact(Vw, vp, big) }, cx, v, st, ty }) } catch (e) { console.error(e) }
      setCine(''); setKilling(false); A.skip = false; if (cin.on) await cx.cam(camPos(), tgt, .6); cx.reset(); if (v.parent) fx.impact(Vw, vp); return false }
    const play = async (m: any) => {
      busy = true; const mover = S.t === 'w'
      if (m.x) { // tangkapan → duel FPS
        const a = S.b[m.f].toLowerCase(), d = S.b[m.t].toLowerCase(), mine = mover ? a : d, theirs = mover ? d : a
        setVs(mover ? [a, d] : [d, a]); setPt(mine); setEt(theirs); setRun(false); A.dueling = true; setPhase('vs'); await runVS(R, rig, sk, mine, theirs, 2100); setPhase('duel')
        const win = await runDuel(R, mine, theirs, setHud, sk, A.bg || 0, rig, A.diff ?? 1, A.spell || 0); A.loop && A.loop(); setPhase('board')
        const dn = await kill(m, win === mover); await settle(m, win === mover, dn)
      } else await settle(m, null)
      busy = false; if (S.t === 'b' && !over()) { setTimeout(async () => { const ms = gen(S.b, S.c, false); if (!ms.length) return finish('w')
        const sc2 = (x: any) => (x.x ? (VAL[S.b[x.t].toLowerCase()] || 0) * 10 : 0) + Math.random() * 6 + (x.f >> 3 < x.t >> 3 ? 1 : 0), king = ms.find((x: any) => x.x && S.b[x.t] === 'K'), lv = DIFF[A.diff ?? 1].lv, m2 = king || (lv && botPick(S, lv)) || ms.sort((a: any, b: any) => sc2(b) - sc2(a))[0]; await play(m2) }, 700) }
    }
    const click = (e: PointerEvent) => { if (busy || S.t !== 'w' || over()) return
      const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), cam); const p = new THREE.Vector3(); if (!r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return
      const f = Math.round(p.x + 3.5), rk = Math.round(p.z + 3.5); if (f < 0 || f > 7 || rk < 0 || rk > 7) { sel = -1; moves = []; return mark() } const i = rk * 8 + f
      const m = moves.find(x => x.t === i); if (sel >= 0 && m) { sel = -1; const mm = m; moves = []; mark(); return void play(mm) }
      if (S.b[i] && isW(S.b[i])) { sel = i; moves = gen(S.b, S.c, true).filter((x: any) => x.f === i); mark() } else { sel = -1; moves = []; mark() } }
    const ptr = new Map<number, any>(); let drag = false, pd = 0
    const down = (e: PointerEvent) => { if (A.dueling) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = false; pd = 0 }
    const move = (e: PointerEvent) => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, d = (a: any[]) => Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)
      if (ptr.size === 2) { const d0 = d(Array.from(ptr.values())); p.x = e.clientX; p.y = e.clientY; orb.d = cl(orb.d * d0 / d(Array.from(ptr.values())), 5, 30); drag = true; return }
      pd += Math.abs(dx) + Math.abs(dy); if (pd > 10) { drag = true; orb.az -= dx * .006; orb.el = cl(orb.el + dy * .005, .3, 1.4) } p.x = e.clientX; p.y = e.clientY }
    const up = (e: PointerEvent) => { if (ptr.has(e.pointerId) && !drag && ptr.size === 1) click(e); ptr.delete(e.pointerId) }, wheel = (e: WheelEvent) => { orb.d = cl(orb.d + e.deltaY * .01, 5, 30) }
    const cvEl = cv.current!; cvEl.addEventListener('pointerdown', down); cvEl.addEventListener('wheel', wheel, { passive: true }); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    A.newGame = () => { S = init(); sel = -1; moves = []; busy = false; sync(); mark(); setInfo('Giliran putih') }
    A.setSkin = async (i: number) => { const s = SKINS[i]; if (s.wood) { try { await loadWood() } catch { return } } sk = (s as any).std ? i : s.st; fx.cols = { w: s.w, b: s.b, ac: s.ac }; applySkin(s); mL.color.set(s.l || 0xe5cfa6); mD.color.set(s.d || 0x3a3a3d); mF.color.set(s.ac).multiplyScalar(.45)
      rig.tune(sc); board.visible = !s.wood; if (WOOD.board) { if (s.wood) sc.add(WOOD.board); else sc.remove(WOOD.board) } sync(); mark() }
    A.setGfx = (c: any) => { rig.apply(c); A.gfx = c; R.shadowMap.enabled = !!c.shadow; sun.shadow.mapSize.set(c.sm, c.sm); sun.shadow.bias = -.0004; if (sun.shadow.map) { (sun.shadow.map as any).dispose(); sun.shadow.map = null as any }
      sc.traverse((o: any) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => { m.needsUpdate = true }) }); rig.tune(sc); resize() }
    A.setGfx(loadCfg())
    A.setBg = (i: number) => { A.bg = i; st.setBg(i); rig.tune(sc) }; A.setBg(0); A.setSkin(0)
    let raf = 0, t0 = performance.now(); const tick = (n: number) => { raf = requestAnimationFrame(tick); const dt = Math.min((n - t0) / 1000, .05) * (A.ts ?? 1) * (A.skip ? 7 : 1); t0 = n
      if (A.dueling) { A.ft = n; A.fr = 0; return } A.fr = (A.fr || 0) + 1; if (n - (A.ft || 0) > 3000) { if (A.ft && n - A.ft < 4000 && A.fr < 75 && A.gfx && A.gfx.n !== 'Rendah') A.setGfx({ ...PRESETS[A.gfx.n === 'Sedang' ? 0 : 1] }); A.ft = n; A.fr = 0 } if (A.menu) orb.az += dt * .12; st.frame(dt); for (const g of pcs.children) if (!g.userData.busy) g.position.lerp(g.userData.to, 1 - Math.pow(.0005, dt))
      cam.position.copy(cin.on ? cin.pos : camPos()); if (st.shake > .003) { cam.position.x += (Math.random() - .5) * st.shake; cam.position.y += (Math.random() - .5) * st.shake; st.shake *= Math.pow(.01, dt) } cam.lookAt(cin.on ? cin.look : tgt)
      if (Math.abs(cam.fov - cin.fov) > .05) { cam.fov += (cin.fov - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix() }
      rig.render(sc, cam) }
    A.loop = () => { A.dueling = false; resize() }; raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); R.dispose() }
  }, [])
  useEffect(() => { api.current.dueling = phase === 'duel'; api.current.menu = phase === 'menu' }, [phase])
  const hold = (k: 'fire' | 'dash' | 'abil') => { const rel = () => { if (k === 'fire') { inp.fire = false; lp.current = null } }; return { onPointerDown: (e: any) => { e.preventDefault(); inp.fire = true; if (k === 'fire') lp.current = { x: e.clientX, y: e.clientY } }, onPointerMove: (e: any) => { if (k !== 'fire' || !lp.current) return; inp.lx += e.clientX - lp.current.x; inp.ly += e.clientY - lp.current.y; lp.current = { x: e.clientX, y: e.clientY } }, onPointerUp: rel, onPointerLeave: rel, onPointerCancel: rel, onContextMenu: (e: any) => e.preventDefault() } }
  
  return (<>
    <canvas ref={cv} />
    {phase === 'board' && <><div className="top serif" style={{ top: 'calc(66px + env(safe-area-inset-top,0px))' }}>{info}</div><div style={{ position: 'fixed', right: 12, top: 'calc(10px + env(safe-area-inset-top,0px))', display: 'flex', gap: 8 }}><button onClick={full}>⛶</button><button onClick={() => setGp(true)}>Grafik</button><button onClick={() => pickBg((bg + 1) % BGS.length)}>Latar</button><button onClick={() => pick((skin + 1) % SKINS.length)}>Model</button></div></>}
    {phase === 'menu' && !gp && <Lobby diff={diff} setDiff={(i: number) => { setDiff(i); api.current.diff = i }} spell={spell} setSpell={(i: number) => { setSpell(i); api.current.spell = i }} skinName={SKINS[skin].n} nextSkin={() => pick((skin + 1) % SKINS.length)} bgName={BGS[bg].n} nextBg={() => pickBg((bg + 1) % BGS.length)} openGfx={() => setGp(true)} openSet={() => setSetOpen(true)} full={full} start={() => { au(); api.current.newGame(); setPhase('board') }} />}
    {killing && <button className="skip" onClick={() => { api.current.skip = true }}>Lewati ⏭</button>}
    {phase === 'vs' && <div className="vs serif"><div className="a">{NAME[vs[0]]}</div><div className="b">{NAME[vs[1]]}</div><div className="vsm serif">Vs</div></div>}
    {phase === 'duel' && <>
      <div className="hud"><div className="hb"><b>KAMU · {NAME[pt]}</b><div className="bar"><i style={{ width: hud.hp * 100 + '%' }} /></div><span>{hud.hpv} / {KIT[pt].hp}</span></div><div className="hb e"><b>LAWAN · {NAME[et]}</b><div className="bar e"><i style={{ width: hud.ehp * 100 + '%' }} /></div><span>{hud.ehpv} / {KIT[et].hp}</span></div></div>
      <div className="top serif" style={{ top: 'calc(74px + env(safe-area-inset-top,0px))' }}>{hud.msg}</div><div className={'cross' + (hud.hit ? ' hit' : '')} />{hud.hurt && <div className="hurt" />}{hud.big && <div className="big serif">{hud.big}</div>}
      <div className="skills"><button className="atk" {...hold('fire')}>Serang</button>{[...KIT[pt].sk, SPELLS[spell]].map((k: any, i: number) => <button key={i} className={'s' + i} title={k.n} onPointerDown={e => { e.preventDefault(); inp.cast = i }}>{k.i}<small>{'QERF'[i]}</small>{hud.cd[i] > 0 && <b>{hud.cd[i]}</b>}</button>)}</div>
      <button className="pz" onClick={() => { ctl.paused = true }}>⏸</button>
      <button className="jmp" onPointerDown={e => { e.preventDefault(); inp.jump = true }}>⤒<small>Lompat</small></button>
      <button className={'run' + (run ? ' on' : '')} onPointerDown={e => { e.preventDefault(); inp.run = !inp.run; setRun(inp.run) }}>🏃<small>Lari</small></button>
      {hud.hurt && <div className="dir" style={{ transform: `rotate(${hud.dir}rad)` }} />}
      {hud.paused && !setOpen && <div className="ov" style={{ zIndex: 25 }}><h1 className="serif" style={{ fontSize: 44 }}>Jeda</h1><button onClick={() => { ctl.paused = false }}>Lanjut</button><button onClick={() => setSetOpen(true)}>Pengaturan</button><button onClick={() => { ctl.quit = true }}>Menyerah</button></div>}
      <Stick /></>}
    {setOpen && <Settings o={opt} set={(o: any) => { setOpt(o); saveOpt(o) }} close={() => setSetOpen(false)} />}
    {gp && <GfxPanel c={gfx} set={setG} close={() => setGp(false)} />}
    <div className={'lb t' + (cine ? ' on' : '')} /><div className={'lb b' + (cine ? ' on' : '')} />{cine && <div key={cine} className="cut"><i /><b className="serif">{cine}</b><u>FINISHING MOVE</u></div>}<div id="lines" className="lines" /><div id="flash" className="flash" />
    {phase === 'end' && <div className="ov"><h1 className="serif">{won ? 'Skakmat' : 'Rajamu jatuh'}</h1><p>{won ? 'Raja hitam tumbang.' : 'Bot menjatuhkan rajamu.'}</p><button onClick={() => { api.current.newGame(); setPhase('board') }}>Main lagi</button><button onClick={() => { api.current.newGame(); setPhase('menu') }}>Ke lobby</button></div>}
  </>)
}
// joystick kiri untuk layar sentuh
function Stick() {
  const o = useRef<any>(null)
  return <div className="stick" style={{ position: 'fixed', left: 0, bottom: 0, width: '45%', height: '55%', touchAction: 'none' }}
    onTouchStart={e => { const t = e.changedTouches[0]; o.current = { x: t.clientX, y: t.clientY } }}
    onTouchMove={e => { if (!o.current) return; const t = e.changedTouches[0], k = (v: number) => Math.max(-1, Math.min(1, v / 50)); inp.mx = k(t.clientX - o.current.x); inp.mz = k(t.clientY - o.current.y) }}
    onTouchEnd={() => { inp.mx = inp.mz = 0 }} onTouchCancel={() => { inp.mx = inp.mz = 0 }} />
}

function GfxPanel({ c, set, close }: any) {
  const T = [['shadow', 'Bayangan'], ['bloom', 'Bloom / cahaya'], ['env', 'Refleksi'], ['vig', 'Vinyet & warna']]
  return <div className="ov" style={{ zIndex: 20 }}><h1 className="serif" style={{ fontSize: 44 }}>Grafik</h1>
    <div className="sk">{PRESETS.map(p => <button key={p.n} className={c.n === p.n ? 'on' : ''} onClick={() => set({ ...p })}>{p.n}</button>)}</div>
    <div className="sk">{T.map(([k, l]) => <button key={k} className={c[k] ? 'on' : ''} onClick={() => set({ ...c, n: 'Kustom', [k]: !c[k] })}>{l}</button>)}</div>
    <div className="sk">{[.75, 1, 1.5, 2].map(r => <button key={r} className={c.pr === r ? 'on' : ''} onClick={() => set({ ...c, n: 'Kustom', pr: r })}>Resolusi ×{r}</button>)}</div>
    <p style={{ fontSize: 13 }}>Drag layar untuk memutar kamera, scroll / cubit untuk zoom. Kalau patah-patah, pilih Rendah atau Sedang.</p><button onClick={close}>Tutup</button></div>
}
