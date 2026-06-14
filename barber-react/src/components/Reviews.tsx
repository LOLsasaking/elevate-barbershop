import { Reveal } from "@/components/fx"
import { Card } from "@/components/ui/card"
import { Star } from "lucide-react"
import { REVIEWS } from "@/lib/data"

export function Reviews() {
  return (
    <section id="reviews" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
      <Reveal className="mx-auto mb-14 max-w-2xl text-center">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gold">Word of Mouth</p>
        <h2 className="text-4xl md:text-5xl">What the chair hears</h2>
        <p className="mt-4 text-muted-foreground">Straight talk from the people who sit down and walk out sharper.</p>
      </Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {REVIEWS.map((r, i) => (
          <Reveal key={r.author} delay={(i % 3) * 80}>
            <Card className="h-full gap-4 p-7">
              <div className="flex gap-1 text-gold">
                {Array.from({ length: 5 }).map((_, s) => <Star key={s} className="size-4 fill-current" />)}
              </div>
              <blockquote className="leading-relaxed text-foreground/90">“{r.quote}”</blockquote>
              <figcaption className="mt-auto text-sm text-gold">{r.author} · <span className="text-muted-foreground">{r.role}</span></figcaption>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
