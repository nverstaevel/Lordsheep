class Elephant extends Animal {
  hauteurDuDos() {
    return Planete.rayonDuSol(this.p) + 0.8 * this.sc;
  }

  voirAuLoin() {
    return { loin: 1.3, herbe: 1, pres: 0.62, droit: 1 }[mnStyle(this)] || 1;
  }
}
