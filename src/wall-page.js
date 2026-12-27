/* wall.html: every photo, with filters */
import { KINDS, loadWall, openPhoto, print, when } from "./wall.js";
const $ = id => document.getElementById(id), grid = $("wallGrid"), bar = $("wallFilters"), empty = $("wallEmpty");
(async () => {
  const all = await loadWall(); if (!all.length) { empty.hidden = false; return; }
  const used = Object.keys(KINDS).filter(k => all.some(p => p.kind === k)), draw = kind => {
    const L = kind ? all.filter(p => p.kind === kind) : all; bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.k || "") === (kind || "")));
    grid.replaceChildren(...L.map((p, i) => { const d = document.createElement("div"), b = print(p, all.indexOf(p)), t = document.createElement("small"); b.onclick = () => openPhoto(L, i); t.textContent = [when(p.date), p.place].filter(Boolean).join(", "); d.append(b, t); return d; }));
  };
  if (used.length > 1) for (const [k, t] of [["", "Everything"], ...used.map(k => [k, KINDS[k]])]) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.dataset.k = k; b.textContent = t; b.onclick = () => draw(k); bar.append(b); }
  draw("");
})();
