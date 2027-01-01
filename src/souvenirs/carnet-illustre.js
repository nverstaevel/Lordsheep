/* ================= v157 : le carnet illustré =================
   Chaque rencontre est dessinée d'après nature, au moment où elle a lieu : on découpe ce que l'on voit, on le repasse à l'encre et à l'aquarelle, et on le colle dans le carnet.
   Deux personnes n'ont jamais le même dessin du même renard. */
class CarnetDessine extends Systeme {
  D = {};
  Q = [];
  t = 6;
  /* celui que l'on voudrait dessiner : on s'assure d'abord que rien ne le cache, un peu à chaque image */
  doute = null;
  /* ceux qui étaient cachés, et jusqu'à quand on les laisse tranquilles */
  caches = new Map();
  static PATIENCE = 12;
  w = null;
  lu = 0;
  i = 0;
  L = [];
  n = 0;
  sal = new Set();
  st = 0;

  constructor() {
    super('DSN');
  }

  recommencer() {
    this.Q = [];
    this.w = this.main = this.doute = null;
    this.caches.clear();
    this.t = 6;
  }

  vivre(dt) {
    if (relief.play || chargement.on || !memoireDePlanete.on) return;
    if (!this.lu) dsLit();
    if (this.lu < 2) return;
    for (const q of this.Q) q.t -= dt;
    while (this.Q.length && this.Q[0].t < 0) this.Q.shift();
    /* sous la loupe, on regarde ; le carnet dessinera après */
    if (loupe.on || (this.t -= dt) > 0 || this.w || this.doute || this.main || document.hidden || (plongee.k > 0 && plongee.k < 1)) return;
    this.t = 1.4;
    /* d'abord ce qui vient de se passer, puis qui est là */
    for (const q of this.Q)
      if (!this.D[q.k] && contemplation.book[q.k] && dsVois(q.k, q.p)) {
        this.approcher(q);
        this.Q.splice(this.Q.indexOf(q), 1);
        return;
      }
    const L = contemplation
      .lookAll()
      .filter(
        o =>
          o.p &&
          PAGES_DU_CARNET[o.k] &&
          contemplation.book[o.k] &&
          !(this.caches.get(o.k) > T) &&
          (!this.D[o.k] || (this.D[o.k].h === 3 && o.p.dot(directionDuSoleil) > 0.2))
      );
    let b = null,
      bs = 0;
    for (const o of L) {
      const v = dsVois(o.k, o.p);
      if (!v) continue;
      const s = v.w * (1.2 - Math.hypot(v.x / canvas.width - 0.5, v.y / canvas.height - 0.5));
      if (s > bs) {
        bs = s;
        b = o;
      }
    }
    if (b) this.approcher({ k: b.k, p: b.p });
  }

  approcher(q) {
    this.doute = { q, regard: dsLibre(q.k, q.p) };
  }

  /* la planète compte des centaines de modèles : les essayer tous d'un coup arrêtait l'image, toutes les secondes et demie */
  verifier() {
    const { q, regard } = this.doute,
      t0 = performance.now();
    let x;
    do x = regard.next();
    while (!x.done && performance.now() - t0 < 1.5);
    if (!x.done) return;
    this.doute = null;
    if (x.value) this.w = q;
    else this.caches.set(q.k, T + CarnetDessine.PATIENCE);
  }

  garder(k) {
    const s = dsCase(k),
      P = {};
    for (const j in this.D) if (dsCase(j) === s) P[j] = this.D[j];
    store.set('dessins.' + s, P);
  }

  /* juste après l'image, quand la toile est encore pleine */
  saisir() {
    const q = this.w;
    this.w = null;
    if (!q || relief.play || (this.D[q.k] && this.D[q.k].h !== 3)) return;
    const v = dsVois(q.k, q.p);
    if (!v) return;
    this.main = {
      q,
      G: dsPeindre(canvas, v),
      a: memoireDePlanete.m.an,
      s: ecosysteme.si,
      h: Horloge.faitNuit(q.p) ? 3 : q.p.dot(directionDuSoleil) < 0.3 ? 2 : 1
    };
    this.continuer();
  }

  /* un coup de pinceau par image */
  continuer() {
    const m = this.main;
    let x;
    try {
      x = m.G.next();
    } catch (e) {
      x = { done: true };
    }
    if (!x.done) return;
    this.main = null;
    this.ranger(m, x.value);
  }

