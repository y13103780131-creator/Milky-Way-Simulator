"use strict";

// A distant observer in Schwarzschild geometry. Lengths are in shadow radii.
// Precompute u = Rs/r versus impact parameter and swept angle. No per-pixel ODE loop.
// See Bruneton (2020), https://ebruneton.github.io/black_hole_shader/paper.pdf
function buildOrbitTable() {
  const width = 1025, height = 513;
  const data = new Uint8Array(width * height * 4);
  const step = 2 * Math.PI / (height-1);
  const rs = 2 / Math.sqrt(27);
  /** @param {number} u */
  const accel = u => 1.5*u*u-u;
  for (let i=0; i<width; i++) {
    // Quadratic spacing resolves secondary images around critical impact b=1.
    const t = i / (width-1) * 2 - 1;
    const b = 1 + (t < 0 ? -1 : 6) * t*t;
    let u = 0, v = rs / Math.max(b,.001);
    let escape = 0;
    for (let j=0; j<height; j++) {
      const k = 4 * (j * width + i);
      const packed = Math.round(u * 65535);
      data[k] = packed >> 8;
      data[k+1] = packed & 255;
      if (u>=1 || escape) continue;
      // Fourth-order Runge-Kutta on u'' = 1.5u² − u.
      const a = accel(u);
      const v2 = v + step*a*.5;
      const a2 = accel(u + step*v*.5);
      const v3 = v + step*a2*.5;
      const a3 = accel(u + step*v2*.5);
      const v4 = v + step*a3;
      const a4 = accel(u + step*v3);
      const next = u + step*(v + 2*v2 + 2*v3 + v4)/6;
      if (next<0) escape = step*(j + u/(u-next));
      u = Math.min(1, Math.max(0,next));
      v += step*(a + 2*a2 + 2*a3 + a4)/6;
    }
    const phase = Math.round(65535 * escape / (2*Math.PI));
    data[4*i+2] = phase >> 8;
    data[4*i+3] = phase & 255;
  }
  return { data, width, height };
}

