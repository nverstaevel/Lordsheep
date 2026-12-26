/* ---------- v28 : biomes (banquise, désert) et nouveaux animaux (corbeaux, castors) ---------- */
class Corbeau extends Animal {
  volerVers(tp, alt, dt, sp = 0.05) {
    this.st = 'fly';
    const d = Math.acos(clamp(this.p.dot(tp), -1, 1));
    Animal.orienter(this, tp, d < 0.1 ? 1 : Math.min(1, dt * 4));
    const cruise = d > 0.05 ? 1.1 : alt + ((1.1 - alt) * d) / 0.05;
    this.alt += (Math.max(cruise, alt) - this.alt) * Math.min(1, dt * 2.5);
    if (d < 0.003) {
      this.p.copy(tp);
      this.alt += (alt - this.alt) * Math.min(1, dt * 6);
      return Math.abs(this.alt - alt) < 0.03;
    }
    Animal.faireAvancer({ p: this.p, h: this.head }, Math.min(sp, d * 4 + 0.008), dt);
    return false;
  }

  vivreEnBande(dt) {
    const c = this.cz || (this.cz = { job: 'roost', t: 3 });
    c.t -= dt;
    this.scare = 0;
    const E = betes.eagle;
    if (
      E &&
      c.job !== 'mob' &&
      c.job !== 'ride' &&
      !Horloge.faitNuit(this.p) &&
      ['soar', 'carry', 'scav', 'eat', 'perch'].includes(E.st) &&
      Math.random() < dt * (E.st === 'soar' ? 0.03 : 0.25) &&
      E.p.dot(this.p) > Math.cos(0.3)
    ) {
      c.on = 0;
      for (const o of corbeaux)
        if (o.cz && o.p.dot(this.p) > Math.cos(0.35) && o.cz.job !== 'mob') {
          o.cz.job = 'mob';
          o.cz.on = 0;
          o.cz.tgt = E;
          o.cz.t = rnd(10, 16);
          o.cz.a = rnd(0, TAU);
        }
      Sons.bruit('caw', this.p);
    }
    switch (c.job) {
      case 'roost': {
        const t = c.tree;
        if (t && z7Big(t)) {
          const n = Sphere.plusProche(arbres, this.p, 0.5, z7Tree(this));
          if (n) {
            c.tree = n;
            c.job = 'goTree';
            break;
          }
        }
        if (t) {
          this.p.copy(t.p);
          this.alt = Dessin.cime(t);
        }
        this.st = 'roost';
        if (c.t <= 0 && !Horloge.faitNuit(this.p)) z2CrowPick(this);
        else if (c.t <= 0) c.t = 5;
        break;
      }
      case 'goTree': {
        const t = c.tree;
        if (!t) {
          z2CrowPick(this);
          break;
        }
        if (this.volerVers(t.p, Dessin.cime(t), dt)) {
          c.job = 'roost';
          c.t = Horloge.faitNuit(this.p) ? 20 : rnd(6, 14);
        }
        break;
      }
      case 'forage': {
        if (!c.on) {
          if (this.volerVers(c.spot, 0, dt)) {
            c.on = 1;
            c.hopT = rnd(1, 3);
          }
          break;
        }
        this.st = 'peck';
        if ((c.hopT -= dt) <= 0) {
          c.hopT = rnd(1.5, 4);
          c.spot =
            c.ref && !c.ref.dead && c.ref.p.dot(this.p) < Math.cos(0.08)
              ? c.ref.perchoirSurLeDos()
              : Sphere.autourDe(this.p, 0.012, q => Planete.altitude(q) > NIVEAU_DES_TERRES && z2CrowFree(q), 6) || c.spot;
          c.on = 0;
        }
        if (c.t <= 0) {
          c.on = 0;
          z2CrowPick(this);
        }
        break;
      }
      case 'ride': {
        const s = c.s;
        if (!s || !betes.flock.includes(s) || s.st === 'flee' || Horloge.faitNuit(this.p)) {
          c.on = 0;
          z2CrowPick(this);
          break;
        }
        const top = 0.55 * s.sc;
        if (!c.on) {
          if (this.volerVers(s.vp || s.p, top, dt, 0.06)) {
            c.on = 1;
            Carnet.remarquer('ride', this.p);
            contemplation.evenement('ride', this.p);
          }
          break;
        }
        this.p
          .copy(s.vp || s.p)
          .addScaledVector(s.head, -0.004 * s.sc)
          .normalize();
        this.vp = this.p.clone();
        this.alt =
          top +
          (s.moving ? Math.abs(Math.sin(vanim * 12 + s.ph)) * 0.035 : 0) -
          (s.st === 'graze' ? 0.09 * s.sc : s.st === 'rest' ? 0.2 * s.sc : 0);
        this.va = this.alt;
        this.st = 'roost';
        this.head.copy(s.head);
        if (Math.random() < dt * 0.08) {
          this.caw = 0.7;
          Sons.bruit('caw', this.p);
        }
        if (c.t <= 0) {
          c.on = 0;
          z2CrowPick(this);
        }
        break;
      }
      case 'wait': {
        const t = c.tree;
        if (!c.cc || c.cc.t <= 0) {
          z2CrowPick(this);
          break;
        }
        if (t && !c.on) {
          if (this.volerVers(t.p, Dessin.cime(t), dt)) c.on = 1;
          break;
        }
        if (t) {
          this.p.copy(t.p);
          this.alt = Dessin.cime(t);
        }
        this.st = 'roost';
        if (Math.random() < dt * 0.15) {
          this.caw = 0.7;
          Sons.bruit('caw', this.p);
        }
        if (c.t <= 0) {
          c.on = 0;
          z2CrowPick(this);
        }
        break;
      }
      case 'scav': {
        const cc = c.cc;
        if (!cc || cc.t <= 0) {
          c.on = 0;
          z2CrowPick(this);
          break;
        }
        if (betes.wolves.some(w => w.p.dot(cc.p) > Math.cos(0.04))) {
          c.on = 0;
          c.job = 'wait';
          c.tree = Sphere.plusProche(arbres, cc.p, 0.12, z7Tree(this));
          break;
        }
        if (!c.on) {
          if (this.volerVers(c.spot, 0, dt)) {
            c.on = 1;
            Carnet.remarquer('scav', this.p);
            if (!cc.said) {
              cc.said = 1;
              contemplation.evenement('scav', this.p);
            }
          }
          break;
        }
        this.st = 'peck';
        Animal.orienter(this, cc.p, 1);
        if (c.t <= 0) {
          c.on = 0;
          z2CrowPick(this);
        }
        break;
      }
      case 'bath': {
        const pd = c.pd;
        if (!pd || pd.t > pd.life) {
          c.on = 0;
          z2CrowPick(this);
          break;
        }
        if (!c.on) {
          if (this.volerVers(c.spot, 0, dt)) {
            c.on = 1;
            Carnet.remarquer('bath', this.p);
            contemplation.evenement('bath', this.p);
            Sons.bruit('splash', this.p);
          }
          break;
        }
        this.st = 'peck';
        if (Math.random() < dt * 3) lancerGerbe(0, this.p, ['#ffffff', '#bfe6ff'], 2, 0.25, 0.9, 0.5, 0.03, 3);
        if (Math.random() < dt * 0.5) this.caw = 0.4;
        if (c.t <= 0) {
          c.on = 0;
          z2CrowPick(this);
        }
        break;
      }
      case 'mob': {
        const T2 = c.tgt;
        if (!T2 || c.t <= 0 || Horloge.faitNuit(this.p) || (T2 === betes.eagle && T2.st === 'flee')) {
          c.job = 'goTree';
          c.tree = Sphere.plusProche(arbres, this.p, 0.4, z7Tree(this)) || c.tree;
          break;
        }
        c.a += dt * 2.6;
        const tp = Sphere.decaler(T2.p, 0.03, c.a, _zb).clone(),
          alt = T2 === betes.eagle ? T2.alt + 0.25 * Math.sin(c.a * 1.3) : T2.tree ? Dessin.cime(T2.tree) + 0.35 : 0.5;
        this.volerVers(tp, alt, dt, 0.07);
        this.scare = 1;
        if (Math.random() < dt * 0.9) {
          this.caw = 0.7;
          Sons.bruit('caw', this.p);
        }
        if (T2 === betes.eagle) T2.mob += dt;
        else if (betes.owls.includes(T2)) {
          T2.ruf = 0.6;
          T2.awake = 2;
          T2.yt = (T2.yt || 0) + rnd(-1, 1) * dt * 3;
        }
        if (this.p.dot(T2.p) > Math.cos(0.06)) {
          Carnet.remarquer(T2 === betes.eagle ? 'mob' : 'mobowl', this.p);
          if (Math.random() < dt * 0.3) contemplation.evenement(T2 === betes.eagle ? 'mob' : 'mobowl', this.p);
        }
        break;
      }
    }
  }
}
class Castor extends Animal {
  batirSonBarrage(dt) {
    const S = lesBarrages;
    if (!ruisseauxVivants.o) return false;
    this.moving = 0;
    if (ruisseaux.ice > 0.55) {
      this.st = 0;
      this.tree = null;
      this.carry = 0;
      if (!this.cz) {
        if (this.p.distanceTo(lesBarrages.lodge) < 0.012 || Animal.marcherVers(this, lesBarrages.lodge, 0.02, dt, () => true)) {
          this.cz = 1;
          this.moving = 0;
        }
      }
      return true;
    }
    this.cz = 0;
    if (!S.done && !(S.flee > 0)) {
      /* pas d'arbre à portée : une branche fera l'affaire */ this.wt = this.st === this.ws ? (this.wt || 0) + dt : 0;
      this.ws = this.st;
      if (this.st < 2 && this.wt > 26) {
        this.wt = 0;
        this.tree = null;
        this.done = false;
        this.carry = 1;
        this.st = 3;
      } else if (this.st === 3 && this.wt > 24) {
        Animal.marcherVers(this, S.site, 0.02, dt, () => true);
        if (this.wt < 60) return true;
        this.st = 0;
        this.carry = 0;
        this.wt = 0;
      }
    }
    const th = Sphere.plusProcheParmi([...betes.wolves, ...betes.bears.filter(x => x.st !== 'sleep')], this.p, 0.06);
    if (th && !(S.flee > 0)) {
      S.flee = 7;
      contemplation.evenement('plaf', this.p);
      Sons.bruit('splash', this.p);
    }
    return false;
  }
}
let corbeaux = [],
  castors = [],
  crowT = 20;
