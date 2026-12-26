/* ================= v95 : les fils du monde =================
   Ce qui relie les régions : des guêpiers entre le bush et la jungle, la poussière du désert qui nourrit la forêt, une noix de coco qui traverse la mer, un saumon que l'ours porte aux arbres.
   De très loin, ces voyages se dessinent en fils de lumière. */
const LNN = SUR_TELEPHONE ? { gu: 5, po: 16, or: 14, fg: 12 } : { gu: 9, po: 30, or: 28, fg: 24 },
  LNV = () => ({
    on: 0,
    st: {},
    c: null,
    B: null,
    D: { st: 'attend', t: 40, x: 0, F: [], k: 0 },
    C: null,
    O: [],
    M: [],
    L: [],
    vt: 0,
    vk: 0
  });
class FilsDuMonde extends Systeme {
  constructor() {
    super('LN');
    Object.assign(this, LNV());
  }

  recommencer() {
    Object.assign(this, LNV());
    for (const m of lnAll) m.count = 0;
    for (const l of lnFils) l.visible = false;
    if (!petitsMondesDeNuit.on && !cercleDeVie.on) return;
    this.on = 1;
    this.c = jungle.c || bushAustralien.c || contemplation.vc.clone();
    if (bushAustralien.on && jungle.on) {
      const b = lnBush(),
        E = pick(b ? bushAustralien.E : jungle.E);
      this.B = {
        bush: b,
        E,
        st: 'perche',
        t: 12,
        u: 0,
        M: Array.from({ length: LNN.gu }, (_, i) => {
          const [q, y] = lnPerch(E, i, !b);
          return { i, ...ozOis(q), y, ny: 0, ch: 0 };
        })
      };
      for (const o of this.B.M) o.p.copy(lnPerch(E, o.i, !b)[0]);
      this.L.push({ k: 'guepierroute', c: '#ffb84a', a: () => bushAustralien.c, b: () => jungle.c, h: 1.5 });
    }
    if (biomes.des && jungle.on) this.L.push({ k: 'poussiere', c: '#ffd98a', a: () => biomes.des.p, b: () => jungle.c, h: 2 });
    let best = null,
      bs = -9;
    const plage = q => {
        const h = Planete.altitude(q);
        return (
          h > 0.004 &&
          h < 0.02 &&
          Math.abs(q.y) < 0.74 &&
          !Planete.estMouille(q, 0.02) &&
          !(mangrove.c && Sphere.distance(q, mangrove.c) < 0.2) &&
          !(grandEte.c && Sphere.distance(q, grandEte.c) < 0.1)
        );
      },
      bord = (q, d) => {
        for (let i = 0; i < 12; i++) {
          Sphere.decaler(q, d, (i * TAU) / 12, _l1);
          if (Planete.altitude(_l1) < -0.008) return true;
        }
        return false;
      };
    const V = [];
    for (let i = 0; i < 70 && V.length < 26; i++) {
      const q = Sphere.chercherLieu(q => plage(q), 30);
      if (q && bord(q, 0.045)) V.push(q);
    }
    for (const a of V)
      for (const b of V) {
        const w = Sphere.distance(a, b);
        if (w < 0.45 || w > 1.35) continue;
        let m = 0;
        for (let i = 1; i < 20; i++) if (Planete.altitude(lnArc(a, b, i / 20, _l1)) < -0.006) m++;
        const s = m - Math.abs(w - 0.8) * 3;
        if (m > 14 && s > bs) {
          bs = s;
          best = [a, b];
        }
      }
    if (best) {
      const [a, b] = best,
        P = [],
        ok = q =>
          Planete.altitude(q) > 0.004 &&
          Planete.altitude(q) < 0.05 &&
          !Planete.estMouille(q, 0.01) &&
          !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.035);
      for (let i = 0; i < 3; i++) {
        const q = i ? Sphere.autourDe(a, 0.06, q => ok(q) && P.every(o => Sphere.distance(o.p, q) > 0.035), 40) : a;
        if (q)
          P.push({
            p: q,
            h: _l1.copy(b).sub(q).addScaledVector(q, -q.dot(_l1)).normalize().clone(),
            k: 1,
            s: rnd(0.95, 1.2),
            ph: rnd(0, 9)
          });
      }
      this.C = { a, b, P, w: Sphere.distance(a, b), st: 'arbre', t: rnd(18, 28), u: 0, y: 0, v: 0, n: 0, pou: null };
      this.L.push({ k: 'cocovoyage', c: '#c8ff8a', a: () => a, b: () => b, h: 0.25 });
    }
    if (ruisseauxVivants.Q && ruisseauxVivants.Q.length > 8)
      this.L.push({ k: 'arbresaumon', c: '#ff9a8a', pts: ruisseauxVivants.Q.map(o => o.p || o), h: 0.12 });
    while (lnFils.length < this.L.length) lnFils.push(lnFil());
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.vivreGuepards(dt);
    this.vivrePoussins(dt);
    this.vivreNoix(dt);
    this.vivreForet(dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      const v = (k, p, a) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
      if (positionDeVue.d < 17) {
        if (this.B) v('guepier', this.B.M[0].p, 0.12);
        if (this.C) {
          v('cocotier', this.C.P[0].p, 0.12);
        }
      }
      if (positionDeVue.d > 29 && this.L.some(l => this.su(l)) && this.vk > 0.9 && !this.fd) {
        this.fd = 1;
        this.noter('filsdumonde', contemplation.vc);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of lnAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Math.cos(1),
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p),
        loin = positionDeVue.d;
      const G = this.B;
      if (G && loin < 26)
        for (const o of G.M)
          if (see(o.p)) {
            const v = o.u < 1,
              sl = !v && Horloge.soleil(o.p) < 0;
            o.ny += ((v || sl ? 0 : 1.1 * Math.sin(Dessin.parPaliers(now * 0.7 + o.ph) * 2.4)) - o.ny) * Math.min(1, rdt * 6);
            Dessin.repereEn(
              o.p,
              o.h,
              gfHaut(o, o.y),
              1.55,
              v ? 0.05 : -0.25,
              v ? 0.12 * Math.sin(now * 1.3 + o.ph) : 0,
              o.ny,
              sl ? 0.86 : 1
            );
            _lA.copy(_zM);
            Dessin.ajouter(lnGuC, _lA);
            const pl = v && Math.sin(now * 0.8 + o.i) > 0.55;
            jgVole(_lA, pl ? 0.12 : 0.85 * Math.sin(now * 15 + o.ph), !v, '#2fa8c8', 0.74);
          }
      const C = this.C;
      if (C && loin < 27) {
        for (const P of C.P)
          if (see(P.p)) {
            const w = 0.03 * leVent * Math.sin(now * 1.2 + P.ph);
            Dessin.repereEn(
              P.p,
              _l1.crossVectors(P.h, P.p).normalize(),
              Planete.rayonDuSol(P.p) - 0.008,
              P.s * Math.max(0.1, P.k) * 1.15,
              w,
              w * 0.7
            );
            Dessin.ajouter(lnPalm, _zM);
          }
        if (C.p && ['tombe', 'roule', 'flotte'].includes(C.st) && see(C.p)) {
          const f = C.st === 'flotte';
          lnDir(C.a, C.b, C.p, _l2);
          Dessin.repereEn(
            C.p,
            _l2,
            lnFlot(C.p) + (f ? 0.012 + 0.006 * Math.sin(now * 2) : 0.02) + (C.st === 'tombe' ? C.y : 0),
            1.35,
            C.st === 'roule' ? C.u * 30 : 0.3 * Math.sin(now * 1.4),
            0.3 * Math.sin(now * 1.1)
          );
          Dessin.ajouter(lnCoco, _zM);
        }
        if (C.pou && see(C.pou.p)) {
          Dessin.repereEn(
            C.pou.p,
            C.pou.h || (C.pou.h = Sphere.capAuHasard(C.pou.p)),
            Planete.rayonDuSol(C.pou.p),
            1.4 * (0.4 + 0.6 * C.pou.k)
          );
          Dessin.ajouter(lnPou, _zM);
        }
      }
      const D = this.D;
      if (D.st === 'vole' || D.st === 'tombe') {
        const a = biomes.des.p,
          b = jungle.c;
        for (let i = 0; i < LNN.po; i++) {
          const u = D.st === 'vole' ? D.x - (i / LNN.po) * 0.42 : 1,
            z = Math.sin(i * 7.3);
          if (u < 0 || (u > 1 && D.st === 'vole')) continue;
          const e = D.st === 'tombe' ? clamp(D.t / 14, 0, 1) : Math.min(1, u * 8, D.st === 'vole' ? 1 : 0);
          if (D.st === 'tombe' && i / LNN.po > e) continue;
          lnArc(a, b, u, _l1);
          lnDir(a, b, _l1, _l2);
          _l1
            .addScaledVector(_l3.crossVectors(_l1, _l2), 0.05 * z + 0.015 * Math.sin(now * 0.4 + i))
            .addScaledVector(_l2, D.st === 'tombe' ? 0.12 * Math.cos(i * 3.1) : 0)
            .normalize();
          if (!see(_l1)) continue;
          const g = 1.7 + 0.35 * Math.sin(i * 3.7 + now * 0.3);
          Dessin.repereEn(_l1, _l2, Planete.rayonDuSol(_l1) + g, 1);
          _zM.scale(_l2.set(0.24 + 0.06 * z, 0.055 + 0.02 * Math.sin(i), 0.4 + 0.1 * z).multiplyScalar(0.5 + 0.5 * e));
          Dessin.ajouter(lnPoM, _zM);
        }
      }
      if (D.st === 'fleurit' && loin < 20)
        for (const f of D.F)
          if (see(f.p)) {
            const k = Math.min(clamp((100 - D.t - f.d) / 5, 0, 1), clamp((D.t - f.d * 0.5) / 5, 0, 1));
            if (k < 0.02) continue;
            const w = 0.1 * leVent * Math.sin(now * 1.9 + f.d);
            Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.002, f.s * k * 1.3, w, w);
            Dessin.ajouter(lnOrc, _zM, _lK.set(f.c));
          }
      if (loin < 20)
        for (const o of this.O)
          for (const f of o.F)
            if (f.k > 0.02 && see(f.p)) {
              const w = 0.06 * leVent * Math.sin(now * 1.7 + f.s * 9);
              Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.003, f.s * f.k * 1.25, w, w);
              Dessin.ajouter(lnFoug, _zM);
            }
      /* les fils : ceux qu'on a déjà vus, quand on s'éloigne */
      this.vk = clamp(this.vk + (rendezVous.fil && loin > 25 && !document.body.classList.contains('dv') ? 1 : -1) * rdt * 0.8, 0, 1);
      let n = 0;
      this.L.forEach((l, i) => {
        const f = lnFils[i],
          on = this.vk > 0.01 && this.su(l);
        f.visible = on;
        if (!on) return;
        const P = f.geometry.attributes.position;
        if (l.fait !== f) {
          l.fait = f;
          l.V = [];
          for (let j = 0; j < LNK; j++) {
            const u = j / (LNK - 1);
            let q;
            if (l.pts) {
              const x = u * (l.pts.length - 1),
                g = Math.floor(x);
              q = new V3()
                .copy(l.pts[g])
                .lerp(l.pts[Math.min(l.pts.length - 1, g + 1)], x - g)
                .normalize();
            } else q = lnArc(l.a(), l.b(), u);
            const h = Planete.rayonDuSol(q) + 0.1 + l.h * Math.sin(Math.PI * u);
            l.V.push(q.clone().multiplyScalar(h));
            P.setXYZ(j, q.x * h, q.y * h, q.z * h);
          }
          P.needsUpdate = true;
          f.material.color.set(l.c);
        }
        f.material.opacity = this.vk * (0.6 + 0.15 * Math.sin(now * 1.1 + i));
        for (let k = 0; k < 4; k++) {
          const u = (now * 0.035 + k / 4) % 1,
            x = u * (LNK - 1),
            g = Math.floor(x);
          _l1.copy(l.V[g]).lerp(l.V[Math.min(LNK - 1, g + 1)], x - g);
          _lA.identity().setPosition(_l1);
          _lA.scale(_l2.setScalar(this.vk * (1.1 + 0.4 * Math.sin(Math.PI * u))));
          if (n++ < 36) Dessin.ajouter(lnPerle, _lA, _lK.set(l.c));
        }
      });
    } else for (const l of lnFils) l.visible = false;
    for (const m of lnAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      G = this.B,
      C = this.C,
      D = this.D;
    if (G)
      for (const o of G.M)
        at(
          'guepier',
          o,
          G.st === 'vol'
            ? 'Les guêpiers traversent, en se relayant devant'
            : G.st === 'rassemble'
              ? 'Les guêpiers se rassemblent. L’un d’eux connaît la route'
              : Horloge.soleil(o.p) < 0
                ? 'Les guêpiers dorment épaule contre épaule'
                : G.bush
                  ? 'Le guêpier passe l’été dans le bush. Il ira dans la jungle à l’automne'
                  : 'Le guêpier passe l’hiver dans la jungle. Il repartira au printemps'
        );
    if (C) {
      for (const P of C.P)
        at(
          'cocotier',
          P,
          P.k < 0.9 ? 'Un jeune cocotier. Sa noix est venue par la mer' : 'Un cocotier, penché vers l’eau pour y lancer ses noix'
        );
      if (C.p && C.st !== 'germe')
        at(
          'cocotier',
          C,
          {
            flotte: 'Une noix de coco traverse la mer. Elle a sa réserve d’eau douce à bord',
            roule: 'La noix roule vers la mer',
            tombe: 'Attention là-dessous'
          }[C.st]
        );
      if (C.pou) at('cocotier', C.pou, 'La noix a touché terre. Elle essaie une feuille');
    }
    if (D.st === 'fleurit') for (const f of D.F) at('orchidee', f, 'Une orchidée, nourrie par la poussière du désert');
    for (const o of this.O)
      for (const t of o.T) at('tree', { p: t.p }, 'Dans le bois de cet arbre, il y a du saumon : l’ours l’a porté jusqu’ici');
  }

  toucher(p) {
    const C = this.C;
    if (C && C.st === 'arbre' && C.P.some(P => Sphere.distance(P.p, p) < 0.03)) C.t = 0;
    const G = this.B;
    if (G && G.st === 'perche' && Sphere.distance(G.E.p, p) < 0.03) G.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const G = this.B,
      C = this.C;
    if (G) L.push({ k: 'guepier', p: G.M[0].p, d: G.st === 'vol' ? 17 : 13.8, w: G.st === 'vol' ? 26 : G.st === 'rassemble' ? 24 : 6 });
    if (C)
      L.push({ k: 'cocotier', p: C.p && C.st !== 'arbre' && C.st !== 'germe' ? C.p : C.P[0].p, d: 13.4, w: C.st === 'flotte' ? 9 : 5 });
    if (this.D.st === 'fleurit') L.push({ k: 'orchidee', p: jungle.c, d: 13.5, w: 14 });
    if (this.O[0] && this.O[0].t > 45) L.push({ k: 'arbresaumon', p: this.O[0].p, d: 13.6, w: 18 });
  }

  encombrer(O, vc, cv) {
    if (this.C) for (const P of this.C.P) if (P.p.dot(vc) > cv) O.push({ p: P.p, r: 0.007, k: 'c', o: P });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  vivreGuepards(dt) {
    const G = this.B;
    if (!G) return;
    G.t -= dt;
    const jour = Horloge.soleil(G.M[0].p) > 0.02,
      veut = lnBush();
    for (const o of G.M) {
      if (o.nx) {
        if ((o.dl -= dt) <= 0) {
          ozVol(o, o.nx[0], o.nx[1], o.nT);
          o.nx = null;
        }
      } else if (G.st !== 'vol') ozFil(o, dt, 0.12);
    }
    const po = G.M.every(o => o.u >= 1 && !o.nx);
    if (G.st === 'perche') {
      if (veut !== G.bush && jour && po) {
        G.st = 'rassemble';
        G.t = 7;
        G.M.forEach((o, i) => {
          o.dl = i * 0.3;
          const [q] = lnPerch(G.E, o.i, !G.bush);
          o.nx = [Sphere.decaler(q, 0.012, i, new V3()), 1.5 + 0.05 * (i % 3)];
        });
        this.noter('guepierpart', G.E.p);
        return;
      }
      if (jour && G.t <= 0 && po) {
        G.t = rnd(2.5, 5);
        const o = pick(G.M),
          [q, y] = lnPerch(G.E, o.i, !G.bush);
        if (o.ch) return;
        o.ch = 1;
        o.ba = [q, y];
        ozVol(o, Sphere.decaler(q, rnd(0.02, 0.04), rnd(0, 6), new V3()), y + rnd(0.05, 0.25), 0.55);
        if (Math.random() < 0.3) this.noter('guepierchasse', q);
      }
      for (const o of G.M)
        if (o.ch === 1 && o.u >= 1) {
          o.ch = 2;
          ozVol(o, o.ba[0], o.ba[1], 0.7);
        } else if (o.ch === 2 && o.u >= 1) o.ch = 0;
      if (!jour && !G.dn && po) {
        G.dn = 1;
        this.noter('guepierdort', G.E.p);
      }
      if (jour) G.dn = 0;
    } else if (G.st === 'rassemble') {
      if (G.t <= 0 && po) {
        const L = veut ? bushAustralien.E : jungle.E;
        G.a = G.M[0].p.clone();
        G.but = pick(L);
        G.b = G.but.p.clone();
        G.st = 'vol';
        G.u = 0;
        G.w = Sphere.distance(G.a, G.b);
        this.noter('guepierroute', G.a);
      }
    } else if (G.st === 'vol') {
      const v0 = G.u;
      G.u = Math.min(1, G.u + (dt * 0.045) / G.w);
      lnArc(G.a, G.b, G.u, _l1);
      lnDir(G.a, G.b, _l1, _l2);
      const X = _l3.crossVectors(_l1, _l2).normalize().clone(),
        al = Math.sin(Math.PI * clamp(G.u, 0.06, 0.94));
      for (const o of G.M) {
        const r = Math.ceil(o.i / 2),
          c = o.i % 2 ? 1 : -1;
        o.p
          .copy(_l1)
          .addScaledVector(_l2, -r * 0.0135)
          .addScaledVector(X, c * r * 0.0125 + 0.003 * Math.sin(heureDuMonde * 2 + o.i))
          .normalize();
        o.h.copy(_l2);
        o.y = 1.35 + 1.1 * al + 0.05 * Math.sin(heureDuMonde * 1.7 + o.i * 2);
        o.u = 0.5;
      }
      if (v0 < 0.5 && G.u >= 0.5) this.noter('guepiermer', _l1);
      if (G.u >= 1) {
        G.E = G.but;
        G.bush = bushAustralien.E.includes(G.E);
        G.st = 'perche';
        G.t = 8;
        G.M.forEach((o, i) => {
          o.dl = i * 0.35;
          o.u = 1;
          o.ch = 0;
          o.nT = 1.6;
          o.nx = lnPerch(G.E, o.i, !G.bush);
        });
        this.noter('guepierarrive', G.E.p);
      }
    }
  }

  vivrePoussins(dt) {
    const D = this.D;
    if (!biomes.des || !jungle.on) return;
    D.t -= dt;
    const a = biomes.des.p,
      b = jungle.c,
      w = Sphere.distance(a, b);
    if (D.st === 'attend') {
      if (orages.ev && orages.ev.k === 'sable') D.so = 1;
      if (D.t <= 0 || (D.so && !(orages.ev && orages.ev.k === 'sable'))) {
        D.so = 0;
        D.st = 'vole';
        D.x = 0;
        this.noter('poussiere', a);
      }
    } else if (D.st === 'vole') {
      D.x += (dt * 0.05) / w;
      if (D.x > 1.05) {
        D.st = 'tombe';
        D.t = 14;
        this.noter('poussierepluie', b);
      }
    } else if (D.st === 'tombe') {
      if (Regard.estAutour(b, 0.3) && Math.random() < dt * 9) {
        const q = Sphere.decaler(b, rnd(0, 0.2), rnd(0, 6), _l1);
        lancerParticule(0, _l2.copy(q).multiplyScalar(Planete.rayonDuSol(q) + rnd(1, 1.9)), q, 0.05, -0.28, 4, 0.03, '#ffe2a0', 0);
      }
      if (D.t <= 0) {
        D.st = 'fleurit';
        D.t = 100;
        D.F = [];
        for (let i = 0; i < LNN.or; i++) {
          const q = Sphere.autourDe(b, 0.2, jgOk, 12);
          if (q)
            D.F.push({
              p: q,
              h: Sphere.capAuHasard(q),
              s: rnd(1, 1.6),
              d: rnd(0, 9),
              c: pick(['#ff8ad0', '#c08aff', '#ffb0a0', '#ff5f9a'])
            });
        }
      }
    } else if (D.st === 'fleurit') {
      if (!D.di && D.t < 90) {
        D.di = 1;
        this.noter('poussierefleur', b);
      }
      if (D.t <= 0) {
        D.di = 0;
        D.st = 'attend';
        D.t = rnd(60, 110);
      }
    }
  }

  vivreNoix(dt) {
    const C = this.C;
    if (!C) return;
    C.t -= dt;
    for (const P of C.P) if (P.k < 1) P.k = Math.min(1, P.k + dt * 0.012);
    if (C.st === 'arbre') {
      if (C.t <= 0) {
        const T = C.P[C.n % Math.min(3, C.P.length)];
        C.p = _l1
          .copy(T.p)
          .addScaledVector(_l2.crossVectors(T.p, T.h), -0.024 * T.s)
          .normalize()
          .clone();
        C.p.addScaledVector(T.h, 0.001).normalize();
        C.y = 0.6 * T.s;
        C.v = 0;
        C.st = 'tombe';
        C.de = T.p;
      }
    } else if (C.st === 'tombe') {
      C.v += dt * 2.6;
      C.y -= C.v * dt;
      if (C.y <= 0) {
        C.y = 0;
        if (C.v > 0.5) {
          C.v *= -0.35;
          C.y = 0.001;
          Sons.bruit('jgtoc', C.p);
        } else {
          C.st = 'roule';
          C.t = 9;
          C.r0 = C.p.clone();
          C.r1 = lnArc(C.a, C.b, Math.min(0.2, 0.09 / C.w));
          C.u = 0;
          this.noter('cocotombe', C.p);
        }
      }
    } else if (C.st === 'roule') {
      C.u += (dt * 0.012) / Math.max(0.02, Sphere.distance(C.r0, C.r1));
      lnArc(C.r0, C.r1, Math.min(1, C.u), C.p);
      if (Planete.altitude(C.p) < -0.004) {
        C.st = 'flotte';
        C.r0 = C.p.clone();
        C.u = 0;
        Sons.bruit('orplouf', C.p);
        lancerGerbe(2, C.p, ['#dff6ff'], 2, 0, 0, 0.9, 0.1, 0);
        this.noter('cocovoyage', C.p);
      } else if (C.u >= 1) {
        C.st = 'flotte';
        C.r0 = C.p.clone();
        C.u = 0;
      }
    } else if (C.st === 'flotte') {
      C.u += (dt * 0.0115) / Sphere.distance(C.r0, C.b);
      lnArc(C.r0, C.b, Math.min(1, C.u), C.p);
      if (C.u > 0.5 && !C.mi) {
        C.mi = 1;
        this.noter('cocolarge', C.p);
      }
      if (C.u >= 1) {
        C.mi = 0;
        C.st = 'germe';
        C.t = 26;
        C.pou = { p: C.b.clone(), k: 0 };
        for (let i = 0; i < 3; i++) {
          const q = Sphere.autourDe(
            C.b,
            0.05,
            q => Planete.altitude(q) > 0.005 && Planete.altitude(q) < 0.05 && !C.P.some(o => Sphere.distance(o.p, q) < 0.03),
            30
          );
          if (q) {
            C.pou.p = q;
            break;
          }
        }
        this.noter('cocoarrive', C.p);
      }
    } else if (C.st === 'germe') {
      C.pou.k = Math.min(1, C.pou.k + dt / 20);
      if (C.t <= 0) {
        const J = C.P.slice(3);
        if (J.length > 4) C.P.splice(3, 1);
        C.P.push({
          p: C.pou.p,
          h: _l1.copy(C.a).sub(C.pou.p).addScaledVector(C.pou.p, -C.pou.p.dot(_l1)).normalize().clone(),
          k: 0.12,
          s: rnd(0.85, 1.1),
          ph: rnd(0, 9)
        });
        this.noter('cocopousse', C.pou.p);
        C.pou = null;
        C.st = 'arbre';
        C.t = rnd(20, 40);
        C.n++;
      }
    }
  }

  ours(B) {
    this.M.push({ b: B, p: B.p.clone(), t: 7 });
  }

  vivreForet(dt) {
    for (const m of this.M)
      if ((m.t -= dt) <= 0 && !m.f) {
        m.f = 1;
        const T = arbres
            .filter(t => !t.dead && Sphere.distance(t.p, m.p) < 0.16)
            .sort((a, b) => Sphere.distance(a.p, m.p) - Sphere.distance(b.p, m.p))
            .slice(0, 3),
          F = [];
        for (let i = 0; i < 6; i++) {
          const c = T.length ? T[i % T.length].p : m.p,
            q = Sphere.autourDe(c, 0.035, q => Planete.convientALaCourse(q) && !Planete.estMouille(q, 0.006), 14);
          if (q) F.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.8, 1.4), k: 0 });
        }
        this.O.push({ p: m.p, T, F, t: 70 });
        if (this.O.length > 3) this.O.shift();
        this.noter('arbresaumon', T[0] ? T[0].p : m.p);
      }
    this.M = this.M.filter(m => !m.f);
    for (const o of this.O) {
      o.t -= dt;
      for (const f of o.F) f.k = clamp(f.k + (o.t > 12 ? 0.05 : -0.08) * dt, 0, 1);
      if (o.t > 48 && o.T.length && Regard.estAutour(o.p, 0.3) && Math.random() < dt * 5) {
        const t = pick(o.T);
        lnArc(o.p, t.p, Math.random(), _l1);
        lancerParticule(
          0,
          _l2.copy(_l1).multiplyScalar(Planete.rayonDuSol(_l1) + 0.03),
          _l1,
          0.04,
          0.3,
          2.4,
          0.022,
          pick(['#ffd98a', '#ffb0a0', '#b8ff9a']),
          0
        );
      }
    }
    this.O = this.O.filter(o => o.t > 0);
  }

  su(l) {
    return !!(contemplation.book['s_' + l.k] || this.st[l.k]);
  }
}
const filsDuMonde = new FilsDuMonde();
const _lA = new THREE.Matrix4(),
  _l1 = new V3(),
  _l2 = new V3(),
  _l3 = new V3(),
  _lK = new THREE.Color();
