/* ================= v98 : la mémoire de la planète =================
   La même planète vous attend, d'une visite à l'autre. Quelques familles y ont un nom, un âge, un caractère, une nuance de poil à elles.
   Elles grandissent, elles ont des petits, elles vieillissent, elles s'endorment ; ce qui s'est passé pendant votre absence est écrit dans le journal. */
class MemoireDePlanete extends Systeme {
  on = 0;
  lu = 0;
  m = null;
  avant = null;
  P = new Map();
  vt = 0;
  st = 9;
  sale = 0;
  an = null;
  sal = 0;
  but = null;
  q = [];
  fam = [];

  constructor() {
    super('ME');
  }

  recommencer() {
    this.P = new Map();
    this.on = 0;
    this.vt = 0;
    this.yr = null;
    if (!this.m) return;
    this.on = 1;
    if (!this.vis) this.visiter();
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.t0 = (this.t0 || 0) + dt;
    if (this.yr === null) this.yr = ecosysteme.year;
    if (ecosysteme.year !== this.yr) {
      this.yr = ecosysteme.year;
      const n0 = this.m.J.length;
      this.passerAnnee();
      const x = this.m.J.slice(n0).find(j => j.e === '🌱');
      if (x && contemplation.noteQ.length < 2) contemplation.noteQ.push('🌱 ' + x.t);
      this.vt = 0;
    }
    if (this.sal > 0) {
      this.sal -= dt;
    }
    if (this.q.length && commence && !chargement.on) {
      for (const t of this.q.slice(0, calmeDesMots.peu ? 1 : 9)) contemplation.noteQ.unshift(t);
      if (!calmeDesMots.peu) contemplation.noteQ.reverse();
      this.q = [];
    }
    for (const e of this.P.values()) if (e.me) this.tailler(e, dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 4;
      this.relier();
      const o = confortDeVue.fol && this.P.get(confortDeVue.fol.p);
      if (o) {
        if (this.fv !== o.me.id) {
          this.fv = o.me.id;
          this.ft = 0;
        }
        if (++this.ft === 2) {
          o.me.vu++;
          this.sale = 1;
        }
      } else this.fv = null;
    }
    if ((this.st -= dt) <= 0) {
      this.st = 20;
      this.garder();
    }
  }

  signaler(L) {
    if (this.on && this.sal > 0 && this.but) {
      const e = [...this.P.values()].find(e => e.me && e.me.id === this.but);
      if (e && !['whale', 'cachalot'].includes(e.me.k)) L.push({ k: e.me.k, p: e.p, d: 13.6, w: 70 });
    }
  }

  jeune(i, f = MEI[i.k]) {
    return this.m.an - i.ne < Math.max(1, f.v * 0.12);
  }

  vieillir(i) {
    return Math.max(0, (i.mo ?? this.m.an) - i.ne);
  }

  /* un pas de la genèse, avec le hasard de cette planète-là */
  semer(f) {
    if (!this.rnd) return f();
    const r = Math.random;
    Math.random = () => this.rnd();
    this.gen = 1;
    try {
      return f();
    } finally {
      Math.random = r;
      this.gen = 0;
    }
  }

  tirer(n) {
    if (this.gen) this.rnd = hasardSeme(this.m.seed + 104729 * n);
  }

  noter(e, t, i) {
    const m = this.m;
    m.J.push({ a: m.an, s: ecosysteme.si, e, t, ...(i ? { i: i.id } : {}) });
    if (m.J.length > 160) m.J.splice(0, m.J.length - 160);
    this.sale = 1;
  }

  nommer(s) {
    const pris = new Set(this.m.A.filter(i => i.mo === undefined).map(i => i.n)),
      L = MEN[s].filter(n => !pris.has(n));
    return L.length ? pick(L) : pick(MEN[s]) + ' ' + ['II', 'III', 'IV'][this.m.id % 3];
  }

  naitre(k, age = 0, me = null) {
    const f = MEI[k],
      s = f.x || (Math.random() < 0.5 ? 'f' : 'm'),
      i = {
        id: this.m.id++,
        k,
        s,
        n: this.nommer(s),
        ne: this.m.an - age,
        c: Math.floor(Math.random() * MEC.length),
        t: +(0.94 + Math.random() * 0.12).toFixed(3),
        g: +(Math.random() * 2 - 1).toFixed(2),
        vu: 0,
        ...(me ? { me: me.id } : {})
      };
    lignees.heriter(i, me);
    this.m.A.push(i);
    this.sale = 1;
    return i;
  }

