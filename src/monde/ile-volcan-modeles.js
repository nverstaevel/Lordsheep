/* ================= v105 : l'île-volcan =================
   Une île sort de la mer. La lave touche l'eau, noircit, devient une plage. Puis le vent apporte des fougères, un oiseau une graine, un radeau de branches trois iguanes étonnés.
   Son âge est écrit dans la mémoire de la planète : elle continue de pousser quand on n'est pas là. */

const ILN = SUR_TELEPHONE ? { fo: 22, oh: 9, pa: 4, ig: 4, fr: 3, fl: 10 } : { fo: 44, oh: 17, pa: 6, ig: 6, fr: 4, fl: 16 },
  ILV = () => ({
    on: 0,
    st: {},
    c: null,
    h: null,
    g: 0,
    A: 0,
    e: 'dort',
    t: 0,
    k: 0,
    F: [],
    O: [],
    P: [],
    C: [
      { a: 0.7, u: 0, v: 0 },
      { a: 2.9, u: 0, v: 0 },
      { a: 4.9, u: 0, v: 0 }
    ],
    I: [],
    R: null,
    B: [],
    T: null,
    vt: 0,
    x: {}
  });
