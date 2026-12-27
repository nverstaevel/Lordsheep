/* ================= v356 : une vague plus belle =================
   Tout près d'une plage, la houle devient une vraie vague : elle se lève en touchant le fond, se creuse, sa lèvre laisse passer la lumière, bascule d'un bout à l'autre ;
   puis l'écume roule, monte sur le sable en une nappe mince, s'arrête, hésite, et redescend. */
const VQD = SUR_TELEPHONE ? { s: 2, na: 17, nr: 14, g: 24 } : { s: 3, na: 25, nr: 16, g: 44 };
class VagueQuiDeferle extends Systeme {
  st = { vagues: 0 };
  S = [];
  /* les places de la nappe déjà effacées */
  vide = [];
  k = 0;
  static T = 8.5;
  /* la coupe d'une vague, du large vers la plage : [avance, hauteur], pour une vague de hauteur 1 */
  static HOULE = [
    [-4, 0],
    [-2.6, 0.12],
    [-1.4, 0.5],
    [-0.5, 0.92],
    [0, 1],
    [0.5, 0.86],
    [1.1, 0.42],
    [1.7, 0.1],
    [2.2, 0]
  ];
  static LEVRE = [
    [-3, 0],
    [-1.8, 0.2],
    [-0.9, 0.62],
    [-0.2, 1],
    [0.55, 0.98],
    [1.05, 0.66],
    [0.5, 0.6],
    [0.12, 0.26],
    [0.4, 0]
  ];
  static ROULEAU = [
    [-3.4, 0],
    [-2.2, 0.14],
    [-1.2, 0.34],
    [-0.4, 0.52],
    [0.2, 0.58],
    [0.75, 0.5],
    [1.1, 0.3],
    [1.25, 0.12],
    [1.35, 0]
  ];

  constructor() {
    super('VQD');
  }

  recommencer() {
    this.S = [];
    this.k = 0;
    this.st.vagues = 0;
    vqdM.visible = false;
    vqdG.count = 0;
  }

  /* lire une coupe à la position v (0 au large, 1 à la plage) */
  static coupe(P, v, i) {
    const x = v * (P.length - 1),
      j = Math.min(P.length - 2, x | 0);
    return lerp(P[j][i], P[j + 1][i], x - j);
  }

  /* un bout de rivage : des tranches perpendiculaires à l'eau, avec la pente du sable déjà mesurée */
  tracer(m) {
    const g = _vq1.copy(m.g).normalize().clone(),
      va = p => {
        for (let k = 0; k < 10; k++) {
          const x = hauteurParRapportALaMer(p);
          if (Math.abs(x) < 0.0015) break;
          p.addScaledVector(g, clamp(-x * 0.12, -0.008, 0.008)).normalize();
        }
        return p;
      },
      c = va(m.p.clone()),
      l = new V3().crossVectors(g, c).normalize(),
      C = [];
    if (Math.abs(hauteurParRapportALaMer(c)) > 0.006) return null;
    for (let i = 0; i < VQD.na; i++) {
      const p = va(
        c
          .clone()
          .addScaledVector(l, (i - (VQD.na - 1) / 2) * (0.62 / VQD.na) * 0.1)
          .normalize()
      );
      if (Math.abs(hauteurParRapportALaMer(p)) > 0.008) return null;
      C.push({ p, h: null, sol: new Float32Array(20) });
    }
    /* la direction du large se lisse d'une tranche à l'autre */
    for (let i = 0; i < C.length; i++) {
      const a = C[Math.max(0, i - 2)].p,
        b = C[Math.min(C.length - 1, i + 2)].p,
        p = C[i].p;
      const h = new V3().subVectors(b, a).cross(p).normalize();
      if (h.dot(g) > 0) h.negate();
      C[i].h = h;
      for (let j = 0; j < 20; j++)
        C[i].sol[j] = hauteurParRapportALaMer(
          _vq2
            .copy(p)
            .addScaledVector(h, (-0.16 + 0.03 * j) / R)
            .normalize()
        );
      if (C[i].sol[19] > -0.02 || C[i].sol[1] < 0.004) return null;
    }
    return { c, C, ph: (Math.abs(Math.sin(c.x * 71 + c.z * 37)) * 7) % 1, k: 0, n: [-1, -1] };
  }

