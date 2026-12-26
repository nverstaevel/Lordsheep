/* ================= v100 : la nature =================
   Ceux qui ne marchent pas ont aussi leur vie. Une source chaude qui respire et son geyser, des icebergs qui naissent au bord de la glace et rendent leur eau à la mer,
   des saules au bord des ruisseaux, des bouleaux, un verger sauvage qui neige au printemps, un désert qui fleurit après la pluie, et deux champs où l'on voit passer le vent. */
class Macaque extends Animal {}
const NTN = SUR_TELEPHONE
    ? { sa: 5, bo: 8, ce: 6, co: 60, bl: 44, la: 30, de: 64, vi: 3, mk: 4 }
    : { sa: 9, bo: 14, ce: 9, co: 120, bl: 90, la: 60, de: 150, vi: 4, mk: 6 },
  NTV = () => ({ on: 0, st: {}, c: null, S: null, K: [], B: [], T: [], F: [], L: [], D: null, V: [], vt: 0, an: {} });
class NatureDesPays extends Systeme {
  constructor() {
    super('NT');
    Object.assign(this, NTV());
  }

  recommencer() {
    Object.assign(this, NTV());
    teintesDeNuit.c = null;
    for (const m of ntAll) m.count = 0;
    if (!petitsMondesDeNuit.on && !cercleDeVie.on) return;
    this.on = 1;
    const pris = [],
      loin = (q, a) => pris.every(([p, b]) => Sphere.distance(p, q) > a + b),
      lieu = (r, ok, n = 700) => {
        const q =
          Sphere.chercherLieu(q => ntSec(q) && ntSeul(q) && loin(q, r) && ok(q), n) ||
          Sphere.chercherLieu(q => ntSec(q) && loin(q, r * 0.7) && ok(q), n);
        if (q) pris.push([q, r]);
        return q;
      };
    {
      const c = lieu(0.11, q => ntPlat(q, 0.05) && ntNu(q, 0.055));
      if (c) {
        let g = null;
        for (let i = 0; i < 24 && !g; i++) {
          const q = Sphere.decaler(c, 0.066, i * 0.9, new V3());
          if (ntSec(q) && ntNu(q, 0.03) && Math.abs(Planete.altitude(q) - Planete.altitude(c)) < 0.02) g = q;
        }
        this.S = { c, h: Sphere.capAuHasard(c), g, gh: g && Sphere.capAuHasard(g), st: 'calme', t: rnd(16, 26), k: 0, n: 0 };
        const ok = q => ntSec(q) && Sphere.distance(q, c) > 0.046 && (!g || Sphere.distance(q, g) > 0.022);
        this.S.ok = ok;
        for (let i = 0; i < NTN.mk; i++) {
          const q =
            Sphere.placeLibre(
              c,
              0.1,
              ok,
              this.K.map(m => m.p),
              0.014
            ) || Sphere.decaler(c, 0.06, i, new V3());
          this.K.push(
            Animal.naitre(
              q,
              { i, sc: i < 2 ? 0.72 : 1.05 + 0.08 * (i % 3), st: 'terre', t: rnd(2, 9), a: (i * TAU) / NTN.mk + 0.3, ny: 0, e: 0 },
              Macaque
            )
          );
        }
        this.c = teintesDeNuit.c = c;
        herbes = herbes.filter(g => Sphere.distance(g.p, c) > 0.06);
      }
    }
    const plante = (k, n, c, r, ok, e) => {
      for (let i = 0; i < n; i++) {
        const q = Sphere.autourDe(
          c,
          r,
          q => ok(q) && ntNu(q, 0.024) && this.T.every(t => Sphere.distance(t.p, q) > e) && !(this.S && Sphere.distance(q, this.S.c) < 0.1),
          60
        );
        if (q) this.T.push({ k, p: q, h: Sphere.capAuHasard(q), s: rnd(...NTA[k].s), d: rnd(-0.05, 0.05), ph: rnd(0, 9) });
      }
    };
    if (ruisseaux.P && ruisseaux.P.length)
      for (let i = 0, n = 0; i < 500 && n < NTN.sa; i++) {
        const o = pick(ruisseaux.P),
          q = Sphere.decaler(o.p, rnd(0.018, 0.034), rnd(0, TAU), new V3());
        if (
          !ntSec(q) ||
          Planete.estMouille(q, 0.013) ||
          !ntPlat(q, 0.012) ||
          !ntNu(q, 0.026) ||
          this.T.some(t => Sphere.distance(t.p, q) < 0.06) ||
          (this.S && Sphere.distance(q, this.S.c) < 0.1) ||
          [jungle, bushAustralien, toundra].some(X => X.c && Sphere.distance(X.c, q) < 0.16)
        )
          continue;
        this.T.push({
          k: 'saule',
          p: q,
          h: _n2.copy(o.p).sub(q).addScaledVector(q, -q.dot(_n2)).normalize().clone(),
          e: o.p.clone(),
          s: rnd(...NTA.saule.s),
          d: rnd(-0.05, 0.05),
          ph: rnd(0, 9)
        });
        n++;
      }
    {
      const c = lieu(0.09, q => Math.abs(q.y) > 0.45 && Math.abs(q.y) < 0.86) || lieu(0.09, q => true);
      if (c) plante('bouleau', NTN.bo, c, 0.085, ntSec, 0.026);
    }
    {
      const c = lieu(0.075, q => Math.abs(q.y) < 0.6 && ntPlat(q, 0.05)) || lieu(0.075, q => true);
      if (c) {
        this.ce = c;
        plante('cerisier', NTN.ce, c, 0.07, ntSec, 0.036);
      }
    }
    {
      const c = lieu(0.08, q => ntPlat(q, 0.055) && ntNu(q, 0.05)) || lieu(0.07, q => ntNu(q, 0.035));
      if (c) {
        this.cb = c;
        for (let i = 0; i < NTN.co + NTN.bl; i++) {
          const q = Sphere.autourDe(c, 0.072, q => ntSec(q) && ntNu(q, 0.018), 12);
          if (q)
            this.F.push({
              k: i < NTN.co ? 'c' : 'b',
              p: q,
              h: null,
              s: rnd(1.3, 1.9),
              d: rnd(0, 0.12),
              c: pick(['#e8301f', '#f0452a', '#d82a24', '#ff5a3a'])
            });
        }
      }
    }
    {
      const c = lieu(0.07, q => ntPlat(q, 0.05) && ntNu(q, 0.045)) || lieu(0.06, q => ntNu(q, 0.03));
      if (c) {
        this.cl = c;
        for (let i = 0; i < NTN.la; i++) {
          const q = Sphere.placeLibre(
            c,
            0.062,
            q => ntSec(q) && ntNu(q, 0.018),
            this.L.map(l => l.p),
            0.0075
          );
          if (q) this.L.push({ p: q, h: null, s: rnd(1.4, 2), d: rnd(0, 0.1), c: pick(['#8a5fd0', '#9a70dc', '#7a55c4', '#a884e4']) });
        }
      }
    }
    if (biomes.des) {
      const c = biomes.des.p,
        ok = q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES;
      this.D = { c, k: 0, F: [], on: 0 };
      const ta = Array.from({ length: 11 }, () => [
        Sphere.autourDe(c, 0.22, ok, 30) || c,
        pick(['#ff7ac0', '#ffffff', '#ffb03a', '#c88aff', '#ff6a6a']),
        rnd(0, 0.35)
      ]);
      for (let i = 0; i < NTN.de; i++) {
        const [a, co, d] = ta[i % 11],
          q = Sphere.autourDe(a, 0.034, q => ok(q) && !CACTI.some(k => Sphere.distance(k.p, q) < k.r), 14);
        if (q)
          this.D.F.push({
            p: q,
            h: Sphere.capAuHasard(q),
            s: rnd(1.6, 2.6),
            d: d + rnd(0, 0.15),
            c: Math.random() < 0.85 ? co : '#ffffff'
          });
      }
      for (let i = 0; i < NTN.vi; i++) {
        const q = Sphere.autourDe(c, 0.2, ok, 30);
        if (q) this.V.push({ p: q, h: Sphere.capAuHasard(q), r: rnd(0, 6), v: 0, ph: rnd(0, 9), s: rnd(1, 1.5), y: 0, u: rnd(0, 3) });
      }
    }
    this.bt = rnd(10, 22);
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.vivreSource(dt);
    this.vivreGlace(dt);
    this.vivreSable(dt);
    this.tomber(dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      const v = (k, p, a = 0.12) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
      if (positionDeVue.d < 17) {
        if (this.S) {
          v('sourcechaude', this.S.c);
          v('geyser', this.S.g);
          if (this.K[0]) v('macaque', this.K[0].p);
        }
        for (const t of this.T) v(t.k, t.p, 0.06);
        if (this.F.length && ecosysteme.si < 2) v('coquelicot', this.cb);
        if (this.L.length && ecosysteme.si < 3) v('lavande', this.cl);
        for (const b of this.B) v('iceberg', b.p);
      }
      if (this.cb && ecosysteme.si === 1 && leVent > 0.75 && Regard.estAutour(this.cb, 0.1)) this.annee('champvent', this.cb);
      if (this.ce && ecosysteme.si === 0 && ecosysteme.f > 0.3) this.annee('cerisierfleurit', this.ce);
    }
  }