  vivants(k) {
    return this.m.A.filter(i => i.k === k && i.mo === undefined).sort((a, b) => a.ne - b.ne || a.id - b.id);
  }

  /* une année passe : on vieillit, on s'endort, on naît */
  passerAnnee(silence) {
    const m = this.m,
      ln0 = m.id;
    liensDuMonde.passerAnnee(silence);
    m.an++;
    if (arbres.length > 5) foretsEnMarche.annee(silence);
    for (const f of MEF) {
      const V = this.vivants(f.k);
      if (!V.length) continue;
      for (const i of V) {
        const a = this.vieillir(i),
          x = a / f.v;
        if (Math.random() < (x < 0.6 ? 0 : x < 0.82 ? 0.06 : x < 1 ? 0.2 : 0.55) && !modeEnfants.on) {
          i.mo = m.an;
          const h = V.filter(j => j !== i && j.mo === undefined).find(j => j.me === i.id) || V.find(j => j !== i && j.mo === undefined);
          this.noter('🍂', `${i.n}, ${meVx(i)} de ${meAns(a)}, s’est endormi${meE(i)}.${h ? ' ' + h.n + ' connaît le chemin.' : ''}`, i);
        }
      }
      const R = this.vivants(f.k),
        n = f.cap || V.length,
        M = R.filter(j => (f.x === 'm' || j.s === 'f' || !R.some(z => z.s === 'f')) && this.vieillir(j) >= Math.max(1, f.v * 0.15));
      for (let k = R.length; k < n; k++) {
        const me = M.length ? pick(M) : null,
          b = this.naitre(f.k, 0, me);
        this.noter('🌱', me && f.x !== 'm' ? `${me.n} a eu un petit : ${b.n}.` : `${b.n}, ${meUn(b)}, est arrivé${meE(b)} un matin.`, b);
      }
    }
    if (m.A.length > 230) {
      const D = m.A.filter(i => i.mo !== undefined);
      const gd = lnGarde(D);
      m.A = m.A.filter(i => i.mo === undefined || gd(i));
    }
    lnAnnee(ln0);
    if (!silence) this.noter('🌍', `La ${m.nom} commence sa ${enOrdinal(m.an)} année.`);
  }

  /* retour : le temps a passé ici aussi */
  visiter() {
    const m = this.m,
      h = m.der ? (Date.now() - m.der) / 36e5 : 0;
    this.vis = 1;
    this.q = [];
    if (m.vis++) {
      const n = h < 7 ? 0 : Math.min(8, Math.max(1, Math.round(h / 24))),
        j0 = m.J.length ? m.J[m.J.length - 1] : null;
      for (let i = 0; i < n; i++) this.passerAnnee(1);
      const N = j0 ? m.J.slice(m.J.indexOf(j0) + 1) : m.J.slice();
      if (n) {
        m.J.push({ a: m.an, s: 0, e: '👣', t: `Vous revoilà. Ici, ${n > 1 ? n + ' années ont' : 'une année a'} passé.` });
      }
      const V = m.A.filter(i => i.mo === undefined).sort((a, b) => (b.fav | 0) - (a.fav | 0) || b.vu - a.vu),
        i = V[0];
      this.sal = 45;
      this.but = i ? i.id : null;
      this.q.push(n ? `Vous revoilà sur ${m.nom}. Ici, ${n > 1 ? n + ' années ont' : 'une année a'} passé` : `Vous revoilà sur ${m.nom}`);
      for (const x of N.slice()
        .sort((a, b) => (b.e === '🌱') - (a.e === '🌱'))
        .slice(0, 2))
        this.q.push(x.e + ' ' + x.t);
      if (N.length > 2 || m.vis === 2) this.q.push('📔 Le journal de la planète raconte la suite');
    } else {
      m.J.push({ a: m.an, s: ecosysteme.si, e: '👣', t: `Première visite sur ${m.nom}.` });
    }
    m.der = Date.now();
    this.sale = 1;
  }

