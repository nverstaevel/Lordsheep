/* ================= v68 : le cercle de la vie =================
   Naître, grandir, vieillir, s'endormir, nourrir la terre, refleurir. Les bêtes ont un âge ; les anciens se couchent, les leurs les veillent, un plus jeune prend la relève.
   Rien n'est perdu : vautours, gypaète, nécrophores, bousiers, vers et champignons rendent tout au sol. Le sol nourri donne des fleurs plus hautes et de jeunes arbres.
   - Les vautours se repèrent entre eux : en voir un descendre suffit aux autres (réseau de Jackson, 2008) ;
   - le bousier garde son cap avec le soleil, et la nuit avec la Voie lactée (Dacke, 2013) ;
   - les plantes voyagent : au vent (pissenlit), ou dans le ventre des oiseaux et des bêtes (ronce). */

class CercleDeLaVie {
  vie = [2400, 3400];
  humus = 26;
  crottes = 14;
  vaut = SUR_TELEPHONE ? 3 : 4;
  bous = SUR_TELEPHONE ? 4 : 6;
  merle = SUR_TELEPHONE ? 3 : 5;
  piss = SUR_TELEPHONE ? 26 : 44;
  ronce = SUR_TELEPHONE ? 6 : 9;

  vieillir(e, jeune) {
    if (e.life === undefined || e.ag === undefined) {
      e.life = rnd(...this.vie);
      e.ag = jeune ? 0 : rnd(0.05, 0.97) * e.life;
    }
    /* en mode enfants, on devient vieux, et on le reste */
    if (modeEnfants.on && e.ag > e.life * 0.9) e.ag = e.life * 0.9;
  }

  /* --- la terre nourrie --- */
  humusCe(p, k, who) {
    if (Planete.altitude(p) < NIVEAU_DES_TERRES) return null;
    const o = cercleDeVie.T.find(o => o.p.dot(p) > Math.cos(0.022));
    cercleDeVie.fa.humus = (cercleDeVie.fa.humus || 0) + k;
    if (o) {
      o.k = Math.min(1, o.k + k);
      if (who && ceNom[who]) o.who = who;
      return o;
    }
    if (cercleDeVie.T.length >= this.humus) {
      const i = cercleDeVie.T.reduce((b, x, j) => (x.k < cercleDeVie.T[b].k && !(cercleDeVie.G && cercleDeVie.G.T === x) ? j : b), 0);
      cercleDeVie.T.splice(i, 1);
    }
    const n = { p: p.clone(), h: Sphere.capAuHasard(p), k, t: 0, n: 0, who: who || null, v: 0 };
    cercleDeVie.T.push(n);
    cercleDeVie.st.humus++;
    return n;
  }

  /* --- crottes et bousiers --- */
  crotte(e, seed) {
    if (cercleDeVie.D.length >= this.crottes)
      cercleDeVie.D.splice(
        cercleDeVie.D.findIndex(d => !d.by),
        1
      );
    _ka.copy(e.head || e.h || Sphere.capAuHasard(e.p));
    const p = e.p.clone().addScaledVector(_ka, -0.03).normalize();
    if (Planete.altitude(p) < NIVEAU_DES_TERRES || Planete.estMouille(p, 0.003)) return null;
    const d = { p, t: 0, seed: seed || 0, by: null };
    cercleDeVie.D.push(d);
    cercleDeVie.fa.crotte = (cercleDeVie.fa.crotte || 0) + 0.35;
    return d;
  }

