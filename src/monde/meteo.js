/* ================= v163 : la météo =================
   La pluie tombe de son nuage, penchée par le vent ; elle éclate au sol et dessine des ronds sur l'eau. Bruine, averse, giboulée, déluge, grands flocons, neige fondue, mur de sable, trombe marine : chaque temps a sa lumière.
   Les gouttes vivent dans la carte graphique : le calcul n'en sait presque rien. */
class Meteo extends Systeme {
  on = 1;
  g = 0;
  ec = 0;
  T = 0;
  S = [];
  B = [];
  F = { a: new V3(1, 0, 0), b: new V3(), c: new V3(0, 1, 0), o: { x: 0, y: 0 } };
  im = 0;
  nx = 0;
  lg = 0;
  tr = 0;
  st = { eclairs: 0, impacts: 0 };

  constructor() {
    super('MTO');
  }

  recommencer() {
    for (const b of this.B) {
      scene.remove(b.m || b.s);
    }
    this.B = [];
    for (const s of mtoSl) {
      s.c = null;
      s.i = 0;
    }
    this.g = this.ec = 0;
  }

  vivre(dt) {
    const E = orages.ev;
    if (E && E.st && E.k !== 'orage') {
      const st = E.st;
      if (st.dead || !averses.includes(st)) {
        orages.ev = null;
        return;
      }
      if (E.k !== 'trombe') E.p = st.p;
      else {
        st.p.lerp(E.p, Math.min(1, dt)).normalize();
        E.h
          .addScaledVector(Sphere.capAuHasard(E.p), dt * 0.5)
          .addScaledVector(E.p, -E.p.dot(E.h))
          .normalize();
        _mt1
          .copy(E.p)
          .addScaledVector(E.h, dt * 0.006)
          .normalize();
        if (Planete.altitude(_mt1) < -0.012) E.p.copy(_mt1);
        else E.h.negate();
      }
      st.t = Math.min(st.t, st.life - 10);
      if (eauDuMonde.on) eauDuMonde.remplir(st, 0.7);
      if (E.t + dt * 1.5 > E.life) st.kd = 0;
      if (E.k === 'deluge' && (E.bT -= dt) <= 0) {
        E.bT = rnd(5, 11);
        this.lueur(st);
        orages.th.push({ t: rnd(1.5, 3), p: st.p.clone() });
      }
    }
    for (const s of averses) if (s.orage && s.p.dot(contemplation.vc) > 0.8 && Math.random() < dt * 0.55) this.lueur(s);
    if (E && E.k === 'giboulee' && E.p.dot(contemplation.vc) > 0.93 && E.st.raining) {
      this.gs = (this.gs || 0) - dt;
      if (this.gs <= 0) {
        this.gs = 0.16;
        Sons.bruit('grele', E.p);
      }
    }
    if (E && E.k === 'trombe' && E.t > 3 && E.p.dot(contemplation.vc) > 0.9) Carnet.inscrire('trombe');
  }