  relier() {
    const m = this.m;
    let ch = 0;
    for (const f of MEF) {
      let L;
      try {
        L = f.L().filter(Boolean);
      } catch (e) {
        continue;
      }
      f.cap = Math.max(f.cap || 0, L.length);
      const V = this.vivants(f.k),
        lies = new Set(
          L.map(e => e.me)
            .filter(i => i && i.mo === undefined)
            .map(i => i.id)
        );
      for (const e of L) {
        if (e.me && e.me.mo === undefined && m.A.includes(e.me)) {
          this.P.set(e.p, e);
          continue;
        }
        const lib = V.filter(i => !lies.has(i.id)),
          pe = !!e.petit;
        let i = pe
          ? lib
              .slice()
              .reverse()
              .find(i => this.vieillir(i) <= Math.max(1, f.v * 0.25))
          : lib[0];
        if (!i)
          i = pe
            ? this.naitre(f.k, 0, V.find(j => j.s === 'f') || null)
            : this.naitre(f.k, Math.round(f.v * (0.18 + Math.random() * 0.45)));
        else if (e.me && e.me !== i) ch = 1;
        lies.add(i.id);
        e.me = i;
        this.P.set(e.p, e);
        e.te = new THREE.Color()
          .setHSL(0.08 + 0.03 * i.g, 0.3, 0.9)
          .lerp(WHITE, 0.35)
          .multiplyScalar(1 + 0.07 * i.g);
        if (meVieux(i)) e.te.lerp(_meG, 0.4);
      }
    }
    for (const [p, e] of this.P) if (e.p !== p || !e.me) this.P.delete(p);
    return ch;
  }

  /* la taille suit l'âge, tout doucement */
  tailler(e, dt) {
    const f = MEI[e.me.k];
    if (!f.g || e.petit || e.sc === undefined) return;
    if (e.sc0 === undefined) e.sc0 = e.sc;
    const a = this.vieillir(e.me),
      v = e.sc0 * e.me.t * (meVieux(e.me) ? 0.97 : Math.min(1, 0.72 + (0.28 * a) / Math.max(1, f.v * 0.15)));
    if (Math.abs(v - e.sc) > 0.001) e.sc += clamp(v - e.sc, -dt * 0.02, dt * 0.02) * (this.t0 > 6 ? 1 : 30);
  }

  evenement(k) {
    const j = MEJ[k];
    if (!j || !this.on) return;
    const c = k + this.m.an;
    if ((this.m.F = this.m.F || {})[k] === this.m.an) return;
    this.m.F[k] = this.m.an;
    this.noter(j[0], j[1]);
  }

  /* les premières rencontres : une seule ligne par année, pour laisser la place à la vie des familles */
  page(t) {
    if (!this.on) return;
    const m = this.m,
      j = m.J.findLast ? m.J.findLast(j => j.e === '📖') : null;
    if (j && j.a === m.an) {
      j.n = (j.n || 1) + 1;
      if (j.n <= 14) j.t = j.t.replace(/\.$/, '') + ', ' + t + '.';
      else j.t = j.t.replace(/(, et \d+ autres?)?\.$/, '') + `, et ${j.n - 14} autre${j.n > 15 ? 's' : ''}.`;
      this.sale = 1;
    } else this.noter('📖', `Vous avez vu pour la première fois : ${t}.`);
  }

  garder() {
    if (!this.m || !this.lu || !this.on) return;
    if (!this.sale && Date.now() - this.m.der < 12e4) return;
    this.sale = 0;
    this.m.der = Date.now();
    store.set('memoire', this.m);
  }

  /* le nom devant la légende */
  lire(L) {
    if (this.on)
      for (const o of L) {
        const e = this.P.get(o.p);
        if (!e || !e.me) continue;
        const i = e.me;
        o.t = `${i.n}, ${meMot(i)} ${MEC[i.c][i.s === 'f' ? 1 : 0]} · ${o.t}`;
      }
    return L;
  }

