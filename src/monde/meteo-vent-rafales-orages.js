/* ================= Météo : le vent, les rafales, les orages, le blizzard, la tempête de sable, les tourbillons ================= */
class Orages {
  ax = new V3(0.3, 1, 0.2).normalize();
  axT = new V3(0.3, 1, 0.2).normalize();
  axC = 60;
  s = 0.6;
  gust = 0;
  gT = 8;
  ev = null;
  evT = 35;
  flash = 0;
  vis = 0;
  th = [];
  lines = [];
  lT = 0;
  n = {};

  /* le vent tourne autour d'un axe qui se promène : partout un souffle tangent à la planète */
  vitesse(p, out) {
    out.crossVectors(this.ax, p);
    const l = out.length();
    if (l < 1e-4) return out.copy(Sphere.capAuHasard(p)).multiplyScalar(0.35);
    return out.multiplyScalar(Math.max(l, 0.35) / l);
  }

  entrer(p, k) {
    const E = this.ev;
    return !!E && E.k === k && E.t > 4 && E.t < E.life - 3 && p.dot(E.p) > Math.cos(E.r);
  }

  commencer() {
    const vc = contemplation.vc,
      L = [];
    L.push(...clSel(clA(vc)));
    if (!L.length) return;
    let k = pick(L);
    if (k === meteo.der) k = pick(L);
    meteo.der = k;
    if (CLE[k]) {
      clPart(k, vc);
      return;
    }
    if (MTOE[k]) {
      mtoPart(k, vc);
      return;
    }
    if (k === 'orage') {
      let st = averses.find(s => s.raining && Planete.altitude(s.p) > 0 && s.p.dot(vc) > Math.cos(0.8));
      if (!st) {
        const q = Sphere.autourDe(vc, 0.35, q => Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.estPolaire(q), 40);
        if (!q) return;
        st = makeStorm(q, { water: 1, life: 120 });
        st.m = 0;
      }
      st.orage = 1;
      if (eauDuMonde.on) eauDuMonde.remplir(st, 1);
      else st.water = 1;
      st.life = Math.max(st.life, st.t + 80);
      this.ev = { k, st, p: st.p, t: 0, life: rnd(50, 75), r: 0.32, bT: 3 };
    } else if (k === 'blizzard') {
      const q =
        vieDesManchots.C && vieDesManchots.C.home.dot(vc) > Math.cos(1.1) && Math.random() < 0.6
          ? vieDesManchots.C.home.clone()
          : Sphere.autourDe(vc, 0.3, q => Planete.altitude(q) > NIVEAU_DES_TERRES, 40) || vc.clone();
      this.ev = { k, p: q.clone(), t: 0, life: rnd(55, 85), r: 0.5 };
    } else if (k === 'sable') {
      const q =
        Sphere.chercherLieu(q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES, 300, vc, 0.6) ||
        Sphere.chercherLieu(q => Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES, 600);
      if (!q) return;
      this.ev = { k, p: q.clone(), t: 0, life: rnd(50, 75), r: 0.4 };
    } else {
      const ok = q =>
        Planete.altitude(q) > NIVEAU_DES_TERRES &&
        !Planete.estPolaire(q) &&
        (Planete.estDesert(q) || climats.aleatoire(q) > 0.4 || ecosysteme.si === 2 || ecosysteme.dry > 0.2 || ecosysteme.si === 1);
      const q = Sphere.chercherLieu(
        q => ok(q) && (Planete.estDesert(q) || ecosysteme.si !== 1 || Planete.bruitDeForet(q) < 0.1),
        200,
        vc,
        0.3
      );
      if (!q) return;
      this.ev = {
        k,
        p: q.clone(),
        t: 0,
        life: rnd(22, 34),
        r: 0.06,
        sand: Planete.estDesert(q) || climats.aleatoire(q) > 0.5,
        h: Sphere.capAuHasard(q)
      };
    }
    contemplation.evenement(k + 'Start', this.ev.p);
    this.n[k] = (this.n[k] || 0) + 1;
  }

