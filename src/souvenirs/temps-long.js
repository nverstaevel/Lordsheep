/* ================= v117 : le temps long =================
   Les années laissent des traces qui restent : des arbres deviennent de vieux arbres, la lisière avance ou recule, la rivière déplace ses boucles. Et le même endroit, photographié chaque année, le montre. */
class TempsLong extends Systeme {
  on = 0;
  ap = 0;
  t = 0;
  G = [];
  an = 0;
  ph = 0;
  al = null;
  lu = 0;
  seed = 0;

  constructor() {
    super('TLG');
  }

  recommencer() {
    this.on = this.ap = 0;
    this.t = 0;
    this.G = [];
    this.al = null;
    this.lu = 0;
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play || !vieDesPlantes.on || !liensDuMonde.ap) return;
    if (!this.ap) {
      this.appliquer();
      return;
    }
    if (memoireDePlanete.m.an !== this.an) this.passerAnnee();
    if (!this.lu && (this.t += dt) > 4) tlLit();
  }

  raconter(L) {
    if (!this.on) return;
    for (const t of arbres)
      if (t.doy && !t.dead && t.amt >= 1)
        L.push({
          k: 'doyen',
          p: t.p,
          o: t,
          t: `${t.doy.n}, ${tlAge(t.doy)} ans. ${tlAge(t.doy) > 350 ? `${tlFem(t.doy.n) ? 'Elle' : 'Il'} était là avant les boucles de la rivière` : tlAge(t.doy) > 200 ? 'Des générations d’écureuils y sont nées' : `Encore bien des hivers devant ${tlFem(t.doy.n) ? 'elle' : 'lui'}`}`
        });
  }

  toucher() {
    return false;
  }

  signaler(L) {
    if (!this.on) return;
    for (const t of arbres) if (t.doy && !t.dead && t.amt >= 1) L.push({ k: 'doyen', p: t.p, d: 14.2, w: 1.6 });
  }

  /* au premier souffle : on remet la planète à son âge */
  appliquer() {
    const m = memoireDePlanete.m;
    this.ap = 1;
    this.on = 1;
    this.an = m.an;
    this.seed = m.seed;
    let T = m.T;
    if (!T || !Array.isArray(T.R)) {
      T = m.T = { an: m.an, P: [], X: [], R: [] };
      memoireDePlanete.sale = 1;
    }
    this.G = arbres.filter(t => !t.sap && !t.jeu && !t.dead).map(t => ({ t, a: enTroisNombres(t.p) }));
    if (!T.c) {
      const c = this.coin();
      if (c) T.c = enTroisNombres(c);
    }
    for (let k = T.an; k < m.an; k++) this.ansDeForet(T, k + 1);
    T.an = m.an;
    for (const x of T.X) {
      const q = depuisTroisNombres(x),
        i = arbres.findIndex(t => Sphere.distance(t.p, q) < 0.004);
      if (i >= 0) arbres.splice(i, 1);
    }
    this.G = this.G.filter(g => arbres.includes(g.t));
    for (const x of T.P) {
      const q = depuisTroisNombres(x),
        a = m.an - x[3];
      if (arbres.length >= MAXT - 14 || !tlSol(q)) continue;
      ajouterRessource(arbres, MAXT, q, clamp(0.7 + a * 0.55, 0.7, 3));
      const t = arbres[arbres.length - 1];
      t.sap = t.amt < 1;
      t.jeu = 1;
      t.age = Math.max(0.7, a * 0.33);
      t.gard = 1;
    }
    for (const r of T.R.slice()) {
      const q = depuisTroisNombres(r.p);
      let t = Sphere.plusProche(arbres, q, 0.006, t => !t.dead);
      if (!t) {
        if (!tlSol(q)) {
          T.R.splice(T.R.indexOf(r), 1);
          continue;
        }
        ajouterRessource(arbres, MAXT, q, 3);
        t = arbres[arbres.length - 1];
      }
      t.doy = r;
      t.s0 = 1;
      t.amt = 3;
      t.sap = false;
    }
    for (let k = 0; T.R.length < 3 && k < 60; k++) {
      const t = pick(arbres);
      if (
        t.sap ||
        t.amt < 2 ||
        t.jeu ||
        Planete.estPolaire(t.p) ||
        Planete.estDesert(t.p) ||
        T.R.some(r => Sphere.distance(depuisTroisNombres(r.p), t.p) < 0.5)
      )
        continue;
      tlDoyen(T, t, Math.round(rnd(90, 420)));
    }
    tlTailles(1);
    this.riviere(m.an);
  }

  /* l'endroit que la planète regarde vieillir : une lisière de plaine, des arbres, une rivière, pas de montagne */
  coin() {
    let b = null,
      bs = -9;
    for (let k = 0; k < 90; k++) {
      const g = pick(this.G);
      if (!g) break;
      const c = Sphere.autourDe(g.t.p, 0.12, tlSol, 6);
      if (!c || Math.abs(c.y) > 0.8 || Planete.altitude(c) > 0.08) continue;
      let n = 0,
        e = 0;
      for (const o of this.G) {
        const d = Sphere.distance(o.t.p, c);
        if (d < 0.26) n++;
      }
      for (const o of ruisseaux.P) if (!o.lac && o.w0 > 0.05 && Planete.altitude(o.p) < 0.08 && Sphere.distance(o.p, c) < 0.16) e++;
      const m = relief.on ? Math.min(3, ...relief.L.map(m => Sphere.distance(m.c, c))) : 3;
      const s = Math.min(n, 11) * 0.5 + Math.min(e, 10) * 0.35 - (m < 0.62 ? (0.62 - m) * 14 : 0) + Math.random();
      if (s > bs) {
        bs = s;
        b = c;
      }
    }
    return b;
  }

  /* une année de forêt : ce qui a poussé reste, ce qui est tombé ne revient pas */
  ansDeForet(T, an) {
    const c = equilibreDuMonde() || { c: 0, J: 6 },
      n = clamp(Math.round((c.J || 6) / 4 + c.c * 2 + rnd(-1, 1)), 0, 5);
    for (let i = 0; i < n && T.P.length < 34; i++) {
      const Z = Math.random() < 0.45 ? this.G.filter(g => tlPres(T, g.t.p, 0.3)) : this.G,
        s = pick(Z.length ? Z : this.G),
        q =
          s &&
          Sphere.autourDe(
            s.t.p,
            0.1,
            q => tlSol(q) && Sphere.distance(q, s.t.p) > 0.035 && !T.P.some(p => Sphere.distance(depuisTroisNombres(p), q) < 0.03),
            14
          );
      if (q) T.P.push([...enTroisNombres(q), an]);
    }
    if (Math.random() < 0.6 && T.X.length < 40) {
      const pr = Math.random() < 0.25,
        g = pick(
          this.G.filter(
            g =>
              (!pr || tlPres(T, g.t.p, 0.26)) &&
              !T.X.includes(g.a) &&
              !T.R.some(r => Sphere.distance(depuisTroisNombres(r.p), g.t.p) < 0.004)
          )
        );
      if (g) T.X.push(g.a);
    }
    if (T.P.length > 28 && Math.random() < 0.5) T.P.splice(Math.floor(Math.random() * 6), 1);
    for (const r of T.R.slice())
      if (Math.random() < (an - r.y > 480 ? 0.06 : 0.006)) {
        T.R.splice(T.R.indexOf(r), 1);
        T.X.push(r.p);
        memoireDePlanete.noter(
          '🌳',
          `${r.n} est tombé${tlFem(r.n) ? 'e' : ''} une nuit de vent. ${tlFem(r.n) ? 'Elle' : 'Il'} avait ${an - r.y} ans.`
        );
      }
  }

  /* une année vécue ici */
  passerAnnee() {
    const m = memoireDePlanete.m,
      T = tlT();
    if (!T) return;
    T.an = m.an;
    this.an = m.an;
    for (const t of arbres)
      if (t.jeu && !t.gard && !t.dead && t.amt >= 1.2 && (t.age || 0) > 0.3) {
        t.gard = 1;
        T.P.push([...enTroisNombres(t.p), m.an - 1]);
      }
    T.P = T.P.filter(p => {
      const q = depuisTroisNombres(p);
      return arbres.some(t => !t.dead && t.amt > 0 && Sphere.distance(t.p, q) < 0.004);
    }).slice(-36);
    for (const g of this.G)
      if (!g.x && (g.t.dead || g.t.amt <= 0 || !arbres.includes(g.t))) {
        g.x = 1;
        if (g.t.doy) {
          const r = g.t.doy;
          T.R = T.R.filter(o => o !== r);
          memoireDePlanete.noter(
            '🌳',
            `${r.n} est tombé${tlFem(r.n) ? 'e' : ''}. ${tlFem(r.n) ? 'Elle' : 'Il'} avait ${tlAge(r)} ans. La lumière revient à cet endroit.`
          );
          g.t.doy = null;
        }
        T.X.push(g.a);
      }
    if (T.X.length > 44) T.X.splice(0, T.X.length - 44);
    for (const t of arbres)
      if (t.doy) {
        const a = tlAge(t.doy);
        if (a % 100 === 0) {
          memoireDePlanete.noter('🌳', `${t.doy.n} a ${a} ans.`);
          if (contemplation.noteQ.length < 3) contemplation.noteQ.push(`🌳 ${t.doy.n} a ${a} ans`);
        }
      }
    if (T.R.length < 3) {
      const t = pick(
        arbres.filter(
          t =>
            !t.sap &&
            !t.jeu &&
            t.amt > 2.4 &&
            !t.doy &&
            !Planete.estDesert(t.p) &&
            !T.R.some(r => Sphere.distance(depuisTroisNombres(r.p), t.p) < 0.4)
        )
      );
      if (t) {
        const r = tlDoyen(T, t, Math.round(rnd(70, 140)));
        if (r) memoireDePlanete.noter('🌳', `On remarque un arbre qu’on ne remarquait pas : ${r.n}, ${tlAge(r)} ans.`);
      }
    }
    tlTailles();
    this.riviere(m.an);
    memoireDePlanete.sale = 1;
  }

  /* la rivière : en plaine, chaque boucle glisse un peu vers l'aval et s'élargit, année après année */
  riviere(an) {
    if (!ruisseaux.on || !ruisseaux.P.length) return;
    const A = Math.min(an - 1, 140);
    for (const [ri, r] of ruisseaux.R.entries()) {
      const P = r.P,
        n = P.length - 1;
      if (!r.tl)
        r.tl = P.map((o, i) => ({
          p: o.p.clone(),
          n: o.n.clone(),
          k: o.lac || i < 4 ? 0 : Math.min(1, Math.min(i, n - i) / 9) * clamp((0.09 - Planete.altitude(o.p)) / 0.06, 0, 1)
        }));
      const ph = r.tph ?? (r.tph = (ri * 2.399 + (this.seed % 97)) % TAU),
        am = 0.0062 * (1 - Math.exp(-A / 26));
      for (let i = 0; i <= n; i++) {
        const o = P[i],
          b = r.tl[i];
        if (!b.k) continue;
        const x = o.u / R,
          d = am * b.k * Math.sin(x * 44 + ph - A * 0.11);
        o.p.copy(b.p).addScaledVector(b.n, d).normalize();
      }
      for (let i = 1; i < n; i++) {
        const o = P[i];
        if (!r.tl[i].k) continue;
        o.d
          .copy(P[i + 1].p)
          .sub(P[i - 1].p)
          .normalize();
        o.n.crossVectors(o.p, o.d).normalize();
      }
    }
    for (const L of [arbres, rochers])
      for (const t of L) {
        if (t.dead || Planete.distanceAuRuisseau(t.p) > 0.004) continue;
        const o = _ruO;
        if (!o || o.lac) continue;
        const s = Math.sign(_gsA.copy(t.p).sub(o.p).dot(o.n)) || 1;
        _gsB
          .copy(o.p)
          .addScaledVector(o.n, s * ((o.w || o.w0) / R + 0.012))
          .normalize();
        if (Planete.altitude(_gsB) > NIVEAU_DES_TERRES) {
          t.p.copy(_gsB);
          t.h = Math.max(Planete.altitude(t.p), 0);
        }
      }
    if (ruisseaux.m) ruisseaux.remplir();
  }

  lieu(cf, cn, d, n) {
    const L = this.al.L;
    if (L.length >= 3) L.splice(L[0].auto ? 0 : 1, 1);
    const cN = cn.clone().addScaledVector(cf, -cn.dot(cf)).normalize();
    L.push({
      cf: enTroisNombres(cf),
      cn: enTroisNombres(cN),
      d: +d.toFixed(2),
      l: +(relief.lift || 0).toFixed(3),
      lt: +(relief.lt || 0).toFixed(3),
      n,
      auto: n[0] === 'L' ? 1 : 0,
      s: null,
      I: []
    });
    if (n[0] === 'L') {
      const h0 = Math.max(0, Planete.altitude(cf)) * R;
      Object.assign(L[L.length - 1], { l: +(h0 * 0.92 + 0.3).toFixed(3), lt: +(h0 * 0.92).toFixed(3) });
    }
    store.set('album', this.al);
  }

  ici() {
    if (!this.al || plongee.on || vieNocturne.on || plongee.k > 0 || vieNocturne.k > 0) {
      contemplation.noteQ.unshift('Reprenez un peu de hauteur pour choisir l’endroit');
      return;
    }
    this.lieu(faceAuCiel, nordDeLaVue, clamp(positionDeVue.d, 12.4, 24), 'Votre endroit');
    contemplation.noteQ.unshift('📌 C’est noté. Une photo d’ici, à chaque saison, dans le journal');
  }

  /* le moment venu, une image de plus se dessine, puis la vôtre revient dans la même trame : on ne voit rien */
  photo() {
    const A = this.al;
    this.ph = 0.8;
    if (
      !A ||
      !this.on ||
      enPause ||
      chargement.on ||
      document.hidden ||
      relief.play ||
      modePhoto.w ||
      plongee.on ||
      plongee.k > 0 ||
      vieNocturne.on ||
      vieNocturne.k > 0 ||
      (anneeEntiere && anneeEntiere.on)
    )
      return;
    const an = memoireDePlanete.m.an,
      l = A.L.find(l => {
        if (l.I.some(i => i.a === an && albS(l, i) === ecosysteme.si)) return false;
        const q = depuisTroisNombres(l.cf);
        return q.dot(directionDuSoleil) > 0.45 && !Planete.pleut(q) && ecosysteme.f > 0.12;
      });
    if (!l) return;
    const S = {
      cf: faceAuCiel.clone(),
      cn: nordDeLaVue.clone(),
      d: positionDeVue.d,
      li: relief.lift,
      lt: relief.lt,
      tp: positionDeVue.tp,
      tth: positionDeVue.tth,
      tph: positionDeVue.tph,
      th: positionDeVue.th,
      ph: positionDeVue.ph
    };
    /* un nuage devant l'objectif : on le laisse passer */ const nu = clouds.filter(c => {
      const g = c.piv.children[0];
      return c.piv.visible && g && g.getWorldPosition(_gsA).normalize().dot(depuisTroisNombres(l.cf)) > 0.66;
    });
    let u = null;
    try {
      for (const c of nu) c.piv.visible = false;
      faceAuCiel.copy(depuisTroisNombres(l.cf));
      nordDeLaVue.copy(depuisTroisNombres(l.cn));
      Regard.relireLesAngles();
      positionDeVue.d = l.d;
      positionDeVue.tth = null;
      relief.lift = l.l;
      relief.lt = l.lt;
      draw(0);
      const W = canvas.width,
        Hc = canvas.height,
        c = document.createElement('canvas'),
        k = Math.min(W / 3, Hc / 2);
      c.width = 300;
      c.height = 200;
      const g = c.getContext('2d');
      g.fillStyle = '#9fd0f2';
      g.fillRect(0, 0, 300, 200);
      g.drawImage(canvas, (W - 3 * k) / 2, (Hc - 2 * k) / 2, 3 * k, 2 * k, 0, 0, 300, 200);
      u = c.toDataURL('image/jpeg', 0.55);
    } catch (e) {
      u = null;
    }
    for (const c of nu) c.piv.visible = true;
    faceAuCiel.copy(S.cf);
    nordDeLaVue.copy(S.cn);
    Object.assign(positionDeVue, { d: S.d, tp: S.tp, tth: S.tth, tph: S.tph, th: S.th, ph: S.ph, _th: S.th, _ph: S.ph });
    relief.lift = S.li;
    relief.lt = S.lt;
    draw(0);
    if (!u || u.length < 900 || u.length > 60000) {
      this.ph = 20;
      return;
    }
    if (l.s === null) l.s = ecosysteme.si;
    l.I.push({ a: an, s: ecosysteme.si, u });
    albElague(l);
    this.nb = (this.nb || 0) + 1;
    store.set('album', A);
    if (l.I.length > 1 && contemplation.noteQ.length < 2) calmeDesMots.marquer();
  }

  enHtml() {
    const A = this.al,
      T = tlT();
    let s = '';
    if (T && T.R.length)
      s += '<h4 class="bkh">Les arbres remarquables</h4><p>' + T.R.map(r => `${enTexteSur(r.n)}, ${tlAge(r)} ans`).join(' · ') + '</p>';
    if (A && A.L.length) {
      s += '<h4 class="bkh">Le même endroit, d’année en année</h4>';
      const S = ['au printemps', 'en été', 'à l’automne', 'en hiver'];
      A.L.forEach((l, n) => {
        s +=
          `<p class="czsmall">${enTexteSur(l.n)}</p>` +
          (albVue(l, n) || '<p class="czsmall">La première photo se prendra d’elle-même, un jour de beau temps.</p>');
      });
    }
    return s;
  }
}
const tempsLong = new TempsLong();
const tlT = () => memoireDePlanete.m && memoireDePlanete.m.T,
  enTroisNombres = p => [+p.x.toFixed(4), +p.y.toFixed(4), +p.z.toFixed(4)],
  depuisTroisNombres = a => new V3(a[0], a[1], a[2]).normalize();
