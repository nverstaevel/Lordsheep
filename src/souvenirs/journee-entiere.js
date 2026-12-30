/* ================= v233 : une journée entière =================
   On attend l'aube auprès de quelqu'un, et on ne le quitte plus jusqu'au soir : où il va manger, qui il croise, quand il s'arrête.
   Rien ne s'affiche. Quand il dort, on recule un peu, et le chemin de sa journée s'allume un instant sur le sol. Le reste est dans sa page. */
class JourneeEntiere extends Systeme {
  on = 0;
  st = '';
  id = null;
  k = '';
  t = 0;
  c0 = 0;
  T = [];
  L = [];
  vu = {};
  ph = -1;
  lu = 0;
  pt = 0;
  fi = 0;
  el = 0;
  n = 0;

  constructor() {
    super('JRN');
  }

  recommencer() {
    this.on = 0;
    this.st = '';
    this.T = [];
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play) return;
    const e = this.ent();
    if (
      !e ||
      anneeEntiere.on ||
      guideDiscret.on ||
      (confortDeVue.fol && (!confortDeVue.fol.p || confortDeVue.fol.p !== e.p)) ||
      (!confortDeVue.fol && this.st !== 'fin')
    )
      return this.arreter();
    const el = e.p.dot(directionDuSoleil),
      mo = Horloge.montee(e);
    this.t += dt;
    if (this.st === 'aube') {
      if (this.t > 1.2) {
        const la = el > 0.02 && el < 0.4 && mo > 0;
        if (la || this.t > 110) {
          uaTemps(1);
          this.st = 'jour';
          this.t = 0;
          this.c0 = heureDuMonde - (la ? Math.max(0, el) * 9.5 : 0);
        } else uaTemps(4);
      }
      this.el = el;
      return;
    }
    this.el = el;
    if (this.st !== 'jour') return;
    if ((this.pt -= dt) <= 0) {
      this.pt = 0.25;
      const l = this.T[this.T.length - 1];
      if (this.T.length < jrPas.instanceMatrix.count && (!l || Sphere.distance(l, e.p) > 0.011)) this.T.push(e.p.clone());
    }
    if ((this.lu -= dt) <= 0) {
      this.lu = 0.5;
      const h = this.heure(e);
      if (h !== this.ph) {
        if (this.ph >= 0 && !this.L.some(l => l[0] === this.ph))
          this.L.push([
            this.ph,
            '·',
            [
              'le jour se lève, et rien ne presse',
              'rien de particulier',
              'il fait bon',
              'le temps passe',
              'la lumière baisse',
              'tout est calme'
            ][this.ph]
          ]);
        this.ph = h;
        confortDeVue.zd = JRH[h][1];
      }
      const x = jrFait(e);
      if (x && (x[0] !== 'dort' || h === 5)) {
        const c = h + x[0];
        this.vu[c] = (this.vu[c] || 0) + 1;
        if (
          this.vu[c] === (x[0] === 'fuite' ? 1 : 3) &&
          this.L.filter(l => l[0] === h).length < 3 &&
          !this.L.some(l => l[2] === x[2] && l[0] > h - 2)
        )
          this.L.push([h, x[1], x[2]]);
      }
      const u = (heureDuMonde - this.c0) / DAY;
      if ((h === 5 && (u > 0.62 || this.vu['5dort'] > 14)) || u > 0.95) this.finir(e);
    }
  }

  /* le chemin de la journée : il s'allume du matin vers le soir, et s'éteint pareil */
  dessiner(rdt, now) {
    jrPas.count = 0;
    if (this.st !== 'fin') return;
    this.fi += rdt;
    const t = this.fi,
      N = this.T.length;
    if (t > 15) {
      this.on = 0;
      this.st = '';
      if (confortDeVue.fol) confortDeVue.zd = 13.4;
      return;
    }
    let n = 0;
    for (let i = 0; i < N; i++) {
      const p = this.T[i],
        u = i / N,
        k = Sphere.adoucir(u * 5, u * 5 + 1, t) * (1 - Sphere.adoucir(9 + u * 4, 11 + u * 4, t));
      if (k < 0.02 || p.dot(contemplation.vc) < 0.4) continue;
      Dessin.repereEn(p, directionStable(p), Planete.rayonDuSol(p) + 0.012, 0.7 + 0.5 * k);
      jrPas.setMatrixAt(n, _zM);
      jrPas.setColorAt(n++, _jrK.setRGB(1, 0.86 - 0.2 * u, 0.5 + 0.4 * u).multiplyScalar(k * 0.8));
    }
    jrPas.count = n;
    if (n) {
      jrPas.instanceMatrix.needsUpdate = true;
      if (jrPas.instanceColor) jrPas.instanceColor.needsUpdate = true;
    }
  }

  ent() {
    for (const e of memoireDePlanete.P.values()) if (e.me && e.me.id === this.id && isFinite(e.p.x)) return e;
    return null;
  }

  /* l'heure qu'il est pour lui : 0 à l'aube, 1 au coucher */
  heure(e) {
    const u = (heureDuMonde - this.c0) / DAY;
    if (e.p.dot(directionDuSoleil) < -0.02 && u > 0.2) return 5;
    return u < 0.1 ? 0 : u < 0.2 ? 1 : u < 0.32 ? 2 : u < 0.42 ? 3 : 4;
  }

  aller(id) {
    this.id = id;
    const e = this.ent();
    if (!e) return;
    memoireDePlanete.ouvrir(false);
    memoireDePlanete.aller(id);
    Object.assign(this, { on: 1, st: 'aube', k: e.me.k, t: 0, T: [], L: [], vu: {}, ph: -1, fi: 0, el: e.p.dot(directionDuSoleil) });
    if (enPause) reglerLaVitessepgSim(1);
  }

  arreter() {
    if (!this.on) return;
    if (this.st === 'aube' && speed === 4 && !anneeEntiere.on) uaTemps(1);
    this.on = 0;
    this.st = '';
  }

  ralentir() {
    return this.on && this.st === 'jour' ? 0.5 : 1;
  }

  finir(e) {
    const i = e.me;
    this.st = 'fin';
    this.t = 0;
    this.n++;
    i.jr = { a: memoireDePlanete.m.an, s: ecosysteme.si, L: this.L.slice(0, 12) };
    memoireDePlanete.sale = 1;
    memoireDePlanete.noter('🌅', `Une journée entière avec ${i.n}, de l’aube à la nuit.`, i);
    confortDeVue.zd = 16.6;
    jrVu('jrjour');
  }
}
const journeeEntiere = new JourneeEntiere();
const _jrK = new THREE.Color();
const jrPas = Forme.enNombre(
  new THREE.CircleGeometry(0.021, 9).rotateX(-Math.PI / 2),
  SUR_TELEPHONE ? 150 : 260,
  new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false, ...LUEUR })
);
const JRH = [
  ['Au petit matin', 12.9],
  ['Le matin', 13.9],
  ['Vers midi', 14.6],
  ['L’après-midi', 13.9],
  ['Le soir', 13],
  ['La nuit', 12.7]
];

