/* global THREE, galacticPosition, GALAXY_ARMS, armSample, GALAXY_BAR */
"use strict";

function createAtlasGrid(sun, labelLayer) {
  const fine = [];
  const major = [];
  const marks = [];
  const point = (radius, longitude) => {
    const p = galacticPosition(sun, [radius, longitude, 0]);
    p.y = .20;
    return p;
  };
  const segment = (list, a, b) => list.push(a.x, a.y, a.z, b.x, b.y, b.z);
  function mark(position, text) {
    const label = document.createElement("span");
    label.textContent = text;
    labelLayer.append(label);
    marks.push({ label, position });
  }
  for (let radius = 7500; radius <= 75000; radius += 7500) {
    const emphasized = radius % 15000 === 0;
    let last = point(radius, 0);
    for (let angle = 2; angle <= 360; angle += 2) {
      const next = point(radius, angle);
      segment(emphasized ? major : fine, last, next);
      last = next;
    }
    if (emphasized) {
      const longitude = radius <= 30000 ? 180 : radius === 75000 ? 12 : 0;
      mark(point(radius, longitude), radius.toLocaleString("en-US") + " ly");
    }
  }
  for (let longitude = 0; longitude < 360; longitude += 15) {
    const emphasized = longitude % 30 === 0;
    if (emphasized) {
      segment(major, point(900, longitude), point(75000, longitude));
      mark(point(77700, longitude), longitude + "°");
    } else {
      for (let radius = 1800; radius < 75000; radius += 3500) {
        segment(fine, point(radius, longitude), point(Math.min(radius + 1650, 75000), longitude));
      }
    }
  }
  const group = new THREE.Group();
  for (const [vertices, opacity] of [[fine, .13], [major, .34]]) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
      color: 0xbacbe7, transparent: true, opacity, depthTest: false, depthWrite: false,
    }));
    lines.renderOrder = 10;
    group.add(lines);
  }
  group.visible = false;
  const projected = new THREE.Vector3();
  return {
    group,
    update(camera, width, height, visible, showScale) {
      group.visible = visible;
      labelLayer.hidden = !visible || !showScale;
      if (labelLayer.hidden) return;
      for (const { label, position } of marks) {
        projected.copy(position).project(camera);
        label.hidden = Math.abs(projected.x) > .94 || Math.abs(projected.y) > .93 || Math.abs(projected.z) >= 1;
        if (!label.hidden) {
          label.style.left = `${(projected.x + 1) * width / 2}px`;
          label.style.top = `${(1 - projected.y) * height / 2}px`;
        }
      }
    },
  };
}

