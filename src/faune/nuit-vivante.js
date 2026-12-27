/* ================= v239 : la nuit vivante =================
   Quand tout dort, tout ne dort pas. Dans chaque troupeau, quelqu'un veille, debout ; une brindille craque, il tourne la tête ; plus tard un autre se lève et prend sa place.
   Les nuits d'été, quelques lucioles viennent tourner autour des dormeurs, et s'y posent. Et le matin, on ne se réveille plus tous ensemble : un d'abord, puis son voisin. */
class NuitVivante extends Systeme {
  on = 1;
  G = new Map();
  t = 0;
  F = [];
  st = {};
  vu = {};
  cr = 8;
  ff = 0;
  p = null;

  constructor() {
    super('NVT');
  }

  recommencer() {
    this.G.clear();
    this.F = [];
    this.st = {};
    this.vu = {};
    this.p = null;
    this.ff = 0;
  }

  vivre(dt) {
    if (!this.on || relief.play || !memoireDePlanete.on) return;
    this.t += dt;
    if ((this.s1 = (this.s1 || 0) - dt) <= 0) {
      this.s1 = 1;
      const V = new Set();
      for (const hd of betes.herds) {
        V.add(hd);
        this.tourner(
          hd,
          betes.flock.filter(s => s.hd === hd)
        );
      }
      const H9 = new Map();
      for (const e of contemplation.walkers)
        if (e.kind === 'deer') {
          const c = e.hc || 0;
          if (!H9.has(c)) H9.set(c, []);
          H9.get(c).push(e);
        }
      for (const [c, M] of H9) {
        V.add(c);
        this.tourner(c, M);
      }
      for (const [c, g] of this.G)
        if (!V.has(c)) {
          if (g.e) g.e.nvE = null;
          this.G.delete(c);
        }
      let b = null,
        bd = Math.cos(0.14);
      for (const g of this.G.values())
        if (g.e) {
          const d = g.e.p.dot(contemplation.vc);
          if (d > bd) {
            bd = d;
            b = g;
          }
        }
      this.p = b;
    }
    const g = this.p;
    if (g && g.e && (this.cr -= dt) <= 0) {
      this.cr = rnd(9, 19);
      if (positionDeVue.d < 18) {
        /* un petit bruit, quelque part ; le veilleur, lui, l'a entendu */ const x = Sphere.plusProche(
          [...betes.hogs, ...betes.foxes, ...lapins.filter(r => r.alive && !r.held), ...betes.frogs],
          g.e.p,
          0.22,
          e => e.moving
        );
        g.bp.copy(x ? x.p : Sphere.decaler(g.e.p, rnd(0.05, 0.12), rnd(0, TAU), _nvA));
        g.br = this.t + rnd(2.4, 4.2);
        Sons.bruit(x && Math.random() < 0.5 ? 'gratte' : 'crac', g.bp);
      }
    }
    /* un soupir de dormeur, l'air froid le montre */
    if (g && (this.so = (this.so || 2) - dt) <= 0) {
      this.so = rnd(1.1, 2.6);
      const e = pick(g.M);
      if (e && e !== g.e && e.head && positionDeVue.d < 16 && ecosysteme.si !== 1) {
        _nvA.copy(e.p).addScaledVector(e.head, 0.011).normalize();
        lancerParticule(0, _nvA.clone().multiplyScalar(Planete.rayonDuSol(_nvA) + 0.06), _nvA, 0.02, 0.1, 1.7, 0.026, '#dfe8f4', -0.05);
      }
    }
    const et = g && g.e && ecosysteme.si === 1 && !Planete.pleut(g.e.p) && g.M.length > 2;
    this.ff = clamp(this.ff + (et ? dt / 5 : -dt / 3), 0, 1);
    if (et && !this.F.length)
      this.F = Array.from({ length: NVN }, (_, i) => ({
        i,
        p: Sphere.decaler(g.e.p, rnd(0.02, 0.08), rnd(0, TAU), new V3()),
        y: rnd(0.2, 0.5),
        a: rnd(0, TAU),
        s: rnd(0.5, 1),
        po: 0,
        t: rnd(3, 12),
        c: null
      }));
    if (this.ff <= 0) this.F = [];
    for (const f of this.F) {
      f.t -= dt;
      if (f.t <= 0) {
        if (f.po) {
          f.po = 0;
          f.c = null;
          f.t = rnd(5, 13);
        } else if (g && Math.random() < 0.55) {
          f.c = pick(g.M);
          f.po = 1;
          f.t = rnd(6, 12);
        } else f.t = rnd(3, 8);
      }
      f.a += dt * f.s * (0.7 + 0.5 * Math.sin(this.t * 0.6 + f.i));
      const c = f.c && !f.c.dead ? f.c.p : g && g.e ? g.M[f.i % g.M.length].p : f.p;
      Sphere.decaler(c, f.po ? 0.0035 : 0.035 + 0.02 * Math.sin(this.t * 0.4 + f.i * 2), f.a, _nvA);
      const v = _nvA.distanceTo(f.p);
      f.p.lerp(_nvA, Math.min(1, dt * (f.po ? 1 : 0.8) * Math.min(1, 0.03 / Math.max(v, 0.004)))).normalize();
      const w = f.po ? (f.c && f.c.kind ? 0.3 : 0.345) : 0.42 + 0.14 * Math.sin(this.t * 0.9 + f.i * 1.7);
      f.y += (w - f.y) * Math.min(1, dt * 0.9);
      if (f.po && f.t < 5 && f.p.dot(c) > Math.cos(0.006)) this.noterVu('nvluciole', f.p);
    }
  }

