/* Zeref: the site's helper. Rule based and fully local, no AI service and no key.
   To teach it something, add an entry to ANSWERS: words it listens for, what it says, what it does. */
import { GROUPS } from "./skills.js";
const $ = id => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ALL = GROUPS.flatMap(g => g.skills.map(s => ({ name: s.name, group: g.title })));
const ALIAS = { js: "JavaScript", ts: "TypeScript", node: "Node.js", next: "Next.js", nextjs: "Next.js", tailwind: "Tailwind CSS", postgres: "PostgreSQL", mongo: "MongoDB", gcp: "Google Cloud", three: "Three.js", threejs: "Three.js", html: "HTML5", css: "CSS3", bash: "Bash / Shell", shell: "Bash / Shell", sass: "Sass / SCSS", scss: "Sass / SCSS", blender: "Blender 3D", vscode: "VS Code", premiere: "Premiere Pro", "after effects": "After Effects", raspberry: "Raspberry Pi", nodejs: "Node.js" };

const ANSWERS = [
  { id: "ember", w: ["ember", "file sharing", "send files", "encrypted", "private file"], say: "Ember sends files without accounts or phone numbers. They're locked before they leave your device and gone within 12 hours. Tap the poster to burn a letter.", go: "p-ember", next: ["Next project: BU Trade", "All projects"] },
  { id: "trade", w: ["bu trade", "butrade", "trade", "marketplace", "bennett", "second hand", "second-hand"], say: "BU Trade is a second-hand shop for Bennett University students. College email only, so no strangers.", go: "p-butrade", next: ["Next project: EMB-001", "All projects"] },
  { id: "emb", w: ["emb-001", "emb 001", "emb", "evolution", "organisms", "creatures", "artificial life", "beauty"], say: "EMB-001 is a little world where creatures breed and mutate, and the ones people like get fed. Tap your favourite and see what its kids look like.", go: "p-emb001", next: ["Next project: Socio", "All projects"] },
  { id: "socio", w: ["socio", "co-founder", "cofounder", "co founder"], say: "Socio is an AI co-founder for people building alone. Three voices: one doubts you, one rushes you, one thinks long term.", go: "p-socio", next: ["Next project: PhantomScope", "All projects"] },
  { id: "phantom", w: ["phantomscope", "phantom", "rootkit", "rootkits", "security", "malware"], say: "PhantomScope looks for rootkits by catching a Linux machine in a lie. Move the torch around and you'll see.", go: "p-phantomscope", next: ["The other projects", "All projects"] },
  { id: "more", w: ["other projects", "the rest", "more projects", "gamershub", "sentrax", "bayora", "thermal", "talentbridge", "kero", "data dictionary", "bis"], say: "There's plenty more. This is the rest of the pile, and every one links to the code.", go: "more", next: ["Is he available?", "See skills"] },
  { id: "synapse", w: ["synapse", "calyx", "studio he founded", "founder", "company", "startup"], say: "Synapse Calyx is Deepak's own studio. They make websites and apps for clients.", go: "job-synapse", next: ["See his journey", "Contact Deepak"] },
  { id: "cluster", w: ["cluster", "hackathon", "workshop", "event", "galgotias", "university", "college", "student"], say: "He helps run hackathons and workshops with Cluster Community at Galgotias University.", go: "job-cluster", next: ["See his journey", "See projects"] },
  { id: "ralph", w: ["ralph", "tech lead", "lead"], say: "Before the studio he was Tech Lead at Ralph Co., from 2024 to 2025. He ran the sprints and looked after newer engineers.", go: "job-ralph", next: ["See his journey", "See skills"] },
  { id: "hire", w: ["hire", "hiring", "internship", "intern", "job", "freelance", "available", "availability", "work with", "collaborate", "open to"], say: "Yes! He's up for internships, freelance work and collaborations. Leave him a note here. He usually writes back in a couple of days.", go: "contact", next: ["Copy his email", "See skills"] },
  { id: "price", w: ["price", "cost", "rate", "charge", "budget", "quote"], say: "I don't know his prices, sorry. Tell him what you need and he'll work it out with you.", go: "contact", next: ["Copy his email"] },
  { id: "resume", w: ["resume", "cv", "résumé"], say: "No CV on the site yet. The lift ride covers most of it, or just email him for one.", go: "journey", next: ["Copy his email", "See skills"] },
  { id: "copy", w: ["copy his email", "copy email"], say: "Done, it's copied: tech.deepakk@outlook.com", go: "contact", act: () => $("copyEmail").click(), next: ["See projects"] },
  { id: "contact", w: ["contact", "email", "mail", "reach", "message", "talk to", "linkedin", "github profile", "social"], say: "Over here. You can write to him, or find him on GitHub, LinkedIn, X and Behance.", go: "contact", next: ["Copy his email", "See projects"] },
  { id: "built", w: ["built with", "how did you make", "how was this", "made with", "tech stack", "stack", "three.js site", "this site", "this website"], say: "Plain HTML, CSS and JavaScript, plus Three.js for the bits you can throw around. All the drawings are code, not image files.", next: ["Make a mess", "See skills"] },
  { id: "projects", w: ["project", "projects", "work", "portfolio", "made", "built", "build", "apps", "all projects", "show me what"], say: "Five big ones first: Ember, BU Trade, EMB-001, Socio and PhantomScope. You can play with every poster.", go: "work", next: ["Ember", "BU Trade", "EMB-001", "Socio", "PhantomScope", "The other projects"] },
  { id: "skills", w: ["skill", "skills", "know", "tech", "technology", "language", "languages", "tools", "stack he"], say: `${ALL.length} blocks, one for each tool he uses. Ask me about any of them, like "does he know Docker?"`, go: "skills", next: ["Does he know React?", "Does he know Python?", "See projects"] },
  { id: "journey", w: ["journey", "experience", "career", "history", "background", "timeline", "past"], say: "Hop in the lift. Every floor is something he's done.", go: "journey", next: ["Synapse Calyx", "Cluster Community", "Ralph Co."] },
  { id: "mess", w: ["make a mess", "throw", "knock", "break", "letters", "smash"], say: "Watch his name.", go: "top", act: a => setTimeout(a.shake, 900), next: ["See projects", "Let me play"] },
  { id: "bugs", w: ["bug", "bugs", "game", "squash"], say: "Thirty seconds, as many as you can. Tap the board to start.", go: "play", play: "bugs", next: ["Doodle", "Make a beat"] },
  { id: "beats", w: ["beat", "beats", "music", "song", "sound"], say: "Tap a few squares, then hit Play.", go: "play", play: "beats", next: ["Doodle", "Squash bugs"] },
  { id: "studio", w: ["doodle studio", "drawing app", "full studio"], say: "Taking you to the Doodle Studio. It has more brushes than you need.", href: "doodle.html" },
  { id: "doodle", w: ["doodle", "draw", "sketch", "paint"], say: "Blank page, all yours. You can save it when you're done.", go: "play", play: "doodle", next: ["Squash bugs", "Make a beat", "Open the full studio"] },
  { id: "play", w: ["play", "fun", "bored", "toy", "let me play"], say: "Doodle, squash some bugs or make a beat. Your call.", go: "play", next: ["Doodle", "Squash bugs", "Make a beat"] },
  { id: "wall", w: ["wall", "photo", "photos", "picture", "pictures", "pics", "gallery", "achievement", "achievements", "wins", "award", "awards"], say: "These are his photos: wins, events and everything in between. You can throw them around.", go: "wall", next: ["See his journey", "Let me play"] },
  { id: "now", w: ["now", "right now", "currently", "latest", "news", "update", "updates", "time", "github activity", "working on"], say: "This is what he's up to today. The last row comes straight from his GitHub.", go: "now", next: ["Is he available?", "Let me play"] },
  { id: "spin", w: ["spin", "dance", "do a trick", "trick", "flip"], go: "top", say: "Stand back.", act: a => setTimeout(a.shake, 900), next: ["See projects", "Let me play"] },
  { id: "bot", w: ["who are you", "your name", "zeref", "are you ai", "are you real", "chatgpt", "robot", "bot"], say: "I'm Zeref. I'm not a fancy AI, just a small script that knows its way around this site.", next: ["Who is Deepak?", "Make a mess"] },
  { id: "about", w: ["who is", "about", "deepak", "tell me", "him"], say: "Deepak's a tech student who runs a small studio called Synapse Calyx. He's picky about details, in a good way.", go: "about", next: ["See projects", "See skills", "Is he available?"] },
  { id: "thanks", w: ["thanks", "thank you", "cool", "nice", "awesome", "great", "love it"], say: "Glad you like it! Shout if you need anything.", next: ["Let me play", "Contact Deepak"] },
  { id: "bye", w: ["bye", "goodbye", "see you"], say: "See you around.", next: [] },
  { id: "hi", w: ["hi", "hello", "hey", "yo", "namaste", "sup", "help", "what can you do"], say: "Hey, I'm Zeref. I know this place pretty well. What are you after?", next: ["See projects", "See skills", "Is he available?", "Let me play"] }
];

