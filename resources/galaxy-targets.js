"use strict";

// Approximate heliocentric distance (light-years), Galactic longitude and latitude (degrees).
const galaxyTargets = [
  {
    id: "sgr", name: "人马座 A*", english: "SAGITTARIUS A*", type: "超大质量黑洞", model: "black-hole", labelPriority: 1,
    coordinates: [26600, 359.94, -.05], constellation: "人马座", color: 0xffad64,
    fact: "约 400 万倍太阳质量",
    story: "银河系中心的恒星以极高速度绕一个紧凑天体运行。这些轨道揭示了中心巨大的质量。2022 年，事件视界望远镜合作组发表了人马座 A* 的首张阴影图像。",
    observe: "留意暗中心周围不均匀的亮环。亮环来自黑洞附近的热等离子体，外围光弧是引力弯曲光线的艺术化表现。",
    photo: "sgr.jpg", caption: "EHT 毫米波观测重建的黑洞阴影", credit: "EHT Collaboration",
    source: "https://www.hq.eso.org/public/images/eso2208-eht-mwh/",
  },
  {
    id: "proxima", name: "比邻星", english: "PROXIMA CENTAURI", type: "红矮星", model: "star", labelPriority: 3,
    coordinates: [4.24, 313.94, -1.93], constellation: "半人马座", color: 0xff713d,
    fact: "质量约为太阳的八分之一",
    story: "比邻星是距离太阳最近的恒星，也是半人马座 α 三合星系统的一员。它的可见光非常微弱，肉眼无法直接看见。磁活动可引发耀斑，在短时间内显著改变其亮度。",
    observe: "特写呈现低温红矮星的橙红光球与局部磁活动。哈勃图中的亮点由望远镜成像形成，恒星本身仍未分辨成圆盘。",
    photo: "proxima.jpg", caption: "哈勃拍摄的比邻星", credit: "ESA/Hubble & NASA",
    source: "https://esahubble.org/images/potw1343a/",
  },
  {
    id: "betelgeuse", name: "参宿四", english: "BETELGEUSE", type: "红超巨星", model: "giant", labelPriority: 2,
    coordinates: [600, 199.79, -8.96], constellation: "猎户座", color: 0xff8551,
    fact: "恒星大小随波段和观测模型而异",
    story: "参宿四是猎户座肩部醒目的橙红色亮星。它已膨胀成红超巨星，巨型对流与外流物质让表面和亮度不断变化。不同方法给出的距离估计存在差异。",
    observe: "沿恒星边缘看不规则的外层光晕，表面的大块亮斑表现高温气体上涌。ALMA 图像以颜色表示毫米波辐射的强弱。",
    photo: "betelgeuse.jpg", caption: "ALMA 毫米波观测中的不均匀光球", credit: "ALMA (ESO/NAOJ/NRAO)/E. O’Gorman/P. Kervella",
    source: "https://www.eso.org/public/images/potw1726a/",
  },
  {
    id: "crab", name: "蟹状脉冲星", english: "CRAB PULSAR", type: "中子星 · 脉冲星", model: "pulsar", labelPriority: 1,
    coordinates: [6500, 184.56, -5.78], constellation: "金牛座", color: 0x98ceff,
    fact: "自转约 30 圈／秒",
    story: "公元 1054 年，中国等地的观测者记下了一颗突然出现的客星。今天的蟹状星云是那次爆发留下的遗迹，中心的中子星持续给周围星云供能。",
    observe: "特写放大了致密星体周围的高能粒子环与两极喷流，并以较慢的旋转表现脉冲星的方向性辐射。",
    photo: "crab.jpg", caption: "哈勃可见光图像中的蟹状星云超新星遗迹", credit: "NASA, ESA, J. Hester and A. Loll (ASU)",
    source: "https://esahubble.org/images/heic0515a/",
  },
  {
    id: "cygnus", name: "天鹅座 X-1", english: "CYGNUS X-1", type: "恒星级黑洞 · X 射线双星", model: "black-hole", labelPriority: 2,
    coordinates: [7240, 71.33, 3.07], constellation: "天鹅座", color: 0xffce9c,
    fact: "2021 年射电测距研究估计约 21 倍太阳质量",
    story: "天鹅座 X-1 是最早被广泛确认的恒星级黑洞系统之一。蓝超巨伴星吹出的部分恒星风被捕获并加热，使系统成为显著的 X 射线源。",
    observe: "模型聚焦黑洞附近的吸积流。资料图展示蓝超巨伴星及吸积结构在更大尺度上的关系。",
    photo: "cygnus.jpg", caption: "蓝超巨伴星向黑洞供给物质的科学示意图", credit: "NASA/CXC/M. Weiss",
    source: "https://chandra.cfa.harvard.edu/photo/2011/cygx1/",
    research: "https://pubmed.ncbi.nlm.nih.gov/33602863/",
  },
  {
    id: "orion", name: "猎户座大星云", english: "ORION NEBULA · M42", type: "发射星云 · 恒星形成区", model: "nebula", labelPriority: 1,
    coordinates: [1500, 209.01, -19.38], constellation: "猎户座", color: 0xe6a2ec,
    fact: "著名年轻星团：猎户座四边形",
    story: "猎户座剑部的亮斑是一片恒星育婴室。年轻大质量恒星的紫外辐射让周边气体发光。哈勃还在这里发现了许多包围幼年恒星的原行星盘。",
    observe: "观测图展示亮气体表面、暗尘遮挡与中心年轻恒星。三维视景以发光空腔与疏密交叠的云气表现这种空间层次。",
    photo: "orion.jpg", caption: "哈勃拼接图中的猎户座星云", credit: "NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Space Telescope Orion Treasury Project Team",
    source: "https://esahubble.org/images/heic0601a/",
  },
  {
    id: "eagle", name: "鹰状星云 · 创生之柱", english: "EAGLE NEBULA · M16", type: "星云 · 恒星形成区", model: "pillars", labelPriority: 2,
    coordinates: [6500, 16.95, .78], constellation: "巨蛇座", color: 0xd9bb97,
    fact: "柱状气体与尘埃结构延伸数光年",
    story: "创生之柱是鹰状星云中突出的致密气体与尘埃结构。附近的年轻大质量恒星正在雕刻柱体边缘。红外波段能穿过一部分尘埃，显露可见光图中被遮住的恒星。",
    observe: "三维视景突出三条高低参差的暗柱及受照亮缘。对照哈勃图可观察柱顶侵蚀与背景发光气体。",
    photo: "eagle.jpg", caption: "哈勃可见光图像中的创生之柱", credit: "NASA, ESA/Hubble and the Hubble Heritage Team",
    source: "https://esahubble.org/images/heic1501a/",
  },
  {
    id: "pleiades", name: "昴星团", english: "PLEIADES · M45", type: "疏散星团", model: "cluster", labelPriority: 3,
    coordinates: [443, 166.57, -23.53], constellation: "金牛座", color: 0xa9c8ff,
    fact: "甚长基线射电测距约 443 光年",
    story: "又称七姊妹星团，夜空中几颗聚在一起的亮星只是众多成员的一部分。星团成员源自同一片气体环境，目前仍聚集在一起。附近的尘埃反射亮星的光，形成可见的反射星云。",
    observe: "三维视景表现亮蓝白恒星与稀薄尘幕。哈勃局部观测记录了亮星 Merope 附近被照亮的尘埃细丝。",
    photo: "pleiades.jpg", caption: "哈勃观测的 Merope 附近反射星云", credit: "NASA/ESA and the Hubble Heritage Team (STScI/AURA), George Herbig and Theodore Simon (University of Hawaii)",
    source: "https://esahubble.org/images/opo0036a/",
    research: "https://science.nasa.gov/solar-system/skywatching/night-sky-network/spot-the-young-stars-of-the-hyades-and-pleiades/",
  },
  {
    id: "aldebaran", name: "毕宿五", english: "ALDEBARAN", type: "红巨星", model: "giant", labelPriority: 3,
    coordinates: [65, 180.97, -20.25], constellation: "金牛座", color: 0xffa454,
    fact: "光谱型 K5 III",
    story: "毕宿五常被称为金牛之眼。它比天空中看似挨在一起的毕星团更靠近太阳，和星团的重合来自视线投影。演化后的外层膨胀、表面温度降低，使它呈现明显的橙色。",
    observe: "特写表现红巨星的橙金光球与靠近边缘的亮度变化。卡西尼号曾利用它被土星环遮挡时的光强变化测量环粒子的分布。",
    photo: "aldebaran.jpg", caption: "卡西尼号观测土星环掩毕宿五", credit: "NASA/JPL/Space Science Institute",
    source: "https://science.nasa.gov/photojournal/flickering-aldebaran-2/",
    research: "https://simbad.cds.unistra.fr/simbad/sim-id?Ident=Aldebaran",
  },
];

function galacticPosition(origin, [lightYears, longitude, latitude]) {
  const towardCenter = new THREE.Vector3(-origin.x, 0, -origin.z).normalize();
  const east = new THREE.Vector3(-towardCenter.z, 0, towardCenter.x);
  const l = THREE.MathUtils.degToRad(longitude);
  const b = THREE.MathUtils.degToRad(latitude);
  const radius = lightYears * Math.hypot(origin.x, origin.z) / 26600;
  const position = origin.clone()
    .addScaledVector(towardCenter, radius * Math.cos(b) * Math.cos(l))
    .addScaledVector(east, radius * Math.cos(b) * Math.sin(l));
  position.y += radius * Math.sin(b);
  return position;
}
