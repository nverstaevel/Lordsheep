/* ================= v158 : les photos =================
   Le temps se suspend, on choisit le cadre et la lumière, et l'on repart avec une carte : un tirage, une aquarelle, ou une carte postale timbrée de la planète. */
class AlbumDePhotos extends Systeme {
  on = 0;
  f = 'libre';
  l = 'jour';
  t = 0;
  r = null;
  C = null;
  sp = 1;

  constructor() {
    super('PHS');
  }

  recommencer() {
    this.ouvrir(0);
  }

  dessiner() {
    if (this.on) {
      contemplation.idle = 0;
    }
  }

  cadre() {
    const W = innerWidth,
      h = innerHeight,
      r = PSF[this.f][1];
    if (!r) return { x: 0, y: 0, w: W, h };
    const b = $('phsB').hidden ? 0 : $('phsB').offsetHeight + 22,
      H0 = h - b - 14,
      w = Math.min(W - 24, H0 * r);
    return { x: (W - w) / 2, y: 14 + (H0 - w / r) / 2, w, h: w / r };
  }

  ouvrir(on) {
    if (!!this.on === !!on) return;
    if (on) {
      if (!$('czPanel').hidden) ouvrirLaPause(false);
      if (relief.play) return;
      this.on = 1;
      this.sp = enPause ? 0 : speed;
      reglerLaVitessepgSim(0);
      document.body.classList.add('phs');
      $('phsB').hidden = false;
      psCadre();
      $('phsP').focus({ preventScroll: true });
      if (!this.vu) {
        this.vu = 1;
        contemplation.evenement('phcadre', contemplation.vc);
        Carnet.remarquer('phcadre', contemplation.vc);
      }
    } else {
      this.on = 0;
      $('phsB').hidden = true;
      $('phsC').hidden = true;
      document.querySelectorAll('.phv').forEach(e => e.remove());
      document.body.classList.remove('phs');
      reglerLaVitessepgSim(this.sp);
      relireLaBarre();
    }
  }

