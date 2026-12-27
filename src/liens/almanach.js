/* ================= v156 : les rendez-vous =================
   Une fois par saison, quelque chose de rare. La planète le dit tout bas un peu avant ; on y va ou on n'y va pas ; cela reviendra l'an prochain.
   Au printemps, une nuit, les petites tortues courent à la mer. L'été, au soir, les éphémères dansent leur seul jour. L'automne, les grues passent en criant. L'hiver, le soleil se lève en trois.
   Et certaines nuits, la lune monte rousse, énorme. */
const AMK = {
  tortues: {
    e: '🐢',
    n: 'La course des petites tortues',
    q: 'Au printemps, la nuit, sur une plage',
    si: 0,
    nuit: 1,
    a: 'Cette nuit, sous le sable, quelque chose remue',
    l: 'De toutes petites tortues sortent du sable',
    d: 52
  },
  ephemeres: {
    e: '🪰',
    n: 'Le bal des éphémères',
    q: 'L’été, au soir, près de l’eau',
    si: 1,
    nuit: 2,
    a: 'Ce soir, au bord de l’eau, il y aura un bal',
    l: 'Les éphémères dansent. C’est leur seul soir',
    d: 46
  },
  grues: {
    e: '🕊️',
    n: 'Le passage des grues',
    q: 'L’automne, en plein jour, très haut',
    si: 2,
    nuit: 0,
    a: 'On entend des voix, très loin dans le ciel',
    l: 'Les grues passent. Levez les yeux',
    d: 44
  },
  soleils: {
    e: '🌞',
    n: 'Les trois soleils',
    q: 'L’hiver, par grand froid, au lever du soleil',
    si: 3,
    nuit: 3,
    ciel: 1,
    a: 'L’air est plein de givre. Attendez le soleil',
    l: 'Le soleil n’est plus seul',
    d: 25
  },
  rousse: {
    e: '🌕',
    n: 'La lune rousse',
    q: 'Une nuit de pleine lune, de temps en temps',
    si: -1,
    nuit: 1,
    ciel: 1,
    a: 'Cette nuit, la lune prendra son temps pour monter',
    l: 'La lune est rousse, et toute proche',
    d: 46
  }
};
class Almanach extends Systeme {
  st = 'attend';
  k = '';
  p = null;
  t = 0;
  w = 40;
  fait = {};
  T = [];
  G = null;
  lv = 0;
  b = new V3();
  kk = 0;
  st2 = {};
  h = null;

  constructor() {
    super('ALM');
  }

  recommencer() {
    this.finir();
    this.w = 45;
    this.fait = {};
    this.st2 = {};
    this.lv = 0;
    for (const m of amAll) m.count = 0;
  }