class Castors {
  site = null;
  w = null;
  pc = null;
  prog = 0;
  done = false;
  boost = 0;
  repT = 90;
  flee = 0;
  lodgeG = null;
  damG = null;
  tip = 0;

  vider() {
    corbeaux = [];
    castors = [];
    crowT = 20;
    biomes.des = null;
    biomes.aurT = 0;
    if (this.lodgeG) scene.remove(this.lodgeG);
    if (this.damG) scene.remove(this.damG);
    Object.assign(this, {
      site: null,
      w: null,
      pc: null,
      prog: 0,
      done: false,
      boost: 0,
      repT: 90,
      flee: 0,
      lodgeG: null,
      damG: null,
      tip: 0
    });
    cactMesh.count = 0;
  }

  castors(s, prog = 0, n = 3) {
    if (!s) return;
    const S = this;
    S.site = s.p.clone();
    S.w = s.w.clone();
    S.pc = s.pc.clone();
    S.prog = 0;
    S.done = false;
    S.lodgeG = new THREE.Group();
    {
      const m = Forme.contour(new THREE.Mesh(lodgeGeo, Forme.matiere(1)), 1.05);
      S.lodgeG.add(m);
    }
    place(S.lodgeG, S.w, -0.06);
    S.lodgeG.scale.setScalar(1.3);
    scene.add(S.lodgeG);
    S.damG = new THREE.Group();
    {
      const m = Forme.contour(new THREE.Mesh(damGeo, Forme.matiere(1)), 1.06);
      S.damG.add(m);
    }
    place(S.damG, S.site, -0.01);
    {
      const v = tangentTo(S.site, S.w).applyQuaternion(S.damG.quaternion.clone().conjugate());
      S.damG.rotateY(Math.atan2(v.x, v.z));
    }
    scene.add(S.damG);
    for (let i = 0; i < n; i++) makeBeaver(Sphere.autourDe(S.w, 0.04, () => true, 4) || S.w);
    if (prog >= 1) this.termine(true);
    else S.prog = prog;
  }

  termine(quiet) {
    const S = this;
    S.prog = 1;
    S.done = true;
    if (!enContemplation() && !zones.some(z => z.k === 'pond')) mkZone('pond', S.pc, 0.1, 1e9, 9);
    if (!quiet) {
      onomatopee('UN ÉTANG !', S.pc, '#6cc8ff', 1.4);
      lancerGerbe(0, S.pc, ['#6cc8ff', '#ffffff'], 18, 0.8, 1.6, 1.4, 0.05, 1.5);
      ecrireAuJournal('Les castors ont fini leur barrage : un étang se forme, les prés alentour resteront verts');
      compteurs.damN = (compteurs.damN || 0) + 1;
    }
  }

