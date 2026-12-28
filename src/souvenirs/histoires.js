/* ================= v155 : les histoires =================
   Suivre un animal, du matin au matin suivant. Rien n'est inventé d'avance : la planète regarde ce qu'il fait, qui il croise, le temps qu'il fait, et en tire quelques phrases.
   À la fin on peut relire sa journée, et la garder. */
class Histoires extends Systeme {
  on = 0;
  e = null;
  i = null;
  L = [];
  c0 = 0;
  cat = '';
  ct = 0;
  nx = 0;
  ev = [];
  pool = {};
  vus = null;
  fin = 0;
  h = '';
  der = 0;
  st = {};

  constructor() {
    super('HIS');
  }

  recommencer() {
    if (this.on) {
      this.on = 0;
      document.body.classList.remove('his');
    }
    this.st = {};
    $('his').classList.remove('on');
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const e = this.e,
      i = this.i;
    if (i.mo !== undefined) {
      this.noter(`${i.n} s’est couché${meE(i)}, et ne s’est pas relevé${meE(i)}. L’herbe le sait déjà.`);
      this.finir(1);
      return;
    }
    if (!memoireDePlanete.P.has(e.p)) {
      this.finir(1);
      return;
    }
    if (!confortDeVue.fol || confortDeVue.fol.p !== e.p) {
      if ((this.te += dt) > 3) this.finir(1);
      return;
    }
    this.te = 0;
    this.nx -= dt;
    this.tx = (this.tx || 0) - dt;
    if (this.tx <= 0) {
      this.tx = 1;
      const o = contemplation.lookAll().find(o => o.p === e.p);
      this.txt = o ? o.t : '';
      if (this.pe0 !== undefined) this.pe = this.pe0;
      this.pe0 = e.p.dot(directionDuSoleil);
    }
    const c = this.chat(e, i);
    this.n[c] = (this.n[c] || 0) + dt;
    if (c !== this.cw) {
      this.cw = c;
      this.ct = 0;
    } else this.ct += dt;
    const u = (heureDuMonde - this.c0) / 90;
    if (u >= 1 && this.nx <= 0) {
      this.finir();
      return;
    }
    if ((u > 0.94 && this.nx > 0) || u > 0.97) return;
    const pl = Planete.pleut(e.p);
    if (pl !== this.pl && this.nx < 5 && !hiMer(i)) {
      const k = pl ? (ecosysteme.si === 3 ? 'neige' : 'pluie') : ecosysteme.si === 3 ? '' : 'fin';
      this.pl = pl;
      if (k) return this.noter(this.mots(this.choisir('t' + k, HIT[k])));
    }
    if (this.nx > 0) return;
    /* d'abord ce qui vient d'arriver, puis qui passe, puis ce qu'il fait */
    const E = this.ev.shift();
    if (E && !/^(hidebut|hifin|pm|am(?!itie)|cc)/.test(E)) {
      this.evn++;
      const B = PAGES_DU_CARNET['s_' + E];
      if (B) return this.noter(`${B[2]}${/[.!?…]$/.test(B[2]) ? '' : '.'} ${B[3]}`);
    }
    if ((this.am = (this.am || 0) - 1) <= 0) {
      let b = null,
        bd = 0.032;
      for (const x of memoireDePlanete.P.values()) {
        if (x === e || !x.me || x.me.mo !== undefined || this.vus.has(x.me.id)) continue;
        const d = Sphere.distance(x.p, e.p);
        if (d < bd) {
          bd = d;
          b = x;
        }
      }
      if (b) {
        this.vus.add(b.me.id);
        this.am = 2;
        const j = b.me,
          m = j.k === i.k;
        if (m) this.ami = j.n;
        const peur = HIC.has(j.k) && !HIC.has(i.k),
          faim = HIC.has(i.k) && !HIC.has(j.k);
        return this.noter(
          this.mots(
            this.choisir(
              m ? 'ra' : peur ? 'rp' : faim ? 'rf' : 'rr',
              m
                ? [
                    '{N} retrouve {a}. Ils ne se disent rien, c’est entendu.',
                    '{a} est là aussi. {N} se rapproche un peu.',
                    '{N} et {a} regardent dans la même direction.'
                  ]
                : peur
                  ? [`{a}, ${meUn(j)}, n’est pas loin. {N} le sait, et fait semblant de ne pas le savoir.`]
                  : faim
                    ? [`{N} a vu {a}, ${meUn(j)}. {a} aussi a vu.`]
                    : [`{N} croise {a}, ${meUn(j)}. Chacun garde son chemin.`, `Voilà {a}, ${meUn(j)}. On se connaît de vue.`]
            ),
            { a: j.n }
          )
        );
      }
    }
    if (!this.lu && e.p.dot(directionDuSoleil) < -0.3 && Math.random() < 0.5) {
      this.lu = 1;
      return this.noter(this.mots(HIT.lune[0]));
    }
    if (leVent > 1.7 && !this.vv) {
      this.vv = 1;
      return this.noter(this.mots(HIT.vent[0]));
    }
    if (this.ct > 2.2 && (c !== this.cat || this.ct > 24)) {
      this.cat = c;
      if (this.ct > 24) this.ct = 3;
      this.noter(this.mots(this.choisir('c' + c, HIMO[c] || HIMO.regarde)));
    }
  }

