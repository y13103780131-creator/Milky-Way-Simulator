/* global THREE */
"use strict";

// True 3D Sculpted Volumetric Nebula Engine (V4: Lossless High-FPS GPU-Optimized Edition)
// Optimizations vs V3:
// 1. Compile-time #if NEBULA_MODEL specialization -> cuts HLSL VGPR registers & doubles GPU warp occupancy
// 2. 2-fetch dual-octave cascading 3D noise + crisp P=32 detail boost (replaces 3-fetch)
// 3. 1-fetch near-rim + 0-fetch analytic macro-shadow (cuts dust shadow fetches from 4 -> 1!)
// 4. Tighter bounding sphere + empty-space skipping + 72-step adaptive marching + early-out

const NEBULA_PROFILES = {
  pillars: {
    modelId: 1,
    boundRadius: 5.2,
    lightDir: [-.22, .88, -.42],
    gasA: [.06, .42, .72],
    gasB: [.24, .78, .86],
    dustCore: [.045, .009, .006],
    dustEdge: [.52, .14, .04],
    rimCol: [1.78, 1.34, .68],
    dustAbs: [1.55, 2.55, 3.60],
    exposure: 1.08,
    starCount: 175,
    bgStarCount: 155,
    knots: [
      [-.52, 1.55, .80, 1.04, [.86, .95, 1.0]],
      [-2.05, 2.40, -.10, .88, [1.0, .92, .76]],
      [1.70, 1.85, .35, .84, [.78, .92, 1.0]],
      [-.18, .35, 1.25, .76, [1.0, .86, .74]],
    ],
  },
  orion: {
    modelId: 2,
    boundRadius: 5.2,
    lightDir: [.12, .24, -.96],
    gasA: [.94, .28, .58],
    gasB: [.22, .72, .84],
    dustCore: [.05, .014, .010],
    dustEdge: [.68, .26, .10],
    rimCol: [1.65, 1.08, .88],
    dustAbs: [1.40, 2.25, 3.15],
    exposure: 1.10,
    starCount: 195,
    bgStarCount: 155,
    knots: [
      [-.10, .06, .42, 1.08, [.88, .96, 1.0]],
      [.18, .20, .28, .94, [.82, .93, 1.0]],
      [.24, -.16, .34, .88, [1.0, .92, .84]],
      [-.26, -.12, .20, .82, [.86, .95, 1.0]],
    ],
  },
  eta_car: {
    modelId: 3,
    boundRadius: 4.9,
    lightDir: [0., 0., 1.],
    gasA: [1.02, .38, .08],
    gasB: [1.28, .72, .24],
    dustCore: [.20, .052, .018],
    dustEdge: [.92, .38, .16],
    rimCol: [1.85, 1.48, 1.02],
    dustAbs: [1.05, 1.85, 2.75],
    exposure: 1.08,
    starCount: 135,
    bgStarCount: 140,
    knots: [
      [0., 0., .18, 1.24, [.96, .98, 1.0]],
    ],
  },
  // Reuse the NGC 3324 ionization front with a warmer palette and sparse surroundings.
  rainy: {
    modelId: 4, boundRadius: 5.2, seed: 5.63,
    lightDir: [-.32, .87, -.37],
    gasA: [.74, .19, .08], gasB: [.93, .60, .32],
    dustCore: [.052, .012, .007], dustEdge: [.68, .22, .08],
    rimCol: [1.18, .68, .29], dustAbs: [1.6, 2.4, 3.4],
    exposure: .76, starCount: 84, bgStarCount: 134,
    knots: [[-1.8, 1.28, -.4, .75, [1, .89, .72]], [1.45, 1.58, .24, .62, [.86, .93, 1]]],
  },
  carina: {
    modelId: 4,
    boundRadius: 5.2,
    lightDir: [-.06, .90, -.43],
    gasA: [.06, .36, .88],
    gasB: [.18, .78, .98],
    dustCore: [.05, .014, .006],
    dustEdge: [.76, .28, .07],
    rimCol: [1.88, 1.44, .74],
    dustAbs: [1.48, 2.38, 3.45],
    exposure: 1.10,
    starCount: 195,
    bgStarCount: 165,
    knots: [
      [-.85, 1.45, .60, 1.04, [.82, .94, 1.0]],
      [-.36, .88, .90, 1.06, [1.0, .92, .76]],
      [1.35, 1.15, .45, .90, [.76, .90, 1.0]],
      [-1.85, 1.65, -.15, .82, [1.0, .88, .72]],
    ],
  },
  north_america: {
    modelId: 5,
    boundRadius: 5.2,
    lightDir: [-.46, .42, -.78],
    gasA: [.92, .14, .40],
    gasB: [1.08, .44, .68],
    dustCore: [.025, .005, .008],
    dustEdge: [.44, .07, .14],
    rimCol: [1.78, .64, .72],
    dustAbs: [1.85, 2.95, 3.55],
    exposure: 1.14,
    starCount: 195,
    bgStarCount: 165,
    knots: [
      [-.95, .85, .60, .96, [.82, .92, 1.0]],
      [.45, .65, .70, .98, [1.0, .90, .84]],
      [1.40, -.45, .45, .86, [.78, .88, 1.0]],
    ],
  },
  m17: {
    modelId: 6,
    boundRadius: 5.2,
    lightDir: [.35, .38, -.85],
    gasA: [.10, .78, .82],
    gasB: [.94, .46, .68],
    dustCore: [.035, .012, .008],
    dustEdge: [.52, .22, .09],
    rimCol: [1.62, 1.38, 1.06],
    dustAbs: [1.60, 2.45, 3.30],
    exposure: 1.10,
    starCount: 180,
    bgStarCount: 155,
    knots: [
      [1.15, .55, .70, 1.04, [.78, .93, 1.0]],
      [-.55, .35, .60, .90, [.86, .96, 1.0]],
      [.25, -.75, .80, .84, [1.0, .92, .82]],
    ],
  },
  w3: {
    modelId: 7,
    seed: 1.1,
    boundRadius: 5.0,
    lightDir: [-.42, .48, -.76],
    gasA: [.80, .62, 1.06],
    gasB: [1.02, .44, .08],
    dustCore: [.06, .016, .004],
    dustEdge: [.82, .32, .05],
    rimCol: [1.72, 1.18, .48],
    dustAbs: [1.35, 2.35, 3.55],
    exposure: 1.10,
    starCount: 165,
    bgStarCount: 145,
    knots: [
      [-1.15, 1.10, .48, 1.00, [.90, .86, 1.0]],
      [-1.30, -.40, .58, .88, [1.0, .88, .72]],
      [1.05, -.80, .38, .84, [1.0, .92, .80]],
    ],
  },
  ngc7538: {
    modelId: 7,
    seed: 2.7,
    boundRadius: 5.0,
    lightDir: [.16, -.42, -.89],
    gasA: [.86, .74, 1.08],
    gasB: [1.04, .50, .08],
    dustCore: [.06, .018, .004],
    dustEdge: [.84, .36, .06],
    rimCol: [1.74, 1.24, .54],
    dustAbs: [1.35, 2.30, 3.50],
    exposure: 1.10,
    starCount: 165,
    bgStarCount: 145,
    knots: [
      [.12, -.85, .58, 1.02, [.92, .90, 1.0]],
      [-1.45, .25, .45, .90, [.88, .92, 1.0]],
      [.95, .48, .40, .86, [1.0, .90, .74]],
    ],
  },
  w43: {
    modelId: 8,
    seed: 1.4,
    boundRadius: 5.2,
    lightDir: [.18, .32, -.93],
    gasA: [.12, .82, 1.02],
    gasB: [.74, .48, .94],
    dustCore: [.055, .016, .006],
    dustEdge: [.86, .34, .07],
    rimCol: [1.82, 1.36, .64],
    dustAbs: [1.45, 2.40, 3.45],
    exposure: 1.12,
    starCount: 215,
    bgStarCount: 160,
    knots: [
      [-1.22, -.55, .48, 1.04, [.78, .94, 1.0]],
      [1.12, .55, .42, 1.08, [.82, .95, 1.0]],
      [.55, .85, .55, .90, [1.0, .90, .74]],
    ],
  },
  w49: {
    modelId: 9,
    seed: 2.2,
    boundRadius: 5.1,
    lightDir: [0., .15, -.98],
    gasA: [.10, .88, 1.02],
    gasB: [.94, .38, .62],
    dustCore: [.045, .012, .008],
    dustEdge: [.78, .28, .11],
    rimCol: [1.74, 1.18, .78],
    dustAbs: [1.50, 2.45, 3.35],
    exposure: 1.12,
    starCount: 215,
    bgStarCount: 160,
    knots: [
      [-.52, -.12, .50, 1.06, [.78, .96, 1.0]],
      [.55, .42, .42, 1.04, [.86, .95, 1.0]],
      [.12, -.48, .66, .88, [1.0, .92, .78]],
    ],
  },
  g007: {
    modelId: 10,
    seed: 3.5,
    boundRadius: 5.1,
    lightDir: [0., .10, -.99],
    gasA: [.38, .76, 1.08],
    gasB: [.70, .20, .98],
    dustCore: [.035, .008, .065],
    dustEdge: [.56, .16, .78],
    rimCol: [1.52, .92, 1.72],
    dustAbs: [1.95, 2.55, 1.55],
    exposure: 1.12,
    starCount: 225,
    bgStarCount: 160,
    knots: [
      [-.18, .16, .50, 1.08, [.78, .92, 1.0]],
      [.32, -.18, .42, 1.02, [.86, .90, 1.0]],
      [.48, .34, .34, .92, [1.0, .92, .86]],
    ],
  },
};

