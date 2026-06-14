import { useEffect, useRef } from "react"
import { WaterReveal } from "@/lib/water-reveal"

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return
    const reveal = new WaterReveal(canvas, {
      beforeUrl: "/media/before.jpg",
      afterUrl: "/media/after.jpg",
      onReady: () => canvas.classList.add("opacity-100"),
    })
    reveal.start()
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? reveal.start() : reveal.stop()),
      { threshold: 0 }
    )
    io.observe(section)
    return () => {
      io.disconnect()
      reveal.dispose()
    }
  }, [])

  return (
    <section ref={sectionRef} id="hero" className="relative h-svh min-h-[640px] overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />
      <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <img src="/media/logo.png" alt="ELEVATE Barber Shop" className="mb-6 h-20 w-auto" />
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">Premium Quality · Est. 2020</p>
        <h1 className="text-5xl leading-none md:text-7xl">
          Walk in. <span className="shimmer">Elevate.</span>
        </h1>
        <p className="mt-5 max-w-md text-foreground/80">
          Precision cuts, sharp fades and clean shaves. Move your cursor across the chair — see the difference.
        </p>
      </div>
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[0.7rem] uppercase tracking-[0.2em] text-foreground/60">
        <span className="mr-2 inline-block size-1.5 animate-pulse rounded-full bg-gold align-middle" />
        Hover the photo to reveal the cut
      </div>
    </section>
  )
}
