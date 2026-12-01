/* global THREE, galacticPosition, GALAXY_ARMS, galaxyArmAngle, GALAXY_BAR */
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
    ctx.strokeStyle = highlighted ? "#ffce84" : region ? "#59739a" : "#90b6e8";
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let radius = arm.start; radius <= arm.end; radius++) {
      const angle = galaxyArmAngle(arm, radius);
      const dx = x + Math.cos(angle) * radius * scale;
      const dy = y + Math.sin(angle) * radius * scale;
      if (radius === arm.start) ctx.moveTo(dx, dy);
      else ctx.lineTo(dx, dy);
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
    ctx.fillText(target.english, tx + (tx < x ? -13 : 13), ty - 11);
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
