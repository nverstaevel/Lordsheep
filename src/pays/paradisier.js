/* ================= v274 : le paradisier =================
   À l'aube, il balaie sa scène, feuille après feuille. Elle arrive, se pose sur une branche. Alors il ouvre sa cape : il n'y a plus d'oiseau, seulement un ovale noir avec un sourire bleu, qui saute autour d'elle. */
const MODELES_PARADISIER = {
  male: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.04, 10, 7), '#17161d', Forme.place(0, 0.055, 0, 0.9, 0.95, 1.3)],
      [Forme.sphere(0.026, 8, 6), '#1e1c26', Forme.place(0, 0.1, 0.042)],
      [Forme.cone(0.006, 0.026, 5), '#0c0c10', Forme.place(0, 0.1, 0.074, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.018, 7, 5), '#28d0c8', Forme.place(0, 0.078, 0.046, 1.3, 0.6, 0.5)],
      [Forme.sphere(0.004, 4, 3), '#f6e27a', Forme.place(0.02, 0.108, 0.056)],
      [Forme.sphere(0.004, 4, 3), '#f6e27a', Forme.place(-0.02, 0.108, 0.056)],
      [Forme.boite(0.02, 0.006, 0.05), '#17161d', Forme.place(0, 0.05, -0.065)],
      [Forme.cylindre(0.003, 0.003, 0.03, 4), '#50484a', Forme.place(0.013, 0.012, 0)],
      [Forme.cylindre(0.003, 0.003, 0.03, 4), '#50484a', Forme.place(-0.013, 0.012, 0)]
    ]),
    1,
    0.003
  ),
  femelle: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 9, 7), '#8a5f3e', Forme.place(0, 0.05, 0, 0.9, 0.95, 1.25)],
      [Forme.sphere(0.03, 8, 6), '#d9c2a0', Forme.place(0, 0.043, 0.008, 0.85, 0.8, 1.1)],
      [Forme.sphere(0.022, 8, 6), '#6a4a34', Forme.place(0, 0.09, 0.034)],
      [Forme.cone(0.005, 0.022, 5), '#2a2018', Forme.place(0, 0.089, 0.06, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.004, 4, 3), '#fff', Forme.place(0.016, 0.096, 0.046)],
      [Forme.sphere(0.004, 4, 3), '#fff', Forme.place(-0.016, 0.096, 0.046)],
      [Forme.boite(0.018, 0.005, 0.045), '#6a4a34', Forme.place(0, 0.045, -0.055)]
    ]),
    1,
    0.003
  ),
  cape: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 22, 12), '#0d0c12', Forme.place(0, 0.1, 0.02, 1.25, 0.95, 0.16)],
      ...Array.from({ length: 9 }, (_, i) => {
        const u = (i - 4) / 4;
        return [
          Forme.sphere(0.014, 7, 5),
          i % 2 ? '#3ce6ea' : '#1fb4e8',
          Forme.place(0.074 * u, 0.062 + 0.036 * u * u, 0.036, 1, 0.75, 0.4)
        ];
      }),
      [Forme.sphere(0.013, 8, 6), '#6ff4f0', Forme.place(0.03, 0.142, 0.036, 1, 1, 0.4)],
      [Forme.sphere(0.013, 8, 6), '#6ff4f0', Forme.place(-0.03, 0.142, 0.036, 1, 1, 0.4)]
    ]),
    1,
    0.004
  ),
  scene: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.13, 0.14, 0.012, 16), '#9a7850', Forme.place(0, 0.004, 0)],
      Forme.branche(Forme.point(-0.15, 0.0, -0.12), Forme.point(0.13, 0.1, -0.15), 0.013, 0.009, '#6a5038'),
      Forme.branche(Forme.point(0.02, 0.06, -0.138), Forme.point(0.05, 0.16, -0.15), 0.006, 0.003, '#6a5038')
    ]),
    1,
    0.004
  ),
  feuille: Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.018, 6, 3), '#b98a4a', Forme.place(0, 0.004, 0, 1.2, 0.14, 0.7)]]),
    9,
    0
  )
};

class Paradisier extends OiseauDeScene {
  static FEUILLES = 9;
  static BALAYER_UNE_FEUILLE = 1.7;
  static APPELER = 4;
  static DANSER = 22;
  static SALUER = 5;
  static PARTIR = 3;
  /** Où elle se pose pour le regarder, dans le repère de la scène. */
  static BRANCHE = { x: 0.03, z: -0.148, y: 0.075 };

