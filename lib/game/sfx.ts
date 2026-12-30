// Suara sinematik: disintesis lewat WebAudio. Kalau ada file public/sfx/<nama>.ogg, file itu yang dipakai.
import { OPT } from './opts'
let ac: any = null, out: any = null, mus: any = null, timer: any = null
const files: any = {}
const ctx = () => { if (!ac) { ac = new (window.AudioContext || (window as any).webkitAudioContext)(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); out = ac.createGain(); out.connect(comp); mus = ac.createGain(); mus.connect(comp)
    for (const n of ['charge', 'whoosh', 'slash', 'boom', 'thunder']) fetch('/sfx/' + n + '.ogg').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && ac.decodeAudioData(b, (d: any) => { files[n] = d }, () => {})).catch(() => {}) }
  if (ac.state === 'suspended') ac.resume(); out.gain.value = OPT.sfx; mus.gain.value = OPT.music; return ac }
const tone = (type: string, f0: number, f1: number, dur: number, vol: number, at = 0) => { const a = ctx(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, dur / 4)); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur) }
const noise = (dur: number, f0: number, f1: number, vol: number, type = 'lowpass', at = 0) => { const a = ctx(), t = a.currentTime + at, buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t) }
const synth: any = {
  step: () => noise(.07, 500, 120, .22),
  jump: () => tone('sine', 220, 520, .18, .18),
  hit: () => { tone('square', 900, 500, .07, .12); noise(.06, 6000, 2000, .2, 'highpass') },
  hurt: () => { tone('sawtooth', 190, 60, .22, .3); noise(.12, 900, 200, .3) },
  pickup: () => [523, 784, 1046].forEach((f, i) => tone('triangle', f, f, .22, .16, i * .07)),
  charge: () => { tone('sawtooth', 70, 700, 1, .12); tone('sine', 220, 1400, 1, .12); noise(1, 200, 5000, .15, 'bandpass') },
  whoosh: () => noise(.35, 300, 6000, .45, 'bandpass'),
  slash: () => { noise(.14, 8000, 2000, .4, 'highpass'); tone('triangle', 2400, 500, .14, .12) },
  boom: () => { tone('sine', 140, 28, 1.6, .9); tone('square', 80, 30, .5, .2); noise(1.4, 4000, 80, .8); noise(.25, 9000, 3000, .4, 'highpass'); [392, 523, 659, 784].forEach((f, i) => tone('triangle', f, f, 1.8, .07, .12 + i * .03)); noise(1.2, 900, 60, .4, 'lowpass', .45) },
  thunder: () => { noise(.12, 9000, 2000, .6, 'highpass'); noise(.9, 1200, 60, .6, 'lowpass', .05) },
}
export const sfx = (n: string) => { try { const a = ctx(); if (files[n]) { const s = a.createBufferSource(); s.buffer = files[n]; s.connect(out); s.start() } else synth[n]() } catch {} }
// musik duel: dentum drum dan bass yang diulang
const BASS = [55, 55, 65.4, 49]
export const music = (on: boolean) => { clearInterval(timer); timer = null; if (!on) return; let n = 0
  timer = setInterval(() => { try { const a = ctx(), t = a.currentTime, play = (f: number, to: number, d: number, v: number, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(); o.type = type as OscillatorType; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(mus); o.start(t); o.stop(t + d) }
    if (n % 4 === 0) play(120, 40, .25, .6); if (n % 8 === 4) play(200, 90, .12, .25, 'triangle'); if (n % 2 === 0) play(BASS[(n >> 4) % 4] * (n % 16 === 14 ? 2 : 1), BASS[(n >> 4) % 4], .22, .18, 'sawtooth'); n++ } catch {} }, 140) }
