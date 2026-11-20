/* global THREE */
"use strict";

const targetNoise = `
  float hash(vec3 p) {
    p = fract(p * vec3(.1031,.11369,.13787));
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
      mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
      mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
`;

function createTargetView(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const billboards = [];
  const clock = { value: 0 };
  const cameraRotation = new THREE.Quaternion();
  let current;

  function shader(geometry, uniforms, fragment, transparent = false) {
    const material = new THREE.ShaderMaterial({
      uniforms: { clock, ...uniforms },
      vertexShader: `
        varying vec2 tex;
        varying vec3 point;
        varying float facing;
        void main() {
          point = position;
          tex = uv * 2. - 1.;
          vec4 eye = modelViewMatrix * vec4(position, 1.);
          facing = max(0., dot(normalize(normalMatrix * normal), normalize(-eye.xyz)));
          gl_Position = projectionMatrix * eye;
        }
      `,
      fragmentShader: `
        uniform float clock;
        uniform vec3 tint;
        varying vec2 tex;
        varying vec3 point;
        varying float facing;
        ${targetNoise}
        ${fragment}
      `,
      side: transparent ? THREE.DoubleSide : THREE.FrontSide,
      transparent, depthWrite: !transparent,
      blending: transparent ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  }

  function billboard(size, tint, fragment) {
    const mesh = shader(new THREE.PlaneGeometry(size, size), { tint }, fragment, true);
    billboards.push(mesh);
    return mesh;
  }

  function starSurface(target, tint, radius) {
    const giant = target.model === "giant";
    const supergiant = target.id === "betelgeuse";
    const mesh = shader(new THREE.SphereGeometry(radius, 80, 56), { tint, scale: { value: supergiant ? 4 : giant ? 8 : 13 } }, `
      uniform float scale;
      void main() {
        vec3 p = normalize(point);
        vec3 flow = vec3(noise(p*6.), noise(p*8.+15.), noise(p*5.+35.));
        vec3 drift = p * scale + 1.45 * flow + vec3(clock*.028);
        float cells = noise(drift) * .66 + noise(drift*3.1) * .24 + noise(p*95.) * .10;
        float heat = pow(smoothstep(.16,.85,cells), 1.15);
        float hot = pow(max(0.,dot(p,normalize(vec3(-.5,.4,.65)))), 20.);
        vec3 red = tint * (.40 + .66*heat);
        vec3 gold = mix(tint, vec3(1.,.94,.72), .55);
        vec3 color = mix(red,gold,clamp(.32*heat + .55*hot,0.,1.));
        gl_FragColor = vec4(color * (.27 + .77*pow(facing,.36)), 1.);
      }
    `);
    if (supergiant) mesh.scale.set(1.05, .97, 1.01);
    const glow = billboard(radius * 4.6, tint, `
      void main() {
        float r = length(tex), a = atan(tex.y,tex.x);
        float edge = .43 + .014*sin(a*7.) + .012*cos(a*15.);
        float f = max(0., r-edge);
        float filaments = noise(vec3(tex * 8.5, clock * .07));
        float l = exp(-17.*f) * (.28 + .55*filaments) + .14*exp(-6.*f);
        l *= smoothstep(.39,.46,r) * (1.-smoothstep(.61,1.,r));
        gl_FragColor = vec4(mix(tint,vec3(1.,.84,.58),.24),l);
      }
    `);
    glow.material.depthTest = false;
  }

  function accretion(tint, pulsar) {
    const radius = pulsar ? .27 : 1.01;
    if (pulsar) starSurface({ model: "star" }, tint, radius);
    else group.add(new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), new THREE.MeshBasicMaterial({ color: 0x010206 })));

    const disk = shader(new THREE.PlaneGeometry(8, 8), { tint, inner: { value: pulsar ? .15 : .28 } }, `
      uniform float inner;
      void main() {
        float r = length(tex), a = atan(tex.y,tex.x);
        float d = r - inner;
        float spiral = a + 12.*log(max(.10,r)) - clock*.32;
        float turbulence = noise(vec3(tex*26.,clock*.08));
        float layers = .64 + .24*sin(91.*r + 2.4*sin(spiral*3.) + turbulence*4.) + .12*sin(210.*r);
        float bright = .45 + .55*pow(.5+.5*cos(a-.55),2.);
        float strength = smoothstep(0.,.038,d) * exp(-max(0.,d)*5.) * (1.-smoothstep(.69,1.,r));
        vec3 color = mix(tint, vec3(1.,.98,.89), exp(-max(0.,d)*9.)*.82);
        gl_FragColor = vec4(color, strength * layers * bright * 1.45);
      }
    `, true);
    disk.rotation.set(-Math.PI / 2, 0, .30);
    if (!pulsar) {
      billboard(7.4, tint, `
        void main() {
          float a = atan(tex.y,tex.x), r = length(tex*vec2(.95,1.13));
          float arc = exp(-pow((r-.306-.025*sin(a))/.048,2.));
          float thin = exp(-pow((r-.281)/.012,2.));
          float bright = pow(.5+.5*sin(a+.55),1.7);
          gl_FragColor = vec4(mix(tint,vec3(1.,.96,.78),thin*.85),
            (arc*.62 + thin*.28)*(.26+.74*bright)*(.68+.32*noise(vec3(tex*33.,clock*.08))));
        }
      `).renderOrder = 1;
    } else {
      const jet = shader(new THREE.PlaneGeometry(5.6, 5.6), { tint }, `
        void main() {
          float y = abs(tex.y);
          float spread = .015 + y*.066;
          float core = exp(-pow((tex.x - tex.y*.10)/spread,2.));
          float flecks = .72+.28*cos(106.*y + 7.*noise(vec3(tex*16.,clock*.16)));
          gl_FragColor = vec4(mix(tint,vec3(.92,.98,1.),core*.66),
            core * exp(-3.*y) * (1.-smoothstep(.76,1.,y)) * flecks);
        }
      `, true);
      billboards.push(jet);
    }
  }

  function pillarMesh(column) {
    const elevation = 3.8 - column*.84;
    const geometry = new THREE.SphereGeometry(1, 54, 48);
    const vertices = geometry.attributes.position;
    for (let i=0; i<vertices.count; i++) {
      const y = vertices.getY(i);
      const t = (y+1)*.5;
      const x = vertices.getX(i), z = vertices.getZ(i);
      const a = Math.atan2(z,x);
      const texture = .10*Math.sin(t*37.+a*3.)+.13*Math.sin(t*19.-a*4.)+.05*Math.cos(t*73.+a*9.);
      const width = (.52-t*.24)*(1+texture) + .12*Math.exp(-((t-.89)**2)/.018);
      vertices.setXYZ(i, x*width + (column-1)*1.18+t*.40, -1.9+t*elevation, z*width+.42+column*.27);
    }
    geometry.computeVertexNormals();
    const cloud = shader(geometry, {}, `
      void main() {
        float clouds = .52*noise(point*7.)+.32*noise(point*19.)+.16*noise(point*53.);
        float ridge = smoothstep(.42,.82,clouds);
        float rim = pow(1.-facing,2.8);
        vec3 rust = mix(vec3(.035,.016,.019), vec3(.30,.11,.055), clouds);
        vec3 edge = vec3(.86,.53,.28)*rim*(.22+.78*ridge);
        float base = smoothstep(-1.86,-.78,point.y + .2*clouds);
        float opacity = smoothstep(.015,.48,facing + .22*clouds);
        gl_FragColor = vec4(rust*(.55+.45*ridge) + edge,base*opacity*.96);
      }
    `, true);
    cloud.material.side = THREE.FrontSide;
    cloud.material.blending = THREE.NormalBlending;
    cloud.renderOrder = 2;
  }

  function dust(kind, tint) {
    let state = 814913;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const bell = () => (random()+random()+random()+random()-2)*1.3;
    const positions = [], shades = [], sizes = [];
    const add = (x,y,z,color,size) => {
      positions.push(x,y,z);
      shades.push(color.r,color.g,color.b);
      sizes.push(size);
    };
    const cluster = kind === "cluster";
    const pillars = kind === "pillars";
    const amber = new THREE.Color(pillars ? 0xcc8059 : 0xff8ba8).convertLinearToSRGB();
    const blue = new THREE.Color(cluster ? 0x537fdd : 0x45abc8).convertLinearToSRGB();
    if (pillars) for (let column=0; column<3; column++) pillarMesh(column);
    for (let i = 0; i < 11500; i++) {
      const a = random()*Math.PI*2, r = .35+random()*3.25;
      const arm = r*1.27 + .34*Math.sin(a*3.);
      const plume = .7 + .34*Math.sin(a*2.0+arm);
      let x = Math.cos(a)*r*plume, y = Math.sin(a)*r*.64, z = bell()*.78;
      let color = random() < .64 ? blue : amber;
      let size = .10+random()*.30;
      if (pillars) {
        z -= 1.45;
        y += .26;
        size *= .94;
      } else if (cluster) {
        z *= 1.7;
        size *= .77;
      }
      add(x,y,z,color,size);
    }
    const stars = cluster ? 170 : 42;
    for (let i=0; i<stars; i++) {
      const spread = cluster && i<7 ? 1.18 : 1.9;
      add(bell()*spread,bell()*spread*.8,bell()*spread,
        tint, i<(cluster ? 7 : 4) ? .38 : .075);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute("shade", new THREE.Float32BufferAttribute(shades,3));
    geometry.setAttribute("diameter", new THREE.Float32BufferAttribute(sizes,1));
    const material = new THREE.ShaderMaterial({
      uniforms: { height: { value: 720 }, opacity: { value: pillars ? .052 : cluster ? .029 : .057 } },
      vertexShader: `
        attribute vec3 shade;
        attribute float diameter;
        uniform float height;
        varying vec3 tint;
        varying float light;
        void main() {
          vec4 p = modelViewMatrix * vec4(position,1.);
          tint = shade;
          light = max(max(tint.r,tint.g),tint.b);
          gl_PointSize = clamp(height*diameter/max(.1,-p.z),1.,104.);
          gl_Position = projectionMatrix*p;
        }
      `,
      fragmentShader: `
        varying vec3 tint;
        varying float light;
        uniform float opacity;
        void main() {
          float r = length(gl_PointCoord*2.-1.);
          float mist = exp(-r*r*5.4) * (1.-smoothstep(.73,1.,r));
          float core = pow(max(0.,1.-r),7.)*smoothstep(.92,.99,light);
          gl_FragColor = vec4(tint, mist*opacity+core*.69);
        }
      `,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    group.add(new THREE.Points(geometry, material));
  }

  function setTarget(target) {
    if (current === target) return;
    current = target;
    for (const child of [...group.children]) {
      child.geometry.dispose();
      child.material.dispose();
      group.remove(child);
    }
    billboards.length = 0;
    group.position.copy(target.position);
    group.rotation.set(0, 0, 0);
    const tint = { value: new THREE.Color(target.color).convertLinearToSRGB() };
    if (target.model === "black-hole" || target.model === "pulsar") accretion(tint, target.model === "pulsar");
    else if (["nebula","cluster","pillars"].includes(target.model)) dust(target.model,tint.value);
    else starSurface(target, tint, target.solar ? .69 : target.id === "betelgeuse" ? 1.62 : target.model === "giant" ? 1.35 : 1.12);
  }

  return {
    group, setTarget,
    update(camera, seconds, physicalHeight) {
      clock.value = seconds;
      camera.getWorldQuaternion(cameraRotation);
      if (current.model === "pillars") {
        // Keep the characteristic silhouettes facing the arrival camera.
        group.rotation.y = current.presentationAngle;
      }
      for (const mesh of billboards) mesh.quaternion.copy(cameraRotation);
      for (const child of group.children) {
        if (child.isPoints) child.material.uniforms.height.value = physicalHeight;
      }
    },
  };
}
