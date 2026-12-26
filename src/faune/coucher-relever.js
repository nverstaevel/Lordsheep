/* ================= v248 : se coucher, se relever =================
   Le mouton, le cerf et le dromadaire posent d'abord les genoux, puis l'arrière-train ; pour se relever, c'est l'arrière qui monte le premier. Le loup, le renard et l'ours font l'inverse. */
class CoucherEtLever {
  on = 1;
  n = 0;

  poser(m, S, r, as) {
    const lv = m.rigT.J.lv;
    if (!lv || !this.on || as > 0.01 || r.f < 0.02 || r.f > 0.985 || !S.pieds.length) return;
    if (S.lz === undefined) {
      let a = 0,
        na = 0,
        b = 0,
        nb = 0;
      for (const [, , z] of S.pieds)
        if (z < 0) {
          b += z;
          nb++;
        } else {
          a += z;
          na++;
        }
      S.lz = Math.max(0.08, a / Math.max(1, na) - b / Math.max(1, nb));
    }
    const d = S.hip * 0.8 * (lvFo(lv, r.f, 0) - lvFo(lv, r.f, 1));
    _zM.multiply(_lvM.makeRotationX(clamp(Math.atan(d / S.lz), -0.6, 0.6)));
    this.n++;
  }
}
const coucherEtLever = new CoucherEtLever();
const _lvM = new THREE.Matrix4(),
  lvS = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const lvFo = (lv, f, ar) => (!lv ? f : lv > 0 === !!ar ? lvS(0.4, 1, f) : lvS(0, 0.55, f));
