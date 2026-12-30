'use client'
export default function Settings({ o, set, close }: any) {
  const slider = (k: string, label: string, min: number, max: number, step: number) => <label className="sl">{label}<input type="range" min={min} max={max} step={step} value={o[k]} onChange={e => set({ ...o, [k]: +e.target.value })} /></label>
  return <div className="ov" style={{ zIndex: 30 }}><h1 className="serif" style={{ fontSize: 40 }}>Pengaturan</h1>
    {slider('sens', 'Sensitivitas bidik', .3, 2.5, .1)}{slider('fov', 'Lebar pandang (FOV)', -15, 20, 1)}{slider('sfx', 'Volume efek', 0, 1, .05)}{slider('music', 'Volume musik', 0, 1, .05)}
    <button onClick={() => set({ ...o, vib: !o.vib })}>Getar: {o.vib ? 'nyala' : 'mati'}</button>
    <p style={{ fontSize: 13 }}>WASD jalan · Shift lari · Spasi lompat · Q E R skill · F spell · P jeda</p><button onClick={close}>Tutup</button></div>
}