  vivre(dt) {
    if (relief.play) return;
    const o = this;
    o.t += dt;
    if ((o.ts = (o.ts || 0) + dt) > 3) {
      o.ts = 0;
      amS0.copy(amSp);
      amSp.copy(directionDuSoleil);
    }
    if (sousLaTerre.on || histoires.on || chargement.on) return;
    if (o.st === 'attend') {
      if ((o.w -= dt) > 0) return;
      o.w = 4;
      if (rendezVous.st === 'la' || guideDiscret.on || anneeEntiere.on || musique.cur === 'orage') return;
      const an = ecosysteme.year + '.',
        L = Object.keys(AMK).filter(k => {
          const K = AMK[k];
          if (o.fait[an + k]) return false;
          if (k === 'rousse') return ecosysteme.si !== 3 && amPleine();
          return K.si === ecosysteme.si && ecosysteme.f > 0.12 && ecosysteme.f < 0.88;
        });
      if (!L.length) return;
      const k = pick(L),
        p = amLieu(k);
      if (!p) return;
      Object.assign(o, { st: 'annonce', k, p, t: 0, dit: 0, va: 0 });
      o.fait[an + k] = 1;
      contemplation.noteQ.push(AMK[k].a);
      return;
    }
    const K = AMK[o.k];
    if (o.st === 'annonce') {
      if (o.t > 8) amDeb();
      return;
    }
    const u = o.t;
    o.kk = clamp(o.kk + (u < K.d ? dt / 5 : -dt / 5), 0, 1);
    if (o.k === 'tortues') {
      let n = 0;
      for (const t of o.T) {
        if (u < t.d) continue;
        if (!t.k) {
          if (t.p.dot(contemplation.vc) > 0.97) lancerGerbe(0, t.p, ['#f0dca4', '#e2c98a'], 4, 0.5, 1.1, 0.7, 0.02, 3);
        }
        t.k = Math.min(1, t.k + dt * 1.6);
        if (t.mer > 1) {
          n++;
          continue;
        }
        const eau = Planete.altitude(t.p) < -0.0006;
        if (eau) t.mer += dt / 5;
        /* chacune se trompe un peu, puis entend la mer */ t.h.applyAxisAngle(t.p, Math.sin(u * 0.9 + t.ph) * dt * 0.5);
        t.h
          .lerp(o.h, Math.min(1, dt * 0.55))
          .addScaledVector(t.p, -t.h.dot(t.p))
          .normalize();
        const pa = !eau && Math.sin(u * 0.7 + t.ph * 2) > 0.82 ? 0.1 : 1,
          v = t.v * pa * (eau ? 1.5 : 1);
        t.p.addScaledVector(t.h, v * dt).normalize();
        t.pa += dt * 13 * pa;
      }
      if (n === o.T.length && u > 8) {
        this.noterVu('amalamer', o.p);
        this.finir();
        return;
      }
      if (u > 75) this.finir();
      return;
    }
    if (o.k === 'grues') {
      o.G.u = u / K.d;
      if (Math.random() < dt * 0.9 && o.G.u > 0.08 && o.G.u < 0.9) amCri();
      if (o.G.u >= 1) this.finir();
      return;
    }
    if (o.k === 'ephemeres' && u > K.d - 6 && !o.nei) {
      o.nei = 1;
      this.noterVu('amneige', o.p);
    }
    if (u > K.d && o.kk <= 0) this.finir();
  }

