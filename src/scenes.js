/* Each entry = one narrative beat. main.js interpolates between adjacent
 * scenes based on scroll progress, so these are keyframes.
 *
 *  distort  surface agitation of the core
 *  fresnel  rim-glow sharpness
 *  gravity  0..1  pulls particles DOWN (operational "weight")
 *  lift     0..1  reshapes particles into a rising plane ("support" → momentum)
 *  coreY    vertical position of the core
 *  camZ     camera distance
 *  bloom    glow strength
 */
export const scenes = [
  {
    // 0 — Intro: Ujang forms, calm and luminous
    name: "intro",
    colorA: "#0a2a5e", colorB: "#6ea8ff", particle: "#3a6ea5",
    distort: 0.28, fresnel: 1.4, gravity: 0.0, lift: 0.0,
    coreY: 0.0, camZ: 6.0, bloom: 0.9,
  },
  {
    // 1 — You're building something: reaching, aspirational
    name: "build",
    colorA: "#12305f", colorB: "#8fc0ff", particle: "#4f86c6",
    distort: 0.34, fresnel: 1.5, gravity: 0.0, lift: 0.0,
    coreY: 0.6, camZ: 6.4, bloom: 1.0,
  },
  {
    // 2 — But building has weight: agitated, dragged down
    name: "weight",
    colorA: "#301021", colorB: "#c05a7a", particle: "#7a3550",
    distort: 0.72, fresnel: 2.4, gravity: 1.0, lift: 0.0,
    coreY: -0.5, camZ: 5.4, bloom: 0.7,
  },
  {
    // 3 — Ujang carries it: a support layer forms underneath
    name: "support",
    colorA: "#0d2f3a", colorB: "#4fd6c4", particle: "#2fb3a3",
    distort: 0.4, fresnel: 1.6, gravity: 0.2, lift: 0.55,
    coreY: 0.2, camZ: 6.2, bloom: 1.1,
  },
  {
    // 4 — So you go further: everything rises, freed
    name: "further",
    colorA: "#123a2a", colorB: "#9dffcf", particle: "#5fe0a0",
    distort: 0.3, fresnel: 1.3, gravity: 0.0, lift: 1.0,
    coreY: 1.2, camZ: 7.2, bloom: 1.3,
  },
  {
    // 5 — CTA: converge back to a calm, confident core
    name: "cta",
    colorA: "#0a2a5e", colorB: "#8fd0ff", particle: "#5a90d0",
    distort: 0.26, fresnel: 1.4, gravity: 0.0, lift: 0.4,
    coreY: 0.0, camZ: 5.8, bloom: 1.0,
  },
];