  ranger({ q, a, s, h }, u) {
    if (!u || u.length < 1500 || u.length > 60000 || !memoireDePlanete.m) return;
    const K = Object.keys(this.D),
      re = !!this.D[q.k];
    if (K.length >= DSMAX && !re) {
      const S = K.filter(k => k.startsWith('s_'));
      const o = (S.length ? S : K).sort((a, b) => this.D[a].t - this.D[b].t)[0];
      delete this.D[o];
      this.garder(o);
    }
    this.D[q.k] = {
      u,
      a,
      s,
      h,
      t: Date.now()
    };
    this.n++;
    this.garder(q.k);
    if (re) return;
    if (!calmeDesMots.peu && contemplation.noteQ.length < 2)
      contemplation.noteQ.push(`🎨 Dessiné d’après nature : ${PAGES_DU_CARNET[q.k][2]}`);
    if (this.n === 1) dsVu('dspremier', contemplation.vc);
    if (Object.keys(this.D).length === 24) dsVu('dscarnet', contemplation.vc);
  }

  instance(k) {
    const D = this.D[k];
    return D && dsOk(D.u)
      ? `<img class="dsi" src="${D.u}" alt="Dessin : ${PAGES_DU_CARNET[k][2]}" width="320" height="240" loading="lazy">`
      : '';
  }

  page(i, s = 0) {
    const L = this.L,
      F = $('dsF');
    F.innerHTML = '';
    $('dsP').hidden = $('dsS').hidden = L.length < 2;
    if (!L.length) {
      const p = document.createElement('p');
      p.textContent = 'Le carnet est encore blanc. Approchez-vous d’un animal, restez un moment : il sera dessiné comme vous l’avez vu.';
      F.appendChild(p);
      $('dsN').textContent = '';
      return;
    }
    this.i = i = (i + L.length) % L.length;
    const k = L[i],
      D = this.D[k],
      B = PAGES_DU_CARNET[k];
    F.innerHTML = this.instance(k);
    const im = F.querySelector('img');
    if (im) {
      im.className = '';
      im.loading = 'eager';
    }
    const h = document.createElement('h3'),
      p = document.createElement('p'),
      c = document.createElement('small');
    h.textContent = B[2];
    p.textContent = B[3];
    c.textContent = `Vu ${['au printemps', 'en été', 'à l’automne', 'en hiver'][D.s] || ''}, ${['', 'en plein jour', 'dans la lumière basse', 'la nuit'][D.h] || ''}. ${enOrdinal(+D.a)} année.`;
    F.append(h, p, c);
    $('dsN').textContent = `${i + 1} sur ${L.length}`;
    F.classList.remove('va');
    F.style.setProperty('--dv', s < 0 ? '-16px' : '16px');
    void F.offsetWidth;
    F.classList.add('va');
    if (s) Sons.bruit('page', contemplation.vc);
  }

  ouvrir(on, k) {
    $('dsO').hidden = !on;
    if (!on) return;
    this.L = Object.keys(this.D)
      .filter(k => PAGES_DU_CARNET[k])
      .sort((a, b) => this.D[a].t - this.D[b].t);
    this.page(k ? Math.max(0, this.L.indexOf(k)) : this.L.length - 1);
    $(this.L.length > 1 ? 'dsP' : 'dsX').focus({ preventScroll: true });
  }
}
const carnetDessine = new CarnetDessine();
const DSMAX = 72,
  DSP = 6,
  _ds1 = new V3(),
  _ds2 = new V3(),
  _ds3 = new V3();
