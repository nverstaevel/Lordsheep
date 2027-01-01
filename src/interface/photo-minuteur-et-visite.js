/* ================= v106 : le confort =================
   Garder une image, s'endormir avec la planète, se laisser guider d'un lieu à l'autre au rythme de la musique, et ne pas dessiner ce qui n'est pas là. */
/* ---------- la photo ---------- */
class ModePhoto {
  w = 0;
  c = null;
  b = null;
  u = null;
  n = '';

  /* juste après le rendu, dans la même image : la toile est encore pleine */
  saisir() {
    if (albumDePhotos.on) return albumDePhotos.saisir();
    this.w = 0;
    const W = canvas.width,
      H = canvas.height;
    if (!W || !H) return;
    const c = document.createElement('canvas'),
      hk3 = foHaiku(),
      b0 = Math.max(64, Math.min(W, H) * 0.13),
      m = Math.round(b0 * 0.22),
      b = Math.round(b0 * (hk3 ? 1.75 : 1));
    c.width = W + 2 * m;
    c.height = H + m + b;
    const g = c.getContext('2d');
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, c.width, c.height);
    const v = document.createElement('canvas');
    v.width = W;
    v.height = H;
    const q = v.getContext('2d');
    phCiel(q, W, H);
    q.drawImage(canvas, 0, 0);
    g.drawImage(v, m, m);
    foPapier(g, W, H, m, b);
    const nom = memoireDePlanete.m ? memoireDePlanete.m.nom : 'La planète',
      an = memoireDePlanete.m ? enOrdinal(memoireDePlanete.m.an) + ' année' : '',
      o = contemplation
        .lookAll()
        .filter(o => o.p && o.p.dot(faceAuCiel) > Math.cos(0.09))
        .sort((a, b) => b.p.dot(faceAuCiel) - a.p.dot(faceAuCiel))[0],
      mot = $('poem').classList.contains('on') ? $('poem').textContent.replace(/\s*\n\s*/g, ' / ') : o ? o.t : '';
    g.fillStyle = '#2a2a35';
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    const L3 = hk3 || (mot ? [mot] : []),
      lg = () => Math.max(0, ...L3.map(l => g.measureText(l).width));
    let t = Math.round(b0 * 0.27);
    g.font = `italic ${t}px Fraunces,Georgia,serif`;
    while (L3.length && t > 9 && lg() > W * 0.96) g.font = `italic ${--t}px Fraunces,Georgia,serif`;
    L3.forEach((l, i) => g.fillText(l, c.width / 2, H + m + (hk3 ? b0 * (0.34 + 0.36 * i) : b * 0.38)));
    g.font = `600 ${Math.round(b0 * 0.17)}px system-ui,sans-serif`;
    g.fillStyle = '#6a6a78';
    g.fillText(
      `${nom} · ${['printemps', 'été', 'automne', 'hiver'][ecosysteme.si]}${an ? ' · ' + an : ''}`,
      c.width / 2,
      H + m + (hk3 ? b0 * 1.5 : b * (mot ? 0.74 : 0.5))
    );
    this.montrer(c, nom, mot);
  }

  montrer(c, nom, mot) {
    this.c = c;
    $('phG').textContent = '📌 Garder';
    $('phG').disabled = false;
    this.n = `${nom}-${['printemps', 'ete', 'automne', 'hiver'][ecosysteme.si]}.jpg`.normalize('NFD').replace(/[^\w.-]/g, '');
    c.toBlob(
      B => {
        if (!B) {
          contemplation.noteQ.unshift('La photo est floue. On recommence ?');
          return;
        }
        this.b = B;
        if (this.u) URL.revokeObjectURL(this.u);
        this.u = URL.createObjectURL(B);
        $('phI').src = this.u;
        $('phI').alt = mot || nom;
        $('phE').href = this.u;
        $('phE').download = this.n;
        let sh = false;
        try {
          sh = !!navigator.canShare && navigator.canShare({ files: [new File([B], this.n, { type: 'image/jpeg' })] });
        } catch (e) {}
        $('phS').hidden = !sh || !!phCl;
        if (phCl)
          phCl.then(d => {
            $('phE').hidden = !d;
          });
        $('phO').hidden = false;
        $('phX').focus();
      },
      'image/jpeg',
      0.93
    );
  }
}
const modePhoto = new ModePhoto();
function phCiel(g, W, H) {
  const nuit = clamp(+($('sky').style.opacity || (document.body.classList.contains('night') ? 1 : 0)), 0, 1),
    D = Math.hypot(W, H);
  {
    const x = ((isFinite(ambianceLumineuse.X) ? ambianceLumineuse.X : 50) / 100) * W,
      y = ((isFinite(ambianceLumineuse.Y) ? ambianceLumineuse.Y : 42) / 100) * H,
      r = g.createRadialGradient(x, y, 0, x, y, D * 0.75),
      c = luTxt[1] ? [1, 2, 3].map(i => '#' + luTxt[i]) : ['#eaf8ff', '#a3ddf6', '#4aa3dc'];
    r.addColorStop(0, c[0]);
    r.addColorStop(0.5, c[1]);
    r.addColorStop(1, c[2]);
    g.fillStyle = r;
    g.fillRect(0, 0, W, H);
  }
  if (nuit > 0.02) {
    g.save();
    g.globalAlpha = nuit;
    const r = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, D * 0.6);
    r.addColorStop(0, '#40508a');
    r.addColorStop(0.5, '#232c5c');
    r.addColorStop(1, '#11162f');
    g.fillStyle = r;
    g.fillRect(0, 0, W, H);
    const al = hasardSeme(7),
      k = Math.max(1, W / 900);
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = nuit * (0.35 + 0.65 * al());
      g.fillStyle = i % 5 ? '#ffffff' : '#ffe9a8';
      g.beginPath();
      g.arc(al() * W, al() * H, k * (0.5 + al()), 0, TAU);
      g.fill();
    }
    g.restore();
  }
}

