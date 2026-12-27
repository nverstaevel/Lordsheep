/* ================= v252 : sauter, glisser, tomber =================
   Un ruisseau étroit se saute, d'un bond. Sur la glace, les pattes partent chacune de leur côté. Et les petits qui courent trop vite font la culbute, se relèvent, regardent si quelqu'un a vu. */
class SautsEtGlissades extends Systeme {
  st = { bond: 0, glisse: 0, culbute: 0 };

  constructor() {
    super('GXT');
  }
}
const sautsEtGlissades = new SautsEtGlissades();
gxPlus = (e, r, rdt, leg) => {
  if (e.wings || positionDeVue.d > 22 || e.vp.dot(contemplation.vc) < 0.88 || rdt > 0.2) return;
  const libre = !e.cax && !(r.f > 0.2) && !r.rn,
    sp = r.sp0 || 0,
    p = e.p;
  if (r.yb) {
    const b = r.yb;
    b.t += rdt;
    const k = Math.min(1, b.t / b.d);
    _gx1.copy(b.a).lerp(b.b, k).normalize();
    p.copy(_gx1);
    e.vp.lerp(_gx1, Math.min(1, rdt * 16)).normalize();
    r.ybh = b.h * 4 * k * (1 - k);
    _tilt += -0.5 * Math.cos(Math.PI * k);
    r.g = Math.max(r.g, 0.8);
    if (k >= 1) {
      r.yb = null;
      r.ybh = 0;
      lancerGerbe(0, e.vp, ['#d8c9a0', '#cfe08a'], 3, 0.3, 0.6, 0.5, 0.02, 2);
    }
  } else if (libre && sp > 0.04 && e.head && (r.sj = (r.sj || 0) - rdt) <= 0 && leg > 0.05) {
    r.sj = 0.15;
    const u = 0.018;
    _gx1.copy(p).addScaledVector(e.head, u).normalize();
    if (Planete.estMouille(_gx1, 0.004) && !Planete.estMouille(p, 0.002))
      for (const d of [0.04, 0.055, 0.07]) {
        const b = new V3().copy(p).addScaledVector(e.head, d).normalize();
        if (
          !Planete.estMouille(b, 0.006) &&
          Planete.altitude(b) > NIVEAU_DES_TERRES + 0.002 &&
          Math.abs(Planete.altitude(b) - Planete.altitude(p)) < 0.03
        ) {
          r.yb = { a: p.clone(), b, t: 0, d: 0.42 + d * 4, h: 0.16 + d * 1.6 };
          r.sj = 3;
          sautsEtGlissades.st.bond++;
          regarderEnsemble.noterVu('gxbond', p);
          break;
        }
      }
  }
  if (libre && sp > 0.03 && ecosysteme.frozen && !r.gl && Planete.estGelee(p) && Math.random() < rdt * 0.3) {
    r.gl = 1.5;
    sautsEtGlissades.st.glisse++;
    if (Math.random() < 0.05) blessures.blesser(e, rnd(0.3, 0.6));
    regarderEnsemble.noterVu('gxglisse', p);
    Sons.bruit('pas', p);
  }
  if (r.gl > 0) {
    r.gl = Math.max(0, r.gl - rdt);
    const k = Math.sin(Math.PI * clamp(r.gl / 1.5, 0, 1));
    _roul += 0.3 * k * Math.sin(r.gl * 9);
    _tilt -= 0.16 * k * Math.sin(r.gl * 7);
    r.a = Math.max(r.a, 0.75 * k);
    r.ph += rdt * 14 * k;
  }
  const petit = e.lamb || e.fa || e.pup || e.kit || e.petit;
  if (petit && libre && !r.cu && sp > 0.13 && Math.random() < rdt * 0.05) {
    r.cu = 1.5;
    sautsEtGlissades.st.culbute++;
    regarderEnsemble.noterVu('gxculbute', p);
    const m = e.mom || e.mere;
    if (m && m.rg) echangerUnRegard(e.vp, 0.6, m, 3, { pour: m });
  }
  if (r.cu > 0) {
    r.cu = Math.max(0, r.cu - rdt);
    const t = 1.5 - r.cu;
    if (t < 0.55) {
      const k = Math.sin((Math.PI * t) / 0.55);
      _tilt += 1.05 * k;
      _roul += 0.5 * k;
    } else if (t > 0.8) {
      _roul += 0.2 * Math.sin(t * 40) * clamp((1.5 - t) / 0.7, 0, 1);
      r.h -= 0.6 * rdt;
    }
  }
};
sautsEtGlissades.brancher();
