// The Website tab's ID badge in real 3D (three.js): a bevelled anodised case with metal rivets, a slot and a
// clear glossy sleeve over the printed card, a metal clip and ring, and a printed fabric lanyard that bends and
// twists with the card. The same two-level pendulum as the flat version drives it (strap about the top pivot,
// card about the clip) plus a turn about the vertical axis, so the card can be flung round to show its back.
// Drag to swing, flick to spin, click (without dragging) to open the website.
import * as THREE from "/vendor/three.module.min.js";

const FONT = '"Inter", system-ui, sans-serif', MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

// ---------- canvas textures ----------
function roundRect(x, X, y, w, h, r) { x.beginPath(); x.moveTo(X + r, y); x.arcTo(X + w, y, X + w, y + h, r); x.arcTo(X + w, y + h, X, y + h, r); x.arcTo(X, y + h, X, y, r); x.arcTo(X, y, X + w, y, r); x.closePath(); }
function fitText(x, text, max, size, weight, family) { let s = size; do { x.font = `${weight} ${s}px ${family}`; s -= 2; } while (x.measureText(text).width > max && s > 20); }
function spaced(x, text, X, Y, spacing, align = "left") { // letter-spaced mono labels
  const w = [...text].reduce((a, ch) => a + x.measureText(ch).width + spacing, -spacing); let cx = align === "right" ? X - w : X;
  for (const ch of text) { x.fillText(ch, cx, Y); cx += x.measureText(ch).width + spacing; } }

function faceTexture(W, img, accent) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1440; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 1024, 1440); g.addColorStop(0, "#f8f6f1"); g.addColorStop(1, "#e4e0d8"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1440);
  x.fillStyle = "rgba(0,0,0,.035)"; for (let yy = 6; yy < 1440; yy += 12) for (let xx = 6; xx < 1024; xx += 12) x.fillRect(xx, yy, 2, 2); // fine print dots
  x.fillStyle = "#6f6c66"; x.font = `500 26px ${MONO}`; x.textBaseline = "alphabetic";
  spaced(x, W.passLabel.toUpperCase(), 64, 86, 5); spaced(x, W.year, 960, 86, 5, "right");
  // photo
  const px = 64, py = 118, pw = 896, ph = 700;
  x.save(); roundRect(x, px, py, pw, ph, 34); x.clip(); x.fillStyle = "#111"; x.fillRect(px, py, pw, ph);
  if (img) { const s = Math.max(pw / img.naturalWidth, ph / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s; x.drawImage(img, px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih); }
  const v = x.createLinearGradient(0, py + ph * 0.55, 0, py + ph); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.65)"); x.fillStyle = v; x.fillRect(px, py, pw, ph);
  x.globalAlpha = 0.07; x.fillStyle = accent; for (let yy = py; yy < py + ph; yy += 6) x.fillRect(px, yy, pw, 2); x.globalAlpha = 1; // faint scanlines
  // verified chip on the photo
  x.font = `600 24px ${MONO}`; const chip = "● VERIFIED", cw = x.measureText(chip).width + 44;
  roundRect(x, px + 26, py + ph - 76, cw, 50, 25); x.fillStyle = "rgba(10,10,12,.72)"; x.fill(); x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 2; x.stroke();
  x.fillStyle = accent; x.fillText("●", px + 48, py + ph - 42); x.fillStyle = "#f2f2f2"; x.fillText(" VERIFIED", px + 66, py + ph - 42);
  x.restore();
  x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 3; roundRect(x, px, py, pw, ph, 34); x.stroke();
  // holographic seal over the photo corner
  const hx = px + pw - 70, hy = py + 70, hr = 54; const hg = x.createConicGradient(0.6, hx, hy);
  ["#9ff3ff", "#ffd1f7", "#fff6b0", "#b4ffd4", "#c9c3ff", "#9ff3ff"].forEach((col, i, a) => hg.addColorStop(i / (a.length - 1), col));
  x.beginPath(); x.arc(hx, hy, hr, 0, Math.PI * 2); x.fillStyle = hg; x.fill(); x.lineWidth = 3; x.strokeStyle = "rgba(255,255,255,.8)"; x.stroke();
  x.fillStyle = "rgba(30,30,40,.75)"; x.font = `700 34px ${FONT}`; x.textAlign = "center"; x.fillText("SS", hx, hy + 12); x.textAlign = "left";
  // name and line
  x.fillStyle = "#18181b"; fitText(x, W.word, 896, 96, 650, FONT); x.fillText(W.word, 64, 935);
  x.fillStyle = "#5f5c57"; fitText(x, W.subtitle, 896, 36, 450, FONT); x.fillText(W.subtitle, 64, 990);
  // details + barcode
  x.fillStyle = "#6f6c66"; x.font = `500 24px ${MONO}`; spaced(x, "ACCESS", 64, 1080, 4); spaced(x, "ISSUED", 520, 1080, 4);
  x.fillStyle = "#18181b"; x.font = `600 30px ${MONO}`; spaced(x, "ALL AREAS", 64, 1124, 3); spaced(x, W.year || String(new Date().getFullYear()), 520, 1124, 3);
  let h = 2166136261; for (const ch of W.word) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000;
  x.fillStyle = "#18181b"; for (let bx = 64; bx < 960;) { const bw = 2 + Math.floor(rnd() * 7); x.fillRect(bx, 1170, bw, 86); bx += bw + 3 + Math.floor(rnd() * 6); }
  // footer
  x.strokeStyle = "rgba(0,0,0,.25)"; x.setLineDash([10, 9]); x.lineWidth = 2; x.beginPath(); x.moveTo(64, 1306); x.lineTo(960, 1306); x.stroke(); x.setLineDash([]);
  x.fillStyle = "#18181b"; x.font = `600 28px ${MONO}`; spaced(x, W.footLeft.toUpperCase(), 64, 1372, 5); spaced(x, W.footRight.toUpperCase(), 960, 1372, 5, "right");
  return c;
}

