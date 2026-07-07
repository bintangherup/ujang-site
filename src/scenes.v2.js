/* Iteration 2 — light theme.
 * White background, core in shades of black/grey, particles matched to the core.
 * Same narrative beats as v1; only the palette changes. Value (dark→light)
 * now carries the story instead of hue: heaviest/darkest at "weight",
 * lightest as momentum is freed. */
export const scenes = [
  {
    name: "intro",
    colorA: "#141414", colorB: "#6b6b6b", particle: "#3a3a3a",
    distort: 0.28, fresnel: 1.4, gravity: 0, lift: 0,
    coreY: 0.0, camZ: 6.0, bloom: 0,
  },
  {
    name: "build",
    colorA: "#1e1e1e", colorB: "#787878", particle: "#4a4a4a",
    distort: 0.34, fresnel: 1.5, gravity: 0, lift: 0,
    coreY: 0.6, camZ: 6.4, bloom: 0,
  },
  {
    name: "weight",
    colorA: "#000000", colorB: "#3a3a3a", particle: "#242424",
    distort: 0.72, fresnel: 2.4, gravity: 0, lift: 0,
    coreY: -0.5, camZ: 5.4, bloom: 0,
  },
  {
    name: "support",
    colorA: "#2a2a2a", colorB: "#8a8a8a", particle: "#565656",
    distort: 0.4, fresnel: 1.6, gravity: 0, lift: 0,
    coreY: 0.2, camZ: 6.2, bloom: 0,
  },
  {
    name: "further",
    colorA: "#363636", colorB: "#a2a2a2", particle: "#6a6a6a",
    distort: 0.3, fresnel: 1.3, gravity: 0, lift: 0,
    coreY: 1.2, camZ: 7.2, bloom: 0,
  },
  {
    name: "cta",
    colorA: "#141414", colorB: "#707070", particle: "#3f3f3f",
    distort: 0.26, fresnel: 1.4, gravity: 0, lift: 0,
    coreY: 0.0, camZ: 5.8, bloom: 0,
  },
];
