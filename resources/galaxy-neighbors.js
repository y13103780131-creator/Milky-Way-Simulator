/* global THREE, galacticPosition, galaxyNoise, galaxySmooth */
"use strict";

const neighborCatalog = [
  {
    id: "m31", name: "仙女座星系", english: "Andromeda Galaxy", code: "M31",
    coordinates: [2500000, 121.17, -21.57], constellation: "仙女座", constellationEn: "Andromeda",
    type: "旋涡星系", typeEn: "Spiral galaxy", fact: "本星系群中的大型旋涡星系", factEn: "A major spiral galaxy in the Local Group",
    story: "仙女座星系与银河系同属本星系群，距太阳约 250 万光年。从地球看，它的星盘明显倾斜，可以辨认明亮的核心和横过星盘的暗尘带。",
    storyEn: "Andromeda is a major member of the Local Group, roughly 2.5 million light-years away. Its tilted disk shows a luminous central bulge and dark dust lanes.",
    width: 196, inclination: .31, rotation: -.40, spiral: 2.6,
  },
  {
    id: "m33", name: "三角座星系", english: "Triangulum Galaxy", code: "M33",
    coordinates: [3000000, 133.61, -31.33], constellation: "三角座", constellationEn: "Triangulum",
    type: "旋涡星系", typeEn: "Spiral galaxy", fact: "旋臂包含多处活跃的恒星形成区", factEn: "Its spiral arms host active star-forming regions",
    story: "三角座星系距太阳约 300 万光年，也是本星系群的成员。它的中央隆起不如仙女座星系显眼，较开阔的旋臂上分布着多处发亮的恒星形成区。",
    storyEn: "Triangulum lies about 3 million light-years away. It has a less prominent central bulge than Andromeda and open spiral arms dotted with star-forming regions.",
    width: 136, inclination: .66, rotation: .45, spiral: 2.9,
  },
  {
    id: "lmc", name: "大麦哲伦云", english: "Large Magellanic Cloud", code: "LMC",
    coordinates: [160000, 280.47, -32.89], constellation: "剑鱼座／山案座", constellationEn: "Dorado / Mensa",
    type: "不规则矮星系", typeEn: "Irregular dwarf galaxy", fact: "银河系的卫星星系", factEn: "A satellite galaxy of the Milky Way",
    story: "大麦哲伦云距离约 16 万光年，是银河系的一颗卫星星系。它的星光分布不对称，内部可见拉长的恒星结构，并包含以蜘蛛星云闻名的大型恒星形成区。",
    storyEn: "The Large Magellanic Cloud is a Milky Way satellite about 160,000 light-years away. Its asymmetric stellar body contains an elongated bar and the Tarantula Nebula.",
    width: 132, inclination: .68, rotation: -.24, spiral: 0,
  },
  {
    id: "smc", name: "小麦哲伦云", english: "Small Magellanic Cloud", code: "SMC",
    coordinates: [200000, 302.81, -44.33], constellation: "杜鹃座", constellationEn: "Tucana",
    type: "不规则矮星系", typeEn: "Irregular dwarf galaxy", fact: "含有年轻星团与电离气体", factEn: "Hosts young clusters and ionized gas",
    story: "小麦哲伦云距离约 20 万光年。它的形态较不规则，恒星与气体分布在彼此错开的区域，NGC 346 是其中醒目的年轻恒星形成区。",
    storyEn: "The Small Magellanic Cloud is an irregular Milky Way satellite roughly 200,000 light-years away. Its young star-forming regions include the prominent NGC 346.",
    width: 96, inclination: .61, rotation: .67, spiral: 0,
  },
];

