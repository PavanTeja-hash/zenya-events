# Zenya Events & Spaces

Boutique event space & garden lawn in JP Nagar 4th Phase, Bengaluru.
React (Vite) · Tailwind CSS 3 · Framer Motion 11 · Lucide React.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview
```

## Structure

```
zenya-events/
├── index.html                  # fonts, meta, root
├── package.json
├── vite.config.js
├── tailwind.config.js          # palette, type, tracking tokens
├── postcss.config.js
├── public/favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx                 # page composition + providers
    ├── index.css               # base, .display / .eyebrow / .field / .text-link, grain
    ├── data/content.js         # ALL copy, images, reels, venue & contact details
    ├── context/
    │   ├── BookingContext.jsx  # space/occasion selection + drawer state
    │   └── CursorContext.jsx   # "View Moment" cursor pill label
    ├── hooks/
    │   ├── useFinePointer.js
    │   └── useLockBodyScroll.js
    ├── utils/motion.js         # easing, spring presets, wrap(), hideBroken()
    └── components/
        ├── Navbar.jsx            # translucent, hides on scroll-down
        ├── Hero.jsx              # masked line reveal + 1.08→1.0 media scale
        ├── Marquee.jsx           # scroll-velocity ticker
        ├── SpaceExplorer.jsx     # sticky split-screen, AnimatePresence cross-fades
        ├── Lookbook.jsx          # asymmetric parallax frames + lightbox
        ├── MomentLightbox.jsx
        ├── ReelShowcase.jsx      # staggered vertical reels, single-sound control
        ├── ReelCard.jsx          # in-view muted autoplay, play/sound buttons
        ├── HostingHighlights.jsx # numbered editorial index
        ├── FAQ.jsx               # hairline accordion
        ├── Footer.jsx            # Visit: address, hours, WhatsApp
        ├── WalkthroughDrawer.jsx # spring slide-over, pre-filled form
        ├── MagneticButton.jsx
        ├── MaskedText.jsx
        ├── ParallaxImage.jsx
        ├── Reveal.jsx
        └── CursorPill.jsx
```

## Before launch

- `src/data/content.js` → replace `VENUE` phone/WhatsApp/address/email placeholders.
- `REELS[].src` → swap the sample clips for your own 9:16 `.mp4` reels (keep them < 3 MB each).
- `WalkthroughDrawer.jsx` → `submit()` has a marked spot to POST the form to your backend or form service.
