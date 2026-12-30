// Pengaturan pemain, disimpan di browser
export const OPT = { sens: 1, fov: 0, sfx: .8, music: .4, vib: true }
export const loadOpt = () => { try { Object.assign(OPT, JSON.parse(localStorage.getItem('ga_set') || '{}')) } catch {} return { ...OPT } }
export const saveOpt = (o: typeof OPT) => { Object.assign(OPT, o); try { localStorage.setItem('ga_set', JSON.stringify(o)) } catch {} }
