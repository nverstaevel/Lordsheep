/* ================= v149 : le sol =================
   Une feuille ne tombe pas pour rien. À l'automne elles s'amassent sous chaque arbre ; la pluie, les vers et les champignons les défont tout l'hiver ; au printemps l'arbre reboit ce qu'il a donné.
   Les bêtes y marchent, y fouillent, y dorment. Et quand il pleut, la salamandre en sort. */
class SolVivant extends Systeme {
  t = 0;
  ft = 0;
  st = {};
  S = [];
  n = 0;
  L = [];

  constructor() {
    super('SOL');
  }

  recommencer() {
    this.st = {};
    this.S = [];
    this.L = [];
    for (const m of soAll) m.count = 0;
  }

  vivre(dt) {
    if (relief.play) return;
    this.vivreSalamandres(dt);
    if ((this.t -= dt) > 0) return;
    const d = 0.6 - this.t;
    this.t = 0.6;
    const chute = ecosysteme.si === 2 ? 0.03 + 0.05 * ecosysteme.f : 0,
      vc = contemplation.vc;
    this.L = [];
    for (const t of arbres) {
      if (t.dead || t.burnt || t.sap || t.amt < 1) {
        if (t.li) t.li = Math.max(0, t.li - d * 0.05);
        continue;
      }
      const w = (t.mo2 = soMouille(t.p));
      if (chute) t.li = Math.min(1, (t.li || 0) + chute * d * (0.6 + 0.4 * t.s));
      else if (t.li > 0) {
        /* défaire une feuille : l'eau, les vers, les fils blancs */ const k =
          t.li * (0.0035 + 0.011 * w) * (ecosysteme.si === 3 ? 0.55 : ecosysteme.si === 0 ? 3.4 : ecosysteme.si === 1 ? 2.4 : 1) * d;
        t.li = Math.max(0, t.li - k - 0.0006 * d);
        t.hu = Math.min(1, (t.hu || 0) + k * 0.95);
        t.vieux = Math.min(1, (t.vieux || 0) + d * 0.012);
      }
      if (ecosysteme.si === 2 && ecosysteme.f < 0.1) t.vieux = 0;
      if (t.hu > 0 && ecosysteme.si < 2) {
        t.hu = Math.max(0, t.hu - d * 0.0045);
        if (ecosysteme.si === 0 && t.hu > 0.2 && ecosysteme.f > 0.25 && t.hub !== ecosysteme.year) {
          t.hub = ecosysteme.year;
          if (t.amt < 3) t.vig = Math.min(4, (t.vig || 0) + 0.5);
          this.noterVu('soprintemps', t.p);
          for (let i = 0; i < 2; i++) {
            if (Math.random() < 0.3) cercleDeVie.fleurirIci(t.p, 0.03);
          }
        }
      }
      if ((t.li > 0.04 || t.hu > 0.25) && t.p.dot(vc) > 0.72) this.L.push(t);
    }
    if (ecosysteme.si === 2 && ecosysteme.f > 0.55) {
      const t = this.L.find(t => t.li > 0.7 && t.p.dot(vc) > 0.985);
      if (t && positionDeVue.d < 16) this.noterVu('sotapis', t.p);
    }
    const c = this.L.find(t => soPousse(t) > 0.6 && t.p.dot(vc) > 0.985);
    if (c && positionDeVue.d < 15) this.noterVu('socepes', c.p);
    /* qui passe dans les feuilles les fait voler ; merles, hérissons et sangliers y cherchent à manger */
    if (positionDeVue.d < 20) {
      const X = [...betes.flock, ...contemplation.walkers, ...betes.foxes, ...betes.wolves, ...betes.bears, ...lapins],
        F = [
          ...cercleDeVie.M.filter(m => m.st === 'sol'),
          ...betes.hogs.filter(h => !['sleep', 'curl'].includes(h.st)),
          ...betesDesPays.boars,
          ...corbeaux.filter(c => c.z === undefined && c.p)
        ];
      for (const t of this.L) {
        if (!(t.li > 0.12) || t.p.dot(vc) < 0.93) continue;
        const cr = Math.cos(0.4 / R + 0.012);
        for (const e of X) if (e.moving && e.p.dot(t.p) > cr) this.remuer(t, e, 0.0045);
        for (const e of F)
          if (e.p && e.p.dot && e.p.dot(t.p) > cr && Math.random() < 0.3) {
            this.remuer(t, e, 0.004);
            lancerGerbe(0, e.p, ['#b5753a', '#d49a4c', '#8a5a34'], 3, 0.6, 1.4, 0.8, 0.022, 2.2);
            this.noterVu('sofouille', e.p);
          }
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of soAll) if (m !== soFeu && m !== soCep && m !== soGir) m.count = 0;
    if (relief.play || positionDeVue.d > 25) {
      soFeu.count = soCep.count = soGir.count = 0;
      return;
    }
    const vc = contemplation.vc;
    if ((this.ft -= rdt) <= 0) {
      this.ft = 0.35;
      let n = 0,
        c = 0,
        g = 0;
      const L = this.L.filter(t => t.p.dot(vc) > 0.86 && !Regard.estCache(t.p)).sort((a, b) => b.p.dot(vc) - a.p.dot(vc)),
        neige = ecosysteme.snow || 0;
      for (const t of L) {
        const C = soCour(t),
          li = t.li || 0,
          nb = Math.ceil(C.length * Math.min(1, li * 1.25)),
          h = (t.r * 7.3) % 1;
        _soK.copy(h < 0.33 ? _au1 : h < 0.66 ? _au2 : _au3).lerp(_soH, clamp((t.vieux || 0) * 0.9, 0, 0.85));
        if (li > 0.04 && neige < 0.6)
          for (let i = 0; i < nb && n < SOC.f; i++) {
            const l = C[i];
            if (!l.p) l.p = Sphere.decaler(t.p, l.d, l.a, new V3());
            if (Planete.altitude(l.p) < NIVEAU_DES_TERRES) continue;
            Dessin.repereEn(
              l.p,
              offsetDirT(l.p, l.r),
              Planete.rayonDuSol(l.p) + 0.004 + 0.012 * li * (i % 3) - 0.02 * neige,
              l.s * 1.35 * Math.min(1, 0.55 + li)
            );
            soFeu.setMatrixAt(n, _zM);
            _zc.copy(_soK).multiplyScalar(0.82 + 0.3 * ((i * 0.37) % 1));
            soFeu.setColorAt(n++, _zc);
          }
        const po = soPousse(t);
        t.po = (t.po || 0) + (po - (t.po || 0)) * 0.05;
        if (t.po > 0.08)
          for (let i = 0; i < 4; i++) {
            const gi = h > 0.5,
              m = gi ? soGir : soCep;
            if ((gi ? g : c) >= (gi ? SOC.g : SOC.c)) continue;
            const q = Sphere.decaler(t.p, (0.07 * Dessin.hauteurDuTronc(t) + 0.09 + 0.07 * (i % 3)) / R, t.r * 3 + i * 1.75, _soA);
            if (Planete.altitude(q) < NIVEAU_DES_TERRES) continue;
            Dessin.repereEn(
              q,
              offsetDirT(q, i * 2.1),
              Planete.rayonDuSol(q) - 0.002,
              (1.1 + 0.4 * ((i * 0.41 + h) % 1)) * clamp(t.po * 1.6 - i * 0.16, 0, 1)
            );
            m.setMatrixAt(gi ? g++ : c++, _zM);
          }
      }
      soFeu.count = n;
      soCep.count = c;
      soGir.count = g;
      for (const m of [soFeu, soCep, soGir]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
    if (positionDeVue.d < 18)
      for (const s of this.S) {
        if (s.p.dot(vc) < 0.85) continue;
        Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 9));
        const u = Math.sin(s.pa) * (s.v ? 1 : 0.3),
          z = 1.75 * Math.max(0.01, s.k);
        Dessin.repereEn(s.vp, Dessin.tourDeFace(s.vp, s.h), Planete.rayonDuSol(s.vp) + 0.001 - 0.02 * (1 - s.k), z, 0, 0, 0.16 * u);
        _soM.copy(_zM);
        Dessin.ajouter(soSaC, _soM);
        Dessin.attacher(_soN, _soM, 0, 0, 0.023, s.v ? 0 : -0.12 * Math.max(0, Math.sin(now * 0.8 + s.ph)), -0.42 * u);
        Dessin.ajouter(soSaT, _soN);
        Dessin.attacher(_soN, _soM, 0, 0, -0.022, 0, -0.55 * u);
        Dessin.ajouter(soSaQ, _soN);
        for (const [x, zz, f] of [
          [1, 0.015, 0],
          [-1, 0.015, Math.PI],
          [1, -0.015, Math.PI],
          [-1, -0.015, 0]
        ]) {
          Dessin.attacher(_soN, _soM, x * 0.008, 0.004, zz, 0, (x > 0 ? 0 : Math.PI) + (s.v ? 0.6 : 0.1) * Math.sin(s.pa + f), 0);
          Dessin.ajouter(soSaP, _soN);
        }
      }
    for (const m of [soSaC, soSaT, soSaQ, soSaP]) m.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    if (positionDeVue.d > 17) return;
    for (const s of this.S)
      if (s.k > 0.5)
        L.push({
          k: 'salamandre',
          p: s.p,
          o: s,
          t: s.v ? 'Une salamandre traverse la nuit mouillée, sans se presser' : 'Une salamandre écoute la pluie'
        });
    for (const t of this.L) {
      if (t.p.dot(contemplation.vc) < 0.97) continue;
      if (t.li > 0.55) L.push({ k: 'litiere', p: t.p, t: 'Ses feuilles de l’an dernier, son repas de l’an prochain' });
      else if (t.hu > 0.4 && ecosysteme.si === 0) L.push({ k: 'litiere', p: t.p, t: 'L’arbre reboit ce qu’il avait donné' });
    }
  }

  signaler(L) {
    for (const s of this.S) if (s.k > 0.7) L.push({ k: 'salamandre', p: s.p, d: 12.4, w: 5 });
    if (ecosysteme.si === 2) {
      const t = this.L.find(t => t.li > 0.7);
      if (t) L.push({ k: 'litiere', p: t.p, d: 13, w: 2 });
    }
  }

  noterVu(s, p) {
    this.st[s] = (this.st[s] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.95 || caracteres.vus['so' + s] > caracteres.t - 90) return;
    caracteres.vus['so' + s] = caracteres.t;
    contemplation.evenement(s, p);
    Carnet.remarquer(s, p);
  }

  remuer(t, e, k) {
    let n = 0;
    for (const l of soCour(t)) {
      if (!l.p) continue;
      const d = Sphere.distance(l.p, e.p);
      if (d > 0.012) continue;
      _soA
        .copy(l.p)
        .sub(e.p)
        .addScaledVector(l.p, -l.p.dot(e.p) + 1);
      _soB.copy(l.p).sub(e.p);
      l.p.addScaledVector(_soB.lengthSq() > 1e-12 ? _soB.normalize() : Sphere.capAuHasard(l.p), k * (1 - d / 0.012)).normalize();
      l.r += rnd(-1, 1);
      n++;
    }
    if (n && Math.random() < 0.5) {
      const c = ecosysteme.si === 2 ? ['#e0892e', '#c9562a', '#f2c14e'] : ['#8a5a34', '#a9744a'];
      lancerGerbe(0, e.p, c, 2, 0.45, 1, 0.8, 0.024, 2);
    }
    if (n) this.ft = 0;
  }

  vivreSalamandres(dt) {
    const vc = contemplation.vc,
      bon = ecosysteme.si !== 3 && ecosysteme.freeze < 0.3;
    if ((this.sc = (this.sc || 0) - dt) <= 0) {
      this.sc = 3;
      if (bon && this.S.length < 3) {
        const L = arbres.filter(
          t =>
            !t.dead &&
            t.amt >= 1 &&
            !t.sap &&
            (t.li || 0) + (t.hu || 0) > 0.15 &&
            t.p.dot(vc) > 0.9 &&
            (Planete.pleut(t.p) || (Horloge.faitNuit(t.p) && ecosysteme.si !== 1))
        );
        const t = L.length && pick(L);
        if (t && !this.S.some(s => s.a === t)) {
          const p = Sphere.decaler(t.p, (0.07 * Dessin.hauteurDuTronc(t) + 0.05) / R, rnd(0, TAU), new V3());
          if (Planete.convientALaCourse(p))
            this.S.push({
              a: t,
              p,
              vp: p.clone(),
              h: Sphere.capAuHasard(p),
              k: 0,
              t: rnd(1, 3),
              ph: rnd(0, 9),
              v: 0,
              tg: null,
              vie: rnd(50, 90),
              pa: 0
            });
        }
      }
    }
    for (const s of this.S) {
      s.vie -= dt;
      const fin = s.vie <= 0 || !bon || (!Planete.pleut(s.p) && !Horloge.faitNuit(s.p)) || s.a.dead;
      s.k = clamp(s.k + (fin ? -dt * 0.5 : dt * 0.6), 0, 1);
      if (fin && s.k <= 0) {
        s.fini = 1;
        continue;
      }
      s.t -= dt;
      if (s.t <= 0) {
        if (s.tg) {
          s.tg = null;
          s.t = rnd(1.5, 4.5);
        } else {
          const q = Sphere.decaler(s.a.p, rnd(0.018, 0.045), rnd(0, TAU), new V3());
          if (Planete.convientALaCourse(q)) s.tg = q;
          s.t = 9;
        }
      }
      s.v = 0;
      if (s.tg) {
        const a = Sphere.distance(s.p, s.tg);
        if (a < 0.002) {
          s.tg = null;
          s.t = rnd(1.5, 4.5);
        } else {
          _soA.copy(s.tg).addScaledVector(s.p, -s.tg.dot(s.p)).normalize();
          s.h
            .lerp(_soA, Math.min(1, dt * 1.6))
            .addScaledVector(s.p, -s.h.dot(s.p))
            .normalize();
          _soB
            .copy(s.p)
            .addScaledVector(s.h, 0.0036 * dt)
            .normalize();
          if (Planete.convientALaCourse(_soB)) {
            s.p.copy(_soB);
            s.v = 1;
            s.pa += dt * 5;
          } else s.tg = null;
        }
      }
      if (s.k > 0.8 && positionDeVue.d < 15) this.noterVu('sosala', s.p);
    }
    if (this.S.some(s => s.fini)) this.S = this.S.filter(s => !s.fini);
  }
}
const solVivant = new SolVivant();
const SOC = SUR_TELEPHONE ? { f: 420, c: 26, g: 20 } : { f: 900, c: 44, g: 34 },
  _soA = new V3(),
  _soB = new V3(),
  _soM = new THREE.Matrix4(),
  _soN = new THREE.Matrix4(),
  _soK = new THREE.Color(),
  _soH = new THREE.Color('#6b4a2e');
/* un paquet de feuilles : six feuilles posées n'importe comment */
const soFeu = Forme.enNombre(
  (() => {
    const P = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        r = 0.016 + 0.013 * (i % 3),
        g = new THREE.CircleGeometry(0.0165, 5);
      P.push([
        g,
        i % 3 ? '#ffffff' : '#e6ddd0',
        Forme.place(
          Math.cos(a) * r,
          0.003 + 0.0032 * i,
          Math.sin(a) * r,
          0.68,
          1.15,
          1,
          -Math.PI / 2 + 0.25 * Math.sin(i * 2.1),
          a,
          0.22 * Math.cos(i * 1.7)
        )
      ]);
    }
    return Forme.assembler(P);
  })(),
  SOC.f
);
soFeu.material = soFeu.material.clone();
soFeu.material.side = THREE.DoubleSide;
soFeu.material.onBeforeCompile = nightPatch;
soFeu.material.customProgramCacheKey = () => 'solfeu';
const soCep = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.013, 0.019, 0.036, 7), '#efe2c6', Forme.place(0, 0.018, 0)],
      [new THREE.SphereGeometry(0.032, 10, 6, 0, TAU, 0, Math.PI / 2), '#8a5a34', Forme.place(0, 0.031, 0, 1, 0.82, 1)],
      [Forme.cylindre(0.03, 0.024, 0.006, 9), '#e4cf9a', Forme.place(0, 0.031, 0)]
    ]),
    SOC.c,
    0.0035
  ),
  soGir = Forme.enNombreAvecContour(
    Forme.assembler(
      [
        [0, 0, 1],
        [0.026, 0.012, 0.72],
        [-0.018, 0.022, 0.8],
        [0.006, -0.026, 0.62]
      ].map(([x, z, s]) => [
        Forme.cylindre(0.0165, 0.0045, 0.032, 8),
        '#f2b23a',
        Forme.place(x, 0.016 * s, z, s, s, s, 0.12 * Math.sin(x * 90), 0, 0.12 * Math.cos(z * 90))
      ])
    ),
    SOC.g,
    0.003
  );
