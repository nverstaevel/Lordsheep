/* ================= v171 : les langages =================
   Un cri d'alarme veut dire quelque chose : « ça marche » ou « ça vole ». D'une espèce à l'autre, on se comprend : on lève la tête, on répète, et le cri fait le tour du pré. Mais le geai crie aussi pour rien, et ceux qu'il a trompés finissent par ne plus l'écouter.
   Chacun a sa voix, toujours la même. Et la nuit, quand la meute hurle, quelqu'un répond, de l'autre bout du monde. */
class Langages extends Systeme {
  on = 1;
  st = {};
  t = 0;
  cd = 12;
  Q = [];
  fx = 60;
  M = null;
  W = [];
  dit = {};

  constructor() {
    super('LGS');
  }

  recommencer() {
    this.st = {};
    this.Q = [];
    this.M = null;
    this.W = [];
    this.cd = 12;
    this.fx = 60;
    this.hu = 0;
    lgIM.count = 0;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play) return;
    this.cd -= dt;
    this.fx -= dt;
    if (this.M && (this.M.t += dt) > 9) this.M = null;
    if (this.Q.length) {
      const R = [];
      for (const q of this.Q)
        if ((q.t -= dt) > 0) R.push(q);
        else if (q.loin) {
          const e = q.e;
          _lgP.copy(e.p);
          Sons.voix('loupblanc', e.p, '', 0.55);
          this.W.push({ p: e.p.clone(), t: 0, c: '#cfe0ff', k: 'loupblanc' });
          if (e.rg) e.rg.a = 1;
          this.noterVu('lgreponse', betes.wolves[0] || e);
        } else (this.Q2 = this.Q2 || []).push(q);
      this.Q = R;
      if (this.Q2 && this.Q2.length) {
        const L = this.Q2;
        this.Q2 = [];
        for (const q of L) q.cri ? this.crier(q.k, q.e, q.mot, q.th, q.gen, q.faux) : this.entendre(q);
      }
      this.repere();
    }
    if ((this.t -= dt) > 0) return;
    this.t = 0.5;
    this.repondre();
    if (this.M || this.cd > 0) return;
    for (const [th, mot] of lgPeurs()) {
      if (th.p.dot(contemplation.vc) < 0.75) continue;
      let b = null,
        bk,
        bd = Math.cos(0.15);
      for (const k in LGK)
        for (const e of LGK[k].L()) {
          const d = e.p.dot(th.p);
          if (d > bd && !Horloge.faitNuit(e.p) && (!th.prey || th.prey !== e)) {
            bd = d;
            b = e;
            bk = k;
          }
        }
      if (b) {
        this.cd = rnd(30, 50);
        this.crier(bk, b, mot, th, 0, 0);
        return;
      }
    }
    /* le geai s'ennuie, ou veut un gland */
    if (this.fx <= 0) {
      this.fx = rnd(140, 260);
      const j = LGK.geai.L().find(j => j.p.dot(contemplation.vc) > 0.85 && !Horloge.faitNuit(j.p) && j.st === 'arbre');
      if (j) {
        this.cd = 20;
        j.lg_f = caracteres.t + 6;
        this.crier('geai', j, 'sol', null, 0, 1);
      }
    }
  }

  dessiner(rdt) {
    let i = 0;
    for (const w of this.W) {
      w.t += rdt;
      if (w.t > 1.7 || w.p.dot(contemplation.vc) < 0.6) continue;
      const k = w.t / 1.7,
        r = 0.12 + 1.5 * k;
      _lgQ.setFromUnitVectors(_lgZ, w.p);
      _lgM.compose(_lgP.copy(w.p).multiplyScalar(Planete.rayonDuSol(w.p) + 0.16), _lgQ, _lgS.set(r, r, r));
      lgIM.setMatrixAt(i, _lgM);
      lgIM.setColorAt(i, _lgC.set(w.c));
      i++;
    }
    if (this.W.length && this.W[0].t > 1.7) this.W.shift();
    lgIM.count = i;
    lgIM.visible = i > 0;
    if (i) {
      lgIM.instanceMatrix.needsUpdate = true;
      lgIM.instanceColor.needsUpdate = true;
    }
  }

  relire(L) {
    for (const o of L) {
      const e = o.o;
      if (!e) continue;
      if (e.lg_f > caracteres.t) o.t = 'Le geai crie au loup. Il n’y a pas de loup';
      else if (e.lg_t > caracteres.t && !(e.al > 0))
        o.t =
          `A compris le cri d${/^[aeéi]/.test((LGK[e.lg_d] || {}).n || '') ? 'e l’' : 'u '}${(LGK[e.lg_d] || {}).n || 'voisin'} : ${e.lg_m === 'ciel' ? 'ça vole' : 'ça marche'}`.replace(
            'du marmotte',
            'de la marmotte'
          );
    }
  }

  noterVu(s, e) {
    this.st[s] = (this.st[s] || 0) + 1;
    noterMouvementVu(s, e);
  }

  /* un cri part : on l'entend, on le voit courir */
  crier(k, e, mot, th, gen, faux, de) {
    const K = LGK[k];
    if (!K || !e || !e.p) return;
    this.W.push({ p: e.p.clone(), t: 0, c: mot === 'ciel' ? '#8fd0ff' : '#ffd27a', k });
    if (this.W.length > 5) this.W.shift();
    Sons.voix(K.v, e.p, '', 0.8 * Math.pow(0.75, gen));
    if (k === 'geai') e.cr = 1.6;
    if (th && e.head) Animal.orienter(e, th.p, 0.6);
    const G = this.M || (this.M = { t: 0, S: [], mot, faux, th });
    if (!G.S.includes(k)) G.S.push(k);
    let j = 0;
    for (const o in LGK) {
      if (G.S.includes(o)) continue;
      const L = LGK[o]
        .L()
        .filter(x => x.p.dot(e.p) > Math.cos(K.r))
        .sort((a, b) => b.p.dot(e.p) - a.p.dot(e.p))
        .slice(0, 4);
      if (!L.length) continue;
      G.S.push(o);
      L.forEach((x, i) =>
        this.Q.push({
          t: 0.5 + j * 0.55 + i * 0.22 + rnd(0, 0.3),
          k: o,
          e: x,
          mot,
          th,
          gen: gen + 1,
          faux,
          de: k,
          1: i === 0,
          src: e.p.clone()
        })
      );
      j++;
    }
  }

  /* entendre : comprendre, regarder, parfois répéter */
  entendre(q) {
    const { k, e } = q;
    if (!e.p || e.dead || e.alive === false) return;
    const doute = q.de === 'geai' && lgCroit(k) < 0.35;
    if (q[1] && q.de === 'geai') lgApprend(k, !q.faux);
    if (doute) {
      if (q[1]) this.noterVu('lgmenteur', e);
      if (e.rg) e.rg.a = Math.max(e.rg.a, 0.25);
      return;
    }
    if (e.rg) e.rg.a = Math.max(e.rg.a, 0.9);
    if ((k === 'sheep' || k === 'deer') && estLibrePourUneEnvie(k, e)) {
      if (e.cra) finirEnvie(e);
      lancerEnvie(k, e, 'ecoute', {
        lieu: q.mot === 'ciel' ? new V3().copy(e.p).addScaledVector(e.head, 0.1).normalize() : q.src,
        haut: q.mot === 'ciel'
      });
    } else if (k === 'rabbit' && !(e.jay > 0)) {
      e.jay = rnd(0.8, 1.4);
      e.jth = q.th || null;
    } else if (k === 'boar' && e.head) Animal.orienter(e, q.src, 0.7);
    e.lg_t = caracteres.t + 5;
    e.lg_m = q.mot;
    e.lg_d = q.de;
    if (q[1] && q.gen >= 1) this.noterVu(q.mot === 'ciel' ? 'lgciel' : 'lgsol', e);
    if (q[1] && q.gen < 3 && Math.random() < 0.75)
      this.Q.push({ t: rnd(0.7, 1.3), cri: 1, k, e, mot: q.mot, th: q.th, gen: q.gen, faux: q.faux });
  }

  /* celui qui chassait se sait découvert */
  repere() {
    const M = this.M;
    if (!M || M.faux || M.vex || M.S.length < 3 || !M.th) return;
    M.vex = 1;
    const f = M.th;
    if (betes.foxes.includes(f) && f.st === 'stalk') {
      f.st = 'sit';
      f.t = 4;
      f.cd = rnd(20, 35);
      f.vole = null;
      this.noterVu('lgrepere', f);
    } else if (betes.wolves.includes(f) && betes.pack.st === 'hunt' && betes.pack.ph === 'stalk' && Math.random() < 0.35) {
      const P = betes.pack;
      P.st = 'roam';
      P.cd = rnd(25, 45);
      P.prey = null;
      P.tg = null;
      this.noterVu('lgrepere', f);
    } else if (f === alliances.L && ['rampe', 'affut'].includes(f.st)) {
      f.st = 'rode';
      f.tg = null;
      f.prey = null;
      f.cd = rnd(25, 45);
      f.vexe = 4;
      this.noterVu('lgrepere', f);
    }
  }

  /* la réponse, de l'autre bout de la planète */
  repondre() {
    const P = betes.pack,
      h = P && P.st === 'howl';
    if (h && !this.hu) {
      this.hu = 1;
      const W = toundra.on && toundra.W ? toundra.W.L[0] : null;
      if (W) this.Q.push({ t: 5.8, loin: 1, e: W });
    }
    if (!h) this.hu = 0;
  }
}
const langages = new Langages();

