/* ================= v323 : par tous les temps =================
   Le temps qu'il fait se lit sur les bêtes. Sous l'averse on baisse la tête et l'on tourne le dos au vent ; on cherche un arbre, chacun à son moment ; certains, eux, attendaient la pluie.
   On marche courbé dans la bourrasque, on se couche dans le sable qui vole, on sursaute au tonnerre. Et juste avant, on le sent venir. */
class Intemperies extends Systeme {
  t = 0;
  A = null;
  T = [];
  st = { abris: 0, sansArbre: 0, joies: 0, sursauts: 0, pressentis: 0, secoues: 0, terriers: 0 };
  /* ceux que la pluie rend heureux */
  static HEUREUX = new Set(['eleph', 'capybara']);

  constructor() {
    super('ITP');
  }

  recommencer() {
    this.t = 0;
    this.A = null;
    this.T = [];
    for (const k in this.st) this.st[k] = 0;
  }

  /* le temps à cet endroit : pluie, neige, vent, sable, de 0 à 1 */
  static ici(p) {
    const blizzard = orages.entrer(p, 'blizzard'),
      sable = orages.entrer(p, 'sable'),
      mouille = Planete.pleut(p),
      neige = blizzard || orages.entrer(p, 'neige') || (mouille && (ecosysteme.si === 3 || Planete.estPolaire(p)));
    return {
      pluie: mouille && !neige ? (orages.entrer(p, 'bruine') ? 0.45 : 1) : 0,
      neige: blizzard ? 1 : neige ? 0.6 : 0,
      sable: sable ? 1 : 0,
      vent: blizzard || sable || orages.entrer(p, 'orage') ? 1 : clamp((leVent - 0.95) / 0.6, 0, 1)
    };
  }

  /* --- le corps : la pose de l'instant, pliée par le temps --- */
  plier(e, r, rdt, q, sp) {
    const o = r.im || (r.im = { t: 0, c: Intemperies.ici(e.vp), p: 0, n: 0, v: 0, s: 0, x: 0, g: rnd(6, 14) });
    if ((o.t -= rdt) <= 0) {
      o.t = rnd(0.6, 1.1);
      o.c = Intemperies.ici(e.vp);
    }
    const k = Math.min(1, rdt * 0.9);
    o.p += (o.c.pluie - o.p) * k;
    o.n += (o.c.neige - o.n) * k;
    o.v += (o.c.vent - o.v) * k;
    o.s += (o.c.sable - o.s) * k;
    if (o.x > 0) o.x -= rdt;
    const mal = Math.max(o.p, o.n, 0.7 * o.v, o.s);
    if (mal < 0.03 && !(o.x > 0) && !this.A) return q;
    const joie = e.cax && e.cax.k === 'averse' && e.cax.joie,
      mange = (q.h || 0) > 0.9,
      n = Object.assign({}, q);
    if (!mange && !joie) {
      /* tête basse, plus basse encore en marchant contre le vent ; la queue rentrée */
      const bas = 0.4 * mal * (sp > 0.02 ? 1.15 : 1);
      n.h = (q.h || 0) < bas ? lerp(q.h || 0, bas, mal) : q.h;
      n.y = (q.y || 0) * (1 - 0.65 * mal);
      n.tp = (q.tp || 0) - 0.55 * mal;
    }
    /* de temps en temps on s'ébroue, même si cela ne sert à rien */
    if (Math.max(o.p, o.n) > 0.5 && (o.g -= rdt) <= 0) {
      o.g = rnd(9, 22);
      if (sp < 0.02 && !(q.f > 0.5) && !r.rn && !(r.eb > 0) && e.kind !== 'peng') {
        r.eb = 1.2;
        this.st.secoues++;
      }
    }
    /* le tonnerre : on se ramasse, puis on lève la tête */
    if (o.x > 0) {
      const u = 1.6 - o.x;
      if (u > 0) {
        n.f = Math.max(n.f || 0, 0.45 * monterPuisRedescendre(u, 0, 0.08, 0.3, 0.7));
        n.h = u < 0.35 ? 0.35 : -0.42;
        n.y = u < 0.35 ? 0 : 0.5 * Math.sin(u * 5);
      }
    } else if (this.A && mal < 0.2 && sp < 0.02 && !(q.f > 0.5) && Sphere.distance(e.vp, this.A.p) < 0.55) {
      /* il y a quelque chose dans l'air */
      const u = this.A.t - (r.hm_hs || 0) * 0.05;
      if (u > 0 && u < 5) {
        n.h = -0.38 + 0.05 * Math.sin(u * 7);
        n.y = 0.3 * Math.sin(u * 1.3);
        if (!o.sent) {
          o.sent = 1;
          this.st.pressentis++;
        }
      }
    }
    if (!this.A) o.sent = 0;
    return n;
  }

