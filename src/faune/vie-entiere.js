/* ================= v121 : une vie entière =================
   Chaque bête qui porte un nom retient où elle a passé ses saisons. Sa page raconte ces lieux ; son film y retourne, l'un après l'autre.
   Et là où quelqu'un s'est endormi, des fleurs blanches poussent au printemps. */
const VTN = { pas: 220, fl: 14 },
  vtOr = Forme.enNombre(
    Forme.sphere(0.0085, 7, 5),
    VTN.pas,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 })
  ),
  vtFl = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4].flatMap(i => {
        const a = i * 2.5,
          r = 0.012 + 0.009 * (i % 3),
          x = Math.cos(a) * r,
          z = Math.sin(a) * r,
          h = 0.03 + 0.009 * (i % 3);
        return [
          [Forme.cylindre(0.0013, 0.0018, h, 4), '#5f9a48', Forme.place(x, h / 2, z)],
          [Forme.sphere(0.0062, 7, 4), '#ffffff', Forme.place(x, h, z, 1.25, 0.55, 1.25)],
          [Forme.sphere(0.0026, 5, 4), '#ffd45a', Forme.place(x, h + 0.0032, z)]
        ];
      })
    ),
    VTN.fl
  );
for (const m of [vtOr, vtFl]) Z2M.push(m);
class VieEntiere extends Systeme {
  t = 0;
  T = [];
  D = [];
  st = {};

  constructor() {
    super('VT');
  }

