/* ================= v127 : les caractères =================
   Le journal disait déjà que Flocon est curieuse et Brume rêveur. Maintenant cela se voit : chacun a ses envies, son regard, son ami et son coin préféré. */
class Caracteres extends Systeme {
  on = 1;
  n = {};
  vus = {};
  t = 0;
  pr = null;

  constructor() {
    super('CAR');
  }

  recommencer() {
    this.n = {};
    this.vus = {};
  }

  vivre(dt) {
    this.t += dt;
    /* si une autre histoire l'emmène, l'envie s'oublie */ if ((this.gc = (this.gc || 0) - dt) <= 0) {
      this.gc = 1;
      for (const M of [betes.flock, contemplation.walkers, betes.foxes, betes.wolves])
        for (const e of M)
          if (e.cra && this.t - (e.cra.vu ?? (e.cra.vu = this.t)) > 1.5) {
            const s = e.st,
              t = e.t;
            finirEnvie(e);
            e.st = s;
            e.t = t;
          }
    }
  }

  relire(L) {
    /* le suivi dit ce que la bête a en tête */ for (const o of L) {
      const e = o.o && o.o.cra ? o.o : null;
      if (e && e.cra.ph) o.t = cap(e.cra.mot || CADIT[e.cra.k] || o.t);
    }
  }

  compterVies(a) {
    for (const [k, M] of [
      ['sheep', betes.flock],
      ['deer', contemplation.walkers],
      ['fox', betes.foxes]
    ])
      for (const e of M)
        if (e.cra && e.cra.ph && e.p.dot(contemplation.vc) > 0.3) {
          a(k, e.p, 7, e);
        }
  }

