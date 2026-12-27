/* ================= v170 : la mémoire des lieux =================
   Les sentiers s'usaient déjà sous les pas ; maintenant ils restent d'une visite à l'autre. Chaque troupeau a son arbre, celui où l'on va quand il pleut, et la terre s'y creuse. Et là où la meute a pris quelqu'un, on ne vient plus brouter : on fait le tour, une année, deux années. L'herbe, elle, y pousse très haut. */
class MemoireDesLieux extends Systeme {
  on = 1;
  st = {};
  t = 30;
  vt = 0;
  pose = 0;
  seed = null;

  constructor() {
    super('LMR');
  }

  recommencer() {
    this.st = {};
    this.pose = 0;
    this.t = 30;
    this.vt = 3;
    this.C = null;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play || !vieDesPlantes.on) return;
    if (!this.pose) {
      this.pose = 1;
      if (memoireDePlanete.m.SE && rouvrirLesSentiers(memoireDePlanete.m.SE)) {
        for (let i = 0; i < vgG.length; i++) if (vgG[i]) vgB[i] = vgG[i] * 255;
        vgTex.needsUpdate = true;
      }
    }
    if ((this.t -= dt) <= 0) {
      this.t = 60;
      garderLesSentiers();
    }
    if ((this.vt -= dt) <= 0) {
      this.vt = 1.2;
      if (this.lister().length) {
        for (const s of betes.flock) seMefierDesLieux('sheep', s);
        for (const e of contemplation.walkers) if (e.kind === 'deer') seMefierDesLieux('deer', e);
        for (const d of this.C) {
          const g = Sphere.plusProche(herbes, d.p, 0.1, g => g.amount < 1);
          if (g) g.amount = Math.min(1, g.amount + 0.02);
        }
      }
      for (const e of [...betes.flock, ...contemplation.walkers])
        if (e.z3 && e.z3.on && (e.z3.k === 'shelter' || e.z3.k === 'shade')) userLeSol(e.p, 0.05);
    }
  }

  relire(L) {
    for (const o of L) {
      const e = o.o;
      if (e && e.lm_a && e.z3 && (e.z3.k === 'shelter' || e.z3.k === 'shade')) o.t = 'C’est leur arbre. Toujours le même';
    }
  }

  raconter(L) {
    if (!this.on || !memoireDePlanete.m || positionDeVue.d > 18) return;
    for (const d of this.lister())
      if (d.p.dot(contemplation.vc) > 0.97)
        L.push({ k: 'lieu', p: d.p, o: d, t: 'Les loups ont pris quelqu’un ici. On n’y vient plus, et l’herbe est haute' });
  }

  noterVu(s, e) {
    this.st[s] = (this.st[s] || 0) + 1;
    noterMouvementVu(s, e);
  }

  danger(p, v = 1) {
    const D = lmDG();
    if (!D || !this.on) return;
    const o = D.find(d => depuisTroisNombres(d.p).dot(p) > Math.cos(0.1));
    if (o) {
      o.v = Math.min(1.6, o.v + v * 0.5);
      o.a = memoireDePlanete.m.an;
    } else D.push({ p: enTroisNombres(p), v, a: memoireDePlanete.m.an });
    if (D.length > 7) D.sort((a, b) => b.v - a.v).pop();
    memoireDePlanete.sale = 1;
    this.C = null;
  }

  /* ce qu'il en reste : la peur s'use avec les années */
  lister() {
    if (!this.C || this.Ca !== memoireDePlanete.m.an) {
      this.Ca = memoireDePlanete.m.an;
      const D = lmDG();
      for (let i = D.length - 1; i >= 0; i--) if (D[i].v * Math.pow(0.55, memoireDePlanete.m.an - D[i].a) < 0.2) D.splice(i, 1);
      this.C = D.map(d => ({ p: depuisTroisNombres(d.p), v: d.v * Math.pow(0.55, memoireDePlanete.m.an - d.a), d }));
    }
    return this.C;
  }

  effrayer(q) {
    let s = 0;
    if (!this.on || !memoireDePlanete.m) return 0;
    for (const d of this.lister()) {
      const a = Sphere.distance(d.p, q);
      if (a < 0.15) s = Math.max(s, d.v * (1 - a / 0.15));
    }
    return s;
  }

  arbre(lead, r) {
    const ok = t => t.amt >= 1.5 && !t.dead,
      pres = Sphere.plusProche(arbres, lead.p, r, ok);
    if (!this.on || !memoireDePlanete.m) return pres;
    const A = lmAB(),
      k = lead.hd ? 'm' : lead.kind || 'x';
    let b = null,
      bn = 0;
    for (const x of A)
      if (x.k === k && x.n > bn) {
        const p = depuisTroisNombres(x.p);
        if (p.dot(lead.p) > Math.cos(r * 1.9)) {
          const t = Sphere.plusProche(arbres, p, 0.012, ok);
          if (t) {
            b = t;
            bn = x.n;
            x.vu = 1;
          }
        }
      }
    const t = b || pres;
    if (!t) return null;
    const o = A.find(x => x.k === k && depuisTroisNombres(x.p).dot(t.p) > Math.cos(0.012));
    if (o) {
      o.n++;
      if (o.n === 3) {
        memoireDePlanete.noter(
          '🌳',
          k === 'm'
            ? 'Les moutons ont maintenant leur arbre. Ils y retournent sans réfléchir.'
            : 'La harde a son arbre. La terre s’est creusée dessous.'
        );
      }
      if (o.n >= 3) {
        lead.lm_a = 1;
        this.noterVu('lmarbre', lead);
      }
    } else {
      A.push({ k, p: enTroisNombres(t.p), n: 1 });
      if (A.length > 10) A.sort((x, y) => y.n - x.n).pop();
    }
    memoireDePlanete.sale = 1;
    return t;
  }
}
const memoireDesLieux = new MemoireDesLieux();
const LMW = 512,
  LMH = 256;

