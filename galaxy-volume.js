/* global THREE */
"use strict";

const GALAXY_RADIUS = 140;
const GALAXY_HEIGHT = 28;
const DENSITY_SIZE = 896;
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
      const grain = galaxyNoise(x * 1.37 - 24, z * 1.37 + 13);
      const clouds = .46 * large + .30 * medium + .16 * small + .08 * grain;
      const texture = .27 + 1.28 * galaxySmooth(.19, .81, clouds);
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
        const ridge = galaxyBump((cross - 1.1) / (breadth * (.45 + .27 * medium)));
        const body = galaxyBump(cross / breadth);
        const luminousPatches = .54 + .46 * galaxySmooth(.15, .82, segmentation * .64 + medium * .36);
        const spurs = galaxyBump((cross + breadth * .71 - 4.2 * Math.sin(18 * t + arm.phase)) / (breadth * .62));
        young += fade * texture * (.40 * body + .79 * ridge * luminousPatches
          + .32 * galaxyBump(braided / (breadth * .44)) + .19 * spurs * medium);
        wisps += fade * (.20 * galaxyBump(cross / (breadth * 1.84)) + .22 * spurs) * (.62 + .52 * medium);
        const channel = galaxyBump(lane / (.65 + breadth * .12 + .80 * small));
        const broken = galaxyBump(branch / (.53 + .52 * medium)) * galaxySmooth(.27, .63, clouds);
        const shards = body * galaxySmooth(.53, .82, 1 - .62 * small - .38 * grain);
        const ruptures = galaxyBump((cross - breadth * .30 + shear * .6) / (breadth * .82))
          * galaxySmooth(.50, .84, .76 * small + .24 * grain);
        dust += fade * (1.03 * channel + .66 * broken + .45 * shards + .34 * ruptures) * (.68 + .46 * medium);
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

      const oldDisk = Math.exp(-radius / 55) * (.39 + clouds * .47) + wisps + young * .11;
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

function createGalaxyVolume() {
  const data = buildGalaxyDensity();
  const texture = new THREE.DataTexture(data, DENSITY_SIZE, DENSITY_SIZE, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      densityMap: { value: texture },
      opacityScale: { value: 1 },
      sampleSpacing: { value: 1.15 },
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
      uniform float opacityScale;
      uniform float sampleSpacing;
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

        float dt = max(lengthThroughDisk / 160., sampleSpacing);
        float offset = .13 + .74 * pixelNoise(floor(gl_FragCoord.xy));
        vec3 p = eye + ray * (entry + dt * offset);
        vec3 advance = ray * dt;
        float remaining = lengthThroughDisk;
        vec3 light = vec3(0.);
        float transmission = 1.;

        for (int i = 0; i < 160; i++) {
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
          float flare = 2.5 + .016 * radius;
          float disk = .86 * gaussian(h / flare) + .14 * gaussian(h / (flare * 2.25));
          float stars = field.r * disk;
          float oldDisk = field.g * gaussian(h / (4.1 + radius * .019));
          float extinction = field.b * (.75 * gaussian((h + .3) / 1.38)
            + .21 * gaussian(h / 2.9)) * .86;
          float hii = field.a * gaussian(h / 1.68);

          float bulge = 0.;
          if (radius < 66.) {
            float longBar = .9759 * samplePoint.x - .2182 * samplePoint.z;
            float shortBar = .2182 * samplePoint.x + .9759 * samplePoint.z;
            float body = length(vec3(longBar / 23., shortBar / 6.8, h / 7.1));
            float halo = length(vec3(longBar / 26., shortBar / 19., h / 12.));
            float cusp = length(vec3(longBar / 6.5, shortBar / 4.8, h / 4.5));
            bulge = (.30 * exp(-1.7 * body) + .054 * exp(-1.9 * halo) + .80 * exp(-2.25 * cusp))
              * (1. - smoothstep(39., 66., radius));
          }

          vec3 armColor = mix(vec3(.25, .40, .70), vec3(.49, .68, .91), smoothstep(.14, .81, field.r));
          vec3 oldColor = mix(vec3(.53, .43, .34), vec3(.26, .38, .57), smoothstep(15., 66., radius));
          vec3 emission = armColor * stars * .180 + oldColor * oldDisk * .110
            + vec3(1., .754, .479) * bulge
            + vec3(.98, .19, .25) * hii * .43
            + vec3(.15, .081, .049) * extinction * .035;

          // Integrate front to back. Dust attenuates everything emitted behind the sample.
          float through = exp(-extinction * segment);
          light += transmission * emission * segment * sqrt(through)
            * (1. - smoothstep(20., 28., abs(samplePoint.y)));
          transmission *= through;
          p += advance;
          remaining -= dt;
        }

        // A soft highlight shoulder keeps the nucleus ivory and the arms blue-white.
        float exposure = mix(.65, 1.19, smoothstep(52., 205., length(eye)));
        exposure *= mix(.59, 1., smoothstep(.05, .66, abs(ray.y)));
        vec3 displayLight = pow(1. - exp(-light * exposure), vec3(.90));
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
    update(opacity, inMotion) {
      material.uniforms.opacityScale.value = opacity;
      material.uniforms.sampleSpacing.value = inMotion ? 4.0 : 1.15;
    },
  };
}
