/* ================= v221 : les gestes =================
   On ne glisse pas de côté : on se tourne vers où l'on va. Les tout petits virent en courbe, les manchots avancent sans secousse. Et quand quelque chose bouge au loin, on s'arrête net, une patte encore en l'air. */
class GestesFins extends Systeme {
  st = { sus: 0, vire: 0 };

  constructor() {
    super('GFN');
  }

  recommencer() {
    this.st = { sus: 0, vire: 0 };
  }

  avancer(e, r, rdt, leg, q, sp) {
    if (!(rdt > 0) || rdt > 0.2 || !e.head || e.wings || r.rn) return;
    /* poussé de côté : on pivote vers son chemin. Qui marche de lui-même choisit déjà son cap : deux mains sur la tête, elle tremblait */
    if (!r.gp) r.gp = e.vp.clone();
    if (!e.moving && sp > 0.3 * leg && r.f < 0.3 && !e.cax && !e.cra && !e.duel && !(e.ram > 0) && !(e.k >= 0)) {
      _gn1.copy(e.vp).sub(r.gp);
      _gn1.addScaledVector(e.vp, -_gn1.dot(e.vp));
      if (_gn1.lengthSq() > 1e-12 && _gn1.normalize().dot(e.head) < 0.55) {
        gfVire(e.head, _gn1, e.p, rdt * 2.6);
        this.st.vire++;
      }
    }
    r.gp.copy(e.vp);
    /* une patte en suspens */
    if (r.sus > 0) {
      r.sus -= rdt;
      if (sp > 0.006) r.sus = 0;
    } else if (sp < 0.006 && r.gfs > 0.006 && r.a > 0.2 && r.f < 0.2 && leg > 0.1 && leg < 0.45 && !e.cax && !e.cra && !(e.run > 0)) {
      const w = r.ra && r.ra.f ? r.ra.f.w : 0;
      if (Math.random() < (w > 0.3 ? 0.8 : 0.16)) {
        r.sus = rnd(0.9, 2.2);
        this.st.sus++;
        if (e.vp.dot(contemplation.vc) > 0.985 && positionDeVue.d < 15 && !(caracteres.vus.gfsus > caracteres.t - 150)) {
          caracteres.vus.gfsus = caracteres.t;
          contemplation.evenement('gfsus', e.vp);
          Carnet.remarquer('gfsus', e.vp);
        }
      }
    }
    r.gfs = sp;
  }
}
const gestesFins = new GestesFins();
const _gn1 = new V3(),
  _gn2 = new V3();

const _gn3 = new V3();
/* tourner h vers d, sans jamais aller plus vite que m radians */
function gfVire(h, d, p, m) {
  h.addScaledVector(p, -h.dot(p)).normalize();
  const c = clamp(h.dot(d), -1, 1),
    a = Math.acos(c);
  if (a <= m) h.copy(d);
  else {
    _gn3.copy(d).addScaledVector(h, -c);
    if (_gn3.lengthSq() < 1e-5) _gn3.crossVectors(p, h);
    h.multiplyScalar(Math.cos(m)).addScaledVector(_gn3.normalize(), Math.sin(m));
  }
  h.addScaledVector(p, -h.dot(p)).normalize();
}

gestesFins.brancher();
/* v221 : le vol plané. L'air porte : on ne suit pas les bosses du sol, on penche dans le virage, les battements naissent et s'éteignent. */

/* pour tout ce qui vole : près du sol, le vrai sol ; plus haut, un sol adouci */
function hauteurDesPattes(o, y) {
  const g = Planete.rayonDuSol(o.p);
  if (!(y > 0.15)) {
    o.gs = undefined;
    return g + y;
  }
  if (o.gs === undefined || Math.abs(o.gs - g) > 3) {
    o.gs = g;
    o.gf = czIm;
  }
  if (o.gf !== czIm) {
    const n = czIm - o.gf;
    o.gf = czIm;
    if (n > 30) o.gs = g;
    else o.gs += (g - o.gs) * Math.min(1, czImDt * n * 1.4);
  }
  return Math.max(g + (o.gs - g) * Sphere.adoucir(0.15, 0.55, y), g - y * 0.6) + y;
}