  castor(b, dt) {
    b.moving = 0;
    if (b.glow > 0) b.glow -= dt;
    const S = this;
    if (!S.site) {
      b.alive = false;
      return;
    }
    if (Planete.altitude(b.p) > 0.1 && !b.tree) {
      Animal.marcherVers(b, S.w, 0.05, dt, () => true);
      return;
    }
    if (enContemplation() && b.batirSonBarrage(dt)) return;
    const boost = S.boost > 0 ? 2 : enContemplation() ? 0.5 : 1;
    if (S.flee > 0 && b.st !== 4) {
      b.slap = 0.9;
      onomatopeeLegere('PLAF !', b.p, '#6b4423', 2);
    }
    if (S.flee > 0) {
      b.st = 4;
      b.tree = null;
      b.carry = 0;
      if (!b.tg || Animal.marcherVers(b, b.tg, 0.07, dt, beavOk))
        b.tg = Sphere.autourDe(S.w, 0.1, q => Planete.altitude(q) < 0 && !Planete.estPolaire(q), 10) || S.w;
      return;
    }
    const w = loups.find(w => !w.gone && w.p.dot(b.p) > Math.cos(0.08));
    if (w && b.st !== 4) {
      b.slap = 0.9;
      onomatopeeLegere('PLAF !', b.p, '#6b4423', 1.8);
    }
    if (w) {
      b.st = 4;
      b.tree = null;
      Animal.marcherVers(b, S.w, 0.08, dt, beavOk);
      return;
    }
    switch (b.st) {
      case 0: {
        if ((b.t -= dt) > 0) {
          if (!b.tg || Animal.marcherVers(b, b.tg, 0.022, dt, beavOk))
            b.tg = Sphere.autourDe(S.w, 0.06, q => !Planete.estPolaire(q), 8) || S.w;
          return;
        }
        b.t = S.done ? rnd(50, 90) * (enContemplation() ? 3 : 1) : rnd(1, 3);
        b.tree = Sphere.plusProche(
          arbres,
          S.site,
          0.35,
          t =>
            t.amt >= 1 &&
            !(t.fire > 0) &&
            !(t.bloom > 0) &&
            !t.sap &&
            !t.burnt &&
            Planete.altitude(t.p) < 0.1 &&
            !castors.some(o => o !== b && o.tree === t)
        );
        if (b.tree) {
          b.st = 1;
          b.done = false;
        } else if (!S.done && !S.noTreeT) {
          S.noTreeT = 1;
          ecrireAuJournal('Les castors ne trouvent plus d’arbre à ronger près de leur hutte : le barrage attendra que la forêt repousse.');
        }
        return;
      }
      case 1:
        if (!b.tree || b.tree.amt < 1 || b.tree.fire > 0 || b.tree.bloom > 0) {
          b.st = 0;
          b.tree = null;
          return;
        }
        if (b.p.dot(b.tree.p) > Math.cos(0.02) || Animal.marcherVers(b, b.tree.p, 0.045 * boost, dt, beavOk)) {
          b.st = 2;
          b.t = 8 / boost / fauneSauvage.beav;
        } else if (b.done) {
          b.done = false;
          b.st = 0;
          b.tree = null;
        }
        return;
      case 2: {
        const t = b.tree;
        if (!t || t.amt < 1 || t.fire > 0) {
          b.st = 0;
          b.tree = null;
          return;
        }
        t.shk = 0.6;
        if (Math.random() < dt * 3) lancerGerbe(0, t.p, ['#f0cf95', '#c98a4b'], 1, 0.5, 0.6, 0.6, 0.04, 2);
        if (Math.random() < dt * 0.4) onomatopeeLegere('CROUNCH', t.p, '#c98a4b', 2.6);
        if ((b.t -= dt) <= 0) {
          t.amt -= 1;
          if (t.amt < 1) {
            t.amt = Math.max(0, t.amt);
            t.fall = 1;
            t.vig -= 1;
            onomatopee('CRAC… BOUM !', t.p, '#c98a4b', 0.9);
          }
          b.carry = 1;
          b.st = 3;
          b.tree = null;
          b.done = false;
          compteurs.beavCut = (compteurs.beavCut || 0) + 1;
          if (!this.tip) {
            this.tip = 1;
            ecrireAuJournal(
              'Des castors abattent des arbres au bord de l’eau : ils bâtissent un barrage. Bénissez-les pour les aider… ou punissez le barrage.'
            );
          }
        }
        return;
      }
      case 3:
        if (b.p.dot(S.site) > Math.cos(0.02) || Animal.marcherVers(b, S.site, 0.04 * boost, dt, beavOk)) {
          b.carry = 0;
          b.st = 0;
          b.t = S.done ? rnd(50, 90) : rnd(1, 3);
          b.pat = 1.2;
          if (!S.done) {
            S.prog = Math.min(1, S.prog + 0.09 * boost * fauneSauvage.beav);
            lancerGerbe(0, S.site, ['#8b5a2b', '#a06a35'], 6, 0.6, 0.8, 0.8, 0.05, 2);
            onomatopeeLegere('TOC TOC', S.site, '#c98a4b', 2.4);
            if (S.prog >= 1) this.termine();
          }
        } else if (b.done) {
          b.done = false;
          b.carry = 0;
          b.st = 0;
        }
        return;
      default:
        b.st = 0;
    }
  }

  battreUneFois() {
    if (biomes.aurT > 0) biomes.aurT--;
    if ((crowT -= 1) <= 0) {
      crowT = rnd(25, 45);
      const n = clamp(Math.round(arbres.length / 22), 2, 7);
      if (corbeaux.length < n) {
        const t = pick(arbres.filter(roostOk));
        if (t) makeCrow(t, true);
      }
    }
    const S = this;
    if (S.site) {
      if (S.boost > 0) S.boost--;
      if (S.flee > 0) S.flee--;
      if (castors.length < 3 && (S.repT -= 1) <= 0) {
        S.repT = 100;
        if (arbres.some(t => t.p.dot(S.site) > Math.cos(0.4))) makeBeaver(S.w);
      }
      if (S.done) {
        rainOn(S.pc, 0.16, false);
        if (Math.random() < 0.5) lancerGerbe(0, S.pc, ['#6cc8ff', '#ffffff'], 2, 0.3, 0.8, 0.8, 0.03, 2);
        if (herbes.length < GNAT + 10 && Math.random() < 0.06) {
          const q = Sphere.autourDe(
            S.pc,
            0.17,
            q => Planete.convientALHerbe(q) && q.dot(S.pc) < Math.cos(0.06) && !herbes.some(g => g.p.dot(q) > Math.cos(0.03)),
            8
          );
          if (q) teintesDeNuit.herbe(q, 0.7);
        }
        colonies.forEach((c, ci) => {
          let n = 0;
          for (const s of moutons) if (s.alive && s.col === ci && s.p.dot(S.pc) > Math.cos(0.2)) n++;
          if (n) c.damT = (c.damT || 0) + Math.min(n, 3);
        });
      }
    }
    for (const z of zones)
      if (z.k === 'oasis') {
        rainOn(z.p, z.r, false);
        if (arbres.some(t => t.amt >= 1 && t.p.dot(z.p) > z.cr)) z.t = Math.max(z.t, 20);
        if (z.t < 2) ecrireAuJournal('Une oasis s’assèche : le sable reprend ses droits');
      }
  }