  dessiner(rdt, now) {
    for (const m of amAll) m.count = 0;
    const o = this,
      la = o.st === 'la' && true && !relief.play && !(sousLaTerre.k >= 1),
      K = AMK[o.k],
      vc = contemplation.vc;
    {
      const b = $('amB'),
        on =
          o.st !== 'attend' &&
          !o.dit &&
          true &&
          !histoires.on &&
          !(o.st === 'la' && o.t > 24) &&
          !(o.st === 'la' && !K.ciel && o.p.dot(faceAuCiel) > Math.cos(0.05) && positionDeVue.d < 14);
      if (b.hidden === on) {
        b.hidden = !on;
        if (on)
          geRond(
            b,
            K.e,
            {
              tortues: 'Aller sur la plage',
              ephemeres: 'Aller au bord de l’eau',
              grues: 'Lever les yeux',
              soleils: 'Regarder le soleil',
              rousse: 'Regarder la lune'
            }[o.k]
          );
      }
    }
    const ciel = la && K.ciel,
      sol = la && (o.k === 'tortues' || o.k === 'ephemeres'),
      lv = (ciel || sol) && o.va && vieNocturne.on && vieNocturne.k > 0.85 && contemplation.idle > 0.6 ? 0.94 : 0;
    o.lv += (lv - o.lv) * Math.min(1, rdt * 0.8);
    if (o.lv < 0.004) o.lv = 0;
    if (ciel && o.k === 'rousse') {
      const k = o.kk * o.kk * (3 - 2 * o.kk);
      lune.scale.setScalar(1 + 1.15 * k);
      o.ms = 1;
      lune.material.color.lerp(_amO, k * 0.8);
      luHm.material.color.set('#9fb6ff').lerp(_amO, k);
      luHm.scale.multiplyScalar(1 + 0.9 * k);
      o.b.copy(lune.position).sub(camera.position).normalize();
    } else if (o.ms) {
      o.ms = 0;
      lune.scale.setScalar(1);
      luHm.material.color.set('#9fb6ff');
    }
    if (sol) {
      _am1.copy(o.p);
      let n = 1;
      if (o.k === 'tortues')
        for (const t of o.T)
          if (t.k && t.mer < 0.8) {
            _am1.add(t.p);
            n++;
          }
      _am1.normalize().multiplyScalar(R + (o.k === 'tortues' ? 0.08 : 0.5));
      o.b.copy(_am1).sub(camera.position).normalize();
    }
    const so = ciel && o.k === 'soleils' && sunBall.position.dot(vc) > 0;
    amHalo.visible = amS1.visible = amS2.visible = !!so;
    if (so) {
      const k = o.kk * (0.86 + 0.14 * Math.sin(now * 0.8));
      _am1.copy(sunBall.position).sub(camera.position);
      const L = _am1.length();
      _am1.multiplyScalar(1 / L);
      o.b.copy(_am1);
      const D = L * 0.97,
        ra = D * Math.tan(0.27);
      amHalo.position.copy(camera.position).addScaledVector(_am1, D);
      amHalo.scale.set(ra * 2.5, ra * 2.5, 1);
      amHalo.material.opacity = 0.85 * k;
      _am2.crossVectors(_am1, _am3.copy(camera.position).normalize()).normalize();
      const s = ra * 0.98;
      for (const [m, e] of [
        [amS1, 1],
        [amS2, -1]
      ]) {
        m.position.copy(amHalo.position).addScaledVector(_am2, e * s);
        const g = ra * (0.72 + 0.05 * Math.sin(now * 1.3 + e));
        m.scale.set(g * 1.35, g, 1);
        m.material.opacity = 0.95 * k;
      }
      if (Math.random() < rdt * 26 * k)
        contemplation.drift.push({
          n: Sphere.decaler(faceAuCiel, rnd(0, 0.07), rnd(0, TAU), new V3()),
          r: Planete.rayonDuSol(faceAuCiel) + rnd(0.1, 1.2),
          t: 0,
          wind: Sphere.capAuHasard(faceAuCiel).multiplyScalar(0.003),
          ph: rnd(0, 9),
          spin: 5,
          fall: 0.06,
          size: 0.014,
          col: pick(['#ffffff', '#ffe9c0', '#cfe8ff']),
          life: 4
        });
    }
    if (!la) return;
    if (o.k === 'tortues' && o.p.dot(vc) > 0.85) {
      for (const t of o.T) {
        if (o.t < t.d || t.mer > 1) continue;
        const eau = t.mer > 0,
          s = 2.9 * t.s * t.k * (1 - 0.6 * Math.max(0, t.mer - 0.4));
        if (s < 0.02) continue;
        const p = Math.sin(t.pa);
        Dessin.repereEn(
          t.p,
          t.h,
          eau ? R - 0.006 - 0.05 * t.mer : Planete.rayonDuSol(t.p) + 0.002,
          s,
          eau ? 0.1 : -0.06,
          0,
          0.09 * p * (eau ? 0.3 : 1)
        );
        _amA.copy(_zM);
        Dessin.ajouter(amTor, _amA);
        for (const [k, z, f] of [
          [1, 0.013, 0],
          [-1, 0.013, Math.PI],
          [1, -0.012, Math.PI],
          [-1, -0.012, 0]
        ]) {
          Dessin.attacher(
            _amB,
            _amA,
            k * 0.0105,
            0.0055,
            z,
            0,
            (k > 0 ? 0 : Math.PI) + 0.75 * Math.sin(t.pa + f),
            0.25 * Math.sin(t.pa + f + 1)
          );
          Dessin.ajouter(amPat, _amB);
        }
      }
    }
    if (o.k === 'ephemeres' && o.p.dot(vc) > 0.85) {
      const f = clamp((o.t - AMK.ephemeres.d + 7) / 9, 0, 1);
      for (let i = 0; i < AMN.e; i++) {
        const a = i * 2.4,
          r = Math.sqrt((i + 0.5) / AMN.e),
          c = o.kk * 1.15 - ((i % 17) / 17) * 0.15;
        if (c <= 0) continue;
        /* monter en battant, redescendre en parachute */ const T = 2.4 + (i % 7) * 0.23,
          x = (now / T + i * 0.137) % 1,
          y = x < 0.36 ? x / 0.36 : 1 - (x - 0.36) / 0.64,
          hy = (0.12 + 0.6 * ((i * 0.618) % 1)) * (1 - f) + 0.04;
        Sphere.decaler(o.p, 0.002 + 0.03 * r * (1.1 - 0.45 * Math.min(1, hy)), a + 0.3 * Math.sin(now * 0.5 + i), _am1);
        const yy = f >= 1 ? 0 : hy + 0.16 * (y * y * (3 - 2 * y)) * (1 - f);
        Dessin.repereEn(
          _am1,
          offsetDirT(_am1, i + now * 0.2),
          Math.max(R, Planete.rayonDuSol(_am1)) + 0.012 + yy,
          1.5 * Math.min(1, c * 2) * (f > 0.85 ? 0.8 : 1),
          x < 0.36 ? -0.7 : 0.1,
          0,
          f > 0.7 ? 1.3 : 0
        );
        Dessin.ajouter(amEph, _zM, _am0.setRGB(1, 0.92, 0.74).multiplyScalar(Horloge.faitNuit(o.p) ? 0.8 : 1));
      }
    }
    if (o.k === 'grues' && o.G) {
      const G = o.G,
        U = G.u * 1.7;
      for (let i = 0; i < AMN.g; i++) {
        const c = (i + 1) >> 1,
          s = i % 2 ? 1 : -1,
          u = U - c * 0.018 + 0.003 * Math.sin(now * 0.4 + i);
        _am1.copy(G.a).applyAxisAngle(G.ax, u);
        _am2.crossVectors(G.ax, _am1).normalize();
        _am1.addScaledVector(G.ax, s * c * 0.0155 + 0.035 * Math.sin(U * 5) + 0.002 * Math.sin(now * 0.7 + i * 2)).normalize();
        _am2.addScaledVector(_am1, -_am2.dot(_am1)).normalize();
        if (_am1.dot(vc) < 0.55) continue;
        const z = clamp(Math.min(G.u, 1 - G.u) * 9, 0.01, 1);
        Dessin.repereEn(_am1, _am2, R + 2.05 + 0.07 * Math.sin(now * 0.6 + c * 0.5), 2.1 * z);
        _amA.copy(_zM);
        Dessin.ajouter(amGru, _amA);
        const pl = Math.sin(now * 0.35 + c * 0.35) > 0.55 ? 0.12 : 1,
          f = 0.55 * pl * Math.sin(now * 5.2 - c * 0.55);
        for (const k of [1, -1]) {
          Dessin.attacher(_amB, _amA, k * 0.014, 0.012, 0.006, 0, k > 0 ? 0 : Math.PI, f + 0.06);
          Dessin.ajouter(amAil, _amB);
        }
      }
    }
    for (const m of amAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (this.st !== 'la') return;
    const K = AMK[this.k];
    if (!K.ciel && this.k !== 'grues')
      L.push({
        k: this.k,
        p: this.k === 'tortues' ? (this.T.find(t => t.k && !t.mer) || this).p : this.p,
        t: this.k === 'tortues' ? 'Toute petite, elle connaît déjà la direction' : 'Un seul soir, et il se passe à danser'
      });
  }

  signaler(L) {
    if (this.st !== 'la') return;
    const K = AMK[this.k];
    if (!K.ciel) L.push({ k: this.k, p: this.p, d: this.k === 'grues' ? 19 : 12.6, w: 40 });
  }

  noterVu(k, p) {
    this.st2[k] = (this.st2[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  finir() {
    this.st = 'attend';
    this.w = 22;
    this.T = [];
    this.G = null;
    this.kk = 0;
    this.nei = 0;
    this.va = 0;
    $('amB').hidden = true;
  }

  /* lever les yeux : vers le soleil ou vers la lune, tant qu'on ne touche à rien */
  niveau() {
    return this.lv;
  }
}
const almanach = new Almanach();
const AMN = SUR_TELEPHONE ? { t: 26, e: 110, g: 19 } : { t: 44, e: 240, g: 29 },
  _am1 = new V3(),
  _am2 = new V3(),
  _am3 = new V3(),
  _amA = new THREE.Matrix4(),
  _amB = new THREE.Matrix4();

document.body.insertAdjacentHTML(
  'beforeend',
  '<button id="amB" class="czb" hidden></button><div id="amC" class="czov" hidden><div class="czcard" role="dialog" aria-labelledby="amCT"><div class="head"><h2 id="amCT">L’almanach</h2><button class="czb" id="amX">Fermer</button></div><p class="czsmall" id="amCN"></p><div id="amCL"></div></div></div>'
);
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#amB{position:fixed;left:50%;transform:translateX(-50%);bottom:max(150px,calc(env(safe-area-inset-bottom) + 140px));z-index:28;max-width:92vw;animation:amIn 1.4s ease both;transition:opacity .9s}#amB[hidden]{display:none}body.his #amB,body.ouv #amB,body.ut #amB,body.ua #amB{display:none}@keyframes amIn{from{opacity:0}to{opacity:1}}#amCL p{margin:.5em 0;line-height:1.45}#amCL p b{display:block}#amCL p span{opacity:.75}@media (max-height:480px){#amB{bottom:max(96px,calc(env(safe-area-inset-bottom) + 90px))}}</style>'
);
/* ---------- les acteurs ---------- */
const amTor = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 9, 6), '#4d6a4a', Forme.place(0, 0.008, 0, 0.026, 0.017, 0.032)],
      [Forme.sphere(0.5, 8, 5), '#7d9a62', Forme.place(0, 0.0125, 0, 0.018, 0.012, 0.023)],
      [Forme.sphere(0.0062, 7, 5), '#5f7d56', Forme.place(0, 0.0085, 0.0195)],
      [Forme.sphere(0.0014, 5, 4), '#17151a', Forme.place(0.0042, 0.0105, 0.0232)],
      [Forme.sphere(0.0014, 5, 4), '#17151a', Forme.place(-0.0042, 0.0105, 0.0232)]
    ]),
    AMN.t,
    0.0018
  ),
  amPat = Forme.enNombre(
    Forme.assembler([[Forme.boite(0.018, 0.0024, 0.0075), '#4a6648', Forme.place(0.009, 0, 0, 1, 1, 1, 0, 0.35)]]),
    AMN.t * 4
  );