  dessiner(rdt, now) {
    for (const m of ntAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Math.cos(1),
        loin = positionDeVue.d,
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p),
        k8 = Math.min(1, rdt * 8);
      for (const t of this.T) {
        if (!see(t.p)) continue;
        const A = NTA[t.k],
          w = leVent * (0.022 * Math.sin(now * 1.3 + t.ph) + 0.012 * Math.sin(now * 2.9 + t.ph * 2));
        Dessin.repereEn(t.p, t.h, Planete.rayonDuSol(t.p) - 0.012, t.s, w * 0.4, w * 0.3);
        _nA.copy(_zM);
        Dessin.ajouter(A.b, _nA);
        const n = ntFeuil(t.k, t.d, _nK);
        if (n > 0.03) {
          Dessin.attacher(
            _nB,
            _nA,
            0,
            t.k === 'saule' ? 0.42 : 0.3,
            0,
            w * (t.k === 'saule' ? 2.6 : 1.4),
            0,
            w * (t.k === 'saule' ? 2 : 1.1)
          );
          const s = 0.55 + 0.45 * n;
          _nB.scale(_n1.set(s, s, s));
          _nB.multiply(_nO.makeTranslation(0, t.k === 'saule' ? -0.42 : -0.3, 0));
          Dessin.ajouter(A.f, _nB, _nK);
        }
      }
      const S = this.S;
      if (S && see(S.c)) {
        const ch = ecosysteme.si === 3 ? 1.5 : 1;
        Dessin.repereEn(S.c, S.h, Planete.rayonDuSol(S.c) - 0.012, 1);
        Dessin.ajouter(ntVas, _zM);
        Dessin.ajouter(ntEau, _zM);
        if (S.g) {
          Dessin.repereEn(S.g, S.gh, Planete.rayonDuSol(S.g) - 0.006, 1);
          _nA.copy(_zM);
          Dessin.ajouter(ntCon, _nA);
          if (S.k > 0.03) {
            Dessin.attacher(_nB, _nA, 0, 0.095, 0, 0, now * 2, 0);
            const e = 1 + 0.12 * Math.sin(now * 17);
            _nB.scale(_n1.set((0.5 + 0.6 * S.k) * e, 1.15 * S.k, (0.5 + 0.6 * S.k) / e));
            Dessin.ajouter(ntJet, _nB);
          }
        }
        for (let i = 0; i < 16; i++) {
          const g = i > 9 && S.g,
            u = (now * (0.09 + 0.012 * (i % 3)) + i * 0.137) % 1,
            f = g ? S.k : 0.7 * ch,
            c = g ? S.g : S.c;
          if (f < 0.1) continue;
          const q = Sphere.decaler(c, (g ? 0.004 : 0.018) * ((i * 0.37) % 1) + 0.012 * u * leVent, i * 2.4, _n1),
            z = (0.05 + 0.13 * u) * (g ? 1.5 : 1) * Math.sin(Math.PI * Math.min(1, u * 1.02)) * Math.min(1, f);
          Dessin.repereEn(q, S.h, Planete.rayonDuSol(c) + 0.08 + u * (g ? 1.5 * S.k : 0.5 * ch), 1);
          _zM.scale(_n2.set(z, z * 0.8, z));
          Dessin.ajouter(ntVap, _zM);
        }
      }
      if (S && loin < 19)
        for (const m of this.K) {
          m.suivreEnDouceur(m.st === 'saute' || m.st === 'sort' ? 1 : k8);
          if (!see(m.vp)) continue;
          const ba = m.st === 'bain',
            sa = m.st === 'saute' || m.st === 'sort';
          if (m.moving) {
            jgQF(ntMk, m, rdt, now, { hd: 0.05 });
            continue;
          }
          m.e += 0;
          m.yb = (m.yb || 0) + ((ba ? -0.088 * m.sc * 1.15 : 0) - (m.yb || 0)) * Math.min(1, rdt * 5);
          const y = m.yb + (ba ? 0 : sa ? 0.16 * Math.sin(Math.PI * m.u) + (m.st === 'saute' ? 0.04 * (1 - m.u) : 0) : 0);
          Dessin.repereEn(
            m.vp,
            m.h,
            (ba || sa ? Planete.rayonDuSol(S.c) + 0.045 : Planete.rayonDuSol(m.vp)) + y,
            m.sc * 1.15,
            0,
            ba ? 0.03 * Math.sin(now * 0.8 + m.i) : 0
          );
          _nA.copy(_zM);
          Dessin.ajouter(ntMkS, _nA);
          const dor = (ba && Math.sin(now * 0.13 + m.i * 2) > -0.2) || Horloge.faitNuit(m.p);
          m.ny += ((dor ? 0 : 1.1 * Math.sin(Dessin.parPaliers(now * 0.4 + m.i * 2) * 2.2)) - m.ny) * Math.min(1, rdt * 4);
          Dessin.attacher(
            _nB,
            _nA,
            0,
            0.135,
            0.012,
            dor ? 0.3 + 0.03 * Math.sin(now * 1.1 + m.i) : m.e && !ba ? 0.35 + 0.12 * Math.sin(now * 7 + m.i) : 0,
            m.ny,
            0
          );
          Dessin.ajouter(ntMk.H, _nB);
          if (m.ne > 0.05) {
            _nB.scale(_n1.set(1, m.ne, 1));
            Dessin.ajouter(ntBon, _nB);
          }
        }
      for (const b of this.B)
        if (see(b.p)) {
          const s = b.s * (0.25 + 0.75 * Math.cbrt(Math.max(0, b.k)));
          Dessin.repereEn(
            b.p,
            b.f,
            R - 0.015 + b.y + 0.012 * Math.sin(now * 0.7 + b.ph),
            s,
            0.05 * Math.sin(now * 0.55 + b.ph) + b.v * 0.25,
            0.04 * Math.sin(now * 0.43 + b.ph)
          );
          Dessin.ajouter(ntGla, _zM);
        }
      /* le vent qui passe : une vague qui couche les tiges, l'une après l'autre */
      if (loin < 21) {
        const vent = (o, a) => {
            if (!o.h) {
              orages.vitesse(o.p, _n1);
              if (_n1.lengthSq() < 1e-9) _n1.copy(Sphere.capAuHasard(o.p));
              o.h = _n1.addScaledVector(o.p, -o.p.dot(_n1)).normalize().clone();
              o.x = o.p.dot(this.dv || (this.dv = o.h.clone())) * 70;
            }
            const v = Math.sin(o.x - now * 2.1);
            return leVent * a * (0.35 + v * v * v + 0.12 * Math.sin(now * 5 + o.x * 9));
          },
          s = ecosysteme.si,
          f = ecosysteme.f;
        if (this.cb && see(this.cb))
          for (const o of this.F) {
            const x = f + o.d;
            let k = 0;
            if (o.k === 'c') {
              k = s === 0 ? clamp((x - 0.4) / 0.25, 0, 1) : s === 1 ? 1 - clamp((x - 0.75) / 0.25, 0, 1) : 0;
              _nK.set(o.c);
            } else {
              k = s === 0 ? clamp((x - 0.1) / 0.5, 0, 1) : s === 1 ? 1 : s === 2 ? 1 - clamp((x - 0.5) / 0.4, 0, 1) : 0;
              _nK.set('#a4cc5a').lerp(_nL.set('#f0c850'), s === 0 ? 0 : s === 1 ? clamp(x / 0.5, 0, 1) : 1);
            }
            if (k < 0.03) continue;
            const w = vent(o, 0.34);
            Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.003, o.s * k, w);
            Dessin.ajouter(o.k === 'c' ? ntCoq : ntBle, _zM, _nK);
          }
        if (this.cl && see(this.cl))
          for (const o of this.L) {
            const x = f + o.d,
              k = s === 1 ? clamp(x / 0.15, 0, 1) : s === 0 ? clamp((x - 0.7) / 0.3, 0, 1) * 0.5 : s === 2 ? 1 - clamp(x / 0.4, 0, 1) : 0,
              w = vent(o, 0.22);
            _nK.set('#b4bc9c').lerp(_nL.set(o.c), k);
            Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.003, o.s * (0.75 + 0.25 * k), w);
            Dessin.ajouter(ntLav, _zM, _nK);
          }
      }
      const D = this.D;
      if (D && loin < 22 && see(D.c)) {
        if (D.k > 0.02)
          for (const o of D.F) {
            const k = clamp(D.k * 1.5 - o.d, 0, 1);
            if (k < 0.03 || !see(o.p)) continue;
            const w = 0.12 * leVent * Math.sin(now * 2 + o.d * 20);
            Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.001, o.s * k, w, w * 0.6);
            Dessin.ajouter(ntDes, _zM, _nK.set(o.c));
          }
        for (const o of this.V)
          if (see(o.p)) {
            const s = o.sb > 0 ? 0.11 * Math.sin(Math.PI * clamp(o.sb / 0.7, 0, 1)) * Math.min(1, o.v * 80) : 0;
            Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) + 0.05 * o.s + s, o.s, o.r);
            Dessin.ajouter(ntVir, _zM);
          }
      }
    }
    for (const m of ntAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      S = this.S,
      s = ecosysteme.si,
      f = ecosysteme.f;
    if (S) {
      at(
        'sourcechaude',
        S,
        s === 3
          ? 'La source chaude fume dans la neige'
          : 'La source chaude. Chaque couleur est un peuple de microbes, rangé par température',
        S.c
      );
      if (S.g)
        at(
          'geyser',
          S,
          S.st === 'jaillit' ? 'Le geyser jaillit' : S.st === 'gronde' ? 'Ça gronde, là-dessous' : 'Le geyser se remplit. Il reviendra',
          S.g
        );
      for (const m of this.K)
        at(
          'macaque',
          m,
          m.st === 'bain'
            ? m.ne > 0.5
              ? 'Le macaque a de la neige sur la tête et de l’eau chaude jusqu’au cou'
              : 'Un macaque prend son bain, les yeux fermés'
            : m.st === 'va'
              ? 'Un macaque va à la source'
              : m.moving
                ? 'Un macaque des neiges fait le tour du bassin'
                : m.e
                  ? 'Le macaque s’épouille, avec méthode'
                  : 'Un macaque des neiges, assis au bord de la vapeur'
        );
    }
    for (const t of this.T)
      at(
        t.k,
        t,
        t.k === 'saule'
          ? s === 3
            ? 'Le saule, l’hiver : une fontaine arrêtée'
            : s === 2
              ? 'Le saule donne ses feuilles au ruisseau'
              : 'Le saule trempe ses cheveux'
          : t.k === 'bouleau'
            ? s === 3
              ? 'Les bouleaux, l’hiver : du blanc sur du blanc'
              : s === 2
                ? 'Les bouleaux ont mis de l’or'
                : 'Le bouleau, son écorce tournée comme une page'
            : s === 0 && f > 0.15 && f < 0.85
              ? 'Le cerisier sauvage est en fleurs. Cela dure une semaine'
              : s === 2
                ? 'Le cerisier rougit avant les autres'
                : s === 3
                  ? 'Le cerisier attend'
                  : 'Le cerisier sauvage. Les merles ont tout mangé'
      );
    for (const b of this.B)
      at(
        'iceberg',
        b,
        b.t < 5
          ? 'Un morceau de banquise vient de tomber à la mer'
          : b.k > 0.4
            ? 'L’iceberg. Le plus gros est dessous'
            : 'L’iceberg n’est plus qu’un glaçon. Il rend son eau, vieille de mille ans'
      );
    if (this.F.length && (s === 1 || (s === 0 && f > 0.5)))
      at('coquelicot', this.F[0], 'Des coquelicots dans le blé sauvage. On voit passer le vent', this.cb);
    if (this.L.length && s < 3)
      at(
        'lavande',
        this.L[0],
        s === 1 ? 'La lavande est en fleur. On l’entend : ce sont les abeilles' : 'La lavande, en boule grise, garde son parfum',
        this.cl
      );
    const D = this.D;
    if (D && D.k > 0.4)
      for (let i = 0; i < 4; i++)
        if (D.F[i * 5]) at('fleurdesert', D.F[i * 5], 'Le désert est en fleurs. Ces graines attendaient depuis des années');
    for (const o of this.V)
      at('virevoltant', o, o.v > 0.003 ? 'Un virevoltant roule et sème ses graines' : 'Un virevoltant attend le vent');
  }

  toucher(p) {
    const S = this.S;
    if (S && S.g && Sphere.distance(S.g, p) < 0.025 && S.st === 'calme') S.t = 0;
    for (const m of this.K) if (Sphere.distance(m.p, p) < 0.012 && m.st === 'bain') m.t = 0;
    for (const t of this.T)
      if (Sphere.distance(t.p, p) < 0.02) {
        const c = NTA[t.k].c[ecosysteme.si === 0 ? 0 : ecosysteme.si === 1 ? 1 : 2];
        if (ecosysteme.si < 3)
          for (let i = 0; i < 9; i++)
            lancerParticule(
              0,
              _n1.copy(t.p).multiplyScalar(Planete.rayonDuSol(t.p) + rnd(0.25, 0.5) * t.s),
              t.p,
              0.2,
              -0.08,
              3,
              0.018,
              c,
              0
            );
      }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => p && L.push({ k, p, d, w }),
      S = this.S,
      s = ecosysteme.si;
    if (S) {
      a('geyser', S.g, 13.7, S.st === 'jaillit' ? 26 : S.st === 'gronde' ? 22 : 5);
      if (this.K[0]) a('macaque', (this.K.find(m => m.st === 'bain') || this.K[0]).p, 12.8, s === 3 ? 18 : 6);
    }
    a('cerisier', this.ce, 13.6, s === 0 && ecosysteme.f > 0.25 && ecosysteme.f < 0.8 ? 24 : 3);
    const bo = this.T.find(t => t.k === 'bouleau'),
      sa = this.T.find(t => t.k === 'saule');
    a('bouleau', bo && bo.p, 13.6, s === 2 ? 18 : 3);
    a('saule', sa && sa.p, 13.3, s === 3 ? 2 : 7);
    a('coquelicot', s === 1 || (s === 0 && ecosysteme.f > 0.6) ? this.cb : null, 13.1, 16);
    a('lavande', s === 1 ? this.cl : null, 13.1, 12);
    if (this.B[0]) a('iceberg', this.B[0].p, 14.2, this.B[0].t < 12 ? 22 : 8);
    if (this.D && this.D.k > 0.5) a('fleurdesert', this.D.c, 13.6, 24);
  }

  encombrer(O, vc, cv) {
    if (!this.on) return;
    for (const t of this.T) if (t.p.dot(vc) > cv) O.push({ p: t.p, r: t.k === 'saule' ? 0.006 : 0.004, k: 'c', o: t });
    const S = this.S;
    if (S && S.c.dot(vc) > cv) {
      O.push({ p: S.c, r: 0.043, k: 'eauchaude', o: S });
      if (S.g) O.push({ p: S.g, r: 0.016, k: 'c', o: S });
    }
  }

  compterVies(a) {
    if (this.K[0]) a('macaque', this.K[0].p, 9, this.K[0]);
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  annee(k, p) {
    if (this.an[k] === ecosysteme.year) return;
    this.an[k] = ecosysteme.year;
    this.noter(k, p);
  }

  champ(q) {
    return this.on && [this.c, this.cb, this.cl, this.ce].some(c => c && Sphere.distance(c, q) < 0.1);
  }

  vivreSource(dt) {
    const S = this.S;
    if (!S) return;
    const pr = Regard.estAutour(S.c, 0.25);
    if (S.g) {
      S.t -= dt;
      if (S.st === 'calme') {
        S.k = Math.max(0, S.k - dt * 0.8);
        if (S.t <= 0) {
          S.st = 'gronde';
          S.t = 5;
          this.noter('geysergronde', S.g);
          Sons.bruit('geyser', S.g);
        }
      } else if (S.st === 'gronde') {
        S.k = 0.07 + 0.06 * Math.max(0, Math.sin(S.t * 7));
        if (S.t <= 0) {
          S.st = 'jaillit';
          S.t = rnd(8, 12);
          S.t0 = S.t;
          this.noter('geyser', S.g);
          Sons.bruit('geyser', S.g);
        }
      } else {
        const u = 1 - S.t / S.t0;
        S.k += (clamp(Math.min(u * 8, (1 - u) * 3), 0, 1) * (0.9 + 0.1 * Math.sin(S.t * 9)) - S.k) * Math.min(1, dt * 6);
        if (pr && Math.random() < dt * 26 * S.k)
          lancerParticule(
            2,
            _n1.copy(S.g).multiplyScalar(Planete.rayonDuSol(S.g) + 0.3 + 0.8 * S.k),
            S.g,
            0.3,
            0.35,
            1.5,
            0.035,
            pick(['#ffffff', '#cdeefb', '#a8dcf4']),
            1.5
          );
        if (S.t <= 0) {
          S.st = 'calme';
          S.t = rnd(30, 52);
        }
      }
    }
    /* les macaques : l'hiver, dans l'eau jusqu'au cou */
    const froid = ecosysteme.si === 3 || (ecosysteme.si === 2 && ecosysteme.f > 0.75);
    let nb = 0;
    for (const m of this.K) {
      m.t -= dt;
      m.moving = 0;
      if (m.st === 'terre') {
        if (m.tg && (Animal.allerA(m, m.tg, 0.016, dt, 4, S.ok) || m.bl > 2)) {
          m.tg = null;
          m.bl = 0;
        }
        if (S.st === 'gronde' && S.g && Sphere.distance(m.p, S.g) < 0.06 && !m.tg)
          m.tg = Sphere.decalerVers(S.g, _n1.copy(m.p).sub(S.g), 0.085);
        if (m.t <= 0) {
          m.t = rnd(6, 14);
          m.e = Math.random() < 0.45 ? 1 : 0;
          const pl = this.K.filter(o => o.st === 'bain').length;
          if ((froid && pl < NTN.mk - 1) || (!froid && Math.random() < 0.1)) {
            m.st = 'va';
            m.tg = Sphere.decaler(S.c, 0.047, m.a, new V3());
            m.bl = 0;
            m.t = 14;
          } else
            m.tg = Sphere.placeLibre(
              S.c,
              0.1,
              S.ok,
              this.K.map(o => o.p),
              0.013
            );
        }
      } else if (m.st === 'va') {
        if (Animal.allerA(m, m.tg, 0.02, dt, 5) || m.t <= 0) {
          m.st = 'saute';
          m.u = 0;
          m.p0 = m.p.clone();
          m.p1 = Sphere.decaler(S.c, 0.0225, m.a, new V3());
          m.tg = null;
        }
      } else if (m.st === 'saute' || m.st === 'sort') {
        m.u = Math.min(1, m.u + dt / 0.55);
        m.p.copy(m.p0).lerp(m.p1, m.u).normalize();
        if (m.u >= 1) {
          if (m.st === 'saute') {
            m.st = 'bain';
            m.t = froid ? rnd(40, 90) : rnd(10, 18);
            m.h.copy(S.c).sub(m.p).addScaledVector(m.p, -m.p.dot(m.h)).normalize();
            if (pr) lancerGerbe(2, m.p, ['#dff6ff'], 3, 0.3, 0.5, 0.8, 0.03, 1.5);
            this.noter('bainmacaque', m.p);
          } else {
            m.st = 'terre';
            m.t = rnd(4, 9);
          }
        }
      } else {
        nb++;
        if ((froid && Planete.pleut(m.p)) || ecosysteme.snow > 0.5) {
          m.ne = Math.min(1, (m.ne || 0) + dt * 0.05);
          if (m.ne > 0.8 && !m.nv) {
            m.nv = 1;
            this.noter('neigemacaque', m.p);
          }
        } else m.ne = Math.max(0, (m.ne || 0) - dt * 0.1);
        if (m.t <= 0) {
          m.st = 'sort';
          m.nv = 0;
          m.ne = 0;
          m.u = 0;
          m.p0 = m.p.clone();
          m.p1 = Sphere.decaler(S.c, 0.05, m.a, new V3());
          m.h.copy(m.p1).sub(m.p).addScaledVector(m.p, -m.p.dot(m.h)).normalize();
        }
      }
    }
  }

  vivreGlace(dt) {
    this.bt -= dt;
    if (this.bt <= 0 && this.B.length < 3) {
      this.bt = rnd(45, 80);
      const sg = vieDesManchots.C ? Math.sign(vieDesManchots.C.home.y) : Math.random() < 0.5 ? 1 : -1;
      for (let i = 0; i < 260; i++) {
        const y = sg * rnd(0.6, 0.93),
          a = rnd(0, TAU),
          r = Math.sqrt(1 - y * y),
          q = _n1.set(Math.cos(a) * r, y, Math.sin(a) * r);
        if (Planete.altitude(q) > -0.045 || Planete.estGelee(q) || Planete.estPolaire(q)) continue;
        _n2
          .set(0, sg, 0)
          .addScaledVector(q, -sg * q.y)
          .normalize();
        if (!Planete.estPolaire(_n3.copy(q).addScaledVector(_n2, 0.07).normalize())) continue;
        const p = q.clone(),
          h = _n2.negate().clone();
        this.B.push({ p, h, f: Sphere.capAuHasard(p), k: 1, y: 0.25, v: 0, t: 0, s: rnd(0.75, 1.15), ph: rnd(0, 9), i: i & 7 });
        Sons.bruit('glace', p);
        lancerGerbe(2, p, ['#ffffff', '#dff6ff'], 12, 0.7, 0.9, 1.4, 0.06, 1.6);
        this.noter('icebergnait', p);
        break;
      }
    }
    for (const b of this.B) {
      b.t += dt;
      b.v += (-b.y * 5 - b.v * 1.1) * dt;
      b.y += b.v * dt;
      if (b.t > 4) {
        b.k -= dt / 150;
        const ok = q => Planete.altitude(q) < -0.035 && !Planete.estPolaire(q);
        _n1.copy(b.p).addScaledVector(b.h, 0.045).normalize();
        if (ok(_n1)) b.p.addScaledVector(b.h, dt * 0.0042).normalize();
        else {
          _n2.crossVectors(b.p, b.h);
          b.h.addScaledVector(_n2, dt * (b.i & 1 ? 1 : -1));
        }
        b.h.addScaledVector(b.p, -b.p.dot(b.h)).normalize();
        if (Regard.estAutour(b.p, 0.3) && Math.random() < dt * 1.2) {
          const q = Sphere.decaler(b.p, 0.02 * b.k, rnd(0, 6), _n1);
          lancerParticule(2, _n2.copy(q).multiplyScalar(R + 0.1 * b.k), q, 0.03, -0.05, 1, 0.018, '#bfeaff', 0.8);
        }
        if (b.k < 0.14 && !b.fin) {
          b.fin = 1;
          this.noter('icebergfond', b.p);
        }
      }
    }
    this.B = this.B.filter(b => b.k > 0.05);
  }

  vivreSable(dt) {
    const D = this.D;
    if (!D) return;
    const pl = Planete.pleut(D.c);
    if (pl) D.on = 90;
    D.on = Math.max(0, D.on - dt);
    const veut = (D.on > 0 && !pl) || (ecosysteme.si === 0 && ecosysteme.f > 0.3 && ecosysteme.f < 0.85) ? 1 : 0;
    D.k = clamp(D.k + (veut ? dt / 14 : -dt / 22), 0, 1);
    if (D.k > 0.7 && !D.vu) {
      D.vu = 1;
      this.noter('desertfleurit', D.c);
    }
    if (D.k < 0.05) D.vu = 0;
    for (const o of this.V) {
      const g = Math.max(0, Math.sin(heureDuMonde * 0.23 + o.ph)) * (0.5 + leVent),
        but = g * 0.02;
      o.v += (but - o.v) * Math.min(1, dt * 0.8);
      if (o.v < 0.0015) continue;
      orages.vitesse(o.p, _n1);
      if (_n1.lengthSq() > 1e-9) {
        _n1.addScaledVector(o.p, -o.p.dot(_n1)).normalize();
        o.h.lerp(_n1, Math.min(1, dt * 0.5));
      }
      _n2.copy(o.p).addScaledVector(o.h, 0.02).normalize();
      if (!Planete.estDesert(_n2) || Planete.altitude(_n2) < NIVEAU_DES_TERRES) {
        _n1.copy(D.c).sub(o.p);
        o.h.lerp(_n1.normalize(), Math.min(1, dt * 3));
      }
      o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
      _n2
        .copy(o.p)
        .addScaledVector(o.h, o.v * dt)
        .normalize();
      if (Planete.altitude(_n2) > NIVEAU_DES_TERRES) o.p.copy(_n2);
      o.r += (o.v * dt * 10) / (0.06 * o.s);
      o.u -= dt;
      if (o.u <= 0) {
        o.u = rnd(1, 2.6);
        o.sb = 0.7;
      }
      if (o.sb > 0) {
        o.sb -= dt * 1.2;
      }
      if (o.v > 0.014 && !o.vu) {
        o.vu = 1;
        this.noter('virevoltant', o.p);
      }
    }
  }

  tomber(dt) {
    for (const t of this.T) {
      if (!Regard.estAutour(t.p, 0.22)) continue;
      const fl = t.k === 'cerisier' && ecosysteme.si === 0 && ecosysteme.f > 0.3 && ecosysteme.f < 0.9,
        au = ecosysteme.si === 2 && ecosysteme.f > 0.3 && ecosysteme.f < 0.94;
      if (!fl && !au) continue;
      if (Math.random() < dt * (fl ? 3.4 : 1.1) * (0.5 + leVent)) {
        const q = t.e && Math.random() < 0.4 ? _n1.copy(t.e) : Sphere.decaler(t.p, rnd(0.002, 0.017), rnd(0, 6), _n1);
        lancerParticule(
          0,
          _n2.copy(q).multiplyScalar(Planete.rayonDuSol(q) + rnd(0.25, 0.5) * t.s),
          q,
          0.1 * leVent,
          -0.09,
          3.6,
          0.017,
          fl ? pick(['#ffd6e6', '#ffc0d8', '#ffffff']) : NTA[t.k].c[2],
          0
        );
        if (fl) this.annee('petales', t.p);
        else if (t.k === 'saule' && t.e) this.annee('sauleeau', t.e);
        else if (t.k === 'bouleau') this.annee('feuillesor', t.p);
      }
    }
  }
}
const natureDesPays = new NatureDesPays();
const _nA = new THREE.Matrix4(),
  _nB = new THREE.Matrix4(),
  _n1 = new V3(),
  _n2 = new V3(),
  _n3 = new V3(),
  _nK = new THREE.Color(),
  _nL = new THREE.Color();