  dessiner() {
    if ((this.fb = (this.fb || 0) + 1) % 3 === 0) this.bout();
  }

  choisir(k, T) {
    let P = this.pool[k];
    if (!P || !P.length) {
      P = this.pool[k] = T.slice();
      for (let i = P.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [P[i], P[j]] = [P[j], P[i]];
      }
    }
    return P.pop();
  }

  mots(t, x = {}) {
    const i = this.i,
      el = i.s === 'f' ? 'elle' : 'il',
      nom = this.der++ % 3 === 0 || this.L.length < 2;
    let s = t
      .replace(/\{N\}/g, (m, p) => {
        const w = nom ? i.n : el;
        return p === 0 ? w[0].toUpperCase() + w.slice(1) : w;
      })
      .replace(/de \{n\}/g, avecDe(i.n))
      .replace(/\{n\}/g, i.n)
      .replace(/\{e\}/g, meE(i))
      .replace(/\{a\}/g, x.a || '');
    return s.replace(/([.!?] )([a-zé])/g, (m, a, b) => a + b.toUpperCase());
  }

  heure() {
    const e = this.e.p.dot(directionDuSoleil);
    if (e < -0.12) return 'nuit';
    if (e < 0.16) return this.pe === undefined || e > this.pe ? 'aube' : 'soir';
    if (e > 0.72) return 'midi';
    return e > this.pe ? 'matin' : 'aprem';
  }

  /* ce qu'il est en train de faire */
  chat(e, i) {
    const s = String(e.st || ''),
      t = this.txt || '';
    if (hiMer(i)) return 'nage';
    if (/sleep|dort|dodo|sieste/.test(s) || /\b(dort|dorment|somnole|sommeil)/i.test(t)) return 'dort';
    if (/^(rest|couche)$/.test(s)) return 'dort';
    if (/drink|boit|boire/.test(s) || /\bboit\b/i.test(t)) return 'boit';
    if (HIC.has(i.k)) {
      if (/hunt|stalk|pounce|chasse|affut|guette/.test(s)) return 'chasse';
      if (/eat|feast|mange|fish/.test(s)) return 'mange';
    } else if (/graze|broute|eat|mange/.test(s)) return 'broute';
    if (/flee|fuit|run|galop/.test(s)) return 'court';
    if (e.moving || /walk|marche|va|roam/.test(s)) return 'marche';
    if (!HIC.has(i.k) && (e.gz > 0.5 || /pait/.test(s))) return 'broute';
    return 'regarde';
  }

