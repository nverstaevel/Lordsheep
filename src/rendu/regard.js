/* ================= v114 : le regard =================
   En balade, la caméra sait ce qui se passe. Chaque scène s'annonce ; elle garde la plus rare, la plus proche, la mieux éclairée, cherche un angle dégagé, s'approche en douceur, reste, puis recule. */
class RegardPose {
  on = 0;
  S = [];
  n = {};
  vu = {};
  t = 0;
  pause = 14;
  v = 0;
  o = null;
  hist = [];
  to = null;

  noter(k, p) {
    if (!p || !p.isVector3 || relief.play || !(p.lengthSq() > 0.5)) return;
    this.n[k] = (this.n[k] || 0) + 1;
    const S = this.S,
      o = S.find(o => o.k === k && o.p.dot(p) > 0.995);
    if (o) {
      o.t = 0;
      o.c++;
      return;
    }
    {
      const q = p.clone().normalize();
      S.push({ k, p: q, q, t: 0, c: 1 });
    }
    if (S.length > 40) S.shift();
    if (this.o && this.o.q.dot(p) > 0.996) {
      this.o.t0 = clamp(this.o.tenu + 8, this.o.t0, 34);
    }
  }

  sonner(o) {
    /* ce que vaut une scène, à cet instant */
    const a = Math.acos(clamp(faceAuCiel.dot(o.q), -1, 1));
    if (a > 1.1 || o.t > 8 - a * 3) return 0;
    const nu = Horloge.partDeNuit(o.q),
      vu = this.vu[o.k];
    if (vu && this.t - vu < 260) return 0;
    return (
      (1 + 2.6 / (1 + Math.log(1 + this.n[o.k]))) *
      (PAGES_DU_CARNET['s_' + o.k] && !contemplation.book['s_' + o.k] ? 1.5 : 1) *
      (1 - a * 0.45) *
      (nu > 0.5 && !RGNUIT.test(o.k) ? 0.4 : 1) *
      (1 + Math.min(3, o.c - 1) * 0.1)
    );
  }

  prendre(o) {
    /* une scène qui commence sait déjà qui la joue */
    const s = o.e ? { k: o.k, p: o.e.p, o: o.e } : rgdSujet(o),
      k = s ? s.k : '',
      q = s ? s.p : o.p,
      e = (s && s.o) || {},
      h = Planete.altitude(o.q),
      gr = RGG.includes(k);
    this.o = {
      k: o.k,
      s,
      p: q,
      q: o.q.clone(),
      t0: rnd(15, 22),
      tenu: 0,
      tot: 0,
      arr: 0,
      d: gr ? 14.4 : h < -0.02 ? 13 : rnd(12, 12.9),
      N: rgdAngle(
        o.q,
        [e.h, e.head, e.vh].find(v => v && v.isVector3)
      ),
      nu: Horloge.faitNuit(o.q),
      vit: o.vit || null,
      reste: 0
    };
    this.vu[o.k] = this.t;
    this.v *= 0.3;
    this.dv = promenade.on ? promenade.vd || 0 : 0;
    promenade.nf = 0;
    promenade.pl = null;
    contemplation.camTg = { k: 'scene', p: this.o.q, d: this.o.d, w: 1 };
  }

  lacher() {
    this.hist.push(this.o.k);
    if (this.hist.length > 30) this.hist.shift();
    this.o = null;
    this.pause = rnd(9, 18);
    contemplation.camTg = null;
    contemplation.camT = rnd(5, 9);
    contemplation.camD = rnd(16.5, 19);
  }

