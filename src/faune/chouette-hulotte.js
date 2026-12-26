/* ================= La chouette hulotte : guet, chasse au mulot, duo nocturne, sommeil du jour ================= */
const owlTop = t => Planete.rayonDuSol(t.p) + Dessin.cime(t);

function z2Owls(dt) {
  for (const o of betes.owls) {
    const night = Horloge.faitNuit(o.p),
      t = o.tree;
    if (!t) continue;
    o.hoot = Math.max(0, (o.hoot || 0) - dt);
    o.kew = Math.max(0, (o.kew || 0) - dt);
    o.awake = Math.max(0, (o.awake || 0) - dt);
    if (o.st === 'perch') {
      o.p.copy(t.p);
      o.r = owlTop(t);
      if (o.reply > 0 && (o.reply -= dt) <= 0) {
        o.kew = 0.7;
        o.yt = clamp(o.angleDeLaTete(), -1.7, 1.7);
        Sons.bruit('kewick', o.p);
        Carnet.remarquer('duet', o.p);
        contemplation.evenement('duet', o.p);
      }
      if (o.eat > 0) {
        if ((o.eat -= dt) <= 0) {
          o.prey = 0;
          o.gulp = 0.5;
          contemplation.evenement('owlgulp', o.p);
        }
        continue;
      }
      if (night) {
        if ((o.hootT = (o.hootT ?? rnd(4, 12)) - dt) <= 0 && !o.hoot) {
          o.hoot = 2.6;
          o.hootT = rnd(28, 55);
          Sons.bruit('hoot', o.p);
          contemplation.evenement('hoot', o.p);
          const m = betes.owls.find(q => q !== o && q.st !== 'swoop' && q.st !== 'pounce');
          if (m && Math.random() < 0.85) m.reply = rnd(2.8, 3.6);
        }
        if (!o.hoot && (o.huntCd = (o.huntCd ?? rnd(6, 14)) - dt) <= 0) {
          o.huntCd = rnd(4, 8);
          const v = Sphere.plusProche(betesDesPays.voles || [], o.p, 0.3, v => (v.st === 'out' || v.st === 'up') && !v.sub);
          if (v) {
            o.look = v;
            o.lookT = rnd(1.6, 2.6);
          }
        }
        if (o.look) {
          if (!(o.look.st === 'out' || o.look.st === 'up')) o.look = null;
          else if ((o.lookT -= dt) <= 0) {
            const v = o.look;
            o.look = null;
            o.st = 'swoop';
            o.tgt = v;
            o.from = t;
            o.r0 = o.r;
            o.k = 0;
            o.d0 = Math.max(0.004, Sphere.distance(o.p, v.p));
            o.h.copy(_zt.copy(v.p).addScaledVector(o.p, -o.p.dot(v.p)).normalize());
            v.owl = o;
            contemplation.evenement('owlswoop', o.p);
            continue;
          }
        }
      }
      if ((o.t -= dt * (night ? 1 : 0.15)) <= 0) {
        const n = Sphere.plusProche(arbres, o.p, 0.35, q => q !== t && q.amt >= 1.5 && q.p.dot(o.p) < Math.cos(0.06));
        if (n) o.volerVersLArbre(n, 0.7);
        else o.t = 5;
      }
      continue;
    }
    if (o.st === 'swoop') {
      const v = o.tgt;
      if (!v || v.st === 'hide') {
        o.tgt = null;
        if (v) contemplation.evenement('owlmiss', o.p);
        o.volerVersLArbre(t, 0.3);
        continue;
      }
      _zt.copy(v.p).addScaledVector(o.p, -o.p.dot(v.p));
      if (_zt.lengthSq() > 1e-12) o.h.copy(_zt.normalize());
      const left = Sphere.distance(o.p, v.p);
      Animal.faireAvancer(o, Math.min(0.07, left / dt), dt);
      o.k = clamp(1 - left / o.d0, 0, 1);
      const g = Planete.rayonDuSol(o.p) + 0.015;
      o.r = g + (o.r0 - g) * Math.pow(1 - o.k, 1.7);
      if (o.k > 0.7 && !v.heard) {
        v.heard = 1;
        if (Math.random() < 0.4) {
          v.st = 'flee';
          v.mv = 0;
        }
      }
      if (left < 0.004 || o.k >= 1) {
        o.st = 'pounce';
        o.t = 1.6;
        o.r = g;
        const got = v.st !== 'flee' && Math.random() < 0.55;
        o.got = got;
        lancerGerbe(0, o.p, ecosysteme.si === 3 ? ['#ffffff', '#e8f2ff'] : ['#8fbf5a', '#c9d98a'], 7, 0.5, 0.9, 0.7, 0.04, 3);
        if (got) {
          v.finirSaVie();
          contemplation.evenement('owlhunt', o.p);
          Carnet.remarquer('owlhunt', o.p);
        } else {
          v.owl = null;
          contemplation.evenement('owlmiss', o.p);
        }
      }
      continue;
    }
    if (o.st === 'pounce') {
      o.r = Planete.rayonDuSol(o.p) + 0.012;
      if ((o.t -= dt) <= 0) {
        o.prey = o.got ? 1 : 0;
        o.volerVersLArbre(t, 0.25);
      }
      continue;
    }
    /* vol d'arbre en arbre (ou retour au perchoir) */
    const tp = t.p;
    _zt.copy(tp).addScaledVector(o.p, -o.p.dot(tp));
    if (_zt.lengthSq() > 1e-12) o.h.copy(_zt.normalize());
    const left = Sphere.distance(o.p, tp);
    Animal.faireAvancer(o, Math.min(0.045, left / dt), dt);
    o.k = clamp(1 - left / o.d0, 0, 1);
    o.r = (o.r0 ?? owlTop(t)) * (1 - o.k) + owlTop(t) * o.k + Math.sin(Math.PI * o.k) * (o.arc ?? 0.7);
    if (left < 0.004) {
      o.st = 'perch';
      o.t = rnd(12, 26);
      o.from = t;
      if (o.prey) {
        o.eat = rnd(6, 9);
        o.huntCd = rnd(40, 80);
        contemplation.evenement('owleat', o.p);
      }
    }
  }
}