  dessiner(rdt, now) {
    const cozy = enContemplation() && !relief.play && this.on,
      vc = contemplation.vc,
      E = orages.ev,
      V = orages.vis,
      D = 1 - plongee.k;
    this.T = this.T + (enPause ? 0 : rdt);
    const T = this.T;
    let gris = 0,
      pluie = 0,
      grele = 0;
    const jour = clamp(0.5 + vc.dot(directionDuSoleil) * 2, 0.38, 1);
    /* chaque nuage qui pleut a sa pluie */
    const C = !cozy
      ? []
      : averses
          .filter(c => (c.raining || c.orage) && c.p.dot(vc) > plgVoit())
          .sort((a, b) => b.p.dot(vc) - a.p.dot(vc))
          .slice(0, plgMax());
    for (const s of mtoSl)
      if (s.c && !C.includes(s.c)) {
        if ((s.i -= rdt * 0.7) <= 0 || !averses.includes(s.c)) {
          s.c = null;
          s.i = 0;
        }
      }
    for (const c of C)
      if (!mtoSl.some(s => s.c === c)) {
        const s = mtoSl.find(s => !s.c);
        if (s) {
          s.c = c;
          s.i = 0;
          s.g = 0;
          s.to = 0;
        }
      }
    for (const s of mtoSl) {
      const c = s.c;
      if (!c || !cozy) {
        s.pl.visible = s.ri.visible = s.n.visible = s.t.visible = false;
        continue;
      }
      const kd = c.kd || (c.orage ? 'orage' : ''),
        but =
          c.raining && C.includes(c)
            ? { deluge: 1, orage: 0.85, averse: 0.6, giboulee: 0.45 }[kd] || clamp(0.25 + 0.5 * (c.water || 0), 0.2, 0.6)
            : 0;
      s.i += (but - s.i) * Math.min(1, rdt * 0.9);
      const u = s.u,
        alt = cycleDeLEau.altitude(c),
        g0 = Math.max(R, Math.min(Planete.rayonDuSol(c.p), alt - 0.8)) - 0.05,
        I = s.i;
      u.uC.value.copy(c.p);
      orages.vitesse(c.p, _mt1).addScaledVector(c.p, -c.p.dot(_mt1));
      const lw = _mt1.length() || 1,
        inc = (0.1 + 0.2 * Math.min(1.8, orages.s)) * Math.min(1, lw * 1.4);
      u.uA.value.copy(_mt1).multiplyScalar(1 / lw);
      u.uB.value.crossVectors(c.p, u.uA.value).normalize();
      u.uW.value.set(inc, 0);
      u.uG.value = g0;
      u.uHt.value = alt - g0 - 0.1;
      u.uRad.value = kd === 'deluge' ? 2.1 : kd === 'orage' ? 2 : 1.55;
      u.uT.value = T % 600;
      u.uI.value = I;
      const hiver = ecosysteme.si === 3 && !c.sn;
      u.uK.value = c.sn ? 1 : 0;
      u.uV.value = c.sn ? 0.5 : kd === 'deluge' ? 8.5 : 7;
      u.uK2.value = kd === 'giboulee' ? 2 : 1;
      u.uMix.value = c.sn ? 0 : kd === 'giboulee' ? 0.55 : hiver ? 0.4 : 0;
      _mt2.copy(c.g.position).sub(camera.position);
      const di = _mt2.length(),
        js = clamp(0.55 + c.p.dot(directionDuSoleil) * 1.6, 0.4, 1);
      u.uCo.value.set('#e4f0ff').multiplyScalar(js);
      u.uAl.value = 0.62 * clamp(1.25 - di / 26, 0.35, 1);
      s.pl.visible = I > 0.02 && D > 0.2;
      s.r.uAl.value = I * clamp((di - 3.6) / 5, 0, 1) * (c.sn ? 0.5 : 0.62);
      s.r.uCo.value.set(c.sn ? '#e8eef8' : kd === 'orage' || kd === 'deluge' ? '#5d6f92' : '#8da6c8').multiplyScalar(js);
      s.ri.visible = s.r.uAl.value > 0.02 && D > 0.5;
      /* le ventre et la tour suivent le nuage */
      const op = (c.mt ? c.mt.opacity : stormMat.opacity) * clamp(c.t / 3, 0, 1),
        k = c.body.scale.x;
      s.g += ((kd === 'orage' || kd === 'deluge' ? 1 : 0.55) * clamp(I * 2.5, 0, 1) - s.g) * Math.min(1, rdt * 0.8);
      s.to += ((kd === 'orage' ? 1 : kd === 'deluge' ? 0.8 : 0) - s.to) * Math.min(1, rdt * 0.22);
      for (const [m, e] of [
        [s.n, s.g],
        [s.t, s.to]
      ]) {
        m.visible = e > 0.03 && op > 0.03;
        m.position.copy(c.g.position);
        m.quaternion.copy(c.g.quaternion);
        m.material.opacity = op;
        m.material.depthWrite = op > 0.95;
      }
      s.n.scale.setScalar(k * (0.7 + 0.5 * s.g));
      s.t.scale.set(k * (0.6 + 0.4 * s.to), k * (0.25 + 0.75 * s.to), k * (0.6 + 0.4 * s.to));
      s.ti.visible = op > 0.6;
      s.ti.material.opacity = op;
      s.n.material.color.set(kd === 'orage' || kd === 'deluge' ? '#46506a' : '#7f8ca4');
      s.n.material.emissive.setScalar(0.5 * this.ec);
      s.t.material.emissive.setScalar(0.42 * this.ec);
      if (c.mt && c.mt.emissive) c.mt.emissive.setScalar(0.35 * this.ec);
      const pr = clamp((c.p.dot(vc) - 0.87) / 0.09, 0, 1);
      gris = Math.max(gris, I * pr * ({ orage: 1, deluge: 1, averse: 0.8, giboulee: 0.55 }[kd] || 0.7));
      if (!c.sn && I * pr > pluie) {
        pluie = I * pr;
        this.pc = c;
      }
      if (kd === 'giboulee') grele = 1;
    }
    /* le temps qui prend tout le pays : bruine, neige, blizzard, sable */
    const F = this.F;
    _mt1.copy(vc).sub(F.c);
    F.o.x -= _mt1.dot(F.a) * R;
    F.o.y -= _mt1.dot(F.b) * R;
    F.c.copy(vc);
    orages.vitesse(vc, _mt2).addScaledVector(vc, -vc.dot(_mt2));
    const lv = _mt2.length();
    F.a.addScaledVector(vc, -vc.dot(F.a)).normalize();
    F.b.crossVectors(vc, F.a).normalize();
    const wx = lv > 1e-4 ? _mt2.dot(F.a) / lv : 1,
      wy = lv > 1e-4 ? _mt2.dot(F.b) / lv : 0,
      ek = E ? E.k : '',
      gen = {
        bruine: [3, 0.75, 3.2, 0.3, 2.2],
        neige: [1, 0.8, 0.42, 0.12, 2.6],
        blizzard: [1, 1, 0.9, 2.6, 1.7],
        sable: [4, 1, 0.1, 3.4, 1.5]
      }[ek];
    if (gen) {
      this.gen = gen;
      this.gk = ek;
    }
    this.lg += ((gen && cozy ? V : 0) - this.lg) * Math.min(1, rdt * 2);
    const G = this.gen,
      lg = this.lg * D;
    mtoLG.visible = !!G && lg > 0.02;
    mtoVo.visible = mtoLG.visible && this.gk !== 'neige';
    if (mtoLG.visible) {
      const sol = vieNocturne.k > 0.3 ? 0.6 : 1,
        vit = G[3] * (0.5 + 0.5 * orages.s);
      F.o.x += wx * vit * (enPause ? 0 : rdt);
      F.o.y += wy * vit * (enPause ? 0 : rdt);
      const box = clamp(positionDeVue.d - 9.4, 2.4, 6.5),
        u = mtoLU,
        u2 = mtoVU,
        inc = (G[3] / Math.max(G[2], 0.3)) * (0.5 + 0.5 * orages.s);
      for (const q of [u, u2]) {
        q.uC.value.copy(vc);
        q.uA.value.copy(F.a);
        q.uB.value.copy(F.b);
        q.uT.value = T % 600;
        q.uG.value = Math.max(R, Math.min(Planete.rayonDuSol(vc), R + 1.2)) - 0.12;
        q.uO.value.set(F.o.x, F.o.y);
      }
      u.uBox.value = box;
      u.uK.value = G[0];
      u.uMix.value = 0;
      u.uHt.value = G[4];
      u.uV.value = G[2];
      u.uI.value = lg * G[1];
      u.uW.value.set(wx * Math.min(inc, 2.6), wy * Math.min(inc, 2.6));
      u.uCo.value.set(this.gk === 'sable' ? '#f0c98c' : '#eaf3ff').multiplyScalar(jour);
      u.uAl.value = this.gk === 'sable' ? 0.5 : this.gk === 'bruine' ? 0.42 : 0.8;
      u2.uBox.value = Math.min(4.2, box * 1.1);
      u2.uHt.value = this.gk === 'bruine' ? 0.5 : 0.9;
      u2.uI.value = lg;
      u2.uCo.value.set({ sable: '#d9a566', blizzard: '#f3f7fd', bruine: '#cfd8e0' }[this.gk] || '#ffffff').multiplyScalar(jour);
      u2.uAl.value = { sable: 0.85, blizzard: 0.95, bruine: 0.5 }[this.gk] || 0;
      gris = Math.max(gris, lg * ({ bruine: 0.7, neige: 0.5, blizzard: 0.75, sable: 0.45 }[this.gk] || 0));
      if (this.gk === 'bruine') pluie = Math.max(pluie, lg * 0.16);
    }
    /* le mur de sable traverse le désert, d'un bord à l'autre */
    {
      const v = cozy && E && E.k === 'sable' && E.p.dot(vc) > 0.55 && D > 0.5;
      mtoMu.visible = v;
      if (v) {
        const u = mtoMU,
          x = clamp(E.t / (E.life * 0.55), 0, 1),
          r = E.r * R * 0.85;
        u.uC.value.copy(E.p);
        orages.vitesse(E.p, _mt1).addScaledVector(E.p, -E.p.dot(_mt1)).normalize();
        u.uA.value.copy(_mt1);
        u.uB.value.crossVectors(E.p, _mt1).normalize();
        u.uT.value = T % 600;
        u.uG.value = R;
        u.uRad.value = r;
        u.uHt.value = 1.9 * Math.min(1, E.t / 5);
        u.uFr.value = lerp(-r, r * 1.25, x);
        u.uI.value = Math.min(1, E.t / 4) * (1 - THREE.MathUtils.smoothstep(x, 0.82, 1));
        u.uAl.value = 0.85;
        u.uCo.value.set('#d49b57').multiplyScalar(clamp(0.5 + E.p.dot(directionDuSoleil) * 2, 0.38, 1));
      }
    }
    /* l'entonnoir */
    {
      const v = cozy && E && (E.k === 'trombe' || E.k === 'tourbillon') && E.p.dot(vc) > 0.5;
      mtoTr.visible = v;
      if (v) {
        const u = mtoTU,
          mer = E.k === 'trombe',
          e = clamp(Math.min(E.t / 5, (E.life - E.t) / 4), 0, 1);
        u.uC.value.copy(E.p);
        u.uA.value.copy(randT0(E.p));
        u.uB.value.crossVectors(E.p, u.uA.value).normalize();
        u.uT.value = T % 600;
        u.uG.value = mer ? R : Planete.rayonDuSol(E.p);
        u.uHt.value = mer ? Math.max(0.3, E.st ? cycleDeLEau.altitude(E.st) - R : 2.7) : 0.95 * e + 0.05;
        u.uRad.value = mer ? 0.62 * (0.4 + 0.6 * e) : 0.24 * e;
        u.uAl.value = e * (mer ? 0.85 : 0.5);
        u.uCo.value
          .set(mer ? '#b9c8d8' : E.sand ? '#e3b877' : ecosysteme.si === 2 ? '#d9a06a' : '#e2d3ad')
          .multiplyScalar(clamp(0.55 + E.p.dot(directionDuSoleil) * 2, 0.4, 1));
        if (mer && e > 0.5 && !enPause && Math.random() < rdt * 26) {
          Sphere.decaler(E.p, rnd(0.004, 0.02), rnd(0, TAU), _mt1);
          this.impact(_mt1, 0);
          lancerParticule(2, _mt2.copy(_mt1).multiplyScalar(R + 0.03), _mt1, 0.5, 0.8, 0.8, rnd(0.05, 0.1), '#ffffff');
        }
      }
    }
    /* ce qui touche terre, près du regard */
    mtoIm.visible = cozy && D > 0.3 && (pluie > 0.02 || this.tr > 0);
    this.tr = pluie > 0.02 || mtoTr.visible ? 4 : this.tr - rdt;
    mtoIU.uT.value = T;
    mtoIU.uCo.value.set('#f2f8ff').multiplyScalar(jour);
    if (cozy && pluie > 0.02 && !enPause && positionDeVue.d < 24) {
      let n = pluie * rdt * (performances.demi || performances.lent ? 50 : SUR_TELEPHONE ? 95 : 190);
      while (n > 1 || Math.random() < n) {
        n--;
        const ra = Math.min(0.24, (positionDeVue.d - 9.8) * 0.035);
        Sphere.decaler(vc, Math.sqrt(Math.random()) * ra, rnd(0, TAU), _mt1);
        if ((this.gk === 'bruine' && gen) || (this.pc && this.pc.p.dot(_mt1) > Math.cos(0.17)))
          this.impact(_mt1, grele && Math.random() < 0.6 ? 2 : 0);
      }
    }
    /* la foudre vit et meurt */
    let ec = 0;
    for (const b of this.B) {
      b.t += rdt;
      const i = mtoEcl(b.t, b);
      if (b.m) {
        b.m.material.uniforms.uI.value = i * 1.25;
        ec = Math.max(ec, i);
      } else {
        b.s.material.opacity = i * b.f * 0.8 * (vieNocturne.k > 0.5 ? 0.4 : 1);
        ec = Math.max(ec, i * b.f * 0.55);
      }
    }
    if (this.B.some(b => b.t > 0.75))
      this.B = this.B.filter(b => {
        if (b.t <= 0.75) return true;
        const o = b.m || b.s;
        scene.remove(o);
        o.material.dispose();
        if (b.m) o.geometry.dispose();
        return false;
      });
    this.ec = mtoCalme ? ec * 0.3 : ec;
    /* la lumière : sous la pluie, le soleil se voile ; la foudre éclaire tout */
    {
      const k = cozy ? this.g : 0;
      sun.intensity *= 1 - 0.5 * k * (vieNocturne.k > 0.3 ? 0.3 : 1);
      if (this.ec > 0.02 && !mtoCalme) {
        amb.intensity = Math.max(amb.intensity, AMB * (1 + 1.5 * this.ec * (cozy ? 1 : 0)));
      }
    }

    this.g += (gris - this.g) * Math.min(1, rdt * 0.8);
    if ((this.ct = (this.ct || 0) - rdt) <= 0) {
      this.ct = 0.12;
      const s = this.gk === 'sable' && lg > 0.1;
      mtoCi.style.background = s
        ? 'linear-gradient(#b98a55,#e2bd86)'
        : vc.dot(directionDuSoleil) > -0.05
          ? 'linear-gradient(#5f6d84,#a9b6c4)'
          : 'linear-gradient(#151b2e,#2a3450)';
      mtoCi.style.opacity = (cozy ? this.g * 0.82 : 0).toFixed(3);
    }
  }