const DSG = {
  eleph: 2.1,
  flamant: 1.35,
  peng: 1.25,
  deer: 1.25,
  autruche: 1.5,
  wolf: 1.15,
  girafe: 2.3,
  whale: 2.8,
  cachalot: 2.6,
  bear: 1.5,
  camel: 1.8,
  hippo: 1.7,
  rhino: 1.8,
  orque: 1.8,
  requin: 1.5,
  manta: 1.6,
  boeufmusque: 1.5,
  mont: 5,
  lac: 3.4,
  cascade: 3,
  ant: 0.45,
  bee: 0.5,
  bf: 0.5,
  coccinelle: 0.4,
  puceron: 0.35,
  escargot: 0.5,
  araignee: 0.5,
  grillon: 0.45,
  libel: 0.5,
  monarque: 0.5
};
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="dsO" class="czov" hidden><div class="czcard" role="dialog" aria-labelledby="dsT"><div class="head"><h2 id="dsT">Le carnet illustré</h2><button class="czb" id="dsX">Fermer</button></div><div id="dsF"></div><div class="czvb" id="dsA"><button class="czb" id="dsP" aria-label="Page précédente">‹ Avant</button><span id="dsN" aria-live="polite"></span><button class="czb" id="dsS" aria-label="Page suivante">Après ›</button></div></div></div>'
);
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#dsO .czcard{width:min(560px,100%)}#dsF{margin:10px auto 12px;padding:14px 14px 18px;background:#fbf4e4;border-radius:4px;box-shadow:0 1px 0 #d9cdb2,0 10px 24px #0b1a2e30;color:#3a2f28}#dsF img{display:block;width:100%;max-width:max(200px,calc((100vh - 330px) * 1.333));margin:0 auto;height:auto;aspect-ratio:4/3}#dsF h3{margin:.3em 0 .1em;font:italic 600 calc(23px * var(--czt,1))/1.25 Fraunces,Georgia,serif;color:#4a3328}#dsF p{margin:.2em 0;font:italic calc(17px * var(--czt,1))/1.45 Fraunces,Georgia,serif}#dsF small{display:block;margin-top:.5em;font:calc(14px * var(--czt,1))/1.4 inherit;color:#6b5a48}#dsF.va{animation:dsV .45s ease both}@keyframes dsV{from{opacity:0;transform:translateX(var(--dv,16px)) rotate(.4deg)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){#dsF.va{animation:none}}#dsA{display:flex;align-items:center;justify-content:space-between;gap:8px}#dsN{color:#3a3a45}.bk div img.dsi{display:block;width:100%;height:auto;aspect-ratio:4/3;border-radius:6px;margin:0 0 6px;background:#fbf4e4}@media (max-height:520px){#dsF{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 14px;align-items:start}#dsF img{grid-row:1/9}}</style>'
);
/* ---------- garder ---------- */
/* une scène sans personne dedans ne se dessine pas */
const dsNon = (k, p) => /^(ds|hi|pm|cst_|cc|th|nu|vapeur|rig)/.test(k) || p.dot(contemplation.vc) > 1 - 1e-7;
const dsVu = (k, p) => {
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  },
  dsOk = u => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u || '');
async function dsLit() {
  carnetDessine.lu = 1;
  const P = await Promise.all(Array.from({ length: DSP }, (_, i) => store.get('dessins.' + i).catch(() => null)));
  for (const p of P)
    if (p && typeof p === 'object')
      for (const k in p) if (PAGES_DU_CARNET[k] && !carnetDessine.D[k] && p[k] && dsOk(p[k].u)) carnetDessine.D[k] = p[k];
  carnetDessine.lu = 2;
}
const dsCase = k => {
  let h = 0;
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % DSP;
};

/* ---------- voir ---------- : où est-il à l'image, est-il assez grand, rien devant ? */
function dsVois(k, p) {
  if (p.dot(contemplation.vc) < 0.8) return null;
  const g = Math.max(R, Planete.rayonDuSol(p));
  _ds1.copy(p).multiplyScalar(g + (DSG[k] > 1.1 ? 0.165 : 0.12) * Math.min(2.4, DSG[k] || 1));
  _ds2.copy(camera.position).sub(_ds1);
  const L = _ds2.length();
  if (_ds2.dot(p) < L * 0.12) return null;
  _ds3.copy(_ds1).project(camera);
  if (_ds3.z > 1 || Math.abs(_ds3.x) > 0.74 || Math.abs(_ds3.y) > 0.66) return null;
  const W = canvas.width,
    h = canvas.height,
    px = h / 2 / Math.tan((camera.fov * Math.PI) / 360) / L,
    w = clamp(px * (k.startsWith('s_') ? 1.15 : 0.92 * (DSG[k] || 1)), Math.min(W, h) * 0.2, Math.min(W, h * 1.33) * 0.96);
  if (px * 0.2 * (DSG[k] || 1) < Math.max(20, h * 0.034)) return null;
  _ds2.multiplyScalar(1 / L);
  for (const t of arbres) {
    if (t.dead || t.p.dot(p) < 0.94) continue;
    const q = _ds4
        .copy(t.p)
        .multiplyScalar(R + 0.1 + 0.33 * (t.s || 1))
        .sub(_ds1),
      a = q.dot(_ds2);
    if (a > 0.1 && a < L && q.lengthSq() - a * a < 0.09 * (t.s || 1)) return null;
  }
  return { x: (_ds3.x * 0.5 + 0.5) * W, y: (0.5 - _ds3.y * 0.5) * h, w };
}
const _ds4 = new V3(),
  _dsR = new THREE.Raycaster();
const _dsM = new THREE.Matrix4(),
  _dsU = new THREE.Mesh();
