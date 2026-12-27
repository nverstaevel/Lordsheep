/* ================= v323 : une même envie, deux façons de bouger =================
   Aller quelque part, se tourner, prendre une pose : les quatre familles du début et toutes les autres ne le font pas avec les mêmes muscles. Une envie nouvelle n'a pas à le savoir. */
class Membres {
  /* les envies qui se tiennent d'elles-mêmes, un instant après l'autre */
  static ENVIES = {
    cherche: () => retrouvailles,
    averse: () => intemperies,
    bain: () => boireEtSeBaigner,
    egare: () => petitPerdu,
    doute: () => passerLaMain,
    exil: () => exil,
    voisin: () => voisins,
    croque: () => fruitsMurs
  };

  static duMarcheur(k, e, dt, q, K, ok, tourner) {
    return {
      v: K.v,
      aller: (p, v) => {
        e.st = 'walk';
        e.stall = Math.min(e.stall || 0, 2);
        const fini = Animal.marcherVers(e, p, v, dt, ok) || e.done;
        e.done = false;
        return fini;
      },
      tourner,
      poser: (h, y, g = 0, couche = 0) => {
        if (k === 'fox') {
          e.st = 'sit';
          e.t = 1;
        } else e.st = couche ? 'rest' : 'idle';
        q.h = h;
        q.y = y;
        q.g = g;
        q.f = couche;
      }
    };
  }

  static desAutres(k, e, c, dt, q) {
    const debout = (MOUVEMENTS_DE_TOUS[k].non || []).includes('repos');
    return {
      v: MOUVEMENTS_DE_TOUS[k].v,
      aller: (p, v) => e.marcherVers(c, p, v, dt),
      tourner: p => tournerLaTeteVers(e, p, dt * 2.6),
      poser: (h, y, g = 0, couche = 0) => {
        q.hd = clamp(h * 0.75, -0.35, 0.6);
        q.ny = y * 0.7;
        q.g = g;
        q.co = debout ? 0 : couche;
      }
    };
  }
}