const norm = s => " " + s.toLowerCase().replace(/[^a-z0-9.+#/ ]/g, " ").replace(/[.](?= |$)/g, " ").replace(/\s+/g, " ").trim() + " ";
export function reply(raw) {
  const q = norm(raw); let sk = null;
  for (const s of ALL) { const n = norm(s.name); if (q.includes(n) && (!sk || s.name.length > sk.name.length)) sk = s; }
  if (!sk) for (const a in ALIAS) if (q.includes(` ${a} `)) { sk = ALL.find(s => s.name === ALIAS[a]); break; }
  let best = null, score = 0;
  for (const a of ANSWERS) { let n = 0; for (const w of a.w) if (q.includes(` ${w} `) || (w.length > 5 && q.includes(w))) n = Math.max(n, w.length + (w.includes(" ") ? 6 : 0)); if (/^(about|hi|thanks|bye)$/.test(a.id)) n *= .4; /* small talk never beats a real topic */ if (n > score) { best = a; score = n; } }
  const asks = /know|use|skill|experience with|good at|work with|familiar/.test(q) || raw.trim().split(/\s+/).length <= 2;
  if (sk && asks && !(best && /ember|trade|emb|socio|phantom/.test(best.id))) return { say: `Yep, he uses ${sk.name}. Here, I fetched the block for you.`, go: "skills", skill: sk.name, next: ["See projects", "What else does he know?"] };
  const m = q.match(/ (?:know|use|knows|uses|good at|familiar with|experience with) ([a-z0-9.+#]+)/);
  if (!sk && m && (!best || best.id === "skills") && !/^(any|what|which|the|his|he|a|to|else)$/.test(m[1])) return { say: `There's no block for "${m[1]}", so I won't promise. Want to ask him?`, ask: raw, next: ["Ask Deepak this", "See skills"] };
  return best || { say: "Hmm, no idea. Want me to pass that on to Deepak?", ask: raw, next: ["Ask Deepak this", "See projects", "See skills"] };
}

export function startBot(api) {
  const box = $("zeref"), btn = $("zerefBtn"), log = $("zerefLog"), form = $("zerefForm"), input = $("zerefInput"), sugg = $("zerefNext"); let question = "", greeted = false;
  const bubble = (t, me) => { const p = document.createElement("p"); p.className = me ? "me" : "bot"; p.textContent = t; log.append(p); log.scrollTop = 1e6; return p; };
  const type = t => { const p = bubble(calm ? t : ""); if (calm) return; const live = [...t]; let i = 0; const full = document.createElement("span"); (function tick() { i += 2; p.textContent = live.slice(0, i).join(""); log.scrollTop = 1e6; if (i < live.length) setTimeout(tick, 16); })(); };
  const chips = L => sugg.replaceChildren(...L.map(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => ask(t); return b; }));
  function ask(t) {
    bubble(t, true);
    if (t === "Ask Deepak this") { $("cMessage").value = question; $("cMessage").dispatchEvent(new Event("input", { bubbles: true })); type("I've put your question in the message box. Add your name and email, and off it goes."); api.go("contact"); chips(["See projects", "Let me play"]); return; }
    let a = reply(t); if (a.id === "wall" && $("wall").hidden) a = { say: "Nothing on the wall yet. He'll be hanging up some photos soon.", next: ["See his journey", "See projects"] }; if (a.ask) question = a.ask; type(a.say); chips(a.next || []);
    if (a.play) api.play(a.play); if (a.go) api.go(a.go); if (a.skill) api.skill(a.skill); if (a.act) a.act(api); if (a.href) setTimeout(() => window.PageTransition ? PageTransition.navigate(a.href) : location.href = a.href, 900);
  }
  function open(on) { box.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); $("zerefPanel").inert = !on; if (on) { if (!greeted) { greeted = true; type(ANSWERS.find(a => a.id === "hi").say); chips(["See projects", "See skills", "Is he available?", "Let me play"]); } if (matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true }); } }
  btn.onclick = () => open(!box.classList.contains("open")); $("zerefClose").onclick = () => { open(false); btn.focus(); };
  box.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
  form.addEventListener("submit", e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; ask(t); });
}