const amEph = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.0014, 0.0007, 0.024, 4), '#c9b27a', Forme.place(0, 0, -0.006, 1, 1, 1, 1.35)],
    [Forme.sphere(0.0024, 5, 4), '#8a6a3a', Forme.place(0, 0.001, 0.006)],
    [new THREE.CircleGeometry(0.011, 6), '#fff6d8', Forme.place(0.0035, 0.011, 0, 0.7, 1.25, 1, 0, Math.PI / 2, 0)],
    [new THREE.CircleGeometry(0.011, 6), '#fff6d8', Forme.place(-0.0035, 0.011, 0, 0.7, 1.25, 1, 0, -Math.PI / 2, 0)],
    [Forme.boite(0.0006, 0.0006, 0.022), '#c9b27a', Forme.place(0.002, 0.002, -0.028, 1, 1, 1, 0.2, 0.15)],
    [Forme.boite(0.0006, 0.0006, 0.022), '#c9b27a', Forme.place(-0.002, 0.002, -0.028, 1, 1, 1, 0.2, -0.15)]
  ]),
  AMN.e,
  new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
);
const amGru = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 9, 6), '#cdd2da', Forme.place(0, 0, 0, 0.042, 0.038, 0.115)],
      [Forme.sphere(0.5, 8, 5), '#4a4e5a', Forme.place(0, 0.004, -0.056, 0.036, 0.022, 0.05)],
      [Forme.cylindre(0.0065, 0.009, 0.09, 6), '#5b606c', Forme.place(0, 0.004, 0.09, 1, 1, 1, Math.PI / 2 - 0.06)],
      [Forme.sphere(0.0105, 7, 5), '#f4f4f2', Forme.place(0, 0.006, 0.138)],
      [Forme.sphere(0.0062, 6, 4), '#d8433a', Forme.place(0, 0.0135, 0.138, 1, 0.5, 1.1)],
      [Forme.cone(0.004, 0.034, 5), '#6a5f4c', Forme.place(0, 0.005, 0.162, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.0028, 0.002, 0.1, 4), '#3a3a42', Forme.place(0.007, -0.004, -0.095, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.0028, 0.002, 0.1, 4), '#3a3a42', Forme.place(-0.007, -0.004, -0.095, 1, 1, 1, Math.PI / 2)]
    ]),
    AMN.g,
    0.004
  ),
  amAil = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(1, 9, 5), '#cdd2da', Forme.place(0.05, 0, 0.002, 0.056, 0.0036, 0.023)],
      [Forme.sphere(1, 8, 5), '#aab1bc', Forme.place(0.108, 0.001, 0, 0.038, 0.003, 0.0165)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(1, 5, 4),
        '#2c2e38',
        Forme.place(0.146 - 0.002 * i, 0.001, 0.011 - 0.0085 * i, 0.021, 0.0022, 0.0036, 0, 0.16 * i - 0.14)
      ]),
      [Forme.sphere(1, 7, 4), '#3b3e49', Forme.place(0.06, -0.0006, -0.017, 0.044, 0.0022, 0.0095)]
    ]),
    AMN.g * 2
  );
