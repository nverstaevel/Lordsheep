/* ================= v187 : le film de l'année =================
   Un seul endroit, un seul plan, une année entière en deux minutes. Les ombres tournent, l'herbe monte, les feuilles s'en vont, la neige vient et repart.
   On ne coupe rien : la planète vit vraiment cette année-là, plus vite. */
class FilmDeLAnnee extends Systeme {
  on = 0;
  t = 0;
  d = 120;
  k0 = 0;
  p = null;
  c0 = 0;
  st = {};

  constructor() {
    super('FLM');
  }

  recommencer() {
    if (this.on) {
      this.on = 0;
      document.body.classList.remove('flm');
    }
    this.st = {};
  }

  arreter() {
    if (!this.on) return;
    const fini = heureDuMonde - this.c0 >= 287;
    this.on = 0;
    reglerLaDureeDuJour(czDayMin);
    document.body.classList.remove('flm');
    contemplation.idle = 0;
    confortDeVue.zd = clamp(positionDeVue.d, 13, 24);
    if (fini) {
      this.st.fin = (this.st.fin || 0) + 1;
      contemplation.evenement('flannee', this.p);
      Carnet.remarquer('flannee', this.p);
    }
  }

  /* la caméra : elle se pose d'abord, puis tourne d'un quart de tour en deux minutes */
  cadrer(rdt) {
    const o = this;
    if (!o.on) return false;
    if (enPause) return true;
    if (rdt > 0.2) rdt = 0.2;
    contemplation.idle = 0;
    o.t += rdt;
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;

    const a = Sphere.distance(faceAuCiel, o.p),
      pos = (a > 0.02 || Math.abs(positionDeVue.d - 15.2) > 0.8) && o.k === 0;
    o.w += ((pos ? Math.min(0.42, 0.03 + a * 0.8) : 0) - o.w) * Math.min(1, rdt * 1.5);
    if (a > 1e-4) {
      _ca.crossVectors(faceAuCiel, o.p);
      if (_ca.lengthSq() > 1e-10) {
        _cqq.setFromAxisAngle(_ca.normalize(), Math.min(a, rdt * Math.max(o.w, pos ? 0 : a * 0.5)));
        faceAuCiel.applyQuaternion(_cqq).normalize();
        nordDeLaVue.applyQuaternion(_cqq);
      }
    }
    if (!pos || o.t > 14) {
      if (!o.k) o.c0 = heureDuMonde;
      o.k = Math.min(1, o.k + rdt / 5);
    }
    const u = clamp((heureDuMonde - o.c0) / 288, 0, 1);
    czDayK = o.k ? 0.375 + (288 / o.d - 0.375) * o.k * clamp((1 - u) * 40 + 0.1, 0.1, 1) : czDayK;
    nordDeLaVue.applyAxisAngle(faceAuCiel, (o.r * rdt * o.k * (Math.PI / 2)) / o.d);
    nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
    Regard.relireLesAngles();
    const D = o.k ? 14.6 + 2.6 * Math.sin(Math.PI * u) * Math.sin(Math.PI * u) - 0.6 * u : 15.2;
    positionDeVue.d += clamp((D - positionDeVue.d) * 0.6, o.k ? -1.6 : -6, 1.6) * rdt;
    confortDeVue.zd = positionDeVue.d;
    if (o.k && u >= 0.999) this.arreter();
    return true;
  }
}
const filmDeLAnnee = new FilmDeLAnnee();
/* un bon cadre : des arbres qui perdent leurs feuilles, un peu d'eau, des sommets derrière, et pas trop loin d'ici */
function flLieu() {
  let b = null,
    bs = -9;
  for (let i = 0; i < 260; i++) {
    const q = i < 200 ? Sphere.decaler(faceAuCiel, Math.sqrt(Math.random()) * 0.9, rnd(0, TAU), new V3()) : Sphere.lieuAuHasard().clone();
    if (
      Planete.altitude(q) < NIVEAU_DES_TERRES + 0.008 ||
      Planete.altitude(q) > 0.11 ||
      Planete.estPolaire(q) ||
      Planete.estDesert(q) ||
      climats.aleatoire(q) > 0.1 ||
      Math.abs(q.y) > 0.72
    )
      continue;
    let t = 0,
      m = 0;
    for (const a of arbres)
      if (!a.dead && a.amt >= 0.8) {
        const c = a.p.dot(q);
        if (c > 0.995) t += 1;
        else if (c > 0.97) t += 0.3;
      }
    for (let k = 0; k < 8; k++) if (Planete.altitude(Sphere.decaler(q, 0.2, k * 0.785, nlA)) > 0.14) m = 1;
    const s =
      Math.min(9, t) -
      Math.max(0, t - 14) * 0.5 +
      (ruisseaux.on && Planete.estMouille(q, 0.05) ? 3 : 0) +
      m * 2 -
      Sphere.distance(q, faceAuCiel) * 2;
    if (s > bs) {
      bs = s;
      b = q;
    }
  }
  return b;
}
function flVa() {
  if (filmDeLAnnee.on) return;
  const p = flLieu();
  if (!p) return;
  if (anneeEntiere.on) uaStop();
  if (guideDiscret.on) guideDiscret.aller(0);
  if (sousLaTerre.on) sousLaTerre.sortir();
  if (plongee.on) plongee.sortir();
  if (vieNocturne.on) vieNocturne.sortir();
  Regard.suivre(null);
  promenade.arreter();
  ouvrirLaPause(false);
  if (enPause) reglerLaVitessepgSim(1);
  Object.assign(filmDeLAnnee, { on: 1, t: 0, p, c0: heureDuMonde, k: 0, r: Math.random() < 0.5 ? 1 : -1, v: speed, w: 0 });
  if (speed !== 1) reglerLaVitessepgSim(1);
  contemplation.camTg = null;
  document.body.classList.add('flm');
  filmDeLAnnee.st.n = (filmDeLAnnee.st.n || 0) + 1;
}

