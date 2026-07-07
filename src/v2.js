/* Iteration 2 — white background, black/grey core (smaller), matched particles. */
import { initExperience } from "./engine.js";
import { scenes } from "./scenes.v2.js";

initExperience({
  scenes,
  theme: {
    bg: "#ffffff",
    fog: 0.045,
    coreScale: 0.85, // smaller core
    coreGlow: 0.3, // low rim glow so the core stays dark against white
    particleBlending: "normal", // additive is invisible on white
    markColor: "#1a1d21", // dark mark on white
    particleSize: 0.05,
    particleAlpha: 0.85,
    bloomStrengthScale: 0.0, // bloom would blow out the white bg — off
    bloomThreshold: 1.0,
  },
});