function backTexture(W, accent) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1440; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 1440); g.addColorStop(0, "#1d1d20"); g.addColorStop(1, "#111113"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1440);
  x.fillStyle = "rgba(255,255,255,.04)"; for (let yy = 6; yy < 1440; yy += 14) for (let xx = 6; xx < 1024; xx += 14) x.fillRect(xx, yy, 2, 2);
  x.fillStyle = "#050505"; x.fillRect(0, 150, 1024, 130); // magnetic stripe
  x.fillStyle = accent; x.fillRect(64, 360, 120, 6);
  x.fillStyle = "#f4f4f4"; fitText(x, "SAJIN SHIVDAS", 896, 92, 700, FONT); x.fillText("SAJIN SHIVDAS", 64, 470);
  x.fillStyle = "#9a9aa2"; x.font = `500 30px ${MONO}`; spaced(x, "AUTHORISED ACCESS PASS", 64, 530, 4);
  x.fillStyle = "#c9c9d0"; x.font = `450 34px ${FONT}`; x.fillText("If found, please visit", 64, 1150);
  x.fillStyle = "#ffffff"; fitText(x, W.url.replace(/^https?:\/\//, ""), 896, 44, 600, FONT); x.fillText(W.url.replace(/^https?:\/\//, ""), 64, 1210);
  x.strokeStyle = "rgba(255,255,255,.18)"; x.setLineDash([10, 9]); x.lineWidth = 2; x.beginPath(); x.moveTo(64, 1306); x.lineTo(960, 1306); x.stroke();
  x.fillStyle = "#8a8a92"; x.font = `500 24px ${MONO}`; spaced(x, "NOT TRANSFERABLE", 64, 1372, 4); spaced(x, W.footRight.toUpperCase(), 960, 1372, 4, "right");
  return c;
}

function strapTexture(text, accent) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 1024; const x = c.getContext("2d");
  x.fillStyle = "#151517"; x.fillRect(0, 0, 128, 1024);
  for (let yy = 0; yy < 1024; yy += 3) { x.fillStyle = yy % 6 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.25)"; x.fillRect(0, yy, 128, 1); } // weave
  x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(0, 0, 6, 1024); x.fillRect(122, 0, 6, 1024); // woven edges
  x.strokeStyle = "rgba(200,200,205,.35)"; x.setLineDash([12, 8]); x.lineWidth = 2; for (const sx of [14, 114]) { x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx, 1024); x.stroke(); }
  x.save(); x.translate(64, 0); x.rotate(Math.PI / 2); x.font = `700 38px ${MONO}`; x.textBaseline = "middle";
  const label = ` ${text} `, step = x.measureText(label + "◆").width;
  for (let k = 0; k * step < 1024; k++) { x.fillStyle = "rgba(235,235,240,.55)"; x.fillText(label, k * step, 0); x.fillStyle = accent; x.fillText("◆", k * step + x.measureText(label).width, 0); }
  x.restore();
  return c;
}

