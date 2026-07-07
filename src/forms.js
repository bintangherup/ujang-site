import { MARK_POINTS } from "./mark-points.js";

/* Particle target shapes — one per narrative beat.
 * Each returns a Float32Array(count*3). main.js blends between adjacent
 * forms as you scroll, so particles appear to reassemble from shape to shape. */

function sphere(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 2.4 + Math.random() * 0.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    a[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    a[i * 3 + 1] = r * Math.cos(phi);
    a[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  return a;
}

// Rising helix/column — aspiration, reaching upward.
function column(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const y = -2.0 + t * 6.5;
    const ang = t * Math.PI * 14 + Math.random() * 0.3;
    const rad = (1.9 * (1 - t * 0.6) + 0.15) * (0.85 + Math.random() * 0.3);
    a[i * 3] = Math.cos(ang) * rad;
    a[i * 3 + 1] = y + (Math.random() - 0.5) * 0.2;
    a[i * 3 + 2] = Math.sin(ang) * rad;
  }
  return a;
}

// Collapsed heap at the bottom — operational weight pulling everything down.
function heap(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 0.5) * 3.4;
    const ang = Math.random() * Math.PI * 2;
    a[i * 3] = Math.cos(ang) * r;
    a[i * 3 + 1] = -2.4 + Math.random() * 1.2 * (1 - r / 3.4);
    a[i * 3 + 2] = Math.sin(ang) * r;
  }
  return a;
}

// Flat luminous slab beneath the core — the support layer.
function plane(count) {
  const a = new Float32Array(count * 3);
  const n = Math.ceil(Math.sqrt(count));
  for (let i = 0; i < count; i++) {
    const col = i % n;
    const row = Math.floor(i / n);
    const x = (col / (n - 1) - 0.5) * 9;
    const z = (row / (n - 1) - 0.5) * 9;
    const fade = Math.max(0, 1 - Math.hypot(x, z) / 6);
    a[i * 3] = x + (Math.random() - 0.5) * 0.15;
    a[i * 3 + 1] = -1.4 + (Math.random() - 0.5) * 0.25 + fade * 0.15;
    a[i * 3 + 2] = z + (Math.random() - 0.5) * 0.15;
  }
  return a;
}

// Upward stream — freed momentum, rising higher.
function stream(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = -1.5 + Math.random() * 8;
    const climb = (y + 1.5) / 9.5;
    const rad = (1 - climb * 0.75) * 2.2 * (0.6 + Math.random() * 0.5);
    const ang = Math.random() * Math.PI * 2;
    a[i * 3] = Math.cos(ang) * rad;
    a[i * 3 + 1] = y;
    a[i * 3 + 2] = Math.sin(ang) * rad;
  }
  return a;
}

// Calm ring around the core — confident resolution.
function ring(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const R = 2.7 + (Math.random() - 0.5) * 0.4;
    a[i * 3] = Math.cos(ang) * R;
    a[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
    a[i * 3 + 2] = Math.sin(ang) * R;
  }
  return a;
}

// Dense near-surface orb — the particles BECOME the core.
// Fibonacci-sphere distribution for even coverage, slight inward thickness
// so the radial noise displacement in the shader reads as a crystalline skin.
function orb(count, radius = 1.15) {
  const a = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2; // 1 → -1
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const shell = radius * (0.9 + Math.random() * 0.1);
    a[i * 3] = Math.cos(theta) * r * shell;
    a[i * 3 + 1] = y * shell;
    a[i * 3 + 2] = Math.sin(theta) * r * shell;
  }
  return a;
}

// The particles assemble into the actual Ujang chalk mark (a flat, camera-facing
// drawing) — used for the intro and finale when opts.mark is set.
// Laid flat in the horizontal (XZ) plane, so the camera reads it from ABOVE at
// the intro; as the camera drops to a side view the rings lift into the helix.
function markForm(count, scale = 1.7) {
  const a = new Float32Array(count * 3);
  const P = MARK_POINTS;
  const m = P.length;
  for (let i = 0; i < count; i++) {
    const s = P[(Math.random() * m) | 0];
    a[i * 3] = s[0] * scale + (Math.random() - 0.5) * 0.04; // X
    a[i * 3 + 1] = (Math.random() - 0.5) * 0.12; // thin vertical thickness
    a[i * 3 + 2] = s[1] * scale + (Math.random() - 0.5) * 0.04; // Z (drawing's up)
  }
  return a;
}

/* ---- Shared graph for the middle beats: relation · connection · growth ----
 * One fixed set of nodes + edges is generated once, so across beats 02→03→04
 * the nodes hold their positions while links draw in and growth reaches out. */
