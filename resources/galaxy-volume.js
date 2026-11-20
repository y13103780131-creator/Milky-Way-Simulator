/* global THREE */
"use strict";

const GALAXY_RADIUS = 140;
const GALAXY_HEIGHT = 28;
const DENSITY_SIZE = 1536;
const GALAXY_BAR = -.22;

// Each arm has its own pitch, onset, reach, width and population.
const GALAXY_ARMS = [
  { phase: .04, pitch: 3.24, start: 21, end: 135, width: 6.5, mass: 1.00, bend: .10 },
  { phase: 3.22, pitch: 3.48, start: 23, end: 125, width: 5.5, mass: .94, bend: -.11 },
  { phase: 1.63, pitch: 3.55, start: 34, end: 108, width: 3.1, mass: .34, bend: .13 },
  { phase: 4.73, pitch: 3.02, start: 42, end: 129, width: 3.7, mass: .43, bend: -.17 },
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
        data[(z * size + y) * size + x] = Math.round(255 * (.42 * broad + .35 * wisps + .23 * knots));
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
      const outerFade = 1 - galaxySmooth(108, 140, radius);
      const angle = Math.atan2(z, x);
      const large = galaxyNoise(x * .097 + 36, z * .097 - 12);
      const medium = galaxyNoise(x * .25 + large * 1.8, z * .25 + 15);
      const small = galaxyNoise(x * .68 + medium * 1.3 - 18, z * .68 + large * 2);
      const grain = galaxyNoise(x * 1.47 - 24, z * 1.47 + 13);
      const filaments = galaxyNoise(x * 2.66 + small * 2.1, z * 2.66 + grain * 1.7);
      const clouds = .38 * large + .29 * medium + .19 * small + .10 * grain + .04 * filaments;
      const texture = .18 + 1.50 * galaxySmooth(.21, .79, clouds);
      const shear = (large - .5) * 3.8 + (medium - .5) * 1.35 + (small - .5) * .70;
      let young = 0;
      let dust = 0;
      let wisps = 0;
      for (const arm of GALAXY_ARMS) {
        if (radius < arm.start - 10 || radius > arm.end + 4) continue;
        const t = (radius - arm.start) / (arm.end - arm.start);
        const fade = galaxySmooth(-.10, .13, t) * (1 - galaxySmooth(.59, 1.04, t)) * arm.mass;
        const wave = angle - galaxyArmAngle(arm, radius);
        const wrapped = wave - Math.PI * 2 * Math.round(wave / (Math.PI * 2));
        const cross = radius * wrapped / Math.hypot(1, arm.pitch) + shear;
        const breadth = arm.width * (1 + .35 * Math.sin(t * 6 + arm.phase) + .30 * Math.max(0, t));
        const braided = cross - 2.5 - 1.7 * Math.sin(16 * t + arm.phase);
        const lane = cross + breadth * .30 + (small - .5) * 1.55;
        const branch = lane + 2.3 + 1.5 * Math.sin(19 * t + arm.phase) - (medium - .5) * 2.2;
        const segmentation = galaxyNoise(radius * .102 + 16 * arm.phase, 30 * arm.phase);
        const ridge = galaxyBump((cross - 1.1) / (breadth * (.37 + .24 * medium)));
        const body = galaxyBump(cross / breadth);
        const luminousPatches = .54 + .46 * galaxySmooth(.15, .82, segmentation * .64 + medium * .36);
        const spurs = galaxyBump((cross + breadth * .71 - 4.2 * Math.sin(18 * t + arm.phase)) / (breadth * .62));
        const litKnots = galaxySmooth(.42, .78, .53 * small + .28 * grain + .19 * filaments);
        young += fade * texture * (.31 * body + .89 * ridge * luminousPatches
          + .27 * galaxyBump(braided / (breadth * .40)) + .22 * ridge * litKnots + .15 * spurs * medium);
        wisps += fade * (.17 * galaxyBump(cross / (breadth * 1.78)) + .16 * spurs) * (.62 + .52 * medium);
        const channel = galaxyBump(lane / (.65 + breadth * .12 + .80 * small));
        const broken = galaxyBump(branch / (.53 + .52 * medium)) * galaxySmooth(.27, .63, clouds);
        const shards = body * galaxySmooth(.53, .82, 1 - .62 * small - .38 * grain);
        const ruptures = galaxyBump((cross - breadth * .30 + shear * .6) / (breadth * .82))
          * galaxySmooth(.50, .84, .76 * small + .24 * grain);
        const thread = galaxyBump((lane - .95 - .7 * grain) / (.30 + .30 * small));
        const darkKnots = galaxySmooth(.31, .74, .45 * small + .31 * grain + .24 * filaments);
        dust += fade * (1.03 * channel + .72 * broken + .47 * shards + .36 * ruptures
          + .65 * thread * darkKnots + .27 * body * darkKnots) * (.66 + .51 * medium);
      }

      const long = x * barCos + z * barSin;
      const short = -x * barSin + z * barCos;
      const barLane = short - Math.sign(long) * (3.2 + .10 * Math.abs(long))
        + 1.3 * Math.sin(long * .24) + shear * .78;
      const brokenBarLane = barLane - 2.4 * Math.sign(long) + (small - .5) * 1.9;
      dust += (1 - galaxySmooth(21, 34, Math.abs(long))) * galaxySmooth(1.1, 6.3, radius)
        * (.94 * galaxyBump(barLane / 1.44) + .45 * galaxyBump(brokenBarLane / .75))
        * (.73 + .47 * medium);
      dust += galaxyBump((radius - 17) / 11) * .22 * galaxySmooth(.38, .65, 1 - clouds);

      const oldDisk = Math.exp(-radius / 55) * (.35 + clouds * .41) + wisps + young * .08;
      const index = (row * size + column) * 4;
      data[index] = Math.round(255 * galaxyClamp(young * outerFade));
      data[index + 1] = Math.round(255 * galaxyClamp(oldDisk * outerFade));
      data[index + 2] = Math.round(255 * galaxyClamp(dust * outerFade));
    }
  }

  // A few compact associations with diffuse skirts and fragmented internal knots.
  for (const [armIndex, arm] of GALAXY_ARMS.entries()) {
    const count = armIndex < 2 ? 13 : 6;
    for (let knot = 0; knot < count; knot++) {
      const radius = arm.start + (arm.end - arm.start)
        * (.17 + .72 * (knot + galaxyHash(knot + 38, armIndex)) / count);
      const offset = (galaxyHash(knot + 64, armIndex) - .34) * arm.width * 2;
      const angle = galaxyArmAngle(arm, radius) + offset * Math.hypot(1, arm.pitch) / radius;
      const centerX = radius * Math.cos(angle);
      const centerZ = radius * Math.sin(angle);
      const width = .62 + 1.35 * galaxyHash(knot + 71, armIndex);
      const strength = (.32 + .65 * galaxyHash(knot + 118, armIndex)) * (armIndex < 2 ? 1 : .72);
      const firstCol = Math.max(0, Math.floor((centerX - width * 2.8 + GALAXY_RADIUS) / worldStep));
      const lastCol = Math.min(size - 1, Math.ceil((centerX + width * 2.8 + GALAXY_RADIUS) / worldStep));
      const firstRow = Math.max(0, Math.floor((centerZ - width * 2.8 + GALAXY_RADIUS) / worldStep));
      const lastRow = Math.min(size - 1, Math.ceil((centerZ + width * 2.8 + GALAXY_RADIUS) / worldStep));
      for (let row = firstRow; row <= lastRow; row++) {
        for (let column = firstCol; column <= lastCol; column++) {
          const x = (column + .5) * worldStep - GALAXY_RADIUS;
          const z = (row + .5) * worldStep - GALAXY_RADIUS;
          const patch = galaxyNoise(x * 1.16 + knot, z * 1.16 - 28);
          const radiusFraction = Math.hypot(x - centerX, (z - centerZ) * 1.16) / width;
          const light = (.66 * galaxyBump(radiusFraction * 1.64) + .34 * galaxyBump(radiusFraction * .69))
            * (.18 + 1.30 * patch) * strength;
          const channel = (row * size + column) * 4 + 3;
          data[channel] = Math.min(255, data[channel] + Math.round(light * 255));
        }
      }
    }
  }
  return data;
}

