import * as THREE from 'three'
// @ts-ignore
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
// @ts-ignore
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'
// @ts-ignore
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass'
// @ts-ignore
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass'
// @ts-ignore
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment'
export const PRESETS: any[] = [
  { n: 'Rendah', shadow: false, bloom: false, env: false, vig: false, pr: .75, sm: 512 },
  { n: 'Sedang', shadow: true, bloom: false, env: false, vig: true, pr: 1, sm: 1024 },
  { n: 'Tinggi', shadow: true, bloom: true, env: true, vig: true, pr: 1.25, sm: 2048 },
  { n: 'Ultra', shadow: true, bloom: true, env: true, vig: true, pr: 1.75, sm: 4096 }]
export const loadCfg = () => { try { return JSON.parse(localStorage.getItem('ga_gfx') || 'null') || { ...PRESETS[2] } } catch { return { ...PRESETS[2] } } }
const VIG = { uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);float d=distance(v,vec2(.5));c.rgb*=1.-smoothstep(.3,.85,d)*.45;c.rgb=(c.rgb-.5)*1.1+.5;gl_FragColor=c;}' }
// Rig: bloom + vinyet lewat EffectComposer (dengan MSAA), refleksi lewat environment map prosedural
export class Rig {
  c: any = PRESETS[2]; comp: any = null; rp: any; bl: any; vg: any; env: any = null
  constructor(public R: THREE.WebGLRenderer) {
    try { const rt = new (THREE as any).WebGLMultisampleRenderTarget(2, 2, { type: THREE.HalfFloatType }); this.comp = new EffectComposer(R, rt)
      this.rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); this.bl = new UnrealBloomPass(new THREE.Vector2(256, 256), .7, .6, .8); this.vg = new ShaderPass(VIG)
      this.comp.addPass(this.rp); this.comp.addPass(this.bl); this.comp.addPass(this.vg) } catch { this.comp = null }
    try { this.env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture } catch { this.env = null }
  }
  apply(c: any) { this.c = c; if (this.comp) { this.bl.enabled = !!c.bloom; this.bl.strength = c.n === 'Ultra' ? 1 : .7; this.vg.enabled = !!c.vig } }
  resize(w: number, h: number) { if (this.comp) { this.comp.setPixelRatio(this.R.getPixelRatio()); this.comp.setSize(w, h) } }
  render(sc: any, cam: any) {
    sc.environment = this.c.env ? this.env : null
    if (this.comp && (this.c.bloom || this.c.vig)) { this.rp.scene = sc; this.rp.camera = cam; this.comp.render() } else this.R.render(sc, cam)
  }
}
