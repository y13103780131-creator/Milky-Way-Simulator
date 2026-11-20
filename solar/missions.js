'use strict';

// Dates anchor the visual flight paths. The interpolated arcs and local orbits are illustrative.
const missionDay = (year, month, day=1) => toJulianDay(Date.UTC(year,month-1,day));
const missionPlans = [
  {id:'europaClipper', name:'欧罗巴快船号', en:'Europa Clipper', target:'europa', localDays:.42,
    route:[[2024,10,14,'earth'],[2025,3,1,'mars'],[2026,12,3,'earth'],[2030,4,11,'jupiter'],[2031,3,1,'europa']],
    description:'欧罗巴快船号研究木卫二冰壳、地下海洋及地表成分，评估那里是否具备适合生命的条件。真实任务计划于 2030 年进入木星轨道，并多次近距离飞越木卫二。模拟器在 2031 年 3 月切换到绕木卫二飞行的示意情景。',
    english:'Europa Clipper is designed to study Europa’s ice shell, subsurface ocean and surface composition to assess whether the moon could support life. The mission plans to enter Jupiter orbit in 2030 and repeatedly fly close to Europa. The simulator switches to an illustrative Europa orbit in March 2031.'},
  {id:'juice', name:'JUICE', en:'Jupiter Icy Moons Explorer', target:'ganymede', localDays:.55,
    route:[[2023,4,14,'earth'],[2024,8,20,'earth',1],[2025,8,31,'venus'],[2026,9,28,'earth'],[2029,1,17,'earth',1],[2031,7,21,'jupiter'],[2034,12,18,'ganymede']],
    description:'欧洲空间局的 JUICE 将研究木星及盖尼米德、卡利斯托和欧罗巴，比较这些冰卫星的地表、冰壳和内部海洋。任务计划最终绕盖尼米德运行。模拟器以 2031 年 7 月到达木星和 2034 年 12 月转入木卫三轨道作为演示时间锚点。',
    english:'ESA’s JUICE mission will study Jupiter and the icy moons Ganymede, Callisto and Europa, comparing their surfaces, ice shells and internal oceans. It plans to finish in orbit around Ganymede. The simulator uses July 2031 at Jupiter and December 2034 at Ganymede as demonstration milestones.'},
  {id:'psyche', name:'Psyche 灵神星探测器', en:'Psyche', target:'psycheTarget', localDays:1.4,
    route:[[2023,10,13,'earth'],[2026,5,15,'mars',1],[2029,8,1,'psycheTarget']],
    description:'Psyche 探测器将环绕小行星主带的灵神星，测绘地形和元素组成，并寻找残余磁场。数据可帮助检验灵神星是否与某个早期天体的金属核心有关。模拟器在 2029 年 8 月演示抵达并进入环绕轨道。',
    english:'Psyche will orbit the metal-rich asteroid of the same name in the main belt, mapping its topography and elemental composition and looking for a remanent magnetic field. The data will help test whether the asteroid is related to an early body’s metallic core. The simulator shows arrival and an illustrative orbit in August 2029.'},
  {id:'lucy', name:'Lucy 探测器', en:'Lucy', target:'eurybates', flyby:true,
    route:[[2021,10,16,'earth'],[2022,10,16,'earth',1],[2024,12,12,'earth',1],[2027,8,11,'eurybates'],[2027,9,14,'polymele'],[2028,4,18,'leucus'],[2028,11,11,'orus'],[2030,12,1,'earth'],[2033,3,3,'patroclus']],
    description:'Lucy 将沿途飞越多颗木星特洛伊小行星。这些天体与木星共享绕日轨道的大致范围，聚集在木星前后两侧。比较它们的颜色、形状和成分，有助于研究早期巨行星的演化。画面以 2027 年飞越欧律巴忒斯等里程碑连接成示意航线。',
    firstTrojan:missionDay(2027,8,11),
    english:'Lucy will fly by several Jupiter Trojan asteroids, which share Jupiter’s general orbit and cluster ahead of and behind the planet. Comparing their colors, shapes and composition can shed light on the evolution of the early giant planets. The displayed route connects milestones such as the 2027 Eurybates flyby.'},
  {id:'osirisApex', name:'OSIRIS-APEX', en:'OSIRIS-APEX', target:'apophis', localDays:.62,
    route:[[2023,9,24,'earth'],[2029,4,13,'earth',4],[2029,6,1,'apophis']],
    description:'OSIRIS-REx 送回贝努样本后，原探测器以 OSIRIS-APEX 的任务名继续飞往阿波菲斯。它计划在小行星 2029 年近距离掠过地球后观察其表面和自转，以研究地球引力可能带来的改变。模拟器以 2029 年 6 月演示接近阶段。',
    english:'After delivering samples from Bennu, the OSIRIS-REx spacecraft continued toward Apophis under the mission name OSIRIS-APEX. It plans to examine the asteroid’s surface and rotation after the close 2029 Earth flyby to look for possible changes caused by Earth’s gravity. The simulator uses June 2029 for the approach phase.'},
  {id:'escapadeBlue', name:'ESCAPADE 蓝', en:'ESCAPADE Blue', target:'mars', localDays:.39, phase:.65,
    route:[[2025,11,13,'earth'],[2026,11,7,'earth',1],[2027,9,7,'mars']],
    description:'蓝号是 ESCAPADE 火星双探测器之一。两艘探测器从不同位置测量粒子和磁场，以研究太阳风如何带走火星上层大气中的粒子。画面以 2027 年 9 月为蓝号进入示意火星轨道的时间。',
    english:'Blue is one of the two ESCAPADE Mars spacecraft. The pair measure particles and magnetic fields at different locations to investigate how the solar wind removes particles from Mars’s upper atmosphere. The simulator shows Blue entering an illustrative Mars orbit in September 2027.'},
  {id:'escapadeGold', name:'ESCAPADE 金', en:'ESCAPADE Gold', target:'mars', localDays:.47, phase:2.9,
    route:[[2025,11,13,'earth'],[2026,11,9,'earth',1],[2027,9,9,'mars']],
    description:'金号与蓝号携带同类仪器，可同时从另一位置采样火星附近的等离子体。对照两处测量，有助于判断变化来自太阳风随时间波动，还是来自火星附近不同区域的差异。模拟器以错开的轨道表现双星观测。',
    english:'Gold carries the same types of instruments as Blue and samples plasma near Mars from a second location at the same time. Comparing the two measurements helps distinguish changes in the solar wind over time from differences between regions near Mars. Offset orbits illustrate these paired observations.'}
];

