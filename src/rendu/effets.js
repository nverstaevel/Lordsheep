/* ---------- Effets ---------- */
const beamGeo = new THREE.CylinderGeometry(0.3, 2.4, 9, 28, 1, true);
beamGeo.translate(0, 4.5, 0);

function fxBolt(p) {
  const pts = [],
    n = 10,
    h = Math.max(Planete.altitude(p), 0);
  Sphere.repere(p);
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      j = i === n ? 0 : 1;
    pts.push(
      new V3()
        .copy(p)
        .multiplyScalar(R * (1 + h) + 9 * (1 - k))
        .addScaledVector(_b1, rnd(-0.45, 0.45) * j)
        .addScaledVector(_b2, rnd(-0.45, 0.45) * j)
    );
  }
  const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.01), 60, 0.09, 6, false);
  const m = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#ffe14a', transparent: true }));
  m.add(new THREE.Mesh(tg, Forme.matiereDuContour(0.07, { transparent: true })));
  scene.add(m);
  amb.intensity = 1.6;
  effects.push({
    m,
    t: 0,
    life: 0.6,
    f: (e, k) => {
      e.m.traverse(o => {
        if (o.material) o.material.opacity = 1 - k * k;
      });
    }
  });
}