  dessiner(rdt, now) {
    wxDom();
    const vc = contemplation.vc,
      E = this.ev,
      cozy = enContemplation();
    let vis = 0;
    if (cozy && E && E.k !== 'tourbillon' && E.k !== 'trombe') {
      const ek = clamp(Math.min(E.t / 7, (E.life - E.t) / 7), 0, 1),
        a = Math.acos(clamp(vc.dot(E.p), -1, 1));
      vis = ek * clamp(1 - (a - E.r * 0.55) / (E.r * 0.9), 0, 1);
      if (E.k === 'neige' || E.k === 'blizzard') vis *= 1 - climats.aleatoire(vc);
    }
    this.vis += (vis - this.vis) * Math.min(1, rdt * 1.5);
    const V = this.vis;
    if (E && V > 0.45) Carnet.inscrire(E.k);
    /* voile */
    const col = !E
      ? ''
      : E.k === 'blizzard'
        ? 'radial-gradient(ellipse at 50% 55%,rgba(240,245,252,.25),rgba(228,236,248,.92))'
        : E.k === 'sable'
          ? 'radial-gradient(ellipse at 50% 55%,rgba(226,170,98,.3),rgba(196,128,60,.9))'
          : E.k === 'orage'
            ? 'radial-gradient(ellipse at 50% 40%,rgba(30,34,58,.2),rgba(14,16,30,.75))'
            : MTOVO[E.k] || '';
    if (col && wxEl.dataset.k !== E.k) {
      wxEl.style.background = col;
      wxEl.dataset.k = E.k;
    }
    wxEl.style.opacity = cozy
      ? (
          V *
          (1 - 0.88 * plongee.k) *
          (E && E.k === 'orage' ? 0.55 : E && E.k === 'blizzard' ? 0.5 : E && MTOE[E.k] ? 0.42 : E && E.k === 'sable' ? 0.45 : 0.6)
        ).toFixed(3)
      : 0;
    this.flash = Math.max(0, this.flash - rdt * 4.5);
    wxFl.style.opacity = cozy ? (this.flash > 0.55 ? this.flash : this.flash * 0.4).toFixed(3) : 0;
    /* neige ou sable qui filent avec le vent */
    const want = cozy && !meteo.on && E && (E.k === 'blizzard' || E.k === 'sable') ? Math.floor(WXN * V * (1 - plongee.k)) : 0,
      sand = E && E.k === 'sable',
      pos = wxPts.geometry.attributes.position.array;
    wxPts.material.color.set(sand ? '#d9a35e' : '#ffffff');
    wxPts.material.size = sand ? 0.06 : 0.1;
    const sp = (sand ? 0.085 : 0.075) * (0.6 + this.s * 0.5),
      rr = 0.32;
    for (let i = 0; i < want; i++) {
      const q = wxP[i];
      if (!q.on || q.p.dot(vc) < Math.cos(rr) || q.h < 0) {
        q.on = 1;
        q.p.copy(Sphere.decaler(vc, Math.sqrt(Math.random()) * rr, Math.random() * TAU, _wv2));
        q.g = Planete.rayonDuSol(q.p);
        q.h = sand ? Math.random() * 0.55 : Math.random() * 1.3;
      }
      this.vitesse(q.p, _wv);
      q.p.addScaledVector(_wv, sp * rdt).normalize();
      if ((i + Math.floor(now * 30)) % 40 === 0) q.g = Planete.rayonDuSol(q.p);
      q.h += (sand ? Math.sin(now * 3 + q.ph) * 0.12 : -0.18 + Math.sin(now * 4 + q.ph) * 0.15) * rdt;
      const r = q.g + q.h + (sand ? 0.01 : 0.02);
      pos[i * 3] = q.p.x * r;
      pos[i * 3 + 1] = q.p.y * r;
      pos[i * 3 + 2] = q.p.z * r;
    }
    for (let i = want; i < WXN; i++) wxP[i].on = 0;
    wxPts.geometry.setDrawRange(0, want);
    wxPts.geometry.attributes.position.needsUpdate = true;
    wxPts.visible = want > 0;
    /* tourbillon de poussière ou de feuilles */
    let wn = 0;
    if (cozy && E && E.k === 'tourbillon' && E.p.dot(vc) > Math.cos(0.6)) {
      const ek = clamp(Math.min(E.t / 4, (E.life - E.t) / 4), 0, 1),
        wp = wxWhirl.geometry.attributes.position.array,
        wc = wxWhirl.geometry.attributes.color.array,
        g0 = Planete.rayonDuSol(E.p);
      const C3 = E.sand
        ? ['#e0b070', '#c99550', '#f0d29a']
        : ecosysteme.si === 2
          ? ['#e0782e', '#c94f2a', '#f2b632']
          : ['#d8c49a', '#a8c46a', '#efe3b8'];
      for (const w of wxW) {
        const hh = w.h * 0.75 * ek;
        w.a += rdt * (7 - w.h * 3.5);
        w.h += rdt * 0.12;
        if (w.h > 1) w.h = 0;
        const rad = (0.012 + hh * 0.09) * (1 + 0.2 * Math.sin(now * 3 + w.ph));
        const q = Sphere.decaler(E.p, rad / R, w.a, _wv2),
          r = g0 + hh + 0.02;
        wp[wn * 3] = q.x * r;
        wp[wn * 3 + 1] = q.y * r;
        wp[wn * 3 + 2] = q.z * r;
        _zc.set(C3[w.c]);
        wc[wn * 3] = _zc.r;
        wc[wn * 3 + 1] = _zc.g;
        wc[wn * 3 + 2] = _zc.b;
        wn++;
      }
      wxWhirl.geometry.attributes.position.needsUpdate = true;
      wxWhirl.geometry.attributes.color.needsUpdate = true;
      if (ek > 0.5 && E.p.dot(vc) > Math.cos(0.3)) Carnet.inscrire('tourbillon');
    }
    wxWhirl.geometry.setDrawRange(0, wn);
    wxWhirl.visible = wn > 0;
    /* filets de vent : de petites lignes blanches qui ondulent et bouclent dans les rafales */
    const L = this.lines,
      wantL = cozy && this.s > 0.8 && !(E && V > 0.5 && E.k !== 'orage') ? Math.min(WXL, Math.floor((this.s - 0.8) * 14)) : 0;
    if (L.length < wantL && Math.random() < rdt * 9) {
      this.vitesse(vc, _wv).normalize();
      _wv2.crossVectors(vc, _wv);
      const p0 = vc.clone().addScaledVector(_wv, -rnd(0, 0.22)).addScaledVector(_wv2, rnd(-0.2, 0.2)).normalize();
      L.push({
        p: p0,
        g: Planete.rayonDuSol(p0),
        h: rnd(0.15, 0.7),
        t: 0,
        life: rnd(2.8, 4.5),
        tr: [],
        loop: Math.random() < 0.35 ? rnd(0.6, 1.6) : 0,
        ph: rnd(0, 9)
      });
    }
    const lp = wxLine.geometry.attributes.position.array;
    let li = 0;
    for (const l of L) {
      l.t += rdt;
      this.vitesse(l.p, _wv);
      l.p.addScaledVector(_wv, (0.03 + this.s * 0.016) * rdt).normalize();
      let hh = l.h + Math.sin(l.t * 2.4 + l.ph) * 0.05;
      if (l.loop && Math.abs(l.t - l.loop) < 0.35) {
        const k = ((l.t - l.loop + 0.35) / 0.7) * TAU;
        hh += (1 - Math.cos(k)) * 0.06;
        l.p.addScaledVector(_wv, -Math.sin(k) * 0.05 * rdt);
      }
      const r = l.g + hh;
      if ((l.tT = (l.tT || 0) - rdt) <= 0) {
        l.tT = 0.08;
        l.tr.unshift(l.p.clone().multiplyScalar(r));
        if (l.tr.length > WXLP) l.tr.length = WXLP;
      }
      const fade = Math.min(1, l.t / 0.5, (l.life - l.t) / 0.6),
        n = Math.max(0, Math.floor((l.tr.length - 1) * fade));
      /* un ruban qui s'affine vers la queue, tourné vers le haut */
      for (let j = 0; j < n; j++) {
        const a = l.tr[j],
          b = l.tr[j + 1],
          wa = 0.03 * Math.sin(Math.PI * Math.min(1, (j + 0.3) / WXLP)) * fade,
          wb = 0.03 * Math.sin(Math.PI * Math.min(1, (j + 1.3) / WXLP)) * fade;
        _wv.subVectors(a, b);
        _wv2.copy(a).normalize().cross(_wv);
        if (_wv2.lengthSq() < 1e-10) continue;
        _wv2.normalize();
        _wv.copy(a).normalize();
        const P = [
          [a, wa, 1],
          [a, wa, -1],
          [b, wb, 1],
          [b, wb, -1]
        ].map(([v, w, sg]) => [
          v.x + (_wv2.x + _wv.x * 0.35) * w * sg,
          v.y + (_wv2.y + _wv.y * 0.35) * w * sg,
          v.z + (_wv2.z + _wv.z * 0.35) * w * sg
        ]);
        for (const k of [0, 1, 2, 2, 1, 3]) {
          lp[li++] = P[k][0];
          lp[li++] = P[k][1];
          lp[li++] = P[k][2];
        }
      }
    }
    this.lines = L.filter(l => l.t < l.life);
    wxLine.geometry.setDrawRange(0, li / 3);
    wxLine.geometry.attributes.position.needsUpdate = true;
    wxLine.visible = li > 0;
    wxLine.material.opacity = clamp((this.s - 0.7) * 0.8, 0.15, 0.55);
    if (li > 0 && this.s > 1.2) Carnet.inscrire('vent');
  }

