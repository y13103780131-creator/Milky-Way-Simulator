/* global THREE, createSystemScene, createGalaxyVolume, GALAXY_RADIUS */
"use strict";

const viewport = document.querySelector("#viewport");
const statusMessage = document.querySelector("#status");
const solarButton = document.querySelector("#solar-location");
const viewButtons = [...document.querySelectorAll("[data-view]")];
const solarShortcut = document.querySelector("#solar-shortcut");
const openSolar = document.querySelector("#open-solar");
const solarDialog = document.querySelector("#solar-explorer");
const solarFrame = solarDialog.querySelector("iframe");
const solarError = document.querySelector("#solar-load-error");
const mapToggle = document.querySelector("#map-toggle");
const mapCaption = document.querySelector("#map-caption");
const mapBack = document.querySelector("#map-back");
const catalogToggle = document.querySelector("#catalog-toggle");
const catalog = document.querySelector("#catalog");
const catalogTitle = document.querySelector("#catalog-title");
const catalogItems = document.querySelector("#catalog-items");
const targetTitle = document.querySelector("#target-title");
const targetEnglish = document.querySelector("#target-english");
const targetInfoLabel = document.querySelector("#target-info-label");
const targetSummary = document.querySelector("#target-summary");
const hudToggle = document.querySelector("#hud-toggle");
const hudRestore = document.querySelector("#hud-restore");
const helpDialog = document.querySelector("#help");
const fullscreenToggle = document.querySelector("#fullscreen-toggle");
const fullscreenLabel = document.querySelector("#fullscreen-label");
const exitApp = document.querySelector("#exit-app");
const renderSize = document.querySelector("#render-size");
const pictureToggle = document.querySelector("#picture-toggle");
const pictureSettings = document.querySelector("#picture-settings");
const pictureExposure = document.querySelector("#picture-exposure");
const pictureDust = document.querySelector("#picture-dust");
const exposureValue = document.querySelector("#picture-exposure-value");
const dustValue = document.querySelector("#picture-dust-value");
const startup = document.querySelector("#startup");
const startupDeadline = performance.now() + 1100;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Give the opening logo a paint before initializing the 3D scene.
requestAnimationFrame(() => requestAnimationFrame(() => {
  try {
    startGalaxy();
  } catch (error) {
    console.error(error);
    startup.hidden = true;
    statusMessage.textContent = "无法启动三维场景。请确认 WebView2 Runtime 和显卡驱动支持 WebGL。";
    statusMessage.hidden = false;
  }
}));

function revealGalaxy() {
  if (reduceMotion.matches) {
    startup.hidden = true;
    return;
  }
  setTimeout(() => {
    startup.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: "ease-out" }).onfinish = () => {
      startup.hidden = true;
    };
  }, Math.max(0, startupDeadline - performance.now()));
}

