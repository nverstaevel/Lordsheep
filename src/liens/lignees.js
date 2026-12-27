/* ================= v172 : les lignées =================
   Un petit tient de sa mère la nuance de son poil, parfois son caractère, et maintenant on sait aussi qui est son père. La page d'une vie montre sa famille, des aïeux aux petits-enfants ; le journal suit les plus longues lignées. */
class Lignees extends Systeme {
  on = 1;
  st = {};
  t = 6;

  constructor() {
    super('LNG');
  }

  recommencer() {
    this.st = {};
    this.t = 6;
  }

  vivre(dt) {
    if (!this.on || !memoireDePlanete.on || relief.play || (this.t -= dt) > 0) return;
    this.t = 4;
    lnAccorde();
    const o = confortDeVue.fol && memoireDePlanete.P.get(confortDeVue.fol.p);
    if (o && o.me) {
      const P = parentsDe(o.me)
        .map(p => vlVif(p.id))
        .filter(Boolean);
      if (P.some(e => Sphere.distance(e.p, o.p) < 0.12)) {
        this.st.famille = (this.st.famille || 0) + 1;
        noterMouvementVu('lnfamille', o);
      }
    }
  }

  /* ce qu'on tient des siens */
  heriter(i, me) {
    if (!me || !this.on) return i;
    const pe = me.co !== undefined ? quiPorteLeNumero(me.co) : null;
    if (pe) i.pe = pe.id;
    const g = pe ? (me.g + pe.g) / 2 : me.g * 0.75,
      t = pe ? (me.t + pe.t) / 2 : me.t;
    i.g = +clamp(g + (Math.random() - 0.5) * 0.6, -1, 1).toFixed(2);
    i.t = +clamp(1 + (t - 1) * 0.8 + (Math.random() - 0.5) * 0.05, 0.92, 1.08).toFixed(3);
    const r = Math.random();
    if (r < 0.3) i.c = me.c;
    else if (pe && r < 0.5) i.c = pe.c;
    else {
      const gm = quiPorteLeNumero(me.me);
      if (gm && r < 0.62) i.c = gm.c;
    }
    return i;
  }
}
const lignees = new Lignees();
const quiPorteLeNumero = id => (id === undefined || id === null ? null : memoireDePlanete.m.A.find(i => i.id === id) || null),
  parentsDe = i => [quiPorteLeNumero(i.me), quiPorteLeNumero(i.pe)].filter(Boolean),
  enfantsDe = i => memoireDePlanete.m.A.filter(j => j.me === i.id || j.pe === i.id);