const ntSec = q =>
    Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 &&
    Planete.altitude(q) < 0.15 &&
    !Planete.estPolaire(q) &&
    !Planete.estDesert(q) &&
    !Planete.estMouille(q, 0.012) &&
    !(relief.on && Planete.estTropRaide(q)),
  ntSeul = (q, a = 0.19) =>
    [jungle, bushAustralien, toundra, mangrove, grandEte].every(X => !X.c || Sphere.distance(X.c, q) > a) &&
    !(biomes.des && Sphere.distance(biomes.des.p, q) < a),
  ntPlat = (q, r) => {
    const h = Planete.altitude(q);
    for (let i = 0; i < 8; i++) if (Math.abs(Planete.altitude(Sphere.decaler(q, r, i * 0.785, _n1)) - h) > 0.012) return false;
    return true;
  },
  ntNu = (q, a) => !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < a) && !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < a);

/* ---------- les arbres : le bois d'un côté, le feuillage de l'autre, teinté par la saison ---------- */
const ntFe = (x, y, z, r, sy, i) => [Forme.sphere(r, 8, 6), ['#ffffff', '#ececec', '#dcdcdc'][i % 3], Forme.place(x, y, z, 1, sy, 1)];
const NTA = {
  saule: {
    b: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(0.015, 0.2, 0), 0.042, 0.03, '#7d6448'),
        Forme.branche(Forme.point(0.015, 0.19, 0), Forme.point(-0.005, 0.36, 0.01), 0.031, 0.02, '#86694c'),
        ...[0, 1, 2, 3, 4].map(i => {
          const a = i * 1.257;
          return Forme.branche(
            Forme.point(0.004, 0.3, 0.005),
            Forme.point(Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12),
            0.014,
            0.006,
            '#86694c'
          );
        }),
        ...Array.from({ length: 10 }, (_, i) => {
          const a = i * 0.628 + 0.2;
          return Forme.branche(
            Forme.point(Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12),
            Forme.point(Math.cos(a) * 0.16, 0.2 + 0.03 * (i % 3), Math.sin(a) * 0.16),
            0.003,
            0.0015,
            '#a08a5a'
          );
        })
      ]),
      NTN.sa,
      0.009
    ),
    f: Forme.enNombreAvecContour(
      Forme.assembler([
        ntFe(0, 0.44, 0, 0.165, 0.62, 0),
        ntFe(0.1, 0.41, 0.06, 0.11, 0.7, 1),
        ntFe(-0.1, 0.41, -0.05, 0.115, 0.7, 2),
        ntFe(0.02, 0.4, -0.11, 0.11, 0.7, 0),
        ntFe(-0.03, 0.4, 0.11, 0.11, 0.7, 1),
        ...Array.from({ length: 34 }, (_, i) => {
          const a = i * 2.4,
            r = i % 3 ? 0.185 + 0.012 * (i % 2) : 0.12,
            h = 0.115 + 0.032 * (i % 5);
          return [
            Forme.sphere(0.028, 6, 5),
            ['#ffffff', '#ececec', '#dadada'][i % 3],
            Forme.place(Math.cos(a) * r, 0.4 - h * 0.72, Math.sin(a) * r, 1, h / 0.028, 0.7, 0, -a + Math.PI / 2)
          ];
        })
      ]),
      NTN.sa,
      0.009
    ),
    c: ['#d2e07a', '#84b04e', '#eccb50'],
    s: [1.1, 1.45]
  },
  bouleau: {
    b: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(0.012, 0.3, 0), 0.021, 0.016, '#f2efe8'),
        Forme.branche(Forme.point(0.012, 0.29, 0), Forme.point(-0.004, 0.56, 0.008), 0.016, 0.007, '#f7f5ef'),
        ...Array.from({ length: 9 }, (_, i) => [
          Forme.boite(0.014, 0.006, 0.012),
          '#2e2a28',
          Forme.place(0.004 + Math.sin(i * 2.4) * 0.013, 0.05 + i * 0.048, Math.cos(i * 2.4) * 0.013, 1, 1, 1, 0, -i * 2.4)
        ]),
        ...Array.from({ length: 7 }, (_, i) => {
          const a = i * 2.1,
            y = 0.26 + i * 0.04;
          return Forme.branche(
            Forme.point(0.006, y, 0.002),
            Forme.point(Math.cos(a) * 0.085, y + 0.07, Math.sin(a) * 0.085),
            0.005,
            0.002,
            '#8a7a70'
          );
        })
      ]),
      NTN.bo,
      0.007
    ),
    f: Forme.enNombreAvecContour(
      Forme.assembler([
        ntFe(0.01, 0.6, 0.005, 0.062, 1.3, 0),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = i * 2.1;
          return ntFe(Math.cos(a) * 0.07, 0.33 + i * 0.034, Math.sin(a) * 0.07, 0.058, 0.95, i);
        })
      ]),
      NTN.bo,
      0.008
    ),
    c: ['#cfe884', '#8cc45a', '#ffcf3a'],
    s: [1.05, 1.45]
  },
  cerisier: {
    b: Forme.enNombreAvecContour(
      Forme.assembler([
        Forme.branche(Forme.point(0, 0, 0), Forme.point(-0.01, 0.14, 0.005), 0.032, 0.024, '#6b4a42'),
        ...[0, 1, 2, 3].map(i => {
          const a = i * 1.57 + 0.4;
          return Forme.branche(
            Forme.point(-0.01, 0.13, 0.005),
            Forme.point(Math.cos(a) * 0.12, 0.29 + 0.03 * (i % 2), Math.sin(a) * 0.12),
            0.017,
            0.008,
            '#74524a'
          );
        }),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = i * 0.785;
          return Forme.branche(
            Forme.point(Math.cos(a) * 0.085, 0.25, Math.sin(a) * 0.085),
            Forme.point(Math.cos(a + 0.3) * 0.16, 0.35, Math.sin(a + 0.3) * 0.16),
            0.006,
            0.002,
            '#74524a'
          );
        })
      ]),
      NTN.ce + 4,
      0.008
    ),
    f: Forme.enNombreAvecContour(
      Forme.assembler([
        ntFe(0, 0.38, 0, 0.11, 0.75, 0),
        ...Array.from({ length: 6 }, (_, i) => {
          const a = i * 1.047;
          return ntFe(Math.cos(a) * 0.125, 0.325 + 0.02 * (i % 2), Math.sin(a) * 0.125, 0.085, 0.78, i);
        }),
        ...Array.from({ length: 3 }, (_, i) => ntFe(Math.cos(i * 2.1 + 0.5) * 0.06, 0.43, Math.sin(i * 2.1 + 0.5) * 0.06, 0.07, 0.8, i))
      ]),
      NTN.ce + 4,
      0.009
    ),
    c: ['#ffc2dc', '#74b04e', '#d8532e'],
    s: [1.05, 1.4]
  }
};
/* la feuille de saison : sa couleur, et combien il en reste */
function ntFeuil(k, d, out) {
  const c = NTA[k].c,
    x = ecosysteme.f + d,
    s = ecosysteme.si;
  let n = 1;
  if (s === 0) {
    n = clamp((x - 0.08) / 0.22, 0, 1);
    out.set(c[0]);
    if (k === 'cerisier') out.lerp(_nL.set(c[1]), clamp((x - 0.74) / 0.2, 0, 1));
    else out.lerp(_nL.set(c[1]), clamp((x - 0.5) / 0.5, 0, 1) * 0.6);
  } else if (s === 1) {
    out.set(k === 'cerisier' ? c[1] : c[0]).lerp(_nL.set(c[1]), k === 'cerisier' ? 1 : clamp(0.6 + x, 0, 1));
  } else if (s === 2) {
    out.set(c[1]).lerp(_nL.set(c[2]), clamp(x / 0.4, 0, 1));
    n = 1 - clamp((x - 0.68) / 0.28, 0, 1);
  } else n = 0;
  return n;
}