/* le halo de glace : un anneau, deux soleils de côté */
const amHaT = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(128, 128, 86, 128, 128, 126);
  g.addColorStop(0, 'rgba(255,120,80,0)');
  g.addColorStop(0.12, 'rgba(255,150,110,.75)');
  g.addColorStop(0.3, 'rgba(255,238,190,.7)');
  g.addColorStop(0.52, 'rgba(205,232,255,.36)');
  g.addColorStop(1, 'rgba(210,232,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const amHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: amHaT, transparent: true, opacity: 0, depthWrite: false, ...LUEUR })),
  amS1 = glowSprite('#ffe2b0'),
  amS2 = glowSprite('#ffe2b0');
amHalo.visible = false;
scene.add(amHalo);
for (const s of [amS1, amS2]) {
  if (!s.parent) scene.add(s);
  s.visible = false;
}
const amAll = [amTor, amPat, amEph, amGru, amAil];
/* ---------- quand, et où ---------- */
/* le soir n'est pas le matin : on regarde si le soleil monte ou descend */
const amS0 = new V3(),
  amSp = new V3(),
  amHeure = (K, q) => {
    const e = q.dot(directionDuSoleil),
      m = e > q.dot(amS0);
    return K.nuit === 1
      ? e < -0.12 && (!m || e < -0.75)
      : K.nuit === 2
        ? !m && e > 0.08 && e < 0.4
        : K.nuit === 3
          ? m && e > -0.36 && e < -0.1
          : e > (m ? 0.2 : 0.6);
  };
function amMer(q) {
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628;
    if (
      Planete.altitude(Sphere.decaler(q, 0.034, a, _am1)) < -0.004 &&
      Planete.altitude(Sphere.decaler(q, 0.075, a, _am1)) < -0.012 &&
      Planete.altitude(Sphere.decaler(q, 0.13, a, _am1)) < -0.012
    ) {
      _am1.copy(Sphere.decaler(q, 0.05, a, _am2));
      return _am1.addScaledVector(q, -_am1.dot(q)).normalize().clone();
    }
  }
  return null;
}
function amLieu(k) {
  const K = AMK[k],
    vc = contemplation.vc;
  if (K.ciel)
    return (
      k === 'rousse'
        ? vc.dot(directionDuSoleil) < -0.02 && vc.dot(directionDuSoleil) > -0.5 && vc.dot(directionDuSoleil) < vc.dot(amS0)
        : amHeure(K, vc)
    )
      ? vc.clone()
      : null;
  if (k === 'grues') return amHeure(K, vc) && !Planete.estPolaire(vc) ? vc.clone() : null;
  let h = null;
  const ok = q =>
    amHeure(K, q) &&
    !Planete.estPolaire(q) &&
    !Planete.estGelee(q) &&
    (k === 'tortues'
      ? Planete.altitude(q) > NIVEAU_DES_TERRES * 0.8 &&
        Planete.altitude(q) < 0.016 &&
        Math.abs(q.y) < 0.7 &&
        !Sphere.plusProche(arbres, q, 0.05, t => !t.dead) &&
        !Sphere.plusProche(rochers, q, 0.03, () => 1) &&
        !!(h = amMer(q))
      : Planete.altitude(q) < -0.003 &&
        Planete.altitude(q) > -0.03 &&
        [0, 1, 2, 3, 4, 5].some(i => Planete.altitude(Sphere.decaler(q, 0.03, i * 1.05, _am1)) > NIVEAU_DES_TERRES));
  for (const r of [0.25, 0.5, 0.9, 1.4])
    for (let i = 0; i < 90; i++) {
      const q = Sphere.decaler(vc, r * Math.sqrt(Math.random()), rnd(0, TAU), new V3());
      if (ok(q)) {
        almanach.h = h || Sphere.capAuHasard(q);
        return q;
      }
    }
  return null;
}
function amDeb() {
  const o = almanach,
    k = o.k,
    p = o.p;
  o.st = 'la';
  o.t = 0;
  o.kk = 0;
  const m = memoireDePlanete.m;
  if (m) {
    m.alm = m.alm || {};
    m.alm[k] = (m.alm[k] || 0) + 1;
    memoireDePlanete.sale = 1;
    memoireDePlanete.noter(AMK[k].e, AMK[k].l + '.');
  }
  if (!calmeDesMots.peu) contemplation.noteQ.unshift(AMK[k].l);
  if (k === 'tortues') {
    const x = _am3.crossVectors(p, o.h).normalize().clone();
    o.T = Array.from({ length: AMN.t }, (_, i) => ({
      i,
      d: 2 + (i * 20) / AMN.t + rnd(0, 3),
      p: p.clone().addScaledVector(x, rnd(-0.006, 0.006)).addScaledVector(o.h, rnd(-0.004, 0.004)).normalize(),
      h: o.h.clone().applyAxisAngle(p, rnd(-0.5, 0.5)),
      k: 0,
      v: rnd(0.0034, 0.0054),
      ph: rnd(0, 9),
      s: rnd(0.9, 1.15),
      pa: 0,
      mer: 0
    }));
  }
  if (k === 'grues') {
    const h = Sphere.capAuHasard(p),
      a = p.clone().multiplyScalar(Math.cos(0.85)).addScaledVector(h, -Math.sin(0.85)).normalize();
    o.G = { ax: new V3().crossVectors(p, h).normalize(), a, u: 0 };
  }
  almanach.noterVu('am' + k, p);
}
function amVa() {
  const o = almanach,
    K = AMK[o.k];
  if (!K || !o.p || o.st === 'attend') return;
  $('amB').hidden = true;
  o.dit = 1;
  contemplation.idle = 0;
  if (confortDeVue.fol) Regard.suivre(null);
  if (plongee.on) plongee.sortir();
  if (K.ciel) {
    o.va = 1;
    faceAuCiel.copy(contemplation.vc);
    const b = o.k === 'rousse' ? lune.position : sunBall.position;
    _am1.copy(b).normalize().addScaledVector(faceAuCiel, -faceAuCiel.dot(_am1)).normalize();
    let q = faceAuCiel;
    if (!estSurTerreOuGlace(faceAuCiel) || Planete.altitude(faceAuCiel) < NIVEAU_DES_TERRES)
      q =
        Sphere.autourDe(
          faceAuCiel,
          0.25,
          z => estSurTerreOuGlace(z) && Planete.altitude(z) > NIVEAU_DES_TERRES && !Sphere.plusProche(arbres, z, 0.04, t => !t.dead),
          200
        ) || null;
    if (q) {
      if (_am1.lengthSq() > 0.5) {
        nordDeLaVue.copy(_am1).addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
        Regard.relireLesAngles();
      }
      vieNocturne.entrer(0, q.clone());
    }
    return;
  }
  if (o.k !== 'grues') {
    /* au ras du sable, tourné vers eux */ const D = o.k === 'tortues' ? [0.05, 0.06, 0.07] : [0.1, 0.12, 0.085];
    let q = null;
    for (const d of D)
      for (let i = 0; i < 14 && !q; i++) {
        const z = Sphere.decaler(o.p, d, i * 0.449 * (i % 2 ? 1 : -1) + rnd(0, 0.3), new V3());
        if (
          estSurTerreOuGlace(z) &&
          Planete.altitude(z) > NIVEAU_DES_TERRES &&
          Planete.altitude(z) < 0.035 &&
          Planete.altitude(Sphere.decaler(z, 0.03, 0, _am2)) < 0.045 &&
          Planete.altitude(Sphere.decaler(z, 0.03, 2.1, _am2)) < 0.045 &&
          Planete.altitude(Sphere.decaler(z, 0.03, 4.2, _am2)) < 0.045 &&
          (o.k !== 'tortues' || _am1.copy(z).sub(o.p).dot(o.h) < 0.02) &&
          !Sphere.plusProche(arbres, z, 0.035, t => !t.dead) &&
          !Sphere.plusProche(rochers, z, 0.03, () => 1)
        )
          q = z;
      }
    if (q) {
      faceAuCiel.copy(q);
      nordDeLaVue.copy(o.p).addScaledVector(faceAuCiel, -faceAuCiel.dot(o.p)).normalize();
      Regard.relireLesAngles();
      positionDeVue.tth = null;
      if (vieNocturne.entrer(0, q.clone())) {
        o.va = 1;
        return;
      }
    }
  }
  Regard.viser(o.p);
  confortDeVue.zd = o.k === 'grues' ? 19 : 12;
}

