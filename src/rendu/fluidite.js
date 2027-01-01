/* ================= v126 : la fluidité =================
   Un compteur caché dans les réglages : une minute de mesure, cinq vues, et un petit relevé à copier. Et du mou retiré partout où l'ordinateur parcourait des listes vides. */
class Fluidite {
  on = 0;
  i = 0;
  t = 0;
  L = [];
  R = null;
  js = 0;
  jn = 0;
  jm = 0;
  sv = null;

  /* où passe le temps d'une image : les gestes, puis tout le dessin en 3D, dont l'envoi à la carte graphique */
  gestes = 0;
  image3D = 0;
  envoi = 0;
  etalon = 0;
  dessins = { calls: 0, triangles: 0 };

  rendre(oeil = camera) {
    const A = scene.children;
    if (this.off) return renderer.render(scene, oeil);
    const t0 = performance.now();
    _fuC.length = 0;
    for (let i = 0; i < A.length; i++) {
      const c = A[i];
      if (!c.visible || (c.isInstancedMesh && !c.count) || neMontreRien(c)) continue;
      _fuC.push(c);
    }
    scene.children = _fuC;
    try {
      renderer.render(scene, oeil);
      /* on compte tout de suite : la passe des ombres, qui suit, remet le compteur à zéro */
      this.dessins = { ...renderer.info.render };
    } finally {
      scene.children = A;
      this.envoi += performance.now() - t0;
    }
  }

  /* le temps de calcul, à part du temps d'image : c'est lui qui décide si les bêtes lointaines pensent une image sur deux */
  calculer(ms) {
    this.jm += (ms - this.jm) * 0.04;
    this.js += ms;
    this.jn++;
    if (confortDeVue.q === 'auto' && !this.on) {
      if (this.jm > 9) performances.demi = true;
      else if (this.jm < 4 && !performances.lent) performances.demi = false;
    }
  }

  suivre() {
    this.i++;
    if (this.i >= FUP.length) return this.finir();
    const P = FUP[this.i];
    confortDeVue.zd = P[1];
    this.t = 0;
    this.L = [];
    this.js = this.jn = 0;
    this.appels = this.triangles = 0;
    /* chaque vue repart du même lieu : on compare des vues, pas des paysages */
    faceAuCiel.copy(this.lieu);
    nordDeLaVue.copy(this.nord);
    camRot(0, 0);
    this.etalon = phnTest();
    const pr = P[2] ? 1 : this.sv.pr;
    if (performances.pr !== pr) {
      performances.pr = pr;
    }
  }

  /* appelé à chaque vraie image */
  image(ms, js) {
    this.calculer(js);
    if (!this.on) return;
    if (document.hidden) return;
    contemplation.idle = 0;
    const P = FUP[this.i];
    this.t += Math.min(ms, 400) / 1000;
    camRot(ms * 0.00006, 0);
    if (this.t > 2.5) {
      this.L.push([ms, js]);
      this.appels += this.dessins.calls;
      this.triangles += this.dessins.triangles;
    } else {
      /* le temps que la caméra arrive : on ne compte pas encore */
      this.gestes = this.image3D = this.envoi = 0;
      this.vie0 = phrasesDeBallade.sim;
    }
    const tot = FUP.length * FUS,
      fait = this.i * FUS + this.t;
    $('fuT').textContent = P[0];
    $('fuS').textContent = Math.max(0, Math.ceil(tot - fait)) + ' s';
    $('fuJ').style.transform = 'scaleX(' + Math.min(1, fait / tot).toFixed(3) + ')';
    if (this.t >= FUS) {
      const L = this.L,
        m = L.map(x => x[0]).sort((a, b) => a - b),
        j = L.map(x => x[1]);
      this.R.push({
        v: P[0],
        ips: Math.round((1000 * m.length) / m.reduce((a, b) => a + b, 0)),
        pire: Math.round(m[Math.floor(m.length * 0.95)]),
        detail: [phrasesDeBallade.sim - this.vie0, this.gestes, this.image3D - this.envoi, this.envoi]
          .map(x => (x / L.length).toFixed(1))
          .join(' + '),
        alterne: cadenceAlternee.enTrois ? 3 : cadenceAlternee.on ? 2 : 0,
        etalon: this.etalon.toFixed(1),
        calc: +(j.reduce((a, b) => a + b, 0) / j.length).toFixed(1),
        app: Math.round(this.appels / L.length),
        tri: Math.round(this.triangles / L.length / 1000),
        pr: +renderer.getPixelRatio().toFixed(2)
      });
      this.suivre();
    }
  }

