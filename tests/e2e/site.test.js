const fs = require('fs'), path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const ready = async h => { await h.navigate('/index.html'); for (let i = 0; i < 60; i++) { if (await h.evaluate('!!(window.__pc && document.documentElement.classList.contains("ready"))')) return; await wait(150); } throw new Error('3D scene did not start'); };

/* 1. Layout */
async function runTier1(h) {
  const rec = (n, ok, d) => h.reporter.record(1, 'Layout', n, ok, d);
  for (const [w, ht] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await h.setViewport(w, ht); await ready(h);
    const m = await h.evaluate(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(), t = r('h1'), f = r('.hero-foot'), n = r('.nav nav'); return { over: document.documentElement.scrollWidth - innerWidth, name: t.left >= 0 && t.right <= innerWidth, gap: f.top - t.bottom, foot: innerHeight - f.bottom, nav: n.left >= 0 && n.right <= innerWidth }; })()`);
    rec(`${w}px: no sideways scroll`, m.over <= 0, { actual: m }); rec(`${w}px: name, intro and nav fit without touching`, m.name && m.nav && m.gap > 0 && m.foot >= 0, { actual: m });
    const c = await h.evaluate(`[...document.querySelectorAll('.step')].filter(e => [...e.querySelectorAll('*')].some(q => { const r = q.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); })).length`); rec(`${w}px: no text runs off the edge`, c === 0, { actual: c });
  }
}

/* 2. 3D scenes, Zeref, play */
async function runTier2(h) {
  const rec = (n, ok, d) => h.reporter.record(2, 'Scenes', n, ok, d), S = () => h.evaluate('__pc.state()');
  const go = async (sel, n = 0, ms = 1500) => { await h.evaluate(`(() => { const r = document.querySelectorAll('${sel}')[${n}].getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' }); })()`); await wait(ms); };
  const mouse = async (type, [x, y], b = 0) => { await h.send('Input.dispatchMouseEvent', { type, x, y, button: b || type !== 'mouseMoved' ? 'left' : 'none', buttons: b, clickCount: type === 'mouseMoved' ? 0 : 1 }); await wait(130); };
  await h.setViewport(1100, 700); await ready(h);
  rec('Hero shows the whole computer', (await S()).visible.length === 6);
  const parts = { about: 6, 'work-0': 1, 'work-3': 1, skills: 2, 'job-0': 1, 'job-3': 1, play: 6, contact: 6 };
  for (const p in parts) { await go(`[data-pose="${p}"]`, 0, 2300); const s = await S(); rec(`Scene ${p}: right parts on stage`, s.scene === p && s.visible.length === parts[p], { actual: s }); }

  await go('[data-pose="skills"]', 0, 2300); await mouse('mouseMoved', [820, 380]); await wait(700);
  let k = await h.evaluate('__pc.keyAt(24)'); await mouse('mouseMoved', k); await wait(700); k = await h.evaluate('__pc.keyAt(24)'); await mouse('mouseMoved', k); await wait(1200);
  const lit = await h.evaluate(`[__pc.state().hovered, ...[...document.querySelectorAll('.chips .lit')].map(e => e.textContent)]`); rec('Hovering a 3D key lights the same skill in the text', lit[0] >= 0 && lit.length === 2, { actual: lit });

  await go('[data-pose="work-1"]', 0, 2300); const a = await h.evaluate('__pc.pixels()'); let live = false; for (let i = 0; i < 12 && !live; i++) { await wait(300); live = a !== await h.evaluate('__pc.pixels()'); } rec('Project demos are live', live);

  await go('[data-pose="play"]', 0, 2300);
  const at = (u, v) => h.evaluate(`__pc.screenAt(${u}, ${v})`); await mouse('mouseMoved', await at(.3, .5)); await mouse('mousePressed', await at(.3, .5), 1); for (let i = 1; i < 8; i++) await mouse('mouseMoved', await at(.3 + i * .05, .5 + (i % 2) * .15), 1); await mouse('mouseReleased', await at(.65, .5));
  rec('Drawing on the 3D screen leaves ink', await h.evaluate('__pc.inked()'));
  await h.evaluate(`document.getElementById('dClear').click()`); rec('Clear wipes the drawing', !(await h.evaluate('__pc.inked()')));
  await h.evaluate(`document.querySelector('[data-play=bugs]').click(); document.getElementById('bugStart').click()`); await wait(4000); rec('Bug game counts down', /2\d seconds left/.test(await h.evaluate(`document.getElementById('bugScore').textContent`)));
  await h.evaluate(`document.querySelector('[data-play=beats]').click(); document.getElementById('beatPlay').click()`); await wait(300); rec('Beat maker starts and stops', await h.evaluate(`document.getElementById('beatPlay').textContent === 'Stop' && (document.getElementById('beatPlay').click(), document.getElementById('beatPlay').textContent === 'Play')`));

  const ask = async (q, ms = 2600) => { await h.evaluate(`document.getElementById('zerefInput').value = ${JSON.stringify(q)}; document.getElementById('zerefForm').requestSubmit()`); await wait(ms); return h.evaluate(`[...document.querySelectorAll('.zeref-log .bot')].pop().textContent`); };
  await h.evaluate(`document.getElementById('zerefBtn').click()`); await wait(1800);
  for (const [q, re, sec] of [['show me his projects', /four/i, 'work'], ['does he know python?', /Python is one/, 'skills'], ['tell me about synapse calyx', /studio Deepak founded/, 'job-synapse'], ['is he available for internships', /open to internships/, 'contact'], ['i want to play a game', /squash/i, 'play']]) {
    const r = await ask(q); await wait(900); const near = await h.evaluate(`(() => { const r = document.getElementById('${sec}').getBoundingClientRect(); return r.top < innerHeight * .75 && r.bottom > innerHeight * .25; })()`); rec(`Zeref: "${q}"`, re.test(r) && near, { actual: { r, near } });
  }
  rec('Zeref does not claim skills that are not there', /don't have a key/.test(await ask('do you know cobol', 1800)));
  await ask('what is his favourite colour', 1500); await h.evaluate(`document.querySelector('.zeref-next button').click()`); await wait(300); rec('Unknown questions go into the contact form', await h.evaluate(`document.getElementById('cMessage').value === 'what is his favourite colour'`));
  await h.evaluate(`document.getElementById('zerefClose').click(); document.getElementById('cName').value = ''; document.querySelector('#contactForm button').click()`); rec('Empty fields are explained', /Fill in/.test(await h.evaluate(`document.getElementById('formNote').textContent`)));
  await h.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await ready(h); rec('Reduced motion: no running animations', await h.evaluate('document.getAnimations().length === 0')); await h.send('Emulation.setEmulatedMedia', { features: [] });
}

/* 3. Other pages, files, fallback */
async function runTier3(h) {
  const rec = (n, ok, d) => h.reporter.record(3, 'Site', n, ok, d), root = path.resolve(__dirname, '../..');
  for (const f of ['index.html', 'doodle.html', 'stash-trial.html', 'treasure-chest.html', '404.html', 'css/base.css', 'css/site.css', 'css/secret.css', 'css/page-transition.css', 'css/doodle-manga.css']) {
    const s = fs.readFileSync(path.join(root, f), 'utf8'), refs = [...s.matchAll(/(?:href|src)="([^"#:$]+?)(?:#[^"]*)?"/g), ...s.matchAll(/url\(["']?([^"')#:]+)["']?\)/g)].map(m => m[1]).filter(r => !r.startsWith('//') && !r.startsWith('%23') && !r.startsWith('/_vercel') && r !== '/');
    const gone = refs.filter(r => !fs.existsSync(r[0] === '/' ? path.join(root, r) : path.join(root, path.dirname(f), r))); rec(`${f}: every linked file exists`, !gone.length, { actual: gone });
    if (f === 'index.html') { const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1])), bad = [...s.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(i => !ids.has(i)); rec('index.html: every # link has a target', !bad.length, { actual: bad }); }
  }
  await h.setViewport(1280, 800); h.consoleErrors.length = 0; await h.navigate('/index.html'); await h.navigate('/doodle.html');
  rec('Doodle Studio draws', await h.evaluate(`(async () => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0], r = c.getBoundingClientRect(); const ev = (t, x, y) => { for (const [K, n] of [[PointerEvent, t], [MouseEvent, t.replace('pointer', 'mouse')]]) c.dispatchEvent(new K(n, { bubbles: true, pointerId: 1, isPrimary: true, button: 0, buttons: 1, pressure: .5, pointerType: 'mouse', clientX: r.left + x, clientY: r.top + y })); }; const a = c.toDataURL(); ev('pointerdown', 60, 60); for (let i = 0; i < 12; i++) ev('pointermove', 60 + i * 12, 60 + i * 8); ev('pointerup', 200, 150); await new Promise(r => setTimeout(r, 200)); return a !== c.toDataURL(); })()`));
  await h.navigate('/stash-trial.html'); for (const n of [1, 2, 0, 1]) { await h.evaluate(`document.querySelectorAll('.sp-panel:not(.is-leaving) .sp-choice')[${n}].click()`); await wait(1700); }
  rec('Four right answers open the vault', await h.evaluate(`!!document.querySelector('.sp-win a[href="treasure-chest.html"]') && localStorage.getItem('vault_unlocked') === 'true'`));
  await h.navigate('/treasure-chest.html'); rec('Vault opens after the trial', await h.evaluate(`!!document.getElementById('secretPasscode')`));
  const { identifier } = await h.send('Page.addScriptToEvaluateOnNewDocument', { source: 'HTMLCanvasElement.prototype.getContext = (g => function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); })(HTMLCanvasElement.prototype.getContext);' });
  const errs = h.consoleErrors.length; rec('No script errors along the way', errs === 0, { actual: h.consoleErrors });
  await h.navigate('/index.html'); await wait(400); rec('Without 3D the page still reads and Zeref still answers', await h.evaluate(`document.documentElement.classList.contains('no3d') && document.querySelector('#p-inkflow h3').getBoundingClientRect().width > 0 && (document.getElementById('zerefBtn').click(), document.getElementById('zeref').classList.contains('open'))`)); await h.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}
module.exports = { runTier1, runTier2, runTier3 };