  contexteVoisin(C, vc) {
    const E = this.ev;
    Object.assign(C, {
      wind: this.s > 1.05,
      orage: !!E && E.k === 'orage' && this.vis > 0.3,
      blizzard: !!E && E.k === 'blizzard' && this.vis > 0.3,
      sable: !!E && E.k === 'sable' && this.vis > 0.3,
      tourbillon: !!E && E.k === 'tourbillon' && E.p.dot(vc) > Math.cos(0.35)
    });
    reveries.contexteProche(C, vc);
    if (C.waves) Carnet.inscrire('waves');
  }

  signaler(L) {
    const E = this.ev;
    if (E && E.t > 5 && E.t < E.life - 8)
      L.push({ k: 'wx_' + E.k, p: E.p, d: E.k === 'tourbillon' ? 14.5 : 17, w: E.k === 'tourbillon' ? 6 : 5 });
    reveries.signaler(L);
  }
}
var orages = new Orages();
const _wv = new V3(),
  _wv2 = new V3();

function wxSim(dt) {
  if ((orages.axC -= dt) <= 0) {
    orages.axC = rnd(70, 140);
    orages.axT = Sphere.lieuAuHasard();
    if (cielDesClimats && cielDesClimats.on) orages.axT.multiplyScalar(0.28).add(cielDesClimats.ax).normalize();
  }
  orages.ax.lerp(orages.axT, Math.min(1, dt * 0.008)).normalize();
  const base = [0.55, 0.4, 0.85, 0.75][ecosysteme.si] + 0.2 * Math.sin(T * 0.013);
  if ((orages.gT -= dt) <= 0) {
    orages.gT = rnd(7, 22) / (0.4 + base);
    orages.gust = rnd(0.35, 1);
    if (orages.gust > 0.8) contemplation.evenement('gust', contemplation.vc);
  }
  orages.gust = Math.max(0, orages.gust - dt * 0.16);
  const E = orages.ev,
    ek = E ? clamp(Math.min(E.t / 7, (E.life - E.t) / 7), 0, 1) : 0,
    add = E
      ? {
          orage: 0.7,
          blizzard: 1.5,
          sable: 1.3,
          tourbillon: 0.2,
          deluge: 0.5,
          averse: 0.3,
          giboulee: 0.45,
          bruine: -0.15,
          neige: -0.35,
          trombe: 0.4
        }[E.k] || 0
      : 0;
  orages.s += (base + orages.gust + ek * add - orages.s) * Math.min(1, dt * 0.7);
  for (const s of averses) if (!s.god) s.p.addScaledVector(orages.vitesse(s.p, _wv), dt * orages.s * 0.004).normalize();
  for (const x of orages.th) x.t -= dt;
  for (const x of orages.th) if (x.t <= 0) Sons.bruit('thunder', x.p);
  orages.th = orages.th.filter(x => x.t > 0);
  if (!E) {
    if ((orages.evT -= dt) <= 0) {
      orages.evT = rnd(55, 120) * (1 - 0.3 * liensDuMonde.centre());
      orages.commencer();
    }
    return;
  }
  E.t += dt;
  if (!E.st) E.p.addScaledVector(orages.vitesse(E.p, _wv), dt * (E.k === 'tourbillon' ? 0.012 : 0.004) * orages.s).normalize();
  if (E.k === 'tourbillon') {
    E.h
      .addScaledVector(Sphere.capAuHasard(E.p), dt * 0.8)
      .addScaledVector(E.p, -E.p.dot(E.h))
      .normalize();
    E.p.addScaledVector(E.h, dt * 0.01).normalize();
    if (Planete.altitude(E.p) < 0) E.t = Math.max(E.t, E.life - 3);
  }
  if (E.k === 'orage') {
    const st = E.st;
    if (!st || st.dead) {
      orages.ev = null;
      return;
    }
    E.p = st.p;
    if (eauDuMonde.on) eauDuMonde.remplir(st, 0.6);
    else st.water = Math.max(st.water, 0.7);
    if (E.t > 4 && E.t < E.life - 4 && (E.bT -= dt) <= 0) {
      E.bT = rnd(2.2, 6.5);
      const q = Sphere.autourDe(st.p, 0.14, Planete.estTerre, 8);
      if (q) {
        meteo.eclair(q);
        const cn = _wv2.copy(camera.position).normalize(),
          a = Math.acos(clamp(q.dot(cn), -1, 1));
        if (a < 0.7) orages.flash = mtoCalme ? 0.15 : 0.5;
        orages.th.push({ t: 0.3 + a * 6, p: q.clone() });
        contemplation.evenement('thunder', q);
        if (a < 0.6) Carnet.inscrire('orage');
        for (const e of contemplation.walkers)
          if (e.kind === 'deer' && e.p.dot(q) > Math.cos(0.1)) {
            e.run = rnd(2, 3.5);
            e.z3 = null;
            e.tg = Sphere.autourDe(e.hc, 0.16, e.ok, 15);
          }
        for (const b of betes.flock)
          if (b.p.dot(q) > Math.cos(0.08) && b.st !== 'flee') {
            b.st = 'idle';
            b.t = 2;
          }
      }
    }
  }
  if (E.t > E.life) {
    contemplation.evenement(E.k + 'End', E.p);
    if (E.st) E.st.orage = E.st.kd = 0;
    orages.ev = null;
  }
}
/* ---- rendu : particules (neige, sable, poussière), filets de vent, voile de couleur, éclairs ---- */
const WXN = SUR_TELEPHONE ? 380 : 800,
  WXL = 14,
  WXLP = 16,
  WXW = 170;