  saisir() {
    modePhoto.w = 0;
    const W = canvas.width,
      h = canvas.height;
    if (!W || !h) return;
    const r = this.r || this.cadre(),
      k = W / innerWidth,
      ky = h / innerHeight,
      sx = Math.max(0, r.x * k),
      sy = Math.max(0, r.y * ky),
      sw = Math.min(W - sx, r.w * k),
      sh = Math.min(h - sy, r.h * ky),
      z = clamp(1500 / Math.max(sw, sh), 1, 2.4),
      pw = Math.round(sw * z),
      ph = Math.round(sh * z);
    const v = document.createElement('canvas');
    v.width = pw;
    v.height = ph;
    let q = v.getContext('2d');
    q.imageSmoothingQuality = 'high';
    if (this.l === 'eau') {
      const w = Math.min(pw, 1200),
        A = dsTrait(canvas, { x: sx + sw / 2, y: sy + sh / 2, w: sw }, w, Math.round((w * ph) / pw), 1);
      if (A) q.drawImage(A, 0, 0, pw, ph);
    } else {
      const f = document.createElement('canvas');
      f.width = W;
      f.height = h;
      const o = f.getContext('2d');
      phCiel(o, W, h);
      o.drawImage(canvas, 0, 0);
      q.drawImage(f, sx, sy, sw, sh, 0, 0, pw, ph);
      for (const c of PSL[this.l][1]) psFond(q, c, pw, ph);
    }
    /* le papier autour */
    const S = Math.min(pw, ph),
      m = Math.round(S * 0.045),
      carte = this.f === 'carte',
      bas = Math.round(S * (carte ? 0.2 : 0.17)),
      c = document.createElement('canvas');
    c.width = pw + 2 * m;
    c.height = ph + m + bas;
    const g = c.getContext('2d');
    g.fillStyle = this.l === 'eau' ? '#fbf4e4' : this.l === 'souvenir' ? '#f7ecd6' : '#fffaf0';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(v, m, m);
    const nom = memoireDePlanete.m ? memoireDePlanete.m.nom : 'La planète',
      an = memoireDePlanete.m ? memoireDePlanete.m.an : 1,
      o = contemplation
        .lookAll()
        .filter(o => o.p && o.p.dot(faceAuCiel) > Math.cos(0.12))
        .sort((a, b) => b.p.dot(faceAuCiel) - a.p.dot(faceAuCiel))[0],
      po = HAIKUS.length ? pick(HAIKUS)[1].replace(/\s*\n\s*/g, ' ') : '',
      mot = o ? o.t : po,
      col = '#2a2a35';
    g.textBaseline = 'middle';
    g.fillStyle = col;
    if (carte) {
      const l = pw * 0.62;
      let t = Math.round(bas * 0.24);
      g.textAlign = 'left';
      g.font = `italic ${t}px Fraunces,Georgia,serif`;
      const L = psLignes(g, mot, l, 2),
        y0 = ph + m + bas * (L.length > 1 ? 0.2 : 0.38);
      L.forEach((s, i) => g.fillText(s, m * 1.4, y0 + i * t * 1.25));
      g.fillStyle = '#6a6a78';
      g.font = `600 ${Math.round(bas * 0.13)}px system-ui,sans-serif`;
      g.fillText(
        `${nom} · ${['printemps', 'été', 'automne', 'hiver'][ecosysteme.si]}, ${enOrdinal(an)} année`,
        m * 1.4,
        ph + m + bas * 0.8
      );
      psTimbre(
        g,
        c.width - m * 1.2 - S * 0.13,
        ph + m + bas * 0.12,
        S * 0.19,
        o && PAGES_DU_CARNET[o.k] ? PAGES_DU_CARNET[o.k][1] : '🌍',
        nom,
        an
      );
    } else {
      let t = Math.round(bas * 0.27);
      g.textAlign = 'center';
      g.font = `italic ${t}px Fraunces,Georgia,serif`;
      const L = psLignes(g, mot, pw * 0.94, 2);
      if (L.length > 1) {
        t = Math.round(t * 0.82);
        g.font = `italic ${t}px Fraunces,Georgia,serif`;
      }
      const M = psLignes(g, mot, pw * 0.94, 2);
      M.forEach((s, i) => g.fillText(s, c.width / 2, ph + m + bas * (M.length > 1 ? 0.24 : 0.38) + i * t * 1.2));
      g.fillStyle = '#6a6a78';
      g.font = `600 ${Math.round(bas * 0.15)}px system-ui,sans-serif`;
      g.fillText(
        `${nom} · ${['printemps', 'été', 'automne', 'hiver'][ecosysteme.si]} · ${enOrdinal(an)} année`,
        c.width / 2,
        ph + m + bas * 0.8,
        pw
      );
    }
    this.ouvrir(0);
    modePhoto.montrer(c, nom, mot);
    if (carte) {
      contemplation.evenement('phcarte', contemplation.vc);
      Carnet.remarquer('phcarte', contemplation.vc);
    }
  }
}
const albumDePhotos = new AlbumDePhotos();
const PSF = {
  libre: ['Libre', 0],
  carre: ['Carré', 1],
  portrait: ['Portrait', 0.8],
  large: ['Large', 16 / 9],
  carte: ['Carte postale', 1.5]
};
/* une lumière, ce sont quelques voiles posés l'un sur l'autre ; les mêmes à l'écran et sur le tirage */
const PSL = {
  jour: ['Du moment', []],
  doree: [
    'Dorée',
    [
      ['soft-light', 'l', ['#ffcf7a', '#ff8a4a'], 0.75],
      ['screen', 'r', ['#ffb25a', '#000000'], 0.34, 0.78, 0.12]
    ]
  ],
  lune: [
    'De lune',
    [
      ['multiply', 'l', ['#8ba0e6', '#5c6cb8'], 0.82],
      ['screen', 'r', ['#a9bcff', '#000000'], 0.3, 0.3, 0.1]
    ]
  ],
  brume: [
    'Brume',
    [
      ['screen', 'l', ['#20262a', '#8d9aa0', '#e8efee'], 0.62],
      ['soft-light', 'l', ['#ffffff', '#dfe9ee'], 0.3]
    ]
  ],
  souvenir: [
    'Souvenir',
    [
      ['saturation', 'l', ['#8a7a6a', '#8a7a6a'], 0.72],
      ['multiply', 'l', ['#fff0cf', '#f0d3a4'], 0.7],
      ['multiply', 'r', ['#ffffff', '#c9b193'], 0.7, 0.5, 0.5]
    ]
  ],
  eau: [
    'Aquarelle',
    [
      ['saturation', 'l', ['#a08a7a', '#a08a7a'], 0.3],
      ['screen', 'l', ['#6a6050', '#6a6050'], 0.5]
    ]
  ]
};
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="phsC" aria-hidden="true" hidden></div><div id="phsV" aria-hidden="true"></div><div id="phsB" role="dialog" aria-label="Préparer une photo" hidden><div class="phr" id="phsF" role="group" aria-label="Cadre"></div><div class="phr" id="phsL" role="group" aria-label="Lumière"></div><div class="phr"><button class="czb" id="phsT"></button><button class="czb" id="phsP">📷 Prendre</button><button class="czb" id="phsX">Fermer</button></div></div><div id="phsG" class="czov" hidden><div class="czcard" role="dialog" aria-labelledby="phsGT"><div class="head"><h2 id="phsGT">Mes cartes</h2><button class="czb" id="phsGX">Fermer</button></div><p class="czsmall" id="phsGN"></p><div id="phsGL"></div></div></div>'
);
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#phsC{position:fixed;z-index:29;pointer-events:none;box-shadow:0 0 0 200vmax #0b1a2e99;outline:2px solid #fffaf0;outline-offset:-1px}#phsC[hidden],#phsB[hidden]{display:none}#phsC.gr{background:linear-gradient(90deg,#0000 calc(33.33% - .5px),#fffaf066 0,#fffaf066 calc(33.33% + .5px),#0000 0,#0000 calc(66.66% - .5px),#fffaf066 0,#fffaf066 calc(66.66% + .5px),#0000 0),linear-gradient(#0000 calc(33.33% - .5px),#fffaf066 0,#fffaf066 calc(33.33% + .5px),#0000 0,#0000 calc(66.66% - .5px),#fffaf066 0,#fffaf066 calc(66.66% + .5px),#0000 0)}.phv{position:fixed;pointer-events:none;z-index:27}#phsB{position:fixed;z-index:31;left:0;right:0;bottom:max(10px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}.phr{display:flex;gap:6px;max-width:100vw;box-sizing:border-box;padding:2px 10px;overflow-x:auto;scrollbar-width:none;pointer-events:auto}.phr::-webkit-scrollbar{display:none}.phr .czb{flex:0 0 auto;min-height:42px;white-space:nowrap}#phsB .czb[aria-pressed=false]{opacity:1;text-decoration:none}#phE{display:inline-flex;align-items:center}#phsB .czb[aria-pressed=true]{background:#dff0d0;border-color:#5c8a3a}#phsP{font-weight:700}body.phs #czBar,body.phs #czCmp,body.phs #czPho,body.phs #czNote,body.phs #poem,body.phs #his,body.phs #hisB,body.phs #amB,body.phs #czTip,body.phs #czFol,body.phs #czVieB,body.phs #czMus,body.phs #czDrop,body.phs #czDive,body.phs #lp,body.phs #lpB,body.phs #cyc{display:none!important}#phsGL{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:14px}#phsGL figure{margin:0}#phsGL img{display:block;width:100%;height:auto;border-radius:3px;box-shadow:0 6px 16px #0b1a2e33}#phsGL button{margin-top:6px}@media (max-height:520px){#phsB{gap:4px}.phr .czb{min-height:36px}}</style>'
);
/* ---------- le cadre ---------- */