function startGalaxy() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x04070d);
  const gl = renderer.getContext();
  const maxViewport = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const maxRenderbuffer = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  const widthLimit = Math.min(maxViewport[0], maxRenderbuffer);
  const heightLimit = Math.min(maxViewport[1], maxRenderbuffer);
  viewport.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 1, 0.25, 1900);
  const sky = new THREE.Group();
  const galaxy = new THREE.Group();
  scene.add(sky, galaxy);

  let seed = 182461;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  }
  function bell() {
    return (random() + random() + random() + random() - 2) * 1.73;
  }
  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  const vertexShader = /* glsl */ `
    attribute vec3 tint;
    attribute vec3 detail;
    uniform float screenScale;
    uniform float maxSize;
    varying vec3 vTint;
    varying vec2 vDetail;
    void main() {
      vec4 view = modelViewMatrix * vec4(position, 1.);
      float size = detail.x * screenScale / max(1., -view.z);
      gl_PointSize = clamp(size, min(1.45, maxSize), maxSize);
      vTint = tint;
      vDetail = vec2(detail.y * min(1., .17 + size * .83), detail.z);
      gl_Position = projectionMatrix * view;
    }
  `;
  const starFragment = /* glsl */ `
    uniform float layerOpacity;
    varying vec3 vTint;
    varying vec2 vDetail;
    void main() {
      vec2 p = gl_PointCoord * 2. - 1.;
      float r = dot(p, p);
      float light = exp(-8.0 * r) * .92 + exp(-3.9 * r) * .15;
      light *= 1. - smoothstep(.68, 1., r);
      gl_FragColor = vec4(vTint, light * vDetail.x * layerOpacity);
    }
  `;
  const brightStarFragment = /* glsl */ `
    uniform float layerOpacity;
    varying vec3 vTint;
    varying vec2 vDetail;
    void main() {
      vec2 p = gl_PointCoord * 2. - 1.;
      float r = dot(p, p);
      vec2 blades = abs(vec2(p.x + p.y * .22, p.y - p.x * .22));
      float cross = exp(-49. * blades.x - 5.6 * blades.y)
        + exp(-49. * blades.y - 7. * blades.x);
      float light = exp(-23. * r) + .12 * exp(-5.2 * r) + cross * .16;
      gl_FragColor = vec4(vTint, light * vDetail.x * layerOpacity * (1. - smoothstep(.53, 1., r)));
    }
  `;
  const cloudFragment = /* glsl */ `
    uniform float layerOpacity;
    varying vec3 vTint;
    varying vec2 vDetail;
    void main() {
      vec2 p = gl_PointCoord * 2. - 1.;
      float r = dot(p, p);
      float body = exp(-3.5 * r) * (1. - smoothstep(.56, 1., r));
      float broad = sin(7. * p.x + 5. * p.y + vDetail.y * 15.)
        * sin(9. * p.y - 3. * p.x - vDetail.y * 11.);
      float fine = sin(19. * p.y + 5. * p.x + vDetail.y * 23.)
        * sin(22. * p.x - 10. * p.y + vDetail.y * 9.);
      float texture = .79 + .16 * broad + .05 * fine;
      gl_FragColor = vec4(vTint, body * texture * vDetail.x * layerOpacity);
    }
  `;
  const pointSizeLimit = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  const pointMaterials = [];
  function cloudLayer(parent, count, sample, fragment, limit) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const details = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const { x, y, z, color, size, opacity } = sample();
      positions.set([x, y, z], i * 3);
      colors.set(color, i * 3);
      details.set([size, opacity, random()], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("tint", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("detail", new THREE.BufferAttribute(details, 3));
    const material = new THREE.ShaderMaterial({
      uniforms: {
        screenScale: { value: 1 }, maxSize: { value: Math.min(limit, pointSizeLimit) }, layerOpacity: { value: 1 },
      },
      vertexShader,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    pointMaterials.push({ material, limit });
    const layer = new THREE.Points(geometry, material);
    layer.frustumCulled = false;
    parent.add(layer);
    return layer;
  }

  const warm = [1, .91, .73];
  const pearl = [.87, .94, 1];
  const blue = [.48, .68, .97];
  const rose = [.86, .45, .49];
  function skyPoint() {
    const azimuth = random() * Math.PI * 2;
    const level = random() * 2 - 1;
    const radius = mix(780, 1260, random());
    const ring = radius * Math.sqrt(1 - level * level);
    return { x: ring * Math.cos(azimuth), y: radius * level, z: ring * Math.sin(azimuth) };
  }

  cloudLayer(sky, 180, () => {
    const point = skyPoint();
    return { ...point, color: random() < .65 ? [.24, .32, .56] : [.37, .24, .42],
      size: mix(125, 345, random()), opacity: mix(.009, .043, random()) };
  }, cloudFragment, 200);

  cloudLayer(sky, 14300, () => {
    const magnitude = random() ** 9;
    const point = skyPoint();
    return { ...point, color: random() < .57 ? blue : (random() < .7 ? pearl : warm),
      size: 1.02 + 2.8 * magnitude, opacity: .23 + .64 * magnitude };
  }, starFragment, 10);


  const volume = createGalaxyVolume(renderer.capabilities.isWebGL2);
  scene.add(volume.mesh);
  for (const layer of sky.children) layer.renderOrder = -45;

  function diskStar(accent) {
    let x, z, r, young, dust, cluster, old;
    // Sample the same density field as the volume. Brighter stars follow the star-forming arms.
    let probability;
    do {
      r = GALAXY_RADIUS * random() ** (accent ? .68 : .79);
      const angle = random() * Math.PI * 2;
      x = r * Math.cos(angle);
      z = r * Math.sin(angle);
      const index = volume.sampleIndex(x, z);
      young = volume.data[index] / 255;
      old = volume.data[index + 1] / 255;
      dust = volume.data[index + 2] / 255;
      cluster = volume.data[index + 3] / 255;
      const long = x * .9759 - z * .2182;
      const short = x * .2182 + z * .9759;
      const center = Math.exp(-Math.hypot(long / 17, short / 6));
      probability = accent ? .71 * young + .27 * cluster + .06 * old
        : .44 * young * young + .22 * old + .49 * center + .18 * cluster;
    } while (random() > probability);

    const light = random() ** 8;
    const palette = random();
    const y = bell() * (r < 25 ? 4.3 : 1.35 + r * .017);
    const color = r < 24 && palette < .70 ? warm
      : cluster > .21 && palette < .12 ? rose : palette < .62 ? pearl : blue;
    return {
      x, y, z, color,
      size: accent ? .43 + light * .76 : .14 + light * .42,
      opacity: (accent ? .53 + light * .37 : .16 + light * .45) * (1 - .57 * dust),
    };
  }

  const backgroundStars = cloudLayer(galaxy, 94000, () => diskStar(false), starFragment, 8);
  backgroundStars.renderOrder = -25;
  const brightStars = cloudLayer(galaxy, 360, () => diskStar(true), brightStarFragment, 11);
  brightStars.renderOrder = -18;
  const foregroundStars = cloudLayer(galaxy, 3200, () => diskStar(false), starFragment, 7);
  foregroundStars.renderOrder = -10;

  const solarPoint = new THREE.Vector3(45, 1.2, -24);
  const regions = [
    { name: "英仙臂", english: "PERSEUS ARM", position: new THREE.Vector3(-64, 1, -37), distance: 42, stars: [
      { name: "英仙臂恒星 A", offset: [-5, 0, 1], color: 0xbddbff },
      { name: "英仙臂恒星 B", offset: [6, 2, -5], color: 0xffc284 },
    ] },
    { name: "银河核", english: "GALACTIC CENTER", position: new THREE.Vector3(0, 2, 1), distance: 48, callout: true, stars: [
      { name: "银心恒星 A", offset: [-7, 1, 0], color: 0xffcc90 },
      { name: "银心恒星 B", offset: [8, 3, -3], color: 0xffe4b3 },
    ] },
    { name: "猎户支臂", english: "ORION SPUR", position: solarPoint, distance: 38, solar: true, stars: [
      { name: "太阳", offset: [0, 0, 0], color: 0xffc584, solar: true },
      { name: "猎户支臂恒星 A", offset: [-9, 1, -5], color: 0xb5d9ff },
      { name: "猎户支臂恒星 B", offset: [8, 3, 5], color: 0xf3ad81 },
    ] },
    { name: "盾牌—半人马臂", english: "SCUTUM–CENTAURUS ARM", position: new THREE.Vector3(-10, 0, 67), distance: 42, stars: [
      { name: "盾牌臂恒星 A", offset: [-5, 1, -3], color: 0xc9dbff },
      { name: "盾牌臂恒星 B", offset: [7, 1.4, 4], color: 0xffb87f },
    ] },
  ];
  const solarRegion = regions.find(region => region.solar);
  const sun = solarRegion.stars.find(star => star.solar);
  const system = createSystemScene(scene);
  const clusterScene = new THREE.Group();
  scene.add(clusterScene);
  const mapOverlay = new THREE.Group();
  const localOverlay = new THREE.Group();
  scene.add(mapOverlay, localOverlay);
  const routes = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineDashedMaterial({ color: 0xbed0f8, dashSize: 2.1, gapSize: 1.8, transparent: true, opacity: .44, depthWrite: false }),
  );
  routes.visible = false;
  scene.add(routes);

  function drawCircles(container, specifications, color, opacity) {
    const vertices = [];
    for (const { radius, count, gap, y } of specifications) {
      for (let i = 0; i < count; i++) {
        const start = i * Math.PI * 2 / count;
        const end = start + gap * Math.PI * 2 / count;
        vertices.push(radius * Math.cos(start), y, radius * Math.sin(start));
        vertices.push(radius * Math.cos(end), y, radius * Math.sin(end));
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    container.add(new THREE.LineSegments(geometry,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false })));
  }
  drawCircles(mapOverlay, [
    { radius: 117, count: 144, gap: .86, y: -3 },
    { radius: 99, count: 144, gap: .24, y: -3 },
    { radius: 70, count: 126, gap: .20, y: -3 },
    { radius: 38, count: 90, gap: .16, y: -3 },
  ], 0x9aaed8, .085);
  drawCircles(localOverlay, [
    { radius: 9, count: 56, gap: .78, y: -.6 },
    { radius: 16, count: 84, gap: .42, y: -.6 },
  ], 0xc6d6f7, .23);
  localOverlay.visible = false;
  function marker(label, className, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.hidden = true;
    button.addEventListener("click", event => {
      action();
      if (event.detail === 0 && !mapBack.hidden) mapBack.focus();
    });
    viewport.appendChild(button);
    return button;
  }

  for (const region of regions) {
    region.marker = marker(region.name, "map-marker", () => flyToRegion(region));
    region.marker.classList.toggle("map-marker-callout", !!region.callout);
    region.detail = new THREE.Group();
    region.detail.visible = false;
    region.detail.position.copy(region.position);
    clusterScene.add(region.detail);
    for (const [index, star] of region.stars.entries()) {
      star.region = region;
      star.phase = index + regions.indexOf(region) * .67;
      star.position = region.position.clone().add(new THREE.Vector3(...star.offset));
      star.marker = marker(star.name, "map-marker star-marker", () => flyToStar(star));
      star.marker.classList.toggle("solar-target", !!star.solar);
      const tint = new THREE.Color(star.color).convertLinearToSRGB().toArray();
      cloudLayer(region.detail, 3, () => ({
        x: star.offset[0], y: star.offset[1], z: star.offset[2],
        color: tint, size: mix(.31, .75, random()), opacity: mix(.51, .73, random()),
      }), starFragment, 24);
    }
    cloudLayer(region.detail, region.solar ? 2550 : 1900, () => {
      const x = bell() * 7.0;
      const z = bell() * 5.3 + x * .32;
      const y = bell() * (1.35 + Math.abs(x) * .14);
      const light = random() ** 7;
      return { x, y, z, color: random() < .67 ? pearl : warm, size: .035 + .19 * light,
        opacity: .10 + .51 * light };
    }, starFragment, 12);
    cloudLayer(region.detail, 105, () => {
      const x = bell() * 5.8;
      return { x, y: bell() * 1.1, z: bell() * 5.0 + x * .51,
        color: region.callout ? warm : (random() < .84 ? blue : rose),
        size: mix(1.7, 5.2, random()), opacity: mix(.009, .056, random()) };
    }, cloudFragment, 100);
  }
  for (const world of system.worlds) {
    world.marker = marker(world.name, "planet-marker", () => focusOnWorld(world));
  }

  const solarLabel = marker("太阳", "solar-marker", () => flyToRegion(solarRegion));
  solarLabel.title = "示意位置，点击聚焦";

  const views = {
    tilt: { heading: -.22, elevation: .87, distance: 344, roll: -.40, target: [1, -3, 0] },
    top: { heading: .06, elevation: 1.545, distance: 354, roll: -.13, target: [0, 0, 0] },
    edge: { heading: .17, elevation: .088, distance: 274, roll: -.09, target: [0, 0, 0] },
    core: { heading: -.62, elevation: .44, distance: 103, roll: -.09, target: [0, 0, 0] },
  };
  const target = new THREE.Vector3();
  const targetGoal = new THREE.Vector3(...views.tilt.target);
  const worldUp = new THREE.Vector3(0, 1, 0);
  const panRight = new THREE.Vector3();
  const panUp = new THREE.Vector3();
  const projected = new THREE.Vector3();
  let desired = { ...views.tilt };
  let heading = desired.heading;
  let elevation = desired.elevation;
  let distance = desired.distance;
  let roll = desired.roll;
  let width = 1;
  let height = 1;
  let displayPixelRatio = 0;
  let deviceSize;
  let solarVisible = false;
  let needsRender = true;
  let showMap = true;
  let activeView = "tilt";
  let activeRegion = null;
  let activeStar = null;
  let focusedWorld = null;
  let flight = null;
  let solarRequest = null;
  let hudVisible = true;
  let catalogTargets = null;
  const catalogSpace = window.matchMedia("(min-width: 941px) and (min-height: 480px)");
  const emptyTargets = [];

  function setCatalogOpen(open) {
    catalog.hidden = !open;
    catalogToggle.setAttribute("aria-expanded", String(open));
  }

  function updateCatalog() {
    const targets = activeStar ? (activeStar.solar ? emptyTargets : system.worlds)
      : activeRegion ? activeRegion.stars : regions;
    const centerView = !activeRegion && activeView === "core";
    const name = focusedWorld?.name ?? (activeStar?.solar ? "太阳系" : activeStar?.name) ?? activeRegion?.name ?? (centerView ? "银河核" : "银河系");
    const english = focusedWorld ? "ILLUSTRATIVE PLANET"
      : activeStar ? (activeStar.solar ? "SOLAR SYSTEM" : "ILLUSTRATIVE STAR SYSTEM")
      : activeRegion?.english ?? (centerView ? "GALACTIC CENTER" : "MILKY WAY");
    const summary = focusedWorld ? activeStar.name + "的示意行星"
      : activeStar?.solar ? "可进入内嵌太阳系模拟器，继续探索行星与卫星。"
      : activeStar ? `${targets.length} 颗示意行星可供观察。`
      : activeRegion?.solar ? "太阳位于猎户支臂，可在恒星目录中选中太阳，飞往太阳系。"
      : activeRegion ? `${targets.length} 个恒星目标可供探索。`
      : centerView ? "近景可观察银河核球、中央棒和银心前方的暗尘带。"
      : "银河系是棒旋星系。可从探索目录抵近银心和旋臂，或在底栏切换俯视、盘面与银心近景。";
    targetTitle.textContent = name;
    targetEnglish.textContent = english;
    targetInfoLabel.textContent = activeStar ? "天体资料" : "区域资料";
    targetSummary.textContent = summary;
    catalogTitle.textContent = activeStar ? (activeStar.solar ? "太阳系" : "行星目录")
      : activeRegion ? "恒星目录" : "银河区域";

    if (catalogTargets !== targets) {
      catalogTargets = targets;
      catalogItems.replaceChildren(...targets.map(target => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = target.name;
        button.addEventListener("click", () => {
          if (!catalogSpace.matches) setCatalogOpen(false);
          target.marker.click();
        });
        return button;
      }));
      if (!targets.length) {
        const note = document.createElement("p");
        note.textContent = "通过底部按钮打开太阳系模拟器。";
        catalogItems.appendChild(note);
      }
    }
    targets.forEach((target, index) => {
      catalogItems.children[index].setAttribute("aria-current", String(target === focusedWorld));
    });
  }

  function updateMap() {
    const displayMap = hudVisible && showMap;
    mapOverlay.visible = displayMap && !activeRegion;
    localOverlay.visible = displayMap && !!activeRegion && !activeStar && !flight;
    routes.visible = displayMap && !!flight?.route;
    viewport.dataset.level = activeStar ? "system" : activeRegion ? "cluster" : "galaxy";
    viewport.setAttribute("aria-busy", String(!!flight));
    const trail = activeRegion ? [activeRegion.name, activeStar?.solar ? "太阳系" : activeStar?.name, focusedWorld?.name].filter(Boolean)
      : [activeView === "core" ? "银心近景" : "银河全域"];
    if (activeStar && !activeStar.solar) trail[trail.length - 1] += "（示意）";
    const label = (flight?.route ? "航渡中 · " : "") + trail.join(" / ");
    if (mapCaption.textContent !== label) mapCaption.textContent = label;
    mapBack.hidden = !activeRegion;
    mapBack.textContent = focusedWorld ? "返回恒星系统" : activeStar ? "返回星群" : "返回全域";
    openSolar.hidden = !activeStar?.solar || !!flight;
    solarShortcut.hidden = !openSolar.hidden;
    if (!activeStar?.solar) statusMessage.hidden = true;
    updateCatalog();
    needsRender = true;
  }

  function flyToRegion(region, returning = false) {
    const sameRegion = activeRegion === region;
    activeRegion = region;
    activeStar = null;
    focusedWorld = null;
    localOverlay.position.copy(region.position);
    setSolarVisible(false);
    startFlight({
      heading: heading + (sameRegion ? -.28 : .27), elevation: .48,
      distance: region.distance * Math.max(1, .82 / camera.aspect),
      roll: -.10, target: region.position,
    }, returning ? null : "cluster");
    clearView();
    updateMap();
  }

  function flyToStar(star, openExplorer = true) {
    activeRegion = star.region;
    activeStar = star;
    focusedWorld = null;
    setSolarVisible(false);
    system.setTarget(star);
    startFlight({
      heading: heading + .34, elevation: .59, distance: 10.8 * Math.max(1, 1.10 / camera.aspect),
      roll: -.09, target: star.position,
    }, "system", star.solar && openExplorer ? showSolarExplorer : null);
    clearView();
    updateMap();
  }

  function focusOnWorld(world) {
    focusedWorld = world;
    startFlight({
      heading: heading + .5, elevation: .26, distance: 1.25,
      roll: -.03, target: world.position,
    }, null);
    updateMap();
  }

  function startFlight(destination, route, onArrival = null) {
    window.galaxyAudio?.playTravelSound();
    const begin = { heading, elevation, distance, roll, target: target.clone() };
    const gap = begin.target.distanceTo(destination.target);
    const crest = begin.target.clone().lerp(destination.target, .5);
    crest.y += route === "cluster" ? Math.min(14, 5 + gap * .09) : Math.min(3, gap * .18);
    const curve = new THREE.QuadraticBezierCurve3(begin.target, crest, destination.target.clone());
    const duration = route === "cluster" ? 1780 : route === "system" ? 1570 : 1100;
    if (route) {
      routes.geometry.dispose();
      routes.geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
      routes.material.dashSize = route === "cluster" ? 2.1 : .54;
      routes.material.gapSize = route === "cluster" ? 1.8 : .45;
      routes.computeLineDistances();
    }
    flight = {
      begin, destination, route, duration, curve, onArrival, start: performance.now(),
    };
    needsRender = true;
  }

  function cancelFlight() {
    if (!flight) return;
    flight = null;
    desired = { heading, elevation, distance, roll };
    targetGoal.copy(target);
    updateMap();
  }

  function broadView() {
    const view = views.tilt;
    activeView = "tilt";
    activeRegion = null;
    activeStar = null;
    focusedWorld = null;
    setSolarVisible(false);
    startFlight({
      ...view, heading: heading + Math.atan2(Math.sin(view.heading - heading), Math.cos(view.heading - heading)),
      distance: view.distance * Math.max(1, 1.26 / camera.aspect),
      target: new THREE.Vector3(...view.target),
    }, null);
    viewButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === "tilt")));
    updateMap();
  }

  function selectView(name) {
    cancelFlight();
    activeView = name;
    activeRegion = null;
    activeStar = null;
    focusedWorld = null;
    const view = views[name];
    desired = { ...view, heading: heading + Math.atan2(Math.sin(view.heading - heading), Math.cos(view.heading - heading)) };
    desired.distance *= Math.max(1, 1.26 / camera.aspect);
    targetGoal.set(...view.target);
    viewButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === name)));
    updateMap();
  }
  function clearView() {
    if (!activeView) return;
    const wasCenterView = activeView === "core";
    activeView = null;
    viewButtons.forEach(button => button.setAttribute("aria-pressed", "false"));
    if (wasCenterView && !activeRegion) updateMap();
  }
  function setSolarVisible(visible) {
    solarVisible = visible;
    needsRender = true;
    solarButton.setAttribute("aria-pressed", String(visible));
    if (!visible) solarLabel.hidden = true;
  }
  function focusOnSolarLocation() {
    if (showMap) {
      flyToRegion(solarRegion);
      return;
    }
    cancelFlight();
    setSolarVisible(true);
    targetGoal.copy(solarPoint);
    desired.distance = 49;
    desired.elevation = .42;
    desired.roll = -.12;
    clearView();
  }
  function transitionToSolarSystem() {
    flyToStar(sun);
  }
  async function showSolarExplorer() {
    if (location.protocol === "file:") {
      statusMessage.textContent = "请从项目根目录启动「银河系漫游模拟器.exe」，以加载内嵌太阳系。";
      statusMessage.hidden = false;
      return;
    }
    if (solarDialog.open) return;
    setPictureOpen(false);
    window.galaxyAudio?.closePanel(document);
    solarDialog.showModal();
    solarError.hidden = true;
    solarFrame.hidden = true;
    const controller = new AbortController();
    solarRequest = controller;
    const url = new URL("/solar/index.html?embedded=galaxy", location.href);
    try {
      const reply = await fetch(url, { method: "HEAD", signal: controller.signal });
      if (!reply.ok) throw new Error("Solar resources unavailable");
      if (controller.signal.aborted) return;
      solarFrame.src = url.href;
      solarFrame.hidden = false;
    } catch {
      if (!controller.signal.aborted) solarError.hidden = false;
    }
  }
  function goBack() {
    if (focusedWorld) flyToStar(activeStar, false);
    else if (activeStar) flyToRegion(activeRegion, true);
    else if (activeRegion) broadView();
  }
  window.galaxyScene = {
    enterGalaxyView: () => selectView("tilt"),
    focusOnSolarLocation,
    transitionToSolarSystem,
  };

  viewButtons.forEach(button => button.addEventListener("click", () => selectView(button.dataset.view)));
  catalogSpace.addEventListener("change", event => setCatalogOpen(event.matches));
  setCatalogOpen(catalogSpace.matches);
  catalogToggle.addEventListener("click", () => setCatalogOpen(catalog.hidden));
  function setHudVisible(visible) {
    hudVisible = visible;
    if (!visible) {
      setPictureOpen(false);
      window.galaxyAudio?.closePanel(document);
    }
    document.body.classList.toggle("hud-hidden", !visible);
    hudRestore.hidden = visible;
    (visible ? hudToggle : hudRestore).focus({ preventScroll: true });
    updateMap();
  }
  hudToggle.addEventListener("click", () => setHudVisible(false));
  hudRestore.addEventListener("click", () => setHudVisible(true));
  document.querySelector("#help-toggle").addEventListener("click", () => {
    setPictureOpen(false);
    window.galaxyAudio?.closePanel(document);
    helpDialog.showModal();
  });
  function setPictureOpen(open, restoreFocus = false) {
    if (open) window.galaxyAudio?.closePanel(document);
    pictureSettings.hidden = !open;
    pictureToggle.setAttribute("aria-expanded", String(open));
    if (open) pictureExposure.focus({ preventScroll: true });
    else if (restoreFocus) pictureToggle.focus({ preventScroll: true });
  }
  pictureToggle.addEventListener("click", () => setPictureOpen(pictureSettings.hidden));
  document.querySelector("#audioButton").addEventListener("click", () => setPictureOpen(false));
  document.querySelector("#close-picture").addEventListener("click", () => setPictureOpen(false, true));
  function applyPicture() {
    exposureValue.value = `${pictureExposure.value}%`;
    dustValue.value = `${pictureDust.value}%`;
    volume.setPicture(pictureExposure.valueAsNumber / 100, pictureDust.valueAsNumber / 100);
    needsRender = true;
  }
  pictureExposure.addEventListener("input", applyPicture);
  pictureDust.addEventListener("input", applyPicture);
  document.querySelector("#picture-reset").addEventListener("click", () => {
    pictureExposure.value = 100;
    pictureDust.value = 100;
    applyPicture();
  });

  const desktopBridge = window.chrome?.webview;
  if (desktopBridge) {
    fullscreenToggle.hidden = false;
    exitApp.hidden = false;
    const showFullscreen = active => {
      fullscreenLabel.textContent = active ? "退出全屏" : "进入全屏";
      fullscreenToggle.setAttribute("aria-pressed", String(active));
    };
    showFullscreen(true);
    fullscreenToggle.addEventListener("click", () => desktopBridge.postMessage("galaxy:toggleFullscreen"));
    exitApp.addEventListener("click", () => desktopBridge.postMessage("galaxy:exit"));
    desktopBridge.addEventListener("message", event => {
      if (event.data === "galaxy:fullscreen:on" || event.data === "galaxy:fullscreen:off") {
        showFullscreen(event.data === "galaxy:fullscreen:on");
      }
    });
  }
  solarButton.addEventListener("click", () => {
    if (activeRegion) focusOnSolarLocation();
    else setSolarVisible(!solarVisible);
  });
  mapBack.addEventListener("click", goBack);
  mapToggle.addEventListener("click", () => {
    showMap = !showMap;
    mapToggle.setAttribute("aria-pressed", String(showMap));
    updateMap();
  });
  solarShortcut.addEventListener("click", transitionToSolarSystem);
  openSolar.addEventListener("click", showSolarExplorer);
  document.querySelector("#close-solar").addEventListener("click", () => solarDialog.close());
  solarDialog.addEventListener("close", () => {
    solarRequest?.abort();
    solarFrame.removeAttribute("src");
    flyToRegion(solarRegion, true);
    mapBack.focus({ preventScroll: true });
  });

  function orbit(dx, dy) {
    cancelFlight();
    desired.heading -= dx * .005;
    desired.elevation = THREE.MathUtils.clamp(desired.elevation + dy * .0042, -1.54, 1.54);
  }
  function pan(dx, dy) {
    cancelFlight();
    panRight.setFromMatrixColumn(camera.matrixWorld, 0);
    panUp.setFromMatrixColumn(camera.matrixWorld, 1);
    const scale = desired.distance * .66 / height;
    targetGoal.addScaledVector(panRight, -dx * scale).addScaledVector(panUp, dy * scale);
    const center = activeStar?.position ?? activeRegion?.position;
    if (center) targetGoal.sub(center).clampLength(0, activeStar ? 6 : 22).add(center);
    else targetGoal.clampLength(0, 155);
  }
  function zoom(amount) {
    cancelFlight();
    const minimum = activeStar ? .85 : activeRegion ? 13 : 12;
    const maximum = activeStar ? Math.max(28, 17 / camera.aspect)
      : activeRegion ? Math.max(115, 52 / camera.aspect) : Math.max(680, 430 / camera.aspect);
    desired.distance = THREE.MathUtils.clamp(desired.distance * Math.exp(amount), minimum, maximum);
  }

  const pointers = new Map();
  function pointerPosition(event) {
    return new THREE.Vector2(event.clientX, event.clientY);
  }
  renderer.domElement.addEventListener("contextmenu", event => event.preventDefault());
  renderer.domElement.addEventListener("pointerdown", event => {
    if (event.button > 2) return;
    viewport.focus({ preventScroll: true });
    renderer.domElement.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { point: pointerPosition(event), pan: event.button !== 0 || event.shiftKey });
  });
  renderer.domElement.addEventListener("pointermove", event => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    const next = pointerPosition(event);
    const dx = next.x - pointer.point.x;
    const dy = next.y - pointer.point.y;
    const other = [...pointers.values()].find(entry => entry !== pointer);
    if (other) {
      const ratio = Math.max(1, pointer.point.distanceTo(other.point)) / Math.max(1, next.distanceTo(other.point));
      zoom(Math.log(ratio));
      pan(dx / 2, dy / 2);
    } else if (pointer.pan) {
      pan(dx, dy);
    } else {
      orbit(dx, dy);
    }
    pointer.point.copy(next);
    clearView();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    renderer.domElement.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  viewport.addEventListener("wheel", event => {
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 15 : event.deltaMode === 2 ? height : 1;
    zoom(THREE.MathUtils.clamp(event.deltaY * unit * .0014, -.35, .35));
    clearView();
  }, { passive: false });
  viewport.addEventListener("keydown", event => {
    if (event.target !== viewport) return;
    const moves = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] };
    if (moves[event.key]) orbit(...moves[event.key]);
    else if (event.key === "+" || event.key === "=") zoom(-.15);
    else if (event.key === "-") zoom(.15);
    else if (event.key === "Home") {
      selectView("tilt");
      event.preventDefault();
      return;
    } else return;
    event.preventDefault();
    clearView();
  });
  window.addEventListener("keydown", event => {
    if (solarDialog.open || helpDialog.open || event.defaultPrevented) return;
    if (event.key === "Escape" && window.galaxyAudio?.closePanel(document, true)) {
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && !pictureSettings.hidden) {
      event.preventDefault();
      setPictureOpen(false, true);
      return;
    }
    if (event.key.toLowerCase() === "h" && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey &&
        !event.target.closest("input, select, textarea, [contenteditable]")) {
      event.preventDefault();
      setHudVisible(!hudVisible);
      return;
    }
    if (event.key !== "Escape" || !activeRegion) return;
    goBack();
    if (mapBack.hidden) mapToggle.focus();
    else mapBack.focus({ preventScroll: true });
  });

  function resize() {
    needsRender = true;
    const canvas = renderer.domElement;
    const bounds = canvas.getBoundingClientRect();
    const oldAspect = camera.aspect;
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    displayPixelRatio = window.devicePixelRatio || 1;
    const snap = coordinate => Math.round(coordinate * displayPixelRatio);
    const nativeWidth = Math.max(1, deviceSize?.inlineSize ?? (snap(bounds.right) - snap(bounds.left)));
    const nativeHeight = Math.max(1, deviceSize?.blockSize ?? (snap(bounds.bottom) - snap(bounds.top)));
    const bufferScale = Math.min(1, widthLimit / nativeWidth, heightLimit / nativeHeight);
    const bufferWidth = Math.max(1, Math.floor(nativeWidth * bufferScale));
    const bufferHeight = Math.max(1, Math.floor(nativeHeight * bufferScale));
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      // CSS owns the display size. These dimensions are already in physical pixels.
      renderer.setDrawingBufferSize(bufferWidth, bufferHeight, 1);
    }
    const scale = gl.drawingBufferHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const pixelsPerCssPixel = gl.drawingBufferHeight / height;
    for (const { material, limit } of pointMaterials) {
      material.uniforms.screenScale.value = scale;
      material.uniforms.maxSize.value = Math.min(limit * pixelsPerCssPixel, pointSizeLimit);
    }
    renderSize.value = `${gl.drawingBufferWidth} × ${gl.drawingBufferHeight}`;
    if (activeView && oldAspect !== camera.aspect) {
      const framingDistance = views[activeView].distance * Math.max(1, 1.26 / camera.aspect);
      if (flight) flight.destination.distance = framingDistance;
      else desired.distance = framingDistance;
    }
  }
  const canvasSize = new ResizeObserver(([entry]) => {
    deviceSize = entry.devicePixelContentBoxSize?.[0];
    resize();
  });
  const observesPhysicalSize = "devicePixelContentBoxSize" in ResizeObserverEntry.prototype;
  canvasSize.observe(renderer.domElement, { box: observesPhysicalSize ? "device-pixel-content-box" : "content-box" });
  updateMap();
  resize();
  distance = desired.distance;
  target.copy(targetGoal);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let previousFrame = performance.now();
  let volumeWasMoving = false;
  function projectMarker(marker, position, show, horizontalInset = .90) {
    if (!show) {
      marker.hidden = true;
      return;
    }
    projected.copy(position).project(camera);
    marker.hidden = Math.abs(projected.x) > horizontalInset || Math.abs(projected.y) > .85 || Math.abs(projected.z) >= 1;
    const left = Math.round((projected.x + 1) * width * displayPixelRatio / 2) / displayPixelRatio;
    const top = Math.round((1 - projected.y) * height * displayPixelRatio / 2) / displayPixelRatio;
    marker.style.left = `${left}px`;
    marker.style.top = `${top}px`;
  }
  let firstFrame = true;
  renderer.setAnimationLoop(now => {
    // Pixels can change when moving between monitors even if the CSS dimensions stay fixed.
    if ((window.devicePixelRatio || 1) !== displayPixelRatio) resize();
    const elapsed = Math.min((now - previousFrame) / 1000, .08);
    previousFrame = now;
    const moving = Math.abs(heading - desired.heading) > .00004
      || Math.abs(elevation - desired.elevation) > .00004
      || Math.abs(roll - desired.roll) > .00004
      || Math.abs(distance - desired.distance) > .005
      || target.distanceToSquared(targetGoal) > .000025;
    const volumeMoving = !reducedMotion.matches && (moving || !!flight);
    if (solarDialog.open || (!moving && !needsRender && !flight && volumeMoving === volumeWasMoving)) return;
    volumeWasMoving = volumeMoving;
    needsRender = false;
    if (flight) {
      const { begin, destination, curve, start, duration, route, onArrival } = flight;
      const progress = reducedMotion.matches ? 1 : THREE.MathUtils.clamp((now - start) / duration, 0, 1);
      const ease = progress ** 3 * (10 + progress * (-15 + 6 * progress));
      heading = mix(begin.heading, destination.heading, ease);
      const lift = route === "cluster" ? .18 : route === "system" ? .09 : 0;
      elevation = mix(begin.elevation, destination.elevation, ease) + lift * Math.sin(progress * Math.PI) ** 2;
      distance = Math.exp(mix(Math.log(begin.distance), Math.log(destination.distance), ease));
      roll = mix(begin.roll, destination.roll, ease);
      curve.getPoint(ease, target);
      if (progress === 1) {
        cancelFlight();
        onArrival?.();
      }
    } else {
      const damping = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 8.5);
      heading = mix(heading, desired.heading, damping);
      elevation = mix(elevation, desired.elevation, damping);
      distance = mix(distance, desired.distance, damping);
      roll = mix(roll, desired.roll, damping);
      target.lerp(targetGoal, damping);
    }
    const horizontal = distance * Math.cos(elevation);
    camera.position.set(horizontal * Math.sin(heading), distance * Math.sin(elevation), horizontal * Math.cos(heading));
    camera.position.add(target);
    camera.up.copy(worldUp);
    camera.lookAt(target);
    camera.rotateZ(roll);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    const apparentDistance = distance / Math.max(1, 1.10 / camera.aspect);
    const leavingSystem = !!flight && system.group.visible;
    const nearSystem = activeStar || leavingSystem ? 1 - THREE.MathUtils.smoothstep(apparentDistance, 13, 40) : 0;
    const galaxyOpacity = 1 - nearSystem * .87;
    for (const layer of galaxy.children) layer.material.uniforms.layerOpacity.value = galaxyOpacity;
    volume.mesh.visible = nearSystem < .97;
    volume.update(galaxyOpacity ** 1.7, volumeMoving, gl.drawingBufferWidth * gl.drawingBufferHeight);
    system.group.visible = nearSystem > .60;
    if (system.group.visible) system.faceCamera(camera);
    const displayMap = hudVisible && showMap;
    const showStars = displayMap && !!activeRegion && !activeStar && !flight;
    for (const region of regions) {
      projectMarker(region.marker, region.position, displayMap && !activeRegion && !flight && !(region.solar && solarVisible), .75);
      region.detail.visible = region === activeRegion && nearSystem < .99
        && camera.position.distanceTo(region.position) < 100;
      if (region.detail.visible) {
        const opacity = (1 - nearSystem) * (1 - THREE.MathUtils.smoothstep(apparentDistance, 55, 90));
        for (const layer of region.detail.children) layer.material.uniforms.layerOpacity.value = opacity;
      }
      for (const star of region.stars) {
        projectMarker(star.marker, star.position, showStars && region === activeRegion, .78);
      }
    }
    for (const world of system.worlds) {
      projectMarker(world.marker, world.position, displayMap && !!activeStar && !activeStar.solar && !focusedWorld && !flight, .88);
    }
    projectMarker(solarLabel, solarPoint, hudVisible && solarVisible && !activeRegion && !flight);
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      revealGalaxy();
    }
  });
}