/* dans un artifact, la page ne télécharge pas elle-même : elle propose le fichier, et la personne accepte ou non */
const phCl = window.claude && typeof window.claude.use === 'function' ? window.claude.use('downloads').catch(() => null) : null;
if (phCl)
  $('phE').addEventListener('click', async e => {
    e.preventDefault();
    const d = await phCl;
    if (!d || !modePhoto.b) return;
    try {
      await d.save({ filename: modePhoto.n, data: modePhoto.b });
      $('phE').textContent = '✓ Enregistrée';
    } catch (x) {
      $('phE').textContent = '⬇ Réessayer';
    }
    setTimeout(() => {
      $('phE').textContent = '⬇ Enregistrer';
    }, 2500);
  });
const fermerLaPhoto = () => {
  $('phO').hidden = true;
};
$('czPho').addEventListener('click', () => albumDePhotos.ouvrir(1));
$('czpPh').addEventListener('click', () => albumDePhotos.ouvrir(1));
$('phX').addEventListener('click', fermerLaPhoto);
$('phO').addEventListener('click', e => {
  if (e.target.id === 'phO') fermerLaPhoto();
});
$('phS').addEventListener('click', () => {
  navigator.share({ files: [new File([modePhoto.b], modePhoto.n, { type: 'image/jpeg' })] }).catch(() => {});
});

/* ---------- le minuteur : la musique s'éloigne, la lumière baisse, la planète s'arrête ---------- */
class DouceurDuDoigt {
  m = 0;
  t = 0;
  k = 0;
  fin = 0;

  mettre(m) {
    this.m = m;
    this.t = m * 60;
    if (!m && !this.fin) this.k = 0;
    $('czpDoV').textContent = m ? `${m} min` : 'non';
    $('doV').style.opacity = 0;
    doSon(1);
  }

  battre(rdt) {
    if (!this.m || this.fin) return;
    this.t -= rdt;
    const k = clamp(1 - this.t / 120, 0, 1);
    if (k > 0 && Math.abs(k - this.k) > 0.004) {
      this.k = k;
      doSon(Math.pow(1 - k, 1.6));
      $('doV').style.opacity = (0.9 * k * k).toFixed(3);
    }
    if (this.t <= 0) {
      this.fin = 1;
      reglerLaVitessepgSim(0);
      $('doV').style.opacity = 1;
      $('doV').classList.add('nuit');
      $('doT').hidden = false;
      if (sortieAudio && sortieAudio.ctx) sortieAudio.ctx.suspend();
      if (sonsDAmbiance.w) {
        sonsDAmbiance.w.release().catch(() => {});
        sonsDAmbiance.w = null;
      }
      memoireDePlanete.sale = 1;
      memoireDePlanete.garder();
    }
  }
}
const douceurDuDoigt = new DouceurDuDoigt();
const DOL = [0, 15, 30, 60];

const doSon = k => {
  if (!sortieAudio || !sortieAudio.ctx || !sortieAudio.ctx._fin) return;
  sortieAudio.ctx._fin.gain.setTargetAtTime(k, sortieAudio.ctx.currentTime, 0.6);
};
function doReveil() {
  if (!douceurDuDoigt.fin) return;
  douceurDuDoigt.fin = 0;
  douceurDuDoigt.k = 0;
  $('doV').classList.remove('nuit');
  $('doV').style.opacity = 0;
  $('doT').hidden = true;
  doSon(1);
  reglerLaVitessepgSim(1);
  retourDuSon.revenir();
  douceurDuDoigt.mettre(0);
  relireLaBarre();
  contemplation.noteQ.unshift('Bonjour. Rien n’a bougé');
}

