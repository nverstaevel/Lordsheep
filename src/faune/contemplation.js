/* ================= Contemplation : un troupeau sauvage et une meute de loups ================= */
class MoutonSauvage extends Animal {
  seCoucher() {
    const k = ceKind(this),
      L = ceGrp(this).filter(x => x !== this);
    lancerGerbe(0, this.p, ['#e0a03a', '#c8642a', '#9ac05a', '#ffd98a'], 16, 0.8, 1.5, 2.6, 0.055, -0.15);
    cercleDeVie.st.mort++;
    cercleDeVie.fa.mort = (cercleDeVie.fa.mort || 0) + 1;
    this.mort = 1;
    const c = { p: this.p.clone(), t: 165, who: k, h: this.head.clone(), z: this.sc };
    betes.carcass.push(c);
    this.car = c;
    contemplation.evenement('adieu', this.p);
    Carnet.remarquer('adieu', this.p);
    const o = this.von;
    setTimeout(() => {
      o.on = 0;
    }, 7000);
    if (this.kind) this.dead = true;
    else this.succomber();
    if (k === 'stag') {
      const n = L.filter(x => x.sc > 1.1 && !x.stag).sort((a, b) => (b.male ? 1 : 0) - (a.male ? 1 : 0) || b.ag - a.ag)[0];
      if (n) {
        n.stag = true;
        n.youngT = 0;
        contemplation.evenement('releve', n.p);
        Carnet.remarquer('releve', n.p);
        mnVacant(
          'deer',
          L.filter(x => !x.fa && x.me && !x.cra && caLibre('deer', x))
            .sort((a, b) => b.ag - a.ag)
            .slice(0, 2)
        );
      }
    } else if (k === 'sheep' && this.hd.lead === this) {
      const n = L.find(x => !x.lamb);
      if (n) {
        this.hd.lead = n;
        contemplation.evenement('releve', n.p);
        Carnet.remarquer('releve', n.p);
      }
    }
  }
}
class LoupSauvage extends Animal {
  peutAller() {
    return Planete.altitude(this.p) <= NIVEAU_DES_TERRES || this.lost > 4 ? okSwim : Planete.convientALaCourse;
  }

  aPerduSaProie(tp, dt) {
    const d = Sphere.distance(this.p, tp);
    this.lost =
      d > 0.12 && d > (this.ld ?? 9) - 0.002 * dt ? (this.lost || 0) + dt : d < 0.1 ? 0 : Math.max(0, (this.lost || 0) - dt * 0.2);
    this.ld = d;
    if (Planete.altitude(this.p) < 0 && this.moving && Math.random() < dt * 3)
      lancerParticule(2, this.p.clone().multiplyScalar(R + 0.01), this.p, 0, 0, 0.8, 0.1, '#fff');
  }

  jouerAvecPapa(W, dt) {
    if (this.adieu > 0) return false;
    this.pt = (this.pt ?? rnd(2, 6)) - dt;
    if (!this.pj) {
      if (this.pt > 0) return false;
      const A = W.filter(o => !o.pup && !(o.adieu > 0) && !o.moving && Sphere.distance(o.p, this.p) < 0.16);
      if (!A.length) {
        this.pt = 5;
        return false;
      }
      this.pa = pick(A);
      this.pj = 'va';
      this.pt = 9;
      this.pn = 0;
    }
    const a = this.pa;
    if (!a || a.moving || !W.includes(a) || a.adieu > 0) {
      this.pj = null;
      this.pt = rnd(6, 12);
      return false;
    }
    _pfT.copy(a.p).addScaledVector(a.head, -0.034).normalize();
    if (!this.pq) this.pq = new V3();
    if (this.pj === 'va') {
      this.pq.copy(_pfT);
      if (Sphere.distance(this.p, this.pq) < 0.026) {
        this.pj = 'guette';
        this.pt = rnd(0.9, 1.7);
        this.moving = 0;
      } else if (Animal.marcherVers(this, this.pq, 0.015, dt, Planete.convientAuxCerfs) || this.pt <= 0) {
        this.pj = 'guette';
        this.pt = 1;
        this.done = false;
      }
    } else if (this.pj === 'guette') {
      this.moving = 0;
      pfTour(this, a.p, dt, 6);
      if (this.pt <= 0) {
        this.pj = 'saut';
        this.sa = 0;
      }
    } else if (this.pj === 'saut') {
      this.moving = 0;
      const k = this.sa;
      this.sa += dt / 0.55;
      if (k < 0.8 && Sphere.distance(this.p, a.p) > 0.024) this.p.addScaledVector(this.head, dt * 0.02).normalize();
      if (this.sa >= 1) {
        this.sa = 0;
        a.agT = 1.6;
        pfPoudre(this.p);
        petitesFamilles.noter('queue', this.p);
        this.pn++;
        this.pj = 'fuit';
        this.pt = 2.2;
        const q = z2Away(this, a, 0.07);
        this.pq.copy(q && Planete.convientAuxCerfs(q) ? q : this.rs || this.p);
      }
    } else if (this.pj === 'fuit') {
      if (Animal.marcherVers(this, this.pq, 0.03, dt, Planete.convientAuxCerfs) || this.pt <= 0 || this.done) {
        this.done = false;
        if (this.pn < 3) {
          this.pj = 'va';
          this.pt = 9;
        } else {
          this.pj = null;
          this.pt = rnd(18, 30);
        }
      }
    }
    return true;
  }

