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

  constructor() { super('FLM'); }

  recommencer() { if (this.on) { this.on = 0; document.body.classList.remove('flm'); } this.st = {}; }

  arreter() { if (!this.on) return; const fini = CLK - this.c0 >= 287; this.on = 0; czSetDay(czDayMin); document.body.classList.remove('flm'); CZ.idle = 0; CF7.zd = clamp(camS.d, 13, 24); if (fini) { this.st.fin = (this.st.fin || 0) + 1; CZ.evenement('flannee', this.p); Carnet.remarquer('flannee', this.p); } }

  /* la caméra : elle se pose d'abord, puis tourne d'un quart de tour en deux minutes */
  cadrer(rdt) { const o = this; if (!o.on) return false; if (paused) return true; if (rdt > .2) rdt = .2; CZ.idle = 0; o.t += rdt; if (camS._th !== camS.th || camS._ph !== camS.ph) Regard.appliquerLesAngles(); camS.tth = null; follow = false;
  const a = Sphere.distance(CF, o.p), pos = (a > .02 || Math.abs(camS.d - 15.2) > .8) && o.k === 0; o.w += ((pos ? Math.min(.42, .03 + a * .8) : 0) - o.w) * Math.min(1, rdt * 1.5); if (a > 1e-4) { _ca.crossVectors(CF, o.p); if (_ca.lengthSq() > 1e-10) { _cqq.setFromAxisAngle(_ca.normalize(), Math.min(a, rdt * Math.max(o.w, pos ? 0 : a * .5))); CF.applyQuaternion(_cqq).normalize(); CN.applyQuaternion(_cqq); } }
  if (!pos || o.t > 14) { if (!o.k) o.c0 = CLK; o.k = Math.min(1, o.k + rdt / 5); } const u = clamp((CLK - o.c0) / 288, 0, 1); czDayK = o.k ? .375 + (288 / o.d - .375) * o.k * clamp((1 - u) * 40 + .1, .1, 1) : czDayK;
  CN.applyAxisAngle(CF, o.r * rdt * o.k * (Math.PI / 2) / o.d); CN.addScaledVector(CF, -CF.dot(CN)).normalize(); Regard.relireLesAngles(); const D = o.k ? 14.6 + 2.6 * Math.sin(Math.PI * u) * Math.sin(Math.PI * u) - .6 * u : 15.2; camS.d += clamp((D - camS.d) * .6, o.k ? -1.6 : -6, 1.6) * rdt; CF7.zd = camS.d; if (o.k && u >= .999) this.arreter(); return true; }
}
const FLM = new FilmDeLAnnee();
/* un bon cadre : des arbres qui perdent leurs feuilles, un peu d'eau, des sommets derrière, et pas trop loin d'ici */
function flLieu() { let b = null, bs = -9; for (let i = 0; i < 260; i++) { const q = i < 200 ? Sphere.decaler(CF, Math.sqrt(Math.random()) * .9, rnd(0, TAU), new V3()) : Sphere.lieuAuHasard().clone(); if (Planete.altitude(q) < LAND + .008 || Planete.altitude(q) > .11 || Planete.estPolaire(q) || Planete.estDesert(q) || CLX.aleatoire(q) > .1 || Math.abs(q.y) > .72) continue; let t = 0, m = 0; for (const a of trees) if (!a.dead && a.amt >= .8) { const c = a.p.dot(q); if (c > .995) t += 1; else if (c > .97) t += .3; } for (let k = 0; k < 8; k++) if (Planete.altitude(Sphere.decaler(q, .2, k * .785, nlA)) > .14) m = 1; const s = Math.min(9, t) - Math.max(0, t - 14) * .5 + (RU.on && Planete.estMouille(q, .05) ? 3 : 0) + m * 2 - Sphere.distance(q, CF) * 2; if (s > bs) { bs = s; b = q; } } return b; }
function flVa() { if (FLM.on) return; const p = flLieu(); if (!p) return; if (UA.on) uaStop(); if (GU.on) GU.aller(0); if (UT.on) UT.sortir(); if (DV.on) dvOut(); if (RS.on) RS.sortir(); Regard.suivre(null); PMD.arreter(); czPanel(false); if (paused) setSpeed(1); Object.assign(FLM, { on: 1, t: 0, p, c0: CLK, k: 0, r: Math.random() < .5 ? 1 : -1, v: speed, w: 0 }); if (speed !== 1) setSpeed(1); CZ.camTg = null; document.body.classList.add('flm'); FLM.st.n = (FLM.st.n || 0) + 1; }
 
 
document.head.insertAdjacentHTML('beforeend', '<style>body.flm :is(#czBar,#czCmp,#czPho,#czNote,#poem,#ech,#czMenu,#czFol,#czDrop,#czVuL,#amB){opacity:0!important;pointer-events:none!important}body.flm #czTh{opacity:.55}</style>');
/* une main sur l'écran, ou une touche : on reprend la planète */
addEventListener('pointerdown', () => { if (FLM.on && FLM.t > 1.2) FLM.arreter(); }, true); addEventListener('keydown', () => { if (FLM.on && FLM.t > 1.2) FLM.arreter(); }, true);
{ const b = document.createElement('button'), a = $('czpUa'); b.id = 'czpFl'; b.type = 'button'; b.className = a.className; b.innerHTML = '🎞️ L’année en un plan <span>2 min</span>'; a.after(b); b.addEventListener('click', flVa); }
/* un petit nuage n'est beau que devant le ciel : vu par-dessus, de près, il faisait une tache blanche sur l'herbe */
const nuCi1 = new V3(), nuCiel = (p, r) => { const n = clamp((22 - camS.d) / 3, 0, 1); if (n <= 0) return 1; nuCi1.copy(p).multiplyScalar(r).sub(cam.position).normalize(); const c = -nuCi1.dot(cam.position); if (c < 0) return 1; const d = Math.sqrt(Math.max(0, cam.position.lengthSq() - c * c)); return 1 - n * (1 - clamp((d - R * .985) / .45, 0, 1)); };
FLM.brancher();