$('czpDo').addEventListener('click', () => {
  douceurDuDoigt.mettre(DOL[(DOL.indexOf(douceurDuDoigt.m) + 1) % DOL.length]);
});
$('doV').addEventListener('click', doReveil);

/* ---------- la visite guidée : un lieu, une phrase de musique, un autre lieu ---------- */
class GuideDiscret {
  on = 0;
  i = 0;
  t = 0;
  L = [];
  s = '';

  /* le plus proche voisin, de proche en proche : on ne traverse pas la planète pour rien */
  aller(on) {
    if (!on) {
      if (!this.on) return;
      this.on = 0;
      if (this.film) vieEntiere.finir();
      $('gu').hidden = true;
      document.body.classList.remove('gu');
      if (sortieAudio && sortieAudio.czM && musique.ch !== this.ch0 && this.ch0) musique.ch = this.ch0;
      contemplation.idle = 0;
      return;
    }
    const R0 = guLieux();
    if (R0.length < 3) {
      contemplation.noteQ.unshift('La planète se réveille. Encore un instant');
      return;
    }
    if (plongee.on) plongee.sortir();
    if (vieNocturne.on) vieNocturne.sortir();
    Regard.suivre(null);
    this.L = [];
    let p = faceAuCiel.clone();
    while (R0.length) {
      R0.sort((a, b) => b[2].dot(p) - a[2].dot(p));
      const x = R0.shift();
      this.L.push(x);
      p = x[2];
    }
    this.on = 1;
    this.i = -1;
    this.t = 0;
    this.ch0 = musique.ch;
    musique.ch = 'auto';
    $('gu').hidden = false;
    document.body.classList.add('gu');
    guSuite();
  }

  temps() {
    if (!sortieAudio || !sortieAudio.czM || sndMode || !musique.cur || sortieAudio.ctx.state !== 'running') return true;
    const n = sortieAudio.czNext - sortieAudio.ctx.currentTime,
      r = this.nx;
    this.nx = sortieAudio.czNext;
    return r !== undefined && r !== sortieAudio.czNext && n > 0;
  }

  cadrer(rdt) {
    if (!this.on) return false;
    if (enPause) return true;
    contemplation.idle = 0;
    const x = this.L[this.i],
      q = x[2];
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;

    const a = Math.acos(clamp(faceAuCiel.dot(q), -1, 1));
    if (a > 1e-4) {
      _ca.crossVectors(faceAuCiel, q);
      if (_ca.lengthSq() > 1e-12) {
        _ca.normalize();
        this.v = Math.min((this.v || 0) + rdt * 0.06, 0.05 + a * 0.32);
        _cqq.setFromAxisAngle(_ca, Math.min(a, rdt * this.v));
        faceAuCiel.applyQuaternion(_cqq).normalize();
        nordDeLaVue.applyQuaternion(_cqq);
      }
    }
    if (this.arr) nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.018);
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    Regard.relireLesAngles();
    const d = a > 0.16 ? Math.min(19, 14.5 + a * 7) : x[3];
    positionDeVue.d += (d - positionDeVue.d) * Math.min(1, rdt * 0.55);
    if (!this.arr && a < 0.05) {
      this.arr = 1;
      this.v = 0;
      this.t = this.film ? 8 : 19;
      $('guC').classList.add('on');
    }
    this.t -= rdt;
    if (this.t <= 0 && (this.film || this.temps() || this.t < -6)) guSuite();
    return true;
  }
}
const guideDiscret = new GuideDiscret();
const guLieux = () =>
  [
    ['L’alpage', 'Des fleurs au ras du ciel, et un reste de neige', hauteMontagne.on && hauteMontagne.F[0] && hauteMontagne.F[0].p, 13],
    ['La tourbière', 'Des mares noires, des grues, et des plantes qui ont faim', tourbiere.on && tourbiere.c, 13.6],
    ['La source chaude', 'Les pierres sont tièdes, même l’hiver', natureDesPays.S && natureDesPays.S.c, 13],
    ['La lavande sauvage', 'Une fleur par abeille', natureDesPays.cl, 12.6],
    ['Le verger', 'Planté par des merles, surtout', natureDesPays.ce, 13.4],
    ['Le champ de coquelicots', 'On y voit passer le vent', natureDesPays.cb, 12.8],
    [
      'La lande aux pins',
      ['feu', 'cendre', 'repousse'].includes(feuEtRepousse.e) ? 'Elle repart de la cendre' : 'Elle a déjà brûlé, elle brûlera encore',
      feuEtRepousse.on && feuEtRepousse.c,
      13.8
    ],
    ['La savane', 'Tout le monde vient boire au même endroit', savane.c || (savaneEtLagune.G && savaneEtLagune.G.M[0].p), 14.4],
    ['Le bush', 'La terre rouge, et des bonds au loin', bushAustralien.on && bushAustralien.c, 14.2],
    ['La jungle', 'Quelqu’un vous a vu en premier', jungle.on && jungle.c, 13.8],
    ['La mangrove', 'Une forêt qui prend son bain', mangrove.on && mangrove.c, 13.8],
    ['Le rivage', 'La mer range et dérange', bordDeMer.on && bordDeMer.c, 12.8],
    ['La falaise aux oiseaux', 'Chacun retrouve sa porte', bordDeMer.on && bordDeMer.F.p, 13.4],
    ['L’île-volcan', 'La plus jeune terre du monde', ileVolcan.on && ileVolcan.g > 0.3 && ileVolcan.c, 14.6],
    ['Le désert', 'Il garde des fleurs pour plus tard', biomes.des && biomes.des.p, 14.6],
    ['La banquise', 'Ils tiennent chaud à tour de rôle', vieDesManchots.C && vieDesManchots.C.home, 13.6],
    ['La toundra', 'Au bout du monde, et bien habitée', toundra.on && toundra.M.L[0] && toundra.M.L[0].p, 14]
  ].filter(x => x[2] && isFinite(x[2].x));

