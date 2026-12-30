// Data senjata & skill tiap bidak. Tipe: dash leap wave bolt volley meteor nova blink shield heal rage
export type Sk = { n: string; t: string; d: number; cd: number; i: string }
const s = (i: string, n: string, t: string, d: number, cd: number): Sk => ({ i, n, t, d, cd })
export const KIT: any = {
  p: { w: 'Pedang Prajurit', hp: 1000, d: 34, cd: .5, sp: 0, rng: 4, col: 0x9fd8ff, sk: [s('💨', 'Terjang', 'dash', 90, 5), s('🌪️', 'Tebasan Angin', 'wave', 110, 7), s('⚔️', 'Badai Pedang', 'nova', 240, 18)] },
  n: { w: 'Tombak Kavaleri', hp: 1100, d: 42, cd: .65, sp: 0, rng: 5, col: 0x6affb0, sk: [s('🐎', 'Lompat Kuda', 'leap', 110, 7), s('🔱', 'Lempar Tombak', 'bolt', 130, 6), s('🏇', 'Hujan Tombak', 'volley', 75, 17)] },
  b: { w: 'Tongkat Penyihir', hp: 950, d: 36, cd: .55, sp: 40, col: 0xb070ff, sk: [s('🔮', 'Bola Arkana', 'bolt', 140, 6), s('✨', 'Kedip Sihir', 'blink', 0, 8), s('☄️', 'Meteor Arkana', 'meteor', 260, 18)] },
  r: { w: 'Meriam Benteng', hp: 1300, d: 75, cd: 1.15, sp: 48, col: 0xff8a2a, sk: [s('🛡️', 'Tembok Batu', 'shield', 0, 11), s('💥', 'Gempa Benteng', 'nova', 150, 9), s('🎯', 'Hujan Artileri', 'meteor', 270, 20)] },
  q: { w: 'Busur Kristal', hp: 1050, d: 22, cd: .28, sp: 75, col: 0xff6ad5, sk: [s('🏹', 'Panah Kipas', 'volley', 45, 6), s('🌸', 'Mekar Pulih', 'heal', 220, 12), s('🌟', 'Supernova Ratu', 'meteor', 250, 18)] },
  k: { w: 'Tongkat Mahkota', hp: 1500, d: 48, cd: .7, sp: 50, col: 0xffd860, sk: [s('⚡', 'Titah Petir', 'meteor', 130, 8), s('👑', 'Aegis Raja', 'shield', 0, 13), s('🔆', 'Penghakiman', 'nova', 280, 20)] },
}
export const SPELLS: Sk[] = [s('🌀', 'Flicker', 'blink', 0, 14), s('💚', 'Pulih', 'heal', 200, 18), s('🧿', 'Perisai', 'shield', 0, 18), s('🔥', 'Amarah', 'rage', 0, 22)]
export const DIFF = [
  { n: 'Mudah', acc: .3, dmg: .55, cdm: 1.7, use: .08, spd: 3.2, lv: 0 }, { n: 'Normal', acc: .17, dmg: .8, cdm: 1.3, use: .2, spd: 4.2, lv: 1 },
  { n: 'Sulit', acc: .08, dmg: 1, cdm: 1, use: .45, spd: 5, lv: 1 }, { n: 'Neraka', acc: .03, dmg: 1.25, cdm: .85, use: .9, spd: 5.8, lv: 2 }]
