/** Poser les pièces à l'image : un repère sur la planète, puis chaque morceau à sa place. */
class Dessin {
  static repereEn(p, head, r, sc, pitch = 0, roll = 0, yaw = 0, sy = 1) {
    _zy.copy(p);
    _zz.copy(head).addScaledVector(p, -p.dot(head));
    if (_zz.lengthSq() < 1e-9) {
      Sphere.repere(p);
      _zz.copy(_b1);
    }
    _zz.normalize();
    _zx.crossVectors(_zy, _zz).normalize();
    _osV = p._v || null;
    if (_osV) pitch += osPiq(_osV);
    if (_tilt) {
      pitch += _tilt;
      _tilt = 0;
    }
    if (_roul) {
      roll += _roul;
      _roul = 0;
    }
    _zM.makeBasis(_zx, _zy, _zz);
    if (pitch || roll || yaw) {
      _zE.set(pitch, yaw, roll, 'YXZ');
      _zR.makeRotationFromEuler(_zE);
      _zM.multiply(_zR);
    }
    _zM.scale(_zS.set(sc, sc * sy, sc));
    _zM.setPosition(_zp.copy(p).multiplyScalar(r));
    return _zM;
  }

  static ajouter(m, M4, c) {
    const i = m.count;
    if (i >= m.instanceMatrix.count) return -1;
    if (m.pas) pasDesOiseaux.marcher(m, i, (M4 = _dsPas.copy(M4)));
    m.setMatrixAt(i, M4);
    if (c) m.setColorAt(i, c);
    m.count++;
    return i;
  }

  static attacher(out, base, x, y, z, rx = 0, ry = 0, rz = 0) {
    _sE.set(rx, ry, rz, 'YXZ');
    _sC.makeRotationFromEuler(_sE).setPosition(x, y, z);
    return out.multiplyMatrices(base, _sC);
  }

  static aile(mesh, i, side, a, y, fold) {
    _zW.makeTranslation(0, y, 0).multiply(_zR.makeRotationZ(side * a));
    if (fold) _zW.multiply(_zR.makeScale(1 - 0.5 * fold, 1, 1));
    mesh.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
  }

  static tourDeFace(p, h) {
    let s = h._s;
    if (!s) {
      s = h._s = { v: h.clone(), f: czIm };
      return h;
    }
    if (s.f === czIm) return s.v;
    const k = czIm - s.f;
    s.f = czIm;
    if (k > 8) return s.v.copy(h);
    const c = clamp(s.v.dot(h), -1, 1),
      m = (h.tv || TOUR) * czImDt * k;
    if (c > Math.cos(Math.min(m, Math.PI))) return s.v.copy(h);
    _tr.copy(h).addScaledVector(s.v, -c);
    if (_tr.lengthSq() < 1e-6) _tr.crossVectors(p, s.v);
    return s.v.multiplyScalar(Math.cos(m)).addScaledVector(_tr.normalize(), Math.sin(m)).normalize();
  }

  /* l'image suit la bête ; si elle a trop de retard (on regardait ailleurs), elle la rejoint d'un coup, sans glisser */
  static suivreLeSol(vp, p, k, m) {
    const d = vp.dot(p);
    if (d < 0.9992) vp.copy(p);
    else {
      vp.lerp(p, k).normalize();
      if (m && m.moving === 0 && !(m.u < 1) && d < 1 - 3e-7) m.moving = 1;
    }
    return vp;
  }

  static cime(t) {
    return -0.01 + 0.72 * 1.05 * t.s * (t.sap ? 0.18 + t.amt * 0.45 : 0.45 + Math.min(t.amt, 3) * 0.28) * arbK();
  }

  static hauteurDuTronc(t) {
    return 1.05 * t.s * (t.sap ? 0.18 + t.amt * 0.45 : 0.45 + Math.min(t.amt, 3) * 0.28) * arbK();
  }

  static rayonDuTronc(t, y) {
    const S = Dessin.hauteurDuTronc(t);
    return ((0.07 - 0.02 * Math.min(1, y / (0.32 * S))) * S + 0.022) / R;
  }

  static regardVague(now, ph, amp = 0.7) {
    return Math.sin(Dessin.parPaliers(now * 0.35 + ph) * 2.3 + ph) * amp;
  }

  static parPaliers(x) {
    const n = Math.floor(x),
      k = clamp((x - n - 0.72) / 0.28, 0, 1);
    return n + k * k * (3 - 2 * k);
  }

  /** Pose une copie de plus s'il reste de la place ; rend son numéro, ou -1. */
  static ajouterSiPlace(m, c) {
    const i = m.count;
    if (i >= m.instanceMatrix.count) return -1;
    m.setMatrixAt(i, _zM);
    if (c) m.setColorAt(i, c);
    m.count++;
    return i;
  }
}
const _dsPas = new THREE.Matrix4();
