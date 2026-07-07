/* ------------------------------------------------------------------ *
 *  UJANG mark — native SVG, hand-built (not traced).
 *  5 irregular contour lines + small off-center core.
 *  - uneven ring spacing, per-ring axis drift, gentle waver
 *  - one ring carries a healed scar (deforms, recovers) on the LEFT;
 *    neighbours pass undisturbed
 *  - lines never fully close: a gap opens toward the lower-right
 *  - breathing motion (independent, sub-px to few-px); core still;
 *    scar ring breathes least; NEVER rotates
 *  - optional settle-on-load ("companion looks up as you arrive")
 * ------------------------------------------------------------------ */

const NS = "http://www.w3.org/2000/svg";
const VB = 240; // viewBox is 0 0 240 240
const CX = 120;
const CY = 120;

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (t) => t * t * (3 - 2 * t);

/* Catmull-Rom through the sampled points -> smooth open cubic path. */
function toPath(pts) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/* Build one ring's path `d` at time t (seconds). */
function ringD(ring, i, cfg, t) {
  const step = 4; // degrees between samples
  const gc = cfg.gapCenterDeg;
  const gw = cfg.gapWidthDeg;
  const start = gc + gw / 2 + (ring.startOff || 0);
  const end = gc - gw / 2 + 360 + (ring.endOff || 0);
  const isScar = i === cfg.scarRing;
  const breatheK = isScar ? 0.22 : 1; // scar ring barely breathes — history is fixed

  // slow, independent drift of this ring's centre
  const dx = (ring.driftX || 0) + Math.sin(t * 0.18 + (ring.phase || 0)) * 1.1 * breatheK;
  const dy = (ring.driftY || 0) + Math.cos(t * 0.15 + (ring.phase || 0) * 1.3) * 1.1 * breatheK;

  const pts = [];
  for (let a = start; a <= end + 0.001; a += step) {
    const rad = (a * Math.PI) / 180;
    let r =
      ring.r +
      ring.wAmp *
        (Math.sin(rad * 2 + (ring.phase || 0) + t * 0.35 * breatheK) * 0.6 +
          Math.sin(rad * 3 + (ring.phase || 0) * 1.7 - t * 0.27 * breatheK) * 0.4);

    // healed scar: localized inward deform + recovery (an S), static in time
    if (isScar) {
      const da = a - cfg.scarAngleDeg;
      if (Math.abs(da) <= cfg.scarWidthDeg / 2) {
        const tt = (da + cfg.scarWidthDeg / 2) / cfg.scarWidthDeg; // 0..1
        const env = Math.sin(Math.PI * tt); // fade in/out at the edges
        r += -cfg.scarDepth * env + cfg.scarDepth * 0.35 * Math.sin(2 * Math.PI * tt);
      }
    }

    pts.push({ x: CX + dx + r * Math.cos(rad), y: CY + dy + r * Math.sin(rad) });
  }
  return toPath(pts);
}

/* Create a mark inside an <svg>; returns an object with update(tSeconds). */
export function createMark(svg, cfg) {
  svg.setAttribute("viewBox", `0 0 ${VB} ${VB}`);
  svg.innerHTML = "";
  const g = document.createElementNS(NS, "g");
  svg.appendChild(g);

  const paths = cfg.rings.map(() => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", cfg.stroke);
    p.setAttribute("stroke-width", cfg.strokeWidth);
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    g.appendChild(p);
    return p;
  });

  const core = document.createElementNS(NS, "circle");
  core.setAttribute("fill", cfg.coreColor || cfg.stroke);
  core.setAttribute("cx", (CX + (cfg.coreX || 0)).toFixed(2));
  core.setAttribute("cy", (CY + (cfg.coreY || 0)).toFixed(2));
  core.setAttribute("r", cfg.coreR);
  g.appendChild(core);

  const t0 = performance.now() / 1000;

  return {
    update(now) {
      const t = now - t0;
      // settle-on-load: form is a touch large + lifted, then settles once
      const s = 1 + 0.035 * (1 - easeOut(Math.min(t / 1.3, 1)));
      const lift = -3 * (1 - easeOut(Math.min(t / 1.3, 1)));
      g.setAttribute(
        "transform",
        `translate(${CX} ${CY + lift}) scale(${s.toFixed(4)}) translate(${-CX} ${-CY})`
      );
      cfg.rings.forEach((ring, i) => paths[i].setAttribute("d", ringD(ring, i, cfg, t)));
    },
  };
}

/* Shared config; variants override a few fields. Ring radii are intentionally
 * unevenly spaced. Scar is on ring index 1 (the "Journal" line), on the LEFT. */
export const BASE = {
  stroke: "#ede7db",
  coreColor: "#ede7db",
  strokeWidth: 2,
  gapCenterDeg: 52, // lower-right in y-down coords
  gapWidthDeg: 34,
  scarRing: 1,
  scarAngleDeg: 182, // left side
  scarWidthDeg: 52,
  scarDepth: 11,
  coreX: -8,
  coreY: 10, // small, off-centre (below-left)
  coreR: 5,
  rings: [
    { r: 34, wAmp: 1.6, driftX: -2, driftY: -1, phase: 0.0, startOff: 8, endOff: -6 },
    { r: 47, wAmp: 1.8, driftX: 2, driftY: 1, phase: 1.1, startOff: -4, endOff: 4 },
    { r: 57, wAmp: 2.0, driftX: -1, driftY: 3, phase: 2.3, startOff: 3, endOff: -10 },
    { r: 70, wAmp: 2.2, driftX: 3, driftY: -2, phase: 3.5, startOff: -8, endOff: 8 },
    { r: 82, wAmp: 2.4, driftX: -2, driftY: 2, phase: 4.6, startOff: 6, endOff: -4 },
  ],
};
