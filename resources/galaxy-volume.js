/* global THREE */
"use strict";

const GALAXY_RADIUS = 140;
const GALAXY_HEIGHT = 28;
const DENSITY_SIZE = 1536;
const GALAXY_BAR = -.22;

// Each arm keeps its astronomical phase & pitch so atlas labels and highlights stay aligned.
const GALAXY_ARMS = [
  { phase: .04, pitch: 3.24, start: 21, end: 135, width: 8.4, mass: 1.00, bend: .10 },
  { phase: 3.22, pitch: 3.48, start: 23, end: 125, width: 7.4, mass: .95, bend: -.11 },
  { phase: 1.63, pitch: 3.55, start: 32, end: 112, width: 4.8, mass: .46, bend: .13 },
  { phase: 4.73, pitch: 3.02, start: 38, end: 131, width: 5.4, mass: .54, bend: -.17 },
];

function galaxyClamp(value) {
  return Math.min(1, Math.max(0, value));
}

function galaxySmooth(min, max, value) {
  const t = galaxyClamp((value - min) / (max - min));
  return t * t * (3 - 2 * t);
}

function galaxyBump(value) {
  return Math.exp(-value * value);
}

function galaxyHash(x, y) {
  const key = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801) ^ 1766342123;
  return ((Math.imul(key ^ (key >>> 16), 2246822519) ^ (key >>> 5)) >>> 0) / 4294967295;
}

function galaxyNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const dx = x - ix;
  const dy = y - iy;
  const sx = dx * dx * (3 - 2 * dx);
  const sy = dy * dy * (3 - 2 * dy);
  const a = galaxyHash(ix, iy);
  const b = galaxyHash(ix, iy + 1);
  const low = a + (galaxyHash(ix + 1, iy) - a) * sx;
  const high = b + (galaxyHash(ix + 1, iy + 1) - b) * sx;
  return low + (high - low) * sy;
}

function tileVolumeNoise(x, y, z, period) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const smooth = value => value * value * (3 - 2 * value);
  const sx = smooth(x - ix);
  const sy = smooth(y - iy);
  const sz = smooth(z - iz);
  const mask = period - 1;
  const sample = (dx, dy, dz) => galaxyHash(
    ((ix + dx) & mask) + 131 * ((iz + dz) & mask),
    ((iy + dy) & mask) + period * 19,
  );
  const layer = dz => {
    const a = sample(0, 0, dz) * (1 - sx) + sample(1, 0, dz) * sx;
    const b = sample(0, 1, dz) * (1 - sx) + sample(1, 1, dz) * sx;
    return a * (1 - sy) + b * sy;
  };
  return layer(0) * (1 - sz) + layer(1) * sz;
}

function buildDustVolume() {
  const size = 64;
  const data = new Uint8Array(size ** 3);
  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;
        const w = z / size;
        const broad = tileVolumeNoise(u * 4, v * 4, w * 4, 4);
        const wisps = tileVolumeNoise(u * 8, v * 8, w * 8, 8);
        const knots = tileVolumeNoise(u * 16, v * 16, w * 16, 16);
        const ridge = 1 - Math.abs(wisps * 2 - 1);
        const val = .36 * broad + .32 * wisps + .20 * knots + .12 * ridge * ridge;
        data[(z * size + y) * size + x] = Math.round(255 * galaxyClamp(val));
      }
    }
  }
  const texture = new THREE.Data3DTexture(data, size, size, size);
  texture.format = THREE.RedFormat;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function galaxyArmAngle(arm, radius) {
  const progress = (radius - 23) / 106;
  return GALAXY_BAR + arm.phase + arm.pitch * Math.log(radius / 23)
    + arm.bend * Math.sin(progress * 4.8 + .4) + .043 * Math.sin(progress * 16 + arm.phase);
}

