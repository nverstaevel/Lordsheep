class Manchot extends Animal {
  sauterALEau(to, st, dur) {
    this.st = st;
    this.k = 0;
    this.dur = dur;
    this.from = this.p.clone();
    this.to = to;
    Animal.orienter(this, to, 1);
  }

  nourrirLePetit(c) {
    this.act = 'feed';
    this.ch = c;
    this.t = 3.2;
    c.act = 'fed';
    c.fed = 3.2;
  }

  raconterSonHistoire() {
    return this.kid
      ? this.act === 'beg'
        ? 'Le petit réclame, le bec en l’air'
        : this.act === 'fed'
          ? 'Le petit mange, enfin'
          : 'Un petit manchot, tout en duvet'
      : {
          file: 'En file indienne vers la mer',
          bord: 'Au bord de la glace : qui saute le premier ?',
          saut: 'Il s’est lancé !',
          nage: 'Sous l’eau, le manchot vole',
          sort: 'Il jaillit sur la glace',
          retour: 'Il rentre, le ventre plein'
        }[this.st] ||
          {
            spirale: 'Dans la spirale : chacun passe au chaud, puis reprend sa part de vent',
            tortue: 'Serrés les uns contre les autres, chacun son tour au vent',
            feed: 'Il partage sa pêche avec le petit',
            preen: 'Il lisse ses plumes',
            call: 'Il salue son voisin'
          }[this.act] ||
          'Un manchot, très digne';
  }

  /* le coin de glace de chacun, pour un moment */
  allerVersSonBut(C) {
    if (this.kid) return Sphere.autourDe(C.home, 0.05, estSurLaBanquise, 12) || C.home.clone();
    if (!this.coin || (this.cn = (this.cn || 0) - 1) < 0) {
      this.cn = Math.floor(rnd(3, 8));
      const g = this.id >> 1,
        seul = Math.random() < 0.28;
      let q = null;
      for (let i = 0; i < 14 && !q; i++) {
        const a = seul ? rnd(0, TAU) : g * 2.4 + C.home.x * 9 + Math.floor(heureDuMonde / 40) * 0.9 + (i ? rnd(-0.8, 0.8) : 0),
          d = seul ? rnd(0.12, 0.24) : 0.055 + 0.1 * ((g * 0.618) % 1) + (i ? rnd(-0.03, 0.03) : 0),
          x = Sphere.decaler(C.home, d, a, new V3());
        if (estSurLaBanquise(x)) q = x;
      }
      this.coin = q || C.home.clone();
    }
    return Sphere.autourDe(this.coin, 0.022, estSurLaBanquise, 10) || this.coin.clone();
  }
}
