const $ = id => document.getElementById(id);
const V3 = THREE.Vector3;
const TAU = Math.PI * 2,
  R = 10,
  DAY = 60; /* un jour, en heures du monde ; une saison en compte 72 : chaque lieu y voit au moins un matin */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

const cap = s => s[0].toUpperCase() + s.slice(1);
