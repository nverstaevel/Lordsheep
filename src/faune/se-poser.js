/* ================= v335 : se poser, s'envoler =================
   On se pose face au vent, pattes en avant, et l'on sautille un peu avant de tenir debout. On quitte la branche un par un, on y revient un par un : plus personne n'apparaît perché.
   En l'air, le vent de côté fait voler un peu de travers. */
class SePoser {
  st = { perches: 0, departs: 0, poses: 0, face: 0 };

  /* de l'air à la branche, de la branche à l'air : chacun son moment, une courbe pour y aller. Range la place dans pos, rend l'altitude */
  passer(f, b, perche, pos, r, rdt) {
    if (!b.pvp) {
      b.pvp = pos.clone();
      b.pvr = r;
      b.pv = perche;
      b.pvk = 1;
      return r;
    }
    if (b.pv !== perche) {
      b.pv = perche;
      /* venu d'un autre bout du monde, on ne traverse pas la planète */
      if (b.pvp.dot(pos) > 0.94 && pos.dot(contemplation.vc) > 0.8 && !f.murm) {
        b.pva = (b.pva || new V3()).copy(b.pvp);
        b.pv0 = b.pvr;
        b.pvd = rnd(0.7, 1.1) + Sphere.distance(b.pvp, pos) * 9;
        b.pvk = -(b.i * rnd(0.07, 0.16)) / b.pvd;
        this.st[perche ? 'perches' : 'departs']++;
      }
    }
    if (b.pvk < 1) {
      b.pvk += rdt / b.pvd;
      const k = Sphere.adoucir(0, 1, b.pvk);
      pos.lerp(b.pva, 1 - k).normalize();
      r = lerp(b.pv0, r, k) + 0.12 * Math.sin(Math.PI * k) * (perche ? 1 : -0.4);
    }
    b.pvp.copy(pos);
    b.pvr = r;
    return r;
  }

  static enRoute(b) {
    return b.pvk < 1 && b.pvk > (b.pv ? -9 : 0);
  }

  /* le cap du troupeau d'ailes, tout près du sol : le bec au vent */
  faceAuVent(f, dt) {
    if (f.murm || f.st === 'roost' || f.st === 'home') return;
    const bas = f.st === 'ground' ? f.a > 0.02 : f.a < f.alt * 0.4;
    if (!bas || !(f.a >= 0)) {
      f.fv = 0;
      return;
    }
    if (!f.fv) {
      f.fv = 1;
      this.st.face++;
    }
    orages.vitesse(f.p, _spA).normalize();
    /* si l'on a le vent dans le dos, on tourne d'un côté, sans hésiter */
    _spA.negate();
    if (_spA.dot(f.h) < -0.96) _spA.addScaledVector(_spB.crossVectors(f.p, f.h), 0.4);
    f.h.lerp(_spA, Math.min(1, dt * clamp(leVent, 0.4, 1.6) * 1.1));
    f.h.addScaledVector(f.p, -f.p.dot(f.h)).normalize();
  }

  /* le travers : le nez un peu dans le vent */
  corriger(f, pos, cap) {
    if (f.a < 0.2) return cap;
    orages.vitesse(pos, _spA);
    return cap.addScaledVector(_spA, -0.22 * clamp(leVent, 0.2, 1.6) * cap.length());
  }

  /* touché : deux petits sauts, et l'on replie les ailes */
  sautiller(f, b, sit, rdt, pos) {
    if (!sit) {
      b.pvs = 0;
      return 0;
    }
    if (!b.pvs) this.st.poses++;
    b.pvs = (b.pvs || 0) + rdt;
    if (b.pvs > 1.1 || f.murm) return 0;
    if (!b.pvg && b.pvs > 0.05) {
      b.pvg = 1;
      if (positionDeVue.d < 16 && pos.dot(contemplation.vc) > 0.96)
        lancerGerbe(0, pos, LePoids.cequiVole(pos), 1, 0.25, 0.3, 0.4, 0.014, 2);
    }
    return 0.035 * Math.abs(Math.sin(b.pvs * 8.5)) * (1 - b.pvs / 1.1);
  }
}
const sePoser = new SePoser();
const _spA = new V3(),
  _spB = new V3();
