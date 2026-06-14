import { CONTACT } from "@/lib/data"

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-6 py-14 text-center">
      <img src="/media/logo.png" alt="ELEVATE Barber Shop" className="mx-auto mb-4 h-14 w-auto" loading="lazy" decoding="async" />
      <p className="text-sm text-muted-foreground">
        © {new Date().getFullYear()} ELEVATE Barber Shop · Premium Cuts &amp; Shaves
      </p>
      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-gold/70">Crafted with WebGL &amp; shadcn/ui</p>
    </footer>
  )
}

export function WhatsAppFab() {
  return (
    <a
      href={CONTACT.whatsapp}
      target="_blank"
      rel="noopener"
      aria-label="Message us on WhatsApp"
      className="fixed bottom-6 right-6 z-[70] grid size-14 place-items-center rounded-full bg-gold text-[#1a1407] shadow-[0_14px_40px_rgba(0,0,0,.5)] transition-transform hover:-translate-y-1 hover:scale-105"
    >
      <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor">
        <path d="M16 3C9.4 3 4 8.4 4 15c0 2.1.6 4.1 1.6 5.9L4 29l8.3-1.6c1.7.9 3.6 1.4 5.7 1.4 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-4.9 1 1-4.8-.3-.4A9.7 9.7 0 016.2 15C6.2 9.6 10.6 5.2 16 5.2S25.8 9.6 25.8 15 21.4 24.8 16 24.8zm5.4-7.3c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.5.1-.6l.5-.5.3-.5c.1-.2 0-.4 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4a3.4 3.4 0 00-1 2.5 5.9 5.9 0 001.2 3.1c.2.2 2.6 4 6.4 5.6 2.4 1 3.3 1 4.5.9.7-.1 1.8-.7 2.1-1.5.3-.7.3-1.4.2-1.5l-.5-.2z"/>
      </svg>
    </a>
  )
}