  sol(c, s) {
    const x = clamp((s + 0.16) / 0.03, 0, 18.999),
      j = x | 0;
    return lerp(c.sol[j], c.sol[j + 1], x - j);
  }

  /* là où le sable sort de l'eau, à cette heure de la marée */
  bord(c, n) {
    for (let j = 0; j < 19; j++)
      if (c.sol[j] >= n && c.sol[j + 1] < n) return -0.16 + 0.03 * (j + (c.sol[j] - n) / Math.max(1e-5, c.sol[j] - c.sol[j + 1]));
    return null;
  }

  choisir() {
    const vc = contemplation.vc,
      L = marees.C.filter(m => m.p.dot(vc) > 0.985 && !Planete.estGelee(m.p)).sort((a, b) => b.p.dot(vc) - a.p.dot(vc));
    let n = 0;
    for (const m of L) {
      if (this.S.length >= VQD.s || n >= 2) break;
      if (m.vq === 0 || this.S.some(s => Sphere.distance(s.c, m.p) < 0.066)) continue;
      n++;
      const s = this.tracer(m);
      if (!s || this.S.some(o => Sphere.distance(o.c, s.c) < 0.063)) {
        if (!s) m.vq = 0;
        continue;
      }
      this.S.push(s);
    }
  }

  vivre(dt) {
    if (relief.play || !littoral.pret || marees.i < 4200) return;
    if ((this.ct = (this.ct || 0) - dt) > 0) return;
    this.ct = 0.5;
    for (const s of this.S) s.loin = s.c.dot(contemplation.vc) < 0.982;
    this.S = this.S.filter(s => !(s.loin && s.k < 0.02));
    if (distanceDeLaMer() < 15.2) this.choisir();
  }

  dessiner(rdt, now) {
    vqdG.count = 0;
    const vu = !relief.play && distanceDeLaMer() < 15.6 && this.S.length && plongee.k < 0.4 && vieNocturne.k < 0.5;
    vqdM.visible = !!vu;
    if (!vu) return;
    const n = littoral.n,
      z = clamp((15.4 - distanceDeLaMer()) / 1.2, 0, 1),
      force = clamp(0.5 + vagues.c.value * 0.8, 0.5, 1.25),
      P = vqdPos.array,
      N = vqdNor.array,
      K = vqdCol.array;
    let v = 0;
    for (let q = 0; q < VQD.s; q++) {
      const S = this.S[q];
      if (S) S.k += ((S.loin ? 0 : z) - S.k) * Math.min(1, rdt * 1.5);
      /* un rivage qu'on ne voit pas : ses vagues s'effacent une fois, puis rien */
      const cache = !S || (S.k < 0.004 && (S.loin || !z)) || Gestes.horsDeVue(S.c);
      if (cache && this.vide[q]) {
        v += 2 * VQD.na * VQD.nr;
        continue;
      }
      this.vide[q] = cache;
      for (let w = 0; w < 2; w++) {
        const u0 = S ? now / VagueQuiDeferle.T + w * 0.5 + S.ph : 0;
        if (S && Math.floor(u0) !== S.n[w]) {
          S.n[w] = Math.floor(u0);
          this.st.vagues++;
        }
        for (let i = 0; i < VQD.na; i++) {
          const c = !cache && S.C[i],
            b = c ? this.bord(c, n) : null;
          if (b === null) {
            for (let j = 0; j < VQD.nr; j++, v++) {
              K[v * 4 + 3] = 0;
              P[v * 3] = P[v * 3 + 1] = P[v * 3 + 2] = 0;
            }
            continue;
          }
          v = this.tranche(S, c, i, b, n, force, u0, now, rdt, v);
        }
      }
    }
    vqdPos.needsUpdate = vqdNor.needsUpdate = vqdCol.needsUpdate = true;
    if (vqdG.count) vqdG.instanceMatrix.needsUpdate = true;
  }

