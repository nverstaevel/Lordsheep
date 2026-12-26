/* ================= v329 : le regard qui se pose =================
   En balade, la caméra n'attend plus qu'une chose soit arrivée pour aller la voir. Elle remarque ce qui commence : un renard qui s'aplatit, un brin dans un bec,
   deux bêtes qui se sont vues de loin. Elle s'approche, elle suit, elle reste jusqu'au bout. Sans un mot. */
class ScenesQuiCommencent extends Systeme {
  /* depuis quand on connaît chaque scène */
  vues = new WeakMap();
  L = [];
  t = 0;
  /* on ne court pas d'une scène à l'autre */
  pas = 0;
  st = { reperees: 0, suivies: 0, jusquAuBout: 0 };
  /* ce qu'on a regardé en dernier compte moins */
  der = [];

  constructor() {
    super('SQC');
  }

  recommencer() {
    this.vues = new WeakMap();
    this.L = [];
    this.der = [];
    this.t = 0;
  }

  /* une scène : un sujet que l'on suit, un objet qui n'existe que tant qu'elle dure, et ce qu'elle vaut */
  proposer(k, e, cle, vit, w) {
    if (!e || !e.p || !cle || e.p.dot(contemplation.vc) < 0.82) return;
    const v = this.vues.get(cle);
    if (v === undefined) {
      this.vues.set(cle, this.h);
      this.st.reperees++;
    } else if (this.h - v > 7) return;
    this.L.push({ k, e, vit, w });
  }

  static ENVIES = new Set([
    'ami',
    'cherche',
    'rencontre',
    'compagnon',
    'loup',
    'jeu',
    'appelle',
    'approche',
    'natal',
    'soiree',
    'halte',
    'averse',
    'bain',
    'egare',
    'exil',
    'voisin'
  ]);

  relever() {
    this.L = [];
    const P = betes.pack;
    if (P && P.prey && P.prey.p) {
      const pr = P.prey;
      this.proposer('chasse', pr, pr, () => P.prey === pr, 3.4);
    }
    for (const f of betes.foxes) {
      const r = f.gibier || f.prey;
      if (r && (f.st === 'stalk' || f.st === 'chase'))
        this.proposer('affut', f, r, () => (f.st === 'stalk' || f.st === 'chase') && (f.gibier || f.prey) === r, 3);
    }
    for (const n of batisseurs.nids) if (n.m && !n.plein && n.m.brin) this.proposer('nid', n.m, n, () => n.m && !n.plein, 2.6);
    for (const r of lapins) if (r.tc) this.proposer('terrier', r, r.tc, () => r.alive && !!r.tc, 1.7);
    for (const e of betes.toutesLesBetes()) {
      const c = e.cra || e.cax;
      if (!c || c.sec || !ScenesQuiCommencent.ENVIES.has(c.k)) continue;
      this.proposer(c.k, e, c, () => e.cra === c || e.cax === c, c.k === 'cherche' ? 3.2 : c.o ? 2 : 1.3);
    }
  }

  vivre(dt) {
    if (relief.play) return;
    this.h = (this.h || 0) + dt;
    if ((this.t -= dt) > 0) return;
    this.t = 0.9;
    if (contemplation.balade && contemplation.idle > 9) this.relever();
    else this.L = [];
  }

  /* la plus belle des scènes qui commencent, près de ce qu'on regarde déjà */
  prochaine(t) {
    if (!this.L.length || t < this.pas) return null;
    let b = null,
      m = 1.1;
    for (const s of this.L) {
      if (!s.vit()) continue;
      const a = Math.acos(clamp(faceAuCiel.dot(s.e.p), -1, 1)),
        n = s.w * (1 - 1.1 * a) * (this.der.includes(s.k) ? 0.45 : 1) * (Horloge.faitNuit(s.e.p) ? 0.55 : 1);
      if (n > m) {
        m = n;
        b = s;
      }
    }
    if (!b) return null;
    this.L = [];
    this.pas = t + 45;
    this.der.push(b.k);
    if (this.der.length > 2) this.der.shift();
    this.st.suivies++;
    const q = b.e.p.clone();
    return { k: b.k, p: b.e.p, q, t: 0, c: 1, vit: b.vit, e: b.e };
  }
}
const scenesQuiCommencent = new ScenesQuiCommencent();
scenesQuiCommencent.brancher();
