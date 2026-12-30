/* ================= v448 : la loupe =================
   Un seul bouton. On le touche, ou on le fait glisser sur la planète : la loupe suit le doigt, et la terre s'ouvre sous le verre.
   La réglette, à côté, fait descendre de couche en couche. La planète, autour, ne bouge pas : on ne la quitte jamais. */
class Loupe extends Systeme {
  on = 0;
  /* le milieu du verre à l'écran, et son rayon */
  x = 0;
  y = 0;
  r = 110;
  /* la profondeur voulue, et celle où l'on est */
  P = 0.2;
  p = 0.2;
  calme = 0;
  /* un lieu à montrer dès que la planète y est ; et les pages déjà notées */
  but = null;
  suivie = null;
  lues = new Set();
  st = {};
  lieu = null;
  /* vers la droite de l'écran, et ce que le verre embrasse de la planète */
  droite = new V3(1, 0, 0);
  rayon = 0.1;
  pays = null;
  monde = null;
  tenue = null;

  /* tout en haut, la cime des arbres ; tout en bas, la roche */
  static CIME = -0.55;
  static FOND = 5.2;

  constructor() {
    super('LP');
    document.head.insertAdjacentHTML('beforeend', Loupe.STYLE);
    document.body.insertAdjacentHTML(
      'beforeend',
      `<button id="lpB" aria-label="Prendre la loupe" aria-pressed="false">${Loupe.DESSIN}</button>
<div id="lp" hidden role="group" aria-label="Loupe. Les flèches la déplacent, Page haut et Page bas changent la profondeur, Échap la range.">
<i class="man"></i><div class="ver" tabindex="0" role="img" aria-label="Sous la loupe"></div><span class="nom" aria-live="polite"></span>
<div class="reg" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Profondeur" aria-valuemin="0" aria-valuemax="100"><b></b></div></div>`
    );
    this.bouton = $('lpB');
    this.boite = $('lp');
    this.verre = this.boite.querySelector('.ver');
    this.reglette = this.boite.querySelector('.reg');
    this.etiquette = this.boite.querySelector('.nom');
    this.ecouter();
  }

  static DESSIN =
    '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M21 21l9 9" stroke="#2a201a" stroke-width="8" stroke-linecap="round"/><path d="M21 21l9 9" stroke="#c98b3c" stroke-width="4.500" stroke-linecap="round"/><circle cx="14" cy="14" r="10.500" fill="#bfe6f5" stroke="#2a201a" stroke-width="2.500"/><path d="M4.500 16q9-4 19 0a10 10 0 0 1-19 0z" fill="#80552f"/><path d="M4.500 16q9-4 19 0" stroke="#5da83c" stroke-width="2.500" fill="none"/></svg>';