/* la voix de chacun : un peu plus grave, un peu plus claire, pour toujours */
function lgTon(p) {
  const e = p && memoireDePlanete.on && memoireDePlanete.P ? memoireDePlanete.P.get(p) : null,
    i = e && e.me;
  return i ? 0.9 + 0.22 * (((i.id * 7919) % 101) / 101) : rnd(0.95, 1.06);
}
/* qui parle, qui entend */
const LGK = {
  geai: { n: 'geai', L: () => (alliances.on ? alliances.J : []), v: 'geai', r: 0.28 },
  marmotte: {
    n: 'marmotte',
    L: () => (alliances.on && alliances.M ? alliances.M.S.filter(m => m.st !== 'in') : []),
    v: 'marmotte',
    r: 0.26
  },
  sheep: { n: 'mouton', L: () => betes.flock.filter(e => !e.lamb), v: 'sheep', r: 0.2 },
  deer: { n: 'cerf', L: () => contemplation.walkers.filter(e => e.kind === 'deer' && !e.fa), v: 'deer', r: 0.24 },
  rabbit: { n: 'lapin', L: () => lapins.filter(r => r.alive && !r.held), v: 'rabbit', r: 0.12 },
  boar: { n: 'sanglier', L: () => betesDesPays.boars, v: 'boar', r: 0.16 },
  squirrel: { n: 'écureuil', L: () => betes.squirrels.filter(s => s.p), v: 'squirrel', r: 0.18 }
};
const LGP = {
  geai: 'Les geais',
  marmotte: 'Les marmottes',
  sheep: 'Les moutons',
  deer: 'Les cerfs',
  rabbit: 'Les lapins',
  boar: 'Les sangliers',
  squirrel: 'Les écureuils'
};
const lgFoi = () => memoireDePlanete.m && (memoireDePlanete.m.LG = memoireDePlanete.m.LG || {}),
  lgCroit = k => {
    const F = lgFoi();
    return !F || F[k] === undefined ? 0.8 : F[k];
  };
