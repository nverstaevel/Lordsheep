/* ================= v452 : lever les yeux =================
   Au ras du sol, on ne vient plus que pour le ciel : les constellations, la lune rousse, les trois soleils. Le reste se regarde à la loupe. */
class LeverLesYeux {
  /* un coin dégagé : pas d'arbre ni de grande touffe devant les étoiles */
  static clairiere(p) {
    const degage = arbre => z =>
      estSurTerreOuGlace(z) &&
      Planete.altitude(z) > NIVEAU_DES_TERRES &&
      !arbres.some(t => !t.dead && t.p.distanceToSquared(z) < arbre * arbre) &&
      !herbes.some(h => h.p.distanceToSquared(z) < 0.0012) &&
      !rochers.some(r => r.p.distanceToSquared(z) < 0.0025);
    if (degage(0.14)(p)) return p.clone();
    return (
      Sphere.autourDe(p, 0.7, degage(0.14), 400) || Sphere.autourDe(p, 0.7, degage(0.08), 400) || Sphere.autourDe(p, 0.7, degage(0), 300)
    );
  }

  aller() {
    ouvrirLaPause(false);
    Regard.suivre(null);
    loupe.ranger();
    if (dansLesNuages.on) dansLesNuages.sortir();
    const q = LeverLesYeux.clairiere(faceAuCiel);
    if (!q || !vieNocturne.entrer(0, q)) return;
    /* le regard se lève une fois arrivé */
    leCiel.voulu = 1;
    contemplation.idle = 0;
  }
}
const leverLesYeux = new LeverLesYeux();
{
  const b = $('czpBl'),
    n = document.createElement('button');
  n.id = 'czpYe';
  n.innerHTML = '✨ Lever les yeux <span>allongé dans l’herbe, le ciel au-dessus</span>';
  n.addEventListener('click', () => leverLesYeux.aller());
  b.after(n);
}
