/* ================= v175 : descendre =================
   La planète, l'herbe, la terre (ou la mer) : trois étages, une petite échelle au bord de l'image. Elle montre où l'on est et ce qu'il y a juste en dessous ; on touche, on y va.
   Avec les doigts, c'est le même chemin : on zoome dans l'herbe, le sol se soulève un peu, et si l'on insiste il s'ouvre. Si l'on s'arrête, il se referme. */
class EntreeSousLeSol extends Systeme {
  but = null;
  t = 0;
  tt = 0;
  k = '';
  l = '';
  q = 0;

  constructor() { super('ECH'); }

  recommencer() { this.but = null; UT.pe = 0; UT.pr = null; }

  dessiner(rdt) { if (this.but) { if ((this.tt -= rdt) <= 0) this.but = null; else this.avancer(); } if (RS.on && RS.D < .24 && RS.k > .95 && !UT.on && !(UT.k > 0) && (this.q -= rdt) <= 0) { this.q = 1.2; if (!CF7.fol) utPrep(); } if ((this.t -= rdt) <= 0) { this.t = .4; this.accorder(); solSync(); } }

  aller(k) { this.but = k; this.tt = 9; CZ.idle = 0; UT.ac = 0; if (CF7.fol) Regard.suivre(null); this.avancer(); }

  /* une marche à la fois : on attend d'être arrivé avant de prendre la suivante */
  avancer() { const b = this.but, e = echEt(); if (!b) return; if (e === b && (b !== 'p' || camS.d > 0)) { if (b !== 'p' || !RS.on && !DV.on) { this.but = null; if (b === 'p') CF7.zd = 24; return; } } const cale = (UT.k === 0 || UT.k === 1) && (RS.k <= 0 || RS.k > .97) && (DV.k <= 0 || DV.k > .97); if (!cale) return; CZ.idle = 0;
  if (e === 't') return UT.sortir(); if (e === 'm' && b === 't') { if (DV.lock > 0 || DV.tp) return; if (!utPrep()) { this.but = null; return; } UT.pe = 0; UT.entrer(UT.pr.clone()); return; } if (e === 'm') return dvOut(); if (e === 'h' && b !== 't') return RS.sortir();
  if (e === 'p' && (b === 'h' || b === 't')) { const p = echSol(); if (!p || !RS.entrer(0, p)) this.but = null; return; } if (e === 'p' && b === 'm') { const p = dvEau(CF, .14); if (!p || !dvIn(0, p)) this.but = null; return; }
  if (e === 'h' && b === 't') { if (RS.lock > 0) return; if (!utPrep()) { UT.non = 0; utInsiste(.9); this.but = null; return; } UT.pe = 0; UT.entrer(UT.pr.clone()); } }

  accorder() { const e = echEt(), on = isCozy() && started && !LOAD.on && !MT.play && (e !== 'p' || camS.d < 20), el = $('ech'); if (el._on !== on) { el._on = on; el.classList.toggle('on', on); el.inert = !on; } if (!on) return; const mer = DV.on || e === 'm' || e === 'p' && !echSol() && !!dvEau(CF, .1), k = e + (mer ? 1 : 0); let l = 'Voir sous la terre'; if ((e === 'h' || e === 'm') && !utPres(CF)) l = '';
  if (k === this.k && l === this.l) return; this.k = k; this.l = l; const sui = e === 'p' ? mer ? 'm' : 'h' : e === 'h' || e === 'm' ? 't' : e === 't' ? mer ? 'm' : 'h' : 'p', txt = { p: 'Revenir à la planète', h: e === 't' ? 'Remonter dans l’herbe' : 'Descendre dans l’herbe', m: e === 't' ? 'Remonter dans l’eau' : 'Plonger sous la mer', t: DV.on ? 'Voir sous le fond de la mer' : l || 'Voir sous la terre' };
  for (const b of el.children) { const x = b.dataset.e; b.hidden = x === 'm' ? !mer : x === 'h' ? mer : x === 't' ? mer && !DV.on : false; b.classList.toggle('ici', x === e); b.classList.toggle('sui', x === sui && (x !== 't' || !!l)); b.setAttribute('aria-current', x === e); b.setAttribute('aria-label', x === e ? 'Vous êtes ici' : txt[x]); } }
}
const ECH = new EntreeSousLeSol();