  recommencer() {
    this.t = 1;
    this.D = [];
    this.T = [];
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play || (this.t -= dt) > 0) return;
    this.t = 4;
    if (ecosysteme.f > 0.35)
      for (const e of memoireDePlanete.P.values()) if (e.me && e.me.mo === undefined && isFinite(e.p.x)) vtNote(e.me, e.p);
    for (const i of memoireDePlanete.m.A)
      if (i.fav && i.mo !== undefined && !i.ad) {
        i.ad = 1;
        memoireDePlanete.sale = 1;
        contemplation.noteQ.unshift(`♥ ${i.n} s’est endormi${meE(i)}. Le film de sa vie est dans le journal`);
      }
    this.D = memoireDePlanete.m.A.filter(
      i => i.mo !== undefined && i.V && i.V.length && !['mer', 'glace', 'eau'].includes(i.V[i.V.length - 1][4])
    )
      .sort((a, b) => (b.fav || 0) - (a.fav || 0) || b.mo - a.mo)
      .slice(0, VTN.fl)
      .map(i => {
        const v = i.V[i.V.length - 1],
          p = vtP(v.slice(1, 4));
        return {
          i,
          p,
          h: Sphere.decalerVers(p, vtP([-v[3], v[1], v[2]]), 0.1)
            .sub(p)
            .normalize()
        };
      })
      .filter(o => Planete.altitude(o.p) > 0.004);
  }

  dessiner(rdt, now) {
    let n = 0;
    if (guideDiscret.film && guideDiscret.on)
      for (const o of this.T) {
        if (o.k > guideDiscret.i || o.p.dot(contemplation.vc) < 0.3) continue;
        const s = (o.k < guideDiscret.i ? 0.62 : 1) * (0.8 + 0.35 * Math.sin(now * 3 - o.u * 14));
        Dessin.repereEn(o.p, tgFixe(o.p), Planete.rayonDuSol(o.p) + 0.02, 1.6 * s);
        vtOr.setMatrixAt(n, _zM);
        vtOr.setColorAt(n++, _zc.set(o.k < guideDiscret.i ? '#ffe9b0' : '#fff6dc'));
      }
    vtOr.count = n;
    vtOr.instanceMatrix.needsUpdate = true;
    if (vtOr.instanceColor) vtOr.instanceColor.needsUpdate = true;
    let f = 0;
    if (memoireDePlanete.on && !relief.play && positionDeVue.d < 19) {
      const s = ecosysteme.si,
        k = s === 0 ? clamp((ecosysteme.f - 0.1) / 0.3, 0, 1) : s === 1 ? 1 : s === 2 ? 1 - clamp((ecosysteme.f - 0.3) / 0.4, 0, 1) : 0;
      if (k > 0.03)
        for (const o of this.D)
          if (o.p.dot(contemplation.vc) > 0.5) {
            Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.002, 1.7 * k, 0.05 * leVent * Math.sin(now * 1.7 + o.i.id));
            vtFl.setMatrixAt(f++, _zM);
            if (positionDeVue.d < 14 && o.p.dot(contemplation.vc) > 0.998 && !o.vu) {
              o.vu = 1;
              this.noter('vtfleurs', o.p);
            }
          }
    }
    vtFl.count = f;
    vtFl.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    if (ecosysteme.si < 2)
      for (const o of this.D)
        L.push({ k: 'vtfleurs', p: o.p, o, t: `Des fleurs blanches. ${o.i.n} s’est endormi${meE(o.i)} ici, la ${meOrd(o.i.mo)} année` });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  film(id) {
    const i = vlVia(id),
      L = i && vtPlans(i);
    if (!L || !L.length) return;
    $('czVie').hidden = true;
    if (!$('czJou').hidden) memoireDePlanete.ouvrir(false);
    czPanel(false);
    if (guideDiscret.on) guideDiscret.aller(0);
    if (anneeEntiere.on) uaStop();
    if (plongee.on) plongee.sortir();
    if (vieNocturne.on) vieNocturne.sortir();
    Regard.suivre(null);
    guideDiscret.L = L.map(x => [x.t, x.s, x.p, 13.4]);
    guideDiscret.film = id;
    guideDiscret.on = 1;
    guideDiscret.i = -1;
    guideDiscret.t = 0;
    guideDiscret.ch0 = musique.ch;
    $('gu').hidden = false;
    $('gu').setAttribute('aria-label', 'Le film ' + meDe(i.n));
    document.body.classList.add('gu');
    /* la trace : un fil de lumière d'un lieu à l'autre */
    this.T = [];
    for (let k = 1; k < L.length; k++) {
      const a = L[k - 1].p,
        b = L[k].p,
        n = Math.max(2, Math.min(40, Math.round(Sphere.distance(a, b) / 0.035)));
      for (let j = 0; j < n && this.T.length < VTN.pas; j++)
        this.T.push({
          k,
          u: j / n,
          p: a
            .clone()
            .lerp(b, j / n)
            .normalize()
        });
    }
    guSuite();
    this.noter('vtfilm', L[0].p);
  }

  finir() {
    guideDiscret.film = 0;
    this.T = [];
    $('gu').setAttribute('aria-label', 'La visite guidée');
  }
}
const vieEntiere = new VieEntiere();
const vtQ = p => [Math.round(p.x * 1e3), Math.round(p.y * 1e3), Math.round(p.z * 1e3)],
  vtP = q => new V3(q[0], q[1], q[2]).normalize();
const VTL = {
    jungle: 'sous les grands arbres',
    glace: 'sur la glace',
    mer: 'au large',
    eau: 'au bord du lac',
    mont: 'dans la montagne',
    savane: 'dans la savane',
    sable: 'dans le sable',
    foret: 'dans la forêt',
    herbe: 'dans la prairie'
  },
  VTS = ['printemps', 'été', 'automne', 'hiver'];
/* une saison, un lieu ; les vies longues gardent leurs débuts et leurs dernières saisons */
function vtNote(i, p) {
  const V = i.V || (i.V = []),
    c = memoireDePlanete.m.an * 4 + ecosysteme.si,
    d = V[V.length - 1];
  if (d && d[0] === c) return;
  V.push([c, ...vtQ(p), Planete.pays(p)]);
  const cap = i.fav ? 24 : 10;
  while (V.length > cap) V.splice(1 + 2 * Math.floor((Math.random() * (V.length - 3)) / 2), 1);
  memoireDePlanete.sale = 1;
}