const dist2 = (p, q) => {
  const dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2];
  return dx * dx + dy * dy + dz * dz;
};

function pointInBall(radius, yScale) {
  const u = Math.random(), v = Math.random(), w = Math.random();
  const r = radius * Math.cbrt(u);
  const theta = v * Math.PI * 2;
  const phi = Math.acos(2 * w - 1);
  return [r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * yScale, r * Math.sin(phi) * Math.sin(theta)];
}

function nearestEdges(nodes, k) {
  const seen = new Set();
  const out = [];
  for (let i = 0; i < nodes.length; i++) {
    const near = nodes
      .map((n, j) => ({ j, d: dist2(nodes[i], n) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, k);
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) { seen.add(key); out.push(i < j ? [i, j] : [j, i]); }
    }
  }
  return out;
}

const CORE_N = 14;
const GROW_N = 12;
const coreNodes = Array.from({ length: CORE_N }, () => pointInBall(1.9, 1.15));
const growNodes = Array.from({ length: GROW_N }, () => {
  const p = pointInBall(1, 1);
  const len = 2.6 + Math.random() * 1.6;
  const n = Math.hypot(p[0], p[1], p[2]) || 1;
  return [(p[0] / n) * len, (p[1] / n) * len * 1.1, (p[2] / n) * len];
});
const allNodes = coreNodes.concat(growNodes);
const coreEdges = nearestEdges(coreNodes, 2);
// each growth node links back to its nearest core node → branches reaching out
const growEdges = growNodes.map((g, gi) => {
  let best = 0, bd = Infinity;
  coreNodes.forEach((c, ci) => { const d = dist2(g, c); if (d < bd) { bd = d; best = ci; } });
  return [CORE_N + gi, best];
});
const allEdges = coreEdges.concat(growEdges);

const jit = (s) => (Math.random() - 0.5) * s;

// beat 02 — discrete nodes: entities gathered into clusters
function nodesForm(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const c = coreNodes[(Math.random() * CORE_N) | 0];
    a[i * 3] = c[0] + jit(0.36);
    a[i * 3 + 1] = c[1] + jit(0.36);
    a[i * 3 + 2] = c[2] + jit(0.36);
  }
  return a;
}

// beat 03 — connections: nodes linked by edges, a relation graph
function networkForm(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (Math.random() < 0.3) {
      const c = coreNodes[(Math.random() * CORE_N) | 0];
      a[i * 3] = c[0] + jit(0.22); a[i * 3 + 1] = c[1] + jit(0.22); a[i * 3 + 2] = c[2] + jit(0.22);
    } else {
      const [u, v] = coreEdges[(Math.random() * coreEdges.length) | 0];
      const A = coreNodes[u], B = coreNodes[v], t = Math.random();
      a[i * 3] = A[0] + (B[0] - A[0]) * t + jit(0.05);
      a[i * 3 + 1] = A[1] + (B[1] - A[1]) * t + jit(0.05);
      a[i * 3 + 2] = A[2] + (B[2] - A[2]) * t + jit(0.05);
    }
  }
  return a;
}

// beat 04 — growth: outer nodes + branches reaching outward, the graph expands
function growthForm(count) {
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (Math.random() < 0.2) {
      const c = allNodes[(Math.random() * allNodes.length) | 0];
      a[i * 3] = c[0] + jit(0.24); a[i * 3 + 1] = c[1] + jit(0.24); a[i * 3 + 2] = c[2] + jit(0.24);
    } else {
      const [u, v] = allEdges[(Math.random() * allEdges.length) | 0];
      const A = allNodes[u], B = allNodes[v];
      const t = Math.pow(Math.random(), 0.8); // bias toward the outer end (reaching)
      a[i * 3] = A[0] + (B[0] - A[0]) * t + jit(0.05);
      a[i * 3 + 1] = A[1] + (B[1] - A[1]) * t + jit(0.05);
      a[i * 3 + 2] = A[2] + (B[2] - A[2]) * t + jit(0.05);
    }
  }
  return a;
}

/* Order MUST match the scenes array.
 *  opts.mark  → intro & finale assemble into the Ujang mark (camera-facing)
 *  opts.core  → intro & finale are a dense orb (when no separate core mesh)
 * mark takes precedence over core. Middle beats are the relation/growth graph. */
export function buildForms(count, opts = {}) {
  const anchor = () => (opts.mark ? markForm(count) : opts.core ? orb(count) : null);
  return [
    anchor() || sphere(count), // 0 intro
    column(count),      // 1 build (mark spreads into the helix)
    nodesForm(count),   // 2 nodes / relation
    networkForm(count), // 3 connections
    growthForm(count),  // 4 growth
    anchor() || ring(count), // 5 cta
  ];
}
