/* ================= v196 : de porte en porte =================
   Sous la terre aussi, on se promène : au bord de la coupe, on continue de glisser et le voisin arrive. Un terrier, des racines, la berge, puis le fond de l'eau. */
const UTM = { i: 0, o: null, ax: null, L: null, an: null, tr: 0, n: 0, sens: 1, B: document.createElement('canvas') },
  UTMK = ['ph', 'rv', 'r', 'nape', 'go', 'mi'],
  UTMP = 0.7;
function utMDebut(k, p) {
  UTM.i = 0;
  UTM.o = p.clone();
  UTM.ax = randT0(p).clone();
  UTM.L = new Map([[0, [k, p.clone()]]]);
  UTM.an = null;
  UTM.tr = 0;
  UTM.n = 0;
  UTM.sens = Math.random() < 0.5 ? 1 : -1;
}
const utMTroc = o => {
  for (const k of UTMK) {
    const x = sousLaTerre[k];
    sousLaTerre[k] = o[k];
    o[k] = x;
  }
};
/* le lieu suivant sur le chemin : toujours le même si l'on revient sur ses pas */
function utMLieu(i) {
  if (UTM.L.has(i)) return UTM.L.get(i);
  const a = i * 0.085,
    b = _mt1.copy(UTM.o).multiplyScalar(Math.cos(a)).addScaledVector(UTM.ax, Math.sin(a)).normalize().clone(),
    dv = plongee.on;
  let R = null;
  for (let j = 0; j < 13 && !R; j++) {
    const q = j ? Sphere.decaler(b, 0.012 + 0.012 * (j > 6 ? 1 : 0), j * 1.05, new V3()) : b;
    plongee.on = Planete.altitude(q) < 0 ? 1 : 0;
    if (ssOuvre(q) && !(voyageDeLEau.on && plongee.on)) {
      const [k, p] = utOu(q);
      if (k !== 'fosse' && ![...UTM.L.values()].some(o => Sphere.distance(o[1], p) < 0.012)) R = [k, p.clone()];
    }
  }
  plongee.on = dv;
  UTM.L.set(i, R);
  return R;
}
/* passer de l'herbe à l'eau, et retour, sans remonter */
function utMMilieu(mer, p) {
  if (mer) {
    vieNocturne.on = vieNocturne.k = 0;
    vieNocturne.tp = null;
    if (!plongee.on) {
      plongee.k = 0;
      plongee.entrer(0, p);
      plongee.k = 1;
    }
    plongee.tp = null;
  } else {
    plongee.on = plongee.k = 0;
    plongee.tp = null;
    if (!vieNocturne.on) {
      vieNocturne.k = 0;
      vieNocturne.entrer(0, p);
      vieNocturne.k = 1;
    }
    vieNocturne.tp = null;
  }
  faceAuCiel.copy(p);
  nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue));
  if (nordDeLaVue.lengthSq() < 1e-6) nordDeLaVue.copy(Sphere.capAuHasard(faceAuCiel));
  nordDeLaVue.normalize();
  Regard.relireLesAngles();
  positionDeVue.tth = null;
}
function utVoisin(d) {
  if (!sousLaTerre.on || UTM.an || !UTM.L || sousLaTerre.K.fosse) return false;
  let i = UTM.i,
    l = null;
  for (let k = 0; k < 4 && !l; k++) l = utMLieu((i += d));
  UTM.tr = 0;
  if (!l) return false;
  const [k, p] = l,
    B = UTM.B,
    o = { K: sousLaTerre.K, X: sousLaTerre.x };
  for (const q of UTMK) o[q] = sousLaTerre[q];
  if (B.width !== utB.width || B.height !== utB.height) {
    B.width = utB.width;
    B.height = utB.height;
  }
  const g = B.getContext('2d');
  g.clearRect(0, 0, B.width, B.height);
  g.drawImage(utB, 0, 0);
  {
    const q = B.width / (largeurDuDessous * 2),
      G = g.createLinearGradient(d > 0 ? B.width - UTMP * q : UTMP * q, 0, d > 0 ? B.width : 0, 0);
    G.addColorStop(0, '#0000');
    G.addColorStop(1, '#000');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = G;
    g.fillRect(0, 0, B.width, (echelleDuDessous - 0.04) * q);
    g.globalCompositeOperation = 'source-over';
  }
  UTM.i = i;
  UTM.sens = d;
  sousLaTerre.go = sousLaTerre.mi = null;
  if (!voyageDeLEau.on) utMMilieu(!!(SSX[k] && SSX[k].mer), p);
  sousLaTerre.pluie = Planete.pleut(p);
  sousLaTerre.neige = clamp(ecosysteme.snow * (1 - climats.aleatoire(p)), 0, 1);
  sousLaTerre.key = sousLaTerre.etat();
  sousLaTerre.K = utPlan(k, p);
  sousLaTerre.K.k0 = k;
  sousLaTerre.fond(sousLaTerre.K);
  sousLaTerre.pr = p.clone();
  sousLaTerre.rt = 1;
  const w = innerWidth / 2 / sousLaTerre.vue(),
    X = clamp(-d * (largeurDuDessous - w) + d * 0.75, -largeurDuDessous + w, largeurDuDessous - w);
  sousLaTerre.X = sousLaTerre.x = X;
  UTM.an = { t: 0, d, o, X };
  Sons.bruit('soin', p);
  vieSurLeTempsLong.revenir(sousLaTerre.K);
  if (++UTM.n === 4) sousLaTerre.noter('utmarche', p);
  sousLaTerre.noter(
    { lapin: 'utterrier', blaireau: 'utblaireau', fourmi: 'utfourmi', racine: 'utracine', terre: 'utterre' }[k] || SSE[k],
    p
  );
  if (sousLaTerre.fe) sousLaTerre.fe = null;
  return true;
}
/* les deux coupes glissent ensemble ; leurs bords se fondent */
function utGlisse(g, P, rdt, dt, now, s, r, W, Hh, Y) {
  const A = UTM.an,
    d = A.d,
    D = d * (2 * largeurDuDessous - UTMP),
    o = A.o,
    t = (A.t = Math.min(1, A.t + Math.min(0.05, rdt) / 1.5)),
    u = t * t * (3 - 2 * t),
    C = o.X + (D + A.X - o.X) * u,
    T = x => g.setTransform(s * r, 0, 0, s * r, (W / 2 - (C - x) * s) * r, (Hh / 2 - Y * s) * r);
  T(0);
  utMTroc(o);
  sousLaTerre.ciel(g, o.K, now);
  utMTroc(o);
  T(D);
  g.globalAlpha = u;
  sousLaTerre.ciel(g, P, now);
  g.globalAlpha = 1;
  utMTroc(o);
  T(0);
  g.drawImage(UTM.B, -largeurDuDessous, -echelleDuDessous, largeurDuDessous * 2, hauteurDuDessous + echelleDuDessous);
  sousLaTerre.habitants(o.K, g, dt, now);
  utMTroc(o);
  sousLaTerre.hit.length = 0;
  T(D);
  const q = utB.width / (largeurDuDessous * 2),
    n = 44,
    l = UTMP / n;
  for (let j = 0; j < n; j++) {
    const x = d > 0 ? -largeurDuDessous + j * l : largeurDuDessous - (j + 1) * l;
    g.globalAlpha = (j + 1) / (n + 1);
    g.drawImage(utB, (x + largeurDuDessous) * q, 0, l * q, utB.height, x, -echelleDuDessous, l, hauteurDuDessous + echelleDuDessous);
  }
  g.globalAlpha = 1;
  const L = largeurDuDessous * 2 - UTMP,
    x0 = d > 0 ? -largeurDuDessous + UTMP : -largeurDuDessous;
  g.drawImage(utB, (x0 + largeurDuDessous) * q, 0, L * q, utB.height, x0, -echelleDuDessous, L, hauteurDuDessous + echelleDuDessous);
  g.save();
  g.beginPath();
  g.rect(
    d > 0 ? -largeurDuDessous + (voyageDeLEau.on ? 0 : UTMP * 0.5) : -largeurDuDessous * 3,
    -echelleDuDessous,
    largeurDuDessous * 4 - UTMP * 0.5,
    hauteurDuDessous + echelleDuDessous
  );
  g.clip();
  sousLaTerre.habitants(P, g, dt, now);
  g.restore();
  if (t >= 1) UTM.an = null;
}
/* au bord, une flèche discrète, qui s'affirme quand on tire */
const utMBord = d => {
  const w = innerWidth / 2 / sousLaTerre.vue();
  return sousLaTerre.K && !sousLaTerre.K.fosse && UTM.L && !UTM.an && sousLaTerre.X * d > largeurDuDessous - w - 0.02;
};
function utMFleches(g, W, Hh, rdt, now) {
  if (!sousLaTerre.on || sousLaTerre.k < 1) return;
  UTM.tr *= Math.exp(-rdt * 1.6);
  for (const d of [-1, 1]) {
    const f = (UTM['f' + d] = (UTM['f' + d] || 0) + ((utMBord(d) ? 1 : 0) - (UTM['f' + d] || 0)) * Math.min(1, rdt * 5));
    if (f < 0.03) continue;
    const k = clamp((UTM.tr * d) / 0.4, 0, 1),
      x = (d > 0 ? W - 22 : 22) + d * (2 * Math.sin(now * 1.6) - 6 * k),
      y = Hh * 0.5;
    g.lineCap = g.lineJoin = 'round';
    for (const [w, c, a] of [
      [7, '#0b1a2e', 0.35],
      [3.5, '#fffaf0', 0.75 + 0.25 * k]
    ]) {
      g.globalAlpha = f * a;
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x - d * 5, y - 11);
      g.lineTo(x + d * 5, y);
      g.lineTo(x - d * 5, y + 11);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}