  /* une tranche de vague : où elle en est, sa forme, sa couleur */
  tranche(S, c, i, b, n, force, u0, now, rdt, v) {
    const e = i / (VQD.na - 1),
      bout = Sphere.adoucir(0, 0.22, Math.min(e, 1 - e)),
      dec = 0.05 * Math.sin(e * 5 + S.n[0] * 1.7 + S.ph * 9) + 0.05 * (S.ph > 0.5 ? e : 1 - e),
      u = Math.max(0, Math.min(0.999, u0 - Math.floor(u0) - dec + 0.03)),
      A = Sphere.adoucir(0, 0.3, u),
      creux = Sphere.adoucir(0.3, 0.42, u),
      casse = Sphere.adoucir(0.42, 0.52, u),
      nappe = Sphere.adoucir(0.56, 0.68, u),
      retour = Sphere.adoucir(0.76, 0.98, u),
      fin = 1 - Sphere.adoucir(0.9, 0.995, u),
      H = 0.06 * force * (0.25 + 0.75 * A) * (1 - 0.35 * casse) * (0.35 + 0.65 * bout),
      monte = 0.085 * force * (0.8 + 0.25 * Math.sin(e * 11 + S.n[0] * 2.3 + S.ph * 20)) * (0.4 + 0.6 * bout),
      s = b + lerp(0.36, 0.075, Math.pow(Math.min(1, u / 0.42), 0.85)) - 0.075 * Sphere.adoucir(0.42, 0.6, u),
      front = b - monte * Sphere.adoucir(0.58, 0.76, u) * (1 - 0.9 * retour * retour),
      P = vqdPos.array,
      N = vqdNor.array,
      K = vqdCol.array,
      k = S.k * bout * Sphere.adoucir(0, 0.1, u) * fin,
      up = c.p,
      h = c.h;
    let px = 0,
      py = 0;
    for (let j = 0; j < VQD.nr; j++, v++) {
      const f = j / (VQD.nr - 1);
      let x = lerp(
          VagueQuiDeferle.coupe(VagueQuiDeferle.HOULE, f, 0),
          VagueQuiDeferle.coupe(VagueQuiDeferle.LEVRE, f, 0),
          creux * (1 - casse)
        ),
        y = lerp(
          VagueQuiDeferle.coupe(VagueQuiDeferle.HOULE, f, 1),
          VagueQuiDeferle.coupe(VagueQuiDeferle.LEVRE, f, 1),
          creux * (1 - casse)
        );
      x = lerp(x, VagueQuiDeferle.coupe(VagueQuiDeferle.ROULEAU, f, 0), casse) * H;
      y = lerp(y, VagueQuiDeferle.coupe(VagueQuiDeferle.ROULEAU, f, 1), casse) * H * k;
      /* la nappe : elle s'étire de l'eau jusqu'à son bord d'écume */
      const xs = lerp(s - x, lerp(b + 0.05, front, f), nappe),
        ep = 0.0075 * (1 - 0.6 * retour) * Math.min(1, (1 - f) * 7) * k,
        r = Math.max(n + 0.006, this.sol(c, xs) + 0.0035) + lerp(y, ep, nappe),
        X = up.x * R + h.x * xs,
        Y = up.y * R + h.y * xs,
        Z = up.z * R + h.z * xs,
        L = (R + r) / Math.sqrt(X * X + Y * Y + Z * Z),
        o = v * 3,
        dx = j ? xs - px : -0.01,
        dy = j ? r - py : 0,
        d = Math.hypot(dx, dy) || 1;
      px = xs;
      py = r;
      P[o] = X * L;
      P[o + 1] = Y * L;
      P[o + 2] = Z * L;
      /* la normale de la coupe : vers le haut, ou vers la plage sous la lèvre */
      const nu = -dx / d,
        nh = dy / d;
      N[o] = up.x * nu + h.x * nh;
      N[o + 1] = up.y * nu + h.y * nh;
      N[o + 2] = up.z * nu + h.z * nh;
      const br = 0.5 + 0.5 * Math.sin(e * 47 + j * 2.1 + S.n[0] * 3 + now * 1.3) * Math.sin(e * 23 - j * 1.3 - now * 0.9),
        crete = Sphere.adoucir(0.3, 0.5, f) * (1 - Sphere.adoucir(0.62, 0.8, f)),
        ecV = Math.max(
          creux * creux * Sphere.adoucir(0.4 + 0.08 * br, 0.56, f) * (1 - Sphere.adoucir(0.68, 0.8, f)),
          casse * Sphere.adoucir(0.12, 0.45, f + 0.25 * br)
        ),
        ecN = Math.max(Sphere.adoucir(0.84, 0.95, f), 0.75 * Sphere.adoucir(0.55, 0.85, br + 0.35 * f) * (1 - 0.7 * retour)),
        ec = lerp(ecV, ecN, nappe),
        cl = crete * A * (1 - nappe),
        q = v * 4;
      K[q] = lerp(lerp(0.2, 0.6, cl), 0.97, ec);
      K[q + 1] = lerp(lerp(0.66, 0.95, cl), 0.99, ec);
      K[q + 2] = lerp(lerp(0.86, 0.88, cl), 1, ec);
      K[q + 3] = k * Math.min(1, f * 5) * lerp(lerp(0.6 + 0.3 * cl, 0.32, nappe), 0.95, ec);
    }
    /* les gouttes que la lèvre arrache */
    if (creux > 0.6 && casse < 0.95 && k > 0.4 && vqdG.count < VQD.g && i % 2 === 0) {
      const g = (now * 2.3 + i * 0.37) % 1,
        xs = s - H * (0.6 + 0.7 * g);
      _vq1
        .copy(up)
        .addScaledVector(h, (xs + 0.012 * Math.sin(i * 9.1)) / R)
        .normalize();
      Dessin.repereEn(_vq1, h, R + n + H * (1.02 + 0.9 * g * (1 - g) * 2 - 0.5 * g * g), (0.5 + 0.5 * ((i * 0.618) % 1)) * (1 - 0.6 * g));
      Dessin.ajouter(vqdG, _zM);
    }
    return v;
  }
}
const vagueQuiDeferle = new VagueQuiDeferle();
const _vq1 = new V3(),
  _vq2 = new V3(),
  vqdNb = VQD.s * 2 * VQD.na * VQD.nr,
  vqdPos = new THREE.BufferAttribute(new Float32Array(vqdNb * 3), 3),
  vqdNor = new THREE.BufferAttribute(new Float32Array(vqdNb * 3), 3),
  vqdCol = new THREE.BufferAttribute(new Float32Array(vqdNb * 4), 4),
  vqdGeo = new THREE.BufferGeometry();
{
  const I = [];
  for (let w = 0; w < VQD.s * 2; w++)
    for (let i = 0; i < VQD.na - 1; i++)
      for (let j = 0; j < VQD.nr - 1; j++) {
        const a = (w * VQD.na + i) * VQD.nr + j,
          b = a + VQD.nr;
        I.push(a, b, a + 1, b, b + 1, a + 1);
      }
  vqdGeo.setIndex(I);
  vqdGeo.setAttribute('position', vqdPos).setAttribute('normal', vqdNor).setAttribute('color', vqdCol);
}
const vqdM = new THREE.Mesh(vqdGeo, Forme.matiereBD({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
vqdM.frustumCulled = false;
vqdM.visible = false;
vqdM.renderOrder = 3;
scene.add(vqdM);
const vqdG = Forme.enNombre(
  Forme.assembler([[Forme.sphere(0.0065, 6, 5), '#f6fdff', Forme.place(0, 0, 0)]]),
  VQD.g,
  Forme.matiereBD({ vertexColors: true })
);
Z2M.push(vqdG);
vagueQuiDeferle.brancher();
