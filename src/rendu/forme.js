/** Les pièces dont tout est fait : des volumes simples, assemblés, puis dessinés en nombre. */
class Forme {
  static sphere(r, w = 12, h = 9) {
    return new THREE.SphereGeometry(r, w, h);
  }

  static cylindre(a, b, h, s = 8) {
    return new THREE.CylinderGeometry(a, b, h, s);
  }

  static boite(w, h, d) {
    return new THREE.BoxGeometry(w, h, d);
  }

  static cone(r, h, s) {
    return new THREE.ConeGeometry(r, h, s);
  }

  static assembler(parts) {
    parts = mrPieces(parts);
    const pos = [],
      nor = [],
      col = [],
      cnt = [];
    for (const [g0, c, m] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      g.applyMatrix4(m);
      const cc = new THREE.Color(c);
      const p = g.attributes.position,
        n = g.attributes.normal,
        mc = g0.userData.mrc ? g0.attributes.color : null;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        nor.push(n.getX(i), n.getY(i), n.getZ(i));
        if (mc) col.push(mc.getX(i), mc.getY(i), mc.getZ(i));
        else col.push(cc.r, cc.g, cc.b);
      }
      cnt.push(p.count);
    }
    const g = new THREE.BufferGeometry();
    g.userData.n = cnt;
    g.userData.parts = parts;
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (parts.length === 1 && parts[0][0].userData.aile) Poignets.donner(g);
    return g;
  }

  static place(x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    return new THREE.Matrix4().compose(
      new V3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new V3(sx, sy, sz)
    );
  }

  static placeSimple(x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) {
    return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new V3(sx, sy, sz));
  }

  static point(x, y, z) {
    return new V3(x, y, z);
  }

  static branche(a, b, r0, r1, c) {
    const d = new V3().subVectors(b, a),
      m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()));
    m.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return [Forme.cylindre(r1, r0, d.length() * 1.04, 6), c, m];
  }

  static yeux(x, y, z, r = 0.012) {
    return [
      [Forme.sphere(r, 5, 4), '#111111', Forme.placeSimple(x, y, z)],
      [Forme.sphere(r, 5, 4), '#111111', Forme.placeSimple(-x, y, z)]
    ];
  }

  static oeil(x, y, z, r = 0.007, iris) {
    return [1, -1].flatMap(k => [
      ...(iris ? [[Forme.sphere(r * 1.35, 6, 5), iris, Forme.place(k * x, y, z - r * 0.35)]] : []),
      [Forme.sphere(r, 6, 5), '#17110d', Forme.place(k * x * 1.04, y, z)],
      [Forme.sphere(r * 0.36, 4, 3), '#ffffff', Forme.place(k * x * 1.1, y + r * 0.45, z + r * 0.75)]
    ]);
  }

  static enNombre(g, n, m) {
    const x = new THREE.InstancedMesh(g, m || Forme.matiere(1), n);
    for (let i = 0; i < n; i++) x.setColorAt(i, WHITE);
    x.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    x.frustumCulled = false;
    x.count = 0;
    scene.add(x);
    return x;
  }

  static enNombreAvecContour(geo, n, th = 0.012) {
    const m = Forme.enNombre(geo, n);
    if (th) {
      const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
      h.instanceMatrix = m.instanceMatrix;
      h.frustumCulled = false;
      h.count = 0;
      scene.add(h);
      hulls.push([m, h]);
    }
    Z2M.push(m);
    return m;
  }

  static matiere(vc) {
    return vc ? Forme.matiereBD({ vertexColors: true }) : Forme.matiereBD({ color: '#ffffff' });
  }

  static matiereBD(o = {}) {
    const m = new THREE.MeshToonMaterial(Object.assign({ gradientMap: GM }, o));
    m.onBeforeCompile = nightPatch;
    m.customProgramCacheKey = () => 'night';
    return m;
  }

  static contour(m, k = 1.08) {
    const o = new THREE.Mesh(m.geometry, inkMat);
    o.scale.setScalar(k);
    m.add(o);
    return m;
  }

  static matiereDuContour(th, extra) {
    const m = new THREE.MeshBasicMaterial(Object.assign({ color: ENCRE, side: THREE.BackSide }, extra));
    m.onBeforeCompile = sh => {
      hkSh(sh);
      sh.vertexShader = sh.vertexShader.replace(
        HULLK,
        HULLK +
          '\ntransformed += normalize(normal) * hk * ' +
          th.toFixed(4) +
          '; if (aO.y < -1.5 && aO.y > -5. && (aO.y < -3.4 || aO.y > -3.1)) transformed = vec3(0.);'
      );
      souffleVivant.nuancer(sh);
    };
    m.customProgramCacheKey = () => 'hull' + th;
    m.userData.th = th;
    return m;
  }
}
