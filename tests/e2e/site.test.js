const fs = require('fs'), path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const ready = async h => { await h.navigate('/index.html'); for (let i = 0; i < 80; i++) { if (await h.evaluate('!!(window.__pf && document.documentElement.classList.contains("ready"))')) return; await wait(150); } throw new Error('3D scenes did not start'); };
const until = async (h, code, ms = 6000) => { for (let t = 0; t < ms; t += 150) { if (await h.evaluate(code)) return true; await wait(150); } return false; };

/* 1. Layout */
async function runTier1(h) {
  const rec = (n, ok, d) => h.reporter.record(1, 'Layout', n, ok, d);
  for (const [w, ht] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await h.setViewport(w, ht); await ready(h);
    const m = await h.evaluate(`(() => { const off = [...document.querySelectorAll('h2, h3, p, li, .btn, .nav a')].filter(e => { if (e.closest('.zeref, .dispatch-layer, .big-name, .poster:not(:first-child), [hidden]') || e.matches('.big-name')) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className + e.textContent.slice(0, 20)); return { over: document.documentElement.scrollWidth - innerWidth, off }; })()`);
    rec(`${w}px: no sideways scroll, no text off the edge`, m.over <= 0 && !m.off.length, { actual: m });
    let bad = []; for (const id of ['p-ember', 'p-butrade', 'p-emb001', 'p-socio', 'p-phantomscope', 'job-ralph', 'job-cluster', 'job-synapse', 'job-next']) { await h.evaluate(`__pf.go('${id}')`); await until(h, id[0] === 'p' ? `__pf.state().poster === ${['p-ember', 'p-butrade', 'p-emb001', 'p-socio', 'p-phantomscope'].indexOf(id)}` : `__pf.state().floor === ${['job-ralph', 'job-cluster', 'job-synapse', 'job-next'].indexOf(id)}`); await wait(500);
      const o = await h.evaluate(`(() => { const e = document.getElementById('${id}'), k = [...e.querySelectorAll('.poster-copy > *, .floor-copy > *')].filter(q => q.getBoundingClientRect().height), b = Math.max(...k.map(q => q.getBoundingClientRect().bottom)), t = Math.min(...k.map(q => q.getBoundingClientRect().top)); return { t, b: innerHeight - b }; })()`); if (o.t < -1 || o.b < 50) bad.push([id, o]); }
    rec(`${w}px: every poster and floor fits its screen`, !bad.length, { actual: bad });
  }
}

