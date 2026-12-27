/* Zeref: the pocket computer's own voice. Rule based and fully local, no AI service and no key.
   To teach it something, add an entry to ANSWERS: words it listens for, what it says, what it does. */
import { GROUPS } from "./skills.js";
const $ = id => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ALL = GROUPS.flatMap(g => g.skills.map(s => ({ name: s.name, group: g.title })));
const ALIAS = { js: "JavaScript", ts: "TypeScript", node: "Node.js", next: "Next.js", nextjs: "Next.js", tailwind: "Tailwind CSS", postgres: "PostgreSQL", mongo: "MongoDB", gcp: "Google Cloud", three: "Three.js", threejs: "Three.js", html: "HTML5", css: "CSS3", bash: "Bash / Shell", shell: "Bash / Shell", sass: "Sass / SCSS", scss: "Sass / SCSS", blender: "Blender 3D", vscode: "VS Code", premiere: "Premiere Pro", "after effects": "After Effects", raspberry: "Raspberry Pi", nodejs: "Node.js" };

const ANSWERS = [
  { id: "inkflow", w: ["inkflow", "ink flow", "journal", "notes app"], say: "InkFlow is a notes app where you type and sketch on the same page, even offline. Try writing on the screen.", go: "p-inkflow", next: ["More projects", "What's it built with?"] },
  { id: "voyage", w: ["voyagemap", "voyage", "map"], say: "VoyageMap turns a trip into a hand-drawn trail. Click the screen to add a stop.", go: "p-voyagemap", next: ["More projects", "Contact Deepak"] },
  { id: "paper", w: ["paperpulse", "whiteboard", "collab app"], say: "PaperPulse is a whiteboard people draw on together, live. Move onto the screen and you join in.", go: "p-paperpulse", next: ["More projects", "Contact Deepak"] },
  { id: "shiki", w: ["shikisynth", "synth"], say: "ShikiSynth turns pen strokes into sound. Move across the screen to bend the wave.", go: "p-shikisynth", next: ["Let me play", "Contact Deepak"] },
  { id: "synapse", w: ["synapse", "calyx", "studio he founded", "founder", "company", "startup"], say: "Synapse Calyx is the studio Deepak founded. It builds websites and apps for clients.", go: "job-synapse", next: ["See his journey", "Contact Deepak"] },
  { id: "cluster", w: ["cluster", "hackathon", "workshop", "event", "galgotias", "university", "college", "student"], say: "Deepak organises hackathons and workshops with Cluster Community at Galgotias University.", go: "job-cluster", next: ["See his journey", "See projects"] },
  { id: "ralph", w: ["ralph", "tech lead", "lead"], say: "He was Tech Lead at Ralph Co. from 2024 to 2025, running sprints and mentoring engineers.", go: "job-ralph", next: ["See his journey", "See skills"] },
  { id: "hire", w: ["hire", "hiring", "internship", "intern", "job", "freelance", "available", "availability", "work with", "collaborate", "open to"], say: "Yes, Deepak is open to internships, freelance work and collaborations. The form here opens an email to him, and he usually replies within a couple of days.", go: "contact", next: ["Copy his email", "See skills"] },
  { id: "price", w: ["price", "cost", "rate", "charge", "budget", "quote"], say: "There are no fixed prices on this site. Tell Deepak what you need and he can reply with a quote.", go: "contact", next: ["Copy his email"] },
  { id: "resume", w: ["resume", "cv", "résumé"], say: "There's no résumé file on the site yet. His journey section covers the same ground, or you can email him for one.", go: "journey", next: ["Copy his email", "See skills"] },
  { id: "copy", w: ["copy his email", "copy email"], say: "Here it is: tech.deepakk@outlook.com. I've pressed Copy for you.", go: "contact", act: () => $("copyEmail").click(), next: ["See projects"] },
  { id: "contact", w: ["contact", "email", "mail", "reach", "message", "talk to", "linkedin", "github profile", "social"], say: "Taking you to the contact form. His GitHub, LinkedIn, X and Behance are there too.", go: "contact", next: ["Copy his email", "See projects"] },
  { id: "built", w: ["built with", "how did you make", "how was this", "made with", "tech stack", "stack", "three.js site", "this site", "this website"], say: "This site is plain HTML, CSS and JavaScript, with Three.js drawing the computer. The whole model is written in code, there's no 3D file.", next: ["Take me apart", "See skills"] },
  { id: "projects", w: ["project", "projects", "work", "portfolio", "made", "built", "build", "apps", "more projects", "show me what"], say: "There are four: InkFlow, VoyageMap, PaperPulse and ShikiSynth. Each one runs a small demo on my screen.", go: "work", next: ["InkFlow", "VoyageMap", "PaperPulse", "ShikiSynth"] },
  { id: "skills", w: ["skill", "skills", "know", "tech", "technology", "language", "languages", "tools", "stack he"], say: `He has ${ALL.length} tools on my keyboard. Ask about any one, like "does he know Docker?"`, go: "skills", next: ["Does he know React?", "Does he know Python?", "See projects"] },
  { id: "journey", w: ["journey", "experience", "career", "history", "background", "timeline", "past"], say: "Follow the light along my circuit board. Each chip is one of his roles.", go: "journey", next: ["Synapse Calyx", "Cluster Community", "Ralph Co."] },
  { id: "apart", w: ["take me apart", "take apart", "explode", "inside", "open up"], say: "Opening up.", go: "about", next: ["See projects", "Do a spin"] },
  { id: "bugs", w: ["bug", "bugs", "game", "squash"], say: "Thirty seconds, squash as many as you can. Tap my screen to start.", go: "play", play: "bugs", next: ["Doodle", "Make a beat"] },
  { id: "beats", w: ["beat", "beats", "music", "song", "sound"], say: "Tap squares on my screen, then press Play.", go: "play", play: "beats", next: ["Doodle", "Squash bugs"] },
  { id: "studio", w: ["doodle studio", "drawing app", "full studio"], say: "Opening the full Doodle Studio, with brushes, stamps and layers of paper.", href: "doodle.html" },
  { id: "doodle", w: ["doodle", "draw", "sketch", "paint"], say: "My screen is all yours. Draw on it, then save the picture.", go: "play", play: "doodle", next: ["Squash bugs", "Make a beat", "Open the full studio"] },
  { id: "play", w: ["play", "fun", "bored", "toy", "let me play"], say: "You can draw on my screen, squash bugs or make a beat.", go: "play", next: ["Doodle", "Squash bugs", "Make a beat"] },
  { id: "secret", w: ["secret", "hidden", "easter", "riddle", "vault"], say: "You found out about that? Four riddles guard a vault. The door is in the footer.", go: "footer", next: ["Do a spin"] },
  { id: "spin", w: ["spin", "dance", "do a trick", "trick", "flip"], say: "There you go.", act: a => a.spin(), next: ["Again, do a spin", "Let me play"] },
  { id: "bot", w: ["who are you", "your name", "zeref", "are you ai", "are you real", "chatgpt", "robot", "bot"], say: "I'm Zeref, the computer you've been scrolling through. I'm not a big AI, just a small helper that knows this site well.", next: ["Who is Deepak?", "Do a spin"] },
  { id: "about", w: ["who is", "about", "deepak", "tell me", "him"], say: "Deepak Pandey is a tech student and the founder of Synapse Calyx. He builds websites and apps and cares about the small details.", go: "about", next: ["See projects", "See skills", "Is he available?"] },
  { id: "thanks", w: ["thanks", "thank you", "cool", "nice", "awesome", "great", "love it"], say: "Glad you like it. I'll be down here if you need me.", act: a => a.happy(), next: ["Let me play", "Contact Deepak"] },
  { id: "bye", w: ["bye", "goodbye", "see you"], say: "See you.", next: [] },
  { id: "hi", w: ["hi", "hello", "hey", "yo", "namaste", "sup", "help", "what can you do"], say: "Hi, I'm Zeref. Ask me about Deepak's projects, skills or experience and I'll take you there.", act: a => a.happy(), next: ["See projects", "See skills", "Is he available?", "Let me play"] }
];

