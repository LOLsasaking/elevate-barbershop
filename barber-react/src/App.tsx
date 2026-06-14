import { ScrollProgress } from "@/components/fx"
import { Nav } from "@/components/Nav"
import { Hero } from "@/components/Hero"
import { Services } from "@/components/Services"
import { Work } from "@/components/Work"
import { Reviews } from "@/components/Reviews"
import { About } from "@/components/About"
import { Contact } from "@/components/Contact"
import { SiteFooter, WhatsAppFab } from "@/components/SiteFooter"

export default function App() {
  return (
    <>
      <ScrollProgress />
      <Nav />
      <main>
        <Hero />
        <Services />
        <Work />
        <Reviews />
        <About />
        <Contact />
      </main>
      <SiteFooter />
      <WhatsAppFab />
    </>
  )
}