/* un fil touche-t-il cet objet ? Pour une troupe, on n'essaie que ceux qui sont près du fil : les autres ne coûtent qu'une distance */
function dsTouche(m, fil) {
  const geo = m.geometry;
  if (!m.isInstancedMesh) return fil.intersectObject(m, false).length > 0;
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  const E = m.instanceMatrix.array,
    b = geo.boundingSphere,
    O = fil.ray.origin,
    D = fil.ray.direction,
    large = b.center.length() + b.radius;
  _dsU.geometry = geo;
  _dsU.material = m.material;
  for (let i = 0; i < m.count; i++) {
    const o = i * 16,
      s = Math.sqrt(
        Math.max(
          E[o] ** 2 + E[o + 1] ** 2 + E[o + 2] ** 2,
          E[o + 4] ** 2 + E[o + 5] ** 2 + E[o + 6] ** 2,
          E[o + 8] ** 2 + E[o + 9] ** 2 + E[o + 10] ** 2
        )
      ),
      r = large * s,
      x = E[o + 12] - O.x,
      y = E[o + 13] - O.y,
      z = E[o + 14] - O.z,
      l = x * D.x + y * D.y + z * D.z;
    if (l < -r || l > fil.far + r || x * x + y * y + z * z - l * l > r * r) continue;
    m.getMatrixAt(i, _dsM);
    _dsU.matrixWorld.multiplyMatrices(m.matrixWorld, _dsM);
    const T = [];
    _dsU.raycast(fil, T);
    if (T.length) return true;
  }
  return false;
}
/* une colline sur le chemin du fil ? La hauteur du terrain suffit à le dire, sans essayer ses milliers de triangles */
function dsColline(fil) {
  const O = fil.ray.origin,
    D = fil.ray.direction,
    pas = 0.06;
  /* rien ne dépasse avant d'entrer dans la couche des montagnes */
  const b = O.dot(D),
    haut = R * (1 + hTop),
    k = b * b - O.lengthSq() + haut * haut;
  if (k < 0) return false;
  for (let t = Math.max(fil.near, -b - Math.sqrt(k)); t < fil.far; t += pas) {
    _ds5.copy(O).addScaledVector(D, t);
    const r = _ds5.length();
    if (r < R || r < Planete.rayonDuSol(_ds5.divideScalar(r)) - 0.01) return true;
  }
  return false;
}
const _ds5 = new V3();
/* rien devant ? on tend trois fils jusqu'à lui */
function* dsLibre(k, p) {
  const G = Math.min(2.4, DSG[k] || 1),
    M = [];
  scene.traverseVisible(o => {
    if (
      o.isMesh &&
      o.material &&
      !o.material.transparent &&
      o.material.side !== THREE.BackSide &&
      o.material.opacity > 0.5 &&
      o.geometry.attributes.position &&
      o.geometry !== pgeo &&
      o.geometry !== waterGeo &&
      !(o.isInstancedMesh && !o.count)
    )
      M.push(o);
  });
  yield;
  const c = p.clone().multiplyScalar(Math.max(R, Planete.rayonDuSol(p)) + 0.1 * Math.min(2, G)),
    L = c.distanceTo(camera.position),
    d = new V3(),
    x = new V3(1, 0, 0).applyQuaternion(camera.quaternion);
  let n = 0;
  for (const e of [0, -0.055, 0.055]) {
    d.copy(c)
      .addScaledVector(x, e * G)
      .sub(camera.position)
      .normalize();
    _dsR.set(camera.position, d);
    _dsR.near = 0.02;
    _dsR.far = L - 0.2 * G - 0.06;
    let cache = dsColline(_dsR);
    for (let i = 0; i < M.length && !cache; i++) {
      cache = dsTouche(M[i], _dsR);
      if (i % 8 === 7) {
        yield;
        /* le carnet n'a qu'un fil, et un autre a pu s'en servir entre-temps */
        _dsR.set(camera.position, d);
        _dsR.near = 0.02;
        _dsR.far = L - 0.2 * G - 0.06;
      }
    }
    if (cache && ++n > 1) return false;
  }
  return true;
}

