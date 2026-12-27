/* "Right now": a flap board. Edit ROWS to change it. Up to 14 characters per message.
   A row can hold several messages; they take turns. */
const GITHUB = "zerefnochills", SIZE = 14;
const ROWS = [
  { id: "time", label: "My clock in Delhi", say: () => [new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date())] },
  { id: "work", label: "Busy with", say: () => ["Synapse Calyx", "EMB-001"] },
  { id: "open", label: "Happy to hear about", say: () => ["Internships", "Collaborations", "Freelance work"] },
  { id: "push", label: "Last pushed code", say: () => push }
];
let push = ["See my GitHub"];

const ABC = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-.", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export function ago(ms) { const h = ms / 36e5; if (h < 1) return "Just now"; if (h < 24) return Math.floor(h) + (h < 2 ? " hour ago" : " hours ago"); const d = Math.floor(h / 24); if (d < 60) return d + (d < 2 ? " day ago" : " days ago"); return Math.floor(d / 30) + " months ago"; }
export const fit = t => t.toUpperCase().replace(/[^A-Z0-9:.\- ]/g, "-").slice(0, SIZE);

async function latestPush() { // public GitHub data, asked for once per visit
  try {
    let d = JSON.parse(sessionStorage.getItem("gh_push") || "null");
    if (!d) { const r = await fetch(`https://api.github.com/users/${GITHUB}/repos?sort=pushed&per_page=1`, { headers: { Accept: "application/vnd.github+json" } }); if (!r.ok) return; const [q] = await r.json(); if (!q) return; d = { name: q.name, at: q.pushed_at }; sessionStorage.setItem("gh_push", JSON.stringify(d)); }
    push = [ago(Date.now() - new Date(d.at)), d.name]; return true;
  } catch (e) { /* offline or rate limited: the row keeps its link text */ }
}

export function startBoard(board) {
  const rows = ROWS.map(r => {
    const li = document.createElement("li"), label = document.createElement("span"), flaps = document.createElement("span"), read = document.createElement("span"); label.className = "flap-label"; label.textContent = r.label; flaps.className = "flaps"; flaps.setAttribute("aria-hidden", "true"); read.className = "sr";
    const cells = [...Array(SIZE)].map(() => { const c = document.createElement("i"); c.textContent = " "; flaps.append(c); return c; }); li.append(label, flaps, read); board.append(li); return { r, cells, read, turn: 0, now: " ".repeat(SIZE), job: 0 };
  });
  function flip(row, text) {
    const to = fit(text).padEnd(SIZE, " "); if (to === row.now) return; row.now = to; const job = ++row.job;
    row.cells.forEach((c, i) => {
      if (c.textContent === to[i]) return; if (calm) { c.textContent = to[i]; return; }
      let n = 4 + i % 5 + Math.floor(Math.random() * 4); setTimeout(function tick() { if (job !== row.job) return; c.textContent = n-- > 0 ? ABC[1 + Math.floor(Math.random() * 36)] : to[i]; c.classList.remove("f"); void c.offsetWidth; c.classList.add("f"); if (n >= 0) setTimeout(tick, 62); }, i * 38);
    });
  }
  const show = row => { const m = row.r.say(); row.read.textContent = m.join(", "); flip(row, m[row.turn % m.length]); };
  let on = false, timer; const run = () => { rows.forEach(show); };
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v === on) return; on = v; clearInterval(timer); if (v) { run(); if (!calm) timer = setInterval(() => { rows.forEach(r => { r.turn++; }); run(); }, 4200); } }, { threshold: .25 }).observe(board);
  board.addEventListener("click", () => { rows.forEach(r => { r.now = ""; r.turn++; }); run(); });
  latestPush().then(ok => { if (ok && on) show(rows[3]); });
}
