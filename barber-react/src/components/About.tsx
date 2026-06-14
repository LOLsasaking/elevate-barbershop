import { Reveal, CountUp } from "@/components/fx"
import { Card } from "@/components/ui/card"
import { STATS } from "@/lib/data"

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <Reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gold">Our Story</p>
          <h2 className="text-4xl md:text-5xl">Sharp since day one.</h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">
            ELEVATE opened its doors in 2020 with one obsession: the perfect finish. No rushed cuts, no guesswork — just
            skilled hands, a clean chair and a result you wear with confidence.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            From skin fades to straight-razor shaves, every service is a craft. Come for the cut, stay for the ritual.
          </p>
          <div className="mt-9 grid grid-cols-3 gap-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <strong className="font-heading text-3xl text-gold md:text-4xl">
                  <CountUp to={s.to} decimals={s.decimals} suffix={s.suffix} />
                </strong>
                <span className="mt-1 block text-xs text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={120}>
          <Card className="items-center gap-5 p-12 text-center">
            <img src="/media/logo.png" alt="ELEVATE crest" className="w-full max-w-[200px]" loading="lazy" decoding="async" />
            <p className="font-heading text-xl text-gold">“Premium Quality. Cuts &amp; Shaves.”</p>
          </Card>
        </Reveal>
      </div>
    </section>
  )
}
