/* ================= v337 : une blessure, une convalescence =================
   On n'échappe pas toujours sans mal. On boite, la tête salue à chaque pas, on se couche souvent. Les siens ralentissent, un ami vient lécher la patte.
   Et puis, un matin, on ne boite plus : cela mérite bien une gambade. */
class Blessures extends Systeme {
  t = 0;
  st = { blesses: 0, soins: 0, gueris: 0 };

  constructor() {
    super('BLE');
  }

  recommencer() {
    this.t = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* de 0 à 1 : combien la patte fait mal */
  static mal(e) {
    return e.me && e.me.bl ? e.me.bl.g : 0;
  }

  /* g : la gravité ; la bête doit avoir un nom pour que la planète s'en souvienne */
  blesser(e, g) {
    const i = e.me;
    if (modeEnfants.on || !i || i.bl || e.lamb || e.fa || e.petit || e.dead) return false;
    /* jamais deux à la fois dans un même pays : ce doit rester une histoire */
    for (const x of memoireDePlanete.P.values())
      if (x && x !== e && x.p && Blessures.mal(x) > 0.1 && Sphere.distance(x.p, e.p) < 0.8) return false;
    i.bl = { g, s: Math.random() < 0.5 ? -1 : 1, av: Math.random() < 0.6 ? 1 : 0 };
    memoireDePlanete.sale = 1;
    this.st.blesses++;
    return true;
  }

  vivre(dt) {
    if (relief.play || !memoireDePlanete.on || (this.t -= dt) > 0) return;
    this.t = 2;
    for (const e of memoireDePlanete.P.values()) {
      if (!e || !e.me || !e.me.bl || !e.p) continue;
      const b = e.me.bl,
        couche = e.rg && e.rg.f > 0.6;
      /* le repos soigne deux fois mieux que la marche */
      b.g = Math.max(0, Math.round(1000 * (b.g - 2 * (couche ? 1 / 170 : 1 / 340))) / 1000);
      if (b.g <= 0.02) this.guerir(e);
      else this.soigner(e, b);
    }
  }

  soigner(e, b) {
    b.v = (b.v ?? rnd(8, 20)) - 2;
    if (b.v > 0 || e.p.dot(contemplation.vc) < 0.8) return;
    b.v = 12;
    const k = Retrouvailles.espece(e);
    if (!k || !Retrouvailles.libre(k, e)) return;
    const L = (MOUVEMENTS[k] ? intemperies.famille(k) : MOUVEMENTS_DE_TOUS[k].L()).filter(
        x => x !== e && !x.lamb && !x.fa && !x.petit && !x.pup && Retrouvailles.libre(k, x) && Sphere.distance(x.p, e.p) < 0.25
      ),
      am = L.find(x => x.me && (e.me.am || []).includes(x.me.id)) || L[0];
    if (!am) return;
    const c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, am, 'ami', { o: e, d: 14 });
    if (!c) return;
    c.v = k !== 'wolf' && (MOUVEMENTS_DE_TOUS[k]?.non || []).includes('museau') ? 'cote' : 'museau';
    b.v = rnd(35, 70);
    this.st.soins++;
    if (am.me) Retrouvailles.attacher(e.me, am.me.id, 0.1);
  }

  guerir(e) {
    e.me.bl = undefined;
    memoireDePlanete.sale = 1;
    this.st.gueris++;
    const k = Retrouvailles.espece(e);
    if ((k === 'sheep' || k === 'deer') && Retrouvailles.libre(k, e)) lancerEnvie(k, e, 'gambade', {});
  }

  /* la boiterie : un pas sur deux la tête monte, l'épaule tombe */
  boiter(e, r, rdt, leg) {
    const m = Blessures.mal(e);
    if (!(m > 0.02)) return;
    const b = e.me.bl,
      marche = clamp(r.a / 0.3, 0, 1),
      u = Math.max(0, Math.sin(r.ph + (b.s > 0 ? 0 : Math.PI)));
    if (marche > 0.05) {
      _roul += 0.13 * m * b.s * u * marche;
      _tilt += (b.av ? 0.1 : -0.08) * m * u * marche;
      r.dm_n = (r.dm_n || 0) - 0.3 * m * u * marche;
      r.dm_l = (r.dm_l || 0) - leg * 0.09 * m * u * marche;
    } else if (r.f < 0.1) _roul -= 0.05 * m * b.s;
  }

  fiche(i) {
    return i.bl ? (i.bl.g > 0.4 ? ' Boite, et prend son temps.' : ' Boite encore un peu.') : '';
  }

  relire(L) {
    for (const o of L) {
      const m = o.o && Blessures.mal(o.o);
      if (m > 0.15 && !(o.o.cra || o.o.cax)) o.t = o.o.rg && o.o.rg.f > 0.6 ? 'Repose sa patte' : 'Boite. Les autres l’attendent';
    }
  }
}
const blessures = new Blessures();
blessures.brancher();
