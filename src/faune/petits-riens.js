/* ================= v87 : les petits riens =================
   Entre les grandes scènes, une vie discrète : on bâille, on éternue, on se gratte, on suit un papillon des yeux.
   Un geste s'ajoute à la pose (rgStep), il se dessine avec la bête (rgPut) et s'efface dès qu'elle s'en va. */
class PetitsRiens {
  on = 0;
  L = [];
  cd = 4;
  n = {};
  st = {};
  F = null;
  ch = 0;
  att = null;
  file = [];

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  partir(k, e, g, o) {
    if (!e.rg || e.rg.rn || e.rnj) return null;
    if (g === 'feuille' || g === 'queue') {
      this.jeu(e, g);
      return e.rnj;
    }
    if (g === 'passe' && !(o && o.o)) {
      const b = rnOiseau(e.p);
      if (!b) return null;
      o = { ...o, o: b };
    }
    const G = {
      k: g,
      e,
      b: k,
      t: 0,
      d: RND[g] * rnd(0.92, 1.08),
      s: Math.random() < 0.5 ? -1 : 1,
      fr: -9,
      nz: new V3(),
      M: new THREE.Matrix4(),
      ph: rnd(0, 9),
      gen: 0,
      ...o
    };
    if (g === 'papillon') G.c = ['#ff9a3c', '#6cb8ff', '#ffe066', '#ff8fb8', '#ffffff'][(Math.random() * 5) | 0];
    e.rg.rn = G;
    e.rnc = 0;
    this.L.push(G);
    return G;
  }

  choisir(k, e, dort) {
    const C = rnPeut(k, e, dort)
      .map(g => [(this.n[g] || 0) + rnd(0, 1.6), g])
      .sort((a, b) => a[0] - b[0]);
    const g = C[0][1];
    this.n[g] = (this.n[g] || 0) + 1;
    return g;
  }

  jeu(f, g) {
    const G = {
      k: 'jeu',
      b: 'fox',
      e: f,
      g,
      t: 0,
      d: RND.jeu,
      q: {},
      tete: 0,
      fr: -9,
      nz: new V3(),
      M: new THREE.Matrix4(),
      gen: 0,
      st: 'vu',
      s: Math.random() < 0.5 ? -1 : 1
    };
    if (g === 'feuille') {
      const q = Sphere.autourDe(f.p, 0.045, q => Planete.convientAuxFleurs(q) && Sphere.distance(q, f.p) > 0.03, 12);
      if (!q) return;
      this.F = {
        p: q,
        a: q.clone(),
        b: q.clone(),
        k: 1,
        y: 0,
        h: Sphere.capAuHasard(q),
        c: ['#e8862a', '#d94f2a', '#f0b83a', '#7fb04a'][(Math.random() * 4) | 0],
        ph: rnd(0, 9),
        n: 0,
        v: 1
      };
      G.n = 2 + ((Math.random() * 2) | 0);
    }
    f.rnj = f.rg.rn = G;
    f.st = 'sit';
    f.moving = 0;
    f.tg = null;
    this.L.push(G);
  }

  finirJeu(f) {
    const G = f.rnj;
    f.rnj = null;
    if (G) rnFin(G);
    f.st = 'sit';
    f.t = rnd(3, 6);
    f.tg = null;
    f.moving = 0;
    f.rnc = 0;
    if (this.F) this.F.va = 1;
    return false;
  }

