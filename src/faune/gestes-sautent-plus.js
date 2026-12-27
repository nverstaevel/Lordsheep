/* ================= v231 : les gestes qui ne sautent plus =================
   Une odeur qui monte, un trou de terrier, une crête sur la glace : ce qui ne bouge pas a maintenant une direction, toujours la même. */
const _tg1 = new V3(),
  directionStable = p => {
    _tg1.set(-p.z, 0.013, p.x + 0.011).addScaledVector(p, -(-p.z * p.x + 0.013 * p.y + (p.x + 0.011) * p.z));
    return _tg1.normalize();
  };