  /* qui passe avant le reste de sa vie, tant que rien ne presse */
  tenir(k, e, dt) {
    const c = e.cra;
    if (!this.on || !memoireDePlanete.on || relief.play) {
      if (c) finirEnvie(e);
      return false;
    }
    if (!c) {
      if (!e.me) return false;
      if (e.crv === undefined) e.crv = rnd(4, 45);
      if ((e.crv -= dt) > 0) return false;
      e.crv = rnd(6, 14);
      if (e.p.dot(contemplation.vc) < 0.8 || !estLibrePourUneEnvie(k, e)) return false;
      const n = motDeCaractere(e);
      if (!n) return false;
      if (rythmes.lancer(k, e)) return true;
      const soir = e.p.dot(directionDuSoleil) < 0.3,
        L = CAE[n];
      const q = soir && Math.random() < 0.5 ? 'coin' : pick(L);
      return !!lancerEnvie(k, e, q);
    }
    if (
      e.al > 0 ||
      e.run > 0 ||
      e.adieu ||
      e.duel ||
      (e.rg && e.rg.rn) ||
      (c.o && (c.o.dead || c.o.alive === false)) ||
      (k === 'wolf' && !(betes.pack && betes.pack.st === 'rest')) ||
      (k !== 'wolf' && k !== 'fox' && Horloge.faitNuit(e.p)) ||
      orages.entrer(e.p, 'blizzard')
    ) {
      finirEnvie(e);
      return false;
    }
    const K = MOUVEMENTS[k],
      ok = K.ok(e),
      q = c.q;
    c.t += dt;
    c.vu = this.t;
    e.moving = 0;
    q.h = q.y = q.f = q.as = undefined;
    const va = (p, d, v = K.v) => {
      if (c.ph) return true;
      if (Sphere.distance(e.p, p) <= d || c.t > (c.k === 'natal' ? c.d : 14)) {
        c.ph = 1;
        c.t = 0;
        if (c.k === 'natal') c.d = 15;
        e.done = false;
        this.noterVu(c.k, e);
        return true;
      }
      e.st = 'walk';
      if (c.o) e.stall = Math.min(e.stall || 0, 2);
      if (Animal.marcherVers(e, p, v, dt, ok) || e.done) {
        e.done = false;
        c.ph = 1;
        c.t = 0;
        if (Sphere.distance(e.p, p) > d + 0.05) {
          finirEnvie(e);
          return false;
        }
        this.noterVu(c.k, e);
      }
      return false;
    };
    const pose = s => {
      e.st = k === 'fox' ? 'sit' : s;
      if (k === 'fox') e.t = 1;
    };
    const t = c.t,
      tourne = p => Animal.orienter(e, p, Math.min(1, dt * 2.6));
    if (Membres.ENVIES[c.k]) {
      if (Membres.ENVIES[c.k]().tenir(k, e, c, dt, Membres.duMarcheur(k, e, dt, q, K, ok, tourne))) return true;
      if (e.cra === c) finirEnvie(e);
      return !!e.cra;
    }
    if (c.k === 'halte') {
      if (rythmes.tenir(k, e, c, dt, q, K, ok, tourne)) return true;
      finirEnvie(e);
      return false;
    }
    if (c.k === 'approche') {
      const p = c.o.p;
      if (!va(p, K.d + 0.008, K.v * (c.t < 1 ? 0.4 : 0.75))) {
        q.h = -0.05;
        q.y = 0;
        return true;
      }
      if (!e.cra) return false;
      tourne(p);
      pose('idle');
      /* le cou s'étire, le museau hésite, et le moindre rien fait reculer d'un pas */ const u = Math.sin(t * 1.5);
      q.h = 0.35 + 0.3 * u;
      q.y = 0.18 * Math.sin(t * 2.3);
      if (!c.sur && t > c.d * 0.45) {
        c.sur = 1;
        if (k === 'sheep') e.hop = 0.42;
      }
    } else if (c.k === 'guette') {
      if (c.p && !va(c.p, 0.013, K.v * 0.6)) {
        q.h = -0.25;
        q.y = 1.1 * Math.sin(t * 2.2);
        return true;
      }
      if (!e.cra) return false;
      c.ph = 1;
      pose('idle');
      q.h = -0.42;
      const n = Math.floor(t / 1.2);
      q.y = [1.15, -1.15, 0.5, -1, 0.9, 0][n % 6] * c.s;
    } else if (c.k === 'touffe') {
      if (!va(c.p, 0.022, K.v * 1.3)) {
        q.h = 0.3;
        return true;
      }
      if (!e.cra) return false;
      tourne(c.p);
      pose('graze');
      q.h = 1.5 + 0.1 * Math.sin(t * 9);
      q.y = 0.12 * Math.sin(t * 1.1);
      if (c.g) c.g.amount = Math.max(0.05, c.g.amount - dt * 0.012);
      if (Math.random() < dt * 1.5) lancerGerbe(0, e.p, ['#8ccf5a', '#b6e07a'], 1, 0.35, 0.6, 0.6, 0.018, 2);
    } else if (c.k === 'contemple') {
      /* face au soleil qui baisse, ou à la lune */ pose('idle');
      c.ph = 1;
      this.noterVu(c.k, e);
      _caA
        .copy(directionDuSoleil)
        .multiplyScalar(e.p.dot(directionDuSoleil) > -0.1 ? 1 : -1)
        .addScaledVector(e.p, 0.3)
        .normalize();
      tourne(_caA);
      q.y = 0.1 * Math.sin(t * 0.4);
      q.h = -0.3 - 0.06 * Math.sin(t * 0.7);
    } else if (c.k === 'plante') {
      pose('idle');
      c.ph = 1;
      this.noterVu(c.k, e);
      q.h = -0.12;
      q.y = 0;
      if (Math.sin(t * 1.3) > 0.93) {
        q.h = 0.35;
      }
      if (e.rg && Math.sin(t * 1.3) > 0.97) e.rg.a = Math.max(e.rg.a, 0.3);
    } else if (c.k === 'gambade') {
      c.ph = 1;
      this.noterVu(c.k, e);
      c.a += dt * 2.1 * c.s;
      Sphere.decaler(c.c, c.bute ? 0.026 : 0.045, c.a, _caB);
      if (!ok(_caB)) {
        c.s = -c.s;
        c.c.copy(e.p);
        c.a += Math.PI;
        if ((c.bute = (c.bute || 0) + 1) > 6) {
          finirEnvie(e);
          return false;
        }
        return true;
      }
      e.st = 'walk';
      Animal.marcherVers(e, _caB, K.v * 3.1, dt, ok);
      q.g = 0.8;
      q.h = -0.25 + 0.3 * Math.sin(t * 6);
      q.y = 0.35 * Math.sin(t * 4);
      if (k === 'sheep' && !(e.hop > 0) && Math.random() < dt * 0.9) e.hop = 0.85;
    } else if (c.k === 'invite') {
      if (!va(c.o.p, K.d + 0.012, K.v * 1.8)) return true;
      if (!e.cra) return false;
      tourne(c.o.p);
      pose('idle');
      q.h = 0.75 * Math.max(0, Math.sin(t * 2.6));
      q.y = 0.5 * Math.sin(t * 5.2);
      if (k === 'sheep' && !(e.hop > 0) && t > 1.2 && Math.random() < dt) e.hop = 0.85;
      if (t > 3) {
        const o = c.o;
        finirEnvie(e);
        lancerEnvie(k, e, 'gambade', { s: 1, d: 6 });
        if (estLibrePourUneEnvie(k, o) && !o.cra) lancerEnvie(k, o, 'gambade', { s: 1, d: 5.5 });
        if (e.cra && o.cra) {
          o.cra.c = e.cra.c;
          o.cra.a = e.cra.a + Math.PI;
        }
        return true;
      }
    } else if (c.k === 'repos') {
      c.ph = 1;
      this.noterVu(c.k, e);
      if (k === 'fox') pose('sit');
      else e.st = 'rest';
      q.h = 0.05 + 0.05 * Math.sin(t * 5);
      q.f = k === 'fox' ? 0 : 1;
      q.y = 0.3 * Math.sin(t * 0.35);
    } else if (c.k === 'coin') {
      if (!va(c.p, 0.016)) return true;
      if (!e.cra) return false;
      if (k !== 'fox') {
        e.st = 'rest';
        q.f = 1;
      } else pose('sit');
      q.h = t < 3 ? 0.3 * Math.sin(t * 2) : -0.05;
      q.y = 0.25 * Math.sin(t * 0.4);
    } else if (c.k === 'blotti' || c.k === 'ami') {
      const o = c.o;
      if (!c.sec) {
        if (!o.cra && estLibrePourUneEnvie(k, o)) {
          lancerEnvie(k, o, c.k, { o: e, sec: 1, d: c.d });
          if (o.cra) o.cra.ph = 1;
        }
      }
      if (c.sec && (!o.cra || o.cra.o !== e)) {
        finirEnvie(e);
        return false;
      }
      if (c.sec) {
        /* celui qui attend tourne la tête vers celui qui vient */ pose('idle');
        caCote(e, o, q, t, 0.8);
        if (o.cra.ph) {
          if (o.cra.k === 'blotti' && k !== 'fox') {
            e.st = 'rest';
            q.f = 1;
            q.h = 0.1;
          } else if (o.cra.v === 'museau') {
            tourne(o.p);
            q.y = 0;
            q.h = 0.12 + 0.05 * Math.sin(t * 2.1);
          } else if (o.cra.v === 'beche') {
            const u = Math.sin(t * 0.8 + 2) > -0.2;
            q.h = u ? 0.3 + 0.07 * Math.sin(t * 8.3) : -0.05;
            if (!u) q.y *= 0.2;
          } else q.h = 0.1 + 0.12 * Math.sin(t * 1.7);
        }
      } else {
        let v = c.k === 'blotti' ? 'cote' : c.v || 'cote',
          cib = toOu(k, e, o, v, new V3());
        if (!ok(cib) && v === 'museau') cib = toOu(k, e, o, (v = c.v = 'cote'), cib);
        if (!ok(cib)) {
          cib
            .addScaledVector(o.p, -2 * o.p.dot(cib))
            .negate()
            .normalize();
          if (!ok(cib)) {
            finirEnvie(e);
            return false;
          }
        }
        if (!va(cib, 0.013, K.v * 1.25)) return true;
        if (!e.cra) return false;
        if (c.t < 8) e.seBlottir(cib, dt, ok);
        if (v === 'museau') {
          tourne(o.p);
          pose('idle');
          q.y = 0;
          q.h = 0.1 + 0.06 * Math.sin(t * 2.6);
          if (c.t > 1 && !c.vm) {
            c.vm = 1;
            toucherLesBetes.noterVu('toumuseau', e);
          }
          if (c.passe && c.t > 5) {
            const f = c.passe;
            c.passe = 0;
            f();
          }
          if (e.cra === c && c.t > c.d * 0.6) {
            finirEnvie(e);
            return false;
          }
          return true;
        }
        if (v === 'beche') {
          _caA.copy(e.p).addScaledVector(o.head, -0.1).normalize();
          tourne(_caA);
          pose('idle');
          caCote(e, o, q, t, 1);
          const u = Math.sin(t * 0.8) > -0.3;
          q.h = u ? 0.3 + 0.08 * Math.sin(t * 9) : -0.05;
          if (!u) q.y *= 0.2;
          if (c.t > 2 && !c.vm) {
            c.vm = 1;
            toucherLesBetes.noterVu('toubeche', e);
          }
          if (c.t > c.d) {
            finirEnvie(e);
            return false;
          }
          return true;
        }
        /* côte à côte, dans le même sens */ _caA.copy(e.p).addScaledVector(o.head, 0.1).normalize();
        tourne(_caA);
        if (c.k === 'blotti' && k !== 'fox') {
          e.st = 'rest';
          q.f = 1;
          caCote(e, o, q, t, 0.7);
          q.h = 0.25;
        } else {
          pose('idle');
          caCote(e, o, q, t, 1);
          /* le toilettage : de petits coups de museau, puis une pause */ const u = Math.sin(t * 0.9) > -0.3;
          q.h = u ? 0.12 + 0.07 * Math.sin(t * 9) : -0.05;
          if (!u) q.y *= 0.3;
        }
      }
    } else if (c.k === 'appelle') {
      c.ph = 1;
      pose('idle');
      tourne(c.o.p);
      const u = monterPuisRedescendre(t, 0.3, 0.7, 1.5, 2);
      q.h = -0.1 - 0.55 * u;
      q.y = 0;
      if (!c.cri && t > 0.7) {
        c.cri = 1;
        this.noterVu(c.k, e);
        if (k === 'sheep') Sons.bruit('lamb', e.p);
        if (k === 'deer') Sons.bruit('grunt', e.p);
      }
      if (!c.rep && t > 2.6) {
        c.rep = 1;
        const o = c.o;
        if (estLibrePourUneEnvie(k, o) && !o.cra && !c.sec) lancerEnvie(k, o, 'appelle', { o: e, sec: 1, d: 3.6, rep: 1 });
      }
    } else if (c.k === 'defi') {
      c.ph = 1;
      pose('idle');
      if (
        lzDefi(
          k,
          e,
          c,
          dt,
          (p, vv) => {
            e.st = 'walk';
            e.stall = 0;
            Animal.marcherVers(e, p, vv, dt, ok);
            e.done = false;
          },
          tourne
        )
      ) {
        finirEnvie(e);
        return false;
      }
    } else if (c.k === 'ecoute') {
      c.ph = 1;
      pose('idle');
      if (e.ecouterLaQuestion(c, q, tourne)) {
        finirEnvie(e);
        return false;
      }
    } else if (c.k === 'mefie') {
      c.ph = 1;
      pose('idle');
      if (
        lmMefieQ(
          k,
          e,
          c,
          dt,
          q,
          (p, vv) => {
            e.st = 'walk';
            e.stall = 0;
            Animal.marcherVers(e, p, vv, dt, ok);
            e.done = false;
          },
          tourne
        )
      ) {
        finirEnvie(e);
        return false;
      }
    } else if (c.k === 'place') {
      if (c.ph) pose('idle');
      if (vidPlaceQ(k, e, c, dt, q, va, tourne)) {
        finirEnvie(e);
        return false;
      }
    } else if (c.k === 'debout') {
      if (!va(c.p, 0.012)) {
        q.h = -0.1;
        return true;
      }
      if (!e.cra) return false;
      pose('idle');
      e.mesurerLaBranche(c, dt, q, tourne);
    } else if (c.k === 'compagnon') {
      if (amiQ(k, e, c, dt, q, va, tourne, pose, K) === false) return false;
    } else if (c.k === 'cede') {
      tourne(c.o.p);
      if (t < 1.6 && !c.ph) {
        pose('idle');
        q.h = -0.4;
        q.y = 0;
        return true;
      }
      if (!va(c.p, 0.012, K.v * 1.1)) {
        q.h = 0.25;
        q.y = 0.5 * c.s;
        return true;
      }
      if (!e.cra) return false;
      pose('idle');
      q.h = 0.1;
    } else if (c.k === 'natal') {
      if (!va(c.p, 0.012, K.v)) {
        q.h = -0.1;
        return true;
      }
      if (!e.cra) return false;
      if (t < 5) {
        pose('graze');
        q.h = 1.4;
        q.y = 0.35 * Math.sin(t * 1.6);
      } else {
        pose('idle');
        q.h = -0.15;
        q.y = 0.2 * Math.sin(t * 0.4);
        if (!c.na) {
          c.na = 1;
          quatreBois.noter('natal', e.p, 300);
          if (e.me)
            memoireDePlanete.noter(
              '🌱',
              `${e.me.n} est revenu${meE(e.me)} là où ${e.me.s === 'f' ? 'elle' : 'il'} est né${meE(e.me)}.`,
              e.me
            );
        }
      }
    } else if (c.k === 'loup') {
      if (jeuxDePetits.pointEn(k, e, c, dt, q, ok, tourne, pose, K) === false) return false;
    } else if (c.k === 'soiree') {
      if (!va(c.p, 0.012, K.v * 0.8)) {
        q.h = 0;
        return true;
      }
      if (!e.cra) return false;
      pose('idle');
      _caA
        .copy(directionDuSoleil)
        .multiplyScalar(e.p.dot(directionDuSoleil) > -0.1 ? 1 : -1)
        .addScaledVector(e.p, 0.3)
        .normalize();
      tourne(_caA);
      q.h = -0.28 - 0.05 * Math.sin(t * 0.6 + 1);
      q.y = Math.sin(t * 0.5) > 0.93 && c.av ? 0.5 : 0.08 * Math.sin(t * 0.37);
      if (t > 2.5) regarderEnsemble.noterVu('gxsoir', e.p);
    } else if (c.k === 'borne') {
      if (c.ph) pose('idle');
      if (triBorneQ(k, e, c, dt, q, va, tourne)) {
        if (e.cra === c) {
          finirEnvie(e);
          return false;
        }
        return true;
      }
    } else if (c.k === 'attend') {
      c.ph = 1;
      pose('idle');
      if (vgAttend(k, e, c.vx, c, q, dt)) {
        finirEnvie(e);
        return false;
      }
    } else if (c.k === 'frotte') {
      if (toFrotte(k, e, c, dt, t, q, va, tourne) === false) return false;
      if (c.ph) this.noterVu('frotte', e);
    } else if (c.k === 'oubli') {
      if (!c.ph) {
        e.st = 'walk';
        if (Animal.marcherVers(e, c.p, K.v, dt, ok) || t > 3.2) {
          c.ph = 1;
          c.t = 0;
          this.noterVu(c.k, e);
        }
        return true;
      }
      pose('idle');
      q.h = -0.2;
      q.y = t < 1.5 ? 0 : t < 3 ? 0.9 * c.s : t < 4.5 ? -0.9 * c.s : 0.1;
    } else if (c.k === 'ecart') {
      if (!va(c.p, 0.016)) return true;
      if (!e.cra) return false;
      /* dos aux autres */ _caA.copy(e.p).multiplyScalar(2).sub(c.m).normalize();
      tourne(_caA);
      if (t > c.d * 0.35 && k !== 'fox') {
        e.st = 'rest';
        q.f = 1;
        q.h = 0;
      } else {
        pose('graze');
        q.h = k === 'fox' || k === 'wolf' ? 0 : 1.45 + 0.05 * Math.sin(t * 6);
      }
      q.y = 0.15 * Math.sin(t * 0.5);
    }
    if (e.cra === c && c.t > c.d && (c.ph || c.t > 16)) {
      finirEnvie(e);
      return false;
    }
    return true;
  }

