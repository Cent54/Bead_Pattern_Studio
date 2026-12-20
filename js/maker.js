// maker.js: "Make it" mode. Walks through the pattern one bead (or colour group, or row) at a time
// in real stitching order, with a big current bead, a moving chart, the bracelet growing in 3D,
// optional read-aloud and clicks, auto-advance, and progress saved per design.
import { passes, luma, clamp } from './core.js';

const KEY = 'bps:make';
const STEP = { bead: 'One bead', run: 'Colour group', row: 'Whole row' };

export class Maker {
  constructor(A, api) {
    this.A = A; this.api = api;
    this.opts = Object.assign({ step: 'bead', voice: false, sound: true, pauseRow: true, speed: 2, start: 'first', flip: false, hide: false }, api.store.get(KEY + ':opts') || {});
    this.open = false; this.idx = 0; this.playing = false;
    this.el = document.createElement('div');
    this.el.id = 'maker'; this.el.className = 'maker'; this.el.hidden = true;
    this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true'); this.el.setAttribute('aria-label', 'Bead by bead');
    this.el.innerHTML = `
      <div class="mk-top">
        <button class="btn" id="mkClose" title="Esc">← Back to the design</button>
        <div class="mk-title"><b id="mkName"></b><small id="mkSub"></small></div>
        <div class="mk-stats" id="mkStats" aria-live="off"></div>
      </div>
      <div class="mk-prog" aria-hidden="true"><span id="mkBar"></span></div>
      <canvas id="mkStrip" class="mk-strip" aria-label="The whole bracelet. Click to jump to a row."></canvas>
      <div class="mk-body">
        <section class="mk-chart" aria-label="Chart around the current bead"><canvas id="mkChart"></canvas><div class="mk-note" id="mkNote"></div></section>
        <section class="mk-side">
          <div class="mk-now" id="mkNow" role="button" tabindex="0" aria-live="polite">
            <div class="mk-bead" id="mkBead"><span id="mkSym"></span></div>
            <div class="mk-info">
              <div class="mk-where" id="mkWhere"></div>
              <div class="mk-cname" id="mkCname"></div>
              <div class="mk-run" id="mkRun"></div>
            </div>
          </div>
          <div class="mk-next" id="mkNext" aria-label="Coming next"></div>
          <div class="mk-ctl">
            <button class="btn" id="mkBack" title="Left arrow or Backspace">◀ Back</button>
            <button class="btn acc mk-go" id="mkGo" title="Space, Enter or right arrow">Next bead ▶</button>
          </div>
          <div class="mk-ctl2">
            <button class="btn sm" id="mkRow" title="R">Skip to next row</button>
            <button class="btn sm" id="mkPlay" title="P" aria-pressed="false">▶ Auto</button>
            <label class="pr mk-speed"><span>Pace</span><input type="range" id="mkSpeed" min="0.6" max="6" step="0.2"><output id="mkSpeedOut"></output></label>
          </div>
          <div class="mk-3d" id="mk3d"></div>
          <details class="mk-opts"><summary>Options</summary>
            <div class="field"><span>Each step is</span><div class="seg" id="mkStep" role="radiogroup" aria-label="Step size">${Object.entries(STEP).map(([k, n]) => `<button data-mstep="${k}" role="radio">${n}</button>`).join('')}</div></div>
            <div class="chips">
              <label class="chip"><input type="checkbox" id="mkVoice"> Read colours aloud</label>
              <label class="chip"><input type="checkbox" id="mkSound"> Click sounds</label>
              <label class="chip"><input type="checkbox" id="mkPause"> Pause auto at row ends</label>
              <label class="chip"><input type="checkbox" id="mkFlip"> Rows from the other side</label>
              <label class="chip" id="mkMidWrap"><input type="checkbox" id="mkMid"> Start in the middle</label>
              <label class="chip"><input type="checkbox" id="mkHide"> Hide unmade beads in 3D</label>
            </div>
            <div class="btnrow"><label class="mk-jump">Go to row <input type="number" id="mkJump" min="1"></label><button class="btn sm" id="mkJumpGo">Go</button><button class="btn sm" id="mkReset">Start over</button></div>
            <p class="hint">Keys: Space or → next · ← back · R next row · P auto · Esc close. A foot pedal that sends Page Down works too.</p>
          </details>
        </section>
      </div>
      <canvas class="mk-fx" id="mkFx" aria-hidden="true"></canvas>`;
    document.body.append(this.el);
    const $ = (id) => this.el.querySelector('#' + id);
    this.$ = $;
    $('mkClose').onclick = () => this.close();
    $('mkGo').onclick = () => { this.userStep(1); };
    $('mkBack').onclick = () => this.userStep(-1);
    $('mkNow').onclick = () => this.userStep(1);
    $('mkNow').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); this.userStep(1); } });
    $('mkRow').onclick = () => { this.stopPlay(); this.go(this.passEnd(this.idx), true); };
    $('mkPlay').onclick = () => (this.playing ? this.stopPlay() : this.startPlay());
    $('mkSpeed').oninput = (e) => { this.opts.speed = +e.target.value; this.saveOpts(); this.updSpeed(); };
    $('mkStep').onclick = (e) => { const b = e.target.closest('[data-mstep]'); if (b) { this.opts.step = b.dataset.mstep; this.saveOpts(); this.render(); } };
    const chk = (id, k, after) => { $(id).onchange = (e) => { this.opts[k] = e.target.checked; this.saveOpts(); after?.(); this.render(); }; };
    chk('mkVoice', 'voice', () => { if (this.opts.voice) this.say(this.sayText(true)); else speechSynthesis?.cancel?.(); });
    chk('mkSound', 'sound');
    chk('mkPause', 'pauseRow');
    chk('mkHide', 'hide', () => this.push3d());
    chk('mkFlip', 'flip', () => this.rebuild(true));
    chk('mkMid', 'start', () => { this.opts.start = $('mkMid').checked ? 'middle' : 'first'; this.saveOpts(); this.rebuild(true); });
    $('mkJumpGo').onclick = () => this.jumpRow(+$('mkJump').value);
    $('mkJump').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.jumpRow(+e.target.value); });
    $('mkReset').onclick = (e) => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Really start over?'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Start over'; }, 3000); return; }
      delete b.dataset.sure; b.textContent = 'Start over';
      this.active = 0; this.go(0, true);
    };
    this.strip = $('mkStrip'); this.chart = $('mkChart'); this.fx = $('mkFx');
    this.strip.addEventListener('click', (e) => this.stripJump(e));
    this.onKey = (e) => this.key(e);
    // Space on a focused button would also click it on key up; the step already happened on key down.
    this.onKeyUp = (e) => { if (this.open && e.key === ' ' && e.target.tagName === 'BUTTON') e.preventDefault(); };
    this.ro = new ResizeObserver(() => { if (this.open) { this.drawStrip(); this.drawChart(); } });
    this.ro.observe(this.chart.parentElement); this.ro.observe(this.strip);
  }

  // ---------- order ----------
  rebuild(keepCell) {
    const A = this.A, d = A.doc;
    const cell = keepCell && this.order ? this.order[Math.min(this.idx, this.order.length - 1)] : -1;
    let P = passes(d).map((p, k) => ({ ...p, orig: k, cells: p.cells.slice() }));
    this.midAt = -1;
    if (this.opts.start === 'middle' && d.stitch === 'loom' && P.length > 2) {
      const m = Math.floor(P.length / 2);
      P = [...P.slice(m), ...P.slice(0, m).reverse()];
      this.midAt = P.length - m;
    }
    if (this.opts.flip) P.forEach((p) => { p.cells.reverse(); p.dir = -p.dir; });
    this.P = P;
    const order = [], passOf = [], start = [];
    P.forEach((p, k) => { start.push(order.length); for (const i of p.cells) { order.push(i); passOf.push(k); } });
    this.order = order; this.passOf = Int32Array.from(passOf); this.passStart = start;
    this.cellPos = new Int32Array(A.G.n).fill(-1);
    order.forEach((i, k) => (this.cellPos[i] = k));
    this.N = order.length;
    this.done = new Uint8Array(A.G.n);
    if (cell >= 0 && this.cellPos[cell] >= 0) this.idx = this.cellPos[cell];
    this.idx = clamp(this.idx, 0, this.N);
    for (let k = 0; k < this.idx; k++) this.done[order[k]] = 1;
  }
  saveKey() { const d = this.A.doc; return `${d.name}|${d.w}x${d.h}|${d.stitch}`; }
  saveOpts() { this.api.store.set(KEY + ':opts', this.opts); }
  saveProgress() {
    const all = this.api.store.get(KEY) || {};
    all[this.saveKey()] = { i: this.idx, t: Math.round(this.active || 0), s: this.opts.start, f: this.opts.flip };
    const keys = Object.keys(all);
    if (keys.length > 40) delete all[keys[0]];
    this.api.store.set(KEY, all);
  }
  passEnd(i) { const k = this.passOf[Math.min(i, this.N - 1)]; return k + 1 < this.passStart.length ? this.passStart[k + 1] : this.N; }
  runAt(i) {
    // the same-colour run containing order position i, inside one pass
    const o = this.order, cells = this.A.cells, k = this.passOf[i], col = cells[o[i]];
    let a = i, b = i + 1;
    while (a > 0 && this.passOf[a - 1] === k && cells[o[a - 1]] === col) a--;
    while (b < this.N && this.passOf[b] === k && cells[o[b]] === col) b++;
    return { a, b, col };
  }
  nextIdx(dir) {
    const i = this.idx;
    if (dir > 0) {
      if (i >= this.N) return i;
      if (this.opts.step === 'run') return this.runAt(i).b;
      if (this.opts.step === 'row') return this.passEnd(i);
      return i + 1;
    }
    if (i <= 0) return 0;
    if (this.opts.step === 'run') return this.runAt(i - 1).a;
    if (this.opts.step === 'row') { const k = this.passOf[i - 1]; return this.passStart[k]; }
    return i - 1;
  }

  // ---------- open / close ----------
  show() {
    const A = this.A;
    if (A.view3.paint) this.api.paintOff();
    this.idx = 0;
    const saved = (this.api.store.get(KEY) || {})[this.saveKey()];
    if (saved) { if (saved.s) this.opts.start = saved.s; if (saved.f != null) this.opts.flip = saved.f; }
    this.order = null;
    this.rebuild(false);
    if (saved) { this.idx = clamp(saved.i | 0, 0, this.N); this.active = saved.t || 0; for (let k = 0; k < this.idx; k++) this.done[this.order[k]] = 1; } else this.active = 0;
    this.open = true; A.makerOpen = true;
    this.el.hidden = false;
    document.documentElement.classList.add('making');
    this.lastStep = performance.now();
    // borrow the 3D view
    const v = document.querySelector('.v3d');
    if (v) { this.v3home = [v.parentElement, v.nextSibling]; this.$('mk3d').append(v); }
    addEventListener('keydown', this.onKey, true);
    addEventListener('keyup', this.onKeyUp, true);
    try { navigator.wakeLock?.request('screen').then((l) => (this.wake = l)).catch(() => {}); } catch { /* not allowed here */ }
    this.syncControls();
    this.render(true);
    this.$('mkGo').focus({ preventScroll: true });
    this.anim();
    if (this.opts.voice) this.say(this.sayText(true));
  }
  close() {
    if (!this.open) return;
    this.stopPlay();
    this.open = false; this.A.makerOpen = false;
    this.saveProgress();
    this.el.hidden = true;
    document.documentElement.classList.remove('making');
    removeEventListener('keydown', this.onKey, true);
    removeEventListener('keyup', this.onKeyUp, true);
    if (this.v3home) { const [p, n] = this.v3home; p.insertBefore(document.querySelector('.v3d'), n); this.v3home = null; }
    this.A.v3?.setProgress(null);
    this.wake?.release?.().catch?.(() => {}); this.wake = null;
    try { speechSynthesis?.cancel(); } catch { /* none */ }
    cancelAnimationFrame(this.raf);
    this.api.closed();
  }
  syncControls() {
    const $ = this.$, o = this.opts, d = this.A.doc;
    $('mkVoice').checked = o.voice; $('mkSound').checked = o.sound; $('mkPause').checked = o.pauseRow; $('mkFlip').checked = o.flip; $('mkHide').checked = o.hide;
    $('mkMid').checked = o.start === 'middle'; $('mkMidWrap').hidden = d.stitch !== 'loom';
    $('mkVoice').closest('.chip').hidden = !('speechSynthesis' in window);
    $('mkSpeed').value = o.speed; this.updSpeed();
    $('mkJump').max = this.rowCount();
  }
  updSpeed() { this.$('mkSpeedOut').textContent = this.opts.speed.toFixed(1) + ' s'; }
  rowCount() { return this.A.doc.stitch === 'peyote' ? this.A.doc.h * 2 : this.A.doc.h; }

  // ---------- stepping ----------
  userStep(dir) { this.stopPlay(); this.step(dir); }
  step(dir) {
    const to = this.nextIdx(dir);
    if (to === this.idx) { if (dir > 0 && this.idx >= this.N) this.celebrate(true); return; }
    this.go(to, false, dir);
  }
  go(to, jump, dir = 1) {
    to = clamp(to, 0, this.N);
    const from = this.idx, now = performance.now();
    const dt = now - (this.lastStep || now);
    if (!jump && dir > 0 && dt < 90000) this.active = (this.active || 0) + dt;
    this.lastStep = now;
    const passBefore = from < this.N ? this.passOf[from] : -1;
    if (to > from) for (let k = from; k < to; k++) this.done[this.order[k]] = 1;
    else for (let k = to; k < from; k++) this.done[this.order[k]] = 0;
    this.idx = to;
    const passNow = to < this.N ? this.passOf[to] : -1;
    const newRow = passNow !== passBefore;
    if (!jump) {
      if (to >= this.N) { this.sound('done'); this.celebrate(true); }
      else if (newRow && dir > 0) { this.sound('row'); this.flashRow = performance.now(); }
      else this.sound('tick');
    }
    if (newRow && passNow >= 0) this.api.onPass(this.P[passNow].orig);
    this.saveProgress();
    this.render(newRow || jump);
    if (this.opts.voice && (dir > 0 || jump)) this.say(this.sayText(newRow || jump));
    return newRow;
  }
  jumpRow(n) {
    if (!n) return;
    // rows are numbered like the word chart labels
    const k = this.P.findIndex((p) => p.label === 'Row ' + n || (n <= 2 && p.label.startsWith('Rows 1')));
    if (k < 0) return this.api.toast('There is no row ' + n);
    this.stopPlay(); this.go(this.passStart[k], true);
  }
  stripJump(e) {
    const r = this.strip.getBoundingClientRect(), G = this.A.G;
    const row = clamp(Math.floor(((e.clientX - r.left) / r.width) * G.H), 0, G.H - 1);
    let best = -1;
    for (let c = 0; c < G.W; c++) { const p = this.cellPos[row * G.W + c]; if (p >= 0 && (best < 0 || p < best)) best = p; }
    if (best < 0) return;
    this.stopPlay(); this.go(this.passStart[this.passOf[best]], true);
  }
  startPlay() {
    if (this.idx >= this.N) return;
    this.playing = true; this.$('mkPlay').setAttribute('aria-pressed', 'true'); this.$('mkPlay').textContent = '❚❚ Pause';
    this.ensureAudio();
    const tick = () => {
      if (!this.playing) return;
      if (this.idx >= this.N) return this.stopPlay();
      const span = this.opts.step === 'bead' ? 1 : this.nextIdx(1) - this.idx;
      this.playT = setTimeout(() => {
        if (!this.playing) return;
        const newRow = this.go(this.nextIdx(1), false, 1);
        if (newRow && this.opts.pauseRow) { this.stopPlay(); this.api.toast('Row done. Press ▶ Auto to carry on.'); return; }
        tick();
      }, this.opts.speed * 1000 * Math.max(1, Math.min(span, 6)) * (this.opts.step === 'bead' ? 1 : 0.6));
    };
    tick();
  }
  stopPlay() {
    clearTimeout(this.playT); this.playing = false;
    const b = this.$('mkPlay'); b.setAttribute('aria-pressed', 'false'); b.textContent = '▶ Auto';
  }
  key(e) {
    if (!this.open) return;
    const t = e.target;
    if (/^(INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(t.tagName)) { if (e.key === 'Escape') this.close(); return; }
    const k = e.key;
    let used = true;
    if (k === ' ' || k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || (k === 'Enter' && t.tagName !== 'BUTTON')) this.userStep(1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') this.userStep(-1);
    else if (k === 'r' || k === 'R' || k === 'End') { this.stopPlay(); this.go(this.passEnd(this.idx), true); }
    else if (k === 'p' || k === 'P') this.playing ? this.stopPlay() : this.startPlay();
    else if (k === 'Escape') this.close();
    else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  }

  // ---------- feedback ----------
  ensureAudio() {
    if (this.ac || !this.opts.sound) return;
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ac = null; }
  }
  sound(kind) {
    if (!this.opts.sound) return;
    this.ensureAudio();
    const ac = this.ac;
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    const note = (f, t0, dur, vol) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, ac.currentTime + t0); g.gain.linearRampToValueAtTime(vol, ac.currentTime + t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + dur);
      o.connect(g).connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + 0.02);
    };
    if (kind === 'tick') note(1350, 0, 0.05, 0.05);
    else if (kind === 'row') { note(784, 0, 0.16, 0.07); note(1175, 0.09, 0.22, 0.07); }
    else if (kind === 'done') [523, 659, 784, 1047].forEach((f, k) => note(f, k * 0.11, 0.35, 0.08));
  }
  say(text) {
    if (!text || !('speechSynthesis' in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1.05; speechSynthesis.speak(u); } catch { /* no voice */ }
  }
  sayText(withRow) {
    if (this.idx >= this.N) return 'All done. Well done!';
    const pal = this.A.doc.palette, p = this.P[this.passOf[this.idx]];
    let t = withRow ? p.label + '. ' : '';
    if (this.opts.step === 'row') t += this.runsFrom(this.passStart[this.passOf[this.idx]], this.passEnd(this.idx)).map((r) => `${r.n} ${pal[r.k].n}`).join(', ');
    else if (this.opts.step === 'run') { const r = this.runAt(this.idx); t += `${r.b - this.idx} ${pal[r.col].n}`; }
    else t += pal[this.A.cells[this.order[this.idx]]].n;
    return t;
  }
  runsFrom(a, b) {
    const out = [], cells = this.A.cells;
    for (let k = a; k < b; k++) { const c = cells[this.order[k]]; if (out.length && out[out.length - 1].k === c) out[out.length - 1].n++; else out.push({ k: c, n: 1 }); }
    return out;
  }

  // ---------- drawing ----------
  render(big) {
    if (!this.open) return;
    const A = this.A, d = A.doc, pal = d.palette, $ = this.$, esc = this.api.esc, SY = this.api.SYMBOLS;
    const i = this.idx, N = this.N, doneAll = i >= N;
    $('mkName').textContent = d.name;
    $('mkSub').textContent = `${d.w} × ${d.h} · ${{ loom: 'Loom', peyote: 'Peyote', brick: 'Brick stitch' }[d.stitch]} · ${A.G.bead.name}`;
    $('mkBar').style.width = ((i / Math.max(1, N)) * 100).toFixed(2) + '%';
    const mins = (this.active || 0) / 60000, pace = mins > 0.3 ? i / mins : 0;
    const left = pace ? (N - i) / pace : 0;
    const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.max(1, Math.round(m))} min`);
    $('mkStats').innerHTML = `<span><b>${i.toLocaleString()}</b> of ${N.toLocaleString()} beads</span><span><b>${Math.floor((i / Math.max(1, N)) * 100)}%</b> done</span>${mins >= 1 ? `<span>${fmtMin(mins)} beading</span>` : ''}${pace ? `<span>about ${fmtMin(left)} to go</span>` : ''}`;
    const stepName = { bead: 'Next bead ▶', run: 'Got them, next ▶', row: 'Row done, next ▶' }[this.opts.step];
    $('mkGo').textContent = doneAll ? 'Finished ✓' : stepName;
    $('mkGo').disabled = doneAll; $('mkRow').disabled = doneAll; $('mkBack').disabled = i <= 0; $('mkPlay').disabled = doneAll;
    this.el.querySelectorAll('#mkStep button').forEach((b) => b.setAttribute('aria-checked', b.dataset.mstep === this.opts.step));
    if (doneAll) {
      $('mkBead').style.cssText = '--c:var(--gold)'; $('mkSym').textContent = '✓';
      $('mkWhere').textContent = `All ${this.P.length} ${d.stitch === 'peyote' ? 'passes' : 'rows'} done`;
      $('mkCname').textContent = 'Bracelet finished!';
      $('mkRun').textContent = d.stitch === 'loom' ? 'Weave in the warp ends, then add the ties or clasp.' : 'Weave in the thread ends, then add the clasp or zip the ends together.';
      $('mkNext').innerHTML = '';
      $('mkNote').textContent = '';
    } else {
      const cell = this.order[i], k = A.cells[cell], p = pal[k], pk = this.passOf[i], pass = this.P[pk];
      const j = i - this.passStart[pk], n = pass.cells.length, c = cell % d.w;
      const run = this.runAt(i);
      $('mkBead').style.cssText = `--c:${p.c};--t:${luma(p.c) > 0.55 ? '#000' : '#fff'}`;
      $('mkBead').dataset.f = p.f;
      $('mkSym').textContent = SY[k];
      const rowWord = d.stitch === 'peyote' ? pass.label : pass.label;
      $('mkWhere').innerHTML = `<b>${esc(rowWord)}</b> of ${this.rowCount()} · bead ${j + 1} of ${n} · column ${c + 1}`;
      $('mkCname').textContent = p.n;
      const inRun = run.b - run.a, pos = i - run.a + 1, more = run.b - i;
      if (this.opts.step === 'row') $('mkRun').innerHTML = 'This row: ' + this.runsFrom(this.passStart[pk], this.passEnd(i)).map((r) => `<span class="mk-chip" style="--c:${pal[r.k].c}">${r.n} × ${esc(SY[r.k])}</span>`).join(' ');
      else if (this.opts.step === 'run') $('mkRun').textContent = more > 1 ? `Pick up ${more} of these` : 'Pick up 1 of these';
      else $('mkRun').textContent = inRun > 1 ? `${pos} of ${inRun} in a row of this colour${more > 1 ? ` · ${more - 1} more after this` : ' · last one'}` : 'Just one of this colour';
      // coming next, grouped into colour runs, with row breaks
      const out = [];
      let q = this.opts.step === 'bead' ? i + 1 : this.nextIdx(1), shown = 0;
      while (q < N && shown < 7) {
        const r = this.runAt(q), pr = this.passOf[q];
        if (q === this.passStart[pr] && q > i) out.push(`<span class="mk-break">${esc(this.P[pr].label)}</span>`);
        const cnt = r.b - q;
        out.push(`<span class="mk-chip" style="--c:${pal[r.col].c}" title="${esc(pal[r.col].n)}">${cnt > 1 ? cnt + ' × ' : ''}${esc(pal[r.col].n)}</span>`);
        q = r.b; shown++;
      }
      $('mkNext').innerHTML = out.length ? '<small>Then</small>' + out.join('') : '<small>That is the last one</small>';
      $('mkNote').textContent = this.tip(pk, j);
      if (big) { const el = $('mkNow'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    }
    this.drawStrip(); this.drawChart(); this.push3d();
  }
  tip(pk, j) {
    const d = this.A.doc, pass = this.P[pk], n = pass.cells.length;
    if (this.midAt >= 0 && pk === this.midAt && j === 0) return 'First half done. Turn the loom round and weave from the middle to the other end.';
    if (d.stitch === 'loom') return j === 0 ? `Pick up all ${n} beads of this row on the needle, push them up between the warp threads, then pass back through above the warps.` : 'Keep picking up beads for this row in order.';
    if (d.stitch === 'peyote') {
      if (pass.label.startsWith('Rows 1')) return `String all ${n} beads. They settle into rows 1 and 2 when you work row 3.`;
      return 'Pick up one bead, skip a bead, and go through the next bead that sticks up.';
    }
    if (j === 0) return pk === 0 ? 'Make the first row as a ladder of beads.' : 'Turn and start the new row; pick up two beads for the first stitch.';
    return 'Pick up one bead and loop under the thread bridge of the row before.';
  }
  push3d() {
    const v3 = this.A.v3;
    if (!v3 || !this.open) return;
    v3.setProgress({ done: this.done, cur: this.idx < this.N ? this.order[this.idx] : -1, hide: this.opts.hide });
  }
  sizeCanvas(cv) {
    const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    return [cv.getContext('2d'), w, h, d];
  }
  drawStrip() {
    const A = this.A, G = A.G, cv = this.strip;
    const [g, w, h, dpr] = this.sizeCanvas(cv);
    if (!w || !h) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const sx = w / G.length, sy = h / G.width, pal = A.doc.palette;
    for (let r = 0; r < G.H; r++) for (let c = 0; c < G.W; c++) {
      const i = r * G.W + c;
      g.globalAlpha = this.done[i] ? 1 : 0.28;
      g.fillStyle = pal[A.cells[i]]?.c || '#888';
      g.fillRect(G.y0(c, r) * sx, (G.width - G.x0(c, r) - G.cw) * sy, G.ch * sx + 0.6, G.cw * sy + 0.6);
    }
    g.globalAlpha = 1;
    if (this.idx < this.N) {
      const cell = this.order[this.idx], r = (cell / G.W) | 0, x = (r + 0.5) * G.ch * sx;
      g.fillStyle = A.theme.accent; g.fillRect(x - 1.5, 0, 3, h);
    }
  }
  drawChart() {
    const A = this.A, G = A.G, cv = this.chart, pal = A.doc.palette;
    const [g, w, h, dpr] = this.sizeCanvas(cv);
    if (!w || !h) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const left = 54;
    let z = Math.min((w - left - 20) / G.width, 46 / Math.min(G.cw, G.ch));
    z = Math.max(z, 10 / Math.min(G.cw, G.ch));
    const cur = this.idx < this.N ? this.order[this.idx] : this.order[this.N - 1];
    const cc = cur % G.W, cr = (cur / G.W) | 0;
    const curX = G.x0(cc, cr) + G.cw / 2, curY = G.y0(cc, cr) + G.ch / 2;
    let ox = left + (w - left - G.width * z) / 2;
    if (G.width * z > w - left - 20) ox = clamp(left + (w - left) / 2 - curX * z, w - 20 - G.width * z, left);
    const oy = h * 0.45 - curY * z;
    const r0 = Math.max(0, Math.floor(-oy / (G.ch * z)) - 2), r1 = Math.min(G.H, Math.ceil((h - oy) / (G.ch * z)) + 2);
    const pk = this.idx < this.N ? this.passOf[this.idx] : -1;
    const gap = Math.max(0.6, z * 0.09), rad = Math.min(G.cw, G.ch) * z * 0.22;
    const ink = A.theme.ink, muted = A.theme.muted;
    for (let r = r0; r < r1; r++) for (let c = 0; c < G.W; c++) {
      const i = r * G.W + c, pos = this.cellPos[i];
      const x = ox + G.x0(c, r) * z + gap / 2, y = oy + G.y0(c, r) * z + gap / 2, bw = G.cw * z - gap, bh = G.ch * z - gap;
      const inPass = pos >= 0 && this.passOf[pos] === pk;
      g.globalAlpha = this.done[i] ? 1 : inPass ? 1 : 0.26;
      g.fillStyle = pal[A.cells[i]]?.c || '#888';
      g.beginPath(); g.roundRect ? g.roundRect(x, y, bw, bh, rad) : g.rect(x, y, bw, bh); g.fill();
      if (z * G.cw > 14) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + bw * 0.18, y + bh * 0.14, bw * 0.64, bh * 0.16); }
      if (inPass && !this.done[i]) { g.strokeStyle = A.theme.accent; g.lineWidth = 1.5; g.stroke(); }
      if (this.done[i] && inPass && z * G.cw > 16) { g.fillStyle = luma(pal[A.cells[i]].c) > 0.55 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.8)'; g.font = `700 ${Math.round(bh * 0.42)}px Figtree, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✓', x + bw / 2, y + bh / 2 + 1); }
    }
    g.globalAlpha = 1;
    // path through the rest of this pass
    if (pk >= 0) {
      g.strokeStyle = A.theme.accent; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath();
      const end = this.passEnd(this.idx);
      for (let k = this.idx; k < end; k++) {
        const i = this.order[k], c = i % G.W, r = (i / G.W) | 0;
        const x = ox + (G.x0(c, r) + G.cw / 2) * z, y = oy + (G.y0(c, r) + G.ch / 2) * z;
        k === this.idx ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke(); g.setLineDash([]);
    }
    // row numbers
    g.fillStyle = muted; g.font = '600 12px Figtree, system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let r = r0; r < r1; r++) {
      if (r !== cr && (r + 1) % 5) continue;
      g.fillStyle = r === cr ? ink : muted;
      g.font = (r === cr ? '800 ' : '600 ') + '12px Figtree, system-ui, sans-serif';
      g.fillText(String(r + 1), left - 10, oy + (r + 0.5) * G.ch * z + (G.pey ? G.ch * z * 0.25 : 0));
    }
    // ring round the current bead
    if (this.idx < this.N) {
      const x = ox + G.x0(cc, cr) * z, y = oy + G.y0(cc, cr) * z, bw = G.cw * z, bh = G.ch * z;
      const t = performance.now() / 260, pad = 3 + Math.sin(t) * 1.5;
      g.strokeStyle = A.theme.accent; g.lineWidth = 3.5;
      g.beginPath(); g.roundRect ? g.roundRect(x - pad, y - pad, bw + pad * 2, bh + pad * 2, rad + pad) : g.rect(x - pad, y - pad, bw + pad * 2, bh + pad * 2); g.stroke();
      if (this.flashRow && performance.now() - this.flashRow < 700) {
        g.globalAlpha = 1 - (performance.now() - this.flashRow) / 700;
        g.fillStyle = A.theme.accent; g.font = '800 16px Figtree, system-ui, sans-serif'; g.textAlign = 'left';
        g.fillText('New row', ox + G.width * z + 10 > w - 70 ? left : ox + G.width * z + 10, y + bh / 2);
        g.globalAlpha = 1;
      }
    }
  }
  anim() {
    cancelAnimationFrame(this.raf);
    const loop = () => {
      if (!this.open) return;
      this.raf = requestAnimationFrame(loop);
      if (!document.hidden) { this.drawChart(); this.drawFx(); }
    };
    loop();
  }
  celebrate(big) {
    const pal = this.A.doc.palette.map((p) => p.c);
    const cv = this.fx, w = cv.clientWidth, h = cv.clientHeight;
    this.parts = Array.from({ length: big ? 160 : 40 }, () => ({ x: Math.random() * w, y: -20 - Math.random() * h * 0.5, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, r: 4 + Math.random() * 5, c: pal[Math.floor(Math.random() * pal.length)], a: Math.random() * 6 }));
    this.fxUntil = performance.now() + 3500;
    if (big && this.opts.voice) this.say('All done. Well done!');
  }
  drawFx() {
    const cv = this.fx;
    if (!this.parts) return;
    const [g, w, h, dpr] = this.sizeCanvas(cv);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    if (performance.now() > this.fxUntil) { this.parts = null; return; }
    for (const p of this.parts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.a += 0.1;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a);
      g.fillStyle = p.c; g.strokeStyle = 'rgba(0,0,0,.25)';
      g.beginPath(); g.roundRect ? g.roundRect(-p.r, -p.r * 0.8, p.r * 2, p.r * 1.6, p.r * 0.5) : g.rect(-p.r, -p.r * 0.8, p.r * 2, p.r * 1.6); g.fill(); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-p.r, -p.r * 0.18, p.r * 2, p.r * 0.36);
      g.restore();
    }
  }
}
