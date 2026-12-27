/* The pocket computer, modelled in code. Units are roughly centimetres / 2.
   x right, y up, z towards the viewer. Each part is its own group so it can fly apart. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GROUPS } from "./skills.js";
import { TUNGSTEN } from "./studio.js";

export const W = 5.7, H = 5.4;
export const KEY = { cols: 11, rows: 5, pitch: .455, cy: -1.12 };
export const SCREEN = { w: 3.75, h: 2.0, x: -.66, y: 1.42, pw: 960, ph: 512 };
export const CHIPS = [[-1.75, 1.62], [1.55, 1.2], [-1.35, -.55], [1.35, -1.55]];

function rounded(shape, x, y, w, h, r) {
  const l = x - w / 2, b = y - h / 2;
  shape.moveTo(l + r, b); shape.lineTo(l + w - r, b); shape.quadraticCurveTo(l + w, b, l + w, b + r);
  shape.lineTo(l + w, b + h - r); shape.quadraticCurveTo(l + w, b + h, l + w - r, b + h);
  shape.lineTo(l + r, b + h); shape.quadraticCurveTo(l, b + h, l, b + h - r);
  shape.lineTo(l, b + r); shape.quadraticCurveTo(l, b, l + r, b);
  return shape;
}
const rect = (C, ...a) => rounded(new C(), ...a);
const box = (w, h, d, r, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function paint(w, h, draw, aniso = 8) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}

export function buildDevice({ low }) {
  const root = new THREE.Group(), parts = {};
  for (const n of ["back", "battery", "board", "keys", "screen", "front"]) { parts[n] = new THREE.Group(); parts[n].name = n; root.add(parts[n]); }

  /* ---- Materials: grain in both the bump and the roughness is what stops metal looking like plastic ---- */
  const grain = (n, lo, hi, streak) => { const t = paint(n, n, c => { const d = c.createImageData(n, n); for (let y = 0; y < n; y++) { let v = 0; for (let x = 0; x < n; x++) { v = streak ? v * .93 + Math.random() * .07 * 1.9 : Math.random(); const g = lo + (hi - lo) * Math.min(1, v), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 255; } } c.putImageData(d, 0, 0); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; };
  const blast = grain(low ? 256 : 512, 150, 255); blast.repeat.set(.9, .9);
  const pbt = grain(256, 110, 255); pbt.repeat.set(3, 3);
  const alu = new THREE.MeshStandardMaterial({ color: "#8d9197", metalness: 1, roughness: .47, roughnessMap: blast, bumpMap: blast, bumpScale: .35 });
  const cutEdge = new THREE.MeshStandardMaterial({ color: "#d3d6da", metalness: 1, roughness: .16 });
  const inside = new THREE.MeshStandardMaterial({ color: "#54575d", metalness: 1, roughness: .62, roughnessMap: blast });
  const steel = new THREE.MeshStandardMaterial({ color: "#c9ccd1", metalness: 1, roughness: .24 });
  const screwMat = new THREE.MeshStandardMaterial({ color: "#3a3c41", metalness: 1, roughness: .34 });
  const dark = new THREE.MeshStandardMaterial({ color: "#0d0e10", roughness: .72, metalness: 0, bumpMap: pbt, bumpScale: .15 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#050506", roughness: .05, clearcoat: 1, clearcoatRoughness: .02 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e6b765", metalness: 1, roughness: .27 });
  const brass = new THREE.MeshStandardMaterial({ color: "#c79a4c", metalness: 1, roughness: .35 });
  const nylon = new THREE.MeshStandardMaterial({ color: "#dedcd4", roughness: .55 });

  /* ---- Front plate: one machined block, with polished chamfers on every cut ---- */
  {
    const s = rect(THREE.Shape, 0, 0, W, H, .36);
    s.holes.push(rect(THREE.Path, SCREEN.x, SCREEN.y, SCREEN.w + .05, SCREEN.h + .05, .11));
    s.holes.push(rect(THREE.Path, 0, KEY.cy, KEY.cols * KEY.pitch + .06, KEY.rows * KEY.pitch + .06, .1));
    const kh = new THREE.Path(); kh.absarc(2.08, 1.92, .455, 0, Math.PI * 2); s.holes.push(kh);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const h = new THREE.Path(); h.absarc(1.7 + i * .109, .72 + j * .109, .026, 0, Math.PI * 2); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth: .27, bevelEnabled: true, bevelSize: .026, bevelThickness: .026, bevelSegments: 2, curveSegments: low ? 10 : 20 });
    parts.front.add(at(new THREE.Mesh(g, [alu, cutEdge]), 0, 0, .13));
    const wall = rect(THREE.Shape, 0, 0, W, H, .36); wall.holes.push(rect(THREE.Path, 0, 0, W - .16, H - .16, .29));
    parts.front.add(at(new THREE.Mesh(new THREE.ExtrudeGeometry(wall, { depth: .32, bevelEnabled: false, curveSegments: 20 }), alu), 0, 0, -.2));
    // speaker mesh sits behind the drilled holes
    parts.front.add(at(box(1, .8, .02, .005, dark), 2.08, .99, .12));
    // engraved name
    const etch = paint(1024, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#1d1f23"; c.font = '600 54px "Archivo", sans-serif'; c.fillText("Deepak Pandey", 6, 64); c.font = '400 40px "Archivo", sans-serif'; c.fillText("Model 01", 420, 63); });
    parts.front.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.6, .244), new THREE.MeshStandardMaterial({ map: etch, transparent: true, roughness: .8, metalness: .2, polygonOffset: true, polygonOffsetFactor: -4 })), -1.2, .21, .4275));
    for (const [x, y] of [[-2.63, 2.48], [2.63, 2.48], [-2.63, -2.48], [2.63, -2.48]]) {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .02, 32), screwMat); sc.rotation.x = Math.PI / 2; parts.front.add(at(sc, x, y, .424));
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .012, 6), dark); t.rotation.x = Math.PI / 2; parts.front.add(at(t, x, y, .432));
    }
  }

  /* ---- Screen module ---- */
  const screenCanvas = document.createElement("canvas"); screenCanvas.width = SCREEN.pw; screenCanvas.height = SCREEN.ph;
  const screenTex = new THREE.CanvasTexture(screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8; screenTex.generateMipmaps = false; screenTex.minFilter = THREE.LinearFilter;
  let display;
  {
    const g = parts.screen; const [x, y] = [SCREEN.x, SCREEN.y];
    g.add(at(box(SCREEN.w, SCREEN.h, .2, .05, glass), x, y, .22));
    display = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w - .16, SCREEN.h - .16), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
    g.add(at(display, x, y, .3235));
    // cover glass: adds reflections on top of the picture without greying it out
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w - .06, SCREEN.h - .06), new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: .08, metalness: 0, envMapIntensity: .55, specularIntensity: .6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(at(cover, x, y, .333)); cover.userData.noShadow = true;
    g.add(at(box(SCREEN.w - .3, SCREEN.h - .3, .1, .02, inside), x, y, .09));
    // Kapton ribbon curling out of the bottom
    const curve = new THREE.CatmullRomCurve3([[0, -.8, .04], [0, -1.05, -.02], [0, -1.16, -.2], [0, -1.02, -.36]].map(p => new THREE.Vector3(...p)));
    const rib = new THREE.PlaneGeometry(.9, 1, 1, 18), P = rib.attributes.position;
    for (let i = 0; i < P.count; i++) { const q = curve.getPoint(.5 - P.getY(i)); P.setXYZ(i, P.getX(i), q.y, q.z); } rib.computeVertexNormals();
    const rt = paint(128, 128, (c, w, h) => { c.fillStyle = "#b0701c"; c.fillRect(0, 0, w, h); c.fillStyle = "#8f5310"; for (let i = 3; i < w; i += 6) c.fillRect(i, 0, 3, h); });
    g.add(at(new THREE.Mesh(rib, new THREE.MeshStandardMaterial({ map: rt, side: THREE.DoubleSide, roughness: .35 })), x, y, 0));
  }
  /* knob + LED travel with the screen module */
  const knob = new THREE.Group();
  {
    const prof = [[0, -.2], [.4, -.2], [.4, .15], [.375, .18], [.33, .18], [.32, .165], [0, .165]].map(p => new THREE.Vector2(...p));
    const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), cutEdge); m.rotation.x = Math.PI / 2; knob.add(m);
    const face = new THREE.Mesh(new THREE.CircleGeometry(.318, 64), alu); knob.add(at(face, 0, 0, .1665));
    const teeth = [], n = low ? 60 : 110; for (let i = 0; i < n; i++) { const q = new THREE.BoxGeometry(.012, .022, .3); q.translate(0, .403, -.03); q.rotateZ(i / n * Math.PI * 2); teeth.push(q); } knob.add(new THREE.Mesh(mergeGeometries(teeth), alu));
    knob.add(at(box(.018, .15, .008, .003, new THREE.MeshBasicMaterial({ color: TUNGSTEN, toneMapped: false })), 0, .21, .169));
    parts.front.add(at(knob, 2.08, 1.92, .46));
  }
  const led = new THREE.Mesh(new THREE.CircleGeometry(.022, 20), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }));
  parts.front.add(at(led, 2.42, .21, .428));

  /* ---- Keys: instanced caps, icons from one atlas ---- */
  const skills = GROUPS.flatMap((g, gi) => g.skills.map(s => ({ ...s, group: gi, groupTitle: g.title })));
  const total = skills.length, N = total + 1; // last one is the space bar
  const cap = new RoundedBoxGeometry(.4, .4, .17, 4, .032);
  for (let i = 0, p = cap.attributes.position; i < p.count; i++) if (p.getZ(i) > 0) p.setXY(i, p.getX(i) * .94, p.getY(i) * .94);
  cap.computeVertexNormals();
  const caps = new THREE.InstancedMesh(cap, new THREE.MeshStandardMaterial({ roughness: .62, roughnessMap: pbt, bumpMap: pbt, bumpScale: .22 }), N);
  const keys = [];
  for (let i = 0; i < N; i++) {
    const row = Math.floor(i / KEY.cols), col = i % KEY.cols, bar = i === total;
    const span = bar ? KEY.cols * KEY.rows - total : 1;
    keys.push({ x: (col + (span - 1) / 2 - (KEY.cols - 1) / 2) * KEY.pitch, y: KEY.cy + ((KEY.rows - 1) / 2 - row) * KEY.pitch, span, z: 0, goal: 0, v: 0, group: bar ? -1 : skills[i].group, row, col });
    caps.setColorAt(i, new THREE.Color("#1b1c1f"));
  }
  parts.keys.add(caps);
  parts.keys.add(at(box(KEY.cols * KEY.pitch + .16, KEY.rows * KEY.pitch + .16, .08, .02, dark), 0, KEY.cy, .1));
  const cell = low ? 72 : 112, atlasN = 8;
  const atlas = document.createElement("canvas"); atlas.width = atlas.height = cell * atlasN; const ax = atlas.getContext("2d");
  const atlasTex = new THREE.CanvasTexture(atlas); atlasTex.colorSpace = THREE.SRGBColorSpace; atlasTex.anisotropy = 8;
  skills.forEach((s, i) => {
    const im = new Image(); im.onload = () => {
      const t = document.createElement("canvas"); t.width = t.height = cell; const c = t.getContext("2d"), k = Math.min(cell / im.width, cell / im.height) * .86;
      c.drawImage(im, (cell - im.width * k) / 2, (cell - im.height * k) / 2, im.width * k, im.height * k);
      c.globalCompositeOperation = "source-in"; c.fillStyle = "#ffffff"; c.fillRect(0, 0, cell, cell);
      ax.drawImage(t, (i % atlasN) * cell, Math.floor(i / atlasN) * cell); atlasTex.needsUpdate = true;
    }; im.src = "data:image/svg+xml;utf8," + encodeURIComponent(s.svg);
  });
  const quads = skills.map((s, i) => { const g = new THREE.PlaneGeometry(.2, .2), uv = g.attributes.uv, u0 = (i % atlasN) / atlasN, v0 = 1 - (Math.floor(i / atlasN) + 1) / atlasN; for (let k = 0; k < 4; k++) uv.setXY(k, u0 + uv.getX(k) / atlasN, v0 + uv.getY(k) / atlasN); g.translate(keys[i].x, keys[i].y, 0); return g; });
  const legendGeo = mergeGeometries(quads); legendGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(total * 12).fill(.6), 3)); keys.forEach(k => { k.glow = .55; k.glowGoal = .55; });
  const legends = new THREE.Mesh(legendGeo, new THREE.MeshBasicMaterial({ map: atlasTex, transparent: true, vertexColors: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  legends.frustumCulled = caps.frustumCulled = false; parts.keys.add(legends);
  const mt = new THREE.Matrix4(), KZ = .3, dim = new THREE.Color("#d5d8de"), hot = new THREE.Color("#ffc684"), mixC = new THREE.Color();
  function placeKeys() {
    const lp = legendGeo.attributes.position, lc = legendGeo.attributes.color;
    keys.forEach((k, i) => {
      mt.makeScale(k.span === 1 ? 1 : k.span * 1.1375 - .1375, 1, 1); mt.setPosition(k.x, k.y, KZ + k.z); caps.setMatrixAt(i, mt);
      if (i < total) for (let q = 0; q < 4; q++) { lp.setZ(i * 4 + q, KZ + k.z + .0862); mixC.copy(dim).lerp(hot, Math.min(1, Math.max(0, (k.glow - .55) / .45))).multiplyScalar(k.glow); lc.setXYZ(i * 4 + q, mixC.r, mixC.g, mixC.b); }
    });
    caps.instanceMatrix.needsUpdate = true; lp.needsUpdate = lc.needsUpdate = true;
  }
  placeKeys();

  /* ---- Circuit board: matte black solder mask, gold plating ---- */
  const route = [];
  let pulse, glowSprite;
  {
    const g = parts.board, bw = 5.1, bh = 4.8;
    const mask = "#0c0e10";
    g.add(box(bw, bh, .1, .04, new THREE.MeshStandardMaterial({ color: mask, roughness: .45 })));
    const S = low ? 1024 : 2048, sc = S / bw, X = x => (x + bw / 2) * sc, Y = y => (bh / 2 - y) * sc;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const boardTex = paint(S, Math.round(S * bh / bw), (c, w, h) => {
      c.fillStyle = mask; c.fillRect(0, 0, w, h); c.lineCap = c.lineJoin = "round";
      // buses: bundles of parallel 45-degree traces
      for (let b = 0; b < 70; b++) {
        let x = (rnd() - .5) * bw, y = (rnd() - .5) * bh; const n = 3 + Math.floor(rnd() * 8), dir = rnd() < .5 ? 1 : -1, l1 = .4 + rnd() * 1.4, l2 = .2 + rnd() * .5, l3 = .3 + rnd() * 1.2, v = rnd() < .5;
        for (let i = 0; i < n; i++) {
          const o = i * .034; c.strokeStyle = "#22272c"; c.lineWidth = .012 * sc; c.beginPath();
          const p = v ? [[x + o, y], [x + o, y - l1], [x + o + l2 * dir, y - l1 - l2], [x + o + l2 * dir, y - l1 - l2 - l3]] : [[x, y + o], [x + l1, y + o], [x + l1 + l2, y + o + l2 * dir], [x + l1 + l2 + l3, y + o + l2 * dir]];
          p.forEach((q, k) => k ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1]))); c.stroke();
          for (const q of [p[0], p[3]]) { c.fillStyle = "#b98d45"; c.beginPath(); c.arc(X(q[0]), Y(q[1]), .016 * sc, 0, 7); c.fill(); c.fillStyle = mask; c.beginPath(); c.arc(X(q[0]), Y(q[1]), .007 * sc, 0, 7); c.fill(); }
        }
      }
      for (let i = 0; i < 420; i++) { const x = X((rnd() - .5) * bw), y = Y((rnd() - .5) * bh); c.fillStyle = "#8a6a35"; c.beginPath(); c.arc(x, y, .013 * sc, 0, 7); c.fill(); }
      c.fillStyle = mask; c.fillRect(X(-.42), Y(2.24), 1.5 * sc, .46 * sc);
      c.fillStyle = "#8d949b"; c.font = `500 ${.055 * sc}px "Archivo", sans-serif`; for (const [t, x, y] of [["C12", -2.2, .68], ["C13", -1.92, .68], ["R4", -.35, 1.48], ["R7", .2, 1.48], ["U1", -2.2, 2.12], ["U2", 1.1, 1.72], ["U3", -1.9, .1], ["U4", .9, -1.02], ["J1", -2.42, .86], ["Y1", -.48, -.1], ["L2", .1, .36], ["Q3", 2.02, .26], ["TP5", -.2, -1.8]]) c.fillText(t, X(x), Y(y));
      c.fillStyle = "#c3c9cf"; c.font = `600 ${.13 * sc}px "Archivo", sans-serif`; c.fillText("Deepak Pandey", X(-.35), Y(2.03)); c.font = `400 ${.075 * sc}px "Archivo", sans-serif`; c.fillText("Founder, Synapse Calyx", X(-.35), Y(1.88));
    });
    g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(bw - .06, bh - .06), new THREE.MeshStandardMaterial({ map: boardTex, roughness: .46, metalness: .25 })), 0, 0, .0512));
    // mounting holes
    for (const [x, y] of [[-2.35, 2.2], [2.35, 2.2], [-2.35, -2.2], [2.35, -2.2]]) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.1, .04, 10, 28), gold), x, y, .055));
    // chips with pins
    const pins = []; const chipText = [["Ralph Co.", "2024 to 2025"], ["Cluster", "2025 to now"], ["Synapse Calyx", "2025 to 2026"], ["Next", "2026 onwards"]];
    CHIPS.forEach(([x, y], i) => {
      const s = i === 2 ? 1.12 : .9;
      g.add(at(box(s, s, .13, .012, dark), x, y, .13));
      const tex = paint(256, 256, (c, w) => { c.fillStyle = "#121315"; c.fillRect(0, 0, w, w); c.fillStyle = "#4b4e53"; c.beginPath(); c.arc(28, 28, 7, 0, 7); c.fill(); c.textAlign = "center"; c.fillStyle = "#c9cdd2"; let f = 36; do { c.font = `600 ${f--}px "Archivo", sans-serif`; } while (c.measureText(chipText[i][0]).width > 216); c.fillText(chipText[i][0], 128, 132); c.font = '400 22px "Archivo", sans-serif'; c.fillStyle = "#8f949b"; c.fillText(chipText[i][1], 128, 164); });
      g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(s - .07, s - .07), new THREE.MeshStandardMaterial({ map: tex, roughness: .78 })), x, y, .1962));
      const n = Math.floor(s / .058) - 1;
      for (let k = 0; k < n; k++) for (let d = 0; d < 4; d++) { const p = new THREE.BoxGeometry(.026, .11, .02), o = (k - (n - 1) / 2) * .058; p.translate(o, s / 2 + .045, .066); p.rotateZ(d * Math.PI / 2); p.translate(x, y, 0); pins.push(p); }
    });
    g.add(new THREE.Mesh(mergeGeometries(pins), gold));
    // passives scattered in tidy rows
    const smd = [], ends = [];
    for (const [ox, oy, nx, ny, r] of [[-2.2, .55, 3, 2, 0], [-.35, 1.35, 4, 2, 0], [.05, .2, 2, 4, 1], [2.02, .1, 2, 4, 1], [-2.2, -1.55, 3, 3, 0], [-.2, -1.95, 5, 1, 1], [-.25, -.95, 2, 3, 0]])
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const b = new THREE.BoxGeometry(.09, .068, .055), e = new THREE.BoxGeometry(.14, .066, .05); for (const q of [b, e]) { if (r) q.rotateZ(Math.PI / 2); q.translate(ox + i * (r ? .17 : .28), oy - j * (r ? .28 : .17), .085); } smd.push(b); ends.push(e); }
    g.add(new THREE.Mesh(mergeGeometries(smd), new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: .42 }))); g.add(new THREE.Mesh(mergeGeometries(ends), steel));
    // electrolytic capacitors, crystal, USB-C, header pins
    for (const [x, y] of [[.05, -1.35], [2.3, .75], [2.2, -.55]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .2, 28), steel); c.rotation.x = Math.PI / 2; g.add(at(c, x, y, .15)); };
    g.add(at(box(.42, .18, .12, .055, steel), -.4, -.25, .11)); g.add(at(box(.62, .42, .2, .09, steel), 0, -2.28, .13));
    const hp = []; for (let i = 0; i < 9; i++) { const p = new THREE.BoxGeometry(.045, .045, .34); p.translate(-2.35 + 0, 1.0 - i * 0, 0); p.translate(0, -.35 - i * .14, .2); hp.push(p); } g.add(new THREE.Mesh(mergeGeometries(hp), gold)); g.add(at(box(.13, 1.3, .12, .02, dark), -2.35, .09, .11));
    // the lit route that runs from job to job
    const pts = [[-2.55, 2.42], [-2.32, 1.62], CHIPS[0], [-.55, 1.62], [-.2, 1.2], CHIPS[1], [1.55, .35], [1.1, -.1], [-.3, -.1], [-.62, -.55], CHIPS[2], [-1.35, -1.55], [-1.05, -1.72], [.6, -1.72], [.78, -1.55], CHIPS[3], [1.35, -2.42]].map(([x, y]) => new THREE.Vector3(x, y, .07));
    const path = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
    const L = path.getLength(), lens = path.getCurveLengths(); [2, 5, 10, 15].forEach(k => route.push(lens[k - 1] / L));
    const geo = new THREE.TubeGeometry(path, 420, .013, 6);
    g.add(new THREE.Mesh(geo, gold));
    const lit = new THREE.TubeGeometry(path, 420, .017, 6); const litMesh = new THREE.Mesh(lit, new THREE.MeshBasicMaterial({ color: "#ffd3a0", toneMapped: false })); g.add(litMesh);
    const spark = new THREE.Mesh(new THREE.SphereGeometry(.034, 18, 14), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })); g.add(spark);
    const glowT = paint(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,190,120,.8)"); r.addColorStop(1, "rgba(255,170,90,0)"); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(1.1); g.add(glow); glowSprite = glow;
    const all = lit.index.count, per = all / 420, v = new THREE.Vector3();
    pulse = p => { lit.setDrawRange(0, Math.round(p * 420) * per); path.getPointAt(Math.min(1, Math.max(0, p)), v); spark.position.copy(v); glow.position.set(v.x, v.y, .2); spark.visible = glow.visible = p > .002 && p < .998; };
    pulse(0);
  }

  /* ---- Battery ---- */
  {
    const t = paint(1024, 640, (c, w, h) => { c.fillStyle = "#1a1b1e"; c.fillRect(0, 0, w, h); c.fillStyle = "#c3c7cc"; c.font = '600 44px "Archivo", sans-serif'; c.fillText("Lithium polymer", 60, 100); c.font = '400 30px "Archivo", sans-serif'; ["3.7 V nominal", "Charge at 4.2 V max", "Do not puncture, bend or heat"].forEach((l, i) => c.fillText(l, 60, 156 + i * 44)); c.fillStyle = "#8f949b"; for (let x = 60, i = 0; x < 420; i++) { const b = 2 + (i * 7 % 5) * 2; c.fillRect(x, h - 130, b, 74); x += b + 3 + (i * 3 % 4); } c.strokeStyle = "#c3c7cc"; c.lineWidth = 4; c.strokeRect(w - 170, h - 140, 96, 84); });
    const g = parts.battery; g.add(at(box(3.6, 2.3, .22, .09, new THREE.MeshStandardMaterial({ color: "#8f9296", metalness: .9, roughness: .38, bumpMap: blast, bumpScale: 1.2 })), 0, -.2, 0));
    g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.94), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })), 0, -.2, .1115));
    for (const [dx, m] of [[-.1, new THREE.MeshStandardMaterial({ color: "#8e1c1c", roughness: .5 })], [.1, dark]]) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[dx + 1.2, .9, 0], [dx + 1.25, 1.35, .1], [dx + 1.6, 1.55, .15], [dx + 1.75, 1.95, .1]].map(p => new THREE.Vector3(...p))), 30, .035, 8), m));
    g.add(at(box(.44, .2, .16, .02, nylon), 2.95, 1.98, .1).translateX(0)); g.children.at(-1).position.x = 2.98 - 1.2;
  }

  /* ---- Back shell + antenna ---- */
  const antenna = new THREE.Group(), stages = [];
  {
    const g = parts.back; g.add(at(new THREE.Mesh(new THREE.ExtrudeGeometry(rect(THREE.Shape, 0, 0, W - .052, H - .052, .34), { depth: .12, bevelEnabled: true, bevelSize: .026, bevelThickness: .026, bevelSegments: 2, curveSegments: 20 }), [alu, cutEdge]), 0, 0, -.12));
    for (const [x, y] of [[-2.35, 2.2], [2.35, 2.2], [-2.35, -2.2], [2.35, -2.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .3, 6), brass); p.rotation.x = Math.PI / 2; g.add(at(p, x, y, .16)); }
    [.042, .03, .019].forEach((r, i) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.1, 18), steel); s.position.y = .55; stages.push(s); antenna.add(s); });
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .1, 20), steel); stages.push(tip); antenna.add(tip);
    g.add(at(antenna, 2.2, 2.45, .1));
  }
  const setAntenna = k => { stages[0].position.y = -.35 + k * .55; stages[1].position.y = -.3 + k * 1.45; stages[2].position.y = -.25 + k * 2.3; stages[3].position.y = .35 + k * 2.5; };
  setAntenna(0);

  // resting depth of each layer when the computer is closed
  const REST = { back: -.62, battery: -.36, board: -.12, keys: .14, screen: .08, front: .1 };
  if (!low) root.traverse(o => { if (o.isMesh && !o.userData.noShadow && !o.material.isMeshBasicMaterial) { o.castShadow = o.receiveShadow = true; } });

  return { root, parts, REST, display, screenCanvas, screenTex, knob, led, keys, skills, caps, placeKeys, pulse, glow: glowSprite, route, setAntenna };
}