  dessinerFaune(rdt) {
    const dt = Math.min(rdt, 0.1);
    let ci = 0;
    for (const k of corbeaux) {
      if (ci >= MAXCR) break;
      if (!k.vp || k.vp.dot(k.p) < 0.99) k.vp = k.p.clone();
      else Dessin.suivreLeSol(k.vp, k.p, Math.min(1, rdt * 8));
      if (k.va === undefined) k.va = k.alt;
      const dAlt = k.alt - k.va;
      k.va += dAlt * Math.min(1, rdt * 6);
      if (k.caw > 0) k.caw -= dt;
      // virage : roulis selon la rotation du cap
      if (!k.hp0) k.hp0 = k.head.clone();
      const turn = _cwH.crossVectors(k.hp0, k.head).dot(k.vp) / Math.max(dt, 1e-3);
      k.hp0.copy(k.head);
      k.roll = (k.roll || 0) + (clamp(-turn * 0.5, -0.6, 0.6) - (k.roll || 0)) * Math.min(1, dt * 4);
      const fl = k.st === 'fly',
        va = vanim + k.id * 1.3,
        land = !fl && Math.abs(dAlt) > 0.08,
        low = fl && k.va < 0.5;
      let pitch = 0,
        yaw = 0,
        roll = 0,
        sy = 1,
        lift = 0,
        a = -0.2,
        fold = true;
      if (fl || land) {
        fold = false;
        roll = fl ? k.roll : 0;
        const fast = k.scare > 0 || low || land,
          ph = (va * 0.35) % 1;
        if (fast) a = Math.sin(va * (k.scare > 0 ? 24 : 18)) * 0.9;
        else if (ph < 0.55) a = Math.sin(va * 14) * 0.85;
        else a = 0.12 + Math.sin(va * 2) * 0.05;
        pitch = land ? -0.35 : low ? -0.25 : -0.05 + 0.1 * Math.sin(va * 1.3);
        lift = Math.sin(va * 3) * 0.06 + (a > 0 ? a * 0.03 : 0);
      } else if (k.st === 'peck') {
        const ph = (va * 1.6) % 1;
        if (ph < 0.3) pitch = 0.75 * Math.sin((ph / 0.3) * Math.PI);
        else if (ph < 0.45) {
          lift = Math.sin(((ph - 0.3) / 0.15) * Math.PI) * 0.08;
          a = 0.3;
          fold = false;
        } else yaw = Math.sin(va * 0.9 + k.id) * 0.5;
      } else {
        const t = va % 9,
          look = Dessin.parPaliers(va / 3 + k.id);
        yaw = Math.sin(look * 2.3) * 0.7;
        pitch = -0.05;
        if (t > 7.6 && t < 8.3) {
          sy = 1.12 + 0.04 * Math.sin(va * 30);
          a = 0.1;
        } // ébouriffe
        if (k.fed > 0) lift = Math.abs(Math.sin(va * 6)) * 0.03;
      }
      if (k.caw > 0) {
        const c = Math.sin(Math.min(1, k.caw / 0.7) * Math.PI);
        pitch -= 0.45 * c;
        a = Math.max(a, 0.5 * c);
        fold = fold && c < 0.3;
        sy *= 1 + 0.08 * c;
      }
      vp.copy(k.vp).multiplyScalar(R * (1 + Math.max(Planete.altitude(k.vp), 0)) + k.va + lift);
      orient(k.vp, Dessin.tourDeFace(k.vp, k.head), vp, enContemplation() ? TAILLES.crow : 1.8);
      pose(pitch, yaw, roll, sy, 0);
      crowMesh.setMatrixAt(ci, m4);
      _cwA.copy(m4);
      wingSet(crowWL, ci, 1, a, fold);
      wingSet(crowWR, ci, -1, a, fold);
      if (k.glow > 0 && Math.random() < rdt * 6) lancerGerbe(0, k.vp, ['#ffe9a0', '#ffffff'], 1, 0.3, 1, 0.6, 0.03, -0.3);
      if (fl && k.scare > 0 && Math.random() < rdt * 2) lancerGerbe(0, k.vp, ['#2c2c38'], 1, 0.3, 0.2, 1.2, 0.04, 1);
      ci++;
    }
    for (const m of [crowMesh, crowWL, crowWR]) {
      m.count = ci;
      m.instanceMatrix.needsUpdate = true;
    }
    let bi = 0,
      li = 0;
    for (const b of castors) {
      if (bi >= MAXBV) break;
      if (!b.vp || b.vp.dot(b.p) < 0.998) b.vp = b.p.clone();
      else Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 10));
      if (b.slap > 0) b.slap -= dt;
      if (b.pat > 0) b.pat -= dt;
      const va = vanim + b.id * 2.1,
        h = Planete.altitude(b.vp),
        pd = enContemplation() && ruisseauxVivants.v > 0.05 && eaIn(b.vp),
        sw = h < 0 || pd;
      let pitch = 0,
        yaw = 0,
        roll = 0,
        sy = 1,
        lift = 0,
        tA = 0.12,
        tW = 0;
      if (sw) {
        pitch = -0.12;
        lift = Math.sin(va * 2.4) * 0.02;
        tW = Math.sin(va * (b.moving ? 7 : 2)) * 0.35;
        tA = 0;
        if (b.moving && Math.random() < rdt * 3)
          lancerParticule(
            2,
            _lv.copy(b.vp).multiplyScalar(pd ? R * (1 + ruisseauxVivants.lv) + 0.03 : R + 0.01),
            b.vp,
            0,
            0,
            1.4,
            0.26,
            '#fff'
          );
      } else if (b.st === 2) {
        const up = Math.sin(va * 0.5) > 0.6;
        pitch = up ? -0.45 : 0.35 + 0.1 * Math.sin(va * 24);
        yaw = up ? 0 : Math.sin(va * 3) * 0.25;
        tA = up ? -0.3 : 0.15;
      } else if (b.moving) {
        roll = Math.sin(va * 9) * 0.14;
        lift = Math.abs(Math.sin(va * 9)) * 0.035;
        pitch = b.carry ? -0.1 : 0.06;
        tW = Math.sin(va * 9) * 0.2;
      } else if (b.pat > 0) {
        pitch = 0.3 * Math.abs(Math.sin(va * 12));
        tA = 0.5 * Math.abs(Math.sin(va * 12));
      } else {
        const t = (va + b.id) % 12;
        if (t < 2.5) {
          pitch = -0.5;
          sy = 1.05;
          yaw = Math.sin(va * 1.5) * 0.5;
        } else if (t < 4.5) {
          roll = Math.sin(va * 10) * 0.12;
          pitch = 0.25;
          sy = 0.92;
        } else {
          sy = 0.95 + 0.03 * Math.sin(va * 2.5);
        }
      }
      if (b.slap > 0) {
        const s2 = Math.sin(Math.min(1, b.slap / 0.9) * Math.PI * 3);
        tA = -0.9 * Math.max(0, s2) + 0.4;
        pitch -= 0.15;
        if (b.slap > 0.5 && Math.random() < rdt * 10)
          lancerGerbe(0, b.vp, sw ? ['#9fd8ff', '#ffffff'] : ['#d8c9a8'], 1, 0.5, 1.2, 0.6, 0.05, 2.5);
      }
      vp.copy(b.vp).multiplyScalar((sw ? (pd ? R * (1 + ruisseauxVivants.lv) : R) - 0.07 - (b.cz ? 0.5 : 0) : R * (1 + h)) + lift);
      orient(b.vp, Dessin.tourDeFace(b.vp, b.head), vp, 1.5);
      pose(pitch, yaw, roll, sy, 0);
      beavMesh.setMatrixAt(bi, m4);
      _cwA.copy(m4);
      _cwB.makeTranslation(0, 0.06, -0.12).multiply(_cwC.makeRotationX(tA)).multiply(_cwD.makeRotationY(tW));
      beavTail.setMatrixAt(bi, _cwD.multiplyMatrices(_cwA, _cwB));
      if (b.carry) {
        _cwB.makeTranslation(0, 0.14, 0.24).multiply(_cwC.makeRotationY(Math.sin(va * 4) * 0.08));
        beavLog.setMatrixAt(li++, _cwD.multiplyMatrices(_cwA, _cwB));
      }
      if (b.glow > 0 && Math.random() < rdt * 6) lancerGerbe(0, b.vp, ['#ffe9a0', '#ffffff'], 1, 0.3, 1, 0.6, 0.03, -0.3);
      bi++;
    }
    beavMesh.count = beavTail.count = bi;
    beavLog.count = li;
    for (const m of [beavMesh, beavTail, beavLog]) m.instanceMatrix.needsUpdate = true;
    if (this.damG) {
      this.damG.visible = this.prog > 0.02;
      const sc = 1.3 * Math.max(0.1, this.prog),
        w = this.done ? 1 + 0.01 * Math.sin(anim * 2) : 1;
      this.damG.scale.set(1.3 * w, sc, 1.3);
      if (this.done && Math.random() < rdt * 1.5)
        lancerParticule(
          2,
          _lv.copy(this.site).multiplyScalar(Math.max(R, Planete.rayonDuSol(this.site)) + 0.02),
          this.site,
          0,
          0,
          1.2,
          0.3,
          '#e8f6ff'
        );
    }
    let si = 0;
    for (const c of colonies)
      if (c.tech.has('epouv'))
        for (const at of c.field ? [c.p, c.field.p] : [c.p]) {
          if (si >= MAXSC) break;
          Sphere.decaler(at, at === c.p ? 0.1 : 0.05, at === c.p ? c.rot + 2.2 : 1.3, _scq);
          const scare = corbeaux.some(k => k.scare > 0 && k.p.dot(at) > Math.cos(0.2));
          upright(
            _scq,
            R * (1 + Math.max(Planete.altitude(_scq), 0)),
            1.4,
            1.4,
            1.4,
            0.3 + Math.sin(anim * (scare ? 9 : 1.5) + si) * (scare ? 0.25 : 0.06)
          );
          scMesh.setMatrixAt(si++, m4);
        }
    scMesh.count = si;
    scMesh.instanceMatrix.needsUpdate = true;
  }
}
const lesBarrages = new Castors();