/* l'endroit le plus proche où la terre peut s'ouvrir */
function utPres(p) { if (utPeut(p)) return p.clone(); for (let o = .02; o <= .16; o += .02) for (let i = 0; i < 12; i++) { const q = Sphere.decaler(p, o, i * TAU / 12 + o * 20, new V3()); if (utPeut(q)) return q; } return null; }
/* la coupe est dessinée un peu avant d'en avoir besoin, pour que rien n'accroche */
function utPrep() { if (UT.on || UT.k > 0) return !!UT.K; const p = utPres(CF); if (!p) return false; if (UT.K && UT.pr && Sphere.distance(UT.pr, p) < .012) return true; const [k, q] = utOu(p); UT.pluie = Planete.pleut(q); UT.neige = clamp(ECO.snow * (1 - CLX.aleatoire(q)), 0, 1); UT.key = UT.etat(); UT.K = utPlan(k, q); UT.K.k0 = k; UT.fond(UT.K); UT.pr = p.clone(); [UT.x, UT.y] = [UT.X, UT.Y] = ssCentre(UT.K); UT.z = UT.Z = 1.35; UT.rt = 1; return true; }
/* on insiste : le sol se soulève. rend 1 quand il s'ouvre */
function utInsiste(f) { UT.lz = performance.now(); if (f > 1) { UT.ac = Math.max(0, UT.ac - Math.log(f) * 1.5); return 0; } if (!utPrep()) { if (UT.lz - (UT.non || -1e5) > 9000) { UT.non = UT.lz; const k = Planete.pays(CF); CZ.noteQ.unshift(k === 'glace' ? 'Sous la glace, il n’y a que de la glace' : 'Ici, le sol ne s’ouvre pas'); } return 0; } UT.ac = Math.min(1, UT.ac - Math.log(f) * 1.6); if (UT.ac < 1) return 0; const p = UT.pr; if (!UT.entrer(p.clone())) return 0; UT.pe = 1; return 1; }
/* la coupe monte du bas de l'image, comme si l'on enlevait la terre devant soi */
function utLeve(rdt) { if (!UT.on && UT.k <= 0) { if (performance.now() - (UT.lz || 0) > 650) UT.ac = Math.max(0, UT.ac - rdt * 1.6); const c = RS.on && RS.k > .9 || DV.on && DV.k > .9 ? UT.ac : 0; UT.pe = (UT.pe || 0) + (c - (UT.pe || 0)) * Math.min(1, rdt * 9); if (UT.pe < .004) UT.pe = 0; return UT.pe > 0 && !!UT.K; } if (!UT.on) UT.pe = 0; return true; }
function utMonte() { const k = UT.k * UT.k * (3 - 2 * UT.k), p = UT.pe || 0, r = p * .4 + (1 - p * .4) * k; utC.style.opacity = 1; utC.style.transform = r >= .999 ? 'none' : `translateY(${((1 - r) * 100).toFixed(2)}%)`; const f = clamp((.5 - UT.y * UT.vue() / innerHeight) * 100, 0, 90) * (1 - k), m = r >= .999 || f < 1 ? '' : `linear-gradient(transparent ${Math.max(0, f - 5).toFixed(0)}%,#000 ${f.toFixed(0)}%)`; if (utC._m !== m) { utC._m = m; utC.style.webkitMaskImage = m; utC.style.maskImage = m; } }
/* ---------- l'échelle ---------- */
document.head.insertAdjacentHTML('beforeend', '<style>#ech{position:fixed;left:max(10px,env(safe-area-inset-left));top:50%;transform:translateY(-50%);z-index:27;display:flex;flex-direction:column;gap:14px;opacity:0;pointer-events:none;transition:opacity .9s}#ech.on{opacity:1}#ech.on button{pointer-events:auto}body.czquiet #ech.on{opacity:.3}#ech::before{content:"";position:absolute;left:22px;top:22px;bottom:22px;border-left:2px dotted #fffaf0b0}#ech button{position:relative;display:flex;align-items:center;gap:8px;border:0;background:none;padding:0;min-height:46px;cursor:pointer;text-align:left}#ech button[hidden]{display:none}#ech i{font-style:normal;flex:none;width:46px;height:46px;display:grid;place-items:center;font-size:20px;border-radius:50%;background:#fffaf0d0;box-shadow:0 2px 0 #2a2a3540;transition:background .5s,box-shadow .5s}#ech .ici i{background:#ffe9a8;box-shadow:0 0 0 3px #2a2a35}#ech span{font:italic calc(16px * var(--czt,1))/1.2 Georgia,serif;color:#fffdf5;text-shadow:0 1px 3px #000d,0 0 9px #000c;max-width:min(42vw,220px);opacity:0;transition:opacity .9s;pointer-events:none}#ech .sui span{opacity:1}#ech button:focus-visible{outline:3px solid #e0452f;outline-offset:3px;border-radius:24px}body.ouv #ech,body.ua #ech,body.gu #ech,body.photo #ech,body.phs #ech,body.cyc #ech,body.his #ech{display:none}@media (max-height:480px){#ech{gap:4px;top:58%}}@media (prefers-reduced-motion:reduce){#ech,#ech i,#ech span{transition:none}}</style>');
document.body.insertAdjacentHTML('beforeend', '<div id="ech" role="group" aria-label="À quelle hauteur regarder">' + [['p', '🌍', 'Revenir à la planète'], ['h', '🌿', 'Descendre dans l’herbe'], ['m', '🌊', 'Plonger sous la mer'], ['t', '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M2 9q6-3 12-1t10-1v13q-1 4-5 4H7q-4 0-5-4z" fill="#8a5f3a"/><path d="M2 9.5q6-3 12-1t10-1M6 7V4M10 6.500V3M17 7V4M21 6V3" stroke="#3f8a3a" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M8 9q0 7 5 8" stroke="#3a2415" stroke-width="3.200" fill="none"/><ellipse cx="15.500" cy="17.500" rx="4.500" ry="3.200" fill="#3a2415"/></svg>', 'Voir sous la terre']].map(([k, e, t]) => `<button data-e="${k}" aria-label="${t}"><i aria-hidden="true">${e}</i></button>`).join('') + '</div>');
const echEt = () => UT.on || UT.k > .5 ? 't' : DV.on || DV.k > .5 ? 'm' : RS.on || RS.k > .5 ? 'h' : 'p';
function echSol() { if (rsOk(CF)) return CF.clone(); for (let o = .02; o <= .1; o += .02) for (let i = 0; i < 12; i++) { const q = Sphere.decaler(CF, o, i * TAU / 12, new V3()); if (rsOk(q)) return q; } return null; }
 
 
 
$('ech').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b && b.dataset.e !== echEt()) { ECH.aller(b.dataset.e); Sons.bruit('soin', CF); } });
ECH.brancher();
