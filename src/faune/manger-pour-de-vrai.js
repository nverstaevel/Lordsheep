/* ================= v333 : manger pour de vrai =================
   Le mouton coupe l'herbe d'un petit coup sec, puis relève un peu la tête pour mâcher. Le cerf cueille et surveille. La laie fouille du groin. Le loup pose la patte, tire et secoue.
   m : bouchées de suite, tire : force du coup de tête, mache : durée où l'on mâche, tete haute ou basse, sol : ce qui vole. */
class MangerPourDeVrai {
  on = 1;
  st = { bouchees: 0, repas: 0, lambeaux: 0 };
  static MANIERES = {
    sheep: { m: 5, tire: 0.22, mache: 2.2, haut: 0.75, sol: 'herbe' },
    deer: { m: 3, tire: 0.16, mache: 2.8, haut: -0.05, sol: 'herbe' },
    camel: { m: 3, tire: 0.2, mache: 3.4, haut: 0.2, sol: 'herbe' },
    ibex: { m: 3, tire: 0.2, mache: 2.2, haut: 0.1, sol: 'herbe' },
    boar: { m: 7, tire: 0.12, mache: 1.1, haut: 0.95, sol: 'terre', fouille: 1 },
    bear: { m: 4, tire: 0.18, mache: 1.8, haut: 0.55, sol: 'herbe' },
    wolf: { m: 4, tire: 0.42, mache: 1.2, haut: 0.35, sol: '', chair: 1 },
    fox: { m: 4, tire: 0.36, mache: 0.9, haut: 0.4, sol: '', chair: 1 }
  };

  static maniere(e) {
    const M = MangerPourDeVrai.MANIERES;
    if (e.mmk === undefined)
      e.mmk = betes.flock.includes(e)
        ? 'sheep'
        : betes.wolves.includes(e)
          ? 'wolf'
          : betes.foxes.includes(e)
            ? 'fox'
            : betes.bears.includes(e)
              ? 'bear'
              : betesDesPays.boars.includes(e)
                ? 'boar'
                : e.kind || '';
    return M[e.mmk];
  }

  static mangeVraiment(e, k, q) {
    if (k.chair) return e.st === 'eat';
    return (q.h || 0) > 0.95 && e.st !== 'eat' ? !e.sniff : (q.h || 0) > 0.95;
  }

  nuancer(e, r, rdt, q, sp) {
    const o = r.mg_o;
    if (!this.on || r.bv || r.rn || e.cra || e.cax || sp > 0.02 || positionDeVue.d > 19 || !((q.h || 0) > 0.95)) {
      if (o) r.mg_o = null;
      return q;
    }
    const k = MangerPourDeVrai.maniere(e);
    if (!k || !MangerPourDeVrai.mangeVraiment(e, k, q)) return q;
    if (!o) {
      r.mg_o = { t: 0, d: rnd(0.4, 0.8), b: 0, n: Math.round(k.m * rnd(0.6, 1.4)), f: 'mord', s: 1 };
      this.st.repas++;
      return q;
    }
    o.t += rdt;
    const x = clamp(o.t / o.d, 0, 1),
      n = Object.assign({}, q);
    if (o.f === 'mord') {
      /* chercher, saisir, et d'un coup : arracher */
      const saisi = x > 0.62,
        coup = saisi ? Math.sin(Math.PI * ((x - 0.62) / 0.38)) : 0;
      n.h = q.h + (saisi ? -1.6 * k.tire * coup : 0.05 * Math.sin(o.t * 16));
      n.y = (q.y || 0) * 0.6 + (k.fouille ? 0.35 * Math.sin(o.t * 5) : saisi ? k.tire * 1.4 * o.s * coup : 0.12 * Math.sin(o.t * 4));
      if (k.chair && saisi) {
        n.y += 0.3 * Math.sin(o.t * 30) * coup;
        n.f = 0.18 * coup;
      }
      if (saisi && !o.fait) {
        o.fait = 1;
        this.voler(e, k, o);
      }
      if (x >= 1) {
        o.t = 0;
        o.fait = 0;
        o.b++;
        o.s = -o.s;
        o.d = rnd(0.45, 0.95) * (k.chair ? 1.5 : 1);
        if (o.b >= o.n) {
          o.f = 'mache';
          o.d = k.mache * rnd(0.7, 1.5);
        }
      }
      return n;
    }
    /* mâcher : la tête se relève, la mâchoire va de côté, et l'on regarde sans regarder */
    const m = Math.sin(o.t * (k.chair ? 13 : 9.5));
    n.h = k.haut + 0.035 * m;
    n.y = (q.y || 0) * 0.3 + (k.chair ? 0 : 0.045 * Math.sin(o.t * 9.5 + 1.4));
    if (x >= 1) {
      o.f = 'mord';
      o.t = o.b = 0;
      o.d = rnd(0.5, 1);
      o.n = Math.max(2, Math.round(k.m * rnd(0.6, 1.4)));
    }
    return n;
  }

  /* les bêtes des pays (zèbre, gnou, renne, tapir…) : quelques bouchées arrachées d'un coup sec, puis on lève un peu la tête et l'on mâche.
     Rend de combien la tête monte et de combien elle va de côté. Couché, on rumine. */
  paturer(m, dt, couche) {
    const o = m.paît || (m.paît = { t: 0, d: 0.7, n: 4, s: 1 });
    o.t += dt;
    if (couche) return [0, 0.06 * Math.sin(o.t * 5.5) * (Math.sin(o.t * 0.4 + (m.ph || 0)) > -0.2 ? 1 : 0)];
    const x = o.t / o.d;
    if (x >= 1) {
      o.t = 0;
      o.s = -o.s;
      if (--o.n > 0) o.d = rnd(0.45, 0.95);
      else if (o.n === 0) o.d = rnd(1.6, 3.4);
      else {
        o.n = Math.round(rnd(3, 7));
        o.d = rnd(0.5, 0.9);
      }
      if (o.n > 0 && o.n < 7) this.voler({ vp: m.vp, head: m.h, sc: m.sc }, { sol: 'herbe' }, o);
      return [0, 0];
    }
    if (o.n === 0)
      return [-0.34 * Math.sin(Math.PI * Math.min(1, x * 3) * 0.5) * (x > 0.85 ? (1 - x) / 0.15 : 1), 0.07 * Math.sin(o.t * 9.5)];
    const coup = x > 0.62 ? Math.sin((Math.PI * (x - 0.62)) / 0.38) : 0;
    return [-0.2 * coup, 0.22 * o.s * coup + 0.05 * Math.sin(o.t * 5)];
  }

  /* un brin, une motte, un lambeau ; et le petit bruit de l'herbe qu'on coupe */
  voler(e, k, o) {
    this.st.bouchees++;
    if (positionDeVue.d > 16 || e.vp.dot(contemplation.vc) < 0.96) return;
    const p = _mgA
      .copy(e.vp)
      .addScaledVector(e.head, 0.016 * (e.sc || 1))
      .normalize();
    if (k.chair) this.st.lambeaux++;
    else
      lancerGerbe(
        0,
        p,
        k.sol === 'terre' ? ['#8a6a48', '#a98a5c'] : Planete.estEnneige(p) ? ['#fff', '#9fbf6a'] : ['#8fc45a', '#b9d97a'],
        1,
        0.3,
        0.5,
        0.45,
        0.018,
        2.4
      );
    if (o.s > 0 && positionDeVue.d < 13) Sons.bruit('brin', p);
  }
}
const mangerPourDeVrai = new MangerPourDeVrai();
const _mgA = new V3();