  static STYLE = `<style>
#lpB{position:fixed;left:max(10px,env(safe-area-inset-left));top:50%;transform:translateY(-50%);z-index:27;width:56px;height:56px;padding:0;border:2.5px solid #2a201a;border-radius:50%;background:#fffdf6;display:grid;place-items:center;cursor:grab;touch-action:none;box-shadow:0 3px 0 #2a201a55;opacity:0;pointer-events:none;transition:opacity .6s}
#lpB.on{opacity:1;pointer-events:auto}#lpB[aria-pressed=true]{background:#ffe9a8}#lpB:focus-visible{outline:3px solid #2b4a6f;outline-offset:3px}
body.czquiet #lpB.on:not(:focus-visible){opacity:.35}
#lp{position:fixed;left:0;top:0;z-index:26;width:0;height:0;touch-action:none;user-select:none;-webkit-user-select:none}
#lp .ver{position:absolute;left:calc(var(--r)*-1);top:calc(var(--r)*-1);width:calc(var(--r)*2);height:calc(var(--r)*2);border-radius:50%;box-sizing:border-box;cursor:grab;box-shadow:0 0 0 2.5px #2a201a,0 0 0 10px #c98b3c,0 0 0 12.5px #2a201a,0 10px 26px #0006;background:radial-gradient(circle at 32% 24%,#ffffff40,#fff0 34%)}
#lp .ver:focus-visible{outline:3px solid #fff;outline-offset:14px}
#lp .man{position:absolute;left:0;top:0;width:calc(var(--r)*.85);height:22px;margin-top:-11px;transform-origin:0 50%;transform:rotate(var(--m)) translateX(calc(var(--r) + 10px));background:#a5682c;border:2.5px solid #2a201a;border-radius:4px 12px 12px 4px;cursor:grab}
#lp.prise,#lp.prise *{cursor:grabbing}
#lp .nom{position:absolute;left:0;top:calc(var(--r) + 20px);transform:translateX(-50%);white-space:nowrap;font:700 17px "Comic Neue",sans-serif;color:#2a2a35;background:#fffdf6e6;border-radius:12px;padding:2px 12px;pointer-events:none}
#lp.haut .nom{top:auto;bottom:calc(var(--r) + 20px)}#lp .nom:empty{display:none}
#lp .reg{position:absolute;left:calc(var(--c)*(var(--r) + 40px) - 22px);top:calc(var(--r)*-.8);width:44px;height:calc(var(--r)*1.6);cursor:ns-resize;touch-action:none}
#lp .reg::before{content:"";position:absolute;left:16px;top:0;bottom:0;width:12px;box-sizing:border-box;border:2.5px solid #2a201a;border-radius:9px;background:linear-gradient(#6cae3e 0 9%,#80552f 9% 50%,#8f8b94 50% 80%,#e8703a)}
#lp .reg b{position:absolute;left:7px;top:calc(var(--p)*100%);width:30px;height:30px;margin-top:-15px;box-sizing:border-box;border:2.5px solid #2a201a;border-radius:50%;background:#ffe9a8;box-shadow:0 2px 0 #2a201a66}
#lp .reg:focus-visible{outline:3px solid #fff;border-radius:14px}
</style>`;

