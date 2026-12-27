class Ecosysteme {
  si = 0;
  f = 0;
  year = 1;
  grow = 1.6;
  snow = 0;
  aut = 0;
  dry = 0;
  freeze = 0;
  spring = 1;
  last = -1;
  frozen = false;

  decrireLEtat() {
    const t = clk() / CZSEASON,
      si = Math.floor(t) % 4,
      f = t - Math.floor(t),
      up = k => enDouceur(clamp(f / k, 0, 1));
    this.si = si;
    this.f = f;
    this.year = Math.floor(t / 4) + 1;
    const G = [1.6, 1, 0.5, 0];
    this.grow = G[(si + 3) % 4] + (G[si] - G[(si + 3) % 4]) * up(0.15);
    this.snow = si === 3 ? up(0.2) : si === 0 ? 1 - up(0.15) : 0;
    this.aut = si === 2 ? up(0.3) : si === 3 ? 1 : si === 0 ? 1 - up(0.25) : 0;
    this.dry = si === 1 ? up(0.35) * (1 - enDouceur(clamp((f - 0.85) / 0.15, 0, 1))) : 0;
    this.spring = si === 0 ? 1 - up(0.6) : 0;
    this.freeze = si === 3 ? enDouceur(clamp((f - 0.1) / 0.2, 0, 1)) : si === 0 ? 1 - up(0.1) : 0;
    if (t < 1) {
      this.snow = this.freeze = this.aut = 0;
      this.grow = 1.6;
    }
    {
      const c = liensDuMonde.centre();
      this.dry = clamp(this.dry * (1 - c * 0.75), 0, 1);
      this.grow *= 1 + c * 0.28;
    }
  }

  battre(dt) {
    this.decrireLEtat();
    if (this.last !== this.si) {
      if (this.last >= 0 && commence) {
        const n = ['LE PRINTEMPS !', 'L’ÉTÉ !', 'L’AUTOMNE !', 'L’HIVER !'][this.si];
        camN.copy(camera.position).normalize();

        announce(SEAS[this.si]);
        if (this.si === 0) {
          for (const g of herbes) g.wet = Math.max(g.wet || 0, 45);
          for (const t of arbres) t.wet = Math.max(t.wet || 0, 45);
        }
      }
      this.last = this.si;
    }
    const fr = this.freeze > 0.6;
    if (fr !== this.frozen) {
      this.frozen = fr;
      if (commence) {
        camN.copy(camera.position).normalize();
      }
    }
  }
}
const ecosysteme = new Ecosysteme();