  impact(q, k) {
    const h = Planete.altitude(q),
      eau = h < 0 && !Planete.estGelee(q),
      r = eau ? R + 0.014 : Planete.rayonDuSol(q) + 0.004,
      i = (this.im = (this.im + 1) % mtoIN),
      a = mtoIP.array;
    a[i * 4] = q.x * r;
    a[i * 4 + 1] = q.y * r;
    a[i * 4 + 2] = q.z * r;
    a[i * 4 + 3] = this.T;
    mtoIK.array[i] = k === 2 && !eau ? 2 : eau ? 0 : 1;
    mtoIP.needsUpdate = mtoIK.needsUpdate = true;
    this.st.impacts++;
  }

  eclair(p) {
    let c = null,
      bd = 0.9;
    for (const s of averses) {
      const d = s.p.dot(p);
      if (d > bd) {
        bd = d;
        c = s;
      }
    }
    const g = p.clone().multiplyScalar(Math.max(R, Planete.rayonDuSol(p))),
      h = c ? c.g.position.clone().addScaledVector(Sphere.capAuHasard(c.p), rnd(0, 0.4)) : p.clone().multiplyScalar(R + 2.7),
      T = mtoLigne(h, g, 5, 0.075),
      L = [T],
      n = T.P.length;
    for (let i = 0; i < 4; i++) {
      const j = 3 + Math.floor(Math.random() * (n - 14)),
        a = T.P[j],
        e = a.clone().lerp(g, rnd(0.3, 0.6)).addScaledVector(Sphere.capAuHasard(p), rnd(0.35, 0.8));
      L.push(mtoLigne(a, e, 3, 0.035));
    }
    const V = [],
      U = [],
      I = [],
      cp = camera.position;
    for (const { P, w } of L)
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i],
          b = P[i + 1];
        _mt1.copy(b).sub(a);
        _mt2.copy(cp).sub(a);
        _mt3.crossVectors(_mt1, _mt2).normalize();
        const o = V.length / 3,
          D = _mt2.length(),
          k = w === 0.075 ? 1 : 0.75 * (1 - i / P.length),
          s = Math.max(w, D * 0.012 * (w / 0.075));
        for (const [q, x] of [
          [a, -1],
          [a, 1],
          [b, 1],
          [b, -1]
        ]) {
          V.push(q.x + _mt3.x * s * x, q.y + _mt3.y * s * x, q.z + _mt3.z * s * x);
          U.push(x, k);
        }
        I.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    G.setAttribute('aU', new THREE.Float32BufferAttribute(U, 2));
    G.setIndex(I);
    const m = new THREE.Mesh(G, mtoBM.clone());
    m.frustumCulled = false;
    m.renderOrder = 7;
    scene.add(m);
    this.B.push({ m, t: 0, c, r: Math.random() < 0.6 ? rnd(0.09, 0.16) : 9, r2: Math.random() < 0.35 ? rnd(0.2, 0.3) : 9 });
    this.st.eclairs++;
    this.lueur(c, 1);
  }

  lueur(c, f = 0.7) {
    if (!c) return;
    const s = new THREE.Sprite(mtoLM.clone());
    s.position.copy(c.g.position).addScaledVector(Sphere.capAuHasard(c.p), rnd(0, 0.6));
    s.scale.setScalar(rnd(2.2, 3.4));
    s.renderOrder = 10;
    scene.add(s);
    this.B.push({ s, f, t: 0, c, r: rnd(0.08, 0.2), r2: rnd(0.22, 0.4) });
  }
}
const meteo = new Meteo();
const MTOE = { averse: 1, giboulee: 1, deluge: 1, bruine: 2, neige: 2, trombe: 3 },
  _mt1 = new V3(),
  _mt2 = new V3(),
  _mt3 = new V3();