  ecouter() {
    const b = this.bouton,
      prendre = (e, el, dx, dy) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        this.tenue = { id: e.pointerId, dx, dy, x0: e.clientX, y0: e.clientY, bouge: 0 };
        this.boite.classList.add('prise');
      };
    b.addEventListener('pointerdown', e => {
      if (e.button) return;
      this.posee = 0;
      prendre(e, b, 0, 0);
      this.tenue.bouton = 1;
    });
    for (const el of [this.verre, this.boite.querySelector('.man')])
      el.addEventListener('pointerdown', e => {
        if (e.button) return;
        this.verre.focus({ preventScroll: true });
        prendre(e, el, this.x - e.clientX, this.y - e.clientY);
      });
    const bouger = e => {
        const t = this.tenue;
        if (!t || t.id !== e.pointerId) return;
        if (!t.bouge && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 7) return;
        t.bouge = 1;
        if (t.bouton) {
          this.ouvrir();
          /* tirée du bouton, elle passe au-dessus du doigt : on voit ce qu'on regarde */
          t.dy = e.pointerType === 'mouse' ? 0 : -this.r - 26;
        }
        this.aller(e.clientX + t.dx, e.clientY + t.dy);
      },
      lacher = e => {
        const t = this.tenue;
        if (!t || t.id !== e.pointerId) return;
        this.tenue = null;
        this.boite.classList.remove('prise');
        if (t.bouton) this.posee = t.bouge;
      };
    addEventListener('pointermove', bouger);
    addEventListener('pointerup', lacher);
    addEventListener('pointercancel', lacher);
    b.addEventListener('click', () => {
      /* le doigt qui vient de poser la loupe ne la range pas */
      if (this.posee) return (this.posee = 0);
      this.on ? this.ranger() : this.ouvrir(innerWidth / 2, innerHeight * 0.46);
    });
    const R = this.reglette,
      regler = e => {
        const q = R.getBoundingClientRect();
        this.descendre(lerp(this.cime(), Loupe.FOND, clamp((e.clientY - q.top) / q.height, 0, 1)));
      };
    R.addEventListener('pointerdown', e => {
      e.preventDefault();
      R.focus({ preventScroll: true });
      R.setPointerCapture(e.pointerId);
      regler(e);
    });
    R.addEventListener('pointermove', e => R.hasPointerCapture(e.pointerId) && regler(e));
    this.boite.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        this.descendre(this.P + clamp(e.deltaY, -120, 120) * 0.0035);
      },
      { passive: false }
    );
  }

  /* les touches de la planète la consultent d'abord ; vrai : elle a pris celle-ci */
  touche(e) {
    this.suivie = null;
    const pas = 24,
      D = { ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, -pas], ArrowDown: [0, pas] }[e.key],
      surLaReglette = e.target === this.reglette;
    if (e.key === 'Escape') {
      if (this.boite.contains(document.activeElement)) this.bouton.focus();
      this.ranger();
    } else if (!this.boite.contains(e.target)) return false;
    else if (e.key === 'PageDown' || (surLaReglette && e.key === 'ArrowDown')) this.descendre(this.P + 0.3);
    else if (e.key === 'PageUp' || (surLaReglette && e.key === 'ArrowUp')) this.descendre(this.P - 0.3);
    else if (D && !surLaReglette) this.aller(this.x + D[0], this.y + D[1]);
    else return false;
    e.preventDefault();
    e.stopImmediatePropagation();
    return true;
  }

  permise() {
    return commence && !chargement.on && !relief.play && echEt() === 'p' && !dansLesNuages.on && !anneeEntiere.on;
  }

  ouvrir(x, y) {
    if (this.on || !this.permise()) return;
    if (!this.monde) this.monde = new MondeDeLaLoupe();
    this.on = 1;
    this.lieu = this.pays = null;
    this.p = this.P = 0.2;
    this.boite.hidden = false;
    this.bouton.setAttribute('aria-pressed', 'true');
    this.bouton.setAttribute('aria-label', 'Ranger la loupe');
    if (confortDeVue.fol) Regard.suivre(null);
    confortDeVue.vx = confortDeVue.vy = 0;
    this.aller(x === undefined ? innerWidth / 2 : x, y === undefined ? innerHeight / 2 : y);
    Sons.bruit('soin', faceAuCiel);
  }

  /* aller voir quelque chose : on attend que la planète soit tournée, puis le verre se pose dessus */
  montrer(p) {
    this.ranger();
    this.but = { p: p.clone(), t: 0 };
  }

  /* tant que la planète finit de tourner, le verre reste sur le lieu ; dès qu'on y touche, il est à nous */
  seCaler() {
    const t = this.tenue;
    if ((t && (!t.bouton || t.bouge)) || (this.calme > 1 && !voyageDeLEau.on)) return (this.suivie = null);
    const v = _nb.copy(this.suivie).multiplyScalar(Planete.rayonDuSol(this.suivie)).project(camera);
    this.aller(((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight);
    this.vx = this.vy = 0;
  }

  attendre(rdt) {
    const b = this.but;
    if ((b.t += rdt) > 9 || confortDeVue.fol) return (this.but = null);
    contemplation.idle = 0;
    const loin = Sphere.distance(faceAuCiel, b.p) > 0.15;
    /* la balade ou une autre envie avait détourné la planète : on la ramène */
    if (loin && positionDeVue.tth === null) Regard.viser(b.p);
    if (loin || !this.permise() || b.t < 0.8) return;
    this.but = null;
    this.ouvrir(innerWidth / 2, innerHeight / 2);
    this.suivie = b.p;
    this.seCaler();
    this.P = this.p = -0.15;
  }

  ranger() {
    if (!this.on) return;
    this.on = 0;
    this.suivie = null;
    this.boite.hidden = true;
    this.bouton.setAttribute('aria-pressed', 'false');
    this.bouton.setAttribute('aria-label', 'Prendre la loupe');
  }

  recommencer() {
    this.lieu = this.pays = this.but = null;
    if (this.monde) this.monde.habitants.maisons.recommencer();
  }

  /* en mer, on peut remonter jusqu'à la surface */
  cime() {
    return Loupe.CIME - Math.min(2.5, (this.monde && this.monde.eau) || 0);
  }

  /* la loupe regarde-t-elle la mer ? Alors la vie du fond se montre, comme au plongeur */
  enMer() {
    return !!this.on && !!this.monde && this.monde.eau > 0.05 && this.p < 1.6;
  }

  /* est-on descendu sous la surface ? La musique et l'air changent avec nous */
  dessous() {
    return !!this.on && this.p > 0.7;
  }

  descendre(p) {
    this.P = clamp(p, this.cime(), Loupe.FOND);
    contemplation.idle = 0;
  }

  /* le verre reste entier à l'écran ; au bord, c'est la planète qui tourne */
  aller(x, y) {
    this.r = clamp(Math.min(innerWidth, innerHeight) * 0.27, 90, 200);
    const m = this.r + 14;
    this.vx = x < m ? 1 : x > innerWidth - m ? -1 : 0;
    this.vy = y < m ? 1 : y > innerHeight - m ? -1 : 0;
    this.x = clamp(x, m, innerWidth - m);
    this.y = clamp(y, m, innerHeight - m);
    contemplation.idle = 0;
    this.habiller();
  }

  /* la réglette et le manche passent du côté où il y a de la place */
  habiller() {
    const s = this.boite.style,
      droite = this.x + this.r + 66 < innerWidth || this.x < innerWidth / 2;
    s.transform = `translate(${this.x}px,${this.y}px)`;
    s.setProperty('--r', this.r + 'px');
    s.setProperty('--c', droite ? 1 : -1);
    s.setProperty('--m', this.y + this.r * 1.7 > innerHeight ? (droite ? '225deg' : '315deg') : droite ? '135deg' : '45deg');
    /* le nom passe au-dessus du verre quand il couvrirait le poème */
    const dessous = this.y + this.r + 56;
    this.boite.classList.toggle('haut', dessous > innerHeight || (dessous > innerHeight - 190 && this.y - this.r - 56 > 60));
  }

  /* quel sol, à cet endroit de la planète */
  static sol(p) {
    const l = ssLieu(p);
    if (l) return l;
    if (ssAuBord(p)) return 'plage';
    const k = Planete.paysDuSousSol(p);
    return COUCHES[k] ? k : 'herbe';
  }

  /* le point du sol sous ce point de l'écran : le relief compte, on vise deux fois */
  static viser(x, y) {
    const p = pickDir(x, y);
    if (!p) return null;
    p.normalize();
    for (let i = 0; i < 3; i++) {
      Loupe.BOULE.radius = Math.max(R * 0.98, Planete.rayonDuSol(p));
      if (!ray.ray.intersectSphere(Loupe.BOULE, _nb)) break;
      p.copy(_nb).normalize();
    }
    return p;
  }

  static BOULE = new THREE.Sphere(new V3(), 1);

  regarder(rdt) {
    const but = Loupe.viser(this.x, this.y),
      M = this.monde;
    if (!but) return false;
    const bord = Loupe.viser(this.x + this.r * 0.5, this.y) || Loupe.viser(this.x - this.r * 0.5, this.y);
    /* le regard rejoint le doigt en douceur : le paysage défile, il ne saute pas */
    const avant = this.lieu,
      p = avant
        ? avant
            .clone()
            .lerp(voyageDeLEau.on ? but : M.habitants.retenir(but.clone(), this.rayon), Math.min(1, rdt * 5))
            .normalize()
        : but;
    if (bord)
      this.droite
        .copy(bord)
        .sub(but)
        .multiplyScalar(Loupe.viser(this.x + this.r * 0.5, this.y) ? 1 : -1);
    this.droite.addScaledVector(p, -p.dot(this.droite)).normalize();
    /* le grossissement ne dépend que de la distance de la planète, jamais de l'endroit */
    const a = Loupe.viser(innerWidth / 2, innerHeight / 2),
      b = Loupe.viser(innerWidth / 2 + this.r * 0.5, innerHeight / 2);
    if (a && b) this.rayon = clamp(a.distanceTo(b) * 0.8, 0.06, 0.12);
    if (avant) M.glisse += _nb.copy(p).sub(avant).dot(this.droite) / this.rayon;
    this.bouge = !avant || avant.distanceToSquared(p) > 1e-9;
    if (!avant) {
      M.neuve = true;
      M.habitants.arrive = 1;
      M.habitants.vues = [];
    }
    /* tant que le regard court, la terre se tient tranquille ; quand il se pose, on découvre qui habite là */
    this.calme =
      avant && avant.distanceTo(but) < this.rayon * 0.25 + 0.002 && avant.distanceTo(p) < rdt * this.rayon * 0.6 ? this.calme + rdt : 0;
    this.lieu = p;
    if (this.bouge || !M.pose) {
      M.installer(p, this.droite, this.rayon, rdt);
      M.habitants.chercherLesArbres(p, this.droite, this.rayon);
    }
    this.pays = M.pays;
    M.habitants.chercher(p, this.droite, this.rayon, rdt, this.calme > 0.35);
    if (this.calme > 0.8) this.feuilleter();
    return true;
  }

  /* ce que l'on prend le temps de regarder entre dans le carnet */
  feuilleter() {
    const M = this.monde,
      L = M.habitants.pages(this.p),
      sol = { tourbe: 'uttourbe' }[this.pays] || (!HABITANTS[this.pays] && SSE[this.pays]);
    if (this.p > 0.5) {
      if (sol) L.push(sol);
      if (ecosysteme.si === 3 && !M.mer) L.push('uthiver');
      if (!M.mer && Planete.pleut(this.lieu)) L.push('deseau');
      if (this.p < 1.5 && lapins.some(r => r.alive && Sphere.distance(r.p, this.lieu) < this.rayon * 0.7)) L.push('despas');
    }
    if (this.pays === 'fosse') L.push(...this.grandFond());
    for (const k of L) {
      const cle = k + Math.round(this.lieu.x * 12) + Math.round(this.lieu.y * 12) + Math.round(this.lieu.z * 12);
      if (this.lues.has(cle)) continue;
      this.lues.add(cle);
      this.noter(k, this.lieu);
    }
  }

  /* au-dessus de la grande fosse : ceux qui passent, tout en bas */
  grandFond() {
    const F = grandsFonds,
      ici = p => !!p && Sphere.distance(p, this.lieu) < this.rayon * 1.2,
      L = [];
    if (Horloge.faitNuit(this.lieu)) L.push('foalarme');
    if (F.F.p && F.F.st !== 'attend' && ici(F.F.p)) L.push('fobas');
    if (F.D.some(d => ici(d.p))) L.push('fodumbo');
    if (ici(F.C.p)) {
      if (ici(F.K.p)) L.push('focalmar');
      const k = { sonde: 'fosonde', remonte: 'foremonte' }[F.C.st];
      if (k) L.push(k);
    }
    return L;
  }

  dessiner(rdt) {
    const permise = this.permise();
    if (this.bouton._on !== permise) {
      this.bouton._on = permise;
      this.bouton.classList.toggle('on', permise);
      this.bouton.inert = !permise;
    }
    if (this.but) this.attendre(rdt);
    if (!this.on) return;
    if (!permise) return this.ranger();
    if (this.suivie) this.seCaler();
    contemplation.idle = 0;
    if (this.tenue && this.tenue.bouge && (this.vx || this.vy)) camRot(this.vx * rdt * 0.35, this.vy * rdt * 0.35);
    this.p += (this.P - this.p) * Math.min(1, rdt * 8);
    this.vue = this.regarder(rdt);
    if (!this.vue) return this.dire('');
    this.monde.cadrer(this.p, clamp(this.lieu.dot(directionDuSoleil) * 3 + 0.5, 0, 1));
    this.monde.vivre(souffleVivant.value);
    const c = ParoiDesCouches.couche(this.pays, Math.max(0, this.p));
    this.dire(
      this.p < -0.3 && this.monde.eau > 0.35 ? 'La mer' : this.monde.habitants.herbe.nom(this.p) || this.monde.habitants.nom(this.p) || c[0]
    );
    const u = clamp((this.p - this.cime()) / (Loupe.FOND - this.cime()), 0, 1);
    this.boite.style.setProperty('--p', u.toFixed(3));
    this.reglette.setAttribute('aria-valuenow', Math.round(u * 100));
    this.reglette.setAttribute('aria-valuetext', c[0]);
  }

  dire(t) {
    if (this._t === t) return;
    this._t = this.etiquette.textContent = t;
  }

  /* après l'image de la planète, et jamais sur une photo : dès qu'on la cadre, le verre s'efface */
  rendre() {
    if (this.on && this.vue && !albumDePhotos.on && !modePhoto.w && !carnetDessine.w) this.monde.rendre(this.x, this.y, this.r, this.bouge);
  }
}
var loupe = new Loupe();
loupe.brancher();
/* à quelle distance voit-on la mer : à celle de la caméra, ou tout près quand la loupe est dessus */
function distanceDeLaMer() {
  return loupe && loupe.enMer() ? Math.min(positionDeVue.d, 12.8) : positionDeVue.d;
}