function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function planeFromShape(shape) { // flat shape with 0..1 UVs across its bounding box
  const g = new THREE.ShapeGeometry(shape, 12); g.computeBoundingBox(); const b = g.boundingBox, uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y));
  return g;
}

// soft studio reflections without extra files: a dark room with three light panels, prefiltered by PMREM
function studioEnv(renderer) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x0c0c0e, side: THREE.BackSide })));
  const panel = (w, h, pos, rot, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(...pos); m.rotation.set(...rot); s.add(m); };
  panel(10, 3, [0, 7, 3], [Math.PI / 2.4, 0, 0], 3.2); panel(2, 9, [-8, 1, 3], [0, Math.PI / 2.6, 0], 1.6); panel(2, 9, [8, 0, 2], [0, -Math.PI / 2.6, 0], 1.1); panel(6, 2, [0, -6, 5], [-Math.PI / 2.5, 0, 0], 0.5);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(s, 0.03).texture; pm.dispose(); return env;
}

export async function createBadge3D(stage, W, { reduced, accent = "#7fd6c2", kind = "dark" } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const cv = renderer.domElement; cv.className = "badge3d"; cv.setAttribute("aria-hidden", "true"); stage.prepend(cv);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50); camera.position.set(0, 0, 6.4);
  scene.environment = studioEnv(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2.5, 3.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb9d7ff, 0.6); rim.position.set(3, -1, -2); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  await Promise.all([document.fonts?.load?.(`650 96px Inter`), document.fonts?.load?.(`450 36px Inter`)].map((p) => p?.catch?.(() => {})));
  const img = await new Promise((ok) => { if (!W.image) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = W.image; });
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (canvas, repeat) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; if (repeat) { t.wrapT = THREE.RepeatWrapping; } return t; };

  // ---- the card case ----
  const cw = 1.08, ch = 1.5, cr = 0.1, depth = 0.05;
  const card = new THREE.Group();
  const anod = new THREE.MeshPhysicalMaterial({ color: 0x121214, metalness: 0.55, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.25 });
  const outer = roundedShape(cw, ch, cr);
  const hole = new THREE.Path(); { const iw = cw - 0.12, ih = ch - 0.2, r = 0.05, x = -iw / 2, y = -ih / 2 - 0.03;
    hole.moveTo(x + r, y); hole.lineTo(x + iw - r, y); hole.quadraticCurveTo(x + iw, y, x + iw, y + r); hole.lineTo(x + iw, y + ih - r); hole.quadraticCurveTo(x + iw, y + ih, x + iw - r, y + ih);
    hole.lineTo(x + r, y + ih); hole.quadraticCurveTo(x, y + ih, x, y + ih - r); hole.lineTo(x, y + r); hole.quadraticCurveTo(x, y, x + r, y); }
  const frameShape = roundedShape(cw, ch, cr); frameShape.holes.push(hole);
  const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(frameShape, { depth, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 4, curveSegments: 16 }), anod);
  frame.position.z = -depth / 2; card.add(frame);
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.012, bevelSegments: 2, curveSegments: 16 }), anod);
  back.position.z = -depth / 2 - 0.004; card.add(back);
  const insertShape = roundedShape(cw - 0.13, ch - 0.21, 0.045);
  const face = new THREE.Mesh(planeFromShape(insertShape), new THREE.MeshStandardMaterial({ map: tex(faceTexture(W, img, accent)), roughness: 0.55, metalness: 0 }));
  face.position.set(0, -0.03, depth / 2 - 0.018); card.add(face);
  const sleeve = new THREE.Mesh(planeFromShape(insertShape), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, depthWrite: false }));
  sleeve.position.set(0, -0.03, depth / 2 + 0.004); card.add(sleeve);
  const backFace = new THREE.Mesh(planeFromShape(roundedShape(cw - 0.06, ch - 0.06, 0.07)), new THREE.MeshStandardMaterial({ map: tex(backTexture(W, accent)), roughness: 0.5, metalness: 0.1 }));
  backFace.rotation.y = Math.PI; backFace.position.z = -depth / 2 - 0.024; card.add(backFace);
  // slot and rivets
  const slot = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.16, 4, 12), new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.9 }));
  slot.rotation.z = Math.PI / 2; slot.scale.z = 0.4; slot.position.set(0, ch / 2 - 0.05, depth / 2 + 0.01); card.add(slot);
  const steel = new THREE.MeshStandardMaterial({ color: 0xd6d6da, metalness: 1, roughness: 0.22 });
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 20), steel);
    r.rotation.x = Math.PI / 2; r.position.set(sx * (cw / 2 - 0.045), sy * (ch / 2 - 0.045), depth / 2 + 0.012); card.add(r); }

  // ---- clip: clamp, ring, link ----
  const clip = new THREE.Group();
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.04), new THREE.MeshStandardMaterial({ color: 0xbfc0c6, metalness: 1, roughness: 0.3 })); clamp.position.y = -0.02; clip.add(clamp);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 14, 32), steel); ring.position.y = -0.1; clip.add(ring);
  const link = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 10), steel); link.position.y = -0.17; clip.add(link);
  const clipLen = 0.2;

  // ---- groups: rig (about the top pivot) > hanger (about the clip) > card ----
  const rig = new THREE.Group(), hanger = new THREE.Group(); scene.add(rig); rig.add(hanger); hanger.add(clip, card);
  card.position.y = -clipLen - ch / 2;

  // ---- lanyard: a ribbon from the pivot to the clip, rebuilt each frame ----
  const SEG = 48, strapW = 0.13;
  const strapGeo = new THREE.BufferGeometry(), sp = new Float32Array((SEG + 1) * 2 * 3), suv = new Float32Array((SEG + 1) * 2 * 2), sidx = [];
  for (let i = 0; i < SEG; i++) { const a = i * 2; sidx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  strapGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3)); strapGeo.setAttribute("uv", new THREE.BufferAttribute(suv, 2)); strapGeo.setIndex(sidx);
  const strapTex = tex(strapTexture((W.strapText || "SAJINSHIVDAS.COM").toUpperCase(), accent), true);
  const strap = new THREE.Mesh(strapGeo, new THREE.MeshStandardMaterial({ map: strapTex, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide })); rig.add(strap);
  const v3 = new THREE.Vector3(), tA = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  function buildStrap(L, bend, twist) {
    for (let i = 0; i <= SEG; i++) {
      const t = i / SEG, mt = 1 - t; // quadratic bezier: pivot (0,0) -> control (bend, -L/2) -> clip (0,-L)
      const cx = 2 * mt * t * bend, cy = -L * t, dx = 2 * mt * bend - 2 * t * bend, dy = -L;
      tA.set(dx, dy, 0).normalize(); side.crossVectors(tA, up).normalize(); side.applyAxisAngle(tA, twist * Math.pow(t, 1.6));
      for (let k = 0; k < 2; k++) { const sgn = k ? 0.5 : -0.5; v3.set(cx + side.x * strapW * sgn, cy + side.y * strapW * sgn, side.z * strapW * sgn - 0.01);
        sp.set([v3.x, v3.y, v3.z], (i * 2 + k) * 3); suv.set([k, (t * L) / 1.1], (i * 2 + k) * 2); }
    }
    strapGeo.attributes.position.needsUpdate = true; strapGeo.attributes.uv.needsUpdate = true; strapGeo.computeVertexNormals();
  }

  // soft contact shadow behind the card
  const sh = document.createElement("canvas"); sh.width = sh.height = 128; { const x = sh.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.8)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false, opacity: kind === "light" ? 0.35 : 0.6 }));
  shadow.position.z = -1.2; scene.add(shadow);

  // ---- layout ----
  let visH = 1, visW = 1, pivotY = 2, L = 1.2, S = 1, Wpx = 1, Hpx = 1;
  function resize() {
    Wpx = stage.clientWidth || innerWidth; Hpx = stage.clientHeight || innerHeight; renderer.setSize(Wpx, Hpx, false); camera.aspect = Wpx / Hpx; camera.updateProjectionMatrix();
    visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z; visW = visH * camera.aspect;
    S = Math.min(1.18, (visW * 0.64) / cw, (visH * 0.53) / ch); hanger.scale.setScalar(S);
    pivotY = visH / 2 + 0.35; rig.position.y = pivotY;
    const cardTop = visH / 2 - visH * 0.2; L = Math.max(0.4, pivotY - cardTop - clipLen * S); hanger.position.y = -L;
  }
  resize(); addEventListener("resize", resize);

  // ---- motion: th = strap angle, ph = card swing at the clip, ps = turn about the vertical, y = drop / stretch ----
  let th = reduced ? 0 : 0.28, thV = 0, ph = 0, phV = 0, ps = reduced ? 0 : -1.1, psV = 0, y = reduced ? 0 : visH + 2, yV = 0, t = 0, last = performance.now();
  let drag = null, moved = false, mx = 0, my = 0, hovering = false;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitList = [frame, back, face, backFace, sleeve, clamp, ring];
  const hit = (e) => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObjects(hitList, false).length > 0; };
  const pivotPx = () => { v3.set(0, pivotY + y, 0).project(camera); const r = cv.getBoundingClientRect(); return { x: r.left + (v3.x * 0.5 + 0.5) * r.width, y: r.top + (0.5 - v3.y * 0.5) * r.height }; };
  cv.addEventListener("pointerdown", (e) => { if (e.button > 0 || !hit(e)) return; const P = pivotPx();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, lt: performance.now(), lth: th, off: Math.atan2(e.clientX - P.x, e.clientY - P.y) - th, r0: Math.hypot(e.clientX - P.x, e.clientY - P.y) };
    moved = false; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!drag) { const h = hit(e); if (h !== hovering) { hovering = h; cv.style.cursor = h ? "grab" : ""; } return; }
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) moved = true;
    const P = pivotPx(), now = performance.now(), dt = Math.max((now - drag.lt) / 1000, 1 / 240);
    const next = Math.max(-1.2, Math.min(1.2, Math.atan2(e.clientX - P.x, e.clientY - P.y) - drag.off));
    thV = thV * 0.5 + ((next - drag.lth) / dt) * 0.5; th = next; drag.lth = next;
    psV += ((e.clientX - drag.lx) / Math.max(r.width, 1)) * 26; drag.lx = e.clientX; drag.lt = now; // horizontal flicks turn the card
    const px2u = visH / r.height; y = Math.max(-0.25, Math.min(0.45, ((Math.hypot(e.clientX - P.x, e.clientY - P.y) - drag.r0) * px2u) * -0.6)); yV = 0;
  });
  const end = (e) => { if (!drag || e.pointerId !== drag.id) return; drag = null; cv.style.cursor = hovering ? "grab" : ""; thV = Math.max(-8, Math.min(8, thV));
    if (!moved) window.open(W.url, "_blank", "noopener"); };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("pointerleave", () => { if (!drag) { hovering = false; cv.style.cursor = ""; } mx *= 0.5; my *= 0.5; });

  let running = true, raf = 0;
  function frameLoop(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now; t += dt;
    const thPrev = thV;
    if (!drag) {
      const wind = reduced ? 0 : Math.sin(t * 0.7) * 0.012 + Math.sin(t * 1.9) * 0.006;
      thV += (-9.5 * Math.sin(th) - 1.7 * thV + wind * 9) * dt; th += thV * dt;
      yV += (-55 * y - 9.5 * yV) * dt; y += yV * dt;
    }
    const thA = (thV - thPrev) / Math.max(dt, 1e-3);
    phV += (-24 * ph - 3.2 * phV - 0.5 * thA * (drag ? 0.4 : 1)) * dt; ph += phV * dt; ph = Math.max(-0.7, Math.min(0.7, ph));
    // turn back to the nearest front-facing angle, with the pointer adding a little parallax
    const home = Math.round(ps / (Math.PI * 2)) * Math.PI * 2 + (reduced ? 0 : mx * 0.22 + Math.sin(t * 0.6) * 0.05);
    psV += (-7 * (ps - home) - 1.5 * psV) * dt; ps += psV * dt; psV *= Math.exp(-dt * 0.4);
    rig.position.y = pivotY + y; rig.rotation.z = th;
    hanger.rotation.set((reduced ? 0 : -my * 0.08) + phV * 0.02, ps, ph);
    buildStrap(L, -thV * 0.12, ps * 0.85);
    // shadow follows the card, offset down-right, softer when the card is far from the wall
    card.getWorldPosition(v3); shadow.position.set(v3.x + 0.12, v3.y - 0.16, -1.2); shadow.scale.set(cw * S * 1.9, ch * S * 1.5, 1); shadow.rotation.z = th + ph;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frameLoop);
  }
  raf = requestAnimationFrame(frameLoop);
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frameLoop); } });
  return { canvas: cv, setKind(k) { shadow.material.opacity = k === "light" ? 0.35 : 0.6; }, dispose() { running = false; renderer.dispose(); cv.remove(); } };
}