  sourdre(dt) {
    const hiv = ecosysteme.si === 3 || ecosysteme.snow > 0.3;
    for (const o of cercleDeVie.P) {
      o.t += dt * (hiv ? 0 : 1);
      if (hiv) {
        o.k = Math.max(0, o.k - dt * 0.05);
        if (o.st !== 'ros') {
          o.st = 'ros';
          o.t = rnd(-20, 6);
        }
        continue;
      }
      o.k = Math.min(1, o.k + dt * 0.12);
      if (o.st === 'ros' && o.t > 16 && o.p.dot(directionDuSoleil) > 0.1) {
        o.st = 'fl';
        o.t = rnd(0, 6);
      } else if (o.st === 'fl' && o.t > 38) {
        o.st = 'fer';
        o.t = 0;
      } else if (o.st === 'fer' && o.t > 9) {
        o.st = 'cl';
        o.t = 0;
        o.n = 1;
      } else if (o.st === 'cl') {
        const g = rafaleEn(o.p),
          e = o.t > 5 && (Sphere.plusProcheParmi(betes.flock, o.p, 0.022) || Sphere.plusProcheParmi(lapins, o.p, 0.014));
        if (o.t > 6 && ((e && e.moving) || Math.random() < dt * (0.012 + 0.5 * g + 0.02 * Math.max(0, orages.s - 0.7)))) {
          o.st = 'nu';
          o.t = 0;
          o.n = 0;
          const n = 6;
          for (let i = 0; i < n; i++)
            cercleDeVie.S.push({ p: o.p.clone(), y: 0.12, t: 0, l: rnd(9, 19), ph: rnd(0, 9), a: rnd(-0.5, 0.5), s: rnd(0.7, 1.3) });
          if (cercleDeVie.S.length > 48) cercleDeVie.S.splice(0, cercleDeVie.S.length - 48);
          contemplation.evenement('envol', o.p);
          Carnet.remarquer('envol', o.p);
        }
      } else if (o.st === 'nu' && o.t > 14) {
        o.x = 1;
        this.humusCe(o.p, 0.05);
      }
    }
    if (cercleDeVie.P.some(o => o.x)) cercleDeVie.P = cercleDeVie.P.filter(o => !o.x);
    for (const g of cercleDeVie.S) {
      g.t += dt;
      const k = g.t / g.l;
      orages.vitesse(g.p, _ka);
      const sp = _ka.length();
      _kb.crossVectors(g.p, _ka).normalize();
      g.p
        .addScaledVector(_ka, (dt * 0.014 * g.s * (0.5 + orages.s)) / Math.max(0.35, sp))
        .addScaledVector(_kb, dt * 0.006 * (g.a + Math.sin(g.t * 0.9 + g.ph) * 0.6))
        .normalize();
      g.y = 0.12 + 0.75 * g.s * Math.sin(Math.PI * Math.min(1, k * 0.97 + 0.03));
      if (k >= 1) {
        g.x = 1;
        if (
          Planete.convientAuxFleurs(g.p) &&
          cercleDeVie.P.length < this.piss &&
          !cercleDeVie.P.some(o => o.p.dot(g.p) > Math.cos(0.012)) &&
          !vgBusy(g.p)
        ) {
          const o = cercleDeVie.pissenlit(g.p);
          o.t = 0;
          if (cercleDeVie.G && cercleDeVie.G.gr === g) cercleDeVie.G.pi = o;
        }
      }
    }
    if (cercleDeVie.S.some(g => g.x)) cercleDeVie.S = cercleDeVie.S.filter(g => !g.x);
    if (cercleDeVie.P.length < this.piss * 0.5 && !hiv && Math.random() < dt * 0.1) {
      const q = Sphere.autourDe(contemplation.vc, 0.7, Planete.convientAuxFleurs, 10);
      if (q) cercleDeVie.pissenlit(q);
    }
  }

