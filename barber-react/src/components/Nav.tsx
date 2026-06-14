import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { NAV } from "@/lib/data"

export function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 60)
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-3 transition-colors duration-300 md:px-8 ${
        solid ? "border-b border-border bg-background/85 backdrop-blur-md" : ""
      }`}
    >
      <a href="#hero" className="flex items-center gap-2">
        <img src="/media/logo.png" alt="ELEVATE" className="h-10 w-auto" />
      </a>
      <nav className="hidden items-center gap-7 text-sm text-foreground/85 md:flex">
        {NAV.map((n) => (
          <a key={n.href} href={n.href} className="transition-colors hover:text-gold">{n.label}</a>
        ))}
      </nav>
      <Button asChild>
        <a href="#contact">Book now</a>
      </Button>
    </header>
  )
}
