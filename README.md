# Antesi — Sito marketing

Landing page per Antesi (startup di automazione accounting con AI). Solo presentazione dell'idea + funzionalità: classificazione fatture AI, download automatico dall'Agenzia delle Entrate (Cassetto fiscale / SdI), download automatico di estratti conti (open banking), bilanci & forecasting, monitoraggio continuo.

## Stack

- **Astro 7** (static output) + **React 19** islands
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- Nessun backend: build statico in `dist/`

## Comandi

```sh
npm install
npm run dev        # http://localhost:4321/
npm run build      # build statico in dist/
npm run preview    # anteprima del build
```

## Asset generati localmente

- `public/brand/hero-tulip.mp4` — video hero, generato in locale con LTX-2.5 (`video_ltx2_5_t2v`, clip `gemma4-12b-with-proj-ltx-2.5-comfy-int8-convrot.safetensors`)
- `public/brand/hero-tulip-poster.png` — poster del video
- `public/brand/brand-tulip.png` — illustrazione tulipano generativa (FLUX/Krea via ComfyUI)
- `public/og.png` — social card (composite PIL: brand-tulip + wordmark)

## Note

- La build disabilita la telemetry di Astro (`ASTRO_TELEMETRY_DISABLED=1`) per ambienti senza `~/.config/astro`.
- Il tema chiaro/scuro è gestito con `data-theme` + `localStorage` (`antesi-theme`) e pre-paint script.
- Animazioni rispettano `prefers-reduced-motion`.