const amPleine = () => {
  const ph = (((heureDuMonde / 90 / 8) % 1) + 1) % 1;
  return Math.min(ph, 1 - ph) < 0.19;
};
function amCri() {
  if (!sortieAudio || !sortieAudio.ctx || sortieAudio.ctx.state !== 'running' || enPause) return;
  const F = sortieAudio.czF || sortieAudio.amb,
    t = sortieAudio.ctx.currentTime + 0.03;
  if (!F) return;
  for (let i = 0; i < 2; i++) {
    const f = rnd(560, 700);
    tone('sawtooth', f, f * 1.12, t + i * 0.24, 0.2, 0.011, F, { lp: 1500, bp: 1, q: 2.2, vib: 28, vd: 26, a: 0.02 });
  }
}

const _amO = new THREE.Color('#ff9a4a'),
  _am0 = new THREE.Color();
/* ---------- l'almanach ---------- */
function ouvrirLAlmanach(on) {
  $('amC').hidden = !on;
  if (!on) return;
  const m = memoireDePlanete.m,
    V = (m && m.alm) || {},
    N = ['ce printemps', 'cet été', 'cet automne', 'cet hiver'];
  $('amCN').textContent = 'Quelques rendez-vous, une fois par saison. Si on en manque un, il reviendra l’an prochain.';
  const L = $('amCL');
  L.innerHTML = '';
  for (const k in AMK) {
    const K = AMK[k],
      p = document.createElement('p'),
      b = document.createElement('b'),
      s = document.createElement('span'),
      f = almanach.fait[ecosysteme.year + '.' + k];
    b.textContent = `${K.e} ${V[k] ? K.n : 'Un rendez-vous à venir'}`;
    s.textContent =
      K.q +
      '. ' +
      (V[k]
        ? V[k] === 1
          ? 'Venu une fois.'
          : `Venu ${V[k]} fois.`
        : K.si >= 0 && !f
          ? K.si >= ecosysteme.si
            ? `Sans doute ${N[K.si]}.`
            : 'L’an prochain.'
          : '');
    p.append(b, s);
    L.appendChild(p);
  }
  $('amX').focus();
}
$('amB').addEventListener('click', amVa);
$('amX').addEventListener('click', () => ouvrirLAlmanach(false));
$('amC').addEventListener('click', e => {
  if (e.target === $('amC')) ouvrirLAlmanach(false);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('amC').hidden) ouvrirLAlmanach(false);
});
$('czpJou').insertAdjacentHTML('afterend', '<button id="czpAlm">🗓️ L’almanach</button>');
$('czpAlm').addEventListener('click', () => {
  ouvrirLaPause(false);
  ouvrirLAlmanach(true);
});
almanach.brancher();