const lnArc = (a, b, u, o = new V3()) => {
    const w = Sphere.distance(a, b);
    return w < 1e-4
      ? o.copy(a)
      : o
          .copy(a)
          .multiplyScalar(Math.sin((1 - u) * w) / Math.sin(w))
          .addScaledVector(b, Math.sin(u * w) / Math.sin(w))
          .normalize();
  },
  lnDir = (a, b, p, o) => o.crossVectors(_l3.crossVectors(a, b), p).normalize();
const lnGuC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.021, 9, 7), '#2fbf8a', Forme.place(0, 0.03, 0, 0.85, 0.95, 1.35)],
    [Forme.sphere(0.016, 8, 6), '#ff9a3c', Forme.place(0, 0.042, -0.008, 1, 0.7, 1.3)],
    [Forme.sphere(0.0165, 8, 6), '#ffb84a', Forme.place(0, 0.052, 0.014, 0.95, 0.95, 1)],
    [Forme.sphere(0.0135, 7, 5), '#ffe45a', Forme.place(0, 0.046, 0.021, 0.95, 0.7, 0.8)],
    [Forme.boite(0.027, 0.0045, 0.02), '#1c1a22', Forme.place(0, 0.053, 0.022)],
    [Forme.cone(0.0036, 0.036, 5), '#1c1a22', Forme.place(0, 0.05, 0.044, 1, 1, 1, Math.PI / 2 + 0.15)],
    [Forme.boite(0.014, 0.003, 0.046), '#2f8fd8', Forme.place(0, 0.0275, -0.04, 1, 1, 1, -0.12)],
    ...[1, -1].map(k => [Forme.boite(0.0022, 0.002, 0.034), '#1c2a5a', Forme.place(k * 0.0025, 0.0235, -0.074, 1, 1, 1, -0.12)]),
    ...Forme.oeil(0.0128, 0.056, 0.023, 0.0026)
  ]),
  LNN.gu,
  0.003
);
const lnTronc = [
    [0, 0],
    [0.035, 0.17],
    [0.085, 0.34],
    [0.155, 0.5],
    [0.24, 0.64]
  ],
  lnPalm = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3].map(i =>
        Forme.branche(
          new V3(lnTronc[i][0], lnTronc[i][1], 0),
          new V3(lnTronc[i + 1][0], lnTronc[i + 1][1], 0),
          0.034 - 0.004 * i,
          0.03 - 0.004 * i,
          i % 2 ? '#b08d62' : '#9c7a52'
        )
      ),
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.698,
          c = Math.cos(a),
          s = Math.sin(a),
          t = new V3(0.24, 0.65, 0),
          m = new V3(0.24 + c * 0.15, 0.7 + 0.02 * (i % 2), s * 0.15),
          e = new V3(0.24 + c * 0.3, 0.6 - 0.05 * (i % 2), s * 0.3);
        return [
          [t, m, 0.036],
          [m, e, 0.03]
        ].map(([p, q, w], j) => {
          const d = new V3().subVectors(q, p),
            l = d.length(),
            z = new THREE.Matrix4().lookAt(q, p, new V3(0, 1, 0));
          z.setPosition((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
          return [Forme.boite(w * (j ? 1.3 : 1.6), 0.006, l * 1.06), (i + j) % 2 ? '#58b04a' : '#46993e', z];
        });
      }).flat(),
      [Forme.sphere(0.026, 7, 5), '#6e8a34', Forme.place(0.215, 0.615, 0.025)],
      [Forme.sphere(0.026, 7, 5), '#8a6a34', Forme.place(0.26, 0.61, -0.028)],
      [Forme.sphere(0.024, 7, 5), '#7a7a34', Forme.place(0.27, 0.615, 0.022)]
    ]),
    9,
    0.009
  );
