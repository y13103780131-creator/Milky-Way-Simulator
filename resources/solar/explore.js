'use strict';
// 太阳系距离压缩，探测器采用近现代出航段的匀速近似。
(()=>{
 const extraGroup=new T.Group();scene.add(extraGroup);window.extraRayObjects=[];window.extraCurrent=null;window.extraSelected=null;
 const objects=new Map();
 const chironBody=data.find(d=>d.id==='chiron');objects.set('chiron',{id:'chiron',name:'凯龙',en:'2060 CHIRON',kind:'半人马小天体 · 位置示意',description:chironBody.desc,english:chironBody.englishDescription,position:chironBody.pivot.position,distance:6,generated:true});
 function part(g,geo,mat,pos,rot){const m=new T.Mesh(geo,mat);m.position.set(...pos);if(rot)m.rotation.set(...rot);g.add(m);return m}

 const foil=new T.MeshPhongMaterial({color:0xc69543,emissive:0x382205,shininess:32});
 const reflector=new T.MeshPhongMaterial({color:0xe7eaeb,side:T.DoubleSide,emissive:0x333638,shininess:35});
 const alloy=new T.MeshPhongMaterial({color:0x9caab4,emissive:0x252d31,shininess:55});
 const graphite=new T.MeshPhongMaterial({color:0x343a3d,emissive:0x1b2023});
 const dishNormal=new T.Vector3(0,1,0);
 function strut(group,start,end,thickness,material){
   const axis=new T.Vector3().fromArray(end).sub(new T.Vector3().fromArray(start));
   const mesh=part(group,new T.CylinderGeometry(thickness,thickness,axis.length(),8),material,start);
   mesh.position.addScaledVector(axis,.5);
   mesh.quaternion.setFromUnitVectors(dishNormal,axis.normalize());
 }
 function antenna(group,radius,base){
   const depth=.27*radius;
   const profile=Array.from({length:25},(_,i)=>{const t=i/24;return new T.Vector2(t*radius,t*t*depth)});
   part(group,new T.LatheGeometry(profile,72),reflector,[0,base,0]);
   part(group,new T.TorusGeometry(radius,.018,8,72),alloy,[0,base+depth,0],[Math.PI/2,0,0]);
   const feed=base+depth+radius*.23;
   part(group,new T.CylinderGeometry(.08,.06,.21,16),alloy,[0,feed,0]);
   for(let i=0;i<3;i++){
     const a=i*Math.PI*2/3;
     strut(group,[Math.cos(a)*radius*.91,base+depth*.83,Math.sin(a)*radius*.91],[0,feed,0],.012,alloy);
   }
 }
 function generator(group,start,end,radius,fins){
   strut(group,start,end,radius*.71,graphite);
   const axis=new T.Vector3().fromArray(end).sub(new T.Vector3().fromArray(start));
   const along=axis.clone().normalize(), base=new T.Vector3().fromArray(start);
   const fin=new T.CylinderGeometry(radius,radius,.035,16);
   for(let i=1;i<=fins;i++){
     const p=base.clone().addScaledVector(axis,i/(fins+1));
     part(group,fin,graphite,p.toArray()).quaternion.setFromUnitVectors(dishNormal,along);
   }
 }
 function voyager(){
   const group=new T.Group();
   part(group,new T.CylinderGeometry(.63,.63,.38,10),alloy,[0,0,0]);
   part(group,new T.CylinderGeometry(.60,.60,.15,10),foil,[0,-.24,0]);
   part(group,new T.CylinderGeometry(.26,.32,.27,18),alloy,[0,.27,0]);
   antenna(group,1.32,.43);
   part(group,new T.CylinderGeometry(.18,.18,.025,32),foil,[.04,-.05,.60],[Math.PI/2,0,0]);
   strut(group,[.48,-.14,-.22],[1.39,-.21,-.73],.061,alloy);
   for(let i=0;i<3;i++){
     const x=1.23+i*.48,z=-.64-i*.25;
     generator(group,[x,-.24,z],[x+.47,-.24,z-.25],.115,8);
   }
   for(let i=0;i<9;i++){
     const a=-.49-i*.35,b=a-.35,width=.085-i*.006;
     strut(group,[a,.03,width],[b,.03,width-.006],.013,alloy);
     strut(group,[a,.03,-width],[b,.03,-width+.006],.013,alloy);
     strut(group,[a,.03,-width],[b,.03,width-.006],.010,alloy);
   }
   part(group,new T.BoxGeometry(.18,.13,.13),graphite,[-3.7,.03,0]);
   strut(group,[.21,-.16,.49],[1.15,-.29,1.45],.042,alloy);
   part(group,new T.BoxGeometry(.36,.24,.39),alloy,[1.18,-.29,1.46]);
   part(group,new T.CylinderGeometry(.13,.15,.23,16),graphite,[1.19,-.29,1.73],[Math.PI/2,0,0]);
   strut(group,[.04,-.22,-.48],[.27,-.46,-2.10],.015,alloy);
   strut(group,[.34,-.22,-.31],[1.68,-.44,-.31],.015,alloy);
   return group;
 }
 function newHorizons(){
   const group=new T.Group();
   const outline=new T.Shape();
   outline.moveTo(-.74,-.45);outline.lineTo(.35,-.55);outline.lineTo(.80,-.14);
   outline.lineTo(.69,.51);outline.lineTo(-.16,.62);outline.lineTo(-.74,-.02);outline.closePath();
   const bus=new T.ExtrudeGeometry(outline,{depth:.33,bevelEnabled:true,bevelSize:.035,bevelThickness:.034,bevelSegments:1});
   part(group,bus,foil,[0,.14,0],[Math.PI/2,0,0]);
   antenna(group,1.04,.35);
   part(group,new T.BoxGeometry(.59,.24,.27),graphite,[.20,-.05,.53]);
   part(group,new T.CylinderGeometry(.13,.15,.19,16),alloy,[.33,-.06,.72],[Math.PI/2,0,0]);
   part(group,new T.BoxGeometry(.38,.17,.25),alloy,[-.42,-.05,.43]);
   part(group,new T.CylinderGeometry(.08,.11,.16,16),reflector,[.40,.19,-.39]);
   strut(group,[-.54,-.09,-.19],[-.80,-.10,-.25],.073,alloy);
   generator(group,[-.77,-.10,-.24],[-1.70,-.12,-.48],.18,20);
   return group;
 }
 function register(o){o.label=addLabel(o.name);o.label.classList.add('structure-label','body-label');o.label.addEventListener('click',e=>{e.stopPropagation();if(window.extraCurrent===o)return;if(!focus)window.extraInspect(o.id);else if(o.mission)window.extraFocus(o)});o.label.addEventListener('dblclick',e=>{e.stopPropagation();window.extraFocus(o)});if(o.model){(o.group||extraGroup).add(o.model);o.model.traverse(m=>{if(m.isMesh){m.userData.aux=o;window.extraRayObjects.push(m)}})}objects.set(o.id,o);return o}

 const probeNote='飞行距离随模拟时间更新，轨迹为近现代出航段的匀速近似。';
 const probeEpoch=missionDay(2026,11,15);
 const kmPerAU=149597870.7, secondsPerDay=86400;
 const probeData=[
   ['voyager1','旅行者 1 号','VOYAGER 1',172.36,.88,.55,17.0,'1977 年发射的旅行者 1 号先后飞越木星和土星，近距离观测了伊俄的火山活动和泰坦的浓厚大气。2012 年，它穿过太阳风主导区域的外边界——日球层顶，开始直接测量星际介质。','Launched in 1977, Voyager 1 flew by Jupiter and Saturn, observing Io’s volcanic activity and Titan’s dense atmosphere up close. It crossed the heliopause, the outer boundary of the solar-wind-dominated region, in 2012 and began sampling interstellar space directly.'],
   ['voyager2','旅行者 2 号','VOYAGER 2',144.48,-2.0,-.35,15.4,'旅行者 2 号是唯一飞越木星、土星、天王星和海王星全部四颗巨行星的探测器。它在海王星系统拍到了崔顿上的活动喷流。2018 年，它穿过日球层顶，沿与旅行者 1 号不同的方向取样星际环境。','Voyager 2 is the only spacecraft to have flown past all four giant planets: Jupiter, Saturn, Uranus and Neptune. At Neptune it imaged active plumes on Triton. It crossed the heliopause in 2018, sampling interstellar conditions in a different direction from Voyager 1.'],
   ['horizons','新视野号','NEW HORIZONS',66.1,2.6,.1,13.7,'新视野号于 2015 年飞越冥王星和卡戎，首次近距离拍到冥王星的氮冰平原、冰山与薄霾。2019 年，它又飞越由两个相接叶瓣组成的阿罗科斯。两次飞越观测分别展示了矮行星地表和小型柯伊伯带天体的形貌。','New Horizons flew by Pluto and Charon in 2015, returning the first close views of Pluto’s nitrogen-ice plains, icy mountains and thin haze. In 2019 it flew past Arrokoth, a Kuiper Belt object made of two joined lobes. The encounters revealed the geology of a dwarf planet and the shape of a much smaller object.']
 ];
 const probes=probeData.map(([id,name,en,startAU,az,el,speedKms,description,english])=>register({
   id,name,en,kind:'探测器 · 轨迹示意',description:description+' '+probeNote,english:english+' Heliocentric distance follows the simulation clock. The fallback trajectory approximates the modern outbound leg at constant speed.',probe:true,
   startAU,speedAUPerDay:speedKms*secondsPerDay/kmPerAU,
   direction:new T.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),-Math.sin(az)*Math.cos(el)),
   position:new T.Vector3(),model:id==='horizons'?newHorizons():voyager(),distance:id==='horizons'?7.2:10,
   distanceLabel:document.querySelector('[data-probe-distance="'+id+'"]')
 }));
 const antennaDirection=new T.Vector3();
 function updateProbes(days){
   const elapsed=days-probeEpoch;
   for(const probe of probes){
     probe.distanceAU=Math.max(.01,probe.startAU+probe.speedAUPerDay*elapsed);
     probe.position.copy(probe.direction).multiplyScalar(radius(probe.distanceAU));
     const synced=applyHeliocentricEphemeris(probe.id,days,probe.position);
     if(synced)probe.distanceAU=T.MathUtils.lerp(probe.distanceAU,synced.au,synced.amount);
     probe.model.position.copy(probe.position);
     probe.model.scale.setScalar(window.extraCurrent===probe?1:distantProbeScale);
     probe.model.quaternion.setFromUnitVectors(dishNormal,antennaDirection.copy(probe.position).negate().normalize());
     const distance=probe.distanceAU.toFixed(1)+' AU';
     if(probe.distanceLabel.textContent!==distance)probe.distanceLabel.textContent=distance;
     if(window.extraCurrent===probe||window.extraSelected===probe){
       const stat=$('#probeDistance');
       if(stat&&stat.textContent!==distance)stat.textContent=distance;
     }
   }
 }
 updateProbes(toJulianDay(Date.now()));

 function missionModel(id){
   const group=new T.Group();
   const paired=id.startsWith('escapade');
   const panel=new T.MeshPhongMaterial({color:0x28376b,specular:0x7c9df0,shininess:60,side:T.DoubleSide,emissive:0x10172d});
   const busMaterial=paired?new T.MeshPhongMaterial({color:id==='escapadeBlue'?0x527bb5:0xb79944,emissive:0x1d283e}):foil;
   part(group,new T.BoxGeometry(1.05,.50,.75),busMaterial,[0,0,0]);
   part(group,new T.BoxGeometry(.75,.1,.56),alloy,[0,-.29,0]);
   antenna(group,id==='europaClipper'?.69:.52,.31);
   for(const side of [-1,1]){
     strut(group,[side*.46,0,0],[side*.86,0,0],.037,alloy);
     if(id==='lucy'){
       part(group,new T.CylinderGeometry(.89,.89,.035,12),panel,[side*1.58,0,0]);
       for(let i=0;i<12;i++){
         const a=i/12*tau;
         strut(group,[side*1.58,.021,0],[side*1.58+Math.cos(a)*.85,.021,Math.sin(a)*.85],.013,alloy);
       }
       continue;
     }
     const count=paired||id==='osirisApex'?2:5;
     for(let i=0;i<count;i++){
       const x=side*(.96+i*.39);
       part(group,new T.BoxGeometry(.38,.03,.68),alloy,[x,0,0]);
       part(group,new T.BoxGeometry(.35,.012,.63),panel,[x,.019,0]);
       if((id==='juice'||id==='psyche')&&i===2){
         for(const z of [-.66,.66, -1.04,1.04]){
           part(group,new T.BoxGeometry(.38,.026,.38),alloy,[x,0,z]);
           part(group,new T.BoxGeometry(.34,.012,.34),panel,[x,.019,z]);
         }
       }
     }
   }
   if(id==='europaClipper'){
     for(const z of [-.44,.44])strut(group,[-2.1,-.04,z],[2.1,-.04,z],.012,alloy);
   }
   if(id==='osirisApex')strut(group,[.29,-.12,.44],[.48,-.33,1.2],.052,alloy);
   part(group,new T.BoxGeometry(.22,.19,.17),graphite,[.21,.08,.48]);
   return group;
 }
 const missionControllers=registerMissions(register,missionModel);
 const dwarfDefs=[['ceres','谷神星','CERES',2.7653485,.07913825,10.58682,1680.1,1.3,0xb7a697,'谷神星是火星与木星间小行星主带最大的天体，也是内太阳系的矮行星。黎明号环绕观测时发现，奥卡托撞击坑内的醒目亮斑富含盐类，为研究地下盐水如何到达地表提供了线索。','Ceres is the largest body in the main asteroid belt between Mars and Jupiter and a dwarf planet in the inner Solar System. In orbit, Dawn found that bright deposits in Occator Crater are rich in salts, providing clues to how subsurface brines reached the surface.'],['haumea','妊神星','HAUMEA',42.961036,.197030920,28.20834127,281.59*365.25,2.6,0xd9d2c9,'妊神星自转一周约需四小时，外形显著拉长。光谱显示其表面有水冰，掩星观测还揭示了环。它的快速自转和形状为研究外太阳系天体的碰撞与演化提供了线索。模型外形为示意。','Haumea spins in about four hours and is distinctly elongated. Spectra show water ice on its surface, and a stellar occultation revealed a ring. Its rapid rotation and shape offer clues to collisions and evolution in the outer Solar System. The model’s shape is illustrative.'],['makemake','鸟神星','MAKEMAKE',45.449541,.161939389,29.0338607,306.41*365.25,4.1,0xc99a7c,'鸟神星是柯伊伯带中较亮的冰质矮行星。光谱观测发现了甲烷冰吸收特征，哈勃望远镜还发现一颗比它暗得多的卫星。鸟神星距太阳很远，研究人员主要通过望远镜观测和掩星约束它的性质。','Makemake is a bright icy dwarf planet in the Kuiper Belt. Spectra reveal methane ice, and the Hubble Space Telescope found a much fainter moon. At this distance, telescopic observations and stellar occultations are major sources of information about the dwarf planet.'],['eris','阋神星','ERIS',68.051454,.435672472,43.82168867,561.39*365.25,5.2,0xd8dad8,'阋神星沿偏心且明显倾斜的轨道绕太阳运行，通常归入离散盘。它拥有卫星迪丝诺美亚，研究人员可利用卫星的轨道估算阋神星的质量。阋神星的发现推动了关于行星定义的讨论。','Eris follows an eccentric, highly inclined path around the Sun and is generally associated with the scattered disk. Its moon Dysnomia provides a way to estimate Eris’s mass from the moon’s orbit. The discovery of Eris helped prompt debate over the definition of a planet.']];
 const generatedSurfaces=new Set(['ceres','haumea','makemake','eris']);
 const generatedNote='表面为 ImageGen 生成的科学插画，地貌为艺术示意。';
 // Approximate dwarf-planet elements. The four candidate bodies also use borrowed artistic maps.
 const candidates={
  ceres:{node:80.39320,peri:72.58981,epoch:2455400.5,mean:113.4104434},
  haumea:{node:121.825350,peri:240.976336,epoch:2460800.5,mean:221.565508},
  makemake:{node:79.259662,peri:296.951508,epoch:2460800.5,mean:168.826212},
  eris:{node:36.045998,peri:150.711797,epoch:2460800.5,mean:211.037613},
  gonggong:{node:336.84,peri:206.62,epoch:2461200.5,mean:111.66,texture:'charon-art.jpg'},
  quaoar:{node:188.78,peri:147.65,epoch:2458200.5,mean:298.00,texture:'miranda-art.jpg'},
  sedna:{node:144.23,peri:310.93,epoch:2459800.5,mean:358.40,texture:'pluto-art.jpg'},
  orcus:{node:268.39,peri:73.80,epoch:2460800.5,mean:187.22,texture:'triton-art.jpg'}
 };
 dwarfDefs.push(
 ['gonggong','共工星','225088 GONGGONG',66.87,.5043,30.90,546.8*365.25,0,0xc8998d,'共工星是外太阳系的一颗候选矮行星，运行在偏心且倾斜的轨道上，拥有卫星相柳。它在望远镜观测中呈偏红色，卫星轨道可帮助约束系统质量。模型采用重新着色的替代纹理，地貌和位置为近似示意。','Gonggong is a candidate dwarf planet on an eccentric, inclined orbit with a moon, Xiangliu. It appears reddish in telescopic observations, and its moon’s orbit helps constrain the system mass. The simulator uses a recolored substitute texture and illustrates its terrain and location approximately.'],
 ['quaoar','夸欧尔','50000 QUAOAR',43.62,.03757,7.99,288.07*365.25,0,0xc6b1a1,'夸欧尔是柯伊伯带中的候选矮行星，拥有卫星 Weywot。它从远方恒星前经过时，星光在主体遮挡前后出现短暂变暗，揭示出物质组成的环。模型采用重新着色的替代纹理，地貌和位置为近似示意。','Quaoar is a Kuiper Belt dwarf-planet candidate with a moon, Weywot. When Quaoar passed in front of distant stars, brief dips in starlight before and after the main occultations revealed rings of material. The simulator uses a recolored substitute texture and illustrates its terrain and location approximately.'],
 ['sedna','塞德娜','90377 SEDNA',521.38,.8535,11.93,11905.12*365.25,0,0xb5776e,'塞德娜的轨道极为狭长，即使在近日点也远在海王星轨道之外，绕太阳一周约需一万多年。如此遥远的轨道使它成为研究早期太阳系动力演化的线索。模型采用重新着色的替代纹理，远日点和地貌为近似示意。','Sedna follows an extremely elongated orbit. Even at perihelion it remains well beyond Neptune, and a single orbit takes more than ten thousand years. Such a distant orbit provides clues to early Solar System dynamics. The simulator uses a recolored substitute texture and illustrates the far end of the orbit and the terrain approximately.'],
 ['orcus','亡神星','90482 ORCUS',39.29,.22315,20.56,246.27*365.25,0,0xb8b5aa,'亡神星是一颗候选矮行星，像冥王星一样与海王星处于 3:2 轨道共振，即海王星绕太阳三圈时，亡神星约绕两圈。它的卫星万丝为研究这对天体的质量提供了线索。模型采用重新着色的替代纹理，地貌和位置为近似示意。','Orcus is a candidate dwarf planet. Like Pluto, it orbits in a 3:2 resonance with Neptune: it completes about two circuits for every three of Neptune’s. Its moon Vanth helps constrain the pair’s mass. The simulator uses a recolored substitute texture and illustrates its terrain and location approximately.']
 );
 const dwarfBodies=dwarfDefs.map(([id,name,en,au,e,inc,year,phase,color,description,english])=>{
   const elements=candidates[id]||null;
   const generated=generatedSurfaces.has(id);
   const texture=generated?id+'-ai-surface.jpg':elements?.texture||'rocky';
   const material=new T.MeshStandardMaterial({map:tex(texture),color:generated?0xffffff:color,roughness:1});
   if(elements&&!generated)addImaginaryRelief(material);
   const model=new T.Mesh(sphere,material);
   model.scale.set(id==='haumea'?1.7:1.1,.9,1.05);
   const d={id,name,en,au,e,inc,year,phase,elements,model,generated,description:generated?description+' '+generatedNote:description,
     english:generated?english+' The ImageGen surface is an artistic illustration.':english,
     kind:elements&&!generated?'候选矮行星 · 艺术示意':'矮行星 · 轨道示意',distance:id==='ceres'?7:12,position:new T.Vector3()};
   const samples=elementsAt(d,toJulianDay(Date.now())),points=[];
   for(let i=0;i<=256;i++)points.push(orbitPoint(samples,i/256*tau));
   d.orbit=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x978778,transparent:true,opacity:.2}));
   extraGroup.add(d.orbit);
   return register(d);
 });
 const halley=register({id:'halley',name:'哈雷彗星',en:'1P / HALLEY',kind:'周期彗星 · 轨道示意',description:'哈雷彗星约每 76 年回到内太阳系一次，其绕行方向与多数行星相反。靠近太阳时，彗核的冰升华，释放气体和尘埃形成彗发和彗尾。它上次经过近日点是在 1986 年，预计下一次在 2061 年。画面用简化模型呈现彗核和轨道。',english:'Halley’s Comet returns to the inner Solar System about every 76 years and travels opposite the direction of most planetary orbits. Near the Sun, ice sublimates and releases gas and dust, forming a coma and tails. Its last perihelion was in 1986 and its next is expected in 2061. The simulator shows a simplified nucleus and orbit.',position:new T.Vector3(),distance:14,model:new T.Mesh(new T.SphereGeometry(1,32,20),new T.MeshStandardMaterial({map:tex('rocky'),color:0x999188,roughness:1}))});halley.model.scale.set(1.35,.75,.9);
 Object.assign(halley,{year:75.32*365.25,e:.96714291,au:.58597811/(1-.96714291),inc:162.26249,
   elements:{peri:111.33249,node:58.42008,epoch:toJulianDay(Date.UTC(1986,1,9)),mean:0}});
 const halleyPoints=[], halleyElements=elementsAt(halley,j2000);
 for(let i=0;i<=400;i++)halleyPoints.push(orbitPoint(halleyElements,i/400*tau));
 halley.orbit=new T.Line(new T.BufferGeometry().setFromPoints(halleyPoints),new T.LineBasicMaterial({color:0x8cbfd5,transparent:true,opacity:.48}));
 extraGroup.add(halley.orbit);
 const sunTarget={id:'corona',name:'太阳与日冕',en:'SUN / CORONA',kind:'太阳外层大气 · 示意',description:'太阳是以氢和氦为主的 G2V 型恒星，直径约 139 万公里。核心的氢核聚变提供能量；可见光下的太阳表面称为光球，更外侧稀薄的高温大气称为日冕，太阳风从这里向外流出。模拟器的光球纹理由 ImageGen 参考 Solar Orbiter 观测制作，黑子和颗粒为艺术示意，日冕流线与日珥则经过增亮以便观察。',english:'The Sun is a G2V star about 1.39 million kilometers across, composed mainly of hydrogen and helium. Hydrogen fusion powers its core. The apparent surface in visible light is the photosphere, and the thinner, hot corona lies beyond it, feeding the solar wind. The simulator’s ImageGen photosphere uses Solar Orbiter observations as reference. Its sunspots and granules are illustrated, and its coronal streamers and prominences are brightened for visibility.',position:new T.Vector3(),distance:27};objects.set('corona',sunTarget);
 const kp=radius(40),kuiperTarget={id:'kuiper',name:'柯伊伯带',en:'KUIPER BELT',kind:'外太阳系 · 结构示意',description:'柯伊伯带是海王星轨道以外的一大片冰质小天体区域，主要分布在距太阳约 30–50 天文单位处。这里有冥王星等矮行星和阿罗科斯这样的较小天体，它们保留了太阳系早期的物质。画面中的粒子群用于展示区域的大致范围和形态。',english:'The Kuiper Belt is a broad region of small icy bodies beyond Neptune, lying mostly about 30–50 astronomical units from the Sun. It contains dwarf planets such as Pluto and smaller objects such as Arrokoth, which preserve material from the early Solar System. The particle field illustrates the belt’s general extent and shape.',position:new T.Vector3(kp*.58,0,kp*.81),distance:65};objects.set('kuiper',kuiperTarget);
 const asteroidTarget={id:'asteroid',name:'小行星带',en:'ASTEROID BELT',kind:'主带 · 结构示意',description:'小行星主带位于火星与木星轨道之间，主体约距太阳 2.1–3.3 天文单位。带内天体成分多样，有富碳、岩质和富金属的小行星，也有矮行星谷神星。实际天体彼此相距很远，模拟器放大了粒子和可见密度，便于辨认主带。',english:'The main asteroid belt lies between Mars and Jupiter, mostly about 2.1–3.3 astronomical units from the Sun. Its bodies range from carbon-rich and rocky to metal-rich, and include the dwarf planet Ceres. The real objects are widely separated. The simulator enlarges the particles and increases their apparent density to make the belt visible.',position:new T.Vector3(radius(2.7)*Math.cos(1.4),0,radius(2.7)*Math.sin(1.4)),distance:32};objects.set('asteroid',asteroidTarget);
 const solarButton=document.createElement('button');solarButton.className='planet-item catalog-special';solarButton.dataset.target='corona';solarButton.innerHTML='<span class="planet-dot" style="background:#ffcf78"></span><span class="planet-name">太阳</span><span class="planet-en">SUN</span>';document.querySelector('#planetList').prepend(solarButton);
 const beltButton=document.createElement('button');beltButton.className='planet-item catalog-special';beltButton.dataset.target='asteroid';beltButton.innerHTML='<span class="planet-dot" style="background:#c6a284"></span><span class="planet-name">小行星带</span><span class="planet-en">ASTEROID BELT</span>';document.querySelector('#planetList').appendChild(beltButton);
 for(const b of structureLabels){b.label.classList.add('body-label');b.label.addEventListener('click',e=>{e.stopPropagation();window.extraInspect(b.group===asteroidGroup?'asteroid':'kuiper')});b.label.addEventListener('dblclick',e=>{e.stopPropagation();window.extraFocus(objects.get(b.group===asteroidGroup?'asteroid':'kuiper'))})}
 function extraStats(o){if(o.mission)return '<div class="stat"><span>当前阶段</span><strong id="missionStage">'+o.stage+'</strong></div><div class="stat"><span>距离太阳</span><strong id="probeDistance">'+o.distanceAU.toFixed(1)+' AU</strong></div>';if(o.probe)return '<div class="stat"><span>距离太阳</span><strong id="probeDistance">'+o.distanceAU.toFixed(1)+' AU</strong></div>';if(o.id==='corona')return '<div class="stat"><span>恒星类型</span><strong>G2V</strong></div><div class="stat"><span>平均直径</span><strong>1,392,700 km</strong></div><div class="stat"><span>表面温度</span><strong>约 5,500°C</strong></div><div class="stat"><span>能量来源</span><strong>氢核聚变</strong></div>';if(o.id==='asteroid')return '<div class="stat"><span>距离太阳</span><strong>2.1–3.3 AU</strong></div><div class="stat"><span>代表天体</span><strong>谷神星</strong></div>';if(o.id==='kuiper')return '<div class="stat"><span>距离太阳</span><strong>30–50 AU</strong></div><div class="stat"><span>代表天体</span><strong>冥王星</strong></div>';return o.au?`<div class="stat"><span>轨道半长轴</span><strong>约 ${o.au} AU</strong></div>`:''}
 function showExtraProfile(o){
   const note=o.id==='corona'?'AI 光球贴图 · 日冕示意'
     :o.probe?'距离压缩 · 探测器模型放大'
     :o.generated?'AI 地表贴图 · 艺术示意'
     :o.elements?'艺术假想贴图 · 轨道和大小为示意':'距离压缩 · 方位与大小为示意';
   $('#detail-kicker').textContent='DEEP SPACE / '+o.kind;
   $('#detail-number').innerHTML='✦ <span>/ EXPLORE</span>';
   $('#detail-title').textContent=o.name;
   $('#detail-english').textContent=o.en;
   $('#detail-description').textContent=o.description;
   $('#stats').innerHTML=extraStats(o);
   $('#texture-note').textContent=note;
 }
 window.extraInspect=id=>{const o=objects.get(id);if(!o)return;hideFeatureInfo();selected=null;window.extraSelected=o;document.querySelectorAll('.planet-item').forEach(e=>e.classList.remove('selected'));showExtraProfile(o);$('#enter').hidden=false;syncNavigation();if(innerWidth<=940){const p=$('.details .profile-info');if(p)p.open=false;window.setSolarDetailsOpen?.(true)}};
 window.extraLanguageObjects=objects;
 window.extraDeactivate=()=>{window.extraCurrent=null;window.extraSelected=null;document.querySelectorAll('[data-target]').forEach(b=>b.classList.remove('selected'))};window.extraFocus=o=>{if(!o)return;hideFeatureInfo();if(focus)overview(true);cameraAim=null;rememberOverview();window.extraSelected=null;if(o.id==='corona'||o.id==='chiron'||o.probe||o.model?.isMesh)setPlaybackSpeed(realTimeRate);if(window.playTravelSound)window.playTravelSound();if(cgMode)chooseSurfaceMode(false);window.extraCurrent=o;focusOffset.set(0,0,0);document.querySelectorAll('[data-target]').forEach(b=>b.classList.toggle('selected',b.dataset.target===o.id));selected=null;trackedFeature=null;document.querySelectorAll('.planet-item[data-id]').forEach(e=>e.classList.remove('selected'));$('#system-controls').hidden=true;$('#enter').hidden=true;$('#header-mode').textContent=o.name+(o.probe?' · 探测器':' · 深空导航');showExtraProfile(o);desiredDist=o.distance;desiredTarget.copy(o.focusPosition||o.position);if(o.probe||o.generated)cameraTowardSun(o.position,o.probe?.93:.24);if(o.mission&&o.looping)cameraAim.el=.46;if(o.id==='corona')cameraAim={az:sun.rotation.y,el:0};featureButtons();syncNavigation();if(innerWidth<=940){window.setSolarCatalogOpen?.(false);window.setSolarDetailsOpen?.(false)}};
 const catalogTabs=[['planetsTab','planetList'],['deepTab','deepSpace'],['probesTab','probeList']];
 function setCatalogTab(activeId){
   for(const [id,panel] of catalogTabs){
     const active=id===activeId;
     $('#'+panel).hidden=!active;
     $('#'+id).classList.toggle('active',active);
     $('#'+id).setAttribute('aria-selected',String(active));
     $('#'+id).tabIndex=active?0:-1;
   }
 }
 for(const [id] of catalogTabs)$('#'+id).onclick=()=>setCatalogTab(id);
 $('.catalog-tabs').addEventListener('keydown',event=>{
   const index=catalogTabs.findIndex(([id])=>id===event.target.id);
   const last=catalogTabs.length-1;
   const next={ArrowLeft:(index+last)%(last+1),ArrowRight:(index+1)%(last+1),Home:0,End:last}[event.key];
   if(index<0||next===undefined)return;
   event.preventDefault();
   const [id]=catalogTabs[next];
   setCatalogTab(id);
   $('#'+id).focus();
 });
 setCatalogTab('planetsTab');
 document.querySelectorAll('[data-target]').forEach(button=>button.onclick=()=>window.extraFocus(objects.get(button.dataset.target)));

 window.extraStep=jd=>{
   updateProbes(jd);
   missionControllers.update(jd);
   extraGroup.visible=!focus;
   for(const d of dwarfBodies){
     planetPositionAt(d,jd,d.position);
     applyHeliocentricEphemeris(d.id,jd,d.position);
     d.model.position.copy(d.position);
     d.model.rotation.y=wrapAngle((jd-j2000)*.4);
     d.orbit.visible=orbitGroup.visible;
     d.orbit.material.opacity=window.extraSelected===d||window.extraCurrent===d?.7:.11;
   }
   planetPositionAt(halley,jd,halley.position);
   applyHeliocentricEphemeris(halley.id,jd,halley.position);
   halley.model.position.copy(halley.position);
   halley.model.rotation.y=wrapAngle(jd-j2000);
   halley.orbit.visible=orbitGroup.visible;
   halley.orbit.material.opacity=window.extraSelected===halley||window.extraCurrent===halley?.65:.16;
 };
 window.extraLabels=()=>{
   for(const o of objects.values()){
     if(!o.label)continue;
     const p=o.position.clone().project(camera);
     const x=(p.x*.5+.5)*innerWidth+10,y=(.5-p.y*.5)*innerHeight-6;
     const panel=o.probe?'#probeList':'#deepSpace';
     const localMission=o.mission&&o.model.visible&&(focus||window.extraCurrent===o&&o.looping);
     const browsing=!focus&&!window.extraCurrent&&o.model?.visible!==false&&(window.extraSelected===o||!$(panel).hidden);
     const visible=showLabels&&p.z>-1&&p.z<1&&labelFits(x,y,124,23)&&(browsing||localMission);
     o.label.style.display=visible?'block':'none';
     if(visible)o.label.style.transform='translate('+x+'px,'+y+'px)';
   }
 };
})();