  noter(t, titre) {
    const h = this.heure(),
      el = $('his');
    let s = t;
    if (h !== this.h && !titre) {
      const c = this.choisir('h' + h, HIH[h]);
      this.h = h;
      s =
        c +
        ', ' +
        (memoireDePlanete.m.A.some(j => t.startsWith(j.n + ' ') || t.startsWith(j.n + ',')) ? t : t[0].toLowerCase() + t.slice(1));
    }
    this.L.push(s);
    if (this.L.length > 26) this.L.splice(2, 1);
    el.classList.remove('on');
    clearTimeout(this.to);
    this.to = setTimeout(() => {
      el.innerHTML = '';
      if (titre) {
        const b = document.createElement('b');
        b.textContent = titre;
        el.appendChild(b);
      }
      el.appendChild(document.createTextNode(s));
      el.classList.add('on');
      clearTimeout(this.t2);
      this.t2 = setTimeout(() => el.classList.remove('on'), 5200 + s.length * 45);
    }, 650);
    this.nx = 10 + s.length * 0.03;
  }

  commencer(e) {
    if (!e || !e.me || this.on) return;
    this.on = 1;
    this.e = e;
    this.i = e.me;
    this.L = [];
    this.c0 = heureDuMonde;
    this.cat = '';
    this.ct = 0;
    this.ev = [];
    this.pool = {};
    this.vus = new Set();
    this.n = {};
    this.der = 0;
    this.vv = 0;
    this.am = 0;
    this.ami = null;
    this.evn = 0;
    this.pe = this.pe0 = undefined;
    this.te = 0;
    this.h = this.heure();
    this.pl = Planete.pleut(e.p);
    this.lu = 0;
    document.body.classList.add('his');
    $('poem').classList.remove('on');
    if (!confortDeVue.fol || confortDeVue.fol.p !== e.p) memoireDePlanete.aller(e.me.id);
    this.noter(HI1(e.me), `Une journée ${avecDe(e.me.n)}`);
    this.nx = 7;
    contemplation.evenement('hidebut', e.p);
    Carnet.remarquer('hidebut', e.p);
    this.bout();
  }

  finir(coupe) {
    if (!this.on) return;
    const i = this.i,
      n = this.n;
    if (!coupe) {
      let b = '',
        m = 0;
      for (const k in n)
        if (n[k] > m) {
          m = n[k];
          b = k;
        }
      const k =
        this.evn && Math.random() < 0.6
          ? 'ev'
          : this.ami && Math.random() < 0.6
            ? 'ami'
            : !this.ami && !this.evn && this.vus.size < 1
              ? 'seul'
              : HI9[b] && Math.random() < 0.7
                ? b
                : 'tout';
      this.noter(this.mots(this.choisir('9' + k, HI9[k]), { a: this.ami }));
    }
    this.on = 0;
    document.body.classList.remove('his');
    this.bout();
    if (this.L.length >= (coupe ? 4 : 3) && memoireDePlanete.m) {
      const h = { n: i.n, k: i.k, a: memoireDePlanete.m.an, s: ecosysteme.si, id: i.id, L: this.L.slice() };
      (memoireDePlanete.m.his = memoireDePlanete.m.his || []).push(h);
      if (memoireDePlanete.m.his.length > 12) memoireDePlanete.m.his.shift();
      memoireDePlanete.sale = 1;
      if (!coupe) {
        memoireDePlanete.noter('📜', `On a raconté une journée ${avecDe(i.n)}.`, i);
        contemplation.evenement('hifin', this.e.p);
        Carnet.remarquer('hifin', this.e.p);
        this.ou = setTimeout(() => {
          if (!this.on && $('czPanel').hidden && $('czJou').hidden && $('czBook').hidden && !document.hidden) hiLire(h);
        }, 8000);
      }
    }
  }

