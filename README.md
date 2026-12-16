# ✒️ Deepak Pandey — Portfolio & Digital Sketchbook

> A hand-crafted, ink-on-parchment developer & software craftsman portfolio inspired by tactile paper aesthetics, SVG turbulence wobble filters, interactive canvas drawing, synthesized Web Audio, and authentic One Piece voyage adventures.

---

## 🧭 Project Structure

```
portfolio/
├── index.html              # Main portfolio application entrypoint
├── doodle.html             # Dedicated digital sketchbook studio (3D page fold)
├── stash-trial.html        # Captain's Trial interactive quiz game
├── treasure-chest.html     # Unlocked secret treasure stash vault
├── favicon.ico             # Site favicon
├── package.json            # NPM test runner scripts & metadata
├── README.md               # Documentation
│
├── css/
│   ├── style.css           # Core stylesheet (typography, layout, components, themes)
│   ├── polish.css          # Viewport ratios, One Piece Wanted poster & hero refinements
│   ├── manga.css           # Paper background, loader, ink tape, journey panels, Dispatches, reveals
│   ├── secret.css          # Secret trial + vault pages
│   └── doodle-manga.css    # Doodle Studio layout (laptop, tablet, Android)
│
├── js/
│   ├── main.js             # Core portfolio logic, audio synthesis, canvas, journey engine
│   └── polish.js           # Dynamic heading triggers & scroll progress
│
├── images/                 # Graphic assets, avatar seal, character cutout & wanted poster
├── cursors/                # Custom Roronoa Zoro katana & Enma sword cursor assets
├── fonts/                  # Local font files (Chewy, Spicy Rice)
│
└── tests/
    └── e2e/                # Automated 4-tier E2E testing harness (70 assertions)
        ├── runner.js       # Main test runner
        ├── harness.js      # Headless Chrome CDP test harness
        ├── tier1_feature_coverage.js
        ├── tier2_boundary_corner.js
        ├── tier3_cross_feature.js
        └── tier4_real_world.js
```

---

## 🎨 Key Features & Architecture

1. **One Piece Wanted Bounty Poster (Hero Section)**:
   - High-fidelity Wanted Poster template with a character cutout window, Chopper peeker, and pushpin.
   - Live clickable berry bounty (`฿ 3,000,000,000 -`) that increments with sound and celebration banner.
   - Authentic gold/cream typography over dark gradient with WCAG AAA accessibility.

2. **Journey as a Manga Page**:
   - Four chapters laid out as comic panels in one grid (stacks to one column on phones).
   - Each panel has a narration caption and a "Read chapter" button that expands the details (plain `<details>`, no JS).
   - Styles live in `css/manga.css`.

3. **Dedicated Doodle Studio & 3D Paper Flip (`doodle.html`)**:
   - Pinned bookmark ribbon on the left edge with real-time flutter.
   - 3D perspective paper fold transition with synthesized paper rustle audio.
   - 6 brush presets (Fountain, Calligraphy, Pencil, Marker, Splatter, Eraser), color wheel, One Piece stamps, undo/redo, and PNG export.

4. **Interactive Captain's Secret Stash Trial (`stash-trial.html` & `treasure-chest.html`)**:
   - Multi-step interactive quiz game guarding the captain's private stash.
   - Unlocks interactive 3D treasure chest reward vault with sound effects.

5. **Clean, single theme**:
   - One warm-paper "manga ink" look (no theme picker, no sound effects, normal system cursor).

---

## ⚙️ Customization

Open [`js/main.js`](file:///c:/Users/altze/OneDrive/Desktop/portfolio-updated/portfolio/js/main.js) and locate the `PORTFOLIO_CONFIG` object near the top:

```javascript
const PORTFOLIO_CONFIG = {
  name: "Deepak Pandey",
  bounty: "3,000,000,000",
  photoUrl: "images/media_1794201865931_238ddac4.jpg",
  tagline: "Founder & Software Craftsman · Crafting scalable web platforms, digital systems, and creative code.",
  email: "tech.deepakk@outlook.com",
  status: "FOUNDER @ SYNAPSE CALYX · OPEN FOR COLLABORATIONS · 2026",
  socials: {
    github: "https://github.com/zerefnochills",
    linkedin: "https://linkedin.com",
    resume: "#"
  }
};
```

---

## 🧪 Running Automated E2E Tests

All automated tests run headless Chrome over Chrome DevTools Protocol (CDP) across mobile (375px), tablet (768px), desktop (1024px), large desktop (1440px), and ultra-wide (1920px):

```bash
# Run all 4 test tiers (70 assertions)
npm test

# Run a specific tier
npm run test:tier1
npm run test:tier2
npm run test:tier3
npm run test:tier4
```

---

## 🚀 Local Development & Deployment

### Local Preview
Double-click `index.html` to run directly in any browser, or use any local static server:

```bash
npx serve .
# or
python -m http.server 8000
```

### GitHub Pages Deployment
Push the repository to GitHub and enable **GitHub Pages** under `Settings > Pages` with source set to the `main` branch.


## Posting a Dispatch

Open `js/dispatches.js` and add an entry at the top of `DISPATCHES`:

```js
{ date: "2026-12-20", title: "Shipped X", text: "One or two sentences.", link: "https://...", linkLabel: "See it" }
```
