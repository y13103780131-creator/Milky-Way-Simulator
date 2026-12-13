"use strict";
// Independent of the rendering lookup. Baselines are v1.15.0 planar distances (kpc).
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const THREE = require("../resources/vendor/three.min.js");
const read = name => fs.readFileSync("resources/" + name + ".js", "utf8");
const ctx = vm.createContext({ THREE });
const { arms, sample, ray, targets, frame, position, units } = vm.runInContext(
  read("spiral-model") + "\n" + read("galaxy-targets") +
  "\n({arms:GALAXY_ARMS,sample:armSample,ray:armRay,targets:galaxyTargets,frame:GALACTIC_FRAME,position:galacticPosition,units:ARM_UNITS})",ctx);
const sun = new THREE.Vector3(...frame.sun);
const kpc = frame.solarLy / frame.lyPerKpc / Math.hypot(sun.x,sun.z);
assert.equal(new Set(arms.map(a=>a.id)).size,6);
for (const arm of arms) {
  const [lo,hi,kink,r,p1,p2,w] = arm.fit;
  assert.ok(arm.span[0] <= lo && arm.span[1] >= hi);
  assert.ok(Math.abs(sample(arm,kink).sigma/units-w) < 1e-8);
  for (const b of [lo,kink,hi]) {
    const expected = r*Math.exp((kink-b)*Math.PI/180*Math.tan((b<=kink?p1:p2)*Math.PI/180));
    assert.ok(Math.abs(sample(arm,b).radius/units-expected)<1e-8);
  }
  for(let b=arm.span[0]+.25;b<arm.span[1];b+=.25){
    const s=sample(arm,b);
    assert.ok(s.radius>0 && s.sigma>0 && Math.abs(Math.hypot(s.nx,s.nz)-1)<1e-6);
    assert.ok(Math.abs(s.radius-sample(arm,b-.25).radius)<.25);
    assert.ok(ray(Math.atan2(s.z,s.x)).some(t=>t.arm===arm && Math.abs(t.radius-s.radius)<.001));
  }
}
const rows=[];
for(const [id,group,baseline] of [
  ["sun","orion",.20], ["rainy","sagittarius",5.58], ["carina","sagittarius",5.62],
  ["eta_car","sagittarius",5.62], ["eagle","sagittarius",5.29], ["m17","sagittarius",5.29],
  ["w3","perseus",6.34], ["ngc7538","perseus",6.32], ["m11","scutum",1.47], ["w43","scutum",4.35],
]){
  const p=id==="sun"?sun:position(sun,targets.find(t=>t.id===id).coordinates);
  const arm=arms.find(a=>a.id===group);
  let gap=Infinity,nearest;
  for(let b=arm.span[0];b<=arm.span[1];b+=.01){
    const s=sample(arm,b);
    const d=Math.hypot(s.x-p.x,s.z-p.z)*kpc;
    if(d<gap){gap=d;nearest=s}
  }
  const sigma=nearest.sigma*kpc;
  rows.push({id,baseline,now:+gap.toFixed(3),sigma:+sigma.toFixed(3),beta:+nearest.beta.toFixed(2),covered:nearest.covered});
  if(id==="rainy")assert.ok(gap<sigma && nearest.beta<0);
}
console.table(rows);
assert.ok(rows.filter(r=>r.now<r.baseline).length>=8);
