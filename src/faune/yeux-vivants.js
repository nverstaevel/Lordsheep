/* ================= v306 : les regards =================
   L'œil part avant la tête : il saute vers ce qui l'intéresse, puis la tête le rejoint et il revient au milieu. Entre deux, il se pose sur un voisin, sur l'herbe, sur rien.
   La paupière dit le reste : on cligne en changeant de regard, on plisse au soleil et dans le vent, on somnole en ruminant, on ouvre grand quand on a peur. */
class YeuxVivants {
  on = 1;
  st = { sauts: 0, clins: 0, siestes: 0, coups: 0 };

  /* après la pose ; vers : l'angle que le cou veut prendre. r.oe = { x, y, p : où est l'œil, a, b : où il va, t : prochain coup d'œil, c : clin en cours, n : prochain clin, s : somnolence } */
  avancer(e, r, rdt, vers) {
    if (!this.on || !(rdt > 0) || rdt > 0.3 || !e.head || positionDeVue.d > 19) {
      if (positionDeVue.d > 19) r.oe = null;
      return;
    }
    const o = r.oe || (r.oe = { x: 0, y: 0, p: 0, a: 0, b: 0, t: rnd(0, 3), c: 0, n: rnd(0.5, 6), s: 0 });
    if ((o.t -= rdt) <= 0) this.choisir(e, r, o);
    /* le cou n'est pas encore arrivé : l'œil y est déjà */
    const avance = clamp((vers - r.y) * 1.3, -1, 1),
      broute = clamp((r.h - 0.35) * 1.4, 0, 1),
      x = clamp(Math.abs(avance) > 0.12 ? avance : o.a - r.y * 0.35, -1, 1),
      y = clamp(o.b - 0.75 * broute + (r.h < -0.15 ? 0.45 : 0), -1, 1);
    if (Math.abs(x - o.x) > 0.55) {
      this.st.sauts++;
      if (o.c <= 0 && Math.random() < 0.5) this.cligner(o);
    }
    const v = 1 - Math.exp(-rdt * 22);
    o.x += (x - o.x) * v;
    o.y += (y - o.y) * v;
    this.paupiere(e, r, o, rdt);
  }

  choisir(e, r, o) {
    o.t = rnd(1.1, 4.5);
    o.a = o.b = 0;
    const c = Math.random();
    if (c < 0.45) {
      /* un coup d'œil au voisin, sans déranger la tête */
      const L = regardsEchanges.A;
      let bd = Math.cos(0.12),
        b = null;
      for (let i = 0; i < L.length; i += 2) {
        /* une bête déplacée d'un coup n'a pas encore retrouvé sa place à l'image */
        if (L[i] === e || !L[i].vp || !e.vp) continue;
        const d = L[i].vp.dot(e.vp);
        if (d > bd) {
          bd = d;
          b = L[i];
        }
      }
      if (b) {
        const a = this.angle(e, b.vp) - r.y * 0.7;
        if (Math.abs(a) < 1.9) {
          o.a = clamp(a / 1.1, -1, 1);
          o.t = rnd(0.8, 2.2);
          this.st.coups++;
          return;
        }
      }
    }
    if (c < 0.75) {
      o.a = rnd(-0.8, 0.8);
      o.b = rnd(-0.5, 0.35);
      o.t = rnd(0.6, 1.8);
    }
  }

  angle(e, q) {
    _yvA.copy(q).addScaledVector(e.vp, -q.dot(e.vp));
    _yvB.crossVectors(e.vp, e.head);
    return Math.atan2(_yvA.dot(_yvB), _yvA.dot(e.head));
  }

  cligner(o) {
    o.c = 0.2;
    o.n = rnd(2.2, 7.5);
    this.st.clins++;
  }

  paupiere(e, r, o, rdt) {
    const court = r.g > 0.5 || (r.sp0 || 0) > 0.55,
      attentif = !!(r.ra && r.ra.f),
      peur = attentif && r.ra.f.peur,
      pose = r.f > 0.5 || r.as > 0.5,
      soleil = directionDuSoleil.dot(e.vp),
      G = r.rn;
    let p = 0,
      v = 5;
    if (peur || court) p = -0.22;
    else if (attentif) p = -0.08;
    else {
      /* le plein soleil, le vent, l'averse */
      p = 0.3 * THREE.MathUtils.smoothstep(soleil, 0.35, 0.9) + 0.35 * clamp((leVent - 0.7) / 0.7, 0, 1);
      if (Planete.pleut(e.p)) p = Math.max(p, 0.35);
      if (orages.entrer(e.p, 'sable') || orages.entrer(e.p, 'blizzard')) p = Math.max(p, 0.7);
      /* couché au calme, on s'endort par morceaux : la paupière tombe, se rattrape, retombe */
      if (pose && soleil > 0) {
        o.s = (o.s + rdt / (soleil > 0.4 ? 9 : 16)) % 1.6;
        const u = o.s > 1 ? 1 : o.s * o.s;
        if (u === 1 && !o.d) this.st.siestes++;
        o.d = u === 1;
        p = Math.max(p, 0.25 + 0.75 * u);
        v = 1.6;
      } else o.s = 0;
      if (r.h > 0.6) p = Math.max(p, 0.3);
    }
    if (G && G.k !== 'jeu') {
      const g = YV_GESTES[G.k];
      if (g) {
        p = Math.max(p, g[0] * rnDoux(monterPuisRedescendre(G.t, g[1], g[2], g[3] || G.d - 0.5, g[4] || G.d - 0.1)));
        v = 14;
      }
    }
    if (e.st === 'sleep' && pose) p = 1;
    /* le visage de l'instant : grand ouvert, ou lourd de sommeil */
    if (r.vs && r.vs.p) p = r.vs.p < 0 ? r.vs.p : Math.max(p, r.vs.p);
    if (r.eb > 0) p = 0.95;
    o.p += (p - o.p) * Math.min(1, rdt * (p < o.p ? 9 : v));
    if (o.c > 0) o.c -= rdt;
    else if ((o.n -= rdt * (attentif ? 0.4 : 1)) <= 0) this.cligner(o);
  }

  /* ce qui part au nuanceur, serré dans un seul nombre ; zéro : l'œil vit à son rythme d'avant */
  serrer(r) {
    const o = r.oe;
    if (!o) return 0;
    const p = o.c > 0 ? Math.max(o.p, Math.sin(Math.PI * clamp(o.c / 0.2, 0, 1)) * 1.3) : o.p,
      l = Math.round(clamp((p + 0.25) / 1.25, 0, 1) * 30),
      y = Math.round((clamp(o.y, -1, 1) + 1) * 7),
      x = Math.round((clamp(o.x, -1, 1) + 1) * 31);
    return 1 + l + 31 * (y + 15 * x);
  }
}
const yeuxVivants = new YeuxVivants();
/* les gestes qui ferment les yeux : combien, puis quand ils se ferment et se rouvrent */
const YV_GESTES = {
  baille: [1, 0.6, 1.3, 2.3, 2.9],
  atchoum: [1, 1.2, 1.8, 2.4, 2.8],
  gratte: [0.75, 0.4, 0.9],
  rumine: [0.6, 0.6, 1.8],
  toilette: [0.65, 0.4, 1],
  lisse: [0.6, 0.3, 0.9],
  ventre: [0.9, 0.5, 1.4],
  ebroue: [1, 0, 0.15],
  etire: [0.9, 0.1, 0.6],
  hume: [0.55, 0.3, 1],
  roulade: [0.8, 0.4, 1]
};
const _yvA = new V3(),
  _yvB = new V3();
