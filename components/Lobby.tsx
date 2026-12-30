'use client'
import { useState } from 'react'
import { KIT, SPELLS, DIFF } from '../lib/game/kits'
import { NAME } from '../lib/game/pieces'
const G: any = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' }
// Lobby: papan 3D berputar di belakang; kiri = gudang senjata, kanan/bawah = persiapan bertanding
export default function Lobby({ diff, setDiff, spell, setSpell, skinName, nextSkin, bgName, nextBg, openGfx, openSet, full, start }: any) {
  const [sel, setSel] = useState('p'), k = KIT[sel], hex = '#' + k.col.toString(16).padStart(6, '0')
  return <div className="lobby">
    <header><h1 className="serif">Gambit Arena</h1><div><button onClick={full}>⛶ Layar penuh</button><button onClick={openGfx}>🖥 Grafik</button><button onClick={openSet}>⚙ Pengaturan</button></div></header>
    <main>
      <section className="armory" style={{ ['--c' as any]: hex }}>
        <div className="roster">{Object.keys(G).map(t => <button key={t} aria-label={NAME[t]} className={sel === t ? 'on' : ''} onClick={() => setSel(t)}>{G[t]}</button>)}</div>
        <div className="kit"><b className="serif">{NAME[sel]}</b><span>{k.w}</span>
          <div className="stat">HP<i style={{ width: k.hp / 15 + '%' }} />{k.hp}</div>
          <ul>{k.sk.map((s: any, i: number) => <li key={s.n}><i>{s.i}</i>{s.n}<small>{i === 2 ? 'ultimate, ' : ''}jeda {s.cd} dtk</small></li>)}</ul>
        </div>
      </section>
      <section className="prep">
        <h2 className="serif">Battle spell</h2>
        <div className="row">{SPELLS.map((s, i) => <button key={s.n} className={spell === i ? 'on' : ''} onClick={() => setSpell(i)}><i>{s.i}</i>{s.n}</button>)}</div>
        <h2 className="serif">Kesulitan</h2>
        <div className="row">{DIFF.map((d, i) => <button key={d.n} className={'d' + i + (diff === i ? ' on' : '')} onClick={() => setDiff(i)}>{d.n}</button>)}</div>
        <div className="row"><button onClick={nextSkin}>Bidak: {skinName}</button><button onClick={nextBg}>Latar: {bgName}</button></div>
        <button className="go serif" onClick={start}>Masuk Arena</button>
      </section>
    </main>
  </div>
}