function pickDesert() {
  for (let i = 0; i < 3000; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.02 || h > 0.09 || Math.abs(p.y) > 0.7) continue;
    if (relief.L.some(m => m.c.dot(p) > Math.cos(0.72)) || ruisseaux.P.some(o => o.p.dot(p) > Math.cos(i < 1500 ? 0.3 : 0.12))) continue;
    if (colonies.some(c => c.p.dot(p) > Math.cos(0.95)) || tanieres.some(d => d.p.dot(p) > Math.cos(0.55))) continue;
    let ok = 0;
    for (let k = 0; k < 8; k++) if (Planete.altitude(Sphere.decaler(p, 0.2, (k / 8) * TAU, _q)) > NIVEAU_DES_TERRES) ok++;
    if (ok >= 6) return p;
  }
  return null;
}
function setDesert(p, r = 0.3) {
  biomes.des = p ? { p: p.clone(), r, cr: Math.cos(r) } : null;
  refresh();
  buildDesert();
}
var CACTI = [];
function buildDesert() {
  let ci = 0;
  const D = biomes.des;
  CACTI = [];
  if (D)
    for (let i = 0; i < 300 && ci < MAXCA; i++) {
      const q = Sphere.decaler(D.p, Math.sqrt(Math.random()) * D.r * 0.9, rnd(0, TAU), new V3()),
        h = Planete.altitude(q);
      if (h <= 0.01 || h > 0.13) continue;
      const sc = rnd(0.9, 1.5);
      upright(q, R * (1 + h), sc, sc * rnd(0.8, 1.25), sc, rnd(0, TAU));
      cactMesh.setMatrixAt(ci++, m4);
      CACTI.push({ p: q, r: (0.075 * sc) / R });
    }
  cactMesh.count = ci;
  cactMesh.instanceMatrix.needsUpdate = true;
}
function aurora(p) {
  if (biomes.aurT > 0) return false;
  biomes.aurT = 30;
  natAdd('col', -0.08);
  for (const c of colonies) if (c.wrath) c.wrath = Math.max(0, c.wrath - 0.2);
  for (let i = 0; i < 5; i++)
    setTimeout(() => lancerGerbe(0, p, ['#6dffb0', '#9a7bff', '#5ff0ff', '#c8ffde'], 12, 1.6, 3.2, 2.6, 0.09, -0.5), i * 220);
  onomatopee('AURORE BORÉALE !', p, '#8dffc8', 1.4);
  ecrireAuJournal('Une aurore boréale danse sur la banquise : les moutons qui lèvent les yeux s’apaisent (Colère −)');
  return true;
}
function oasis(p) {
  if (zones.filter(z => z.k === 'oasis').length >= 3) {
    ecrireAuJournal('Le désert ne porte pas plus de trois oasis à la fois.');
    return false;
  }
  mkZone('oasis', p, 0.09, 150, 6);
  natAdd('eau', 0.04);
  rainOn(p, 0.1, false);
  let g = 0;
  for (let i = 0; i < 4; i++) {
    const q = Sphere.autourDe(p, 0.07, q => Planete.convientALHerbe(q) && !herbes.some(o => o.p.dot(q) > Math.cos(0.025)), 12);
    if (q && teintesDeNuit.herbe(q, 0.9)) g++;
  }
  {
    const q = Sphere.autourDe(
      p,
      0.05,
      q => Planete.altitude(q) > 0.02 && Planete.altitude(q) < 0.12 && !arbres.some(o => o.p.dot(q) > Math.cos(0.028)),
      12
    );
    if (q) {
      addRes(arbres, MAXT, q, 0.15);
      arbres[arbres.length - 1].sap = true;
    }
  }
  lancerGerbe(0, p, ['#43c0d0', '#9be07a', '#ffffff'], 18, 0.8, 1.8, 1.4, 0.05, 1.5);
  onomatopee('OASIS !', p, '#43c0d0', 1.3);
  ecrireAuJournal('Une oasis jaillit dans le désert : de l’eau et de l’herbe pour 2 min 30… qui tiendront tant que des arbres y poussent');
  compteurs.oasisN = (compteurs.oasisN || 0) + 1;
  return true;
}
function vitrify(p) {
  let n = 0;
  for (let i = 0; i < 2; i++) {
    const q = Sphere.autourDe(p, 0.04, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 10);
    if (q && rochers.length < MAXR) {
      addRes(rochers, MAXR, q, rnd(1.5, 2.5));
      n++;
    }
  }
  natAdd('sol', 0.04);
  for (let i = 0; i < 2; i++) lancerGerbe(0, p, ['#bfe9ff', '#ffffff', '#f3d48a'], 12, 1.2, 1.4, 1.2, 0.06, 2.5);
  onomatopee('VITRIFIÉ !', p, '#bfe9ff', 1.3);
  ecrireAuJournal(n ? 'La foudre vitrifie le sable : des dalles de verre, à tailler comme de la pierre' : 'La foudre vitrifie le sable');
  return true;
}
/* Corbeaux : ils nichent dans les arbres, pillent les champs ; bénis, ils sèment */
const arbK = () => (enContemplation() ? TAILLES.tree : 1); /* arbres plus hauts en Contemplation */