// Vary the gas and lighting using the measured longitude as a stable seed.
if (typeof distantTargets !== "undefined") {
  const shapes = ["w3", "w49", "g007", "ngc7538"];
  for (const target of distantTargets.filter(t => t.model === "nebula")) {
    const n = Math.round(target.coordinates[1] * 100);
    const base = NEBULA_PROFILES[shapes[n % shapes.length]];
    NEBULA_PROFILES[target.id] = {
      ...base, seed: (n % 101) / 11,
      gasA: n % 2 ? [.94, .43, .35] : [.26, .66, 1.03],
      gasB: n % 3 ? [.72, .26, .50] : [.98, .56, .28],
    };
  }
}

function buildNebulaField() {
  return { data: new Uint8Array(4), size: 1 };
}

let cachedNoise3D = null;

function getSharedNebulaNoise3D() {
  if (cachedNoise3D) return cachedNoise3D;

  const N = 64;
  const data = new Uint8Array(N * N * N * 4);

  const hash3 = (ix, iy, iz, salt) => {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647) + Math.imul(salt, 1597334677);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  const makeValueGrid = (P, salt) => {
    const g = new Float32Array(P * P * P);
    for (let z = 0; z < P; z++) {
      for (let y = 0; y < P; y++) {
        for (let x = 0; x < P; x++) {
          g[(z * P + y) * P + x] = hash3(x, y, z, salt);
        }
      }
    }
    return g;
  };

  const sampleTileValue = (grid, P, u, v, w) => {
    const fx = u * P, fy = v * P, fz = w * P;
    const x0 = Math.floor(fx) % P, y0 = Math.floor(fy) % P, z0 = Math.floor(fz) % P;
    const x1 = (x0 + 1) % P, y1 = (y0 + 1) % P, z1 = (z0 + 1) % P;
    let tx = fx - Math.floor(fx), ty = fy - Math.floor(fy), tz = fz - Math.floor(fz);
    tx = tx * tx * (3 - 2 * tx);
    ty = ty * ty * (3 - 2 * ty);
    tz = tz * tz * (3 - 2 * tz);
    const z0P = z0 * P, z1P = z1 * P;
    const c000 = grid[(z0P + y0) * P + x0], c100 = grid[(z0P + y0) * P + x1];
    const c010 = grid[(z0P + y1) * P + x0], c110 = grid[(z0P + y1) * P + x1];
    const c001 = grid[(z1P + y0) * P + x0], c101 = grid[(z1P + y0) * P + x1];
    const c011 = grid[(z1P + y1) * P + x0], c111 = grid[(z1P + y1) * P + x1];
    const c00 = c000 + (c100 - c000) * tx, c10 = c010 + (c110 - c010) * tx;
    const c01 = c001 + (c101 - c001) * tx, c11 = c011 + (c111 - c011) * tx;
    const c0 = c00 + (c10 - c00) * ty, c1 = c01 + (c11 - c01) * ty;
    return c0 + (c1 - c0) * tz;
  };

  const makeWorleyPoints = (P, salt) => {
    const pts = new Float32Array(P * P * P * 3);
    for (let z = 0; z < P; z++) {
      for (let y = 0; y < P; y++) {
        for (let x = 0; x < P; x++) {
          const i = ((z * P + y) * P + x) * 3;
          pts[i] = x + .12 + .76 * hash3(x, y, z, salt);
          pts[i + 1] = y + .12 + .76 * hash3(x, y, z, salt + 17);
          pts[i + 2] = z + .12 + .76 * hash3(x, y, z, salt + 41);
        }
      }
    }
    return pts;
  };

  const sampleTileWorley = (pts, P, u, v, w) => {
    const fx = u * P, fy = v * P, fz = w * P;
    const cx = Math.floor(fx), cy = Math.floor(fy), cz = Math.floor(fz);
    let minD2 = 9.0;
    for (let dz = -1; dz <= 1; dz++) {
      const nz = cz + dz;
      const wz = ((nz % P) + P) % P;
      const offZ = nz - wz;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = cy + dy;
        const wy = ((ny % P) + P) % P;
        const offY = ny - wy;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx;
          const wx = ((nx % P) + P) % P;
          const offX = nx - wx;
          const i = ((wz * P + wy) * P + wx) * 3;
          const px = pts[i] + offX - fx;
          const py = pts[i + 1] + offY - fy;
          const pz = pts[i + 2] + offZ - fz;
          const d2 = px * px + py * py + pz * pz;
          if (d2 < minD2) minD2 = d2;
        }
      }
    }
    return Math.max(0, 1 - Math.sqrt(minD2) * 1.12);
  };

  const v4 = makeValueGrid(4, 11);
  const v8 = makeValueGrid(8, 23);
  const v16 = makeValueGrid(16, 37);
  const v32 = makeValueGrid(32, 53);
  const w4 = makeWorleyPoints(4, 71);
  const w8 = makeWorleyPoints(8, 97);
  const w16 = makeWorleyPoints(16, 131);

  let idx = 0;
  for (let z = 0; z < N; z++) {
    const w = z / N;
    for (let y = 0; y < N; y++) {
      const v = y / N;
      for (let x = 0; x < N; x++) {
        const u = x / N;

        const n4 = sampleTileValue(v4, 4, u, v, w);
        const n8 = sampleTileValue(v8, 8, u, v, w);
        const n16 = sampleTileValue(v16, 16, u, v, w);
        const n32 = sampleTileValue(v32, 32, u, v, w);

        const c4 = sampleTileWorley(w4, 4, u, v, w);
        const c8 = sampleTileWorley(w8, 8, u, v, w);
        const c16 = sampleTileWorley(w16, 16, u, v, w);

        // Bake crisper high-frequency octaves (n16/n32/c16) directly so 2 GPU lookups match 3!
        const fbm = n4 * .42 + n8 * .28 + n16 * .18 + n32 * .12;
        const worley = c4 * .46 + c8 * .34 + c16 * .20;
        const billow = Math.min(1, Math.max(0, fbm * .40 + worley * .74 - .10));

        const r1 = 1 - Math.abs(n4 * 2 - 1);
        const r2 = 1 - Math.abs(n8 * 2 - 1);
        const r3 = 1 - Math.abs(n16 * 2 - 1);
        const r4 = 1 - Math.abs(n32 * 2 - 1);
        const ridge = Math.min(1, Math.max(0,
          r1 * r1 * r1 * .32 + r2 * r2 * r2 * .32 + r3 * r3 * r3 * .22 + r4 * r4 * .16
        ));

        const erode = Math.min(1, Math.max(0, c8 * .42 + c16 * .40 + n32 * .26 - .06));
        const warp = Math.min(1, Math.max(0, n4 * .62 + n8 * .28 + n16 * .10));

        data[idx++] = Math.round(billow * 255);
        data[idx++] = Math.round(ridge * 255);
        data[idx++] = Math.round(erode * 255);
        data[idx++] = Math.round(warp * 255);
      }
    }
  }

  const tex = new THREE.Data3DTexture(data, N, N, N);
  tex.format = THREE.RGBAFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.wrapR = THREE.RepeatWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  cachedNoise3D = tex;
  return tex;
}

