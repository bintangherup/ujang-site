/* Mounts the Ujang mark into the page chrome (nav logo + loader) and keeps it
 * breathing. Stroke colour is themed per iteration. Small placements need a
 * much heavier stroke-width because the viewBox is a fixed 240 units. */
import { createMark, BASE } from "./mark.js";

export function mountBrand({ stroke = "#ede7db" } = {}) {
  const insts = [];
  const mk = (el, over) => insts.push(createMark(el, { ...BASE, stroke, coreColor: stroke, ...over }));

  const nav = document.querySelector(".mark-nav");
  if (nav) mk(nav, { strokeWidth: 10, coreR: 7 });

  const loader = document.querySelector(".mark-loader");
  if (loader) mk(loader, { strokeWidth: 5, coreR: 6 });

  if (!insts.length) return;
  function loop() {
    const now = performance.now() / 1000;
    for (const m of insts) m.update(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
