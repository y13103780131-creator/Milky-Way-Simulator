/* global THREE */
"use strict";

function createSystemScene(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const surface = new THREE.SphereGeometry(1, 48, 32);
  const sunMaterial = new THREE.ShaderMaterial({
    uniforms: { tint: { value: new THREE.Color(0xffc177) } },
    vertexShader: `
      varying vec3 surface;
      varying float rim;
      void main() {
        surface = position;
        vec3 n = normalize(normalMatrix * normal);
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        rim = max(0.0, dot(n, normalize(-p.xyz)));
        gl_Position = projectionMatrix * p;
      }
    `,
    fragmentShader: `
      varying vec3 surface;
      varying float rim;
      uniform vec3 tint;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(163.1, 257.7, 119.3))) * 43758.54); }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      void main() {
        float granules = .50 * noise(surface * 39.) + .32 * noise(surface * 90.) + .18 * noise(surface * 165.);
        float bands = noise(surface * 6. + 1.3 * noise(surface * 11.));
        float heat = smoothstep(.18, .81, granules * .76 + bands * .24);
        vec3 color = mix(tint * .76, vec3(1., .96, .86), .42 + .57 * heat);
        gl_FragColor = vec4(color * (.60 + .40 * pow(rim, .34)), 1.);
      }
    `,
  });
  const sun = new THREE.Mesh(surface, sunMaterial);
  sun.scale.setScalar(.49);
  group.add(sun);

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 2.95), new THREE.ShaderMaterial({
    uniforms: { tint: sunMaterial.uniforms.tint },
    vertexShader: `
      varying vec2 p;
      void main() {
        p = uv * 2. - 1.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 p;
      uniform vec3 tint;
      void main() {
        float r = length(p);
        float outside = max(0., r - .30);
        float plume = .80 + .12 * sin(13. * atan(p.y, p.x)) + .08 * sin(31. * atan(p.y, p.x) - r * 11.);
        float light = (.37 * exp(-15. * outside) + .16 * exp(-5.2 * outside) * plume)
          * smoothstep(.302, .375, r) * (1. - smoothstep(.76, 1., r));
        gl_FragColor = vec4(tint, light);
      }
    `,
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  group.add(glow);
  const light = new THREE.PointLight(0xffe8cc, 2.0, 12, 1);
  group.add(light, new THREE.AmbientLight(0x7d99bc, .32));

  const worlds = [
    { name: "内侧行星", radius: 1.40, size: .13, color: 0xc09375, phase: 4.3 },
    { name: "中轨行星", radius: 2.20, size: .25, color: 0x88b6ce, phase: 1.02 },
    { name: "外侧行星", radius: 3.40, size: .36, color: 0xc7a271, phase: 2.52 },
  ];
  const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x9aafcf, transparent: true, opacity: .36 });
  for (const world of worlds) {
    const orbit = Array.from({ length: 160 }, (_, index) => {
      const angle = index * Math.PI * 2 / 160;
      return new THREE.Vector3(Math.cos(angle) * world.radius, 0, Math.sin(angle) * world.radius);
    });
    world.orbit = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(orbit), orbitMaterial);
    group.add(world.orbit);
    const ground = surface.clone();
    const points = ground.attributes.position;
    const pigments = [];
    const base = new THREE.Color(world.color);
    const shade = new THREE.Color();
    for (let index = 0; index < points.count; index++) {
      const x = points.getX(index), y = points.getY(index), z = points.getZ(index);
      const turbulence = Math.sin(x * 9 + Math.sin(z * 7)) * Math.sin(z * 11 + y * 7);
      const grain = Math.sin(x * 27 + y * 13) * Math.sin(z * 32);
      const bands = Math.sin(y * 29 + turbulence * .9);
      const value = world.radius === 3.40 ? bands * .22 + turbulence * .08 : turbulence * .26 + grain * .13;
      shade.copy(base).multiplyScalar(.80 + value);
      pigments.push(shade.r, shade.g, shade.b);
    }
    ground.setAttribute("color", new THREE.Float32BufferAttribute(pigments, 3));
    world.mesh = new THREE.Mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true }));
    world.mesh.scale.setScalar(world.size);
    group.add(world.mesh);
  }

  const rings = new THREE.Mesh(new THREE.RingGeometry(.44, .66, 96), new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 ring;
      void main() {
        ring = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 ring;
      void main() {
        float radius = (length(ring) - .44) / .22;
        float rims = smoothstep(.01, .12, radius) * (1. - smoothstep(.82, 1., radius));
        float gap = smoothstep(.055, .095, abs(radius - .56));
        float texture = .70 + .17 * sin(radius * 58.) + .13 * sin(radius * 145.);
        gl_FragColor = vec4(.78, .70, .58, .62 * rims * gap * texture);
      }
    `,
    side: THREE.DoubleSide, transparent: true, depthWrite: false,
  }));
  rings.rotation.set(-1.25, .26, 0);
  worlds[2].mesh.add(rings);
  rings.scale.setScalar(1 / worlds[2].size);
  const phasePosition = new THREE.Vector3();

  return {
    group, worlds,
    setTarget(star) {
      group.position.copy(star.position);
      sunMaterial.uniforms.tint.value.setHex(star.color).convertLinearToSRGB();
      for (const [index, world] of worlds.entries()) {
        const angle = world.phase + star.phase * (index + 1) * .23;
        world.mesh.position.set(Math.cos(angle) * world.radius, 0, Math.sin(angle) * world.radius);
        world.position = world.mesh.position.clone().add(star.position);
        world.mesh.visible = !star.solar;
        world.orbit.visible = !star.solar;
      }
    },
    faceCamera(camera) {
      glow.quaternion.copy(camera.quaternion);
      phasePosition.copy(camera.position).sub(group.position).normalize();
      glow.position.copy(phasePosition).multiplyScalar(.51);
    },
  };
}
