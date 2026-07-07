import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { RGBShiftShader } from "three/examples/jsm/shaders/RGBShiftShader.js";
import Lenis from "lenis";
import Snap from "lenis/snap";
import { coreVertex, coreFragment, simplex } from "./shaders.js";
import { buildForms } from "./forms.js";
import { mountScramble, revealCopy } from "./ui.js";

/* ------------------------------------------------------------------ *
 *  Shared scroll-driven 3D engine for Ujang.
 *  Each design iteration calls initExperience({ scenes, theme }); the
 *  narrative structure is identical, only the look changes.
 * ------------------------------------------------------------------ */

const THEME_DEFAULTS = {
  bg: "#05070d",
  fog: 0.06,
  coreScale: 1.3, // icosahedron radius
  coreGlow: 1.4, // fresnel rim brightness added to core
  particleBlending: "additive", // "additive" (dark bg) | "normal" (light bg)
  particleSize: 0.045,
  particleAlpha: 1.0, // global multiplier on point opacity
  particleCount: 4096,
  particleCore: false, // true = particles BECOME the core; no separate mesh
  particleMark: false, // true = intro & finale assemble into the Ujang mark
  markColor: "#ede7db", // stroke colour of the Ujang mark in nav + loader
  bloomStrengthScale: 1.0, // scales each scene's bloom value
  bloomRadius: 0.6,
  bloomThreshold: 0.2,
};