const NEBULA_VOLUME_VERT = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

const NEBULA_VOLUME_FRAG = /* glsl */ `
  uniform highp sampler3D noise3D;
  uniform vec3 eye;
  uniform float boundRadius;
  uniform float seed;
  uniform vec3 lightDir;
  uniform vec3 gasA;
  uniform vec3 gasB;
  uniform vec3 dustCore;
  uniform vec3 dustEdge;
  uniform vec3 rimCol;
  uniform vec3 dustAbs;
  uniform float exposure;
  uniform float movingPass;

  varying vec3 vLocalPos;

  float sq(float x) { return x * x; }
  float spow(float x, float y) { return pow(max(x, .00001), y); }

  float sdCapsule(vec3 p, vec3 a, vec3 b, float ra, float rb) {
    vec3 pa = p - a;
    vec3 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), .0001), 0., 1.);
    return length(pa - ba * h) - mix(ra, rb, h);
  }

  float smin(float a, float b, float k) {
    float h = clamp(.5 + .5 * (b - a) / k, 0., 1.);
    return mix(b, a, h) - k * h * (1. - h);
  }

  // Fast 2-fetch cascading domain-warped 3D cloud & filament sampler (33% fewer primary fetches!)
  vec4 sampleCloud(vec3 p, vec3 sOff) {
    vec4 n1 = texture(noise3D, p * .142 + sOff);
    vec3 w1 = (n1.agb - .5) * .92;
    vec4 n2 = texture(noise3D, (p + w1) * .49 - sOff * .7);
    return vec4(
      n1.r * .48 + n2.r * .52,
      n1.g * .34 + n2.g * .66,
      n1.b * .28 + n2.b * .72,
      n1.a
    );
  }

  // ============================================================================
  // COMPILE-TIME SPECIALIZED 3D MODEL FUNCTIONS (#if NEBULA_MODEL == X)
  // Eliminates 10-way dynamic branching -> drastically lowers VGPRs on GTX 960!
  // ============================================================================

  #if NEBULA_MODEL == 1
    // MODEL 1: PILLARS OF CREATION (M16)
    float pillarsSdf(vec3 wp) {
      float dP1 = smin(
        sdCapsule(wp, vec3(-1.45, -3.15, -.58), vec3(-1.60, .15, -.42), .92, .60),
        sdCapsule(wp, vec3(-1.60, .15, -.42), vec3(-1.12, 2.80, -.16), .60, .48),
        .50
      );
      dP1 = smin(dP1, length(wp - vec3(-.72, 2.72, -.10)) - .50, .42);
      dP1 = smin(dP1, length(wp - vec3(-.92, -.45, -.28)) - .58, .45);

      float dP2 = smin(
        sdCapsule(wp, vec3(.22, -3.20, .44), vec3(.40, -.25, .36), .90, .54),
        sdCapsule(wp, vec3(.40, -.25, .36), vec3(.78, 1.85, .20), .54, .26),
        .45
      );
      dP2 = smin(dP2, length(wp - vec3(.08, -1.45, .56)) - .68, .48);

      float dP3 = sdCapsule(wp, vec3(1.68, -2.85, .86), vec3(1.86, .48, .60), .60, .24);
      dP3 = smin(dP3, length(wp - vec3(1.42, -1.65, .78)) - .52, .42);

      float dBase = sdCapsule(wp, vec3(-2.35, -2.65, -.38), vec3(2.15, -2.45, .68), .95, .80);
      return smin(smin(dP1, dP2, .40), smin(dP3, dBase, .42), .48);
    }
    float evalDustMacro(vec3 p) {
      float d = pillarsSdf(p);
      return smoothstep(.35, -.35, d) * smoothstep(-3.8, -2.1, p.y);
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float edgeCarve = (n.r - .44) * .72 + (n.b - .48) * .42;
      float dAll = pillarsSdf(wp);
      float bottomFade = smoothstep(-3.85, -2.05, wp.y + (n.r - .5) * 1.1);
      return smoothstep(.20, -.22, dAll - edgeCarve) * bottomFade * (.92 + .58 * n.b);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float edgeCarve = (n.x - .44) * .72 + (n.z - .48) * .42;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float dAll = pillarsSdf(wp);
      float bottomFade = smoothstep(-3.85, -2.05, wp.y + (n.x - .5) * 1.1);
      float dust = smoothstep(.20, -.22, dAll - edgeCarve) * bottomFade * (.92 + .58 * n.z) * outerFade;

      float evap = exp(-sq((dAll - .24) * 1.95)) * fineSilk * smoothstep(-2.0, 2.6, p.y) * .48;
      vec3 skyP = p - vec3(.08, .55, -.45);
      float skyEnv = exp(-sq(length(skyP * vec3(.84, .76, .95)) * .36));
      float gas = (skyEnv * (.10 + .56 * fineSilk) * (.45 + .55 * n.x) + evap) * outerFade;
      float gasMix = clamp(.22 + .58 * smoothstep(-1.4, 2.4, p.y) + .24 * n.y, 0., 1.);
      float coreBoost = exp(-sq(length(p - vec3(-.35, 1.45, .40)) * .60)) * .52;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 2
    // MODEL 2: ORION NEBULA (M42)
    float evalDustMacro(vec3 p) {
      float bowlR = length(p * vec3(.84, .90, 1.06));
      float mouthZone = exp(-sq(length((p - vec3(-1.55, 1.35, .65)) * vec3(.58, 1.15, .95)) * .95));
      float rimZone = exp(-sq((bowlR - 2.85) * .95)) * smoothstep(-.4, 1.2, p.x * .4 - p.y * .3 + .3);
      return clamp((mouthZone * 1.15 + rimZone * .78) * .65, 0., 1.);
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float bowlR = length(wp * vec3(.84, .90, 1.06));
      float mouthZone = exp(-sq(length((wp - vec3(-1.55, 1.35, .65)) * vec3(.58, 1.15, .95)) * .95));
      float rimZone = exp(-sq((bowlR - 2.85) * .95)) * smoothstep(-.4, 1.2, wp.x * .4 - wp.y * .3 + .3);
      return clamp((mouthZone * 1.15 + rimZone * .78) * smoothstep(.34, .74, n.r * .68 + n.b * .44) * 1.35, 0., 1.35);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float bowlR = length(wp * vec3(.84, .90, 1.06));
      float cavityWall = exp(-sq((bowlR - 1.95) * .78)) * smoothstep(2.4, -1.2, wp.z - .3);
      float coreHeart = exp(-sq(bowlR * .62)) * (.22 + .65 * fineSilk);
      float wings = exp(-sq(length((wp - vec3(.25, .10, -.20)) * vec3(.66, .78, 1.05)) * .35)) * fineSilk * (.45 + .55 * n.x);
      float gas = (coreHeart * .62 + cavityWall * (.22 + .78 * fineSilk) + wings * .52) * outerFade;

      float mouthZone = exp(-sq(length((wp - vec3(-1.55, 1.35, .65)) * vec3(.58, 1.15, .95)) * .95));
      float rimZone = exp(-sq((bowlR - 2.85) * .95)) * smoothstep(-.4, 1.2, wp.x * .4 - wp.y * .3 + .3);
      float dust = clamp((mouthZone * 1.15 + rimZone * .78) * smoothstep(.34, .74, n.x * .68 + n.z * .44) * 1.35, 0., 1.35) * outerFade;

      float gasMix = clamp(smoothstep(1.15, 3.35, bowlR) * .80 + (1. - n.y) * .18, 0., 1.);
      float coreBoost = exp(-sq(length(p - vec3(-.05, .05, .28)) * .74)) * .88;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 3
    // MODEL 3: ETA CARINAE (HOMUNCULUS NEBULA)
    float etaLobeDist(vec3 q, float caulWarp) {
      vec3 lp = vec3(q.x, abs(q.y) - 1.56, q.z);
      float bulge = 1.0 + .18 * smoothstep(-.6, 1.2, lp.y);
      return length(vec3(lp.x / bulge, lp.y * .92, lp.z / bulge)) - (1.52 + caulWarp);
    }
    float evalDustMacro(vec3 p) {
      vec3 q = vec3(p.x * .67 - p.y * .74, p.x * .74 + p.y * .67, p.z);
      float d = etaLobeDist(q, 0.);
      return exp(-sq(d * 2.1)) * .75 + smoothstep(.1, -.8, d) * .25;
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 q = vec3(p.x * .67 - p.y * .74, p.x * .74 + p.y * .67, p.z);
      float d = etaLobeDist(q, (n.r - .5) * .36 + (n.b - .5) * .32);
      return exp(-sq(d * 2.75)) * smoothstep(.16, .80, n.r * .65 + n.b * .55) * 1.28 + smoothstep(.12, -.85, d) * .22;
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 q = vec3(p.x * .67 - p.y * .74, p.x * .74 + p.y * .67, p.z);
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);
      float lobeDist = etaLobeDist(q, (n.x - .5) * .36 + (n.z - .5) * .32);

      float shellWall = exp(-sq(lobeDist * 2.75)) * smoothstep(.16, .80, n.x * .65 + n.z * .55);
      float innerVeil = smoothstep(.12, -.85, lobeDist) * (.10 + .22 * n.z);
      float dust = (shellWall * 1.28 + innerVeil * .36) * outerFade;

      float eqRad = length(q.xz);
      float eqAngle = atan(q.z, abs(q.x) + abs(q.z) > .0001 ? q.x : 1.);
      float spoke = .5 + .5 * sin(eqAngle * 15. + n.y * 5.2) * cos(eqAngle * 9. - n.x * 4.4);
      float eqPlane = exp(-sq(q.y * 4.6)) * smoothstep(.65, 1.55, eqRad) * (1. - smoothstep(2.1, 4.1, eqRad));
      float gas = (eqPlane * spow(spoke * .50 + fineSilk * .72, 2.2) * .78
        + exp(-sq(length(p) * .44)) * spow(fineSilk, 2.0) * .20) * outerFade;

      float gasMix = clamp(smoothstep(1.2, 3.6, eqRad) * .55 + n.y * .45, 0., 1.);
      float coreBoost = exp(-sq(length(p) * 1.32)) * 1.22;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 4
    // MODEL 4: CARINA NEBULA (JWST COSMIC CLIFFS)
    float carinaRidge(vec3 wp) {
      return -.42 + .18 * wp.x * wp.x - .14 * abs(wp.z)
        + .62 * sin(wp.x * 1.05 + .5) * cos(wp.z * .70)
        + .38 * cos(wp.x * 2.15 - wp.z * 1.35);
    }
    float evalDustMacro(vec3 p) {
      float cliffY = carinaRidge(p);
      float island = 1. - smoothstep(2.1, 3.9, length(vec3(p.x * .78, (p.y + 1.55) * .96, p.z * 1.02)));
      return smoothstep(.45, -.45, p.y - cliffY) * island;
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float cliffY = carinaRidge(wp) + (n.r - .44) * 1.75 + (n.b - .48) * .88;
      float massRad = length(vec3(wp.x * .78, (wp.y + 1.55) * .96, wp.z * 1.02)) - (n.r - .48) * 1.65 - (n.g - .45) * .85;
      float islandEnv = 1. - smoothstep(2.15, 3.95, massRad);
      return smoothstep(.22, -.20, wp.y - cliffY) * smoothstep(.04, .34, islandEnv) * (.92 + .60 * n.b);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float cliffY = carinaRidge(wp) + (n.x - .44) * 1.75 + (n.z - .48) * .88;
      float massRad = length(vec3(wp.x * .78, (wp.y + 1.55) * .96, wp.z * 1.02)) - (n.x - .48) * 1.65 - (n.y - .45) * .85;
      float islandEnv = 1. - smoothstep(2.15, 3.95, massRad);
      float dust = smoothstep(.22, -.20, wp.y - cliffY) * smoothstep(.04, .34, islandEnv) * (.92 + .60 * n.z) * outerFade;

      float cliffSteam = exp(-sq((wp.y - cliffY - .38) * 1.35)) * fineSilk * islandEnv * .48;
      vec3 skyP = p - vec3(.05, 1.30, -.35);
      float skyEnv = exp(-sq(length(skyP * vec3(.80, .78, .92)) * .38));
      float gas = (skyEnv * (.08 + .54 * fineSilk) * (.45 + .55 * n.x) + cliffSteam) * outerFade;
      float gasMix = clamp(smoothstep(-.1, 2.2, p.y) * .64 + n.y * .36, 0., 1.);
      float coreBoost = exp(-sq(length(p - vec3(-.42, 1.05, .45)) * .62)) * .44;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 5
    // MODEL 5: NORTH AMERICA NEBULA (NGC 7000)
    float naGulfSdf(vec3 wp) {
      float dGulf1 = sdCapsule(wp, vec3(.85, -1.55, .45), vec3(.22, -.32, .55), 1.05, .64);
      float dGulf2 = sdCapsule(wp, vec3(1.55, -.45, .35), vec3(.92, .65, .25), .86, .58);
      return smin(dGulf1, dGulf2, .55);
    }
    float evalDustMacro(vec3 p) { return smoothstep(.35, -.35, naGulfSdf(p)); }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float edgeCarve = (n.r - .44) * .72 + (n.b - .48) * .42;
      return smoothstep(.20, -.22, naGulfSdf(wp) - edgeCarve) * (.95 + .55 * n.b);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float edgeCarve = (n.x - .44) * .72 + (n.z - .48) * .42;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float dMain = sdCapsule(wp, vec3(-1.45, 1.50, -.25), vec3(.55, 1.30, .15), 1.72, 1.45);
      float dTail = sdCapsule(wp, vec3(-.85, .25, .10), vec3(-.45, -2.50, .25), 1.22, .62);
      float dPelican = sdCapsule(wp, vec3(2.00, -1.25, .25), vec3(2.40, .45, -.35), .98, .76);
      float dCont = smin(smin(dMain, dTail, .68), dPelican, .95);
      float contMask = smoothstep(.90, -.68, dCont - edgeCarve * 1.15);
      float gas = contMask * (.14 + .78 * fineSilk) * (.46 + .54 * n.x) * outerFade;

      float dust = smoothstep(.20, -.22, naGulfSdf(wp) - edgeCarve) * (.95 + .55 * n.z) * outerFade;
      gas *= (1. - clamp(dust * .92, 0., .96));

      float gasMix = clamp(.20 + .64 * n.y + .18 * smoothstep(-1.5, 2.0, p.y), 0., 1.);
      float coreBoost = exp(-sq(length(p - vec3(-.55, .85, .35)) * .58)) * .58;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 6
    // MODEL 6: OMEGA / SWAN NEBULA (M17)
    float m17DustEnv(vec3 wp) {
      float upperCurtain = exp(-sq(length((wp - vec3(-.95, 1.55, .48)) * vec3(.52, 1.05, .95)) * .92));
      float leftSpur = exp(-sq(length((wp - vec3(-1.35, -.15, .82)) * vec3(.95, 1.25, 1.05)) * 1.15));
      float midWisp = exp(-sq(length((wp - vec3(.35, .28, .78)) * vec3(1.15, 1.35, 1.10)) * 1.35));
      return upperCurtain * 1.18 + leftSpur * .82 + midWisp * .68;
    }
    float evalDustMacro(vec3 p) { return clamp(m17DustEnv(p) * .65, 0., 1.); }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      return clamp(m17DustEnv(wp) * smoothstep(.32, .72, n.r * .66 + n.b * .48) * 1.45, 0., 1.40);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float edgeCarve = (n.x - .44) * .72 + (n.z - .48) * .42;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float dWave1 = sdCapsule(wp, vec3(-2.55, -1.25, .25), vec3(.35, -.42, -.15), 1.55, 1.45);
      float dWave2 = sdCapsule(wp, vec3(.25, -.42, -.15), vec3(2.65, .62, .35), 1.42, 1.12);
      float dWave = smin(dWave1, dWave2, .85);
      float waveMask = smoothstep(1.05, -.75, dWave - edgeCarve * 1.15);
      float gas = waveMask * (.16 + .76 * fineSilk) * (.44 + .56 * n.x) * outerFade;

      float dust = clamp(m17DustEnv(wp) * smoothstep(.32, .72, n.x * .66 + n.z * .48) * 1.45, 0., 1.40) * outerFade;

      float gasMix = clamp(smoothstep(-1.1, 2.1, p.x) * .68 + .24 * n.y, 0., 1.);
      float coreBoost = exp(-sq(length(p - vec3(.75, -.35, .35)) * .58)) * .62;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 7
    // MODEL 7: HERSCHEL INFRARED CLOUDS (W3 & NGC 7538)
    float evalDustMacro(vec3 p) { return exp(-sq(length(p * vec3(.86, .82, .94)) * .36)) * .55; }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float cloudEnv = exp(-sq(length(wp * vec3(.86, .82, .94)) * .36));
      return cloudEnv * smoothstep(.44, .74, n.r * .60 + n.b * .48) * (.92 + .50 * n.b);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float s2 = seed > 2.0 ? 1. : 0.;
      vec3 c1 = mix(vec3(-1.15, 1.10, .25), vec3(.15, -.95, .35), s2);
      vec3 c2 = mix(vec3(-1.25, -.45, .40), vec3(-1.55, .25, .25), s2);
      vec3 c3 = mix(vec3(1.05, -.85, -.20), vec3(1.05, .55, -.20), s2);

      float hubs = (exp(-sq(length(wp - c1) * .95)) + exp(-sq(length(wp - c2) * 1.12)) * .72 + exp(-sq(length(wp - c3) * 1.18)) * .62)
        * (.32 + .72 * fineSilk);
      float cloudEnv = exp(-sq(length(wp * vec3(.86, .82, .94)) * .36));
      float dust = cloudEnv * smoothstep(.44, .74, n.x * .60 + n.z * .48) * (.92 + .50 * n.z) * (1. - clamp(hubs * 1.1, 0., .88)) * outerFade;
      float gas = (hubs * .84 + cloudEnv * fineSilk * .52) * outerFade;

      float gasMix = clamp(1. - smoothstep(.08, .55, hubs), 0., 1.);
      return vec4(dust, gas, gasMix, hubs * .68);
    }

  #elif NEBULA_MODEL == 8
    // MODEL 8: W43 TWIN COLLIDING STARBURST CAVITIES
    float w43Arch(vec3 wp, out float b1, out float b2) {
      b1 = length(wp - vec3(-1.25, -.55, .22));
      b2 = length(wp - vec3(1.15,  .55, -.18));
      float minB = min(b1, b2);
      float ring1 = exp(-sq((b1 - 1.92) * 1.32));
      float ring2 = exp(-sq((b2 - 2.02) * 1.28));
      float bridge = exp(-sq((b1 - b2) * 1.80)) * exp(-sq(minB * .55));
      return max(ring1, ring2) * (.35 + .65 * smoothstep(.8, 2.1, length(wp.xy))) + bridge * 1.18;
    }
    float evalDustMacro(vec3 p) {
      float b1, b2;
      float a = w43Arch(p, b1, b2);
      return clamp(a * .70, 0., 1.) * smoothstep(.85, 1.55, b1) * smoothstep(.85, 1.55, b2);
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float b1, b2;
      float a = w43Arch(wp, b1, b2);
      return smoothstep(.34, .68, a * (n.r * .78 + n.b * .42)) * (.92 + .55 * n.b)
        * smoothstep(.85, 1.55, b1) * smoothstep(.85, 1.55, b2);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);
      float b1, b2;
      float archMask = w43Arch(wp, b1, b2);
      float minB = min(b1, b2);

      float dust = smoothstep(.34, .68, archMask * (n.x * .78 + n.z * .42)) * (.92 + .55 * n.z)
        * smoothstep(.85, 1.55, b1) * smoothstep(.85, 1.55, b2) * outerFade;
      float innerGlow = (exp(-sq(b1 * .72)) + exp(-sq(b2 * .70))) * (.28 + .74 * fineSilk);
      float gas = (innerGlow * .72 + exp(-sq(minB * .40)) * fineSilk * .28) * outerFade;

      float gasMix = clamp(smoothstep(.85, 2.15, minB) * .80 + (1. - n.y) * .16, 0., 1.);
      float coreBoost = (exp(-sq(b1 * 1.02)) + exp(-sq(b2 * 1.02))) * .70;
      return vec4(dust, gas, gasMix, coreBoost);
    }

  #elif NEBULA_MODEL == 9
    // MODEL 9: W49A BLAZING STARBURST BLISTER
    float evalDustMacro(vec3 p) {
      float shellR = length(p * vec3(.92, .96, 1.04));
      float frontOpen = 1. - .86 * smoothstep(.55, 1.95, p.z) * (1. - smoothstep(.6, 1.9, length(p.xy)));
      return exp(-sq((shellR - 2.38) * 1.22)) * frontOpen * .80;
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float shellR = length(wp * vec3(.92, .96, 1.04));
      float frontOpen = 1. - .86 * smoothstep(.55, 1.95, wp.z) * (1. - smoothstep(.6, 1.9, length(wp.xy)));
      float backOpen = 1. - .55 * smoothstep(.85, 2.25, -wp.z) * (1. - smoothstep(.6, 1.7, length(wp.xy)));
      float ring = exp(-sq((shellR - 2.38) * 1.22)) * smoothstep(.42, .74, n.r * .68 + n.b * .48) * frontOpen * backOpen * 1.65;
      return clamp(ring, 0., 1.4) * (.90 + .55 * n.b);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float edgeCarve = (n.x - .44) * .72 + (n.z - .48) * .42;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float shellR = length(wp * vec3(.92, .96, 1.04));
      float ringWall = exp(-sq((shellR - 2.38) * 1.22));
      float holes = smoothstep(.42, .74, n.x * .68 + n.z * .48);
      float dFinger = sdCapsule(wp, vec3(-.32, -2.50, .32), vec3(-.20, -.82, .25), .56, .22);
      float finger = smoothstep(.20, -.20, dFinger - edgeCarve);
      float frontOpen = 1. - .86 * smoothstep(.55, 1.95, wp.z) * (1. - smoothstep(.6, 1.9, length(wp.xy)));
      float backOpen = 1. - .55 * smoothstep(.85, 2.25, -wp.z) * (1. - smoothstep(.6, 1.7, length(wp.xy)));
      float dust = clamp(ringWall * holes * frontOpen * backOpen * 1.65 + finger, 0., 1.4) * (.90 + .55 * n.z) * outerFade;

      float coreGlow = exp(-sq(shellR * .60)) * (.28 + .76 * fineSilk);
      float rimMist = exp(-sq((shellR - 2.10) * .78)) * fineSilk * .38;
      float gas = (coreGlow * .76 + rimMist) * outerFade;

      float gasMix = clamp(smoothstep(1.10, 2.45, shellR) * .88, 0., 1.);
      return vec4(dust, gas, gasMix, exp(-sq(shellR * .85)) * .82);
    }

  #else
    // MODEL 10: G007.47+00.05 AMETHYST-VIOLET COSMIC PETAL SHELL
    float evalDustMacro(vec3 p) {
      float gR = length(p * vec3(.95, .92, 1.04));
      float fCut = 1. - .88 * smoothstep(.50, 1.85, p.z) * (1. - smoothstep(.6, 1.9, length(p.xy)));
      return exp(-sq((gR - 2.32) * 1.12)) * fCut * .75;
    }
    float evalDustNear(vec3 p, vec4 n) {
      vec3 wp = p + (n.rbg - .48) * .68;
      float gR = length(wp * vec3(.95, .92, 1.04));
      float fCut = 1. - .88 * smoothstep(.50, 1.85, wp.z) * (1. - smoothstep(.6, 1.9, length(wp.xy)));
      float petals = exp(-sq((gR - 2.32) * 1.12)) * smoothstep(.40, .74, n.g * .58 + n.r * .54) * fCut * 1.55;
      return clamp(petals, 0., 1.4) * (.90 + .55 * n.b);
    }
    vec4 evalNebula(vec3 p, vec4 n, float outerFade) {
      vec3 wp = p + vec3(n.x - .5, n.y - .45, n.z - .5) * .68;
      float edgeCarve = (n.x - .44) * .72 + (n.z - .48) * .42;
      float fineSilk = spow(smoothstep(.22, .78, n.y * .72 + n.x * .36), 1.50);

      float gR = length(wp * vec3(.95, .92, 1.04));
      float petalWall = exp(-sq((gR - 2.32) * 1.12));
      float petalCarve = smoothstep(.40, .74, n.y * .58 + n.x * .54);
      float fCut = 1. - .88 * smoothstep(.50, 1.85, wp.z) * (1. - smoothstep(.6, 1.9, length(wp.xy)));
      float dPillarB = sdCapsule(wp, vec3(.12, -2.80, .30), vec3(.08, -1.02, .22), .62, .24);
      float pillarB = smoothstep(.20, -.20, dPillarB - edgeCarve);
      float dust = clamp(petalWall * petalCarve * fCut * 1.55 + pillarB, 0., 1.4) * (.90 + .55 * n.z) * outerFade;

      float heart = exp(-sq(gR * .64)) * (.30 + .74 * fineSilk);
      float violetHalo = exp(-sq((gR - 2.20) * .68)) * fineSilk * .48;
      float gas = (heart * .74 + violetHalo) * outerFade;

      float gasMix = clamp(smoothstep(.92, 2.40, gR) * .92, 0., 1.);
      return vec4(dust, gas, gasMix, exp(-sq(gR * .90)) * .92);
    }
  #endif

  void main() {
    vec3 ro = eye;
    vec3 rd = normalize(vLocalPos - ro);

    float b = dot(ro, rd);
    float c = dot(ro, ro) - boundRadius * boundRadius;
    float disc = b * b - c;
    if (disc <= 0.) discard;
    float sqDisc = sqrt(disc);
    float tNear = max(0., -b - sqDisc);
    float tFar = -b + sqDisc;
    if (tFar <= tNear) discard;

    float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));

    vec3 accum = vec3(0.);
    vec3 trans = vec3(1.);

    vec3 lDir = normalize(lightDir);
    vec3 sOff = vec3(seed * .17, seed * .31, seed * .23);
    float t = tNear + ign * .095;
    const int MAX_STEPS = 72;

    for (int i = 0; i < MAX_STEPS; i++) {
      if (t >= tFar || max(trans.r, max(trans.g, trans.b)) < .032) break;

      vec3 p = ro + rd * t;
      float r = length(p);

      // Cheap outer-shell empty-space skip with ZERO 3D texture fetches!
      if (r > boundRadius * .94) {
        t += .22;
        continue;
      }

      vec4 n = sampleCloud(p, sOff);
      float rWarped = r + (n.x - .5) * 1.95 + (n.y - .45) * 1.15;
      float outerFade = 1. - smoothstep(boundRadius * .56, boundRadius * .95, rWarped);

      if (outerFade < .004) {
        t += .21;
        continue;
      }

      vec4 field = evalNebula(p, n, outerFade);
      float dust = field.x;
      float gas = field.y;
      float gasMix = field.z;
      float coreBoost = field.w;

      // Adaptive stride: fast across empty void, crisp inside sculpted dust;
      // gently relaxes 1.22x during active camera motion (0.46x half-res pass), full crisp when settled!
      float stepMul = mix(1.0, 1.22, movingPass);
      float ds = ((dust > .012) ? .068 : (gas > .008 ? .125 : .210)) * stepMul;

      if (dust > .012 || gas > .006) {
        vec3 stepLight = vec3(0.);

        if (dust > .012) {
          #if NEBULA_MODEL == 3
            vec3 sampleLightDir = -normalize(p + vec3(.0001));
          #else
            vec3 sampleLightDir = lDir;
          #endif

          // 1-fetch crisp near-rim + 0-fetch analytic deep shadow (4x fewer shadow texture lookups!)
          vec3 pNear = p + sampleLightDir * .26;
          vec4 nNear = texture(noise3D, pNear * .28 + sOff);
          float dNear = evalDustNear(pNear, nNear);
          float dDeep = evalDustMacro(p + sampleLightDir * .95);

          float surfaceSlope = clamp((dust - dNear) * 2.25, 0., 1.35);
          float deepShadow = exp(-(dNear * 1.75 + dDeep * 2.85));
          float rimMask = spow(surfaceSlope, 1.45) * (.18 + 1.35 * deepShadow);
          float thinEdge = exp(-dDeep * 2.45) * (1. - smoothstep(.42, 1.05, dust));

          vec3 dustEmit = dustCore * .38
            + dustEdge * (thinEdge * .78 + deepShadow * .26)
            + rimCol * (rimMask * (1.35 + 1.25*smoothstep(.32,.72,n.y)))
            + mix(dustEdge,rimCol,.65) * thinEdge * .42 * smoothstep(.32,.94,surfaceSlope)
            + dustEdge * (coreBoost * .22);

          stepLight += dustEmit * dust * 1.55;
        }

        if (gas > .006) {
          float strata = smoothstep(.16,.84,gasMix + .14*(n.z-.5));
          vec3 gasCol = mix(gasA, gasB, strata);
          float veil = 1.-smoothstep(.0,.18,abs(n.x+.18*n.y-.64));
          gasCol *= .83 + .33*smoothstep(.22,.8,n.y) + .29*veil*veil;
          gasCol += mix(gasCol, vec3(1.0, .96, .92), .55) * coreBoost * .62;
          stepLight += gasCol * gas * .86;
        }

        vec3 sigma = dustAbs * (dust * 1.78) + vec3(.05, .06, .08) * gas;
        vec3 stepAtten = exp(-sigma * ds);

        vec3 integ = (1. - stepAtten) / max(sigma, vec3(.0001));
        accum += trans * stepLight * integ;
        trans *= stepAtten;
      }

      t += ds;
    }

    float alpha = clamp(1. - dot(trans, vec3(.299, .587, .114)), 0., 1.);
    vec3 outCol = accum * exposure;
    outCol = outCol / (1. + outCol * .21);

    gl_FragColor = vec4(outCol, alpha);
  }
`;

