// Section backgrounds: quiet circuit boards. Light pulses travel along traces
// and, on reaching a pad, relay into the traces that branch from it.
// Each <canvas class="circuit"> configures itself with data attributes:
//   data-color  pulse color (hex)        data-grid    px between grid points
//   data-side   left | right (where traces gather)  data-density  trace count multiplier
//   data-speed  pulse speed px/s          data-size    pulse/pad size multiplier
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BG = new THREE.Color('#121315');
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const TRAIL_PTS = 24;
const rand = (n) => Math.floor(Math.random() * n);

class Board {
  constructor(canvas) {
    const d = canvas.dataset;
    this.canvas = canvas;
    this.grid = +d.grid || 28;
    this.side = d.side || 'right';
    this.density = +d.density || 1;
    this.speed = +d.speed || 150;
    this.size = +d.size || 1;
    this.trail = 90 * this.size;
    this.maxPulses = 3;
    this.cPulse = new THREE.Color(d.color || '#7fb0ff');
    this.cTrace = BG.clone().lerp(this.cPulse, 0.13);
    this.cPad = BG.clone().lerp(this.cPulse, 0.28);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10); // y grows downward, like CSS
    this.pulses = [];
    this.visible = false;
    this.running = false;
    this.tmp = new THREE.Vector2();
    this.frame = this.frame.bind(this);
    this.build();