function buildGalaxyDensity() {
  const size = DENSITY_SIZE;
  const data = new Uint8Array(size * size * 4);
  const worldStep = GALAXY_RADIUS * 2 / size;
  const barCos = Math.cos(GALAXY_BAR);
  const barSin = Math.sin(GALAXY_BAR);

  for (let row = 0; row < size; row++) {
    const z = (row + .5) * worldStep - GALAXY_RADIUS;
    for (let column = 0; column < size; column++) {
      const x = (column + .5) * worldStep - GALAXY_RADIUS;
      const radius = Math.hypot(x, z);
      if (radius >= GALAXY_RADIUS) continue;
      const angle = Math.atan2(z, x);

      // Organic domain-warped FBM for feathery, flocculent spiral structure
      const large = galaxyNoise(x * .078 + 36, z * .078 - 12);
      const largeB = galaxyNoise(x * .082 - 19, z * .082 + 41);
      const wx = x + (large - .5) * 9.5;
      const wz = z + (largeB - .5) * 9.5;
      const medium = galaxyNoise(wx * .22 + 11, wz * .22 + 15);
      const small = galaxyNoise(wx * .58 + medium * 1.4 - 18, wz * .58 + large * 1.8);
      const grain = galaxyNoise(x * 1.42 - 24 + small * .9, z * 1.42 + 13 + medium * .9);
      const filaments = galaxyNoise(x * 2.75 + small * 2.3, z * 2.75 + grain * 1.9);
      const ridgeFibers = 1 - Math.abs(filaments * 2 - 1);
      const clouds = .34 * large + .28 * medium + .20 * small + .11 * grain + .07 * filaments;

      // Azimuthally modulated outer boundary so the disk dissolves into feathery star streams
      const outerWave = galaxyNoise(Math.cos(angle) * 2.4 + 7, Math.sin(angle) * 2.4 - 5);
      const outerFade = 1 - galaxySmooth(94 + outerWave * 24, 134 + outerWave * 6, radius);

      const texture = .26 + 1.38 * galaxySmooth(.18, .82, clouds);
      const shear = (large - .5) * 5.2 + (medium - .5) * 2.15 + (small - .5) * .95;

      let young = 0;
      let dust = 0;
      let wisps = 0;
      let interArmBridge = 0;

      for (const arm of GALAXY_ARMS) {
        if (radius < arm.start - 14 || radius > arm.end + 10) continue;
        const t = (radius - arm.start) / (arm.end - arm.start);
        const fade = galaxySmooth(-.14, .16, t) * (1 - galaxySmooth(.56, 1.06, t)) * arm.mass;
        const wave = angle - galaxyArmAngle(arm, radius);
        const wrapped = wave - Math.PI * 2 * Math.round(wave / (Math.PI * 2));
        const cross = radius * wrapped / Math.hypot(1, arm.pitch) + shear;
        const breadth = arm.width * (1 + .30 * Math.sin(t * 5.5 + arm.phase) + .42 * Math.max(0, t));

        // Main luminous spine + soft broad stellar halo + sweeping feathered spurs
        const segmentation = galaxyNoise(radius * .088 + 16 * arm.phase, 30 * arm.phase + large * 1.4);
        const luminousPatches = .52 + .48 * galaxySmooth(.14, .84, segmentation * .60 + medium * .40);

        const ridge = galaxyBump((cross - .85) / (breadth * (.36 + .24 * medium)));
        const body = galaxyBump(cross / (breadth * 1.15));
        const broadVeil = galaxyBump(cross / (breadth * 2.25));

        // Sweeping flocculent spurs peeling outward off each arm
        const spurWave = 5.4 * Math.sin(13 * t + arm.phase + large * 1.6);
        const spurOuter = galaxyBump((cross + breadth * .82 - spurWave) / (breadth * .78));
        const spurInner = galaxyBump((cross - breadth * .95 + spurWave * .75) / (breadth * .72));
        const braided = cross - 2.6 - 1.9 * Math.sin(15 * t + arm.phase);

        const litKnots = galaxySmooth(.40, .79, .48 * small + .30 * grain + .22 * ridgeFibers);
        young += fade * texture * (
          .36 * body
          + .78 * ridge * luminousPatches
          + .24 * galaxyBump(braided / (breadth * .44))
          + .26 * ridge * litKnots
          + .22 * spurOuter * (.42 + .58 * medium)
          + .15 * spurInner * (.35 + .65 * small)
        );
        wisps += fade * (.28 * broadVeil + .22 * spurOuter + .14 * spurInner) * (.55 + .55 * medium);
        interArmBridge += fade * broadVeil * galaxySmooth(.32, .74, clouds);

        // Intricate, feathery dark dust filaments on the inner concave edge of each arm
        const lane = cross + breadth * .36 + (small - .5) * 1.9 + (grain - .5) * .9;
        const branch = lane + 2.6 + 1.8 * Math.sin(17 * t + arm.phase) - (medium - .5) * 2.6;
        const featherSpur = lane + breadth * .58 - 3.6 * Math.sin(14 * t + arm.phase + .9);
        const channel = galaxyBump(lane / (.58 + breadth * .11 + .75 * small));
        const broken = galaxyBump(branch / (.48 + .48 * medium)) * galaxySmooth(.26, .66, clouds);
        const feather = galaxyBump(featherSpur / (.62 + .55 * small)) * galaxySmooth(.34, .76, small * .6 + ridgeFibers * .4);
        const shards = body * galaxySmooth(.54, .84, 1 - .58 * small - .42 * grain);
        const thread = galaxyBump((lane - .85 - .65 * grain) / (.26 + .28 * small));
        const darkKnots = galaxySmooth(.32, .75, .42 * small + .30 * grain + .28 * ridgeFibers);

        dust += fade * (
          .88 * channel
          + .62 * broken
          + .46 * feather
          + .34 * shards
          + .54 * thread * darkKnots
          + .22 * body * darkKnots
        ) * (.62 + .52 * medium);
      }

      // Barred galactic center, circumnuclear star-forming ring, and sweeping bar dust lanes
      const long = x * barCos + z * barSin;
      const short = -x * barSin + z * barCos;
      const barEndLeft = Math.hypot((long - 25) / 10, (short - 2.5) / 8);
      const barEndRight = Math.hypot((long + 25) / 10, (short + 2.5) / 8);
      const barEnds = (galaxyBump(barEndLeft) + galaxyBump(barEndRight)) * (.55 + .55 * clouds);

      // Delicate swirling dust lanes feeding along the leading edges of the bar
      const barLane = short - Math.sign(long) * (3.4 + .10 * Math.abs(long))
        + 1.35 * Math.sin(long * .22) + shear * .68;
      const brokenBarLane = barLane - 2.3 * Math.sign(long) + (small - .5) * 1.8;
      const barDustFade = (1 - galaxySmooth(20, 35, Math.abs(long))) * galaxySmooth(2.4, 7.5, radius);
      dust += barDustFade
        * (.82 * galaxyBump(barLane / 1.32) + .42 * galaxyBump(brokenBarLane / .72))
        * (.68 + .48 * medium);
      // Inner dusty ring wisps
      dust += galaxyBump((radius - 19) / 10.5) * .20 * galaxySmooth(.38, .70, 1 - clouds) * (.5 + .5 * ridgeFibers);

      // Subtle flocculent inter-arm disk starlight so arms feel woven into a lush stellar disk
      const flocculentDisk = Math.exp(-radius / 58) * (.32 + .52 * galaxySmooth(.24, .78, clouds))
        * (.72 + .28 * Math.sin(angle * 3 + Math.log(Math.max(4, radius)) * 3.1 + large * 3.2));
      const oldDisk = Math.exp(-radius / 68) * (.44 + clouds * .44)
        + flocculentDisk * .38
        + wisps * .92
        + interArmBridge * .22
        + young * .12
        + barEnds * .30;

      // Subtle young starlight contribution at bar-arm junctions
      young += barEnds * .26;

      const index = (row * size + column) * 4;
      data[index] = Math.round(255 * galaxyClamp(young * outerFade));
      data[index + 1] = Math.round(255 * galaxyClamp(oldDisk * outerFade));
      data[index + 2] = Math.round(255 * galaxyClamp(dust * outerFade));
    }
  }

  // Jewel-like multi-scale H-II star-forming nebulae along spiral arms and bar ends
  const paintHii = (centerX, centerZ, width, strength, seedOffset) => {
    const firstCol = Math.max(0, Math.floor((centerX - width * 3.0 + GALAXY_RADIUS) / worldStep));
    const lastCol = Math.min(size - 1, Math.ceil((centerX + width * 3.0 + GALAXY_RADIUS) / worldStep));
    const firstRow = Math.max(0, Math.floor((centerZ - width * 3.0 + GALAXY_RADIUS) / worldStep));
    const lastRow = Math.min(size - 1, Math.ceil((centerZ + width * 3.0 + GALAXY_RADIUS) / worldStep));
    for (let row = firstRow; row <= lastRow; row++) {
      for (let column = firstCol; column <= lastCol; column++) {
        const x = (column + .5) * worldStep - GALAXY_RADIUS;
        const z = (row + .5) * worldStep - GALAXY_RADIUS;
        const patch = galaxyNoise(x * 1.45 + seedOffset, z * 1.45 - 28);
        const radiusFraction = Math.hypot(x - centerX, (z - centerZ) * 1.14) / width;
        const core = galaxyBump(radiusFraction * 2.25);
        const halo = galaxyBump(radiusFraction * .78);
        const light = (.72 * core + .28 * halo) * (.26 + 1.24 * patch) * strength;
        const channel = (row * size + column) * 4 + 3;
        data[channel] = Math.min(255, data[channel] + Math.round(light * 255));
      }
    }
  };

  for (const [armIndex, arm] of GALAXY_ARMS.entries()) {
    const count = armIndex < 2 ? 42 : 20;
    for (let knot = 0; knot < count; knot++) {
      const radius = arm.start + (arm.end - arm.start)
        * (.10 + .78 * (knot + galaxyHash(knot + 38, armIndex)) / count);
      const offset = (galaxyHash(knot + 64, armIndex) - .38) * arm.width * 1.35;
      const angle = galaxyArmAngle(arm, radius) + offset * Math.hypot(1, arm.pitch) / radius;
      const centerX = radius * Math.cos(angle);
      const centerZ = radius * Math.sin(angle);
      const isMajor = galaxyHash(knot + 91, armIndex) > .72;
      const width = isMajor ? (.85 + 1.25 * galaxyHash(knot + 71, armIndex)) : (.30 + .68 * galaxyHash(knot + 71, armIndex));
      const strength = (.30 + .68 * galaxyHash(knot + 118, armIndex)) * (armIndex < 2 ? 1.0 : .78);
      paintHii(centerX, centerZ, width, strength, knot + armIndex * 53);
    }
  }
  // Starburst H-II complexes near the two ends of the Galactic bar (W43-like regions)
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1;
    const long = side * (22 + galaxyHash(i + 7, 9) * 10);
    const short = (galaxyHash(i + 19, 13) - .5) * 9;
    const cx = long * barCos - short * barSin;
    const cz = long * barSin + short * barCos;
    paintHii(cx, cz, .48 + .85 * galaxyHash(i + 3, 5), .45 + .50 * galaxyHash(i + 11, 2), i + 300);
  }
  return data;
}