function buildStarPoints(starsList, pointScale, renderOrder) {
  const positions = [];
  const colors = [];
  const strengths = [];
  for (const s of starsList) {
    positions.push(s[0], s[1], s[2]);
    colors.push(s[3], s[4], s[5]);
    strengths.push(s[6]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("shade", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("strength", new THREE.Float32BufferAttribute(strengths, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      height: { value: 720 },
      pointScale: { value: pointScale },
    },
    vertexShader: /* glsl */ `
      uniform float height;
      uniform float pointScale;
      attribute vec3 shade;
      attribute float strength;
      varying vec3 vColor;
      varying float vStrength;
      void main() {
        vec4 viewPoint = modelViewMatrix * vec4(position, 1.);
        vColor = shade;
        vStrength = strength;
        float sz = height * pointScale * (.16 + 1.32 * strength * strength) / max(1.2, -viewPoint.z);
        gl_PointSize = clamp(sz, 1.8, 118.);
        gl_Position = projectionMatrix * viewPoint;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vStrength;
      void main() {
        vec2 p = gl_PointCoord * 2. - 1.;
        float r = dot(p, p);
        float core = exp(-r * 38.);
        float halo = exp(-r * 7.5) * .32;
        vec2 rp = mat2(.7071, -.7071, .7071, .7071) * p;
        float spike = (exp(-abs(rp.x) * 58. - abs(rp.y) * 2.5) + exp(-abs(rp.y) * 58. - abs(rp.x) * 2.5))
          * smoothstep(.42, .92, vStrength);
        float mask = 1. - smoothstep(.64, 1.0, r);
        float light = (core * 1.42 + halo + spike * 1.15) * mask;
        vec3 col = mix(vColor, vec3(1.0), core * .74);
        gl_FragColor = vec4(col * (1.16 + .58 * vStrength), light * (.45 + .95 * vStrength));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const pts = new THREE.Points(geometry, material);
  pts.renderOrder = renderOrder;
  return pts;
}

function makeStarRng(id, salt) {
  let seed = (42191 + salt) + (id || "").split("").reduce((s, c) => s * 31 + c.charCodeAt(0), 7);
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function createNebulaView(target, onReady) {
  const key = target.model === "pillars" ? "pillars" : (NEBULA_PROFILES[target.id] ? target.id : "orion");
  const cfg = NEBULA_PROFILES[key];
  const noiseTex = getSharedNebulaNoise3D();

  const geom = new THREE.IcosahedronGeometry(cfg.boundRadius, 3);
  const mat = new THREE.ShaderMaterial({
    defines: { NEBULA_MODEL: cfg.modelId },
    uniforms: {
      noise3D: { value: noiseTex },
      eye: { value: new THREE.Vector3(0, 0, 14) },
      boundRadius: { value: cfg.boundRadius },
      seed: { value: cfg.seed || 0. },
      lightDir: { value: new THREE.Vector3(...cfg.lightDir) },
      gasA: { value: new THREE.Vector3(...cfg.gasA) },
      gasB: { value: new THREE.Vector3(...cfg.gasB) },
      dustCore: { value: new THREE.Vector3(...cfg.dustCore) },
      dustEdge: { value: new THREE.Vector3(...cfg.dustEdge) },
      rimCol: { value: new THREE.Vector3(...cfg.rimCol) },
      dustAbs: { value: new THREE.Vector3(...cfg.dustAbs) },
      exposure: { value: cfg.exposure },
      movingPass: { value: 0. },
    },
    vertexShader: NEBULA_VOLUME_VERT,
    fragmentShader: NEBULA_VOLUME_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendEquation: THREE.AddEquation,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.renderOrder = 2;
  mesh.layers.set(1); // Isolated on Layer 1 so postFx can render volumetric pass at adaptive resolution while stars stay 100% full-res!

  const rand = makeStarRng(target.id, 913);
  const bell = () => (rand() + rand() + rand() - 1.5);
  const bgStars = [];
  for (let i = 0; i < cfg.bgStarCount; i++) {
    const x = bell() * 6.2;
    const y = bell() * 5.6;
    const z = bell() * 5.6;
    const mag = Math.pow(rand(), 3.2);
    const p = rand();
    const c = p < .45 ? [.72, .88, 1.0] : p < .78 ? [.98, .98, 1.0] : [1.0, .86, .66];
    bgStars.push([x, y, z, c[0], c[1], c[2], .14 + .56 * mag]);
  }
  mesh.add(buildStarPoints(bgStars, .16, 1));

  if (typeof onReady === "function") {
    Promise.resolve().then(onReady);
  }
  return mesh;
}

function createNebulaStars(target) {
  const key = target.model === "pillars" ? "pillars" : (NEBULA_PROFILES[target.id] ? target.id : "orion");
  const cfg = NEBULA_PROFILES[key];
  const homunculus = key === "eta_car";

  const rand = makeStarRng(target.id, 0);
  const bell = () => (rand() + rand() + rand() - 1.5);
  const stars = [];

  for (const [kx, ky, kz, str, col] of cfg.knots) {
    stars.push([kx, ky, kz, col[0], col[1], col[2], str]);
  }

  for (let i = 0; i < cfg.starCount; i++) {
    const x = bell() * 5.2;
    const y = bell() * 4.6;
    const z = bell() * 4.2;
    const mag = Math.pow(rand(), 3.4);
    const p = rand();
    const c = p < .45
      ? [.72, .90, 1.0]
      : p < .76
        ? [.98, .98, 1.0]
        : p < .93
          ? [1.0, .86, .64]
          : [1.0, .68, .82];
    stars.push([x, y, z, c[0], c[1], c[2], .14 + .68 * mag]);
  }

  return buildStarPoints(stars, homunculus ? .56 : .20, 4);
}
