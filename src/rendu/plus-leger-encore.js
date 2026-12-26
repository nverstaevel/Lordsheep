/* ================= v191 : plus léger encore =================
   Ce qui ne bouge pas n'a pas besoin qu'on remesure le sol sous ses pieds à chaque image : une fois toutes les deux secondes suffit. */
function grF(p) {
  if (!(p._gn-- > 0)) {
    p._gn = (90 + Math.random() * 60) | 0;
    p._gy = Planete.rayonDuSol(p);
  }
  return p._gy;
}
