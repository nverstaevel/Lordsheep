/* ================= v93 : la mangrove =================
   Une vasière en pente, et la marée qui la couvre et la découvre. Tout le monde vit à son heure : crabes violonistes et ibis à marée basse, lamantins, poissons-archers et petits requins à marée haute, périophthalmes toujours au bord. */

const MGN = SUR_TELEPHONE ? { cr: 8, pe: 4, ib: 4, lu: 26 } : { cr: 14, pe: 6, ib: 6, lu: 46 },
  MGR = 0.135,
  MGV = () => ({
    on: 0,
    st: {},
    c: null,
    e: null,
    f: null,
    T: 0,
    E: [],
    C: [],
    P: [],
    I: null,
    L: null,
    A: null,
    S: [],
    R: null,
    G: [],
    Y: [],
    F: null,
    gt: 14,
    vt: 0,
    du: null,
    dt: 20
  });
