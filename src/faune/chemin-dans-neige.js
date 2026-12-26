/* ================= v264 : le chemin dans la neige =================
   Le premier qui traverse la neige fraîche fait le travail. Les autres le savent : ils marchent dans sa trace. Le sentier reste, se creuse, et la neige suivante l'efface. */
class SentiersDeNeige extends Systeme {
  L = [];
  t = 0;
  n = 0;

  constructor() { super('SEN'); }

  recommencer() { this.L = []; }

  vivre(dt) { if (relief.play || !enContemplation()) return; if (ecosysteme.snow < .35) { if (this.L.length) this.L.length = 0; return; } if ((this.t -= dt) > 0) return; this.t = .3; const fr = Planete.pleut(contemplation.vc) && ecosysteme.si === 3; for (const o of this.L) o.k -= .3 / (fr ? 45 : 200); this.L = this.L.filter(o => o.k > 0); if (positionDeVue.d > 20) return; for (const [L, w] of [[betes.flock, .15], [betes.wolves, .1], [contemplation.walkers, .13]]) for (const e of L) { if (!e.moving || !e.head || e.kind === 'peng' || e.kind === 'camel' || e.p.dot(contemplation.vc) < .965 || Planete.estMouille(e.p, .004) || Planete.altitude(e.p) < NIVEAU_DES_TERRES + .003 || !SOLneige(e.p)) continue; if (e.snp && Sphere.distance(e.snp, e.p) < .0095) continue; e.snp = (e.snp || new V3()).copy(e.p); const v = this.L.find(o => o.p.dot(e.p) > .99995); if (v) { v.k = Math.min(1.25, v.k + .25); v.n++; if (v.n === 4) quatreBois.noter('neigesentier', e.p, 300); continue; } if (this.L.length >= SENN) this.L.shift(); this.L.push({ p: e.p.clone(), h: e.head.clone(), w, k: 1, n: 1 }); } }

  /* deux bourrelets de part et d'autre du passage */
  dessiner() { senM.count = 0; if (relief.play || !this.L.length || positionDeVue.d > 22) return; for (const o of this.L) { if (o.p.dot(contemplation.vc) < .96) continue; _pl3.crossVectors(o.p, o.h).normalize(); for (const c of [1, -1]) { _pl1.copy(o.p).addScaledVector(_pl3, c * o.w / R).normalize(); const k = Math.min(1, o.k * 2), z = .7 + .12 * Math.min(4, o.n); Dessin.repereEn(_pl1, o.h, Planete.rayonDuSol(_pl1) - .008, 1); _zM.scale(_pl2.set(.1 * k * z, .15 * k * z, .34 * k)); Dessin.ajouter(senM, _zM); } } if (senM.count) senM.instanceMatrix.needsUpdate = true; }

  /* on préfère la trace d'un autre à la neige profonde */
  tirer(e, D) { if (!this.L.length || !e.moving || e.run > 0) return; let b = null, bs = .9995; for (const o of this.L) { const d = o.p.dot(e.p); if (d < bs || d > .999985) continue; _pl1.copy(o.p).sub(e.p); if (_pl1.dot(e.head) <= 0) continue; bs = d; b = o; } if (b) D.addScaledVector(_pl1.copy(b.p).sub(e.p).normalize(), .35); }
}
const sentiersDeNeige = new SentiersDeNeige();
const SENN = SUR_TELEPHONE ? 90 : 200, senM = Forme.enNombre((() => { const g = new THREE.SphereGeometry(.5, 10, 4, 0, TAU, 0, Math.PI / 2); g.scale(1, .16, 1); const n = g.attributes.position.count, C = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; })(), SENN * 2, new THREE.MeshLambertMaterial({ color: '#eef4ff', transparent: true, opacity: .95 }));
 
const SOLneige = p => !Planete.estDesert(p) && !(bushAustralien.on && bushAustralien.c && Sphere.distance(bushAustralien.c, p) < .3) && !(jungle.on && jungle.c && Sphere.distance(jungle.c, p) < .3) && !(savaneEtLagune.on && savaneEtLagune.G && savaneEtLagune.G.c && Sphere.distance(savaneEtLagune.G.c, p) < .3);
 
 
sentiersDeNeige.brancher();
