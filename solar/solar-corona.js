'use strict';
(()=>{
  const sunRadius = sun.geometry.parameters.radius;
  const atmosphereRadius = 2.4;
  const streamers = [
    [12, 7, .95, 1.04], [84, -19, 1, 1.15], [153, 49, .62, .76],
    [222, -11, .88, 1.02], [266, 28, .67, .89], [314, -54, .52, .71]
  ].map(([longitude,latitude,strength,length])=>({
    axis:solarDirection(longitude,latitude),strength,length
  }));
  const projected = streamers.map(()=>new T.Vector3());
  const centerView = { value:new T.Vector3() };
  const phase = { value:0 };
  const brightness = { value:1 };
  const solarLimbScale = { value:1 };
  const layer = document.querySelector('[data-layer="solarCorona"]');
  const direction = new T.Vector3();

  function solarDirection(longitude,latitude,out=new T.Vector3()){
    const az = longitude*radians, el = latitude*radians;
    return out.set(Math.cos(el)*Math.cos(az),Math.sin(el),-Math.cos(el)*Math.sin(az));
  }

  // Project optically thin streamers onto the sky plane and match the perspective limb.
  const skyCorona = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{streamers:{value:projected},phase,brightness,solarLimbScale},
    vertexShader:[
      'varying vec2 vUv;',
      'void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
    ].join('\n'),
    fragmentShader:[
      'uniform vec3 streamers['+streamers.length+'];',
      'uniform float phase,brightness,solarLimbScale;',
      'varying vec2 vUv;',
      'float hash(float x){return fract(sin(x*127.1)*43758.5453);}',
      'float noise(float x){float f=fract(x);return mix(hash(floor(x)),hash(floor(x)+1.0),f*f*(3.0-2.0*f));}',
      'void main(){',
      '  vec2 p=(vUv*2.0-1.0)*'+atmosphereRadius.toFixed(1)+'/solarLimbScale;',
      '  float h=length(p)-1.0;',
      '  if(h<-.003||h>1.39)discard;',
      '  float a=atan(p.y,p.x);',
      '  float edge=smoothstep(-.002,.006,h);',
      '  h=max(0.0,h);',
      '  float mottling=.78+.22*sin(35.0*a+.8*sin(13.0*a)+phase*.7);',
      '  float inner=.18*exp(-17.0*h)*mottling;',
      '  float outer=.030*exp(-3.0*h);',
      '  float glow=0.0;',
      '  for(int i=0;i<'+streamers.length+';i++){',
      '    vec3 jet=streamers[i];',
      '    float curve=(.035+.018*float(i))*h*sin(2.1*float(i)+phase*.12);',
      '    float difference=a-jet.x-curve;',
      '    float d=atan(sin(difference),cos(difference));',
      '    float width=mix(.28,.045,smoothstep(0.0,.86,h));',
      '    float ratio=d/width;',
      '    float wing=exp(-ratio*ratio);',
      '    float threads=.40+.60*noise((d+.45*curve)*137.0+sin(h*7.0+float(i)*3.0)*1.2);',
      '    float taper=exp(-h*(1.8+float(i)*.08))*(1.0-smoothstep(jet.z*.55,jet.z,h));',
      '    glow+=jet.y*wing*taper*(.08+.25*threads);',
      '  }',
      '  float redRim=exp(-h*125.0)*mottling*.17;',
      '  float fade=(1.0-smoothstep(.97,1.38,h))*edge*brightness;',
      '  float flux=inner+outer+glow;',
      '  vec3 rgb=(vec3(.79,.85,.97)*flux+vec3(1.0,.30,.10)*redRim)/max(.001,flux+redRim);',
      '  gl_FragColor=vec4(rgb,min(.82,(flux+redRim)*fade));',
      '}'
    ].join('\n'),
    transparent:true, depthWrite:false, blending:T.AdditiveBlending, toneMapped:false
  }));
  skyCorona.frustumCulled=false;
  skyCorona.renderOrder=2;
  corona.add(skyCorona);

  const prominences=new T.Group();
  corona.add(prominences);
  const filamentMaterial=new T.ShaderMaterial({
    uniforms:{centerView,phase,brightness,radius:{value:sunRadius}},
    vertexShader:[
      'varying vec3 viewPoint,viewNormal;',
      'varying float along;',
      'void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);',
      'viewPoint=mv.xyz;viewNormal=normalize(normalMatrix*normal);along=uv.x;',
      'gl_Position=projectionMatrix*mv;}'
    ].join('\n'),
    fragmentShader:[
      'uniform vec3 centerView;',
      'uniform float phase,brightness,radius;',
      'varying vec3 viewPoint,viewNormal;',
      'varying float along;',
      'void main(){',
      '  vec3 ray=normalize(viewPoint);',
      '  float limb=length(cross(centerView,ray))/radius;',
      '  float offLimb=smoothstep(.998,1.019,limb);',
      '  float roundness=pow(max(0.0,dot(normalize(viewNormal),-ray)),.7);',
      '  float ends=smoothstep(0.0,.15,along)*(1.0-smoothstep(.84,1.0,along));',
      '  float activity=.71+.20*sin(along*18.0+phase)+.09*sin(along*55.0-phase);',
      '  vec3 color=mix(vec3(.90,.19,.16),vec3(1.0,.50,.31),roundness);',
      '  gl_FragColor=vec4(color,.39*offLimb*ends*roundness*activity*brightness);',
      '}'
    ].join('\n'),
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
  });

  class ProminenceCurve extends T.Curve {
    constructor(longitude,latitude,width,height,thread){
      super();
      this.longitude=longitude;
      this.latitude=latitude;
      this.width=width;
      this.height=height;
      this.thread=thread;
    }
    getPoint(t,out=new T.Vector3()){
      const arc=Math.sin(t*Math.PI);
      const longitude=this.longitude+(t-.5)*this.width+2*Math.sin(2*t*Math.PI)*arc;
      const latitude=this.latitude+this.thread*1.25+3*arc*Math.sin(t*3.8+this.thread*.21);
      return solarDirection(longitude,latitude,out).multiplyScalar(sunRadius*(.988+this.height*arc));
    }
  }

  for(const [lon,lat,width,height] of [
    [19,16,23,.14],[71,-23,15,.10],[119,30,32,.19],[174,-20,21,.12],
    [222,15,29,.17],[266,-27,22,.13],[310,12,17,.11],[350,-16,29,.17]
  ]){
    for(let strand=-1;strand<=1;strand++){
      const curve=new ProminenceCurve(lon,lat,width+strand*4,height+strand*.019,strand);
      const tube=new T.Mesh(new T.TubeGeometry(curve,32,sunRadius*(strand===0?.007:.004),6,false),filamentMaterial);
      tube.renderOrder=3;
      prominences.add(tube);
    }
  }

  window.solarCoronaLabelPoint=out=>{
    if(!corona.visible)return null;
    const jet=projected.reduce((brightest,candidate)=>candidate.y>brightest.y?candidate:brightest);
    const radius=sunRadius*solarLimbScale.value*1.16;
    return out.copy(centerView.value)
      .add(direction.set(radius*Math.cos(jet.x),radius*Math.sin(jet.x),0))
      .applyMatrix4(camera.projectionMatrix);
  };

  window.updateSolarCorona=days=>{
    corona.visible=sun.visible&&layer.checked;
    if(!corona.visible)return;

    centerView.value.copy(sun.position).applyMatrix4(camera.matrixWorldInverse);
    const distance=centerView.value.length();
    solarLimbScale.value=1/Math.sqrt(Math.max(.7,1-(sunRadius/distance)**2));
    skyCorona.quaternion.copy(camera.quaternion);
    skyCorona.scale.setScalar(sunRadius*atmosphereRadius);
    phase.value=wrapAngle(days*.48);
    brightness.value=window.extraCurrent?.id==='corona'?1:.71;
    prominences.rotation.y=sun.rotation.y;
    prominences.visible=distance<175;
    for(let i=0;i<streamers.length;i++){
      const jet=streamers[i];
      direction.copy(jet.axis).applyAxisAngle(inertialNorth,sun.rotation.y)
        .transformDirection(camera.matrixWorldInverse);
      const visibility=.17+.83*(1-T.MathUtils.smoothstep(Math.abs(direction.z),.19,.99));
      projected[i].set(Math.atan2(direction.y,direction.x),jet.strength*visibility,jet.length);
    }
  };
})();

