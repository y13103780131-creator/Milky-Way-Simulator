// Minimal ambient API used by the catalogue with the bundled global Three.js.
declare namespace THREE {
  class Vector3 {
    constructor(x:number, y:number, z:number);
    x:number;
    y:number;
    z:number;
    normalize():this;
    clone():Vector3;
    addScaledVector(vector:Vector3, scalar:number):this;
  }
  namespace MathUtils { function degToRad(degrees:number):number; }
}
