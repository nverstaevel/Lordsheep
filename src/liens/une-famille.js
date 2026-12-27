/* ================= v342 : une famille, d'année en année =================
   Il y a une famille que la planète regarde un peu plus que les autres. À chaque saison elle en retient une phrase : qui est né, qui boite, qui mène, qui n'est plus là.
   On y revient de loin en loin pendant la balade, et la page d'une vie raconte leurs années. Quand la mère s'endort, l'histoire continue avec sa fille. */
class UneFamille extends Systeme {
  t = 5;
  st = { lignes: 0, reunions: 0, relais: 0 };

  constructor() {
    super('FAM');
  }

  recommencer() {
    this.t = 5;
    this.sa = null;
    for (const k in this.st) this.st[k] = 0;
  }

  /* la mère dont on suit les années */
  ancre() {
    const m = memoireDePlanete.m,
      F = m.fml,
      i = F && quiPorteLeNumero(F.id);
    if (i && i.mo === undefined) return i;
    if (i) {
      const S = enfantsDe(i).filter(j => j.mo === undefined),
        h = S.find(j => j.s === 'f') || S[0];
      if (h) {
        F.id = h.id;
        this.st.relais++;
        this.ecrire(`${i.n} n’est plus là. ${h.n} connaît ses chemins.`);
        return h;
      }
    }
    /* celle qui a déjà la plus grande famille, de préférence chez les bêtes que l'on croise souvent */
    let b = null,
      bn = -1;
    for (const k of ['sheep', 'deer', 'eleph', 'wolf', 'fox'])
      for (const j of memoireDePlanete.vivants(k)) {
        const n =
          enfantsDe(j).filter(x => x.mo === undefined).length * 2 +
          parentsDe(j).length +
          (j.s === 'f' ? 1.5 : 0) +
          (j.vu ? 1 : 0) -
          /* une histoire qui commence, pas une qui finit */
          4 * Sphere.adoucir(0.45, 0.8, memoireDePlanete.vieillir(j) / MEI[k].v) +
          (k === 'sheep' || k === 'deer' ? 1 : 0);
        if (n > bn) {
          bn = n;
          b = j;
        }
      }
    if (!b) return null;
    m.fml = { id: b.id, de: m.an, L: i && F ? F.L.slice(-4) : [] };
    memoireDePlanete.sale = 1;
    return b;
  }

  /* elle, son compagnon, ses petits, et les petits de ses filles */
  siens(i) {
    const E = enfantsDe(i);
    return [i, quiPorteLeNumero(i.co), ...E, ...E.flatMap(enfantsDe)].filter((j, n, L) => j && j.mo === undefined && L.indexOf(j) === n);
  }

  ecrire(t) {
    const F = memoireDePlanete.m.fml;
    if (!F || (F.L.length && F.L[F.L.length - 1].t === t)) return;
    F.L.push({ a: memoireDePlanete.m.an, s: ecosysteme.si, t });
    if (F.L.length > 24) F.L.splice(0, F.L.length - 24);
    memoireDePlanete.sale = 1;
    this.st.lignes++;
  }

  vivre(dt) {
    if (relief.play || !memoireDePlanete.on || (this.t -= dt) > 0) return;
    this.t = 5;
    const i = this.ancre();
    if (!i) return;
    const cle = memoireDePlanete.m.an * 4 + ecosysteme.si;
    if (this.sa === null || this.sa === undefined) this.sa = cle;
    else if (this.sa !== cle) {
      this.sa = cle;
      this.raconterSaison(i);
    }
    this.reunir(i);
  }

  /* une seule phrase par saison, la plus vraie */
  raconterSaison(i) {
    const S = this.siens(i),
      an = memoireDePlanete.m.an,
      ne = S.filter(j => j !== i && an - j.ne < 1),
      bl = S.find(j => j.bl),
      nb = S.length,
      e = this.corps(i.id),
      T = [];
    if (ne.length) T.push(ne.length > 1 ? `${ne[0].n} et ${ne[1].n} apprennent à suivre.` : `${ne[0].n} apprend à suivre.`);
    if (bl) T.push(`${bl.n} boite. On marche au pas de ${bl.n}.`);
    if (e && e.vag > 0.5) T.push(`${i.n} se couche plus souvent. Les autres attendent.`);
    if (!T.length)
      T.push(
        pick(
          [
            [`L’herbe est haute. ${i.n} ne lève plus la tête.`, `${i.n} montre l’endroit où elle est la plus tendre.`],
            [`Trop chaud. ${i.n} connaît une ombre.`, `L’été passe, ${nb > 1 ? 'tous couchés' : 'couché' + meE(i)} dans la même ombre.`],
            [`Les feuilles tombent sur ${nb > 1 ? 'leurs' : 'son'} dos.`, `${i.n} écoute la forêt changer.`],
            [
              `Il neige. ${nb > 1 ? 'Ils dorment serrés.' : i.n + ' dort au bord des autres.'}`,
              `${i.n} gratte la neige. En dessous, c’est encore vert.`
            ]
          ][ecosysteme.si]
        )
      );
    this.ecrire(T[0]);
  }

  corps(id) {
    for (const e of memoireDePlanete.P.values()) if (e && e.me && e.me.id === id) return e;
    return null;
  }

  /* le soir, ceux de la famille se rapprochent */
  reunir(i) {
    this.cd = (this.cd ?? 30) - 5;
    if (this.cd > 0) return;
    const e = this.corps(i.id),
      k = e && Retrouvailles.espece(e);
    if (!k || e.p.dot(contemplation.vc) < 0.75 || !Retrouvailles.libre(k, e)) return;
    const o = this.siens(i)
      .map(j => j !== i && this.corps(j.id))
      .find(
        x =>
          x && !x.lamb && !x.fa && !x.petit && Sphere.distance(x.p, e.p) < 0.3 && Retrouvailles.espece(x) === k && Retrouvailles.libre(k, x)
      );
    if (!o) return;
    const soir = e.p.dot(directionDuSoleil) < 0.4,
      c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, e, soir && k !== 'fox' ? 'blotti' : 'ami', { o });
    if (!c) return;
    c.fam = 1;
    this.cd = rnd(60, 110);
    this.st.reunions++;
  }

  /* dans la page d'une vie, pour tous ceux de la famille */
  page(i) {
    const F = memoireDePlanete.m.fml,
      a = F && quiPorteLeNumero(F.id);
    if (!a || !F.L.length || !this.siens(a).includes(i)) return '';
    let an = null,
      h = '<h4 class="bkh">Leurs années</h4>';
    for (const l of F.L.slice(-12)) {
      if (l.a !== an) h += `${an === null ? '' : '</p>'}<p><small>An ${l.a}</small><br>`;
      else h += ' ';
      an = l.a;
      h += enTexteSur(l.t);
    }
    return h + '</p>';
  }

  /* la balade repasse les voir */
  signaler(L) {
    const F = memoireDePlanete.on && memoireDePlanete.m.fml,
      e = F && this.corps(F.id);
    if (e && e.p.dot(directionDuSoleil) > 0) L.push({ k: e.me.k, p: e.p, d: 14, w: 2.6 });
  }
}
const uneFamille = new UneFamille();
uneFamille.brancher();
