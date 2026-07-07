/* DOM-side flourishes: WebGL-free text scramble + scroll reveal of copy.
 * Kept in plain DOM so copy stays selectable / accessible. */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ01<>/\\*#";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scramble(el, duration = 900) {
  const final = el.dataset.final || el.textContent;
  el.dataset.final = final;
  if (reduceMotion) { el.textContent = final; return; }
  const start = performance.now();
  const chars = final.split("");
  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const revealCount = Math.floor(t * chars.length);
    let out = "";
    for (let i = 0; i < chars.length; i++) {
      if (chars[i] === " ") { out += " "; continue; }
      out += i < revealCount ? chars[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (t < 1) requestAnimationFrame(frame);
    else el.textContent = final;
  }
  requestAnimationFrame(frame);
}

/* Run scramble whenever an element scrolls into view (once per entry). */
export function mountScramble() {
  const targets = document.querySelectorAll("[data-scramble]");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          scramble(e.target);
          if (!e.target.closest(".nav") && !e.target.closest("#loader")) io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  targets.forEach((t) => io.observe(t));
}

/* Fade/slide scene copy in as each scene enters. */
export function revealCopy() {
  const copies = document.querySelectorAll(".scene-copy");
  copies.forEach((c) => {
    c.style.transition = "opacity 1s ease, transform 1s ease";
    c.style.transform = "translateY(28px)";
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const el = e.target;
        if (e.isIntersecting) {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
        } else {
          el.style.opacity = "0";
          el.style.transform = "translateY(28px)";
        }
      });
    },
    { threshold: 0.35 }
  );
  copies.forEach((c) => io.observe(c));
}
