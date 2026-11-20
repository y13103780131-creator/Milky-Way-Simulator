'use strict';

// JPL Approximate Positions of the Planets, tables 2a and 2b.
// Rows are [a, e, I, mean longitude, longitude of perihelion, longitude of node]
// followed by their rates per Julian century and optional mean-anomaly corrections.
const planetaryElements = {
  mercury: [[.38709843,.20563661,7.00559432,252.25166724,77.45771895,48.33961819],[0,.00002123,-.00590158,149472.67486623,.15940013,-.12214182]],
  venus: [[.72332102,.00676399,3.39777545,181.97970850,131.76755713,76.67261496],[-.00000026,-.00005107,.00043494,58517.81560260,.05679648,-.27274174]],
  earth: [[1.00000018,.01673163,-.00054346,100.46691572,102.93005885,-5.11260389],[-.00000003,-.00003661,-.01337178,35999.37306329,.31795260,-.24123856]],
  mars: [[1.52371243,.09336511,1.85181869,-4.56813164,-23.91744784,49.71320984],[.00000097,.00009149,-.00724757,19140.29934243,.45223625,-.26852431]],
  jupiter: [[5.20248019,.04853590,1.29861416,34.33479152,14.27495244,100.29282654],[-.00002864,.00018026,-.00322699,3034.90371757,.18199196,.13024619],[-.00012452,.06064060,-.35635438,38.35125]],
  saturn: [[9.54149883,.05550825,2.49424102,50.07571329,92.86136063,113.63998702],[-.00003065,-.00032044,.00451969,1222.11494724,.54179478,-.25015002],[.00025899,-.13434469,.87320147,38.35125]],
  uranus: [[19.18797948,.04685740,.77298127,314.20276625,172.43404441,73.96250215],[-.00020455,-.00001550,-.00180155,428.49512595,.09266985,.05739699],[.00058331,-.97731848,.17689245,7.67025]],
  neptune: [[30.06952752,.00895439,1.77005520,304.22289287,46.68158724,131.78635853],[.00006447,.00000818,.00022400,218.46515314,.01009938,-.00606302],[-.00041348,.68346318,-.10162547,7.67025]],
  pluto: [[39.48686035,.24885238,17.14104260,238.96535011,224.09702598,110.30167986],[.00449751,.00006016,.00000501,145.18042903,-.00968827,-.00809981],[-.01262724,0,0,0]]
};

const dayMilliseconds = 86400000;
const j2000 = 2451545;
const tau = Math.PI*2;
const radians = Math.PI/180;
const toJulianDay = milliseconds => milliseconds/dayMilliseconds+2440587.5;
const wrapAngle = value => Math.atan2(Math.sin(value),Math.cos(value));

const earthObliquity = 84381.448/3600*radians;
const inertialNorth = new THREE.Vector3(0,1,0);
const frameX = new THREE.Vector3(1,0,0);
const frameZ = new THREE.Vector3(0,0,1);
const earthRotation = new THREE.Quaternion();

function greenwichSiderealAngle(jd) {
  const midnight = Math.floor(jd-.5)+.5;
  const days = midnight-j2000;
  const hours = (jd-midnight)*24;
  const centuries = (jd-j2000)/36525;
  // USNO GMST with UTC as the approximation to UT1.
  return wrapAngle((6.697375+.065709824279*days+1.0027379*hours+.0000258*centuries**2)*tau/24);
}

function updateEarthOrientation(earth,jd) {
  // Convert the equator of date to the J2000 equator, then into the ecliptic scene.
  const t = (jd-j2000)/36525;
  const arcseconds = radians/3600;
  const zeta = (2306.2181*t+.30188*t*t+.017998*t*t*t)*arcseconds;
  const z = (2306.2181*t+1.09468*t*t+.018203*t*t*t)*arcseconds;
  const theta = (2004.3109*t-.42665*t*t-.041833*t*t*t)*arcseconds;
  earth.axis.quaternion.setFromAxisAngle(frameX,-earthObliquity)
    .multiply(earthRotation.setFromAxisAngle(inertialNorth,-zeta))
    .multiply(earthRotation.setFromAxisAngle(frameZ,-theta))
    .multiply(earthRotation.setFromAxisAngle(inertialNorth,-z));
  earth.mesh.rotation.y=greenwichSiderealAngle(jd);
}

function earthFixedDirection(earth,direction,out) {
  earthRotation.copy(earth.axis.quaternion).invert();
  return out.copy(direction).applyQuaternion(earthRotation)
    .applyAxisAngle(inertialNorth,-earth.mesh.rotation.y);
}

