import { Reveal } from "@/components/fx"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion"
import { CONTACT, FAQ } from "@/lib/data"

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-24 md:py-32">
      <Reveal className="mx-auto mb-14 max-w-2xl text-center">
        <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gold">Visit / Book</p>
        <h2 className="text-4xl md:text-5xl">Come get fresh.</h2>
        <p className="mt-4 text-muted-foreground">Tap to call or message — we'll lock in your slot.</p>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <Card className="h-full gap-6 p-8">
            <Block title="Hours" lines={CONTACT.hours} />
            <Block title="Find us" lines={CONTACT.address} />
            <Block title="Direct" lines={[CONTACT.phone, CONTACT.email]} />
          </Card>
        </Reveal>
        <Reveal delay={100}>
          <Card className="h-full justify-center gap-5 p-8">
            <h3 className="text-2xl">Ready when you are.</h3>
            <p className="text-muted-foreground">Fastest way to book is a quick message.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp us</a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={CONTACT.tel}>Call the shop</a>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Numbers &amp; address are placeholders — update them anytime.</p>
          </Card>
        </Reveal>
      </div>

      <Reveal className="mx-auto mt-16 max-w-2xl">
        <h3 className="mb-4 text-center font-heading text-2xl">Good to know</h3>
        <Accordion type="single" collapsible className="w-full">
          {FAQ.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  )
}

function Block({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div>
      <h4 className="mb-2 text-xs uppercase tracking-[0.25em] text-gold">{title}</h4>
      {lines.map((l) => <p key={l} className="text-foreground/85">{l}</p>)}
    </div>
  )
}