/* ---------- dessiner ---------- */
function dsTrait(...a) {
  const G = dsPeindre(...a);
  let x = G.next();
  while (!x.done) x = G.next();
  return x.value;
}
/* la même main, qui s'arrête souvent : quelques lignes par image, et la planète ne tressaute pas */
function* dsPeindre(src, v, W = 320, h = 240, brut = 0) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  const sw = v.w,
    sh = (sw * h) / W;
  g.drawImage(
    src,
    clamp(v.x - sw / 2, 0, Math.max(0, src.width - sw)),
    clamp(v.y - sh * (brut ? 0.5 : 0.54), 0, Math.max(0, src.height - sh)),
    sw,
    sh,
    0,
    0,
    W,
    h
  );
  yield;
  const I = g.getImageData(0, 0, W, h),
    d = I.data,
    N = W * h,
    l = new Float32Array(N),
    al = new Float32Array(N);
  let m = 0,
    n = 0;
  for (let i = 0; i < N; i++) {
    const a = d[i * 4 + 3] / 255;
    al[i] = a;
    l[i] = a > 0.05 ? (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255 : 1;
    if (a > 0.5) {
      m += l[i];
      n++;
    }
  }
  if (n < N * 0.12 && !brut) return null;
  m /= n;
  let va = 0;
  for (let i = 0; i < N; i++) if (al[i] > 0.5) va += (l[i] - m) ** 2;
  if (va / n < 0.0012 && !brut) return null; /* rien à voir : on attend */
  yield;
  const gain = clamp(0.6 / m, 0.95, 2.6),
    P = [251, 244, 228],
    rn = hasardSeme((v.x * 7 + v.y * 13) | 0),
    A = Array.from({ length: 5 }, () => rn() * 6.28);
  for (let y = 0; y < h; y++) {
    if (y % 16 === 15) yield;
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        j = i * 4,
        a = al[i];
      const X = (x / W) * 2 - 1,
        Y = (y / h) * 2 - 1,
        t = Math.atan2(Y, X),
        r =
          Math.pow(X ** 4 + Y ** 4, 0.25) +
          0.035 * Math.sin(t * 3 + A[0]) +
          0.025 * Math.sin(t * 7 + A[1]) +
          0.018 * Math.sin(t * 13 + A[2]) +
          0.012 * Math.sin(x * 0.21 + y * 0.17 + A[3]);
      const e = clamp((0.93 - r) / 0.1, 0, 1) * a,
        lu = Math.min(1, l[i] * gain);
      const xg = x && x < W - 1 ? Math.abs(l[i + 1] - l[i - 1]) : 0,
        yg = y && y < h - 1 ? Math.abs(l[i + W] - l[i - W]) : 0,
        bo =
          clamp(((xg + yg) * gain - 0.16) * 1.5, 0, 0.75) *
          clamp((1.02 - r) / 0.08, 0, 1); /* l'aquarelle : un peu passée, un peu plus dense au bord de la tache */
      const bd = e > 0.02 && e < 0.75 ? 0.1 : 0,
        pal = 0.3 - bd + 0.05 * Math.sin(x * 0.05 + A[4]) * Math.sin(y * 0.06),
        ha = lu < 0.42 && (x + y) % 5 === 0 ? 0.16 : lu < 0.24 && (x - y + 400) % 5 === 0 ? 0.14 : 0;
      for (let k = 0; k < 3; k++) {
        let q = Math.min(255, d[j + k] * gain);
        q = q + (P[k] - q) * pal;
        q = P[k] + (q - P[k]) * e;
        q *= 1 - ha * e;
        q += ([58, 42, 36][k] - q) * bo;
        d[j + k] = q + (rn() - 0.5) * 7;
      }
      d[j + 3] = 255;
    }
  }
  g.putImageData(I, 0, 0);
  yield;
  return brut ? c : c.toDataURL('image/jpeg', 0.66);
}

/* ---------- feuilleter ---------- */

$('dsX').addEventListener('click', () => carnetDessine.ouvrir(false));
$('dsP').addEventListener('click', () => carnetDessine.page(carnetDessine.i - 1, -1));
$('dsS').addEventListener('click', () => carnetDessine.page(carnetDessine.i + 1, 1));
$('dsO').addEventListener('click', e => {
  if (e.target === $('dsO')) carnetDessine.ouvrir(false);
});
addEventListener(
  'keydown',
  e => {
    if ($('dsO').hidden) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const s = e.key === 'ArrowLeft' ? -1 : 1;
      if (carnetDessine.L.length > 1) carnetDessine.page(carnetDessine.i + s, s);
    }
  },
  true
);
{
  let x0 = null;
  $('dsF').addEventListener('pointerdown', e => {
    x0 = e.clientX;
  });
  $('dsF').addEventListener('pointerup', e => {
    if (x0 !== null && carnetDessine.L.length > 1 && Math.abs(e.clientX - x0) > 40) {
      const s = e.clientX < x0 ? 1 : -1;
      carnetDessine.page(carnetDessine.i + s, s);
    }
    x0 = null;
  });
  $('dsF').style.touchAction = 'pan-y';
}
$('czpBook').insertAdjacentHTML('afterend', '<button id="czpDes">🎨 Le carnet illustré</button>');
$('czpDes').addEventListener('click', () => {
  ouvrirLaPause(false);
  carnetDessine.ouvrir(true);
});
carnetDessine.brancher();
