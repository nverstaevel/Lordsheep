/* ================= v209 : les traces =================
   On ne voit pas toujours celui qui est passé, mais il a laissé quelque chose : une plume, une touffe de poils au tronc, une noisette ouverte. Touchez-la : on va voir qui c'était. */
class Pistes extends Systeme {
  L = [];
  t = 2;
  f = 9;
  va = null;
  st = {};

  constructor() {
    super('PIS');
  }

  recommencer() {
    this.L = [];
    this.va = null;
  }

  vivre(dt) {
    if (relief.play || !enContemplation()) return;
    for (const x of this.L) x.a += dt;
    if (this.va && (this.va.t -= dt) <= 0) {
      const e = this.va.e;
      this.va = null;
      if (e && !e.dead && e.p && !confortDeVue.fol) {
        const o = contemplation.lookAll().find(o => o.p === e.p);
        Regard.viser(e.p);
        if (o) Regard.suivre(o);
        this.noter('pissuivre', e.p);
      }
    }
    if ((this.t -= dt) > 0) return;
    this.t = 2.4;
    this.L = this.L.filter(x => x.a < x.v);
    if (this.L.length < PIN * 2) {
      const S = pisSrc().filter(x => x[2].p.dot(contemplation.vc) > 0.8);
      if (S.length) {
        const x = pick(S),
          e = x[2];
        if (!this.L.some(y => y.e === e && y.a < 60) && !this.L.some(y => Sphere.distance(y.p, e.p) < 0.03)) {
          if (x[0] === 'poil') {
            const t = Sphere.plusProche(arbres, e.p, 0.06, t => !t.dead && t.amt >= 1);
            if (t)
              this.poser(
                'poil',
                x[1],
                e,
                x[3],
                Sphere.decalerVers(
                  t.p,
                  _ps1.copy(e.p).addScaledVector(t.p, -e.p.dot(t.p)).normalize().clone(),
                  (0.07 * Dessin.hauteurDuTronc(t) + 0.03) / R
                ).clone(),
                x[4]
              );
          } else {
            const t = Sphere.plusProche(arbres, e.p, 0.02, t => !t.dead && t.amt >= 1);
            this.poser(x[0], x[1], e, x[3], Sphere.decaler(e.p, t ? 0.016 : 0.004, rnd(0, TAU), new V3()));
          }
        }
      } else if (ecosysteme.si === 2 && ecosysteme.f > 0.4 && Math.random() < 0.1) {
        const t = Sphere.plusProche(
          arbres,
          Sphere.autourDe(contemplation.vc, 0.3, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 8) || contemplation.vc,
          0.3,
          t => !t.dead && t.amt >= 1.4
        );
        if (t) this.poser('nid', '#ffffff', null, '', Sphere.decaler(t.p, 0.018, rnd(0, TAU), new V3()));
      }
    }
    /* le nez au sol : renards et loups lisent ce que nous ne faisons que regarder */
    if ((this.f -= 2.4) <= 0) {
      this.f = 6;
      for (const [k, M] of [
        ['fox', betes.foxes],
        ['wolf', betes.wolves]
      ])
        for (const e of M) {
          if (e.kit || e.pup || e.cra || !e.me || !caLibre(k, e)) continue;
          const x = this.L.find(x => x.e !== e && x.a > 4 && !x.lu && Sphere.distance(x.p, e.p) < 0.14 && Sphere.distance(x.p, e.p) > 0.03);
          if (x && caLance(k, e, 'approche', { o: { p: x.p }, d: 9 })) {
            x.lu = 1;
            this.f = 32;
            if (e.p.dot(contemplation.vc) > 0.97) this.noter('pisflair', e.p);
            return;
          }
        }
    }
  }