/* 2. Scenes, Zeref, play */
async function runTier2(h) {
  const rec = (n, ok, d) => h.reporter.record(2, 'Scenes', n, ok, d);
  const mouse = async (type, [x, y], b = 0) => { await h.send('Input.dispatchMouseEvent', { type, x, y, button: b || type !== 'mouseMoved' ? 'left' : 'none', buttons: b, clickCount: type === 'mouseMoved' ? 0 : 1 }); await wait(70); };
  await h.setViewport(1200, 720); await ready(h); await until(h, '__pf.state().dropping === false', 9000);
  rec('The name lands neatly', !(await h.evaluate('__pf.state().messy')));
  const L = await h.evaluate('__pf.letter(3)'); await mouse('mouseMoved', L); await mouse('mousePressed', L, 1); for (let i = 1; i < 9; i++) await mouse('mouseMoved', [L[0] + i * 30, L[1] - i * 28], 1); await mouse('mouseReleased', [L[0] + 240, L[1] - 224]); rec('Letters can be grabbed and thrown', await until(h, '__pf.state().messy'));
  await h.evaluate(`document.getElementById('rebuild').click()`); rec('Put it back rebuilds the name', await until(h, '!__pf.state().messy && !__pf.state().dropping', 9000));

  for (let i = 0; i < 5; i++) { await h.evaluate(`__pf.go(['p-ember','p-butrade','p-emb001','p-socio','p-phantomscope'][${i}])`); const ok = await until(h, `__pf.state().poster === ${i}`); rec(`Poster ${i + 1} arrives and draws`, ok && await h.evaluate(`(() => { const c = document.querySelectorAll('.poster canvas')[${i}]; return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v); })()`)); }
  await h.evaluate(`__pf.go('skills')`); await wait(2500); await h.evaluate(`document.querySelector('[data-group="2"]').click()`); await wait(300); rec('Choosing a group lines up its blocks and lists it', await h.evaluate(`__pf.state().slots === 11 && !document.querySelector('[data-list="2"]').hidden && document.querySelector('[data-list="0"]').hidden`));
  for (let i = 0; i < 4; i++) { await h.evaluate(`__pf.go(['job-ralph','job-cluster','job-synapse','job-next'][${i}])`); rec(`Lift stops at floor ${'123R'[i]}`, await until(h, `__pf.state().floor === ${i} && document.getElementById('dial').textContent === '${'123R'[i]}'`)); }

  await h.evaluate(`sessionStorage.setItem('gh_push', JSON.stringify({ name: 'test-repo', at: new Date(Date.now() - 3 * 864e5) })); location.reload()`); await wait(1500); await until(h, 'window.__pf && document.documentElement.classList.contains("ready")', 9000); await h.evaluate(`__pf.go('now')`);
  const row = i => `document.querySelectorAll('.flap-board li')[${i}]`; rec('Board shows the current work', await until(h, `[...${row(1)}.querySelectorAll('i')].map(c => c.textContent).join('').trim() === 'SYNAPSE CALYX' || [...${row(1)}.querySelectorAll('i')].map(c => c.textContent).join('').trim() === 'EMB-001'`)); rec('Board shows the latest push from GitHub', await until(h, `/^3 days ago, test-repo$/.test(${row(3)}.querySelector('.sr').textContent)`)); rec('Board shows the time in India', await h.evaluate(`/^\\d\\d:\\d\\d$/.test(${row(0)}.querySelector('.sr').textContent)`));
  await h.evaluate(`document.querySelectorAll('#ticks button')[2].click()`); rec('Poster markers jump to a project', await until(h, '__pf.state().poster === 2', 9000));
  await h.evaluate(`__pf.go('play')`); await wait(700); const P = await h.evaluate(`(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.left + r.width * .3, r.top + r.height * .4]; })()`); await mouse('mouseMoved', P); await mouse('mousePressed', P, 1); for (let i = 1; i < 7; i++) await mouse('mouseMoved', [P[0] + i * 22, P[1] + (i % 2) * 24], 1); await mouse('mouseReleased', P);
  rec('Doodle leaves ink', await until(h, '__pf.state().inked')); await h.evaluate(`document.getElementById('dClear').click()`); rec('Clear wipes it', !(await h.evaluate('__pf.state().inked')));
  await h.evaluate(`document.querySelector('[data-play=bugs]').click(); document.getElementById('bugStart').click()`); rec('Bug game counts down', await until(h, `/2\\d seconds left/.test(document.getElementById('bugScore').textContent)`));
  await h.evaluate(`document.querySelector('[data-play=beats]').click(); document.getElementById('beatPlay').click()`); await wait(300); rec('Beat maker starts and stops', await h.evaluate(`document.getElementById('beatPlay').textContent === 'Stop' && (document.getElementById('beatPlay').click(), document.getElementById('beatPlay').textContent === 'Play')`));

  await h.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await ready(h); rec('Reduced motion: no running animations', await h.evaluate('document.getAnimations().length === 0'));
  // Zeref is tested with reduced motion so that jumps are instant
  const ask = async q => { await h.evaluate(`document.getElementById('zerefInput').value = ${JSON.stringify(q)}; document.getElementById('zerefForm').requestSubmit()`); await wait(500); return h.evaluate(`[...document.querySelectorAll('.zeref-log .bot')].pop().textContent`); };
  await h.evaluate(`document.getElementById('zerefBtn').click()`); await wait(300);
  for (const [q, re, ok] of [['show me bu trade', /Bennett/, '__pf.state().poster === 1'], ['tell me about synapse calyx', /own studio/, '__pf.state().floor === 2'], ['does he know python?', /uses Python/, `document.querySelector('[data-group="0"]').getAttribute('aria-pressed') === 'true'`], ['i want to play a game', /seconds/i, `!document.querySelector('[data-tools=bugs]').hidden`], ['is he available for internships', /up for internships/, `document.getElementById('contact').getBoundingClientRect().top < innerHeight / 2`]]) { const r = await ask(q); rec(`Zeref: "${q}"`, re.test(r) && await until(h, ok, 3000), { actual: r }); }
  rec('Zeref does not claim skills that are not there', /no block for/.test(await ask('do you know cobol')));
  await ask('what is his favourite colour'); await h.evaluate(`document.querySelector('.zeref-next button').click()`); await wait(200); rec('Unknown questions go into the contact form', await h.evaluate(`document.getElementById('cMessage').value === 'what is his favourite colour'`));
  await h.evaluate(`document.getElementById('zerefClose').click(); document.querySelector('#contactForm button').click()`); rec('Empty fields are explained', /missed a spot/.test(await h.evaluate(`document.getElementById('formNote').textContent`))); await h.send('Emulation.setEmulatedMedia', { features: [] });
}