  texte() {
    return [
      'Lordsheep v504, ' + fuOu(),
      innerWidth + 'x' + innerHeight + ' @' + +devicePixelRatio.toFixed(2) + ', image ' + confortDeVue.q,
      fuPuce(),
      phrasesDeBallade.ligne(),
      ...this.R.map(
        r =>
          `${r.v} : ${r.ips} i/s, pire ${r.pire} ms, calcul ${r.calc} ms, ${r.app} appels, ${r.tri}k tri, x${r.pr}\n   vie + gestes + tri + envoi : ${r.detail} ms, étalon ${r.etalon}${['', '', ', une image sur deux', ', une image sur trois'][r.alterne]}`
      )
    ].join('\n');
  }

  finir() {
    const R = this.R;
    fuRange();
    $('fuA').textContent = fuAvis(R);
    $('fuL').innerHTML = R.map(r => `<tr><td>${r.v}</td><td>${r.ips}</td><td>${r.calc}</td></tr>`).join('');
    $('fuC').textContent = 'Copier le relevé';
    $('fuX').hidden = true;
    $('fuR').hidden = false;
    $('fuC').focus();
  }
}
const fluidite = new Fluidite();
/* les troupes sans personne ne sont plus parcourues au moment de dessiner */
const _fuC = [];

const FUP = [
    ['Toute la planète', 24, 0],
    ['Un pays', 17, 0],
    ['Tout près', 12.8, 0],
    ['La planète, image légère', 24, 1],
    /* la première vue, une seconde fois : si elle a ralenti, c'est que le téléphone chauffe */
    ['Toute la planète, à la fin', 24, 0]
  ],
  FUS = 12;
function fuPart() {
  if (fluidite.on) return;

  if (vieNocturne.on) vieNocturne.sortir();
  Regard.suivre(null);
  fluidite.sv = { d: positionDeVue.d, pr: performances.pr, sp: speed };
  phrasesDeBallade.commencer();
  fluidite.on = 1;
  fluidite.i = -1;
  fluidite.lieu = faceAuCiel.clone();
  fluidite.nord = nordDeLaVue.clone();
  fluidite.R = [];
  $('fuR').hidden = true;
  $('fuB').hidden = false;
  ouvrirLaPause(false);
  fluidite.suivre();
}

/* une adresse qui finit par ?mesure : le relevé se lance tout seul, toujours au-dessus de la terre la plus éclairée */
function mesurerDEmblee() {
  if (!/[?&#]mesure\b/.test(location.search + location.hash)) return;
  const auMieux = { d: -2, p: null };
  for (let i = 0; i < 400; i++) {
    const y = 1 - (2 * i + 1) / 400,
      r = Math.sqrt(1 - y * y),
      p = new V3(r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4)),
      d = p.dot(directionDuSoleil);
    if (d > auMieux.d && Planete.altitude(p) > NIVEAU_DES_TERRES && !Planete.estPolaire(p)) Object.assign(auMieux, { d, p });
  }
  setTimeout(() => {
    arrivee.finir();
    if (auMieux.p) Regard.viser(auMieux.p);
    /* le temps d'arriver au-dessus de ce lieu : c'est de là que partira chaque vue */
    setTimeout(fuPart, 6000);
  }, 2500);
}

function fuRange() {
  fluidite.on = 0;
  phrasesDeBallade.finir();
  performances.pr = fluidite.sv.pr;
  confortDeVue.zd = Math.max(fluidite.sv.d, 13);
  $('fuB').hidden = true;
}

function fuPuce() {
  try {
    const gl = renderer.getContext(),
      x = gl.getExtension('WEBGL_debug_renderer_info');
    return String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 60);
  } catch (e) {
    return '?';
  }
}
/* quel navigateur, et dans un onglet ou en application : le même téléphone peut aller deux fois plus vite de l'un à l'autre */
function fuOu() {
  const u = navigator.userAgent,
    n = /(Firefox|FxiOS|Edg|OPR|SamsungBrowser|CriOS|Chrome)\/(\d+)/.exec(u) || /(Version)\/(\d+).*Safari/.exec(u);
  return (n ? n[1].replace('Version', 'Safari') + ' ' + n[2] : 'navigateur ?') + (installation.dedans ? ', application' : ', onglet');
}
/* un petit calcul en nombres entiers va d'ordinaire bien plus vite que l'étalon ; s'il traîne autant, le navigateur n'accélère pas le jeu */
function sansAcceleration() {
  const e = phnEntier();
  return e > 5 && e > phnTest() * 0.45;
}
function fuAvis(R) {
  if (sansAcceleration())
    return 'Ce navigateur n’accélère pas le jeu : son optimisation de JavaScript est coupée. Dans Chrome : Paramètres, Confidentialité et sécurité. La planète s’allège pour rester régulière.';
  const n = R.slice(0, 3),
    bas = Math.min(...n.map(r => r.ips)),
    calc = Math.max(...n.map(r => r.calc)),
    gain = R[3].ips - R[4].ips;
  if (bas >= 50) return 'Tout est fluide. Rien à changer.';
  if (gain >= 6) return 'C’est la finesse de l’image qui pèse. Le réglage « Image : économe » aidera déjà.';
  if (calc > 12) return 'C’est la vie des bêtes qui pèse : trop de calcul par image.';
  return bas >= 28 ? 'C’est régulier, sans être parfait.' : 'Le téléphone peine un peu, sans coupable évident.';
}

