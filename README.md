# Deepak Pandey, portfolio

https://zerefnochills.vercel.app

A 3D pocket computer, "Model 01", that comes apart as you scroll. Each part is a section of the site. The model has no 3D file: every surface, key and circuit is built in code with Three.js.

| Section | What happens |
| --- | --- |
| Hero | The computer turns with the pointer. Drag to spin it. Letters in the name widen under the cursor. |
| What's inside | It separates into layers, with labels that link to each section. |
| Work | The screen runs a small live demo of each project and reacts to the pointer. |
| Skills | 52 keys, one per tool. Hover a key, or press a letter on a real keyboard. |
| Journey | A light runs along the circuit board from job to job. |
| Play | Draw on the 3D screen, squash bugs, or make a beat. |
| Contact | It closes again and shows the visitor's message as they type. |

**Zeref** is the helper in the corner. It answers questions about Deepak and moves the page or the computer to match. It is rule based and runs in the browser: no AI service, no key, no cost.

## Files

```
index.html            page content
css/base.css          font, colours, buttons (shared by every page)
css/site.css          home page
src/                  source for the home page script
  device.js           the 3D model
  studio.js           lights and reflections
  screens.js          what the screen shows
  play.js             doodle, bug game, beat maker
  bot.js              Zeref
  skills.js           skills and their icons
  main.js             scrolling, pointer, everything else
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

Skill icons are from Devicon (MIT). Three.js is MIT.
