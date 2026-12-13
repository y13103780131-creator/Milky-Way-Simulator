"use strict";
// Run from the project root with node verification/rainy-position.cjs.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const THREE = require("../resources/vendor/three.min.js");
const read = name => fs.readFileSync("resources/" + name + ".js", "utf8");
const context = vm.createContext({ THREE });
const source = read("galaxy");
const origin = source.match(/const solarPoint = (new THREE.Vector3\([^)]+\))/)[1];
const { sun, point, pixel } = vm.runInContext(read("galaxy-targets") +
  `\nconst sun = ${origin}; ({sun, point:galacticPosition(sun, rainyPixel.coordinates), pixel:rainyPixel})`, context);
const delta = point.clone().sub(sun);
const kpc = 26600 / Math.hypot(sun.x, sun.z) / 3261.56;
const inward = new THREE.Vector3(-sun.x, 0, -sun.z).normalize();
const rotation = new THREE.Vector3(-inward.z, 0, inward.x);
const x = delta.dot(inward) * kpc;
const y = delta.dot(rotation) * kpc;
const z = delta.y * kpc;
const phi = Math.atan2(y, 8.12 - x) * 180 / Math.PI;
const radius = Math.hypot(8.12 - x, y, z);
const near = (a,b,e) => assert(Math.abs(a-b)<e, a + " vs " + b);
near(delta.length()*kpc, 2.30, .0002);
near(x, .64938, .0001);
near(y, -2.20641, .0002);
near(z, -.00843, .00001);
near(phi, -16.45, .01);
near(radius, 7.79, .001);
// Independent ICRS cross-check, using the ERFA icrs2g rotation (see rainy.md).
const ra = THREE.MathUtils.degToRad(159.599022);
const dec = THREE.MathUtils.degToRad(-58.747587);
const direction = new THREE.Vector3(Math.cos(ra)*Math.cos(dec), Math.sin(ra)*Math.cos(dec), Math.sin(dec));
direction.applyMatrix3(new THREE.Matrix3().set(
  -.0548755604, -.8734370902, -.4838350155,
   .4941094279, -.4448296300, .7469822445,
  -.8676661490, -.1980763734, .4559837762
));
near(360 + THREE.MathUtils.radToDeg(Math.atan2(direction.y,direction.x)), pixel.coordinates[1], .005);
near(THREE.MathUtils.radToDeg(Math.asin(direction.z)), pixel.coordinates[2], .005);
const scenePhi = Math.atan2(y, Math.hypot(sun.x,sun.z)*kpc-x)*180/Math.PI;
near(scenePhi, -16.5, .2);
assert.equal(pixel.model,"nebula");
assert.match(source,/sagittarius: \[[^\]]*"rainy"/);
const arm = vm.runInContext(read("galaxy-volume") + "\nGALAXY_ARMS[2]", context);
const distance = vm.runInContext("galaxyArmAngle",context);
let gap = Infinity;
for (let r=arm.start;r<arm.end;r+=.01) {
  const angle=distance(arm,r);
  gap=Math.min(gap,Math.hypot(point.x-r*Math.cos(angle),point.z-r*Math.sin(angle)));
}
console.log({position:point.toArray(),x,y,z,phi,scenePhi,radius,armGap:gap,width:arm.width});
