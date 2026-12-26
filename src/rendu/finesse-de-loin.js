/* ================= v305 : la finesse suit la distance =================
   Sur téléphone, en « Image : auto », la planète entière se dessine un peu moins fin, en deux paliers ; en s'approchant, tout le détail revient. Une photo ou un dessin garde toujours l'image la plus fine. */
class FinesseDeLoin {
  palier = 0;
  /* chaque palier : on y entre au-delà de « entre », on en sort en deçà de « sort » */
  P = [
    { f: 1, entre: 0, sort: 0 },
    { f: 0.9, entre: 19.5, sort: 18.5 },
    { f: 0.8, entre: 22, sort: 21 }
  ];

  voulue() {
    const d = positionDeVue.d,
      pr = performances.pr;
    while (this.palier < this.P.length - 1 && d > this.P[this.palier + 1].entre) this.palier++;
    while (this.palier > 0 && d < this.P[this.palier].sort) this.palier--;
    if (!SUR_TELEPHONE || confortDeVue.q !== 'auto' || albumDePhotos.on || modePhoto.w || carnetDessine.w) return pr;
    return Math.max(Math.min(1, pr), pr * this.P[this.palier].f);
  }

  /* juste avant de dessiner : changer de finesse efface l'image, elle est refaite aussitôt */
  suivre() {
    const pr = this.voulue();
    if (Math.abs(pr - renderer.getPixelRatio()) < 0.01) return;
    renderer.setPixelRatio(pr);
    resize();
  }
}
const finesseDeLoin = new FinesseDeLoin();