function z2OwlFrame(rdt, now) {
  let i = 0;
  for (const o of betes.owls) {
    const t = o.tree;
    if (!t || i >= 3) continue;
    const perch = o.st === 'perch',
      nt = Horloge.faitNuit(o.p),
      tr = o.r ?? owlTop(t);
    o.vr = o.vr == null ? tr : o.vr + (tr - o.vr) * Math.min(1, rdt * 12);
    /* regard : la tête tourne, le corps presque pas */
    if (perch) {
      if ((o.lt = (o.lt ?? 0) - rdt) <= 0) {
        o.lt = nt ? rnd(1, 2.8) : rnd(4, 9);
        const x = Math.random();
        if (o.look) o.yt = 0;
        else o.yt = clamp(nt ? rnd(-2.3, 2.3) : rnd(-0.5, 0.5), -2.3, 2.3);
        if (x < 0.18) o.ruf = 0.7;
        else if (x < 0.32) {
          o.str = 1.5;
          o.sd = Math.random() < 0.5 ? 1 : -1;
        } else if (x < 0.5 && nt) o.bob = 1.4;
        else if (x < 0.6 && !nt) o.peek = 1.5;
      }
    } else o.yt = 0;
    o.yw = (o.yw || 0) + ((o.yt || 0) - (o.yw || 0)) * Math.min(1, rdt * (perch ? 9 : 4));
    for (const k of ['ruf', 'str', 'bob', 'peek', 'gulp']) o[k] = Math.max(0, (o[k] || 0) - rdt);
    if (nt && perch && (o.bt = (o.bt ?? 2) - rdt) <= 0) {
      o.bt = rnd(2.5, 6);
      o.blk = 0.16;
    }
    o.blk = Math.max(0, (o.blk || 0) - rdt);
    const rf = o.ruf > 0 ? Math.sin((o.ruf / 0.7) * Math.PI) : 0,
      sleep = perch && !nt && !(o.awake > 0);
    /* hululement : la gorge gonfle à chaque note, la tête plonge un peu */
    let note = 0;
    if (o.hoot > 0) {
      const h = 2.6 - o.hoot;
      note =
        h < 0.55
          ? Math.sin((h / 0.55) * Math.PI)
          : h > 1.05 && h < 1.25
            ? Math.sin(((h - 1.05) / 0.2) * Math.PI) * 0.6
            : h > 1.4 && h < 2.4
              ? (0.5 + 0.5 * Math.sin((h - 1.4) * 40)) * Math.sin((h - 1.4) * Math.PI)
              : 0;
    }
    const kw = o.kew > 0 ? Math.sin((o.kew / 0.7) * Math.PI) : 0,
      bob = o.bob > 0 ? Math.sin((o.bob / 1.4) * Math.PI) : 0;
    let pitch = 0,
      roll = 0,
      sy = 1,
      sc = 1.8;
    if (perch) {
      sy = (sleep ? 0.93 : 1) + 0.025 * Math.sin(now * 1.5 + o.id * 2) + rf * 0.12 + note * 0.06;
      sc *= 1 + rf * 0.1 + (sleep ? 0.04 : 0);
      pitch = o.eat > 0 ? 0.25 : sleep ? 0.06 : -0.04;
      roll = rf * 0.07 * Math.sin(now * 30) + bob * 0.18 * Math.sin(o.bob * 9);
    } else if (o.st === 'swoop') {
      pitch = o.k > 0.75 ? -0.15 - (o.k - 0.75) * 3 : 0.25;
    } else if (o.st === 'pounce') {
      pitch = 0.5 + 0.08 * Math.sin(now * 9);
      sy = 0.9;
    } else pitch = -0.08;
    Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), o.vr, sc, pitch, roll, perch ? o.yw * 0.12 : 0, sy);
    z2Owl.setMatrixAt(i, _zM);
    /* ailes */
    const sk = o.str > 0 ? Math.sin((o.str / 1.5) * Math.PI) : 0;
    let aL,
      aR,
      fL = 1,
      fR = 1;
    if (perch) {
      aL = aR = -0.3;
      fL = fR = 1 - rf * 0.25;
      if (sk > 0) {
        if (o.sd === 1) {
          aL = -0.75;
          fL = 1 - sk * 0.9;
        } else {
          aR = -0.75;
          fR = 1 - sk * 0.9;
        }
      }
    } else if (o.st === 'pounce') {
      aL = aR = -0.35 + 0.06 * Math.sin(now * 7);
      fL = fR = 0;
    } else if (o.st === 'swoop') {
      aL = aR = o.k > 0.75 ? 0.5 + Math.sin(now * 14) * 0.25 : 0.18;
      fL = fR = 0;
    } else {
      const glide = Math.sin(now * 1.1 + o.id) > 0.25,
        f = glide ? 0.1 + 0.04 * Math.sin(now * 2) : Math.sin(now * 7 + o.id) * 0.8;
      aL = aR = f;
      fL = fR = o.k > 0.9 ? (o.k - 0.9) * 6 : 0;
    }
    z2OwlWing(z2OwlL, i, 1, aL, clamp(fL, 0, 1));
    z2OwlWing(z2OwlR, i, -1, aR, clamp(fR, 0, 1));
    /* tête */
    const hy = perch ? o.yw * 0.88 : 0,
      hp =
        (o.eat > 0
          ? 0.55 + 0.25 * Math.max(0, Math.sin(now * 5))
          : o.look && perch
            ? 0.35 + 0.04 * Math.sin(now * 3)
            : sleep
              ? 0.22
              : o.st === 'swoop'
                ? 0.5
                : o.st === 'pounce'
                  ? 0.6
                  : 0) +
        note * 0.28 -
        kw * 0.3 -
        (o.gulp > 0 ? Math.sin((o.gulp / 0.5) * Math.PI) * 0.5 : 0),
      ht =
        bob * 0.4 * Math.sin(o.bob * 7) +
        (o.look && perch ? 0.25 * Math.sin(now * 2.2) : 0) +
        (perch && nt && !o.look && !o.hoot ? 0.18 * Math.sin(Dessin.parPaliers(now * 0.5 + o.id) * 2.1) : 0);
    _zE.set(hp, hy, ht, 'YXZ');
    _oA.makeTranslation(0, 0.14 + bob * 0.012 * Math.sin(o.bob * 14), 0.006).multiply(_oB.makeRotationFromEuler(_zE));
    _oB.multiplyMatrices(_zM, _oA);
    z2OwlH.setMatrixAt(i, _oB);
    /* paupières : fermées le jour, clignent la nuit, s'ouvrent à moitié pour lorgner */
    let lid = sleep ? (o.peek > 0 ? 0.45 : 1) : o.blk > 0 ? 1 : o.eat > 0 ? 0.3 : o.hoot > 0 ? 0.25 : 0;
    if (o.st !== 'perch') lid = o.st === 'pounce' ? 0.5 : 0;
    if (lid < 0.03) _oA.makeScale(0, 0, 0);
    else _oA.makeTranslation(0, 0.039 + 0.0145 * (1 - lid), 0).multiply(_zR.makeScale(1, lid, 1));
    z2OwlLid.setMatrixAt(i, _zR.multiplyMatrices(_oB, _oA));
    /* la proie dans les serres */
    if (!o.hm) o.hm = new THREE.Matrix4();
    o.hmOn = false;
    if (o.prey && !perch) {
      _oA.makeTranslation(0, -0.02, 0.02).multiply(_zR.makeScale(0.85, 0.85, 0.85));
      o.hm.multiplyMatrices(_zM, _oA);
      o.hmOn = true;
    } else if (o.prey && o.eat > 0) {
      _oA
        .makeTranslation(0, -0.02, 0.05)
        .multiply(_zR.makeRotationX(0.9))
        .multiply(_zW.makeScale(0.8, 0.8, 0.8 * clamp(o.eat / 6, 0.3, 1)));
      o.hm.multiplyMatrices(_oB, _oA);
      o.hmOn = true;
    }
    i++;
  }
  z2Owl.count = z2OwlL.count = z2OwlR.count = z2OwlH.count = z2OwlLid.count = i;
}
