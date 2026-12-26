const $ = id => document.getElementById(id);
const V3 = THREE.Vector3;
const TAU = Math.PI * 2,
  R = 10,
  DAY = 90;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

const cap = s => s[0].toUpperCase() + s.slice(1);
