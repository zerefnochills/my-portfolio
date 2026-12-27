/* The four project posters. Each is a full-bleed drawing that reacts to the pointer.
   draw(c, s): s = { w, h, t, dt, x, y, on, down, tap }  sizes in CSS pixels. The art keeps clear of the text by using s.ax, s.ay, s.aw, s.ah. */
const INK = "#17120d", GOLD = "#ffb20f", PAPER = "#fff6e3", RED = "#f0431f", PINK = "#ff93c4", GREEN = "#0a6b50", TAU = Math.PI * 2;
export const font = (c, px, w = 900) => { c.font = `${w} ${px}px "Archivo", sans-serif`; if ("fontStretch" in c) c.fontStretch = w > 800 ? "expanded" : "normal"; };

/* InkFlow: one fat brush that never stops, plus yours */
function ink() {
  const mine = [], pts = []; let t0 = 0;
  const brush = (c, L, k) => { c.lineCap = "round"; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; c.lineWidth = Math.max(3, k * (1.15 - Math.min(.95, Math.hypot(b[0] - a[0], b[1] - a[1]) / k * .55))); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } };
  return (c, s) => {
    const R = Math.min(s.aw, s.ah), cx = s.ax + s.aw / 2, cy = s.ay + s.ah / 2, k = R * .11; t0 += s.dt * 1.15;
    for (let q = pts.length ? pts[pts.length - 1][2] + .035 : t0; q <= t0; q += .035) { const w = 1 + .3 * Math.sin(q * .37); pts.push([Math.sin(q * 1.0) * .43 * w + Math.sin(q * 3.1) * .1, Math.sin(q * 1.63 + 1) * .38 + Math.cos(q * 2.7) * .1, q]); } while (pts.length > 420) pts.shift();
    c.strokeStyle = INK; brush(c, pts.map(p => [cx + p[0] * s.aw * .95, cy + p[1] * s.ah * .95]), k);
    const h = pts[pts.length - 1], hx = cx + h[0] * s.aw * .95, hy = cy + h[1] * s.ah * .95; c.save(); c.translate(hx, hy); c.rotate(.6 + Math.sin(t0 * 1.3) * .2); const n = k * 1.5; c.fillStyle = GOLD; c.beginPath(); c.moveTo(0, 0); c.lineTo(-n * .5, -n * 1.4); c.lineTo(n * .5, -n * 1.4); c.closePath(); c.fill(); c.fillStyle = RED; c.fillRect(-n * .5, -n * 4.6, n, n * 3.25); c.fillStyle = PAPER; c.fillRect(-n * .5, -n * 1.9, n, n * .5); c.restore();
    if (s.on) { const l = mine[mine.length - 1]; if (!l || s.t - l.t > .15) mine.push({ t: s.t, p: [[s.x, s.y]] }); else { const e = l.p[l.p.length - 1]; if (Math.hypot(e[0] - s.x, e[1] - s.y) > 2) l.p.push([s.x, s.y]); l.t = s.t; } } while (mine.length && s.t - mine[0].t > 5) mine.shift();
    c.strokeStyle = PAPER; for (const l of mine) { const f = Math.min(1, 5 - (s.t - l.t)); brush(c, l.p, k * .8 * f); }
  };
}

/* VoyageMap: cut-paper islands and a boat. Click to add a stop */
function map() {
  const stops = [[.1, .82], [.3, .42], [.55, .72], [.68, .22], [.92, .5]]; let run = 0;
  const isle = (c, x, y, r, k, col) => { c.fillStyle = col; c.beginPath(); for (let a = 0; a < TAU; a += .12) { const q = r * (1 + .22 * Math.sin(a * 3 + k) + .13 * Math.sin(a * 5 + k * 2.3)); c.lineTo(x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q); } c.fill(); };
  return (c, s) => {
    const R = Math.min(s.aw, s.ah), X = p => s.ax + p[0] * s.aw, Y = p => s.ay + p[1] * s.ah; if (s.tap && s.x > s.ax - 40 && s.y > s.ay - 20) { stops.push([(s.x - s.ax) / s.aw, (s.y - s.ay) / s.ah]); if (stops.length > 8) stops.shift(); }
    c.strokeStyle = "#0f8062"; c.lineWidth = R * .02; c.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = s.ax + ((i * .37 + s.t * .012) % 1.1) * s.aw, y = s.ay + (i * .618 % 1) * s.ah, w = R * .05; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - w * .7, x, y); c.quadraticCurveTo(x + w / 2, y + w * .7, x + w, y); c.stroke(); }
    [[.14, .8, .15, 1], [.32, .33, .13, 2.4], [.57, .8, .17, 4], [.72, .2, .15, 5.2], [.93, .56, .12, .4]].forEach(([x, y, r, k]) => { const px = s.ax + x * s.aw, py = s.ay + y * s.ah; isle(c, px + R * .025, py + R * .035, r * R, k, "#074a38"); isle(c, px, py, r * R, k, PAPER); isle(c, px, py - R * .01, r * R * .68, k, GOLD); isle(c, px + R * .01, py - R * .02, r * R * .34, k + 1, RED); });
    const seg = stops.slice(1).map((p, i) => Math.hypot(X(p) - X(stops[i]), Y(p) - Y(stops[i]))), L = seg.reduce((a, b) => a + b, 0); run = (run + s.dt * R * .3) % (L + R * .5);
    c.strokeStyle = INK; c.lineWidth = R * .017; c.setLineDash([R * .001, R * .034]); c.beginPath(); let left = run, hx = X(stops[0]), hy = Y(stops[0]), ang = 0; c.moveTo(hx, hy); for (let i = 0; i < seg.length && left > 0; i++) { const k = Math.min(1, left / seg[i]), a = stops[i], b = stops[i + 1]; hx = X(a) + (X(b) - X(a)) * k; hy = Y(a) + (Y(b) - Y(a)) * k; ang = X(b) < X(a) ? -1 : 1; c.lineTo(hx, hy); left -= seg[i]; } c.stroke(); c.setLineDash([]);
    stops.forEach(p => { c.fillStyle = INK; c.beginPath(); c.arc(X(p), Y(p), R * .02, 0, TAU); c.fill(); }); const b = R * .075; c.save(); c.translate(hx, hy - b * .3 + Math.sin(s.t * 5) * b * .08); c.scale(ang || 1, 1); c.rotate(Math.sin(s.t * 3) * .08); c.fillStyle = INK; c.beginPath(); c.moveTo(-b, 0); c.lineTo(b * 1.15, 0); c.lineTo(b * .6, b * .55); c.lineTo(-b * .65, b * .55); c.fill(); c.fillStyle = PINK; c.beginPath(); c.moveTo(0, -b * .12); c.lineTo(0, -b * 1.8); c.lineTo(b * .95, -b * .12); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.moveTo(-b * .1, -b * .12); c.lineTo(-b * .1, -b * 1.35); c.lineTo(-b * .75, -b * .12); c.fill(); c.restore();
  };
}

