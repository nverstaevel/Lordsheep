/* ================= v177 : les forêts qui marchent =================
   Un arbre ne bouge pas ; une forêt, si. D'un côté elle sème, de l'autre ses vieux arbres tombent, et la clairière se remplit d'herbe et de fleurs.
   Les années de pluie elle avance, les années sèches elle recule. La planète s'en souvient d'une visite à l'autre. */
class ForetsEnMarche extends Systeme {
  on = 1;
  st = {};
  pose = 0;
  D = null;
  n = 0;
  u = 0;

  constructor() {
    super('FRT');
  }

  recommencer() {
    this.st = {};
    this.pose = 0;
    this.D = null;
  }

  vivre(dt) {
    if (!this.on || !enContemplation() || !memoireDePlanete.on || !memoireDePlanete.m) return;
    if (!this.pose) {
      this.pose = 1;
      frPose();
    }
    if ((this.u -= dt) > 0) return;
    this.u = 0.5;
    for (const t of arbres)
      if (t.fr_d === 1 && !t.dead && (t.fr_t -= 0.5) <= 0) {
        t.fr_d = 2;
        if (t.fire > 0 || vieDesAbeilles.pris(t) || z7Big(t) || betes.squirrels.some(s => s.tree === t)) {
          t.fr_d = 1;
          t.fr_t = 20;
          continue;
        }
        t.amt = 0;
        t.vig = 0;
        t.fall = 1;
        t.deadT = 0;
        if (cercleDeVie.on) cercleDeVie.poserSurLeTronc(t);
        if (t.p.dot(contemplation.vc) > 0.92) Sons.bruit('crac', t.p);
        this.st.frtombe = (this.st.frtombe || 0) + 1;
        contemplation.evenement('frtombe', t.p);
        Carnet.remarquer('frtombe', t.p);
        for (let i = 0; i < 4; i++) {
          const q = Sphere.autourDe(t.p, 0.024, Planete.convientALHerbe, 6);
          if (q && herbes.length < 78) {
            teintesDeNuit.herbe(q, 0.4);
            herbes[herbes.length - 1].bloom = 70;
          }
        }
      }
    const g = arbres.find(t => t.fr_m && t.sap && !t.fr_v && t.amt > 0.35 && t.p.dot(contemplation.vc) > 0.95);
    if (g) {
      g.fr_v = 1;
      this.st.frseme = (this.st.frseme || 0) + 1;
      contemplation.evenement('frseme', g.p);
      Carnet.remarquer('frseme', g.p);
    }
  }

  /* de quel côté cette forêt-là s'en va : le vent porte les graines, toujours un peu du même côté */
  sens(p, v) {
    if (!this.D) {
      const r = meGraine(((memoireDePlanete.m.seed || 7) * 31) | 0);
      this.D = new V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    }
    return v.copy(this.D).addScaledVector(p, -this.D.dot(p)).normalize();
  }