  bout() {
    const b = $('hisB'),
      f = confortDeVue.fol && memoireDePlanete.on && memoireDePlanete.P.get(confortDeVue.fol.p),
      ok = this.on || (f && f.me && !$('czFol').hidden);
    if (b.hidden === !!ok) b.hidden = !ok;
    if (!ok) return;
    geRond(b, this.on ? '⏹' : '📜', this.on ? 'Arrêter l’histoire' : 'Raconter sa journée');
    const v = $('czVieB'),
      a = $('czFol'),
      y = Math.round(a.offsetTop + a.offsetHeight + 8) + 'px';
    if (b.style.top !== y) b.style.top = y;
  }
}
const histoires = new Histoires();
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="his" aria-live="polite"></div><button id="hisB" class="czb" hidden></button><div id="hisP" class="czov" hidden><div class="czcard" role="dialog" aria-labelledby="hisT"><div class="head"><h2 id="hisT"></h2><button class="czb" id="hisX">Fermer</button></div><p class="czsmall" id="hisN"></p><div id="hisL"></div><div class="czvb" id="hisA"></div></div></div>'
);
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>#his{position:fixed;left:50%;bottom:max(34px,calc(env(safe-area-inset-bottom) + 24px));transform:translate(-50%,10px);width:max-content;max-width:min(92vw,600px);box-sizing:border-box;padding:14px 32px 16px;background:radial-gradient(closest-side,#0b1a2ea6 45%,#0b1a2e00);text-wrap:balance;text-align:center;font:italic calc(21px * var(--czt,1))/1.4 Fraunces,Georgia,"Times New Roman",serif;color:#fffaf0;text-shadow:0 1px 3px #0b1a2e,0 0 12px #0b1a2e;opacity:0;transition:opacity .9s ease,transform 1.2s ease;pointer-events:none;z-index:29}#his.on{opacity:1;transform:translate(-50%,0)}#his b{display:block;font:700 calc(13px * var(--czt,1))/1.5 inherit;font-style:normal;letter-spacing:.08em;opacity:.9}body.his #poem{display:none}#hisB{position:fixed;left:50%;transform:translateX(-50%);z-index:28;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}#hisB[hidden]{display:none}#hisL p{font:italic calc(18px * var(--czt,1))/1.55 Fraunces,Georgia,serif;margin:.35em 0;color:#2a2a35}#hisL p b{font-style:normal;font-size:.78em;letter-spacing:.05em;color:#6b5a48;display:block;margin-top:.7em}#hisL button{display:block;width:100%;text-align:left;margin:6px 0}@media (max-width:600px){#his{font-size:calc(18px * min(var(--czt,1),1.3));padding:12px 10px 14px;max-width:calc(100vw - 28px);bottom:max(92px,calc(env(safe-area-inset-bottom) + 84px))}}@media (max-height:480px){#his{font-size:calc(17px * min(var(--czt,1),1.2));max-width:min(calc(100vw - 180px),600px);bottom:max(14px,env(safe-area-inset-bottom))}}</style>`
);
/* ---------- les mots : {N} son nom ou il/elle, {e} l'accord ---------- */
const HIC = new Set(['wolf', 'fox', 'bear', 'jaguar', 'loupblanc', 'renardpolaire', 'harfang', 'lynx', 'cachalot', 'orque']),
  HIMO = {
    broute: [
      '{N} broute, toujours la même touffe, jusqu’à ce qu’elle soit parfaite.',
      '{N} choisit ses brins un par un.',
      '{N} mange en regardant ailleurs.',
      'Il y a mieux un peu plus loin. {N} y va, en mangeant.',
      '{N} n’a rien prévu d’autre que l’herbe, et cela suffit.'
    ],
    mange: [
      '{N} mange, sans lever la tête.',
      'Le repas est bon. {N} ne le dira à personne.',
      '{N} finit tout, puis vérifie qu’il ne reste rien.'
    ],
    boit: [
      '{N} boit longtemps. L’eau lui rend son visage.',
      'Trois gorgées, un regard, trois gorgées.',
      '{N} descend jusqu’à l’eau, et prend son temps.'
    ],
    dort: [
      '{N} s’endort d’un coup, comme on souffle une bougie.',
      '{N} dort. Une oreille reste de garde.',
      'Les pattes de {n} bougent un peu. Un rêve qui court.',
      '{N} ferme les yeux. Le reste peut attendre.',
      '{N} a trouvé un creux exactement à sa taille.'
    ],
    court: ['Soudain {N} court, et l’herbe s’écarte.', '{N} file sans se retourner.', 'Plus rien ne compte que les pattes. {N} court.'],
    chasse: [
      '{N} avance sans bruit. Quelqu’un, là-bas, n’a rien entendu.',
      '{N} s’arrête, une patte en l’air. Le vent est bon.',
      '{N} tente sa chance.'
    ],
    marche: [
      '{N} se met en route, sans dire où.',
      '{N} suit un chemin que d’autres pattes ont dessiné.',
      '{N} traverse, lentement, comme si la planète était à la bonne taille.',
      'Un pas, puis un autre. {N} connaît la suite.',
      '{N} change d’endroit, et c’est toute une décision.'
    ],
    nage: [
      '{N} glisse, et la mer se referme derrière.',
      '{N} remonte respirer, puis retourne à ses affaires.',
      '{N} écoute quelqu’un, très loin.',
      'Un battement lent, et cent mètres de bleu.'
    ],
    regarde: [
      '{N} ne fait rien, et le fait très bien.',
      '{N} regarde l’horizon, qui ne bouge pas non plus.',
      '{N} écoute quelque chose que nous n’entendons pas.',
      '{N} reste là. L’endroit a l’air de lui convenir.',
      'Le vent passe. {N} le laisse passer.'
    ]
  };
