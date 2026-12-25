const fs = require('fs');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* 1. Layout: nothing spills sideways, the hero and poster fit, text is on screen */
async function runTier1(h) {
  const rec = (name, ok, details) => h.reporter.record(1, 'Layout', name, ok, details);
  for (const [w, ht] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await h.setViewport(w, ht); await h.navigate('/index.html'); await wait(700);
    const m = await h.evaluate(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(); const t = r('h1'), c = r('.title-block .cta'); return { over: document.documentElement.scrollWidth - innerWidth, l: t.left, r: innerWidth - t.right, b: innerHeight - c.bottom }; })()`);
    rec(`${w}px: no sideways scroll`, m.over <= 0, { actual: m.over });
    rec(`${w}px: name and buttons fit in the hero`, m.l >= 0 && m.r >= 0 && m.b >= 0, { actual: m });
    await h.scrollTo(ht * 1.45); await wait(900);
    const p = await h.evaluate(`(() => { const r = document.querySelector('.poster').getBoundingClientRect(); return { l: r.left, t: r.top, r: innerWidth - r.right, b: innerHeight - r.bottom, photo: getComputedStyle(document.getElementById('portrait')).opacity }; })()`);
    rec(`${w}px: poster fully visible with the portrait in it`, p.l >= 0 && p.t >= 0 && p.r >= 0 && p.b >= 0 && +p.photo === 1, { actual: p });
  }
}

/* 2. Scenes: camera, deck, scanner, table, sketch, form */
async function runTier2(h) {
  const rec = (name, ok, details) => h.reporter.record(2, 'Scenes', name, ok, details);
  const go = async (sel, screens = 0) => { await h.evaluate(`scrollTo({ top: document.querySelector('${sel}').getBoundingClientRect().top + scrollY + innerHeight * ${screens}, behavior: 'instant' })`); await wait(900); };
  await h.setViewport(1440, 900); await h.navigate('/index.html');

  // The hero has to sit exactly behind the poster window while the camera moves
  for (const s of [0.25, 0.4, 0.55, 0.7, 1.0]) {
    await h.scrollTo(900 * s); await wait(900);
    const g = await h.evaluate(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(); const a = r('#stage'), b = r('#posterHole'); return [a.left - Math.max(b.left, 0), a.top - Math.max(b.top, 0), Math.min(b.right, innerWidth) - a.right, Math.min(b.bottom, innerHeight) - a.bottom]; })()`);
    rec(`Hero fills the poster window at ${s} screens`, g.every(x => x <= 1), { actual: g });
  }

  await go('#work'); await wait(1400);
  const cur = `document.querySelector('.pcard[data-pos="0"]')`;
  rec('First card turns itself over', await h.evaluate(`${cur}.classList.contains('flipped')`));
  const seen = new Set();
  for (let i = 0; i < 4; i++) { seen.add(await h.evaluate(`${cur}.dataset.projectId`)); await h.evaluate(`document.getElementById('nextCard').click()`); await wait(600); }
  rec('Next goes through all four projects', seen.size === 4, { actual: [...seen] });
  await wait(300);
  rec('Hidden card faces cannot take focus', await h.evaluate(`[...document.querySelectorAll('.pcard:not(.flipped) .pcard-front')].every(f => f.inert)`));
  await h.evaluate(`${cur}.querySelector('.pcard-open').click()`); await wait(300);
  rec('See details opens the project window', await h.evaluate(`document.getElementById('sketchModal').open && !!document.getElementById('modalHeading').textContent`));
  rec('Placeholder project links stay hidden', await h.evaluate(`['modalLiveLink','modalGithubLink'].every(i => { const a = document.getElementById(i); return a.hidden || /^https?:..[^/]+.[^/]+/.test(a.href); })`));
  await h.evaluate(`document.getElementById('modalCloseBtn').click()`);

  for (let i = 0; i < 6; i++) {
    await h.evaluate(`(() => { const r = document.querySelectorAll('.scan-block')[${i}].getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); })()`); await wait(850);
    const s = await h.evaluate(`(() => { const b = document.querySelectorAll('.scan-block')[${i}], a = document.querySelector('.fig-skin').getBoundingClientRect(), x = document.getElementById('xray').getBoundingClientRect(); return { on: b.classList.contains('on'), label: document.getElementById('scanLabel').textContent === b.dataset.part, gap: Math.hypot(a.left - x.left, a.top - x.top, a.width - x.width) }; })()`);
    rec(`Scanner stop ${i + 1}: right part, skeleton lined up`, s.on && s.label && s.gap < 1.5, { actual: s });
  }
  await h.scrollTo(1e6); await wait(300); await go('#skills', 0.5);
  rec('Jumping back up the page still updates the scanner', await h.evaluate(`document.querySelector('.scan-block.on').dataset.part === document.getElementById('scanLabel').textContent && document.querySelector('.scan-block').classList.contains('on')`));

  for (let i = 0; i < 4; i++) {
    await h.evaluate(`(() => { const r = document.querySelectorAll('.chapter')[${i}].getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); })()`); await wait(300);
    rec(`Chapter ${i + 1} lifts its own card`, await h.evaluate(`[...document.querySelectorAll('.tcard')].map(c => +c.classList.contains('on')).join('') === [0,1,2,3].map(k => +(k === ${i})).join('')`));
  }

  await go('#playground'); await wait(900);
  rec('Sketch gets coloured in', await h.evaluate(`document.getElementById('room').classList.contains('inked')`));
  await h.evaluate(`document.getElementById('inkBtn').click()`);
  rec('Button turns it back to pencil', await h.evaluate(`!document.getElementById('room').classList.contains('inked') && document.getElementById('inkBtn').textContent === 'Colour the sketch'`));

  await go('#contact');
  await h.evaluate(`document.getElementById('transSubmitBtn').click()`);
  rec('Empty form explains what is missing', await h.evaluate(`/Fill in/.test(document.getElementById('transFeedback').textContent) && document.activeElement.id === 'transName'`));

  await h.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await h.navigate('/index.html');
  rec('Reduced motion shows everything without animation', await h.evaluate(`document.documentElement.classList.contains('static') && getComputedStyle(document.getElementById('portrait')).opacity === '1' && [...document.querySelectorAll('.pcard-front h3')].every(e => e.getBoundingClientRect().width > 0) && document.getAnimations().length === 0`));
  await h.send('Emulation.setEmulatedMedia', { features: [] });
}