/* ---------- la source chaude ---------- */
const ntVas = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.4, 0.48, 0.05, 20), '#e8dcc4', Forme.place(0, 0.005, 0)],
    [Forme.cylindre(0.34, 0.4, 0.03, 18), '#f0e6d2', Forme.place(0.02, 0.035, 0.01)],
    ...Array.from({ length: 11 }, (_, i) => {
      const a = i * 0.571;
      return [
        Forme.sphere(0.055, 7, 5),
        i % 3 ? '#b8ac98' : '#9a9080',
        Forme.place(Math.cos(a) * 0.37, 0.045, Math.sin(a) * 0.37, 1.1 + 0.3 * (i % 2), 0.75, 1)
      ];
    })
  ]),
  1,
  0.009
);
const ntEau = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.325, 0.325, 0.004, 26), '#f08a34', Forme.place(0.01, 0.052, 0)],
    [Forme.cylindre(0.285, 0.285, 0.004, 26), '#f2cf4a', Forme.place(0.01, 0.0545, 0)],
    [Forme.cylindre(0.235, 0.235, 0.004, 24), '#5fc48a', Forme.place(0.01, 0.057, 0)],
    [Forme.cylindre(0.18, 0.18, 0.004, 22), '#2fa8d8', Forme.place(0.01, 0.0595, 0)],
    [Forme.cylindre(0.095, 0.095, 0.004, 18), '#1b6fc0', Forme.place(0.01, 0.062, 0)]
  ]),
  1,
  Forme.matiere(1)
);
const ntCon = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.055, 0.16, 0.09, 11), '#e8dcc4', Forme.place(0, 0.035, 0)],
    [Forme.cylindre(0.04, 0.056, 0.025, 10), '#f4ead8', Forme.place(0, 0.09, 0)],
    [Forme.cylindre(0.03, 0.03, 0.004, 9), '#3a8fc0', Forme.place(0, 0.102, 0)],
    [Forme.sphere(0.05, 6, 4), '#d8b888', Forme.place(0.11, 0.012, 0.05, 1.3, 0.3, 1)],
    [Forme.sphere(0.045, 6, 4), '#e0a868', Forme.place(-0.09, 0.012, -0.08, 1.4, 0.3, 1)]
  ]),
  1,
  0.008
);
const ntJet = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.055, 0.018, 1, 9), '#ffffff', Forme.place(0, 0.5, 0)],
      [Forme.sphere(0.085, 9, 7), '#ffffff', Forme.place(0, 1, 0, 1, 1.1, 1)],
      [Forme.sphere(0.06, 8, 6), '#ffffff', Forme.place(0.045, 0.9, 0.02)],
      [Forme.sphere(0.055, 8, 6), '#ffffff', Forme.place(-0.045, 0.86, -0.02)]
    ]),
    1,
    new THREE.MeshBasicMaterial({ color: '#eaf8ff', transparent: true, opacity: 0.72, depthWrite: false })
  ),
  ntVap = Forme.enNombre(
    new THREE.SphereGeometry(1, 9, 7),
    16,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.17, depthWrite: false })
  );