  cadrer(rdt) {
    let o = this.o;
    const pris = contemplation.camTg && contemplation.camTg.k === 'scene';
    if (o && !pris) {
      this.o = o = null;
      this.pause = 10;
    }
    if (!o) {
      /* ce qui commence n'attend pas : la promenade reprendra après */
      let b = scenesQuiCommencent.prochaine(this.t);
      if (((this.pause -= rdt) > 0 || promenade.garder()) && !b) return false;
      let m = b ? 99 : 1.35;
      for (const x of this.S) {
        const n = this.sonner(x);
        if (n > m) {
          m = n;
          b = x;
        }
      }
      if (!b) {
        this.pause = 0.5;
        return false;
      }
      this.prendre(b);
      o = this.o;
    }
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;

    o.tot += rdt;
    /* on suit la bête, un peu devant elle */
    if (o.s && o.p.isVector3) {
      if (o.p.dot(o.q) < 0.97) o.fin = 1;
      else o.q.lerp(o.p, Math.min(1, rdt * 1.6)).normalize();
    }
    const a = Math.acos(clamp(faceAuCiel.dot(o.q), -1, 1)),
      vm = Math.min(0.3, a * 0.7 + 0.004);
    this.v += clamp(vm - this.v, -rdt * 0.5, rdt * 0.11);
    if (a > 1e-4) {
      _ca.crossVectors(faceAuCiel, o.q);
      if (_ca.lengthSq() > 1e-10) {
        _cqq.setFromAxisAngle(_ca.normalize(), Math.min(a, rdt * this.v));
        faceAuCiel.applyQuaternion(_cqq).normalize();
        nordDeLaVue.applyQuaternion(_cqq);
      }
    }
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    {
      const N = o.N;
      N.addScaledVector(faceAuCiel, -faceAuCiel.dot(N));
      if (N.lengthSq() > 0.01) {
        N.normalize();
        if (o.arr) N.applyAxisAngle(faceAuCiel, rdt * 0.011);
        _ca.crossVectors(nordDeLaVue, N);
        const g = Math.atan2(_ca.dot(faceAuCiel), nordDeLaVue.dot(N));
        this.r = (this.r || 0) + clamp(clamp(g * 0.5, -0.3, 0.3) - (this.r || 0), -rdt * 0.16, rdt * 0.16);
        nordDeLaVue.applyAxisAngle(faceAuCiel, this.r * rdt);
      }
    }
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    Regard.relireLesAngles();
    /* on prend un peu de hauteur en chemin, on descend en arrivant */
    const dv = clamp((o.d + Math.min(3.2, a * 5.5) - positionDeVue.d) * 0.55, -1.5, 1.2);
    this.dv += clamp(dv - this.dv, -rdt * 0.9, rdt * 0.9);
    positionDeVue.d = Math.max(zMin(), positionDeVue.d + this.dv * rdt);
    if (!o.arr && a < 0.035 && Math.abs(positionDeVue.d - o.d) < 0.9) {
      o.arr = 1;
      /* ce qui commence se regarde en silence */
      if (!o.vit && PAGES_DU_CARNET['s_' + o.k]) Carnet.inscrire('s_' + o.k);
      if (!o.vit && !contemplation.evQ.includes(o.k)) contemplation.evQ.unshift(o.k);
    }
    if (o.arr) o.tenu += rdt;
    /* on reste jusqu'au bout, et encore un instant après */
    if (o.vit) {
      if (o.vit()) o.reste = 0;
      else if ((o.reste += rdt) > 4) {
        o.fin = 1;
        if (o.arr) scenesQuiCommencent.st.jusquAuBout++;
      }
    }
    if (o.fin || (o.vit ? o.tot > 80 : o.tenu > o.t0 || o.tot > 48)) this.lacher();
    return true;
  }

  avancer(rdt) {
    this.t += rdt;
    for (const o of this.S) o.t += rdt;
    if (this.S.length && this.S[0].t > 14) this.S.shift();
  }
}
const regardPose = new RegardPose();
const RGG = ['eleph', 'whale', 'orque', 'manta', 'girafe', 'camel', 'calmar', 'boeufmusque', 'gnou', 'hippo'],
  RGNUIT = /lun|luciol|ff|nuit|hibou|chouette|bio|aurore|verluisant|belledenuit|sphinx|paon|roussette|chauve|calmar|ponte|corail/i;

function rgdSujet(o) {
  /* qui joue la scène : la bête la plus proche, qu'on ne quittera plus */
  let b = null,
    d = 0.035;
  for (const l of contemplation.lookAll()) {
    const a = Sphere.distance(l.p, o.q);
    if (a < d) {
      d = a;
      b = l;
    }
  }
  return b;
}
function rgdAngle(q, vis) {
  /* d'où regarder : pas d'arbre devant, le soleil de côté, et tourner le moins possible */
  const A = new V3(),
    B = new V3(),
    T = arbres.filter(t => !t.dead && t.p.dot(q) > 0.93);
  let best = 0,
    bs = 1e9;
  for (let i = 0; i < 16; i++) {
    const g = ((i - 8) * TAU) / 16;
    A.copy(nordDeLaVue).addScaledVector(q, -nordDeLaVue.dot(q)).normalize().applyAxisAngle(q, g);
    B.crossVectors(q, A);
    let c = Math.abs(g) * 0.55;
    for (const t of T) {
      const x = t.p.dot(B),
        y = -t.p.dot(A);
      if (y > 0.01 && y < 0.36 && Math.abs(x) < 0.05 + 0.03 * y) c += y < 0.16 ? 1.6 : 0.9 * (1 - (y - 0.16) * 3);
    }
    const s = directionDuSoleil.dot(A);
    c += s > 0.35 ? (s - 0.35) * 1.2 : 0;
    if (vis) c += Math.abs(vis.dot(A)) * 0.35;
    if (c < bs) {
      bs = c;
      best = g;
    }
  }
  return A.copy(nordDeLaVue).addScaledVector(q, -nordDeLaVue.dot(q)).normalize().applyAxisAngle(q, best).clone();
}
