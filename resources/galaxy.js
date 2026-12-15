/* global THREE, createSystemScene, createGalaxyVolume, createPostFX, GALAXY_RADIUS */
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
const pictureBloom = document.querySelector("#picture-bloom");
const exposureValue = document.querySelector("#picture-exposure-value");
const dustValue = document.querySelector("#picture-dust-value");
const bloomValue = document.querySelector("#picture-bloom-value");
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
    catalogTitleRegions: "银河区域",
    globularGroup: "球状星团", unassignedArm: "过渡区域",
    neighborCatalog: "近邻星系",
    neighborLayer: "星系远景",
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
    sound: "音量和音乐",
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
    flyToTarget: "飞往该天体",
    flyToTargetHint: "提示：双击或再次点击航图标签也可直接飞往",
    orientNeighbor: "转向观察该星系",
    orientNeighborHint: "提示：双击或再次点击标签也可转向该星系",
    closeDossier: "收起档案面板",
    openDossier: "档案",
    markerTipArm: "单击高亮旋臂并查看档案",
  },
  en: {
    appTitle: "MILKY WAY EXPLORER",
    catalogBtn: "Catalog",
    catalogTitleRegions: "Galactic Regions",
    globularGroup: "Globular clusters", unassignedArm: "Transition Region",
    neighborCatalog: "Nearby Galaxies",
    neighborLayer: "Distant Galaxies",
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
    sound: "Volume & Music",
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
    flyToTarget: "Fly to Target",
    flyToTargetHint: "Tip: Double-click or click the label again to fly there",
    orientNeighbor: "Orient to Galaxy",
    orientNeighborHint: "Tip: Double-click or click the label again to orient",
    closeDossier: "Hide Dossier Panel",
    openDossier: "Dossier",
    markerTipArm: "Click to highlight arm and view dossier",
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
    statusMessage.textContent = window.chrome?.webview
      ? "无法启动三维场景。请确认 WebView2 Runtime 与显卡驱动支持 WebGL。"
      : "无法启动三维场景。请确认当前浏览器已启用硬件加速且显卡支持 WebGL。";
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
  renderer.setClearColor(0x02040a);
  const postFx = typeof createPostFX === "function" ? createPostFX(renderer) : null;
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
      float core = exp(-12.5 * r);
      float halo = exp(-3.6 * r) * .22;
      float light = (core * 1.05 + halo) * (1. - smoothstep(.66, 1., r));
      vec3 col = mix(vTint, vec3(1.0), core * .48);
      gl_FragColor = vec4(col, light * vDetail.x * layerOpacity);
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
      float cross = exp(-54. * blades.x - 4.4 * blades.y)
        + exp(-54. * blades.y - 4.4 * blades.x);
      float core = exp(-26. * r);
      float light = (core * 1.35 + .22 * exp(-4.8 * r) + cross * .34) * (1. - smoothstep(.58, 1., r));
      vec3 col = mix(vTint, vec3(1.0), core * .65);
      gl_FragColor = vec4(col * 1.18, light * vDetail.x * layerOpacity);
    }
  `;
  const globularFragment = /* glsl */ `
    uniform float layerOpacity;
    varying vec3 vTint;
    varying vec2 vDetail;
    void main() {
      vec2 p = gl_PointCoord * 2. - 1.;
      float r = dot(p, p);
      float core = exp(-24. * r) * 1.1;
      float clusterHalo = exp(-5.2 * r) * .42;
      float dustSkirt = exp(-2.2 * r) * .12;
      float light = (core + clusterHalo + dustSkirt) * (1. - smoothstep(.64, 1., r));
      vec3 col = mix(vTint, vec3(1.0, .96, .88), core * .72);
      gl_FragColor = vec4(col, light * vDetail.x * layerOpacity);
    }
  `;
  const cloudFragment = /* glsl */ `
    uniform float layerOpacity;
    varying vec3 vTint;
    varying vec2 vDetail;
    void main() {
      vec2 p = gl_PointCoord * 2. - 1.;
      float r = dot(p, p);
      float body = exp(-3.2 * r) * (1. - smoothstep(.52, 1., r));
      float broad = sin(6. * p.x + 4.5 * p.y + vDetail.y * 15.)
        * sin(8. * p.y - 3. * p.x - vDetail.y * 11.);
      float fine = sin(17. * p.y + 5. * p.x + vDetail.y * 23.)
        * sin(20. * p.x - 9. * p.y + vDetail.y * 9.);
      float texture = .78 + .17 * broad + .05 * fine;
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

  const warm = [1.0, .86, .62];
  const amber = [1.0, .72, .44];
  const pearl = [.92, .96, 1.0];
  const blue = [.50, .76, 1.0];
  const sapphire = [.38, .64, 1.0];
  const rose = [1.0, .44, .66];
  function skyPoint() {
    const azimuth = random() * Math.PI * 2;
    const level = random() * 2 - 1;
    const radius = mix(780, 1260, random());
    const ring = radius * Math.sqrt(1 - level * level);
    return { x: ring * Math.cos(azimuth), y: radius * level, z: ring * Math.sin(azimuth) };
  }

  // Soft, atmospheric deep-space cosmic nebula backdrop (low overdraw, rich cosmic tint)
  cloudLayer(sky, 110, () => {
    const point = skyPoint();
    const pick = random();
    const color = pick < .48 ? [.18, .28, .56] : pick < .82 ? [.34, .20, .44] : [.14, .34, .46];
    return { ...point, color,
      size: mix(140, 340, random()), opacity: mix(.014, .048, random()) };
  }, cloudFragment, 200);

  // Crisp, jewel-like deep-space background starfield with realistic spectral variety
  cloudLayer(sky, 15000, () => {
    const magnitude = random() ** 9;
    const point = skyPoint();
    const spec = random();
    const color = spec < .38 ? blue : spec < .68 ? pearl : spec < .88 ? warm : amber;
    return { ...point, color,
      size: 1.0 + 3.1 * magnitude, opacity: .20 + .72 * magnitude };
  }, starFragment, 11);


  const volume = createGalaxyVolume(renderer.capabilities.isWebGL2);
  scene.add(volume.mesh);
  for (const layer of sky.children) layer.renderOrder = -45;

  function diskStar(accent) {
    let x, z, r, young, dust, cluster, old;
    // Sample the same density field as the volume. Brighter stars follow the star-forming arms.
    let probability;
    do {
      r = GALAXY_RADIUS * random() ** (accent ? .66 : .78);
      const angle = random() * Math.PI * 2;
      x = r * Math.cos(angle);
      z = r * Math.sin(angle);
      const index = volume.sampleIndex(x, z);
      young = volume.data[index] / 255;
      old = volume.data[index + 1] / 255;
      dust = volume.data[index + 2] / 255;
      cluster = volume.data[index + 3] / 255;
      const long = x * BAR_X + z * BAR_Z;
      const short = -x * BAR_Z + z * BAR_X;
      const center = Math.exp(-Math.hypot(long / 19, short / 6.8));
      probability = accent ? .74 * young + .32 * cluster + .05 * old
        : .46 * young * young + .24 * old + .52 * center + .22 * cluster;
    } while (random() > probability);

    const light = random() ** 7.5;
    const palette = random();
    const y = galaxySmooth(54, 132, r) * x * z * .00028 + bell() * (r < 26 ? 4.4 : 1.32 + r * .017);
    const color = r < 27 && palette < .74
      ? (palette < .26 ? amber : warm)
      : cluster > .18 && palette < .22
        ? rose
        : palette < .48 ? pearl : palette < .82 ? blue : sapphire;
    return {
      x, y, z, color,
      size: accent ? .50 + light * .95 : .15 + light * .46,
      opacity: (accent ? .62 + light * .44 : .18 + light * .52) * (1 - .54 * dust),
    };
  }

  // Milky Way spherical halo Globular Clusters (Omega Centauri, 47 Tucanae, M13, etc.)
  function haloGlobular() {
    const u = random() * 2 - 1;
    const phi = random() * Math.PI * 2;
    const rad = 16 + Math.pow(random(), 1.65) * 86;
    const horiz = Math.sqrt(1 - u * u) * rad;
    const y = u * rad * .56; // Slightly oblate spherical halo
    const mag = random() ** 2.4;
    return {
      x: horiz * Math.cos(phi),
      y: Math.abs(y) < 3.8 ? (y < 0 ? -4.2 : 4.2) : y,
      z: horiz * Math.sin(phi),
      color: random() < .68 ? [1.0, .88, .66] : [1.0, .78, .54],
      size: .95 + mag * 1.45,
      opacity: .38 + mag * .48,
    };
  }

  const backgroundStars = cloudLayer(galaxy, 92000, () => diskStar(false), starFragment, 9);
  backgroundStars.renderOrder = -25;
  const brightStars = cloudLayer(galaxy, 720, () => diskStar(true), brightStarFragment, 15);
  brightStars.renderOrder = -18;
  const haloGlobulars = cloudLayer(galaxy, 165, () => haloGlobular(), globularFragment, 14);
  haloGlobulars.renderOrder = -14;
  const foregroundStars = cloudLayer(galaxy, 3600, () => diskStar(false), starFragment, 8);
  foregroundStars.renderOrder = -10;

  const solarPoint = new THREE.Vector3(...GALACTIC_FRAME.sun);
  const neighborGalaxies = createNeighborGalaxies(solarPoint, scene);
  const neighborsToggle = document.querySelector("#neighbors-toggle");
  const scaleDisplay = document.querySelector("#atlas-scale");
  const scaleRule = document.querySelector("#scale-rule");
  const scaleDistanceText = document.querySelector("#scale-distance");
  const scaleCmText = document.querySelector("#scale-cm");
  const lightYearsPerUnit = GALACTIC_FRAME.solarLy / Math.hypot(solarPoint.x, solarPoint.z);
  let showNeighborGalaxies = true;
  let lastScaleKey;
  neighborsToggle.addEventListener("click", () => {
    showNeighborGalaxies = !showNeighborGalaxies;
    if (!showNeighborGalaxies && previewTarget?.distant) {
      clearPreview();
      cancelFlight();
    }
    updateMap();
  });
  const atlasGrid = createAtlasGrid(solarPoint, document.querySelector("#atlas-grid-labels"));
  scene.add(atlasGrid.group);
  const gridButton = document.querySelector("#grid-toggle");
  const orbitSpeed = document.querySelector("#orbit-speed");
  if (reduceMotion.matches) orbitSpeed.value = "0";
  let gridVisible = false;

  gridButton.addEventListener("click", () => {
    gridVisible = !gridVisible;
    gridButton.setAttribute("aria-pressed", String(gridVisible));
    needsRender = true;
  });
  orbitSpeed.addEventListener("change", () => { needsRender = true; });
  const sun = {
    id: "sun", name: "太阳", english: "SUN", solar: true, model: "star", type: "黄矮星", typeEn: "G-type main-sequence star",
    labelPriority: 1, position: solarPoint, color: 0xffc584,
    story: "太阳在核心把氢聚变为氦。能量最终从光球辐射出去，热气体的上涌和冷却形成米粒组织。磁场集中的区域抑制对流，形成较暗的黑子。太阳活动约每十一年经历一次从低到高再转低的循环。",
    storyEn: "The Sun fuses hydrogen into helium in its core. Energy radiates from the photosphere, where hot gas rising and cooling forms granules. Concentrated magnetic fields suppress convection in darker sunspots. Solar activity rises and falls over a roughly eleven-year cycle.",
    observe: "看光球的细密颗粒、黑子群和外围磁拱。特写中八大行星按顺序绕日运行，行星尺寸、轨道间距和周期经过压缩。进入太阳系可进一步查看行星和卫星。",
    observeEn: "Look for granulation, sunspots and prominences. Eight planets orbit the Sun in order, with sizes, spacing and periods adjusted for viewing. Open the Solar System for a closer look at planets and moons.",
    facts: [["位置", "猎户支臂 · 本地泡"], ["光谱类型", "G2 V"], ["半径", "约 69.6 万公里"], ["光球有效温度", "约 5,772 K"], ["年龄", "约 46 亿年"]],
    factsEn: [["Location", "Orion Spur · Local Bubble"], ["Spectral type", "G2 V"], ["Radius", "About 696,000 km"], ["Effective temperature", "About 5,772 K"], ["Age", "About 4.6 billion years"]],
    photo: "sun-corona.jpg",
    caption: "2024 年 4 月 8 日日全食时显露的日冕",
    captionEn: "The solar corona during the total eclipse of April 8, 2024",
    credit: "NASA/Keegan Barber",
  };
  const galaxyOverview = {
    name: "银河系", english: "MILKY WAY",
    summary: "银河系是一座棒旋星系。恒星和气体在扁平星盘内绕银心运行，中央有延伸的恒星棒，棒外的旋臂富含气体、尘埃和年轻恒星。太阳离银心约 2.6 万光年，位于英仙臂与人马臂之间的猎户支臂。在地球仰望夜空时，从星盘内部沿盘面望出去，密集的星光便叠成横贯天空的银河带。",
    summaryEn: "The Milky Way is a barred spiral galaxy. Its flattened disk of stars and gas surrounds an elongated central bar. The arms are traced by gas, dust and young stars. The Sun is about 26,000 light-years from the center, in the Orion Spur between the Perseus and Sagittarius arms. From inside the disk, the combined starlight forms the Milky Way band across Earth's sky.",
    observe: "俯视航图可以对照暖色中央棒、蓝白旋臂、暗色尘埃带和粉红发射区。开启坐标网格后，距离环以太阳为原点，0° 指向银心。科学航图按 Reid 等（2019）的测距拟合绘制六段旋臂，虚线代表延伸推算。",
    observeEn: "The top view reveals the warm central bar, blue-white arms, dark dust lanes and pink emission regions. The optional grid measures distance from the Sun, with 0° pointing toward the Galactic Center. The science atlas shows six segments based on Reid et al. (2019). Dashed lines indicate extensions.",
    photo: "milky-way.jpg", caption: "从地球观测的银河带全天拼接图",
    captionEn: "All-sky mosaic of the Milky Way as observed from Earth", credit: "ESO/S. Brunier",
  };
  for (const object of galaxyTargets) object.position = galacticPosition(solarPoint, object.coordinates);

  const regionIllustrations = { core: "sgr", orion: "orion", scutum: "m11", sagittarius: "eagle" };
  const regions = [
    { id: "perseus", name: "英仙臂", english: "Perseus Arm",
      summary: "英仙臂在太阳附近位于本地支臂外侧，但同一条旋臂可沿长弧延伸到相隔很远的天区。可见光常被星际尘埃挡住，天文学家测量年轻恒星形成区中强射电辐射源的视差，由多个距离点拼出旋臂走向。",
      summaryEn: "Near the Sun, the Perseus Arm lies beyond the Local Spur. The same arm can extend through widely separated regions of the sky. Since interstellar dust blocks visible light, astronomers use radio parallaxes to place young star-forming regions along the arm.",
      observe: "对照航图中较近的英仙座双星团和位于旋臂远段的 W49A，可看到同一条旋臂的目标在空间上相距多远。",
      observeEn: "Compare the nearby Double Cluster with W49A on a distant stretch of the Perseus Arm." },
    { id: "core", name: "银河系中心", english: "Galactic Center", anchor: [0, 2, 1], distance: 48, callout: true,
      summary: "朝人马座方向看去，银河中心被暗尘遮挡。红外望远镜能穿透部分尘埃，跟踪中心附近快速运动的恒星。它们绕着一个看不见的致密中心运行，轨道给出了人马座 A* 的质量证据。更大尺度上的核球和恒星棒共同塑造了全景里偏暖、拉长的银心轮廓。",
      summaryEn: "Dust toward Sagittarius hides much of the Galactic Center. Infrared telescopes follow fast-moving stars near the center and use their orbits to infer the mass of Sagittarius A*. On larger scales the bulge and stellar bar give the center its elongated outline.",
      observe: "图中的毫米波亮环来自黑洞周围的发光物质。它描绘的是银心里极小的一部分。", observeEn: "The millimeter-wave ring traces glowing material near the black hole, a tiny part of the Galactic Center." },
    { id: "orion", name: "猎户支臂", english: "Orion Spur", solar: true,
      summary: "猎户支臂也叫猎户臂或本地臂，位于英仙臂与人马臂之间，太阳系就在这一带。早期测绘把它视为一段较短的次级结构，因此沿用了「支臂」。后来的射电视差测量显示，本地臂比早期估计更长，一些区段的恒星形成活动可与邻近主旋臂相比。",
      summaryEn: "The Orion Spur, also called the Orion Arm or Local Arm, lies between the Perseus and Sagittarius arms and hosts the Solar System. Early maps treated it as a short secondary feature, which gave rise to the name Spur. Radio parallaxes have since revealed a longer structure whose star-forming activity in some segments is comparable to that of adjacent major arms.",
      observe: "俯视图用暖色标出本地臂，并标记了太阳。下方观测图展示猎户座大星云的明暗云层。", observeEn: "The top-view diagram highlights the Local Arm and marks the Sun. The observation shows luminous gas and dark clouds in the Orion Nebula." },
    { id: "scutum", name: "盾牌—半人马臂", english: "Scutum–Centaurus Arm",
      summary: "盾牌—半人马臂是从银河内区向外延伸的主要旋臂之一。天文学家利用分子云、年轻大质量恒星形成区和射电测距来描绘它。朝盾牌座方向望去，银河恒星背景尤其密集，浓密的尘埃带也让部分区段在可见光下难以追踪。",
      summaryEn: "The Scutum–Centaurus Arm is a major spiral arm extending out from the inner Galaxy. Molecular clouds, massive star-forming regions and radio distances are used to trace it. Toward Scutum, the rich stellar background is broken by dense lanes of dust.",
      observe: "观测图是盾牌座方向的野鸭星团局部。图中密集的星点来自一个星团，航图中标亮的是尺度大得多的整段旋臂。", observeEn: "The observation shows part of the Wild Duck Cluster in the direction of Scutum. The highlighted spiral segment spans a much larger scale." },
    { id: "sagittarius", name: "人马—船底臂", english: "Sagittarius–Carina Arm",
      summary: "从太阳的位置看，人马—船底臂在近侧比猎户支臂更靠近银心。沿这条旋臂方向有多处电离气体和恒星形成区。年轻恒星发出的紫外线能照亮云气，也会侵蚀分子云边缘，留下创生之柱一类结构。",
      summaryEn: "From the Sun, the near side of the Sagittarius–Carina Arm lies inward of the Orion Spur. Many ionized clouds and stellar nurseries are found in this direction. Ultraviolet light from young stars illuminates the gas and erodes molecular cloud edges, sculpting structures such as the Pillars of Creation.",
      observe: "对照创生之柱观测图，暗柱是较密的气体和尘埃，发亮边缘显示周围恒星对其表面的照射。", observeEn: "In the Pillars image, the dark columns are dense gas and dust. Their bright edges reveal illumination by surrounding stars." },
    { id:"norma", name:"矩尺臂", english:"Norma Arm",
      summary:"矩尺臂位于银河内区。靠近太阳一侧的测距点显示，它的走向在银心方位角约 18° 处发生变化。",
      summaryEn:"The inner Norma arm changes pitch near a Galactocentric azimuth of 18°.",
      observe:"沿虚线可追踪一条可能连接外臂的路径。银河背面的连接方式仍有不确定性。",
      observeEn:"The dashed path to the Outer arm is a possible far-side connection." },
    { id:"outer", name:"外臂", english:"Outer Arm",
      summary:"在太阳朝向的银河外盘，外臂位于英仙臂以外。年轻恒星形成区的射电视差给出了部分臂段的位置。",
      summaryEn:"Beyond Perseus, radio parallaxes of young star-forming regions constrain part of the Outer arm.",
      observe:"对照科学航图的实线与虚线，查看测距覆盖区和模型延伸区。",
      observeEn:"Compare the solid parallax span with the dashed extrapolation in the science atlas." },
  ].map(region => {
    const picture = galaxyTargets.find(object => object.id === regionIllustrations[region.id]);
    const arm = GALAXY_ARMS.find(a => a.id === region.id);
    const sample = arm && armSample(arm, arm.label);
    return {
      ...region, arm,
      position: sample ? new THREE.Vector3(sample.x, 0, sample.z) : new THREE.Vector3(...region.anchor),
      photo: picture?.photo, caption: picture?.caption, captionEn: picture?.captionEn, credit: picture?.credit,
    };
  });
  const scienceButton = document.querySelector("#science-toggle");
  const scienceKey = document.querySelector("#science-key");
  let scienceAtlas = null;
  let scienceVisible = false;
  let catalogBeforeScience = false;
  scienceButton.addEventListener("click", () => {
    scienceVisible = !scienceVisible;
    if (scienceVisible) {
      if (activeStar) broadView();
      catalogBeforeScience = !catalog.hidden;
      setCatalogOpen(false);
      if (!scienceAtlas) {
        scienceAtlas = createScienceAtlas(solarPoint, rainyPixel.position, galaxyTargets);
        scene.add(scienceAtlas);
      }
    } else if (catalogBeforeScience) setCatalogOpen(true);
    scienceButton.setAttribute("aria-pressed", String(scienceVisible));
    updateMap();
  });

  function scienceLegend(en) {
    scienceButton.textContent = en ? "Science atlas" : "科学航图";
    document.querySelector("#science-arms").replaceChildren(...GALAXY_ARMS.map(arm => {
      const region = regions.find(r => r.arm === arm);
      const key = document.createElement("button");
      key.type = "button";
      key.dataset.arm = arm.id;
      key.style.setProperty("--arm", arm.color);
      key.textContent = en ? region.english.replace(" Arm","") : region.name;
      key.addEventListener("click", () => selectRegion(region));
      return key;
    }));
    document.querySelector("#science-lines").textContent = en
      ? "Solid: parallax span · Dashed: extension · Band: ±1σ"
      : "实线为视差覆盖段，虚线为模型延伸。色带表示 ±1σ 模型臂宽。";
    document.querySelector("#science-data").textContent = en
      ? "Rings every 5 kpc · Arrow: rotation · Pink: star-forming regions · Cream: globular clusters"
      : "银心环距 5 kpc · 箭头示自转方向 · 粉色为恒星形成区 · 米黄为球状星团";
    const beta = SUN_ANGLE - Math.atan2(rainyPixel.position.z, rainyPixel.position.x);
    const d = solarPoint.distanceTo(rainyPixel.position) * lightYearsPerUnit / GALACTIC_FRAME.lyPerKpc;
    document.querySelector("#science-route").textContent = (en ? "Sun → Rainy" : "太阳 → 星源") +
      "  ·  " + d.toFixed(2) + " kpc  ·  β " + (beta/DEG).toFixed(2) + "°";
  }
  const solarRegion = regions.find(region => region.solar);
  const closeup = createTargetView(scene, renderer.capabilities.isWebGL2, () => { needsRender = true; });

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
    const line = document.createElementNS(svgNS, isCelestial ? "polyline" : "line");
    line.classList.add("leader-line");
    if (isCelestial) line.classList.add("celestial-line");
    const dot = document.createElementNS(svgNS, "circle");
    dot.classList.add("leader-dot");
    if (item === rainyPixel) {
      line.classList.add("pixel-line");
      dot.classList.add("pixel-ring");
      const cross = document.createElementNS(svgNS, "path");
      cross.setAttribute("d", "M-16 0H-3 M3 0H16 M0 -16V-3 M0 3V16");
      cross.classList.add("pixel-cross");
      item.cross = cross;
    }
    if (isCelestial) dot.classList.add("celestial-dot");
    if (item.distant) {
      line.classList.add("distant-line");
      dot.classList.add("distant-dot");
    }
    dot.setAttribute("r", isCelestial ? "2.6" : "2.8");
    if (leaderLinesSvg) {
      leaderLinesSvg.append(line, dot);
      if (item.cross) leaderLinesSvg.append(item.cross);
    }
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
    targetEnglish.textContent = object.name === object.english ? "" : isEn ? object.name : (object.english || "");
    const summaryText = isEn
      ? (object.storyEn ?? object.story ?? "")
      : (object.story ?? "");
    targetSummary.textContent = summaryText;
    updateDossier(object);
    updateInfoLabel();
    needsRender = true;
  }

  const targetPanel = document.querySelector("#target-panel");
  const dossierClose = document.querySelector("#dossier-close");
  const dossierRestore = document.querySelector("#dossier-restore");
  const targetFlyBox = document.querySelector("#target-fly-box");
  const dossierFlyTarget = document.querySelector("#dossier-fly-target");
  const dossierFlyLabel = document.querySelector("#dossier-fly-label");
  const targetFlyHint = document.querySelector("#target-fly-hint");
  const audioPanel = document.querySelector("#audioPanel");
  let dossierDismissed = false;
  function setDossierDismissed(dismissed) {
    dossierDismissed = dismissed;
    if (targetPanel) targetPanel.hidden = dismissed;
    if (dossierRestore) dossierRestore.hidden = !dismissed;
    needsRender = true;
  }
  dossierClose?.addEventListener("click", () => setDossierDismissed(true));
  dossierRestore?.addEventListener("click", () => setDossierDismissed(false));
  dossierFlyTarget?.addEventListener("click", () => {
    if (previewTarget) flyToTarget(previewTarget);
  });

  let previewTarget = null;
  function clearPreview() {
    previewTarget = null;
  }

  function handleCelestialInteraction(object) {
    setDossierDismissed(false);
    if (previewTarget === object) {
      flyToTarget(object);
      return;
    }
    if (activeStar === object) {
      if (object === rainyPixel) profile.open = true;
      return;
    }
    previewTarget = object;
    updateMap();
  }

  for (const region of regions) {
    region.marker = marker(region.name, "map-marker arm-marker", () => selectRegion(region));
    createLeaderElements(region);
  }
  const allCelestialTargets = [sun, ...galaxyTargets];
  const labeledObjects = [...allCelestialTargets, ...neighborGalaxies.objects];
  function updateMarkerTooltips() {
    const isEn = currentLanguage === "en";
    for (const region of regions) {
      if (region.marker) region.marker.title = t("markerTipArm");
    }
    for (const o of labeledObjects) {
      if (!o.marker) continue;
      const typeText = isEn ? (o.typeEn || o.type) : o.type;
      if (o === previewTarget) {
        o.marker.title = o.distant
          ? (isEn ? `${typeText} · Click again or double-click to orient` : `${typeText} · 再次点击或双击转向观察`)
          : (isEn ? `${typeText} · Click again or double-click to fly there` : `${typeText} · 再次点击或双击飞往该天体`);
      } else {
        o.marker.title = o.distant
          ? (isEn ? `${typeText} · Click for dossier, double-click or click again to orient` : `${typeText} · 单击查看档案，双击或再次点击转向`)
          : (isEn ? `${typeText} · Click for dossier, double-click or click again to fly` : `${typeText} · 单击查看档案，双击或再次点击飞往`);
      }
    }
  }
  for (const object of labeledObjects) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "map-marker celestial-green-marker" + (object.distant ? " distant-marker" : "");
    btn.textContent = object.name;
    if (object === rainyPixel) btn.classList.add("pixel-label");
    btn.hidden = true;
    btn.addEventListener("click", () => handleCelestialInteraction(object));
    btn.addEventListener("dblclick", event => {
      event.preventDefault();
      event.stopPropagation();
      if (activeStar !== object) flyToTarget(object);
    });
    viewport.appendChild(btn);
    object.marker = btn;
    createLeaderElements(object, true);

    object.leaderDot.addEventListener("dblclick", event => {
      event.stopPropagation();
      if (activeStar !== object) flyToTarget(object);
    });
  }
  updateMarkerTooltips();
  const localLabels = [...allCelestialTargets];
  const labelPriority = object => object.labelPriority ?? 3;
  localLabels.sort((a, b) => labelPriority(a) - labelPriority(b));
  const galaxyLabel = {
    position: new THREE.Vector3(0, 3, 0),
    marker: marker("银河系", "map-marker galaxy-marker", () => {
      setDossierDismissed(false);
      cancelFlight();
      clearPreview();
      selectedRegion = null;
      extraCatalogGroup = null;
      clearView();
      profile.open = true;
      updateMap();
    }),
  };
  galaxyLabel.marker.title = "单击查看银河系档案，双击回到全景";
  galaxyLabel.marker.addEventListener("dblclick", event => {
    event.preventDefault();
    broadView();
  });
  const galaxyRim = Array.from({ length: 32 }, (_, index) => {
    const angle = index * Math.PI / 16;
    return new THREE.Vector3(132 * Math.cos(angle), 0, 132 * Math.sin(angle));
  });
  const labelBounds = new Map();
  const labelObstacles = [catalog, catalogToggle, scienceButton, scienceKey, document.querySelector("#rainy-go"), targetPanel, dossierRestore, pictureSettings, audioPanel].filter(Boolean);
  // Each band gives the fully visible and fully hidden distances.
  const labelBands = [[125, 245], [72, 182], [34, 110]];
  // On the overview, prefer targets separated in Galactic position.
  const overviewCallouts = [
    ["sun", 1, 20], ["ngc6101", -1, -20], ["ngc6864", -1, -28],
    ["g7529", 1, 22], ["v838", 1, 30], ["ngc2808", 1, 32],
    ["eagle", -1, -32], ["double_cluster", -1, -16],
    ["uy_scuti", -1, 32], ["carina", 1, 50],
  ];
  const overviewTargets = overviewCallouts.map(([id, side, offset]) => ({
    object: allCelestialTargets.find(target => target.id === id), side, offset,
  }));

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
  let selectedRegion = null;
  let extraCatalogGroup = null;
  let previousMapView = null;
  let activeStar = null;
  let dossierTarget;
  let flight = null;
  let solarRequest = null;
  let hudVisible = true;
  let catalogLanguage;
  const catalogSpace = window.matchMedia("(min-width: 941px) and (min-height: 480px)");
  const dossier = document.querySelector("#target-dossier");
  const targetPhoto = document.querySelector("#target-photo");
  const targetCredit = document.querySelector("#target-credit");
  const observationDialog = document.querySelector("#observation-dialog");
  const aboutDialog = document.querySelector("#about-dialog");
  const musicInfoDialog = document.querySelector("#music-info-dialog");
  const aboutToggle = document.querySelector("#about-toggle");
  const closeAbout = document.querySelector("#close-about");
  const languageToggle = document.querySelector("#language-toggle");

  function updateInfoLabel() {
    const labelText = (previewTarget || activeStar) ? t("dossierTarget")
      : selectedRegion ? t("dossierRegion") : t("dossierGalaxy");
    const hintText = profile.open ? t("collapseHint") : t("expandHint");
    targetInfoLabel.innerHTML = `<span class="profile-label-text">${labelText}</span><span class="expand-hint">${hintText}</span>`;
  }
  profile.addEventListener("toggle", updateInfoLabel);
  function openDossierImage(image, caption) {
    const photo = document.querySelector("#observation-photo");
    photo.src = image.src;
    photo.alt = image.alt;
    document.querySelector("#observation-credit").textContent = caption.textContent;
    observationDialog.showModal();
  }
  document.querySelector("#enlarge-observation").addEventListener("click", () => openDossierImage(targetPhoto, targetCredit));
  const diagram = document.querySelector("#region-diagram");
  const regionIllustration = document.querySelector("#region-illustration");
  const diagramCaption = document.querySelector("#region-diagram-caption");
  const diagramImages = new Map();
  document.querySelector("#enlarge-region").addEventListener("click", () => {
    openDossierImage(regionIllustration, diagramCaption);
  });
  function setCatalogOpen(open) {
    catalog.hidden = !open;
    scienceKey.hidden = !scienceVisible || open || !!activeStar;
    catalogToggle.setAttribute("aria-expanded", String(open));
    needsRender = true;
  }

  let dossierLang = null;
  function updateDossier(object) {
    const targetObj = object ?? selectedRegion ?? galaxyOverview;
    if (dossierTarget === targetObj && dossierLang === currentLanguage) return;
    const pixel = targetObj === rainyPixel;
    document.querySelector("#rainy-memory").hidden = !pixel;
    document.querySelector("#rainy-certificate").hidden = !pixel;
    targetPanel.classList.toggle("pixel-panel", pixel);
    dossierTarget = targetObj;
    dossierLang = currentLanguage;
    dossier.hidden = !targetObj;
    targetPhoto.closest("figure").hidden = !targetObj?.photo && !targetObj?.illustration;
    profile.closest(".details").classList.toggle("has-dossier", !dossier.hidden);
    const solarEntryBox = document.querySelector("#solar-entry-box");
    if (solarEntryBox) {
      solarEntryBox.hidden = !targetObj?.solar;
    }
    if (!targetObj) return;
    if (window.innerWidth <= 940) profile.open = pixel || Boolean(targetObj?.solar);
    else profile.open = targetObj !== galaxyOverview;
    updateInfoLabel();
    profile.closest(".details").scrollTop = 0;

    const isEn = currentLanguage === "en";
    const isRegion = regions.includes(targetObj);
    diagram.hidden = targetObj !== galaxyOverview && !isRegion && !targetObj.atlasDiagram;
    if (!diagram.hidden) {
      const region = isRegion ? targetObj : null;
      const diagramTarget = targetObj.atlasDiagram ? targetObj : null;
      const key = `${diagramTarget?.id ?? region?.id ?? "galaxy"}:${currentLanguage}`;
      if (!diagramImages.has(key)) {
        diagramImages.set(key, atlasRegionIllustration(solarPoint, region, isEn, diagramTarget));
      }
      regionIllustration.src = diagramImages.get(key);
      const title = isEn ? targetObj.english : targetObj.name;
      diagramCaption.textContent = isEn ? `${title} · top-view schematic` : `${title} · 俯视位置示意图`;
      regionIllustration.alt = diagramCaption.textContent;
    }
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
    if (targetObj.coordinates && targetObj.facts) {
      const [lightYears, longitude, latitude] = targetObj.coordinates;
      facts = [
        [isEn ? "Sky region" : "天区", isEn ? targetObj.constellationEn : targetObj.constellation],
        [isEn ? "Galactic coordinates" : "银经／银纬", `${longitude}° / ${latitude}°`],
        ...(pixel ? [] : [[isEn ? "Atlas distance" : "航图采用距离", isEn ? `approx. ${lightYears.toLocaleString("en-US")} ly` : `约 ${lightYears.toLocaleString("zh-CN")} 光年`]]),
        ...facts,
      ];
    }
    if (targetObj.catalogGroup) {
      const [ly,,lat] = targetObj.coordinates;
      const height = Math.round(ly * Math.sin(lat * Math.PI / 180));
      facts.push([isEn ? "Height relative to Sun" : "相对太阳高度", (height > 0 ? "+" : "") + height.toLocaleString() + (isEn ? " ly" : " 光年")]);
    }
    if (targetObj.arm) {
      const [lo,hi,kink,r,p1,p2,w] = targetObj.arm.fit;
      facts = [
        [isEn ? "Parallax span β" : "视差覆盖 β", lo+"° … "+hi+"°"],
        [isEn ? "Reference β" : "参考方位角", kink+"°"],
        [isEn ? "Radius" : "参考半径", r+" kpc"],
        [isEn ? "Pitch" : "螺距角", p1+"° / "+p2+"°"],
        [isEn ? "Width σ" : "参考臂宽 σ", w+" kpc"],
        [isEn ? "Model" : "模型", "Reid et al. 2019 · Table 2"],
      ];
    }
    document.querySelector("#target-facts").replaceChildren(...facts.flatMap(([key, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = key;
      description.textContent = value;
      return [term, description];
    }));
    if (targetObj.illustration) targetPhoto.src = targetObj.illustration;
    else if (targetObj.photo) targetPhoto.src = "observations/" + targetObj.photo;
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
      modelNote.hidden = !!targetObj.catalogGroup || (!targetObj.model && !targetObj.solar);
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
      active: !activeStar,
      action: () => broadView(),
    });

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

  const catalogTargetIds = {
    norma: [], outer: [],
    perseus: ["double_cluster", "w3", "ngc7538", "w49"],
    core: ["sgr"],
    orion: [
      "sun", "proxima", "eps_eri", "sirius_b", "aldebaran", "pleiades", "betelgeuse",
      "orion", "vela", "north_america", "vy_cma", "cygnus",
    ],
    scutum: ["uy_scuti", "m11", "w43", "rsgc1", "rsgc2", "g007"],
    sagittarius: ["rainy", "eagle", "m17", "carina", "eta_car"],
  };
  for (const object of distantTargets) {
    if (object.catalogGroup !== "globular") catalogTargetIds[object.catalogGroup].push(object.id);
  }
  const assignedTargetIds = new Set(Object.values(catalogTargetIds).flat());
  const catalogTargetById = new Map(allCelestialTargets.map(object => [object.id, object]));
  const catalogGroups = regions.map(region => ({
    id: region.id, region, objects: catalogTargetIds[region.id].map(id => catalogTargetById.get(id)),
  }));
  catalogGroups.push({ id: "globular", label: "globularGroup", region: null, objects: distantTargets.filter(o => o.catalogGroup === "globular") });
  const unassignedTargets = allCelestialTargets.filter(object => !assignedTargetIds.has(object.id) && object.catalogGroup !== "globular");
  if (unassignedTargets.length) catalogGroups.push({ id: "unassigned", label: "unassignedArm", region: null, objects: unassignedTargets });
  catalogGroups.push({ id: "neighbors", label: "neighborCatalog", region: null, objects: neighborGalaxies.objects });

  const catalogBranches = catalogGroups.map(({ id, label: groupLabel, region, objects }) => {
    const section = document.createElement("div");
    section.className = "catalog-branch";
    const heading = document.createElement("button");
    heading.type = "button";
    heading.className = "catalog-region-btn";
    heading.dataset.targetId = id;
    heading.id = "catalog-branch-" + id;
    const panel = document.createElement("div");
    panel.className = "catalog-submenu";
    panel.id = "catalog-submenu-" + id;
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-labelledby", heading.id);
    if (objects.length) heading.setAttribute("aria-controls", panel.id);
    heading.addEventListener("click", () => {
      if (region) selectRegion(region);
      else {
        if (previewTarget) cancelFlight();
        clearPreview();
        selectedRegion = null;
        extraCatalogGroup = extraCatalogGroup === id ? null : id;
        updateMap();
      }
    });
    const rows = objects.map(object => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "catalog-star-btn";
      button.dataset.targetId = object.id;
      const label = document.createElement("span");
      const name = document.createTextNode("");
      const type = document.createElement("small");
      label.append(name, type);
      button.append(label);
      button.addEventListener("click", () => {
        locateTarget(object);
        if (!catalogSpace.matches) setCatalogOpen(false);
      });
      button.addEventListener("dblclick", () => {
        if (!catalogSpace.matches) setCatalogOpen(false);
        if (activeStar !== object) flyToTarget(object);
      });
      panel.append(button);
      return { object, button, name, type };
    });
    section.append(heading, panel);
    catalogItems.append(section);
    return { id, groupLabel, region, heading, panel, rows };
  });

  const finder = document.querySelector("#catalog-search");
  const emptyResults = document.querySelector("#catalog-empty");
  const normalizeQuery = value => value.toLowerCase().replace(/[\s_-]/g, "");
  finder.addEventListener("input", () => {
    catalog.scrollTop = 0;
    updateCatalogTree(currentLanguage === "en");
  });
  finder.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      finder.value = "";
      finder.dispatchEvent(new Event("input"));
      finder.blur();
    }
    if (event.key === "Enter" && finder.value.trim()) {
      catalogItems.querySelector(".catalog-star-btn:not([hidden])")?.click();
    }
  });

  function updateCatalogTree(isEn) {
    const query = normalizeQuery(finder.value);
    let hits = 0;
    const translate = catalogLanguage !== currentLanguage;
    if (translate) {
      catalogTitle.textContent = t("catalogTitleRegions");
      finder.placeholder = isEn ? "Find a target or type" : "搜索天体名称或类型";
      finder.setAttribute("aria-label", finder.placeholder);
      emptyResults.textContent = isEn ? "No matching targets" : "未找到匹配天体";
    }
    for (const { id, groupLabel, region, heading, panel, rows } of catalogBranches) {
      let count = 0;
      for (const {object,button} of rows) {
        const fields = [object.name, object.english, nameTranslations[object.name], object.id, object.alias, object.type, object.typeEn];
        button.hidden = !!query && !fields.some(field => field && normalizeQuery(field).includes(query));
        if (!button.hidden) count++;
      }
      hits += count;
      heading.parentElement.hidden = !!query && !count;
      heading.dataset.count = count || "";
      const expanded = query ? count > 0 : region ? region === selectedRegion : extraCatalogGroup === id;
      if (!expanded && panel.contains(document.activeElement)) heading.focus({ preventScroll: true });
      if (rows.length) heading.setAttribute("aria-expanded", String(expanded));
      else heading.setAttribute("aria-pressed", String(expanded));
      panel.hidden = !expanded || !rows.length;
      if (translate) heading.textContent = region ? (isEn ? region.english : region.name) : t(groupLabel);
      for (const { object, button, name, type } of rows) {
        if (object === (previewTarget ?? activeStar)) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
        if (translate) {
          name.data = isEn ? (nameTranslations[object.name] || object.english || object.name) : object.name;
          type.textContent = isEn ? (object.typeEn || object.type) : object.type;
        }
      }
    }
    emptyResults.hidden = !query || hits > 0;
    catalogTitle.dataset.count = hits;
    catalogLanguage = currentLanguage;
  }

  function updateCatalog() {
    const isEn = currentLanguage === "en";
    const centerView = !selectedRegion && activeView === "core";
    const currentViewObj = activeStar ?? selectedRegion ?? (centerView ? regions.find(r => r.callout) : galaxyOverview);
    targetTitle.textContent = isEn ? (nameTranslations[currentViewObj.name] || currentViewObj.english || currentViewObj.name) : currentViewObj.name;
    targetEnglish.textContent = currentViewObj.name === currentViewObj.english ? "" : isEn ? currentViewObj.name : (currentViewObj.english || "");
    updateInfoLabel();
    const summaryText = isEn
      ? (currentViewObj.storyEn ?? currentViewObj.summaryEn ?? currentViewObj.story ?? currentViewObj.summary ?? "")
      : (currentViewObj.story ?? currentViewObj.summary ?? "");
    targetSummary.textContent = summaryText;
    if (previewTarget) showCelestialDossier(previewTarget);
    else updateDossier(currentViewObj);
    updateCatalogTree(isEn);
  }

  function updateMap() {
    scienceKey.hidden = !scienceVisible || !catalog.hidden || !!activeStar;
    for (const button of scienceKey.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.arm === selectedRegion?.id));
    }
    neighborGalaxies.group.visible = showNeighborGalaxies && !activeStar;
    neighborsToggle.setAttribute("aria-pressed", String(showNeighborGalaxies));
    viewport.dataset.level = activeStar ? "object" : "galaxy";
    viewport.setAttribute("aria-busy", String(!!flight));

    const trail = activeStar ? [activeStar.name] : [];
    const label = (flight?.route ? t("flightNav") : "") +
      (trail.length ? trail.join(" / ") : activeView === "core" ? t("coreView") : t("galaxyOverview"));
    if (mapCaption.textContent !== label) mapCaption.textContent = label;

    mapBack.hidden = !activeStar && !selectedRegion && !previewTarget && !extraCatalogGroup;
    volume.highlightRegion(activeStar ? null : selectedRegion);
    for (const region of regions) {
      region.marker.setAttribute("aria-pressed", String(region === selectedRegion));
      region.leaderLine.classList.toggle("selected-arm", region === selectedRegion);
      region.leaderDot.classList.toggle("selected-arm", region === selectedRegion);
    }
    for (const object of labeledObjects) {
      const selected = object === previewTarget;
      object.marker.setAttribute("aria-pressed", String(selected));
      object.leaderLine.classList.toggle("selected-object", selected);
      object.leaderDot.classList.toggle("selected-object", selected);
    }

    mapBack.textContent = t("backUpper");
    mapBack.title = t("backUpper") + " (Backspace)";
    if (targetFlyBox) {
      targetFlyBox.hidden = !previewTarget || activeStar === previewTarget;
      if (!targetFlyBox.hidden) {
        if (dossierFlyLabel) dossierFlyLabel.textContent = t(previewTarget.distant ? "orientNeighbor" : "flyToTarget");
        if (targetFlyHint) targetFlyHint.textContent = t(previewTarget.distant ? "orientNeighborHint" : "flyToTargetHint");
      }
    }
    lensViews.hidden = activeStar?.model !== "black-hole";
    targetPanel.classList.toggle("lens-panel", !lensViews.hidden);
    openSolar.hidden = !activeStar?.solar || !!flight;
    openSolar.textContent = t("solarEnter");
    solarShortcut.hidden = !openSolar.hidden;
    if (!activeStar?.solar) statusMessage.hidden = true;

    updateMarkerTooltips();
    updateBreadcrumbs();
    updateCatalog();
    needsRender = true;
  }

  function selectRegion(region) {
    const collapsing = selectedRegion === region;
    if (!collapsing) setDossierDismissed(false);
    if (previewTarget) cancelFlight();
    clearPreview();
    extraCatalogGroup = null;
    if (activeStar && !collapsing) goBack();
    selectedRegion = collapsing ? null : region;
    updateMap();
  }

  function locateTarget(object) {
    if (object.distant) {
      locateNeighbor(object);
      return;
    }
    setDossierDismissed(false);
    if (previewTarget === object || activeStar === object) return;
    cancelFlight();
    const atlasDistance = activeStar ? previousMapView?.distance : distance;
    closeup.clear();
    activeStar = null;
    previousMapView = null;
    clearView();
    previewTarget = object;
    startFlight({
      heading, elevation, roll,
      distance: Math.min(160, Math.max(70, atlasDistance ?? 145)) * labelDistanceScale(),
      target: object.position,
    }, null);
    updateMap();
  }

  function locateNeighbor(object) {
    setDossierDismissed(false);
    if (previewTarget === object && flight) return;
    cancelFlight();
    closeup.clear();
    activeStar = null;
    previousMapView = null;
    selectedRegion = null;
    extraCatalogGroup = "neighbors";
    clearView();
    showNeighborGalaxies = true;
    previewTarget = object;
    const outward = object.position.clone().normalize();
    startFlight({
      heading: Math.atan2(-outward.x, -outward.z) + .43 * Math.min(1, camera.aspect / 1.40),
      elevation: Math.asin(-outward.y) + .09,
      distance: views.tilt.distance * Math.max(1, 1.26 / camera.aspect),
      roll: -.08,
      target: new THREE.Vector3(),
    }, null);
    updateMap();
  }

  const certificate = document.querySelector("#rainy-certificate");
  certificate.querySelector("button").addEventListener("click", () =>
    openDossierImage(certificate.querySelector("img"), certificate.querySelector("figcaption")));
  const pixelGo = document.querySelector("#rainy-go");
  const pixelTrip = document.querySelector("#rainy-trip");
  const pixelHome = document.querySelector("#rainy-home");
  pixelGo.addEventListener("click", () => flyToTarget(rainyPixel));
  pixelHome.addEventListener("click", broadView);
  pixelTrip.addEventListener("click", () => flyToTarget(rainyPixel, true));

  const lensViews = document.querySelector("#lens-views");
  function lensPose(object, view = "cinema") {
    const azimuth = object.presentationAngle;
    const pole = closeup.getLensPole();
    const polar = view === "pole";
    const oblique = view === "oblique";
    return {
      heading: polar ? Math.atan2(pole.x,pole.z) : azimuth,
      elevation: polar ? Math.asin(pole.y) : oblique ? .65 : object.id === "sgr" ? .074 : .19,
      distance: (polar ? 17.8 : oblique ? 13 : 9.6) * lensScale(camera.aspect),
      roll: polar ? 0 : -.055, target: object.position,
    };
  }
  function lensScale(aspect) {
    return Math.max(1,1.15/aspect);
  }
  for (const button of lensViews.children) {
    button.addEventListener("click", () => {
      if (activeStar?.model !== "black-hole") return;
      cancelFlight();
      startFlight(lensPose(activeStar,button.dataset.lens), null);
      updateMap();
    });
  }

  function flyToTarget(object, fromSun = false) {
    if (object.distant) {
      locateNeighbor(object);
      return;
    }
    setDossierDismissed(false);
    clearPreview();
    cancelFlight();
    if (!activeStar) {
      previousMapView = { heading, elevation, distance, roll, target: target.clone() };
    }
    const previousTarget = activeStar;
    activeStar = object;
    if (object === rainyPixel) {
      if (!showLabels) mapToggle.click();
      if (!catalogSpace.matches) setCatalogOpen(false);
      profile.open = true;
      targetPanel.scrollTop = 0;
      // With the look-at fixed on Gum 31, the camera's radial offset starts at the Sun.
      const offset = solarPoint.clone().sub(object.position);
      const pose = {
        heading: fromSun ? Math.atan2(offset.x, offset.z) : heading,
        elevation: fromSun ? Math.asin(offset.y / offset.length()) : .17,
        roll: 0, target: object.position,
      };
      object.presentationAngle = pose.heading;
      closeup.setTarget(object);
      const arrive = () => {
        setDossierDismissed(false);
        profile.open = true;
        needsRender = true;
      };
      if (fromSun) {
        startFlight({ ...pose, distance: offset.length() }, "departure", () => {
          startFlight({ ...pose, distance: 6.3 }, "voyage", arrive);
          updateMap();
        });
      } else {
        startFlight({ ...pose, distance: 10.2 * Math.max(1, .66 / camera.aspect) }, "pixel", arrive);
      }
      clearView();
      updateMap();
      return;
    }
    if (!closeup.getLensPole() || previousTarget !== object) {
      object.presentationAngle = heading + .34;
    }
    closeup.setTarget(object);
    startFlight(object.model === "black-hole" ? lensPose(object) : {
      heading: heading + .34, elevation: object.solar ? .52 : .24,
      distance: (object.solar ? 15.6 : object.model === "white-dwarf" ? 4.5
        : ["pillars", "nebula"].includes(object.model) ? 12.2 : 8.6)
        * Math.max(1, (object.solar ? 1.48 : 1.06) / camera.aspect),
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
    if (route) window.galaxyAudio?.playTravelSound();
    const begin = { heading, elevation, distance, roll, target: target.clone() };
    destination.heading = nearestAngle(begin.heading, destination.heading);
    destination.elevation = nearestAngle(begin.elevation, destination.elevation);
    const gap = begin.target.distanceTo(destination.target);
    const crest = begin.target.clone().lerp(destination.target, .5);
    crest.y += route === "cluster" ? Math.min(14, 5 + gap * .09) : Math.min(3, gap * .18);
    const curve = new THREE.QuadraticBezierCurve3(begin.target, crest, destination.target.clone());
    const duration = route === "voyage" ? 6200 : route === "pixel" ? 3600 :
      route === "departure" ? 2400 : route === "cluster" ? 1780 : route === "system" ? 1570 : 1100;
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
    selectedRegion = null;
    extraCatalogGroup = null;
    previousMapView = null;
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
    selectedRegion = null;
    extraCatalogGroup = null;
    previousMapView = null;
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
    if (wasCenterView && !selectedRegion) updateMap();
  }
  function focusOnSolarLocation() {
    selectRegion(solarRegion);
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
    const url = new URL("solar/index.html?embedded=galaxy", document.baseURI);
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
    if (activeStar && previousMapView) {
      clearPreview();
      cancelFlight();
      closeup.clear();
      activeStar = null;
      startFlight(previousMapView, null);
      previousMapView = null;
    } else if (previewTarget) {
      clearPreview();
      cancelFlight();
    } else {
      selectedRegion = null;
      extraCatalogGroup = null;
    }
    updateMap();
  }
  window.galaxyScene = {
    enterGalaxyView: () => selectView("tilt"),
    focusOnSolarLocation,
    transitionToSolarSystem,
  };

  viewButtons.forEach(button => button.addEventListener("click", () => selectView(button.dataset.view)));
  catalogSpace.addEventListener("change", event => {
    catalogBeforeScience = event.matches;
    setCatalogOpen(!scienceVisible && event.matches);
  });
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
    pixelGo.textContent = lang === "en" ? "My cosmic coordinates" : "我的宇宙坐标";
    pixelTrip.textContent = lang === "en" ? "Fly from the Sun" : "从太阳系出发";
    pixelHome.textContent = lang === "en" ? "Galaxy" : "银河全景";
    neighborsToggle.textContent = t("neighborLayer");
    window.galaxyLang = lang;
    try { localStorage.setItem("galaxy_lang", lang); } catch {}
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    scienceLegend(lang === "en");
    const angles = lang === "en" ? ["Grazing","Inclined","Polar"] : ["掠盘","斜上方","极轴"];
    Array.from(lensViews.children).forEach((button,i) => { button.textContent = angles[i]; });
    gridButton.textContent = lang === "en" ? "Grid" : "坐标网格";
    gridButton.title = lang === "en" ? "Sun-centered distance rings and Galactic longitude" : "以太阳为原点的距离环和银经";
    const orbitLabel = lang === "en" ? "Galaxy auto-rotation speed" : "银河自动旋转速度";
    orbitSpeed.setAttribute("aria-label", orbitLabel);
    orbitSpeed.title = orbitLabel;
    orbitSpeed.options[0].textContent = lang === "en" ? "Pause orbit" : "暂停旋转";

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
    if (catalogToggle) catalogToggle.textContent = t("catalogBtn");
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

    const dustLbl = document.querySelector("#picture-dust-label");
    if (dustLbl) dustLbl.textContent = lang === "en" ? "Dust Contrast" : "暗尘对比";
    const bloomLbl = document.querySelector("#picture-bloom-label");
    if (bloomLbl) bloomLbl.textContent = lang === "en" ? "Starlight Bloom" : "星光辉光";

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
    if (aboutQrCapEl) aboutQrCapEl.textContent = lang === "en" ? "Open or scan to view Rainy Yang’s Zhihu ZhiLink" : "打开或扫码查看 Rainy Yang 的知乎 ZhiLink";
    const aboutQr = document.querySelector("#about-qr");
    if (aboutQr) aboutQr.setAttribute("aria-label", lang === "en" ? "Rainy Yang’s Zhihu ZhiLink QR code" : "Rainy Yang 的知乎 ZhiLink 二维码");
    const aboutEmailEl = document.querySelector("#about-email-label");
    if (aboutEmailEl) aboutEmailEl.textContent = lang === "en" ? "Email: " : "邮箱：";
    const aboutGithubLabel = document.querySelector("#about-github-label");
    if (aboutGithubLabel) aboutGithubLabel.textContent = lang === "en" ? "GitHub Repository: " : "GitHub 发布页：";
    const aboutGithubLink = document.querySelector("#about-github-link");
    if (aboutGithubLink) aboutGithubLink.textContent = lang === "en" ? "Milky Way Explorer Project" : "银河系漫游模拟器项目";

    // 航图空间三维标签
    for (const r of regions) {
      if (r.marker) r.marker.textContent = lang === "en" ? (nameTranslations[r.name] || r.english || r.name) : r.name;
    }
    for (const o of labeledObjects) {
      if (o.marker) {
        o.marker.textContent = lang === "en" ? (nameTranslations[o.name] || o.english || o.name) : o.name;
      }
    }
    if (galaxyLabel?.marker) {
      galaxyLabel.marker.textContent = lang === "en" ? "Milky Way Galaxy" : "银河系";
      galaxyLabel.marker.title = lang === "en" ? "Click for the dossier, double-click to frame the whole galaxy" : "单击查看银河系档案，双击回到全景";
    }
    if (dossierRestore) dossierRestore.textContent = t("openDossier");
    if (dossierClose) {
      const closeText = t("closeDossier");
      dossierClose.setAttribute("aria-label", closeText);
      dossierClose.title = closeText;
    }
    updateMarkerTooltips();

    labelBounds.clear();
    updateMap();
  }

  function setPictureOpen(open, restoreFocus = false) {
    if (open) window.galaxyAudio?.closePanel(document);
    pictureSettings.hidden = !open;
    pictureToggle.setAttribute("aria-expanded", String(open));
    if (open) pictureExposure.focus({ preventScroll: true });
    else if (restoreFocus) pictureToggle.focus({ preventScroll: true });
  }
  function syncPopoverState() {
    const anyOpen = !pictureSettings.hidden || (audioPanel && !audioPanel.hidden);
    document.body.classList.toggle("popover-open", Boolean(anyOpen));
    needsRender = true;
  }
  const popoverObserver = new MutationObserver(syncPopoverState);
  popoverObserver.observe(pictureSettings, { attributes: true, attributeFilter: ["hidden"] });
  if (audioPanel) popoverObserver.observe(audioPanel, { attributes: true, attributeFilter: ["hidden"] });
  syncPopoverState();
  pictureToggle.addEventListener("click", () => setPictureOpen(pictureSettings.hidden));
  document.querySelector("#audioButton").addEventListener("click", () => setPictureOpen(false));
  document.querySelector("#close-picture").addEventListener("click", () => setPictureOpen(false, true));
  function applyPicture() {
    exposureValue.value = `${pictureExposure.value}%`;
    dustValue.value = `${pictureDust.value}%`;
    if (pictureBloom && bloomValue) {
      bloomValue.value = `${pictureBloom.value}%`;
      postFx?.setBloom(pictureBloom.valueAsNumber / 100);
    }
    volume.setPicture(pictureExposure.valueAsNumber / 100, pictureDust.valueAsNumber / 100);
    needsRender = true;
  }
  pictureExposure.addEventListener("input", applyPicture);
  pictureDust.addEventListener("input", applyPicture);
  pictureBloom?.addEventListener("input", applyPicture);
  document.querySelector("#picture-reset").addEventListener("click", () => {
    pictureExposure.value = 100;
    pictureDust.value = 100;
    if (pictureBloom) pictureBloom.value = 100;
    applyPicture();
  });

  const desktopBridge = window.chrome?.webview;
  const webFullscreenSupported = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const isWebFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  function toggleWebFullscreen() {
    if (!webFullscreenSupported) return;
    const op = isWebFullscreen()
      ? (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)
      : (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)?.call(document.documentElement);
    op?.catch?.(() => {});
  }
  function syncSolarHud() {
    if (!solarDialog.open) return;
    solarFrame.contentWindow?.postMessage({
      type: "galaxy:solar-hud",
      fullscreen: fullscreenToggle.getAttribute("aria-pressed") === "true",
      desktop: Boolean(desktopBridge),
      fullscreenAvailable: Boolean(desktopBridge || webFullscreenSupported),
    }, location.origin);
  }
  window.addEventListener("message", event => {
    if (!solarDialog.open || event.origin !== location.origin || event.source !== solarFrame.contentWindow) return;
    if (event.data === "galaxy:solar-ready") syncSolarHud();
    else if (event.data === "galaxy:closeSolar") closeSolarExplorer();
    else if (event.data === "galaxy:toggleFullscreen") {
      if (desktopBridge) desktopBridge.postMessage(event.data);
      else if (webFullscreenSupported) toggleWebFullscreen();
    } else if (event.data === "galaxy:exit") {
      desktopBridge?.postMessage(event.data);
    }
  });
  const showFullscreen = active => {
    fullscreenLabel.textContent = active ? t("exitFullscreen") : t("enterFullscreen");
    fullscreenToggle.setAttribute("aria-pressed", String(active));
    syncSolarHud();
  };
  if (desktopBridge) {
    fullscreenToggle.hidden = false;
    exitApp.hidden = false;
    showFullscreen(true);
    fullscreenToggle.addEventListener("click", () => desktopBridge.postMessage("galaxy:toggleFullscreen"));
    desktopBridge.addEventListener("message", event => {
      if (event.data === "galaxy:fullscreen:on" || event.data === "galaxy:fullscreen:off") {
        showFullscreen(event.data === "galaxy:fullscreen:on");
      }
    });
  } else {
    exitApp.hidden = true;
    fullscreenToggle.hidden = !webFullscreenSupported;
    if (webFullscreenSupported) {
      showFullscreen(isWebFullscreen());
      fullscreenToggle.addEventListener("click", toggleWebFullscreen);
      const syncWebFullscreen = () => showFullscreen(isWebFullscreen());
      document.addEventListener("fullscreenchange", syncWebFullscreen);
      document.addEventListener("webkitfullscreenchange", syncWebFullscreen);
    }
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
    const center = activeStar?.position;
    if (center) {
      targetGoal.sub(center).clampLength(0, activeStar ? 6 : 22).add(center);
    } else {
      targetGoal.clampLength(0, 240);
    }
  }
  function zoom(amount) {
    cancelFlight();
    const minimum = activeStar ? (activeStar.solar || activeStar.model === "white-dwarf" ? 2.1 : 4.5) : 12;
    const maximum = activeStar ? Math.max(28, (activeStar.model === "black-hole" ? 21 : 17) / camera.aspect)
      : Math.max(680, 430 / camera.aspect);
    desired.distance = THREE.MathUtils.clamp(desired.distance * Math.exp(amount), minimum, maximum);
  }

  const heldPanKeys = new Set();
  const panKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);
  function canKeyboardPan() {
    return !musicInfoDialog.open && !solarDialog.open && !helpDialog.open && !aboutDialog.open && !observationDialog.open &&
      !document.activeElement?.closest("input, select, textarea, [contenteditable]");
  }
  window.addEventListener("keydown", event => {
    if (!panKeys.has(event.code) || event.ctrlKey || event.altKey || event.metaKey || !canKeyboardPan()) return;
    event.preventDefault();
    heldPanKeys.add(event.code);
  });
  window.addEventListener("keyup", event => heldPanKeys.delete(event.code));
  window.addEventListener("blur", () => heldPanKeys.clear());
  document.addEventListener("visibilitychange", () => { if (document.hidden) heldPanKeys.clear(); });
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
      if (!pictureSettings.hidden) setPictureOpen(false);
      if (audioPanel && !audioPanel.hidden) window.galaxyAudio?.closePanel(document);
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
    if (solarDialog.open || musicInfoDialog.open || event.defaultPrevented) return;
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
    if (isBackKey && (activeStar || selectedRegion || previewTarget || extraCatalogGroup)) {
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
    if (activeStar?.model === "black-hole" && width > 940 && bounds.width <= 940) profile.open = false;
    const nextWidth = Math.max(1, bounds.width);
    const nextHeight = Math.max(1, bounds.height);
    if (width !== nextWidth || height !== nextHeight) labelBounds.clear();
    width = nextWidth;
    height = nextHeight;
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
    postFx?.resize(gl.drawingBufferWidth, gl.drawingBufferHeight);
    const scale = gl.drawingBufferHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const pixelsPerCssPixel = gl.drawingBufferHeight / height;
    for (const { material, limit } of pointMaterials) {
      material.uniforms.screenScale.value = scale;
      material.uniforms.maxSize.value = Math.min(limit * pixelsPerCssPixel, pointSizeLimit);
    }
    renderSize.value = `${gl.drawingBufferWidth} × ${gl.drawingBufferHeight}`;
    if (activeStar?.model === "black-hole" && oldAspect !== camera.aspect) {
      const framing = flight ? flight.destination : desired;
      framing.distance = THREE.MathUtils.clamp(framing.distance * lensScale(camera.aspect)/lensScale(oldAspect),
        4.5,Math.max(28,21/camera.aspect));
    }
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

  function updateAtlasScale() {
    scaleDisplay.hidden = !hudVisible || Boolean(activeStar);
    if (scaleDisplay.hidden) return;
    const lightYearsPerPixel = lightYearsPerUnit * 2 * distance
      * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height;
    const maximum = lightYearsPerPixel * (width < 650 ? 92 : 126);
    const base = Math.pow(10, Math.floor(Math.log10(maximum)));
    const distanceShown = base * (maximum / base >= 5 ? 5 : maximum / base >= 2 ? 2 : 1);
    const length = (distanceShown / lightYearsPerPixel).toFixed(1);
    const cm = Number((lightYearsPerPixel * 96 / 2.54).toPrecision(2));
    const key = `${currentLanguage}|${distanceShown}|${length}|${cm}`;
    if (lastScaleKey === key) return;
    lastScaleKey = key;
    const isEn = currentLanguage === "en";
    const locale = isEn ? "en-US" : "zh-CN";
    const unit = isEn ? " ly" : " 光年";
    scaleDisplay.title = isEn
      ? "Scale at the camera focus. The centimeter uses the standard screen reference of 96 CSS pixels per inch."
      : "比例尺取镜头焦点所在平面。厘米读数按 96 CSS 像素／英寸的屏幕基准估算。";
    scaleDistanceText.textContent = distanceShown.toLocaleString(locale) + unit;
    scaleRule.style.width = length + "px";
    scaleCmText.textContent = (isEn ? "1 cm ≈ " : "1 厘米 ≈ ") + cm.toLocaleString(locale) + unit;
  }

  function leadersCross(a, b) {
    const side = (line, x, y) => (line.x2 - line.x1) * (y - line.y1)
      - (line.y2 - line.y1) * (x - line.x1);
    return side(a, b.x1, b.y1) * side(a, b.x2, b.y2) < 0
      && side(b, a.x1, a.y1) * side(b, a.x2, a.y2) < 0;
  }

  function leadersConflict(a, b) {
    if (leadersCross(a, b)) return true;
    return a.y1 === a.y2 && b.y1 === b.y2 && Math.abs(a.y1 - b.y1) < .5 &&
      Math.min(Math.max(a.x1, a.x2), Math.max(b.x1, b.x2)) >
      Math.max(Math.min(a.x1, a.x2), Math.min(b.x1, b.x2));
  }

  function leaderTouchesLabel(line, left, top, right, bottom) {
    if (Math.max(line.x1, line.x2) < left || Math.min(line.x1, line.x2) > right ||
        Math.max(line.y1, line.y2) < top || Math.min(line.y1, line.y2) > bottom) return false;
    const contains = (x, y) => x >= left && x <= right && y >= top && y <= bottom;
    if (contains(line.x1, line.y1) || contains(line.x2, line.y2)) return true;
    return leadersCross(line, { x1: left, y1: top, x2: right, y2: top }) ||
      leadersCross(line, { x1: left, y1: bottom, x2: right, y2: bottom }) ||
      leadersCross(line, { x1: left, y1: top, x2: left, y2: bottom }) ||
      leadersCross(line, { x1: right, y1: top, x2: right, y2: bottom });
  }

  function placeLabel(item, opacity, occupied, leaders, anchors, callout) {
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

    // At atlas scale the Carina and Gum 31 anchors can be less than a pixel apart.
    if (anchors.some(a => (a.pixel || item === rainyPixel) && Math.hypot(anchorX - a.x, anchorY - a.y) < 15)) {
      hideLabel(item);
      return;
    }
    if (!labelBounds.has(marker)) {
      marker.hidden = false;
      const w = marker.offsetWidth;
      const h = marker.offsetHeight;
      if (w > 0 && h > 0) labelBounds.set(marker, { width: w, height: h });
    }
    const size = labelBounds.get(marker) || { width: marker.offsetWidth, height: marker.offsetHeight };
    const isGalaxy = (marker === galaxyLabel.marker);
    const padX = 12, padY = 10;

    let btnLeft, btnTop, segments;
    if (isGalaxy) {
      let top = anchorY;
      for (const rim of galaxyRim) {
        projected.copy(rim).project(camera);
        if (Math.abs(projected.z) < 1) top = Math.min(top, (1 - projected.y) * height / 2);
      }
      btnLeft = anchorX - size.width / 2;
      btnTop = Math.max(8, top - size.height - 11);
    } else {
      const preferred = callout?.side ?? (anchorX < width * .52 ? 1 : -1);
      const celestial = leaderLine?.classList.contains("celestial-line");
      const spacing = callout ? 42 : 28;
      const direction = Math.sign(callout?.offset || -1);
      const shift = Math.min(42, Math.max(23, Math.abs(callout?.offset ?? 23)));
      const offsets = celestial ? [
        [preferred, 0, spacing], [-preferred, 0, spacing],
        [preferred, 0, spacing + 27], [-preferred, 0, spacing + 27],
        ...[shift, Math.max(42, shift + 12), 65].flatMap(gap => [direction * gap, -direction * gap]
          .flatMap(dy => [preferred, -preferred].map(side => [side, dy, Math.max(spacing, gap + 19)]))),
      ] : [[preferred,0,28],[-preferred,0,28],[preferred,-25,28],[preferred,25,28],
        [-preferred,-25,28],[-preferred,25,28],[preferred,-48,28],[preferred,48,28]];
      for (const [side, dy, spacing] of offsets) {
        const x = anchorX + (side === 1 ? spacing : -size.width - spacing);
        const y = anchorY - size.height / 2 + dy;
        const right = x + size.width, bottom = y + size.height;
        if (x < 6 || right > width - 6 || y < 6 || bottom > height - 6 ||
            occupied.some(box => x < box.right + padX && right > box.x - padX &&
              y < box.bottom + padY && bottom > box.y - padY) ||
            anchors.some(a => x <= a.x + 10 && right >= a.x - 10 &&
              y <= a.y + 10 && bottom >= a.y - 10)) continue;
        const endX = side === 1 ? x : right;
        const endY = anchorY + dy;
        const bendX = anchorX + side * Math.abs(dy);
        const path = celestial && dy !== 0 ? [
          { x1: anchorX, y1: anchorY, x2: bendX, y2: endY },
          { x1: bendX, y1: endY, x2: endX, y2: endY },
        ] : [{ x1: anchorX, y1: anchorY, x2: endX, y2: endY }];
        if (leaders.some(line => path.some(segment => leadersConflict(segment, line)) ||
          leaderTouchesLabel(line, x - 2, y - 2, right + 2, bottom + 2))) continue;
        if (path.some(segment => occupied.some(box =>
          leaderTouchesLabel(segment, box.x - 2, box.y - 2, box.right + 2, box.bottom + 2)))) continue;
        segments = path;
        btnLeft = x;
        btnTop = y;
        break;
      }
      if (btnLeft === undefined) {
        hideLabel(item);
        return;
      }
    }

    const box = { x: btnLeft, y: btnTop, right: btnLeft + size.width, bottom: btnTop + size.height };
    marker.hidden = box.x < 4 || box.y < 4 || box.right > width - 4 || box.bottom > height - 4 ||
      occupied.some(other => box.x < other.right + padX && box.right > other.x - padX &&
        box.y < other.bottom + padY && box.bottom > other.y - padY) ||
      anchors.some(a => box.x <= a.x + 10 && box.right >= a.x - 10 &&
        box.y <= a.y + 10 && box.bottom >= a.y - 10);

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

    if (segments && leaderLine && leaderDot) {
      leaders.push(...segments);
      anchors.push({ x: anchorX, y: anchorY, pixel: item === rainyPixel });
      if (leaderLine.localName === "polyline") {
        leaderLine.setAttribute("points", [`${anchorX},${anchorY}`, ...segments.map(segment =>
          `${segment.x2},${segment.y2}`)].join(" "));
      } else {
        const [segment] = segments;
        for (const [attribute, value] of Object.entries(segment)) leaderLine.setAttribute(attribute, value);
      }
      leaderLine.style.opacity = opacity.toFixed(3);
      leaderLine.style.display = "";

      item.cross?.setAttribute("transform", `translate(${anchorX} ${anchorY})`);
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
    const allLabels = [galaxyLabel, ...regions, ...labeledObjects];
    rainyPixel.cross.style.display = "none";
    if (!hudVisible || !showLabels || (activeStar && activeStar !== rainyPixel)) {
      allLabels.forEach(hideLabel);
      return;
    }
    const rect = viewport.getBoundingClientRect();
    const occupied = labelObstacles.flatMap(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.width && bounds.height ? [{x: bounds.left - rect.left - 10, y: bounds.top - rect.top - 10,
        right: bounds.right - rect.left + 10, bottom: bounds.bottom - rect.top + 10}] : [];
    });
    const smooth = THREE.MathUtils.smoothstep;
    const seen = new Set();
    const leaders = [];
    const anchors = [];
    const place = (item, opacity, callout) => {
      seen.add(item);
      placeLabel(item, opacity, occupied, leaders, anchors, callout);
    };
    if (activeStar) allLabels.forEach(hideLabel);
    if (previewTarget) place(previewTarget, 1);
    if (!seen.has(rainyPixel)) place(rainyPixel, 1, { side: -1, offset: -32 });
    if (!rainyPixel.marker.hidden) rainyPixel.cross.style.display = "";
    if (activeStar) return;
    if (scienceVisible) {
      if (!seen.has(sun)) place(sun, 1, {side:1,offset:-32});
      if (selectedRegion) place(selectedRegion, 1);
      for (const item of allLabels) if (!seen.has(item)) hideLabel(item);
      return;
    }
    place(galaxyLabel, smooth(apparentDistance, 260, 320));
    const armOpacity = smooth(apparentDistance, 66, 142);
    if (selectedRegion) place(selectedRegion, 1);
    for (const region of regions) {
      if (region !== selectedRegion) place(region, armOpacity);
    }
    const scale = labelDistanceScale();
    const widthBudget = width < 620 ? 3 : width < 920 ? 5 : 7;
    const limit = widthBudget + Math.round((width < 620 ? 2 : 4) * (1 - smooth(apparentDistance, 90, 240)));
    const overview = smooth(apparentDistance, 105, 170);
    let visible = [...seen].filter(item => item.coordinates && !item.marker.hidden).length;
    const distanceOpacity = (object) => {
      const [near, far] = labelBands[labelPriority(object) - 1];
      const range = Math.max(apparentDistance, camera.position.distanceTo(object.position) / scale);
      return 1 - smooth(range, near, far);
    };
    for (const callout of overviewTargets) {
      if (visible >= limit) break;
      const { object } = callout;
      if (seen.has(object)) continue;
      place(object, Math.max(overview, distanceOpacity(object)), overview > .45 ? callout : undefined);
      if (!object.marker.hidden) visible++;
    }
    const nearby = localLabels.filter(object => !seen.has(object)).map(object => ({
      object,
      opacity: distanceOpacity(object),
      rank: object.position.distanceToSquared(target) + (labelPriority(object) - 1) * apparentDistance ** 2 * .20,
    })).filter(candidate => candidate.opacity > .045);
    nearby.sort((a, b) => a.rank - b.rank);
    for (const { object, opacity } of nearby) {
      if (visible >= limit) break;
      place(object, opacity);
      if (!object.marker.hidden) visible++;
    }
    if (showNeighborGalaxies && apparentDistance > 210) {
      let distantVisible = previewTarget?.distant && !previewTarget.marker.hidden ? 1 : 0;
      for (const object of neighborGalaxies.objects) {
        if (distantVisible >= 2) break;
        if (seen.has(object)) continue;
        place(object, .82 * smooth(apparentDistance, 210, 280));
        if (!object.marker.hidden) distantVisible++;
      }
    }
    for (const item of allLabels) if (!seen.has(item)) hideLabel(item);
  }

  let firstFrame = true;
  let nebulaWasMoving = false;
  renderer.setAnimationLoop(now => {
    // Pixels can change when moving between monitors even if the CSS dimensions stay fixed.
    if ((window.devicePixelRatio || 1) !== displayPixelRatio) resize();
    const elapsed = Math.min((now - previousFrame) / 1000, .08);
    previousFrame = now;
    if (!canKeyboardPan()) heldPanKeys.clear();
    if (heldPanKeys.size) {
      const x = Number(heldPanKeys.has("KeyD")) - Number(heldPanKeys.has("KeyA"));
      const y = Number(heldPanKeys.has("KeyW")) - Number(heldPanKeys.has("KeyS"));
      const step = height * .45 * elapsed / (Math.hypot(x, y) || 1);
      pan(-x * step, y * step);
      clearView();
    }
    const moving = Math.abs(heading - desired.heading) > .00004
      || Math.abs(elevation - desired.elevation) > .00004
      || Math.abs(roll - desired.roll) > .00004
      || Math.abs(distance - desired.distance) > .005
      || target.distanceToSquared(targetGoal) > .000025;
    const animateObject = ["star", "giant", "hypergiant", "black-hole", "pulsar", "neutron-star", "white-dwarf"].includes(activeStar?.model) &&
      !reducedMotion.matches && !observationDialog.open;
    const rotationRate = Number(orbitSpeed.value);
    const autoOrbit = rotationRate > 0 && !flight && !activeStar && (!previewTarget || previewTarget.distant) &&
      !helpDialog.open && !aboutDialog.open && !musicInfoDialog.open && !observationDialog.open;
    const activeNebula = closeup.group.visible ? closeup.getNebula() : null;
    const needNebulaSettle = Boolean(activeNebula && nebulaWasMoving && !moving && !flight);
    if (solarDialog.open || (!moving && !needsRender && !flight && !animateObject && !autoOrbit && !needNebulaSettle)) return;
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
      if (autoOrbit) {
        const turn = elapsed * rotationRate * (Math.PI * 2 / 180);
        heading += turn;
        desired.heading += turn;
      }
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
    volume.update(galaxyOpacity ** 1.7, gl.drawingBufferWidth * gl.drawingBufferHeight);
    // 修复拉远消失 BUG：在天体特写视景中时始终保持可见，允许从宏观距离完整观察恒星与行星系统
    closeup.group.visible = inTargetView || nearSystem > .15;
    if (closeup.group.visible) closeup.update(camera, reducedMotion.matches ? 0 : now / 1000, gl.drawingBufferHeight);
    closeup.positionPlanetLabels(camera, width, height, currentLanguage === "en", hudVisible && showLabels && inTargetView);
    if (scienceAtlas) scienceAtlas.visible = scienceVisible && hudVisible && !activeStar;
    atlasGrid.update(camera, width, height, gridVisible && hudVisible && !activeStar, apparentDistance > 88 && width > 700);
    updateAtlasScale();
    renderLabels(apparentDistance);
    const currentNebula = closeup.group.visible ? closeup.getNebula() : null;
    const fastNebula = Boolean(currentNebula && (moving || flight));
    nebulaWasMoving = fastNebula;
    if (postFx) postFx.render(scene, camera, { fastNebula, nebulaMesh: currentNebula });
    else {
      camera.layers.enable(0);
      camera.layers.enable(1);
      renderer.render(scene, camera);
    }
    if (firstFrame) {
      firstFrame = false;
      revealGalaxy();
    }
  });
}