function paintNeighborGalaxy(galaxy, seed) {
  const canvas = document.createElement("canvas");
  const size = 512;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const clamp = n => Math.min(1, Math.max(0, n));
  const isM31 = galaxy.id === "m31";
  const isM33 = galaxy.id === "m33";
  const isLmc = galaxy.id === "lmc";
  const bulgeScale = isM31 ? 1.15 : galaxy.spiral ? .44 : .28;

  for (let j = 0, k = 0; j < size; j++) {
    const y = (j + .5) / (size / 2) - 1;
    for (let i = 0; i < size; i++, k += 4) {
      const x = (i + .5) / (size / 2) - 1;
      const diskY = y / galaxy.inclination;
      const radius = Math.hypot(x, diskY);

      // M31 satellite companions M32 & M110 (pure astrophotography magic!)
      let companion = 0;
      if (isM31) {
        const m32 = Math.hypot((x + .14) * 14, (y - .22) * 18);
        const m110 = Math.hypot((x - .24) * 9, (y + .34) * 15);
        companion = .75 * Math.exp(-m32 * m32 * 1.4) + .55 * Math.exp(-m110 * m110 * 1.1);
      }

      if (radius >= 1.05 && companion < .01) continue;
      const theta = Math.atan2(diskY, x);
      const broad = galaxyNoise(x * 4.5 + 9, diskY * 4.5 + seed * 3);
      const mid = galaxyNoise(x * 13 + seed * 11 + broad * 1.6, diskY * 14 + 5 + broad * 1.4);
      const fine = galaxyNoise(x * 36 + 3 + mid * 1.3, diskY * 38 + seed * 7);
      const flakes = .55 * mid + .45 * fine;
      const envelope = 1 - galaxySmooth(.58, 1.02, radius);

      let arm = 0;
      if (galaxy.spiral) {
        const logR = Math.log(Math.max(.06, radius));
        const primary = Math.pow(.5 + .5 * Math.cos(2 * theta + galaxy.spiral * logR + 2.2 * broad), isM31 ? 2.4 : 2.8);
        const secondary = Math.pow(.5 + .5 * Math.cos(4 * theta + galaxy.spiral * 1.15 * logR + 3.1 * mid), 3.6);
        arm = primary * .82 + secondary * .34;
      } else {
        const asym = galaxySmooth(.22, .86, broad * .62 + mid * .38 + .20 * Math.sin(x * 4.2 - diskY * 4.6));
        arm = asym * (.5 + .5 * flakes);
      }

      const bar = Math.exp(-Math.hypot(x * (isLmc ? 3.2 : isM31 ? 4.4 : 5.5), diskY * (isLmc ? 7.5 : 5.8)));
      const coreCusp = Math.exp(-radius * (isM31 ? 6.8 : 8.5));
      const dust = neighborDust(galaxy, radius, theta, broad, mid);

      // Warm golden bulge + luminous blue-white spiral arms + rose-pink H-II nebulae
      const old = bulgeScale * (.62 * bar + .68 * coreCusp) * (.46 + .54*dust) + companion;
      const patches = galaxyNoise(x*108 + mid*3, diskY*104 + seed);
      const associations = galaxySmooth(.64,.9,patches) * galaxySmooth(.32,.72,flakes);
      const young = (.12 + .64 * arm) * Math.exp(-radius * (isM31 ? 1.55 : 1.75)) * (.21 + 1.07 * flakes + .95*associations) * dust;
      const knot = (.68*galaxySmooth(.66, .88, flakes) + .68*associations) * arm * Math.exp(-radius * 1.2) * dust;

      // Iconic Tarantula Nebula (30 Doradus) rose-ruby glow in the LMC
      let tarantula = 0;
      if (isLmc) {
        const td = Math.hypot((x - .22) * 9.5, (diskY + .16) * 9.5);
        tarantula = Math.exp(-td * td * 1.3) * (.65 + .55 * fine);
      }

      const hii = (isM33 ? knot * .72 : isM31 ? knot * .28 : knot * .48) + tarantula * .95;

      // Rich painterly RGB balance (champagne-gold core, sapphire-ice arms, ruby-rose H-II knots)
      let r = old * 1.08 + young * .52 + hii * 1.15;
      let g = old * .86 + young * .74 + hii * .30;
      let b = old * .58 + young * 1.08 + hii * .58;

      // Soft warm dust tinting on M31's dark dust lanes
      if (isM31 && dust < .92) {
        const dustTint = (1 - dust) * .28 * envelope;
        r += dustTint * .55;
        g += dustTint * .28;
        b += dustTint * .14;
      }

      // Soft highlight rolloff
      const lum = Math.max(r, g, b);
      const scale = lum > .68 ? (.68 + .32*(1-Math.exp(-3.125*(lum-.68)))) / lum : 1;
      const alpha = clamp((envelope * (old * 1.05 + young * 1.28 + hii * .95) + companion * 1.2) * 1.22);

      image.data[k] = Math.round(255 * clamp(r * scale));
      image.data[k + 1] = Math.round(255 * clamp(g * scale));
      image.data[k + 2] = Math.round(255 * clamp(b * scale));
      image.data[k + 3] = Math.round(255 * alpha);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function neighborDust(galaxy, radius, theta, broad, mid) {
  if (galaxy.id !== "m31") return 1;
  const ring1 = Math.pow(.5 + .5 * Math.cos(radius * 26 + 3.2 * Math.sin(theta) + broad * 4.0), 4.5);
  const ring2 = Math.pow(.5 + .5 * Math.cos(radius * 44 - 2.4 * Math.cos(theta) + mid * 3.5), 5.0);
  const tiltShadow = .75 + .25 * Math.sin(theta);
  return 1 - clamp01((.52 * ring1 + .30 * ring2) * tiltShadow * galaxySmooth(.16, .48, radius));
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function createNeighborGalaxies(sun, scene) {
  const group = new THREE.Group();
  scene.add(group);
  const objects = neighborCatalog.map((entry, index) => {
    const [distance, longitude, latitude] = entry.coordinates;
    const shell = 465 + 440 * Math.log10(distance / 160000);
    const position = galacticPosition(sun, [shell * GALACTIC_FRAME.solarLy / Math.hypot(sun.x, sun.z), longitude, latitude]);
    const canvas = paintNeighborGalaxy(entry, index + 1);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.SpriteMaterial({
      map,
      opacity: .94,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      rotation: entry.rotation,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(entry.width, entry.width, 1);
    sprite.position.copy(position);
    sprite.renderOrder = -28;
    group.add(sprite);
    return {
      ...entry, position, distant: true, illustration: canvas.toDataURL("image/png"),
      caption: entry.code + " · 远景示意", captionEn: entry.code + " · distant-view illustration",
      credit: "Milky Way Explorer",
      observe: "远景保留从太阳出发的银经和银纬。显示距离与星系大小经过压缩和示意化，实际距离见上方档案。",
      observeEn: "The view preserves Galactic longitude and latitude from the Sun. Displayed separations and galaxy sizes are illustrative. The distance is listed above.",
    };
  });
  return { group, objects };
}