/* les macaques des sources */
const NTF = '#a8947c',
  ntMk = {
    y: 0.1,
    hy: 0.045,
    hz: 0.075,
    lx: 0.026,
    ly: 0.03,
    lf: 0.05,
    lb: -0.05,
    f: 13,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.056, 9, 7), NTF, Forme.place(0, 0, -0.005, 0.9, 0.95, 1.45)],
        [Forme.sphere(0.012, 6, 5), NTF, Forme.place(0, 0.02, -0.085)]
      ]),
      NTN.mk,
      0.006
    ),
    H: null,
    P: Forme.enNombreAvecContour(jgPa(0.0125, 0.078, NTF, '#5a4038'), NTN.mk * 4, 0.005)
  };
ntMk.H = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.042, 10, 8), '#b8a48a', Forme.place(0, 0.012, 0, 1.08, 1, 0.92)],
    [Forme.sphere(0.029, 9, 7), '#e0705c', Forme.place(0, 0.006, 0.019, 0.92, 1.05, 0.75)],
    [Forme.sphere(0.0155, 7, 5), '#ec8a74', Forme.place(0, -0.007, 0.0375, 1.1, 0.8, 0.8)],
    ...[1, -1].map(k => [Forme.sphere(0.011, 6, 5), '#d8806c', Forme.place(k * 0.043, 0.012, -0.002, 0.5, 1, 0.9)]),
    ...Forme.oeil(0.0115, 0.014, 0.039, 0.0046)
  ]),
  NTN.mk,
  0.005
);
const ntMkS = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.056, 9, 7), NTF, Forme.place(0, 0.055, -0.004, 0.92, 1.2, 0.9)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.026, 7, 5), NTF, Forme.place(k * 0.034, 0.02, 0.026, 0.8, 0.8, 1.5)],
        [Forme.cylindre(0.0105, 0.012, 0.075, 6), NTF, Forme.place(k * 0.046, 0.058, 0.026, 1, 1, 1, -0.55, 0, k * 0.12)],
        [Forme.sphere(0.012, 6, 5), '#5a4038', Forme.place(k * 0.038, 0.028, 0.052, 0.8, 0.7, 1.2)]
      ])
    ]),
    NTN.mk,
    0.006
  ),
  ntBon = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 8, 5), '#ffffff', Forme.place(0, 0.045, -0.004, 1.05, 0.5, 0.95)],
      [Forme.sphere(0.018, 6, 4), '#ffffff', Forme.place(0.012, 0.055, 0.002, 1, 0.6, 1)]
    ]),
    NTN.mk,
    0.003
  );