function guSuite() {
  guideDiscret.i++;
  if (guideDiscret.i >= guideDiscret.L.length) {
    guideDiscret.film0 = guideDiscret.film;
    guideDiscret.aller(0);
    if (!guideDiscret.film0) contemplation.noteQ.unshift('Fin de la visite. Vous pouvez rester');
    guideDiscret.film0 = 0;
    return;
  }
  const x = guideDiscret.L[guideDiscret.i];
  guideDiscret.arr = 0;
  guideDiscret.t = 60;
  $('guN').textContent = `${guideDiscret.i + 1} / ${guideDiscret.L.length}`;
  $('guT').textContent = insecable(x[0]);
  $('guS').textContent = insecable(x[1]);
  $('guC').classList.remove('on');
}
/* on repart sur le premier temps d'une mesure, si la musique joue */

$('czpGu').addEventListener('click', () => {
  ouvrirLaPause(false);
  guideDiscret.aller(1);
});
$('guX').addEventListener('click', () => guideDiscret.aller(0));
$('guP').addEventListener('click', guSuite);
canvas.addEventListener('pointerdown', () => guideDiscret.aller(0));

/* ---------- les réglages d'origine ---------- */
$('czpRz').addEventListener('click', () => {
  for (const [id, v] of [
    ['czpVm', 100],
    ['czpVn', 100],
    ['czpVa', 100],
    ['czpLu', 100]
  ]) {
    $(id).value = v;
    $(id).dispatchEvent(new Event('input'));
    $(id).dispatchEvent(new Event('change'));
  }
  confortDeVue.reglerLeTexte(1, 1);
  pourTous.choisir('net', 'auto', 1);
  pourTous.choisir('doux', 'auto', 1);
  confortDeVue.reglerLaFinesse('auto', 1);
  reglerLaDureeDuJour(CZDAY.includes(4) ? 4 : CZDAY[0]);
  store.set('czDay', czDayMin);
  musique.ch = 'auto';
  oreilleDuPromeneur.non = {};
  store.set('czMq', []);
  oreilleDuPromeneur.noter();
  const s = $('czpMu');
  if (s) {
    s.value = 'auto';
    s.dispatchEvent(new Event('change'));
  }
  douceurDuDoigt.mettre(0);
  $('czpRz').textContent = '✓ Comme au premier jour';
  setTimeout(() => {
    $('czpRz').textContent = '↺ Réglages d’origine';
  }, 2200);
});

/* ---------- ne pas dessiner ce qui n'est pas là ---------- */
class Vibrations {
  L = null;
  n = 0;
  t = 0;
  h = [];

  auparavant() {
    if (!this.L || (this.t = (this.t + 1) % 240) === 0) {
      this.L = [];
      scene.traverse(m => {
        if (m.isInstancedMesh) this.L.push(m);
      });
    }
    this.n = 0;
    for (let i = 0; i < this.L.length; i++) {
      const m = this.L[i];
      if (m.count === 0 && m.visible) {
        m.visible = false;
        this.h[this.n++] = m;
      }
    }
  }

  ensuite() {
    for (let i = 0; i < this.n; i++) this.h[i].visible = true;
    this.n = 0;
  }
}
const vibrations = new Vibrations();