/* ---------- le film ---------- */
function vtPlans(i) {
  const n = i.n,
    L = [],
    V = i.V || [],
    e = vlVif(i.id),
    quand = (c, v) => {
      const an = Math.floor(c / 4),
        a = an - i.ne;
      return a < 1
        ? `${cap(VTS[c % 4])} de sa naissance`
        : a === 1
          ? `${cap(VTS[c % 4])}, un an après`
          : `${cap(VTS[c % 4])} de ses ${meAns(a)}`;
    };
  let u = null;
  const met = (t, s, p, c, w) => L.push({ t, s, p, c, w });
  V.forEach((v, k) => {
    const p = vtP(v.slice(1, 4)),
      pr = k === 0 || k === V.length - 1,
      neuf = !u || u[4] !== v[4],
      loin = !u || Sphere.distance(vtP(u.slice(1, 4)), p) > 0.12;
    if (k && !neuf && !loin && (k < V.length - 1 || i.mo !== undefined || e)) return;
    if (k === 0) {
      const pa = i.me && vlVia(i.me);
      met(
        `🌱 ${n}`,
        Math.floor(v[0] / 4) - i.ne < 1
          ? `Les premiers jours, ${VTL[v[4]] || 'ici'}${pa ? ', tout près ' + meDe(pa.n) : ''}`
          : `${quand(v[0])}, ${VTL[v[4]] || 'ici'}`,
        p,
        v[0],
        9
      );
    } else
      met(
        `${quand(v[0])}`,
        `${cap(VTL[v[4]] || 'ici')}${neuf ? ', pour la première fois' : ''}`.replace(/^(.*), pour la première fois$/, (m, a) =>
          V.slice(0, k).some(x => x[4] === v[4]) ? a : m
        ),
        p,
        v[0],
        (neuf ? 3 : 0) + (loin ? 2 : 0) + (pr ? 1 : 0)
      );
    u = v;
  });
  for (const h of i.H || []) {
    const B = PAGES_DU_CARNET['s_' + h.k];
    if (B && h.q)
      met(`${B[1]} ${B[2]}`, `${quand(h.a * 4 + h.s)}, ${VTL[Planete.pays(vtP(h.q))] || 'ici'}`, vtP(h.q), h.a * 4 + h.s + 0.5, 6);
  }
  while (L.length > 8) {
    let m = 0;
    L.forEach((x, k) => {
      if (x.w < L[m].w || (x.w === L[m].w && k % 2)) m = k;
    });
    L.splice(m, 1);
  }
  L.sort((a, b) => a.c - b.c);
  if (i.mo !== undefined) {
    const v = V[V.length - 1];
    if (v)
      met(
        `🍂 ${n} s’est endormi${meE(i)} ici`,
        `La ${meOrd(i.mo)} année. Au printemps, il y pousse des fleurs`,
        vtP(v.slice(1, 4)),
        1e9,
        9
      );
  } else if (e) met(`${MEI[i.k].e} Et maintenant`, `${n} est là. La suite n’est pas encore écrite`, e.p, 1e9, 9);
  return L;
}

/* ---------- suivre un petit, depuis le début ---------- */
function vtPetit() {
  memoireDePlanete.relier();
  const L = [...memoireDePlanete.P.values()]
    .filter(e => e.me && e.me.mo === undefined && isFinite(e.p.x) && !(e.k <= 0))
    .sort((a, b) => (b.petit ? 1 : 0) - (a.petit ? 1 : 0) || b.me.ne - a.me.ne);
  const e = L.find(e => !e.me.fav) || L[0];
  if (!e) {
    czPanel(false);
    contemplation.noteQ.unshift('Personne pour le moment. Revenez au printemps');
    return;
  }
  const i = e.me;
  i.fav = 1;
  memoireDePlanete.sale = 1;
  vtNote(i, e.p);
  memoireDePlanete.aller(i.id);
  contemplation.noteQ.unshift(
    `♥ ${i.n}, ${meMot(i)} ${memoireDePlanete.vieillir(i) < 1 ? 'de l’année' : 'de ' + meAns(memoireDePlanete.vieillir(i))}. Sa vie s’écrit dans le journal`
  );
  vieEntiere.noter('vtpetit', e.p);
}
$('czvC').addEventListener('click', () => vieEntiere.film(reconnaissanceAnimaux.id));
$('czpPe').addEventListener('click', vtPetit);
vieEntiere.brancher();
