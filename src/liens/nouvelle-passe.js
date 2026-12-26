/* ================= v269 : la nouvelle passe =================
   Quelqu'un a vu le loup. Personne ne crie, et pourtant tout le pré le sait : les têtes se lèvent l'une après l'autre, en cercle, d'une espèce à l'autre. Puis elles se baissent, dans le même ordre. */
class NouvellesQuiPassent extends Systeme {
  V = [];
  t = 0;
  cd = 0;
  n = 0;

  constructor() {
    super('NVL');
  }

  recommencer() {
    this.V = [];
  }

  vivre(dt) {
    if (relief.play || !enContemplation()) return;
    this.cd -= dt;
    if ((this.t -= dt) <= 0) {
      this.t = 0.4;
      if (this.cd <= 0)
        for (const e of [...contemplation.walkers, ...betes.flock]) {
          if (!(e.al > 0) || e.nvl || e.p.dot(contemplation.vc) < 0.85) continue;
          e.nvl = 1;
          this.cd = 25;
          this.V.push({ p: e.p.clone(), e, r: 0, vus: new Set([e]), n: 0 });
          break;
        }
      for (const e of [...contemplation.walkers, ...betes.flock]) if (!(e.al > 0)) e.nvl = 0;
    }
    for (const v of this.V) {
      v.r += dt * 0.075;
      if (!v.L) v.L = nvlListe().filter(o => o.p && Sphere.distance(o.p, v.p) < 0.34);
      for (const o of v.L) {
        if (v.vus.has(o) || Sphere.distance(o.p, v.p) > v.r) continue;
        v.vus.add(o);
        if ((o.rg && o.rg.rn) || !(o.vp && o.rg)) continue;
        if (regMet(v.p, 0.85, o, 3.4, { pour: o })) v.n++;
      }
      if (v.n >= 4 && !v.dit) {
        v.dit = 1;
        this.n++;
        quatreBois.noter('nvronde', v.p, 240);
      }
    }
    this.V = this.V.filter(v => v.r < 0.34);
  }
}
const nouvellesQuiPassent = new NouvellesQuiPassent();
function nvlListe() {
  return [...betes.flock, ...contemplation.walkers, ...lapins, ...betes.foxes, ...CXK_tous()];
}
const CXK_tous = () => {
  const o = [];
  for (const k in MOUVEMENTS_DE_TOUS) {
    try {
      for (const e of MOUVEMENTS_DE_TOUS[k].L()) if (e && e.vp) o.push(e);
    } catch (x) {}
  }
  return o;
};

nouvellesQuiPassent.brancher();