  annee(silence) {
    const m = memoireDePlanete.m;
    if (!m || !this.on || !enContemplation()) return;
    if (!this.pose) {
      this.pose = 1;
      frPose();
    }
    const F = m.FR || (m.FR = { P: [], R: [], a: 0, r: 0 }),
      c = liensDuMonde.centre(),
      L = frBord(),
      av = L.filter(x => x.k > 0.1).sort((a, b) => b.k + Math.random() - a.k - Math.random()),
      ar = L.filter(x => x.k < -0.1).sort((a, b) => a.k + Math.random() - b.k - Math.random());
    let n = c > 0.4 ? 3 : c < -0.4 ? 1 : 2,
      d = c > 0.4 ? 1 : c < -0.4 ? 3 : 2,
      a = 0,
      r = 0;
    for (const x of av) {
      if (a >= n || arbres.length >= MAXT) break;
      const q = x.t.p.clone().addScaledVector(x.o, rnd(0.036, 0.06)).normalize();
      if (!frBon(q)) continue;
      addRes(arbres, MAXT, q, silence ? 3 : 0.1);
      const t = arbres[arbres.length - 1];
      if (!silence) t.sap = true;
      t.fr_m = 1;
      F.P.push(fr3(q));
      a++;
    }
    for (const x of ar) {
      if (r >= d) break;
      const t = x.t,
        i = F.P.findIndex(p => Sphere.distance(frV(p), t.p) < 0.004);
      if (i >= 0) F.P.splice(i, 1);
      else F.R.push(fr3(t.p));
      souvenirsDeLaForet.plus(t.p);
      r++;
      if (silence) {
        t.dead = true;
        t.deadT = 91;
      } else {
        t.fr_d = 1;
        t.fr_t = rnd(5, 60);
      }
    }
    while (F.P.length > 90) F.P.shift();
    while (F.R.length > 140) F.R.shift();
    F.a += a;
    F.r += r;
    if (silence) arbres = arbres.filter(t => !(t.deadT > 90));
    memoireDePlanete.sale = 1;
    this.n = a;
    if (!silence && m.an % 4 === 0 && F.a + F.r > 5) {
      memoireDePlanete.noter(
        '🌲',
        F.a > F.r + 2
          ? `La forêt a gagné ${F.a - F.r} arbres en quelques années. Elle marche ${frOu()}.`
          : F.r > F.a + 2
            ? `La forêt a perdu ${F.r - F.a} arbres. Il a fait trop sec.`
            : `La forêt s’est déplacée d’un pas, ${frOu()}. Personne ne l’a vue faire.`
      );
      F.a = F.r = 0;
    }
  }
}
const foretsEnMarche = new ForetsEnMarche();
const fr3 = p => [Math.round(p.x * 1e4), Math.round(p.y * 1e4), Math.round(p.z * 1e4)],
  frV = a => new V3(a[0], a[1], a[2]).normalize();
const frBon = q => {
  const h = Planete.altitude(q);
  return (
    h > 0.022 &&
    h < 0.13 &&
    !Planete.estMouille(q, 0.012) &&
    !Planete.estPolaire(q) &&
    !Planete.estDesert(q) &&
    climats.aleatoire(q) < 0.5 &&
    !(relief.on && Planete.estTropRaide(q)) &&
    !arbres.some(o => !o.dead && o.p.dot(q) > Math.cos(0.028)) &&
    Planete.estLibrePourPousser(q)
  );
};

/* les arbres de lisière, et vers où elle regarde */
function frBord() {
  const L = [],
    T = arbres.filter(t => !t.dead && t.amt >= 1.5 && !t.doy && clW1(t) < 0.5 && Planete.altitude(t.p) > 0.02 && !t.fr_d),
    v = new V3(),
    s = new V3();
  for (const t of T) {
    let n = 0;
    v.set(0, 0, 0);
    for (const o of T)
      if (o !== t && o.p.dot(t.p) > 0.9928) {
        n++;
        v.add(o.p).sub(t.p);
      }
    if (n < 2 || n > 7) continue;
    const a = v.length() / n;
    if (a < 0.035) continue;
    v.negate().addScaledVector(t.p, -v.dot(t.p)).normalize();
    L.push({ t, o: v.clone(), k: v.dot(foretsEnMarche.sens(t.p, s)) });
  }
  return L;
}

const frOu = () => {
  foretsEnMarche.sens(contemplation.vc, _clv);
  return Math.abs(_clv.y) > 0.6
    ? _clv.y > 0
      ? 'vers le nord'
      : 'vers le sud'
    : 'vers l’océan'.replace('l’océan', _clv.dot(new V3(0, 1, 0).cross(contemplation.vc)) > 0 ? 'l’est' : 'l’ouest');
};
/* en revenant : la forêt est là où on l'a laissée */
function frPose() {
  const F = memoireDePlanete.m && memoireDePlanete.m.FR;
  if (!F) return;
  for (const a of F.R) {
    const q = frV(a),
      t = Sphere.plusProche(arbres, q, 0.005, t => !t.dead && !t.doy);
    if (t) {
      t.dead = true;
      t.deadT = 91;
    }
  }
  arbres = arbres.filter(t => !(t.deadT > 90));
  for (const a of F.P) {
    const q = frV(a);
    if (arbres.length < MAXT && !arbres.some(t => Sphere.distance(t.p, q) < 0.012)) {
      addRes(arbres, MAXT, q, 3);
      arbres[arbres.length - 1].fr_m = 1;
    }
  }
}

foretsEnMarche.brancher();
