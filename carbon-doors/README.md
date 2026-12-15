# ZEMEN — Carbon Fiber Architectural Doors (Addis Ababa)

Interactive 3D marketing site for a luxury carbon-fibre door company selling in Ethiopia.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui-style primitives (Radix) ·
React Three Fiber + drei + three.js · GSAP ScrollTrigger.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## What is in here

| Area | Where |
| --- | --- |
| Procedural door (slab, bevels, rails, gold reveal, concealed pivots, biometric handle bars, honeycomb cutaway, bolts) | `src/components/three/door-scene.tsx` |
| Canvas-generated carbon textures (2×2 twill, bronze-infused twill, forged) — colour / normal / roughness | `src/components/three/carbon-textures.ts` |
| Scroll-driven camera (hero → weave macro → cutaway), presets, parallax, touch-drag | `src/components/three/camera-rig.tsx` |
| Shared state (React ⇄ R3F) | `src/lib/store.ts` |
| Models, finishes, camera presets | `src/lib/catalog.ts` |
| EN / አማ copy | `src/lib/i18n.ts` |
| GSAP pinning, callouts, reveals | `src/components/experience.tsx` |
| Configurator HUD, quote drawer, inquiry form | `src/components/hud.tsx`, `quote-drawer.tsx`, `inquiry-form.tsx` |

## Behaviour notes

- Hero copy and CTAs are plain HTML/CSS over a fixed canvas: no layout shift, never blocked by WebGL.
  A CSS-only door is painted first and stays as the high-contrast fallback when WebGL is unavailable.
- `prefers-reduced-motion`: no pinning/scrubbing, no auto-drift or parallax, instant door/camera transitions,
  engineering callouts become a static grid.
- Inquiry form opens WhatsApp (`wa.me`) with the details and selected finishes pre-filled. **Nothing is stored
  server-side.** Wire up an API route / CRM if you need lead capture.

## Before launch — replace placeholders

- `src/lib/site.ts`: WhatsApp number, display phone, showroom area/hours, maps link
  (or set `NEXT_PUBLIC_WHATSAPP_NUMBER` / `NEXT_PUBLIC_PHONE_DISPLAY`).
- Brand name "ZEMEN" is a working title.
- Performance claims (45 dB, ballistic/impact, etc.) come from the brief and are shown as indicative design
  targets; replace with certified test data before publishing.
- Amharic copy was drafted for cultural fit; have a native copywriter review it.