  constructor() {
    super('PRD', { modeles: MODELES_PARADISIER, repos: 'rien', essais: 60 });
  }

  recommencer() {
    super.recommencer();
    this.pas = 0;
    this.balayees = 0;
    this.feuilles = Array.from({ length: Paradisier.FEUILLES }, (_, i) => ({
      angle: i * 2.4,
      rayon: 0.3 + (0.7 * ((i * 5) % 9)) / 9,
      la: true
    }));
  }

  get paysPret() {
    return jungle.on && jungle.c;
  }
  get interet() {
    return this.etat.est('danse') ? 8 : this.etat.est('rien') ? 0.6 : 4;
  }

  chercherScene() {
    return Sphere.autourDe(
      jungle.c,
      0.1,
      q => Planete.convientAuxArbres(q) && Planete.estDegage(q, 0.02) && Sphere.distance(q, jungle.c) > 0.035,
      30
    );
  }
  estSonHeure() {
    const { lieu } = this.scene;
    return Horloge.matinEntre(lieu, -0.08, 0.55) && !Planete.pleut(lieu);
  }

  jouer(dt) {
    const { etat } = this,
      { lieu } = this.scene;
    if (etat.est('part')) {
      if (etat.duree > Paradisier.PARTIR) etat.passer('rien');
    } else if (!this.estSonHeure()) {
      if (!etat.est('rien')) etat.passer('part');
    } else if (etat.est('rien')) {
      this.balayees = 0;
      for (const f of this.feuilles) f.la = true;
      etat.passer('balaie');
    } else if (etat.est('balaie')) this.balayer();
    else if (etat.est('appelle')) {
      if (etat.duree > Paradisier.APPELER) {
        etat.passer('danse');
        Sons.bruit('flap', lieu);
      }
    } else if (etat.est('danse')) {
      if (etat.duree > 3) quatreBois.noter('paradisier', lieu, 220);
      if (etat.duree > Paradisier.DANSER) etat.passer('salue');
    } else if (etat.duree > Paradisier.SALUER) etat.passer('appelle');
    if (etat.est('danse')) this.pas += dt * 0.55;
  }

  balayer() {
    const feuille = this.feuilles[this.balayees];
    if (!feuille) this.etat.passer('appelle');
    else if (this.etat.duree > Paradisier.BALAYER_UNE_FEUILLE) {
      feuille.la = false;
      this.balayees++;
      this.etat.duree = 0;
    }
  }

  /** Un point de la scène : x vers le côté, z vers l'avant. */
  point(x, z, sortie) {
    const { lieu, cap } = this.scene,
      X = OiseauDeScene.ECHELLE;
    _pl3.crossVectors(lieu, cap).normalize();
    return sortie
      .copy(lieu)
      .addScaledVector(_pl3, (x * X) / R)
      .addScaledVector(cap, (z * X) / R)
      .normalize();
  }

  poser(dtReel, maintenant) {
    const { scene, etat, modeles } = this,
      X = OiseauDeScene.ECHELLE,
      sol = Planete.rayonDuSol(scene.lieu);
    Dessin.repereEn(scene.lieu, scene.cap, sol, X);
    Dessin.ajouter(modeles.scene, _zM);
    if (etat.est('rien')) return;
    this.poserFeuilles(sol);
    this.poserFemelle(sol, maintenant);
    this.ouvrirVers(etat.est('danse') && etat.duree > 1.6 ? 1 : 0, 3.4, dtReel);
    this.poserMale(sol, maintenant);
  }

  poserFeuilles(sol) {
    for (const f of this.feuilles)
      if (f.la) {
        this.point(Math.cos(f.angle) * f.rayon * 0.11, Math.sin(f.angle) * f.rayon * 0.11, _pl1);
        Dessin.repereEn(_pl1, this.scene.cap, sol + 0.016, OiseauDeScene.ECHELLE);
        Dessin.ajouter(this.modeles.feuille, _zM);
      }
  }