const norm = s => " " + s.toLowerCase().replace(/[^a-z0-9.+#/ ]/g, " ").replace(/[.](?= |$)/g, " ").replace(/\s+/g, " ").trim() + " ";
export function reply(raw) {
  const q = norm(raw); let sk = null;
  for (const s of ALL) { const n = norm(s.name); if (q.includes(n) && (!sk || s.name.length > sk.name.length)) sk = s; }
  if (!sk) for (const a in ALIAS) if (q.includes(` ${a} `)) { sk = ALL.find(s => s.name === ALIAS[a]); break; }
  let best = null, score = 0;
  for (const a of ANSWERS) { let n = 0; for (const w of a.w) if (q.includes(` ${w} `) || (w.length > 5 && q.includes(w))) n = Math.max(n, w.length + (w.includes(" ") ? 6 : 0)); if (/^(about|hi|thanks|bye)$/.test(a.id)) n *= .4; /* small talk never beats a real topic */ if (n > score) { best = a; score = n; } }
  const asks = /know|use|skill|experience with|good at|work with|familiar/.test(q) || raw.trim().split(/\s+/).length <= 2;
  if (sk && asks && !(best && /inkflow|voyage|paper|shiki/.test(best.id))) return { say: `Yes, ${sk.name} is one of his tools. It's under "${sk.group}". I've pressed the key for you.`, go: "skills", skill: sk.name, next: ["See projects", "What else does he know?"] };
  const m = q.match(/ (?:know|use|knows|uses|good at|familiar with|experience with) ([a-z0-9.+#]+)/);
  if (!sk && m && (!best || best.id === "skills") && !/^(any|what|which|the|his|he|a|to|else)$/.test(m[1])) return { say: `I don't have a key for "${m[1]}", so I can't promise that one. You could ask Deepak directly.`, ask: raw, next: ["Ask Deepak this", "See skills"] };
  return best || { say: "I don't know that one. I can put your question in the contact form so Deepak can answer it.", ask: raw, next: ["Ask Deepak this", "See projects", "See skills"] };
}

export function startBot(api) {
  const box = $("zeref"), btn = $("zerefBtn"), log = $("zerefLog"), form = $("zerefForm"), input = $("zerefInput"), sugg = $("zerefNext"), hint = $("zerefHint"); let question = "", greeted = false;
  const bubble = (t, me) => { const p = document.createElement("p"); p.className = me ? "me" : "bot"; p.textContent = t; log.append(p); log.scrollTop = 1e6; return p; };
  const type = t => { const p = bubble(calm ? t : ""); if (calm) return; const live = [...t]; let i = 0; const full = document.createElement("span"); (function tick() { i += 2; p.textContent = live.slice(0, i).join(""); log.scrollTop = 1e6; if (i < live.length) setTimeout(tick, 16); })(); };
  const chips = L => sugg.replaceChildren(...L.map(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => ask(t); return b; }));
  function ask(t) {
    bubble(t, true);
    if (t === "Ask Deepak this") { $("cMessage").value = question; $("cMessage").dispatchEvent(new Event("input", { bubbles: true })); type("Done. Your question is in the message box. Add your name and email, then send it."); api.go("contact"); chips(["See projects", "Let me play"]); return; }
    const a = reply(t); if (a.ask) question = a.ask; type(a.say); chips(a.next || []);
    if (a.play) api.play(a.play); if (a.go) api.go(a.go); if (a.skill) api.skill(a.skill); if (a.act) a.act(api); if (a.href) setTimeout(() => window.PageTransition ? PageTransition.navigate(a.href) : location.href = a.href, 900);
  }
  function open(on) { box.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); $("zerefPanel").inert = !on; if (hint) hint.hidden = true; if (on) { if (!greeted) { greeted = true; type(ANSWERS.find(a => a.id === "hi").say); chips(["See projects", "See skills", "Is he available?", "Let me play"]); } if (matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true }); } }
  btn.onclick = () => open(!box.classList.contains("open")); $("zerefClose").onclick = () => { open(false); btn.focus(); };
  box.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
  form.addEventListener("submit", e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; ask(t); });
  addEventListener("pointermove", e => { const r = btn.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1; btn.style.setProperty("--ex", (x / d * 5).toFixed(1) + "px"); btn.style.setProperty("--ey", (y / d * 4).toFixed(1) + "px"); }, { passive: true });
  // The button is a small version of the sphere on the big screen
  const oc = $("zerefOrb").getContext("2d"), pts = [...Array(150)].map((_, i) => { const y = 1 - 2 * (i + .5) / 150, r = Math.sqrt(1 - y * y), a = i * 2.4; return [Math.cos(a) * r, y, Math.sin(a) * r]; }); let ox = 0, on = 0;
  (function draw(t) { if (!document.hidden) { on += ((box.classList.contains("open") ? 1 : 0) - on) * .08; ox += ((parseFloat(btn.style.getPropertyValue("--ex")) || 0) / 5 - ox) * .08; const a = (calm ? 0 : t / 2600) + ox, ca = Math.cos(a), sa = Math.sin(a); oc.clearRect(0, 0, 96, 96); pts.forEach((p, i) => { const w = 1 + on * .13 * Math.sin(p[1] * 9 + t / 130), x = (p[0] * ca + p[2] * sa) * w, z = p[2] * ca - p[0] * sa, d = (z + 1) / 2; oc.globalAlpha = .15 + d * .85; oc.fillStyle = i % 5 ? "#dfe2e6" : "#ffb469"; const q = 1.4 + d * 2; oc.fillRect(48 + x * 30 - q / 2, 48 + p[1] * w * 30 - q / 2, q, q); }); } if (!calm) requestAnimationFrame(draw); })(0);
  let shown = null; try { shown = sessionStorage.getItem("zeref_hint"); } catch (e) { } if (!shown) setTimeout(() => { if (!greeted) { hint.hidden = false; try { sessionStorage.setItem("zeref_hint", "1"); } catch (e) { } setTimeout(() => { hint.hidden = true; }, 7000); } }, 5000);
}