  ouvrir(on) {
    $('czJou').hidden = !on;
    if (!on) {
      $('czpJou').focus();
      return;
    }
    const m = this.m;
    if (!m) return;
    this.relier();
    const V = m.A.filter(i => i.mo === undefined),
      D = m.A.filter(i => i.mo !== undefined),
      nm = id => {
        const i = m.A.find(i => i.id === id);
        return i ? i.n : null;
      };
    $('czjT').textContent = 'Journal ' + avecDe(m.nom);
    $('czjN').textContent =
      `${enOrdinal(m.an)} année · ${m.vis} visite${m.vis > 1 ? 's' : ''} · ${V.length} bêtes portent un nom. La planète vous attend telle quelle : fermez la page, revenez demain, une année aura passé.`;
    const carte = i => {
      const me = i.me && nm(i.me),
        p = V.filter(j => j.me === i.id).map(j => j.n),
        c = MEC[i.c][i.s === 'f' ? 1 : 0];
      return `<button data-i="${i.id}"><i>${MEI[i.k].e}</i><b>${i.fav ? '♥ ' : ''}${enTexteSur(i.n)}</b>${cap(meMot(i))}, ${this.vieillir(i) < 1 ? 'né' + meE(i) + ' cette année' : meAns(this.vieillir(i))}${meVieux(i) ? ', le poil blanchi' : ''}. ${cap(c)}.${enTexteSur(caFiche(i))}${me ? ' Petit' + meE(i) + ' ' + enTexteSur(avecDe(me)) + '.' : ''}${p.length ? ' Parent ' + enTexteSur(avecDe(p.join(', '))) + '.' : ''}${i.vu ? ` <u>Suivi${meE(i)} ${i.vu} fois</u>` : ''}</button>`;
    };
    $('czjL').innerHTML =
      '<h4 class="bkh">Ceux que vous pouvez reconnaître · touchez un nom pour ouvrir sa vie</h4>' +
      V.sort((a, b) => (b.fav | 0) - (a.fav | 0) || b.vu - a.vu || MEF.indexOf(MEI[a.k]) - MEF.indexOf(MEI[b.k]) || a.ne - b.ne)
        .map(carte)
        .join('');
    let a = null;
    $('czjJ').innerHTML =
      lkHtml() +
      lnJour() +
      tempsLong.enHtml() +
      agesDeLaPlanete.enHtml() +
      '<h4 class="bkh">Ce qui s’est passé</h4>' +
      modeEnfants
        .journal(m.J)
        .slice()
        .reverse()
        .slice(0, 90)
        .map(
          j =>
            (j.a !== a ? ((a = j.a), `<h5>${enOrdinal(j.a)} année</h5>`) : '') +
            `<p><i>${j.e}</i>${enTexteSur(j.t)} <small>${['printemps', 'été', 'automne', 'hiver'][j.s] || ''}</small></p>`
        )
        .join('') +
      (D.length && !modeEnfants.on
        ? `<h5>Dans les mémoires</h5><p>${D.slice(-24)
            .reverse()
            .map(i => `${enTexteSur(i.n)} <small>(${MEI[i.k].e} ${i.ne > 0 ? i.ne : '…'}–${i.mo})</small>`)
            .join(', ')}</p>`
        : '');
    const r = $('czjR');
    r.hidden = !this.avant;
    if (this.avant) r.textContent = `↩ Retourner sur ${this.avant.nom}`;
    $('czjX').focus();
  }

