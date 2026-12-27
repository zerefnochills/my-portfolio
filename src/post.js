/* post.html: put photos on the wall from a phone or laptop.
   Talks only to api.github.com, with a key the owner pastes in. Everything in one post is one commit, so the site redeploys once. */
import { KINDS, when } from "./wall.js";
const REPO = "zerefnochills/my-portfolio", BRANCH = "main", LIST = "photos/wall.json", KEY = "wall_key", API = "https://api.github.com/repos/" + REPO;
const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
let key = "", wall = [], queue = [], busy = false;
const say = (t, bad) => { const s = $("status"); s.textContent = t; s.classList.toggle("bad", !!bad); };
const mem = { get: () => { try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } }, set: (k, keep) => { try { (keep ? localStorage : sessionStorage).setItem(KEY, k); } catch (e) { } }, clear: () => { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) { } } };

async function gh(path, method = "GET", body) {
  const r = await fetch(API + path, { method, cache: "no-store", headers: { Authorization: "Bearer " + key, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, body: body && JSON.stringify(body) });
  if (!r.ok) { const e = new Error("GitHub said " + r.status); e.status = r.status; throw e; } return r.status === 204 ? null : r.json();
}
const why = e => e.status === 401 ? "GitHub doesn't accept that key. It may have expired. Make a new one and paste it in." : e.status === 403 || e.status === 404 ? "That key can't change this repo. Check it has access to my-portfolio, with Contents set to Read and write." : e.status ? `GitHub had a problem (${e.status}). Nothing was changed. Try again in a minute.` : "Couldn't reach GitHub. Check your connection and try again.";
const text = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));

async function readWall() { try { const f = await gh(`/contents/${LIST}?ref=${BRANCH}`); return JSON.parse(text(f.content)); } catch (e) { if (e.status === 404) { const x = new Error("no wall"); x.wall = true; throw x; } throw e; } }

/* One commit: new files + a changed list, built on whatever is newest. If someone pushed in between, start over once */
async function commit(message, files, edit, again = true) {
  const list = edit(await readWall()), ref = await gh(`/git/ref/heads/${BRANCH}`), base = await gh(`/git/commits/${ref.object.sha}`);
  const tree = await gh("/git/trees", "POST", { base_tree: base.tree.sha, tree: [...files, { path: LIST, mode: "100644", type: "blob", content: JSON.stringify(list, null, 1) + "\n" }] });
  const c = await gh("/git/commits", "POST", { message, tree: tree.sha, parents: [ref.object.sha] });
  try { await gh(`/git/refs/heads/${BRANCH}`, "PATCH", { sha: c.sha }); } catch (e) { if (again && (e.status === 422 || e.status === 409)) return commit(message, files, edit, false); throw e; } return list;
}

/* Redrawing the photo makes it smaller and leaves the camera's hidden data (place, device, time) behind */
async function shrink(img, max) {
  const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  const to = t => new Promise(r => c.toBlob(r, t, .84)); let b = await to("image/webp"); if (!b || b.type !== "image/webp") b = await to("image/jpeg"); const url = await new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = x; f.readAsDataURL(b); });
  return { w: c.width, h: c.height, ext: b.type === "image/webp" ? "webp" : "jpg", b64: url.split(",")[1], url };
}
const slug = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "photo";