const lmDG = () => memoireDePlanete.m && (memoireDePlanete.m.DG = memoireDePlanete.m.DG || []),
  lmAB = () => memoireDePlanete.m && (memoireDePlanete.m.AB = memoireDePlanete.m.AB || []);
/* ----- les sentiers, serrés dans une phrase : une case, une usure ----- */
function lmSerre() {
  const c = new Float32Array(LMW * LMH),
    kx = VGW / LMW,
    ky = VGH / LMH;
  for (let y = 0; y < VGH; y++)
    for (let x = 0; x < VGW; x++) {
      const v = vgG[y * VGW + x];
      if (v < 0.12) continue;
      const j = Math.floor(y / ky) * LMW + Math.floor(x / kx);
      if (v > c[j]) c[j] = v;
    }
  const L = [];
  for (let i = 0; i < c.length; i++) if (c[i] > 0.16) L.push(i);
  L.sort((a, b) => c[b] - c[a]);
  return L.slice(0, 900)
    .sort((a, b) => a - b)
    .map((i, n, A) => (i - (n ? A[n - 1] : 0)).toString(36) + '.' + Math.min(9, Math.floor(c[i] * 10)))
    .join(',');
}
function rouvrirLesSentiers(s) {
  let i = 0,
    n = 0;
  for (const x of String(s).split(',')) {
    const [d, v] = x.split('.'),
      k = parseInt(d, 36);
    if (!Number.isFinite(k)) break;
    i += k;
    if (i >= LMW * LMH) break;
    const y = Math.floor(i / LMW),
      la = ((y + 0.5) / LMH - 0.5) * Math.PI,
      lo = (((i % LMW) + 0.5) / LMW - 0.5) * TAU,
      p = new V3(Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo));
    if (vgAt(p) < v / 10) userLeSol(p, Math.max(0, +v / 10 - vgAt(p)) * 0.8);
    n++;
  }
  return n;
}
function garderLesSentiers() {
  if (!memoireDePlanete.on || !vieDesPlantes.on || !memoireDePlanete.m) return;
  memoireDePlanete.m.SE = lmSerre();
  memoireDePlanete.sale = 1;
}
/* ----- les endroits où il s'est passé quelque chose ----- */

/* un but : on en change s'il mène là-bas */
function lmBut(f) {
  let q = f();
  for (let i = 0; i < 3 && q && memoireDesLieux.effrayer(q) > 0.12; i++) {
    const r = f();
    if (r && memoireDesLieux.effrayer(r) < memoireDesLieux.effrayer(q)) q = r;
  }
  return q && memoireDesLieux.effrayer(q) > 0.5 ? null : q;
}
/* ----- l'arbre du troupeau ----- */

/* ----- passer près de là : on s'arrête, on lève la tête, on fait le tour ----- */
function seMefierDesLieux(k, e) {
  if (e.lm_m > caracteres.t || e.lamb || e.fa) return;
  const s = memoireDesLieux.effrayer(e.p);
  if (s < 0.1) return;
  e.lm_m = caracteres.t + rnd(40, 80);
  if (e.cra || !estLibrePourUneEnvie(k, e)) return;
  let d = null,
    b = 0.16;
  for (const x of memoireDesLieux.lister()) {
    const a = Sphere.distance(x.p, e.p);
    if (a < b) {
      b = a;
      d = x;
    }
  }
  if (!d) return;
  const c = lancerEnvie(k, e, 'mefie', { lieu: d.p });
  if (c) {
    const K = MOUVEMENTS[k].ok(e);
    for (const a of [0.13, 0.09, 0.06]) {
      const q = betes.fuirLoinDe(e, d, a);
      if (K(q)) {
        c.fuit = q;
        break;
      }
    }
    if (!c.fuit) c.fuit = Sphere.autourDe(e.p, 0.12, q => K(q) && memoireDesLieux.effrayer(q) < s - 0.15, 40);
  }
}
function lmMefieQ(k, e, c, dt, q, pas, face) {
  const t = c.t;
  if (t < 3.4) {
    face(c.lieu);
    q.h = -0.4 + 0.04 * Math.sin(t * 3);
    q.y = t < 1.4 ? 0 : 0.5 * Math.sin((t - 1.4) * 3.2);
    if (e.rg) e.rg.a = Math.max(e.rg.a, 0.3);
    if (t > 1 && !c.lm_d) {
      c.lm_d = 1;
      memoireDesLieux.noterVu('lmmefie', e);
    }
    return false;
  }
  if (c.fuit && t < 11 && Sphere.distance(e.p, c.fuit) > 0.02) {
    pas(c.fuit, MOUVEMENTS[k].v * 1.15);
    q.h = -0.15;
    q.y = 0.4 * Math.sin(t * 1.7);
    return false;
  }
  return true;
}
Object.assign(CAD_, { mefie: 13 });
Object.assign(CADIT, { mefie: 'se souvient : ici, c’était dangereux' });
memoireDesLieux.brancher();
