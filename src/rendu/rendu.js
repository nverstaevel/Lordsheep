/* ---------- Rendu ---------- */
const m4 = new THREE.Matrix4(),
  vx = new V3(),
  vy = new V3(),
  vz = new V3(),
  vp = new V3(),
  col = new THREE.Color(),
  GOLD = new THREE.Color('#ffc93a'),
  RED = new THREE.Color('#ff3b2a'),
  WHITE = new THREE.Color('#fff');
const tints = COLDEF.map(c => new THREE.Color(c.tint));
const CARGO = {
  bois: new THREE.Color('#8a5a32'),
  pierre: new THREE.Color('#9a9a9a'),
  laine: new THREE.Color('#f1e2b0'),
  foin: new THREE.Color('#f0d26a')
};
const _qt = new THREE.Quaternion(),
  _sc = new V3();