function elementsAt(body, jd) {
  const planet = planetaryElements[body.id];
  if (planet) {
    const centuries = Math.max(-50,Math.min(10,(jd-j2000)/36525));
    const [base,rates,correction] = planet;
    const [au,e,inc,longitude,periLongitude,node] = base.map((value,index)=>value+rates[index]*centuries);
    let mean = longitude-periLongitude;
    if (correction) {
      const [b,c,s,f] = correction;
      const angle = f*centuries*radians;
      mean += b*centuries*centuries+c*Math.cos(angle)+s*Math.sin(angle);
    }
    return {au,e,inc,peri:periLongitude-node,node,mean:mean*radians};
  }
  const reference = body.elements;
  return {
    au:body.au,
    e:body.e,
    inc:body.inc,
    peri:reference?.peri||0,
    node:reference?.node||0,
    mean:(reference ? reference.mean*radians : body.phase)+(jd-(reference?.epoch||j2000))/body.year*tau
  };
}

function trueAnomaly(elements) {
  const mean = wrapAngle(elements.mean);
  const e = elements.e;
  let eccentric = e>.8 ? (mean<0?-Math.PI:Math.PI) : mean+e*Math.sin(mean);
  for (let i=0;i<15;i++) {
    const next = (eccentric-e*Math.sin(eccentric)-mean)/(1-e*Math.cos(eccentric));
    eccentric -= next;
    if (Math.abs(next)<1e-10) break;
  }
  return 2*Math.atan2(Math.sqrt(1+e)*Math.sin(eccentric/2),Math.sqrt(1-e)*Math.cos(eccentric/2));
}

// Scene axes map right-handed J2000 ecliptic (x,y,z) to (x,z,-y).
function orbitPoint(elements, anomaly, out = new THREE.Vector3()) {
  const {au,e,inc,peri,node} = elements;
  const distance = radius(au*(1-e*e)/(1+e*Math.cos(anomaly)));
  const angle = anomaly+peri*radians;
  const longitude = node*radians;
  const x = distance*Math.cos(angle);
  const y = distance*Math.sin(angle);
  const plane = Math.cos(inc*radians);
  return out.set(
    x*Math.cos(longitude)-y*Math.sin(longitude)*plane,
    y*Math.sin(inc*radians),
    -x*Math.sin(longitude)-y*Math.cos(longitude)*plane
  );
}

function planetPositionAt(body, jd, out) {
  const elements = elementsAt(body,jd);
  return orbitPoint(elements,trueAnomaly(elements),out);
}

const satellitePhases = {
  '火卫一':[575.2,.3187], '火卫二':[259.3,1.2625],
  '木卫一 · 伊俄':[380,1.762732], '木卫二 · 欧罗巴':[574.4,3.525463],
  '木卫三 · 盖尼米德':[581.6,7.155588], '木卫四 · 卡利斯托':[440.3,16.690440],
  '土卫二 · 恩克拉多斯':[176.5,1.370218], '土卫三 · 特提斯':[608.3,1.887802],
  '土卫四 · 狄俄涅':[328,2.736916], '土卫五 · 瑞亚':[209.5,4.517503],
  '土卫六 · 泰坦':[168.6,15.945448], '天卫五 · 米兰达':[328.7,1.413479],
  '天卫一 · 艾瑞尔':[203.1,2.520379], '天卫二 · 翁布里尔':[611.2,4.144177],
  '天卫三 · 泰坦妮娅':[281.6,8.705869], '天卫四 · 奥伯龙':[352.6,13.463237],
  '海卫一 · 崔顿':[240.7,-5.8792], '卡戎':[304.1,6.387222]
};

function moonAngleAt(moon,jd) {
  const days = jd-j2000;
  if (moon.name==='月球') {
    const mean = (218.316+13.176396*days)*radians;
    const anomaly = (134.963+13.064993*days)*radians;
    return wrapAngle(mean+6.289*radians*Math.sin(anomaly));
  }
  const reference=satellitePhases[moon.name];
  return reference?wrapAngle(reference[0]*radians+days/reference[1]*tau):wrapAngle(moon.phase+days/moon.period*tau);
}

function moonOffsetAt(moon,jd,distance,out = new THREE.Vector3()) {
  const angle = moonAngleAt(moon,jd);
  return out.set(Math.cos(angle)*distance,Math.sin(angle)*distance*.08,-Math.sin(angle)*distance);
}