const psCss = c =>
  `${c[1] === 'l' ? `linear-gradient(180deg,${c[2].join(',')})` : `radial-gradient(ellipse 75% 75% at ${(c[4] * 100).toFixed(0)}% ${(c[5] * 100).toFixed(0)}%,${c[2].join(',')})`}`;
function psCadre() {
  if (!albumDePhotos.on) return;
  const r = (albumDePhotos.r = albumDePhotos.cadre()),
    C = $('phsC');
  C.hidden = !PSF[albumDePhotos.f][1];
  C.className = 'gr';
  Object.assign(C.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  document.querySelectorAll('.phv').forEach(e => e.remove());
  for (const c of PSL[albumDePhotos.l][1]) {
    const e = document.createElement('div');
    e.className = 'phv';
    Object.assign(e.style, {
      left: r.x + 'px',
      top: r.y + 'px',
      width: r.w + 'px',
      height: r.h + 'px',
      background: psCss(c),
      mixBlendMode: c[0],
      opacity: c[3]
    });
    document.body.appendChild(e);
  }
  for (const [id, k] of [
    ['phsF', 'f'],
    ['phsL', 'l']
  ])
    for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.k === albumDePhotos[k]);
  $('phsT').textContent = enPause ? '▶ Laisser vivre' : '⏸ Suspendre';
}
for (const [id, T, k] of [
  ['phsF', PSF, 'f'],
  ['phsL', PSL, 'l']
])
  for (const c in T) {
    const b = document.createElement('button');
    b.className = 'czb';
    b.dataset.k = c;
    b.textContent = T[c][0];
    b.addEventListener('click', () => {
      albumDePhotos[k] = c;
      psCadre();
      b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    $(id).appendChild(b);
  }

function psClic() {
  $('phF').classList.remove('on');
  void $('phF').offsetWidth;
  $('phF').classList.add('on');
  modePhoto.w = 1;
}
/* ---------- le tirage ---------- */
function psFond(g, c, W, h) {
  const d = c[1] === 'l' ? g.createLinearGradient(0, 0, 0, h) : null;
  g.save();
  g.globalCompositeOperation = c[0];
  g.globalAlpha = c[3];
  if (d) {
    c[2].forEach((x, i) => d.addColorStop(i / (c[2].length - 1), x));
    g.fillStyle = d;
    g.fillRect(0, 0, W, h);
  } else {
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    c[2].forEach((x, i) => r.addColorStop(i / (c[2].length - 1), x));
    g.translate(c[4] * W, c[5] * h);
    g.scale(W * 0.75, h * 0.75);
    g.fillStyle = r;
    g.fillRect(-4, -4, 8, 8);
  }
  g.restore();
}
/* le timbre : dentelé, à la couleur de la saison, et le cachet de la planète par-dessus */
function psTimbre(g, x, y, s, em, nom, an) {
  const w = s,
    h = s * 1.22;
  g.save();
  g.translate(x, y);
  g.rotate(0.05);
  g.shadowColor = '#0b1a2e55';
  g.shadowBlur = s * 0.06;
  g.shadowOffsetY = s * 0.02;
  g.fillStyle = '#fffdf6';
  g.beginPath();
  g.rect(-w / 2, -h / 2, w, h);
  g.fill();
  g.shadowColor = 'transparent';
  g.globalCompositeOperation = 'destination-out';
  g.globalCompositeOperation = 'source-over';
  const n = 9,
    m = 11,
    ro = w / n / 3.1;
  g.fillStyle = '#e9e2d0';
  for (let i = 0; i <= n; i++)
    for (const e of [-1, 1]) {
      g.beginPath();
      g.arc(-w / 2 + (i * w) / n, (e * h) / 2, ro, 0, TAU);
      g.fill();
    }
  for (let i = 0; i <= m; i++)
    for (const e of [-1, 1]) {
      g.beginPath();
      g.arc((e * w) / 2, -h / 2 + (i * h) / m, ro, 0, TAU);
      g.fill();
    }
  const C = [
      ['#ffd9e4', '#f59ab4'],
      ['#ffe9a0', '#f0b04a'],
      ['#ffd0a0', '#d9743a'],
      ['#d9ecff', '#7ea8d8']
    ][ecosysteme.si],
    d = g.createLinearGradient(0, -h / 2, 0, h / 2);
  d.addColorStop(0, C[0]);
  d.addColorStop(1, C[1]);
  g.fillStyle = d;
  g.fillRect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.84);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#2a2a35';
  g.font = `${Math.round(w * 0.46)}px system-ui,"Apple Color Emoji","Noto Color Emoji",sans-serif`;
  g.fillText(em, 0, -h * 0.04);
  g.font = `italic 600 ${Math.round(w * 0.1)}px Fraunces,Georgia,serif`;
  g.fillText(nom.toUpperCase().slice(0, 14), 0, h * 0.34, w * 0.74);
  g.restore();
  g.save();
  g.translate(x - s * 0.78, y + s * 0.3);
  g.rotate(-0.18);
  g.globalAlpha = 0.62;
  g.strokeStyle = g.fillStyle = '#28324e';
  g.lineWidth = Math.max(1.5, s * 0.018);
  for (const r of [0.46, 0.34]) {
    g.beginPath();
    g.arc(0, 0, s * r, 0, TAU);
    g.stroke();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `italic 600 ${Math.round(s * 0.115)}px Fraunces,Georgia,serif`;
  g.fillText(['PRINT.', 'ÉTÉ', 'AUT.', 'HIVER'][ecosysteme.si], 0, -s * 0.09);
  g.fillText('AN ' + an, 0, s * 0.09);
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    for (let k = 0; k <= 20; k++) {
      const a = s * (0.5 + k * 0.05),
        b = s * (-0.24 + i * 0.16 + 0.03 * Math.sin(k * 0.9));
      k ? g.lineTo(a, b) : g.moveTo(a, b);
    }
    g.stroke();
  }
  g.restore();
}
function psLignes(g, t, w, n) {
  const M = t.split(' '),
    L = [''];
  for (const m of M) {
    const s = L[L.length - 1],
      k = s ? s + ' ' + m : m;
    if (g.measureText(k).width > w && s) {
      if (L.length >= n) {
        L[L.length - 1] = s + '…';
        return L;
      }
      L.push(m);
    } else L[L.length - 1] = k;
  }
  return L;
}

/* ---------- garder ---------- quatre tiroirs de trois cartes */
const psLit = async () => {
    const L = [];
    for (const P of await Promise.all([0, 1, 2, 3].map(i => store.get('cartes.' + i).catch(() => null))))
      if (Array.isArray(P)) L.push(...P.filter(x => x && dsOk(x.u)));
    return L.sort((a, b) => b.t - a.t);
  },
  psRange = L => {
    for (let i = 0; i < 4; i++) store.set('cartes.' + i, L.slice(i * 3, i * 3 + 3));
  };
async function psGarde() {
  const c = modePhoto.c,
    b = $('phG');
  if (!c) return;
  b.disabled = true;
  const w = Math.min(640, c.width),
    d = document.createElement('canvas');
  d.width = w;
  d.height = Math.round((w * c.height) / c.width);
  const g = d.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, d.width, d.height);
  const L = await psLit();
  L.unshift({ u: d.toDataURL('image/jpeg', 0.74), t: Date.now(), n: ($('phI').alt || '').slice(0, 120), w: d.width, h: d.height });
  psRange(L.slice(0, 12));
  b.textContent = '✓ Gardée';
}
async function psGal() {
  $('phsG').hidden = false;
  $('phsGX').focus({ preventScroll: true });
  const L = await psLit(),
    G = $('phsGL');
  G.innerHTML = '';
  $('phsGN').textContent = L.length
    ? 'Les douze dernières. Les plus anciennes laissent leur place.'
    : 'Rien d’accroché pour le moment. Prenez une photo, puis touchez « Garder ».';
  for (const x of L) {
    const f = document.createElement('figure'),
      i = new Image(),
      b = document.createElement('button');
    i.src = x.u;
    i.alt = x.n || 'Une carte';
    if (x.w > 0 && x.h > 0) {
      i.width = +x.w;
      i.height = +x.h;
    }
    b.className = 'czb';
    b.textContent = 'Décrocher';
    b.addEventListener('click', async () => {
      if (!b._s) {
        b._s = 1;
        b.textContent = 'Décrocher pour de bon ?';
        return;
      }
      psRange((await psLit()).filter(y => y.t !== x.t));
      f.remove();
    });
    f.append(i, b);
    G.appendChild(f);
  }
}
$('phX').insertAdjacentHTML('beforebegin', '<button class="czb" id="phG">📌 Garder</button>');
$('phG').addEventListener('click', psGarde);
$('czpPh').insertAdjacentHTML('afterend', '<button id="czpCar">🖼 Mes cartes</button>');
$('czpCar').addEventListener('click', () => {
  ouvrirLaPause(false);
  psGal();
});
$('phsP').addEventListener('click', psClic);
$('phsX').addEventListener('click', () => albumDePhotos.ouvrir(0));
$('phsT').addEventListener('click', () => {
  reglerLaVitessepgSim(enPause ? albumDePhotos.sp || 1 : 0);
  psCadre();
});
$('phsGX').addEventListener('click', () => {
  $('phsG').hidden = true;
});
$('phsG').addEventListener('click', e => {
  if (e.target === $('phsG')) $('phsG').hidden = true;
});
addEventListener('resize', psCadre);
albumDePhotos.brancher();
