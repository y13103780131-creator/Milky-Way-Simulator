"use strict";
// Test the production texture data independently of WebGL.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {data,width,height} = vm.runInNewContext(
  fs.readFileSync("resources/black-hole.js","utf8")+"\nbuildOrbitTable()",{}
);
const u = (i,j) => {
  const k = 4*(j*width+i);
  return (256*data[k]+data[k+1])/65535;
};
const escape = i => 2*Math.PI*(256*data[4*i+2]+data[4*i+3])/65535;
const mid = (width-1)/2;
for (let i=0; i<width; i++) {
  assert.equal(u(i,0),0);
  if (i < mid) assert.equal(escape(i),0);
  if (escape(i)) {
    assert.ok(i>mid && escape(i)>Math.PI);
    assert.equal(u(i,height-1),0);
  }
}
assert.equal(u(mid/2,height-1),1);
assert.ok(Math.abs(u(mid,height-1) - 2/3)<.01);
assert.ok(escape(800)>escape(950) && escape(950)>escape(1024));
assert.ok(escape(1024)-Math.PI>.105 && escape(1024)-Math.PI<.135);
console.log("Orbit table OK",width,height,"critical u",u(mid,height-1),"deflection at b=7",escape(1024)-Math.PI);