const mtoCalme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MTOG = `vec3 mtP(vec2 q, float h) { return normalize(uC * uG + uA * q.x + uB * q.y) * (uG + h); }`;
const MTOV = `attribute vec4 aR; uniform vec3 uC, uA, uB; uniform float uT, uRad, uHt, uV, uI, uK, uK2, uMix, uG, uBox; uniform vec2 uW, uO; varying vec2 vU; varying float vA, vK; ${MTOG}
void main() { vU = position.xy; float z = fract(aR.w * 7.13 + aR.x * 3.7), k = fract(aR.w * 31.7) < uMix ? uK2 : uK; vK = k; vec2 q; if (uBox > 0.) q = (fract(aR.xy + uO / (2. * uBox)) - .5) * 2. * uBox; else { float r = sqrt(aR.x) * uRad, a = aR.y * 6.28318; q = vec2(cos(a), sin(a)) * r; }
  float v = k > .5 && k < 1.5 ? min(uV, .55) : k > 1.5 && k < 2.5 ? uV * 1.15 : uV, h; vec2 w = uW;
  if (k > 3.5) h = aR.z * aR.z * uHt + .04 * sin(uT * 3. + aR.w * 40.); else h = (1. - fract(aR.z + uT * v / uHt * (.8 + .4 * aR.w))) * uHt;
  if (uBox <= 0.) q += w * (uHt - h) * (k > .5 && k < 1.5 ? .5 : 1.); if (k > .5 && k < 1.5) q += .08 * vec2(sin(uT * 1.3 + aR.w * 50.), cos(uT * 1.1 + aR.x * 50.));
  vec3 p = mtP(q, h), d = normalize(p), e = cameraPosition - p; float D = length(e); e /= D; float bord = uBox > 0. ? 1. - smoothstep(uBox * .7, uBox * .98, length(q)) : 1.;
  vA = step(z, uI) * bord * smoothstep(.35, 1.1, D) * smoothstep(0., .15, uHt - h);
  if (k > .5 && k < 2.5) { float s = (k < 1.5 ? .016 + .022 * aR.w * aR.w : .017 + .012 * aR.w) + D * .0007; vec3 rt = normalize(cross(d, e)), up = cross(e, rt); p += (rt * position.x + up * position.y) * s; }
  else { vec3 ve = normalize(uA * w.x + uB * w.y - d * (k > 3.5 ? .03 : 1.)), sd = normalize(cross(ve, e)); float L = k > 3.5 ? .16 + .2 * aR.w : k > 2.5 ? .05 : .16 + .12 * aR.w; p += sd * position.x * max(k > 2.5 ? .0035 : .0052, D * .0009) - ve * position.y * L; }
  if (vA < .01) p = vec3(0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const mtoGeo = n => {
  const g = new THREE.InstancedBufferGeometry(),
    a = new Float32Array(n * 4);
  let s = 7;
  const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < a.length; i++) a[i] = al();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4));
  g.instanceCount = n;
  g.boundingSphere = new THREE.Sphere(new V3(), 60);
  return g;
};
const mtoU = o => {
  const u = {
    uC: { value: new V3(0, 1, 0) },
    uA: { value: new V3(1, 0, 0) },
    uB: { value: new V3(0, 0, 1) },
    uT: { value: 0 },
    uRad: { value: 1.8 },
    uHt: { value: 2.6 },
    uV: { value: 7 },
    uI: { value: 0 },
    uK: { value: 0 },
    uK2: { value: 0 },
    uMix: { value: 0 },
    uG: { value: R },
    uBox: { value: 0 },
    uW: { value: new THREE.Vector2() },
    uO: { value: new THREE.Vector2() },
    uCo: { value: new THREE.Color('#e6f2ff') },
    uAl: { value: 0.6 }
  };
  return Object.assign(u, o);
};
const mtoAdd = (g, vs, fs, u, o) => {
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial(
      Object.assign({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: THREE.DoubleSide }, o)
    )
  );
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = 6;
  scene.add(m);
  return m;
};
const MTOF = `uniform vec3 uCo; uniform float uAl; varying vec2 vU; varying float vA, vK; void main() { float a = vA * uAl; vec3 c = uCo; if (vK > .5 && vK < 2.5) { float r = length(vU); if (r > 1.) discard; a = vA * (vK < 1.5 ? 1. - smoothstep(.45, 1., r) : 1.); c = vK < 1.5 ? vec3(1.) * max(uCo.b, .55) : mix(vec3(.96, .98, 1.), vec3(.35, .42, .55), smoothstep(.62, .82, r)) * max(uCo.b, .5); } else a *= (1. - abs(vU.x)) * smoothstep(-1., .2, vU.y) * 1.5; if (a < .01) discard; gl_FragColor = vec4(c, a); }`;
const mtoGC = mtoGeo(SUR_TELEPHONE ? 620 : 1000),
  mtoGL = mtoGeo(SUR_TELEPHONE ? 900 : 1900);
/* le rideau : ce qu'on voit d'une averse quand on est loin d'elle */
const mtoRG = new THREE.CylinderGeometry(1, 1, 1, 44, 5, true),
  MTORV = `uniform vec3 uC, uA, uB; uniform float uRad, uHt, uG; uniform vec2 uW; varying vec2 vU; varying float vB; ${MTOG} void main() { float y = position.y + .5; vec2 e = normalize(position.xz); vU = vec2(atan(e.x, e.y), y); vec3 p = mtP(e * uRad * (.62 + .3 * (1. - y)) + uW * uHt * (1. - y), y * uHt); vec3 n = normalize(uA * e.x + uB * e.y); vB = abs(dot(n, normalize(cameraPosition - p))); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  MTORF = `uniform vec3 uCo; uniform float uAl, uT, uV; varying vec2 vU; varying float vB; float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); } void main() { float s = n1(vec2(vU.x * 9., vU.y * 1.3 + uT * uV * .22)) * .6 + n1(vec2(vU.x * 24., vU.y * 1.6 + uT * uV * .35)) * .5; float a = uAl * smoothstep(.28, .85, s) * smoothstep(.08, .55, vB) * smoothstep(1., .72, vU.y) * smoothstep(-.02, .22, vU.y); if (a < .01) discard; gl_FragColor = vec4(uCo, a); }`;
const mtoPr = new THREE.MeshBasicMaterial({ transparent: true });
mtoPr.colorWrite = false;
const mtoCorps = m => {
  const q = new THREE.Mesh(m.geometry, mtoPr);
  q.renderOrder = 8;
  m.renderOrder = 9;
  m.add(q);
  return m;
};
/* le ventre sombre des nuages de pluie, et la tour des orages, avec son enclume */
const mtoPuf = (L, e = 0) =>
  Forme.assembler(L.map(([x, y, z, r, k, c]) => [Forme.sphere(1, 11, 8), c, Forme.place(x, y, z, r * 1.25 + e, r * k + e, r * 1.15 + e)]));
const mtoNG = mtoPuf([
  [0, -0.16, 0, 0.82, 0.34, '#ffffff'],
  [0.72, -0.12, 0.2, 0.62, 0.36, '#ffffff'],
  [-0.74, -0.14, -0.1, 0.66, 0.34, '#ffffff'],
  [0.15, -0.12, 0.66, 0.58, 0.36, '#ffffff'],
  [-0.2, -0.13, -0.68, 0.6, 0.34, '#ffffff'],
  [0.8, -0.05, -0.5, 0.46, 0.5, '#ffffff'],
  [-0.7, -0.04, 0.6, 0.46, 0.5, '#ffffff']
]);
const mtoTL = [
    [0, 0.55, 0, 0.72, 0.9, '#c3ccdc'],
    [0.36, 0.85, 0.16, 0.55, 0.95, '#d7deea'],
    [-0.34, 0.95, -0.12, 0.58, 0.95, '#dde4ef'],
    [0.05, 1.4, 0.02, 0.6, 0.85, '#eef2f8'],
    [0, 1.78, 0, 0.95, 0.2, '#ffffff'],
    [0.75, 1.8, 0.1, 0.72, 0.16, '#ffffff'],
    [-0.7, 1.79, -0.1, 0.66, 0.17, '#ffffff'],
    [1.35, 1.82, 0.16, 0.45, 0.13, '#ffffff']
  ],
  mtoTG = mtoPuf(mtoTL),
  mtoTI = mtoPuf(mtoTL, 0.028);
/* le nuage lui-même : une seule forme bourgeonnante, plate dessous, ronde dessus */
const mtoCL = [
    [0, 0.02, 0, 0.74, 0.8, '#ffffff'],
    [0.62, -0.02, 0.1, 0.56, 0.74, '#ffffff'],
    [-0.62, -0.03, -0.05, 0.6, 0.72, '#ffffff'],
    [0.12, 0.02, 0.5, 0.52, 0.72, '#ffffff'],
    [-0.2, 0.02, -0.5, 0.54, 0.72, '#ffffff'],
    [0.2, 0.42, 0.08, 0.46, 0.85, '#ffffff'],
    [-0.28, 0.36, 0.1, 0.42, 0.85, '#ffffff'],
    [0.98, -0.1, 0.16, 0.34, 0.66, '#ffffff'],
    [-1, -0.1, 0, 0.36, 0.66, '#ffffff'],
    [0.5, 0.24, -0.32, 0.36, 0.85, '#ffffff'],
    [-0.5, 0.1, 0.45, 0.36, 0.8, '#ffffff']
  ],
  mtoCG = mtoPuf(mtoCL),
  mtoCI = mtoPuf(mtoCL, 0.028);
function mtoNuage(st) {
  while (st.body.children.length) st.body.remove(st.body.children[0]);
  const m = mtoCorps(new THREE.Mesh(mtoCG, stormMat)),
    o = new THREE.Mesh(mtoCI, stormInk);
  o.renderOrder = 9;
  m.add(o);
  st.body.add(m);
  st.jo = 1;
}
const mtoSl = Array.from({ length: 4 }, () => {
  const u = mtoU(),
    r = mtoU({ uAl: { value: 0 }, uCo: { value: new THREE.Color() } });
  for (const k of ['uC', 'uA', 'uB', 'uW', 'uT', 'uHt', 'uRad', 'uG', 'uV']) r[k] = u[k];
  const nm = Forme.matiereBD({ vertexColors: true, transparent: true }),
    tm = Forme.matiereBD({ vertexColors: true, transparent: true }),
    ink = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide, transparent: true }),
    n = mtoCorps(new THREE.Mesh(mtoNG, nm)),
    t = mtoCorps(new THREE.Mesh(mtoTG, tm)),
    ti = new THREE.Mesh(mtoTI, ink);
  ti.renderOrder = 9;
  t.add(ti);
  n.visible = t.visible = false;
  scene.add(n, t);
  return { c: null, i: 0, k: 0, pl: mtoAdd(mtoGC, MTOV, MTOF, u), ri: mtoAdd(mtoRG, MTORV, MTORF, r), n, t, ti, u, r };
});
const mtoLU = mtoU({ uBox: { value: 3.4 } }),
  mtoLG = mtoAdd(mtoGL, MTOV, MTOF, mtoLU);
