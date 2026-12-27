/* ================= v321 : se chercher, se retrouver =================
   Ceux qui se connaissent finissent par se manquer. On lève la tête, on regarde partout, on appelle ; l'autre répond, et l'on marche l'un vers l'autre. Les derniers pas sont plus vites que les premiers.
   Plus on s'est retrouvés, plus vite on se manque. Et parfois l'on appelle quelqu'un qui ne répondra plus. */
class Retrouvailles extends Systeme {
  t = 0;
  cd = 8;
  st = { cherches: 0, reponses: 0, retrouves: 0, vains: 0 };

  constructor() {
    super('RTV');
  }

  recommencer() {
    this.t = 0;
    this.cd = 8;
    for (const k in this.st) this.st[k] = 0;
  }

  static espece(e) {
    if (e.hd && e.lamb !== undefined) return 'sheep';
    if (e.kind === 'deer') return 'deer';
    if (betes.wolves.includes(e)) return 'wolf';
    if (betes.foxes.includes(e)) return 'fox';
    return Object.keys(MOUVEMENTS_DE_TOUS).find(k => !MOUVEMENTS_DE_TOUS[k].j && MOUVEMENTS_DE_TOUS[k].L().includes(e));
  }

  /* l'attachement, de 0 à 1 ; il grandit à chaque retrouvaille et se garde */
  static lien(i, id) {
    return (i.li && i.li[id]) || 0;
  }

  static attacher(i, id, k) {
    i.li = i.li || {};
    i.li[id] = Math.round(100 * Math.min(1, (i.li[id] || 0) + k)) / 100;
    memoireDePlanete.sale = 1;
  }

  static loin(k, e) {
    return MOUVEMENTS[k] ? MOUVEMENTS[k].d * 1.9 : Math.max(0.1, cxW(k, e, 1) * 3.8);
  }