document.head.insertAdjacentHTML(
  'beforeend',
  '<style>body.flm :is(#czBar,#czCmp,#czPho,#czNote,#poem,#ech,#czMenu,#czFol,#czDrop,#czVuL,#amB){opacity:0!important;pointer-events:none!important}body.flm #czTh{opacity:.55}</style>'
);
/* une main sur l'écran, ou une touche : on reprend la planète */
addEventListener(
  'pointerdown',
  () => {
    if (filmDeLAnnee.on && filmDeLAnnee.t > 1.2) filmDeLAnnee.arreter();
  },
  true
);
addEventListener(
  'keydown',
  () => {
    if (filmDeLAnnee.on && filmDeLAnnee.t > 1.2) filmDeLAnnee.arreter();
  },
  true
);
{
  const b = document.createElement('button'),
    a = $('czpUa');
  b.id = 'czpFl';
  b.type = 'button';
  b.className = a.className;
  b.innerHTML = '🎞️ L’année en un plan <span>2 min</span>';
  a.after(b);
  b.addEventListener('click', flVa);
}
/* un petit nuage n'est beau que devant le ciel : vu par-dessus, de près, il faisait une tache blanche sur l'herbe */
const nuCi1 = new V3(),
  nuCiel = (p, r) => {
    const n = clamp((22 - positionDeVue.d) / 3, 0, 1);
    if (n <= 0) return 1;
    nuCi1.copy(p).multiplyScalar(r).sub(camera.position).normalize();
    const c = -nuCi1.dot(camera.position);
    if (c < 0) return 1;
    const d = Math.sqrt(Math.max(0, camera.position.lengthSq() - c * c));
    return 1 - n * (1 - clamp((d - R * 0.985) / 0.45, 0, 1));
  };
filmDeLAnnee.brancher();