/* les volutes : poudrerie, poussière, brume de bruine ; et le mur de sable qui avance */
const mtoTx = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  let s = 11;
  const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const a = al() * 6.283,
      d = Math.sqrt(al()) * 36,
      r = 14 + al() * 16,
      px = 64 + Math.cos(a) * d,
      py = 64 + Math.sin(a) * d,
      g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(255,255,255,.34)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
})();
const MTOBV = `attribute vec4 aR; uniform vec3 uC, uA, uB; uniform float uT, uRad, uHt, uG, uBox, uI, uFr; uniform vec2 uO; varying vec2 vU; varying float vA, vH; ${MTOG} void main() { vec2 q; float h, s, f = 1.; if (uBox > 0.) { q = (fract(aR.xy + uO / (2. * uBox)) - .5) * 2. * uBox; h = aR.z * uHt; s = .8 + .7 * aR.w; f = (1. - smoothstep(uBox * .55, uBox * .95, length(q))); } else { float y = (aR.y - .5) * 2.; q = vec2(uFr - .55 * y * y * uRad - aR.x * aR.x * 1.5, y * uRad); h = pow(aR.z, 1.25) * uHt * (1. - .5 * y * y) * (1. - .3 * aR.x); s = .42 + .4 * aR.w; f = 1. - smoothstep(.75, 1., abs(y)); }
  h += .05 * sin(uT * .9 + aR.w * 30.); vec3 p = mtP(q, h), e = normalize(cameraPosition - p), d = normalize(p); float D = distance(cameraPosition, p), a = uT * (.25 + .5 * aR.w) * (aR.y > .5 ? 1. : -1.) + aR.x * 6.28; vec3 rt = normalize(cross(d, e)), up = cross(e, rt); vec2 k = vec2(cos(a) * position.x - sin(a) * position.y, sin(a) * position.x + cos(a) * position.y); vU = position.xy * .5 + .5; vH = k.y * .5 + .5; vA = uI * f * smoothstep(uBox > 0. ? .5 : .7, uBox > 0. ? 1.5 : 2., D); p += (rt * k.x + up * k.y) * s; if (vA < .01) p = vec3(0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  MTOBF = `uniform sampler2D uTx; uniform vec3 uCo; uniform float uAl; varying vec2 vU; varying float vA, vH; void main() { float a = texture2D(uTx, vU).a * vA * uAl; if (a < .012) discard; gl_FragColor = vec4(uCo * mix(.74, 1.08, smoothstep(.1, .9, vH)), a); }`;
const mtoBU = () => mtoU({ uTx: { value: mtoTx }, uFr: { value: 0 } }),
  mtoVU = mtoBU(),
  mtoMU = mtoBU(),
  mtoVo = mtoAdd(mtoGeo(SUR_TELEPHONE ? 22 : 36), MTOBV, MTOBF, mtoVU),
  mtoMu = mtoAdd(mtoGeo(SUR_TELEPHONE ? 90 : 150), MTOBV, MTOBF, mtoMU);
/* la trombe et le diable de poussière : un entonnoir qui tourne et ondule */
const mtoTU = mtoU(),
  mtoTr = mtoAdd(
    new THREE.CylinderGeometry(1, 1, 1, 26, 26, true),
    `uniform vec3 uC, uA, uB; uniform float uT, uHt, uG, uRad; varying vec2 vU; varying float vB; ${MTOG} void main() { float y = position.y + .5; vec2 e = normalize(position.xz); float r = uRad * (.07 + .1 * exp(-y * 9.) + .93 * pow(y, 2.6)) * (1. + .07 * sin(y * 24. - uT * 9.)); vec2 o = vec2(sin(y * 3.4 + uT * 1.1), cos(y * 2.8 + uT * .9)) * .16 * y * (1. - .5 * y) * uHt * .5; vU = vec2(atan(e.x, e.y), y); vec3 p = mtP(e * r + o, y * uHt), n = normalize(uA * e.x + uB * e.y); vB = abs(dot(n, normalize(cameraPosition - p))); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    `uniform vec3 uCo; uniform float uAl, uT; varying vec2 vU; varying float vB; void main() { float s = sin(vU.x * 3. + vU.y * 22. - uT * 11.) * .5 + .5, b = step(.52, s); vec3 c = uCo * (.82 + .26 * b); float bord = smoothstep(.34, .22, vB); c = mix(c, vec3(.16, .17, .22), bord * .75); float a = uAl * mix(.5 + .2 * b, .95, bord) * smoothstep(1., .86, vU.y); if (a < .01) discard; gl_FragColor = vec4(c, a); }`,
    mtoTU
  );