/* la profondeur d'une lignée, en remontant les mères et les pères */
function profondeurDeLignee(i, n = 0) {
  if (!i || n > 30) return 0;
  let b = 0;
  for (const p of parentsDe(i)) b = Math.max(b, profondeurDeLignee(p, n + 1));
  return b + 1;
}
function ancetresEnLigne(i) {
  const L = [i];
  let c = i,
    n = 0;
  while (n++ < 30) {
    const P = parentsDe(c);
    if (!P.length) break;
    c = P.sort((a, b) => profondeurDeLignee(b) - profondeurDeLignee(a))[0];
    L.unshift(c);
  }
  return L;
}
/* on n'oublie pas les aïeux de ceux qui vivent */
function lnGarde(D) {
  const S = new Set();
  for (const i of memoireDePlanete.m.A)
    if (i.mo === undefined) {
      let L = parentsDe(i);
      for (let n = 0; n < 4 && L.length; n++) {
        for (const p of L) S.add(p.id);
        L = L.flatMap(parentsDe);
      }
    }
  let n = 0;
  return i => (S.has(i.id) && ++n <= 60) || D.indexOf(i) >= D.length - 45;
}
/* à qui ressemble-t-il ? */
function lnAir(i) {
  const P = parentsDe(i),
    f = i.s === 'f',
    m = quiPorteLeNumero(i.me),
    p = quiPorteLeNumero(i.pe),
    gm = m && quiPorteLeNumero(m.me),
    S = [];
  if (m && Math.abs(m.g - i.g) < 0.16) S.push('le poil de sa mère');
  else if (p && Math.abs(p.g - i.g) < 0.16) S.push('le poil de son père');
  if (m && m.c === i.c) S.push(S.length && S[0].includes('mère') ? 'et son caractère' : 'le caractère de sa mère');
  else if (p && p.c === i.c) S.push(S.length && S[0].includes('père') ? 'et son caractère' : 'le caractère de son père');
  else if (gm && gm.c === i.c) S.push(`le caractère de sa grand-mère, ${gm.n}`);
  return P.length && S.length ? `${f ? 'Elle' : 'Il'} a ${S.join(S[1] && S[1].startsWith('et') ? ' ' : ', ')}.` : '';
}
/* la famille, dessinée en étages */
function lnHtml(i) {
  const P = parentsDe(i),
    G = [...new Set(P.flatMap(parentsDe))],
    F = P.length ? memoireDePlanete.m.A.filter(j => j !== i && P.some(p => j.me === p.id || j.pe === p.id)) : [],
    E = enfantsDe(i),
    PE = [...new Set(E.flatMap(enfantsDe))],
    co = quiPorteLeNumero(i.co);
  if (!P.length && !E.length && !co) return '';
  const tri = L =>
      L.slice()
        .sort((a, b) => (a.mo === undefined ? 0 : 1) - (b.mo === undefined ? 0 : 1) || b.ne - a.ne)
        .slice(0, 7),
    c = (j, x = '') =>
      `<button class="ln${j === i ? ' moi' : ''}${j.mo !== undefined ? ' fin' : ''}" data-v="${j.id}"${j === i ? ' aria-current="true"' : ''}><b>${enTexteSur(j.n)}</b><small>${x || (j.mo !== undefined ? '🍂 ' + enOrdinal(j.mo) + ' année' : memoireDePlanete.vieillir(j) < 1 ? 'né' + meE(j) + ' cette année' : meAns(memoireDePlanete.vieillir(j)))}</small></button>`,
    et = (t, L) => (L.length ? `<div class="lne"><span>${t}</span><div>${L.join('')}</div></div>` : ''),
    plus = (L, T) => (L.length > T.length ? [`<em>et ${L.length - T.length} autre${L.length - T.length > 1 ? 's' : ''}</em>`] : []),
    rang = (t, L) => {
      const T = tri(L);
      return et(t, [...T.map(j => c(j)), ...plus(L, T)]);
    };
  const n = profondeurDeLignee(i),
    air = lnAir(i);
  return (
    `<h4 class="bkh">Sa famille</h4>${n > 2 ? `<p>${enOrdinal(n)} génération de sa lignée.</p>` : ''}${air ? `<p>${enTexteSur(air)}</p>` : ''}<div class="lnA">` +
    rang('Aïeux', G) +
    rang(P.length > 1 ? 'Parents' : 'Mère', P) +
    et(co ? 'Le couple' : F.length ? 'Fratrie' : 'Ici', [c(i, 'sa page'), ...(co ? [c(co)] : []), ...(co ? [] : tri(F).map(j => c(j)))]) +
    (co ? rang('Fratrie', F) : '') +
    rang(E.length > 1 ? 'Ses petits' : 'Son petit', E) +
    rang('Les petits de ses petits', PE) +
    '</div>'
  );
}
/* dans le journal : les plus longues lignées */
function lnJour() {
  const L = [];
  for (const f of MEF) {
    let b = null,
      bn = 1;
    for (const i of memoireDePlanete.vivants(f.k)) {
      const n = profondeurDeLignee(i);
      if (n > bn) {
        bn = n;
        b = i;
      }
    }
    if (b) L.push([bn, f, b]);
  }
  L.sort((a, b) => b[0] - a[0]);
  if (!L.length) return '';
  return (
    '<h4 class="bkh">Les lignées</h4>' +
    L.slice(0, 6)
      .map(([n, f, b]) => {
        const C = ancetresEnLigne(b),
          S = C.length > 5 ? [C[0], null, ...C.slice(-3)] : C;
        return `<p><i>${f.e}</i>${S.map(j => (j ? (j === b ? `<b>${enTexteSur(j.n)}</b>` : enTexteSur(j.n)) : '…')).join(' › ')} <small>${n} générations</small></p>`;
      })
      .join('')
  );
}
/* une génération de plus : l'année s'en souvient */
function lnAnnee(n0) {
  for (const i of memoireDePlanete.m.A)
    if (i.ne === memoireDePlanete.m.an && i.id >= n0) {
      const n = profondeurDeLignee(i);
      if ([3, 5, 8, 12].includes(n)) {
        const C = ancetresEnLigne(i);
        memoireDePlanete.noter('🌳', `${i.n} est la ${enOrdinal(n)} génération depuis ${C[0].n}.`, i);
      }
    }
}
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.lnA{display:flex;flex-direction:column;gap:14px;margin:6px 0 12px}.lne{position:relative}.lne+.lne:before{content:"";position:absolute;left:50%;top:-14px;height:14px;border-left:2px solid #8a7a5c}.lne>span{display:block;text-align:center;font-size:13px;color:#5a4d36;margin-bottom:3px}.lne>div{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;border-top:2px solid #8a7a5c;padding-top:6px}.ln{font:inherit;font-size:14px;line-height:1.25;color:#2a2418;background:#fffaf0;border:2px solid #8a7a5c;border-radius:10px;padding:5px 9px;min-height:44px;max-width:46%;cursor:pointer;overflow-wrap:anywhere}.ln b,.ln small{display:block}.ln small{font-size:12px;color:#5a4d36}.ln.moi{background:#ffe9a8;border-color:#2a2418}.ln.fin{background:#ece7db;border-style:dashed}.lne em{align-self:center;font-size:13px;color:#5a4d36}</style>'
);
lignees.brancher();
/* une biche s'appelle comme une biche : on accorde le nom à la bête, tant qu'on ne s'y est pas attaché */
function lnAccorde() {
  for (const e of contemplation.walkers) {
    const i = e.me;
    if (e.kind !== 'deer' || !i || i.vu || i.fav || i.k !== 'deer') continue;
    const s = e.stag || e.male ? 'm' : 'f';
    if (i.s !== s) {
      i.s = s;
      i.n = memoireDePlanete.nommer(s);
      memoireDePlanete.sale = 1;
    }
  }
}
