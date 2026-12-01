'use strict';
const $=s=>document.querySelector(s), T=THREE;
const realTimeRate=1000/dayMilliseconds;
const distantProbeScale=.18;
const data=[
{id:'mercury',cn:'水星',en:'MERCURY',color:0xaaa39a,au:.387,year:87.969,day:58.646,r:1.25,tilt:.034,phase:4.4,e:.2056,inc:7.0,texture:'mercury8k',mapNote:'8K 地表贴图',desc:'水星是离太阳最近的岩质行星，表面保存着密集撞击坑，也有熔岩铺成的平原。它几乎没有能储热的大气，白昼与夜晚温差很大。水星每绕太阳两周自转三圈，从一次日出到下一次约需 176 个地球日。极地永久阴影的坑底仍能保存水冰。',englishDescription:'Mercury is the innermost rocky planet. Its surface preserves dense craters as well as plains laid down by lava. With almost no atmosphere to retain heat, temperatures swing sharply between day and night. Mercury rotates three times in two orbits, making one sunrise-to-sunrise day about 176 Earth days long. Permanently shadowed polar craters can preserve water ice.',diam:'4,879 km',temp:'−180 至 430°C'},
{id:'venus',cn:'金星',en:'VENUS',color:0xe0ba80,au:.723,year:224.701,day:-243.025,r:1.8,tilt:177.36,phase:3.2,e:.0068,inc:3.39,texture:'venus4k_clouds',mapNote:'4K 云层贴图',desc:'金星和地球大小相近，厚重的二氧化碳大气却使它拥有八大行星中最热的固态表面。硫酸云阻挡可见光，麦哲伦号借助雷达绘出云下的火山、平原和高地。金星的自转缓慢且为逆行。可以切换「可见云顶」和「雷达地表」，比较两种观测看到的层次。',englishDescription:'Venus is similar in size to Earth, but its thick carbon dioxide atmosphere gives it the hottest solid surface of any planet. Sulfuric acid clouds block visible light, so Magellan mapped volcanoes, plains and highlands by radar. Venus rotates slowly in the retrograde direction. Switch between Visible cloud tops and Radar surface to compare the layers revealed by each view.',diam:'12,104 km',temp:'约 465°C'},
{id:'earth',cn:'地球',en:'EARTH',color:0x78aacf,au:1,year:365.256,day:.99727,r:1.9,tilt:23.44,phase:1.75,e:.0167,inc:0,texture:'earth_hd',mapNote:'8K 地表贴图',desc:'液态海洋覆盖地球约七成表面，板块运动持续改变海陆和山系的分布。约 23.44° 的地轴倾角使两半球轮流得到更直接的阳光，形成季节。月球和太阳的引力共同驱动潮汐。特写可切换向阳面、晨昏线和夜间面，查看模拟时刻的太阳直射点。',englishDescription:'Liquid oceans cover about 70 percent of Earth, and moving plates continually reshape continents, seafloors and mountain ranges. An axial tilt of about 23.44° gives each hemisphere more direct sunlight in turn, producing seasons. The Moon and Sun together drive tides. In close-up, switch among the illuminated side, terminator and night side to see the simulated subsolar point.',diam:'12,742 km',temp:'平均约 15°C'},
{id:'mars',cn:'火星',en:'MARS',color:0xc77d59,au:1.524,year:686.98,day:1.02596,r:1.45,tilt:25.19,phase:5.1,e:.0934,inc:1.85,texture:'mars_hd',mapNote:'8K 地表贴图',desc:'火星的红色来自表层尘土中的氧化铁。稀薄大气以二氧化碳为主，极地有水冰和随季节变化的二氧化碳霜。古河道、三角洲和沉积岩记录了曾经的液态水活动。探索时可对照奥林匹斯山、水手号峡谷和历史着陆点，也可飞临火卫一和火卫二。',englishDescription:'Iron oxides in surface dust give Mars its red color. Its thin atmosphere is mainly carbon dioxide, and its poles hold water ice and seasonal carbon dioxide frost. Old channels, deltas and sedimentary rocks record past liquid water. Compare Olympus Mons, Valles Marineris and historical landing sites, or visit Phobos and Deimos.',diam:'6,779 km',temp:'平均约 −65°C'},
{id:'jupiter',cn:'木星',en:'JUPITER',color:0xd7b394,au:5.203,year:4332.59,day:.41354,r:5.3,tilt:3.13,phase:.45,e:.0489,inc:1.3,texture:'jupiter',mapNote:'8K 云带贴图',desc:'木星是太阳系最大的行星，主要由氢和氦组成。快速自转与大气环流将云系组织成明暗相间的纬向带，大红斑是一场长期存在的反气旋。木星还有微弱的尘埃环。四颗伽利略卫星从火山活跃的伊俄到冰壳覆盖的欧罗巴，展现了同一行星系统内截然不同的地貌。',englishDescription:'Jupiter is the largest planet and consists mainly of hydrogen and helium. Rapid rotation and atmospheric circulation organize its clouds into alternating light and dark bands. The Great Red Spot is a long-lived anticyclone. Jupiter also has faint dust rings. The four Galilean moons range from volcanic Io to ice-covered Europa, showing how varied worlds around one planet can be.',diam:'139,820 km',temp:'云顶约 −110°C'},
{id:'saturn',cn:'土星',en:'SATURN',color:0xe0c49a,au:9.537,year:10759.22,day:.44401,r:4.6,tilt:26.73,phase:2.7,e:.0565,inc:2.49,texture:'saturn_hd',mapNote:'4K 云层贴图',desc:'土星是以氢和氦为主的气态巨行星，明亮主环由大量水冰颗粒组成。观察环面时可以辨认主环间的卡西尼环缝。卫星同样各具特色。恩克拉多斯的喷流为弥散的 E 环补充冰粒，泰坦的浓厚大气下则分布着液态碳氢化合物湖海。',englishDescription:'Saturn is a gas giant made mostly of hydrogen and helium. Its bright main rings contain abundant water-ice particles, and the Cassini Division separates two of the major rings. Enceladus feeds the diffuse E ring with grains from its plumes, while Titan hides lakes and seas of liquid hydrocarbons beneath a thick atmosphere.',diam:'116,460 km',temp:'云顶约 −140°C'},
{id:'uranus',cn:'天王星',en:'URANUS',color:0x9dcbd0,au:19.191,year:30688.5,day:-.71833,r:3.2,tilt:97.77,phase:4.0,e:.046,inc:.77,texture:'uranus_hd',mapNote:'4K 纹理贴图',desc:'天王星是冰巨行星，大气中的甲烷参与形成青蓝色外观。它的自转轴倾斜约 98°，极区会经历长达数十年的昼夜交替。暗弱的光环和卫星轨道大致随赤道面一起倾斜。从不同角度观察，可看到环面由狭窄的一线逐渐展开。',englishDescription:'Uranus is an ice giant whose atmospheric methane helps give it a blue-green color. Its axis tilts by about 98°, giving the polar regions decades-long stretches of daylight and darkness. Its faint rings and major moons roughly follow the tilted equatorial plane. Change the viewing angle to see the rings open out from a narrow line.',diam:'50,724 km',temp:'约 −195°C'},
{id:'neptune',cn:'海王星',en:'NEPTUNE',color:0x507ace,au:30.07,year:60182,day:.67125,r:3.1,tilt:28.32,phase:5.7,e:.009,inc:1.77,texture:'neptune_hd',mapNote:'4K 纹理贴图',desc:'海王星是最外侧的行星，绕太阳一周约需 165 个地球年。尽管接收到的日照很弱，它的大气仍有极强的风、移动的暗色风暴和高层甲烷冰云。最大的卫星崔顿沿逆行轨道运行，可能原是被海王星捕获的外太阳系天体。',englishDescription:'Neptune is the outermost planet and takes about 165 Earth years to orbit the Sun. Despite weak sunlight, its atmosphere has exceptionally strong winds, moving dark storms and high methane-ice clouds. Triton, its largest moon, orbits in the opposite direction to Neptune’s rotation and may have been captured from the outer Solar System.',diam:'49,244 km',temp:'约 −200°C'},
{id:'pluto',cn:'冥王星',en:'PLUTO',color:0xc4b1a0,au:39.48,year:90560,day:-6.387,r:1.1,tilt:122.53,phase:.9,e:.2488,inc:17.16,texture:'pluto-art',mapNote:'4K 观测图 + 局部 CG 假想细节',desc:'冥王星是柯伊伯带中的矮行星，一年约等于 248 个地球年。新视野号飞越时拍到的心形亮区叫汤博区，西部氮冰平原和周围的水冰山地形成对比。冥王星和最大的卫星卡戎绕共同质心运行，并总以大致相同的一面朝向彼此。可切换表面模式比较观测覆盖与完整 CG 示意。',englishDescription:'Pluto is a Kuiper Belt dwarf planet with a year of about 248 Earth years. New Horizons imaged its bright heart, Tombaugh Regio, where a western nitrogen-ice plain contrasts with surrounding water-ice mountains. Pluto and its largest moon Charon orbit a common center of mass and keep roughly the same faces toward each other. Use the surface modes to compare observational coverage with the imagined CG globe.',diam:'2,377 km',temp:'约 −230°C'}];
data.push({id:'chiron',cn:'凯龙（2060 Chiron）',en:'2060 CHIRON',color:0xb4a69b,au:13.7056,year:18532.8,day:.2467,r:.9,tilt:0,phase:2.0,e:.377436692,inc:6.935,elements:{node:209.305005,peri:339.256852,epoch:2460600.5,mean:204.962873},texture:'chiron-ai-surface',mapNote:'AI 地表贴图 · 艺术示意',desc:'凯龙于 1977 年被发现，是一颗半人马小天体。它沿偏心轨道绕太阳运行，内段深入土星轨道以内，外段延伸至天王星轨道附近，一周约 51 年。观测曾发现围绕它的彗发，显示它能表现出彗星活动。模拟器中的表面为艺术示意。',englishDescription:'Discovered in 1977, Chiron is a centaur on an eccentric, roughly 51-year orbit that reaches inside Saturn’s orbit and extends nearly to Uranus. Observations have detected a coma around it, evidence that it can show cometary activity. The surface in the simulator is an artistic illustration.',diam:'约 200 km',temp:'极低温'});
const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.05,10000), renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.8;$('#space').appendChild(renderer.domElement);
const loader=new T.TextureLoader(), textureCache={}; function tex(name){if(!textureCache[name]){let t=loader.load('assets/'+name+(name.includes('.')?'':'.jpg'));t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());textureCache[name]=t}return textureCache[name]}
function imaginaryTexture(seed){let h=0;for(const ch of seed)h=(h*31+ch.charCodeAt(0))>>>0;const rand=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296};const c=document.createElement('canvas');c.width=4096;c.height=2048;const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#706d69';x.fillRect(0,0,c.width,c.height);for(let i=0;i<9000;i++){let px=rand()*2048,py=rand()*1024,r=1+rand()*24,shade=Math.floor(90+rand()*95);x.fillStyle='rgba('+shade+','+Math.floor(shade*.94)+','+Math.floor(shade*.85)+',0.11)';x.beginPath();x.ellipse(px,py,r,r*(.3+rand()*.8),0,0,Math.PI*2);x.fill()}for(let i=0;i<140;i++){const px=rand()*2048,py=rand()*1024,r=3+Math.pow(rand(),2)*33;let g=x.createRadialGradient(px-r*.18,py-r*.18,0,px,py,r);g.addColorStop(0,'rgba(29,28,29,.24)');g.addColorStop(.72,'rgba(52,50,49,.15)');g.addColorStop(.88,'rgba(200,184,162,.13)');g.addColorStop(1,'rgba(20,20,20,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,Math.PI*2);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
// A subtle procedural relief is confined to poorly observed southern map regions.
// It is deliberately presented as imagined CG, not reconstructed science data.
const plutoImaginaryRelief={value:1};
function addImaginaryRelief(material){material.onBeforeCompile=shader=>{shader.uniforms.plutoImaginaryRelief=plutoImaginaryRelief;shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float plutoImaginaryRelief;
float artHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float artNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(artHash(i),artHash(i+vec2(1.,0.)),f.x),mix(artHash(i+vec2(0.,1.)),artHash(i+vec2(1.,1.)),f.x),f.y);}
`);shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
#ifdef USE_MAP
if(plutoImaginaryRelief>.5){
vec3 artEast=texture2D(map,vUv+vec2(.002,0.)).rgb;
vec3 artWest=texture2D(map,vUv-vec2(.002,0.)).rgb;
vec3 artNorth=texture2D(map,vUv+vec2(0.,.002)).rgb;
vec3 artSouth=texture2D(map,vUv-vec2(0.,.002)).rgb;
float artContrast=length(artEast-artWest)+length(artNorth-artSouth);
float artMask=max(1.0-smoothstep(0.23,0.42,vUv.y),.72*(1.0-smoothstep(.025,.14,artContrast)));
float artBroad=artNoise(vUv*vec2(65.0,33.0));
float artMid=artNoise(vUv*vec2(210.0,105.0));
float artFine=artNoise(vUv*vec2(650.0,325.0));
float artRelief=(artBroad-.5)*.32+(artMid-.5)*.27+(artFine-.5)*.15;
diffuseColor.rgb*=1.0+artMask*artRelief;
}
#endif
`)};material.needsUpdate=true}
const ambientLight=new T.AmbientLight(0x7993b2,.08),hemiLight=new T.HemisphereLight(0x8199b7,0x080b15,.06);scene.add(ambientLight,hemiLight);const sunLight=new T.PointLight(0xfff1d9,1.25,0,0);scene.add(sunLight);
const sun=new T.Mesh(new T.SphereGeometry(6,128,96),new T.MeshBasicMaterial({map:tex('sun-photosphere-ai.jpg')}));scene.add(sun);
sun.material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 solarNormal, solarView;')
    .replace('#include <project_vertex>','#include <project_vertex>\nsolarNormal=normalize(normalMatrix*normal);solarView=-mvPosition.xyz;');
  const solarSampling=[
    'vec2 uvSolar=mix(vec2(.006),vec2(.994),vUv);',
    'float edge=min(vUv.x,1.0-vUv.x);',
    'vec4 photosphere=texture2D(map,uvSolar);',
    'vec4 opposite=texture2D(map,vec2(1.0-uvSolar.x,uvSolar.y));',
    'diffuseColor*=mix(photosphere,opposite,.5*(1.0-smoothstep(0.0,.022,edge)));'
  ].join('\n');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 solarNormal, solarView;')
    .replace('#include <map_fragment>',solarSampling)
    .replace('#include <output_fragment>','float mu=max(0.0,dot(normalize(solarNormal),normalize(solarView)));\noutgoingLight*=mix(.38,1.12,pow(mu,.58));\n#include <output_fragment>');
};
const corona=new T.Group();scene.add(corona);
const sphere=new T.SphereGeometry(1,128,96), orbitGroup=new T.Group(), asteroidGroup=new T.Group(), kuiperGroup=new T.Group(), moonGroup=new T.Group(), helioGroup=new T.Group();scene.add(orbitGroup,asteroidGroup,kuiperGroup,moonGroup,helioGroup);helioGroup.visible=false;
function radius(au){return au<=2?18+30*au:78+18*(Math.pow(au,.66)-Math.pow(2,.66))}
function lineOrbit(d){
  const pts=[];
  const elements=elementsAt(d,toJulianDay(Date.now()));
  for(let i=0;i<=256;i++)pts.push(orbitPoint(elements,i/256*tau));
  d.orbit=new T.Line(new T.BufferGeometry().setFromPoints(pts),
    new T.LineBasicMaterial({color:0x889da8,transparent:true,opacity:orbitOpacity(d)}));
  orbitGroup.add(d.orbit);
}
function orbitOpacity(d){return d.id==='chiron'||d.id==='pluto'?.13:.32}
const bodies=[],labels=[];function addLabel(text){let e=document.createElement('div');e.className='label';e.textContent=text;$('#labels').appendChild(e);return e}
const solarNameLabel=addLabel('太阳');
for(const d of data){lineOrbit(d);let pivot=new T.Group();let axis=new T.Group();if(d.id!=='earth')axis.rotation.z=d.tilt*Math.PI/180;let mat=new T.MeshStandardMaterial({map:tex(d.texture),roughness:1,metalness:0});if(d.id==='pluto')addImaginaryRelief(mat);let mesh=new T.Mesh(sphere,mat);mesh.scale.setScalar(d.r);if(d.id==='chiron')mesh.scale.set(d.r*1.22,d.r*.87,d.r);axis.add(mesh);pivot.add(axis);scene.add(pivot);mesh.userData.body=d;d.pivot=pivot;d.axis=axis;d.mesh=mesh;d.label=addLabel(d.cn);bodies.push(mesh);labels.push(d);if(d.id==='earth'){const clouds=new T.Mesh(sphere,new T.MeshStandardMaterial({map:tex('celestia-earth-clouds.png'),transparent:true,opacity:.66,depthWrite:false,roughness:1}));clouds.scale.setScalar(d.r*1.012);axis.add(clouds);d.clouds=clouds}if(d.id==='saturn'){let geo=new T.RingGeometry(d.r*1.28,d.r*2.35,512,1);let pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++){let r=Math.hypot(pos.getX(i),pos.getY(i));uv.setXY(i,(r-d.r*1.28)/(d.r*1.07),.5)}let ringTex=tex('celestia-saturn-rings.png');ringTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());let ring=new T.Mesh(geo,new T.MeshStandardMaterial({map:ringTex,color:0xe0c7a7,side:T.DoubleSide,transparent:true,depthWrite:false,roughness:1}));ring.rotation.x=Math.PI/2;axis.add(ring);d.rings=ring}}
// Stylised belts: coloured depth layers and enlarged illustrative fragments aid navigation.
// Faint ring systems are artistically brightened for visibility; the axis inherits planetary tilt and size.
function addFaintPlanetRings(id){const d=data.find(x=>x.id===id),jupiter=id==='jupiter',inner=jupiter?1.25:1.45,outer=jupiter?3.12:3.95;const c=document.createElement('canvas');c.width=2048;c.height=1;const context=c.getContext('2d'),pixels=context.createImageData(c.width,1);const gaussian=(x,center,width)=>Math.exp(-.5*Math.pow((x-center)/width,2));for(let i=0;i<c.width;i++){const r=inner+(outer-inner)*i/(c.width-1);let a,red,green,blue;if(jupiter){a=.13*gaussian(r,1.55,.18)+.58*gaussian(r,1.80,.024)+.13*gaussian(r,2.25,.46);red=190;green=158;blue=133}else{a=0;for(const [center,width,strength] of [[1.64,.008,.28],[1.70,.008,.3],[1.78,.01,.38],[1.84,.01,.4],[1.93,.009,.45],[2.00,.016,.75],[2.42,.06,.11],[3.8,.10,.12]])a+=strength*gaussian(r,center,width);red=r>3.4?125:r>2.2?158:190;green=r>3.4?173:r>2.2?139:205;blue=r>3.4?210:r>2.2?139:210}const edge=Math.min(1,(r-inner)*12,(outer-r)*12);let n=i*4;pixels.data[n]=red;pixels.data[n+1]=green;pixels.data[n+2]=blue;pixels.data[n+3]=Math.round(255*Math.max(0,Math.min(1,a*edge)))}context.putImageData(pixels,0,0);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());const geo=new T.RingGeometry(d.displayRadius*inner,d.displayRadius*outer,384,1),pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,(Math.hypot(pos.getX(i),pos.getY(i))/d.displayRadius-inner)/(outer-inner),.5);const ring=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:false}));ring.rotation.x=Math.PI/2;d.axis.add(ring);d.rings=ring}
function belt(group,min,max,count,color,outer){
 const width=max-min,positions=[],colors=[],sizes=[];const base=new T.Color(color),warm=new T.Color(outer?0xe1f4ff:0xe6c6a2),cool=new T.Color(outer?0x709bc4:0x8e7c70);
 for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,t=Math.random(),r=min+t*width,thickness=outer?width*.32:width*.23,y=(Math.random()+Math.random()-1)*thickness;positions.push(Math.cos(a)*r,y,Math.sin(a)*r);const tint=base.clone().lerp(Math.random()<.5?warm:cool,Math.random()*.7);colors.push(tint.r,tint.g,tint.b);sizes.push(.75+Math.pow(Math.random(),4)*2.7)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('beltColor',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('beltSize',new T.Float32BufferAttribute(sizes,1));
 const material=new T.ShaderMaterial({uniforms:{pixelRatio:{value:Math.min(devicePixelRatio,2)}},vertexShader:`attribute vec3 beltColor;attribute float beltSize;uniform float pixelRatio;varying vec3 vColor;void main(){vColor=beltColor;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(beltSize*240.0/max(1.0,-mv.z),1.4,10.0)*pixelRatio;}`,fragmentShader:`varying vec3 vColor;void main(){float d=length(gl_PointCoord-vec2(.5));float a=1.0-smoothstep(.27,.5,d);if(a<.01)discard;gl_FragColor=vec4(vColor,a*.47);}`,transparent:true,depthWrite:false});group.add(new T.Points(geometry,material));
 // An understated haze defines the extent without forming an opaque wall.
 const ring=new T.RingGeometry(min,max,256,1);const pos=ring.attributes.position,uv=ring.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,(Math.hypot(pos.getX(i),pos.getY(i))-min)/width,0);const haze=new T.Mesh(ring,new T.ShaderMaterial({uniforms:{tint:{value:base},opacity:{value:outer?.075:.09}},vertexShader:`varying float vRadius;void main(){vRadius=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 tint;uniform float opacity;varying float vRadius;void main(){float edge=smoothstep(0.,.12,vRadius)*(1.-smoothstep(.88,1.,vRadius));float bands=.75+.25*sin(vRadius*31.);gl_FragColor=vec4(tint,opacity*edge*bands);}`,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));haze.rotation.x=-Math.PI/2;group.add(haze);
 // A limited number of three-dimensional fragments remain visible when flying through.
 const rockGeo=new T.IcosahedronGeometry(1,0),rockMat=new T.MeshBasicMaterial({color:outer?0xa8c8d9:0xb9a48a});const rockCount=outer?700:550,rocks=new T.InstancedMesh(rockGeo,rockMat,rockCount),dummy=new T.Object3D();for(let i=0;i<rockCount;i++){const a=Math.random()*Math.PI*2,r=min+Math.random()*width,k=.06+Math.pow(Math.random(),3)*(outer?.42:.32);dummy.position.set(Math.cos(a)*r,(Math.random()+Math.random()-1)*width*(outer?.32:.23),Math.sin(a)*r);dummy.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);dummy.scale.set(k*(.8+Math.random()*.8),k*(.6+Math.random()*.5),k*(.7+Math.random()*.8));dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix)}rocks.instanceMatrix.needsUpdate=true;group.add(rocks)
}
belt(asteroidGroup,radius(2.1),radius(3.3),6500,0xd3af8a,false);belt(kuiperGroup,radius(31),radius(50),10000,0x8db9d7,true);
const helio=new T.Mesh(new T.SphereGeometry(radius(80),48,32),new T.MeshBasicMaterial({color:0x78cce3,wireframe:true,transparent:true,opacity:.16,depthWrite:false}));helio.scale.set(1.3,.8,1);helioGroup.add(helio);const helioShell=new T.Mesh(new T.SphereGeometry(radius(80),64,40),new T.ShaderMaterial({uniforms:{},vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying vec3 vN;varying vec3 vV;void main(){float rim=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.0);gl_FragColor=vec4(.22,.67,.85,.035+rim*.22);}`,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));helioShell.scale.copy(helio.scale);helioGroup.add(helioShell);
let starPos=[];for(let i=0;i<4500;i++){let v=new T.Vector3().randomDirection().multiplyScalar(1000+Math.random()*1500);starPos.push(v.x,v.y,v.z)}const starField=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(starPos,3)),new T.PointsMaterial({color:0xb5c7d8,size:1.25,transparent:true,opacity:.8,sizeAttenuation:false}));scene.add(starField);
const moonSpecs=[
['earth','月球','celestia-moon.jpg',3.5,27.32,.48],
['mars','火卫一','celestia-phobos.jpg',2.4,.319,.15],['mars','火卫二','celestia-deimos.jpg',3.1,1.263,.12],
['jupiter','木卫一 · 伊俄','celestia-io-opaque.png',7.4,1.769,.42],['jupiter','木卫二 · 欧罗巴','celestia-europa.jpg',9.2,3.551,.38],['jupiter','木卫三 · 盖尼米德','celestia-ganymede.jpg',11.1,7.155,.58],['jupiter','木卫四 · 卡利斯托','celestia-callisto.jpg',13.4,16.689,.52],
['saturn','土卫二 · 恩克拉多斯','celestia-enceladus.jpg',11.9,1.370,.25],['saturn','土卫三 · 特提斯','celestia-tethys.jpg',13,1.888,.29],['saturn','土卫四 · 狄俄涅','celestia-dione.jpg',14.1,2.737,.31],['saturn','土卫五 · 瑞亚','celestia-rhea.jpg',15.3,4.518,.38],['saturn','土卫六 · 泰坦','celestia-titan-opaque.png',17.2,15.945,.57],
['uranus','天卫五 · 米兰达','miranda-art.jpg',5.6,1.413,.2],['uranus','天卫一 · 艾瑞尔','ariel-art.jpg',6.5,2.52,.3],['uranus','天卫二 · 翁布里尔','uranus-umbriel-ai-2k.png',7.4,4.144,.3],['uranus','天卫三 · 泰坦妮娅','uranus-titania-ai-2k.png',8.5,8.706,.38],['uranus','天卫四 · 奥伯龙','uranus-oberon-ai-2k.png',9.7,13.463,.36],
['neptune','海卫一 · 崔顿','triton-art.jpg',7,-5.877,.4],['pluto','卡戎','charon-art.jpg',2.8,6.387,.45]];
const moonDescriptions={
  '月球':['月球与地球潮汐锁定，从地球大致看到同一半球。正面的深色月海是古老撞击盆地被玄武岩熔岩填充后的平原，浅色高地保留着更多撞击坑。六个阿波罗登月标签分布在正面，可对照各任务探索的月海、高地与山谷。','The Moon is tidally locked to Earth, so we see roughly the same hemisphere. Dark maria are plains where basaltic lava filled old impact basins. Lighter highlands preserve more craters. The six Apollo markers on the near side show which plains, highlands and valleys each mission explored.'],
  '火卫一':['火卫一是火星两颗小卫星中较大且更靠内的一颗，约 7.7 小时就绕火星一周。它外形不规则，表面最醒目的地标之一是斯蒂克尼撞击坑。潮汐相互作用使它缓慢向火星靠近。','Phobos is the larger and inner of Mars’s two small moons. It circles Mars in about 7.7 hours. Its outline is irregular, and Stickney Crater is one of its clearest landmarks. Tidal interactions are slowly drawing it inward.'],
  '火卫二':['火卫二比火卫一小，轨道也离火星更远，绕行一周约需 30 小时。它表面的松散细粒覆盖了部分撞击坑，使许多地貌轮廓显得柔和。两颗火星卫星的起源仍有不同解释。','Deimos is smaller than Phobos and orbits farther out, taking about 30 hours to circle Mars. Loose material partly fills some craters, softening their outlines. Several explanations remain possible for the origin of the two Martian moons.'],
  '木卫一 · 伊俄':['木星引力不断拉伸伊俄，而它与欧罗巴和盖尼米德的轨道共振帮助维持这种潮汐变形。产生的热量驱动强烈火山活动，熔岩和含硫物质不断重塑地表。洛基火山口是可在红外观测中追踪的活跃地标。','Jupiter’s gravity repeatedly flexes Io, and orbital resonances with Europa and Ganymede help sustain the flexing. The heat drives intense volcanism, and lava and sulfur-bearing deposits continually reshape the surface. Loki Patera is an active landmark that can be tracked in infrared.'],
  '木卫二 · 欧罗巴':['欧罗巴覆有水冰，冰面交错的裂纹和较少的撞击坑显示其地表曾被改造。磁场观测支持冰壳下存在导电的咸水海洋。研究人员关注海洋、冰壳和岩石内部之间是否交换物质，以及这种环境是否适合生命生存。','Europa’s water-ice surface has crossing fractures and relatively few impact craters, signs that the surface has been reshaped. Magnetic measurements support the presence of a conductive salty ocean beneath the ice. Scientists study possible exchanges among the ocean, ice and rocky interior and whether the resulting environment could support life.'],
  '木卫三 · 盖尼米德':['盖尼米德是太阳系最大的天然卫星，直径比水星还大。它有自身产生的磁场，观测也支持冰层深处存在咸水海洋。地表上古老的暗区与较亮、布满沟槽的地带相间，记录了撞击和地壳变形。','Ganymede is the largest natural satellite in the Solar System and is wider than Mercury. It generates its own magnetic field, and observations support a salty ocean deep beneath its ice. Ancient dark regions alternate with brighter grooved terrain, recording impacts and crustal deformation.'],
  '木卫四 · 卡利斯托':['卡利斯托位于四颗伽利略卫星的最外侧。冰与岩石混合的表层密布撞击坑，瓦尔哈拉的同心环尤其醒目。磁场数据提示其内部可能还有液态水层，古老表面和内部结构可以提供不同阶段的历史线索。','Callisto is the outermost Galilean moon. Its ice-and-rock surface is densely cratered, and the concentric rings of Valhalla are a prominent landmark. Magnetic data suggest a possible liquid layer inside. The ancient surface and the interior provide clues to different stages of the moon’s history.'],
  '土卫二 · 恩克拉多斯':['恩克拉多斯南极冰壳上的「虎纹」裂隙喷出水汽和冰粒。卡西尼号飞过羽流并测到盐类和有机物，这些物质为研究全球性地下海洋提供了线索。逸出的部分冰粒还会补给土星 E 环。','Tiger-stripe fractures in Enceladus’s south polar shell vent water vapor and ice grains. Cassini sampled the plumes and detected salts and organic compounds, providing clues to a global subsurface ocean. Some escaping ice grains also feed Saturn’s E ring.'],
  '土卫三 · 特提斯':['特提斯密度较低，主要由水冰组成。奥德修斯撞击坑占据了地表很大一部分，伊萨卡峡谷则是一条横跨远距离的裂谷。两处标记可用来比较撞击形成的圆形盆地和冰壳断裂留下的长条地形。','Low-density Tethys is composed mostly of water ice. Odysseus Crater spans a large part of its surface, while Ithaca Chasma is a long rift. Visit both markers to compare a rounded impact basin with the elongated terrain left by fractures in the ice.'],
  '土卫四 · 狄俄涅':['狄俄涅以水冰为主，也含有较重的岩石成分。卡西尼号的近照显示，一些早期影像中的明亮细纹其实是冰壳断裂露出的陡崖。周边密布撞击坑，可同时观察撞击和地壳变形留下的地貌。','Dione is made largely of water ice with a significant rocky component. Cassini close-ups revealed that bright wisps seen in earlier images were steep scarps exposed where the icy crust fractured. Nearby craters preserve the signatures of impacts alongside tectonic deformation.'],
  '土卫五 · 瑞亚':['瑞亚是土星第二大的卫星，由水冰和岩石组成。表面普遍受到撞击改造，较大盆地上又叠加了较小的撞击坑。蒂拉瓦盆地提供了一个对照这些不同尺度地貌的观察点。','Rhea is Saturn’s second-largest moon and contains water ice and rock. Impacts have shaped much of its surface, with smaller craters superimposed on larger basins. Tirawa Basin offers a place to compare features at different scales.'],
  '土卫六 · 泰坦':['泰坦拥有浓厚的氮气大气，甲烷在低温下可凝结并形成降水，参与补给地表的湖海。雷达穿透霾层后绘出了极区水系般的岸线和低纬沙丘，惠更斯号则从大气内部和地面传回图像。模拟器的雷达风格由现有贴图处理生成。','Titan has a dense nitrogen atmosphere. At low temperatures methane can condense and fall as rain, helping feed lakes and seas. Radar penetrated the haze to map polar shorelines and low-latitude dunes, while Huygens sent images from within the atmosphere and from the surface. The simulator’s radar style is generated from its existing texture.'],
  '天卫五 · 米兰达':['旅行者 2 号拍到米兰达地表由古老撞击地形、大片条纹状的冠状地貌和高断崖拼接而成。维罗纳断崖是其中醒目的地标。冰壳经历过怎样的内部加热和变形，仍是研究这些地貌时的问题。','Voyager 2 found a patchwork of old cratered terrain, broad striped coronae and towering cliffs on Miranda. Verona Rupes is a prominent landmark. How the icy crust was heated and deformed remains a question raised by these landforms.'],
  '天卫一 · 艾瑞尔':['艾瑞尔的表面有撞击坑，也有切过旧地形的宽谷和断崖。部分区域的撞击坑较少，说明地表曾被较晚的地质过程改造。卡奇纳峡谷群可作为观察冰壳伸展与断裂的地标。','Ariel has impact craters as well as broad valleys and scarps that cut across older terrain. Areas with fewer craters suggest later resurfacing. Kachina Chasmata is a landmark for examining how the icy crust stretched and fractured.'],
  '天卫二 · 翁布里尔':['翁布里尔的地表较暗，旅行者 2 号所拍到的大部分区域密布撞击坑。温达撞击坑里的亮环是少数显著的亮色地貌。模拟器以艺术化贴图呈现全球外观。','Umbriel is dark, and much of the terrain imaged by Voyager 2 is heavily cratered. The bright ring inside Wunda Crater is one of its few striking bright features. The simulator uses an artistic texture for the global view.'],
  '天卫三 · 泰坦妮娅':['泰坦妮娅是天王星最大的卫星，地表可见大量撞击坑和断裂形成的长峡谷。墨西拿峡谷群穿过更古老的地形，说明冰壳后来经历了伸展。全局贴图含艺术化补充。','Titania is Uranus’s largest moon, with abundant impact craters and long fault valleys. Messina Chasmata cuts across older terrain, indicating later extension of the icy crust. The global texture includes artistic reconstruction.'],
  '天卫四 · 奥伯龙':['奥伯龙是天王星五颗主要卫星中轨道最远的一颗。古老地表保留了很多撞击坑，一些坑底存在较暗物质，哈姆雷特撞击坑就是一例。全局贴图含艺术化补充。','Oberon is the outermost of Uranus’s five major moons. Numerous craters remain on its ancient surface, and some have dark material on their floors, as seen at Hamlet Crater. The global texture includes artistic reconstruction.'],
  '海卫一 · 崔顿':['崔顿沿着与海王星自转相反的方向公转，这支持它可能曾是被捕获的外太阳系天体。旅行者 2 号拍到氮冰覆盖的地面和卷带暗色物质的活动喷流。冰面上还能看到凹凸起伏的「香瓜皮地形」。','Triton orbits opposite Neptune’s spin, supporting the idea that it was captured from the outer Solar System. Voyager 2 saw nitrogen ice on its surface and active plumes carrying dark material. Its icy landscape also includes the unusual pitted and ridged cantaloupe terrain.'],
  '卡戎':['卡戎的直径约为冥王星的一半，两者围绕位于冥王星表面之外的共同质心运行，并彼此潮汐锁定。新视野号拍到长峡谷、南部平原和偏红的北极帽。可用阿尔戈峡谷与多萝西撞击坑对照断裂和撞击留下的地貌。','Charon is about half Pluto’s diameter. The pair orbit a common center of mass outside Pluto’s surface and are mutually tidally locked. New Horizons imaged long canyons, southern plains and a reddish north polar cap. Compare Argo Chasma with Dorothy Crater to see features left by faulting and impact.']
};
const moonCGNote=' 当前使用艺术化 CG 假想贴图。';
// 经纬度仅用于贴图近似定位；动态云系与部分历史地图的经度并非实时位置。
const featureSpecs=[
['mercury','卡洛里盆地',31.6,162,'约 1,500 公里宽的卡洛里盆地由一次大型撞击形成。信使号拍摄到盆地内部的平原和从中心附近向外辐射的槽沟。观察时可以沿盆地边缘辨认环形山地，再比较内外地形。','Caloris Basin','An enormous impact excavated the roughly 1,500-kilometer-wide Caloris Basin. MESSENGER imaged plains inside it and troughs radiating from near its center. Trace the mountainous rim to compare the terrain inside and outside the basin.',null,'caloris'],
['venus','麦克斯韦山脉',65,3,'麦克斯韦山脉位于北半球的伊什塔尔高地，包含金星最高峰。厚云挡住了可见光下的地表，切换到「雷达地表」可观察高地轮廓。雷达图的明暗还会受地表粗糙度与反射特性影响。','Maxwell Montes','Maxwell Montes rises above Ishtar Terra in the northern hemisphere and contains Venus’s highest peak. Thick clouds hide the terrain in visible light. Switch to Radar surface to see the outline of the highlands. Radar brightness also depends on surface roughness and reflectivity.'],
['earth','喜马拉雅山脉',28,87,'印度板块与欧亚板块碰撞，使地壳挤压增厚，抬升出喜马拉雅山脉。珠穆朗玛峰位于其中。高山冰雪和季风降水补给周边河流，山脉两侧的地形和气候差异明显。','Himalayas','The collision of the Indian and Eurasian plates thickened and uplifted Earth’s crust, raising the Himalayas, including Mount Everest. Mountain snow, ice and monsoon rains feed nearby rivers. Terrain and climate differ sharply across the range.',null,'earth-himalayas'],
['earth','亚马孙盆地',-3,-60,'亚马孙河及其支流将安第斯山脉东侧的水汇入大西洋。广阔的热带雨林通过蒸腾向大气输送水汽，帮助补给区域降水。雨季河水上涨，部分低地森林会周期性被淹没。','Amazon Basin','The Amazon River and its tributaries drain land east of the Andes into the Atlantic. The vast rainforest releases water vapor through transpiration, helping sustain regional rainfall. Rising rivers periodically flood parts of the lowland forest.',null,'earth-amazon'],
['mars','奥林匹斯山',18.65,-133.8,'熔岩多次流出并向外铺展，堆成了这座坡度平缓、基底宽广的盾状火山。山顶有多座火山口塌陷形成的重叠破火山口，山体外围还有显著的陡崖。','Olympus Mons','Repeated lava flows built Olympus Mons into a broad, gently sloping shield volcano. Its summit contains overlapping collapse calderas, and a prominent escarpment surrounds much of its base.',null,'olympus-mons'],
['mars','水手号峡谷',-14,-60,'这片峡谷系统在火星赤道附近延伸约 4,000 公里。地壳拉张与断裂形成了深谷，之后的滑坡和侵蚀继续改变谷壁。部分谷底和谷壁露出层状沉积，为研究火星环境变化提供线索。','Valles Marineris','Valles Marineris stretches about 4,000 kilometers near the Martian equator. Crustal stretching and faulting opened deep valleys, and landslides and erosion reshaped the walls. Layered deposits offer clues to changes in Mars’s environment.',null,'valles-marineris'],
['jupiter','大红斑',-19,-48,'木星南半球的大红斑是一场长期存在的巨大反气旋。飞船和望远镜观测表明，它的大小、颜色和形状会变化。标记对应贴图中的风暴位置，其经度会随时间漂移。','Great Red Spot','The Great Red Spot is a long-lived anticyclone in Jupiter’s southern hemisphere. Spacecraft and telescopes show that its size, shape and color change. The marker identifies the storm on the texture. Its actual longitude drifts over time.',null,'great-red-spot'],
['jupiter','北赤道带',15,20,'北赤道带是木星赤道以北的一条深色云带，与附近的亮区形成对比。沿纬线吹拂的急流将不同云带分隔开来，边缘常出现波纹和旋涡。标记指向云带的近似纬度。','North Equatorial Belt','The North Equatorial Belt is a dark band north of Jupiter’s equator, contrasting with brighter neighboring zones. Jet streams running along latitude lines separate the bands, and waves and eddies often form near their edges. The marker indicates an approximate latitude.'],
['saturn','北极六边形',77,0,'土星北极周围的高速急流呈六边形轮廓，包围着中心的极地气旋。旅行者号率先拍到这一结构，卡西尼号随后取得更清晰的观测。标记指向极区，贴图中的可见程度取决于素材。','North Polar Hexagon','A fast jet forms a hexagonal outline around Saturn’s north pole, enclosing a central polar cyclone. Voyager first imaged the structure, and Cassini later observed it in more detail. The marker points to the polar region, and visibility depends on the texture.',null,'saturn-hexagon'],
['uranus','北极区域',78,0,'天王星的自转轴几乎躺在轨道平面内，北极会经历持续多年的白昼和黑夜。近红外观测可见北极上空的亮帽和云层结构。标记指向极区的近似位置。','North Polar Region','Uranus’s spin axis lies nearly in its orbital plane, so its north pole experiences years of daylight and darkness. Near-infrared observations reveal a bright polar cap and cloud structures. The marker points to the approximate polar region.'],
['neptune','南极区域',-80,0,'标记指向海王星南极附近的大气。在红外波段，观测可辨认极区的温度差异和云层变化。海王星的可见外观由大气塑造，画面上的位置为极区示意。','South Polar Region','The marker points to the atmosphere near Neptune’s south pole. Infrared observations can reveal temperature differences and changes in polar clouds. The planet’s visible appearance is shaped by its atmosphere, and the marker is illustrative.'],
['pluto','斯普特尼克平原',19.51,178.69,'这片氮冰覆盖的盆地构成冥王星心形亮区的西半部。新视野号拍到了多边形地块，科学家将它们解释为氮冰在漫长时间尺度上缓慢对流的迹象。平原边缘还有高地冰川向盆地汇入。','Sputnik Planitia','This nitrogen-ice basin forms the western half of Pluto’s bright heart. New Horizons imaged polygonal cells thought to reflect slow convection in the nitrogen ice. Glaciers also flow into the basin from the surrounding uplands.',[5,-6],'sputnik-planitia']
];
const structureLabels=[{name:'小行星带 · MAIN BELT',r:radius(2.7),a:1.4,group:asteroidGroup},{name:'柯伊伯带 · KUIPER BELT',r:radius(39),a:3.96,group:kuiperGroup}].map(x=>({...x,label:addLabel(x.name)}));for(const x of structureLabels)x.label.classList.add('structure-label','belt-label',x.group===kuiperGroup?'belt-label-ice':'belt-label-rock');const moonOrbits=new T.Group();scene.add(moonOrbits);
const moons=moonSpecs.map(([parent,name,map,dist,period,size],i)=>{let d=data.find(x=>x.id===parent),m=new T.Mesh(sphere,new T.MeshStandardMaterial({map:map==='rocky'?imaginaryTexture(name):tex('rocky'),roughness:1}));m.scale.setScalar(size);m.userData.satellite=true;if(map.includes('-art'))addImaginaryRelief(m.material);moonGroup.add(m);let points=[];for(let j=0;j<=128;j++){let a=j/128*Math.PI*2;points.push(new T.Vector3(Math.cos(a)*dist,Math.sin(a)*dist*.08,-Math.sin(a)*dist))}let line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x92a9ab,transparent:true,opacity:.32}));moonOrbits.add(line);let label=addLabel(name);label.classList.add('moon-label');return {d,m,name,dist,period,size,phase:i*1.8,line,label,map}});
const systemLight=new T.DirectionalLight(0xffecd1,.6);systemLight.position.set(3,5,8);scene.add(systemLight);systemLight.visible=false;
let selected=null,focus=null, target=new T.Vector3(), desiredTarget=new T.Vector3(), spherical={az:.75,el:.58,dist:320},desiredDist=320,drag=null,pointers=new Map(),lastPinch=0,speed=realTimeRate,playing=true,simDays=0,lastTime=performance.now(),showLabels=true;let epoch=Date.now();let focusMoon=null, focusOffset=new T.Vector3(), systemMode='surface', showFeatures=false, trackedFeature=null, cgMode=false, cgTarget=null,cameraAim=null;let lightingMode='contrast';
let overviewView=null, hoveredBody=null;
const cameraKeys=new Set(), movementCodes=new Set(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight']);
const travelForward=new T.Vector3(), travelRight=new T.Vector3(), travelOffset=new T.Vector3(), lookOffset=new T.Vector3();
function isOverviewCamera(){return !focus&&!window.extraCurrent}
function cameraCanTravel(){
  return isOverviewCamera()&&!document.querySelector('.modal:not([hidden]),.popover:not([hidden])')
    &&!document.activeElement?.closest('input,select,textarea,[contenteditable]');
}
function moveOverviewCamera(seconds){
  if(!cameraKeys.size||!cameraCanTravel())return;
  const forward=Number(cameraKeys.has('KeyW'))-Number(cameraKeys.has('KeyS'));
  const sideways=Number(cameraKeys.has('KeyD'))-Number(cameraKeys.has('KeyA'));
  const rise=Number(cameraKeys.has('Space'));
  if(!forward&&!sideways&&!rise)return;
  cameraAim=null;
  camera.getWorldDirection(travelForward);
  travelRight.setFromMatrixColumn(camera.matrixWorld,0);
  travelOffset.copy(travelForward).multiplyScalar(forward).addScaledVector(travelRight,sideways);
  travelOffset.y+=rise;
  travelOffset.normalize();
  const boost=cameraKeys.has('ShiftLeft')||cameraKeys.has('ShiftRight')?3:1;
  travelOffset.multiplyScalar(Math.min(seconds,.1)*T.MathUtils.clamp(spherical.dist*.42,4,180)*boost);
  desiredTarget.add(travelOffset).clampLength(0,5000);
}

function lookAroundOverview(dx,dy){
  spherical.az-=dx*.004;
  spherical.el=T.MathUtils.clamp(spherical.el+dy*.004,-1.52,1.52);
  const horizontal=Math.cos(spherical.el)*spherical.dist;
  lookOffset.set(horizontal*Math.sin(spherical.az),spherical.dist*Math.sin(spherical.el),horizontal*Math.cos(spherical.az));
  // Rotate the view about the camera instead of orbiting the current target.
  lookOffset.negate().add(camera.position).sub(target);
  target.add(lookOffset);
  desiredTarget.add(lookOffset);
}

function usesPlutoOrbitFrame(){
  return focus?.id==='pluto'&&!focusMoon&&systemMode==='surface';
}

const plutoOrbitDirection=new T.Vector3(), inversePlutoAxis=new T.Quaternion();
function rotateSurfaceCamera(dx,dy){
  if(!usesPlutoOrbitFrame()){
    spherical.az-=dx*.006;
    spherical.el=T.MathUtils.clamp(spherical.el+dy*.006,-1.52,1.52);
    return;
  }

  // Orbit and clamp around the same north axis that keeps Pluto upright on screen.
  const axis=focus.axis.quaternion;
  const horizontal=Math.cos(spherical.el);
  const local=plutoOrbitDirection.set(horizontal*Math.sin(spherical.az),Math.sin(spherical.el),horizontal*Math.cos(spherical.az))
    .applyQuaternion(inversePlutoAxis.copy(axis).invert());
  const az=Math.atan2(local.x,local.z)-dx*.006;
  const el=T.MathUtils.clamp(Math.atan2(local.y,Math.hypot(local.x,local.z))+dy*.006,-1.52,1.52);
  const radius=Math.cos(el);
  local.set(radius*Math.sin(az),Math.sin(el),radius*Math.cos(az)).applyQuaternion(axis);
  spherical.az=Math.atan2(local.x,local.z);
  spherical.el=Math.atan2(local.y,Math.hypot(local.x,local.z));
}

function rememberOverview(){
  if(!focus&&!window.extraCurrent&&!overviewView){
    overviewView={target:desiredTarget.clone(),dist:desiredDist,az:spherical.az,el:spherical.el};
  }
}
function syncNavigation(){
  const observing=!!(focus||window.extraCurrent);
  $('#overview').hidden=!observing;
  $('#freeCameraHint').hidden=observing;
  if(observing)cameraKeys.clear();
  $('#slowObserve').hidden=!observing;
  $('#backToPlanet').hidden=!focusMoon;
  $('#locationList').hidden=!focus&&window.extraCurrent?.id!=='corona'&&!features.some(featureInCurrentView);
  $('#orbitSpacing').hidden=systemMode!=='system'||!focus;
  $('.details').classList.toggle('overview-summary',!observing&&!selected&&!window.extraSelected);
}
const closeUpRadiusScale={saturn:2.35,uranus:1.65};
function surfaceDistance(body,extent=body.r*(closeUpRadiusScale[body.id]??1)){
  const scale=Math.min(1,innerWidth/1200,innerHeight/670);
  return extent*(body.id==='saturn'?3.4:4.2)/scale;
}
const titanMoon=moons.find(m=>m.name==='土卫六 · 泰坦');
const titanRadarUniform={value:0};
titanMoon.m.material.onBeforeCompile=shader=>{shader.uniforms.titanRadarStyle=titanRadarUniform;shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float titanRadarStyle;');shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat titanGray=dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)); float titanContrast=clamp((titanGray-0.20)*2.2+0.25,0.0,1.0); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(titanContrast),titanRadarStyle);')};titanMoon.m.material.needsUpdate=true;
function updateTitanStyle(on){titanRadarUniform.value=on?1:0;$('#titanOriginal').classList.toggle('active',!on);$('#titanRadar').classList.toggle('active',on);if(focusMoon===titanMoon)$('#texture-note').textContent=on?'雷达风格示意 · 非雷达观测':'4K 卫星贴图'}
$('#titanOriginal').onclick=()=>updateTitanStyle(false);$('#titanRadar').onclick=()=>updateTitanStyle(true);
// The Sun's six-unit radius is the common reference; distances remain illustrative.
let realSizeMode=false;
const bodyDiameters={mercury:4879,venus:12104,earth:12742,mars:6779,jupiter:139820,saturn:116460,uranus:50724,neptune:49244,pluto:2377,chiron:200};
const moonDiameters={'月球':3474.8,'火卫一':22.5,'火卫二':12.4,'木卫一 · 伊俄':3643,'木卫二 · 欧罗巴':3122,'木卫三 · 盖尼米德':5268,'木卫四 · 卡利斯托':4821,'土卫二 · 恩克拉多斯':504,'土卫三 · 特提斯':1062,'土卫四 · 狄俄涅':1123,'土卫五 · 瑞亚':1528,'土卫六 · 泰坦':5150,'天卫五 · 米兰达':472,'天卫一 · 艾瑞尔':1158,'天卫二 · 翁布里尔':1169,'天卫三 · 泰坦妮娅':1578,'天卫四 · 奥伯龙':1523,'海卫一 · 崔顿':2707,'卡戎':1212};
// Mean orbital semimajor axes in kilometres; system views use a planet-relative scale.
const moonOrbitKm={'月球':384400,'火卫一':9376,'火卫二':23463,'木卫一 · 伊俄':421700,'木卫二 · 欧罗巴':671100,'木卫三 · 盖尼米德':1070400,'木卫四 · 卡利斯托':1882700,'土卫二 · 恩克拉多斯':238020,'土卫三 · 特提斯':294660,'土卫四 · 狄俄涅':377400,'土卫五 · 瑞亚':527040,'土卫六 · 泰坦':1221870,'天卫五 · 米兰达':129900,'天卫一 · 艾瑞尔':190900,'天卫二 · 翁布里尔':266000,'天卫三 · 泰坦妮娅':436300,'天卫四 · 奥伯龙':583500,'海卫一 · 崔顿':354759,'卡戎':19596};
let realisticMoonOrbits=false;
function systemMoonDistance(m){const ratio=moonOrbitKm[m.name]/bodyDiameters[m.d.id];const displayedRatio=realisticMoonOrbits?ratio:ratio/(1+ratio/6);return m.d.r*2*displayedRatio}
function setMoonOrbitScale(real){realisticMoonOrbits=real;for(const [id,on] of [['moonOrbitCompact',!real],['moonOrbitReal',real]]){const button=$('#'+id);button.classList.toggle('active',on);button.setAttribute('aria-pressed',String(on))}$('#moonOrbitNote').textContent=real?'真实距离以当前母星大小为基准；展示比例下间距会非常大。':'压缩卫星轨道间距，保留内外顺序，方便同时观察。';if(focus&&systemMode==='system')showSystem()}
$('#moonOrbitCompact').onclick=()=>setMoonOrbitScale(false);$('#moonOrbitReal').onclick=()=>setMoonOrbitScale(true);
for(const d of data){d.displayRadius=d.r;d.label.classList.add('body-label');d.label.title='双击飞临 '+d.cn;d.label.onpointerenter=()=>hoveredBody=d;d.label.onpointerleave=()=>{if(hoveredBody===d)hoveredBody=null};d.label.addEventListener('click',e=>{e.stopPropagation();if(!focus)select(d,false)});d.label.addEventListener('dblclick',e=>{e.stopPropagation();select(d,true)})}
addFaintPlanetRings('jupiter');addFaintPlanetRings('uranus');
for(const m of moons){m.displaySize=m.size;m.label.classList.add('body-label');m.label.title='双击飞临 '+m.name;m.label.addEventListener('click',e=>{e.stopPropagation();focusSatellite(m)});m.label.addEventListener('dblclick',e=>{e.stopPropagation();focusSatellite(m)})}
solarNameLabel.classList.add('body-label');solarNameLabel.title='双击飞往太阳';solarNameLabel.addEventListener('click',e=>{e.stopPropagation();if(window.extraInspect)window.extraInspect('corona')});solarNameLabel.addEventListener('dblclick',e=>{e.stopPropagation();window.extraFocus?.(window.extraLanguageObjects?.get('corona'))});
function setSizeScale(real){realSizeMode=real;for(const d of data){d.r=real?6*bodyDiameters[d.id]/1392700:d.displayRadius;d.axis.scale.setScalar(d.r/d.displayRadius)}for(const m of moons){m.size=real?6*moonDiameters[m.name]/1392700:m.displaySize;m.m.scale.setScalar(m.size)}$('#scaleDisplay').classList.toggle('active',!real);$('#scaleReal').classList.toggle('active',real);$('#scaleDisplay').setAttribute('aria-pressed',String(!real));$('#scaleReal').setAttribute('aria-pressed',String(real));document.body.classList.toggle('real-size',real);if(focus){if(focusMoon)desiredDist=focusMoon.size*3.2;else if(systemMode==='system')showSystem();else desiredDist=trackedFeature?.ring?ringFeatureDistance(trackedFeature):surfaceDistance(focus)}else $('#texture-note').textContent=real?'星体直径按比例 · 轨道距离为示意':'距离与天体尺寸已调整，方便观察'}
$('#scaleDisplay').onclick=()=>setSizeScale(false);$('#scaleReal').onclick=()=>setSizeScale(true);
const cgTextures=new Map();
function syncSurfaceModes(){$('#titanControls').hidden=focusMoon!==titanMoon;if(focusMoon!==titanMoon)updateTitanStyle(false);const obj=focusMoon||focus;const material=focusMoon?focusMoon.m.material:focus?.mesh.material;const eligible=!!obj&&(focusMoon?focusMoon.map.includes('-art'):focus?.id==='pluto');$('#surfaceDetailControls').hidden=!eligible;$('#surfaceModeNote').textContent=focusMoon?'假想贴图的地貌位置为示意。点击位置标签列表可切回观测贴图并定位。':'冥王星默认对准汤博区。假想贴图上的位置标签为近似位置。';cgMode=false;cgTarget=eligible?{obj,material,original:material.map}:null;$('#detailObserved').classList.add('active');$('#detailCG').classList.remove('active')}
function chooseSurfaceMode(isCG){if(!cgTarget)return;cgMode=isCG;let key=cgTarget.obj.name||cgTarget.obj.id;if(isCG&&!cgTextures.has(key)){const files={pluto:'ai-pluto-tombaugh.png','卡戎':'ai-charon-imagined.png','海卫一 · 崔顿':'ai-triton-imagined.png','天卫五 · 米兰达':'ai-charon-imagined.png','天卫一 · 艾瑞尔':'ai-charon-imagined.png'};cgTextures.set(key,files[key]?tex(files[key]):imaginaryTexture('CG '+key))}cgTarget.material.map=isCG?cgTextures.get(key):cgTarget.original;if(cgTarget.obj.id==='pluto')plutoImaginaryRelief.value=isCG?0:1;cgTarget.material.needsUpdate=true;if(isCG&&!focusMoon&&focus.id==='pluto'){cameraAim=null;focusOffset.set(0,0,0);trackedFeature={d:focus,moon:null,lat:-3,lon:8,artFocus:true};desiredDist=Math.max(focus.r*4.0,realSizeMode?focus.r*4.0:5)}else if(trackedFeature&&trackedFeature.artFocus)trackedFeature=null;$('#detailObserved').classList.toggle('active',!isCG);$('#detailCG').classList.toggle('active',isCG);$('#texture-note').textContent=isCG?'AI 假想贴图 · 1774×887 · 非实测地貌':'4K 观测图 + 局部 CG 假想细节'}
$('#detailObserved').onclick=()=>chooseSurfaceMode(false);$('#detailCG').onclick=()=>chooseSurfaceMode(true);

featureSpecs.push(
['mercury','贝多芬环形山',-20,124,'贝多芬环形山是水星南半球一座大型撞击盆地，以作曲家贝多芬命名。盆地内部较平坦，边缘经过后续撞击和地质过程改造，部分轮廓较难辨认。','Beethoven Basin','Beethoven is a large impact basin in Mercury’s southern hemisphere named after the composer. Its floor is relatively flat, and later impacts and geologic processes have altered the rim, making parts of the outline difficult to trace.'],
['venus','玛阿特火山',.9,194.5,'玛阿特火山位于金星阿特拉地区，是一座由熔岩堆积形成的巨大盾状火山。研究人员比对麦哲伦号在 1991 年拍摄的雷达图像，发现附近一个火山口形状发生变化，为金星近期火山活动提供了证据。','Maat Mons','Maat Mons is a giant shield volcano built by lava in Venus’s Atla Regio. Researchers comparing Magellan radar images from 1991 found a nearby volcanic vent had changed shape, evidence of recent volcanic activity on Venus.',null,'maat-mons'],
['venus','阿佛洛狄忒高地',-10,105,'阿佛洛狄忒高地沿金星赤道附近展开，是该行星尺度最大的高地区域之一，包含起伏的山地和断裂地形。切换到「雷达地表」可查看这片被云层遮住的地貌。','Aphrodite Terra','Aphrodite Terra spans part of Venus’s equatorial region and is one of the planet’s largest highlands. It contains rugged mountains and fractured terrain. Switch to Radar surface to view landforms hidden beneath the clouds.'],
['earth','撒哈拉沙漠',23,13,'撒哈拉横跨北非，是地球上最大的热沙漠。沙丘只占其中一部分，广阔区域由砾石平原、裸岩和山地组成。古湖泊和地层记录表明，这里曾多次经历比现在湿润的时期。','Sahara Desert','The Sahara spans northern Africa and is Earth’s largest hot desert. Dunes cover only part of it. Gravel plains, exposed rock and mountains occupy vast areas, and ancient lakes and sediments record wetter periods.',null,'earth-sahara'],
['earth','青藏高原',33,88,'印度板块与欧亚板块长期碰撞，抬升了青藏高原。高海拔地形影响亚洲季风，冰川和积雪补给多条大河的源区。缩小视角可以看到它与南侧喜马拉雅山脉的关系。','Tibetan Plateau','Long-term collision between the Indian and Eurasian plates uplifted the Tibetan Plateau. Its elevation affects the Asian monsoon, and its glaciers and snow feed the headwaters of several major rivers. Zoom out to see how it adjoins the Himalayas to the south.',null,'earth-tibet'],
['mars','好奇号 · 着陆点',-4.59,137.44,'好奇号于 2012 年在盖尔撞击坑内着陆，随后驶向中央的夏普山，沿途钻取岩样、分析地层。坑内沉积岩保存了古代湖泊及其环境变化的证据。标记指向历史着陆点。','Curiosity landing site','Curiosity landed in Gale Crater in 2012 and drove toward Mount Sharp, drilling rocks and studying layers along the way. Sedimentary rocks preserve evidence of ancient lakes and changing conditions. The marker marks the historical landing site.'],
['mars','勇气号 · 着陆点',-14.5692,175.4729,'勇气号于 2004 年降落在古谢夫撞击坑内，随后驶向哥伦比亚丘陵，在那里发现了受水改造的岩石和矿物。标签标出着陆地点，车后期停驻的位置可在「最后通信点」查看。','Spirit landing site','Spirit landed in Gusev Crater in 2004 and later drove to the Columbia Hills, where it found rocks and minerals altered by water. This marker identifies the landing site. See the last-contact marker for where the rover ended its traverse.'],
['mars','机遇号 · 着陆点',-1.9462,-5.5266,'机遇号于 2004 年降落在子午线平原的小型鹰撞击坑内。坑壁的层状露头和富含赤铁矿的小球，为这里曾受液态水影响提供了证据。标签指向历史着陆点。','Opportunity landing site','Opportunity landed inside small Eagle Crater on Meridiani Planum in 2004. Layered outcrops and hematite-rich spherules provided evidence that liquid water once affected the area. The marker identifies the historical landing site.'],
['mars','毅力号 · 着陆点',18.4446,77.4509,'毅力号于 2021 年着陆在杰泽罗撞击坑。古河流进入坑内湖泊时留下扇形三角洲，沉积层适合寻找古环境线索。火星车使用钻具提取和封存岩芯，留待后续分析。标记指向历史着陆点。','Perseverance landing site','Perseverance landed in Jezero Crater in 2021. An ancient river deposited a fan-shaped delta where it entered a crater lake, leaving layers that record past environments. The rover drills and seals rock cores for possible future analysis. The marker identifies its historical landing site.',null,'perseverance-landing'],
['mars','火星北极冰冠',82,0,'火星北极的永久冰冠以水冰为主，冰层之间夹有尘埃。冬季，二氧化碳从大气中凝结成霜，季节性覆盖范围扩大，入春后又升华。极地层状沉积保留着长期气候变化的线索。','North Polar Ice Cap','Mars’s permanent northern cap is mainly water ice interleaved with dust. In winter, carbon dioxide condenses from the atmosphere and expands the seasonal frost cover, which sublimates in spring. The layered deposits preserve clues to long-term climate change.'],
['jupiter','南赤道带',-12,100,'南赤道带位于木星赤道以南，大红斑位于其南缘附近。带内云层的深浅会随对流和大气扰动变化，有时整条云带都会明显变淡。标签指向纬度带，标注经度为示意。','South Equatorial Belt','The South Equatorial Belt lies south of Jupiter’s equator, with the Great Red Spot near its southern edge. Convection and atmospheric disturbances change the belt’s brightness, and at times much of it fades. The marker indicates the latitude band; longitude is illustrative.'],
['saturn','赤道云带',0,50,'土星赤道附近的云层通常比较明亮，下方有沿东西方向流动的强急流。高层霾会减弱可见光下的色带对比，红外观测可以辨认更多云层结构。标记表示赤道附近的区域。','Equatorial Cloud Belt','Clouds near Saturn’s equator are often bright, with a strong east–west jet below. High-altitude haze softens the bands in visible light, while infrared observations reveal more cloud structure. The marker indicates the equatorial region.'],
['uranus','赤道区域',0,90,'天王星的甲烷吸收一部分红光，使行星呈青蓝色。赤道附近的云层和霾在可见光下对比度较低，近红外图像更容易显出大气结构。标记指向赤道附近的纬度带。','Equatorial Region','Methane absorbs some red light and contributes to Uranus’s blue-green color. Equatorial clouds and haze can be subtle in visible light, while near-infrared images make atmospheric structure easier to see. The marker indicates the equatorial latitude band.'],
['neptune','赤道云带',0,-70,'海王星赤道附近的大气受强烈的东西向风影响。高层甲烷冰云可在图像中呈现明亮斑块，风暴和云的位置会随时间改变。标签表示纬度区域。','Equatorial Cloud Belt','Strong east–west winds shape Neptune’s equatorial atmosphere. High methane-ice clouds can appear as bright patches, and clouds and storms move and evolve. The label identifies the latitude region.'],
['pluto','克苏鲁暗区',-10.1,148.2,'这片深色地形沿冥王星赤道延伸，与邻近的明亮氮冰平原形成鲜明对比。科学家认为，辐射作用产生的复杂有机物可能是深色外观的成因之一。新视野号影像显示区内还有撞击坑和山地。','Cthulhu Macula','This dark terrain stretches along Pluto’s equator and contrasts with the nearby bright nitrogen-ice plain. Complex organic compounds produced by irradiation may contribute to its color. New Horizons images also show craters and mountains within the region.',[-14,-56]]
);
// USGS/IAU west-positive longitudes are converted to east-positive coordinates.
featureSpecs.push(
['titan','克拉肯海 · Kraken Mare',68,50,'克拉肯海是土卫六最大的已知液态海，位于北极地区。卡西尼号用雷达穿过大气霾，绘出曲折的海岸和连接不同海域的狭窄通道。海中液体主要是甲烷、乙烷等碳氢化合物，标签约指北纬 68°、东经 50°。','Kraken Mare','Kraken Mare is Titan’s largest known sea and lies in the north polar region. Cassini radar penetrated the haze to map its irregular shoreline and narrow channels connecting parts of the sea. It contains liquid hydrocarbons such as methane and ethane. The marker is near 68° N, 50° E.',null,'titan-north-seas'],
['titan','丽姬亚海 · Ligeia Mare',79.7,112.1,'丽姬亚海是土卫六北部的大型液态海。卡西尼号接收到来自海面和海底的雷达回波，得以估算部分海域的深度。回波衰减也为液体以甲烷为主提供了线索。中心约北纬 79.7°、东经 112.1°。','Ligeia Mare','Ligeia Mare is a large sea in northern Titan. Cassini measured radar echoes from the surface and seabed, allowing estimates of depth in part of the sea. The weak attenuation also indicated a methane-rich liquid. Approximate center: 79.7° N, 112.1° E.',null,'titan-north-seas'],
['titan','蓬加海 · Punga Mare',85.1,20.3,'蓬加海是土卫六三片主要北极海中最靠近北极的一片，以毛利神话中的蓬加命名。卡西尼号雷达图中，平滑的液面通常显示为暗区，海岸则勾勒出不规则的边界。中心约北纬 85.1°、东经 20.3°。','Punga Mare','Punga Mare is the closest to Titan’s north pole of its three major northern seas. It is named for Punga in Māori mythology. In Cassini radar maps, the smooth liquid surface typically appears dark and an irregular coastline outlines the sea. Approximate center: 85.1° N, 20.3° E.',null,'titan-north-seas'],
['titan','安大略湖 · Ontario Lacus',-72,177,'安大略湖位于土卫六南半球，以地球上的安大略湖命名。卡西尼号的红外光谱在这里辨认出了液态乙烷。它与北部海群的分布差异，是研究土卫六液体循环和季节变化的线索之一。中心约南纬 72°、东经 177°。','Ontario Lacus','Ontario Lacus lies in Titan’s southern hemisphere and is named after Lake Ontario on Earth. Cassini infrared spectra identified liquid ethane here. The contrast with the northern seas offers clues to Titan’s liquid cycle and seasons. Approximate center: 72° S, 177° E.']
);
featureSpecs.push(['titan','惠更斯号 · 着陆点',-10.3,167.7,'2005 年 1 月 14 日，惠更斯号乘降落伞穿过土卫六的霾层，在约南纬 10.3°、东经 167.7° 着陆。下降照片显示类似河道的分支地形，着陆后拍到了圆润的块状物。卡西尼号搭载探测器并中继数据。','Huygens landing site','On January 14, 2005, Huygens descended by parachute through Titan’s haze and landed near 10.3° S, 167.7° E. Descent images showed branching channel-like terrain, and photographs after touchdown showed rounded cobble-like objects. Cassini carried Huygens and relayed its data.',null,'huygens-descent']);
// NASA/LRO Mean Earth frame. Markers represent descent-stage landing sites, not the vehicles' ascent stages.
featureSpecs.push(
['moon','阿波罗 11 号 · 登月点',.67416,23.47314,'1969 年，鹰号登月舱在月球正面的静海着陆，完成首次载人登月。阿姆斯特朗和奥尔德林在这里采集样本，并部署了激光反射器。静海的暗色平原主要由古老的玄武岩熔岩形成。','Apollo 11 landing site','In 1969, the lunar module Eagle landed in the Sea of Tranquility, completing the first crewed Moon landing. Armstrong and Aldrin collected samples and deployed a laser reflector. Ancient basaltic lava formed the dark mare plain.',null,'apollo-11-footprint'],
['moon','阿波罗 12 号 · 登月点',-3.0128,-23.4219,'1969 年，阿波罗 12 号精确降落在风暴洋，距离早先着陆的勘测者 3 号仅数百米。宇航员徒步前往探测器并取回部分零件，以研究设备在月面长期暴露后的变化，还采集了月海玄武岩。','Apollo 12 landing site','In 1969, Apollo 12 made a precision landing in Oceanus Procellarum, a short walk from Surveyor 3. The astronauts retrieved parts of the probe to study the effects of long exposure on the Moon and collected mare basalt.'],
['moon','阿波罗 14 号 · 登月点',-3.64589,-17.47194,'1971 年，阿波罗 14 号在弗拉毛罗高地着陆。这片地形被认为含有雨海盆地形成时抛出的物质。宇航员沿途采集由岩石碎屑组成的角砾岩，为研究月球早期大型撞击提供样本。','Apollo 14 landing site','Apollo 14 landed at Fra Mauro in 1971. The terrain is thought to contain material ejected when the Imbrium Basin formed. The astronauts collected breccias, rocks made of fragments, that help researchers study early large impacts on the Moon.'],
['moon','阿波罗 15 号 · 登月点',26.13239,3.63330,'1971 年，阿波罗 15 号在雨海边缘的哈德利—亚平宁地区着陆，首次在月面使用月球车。宇航员得以到达哈德利月溪和亚平宁山麓，分别采集暗色平原与邻近高地的岩石。','Apollo 15 landing site','In 1971, Apollo 15 landed at Hadley–Apennine near the edge of Mare Imbrium and used the first lunar rover. It enabled the astronauts to reach Hadley Rille and the Apennine foothills and sample both the dark plains and nearby highlands.'],
['moon','阿波罗 16 号 · 登月点',-8.9734,15.5011,'1972 年，阿波罗 16 号在笛卡尔高地着陆。研究人员原先怀疑部分地形由火山活动形成，带回的样本却多为撞击产生的角砾岩。这些样本帮助人们认识撞击对月球高地的改造。','Apollo 16 landing site','Apollo 16 landed in the Descartes highlands in 1972. Some terrain was initially thought to be volcanic, but much of the returned material was impact breccia. It helped scientists understand how impacts reshaped the lunar highlands.'],
['moon','阿波罗 17 号 · 登月点',20.1911,30.7723,'1972 年，阿波罗 17 号在金牛—利特罗谷着陆，是阿波罗计划最后一次载人登月。地质学家哈里森·施密特和尤金·塞尔南在谷中调查岩石与地形，并采集了含橙色火山玻璃珠的土壤。','Apollo 17 landing site','Apollo 17 landed in Taurus–Littrow in 1972, the final crewed Apollo landing. Geologist Harrison Schmitt and Eugene Cernan investigated the valley’s rocks and terrain and collected soil containing orange beads of volcanic glass.']
);
featureSpecs.push(
['venus','萨帕斯火山 · Sapas Mons',8.5,188.3,'萨帕斯火山位于金星的阿特拉地区。麦哲伦号雷达图显示，熔岩流从山体向外延伸，形成形状不同的流状地貌。在模拟器中切换到「雷达地表」，可查看云层下的火山及其周边。','Sapas Mons','Sapas Mons lies in Venus’s Atla Regio. Magellan radar images reveal lava flows spreading from the volcano in different patterns. Switch to Radar surface in the simulator to view the volcano and its surroundings beneath the clouds.'],
['earth','大堡礁',-18.3,147.7,'大堡礁沿澳大利亚东北海岸外延伸，由许多独立珊瑚礁和岛屿组成。造礁珊瑚长期累积碳酸钙骨骼，形成庞大的海洋生态系统。标签指向外海的一处代表位置。','Great Barrier Reef','The Great Barrier Reef extends along northeastern Australia and consists of many separate reefs and islands. Reef-building corals accumulate calcium carbonate skeletons over time, forming a vast marine ecosystem. The marker indicates a representative offshore location.',null,'earth-great-barrier-reef'],
['earth','东非大裂谷',0,36,'东非大裂谷由大陆地壳拉张形成，包含多个分支、断层和沉降盆地。部分盆地积水形成长条形湖泊，附近也分布着火山。标记指向裂谷系统中的一处区域。','East African Rift','Stretching of continental crust formed the East African Rift, which contains several branches, faults and subsiding basins. Water fills some basins to form long, narrow lakes, and volcanoes occur nearby. The marker indicates one part of the rift system.',null,'earth-rift'],
['mars','盖尔撞击坑 · Gale',-5.44,137.7,'盖尔撞击坑中央耸立着夏普山，山体露出层层堆积的沉积岩。好奇号沿山麓上行，通过分析不同高度的岩层，追踪古湖泊和其后逐渐干旱的环境留下的记录。','Gale Crater','Mount Sharp rises at the center of Gale Crater and exposes a stack of sedimentary layers. Curiosity climbs its lower slopes, analyzing rocks at different elevations to trace evidence of ancient lakes and the drier conditions that followed.',null,'gale-crater'],
['mars','坎多尔峡谷 · Candor Chasma',-6.53,289.22,'坎多尔峡谷是水手号峡谷系统的一部分。深切的谷地内有层状沉积与陡峭谷壁。轨道光谱在部分沉积中辨认出了硫酸盐矿物，为研究峡谷内过去的水活动提供了线索。','Candor Chasma','Candor Chasma is part of Valles Marineris, with deep troughs, layered deposits and steep walls. Orbital spectroscopy has identified sulfate minerals in some deposits, offering clues to past water activity in the canyon.']
);
// IAU/USGS named features. Coordinates are approximate centres in east-positive longitude.
featureSpecs.push(
['火卫一','斯蒂克尼撞击坑 · Stickney',1,311,'斯蒂克尼撞击坑约宽 9 公里，在小小的火卫一上占据了很大一片区域。坑旁可见沟槽和线状地形，其形成机制仍有多种解释。撞击坑以安吉琳·斯蒂克尼·霍尔命名。','Stickney Crater','Stickney is about 9 kilometers across and covers a large part of tiny Phobos. Grooves and linear features lie nearby, with several explanations proposed for their origin. The crater honors Angeline Stickney Hall.',null,'stickney'],
['火卫二','斯威夫特撞击坑 · Swift',12.5,1.8,'斯威夫特是火卫二上一座以作家乔纳森·斯威夫特命名的撞击坑。《格列佛游记》曾虚构火星的两颗卫星，比天文学家实际发现火卫一和火卫二更早。火卫二上的尘土会使部分撞击坑轮廓变得柔和。','Swift Crater','Swift is a crater on Deimos named for Jonathan Swift. Gulliver’s Travels imagined two Martian moons before astronomers discovered Phobos and Deimos. Dust on Deimos softens the outlines of some of its craters.'],
['木卫一 · 伊俄','洛基火山口 · Loki Patera',13.01,51.21,'洛基火山口是伊俄上一片大型火山洼地，在红外观测中经常显得明亮。一个解释是熔岩湖表层冷却后下沉，使内部热熔岩重新露出。它的热辐射随时间变化，画面标记指向洼地的近似位置。','Loki Patera','Loki Patera is a large volcanic depression on Io that often glows brightly in infrared observations. One explanation is that a cooling lava-lake crust sinks and exposes hot lava. Its thermal emission changes with time, and the marker indicates the approximate location.'],
['木卫二 · 欧罗巴','普威尔撞击坑 · Pwyll',-25.2,88.6,'普威尔撞击坑周围的明亮放射纹由撞击抛出的物质形成，在欧罗巴较暗的冰面上清晰可辨。边缘之外还可见更古老的条纹地形。名称来自威尔士神话中的人物普威尔。','Pwyll Crater','Bright rays around Pwyll formed from impact ejecta and stand out on Europa’s darker ice. Older lineated terrain lies beyond the crater. The name comes from Pwyll, a figure in Welsh mythology.',null,'pwyll-context'],
['木卫三 · 盖尼米德','奥西里斯撞击坑 · Osiris',-38,193.69,'奥西里斯撞击坑以古埃及神话中的奥西里斯命名。撞击抛出的亮色物质在周围留下放射纹，可与盖尼米德表面的沟槽和古老暗区对照观察。','Osiris Crater','Osiris Crater is named after the Egyptian god Osiris. Bright material thrown out by the impact forms rays that can be compared with Ganymede’s grooved terrain and ancient dark regions.'],
['木卫四 · 卡利斯托','瓦尔哈拉环形结构 · Valhalla',14.7,304,'瓦尔哈拉由中心亮区和一系列同心环组成，是卡利斯托上醒目的大型多环撞击结构。环状地形记录了撞击后冰壳的变形。标记指向结构中心，多道外环向四周延伸。','Valhalla','Valhalla has a bright center surrounded by concentric rings and is one of Callisto’s prominent multiring impact structures. The rings record how the icy crust deformed after impact. The label points to the center, with outer rings extending far beyond it.'],
['土卫二 · 恩克拉多斯','巴格达沟 · Baghdad Sulcus',-86.91,129.46,'巴格达沟是恩克拉多斯南极的「虎纹」裂隙之一。卡西尼号发现这组裂隙比周围冰面温暖，并有水汽和冰粒喷出。羽流采样使科学家能够间接研究冰壳下的海洋。','Baghdad Sulcus','Baghdad Sulcus is one of the tiger-stripe fractures near Enceladus’s south pole. Cassini found these fractures are warmer than neighboring ice and vent water vapor and ice grains. Sampling the plumes lets scientists investigate the ocean beneath the shell indirectly.',null,'enceladus-tiger-stripes'],
['土卫三 · 特提斯','奥德修斯撞击坑 · Odysseus',32.82,231.11,'奥德修斯撞击坑约宽 450 公里，相当于特提斯直径的四成左右。撞击挖出了大范围的盆地，卡西尼号测得了盆缘隆起和内部的地势变化。它以希腊史诗中的奥德修斯命名。','Odysseus Crater','Odysseus is roughly 450 kilometers wide, about two-fifths of Tethys’s diameter. The impact excavated a vast basin, and Cassini mapped its raised rim and variations in elevation across the interior. It is named after the Greek epic hero.'],
['土卫三 · 特提斯','伊萨卡峡谷 · Ithaca Chasma',-14,353.9,'伊萨卡峡谷是一条跨过特提斯大范围地表的裂谷系统，延伸约 2,000 公里。冰壳受拉伸而断裂，留下长条形沟谷和陡壁。它与奥德修斯撞击盆地的形成关系仍有不同解释。','Ithaca Chasma','Ithaca Chasma is an approximately 2,000-kilometer-long rift system across Tethys. Stretching fractured the icy crust, leaving elongated troughs and steep walls. Its relationship to the formation of Odysseus Basin is still debated.'],
['土卫四 · 狄俄涅','阿刻斯忒斯撞击坑 · Acestes',50.1,116.63,'这座撞击坑的名字来自希腊罗马传说中的西西里国王。它是辨认狄俄涅撞击地形的地标之一。观察时可将圆形坑缘与狄俄涅上常见的长条状明亮断崖作比较。','Acestes Crater','This crater is named for a Sicilian king in Greco-Roman mythology. It is a landmark in Dione’s impact-sculpted terrain. Compare its rounded rim with the long, bright fault scarps found elsewhere on the moon.'],
['土卫五 · 瑞亚','蒂拉瓦撞击坑 · Tirawa',34.2,208.3,'蒂拉瓦是瑞亚上一座宽数百公里的撞击盆地，名称来自北美波尼人的神话。盆地及周围后来叠加了更多小型撞击坑，保留着瑞亚长期累积的撞击记录。','Tirawa Crater','Tirawa is an impact basin hundreds of kilometers across, named for a figure in Pawnee mythology. Smaller craters were superimposed on the basin and its surroundings, preserving a record of impacts over Rhea’s history.'],
['天卫五 · 米兰达','维罗纳断崖 · Verona Rupes',-18.3,347.8,'旅行者 2 号拍到米兰达上这段高大的断崖。断裂两侧的冰质地形高低相差悬殊，是观察米兰达地壳变形的地标。名称来自《罗密欧与朱丽叶》的故事发生地维罗纳。','Verona Rupes','Voyager 2 imaged this towering scarp on Miranda. Icy terrain on either side of the fault sits at very different elevations, making it a landmark of crustal deformation. It is named for Verona, the setting of Romeo and Juliet.'],
['天卫一 · 艾瑞尔','卡奇纳峡谷群 · Kachina Chasmata',-33.7,246,'卡奇纳峡谷群由多段沟谷和陡壁组成，显示艾瑞尔的冰壳曾发生拉伸和断裂。峡谷切过周围地形，适合与古老的撞击坑区对照观察。名称来自北美普韦布洛文化中的灵体。','Kachina Chasmata','Kachina Chasmata consists of multiple troughs and scarps, evidence that Ariel’s icy crust stretched and fractured. The canyons cut across surrounding terrain and can be compared with older cratered areas. The name refers to spirits in Pueblo traditions.'],
['天卫二 · 翁布里尔','温达撞击坑 · Wunda',-7.9,273.6,'温达撞击坑最醒目的特征是坑底一圈相对明亮的物质，与翁布里尔普遍暗淡的地表形成对比。明亮物质的成分和成因仍有待进一步观测。','Wunda Crater','Wunda Crater is notable for a relatively bright ring of material on its floor, contrasting with Umbriel’s generally dark surface. The composition and origin of the bright material still need further observations.'],
['天卫三 · 泰坦妮娅','墨西拿峡谷群 · Messina Chasmata',-33.3,335,'这组规模庞大的槽谷切过泰坦妮娅的冰质地表。峡谷之间保留着撞击地形，两者显示这里经历过撞击和地壳断裂。名称来自莎士比亚戏剧《无事生非》的故事发生地墨西拿。','Messina Chasmata','These large troughs cut across Titania’s icy surface. Cratered terrain survives between them, recording both impacts and crustal faulting. The name comes from Messina, the setting of Shakespeare’s Much Ado About Nothing.'],
['海卫一 · 崔顿','布本贝地区 · Bubembe Regio',18,335,'布本贝地区包含崔顿上被称为「香瓜皮地形」的起伏地貌，分布着近似圆形的凹地和脊。旅行者 2 号拍到了这种纹理，其形成机制仍在研究。名称来自乌干达布本贝岛上的神庙地点。','Bubembe Regio','Bubembe Regio includes Triton’s cantaloupe terrain, where roughly circular hollows and ridges form a textured landscape. Voyager 2 imaged the terrain, and its origin remains under study. The region is named for a temple site on Uganda’s Bubembe Island.'],
['天卫四 · 奥伯龙','哈姆雷特撞击坑 · Hamlet',-46.1,44.4,'哈姆雷特撞击坑是奥伯龙上的大型撞击地貌，坑底可见较暗的物质，边缘附近有较亮的撞击喷出物。它以莎士比亚笔下的哈姆雷特命名，两种明暗地形在旅行者 2 号图像中形成对比。','Hamlet Crater','Hamlet is a large impact crater on Oberon, named after Shakespeare’s character. Voyager 2 images show dark material on its floor contrasting with brighter impact ejecta near the rim.']
);
// The last pair for Pluto gives approximate landmark positions on the generated UV map.
featureSpecs.push(
  ['pluto','汤博区',7.62,183.22,'新视野号拍到的浅色心形区域以冥王星发现者克莱德·汤博命名。西部是地势较低、以氮冰为主的斯普特尼克平原，东部则是覆霜的粗糙高地。飞临冥王星时可对比心形两侧的地表纹理。','Tombaugh Regio','This bright, heart-shaped region photographed by New Horizons honors Pluto’s discoverer, Clyde Tombaugh. Its western lobe is low-lying, nitrogen-rich Sputnik Planitia, while rough, frosted uplands form the eastern lobe. Compare their textures in Pluto’s close-up view.',[-1,14],'tombaugh-regio'],
  ['卡戎','阿尔戈峡谷',27.8,80.4,'阿尔戈峡谷是新视野号在卡戎上拍到的一道深谷。它接近影像中的星体边缘，可见部分显示卡戎冰壳曾发生大规模断裂。名称来自希腊神话中伊阿宋一行寻找金羊毛时乘坐的船。','Argo Chasma','New Horizons imaged Argo Chasma near Charon’s limb. The visible portion of the deep canyon shows that the icy crust underwent large-scale faulting. It is named for the ship Jason and the Argonauts sailed in search of the Golden Fleece.'],
  ['卡戎','库布里克山',3.6,30.8,'库布里克山位于卡戎南部较平坦的地形中，山体四周环绕着一圈低洼区域。这个「洼地中的山峰」由新视野号拍摄到，形成机制仍有待研究。名称纪念电影《2001：太空漫游》的导演斯坦利·库布里克。','Kubrick Mons','Kubrick Mons stands amid relatively smooth terrain in Charon’s south and is surrounded by a depression. New Horizons imaged this mountain within a hollow, whose origin remains uncertain. It honors Stanley Kubrick, director of 2001: A Space Odyssey.'],
  ['卡戎','多萝西撞击坑',58.53,40.58,'多萝西撞击坑位于卡戎北部，直径约 261 公里。它所在的北部地形遍布撞击坑，与南部相对平整的平原形成对比。名称来自《绿野仙踪》的主人公多萝西。','Dorothy Crater','Dorothy is a crater about 261 kilometers across in Charon’s northern terrain. The heavily cratered north contrasts with relatively smooth southern plains. The crater is named for Dorothy, the protagonist of The Wonderful Wizard of Oz.']
);

// Mars mission records and HiRISE image centers, east-positive longitude. Earth labels use reference points within the named locations.
featureSpecs.push(
  ["mars","洞察号 · 着陆点",4.502,135.623,'洞察号于 2018 年 11 月 26 日着陆在埃律西昂平原。平坦地形便于固定式探测器把地震仪放到地面。仪器记录的火星震及其传播路径帮助科学家推断火星内部层次。位置约北纬 4.502°、东经 135.623°。','InSight landing site','InSight landed on Elysium Planitia on November 26, 2018. The flat terrain helped the stationary lander place a seismometer on the ground. Marsquakes and the paths of their waves helped scientists infer the planet’s internal layers. Approximate location: 4.502° N, 135.623° E.'],
  ["mars","凤凰号 · 着陆点",68.22,234.25,'凤凰号于 2008 年 5 月 25 日着陆在火星北部高纬平原。机械臂在带有多边形纹理的地面挖沟，露出了浅层水冰。部分白色物质随后在火星低压环境中升华。位置约北纬 68.22°、东经 234.25°。','Phoenix landing site','Phoenix landed on the high northern plains of Mars on May 25, 2008. Its robotic arm dug trenches into patterned ground and exposed shallow water ice. Some bright material then sublimated in the thin Martian atmosphere. Approximate location: 68.22° N, 234.25° E.'],
  ["mars","机遇号 · 最后通信点",-2.34,354.65,'2018 年 6 月 10 日，机遇号从奋进撞击坑西缘的毅力谷发来最后一次信号。全球性沙尘暴大幅削弱了太阳能板接收的光照。标签位于任务末段的考察区域，约南纬 2.34°、东经 354.65°。','Opportunity last contact','Opportunity last contacted Earth on June 10, 2018, from Perseverance Valley on the western rim of Endeavour Crater. A global dust storm greatly reduced sunlight reaching its solar panels. The marker identifies its final survey area, near 2.34° S, 354.65° E.'],
  ["mars","勇气号 · 最后通信点",-14.64,175.54,'勇气号在古谢夫撞击坑内的特洛伊地点陷入松软土壤，未能恢复行驶。火星车于 2010 年 3 月 22 日发出最后一次信号。这个地点在哥伦比亚丘陵一带，约南纬 14.64°、东经 175.54°。','Spirit last contact','Spirit became embedded in soft soil at Troy inside Gusev Crater and was unable to resume driving. It last contacted Earth on March 22, 2010. The site lies in the Columbia Hills area, near 14.64° S, 175.54° E.'],
  ["earth","大峡谷国家公园",36.10083,-112.09056,'大峡谷位于美国亚利桑那州。科罗拉多河切入高原，支流侵蚀和岩壁崩塌又逐渐拓宽了峡谷。壁上层层出露的岩石记录了远早于峡谷本身的地质历史，包括古海洋和沙漠等不同环境。','Grand Canyon National Park','Grand Canyon lies in Arizona, United States. The Colorado River cut into the plateau, while tributary erosion and rockfalls widened the canyon. Its exposed rock layers record environments such as ancient seas and deserts that long predate the canyon itself.',null,'grand-canyon'],
  ["earth","马丘比丘",-13.18493,-72.53344,"秘鲁安第斯山脉的乌鲁班巴河在高山间蜿蜒，切出深谷。马丘比丘所在的狭窄山脊高出谷底，陡峭山坡与弯曲河道形成鲜明对照。卫星图展示了山脊与河谷的位置关系。","Machu Picchu","The Urubamba River winds through the Peruvian Andes and has cut a deep valley between the mountains. Machu Picchu occupies a narrow ridge above the valley floor, where steep slopes contrast with the curving river. The satellite image shows how the ridge and valley fit together.",null,"earth-urubamba"],
  ["earth","霍夫斯冰盖",64.81,-18.82,"霍夫斯冰盖位于冰岛中部高地。冰层下方是一座中央火山，西部冰层覆盖着火山塌陷形成的破火山口。冰体从高处向外流动，融水汇入冰岛的河流。标记指向冰盖的大致中心。","Hofsjökull Ice Cap","Hofsjökull lies in Iceland’s central highlands and overlies a central volcano. Ice on its western side covers a caldera formed by volcanic collapse. Ice flows outward from higher ground, and meltwater feeds Icelandic rivers. The marker indicates the approximate center of the ice cap.",null,"earth-hofsjokull"]
);

// Gazetteer of Planetary Nomenclature, east-positive feature centers.
featureSpecs.push(
  ['moon','第谷环形山',-43.3,-11.22,'第谷环形山位于月球正面南部高地，直径约 85 公里。撞击抛出的浅色物质形成长长的放射纹，在满月附近尤其醒目。月球勘测轨道飞行器拍到坑内中央山群，其峰顶比坑底高约 2 公里。','Tycho Crater','Tycho is about 85 kilometers wide and lies in the southern highlands on the Moon’s near side. Bright ejecta rays stretch far across the surface and stand out around full Moon. The Lunar Reconnaissance Orbiter imaged its central peaks, which rise about two kilometers above the crater floor.',null,'tycho'],
  ['moon','哥白尼环形山',9.62,-20.08,'哥白尼环形山位于月球正面，直径约 93 公里。围绕坑缘的亮色放射纹是撞击抛出物，内壁的阶梯状平台源于坑壁坍塌。轨道近照能看到中央峰上裸露的层状岩体。','Copernicus Crater','Copernicus is a roughly 93-kilometer-wide crater on the Moon’s near side. Bright ejecta rays surround the rim, and terraces mark where the inner walls slumped. Orbital close-ups reveal layered rock exposed on the central peak.',null,'copernicus'],
  ['moon','克拉维乌斯环形山',-58.62,-14.73,'克拉维乌斯是月球正面南部高地的一座约 231 公里宽的古老撞击坑。它的坑底又叠加了多座较小、直径不一的环形山，其中几座排列成弧形，记录了在大坑形成之后发生的多次撞击。','Clavius Crater','Clavius is an ancient impact crater about 231 kilometers wide in the southern highlands on the Moon’s near side. Several smaller craters of different sizes form an arc across its floor. They record later impacts superimposed on the older crater.'],
  ['moon','阿里斯塔克斯环形山',23.73,-47.49,'阿里斯塔克斯环形山直径约 40 公里，位于同名高原边缘。浅色的坑壁和喷出物与周围暗色月海形成对比。轨道斜拍影像可见陡峭的内壁、阶地和中央隆起。','Aristarchus Crater','Aristarchus is about 40 kilometers wide and sits at the edge of the plateau of the same name. Its bright crater walls and ejecta contrast with the darker mare nearby. Oblique orbital imagery reveals steep walls, terraces and a central uplift.'],
  ['moon','柏拉图环形山',51.62,-9.38,'柏拉图环形山位于雨海北缘，直径约 101 公里。玄武岩熔岩填平了原有的坑底，形成暗色平面，与较亮的环形坑壁对比鲜明。在斜照下，坑缘山脊会在平坦的坑底投下长影。','Plato Crater','Plato is about 101 kilometers wide and lies near the northern edge of Mare Imbrium. Basaltic lava filled the old crater floor, forming a dark plain that contrasts with its brighter walls. Under low-angle sunlight, the rim casts long shadows across the flat floor.'],
  ['moon','沙克尔顿环形山',-89.67,129.78,'沙克尔顿环形山直径约 21 公里，月球南极位于其坑缘附近。太阳在这里始终贴近地平线，坑缘部分高地长时间受光，坑内则有永久阴影区。这里的光照与低温条件是研究月球极区挥发物的重要背景。','Shackleton Crater','Shackleton is about 21 kilometers wide, with the lunar south pole near its rim. The Sun stays low on the horizon. High points along the rim can receive extended sunlight, while parts of the interior stay permanently shadowed. These contrasting conditions matter for studies of polar volatiles.'],
  ['moon','齐奥尔科夫斯基环形山',-20.38,128.97,'齐奥尔科夫斯基位于月球背面，直径约 184 公里。暗色玄武岩覆盖大部分坑底，在背面明亮高地中格外显眼。凸出于平坦坑底的中央山群和周围亮色坑壁，保留了撞击地形的轮廓。','Tsiolkovskiy Crater','Tsiolkovskiy is a roughly 184-kilometer-wide crater on the Moon’s far side. Dark basalt covers much of the floor and stands out against the surrounding bright highlands. Central peaks rise above the flat floor, framed by the lighter crater walls.'],
  ['mars','希腊平原 · 撞击盆地',-42.43,70.5,'希腊平原是火星南半球一座古老大型撞击盆地的盆底。盆地宽约 2,300 公里，内部包含火星地势最低的一些区域。尘埃和云有时会遮挡盆底，轨道影像可见其中的沙丘与层状地形。','Hellas Planitia','Hellas Planitia is the floor of an ancient impact basin in Mars’s southern hemisphere. The basin is roughly 2,300 kilometers across and contains some of the lowest terrain on Mars. Dust and clouds sometimes obscure the floor, where orbital images show dunes and layered terrain.'],
  ['ceres','奥卡托撞击坑',19.82,239.33,'奥卡托撞击坑直径约 92 公里，坑内有谷神星最醒目的亮色沉积。黎明号发现这些沉积富含盐类。研究人员据此推断，地下盐水曾沿裂隙上升，水分逸去后留下浅色矿物。','Occator Crater','Occator is about 92 kilometers across and contains Ceres’s most conspicuous bright deposits. Dawn found that the deposits are rich in salts. Scientists infer that subsurface brine rose through fractures and left bright minerals behind as water escaped.',null,'occator'],
  ['ceres','阿胡纳山',-10.48,316.2,'阿胡纳山是一座孤立陡峭的山体，比周围地面高约 4 公里。黎明号拍到山坡上的亮色条纹，并测绘了山体形状。研究人员认为它可能由含盐、富水的物质上涌形成，是谷神星上冰火山活动的重要线索。','Ahuna Mons','Ahuna Mons is an isolated, steep-sided mountain about four kilometers above its surroundings. Dawn mapped its shape and imaged bright streaks down its flanks. It may have formed as salty, water-rich material rose from below, making it a clue to cryovolcanism on Ceres.',null,'ahuna'],
  ['ceres','奥克索撞击坑',42.21,359.6,'奥克索撞击坑约 10 公里宽，位于谷神星北半球。黎明号在坑壁附近一处滑坡露出的地表上辨认到水冰。这是该任务在谷神星上首次发现水冰的地点。','Oxo Crater','Oxo is a roughly 10-kilometer-wide crater in Ceres’s northern hemisphere. Dawn identified water ice at a landslide exposure near the crater wall. It was the first location where the mission detected water ice on Ceres.']
);

const locationImages={
  'solar-corona': {file:'solar-corona.jpg',
    caption:'2024 年 4 月 8 日日全食实拍 · 月球遮住光球，白色日冕从月缘向外延伸',
    englishCaption:'April 8, 2024 total solar eclipse · the Moon blocks the photosphere, revealing the white corona beyond its edge',
    credit:'NASA/Keegan Barber · NHQ202404080101'},
  'tycho': {file:'tycho.jpg',
    caption:'伽利略号增强色影像 · 第谷环形山与明亮放射纹位于月面下方',
    englishCaption:'Galileo enhanced-color image · Tycho and its bright rays are near the bottom',
    credit:'NASA/JPL/USGS · PIA00405'},
  'copernicus': {file:'copernicus.jpg',
    caption:'月球轨道器实拍 · 哥白尼环形山的坑壁、坑底和放射纹',
    englishCaption:'Lunar Orbiter photo · walls, floor and rays of Copernicus Crater',
    credit:'NASA/JPL/USGS · PIA00094'},
  'olympus-mons': {file:'olympus-mons.jpg',
    caption:'火星全球勘探者号影像 · 奥林匹斯山合成色俯视图',
    englishCaption:'Mars Global Surveyor imagery · color composite of Olympus Mons from above',
    credit:'NASA/JPL/Malin Space Science Systems · PIA00993'},
  'maat-mons': {file:'maat-mons.jpg',
    caption:'麦哲伦号雷达地形重建 · 模拟着色，垂直比例放大 10 倍',
    englishCaption:'Magellan radar terrain reconstruction · simulated color, vertical scale exaggerated 10×',
    credit:'NASA/JPL · PIA00106'},
  'great-red-spot': {file:'great-red-spot.jpg',
    caption:'朱诺号增强色影像 · 大红斑与相邻云系',
    englishCaption:'Juno enhanced-color image · Great Red Spot and surrounding clouds',
    credit:'NASA/JPL-Caltech/SwRI/MSSS; Kevin M. Gill (CC BY) · PIA23606'},
  'occator': {file:'occator.jpg',
    caption:'黎明号可见光与红外合成图 · 伪彩色突出坑内亮斑',
    englishCaption:'Dawn visible and infrared composite · false color highlights bright deposits',
    credit:'NASA/JPL-Caltech/UCLA/MPS/DLR/IDA · PIA24021'},
  'ahuna': {file:'ahuna.jpg',
    caption:'黎明号影像重建 · 阿胡纳山侧视图',
    englishCaption:'Reconstructed from Dawn imagery · side view of Ahuna Mons',
    credit:'NASA/JPL-Caltech/UCLA/MPS/DLR/IDA/PSI · PIA20349'},
  'valles-marineris': {file:'valles-marineris.jpg',
    caption:'水手号峡谷地形对照 · 左为地形阴影图，右为火星全球勘探者号合成色斜视影像',
    englishCaption:'Valles Marineris comparison · shaded relief at left and a synthetic-color oblique view from Mars Global Surveyor at right',
    credit:'NASA/JPL/Malin Space Science Systems · PIA00992'},
  'perseverance-landing': {file:'perseverance-landing.jpg',
    caption:'火星勘测轨道飞行器伪彩色影像 · 毅力号与着陆喷流吹走尘埃留下的痕迹',
    englishCaption:'Mars Reconnaissance Orbiter false-color image · Perseverance and dust disturbed by the landing thrusters',
    credit:'NASA/JPL-Caltech/University of Arizona · PIA24427'},
  'gale-crater': {file:'gale-crater.jpg',
    caption:'轨道影像与高程重建 · 盖尔撞击坑内的夏普山斜视图',
    englishCaption:'Orbital imagery and elevation reconstruction · oblique view of Mount Sharp in Gale Crater',
    credit:'NASA/JPL-Caltech/ESA/DLR/FU Berlin/MSSS · PIA15292'},
  'grand-canyon': {file:'grand-canyon.jpg',
    caption:'Terra 卫星影像 · 左为真彩色俯视，右为红蓝立体合成',
    englishCaption:'Terra satellite imagery · true-color overhead view at left and red–blue stereo composite at right',
    credit:'NASA/GSFC/LaRC/JPL, MISR Team · PIA03402'},
  'stickney': {file:'stickney.jpg',
    caption:'火星全球勘探者号实拍 · 火卫一的斯蒂克尼撞击坑及陡峭坑壁',
    englishCaption:'Mars Global Surveyor photograph · Stickney Crater and its steep walls on Phobos',
    credit:'NASA/JPL/Malin Space Science Systems · PIA01335'},
  'pwyll-context': {file:'pwyll-context.jpg',
    caption:'伽利略号影像拼图 · 明亮放射纹来自普威尔撞击坑，细部图展示附近冰面',
    englishCaption:'Galileo image mosaic · bright rays from Pwyll Crater and a close-up of nearby ice',
    credit:'NASA/JPL/University of Arizona · PIA01296'},
  'saturn-hexagon': {file:'saturn-hexagon.jpg',
    caption:'卡西尼号伪彩色影像 · 六边形急流环绕北极涡旋',
    englishCaption:'Cassini false-color image · the hexagonal jet surrounds the north polar vortex',
    credit:'NASA/JPL-Caltech/SSI · PIA14946'},
  'saturn-rings': {file:'saturn-rings.jpg',
    caption:'旅行者号彩色影像 · 土星环、卡西尼环缝及光环投影',
    englishCaption:'Voyager color image · Saturn’s rings, the Cassini Division and ring shadows',
    credit:'NASA/JPL/USGS · PIA00335'},
  'titan-north-seas': {file:'titan-north-seas.jpg',
    caption:'卡西尼号雷达着色拼图 · 土卫六北极湖海，蓝黑区域为液体表面',
    englishCaption:'Cassini colorized radar mosaic · Titan’s northern lakes and seas appear blue or black',
    credit:'NASA/JPL-Caltech/ASI/USGS · PIA17655'},
  'enceladus-tiger-stripes': {file:'enceladus-tiger-stripes.jpg',
    caption:'卡西尼号可见光影像 · 恩克拉多斯南极平行的「虎纹」裂隙群局部',
    englishCaption:'Cassini visible-light image · part of the parallel tiger-stripe fractures near Enceladus’s south pole',
    credit:'NASA/JPL/Space Science Institute · PIA06247'},
  'sputnik-planitia': {file:'sputnik-planitia.jpg',
    caption:'新视野号增强色影像 · 冥王星心形亮区西侧的氮冰平原',
    englishCaption:'New Horizons enhanced-color image · nitrogen-ice plain in the western lobe of Pluto’s heart',
    credit:'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute · PIA20007'},
  'tombaugh-regio': {file:'tombaugh-closeup.jpg',
    caption:'新视野号观测 · 左图黄框标出汤博区内的取景位置，右图放大斯普特尼克平原东南缘的密集凹坑',
    englishCaption:'New Horizons observations · the yellow box locates the close-up within Tombaugh Regio. The right panel shows pits near the southeast edge of Sputnik Planitia.',
    credit:'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute · PIA20212'},
  'caloris': {file:'caloris.jpg',
    caption:'水手 10 号飞越影像拼图 · 水星卡洛里盆地',
    englishCaption:'Mariner 10 flyby photomosaic · Mercury’s Caloris Basin',
    credit:'NASA/JPL · PIA03102'},
  'apollo-11-footprint': {file:'apollo-11-footprint.jpg',
    caption:'阿波罗 11 号月面实拍 · 奥尔德林拍摄的月壤靴印',
    englishCaption:'Apollo 11 surface photograph · a bootprint in the lunar soil photographed by Buzz Aldrin',
    credit:'NASA · PIA24439'},
  'huygens-descent': {file:'huygens-descent.jpg',
    caption:'惠更斯号下降影像拼图 · 山脊与汇入主河道的支流状地形',
    englishCaption:'Huygens descent image mosaic · ridges and branching channels feeding a main channel',
    credit:'NASA/JPL/ESA/University of Arizona · PIA07236'},
  'earth-himalayas': {file:'earth-himalayas.jpg',
    caption:'奋进号观测 · 上为珠峰地区伪彩色雷达影像，下为同一区域的光学照片',
    englishCaption:'Space Shuttle Endeavour observations · false-color radar above and an optical photograph of the Everest region below',
    credit:'NASA/JPL · PIA01301'},
  'earth-amazon': {file:'earth-amazon.jpg',
    caption:'奋进号伪彩色雷达影像 · 巴西马瑙斯附近的内格罗河与索利蒙伊斯河汇流区，两幅图摄于不同季节',
    englishCaption:'Space Shuttle Endeavour false-color radar images · the Rio Negro and Solimões around their confluence near Manaus in two seasons',
    credit:'NASA/JPL · PIA01735'},
  'earth-sahara': {file:'earth-sahara.jpg',
    caption:'航天飞机伪彩色雷达影像 · 埃及西部的纵向沙丘与丘间出露的沉积岩',
    englishCaption:'Space Shuttle false-color radar image · longitudinal dunes and exposed sedimentary rock in western Egypt',
    credit:'NASA/JPL · PIA01822'},
  'earth-tibet': {file:'earth-tibet.jpg',
    caption:'雷达测高数据生成的阴影地形图 · 青藏高原西部，颜色表示海拔',
    englishCaption:'Shaded relief from radar elevation data · western Tibetan Plateau, colored by height',
    credit:'NASA/JPL · PIA04969'},
  'earth-great-barrier-reef': {file:'earth-great-barrier-reef.jpg',
    caption:'Terra 卫星真彩色影像 · 昆士兰中部海岸外的大堡礁南段',
    englishCaption:'Terra true-color image · part of the southern Great Barrier Reef off central Queensland',
    credit:'NASA/GSFC/LaRC/JPL, MISR Team · PIA03401'},
  'earth-rift': {file:'earth-rift.jpg',
    caption:'Terra 卫星 ASTER 影像 · 肯尼亚博戈里亚湖附近的裂谷、断崖与湖泊',
    englishCaption:'Terra ASTER image · rift valley, escarpments and lakes near Lake Bogoria, Kenya',
    credit:'NASA/GSFC/METI/ERSDAC/JAROS, and U.S./Japan ASTER Science Team · PIA11082'},
  'earth-urubamba': {file:'earth-urubamba.jpg',
    caption:'Terra 卫星 ASTER 影像 · 马丘比丘所在的安第斯山脊和乌鲁班巴河谷',
    englishCaption:'Terra ASTER image · the Andean ridge at Machu Picchu and the Urubamba Valley',
    credit:'NASA/GSFC/METI/ERSDAC/JAROS, and U.S./Japan ASTER Science Team · PIA03853'},
  'earth-hofsjokull': {file:'earth-hofsjokull.jpg',
    caption:'Terra 卫星影像 · 图上半部为冰岛中部真彩色俯视图，霍夫斯冰盖在中心稍上方；下半部为红蓝立体图',
    englishCaption:'Terra satellite image · true-color central Iceland above, with Hofsjökull just above center in that panel; red–blue stereo view below',
    credit:'NASA/GSFC/LaRC/JPL, MISR Team · PIA03426'}
};

const svgNS='http://www.w3.org/2000/svg';
function createFeatureMarker(feature){
  const button=document.createElement('button');
  button.type='button';
  button.className='surface-marker';
  button.textContent=feature.name;
  $('#labels').appendChild(button);

  const line=document.createElementNS(svgNS,'line');
  const dot=document.createElementNS(svgNS,'circle');
  line.classList.add('feature-leader');
  dot.classList.add('feature-dot');
  dot.setAttribute('r','2.5');
  $('#featureLines').append(line,dot);

  const marker={...feature,button,line,dot};
  setFeatureMarkerVisible(marker,false);
  button.onclick=()=>openFeatureMarker(marker);
  return marker;
}
function setFeatureMarkerVisible({button,line,dot},visible){
  button.style.display=line.style.display=dot.style.display=visible?'block':'none';
}
function openFeatureMarker(f){
  const note=f.extraId||cgMode&&f.cgCoordinates?' 假想贴图上的标记为近似位置。'
    :f.moon&&(f.moon.map==='rocky'||f.moon.map.includes('-art')||f.moon.map.includes('-ai-'))?' 当前贴图含艺术化或假想部分，纹理细节未必对应实测地貌。':'';
  showFeatureObservation(f.name,f.description+note,locationImages[f.imageId]);
}
const features=featureSpecs.map(([id,name,lat,lon,description,,,cgCoordinates,imageId])=>{
  const moon=moons.find(x=>x.name===(id==='moon'?'月球':id==='titan'?'土卫六 · 泰坦':id))||null;
  const d=moon?moon.d:data.find(x=>x.id===id);
  return createFeatureMarker({d,moon,extraId:d?null:id,name,lat,lon,description,cgCoordinates,imageId});
});
const ringFeatureSpecs=[
  ['saturn',1.77,'土星光环','土星明亮的主环主要由水冰颗粒组成，夹有少量尘埃和岩屑。颗粒各自沿轨道绕土星运行。A 环和 B 环之间是较暗的卡西尼环缝，其位置与卫星米玛斯的轨道共振有关。土卫二喷出的部分冰粒会补给更外围、弥散的 E 环。','Saturn’s rings','Saturn’s bright main rings consist mostly of water-ice particles, with some dust and rocky debris. The particles each orbit Saturn. The dark Cassini Division separates the A and B rings, and its location is linked to an orbital resonance with Mimas. Some grains ejected by Enceladus feed the diffuse outer E ring.','saturn-rings'],
  ['uranus',2,'天王星光环','天王星的许多内环狭窄而暗，ε（艾普西隆）环尤其醒目。早期研究人员在天王星掩星前后观察到星光短暂变暗，由此发现环。韦布望远镜的近红外图像可分辨多道环带。模拟器提高了环的亮度，便于观察倾斜的环面。','Uranus’s rings','Many of Uranus’s inner rings are narrow and dark, with the epsilon ring especially prominent. Early observers discovered rings when a star briefly dimmed before and after Uranus passed in front of it. Webb’s near-infrared images resolve several bands. The simulator brightens the rings so the tilted ring plane is easier to see.'],
  ['jupiter',1.8,'木星光环','木星光环由内侧尘埃晕、狭窄主环和外侧薄纱环组成。细尘会散射阳光，因此从逆光方向较容易看到。观测表明，尘粒可能来自微流星体撞击内侧小卫星时溅起的物质。模拟器提高了环的亮度。','Jupiter’s rings','Jupiter’s rings include an inner dust halo, a narrow main ring and outer gossamer rings. Fine dust scatters sunlight, so the rings are easier to see when backlit. Observations suggest that impacts on small inner moons supply the dust. The simulator brightens the rings for visibility.']
];
for(const [id,radius,name,description,,,imageId] of ringFeatureSpecs){
  const d=data.find(body=>body.id===id);
  features.push(createFeatureMarker({d,ring:d.rings,ringRadius:radius*d.displayRadius,name,description,imageId}));
}
const coronaFeature=createFeatureMarker({
  name:'日冕',
  imageId:'solar-corona',
  description:'日冕是太阳最外层的稀薄大气，温度可超过百万摄氏度。带电粒子的运动受到磁场引导，形成向外伸展的冕流等结构。日全食时，月球遮住明亮的光球，才容易用肉眼看到白色日冕。标记指向模拟器中的一处冕流。',
  englishDescription:'The corona is the Sun’s tenuous outer atmosphere, where temperatures can exceed one million degrees Celsius. Magnetic fields guide the motion of charged particles, producing features such as outward streamers. During a total solar eclipse, the Moon blocks the bright photosphere and reveals the white corona. The marker points to a simulated streamer.'
});
function hideFeatureInfo(){$('#featureInfo').hidden=true}
function showFeatureObservation(title,description,photo){
  $('#observation').hidden=true;
  $('#featureInfoTitle').textContent=title;
  $('#featureInfoText').textContent=description;
  const figure=$('#featureFigure'), image=$('#featureImage');
  figure.hidden=!photo;
  if(photo){
    $('#featureCaption').textContent=photo.caption;
    $('#featureCredit').textContent=photo.credit;
    image.src='assets/locations/'+photo.file;
  }else{
    image.removeAttribute('src');
  }
  const card=$('#featureInfo');
  card.hidden=false;
  card.scrollTop=0;
}
$('#featureImage').onerror=()=>$('#featureFigure').hidden=true;
$('#closeFeatureInfo').onclick=hideFeatureInfo;
function showObservation(type,title,description){$('#observation-type').textContent=type;$('#observation-title').textContent=title;$('#observation-text').textContent=description;$('#observation').hidden=false}
$('#closeObservation').onclick=()=>$('#observation').hidden=true;
function showSatelliteProfile(m){$('#detail-kicker').textContent='SATELLITE PROFILE / 卫星档案';$('#detail-title').textContent=m.name;$('#detail-english').textContent='NATURAL SATELLITE';$('#detail-description').textContent=moonDescriptions[m.name][0]+(m.map.includes('-ai-')?moonCGNote:'');$('#stats').innerHTML=`<div class="stat"><span>平均直径</span><strong>约 ${moonDiameters[m.name].toLocaleString('zh-CN')} km</strong></div><div class="stat"><span>轨道半长轴</span><strong>约 ${moonOrbitKm[m.name].toLocaleString('zh-CN')} km</strong></div><div class="stat"><span>公转周期</span><strong>${Math.abs(m.period)} 天</strong></div><div class="stat"><span>母星</span><strong>${m.d.cn}</strong></div>`;$('#observation').hidden=true}
function cameraTowardSun(position,angle=0){const direction=position.clone().negate().normalize().applyAxisAngle(new T.Vector3(0,1,0),angle);cameraAim={az:Math.atan2(direction.x,direction.z),el:Math.asin(Math.max(-1,Math.min(1,direction.y)))}}
function focusSatellite(m){hideFeatureInfo();if(cgMode)chooseSurfaceMode(false);trackedFeature=null;if(focus!==m.d)select(m.d,true);else{setPlaybackSpeed(realTimeRate);if(window.playTravelSound)window.playTravelSound()}focusMoon=m;if(m.name==='卡戎')charonLabelView(m);else cameraTowardSun(m.m.position,.42);focusOffset.set(0,0,0);desiredDist=Math.max(m.size*3.2,realSizeMode?m.size*3.2:.48);systemMode='moon';$('#texture-note').textContent=m.map.includes('-ai-')?'2K 艺术化 CG 假想贴图':m.map==='rocky'?'CG 假想材质':m.map.includes('-art')?'4K 观测图 + 局部 CG 假想细节':'4K 卫星贴图';moonGroup.visible=true;document.querySelector('[data-layer="moons"]').checked=true;syncViewButtons();moonButtons();featureButtons();updateCatalog();syncSurfaceModes();showSatelliteProfile(m);$('#header-mode').textContent=m.name;syncNavigation();if(isNarrowViewport()){setCatalogOpen(false);setDetailsOpen(false)}}
function featureVector(f){
  const [latitude,longitude]=(cgMode&&f.cgCoordinates)||[f.lat,f.lon];
  const lat=latitude*radians,lon=longitude*radians;
  return new T.Vector3(Math.cos(lat)*Math.cos(lon),Math.sin(lat),-Math.cos(lat)*Math.sin(lon));
}
function charonLabelView(m){
  const look=featureVector({lat:27,lon:49}).applyQuaternion(m.m.quaternion);
  cameraAim={az:Math.atan2(look.x,look.z),el:Math.asin(look.y)};
}
function featureMesh(f){return f.extraId?window.extraCurrent.model:f.moon?f.moon.m:f.d.mesh}
function featureInCurrentView(f){
  if(f.extraId)return window.extraCurrent?.id===f.extraId;
  return !!focus&&(f.moon?f.moon===focusMoon:!focusMoon&&f.d===focus);
}
function aimAtSurfaceFeature(f){
  const mesh=featureMesh(f), center=mesh.getWorldPosition(new T.Vector3());
  const normal=mesh.localToWorld(featureVector(f)).sub(center).normalize();
  spherical.az=Math.atan2(normal.x,normal.z);
  spherical.el=usesPlutoOrbitFrame()?Math.atan2(normal.y,Math.hypot(normal.x,normal.z))
    :Math.max(-1.52,Math.min(1.52,Math.asin(normal.y)));
}
function ringFeatureDistance(f){
  const extent=f.ring.geometry.parameters.outerRadius*f.d.axis.scale.x;
  return surfaceDistance(f.d,extent);
}
function focusRingFeature(f){
  if(systemMode!=='surface'||focusMoon)showSurface();
  trackedFeature=f;
  focusOffset.set(0,0,0);

  // Keep the viewer on the same side of the ring and open the rings by roughly 30 degrees.
  const direction=f.ring.worldToLocal(camera.position.clone());
  const side=direction.z<0?-1:1;
  direction.z=0;
  if(direction.lengthSq()<.000001)direction.set(1,0,0);
  direction.normalize().setZ(side*.6).applyQuaternion(f.ring.getWorldQuaternion(new T.Quaternion())).normalize();
  cameraAim={az:Math.atan2(direction.x,direction.z),el:Math.asin(direction.y)};
  desiredDist=ringFeatureDistance(f);
  openFeatureMarker(f);
}
function focusFeature(f){
  if(cgMode&&!f.cgCoordinates)chooseSurfaceMode(false);
  if(f.ring){
    if(focus!==f.d)select(f.d,true);
    focusRingFeature(f);
    return;
  }
  if(!f.extraId){
    if(f.moon){if(focusMoon!==f.moon)focusSatellite(f.moon)}else{if(focus!==f.d)select(f.d,true);if(focusMoon){focusMoon=null;systemMode='surface';moonButtons();featureButtons();syncSurfaceModes()}}
    desiredDist=f.moon?Math.max(f.moon.size*3.3,realSizeMode?f.moon.size*3.3:.48):Math.max(f.d.r*3.3,realSizeMode?f.d.r*3.3:3);
  }else{
    desiredDist=window.extraCurrent.distance;
  }
  cameraAim=null;
  trackedFeature=f;
  focusOffset.set(0,0,0);
  scene.updateMatrixWorld(true);
  aimAtSurfaceFeature(f);
  syncViewButtons();
  openFeatureMarker(f);
}
function featureButtons(){
  const box=$('#featureList');
  box.replaceChildren();
  const solarView=window.extraCurrent?.id==='corona';
  const visibleFeatures=solarView?[coronaFeature]:features.filter(featureInCurrentView);
  if(!visibleFeatures.length){
    const note=document.createElement('span');
    note.className='moon-empty';
    note.textContent='暂无位置标签';
    box.appendChild(note);
  }
  for(const f of visibleFeatures){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=f.name;
    button.onclick=()=>solarView?openFeatureMarker(f):focusFeature(f);
    box.appendChild(button);
  }
}

const overviewDescription='太阳系约在 46 亿年前由气体和尘埃形成，太阳集中了系统中绝大部分质量。由内向外依次是四颗岩质行星、小行星主带、两颗气态巨行星和两颗冰巨行星。海王星外有柯伊伯带，太阳风塑造的日球层还会延伸得更远。奥尔特云是根据长周期彗星推断的遥远区域。模拟器压缩了轨道间距，便于把不同区域放在同一画面中比较。';
const solarStats='<div class="stat"><span>中心恒星</span><strong>太阳 · G2V</strong></div><div class="stat"><span>行星</span><strong>8 颗</strong></div><div class="stat"><span>小行星主带</span><strong>约 2.1–3.3 AU</strong></div><div class="stat"><span>柯伊伯带</span><strong>约 30–50 AU</strong></div><div class="stat"><span>日球层顶</span><strong>约 120 AU</strong></div><div class="stat"><span>奥尔特云</span><strong>位置为估计</strong></div>';
function select(d,enter=false){if(window.extraCurrent&&!enter)overview(true);hideFeatureInfo();if(window.extraDeactivate)window.extraDeactivate();selected=d;document.querySelectorAll('.planet-item').forEach(e=>e.classList.toggle('selected',e.dataset.id===d.id));$('#detail-kicker').textContent='PLANETARY PROFILE / 行星档案';$('#detail-number').innerHTML=String(data.indexOf(d)+1).padStart(2,'0')+' <span>/ 10</span>';$('#detail-title').textContent=d.cn;$('#detail-english').textContent=d.en;$('#detail-description').textContent=d.desc;$('#texture-note').textContent=d.mapNote;$('#stats').innerHTML=`<div class="stat"><span>平均直径</span><strong>${d.diam}</strong></div><div class="stat"><span>公转周期</span><strong>${(d.year/365.25).toFixed(d.year<365?2:1)} 年</strong></div><div class="stat"><span>距离太阳</span><strong>${d.au} AU</strong></div><div class="stat"><span>温度</span><strong>${d.temp}</strong></div><div class="stat"><span>自转周期</span><strong>${Math.abs(d.day)<2?(Math.abs(d.day)*24).toFixed(1)+' 小时':Math.abs(d.day).toFixed(1)+' 天'}${d.day<0?' · 逆行':''}</strong></div><div class="stat"><span>轴倾角</span><strong>${d.tilt}°</strong></div><div class="stat"><span>已展示卫星</span><strong>${moons.filter(m=>m.d===d).length} 颗</strong></div>`;$('#enter').hidden=false;$('#enter').innerHTML='飞临 <span>↗</span>';if(enter)enterFocus();else{syncNavigation();if(isNarrowViewport()){const p=$('.details .profile-info');if(p)p.open=false;setDetailsOpen(true)}}}
function syncSystemVisibility(){
  for(const d of data)d.pivot.visible=!focus||d===focus;
  sun.visible=!focus;asteroidGroup.visible=!focus&&document.querySelector('[data-layer="asteroids"]').checked;kuiperGroup.visible=!focus&&document.querySelector('[data-layer="kuiper"]').checked;helioGroup.visible=!focus&&document.querySelector('[data-layer="heliosphere"]').checked;orbitGroup.visible=!focus&&document.querySelector('[data-layer="orbits"]').checked;systemLight.visible=!!focus||lightingMode==='bright';
}
function moonButtons(){const list=$('#moonList');list.replaceChildren();let own=moons.filter(m=>m.d===focus);if(!own.length){let note=document.createElement('span');note.className='moon-empty';note.textContent=focus.id==='chiron'?'未展示卫星':'没有天然卫星';list.appendChild(note);return}for(const m of own){let b=document.createElement('button');b.textContent=m.name;b.classList.toggle('active',focusMoon===m);b.onclick=()=>focusSatellite(m);list.appendChild(b)}}
function syncViewButtons(){syncNavigation();$('#surfaceView').classList.toggle('active',systemMode==='surface');$('#systemView').classList.toggle('active',systemMode==='system')}
function showSurface(recenterPluto){hideFeatureInfo();if(!focus)return;const showPlutoHeart=focus.id==='pluto'&&(recenterPluto===true||cgMode||systemMode!=='surface'||!!focusMoon);if(systemMode!=='surface'||focusMoon)setPlaybackSpeed(realTimeRate);setEarthLightPreset(null);if(focusMoon){select(focus,false);$('#enter').hidden=true;}if(cgMode)chooseSurfaceMode(false);$('#texture-note').textContent=focus.mapNote;trackedFeature=null;$('#observation').hidden=true;focusMoon=null;focusOffset.set(0,0,0);systemMode='surface';desiredDist=surfaceDistance(focus);$('#header-mode').textContent=focus.cn+' · 独立系统';syncViewButtons();moonButtons();featureButtons();syncSurfaceModes();if(showPlutoHeart)chooseSurfaceMode(true)}
function showSystem(){hideFeatureInfo();if(!focus)return;if(focusMoon){select(focus,false);$('#enter').hidden=true;}if(cgMode)chooseSurfaceMode(false);$('#texture-note').textContent=focus.mapNote;trackedFeature=null;$('#observation').hidden=true;focusMoon=null;focusOffset.set(0,0,0);systemMode='system';let own=moons.filter(m=>m.d===focus);let outer=own.length?Math.max(...own.map(m=>systemMoonDistance(m)+m.size)):focus.r*2.5;desiredDist=Math.max(outer*3.8,focus.r*7);syncViewButtons();moonButtons();featureButtons();syncSurfaceModes()}
function enterFocus(){if(!selected)return;setPlaybackSpeed(realTimeRate);rememberOverview();if(window.playTravelSound)window.playTravelSound();if(cgMode)chooseSurfaceMode(false);focus=selected;$('#earthLightViews').hidden=focus.id!=='earth';for(const m of moons.filter(x=>x.d===focus&&x.map!=='rocky')){m.m.material.map=tex(m.map);m.m.material.needsUpdate=true}$('#venusControls').hidden=focus.id!=='venus';focusMoon=null;cameraTowardSun(selected.pivot.position,selected.id==='saturn'?.33:.17);if(selected.id==='saturn')cameraAim.el=.28;desiredTarget.copy(selected.pivot.position);$('#header-mode').textContent=selected.cn+' · 独立系统';$('#detail-kicker').textContent='PLANETARY SYSTEM / 星体系统';$('#system-controls').hidden=false;$('#enter').hidden=true;syncSystemVisibility();showSurface(focus.id==='pluto');updateCatalog();if(focus.id==='venus')updateVenus();if(isNarrowViewport()){setCatalogOpen(false);setDetailsOpen(false)}}
function overview(silent){if(silent!==true&&(focus||window.extraCurrent)){setPlaybackSpeed(realTimeRate);if(window.playTravelSound)window.playTravelSound()}cameraAim=null;hideFeatureInfo();if(window.extraDeactivate)window.extraDeactivate();if(cgMode)chooseSurfaceMode(false);$('#surfaceDetailControls').hidden=true;trackedFeature=null;focus=null;focusMoon=null;focusOffset.set(0,0,0);selected=null;hoveredBody=null;if(overviewView){desiredTarget.copy(overviewView.target);desiredDist=overviewView.dist;cameraAim={az:overviewView.az,el:overviewView.el};overviewView=null}syncSystemVisibility();document.querySelectorAll('.planet-item').forEach(e=>e.classList.remove('selected'));$('#header-mode').textContent='太阳系全景';$('#detail-kicker').textContent='SOLAR SYSTEM / 太阳系';$('#detail-number').innerHTML='00 <span>/ 10</span>';$('#detail-title').textContent='太阳系';$('#detail-english').textContent='THE SOLAR SYSTEM';$('#detail-description').textContent=overviewDescription;$('#texture-note').textContent='距离与天体尺寸已调整，方便观察';$('#stats').innerHTML=solarStats;$('#system-controls').hidden=true;$('#earthLightViews').hidden=true;$('#venusControls').hidden=true;$('#observation').hidden=true;$('#enter').hidden=true;updateCatalog();syncNavigation();if(isNarrowViewport())setDetailsOpen(false)}
$('#backToPlanet').onclick=()=>{showSurface();if(!trackedFeature?.artFocus)cameraTowardSun(focus.pivot.position,.17)};$('#surfaceView').onclick=showSurface;$('#systemView').onclick=showSystem;
function setEarthLightPreset(mode){
  document.querySelectorAll('[data-earth-light]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.earthLight===mode)));
}
function earthLightView(mode){if(!focus||focus.id!=='earth')return;cameraAim=null;if(focusMoon)showSurface();setEarthLightPreset(mode);trackedFeature=null;focusOffset.set(0,0,0);const dir=focus.pivot.position.clone().negate().normalize();if(mode==='night')dir.negate();if(mode==='terminator')dir.crossVectors(inertialNorth,dir).normalize();cameraAim={az:Math.atan2(dir.x,dir.z),el:Math.asin(dir.y)};desiredDist=surfaceDistance(focus)}document.querySelectorAll('[data-earth-light]').forEach(b=>b.onclick=()=>earthLightView(b.dataset.earthLight));
let venusRadar=false;function updateVenus(){const v=data.find(d=>d.id==='venus');v.mesh.material.map=tex(venusRadar?'venus8k':'venus4k_clouds');v.mesh.material.bumpMap=venusRadar?tex('venus8k_bump'):null;v.mesh.material.bumpScale=venusRadar?.012:0;v.mesh.material.needsUpdate=true;$('#venusCloud').classList.toggle('active',!venusRadar);$('#venusRadar').classList.toggle('active',venusRadar);if(focus===v)$('#texture-note').textContent=venusRadar?'8K 雷达地表 · 云层已隐藏':'4K 可见光云顶'}$('#venusCloud').onclick=()=>{venusRadar=false;updateVenus()};$('#venusRadar').onclick=()=>{venusRadar=true;updateVenus()};

const submenus=new Map();
function updateCatalog(){for(const [d,entry] of submenus){const expanded=entry.manual||focus===d;entry.panel.hidden=!expanded;entry.toggle.setAttribute('aria-expanded',String(expanded));entry.toggle.textContent=expanded?'−':'+';entry.panel.querySelectorAll('button').forEach(x=>x.classList.toggle('active',focusMoon&&x.dataset.moon===focusMoon.name))}}
const catalogData=data.filter(d=>d.id!=='chiron');for(let i=0;i<catalogData.length;i++){const d=catalogData[i],row=document.createElement('div'),b=document.createElement('button');row.className='planet-row';b.className='planet-item';b.dataset.id=d.id;b.innerHTML=`<span class="idx">${String(i+1).padStart(2,'0')}</span><span class="planet-dot" style="background:#${d.color.toString(16).padStart(6,'0')}"></span><span class="planet-name">${d.cn}</span><span class="planet-en">${d.en}</span>`;b.addEventListener('click',()=>select(d,true));row.appendChild(b);const own=moons.filter(m=>m.d===d);if(own.length){const toggle=document.createElement('button'),panel=document.createElement('div');toggle.className='submenu-toggle';toggle.setAttribute('aria-label','展开'+d.cn+'卫星');toggle.setAttribute('aria-expanded','false');toggle.textContent='+';panel.className='moon-submenu';panel.hidden=true;for(const m of own){const mb=document.createElement('button');mb.textContent=m.name;mb.dataset.moon=m.name;mb.onclick=()=>focusSatellite(m);panel.appendChild(mb)}const entry={toggle,panel,manual:false};submenus.set(d,entry);toggle.onclick=()=>{entry.manual=!(!panel.hidden);if(focus===d&&!panel.hidden){entry.manual=false;panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='+'}else updateCatalog()};row.appendChild(toggle);$('#planetList').append(row,panel)}else $('#planetList').appendChild(row)}
$('#enter').onclick=()=>{if(window.extraSelected)window.extraFocus(window.extraSelected);else enterFocus()};
$('#overview').onclick=overview;
const isNarrowViewport=()=>innerWidth<=940;
const catalogToggle=$('#catalogToggle'),detailsPanel=$('#detailsPanel'),detailsToggle=$('#detailsToggle'),closeDetails=$('#closeDetails');
function setDetailsOpen(open){
  if(!detailsPanel||!detailsToggle)return;
  detailsPanel.classList.toggle('mobile-collapsed',!open);
  detailsToggle.setAttribute('aria-expanded',String(open));
  if(open&&isNarrowViewport()&&!$('#catalog').hidden)setCatalogOpen(false);
  requestAnimationFrame(()=>{if(typeof updateLabelAreas==='function')updateLabelAreas();});
}
function setCatalogOpen(open){
  $('#catalog').hidden=!open;
  catalogToggle.setAttribute('aria-expanded',String(open));
  if(open&&isNarrowViewport()&&detailsPanel&&!detailsPanel.classList.contains('mobile-collapsed'))setDetailsOpen(false);
  requestAnimationFrame(()=>{if(typeof updateLabelAreas==='function')updateLabelAreas();});
}
catalogToggle.onclick=()=>setCatalogOpen($('#catalog').hidden);
if(detailsToggle)detailsToggle.onclick=()=>setDetailsOpen(detailsPanel.classList.contains('mobile-collapsed'));
if(closeDetails)closeDetails.onclick=()=>setDetailsOpen(false);
setCatalogOpen(innerWidth>940);
setDetailsOpen(!isNarrowViewport());
window.setSolarDetailsOpen=setDetailsOpen;
window.setSolarCatalogOpen=setCatalogOpen;
function updateTimeControls(){
  $('#play').textContent=playing?'Ⅱ':'▶';
  $('#play').setAttribute('aria-label',playing?'暂停':'播放');
  $('#speedSelect').value=speed===realTimeRate?'real':String(speed);
  $('#slowObserve').setAttribute('aria-pressed',String(speed===.01));
}
$('#play').onclick=()=>{playing=!playing;lastTime=null;updateTimeControls()};
function setPlaybackSpeed(rate){if(speed!==rate)lastTime=null;speed=rate;updateTimeControls()}
const dateDisplay=$('#date');
function resetSimulationClock(){
  epoch=Date.now();
  simDays=0;
  lastTime=null;
  setPlaybackSpeed(realTimeRate);
  showSimulationDate();
}
function showSimulationDate(){
  const date=new Date(epoch+simDays*dayMilliseconds);
  const pad=n=>String(n).padStart(2,'0');
  const text=Number.isNaN(date.getTime())?'—':date.getFullYear()+'/'+pad(date.getMonth()+1)+'/'+pad(date.getDate())+' '+pad(date.getHours())+':'+pad(date.getMinutes())+(speed===realTimeRate?':'+pad(date.getSeconds()):'');
  if(dateDisplay.textContent!==text)dateDisplay.textContent=text;
}
$('#resetTime').onclick=resetSimulationClock;
$('#speedSelect').onchange=e=>setPlaybackSpeed(e.target.value==='real'?realTimeRate:Number(e.target.value));
$('#slowObserve').onclick=()=>setPlaybackSpeed(.01);
function setImageSettings(open){$('#imageSettings').hidden=!open;$('#imageSettingsButton').setAttribute('aria-expanded',String(open))}
$('#imageSettingsButton').onclick=()=>{if($('#imageSettings').hidden){$('#layers').hidden=true;if(!$('#audioPanel').hidden)$('#closeAudio').click()}setImageSettings($('#imageSettings').hidden)};
$('#closeImageSettings').onclick=()=>setImageSettings(false);
$('#audioButton').addEventListener('click',()=>{setImageSettings(false);$('#layers').hidden=true});
syncNavigation();
function toggleHud(){document.body.classList.toggle('hud-hidden');const hidden=document.body.classList.contains('hud-hidden');updateLabelAreas();$('#hudToggle').setAttribute('aria-label',hidden?'显示界面':'隐藏界面');if(hidden){$('#layers').hidden=true;$('#help').hidden=true;setImageSettings(false);if(!$('#audioPanel').hidden)$('#closeAudio').click();hideFeatureInfo()}}
$('#hudToggle').onclick=toggleHud;$('#hudRestore').onclick=toggleHud;
function applyRender(){const light=+$('#sunStrength').value/100,sat=+$('#saturation').value;sunLight.intensity=1.25*light;ambientLight.intensity=lightingMode==='bright'?.7:.13;hemiLight.intensity=lightingMode==='bright'?.28:.09;systemLight.visible=!!focus||lightingMode==='bright';systemLight.intensity=(lightingMode==='bright'?.65:.25)*light;$('#sunValue').textContent=Math.round(light*100)+'%';$('#saturationValue').textContent=sat+'%';renderer.toneMappingExposure=+$('#exposure').value;$('#exposureValue').textContent=renderer.toneMappingExposure.toFixed(2);for(const id of ['lightAz','lightEl'])$('#'+id+'Value').textContent=$('#'+id).value+'°';$('#temperatureValue').textContent=$('#temperature').value+' K';const kelvin=+$('#temperature').value/100;let rr=kelvin<=66?255:329.698727446*Math.pow(kelvin-60,-.1332047592),gg=kelvin<=66?99.4708025861*Math.log(kelvin)-161.1195681661:288.1221695283*Math.pow(kelvin-60,-.0755148492),bb=kelvin>=66?255:kelvin<=19?0:138.5177312231*Math.log(kelvin-10)-305.0447927307;const clamp=x=>Math.max(0,Math.min(255,x))/255;sunLight.color.setRGB(clamp(rr),clamp(gg),clamp(bb));systemLight.color.copy(sunLight.color);renderer.domElement.style.filter='saturate('+(sat/100)+') contrast(1.02)'}
$('#lightingToggle').onclick=()=>{lightingMode=lightingMode==='bright'?'contrast':'bright';const bright=lightingMode==='bright',label=bright?'全球体高亮':'明暗高对比';$('#lightingToggleLabel').textContent=label;$('#lightingToggle').setAttribute('aria-pressed',String(bright));$('#lightingToggle').setAttribute('aria-label','切换光照模式，当前为'+label);applyRender()};
for(const id of ['sunStrength','saturation','exposure','lightAz','lightEl','temperature'])$('#'+id).oninput=applyRender;$('#resetRender').onclick=()=>{$('#sunStrength').value=100;$('#saturation').value=103;$('#exposure').value=.8;$('#lightAz').value=0;$('#lightEl').value=0;$('#temperature').value=5800;applyRender()};applyRender();
let captureTimer;function captureMessage(message){const el=$('#captureStatus');el.textContent=message;el.hidden=false;clearTimeout(captureTimer);captureTimer=setTimeout(()=>el.hidden=true,5000)}
$('#screenshotButton').onclick=async()=>{const button=$('#screenshotButton');if(button.disabled)return;button.disabled=true;captureMessage('正在生成高清截图…');const oldRatio=renderer.getPixelRatio();try{const maxSide=renderer.capabilities.maxTextureSize;const ratio=Math.max(1,Math.min(2,maxSide/innerWidth,maxSide/innerHeight,4096/Math.max(innerWidth,innerHeight)));renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);renderer.render(scene,camera);const out=document.createElement('canvas');out.width=renderer.domElement.width;out.height=renderer.domElement.height;const ctx=out.getContext('2d');ctx.filter=renderer.domElement.style.filter||'none';ctx.drawImage(renderer.domElement,0,0);renderer.setPixelRatio(oldRatio);renderer.setSize(innerWidth,innerHeight,false);const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG 编码失败');if(window.saveEmbeddedSolarScreenshot){window.saveEmbeddedSolarScreenshot(blob);captureMessage('PNG 截图已下载');return}const response=await fetch('/api/screenshot',{method:'POST',headers:{'Content-Type':'image/png'},body:blob});if(!response.ok)throw Error('本地服务未能保存截图（请重新启动程序）');const result=await response.json();captureMessage('已保存至 screenshot/'+result.name)}catch(err){captureMessage('截图失败：'+err.message)}finally{renderer.setPixelRatio(oldRatio);renderer.setSize(innerWidth,innerHeight,false);button.disabled=false}};
// The bottom-bar buttons share the existing layer state and change handler.
for(const [buttonId,layer] of [['orbitToggle','orbits'],['namesToggle','labels'],['featuresToggle','features']]){const button=$('#'+buttonId),input=document.querySelector('[data-layer="'+layer+'"]');button.onclick=()=>{input.checked=!input.checked;input.dispatchEvent(new Event('change',{bubbles:true}));button.setAttribute('aria-pressed',String(input.checked))}}
$('#helpButton').onclick=()=>$('#help').hidden=false;$('#closeHelp').onclick=()=>$('#help').hidden=true;$('#help').onclick=e=>{if(e.target.id==='help')e.currentTarget.hidden=true};$('#layersButton').onclick=()=>{setImageSettings(false);if(!$('#audioPanel').hidden)$('#closeAudio').click();$('#layers').hidden=!$('#layers').hidden};$('#closeLayers').onclick=()=>$('#layers').hidden=true;document.querySelectorAll('[data-layer]').forEach(e=>e.onchange=()=>{let v=e.checked;switch(e.dataset.layer){case'orbits':orbitGroup.visible=v&&!focus;break;case'labels':showLabels=v;break;case'asteroids':asteroidGroup.visible=v&&!focus;break;case'kuiper':kuiperGroup.visible=v&&!focus;break;case'heliosphere':helioGroup.visible=v&&!focus;break;case'moons':moonGroup.visible=v;break;case'features':showFeatures=v;break;case'clouds':data.find(d=>d.id==='earth').clouds.visible=v;break;default:if(window.visualsToggle)window.visualsToggle(e.dataset.layer,v);break}});
const canvas=renderer.domElement,raycaster=new T.Raycaster();
let lastPick=null;
function pickBody(e){
  raycaster.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
  const visibleBodies=[sun,...bodies,...(window.extraRayObjects||[]),...moons.map(m=>m.m)];
  return raycaster.intersectObjects(visibleBodies).find(({object})=>{
    for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;
    return true;
  })?.object;
}
function zoomBy(factor){
  const radius=focusMoon?.size||focus?.r;
  const minimum=radius?radius*1.17+focusOffset.length():(window.extraCurrent?.cameraMinimum||(window.extraCurrent?.id==='corona'?8:3));
  if(factor<1&&radius)factor=Math.pow(factor,Math.min(1,desiredDist/(radius*4)));
  desiredDist=Math.max(minimum,Math.min(Math.max(1500,desiredDist),desiredDist*factor));
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.tabIndex=-1;
canvas.addEventListener('pointerdown',e=>{
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,button:e.button,moved:pointers.size>1};
  if(pointers.size===2){
    const [a,b]=pointers.values();lastPinch=Math.hypot(a.x-b.x,a.y-b.y);
  }
});
canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)){
    if(!focus&&!window.extraCurrent&&e.movementX*e.movementX+e.movementY*e.movementY>0){
      hoveredBody=pickBody(e)?.userData.body||null;
      canvas.style.cursor=hoveredBody?'pointer':'';
    }
    return;
  }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2){
    const [a,b]=pointers.values(), distance=Math.hypot(a.x-b.x,a.y-b.y);
    if(lastPinch&&distance)zoomBy(lastPinch/distance);
    lastPinch=distance;drag.moved=true;cameraAim=null;trackedFeature=null;return;
  }
  if(!drag||pointers.size!==1)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4)return;
  drag.moved=true;cameraAim=null;trackedFeature=null;
  if(focus?.id==='earth'&&!focusMoon&&document.querySelector('[data-earth-light][aria-pressed="true"]'))setEarthLightPreset(null);
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;
  if(drag.button===2&&isOverviewCamera()){
    lookAroundOverview(dx,dy);
  }else if(drag.button===2){
    const right=new T.Vector3().setFromMatrixColumn(camera.matrix,0);
    const up=new T.Vector3().setFromMatrixColumn(camera.matrix,1);
    focusOffset.addScaledVector(right,-dx*desiredDist*.0015).addScaledVector(up,dy*desiredDist*.0015);
    if(focus)focusOffset.clampLength(0,(focusMoon?.size||focus.r)*.5);
  }else{
    rotateSurfaceCamera(dx,dy);
  }
});
canvas.addEventListener('pointerleave',()=>{hoveredBody=null;canvas.style.cursor=''})
function finishPointer(e){
  if(!pointers.delete(e.pointerId))return;
  lastPinch=0;
  if(pointers.size){
    const [remaining]=pointers.values();
    drag={...drag,x:remaining.x,y:remaining.y,moved:true};
    return;
  }
  const click=e.type==='pointerup'&&drag&&!drag.moved&&e.button===0;
  drag=null;
  if(!click||focus)return;
  const object=pickBody(e);
  if(!object||object.userData.satellite){lastPick=null;return;}
  const double=lastPick?.object===object&&performance.now()-lastPick.time<420
    &&Math.hypot(e.clientX-lastPick.x,e.clientY-lastPick.y)<12;
  lastPick=double?null:{object,time:performance.now(),x:e.clientX,y:e.clientY};
  const extra=object===sun?window.extraLanguageObjects?.get('corona'):object.userData.aux;
  if(extra){if(double)window.extraFocus(extra);else window.extraInspect(extra.id)}
  else if(object.userData.body)select(object.userData.body,double);
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finishPointer);
canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  const multiplier=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
  zoomBy(Math.exp(Math.max(-240,Math.min(240,e.deltaY*multiplier))*.0014));
},{passive:false});
window.addEventListener('keydown',e=>{
  const activatesControl=e.target.closest?.('button:focus-visible,summary:focus-visible');
  if(movementCodes.has(e.code)&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&cameraCanTravel()&&(e.code!=='Space'||!activatesControl)){
    cameraKeys.add(e.code);
    if(e.code.startsWith('Key')||e.code==='Space')e.preventDefault();
    return;
  }
  if(e.key==='Escape'){
    if(document.body.classList.contains('hud-hidden'))toggleHud();
    else if(!$('#help').hidden)$('#help').hidden=true;
    else if(!$('#imageSettings').hidden)setImageSettings(false);
    else if(!$('#audioPanel').hidden)$('#closeAudio').click();
    else if(!$('#layers').hidden)$('#layers').hidden=true;
    else if(!$('#featureInfo').hidden)hideFeatureInfo();
    else if(focusMoon)$('#backToPlanet').click();
    else overview();
  }
  if(e.target.closest?.('input,select,textarea'))return;
  if(e.key.toLowerCase()==='h'&&!e.repeat)toggleHud();
  if(document.querySelector('.modal:not([hidden]),.popover:not([hidden])'))return;
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='KeyP'||(e.code==='Space'&&!isOverviewCamera()&&!e.target.closest?.('button,summary'))){
    e.preventDefault();
    if(!e.repeat)$('#play').click();
  }
});
window.addEventListener('keyup',e=>cameraKeys.delete(e.code));
window.addEventListener('blur',()=>cameraKeys.clear());
document.addEventListener('visibilitychange',()=>{if(document.hidden)cameraKeys.clear()});
window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(innerWidth,innerHeight);
  if(focus&&!focusMoon&&systemMode==='surface')desiredDist=Math.max(desiredDist,surfaceDistance(focus));
});
const navigationPanels=[...document.querySelectorAll('header,.bottom,#catalogToggle,#detailsToggle,.left,.details')];
let labelAreas=[];
function updateLabelAreas(){labelAreas=navigationPanels.map(el=>el.getBoundingClientRect()).filter(rect=>rect.width&&rect.height)}
const labelAreaObserver=new ResizeObserver(updateLabelAreas);
navigationPanels.forEach(el=>labelAreaObserver.observe(el));
window.addEventListener('resize',updateLabelAreas);
function labelFits(x,y,width,height){
  return x>4&&y>4&&x+width<innerWidth-4&&y+height<innerHeight-4&&
    !labelAreas.some(rect=>x+width>rect.left-5&&x<rect.right+5&&y+height>rect.top-5&&y<rect.bottom+5);
}
function placeFeatureMarker(f,screen,placed,allowLeft=false){
  if(screen.z<=-1||screen.z>=1||Math.abs(screen.x)>=1||Math.abs(screen.y)>=1)return false;

  const x=(screen.x*.5+.5)*innerWidth;
  const y=(.5-screen.y*.5)*innerHeight;
  const width=f.button.textContent.length*13+20;
  const right=Math.min(x+34,innerWidth-width-8);
  const alternatives=allowLeft?[right,x-width-34]:[right];
  for(const left of alternatives){
    let top=y-26;
    for(let attempt=0;attempt<18;attempt++){
      if(!placed.some(p=>left<p.x+p.width&&left+width>p.x&&top<p.y+25&&top+25>p.y))break;
      top+=24;
    }
    top=Math.max(18,Math.min(innerHeight-14,top));
    if(!labelFits(left,top-10,width,25))continue;

    placed.push({x:left,y:top,width});
    f.button.style.transform=`translate(${left}px,${top}px)`;
    f.line.setAttribute('x1',x);
    f.line.setAttribute('y1',y);
    f.line.setAttribute('x2',left<x?left+width:left);
    f.line.setAttribute('y2',top+8);
    f.dot.setAttribute('cx',x);
    f.dot.setAttribute('cy',y);
    return true;
  }
  return false;
}
const ringView=new T.Vector3(),ringPoint=new T.Vector3();
const ringLabelAngles=[0,Math.PI,.47,Math.PI-.47,.8,Math.PI-.8];
function placeRingFeature(f,placed){
  const ring=f.ring;
  if(!ring.visible)return false;

  ring.worldToLocal(ringView.copy(camera.position));
  const viewAngle=Math.atan2(ringView.y,ringView.x);
  // Start with the two extrema of the ring, then try points on its near side.
  for(const angle of ringLabelAngles){
    const az=viewAngle+Math.PI/2-angle;
    ringPoint.set(f.ringRadius*Math.cos(az),f.ringRadius*Math.sin(az),0)
      .applyMatrix4(ring.matrixWorld).project(camera);
    if(placeFeatureMarker(f,ringPoint,placed,true))return true;
  }
  return false;
}
const coronaFeaturePoint=new T.Vector3();
function updateFeatureMarkers(){
  const visibleHUD=!document.body.classList.contains('hud-hidden');
  const placed=[];
  const solarPoint=visibleHUD&&showFeatures&&window.extraCurrent?.id==='corona'
    &&window.solarCoronaLabelPoint?.(coronaFeaturePoint);
  setFeatureMarkerVisible(coronaFeature,!!solarPoint&&placeFeatureMarker(coronaFeature,solarPoint,placed,true));

  for(const f of features){
    let visible=visibleHUD&&featureInCurrentView(f)
      &&(showFeatures||f===trackedFeature)&&(!cgMode||!!f.cgCoordinates);
    if(visible&&f.ring){
      visible=placeRingFeature(f,placed);
    }else if(visible){
      const mesh=featureMesh(f);
      const center=mesh.getWorldPosition(new T.Vector3());
      const world=mesh.localToWorld(featureVector(f));
      const normal=world.clone().sub(center);
      visible=normal.dot(camera.position.clone().sub(world))>0&&placeFeatureMarker(f,world.project(camera),placed);
    }
    setFeatureMarkerVisible(f,visible);
  }
}
function updateBodyLabels(){
  const priority=focus||window.extraCurrent?null:hoveredBody||selected;
  const marker=$('#bodyHighlight');
  let highlightVisible=false;
  const placed=[];
  for(const d of priority?[priority,...labels.filter(body=>body!==priority)]:labels){
    const active=d===priority;
    d.orbit.material.opacity=active?.86:orbitOpacity(d);
    d.orbit.material.color.setHex(active?0xeac28d:0x889da8);
    if(active!==d.label.classList.contains('highlighted'))d.label.classList.toggle('highlighted',active);
    const point=d.pivot.position.clone().project(camera);
    const x=(point.x*.5+.5)*innerWidth+10,y=(.5-point.y*.5)*innerHeight-7;
    const width=Math.max(d.cn.length*13,d.en.length*7)+23;
    if(active&&point.z>-1&&point.z<1){
      const distance=camera.position.distanceTo(d.pivot.position);
      const radius=Math.max(9,d.r*innerHeight/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))*distance)+4);
      if(radius<innerHeight*.3&&labelFits(x-10-radius,y+7-radius,2*radius,2*radius)){
        highlightVisible=true;
        marker.style.width=marker.style.height=2*radius+'px';
        marker.style.transform='translate('+(x-10-radius)+'px,'+(y+7-radius)+'px)';
      }
    }
    const visible=showLabels&&!focus&&!window.extraCurrent?.mission&&window.extraCurrent?.id!=='corona'&&point.z>-1&&point.z<1&&labelFits(x,y,width,23)&&
      !placed.some(box=>x+width>box.x&&x<box.x+box.width&&Math.abs(y-box.y)<23);
    d.label.style.display=visible?'block':'none';
    if(visible){placed.push({x,y,width});d.label.style.transform="translate("+x+"px,"+y+"px)"}
  }
  marker.hidden=!highlightVisible;
}
function frame(now){requestAnimationFrame(frame);const near=focus?(focusMoon?focusMoon.size:focus.r)*.05:Math.min(.05,(window.extraCurrent?.cameraMinimum||1)*.04);if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}const elapsed=lastTime===null?0:Math.max(0,(now-lastTime)/1000);lastTime=now;if(playing)simDays+=(speed===realTimeRate?elapsed:Math.min(elapsed,.1))*speed;const dt=Math.min(elapsed,.5);moveOverviewCamera(dt);const jd=toJulianDay(epoch)+simDays,absoluteDays=jd-j2000;sun.rotation.y=wrapAngle(absoluteDays/25.38*tau);for(const d of data){planetPositionAt(d,jd,d.pivot.position);applyHeliocentricEphemeris(d.id,jd,d.pivot.position);if(d.id==='earth')updateEarthOrientation(d,jd);else d.mesh.rotation.y=wrapAngle(absoluteDays/Math.abs(d.day)*tau);if(d.clouds)d.clouds.rotation.y=d.mesh.rotation.y+wrapAngle(absoluteDays*.045)}for(const m of moons){const orbitDist=focus===m.d?systemMoonDistance(m):m.dist;m.line.scale.setScalar(orbitDist/m.dist);let a=moonAngleAt(m,jd);m.m.position.set(Math.cos(a)*orbitDist,Math.sin(a)*orbitDist*.08,-Math.sin(a)*orbitDist);applySatelliteEphemeris(m,jd,orbitDist,m.m.position);m.m.rotation.y=Math.PI+Math.atan2(-m.m.position.z,m.m.position.x);m.m.position.add(m.d.pivot.position);m.m.visible=moonGroup.visible&&(!focus||focusMoon===m||systemMode==='system'&&focus===m.d);m.line.position.copy(m.d.pivot.position);m.line.visible=systemMode==='system'&&focus===m.d&&moonGroup.visible&&document.querySelector('[data-layer="orbits"]').checked&&(m.name!=='月球'||document.querySelector('[data-layer="moonpath"]').checked);let mp=m.m.position.clone().project(camera),mv=systemMode==='system'&&focus===m.d&&m.m.visible&&showLabels&&mp.z<1&&mp.z>-1;mv=mv&&labelFits((mp.x*.5+.5)*innerWidth+9,(.5-mp.y*.5)*innerHeight-7,m.name.length*13+20,22)&&m!==focusMoon;m.label.style.display=mv?'block':'none';if(mv)m.label.style.transform=`translate(${(mp.x*.5+.5)*innerWidth+9}px,${(-mp.y*.5+.5)*innerHeight-7}px)`}if(window.extraStep)window.extraStep(jd);if(focus)desiredTarget.copy(focusMoon?focusMoon.m.position:focus.pivot.position).add(focusOffset);else if(window.extraCurrent)desiredTarget.copy(window.extraCurrent.focusPosition||window.extraCurrent.position).add(focusOffset);if(cameraAim){const da=Math.atan2(Math.sin(cameraAim.az-spherical.az),Math.cos(cameraAim.az-spherical.az));if(Math.abs(da)<.001&&Math.abs(cameraAim.el-spherical.el)<.001){spherical.az=cameraAim.az;spherical.el=cameraAim.el;cameraAim=null}else{const ease=1-Math.exp(-dt*4.5);spherical.az+=da*ease;spherical.el+=(cameraAim.el-spherical.el)*ease}}if(trackedFeature&&!trackedFeature.ring&&featureInCurrentView(trackedFeature)){scene.updateMatrixWorld(true);aimAtSurfaceFeature(trackedFeature)}target.lerp(desiredTarget,1-Math.exp(-dt*4));spherical.dist+=(desiredDist-spherical.dist)*(1-Math.exp(-dt*5));let ce=Math.cos(spherical.el);camera.position.set(target.x+spherical.dist*ce*Math.sin(spherical.az),target.y+spherical.dist*Math.sin(spherical.el),target.z+spherical.dist*ce*Math.cos(spherical.az));camera.up.copy(inertialNorth);if(usesPlutoOrbitFrame())camera.up.applyQuaternion(focus.axis.quaternion);camera.lookAt(target);{let lightDir=(lightingMode==='bright'?camera.position.clone().sub(target):(focus?.id==='earth'?focus.pivot.position:target).clone().negate()).normalize();if(lightDir.lengthSq()<.01)lightDir.set(1,0,0);lightDir.applyAxisAngle(new T.Vector3(0,1,0),+$('#lightAz').value*Math.PI/180);const right=new T.Vector3().crossVectors(lightDir,new T.Vector3(0,1,0)).normalize();if(right.lengthSq()>.01)lightDir.applyAxisAngle(right,+$('#lightEl').value*Math.PI/180);systemLight.position.copy(lightDir).multiplyScalar(100);if(+$('#lightAz').value||+$('#lightEl').value)sunLight.position.copy(focus?target:new T.Vector3()).addScaledVector(lightDir,10000);else sunLight.position.set(0,0,0)}camera.updateMatrixWorld();if(window.extraLabels)window.extraLabels();if(window.visualsUpdate)window.visualsUpdate(absoluteDays);if(window.updateSolarCorona)window.updateSolarCorona(absoluteDays);{const p=new T.Vector3(0,0,0).project(camera),visible=sun.visible&&window.extraCurrent?.id!=='corona'&&showLabels&&p.z<1&&p.z>-1&&labelFits((p.x*.5+.5)*innerWidth+12,(.5-p.y*.5)*innerHeight-8,60,24);solarNameLabel.style.display=visible?'block':'none';if(visible)solarNameLabel.style.transform=`translate(${(p.x*.5+.5)*innerWidth+12}px,${(-p.y*.5+.5)*innerHeight-8}px)`}updateBodyLabels();scene.updateMatrixWorld(true);updateFeatureMarkers();for(const b of structureLabels){const point=new T.Vector3(Math.cos(b.a)*b.r,0,Math.sin(b.a)*b.r).project(camera),visible=!focus&&!window.extraCurrent?.mission&&window.extraCurrent?.id!=='corona'&&showLabels&&b.group.visible&&point.z<1&&point.z>-1&&labelFits((point.x*.5+.5)*innerWidth+8,(.5-point.y*.5)*innerHeight-6,140,24);b.label.style.display=visible?'block':'none';if(visible)b.label.style.transform=`translate(${(point.x*.5+.5)*innerWidth+8}px,${(-point.y*.5+.5)*innerHeight-6}px)`}showSimulationDate();updateEphemerisStatus(jd);renderer.render(scene,camera)}$('#stats').innerHTML=solarStats;$('#detail-description').textContent=overviewDescription;resetSimulationClock();requestAnimationFrame(frame);setTimeout(()=>{$('#loading').style.opacity=0;setTimeout(()=>$('#loading').remove(),650)},350);







