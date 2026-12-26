/* Injecté par acces.js au cœur de la page de test : ce fichier s'exécute dans la portée de la page. */
window.__noms = NOMS;
/** Traduit les anciens noms ; une méthode passée sans être appelée garde son objet. */
window.__tr = s =>
  String(s).replace(/(?<![.\w$'"])[A-Za-z_$][\w$]*(?=(\s*\()?)/g, (m, appel) => {
    if (!Object.hasOwn(__noms, m)) return m;
    const n = __noms[m];
    if (n[0] === '.') return `((bete, ...reste) => bete${n}(...reste))`; // devenu un geste de l'espèce
    const i = n.lastIndexOf('.');
    return i < 0 || appel ? n : `(${n}.bind(${n.slice(0, i)}))`;
  });
window.__lire = s => eval(__tr(s));
window.__lordsheep = new Proxy(
  {
    ruD: p => Planete.distanceAuRuisseau(p),
    ruWet: (p, m) => Planete.estMouille(p, m),
    mtSlope: q => Planete.pente(q),
    mtNo: q => Planete.estTropRaide(q),
    zgTick: dt => grillons.battre(dt),
    vgFall: () => vieDesPlantes.tomber(),
    herbesL: () => herbes,
    zaEssaim: h => ruche.essaim(h),
    touch: p => contemplation.toucher(p, false, 0, 0),
    auInfo: () =>
      sortieAudio && {
        st: sortieAudio.ctx.state,
        cz: !!sortieAudio.czM,
        step: sortieAudio.czStep,
        g: sortieAudio.czM && sortieAudio.czM.gain.value,
        snd: sndMode
      },
    camInfo: () => `${positionDeVue.th.toFixed(2)},${positionDeVue.ph.toFixed(2)},${positionDeVue.d.toFixed(1)}`,
    sunD: () => directionDuSoleil.clone(),
    aurInfo: () => ({
      vis: czAur.visible,
      op: czAur.material.opacity,
      k: czAurK(),
      c0: Array.from(czAur.geometry.attributes.color.array.slice(0, 6)),
      p0: Array.from(czAur.geometry.attributes.position.array.slice(0, 6))
    }),
    find: f => {
      for (let i = 0; i < 8000; i++) {
        const q = Sphere.lieuAuHasard();
        if (f(q)) return q;
      }
      return null;
    },
    get dayLand() {
      return () =>
        this.find(
          q =>
            Planete.altitude(q) > 0.02 &&
            Planete.altitude(q) < 0.1 &&
            q.dot(directionDuSoleil) > 0.5 &&
            !Planete.estPolaire(q) &&
            !Planete.estDesert(q)
        );
    },
    get daySea() {
      return () => this.find(q => Planete.altitude(q) < -0.02 && q.dot(directionDuSoleil) > 0.5 && !Planete.estPolaire(q));
    },
    get nightLand() {
      return () =>
        this.find(
          q => Planete.altitude(q) > 0.02 && Planete.altitude(q) < 0.1 && q.dot(directionDuSoleil) < -0.4 && !Planete.estPolaire(q)
        );
    },
    get dayForest() {
      return () => this.find(q => q.dot(directionDuSoleil) > 0.4 && Sphere.plusProche(arbres, q, 0.06, t => t.amt >= 1));
    },
    aimAt: (p, d) => {
      Regard.viser(p);
      positionDeVue.th = positionDeVue.tth;
      positionDeVue.ph = positionDeVue.tph;
      positionDeVue.tth = null;
      positionDeVue.tp = null;
      positionDeVue.d = d;
    },
    setT: v => {
      T = v;
      heureDuMonde = v;
    },
    get mode() {
      return chargement.on ? 'genese' : 'cozy';
    },
    get storms2() {
      return averses;
    },
    sim: dt => sim(dt),
    aim: p => Regard.viser(p),
    setT: t => {
      T = t;
      heureDuMonde = t;
    },
    eco: () =>
      `herbe ${herbes.length} · arbres ${arbres.filter(t => t.amt >= 1).length}/${arbres.length} · roches ${rochers.filter(r => r.amt >= 1).length}/${rochers.length} · lapins ${lapins.length} · nuages ${averses.filter(s => s.raining).length}/${averses.length} gel ${ecosysteme.frozen}`
  },
  {
    get(raccourcis, k) {
      if (k in raccourcis) return raccourcis[k];
      return typeof k === 'string' && /^[A-Za-z_$][\w$]*$/.test(k) ? __lire(`typeof ${k} === 'undefined' ? undefined : ${k}`) : undefined;
    }
  }
);
