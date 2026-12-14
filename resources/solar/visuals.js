'use strict';
// Visual layers are illustrative, and move only with the shared simulation clock.
(()=>{
 const earth=data.find(x=>x.id==='earth'),moon=moons.find(x=>x.name==='月球');
 const config={night:true,atmosphere:true,moonrelief:true,moonpath:true,grid:false,galaxy:true,sunspot:true};
 const normal=tex('celestia-moon-normal.png');normal.colorSpace=T.NoColorSpace||'';moon.m.material.normalMap=normal;moon.m.material.normalScale.set(.62,.62);moon.m.material.needsUpdate=true;
 const saturn=data.find(d=>d.id==='saturn');
const ringLighting={
  ringSun:{value:sunLight.position},
  ringCenter:{value:saturn.pivot.position},
  ringRadius:{value:saturn.r},
  ringIntensity:{value:sunLight.intensity}
};
saturn.rings.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,ringLighting);
  shader.vertexShader=shader.vertexShader.replace('#include <common>',
    '#include <common>\nvarying vec3 ringWorld;').replace('#include <begin_vertex>',
    '#include <begin_vertex>\nringWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
    '#include <common>\nvarying vec3 ringWorld;\nuniform vec3 ringSun, ringCenter;\nuniform float ringRadius, ringIntensity;');
  const shade=[
    'vec3 toSun = normalize(ringSun - ringWorld);',
    'vec3 fromCenter = ringWorld - ringCenter;',
    'float alongRay = -dot(fromCenter, toSun);',
    'float miss = length(fromCenter + toSun * max(0.0, alongRay));',
    'float lit = smoothstep(ringRadius * 0.94, ringRadius * 1.06, miss);',
    'vec3 transmitted = diffuseColor.rgb * ringIntensity * (gl_FrontFacing ? 0.17 : 0.23);',
    'outgoingLight = (outgoingLight + transmitted) * mix(0.12, 1.0, lit);'
  ].join('\n');
  shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>',shade+'\n#include <output_fragment>');
};
const earthSunDirection=new T.Vector3(1,0,0);
 const earthSunView={value:new T.Vector3()};
 const earthSunFixed=new T.Vector3();
 const earthSubsolar=$('#earthSubsolar');
 const parallelSunLights=T.ShaderChunk.lights_fragment_begin.replace(
   'getPointLightInfo( pointLight, geometry, directLight );',
   'getPointLightInfo( pointLight, geometry, directLight );\n directLight.direction=earthSunView;');
 for(const material of [earth.mesh.material,earth.clouds.material]){
   material.onBeforeCompile=shader=>{
     shader.uniforms.earthSunView=earthSunView;
     shader.fragmentShader=shader.fragmentShader
       .replace('#include <common>','#include <common>\nuniform vec3 earthSunView;')
       .replace('#include <lights_fragment_begin>',parallelSunLights);
   };
 }
 // Preserve the existing illumination and maps. Derive the limb from the view-space normal.
 const limbEnabled={value:1};
 const palettes={
   venus:[1,.59,.23],earth:[.12,.49,1],mars:[.86,.27,.08],
   jupiter:[.98,.69,.4],saturn:[1,.81,.49],uranus:[.26,.87,.94],neptune:[.11,.39,1]
 };
 for(const body of data){
   const rgb=palettes[body.id];
   if(!rgb && body.id!=='mercury')continue;
   const mat=body.mesh.material;
   const prepare=mat.onBeforeCompile;
   const cacheKey=mat.customProgramCacheKey();
   mat.customProgramCacheKey=()=>cacheKey+'-limb';
   mat.onBeforeCompile=function(shader,renderer){
     prepare.call(this,shader,renderer);
     shader.uniforms.limbEnabled=limbEnabled;
     shader.uniforms.hazeColor={value:new T.Vector3(...(rgb||[0,0,0]))};
     shader.fragmentShader=shader.fragmentShader
       .replace('#include <common>',`#include <common>
        uniform float limbEnabled;
        uniform vec3 hazeColor;`)
       .replace('#include <output_fragment>',`
        float viewCos=clamp(dot(normalize(vViewPosition),normal),0.,1.);
        float lightSide=smoothstep(.005,.25,dot(reflectedLight.directDiffuse,vec3(.3,.58,.12)));
        float edge=1.-viewCos;
        outgoingLight*=1.035-.28*edge*edge;
        outgoingLight+=limbEnabled*hazeColor*lightSide*(.24*pow(edge,3.)+.32*pow(edge,12.));
        #include <output_fragment>`);
   };
 }
 function updateSubsolarPoint(){
   if(focus!==earth||focusMoon)return;
   earthSunFixed.copy(earth.pivot.position).negate().normalize();
   earthFixedDirection(earth,earthSunFixed,earthSunFixed);
   const latitude=Math.asin(T.MathUtils.clamp(earthSunFixed.y,-1,1))/radians;
   const longitude=Math.atan2(-earthSunFixed.z,earthSunFixed.x)/radians;
   const coordinate=(degrees,negative,positive)=>Math.abs(degrees).toFixed(1)+'° '+(degrees<0?negative:positive);
   const text=coordinate(latitude,'S','N')+' / '+coordinate(longitude,'W','E');
   if(earthSubsolar.textContent!==text)earthSubsolar.textContent=text;
 }
 const nightUniforms={nightMap:{value:tex('celestia-earth-night.jpg')},sunDirection:{value:earthSunDirection},lightLevel:{value:1}};
 const nightMat=new T.ShaderMaterial({uniforms:nightUniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 nightUv;varying vec3 worldNormal;void main(){nightUv=uv;worldNormal=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`uniform sampler2D nightMap;uniform vec3 sunDirection;uniform float lightLevel;varying vec2 nightUv;varying vec3 worldNormal;void main(){float night=1.0-smoothstep(-0.24,-0.025,dot(normalize(worldNormal),normalize(sunDirection)));vec3 light=pow(texture2D(nightMap,nightUv).rgb,vec3(.88));gl_FragColor=vec4(light*lightLevel,night);}`});
 const night=new T.Mesh(sphere,nightMat);night.scale.setScalar(earth.r*1.002);earth.axis.add(night);
 function atmosphere(color,parallelSun){return new T.ShaderMaterial({uniforms:{glowColor:{value:new T.Color(color)},sunPosition:{value:new T.Vector3()},parallelSun:{value:parallelSun}},vertexShader:`varying vec3 vN;varying vec3 vV;varying vec3 vWorldNormal;varying vec3 vWorldPosition;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vWorldNormal=normalize(mat3(modelMatrix)*normal);vWorldPosition=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*mv;}`,fragmentShader:`uniform vec3 glowColor;uniform vec3 sunPosition;uniform bool parallelSun;varying vec3 vN;varying vec3 vV;varying vec3 vWorldNormal;varying vec3 vWorldPosition;void main(){float facing=abs(dot(normalize(vN),normalize(vV)));float rim=pow(1.0-facing,3.2)*smoothstep(0.0,0.13,facing);vec3 toSun=parallelSun?sunPosition:normalize(sunPosition-vWorldPosition);float daylight=smoothstep(-0.25,0.35,dot(normalize(vWorldNormal),toSun));float strength=mix(.16,1.0,daylight);gl_FragColor=vec4(glowColor,rim*.32*strength);}`,side:T.BackSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false})}
 const atmos=[];for(const [id,color] of [['earth',0x69bfff],['venus',0xffd7a3],['jupiter',0x86b9ed],['saturn',0xe9cf99],['uranus',0x8adadd],['neptune',0x629bff]]){let d=data.find(x=>x.id===id),m=new T.Mesh(sphere,atmosphere(color,id==='earth'));m.scale.setScalar(d.r*(id==='earth'?1.026:1.035));d.axis.add(m);atmos.push(m)}
 function grid(){const pts=[];function add(a,b){pts.push(a.x,a.y,a.z,b.x,b.y,b.z)}for(let lat=-75;lat<=75;lat+=15){let p=lat*Math.PI/180;for(let n=0;n<96;n++){let a=n*Math.PI*2/96,b=(n+1)*Math.PI*2/96;add(new T.Vector3(Math.cos(p)*Math.cos(a),Math.sin(p),Math.cos(p)*Math.sin(a)),new T.Vector3(Math.cos(p)*Math.cos(b),Math.sin(p),Math.cos(p)*Math.sin(b)))}}for(let lon=0;lon<360;lon+=15){let t=lon*Math.PI/180;for(let n=0;n<48;n++){let a=-Math.PI/2+n*Math.PI/48,b=-Math.PI/2+(n+1)*Math.PI/48;add(new T.Vector3(Math.cos(a)*Math.cos(t),Math.sin(a),Math.cos(a)*Math.sin(t)),new T.Vector3(Math.cos(b)*Math.cos(t),Math.sin(b),Math.cos(b)*Math.sin(t)))}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));let lines=new T.LineSegments(g,new T.LineBasicMaterial({color:0xcde9ef,transparent:true,opacity:.28,depthWrite:false}));lines.scale.setScalar(1.008);return lines}
 const grids=[];for(const d of data){let g=grid();d.mesh.add(g);grids.push({g,d})}const moonGrid=grid();moon.m.add(moonGrid);
 const linkGeom=new T.BufferGeometry();linkGeom.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const moonLink=new T.Line(linkGeom,new T.LineBasicMaterial({color:0xc2d4d3,transparent:true,opacity:.4}));scene.add(moonLink);
 const galaxy=new T.Mesh(new T.SphereGeometry(3000,48,24),new T.MeshBasicMaterial({map:tex('stars'),side:T.BackSide,transparent:true,opacity:.26,depthWrite:false}));scene.add(galaxy);
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');const glow=ctx.createRadialGradient(128,128,2,128,128,128);glow.addColorStop(0,'rgba(255,255,242,1)');glow.addColorStop(.08,'rgba(255,240,194,.95)');glow.addColorStop(.2,'rgba(255,193,105,.55)');glow.addColorStop(.55,'rgba(255,151,53,.12)');glow.addColorStop(1,'rgba(255,151,53,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,256,256);const marker=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending}));marker.material.opacity=.55;scene.add(marker);
 const sunLabel=addLabel('太阳');const sunRay=new T.Raycaster();
 window.visualsToggle=(key,on)=>{if(!(key in config))return;config[key]=on;if(key==='moonrelief'){moon.m.material.normalMap=on?normal:null;moon.m.material.needsUpdate=true}if(key==='galaxy'){galaxy.visible=on;starField.visible=on}if(key==='atmosphere'){limbEnabled.value=on?1:0;atmos.forEach(m=>m.visible=on)}if(key==='night')night.visible=on};
 window.visualsUpdate=()=>{ringLighting.ringRadius.value=saturn.r;ringLighting.ringIntensity.value=sunLight.intensity;earthSunDirection.copy(sunLight.position).sub(earth.pivot.position).normalize();earthSunView.value.copy(earthSunDirection).transformDirection(camera.matrixWorldInverse);for(const m of atmos){const u=m.material.uniforms;u.sunPosition.value.copy(u.parallelSun.value?earthSunDirection:sunLight.position)}night.rotation.y=earth.mesh.rotation.y;updateSubsolarPoint();nightUniforms.lightLevel.value=1.45;for(const entry of grids)entry.g.visible=config.grid&&focus===entry.d&&!focusMoon;moonGrid.visible=config.grid&&focusMoon===moon;const linkVisible=config.moonpath&&moonGroup.visible&&!!focus&&focus===earth;moonLink.visible=linkVisible&&systemMode==='system';if(linkVisible){const a=linkGeom.attributes.position;a.setXYZ(0,earth.pivot.position.x,earth.pivot.position.y,earth.pivot.position.z);a.setXYZ(1,moon.m.position.x,moon.m.position.y,moon.m.position.z);a.needsUpdate=true}if(config.sunspot&&focus){const sunPosition=sun.getWorldPosition(new T.Vector3());const towardCamera=camera.position.clone().sub(sunPosition).normalize();const point=sunPosition.clone().addScaledVector(towardCamera,6.1);marker.position.copy(point);marker.scale.setScalar(Math.min(16,point.distanceTo(camera.position)*.045));marker.visible=true;const q=point.clone().project(camera);sunRay.set(camera.position,point.clone().sub(camera.position).normalize());sunRay.far=camera.position.distanceTo(point);const blocker=focusMoon?focusMoon.m:focus.mesh;const obscured=sunRay.intersectObject(blocker,false).length>0;const visible=!obscured&&q.z<1&&q.z>-1&&labelFits((q.x*.5+.5)*innerWidth+12,(.5-q.y*.5)*innerHeight-12,60,23);sunLabel.style.display=visible?'block':'none';if(visible)sunLabel.style.transform=`translate(${(q.x*.5+.5)*innerWidth+12}px,${(-q.y*.5+.5)*innerHeight-12}px)`}else{marker.visible=false;sunLabel.style.display='none'}};
})();