  /* dans la boucle des renards ; vrai tant que le jeu le tient */
  renard(f, dt) {
    const G = f.rnj;
    if (!this.on || !G || f.rg.rn !== G || G.t > 45 || Planete.pleut(f.p)) return this.finirJeu(f);
    G.p = (G.p || 0) + dt;
    f.moving = 0;
    f.sniff = 0;
    f.cd = Math.max(f.cd || 0, 8);
    const va = s => {
      G.st = s;
      G.p = 0;
    };
    if (G.g === 'queue') {
      if (G.st === 'vu') {
        f.st = 'sit';
        G.q = { y: 1.2 * G.s, h: 0.1 };
        if (G.p > 1.4) va('tourne');
      } else if (G.st === 'tourne') {
        f.st = 'walk';
        const w = 5.6 * rnBosse(G.p, 0, 0.5, 3.3, 3.9);
        G.q = { y: 1.25 * G.s, h: 0.3, g: 0.6, tp: 0.5 };
        _rA.crossVectors(f.p, f.head);
        f.head
          .multiplyScalar(Math.cos(w * dt))
          .addScaledVector(_rA, G.s * Math.sin(w * dt))
          .normalize();
        _rA.copy(f.p).addScaledVector(f.head, 0.0035 * w * dt);
        if (Planete.convientAuxFleurs(_rA.normalize())) {
          f.p.copy(_rA);
          f.head.addScaledVector(f.p, -f.p.dot(f.head)).normalize();
          f.moving = 1;
        }
        if (G.p > 3.9) {
          this.noter('tournequeue', f.p);
          va('etourdi');
        }
      } else {
        f.st = 'sit';
        G.tete = Math.max(0, 1 - G.p / 2.8);
        G.q = { h: 0.2, y: 0.25 * Math.sin(G.p * 4.2) * G.tete };
        if (G.p > 3.2) return this.finirJeu(f);
      }
      return true;
    }
    const F = this.F;
    if (!F) return this.finirJeu(f);
    const d = Sphere.distance(f.p, F.p);
    if (G.st === 'vu') {
      f.st = 'stalk';
      Animal.orienter(f, F.p, Math.min(1, dt * 5));
      G.q = { f: 0.4, h: 0.3, y: 0, tp: 0.3 * Math.sin(G.p * 14) };
      if (G.p > 1.5) va('court');
    } else if (G.st === 'court') {
      f.st = 'walk';
      G.q = { g: 1, h: 0.1, y: 0, tp: 0.5, f: 0 };
      Animal.marcherVers(f, F.p, 0.05, dt, Planete.estTerre);
      f.moving = 1;
      if (F.k >= 1 && F.n < G.n && d < 0.022) {
        F.n++;
        const o = Sphere.autourDe(F.p, 0.06, q => Planete.convientAuxFleurs(q) && Sphere.distance(q, f.p) > 0.035, 14);
        if (o) {
          F.a.copy(F.p);
          F.b.copy(o);
          F.k = 0;
          Sons.bruit('flap', F.p);
        }
      }
      if ((F.k >= 1 && d < 0.016) || G.p > 9) {
        F.n >= G.n || G.p > 9 ? va('attrape') : va('vu');
      }
    } else if (G.st === 'attrape') {
      f.st = 'stalk';
      Animal.orienter(f, F.p, Math.min(1, dt * 6));
      G.q = { h: 1.1, f: 0.3, y: 0 };
      if (G.p > 1) {
        F.sur = f;
        va('coiffe');
        this.noter('jeufeuille', f.p);
      }
    } else {
      f.st = 'sit';
      G.q = { h: G.p > 3.2 ? 0 : -0.1, y: G.p > 3.4 && G.p < 4 ? 0.7 * Math.sin(G.p * 30) : 0.15 * Math.sin(G.p * 2) };
      if (G.p > 3.5) {
        F.sur = null;
        if (!F.va) {
          F.va = 1;
          F.a.copy(f.p);
          Sphere.decaler(f.p, 0.05, G.s, F.b);
          F.k = 0;
        }
      }
      if (G.p > 4.4) return this.finirJeu(f);
    }
    return true;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    for (const G of this.L) {
      if (G.fini || G.k === 'jeu' || G.k === 'reve') continue;
      const e = G.e;
      if (rnAlerte(G) || (G.p0 && Sphere.distance(G.p0, e.p) > 0.03)) {
        rnFin(G);
        continue;
      }
      if (!G.p0) {
        G.p0 = e.p.clone();
        G.h0 = e.head.clone();
      } else {
        e.p.copy(G.p0);
        e.head.copy(G.h0);
        if (e.t > 0) e.t += dt;
      }
      e.moving = 0;
    }
  }

  chercher(rdt) {
    for (const f of this.file) f.t -= rdt;
    for (const f of this.file.filter(f => f.t <= 0))
      if (rnVu(f.e)) {
        this.partir(f.b, f.e, f.k, { gen: f.gen, o: f.o });
      }
    this.file = this.file.filter(f => f.t > 0);
    if (this.att) {
      const A = this.att;
      A.t += rdt;
      if (A.t > 8 || !A.e.p) {
        this.att = null;
        if (!A.re && (!confortDeVue.fol || confortDeVue.fol.p === A.e.p)) {
          this.voir();
          if (this.att) this.att.re = 1;
        }
      } else if (A.t > 1.6 && rnVu(A.e) && A.e.p.dot(faceAuCiel) > 0.9995) {
        const L = rnBetes().find(x => x[1] === A.e);
        if (L) {
          this.partir(L[0], L[1], this.choisir(...L));
          this.att = null;
          this.cd = 5;
        }
      }
      return;
    }
    this.rv = (this.rv || 0) - rdt;
    if ((this.cd -= rdt) > 0 || this.L.length > 2 || plongee.on || positionDeVue.d > 17.5) return;
    this.cd = rnd(1.4, 3.2);
    const fo = confortDeVue.fol && confortDeVue.fol.p,
      L = rnBetes().filter(
        ([, e, d]) =>
          rnVu(e) &&
          !e.rg.rn &&
          (e.rnc === undefined || e.rnc > 10) &&
          (!d || !(this.rv > 0)) &&
          e.p.dot(contemplation.vc) > 0.9 &&
          (e.vp || e.p).distanceTo(_rA.copy(camera.position).normalize()) < 0.5
      );
    if (!L.length) return;
    const x = L.map(x => [rnd(0, 1) * (x[1].p === fo ? 4 : 1) * (x[2] ? 0.5 : 1), x]).sort((a, b) => b[0] - a[0])[0][1],
      g = this.choisir(...x);
    if (g === 'reve') this.rv = rnd(9, 15);
    if (g === 'passe') {
      const o = rnOiseau(x[1].p);
      if (!o) return;
      let n = 0;
      for (const [k, e, d] of L)
        if (k === x[0] && !d && Sphere.distance(e.p, x[1].p) < 0.14 && n < 6) {
          this.file.push({ t: rnd(0, 0.7), b: k, e, k: 'passe', o, gen: 0 });
          n++;
        }
      if (n > 2) this.noter('touspasse', x[1].p);
    } else this.partir(x[0], x[1], g);
  }

