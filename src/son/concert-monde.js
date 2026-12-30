/* ================= v130 : le concert du monde =================
   La musique naît de ce qu'on regarde. Le lieu, l'heure et la saison donnent la gamme et les accords ; les grillons, les grenouilles ou les pas donnent le tempo,
   les oiseaux se répondent, les petits brodent, la mer et les géants tiennent la basse. L'animal que l'on suit devient soliste. */
class ConcertDuMonde extends Systeme {
  f = 0;
  on = 0;
  E = { t: null, m: [], a: null, b: null, s: null };
  bar = -1;
  n = 0;
  Q = [];
  st = {};
  txt = '';
  L = 0;

  constructor() {
    super('CCT');
  }

  recommencer() {
    this.Q.length = 0;
    this.st = {};
    this.bar = -1;
  }

  dessiner() {
    if (!this.Q.length || !sortieAudio) return;
    const n = sortieAudio.ctx.currentTime;
    if (sortieAudio.ctx.state !== 'running') {
      this.Q.length = 0;
      return;
    }
    for (let i = this.Q.length - 1; i >= 0; i--) {
      const [t, p, c] = this.Q[i];
      if (t > n) continue;
      this.Q.splice(i, 1);
      if (n - t < 0.5) {
        this.L++;
        lancerParticule(2, p.clone().multiplyScalar(Planete.rayonDuSol(p) + 0.22), p, 0, 0.28, 1.3, 0.055, c, -0.05);
      }
    }
  }

  /* une petite lumière monte de celui qui joue */
  lueur(p, t, c) {
    if (p && positionDeVue.d < 19 && this.Q.length < 24) this.Q.push([t, p, c]);
  }

  /* le chef d'orchestre : appelé à chaque pas par la musique ; rend 1 si le monde joue */
  avancer(A, t, s, c, F, b, ph, bar, T) {
    if (s === 0) promenade.battement(bar, T);
    if (chargement.on || musique.cur === 'orage' || guideDiscret.on) return (this.on = 0);
    const sec = Math.floor(bar / 8);
    if (s === 0 && this.bar !== bar) {
      this.bar = bar;
      const E = (this.E = rythmesDuConcert.orchestre()),
        n = ccRole(E),
        was = this.on;
      this.on = this.f || (musique.ch === 'auto' && positionDeVue.d < 21 && n >= 2 && (sec % 4 === 1 || sec % 4 === 2 || !!E.s)) ? 1 : 0;
      this.n = this.on ? (was ? this.n + 1 : 0) : 0;
      this.noter(E);
      if (this.on && this.n === 3) {
        const C = contemplation.C || {},
          k = E.s ? 'ccsolo' : E.b && E.b[0] === 'mer' ? 'ccmer' : C.nuit ? 'ccnuit' : E.m.length > 1 ? 'ccreponse' : 'cctempo';
        if (!this.st[k] || this.st[k] < heureDuMonde - DAY) {
          this.st[k] = heureDuMonde;
          const p = (E.s || E.m[0] || E.t || E.a || E.b || [])[1] || contemplation.vc;
          contemplation.evenement(k, p);
          Carnet.remarquer(k, p);
        }
      }
    }
    if (!this.on) return 0;
    const E = this.E,
      M = musique.bus,
      g = positionDeVue.d > 21 && !this.f ? 0.85 : 1.2,
      en = Math.min(1, 0.45 + this.n * 0.3);
    if (F[0] < 0.6 && !this.f) return 1;
    if (E.t) ccBat(E.t[0], E.t[1], A, t, s, c, M, g * en);
    /* la basse : la houle, ou un géant */
    if (E.b) {
      if (E.b[0] === 'mer') {
        if (s === 0 && bar % 2 === 0) {
          hiss(t, T * 1.9, 0.03 * g, 'lowpass', 260, M, { a: T * 0.8, f1: 1150 });
          musique.nombre('cello', muAc(A, c, 0) - (A.r > 50 ? 12 : 0), t + T * 0.1, 0.075 * g, T * 1.7, 0);
        }
      } else if (s === 0) {
        const w = /whale|cachalot|baleine|manta|orque|lamantin/.test(E.b[0]);
        musique.nombre(
          w ? 'choeur' : 'cor',
          muAc(A, c, 0) + (A.r < 43 ? 12 : 0) - (A.r > 52 ? 12 : 0),
          t,
          (w ? 0.1 : 0.085) * g,
          T * 0.9,
          0
        );
        this.lueur(E.b[1], t, '#a8d0ff');
      } else if (s === b / 2 && ph % 2) musique.nombre('cor', muAc(A, c, 2) - (A.r > 46 ? 12 : 0), t, 0.05 * g, T * 0.4, 0);
    }
    /* les petits brodent l'accord */
    if (E.a || !E.t) {
      const k = E.a ? E.a[0] : '',
        I = (MUB.find(([r]) => r.test(k)) || [])[1],
        i = I && !MUI[I[0]].s ? I[0] : A.ac[0],
        su = !!MUI[i].s;
      for (const [ks, d, v] of A.ac[1])
        if (ks === s && Math.random() < 0.88) {
          musique.nombre(i, muAc(A, c, d) + 12 * A.ac[2], t, Math.min(0.12, A.ac[3]) * 0.72 * v * g, su ? A.s : 0, d % 2 ? 0.3 : -0.3);
          if (E.a && d === A.ac[1][0][1]) this.lueur(E.a[1], t, '#d8c0ff');
        }
    }
    /* la mélodie : l'un propose, l'autre répond ; le soliste a la parole deux mesures sur quatre */
    if (F[2] + this.f > 0) {
      const X = thMes(A, bar),
        N = E.m.length,
        solo = E.s && (ph < 2 || !N),
        q = solo ? E.s : N ? E.m[ph % 2 ? 1 % N : bar % 8 < 4 || N < 3 ? 0 : 2] : null,
        note = (x, du) => {
          const m = thBase(A) - 12 + x;
          if (solo && !rythmesDuConcert.m.test(q[0])) {
            const P = (MUB.find(([r]) => r.test(q[0])) || [])[1] || ['harpe', 0, 0, 0.1, 1],
              su = !!MUI[P[0]].s;
            musique.nombre(P[0], m + 12 * Math.min(1, P[4]), t, P[3] * 1.15 * g, su ? du : 0, 0);
            this.lueur(q[1], t, '#fff0b0');
          } else if (q) ccSiffle(q[0], q[1], m, t, du, (solo ? 1.2 : ph % 2 ? 0.8 : 1) * g * en, M);
        };
      for (const [p, x, l] of X) if (p === s) note(x, Math.min(1.6, l * A.s * 0.95));
    }
    return 1;
  }