  noterVu(k, e) {
    if (e.cra && e.cra.dit) return;
    if (e.cra) e.cra.dit = 1;
    if (e.p.dot(contemplation.vc) < 0.95) return;
    const s = {
      approche: 'carcurieux',
      ami: 'caramis',
      blotti: 'caramis',
      gambade: 'carjoue',
      coin: 'carcoin',
      ecart: 'carseul',
      frotte: 'toufrotte'
    }[k];
    if (s && !(this.vus[s] > this.t - 90)) {
      this.vus[s] = this.t;
      contemplation.evenement(s, e.p);
      Carnet.remarquer(s, e.p);
    }
  }

  /* au repos, chaque caractère a sa façon de se tenir : elle s'ajoute à la pose, elle ne la remplace pas */
  pointEn(e, r, q) {
    const n = motDeCaractere(e);
    if (!n || !this.on || r.a > 0.12 || (q.f || 0) > 0.5 || q.g || e.vp.dot(contemplation.vc) < 0.9) return q;
    const t = this.t + (r.cp ?? (r.cp = Math.random() * 40)),
      o = Object.assign({}, q),
      broute = (q.h || 0) > 0.7;
    if (n === 'prudent') {
      const u = t % 7;
      if (u < 2.4) {
        o.h = -0.35;
        o.y = (u < 1.2 ? 1 : -1) * 0.95;
      }
    } else if (n === 'curieux') {
      if (!broute) {
        if ((r.ct = (r.ct || 0) - czImDt) <= 0) {
          r.ct = rnd(2, 4);
          r.co = Sphere.plusProche(
            [...lapins, ...contemplation.walkers, ...betes.flock, ...betes.hogs].filter(x => x !== e),
            e.p,
            0.16,
            x => x.moving
          );
        }
        if (r.co) {
          caCote(e, r.co, o, t, 1);
          o.h = -0.12;
        }
      }
    } else if (n === 'gourmand') {
      if (broute) o.h = q.h + 0.08 * Math.sin(t * 8);
    } else if (n === 'reveur' || n === 'patient') {
      if (!broute) {
        o.h = -0.2;
        o.y = 0.15 * Math.sin(t * 0.25);
      }
    } else if (n === 'joueur') {
      if (!broute && t % 9 < 1.3) {
        o.h = -0.2 + 0.35 * Math.sin(t * 10);
        o.y = 0.4 * Math.sin(t * 7);
      }
    } else if (n === 'distrait') {
      if (t % 11 < 3) {
        o.h = -0.1;
        o.y = 0.8 * Math.sin(Math.floor(t / 11) * 5);
      }
    } else if (n === 'tetu') {
      if (!broute) o.y = 0;
    } else if (n === 'bavard') {
      if (!broute && t % 13 < 1) o.h = -0.5;
    } else if (n === 'frileux') {
      if (!broute && (ecosysteme.si === 3 || Planete.pleut(e.p))) {
        o.h = 0.55;
        r.ps = r.ps || 0;
        if (e.vp.dot(contemplation.vc) > 0.97) _roul += 0.02 * Math.sin(t * 34);
      }
    }
    return o;
  }
}
const caracteres = new Caracteres();