export function initExperience({ scenes, theme = {} }) {
  const T = { ...THEME_DEFAULTS, ...theme };
  const canvas = document.querySelector("#webgl");
  const sizes = { w: window.innerWidth, h: window.innerHeight };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(sizes.w, sizes.h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(new THREE.Color(T.bg), 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color(T.bg).getHex(), T.fog);

  const camera = new THREE.PerspectiveCamera(45, sizes.w / sizes.h, 0.1, 100);
  camera.position.set(0, 0, 6);
  scene.add(camera);

  /* ---------- Core ---------- */
  const coreUniforms = {
    uTime: { value: 0 },
    uDistort: { value: scenes[0].distort },
    uColorA: { value: new THREE.Color(scenes[0].colorA) },
    uColorB: { value: new THREE.Color(scenes[0].colorB) },
    uFresnel: { value: scenes[0].fresnel },
    uGlow: { value: T.coreGlow },
  };
  // When particleCore is on, the particles form the core themselves, so we
  // skip the solid mesh entirely. coreUniforms still hold the shared color/
  // distortion values that the particle shader reads.
  let core = null;
  if (!T.particleCore) {
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: coreVertex,
      fragmentShader: coreFragment,
      uniforms: coreUniforms,
    });
    core = new THREE.Mesh(new THREE.IcosahedronGeometry(T.coreScale, 48), coreMat);
    scene.add(core);
  }

  /* ---------- Particles (morph between forms) ---------- */
  const COUNT = T.particleCount;
  const forms = buildForms(COUNT, { core: T.particleCore, mark: T.particleMark });
  const seeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) seeds[i] = Math.random();

  const aFrom = new THREE.BufferAttribute(forms[0].slice(), 3);
  const aTo = new THREE.BufferAttribute(forms[1].slice(), 3);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", aFrom);
  pGeo.setAttribute("aFrom", aFrom);
  pGeo.setAttribute("aTo", aTo);
  pGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  pGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);

  const pUniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uColor: { value: new THREE.Color(scenes[0].particle) },
    uColorA: { value: new THREE.Color(scenes[0].colorA) },
    uColorB: { value: new THREE.Color(scenes[0].colorB) },
    uSize: { value: sizes.h * T.particleSize },
    uAlpha: { value: T.particleAlpha },
    uCoreness: { value: scenes[0].coreness ?? 0 }, // how orb-like right now
    uDistort: { value: scenes[0].distort },
  };
  const pMat = new THREE.ShaderMaterial({
    uniforms: pUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.particleBlending === "normal" ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aFrom;
      attribute vec3 aTo;
      attribute float aSeed;
      uniform float uTime; uniform float uMorph; uniform float uSize;
      uniform float uCoreness; uniform float uDistort;
      varying float vAlpha; varying float vNoise;
      ${simplex}
      void main() {
        float m = clamp(uMorph * 1.35 - aSeed * 0.35, 0.0, 1.0);
        m = m * m * (3.0 - 2.0 * m);
        vec3 p = mix(aFrom, aTo, m);

        // When the field is in its "core" shape, push each point along its
        // radius by animated noise — gives the orb a living, crystalline skin.
        float n = snoise(p * 1.6 + uTime * 0.25) + 0.5 * snoise(p * 3.2 - uTime * 0.15);
        vNoise = n;
        vec3 dir = normalize(p + 0.0001);
        p += dir * n * uDistort * 0.45 * uCoreness;

        // idle drift only when dispersed (fades out as it becomes the core)
        float drift = 1.0 - uCoreness;
        p.x += sin(uTime * 0.5 + aSeed * 6.2831) * 0.05 * drift;
        p.y += cos(uTime * 0.4 + aSeed * 6.2831) * 0.05 * drift;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (1.0 / -mv.z) * (0.5 + aSeed);
        vAlpha = 0.35 + 0.65 * aSeed;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uColorA; uniform vec3 uColorB;
      uniform float uAlpha; uniform float uCoreness;
      varying float vAlpha; varying float vNoise;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d) * vAlpha * uAlpha;
        // core shape → crystalline color gradient; dispersed → flat particle color
        vec3 grad = mix(uColorA, uColorB, smoothstep(-1.0, 1.0, vNoise));
        vec3 col = mix(uColor, grad, uCoreness);
        gl_FragColor = vec4(col, a);
      }
    `,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);
  let currentSeg = 0;

  /* ---------- Post-processing ---------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(sizes.w, sizes.h),
    0.9,
    T.bloomRadius,
    T.bloomThreshold
  );
  composer.addPass(bloom);
  const rgbShift = new ShaderPass(RGBShiftShader);
  rgbShift.uniforms.amount.value = 0.0015;
  composer.addPass(rgbShift);

  /* ---------- Scroll ---------- */
  const state = { progress: 0, transition: 0, target: new THREE.Vector3(0, 0, 6), coreY: 0 };
  const lenis = new Lenis({ lerp: reduceMotion ? 1 : 0.09, smoothWheel: !reduceMotion });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  let lastProgress = 0;
  lenis.on("scroll", ({ progress }) => {
    state.progress = progress ?? 0;
  });

  // Scroll snap: each scene acts as a stopper. `mandatory` catches every scene
  // once scrolling settles; the eased duration lets the transition still read.
  const snap = new Snap(lenis, {
    type: "mandatory",
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  snap.addElements(document.querySelectorAll(".scene"), { align: "start" });

  const _cA = new THREE.Color();
  const _cB = new THREE.Color();
  const _cP = new THREE.Color();
  function applyScene(p) {
    const n = scenes.length;
    const fpos = p * (n - 1);
    const i = Math.min(Math.floor(fpos), n - 2);
    const t = fpos - i;
    const a = scenes[i];
    const b = scenes[i + 1];
    const smooth = t * t * (3 - 2 * t);

    const distort = THREE.MathUtils.lerp(a.distort, b.distort, smooth);
    coreUniforms.uDistort.value = distort;
    coreUniforms.uFresnel.value = THREE.MathUtils.lerp(a.fresnel, b.fresnel, smooth);
    _cA.set(a.colorA).lerp(_cB.set(b.colorA), smooth);
    coreUniforms.uColorA.value.copy(_cA);
    pUniforms.uColorA.value.copy(_cA);
    _cA.set(a.colorB).lerp(_cB.set(b.colorB), smooth);
    coreUniforms.uColorB.value.copy(_cA);
    pUniforms.uColorB.value.copy(_cA);
    _cP.set(a.particle).lerp(_cB.set(b.particle), smooth);
    pUniforms.uColor.value.copy(_cP);
    pUniforms.uDistort.value = distort;
    pUniforms.uCoreness.value = THREE.MathUtils.lerp(a.coreness ?? 0, b.coreness ?? 0, smooth);

    if (i !== currentSeg) {
      currentSeg = i;
      aFrom.copyArray(forms[i]);
      aTo.copyArray(forms[i + 1]);
      aFrom.needsUpdate = true;
      aTo.needsUpdate = true;
    }
    pUniforms.uMorph.value = t;

    state.coreY = THREE.MathUtils.lerp(a.coreY, b.coreY, smooth);
    // camera orbits by elevation: 0deg = side/front view, 90deg = straight down.
    // Distance is camZ; we place the camera on that pitched arc around the target.
    const dist = THREE.MathUtils.lerp(a.camZ, b.camZ, smooth);
    const elev = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.elev ?? 0, b.elev ?? 0, smooth));
    const lookY = state.coreY * 0.4;
    state.target.set(0, lookY + dist * Math.sin(elev), dist * Math.cos(elev));
    bloom.strength = THREE.MathUtils.lerp(a.bloom, b.bloom, smooth) * T.bloomStrengthScale;
  }

  /* ---------- Loop ---------- */
  const clock = new THREE.Clock();
  let prevEt = 0;
  let spin = 0; // accumulated dispersed-phase spin (mark mode)
  function tick() {
    const et = clock.getElapsedTime();
    const dt = Math.min(et - prevEt, 0.1);
    prevEt = et;
    const dp = Math.abs(state.progress - lastProgress);
    lastProgress = state.progress;
    state.transition += (dp * 60 - state.transition) * 0.1;

    applyScene(state.progress);
    coreUniforms.uTime.value = et;
    pUniforms.uTime.value = et;

    if (core) {
      core.rotation.y = et * 0.08;
      core.rotation.x = Math.sin(et * 0.15) * 0.1;
      core.position.y += (state.coreY - core.position.y) * 0.06;
    }
    // when the particles ARE the core, drift the whole field to coreY and spin it
    particles.position.y += (state.coreY * (T.particleCore ? 1 : 0) - particles.position.y) * 0.06;
    if (T.particleMark) {
      // the mark is a flat drawing — it must face the camera when assembled.
      // Only spin while dispersed; scale visible rotation by (1 - coreness) so
      // it eases back to front-facing as the mark reforms.
      const coreness = pUniforms.uCoreness.value;
      spin += dt * 0.28 * (1 - coreness);
      particles.rotation.y = spin * (1 - coreness);
    } else {
      particles.rotation.y = et * (T.particleCore ? 0.05 : 0.02);
    }

    rgbShift.uniforms.amount.value = 0.0012 + Math.min(state.transition, 1) * 0.006;

    camera.position.x += (state.target.x - camera.position.x) * 0.05;
    camera.position.y += (state.target.y - camera.position.y) * 0.05;
    camera.position.z += (state.target.z - camera.position.z) * 0.05;
    camera.lookAt(0, state.coreY * 0.5, 0);

    composer.render();
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", () => {
    sizes.w = window.innerWidth;
    sizes.h = window.innerHeight;
    camera.aspect = sizes.w / sizes.h;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.w, sizes.h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.setSize(sizes.w, sizes.h);
    pUniforms.uSize.value = sizes.h * T.particleSize;
  });

  /* ---------- Boot ---------- */
  mountScramble();
  revealCopy();
  const loader = document.querySelector("#loader");
  const bar = loader.querySelector(".loader-bar i");
  let loaded = 0;
  const fakeLoad = setInterval(() => {
    loaded = Math.min(loaded + Math.random() * 18, 100);
    bar.style.width = loaded + "%";
    if (loaded >= 100) {
      clearInterval(fakeLoad);
      setTimeout(() => {
        loader.classList.add("done");
        lenis.start();
      }, 350);
    }
  }, 120);

  lenis.stop();
  applyScene(0);
  tick();
}