  dessiner(rdt, now) {
    for (const k in pisG) pisG[k].count = 0;
    if (relief.play || !enContemplation() || positionDeVue.d > 19 || plongee.k > 0.5) return;
    for (const x of this.L) {
      if (x.p.dot(contemplation.vc) < 0.72 || Regard.estCache(x.p) || Planete.estEnneige(x.p)) continue;
      const u = Math.min(1, x.a * 0.8, (x.v - x.a) / 12);
      if (u <= 0.02) continue;
      Dessin.repereEn(
        x.p,
        x.h,
        Planete.rayonDuSol(x.p) + (x.a < 1.5 && x.k === 'plume' ? (1.5 - x.a) * 0.16 : 0),
        1.25 * x.s * u,
        x.a < 1.5 && x.k === 'plume' ? 0.5 * Math.sin(x.a * 6) : 0,
        x.k === 'plume' ? 0.1 * leVent * Math.sin(now * 2 + x.v) : 0
      );
      Dessin.ajouter(pisG[x.k], _zM, _psK.set(x.c));
    }
    for (const k in pisG) {
      const m = pisG[k];
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    for (const x of this.L) if (!Planete.estEnneige(x.p)) L.push({ k: 'piste', p: x.p, o: x, t: pisT(x) });
  }

  toucher(p) {
    let b = null,
      bd = 0.011;
    for (const x of this.L) {
      const d = Sphere.distance(x.p, p);
      if (d < bd && !Planete.estEnneige(x.p)) {
        bd = d;
        b = x;
      }
    }
    if (!b) return;
    this.noter('pistrace', b.p);
    if (b.e) this.va = { e: b.e, t: 2.6 };
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  poser(k, c, e, qui, q, det) {
    if (Planete.altitude(q) < NIVEAU_DES_TERRES + 0.004 || Planete.estGelee(q) || Planete.estMouille(q, 0.004)) return 0;
    const P = this.L,
      m = P.filter(x => x.k === k);
    if (m.length >= PIN) P.splice(P.indexOf(m[0]), 1);
    P.push({ k, c, e, qui, det, p: q, h: Sphere.capAuHasard(q), a: 0, v: rnd(260, 380), s: rnd(0.9, 1.15) });
    return 1;
  }
}
const pistes = new Pistes();
const PIN = SUR_TELEPHONE ? 14 : 24,
  _ps1 = new V3(),
  _psK = new THREE.Color();
const pisG = {
  plume: Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 6), '#ffffff', Forme.place(0.007, 0.009, 0.008, 0.42, 0.1, 1.2, -0.08, 0.12)],
      [Forme.sphere(0.028, 9, 6), '#dcdce2', Forme.place(-0.008, 0.009, 0.002, 0.34, 0.1, 1.1, -0.08, -0.14)],
      [Forme.sphere(0.015, 7, 5), '#8a8a94', Forme.place(0.002, 0.0125, 0.032, 0.75, 0.12, 0.8, -0.08)],
      [Forme.cylindre(0.0018, 0.0024, 0.1, 5), '#fff6e0', Forme.place(0, 0.013, -0.012, 1, 1, 1, Math.PI / 2 - 0.05)],
      [Forme.cylindre(0.0014, 0.0022, 0.032, 5), '#fff6e0', Forme.place(0, 0.009, -0.05, 1, 1, 1, Math.PI / 2)]
    ]),
    PIN,
    0.003
  ),
  poil: Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.012, 6, 4),
        i % 2 ? '#ffffff' : '#e2dcd4',
        Forme.place(Math.cos(i * 2.2) * 0.011, 0.006 + 0.003 * (i % 3), Math.sin(i * 2.2) * 0.011, 1.15, 0.42, 0.6, 0, i * 1.3, 0.3)
      ])
    ),
    PIN,
    0.003
  ),
  noix: Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.SphereGeometry(0.013, 9, 6, 0, TAU, 0, Math.PI * 0.56), '#a5682f', Forme.place(0, 0.003, 0, 1, 1, 1, Math.PI * 0.86)],
      [
        new THREE.SphereGeometry(0.013, 9, 6, 0, TAU, 0, Math.PI * 0.5),
        '#c98a4a',
        Forme.place(0.026, 0.009, 0.008, 1, 0.9, 1, 0.5, 0, 1.2)
      ],
      [Forme.sphere(0.004, 5, 4), '#f0dcb0', Forme.place(0.012, 0.003, 0.02)],
      [Forme.sphere(0.003, 5, 4), '#f0dcb0', Forme.place(-0.015, 0.002, 0.014)],
      [Forme.sphere(0.0035, 5, 4), '#8a5426', Forme.place(0.004, 0.002, -0.02)]
    ]),
    PIN,
    0.0025
  ),
  nid: Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.TorusGeometry(0.026, 0.0095, 6, 14), '#8a6a42', Forme.place(0, 0.012, 0, 1, 1, 0.9, Math.PI / 2)],
      [new THREE.TorusGeometry(0.023, 0.006, 5, 12), '#a98a58', Forme.place(0, 0.019, 0, 1, 1, 0.8, Math.PI / 2, 0.12)],
      [Forme.sphere(0.02, 8, 5), '#6e5232', Forme.place(0, 0.006, 0, 1, 0.3, 1)],
      [Forme.sphere(0.007, 6, 5), '#cfe6e4', Forme.place(0.006, 0.013, 0.004, 1, 0.5, 1)],
      ...[0, 1, 2, 3].map(i => [
        Forme.cylindre(0.0011, 0.0014, 0.03, 4),
        '#8a6a42',
        Forme.place(Math.cos(i * 1.7) * 0.03, 0.012, Math.sin(i * 1.7) * 0.03, 1, 1, 1, 1.2, i * 1.9, 0.5)
      ])
    ]),
    PIN,
    0.003
  )
};
for (const k in pisG) for (const m of [pisG[k]]) Z2M.push(m);
const pisSrc = () =>
  [
    ...betes.foxes.filter(f => !f.kit).map(e => ['poil', '#e0823a', e, 'un renard', 'roux']),
    ...betes.wolves.filter(w => !w.pup).map(e => ['poil', '#9aa0a8', e, 'un loup', 'gris']),
    ...contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa).map(e => ['poil', '#b98a58', e, 'un cerf', 'bruns']),
    ...betes.flock.filter(e => !e.lamb).map(e => ['poil', '#f6f0e4', e, 'un mouton', 'de laine']),
    ...betes.bears.map(e => ['poil', '#7a4f2e', e, 'un ours', 'bruns']),
    ...betes.squirrels.map(e => ['noix', '#ffffff', e, 'un écureuil']),
    ...betes.owls.map(e => ['plume', '#c9a878', e, 'une chouette']),
    ...(cielDesClimats.O || []).map(e => ['plume', '#3a3a48', e, 'un choucas']),
    ...(tourbiere.on ? tourbiere.G : []).map(e => ['plume', '#c8ccd4', e, 'une grue']),
    ...(grandPrintemps.T ? grandPrintemps.T.M : []).map(e => ['plume', '#2c3860', e, 'un tétras'])
  ].filter(x => x[2].p && isFinite(x[2].p.x));

const pisT = x =>
  x.k === 'nid'
    ? 'Un nid vide, tombé avec les feuilles. Il a servi'
    : (x.k === 'plume' ? 'Une plume' : x.k === 'noix' ? 'Une noisette ouverte en deux' : `Une touffe de poils ${x.det}`).replace(
        'poils de laine',
        'laine'
      ) +
      `. ${cap(x.e && x.e.me && x.e.me.mo === undefined ? x.e.me.n : x.qui)} est passé${x.e && x.e.me ? meE(x.e.me) : /^une/.test(x.qui) ? 'e' : ''} par ici`;
pistes.brancher();