  aller(id) {
    const e = [...this.P.values()].find(e => e.me && e.me.id === id);
    this.ouvrir(false);
    if (!e) return;
    ouvrirLaPause(false);
    if (plongee.on) plongee.sortir();
    const o = contemplation.lookAll().find(o => o.p === e.p) || { k: e.me.k, p: e.p, o: e, t: e.me.n };
    Regard.viser(e.p);
    Regard.suivre(o);
  }
}
const memoireDePlanete = new MemoireDePlanete();
const MEN = {
  f: 'Brume Plume Mousse Lune Cannelle Aube Perle Myrtille Neige Luciole Bruyère Fougère Pluie Amande Ambre Rosée Olive Prune Étoile Écume Airelle Vanille Sauge Colline Lande Violette Flanelle Tisane Comète Marée Nuit Praline Mélisse Rivière Dune Sève'.split(
    ' '
  ),
  m: 'Granit Orage Noisette Sureau Gravier Basalte Tilleul Écho Chardon Bourrasque Galet Cèdre Safran Mistral Silex Genêt Houx Lichen Charbon Tonnerre Grelot Bosquet Pollen Ruisseau Radis Minuit Copeau Zéphyr Frimas Pépin Argile Sorbier Nuage Bambou Cumin Lierre'.split(
    ' '
  )
};
const MEC = [
  ['curieux', 'curieuse'],
  ['prudent', 'prudente'],
  ['gourmand', 'gourmande'],
  ['rêveur', 'rêveuse'],
  ['têtu', 'têtue'],
  ['joueur', 'joueuse'],
  ['calme', 'calme'],
  ['matinal', 'matinale'],
  ['frileux', 'frileuse'],
  ['bavard', 'bavarde'],
  ['patient', 'patiente'],
  ['distrait', 'distraite'],
  ['solitaire', 'solitaire'],
  ['tendre', 'tendre']
];
/* chaque famille : son emoji, ses mots (mâle, femelle, petit), sa durée de vie, ses bêtes en ce moment, et si l'on peut toucher à leur taille */
const MEF = [
  { k: 'wolf', e: '🐺', n: ['loup', 'louve', 'louveteau'], v: 11, L: () => betes.wolves.filter(w => !w.pup) },
  { k: 'fox', e: '🦊', n: ['renard', 'renarde', 'renardeau'], v: 8, L: () => betes.foxes.filter(f => !f.kit && !f.mere) },
  { k: 'bear', e: '🐻', n: ['ours', 'ourse', 'ourson'], v: 22, x: 'f', L: () => betes.bears.filter(b => !b.mere) },
  { k: 'eleph', e: '🐘', n: ['éléphant', 'éléphante', 'éléphanteau'], v: 45, L: () => (savaneEtLagune.G ? savaneEtLagune.G.M : []) },
  { k: 'girafe', e: '🦒', n: ['girafe', 'girafe', 'girafon'], v: 22, g: 1, L: () => (savane.G ? savane.G.M : []) },
  {
    k: 'kangourou',
    e: '🦘',
    n: ['kangourou', 'kangourou', 'petit kangourou'],
    v: 15,
    g: 1,
    L: () => (bushAustralien.K ? bushAustralien.K.M : [])
  },
  { k: 'jaguar', e: '🐆', n: ['jaguar', 'jaguar', 'petit jaguar'], v: 14, g: 1, L: () => (jungle.J ? [jungle.J] : []) },
  { k: 'capybara', e: '🦫', n: ['capybara', 'capybara', 'petit capybara'], v: 9, g: 1, L: () => (jungle.C ? jungle.C.M : []) },
  {
    k: 'boeufmusque',
    e: '🐂',
    n: ['bœuf musqué', 'bœuf musqué', 'petit bœuf musqué'],
    v: 18,
    g: 1,
    L: () => (toundra.M ? [...toundra.M.L.slice(0, 5), ...toundra.M.V] : [])
  },
  { k: 'loupblanc', e: '🐺', n: ['loup blanc', 'louve blanche', 'louveteau blanc'], v: 10, g: 1, L: () => (toundra.W ? toundra.W.L : []) },
  {
    k: 'renardpolaire',
    e: '🦊',
    n: ['renard polaire', 'renarde polaire', 'renardeau'],
    v: 7,
    g: 1,
    L: () => (toundra.F ? [toundra.F] : [])
  },
  { k: 'harfang', e: '🦉', n: ['harfang', 'harfang', 'jeune harfang'], v: 14, L: () => (toundra.H ? [toundra.H] : []) },
  { k: 'whale', e: '🐋', n: ['baleine', 'baleine', 'baleineau'], v: 60, x: 'f', L: () => contemplation.whales.filter(w => !w.mere) },
  { k: 'cachalot', e: '🐳', n: ['cachalot', 'cachalot', 'jeune cachalot'], v: 55, x: 'm', L: () => (grandsFonds.C ? [grandsFonds.C] : []) }
];
const MEI = Object.fromEntries(MEF.map(f => [f.k, f])),
  meVieux = i => memoireDePlanete.vieillir(i) > MEI[i.k].v * 0.82;
const meMot = i => MEI[i.k].n[memoireDePlanete.jeune(i) ? 2 : i.s === 'f' ? 1 : 0],
  meUn = i => (/^(louve|renarde|ourse|éléphante|girafe|baleine|brebis|biche)( |$)/.test(meMot(i)) ? 'une ' : 'un ') + meMot(i),
  meAns = n => (n < 1 ? 'né' : n === 1 ? '1 an' : n + ' ans'),
  meE = i => (i.s === 'f' ? 'e' : '');
