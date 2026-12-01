/* global THREE */
"use strict";

function createPostFX(renderer) {
  const isWebGL2 = renderer.capabilities.isWebGL2;
  const gl = renderer.getContext();
  const canHalfFloat = isWebGL2 && Boolean(
    gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")
  );
  const targetType = canHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
  // Avoid 4x MSAA on the full-res 64-bit HalfFloat target (saves ~75% VRAM bandwidth on mid-range GPUs)
  const msaaSamples = 0;

  const quadScene = new THREE.Scene();
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeom = new THREE.PlaneGeometry(2, 2);
  const quadMesh = new THREE.Mesh(quadGeom, null);
  quadMesh.frustumCulled = false;
  quadScene.add(quadMesh);

  const baseVertex = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0., 1.);
    }
  `;

  // 1. Soft-knee luminance highlight extraction (HDR-aware, calibrated so midtones stay crisp & rich)
  const extractMat = new THREE.ShaderMaterial({
    uniforms: {
      tInput: { value: null },
      texelSize: { value: new THREE.Vector2(1, 1) },
      threshold: { value: .78 },
      knee: { value: .26 },
    },
    vertexShader: baseVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D tInput;
      uniform vec2 texelSize;
      uniform float threshold;
      uniform float knee;
      varying vec2 vUv;

      vec3 sanitize(vec3 c) {
        return vec3(
          c.r >= 0. && c.r < 64000. ? min(c.r, 12.) : 0.,
          c.g >= 0. && c.g < 64000. ? min(c.g, 12.) : 0.,
          c.b >= 0. && c.b < 64000. ? min(c.b, 12.) : 0.
        );
      }

      vec3 softExtract(vec3 c) {
        c = sanitize(c);
        float lum = max(c.r, max(c.g, c.b));
        float soft = clamp(lum - threshold + knee, 0., 2. * knee);
        soft = (soft * soft) / max(.00001, 4. * knee);
        float contrib = max(soft, lum - threshold) / max(lum, .00001);
        return c * max(0., contrib);
      }

      void main() {
        // 4-tap box prefilter reduces fireflies on single-pixel stars and blocks NaN/Inf
        vec2 o = texelSize * .5;
        vec3 c = (
          sanitize(texture2D(tInput, vUv + vec2(-o.x, -o.y)).rgb) +
          sanitize(texture2D(tInput, vUv + vec2( o.x, -o.y)).rgb) +
          sanitize(texture2D(tInput, vUv + vec2(-o.x,  o.y)).rgb) +
          sanitize(texture2D(tInput, vUv + vec2( o.x,  o.y)).rgb)
        ) * .25;
        gl_FragColor = vec4(softExtract(c), 1.);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 2. Dual-Kawase downsample (silky, zero banding, ultra-fast)
  const downMat = new THREE.ShaderMaterial({
    uniforms: {
      tInput: { value: null },
      texelSize: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: baseVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D tInput;
      uniform vec2 texelSize;
      varying vec2 vUv;
      void main() {
        vec2 o = texelSize * 1.15;
        vec3 sum = texture2D(tInput, vUv).rgb * 4.;
        sum += texture2D(tInput, vUv + vec2(-o.x, -o.y)).rgb;
        sum += texture2D(tInput, vUv + vec2( o.x, -o.y)).rgb;
        sum += texture2D(tInput, vUv + vec2(-o.x,  o.y)).rgb;
        sum += texture2D(tInput, vUv + vec2( o.x,  o.y)).rgb;
        gl_FragColor = vec4(sum * .125, 1.);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 3. Dual-Kawase progressive tent upsample + blend with higher mip
  const upMat = new THREE.ShaderMaterial({
    uniforms: {
      tLow: { value: null },
      tHigh: { value: null },
      texelSize: { value: new THREE.Vector2(1, 1) },
      blendWeight: { value: .72 },
    },
    vertexShader: baseVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D tLow;
      uniform sampler2D tHigh;
      uniform vec2 texelSize;
      uniform float blendWeight;
      varying vec2 vUv;
      void main() {
        vec2 o = texelSize * 1.35;
        vec3 sum = texture2D(tLow, vUv + vec2(-o.x * 2., 0.)).rgb;
        sum += texture2D(tLow, vUv + vec2( o.x * 2., 0.)).rgb;
        sum += texture2D(tLow, vUv + vec2(0., -o.y * 2.)).rgb;
        sum += texture2D(tLow, vUv + vec2(0.,  o.y * 2.)).rgb;
        sum += texture2D(tLow, vUv + vec2(-o.x, -o.y)).rgb * 2.;
        sum += texture2D(tLow, vUv + vec2( o.x, -o.y)).rgb * 2.;
        sum += texture2D(tLow, vUv + vec2(-o.x,  o.y)).rgb * 2.;
        sum += texture2D(tLow, vUv + vec2( o.x,  o.y)).rgb * 2.;
        vec3 high = texture2D(tHigh, vUv).rgb;
        gl_FragColor = vec4(high + (sum / 12.) * blendWeight, 1.);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 4. Final cinematic composite: HDR Bloom + ACES Filmic Tone Mapping + Subtle Vibrance & Cosmic Vignette
  const compositeMat = new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: null },
      tBloom: { value: null },
      bloomStrength: { value: .28 },
      vignetteStrength: { value: .15 },
    },
    vertexShader: baseVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float bloomStrength;
      uniform float vignetteStrength;
      varying vec2 vUv;

      // Narkowicz ACES filmic tone curve (calibrated for luminous astrophotography)
      vec3 acesFilmic(vec3 x) {
        const float a = 2.51;
        const float b = .03;
        const float c = 2.43;
        const float d = .59;
        const float e = .14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0., 1.);
      }

      vec3 sanitize(vec3 c) {
        return vec3(
          c.r >= 0. && c.r < 64000. ? min(c.r, 16.) : 0.,
          c.g >= 0. && c.g < 64000. ? min(c.g, 16.) : 0.,
          c.b >= 0. && c.b < 64000. ? min(c.b, 16.) : 0.
        );
      }

      void main() {
        vec3 sceneCol = sanitize(texture2D(tScene, vUv).rgb);
        vec3 hdr = sceneCol;
        if (bloomStrength > .001) {
          vec3 bloomCol = sanitize(texture2D(tBloom, vUv).rgb);
          hdr += bloomCol * bloomStrength;
        }

        // Subtle artistic color vibrance before filmic rolloff
        float lum = dot(hdr, vec3(.2126, .7152, .0722));
        hdr = mix(vec3(lum), hdr, 1.12);

        // Smooth ACES filmic tone mapping preserving deep velvet blacks and radiant ivory highlights
        vec3 mapped = acesFilmic(hdr * .98);

        // Gentle cosmic telescope edge vignette
        vec2 centered = vUv * 2. - 1.;
        float vig = 1. - vignetteStrength * dot(centered, centered) * .55;
        mapped *= clamp(vig, .76, 1.);

        // Micro-dither to prevent 8-bit dark sky banding
        float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
        gl_FragColor = vec4(clamp(mapped + dither, 0., 1.), 1.);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 5. Fullscreen clip-space composite quad for adaptive-resolution volumetric nebula pass
  // (Composites at renderOrder = 2 so dark dust genuinely eclipses full-res background stars while foreground stars sit on top!)
  const nebulaQuadMat = new THREE.ShaderMaterial({
    uniforms: { tNebula: { value: null } },
    vertexShader: baseVertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D tNebula;
      varying vec2 vUv;
      void main() {
        gl_FragColor = texture2D(tNebula, vUv);
      }
    `,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendEquation: THREE.AddEquation,
  });
  const nebulaQuad = new THREE.Mesh(quadGeom, nebulaQuadMat);
  nebulaQuad.frustumCulled = false;
  nebulaQuad.renderOrder = 2;
  nebulaQuad.visible = false;
  let nebulaQuadParent = null;

  const makeTarget = (w, h, withDepth, samples = 0) => new THREE.WebGLRenderTarget(
    Math.max(1, w),
    Math.max(1, h),
    {
      type: targetType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: withDepth,
      stencilBuffer: false,
      samples,
    }
  );

  let sceneRT = null;
  let nebulaRT = null;
  const downRTs = [];
  const upRTs = [];
  // 3-level bloom pyramid starting at 1/4 res (1/4 -> 1/8 -> 1/16): 75% faster & silkier wide halo!
  const LEVELS = 3;
  let currentW = 0;
  let currentH = 0;
  let enabled = true;
  let bloomMultiplier = 1.0;

  function allocate(w, h) {
    disposeTargets();
    currentW = Math.max(1, w);
    currentH = Math.max(1, h);
    try {
      sceneRT = makeTarget(currentW, currentH, true, msaaSamples);
      nebulaRT = makeTarget(Math.max(1, Math.round(currentW * .46)), Math.max(1, Math.round(currentH * .46)), false, 0);
      let mw = Math.max(1, currentW >> 2);
      let mh = Math.max(1, currentH >> 2);
      for (let i = 0; i < LEVELS; i++) {
        downRTs.push(makeTarget(mw, mh, false, 0));
        if (i < LEVELS - 1) upRTs.push(makeTarget(mw, mh, false, 0));
        mw = Math.max(1, mw >> 1);
        mh = Math.max(1, mh >> 1);
      }
    } catch {
      enabled = false;
      disposeTargets();
    }
  }

  function disposeTargets() {
    if (sceneRT) { sceneRT.dispose(); sceneRT = null; }
    if (nebulaRT) { nebulaRT.dispose(); nebulaRT = null; }
    for (const rt of downRTs) rt.dispose();
    for (const rt of upRTs) rt.dispose();
    downRTs.length = 0;
    upRTs.length = 0;
  }

  function pass(material, target) {
    quadMesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCamera);
  }

  const savedClearColor = new THREE.Color();

  return {
    resize(w, h) {
      if (!enabled) return;
      if (w === currentW && h === currentH && sceneRT) return;
      allocate(w, h);
    },
    setBloom(multiplier) {
      bloomMultiplier = Math.max(0, Math.min(2, multiplier));
      compositeMat.uniforms.bloomStrength.value = .28 * bloomMultiplier;
    },
    render(scene, camera, opts) {
      const nebulaMesh = opts?.nebulaMesh || null;
      const fastNebula = Boolean(opts?.fastNebula && nebulaMesh && enabled && nebulaRT);

      if (!enabled || !sceneRT) {
        camera.layers.enable(0);
        camera.layers.enable(1);
        if (nebulaMesh?.material?.uniforms?.movingPass) nebulaMesh.material.uniforms.movingPass.value = 0.;
        nebulaQuad.visible = false;
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        return;
      }

      if (fastNebula) {
        if (nebulaQuadParent !== scene) {
          scene.add(nebulaQuad);
          nebulaQuadParent = scene;
        }
        if (nebulaMesh.material?.uniforms?.movingPass) nebulaMesh.material.uniforms.movingPass.value = 1.;
        nebulaQuad.visible = false;

        // Pass 1A: Raymarch ONLY the volumetric nebula (Layer 1) into 0.46x HalfFloat target (~4.7x fewer pixels!)
        const savedAlpha = renderer.getClearAlpha();
        renderer.getClearColor(savedClearColor);
        camera.layers.set(1);
        renderer.setRenderTarget(nebulaRT);
        renderer.setClearColor(0x000000, 0);
        renderer.clear(true, false, false);
        renderer.render(scene, camera);
        renderer.setClearColor(savedClearColor, savedAlpha);

        // Pass 1B: Render full native-resolution scene (Layer 0: Milky Way, crisp stars, and bilinear-upscaled nebula quad at renderOrder=2!)
        camera.layers.set(0);
        nebulaQuadMat.uniforms.tNebula.value = nebulaRT.texture;
        nebulaQuad.visible = true;
        renderer.setRenderTarget(sceneRT);
        renderer.render(scene, camera);
        nebulaQuad.visible = false;
        camera.layers.enable(0);
        camera.layers.enable(1);
      } else {
        // Full native 100% crisp resolution pass (used when stationary / settled and for all non-nebula views!)
        if (nebulaMesh?.material?.uniforms?.movingPass) nebulaMesh.material.uniforms.movingPass.value = 0.;
        nebulaQuad.visible = false;
        camera.layers.enable(0);
        camera.layers.enable(1);
        renderer.setRenderTarget(sceneRT);
        renderer.render(scene, camera);
      }

      if (bloomMultiplier > .005) {
        // 2. Highlight extract directly to 1/4 res (downRTs[0]) using 2x texel box filter
        extractMat.uniforms.tInput.value = sceneRT.texture;
        extractMat.uniforms.texelSize.value.set(2 / currentW, 2 / currentH);
        pass(extractMat, downRTs[0]);

        // 3. Downsample pyramid: 1/4 -> 1/8 -> 1/16
        for (let i = 1; i < LEVELS; i++) {
          downMat.uniforms.tInput.value = downRTs[i - 1].texture;
          downMat.uniforms.texelSize.value.set(1 / downRTs[i - 1].width, 1 / downRTs[i - 1].height);
          pass(downMat, downRTs[i]);
        }

        // 4. Progressive Kawase upsample pyramid: 1/16 -> 1/8 -> 1/4
        let lowTex = downRTs[LEVELS - 1].texture;
        let lowW = downRTs[LEVELS - 1].width;
        let lowH = downRTs[LEVELS - 1].height;
        for (let i = LEVELS - 2; i >= 0; i--) {
          upMat.uniforms.tLow.value = lowTex;
          upMat.uniforms.tHigh.value = downRTs[i].texture;
          upMat.uniforms.texelSize.value.set(1 / lowW, 1 / lowH);
          upMat.uniforms.blendWeight.value = i === 0 ? .72 : .78;
          pass(upMat, upRTs[i]);
          lowTex = upRTs[i].texture;
          lowW = upRTs[i].width;
          lowH = upRTs[i].height;
        }
        compositeMat.uniforms.tBloom.value = upRTs[0].texture;
      }

      // 5. Final ACES filmic composite to screen
      compositeMat.uniforms.tScene.value = sceneRT.texture;
      pass(compositeMat, null);
    },
    dispose() {
      disposeTargets();
      quadGeom.dispose();
      extractMat.dispose();
      downMat.dispose();
      upMat.dispose();
      compositeMat.dispose();
      nebulaQuadMat.dispose();
    },
  };
}
