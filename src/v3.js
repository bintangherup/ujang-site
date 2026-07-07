/* Iteration 3 — unified: particles form the core (no separate mesh). Dark. */
import { initExperience } from "./engine.js";
import { scenes } from "./scenes.v3.js";

initExperience({
  scenes,
  theme: {
    bg: "#000000",
    fog: 0.055,
    particleCore: true, // <- no core mesh; particles become the orb
    particleMark: true, // intro & finale assemble into the Ujang mark
    particleCount: 12000, // denser so the mark/orb reads solid
    particleSize: 0.032,
    particleAlpha: 0.9,
    particleBlending: "additive",
    markColor: "#ffffff",
    bloomStrengthScale: 0.9,
    bloomThreshold: 0.15,
    bloomRadius: 0.7,
  },
});