/* un hasard qui se répète : la même graine fait la même planète */
function hasardSeme(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const meNeuve = (no = 1) => ({
  v: 1,
  seed: (Math.random() * 4294967296) >>> 0,
  no,
  nom:
    pick(['Ori', 'Mousse', 'Lun', 'Séré', 'Alba', 'Ombe', 'Vela', 'Nim', 'Tiél', 'Brin']) +
    pick(['line', 'rose', 'ae', 'vent', 'dore', 'ille', 'mare', 'bois', 'née', 'val']),
  an: 1,
  vis: 0,
  der: 0,
  A: [],
  J: [],
  id: 1
});
const meOk = m => m && m.v === 1 && Array.isArray(m.A) && Array.isArray(m.J) && Number.isFinite(m.seed) && Number.isFinite(m.an);
/* avant la genèse : on se souvient, ou on commence */
async function meLire() {
  if (!memoireDePlanete.avLu) {
    memoireDePlanete.avLu = 1;
    store
      .get('memoire.avant')
      .then(x => {
        if (meOk(x) && !memoireDePlanete.avant) memoireDePlanete.avant = x;
      })
      .catch(() => {});
  }
  if (memoireDePlanete.neuf) {
    memoireDePlanete.neuf = 0;
    if (memoireDePlanete.m) {
      memoireDePlanete.avant = memoireDePlanete.m;
      store.set('memoire.avant', memoireDePlanete.m);
    }
    memoireDePlanete.m =
      memoireDePlanete.retour && meOk(memoireDePlanete.retour)
        ? memoireDePlanete.retour
        : meNeuve(((memoireDePlanete.avant || {}).no || 0) + 1);
    memoireDePlanete.retour = null;
    memoireDePlanete.lu = 1;
  }
  if (!memoireDePlanete.m) {
    const g = store.get('memoire'),
      v = await Promise.race([g, new Promise(r => setTimeout(() => r('tard'), 3500))]).catch(() => null);
    if (v === 'tard') {
      memoireDePlanete.m = meNeuve();
      memoireDePlanete.lu = 0;
      g.then(v => {
        if (memoireDePlanete.lu) return;
        memoireDePlanete.lu = 1;
        if (meOk(v)) {
          memoireDePlanete.m = v;
          memoireDePlanete.visiter();
          memoireDePlanete.recommencer();
        } else memoireDePlanete.sale = 1;
      }).catch(() => {});
    } else {
      memoireDePlanete.m = meOk(v) ? v : meNeuve();
      memoireDePlanete.lu = 1;
    }
  }
  memoireDePlanete.vis = 0;
  memoireDePlanete.rnd = hasardSeme(memoireDePlanete.m.seed);
}

/* chaque région tire dans son propre chapeau, et ne se souvient pas de la planète d'avant */

function meVierge() {
  natureHabitee.on = 0;
  for (const X of [
    savane,
    bushAustralien,
    jungle,
    mangrove,
    filsDuMonde,
    toundra,
    grandsFonds,
    natureDesPays,
    feuEtRepousse,
    bordDeMer,
    ileVolcan
  ]) {
    X.on = 0;
    if (X.c) X.c = null;
  }
}

const meVx = i => {
    const u = meUn(i),
      m = u.replace(/^une? /, '');
    return (u.startsWith('une ') ? 'vieille ' : /^[aeiouéèhœ]/.test(m) && !m.startsWith('harfang') ? 'vieil ' : 'vieux ') + m;
  },
  enOrdinal = n => n + (n === 1 ? 'ʳᵉ' : 'ᵉ');
const avecDe = n => (/^[AEIOUÉÈÊ]/.test(n) ? 'd’' : 'de ') + n;

/* ---------- qui est qui ---------- */

const _meG = new THREE.Color('#e4e6ea');

const MEJ = {
  baleinetombe: ['🐋', 'Une vieille baleine est descendue nourrir le fond.'],
  baleinejardin: ['🪸', 'Le squelette de la baleine a fleuri.'],
  cocopousse: ['🌴', 'Une noix venue de la mer a pris racine.'],
  arbresaumon: ['🌲', 'L’ours a porté la mer jusqu’aux arbres.'],
  poussierefleur: ['🌸', 'La poussière du désert a fait fleurir la jungle.'],
  recifponte: ['🪸', 'Le corail a pondu, tout entier, la même nuit.'],
  sternetour: ['🕊️', 'Les sternes ont changé de pôle.'],
  degel: ['💧', 'La toundra a dégelé.'],
  muscercle: ['🐂', 'Les bœufs musqués ont fait le cercle. Personne ne manquait.'],
  essaim: ['🐝', 'La ruche a essaimé.'],
  calmarencre: ['🦑', 'Le calmar géant s’est échappé.'],
  fanfaron: ['🦆', 'Une famille a traversé.'],
  refleurit: ['🌼', 'Là où quelqu’un s’était endormi, des fleurs ont poussé.'],
  guepierarrive: ['🐦', 'Les guêpiers sont arrivés de l’autre côté.']
};

addEventListener('visibilitychange', () => {
  if (document.hidden) {
    try {
      garderLesSentiers();
    } catch (e) {}
    memoireDePlanete.sale = 1;
    memoireDePlanete.garder();
  }
});

/* ---------- le journal ---------- */
const enTexteSur = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

memoireDePlanete.brancher();
