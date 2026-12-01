/* global THREE, createNebulaView, createNebulaStars */
"use strict";

const targetNoise = `
  float hash(vec3 p) {
    p = fract(p * vec3(.1031,.11369,.13787));
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
      mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
      mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm3(vec3 p) {
    float v = 0., a = .52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec3(13.1, 7.7, 5.3);
      a *= .5;
    }
    return v;
  }
  float sq(float x) { return x * x; }
  float spow(float x, float y) { return pow(max(x, .00001), y); }
  float satan(float y, float x) { return atan(y, abs(x) + abs(y) > .00001 ? x : 1.); }
`;

// Sizes, separations and periods are compressed so the entire system can be viewed at once.
const closeupPlanetSystems = {
  sun: [
    ["水星", "Mercury", 1.56, .068, .24, 0xb5a18c, "mercury8k.jpg"],
    ["金星", "Venus", 2.00, .098, .62, 0xf2cb88, "venus8k.jpg"],
    ["地球", "Earth", 2.46, .108, 1, 0x62a8ff, "earth_hd.jpg"],
    ["火星", "Mars", 2.88, .085, 1.88, 0xe08050, "mars_hd.jpg"],
    ["木星", "Jupiter", 3.60, .245, 11.86, 0xe2b484, "jupiter.jpg"],
    ["土星", "Saturn", 4.38, .202, 29.45, 0xe7cf9c, "saturn_hd.jpg"],
    ["天王星", "Uranus", 5.14, .148, 84, 0x7cd5d0, "uranus_hd.jpg"],
    ["海王星", "Neptune", 5.88, .146, 165, 0x5c80f0, "neptune_hd.jpg"],
  ],
  proxima: [
    ["比邻星 d", "Proxima d", 1.88, .088, .014, 0xb88b76],
    ["比邻星 b", "Proxima b", 2.92, .138, .031, 0x8bb6d8],
  ],
  eps_eri: [["波江座 ε b", "Epsilon Eridani b", 2.74, .255, 7.3, 0xb8a48c]],
};

const starPhotospheres = {
  sun: ["sun.jpg", .68],
  betelgeuse: ["betelgeuse.jpg", .74],
  aldebaran: ["aldebaran.jpg", .74],
  proxima: ["proxima-active.png", .88],
  eps_eri: ["epsilon-eridani.png", .88],
  uy_scuti: ["uy-scuti.png", .88],
  vy_cma: ["vy-canis-majoris.png", .88],
};