  /* --- ronces --- */
  ronceCe(p, k = 0.12) {
    if (cercleDeVie.R.length >= this.ronce + 3) return null;
    const q = Sphere.autourDe(
      p,
      0.03,
      q =>
        Planete.estLibrePourPousser(q) &&
        Planete.pente(q) < 0.8 &&
        !cercleDeVie.R.some(r => r.p.dot(q) > Math.cos(0.075)) &&
        (k > 0.5 || !vgBusy(q)),
      24
    );
    if (!q) return null;
    const r = {
      p: q,
      h: Sphere.capAuHasard(q),
      k,
      b: 0,
      mu: 0,
      fl: 0,
      ag: k > 0.5 ? rnd(0, 1800) : 0,
      l: rnd(2600, 3800),
      sc: rnd(0.9, 1.15),
      m: Array.from({ length: 12 }, () => [rnd(0, TAU), rnd(0.25, 1.25)])
    };
    cercleDeVie.R.push(r);
    if (k < 0.5) {
      contemplation.evenement('semeur', q);
      Carnet.remarquer('semeur', q);
      cercleDeVie.st.semis = (cercleDeVie.st.semis || 0) + 1;
    }
    return r;
  }

  vivreRonds(dt) {
    for (const r of cercleDeVie.R) {
      r.ag += dt;
      r.k = Math.min(1, r.k + (dt / 260) * ecosysteme.grow);
      const si = ecosysteme.si,
        f = ecosysteme.f;
      r.fl += (((si === 0 && f > 0.35) || (si === 1 && f < 0.2) ? 1 : 0) * r.k - r.fl) * Math.min(1, dt * 0.1);
      if (si === 1 && f > 0.25 && r.b < r.k && !r.av) {
        r.b = Math.min(r.k, r.b + dt * 0.025);
        if (r.b >= r.k * 0.98) r.av = 1;
      }
      r.mu = si === 1 ? clamp((f - 0.4) / 0.4, 0, 1) : si === 2 ? 1 : 0;
      if (si === 3 || si === 0) {
        r.b = Math.max(0, r.b - dt * 0.03);
        r.av = 0;
      }
      if (r.b > 0.1 && r.mu > 0.7 && (r.eT = (r.eT || 0) - dt) <= 0) {
        r.eT = 1;
        const e = Sphere.plusProcheParmi(
          [
            ...betes.bears,
            ...betes.foxes,
            ...betesDesPays.boars,
            ...betes.hogs,
            ...(alliances.B && alliances.B.st !== 'in' ? [alliances.B] : []),
            ...contemplation.walkers.filter(w => w.kind === 'deer')
          ],
          r.p,
          0.065
        );
        if (e && !e.moving && e.st !== 'sleep' && e.st !== 'rest') {
          r.b = Math.max(0, r.b - 0.1);
          if (!(e.grn > 0)) e.grn = rnd(30, 60);
          contemplation.evenement('mures', r.p);
        }
      }
      if (r.ag > r.l) {
        r.x = 1;
        this.humusCe(r.p, 0.6);
      }
    }
    if (cercleDeVie.R.some(r => r.x)) cercleDeVie.R = cercleDeVie.R.filter(r => !r.x);
    if (cercleDeVie.R.length < this.ronce - 3 && Math.random() < dt * 0.02) {
      const c = Sphere.chercherLieu(Planete.estLibrePourPousser, 80);
      if (c) this.ronceCe(c, 0.2);
    }
  }

  comptes() {
    const n = L => L.length;
    return {
      plantes: [n(reveries.fl.filter(f => f.b > 0.2)) + n(arbres) + n(relief.S) + n(cercleDeVie.P) + n(cercleDeVie.R), 1500],
      herbi: [n(betes.flock) + n(contemplation.walkers.filter(e => e.kind !== 'peng')) + n(lapins) + n(ruisseauxVivants.X), 120],
      pred: [n(betes.wolves) + n(betes.foxes) + n(betes.bears) + n(betes.owls) + (betes.eagle ? 1 : 0), 20],
      restes: [n(betes.carcass) + n(cercleDeVie.N) + n(cercleDeVie.L), 10],
      decomp: [n(cercleDeVie.V) + 1 + n(cercleDeVie.B) + n(cercleDeVie.W) + 2 * n(cercleDeVie.N) + n(sousBois.C), 60],
      sol: [n(cercleDeVie.T), this.humus]
    };
  }
}
const cercleDeLaVie = new CercleDeLaVie();
