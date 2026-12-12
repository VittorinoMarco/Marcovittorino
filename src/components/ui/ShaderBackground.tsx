import { useEffect, useRef } from 'react'

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_energy;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i+vec2(1.,0.)), c = hash(i+vec2(0.,1.)), d = hash(i+vec2(1.,1.));
  vec2 u = f*f*(3.-2.*f);
  return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for(int i=0;i<5;i++){ v += a*noise(p); p = p*2.02 + vec2(7.3,3.1); a *= .5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float asp = u_res.x / u_res.y;
  vec2 p = (uv - .5) * vec2(asp, 1.);
  float t = u_time * .055;

  vec2 q = vec2(fbm(p*1.5 + t), fbm(p*1.5 + vec2(5.2,1.3) - t));
  vec2 r = vec2(fbm(p*2.0 + 3.6*q + vec2(1.7,9.2) + t*1.4), fbm(p*2.0 + 3.6*q + vec2(8.3,2.8) - t*1.1));
  float f = fbm(p*1.35 + 3.8*r);

  vec2 m = (u_mouse - .5) * vec2(asp, 1.);
  float md = length(p - m);
  f += (.28 + .25*u_energy) * exp(-md*3.2);
  f = clamp((f - .24) * 2.15, 0., 1.5);

  vec3 ink    = vec3(.031,.043,.078);
  vec3 deep   = vec3(.055,.098,.36);
  vec3 cobalt = vec3(.137,.255,.96);
  vec3 sky    = vec3(.55,.66,1.);
  vec3 sig    = vec3(1.,.35,.17);

  vec3 col = mix(ink, deep, smoothstep(.25,.72,f));
  col = mix(col, cobalt, smoothstep(.55,.95,f) * .85);
  col = mix(col, sky, smoothstep(.9,1.15,f) * .35);
  col += sig * smoothstep(.78,1.,length(r)) * .10;

  float vig = 1. - smoothstep(.3, 1.25, length(uv-.5)*1.2);
  col *= mix(.7, 1., vig);
  float g = hash(gl_FragCoord.xy + u_time) - .5;
  col += g * .035;
  gl_FragColor = vec4(col, 1.);
}
`

type Props = { className?: string; scale?: number }

/** Sfondo WebGL fluido (nessuna libreria). Se WebGL non c'è, resta il gradiente CSS di fallback. */
export function ShaderBackground({ className = '', scale = 0.55 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)
      if (!sh) return null
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh)
        return null
      }
      return sh
    }
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uMouse = gl.getUniformLocation(prog, 'u_mouse')
    const uEnergy = gl.getUniformLocation(prog, 'u_energy')

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, energy: 0, last: 0 }
    let visible = true
    let raf = 0
    let w = 0
    let h = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * scale
      w = Math.max(2, Math.round(rect.width * dpr))
      h = Math.max(2, Math.round(rect.height * dpr))
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true
    })
    io.observe(canvas)

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.tx = (e.clientX - rect.left) / rect.width
      mouse.ty = 1 - (e.clientY - rect.top) / rect.height
      mouse.energy = Math.min(1, mouse.energy + 0.12)
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const start = performance.now()
    const render = (now: number) => {
      raf = requestAnimationFrame(render)
      if (!visible) return
      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06
      mouse.energy *= 0.96
      gl.uniform2f(uRes, w, h)
      gl.uniform1f(uTime, reduced ? 12 : (now - start) / 1000)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uEnergy, mouse.energy)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [scale])

  return (
    <canvas
      ref={ref}
      className={`absolute inset-0 h-full w-full bg-[radial-gradient(ellipse_at_30%_20%,#1a2cc4,#080b14_70%)] ${className}`}
      aria-hidden
    />
  )
}