function registerMissions(register, makeModel) {
  const group = new T.Group();
  const vertical = new T.Vector3(0,1,0);
  const lightDirection = new T.Vector3();
  scene.add(group);

  const mars = data.find(body=>body.id==='mars');
  const jupiter = data.find(body=>body.id==='jupiter');
  const europa = moons.find(moon=>moon.name==='木卫二 · 欧罗巴');
  const ganymede = moons.find(moon=>moon.name==='木卫三 · 盖尼米德');
  const orbitSamples = [];
  for (let i=0;i<=96;i++) orbitSamples.push(localMissionOffset(i/96*tau));
  const localGeometry = new T.BufferGeometry().setFromPoints(orbitSamples);

  const psyche = {au:2.92,e:.134,inc:3.10,year:1824,elements:{node:150,peri:229,mean:94,epoch:j2000}};
  const apophis = {au:.922,e:.191,inc:3.33,year:323.6,elements:{node:204,peri:126,mean:120,epoch:missionDay(2029,4,13)}};
  const targetNames = {europa:'木卫二',ganymede:'木卫三',mars:'火星',psycheTarget:'灵神星',eurybates:'欧律巴忒斯',apophis:'阿波菲斯'};
  const smallTargets = new Map();

  function locate(name,jd,out = new T.Vector3()) {
    if (name==='psycheTarget'||name==='apophis') return planetPositionAt(name==='apophis'?apophis:psyche,jd,out);
    const trojanOffset={eurybates:-60,polymele:-62,leucus:-56,orus:-58,patroclus:60}[name];
    if (trojanOffset!==undefined) return planetPositionAt(jupiter,jd,out).applyAxisAngle(vertical,-trojanOffset*radians);
    if (name==='europa'||name==='ganymede') {
      const moon = name==='europa'?europa:ganymede;
      return planetPositionAt(jupiter,jd,out).add(moonOffsetAt(moon,jd,moon.dist));
    }
    return planetPositionAt(data.find(body=>body.id===name),jd,out);
  }

  function localMissionOffset(angle,out = new T.Vector3()) {
    return out.set(Math.cos(angle),.28*Math.sin(angle),-Math.sin(angle));
  }

  function bodyRadius(plan) {
    if (plan.target==='europa') return europa.size;
    if (plan.target==='ganymede') return ganymede.size;
    if (plan.target==='mars') return mars.r;
    return smallTargets.get(plan.target).scale.x;
  }

  function cruisePosition(waypoints,jd,out) {
    for (let i=1;i<waypoints.length;i++) {
      const after = waypoints[i];
      if (jd>after.jd) continue;
      const before = waypoints[i-1];
      const t = T.MathUtils.clamp((jd-before.jd)/(after.jd-before.jd),0,1);
      const a = Math.atan2(-before.position.z,before.position.x);
      const b = Math.atan2(-after.position.z,after.position.x);
      const sweep = ((b-a)%tau+tau)%tau+after.turns*tau;
      const theta = a+sweep*t;
      const startRadius = Math.hypot(before.position.x,before.position.z);
      const endRadius = Math.hypot(after.position.x,after.position.z);
      const travelRadius = T.MathUtils.lerp(startRadius,endRadius,t)+Math.sin(Math.PI*t)*Math.min(14,Math.abs(endRadius-startRadius)*.18+5);
      return out.set(travelRadius*Math.cos(theta),T.MathUtils.lerp(before.position.y,after.position.y,t),-travelRadius*Math.sin(theta));
    }
    return out.copy(waypoints[waypoints.length-1].position);
  }

  for (const [id,color,size] of [['psycheTarget',0x999287,.69],['apophis',0x8e7e6d,.45]]) {
    const mesh = new T.Mesh(sphere,new T.MeshStandardMaterial({color,map:tex('rocky'),roughness:1}));
    mesh.scale.setScalar(size);
    mesh.visible=false;
    group.add(mesh);
    smallTargets.set(id,mesh);
  }

  const missions = missionPlans.map(plan=>{
    const phase = plan.phase||0;
    const waypoints = plan.route.map(([y,m,d,body,turns=0])=>{
      const jd=missionDay(y,m,d);
      const position=locate(body,jd);
      const planet=data.find(item=>item.id===body);
      if(planet&&body!==plan.target)position.addScaledVector(position.clone().normalize(),planet.r*1.52);
      return {jd,body,turns,position};
    });
    const arrival = plan.flyby?waypoints.find(waypoint=>waypoint.jd===plan.firstTrojan):waypoints[waypoints.length-1];
    if (!plan.flyby) arrival.position.addScaledVector(localMissionOffset(phase),bodyRadius(plan)*2.65);
    if (plan.id==='escapadeBlue'||plan.id==='escapadeGold') {
      const shift=plan.id==='escapadeBlue'?-.16:.16;
      for (const waypoint of waypoints.slice(0,-1)) waypoint.position.y+=shift;
    }
    const ring = new T.Line(localGeometry,new T.LineBasicMaterial({color:0xaccff8,transparent:true,opacity:.85}));
    ring.visible=false;
    group.add(ring);
    return register({
      ...plan,probe:true,mission:true,kind:'探测器 · 任务演示',arrival,phase,waypoints,
      distance:10,position:new T.Vector3(),focusPosition:new T.Vector3(),
      model:makeModel(plan.id),group,ring,
      distanceLabel:document.querySelector('[data-probe-distance="'+plan.id+'"]')
    });
  });

  function missionCenter(mission,jd) {
    if (mission.target==='europa') return mission.focusPosition.copy(europa.m.position);
    if (mission.target==='ganymede') return mission.focusPosition.copy(ganymede.m.position);
    if (mission.target==='mars') return mission.focusPosition.copy(mars.pivot.position);
    return locate(mission.target,jd,mission.focusPosition);
  }

  function distanceFromCenter(point) {
    const sceneDistance=point.length();
    return sceneDistance<=78?Math.max(0,(sceneDistance-18)/30):Math.pow((sceneDistance-78)/18+Math.pow(2,.66),1/.66);
  }

  function update(jd) {
    for (const mesh of smallTargets.values()) mesh.visible=false;
    for (const mission of missions) {
      const launched=jd>=mission.waypoints[0].jd;
      const arrived=jd>=mission.arrival.jd;
      const looping=arrived&&!mission.flyby;
      const targetMoon=mission.target==='europa'?europa:mission.target==='ganymede'?ganymede:null;
      const observing=window.extraCurrent===mission;
      let modelScale=1,distance=10;
      if (looping) {
        const center=missionCenter(mission,jd);
        const radius=bodyRadius(mission)*2.65;
        const angle=mission.phase+(jd-mission.arrival.jd)/mission.localDays*tau;
        localMissionOffset(angle,mission.position).multiplyScalar(radius).add(center);
        modelScale=Math.min(.76,bodyRadius(mission)*.28);
        distance=radius*3.7;
        mission.ring.position.copy(center);
        mission.ring.scale.setScalar(radius);
        if (observing&&targetMoon&&targetMoon.m.material.map!==tex(targetMoon.map)) {
          targetMoon.m.material.map=tex(targetMoon.map);
          targetMoon.m.material.needsUpdate=true;
        }
        const asteroid=smallTargets.get(mission.target);
        if (observing&&asteroid) {
          asteroid.visible=true;
          asteroid.position.copy(center);
          asteroid.rotation.y=wrapAngle((jd-j2000)*.7);
        }
      }else {
        cruisePosition(mission.waypoints,jd,mission.position);
        if (mission.flyby&&jd>mission.waypoints[mission.waypoints.length-1].jd) {
          locate('patroclus',jd,mission.position);
        }
        if(launched)applyHeliocentricEphemeris(mission.id,jd,mission.position);
        mission.focusPosition.copy(mission.position);
      }
      if (observing&&mission.looping!==looping) {
        desiredDist=distance;
        if(looping){cameraTowardSun(mission.focusPosition,.93);cameraAim.el=.46;}
      }
      mission.looping=looping;
      mission.distance=distance;
      mission.cameraMinimum=looping?bodyRadius(mission)*1.45:3;
      mission.model.position.copy(mission.position);
      mission.model.quaternion.setFromUnitVectors(vertical,lightDirection.copy(mission.position).negate().normalize());
      const localView=looping&&(targetMoon?focus===targetMoon.d&&(focusMoon===targetMoon||systemMode==='system'):mission.target==='mars'&&focus===mars&&!focusMoon);
      mission.model.scale.setScalar(modelScale*(observing||localView?1:distantProbeScale));
      mission.model.visible=launched&&(!focus||localView);
      mission.ring.visible=looping&&(observing||localView)&&document.querySelector('[data-layer="orbits"]').checked;
      const stage=!launched?'未发射':looping?'绕'+targetNames[mission.target]:arrived?'特洛伊巡访':'巡航';
      mission.stage=stage;
      mission.distanceAU=distanceFromCenter(mission.position);
      if (mission.distanceLabel.dataset.stage!==stage) {
        mission.distanceLabel.dataset.stage=stage;
        mission.distanceLabel.textContent=stage;
      }
      if (observing||window.extraSelected===mission) {
        const stageElement=$('#missionStage');
        const distanceElement=$('#probeDistance');
        const value=mission.distanceAU.toFixed(1)+' AU';
        if (stageElement&&stageElement.dataset.stage!==stage) {
          stageElement.dataset.stage=stage;
          stageElement.textContent=stage;
        }
        if (distanceElement&&distanceElement.textContent!==value) distanceElement.textContent=value;
      }
    }
  }
  return {missions,update};
}

