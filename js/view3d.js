// view3d.js: the bracelet in 3D with three.js. Beads are instanced, grouped by finish.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { luma } from './core.js';

const FINISH_MATS = () => ({
  glossy: new THREE.MeshPhysicalMaterial({ roughness: 0.2, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
  matte: new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0 }),
  metallic: new THREE.MeshStandardMaterial({ roughness: 0.27, metalness: 1 }),
  pearl: new THREE.MeshPhysicalMaterial({ roughness: 0.34, metalness: 0.05, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xffffff), iridescence: 0.55, iridescenceIOR: 1.45, clearcoat: 0.6 }),
  glass: new THREE.MeshPhysicalMaterial({ roughness: 0.05, metalness: 0, transparent: true, opacity: 0.6, clearcoat: 1, clearcoatRoughness: 0.03 }),
});

// A bead profile swept round its hole (the Y axis): rounded rectangle in (radius, height).
function beadGeometry(b, low) {
  const R = b.D / 2, hl = (b.L / 2) * 0.96, seed = b.shape === 'seed';
  const ri = R * (seed ? 0.36 : 0.5);
  const side = Math.min(hl, R - ri);
  const ro = seed ? side * 0.96 : side * 0.32, rin = side * 0.12;
  const n = low ? 2 : seed ? 5 : 3, pts = [];
  const arc = (cx, cy, rad, a0, a1) => { for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push(new THREE.Vector2(cx + rad * Math.cos(a), cy + rad * Math.sin(a))); } };
  arc(R - ro, -hl + ro, ro, -Math.PI / 2, 0);
  arc(R - ro, hl - ro, ro, 0, Math.PI / 2);
  arc(ri + rin, hl - rin, rin, Math.PI / 2, Math.PI);
  arc(ri + rin, -hl + rin, rin, Math.PI, (3 * Math.PI) / 2);
  pts.push(pts[0].clone());
  return new THREE.LatheGeometry(pts, low ? 9 : 16);
}