const HIH = {
  aube: ['Au petit matin', 'À l’aube', 'Avec les premières lueurs'],
  matin: ['Dans la matinée', 'Plus tard', 'Un peu après'],
  midi: ['Vers midi', 'Au plus haut du soleil'],
  aprem: ['L’après-midi', 'Un peu plus tard'],
  soir: ['Quand le soir tombe', 'À l’heure des longues ombres'],
  nuit: ['La nuit', 'Dans le noir', 'Plus tard dans la nuit']
};
const HIT = {
  pluie: ['La pluie trouve {n} dehors, et s’excuse à peine.', 'Il pleut. {N} secoue la tête, puis s’y fait.'],
  fin: ['La pluie s’arrête. {N} s’ébroue, et tout recommence.'],
  neige: ['Il neige sur le dos de {n}, qui ne s’en occupe pas.'],
  vent: ['Le vent se lève. {N} lui tourne le dos.'],
  lune: ['La lune monte. {N} a maintenant deux ombres.']
};
/* le portrait et la chute */
const HI1 = i => {
  const a = memoireDePlanete.vieillir(i),
    j = memoireDePlanete.jeune(i),
    v = meVieux(i);
  return `Voici ${i.n}, ${meUn(i)}${j ? ', qui apprend encore tout' : v ? ', qui a déjà tout vu' : a > 1 ? `, ${a} ans` : ''}.`;
};
const HI9 = {
  dort: ['Ce fut une longue journée. {N} en a surtout dormi, et n’en regrette rien.'],
  broute: ['Au bout du compte : de l’herbe. {N} recommencera demain.', 'L’herbe repoussera. {N} aussi, à sa manière.'],
  marche: ['{N} a fait un grand tour, pour revenir presque au même endroit.'],
  seul: ['{N} n’a croisé personne aujourd’hui, sauf nous.'],
  ami: ['Demain, {N} retrouvera {a}. C’est déjà une bonne raison de se lever.'],
  ev: ['Voilà. Une journée ordinaire, sauf un instant. {N} ne sait pas que c’était beau.'],
  tout: ['Et la planète a fait un tour de plus, avec {n} dessus.', 'Rien de grand ne s’est passé. C’était très bien.']
};

