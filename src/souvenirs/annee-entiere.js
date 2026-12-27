/* ================= v86 : une année entière =================
   Une visite guidée : la caméra s'arrête aux plus belles scènes de chaque saison, et entre deux scènes le temps file. */
const UAPAS = 18,
  UASCENE = 17;
class AnneeEntiere {
  on = 0;
  pz = 0;
  st = '';
  t = 0;
  n = 0;
  c0 = 0;
  but = 0;
  si = -1;
  s0 = 0;
  c = null;
  vu = {};
  w = 0;
  liste = [];
  p0 = 0;
  re = 0;
  tt = 0;

  choisir() {
    const K = [],
      vu = k => this.vu[k] || 0,
      note = (c, w) => {
        if (!c || !c.p || !isFinite(c.p.x)) return;
        if (c.mer && this.nm) w *= 0.25 / this.nm;
        w *= promenadeDeLAnnee.poids(c.p);
        const nuit = Horloge.faitNuit(c.p) && !UANUIT.has(c.k);
        K.push([
          ((w * (vu(c.k) ? 0.12 / vu(c.k) : 1) * (nuit ? 0.12 : 1)) / (1 + 0.5 * Sphere.distance(faceAuCiel, c.p))) * rnd(0.75, 1.3),
          c
        ]);
      };
    for (const c of uaSaison()) note(c, this.n % 2 ? 9 : 40);
    const V = contemplation.lookAll();
    for (const o of contemplation.signaler()) {
      if (o.k === 'village' || o.k === 'rain') continue;
      let b = null,
        bd = Math.cos(0.05);
      for (const v of V) {
        const d = v.p.dot(o.p) + (v.k === o.k ? 0.002 : 0);
        if (d > bd) {
          bd = d;
          b = v;
        }
      }
      if (b) note({ k: b.k, p: b.p, o: b.o, z: clamp(o.d, 12.6, 16), t: b.t, mer: o.k === 'recif' || !!o.dv }, 6 + Math.min(24, o.w));
      else if (UAL[o.k]) note({ k: o.k, p: o.p.clone(), z: Math.min(o.d, 22), t: UAL[o.k], libre: 1 }, 9);
    }
    K.sort((a, b) => b[0] - a[0]);
    return K[0] ? K[0][1] : null;
  }

  aller(st) {
    this.st = st;
    this.t = 0;
    if (st === 'recul') {
      Regard.suivre(null);
      uaDit('');
      if (plongee.on) plongee.sortir();
      if (vieNocturne.on) vieNocturne.sortir();
      confortDeVue.zd = 21;
      contemplation.camTg = null;
      this.but = this.c0 + this.n * UAPAS;
      uaTemps(heureDuMonde < this.but ? 4 : 1);
    }
  }

  depart() {
    eauDuMonde.montrer(false);
    Regard.suivre(null);
    Object.assign(this, {
      on: 1,
      pz: 0,
      n: 0,
      c0: heureDuMonde,
      si: -1,
      s0: ecosysteme.si,
      vu: {},
      w: 0,
      nm: 0,
      liste: [],
      p0: uaPages(),
      re: 0,
      tt: 0
    });
    if (enPause) reglerLaVitessepgSim(1);
    $('ua').hidden = false;
    $('uaS').innerHTML = [0, 1, 2, 3].map(i => `<i>${UAS[(this.s0 + i) % 4][0]}</i>`).join('');
    document.body.classList.add('ua');
    this.aller('recul');
    this.barre();
  }

  /* une main sur la planète : la visite attend */
  main() {
    if (!this.on || this.pz) return;
    this.pz = 1;
    uaTemps(1);
    uaDit('');
    this.barre();
  }

  reprendre() {
    this.pz = 0;
    this.n = Math.max(this.n, Math.floor((heureDuMonde - this.c0) / UAPAS));
    if (enPause) reglerLaVitessepgSim(1);
    this.aller('recul');
    this.barre();
  }

  barre() {
    const k = clamp((heureDuMonde - this.c0) / 288, 0, 1);
    $('uaB').style.transform = `scaleX(${k.toFixed(3)})`;
    const j = (ecosysteme.si - this.s0 + 4) % 4,
      L = $('uaS').children;
    for (let i = 0; i < L.length; i++) L[i].classList.toggle('on', k < 0.97 || j ? i === j : i === 3);
    const p = $('uaP'),
      t = this.pz ? '▶ Reprendre' : '⏸ Pause';
    if (p.textContent !== t) p.textContent = t;
  }

  titre(si) {
    this.si = si;
    $('uaT').innerHTML = `<b>${UAS[si][1]}</b><span>${UAS[si][2]}</span>`;
    $('uaT').classList.add('on');
    this.tt = 5;
  }