function buildArmHighlight(region) {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const { arm } = region;
  const start = arm.start - 10;
  const end = arm.end + 4;
  const worldStep = GALAXY_RADIUS * 2 / size;
  const crossScale = 1 / (Math.hypot(1, arm.pitch) * arm.width * 1.12);
  for (let row = 0; row < size; row++) {
    const z = (row + .5) * worldStep - GALAXY_RADIUS;
    for (let column = 0; column < size; column++) {
      const x = (column + .5) * worldStep - GALAXY_RADIUS;
      const radius = Math.hypot(x, z);
      if (radius <= start || radius >= end) continue;
      const angle = Math.atan2(z, x) - galaxyArmAngle(arm, radius);
      const wrapped = angle - Math.PI * 2 * Math.round(angle / (Math.PI * 2));
      const fade = galaxySmooth(start, arm.start + 3, radius) * (1 - galaxySmooth(arm.end - 8, end, radius));
      data[(row * size + column) * 4] = Math.round(255 * fade * galaxyBump(radius * wrapped * crossScale));
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createGalaxyVolume(useDustVolume) {
  const data = buildGalaxyDensity();
  const texture = new THREE.DataTexture(data, DENSITY_SIZE, DENSITY_SIZE, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const armHighlights = new WeakMap();

  const material = new THREE.ShaderMaterial({
    defines: useDustVolume ? { VOLUME_THREADS: 1 } : {},
    uniforms: {
      densityMap: { value: texture },
      detailMap: { value: useDustVolume ? buildDustVolume() : null },
      opacityScale: { value: 1 },
      sampleSpacing: { value: 2.05 },
      selectedRegion: { value: 0 },
      armHighlight: { value: null },
      pictureExposure: { value: 1 },
      dustContrast: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 volumePoint;
      void main() {
        volumePoint = (modelMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D densityMap;
      #ifdef VOLUME_THREADS
        uniform highp sampler3D detailMap;
      #endif
      uniform float opacityScale;
      uniform float sampleSpacing;
      uniform int selectedRegion;
      uniform sampler2D armHighlight;
      uniform float pictureExposure;
      uniform float dustContrast;
      varying vec3 volumePoint;

      float gaussian(float value) { return exp(-value * value); }

      // Interleaved Gradient Noise produces much silkier, less sandy dithering than raw hash
      float ignNoise(vec2 pixel) {
        return fract(52.9829189 * fract(dot(pixel, vec2(.06711056, .00583715))));
      }

      void main() {
        vec3 eye = cameraPosition;
        vec3 ray = normalize(volumePoint - eye);
        float a = max(.000001, dot(ray.xz, ray.xz));
        float b = dot(eye.xz, ray.xz);
        float c = dot(eye.xz, eye.xz) - 140. * 140.;
        float d = b * b - a * c;
        if (d <= 0.) discard;

        float root = sqrt(d);
        float vertical = (ray.y < 0. ? -1. : 1.) * max(abs(ray.y), .00001);
        vec2 caps = (vec2(-28., 28.) - eye.y) / vertical;
        float entry = max(max(0., (-b - root) / a), min(caps.x, caps.y));
        float exit = min((-b + root) / a, max(caps.x, caps.y));
        float lengthThroughDisk = exit - entry;
        if (lengthThroughDisk <= 0.) discard;

        float eyeDistance = length(eye);
        float detailStrength = mix(.88, .50, smoothstep(80., 350., eyeDistance));
        float dt = max(lengthThroughDisk / 128., sampleSpacing);
        float jitter = mix(.50, .72, smoothstep(.9, 3., sampleSpacing));
        float offset = .5 + jitter * (ignNoise(floor(gl_FragCoord.xy)) - .5);
        vec3 p = eye + ray * (entry + dt * offset);
        vec3 advance = ray * dt;
        float remaining = lengthThroughDisk;
        vec3 light = vec3(0.);
        float transmission = 1.;

        for (int i = 0; i < 128; i++) {
          if (remaining <= 0. || transmission < .035) break;
          float segment = min(dt, remaining);
          vec3 samplePoint = p - ray * (dt - segment) * offset;
          float r2 = dot(samplePoint.xz, samplePoint.xz);
          // Fast skip through empty halo above/below the thin outer disk
          if (abs(samplePoint.y) > 15.5 && r2 > 1800.) {
            p += advance;
            remaining -= dt;
            continue;
          }
          float radius = sqrt(r2);
          float warp = smoothstep(54., 132., radius) * (samplePoint.x * samplePoint.z) * .00028;
          float h = samplePoint.y - warp;

          // Lightweight linear 3D vertical shear (avoids 256 sin() calls per pixel)
          vec2 shear = h * vec2(.15, -.11);
          vec4 field = texture2D(densityMap, (samplePoint.xz + shear) / 280. + .5);

          float cloudShape = 1.;
          float dustShape = 1.;
          float structure = smoothstep(.05, .26, field.r * .58 + field.b)
            * (1. - smoothstep(2.8, 6.8, abs(h))) * detailStrength;
          if (structure > .015) {
            #ifdef VOLUME_THREADS
              vec3 dustPoint = vec3(
                (samplePoint.x + .36 * samplePoint.z) * .062,
                h * .17 + .015 * samplePoint.x,
                (samplePoint.z - .36 * samplePoint.x) * .060
              );
              float combined = textureLod(detailMap, dustPoint, 0.).r;
            #else
              float combined = .5 + .24 * sin(samplePoint.x * 1.5 + h * 1.1)
                * sin(samplePoint.z * 1.4 - h * 1.4);
            #endif
            float detail = smoothstep(.24, .76, combined);
            cloudShape = mix(1., .52 + detail * .98, structure);
            dustShape = mix(1., .50 + (1. - detail) * 1.48, structure);
          }

          float flare = 1.88 + .014 * radius;
          float disk = .90 * gaussian(h / flare) + .10 * gaussian(h / (flare * 2.05));
          float stars = field.r * (.68 + .72 * field.r) * disk * cloudShape;
          float oldDisk = field.g * gaussian(h / (4.3 + radius * .022));
          float extinction = field.b * (.84 * gaussian((h + .14) / 1.05)
            + .16 * gaussian(h / 2.25)) * (1.46 * dustContrast * dustShape);
          float hii = field.a * gaussian(h / 1.32) * (.68 + .52 * cloudShape);

          // Rich warm barred bulge with boxy/peanut vertical structure and incandescent nuclear cusp
          float bulge = 0.;
          float coreHot = 0.;
          float innerGlow = 0.;
          if (radius < 72.) {
            float longBar = .9759 * samplePoint.x - .2182 * samplePoint.z;
            float shortBar = .2182 * samplePoint.x + .9759 * samplePoint.z;
            float barEnv = length(vec3(longBar / 25., shortBar / 6.4, h / 5.8));
            float halo = length(vec3(longBar / 28., shortBar / 18., h / 10.5));
            float cusp = length(vec3(longBar / 5.8, shortBar / 3.9, h / 3.8));
            float nucleus = length(vec3(longBar / 2.4, shortBar / 1.9, h / 1.8));
            float bulgeFade = 1. - smoothstep(40., 70., radius);
            bulge = (.32 * exp(-1.72 * barEnv) + .048 * exp(-1.95 * halo)) * bulgeFade;
            coreHot = (.54 * exp(-2.18 * cusp) + .52 * exp(-2.65 * nucleus)) * bulgeFade;
            innerGlow = exp(-1.45 * halo) * bulgeFade;
          }

          // Artistic astrophysics color choreography:
          // Deep royal sapphire outer wisps -> vivid cobalt-azure arms -> icy diamond-blue bright ridges
          float radialMix = smoothstep(18., 105., radius);
          vec3 deepArm = mix(vec3(.24, .36, .74), vec3(.14, .34, .76), radialMix);
          vec3 brightArm = mix(vec3(.68, .84, 1.0), vec3(.52, .80, 1.0), radialMix);
          vec3 armColor = mix(deepArm, brightArm, smoothstep(.14, .86, field.r));

          // Old stellar disk: warm honey-amber near bar -> soft lavender-indigo -> deep cosmic sapphire outer halo
          vec3 innerOld = vec3(.92, .62, .34);
          vec3 midOld = vec3(.34, .38, .68);
          vec3 outerOld = vec3(.14, .26, .56);
          vec3 oldColor = mix(innerOld, midOld, smoothstep(14., 52., radius));
          oldColor = mix(oldColor, outerOld, smoothstep(52., 116., radius));

          // Bulge color: rich velvety honey-gold envelope -> incandescent champagne-ivory core
          vec3 bulgeColor = mix(vec3(1.0, .64, .26), vec3(1.0, .92, .74), clamp(coreHot * .92, 0., 1.));

          // H-II emission nebulae: vivid ruby-magenta with luminous pink-white star-forming cores
          vec3 hiiColor = mix(vec3(1.0, .16, .46), vec3(1.0, .74, .88), smoothstep(.34, .92, field.a));

          // Subtle warm mahogany dust glow where dense filaments silhouette against the golden bulge
          vec3 dustScatter = mix(vec3(.16, .07, .04), vec3(.32, .14, .06), innerGlow) * extinction * .020;

          vec3 emission = armColor * stars * .128
            + oldColor * oldDisk * .058
            + bulgeColor * (bulge * .76 + coreHot * 1.02)
            + hiiColor * hii * .76
            + dustScatter;

          if (selectedRegion == 1) {
            float mask = texture2D(armHighlight, samplePoint.xz / 280. + .5).r;
            emission += vec3(1.0, .54, .18) * mask * (stars * .38 + disk * .014);
          } else if (selectedRegion == 2) {
            emission += vec3(1.0, .72, .18) * ((bulge + coreHot * .5) * .72 + oldDisk * .14 * (1. - smoothstep(15., 46., radius)));
          }

          // Integrate front to back with physically-motivated warm-tinted dust extinction
          float through = exp(-extinction * segment);
          vec3 dustTint = mix(vec3(1.0, .90, .80), vec3(1.), through);
          light += transmission * emission * segment * sqrt(through) * dustTint
            * (1. - smoothstep(20., 28., abs(samplePoint.y)));
          transmission *= through;
          p += advance;
          remaining -= dt;
        }

        // Balanced cinematic exposure: rich deep dust lanes, velvety golden bar, luminous blue arms & core bloom headroom
        float exposure = mix(.54, .98, smoothstep(52., 210., eyeDistance));
        exposure *= mix(.56, 1.0, smoothstep(.04, .64, abs(ray.y))) * pictureExposure;
        vec3 graded = light * exposure;
        vec3 mapped = graded / (1.0 + graded * .46);
        float peak = max(mapped.r, max(mapped.g, mapped.b));
        vec3 displayLight = mix(mapped, vec3(peak), .08 * smoothstep(.95, 1.65, peak));
        gl_FragColor = vec4(displayLight * opacityScale, (1. - transmission) * opacityScale);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(GALAXY_RADIUS * 2, GALAXY_HEIGHT * 2, GALAXY_RADIUS * 2), material);
  mesh.renderOrder = -15;
  return {
    mesh,
    sampleIndex(x, z) {
      const column = Math.floor((x / (GALAXY_RADIUS * 2) + .5) * DENSITY_SIZE);
      const row = Math.floor((z / (GALAXY_RADIUS * 2) + .5) * DENSITY_SIZE);
      return (row * DENSITY_SIZE + column) * 4;
    },
    data,
    setPicture(exposure, contrast) {
      material.uniforms.pictureExposure.value = exposure;
      material.uniforms.dustContrast.value = contrast;
    },
    highlightRegion(region) {
      material.uniforms.selectedRegion.value = region ? (region.arm ? 1 : 2) : 0;
      if (!region?.arm) return;
      if (!armHighlights.has(region)) armHighlights.set(region, buildArmHighlight(region));
      material.uniforms.armHighlight.value = armHighlights.get(region);
    },
    update(opacity, pixelCount) {
      material.uniforms.opacityScale.value = opacity;
      material.uniforms.sampleSpacing.value = 2.25 + .65 * galaxySmooth(2e6, 10e6, pixelCount);
    },
  };
}