  temps(G, rdt) {
    const e = G.e,
      a = G.t;
    G.t += rdt;
    const passe = x => a < x && G.t >= x;
    if (G.k === 'jeu') return;
    if (G.t > G.d || rnAlerte(G) || (G.t > 0.5 && czIm - G.fr > 20) || e.alive === false || e.et || e.ot) {
      rnFin(G);
      return;
    }
    if (G.k === 'baille') {
      if (passe(0.9)) {
        this.noter(G.gen ? 'contagion' : 'baille', e.p);
        Sons.bruit(G.b === 'sheep' || G.b === 'kid' ? 'bailleh' : 'baille', e.p);
      }
      if (passe(1.9) && G.gen < 3) {
        let n = 0;
        for (const [k, o, d] of rnBetes())
          if (
            k === G.b &&
            o !== e &&
            !d &&
            n < 2 &&
            rnVu(o) &&
            !o.rg.rn &&
            (o.rnc === undefined || o.rnc > 8) &&
            Sphere.distance(o.p, e.p) < 0.13 &&
            Math.random() < 0.8
          ) {
            this.file.push({ t: rnd(0.5, 1.8), b: k, e: o, k: 'baille', gen: G.gen + 1 });
            n++;
          }
      }
    } else if (G.k === 'atchoum') {
      if (passe(1.9)) {
        this.noter('atchoum', e.p);
        Sons.bruit('atchoum', e.p);
        _rA.copy(G.nz).normalize();
        lancerGerbe(0, _rA.clone(), ['#ffffff', '#dff4ff'], 7, 0.5, 0.7, 0.5, 0.025, 2.5);
        for (const [k, o] of rnBetes())
          if (o !== e && rnVu(o) && !o.rg.rn && Sphere.distance(o.p, e.p) < 0.1)
            this.file.push({ t: rnd(0.15, 0.5), b: k, e: o, k: 'voir', o: { p: e.p }, gen: 0 });
      }
    } else if (G.k === 'gratte') {
      if (passe(1.2)) {
        this.noter('grattepuce', e.p);
        Sons.bruit('gratte', e.p);
      }
      if (G.t > 0.8 && G.t < 3 && Math.random() < rdt * 5)
        lancerGerbe(0, e.p, [{ sheep: '#ffffff', wolf: '#8a93b8', fox: '#f0a050' }[G.b] || '#c0a080'], 1, 0.5, 0.6, 0.7, 0.018, 1);
    } else if (GQT[G.k]) {
      if (passe(GQS[G.k])) this.noter(G.k, e.p);
    } else if (G.k === 'etire') {
      if (passe(0.05) && e.rg) {
        e.rg.et = 1.9;
        e.rg.gq_b = G.b;
      }
    } else if (G.k === 'reve') {
      if (passe(1.5)) this.noter('revecourt', e.p);
    } else if (G.k === 'roulade') {
      if (passe(2)) this.noter('roulade', e.p);
      if (G.t > 1.4 && G.t < 4.2 && Math.random() < rdt * 5) lancerGerbe(0, e.p, ['#8ccf5a', '#b5a58a'], 1, 0.6, 0.7, 0.5, 0.02, 2);
    } else if (G.k === 'flocon') {
      if (passe(4.6)) {
        rnFin(G);
        this.partir(G.b, e, 'atchoum');
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of rnAll) m.count = 0;
    if (this.on && !relief.play && mode === 'cozy') {
      if (!enPause) {
        for (const S of [
          betes.flock,
          contemplation.walkers,
          betes.foxes,
          betes.wolves,
          betes.bears,
          betesDesPays.boars,
          betesDesPays.kids,
          ruisseauxVivants.X || []
        ])
          for (const e of S) if (e.rnc !== undefined) e.rnc += rdt;
        if (alliances.L && alliances.L.rnc !== undefined) alliances.L.rnc += rdt;
        for (const G of this.L) this.temps(G, rdt);
        this.L = this.L.filter(G => !G.fini);
        this.chercher(rdt);
      }
      for (const G of this.L) {
        if (czIm - G.fr > 1 || !G.S || Regard.estCache(G.e.p)) continue;
        if (G.k === 'baille') {
          const u = rnDoux(rnBosse(G.t, 0.5, 1.3, 2.1, 2.7));
          if (u > 0.04 && G.bz) {
            const z = G.S.bo;
            _rM.copy(G.M).setPosition(G.bz);
            _rN.makeTranslation(0, -z * 0.3 * u, -z * 0.5);
            _rM.multiply(_rN).scale(_rC.set(z * 0.8, z * 0.95 * u, z * 0.85));
            Dessin.ajouter(rnBou, _rM);
          }
        } else if (G.k === 'papillon') rnPap(G, enPause ? 0 : rdt);
        else if (G.k === 'flocon') rnFlo(G, rdt);
      }
      const F = this.F;
      if (F) {
        F.k = Math.min(1, F.k + (enPause ? 0 : rdt) / 0.9);
        if (F.va && F.k >= 1 && (F.v -= rdt * 0.7) <= 0) this.F = null;
        else {
          F.p.copy(F.a).lerp(F.b, rnDoux(F.k)).normalize();
          const G = F.sur && F.sur.rnj;
          if (G && G.S) {
            Dessin.attacher(_rM, G.M, 0, 0.03, -0.035, 0.15, 0.6);
            const E = _rM.elements,
              s = 1.5 / Math.hypot(E[0], E[1], E[2]);
            _rM.scale(_rC.set(s, s, s));
          } else {
            const v = Math.sin(Math.PI * F.k);
            Dessin.repereEn(
              F.p,
              F.h,
              Planete.rayonDuSol(F.p) + 0.008 + 0.28 * v,
              1.5 * F.v,
              v * 1.2 * Math.sin(now * 7),
              v * 1.4 * Math.sin(now * 5 + 1) + 0.08 * leVent * Math.sin(now * 3),
              now * 2 * v
            );
            _rM.copy(_zM);
          }
          Dessin.ajouter(rnFeu, _rM, _zc.set(F.c));
        }
      }
    }
    for (const m of rnAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  /* la légende dit ce que la bête est en train de faire */
  lire(L) {
    if (!this.L.length) return L;
    for (const o of L)
      for (const G of this.L)
        if (o.p === G.e.p) {
          o.t = G.k === 'jeu' ? rnTJ(G) : RNT[G.k](RNK[G.b][1], G);
          break;
        }
    return L;
  }

  /* toucher une bête tranquille lui donne une idée */
  toucher(p) {
    if (!this.on || plongee.on) return;
    let b = null,
      bd = Math.cos(0.04);
    for (const x of rnBetes()) {
      const d = x[1].p.dot(p);
      if (d > bd && rnVu(x[1]) && !x[1].rg.rn) {
        bd = d;
        b = x;
      }
    }
    if (b && rnVu(b[1])) {
      const g = this.choisir(...b);
      this.partir(b[0], b[1], g);
    }
  }

  voir() {
    const L = rnBetes().filter(x => !x[2]),
      T = L.length ? L : rnBetes();
    if (!T.length) {
      contemplation.noteQ.unshift('Tout le monde est occupé. Un petit rien, ça ne se commande pas');
      return;
    }
    const K = [...new Set(T.map(x => x[0]))];
    const k = K[this.ch++ % K.length],
      C = T.filter(x => x[0] === k).sort((a, b) => b[1].p.dot(directionDuSoleil) - a[1].p.dot(directionDuSoleil)),
      x = C[0];
    Regard.suivre({ k: k === 'kid' ? 'boar' : k, p: x[1].p, o: x[1], t: RNK[k][1] + ' ne fait rien. Regardez bien' });
    confortDeVue.zd = 12.7;
    this.att = { e: x[1], t: 0 };
  }
}
const petitsRiens = new PetitsRiens();
const _rA = new V3(),
  _rB = new V3(),
  _rC = new V3(),
  _rM = new THREE.Matrix4(),
  _rN = new THREE.Matrix4();
const RND = {
  baille: 3.4,
  atchoum: 3.2,
  gratte: 3.8,
  papillon: 11,
  flocon: 5.4,
  passe: 5.5,
  voir: 1.7,
  reve: 4.5,
  roulade: 5.6,
  etire: 2.1,
  jeu: 99
};
const RNK = {
  sheep: ['mouton', 'Le mouton'],
  deer: ['cerf', 'Le cerf'],
  camel: ['dromadaire', 'Le dromadaire'],
  fox: ['renard', 'Le renard'],
  wolf: ['loup', 'Le loup'],
  bear: ['ours', 'L’ours'],
  boar: ['laie', 'La laie'],
  kid: ['marcassin', 'Le marcassin'],
  ibex: ['bouquetin', 'Le bouquetin'],
  lynx: ['lynx', 'Le lynx']
};
const RNT = {
  baille: n => n + ' bâille à s’en décrocher la mâchoire',
  atchoum: (n, g) => (g.t < 1.9 ? n + ' va éternuer… attendez…' : 'Atchoum !'),
  gratte: n => n + ' se gratte. Oui, là, juste là',
  papillon: (n, g) =>
    g.pose ? n + ' ne bouge plus : on lui a confié un papillon' : g.t > g.d - 2.2 ? 'Il est reparti' : n + ' suit un papillon des yeux',
  flocon: (n, g) => (g.t < 2.4 ? n + ' regarde tomber un flocon' : 'Un flocon, juste sur le nez'),
  passe: () => 'Tout le monde regarde passer les oiseaux',
  voir: n => n + ' se retourne : qui a fait ce bruit ?',
  reve: n => n + ' rêve. Ses pattes courent toutes seules',
  roulade: n => n + ' se roule sur le dos, sans raison',
  etire: n => n + ' s’étire de tout son long'
};

/* qui est là, et assez tranquille pour un petit rien */
function rnBetes() {
  const L = [],
    a = (k, e, dort) => {
      if (e && e.head) L.push([k, e, !!dort]);
    };
  for (const s of betes.flock)
    if (!(s.al > 0) && ['rest', 'graze', 'idle'].includes(s.st)) a('sheep', s, s.st === 'rest' && Horloge.faitNuit(s.p));
  for (const e of contemplation.walkers)
    if (
      (e.kind === 'deer' || e.kind === 'camel') &&
      !(e.al > 0) &&
      !(e.run > 0) &&
      !(e.cap > 0) &&
      !e.duel &&
      !e.z3 &&
      e.nais === undefined &&
      !e.adieu &&
      ['rest', 'graze', 'walk', 'idle', 'look'].includes(e.st)
    )
      a(e.kind, e, e.st === 'rest' && Horloge.faitNuit(e.p));
  for (const f of betes.foxes)
    if (!f.tan && !f.et && !f.ot && !f.rnj && (f.st === 'sit' || f.st === 'sleep' || (f.st === 'walk' && !(f.cd < 0))))
      a('fox', f, f.st === 'sleep');
  if (betes.pack && !betes.pack.prey && ['rest', 'roam'].includes(betes.pack.st))
    for (const w of betes.wolves)
      if (!w.pj && !(w.agT > 0) && (betes.pack.st === 'roam' || !w.moving)) a('wolf', w, betes.pack.st === 'rest');
  for (const b of betes.bears)
    if (!b.tan && !(b.chase > 0) && !(b.eatT > 0) && !['stand', 'scratch', 'fish', 'roule'].includes(b.st)) a('bear', b, b.st === 'sleep');
  for (const S of betesDesPays.boars) if (['sleep', 'forage', 'root'].includes(S.st)) a('boar', S, S.st === 'sleep');
  for (const k of betesDesPays.kids) if (!k.moving && !(k.hop > 0)) a('kid', k, k.st === 'sleep');
  for (const x of ruisseauxVivants.X || [])
    if (x.k < 0 && !(x.up > 0.05) && !(x.ram > 0) && ['rest', 'look', 'graze'].includes(x.st))
      a('ibex', x, x.st === 'rest' && Horloge.faitNuit(x.p));
  if (alliances.L && ['affut0', 'toilette', 'dort', 'rode'].includes(alliances.L.st) && !alliances.L.moving)
    a('lynx', alliances.L, alliances.L.st === 'dort');
  return L;
}
/* les oiseaux qui passent au-dessus */
function rnOiseau(p) {
  let b = null,
    bd = Math.cos(0.26);
  const v = (q, y) => {
    const d = q.dot(p);
    if (d > bd && d < 0.9985) {
      bd = d;
      b = { p: q, y };
    }
  };
  for (const f of contemplation.flocks) if (f.st === 'fly' && f.alt < 3) v(f.p, f.alt || 1);
  const E = betes.eagle;
  if (E && E.st !== 'scav') v(E.p, 1.2);
  return b;
}
function rnPeut(k, e, dort) {
  if (dort) return ['reve'];
  const L = ['baille', 'atchoum', 'gratte', 'etire'],
    j = !Horloge.faitNuit(e.p),
    pl = Planete.pleut(e.p);
  if (j && !pl && ecosysteme.si < 2.5 && !Planete.estDesert(e.p) && !Planete.estPolaire(e.p)) L.push('papillon', 'papillon');
  if (ecosysteme.si === 3 && k !== 'camel') L.push('flocon', 'flocon');
  if (j && rnOiseau(e.p)) L.push('passe', 'passe');
  if ((k === 'bear' || k === 'fox' || k === 'lynx') && !pl) L.push('roulade', 'roulade');
  if (k === 'fox' && !pl && Planete.convientAuxFleurs(e.p)) L.push('feuille', 'feuille', 'queue');
  if (GQL[k]) L.push(...GQL[k]);
  return L;
}
const rnVu = e => e.rg && e.rg.vu !== undefined && czIm - e.rg.vu < 3;

function rnFin(G) {
  G.fini = 1;
  if (G.e.rg && G.e.rg.rn === G) G.e.rg.rn = null;
}

/* la pose voulue pendant le geste : elle remplace celle de l'instant */
const rnBosse = (t, a, b, c, d) => (t < a ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : t < d ? 1 - (t - c) / (d - c) : 0),
  rnDoux = x => x * x * (3 - 2 * x);
function rnVers(G, q, y) {
  const e = G.e,
    p = e.vp || e.p;
  _rA.copy(q).addScaledVector(p, -q.dot(p));
  const l = _rA.length();
  if (l < 1e-5) return [0, 0];
  _rA.divideScalar(l);
  _rB.crossVectors(p, e.head).normalize();
  return [clamp(Math.atan2(_rA.dot(_rB), _rA.dot(e.head)) / 1.1, -1.25, 1.25), Math.atan2(y, Math.max(0.05, l * R))];
}
function rnQ(G, q, e) {
  const t = G.t,
    k = G.k,
    o = Object.assign({}, q);
  if (k === 'jeu') return Object.assign(o, G.q);
  const chat = G.b === 'fox' || G.b === 'wolf' || G.b === 'lynx';
  if (k === 'baille') {
    const u = rnDoux(rnBosse(t, 0.2, 1.3, 2.2, 3));
    o.h = 0.05 - 0.62 * u;
    o.y = 0.25 * G.s * u;
  } else if (k === 'atchoum') {
    o.y = 0;
    o.h = t < 1.9 ? -0.12 - 0.17 * Math.min(3, Math.floor(t / 0.62) + 1) : t < 2.35 ? 0.95 : 0.15;
  } else if (k === 'gratte') {
    const u = rnBosse(t, 0, 0.4, 3.3, 3.8);
    if (chat && q.f < 0.3) {
      o.as = 1;
      o.h = 0.35;
      o.y = 0.85 * G.s * u;
    } else {
      o.h = q.f > 0.5 ? 0.2 : 0.5;
      o.y = 1.45 * G.s * u;
    }
  } else if (k === 'papillon' || k === 'flocon') {
    const [y, a] = G.but ? rnVers(G, G.but, G.by) : [0, 0];
    o.y = G.pose ? 0 : y * 0.8;
    o.h = G.pose ? -0.12 : clamp(-a * 0.6, -0.6, 0.25);
  } else if (k === 'passe') {
    const [y, a] = rnVers(G, G.o.p, G.o.y);
    const u = rnBosse(t, 0.1, 0.6, 4.8, 5.4);
    o.y = y * u;
    o.h = -0.12 - 0.42 * clamp(a, 0, 1) * u;
  } else if (k === 'voir') {
    const [y] = rnVers(G, G.o.p, 0);
    o.y = y;
    o.h = -0.08;
  } else if (k === 'roulade') {
    o.f = 0.35;
    o.h = -0.25;
    o.y = 0.5 * Math.sin(t * 3.1);
    o.as = 0;
  } else gqPose(G, q, o);
  return o;
}
/* ce qui va trop vite pour être lissé : la patte qui gratte, le sursaut, le rêve */
function rnVif(G, r, rdt) {
  if (enPause) return;
  const t = G.t,
    k = G.k;
  if (k === 'gratte') {
    const u = rnBosse(t, 0.5, 0.8, 3, 3.3);
    _roul += 0.06 * u * G.s * Math.sin(t * 38);
    r.y += 0.13 * u * Math.sin(t * 38);
    r.h += 0.07 * u * Math.sin(t * 38 + 1);
  } else if (k === 'atchoum') {
    if (t > 1.9 && t < 2.35) {
      r.h += (0.95 - r.h) * Math.min(1, rdt * 26);
      _tilt += 0.16 * Math.sin((Math.PI * (t - 1.9)) / 0.45);
    }
  } else if (k === 'reve') {
    const u = rnBosse(t, 0.3, 0.9, 3.6, 4.4) * (0.55 + 0.45 * Math.sin(t * 2.3));
    r.ph += rdt * 15 * u;
    r.a = Math.max(r.a, 0.42 * u);
    r.y += 0.05 * u * Math.sin(t * 21);
    r.tp += 0.06 * u * Math.sin(t * 17);
    _roul += 0.022 * u * Math.sin(t * 24);
  } else if (k === 'roulade') {
    r.a = Math.max(r.a, 0.34);
    r.ph += rdt * 7;
  } else if (GQT[k]) gqVif(G, r, rdt);
  if (G.gr) grVif(G, r, rdt);
  else if (k === 'jeu' && G.tete) {
    _roul += 0.16 * G.tete * Math.sin(t * 4.2);
  }
}
/* au dessin : le museau et le repère de la tête ; et la roulade, qui fait tourner tout le corps autour de son milieu */
function rnPut(m, r) {
  const G = r.rn,
    S = m.sol;
  if (!S) return;
  G.fr = czIm;
  if (!S.nz) {
    const g = m.userData.lo || m.geometry,
      P = g.attributes.position,
      A = g.attributes.aRig,
      T = [];
    for (let i = 0; i < P.count; i++) if (A.getX(i) === 3) T.push([P.getX(i), P.getY(i), P.getZ(i)]);
    const n = S.nez[0] || [0, 0, 0],
      z0 = Math.min(...T.map(v => v[2])),
      V = T.filter(v => v[2] > n[2] - 0.28 * (n[2] - z0)),
      W = T.filter(v => v[2] > n[2] - 0.5 * (n[2] - z0));
    S.nz = [0, n[1], n[2]];
    const c = Math.min(...V.map(v => v[1])),
      x = Math.max(...V.map(v => Math.abs(v[0])));
    S.bo = clamp(x * 0.72, 0.008, 0.06);
    S.bz = [0, c + S.bo * 0.25, V.reduce((a, v) => Math.min(a, v[2]), 9) * 0.45 + n[2] * 0.55];
  }
  if (G.k === 'roulade') {
    if (!S.cy) {
      const g = m.userData.lo || m.geometry,
        P = g.attributes.position,
        A = g.attributes.aRig;
      let a = 9,
        b = -9;
      for (let i = 0; i < P.count; i++)
        if (A.getX(i) === 0) {
          a = Math.min(a, P.getY(i));
          b = Math.max(b, P.getY(i));
        }
      S.cy = (a + b) / 2;
      S.hy = (b - a) / 2;
    }
    const u = rnDoux(rnBosse(G.t, 0.3, 1.3, 4.3, 5.3)),
      a = G.s * u * (Math.PI * 0.93 + 0.34 * Math.sin(G.t * 4.4));
    _rM.makeRotationZ(a).setPosition(0, S.cy + (S.hy * 0.94 - S.cy) * Math.min(1, u * 1.15), 0);
    _rN.makeTranslation(0, -S.cy, 0);
    _zM.multiply(_rM).multiply(_rN);
  }
  if (!S.nez.length) return;
  const h = r.hf === czIm ? r.hc : r.h,
    l = gjNez(S, S.nz, h, r.y);
  G.nz.copy(_gjV).multiplyScalar(l + Planete.rayonDuSol(_gjV));
  G.M.copy(_zM);
  _sE.set(h > 0 ? h * (1 - S.k) : h * 1.25, r.y * 1.1, 0, 'YXZ');
  _rM.makeRotationFromEuler(_sE);
  G.M.multiply(_rM).setPosition(G.nz);
  G.S = S;
  if (G.k === 'baille') {
    const l = gjNez(S, S.bz, h, r.y);
    (G.bz = G.bz || new V3()).copy(_gjV).multiplyScalar(l + Planete.rayonDuSol(_gjV));
  }
}

/* ---------- le renard et la feuille, le renard et sa queue ---------- */
const rnFeu = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.02, 6, 4), '#ffffff', Forme.placeSimple(0, 0, 0, 0.8, 0.12, 1.35)],
    [Forme.cylindre(0.0014, 0.0014, 0.018, 4), '#6f4a24', Forme.placeSimple(0, 0, -0.032, 1, 1, 1, Math.PI / 2)]
  ]),
  2,
  0.003
);