    let t;
    new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => this.build(), 150); }).observe(canvas);
    if (!reduceMotion) {
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.wake(); }).observe(canvas);
      document.addEventListener('visibilitychange', () => this.wake());
    }
  }

  // ---------- board generation ----------

  build() {
    const { canvas, grid } = this;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    this.renderer.setSize(W, H, false);
    Object.assign(this.camera, { left: 0, right: W, top: 0, bottom: H });
    this.camera.updateProjectionMatrix();

    if (this.board) {
      this.scene.remove(this.board);
      this.board.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    this.pulses.forEach((p) => this.disposePulse(p));
    this.board = new THREE.Group();
    this.scene.add(this.board);
    this.roots = []; this.pads = []; this.pulses = [];

    const cols = Math.floor(W / grid), rows = Math.floor(H / grid);
    if (cols < 4 || rows < 3) return;
    const used = new Set();
    const key = (x, y) => x + ',' + y;
    const inBounds = (x, y) => x >= 1 && y >= 1 && x < cols && y < rows;

    // Walk a 45°-bend trace from (x, y); returns grid points or null.
    const walk = (x, y, dir) => {
      const pts = [[x, y]], cells = [];
      let segs = 2 + rand(3);
      while (segs--) {
        const len = 2 + rand(5);
        let moved = 0;
        for (let k = 0; k < len; k++) {
          const nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
          if (!inBounds(nx, ny) || used.has(key(nx, ny))) break;
          x = nx; y = ny; moved++; cells.push(key(x, y));
        }
        if (!moved) break;
        pts.push([x, y]);
        dir = (dir + (Math.random() < 0.5 ? 1 : 7)) % 8; // turn ±45°
      }
      if (pts.length < 3) return null;
      cells.forEach((c) => used.add(c));
      return pts;
    };

    const addTrace = (x, y, depth, startPad) => {
      for (let attempt = 0; attempt < 6; attempt++) {
        const pts = walk(x, y, rand(8));
        if (!pts) continue;
        const trace = this.makeTrace(pts, startPad);
        if (depth < 3) {
          const [ex, ey] = pts[pts.length - 1];
          const kids = Math.random() < 0.7 ? 1 + rand(2) : 0;
          for (let i = 0; i < kids; i++) {
            const child = addTrace(ex, ey, depth + 1, trace.endPad);
            if (child) trace.children.push(child);
          }
        }
        return trace;
      }
      return null;
    };

    // Seed roots on this board's side, away from the text column.
    const count = Math.max(3, Math.min(16, Math.round((W * H) / 45000 * this.density)));
    for (let i = 0; i < count; i++) {
      const f = Math.random() * 0.55;
      const x = Math.floor(cols * (this.side === 'left' ? f : 1 - f)), y = 1 + rand(rows - 1);
      if (!inBounds(x, y) || used.has(key(x, y))) continue;
      used.add(key(x, y));
      const root = addTrace(x, y, 0, null);
      if (root) this.roots.push(root);
    }

    this.nextFire = 0;
    if (reduceMotion) this.renderer.render(this.scene, this.camera);
    else this.wake();
  }

  makePad(x, y) {
    const s = this.size;
    const mat = new THREE.MeshBasicMaterial({ color: this.cPad.clone(), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(2.5 * s, 4.5 * s, 20), mat);
    mesh.position.set(x, y, 1);
    this.board.add(mesh);
    const pad = { mesh, glow: 0 };
    this.pads.push(pad);
    return pad;
  }

  makeTrace(gridPts, startPad) {
    const g = this.grid;
    const pts = gridPts.map(([x, y]) => new THREE.Vector2(x * g, y * g));
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));

    const geom = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)));
    this.board.add(new THREE.Line(geom, new THREE.LineBasicMaterial({ color: this.cTrace })));

    const end = pts[pts.length - 1];
    return {
      pts, lens, total: lens[lens.length - 1], children: [],
      startPad: startPad || this.makePad(pts[0].x, pts[0].y),
      endPad: this.makePad(end.x, end.y),
    };
  }

  pointAt(trace, d, out) {
    d = Math.max(0, Math.min(trace.total, d));
    let i = 1;
    while (i < trace.lens.length - 1 && trace.lens[i] < d) i++;
    const a = trace.pts[i - 1], b = trace.pts[i];
    const t = (d - trace.lens[i - 1]) / (trace.lens[i] - trace.lens[i - 1] || 1);
    return out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  }

  // ---------- pulses ----------

  spawn(trace) {
    const c = this.cPulse, s = this.size;
    const positions = new Float32Array(TRAIL_PTS * 3);
    const colors = new Float32Array(TRAIL_PTS * 3);
    for (let i = 0; i < TRAIL_PTS; i++) {
      const f = Math.pow(1 - i / (TRAIL_PTS - 1), 1.6);
      colors.set([c.r * f, c.g * f, c.b * f], i * 3);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const trail = new THREE.Line(geom, new THREE.LineBasicMaterial({
      vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    }));
    const head = new THREE.Mesh(new THREE.CircleGeometry(2.2 * s, 16),
      new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    const halo = new THREE.Mesh(new THREE.CircleGeometry(8 * s, 24), new THREE.MeshBasicMaterial({
      color: c, side: THREE.DoubleSide, transparent: true, opacity: 0.12,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    trail.position.z = 2; head.position.z = 3; halo.position.z = 2;
    this.scene.add(trail, halo, head);
    this.pulses.push({ trace, d: 0, trail, head, halo });
  }

  disposePulse(p) {
    for (const o of [p.trail, p.head, p.halo]) { this.scene.remove(o); o.geometry.dispose(); o.material.dispose(); }
  }

  step(dt, now) {
    const { tmp } = this;
    if (now >= this.nextFire && this.pulses.length < this.maxPulses && this.roots.length) {
      const root = this.roots[rand(this.roots.length)];
      root.startPad.glow = 1;
      this.spawn(root);
      this.nextFire = now + 1.6 + Math.random() * 2;
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.d += this.speed * dt;

      const pos = p.trail.geometry.attributes.position;
      for (let k = 0; k < TRAIL_PTS; k++) {
        this.pointAt(p.trace, p.d - (k / (TRAIL_PTS - 1)) * this.trail, tmp);
        pos.setXYZ(k, tmp.x, tmp.y, 0);
      }
      pos.needsUpdate = true;
      this.pointAt(p.trace, p.d, tmp);
      p.head.position.set(tmp.x, tmp.y, 3);
      p.halo.position.set(tmp.x, tmp.y, 2);

      // Arrived: light the pad and relay into the branches.
      if (p.d >= p.trace.total + this.trail) {
        this.disposePulse(p);
        this.pulses.splice(i, 1);
      } else if (p.d >= p.trace.total && !p.relayed) {
        p.relayed = true;
        p.trace.endPad.glow = 1;
        for (const child of p.trace.children) if (this.pulses.length < this.maxPulses + 3) this.spawn(child);
      }
    }

    for (const pad of this.pads) {
      pad.glow *= Math.exp(-dt * 1.8);
      pad.mesh.material.color.copy(this.cPad).lerp(this.cPulse, pad.glow);
      pad.mesh.scale.setScalar(1 + pad.glow * 0.35);
    }
  }

  // ---------- loop ----------

  wake() {
    if (this.running || reduceMotion || !this.visible || document.hidden) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.frame);
  }

  frame(ms) {
    if (!this.visible || document.hidden) { this.running = false; return; }
    const dt = Math.min((ms - this.last) / 1000, 0.05);
    this.last = ms;
    this.step(dt, ms / 1000);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.frame);
  }
}

for (const canvas of document.querySelectorAll('canvas.circuit')) {
  try { new Board(canvas); } catch { canvas.remove(); }
}