const hiMer = i => i.k === 'whale' || i.k === 'cachalot';

/* ---------- relire ---------- */
function hiLire(h) {
  const m = memoireDePlanete.m;
  $('hisP').hidden = false;
  const L = $('hisL'),
    A = $('hisA');
  L.innerHTML = '';
  A.innerHTML = '';
  const bt = (t, f) => {
    const b = document.createElement('button');
    b.className = 'czb';
    b.textContent = t;
    b.addEventListener('click', f);
    return b;
  };
  if (h) {
    $('hisT').textContent = `Une journée ${avecDe(h.n)}`;
    $('hisN').textContent = `${['Printemps', 'Été', 'Automne', 'Hiver'][h.s]}, ${enOrdinal(h.a)} année`;
    for (const t of h.L.filter(t => modeEnfants.convient(t))) {
      const p = document.createElement('p');
      p.textContent = t;
      L.appendChild(p);
    }
    if ((m.his || []).length > 1) A.appendChild(bt('📜 Les autres histoires', () => hiLire()));
    if (navigator.clipboard)
      A.appendChild(
        bt('Copier le texte', ev => {
          navigator.clipboard
            .writeText(`Une journée ${avecDe(h.n)}\n\n${h.L.join('\n')}`)
            .then(() => {
              ev.target.textContent = 'Copié';
            })
            .catch(() => {});
        })
      );
    if (memoireDePlanete.m && [...memoireDePlanete.P.values()].some(e => e.me && e.me.id === h.id))
      A.appendChild(
        bt('👁 Aller le voir', () => {
          fermerLHistoire();
          memoireDePlanete.aller(h.id);
        })
      );
  } else {
    const H = ((m && m.his) || []).slice().reverse();
    $('hisT').textContent = 'Les histoires';
    $('hisN').textContent = H.length
      ? 'Les journées déjà racontées. Une page par animal suivi.'
      : 'Aucune journée racontée pour le moment. On en commence une ?';
    for (const x of H)
      L.appendChild(
        bt(
          `${MEI[x.k] ? MEI[x.k].e : '📜'} Une journée ${avecDe(x.n)} · ${['printemps', 'été', 'automne', 'hiver'][x.s]}, ${enOrdinal(x.a)} année`,
          () => hiLire(x)
        )
      );
    A.appendChild(
      bt('✍️ Raconter une journée', () => {
        fermerLHistoire();
        ouvrirLaPause(false);
        histoires.commencer(hiQui());
      })
    );
  }
  $('hisX').focus();
}
function fermerLHistoire() {
  $('hisP').hidden = true;
}
/* qui suivre, quand on ne choisit pas : un favori, sinon le plus proche à terre */
function hiQui() {
  let b = null,
    bs = -9;
  for (const e of memoireDePlanete.P.values()) {
    if (!e.me || e.me.mo !== undefined || e.tan) continue;
    const s = e.p.dot(contemplation.vc) + (e.me.fav ? 1 : 0) + (Horloge.faitNuit(e.p) ? -0.3 : 0) + Math.random() * 0.25;
    if (s > bs) {
      bs = s;
      b = e;
    }
  }
  return b;
}

$('hisB').addEventListener('click', () => {
  clearTimeout(histoires.ou);
  if (histoires.on) histoires.finir(1);
  else histoires.commencer(confortDeVue.fol && memoireDePlanete.P.get(confortDeVue.fol.p));
});
$('hisX').addEventListener('click', fermerLHistoire);
$('hisP').addEventListener('click', e => {
  if (e.target === $('hisP')) fermerLHistoire();
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('hisP').hidden) fermerLHistoire();
});
$('czpJou').insertAdjacentHTML('afterend', '<button id="czpHis">📜 Les histoires</button>');
$('czpHis').addEventListener('click', () => {
  ouvrirLaPause(false);
  hiLire();
});
histoires.brancher();
