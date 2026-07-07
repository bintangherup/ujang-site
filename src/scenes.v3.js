/* Iteration 3 — unified, black & white. No separate core mesh: the particle
 * field itself gathers into the core (orb) at the intro and resolution, then
 * dissolves through the story and re-gathers. `coreness` (0..1) drives how
 * orb-like the field is. Palette is pure greyscale — value carries the story:
 * heaviest/darkest at "weight", brightest as momentum is freed. */
export const scenes = [
  {
    name: "intro",
    // warm off-white to match the chalk mark; low distort keeps the drawing crisp
    colorA: "#d8d3c8", colorB: "#f4efe6", particle: "#ede7db",
    distort: 0.1, fresnel: 1.4, coreness: 1.0,
    coreY: 0.0, camZ: 7.0, bloom: 0.85, elev: 80,
  },
  {
    name: "build",
    colorA: "#333333", colorB: "#e8e8e8", particle: "#bdbdbd",
    distort: 0.34, fresnel: 1.5, coreness: 0.35,
    coreY: 0.6, camZ: 6.4, bloom: 1.0, elev: 10,
  },
  {
    name: "weight",
    colorA: "#0e0e0e", colorB: "#6a6a6a", particle: "#4a4a4a",
    distort: 0.6, fresnel: 2.4, coreness: 0.0,
    coreY: -0.5, camZ: 5.6, bloom: 0.6, elev: 5,
  },
  {
    name: "support",
    colorA: "#444444", colorB: "#f2f2f2", particle: "#cccccc",
    distort: 0.4, fresnel: 1.6, coreness: 0.2,
    coreY: 0.2, camZ: 6.2, bloom: 1.1, elev: 8,
  },
  {
    name: "further",
    colorA: "#5a5a5a", colorB: "#ffffff", particle: "#ededed",
    distort: 0.3, fresnel: 1.3, coreness: 0.0,
    coreY: 1.2, camZ: 7.2, bloom: 1.4, elev: 14,
  },
  {
    name: "cta",
    colorA: "#d8d3c8", colorB: "#f4efe6", particle: "#ede7db",
    distort: 0.1, fresnel: 1.4, coreness: 1.0,
    coreY: 0.0, camZ: 7.0, bloom: 0.95, elev: 80,
  },
];