const roostOk = t => !!t && t.amt >= 1.5 && !(t.fire > 0) && !t.sap && !t.dead && !t.burnt;
function makeCrow(t, high) {
  if (corbeaux.length >= MAXCR || !t) return null;
  const k = new Corbeau({
    id: ++sid,
    p: t.p.clone(),
    head: Sphere.capAuHasard(t.p),
    alt: Dessin.cime(t),
    st: 'roost',
    tree: t,
    tg: null,
    food: null,
    hunger: rnd(0, 0.4),
    fed: 0,
    scare: 0,
    peckT: 0,
    hopT: rnd(5, 20),
    glow: 0,
    orphan: 0,
    moving: 0
  });
  if (high) {
    k.st = 'fly';
    k.alt = 2.5;
    k.p = Sphere.decaler(t.p, 0.35, rnd(0, TAU), new V3());
    k.head = tangentTo(k.p, t.p);
  }
  k.kind = 'crow';
  k.name = nameFor(CROWN, k.id);
  corbeaux.push(k);
  return k;
}
function crowFood(k) {
  const t = Sphere.plusProche(arbres, k.p, 1.4, t => t.bloom > 3 && t.amt >= 1 && !(t.fire > 0));
  if (t) return { t, p: t.p };
  let best = null,
    bd = Math.cos(1.1);
  for (const c of colonies) {
    const f = c.field;
    if (f && f.sown && f.g > 0.12 && f.p.dot(k.p) > bd) {
      bd = f.p.dot(k.p);
      best = { c, p: f.p };
    }
  }
  if (best) return best;
  const g = Sphere.plusProche(herbes, k.p, 0.8, g => g.wheat && g.amount > 0.25);
  if (g) return { g, p: g.p };
  bd = Math.cos(1.1);
  for (const c of colonies)
    if (c.res.foin > 12 && c.p.dot(k.p) > bd) {
      bd = c.p.dot(k.p);
      best = { v: c, p: c.p };
    }
  return best;
}
const crowFoodOk = f =>
  f.t
    ? f.t.bloom > 0 && f.t.amt >= 1 && !(f.t.fire > 0)
    : f.c
      ? !!(f.c.field && f.c.field.sown && f.c.field.g > 0.05)
      : f.g
        ? !(f.g.dead || f.g.amount < 0.05)
        : f.v
          ? f.v.res.foin > 8
          : false;
class FauneSauvage {
  crow = 1;
  beav = 1;

