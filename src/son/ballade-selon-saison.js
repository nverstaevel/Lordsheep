/* ================= v282 : la ballade selon la saison =================
   L'air reste le même, et on le reconnaît. L'été avait déjà sa seconde voix, l'hiver son celesta. Au printemps, une flûte répond d'une petite note ; à l'automne, le violoncelle marche dessous.
   Et la saison se sent aussi dans le pas : un rien plus vif au printemps, plus lent l'hiver. */
class BalladeDesSaisons {
  p = [1.025, 1, 0.985, 0.96];
  st = {};

  voix(A, x, l, B, t, s, par, si, v, du) {
    if (sndMode) return;
    if (si === 0 && par > 1 && l > 2) {
      this.st.p = (this.st.p || 0) + 1;
      musique.nombre('whistle', B + vaHaut(x, A.m) + (B < 67 ? 12 : 0), t + du * 0.5, 0.028 * v, Math.min(0.5, du * 0.3), 0.4);
    } else if (si === 2 && par > 0 && l > 1 && s % 6 === 0) {
      let y = x - 12;
      while (!A.K.some(z => (((y - z) % 12) + 12) % 12 === 0)) y--;
      this.st.a = (this.st.a || 0) + 1;
      musique.nombre('cello', B + y, t + 0.01, 0.06 * v, du, -0.3);
    }
  }
}
const balladeDesSaisons = new BalladeDesSaisons();