  dessiner(rdt, now) {
    nvLu.count = nvHa.count = 0;
    if (!this.F.length || relief.play || positionDeVue.d > 22) return;
    for (const f of this.F) {
      if (f.p.dot(contemplation.vc) < 0.8) continue;
      const b = Math.pow(0.5 + 0.5 * Math.sin(now * 1.7 + f.i * 0.55), 2.2) * this.ff,
        r = Planete.rayonDuSol(f.p) + f.y;
      Dessin.repereEn(f.p, directionStable(f.p), r, 0.8 + 0.3 * b);
      Dessin.ajouter(nvLu, _zM, _nvK.setRGB(0.95 * (0.2 + b), 1 * (0.2 + b), 0.42 * (0.2 + b)));
      Dessin.ajouter(nvHa, _zM, _nvK.setRGB(0.75 * b, 0.9 * b, 0.22 * b));
    }
    for (const m of [nvLu, nvHa])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  relire(L) {
    for (const o of L) if (o.o && o.o.nvE) o.t = (o.o.me ? o.o.me.n + ' veille' : 'Quelqu’un veille') + '. Les autres peuvent dormir';
  }

  signaler(L) {
    const g = this.p;
    if (g && g.e && Horloge.faitNuit(g.e.p)) L.push({ k: g.e.hd ? 'sheep' : 'deer', p: g.e.p, d: 13, w: 12 });
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (p.dot(contemplation.vc) < 0.965 || positionDeVue.d > 20 || this.vu[k] > caracteres.t) return;
    this.vu[k] = caracteres.t + 170;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* dormir encore un peu : le matinal ouvre l'œil le premier, le rêveur le dernier */
  dort(e) {
    if (Horloge.faitNuit(e.p)) {
      e.nvN = caracteres.t;
      return true;
    }
    if (!this.on || !(e.nvN > 0) || e.run > 0 || e.al > 0 || e.nvE) return false;
    if (e.nvD === undefined) {
      const n = motDeCaractere(e);
      e.nvD = n === 'matinal' ? 0 : n === 'reveur' || n === 'calme' ? rnd(6, 9) : rnd(1.2, 7);
    }
    if (caracteres.t - e.nvN < e.nvD) return true;
    e.nvN = 0;
    e.nvD = undefined;
    if (e.p.dot(contemplation.vc) > 0.98) this.noterVu('nvreveil', e.p);
    return false;
  }

  /* celui qui veille : debout, la tête haute, il écoute */
  poser(e, q) {
    if (!e.nvE || !(q.f > 0.4) || e.cra || e.cax) return q;
    const g = e.nvE,
      t = this.t,
      o = Object.assign({}, q);
    o.f = 0;
    o.h = -0.3 + 0.05 * Math.sin(t * 0.7);
    if (g.br > t) {
      o.h = -0.46;
      if (e.head) {
        _nvA.copy(g.bp).addScaledVector(e.p, -e.p.dot(g.bp));
        if (_nvA.lengthSq() > 1e-10) {
          _nvA.normalize();
          _nvB.crossVectors(e.p, e.head).normalize();
          o.y = clamp(Math.atan2(_nvA.dot(_nvB), _nvA.dot(e.head)) / 1.1, -1.15, 1.15);
        }
      }
    } else o.y = 0.85 * Math.sin(t * 0.31 + g.n * 2) * Sphere.adoucir(0.1, 0.5, Math.abs(Math.sin(t * 0.23 + g.n)));
    return o;
  }

  tourner(k, M) {
    let g = this.G.get(k);
    const D = M.filter(e => !e.lamb && !e.fa && !e.adieu && !e.dead && Horloge.faitNuit(e.p));
    if (D.length < 3) {
      if (g) {
        if (g.e) g.e.nvE = null;
        this.G.delete(k);
      }
      return;
    }
    if (!g) this.G.set(k, (g = { e: null, n: 0, t: 0, br: 0, bp: new V3(), M: D }));
    g.M = D;
    g.t -= 1;
    const dehors = !g.e || !D.includes(g.e) || g.e.run > 0 || g.e.al > 0;
    if (!dehors && g.t > 0) return;
    const old = g.e;
    if (old) old.nvE = null;
    const L = D.filter(e => e !== old && e.st === 'rest');
    if (!L.length) {
      g.e = null;
      return;
    }
    const s = L.sort(
      (a, b) => (motDeCaractere(b) === 'prudent' ? 1 : 0) - (motDeCaractere(a) === 'prudent' ? 1 : 0) || (a.nvC || 0) - (b.nvC || 0)
    )[0];
    g.e = s;
    s.nvE = g;
    s.nvC = caracteres.t;
    g.n++;
    g.t = rnd(14, 22);
    if (old && !dehors) {
      g.br = this.t + 2.4;
      g.bp.copy(old.p);
      this.noterVu('nvreleve', s.p);
    } else this.noterVu('nvveille', s.p);
  }
}
const nuitVivante = new NuitVivante();
const NVN = SUR_TELEPHONE ? 9 : 16,
  _nvA = new V3(),
  _nvB = new V3(),
  _nvK = new THREE.Color();
const nvLu = Forme.enNombre(
    new THREE.IcosahedronGeometry(0.014, 1),
    NVN,
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...LUEUR })
  ),
  nvHa = Forme.enNombre(
    new THREE.IcosahedronGeometry(0.052, 1),
    NVN,
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false, ...LUEUR })
  );

nuitVivante.brancher();