/* ---------- la glace, les champs, le désert ---------- */
const ntGla = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cone(0.3, 0.5, 6), '#f4fbff', Forme.place(-0.06, 0.16, 0, 1.1, 1, 0.85)],
    [Forme.cone(0.2, 0.36, 5), '#e2f3fc', Forme.place(0.18, 0.1, 0.06, 1, 1, 0.9)],
    [Forme.cone(0.15, 0.3, 5), '#ffffff', Forme.place(-0.24, 0.07, 0.1)],
    [Forme.boite(0.55, 0.1, 0.4), '#d4ecf8', Forme.place(0.02, -0.02, 0, 1, 1, 1, 0, 0.3)],
    [Forme.cone(0.4, 0.55, 7), '#8fd0ec', Forme.place(0, -0.31, 0, 1, 1, 0.85, Math.PI)],
    [Forme.boite(0.012, 0.3, 0.02), '#9adcf2', Forme.place(0.03, 0.14, 0.2, 1, 1, 1, 0.5)]
  ]),
  3,
  0.01
);
const ntCoq = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0014, 0.0022, 0.062, 4), '#7a9a44', Forme.place(0, 0.031, 0)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0145, 6, 4),
        i % 2 ? '#ffffff' : '#ececec',
        Forme.place(Math.cos(i * 1.57) * 0.009, 0.066, Math.sin(i * 1.57) * 0.009, 1, 0.5, 0.95, 0, -i * 1.57, 0.6)
      ]),
      [Forme.sphere(0.0052, 5, 4), '#1c1a22', Forme.place(0, 0.066, 0)]
    ]),
    NTN.co,
    0.002
  ),
  ntBle = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2].flatMap(i => {
        const x = (i - 1) * 0.009,
          z = (i % 2) * 0.008,
          h = 0.075 + 0.008 * i;
        return [
          [Forme.cylindre(0.0012, 0.0018, h, 3), '#e8e0b8', Forme.place(x, h / 2, z)],
          [Forme.sphere(0.0058, 5, 4), '#ffffff', Forme.place(x, h + 0.008, z, 0.8, 2.3, 0.8)]
        ];
      })
    ),
    NTN.bl,
    0.0016
  );
