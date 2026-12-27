# Deepak Pandey, portfolio

https://zerefnochills.vercel.app

A bold, flat, playable portfolio. Every section is its own scene.

| Section | What happens |
| --- | --- |
| Hero | The name is a stack of 3D letters. Grab them, throw them, put them back. |
| Work | Five full-screen posters for real projects, each a small toy about what the project does. The rest are listed below them. Each wipes in with a different shape. |
| Skills | 52 blocks in a pile. Choose a group and its blocks line up. |
| Journey | A lift ride: one floor per role, dawn on the roof. Things in the rooms react to clicks. |
| On the wall | Photos of wins and events, loose on the wall: drag, throw, tidy, open. Hidden until the first photo is posted. |
| Right now | A flap board: local time, current work, what he is open to, and the latest GitHub push (live). |
| Play | Doodle, squash bugs, or make a beat. |
| Contact | A paper plane follows the cursor and flies off when the form is sent. |

**Zeref** is the helper at the end of the bottom bar. It is rule based and runs in the browser: no AI service, no key, no cost.

## Files

```
index.html            page content and the lift drawings
css/base.css          font, colours, buttons (shared by every page)
css/site.css          home page
src/                  source for the home page script
  stage.js            3D scenes: letters, blocks, paper plane (its own file, loaded after the page)
  icons.js            skill icons
  posters.js          the five project posters
  play.js             doodle, bug game, beat maker
  bot.js              Zeref
  now.js              the Right now board
  wall.js             the photo wall (wall-page.js is wall.html)
  post.js             the posting page
  skills.js           skills and their icons
  glyphs.js           letter outlines for the 3D name
  main.js             scrolling and everything else
js/*.js               built from src/, do not edit by hand (except page-transition.js)
doodle.html           Doodle Studio
wall.html             every photo
post.html             where Deepak posts photos
photos/               the photos, listed in wall.json
tests/e2e/            browser tests
```

## Posting photos

Open `/post.html` on the live site, paste a GitHub key and post. The page explains how to make the key: a fine-grained token for this repo only, with Contents set to Read and write. Photos are shrunk and stripped of location data on the device, then saved to `photos/` on `main` as one commit, which redeploys the site.

To see the wall with stand-in pictures, open the site with `?wall=demo`.

## Changing things

**Text, projects and links** are in `index.html`.

**Zeref's answers** are the `ANSWERS` list in `src/bot.js`. Each entry has the words it listens for, what it says, and where it goes.

**The Right now board** is the `ROWS` list in `src/now.js`. The GitHub row updates by itself.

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

Skill icons are from Devicon (MIT). Three.js and cannon-es are MIT. Archivo (headlines) and Bricolage Grotesque (text) are OFL.