/* la salamandre : noire et jaune, le corps en S, jamais pressée */
const soSaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.016, 9, 6), '#1f1d22', Forme.place(0, 0.012, 0, 0.82, 0.62, 1.7)],
      ...[
        [0.007, 0.02, 0.012],
        [-0.008, 0.0195, 0.002],
        [0.006, 0.02, -0.012],
        [-0.004, 0.0205, -0.021]
      ].map(([x, y, z]) => [Forme.sphere(0.0058, 6, 4), '#ffc928', Forme.place(x, y, z, 1, 0.42, 1.25)])
    ]),
    3,
    0.002
  ),
  soSaT = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0118, 8, 6), '#1f1d22', Forme.place(0, 0.012, 0.012, 1, 0.66, 1.18)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0045, 6, 4), '#ffc928', Forme.place(k * 0.006, 0.0172, 0.008, 1, 0.55, 1.4)],
        [Forme.sphere(0.0029, 5, 4), '#0c0b0e', Forme.place(k * 0.0075, 0.0172, 0.0175)]
      ])
    ]),
    3,
    0.002
  ),
  soSaQ = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cone(0.0085, 0.058, 6), '#1f1d22', Forme.place(0, 0.009, -0.028, 1, 1, 0.8, -Math.PI / 2)],
      [Forme.sphere(0.0046, 6, 4), '#ffc928', Forme.place(0, 0.0145, -0.012, 1, 0.5, 1.8)],
      [Forme.sphere(0.0034, 6, 4), '#ffc928', Forme.place(0, 0.0125, -0.031, 1, 0.5, 1.8)]
    ]),
    3,
    0.002
  ),
  soSaP = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0022, 0.0028, 0.017, 5), '#1f1d22', Forme.place(0.0085, 0.005, 0, 1, 1, 1, 0, 0, 1.15)],
      [Forme.sphere(0.0036, 5, 4), '#ffc928', Forme.place(0.0165, 0.0022, 0.001, 1, 0.5, 1.2)]
    ]),
    12
  );