function createGalaxyVolume(useDustVolume) {
  const data = buildGalaxyDensity();
  const texture = new THREE.DataTexture(data, DENSITY_SIZE, DENSITY_SIZE, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const material = new THREE.ShaderMaterial({
    defines: useDustVolume ? { VOLUME_THREADS: 1 } : {},
    uniforms: {
      densityMap: { value: texture },
      detailMap: { value: useDustVolume ? buildDustVolume() : null },
      opacityScale: { value: 1 },
      sampleSpacing: { value: .60 },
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
      uniform float pictureExposure;
      uniform float dustContrast;
      varying vec3 volumePoint;

      float gaussian(float value) { return exp(-value * value); }

      float pixelNoise(vec2 pixel) {
        vec3 mixed = fract(vec3(pixel.xyx) * .1031);
        mixed += dot(mixed, mixed.yzx + 33.33);
        return fract((mixed.x + mixed.y) * mixed.z);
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
        float detailStrength = mix(.90, .53, smoothstep(80., 345., eyeDistance));
        float dt = max(lengthThroughDisk / 256., sampleSpacing);
        float jitter = mix(.34, .70, smoothstep(.9, 3., sampleSpacing));
        float offset = .5 + jitter * (pixelNoise(floor(gl_FragCoord.xy)) - .5);
        vec3 p = eye + ray * (entry + dt * offset);
        vec3 advance = ray * dt;
        float remaining = lengthThroughDisk;
        vec3 light = vec3(0.);
        float transmission = 1.;

        for (int i = 0; i < 256; i++) {
          if (remaining <= 0. || transmission < .024) break;
          float segment = min(dt, remaining);
          vec3 samplePoint = p - ray * (dt - segment) * offset;
          float radius = length(samplePoint.xz);
          float warp = smoothstep(52., 130., radius) * (samplePoint.x * samplePoint.z) * .00029;
          float h = samplePoint.y - warp;
          // Give the sheets a lean and a small change of shape with height.
          vec2 shear = h * vec2(.16, -.12)
            + .41 * sin(vec2(samplePoint.z * .28 + h * .41, samplePoint.x * .22 - h * .34));
          vec4 field = texture2D(densityMap, (samplePoint.xz + shear) / 280. + .5);
          float cloudShape = 1.;
          float dustShape = 1.;
          float structure = smoothstep(.05, .27, field.r * .55 + field.b)
            * (1. - smoothstep(3., 8., abs(h))) * detailStrength;
          if (structure > .004) {
            #ifdef VOLUME_THREADS
              vec3 dustPoint = vec3(
                (samplePoint.x + .38 * samplePoint.z) * .064,
                h * .18 + .016 * samplePoint.x,
                (samplePoint.z - .38 * samplePoint.x) * .061
              );
              float flecks = textureLod(detailMap, dustPoint, 0.).r;
            #else
              float flecks = .5 + .24 * sin(samplePoint.x * 1.6 + h * 1.1)
                * sin(samplePoint.z * 1.5 - h * 1.46);
            #endif
            float detail = smoothstep(.28, .72, flecks);
            cloudShape = mix(1., .49 + detail * 1.0, structure);
            dustShape = mix(1., .54 + (1. - detail) * 1.50, structure);
          }
          float flare = 1.93 + .013 * radius;
          float disk = .94 * gaussian(h / flare) + .06 * gaussian(h / (flare * 1.85));
          float stars = field.r * (.69 + .65 * field.r) * disk * cloudShape;
          float oldDisk = field.g * gaussian(h / (4.1 + radius * .019));
          float extinction = field.b * (.83 * gaussian((h + .18) / 1.14)
            + .17 * gaussian(h / 2.45)) * (1.10 * dustContrast * dustShape);
          float hii = field.a * gaussian(h / 1.48) * cloudShape;

          float bulge = 0.;
          if (radius < 66.) {
            float longBar = .9759 * samplePoint.x - .2182 * samplePoint.z;
            float shortBar = .2182 * samplePoint.x + .9759 * samplePoint.z;
            float body = length(vec3(longBar / 23., shortBar / 5.7, h / 6.4));
            float halo = length(vec3(longBar / 25., shortBar / 16., h / 10.));
            float cusp = length(vec3(longBar / 5.5, shortBar / 3.5, h / 3.8));
            bulge = (.31 * exp(-1.75 * body) + .038 * exp(-2.05 * halo) + .72 * exp(-2.25 * cusp))
              * (1. - smoothstep(39., 66., radius));
          }

          vec3 armColor = mix(vec3(.25, .35, .54), vec3(.63, .76, .94), smoothstep(.12, .83, field.r));
          vec3 oldColor = mix(vec3(.55, .45, .36), vec3(.27, .34, .47), smoothstep(15., 66., radius));
          vec3 emission = armColor * stars * .205 + oldColor * oldDisk * .064
            + vec3(1., .78, .54) * bulge
            + vec3(.98, .25, .37) * hii * .39
            + vec3(.16, .09, .052) * extinction * .025;

          // Integrate front to back. Dust attenuates everything emitted behind the sample.
          float through = exp(-extinction * segment);
          light += transmission * emission * segment * sqrt(through)
            * (1. - smoothstep(20., 28., abs(samplePoint.y)));
          transmission *= through;
          p += advance;
          remaining -= dt;
        }

        // A soft highlight shoulder keeps the nucleus ivory and the arms blue-white.
        float exposure = mix(.66, 1.25, smoothstep(52., 205., eyeDistance));
        exposure *= mix(.59, 1., smoothstep(.05, .66, abs(ray.y))) * pictureExposure;
        vec3 mapped = 1. - exp(-light * exposure);
        float peak = max(mapped.r, max(mapped.g, mapped.b));
        vec3 displayLight = pow(mix(mapped, vec3(peak), .12 * smoothstep(.62, 1., peak)), vec3(1.02));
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
    update(opacity, inMotion, pixelCount) {
      material.uniforms.opacityScale.value = opacity;
      const movingSpacing = 2.2 + 1.15 * galaxySmooth(2e6, 10e6, pixelCount);
      material.uniforms.sampleSpacing.value = inMotion ? movingSpacing : .60;
    },
  };
}