const rnTJ = G =>
  G.g === 'queue'
    ? G.st === 'vu'
      ? 'Le renard a vu quelque chose. C’est sa queue'
      : G.st === 'tourne'
        ? 'Le renard va l’avoir. Presque'
        : 'Le renard a la tête qui tourne'
    : G.st === 'vu'
      ? 'Le renard guette une feuille'
      : G.st === 'court'
        ? 'Le renard court après une feuille'
        : G.st === 'attrape'
          ? 'Le renard tient sa feuille'
          : 'La feuille a gagné';

/* ---------- ce qu'on dessine en plus : la bouche, le papillon, le flocon ---------- */
const rnBou = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(1, 10, 8), '#5a1f28', Forme.placeSimple(0, 0, 0, 1, 1, 0.75)],
      [Forme.sphere(0.62, 8, 6), '#f08a96', Forme.placeSimple(0, -0.42, 0.34, 1, 0.5, 0.7)]
    ]),
    8
  ),
  rnPaC = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.006, 6, 5), '#3a2a22', Forme.placeSimple(0, 0, 0, 0.7, 0.7, 2.6)],
      [Forme.cylindre(0.0009, 0.0009, 0.016, 3), '#3a2a22', Forme.placeSimple(0.004, 0.005, 0.019, 1, 1, 1, 0.8)],
      [Forme.cylindre(0.0009, 0.0009, 0.016, 3), '#3a2a22', Forme.placeSimple(-0.004, 0.005, 0.019, 1, 1, 1, 0.8)]
    ]),
    3
  );
