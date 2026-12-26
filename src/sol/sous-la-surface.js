class SousLaSurface extends Systeme {
  constructor() {
    super('SM');
    Object.assign(this, SMV());
  }

  recommencer() {
    const on = this.on;
    Object.assign(this, SMV());
    for (const m of smAll) m.count = 0;
    if (!on || !ocean.on) return;
    this.on = 1;
    this.eau();
    if (ocean.sm.length) ocean.fl = ocean.fl.filter(f => f.k === 8 || ocean.sm.every(s => s.p.dot(f.p) < 0.99985));
    const K = ocean.fl.filter(f => f.k === 0);
    /* les forêts : là où les laminaires sont les plus serrées */ for (const f of K) ((f.z0 = f.z), (f.s = 1));
    let C = K.filter((_, i) => i % 3 === 0)
      .map(f => ({ f, n: K.reduce((a, g) => a + (g.p.dot(f.p) > 0.9975 ? 1 : 0), 0) }))
      .sort((a, b) => b.n - a.n);
    for (const { f, n } of C) {
      if (this.F.length >= 3 || n < 5) break;
      if (this.F.some(F => Sphere.distance(F.p, f.p) < 0.4)) continue;
      const F = { p: f.p.clone(), K: K.filter(g => Sphere.distance(g.p, f.p) < 0.1), O: [], v: 1, vm: 1, dit: 0 };
      this.F.push(F);
    }
    this.F.forEach((F, i) => {
      const n = Math.round(SMN.our * [0.4, 0.27, 0.2][i]);
      for (let j = 0; j < n; j++) this.oursin(F, pick(F.K).p);
    });
    const F = this.F[0];
    if (F)
      for (let i = 0; i < SMN.lo; i++)
        this.L.push(
          new LoutreDeMer({
            F,
            i,
            p: Sphere.decaler(F.p, 0.012 + 0.008 * i, i * 1.7, new V3()),
            h: Sphere.capAuHasard(F.p),
            y: 0,
            r: R,
            st: 'flotte',
            t: rnd(3, 14),
            ro: Math.PI,
            w: rnd(0, 9),
            ph: rnd(0, 9),
            z: i === 4 ? 0.7 : rnd(0.94, 1.08),
            our: 0,
            c: 0
          })
        );
    const G = ocean.fl.filter(f => f.k === 1 && f.z > 0.9 && Planete.altitude(f.p) < -0.016 && Math.abs(f.p.y) < 0.75);
    if (G.length > 12) {
      let a = null;
      for (let i = 0; i < SMN.hip; i++) {
        const f = i % 2 && a ? G.filter(g => g !== a && Sphere.distance(g.p, a.p) < 0.035)[0] || pick(G) : pick(G);
        if (!(i % 2)) a = f;
        this.H.push(
          new Hippocampe({
            i,
            f,
            p: f.p.clone(),
            h: Sphere.capAuHasard(f.p),
            r: f.r,
            y: 0.05,
            st: 'tient',
            t: rnd(8, 30),
            ph: rnd(0, 9),
            c: pick(smCo).clone(),
            a: 0,
            k: 0
          })
        );
      }
      for (let i = 0; i + 1 < this.H.length; i += 2) {
        this.H[i].co = this.H[i + 1];
        this.H[i + 1].co = this.H[i];
      }
    }
    for (const S of recif.S) {
      let b = null,
        bs = 0;
      for (let i = 0; i < 400 && G.length; i++) {
        const f = pick(G),
          d = Sphere.distance(f.p, S.p);
        if (d < 0.16 || d > 0.75) continue;
        const s = 1 / (1 + Math.abs(d - 0.28) * 6) + Math.random() * 0.1;
        if (s <= bs) continue;
        let ok = 1;
        for (let k = 1; k < 12 && ok; k++)
          if (
            Planete.altitude(
              _sm1
                .copy(S.p)
                .lerp(f.p, k / 12)
                .normalize()
            ) > -0.014
          )
            ok = 0;
        if (ok) {
          bs = s;
          b = f;
        }
      }
      if (b) {
        const a = _sm1.copy(b.p).addScaledVector(S.p, -b.p.dot(S.p)).normalize().clone(),
          p0 = _sm2.copy(S.p).multiplyScalar(Math.cos(0.105)).addScaledVector(a, Math.sin(0.105)).normalize().clone();
        this.G = {
          a: p0,
          b: b.p.clone(),
          L: Sphere.distance(p0, b.p),
          st: 'recif',
          u: 0,
          t: 0,
          M: Array.from({ length: SMN.gor }, (_, i) => ({
            i,
            p: p0.clone(),
            h: a.clone(),
            r: ocean.sol(p0) + 0.1,
            w: rnd(0, 9),
            an: rnd(0, TAU),
            ra: 0.007 + 0.022 * Math.sqrt((i + 0.5) / SMN.gor),
            z: rnd(0.85, 1.15),
            sp: 0.3
          }))
        };
        break;
      }
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.ti += dt;
    const vc = contemplation.vc;
    for (const F of this.F) {
      /* l'oursin broute le pied, la laminaire tombe ; sans oursin, elle repousse */ for (const o of F.O) {
        if (!o.tg || o.tg.s < 0.22) {
          let b = null,
            bd = 9;
          for (const f of F.K)
            if (f.s > 0.3) {
              const d = Sphere.distance(f.p, o.p) + Math.random() * 0.02;
              if (d < bd) {
                bd = d;
                b = f;
              }
            }
          o.tg = b;
          if (!b) continue;
        }
        const d = smVers(o, o.tg.p, dt * 0.0009);
        o.ro += dt * 0.1;
        if (d < 0.005 + o.z * 0.002) {
          o.tg.s = Math.max(0.15, o.tg.s - dt * 0.0075);
          o.g += dt;
        }
      }
      let v = 0;
      for (const f of F.K) {
        f.s = Math.min(1, f.s + dt * 0.0045);
        v += f.s;
      }
      F.v = F.K.length ? v / F.K.length : 1;
      F.vm = Math.min(F.vm, F.v);
      if (F.v < 0.72 && !F.dit) {
        F.dit = 1;
        this.noter('oursinfront', F.p);
      }
      if (F.dit && F.v > 0.86) {
        F.dit = 0;
        F.vm = 1;
        this.noter('foretrevient', F.p);
      }
      if (F.O.length && Math.random() < (dt * 0.012 * (F === this.F[0] ? 1 : 0.35) * F.O.length) / 4) this.oursin(F, pick(F.O).p);
      if (!F.O.length && Math.random() < dt * 0.01 && F.K.length) this.oursin(F, pick(F.K).p);
      /* on ne redessine que quelques laminaires à chaque pas */ for (let i = 0; i < 2 && F.K.length; i++) {
        const f = F.K[(F.ck = ((F.ck || 0) + 1) % F.K.length)],
          z = f.z0 * (0.2 + 0.8 * f.s);
        if (Math.abs(z - f.z) > 0.015) {
          f.z = z;
          ocean.matiere(f);
          ocean.key = '~';
        }
      }
    }
    if ((this.t -= dt) <= 0) {
      this.t = 0.5;
      for (const o of this.O) o.r = ocean.sol(o.p);
      if (positionDeVue.d < 19) {
        if (this.L[0] && this.L[0].p.dot(vc) > 0.985) Carnet.inscrire('loutremer');
        if (plongee.k > 0.5) {
          if (this.O.some(o => o.p.dot(vc) > 0.997)) Carnet.inscrire('oursin');
          if (this.H.some(o => o.p.dot(vc) > 0.998)) Carnet.inscrire('hippocampe');
          const h = Planete.altitude(vc);
          if (h < -0.014) {
            const W = smPoids(vc.x, vc.y, vc.z, h);
            let a = 0;
            for (let i = 0; i < 7; i++) a = Math.max(a, W[i]);
            if (a < 0.45) Carnet.inscrire('lisieremer');
          }
        }
        if (this.G && this.G.M[0].p.dot(vc) > 0.99) Carnet.inscrire('gorette');
      }
    }
    const F = this.F[0];
    if (F && this.L.length) {
      const nu = Horloge.soleil(F.p) < -0.06,
        men =
          (ocean.K && Sphere.distance(ocean.K.p, F.p) < 0.2) || ocean.Q.some(s => s.st === 'charge' && Sphere.distance(s.p, F.p) < 0.08);
      for (const l of this.L) this.loutre(l, dt, nu, men);
      for (const a of this.L)
        for (const b of this.L)
          if (a.i < b.i && a.st !== 'radeau' && b.st !== 'radeau' && Math.abs(a.r - b.r) < 0.12) {
            const d = Sphere.distance(a.p, b.p);
            if (d < 0.021) {
              _sm3.copy(b.p).sub(a.p);
              if (_sm3.lengthSq() < 1e-9) _sm3.copy(a.h);
              _sm3.normalize().multiplyScalar((0.021 - d) * Math.min(1, dt * 2) * 0.5);
              b.p.add(_sm3).normalize();
              a.p.sub(_sm3).normalize();
            }
          }
      if (nu && !this.rad && this.L.every(l => l.st === 'radeau' && Sphere.distance(l.p, F.p) < 0.011)) {
        this.rad = 1;
        this.noter('radeauloutre', F.p);
      }
      if (!nu) this.rad = 0;
    }
    /* les hippocampes : accrochés le jour, et la danse du matin avec le même, toujours */
    for (const o of this.H) {
      const s = Horloge.soleil(o.p),
        c = o.co;
      o.t -= dt;
      if (o.st === 'tient') {
        o.y += (0.045 + 0.03 * Math.sin(o.ph) - o.y) * Math.min(1, dt);
        if (s > 0 && s < 0.32 && c && c.st === 'tient' && o.i < c.i && !(o.dj > heureDuMonde) && Sphere.distance(o.p, c.p) < 0.06) {
          const m = _sm1.copy(o.p).add(c.p).normalize().clone();
          for (const e of [o, c]) {
            e.st = 'danse';
            e.m = m;
            e.t = 32;
            e.a = e === o ? 0 : Math.PI;
            e.dj = heureDuMonde + 60;
          }
          this.noter('hippodanse', m);
        } else if (o.t <= 0) {
          const N = ocean.fl.filter(
            f => f.k === 1 && f.z > 0.7 && Sphere.distance(f.p, o.p) < 0.02 && (!c || Sphere.distance(f.p, c.p) < 0.04)
          );
          o.t = rnd(14, 40);
          if (N.length) {
            o.f = pick(N);
            o.st = 'derive';
          }
        }
      } else if (o.st === 'derive') {
        if (smVers(o, o.f.p, dt * 0.0022) < 0.0008) {
          o.st = 'tient';
        }
        o.y += (0.09 - o.y) * Math.min(1, dt);
      } else {
        o.a += dt * 0.55;
        Sphere.decaler(o.m, 0.0034 + 0.0012 * Math.sin(o.t * 0.5), o.a, _sm2);
        smVers(o, _sm2, dt * 0.006);
        o.h.lerp(_sm3.copy(o.m).addScaledVector(o.p, -o.m.dot(o.p)).normalize(), Math.min(1, dt * 3)).normalize();
        o.y += (0.1 + 0.07 * Math.sin(((32 - o.t) / 32) * Math.PI) - o.y) * Math.min(1, dt * 1.4);
        if (o.t <= 0) {
          o.st = 'derive';
        }
      }
      o.k += ((o.st === 'danse' ? 1 : 0) - o.k) * Math.min(1, dt);
      o.r = ocean.sol(o.p) + o.y;
    }
    /* les gorettes : le jour au récif, le soir en file vers l'herbier, le matin par le même chemin */
    const G = this.G;
    if (G) {
      const s = Horloge.soleil(G.a),
        v = 0.02;
      if (G.st === 'recif' && s < -0.02) {
        G.st = 'aller';
        this.noter('gorettedepart', G.a);
      } else if (G.st === 'herbier' && s > -0.06 && s > (G.s0 ?? s)) {
        G.st = 'retour';
        this.noter('goretteretour', G.b);
      }
      G.s0 = s;
      const e = 0.0085,
        lm = G.L + e * G.M.length;
      if (G.st === 'aller') {
        G.u += dt * v;
        if (G.u > lm) G.st = 'herbier';
      }
      if (G.st === 'retour') {
        G.u -= dt * v;
        if (G.u < 0) {
          G.u = 0;
          G.st = 'recif';
        }
      }
      _sm2.crossVectors(G.a, G.b).normalize();
      for (const m of G.M) {
        m.w += dt;
        const x = clamp(G.st === 'retour' ? G.u - e * (G.M.length - 1 - m.i) : G.u - e * m.i, 0, G.L),
          f = x / G.L,
          en = x > 0 && x < G.L;
        _sm1.copy(G.a).lerp(G.b, f).normalize();
        if (en) _sm1.addScaledVector(_sm2, 0.02 * Math.sin(x * 22) * Math.min(1, x * 12, (G.L - x) * 12)).normalize();
        else {
          const nu = f >= 1;
          m.an += (dt * (nu ? 0.09 : 0.16) * 0.02) / (m.ra + 0.006);
          Sphere.decaler(_sm1, m.ra * (nu ? 1.9 : 1), m.an + m.i * 2.4, _sm3);
          _sm1.copy(_sm3);
        }
        const d = smVers(m, _sm1, dt * (en ? 0.034 : 0.007));
        const y = ocean.sol(m.p) + (en ? 0.1 : f >= 1 ? 0.045 + 0.02 * Math.sin(m.w * 0.5 + m.i) : 0.1 + 0.05 * Math.sin(m.i * 2.1));
        m.r += (Math.min(y, R - 0.05) - m.r) * Math.min(1, dt * 1.6);
        m.sp += ((en ? 1 : 0.35) - m.sp) * Math.min(1, dt);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of smAll) m.count = 0;
    if (!this.on || relief.play) return;
    const vc = contemplation.vc,
      bas = plongee.k > 0 || positionDeVue.d < 15.6,
      cv = Math.cos(0.5),
      k9 = Math.min(1, rdt * 9);
    if (positionDeVue.d < 24)
      for (const l of this.L) {
        if (l.p.dot(vc) < 0.8) continue;
        if (!l.vp || Sphere.distance(l.vp, l.p) > 0.04) {
          l.vp = l.p.clone();
          l.vh = l.h.clone();
          l.vr = l.r;
        }
        Dessin.suivreLeSol(l.vp, l.p, k9);
        l.vh.lerp(l.h, k9).normalize();
        l.vr += (l.r - l.vr) * k9;
        const dos = Math.cos(l.ro) < 0 && l.r > R - 0.02,
          pl = l.st === 'plonge' ? 0.9 : l.st === 'remonte' ? -0.8 : 0,
          tq = l.st === 'toilette' ? 0.5 * Math.sin(now * 1.1 + l.ph) * Math.max(0, Math.sin(now * 0.35 + l.ph)) : 0;
        l.pi = (l.pi || 0) + (pl - (l.pi || 0)) * Math.min(1, rdt * 3);
        const s = 1.5 * l.z * smPr(l.vp, l.vr, 0.14);
        Dessin.repereEn(
          l.vp,
          l.vh,
          l.vr + (dos ? 0.008 * Math.sin(now * 1.2 + l.ph) : 0),
          s,
          l.pi,
          l.ro + tq + (dos ? 0.06 * Math.sin(now * 0.9 + l.ph) : 0)
        );
        _smM.copy(_zM);
        Dessin.ajouter(smLo, _smM);
        const ta = l.st === 'mange' ? 0.55 * (l.fr || 0) : l.st === 'toilette' ? 0.25 * Math.sin(now * 7 + l.ph) : 0;
        Dessin.attacher(_hbB, _smM, 0, 0, l.st === 'toilette' ? 0.02 : 0, ta * 0.5, 0, 0);
        Dessin.ajouter(smPa, _hbB);
        if (l.our) {
          Dessin.attacher(
            _hbB,
            _smM,
            0,
            l.st === 'mange' ? -0.05 + 0.012 * (l.fr || 0) - 0.012 : -0.045,
            l.st === 'mange' ? 0.05 : 0.07,
            Math.PI,
            0,
            0
          );
          _hbB.scale(_hb3.setScalar(0.75));
          Dessin.ajouter(smOu, _hbB);
          if (l.st === 'mange') {
            Dessin.attacher(_hbB, _smM, 0, -0.034, 0.03);
            Dessin.ajouter(smPi, _hbB);
          }
        }
      }
    if (!bas) return;
    const c0 = plongee.k > 0.5 ? 0.95 : cv;
    for (const o of this.O)
      if (o.p.dot(vc) > c0) {
        Dessin.repereEn(o.p, o.h, o.r, 1.25 * o.z * smPr(o.p, o.r, 0.08), 0, 0, o.ro);
        Dessin.ajouter(smOu, _zM);
      }
    for (const o of this.H)
      if (o.p.dot(vc) > c0) {
        Dessin.repereEn(
          o.p,
          o.h,
          o.r + 0.004 * Math.sin(now * 0.9 + o.ph),
          1.05 * smPr(o.p, o.r, 0.07),
          0.1 * Math.sin(now * 0.7 + o.ph) + 0.12,
          0.07 * Math.sin(now * 0.55 + o.ph)
        );
        _smK.copy(o.c).lerp(_smC, 0.55 * o.k * (0.6 + 0.4 * Math.sin(now * 1.4)));
        Dessin.ajouter(smHi, _zM, _smK);
      }
    if (this.G)
      for (const m of this.G.M) {
        if (m.p.dot(vc) < c0) continue;
        if (!m.vp || Sphere.distance(m.vp, m.p) > 0.04) {
          m.vp = m.p.clone();
          m.vh = m.h.clone();
          m.vr = m.r;
        }
        Dessin.suivreLeSol(m.vp, m.p, k9);
        m.vh.lerp(m.h, k9 * 0.6).normalize();
        m.vr += (m.r - m.vr) * k9;
        const i = smGo.count++;
        Dessin.repereEn(m.vp, m.vh, m.vr + 0.004 * Math.sin(now * 1.5 + m.i), m.z * 1.05 * smPr(m.vp, m.vr, 0.1));
        smGo.setMatrixAt(i, _zM);
        rgSet(smGo, i, -m.w * (5 + 4 * m.sp), 0.008 + 0.008 * m.sp, 0, 0);
      }
    for (const m of smAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    for (const l of this.L) L.push({ k: 'loutremer', p: l.p, o: l, t: SMX[l.st] || '' });
    if (plongee.k > 0.5 || positionDeVue.d < 14.5) {
      for (const o of this.O)
        if (o.p.dot(contemplation.vc) > 0.99)
          L.push({
            k: 'oursin',
            p: o.p,
            o,
            t:
              o.tg && o.tg.s < 0.6
                ? 'L’oursin a presque coupé le pied de la laminaire'
                : 'L’oursin avance vers la prochaine laminaire, sans se presser'
          });
      for (const o of this.H)
        if (o.p.dot(contemplation.vc) > 0.99)
          L.push({
            k: 'hippocampe',
            p: o.p,
            o,
            t:
              o.st === 'danse'
                ? 'Chaque matin, ils refont la même danse, à deux'
                : o.st === 'derive'
                  ? 'L’hippocampe change de brin. C’est toute une expédition'
                  : 'L’hippocampe se tient à l’herbe par la queue'
          });
      if (this.G)
        for (const m of this.G.M)
          L.push({
            k: 'gorette',
            p: m.p,
            o: m,
            t: {
              recif: 'Les gorettes passent la journée à l’abri du corail',
              aller: 'Le soir, les gorettes partent en file vers l’herbier',
              herbier: 'La nuit, les gorettes mangent dans l’herbier',
              retour: 'Le matin, elles rentrent au récif par le même chemin'
            }[this.G.st]
          });
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    if (this.L[0]) L.push({ k: 'loutremer', p: this.L[0].p, d: 13.2, w: 13 });
    const d = this.H.find(o => o.st === 'danse');
    if (d) L.push({ k: 'hippocampe', p: d.p, d: 12.5, w: 16, dv: 1 });
    else if (this.H[0]) L.push({ k: 'hippocampe', p: this.H[0].p, d: 12.5, w: 4, dv: 1 });
    if (this.G) L.push({ k: 'gorette', p: this.G.M[0].p, d: 12.5, w: /aller|retour/.test(this.G.st) ? 15 : 4, dv: 1 });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  semer() {
    this.on = 1;
    for (let i = 0; i < FOND_MARIN.fl * 9 && ocean.fl.length < FOND_MARIN.fl; i++) {
      const q = Sphere.lieuAuHasard(),
        h = Planete.altitude(q);
      if (h > -0.013) continue;
      if (Planete.estPolaire(q)) {
        if (Math.random() < 0.3) ocean.poser(pick([2, 5, 6, 5]), q, rnd(0.8, 1.3));
        continue;
      }
      const W = smPoids(q.x, q.y, q.z, h);
      let z = smTire(W);
      const w0 = W[z];
      if (Math.random() > 0.35 + w0) continue;
      const L = SMP[z];
      let x = Math.random() * 100,
        P = L[0];
      for (const o of L) {
        P = o;
        if ((x -= o[1]) <= 0) break;
      }
      const n = Math.max(1, Math.round((P[4] || 1) * clamp(0.35 + w0, 0.35, 1.1)));
      for (let j = 0; j < n; j++) {
        const p = n > 1 || j ? Sphere.decaler(q, (P[5] || 0.01) * (1.5 - 0.6 * w0) * Math.sqrt(Math.random()), rnd(0, TAU), new V3()) : q,
          hp = Planete.altitude(p);
        if (hp > -0.012) continue;
        const w = smPoids(p.x, p.y, p.z, hp)[z];
        /* plus on approche du bord, plus c'est petit et rare */ if (Math.random() > 0.25 + w * 1.5) continue;
        ocean.poser(P[0], p, rnd(P[2], P[3]) * clamp(0.55 + 0.75 * w, 0.55, 1.08));
      }
    }
  }

  eau() {
    const P = waterGeo.attributes.position,
      A = smFd.array;
    for (let i = 0; i < P.count; i++) {
      _sm1.fromBufferAttribute(P, i).normalize();
      const h = Planete.altitude(_sm1);
      let r = 1,
        v = 1,
        b = 1;
      if (this.on && h < 0 && Math.abs(_sm1.y) < POLE) {
        const W = smPoids(_sm1.x, _sm1.y, _sm1.z, h),
          g = clamp(-h / 0.016, 0, 1) * clamp((POLE - Math.abs(_sm1.y)) / 0.05, 0, 1);
        let R0 = 0,
          V0 = 0,
          B0 = 0;
        for (let k = 0; k < 7; k++) {
          R0 += SMT[k][0] * W[k];
          V0 += SMT[k][1] * W[k];
          B0 += SMT[k][2] * W[k];
        }
        r += (R0 - 1) * g;
        v += (V0 - 1) * g;
        b += (B0 - 1) * g;
      }
      A[i * 3] = r;
      A[i * 3 + 1] = v;
      A[i * 3 + 2] = b;
    }
    smFd.needsUpdate = true;
  }

  oursin(F, q) {
    if (this.O.length >= SMN.our) return;
    const p = Sphere.decaler(q, rnd(0.002, 0.012), rnd(0, TAU), new V3());
    if (Planete.altitude(p) > -0.014) return;
    const o = { F, p, h: Sphere.capAuHasard(p), r: ocean.sol(p), tg: null, ro: 0, z: rnd(0.8, 1.15), g: 0 };
    this.O.push(o);
    F.O.push(o);
    return o;
  }

  loutre(l, dt, nu, men) {
    const F = l.F;
    l.t -= dt;
    l.w += dt;
    const S = l.st,
      haut = R + 0.006,
      but = S === 'plonge' ? Math.PI * 2 : S === 'nage' || S === 'remonte' ? 0 : Math.PI;
    l.ro += ((Math.min(but, Math.PI * 2) % (Math.PI * 2)) - l.ro) * Math.min(1, dt * 3.4);
    if (men && S !== 'plonge' && S !== 'cache' && S !== 'remonte') {
      l.st = 'cache';
      l.t = rnd(8, 13);
      l.our = 0;
      if (!l.i && !(this.lc > this.ti)) {
        this.lc = this.ti + 90;
        this.noter('loutrecache', l.p);
      }
      return;
    }
    if (S === 'cache') {
      smVers(l, F.p, dt * 0.016);
      const y = Math.min(haut - 0.1, ocean.sol(l.p) + 0.16);
      l.r += (y - l.r) * Math.min(1, dt * 2);
      if (l.t <= 0 && !men) {
        l.st = 'remonte';
      }
      return;
    }
    if (S === 'flotte' || S === 'radeau' || S === 'mange' || S === 'toilette') {
      l.r += (haut - l.r) * Math.min(1, dt * 4);
      /* la nuit, on se serre et on se tient par la patte */ const ra = nu ? 1 : 0,
        a = (l.i * TAU) / this.L.length + this.ti * 0.02;
      if (nu && S !== 'mange') {
        l.st = 'radeau';
        Sphere.decaler(F.p, 0.0088, a, _sm1);
        smVers(l, _sm1, dt * 0.006);
        l.h
          .lerp(
            _sm2
              .copy(l.p)
              .sub(F.p)
              .addScaledVector(l.p, -l.p.dot(_sm2.copy(l.p).sub(F.p)))
              .normalize(),
            Math.min(1, dt * 1.2)
          )
          .normalize();
        return;
      }
      if (S === 'radeau') {
        l.st = 'toilette';
        l.t = rnd(3, 9);
        return;
      }
      l.h.applyAxisAngle(l.p, dt * 0.05 * Math.sin(l.w * 0.2 + l.ph));
      if (S === 'mange') {
        l.c -= dt;
        if (l.our && (l.tk = (l.tk || 0) - dt) <= 0) {
          l.tk = l.tk < -1 ? 0.2 : 0.27;
          l.co = (l.co || 0) + 1;
          l.fr = 1;
          if (l.co % 7 === 0) l.tk = 1.1;
          if (Sphere.distance(l.p, contemplation.vc) < 0.25) Sons.bruit('pierreloutre', l.p);
        }
        l.fr = Math.max(0, (l.fr || 0) - dt * 5);
        if (l.t <= 0) {
          l.our = 0;
          l.st = 'toilette';
          l.t = rnd(4, 8);
        }
        return;
      }
      if (l.t <= 0) {
        const c = F.O.filter(smLibre).sort((x, y) => Sphere.distance(x.p, l.p) - Sphere.distance(y.p, l.p))[(Math.random() * 2) | 0];
        if (S === 'flotte' && c && F.O.length > 2) {
          l.cib = c;
          l.st = 'nage';
        } else {
          l.st = S === 'flotte' ? 'toilette' : 'flotte';
          l.t = rnd(5, 16);
        }
      }
      return;
    }
    if (S === 'nage') {
      if (!l.cib || !F.O.includes(l.cib)) {
        l.cib = null;
        l.st = 'flotte';
        l.t = 3;
        return;
      }
      if (smVers(l, l.cib.p, dt * 0.02) < 0.008) {
        l.st = 'plonge';
        if (positionDeVue.d < 18) pgPlouf(l.p, 0.6);
      }
      return;
    }
    if (S === 'plonge') {
      const c = l.cib;
      if (!c || !F.O.includes(c)) {
        l.cib = null;
        l.st = 'remonte';
        return;
      }
      smVers(l, c.p, dt * 0.009);
      const y = c.r + 0.035;
      l.r += clamp(y - l.r, -dt * 0.2, dt * 0.2);
      if (l.r < y + 0.02 && Sphere.distance(l.p, c.p) < 0.004) {
        F.O.splice(F.O.indexOf(c), 1);
        this.O.splice(this.O.indexOf(c), 1);
        l.cib = null;
        l.our = 1;
        l.st = 'remonte';
      }
      return;
    }
    if (S === 'remonte') {
      Sphere.decaler(F.p, 0.02 + 0.007 * l.i, l.i * 2.4, _sm1);
      smVers(l, _sm1, dt * 0.006);
      l.r += clamp(haut - l.r, -dt * 0.22, dt * 0.22);
      if (l.r > haut - 0.004) {
        if (l.our) {
          l.st = 'mange';
          l.t = rnd(9, 14);
          l.tk = 1;
          this.noter('loutrepierre', l.p);
        } else {
          l.st = 'flotte';
          l.t = rnd(3, 8);
        }
      }
    }
  }
}
var sousLaSurface = new SousLaSurface();
