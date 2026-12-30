/* ================= v63 : la colonie de manchots =================
   La faim commande. À trois ou quatre affamés, une file se forme et marche vers le bord de la banquise. Là, personne ne veut plonger le premier (un phoque ?) :
   chacun attend que d'autres sautent, puis tout le monde saute (seuil de Granovetter). Ils pêchent, jaillissent sur la glace, rentrent, et nourrissent les petits.
   La nuit et dans le blizzard, ils font la tortue : ceux qui prennent le vent font le tour pour s'abriter derrière les autres (Zitterbart, Gerum). */

class ColonieDeManchots {
  n = SUR_TELEPHONE ? 15 : 22;
  petits = SUR_TELEPHONE ? 3 : 4;
  faim = 520;
  appel = 0.5;
  quorum = 3;
  marche = 0.0085;
  glisse = 0.017;
  nage = 0.036;
  prise = 0.34;
  courage = 0.02;
  suivre = 0.55;
  banc = 16;
  serre = 0.0245;

  nager(e, C, seal, cold, dt) {
    if (e.leap >= 0) {
      e.leap += dt / 0.7;
      if (e.leap >= 1) {
        e.leap = -1;
        pgPlouf(e.p, 0.5);
      }
    }
    let tx = null,
      fast = 1;
    const near = !modeEnfants.on && seal && Sphere.distance(seal.p, e.p) < 0.06;
    if (near) {
      e.pan = 2.5;
      if (C.fear <= 0) {
        C.fear = 40;
        contemplation.evenement('pengseal', e.p);
        Carnet.remarquer('pengseal', e.p);
      }
    }
    e.pan = Math.max(0, (e.pan || 0) - dt);
    const go = e.e > 0.93 || cold || e.pan > 0 || (e.nb || 0) >= 4;
    if (go) {
      const q = _v5b
        .copy(C.edge)
        .addScaledVector(C.tan, ((e.id % 7) - 3) * 0.025)
        .addScaledVector(C.out, 0.026)
        .normalize();
      tx = q;
      fast = e.pan > 0 ? 1.7 : 1.15;
      if (Sphere.distance(e.p, q) < 0.009) {
        const to = q.clone().addScaledVector(C.out, -0.047).normalize();
        if (estSurLaBanquise(to)) {
          pgPlouf(e.p, 0.8);
          e.sauterALEau(to, 'sort', 0.85);
          contemplation.evenement('pengout', e.p);
          Carnet.remarquer('pengout', e.p);
          e.pan = 0;
          return;
        }
      }
    } else {
      if (!e.f || e.f.t > 0) {
        let b = null,
          bd = -1;
        for (const f of vieDesManchots.F) {
          if (f.t > 0) continue;
          const d = f.p.dot(e.p) + rnd(0, 0.0006);
          if (d > bd) {
            bd = d;
            b = f;
          }
        }
        e.f = b;
      }
      if (e.f) {
        tx = e.f.p;
        if (Sphere.distance(e.p, e.f.p) < 0.009) {
          e.f.t = rnd(14, 26);
          e.f = null;
          e.e = Math.min(1, e.e + this.prise);
          e.nb++;
          e.gulp = 1;
          vieDesManchots.st.fish++;
          lancerGerbe(0, e.p, ['#dff4ff', '#ffffff'], 3, 0.2, 0.6, 0.5, 0.03, 2);
          contemplation.evenement('pengfish', e.p);
          Carnet.remarquer('pengfish', e.p);
        }
      }
    }
    e.gulp = Math.max(0, (e.gulp || 0) - dt);
    if (tx) {
      _zt.copy(tx).addScaledVector(e.p, -e.p.dot(tx));
      if (_zt.lengthSq() > 1e-12) e.head.lerp(_zt.normalize(), Math.min(1, dt * (go ? 4 : 3.2)));
    }
    for (const o of C.S)
      if (o !== e && o.st === 'nage') {
        const d = Sphere.distance(o.p, e.p);
        if (d < 0.038) {
          _zt.copy(e.p).sub(o.p).normalize();
          e.head.addScaledVector(_zt, dt * 7 * (1 - d / 0.038));
          if (d < 0.027) {
            _zb
              .copy(e.p)
              .addScaledVector(_zt, (0.027 - d) * Math.min(1, dt * 3))
              .normalize();
            if (Planete.altitude(_zb) < -0.005) e.p.copy(_zb);
          }
        }
      }
    const ah = _zt.copy(e.p).addScaledVector(e.head, 0.02).normalize();
    if (!pgSea(ah) && !go) {
      _zt.copy(C.sea).sub(e.p);
      e.head.addScaledVector(_zt.normalize(), dt * 6);
    }
    e.head.addScaledVector(e.p, -e.p.dot(e.head));
    if (e.head.lengthSq() < 1e-8) e.head.copy(Sphere.capAuHasard(e.p));
    e.head.normalize();
    const v = this.nage * fast * (e.leap >= 0 ? 1.15 : 1);
    _zb
      .copy(e.p)
      .addScaledVector(e.head, v * dt)
      .normalize();
    if (Planete.altitude(_zb) < 0.002) e.p.copy(_zb);
    else e.head.lerp(_zt.copy(C.sea).sub(e.p).normalize(), Math.min(1, dt * 8)).normalize();
    e.moving = 1;
    if (e.leap < 0 && Math.random() < dt * (go ? 0.55 : 0.14) && Sphere.distance(e.p, C.edge) > 0.045) {
      e.leap = 0;
      pgPlouf(e.p, 0.4);
    }
  }
}
const colonieDeManchots = new ColonieDeManchots();
