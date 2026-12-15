# Fixes – Dec 2026

**Bugs fixed**
- Corrupt base64 fallback for the Zoro cursor (css/style.css, css/page-transition.css) threw ~90 `ERR_INVALID_URL` console errors per page load. Replaced with the real cursors/zoro-pointer.png data.
- Side tabs ("IRL • Insights", "Doodle Studio") covered the hero tagline and "Explore Works" button on 1100–1439px screens (most laptops). They now float only at ≥1440px and dock bottom-left below that (css/polish.css).
- Visitors saw "+ Add Achievement", "+ Pin" and "× delete" buttons. These are now hidden unless edit mode is on.
- treasure-chest.html could be opened directly without solving the trial. It now redirects to stash-trial.html until the trial is solved (and is marked noindex).
- Links that went nowhere (`#`, https://linkedin.com, https://github.com) are now hidden instead of shown (social links, project Live Demo / Source Code buttons).
- The contact email in the HTML (tech.deepakk@outlook.com) didn't match the one the JS shows and copies (deepak@synapsecalyx.com). Both now use the config value.
- The E2E test harness only looked for Chrome on Windows. It now also finds it on Linux/macOS or via `CHROME_PATH`.

**Added**
- og:image (images/og-preview.jpg, 1200×630), og:url, twitter card and canonical tags, so links shared on WhatsApp/LinkedIn show a preview.
- robots.txt, sitemap.xml, and a custom 404.html.

**Edit mode**
Open `https://zerefnochills.vercel.app/?admin` once to show the add/delete controls in your own browser. Open `/?admin=off` to hide them again.
Note: anything added this way is saved only in that browser (localStorage). To publish an item, add it to `PORTFOLIO_CONFIG` in js/main.js.

**Still to fill in (js/main.js → PORTFOLIO_CONFIG)**
- `socials.linkedin`: full profile URL. The link stays hidden until it is set.
- `socials.resume`: a résumé PDF link.
- Each project's `liveUrl` and `githubUrl`. The buttons stay hidden until they are real links.

# Manga ink redesign – Dec 2026

**New look (refined manga ink)**
- **Background:** warm paper colour with halftone screentone fading in from the corners (css/manga.css). It follows all four ink themes.
- **Loader:** a manga title page (name, Luffy quote in a speech bubble, a red brush-stroke progress bar, a "DP" hanko seal) over radiating speed lines. Removed the heavy wobble filter that made the old loader janky.
- **Page transition** (between portfolio, Doodle Studio and the treasure pages): ink-black page with speed lines and a white/red split title. Also fixed a CSS error in page-transition.css that stopped its progress bar from animating.
- **Tech strip:** the running-guy ticker is replaced by two crossing ink tapes. The front is a black band with the stack names and red ink bursts; the back is a screentone band with outlined words and katakana sound effects (ドン!, ゴゴゴ). Both pause when off-screen or hovered.
- **Journey:** the sticky scroll deck is replaced by a 4-panel manga page. Each panel has a chapter tag, role, company, caption and a "Read chapter" expander; the Horizon panel ends with "To be continued". One column on phones.
- **Doodle Studio:** restyled for laptops, tablets (new 769–1100px layout) and Android: ink-bordered panels, hard shadows, narration-box section titles, a black phone toolbar with a red top line, a bottom sheet with a grab handle, and the keyboard-shortcut hint hidden on phones.

**Tests:** the 20 checks for the old scrolling journey were replaced with checks for the panel grid (layout at 4 widths, expanding chapters, phone tap sizes, all 4 themes). 70/70 pass.

**Left in place (now unused):** the old journey CSS in polish.css and its JS function in main.js (it exits immediately now), plus images/running-guy.png. Safe to delete later.

# Clean-up pass – Dec 2026

**Removed**
- Nav controls: sound on/off, the Zoro sword cursor toggle, and the "ink" theme picker. The site now has one theme, no sound effects (portfolio, Doodle Studio and the trial/treasure pages) and the normal cursor everywhere.
- Background clutter: the coffee/tea ring, the margin doodles, the scattered hero doodles and the ship divider.
- Chopper drawings in the About section and the footer.
- Floating side tabs ("IRL • Insights", "Doodle Studio"). Doodle Studio now has a Playground card under the projects and a footer link.
- The IRL board feature (popup, add-pin form, contact note). It only saved to each visitor's own browser.
- The "Unlock Captain's Secret Stash" hero button and its toast. The trial is still reachable from the footer ("Secret trial ✦").
- The "1 online" live counter.
- Project filter buttons (only 4 projects) and the Achievements filters / add / delete controls.
- Achievements that repeated the Journey (Founder, Event Organiser, Tech Lead) and the joke "Bounty Club" card. "VERIFIED HONOR" labels.

**Restyled**
- Every card (About, Projects, Skills, Achievements, Contact) now shares one look: straight ink border, hard offset shadow, red shadow on hover. Washi-tape strips and wobbly borders are gone.
- Skills category titles are black narration boxes; emoji in them removed.
- Contact links are plain ink cards instead of pastel sticky notes.
- New footer: name, GitHub / Email / Doodle Studio / Secret trial links, copyright.
- Nav "fame" is now "awards"; the section is "Achievements".