  noter(E) {
    const L = [];
    if (this.on) {
      const a = (r, k) => {
        const n = ccNom(k);
        if (n) L.push(r + ' : ' + n);
      };
      if (E.s) a('soliste', E.s[0]);
      if (E.m.length) a('mélodie', E.m[0][0]);
      if (E.m.length > 1) a('réponse', E.m[1][0]);
      if (E.t) a('tempo', E.t[0]);
      if (E.b) a('basse', E.b[0]);
    }
    const x = this.on
      ? L.length
        ? 'En ce moment, ' + L.join(', ') + '.'
        : 'Le monde se tait. Approchez-vous des bêtes : ce sont elles qui jouent.'
      : '';
    if (x !== this.txt) {
      this.txt = x;
      const e = $('ccQ');
      if (e) {
        e.textContent = x;
        e.hidden = !x;
      }
    }
  }

  force(v, sv) {
    this.f = v ? 1 : 0;
    this.bar = -1;
    if (sv && v) store.set('czMu', 'concert');
    const s = $('czpMu');
    if (s && v) s.value = 'concert';
    if (!v) {
      this.on = 0;
      this.noter(this.E);
    }
  }
}
const concertDuMonde = new ConcertDuMonde();
class RythmesDuConcert {
  t = /^(grillon|cigale|sauterelle|frog|crapaud|dendrobate|woodpecker|castor|beaver|crabe|violoniste|crotale)$/;
  m =
    /^(birds|merle|coucou|geai|huppe|moineau|martin|grebe|owl|hibou|harfang|mouette|goeland|sterne|courlis|becasseau|rougegorge|toucan|aras|colibri|cacatoes|kooka|swan|duck|canard|guepier|remiz|macareux|huitrier|gravelot|perdrix|crecerelle|faucon|eagle|milan|etourneau|jacana|jardinier|indicateur|dolph|tetras|lagopede|ibisrouge|murm|heron|peng|flamant)$/;
  b =
    /^(whale|cachalot|baleine|eleph|bear|boeufmusque|girafe|rhino|lamantin|requinbaleine|manta|camel|bison|orque|boar|koala|emeu|caiman|phoque|seal|morse|renne|stag)$/;

