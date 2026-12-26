/* ================= v206 : la vue dégagée =================
   Quand un arbre ou une colline se met devant, on voit à travers ; et si personne ne touche à rien, la caméra fait quelques pas de côté. */
class VueDegagee {
  t = 0;
  a = 0;
  z = 0;
  d0 = 99;
  n = 0;
  pc = 0;

  cadrer(rdt) { if (!vcmLibre()) { this.a = this.pc = this.v = 0; this.d0 = positionDeVue.d; return; } if ((this.t -= rdt) <= 0) { this.t = .7; this.pc = 0; const suit = !!confortDeVue.fol || contemplation.balade && contemplation.idle > 12 && positionDeVue.tth === null, zoom = this.d0 - positionDeVue.d > .5 && confortDeVue.zd === null && positionDeVue.tth === null; if (confortDeVue.zd === null) { if (zoom) this.z = 1; this.d0 = positionDeVue.d; } const T = vcmArbres(), g0 = vcmGene(0, T); this.g = g0; if (g0 > 1) this.pc = 1; if (g0 >= 2.4 && !this.a && (suit || this.z && contemplation.idle > .8 || !this.ju && contemplation.idle > 2.5)) { let b = g0 - .9, ba = 0; for (let i = 1; i <= 11; i++) for (const s of [1, -1]) { const a = s * i * .26, g = vcmGene(a, T) + i * .13; if (g < b) { b = g; ba = a; } } if (ba) { this.a = ba; this.n++; } this.z = 0; this.ju = 1; } }
  vclTourne(rdt); }

  toucher() { this.a = 0; this.z = 0; this.v = 0; this.ju = 0; }
}
const vueDegagee = new VueDegagee();
const _vc1 = new V3(), _vc2 = new V3(), _vc3 = new V3(), _vc4 = new V3();
/* ce qui gêne, pour un angle donné : on descend du regard vers la caméra */
function vcmGene(a, T) { const k = clamp((34 - positionDeVue.d) / 19, 0, 1), al = .42 * k; _vc1.copy(nordDeLaVue).applyAxisAngle(faceAuCiel, a); _vc2.copy(faceAuCiel).multiplyScalar(Math.cos(al)).addScaledVector(_vc1, -Math.sin(al)).multiplyScalar(positionDeVue.d); _vc3.copy(faceAuCiel).multiplyScalar(Planete.rayonDuSol(faceAuCiel) + .25); let g = 0; for (let i = 1; i < 9; i++) { const u = i / 9; _vc4.copy(_vc3).lerp(_vc2, u * u * .8 + .02); const r = _vc4.length(); _vc4.divideScalar(r); const h = Planete.rayonDuSol(_vc4); if (h > r - .03) g += 3; if (r - h < 1.7) for (const t of T) if (r - Planete.rayonDuSol(t.p) < t.h && t.p.dot(_vc4) > Math.cos(t.r)) g += 1.2; } return g; }
function vcmArbres() { const L = [], c = Math.cos(.34); for (const t of arbres) if (!t.dead && t.amt >= 1 && t.p.dot(faceAuCiel) > c) L.push({ p: t.p, h: 2.1 * Math.min(1.3, .6 + t.amt * .25), r: .055 }); for (const t of rochers) if (!t.dead && t.p.dot(faceAuCiel) > c) L.push({ p: t.p, h: .5, r: .03 }); for (const t of relief.S) if (t.p.dot(faceAuCiel) > c) L.push({ p: t.p, h: 1.2, r: .03 }); feuillagesEcartes.betes(L); for (const s of quatreBois.S) if (s.I && s.k !== 'bambou' && s.p.dot(faceAuCiel) > .97) for (const o of s.I) L.push({ p: o.p, h: 1.3 * o.s, r: .02 }); return L; }
const vcmLibre = () => enContemplation() && !sousLaTerre.on && !plongee.on && !vieNocturne.on && vieNocturne.k <= 0 && plongee.k <= 0 && !relief.play && !chargement.on && !confortDeVue.drag && !cine && positionDeVue.d < 16.5;
 
 
