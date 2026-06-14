# ELEVATE Barber Shop — website

High-end one-page barbershop site.

- **Hero**: WebGL water reveal — move the cursor over the photo and a liquid "wet"
  trail reveals the *after* haircut over the *before*. Leave it and it dries back.
- **Below the hero**: every section scrolls over the fixed *clippers falling* video.
- **Stack**: Vite · Three.js (WebGL shader) · GSAP + ScrollTrigger · Lenis smooth scroll · Tailwind.

## Run it

```bash
npm install      # first time only
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # preview the built site
```

## Edit the content (all placeholders)

| What | Where |
|------|-------|
| Prices / services | `index.html` → `#services` |
| Before/after cards | `index.html` → `#work` |
| Story + stats | `index.html` → `#about` |
| Hours / address / email | `index.html` → `#contact` |
| **Phone number** (`tel:`) | search `15551234567` in `index.html` |
| **WhatsApp number** (`wa.me/...`) | search `15551234567` in `index.html` (3 spots: 2 buttons + floating bubble) |

## Swap the media

Drop replacements into `public/media/` (keep the names):

- `before.jpg` / `after.jpg` — hero pair (same dimensions = best alignment)
- `logo.png` — the crest
- `clippers.mp4` + `clippers.webm` — background video (`clippers-poster.jpg` = first frame)

Add more before/after pairs by duplicating a `<figure class="ba">` block in `#work`
and pointing its two `<img>` at new files.

## Tune the water effect

The reveal is **persistent** — painted area stays revealed until the page
reloads (the sim field only ever grows; reload = reset).

`src/water-reveal.js`:

- `uRadius` — brush size.
- `edge = smoothstep(0.03, 0.20, e …)` — how quickly painted → *after*.
- ambient `* 0.0032` in the display shader — standing-water shimmer strength.
- Want it to dry back instead? Re-add a `e *= 0.97` decay line in the sim shader.

## Deploy

Push to Vercel (or any static host). Build command `npm run build`, output `dist`.