/* 3. Other pages, files, fallback */
async function runTier3(h) {
  const rec = (n, ok, d) => h.reporter.record(3, 'Site', n, ok, d), root = path.resolve(__dirname, '../..');
  for (const f of ['index.html', 'doodle.html', '404.html', 'css/base.css', 'css/site.css', 'css/page-transition.css', 'css/doodle-manga.css']) {
    const s = fs.readFileSync(path.join(root, f), 'utf8'), refs = [...s.matchAll(/(?:href|src)="([^"#:$]+?)(?:#[^"]*)?"/g), ...s.matchAll(/url\(["']?([^"')#:]+)["']?\)/g)].map(m => m[1]).filter(r => !r.startsWith('//') && !r.startsWith('%23') && !r.startsWith('/_vercel') && r !== '/');
    const gone = refs.filter(r => !fs.existsSync(r[0] === '/' ? path.join(root, r) : path.join(root, path.dirname(f), r))); rec(`${f}: every linked file exists`, !gone.length, { actual: gone });
    if (f === 'index.html') { const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1])), bad = [...s.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(i => !ids.has(i)); rec('index.html: every # link has a target', !bad.length, { actual: bad }); }
  }
  await h.setViewport(1280, 800); h.consoleErrors.length = 0; await ready(h); await h.navigate('/doodle.html'); await until(h, `document.readyState === 'complete'`);
  rec('Doodle Studio draws', await h.evaluate(`(async () => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0], r = c.getBoundingClientRect(); const ev = (t, x, y) => { for (const [K, n] of [[PointerEvent, t], [MouseEvent, t.replace('pointer', 'mouse')]]) c.dispatchEvent(new K(n, { bubbles: true, pointerId: 1, isPrimary: true, button: 0, buttons: 1, pressure: .5, pointerType: 'mouse', clientX: r.left + x, clientY: r.top + y })); }; const a = c.toDataURL(); ev('pointerdown', 60, 60); for (let i = 0; i < 12; i++) ev('pointermove', 60 + i * 12, 60 + i * 8); ev('pointerup', 200, 150); await new Promise(r => setTimeout(r, 200)); return a !== c.toDataURL(); })()`));
  rec('The secret trial is gone everywhere', !['stash-trial.html', 'treasure-chest.html', 'js/dispatches.js'].some(f => fs.existsSync(path.join(root, f))) && !/stash|treasure|riddle|dispatches/i.test(['index.html', 'js/site.js', 'js/page-transition.js', 'sitemap.xml'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('')));
  const { identifier } = await h.send('Page.addScriptToEvaluateOnNewDocument', { source: 'HTMLCanvasElement.prototype.getContext = (g => function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); })(HTMLCanvasElement.prototype.getContext);' });
  const errs = h.consoleErrors.length; rec('No script errors along the way', errs === 0, { actual: h.consoleErrors });
  await h.navigate('/index.html'); await until(h, `document.documentElement.classList.contains('no3d')`); rec('Without 3D the name still shows and Zeref still answers', await h.evaluate(`getComputedStyle(document.querySelector('h1')).opacity === '1' && document.querySelector('#p-ember h3').getBoundingClientRect().width > 0 && (document.getElementById('zerefBtn').click(), document.getElementById('zeref').classList.contains('open'))`)); await h.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}
module.exports = { runTier1, runTier2, runTier3 };
