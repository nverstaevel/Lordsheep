/* ================= v363 : trois neiges =================
   La poudreuse : elle vient de tomber, elle scintille, et le vent la fait courir au ras du sol. La croûte : un jour de soleil, une nuit de gel, et le champ devient une laque où glisse la lumière.
   La fonte : elle commence en rond au pied des arbres, la neige grisaille, devient gros sel, et l'eau perle partout. */
const TNG = SUR_TELEPHONE ? 60 : 130;
class TroisNeiges extends Systeme {
  st = { croutes: 0, fontes: 0 };
  poudre = 0.4;
  croute = 0;
  fonte = 0;
  humide = 0;

  constructor() {
    super('TNG');
  }

  recommencer() {
    Object.assign(this, { st: { croutes: 0, fontes: 0 }, poudre: 0.4, croute: 0, fonte: 0, humide: 0 });
    tngG.count = 0;
  }

  vivre(dt) {
    if (relief.play) return;
    const vc = contemplation.vc,
      so = vc.dot(directionDuSoleil),
      sn = ecosysteme.snow,
      tombe = ecosysteme.si === 3 && Planete.pleut(vc);
    if (sn < 0.03) {
      this.poudre = this.croute = this.humide = 0;
      this.fonte = Math.max(0, this.fonte - dt * 0.1);
    } else {
      this.poudre = clamp(this.poudre + (tombe ? dt * 0.12 : -dt * 0.012 * (1 + 2 * Math.max(0, so))), 0, 1);
      if (tombe) {
        this.croute = Math.max(0, this.croute - dt * 0.12);
        this.humide = 0;
      }
      if (so > 0.35) this.humide = Math.min(1, this.humide + dt * 0.05 * so);
      /* la nuit reprend l'eau du jour : la surface se vitrifie */
      if (so < 0 && this.humide > 0.15) {
        const c = this.croute;
        this.croute = Math.min(1, this.croute + dt * 0.09);
        this.humide = Math.max(0, this.humide - dt * 0.03);
        if (c < 0.6 && this.croute >= 0.6) this.st.croutes++;
      }
      const f = ecosysteme.si === 0 ? 1 : 0;
      if (this.fonte < 0.5 && f && this.fonte + dt * 0.12 >= 0.5) this.st.fontes++;
      this.fonte = clamp(this.fonte + (f ? dt * 0.12 : -dt * 0.1), 0, 1);
      if (f) this.croute = Math.max(0, this.croute - dt * 0.05);
    }
    NEIU.value.set(this.poudre, this.croute * (1 - this.fonte), this.fonte, NEIU.value.w);
  }

  /* la poudrerie : des serpents de neige qui filent au ras du sol, dans le vent */
  dessiner(rdt, now) {
    tngG.count = 0;
    const k = clamp((leVent - 0.85) * 1.6, 0, 1) * this.poudre * Math.min(1, ecosysteme.snow * 1.5) * (1 - this.fonte),
      vc = contemplation.vc;
    if (relief.play || k < 0.05 || positionDeVue.d > 16.5 || climatEn(vc) === 'mer') return;
    const w = _tn1.copy(orages.ax).cross(vc).normalize();
    if (w.lengthSq() < 0.5) return;
    const l = _tn2.crossVectors(vc, w).normalize();
    for (let i = 0; i < TNG; i++) {
      const s = i % 9,
        a = ((i * 0.618) % 1) * 1.6,
        u = (now * (0.26 + 0.05 * (s % 3)) * (0.7 + 0.5 * leVent) + s * 0.37 + a * 0.18) % 1.6,
        x = (u - 0.8) * 0.17,
        z = ((s - 4) / 4) * 0.075 + 0.008 * Math.sin(u * 7 + s * 2 + now * 0.6) + 0.0035 * Math.sin(i * 7.1);
      _tn3.copy(vc).addScaledVector(w, x).addScaledVector(l, z).normalize();
      if (Planete.altitude(_tn3) < NIVEAU_DES_TERRES || humeurDuClimat({ p: _tn3 }) > 0.5) continue;
      const e = Math.sin((Math.PI * u) / 1.6);
      Dessin.repereEn(
        _tn3,
        w,
        Planete.rayonDuSol(_tn3) + 0.01 + 0.03 * Math.abs(Math.sin(u * 9 + i)) * ((i * 0.37) % 1),
        k * e * (0.6 + 0.7 * ((i * 0.37) % 1))
      );
      Dessin.ajouter(tngG, _zM);
    }
    if (tngG.count) tngG.instanceMatrix.needsUpdate = true;
  }
}
const troisNeiges = new TroisNeiges();
const _tn1 = new V3(),
  _tn2 = new V3(),
  _tn3 = new V3();
const tngG = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.5, 6, 4), '#ffffff', Forme.placeSimple(0, 0, 0, 0.012, 0.006, 0.12)],
    [Forme.sphere(0.5, 5, 4), '#ffffff', Forme.placeSimple(0.01, 0.004, -0.03, 0.007, 0.004, 0.06)]
  ]),
  TNG,
  Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })
);
Z2M.push(tngG);
troisNeiges.brancher();
