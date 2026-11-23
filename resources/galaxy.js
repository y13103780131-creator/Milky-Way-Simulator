/* global THREE, createSystemScene, createGalaxyVolume, GALAXY_RADIUS */
"use strict";

const viewport = document.querySelector("#viewport");
const statusMessage = document.querySelector("#status");
const mapBreadcrumbs = document.querySelector("#map-breadcrumbs");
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
const profile = targetInfoLabel ? targetInfoLabel.parentElement : document.querySelector(".profile-info");

let currentLanguage = (function() {
  try { return localStorage.getItem("galaxy_lang") === "en" ? "en" : "zh"; } catch { return "zh"; }
})();
window.galaxyLang = currentLanguage;

const i18n = {
  zh: {
    appTitle: "银河系漫游模拟器",
    catalogBtn: "探索目录",
    regionTab: "银河区域",
    objectsTab: "天体",
    catalogTitleRegions: "银河区域",
    catalogTitleObjects: "天体目录",
    catalogTip: "切换到「天体」可浏览全部观测目标。",
    viewTilt: "斜视",
    viewTop: "俯视",
    viewEdge: "盘面",
    viewCore: "银心",
    mapLabels: "标签",
    solarLoc: "太阳位置",
    solarGo: "前往太阳",
    solarEnter: "进入太阳系",
    solarEnterSub: "探索八大行星、卫星与公转轨道",
    picture: "画面",
    sound: "声音",
    about: "关于",
    help: "操作说明",
    hideUI: "隐藏界面",
    showUI: "显示界面 · H",
    enterFullscreen: "进入全屏",
    exitFullscreen: "退出全屏",
    exitApp: "退出程序",
    backUpper: "返回上一级视野",
    galaxyOverview: "银河全域",
    coreView: "银心近景",
    flightNav: "航渡中 · ",
    dossierGalaxy: "银河档案",
    dossierRegion: "旋臂档案",
    dossierGroup: "星体群档案",
    dossierTarget: "天体档案",
    expandHint: "点击查看详细介绍 ▾",
    collapseHint: "收起详细介绍 ▴",
    observeTitleTarget: "特写中可以看到什么",
    observeTitleRegion: "结构与观测要点",
    modelNoteTarget: "特写为按观测特征制作的艺术化模型，尺寸和亮度经过调整。",
    modelNoteRegion: "全景与区域图像来源于空间望远镜与天文学家巡天测绘整合成果。",
    langToggleText: "EN / 中文",
    galaxyOverviewTitle: "银河系全景",
  },
  en: {
    appTitle: "MILKY WAY EXPLORER",
    catalogBtn: "Catalog",
    regionTab: "Galactic Regions",
    objectsTab: "Celestial Bodies",
    catalogTitleRegions: "Galactic Regions",
    catalogTitleObjects: "Celestial Bodies",
    catalogTip: "Switch to 'Celestial Bodies' to view all targets.",
    viewTilt: "Tilt",
    viewTop: "Top",
    viewEdge: "Edge",
    viewCore: "Core",
    mapLabels: "Labels",
    solarLoc: "Sun Location",
    solarGo: "Go to Sun",
    solarEnter: "Enter Solar System",
    solarEnterSub: "Explore 8 planets, moons & orbits",
    picture: "Picture",
    sound: "Audio",
    about: "About",
    help: "Help",
    hideUI: "Hide UI",
    showUI: "Show UI · H",
    enterFullscreen: "Fullscreen",
    exitFullscreen: "Exit Fullscreen",
    exitApp: "Exit",
    backUpper: "Back",
    galaxyOverview: "Milky Way Galaxy",
    galaxyOverviewTitle: "Milky Way Galaxy",
    coreView: "Galactic Center",
    flightNav: "Cruising · ",
    dossierGalaxy: "Galaxy Dossier",
    dossierRegion: "Arm Dossier",
    dossierGroup: "Stellar Group Dossier",
    dossierTarget: "Target Dossier",
    expandHint: "Click for Details ▾",
    collapseHint: "Collapse Details ▴",
    observeTitleTarget: "What to Observe",
    observeTitleRegion: "Structure & Highlights",
    modelNoteTarget: "Close-up is an artistic model adjusted for visualization scale and luminosity.",
    modelNoteRegion: "Panoramic data sourced from space telescopes and sky surveys.",
    langToggleText: "中文 / EN",
  }
};

const nameTranslations = {
  "银河系": "Milky Way",
  "银河系全景": "Milky Way Galaxy",
  "英仙臂": "Perseus Arm",
  "盾牌—半人马臂": "Scutum–Centaurus Arm",
  "人马—船底臂": "Sagittarius–Carina Arm",
  "猎户支臂": "Orion Spur",
  "银河核": "Galactic Core",
  "太阳": "The Sun",
  "人马座 A*": "Sagittarius A*",
  "比邻星": "Proxima Centauri",
  "天狼星 B": "Sirius B",
  "维拉脉冲星": "Vela Pulsar",
  "参宿四": "Betelgeuse",
  "毕宿五": "Aldebaran",
  "蟹状脉冲星": "Crab Pulsar",
  "天鹅座 X-1": "Cygnus X-1",
  "猎户座大星云": "Orion Nebula",
  "鹰状星云 · 创生之柱": "Pillars of Creation",
  "昴星团": "Pleiades",
  "本地泡星群": "Local Bubble Group",
  "猎户分子云复合群": "Orion Molecular Cloud",
  "金牛—昂宿星流群": "Taurus-Pleiades Stream",
  "船帆座超新星遗迹区": "Vela Remnant Region",
  "巨蛇座星云群": "Serpens Nebula Complex",
  "天鹅座高能双星区": "Cygnus High-Energy Binary",
  "金牛—御夫超新星遗迹群": "Taurus-Auriga Remnant",
  "中央致密天体群": "Central Compact Objects",
  "盾牌座 UY": "UY Scuti",
  "野鸭星团 · M11": "Wild Duck Cluster · M11",
  "盾牌座恒星爆发与巨星群": "Scutum Starburst & Hypergiant Group",
};

function t(key) {
  return i18n[currentLanguage]?.[key] ?? i18n.zh[key] ?? key;
}