const rnPaA = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.017, 8, 5), '#ffffff', Forme.placeSimple(k * 0.018, 0, 0.008, 1.1, 0.1, 1)],
        [Forme.sphere(0.012, 8, 5), '#ffffff', Forme.placeSimple(k * 0.013, 0, -0.014, 1.05, 0.1, 1)],
        [Forme.sphere(0.0055, 6, 4), '#3a2a22', Forme.placeSimple(k * 0.027, 0.0008, 0.014, 1, 0.28, 1)]
      ]),
      3
    )
  ),
  rnNei = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2].map(i => [
        Forme.boite(0.03, 0.003, 0.003),
        '#ffffff',
        Forme.placeSimple(0, 0, 0).multiply(new THREE.Matrix4().makeRotationZ((i * Math.PI) / 3))
      ])
    ),
    3
  ),
  rnAll = [rnFeu, rnBou, rnPaC, ...rnPaA, rnNei];
function rnPap(G, rdt) {
  const e = G.e,
    t = G.t,
    p = e.vp || e.p,
    T = G.d,
    vol = G.but || (G.but = p.clone());
  if (!G.w) {
    G.w = G.nz.clone().addScaledVector(p, 0.5);
    _rA.crossVectors(p, e.head);
    G.w.addScaledVector(_rA, 0.7 * G.s);
  }
  _rA.crossVectors(p, e.head).normalize();
  const part = t > T - 2.2,
    pose = t > 4 && !part,
    a = t * 2.1 + G.ph;
  if (part)
    _rB
      .copy(G.nz)
      .addScaledVector(p, (t - T + 2.2) * 0.5)
      .addScaledVector(_rA, -G.s * (t - T + 2.2) * 0.45);
  else if (pose) _rB.copy(G.nz).addScaledVector(p, 0.012);
  else
    _rB
      .copy(G.nz)
      .addScaledVector(p, 0.13 + 0.05 * Math.sin(a * 1.7))
      .addScaledVector(_rA, 0.2 * Math.sin(a))
      .addScaledVector(e.head, 0.12 + 0.06 * Math.cos(a * 1.3));
  const l = G.w.distanceTo(_rB);
  G.w.lerp(_rB, Math.min(1, rdt * (pose ? 4 : 2.6)));
  const pz = pose && l < 0.02;
  if (pz && !G.pose) {
    G.pose = 1;
    petitsRiens.noter('nezpapillon', e.p);
  }
  if (part && G.pose) G.pose = 0;
  vol.copy(G.w).normalize();
  G.by = G.w.length() - G.nz.length();
  if (G.pose) {
    _rM.copy(G.M).setPosition(G.w);
    const E = _rM.elements,
      s = Math.hypot(E[0], E[1], E[2]);
    _rM.scale(_rC.set(1.35 / s, 1.35 / s, 1.35 / s));
  } else {
    Dessin.repereEn(vol, _rC.copy(_rB).sub(G.w).lengthSq() > 1e-7 ? _rC : e.head, G.w.length(), 1.35, -0.25);
    _rM.copy(_zM);
  }
  Dessin.ajouter(rnPaC, _rM);
  const f = G.pose ? 0.75 + 0.55 * Math.sin(t * 2.6) : 0.25 + 0.95 * Math.sin(t * 27);
  for (const [j, k] of [
    [0, 1],
    [1, -1]
  ]) {
    Dessin.attacher(_rN, _rM, 0, 0.003, 0, 0, 0, k * f);
    Dessin.ajouter(rnPaA[j], _rN, _zc.set(G.c));
  }
}
function rnFlo(G, rdt) {
  const p = G.e.vp || G.e.p,
    k = clamp(G.t / 2.4, 0, 1),
    but = G.but || (G.but = p.clone());
  _rA.crossVectors(p, G.e.head);
  _rB
    .copy(G.nz)
    .addScaledVector(p, 0.012 + 0.62 * (1 - k))
    .addScaledVector(_rA, 0.09 * Math.sin(G.t * 2.6 + G.ph) * (1 - k))
    .addScaledVector(G.e.head, 0.1 * (1 - k));
  but.copy(_rB).normalize();
  G.by = _rB.length() - G.nz.length();
  if (k >= 1 && !G.pose) {
    G.pose = 1;
    petitsRiens.noter('floconnez', G.e.p);
  }
  const s = G.t > 4 ? Math.max(0.01, 1 - (G.t - 4) / 1.2) : 1;
  _rM.lookAt(camera.position, _rB, _rA.copy(camera.up));
  _rM.setPosition(_rB);
  _rN.makeRotationZ(k < 1 ? G.t * 1.5 : 3.6);
  _rM.multiply(_rN).scale(_rC.set(s, s, s));
  Dessin.ajouter(rnNei, _rM);
}

/* ---------- la boucle ---------- */
/* le temps du geste, la bête reste où elle est ; un danger, et le geste s'arrête net */
const rnAlerte = G => {
  const e = G.e,
    st = e.st;
  return (
    e.al > 0 ||
    e.run > 0 ||
    e.cap > 0 ||
    e.chase > 0 ||
    ['flee', 'fuite', 'charge', 'saut', 'duel', 'bond'].includes(st) ||
    (G.b === 'wolf' && betes.pack && !!betes.pack.prey) ||
    (G.b === 'ibex' && e.k >= 0)
  );
};

function rnReset() {
  for (const G of petitsRiens.L) rnFin(G);
  for (const f of betes.foxes) f.rnj = null;
  Object.assign(petitsRiens, { on: 1, L: [], cd: 4, n: {}, st: {}, F: null, att: null, file: [] });
  for (const m of rnAll) m.count = 0;
}

$('czpRn').addEventListener('click', () => {
  $('czPanel').hidden = true;
  setSpeed(czMenuSpd || 1);
  czBarSync();
  petitsRiens.voir();
});