  /* qui est là ? une fois par mesure */
  orchestre() {
    const E = { t: null, m: [], a: null, b: null, s: null },
      C = contemplation.C || {},
      vus = new Set(),
      P = [];
    const aj = (k, p) => {
      if (!k || !p || vus.has(k)) return;
      const a = p.dot(contemplation.vc);
      if (a < 0.94) return;
      vus.add(k);
      P.push([k, p, a]);
    };
    for (const e of contemplation.inventaire()) aj(e.k, e.p);
    for (const v of musique.V) aj(v[0], v[1]);
    P.sort((x, y) => y[2] - x[2]);
    const fo = confortDeVue.fol && confortDeVue.fol.p;
    if (fo) {
      const e = P.find(x => x[1] === fo) || P.find(x => x[1].dot(fo) > 0.99995);
      if (e) E.s = [e[0], fo];
    }
    for (const e of P) {
      const k = e[0];
      if (this.t.test(k)) {
        E.t = E.t || e;
      } else if (this.m.test(k)) {
        if (E.m.length < 3) E.m.push(e);
      } else if (this.b.test(k)) E.b = E.b || e;
      else if (VX[k] || VXA[k]) E.a = E.a || e;
    }
    if (!E.t && !plongee.on && !C.polar && !C.rain) {
      if (C.nuit && ecosysteme.si < 3 && !C.sea) E.t = ['grillon', null];
      else if (C.jour && C.summer) E.t = ['cigale', null];
    }
    if (!E.t && P.some(e => /^(sheep|flock|deer|zebre|gnou|camel|renne|ibex|bouquetin|kangourou)$/.test(e[0])))
      E.t = ['pas', P.find(e => /^(sheep|flock|deer|zebre|gnou|camel|renne|ibex|bouquetin|kangourou)$/.test(e[0]))[1]];
    if (!E.b && (C.sea || plongee.on)) E.b = ['mer', null];
    return E;
  }
}
const rythmesDuConcert = new RythmesDuConcert();
/* le timbre de chaque chanteur : [octave, forme, vibrato, glissé, durée 0..1, force] */
const CCV = {
    merle: [2, 'sine', 5, 0.97, 0.85, 0.034],
    owl: [0, 'sine', 4, 0.96, 0.95, 0.05],
    hibou: [0, 'sine', 4, 0.96, 0.95, 0.05],
    harfang: [0, 'sine', 4, 0.96, 0.95, 0.045],
    coucou: [1, 'triangle', 0, 0.99, 0.6, 0.036],
    martin: [3, 'sine', 0, 1.04, 0.35, 0.02],
    colibri: [3, 'sine', 0, 1.05, 0.3, 0.018],
    duck: [1, 'triangle', 0, 1.05, 0.4, 0.028],
    canard: [1, 'triangle', 0, 1.05, 0.4, 0.028],
    swan: [1, 'triangle', 5, 0.95, 0.8, 0.034],
    mouette: [2, 'triangle', 7, 1.08, 0.55, 0.02],
    goeland: [2, 'triangle', 7, 1.08, 0.55, 0.02],
    courlis: [2, 'sine', 9, 0.84, 0.9, 0.03],
    dolph: [3, 'sine', 8, 0.8, 0.5, 0.016],
    peng: [1, 'triangle', 12, 1.04, 0.4, 0.024],
    eagle: [2, 'sine', 10, 1.1, 0.7, 0.022],
    heron: [1, 'triangle', 6, 1.04, 0.5, 0.026]
  },
  CCV0 = [2, 'sine', 6, 0.95, 0.6, 0.028];
const ccNom = k => {
  const b = BOOK.find(x => x[0] === k);
  return k === 'pas'
    ? 'les pas du troupeau'
    : k === 'mer'
      ? 'la mer'
      : k === 'vent'
        ? 'le vent'
        : k === 'birds' || k === 'murm'
          ? 'les oiseaux'
          : b
            ? b[2].charAt(0).toLowerCase() + b[2].slice(1)
            : '';
};

