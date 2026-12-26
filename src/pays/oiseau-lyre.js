/* ================= v276 : l'oiseau-lyre =================
   Au matin, dans le bush, il gratte son petit tertre, puis il rabat sa queue par-dessus sa tête comme un voile d'argent. Il n'a pas de chanson à lui : il redit celles des autres, l'une après l'autre. */
const plumeDeLyre = (s, y0, z) => Array.from({ length: 7 }, (_, i) => { const u = i / 6, x = s * (.02 + .055 * Math.sin(u * 2.7) + .012 * u), x2 = s * (.02 + .055 * Math.sin((i + 1) / 6 * 2.7) + .012 * (i + 1) / 6); return i < 6 ? Forme.branche(Forme.point(x, y0 + u * .12, z + u * .1), Forme.point(x2, y0 + (i + 1) / 6 * .12, z + (i + 1) / 6 * .1), .0062, .0056, i % 2 ? '#c98a52' : '#e2b27a') : [Forme.sphere(.0095, 7, 5), '#3a2a26', Forme.place(x, y0 + .12, z + .1)]; }).filter(Boolean);
const MODELES_OISEAU_LYRE = {
  corps: Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.04, 10, 7), '#7a5a44', Forme.place(0, .066, 0, .85, .92, 1.3)], [Forme.sphere(.03, 8, 6), '#9a8474', Forme.place(0, .056, .014, .85, .8, 1.1)], [Forme.cylindre(.012, .018, .045, 7), '#80604a', Forme.place(0, .1, .044, 1, 1, 1, .5)], [Forme.sphere(.021, 8, 6), '#6c4e3c', Forme.place(0, .124, .06)], [Forme.cone(.005, .026, 5), '#2a2220', Forme.place(0, .122, .088, 1, 1, 1, Math.PI / 2)], [Forme.sphere(.0042, 5, 4), '#17151a', Forme.place(.017, .129, .067)], [Forme.sphere(.0042, 5, 4), '#17151a', Forme.place(-.017, .129, .067)], [Forme.cylindre(.0038, .0038, .042, 4), '#4c4440', Forme.place(.016, .017, 0)], [Forme.cylindre(.0038, .0038, .042, 4), '#4c4440', Forme.place(-.016, .017, 0)]]), 1, .003),
  queue: Forme.enNombreAvecContour(Forme.assembler([[Forme.boite(.034, .008, .15), '#6a4c3a', Forme.place(0, .07, -.11, 1, 1, 1, .1)], [Forme.boite(.05, .005, .1), '#8a6a54', Forme.place(0, .062, -.14, 1, 1, 1, .1)]]), 1, .003),
  voile: Forme.enNombreAvecContour(Forme.assembler([...plumeDeLyre(1, .075, -.045), ...plumeDeLyre(-1, .075, -.045), ...Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * .15; return Forme.branche(Forme.point(Math.sin(a) * .02, .075, -.045), Forme.point(Math.sin(a) * .13, .075 + .125 * Math.cos(a), -.045 + .12 * Math.cos(a)), .0032, .0016, i % 2 ? '#f4f1ec' : '#dcd8d6'); })]), 1, .0022),
  tertre: Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.13, 12, 5), '#8a5638', Forme.place(0, .002, 0, 1, .16, 1)], [Forme.sphere(.02, 6, 4), '#6f4229', Forme.place(.08, .014, .05, 1.2, .5, 1)], [Forme.sphere(.016, 6, 4), '#6f4229', Forme.place(-.07, .013, -.06, 1.3, .5, 1)]]), 1, .003) };
/** Les voix qu'il sait redire, et comment on le raconte. */
const VOIX_IMITEES = { merle: 'le merle', coucou: 'le coucou', woodpecker: 'le pic', kookaburra: 'le kookaburra', perroquet: 'le perroquet', perdrix: 'la perdrix', geai: 'le geai', crecerelle: 'le faucon', owl: 'la chouette', frog: 'la grenouille', duck: 'le canard', macaque: 'un singe, venu d’on ne sait où', sheep: 'un mouton, presque parfait' };

class OiseauLyre extends OiseauDeScene {
  static GRATTER = 7;
  static CHANTER = 34;
  static ATTACHE = [0, .075, -.045];

  constructor() { super('LYR', { modeles: MODELES_OISEAU_LYRE, repos: 'dort', essais: 40 }); }

  recommencer() { super.recommencer(); this.voix = ''; this.chants = 0; this.souffle = 0; this.rotation = 0; }

  get paysPret() { return bushAustralien.on && bushAustralien.c; }
  get interet() { return this.etat.est('chante') ? 8 : this.etat.est('dort') ? .5 : 4; }