// Tileable turbulence for azimuthal filaments. Mipmaps tame shimmer in foreshortened arcs.
function diskNoiseData() {
  const size = 256;
  const data = new Uint8Array(size*size*4);
  let seed = 256563;
  for (let i=0; i<data.length; i++) {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  return { data, width:size, height:size };
}


// A ray crosses the tilted disk at phi and phi + pi. Both images use the same
// plasma coordinates. Colour, emissivity, opacity and bloom are artistic choices.
const orbitFragment = /* glsl */ `
  uniform sampler2D orbits;
  uniform sampler2D eddies;
  uniform mat3 basis;
  uniform vec3 eyeAxis;
  uniform vec3 pole;
  uniform float blue;
  uniform float pixelSize;
  const float PI = 3.141592654;
  const vec2 unpack16 = vec2(256.,1.)/257.;

  vec4 emission(float col, float phi, vec3 tangent, vec3 eye, float doppler) {
    float row = (phi*(512./(2.*PI))+.5)/513.;
    float u = dot(texture2D(orbits,vec2(col,row)).rg,unpack16);
    float radius = .38490018/max(.0001,u);
    if (radius < 1.13 || radius > 6.45) return vec4(0.);
    vec3 hit = eye*cos(phi)+tangent*sin(phi);
    float a = satan(hit.z,hit.x);
    float lr = log(radius);
    // Blend inner and outer flow speeds without unbounded radial shear over long sessions.
    float phase = a + 5.3*lr;
    float angle = phase - clock*.26;
    // A closed circular path through noise space is continuous across atan's branch cut.
    vec2 inner = vec2(cos(angle),sin(angle));
    float slow = phase-clock*.073;
    vec2 outer = vec2(cos(slow),sin(slow));
    vec2 circle = mix(inner,outer,smoothstep(1.3,5.8,radius));
    vec4 broad = texture2D(eddies,circle*.009 + vec2(.012,.044)*lr+vec2(0.,clock*.001));
    float bend = .046*(broad.r-.5)+.026*(broad.g-.5);
    vec2 uv = vec2(.06,.36)*(lr+bend)+circle*.021;
    vec4 cells = texture2D(eddies,uv);
    vec4 wisps = texture2D(eddies,vec2(.11,1.18)*(lr+bend*.76)+.006*cells.gb+circle*.035);
    float strands = .46*broad.b+.44*cells.r+.27*wisps.b;
    float thread = smoothstep(.56,.82,wisps.r*.62+cells.b*.38);
    float structure = .15 + 2.26*sq(strands) + thread*.90;
    float shift = clamp(doppler/sqrt(radius),-.86,.86);
    float beam = exp(shift*.98);
    float edge = smoothstep(1.15,1.42,radius)*(1.-smoothstep(4.0,6.4,radius));
    float heat = clamp(1.09 - .59*lr + .16*shift + .16*(strands-.5),0.,1.);
    vec3 ember = mix(vec3(.64,.18,.047),vec3(.085,.18,.69),blue);
    vec3 amber = mix(vec3(1.,.52,.215),vec3(.26,.66,1.),blue);
    vec3 white = mix(vec3(1.,.90,.69),vec3(.81,.96,1.),blue);
    vec3 thermal = mix(mix(ember,amber,smoothstep(.04,.6,heat)),white,smoothstep(.56,1.,heat));
    float power = (1.24*exp(-.74*(radius-1.35))+.10)*structure*beam;
    return vec4(thermal*power*edge,edge*.94);
  }

  void main() {
    vec3 screen = basis*vec3(point.xy,0.);
    // Project the view plane onto a plane normal to the observer-to-hole axis.
    vec3 offset = screen-eyeAxis*dot(screen,eyeAxis);
    float b = length(offset);
    if (b>6.95) discard;
    vec3 tangent = offset/max(b,.00001);
    float col = .5+.5*sign(b-1.)*sqrt(abs(b-1.)/(b<1.?1.:6.));
    col = (.5+1024.*col)/1025.;
    float tilt = dot(eyeAxis,pole);
    float doppler = dot(cross(tangent,eyeAxis),pole);
    float across = dot(tangent,pole);
    float mu = max(abs(tilt),.006);
    float phi = atan(mu,tilt<0.?across:-across);
    vec4 first = emission(col,phi,tangent,eyeAxis,doppler);
    vec4 second = emission(col,phi+PI,tangent,eyeAxis,doppler);
    float delta = abs(b-1.);
    float aa = max(.004,pixelSize);
    float ring = exp(-sq(delta/(.006+.56*aa))) + .26*exp(-delta*37.);
    vec3 hot = mix(vec3(1.,.68,.34),vec3(.49,.78,1.),blue);
    float rim = exp(-delta*5.)*.094 + .026*exp(-delta*1.55);
    float height = abs(dot(offset,pole));
    float veil = exp(-height*3.7)*exp(-b*.32);
    // A faint scattering layer softens the edge-on image without filling the shadow.
    float scatter = exp(-sq((b-1.5)/.64))*.12 + .055*exp(-.56*b);
    float mist = texture2D(eddies,vec2(b*.021,height*.07)+vec2(-clock*.0009,0.)).g;
    float grazing = 1. - smoothstep(.006,.064,mu);
    vec3 light = first.rgb*(1.-.27*grazing) + second.rgb*(.41+.32*grazing)*(1.-first.a);
    light += hot*(ring*.96+rim)*(.87+.32*doppler)*(1.-first.a*.90);
    light += hot*(veil*.38+scatter)*(.68+.64*mist)*smoothstep(.94,1.4,b);
    // Darken the shadow and strongly deflected sky, then add sparse lensed background stars.
    float eclipse = 1.-smoothstep(1.-aa,1.+aa,b);
    float lens = 1.-smoothstep(1.,3.7,b);
    float escape = dot(texture2D(orbits,vec2(col,.5/513.)).ba,unpack16)*2.*PI;
    if (escape>0. && lens>0.) {
      vec3 sky = (cos(escape)*eyeAxis + sin(escape)*tangent)*67.;
      vec3 cell = floor(sky);
      float star = smoothstep(.973,.998,hash(cell))*exp(-34.*dot(fract(sky)-.5,fract(sky)-.5));
      light += vec3(.65,.80,1.)*star*lens*.82*(1.-first.a);
    }
    float opacity = max(max(eclipse,lens*.91),max(first.a,second.a));
    gl_FragColor = vec4(light*(1.-smoothstep(6.3,6.95,b)),opacity);
  }
`;
