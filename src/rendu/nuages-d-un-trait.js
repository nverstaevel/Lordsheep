/* ================= v304 : la planète, plus légère =================
   Les boules de tous les nuages se dessinent ensemble, en deux traits : les corps, puis les contours. Et ce qui ne montre rien n'est plus envoyé à la carte graphique : un semis sans points, un halo éteint, un orage de l'autre côté du monde. */
class NuagesDUnTrait {
  B = [];
  corps = null;
  contour = null;
  sph = new THREE.Sphere();
  m = new THREE.Matrix4();
  k = new THREE.Matrix4().makeScale(1.055, 1.055, 1.055);

  naitre() {
    for (const c of clouds) for (const b of c.piv.children[0].children) this.B.push([c, b]);
    const { geometry, matiere } = nuageDeBase,
      faire = mat => {
        const o = new THREE.InstancedMesh(geometry, mat, this.B.length);
        o.frustumCulled = false;
        o.count = 0;
        o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        scene.add(o);
        return o;
      };
    this.corps = faire(matiere);
    /* un nuage se cerne de ciel, pas de noir */
    const bord = new THREE.MeshBasicMaterial({ color: '#7f97b8', side: THREE.BackSide });
    bord.onBeforeCompile = nightPatch;
    this.contour = faire(bord);
  }

  /* des bourgeons s'ajoutent : il faut de la place pour eux (ciel/vie-des-nuages.js) */
  agrandir() {
    for (const o of [this.corps, this.contour]) {
      o.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(this.B.length * 16), 16);
      o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    }
  }

  /* une boule derrière la planète ou hors du cadre ne se dessine pas */
  assembler() {
    let n = 0;
    for (const c of clouds) c.piv.updateMatrixWorld();
    for (const [c, b] of this.B) {
      if (!c.piv.visible || !c.piv.children[0].visible || !b.visible) continue;
      this.sph.center.setFromMatrixPosition(b.matrixWorld);
      this.sph.radius = 0.8;
      if (!vuesAllegees.off && !relief.play && (!vuesAllegees.fr.intersectsSphere(this.sph) || derriereLaPlanete(this.sph.center, 0.8)))
        continue;
      this.corps.setMatrixAt(n, b.matrixWorld);
      this.contour.setMatrixAt(n++, this.m.multiplyMatrices(b.matrixWorld, this.k));
    }
    for (const o of [this.corps, this.contour]) {
      o.count = n;
      o.instanceMatrix.updateRange.count = n * 16;
      o.instanceMatrix.needsUpdate = true;
    }
  }
}

/* une boule de rayon r, au point p, entièrement cachée par la courbure du monde */
function derriereLaPlanete(p, r) {
  const D = camera.position.length(),
    L = p.length(),
    ro = vuesAllegees.ro;
  if (D <= ro + 0.1 || L <= 1 || L + r <= ro) return false;
  const lim = Math.acos(ro / D) + Math.acos(ro / (L + r)) + r / L;
  return lim < Math.PI && p.dot(camera.position) / (L * D) < Math.cos(lim);
}

/* rien à montrer : ni point, ni lueur */
function neMontreRien(o) {
  if (o.children.length) return !!o.userData.orage && !relief.play && derriereLaPlanete(o.position, 2.4);
  const m = o.material;
  if (!m) return false;
  if (o.isPoints) return o.geometry.drawRange.count === 0;
  return m.transparent === true && m.opacity === 0 && !m.depthWrite && !m.isShaderMaterial;
}
const nuagesDUnTrait = new NuagesDUnTrait();
nuagesDUnTrait.naitre();
