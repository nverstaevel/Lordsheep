class MoutonSauvage extends Animal {
  seCoucher() {
    const k = cercleDeVie.especeDe(this),
      L = cercleDeVie.groupeDe(this).filter(x => x !== this);
    lancerGerbe(0, this.p, ['#e0a03a', '#c8642a', '#9ac05a', '#ffd98a'], 16, 0.8, 1.5, 2.6, 0.055, -0.15);
    cercleDeVie.st.mort++;
    cercleDeVie.fa.mort = (cercleDeVie.fa.mort || 0) + 1;
    this.mort = 1;
    const c = { p: this.p.clone(), t: 165, who: k, h: this.head.clone(), z: this.sc };
    betes.carcass.push(c);
    this.car = c;
    contemplation.evenement('adieu', this.p);
    Carnet.remarquer('adieu', this.p);
    const o = this.von;
    setTimeout(() => {
      o.on = 0;
    }, 7000);
    if (this.kind) this.dead = true;
    else this.succomber();
    if (k === 'stag') {
      const n = L.filter(x => x.sc > 1.1 && !x.stag).sort((a, b) => (b.male ? 1 : 0) - (a.male ? 1 : 0) || b.ag - a.ag)[0];
      if (n) {
        n.stag = true;
        n.youngT = 0;
        contemplation.evenement('releve', n.p);
        Carnet.remarquer('releve', n.p);
        mnVacant(
          'deer',
          L.filter(x => !x.fa && x.me && !x.cra && caLibre('deer', x))
            .sort((a, b) => b.ag - a.ag)
            .slice(0, 2)
        );
      }
    } else if (k === 'sheep' && this.hd.lead === this) {
      const n = L.find(x => !x.lamb);
      if (n) {
        this.hd.lead = n;
        contemplation.evenement('releve', n.p);
        Carnet.remarquer('releve', n.p);
      }
    }
  }
}
