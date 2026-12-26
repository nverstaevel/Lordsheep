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
