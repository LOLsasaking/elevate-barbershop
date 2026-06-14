import { Reveal } from "@/components/fx"
import { Card } from "@/components/ui/card"
import { SERVICES } from "@/lib/data"

export function Services() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
      <Reveal className="mx-auto mb-14 max-w-2xl text-center">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gold">The Menu</p>
        <h2 className="text-4xl md:text-5xl">Services &amp; Pricing</h2>
        <p className="mt-4 text-muted-foreground">
          Every visit includes a consultation, hot towel and a finish that lasts. Walk-ins welcome, appointments preferred.
        </p>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s, i) => (
          <Reveal key={s.name} delay={(i % 3) * 80}>
            <Card className="h-full gap-3 p-7 transition-colors hover:border-gold/50">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl">{s.name}</h3>
                <span className="font-heading text-lg text-gold">{s.price}</span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </Card>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Prices are placeholders — swap them for your real menu anytime.
      </p>
    </section>
  )
}