/* PaperPulse: ribbons drawn by several hands at once */
function pulse() {
  const who = [["Mira", RED, 1], ["Kabir", GREEN, 2.2], ["Asha", PINK, 3.7], ["You", INK, 0]], T = who.map(() => []);
  return (c, s) => {
    const R = Math.min(s.aw, s.ah), cx = s.ax + s.aw / 2, cy = s.ay + s.ah / 2, n = s.w < 700 ? 70 : 110;
    who.forEach(([name, col, k], i) => {
      const you = i === 3, q = s.t * (.5 + k * .06), p = you ? (s.on ? [s.x, s.y] : null) : [cx + Math.sin(q + k) * s.aw * .4 + Math.sin(q * 2.7) * s.aw * .1, cy + Math.cos(q * 1.4 + k * 2) * s.ah * .34 + Math.sin(q * 3.1) * s.ah * .1], L = T[i]; if (p) L.push(p); if (L.length > n || (!p && L.length)) L.shift(); if (L.length < 2) return;
      c.strokeStyle = col; c.lineWidth = R * .085; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((a, j) => j ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); c.stroke();
      const h = L[L.length - 1], z = R * .085; c.fillStyle = INK; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[0] + z * .2, h[1] + z * 1.5); c.lineTo(h[0] + z * .6, h[1] + z * 1.02); c.lineTo(h[0] + z * 1.2, h[1] + z * .95); c.fill(); font(c, Math.max(14, R * .04), 700); const w = c.measureText(name).width; c.fillRect(h[0] + z * .75, h[1] + z * 1.15, w + 22, Math.max(28, R * .07)); c.fillStyle = PAPER; c.textBaseline = "middle"; c.fillText(name, h[0] + z * .75 + 11, h[1] + z * 1.15 + Math.max(28, R * .07) / 2 + 1); c.textBaseline = "alphabetic";
    });
  };
}

/* ShikiSynth: a wall of bars that the pointer plays */
function synth() {
  const v = []; const COL = [GOLD, PINK, RED, PAPER, "#17a27c"];
  return (c, s) => {
    const n = s.w < 700 ? 13 : 21, g = s.aw / n; for (let i = 0; i < n; i++) { v[i] = v[i] || { h: 0, v: 0 }; const x = s.ax + (i + .5) * g, idle = .3 + .2 * Math.sin(s.t * 1.7 + i * .55) + .12 * Math.sin(s.t * 2.9 - i * .9), d = Math.abs(s.x - x) / (g * 3), to = s.on ? idle * .45 + Math.max(0, 1 - d * d) * Math.max(.15, 1 - (s.y - s.ay) / s.ah) : idle; v[i].v += (to - v[i].h) * .16; v[i].v *= .76; v[i].h += v[i].v;
      const h = Math.max(.04, v[i].h) * s.ah, w = g * .74; c.fillStyle = COL[i % 5]; c.beginPath(); c.roundRect(x - w / 2, s.ay + s.ah - h, w, h + 60, [w / 2, w / 2, 0, 0]); c.fill(); c.beginPath(); c.arc(x, s.ay + s.ah - h - w * .9 - Math.max(0, v[i].v) * s.ah * 1.6, w * .3, 0, TAU); c.fill(); }
  };
}
export const POSTERS = { inkflow: ink(), voyagemap: map(), paperpulse: pulse(), shikisynth: synth() };