  chercherScene() {
    const loinDuRocher = q => !(bushAustralien.R && Sphere.distance(bushAustralien.R.p, q) < .07);
    return Sphere.autourDe(bushAustralien.c, .15, q => ozOk(q) && Planete.estDegage(q, .017) && Sphere.distance(q, bushAustralien.c) > .03 && loinDuRocher(q), 60);
  }

  estSonHeure() { const { lieu } = this.scene; return Horloge.matinEntre(lieu, .04, .8) && !Planete.pleut(lieu) && !(orages.ev && orages.ev.k === 'sable'); }

  jouer(dt) {
    const { etat } = this;
    if (!this.estSonHeure()) { if (!etat.est('dort')) etat.passer('dort'); return; }
    if (etat.est('dort')) etat.passer('gratte');
    else if (etat.est('gratte')) { if (etat.duree > OiseauLyre.GRATTER) this.commencerAChanter(); }
    else if (etat.duree > OiseauLyre.CHANTER) etat.passer('gratte');
    else if ((this.prochainChant -= dt) <= 0) this.imiter();
  }

  commencerAChanter() { this.etat.passer('chante'); this.chants = 0; this.prochainChant = 1.6; }

  /** Il commence par la dernière voix entendue, s'il la connaît. */
  imiter() {
    const { lieu } = this.scene, entendue = musique.dit, connues = Object.keys(VOIX_IMITEES).filter(v => VX[v] && v !== this.voix);
    this.prochainChant = rnd(2.3, 3.6);
    this.voix = this.chants === 0 && VOIX_IMITEES[entendue] && VX[entendue] ? entendue : pick(connues);
    this.chants++;
    this.souffle = 1;
    if (Regard.voit(lieu, .96)) Sons.voix(this.voix, lieu, '', .75);
    if (this.chants === 3) quatreBois.noter('oiseaulyre', lieu, 240);
  }

  poser(dtReel, maintenant) {
    const { scene, etat, modeles } = this, X = OiseauDeScene.ECHELLE, sol = Planete.rayonDuSol(scene.lieu), chante = etat.est('chante'), gratte = etat.est('gratte');
    Dessin.repereEn(scene.lieu, scene.cap, sol, X); Dessin.ajouter(modeles.tertre, _zM);
    this.ouvrirVers(chante ? 1 : 0, 1.6, dtReel);
    this.souffle = Math.max(0, this.souffle - dtReel * 1.5);
    this.rotation += dtReel * (chante ? .35 * Math.sin(maintenant * .5) : gratte ? .9 : 0);
    const cap = _pl1.copy(scene.cap).applyAxisAngle(scene.lieu, this.rotation);
    if (etat.est('dort')) Dessin.repereEn(scene.lieu, cap, sol - .012, X, .1);
    else {
      const sautille = chante ? .006 * Math.abs(Math.sin(maintenant * 5)) * this.souffle : 0, penche = gratte ? .22 * Math.max(0, Math.sin(maintenant * 7)) : -.14 * this.souffle, balance = gratte ? .12 * Math.sin(maintenant * 7) : 0;
      Dessin.repereEn(scene.lieu, cap, sol + (.018 + sautille) * X, X, penche, 0, balance);
    }
    const corps = _fdA.copy(_zM);
    Dessin.ajouter(modeles.corps, corps);
    if (this.ouverture < .5) Dessin.ajouter(modeles.queue, corps);
    if (this.ouverture > .03) Dessin.ajouter(modeles.voile, this.voileOuvert(corps, maintenant));
  }

  /** Le voile pivote autour de l'attache de la queue et frémit quand il chante. */
  voileOuvert(corps, maintenant) {
    const u = this.ouverture, o = u * u * (3 - 2 * u), fremit = 1 + .035 * Math.sin(maintenant * 21) * this.souffle, [x, y, z] = OiseauLyre.ATTACHE;
    return _fdB.copy(corps).multiply(_lyA.makeTranslation(x, y, z)).multiply(_lyB.makeRotationX(-1.25 * (1 - o))).scale(_pl2.set((.3 + .7 * o) * fremit, .7 + .3 * o, .7 + .3 * o)).multiply(_lyA.makeTranslation(-x, -y, -z));
  }

  raconter(liste) {
    if (!this.scene || !Regard.voit(this.scene.lieu, .97)) return;
    const t = { dort: 'L’oiseau-lyre se repose. Revenez au matin', gratte: 'L’oiseau-lyre prépare son tertre', chante: this.voix ? 'L’oiseau-lyre imite ' + VOIX_IMITEES[this.voix] : 'L’oiseau-lyre ouvre sa queue' }[this.etat.nom];
    liste.push({ k: 'oiseaulyre', p: this.scene.lieu, o: this.scene, t });
  }
}
const _lyA = new THREE.Matrix4(), _lyB = new THREE.Matrix4();
const LYR = new OiseauLyre().brancher();
