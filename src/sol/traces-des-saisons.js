/* ================= v315 : les traces des saisons =================
   Rien ne disparaît d'un coup. Une flaque laisse une croûte qui se fend, une rivière basse montre ses berges, le tapis de feuilles devient une terre sombre.
   Et là où il y a eu de l'eau ou des feuilles, l'herbe est plus verte au printemps suivant. Le sol porte tout cela, sans rien de plus à dessiner. */
const TRW = VGW / 2,
  TRH = TRW / 2,
  TRA = { terre: 0, boue: 1, vert: 2 };
class TracesDesSaisons extends Systeme {
  st = { croutes: 0, berges: 0, terres: 0, reverdis: 0 };
  /* une valeur par case et par trace */
  G = new Float32Array(TRW * TRH * 3);
  B = new Uint8Array(TRW * TRH * 4);
  L = [];
  t = 0;
  tour = 0;
  bande = 0;
  haute = 1;

  constructor() {
    super('TDS');
    trTex.image = { data: this.B, width: TRW, height: TRH };
    trTex.needsUpdate = true;
  }

  recommencer() {
    this.G.fill(0);
    this.B.fill(0);
    trTex.needsUpdate = true;
    this.L = [];
    this.t = this.tour = this.bande = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* l'eau des rivières au fil de l'année : la fonte au printemps, presque rien au bout de l'été */
  eauDeSaison() {
    const f = ecosysteme.f,
      a = [1.15, 1.2, 0.5, 0.95, 1.0],
      i = ecosysteme.si;
    return lerp(a[i], i === 3 ? a[0] : a[i + 1], Sphere.adoucir(0, 1, f));
  }

  vivre(dt) {
    if (relief.play) return;
    this.haute += (this.eauDeSaison() - this.haute) * Math.min(1, dt * 0.03);
    if ((this.t -= dt) > 0) return;
    this.t = 0.8;
    /* un travail différent à chaque passage : jamais tout d'un coup */
    this.tour = (this.tour + 1) % 8;
    if (this.tour === 0) this.flaques();
    else if (this.tour === 2) this.berges();
    else if (this.tour === 4) this.feuilles();
    else if (this.tour === 6) this.herbe();
    if (this.tour === 5) this.laver();
    this.vieillir();
  }

  /* --- ce qui laisse une trace --- */
  marquer(p, r, quoi, k) {
    if (Math.abs(p.y) > 0.95) return;
    const cy = Math.sqrt(1 - p.y * p.y),
      fx = (Math.atan2(p.z, p.x) / TAU + 0.5) * TRW,
      fy = (Math.asin(p.y) / Math.PI + 0.5) * TRH,
      ty = Math.PI / TRH,
      tx = (TAU / TRW) * cy,
      ry = Math.ceil((r * 1.5) / ty),
      rx = Math.ceil((r * 1.5) / tx);
    for (let y = Math.max(0, Math.floor(fy) - ry); y <= Math.min(TRH - 1, Math.floor(fy) + ry); y++)
      for (let x = Math.floor(fx) - rx; x <= Math.floor(fx) + rx; x++) {
        const a = (x + 0.5 - fx) * tx,
          b = (y + 0.5 - fy) * ty,
          w = k * Math.exp(-(a * a + b * b) / (r * r)),
          i = (y * TRW + ((x + TRW) % TRW)) * 3 + quoi;
        if (k < 0) this.G[i] = Math.max(0, this.G[i] * (1 + w));
        else if (w > this.G[i]) this.G[i] = w;
      }
  }

  lireEn(p, quoi) {
    const x = Math.floor((Math.atan2(p.z, p.x) / TAU + 0.5) * TRW) % TRW,
      y = clamp(Math.floor((Math.asin(clamp(p.y, -1, 1)) / Math.PI + 0.5) * TRH), 0, TRH - 1);
    return this.G[(y * TRW + x) * 3 + quoi];
  }

  flaques() {
    for (const p of betesDesPays.puds) {
      const k = p.t / p.life;
      if (k < 0.5 || p.gele) continue;
      this.marquer(p.p, 0.02 * p.s, TRA.boue, Math.min(1, (k - 0.5) * 3));
      if (!p.trace && k > 0.75) {
        p.trace = 1;
        this.st.croutes++;
        this.L.push({ p: p.p, k: TRA.boue });
        if (this.L.length > 12) this.L.shift();
      }
    }
    this.L = this.L.filter(l => this.lireEn(l.p, l.k) > 0.12);
  }

  berges() {
    if (!ruisseaux.on) return;
    for (const o of ruisseaux.P) {
      const k = o.r.k ?? 1;
      if (k > 0.8 || o.lac) continue;
      this.marquer(o.p, 0.004 + (o.w0 * 1.5) / R, TRA.boue, Math.min(0.85, (0.8 - k) * 1.7));
      this.st.berges++;
    }
  }

  feuilles() {
    for (const t of arbres) {
      if (t.dead || !(t.hu > 0.06)) continue;
      this.marquer(t.p, 0.026 * (t.s || 1) + 0.008, TRA.terre, Math.min(1, t.hu * 1.5));
      this.st.terres++;
    }
  }

  /* l'herbe profite de ce que l'année a laissé */
  herbe() {
    if (ecosysteme.si > 1) return;
    for (const g of herbes) if (g.amount < 1 && this.lireEn(g.p, TRA.vert) > 0.2) g.amount = Math.min(1, g.amount + 0.05);
  }

  /* l'averse referme les fentes */
  laver() {
    for (const s of averses) if (s.raining) this.marquer(s.p, 0.11, TRA.boue, -0.5);
  }

  /* --- le temps passe : une bande de la carte à chaque fois --- */
  vieillir() {
    const n = TRH / 8,
      { G, B } = this,
      si = ecosysteme.si,
      vd = si === 0 ? 0.16 : si === 1 ? 0.03 : 0.01,
      ov = si === 0 ? 0.985 : 0.95;
    for (let c = this.bande * n * TRW; c < (this.bande + 1) * n * TRW; c++) {
      const i = c * 3,
        a = G[i],
        b = G[i + 1],
        v = G[i + 2];
      if (a + b + v < 0.012) {
        if (B[c * 4] + B[c * 4 + 1] + B[c * 4 + 2]) B[c * 4] = B[c * 4 + 1] = B[c * 4 + 2] = 0;
        continue;
      }
      /* la terre et la boue nourrissent le vert */
      G[i + 2] = Math.min(1, Math.max(v * ov, v + (Math.max(a, b * 0.7) - v) * vd));
      G[i] = a * 0.975;
      G[i + 1] = b * 0.965;
      B[c * 4] = a * 255;
      B[c * 4 + 1] = b * 255;
      B[c * 4 + 2] = v * 255;
      if (v < 0.3 && G[i + 2] >= 0.3) this.st.reverdis++;
    }
    this.bande = (this.bande + 1) % 8;
    if (this.bande === 0) trTex.needsUpdate = true;
  }

  raconter(L) {
    if (positionDeVue.d > 16) return;
    const vc = contemplation.vc;
    for (const l of this.L)
      if (l.p.dot(vc) > 0.97 && !betesDesPays.puds.some(p => p.p === l.p))
        L.push({ k: 'lieu', p: l.p, o: l, t: 'Une flaque était là. Le soleil a fendu ce qu’il en reste' });
  }
}
const tracesDesSaisons = new TracesDesSaisons();
tracesDesSaisons.brancher();