  finir() {
    const n = this.liste.length,
      p = uaPages() - this.p0;
    uaStop();
    Regard.suivre(null);
    confortDeVue.zd = 24;
    $('uaFt').textContent =
      `${n} scènes, ${p > 1 ? p + ' pages nouvelles dans le carnet' : p ? 'une page nouvelle dans le carnet' : 'et un carnet déjà bien rempli'}.`;
    $('uaFl').innerHTML = [0, 1, 2, 3]
      .map(i => {
        const L = this.liste.filter(x => x[0] === i);
        return L.length
          ? `<li><i>${UAS[i][0]}</i>${L.slice(0, 2)
              .map(x => x[1])
              .join('<br>')}</li>`
          : '';
      })
      .join('');
    $('uaF').hidden = false;
    $('uaR').focus();
  }

  /* chaque image ; rend vrai quand la visite tient la caméra */
  cadrer(rdt) {
    if (!this.on) return false;
    if (this.tt > 0 && (this.tt -= rdt) <= 0) $('uaT').classList.remove('on');
    if (enPause) return true;
    if ((this.bt = (this.bt || 0) - rdt) <= 0) {
      this.bt = 0.5;
      this.barre();
    }
    if (this.pz) return false;
    contemplation.idle = 0;
    if (ecosysteme.si !== this.si) this.titre(ecosysteme.si);
    if (heureDuMonde - this.c0 >= 288) {
      this.finir();
      return true;
    }
    this.t += rdt;
    if (this.st === 'recul') {
      this.tourner(null, rdt);
      if (this.t > 3.5 && (heureDuMonde >= this.but || this.t > 24)) {
        uaTemps(1);
        this.c = this.choisir();
        if (!this.c) {
          this.n++;
          this.aller('recul');
        } else this.aller('va');
      }
    } else if (this.st === 'va') {
      const a = this.tourner(this.c.p, rdt);
      if (a < 0.7) confortDeVue.zd = this.c.z;
      if (a < 0.03 || this.t > 16) {
        const c = this.c;
        this.w = 0;
        this.aller('scene');
        if (c.libre) uaDit(c.t);
        else {
          Regard.suivre(c);
          confortDeVue.zd = c.z;
        }
      }
    } else if (this.st === 'scene') {
      const c = this.c;
      if (c.mer && this.t > 2.5) {
        const q = plongee.eau(c.p);
        c.mer = 0;
        if (q) {
          Regard.suivre(null);
          if (plongee.entrer(15, q)) {
            this.nm++;
            this.noter(c);
            this.aller('mer');
            return true;
          }
        }
      }
      if (!c.libre && !confortDeVue.fol) {
        if (this.t < 6 && this.re < 2) {
          this.re++;
          this.c = this.choisir();
          if (this.c) {
            this.aller('va');
            return true;
          }
        }
        this.suite();
        return true;
      }
      if (c.libre) this.tourner(null, rdt);
      if (this.t > UASCENE) {
        this.noter(c);
        this.suite();
      }
    } else if (this.st === 'mer') {
      if ((!plongee.on && plongee.k <= 0.01) || this.t > 36) this.suite();
    }
    return true;
  }

  noter(c) {
    this.vu[c.k] = (this.vu[c.k] || 0) + 1;
    this.liste.push([ecosysteme.si, confortDeVue.fol ? confortDeVue.fol.t : c.t]);
  }

  suite() {
    this.re = 0;
    this.n = Math.max(this.n + 1, Math.floor((heureDuMonde - this.c0) / UAPAS));
    this.aller('recul');
  }

