/* Iteration 1 — dark, luminous (the original). */
import { initExperience } from "./engine.js";
import { scenes } from "./scenes.js";

initExperience({
  scenes,
  theme: {
    bg: "#05070d",
    fog: 0.06,
    coreScale: 1.3,
    coreGlow: 1.4,
    particleBlending: "additive",
    markColor: "#ede7db",
    particleSize: 0.045,
    bloomStrengthScale: 1.0,
    bloomThreshold: 0.2,
  },
});