  /* les oreilles suivent */
  oreilles(r) {
    const o = r.im;
    return o ? Math.max(o.p, o.n, o.v, o.s) : 0;
  }

  /* --- avant : l'air change --- */
  pressentir(k, p) {
    if (['orage', 'blizzard', 'sable', 'neige'].includes(k)) this.A = { k, p: p.clone(), t: 0 };
  }

  /* --- la foudre est tombée là --- */
  tonner(p) {
    this.T.push({ p: p.clone(), t: 0, fait: new Set() });
  }

  retentir(dt) {
    for (const T of this.T) {
      T.t += dt;
      for (const e of this.tous()) {
        const d = Sphere.distance(e.p, T.p);
        if (d > 0.45 || T.fait.has(e) || T.t < 0.15 + d * 4) continue;
        T.fait.add(e);
        const o = e.rg && e.rg.im;
        if (!o || o.x > 0 || Math.random() > 1.15 - d * 1.6) continue;
        o.x = 1.6;
        this.st.sursauts++;
        if (e.hop !== undefined && !e.moving) e.hop = 0.5;
      }
    }
    if (this.T.some(T => T.t > 3)) this.T = this.T.filter(T => T.t <= 3);
  }

  tous() {
    return [
      ...betes.flock,
      ...contemplation.walkers,
      ...betes.wolves,
      ...betes.foxes,
      ...betes.bears,
      ...betesDesPays.boars,
      ...betesDesPays.kids
    ];
  }

  /* --- s'abriter : chacun s'y met à son heure --- */
  vivre(dt) {
    if (relief.play) return;
    if (this.A && (this.A.t += dt) > 12) this.A = null;
    if (this.T.length) this.retentir(dt);
    if ((this.t -= dt) > 0) return;
    this.t = 1;
    for (const k of Object.keys(MOUVEMENTS)) for (const e of this.famille(k)) this.songer(k, e, 1);
    for (const k in MOUVEMENTS_DE_TOUS) if (!MOUVEMENTS_DE_TOUS[k].j) for (const e of MOUVEMENTS_DE_TOUS[k].L()) this.songer(k, e, 1);
  }

  famille(k) {
    return k === 'sheep'
      ? betes.flock
      : k === 'deer'
        ? contemplation.walkers.filter(e => e.kind === 'deer')
        : k === 'wolf'
          ? betes.wolves
          : betes.foxes;
  }

  static averse(p) {
    return Planete.pleut(p) || orages.entrer(p, 'sable');
  }

