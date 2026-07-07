/* Iteration 4 — inverse of v3: white ground, dark particles, same unified
 * particle-mark + network concept. Light-theme handling mirrors v2. */
import { initExperience } from "./engine.js";
import { scenes } from "./scenes.v4.js";

initExperience({
  scenes,
  theme: {
    bg: "#ffffff",
    fog: 0.045,
    particleCore: true,
    particleMark: true,
    particleCount: 12000,
    particleSize: 0.04,
    particleAlpha: 0.9,
    particleBlending: "normal", // dark points on white; additive would vanish
    bloomStrengthScale: 0.0, // bloom would blow out the white ground
    bloomThreshold: 1.0,
  },
});