const TLNOM = [
  'Le Vieux Chêne',
  'L’Ancêtre',
  'Le Grand Tilleul',
  'L’Arbre aux Hiboux',
  'Le Patriarche',
  'La Sentinelle',
  'Le Chêne du Matin',
  'L’Arbre du Vent',
  'Le Grand Frêne',
  'La Doyenne'
];
const tlTaille = a => 1.3 + 0.62 * (1 - Math.exp(-a / 260)),
  tlSol = q =>
    Planete.estLibrePourPousser(q) &&
    !Planete.estPolaire(q) &&
    !Planete.estDesert(q) &&
    !Planete.estMouille(q, 0.012) &&
    !(relief.on && Planete.estTropRaide(q));
function tlDoyen(T, t, age) {
  const pris = T.R.map(r => r.n),
    n = pick(TLNOM.filter(n => !pris.includes(n)));
  if (!n) return null;
  const r = { p: enTroisNombres(t.p), y: memoireDePlanete.m.an - age, n };
  T.R.push(r);
  t.doy = r;
  t.s0 = t.s;
  return r;
}
const tlAge = r => memoireDePlanete.m.an - r.y;

function tlTailles() {
  for (const t of arbres) if (t.doy) t.s = tlTaille(tlAge(t.doy));
}

const tlFem = n => /^La /.test(n),
  tlPres = (T, p, a) => T.c && Sphere.distance(depuisTroisNombres(T.c), p) < a;

/* ---------- l'album : le même endroit, d'année en année ---------- */
async function tlLit() {
  tempsLong.lu = 1;
  const s = tempsLong.seed,
    v = await store.get('album').catch(() => null);
  if (s !== tempsLong.seed) return;
  tempsLong.al = v && v.s === s && Array.isArray(v.L) ? v : { s, L: [] };
  if (!tempsLong.al.L.length) {
    const T = tlT(),
      q = T && T.c ? depuisTroisNombres(T.c) : tempsLong.G.length ? pick(tempsLong.G).t.p : null;
    if (q) tempsLong.lieu(q, rgdAngle(q), 14.6, 'La planète a choisi cet endroit');
  }
}

tempsLong.brancher();
$('czpPh').insertAdjacentHTML('afterend', '<button id="czpIci">📌 Une photo d’ici, à chaque saison</button>');
$('czpIci').addEventListener('click', () => {
  ouvrirLaPause(false);
  tempsLong.ici();
});