const lnCoco = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.028, 9, 7), '#8a5f34', Forme.place(0, 0, 0, 1, 0.92, 1.15)],
      [Forme.sphere(0.012, 5, 4), '#a87c48', Forme.place(0, 0.004, -0.028)]
    ]),
    2,
    0.004
  ),
  lnPou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.028, 9, 7), '#8a5f34', Forme.place(0, 0.008, 0, 1, 0.85, 1.1)],
      ...[0, 1, 2].map(i => [
        Forme.boite(0.022, 0.003, 0.08),
        i % 2 ? '#7fd05a' : '#5fb94c',
        Forme.place(Math.cos(i * 2.1) * 0.014, 0.06, Math.sin(i * 2.1) * 0.014, 1, 1, 1, -1.15, i * 2.1)
      ])
    ]),
    2,
    0.003
  );
const lnPoM = Forme.enNombre(
    new THREE.SphereGeometry(1, 8, 6),
    LNN.po,
    new THREE.MeshBasicMaterial({ color: '#e8b765', transparent: true, opacity: 0.2, depthWrite: false })
  ),
  lnOrc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0025, 0.0035, 0.07, 4), '#6f9a3c', Forme.place(0, 0.035, 0)],
      ...[0, 1, 2, 3, 4].map(i => {
        const a = i * 1.257;
        return [
          Forme.sphere(0.0135, 6, 4),
          '#ffffff',
          Forme.place(Math.cos(a) * 0.0125, 0.075, Math.sin(a) * 0.0125, 1, 0.45, 0.7, 0, -a, 0.4)
        ];
      }),
      [Forme.sphere(0.0062, 5, 4), '#ffd23e', Forme.place(0, 0.078, 0)]
    ]),
    LNN.or,
    0.003
  );