const soAll = [soFeu, soCep, soGir, soSaC, soSaT, soSaQ, soSaP];

/* la couronne d'un arbre : ses feuilles ont chacune leur place, et la gardent tant qu'on ne les bouscule pas */
const soN = SUR_TELEPHONE ? 14 : 22;
function soCour(t) {
  if (t.co) return t.co;
  const L = [];
  for (let i = 0; i < soN; i++) {
    const a = (t.r * 7 + i * 2.39996) % TAU,
      k = Math.sqrt((i + 0.6) / soN);
    L.push({
      a,
      d: (0.07 * Dessin.hauteurDuTronc(t) + 0.03 + 0.3 * k * Math.min(1.2, 0.5 + t.s * 0.5)) / R,
      r: (t.r * 31 + i * 1.7) % TAU,
      s: 0.85 + 0.5 * ((t.r * 17 + i * 0.37) % 1),
      p: null
    });
  }
  return (t.co = L);
}
const soMouille = p => (Planete.pleut(p) ? 1 : ecosysteme.si === 3 ? 0.5 : ecosysteme.si === 2 ? 0.35 : 0.12);

/* les champignons : là où la litière est épaisse et mouillée */
const soPousse = t =>
  ecosysteme.si === 2 || (ecosysteme.si === 0 && ecosysteme.f < 0.3)
    ? clamp(((t.li || 0) - 0.3) * 2.2, 0, 1) * clamp((t.mo2 || 0) * 1.6 + (t.hu || 0) * 0.6, 0, 1) * ((t.r * 5.3) % 1 < 0.55 ? 1 : 0)
    : 0;
/* ---------- la salamandre ---------- */

const _soT = new V3(),
  offsetDirT = (p, a) => {
    _soT.crossVectors(p, Math.abs(p.y) < 0.9 ? _soY : _soX).normalize();
    return _soT.applyAxisAngle(p, a);
  },
  _soY = new V3(0, 1, 0),
  _soX = new V3(1, 0, 0);
solVivant.brancher();