/* les impacts : ronds sur l'eau, couronnes au sol, grêlons qui rebondissent */
const mtoIN = SUR_TELEPHONE ? 110 : 200,
  mtoIG = mtoGeo(mtoIN),
  mtoIP = new THREE.InstancedBufferAttribute(new Float32Array(mtoIN * 4), 4),
  mtoIK = new THREE.InstancedBufferAttribute(new Float32Array(mtoIN), 1);
mtoIG.setAttribute('iP', mtoIP);
mtoIG.setAttribute('iK', mtoIK);
for (let i = 0; i < mtoIN; i++) mtoIP.array[i * 4 + 3] = -99;
for (const a of [mtoIP, mtoIK]) a.setUsage(THREE.DynamicDrawUsage);
const mtoIU = mtoU(),
  mtoIm = mtoAdd(
    mtoIG,
    `attribute vec4 aR, iP; attribute float iK; uniform float uT; varying vec2 vU; varying float vA, vK; void main() { vU = position.xy; vK = iK; float t = uT - iP.w, L = iK < .5 ? .75 : iK < 1.5 ? .3 : 3.5, k = t / L; vec3 p = iP.xyz, d = normalize(p), e = normalize(cameraPosition - p); vA = k < 0. || k > 1. ? 0. : 1.; float D = distance(cameraPosition, p);
  vec3 a = normalize(cross(d, abs(d.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), b = cross(d, a), rt = normalize(cross(d, e)), up = cross(e, rt);
  if (iK < .5) { p += (a * position.x + b * position.y) * (.018 + .1 * sqrt(max(k, 0.))) * (.7 + .6 * aR.x); vA *= (1. - k) * .8; } else if (iK < 1.5) { p += rt * position.x * (.012 + .05 * k) + d * (position.y + 1.) * .5 * (.03 + .05 * sin(3.14 * min(1., k * 1.2))); vA *= 1. - k * k; }
  else { float h = 0., u = t * 2.6; if (u < 1.) h = .17 * 4. * u * (1. - u); else if (u < 1.7) { u = (u - 1.) / .7; h = .06 * 4. * u * (1. - u); } p += d * (h + .012) + (a * cos(aR.x * 6.28) + b * sin(aR.x * 6.28)) * min(t, .65) * .12; p += (rt * position.x + up * position.y) * (.016 + D * .0006) * (1. - smoothstep(.7, 1., k)); }
  if (vA < .01) p = vec3(0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    `uniform vec3 uCo; varying vec2 vU; varying float vA, vK; void main() { float r = length(vU), a; vec3 c = uCo; if (vK < .5) a = smoothstep(.62, .82, r) * smoothstep(1., .9, r); else if (vK < 1.5) { float y = vU.y * .5 + .5, x = abs(vU.x); a = smoothstep(.22, .06, abs(x - y * .85)) * smoothstep(0., .2, y) + smoothstep(.12, .04, x) * step(y, .5); } else { if (r > 1.) discard; a = 1.; c = mix(vec3(.97, .99, 1.), vec3(.35, .42, .55), smoothstep(.6, .85, r)) * max(uCo.b, .5); } a *= vA; if (a < .02) discard; gl_FragColor = vec4(c, min(a, 1.)); }`,
    mtoIU
  );

/* la foudre : une ligne brisée qui se ramifie, un cœur blanc dans un halo, et deux ou trois reprises */
const mtoBM = new THREE.ShaderMaterial({
  uniforms: { uI: { value: 1 } },
  vertexShader:
    'attribute vec2 aU; varying vec2 vU; void main() { vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader:
    'uniform float uI; varying vec2 vU; void main() { float x = abs(vU.x), c = smoothstep(.16, .05, x), g = pow(max(0., 1. - x), 2.4) * .55; vec3 k = mix(vec3(.62, .55, 1.), vec3(1., 1., .97), c); float a = (c + g) * vU.y * uI; if (a < .01) discard; gl_FragColor = vec4(k, min(1., a)); }',
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide
});
const mtoLM = new THREE.SpriteMaterial({
  map: wxDot,
  color: '#d8d2ff',
  transparent: true,
  opacity: 0,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
function mtoLigne(a, b, n, w) {
  let P = [a.clone(), b.clone()],
    d = a.distanceTo(b) * 0.16;
  for (let i = 0; i < n; i++) {
    const Q = [];
    for (let j = 0; j < P.length - 1; j++) {
      const m = P[j].clone().lerp(P[j + 1], 0.35 + 0.3 * Math.random());
      m.x += rnd(-d, d);
      m.y += rnd(-d, d);
      m.z += rnd(-d, d);
      Q.push(P[j], m);
    }
    Q.push(P[P.length - 1]);
    P = Q;
    d *= 0.52;
  }
  return { P, w };
}

const mtoEcl = (t, b) =>
  Math.max(t >= 0 ? Math.exp(-t * 13) : 0, t > b.r ? 0.8 * Math.exp(-(t - b.r) * 14) : 0, t > b.r2 ? 0.6 * Math.exp(-(t - b.r2) * 12) : 0);

/* ---- le ciel derrière la planète se couvre ---- */
const mtoCi = document.createElement('div');
mtoCi.id = 'mtoCi';
mtoCi.setAttribute('aria-hidden', 'true');
mtoCi.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none';
$('sky').after(mtoCi);
const MTOVO = {
  bruine: 'radial-gradient(ellipse at 50% 55%,rgba(190,202,212,.12),rgba(160,174,188,.7))',
  neige: 'radial-gradient(ellipse at 50% 55%,rgba(236,242,250,.05),rgba(214,224,238,.7))',
  deluge: 'radial-gradient(ellipse at 50% 40%,rgba(30,38,58,.2),rgba(16,20,34,.75))',
  averse: 'radial-gradient(ellipse at 50% 40%,rgba(60,74,96,.1),rgba(40,52,72,.55))',
  giboulee: 'radial-gradient(ellipse at 50% 40%,rgba(80,92,112,.06),rgba(54,66,88,.45))'
};
/* ---- quel temps va-t-il faire ? ---- */
const mtoSel = () =>
  [
    ['averse', 'giboulee', 'giboulee', 'bruine', 'averse'],
    ['deluge', 'averse', 'trombe', 'deluge'],
    ['bruine', 'bruine', 'averse', 'deluge', 'trombe'],
    ['neige', 'neige', 'neige']
  ][ecosysteme.si];
function mtoPart(k, vc) {
  const n = MTOE[k];
  if (n === 1) {
    const q = Sphere.autourDe(vc, 0.26, q => Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.estPolaire(q), 40);
    if (!q) return 0;
    let st = averses.find(s => !s.dead && !s.orage && !s.kd && s.p.dot(vc) > Math.cos(0.35) && !(eauDuMonde.G && eauDuMonde.G.c === s));
    if (!st) {
      st = makeStorm(q, { water: 1, life: 120 });
      st.m = 0;
    }
    st.kd = k;
    if (eauDuMonde.on) eauDuMonde.remplir(st, 1);
    else st.water = 1;
    orages.ev = { k, st, p: st.p, t: 0, life: k === 'deluge' ? rnd(45, 60) : rnd(28, 42), r: 0.3, bT: 2 };
  } else if (n === 2) {
    const q = Sphere.autourDe(vc, 0.2, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 40) || vc.clone();
    orages.ev = { k, p: q.clone(), t: 0, life: rnd(60, 95), r: 0.55 };
  } else {
    const q = Sphere.chercherLieu(q => Planete.altitude(q) < -0.03 && !Planete.estGelee(q) && !Planete.estPolaire(q), 300, vc, 0.5);
    if (!q) return 0;
    const st = makeStorm(q, { water: 0.8, life: 60 });
    st.m = 0;
    if (eauDuMonde.on) eauDuMonde.remplir(st, 0.8);
    orages.ev = { k, st, p: q.clone(), t: 0, life: rnd(26, 36), r: 0.08, h: Sphere.capAuHasard(q) };
  }
  contemplation.evenement(k + 'Start', orages.ev.p);
  orages.n[k] = (orages.n[k] || 0) + 1;
  return 1;
}
function mtoForce(k, q) {
  if (orages.ev && orages.ev.st) orages.ev.st.orage = orages.ev.st.kd = 0;
  orages.ev = null;
  if (k === 'orage') {
    const st = makeStorm(q, { water: 1, life: 200 });
    st.m = 0;
    if (eauDuMonde.on) eauDuMonde.remplir(st, 1);
    st.orage = 1;
    orages.ev = { k, st, p: st.p, t: 0, life: 90, r: 0.32, bT: 3 };
  } else if (MTOE[k]) {
    if (MTOE[k] === 1) {
      const st = makeStorm(q, { water: 1, life: 200 });
      st.m = 0;
    }
    mtoPart(k, q);
    if (orages.ev) orages.ev.life = 90;
  } else
    orages.ev = {
      k,
      p: q.clone(),
      t: 0,
      life: 90,
      r: k === 'tourbillon' ? 0.06 : 0.5,
      sand: Planete.estDesert(q),
      h: Sphere.capAuHasard(q)
    };
}
meteo.brancher();
/* une tangente stable, sans tirage au sort à chaque image */
const _mtR = new V3();
function randT0(p) {
  return _mtR.set(p.z, 0, -p.x).lengthSq() < 1e-4 ? _mtR.set(1, 0, 0) : _mtR.normalize();
}
