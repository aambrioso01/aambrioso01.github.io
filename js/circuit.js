// Hero background: a quiet circuit board. Light pulses travel along traces
// and, on reaching a pad, relay into the traces that branch from it.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.getElementById('hero-circuit');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const GRID = 28;            // px between grid points
const SPEED = 150;          // pulse speed, px/s
const TRAIL = 90;           // trail length, px
const TRAIL_PTS = 24;
const MAX_PULSES = 4;

const C_TRACE = new THREE.Color('#252d3a');
const C_PAD = new THREE.Color('#34415a');
const C_PULSE = new THREE.Color('#7fb0ff');

const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const rand = (n) => Math.floor(Math.random() * n);

let renderer, scene, camera, board;
let traces = [], roots = [], pads = [], pulses = [];
let W = 0, H = 0, nextFire = 0, visible = true, running = false, last = 0;

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  canvas.remove();
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10); // y grows downward, like CSS
  build();

  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 150); }).observe(canvas);

  if (!reduceMotion) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
  }
}

// ---------- board generation ----------

function build() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  W = w; H = h;
  renderer.setSize(W, H, false);
  Object.assign(camera, { left: 0, right: W, top: 0, bottom: H });
  camera.updateProjectionMatrix();

  if (board) { scene.remove(board); board.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
  pulses.forEach(disposePulse);
  board = new THREE.Group();
  scene.add(board);
  traces = []; roots = []; pads = []; pulses = [];

  const cols = Math.floor(W / GRID), rows = Math.floor(H / GRID);
  const used = new Set();
  const key = (x, y) => x + ',' + y;
  const inBounds = (x, y) => x >= 1 && y >= 1 && x < cols && y < rows;

  // Walk a 45°-bend trace from (x, y); returns grid points or null.
  function walk(x, y, dir) {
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
  }

  function addTrace(x, y, depth, startPad) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const pts = walk(x, y, rand(8));
      if (!pts) continue;
      const trace = makeTrace(pts, startPad);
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
  }

  // Seed roots mostly on the right, where the hero has no text.
  const count = Math.max(5, Math.min(16, Math.round((W * H) / 45000)));
  for (let i = 0; i < count; i++) {
    const x = Math.floor(cols * (0.45 + Math.random() * 0.55)), y = 1 + rand(rows - 1);
    if (used.has(key(x, y))) continue;
    used.add(key(x, y));
    const root = addTrace(x, y, 0, null);
    if (root) roots.push(root);
  }

  if (reduceMotion) { renderer.render(scene, camera); return; }
  nextFire = 0;
  wake();
}

function makePad(x, y) {
  const mat = new THREE.MeshBasicMaterial({ color: C_PAD.clone(), side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(2.5, 4.5, 20), mat);
  mesh.position.set(x, y, 1);
  board.add(mesh);
  const pad = { mesh, glow: 0 };
  pads.push(pad);
  return pad;
}

function makeTrace(gridPts, startPad) {
  const pts = gridPts.map(([x, y]) => new THREE.Vector2(x * GRID, y * GRID));
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));

  const geom = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)));
  board.add(new THREE.Line(geom, new THREE.LineBasicMaterial({ color: C_TRACE })));

  const end = pts[pts.length - 1];
  const trace = {
    pts, lens, total: lens[lens.length - 1], children: [],
    startPad: startPad || makePad(pts[0].x, pts[0].y),
    endPad: makePad(end.x, end.y),
  };
  traces.push(trace);
  return trace;
}

function pointAt(trace, d, out) {
  d = Math.max(0, Math.min(trace.total, d));
  let i = 1;
  while (i < trace.lens.length - 1 && trace.lens[i] < d) i++;
  const a = trace.pts[i - 1], b = trace.pts[i];
  const t = (d - trace.lens[i - 1]) / (trace.lens[i] - trace.lens[i - 1] || 1);
  return out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
}

// ---------- pulses ----------

function spawn(trace) {
  const positions = new Float32Array(TRAIL_PTS * 3);
  const colors = new Float32Array(TRAIL_PTS * 3);
  for (let i = 0; i < TRAIL_PTS; i++) {
    const f = Math.pow(1 - i / (TRAIL_PTS - 1), 1.6);
    colors.set([C_PULSE.r * f, C_PULSE.g * f, C_PULSE.b * f], i * 3);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const trail = new THREE.Line(geom, new THREE.LineBasicMaterial({
    vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  const head = new THREE.Mesh(new THREE.CircleGeometry(2.2, 16),
    new THREE.MeshBasicMaterial({ color: C_PULSE, side: THREE.DoubleSide }));
  const halo = new THREE.Mesh(new THREE.CircleGeometry(8, 24), new THREE.MeshBasicMaterial({
    color: C_PULSE, side: THREE.DoubleSide, transparent: true, opacity: 0.12,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  trail.position.z = 2; head.position.z = 3; halo.position.z = 2;
  scene.add(trail, halo, head);
  pulses.push({ trace, d: 0, trail, head, halo });
}

function disposePulse(p) {
  for (const o of [p.trail, p.head, p.halo]) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); }
}

const tmp = new THREE.Vector2();

function step(dt, now) {
  if (now >= nextFire && pulses.length < MAX_PULSES && roots.length) {
    const root = roots[rand(roots.length)];
    root.startPad.glow = 1;
    spawn(root);
    nextFire = now + 1.4 + Math.random() * 1.8;
  }

  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.d += SPEED * dt;

    const pos = p.trail.geometry.attributes.position;
    for (let k = 0; k < TRAIL_PTS; k++) {
      pointAt(p.trace, p.d - (k / (TRAIL_PTS - 1)) * TRAIL, tmp);
      pos.setXYZ(k, tmp.x, tmp.y, 0);
    }
    pos.needsUpdate = true;
    pointAt(p.trace, p.d, tmp);
    p.head.position.set(tmp.x, tmp.y, 3);
    p.halo.position.set(tmp.x, tmp.y, 2);

    // Arrived: light the pad and relay into the branches.
    if (p.d >= p.trace.total + TRAIL) {
      disposePulse(p);
      pulses.splice(i, 1);
    } else if (p.d >= p.trace.total && !p.relayed) {
      p.relayed = true;
      p.trace.endPad.glow = 1;
      for (const child of p.trace.children) if (pulses.length < MAX_PULSES + 3) spawn(child);
    }
  }

  for (const pad of pads) {
    pad.glow *= Math.exp(-dt * 1.8);
    pad.mesh.material.color.copy(C_PAD).lerp(C_PULSE, pad.glow);
    pad.mesh.scale.setScalar(1 + pad.glow * 0.35);
  }
}

// ---------- loop ----------

function wake() {
  if (running || reduceMotion || !visible || document.hidden) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function frame(ms) {
  if (!visible || document.hidden) { running = false; return; }
  const dt = Math.min((ms - last) / 1000, 0.05);
  last = ms;
  step(dt, ms / 1000);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
