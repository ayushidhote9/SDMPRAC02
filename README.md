# BREW & BLOOM — Every Sip Tells a Story

A premium, interactive specialty coffee brand website built with semantic HTML5, modern CSS custom properties, modular JavaScript, **GSAP + ScrollTrigger**, and locally bundled editorial photography.

---

## Visual Identity & Palette

| Token | Hex | Usage |
| --- | --- | --- |
| Espresso Brown | `#2B1812` | Primary dark surfaces, header & editorial anchors |
| Caramel | `#B87945` | Primary accents, active states, highlights & CTAs |
| Cream | `#F5EBDD` | High-contrast text on dark & light editorial sections |
| Coffee Beige | `#D6B995` | Subtle metadata, borders, and warm secondary copy |
| Warm Copper | `#A65E36` | Interactive accents, glow trims, and light-section eyebrows |

---

## Key Features & Coffee Animations

- **Cinematic Hero**: Full-screen coffee photograph with animated **rising steam plumes**, **coffee splash SVG droplets & ripple rings**, depth-layered **floating coffee beans** (with subtle pointer parallax), and **liquid text reveals**.
- **GSAP + ScrollTrigger Choreography**: Staggered section reveals, scrubbed parallax coffee imagery, smooth section-curtain transitions, and an animated **SVG scroll-progress ring** back-to-top button.
- **Marquee Ribbons**: Continuous coffee-themed marquees featuring *"FRESHLY BREWED • PERFECTLY CRAFTED • MADE WITH LOVE"*.
- **Full Interactive Menu**: Filterable & searchable menu featuring **Espresso, Cappuccino, Café Latte, Mocha, Cold Coffee, Caramel Macchiato, Iced Americano, and Signature Brew** with realistic sample INR pricing.
- **Product Details Modal**: Dynamic pour-size selector updating INR prices live, tasting notes, origin, roast level, and brew specs.
- **Demo Cart & Wishlist Drawers**: Session-only bag with quantity controls, 5% GST estimate, wishlist heart toggles with pop feedback, and one-click move-to-bag.
- **Editorial Gallery + Lightbox**: Bento-grid café and coffee photography with zoom/rotate hover effects and accessible keyboard-navigable lightbox.
- **Accessible & Reduced-Motion Safe**: Skip-to-content link, visible focus rings, ARIA labels, Escape-key closing, and complete `prefers-reduced-motion` safeguards.

---

## Privacy & Security Architecture

- **Zero PII Stored**: No names, emails, addresses, or passwords are ever saved to `localStorage`, cookies, or remote databases.
- **Anonymous Session Bag Only**: Demo cart and wishlist store only product IDs, sizes, and quantities inside temporary `sessionStorage` (`brew_bloom_demo_session_v1`).
- **Transparent Forms**: Contact Us and Newsletter forms run client-side validation only and clearly inform users that no data is transmitted or stored.
- **Zero Trackers or External Requests**: All photography, fonts, and GSAP scripts are served locally (`img-src 'self' data:`).
- **Zero Device Permissions**: No geolocation, camera, or microphone requests; explicitly disabled via `Permissions-Policy` in `vercel.json`.
- **Standalone Privacy Policy**: Available both as an in-page modal and at [`privacy.html`](./privacy.html).

---

## Project Structure

```text
├── index.html                  # Main semantic HTML5 site
├── privacy.html                # Dedicated Privacy Policy page
├── package.json                # Vite & GSAP dependencies
├── vite.config.js              # Relative base ('./') for Vercel & GitHub Pages
├── vercel.json                 # Security headers & caching config
├── .github/workflows/
│   └── deploy.yml              # GitHub Pages auto-deploy workflow
├── public/
│   ├── favicon.svg             # Custom Brew & Bloom SVG emblem
│   ├── robots.txt
│   └── images/                 # Optimized locally served coffee photography
└── src/
    ├── styles/
    │   ├── tokens.css          # Palette, typography, spacing & motion tokens
    │   ├── base.css            # Reset, typography, buttons & accessibility
    │   ├── animations.css      # Steam, splash, beans, marquee & liquid reveals
    │   ├── layout.css          # Section layouts, nav, footer & responsive grids
    │   └── components.css      # Menu cards, modals, drawers, forms & toasts
    └── js/
        ├── data.js             # Menu items, collection blends, reviews & gallery
        ├── state.js            # Privacy-first session-only cart & wishlist store
        ├── animations.js       # GSAP + ScrollTrigger motion controller
        └── main.js             # UI rendering, filters, modals & form validation
```

---

## Framework & Build Configuration

| Setting | Value |
| --- | --- |
| Framework | Vanilla HTML5 / CSS3 / ES Modules (bundled with **Vite 6**) |
| Animation Library | **GSAP 3.12** + ScrollTrigger (bundled locally) |
| Node.js Requirement | `>=20.0.0` |
| Install Command | `npm install` (or `npm ci` in CI/Vercel) |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Entry Points | `index.html`, `privacy.html` (multi-page Rollup build) |
| Environment Variables | None required (no API keys, secrets, or backend credentials) |

---

## Local Setup, Build & Test Commands

```bash
# 1. Install dependencies
npm install

# 2. Run local development server (http://localhost:5173)
npm run dev

# 3. Create optimized production build in ./dist
npm run build

# 4. Preview & test the exact production build locally (http://localhost:4173)
npm run preview
```

---

## Deployment Instructions

### Option 1: Vercel via GitHub (Recommended)
1. Initialize Git (if not already) and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Prepare Brew & Bloom for Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
   *(Your `.gitignore` automatically excludes `node_modules/`, `dist/`, `.vercel/`, and `.env*` files.)*
2. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
3. Import your GitHub repository.
4. Vercel auto-detects `vercel.json` with:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy** — HTTPS, clean URLs (`/privacy`), immutable asset caching, and strict security headers (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are applied automatically.

### Option 2: Vercel CLI
```bash
npm install -g vercel
vercel login
vercel          # Preview deployment
vercel --prod   # Production deployment
```

### Option 3: GitHub Pages
1. Push this repository to GitHub with default branch `main`.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` automatically runs `.github/workflows/deploy.yml` and publishes `./dist`.
4. Because `vite.config.js` uses `base: './'`, all images, stylesheets, and `privacy.html` resolve cleanly on any subpath.

---

## Pre-Deployment QA Checklist

- [ ] Navigation links smoothly jump to sections and highlight active section on scroll.
- [ ] Category filter pills & live search update menu results immediately (with clear empty state).
- [ ] Product modal updates INR pricing across size options and adds items to demo bag.
- [ ] Cart quantity controls, GST total, wishlist toggle, and move-to-bag work accurately.
- [ ] Contact form & newsletter display inline validation errors and transparent demo confirmation notices.
- [ ] Escape key closes modals, drawers, and mobile menu cleanly.
- [ ] Responsive layout verified across mobile, tablet, laptop, and desktop viewports.
- [ ] Tested in Chrome, Firefox, and Edge with zero console or CSP errors.
- [ ] Verified `localStorage` remains completely empty (no personal data persisted).