  /* tourner sans donner le vertige : on accélère et on freine doucement */
  tourner(p, rdt) {
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;

    let a = 0;
    if (p) {
      a = Math.acos(clamp(faceAuCiel.dot(p), -1, 1));
      this.w += (Math.min(0.5, 0.03 + a * 0.9) - this.w) * Math.min(1, rdt * 1.6);
      _ca.crossVectors(faceAuCiel, p);
      if (_ca.lengthSq() < 1e-10) {
        if (a < 1) return a;
        _ca.copy(nordDeLaVue);
      }
    } else {
      this.w += (0.022 - this.w) * Math.min(1, rdt * 1.6);
      _ca.crossVectors(faceAuCiel, nordDeLaVue);
      _ca.crossVectors(faceAuCiel, _ca);
    }
    _cqq.setFromAxisAngle(_ca.normalize(), p ? Math.min(a, rdt * this.w) : rdt * this.w);
    faceAuCiel.applyQuaternion(_cqq).normalize();
    nordDeLaVue.applyQuaternion(_cqq);
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    Regard.relireLesAngles();
    return a;
  }
}
const anneeEntiere = new AnneeEntiere();
const UAS = [
  ['🌱', 'Le printemps', 'Tout recommence'],
  ['☀️', 'L’été', 'Le soleil prend son temps'],
  ['🍂', 'L’automne', 'Chacun fait ses réserves'],
  ['❄️', 'L’hiver', 'Le monde se repose']
];
/* ces endroits n'ont pas de bête à suivre : la caméra s'y pose, et la légende vient d'ici */
const UAL = {
  sunset: 'Le soleil passe derrière la planète',
  aurora: 'Les aurores dansent au-dessus du pôle',
  desert: 'Le désert, sans un bruit',
  rainbow: 'La pluie s’en va, il reste ses couleurs'
};
const UANUIT = new Set([
  'aurora',
  'ff',
  'owl',
  'bat',
  'terrier',
  'etourneau',
  'cepe',
  'verluisant',
  'grandpaon',
  'belledenuit',
  'sphinx',
  'frog',
  'mesange',
  'sunset',
  'recif',
  'brume'
]);
const uaPages = () => BOOK.filter(b => contemplation.book[b[0]]).length;
const uaHiver = () => grandeNuitDHiver.ouvrables().map(D => ({ k: 'terrier', p: D.p, o: D, z: 15.1, t: GND[D.k].t }));
const uaSaison = () => [epVoir, etVoir, otVoir, uaHiver][ecosysteme.si](1);

function uaTemps(v) {
  if (!enPause && speed !== v) {
    reglerLaVitessepgSim(v);
    relireLaBarre();
  }
}
const uaDit = t => {
  $('uaD').textContent = t;
  $('uaD').hidden = !t;
};

function uaStop() {
  if (!anneeEntiere.on) return;
  anneeEntiere.on = 0;
  anneeEntiere.c = null;
  $('ua').hidden = true;
  $('uaT').classList.remove('on');
  uaDit('');
  document.body.classList.remove('ua');
  if (!enPause) reglerLaVitessepgSim(1);
  relireLaBarre();
}

$('czpUa').addEventListener('click', () => {
  ouvrirLaPause(false);
  anneeEntiere.depart();
});
$('uaP').addEventListener('click', () => {
  anneeEntiere.pz || enPause ? anneeEntiere.reprendre() : anneeEntiere.main();
});
$('uaX').addEventListener('click', uaStop);
$('uaR').addEventListener('click', () => {
  $('uaF').hidden = true;
});
$('uaE').addEventListener('click', () => {
  $('uaF').hidden = true;
  anneeEntiere.depart();
});

/* ---------- le menu : les scènes du moment ---------- */
const UASC = ['💞 Les parades du printemps', '🌞 Les grandes chaleurs', '🍂 Le théâtre de l’automne', '❄️ Sous la neige'];
$('czpSc').addEventListener('click', () => {
  $('czPanel').hidden = true;
  reglerLaVitessepgSim(czMenuSpd || 1);
  relireLaBarre();
  [epVoir, etVoir, otVoir, gnVoir][ecosysteme.si]();
});

/* ---------- les vieilles animations reprises ---------- */
/* le hérisson se met vraiment en boule */
const uaBou = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 8), '#6b5040', Forme.placeSimple(0, 0.045, 0, 1.05, 0.9, 1.05)],
    ...Array.from({ length: 44 }, (_, i) => {
      const y = 1 - (1.72 * (i + 0.5)) / 44,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996,
        d = new V3(r * Math.cos(a), y, r * Math.sin(a));
      if (d.z > 0.72 && Math.abs(d.x) < 0.45 && d.y < 0.45) return null;
      const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d));
      m.setPosition(d.x * 0.058, 0.045 + d.y * 0.05, d.z * 0.058);
      return [Forme.cone(0.0085, 0.032, 4), i % 3 ? '#3f2c22' : '#8a6a50', m];
    }).filter(Boolean),
    [Forme.sphere(0.022, 8, 6), '#c9a27c', Forme.placeSimple(0, 0.036, 0.04, 1.1, 0.9, 0.7)],
    [Forme.sphere(0.0065, 6, 5), '#1a1210', Forme.placeSimple(0, 0.031, 0.057)],
    [Forme.sphere(0.008, 5, 4), '#a98262', Forme.placeSimple(0.017, 0.05, 0.043)],
    [Forme.sphere(0.008, 5, 4), '#a98262', Forme.placeSimple(-0.017, 0.05, 0.043)]
  ]),
  4,
  0.006
);

/* la grenouille : elle se tasse, elle bondit, elle s'écrase un peu */
const uaSol = p => (Planete.altitude(p) > 0 ? Planete.rayonDuSol(p) : R - (sousBois.nenupharEn(p) ? -0.012 : 0.015));