  poserFemelle(sol, maintenant) {
    const { etat } = this,
      B = Paradisier.BRANCHE,
      sEnVa = etat.est('part') && etat.duree < 1.5;
    if (!etat.est('danse', 'salue') && !sEnVa) return;
    const vol = sEnVa ? etat.duree / 1.5 : etat.est('danse') ? Math.max(0, 1 - etat.duree / 1.4) : 0;
    this.point(B.x + vol * 0.5, B.z, _pl1);
    Dessin.repereEn(
      _pl1,
      this.scene.cap,
      sol + (B.y + 0.5 * vol) * OiseauDeScene.ECHELLE,
      OiseauDeScene.ECHELLE,
      0,
      0.1 * Math.sin(maintenant * 1.2)
    );
    Dessin.ajouter(this.modeles.femelle, _zM);
  }

  /** Où il est sur sa scène, vers où il se tourne, et comment il se penche. */
  allure(maintenant) {
    const { etat } = this;
    if (etat.est('balaie')) return this.allureBalayeur();
    if (etat.est('danse')) {
      const a = Math.sin(this.pas * 2.1) * 1.15,
        x = 0.075 * Math.sin(a),
        z = -0.02 + 0.05 * Math.cos(a),
        B = Paradisier.BRANCHE;
      return { x, z, capX: B.x - x, capZ: B.z - z, haut: 0.028 * Math.abs(Math.sin(maintenant * 6.5)) * this.ouverture, penche: 0 };
    }
    const debout = { x: 0, z: 0.02, capX: 0, capZ: -1, haut: 0, penche: 0 };
    if (etat.est('appelle')) debout.penche = -0.35 * Math.abs(Math.sin(etat.duree * 2.4));
    if (etat.est('part')) {
      debout.haut = etat.duree * 0.35;
      debout.x = etat.duree * 0.12;
    }
    return debout;
  }

  allureBalayeur() {
    const t = this.etat.duree,
      f = this.feuilles[this.balayees],
      avant = this.feuilles[this.balayees - 1],
      u = Sphere.adoucir(0, 1, Math.min(1, t));
    if (!f) return { x: 0, z: 0.02, capX: 0, capZ: -1, haut: 0, penche: 0 };
    const ax = avant ? Math.cos(avant.angle) * avant.rayon * 0.1 : 0,
      az = avant ? Math.sin(avant.angle) * avant.rayon * 0.1 : 0,
      bx = Math.cos(f.angle) * f.rayon * 0.1,
      bz = Math.sin(f.angle) * f.rayon * 0.1;
    return {
      x: lerp(ax, bx, u),
      z: lerp(az, bz, u),
      capX: bx - ax,
      capZ: bz - az,
      haut: 0.02 * Math.abs(Math.sin(u * 9.4)),
      penche: t > 1 ? 0.7 * Math.sin(((t - 1) / 0.7) * Math.PI) : 0
    };
  }

  poserMale(sol, maintenant) {
    const { scene, modeles, ouverture } = this,
      A = this.allure(maintenant),
      X = OiseauDeScene.ECHELLE,
      lieu = this.point(A.x, A.z, _pl1);
    _pl3.crossVectors(scene.lieu, scene.cap).normalize();
    const cap = _pl2.set(0, 0, 0).addScaledVector(_pl3, A.capX).addScaledVector(scene.cap, A.capZ);
    if (cap.lengthSq() < 1e-6) cap.copy(scene.cap);
    cap.addScaledVector(lieu, -cap.dot(lieu)).normalize();
    Dessin.repereEn(lieu, cap, sol + (0.012 + A.haut) * X, X, A.penche, 0.08 * ouverture * Math.sin(maintenant * 6.5));
    const corps = _fdA.copy(_zM);
    if (ouverture < 0.92) Dessin.ajouter(modeles.male, corps);
    if (ouverture > 0.06) Dessin.ajouter(modeles.cape, _fdB.copy(corps).scale(_pl2.set(0.35 + 0.65 * ouverture, 0.5 + 0.5 * ouverture, 1)));
  }

  raconter(liste) {
    if (!this.scene || !Regard.voit(this.scene.lieu, 0.97)) return;
    const t = {
      rien: 'Un petit rond de terre, très propre. Revenez à l’aube',
      balaie: 'Le paradisier balaie sa scène',
      appelle: 'Le paradisier appelle',
      danse: 'Le paradisier danse. On ne voit plus qu’un sourire',
      salue: 'Elle réfléchit',
      part: 'Le spectacle est fini'
    }[this.etat.nom];
    liste.push({ k: this.etat.est('rien') ? 'lieu' : 'paradisier', p: this.scene.lieu, o: this.scene, t });
  }
}
const PRD = new Paradisier().brancher();
