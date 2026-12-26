/* ================= v324 : les bâtisseurs =================
   Rien n'est donné. Le merle apporte ses brins un à un avant de pondre ; les lapins creusent à plusieurs ; le barrage prend l'eau et se répare.
   Ce qui est bâti sert, s'use, et passe à d'autres : un vieux nid se rapièce au printemps, un terrier vide trouve un hérisson. */
class Batisseurs extends Systeme {
  nids = [];
  terriers = [];
  t = 0;
  st = { brins: 0, nids: 0, repris: 0, tombes: 0, terriers: 0, refuges: 0, passes: 0, barrage: 0 };

  constructor() {
    super('BTS');
  }

  recommencer() {
    this.nids = [];
    this.terriers = [];
    this.t = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* --- le nid --- */
  /* au printemps : un chantier. On préfère rapiécer un vieux nid */
  commencer(m, t) {
    const vieux = Sphere.plusProche(this.nids, m.p, 0.6, n => !n.m && n.k > 0.3 && !n.tr.dead && n.tr.amt >= 1.2);
    if (vieux) {
      vieux.m = m;
      vieux.repris = 1;
      m.tr = vieux.tr;
      this.st.repris++;
      return vieux;
    }
    const p = Sphere.decaler(t.p, 0.017 * t.s, rnd(0, TAU), new V3()),
      n = { m, tr: t, p, h: Sphere.capAuHasard(p), k: 0.12, u: 0 };
    this.nids.push(n);
    if (this.nids.length > 6) {
      const i = this.nids.findIndex(x => !x.m);
      if (i >= 0) this.nids.splice(i, 1);
    }
    return n;
  }

  chantier(m) {
    return this.nids.find(n => n.m === m && !n.plein);
  }

  /* le merle se pose : s'il revient du sol, il rapporte quelque chose */
  poser(m) {
    const n = this.chantier(m);
    if (!n) return;
    if (n.tr !== m.tr || !m.brin) return;
    m.brin = 0;
    n.k = Math.min(1, n.k + 0.23);
    n.u = 1.6;
    this.st.brins++;
    Animal.orienter(m, n.p, 1);
    m.t = rnd(2.2, 4);
    if (n.p.dot(contemplation.vc) > 0.9) lancerGerbe(0, n.p, ['#a5825a', '#c9b48a'], 2, 0.25, 0.6, 0.5, 0.014, 1.5);
    if (n.k >= 0.97) {
      n.plein = 1;
      this.st.nids++;
      alliances.N.push({ m, tr: n.tr, p: n.p, h: n.h, st: 'oeufs', t: 0, n: 4, cou: 0, bq: 0, bati: n });
    }
  }

  vivreNids(dt) {
    const rafale = (leVent > 1.1 ? 0.0016 : 0.0002) + (ecosysteme.si === 3 ? 0.0006 : 0);
    for (const n of this.nids) {
      n.u = Math.max(0, n.u - dt);
      if (n.plein && !alliances.N.some(x => x.bati === n)) {
        n.plein = 0;
        n.m = null;
      }
      if (n.tr.dead || n.tr.amt < 1) n.k = 0;
      if (n.m && !n.plein) {
        const m = n.m;
        if (!cercleDeVie.M.includes(m) || ecosysteme.si > 1 || (ecosysteme.si === 1 && ecosysteme.f > 0.35)) n.m = null;
        else if (m.st === 'sol' && !m.w && m.t < 9) {
          m.brin = 1;
          m.t = Math.min(m.t, 3);
        }
      } else if (!n.m) n.k -= dt * rafale;
      if (n.k < 0.05) {
        n.x = 1;
        this.st.tombes++;
      }
    }
    if (this.nids.some(n => n.x)) this.nids = this.nids.filter(n => !n.x);
  }

  /* --- le terrier --- */
  creuser(r, dt, ok) {
    if ((r.tcT = (r.tcT ?? rnd(0, 20)) - dt) > 0 && !r.tc) return false;
    if (!r.tc) {
      r.tcT = rnd(12, 30);
      if (r.hunger > 0.5) return false;
      let g = Sphere.plusProche(this.terriers, r.p, 0.25, g => !g.passe);
      if (!g && this.terriers.length < 4) {
        const q = Sphere.autourDe(
          r.p,
          0.06,
          q =>
            ok(q) &&
            Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 &&
            !Planete.estMouille(q, 0.02) &&
            !Planete.estTropRaide(q) &&
            !Sphere.plusProche(arbres, q, 0.022, t => !t.dead) &&
            !Sphere.plusProche(rochers, q, 0.045, t => !t.dead),
          20
        );
        if (!q) return false;
        g = { p: q, h: Sphere.capAuHasard(q), k: 0.05, vide: 0 };
        this.terriers.push(g);
      }
      if (!g || g.k >= 1) return false;
      r.tc = { g, t: 0, a: rnd(0, TAU) };
    }
    const c = r.tc;
    c.t += dt;
    if (c.t > 24 || c.g.k >= 1 || c.g.x) {
      if (c.g.k >= 1 && !c.g.fini) {
        c.g.fini = 1;
        this.st.terriers++;
      }
      r.tc = null;
      return false;
    }
    if (Sphere.distance(r.p, c.g.p) > 0.0135) {
      Animal.marcherVers(r, Sphere.decaler(c.g.p, 0.011, c.a, new V3()), 0.028, dt, ok);
      return true;
    }
    /* la terre vole derrière lui */
    r.job = 1;
    r.moving = 0;
    Animal.orienter(r, c.g.p, Math.min(1, dt * 5));
    c.g.k = Math.min(1, c.g.k + dt / 46);
    c.g.vide = 0;
    if (Math.random() < dt * 3 && r.p.dot(contemplation.vc) > 0.92)
      lancerGerbe(0, c.g.p, ['#6b5440', '#8a6a4a'], 1, 0.5, 0.6, 0.5, 0.02, 3);
    return true;
  }

  /* un trou où disparaître */
  refuge(p, a) {
    return Sphere.plusProche(this.terriers, p, a, g => g.k > 0.7 && !g.passe);
  }

  /* dessous : personne ne le voit ; il ressort plus tard, le nez d'abord */
  sousTerre(r, dt) {
    if (!r.ss) return false;
    r.ssT -= dt;
    r.moving = 0;
    r.job = 6;
    r.stam = 2;
    r.ss.vide = 0;
    if (r.ss.x || (r.ssT <= 0 && !(Planete.pleut(r.p) && r.hunger < 1.2))) {
      r.ss = null;
      r.rest = rnd(2, 5);
      return false;
    }
    return true;
  }

  rentrer(r, g, d) {
    r.ss = g;
    r.ssT = d;
    r.p.copy(g.p);
    r.av = null;
    this.st.refuges++;
  }

  vivreTerriers(dt) {
    for (const g of this.terriers) {
      const la = lapins.some(r => r.alive && Sphere.distance(r.p, g.p) < 0.16);
      g.vide = la || g.passe ? 0 : g.vide + dt;
      if (g.passe) {
        if (!betes.hogs.includes(g.passe)) g.passe = null;
      } else if (g.vide > 70 && g.k > 0.4) {
        const h = Sphere.plusProche(betes.hogs, g.p, 0.5, h => !this.terriers.some(o => o.passe === h));
        if (h) {
          g.passe = h;
          h.home.copy(g.p);
          this.st.passes++;
        }
      }
      g.k -= dt * (la || g.passe ? 0.0003 : 0.0025) * (Planete.pleut(g.p) ? 2.5 : 1);
      if (g.k < 0.04) g.x = 1;
    }
    if (this.terriers.some(g => g.x)) this.terriers = this.terriers.filter(g => !g.x);
  }

  /* --- le barrage : l'eau le travaille, les castors y reviennent --- */
  vivreBarrage(dt) {
    const S = lesBarrages;
    if (!S.site || !S.done) return;
    S.prog -= dt * 0.0008 * Math.max(0.5, tracesDesSaisons.haute) * (Planete.pleut(S.site) ? 3 : 1);
    if (S.prog < 0.72) {
      S.done = false;
      this.st.barrage++;
    }
  }

  vivre(dt) {
    if (relief.play) return;
    if ((this.t -= dt) > 0) return;
    this.t = 0.5;
    this.vivreNids(0.5);
    this.vivreTerriers(0.5);
    this.vivreBarrage(0.5);
  }

  /* --- à l'image --- */
  dessiner() {
    btTer.count = 0;
    if (relief.play || positionDeVue.d > 20) return;
    for (const g of this.terriers) {
      if (g.p.dot(contemplation.vc) < 0.9) continue;
      const k = Math.min(1, g.k);
      Dessin.repereEn(g.p, g.h, Planete.rayonDuSol(g.p) - 0.012 * (1 - k), 0.35 + 0.65 * k);
      Dessin.ajouterSiPlace(btTer);
    }
    if (btTer.count) btTer.instanceMatrix.needsUpdate = true;
  }

  /* k : ce qui est tressé ; un nid commence plat et large, puis il se creuse */
  static forme(n) {
    const k = clamp(n.k, 0, 1);
    return [0.55 + 0.45 * Math.sqrt(k), 0.25 + 0.75 * k];
  }

  relire(L) {
    for (const o of L) {
      const e = o.o;
      if (o.k === 'merle' && e && e.brin) o.t = 'Un brin dans le bec : le nid avance';
      else if (e && e.tc) o.t = 'Un lapin creuse. La terre vole derrière lui';
      else if (e && e.ss) o.t = 'Quelqu’un écoute, juste sous l’herbe';
    }
  }

  raconter(L) {
    for (const n of this.nids)
      if (!n.plein)
        L.push({
          k: 'nid',
          p: n.p,
          t: n.m
            ? n.repris
              ? 'Un vieux nid qu’on rapièce, brin par brin'
              : 'Un nid commence'
            : 'Un nid vide. Au printemps, quelqu’un le reprendra'
        });
    for (const g of this.terriers)
      L.push({
        k: 'terrier',
        p: g.p,
        t: g.passe
          ? 'Un terrier de lapins. Un hérisson y dort maintenant'
          : g.k < 0.7
            ? 'Un terrier qu’on creuse'
            : 'Un terrier de lapins. L’herbe est rase tout autour'
      });
  }
}
const batisseurs = new Batisseurs();
/* une bouche sombre, et la terre rejetée devant */
const btTer = Forme.enNombre(
  Forme.assembler([
    [new THREE.TorusGeometry(0.066, 0.024, 6, 14), '#7d6244', Forme.placeSimple(0, 0, 0, 1, 1, 1, Math.PI / 2)],
    [Forme.cylindre(0.062, 0.062, 0.012, 14), '#1d130c', Forme.placeSimple(0, 0.004, 0)],
    [Forme.sphere(0.07, 9, 5), '#8a6d4b', Forme.placeSimple(0, -0.006, 0.105, 1.35, 0.42, 0.85)],
    [Forme.sphere(0.04, 7, 5), '#75593c', Forme.placeSimple(0.075, 0, 0.075, 1, 0.5, 1)],
    [Forme.sphere(0.014, 5, 4), '#9b8468', Forme.placeSimple(-0.06, 0.02, 0.1)]
  ]),
  6
);
batisseurs.brancher();
