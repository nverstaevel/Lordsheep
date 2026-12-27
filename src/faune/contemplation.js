/* ================= Contemplation : un troupeau sauvage et une meute de loups ================= */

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
const convientAuPaturage = q => {
  const h = Planete.altitude(q);
  return (
    h > NIVEAU_DES_TERRES + 0.004 && h < 0.12 && !(relief.on && Planete.estTropRaide(q)) && !Planete.estPolaire(q) && !Planete.estDesert(q)
  );
};

const SHC = ['#ffffff', '#ffffff', '#ffffff', '#f3ece0', '#d6c3a8', '#9b8b7a'];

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
      if ((!s.lamb || s.cra) && caracteres.tenir('sheep', s, dt)) continue;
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
        if (enfances.escapade(s, dt, Planete.convientALaCourse, 0.011)) continue;
        if (s.p.dot(s.mom.p) < Math.cos(enfances.laisse(s))) {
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
        const g = Sphere.plusProche(
          herbes,
          Sphere.autourDe(hd.c, 0.12, convientAuPaturage, 6) || hd.c,
          0.14,
          g => g.amount > 0.15 && convientAuPaturage(g.p)
        );
        return g && g.p.dot(s.p) < Math.cos(0.05) ? g.p.clone() : Sphere.autourDe(hd.c, 0.13, convientAuPaturage, 15);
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
          const l = betes.faireNaitreMouton(
            hd,
            Sphere.placeLibre(
              m.p,
              0.04,
              convientAuPaturage,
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
      e.th = betes.menacePres(e.p, stalk ? this.see * 0.7 : this.see);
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
    betes.vivreLoups(dt);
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
        betes.installerTroupeau();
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
      const va = chasses.jauger(P, dt);
      if (va || (va === false && P.wt > this.wait && near)) {
        chasses.assaut(P);
        P.ph = 'strike';
        P.t = rnd(...this.strike);
        contemplation.evenement('hunt', X);
      } else if (va === null || P.wt > this.wait * 1.3) {
        chasses.renoncer(P);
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
      Animal.marcherVers(w, tg, (w.id ? 0.032 : 0.033) * chasses.elan(P, w, dt), dt, Planete.convientALaCourse);
      if (chasses.atteindre(P, w, Sphere.distance(w.p, X))) return true;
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

var zSpr = null;
