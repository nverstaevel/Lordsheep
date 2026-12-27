/* ================= v339 : passer la main =================
   Le vieux meneur s'arrête plus souvent, et se retourne pour voir qui suit. Un jour il cède sa place : les têtes se lèvent, un à un on vient le saluer.
   Après, celui qui mène revient le chercher du regard ; et quand il ne sait plus, il va lui demander. */
class PasserLaMain extends Systeme {
  t = 5;
  st = { doutes: 0, passages: 0, saluts: 0, conseils: 0 };

  constructor() {
    super('PLM');
  }

  recommencer() {
    this.t = 5;
    for (const k in this.st) this.st[k] = 0;
  }

  static chef(k, e) {
    return k === 'sheep' ? e.hd && e.hd.lead : k === 'deer' && e.hc && e.hc.G ? mnBiche(e.hc.G) : null;
  }

  static siens(k, e) {
    return k === 'sheep'
      ? betes.flock.filter(x => x.hd === e.hd && !x.lamb)
      : contemplation.walkers.filter(x => x.kind === 'deer' && x.hc === e.hc && !x.fa);
  }

  vivre(dt) {
    if (relief.play || !memoireDePlanete.on || (this.t -= dt) > 0) return;
    this.t = 4;
    const vus = new Set();
    for (const e of [...betes.flock, ...contemplation.walkers]) {
      const k = e.kind === 'deer' ? 'deer' : e.hd ? 'sheep' : null;
      if (!k || e.lamb || e.fa) continue;
      const c = PasserLaMain.chef(k, e),
        cle = k === 'sheep' ? e.hd : e.hc;
      if (!c || vus.has(cle)) continue;
      vus.add(cle);
      this.veiller(k, c, cle);
    }
    for (const a of [...betes.flock, ...contemplation.walkers]) if (a.plmS) this.approcher(a.kind === 'deer' ? 'deer' : 'sheep', a, 4);
  }

  veiller(k, c, cle) {
    if (cle.plm && cle.plm !== c && !cle.plm.dead && !cle.plm.adieu && cle.plm.vag > 0.5 && !(c.vag > 0.5)) this.saluer(k, cle.plm, c);
    cle.plm = c;
    if (c.p.dot(contemplation.vc) < 0.8 || !Retrouvailles.libre(k, c)) return;
    if (c.vag > 0.3) {
      /* le doute : il s'arrête, et compte ceux qui suivent */
      if (c.moving && Math.random() < 0.3 * c.vag) {
        const r = lancerEnvie(k, c, 'doute', { d: 7 });
        if (r) this.st.doutes++;
      }
      return;
    }
    /* le jeune meneur va demander à l'ancien */
    cle.plc = (cle.plc ?? rnd(20, 60)) - 4;
    if (cle.plc > 0) return;
    const a = PasserLaMain.siens(k, c).find(x => x !== c && x.vag > 0.55 && Retrouvailles.libre(k, x) && Sphere.distance(x.p, c.p) < 0.3);
    cle.plc = a ? rnd(70, 130) : 20;
    if (!a) return;
    const r = lancerEnvie(k, c, 'ami', { o: a, d: 13 });
    if (!r) return;
    r.v = 'museau';
    this.st.conseils++;
    if (a.me && c.me) Retrouvailles.attacher(c.me, a.me.id, 0.1);
  }

  /* la place est passée : chacun regarde, puis trois d'entre eux viennent toucher l'ancien du nez */
  saluer(k, a, b) {
    this.st.passages++;
    const L = PasserLaMain.siens(k, a).filter(x => x !== a && x !== b);
    for (const x of L) {
      const o = x.rg && x.rg.vs;
      if (!o) continue;
      o.at = 0.3 + Sphere.distance(x.p, a.p) * 6;
      o.ay = yeuxVivants.angle(x, a.p);
    }
    a.plmS = L.sort((x, y) => Sphere.distance(x.p, a.p) - Sphere.distance(y.p, a.p)).slice(0, 4);
    a.plmN = 0;
    a.plmT = 0;
  }

  tenir(k, e, c, dt, { tourner, poser }) {
    c.ph = 1;
    c.te = (c.te || 0) + dt;
    if (!c.v) c.v = PasserLaMain.siens(k, e).filter(x => x !== e);
    const x = c.v[Math.floor(c.te / 1.7) % Math.max(1, c.v.length)];
    if (x && c.te > 0.6) tourner(x.p);
    poser(-0.28 + 0.06 * Math.sin(c.te * 3), 0.4 * Math.sin(c.te * 1.8) * c.s, 0);
    return c.te < 6.5;
  }

  /* les saluts, l'un après l'autre */
  approcher(k, a, dt) {
    if (!a.plmS || !a.plmS.length) return;
    if ((a.plmT -= dt) > 0) return;
    a.plmT = 9;
    a.plmN = (a.plmN || 0) + 1;
    const i = a.plmS.findIndex(x => !x.dead && !x.adieu && Retrouvailles.libre(k, x) && Sphere.distance(x.p, a.p) < 0.35);
    if (i < 0) {
      a.plmT = 4;
      if (a.plmN > 40) a.plmS = null;
      return;
    }
    const x = a.plmS.splice(i, 1)[0];
    const r = lancerEnvie(k, x, 'ami', { o: a, d: 12 });
    if (r) {
      r.v = 'museau';
      this.st.saluts++;
    }
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && o.o.cra;
      if (c && c.k === 'doute') o.t = 'S’arrête, et regarde qui le suit encore';
    }
  }
}
const passerLaMain = new PasserLaMain();
Object.assign(CAD_, { doute: 7 });
Object.assign(CXD, { doute: 7 });
Object.assign(CADIT, { doute: 'regarde qui le suit encore' });
passerLaMain.brancher();
