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

# Round 4 – Dec 2026

**Contact & socials**
- Added LinkedIn (linkedin.com/in/deepak-pandey-459080369), X (x.com/zerefgotchills) and Behance (behance.net/zerefwhatever) to Contact and the footer. Links live in `PORTFOLIO_CONFIG.socials` (js/main.js) and in index.html.

**Achievements → Dispatches**
- Removed the Achievements section, its nav link, its code and its data.
- New **Dispatches** feed: a floating button (bottom-left) opens a side panel (bottom sheet on phones) with recent posts. A red dot pulses when there's a post the visitor hasn't seen.
- To post: add an entry at the top of the list in `js/dispatches.js` (date, title, text, optional link and image).

**Plain-language copy (for recruiters and PMs)**
- Project cards and project details rewritten without jargon. Tech stacks stay in the details popup for tech leads.
- About is one card in plain words; "Rules of the Crew" and the pirate headings are gone.
- Section labels: 01 About, 02 Work, 03 Experience, 04 Skills, 05 Contact. Contact form says "Send a message" / "Send".

**Doodle Studio redesign**
- Drawing-app layout: slim top bar (back, title, undo/redo/clear, Save PNG), a vertical brush rail with line icons and tooltips, a full-size paper canvas, and a settings panel (size, opacity, colour, stamps, paper).
- All emoji replaced with drawn line icons (brushes, stamps, phone toolbar). Palettes renamed Ink / Earth / Ocean / Forest; the duplicate red in the first palette is fixed.
- Phones: full-screen canvas, black bottom bar with icons, tools sheet with grab handle.

**New page transition** (Doodle Studio, trial, vault, back home)
- Three slanted ink slabs slash across the screen, a title stamps in, and they slide away on the next page. No emoji icons and no whoosh sound.

**Secret trial + vault rebuilt** (stash-trial.html, treasure-chest.html, css/secret.css)
- Night-ink page with slow speed lines. One riddle at a time on a paper panel: wrong answers get an ink strike-through, a shake and a hint; right answers slam a red 解 stamp and the panel slides away.
- Vault: a short note, the passcode (copy button + link to contact) and a printable "certificate of curiosity" with the visitor's name.
- Removed bounty counters, devil fruit, "nakama" copy and emoji.

**Motion**
- Cards and panels reveal with a comic ink-wipe as you scroll (js/motion.js). Turned off for people who prefer reduced motion.

**Fixes**
- Pressing Escape threw an error from the removed Achievements code.
- The headline font is now bundled for the secret pages and the transition, so it doesn't depend on Google Fonts.

# Round 5 – Dec 2026
- Contact email is now tech.deepakk@outlook.com everywhere (contact box, copy button, form, footer).
- Nav brand: brush-stroke ensō "D" mark, name in katakana ディーパック with "DEEPAK" underneath. Change the katakana in `PORTFOLIO_CONFIG.nameJa` (js/main.js) and in index.html.
- Favicon: red name seal (ディ / パク). New files: favicon.ico, images/favicon.png, images/apple-touch-icon.png, images/icon-512.png.