  corbeau(k, dt) {
    k.hunger = Math.min(1, k.hunger + (dt / 80) * this.crow);
    k.moving = 0;
    if (k.fed > 0) k.fed -= dt;
    if (k.scare > 0) k.scare -= dt;
    if (k.glow > 0) k.glow -= dt;
    if (!roostOk(k.tree) || !arbres.includes(k.tree)) {
      k.tree = Sphere.plusProche(arbres, k.p, 1.4, roostOk);
      if (!k.tree) {
        k.orphan += dt;
        if (k.orphan > 25) k.dead = true;
        k.st = 'fly';
        k.alt = Math.min(2, k.alt + dt);
        if (!k.tg || Animal.marcherVers(k, k.tg, 0.12, dt, () => true)) k.tg = Sphere.decaler(k.p, 0.4, rnd(0, TAU), new V3());
        return;
      }
    }
    k.orphan = 0;
    if (k.st === 'peck' && k.food) {
      const f = k.food;
      if (k.scare > 0 || k.hunger < 0.08 || (k.fed > 0 && !f.t) || !crowFoodOk(f)) {
        k.food = null;
        k.st = 'fly';
      } else {
        k.alt += ((f.t ? Dessin.cime(f.t) : 0) - k.alt) * Math.min(1, dt * 4);
        k.peckT += dt;
        k.hunger = Math.max(0, k.hunger - dt * (f.t ? 0.07 : 0.05));
        const caw = (pr, txt = 'CROA !') => {
          if (Math.random() < dt * pr) {
            onomatopeeLegere(txt, k.p, '#55556a', 2.2);
            k.caw = 0.7;
          }
        };
        if (f.t) {
          caw(0.15, 'MIAM !');
          f.t.shk = 0.3;
          if (Math.random() < dt * 0.03) crowSeed(f.t.p);
          compteurs.crowFruit = (compteurs.crowFruit || 0) + dt;
        } else if (f.c) {
          const c = f.c,
            fl = c.field;
          fl.g = Math.max(0, fl.g - 0.009 * dt * this.crow);
          fl.stock = Math.max(0, (fl.stock || 0) - 0.05 * dt * this.crow);
          compteurs.crowPeck = (compteurs.crowPeck || 0) + dt;
          if (!compteurs.crowTip) {
            compteurs.crowTip = 1;
            ecrireAuJournal(
              `Des corbeaux pillent le champ de ${c.name} ! Bénissez-les pour les rassasier, foudroyez-les pour les chasser, bénissez un arbre pour les attirer ailleurs… ou laissez les moutons apprendre à les effrayer.`,
              c
            );
          }
          caw(0.3);
          crowGuard(k, c, fl.p, 0.07, this.crow === 1);
        } else if (f.v) {
          const c = f.v;
          c.res.foin = Math.max(0, c.res.foin - 0.025 * dt);
          compteurs.crowHay = (compteurs.crowHay || 0) + dt;
          if (!compteurs.crowTip2) {
            compteurs.crowTip2 = 1;
            ecrireAuJournal(
              `Des corbeaux picorent le foin de ${c.name} ! Une sentinelle ou un chien les chasse ; un arbre béni les attire ailleurs.`,
              c
            );
          }
          caw(0.3);
          if (!crowGuard(k, c, c.p, 0.1, false) && Math.random() < dt * 0.04) crowGuard(k, c, c.p, 0.12, true);
        } else {
          f.g.amount = Math.max(0, f.g.amount - 0.03 * dt);
          caw(0.2);
        }
        return;
      }
    }
    if (k.scare > 0 && k.st !== 'roost') {
      if (crowFly(k, k.tree.p, dt, 0.2)) k.st = 'roost';
      return;
    }
    if (k.food && !crowFoodOk(k.food)) k.food = null;
    if (!(k.scare > 0) && k.hunger > 0.5 && !(k.fed > 0) && (k.food || (k.food = crowFood(k)))) {
      if (!k.tg || k.tgFor !== k.food) {
        k.tg = k.food.t ? k.food.p.clone() : Sphere.decaler(k.food.p, k.food.v ? rnd(0.04, 0.08) : rnd(0, 0.035), rnd(0, TAU), new V3());
        k.tgFor = k.food;
      }
      if (crowFly(k, k.tg, dt)) {
        k.st = 'peck';
        k.peckT = 0;
      }
      return;
    }
    if (k.st !== 'roost') {
      if (crowFly(k, k.tree.p, dt)) {
        k.st = 'roost';
        if (k.seed) {
          k.seed = 0;
          crowSeed(k.p);
        }
      }
      return;
    }
    k.alt += (Dessin.cime(k.tree) - k.alt) * Math.min(1, dt * 4);
    if (Math.random() < dt / 25) {
      k.caw = 0.7;
      onomatopeeLegere('CROA !', k.p, '#55556a', 2.8);
    }
    if (k.fed > 0) k.hunger = Math.min(k.hunger, 0.3);
    if ((k.hopT -= dt) <= 0) {
      k.hopT = k.fed > 0 ? rnd(6, 10) : rnd(15, 40);
      const t = Sphere.plusProche(arbres, Sphere.decaler(k.p, rnd(0.08, 0.3), rnd(0, TAU), new V3()), 0.2, t => roostOk(t) && t !== k.tree);
      if (t) {
        k.tree = t;
        k.st = 'fly';
        if (k.fed > 0) k.seed = 1;
      } else if (k.fed > 0) crowSeed(k.p);
    }
  }
}
const fauneSauvage = new FauneSauvage(); // réglages de chapitre (1 = normal)
function crowGuard(k, c, at, r, any) {
  const ci = colonies.indexOf(c),
    gd =
      moutons.find(s => s.alive && s.col === ci && (any || s.job === 11) && s.p.dot(at) > Math.cos(r)) ||
      chiens.find(d => !d.gone && d.p.dot(at) > Math.cos(0.1));
  if (gd && k.peckT > 0.6) {
    scareCrows(at, 0.14, 20);
    if (T - (c.crowKT || -99) > 12) {
      c.crowKT = T;
      c.crowK = (c.crowK || 0) + 1;
    }
    onomatopee('OUSTE !', at, '#ffffff', 1);
    return true;
  }
  if (c.tech.has('epouv') && k.peckT > 2.5) {
    scareCrows(at, 0.14, 30);
    onomatopeeLegere('L’ÉPOUVANTAIL !', at, '#f2c230', 1.6);
    return true;
  }
  return false;
}
function crowFly(k, tg, dt, spd = 0.16) {
  k.st = 'fly';
  k.alt = Math.min(1.5, k.alt + dt * 1.6);
  return Animal.marcherVers(k, tg, spd, dt, () => true);
}
function scareCrows(p, r, t) {
  for (const k of corbeaux)
    if (k.p.dot(p) > Math.cos(r)) {
      k.scare = Math.max(k.scare, t);
      k.food = null;
      if (k.st === 'peck') k.st = 'fly';
    }
}
function crowSeed(p) {
  const q = Sphere.autourDe(p, 0.07, q => Planete.convientALHerbe(q) && !herbes.some(g => g.p.dot(q) > Math.cos(0.03)), 10);
  if (Math.random() < 0.45) return;
  if (q && Math.random() < 0.7) {
    if (teintesDeNuit.herbe(q, 0.5)) {
      onomatopeeLegere('PLOC', q, '#9be07a', 2.5);
      compteurs.crowSeed = (compteurs.crowSeed || 0) + 1;
    }
    return;
  }
  const t = Sphere.autourDe(
    p,
    0.07,
    q => okTree(q) && !arbres.some(o => o.p.dot(q) > Math.cos(0.028)) && !colonies.some(c => c.p.dot(q) > Math.cos(0.15)),
    10
  );
  if (t && arbres.length < MAXT) {
    addRes(arbres, MAXT, t, 0.12);
    arbres[arbres.length - 1].sap = true;
    onomatopeeLegere('PLOC', t, '#9be07a', 2.5);
    compteurs.crowSeed = (compteurs.crowSeed || 0) + 1;
  }
}

/* Castors : ils rongent les arbres pour bâtir un barrage ; l'étang garde les prés verts */
const beavOk = q => !Planete.estPolaire(q) && Planete.altitude(q) < 0.1;
function pickBeav() {
  for (let i = 0; i < 4000; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.006 || h > 0.03 || Math.abs(p.y) > POLE - 0.1 || Planete.estDesert(p)) continue;
    if (
      colonies.some(c => c.p.dot(p) > Math.cos(0.45)) ||
      !colonies.some(c => c.p.dot(p) > Math.cos(0.95)) ||
      tanieres.some(d => d.p.dot(p) > Math.cos(0.3))
    )
      continue;
    let w = null;
    for (let k = 0; k < 12 && !w; k++) {
      const q = Sphere.decaler(p, 0.06, (k / 12) * TAU, new V3());
      if (Planete.altitude(q) < -0.006) w = q;
    }
    if (!w) continue;
    if (arbres.filter(t => t.p.dot(p) > Math.cos(0.3)).length < 4) continue;
    const away = tangentTo(p, w).negate(),
      pc = p.clone().multiplyScalar(Math.cos(0.1)).addScaledVector(away, Math.sin(0.1)).normalize();
    if (Planete.altitude(pc) <= NIVEAU_DES_TERRES + 0.004) continue;
    return { p, w, pc };
  }
  return null;
}
function makeBeaver(p) {
  if (castors.length >= MAXBV) return null;
  const b = new Castor({
    id: ++sid,
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    st: 0,
    tree: null,
    carry: 0,
    t: rnd(1, 4),
    alive: true,
    moving: 0,
    glow: 0,
    tg: null,
    kind: 'beaver'
  });
  b.name = nameFor(BEAVN, b.id);
  castors.push(b);
  return b;
}