// Give the opening logo a paint before initializing the 3D scene.
requestAnimationFrame(() => requestAnimationFrame(() => {
  try {
    startGalaxy();
  } catch (error) {
    console.error(error);
    startup.hidden = true;
    statusMessage.textContent = "无法启动三维场景。请确认 WebView2 Runtime 与显卡驱动支持 WebGL。";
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
  const sun = {
    id: "sun",  name: "太阳", english: "SUN", solar: true, type: "黄矮星", typeEn: "G-type main-sequence star",
    labelPriority: 1, position: solarPoint, color: 0xffc584,
    story: "太阳是太阳系的中心恒星。可从本地泡飞临太阳，再进入内嵌太阳系观察各行星。",
    storyEn: "The Sun is the central star of the Solar System. Approach it from the Local Bubble, then open the embedded Solar System to explore the planets.",
    observe: "特写表现光球和日冕。进入太阳系后可查看八大行星和轨道。",
    observeEn: "The close-up depicts the photosphere and corona. The Solar System view shows the eight planets and their orbits.",
    facts: [["类别", "G 型主序星"], ["位置", "猎户支臂 · 本地泡"]],
    factsEn: [["Category", "G-type main-sequence star"], ["Location", "Orion Spur · Local Bubble"]],
  };
  const galaxyOverview = {
    name: "银河系", english: "MILKY WAY",
    summary: "银河系是太阳所在的棒旋星系。沿航图可以从全域抵近区域、星体群和独立目标。",
    summaryEn: "The Milky Way is the barred spiral galaxy that contains the Sun. The atlas leads from the full galaxy to regions, stellar groups and individual targets.",
    photo: "milky-way.jpg", caption: "从地球观测的银河带全天拼接图",
    captionEn: "All-sky mosaic of the Milky Way as observed from Earth", credit: "ESO/S. Brunier",
  };
  for (const object of galaxyTargets) object.position = galacticPosition(solarPoint, object.coordinates);

  const targetsById = new Map([sun, ...galaxyTargets].map(item => [item.id, item]));
  const stellarGroups = [
    { id: "group-central-compact", regionId: "core", name: "银河中心恒星区", english: "Galactic Center Stellar Region", anchor: [-1, 2, 3], members: ["sgr"], illustration: "sgr" },
    { id: "group-taurus-remnant", regionId: "perseus", name: "金牛座超新星遗迹", english: "Taurus Supernova Remnant", anchor: [-59, 2, -40], members: ["crab"], illustration: "crab" },
    { id: "group-scutum-complex", regionId: "scutum", name: "盾牌座深空目标", english: "Scutum Deep-sky Targets", anchor: [-6, 1, 63], members: ["uy_scuti", "m11"], illustration: "m11" },
    { id: "group-serpens-nebula", regionId: "sagittarius", name: "巨蛇座星云群", english: "Serpens Nebula Region", anchor: [35, .2, -17], members: ["eagle"], illustration: "eagle" },
    { id: "group-cygnus-binary", regionId: "orion", name: "天鹅座高能双星区", english: "Cygnus High-energy Binary Region", anchor: [48, 2, -34], members: ["cygnus"], illustration: "cygnus" },
    { id: "group-local-bubble", regionId: "orion", name: "本地泡星群", english: "Local Bubble", anchor: [43.5, 2.2, -22.5], members: ["sun", "proxima", "sirius_b"] },
    { id: "group-orion-cloud", regionId: "orion", name: "猎户座方向", english: "Toward Orion", anchor: [48, 1.2, -24], members: ["betelgeuse", "orion"], illustration: "orion" },
    { id: "group-pleiades-stream", regionId: "orion", name: "金牛座方向", english: "Toward Taurus", anchor: [45.8, .7, -25], members: ["pleiades", "aldebaran"], illustration: "pleiades" },
    { id: "group-vela-remnant", regionId: "orion", name: "船帆座超新星遗迹区", english: "Vela Supernova Remnant", anchor: [47, -.6, -21.5], members: ["vela"], illustration: "vela" },
  ].map(group => {
    const picture = targetsById.get(group.illustration);
    const targets = group.members.map(id => targetsById.get(id));
    const focus = new THREE.Vector3();
    for (const target of targets) focus.add(target.position);
    focus.divideScalar(targets.length);
    return {
      ...group, position: new THREE.Vector3(...group.anchor), focus, distance: 22, targets,
      summary: "此处汇集同一天区或附近的观测目标。目标之间的距离和位置以各自档案为准。",
      summaryEn: "This atlas group collects targets from the same sky direction or neighborhood. Each target has its own coordinates and distance.",
      photo: picture?.photo, caption: picture?.caption, captionEn: picture?.captionEn, credit: picture?.credit,
    };
  });

  const regions = [
    { id: "perseus", name: "英仙臂", english: "Perseus Arm", anchor: [-64, 1, -37], distance: 42,
      summary: "英仙臂是银河系的主要旋臂之一。射电视差测量可以约束旋臂的轨迹。",
      summaryEn: "The Perseus Arm is a major spiral arm. Radio parallax measurements help trace its structure." },
    { id: "core", name: "银河核", english: "Galactic Center", anchor: [0, 2, 1], distance: 48, callout: true,
      summary: "暗尘遮挡了银心的部分可见光，红外观测和恒星轨道研究揭示了银河中心的致密环境。",
      summaryEn: "Dust obscures the Galactic Center in visible light. Infrared observations and stellar orbits reveal its dense environment." },
    { id: "orion", name: "猎户支臂", english: "Orion Spur", anchor: [38, 1.8, -30], distance: 38, solar: true,
      summary: "太阳位于猎户支臂，也称本地臂。其下的航图分组可通往太阳近邻和多个天区。",
      summaryEn: "The Sun lies in the Orion Spur, also called the Local Arm. Its atlas groups lead to nearby stars and several sky regions." },
    { id: "scutum", name: "盾牌—半人马臂", english: "Scutum–Centaurus Arm", anchor: [-10, 0, 67], distance: 42,
      summary: "这是银河系的主要旋臂之一。航图中的盾牌座分组可用于比较红超巨星和致密疏散星团。",
      summaryEn: "This is a major Galactic arm. The Scutum atlas group lets you compare a red supergiant with a dense open cluster." },
    { id: "sagittarius", name: "人马—船底臂", english: "Sagittarius–Carina Arm", anchor: [26, .8, -14], distance: 40,
      summary: "这条旋臂位于太阳轨道内侧，含有多个恒星形成区。可从目录进入巨蛇座方向的创生之柱。",
      summaryEn: "This arm lies inward of the Solar orbit and hosts star-forming regions. The Serpens entry leads to the Pillars of Creation." },
  ].map(region => {
    const groups = stellarGroups.filter(group => group.regionId === region.id);
    const picture = groups.find(group => group.photo);
    return {...region, position: new THREE.Vector3(...region.anchor), groups,
      targets: groups.flatMap(group => group.targets),
      photo: picture?.photo, caption: picture?.caption, captionEn: picture?.captionEn, credit: picture?.credit};
  });
  const solarRegion = regions.find(region => region.solar);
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

  const svgNS = "http://www.w3.org/2000/svg";
  const leaderLinesSvg = document.querySelector("#leader-lines");
  function createLeaderElements(item, isCelestial = false) {
    const line = document.createElementNS(svgNS, "line");
    line.classList.add("leader-line");
    if (isCelestial) line.classList.add("celestial-line");
    const dot = document.createElementNS(svgNS, "circle");
    dot.classList.add("leader-dot");
    if (isCelestial) dot.classList.add("celestial-dot");
    dot.setAttribute("r", isCelestial ? "2.6" : "2.8");
    if (leaderLinesSvg) leaderLinesSvg.append(line, dot);
    item.leaderLine = line;
    item.leaderDot = dot;

    const highlight = () => {
      line.classList.add("highlight");
      dot.classList.add("highlight");
      if (item.marker) item.marker.classList.add("leader-hover");
    };
    const unhighlight = () => {
      line.classList.remove("highlight");
      dot.classList.remove("highlight");
      if (item.marker) item.marker.classList.remove("leader-hover");
    };

    if (item.marker) {
      item.marker.addEventListener("mouseenter", highlight);
      item.marker.addEventListener("mouseleave", unhighlight);
    }
    dot.addEventListener("mouseenter", highlight);
    dot.addEventListener("mouseleave", unhighlight);
    dot.addEventListener("click", event => {
      event.stopPropagation();
      if (item.marker && !item.marker.hidden) item.marker.click();
    });
  }

  function showCelestialDossier(object) {
    const isEn = currentLanguage === "en";
    targetTitle.textContent = isEn ? (nameTranslations[object.name] || object.english || object.name) : object.name;
    targetEnglish.textContent = isEn ? (object.name !== object.english ? object.name : "") : (object.english || "");
    const summaryText = isEn
      ? (object.storyEn ?? object.story ?? "")
      : (object.story ?? "");
    targetSummary.textContent = summaryText;
    updateDossier(object, true);
    profile.open = true;
    updateInfoLabel();
    needsRender = true;
  }

  let previewTarget = null;
  let previewTimer;
  function clearPreview() {
    clearTimeout(previewTimer);
    previewTarget = null;
  }

  function handleCelestialInteraction(object, enter = false) {
    clearTimeout(previewTimer);
    if (enter) {
      flyToTarget(object);
    } else {
      previewTimer = setTimeout(() => {
        previewTarget = object;
        showCelestialDossier(object);
      }, 280);
    }
  }

  for (const region of regions) {
    region.marker = marker(region.name, "map-marker", () => flyToRegion(region));
    createLeaderElements(region);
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
  for (const group of stellarGroups) {
    group.marker = marker(group.name, "map-marker group-marker", () => flyToGroup(group));
    group.marker.title = group.english || group.name;
    createLeaderElements(group);
  }
  const allCelestialTargets = [sun, ...galaxyTargets];
  for (const object of allCelestialTargets) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "map-marker celestial-green-marker";
    btn.textContent = object.name;
    btn.hidden = true;
    btn.title = currentLanguage === "en" ? (object.typeEn || object.type) : object.type;
    btn.addEventListener("click", event => {
      handleCelestialInteraction(object, event.detail === 0);
    });
    btn.addEventListener("dblclick", event => {
      event.preventDefault();
      event.stopPropagation();
      handleCelestialInteraction(object, true);
    });
    viewport.appendChild(btn);
    object.marker = btn;
    createLeaderElements(object, true);

    object.leaderDot.addEventListener("dblclick", event => {
      event.stopPropagation();
      handleCelestialInteraction(object, true);
    });
  }
  const localLabels = [...allCelestialTargets];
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
  createLeaderElements(galaxyLabel);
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
  let activeGroup = null;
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
  const aboutDialog = document.querySelector("#about-dialog");
  const aboutToggle = document.querySelector("#about-toggle");
  const closeAbout = document.querySelector("#close-about");
  const languageToggle = document.querySelector("#language-toggle");

  function updateInfoLabel() {
    const labelText = (previewTarget || activeStar) ? t("dossierTarget")
      : activeGroup ? t("dossierGroup") : activeRegion ? t("dossierRegion") : t("dossierGalaxy");
    const hintText = profile.open ? t("collapseHint") : t("expandHint");
    targetInfoLabel.innerHTML = `<span class="profile-label-text">${labelText}</span><span class="expand-hint">${hintText}</span>`;
  }
  profile.addEventListener("toggle", updateInfoLabel);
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

  let dossierLang = null;
  function updateDossier(object, force = false) {
    const targetObj = object ?? (activeRegion ?? galaxyOverview);
    if (!force && dossierTarget === targetObj && dossierLang === currentLanguage) return;
    dossierTarget = targetObj;
    dossierLang = currentLanguage;
    dossier.hidden = !targetObj;
    targetPhoto.closest("figure").hidden = !targetObj?.photo;
    profile.closest(".details").classList.toggle("has-dossier", !dossier.hidden);
    const solarEntryBox = document.querySelector("#solar-entry-box");
    if (solarEntryBox) {
      solarEntryBox.hidden = !targetObj?.solar;
    }
    if (!targetObj) return;
    profile.open = false; // 默认轻量折叠状态，释放 3D 视野（响应需求 5）
    updateInfoLabel();
    profile.closest(".details").scrollTop = 0;

    const isEn = currentLanguage === "en";
    let facts = [];
    if (isEn && targetObj.factsEn) {
      facts = targetObj.factsEn;
    } else if (!isEn && targetObj.facts) {
      facts = targetObj.facts;
    } else if (targetObj.facts) {
      facts = targetObj.facts;
    } else if (targetObj.coordinates) {
      const [lightYears, longitude, latitude] = targetObj.coordinates;
      facts = isEn ? [
        ["Category", targetObj.typeEn || targetObj.type],
        ["Constellation", targetObj.constellationEn || targetObj.constellation],
        ["Distance from Sun", `approx. ${lightYears.toLocaleString("en-US")} ly`],
        ["Gal. Longitude / Latitude", `${longitude}° / ${latitude}°`],
        ["Key Observation", targetObj.factEn || targetObj.fact],
      ] : [
        ["类别", targetObj.type],
        ["天区", targetObj.constellation],
        ["距太阳", "约 " + lightYears.toLocaleString("zh-CN") + " 光年"],
        ["银经／银纬", longitude + "° / " + latitude + "°"],
        ["观测要点", targetObj.fact],
      ];
    }
    document.querySelector("#target-facts").replaceChildren(...facts.flatMap(([key, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = key;
      description.textContent = value;
      return [term, description];
    }));
    if (targetObj.photo) targetPhoto.src = "observations/" + targetObj.photo;
    else targetPhoto.removeAttribute("src");
    const captionStr = (isEn && targetObj.captionEn) ? targetObj.captionEn : (targetObj.caption || targetObj.name);
    targetPhoto.alt = captionStr;
    targetCredit.textContent = (captionStr ? captionStr + " · " : "") + (targetObj.credit || "");
    const observeTitle = document.querySelector("#target-observe-title");
    observeTitle.hidden = !targetObj.observe;
    if (observeTitle) {
      observeTitle.textContent = activeStar ? t("observeTitleTarget") : t("observeTitleRegion");
    }
    const observeText = isEn
      ? (targetObj.observeEn || targetObj.storyEn || targetObj.observe || targetObj.story || "")
      : (targetObj.observe || targetObj.story || "");
    document.querySelector("#target-observe").textContent = targetObj.observe ? observeText : "";
    const modelNote = document.querySelector("#model-note");
    if (modelNote) {
      modelNote.hidden = !targetObj.model && !targetObj.solar;
      modelNote.textContent = t("modelNoteTarget");
    }
  }

  function updateBreadcrumbs() {
    if (!mapBreadcrumbs) return;
    const crumbs = [];

    // Level 1: 银河系全景
    crumbs.push({
      name: t("galaxyOverviewTitle"),
      level: 1,
      active: !activeRegion && !activeGroup && !activeStar,
      action: () => broadView(),
    });

    // Level 2: 旋臂/核球
    if (activeRegion) {
      const regName = currentLanguage === "en" ? (nameTranslations[activeRegion.name] || activeRegion.english || activeRegion.name) : activeRegion.name;
      crumbs.push({
        name: regName,
        level: 2,
        active: !!activeRegion && !activeGroup && !activeStar,
        action: () => flyToRegion(activeRegion),
      });
    }

    // Level 3: 星体群
    if (activeGroup) {
      const grpName = currentLanguage === "en" ? (nameTranslations[activeGroup.name] || activeGroup.english || activeGroup.name) : activeGroup.name;
      crumbs.push({
        name: grpName,
        level: 3,
        active: !!activeGroup && !activeStar,
        action: () => flyToGroup(activeGroup),
      });
    }

    // Level 4: 星体特写
    if (activeStar) {
      const starName = currentLanguage === "en" ? (nameTranslations[activeStar.name] || activeStar.english || activeStar.name) : activeStar.name;
      crumbs.push({
        name: starName,
        level: 4,
        active: true,
        action: () => flyToTarget(activeStar),
      });
    }

    mapBreadcrumbs.replaceChildren(...crumbs.flatMap((crumb, idx) => {
      const isLast = idx === crumbs.length - 1;
      const elements = [];
      if (crumb.active || isLast) {
        const span = document.createElement("span");
        span.className = "crumb crumb-active";
        span.textContent = crumb.name;
        elements.push(span);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "crumb";
        btn.textContent = crumb.name;
        btn.title = (currentLanguage === "en" ? "Return to " : "返回 ") + crumb.name;
        btn.addEventListener("click", crumb.action);
        elements.push(btn);
      }
      if (!isLast) {
        const sep = document.createElement("span");
        sep.className = "crumb-sep";
        sep.textContent = "›";
        elements.push(sep);
      }
      return elements;
    }));
  }

  function updateCatalog() {
    const isEn = currentLanguage === "en";
    const centerView = !activeRegion && activeView === "core";
    const currentViewObj = activeStar ?? activeGroup ?? activeRegion ?? (centerView ? regions.find(r => r.name === "银河核") : galaxyOverview);
    targetTitle.textContent = isEn ? (nameTranslations[currentViewObj.name] || currentViewObj.english || currentViewObj.name) : currentViewObj.name;
    targetEnglish.textContent = isEn ? (currentViewObj.name !== currentViewObj.english ? currentViewObj.name : "") : (currentViewObj.english || "");
    updateInfoLabel();
    const summaryText = isEn
      ? (currentViewObj.storyEn ?? currentViewObj.summaryEn ?? currentViewObj.story ?? currentViewObj.summary ?? "")
      : (currentViewObj.story ?? currentViewObj.summary ?? "");
    targetSummary.textContent = summaryText;
    if (previewTarget) showCelestialDossier(previewTarget);
    else updateDossier(currentViewObj);
    regionTab.setAttribute("aria-pressed", String(!showAllObjects));
    objectsTab.setAttribute("aria-pressed", String(showAllObjects));
    catalogTitle.textContent = showAllObjects ? t("catalogTitleObjects") : t("catalogTitleRegions");

    catalogItems.replaceChildren();

    if (showAllObjects) {
      // 天体 Tab：显示全量天体，带类型小标
      for (const target of allCelestialTargets) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "catalog-star-btn";
        if (target === activeStar) button.setAttribute("aria-current", "true");

        const title = document.createElement("span");
        title.textContent = isEn ? (nameTranslations[target.name] || target.english || target.name) : target.name;
        const typeStr = isEn ? (target.typeEn || target.type) : target.type;
        if (typeStr) {
          const type = document.createElement("small");
          type.textContent = typeStr;
          title.appendChild(type);
        }
        button.appendChild(title);
        button.addEventListener("click", () => {
          if (!catalogSpace.matches) setCatalogOpen(false);
          flyToTarget(target);
        });
        catalogItems.appendChild(button);
      }
    } else {
      // 银河区域 Tab：树状展开层级结构 (旋臂 -> 星体群 -> 天体)
      for (const region of regions) {
        const regBtn = document.createElement("button");
        regBtn.type = "button";
        regBtn.className = "catalog-region-btn";
        if (region === activeRegion) regBtn.setAttribute("aria-current", "true");
        regBtn.textContent = currentLanguage === "en" ? (nameTranslations[region.name] || region.english || region.name) : region.name;
        regBtn.addEventListener("click", () => {
          if (!catalogSpace.matches) setCatalogOpen(false);
          flyToRegion(region);
        });
        catalogItems.appendChild(regBtn);

        // 如果是当前激活旋臂，展开其所属星体群
        if (region === activeRegion) {
          const groups = region.groups || [];
          for (const group of groups) {
            const grpBtn = document.createElement("button");
            grpBtn.type = "button";
            grpBtn.className = "catalog-group-btn";
            if (group === activeGroup) grpBtn.setAttribute("aria-current", "true");
            grpBtn.textContent = currentLanguage === "en" ? (nameTranslations[group.name] || group.english || group.name) : group.name;
            grpBtn.addEventListener("click", () => {
              if (!catalogSpace.matches) setCatalogOpen(false);
              flyToGroup(group);
            });
            catalogItems.appendChild(grpBtn);

            // 如果是当前激活星体群，展开其所属具体天体
            if (group === activeGroup) {
              const grpTargets = group.targets || [];
              for (const tgt of grpTargets) {
                const tgtBtn = document.createElement("button");
                tgtBtn.type = "button";
                tgtBtn.className = "catalog-star-btn";
                if (tgt === activeStar) tgtBtn.setAttribute("aria-current", "true");
                tgtBtn.textContent = currentLanguage === "en" ? (nameTranslations[tgt.name] || tgt.name) : tgt.name;
                tgtBtn.addEventListener("click", () => {
                  if (!catalogSpace.matches) setCatalogOpen(false);
                  flyToTarget(tgt);
                });
                catalogItems.appendChild(tgtBtn);
              }
            }
          }
        }
      }
    }
  }

  function updateMap() {
    const displayMap = hudVisible && showLabels;
    mapOverlay.visible = displayMap && !activeRegion && !activeGroup && !activeStar;
    localOverlay.visible = displayMap && (!!activeRegion || !!activeGroup) && !activeStar && !flight;
    routes.visible = displayMap && !!flight?.route;
    viewport.dataset.level = activeStar ? "object" : activeGroup ? "group" : activeRegion ? "cluster" : "galaxy";
    viewport.setAttribute("aria-busy", String(!!flight));

    const trail = [
      activeRegion ? (currentLanguage === "en" ? nameTranslations[activeRegion.name] || activeRegion.name : activeRegion.name) : null,
      activeGroup ? (currentLanguage === "en" ? nameTranslations[activeGroup.name] || activeGroup.name : activeGroup.name) : null,
      activeStar ? (currentLanguage === "en" ? nameTranslations[activeStar.name] || activeStar.name : activeStar.name) : null,
    ].filter(Boolean);
    const label = (flight?.route ? t("flightNav") : "") +
      (trail.length ? trail.join(" / ") : activeView === "core" ? t("coreView") : t("galaxyOverview"));
    if (mapCaption.textContent !== label) mapCaption.textContent = label;

    mapBack.hidden = !activeRegion && !activeGroup && !activeStar;
    mapBack.textContent = t("backUpper");
    mapBack.title = t("backUpper") + " (Backspace)";
    openSolar.hidden = !activeStar?.solar || !!flight;
    openSolar.textContent = t("solarEnter");
    solarShortcut.hidden = !openSolar.hidden;
    if (!activeStar?.solar) statusMessage.hidden = true;

    updateBreadcrumbs();
    updateCatalog();
    needsRender = true;
  }

  function flyToRegion(region, returning = false) {
    clearPreview();
    cancelFlight();
    closeup.clear();
    const sameRegion = activeRegion === region;
    activeRegion = region;
    activeGroup = null;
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

  function flyToGroup(group, returning = false) {
    clearPreview();
    cancelFlight();
    closeup.clear();
    activeStar = null;
    activeGroup = group;
    activeRegion = regions.find(r => r.id === group.regionId || (r.groups && r.groups.includes(group))) || activeRegion;
    showAllObjects = false;
    localOverlay.position.copy(group.focus);
    startFlight({
      heading: heading + .22,
      elevation: .38,
      distance: (group.distance || 22) * Math.max(1, .85 / camera.aspect),
      roll: -.08,
      target: group.focus,
    }, returning ? null : "cluster");
    clearView();
    updateMap();
    if (catalogSpace.matches) profile.open = true;
  }

  function flyToTarget(object) {
    clearPreview();
    cancelFlight();
    const parentGroup = stellarGroups.find(g => g.targets && g.targets.includes(object));
    if (parentGroup) {
      activeGroup = parentGroup;
      activeRegion = regions.find(r => r.id === parentGroup.regionId || (r.groups && r.groups.includes(parentGroup))) || activeRegion;
    } else if (object.solar) {
      activeRegion = solarRegion;
      activeGroup = stellarGroups.find(g => g.id === "group-local-bubble") || null;
    } else {
      activeRegion = regions.find(r => r.targets && r.targets.includes(object)) || null;
      activeGroup = stellarGroups.find(g => g.targets && g.targets.includes(object)) || null;
    }
    activeStar = object;
    showAllObjects = !object.solar;
    object.presentationAngle = heading + .34;
    closeup.setTarget(object);
    startFlight({
      heading: heading + .34, elevation: object.model === "black-hole" ? .29 : .24,
      distance: (object.solar ? 7.2 : 8.6) * Math.max(1, 1.06 / camera.aspect),
      roll: -.055, target: object.position,
    }, "system", null);
    clearView();
    updateMap();
  }

  function nearestAngle(current, destination) {
    const change = destination - current;
    return current + Math.atan2(Math.sin(change), Math.cos(change));
  }

  function startFlight(destination, route, onArrival = null) {
    window.galaxyAudio?.playTravelSound();
    const begin = { heading, elevation, distance, roll, target: target.clone() };
    destination.heading = nearestAngle(begin.heading, destination.heading);
    destination.elevation = nearestAngle(begin.elevation, destination.elevation);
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
    clearPreview();
    cancelFlight();
    closeup.clear();
    const view = views.tilt;
    activeView = "tilt";
    activeRegion = null;
    activeGroup = null;
    activeStar = null;
    startFlight({
      ...view,
      distance: view.distance * Math.max(1, 1.26 / camera.aspect),
      target: new THREE.Vector3(...view.target),
    }, null);
    viewButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === "tilt")));
    updateMap();
  }

  function selectView(name) {
    clearPreview();
    cancelFlight();
    closeup.clear();
    activeView = name;
    activeRegion = null;
    activeGroup = null;
    activeStar = null;
    const view = views[name];
    desired = { ...view, heading: nearestAngle(heading, view.heading), elevation: nearestAngle(elevation, view.elevation) };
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
      statusMessage.textContent = currentLanguage === "en"
        ? "Please launch from '银河系漫游模拟器.exe' to load the embedded solar system."
        : "请从项目根目录启动「银河系漫游模拟器.exe」，以加载内嵌太阳系。";
      statusMessage.hidden = false;
      return;
    }
    if (solarDialog.open) return;
    setPictureOpen(false);
    window.galaxyAudio?.closePanel(document);
    document.body.classList.add("solar-active");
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

  function closeSolarExplorer() {
    if (!solarDialog.open) return;
    solarDialog.close();
    restoreSolarNavigation();
  }

  function restoreSolarNavigation() {
    if (solarDialog.open || !document.body.classList.contains("solar-active")) return;
    solarRequest?.abort();
    solarRequest = null;
    solarFrame.removeAttribute("src");
    document.body.classList.remove("solar-active");
    flyToTarget(sun);
    mapBack.focus({ preventScroll: true });
  }

  function goBack() {
    if (activeStar) {
      if (activeGroup) flyToGroup(activeGroup, true);
      else if (activeRegion) flyToRegion(activeRegion, true);
      else broadView();
    } else if (activeGroup) {
      if (activeRegion) flyToRegion(activeRegion, true);
      else broadView();
    } else if (activeRegion) {
      broadView();
    }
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
  if (aboutToggle && aboutDialog) {
    aboutToggle.addEventListener("click", () => {
      setPictureOpen(false);
      window.galaxyAudio?.closePanel(document);
      aboutDialog.showModal();
    });
  }
  if (closeAbout && aboutDialog) {
    closeAbout.addEventListener("click", () => aboutDialog.close());
  }
  if (languageToggle) {
    languageToggle.addEventListener("click", () => {
      setLanguage(currentLanguage === "zh" ? "en" : "zh");
    });
  }

  function setLanguage(lang) {
    currentLanguage = lang;
    window.galaxyLang = lang;
    try { localStorage.setItem("galaxy_lang", lang); } catch {}
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";

    if (languageToggle) languageToggle.textContent = t("langToggleText");
    if (aboutToggle) aboutToggle.textContent = t("about");
    const helpBtn = document.querySelector("#help-toggle");
    if (helpBtn) helpBtn.title = t("help");
    if (hudToggle) hudToggle.textContent = t("hideUI");
    const restoreBtn = document.querySelector("#hud-restore");
    if (restoreBtn) restoreBtn.textContent = t("showUI");
    if (fullscreenLabel) {
      fullscreenLabel.textContent = fullscreenToggle.getAttribute("aria-pressed") === "true" ? t("exitFullscreen") : t("enterFullscreen");
    }
    const exitLbl = document.querySelector(".exit-label");
    if (exitLbl) exitLbl.textContent = t("exitApp");
    const brandH1 = document.querySelector(".brand h1");
    if (brandH1) brandH1.textContent = t("appTitle");
    if (catalogToggle) catalogToggle.textContent = t("catalogBtn");
    if (regionTab) regionTab.textContent = t("regionTab");
    if (objectsTab) objectsTab.textContent = t("objectsTab");
    if (openSolar) openSolar.textContent = t("solarEnter");
    const solarBoxTitle = document.querySelector("#dossier-open-solar strong");
    if (solarBoxTitle) solarBoxTitle.textContent = t("solarEnter");
    const solarBoxSub = document.querySelector("#dossier-open-solar small");
    if (solarBoxSub) solarBoxSub.textContent = t("solarEnterSub");

    const tiltB = document.querySelector('.view-tools [data-view="tilt"]');
    if (tiltB) tiltB.textContent = t("viewTilt");
    const topB = document.querySelector('.view-tools [data-view="top"]');
    if (topB) topB.textContent = t("viewTop");
    const edgeB = document.querySelector('.view-tools [data-view="edge"]');
    if (edgeB) edgeB.textContent = t("viewEdge");
    const coreB = document.querySelector('.view-tools [data-view="core"]');
    if (coreB) coreB.textContent = t("viewCore");

    if (mapToggle) mapToggle.textContent = t("mapLabels");
    if (solarShortcut) solarShortcut.textContent = t("solarGo");
    if (pictureToggle) pictureToggle.textContent = t("picture");
    const audioBtn = document.querySelector("#audioButton");
    if (audioBtn) audioBtn.textContent = t("sound");

    // 关于弹窗双语
    const aboutTitleEl = document.querySelector("#about-title");
    if (aboutTitleEl) aboutTitleEl.textContent = lang === "en" ? "About Milky Way Explorer" : "关于银河系漫游模拟器";
    const aboutEyebrowEl = document.querySelector("#about-eyebrow");
    if (aboutEyebrowEl) aboutEyebrowEl.textContent = lang === "en" ? "ABOUT / Milky Way Explorer" : "ABOUT / 关于";
    const aboutVerEl = document.querySelector("#about-ver-label");
    if (aboutVerEl) aboutVerEl.textContent = lang === "en" ? "Version: " : "版本：";
    const aboutDateEl = document.querySelector("#about-date-label");
    if (aboutDateEl) aboutDateEl.textContent = lang === "en" ? "Release Date: " : "发布日期：";
    const aboutAuthorEl = document.querySelector("#about-author-label");
    if (aboutAuthorEl) aboutAuthorEl.textContent = lang === "en" ? "Author: " : "作者：";
    const aboutQrCapEl = document.querySelector("#about-qr-caption");
    if (aboutQrCapEl) aboutQrCapEl.textContent = lang === "en" ? "Scan QR code to view Rainy Yang's Zhihu ZhiLink" : "扫描二维码查看 Rainy Yang 的知乎 ZhiLink";
    const aboutEmailEl = document.querySelector("#about-email-label");
    if (aboutEmailEl) aboutEmailEl.textContent = lang === "en" ? "Email: " : "邮箱：";

    // 航图空间三维标签
    for (const r of regions) {
      if (r.marker) r.marker.textContent = lang === "en" ? (nameTranslations[r.name] || r.english || r.name) : r.name;
    }
    for (const g of stellarGroups) {
      if (g.marker) g.marker.textContent = lang === "en" ? (nameTranslations[g.name] || g.english || g.name) : g.name;
    }
    for (const o of allCelestialTargets) {
      if (o.marker) {
        o.marker.textContent = lang === "en" ? (nameTranslations[o.name] || o.english || o.name) : o.name;
        o.marker.title = lang === "en" ? (o.typeEn || o.type) : o.type;
      }
    }
    if (galaxyLabel?.marker) {
      galaxyLabel.marker.textContent = lang === "en" ? "Milky Way Galaxy" : "银河系";
    }

    labelBounds.clear();
    catalogTargets = null;
    updateMap();
  }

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
      fullscreenLabel.textContent = active ? t("exitFullscreen") : t("enterFullscreen");
      fullscreenToggle.setAttribute("aria-pressed", String(active));
    };
    showFullscreen(true);
    fullscreenToggle.addEventListener("click", () => desktopBridge.postMessage("galaxy:toggleFullscreen"));
    document.querySelector("#solar-fullscreen").addEventListener("click", () => desktopBridge.postMessage("galaxy:toggleFullscreen"));
    document.querySelector("#solar-exit").addEventListener("click", () => desktopBridge.postMessage("galaxy:exit"));
    desktopBridge.addEventListener("message", event => {
      if (event.data === "galaxy:fullscreen:on" || event.data === "galaxy:fullscreen:off") {
        showFullscreen(event.data === "galaxy:fullscreen:on");
      }
    });
  }

  mapBack.addEventListener("click", goBack);
  mapToggle.addEventListener("click", () => {
    showLabels = !showLabels;
    mapToggle.setAttribute("aria-pressed", String(showLabels));
    updateMap();
  });
  solarShortcut.addEventListener("click", transitionToSolarSystem);
  openSolar.addEventListener("click", showSolarExplorer);
  const dossierOpenSolar = document.querySelector("#dossier-open-solar");
  if (dossierOpenSolar) {
    dossierOpenSolar.addEventListener("click", showSolarExplorer);
  }
  document.querySelector("#close-solar").addEventListener("click", closeSolarExplorer);
  solarDialog.addEventListener("close", restoreSolarNavigation);

  const elevationLimit = 1.545;
  function orbit(dx, dy) {
    cancelFlight();
    desired.heading -= dx * .005;
    desired.elevation = THREE.MathUtils.clamp(desired.elevation + dy * .0042, -elevationLimit, elevationLimit);
    if (Math.abs(desired.roll) > .001) desired.roll = THREE.MathUtils.lerp(desired.roll, 0, .08);
  }
  function pan(dx, dy) {
    cancelFlight();
    panRight.setFromMatrixColumn(camera.matrixWorld, 0);
    panUp.setFromMatrixColumn(camera.matrixWorld, 1);
    const scale = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height;
    targetGoal.addScaledVector(panRight, -dx * scale).addScaledVector(panUp, dy * scale);
    const center = activeStar?.position ?? activeGroup?.focus ?? activeRegion?.position;
    if (center) {
      targetGoal.sub(center).clampLength(0, activeStar ? 6 : 22).add(center);
    } else {
      targetGoal.clampLength(0, 240);
    }
  }
  function zoom(amount) {
    cancelFlight();
    const minimum = activeStar ? (activeStar.solar ? 2.1 : 4.5) : activeGroup ? 8 : activeRegion ? 13 : 12;
    const maximum = activeStar ? Math.max(28, 17 / camera.aspect)
      : activeGroup ? Math.max(65, 42 / camera.aspect)
      : activeRegion ? Math.max(115, 52 / camera.aspect) : Math.max(680, 430 / camera.aspect);
    desired.distance = THREE.MathUtils.clamp(desired.distance * Math.exp(amount), minimum, maximum);
  }

  const pointers = new Map();
  function pointerPosition(event) {
    return new THREE.Vector2(event.clientX, event.clientY);
  }
  function updatePointerState() {
    const hasPan = [...pointers.values()].some(p => p.pan && p.dragging);
    viewport.classList.toggle("is-panning", hasPan);
  }
  viewport.addEventListener("contextmenu", event => event.preventDefault());
  viewport.addEventListener("pointerdown", event => {
    if (event.button > 2) return;
    const isPan = event.button === 2 || event.button === 1 || (event.button === 0 && event.shiftKey);
    const isMarker = Boolean(event.target.closest(".map-marker, .leader-dot"));
    pointers.set(event.pointerId, { point: pointerPosition(event), pan: isPan, dragging: false, onMarker: isMarker });
    if (!isMarker) {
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
      const threshold = pointer.onMarker ? 36 : 16;
      if (!other && dx * dx + dy * dy < threshold) return;
      pointer.dragging = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.focus({ preventScroll: true });
      updatePointerState();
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
    window.addEventListener(type, event => {
      pointers.delete(event.pointerId);
      updatePointerState();
    });
  }
  viewport.addEventListener("lostpointercapture", event => {
    if (event.target === viewport) {
      pointers.delete(event.pointerId);
      updatePointerState();
    }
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
    if (solarDialog.open || event.defaultPrevented) return;
    if (aboutDialog?.open && event.key === "Escape") {
      event.preventDefault();
      aboutDialog.close();
      return;
    }
    if (helpDialog.open || observationDialog.open) return;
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
    // 需求 4：快捷键 Backspace, B, Escape 随时返回上一级视野（隐藏界面 HUD 时亦生效）
    const isBackKey = (event.key === "Backspace" || event.key.toLowerCase() === "b" || event.key === "Escape") &&
      !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey &&
      !event.target.closest("input, select, textarea, [contenteditable]");
    if (isBackKey && (activeStar || activeGroup || activeRegion)) {
      event.preventDefault();
      goBack();
      if (!mapBack.hidden) mapBack.focus({ preventScroll: true });
      return;
    }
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
  setLanguage(currentLanguage);
  updateMap();
  resize();
  distance = desired.distance;
  target.copy(targetGoal);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let previousFrame = performance.now();
  function labelDistanceScale() {
    return Math.max(1, 1.10 / camera.aspect);
  }

  function placeLabel(item, opacity, occupied) {
    const { marker, position, leaderLine, leaderDot } = item;
    if (opacity <= .045) {
      marker.hidden = true;
      if (leaderLine) leaderLine.style.display = "none";
      if (leaderDot) leaderDot.style.display = "none";
      return;
    }
    projected.copy(position).project(camera);
    if (Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || Math.abs(projected.z) >= 1) {
      marker.hidden = true;
      if (leaderLine) leaderLine.style.display = "none";
      if (leaderDot) leaderDot.style.display = "none";
      return;
    }
    const anchorX = Math.round((projected.x + 1) * width * displayPixelRatio / 2) / displayPixelRatio;
    const anchorY = Math.round((1 - projected.y) * height * displayPixelRatio / 2) / displayPixelRatio;

    if (!labelBounds.has(marker)) {
      marker.hidden = false;
      labelBounds.set(marker, { width: marker.offsetWidth, height: marker.offsetHeight });
    }
    const size = labelBounds.get(marker);
    const isGalaxy = (marker === galaxyLabel.marker);

    let btnLeft, btnTop, lineEndX, lineEndY;
    if (isGalaxy) {
      btnLeft = anchorX - size.width / 2;
      btnTop = anchorY - size.height / 2;
    } else {
      const preferred = anchorX < width * .52 ? 1 : -1;
      const offsets = [[preferred,0],[-preferred,0],[preferred,-25],[preferred,25],
        [-preferred,-25],[-preferred,25],[preferred,-48],[preferred,48]];
      for (const [side, dy] of offsets) {
        const x = anchorX + (side === 1 ? 28 : -size.width - 28);
        const y = anchorY - size.height / 2 + dy;
        const right = x + size.width, bottom = y + size.height;
        if (x < 6 || right > width - 6 || y < 6 || bottom > height - 6 ||
            occupied.some(box => x < box.right + 6 && right > box.x - 6 &&
              y < box.bottom + 6 && bottom > box.y - 6)) continue;
        btnLeft = x;
        btnTop = y;
        break;
      }
      if (btnLeft === undefined) {
        hideLabel(item);
        return;
      }

      lineEndX = (btnLeft > anchorX) ? btnLeft : btnLeft + size.width;
      lineEndY = btnTop + size.height / 2;
    }

    const box = { x: btnLeft, y: btnTop, right: btnLeft + size.width, bottom: btnTop + size.height };
    marker.hidden = box.x < 4 || box.y < 4 || box.right > width - 4 || box.bottom > height - 4 ||
      occupied.some(other => box.x < other.right + 6 && box.right > other.x - 6 &&
        box.y < other.bottom + 6 && box.bottom > other.y - 6);

    if (marker.hidden) {
      if (leaderLine) leaderLine.style.display = "none";
      if (leaderDot) leaderDot.style.display = "none";
      return;
    }

    marker.style.left = `${btnLeft}px`;
    marker.style.top = `${btnTop}px`;
    marker.style.opacity = opacity.toFixed(3);
    marker.classList.toggle("label-fading", opacity < .30);
    marker.tabIndex = opacity < .30 ? -1 : 0;
    occupied.push(box);

    if (!isGalaxy && leaderLine && leaderDot) {
      leaderLine.setAttribute("x1", anchorX);
      leaderLine.setAttribute("y1", anchorY);
      leaderLine.setAttribute("x2", lineEndX);
      leaderLine.setAttribute("y2", lineEndY);
      leaderLine.style.opacity = opacity.toFixed(3);
      leaderLine.style.display = "";

      leaderDot.setAttribute("cx", anchorX);
      leaderDot.setAttribute("cy", anchorY);
      leaderDot.style.opacity = opacity.toFixed(3);
      leaderDot.style.display = "";
    } else if (leaderLine && leaderDot) {
      leaderLine.style.display = "none";
      leaderDot.style.display = "none";
    }
  }

  function hideLabel(item) {
    item.marker.hidden = true;
    if (item.leaderLine) item.leaderLine.style.display = "none";
    if (item.leaderDot) item.leaderDot.style.display = "none";
  }

  function renderLabels(apparentDistance) {
    const overview = !activeRegion && !activeGroup;
    const allLabels = [galaxyLabel, ...regions, ...stellarGroups, ...localLabels];
    if (!hudVisible || !showLabels || activeStar) {
      allLabels.forEach(hideLabel);
      return;
    }
    const rect = viewport.getBoundingClientRect();
    const occupied = labelObstacles.flatMap(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.width && bounds.height ? [{x: bounds.left - rect.left, y: bounds.top - rect.top,
        right: bounds.right - rect.left, bottom: bounds.bottom - rect.top}] : [];
    });
    const smooth = THREE.MathUtils.smoothstep;
    const seen = new Set();
    const place = (item, opacity) => {
      seen.add(item);
      placeLabel(item, opacity, occupied);
    };
    if (overview) {
      place(galaxyLabel, smooth(apparentDistance, 178, 244));
      const opacity = (1 - smooth(apparentDistance, 156, 254)) * smooth(apparentDistance, 52, 117);
      for (const region of regions) place(region, opacity);
    } else if (!activeGroup) {
      const opacity = 1 - smooth(apparentDistance, 42, 83);
      for (const group of activeRegion.groups) place(group, opacity);
    }
    const eligible = activeGroup?.targets ?? (overview ? localLabels : []);
    const scale = labelDistanceScale();
    const limit = width < 820 ? 3 : 5;
    let visible = 0;
    for (const object of localLabels) {
      if (!eligible.includes(object) || visible >= limit) continue;
      if (overview && ["proxima", "sirius_b"].includes(object.id)) continue;
      const [near, far] = labelBands[labelPriority(object) - 1];
      const range = Math.max(apparentDistance, camera.position.distanceTo(object.position) / scale);
      place(object, 1 - smooth(range, near, far));
      if (!object.marker.hidden) visible++;
    }
    for (const item of allLabels) if (!seen.has(item)) hideLabel(item);
  }

  let firstFrame = true;
  let volumeWasMoving = false;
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
    const animateObject = ["star", "giant", "hypergiant", "black-hole", "pulsar", "neutron-star", "white-dwarf"].includes(activeStar?.model) &&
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
    const sinHeading = Math.sin(heading);
    const cosHeading = Math.cos(heading);
    const sinElevation = Math.sin(elevation);
    const cosElevation = Math.cos(elevation);
    const horizontal = distance * cosElevation;
    camera.position.set(horizontal * sinHeading, distance * sinElevation, horizontal * cosHeading);
    camera.position.add(target);
    // Use the elevation tangent so the camera keeps a continuous up vector across both poles.
    camera.up.set(-sinElevation * sinHeading, cosElevation, -sinElevation * cosHeading);
    camera.lookAt(target);
    camera.rotateZ(roll);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    const apparentDistance = distance / labelDistanceScale();
    const leavingSystem = !!flight && closeup.group.visible;
    const inTargetView = !!activeStar && !flight;
    const nearSystem = activeStar || leavingSystem ? 1 - THREE.MathUtils.smoothstep(apparentDistance, 13, 40) : 0;
    const galaxyOpacity = 1 - nearSystem * .87;
    for (const layer of galaxy.children) layer.material.uniforms.layerOpacity.value = galaxyOpacity;
    volume.mesh.visible = nearSystem < .97;
    volume.update(galaxyOpacity ** 1.7, volumeMoving, gl.drawingBufferWidth * gl.drawingBufferHeight);
    // 修复拉远消失 BUG：在天体特写视景中时始终保持可见，允许从宏观距离完整观察恒星与行星系统
    closeup.group.visible = inTargetView || nearSystem > .15;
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
