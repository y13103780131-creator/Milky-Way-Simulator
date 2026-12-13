"use strict";

/** @param {number} value */
function galaxyClamp(value) {
  return Math.min(1, Math.max(0, value));
}

/** @param {number} min @param {number} max @param {number} value */
function galaxySmooth(min, max, value) {
  const t = galaxyClamp((value - min) / (max - min));
  return t * t * (3 - 2 * t);
}

// Reid et al. 2019, ApJ 885:131, Table 2 and §3.2, https://arxiv.org/pdf/1910.03357
// beta increases with Galactic rotation. In the atlas XZ plane this DECREASES atan2(z,x).
const GALACTIC_FRAME = { sun: [45, 1.2, -24], solarLy: 26600, lyPerKpc: 3261.56, fitR0: 8.15 };
const DEG = Math.PI / 180;
const SUN_ANGLE = Math.atan2(GALACTIC_FRAME.sun[2], GALACTIC_FRAME.sun[0]);
const ARM_UNITS = Math.hypot(GALACTIC_FRAME.sun[0], GALACTIC_FRAME.sun[2]) / GALACTIC_FRAME.fitR0;
// Adopt 30° within the 28–33° interval of Wegg, Gerhard & Portail (2015).
const GALAXY_BAR = SUN_ANGLE - 30 * DEG;
const BAR_X = Math.cos(GALAXY_BAR), BAR_Z = Math.sin(GALAXY_BAR);

// fit: parallax beta limits, kink beta, kink radius (kpc), pitches before/after, 1σ width (kpc).
// span, label beta, palette and brightness are display choices. Local is a short segment.
const GALAXY_ARMS = [
  { id:"norma", fit:[5,54,18,4.46,-1,19.5,.14], span:[-289,76], label:44, color:"#f59b89", mass:.78 },
  { id:"scutum", fit:[0,104,23,4.91,14.1,12.1,.23], span:[-392,113], label:92, color:"#80baff", mass:1 },
  { id:"sagittarius", fit:[2,97,24,6.04,17.1,1,.27], span:[-349,203], label:-48, color:"#e0a1ff", mass:.86 },
  { id:"orion", fit:[-8,34,9,8.26,11.4,11.4,.31], span:[-24,48], label:15, color:"#65ebca", mass:.74 },
  { id:"perseus", fit:[-23,115,40,8.87,10.3,8.7,.35], span:[-244,223], label:72, color:"#ffe1a3", mass:.98 },
  { id:"outer", fit:[-16,71,18,12.24,3,9.4,.65], span:[-226,71], label:-74, color:"#a1adff", mass:.66 },
];

/** @typedef {typeof GALAXY_ARMS[number]} SpiralArm */
/** @param {number} r @param {number} delta @param {number} pitch */
function spiralRadius(r, delta, pitch) {
  return r * Math.exp(-delta * DEG * Math.tan(pitch * DEG));
}

/** @param {SpiralArm} arm @param {number} beta @returns {number} */
function armRadiusKpc(arm, beta) {
  const [lo, hi, kink, radius, before, after] = arm.fit;
  /** @param {number} b */
  const fit = b => spiralRadius(radius, b - kink, b <= kink ? before : after);
  // Explicit visual continuations outside parallax coverage. Never edit target positions.
  switch (arm.id) {
    case "sagittarius":
      if (beta < -33) return spiralRadius(fit(-33), beta + 33, 10);
      if (beta > hi) return spiralRadius(fit(hi), beta - hi, 12);
      break;
    case "norma":
      if (beta < lo) {
        // Hypothetical far-side connection to the Outer segment one turn away.
        const outer = GALAXY_ARMS.find(a => a.id === "outer");
        if (!outer) throw new Error('Missing Outer arm');
        const join = outer.fit[1] - 360;
        return fit(lo) * (armRadiusKpc(outer, outer.fit[1]) / fit(lo)) ** ((beta - lo) / (join - lo));
      }
      break;
    case "outer":
      if (beta < lo) return spiralRadius(fit(lo), beta - lo, 9);
      break;
    case "scutum":
      if (beta < -90) return spiralRadius(fit(-90), beta + 90, 11);
      break;
    case "perseus":
      if (beta > hi) return spiralRadius(fit(hi), beta - hi, 16);
      break;
  }
  return fit(beta);
}

/** @param {SpiralArm} arm @param {number} beta */
function armSample(arm, beta) {
  const r = armRadiusKpc(arm, beta);
  const theta = SUN_ANGLE - beta * DEG;
  const radius = r * ARM_UNITS;
  const slope = (armRadiusKpc(arm, beta - .01) - armRadiusKpc(arm, beta + .01)) / (.02 * DEG * r);
  const normal = 1 / Math.hypot(1, slope);
  const sigma = Math.max(.08, arm.fit[6] + .042 * (r - arm.fit[3])) * ARM_UNITS;
  const x = Math.cos(theta), z = Math.sin(theta);
  return { beta, radius, sigma, normal, x: radius*x, z: radius*z,
    nx: (x + slope*z)*normal, nz: (z - slope*x)*normal,
    covered: beta >= arm.fit[0] && beta <= arm.fit[1] };
}

// Bucket by azimuth once at startup. Multiple windings can occupy the same ray.
const ARM_STEPS = 8;
/** @type {{arm:SpiralArm,radius:number,normal:number,t:number,breadth:number,fade:number,phase:number}[][]} */
const ARM_RAYS = Array.from({length:360*ARM_STEPS}, () => []);
/** @param {number} tick */
function rayIndex(tick) {
  return ((tick % ARM_RAYS.length) + ARM_RAYS.length) % ARM_RAYS.length;
}
for (const [index, arm] of GALAXY_ARMS.entries()) {
  const [start, end] = arm.span;
  for (let tick = start*ARM_STEPS; tick <= end*ARM_STEPS; tick++) {
    if (arm.id === "norma" && tick === start*ARM_STEPS) continue;
    const beta = tick / ARM_STEPS;
    const sample = armSample(arm, beta);
    const left = arm.id === "norma" ? 1 : galaxySmooth(0, arm.id === "orion" ? 16 : 76, beta-start);
    const right = arm.id === "outer" ? 1 : galaxySmooth(0, 18, end-beta);
    ARM_RAYS[rayIndex(tick)].push({
      arm, radius:sample.radius, normal:sample.normal, t:(beta-start)/(end-start),
      breadth:Math.max(2.2, sample.sigma * 1.55), fade:left*right*arm.mass, phase:index*1.63,
    });
  }
}
/** @param {number} angle */
function armRay(angle) {
  const tick = Math.round((SUN_ANGLE-angle) / DEG * ARM_STEPS);
  return ARM_RAYS[rayIndex(tick)];
}
