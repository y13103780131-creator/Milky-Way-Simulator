'use strict';

const ephemerisTracks = new Map();
const ephemerisVector = new THREE.Vector3();
let ephemerisTotal = 0;
let ephemerisSyncing = false;

function readEphemeris(key,jd,out) {
  const rows = ephemerisTracks.get(key);
  if (!rows || jd<=rows[0][0] || jd>=rows[rows.length-1][0]) return 0;
  const index = rows.findIndex(row=>row[0]>=jd);
  const a = rows[index-1], b = rows[index];
  const span = b[0]-a[0];
  const t = (jd-a[0])/span;
  const t2 = t*t, t3 = t2*t;
  const p0 = 2*t3-3*t2+1, p1 = -2*t3+3*t2;
  const v0 = (t3-2*t2+t)*span, v1 = (t3-t2)*span;
  const axis = i=>p0*a[i]+p1*b[i]+v0*a[i+3]+v1*b[i+3];
  out.set(axis(1),axis(3),-axis(2));
  const fadeIn = THREE.MathUtils.smoothstep(jd,rows[0][0],rows[1][0]);
  const fadeOut = 1-THREE.MathUtils.smoothstep(jd,rows[rows.length-2][0],rows[rows.length-1][0]);
  return fadeIn*fadeOut;
}

function applyHeliocentricEphemeris(key,jd,position) {
  const amount = readEphemeris(key,jd,ephemerisVector);
  if (!amount) return null;
  const au = ephemerisVector.length();
  if (!au) return null;
  position.lerp(ephemerisVector.multiplyScalar(radius(au)/au),amount);
  return {au,amount};
}

function applySatelliteEphemeris(moon,jd,displayDistance,offset) {
  const amount = readEphemeris(moon.name,jd,ephemerisVector);
  if (amount) {
    const kmPerAU = 149597870.7;
    offset.lerp(ephemerisVector.multiplyScalar(displayDistance*kmPerAU/moonOrbitKm[moon.name]),amount);
  }
}

function updateEphemerisStatus(jd) {
  const status = document.getElementById('ephemerisStatus');
  const count = document.getElementById('ephemerisCount');
  const active = [...ephemerisTracks.values()].filter(rows=>jd>rows[0][0]&&jd<rows[rows.length-1][0]).length;
  const label = ephemerisSyncing?'同步星历中':active?'JPL 星历':'内置轨道';
  const text = active+'/'+ephemerisTotal;
  // Track the source label separately so English translation survives updates.
  if (status.dataset.label!==label) {
    status.dataset.label=label;
    status.textContent=label;
  }
  if (count.textContent!==text) count.textContent=text;
  count.hidden=!ephemerisTotal||(!ephemerisSyncing&&!active);
}

if (window.chrome?.webview) {
  const bridge = window.chrome.webview;
  bridge.addEventListener('message',event=>{
    if (typeof event.data!=='string'||!event.data.startsWith('EPHEMERIS|')) return;
    let message;
    try { message=JSON.parse(event.data.slice('EPHEMERIS|'.length)); } catch { return; }

    if (message.kind==='start') {
      ephemerisTotal=message.total;
      ephemerisSyncing=true;
    } else if (message.kind==='target'&&message.rows?.length>=3) {
      const valid=message.rows.every((row,index)=>Array.isArray(row)&&row.length===7&&
        row.every(Number.isFinite)&&(!index||row[0]>message.rows[index-1][0]));
      if (valid) ephemerisTracks.set(message.key,message.rows);
    } else if (message.kind==='done') {
      ephemerisSyncing=false;
    }
  });
  document.addEventListener('DOMContentLoaded',()=>bridge.postMessage('ephemeris:startup'),{once:true});
}