  static libre(k, e) {
    return MOUVEMENTS[k] ? !e.cra && estLibrePourUneEnvie(k, e) : estLibrePourUnMouvement(k, e, 2.6);
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play) return;
    this.cd -= dt;
    if ((this.t -= dt) > 0) return;
    this.t = 2;
    const parId = new Map();
    for (const e of memoireDePlanete.P.values()) if (e && e.me && e.p && e.me.mo === undefined) parId.set(e.me.id, e);
    for (const e of parId.values()) this.manquer(e, parId, 2);
  }

  /* le temps passé loin de l'autre */
  manquer(e, parId, dt) {
    const i = e.me,
      L = [...(i.am || []), ...(i.co === undefined ? [] : [i.co])];
    if (!L.length || e.lamb || e.fa || e.petit) return;
    let o = null,
      a = 9;
    for (const id of L) {
      const x = parId.get(id);
      if (!x) {
        const m = memoireDePlanete.m.A.find(m => m.id === id);
        if (m && m.mo !== undefined && i.pl !== id && this.cd <= 0 && this.partir(e, null, m)) i.pl = id;
        continue;
      }
      const d = Sphere.distance(x.p, e.p);
      if (d < a) {
        a = d;
        o = x;
      }
    }
    if (!o || o.me.k !== i.k) return;
    const k = Retrouvailles.espece(e);
    if (!k) return;
    if (a < Retrouvailles.loin(k, e)) {
      e.manque = Math.max(0, (e.manque || 0) - dt * 3);
      return;
    }
    e.manque = (e.manque || 0) + dt;
    if (this.cd <= 0 && a < 0.5 && e.manque > 60 - 35 * Retrouvailles.lien(i, o.me.id)) this.partir(e, o, null);
  }

  partir(e, o, absent) {
    const k = Retrouvailles.espece(e);
    if (!k || e.p.dot(contemplation.vc) < 0.75 || !Retrouvailles.libre(k, e)) return false;
    const c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, e, 'cherche', { o, absent, et: 'cherche', te: 0, d: 80 });
    if (!c) return false;
    c.d = 80;
    this.cd = rnd(16, 30);
    this.st.cherches++;
    return true;
  }

  repondre(k, e, o) {
    if (!Retrouvailles.libre(k, o)) return;
    const c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, o, 'cherche', { o: e, sec: 1, et: 'repond', te: 0, d: 80 });
    if (!c) return;
    c.d = 80;
    this.st.reponses++;
  }

  static crier(k, e, v) {
    Sons.voix((MOUVEMENTS_DE_TOUS[k] && MOUVEMENTS_DE_TOUS[k].es) || k, e.p, '', v);
  }

  /* un instant de recherche ; faux quand c'est fini. aller(but, allure), tourner(point), poser(tête, regard, galop) viennent de chaque famille */
  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    c.ph = 1;
    c.te += dt;
    const t = c.te,
      o = c.o,
      va = s => {
        c.et = s;
        c.te = 0;
      };
    if (c.et === 'cherche') {
      /* la tête haute, un côté, l'autre côté */
      poser(-0.38, [0.95, -0.95, 0.5, -0.3][Math.floor(t / 1.1) % 4] * c.s, 0);
      if (t > 3.4) va('appelle');
    } else if (c.et === 'appelle') {
      if (o) tourner(o.p);
      poser(-0.1 - 0.5 * monterPuisRedescendre(t, 0.4, 0.8, 1.5, 2.1), 0, 0);
      if (!c.cri && t > 0.7) {
        c.cri = 1;
        Retrouvailles.crier(k, e, 0.7);
      }
      if (o && c.cri === 1 && t > 1.9) {
        c.cri = 2;
        this.repondre(k, e, o);
      }
      if (t > 3) va(o ? 'va' : 'ecoute');
    } else if (c.et === 'ecoute') {
      /* rien ne vient */
      poser(t < 6 ? -0.3 : 0.3, t < 6 ? 0.25 * Math.sin(t * 0.6) : 0, 0);
      if (t > 10) {
        this.st.vains++;
        return false;
      }
    } else if (c.et === 'repond') {
      tourner(o.p);
      poser(-0.36, 0, 0);
      if (!c.cri && t > 0.9) {
        c.cri = 1;
        Retrouvailles.crier(k, e, 0.55);
      }
      if (t > 2.2) va('va');
    } else {
      if (!o || o.dead || o.adieu || t > 42) return false;
      const d = Sphere.distance(e.p, o.p),
        pres = MOUVEMENTS[k] ? MOUVEMENTS[k].d + 0.006 : (cxW(k, e, 1) + cxW(k, o, 1)) * 1.05;
      if (c.et === 'va') {
        const court = d < 0.13 && d > pres * 1.35;
        poser(court ? -0.2 : -0.08, 0, court ? 0.8 : 0);
        aller(o.p, v * (court ? 2.3 : 1.3));
        if (d < pres * 1.12) va('nez');
      } else {
        /* nez contre nez, puis on fait le tour l'un de l'autre du regard */
        tourner(o.p);
        poser(0.1 + 0.07 * Math.sin(t * 5), t > 2.4 ? 0.35 * Math.sin(t * 2.2) * c.s : 0, 0);
        if (d > pres * 1.8) va('va');
        else if (t > 4.2) return this.finir(k, e, o, c);
      }
    }
    return true;
  }

  /* retrouvés : on reste un moment à se faire la toilette */
  finir(k, e, o, c) {
    if (c.sec && o && (o.cra || o.cax || {}).k === 'cherche') return true;
    e.manque = o.manque = 0;
    if (e.me && o.me) {
      Retrouvailles.attacher(e.me, o.me.id, 0.15);
      Retrouvailles.attacher(o.me, e.me.id, 0.15);
    }
    this.st.retrouves++;
    const F = MOUVEMENTS[k] ? [finirEnvie, lancerEnvie] : [finirMouvement, lancerMouvement];
    F[0](o);
    F[0](e);
    if (k === 'sheep') e.hop = o.hop = 1;
    F[1](k, e, 'ami', { o, v: 'beche' });
    return false;
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && (o.o.cra || o.o.cax);
      if (!c || c.k !== 'cherche') continue;
      const n = c.o && c.o.me ? c.o.me.n : c.absent ? c.absent.n : '';
      if (!n) continue;
      o.t =
        c.et === 'cherche'
          ? `Cherche ${n} des yeux`
          : c.et === 'appelle'
            ? `Appelle ${n}`
            : c.et === 'ecoute'
              ? `Écoute. ${n} ne répondra plus`
              : c.et === 'repond'
                ? `A reconnu la voix ${avecDe(n)}`
                : c.et === 'va'
                  ? `Va retrouver ${n}`
                  : `A retrouvé ${n}`;
    }
  }

  /* dans la fiche */
  fiche(i) {
    let b = null;
    for (const id in i.li || {}) if (i.li[id] >= 0.45 && (!b || i.li[id] > i.li[b])) b = id;
    const a = b && lzQui(+b);
    return a ? ` ${i.s === 'f' ? 'Inquiète' : 'Inquiet'} dès que ${a.n} s’éloigne.` : '';
  }
}
const retrouvailles = new Retrouvailles();
Object.assign(CAD_, { cherche: 80 });
Object.assign(CXD, { cherche: 80 });
Object.assign(CADIT, { cherche: 'cherche quelqu’un des yeux' });
retrouvailles.brancher();
