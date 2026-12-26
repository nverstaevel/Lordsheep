/* ---------- L'état du monde : l'heure, le temps qui passe, et les listes de ce qui y vit ---------- */
let heureDuMonde = 0,
  czDayK = 0.375; /* horloge du ciel : plus lente en Contemplation (une journée de 4 min) */
const clk = () => heureDuMonde;
let T = 0,
  speed = 1,
  enPause = true,
  commence = false;

let lapins = [],
  averses = [],
  herbes = [],
  arbres = [],
  rochers = [],
  effects = [];

let nextGrass = 0,
  sec = 0,
  sid = 0;
/* le regard : la direction de la caméra, vue du centre de la planète */
const camN = new V3();

/* où sera le soleil à l'heure t */
const _sd = new V3(),
  sunAt = t => {
    const a = (t / DAY) * TAU;
    return _sd.set(Math.cos(a), 0.35, Math.sin(a)).normalize();
  };

/* le cap qui mène de p vers q */
const tangentTo = (p, q) => {
  const v = q.clone().addScaledVector(p, -p.dot(q));
  return v.lengthSq() < 1e-9 ? Sphere.capAuHasard(p) : v.normalize();
};