const wxDot = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const wxPts = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(WXN * 3), 3));
  g.setDrawRange(0, 0);
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, map: wxDot, transparent: true, opacity: 0.9, depthWrite: false })
  );
  m.frustumCulled = false;
  scene.add(m);
  return m;
})();
const wxWhirl = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(WXW * 3), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(WXW * 3), 3));
  g.setDrawRange(0, 0);
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({ size: 0.14, map: wxDot, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })
  );
  m.frustumCulled = false;
  scene.add(m);
  return m;
})();
const wxLine = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(WXL * (WXLP - 1) * 18), 3));
  g.setDrawRange(0, 0);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })
  );
  m.frustumCulled = false;
  scene.add(m);
  return m;
})();
const wxP = Array.from({ length: WXN }, () => ({ p: new V3(), h: 0, g: R, on: 0, ph: Math.random() * 9 }));
const wxW = Array.from({ length: WXW }, (_, i) => ({ a: Math.random() * TAU, h: Math.random(), ph: Math.random() * 9, c: i % 3 }));
let wxEl = null,
  wxFl = null;
function wxDom() {
  if (wxEl) return;
  wxEl = document.createElement('div');
  wxEl.id = 'czWx';
  wxFl = document.createElement('div');
  wxFl.id = 'czFlash';
  document.body.append(wxEl, wxFl);
}