const lnFoug = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 8 }, (_, i) => {
        const a = i * 0.785;
        return [
          Forme.sphere(0.05, 6, 4),
          i % 2 ? '#3f9447' : '#62b856',
          Forme.place(Math.cos(a) * 0.04, 0.032, Math.sin(a) * 0.04, 1.15, 0.14, 0.3, 0, -a, 0.55)
        ];
      })
    ),
    LNN.fg,
    0.004
  ),
  lnPerle = Forme.enNombre(
    Forme.sphere(0.075, 8, 6),
    36,
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthWrite: false })
  );
const lnAll = [lnGuC, lnPalm, lnCoco, lnPou, lnPoM, lnOrc, lnFoug, lnPerle];
/* les fils, vus de loin */
const LNK = 56,
  lnFils = [];
const lnFil = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LNK * 3), 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  l.frustumCulled = false;
  l.visible = false;
  scene.add(l);
  return l;
};

/* ---------- le départ ---------- */
const lnBush = () => ecosysteme.si === 0 || ecosysteme.si === 1,
  lnPerch = (E, i, jg) =>
    jg
      ? jgCime(E, i)
      : [Sphere.decaler(E.p, 0.006 + 0.004 * (i % 3), i * 2.1, new V3()), (bushAustralien.E.includes(E) ? 0.86 : 0.9) * (E.s || 1)];

/* ---------- les guêpiers ---------- */

/* ---------- la poussière du désert ---------- */

/* ---------- la noix qui traverse la mer ---------- */
const lnFlot = q => R * (1 + Math.max(0, Planete.altitude(q))) + 0.012;

/* ---------- l'arbre qui a mangé la mer ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

filsDuMonde.brancher();