export class View3D {
  constructor(canvas, A) {
    this.A = A; this.cv = canvas;
    this.opts = { shape: 'cuff', wrist: 160, ends: 'ties', form: false, spin: false, paint: false };
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false }));
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    r.toneMapping = THREE.NeutralToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.95;
    this.camera = new THREE.PerspectiveCamera(32, 1, 1, 4000);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.09; this.controls.autoRotateSpeed = 1.4;
    this.sun = new THREE.DirectionalLight(0xffffff, 1.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target, new THREE.HemisphereLight(0xffffff, 0x8a8070, 0.35));
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.2 }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true;
    this.scene.add(this.ground);
    this.mats = FINISH_MATS();
    this.metal = new THREE.MeshStandardMaterial({ color: 0xd2d5d8, metalness: 1, roughness: 0.22 });
    this.cordMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.85 });
    this.formMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc4, roughness: 0.92 });
    this.group = new THREE.Group(); this.scene.add(this.group);
    // build progress: a ring around the bead being placed, unplaced beads faded or hidden
    this.prog = null;
    this.marker = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 10, 32), new THREE.MeshStandardMaterial({ color: 0x14b8ae, emissive: 0x0e958f, emissiveIntensity: 0.9, roughness: 0.35 }));
    this.marker.visible = false; this.scene.add(this.marker);
    this.meshes = []; this.geoKey = ''; this.frameKey = ''; this.dirty = true;
    this.ray = new THREE.Raycaster(); this.painting = false;
    this.bindPaint();
    const ro = (this.ro = new ResizeObserver(() => this.resize()));
    ro.observe(canvas.parentElement);
    this.visible = true;
    const io = (this.io = new IntersectionObserver((e) => { this.visible = e[0].isIntersecting; }));
    io.observe(canvas);
    this.controls.addEventListener('change', () => (this.dirty = true));
    const loop = () => {
      requestAnimationFrame(loop);
      if (!this.visible || document.hidden) return;
      const moved = this.controls.update();
      if (this.marker.visible) { const k = 1 + 0.12 * Math.sin(performance.now() / 160); this.marker.scale.setScalar(this.markerR * k); this.dirty = true; }
      if (moved || this.dirty || this.opts.spin) { this.dirty = false; this.renderer.render(this.scene, this.camera); }
    };
    loop();
  }

  resize() {
    const p = this.cv.parentElement, w = Math.max(1, p.clientWidth), h = Math.max(1, p.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  set(o) {
    const reframe = o.shape && o.shape !== this.opts.shape;
    Object.assign(this.opts, o);
    this.controls.autoRotate = !!this.opts.spin;
    const pm = this.opts.paint;
    this.controls.mouseButtons = { LEFT: pm ? null : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: pm ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN };
    this.controls.touches = { ONE: pm ? null : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
    this.cv.style.cursor = pm ? 'crosshair' : 'grab';
    this.build(reframe);
  }

  // Bead centre and hole direction for every cell.
  layout() {
    const A = this.A, G = A.G, b = G.bead, D = b.D, W = G.W, H = G.H, o = this.opts;
    const Wmm = G.width, Lmm = G.length, across = A.doc.stitch !== 'brick';
    const pos = new Float32Array(W * H * 3), quat = new Float32Array(W * H * 4);
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3();
    const flat = o.shape === 'flat' || (o.shape !== 'bangle' && Lmm < 30);
    let R = 0, pitch = 0;
    const wristR = o.wrist / (2 * Math.PI);
    if (!flat) {
      if (o.shape === 'bangle') R = Math.max(Lmm / (2 * Math.PI) - D / 2, 2);
      else if (o.shape === 'wrap') { R = wristR + 1.5; pitch = Wmm + 1.2; }
      else R = Math.max(wristR + 1.5, Lmm / (2 * Math.PI * 0.84) - D / 2);
    }
    const Rc = R + D / 2, turns = pitch ? Lmm / (2 * Math.PI * Rc) : 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const i = r * W + c, x = G.x0(c, r) + G.cw / 2, y = G.y0(c, r) + G.ch / 2;
      if (flat) {
        pos.set([y - Lmm / 2, D / 2, -(x - Wmm / 2)], i * 3);
        if (across) q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); else q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2);
      } else {
        const th = (y - Lmm / 2) / Rc;
        const yy = x - Wmm / 2 + (pitch ? (pitch * (th / (2 * Math.PI) + turns / 2)) - pitch * turns / 2 : 0);
        pos.set([Rc * Math.sin(th), yy, Rc * Math.cos(th)], i * 3);
        if (across) q.setFromAxisAngle(up, th);
        else { t.set(Math.cos(th), 0, -Math.sin(th)); q.setFromUnitVectors(up, t); }
      }
      quat.set([q.x, q.y, q.z, q.w], i * 4);
    }
    return { pos, quat, flat, R, Rc, pitch, turns, Wmm, Lmm, D };
  }

  build(reframe = false) {
    const A = this.A, G = A.G, cells = A.cells, doc = A.doc;
    if (!G || !cells) return;
    for (const m of this.group.children.slice()) { this.group.remove(m); if (m.isInstancedMesh) m.dispose(); else m.geometry?.dispose(); }
    const n = G.W * G.H, low = n > 7000;
    const gk = doc.bead + low;
    if (gk !== this.geoKey) { this.beadGeo?.dispose(); this.beadGeo = beadGeometry(G.bead, low); this.geoKey = gk; }
    const L = (this.L = this.layout());
    // group cells by finish
    const groups = {};
    for (let i = 0; i < n; i++) { const f = doc.palette[cells[i]]?.f || 'glossy'; (groups[f] ||= []).push(i); }
    const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), qq = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
    this.meshes = [];
    for (const [f, list] of Object.entries(groups)) {
      const mesh = new THREE.InstancedMesh(this.beadGeo, this.mats[f] || this.mats.glossy, list.length);
      mesh.castShadow = f !== 'glass'; mesh.receiveShadow = true;
      list.forEach((i, k) => {
        p.fromArray(L.pos, i * 3); qq.fromArray(L.quat, i * 4);
        m4.compose(p, qq, one); mesh.setMatrixAt(k, m4);
        mesh.setColorAt(k, col.set(doc.palette[cells[i]]?.c || '#ff00ff'));
      });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.userData.map = list;
      mesh.computeBoundingSphere();
      this.group.add(mesh); this.meshes.push(mesh);
    }
    if (this.prog) this.applyProgress();
    this.cordMat.color.set(luma(doc.palette[0]?.c || '#000') > 0.6 ? '#ece9e2' : '#1d1d1f');
    this.buildEnds(L);
    if (this.opts.form && !L.flat) {
      const wr = this.opts.wrist / (2 * Math.PI);
      const g = new THREE.CylinderGeometry(wr * 0.98, wr * 1.04, Math.max(L.Wmm * 3, 70), 48, 1, true);
      const m = new THREE.Mesh(g, this.formMat); m.scale.set(1.13, 1, 0.86); m.receiveShadow = true; m.castShadow = true;
      this.group.add(m);
    }
    // sit on the ground
    const box = new THREE.Box3().setFromObject(this.group);
    this.ground.position.y = box.min.y - 0.02;
    const key = [this.opts.shape, G.W, G.H, doc.stitch, doc.bead, this.opts.ends, this.opts.wrist].join();
    if (reframe || key !== this.frameKey) { this.frame(box, reframe || !this.frameKey); this.frameKey = key; }
    const sz = box.getSize(new THREE.Vector3()).length();
    const sh = this.sun.shadow.camera; sh.left = sh.bottom = -sz * 0.7; sh.right = sh.top = sz * 0.7; sh.near = 1; sh.far = sz * 6; sh.updateProjectionMatrix();
    this.sun.position.set(sz * 0.6, sz * 1.6, sz * 0.9); this.sun.target.position.set(0, box.min.y, 0);
    this.dirty = true;
  }

  frame(box, resetDir = true) {
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const rad = s.length() / 2;
    const dist = rad / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 0.72;
    const dir = resetDir ? (this.L?.flat ? new THREE.Vector3(0, 0.95, 0.62) : new THREE.Vector3(0.05, 0.62, 1)).normalize() : this.camera.position.clone().sub(this.controls.target).normalize();
    this.controls.target.copy(c);
    this.camera.position.copy(c).addScaledVector(dir, dist);
    this.camera.near = Math.max(0.5, dist / 100); this.camera.far = dist * 20; this.camera.updateProjectionMatrix();
    this.controls.update();
    this.dirty = true;
  }
  resetView() { this.frame(new THREE.Box3().setFromObject(this.group), true); }

  // Local frame at each end of the band: x out along the band, y out of its face, z across it.
  endFrames(L) {
    const out = [];
    for (const s of [-1, 1]) {
      const m = new THREE.Matrix4();
      if (L.flat) {
        const T = new THREE.Vector3(s, 0, 0), N = new THREE.Vector3(0, 1, 0), B = new THREE.Vector3().crossVectors(T, N);
        m.makeBasis(T, N, B).setPosition(s * L.Lmm / 2, L.D / 2, 0);
        out.push({ m, s, drop: 0 });
        continue;
      } else {
        const th = (s * L.Lmm / 2) / L.Rc;
        const yy = L.pitch ? L.pitch * (th / (2 * Math.PI)) : 0;
        const P = new THREE.Vector3(L.Rc * Math.sin(th), yy, L.Rc * Math.cos(th));
        const T = new THREE.Vector3(Math.cos(th), 0, -Math.sin(th)).multiplyScalar(s);
        const N = new THREE.Vector3(Math.sin(th), 0, Math.cos(th));
        const B = new THREE.Vector3().crossVectors(T, N);
        m.makeBasis(T, N, B).setPosition(P);
        const floor = -L.Wmm / 2 - L.D / 2 - (L.pitch ? (L.pitch * L.turns) / 2 : 0);
        out.push({ m, s, drop: Math.max(0, P.y - floor - 0.45) });
      }
    }
    return out;
  }

  buildEnds(L) {
    const ends = this.opts.ends;
    if (ends === 'none' || this.opts.shape === 'bangle') return;
    const W = L.Wmm, D = L.D;
    for (const { m, s, drop } of this.endFrames(L)) {
      const g = new THREE.Group();
      g.applyMatrix4(m);
      if (ends === 'clasp') {
        const cap = new THREE.Mesh(new RoundedBoxGeometry(3, D * 1.25, W + 0.8, 2, 0.4), this.metal);
        cap.position.x = 1.6; cap.castShadow = true; g.add(cap);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.32, 10, 24), this.metal);
        ring.position.x = 4.4; ring.rotation.x = Math.PI / 2; ring.castShadow = true; g.add(ring);
        if (s > 0) {
          const lob = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.55, 12, 32, Math.PI * 1.7), this.metal);
          lob.position.x = 8.2; lob.rotation.z = Math.PI * 0.15; lob.castShadow = true; g.add(lob);
        } else {
          for (let k = 0; k < 5; k++) {
            const link = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.3, 8, 20), this.metal);
            link.scale.set(1.35, 1, 1); link.position.x = 7 + k * 2.8; link.rotation.x = k % 2 ? 0 : Math.PI / 2; link.castShadow = true; g.add(link);
          }
        }
      } else {
        // loom ties: a few warp threads gathered into two cords with a sliding knot
        const lie = L.flat;
        for (const side of [-1, 1]) {
          const pts = lie
            ? [[0, 0, side * W * 0.18], [5, -0.1, side * W * 0.12], [22, -D / 2 + 0.5, side * 1.6], [42, -D / 2 + 0.45, side * 3.5], [62, -D / 2 + 0.45, side * 6]]
            : [[0, 0, side * W * 0.18], [6, 0.4, side * W * 0.1], [15, 0.9, s * Math.min(2, drop) + side * 0.8], [24, 0.6, s * Math.min(drop * 0.6, 8) + side * 1.6], [34, -1, s * drop + side * 2.4], [46, -2, s * drop + side * 3]];
          const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.42, 6), this.cordMat);
          tube.castShadow = true; g.add(tube);
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), this.cordMat);
          tip.position.copy(curve.getPoint(1)); g.add(tip);
        }
        if (s > 0) {
          const knot = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 5, 12), this.cordMat);
          const at = lie ? new THREE.Vector3(18, -D / 2 + 0.9, 0) : new THREE.Vector3(13, 0.9, s * Math.min(1.6, drop));
          knot.position.copy(at); knot.rotation.z = Math.PI / 2; knot.castShadow = true; g.add(knot);
        }
      }
      this.group.add(g);
    }
  }

  // ---------- painting on the model ----------
  bindPaint() {
    const cv = this.cv;
    const cellAt = (e) => {
      const r = cv.getBoundingClientRect();
      const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(v, this.camera);
      const hit = this.ray.intersectObjects(this.meshes, false)[0];
      return hit && hit.instanceId != null ? hit.object.userData.map[hit.instanceId] : -1;
    };
    cv.addEventListener('pointerdown', (e) => {
      if (!this.opts.paint || e.button !== 0 || !e.isPrimary) return;
      const i = cellAt(e);
      if (i < 0) return;
      this.painting = true; this.A.strokeBegin(); this.A.paint([i], this.A.prim);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!this.painting) return;
      const i = cellAt(e);
      if (i >= 0) this.A.paint([i], this.A.prim);
    });
    const end = () => { if (this.painting) { this.painting = false; this.A.strokeEnd('Paint in 3D'); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }

  // Fast path while painting: recolour instances without rebuilding.
  recolor(changed) {
    const doc = this.A.doc, cells = this.A.cells, col = new THREE.Color();
    let needRebuild = false;
    for (const mesh of this.meshes) {
      const map = mesh.userData.map;
      const f = Object.entries(this.mats).find(([, m]) => m === mesh.material)?.[0];
      map.forEach((i, k) => {
        if (changed && !changed.has(i)) return;
        const pe = doc.palette[cells[i]];
        if ((pe?.f || 'glossy') !== f) needRebuild = true;
        mesh.setColorAt(k, col.set(pe?.c || '#ff00ff'));
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    if (needRebuild) this.build(); else { if (this.prog) this.applyProgress(); this.dirty = true; }
  }

  // p = { done: Uint8Array (1 = already strung), cur: cell index, hide: bool } or null to show everything.
  setProgress(p) {
    const had = !!this.prog;
    this.prog = p;
    if (p || had) this.applyProgress();
  }
  applyProgress() {
    const A = this.A, doc = A.doc, cells = A.cells, L = this.L, p = this.prog;
    if (!L || !cells) return;
    const col = new THREE.Color(), ghost = new THREE.Color(0xc9c4ba), m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(1e-4, 1e-4, 1e-4);
    for (const mesh of this.meshes) {
      mesh.userData.map.forEach((i, k) => {
        const placed = !p || p.done[i];
        col.set(doc.palette[cells[i]]?.c || '#ff00ff');
        if (!placed && !p.hide) col.lerp(ghost, 0.84);
        mesh.setColorAt(k, col);
        pos.fromArray(L.pos, i * 3); q.fromArray(L.quat, i * 4);
        m4.compose(pos, q, placed || !p.hide ? one : zero); mesh.setMatrixAt(k, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    const cur = p?.cur ?? -1;
    this.marker.visible = cur >= 0 && cur < cells.length;
    if (this.marker.visible) {
      pos.fromArray(L.pos, cur * 3); q.fromArray(L.quat, cur * 4);
      // the torus lies in its XY plane; turn it so it circles the bead's hole (local Y)
      this.marker.position.copy(pos);
      this.marker.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
      this.markerR = L.D * 0.68;
      this.marker.scale.setScalar(this.markerR);
    }
    this.dirty = true;
  }

  snapshot() {
    this.renderer.render(this.scene, this.camera);
    return new Promise((res) => this.cv.toBlob(res, 'image/png'));
  }
}
