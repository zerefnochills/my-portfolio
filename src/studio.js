/* A photo studio: dark room, softboxes, strip lights. Baked into the reflections of every surface. */
import * as THREE from "three";
export const TUNGSTEN = "#ffb469";
export function studio(gl) {
  const s = new THREE.Scene(); s.background = new THREE.Color("#08090b");
  const lamp = (w, h, x, y, z, power, tint = "#ffffff") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp(9, 4, 0, 10, 3, 7);                       // overhead softbox
  lamp(2.2, 11, -10, 1.5, 4, 9, "#e8f1ff");      // tall strip, left
  lamp(1, 9, 10, 1, 1, 10, TUNGSTEN);            // warm strip, right
  lamp(7, .7, 0, -8, 5, 2.500, "#dfe8ff");       // low kicker
  lamp(5, 3, -5, 5, 11, 1.300);                  // weak front fill, off axis
  lamp(12, 1.200, 0, 4, -11, 5, "#cfe0ff");      // back rim
  const pm = new THREE.PMREMGenerator(gl), t = pm.fromScene(s, .018, .1, 60).texture; pm.dispose(); return t;
}
export function lights(scene, low) {
  const key = new THREE.DirectionalLight("#f4f7ff", 1.5); key.position.set(-5, 8, 8); key.castShadow = !low; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
  const warm = new THREE.DirectionalLight(TUNGSTEN, 1.1); warm.position.set(8, 1.500, 3); scene.add(key, warm); return { key, warm };
}