function lgApprend(k, vrai) {
  const F = lgFoi();
  if (!F || k === 'geai') return;
  const a = lgCroit(k),
    b = clamp(a + (vrai ? 0.2 : -0.1), 0, 1);
  F[k] = +b.toFixed(2);
  memoireDePlanete.sale = 1;
  if (a >= 0.35 && b < 0.35) memoireDePlanete.noter('📣', `${LGP[k]} n’écoutent plus le geai. Il a crié trop souvent pour rien.`);
  else if (a < 0.35 && b >= 0.35) memoireDePlanete.noter('📣', `${LGP[k]} écoutent de nouveau le geai. Cette fois, c’était vrai.`);
}
/* ce qui fait peur, maintenant : au sol, ou dans le ciel */
function lgPeurs() {
  const D = alliances.on ? alliances.D.map(e => [e, 'sol']) : [];
  if (betes.pack && betes.pack.st === 'hunt' && betes.wolves[0]) D.push([betes.wolves[0], 'sol']);
  const E = betes.eagle;
  if (E && ['dive', 'chasse', 'carry'].includes(E.st)) D.push([E, 'ciel']);
  return D;
}

const lgMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }),
  lgIM = new THREE.InstancedMesh(new THREE.RingGeometry(0.93, 1, 40), lgMat, 5),
  _lgM = new THREE.Matrix4(),
  _lgQ = new THREE.Quaternion(),
  _lgC = new THREE.Color(),
  _lgS = new V3(),
  _lgZ = new V3(0, 0, 1),
  _lgP = new V3();
lgIM.frustumCulled = false;
lgIM.count = 0;
for (let i = 0; i < 5; i++) lgIM.setColorAt(i, WHITE);
scene.add(lgIM);
Object.assign(CAD_, { ecoute: 8 });
Object.assign(CADIT, { ecoute: 'a entendu quelque chose' });
langages.brancher();