const ntLav = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 7, 5), '#8fa87a', Forme.place(0, 0.014, 0, 1.15, 0.7, 1.15)],
    ...Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4,
        r = 0.007 + 0.0026 * i;
      return [
        Forme.sphere(0.0062, 5, 4),
        '#ffffff',
        Forme.place(Math.cos(a) * r, 0.062 + 0.004 * (i % 3), Math.sin(a) * r, 0.85, 2.3, 0.85)
      ];
    }),
    ...Array.from({ length: 5 }, (_, i) => {
      const a = i * 1.257;
      return [Forme.cylindre(0.001, 0.0014, 0.045, 3), '#8fa87a', Forme.place(Math.cos(a) * 0.016, 0.038, Math.sin(a) * 0.016)];
    })
  ]),
  NTN.la,
  0.0022
);
const ntDes = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0014, 0.002, 0.03, 3), '#8a9a4a', Forme.place(0, 0.015, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.0098, 6, 4),
        '#ffffff',
        Forme.place(Math.cos(i * 1.257) * 0.0105, 0.032, Math.sin(i * 1.257) * 0.0105, 1, 0.35, 0.62, 0, -i * 1.257, 0.3)
      ]),
      [Forme.sphere(0.0052, 5, 4), '#ffd23e', Forme.place(0, 0.034, 0)],
      [Forme.sphere(0.013, 6, 4), '#7f9a4c', Forme.place(0.012, 0.003, 0.006, 1.3, 0.3, 0.8)]
    ]),
    NTN.de,
    0.002
  ),
  ntVir = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 2.4,
          y = 1 - (i + 0.5) / 8,
          r = Math.sqrt(1 - y * y),
          n = Forme.point(Math.cos(a) * r, y, Math.sin(a) * r),
          t = Forme.point(-n.z, 0.3, n.x).normalize();
        return Forme.branche(
          n.clone().multiplyScalar(0.05).addScaledVector(t, -0.04),
          n.clone().multiplyScalar(0.05).addScaledVector(t, 0.04),
          0.0035,
          0.002,
          i % 2 ? '#b8935a' : '#9a7844'
        );
      })
    ),
    NTN.vi,
    0.002
  );
const ntAll = [
  ...Object.values(NTA).flatMap(A => [A.b, A.f]),
  ntVas,
  ntEau,
  ntCon,
  ntJet,
  ntVap,
  ntMk.C,
  ntMk.H,
  ntMk.P,
  ntMkS,
  ntBon,
  ntGla,
  ntCoq,
  ntBle,
  ntLav,
  ntDes,
  ntVir
];

/* ---------- chacun sa place ---------- */

/* ---------- la source : elle gronde, elle jaillit, elle se tait ---------- */

/* ---------- l'iceberg : la glace craque, dérive, et redevient la mer ---------- */

/* ---------- le désert : il dormait ---------- */

/* ---------- les feuilles et les pétales ---------- */

/* ---------- le dessin ---------- */

const _nO = new THREE.Matrix4();

/* ---------- la légende ---------- */

natureDesPays.brancher();
