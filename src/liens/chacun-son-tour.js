/* ================= v242 : chacun son tour, pour de vrai =================
   Au bord de la mare, un ordre se devine : les plus grands boivent d'abord. Les petits s'arrêtent à quelques pas, regardent, et avancent dès qu'une place se libère. Personne n'est chassé. */
const TRR = { camel: 5, boar: 4, deer: 3, sheep: 2, fox: 2, rabbit: 1 };
function trFaim(J) {
  const L = grandEte.J.filter(j => j !== J && j.st === 'boit' && j.kd !== J.kd);
  if (!L.length) return false;
  const g = L.filter(j => TRR[j.kd] > TRR[J.kd]).length;
  return (g >= 1 && L.length >= 2) || g >= 2 || L.length >= 3 || (g === 1 && L[0].t > 5 && (J.e.me ? J.e.me.id % 3 > 0 : true));
}