const ccRole = E => (E.t ? 1 : 0) + (E.m.length ? 1 : 0) + (E.a ? 1 : 0) + (E.b ? 1 : 0) + (E.s ? 1 : 0);

function ccSiffle(k, p, m, t, d, v, M) {
  const X = CCV[k] || CCV0;
  let f = mtof(m + 12 * X[0]);
  while (f > 3400) f /= 2;
  while (f < 240) f *= 2;
  const L = Math.max(0.08, d * X[4]);
  tone(X[1], f * X[3], f, t, L, X[5] * v, M, {
    a: Math.min(0.05, L * 0.3),
    glide: Math.min(0.09, L * 0.4),
    vib: X[2] || 0,
    vd: X[2] ? f * 0.009 : 0,
    lp: 5200
  });
  if (X[1] === 'sine') tone('sine', f * 2 * X[3], f * 2, t, L * 0.6, X[5] * v * 0.12, M, { a: 0.02, glide: 0.05 });
  concertDuMonde.lueur(p, t, '#ffb8d8');
}
function ccBat(k, p, A, t, s, c, M, v) {
  const b = A.b,
    q = b === 12 ? 3 : 2,
    fort = s === 0 || s === b / 2,
    on = s % q === 0;
  if (k === 'grillon' || k === 'crotale') {
    if (!on) return;
    let f = mtof(muAc(A, c, fort ? 4 : 3));
    while (f < 2900) f *= 2;
    while (f > 5400) f /= 2;
    for (let i = 0; i < 3; i++) tone('sine', f, 0, t + i * 0.042, 0.036, (fort ? 0.0085 : 0.005) * v * (1 - i * 0.2), M, { a: 0.006 });
    if (fort) concertDuMonde.lueur(p, t, '#ffe38a');
  } else if (k === 'cigale' || k === 'sauterelle') {
    hiss(t, on ? 0.09 : 0.04, (fort ? 0.013 : on ? 0.009 : 0.005) * v, 'bandpass', 6100, M, { a: 0.012, q: 2.4 });
    if (fort) concertDuMonde.lueur(p, t, '#ffe38a');
  } else if (k === 'frog' || k === 'crapaud' || k === 'dendrobate') {
    if (!(fort || s === b - q)) return;
    const f = mtof(muAc(A, c, fort ? 0 : 1));
    for (let i = 0; i < 2; i++)
      tone('sawtooth', f * (k === 'dendrobate' ? 6 : 1.02), f * (k === 'dendrobate' ? 6.2 : 0.94), t + i * 0.07, 0.07, 0.024 * v, M, {
        lp: k === 'dendrobate' ? 3400 : 780,
        bp: 1,
        q: 4,
        a: 0.006
      });
    concertDuMonde.lueur(p, t, '#c8f08a');
  } else if (k === 'pas') {
    if (on) {
      tone('sine', fort ? 96 : 128, fort ? 62 : 88, t, 0.16, (fort ? 0.05 : 0.026) * v, M, { a: 0.004, glide: 0.07 });
      hiss(t, 0.05, 0.005 * v, 'lowpass', 900, M, { a: 0.006 });
      if (fort) concertDuMonde.lueur(p, t, '#e8d0a0');
    }
  } else if (on || s === 1 || s === b / 2 + 1) {
    const f = fort ? 780 : 1040;
    tone('triangle', f, f * 0.82, t, 0.055, (fort ? 0.03 : 0.017) * v, M, { a: 0.002, glide: 0.03 });
    if (fort) concertDuMonde.lueur(p, t, '#ffd0a0');
  }
}

{
  const s = $('czpMu');
  if (s) {
    const e = document.createElement('p');
    e.id = 'ccQ';
    e.hidden = true;
    e.setAttribute('role', 'status');
    s.closest('label').after(e);
    const y = document.createElement('style');
    y.textContent =
      '#ccQ{margin:0;grid-column:1/-1;flex-basis:100%;font-size:14px;line-height:1.45;color:inherit;opacity:.85}#ccQ[hidden]{display:none}';
    document.head.appendChild(y);
  }
}
concertDuMonde.brancher();