function damBreak() {
  const S = lesBarrages;
  if (!S.site || S.prog < 0.15) return false;
  const was = S.done,
    wood = Math.round(2 + S.prog * 4);
  S.prog = 0;
  S.done = false;
  S.flee = 25;
  zones = zones.filter(z => z.k !== 'pond');
  for (const b of lapins) if (b.alive && b.p.dot(S.pc) > Math.cos(0.06)) b.alive = false;
  rainOn(S.pc, 0.14, false);
  natAdd('eau', 0.05);
  const c = colonies.length ? colonies.reduce((a, c) => (c.p.dot(S.site) > a.p.dot(S.site) ? c : a)) : null;
  if (c && c.p.dot(S.site) > Math.cos(1)) c.res.bois += wood;
  for (let i = 0; i < 3; i++) lancerGerbe(0, S.site, ['#6cc8ff', '#ffffff', '#8b5a2b'], 14, 1.4, 1.8, 1.4, 0.07, 2.5);
  onomatopee('SPLAAASH !', S.site, '#6cc8ff', 1.5);
  compteurs.damBreak = (compteurs.damBreak || 0) + 1;
  ecrireAuJournal(
    `Le barrage cède${was ? ' et l’étang se vide' : ''} : ${c && c.p.dot(S.site) > Math.cos(1) ? `${wood} bois flotté dérive jusqu’à ${c.name}` : 'les rondins dérivent au loin'}. Les castors fuient… puis recommenceront.`,
    c
  );
  return true;
}

function seedFauna() {
  for (let i = 0; i < 3; i++) {
    const t = pick(arbres.filter(roostOk));
    if (t) makeCrow(t);
  }
  lesBarrages.castors(pickBeav());
}
function faunaTick(dt) {
  if (mode !== 'cozy') for (const k of corbeaux) fauneSauvage.corbeau(k, dt);
  if (corbeaux.some(k => k.dead)) corbeaux = corbeaux.filter(k => !k.dead);
  for (const b of castors) if (b.alive) lesBarrages.castor(b, dt);
  if (castors.some(b => !b.alive)) castors = castors.filter(b => b.alive);
}

function faunaBless(p, cr) {
  let nc = 0;
  const cc = Math.min(cr, Math.cos(0.12));
  for (const k of corbeaux)
    if (k.p.dot(p) > cc) {
      k.fed = 60;
      k.hunger = 0;
      k.glow = 2;
      k.food = null;
      k.scare = 0;
      if (k.st === 'peck') k.st = 'fly';
      nc++;
    }
  if (nc) {
    onomatopee('CROA ? MERCI !', p, '#ffe9a0', 1.1);
    ecrireAuJournal(
      `${plural(nc, 'corbeau')} béni${nc > 1 ? 's' : ''} : rassasiés, ils laissent les champs et sèment des graines en volant`
    );
    compteurs.crowBless = (compteurs.crowBless || 0) + nc;
    natAdd('vie', 0.01);
  }
  const S = lesBarrages;
  if (
    S.site &&
    (castors.some(b => b.p.dot(p) > cr) ||
      S.site.dot(p) > Math.cos(0.1) ||
      S.w.dot(p) > Math.cos(0.1) ||
      (S.done && S.pc.dot(p) > Math.cos(0.12)))
  ) {
    S.boost = 60;
    S.flee = 0;
    for (const b of castors) b.glow = 2;
    compteurs.beavBless = (compteurs.beavBless || 0) + 1;
    if (S.done) {
      for (let i = 0; i < 3; i++) {
        const q = Sphere.autourDe(S.pc, 0.15, q => Planete.convientALHerbe(q) && !herbes.some(g => g.p.dot(q) > Math.cos(0.03)), 12);
        if (q) teintesDeNuit.herbe(q, 0.9);
      }
      onomatopee('L’ÉTANG REVERDIT !', S.pc, '#9be07a', 1.1);
      ecrireAuJournal('Bénédiction sur l’étang des castors : les berges reverdissent');
    } else {
      onomatopee('AU BOULOT !', S.site, '#c98a4b', 1.2);
      ecrireAuJournal(
        'Les castors bénis redoublent d’ardeur : le barrage monte deux fois plus vite… et les arbres tombent deux fois plus vite'
      );
    }
  }
}
function faunaBolt(p) {
  let kc = 0,
    kb = 0,
    sc = 0;
  for (const k of corbeaux)
    if (!k.dead && k.p.dot(p) > Math.cos(0.045)) {
      k.dead = true;
      kc++;
      lancerGerbe(0, k.p, ['#2c2c38', '#55556a', '#1d1d27'], 10, 1.2, 1.6, 1.2, 0.05, 1.5);
    }
  for (const k of corbeaux)
    if (!k.dead && k.p.dot(p) > Math.cos(0.6)) {
      k.scare = 40;
      k.food = null;
      k.fed = 0;
      if (k.st === 'peck') k.st = 'fly';
      sc++;
    }
  for (const b of castors)
    if (b.alive && b.p.dot(p) > Math.cos(0.06)) {
      b.alive = false;
      kb++;
    }
  if (kc) onomatopee('CROAAA !', p, '#55556a', 1.2);
  if (kc || kb)
    ecrireAuJournal(
      `Foudre : ${kc ? plural(kc, 'corbeau') : ''}${kc && kb ? ' et ' : ''}${kb ? plural(kb, 'castor') : ''} foudroyé${kc + kb > 1 ? 's' : ''}${sc ? ' — les autres corbeaux fuient, terrifiés' : ''}`
    );
  else if (sc) ecrireAuJournal('Les corbeaux s’envolent, terrifiés par la foudre');
  if (kc) corbeaux = corbeaux.filter(k => !k.dead);
  if (kb) castors = castors.filter(b => b.alive);
}
const _cwA = new THREE.Matrix4(),
  _cwB = new THREE.Matrix4(),
  _cwC = new THREE.Matrix4(),
  _scq = new V3();
const _cwD = new THREE.Matrix4(),
  _cwH = new V3();
function wingSet(mesh, i, side, a, fold) {
  _cwB.makeTranslation(side * 0.05, 0.16, 0).multiply(_cwC.makeRotationZ(side * a));
  if (fold) _cwB.multiply(_cwC.makeScale(0.55, 1, 1));
  mesh.setMatrixAt(i, _cwD.multiplyMatrices(_cwA, _cwB));
}