function fuCopie() {
  const t = fluidite.texte(),
    ok = () => {
      $('fuC').textContent = 'Copié';
    },
    non = () => {
      const x = $('fuX');
      x.hidden = false;
      x.value = t;
      x.focus();
      x.select();
      try {
        if (document.execCommand('copy')) ok();
      } catch (e) {}
    };
  try {
    navigator.clipboard.writeText(t).then(ok, non);
  } catch (e) {
    non();
  }
}
{
  const b = document.createElement('div');
  b.id = 'fuB';
  b.hidden = true;
  b.innerHTML =
    '<div><b id="fuT"></b><span id="fuS"></span></div><i><u id="fuJ"></u></i><p>Mesure en cours, ne touchez à rien.</p><button id="fuN">Arrêter</button>';
  document.body.appendChild(b);
  const r = document.createElement('div');
  r.id = 'fuR';
  r.hidden = true;
  r.setAttribute('role', 'dialog');
  r.setAttribute('aria-label', 'Relevé de fluidité');
  r.innerHTML =
    '<h3>Relevé de fluidité</h3><p id="fuA"></p><table><thead><tr><th>Vue</th><th>images/s</th><th>calcul ms</th></tr></thead><tbody id="fuL"></tbody></table><textarea id="fuX" readonly hidden rows="6"></textarea><div><button id="fuC">Copier le relevé</button><button id="fuF">Fermer</button></div>';
  document.body.appendChild(r);
  const s = document.createElement('style');
  s.textContent =
    '#fuB,#fuR{position:fixed;left:50%;transform:translateX(-50%);z-index:60;background:#fffdf6;color:#2a2a35;border:2px solid #2a2a35;border-radius:18px;padding:14px 16px;font:inherit;width:min(92vw,400px);box-sizing:border-box}#fuB[hidden],#fuR[hidden]{display:none}#fuB{bottom:calc(18px + env(safe-area-inset-bottom))}#fuB div{display:flex;justify-content:space-between;gap:12px}#fuB i{display:block;height:8px;border-radius:4px;background:#e3e0d2;margin:10px 0;overflow:hidden}#fuB u{display:block;height:100%;background:#4aa564;transform-origin:left;transform:scaleX(0)}#fuB p,#fuR p{margin:6px 0 12px;font-size:15px;line-height:1.4}#fuR{top:50%;transform:translate(-50%,-50%);max-height:86vh;overflow:auto}#fuR h3{margin:0 0 6px;font-size:19px}#fuR table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}#fuR th,#fuR td{padding:6px 4px;border-bottom:1px solid #ddd8c6;text-align:right}#fuR th:first-child,#fuR td:first-child{text-align:left}#fuR textarea{width:100%;box-sizing:border-box;margin-top:10px;font:13px/1.4 monospace}#fuR div{display:flex;gap:10px;margin-top:14px}#fuB button,#fuR button{min-height:44px;padding:8px 16px;border-radius:14px;border:1px solid #2a2a35;background:#fff;color:#2a2a35;font:inherit;cursor:pointer}#fuR button{flex:1}#fuC{background:#2f7d4a!important;color:#fff!important}';
  document.head.appendChild(s);
  $('czpFu').addEventListener('click', fuPart);
  $('fuN').addEventListener('click', fuRange);
  $('fuC').addEventListener('click', fuCopie);
  $('fuF').addEventListener('click', () => {
    $('fuR').hidden = true;
    /* la planète témoin ne sert qu'à mesurer : on retrouve la sienne */
    if (/[?&#]mesure\b/.test(location.search + location.hash)) location.replace(location.pathname);
  });
}