/* ce qu'il fait, dit en peu de mots, une fois par moment de la journée */
function jrFait(e) {
  const i = e.me,
    f = i.s === 'f',
    c = e.cra || e.cax,
    s = e.st;
  const il = f ? 'elle ' : 'il ';
  if (e.adieu) return null;
  if (e.al > 0 || e.run > 0 || s === 'flee') return ['fuite', '💨', 'une alerte, et tout le monde a couru'];
  if (e.et || (e.z3 && e.z3.on && (e.z3.k === 'drink' || e.z3.k === 'mare'))) return ['eau', '💧', 'un long moment au bord de l’eau'];
  if (e.z3 && e.z3.on)
    return e.z3.k === 'shelter' ? ['pluie', '🌧️', 'à l’abri de la pluie, sous un arbre'] : ['ombre', '🌳', 'une halte à l’ombre'];
  if (c && c.o && c.o.me && c.ph !== 0) return ['o' + c.o.me.id, '🤝', `avec ${c.o.me.n}${c.o.me.k === i.k ? '' : ', ' + meMot(c.o.me)}`];
  if (c && (c.mot || CADIT[c.k])) return ['c' + (c.quoi || c.k), '·', il + (c.mot || CADIT[c.k])];
  if (Horloge.faitNuit(e.p) && (s === 'sleep' || s === 'rest' || (e.rg && e.rg.f > 0.7)))
    return ['dort', '🌙', il + `s’est couché${meE(i)}, et n’a plus bougé`];
  if (s === 'eat' || s === 'graze')
    return ['mange', '🌿', i.k === 'wolf' || i.k === 'fox' ? il + 'a mangé, sans se presser' : 'de l’herbe, encore de l’herbe'];
  return null;
}

/* ce jour-là, le soleil prend son temps */

const jrVu = k => {
  contemplation.evenement(k, contemplation.vc);
  Carnet.remarquer(k, contemplation.vc);
};

const jrHtml = i =>
  i.jr && i.jr.L.length
    ? `<h4 class="bkh">Sa journée avec vous</h4>` +
      [0, 1, 2, 3, 4, 5]
        .map(h => {
          const L = i.jr.L.filter(l => l[0] === h);
          return L.length
            ? `<p><i>${L[0][1] === '·' ? '🌤️' : L[0][1]}</i>${JRH[h][0]}, ${L.map(l => enTexteSur(l[2])).join(' ; puis ')}.</p>`
            : '';
        })
        .join('')
    : '';
$('czvJ').addEventListener('click', () => {
  const id = reconnaissanceAnimaux.id;
  $('czVie').hidden = true;
  journeeEntiere.aller(id);
});
journeeEntiere.brancher();