  songer(k, e, dt) {
    if (!Intemperies.averse(e.p)) {
      e.avT = 0;
      return;
    }
    if (e.avT === undefined || e.avT === 0) e.avT = rnd(1, 7);
    if (e.avT < 0 || (e.avT -= dt) > 0) return;
    e.avT = 4;
    if (e.p.dot(contemplation.vc) < 0.75 || e.p.dot(directionDuSoleil) < 0.02) return;
    const c0 = e.cra || e.cax;
    if (c0) {
      /* un jeu s'interrompt, une rencontre attend */
      if (!['gambade', 'contemple', 'repos', 'halte', 'touffe', 'guette', 'coin'].includes(c0.k)) return;
      e.cra ? finirEnvie(e) : finirMouvement(e);
    }
    if (!Intemperies.disponible(k, e)) return;
    const joie = Intemperies.HEUREUX.has(k) && Planete.pleut(e.p) && ecosysteme.si !== 3,
      a = joie ? null : Intemperies.abri(k, e),
      c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, e, 'averse', {
        p: a ? a.q : e.p.clone(),
        arbre: a && a.t,
        joie,
        et: a ? 'va' : 'tient',
        te: 0,
        d: 400
      });
    if (!c) return;
    c.d = 400;
    e.avT = -1;
    this.st[joie ? 'joies' : a ? 'abris' : 'sansArbre']++;
  }

  static disponible(k, e) {
    if (e.al > 0 || e.run > 0 || e.z3 || e.adieu || e.duel || e.ea || e.et || e.jeu || e.bar || e.tete || e.lamb || (e.rg && e.rg.rn))
      return false;
    if (orages.entrer(e.p, 'blizzard')) return false;
    if (k === 'wolf') return !!betes.pack && betes.pack.st === 'rest';
    if (k === 'fox') return ['walk', 'sit'].includes(e.st);
    if (k === 'bear') return ['walk', 'stand', 'sniff'].includes(e.st);
    return MOUVEMENTS[k] ? ['graze', 'idle', 'walk', 'look'].includes(e.st) : (e.cxv || 0) < MOUVEMENTS_DE_TOUS[k].v * 2.6;
  }

  /* le pied de l'arbre le plus proche, du côté où personne ne se tient */
  static abri(k, e) {
    const ok = MOUVEMENTS[k] ? MOUVEMENTS[k].ok(e) : q => cxSol(k, e, q),
      l = MOUVEMENTS[k] ? MOUVEMENTS[k].d * 0.75 : cxW(k, e, 1) * 0.75 + 0.02,
      t = Sphere.plusProche(arbres, e.p, 0.2, t => !t.dead && t.amt >= 1);
    if (!t) return null;
    const pris = intemperies.tous().filter(x => x !== e && Sphere.distance(x.p, t.p) < 0.2);
    for (let i = 0; i < 24; i++) {
      const q = Sphere.decaler(t.p, Math.max(0.034, l) + 0.0014 * i, rnd(0, TAU), new V3());
      if (
        ok(q) &&
        !Planete.estTropRaide(q) &&
        !Sphere.plusProche(rochers, q, 0.045, r => !r.dead) &&
        !pris.some(x => Sphere.distance(x.p, q) < l * 1.5 || (x.cra && x.cra.k === 'averse' && Sphere.distance(x.cra.p, q) < l * 1.5))
      )
        return { q, t };
    }
    return null;
  }

  /* un instant d'averse ; faux quand elle est passée */
  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    c.ph = 1;
    c.te += dt;
    const t = c.te;
    if (!Intemperies.averse(e.p)) {
      /* la pluie s'arrête : on attend un peu pour en être sûr */
      c.sec = (c.sec || 0) + dt;
      poser(-0.35, 0.6 * Math.sin(t * 0.9) * c.s);
      return c.sec < 3 + (e.me ? e.me.id % 5 : 2);
    }
    c.sec = 0;
    if (c.et === 'va') {
      poser(0.2, 0, 0.5);
      if (aller(c.p, v * 2) || Sphere.distance(e.p, c.p) < 0.012 || t > 26) {
        c.et = 'tient';
        c.te = 0;
      }
      return true;
    }
    if (c.joie) {
      /* la tête levée, les yeux mi-clos, et l'on se balance */
      poser(-0.32 + 0.1 * Math.sin(t * 0.8), 0.5 * Math.sin(t * 0.55));
      if (c.q.rl !== undefined) c.q.rl = 0.045 * Math.sin(t * 1.1);
      return true;
    }
    /* dos au vent ; longtemps, on finit par se coucher */
    orages.vitesse(e.p, _wv2).normalize();
    tourner(_wv2);
    const couche = orages.entrer(e.p, 'sable') || (c.arbre && t > 14 + (e.me ? (e.me.id % 7) * 5 : 9)) ? 1 : 0;
    poser(couche ? 0.3 : 0.32 + 0.03 * Math.sin(t), Math.sin(t * 0.21 + c.s) > 0.8 ? 0.6 * c.s : 0, 0, couche);
    return true;
  }

  /* le lapin file sous les branches, les oreilles couchées, et n'en bouge plus */
  lapin(r, dt, ok) {
    if ((r.avC = (r.avC ?? rnd(0, 2)) - dt) <= 0) {
      r.avC = rnd(1, 3);
      const p = Planete.pleut(r.p);
      if (p && !r.av) {
        const g = batisseurs.refuge(r.p, 0.22),
          t = !g && Sphere.plusProche(arbres, r.p, 0.22, t => !t.dead && t.amt >= 1);
        r.av = {
          q: g ? g.p.clone() : (t && Sphere.autourDe(t.p, 0.03, q => ok(q) && Sphere.distance(q, t.p) > 0.014, 12)) || r.p.clone(),
          t: 0
        };
        this.st.terriers++;
      } else if (!p) r.av = null;
    }
    if (!r.av || r.hunger > 1.3) return false;
    r.av.t += dt;
    if (!r.av.la && !Animal.marcherVers(r, r.av.q, 0.05, dt, ok) && r.av.t < 12) return true;
    r.av.la = 1;
    const g = batisseurs.refuge(r.p, 0.014);
    if (g) {
      batisseurs.rentrer(r, g, rnd(8, 16));
      return true;
    }
    r.moving = 0;
    r.job = 6;
    return true;
  }

  relire(L) {
    for (const o of L) {
      const e = o.o,
        c = e && (e.cra || e.cax);
      if (!c || c.k !== 'averse') continue;
      o.t = c.sec
        ? 'Tend le museau : est-ce fini ?'
        : c.joie
          ? 'Lève la tête et laisse tomber la pluie'
          : c.et === 'va'
            ? 'Se dépêche vers un arbre'
            : orages.entrer(e.p, 'sable')
              ? 'Dos au vent, les yeux fermés, le temps que le sable passe'
              : c.arbre
                ? 'Attend sous l’arbre que l’averse passe'
                : 'Pas d’arbre. Fait le dos rond, et attend';
    }
  }
}
const intemperies = new Intemperies();
Object.assign(CAD_, { averse: 400 });
Object.assign(CXD, { averse: 400 });
Object.assign(CADIT, { averse: 'attend que ça passe' });
intemperies.brancher();
