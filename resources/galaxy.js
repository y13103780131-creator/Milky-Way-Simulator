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
  const sun = { name: "太阳", type: "恒星 · 太阳系入口", position: solarPoint, color: 0xffc584, solar: true, labelPriority: 1 };
  const regions = [
    { name: "英仙臂", english: "PERSEUS ARM", position: new THREE.Vector3(-64, 1, -37), distance: 42,
      summary: "英仙臂是银河系的主要旋臂之一。射电天文学家通过恒星形成区的微波激射视差测绘它的位置。画面中的旋臂边界和发光云团经过艺术化处理。", targets: [] },
    { name: "银河核", english: "GALACTIC CENTER", position: new THREE.Vector3(0, 2, 1), distance: 48, callout: true,
      summary: "银河核位于核球中央。前方暗尘吸收可见光，红外观测能穿透部分尘埃，揭示中心附近密集的恒星。银河系的中心黑洞是人马座 A*。", targets: [galaxyTargets[0]] },
    { name: "猎户支臂", english: "ORION SPUR", position: solarPoint, distance: 38, solar: true,
      summary: "太阳位于猎户支臂，也称本地臂。它位于人马臂和英仙臂之间。可以从这里进入太阳系，也可以探访附近的恒星、星团和恒星形成区。",
      targets: [sun, ...galaxyTargets.filter(target => ["proxima", "betelgeuse", "orion", "pleiades", "aldebaran"].includes(target.id))] },
    { name: "盾牌—半人马臂", english: "SCUTUM–CENTAURUS ARM", position: new THREE.Vector3(-10, 0, 67), distance: 42,
      summary: "盾牌—半人马臂是银河系主要旋臂之一，与银河中央棒附近的结构相连。从太阳所在位置朝这一区域望去，会穿过富含尘埃的银河盘。", targets: [] },
  ];
  const solarRegion = regions.find(region => region.solar);
  for (const object of galaxyTargets) object.position = galacticPosition(solarPoint, object.coordinates);
  const closeup = createTargetView(scene);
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
    region.detail = new THREE.Group();
    region.detail.visible = false;
    region.detail.position.copy(region.position);
    clusterScene.add(region.detail);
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
  for (const object of [sun, ...galaxyTargets]) {
    object.marker = marker(object.name, "map-marker object-marker", () => flyToTarget(object));
    object.marker.style.setProperty("--object-color", "#" + object.color.toString(16).padStart(6, "0"));
    object.marker.title = object.type;
  }
  const localLabels = [sun, ...galaxyTargets];
  const labelPriority = object => object.labelPriority ?? 3;
  localLabels.sort((a, b) => labelPriority(a) - labelPriority(b));
  const galaxyLabel = {
    position: new THREE.Vector3(0, 3, 0),
    marker: marker("银河系", "map-marker galaxy-marker", () => {
      cancelFlight();
      desired.distance = 164 * labelDistanceScale();
      targetGoal.set(...views.tilt.target);
      setCatalogOpen(true);
    }),
  };
  galaxyLabel.marker.title = "放大银河航图";
  const labelBounds = new Map();
  const labelObstacles = [catalog, catalogToggle, targetTitle.closest(".details")];
  // Each band gives the fully visible and fully hidden distances.
  const labelBands = [[70, 130], [48, 98], [28, 66]];

  const views = {
    tilt: { heading: -.22, elevation: .87, distance: 344, roll: -.40, target: [0, 0, 0] },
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
  let needsRender = true;
  let showLabels = true;
  let activeView = "tilt";
  let activeRegion = null;
  let activeStar = null;
  let showAllObjects = false;
  let dossierTarget;
  let flight = null;
  let solarRequest = null;
  let hudVisible = true;
  let catalogTargets = null;
  const catalogSpace = window.matchMedia("(min-width: 941px) and (min-height: 480px)");
  const regionTab = document.querySelector("#region-tab");
  const objectsTab = document.querySelector("#objects-tab");
  const dossier = document.querySelector("#target-dossier");
  const targetPhoto = document.querySelector("#target-photo");
  const targetCredit = document.querySelector("#target-credit");
  const observationDialog = document.querySelector("#observation-dialog");
  const profile = targetInfoLabel.parentElement;
  document.querySelector("#enlarge-observation").addEventListener("click", () => {
    const photo = document.querySelector("#observation-photo");
    photo.src = targetPhoto.src;
    photo.alt = targetPhoto.alt;
    document.querySelector("#observation-credit").textContent = targetCredit.textContent;
    observationDialog.showModal();
  });
  regionTab.addEventListener("click", () => {
    showAllObjects = false;
    updateCatalog();
  });
  objectsTab.addEventListener("click", () => {
    showAllObjects = true;
    updateCatalog();
  });


  function setCatalogOpen(open) {
    catalog.hidden = !open;
    catalogToggle.setAttribute("aria-expanded", String(open));
    needsRender = true;
  }

  function updateDossier(object) {
    if (dossierTarget === object) return;
    dossierTarget = object;
    dossier.hidden = !object?.photo;
    profile.closest(".details").classList.toggle("has-dossier", !dossier.hidden);
    if (!object?.photo) return;
    profile.open = catalogSpace.matches;
    profile.closest(".details").scrollTop = 0;
    const [lightYears, longitude, latitude] = object.coordinates;
    const facts = [
      ["类别", object.type],
      ["天区", object.constellation],
      ["距太阳", "约 " + lightYears.toLocaleString("zh-CN") + " 光年"],
      ["银经／银纬", longitude + "° / " + latitude + "°"],
      ["观测要点", object.fact],
    ];
    document.querySelector("#target-facts").replaceChildren(...facts.flatMap(([key, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = key;
      description.textContent = value;
      return [term, description];
    }));
    targetPhoto.src = "observations/" + object.photo;
    targetPhoto.alt = object.caption;
    targetCredit.textContent = object.caption + " · " + object.credit;
    document.querySelector("#target-observe").textContent = object.observe;
  }

  function updateCatalog() {
    const targets = showAllObjects ? galaxyTargets : activeRegion?.targets ?? regions;
    const centerView = !activeRegion && activeView === "core";
    targetTitle.textContent = activeStar?.name ?? activeRegion?.name ?? (centerView ? "银河核" : "银河系");
    targetEnglish.textContent = activeStar?.english ?? activeRegion?.english ?? (centerView ? "GALACTIC CENTER" : "MILKY WAY");
    targetInfoLabel.textContent = activeStar ? "天体图文资料" : "区域资料";
    targetSummary.textContent = activeStar?.story ?? (activeStar?.solar ? "太阳系可通过底栏按钮继续探索行星、卫星和轨道。"
      : activeRegion?.summary ?? (centerView ? regions[1].summary : "银河系是棒旋星系。可从探索目录了解旋臂，或通过「知名天体」飞往真实天体。"));
    updateDossier(activeStar);
    regionTab.setAttribute("aria-pressed", String(!showAllObjects));
    objectsTab.setAttribute("aria-pressed", String(showAllObjects));
    catalogTitle.textContent = showAllObjects ? "天体目录" : activeRegion?.name ?? "银河区域";

    if (catalogTargets !== targets) {
      catalogTargets = targets;
      catalogItems.replaceChildren(...targets.map(target => {
        const button = document.createElement("button");
        button.type = "button";
        const title = document.createElement("span");
        title.textContent = target.name;
        if (target.type) {
          const type = document.createElement("small");
          type.textContent = target.type;
          title.appendChild(type);
        }
        button.appendChild(title);
        button.addEventListener("click", () => {
          if (!catalogSpace.matches) setCatalogOpen(false);
          target.marker.click();
        });
        return button;
      }));
      if (!targets.length) {
        const note = document.createElement("p");
        note.textContent = "切换到「知名天体」可浏览全部观测目标。";
        catalogItems.appendChild(note);
      }
    }
    targets.forEach((target, index) => {
      catalogItems.children[index].setAttribute("aria-current", String(target === activeStar));
    });
  }

  function updateMap() {
    const displayMap = hudVisible && showLabels;
    mapOverlay.visible = displayMap && !activeRegion && !activeStar;
    localOverlay.visible = displayMap && !!activeRegion && !activeStar && !flight;
    routes.visible = displayMap && !!flight?.route;
    viewport.dataset.level = activeStar ? "object" : activeRegion ? "cluster" : "galaxy";
    viewport.setAttribute("aria-busy", String(!!flight));
    const trail = [activeRegion?.name, activeStar?.solar ? "太阳系" : activeStar?.name].filter(Boolean);
    const label = (flight?.route ? "航渡中 · " : "") +
      (trail.length ? trail.join(" / ") : activeView === "core" ? "银心近景" : "银河全域");
    if (mapCaption.textContent !== label) mapCaption.textContent = label;
    mapBack.hidden = !activeRegion && !activeStar;
    mapBack.textContent = activeStar && activeRegion ? "返回区域" : "返回全域";
    openSolar.hidden = !activeStar?.solar || !!flight;
    solarShortcut.hidden = !openSolar.hidden;
    solarButton.setAttribute("aria-pressed", String(activeRegion === solarRegion && !activeStar));
    if (!activeStar?.solar) statusMessage.hidden = true;
    updateCatalog();
    needsRender = true;
  }

  function flyToRegion(region, returning = false) {
    const sameRegion = activeRegion === region;
    activeRegion = region;
    activeStar = null;
    showAllObjects = false;
    localOverlay.position.copy(region.position);
    startFlight({
      heading: heading + (sameRegion ? -.28 : .27), elevation: .48,
      distance: region.distance * Math.max(1, .82 / camera.aspect),
      roll: -.10, target: region.position,
    }, returning ? null : "cluster");
    clearView();
    updateMap();
    if (catalogSpace.matches) profile.open = true;
  }

  function flyToTarget(object) {
    if (object.solar) activeRegion = solarRegion;
    else if (!activeRegion?.targets.includes(object)) activeRegion = null;
    activeStar = object;
    showAllObjects = !object.solar;
    object.presentationAngle = heading + .34;
    closeup.setTarget(object);
    startFlight({
      heading: heading + .34, elevation: object.model === "black-hole" ? .29 : .24,
      distance: (object.solar ? 10.8 : 8.6) * Math.max(1, 1.06 / camera.aspect),
      roll: -.055, target: object.position,
    }, "system", object.solar ? showSolarExplorer : null);
    clearView();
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
  function focusOnSolarLocation() {
    flyToRegion(solarRegion);
  }
  function transitionToSolarSystem() {
    flyToTarget(sun);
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
    if (activeStar && activeRegion) flyToRegion(activeRegion, true);
    else if (activeStar || activeRegion) broadView();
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
  solarButton.addEventListener("click", focusOnSolarLocation);
  mapBack.addEventListener("click", goBack);
  mapToggle.addEventListener("click", () => {
    showLabels = !showLabels;
    mapToggle.setAttribute("aria-pressed", String(showLabels));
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
    const scale = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height;
    targetGoal.addScaledVector(panRight, -dx * scale).addScaledVector(panUp, dy * scale);
    const center = activeStar?.position ?? activeRegion?.position;
    if (center) targetGoal.sub(center).clampLength(0, activeStar ? 6 : 22).add(center);
  }
  function zoom(amount) {
    cancelFlight();
    const minimum = activeStar ? (activeStar.solar ? 2.1 : 4.5) : activeRegion ? 13 : 12;
    const maximum = activeStar ? Math.max(28, 17 / camera.aspect)
      : activeRegion ? Math.max(115, 52 / camera.aspect) : Math.max(680, 430 / camera.aspect);
    desired.distance = THREE.MathUtils.clamp(desired.distance * Math.exp(amount), minimum, maximum);
  }

  const pointers = new Map();
  function pointerPosition(event) {
    return new THREE.Vector2(event.clientX, event.clientY);
  }
  viewport.addEventListener("contextmenu", event => event.preventDefault());
  viewport.addEventListener("pointerdown", event => {
    if (event.button > 2) return;
    const panorama = !activeRegion && !activeStar;
    const pan = !event.altKey && (panorama || event.button !== 0 || event.shiftKey);
    pointers.set(event.pointerId, { point: pointerPosition(event), pan, dragging: false });
    if (!event.target.closest(".map-marker")) {
      viewport.focus({ preventScroll: true });
      viewport.setPointerCapture(event.pointerId);
    }
  });
  viewport.addEventListener("pointermove", event => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    const next = pointerPosition(event);
    const dx = next.x - pointer.point.x;
    const dy = next.y - pointer.point.y;
    const other = [...pointers.values()].find(entry => entry !== pointer);
    // Keep label clicks intact until pointer motion establishes a drag.
    if (!pointer.dragging) {
      if (!other && dx * dx + dy * dy < 16) return;
      pointer.dragging = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.focus({ preventScroll: true });
    }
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
  for (const type of ["pointerup", "pointercancel"]) {
    window.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  viewport.addEventListener("lostpointercapture", event => {
    if (event.target === viewport) pointers.delete(event.pointerId);
  });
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
    if (solarDialog.open || helpDialog.open || observationDialog.open || event.defaultPrevented) return;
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
    if (event.key !== "Escape" || (!activeRegion && !activeStar)) return;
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
  const labelLayout = new ResizeObserver(() => { needsRender = true; });
  for (const element of labelObstacles) labelLayout.observe(element);
  updateMap();
  resize();
  distance = desired.distance;
  target.copy(targetGoal);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let previousFrame = performance.now();
  let volumeWasMoving = false;
  function labelDistanceScale() {
    return Math.max(1, 1.10 / camera.aspect);
  }

  function placeLabel({ marker, position }, opacity, occupied) {
    if (opacity <= .045) {
      marker.hidden = true;
      return;
    }
    projected.copy(position).project(camera);
    if (Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || Math.abs(projected.z) >= 1) {
      marker.hidden = true;
      return;
    }
    const left = Math.round((projected.x + 1) * width * displayPixelRatio / 2) / displayPixelRatio;
    const top = Math.round((1 - projected.y) * height * displayPixelRatio / 2) / displayPixelRatio;
    if (!labelBounds.has(marker)) {
      marker.hidden = false;
      labelBounds.set(marker, { width: marker.offsetWidth, height: marker.offsetHeight });
    }
    const size = labelBounds.get(marker);
    const x = left - (marker === galaxyLabel.marker ? size.width / 2 : 10);
    const y = top - size.height / 2;
    const box = { x, y, right: x + size.width, bottom: y + size.height };
    marker.hidden = x < 6 || y < 6 || box.right > width - 6 || box.bottom > height - 6 ||
      occupied.some(other => x < other.right + 8 && box.right > other.x - 8 &&
        y < other.bottom + 8 && box.bottom > other.y - 8);
    if (marker.hidden) return;
    marker.style.left = `${left}px`;
    marker.style.top = `${top}px`;
    marker.style.opacity = opacity.toFixed(3);
    marker.classList.toggle("label-fading", opacity < .30);
    marker.tabIndex = opacity < .30 ? -1 : 0;
    occupied.push(box);
  }

  function renderLabels(apparentDistance) {
    if (!hudVisible || !showLabels || activeStar) {
      for (const item of [galaxyLabel, ...regions, ...localLabels]) item.marker.hidden = true;
      return;
    }
    const viewportRect = viewport.getBoundingClientRect();
    const occupied = labelObstacles.flatMap(element => {
      const rect = element.getBoundingClientRect();
      return rect.width && rect.height ? [{
        x: rect.left - viewportRect.left, y: rect.top - viewportRect.top,
        right: rect.right - viewportRect.left, bottom: rect.bottom - viewportRect.top,
      }] : [];
    });
    const smooth = THREE.MathUtils.smoothstep;
    const galaxyOpacity = smooth(apparentDistance, 178, 244);
    const regionOpacity = (1 - smooth(apparentDistance, 156, 254)) * smooth(apparentDistance, 52, 117);
    placeLabel(galaxyLabel, galaxyOpacity, occupied);

    // A nearer, readable label wins when the two levels cross at the same point.
    if (regionOpacity >= .50) {
      for (const region of regions) placeLabel(region, regionOpacity, occupied);
    }
    const scale = labelDistanceScale();
    const limit = width < 820 ? 3 : 5;
    let visibleTargets = 0;
    for (const object of localLabels) {
      const [near, far] = labelBands[labelPriority(object) - 1];
      const range = Math.max(apparentDistance, camera.position.distanceTo(object.position) / scale);
      const eligible = visibleTargets < limit && (!activeRegion || activeRegion.targets.includes(object));
      placeLabel(object, eligible ? 1 - smooth(range, near, far) : 0, occupied);
      if (!object.marker.hidden) visibleTargets++;
    }
    if (regionOpacity < .50) {
      for (const region of regions) placeLabel(region, regionOpacity, occupied);
    }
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
    const animateObject = ["star", "giant", "black-hole", "pulsar"].includes(activeStar?.model) &&
      !reducedMotion.matches && !observationDialog.open;
    if (solarDialog.open || (!moving && !needsRender && !flight && !animateObject && volumeMoving === volumeWasMoving)) return;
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
    const apparentDistance = distance / labelDistanceScale();
    const leavingSystem = !!flight && closeup.group.visible;
    const nearSystem = activeStar || leavingSystem ? 1 - THREE.MathUtils.smoothstep(apparentDistance, 13, 40) : 0;
    const galaxyOpacity = 1 - nearSystem * .87;
    for (const layer of galaxy.children) layer.material.uniforms.layerOpacity.value = galaxyOpacity;
    volume.mesh.visible = nearSystem < .97;
    volume.update(galaxyOpacity ** 1.7, volumeMoving, gl.drawingBufferWidth * gl.drawingBufferHeight);
    closeup.group.visible = nearSystem > .60;
    if (closeup.group.visible) closeup.update(camera, reducedMotion.matches ? 0 : now / 1000, gl.drawingBufferHeight);
    renderLabels(apparentDistance);
    for (const region of regions) {
      region.detail.visible = region === activeRegion && nearSystem < .99
        && camera.position.distanceTo(region.position) < 100;
      if (region.detail.visible) {
        const opacity = (1 - nearSystem) * (1 - THREE.MathUtils.smoothstep(apparentDistance, 55, 90));
        for (const layer of region.detail.children) layer.material.uniforms.layerOpacity.value = opacity;
      }
    }
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      revealGalaxy();
    }
  });
}
