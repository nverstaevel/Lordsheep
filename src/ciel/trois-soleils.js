/* ================= v272 : trois soleils =================
   Dans le grand froid, quand le soleil est bas, l'air est plein de cristaux. Un anneau pâle l'entoure, et de chaque côté se lève un autre soleil, plus timide. */
class TroisSoleils extends Systeme {
  k = 0;
  G = null;

  constructor() {
    super('PHE');
  }

  recommencer() {
    this.k = 0;
  }

  dessiner(rdt) {
    const e = contemplation.vc ? contemplation.vc.dot(directionDuSoleil) : 0,
      fr =
        enContemplation() &&
        !relief.play &&
        positionDeVue.d < 17 &&
        !Planete.pleut(contemplation.vc) &&
        (Planete.estPolaire(contemplation.vc) || (Math.abs(contemplation.vc.y) > 0.72 && (ecosysteme.si === 3 || ecosysteme.snow > 0.5)))
          ? Sphere.adoucir(-0.05, 0.06, e) * Sphere.adoucir(0.5, 0.3, e)
          : 0;
    this.k += (fr - this.k) * Math.min(1, rdt * 0.5);
    if (this.k < 0.02) {
      if (this.G) this.G.visible = false;
      return;
    }
    if (!this.G) this.G = pheFait();
    const G = this.G;
    G.visible = true;
    G.position.copy(sunBall.position).multiplyScalar(0.99);
    G.up.copy(contemplation.vc);
    G.lookAt(camera.position);
    G.scale.setScalar(62);
    G.material.opacity = this.k * 0.85;
    if (this.k > 0.7) quatreBois.noter('parhelie', contemplation.vc, 400);
  }
}
const troisSoleils = new TroisSoleils();
function pheFait() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const x = cv.getContext('2d');
  x.clearRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 128, 96, 128, 128, 124);
  g.addColorStop(0, 'rgba(255,170,110,0)');
  g.addColorStop(0.3, 'rgba(255,186,130,.5)');
  g.addColorStop(0.55, 'rgba(255,248,225,.42)');
  g.addColorStop(1, 'rgba(190,220,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  for (const s of [1, -1]) {
    const h = x.createRadialGradient(128 + s * 109, 128, 0, 128 + s * 109, 128, 19);
    h.addColorStop(0, 'rgba(255,255,240,.95)');
    h.addColorStop(0.35, 'rgba(255,214,150,.6)');
    h.addColorStop(1, 'rgba(255,170,120,0)');
    x.fillStyle = h;
    x.fillRect(0, 0, 256, 256);
  }
  const h = x.createRadialGradient(128, 22, 0, 128, 22, 22);
  h.addColorStop(0, 'rgba(255,255,245,.4)');
  h.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = h;
  x.fillRect(80, 0, 96, 60);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      ...LUEUR
    })
  );
  m.visible = false;
  m.frustumCulled = false;
  scene.add(m);
  return m;
}
troisSoleils.brancher();
