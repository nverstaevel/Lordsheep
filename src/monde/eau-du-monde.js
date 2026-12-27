class EauDuMonde {
  on = 0;
  mer = 0;
  vap = 0;
  S0 = 0;
  snP = 0;
  G = null;
  al = 0;
  show = 0;
  nk = 1;
  fa = {};
  fx = {};
  st = null;
  tours = 0;
  dt = 0;
  te = 0;
  et = 0;
  At = 1;
  bT = 0;

  si() {
    return this.sp || ecosysteme;
  }

  masse() {
    let n = this.vap,
      g = this.S0,
      s = this.snP,
      r = 0,
      l = 0;
    for (const c of averses) n += c.m || 0;
    for (const x of ruisseaux.R) {
      g += x.g;
      s += x.sn;
      r += x.V;
    }
    for (const x of ruisseaux.L) l += x.v;
    l += ruisseauxVivants.v;
    return { mer: this.mer, nuages: n, neige: s, sol: g, ruisseaux: r, lacs: l, tot: this.mer + n + g + s + r + l };
  }

  flux(d) {
    for (const k of CYF) {
      this.fx[k] += (this.fa[k] / d - this.fx[k]) * Math.min(1, d * 0.12);
      this.fa[k] = 0;
    }
  }

  /* remplir un nuage : la vapeur d'abord, un souffle venu de la mer ensuite */
  remplir(c, w) {
    const need = w * cycleDeLEau.cap - (c.m || 0);
    if (need <= 0) return;
    const a = Math.min(need, this.vap * 0.8),
      b = Math.min(need - a, this.mer * 0.5);
    this.vap -= a;
    this.mer -= b;
    this.fa.evap += b;
    c.m = (c.m || 0) + a + b;
    c.water = c.m / cycleDeLEau.cap;
  }

  /* ce qui tombe du ciel, à cet endroit-là */
  atterrir(q, a) {
    const F = this.fa,
      h = Planete.altitude(q),
      sn = Planete.estEnneige(q),
      l = Planete.lacEn(q);
    if (l) {
      l.v += a;
      F.pruis += a;
      return;
    }
    if (h <= 0) {
      this.mer += a;
      F.pmer += a;
      return;
    }
    const b = this.bas[ruisseaux.caseDe(q)],
      r = b >= 0 ? ruisseaux.R[b] : null;
    if (sn) {
      if (r) r.sn += a;
      else this.snP += a;
      F.neige += a;
    } else if (r) {
      r.V += a * 0.5;
      r.g += a * 0.5;
      F.pruis += a * 0.5;
      F.psol += a * 0.5;
    } else {
      this.S0 += a;
      F.psol += a;
    }
  }

  vivreNuages(dt, quiet) {
    this.te = cyTe();
    this.et = [0.0028, 0.0052, 0.002, 0.0003][this.si().si];
    for (const c of averses) {
      if (c.m === undefined) {
        c.m = 0;
        const w = c.water;
        c.water = 0;
        this.remplir(c, w);
      }
      c.t += dt;
      const p = c.p;
      orages.vitesse(p, _cq).multiplyScalar(0.011 + 0.007 * Math.min(1.6, orages.s));
      if (!c.w) c.w = _cq.clone();
      c.w.lerp(_cq, Math.min(1, dt * 0.3));
      for (const o of averses)
        if (o !== c) {
          const d = p.distanceTo(o.p);
          if (d < 0.42 && d > 1e-4) c.w.addScaledVector(_ck.copy(p).sub(o.p), (dt * 0.004 * (0.42 - d)) / d);
        }
      if (this.G && this.G.c === c && this.G.st === 'nuage' && relief.L.length) {
        const M = relief.L.reduce((a, b) => (b.c.distanceTo(p) < a.c.distanceTo(p) ? b : a));
        _ck.copy(M.c).addScaledVector(p, -M.c.dot(p));
        if (_ck.lengthSq() > 1e-6) c.w.addScaledVector(_ck.normalize(), dt * (this.G.tt > 25 ? 0.025 : 0.009));
        if (c.w.length() > 0.03) c.w.setLength(0.03);
      }
      p.addScaledVector(c.w, dt).normalize();
      const sp = c.w.length() || 1;
      _ch
        .copy(p)
        .addScaledVector(c.w, 0.11 / sp)
        .normalize();
      /* un nuage met une minute à passer une colline : ce qu'il a dessous se mesure quelques fois par seconde */
      const mesurer = c.pente === undefined || (c.pas = (c.pas || 0) + 1) % 8 === 0,
        hA = mesurer ? cyHs(_ch) : 0,
        h0 = mesurer ? (c.h0 = cyHs(p)) : c.h0;
      _ch
        .copy(p)
        .addScaledVector(c.w, -0.07 / sp)
        .normalize();
      if (mesurer) c.pente = Math.max(hA - cyHs(_ch), 0);
      const up = c.pente,
        h = Planete.altitude(p);
      c.up = up;
      c.hs = (c.hs ?? h0) + (h0 - (c.hs ?? h0)) * Math.min(1, dt * 0.5);
      /* le nuage boit la vapeur au-dessus de l'eau et des forêts, au soleil */
      if (p.dot(directionDuSoleil) > 0.05 && !c.raining) {
        const d =
            ((cycleDeLEau.prise *
              (h < 0 ? 1 : Planete.bruitDeForet(p) > 0.05 ? 0.3 : 0.08) *
              clamp(1.35 - c.m / cycleDeLEau.cap, 0, 1) *
              this.vap) /
              (this.vap + 25)) *
            dt,
          e = Math.min(this.vap, d);
        this.vap -= e;
        c.m += e;
      }
      const w = c.m / cycleDeLEau.cap,
        oro = up > 0.035 && w > 0.1 && h > -0.01 ? clamp(up / 0.14, 0.25, 1) : 0;
      if (w > 0.86) c.av = 1;
      if (w < 0.34) c.av = 0;
      let ra = oro * 1.05;
      if (c.av) ra = Math.max(ra, 0.3);
      if (c.orage) ra = Math.max(ra, 0.55);
      if (c.force && h > 0.01) ra = Math.max(ra, 0.5);
      c.raining = ra > 0 && c.m > 0.25 ? 1 : 0;
      if (c.raining) {
        const a = Math.min(c.m, ra * dt);
        c.m -= a;
        let ns = 0;
        for (let k = 0; k < 6; k++) {
          Sphere.decaler(p, 0.16 * Math.sqrt((k + Math.random()) / 6), k * 2.4 + c.t, _ch);
          if (Planete.estEnneige(_ch)) ns++;
          this.atterrir(_ch, a / 6);
        }
        c.sn = ns > 3 && climats.aleatoire(p) < 0.5;
        if (!quiet) {
          rainOn(p, 0.17, c.sn);
          if (oro > 0.5 && !c.oe) {
            c.oe = 1;
            contemplation.evenement('orographe', p);
          }
        }
        if (oro > 0.4) c.ov = 1;
      }
      if (c.ov && up < 0.01 && hA < 0.07) {
        c.ov = 0;
        c.oe = 0;
        if (w < 0.5) {
          this.sh++;
          if (!quiet) {
            contemplation.evenement('versant', p);
            Carnet.remarquer('versant', p);
          }
        }
      }
      c.water = c.m / cycleDeLEau.cap;
      if (c.m < 0.3 && c.t > 12 && !(this.G && this.G.c === c)) {
        this.vap += c.m;
        c.m = 0;
        c.dead = true;
      }
    }
    if (averses.some(c => c.dead))
      for (let i = averses.length - 1; i >= 0; i--)
        if (averses[i].dead) {
          const c = averses[i];
          if (c.m) {
            this.vap += c.m;
            c.m = 0;
          }
          scene.remove(c.g);
          if (c.mt) c.mt.dispose();
          averses.splice(i, 1);
        }
    if ((this.bT -= dt) <= 0) {
      this.bT = rnd(5, 11);
      if (averses.length < cycleDeLEau.n && this.vap > 12) {
        const q = Sphere.chercherLieu(
          q =>
            Planete.altitude(q) < -0.02 &&
            q.dot(directionDuSoleil) > 0.15 &&
            !Planete.estPolaire(q) &&
            averses.every(c => c.p.dot(q) < Math.cos(0.45)),
          60
        );
        if (q) {
          const c = makeStorm(q, { water: 0 });
          c.m = 0;
          this.remplir(c, 0.08);
        }
      }
    }
  }

  vivreEtape(dt) {
    const F = this.fa,
      te = this.te;
    const ev = cycleDeLEau.evap * [1, 1.15, 1, 0.85][this.si().si] * clamp(1.5 - this.vap / 70, 0.1, 1.4) * dt;
    this.mer -= ev;
    this.vap += ev;
    F.evap += ev;
    {
      const m = Math.min(this.snP, this.snP * cycleDeLEau.fonte * Math.max(0, te + 0.08) * dt);
      this.snP -= m;
      this.S0 += m;
      F.fonte += m;
      const e = this.S0 * this.et * 0.7 * dt,
        s = this.S0 * 0.0009 * dt;
      this.S0 -= e + s;
      this.vap += e;
      this.mer += s;
      F.trans += e;
      F.suint += s;
    }
    const E = orages.ev;
    if (E && (E.k === 'blizzard' || E.k === 'neige' || E.k === 'bruine')) {
      const a = Math.min(this.vap * 0.3, (E.k === 'bruine' ? 0.16 : 0.35) * dt);
      this.vap -= a;
      for (let k = 0; k < 4; k++)
        this.atterrir(
          Sphere.autourDe(E.p, E.r * 0.7, () => true, 1),
          a / 4
        );
    }
    let s = this.snP;
    for (const r of ruisseaux.R) s += r.sn;
    this.nk += (s / 42 - this.nk) * Math.min(1, dt * 0.1);
  }

  deposer(p) {
    if (!this.on || relief.play) return;
    if (!p) {
      const vc = contemplation.vc;
      const ok = q => Planete.altitude(q) < -0.012 && q.dot(directionDuSoleil) > 0.3 && !Planete.estPolaire(q),
        cl = q => ok(q) && !Sphere.plusProche(arbres, q, 0.2, t => !t.dead);
      p = Sphere.autourDe(vc, 0.8, cl, 120) || Sphere.chercherLieu(cl, 1500) || Sphere.chercherLieu(ok, 2000);
    }
    if (!p) return;
    const G = (this.G = { p: p.clone(), h: Sphere.capAuHasard(p), st: '', t: '', tt: 0, r: R, y: R + 0.1, res: 'mer', out: 0, c: null });
    cyLandDrop(G, p, 1);
    this.montrer(true);
    Regard.suivre({ p: G.p, k: 'goutte', t: G.t });
    confortDeVue.zd = 13.5;
  }

  tourner(G) {
    if (!G.out) return;
    G.out = 0;
    this.tours++;
    contemplation.evenement('cycle', G.p);
    Carnet.inscrire('s_cycle');
    Sons.bruit('chime', G.p);
  }

  dessiner(rdt, now) {
    const G = this.on ? this.G : null;
    const la = G && G.y ? clamp(G.y - Math.max(R, Planete.rayonDuSol(G.p)), 0, 3.4) * 0.62 : 0;
    this.al += (la - this.al) * Math.min(1, rdt * 1.8);
    if (this.al < 0.001) this.al = 0;
    if (this.on)
      for (const c of averses) {
        if (!c.mt) {
          if (!c.jo) mtoNuage(c);
          c.ink = [];
          c.body.traverse(o => {
            if (o.material === stormInk) c.ink.push(o);
          });
          c.mt = Forme.matiereBD({ color: '#ffffff', transparent: true });
          c.body.traverse(o => {
            if (o.isMesh && o.material === stormMat) o.material = c.mt;
          });
          c.vw = 0;
        }
        c.vw += ((c.water || 0) - c.vw) * Math.min(1, rdt * 1.5);
        const w = c.vw;
        c.mt.color.copy(cyW).lerp(cyD, clamp((w - 0.3) / 0.55, 0, 1) * (c.sn ? 0.45 : 1));
        const nr = clamp((_cq.copy(c.p).multiplyScalar(cycleDeLEau.altitude(c)).distanceTo(camera.position) - 2.2) / 4.5, 0.06, 1);
        c.mt.opacity = stormMat.opacity * nr;
        c.mt.depthWrite = stormMat.depthWrite && nr > 0.95;
        for (const o of c.ink) o.visible = nr > 0.6;
        c.body.scale.setScalar(Math.min(1, c.t / 3) * (0.34 + 0.86 * Math.sqrt(clamp(w, 0, 1.1))));
        c.g.position.setLength(cycleDeLEau.altitude(c));
        const s = (cycleDeLEau.altitude(c) - Planete.rayonDuSol(c.p)) / cycleDeLEau.alt;
        c.rain.scale.y = c.snow.scale.y = clamp(s, 0.4, 1.6);
      }
    cyM.visible = !!G;
    if (!G) {
      cyGl.material.opacity = 0;
    } else {
      if (G.ty) G.y += (G.ty - G.y) * Math.min(1, rdt * (G.st === 'tombe' ? 30 : 6));
      const ug = G.st === 'nappe' || G.st === 'sol',
        fl = G.st === 'neige' || (G.st === 'tombe' && G.fl),
        s = (ug ? 0.8 : 1.25) * (1 + 0.06 * Math.sin(now * 3));
      Dessin.repereEn(
        G.p,
        Dessin.tourDeFace(G.p, G.h),
        G.y,
        s,
        0,
        G.st === 'mer' || G.st === 'ruis' ? 0.15 * Math.sin(now * 2) : 0,
        now * 0.5
      );
      cyM.matrixAutoUpdate = false;
      cyM.matrix.copy(_zM);
      cyM.matrixWorldNeedsUpdate = true;
      const m = cyM.children[0].material;
      m.color.lerp(_zc.set(fl ? '#e6f4ff' : G.st === 'vapeur' ? '#c4e8ff' : '#2a9df0'), Math.min(1, rdt * 3));
      m.emissive.lerp(_zc.set(fl ? '#7f97ad' : '#0f4f8c'), Math.min(1, rdt * 3));
      cyGl.position.copy(G.p).multiplyScalar(G.y + 0.05);
      cyGl.scale.setScalar(ug ? 0.9 + 0.3 * Math.sin(now * 4) : 1.1);
      cyGl.material.opacity = ug ? 0.75 : 0.22;
      if (ug && Math.random() < rdt * 1.6)
        lancerParticule(2, G.p.clone().multiplyScalar(Planete.rayonDuSol(G.p) + 0.03), G.p, 0, 0, 1.1, 0.12, '#bfe8ff');
    }
    if (this.show && (this.ct = (this.ct || 0) - rdt) <= 0) {
      this.ct = 0.06;
      (cercleDeVie.show ? ceDraw : cyDraw)(now);
    }
    if (this.chT > 0 && (this.chT -= rdt) <= 0) $('czDrop').hidden = true;
  }

  puce(p, x, y) {
    if (!this.on || this.G) return;
    this.cp = p.clone();
    const el = $('czDrop');
    el.style.left = clamp(x, 110, innerWidth - 110) + 'px';
    el.style.top = clamp(y + 26, 60, innerHeight - 60) + 'px';
    el.hidden = false;
    this.chT = 5;
  }

  montrer(v) {
    cercleDeVie.show = 0;
    $('czpVgV').textContent = 'caché';
    $('czpVg').setAttribute('aria-pressed', 'false');
    $('czpDg').setAttribute('aria-pressed', v ? 'true' : 'false');
    $('cyc').setAttribute('aria-label', 'Le cycle de l’eau');
    this.show = v ? 1 : 0;
    $('cyc').hidden = !v;
    document.body.classList.toggle('cyc', !!v);
    $('czpDgV').textContent = v ? 'visible' : 'caché';
  }
}
var eauDuMonde = new EauDuMonde();