  hurler(dt) {
    if (!this.pup) {
      this.hu = 0;
      return;
    }
    this.ht = (this.ht ?? rnd(0.8, 1.8)) - dt;
    if (this.hu > 0) {
      this.hu -= dt;
      return;
    }
    if (this.ht > 0) return;
    this.hu = 0.7 + 1.2 * (this.app || 0);
    this.ht = this.hu + rnd(0.9, 1.7);
    const ok = carnetDeFamille.reussir(this);
    petitesFamilles.noter(ok ? 'louvhurle' : 'louvcouac', this.p);
    if (!sortieAudio || !sortieAudio.czF || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
    const v = 0.02 * (0.35 + 0.65 * Math.max(0, this.p.dot(_zt.copy(camera.position).normalize()))),
      t = sortieAudio.ctx.currentTime + 0.04,
      F = muPan(this.p, sortieAudio.czF);
    if (ok) {
      tone('sine', 560, 860, t, 0.7, v, F, { a: 0.12, glide: 0.5, vib: 6, vd: 9 });
      tone('sine', 860, 640, t + 0.68, 0.7, v * 0.8, F, { a: 0.06, glide: 0.6, vib: 6, vd: 9 });
    } else {
      tone('triangle', 520, 900, t, 0.22, v, F, { a: 0.03, glide: 0.18 });
      tone('triangle', 1250, 700, t + 0.24, 0.16, v * 0.8, F, { a: 0.01, glide: 0.12 });
    }
  }

  bondirSurLaQueue() {
    return this.pj === 'saut' ? Math.sin(Math.PI * clamp(this.sa, 0, 1)) : 0;
  }
}
const z2Sheep = Forme.enNombre(sheepGeo, 44),
  z2Wolf = Forme.enNombre(wolfGeo, 6);
for (const [m, n] of [
  [z2Sheep, 44],
  [z2Wolf, 6]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(0.02), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
Z2M.push(z2Sheep, z2Wolf);
const okGraze = q => {
  const h = Planete.altitude(q);
  return (
    h > NIVEAU_DES_TERRES + 0.004 && h < 0.12 && !(relief.on && Planete.estTropRaide(q)) && !Planete.estPolaire(q) && !Planete.estDesert(q)
  );
};

const SHC = ['#ffffff', '#ffffff', '#ffffff', '#f3ece0', '#d6c3a8', '#9b8b7a'];
function z2SheepAt(hd, p, lamb, mom) {
  const s = new MoutonSauvage({
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    hd,
    lamb: lamb ? 1 : 0,
    mom,
    sc: lamb ? 0.5 : rnd(0.92, 1.08),
    st: 'graze',
    t: rnd(0, 6),
    ph: rnd(0, 9),
    stam: 3,
    col: mom ? mom.col : pick(SHC),
    hop: 0
  });
  betes.flock.push(s);
  return s;
}
function z2HerdSheep() {
  const far = q => betes.herds.every(h => h.c.dot(q) < Math.cos(0.6)) && (!betes.pack || betes.pack.home.dot(q) < Math.cos(0.35));
  const c =
    (!betes.herds.length && ruPre(q => okGraze(q) && far(q) && Sphere.plusProche(herbes, q, 0.14, g => g.amount > 0.2))) ||
    Sphere.chercherLieu(q => okGraze(q) && far(q) && Sphere.plusProche(herbes, q, 0.12, g => g.amount > 0.2), 5000) ||
    Sphere.chercherLieu(q => okGraze(q) && far(q));
  if (!c) return;
  const hd = { c, lead: null };
  betes.herds.push(hd);
  const taken = [];
  for (let i = 0; i < 7; i++) {
    const q = Sphere.placeLibre(c, 0.1, okGraze, taken, 0.055) || c.clone();
    taken.push(q);
    z2SheepAt(hd, q, false, null);
  }
  const ad = betes.flock.filter(s => s.hd === hd);
  for (const s of ad.slice(5)) {
    s.lamb = 1;
    s.mom = pick(ad.slice(0, 5));
    s.col = s.mom.col;
    s.sc = rnd(0.55, 0.7);
  }
}
function z2MakePack() {
  const loin = q => betes.herds.every(h => h.c.dot(q) < Math.cos(0.4)),
    c =
      Sphere.chercherLieu(
        q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.06 && loin(q) && betes.herds.some(h => h.c.dot(q) > Math.cos(0.8)),
        5000
      ) ||
      Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.06 && loin(q), 5000) ||
      Sphere.chercherLieu(Planete.convientAuxCerfs);
  if (!c) return;
  betes.pack = { home: c, st: 'rest', t: 0, full: 30, cd: 10, howlT: rnd(15, 30), prey: null, tg: null, at: null };
  const taken = [];
  for (let i = 0; i < 3; i++)
    betes.wolves.push(
      new LoupSauvage({
        p: (() => {
          const q = Sphere.placeLibre(c, 0.07, Planete.convientAuxCerfs, taken, 0.055) || c.clone();
          taken.push(q);
          return q;
        })(),
        head: Sphere.capAuHasard(c),
        id: i,
        ph: rnd(0, 9),
        sc: i ? rnd(0.95, 1) : 1.08
      })
    );
}
function czStart3() {
  z2HerdSheep();
  z2HerdSheep();
  z2MakePack();
  betes.immT = 120;
  czStart4();
}
const z2Hunting = () => betes.pack && (betes.pack.st === 'hunt' || betes.pack.st === 'roam');
function z2Threat(p, r) {
  if (!z2Hunting()) return null;
  let best = null,
    bd = Math.cos(r);
  for (const w of betes.wolves) {
    const d = w.p.dot(p);
    if (d > bd) {
      bd = d;
      best = w;
    }
  }
  return best;
}
function z2Away(e, th, a) {
  _zt.copy(e.p).sub(th.p).addScaledVector(e.p, -e.p.dot(_zt));
  if (_zt.lengthSq() < 1e-12) _zt.copy(e.head);
  _zt.normalize();
  return e.p.clone().multiplyScalar(Math.cos(a)).addScaledVector(_zt, Math.sin(a)).normalize();
}
/* ---- Troupeaux sans meneur fixe ----
   Trois modèles se combinent :
   - Couzin (2002) : trois zones autour de chaque bête. Trop près (rR) on s'écarte, à mi-distance (rA) on s'aligne, plus loin (rT) on se rapproche ;
   - Ginelli (2015, moutons de Camargue) : on alterne brouter et marcher, et chacun imite ses voisins (imGo, imStop) ;
   - Couzin (2005) : quelques bêtes « informées » connaissent un bon pré (goal). Elles entraînent les autres sans que personne ne les désigne. */
class Troupeaux {
  sheep = {
    rR: 0.08,
    rA: 0.14,
    rT: 0.45,
    sep: 1.8,
    ali: 0.9,
    coh: 0.55,
    goal: 0.7,
    v: 0.0075,
    go: 1 / 50,
    stop: 1 / 8,
    imGo: 1.6,
    imStop: 0.5,
    room: 0.045
  };
  deer = {
    rR: 0.09,
    rA: 0.17,
    rT: 0.5,
    sep: 1.8,
    ali: 1,
    coh: 0.5,
    goal: 0.7,
    v: 0.009,
    go: 1 / 40,
    stop: 1 / 9,
    imGo: 1.4,
    imStop: 0.5,
    room: 0.06
  };
  fuite = { rR: 0.07, rA: 0.16, rT: 0.4, sep: 1.1, ali: 1, coh: 0.45, goal: 0.8, away: 1.9 };

  /* fuir : loin du loup, mais avec les autres */
  fuir(e, G, dt, ok, spd) {
    let th = null;
    if (betes.pack) {
      let bd = Math.cos(0.3);
      for (const w of betes.wolves) {
        const d = w.p.dot(e.p);
        if (d > bd) {
          bd = d;
          th = w;
        }
      }
    }
    e.goal = null;
    e.avancerDansLeTroupeau(z7Steer(e, G, this.fuite, dt, th ? null : e.tg, th), spd, dt, ok);
  }

  vivreVivreMoutons(dt) {
    alarmes.vivreAlarme(dt);
    for (const hd of betes.herds) {
      const M = betes.flock.filter(s => s.hd === hd),
        L = hd.lead;
      z7Group(hd, M);
      if (!L || L.lamb || !M.includes(L)) hd.lead = M.find(s => !s.lamb) || null;
      if (hd.lead && hd.lead !== hd.l0) {
        if (hd.l0) hd.lead.th3 = hd.l0.th3;
        hd.l0 = hd.lead;
      }
    }
    for (const s of betes.flock) {
      if (cercleDeVie.on && s.tenirSaPlace(dt)) continue;
      s.hop = Math.max(0, s.hop - dt);
      if (!s.lamb && caracteres.tenir('sheep', s, dt)) continue;
      if (s.lamb) {
        s.sc = Math.min(1, s.sc + dt / 500);
        if (s.sc >= 0.95) {
          s.lamb = 0;
          s.mom = null;
        }
      }
      if (s.al > 0) {
        if (s.alT < alarmes.delay) {
          s.moving = 0;
          s.st = 'idle';
          continue;
        }
        s.st = 'flee';
        s.stam -= dt;
        s.rt = s.tg = null;
        this.fuir(s, s.hd, dt, Planete.convientALaCourse, s.stam > 0 ? 0.036 : 0.02);
        continue;
      }
      s.stam = Math.min(3, s.stam + dt * 0.4);
      if (s.st === 'flee') {
        s.st = 'idle';
        s.t = rnd(2, 4);
        s.tg = null;
        s.z3 = null;
      }
      if (s.z3 && s.vivreSaMarche(dt, 0.008)) continue;
      const hd = s.hd;
      const bz = orages.entrer(s.p, 'blizzard');
      if (nuitVivante.dort(s) || bz) {
        /* la nuit, on dort serrés les uns contre les autres ; dans le blizzard aussi, le dos au vent */ if (bz && s.st === 'rest') {
          orages.vitesse(s.p, _wv2).normalize();
          s.head.lerp(_wv2, Math.min(1, dt)).addScaledVector(s.p, -s.p.dot(s.head)).normalize();
        }
        s.ht = (s.ht || 0) + dt;
        if (s.st !== 'rest' && s.ht < 30 && s.p.dot(hd.m) < Math.cos(0.045 * Math.sqrt(hd.M.length))) {
          s.st = 'walk';
          s.avancerDansLeTroupeau(z7Steer(s, hd, this.sheep, dt, hd.m), 0.009, dt, Planete.convientALaCourse);
        } else {
          s.st = 'rest';
          s.moving = 0;
          s.goal = null;
        }
        continue;
      }
      s.ht = 0;
      if (s.st === 'rest') {
        s.st = 'idle';
        s.t = rnd(1, 4);
      }
      if (s.lamb && s.mom && betes.flock.includes(s.mom)) {
        /* l'agneau ne quitte pas sa mère */
        if (z5Lamb(s, dt)) continue;
        if (s.p.dot(s.mom.p) < Math.cos(0.05)) {
          s.st = 'walk';
          Animal.marcherVers(s, s.mom.p, 0.011, dt, Planete.convientALaCourse);
        } else {
          s.moving = 0;
          s.st = s.mom.st === 'graze' ? 'graze' : 'idle';
          if (Math.random() < dt * 0.1) s.hop = 1.3;
        }
        continue;
      }
      if (s.st === 'graze') {
        const g = Sphere.plusProche(herbes, s.p, 0.02, g => g.amount > 0.03);
        if (g) g.amount = Math.max(0, g.amount - dt * 0.0015);
      }
      z7Graze(s, hd, this.sheep, dt, Planete.convientALaCourse, () => {
        const g = Sphere.plusProche(herbes, Sphere.autourDe(hd.c, 0.12, okGraze, 6) || hd.c, 0.14, g => g.amount > 0.15 && okGraze(g.p));
        return g && g.p.dot(s.p) < Math.cos(0.05) ? g.p.clone() : Sphere.autourDe(hd.c, 0.13, okGraze, 15);
      });
    }
    /* naissances au printemps */
    if (ecosysteme.si === 0 && Math.random() < dt / 22) {
      const hd = pick(betes.herds);
      if (hd) {
        const mine = betes.flock.filter(s => s.hd === hd),
          ad = mine.filter(s => !s.lamb),
          m = mine.length < 11 && ad.length >= 2 && pick(ad);
        if (m && !Horloge.faitNuit(m.p) && betes.flock.length < 44) {
          const l = z2SheepAt(
            hd,
            Sphere.placeLibre(
              m.p,
              0.04,
              okGraze,
              betes.flock.map(x => x.p),
              0.035
            ) || m.p,
            true,
            m
          );
          l.hop = 1.5;
          contemplation.evenement('lamb', m.p);
        }
      }
    }
  }
}
const troupeaux = new Troupeaux();
/* l'alarme : qui voit le loup détale, qui voit un voisin détaler détale aussi (gen = nombre de relais) */
class Alarmes {
  see = 0.1;
  delay = 0.22;
  rate = 7;
  gen = 6;
  calm = 5;

  vivreAlarme(dt) {
    const A = [...betes.flock, ...contemplation.walkers.filter(e => e.kind === 'deer')],
      stalk = betes.pack && betes.pack.st === 'hunt' && betes.pack.ph === 'stalk';
    let wave = 0,
      at = null;
    for (const e of A) {
      if (e.al > 0) {
        e.al -= dt;
        e.alT += dt;
        if (e.al <= 0) e.calm = this.calm;
      } else e.calm = Math.max(0, (e.calm || 0) - dt);
      e.th = z2Threat(e.p, stalk ? this.see * 0.7 : this.see);
      if (e.th) {
        if (!(e.al > 0)) {
          e.alT = 0;
          e.gen = 0;
        }
        e.al = Math.max(e.al || 0, 1.8);
      }
    }
    for (const e of A) {
      if (!(e.al > 0) || e.alT < this.delay || e.gen >= this.gen) continue;
      for (const o of A)
        if (!(o.al > 0) && !(o.calm > 0) && !o.duel && o.p.dot(e.p) > Math.cos(0.13) && Math.random() < dt * this.rate) {
          o.al = rnd(1.4, 2.4);
          o.alT = 0;
          o.gen = e.gen + 1;
        }
    }
    for (const e of A)
      if (e.al > 0 && e.gen >= 2) {
        wave++;
        at = e;
      }
    if (wave >= 3 && !(reveries.waveT > 0)) {
      reveries.waveT = 40;
      contemplation.evenement('alarm', at.p);
      Carnet.remarquer('alarm', at.p);
      Sons.bruit('alarm', at.p);
    }
    reveries.waveT = Math.max(0, (reveries.waveT || 0) - dt);
  }

  vivre(dt) {
    troupeaux.vivreVivreMoutons(dt);
    z2SimWolves(dt);
    /* les cerfs détalent devant la meute, jusqu'à l'épuisement */
    for (const e of contemplation.walkers)
      if (e.kind === 'deer') {
        if (e.al > 0 && e.alT > this.delay) {
          e.fst = (e.fst || 0) + dt;
          if (e.fst < 6) {
            e.z3 = null;
            e.run = Math.max(e.run || 0, 0.4);
            e.tg = null;
          }
        } else e.fst = Math.max(0, (e.fst || 0) - dt * 0.4);
      }
    if (contemplation.walkers.some(e => e.dead)) contemplation.walkers = contemplation.walkers.filter(e => !e.dead);
    /* la vie revient toujours : un troupeau, une harde descendent des collines */
    if ((betes.immT -= dt) <= 0) {
      betes.immT = 120;
      if (betes.flock.length < 5) {
        betes.herds = betes.herds.filter(h => betes.flock.some(s => s.hd === h));
        z2HerdSheep();
        contemplation.evenement('newherd');
      }
      if (contemplation.walkers.filter(e => e.kind === 'deer').length < 3) contemplation.troupeau('deer', Planete.convientAuxCerfs, 4);
    }
    czSim4(dt);
  }
}
const alarmes = new Alarmes();
const _h1 = new V3(),
  _h2 = new V3();
function z7Group(G, M) {
  G.M = M;
  G.m = (G.m || new V3()).set(0, 0, 0);
  for (const e of M) G.m.add(e.p);
  if (G.m.lengthSq() > 1e-9) G.m.normalize();
}
/* la direction voulue : somme pondérée des règles, lissée pour que les bêtes ne tremblent pas */
function z7Steer(e, G, W, dt, goal, th) {
  W = reconnaitreDeLoin.aleatoire(e, W, th);
  const p = e.p,
    D = _h1.set(0, 0, 0);
  let al = 0;
  const A = _h2.set(0, 0, 0);
  let cx = 0,
    cy = 0,
    cz = 0,
    m = 0;
  for (const o of G.M) {
    if (o === e || o.dead) continue;
    const d = o.p.dot(p),
      a = Math.acos(clamp(d, -1, 1));
    if (a > W.rT) continue;
    const k = 1 / Math.max(a, 1e-4);
    if (a < W.rR) D.addScaledVector(p, k * W.sep * (1 - a / W.rR)).addScaledVector(o.p, -k * W.sep * (1 - a / W.rR));
    else if (a < W.rA) {
      if (o.moving) {
        A.add(o.head);
        al++;
      }
    } else {
      cx += (o.p.x - p.x) * k;
      cy += (o.p.y - p.y) * k;
      cz += (o.p.z - p.z) * k;
      m++;
    }
  }
  if (al) D.addScaledVector(A, W.ali / al);
  if (m) {
    const k = W.coh / m;
    D.x += cx * k;
    D.y += cy * k;
    D.z += cz * k;
  }
  if (goal) {
    const a = Math.acos(clamp(goal.dot(p), -1, 1));
    D.addScaledVector(_zt.copy(goal).sub(p), W.goal / Math.max(a, 1e-3));
  }
  if (th) {
    const a = Math.acos(clamp(th.p.dot(p), -1, 1));
    D.addScaledVector(_zt.copy(p).sub(th.p), W.away / Math.max(a, 1e-3));
  }
  if (!th) {
    vieuxJours.ecarter(e, D);
    sentiersDeNeige.tirer(e, D);
  }
  D.addScaledVector(e.head, 0.35);
  D.addScaledVector(p, -D.dot(p));
  if (D.lengthSq() < 1e-6) D.copy(e.head);
  D.normalize();
  if (!e.dv) e.dv = D.clone();
  else e.dv.lerp(D, Math.min(1, dt * (th ? 6 : 2.2)));
  e.dv.addScaledVector(p, -e.dv.dot(p));
  if (e.dv.lengthSq() < 1e-6) e.dv.copy(D);
  e.dv.normalize();
  return e.dv;
}

/* une bête au pré : brouter, ou marcher avec les autres */
function z7Graze(e, G, W, dt, ok, findGoal) {
  const n = G.M.length,
    far = e.p.dot(G.m) < Math.cos(Math.min(1.4, W.room * Math.sqrt(n) * e.placeAutourDeLui()));
  let go = 0,
    still = 0;
  for (const o of G.M)
    if (o !== e && o.p.dot(e.p) > Math.cos(W.rA * 1.5)) {
      if (o.st === 'walk') go++;
      else still++;
    }
  if (e.st !== 'walk') {
    e.moving = 0;
    if (e.st !== 'graze' && e.st !== 'idle') {
      e.st = 'graze';
      e.t = rnd(1, 4);
    }
    e.t = (e.t || 0) - dt;
    if (e.t > 0) return;
    if (Math.random() < dt * 0.05) e.st = e.st === 'idle' ? 'graze' : 'idle';
    if (Math.random() > dt * (W.go * meneurs.elan(e, G) * e.avoirSoif() * (1 + W.imGo * go * go) + (far ? 0.35 : 0))) return;
    e.st = 'walk';
    e.wt = 0;
    e.done = false;
    e.stall = e.blocked = 0;
    e.goal = null;
    if (!go && !far) {
      e.goal = meneurs.but(e, G, () =>
        vieDesPlantes.on && Math.random() < 0.75 ? vgPlace(vieDesPlantes.pre, e.p, 0.07, 0.4, findGoal, 12) : findGoal()
      );
      if (e.goal) {
        G.lead = e;
        G.moves = (G.moves || 0) + 1;
      }
    }
    return;
  }
  e.wt = (e.wt || 0) + dt;
  const at = e.goal && e.p.dot(e.goal) > Math.cos(0.02);
  if (at || e.done || e.wt > 40 || (!e.goal && !far && Math.random() < dt * W.stop * (1 + W.imStop * still) * (go ? 0.6 : 2))) {
    e.st = 'graze';
    e.t = rnd(3, 8);
    e.goal = null;
    e.done = false;
    e.moving = 0;
    return;
  }
  /* « Qui a décidé ? » : une seule bête est partie, et presque tout le monde marche */
  if (e.goal && go >= Math.max(3, n * 0.6) && !G.told) {
    G.told = 1;
    contemplation.evenement('herdgo', e.p);
    Carnet.remarquer('herdgo', e.p);
  }
  if (!go) G.told = 0;
  e.avancerDansLeTroupeau(
    z7Steer(e, G, W, dt, e.goal || (far ? G.m : null)),
    vieuxJours.avancer(e, G, W.v * (far && !e.goal ? 1.35 : 1)),
    dt,
    ok
  );
}

/* ---- La chasse, d'après Muro (2011) : deux règles suffisent pour encercler ----
   1. s'approcher de la proie jusqu'à une distance sûre (ds) ; 2. arrivé là, s'écarter des autres loups. Aucun ne commande. */
/* un loup séparé de la meute par l'eau finit par la traverser à la nage */
const okSwim = q => !Planete.estPolaire(q);

class Meute {
  ds = 0.135;
  sep = 1.5;
  stalk = 0.02;
  creep = 0.012;
  wait = 45;
  strike = [8, 11];

  chasser(P, W, dt) {
    const pr = P.prey,
      X = pr.p,
      tan = (q, v) => v.copy(q).addScaledVector(X, -X.dot(q)).normalize();
    if (P.ph === 'stalk') {
      const ang = [];
      let near = 0;
      const U = tan(W[0].p, _h1).clone(),
        V = new V3().crossVectors(X, U);
      for (const w of W) {
        w.aPerduSaProie(X, dt);
        const p = w.p,
          d = Sphere.distance(p, X);
        const D = new V3()
          .copy(X)
          .sub(p)
          .multiplyScalar(clamp((d - this.ds) / 0.05, -1.2, 1) / Math.max(d, 1e-3));
        if (d < this.ds * 1.8)
          for (const o of W)
            if (o !== w) {
              const a = Math.max(0.02, Sphere.distance(o.p, p));
              _zb.copy(X).addScaledVector(p, -p.dot(X)).normalize();
              _zt.copy(p).sub(o.p);
              _zt.addScaledVector(_zb, -_zt.dot(_zb));
              D.addScaledVector(_zt, (this.sep * 0.09) / (a * a));
            }
        for (const o of betes.flock)
          if (o !== pr) {
            const a = Sphere.distance(o.p, p);
            if (a < 0.11) D.addScaledVector(_zt.copy(p).sub(o.p), (1.3 * (1 - a / 0.11)) / Math.max(a, 0.01));
          } /* contourner les autres, sans les frôler */
        D.addScaledVector(p, -D.dot(p));
        const L = D.length();
        if (d < this.ds * 1.35) near++;
        tan(p, _zt);
        ang.push(Math.atan2(_zt.dot(V), _zt.dot(U)));
        if (L > 0.15) {
          D.multiplyScalar(1 / L);
          if (!w.dv) w.dv = D.clone();
          else
            w.dv
              .lerp(D, Math.min(1, dt * 3))
              .addScaledVector(p, -w.dv.dot(p))
              .normalize();
          w.avancerDansLeTroupeau(w.dv, d > this.ds * 2 ? this.stalk : this.creep, dt, w.peutAller());
        } else {
          w.moving = 0;
          Animal.orienter(w, X, Math.min(1, dt * 3));
        }
      }
      ang.sort((a, b) => a - b);
      let gap = TAU - ang[ang.length - 1] + ang[0];
      for (let i = 1; i < ang.length; i++) gap = Math.max(gap, ang[i] - ang[i - 1]);
      P.gap = gap;
      const ring = near === W.length && gap < Math.max(2.8, (TAU / W.length) * 1.3);
      P.wt = (P.wt || 0) + dt;
      if (ring && !P.ring) {
        P.ring = 1;
        contemplation.evenement('circle', X);
        Carnet.remarquer('circle', X);
      }
      P.hold = ring ? (P.hold || 0) + dt : 0;
      if (P.hold > 2 || pr.al > 0 || (P.wt > this.wait && near)) {
        P.ph = 'strike';
        P.t = rnd(...this.strike);
        contemplation.evenement('hunt', X);
      } else if (P.wt > this.wait * 1.3) {
        P.st = 'roam';
        P.cd = rnd(15, 30);
        P.prey = null;
        P.tg = null;
      }
      return false;
    }
    /* l'assaut : l'un poursuit, les autres coupent la route */
    for (const w of W) {
      const d = Sphere.distance(w.p, X),
        back = _zt.copy(w.p).sub(X).dot(pr.head) < 0;
      let tg = X;
      if (d > 0.05 && w.id) {
        tg = X.clone().addScaledVector(pr.head, Math.min(0.05, d * 0.5));
        const s = new V3().crossVectors(X, pr.head);
        tg.addScaledVector(s, (_zt.copy(w.p).sub(X).dot(s) > 0 ? 1 : -1) * (back ? 0.02 : 0)).normalize();
      }
      Animal.marcherVers(w, tg, w.id ? 0.032 : 0.033, dt, Planete.convientALaCourse);
      if (Sphere.distance(w.p, X) < 0.017) return true;
    }
    return false;
  }
}
const meute = new Meute();

/* un arbre déjà pris par une chouette, l'aigle ou un autre corbeau n'est pas libre */
const z7Big = t =>
  betes.owls.some(o => o.tree === t) ||
  !!(betes.eagle && betes.eagle.tree === t && ['perch', 'roost', 'eat', 'toRoost', 'carry', 'toPerch'].includes(betes.eagle.st));
const z7Tree = k => t =>
  t.amt >= 1 && !z7Big(t) && !corbeaux.some(c => c !== k && c.cz && c.cz.tree === t && ['goTree', 'roost', 'wait'].includes(c.cz.job));

function z2SimWolves(dt) {
  const P = betes.pack,
    W = betes.wolves;
  if (!P || !W.length) return;
  const A = W[0];
  const dark = Horloge.faitNuit(A.p) || A.p.dot(directionDuSoleil) < 0.12;
  P.full = Math.max(0, P.full - dt);
  P.cd = Math.max(0, P.cd - dt);
  if (P.st === 'feast') {
    for (const w of W) {
      const sp = w.eatP || (w.eatP = Sphere.decaler(P.at, 0.03, w.id * 2.1, new V3()));
      if (w.p.dot(sp) > Math.cos(0.01)) {
        w.moving = 0;
        _zt.copy(P.at).addScaledVector(w.p, -w.p.dot(P.at));
        if (_zt.lengthSq() > 1e-12) w.head.copy(_zt.normalize());
      } else Animal.marcherVers(w, sp, 0.02, dt, Planete.convientALaCourse);
    }
    if ((P.t -= dt) <= 0) {
      betes.carcass.push({ p: P.at.clone(), t: 160 });
      P.st = dark ? 'roam' : 'rest';
      if (Sphere.distance(A.p, P.home) > 0.6) {
        const q = Sphere.autourDe(A.p, 0.55, q => Planete.convientAuxCerfs(q) && betes.herds.every(h => h.c.dot(q) < Math.cos(0.38)), 60);
        if (q) {
          P.home = q;
          for (const w of W) w.rs = null;
        }
      }
      P.full = rnd(130, 210);
      P.tg = null;
      for (const w of W) w.eatP = null;
    }
    return;
  }
  if (P.st === 'howl') {
    for (const w of W) {
      w.moving = 0;
      w.hurler(dt);
    }
    if ((P.t -= dt) <= 0) P.st = 'roam';
    return;
  }
  if (P.st === 'drink') {
    const D = P.drink;
    for (const w of W) {
      const sp = w.dP || (w.dP = Sphere.decaler(D.p, 0.03 * Math.min(1, w.id), w.id * 2.1, new V3()));
      if (w.p.dot(sp) > Math.cos(0.01)) {
        w.moving = 0;
        Animal.orienter(w, D.w, 1);
        if (Math.random() < dt * 0.5)
          lancerParticule(2, D.w.clone().multiplyScalar(ruisseauxVivants.rayon(D.w)), D.w, 0, 0, 1.1, 0.1, '#fff');
      } else Animal.marcherVers(w, sp, 0.012, dt, Planete.convientALaMarche);
    }
    if ((P.t -= dt) <= 0) {
      P.st = 'roam';
      P.drink = null;
      for (const w of W) w.dP = null;
    }
    return;
  }
  if (P.st === 'hunt') {
    const pr = P.prey;
    if (P.ph !== 'stalk') P.t -= dt;
    if (!pr || pr.dead || pr.alive === false || P.t <= 0) {
      P.st = 'roam';
      P.cd = rnd(25, 45);
      P.prey = null;
      P.tg = null;
      return;
    }
    if (meute.chasser(P, W, dt)) {
      P.at = pr.p.clone();
      memoireDesLieux.danger(P.at);
      pr.succomber();
      P.st = 'feast';
      P.t = rnd(20, 30);
      P.prey = null;
      contemplation.evenement('feast', P.at);
    }
    return;
  }
  if (!dark) {
    P.st = 'rest';
    for (const w of W.slice()) {
      if ((w.gr_g || w.gr_l) && grTient(w, dt)) continue;
      if (w.pup && w.jouerAvecPapa(W, dt)) continue;
      if (!w.pup && caracteres.tenir('wolf', w, dt)) continue;
      const spot = w.rs || (w.rs = Sphere.decaler(P.home, 0.035, w.id * 2.1 + 0.5, new V3()));
      w.aPerduSaProie(spot, dt);
      if (w.p.dot(spot) > Math.cos(0.012)) w.moving = 0;
      else Animal.marcherVers(w, spot, 0.012, dt, w.peutAller());
    }
    return;
  }
  if (P.st === 'rest') {
    P.st = 'roam';
    P.tg = null;
    for (const w of W) w.pj = null;
  }
  /* la meute rôde, en file derrière le chef */
  if (!P.tg && !P.drinkTo && (P.thirst = (P.thirst || 0) + 1) > 2 && Math.random() < 0.3) {
    const sp = z3Shore(A.p, 0.3);
    if (sp) {
      P.drinkTo = sp;
      P.tg = sp.p;
      P.thirst = 0;
    }
  }
  if (!P.tg) {
    const hs = betes.herds
        .filter(h => h.lead && betes.flock.includes(h.lead))
        .sort((a, b) => Sphere.distance(a.lead.p, A.p) - Sphere.distance(b.lead.p, A.p)),
      h = Math.random() < (P.full <= 0 ? 0.85 : 0.4) && (Math.random() < 0.75 ? hs[0] : pick(hs));
    P.tg =
      (h && Sphere.autourDe(h.lead.p, 0.14, Planete.convientALaCourse, 20)) ||
      Sphere.autourDe(P.home, 0.4, Planete.convientAuxCerfs, 20) ||
      P.home.clone();
  }
  if (Animal.marcherVers(A, P.tg, 0.017, dt, P.drinkTo ? Planete.convientALaMarche : Planete.convientALaCourse) || A.done) {
    A.done = false;
    P.tg = null;
    if (P.drinkTo) {
      P.st = 'drink';
      P.drink = P.drinkTo;
      P.drinkTo = null;
      P.t = rnd(8, 12);
      contemplation.evenement('wolfdrink', A.p);
      Carnet.remarquer('drink', A.p);
      return;
    }
  }
  for (const w of W)
    if (w.id) {
      const lead = W[w.id - 1];
      w.aPerduSaProie(lead.p, dt);
      if (w.p.dot(lead.p) < Math.cos(0.06))
        Animal.marcherVers(w, lead.p, w.p.dot(lead.p) < Math.cos(0.15) ? 0.025 : 0.019, dt, w.peutAller());
      else w.moving = 0;
    }
  if ((P.howlT -= dt) <= 0 && Horloge.faitNuit(A.p)) {
    P.howlT = rnd(60, 110);
    P.st = 'howl';
    P.t = 5.5;
    contemplation.evenement('howl', A.p);
    z2Howl(A.p);
    return;
  }
  if (P.full <= 0 && P.cd <= 0 && W.every(w => w.p.dot(A.p) > Math.cos(0.3)) && Math.random() < dt * 0.3) {
    let best = null,
      bd;
    /* la proie : proche, et à l'écart des siens (au milieu du troupeau, on est à l'abri) */
    bd = 9;
    const score = (e, G) => {
      const a = Sphere.distance(A.p, e.p);
      if (a > 0.42 || e.al > 0) return;
      const x = a - Math.min(0.12, G && G.m ? Sphere.distance(e.p, G.m) : 0) * 1.5 - (e.lamb ? 0.03 : 0);
      if (x < bd) {
        bd = x;
        best = e;
      }
    };
    if (betes.flock.length > 8) for (const s of betes.flock) score(s, s.hd);
    const de = contemplation.walkers.filter(e => e.kind === 'deer');
    if (de.length > 4) for (const e of de) score(e, e.hc.G);
    if (best) {
      P.st = 'hunt';
      P.prey = best;
      P.ph = 'stalk';
      P.t = 1;
      P.wt = P.hold = P.ring = 0;
    } else P.cd = 6;
  }
}

function z2Howl(p) {
  if (!enContemplation() || !sortieAudio || !sortieAudio.czF || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
  const v = 0.02 * (0.35 + 0.65 * Math.max(0, p.dot(_zt.copy(camera.position).normalize()))),
    t = sortieAudio.ctx.currentTime + 0.05;
  [0, 1.2, 2.1].forEach((d, k) => {
    const f = [330, 290, 370][k];
    tone('sine', f, f * 1.6, t + d, 1.4, v, sortieAudio.czF, { a: 0.35, glide: 1.1, vib: 5, vd: 6 });
    tone('sine', f * 1.6, f * 1.15, t + d + 1.35, 1.7, v * 0.9, sortieAudio.czF, { a: 0.1, glide: 1.5, vib: 5, vd: 6 });
  });
}
var zSpr = null;
function z2Zzz(rdt, vc) {
  if (!zSpr) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.font = 'italic bold 50px Georgia,serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 7;
    g.strokeStyle = '#1b1410';
    g.strokeText('z', 32, 32);
    g.fillStyle = '#ffffff';
    g.fillText('z', 32, 32);
    const tx = new THREE.CanvasTexture(c);
    zSpr = Array.from({ length: 14 }, () => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0 }));
      sp.visible = false;
      scene.add(sp);
      return sp;
    });
  }
  if ((betes.zT2 = (betes.zT2 ?? 1) - rdt) <= 0) {
    betes.zT2 = rnd(0.45, 1);
    const S = [];
    for (const f of betes.foxes) if (f.st === 'sleep') S.push([f.vp || f.p, 0.22]);
    if (grandeNuitDHiver.k > 0.9 && grandeNuitDHiver.o) S.push([grandeNuitDHiver.o.p, 0.05]);
    for (const b of betes.bears) if (b.st === 'sleep' && !b.tan) S.push([b.vp || b.p, 0.42]);
    for (const x of betes.flock) if (x.st === 'rest' && Math.random() < 0.35) S.push([x.vp || x.p, 0.32]);
    if (betes.pack && betes.pack.st === 'rest') for (const w of betes.wolves) S.push([w.vp || w.p, 0.28]);
    for (const e of contemplation.walkers) if (e.st === 'rest') S.push([e.vp || e.p, 0.45]);
    for (const o of betes.owls) if (o.st === 'perch' && o.tree && !Horloge.faitNuit(o.p)) S.push([o.p, Dessin.cime(o.tree) + 0.42]);
    const near = S.filter(x => x[0].dot(vc) > Math.cos(0.3)),
      sp = near.length && zSpr.find(z => !z.visible);
    if (sp) {
      const [p, h] = pick(near);
      sp.visible = true;
      betes.zz.push({
        p: p.clone(),
        r: Planete.rayonDuSol(p) + h,
        t: 0,
        life: 2.8,
        ph: rnd(0, 9),
        sp,
        w: Sphere.capAuHasard(p).multiplyScalar(0.008)
      });
    }
  }
  for (const z of betes.zz) {
    z.t += rdt;
    const k = z.t / z.life;
    if (k >= 1) {
      z.sp.visible = false;
      z.dead = true;
      continue;
    }
    z.p.addScaledVector(z.w, rdt).normalize();
    Sphere.repere(z.p);
    z.sp.position
      .copy(z.p)
      .multiplyScalar(z.r + k * 0.5)
      .addScaledVector(_b1, Math.sin(k * 5 + z.ph) * 0.06);
    const sc = 0.17 + k * 0.2;
    z.sp.scale.set(sc, sc, 1);
    z.sp.material.opacity = Math.min(1, k * 4, (1 - k) * 2.5) * 0.9;
  }
  betes.zz = betes.zz.filter(z => !z.dead);
}
function czFrame3(rdt, now) {
  z2Zzz(rdt, contemplation.vc);
  const va = vanim;
  let i = 0;
  for (const s of betes.flock) {
    if (i >= 44) break;
    if (!s.vp) s.vp = s.p.clone();
    else Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 6));
    const fl = s.st === 'flee',
      rest = s.st === 'rest',
      gz = s.st === 'graze' && !s.moving,
      chew = Math.sin(now * 6 + s.ph),
      S = TAILLES.sheep * s.sc;
    let lift = 0,
      pitch = 0,
      roll = 0,
      sy = 1,
      yaw = 0;
    const r = gestes.etape(s, rdt, 0.17 * S, {
      g: fl ? 1 : 0,
      f: rest ? 1 : 0,
      h: gz ? 1.5 + 0.06 * chew : rest ? (Horloge.faitNuit(s.p) ? 0.75 : 0.1 + 0.03 * chew) : fl ? -0.15 : 0.05,
      y: gz ? 0.35 * Math.sin(now * 0.8 + s.ph) : fl ? 0 : s.moving ? 0.1 : Dessin.regardVague(now, s.ph, 0.8)
    });
    lift = (fl ? Math.abs(Math.sin(r.ph * 0.5)) * 0.07 : Math.abs(Math.sin(r.ph)) * 0.035 * r.a) - r.f * 0.125 * S;
    roll = Math.sin(r.ph) * 0.06 * r.a;
    pitch = (gz ? 0.1 : 0) + (fl ? 0.1 * Math.sin(r.ph + 1) : 0);
    if (rest) sy = 1 + 0.022 * Math.sin(now * 1.6 + s.ph);
    r.haut = s.hop > 0;
    if (s.hop > 0) {
      const k = Math.abs(Math.sin(s.hop * 7.5));
      lift += k * 0.16;
      pitch -= k * 0.3;
    }
    Dessin.repereEn(s.vp, Dessin.tourDeFace(s.vp, s.head), Planete.rayonDuSol(s.vp) + lift, S, pitch, roll, yaw, sy);
    if (horizon.sortir(s.vp)) continue;
    gestesJustes.poserEn(z2Sheep, i, r);
    z2Sheep.setMatrixAt(i, _zM);
    z2Sheep.setColorAt(i, _zc.set(s.col));
    i++;
  }
  z2Sheep.count = i;
  i = 0;
  const st = betes.pack ? (betes.pack.st === 'hunt' && betes.pack.ph === 'stalk' ? 'stalk' : betes.pack.st) : 'rest';
  for (const w of betes.wolves) {
    if (!w.vp) w.vp = w.p.clone();
    else Dessin.suivreLeSol(w.vp, w.p, Math.min(1, rdt * 6));
    const S = TAILLES.wolf * w.sc,
      hunt = st === 'hunt' && w.moving,
      slk = st === 'stalk',
      rest = st === 'rest' && !w.moving && !w.pj,
      eat = (st === 'feast' || st === 'drink') && !w.moving,
      howl = st === 'howl' && !w.moving && !(w.pup && !(w.hu > 0)),
      sa = w.bondirSurLaQueue();
    if (howl) gjFace(w.p, w.head);
    const r = gestes.etape(w, rdt, 0.2 * S, {
      as: howl ? 1 : 0,
      g: hunt ? 1 : 0,
      f: rest ? 1 : slk || w.pj === 'guette' ? 0.3 : 0,
      h:
        rest && w.agT > 0
          ? -0.05
          : w.pj === 'guette'
            ? 0.5
            : rest
              ? 0.75
              : eat
                ? 1.45 + 0.12 * Math.sin(now * 5 + w.ph)
                : howl
                  ? -1.05 + 0.06 * Math.sin(now * 2 + w.id)
                  : slk
                    ? 0.55
                    : hunt
                      ? 0.25
                      : 0.2,
      y: rest
        ? (w.agT > 0 ? 1.3 : 0.9) * Math.sin(w.id * 2 + 1)
        : eat
          ? 0.25 * Math.sin(now * 2.3 + w.ph)
          : howl || hunt || slk || w.moving
            ? 0
            : Dessin.regardVague(now, w.ph, 0.7),
      tp: hunt ? 0.3 : slk ? -0.5 : rest ? -0.6 : w.id ? -0.35 : 0.5
    });
    const lift =
      (hunt ? Math.abs(Math.sin(r.ph * 0.5)) * 0.07 : Math.abs(Math.sin(r.ph)) * 0.03 * r.a) -
      r.f * 0.155 * S +
      sa * 0.13 +
      (w.pup && w.hu > 0 ? 0.012 * Math.abs(Math.sin(now * 11)) : 0);
    Dessin.repereEn(
      w.vp,
      Dessin.tourDeFace(w.vp, w.head),
      Planete.rayonDuSol(w.vp) + lift,
      S,
      hunt ? 0.1 * Math.sin(r.ph + 1) : eat ? 0.1 : w.pj === 'saut' ? (w.sa - 0.5) * 1.5 : 0,
      Math.sin(r.ph) * 0.04 * r.a,
      0,
      rest ? 1 + 0.025 * Math.sin(now * 1.3 + w.ph) : 1
    );
    if (horizon.sortir(w.vp)) continue;
    gestesJustes.poserEn(
      z2Wolf,
      i,
      r,
      w.agT > 0
        ? 1.1 * Math.sin(now * 13)
        : w.pj === 'guette'
          ? 0.9 * Math.sin(now * 17)
          : rest
            ? 1.3
            : eat
              ? 0.5 * Math.sin(now * 7 + w.ph)
              : 0.25 * Math.sin(now * 2 + w.ph)
    );
    z2Wolf.setMatrixAt(i++, _zM);
    w.porterLaNeige(0.425, 1.05);
  }
  z2Wolf.count = i;
  czFrame4(rdt, now);
}
