/* ================= v72 : on zoome, et on passe sous l'eau =================
   Pas de bouton : quand on s'approche assez de la mer, la caméra traverse la surface. Glisser de côté tourne la tête, glisser de haut en bas fait avancer.
   On recule, et elle remonte. */
const dvBr = [3.9, 2.7, 1.8, 1.05].map((r, i) => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r, 20, 14),
    new THREE.MeshBasicMaterial({
      color: '#2f9fc4',
      side: THREE.BackSide,
      transparent: true,
      opacity: [0.6, 0.36, 0.24, 0.13][i],
      depthWrite: false
    })
  );
  m.renderOrder = 20 + i;
  m.visible = false;
  m.frustumCulled = false;
  scene.add(m);
  return m;
});
const dvP = new V3(),
  dvL = new V3(),
  dvU = new V3(),
  dvA = new V3(),
  dvC = [
    new THREE.Color('#3bb2d6'),
    new THREE.Color('#0c2748'),
    new THREE.Color('#8be4f2'),
    new THREE.Color('#173b66'),
    new THREE.Color('#1f6f9e')
  ],
  dvNear = camera.near;