function createTargetView(scene, useVolume, onReady) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const billboards = [];
  const clock = { value: 0 };
  const cameraRotation = new THREE.Quaternion();
  const stellarTextures = new Map();
  const textureLoader = new THREE.TextureLoader();
  const orbiters = [];
  const orbitLabels = document.querySelector("#planet-labels-layer");
  const orbiterPosition = new THREE.Vector3();
  const whiteTexture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  whiteTexture.needsUpdate = true;
  let current;
  let nebula;

  function shader(geometry, uniforms, fragment, transparent = false) {
    const material = new THREE.ShaderMaterial({
      uniforms: { clock, ...uniforms },
      vertexShader: `
        varying vec2 tex;
        varying vec3 point;
        varying float facing;
        void main() {
          point = position;
          tex = uv * 2. - 1.;
          vec4 eye = modelViewMatrix * vec4(position, 1.);
          vec3 n = normalMatrix * normal;
          float nLen = length(n);
          float eLen = length(eye.xyz);
          facing = (nLen > .00001 && eLen > .00001) ? clamp(dot(n / nLen, -eye.xyz / eLen), 0., 1.) : 1.;
          gl_Position = projectionMatrix * eye;
        }
      `,
      fragmentShader: `
        uniform float clock;
        uniform vec3 tint;
        varying vec2 tex;
        varying vec3 point;
        varying float facing;
        ${targetNoise}
        ${fragment}
      `,
      side: transparent ? THREE.DoubleSide : THREE.FrontSide,
      transparent,
      depthWrite: !transparent,
      blending: transparent ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  }

  function billboard(size, tint, fragment) {
    const mesh = shader(new THREE.PlaneGeometry(size, size), { tint }, fragment, true);
    billboards.push(mesh);
    return mesh;
  }

  function starTextureUniforms(id) {
    if (stellarTextures.has(id)) return stellarTextures.get(id);
    const surfaceMap = { value: whiteTexture };
    const surfaceWeight = { value: 0 };
    const uniforms = { surfaceMap, surfaceWeight };
    const photosphere = starPhotospheres[id];
    if (!photosphere) return uniforms;
    const [file, weight] = photosphere;
    stellarTextures.set(id, uniforms);
    const loaded = textureLoader.load(`textures/${file}`, texture => {
      surfaceMap.value = texture;
      surfaceWeight.value = weight;
      onReady();
    }, undefined, () => {
      loaded.dispose();
      stellarTextures.delete(id);
    });
    loaded.generateMipmaps = false;
    loaded.minFilter = THREE.LinearFilter;
    return uniforms;
  }

  function starSurface(target, tint, radius) {
    const giant = target.model === "giant" || target.model === "hypergiant";
    const supergiant = target.id === "betelgeuse" || target.model === "hypergiant";
    const isHyper = target.model === "hypergiant";

    const mesh = shader(new THREE.SphereGeometry(radius, 160, 96), {
      tint,
      ...starTextureUniforms(target.id),
      scale: { value: target.id === "uy_scuti" ? 2.55 : supergiant ? 3.8 : giant ? 7.5 : 12.5 },
      isSuper: { value: supergiant ? 1.0 : 0.0 },
    }, `
      uniform float scale;
      uniform float isSuper;
      uniform sampler2D surfaceMap;
      uniform float surfaceWeight;
      void main() {
        vec3 p = normalize(point);
        vec3 flow = vec3(noise(p * 5.2 + vec3(clock * .018)), noise(p * 7.4 + 15.), noise(p * 4.8 + 35.));
        vec3 drift = p * scale + 1.55 * flow + vec3(clock * .026, -clock * .014, clock * .02);
        float cells = noise(drift) * .60 + noise(drift * 2.8) * .26 + noise(p * 88.) * .14;
        float heat = spow(smoothstep(.15, .86, cells), 1.12);
        float hot = spow(max(0., dot(p, normalize(vec3(-.45, .42, .68)))), 14.);

        vec3 deep = tint * (.34 + .72 * heat);
        vec3 bright = mix(tint, vec3(1.0, .96, .80), .68);
        vec3 color = mix(deep, bright, clamp(.36 * heat + .48 * hot, 0., 1.));

        if (surfaceWeight > 0.) {
          vec2 uv = tex * .5 + .5;
          uv.x = fract(uv.x + clock * .0025 + (flow.x + flow.y) * .008);
          vec3 detail = texture2D(surfaceMap, uv).rgb;
          float seam = smoothstep(0., .032, min(uv.x, 1. - uv.x));
          float poles = smoothstep(0., .075, min(uv.y, 1. - uv.y));
          color = mix(color, detail * (.94 + heat * .24), seam * poles * surfaceWeight);
        }

        float granular = noise(p * 140. + vec3(clock * .09));
        float granuleEdges = smoothstep(.22, .72, granular * .64 + noise(p * 64. + flow * .75) * .36);
        float facula = spow(max(0., sin(34. * cells + flow.x * 4.2)), 7.) * smoothstep(.52, .80, cells);
        color *= 1. + (.38 * granuleEdges - .20) * (1. - .60 * surfaceWeight);
        color += mix(tint, vec3(1.0, .92, .70), .48) * facula * .24 * (1. - .45 * surfaceWeight);

        // Authentic limb darkening paired with fiery Fresnel chromosphere rim (100% NaN-safe on D3D11)
        float f = clamp(facing, 0., 1.);
        float limbDark = .34 + .72 * spow(f, .44);
        float chromosphere = spow(1. - f, isSuper > .5 ? 4.4 : 3.2);
        vec3 rimColor = isSuper > .5 ? mix(tint, vec3(1.0, .36, .10), .52) : mix(tint * 1.08, vec3(1.0, .78, .38), .62);
        vec3 finalCol = color * limbDark + rimColor * chromosphere * (isSuper > .5 ? .55 : .68);
        gl_FragColor = vec4(finalCol, 1.);
      }
    `);

    if (supergiant) mesh.scale.set(1.05, .97, 1.01);
    if (isHyper) {
      mesh.scale.set(1.08, .95, 1.02);
      // Sweeping smoky-amber & crimson circumstellar mass-loss dust shells and asymmetric outflow arcs (Hubble VY CMa / UY Scuti style)
      const shell = billboard(radius * 6.8, tint, `
        void main() {
          float r = length(tex);
          float a = satan(tex.y, tex.x);
          vec2 dir = tex / max(.0001, r);
          float n1 = fbm3(vec3(tex * 3.8, clock * .022));
          float n2 = fbm3(vec3(dir * 2.8 + tex * 5.2, 2.4 + clock * .018));
          float asym1 = .40 + .11 * sin(a * 2.0 + .6) + .06 * cos(a * 3.0 - 1.1) + .08 * (n1 - .5);
          float asym2 = .58 + .13 * cos(a * 2.0 - .9) + .07 * sin(a * 4.0 + .4) + .10 * (n2 - .5);
          float arc1 = exp(-sq((r - asym1) / .055)) * smoothstep(.28, .78, n1) * (.45 + .55 * sin(a - .4));
          float arc2 = exp(-sq((r - asym2) / .070)) * smoothstep(.32, .80, n2) * (.42 + .58 * cos(a + .8));
          float plume = smoothstep(.24, .34, r) * exp(-5.2 * max(0., r - .30)) * (.25 + .95 * n2);
          float fade = 1. - smoothstep(.62, .98, r);
          vec3 dustCol = mix(tint * .82, vec3(1.0, .68, .36), smoothstep(.35, .80, n1));
          float alpha = max(0., (plume * .34 + arc1 * .40 + arc2 * .26) * fade);
          gl_FragColor = vec4(dustCol, alpha);
        }
      `);
      shell.material.depthTest = false;
      shell.renderOrder = -1;
    }

    // Silky, natural multi-octave radial FBM solar corona (calibrated per star class so hypergiants stay fiery crimson-amber)
    const corona = billboard(radius * (isHyper ? 5.0 : 5.4), tint, `
      uniform float isSuper;
      void main() {
        float r = length(tex);
        vec2 unit = tex / max(.0001, r);
        float edge = isSuper > .5 ? .40 : .365;
        float dist = max(0., r - edge);

        // Multi-scale polar-warped FBM for genuine eclipse-style coronal streamers
        float streamBroad = fbm3(vec3(unit * 2.6, r * 1.4 - clock * .06));
        float streamFine = fbm3(vec3(unit * 6.8 + vec2(streamBroad * .7), r * 2.8 - clock * .12));
        float rays = spow(clamp(streamBroad * .58 + streamFine * .42, 0., 1.), 1.8);

        float innerHalo = exp(-19. * dist) * (.54 + .46 * streamFine);
        float midCorona = exp(-7.2 * dist) * (.18 + .72 * rays);
        float outerVeil = exp(-3.4 * dist) * (.05 + .16 * streamBroad);
        float mask = smoothstep(edge - .04, edge + .035, r) * (1. - smoothstep(.68, .99, r));

        vec3 innerCol = isSuper > .5 ? mix(tint, vec3(1.0, .44, .14), .42) : mix(tint, vec3(1.0, .94, .78), .48);
        vec3 outerCol = isSuper > .5 ? tint * .75 : mix(tint, vec3(1.0, .70, .38), .30);
        vec3 col = mix(innerCol, outerCol, smoothstep(0., .32, dist));
        float gain = isSuper > .5 ? .62 : .92;
        gl_FragColor = vec4(col, (innerHalo * .74 + midCorona * .40 + outerVeil) * mask * gain);
      }
    `);
    corona.material.uniforms.isSuper = { value: supergiant ? 1.0 : 0.0 };
    corona.material.depthTest = false;
    corona.renderOrder = 1;

    // Soft glowing plasma prominences for main-sequence stars and normal giants (skip stiff wires on hypergiants)
    if (!isHyper) {
      addProminences(radius, tint, supergiant);
    }
  }

  function addProminences(radius, tint, supergiant) {
    const activeRegions = supergiant ? 4 : 6;
    for (let region = 0; region < activeRegions; region++) {
      const azimuth = region * 2.39996 + .4;
      const y = .72 - (region + .4) * 1.44 / activeRegions;
      const xz = Math.sqrt(Math.max(.01, 1 - y * y));
      const axis = new THREE.Vector3(xz * Math.cos(azimuth), y, xz * Math.sin(azimuth));
      const tangent = new THREE.Vector3(-Math.sin(azimuth), .26 * Math.cos(region * 1.7), Math.cos(azimuth)).normalize();
      const arc = .16 + .16 * ((region * 7) % 11) / 10;
      const height = (supergiant ? .14 : .11) + .12 * ((region * 5) % 9) / 8;

      // Soft multi-layered translucent plasma ribbon arch (instead of thin metallic wires)
      const coordinates = Array.from({ length: 24 }, (_, seg) => {
        const progress = seg / 23;
        const bend = .03 * Math.sin(progress * 7. + region);
        return axis.clone().addScaledVector(tangent, arc * (progress * 2 - 1) + bend).normalize()
          .multiplyScalar(radius * (.97 + height * Math.pow(Math.sin(Math.PI * progress), 1.25)));
      });
      shader(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coordinates), 32, radius * .022, 8, false),
        { tint, seed: { value: region * 3.7 } }, `
          uniform float seed;
          void main() {
            float along = tex.x * .5 + .5;
            float flow = fbm3(vec3(along * 10. - clock * .45, seed, tex.y * 2.2));
            float edge = smoothstep(0., .18, along) * (1. - smoothstep(.82, 1., along));
            // Soft volumetric tube edge falloff using facing normal
            float softBody = spow(clamp(facing, 0., 1.), 1.35);
            vec3 plasma = mix(tint, vec3(1.0, .80, .42), .48 + .35 * flow);
            gl_FragColor = vec4(plasma, edge * softBody * smoothstep(.24, .82, flow) * .56);
          }
        `, true);
    }
  }

  function addPlanetOrbits(target) {
    const planets = closeupPlanetSystems[target.id];
    if (!planets) return;
    orbitLabels.hidden = false;

    for (const [index, properties] of planets.entries()) {
      const [name, english, distance, size, years, color, textureFile] = properties;
      const phase = index * 2.40 + .9;
      const period = 12 + 18 * Math.pow(years, .27);

      // Sleek luminous gradient orbit ring that trails gracefully behind the planet!
      const ringGeom = new THREE.RingGeometry(distance - .007, distance + .007, 160);
      ringGeom.rotateX(-Math.PI / 2);
      const orbitColor = new THREE.Color(color).lerp(new THREE.Color(0xc8dcf8), .62).convertLinearToSRGB();
      const ringMat = new THREE.ShaderMaterial({
        uniforms: {
          tint: { value: orbitColor },
          planetAngle: { value: phase },
        },
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }
        `,
        fragmentShader: `
          uniform vec3 tint;
          uniform float planetAngle;
          varying vec3 vPos;
          void main() {
            float a = atan(vPos.z, vPos.x);
            float diff = mod(planetAngle - a, 6.2831853);
            float trail = exp(-diff * 1.15) * .55 + .18;
            gl_FragColor = vec4(tint, trail);
          }
        `,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      const orbit = new THREE.Group();
      orbit.rotation.x = .11;
      orbit.add(ring);

      const gas = target.id === "eps_eri" || (target.solar && index >= 4);
      const hasAtmo = name === "地球" || name === "金星" || name === "天王星" || name === "海王星" || name === "比邻星 b" || gas;
      const map = { value: whiteTexture };
      const hasMap = { value: false };
      const body = shader(new THREE.SphereGeometry(size, 48, 32), {
        tint: { value: new THREE.Color(color).convertLinearToSRGB() },
        lightDirection: { value: new THREE.Vector3() },
        banded: { value: gas },
        hasAtmo: { value: hasAtmo ? 1.0 : 0.0 },
        planetMap: map,
        hasMap,
        phase: { value: phase },
      }, `
        uniform vec3 lightDirection;
        uniform float phase;
        uniform bool banded;
        uniform float hasAtmo;
        uniform bool hasMap;
        uniform sampler2D planetMap;
        void main() {
          vec3 p = normalize(point);
          float rocky = noise(p * 13. + phase) * .60 + noise(p * 45.) * .27 + noise(p * 103.) * .13;
          float latitude = p.y + .11 * noise(p * 7. + phase);
          float bands = .5 + .5 * sin(latitude * 31. + .85 * sin(latitude * 13.) + .24 * noise(p * 19.));
          vec3 material = tint * (banded ? .70 + .38 * bands + .16 * rocky : .48 + .68 * rocky);
          if (hasMap) material = texture2D(planetMap, vec2(fract(tex.x * .5 + .5 + clock * .014), tex.y * .5 + .5)).rgb;
          float ndotl = dot(p, lightDirection);
          float day = .14 + .94 * smoothstep(-.16, .88, ndotl);
          float sunRim = smoothstep(-.25, .65, ndotl);
          float atmo = spow(1. - clamp(facing, 0., 1.), 2.8) * (.22 + .78 * sunRim) * (hasAtmo > .5 ? .72 : .16);
          vec3 atmoCol = mix(tint, vec3(.74, .90, 1.0), .45);
          gl_FragColor = vec4(material * day + atmoCol * atmo, 1.);
        }
      `);

      if (textureFile) {
        const image = new Image();
        image.onload = () => {
          if (orbit.parent !== group) return;
          const tile = document.createElement("canvas");
          tile.width = 1024;
          tile.height = 512;
          tile.getContext("2d").drawImage(image, 0, 0, tile.width, tile.height);
          const texture = new THREE.CanvasTexture(tile);
          body.userData.planetTexture = texture;
          map.value = texture;
          hasMap.value = true;
          onReady();
        };
        image.src = "solar/assets/" + textureFile;
      }

      if (name === "土星") {
        const rings = shader(new THREE.RingGeometry(size * 1.30, size * 2.42, 128), {
          tint: { value: new THREE.Color(0xf0d5ae).convertLinearToSRGB() },
          inner: { value: size * 1.30 },
          outer: { value: size * 2.42 },
        }, `
          uniform float inner;
          uniform float outer;
          void main() {
            float r = (length(point.xy) - inner) / (outer - inner);
            float cassini = 1. - .94 * exp(-sq((r - .62) / .034));
            float encke = 1. - .72 * exp(-sq((r - .86) / .012));
            float innerFade = smoothstep(0., .10, r);
            float outerFade = 1. - smoothstep(.90, 1.0, r);
            float bands = .62 + .22 * sin(r * 58.) + .14 * sin(r * 145.) + .06 * cos(r * 240.);
            vec3 col = mix(tint * .82, vec3(1.0, .93, .82), .4 + .4 * sin(r * 18.));
            gl_FragColor = vec4(col, bands * cassini * encke * innerFade * outerFade * .88);
          }
        `, true);
        rings.rotation.x = Math.PI * .41;
        rings.material.blending = THREE.NormalBlending;
        body.add(rings);
      }

      orbit.add(body);
      group.add(orbit);
      const label = document.createElement("span");
      label.className = "planet-badge";
      label.style.setProperty("--planet-color", "#" + color.toString(16).padStart(6, "0"));
      orbitLabels.append(label);
      orbiters.push({ body, ringMat, name, english, label, distance, period, phase });
    }
  }

  function accretion(tint, target) {
    const stellarMass = target.id === "cygnus";
    const bhGroup = new THREE.Group();
    group.add(bhGroup);

    // Pure obsidian Event Horizon core
    const horizon = new THREE.Mesh(
      new THREE.SphereGeometry(1.02, 96, 64),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    horizon.renderOrder = 1;
    bhGroup.add(horizon);

    // Relativistic volumetric plasma Accretion Disk (Interstellar Gargantua-inspired temperature gradient + Doppler beaming)
    const disk = shader(new THREE.PlaneGeometry(11.6, 11.6), {
      tint,
      falloff: { value: stellarMass ? 5.2 : 3.9 },
      isCygnus: { value: stellarMass ? 1.0 : 0.0 },
    }, `
      uniform float falloff;
      uniform float isCygnus;
      void main() {
        float r = length(tex);
        float a = satan(tex.y, tex.x);
        float isco = .215;
        float d = r - isco;
        if (d < -.02 || r > .99) discard;

        // Smooth logarithmic Keplerian differential spiral flow
        float omega = .42 / spow(max(.14, r), 1.05);
        float spiralAngle = a + 7.5 * log(max(.14, r)) - clock * omega;
        vec2 swirlUv = vec2(cos(spiralAngle), sin(spiralAngle)) * (2.6 + 6.5 * r);
        float turb1 = fbm3(vec3(swirlUv * 1.1, clock * .09));
        float turb2 = fbm3(vec3(swirlUv * 2.5 + vec2(turb1 * 1.8), clock * .15 + 4.1));

        // Wispy sheared plasma lanes (organic turbulence, never stiff sine rings)
        float shearLane = .46 + .54 * sin(r * 46. + turb1 * 6.5 + spiralAngle * 2.0);
        float fineFilaments = .38 + .62 * smoothstep(.22, .80, turb2);
        float structure = mix(fineFilaments, shearLane * fineFilaments, .55);

        // Relativistic Doppler beaming: approaching side blazing bright, receding side deeper amber/crimson
        float doppler = .42 + 1.08 * spow(.5 + .5 * cos(a - .52), 1.9);

        float innerEdge = smoothstep(-.008, .042, d);
        float radialDecay = exp(-max(0., d) * falloff) * (1. - smoothstep(.58, .98, r));
        float iscoGlow = exp(-sq((d - .022) / .024)) * (.68 + .42 * turb1);

        // Blackbody plasma temperature gradient from incandescent ISCO to molten gold -> deep crimson outer rim
        float temp = exp(-max(0., d) * 4.8) * (.68 + .42 * doppler);
        vec3 outerCol = isCygnus > .5 ? vec3(.18, .36, .88) : vec3(.68, .16, .04);
        vec3 midCol = isCygnus > .5 ? vec3(.52, .82, 1.0) : vec3(1.0, .54, .14);
        vec3 hotCol = isCygnus > .5 ? vec3(.94, .98, 1.0) : vec3(1.0, .94, .78);
        vec3 color = mix(outerCol, midCol, smoothstep(.08, .48, temp));
        color = mix(color, hotCol, smoothstep(.48, .98, temp));

        float intensity = doppler * (innerEdge * radialDecay * (structure * 1.48 + .24) + iscoGlow * .95);
        gl_FragColor = vec4(color * (1.05 + .45 * iscoGlow), intensity);
      }
    `, true);
    disk.rotation.set(-Math.PI / 2, 0, .24);
    disk.renderOrder = 2;
    bhGroup.add(disk);

    // Subtle secondary inclined hot plasma veil for vertical 3D disk thickness
    const diskVeil = shader(new THREE.PlaneGeometry(9.2, 9.2), {
      tint,
      isCygnus: { value: stellarMass ? 1.0 : 0.0 },
    }, `
      uniform float isCygnus;
      void main() {
        float r = length(tex);
        float a = satan(tex.y, tex.x);
        float d = r - .23;
        float n = fbm3(vec3(tex * 5.2, clock * .10 + 1.9));
        float band = smoothstep(0., .06, d) * exp(-max(0., d) * 4.8) * (1. - smoothstep(.55, .95, r));
        float doppler = .45 + .85 * spow(.5 + .5 * cos(a - .52), 1.8);
        vec3 col = isCygnus > .5 ? vec3(.58, .84, 1.0) : vec3(1.0, .62, .22);
        gl_FragColor = vec4(col, band * doppler * (.28 + .45 * n) * .42);
      }
    `, true);
    diskVeil.rotation.set(-Math.PI / 2 + .06, 0, .24);
    diskVeil.renderOrder = 2;
    bhGroup.add(diskVeil);

    // Gravitational Lensing Halo + Razor-Sharp Photon Ring + Upper & Lower Warped Disk Arches (Billboard)
    const lensing = billboard(9.4, tint, `
      uniform float isCygnus;
      void main() {
        vec2 q = mat2(cos(.24), -sin(.24), sin(.24), cos(.24)) * tex;
        float r = length(q);
        float a = satan(q.y, q.x);
        float shadow = smoothstep(.214, .232, r);

        // Smooth tangential plasma flow along the gravitationally bent light arcs (zero grainy blotches!)
        float swirl = fbm3(vec3(cos(a) * 2.8, sin(a) * 2.8 + r * 5.5, clock * .12));
        float streak = .52 + .48 * sin(r * 74. + swirl * 5.2 - clock * .6);
        float doppler = .44 + .92 * spow(.5 + .5 * cos(a - .58), 1.8);

        // Crisp double Einstein photon ring right outside the shadow silhouette
        float photonRing = exp(-sq((r - .234) / .0075)) * 1.45
          + exp(-sq((r - .252) / .015)) * .55;

        // Upper lensed far-side disk arch curving smoothly over the shadow with silky radial feathering
        vec2 upP = vec2(q.x * .94, (q.y - .012) * 1.07);
        float rUp = length(upP);
        float upperArch = exp(-sq((rUp - .282) / .044)) * exp(-max(0., rUp - .282) * 6.5)
          * smoothstep(-.10, .32, sin(a)) * (.48 + .65 * streak);

        // Lower lensed underside disk arch curving gracefully beneath the shadow
        vec2 loP = vec2(q.x * .96, (q.y + .016) * 1.12);
        float rLo = length(loP);
        float lowerArch = exp(-sq((rLo - .268) / .030)) * exp(-max(0., rLo - .268) * 7.5)
          * smoothstep(-.06, .35, -sin(a)) * (.45 + .62 * streak);

        // Soft ambient gravitational Einstein halo
        float halo = exp(-7.5 * max(0., r - .23)) * (1. - smoothstep(.46, .88, r)) * .18;

        vec3 warmCol = isCygnus > .5 ? vec3(.52, .84, 1.0) : vec3(1.0, .56, .16);
        vec3 ringCol = isCygnus > .5 ? vec3(.94, .98, 1.0) : vec3(1.0, .93, .76);
        vec3 col = mix(warmCol, ringCol, clamp(.32 + .64 * photonRing, 0., 1.));

        float alpha = shadow * (photonRing * (.64 + .38 * doppler) + (upperArch * .92 + lowerArch * .58) * doppler + halo);
        gl_FragColor = vec4(col, alpha);
      }
    `);
    lensing.material.uniforms.isCygnus = { value: stellarMass ? 1.0 : 0.0 };
    lensing.renderOrder = 3;

    // Cygnus X-1 microquasar relativistic polar jets
    if (stellarMass) {
      const jetAxis = new THREE.Group();
      jetAxis.rotation.set(0, 0, .24);
      bhGroup.add(jetAxis);
      for (const angle of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        const jet = shader(new THREE.PlaneGeometry(3.8, 9.8), { tint }, `
          void main() {
            float y = abs(tex.y);
            float env = smoothstep(.11, .24, y) * exp(-2.2 * y) * (1. - smoothstep(.75, 1., y));
            float spread = .022 + .065 * y;
            float dist = tex.x / spread;
            float core = exp(-dist * dist * 1.8);
            float sheath = exp(-dist * dist * .28);
            float pulse = .55 + .45 * fbm3(vec3(tex.x * 16., y * 14. - clock * 1.4, 1.3));
            vec3 col = mix(vec3(.34, .66, 1.0), vec3(.92, .97, 1.0), core);
            gl_FragColor = vec4(col, env * (core * .78 + sheath * .28) * pulse * .58);
          }
        `, true);
        jet.rotation.y = angle;
        jet.renderOrder = 2;
        jetAxis.add(jet);
      }
    }
  }

  function pillarMesh(column) {
    const elevation = 3.8 - column * .84;
    const geometry = new THREE.SphereGeometry(1, 54, 48);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const y = vertices.getY(i);
      const t = (y + 1) * .5;
      const x = vertices.getX(i), z = vertices.getZ(i);
      const a = Math.atan2(z, x);
      const texture = .10 * Math.sin(t * 37. + a * 3.) + .13 * Math.sin(t * 19. - a * 4.) + .05 * Math.cos(t * 73. + a * 9.);
      const width = (.52 - t * .24) * (1 + texture) + .12 * Math.exp(-((t - .89) ** 2) / .018);
      vertices.setXYZ(i, x * width + (column - 1) * 1.18 + t * .40, -1.9 + t * elevation, z * width + .42 + column * .27);
    }
    geometry.computeVertexNormals();
    const cloud = shader(geometry, {}, `
      void main() {
        float clouds = .52 * noise(point * 7.) + .32 * noise(point * 19.) + .16 * noise(point * 53.);
        float ridge = smoothstep(.42, .82, clouds);
        float rim = spow(1. - clamp(facing, 0., 1.), 2.8);
        vec3 rust = mix(vec3(.045, .020, .018), vec3(.34, .14, .065), clouds);
        vec3 edge = mix(vec3(.96, .62, .30), vec3(.32, .86, .88), smoothstep(.4, .9, rim)) * rim * (.28 + .82 * ridge);
        float base = smoothstep(-1.86, -.78, point.y + .2 * clouds);
        float opacity = smoothstep(.015, .48, facing + .22 * clouds);
        gl_FragColor = vec4(rust * (.55 + .45 * ridge) + edge, base * opacity * .96);
      }
    `, true);
    cloud.material.side = THREE.FrontSide;
    cloud.material.blending = THREE.NormalBlending;
    cloud.renderOrder = 2;
  }

  function openCluster(target) {
    let seed = target.id === "rsgc2" ? 826912 : 491616;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const drift = () => random() + random() + random() + random() - 2;
    const isM11 = target.id === "m11";
    const double = target.model === "double-cluster";
    const redSupergiants = target.id === "rsgc2" ? 26 : target.id === "rsgc1" ? 14 : 0;
    const red = redSupergiants > 0;
    const pleiades = target.id === "pleiades";

    const sapphire = new THREE.Color(0x84b6ff).convertLinearToSRGB();
    const ice = new THREE.Color(0xd2e8ff).convertLinearToSRGB();
    const white = new THREE.Color(0xf8faff).convertLinearToSRGB();
    const gold = new THREE.Color(0xffd296).convertLinearToSRGB();
    const ruby = new THREE.Color(0xff9258).convertLinearToSRGB();

    const positions = [], colors = [], powers = [];
    const add = (x, y, z, color, signal) => {
      positions.push(x, y, z);
      colors.push(color.r, color.g, color.b);
      powers.push(signal);
    };

    const total = isM11 ? 3400 : double ? 2800 : red ? 1900 : 1280;
    for (let i = 0; i < total; i++) {
      const angle = random() * Math.PI * 2;
      const radius = (isM11 ? 3.55 : double ? 1.92 : red ? 3.20 : 4.10)
        * Math.pow(random(), isM11 ? 1.32 : double ? 1.30 : red ? 1.12 : .76);
      const spread = .86 + .14 * Math.cos(angle * 3. + .6);
      const side = double ? (i % 2 ? 1 : -1) : 0;
      const x = Math.cos(angle) * radius * spread + side * 1.56;
      const y = Math.sin(angle) * radius * (isM11 ? .74 : .82) + x * .12 - side * .32;
      const z = drift() * (.68 + radius * .32) + side * .35;
      const signal = .14 + .68 * Math.pow(random(), 2.9);
      const spectral = random();
      const color = spectral < .32 ? sapphire : spectral < .62 ? ice : spectral < .82 ? white : spectral < .95 ? gold : ruby;
      add(x, y, z, color, signal);
    }

    const brightest = redSupergiants || (pleiades ? 9 : double ? 14 : 14);
    const brightStep = target.id === "rsgc2" ? 14 / 26 : 1;
    for (let i = 0; i < brightest; i++) {
      const angle = i * 2.39996;
      const x = isM11 ? (i % 2 ? -1 : 1) * (.21 + Math.floor(i / 2) * .36) + drift() * .39
        : double ? (i % 2 ? -1.56 : 1.56) + drift() * .89 : Math.cos(angle) * (.48 + .20 * i * brightStep);
      const y = isM11 ? -.79 + Math.floor(i / 2) * .32 + drift() * .34
        : double ? drift() * .93 : Math.sin(angle) * (.46 + .15 * i * brightStep);
      const col = red ? (i % 3 === 0 ? ruby : gold) : pleiades ? (i % 2 === 0 ? sapphire : ice) : (i % 4 === 2 ? gold : ice);
      add(x, y, drift() * 1.25, col, .86 + .14 * random());
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("shade", new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute("strength", new THREE.Float32BufferAttribute(powers, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: { height: { value: 720 } },
      vertexShader: `
        uniform float height;
        attribute vec3 shade;
        attribute float strength;
        varying vec3 tint;
        varying float energy;
        void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.);
          tint = shade;
          energy = strength;
          gl_PointSize = clamp(height * (.026 + .36 * strength * strength) / max(2.2, -p.z), 2.0, 96.);
          gl_Position = projectionMatrix * p;
        }
      `,
      fragmentShader: `
        varying vec3 tint;
        varying float energy;
        void main() {
          vec2 p = gl_PointCoord * 2. - 1.;
          float r = dot(p, p);
          float bright = smoothstep(.58, .96, energy);
          float core = exp(-r * 34.);
          float inner = exp(-r * 10.);
          float scatter = exp(-r * 3.6) * .20;
          vec2 rp = mat2(.965, -.258, .258, .965) * p;
          float rays = exp(-76. * abs(rp.x) - 3.6 * abs(rp.y))
            + exp(-76. * abs(rp.y) - 3.6 * abs(rp.x));
          float diag = (exp(-92. * abs(p.x + p.y) - 6. * abs(p.x - p.y))
            + exp(-92. * abs(p.x - p.y) - 6. * abs(p.x + p.y))) * .32;
          float mask = 1. - smoothstep(.66, 1., r);
          float intensity = (core * 1.10 + inner * .38 + scatter + bright * (.82 * rays + diag)) * mask;
          vec3 col = mix(tint, vec3(1.0), core * .62);
          gl_FragColor = vec4(col * (1.0 + .45 * bright), intensity * (.32 + .94 * energy));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    group.add(new THREE.Points(geometry, material));

    // Soft unresolved starlight core glow (gives rich 3D depth to M11, Double Cluster, RSGC1/2)
    const coreGlows = double
      ? [[-1.56, .32, -.35, 4.2, 0x6ca4ff], [1.56, -.32, .35, 4.2, 0x7cb0ff]]
      : red
        ? [[0, 0, 0, 5.4, 0xd87a48]]
        : isM11
          ? [[0, 0, 0, 5.2, 0x7aaeff]]
          : [[0, 0, 0, 6.4, 0x4c88e8]];
    for (const [cx, cy, cz, csize, hex] of coreGlows) {
      const glow = billboard(csize, { value: new THREE.Color(hex).convertLinearToSRGB() }, `
        void main() {
          float r = length(tex);
          float n = fbm3(vec3(tex * 3.2, 1.7));
          float soft = exp(-r * r * 4.2) * (1. - smoothstep(.65, 1., r));
          gl_FragColor = vec4(tint, soft * (.14 + .12 * n));
        }
      `);
      glow.position.set(cx, cy, cz);
      glow.renderOrder = -10;
    }

    // Painterly silky brushed sapphire-azure reflection nebulosity for Pleiades (replaces wormy sine stripes!)
    if (pleiades) {
      const clouds = [
        [.32, .46, -.65, 6.8, 0x3578f0, .38],
        [-1.15, -.34, -.12, 5.8, 0x4b94ff, .35],
        [.96, -.78, .18, 5.4, 0x2c68dc, .32],
        [-.12, .12, .40, 4.6, 0x6cb0ff, .28],
      ];
      for (const [idx, [x, y, z, size, hex, strength]] of clouds.entries()) {
        const haze = billboard(size, {
          value: new THREE.Color(hex).convertLinearToSRGB(),
        }, `
          void main() {
            // Brushed diagonal flow evoking Hubble's iconic Merope reflection dust streaks
            vec2 p = mat2(.84, -.54, .54, .84) * tex;
            float broad = fbm3(vec3(p * vec2(1.8, 4.6), ${idx + 1}.2));
            float silk = fbm3(vec3(p * vec2(2.4, 11.5) + vec2(broad * 1.4, 0.), ${idx + 4}.7));
            float wispy = smoothstep(.28, .82, broad * .55 + silk * .45);
            float streaks = spow(clamp(1. - abs(silk * 2. - 1.), 0., 1.), 1.8);
            float env = exp(-p.x * p.x * 2.1 - p.y * p.y * 3.4) * (1. - smoothstep(.68, 1., length(tex)));
            vec3 col = mix(tint, vec3(.82, .94, 1.0), streaks * .48);
            gl_FragColor = vec4(col, env * (wispy * .30 + streaks * .26) * ${strength.toFixed(2)});
          }
        `);
        haze.position.set(x, y, z);
        haze.renderOrder = -9;
      }
    }
  }

  function dust(kind, tint) {
    let state = 814913;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const bell = () => (random() + random() + random() + random() - 2) * 1.3;
    const positions = [], shades = [], sizes = [];
    const add = (x, y, z, color, size) => {
      positions.push(x, y, z);
      shades.push(color.r, color.g, color.b);
      sizes.push(size);
    };
    const pillars = kind === "pillars";
    const amber = new THREE.Color(pillars ? 0xe08d58 : 0xff78a4).convertLinearToSRGB();
    const blue = new THREE.Color(0x3cb8d8).convertLinearToSRGB();
    if (pillars) for (let column = 0; column < 3; column++) pillarMesh(column);
    for (let i = 0; i < 11500; i++) {
      const a = random() * Math.PI * 2, r = .35 + random() * 3.25;
      const arm = r * 1.27 + .34 * Math.sin(a * 3.);
      const plume = .7 + .34 * Math.sin(a * 2.0 + arm);
      let x = Math.cos(a) * r * plume, y = Math.sin(a) * r * .64, z = bell() * .78;
      let color = random() < .64 ? blue : amber;
      let size = .10 + random() * .30;
      if (pillars) {
        z -= 1.45;
        y += .26;
        size *= .94;
      }
      add(x, y, z, color, size);
    }
    for (let i = 0; i < 48; i++) {
      add(bell() * 1.9, bell() * 1.56, bell() * 1.9, tint, i < 4 ? .47 : .045 + random() * .06);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("shade", new THREE.Float32BufferAttribute(shades, 3));
    geometry.setAttribute("diameter", new THREE.Float32BufferAttribute(sizes, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: { height: { value: 720 }, opacity: { value: pillars ? .056 : .062 } },
      vertexShader: `
        attribute vec3 shade;
        attribute float diameter;
        uniform float height;
        varying vec3 tint;
        varying float light;
        varying float prominent;
        void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.);
          tint = shade;
          light = max(max(tint.r, tint.g), tint.b);
          prominent = smoothstep(.38, .53, diameter);
          gl_PointSize = clamp(height * diameter / max(.1, -p.z), 1., 104.);
          gl_Position = projectionMatrix * p;
        }
      `,
      fragmentShader: `
        varying vec3 tint;
        varying float light;
        varying float prominent;
        uniform float opacity;
        void main() {
          vec2 p = gl_PointCoord * 2. - 1.;
          float r = length(p);
          float mist = exp(-r * r * 5.4) * (1. - smoothstep(.73, 1., r));
          float core = exp(-r * r * 24.) * smoothstep(.84, .99, light);
          float spike = exp(-39. * abs(p.x) - 4.8 * abs(p.y)) + exp(-39. * abs(p.y) - 4.8 * abs(p.x));
          float shine = prominent * (.12 * mist + .42 * spike) * (1. - smoothstep(.60, 1., r));
          gl_FragColor = vec4(mix(tint, vec3(1.), core * .32), mist * opacity + core * .76 + shine);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    group.add(new THREE.Points(geometry, material));
  }

  function buildWhiteDwarf(tint) {
    const radius = .76;
    // Ultra-hot 25,200K incandescent diamond-blue/cyan degenerate photosphere
    shader(new THREE.SphereGeometry(radius, 144, 88), { tint }, `
      void main() {
        vec3 p = normalize(point);
        vec3 flow = vec3(
          fbm3(p * 3.8 + vec3(clock * .04)),
          fbm3(p * 4.2 + 9. - vec3(clock * .03)),
          fbm3(p * 4.0 + 18.)
        );
        float broad = fbm3(p * 6.5 + flow * 2.1);
        float fine = noise(p * 52. + flow * 3.2) * .68 + noise(p * 140.) * .32;
        float plasma = smoothstep(.22, .84, broad * .64 + fine * .36);
        float veins = spow(clamp(1. - abs(broad * 2. - 1.), 0., 1.), 3.5);

        vec3 sapphire = vec3(.22, .56, 1.0);
        vec3 diamond = vec3(.86, .95, 1.0);
        vec3 photosphere = mix(sapphire, diamond, .28 + .66 * plasma);
        float f = clamp(facing, 0., 1.);
        float limb = .34 + .56 * spow(f, .52);
        float fresnel = spow(1. - f, 2.8);
        vec3 rim = vec3(.34, .74, 1.0) * fresnel * .62;
        gl_FragColor = vec4(photosphere * limb + vec3(.14, .22, .34) * veins * limb + rim, 1.);
      }
    `);

    // Crystalline multi-layered optical scatter + crisp Hubble 4-point diffraction rays
    const glow = billboard(radius * 9.5, tint, `
      void main() {
        float r = length(tex);
        float limb = max(0., r - .20);
        float corona = smoothstep(.13, .22, r) * exp(-limb * 13.5);
        float scatter = exp(-r * r * 4.6) * (1. - smoothstep(.68, 1., r));
        float wideAura = exp(-r * 2.6) * (1. - smoothstep(.55, 1., r)) * .16;
        vec2 p = mat2(.94, -.34, .34, .94) * tex;
        float spikeMain = exp(-abs(p.x) * 95. - abs(p.y) * 3.4) + exp(-abs(p.y) * 95. - abs(p.x) * 3.4);
        float spikeDiag = (exp(-abs(p.x + p.y) * 110. - abs(p.x - p.y) * 5.2)
          + exp(-abs(p.x - p.y) * 110. - abs(p.x + p.y) * 5.2)) * .30;
        float spikeMask = smoothstep(.18, .32, r) * (1. - smoothstep(.70, .98, r));
        float alpha = .62 * corona + .28 * scatter + wideAura + (.42 * spikeMain + spikeDiag) * spikeMask;
        vec3 col = mix(vec3(.42, .78, 1.0), vec3(.95, .98, 1.0), clamp(corona + spikeMain * .7, 0., 1.));
        gl_FragColor = vec4(col, alpha);
      }
    `);
    glow.material.depthTest = false;
    glow.renderOrder = 2;
  }

  function buildNeutronStar(target, tint) {
    const crab = target.id === "crab";
    const axis = new THREE.Group();
    axis.rotation.set(.26, 0, crab ? -.42 : .36);
    group.add(axis);
    const place = mesh => axis.add(mesh);

    // Incandescent sapphire-diamond Neutron Star core with glowing twin magnetic hot-spot poles (no more gray rock!)
    place(shader(new THREE.SphereGeometry(.38, 96, 64), { tint }, `
      void main() {
        vec3 p = normalize(point);
        float a = satan(p.z, p.x) + clock * 1.4;
        vec3 pole = normalize(vec3(.26 * cos(a), .96, .26 * sin(a)));
        float caps = spow(abs(dot(p, pole)), 10.);
        float crust = fbm3(p * 14. + vec3(0., clock * .25, 0.));
        float f = clamp(facing, 0., 1.);
        float fresnel = spow(1. - f, 2.2);
        vec3 bodyCol = mix(vec3(.26, .58, 1.0), vec3(.86, .96, 1.0), .35 + .65 * caps);
        vec3 finalCol = bodyCol * (.72 + .42 * crust + 1.15 * caps) * (.56 + .48 * f)
          + vec3(.45, .86, 1.0) * fresnel * 1.1;
        gl_FragColor = vec4(finalCol, 1.);
      }
    `));

    // Glowing 3D Dipole Magnetic Field Lines (signature astrophysical pulsar magnetosphere!)
    const fieldLines = 10;
    for (let i = 0; i < fieldLines; i++) {
      const phi = (i / fieldLines) * Math.PI * 2;
      const maxR = (crab ? 2.15 : 1.85) * (i % 2 === 0 ? 1.0 : .76);
      const pts = [];
      for (let s = 0; s <= 32; s++) {
        const theta = .18 + (s / 32) * (Math.PI - .36);
        const r = maxR * Math.sin(theta) * Math.sin(theta);
        pts.push(new THREE.Vector3(
          r * Math.sin(theta) * Math.cos(phi),
          r * Math.cos(theta),
          r * Math.sin(theta) * Math.sin(phi)
        ));
      }
      const lineMesh = shader(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .013, 6, false),
        { tint, phase: { value: i * .63 } }, `
          uniform float phase;
          void main() {
            float along = tex.x * .5 + .5;
            float pulse = .5 + .5 * sin(along * 18. - clock * 3.2 + phase);
            float ends = smoothstep(0., .15, along) * (1. - smoothstep(.85, 1., along));
            vec3 col = mix(vec3(.32, .74, 1.0), vec3(.68, .56, 1.0), .35 + .35 * pulse);
            gl_FragColor = vec4(col, ends * (.14 + .26 * pulse) * spow(clamp(facing, 0., 1.), .8));
          }
        `, true);
      place(lineMesh);
    }

    // Silky collimated Relativistic Polar Jets (3 intersecting smooth planes -> seamless from every orbit angle!)
    for (const angle of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
      const jet = shader(new THREE.PlaneGeometry(5.6, 11.4), {
        tint,
        width: { value: crab ? .058 : .036 },
      }, `
        uniform float width;
        void main() {
          float y = abs(tex.y);
          float sway = tex.y * (.07 + .05 * sin(y * 8. - clock * .7));
          float envelope = smoothstep(.022, .095, y) * exp(-1.65 * y) * (1. - smoothstep(.72, 1., y));
          float spread = .013 + width * y;
          float dist = (tex.x - sway) / spread;
          float helix = .46 * sin(y * 24. - clock * 3.4 + sign(tex.y) * 1.5);
          float turb = fbm3(vec3(tex.x * 22., y * 16. - clock * 1.8, 2.1));
          float core = exp(-sq(dist / .32));
          float strand = exp(-sq((dist - helix) / .58)) * (.45 + .75 * turb);
          float sheath = exp(-dist * dist * .22) * (.45 + .55 * turb);
          float knot = spow(.5 + .5 * cos(y * 34. - clock * 4.2), 3.);
          vec3 outerCol = mix(vec3(.32, .68, 1.0), vec3(.58, .48, 1.0), smoothstep(.1, .7, y));
          vec3 col = mix(outerCol, vec3(.94, .98, 1.0), clamp(core * .82 + knot * .22, 0., 1.));
          float light = envelope * (1.15 * core + (.48 + .55 * knot) * strand + .32 * sheath);
          gl_FragColor = vec4(col, light * .78);
        }
      `, true);
      jet.rotation.y = angle;
      place(jet);
    }

    // Luminous Chandra X-ray inspired Synchrotron Wind Nebula Torus (silky rings + electric cyan/violet wisps!)
    const torus = shader(new THREE.PlaneGeometry(9.2, 9.2), {
      tint,
      shock: { value: crab ? .66 : .76 },
    }, `
      uniform float shock;
      void main() {
        float r = length(tex);
        float a = satan(tex.y, tex.x);
        float doppler = .38 + .78 * spow(.5 + .5 * cos(a - .75), 1.5);
        float swirlA = a + 3.2 * log(max(.12, r)) - clock * .28;
        float turb = fbm3(vec3(cos(swirlA) * 3.2, sin(swirlA) * 3.2, r * 6.5 - clock * .22));

        float wave = .024 * sin(a * 3. + turb * 3.0);
        float innerShock = exp(-sq((r - .30 - wave) / .042));
        float midRing = exp(-sq((r - .49 + wave * .8) / .075)) * (.45 + .65 * turb);
        float outerArc = exp(-sq((r - shock - wave) / .045)) * (.42 + .68 * turb);
        float wisps = smoothstep(.18, .32, r) * exp(-2.6 * max(0., r - .28)) * (1. - smoothstep(.66, .98, r)) * turb;

        vec3 violet = vec3(.48, .42, .98);
        vec3 cyan = vec3(.32, .82, 1.0);
        vec3 hot = vec3(.90, .98, 1.0);
        vec3 col = mix(violet, cyan, smoothstep(.2, .75, turb + innerShock * .5));
        col = mix(col, hot, innerShock * .62);

        float alpha = doppler * (.82 * innerShock + .48 * midRing + .38 * outerArc + .42 * wisps);
        gl_FragColor = vec4(col, alpha);
      }
    `, true);
    torus.rotation.x = Math.PI / 2;
    place(torus);

    // Subtle secondary inclined synchrotron halo for 3D volumetric thickness
    const torusUpper = shader(new THREE.PlaneGeometry(7.2, 7.2), { tint }, `
      void main() {
        float r = length(tex);
        float turb = fbm3(vec3(tex * 4.2, clock * .16 + 3.1));
        float ring = exp(-sq((r - .46) / .14)) * (1. - smoothstep(.62, .96, r));
        vec3 col = mix(vec3(.38, .62, 1.0), vec3(.62, .48, 1.0), turb);
        gl_FragColor = vec4(col, ring * (.22 + .40 * turb) * .45);
      }
    `, true);
    torusUpper.rotation.x = Math.PI / 2;
    torusUpper.position.y = .22;
    place(torusUpper);

    // Shimmering equatorial synchrotron particles
    let pSeed = crab ? 91231 : 54127;
    const prand = () => {
      pSeed = (Math.imul(1664525, pSeed) + 1013904223) >>> 0;
      return pSeed / 4294967296;
    };
    const pPos = [], pCol = [];
    for (let i = 0; i < 420; i++) {
      const ang = prand() * Math.PI * 2;
      const rad = 1.1 + prand() * 3.1;
      const py = (prand() + prand() - 1) * (.22 + rad * .12);
      pPos.push(Math.cos(ang) * rad, py, Math.sin(ang) * rad);
      const c = prand() < .65 ? [.48, .88, 1.0] : [.72, .62, 1.0];
      pCol.push(c[0], c[1], c[2]);
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
    pGeom.setAttribute("shade", new THREE.Float32BufferAttribute(pCol, 3));
    const pMat = new THREE.ShaderMaterial({
      uniforms: { height: { value: 720 }, clock },
      vertexShader: `
        uniform float height;
        uniform float clock;
        attribute vec3 shade;
        varying vec3 vCol;
        void main() {
          float ang = clock * .18 / max(.6, length(position.xz));
          float ca = cos(ang), sa = sin(ang);
          vec3 rot = vec3(position.x * ca - position.z * sa, position.y, position.x * sa + position.z * ca);
          vec4 vp = modelViewMatrix * vec4(rot, 1.);
          vCol = shade;
          gl_PointSize = clamp(height * .038 / max(1.5, -vp.z), 1.6, 12.);
          gl_Position = projectionMatrix * vp;
        }
      `,
      fragmentShader: `
        varying vec3 vCol;
        void main() {
          vec2 p = gl_PointCoord * 2. - 1.;
          float r = dot(p, p);
          float a = exp(-r * 10.) * (1. - smoothstep(.65, 1., r));
          gl_FragColor = vec4(mix(vCol, vec3(1.), exp(-r * 28.) * .5), a * .75);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeom, pMat);
    place(particles);

    // Radiant central core bloom + ethereal supernova-remnant halo
    billboard(crab ? 8.6 : 7.0, tint, `
      void main() {
        float r = length(tex);
        float veil = fbm3(vec3(tex * 4.5, clock * .05));
        float core = exp(-14. * r) * 1.15;
        float aura = exp(-4.2 * r) * (.22 + .38 * veil);
        vec3 col = mix(vec3(.38, .72, 1.0), vec3(.92, .98, 1.0), clamp(core, 0., 1.));
        gl_FragColor = vec4(col, (core + aura) * .68 * (1. - smoothstep(.65, 1., r)));
      }
    `);
  }

  function clear() {
    const resources = new Set();
    group.traverse(node => {
      if (node.userData.planetTexture) resources.add(node.userData.planetTexture);
      node.userData.cloudWorker?.terminate();
      if (node.userData.cloudTexture) resources.add(node.userData.cloudTexture);
      if (node.geometry) resources.add(node.geometry);
      for (const material of [].concat(node.material ?? [])) {
        if (material.map) resources.add(material.map);
        resources.add(material);
      }
    });
    for (const resource of resources) resource.dispose();
    group.clear();
    billboards.length = 0;
    orbiters.length = 0;
    orbitLabels.replaceChildren();
    orbitLabels.hidden = true;
    nebula = null;
    current = null;
    group.visible = false;
  }

  function setTarget(target) {
    if (current === target) return;
    clear();
    current = target;
    group.position.copy(target.position);
    group.rotation.set(0, 0, 0);
    const tint = { value: new THREE.Color(target.color).convertLinearToSRGB() };
    if (target.model === "black-hole") accretion(tint, target);
    else if (target.model === "white-dwarf") buildWhiteDwarf(tint);
    else if (target.model === "neutron-star" || target.model === "pulsar") buildNeutronStar(target, tint);
    else if (useVolume && ["nebula", "pillars"].includes(target.model)) {
      nebula = createNebulaView(target, onReady);
      group.add(nebula, createNebulaStars(target));
    } else if (target.model === "cluster" || target.model === "double-cluster") {
      openCluster(target);
    } else if (target.model === "nebula" || target.model === "pillars") {
      dust(target.model, tint.value);
    } else {
      const size = target.solar ? 1.14 : target.model === "hypergiant" ? 2.15
        : target.id === "betelgeuse" ? 1.60 : target.model === "giant" ? 1.35 : 1.12;
      starSurface(target, tint, size);
      addPlanetOrbits(target);
    }
  }

  return {
    group, setTarget, clear,
    getNebula() { return nebula; },
    update(camera, seconds, physicalHeight) {
      clock.value = seconds;
      camera.getWorldQuaternion(cameraRotation);
      if (nebula || current?.model === "pillars") {
        group.rotation.y = current.presentationAngle;
      }
      if (nebula) group.worldToLocal(nebula.material.uniforms.eye.value.copy(camera.position));
      for (const mesh of billboards) mesh.quaternion.copy(cameraRotation);
      for (const { body, ringMat, distance, period, phase } of orbiters) {
        const angle = phase + seconds * Math.PI * 2 / period;
        body.position.set(distance * Math.cos(angle), 0, distance * Math.sin(angle));
        body.material.uniforms.lightDirection.value.copy(body.position).normalize().negate();
        if (ringMat) ringMat.uniforms.planetAngle.value = angle;
      }
      group.traverse(child => {
        if (child.isPoints && child.material.uniforms?.height) {
          child.material.uniforms.height.value = physicalHeight;
        }
      });
    },
    positionPlanetLabels(camera, width, height, english, show) {
      orbitLabels.hidden = !show || !orbiters.length;
      if (orbitLabels.hidden) return;
      const occupied = [];
      for (const { body, name, english: translation, label } of orbiters) {
        body.getWorldPosition(orbiterPosition).project(camera);
        const x = (orbiterPosition.x + 1) * width / 2;
        const y = (1 - orbiterPosition.y) * height / 2;
        label.hidden = Math.abs(orbiterPosition.z) >= 1 || x < 18 || x > width - 90 ||
          y < 18 || y > height - 20 || occupied.some(([px, py]) => Math.abs(x - px) < 75 && Math.abs(y - py) < 17);
        if (label.hidden) continue;
        label.textContent = english ? translation : name;
        label.style.left = `${x}px`;
        label.style.top = `${y}px`;
        occupied.push([x, y]);
      }
    },
  };
}
