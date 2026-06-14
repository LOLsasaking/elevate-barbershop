import { Reveal } from "@/components/fx"
import { WORK } from "@/lib/data"

export function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
      <Reveal className="mx-auto mb-14 max-w-2xl text-center">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gold">Before / After</p>
        <h2 className="text-4xl md:text-5xl">Transformations</h2>
        <p className="mt-4 text-muted-foreground">Hover any card to see the before. The chair does the rest.</p>
      </Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {WORK.map((w, i) => (
          <Reveal key={w.label} delay={(i % 3) * 80}>
            <figure className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-border">
              <img src="/media/after.jpg" alt="After the cut" loading="lazy" decoding="async"
                className="absolute inset-0 h-full w-full object-cover" />
              <img src="/media/before.jpg" alt="Before the cut" loading="lazy" decoding="async"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/80 to-transparent p-5 text-sm">
                <span className="rounded-full border border-gold/50 px-2 py-0.5 text-[0.7rem] uppercase tracking-widest text-gold">Hover</span>
                {w.label}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
