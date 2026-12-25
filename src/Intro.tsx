import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

export default function Intro({ done }: { done: () => void }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = box.current!
    let raf = 0, renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, alpha: true }) } catch { done(); return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
    const geo = new THREE.TorusGeometry(2.2, 0.008, 8, 120)
    const rings = Array.from({ length: 16 }, (_, i) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xc2b6e4, transparent: true, opacity: 0.55 - i * 0.03 }))
      m.position.z = -i * 1.6; m.rotation.z = i * 0.35; scene.add(m); return m
    })
    const size = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }
    size(); addEventListener('resize', size)
    const camZ = { z: 5 }
    const tween = gsap.to(camZ, { z: -16, ease: 'none', scrollTrigger: { scroller: el, trigger: el.firstElementChild, start: 'top top', end: 'bottom bottom', scrub: 1, onLeave: done } })
    const loop = (t: number) => { cam.position.z = camZ.z; rings.forEach((r, i) => (r.rotation.z = i * 0.35 + t * 0.00006)); renderer.render(scene, cam); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); tween.scrollTrigger?.kill(); tween.kill(); geo.dispose(); renderer.dispose() }
  }, [done])
  return (
    <div ref={box} className="fixed inset-0 z-50 overflow-y-auto bg-ink">
      <div className="h-[260dvh]">
        <div className="sticky top-0 flex h-dvh flex-col items-center justify-center overflow-hidden">
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
          <h1 className="relative text-5xl font-black tracking-tighter">UNFILTERED<span className="text-lime">.</span></h1>
          <p className="relative mt-3 text-mute">Be yourself. Just in English.</p>
          <p className="label absolute bottom-24">Scroll to step in</p>
          <button className="btn absolute right-4 top-[max(1rem,env(safe-area-inset-top))] bg-ink" onClick={done}>Skip</button>
        </div>
      </div>
    </div>
  )
}
