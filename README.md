# Deepak Pandey, portfolio

https://zerefnochills.vercel.app

A bold, flat, playable portfolio. Every section is its own scene.

| Section | What happens |
| --- | --- |
| Hero | The name is a stack of 3D letters. Grab them, throw them, put them back. |
| Work | Four full-screen posters, each a small toy. Each wipes in with a different shape. |
| Skills | 52 blocks in a pile. Choose a group and its blocks line up. |
| Journey | A lift ride: one floor per role, dawn on the roof. Things in the rooms react to clicks. |
| Play | Doodle, squash bugs, or make a beat. |
| Contact | A paper plane follows the cursor and flies off when the form is sent. |

**Zeref** is the helper at the end of the bottom bar. It is rule based and runs in the browser: no AI service, no key, no cost.

## Files

```
index.html            page content and the lift drawings
css/base.css          font, colours, buttons (shared by every page)
css/site.css          home page
src/                  source for the home page script
  stage.js            3D scenes: letters, blocks, paper plane
  posters.js          the four project posters
  play.js             doodle, bug game, beat maker
  bot.js              Zeref
  skills.js           skills and their icons
  glyphs.js           letter outlines for the 3D name
  main.js             scrolling and everything else
js/site.js            built from src/, do not edit by hand
js/dispatches.js      the Dispatches feed
doodle.html           Doodle Studio
stash-trial.html      secret trial, leads to treasure-chest.html
tests/e2e/            browser tests
```

## Changing things

**Text and project links** are in `index.html`. Put a URL in a project's `data-link=""` and its button appears.

**Zeref's answers** are the `ANSWERS` list in `src/bot.js`. Each entry has the words it listens for, what it says, and where it goes.

**Skills** are in `src/skills.js`.

After changing anything in `src/`, rebuild:

```bash
npm install
```

```bash
npm run bundle
```

## Run and test

```bash
npx serve .
```

```bash
npm test
```

Tests need Chrome installed. Vercel needs no build step: `js/site.js` is committed.

Skill icons are from Devicon (MIT). Three.js and cannon-es are MIT. Archivo is OFL.