/* 3. Other pages, broken links, missing files */
async function runTier3(h) {
  const rec = (name, ok, details) => h.reporter.record(3, 'Site', name, ok, details);
  const root = path.resolve(__dirname, '../..');
  for (const f of ['index.html', 'doodle.html', 'stash-trial.html', 'treasure-chest.html', '404.html', 'css/base.css', 'css/voyage.css', 'css/secret.css', 'css/page-transition.css', 'css/doodle-manga.css']) {
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    const refs = [...s.matchAll(/(?:href|src)="([^"#:$]+?)(?:#[^"]*)?"/g), ...s.matchAll(/url\(["']?([^"')#:]+)["']?\)/g)].map(m => m[1]).filter(r => !r.startsWith('//') && !r.startsWith('%23') && !r.startsWith('/_vercel') && r !== '/');
    // --i:url(...) icons in index.html resolve from css/, like the stylesheet that uses them
    const gone = refs.filter(r => !fs.existsSync(r[0] === '/' ? path.join(root, r) : path.join(root, r.startsWith('../') ? 'css' : path.dirname(f), r)));
    rec(`${f}: every linked file exists`, gone.length === 0, { actual: gone });
    if (f === 'index.html') { const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1])); const bad = [...s.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(i => !ids.has(i)); rec('index.html: every # link has a target', bad.length === 0, { actual: bad }); }
  }
  await h.setViewport(1280, 800);
  h.consoleErrors.length = 0;
  await h.navigate('/index.html'); await h.navigate('/doodle.html');
  const drew = await h.evaluate(`(async () => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0], r = c.getBoundingClientRect(); const ev = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, isPrimary: true, button: 0, buttons: 1, pressure: .5, pointerType: 'mouse', clientX: r.left + x, clientY: r.top + y })) && c.dispatchEvent(new MouseEvent(t.replace('pointer', 'mouse'), { bubbles: true, button: 0, buttons: 1, clientX: r.left + x, clientY: r.top + y })); const a = c.toDataURL(); ev('pointerdown', 60, 60); for (let i = 0; i < 12; i++) ev('pointermove', 60 + i * 12, 60 + i * 8); ev('pointerup', 200, 150); await new Promise(r => setTimeout(r, 200)); return a !== c.toDataURL(); })()`);
  rec('Doodle Studio draws', drew);
  await h.navigate('/stash-trial.html');
  for (const n of [1, 2, 0, 1]) { await h.evaluate(`document.querySelectorAll('.sp-panel:not(.is-leaving) .sp-choice')[${n}].click()`); await wait(1700); }
  rec('Four right answers open the vault', await h.evaluate(`!!document.querySelector('.sp-win a[href="treasure-chest.html"]') && localStorage.getItem('captain_stash_unlocked') === 'true'`));
  await h.navigate('/treasure-chest.html');
  rec('Vault opens after the trial', await h.evaluate(`!!document.getElementById('secretPasscode')`));
  rec('No script errors along the way', h.consoleErrors.length === 0, { actual: h.consoleErrors });
}

module.exports = { runTier1, runTier2, runTier3 };