async function add(files) {
  for (const f of files) {
    let img; try { img = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch (e) { say(`"${f.name}" isn't a photo I can open. Try a JPG or PNG.`, true); continue; }
    const big = await shrink(img, 1600), small = await shrink(img, 720); img.close && img.close(); const d = new Date(f.lastModified || Date.now()), q = { big, small, date: new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }; queue.push(q); card(q);
  } $("send").hidden = !queue.length; $("pick").value = "";
}
function card(q) {
  const c = el("fieldset", "draft"), im = el("img"); im.src = q.small.url; im.alt = "Preview"; const fields = el("div"); const field = (label, node) => { const l = el("label", "", label); l.append(node); fields.append(l); return node; };
  q.cap = field("What's happening here?", el("input")); q.cap.maxLength = 90; q.cap.required = true; q.cap.placeholder = "We won the smart city hackathon"; q.day = field("When", el("input")); q.day.type = "date"; q.day.value = q.date; q.where = field("Where (you can skip this)", el("input")); q.where.maxLength = 50; q.kind = field("Goes under", el("select")); for (const k in KINDS) { const o = el("option", "", KINDS[k]); o.value = k; q.kind.append(o); } q.kind.value = "event";
  const x = el("button", "btn", "Take it out"); x.type = "button"; x.onclick = () => { queue = queue.filter(o => o !== q); c.remove(); $("send").hidden = !queue.length; }; fields.append(x); c.append(im, fields); $("drafts").append(c); q.card = c;
}
async function send() {
  const miss = queue.find(q => !q.cap.value.trim()); if (miss) { say("Give every photo a few words first.", true); miss.cap.focus(); return; } if (busy) return; busy = true; $("send").disabled = true;
  try {
    const items = [], files = []; let n = 0; for (const q of queue) {
      say(`Sending photo ${++n} of ${queue.length}...`); const name = `${q.day.value || q.date}-${slug(q.cap.value)}-${Math.random().toString(36).slice(2, 6)}`, file = `${name}.${q.big.ext}`, small = `${name}-s.${q.small.ext}`;
      for (const [p, s] of [[file, q.big], [small, q.small]]) { const b = await gh("/git/blobs", "POST", { content: s.b64, encoding: "base64" }); files.push({ path: "photos/" + p, mode: "100644", type: "blob", sha: b.sha }); }
      items.push({ file, small, w: q.big.w, h: q.big.h, caption: q.cap.value.trim(), date: q.day.value || q.date, place: q.where.value.trim(), kind: q.kind.value });
    }
    say("Hanging it up..."); wall = await commit(items.length > 1 ? `wall: add ${items.length} photos` : `wall: ${items[0].caption}`, files, L => [...items, ...L].sort((a, b) => b.date.localeCompare(a.date))); queue = []; $("drafts").replaceChildren(); $("send").hidden = true; say("Posted! It'll show up on your site in a minute or two."); hung();
  } catch (e) { say(e.wall ? "The wall isn't on your main branch yet. Merge this version of the site first." : why(e), true); } busy = false; $("send").disabled = false;
}
function hung() {
  $("hung").hidden = !wall.length; $("hungList").replaceChildren(...wall.map(p => { const li = el("li"), im = el("img"); im.src = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/photos/${encodeURIComponent(p.small || p.file)}`; im.alt = ""; im.loading = "lazy"; const t = el("span", "", `${p.caption} (${when(p.date)})`), b = el("button", "btn", "Remove"); b.type = "button"; let sure = false;
    b.onclick = async () => { if (busy) return; if (!sure) { sure = true; b.textContent = "Really remove it?"; setTimeout(() => { if (sure) { sure = false; b.textContent = "Remove"; } }, 4000); return; } sure = false; busy = true; b.disabled = true; say("Taking it down..."); try { wall = await commit(`wall: remove ${p.caption}`, [...new Set([p.file, p.small])].filter(Boolean).map(f => ({ path: "photos/" + f, mode: "100644", type: "blob", sha: null })), L => L.filter(o => o.file !== p.file)); say("It's off the wall. Give the site a minute to catch up."); hung(); } catch (e) { say(why(e), true); b.disabled = false; b.textContent = "Remove"; } busy = false; }; li.append(im, t, b); return li; }));
}
async function enter(k, keep) {
  key = k; say("Checking your key..."); try { const r = await gh(""); if (!r.permissions || !r.permissions.push) { const e = new Error(); e.status = 403; throw e; } wall = await readWall(); mem.set(k, keep); $("lock").hidden = true; $("desk").hidden = false; say(""); hung(); }
  catch (e) { key = ""; if (e.status === 401) mem.clear(); say(e.wall ? "Your key works, but the wall isn't on your main branch yet. Merge this version of the site first." : why(e), true); $("lock").hidden = false; }
}
$("lock").addEventListener("submit", e => { e.preventDefault(); const k = $("key").value.trim(); if (!k) { say("Paste your key first.", true); return; } $("key").value = ""; enter(k, $("keep").checked); });
$("out").onclick = () => { mem.clear(); key = ""; $("desk").hidden = true; $("lock").hidden = false; say("Signed out. The key is gone from this device."); };
$("pick").onchange = e => add([...e.target.files]); $("send").onclick = send; const drop = $("drop"); for (const t of ["dragover", "dragleave", "drop"]) drop.addEventListener(t, e => { e.preventDefault(); drop.classList.toggle("over", t === "dragover"); if (t === "drop") add([...e.dataTransfer.files]); });
const had = mem.get(); if (had) enter(had, (() => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } })());
