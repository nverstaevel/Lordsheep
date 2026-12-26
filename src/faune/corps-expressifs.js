/* ================= v164 : les corps expressifs =================
   Chaque oreille bouge seule : elle se dresse vers ce qui bouge, se couche dans la course, tressaille pour une mouche, veille pendant le sommeil.
   Les flancs battent après l'effort et la queue dit le reste. L'humeur se lit sans un mot. */
class Humeurs {
  on = 1;
  t = 0;
  st = { mouches: 0, dressees: 0, essoufles: 0, queues: 0 };

  /* l'humeur, après la pose : r.hm_ol / r.hm_or oreilles (négatif : dressée, positif : couchée), r.hm_ef effort, r.hm_qv / r.hm_ql queue */
  avancer(e, r, rdt, qy, q) {
    const P = r.hm_hu;
    if (!this.on || !P || !(rdt > 0) || rdt > 0.3) return;
    if (r.hm_ol === undefined) {
      r.hm_ol = r.hm_or = 0;
      r.hm_ef = 0;
      r.hm_bp = rnd(0, 6);
      r.hm_mo = rnd(2, 9);
      r.hm_ml = 0;
      r.hm_qv = r.hm_ql = 0;
      r.hm_hs = Math.random() * 99;
    }
    const t = souffleVivant.value,
      sp = r.sp0 || 0,
      court = r.g > 0.5 || sp > 0.55,
      dort = (r.f > 0.5 || r.as > 0.5) && Horloge.faitNuit(e.vp),
      att = qy !== null && Math.abs(qy) > 0.02 && r.a < 0.3 && !!r.ra;
    /* l'effort monte en courant et redescend lentement */
    const e0 = r.hm_ef;
    r.hm_ef = clamp(r.hm_ef + (court ? 0.34 : -0.075 * (r.a > 0.15 ? 0.5 : 1)) * rdt, 0, 1);
    if (e0 < 0.5 && r.hm_ef >= 0.5) this.st.essoufles++;
    r.hm_bp = (r.hm_bp + rdt * TAU * (dort ? 0.22 : 0.4 + 2 * r.hm_ef)) % (TAU * 64);
    if (P.co) {
      let g, d;
      const s = Math.floor(t * 0.55 + r.hm_hs),
        s2 = Math.floor(t * 0.47 + r.hm_hs * 1.7),
        pl = r.we > 0.3;
      if (court) g = d = P.chasse && r.g > 0.5 && !(e.run > 0) ? P.co * 0.35 : P.co * 0.8;
      else if (dort) {
        g = P.co * 0.45;
        d = P.co * 0.45;
        if (hmH(s, r.hm_hs) > 0.82) g = 0;
        if (hmH(s2, r.hm_hs) > 0.82) d = 0;
      } else if (att) {
        /* l'oreille du côté du bruit y va d'abord, l'autre suit */ const k = clamp((r.hm_hv = (r.hm_hv || 0) + rdt), 0, 1);
        g = d = -P.dr;
        if (qy > 0) {
          if (k < 0.35) d = P.co * 0.15;
        } else if (k < 0.35) g = P.co * 0.15;
        if (!r.hm_hd) {
          r.hm_hd = 1;
          this.st.dressees++;
        }
      } else {
        g = lerp(-P.dr * 0.5, P.co * 0.5, hmH(s, r.hm_hs) ** 2);
        d = lerp(-P.dr * 0.5, P.co * 0.5, hmH(s2, r.hm_hs + 3) ** 2);
        const mal = Math.max(intemperies.oreilles(r), pl ? 0.35 : 0);
        if (mal > 0.05) {
          g = lerp(g, P.co * 0.85, mal);
          d = lerp(d, P.co * 0.85, mal);
        }
      }
      if (!att) r.hm_hv = r.hm_hd = 0;
      if (e.duel) g = d = P.co;
      if (r.rn) {
        const z = gqOr(r.rn, P);
        if (z !== null) g = d = z;
      }
      /* une mouche : un tressaillement sec, d'une oreille ou des deux */
      if (P.mo && (r.hm_mo -= rdt * (ecosysteme.si === 1 ? 1.8 : ecosysteme.si === 3 ? 0.25 : 1)) <= 0) {
        r.hm_mo = rnd(2.5, 11) / P.mo;
        r.hm_ml = 0.34;
        r.hm_mk = 1 + Math.floor(Math.random() * 3);
        this.st.mouches++;
        if (P.qu && Math.random() < 0.5) r.hm_qc = 0.9;
      }
      const v = 1 - Math.exp(-rdt * (court || att ? 14 : 7));
      r.hm_ol += (g - r.hm_ol) * v;
      r.hm_or += (d - r.hm_or) * v;
      let f = 0;
      if (r.hm_ml > 0) {
        r.hm_ml -= rdt;
        f = 0.55 * Math.abs(Math.sin(clamp(r.hm_ml / 0.34, 0, 1) * Math.PI * 2));
      }
      r.hm_og = r.hm_ol + (r.hm_mk & 1 ? f : 0);
      r.hm_od = r.hm_or + (r.hm_mk & 2 ? f : 0);
    }
    /* la queue : chasse-mouches, levée dans la fuite, basse quand il pleut */
    if (P.qu) {
      if (r.hm_qc > 0) {
        r.hm_qc -= rdt;
        if (r.hm_qc <= 0) this.st.queues++;
      }
      const lev = P.fu && court ? 1.1 : att ? 0.35 : dort ? -0.1 : r.we > 0.3 ? -0.35 : 0;
      r.hm_ql += (lev * P.qu - r.hm_ql) * Math.min(1, rdt * 5);
      r.hm_qv = r.hm_qc > 0 ? 0.85 * P.qu * Math.sin(r.hm_qc * 14) * Math.min(1, r.hm_qc * 3) : 0;
    }
  }
}
const humeurs = new Humeurs();
/* co : jusqu'où les oreilles se couchent ; dr : jusqu'où elles se dressent ; mo : sensible aux mouches ; qu : la queue parle ; fu : la queue levée en fuite */
const HMP_ = [
  [z2Sheep, { co: 0.8, dr: 0.3, mo: 1, qu: 0 }],
  [z2Wolf, { co: 1, dr: 0.22, mo: 0.3, qu: 1, chasse: 1 }],
  [czDeerM, { co: 0.95, dr: 0.2, mo: 1, qu: 0.6, fu: 1 }],
  [z2Fox, { co: 1, dr: 0.22, mo: 0.4, qu: 0.8, chasse: 1 }],
  [z2Bear, { co: 0.6, dr: 0.15, mo: 0.8, qu: 0 }],
  [z3Sow, { co: 0.7, dr: 0.2, mo: 1, qu: 0.9, fu: 1 }],
  [z3Piglet, { co: 0.7, dr: 0.2, mo: 0.8, qu: 1, fu: 1 }],
  [czCamelM, { co: 0.8, dr: 0.15, mo: 1, qu: 0.7 }],
  [alLyM, { co: 1.05, dr: 0.15, mo: 0.3, qu: 0.6, chasse: 1 }],
  [z2Hog, { co: 0.5, dr: 0.15, mo: 0, qu: 0 }],
  [eaIbM, { co: 0.7, dr: 0.3, mo: 0.7, qu: 0.5, fu: 1 }],
  [alBlM, { co: 0.5, dr: 0.15, mo: 0.5, qu: 0.3 }]
];
for (const [m, p] of HMP_) m.hum = p;
const hmH = (a, b) => {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/* ce qui part au nuanceur */
function hmPut(m, i, r) {
  const C = m.rigC;
  r.hm_hu = m.hum;
  if (!C) return;
  if (r.hm_bp === undefined) C.setXYZW(i, 0, 0, pelages.serrer(r, 0), yeuxVivants.serrer(r));
  else C.setXYZW(i, r.hm_og || 0, r.hm_od || 0, pelages.serrer(r, (0.012 + 0.05 * r.hm_ef) * Math.sin(r.hm_bp)), yeuxVivants.serrer(r));
  C.needsUpdate = true;
}
/* le lapin n'a pas d'articulations : ses oreilles vivent à leur propre rythme */
function hmLapin(a, src) {
  let v = 0;
  return (c, j) => {
    const k = src[j];
    if (k >= 2 && k <= 5)
      for (let i = v; i < v + c; i++) {
        a[i * 3] = k % 2 ? -1 : 1;
        a[i * 3 + 1] = -6;
        a[i * 3 + 2] = 0.215;
      }
    v += c;
  };
}
