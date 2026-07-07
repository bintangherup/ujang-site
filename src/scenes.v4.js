/* Iteration 4 — inverse of v3 (like v2 is to v1). Same unified particle-mark
 * concept, same geometry / camera / narrative as scenes.v3.js — only the
 * palette is inverted: dark ink particles on a white ground. Mark beats use a
 * warm dark ink echoing the chalk; middle beats are dark greys. */
export const scenes = [
  {
    name: "intro",
    colorA: "#4a443a", colorB: "#1c1913", particle: "#231f18",
    distort: 0.1, fresnel: 1.4, coreness: 1.0,
    coreY: 0.0, camZ: 7.0, bloom: 0.85, elev: 80,
  },
  {
    name: "build",
    colorA: "#464038", colorB: "#221e18", particle: "#3a352d",
    distort: 0.34, fresnel: 1.5, coreness: 0.35,
    coreY: 0.6, camZ: 6.4, bloom: 1.0, elev: 10,
  },
  {
    name: "nodes",
    colorA: "#2a2a2a", colorB: "#101010", particle: "#3a3a3a",
    distort: 0.6, fresnel: 2.4, coreness: 0.0,
    coreY: -0.5, camZ: 5.6, bloom: 0.6, elev: 5,
  },
  {
    name: "connections",
    colorA: "#2a2a2a", colorB: "#0e0e0e", particle: "#333333",
    distort: 0.4, fresnel: 1.6, coreness: 0.2,
    coreY: 0.2, camZ: 6.2, bloom: 1.1, elev: 8,
  },
  {
    name: "growth",
    colorA: "#242424", colorB: "#0c0c0c", particle: "#2b2b2b",
    distort: 0.3, fresnel: 1.3, coreness: 0.0,
    coreY: 1.2, camZ: 7.2, bloom: 1.4, elev: 14,
  },
  {
    name: "cta",
    colorA: "#4a443a", colorB: "#1c1913", particle: "#231f18",
    distort: 0.1, fresnel: 1.4, coreness: 1.0,
    coreY: 0.0, camZ: 7.0, bloom: 0.95, elev: 80,
  },
];
