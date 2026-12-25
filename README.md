# Deepak Pandey, portfolio

An illustrated pirate voyage: https://zerefnochills.vercel.app

Plain HTML, CSS and JavaScript. No build step and no libraries. All artwork is original SVG written into `index.html`, so every part of it can move.

## What happens on the page

| Section | Scene |
| --- | --- |
| Hero | A sea king rises in front of the captain. Its eye follows the pointer. |
| About | Scrolling pulls the camera back until the hero is the photo in a wanted poster, which then fades to the portrait. |
| Work | Four treasure cards. The front one turns over; use the buttons, arrow keys or a swipe. |
| Skills | A scanner moves down the captain and shows the skeleton. Each stop is a skill group. |
| Journey | Each chapter lifts its own glowing card off a candlelit table. |
| Doodle Studio | A pencil sketch gets coloured in. Links to the drawing app. |
| Contact | Snail phone, fireflies and a form that opens the visitor's email app. |

Visitors who ask their device for reduced motion get the same content with no animation.

## Files

```
index.html            home page and all artwork
css/base.css          fonts, colours and buttons shared by every page
css/voyage.css        home page styles
js/voyage.js          home page motion, project details
js/dispatches.js      the Dispatches feed
doodle.html           Doodle Studio (css/doodle-manga.css)
stash-trial.html      secret trial (css/secret.css)
treasure-chest.html   the vault (css/secret.css)
js/page-transition.js transition between pages (css/page-transition.css)
images/tech/          skill icons from Devicon (MIT)
tests/e2e/            browser tests
```

## Changing things

**Project links.** Open `js/voyage.js`, find `PROJECTS` and set `liveUrl` and `githubUrl`. The buttons stay hidden until the links are real.

**Skills, chapters and about text.** Edit them directly in `index.html`.

**Colours.** Edit the variables at the top of `css/base.css`.

**Post a dispatch.** Add an entry at the top of `DISPATCHES` in `js/dispatches.js`:

```js
{ date: "2026-12-20", title: "Shipped X", text: "One or two sentences.", link: "https://...", linkLabel: "See it" }
```

## Run it

```bash
npx serve .
```

## Test it

Needs Chrome installed.

```bash
npm test
```