function atlasRegionIllustration(sun, region, english, target = null) {
  const canvas = document.createElement("canvas");
  canvas.width = 840;
  canvas.height = 580;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#080f20";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const x = 420, y = 285, scale = 1.77;
  ctx.strokeStyle = "#344662";
  ctx.lineWidth = 1;
  for (const radius of [42, 80, 119, 140]) {
    ctx.beginPath();
    ctx.arc(x, y, radius * scale, 0, Math.PI*2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(GALAXY_BAR);
  ctx.fillStyle = region?.callout ? "#ffe1a4" : "#c29d70";
  ctx.beginPath();
  ctx.ellipse(0, 0, 27*scale, 10*scale, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
  for (const arm of GALAXY_ARMS) {
    const highlighted = region?.arm === arm;
    ctx.lineWidth = highlighted ? 10 : 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = highlighted ? "#ffce84" : region ? "#59739a" : arm.color;
    ctx.beginPath();
    for (let beta = arm.span[0]; beta <= arm.span[1]; beta++) {
      const sample = armSample(arm, beta);
      if (sample.covered || Math.floor(beta/3)%2 === 0)
        ctx.lineTo(x + sample.x * scale, y + sample.z * scale);
      else ctx.moveTo(x + sample.x * scale, y + sample.z * scale);
    }
    ctx.stroke();
  }
  if (target) {
    const tx = x + target.position.x * scale, ty = y + target.position.z * scale;
    ctx.strokeStyle = "#d8a4ea";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + sun.x * scale, y + sun.z * scale);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.fillStyle = "#ffd7f7";
    ctx.beginPath();
    ctx.arc(tx, ty, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "21px system-ui, sans-serif";
    ctx.textAlign = tx < x ? "right" : "left";
    ctx.fillText(target.english, tx + (tx < x ? -13 : 13), ty - 11, Math.min(300, (tx < x ? tx : canvas.width - tx) - 24));
    ctx.textAlign = "left";
    ctx.fillStyle = "#f1d7a0";
    ctx.fillText(english ? "Galactic Center" : "银河系中心", x + 12, y + 34);
  }
  ctx.fillStyle = "#ffe6af";
  ctx.beginPath();
  ctx.arc(x + sun.x*scale, y + sun.z*scale, 5, 0, Math.PI*2);
  ctx.fill();
  ctx.font = "23px system-ui, sans-serif";
  ctx.fillText(english ? "Sun" : "太阳", x + sun.x*scale + 12, y + sun.z*scale - 10);
  ctx.fillStyle = "#d9e7f9";
  ctx.font = "28px system-ui, sans-serif";
  const subject = target ?? region;
  ctx.fillText(subject ? (english ? subject.english : subject.name) : (english ? "Milky Way" : "银河系"), 32, 49);
  ctx.font = "19px system-ui, sans-serif";
  ctx.fillText(english ? "Schematic atlas · top view" : "航图结构示意 · 俯视", 32, 548);
  return canvas.toDataURL("image/png");
}

// Static geometry, created only on first use. The scientific layer is a plane projection.
function createScienceAtlas(sun, pixel, targets) {
  const group = new THREE.Group();
  const ink = { depthTest:false, depthWrite:false, transparent:true };
  function lines(points, color, opacity, order) {
    const mesh = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ ...ink, color, opacity }));
    mesh.renderOrder = order;
    group.add(mesh);
  }
  const position = (radius, beta) => new THREE.Vector3(
    radius*Math.cos(SUN_ANGLE-beta*DEG), 0, radius*Math.sin(SUN_ANGLE-beta*DEG));
  const grid = [];
  for (let radius = 5; radius <= 20; radius += 5) {
    for (let i=0; i<360; i+=2) grid.push(position(radius*ARM_UNITS,i),position(radius*ARM_UNITS,i+2));
  }
  for (let b=0; b<360; b+=30) grid.push(position(0,b),position(20*ARM_UNITS,b));
  lines(grid,0xb3ccf3,.24,11);
  for (const arm of GALAXY_ARMS) {
    const fitted = [], extended = [], strip = [], indices = [];
    let last;
    for (let b=arm.span[0]; b<=arm.span[1]; b+=.5) {
      const s = armSample(arm,b);
      const point = new THREE.Vector3(s.x,0,s.z);
      const index = strip.length;
      for (const side of [-1,1]) {
        strip.push(new THREE.Vector3(s.x+side*s.sigma*s.nx,0,s.z+side*s.sigma*s.nz));
      }
      if (last) {
        if (b>arm.fit[0] && b<=arm.fit[1]) fitted.push(last,point);
        else if (Math.floor(b/2)%2===0) extended.push(last,point);
        // Show widths along the fitted span and nearby continuation only.
        // Long illustrative extensions have no measured cross-section.
        if (b > arm.fit[0] - 36 && b <= arm.fit[1] + 12) {
          indices.push(index-2,index-1,index,index-1,index,index+1);
        }
      }
      last = point;
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(strip);
    geometry.setIndex(indices);
    const band = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      ...ink, side:THREE.DoubleSide, color:arm.color, opacity:.23,
    }));
    band.renderOrder = 12;
    group.add(band);
    lines(fitted,arm.color,.98,13);
    lines(extended,arm.color,.77,13);
  }
  const rotation = [];
  for (let b=-30; b<10; b++) rotation.push(position(116,b),position(116,b+1));
  for (const r of [112,120]) rotation.push(position(116,10),position(r,6));
  lines(rotation,0xf0f7ff,.95,14);
  lines([sun,pixel],0xffdb72,1,15);
  function dots(points, color, size) {
    const cloud = new THREE.Points(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.PointsMaterial({ ...ink, color, size, sizeAttenuation:false }));
    cloud.renderOrder = 16;
    group.add(cloud);
  }
  dots(targets.filter(t=>t.catalogGroup === "globular").map(t=>t.position),0xffdeb0,6);
  dots(targets.filter(t=>HII_IDS.includes(t.id) || (t.catalogGroup && t.model === "nebula")).map(t=>t.position),0xff8fbd,5);
  dots([sun],0xffdf81,6);
  group.visible = false;
  return group;
}
