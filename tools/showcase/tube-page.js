(async () => {
  const THREE = await import('three');
  const v = window.__beads.v3, scene = v.scene, renderer = v.renderer;
  window.__T = { THREE, bands: {} };
  const T = window.__T;
  // ---------- seeded random
  T.rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  // ---------- grab a band (closed ring) for a recipe
  T.grab = async (id) => {
    document.querySelector('.recipe[data-r="' + id + '"]').click();
    await new Promise((r) => setTimeout(r, 1300));
    const A = window.__beads;
    v.set({ shape: 'bangle', spin: false, form: false }); v.build(true);
    const meshes = v.group.children.filter((m) => m.isInstancedMesh).map((m) => m.clone());
    T.bands[id] = { meshes, Rc: v.L.Rc, Wmm: v.L.Wmm, D: v.L.D, name: A.doc.name };
    return { id, Rc: v.L.Rc, Wmm: v.L.Wmm, n: meshes.length };
  };
  // ---------- floors
  const mk = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  T.floors = {
    oak(rnd) {
      const c = mk(2048), x = c.getContext('2d'); const rows = 8, h = 2048 / rows;
      for (let r = 0; r < rows; r++) {
        let px = -rnd() * 900;
        while (px < 2048) {
          const w = 700 + rnd() * 700, hue = 27 + rnd() * 6, l = 42 + rnd() * 9, s = 40 + rnd() * 10;
          x.fillStyle = `hsl(${hue},${s}%,${l}%)`; x.fillRect(px, r * h, w, h);
          for (let k = 0; k < 46; k++) {
            const y0 = r * h + rnd() * h, amp = 1 + rnd() * 5, ph = rnd() * 6, fr = 0.004 + rnd() * 0.01;
            x.strokeStyle = `rgba(${90 + rnd() * 40},${55 + rnd() * 25},${20 + rnd() * 20},${0.05 + rnd() * 0.13})`; x.lineWidth = 0.6 + rnd() * 2.2;
            x.beginPath(); for (let t = 0; t <= w; t += 24) { const X = px + t, Y = y0 + Math.sin(t * fr + ph) * amp; t ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
          }
          x.fillStyle = 'rgba(50,30,12,0.55)'; x.fillRect(px, r * h, 3, h);
          px += w;
        }
        x.fillStyle = 'rgba(50,30,12,0.6)'; x.fillRect(0, r * h, 2048, 3);
      }
      return { canvas: c, horizon: '#8d6542', rough: 0.55 };
    },
    walnut(rnd) {
      const c = mk(2048), x = c.getContext('2d'); const rows = 6, h = 2048 / rows;
      for (let r = 0; r < rows; r++) {
        let px = -rnd() * 900;
        while (px < 2048) {
          const w = 900 + rnd() * 800, l = 17 + rnd() * 7;
          x.fillStyle = `hsl(${22 + rnd() * 6},${34 + rnd() * 10}%,${l}%)`; x.fillRect(px, r * h, w, h);
          for (let k = 0; k < 60; k++) {
            const y0 = r * h + rnd() * h, amp = 1 + rnd() * 6, ph = rnd() * 6, fr = 0.003 + rnd() * 0.008;
            x.strokeStyle = `rgba(${15 + rnd() * 30},${8 + rnd() * 16},${4 + rnd() * 10},${0.08 + rnd() * 0.2})`; x.lineWidth = 0.6 + rnd() * 2.4;
            x.beginPath(); for (let t = 0; t <= w; t += 24) { const X = px + t, Y = y0 + Math.sin(t * fr + ph) * amp; t ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
          }
          x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(px, r * h, 4, h); px += w;
        }
        x.fillStyle = 'rgba(0,0,0,0.65)'; x.fillRect(0, r * h, 2048, 4);
      }
      return { canvas: c, horizon: '#3a2a20', rough: 0.5 };
    },
    concrete(rnd) {
      const c = mk(1024), x = c.getContext('2d'); x.fillStyle = '#8f8d89'; x.fillRect(0, 0, 1024, 1024);
      for (let k = 0; k < 500; k++) { const X = rnd() * 1024, Y = rnd() * 1024, R = 20 + rnd() * 160, g = x.createRadialGradient(X, Y, 0, X, Y, R); const t = rnd() < 0.5 ? '255,255,255' : '40,40,40'; g.addColorStop(0, `rgba(${t},${0.03 + rnd() * 0.05})`); g.addColorStop(1, `rgba(${t},0)`); x.fillStyle = g; x.fillRect(X - R, Y - R, 2 * R, 2 * R); }
      const id = x.getImageData(0, 0, 1024, 1024), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(id, 0, 0);
      x.fillStyle = 'rgba(60,60,60,0.5)'; for (let k = 0; k < 2; k++) { x.fillRect(0, 512 * k, 1024, 2); x.fillRect(512 * k, 0, 2, 1024); }
      return { canvas: c, horizon: '#7a7874', rough: 0.85 };
    },
    tiles(rnd) {
      const c = mk(2048), x = c.getContext('2d'); const n = 8, s = 2048 / n;
      x.fillStyle = '#b9b2a4'; x.fillRect(0, 0, 2048, 2048);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const l = 76 + rnd() * 7; x.fillStyle = `hsl(${40 + rnd() * 6},${14 + rnd() * 8}%,${l}%)`; x.fillRect(i * s + 5, j * s + 5, s - 10, s - 10); const g = x.createLinearGradient(i * s, j * s, (i + 1) * s, (j + 1) * s); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.06)'); x.fillStyle = g; x.fillRect(i * s + 5, j * s + 5, s - 10, s - 10); }
      return { canvas: c, horizon: '#c9c2b4', rough: 0.3 };
    },
    linen(rnd) {
      const c = mk(1024), x = c.getContext('2d'); x.fillStyle = '#a9ae9b'; x.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 1024; i += 4) { x.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '70,80,60'},${0.05 + rnd() * 0.1})`; x.fillRect(i, 0, 2, 1024); x.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '70,80,60'},${0.05 + rnd() * 0.1})`; x.fillRect(0, i, 1024, 2); }
      return { canvas: c, horizon: '#a3a794', rough: 0.95 };
    },
  };
  // ---------- compose
  T.compose = (ids, o) => {
    if (T.root) { scene.remove(T.root); T.root.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.geometry.dispose(); }); }
    const rnd = T.rng(o.seed || 1);
    const root = (T.root = new THREE.Group());
    v.group.visible = false; v.ground.visible = false; v.marker.visible = false;
    const R0 = o.R0 || 31.4, gap = o.gap ?? 0.8, margin = o.margin ?? 6;
    const bands = ids.map((id) => T.bands[id]);
    const total = bands.reduce((a, b) => a + b.Wmm, 0) + gap * (bands.length - 1);
    const outer = R0 + 1.9;                       // bead outer radius (half bead diameter ~1.9 mm)
    const tube = new THREE.Group(); tube.position.y = outer;
    let x = -total / 2; const spans = [];
    bands.forEach((b, i) => {
      const s = R0 / b.Rc, piv = new THREE.Group(), g = new THREE.Group();
      for (const m of b.meshes) g.add(m.clone());
      g.scale.set(s, 1, s); g.rotation.y = rnd() * Math.PI * 2; piv.add(g);
      piv.rotation.z = -Math.PI / 2; piv.position.x = x + b.Wmm / 2; tube.add(piv);
      spans.push([x, x + b.Wmm]); x += b.Wmm + gap;
    });
    const len = total + 2 * margin;
    const coreMat = new THREE.MeshStandardMaterial({ color: o.core || '#cdb893', roughness: 0.9, side: THREE.DoubleSide });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(R0 - 1.5, R0 - 1.5, len, 96, 1, true), coreMat); core.rotation.z = Math.PI / 2; core.castShadow = core.receiveShadow = true; tube.add(core);
    for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.RingGeometry(R0 - 4, R0 - 1.5, 96), coreMat); ring.rotation.y = Math.PI / 2; ring.position.x = sx * len / 2; ring.castShadow = ring.receiveShadow = true; tube.add(ring); }
    root.add(tube);
    // floor
    const fl = T.floors[o.floor](T.rng((o.seed || 1) * 7 + 3));
    const tex = new THREE.CanvasTexture(fl.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 16;
    const rep = o.floor === 'concrete' || o.floor === 'linen' ? 5 : 4;
    tex.repeat.set(rep * 1.5, rep * 1.5);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ map: tex, roughness: fl.rough, metalness: 0 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
    scene.add(root);
    scene.background = new THREE.Color(fl.horizon);
    T.len = len; T.outer = outer; T.spans = spans; T.horizon = fl.horizon; T.total = total;
    // light
    const sz = Math.max(len, 160);
    const la = (o.light ?? 35) * Math.PI / 180;
    v.sun.position.set(Math.sin(la) * sz * 0.9, sz * 1.3, Math.cos(la) * sz * 0.9); v.sun.target.position.set(0, 0, 0);
    v.sun.intensity = o.sun ?? 2.5; scene.environmentIntensity = o.env ?? 0.55;
    const sh = v.sun.shadow.camera; sh.left = sh.bottom = -sz * 1.9; sh.right = sh.top = sz * 1.9; sh.near = 1; sh.far = sz * 8; sh.updateProjectionMatrix();
    if (v.sun.shadow.mapSize.x !== 4096) { v.sun.shadow.mapSize.set(4096, 4096); v.sun.shadow.map?.dispose(); v.sun.shadow.map = null; }
    v.sun.shadow.radius = 3; v.sun.shadow.bias = -0.0003;
    return { len, total };
  };
  // ---------- camera fit + render
  T.shot = (o) => {
    const { W, H, az, el, focus, fit = 0.9, outW, outH } = o;
    const cam = v.camera; renderer.setPixelRatio(1); renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = o.fov || 30; cam.near = 5; cam.far = 20000; cam.updateProjectionMatrix();
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    let x0 = -T.len / 2, x1 = T.len / 2;
    if (focus) { x0 = T.spans[focus[0]][0] - 3; x1 = T.spans[focus[1]][1] + 3; }
    const R = T.outer, cx = (x0 + x1) / 2;
    const target = new THREE.Vector3(cx, R * 0.7, 0), dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const pts = []; for (const X of [x0, x1]) for (const Y of [R - R, 2 * R]) for (const Z of [-R, R]) pts.push(new THREE.Vector3(X, Y, Z));
    let lo = 20, hi = 4000;
    for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; cam.position.copy(target).addScaledVector(dir, d); cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let m = 0; for (const p of pts) { const q = p.clone().project(cam); m = Math.max(m, Math.abs(q.x), Math.abs(q.y)); } if (m > fit) lo = d; else hi = d; }
    cam.position.copy(target).addScaledVector(dir, hi); cam.lookAt(target); v.controls.target.copy(target); cam.updateMatrixWorld();
    scene.fog = new THREE.Fog(new THREE.Color(T.horizon), hi * 1.6, hi * 5.5);
    renderer.render(scene, cam);
    const out = document.createElement('canvas'); out.width = outW; out.height = outH; const ctx = out.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(v.cv, 0, 0, outW, outH);
    return out.toDataURL('image/jpeg', 0.92);
  };
  return 'ok';
})()
