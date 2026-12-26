/* ================= Les grillons : le chœur s'accorde (Walker, Greenfield) =================
   Chacun a son tempo. Quand il entend un voisin, il retarde ou avance un peu son prochain chant. De proche en proche, le pré entier chante d'une seule voix.
   Plus la nuit est tiède, plus ils chantent vite (loi de Dolbear). Un pas, un doigt posé : ils se taisent, et le silence fait un rond. */
const GRIL = { pres: 9, par: SUR_TELEPHONE ? 9 : 14, oreille: .07, k: .02, ecart: .06, vite: .82, lent: 1.7, tait: .05 };
class Grillons {
  P = [];
  heard = 0;
  vT = 0;
  chk = 0;
  rings = [];

  faireTaire(p, a, t) { let n = 0; for (const P of this.P) if (P.c.dot(p) > Math.cos(a + .1)) for (const g of P.G) if (g.p.dot(p) > Math.cos(a)) { if (!(g.q > 0)) n++; g.q = Math.max(g.q, t * (1.25 - .5 * Sphere.distance(g.p, p) / a) + rnd(0, 1.2)); } return n; }

  battre(dt) { const vc = contemplation.vc, cv = Math.cos(.6); if ((this.chk -= dt) <= 0) { this.chk = .35; for (const P of this.P) { P.on = P.c.dot(vc) > cv && P.c.dot(directionDuSoleil) < .03 && ecosysteme.si < 3 && ecosysteme.snow < .2 && zgWarm(P.c) > .05 && !Planete.pleut(P.c); if (!P.on) continue; P.warm = zgWarm(P.c);
      for (const L of [betes.flock, contemplation.walkers, betes.foxes, betes.wolves, betes.bears, betes.hogs, betesDesPays.boars]) for (const e of L) if (e.moving && e.p.dot(P.c) > Math.cos(.15) && this.faireTaire(e.p, GRIL.tait * .75, 3) > 2 && P.sy > .6) { contemplation.evenement('hush', P.c); Carnet.remarquer('hush', P.c); } } }
  this.vT = Math.max(0, this.vT - dt * 9); let near = 0;
  for (const P of this.P) { let x = 0, y = 0, n = 0; if (P.on) { const per = GRIL.lent + (GRIL.vite - GRIL.lent) * P.warm; P.bpm = 60 / per; const fire = [];
      for (const g of P.G) { g.s = Math.max(0, g.s - dt * 3.2); if (g.q > 0) { if ((g.q -= dt) <= 0) g.phi = Math.random(); continue; } g.phi += dt * g.w / per; if (g.phi >= 1) { g.phi -= 1; fire.push(g); } }
      for (const g of fire) { g.s = 1; for (const o of g.N) if (!(o.q > 0) && !fire.includes(o)) { const d = -GRIL.k * Math.sin(TAU * o.phi); o.phi = clamp(o.phi + d, 0, .9999); o.w += (g.w - o.w) * .008; } if (P.c.dot(vc) > Math.cos(.42)) { if (this.rings.length < 90) this.rings.push({ p: g.p, t: 0 }); if (this.vT < 5) { this.vT++; zgSing(g, P); } } }
      for (const g of P.G) if (!(g.q > 0)) { x += Math.cos(TAU * g.phi); y += Math.sin(TAU * g.phi); n++; } const r = n > 3 ? Math.hypot(x, y) / n : 0; P.sy += (r - P.sy) * Math.min(1, dt * .8); if (P.sy > .88 && !P.told && n > P.G.length * .7) { P.told = 1; contemplation.evenement('chorus', P.c); Carnet.remarquer('chorus', P.c); } if (P.c.dot(vc) > Math.cos(.3)) near = 1; if (P.warm > .75 && P.sy > .8) Carnet.remarquer('dolbear', P.c); }
    else { P.sy = 0; P.told = 0; for (const g of P.G) { g.s = 0; if (Math.random() < dt) g.phi = Math.random(); } } }
  this.near = near; }

  dessiner(rdt, now) { if (!enPause) this.battre(rdt); let i = 0, j = 0; const cv = Math.cos(.4); for (const P of this.P) if (P.on && P.c.dot(contemplation.vc) > cv) for (const g of P.G) { Dessin.repereEn(g.p, Dessin.tourDeFace(g.p, g.h), Planete.rayonDuSol(g.p) + g.s * .004, 1.5, g.q > 0 ? .1 : -.12 - .05 * Math.sin(now * 70) * g.s, 0); zgBody.setMatrixAt(i++, _zM); }
  for (const r of this.rings) { r.t += rdt * 1.5; if (r.t >= 1) continue; const k = Math.sin(Math.min(1, r.t * 1.15) * Math.PI); Dessin.repereEn(r.p, _v5b.set(r.p.y, -r.p.x, .01).addScaledVector(r.p, -.01 * r.p.z).normalize(), Planete.rayonDuSol(r.p) + .05, .03 + .15 * r.t); zgRing.setMatrixAt(j, _zM); zgRing.setColorAt(j++, _zgC.setRGB(1, .86, .48).multiplyScalar(.42 * k)); } this.rings = this.rings.filter(r => r.t < 1);
  zgBody.count = i; zgRing.count = j; zgBody.instanceMatrix.needsUpdate = zgRing.instanceMatrix.needsUpdate = true; if (zgRing.instanceColor) zgRing.instanceColor.needsUpdate = true; }
}
var grillons = new Grillons();
const zgBody = Forme.enNombreAvecContour(Forme.assembler([[Forme.sphere(.012, 7, 5), '#7a5636', Forme.placeSimple(0, .012, 0, .9, .8, 1.7)], [Forme.sphere(.0095, 6, 5), '#4a3220', Forme.placeSimple(0, .014, .021)], [Forme.boite(.017, .003, .026), '#c79a5c', Forme.placeSimple(0, .023, -.004)], [Forme.boite(.003, .022, .004), '#2a1c12', Forme.placeSimple(.013, .016, -.012, 1, 1, 1, .5, 0, -.35)], [Forme.boite(.003, .022, .004), '#2a1c12', Forme.placeSimple(-.013, .016, -.012, 1, 1, 1, .5, 0, .35)], [Forme.boite(.0015, .0015, .03), '#2a1c12', Forme.placeSimple(.005, .022, .036, 1, 1, 1, -.5, .25)], [Forme.boite(.0015, .0015, .03), '#2a1c12', Forme.placeSimple(-.005, .022, .036, 1, 1, 1, -.5, -.25)]]), GRIL.pres * GRIL.par, .002);
const zgRing = new THREE.InstancedMesh(new THREE.RingGeometry(.93, 1, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, ...LUEUR, depthWrite: false, side: THREE.DoubleSide }), 90); for (let i = 0; i < 90; i++) zgRing.setColorAt(i, WHITE); zgRing.frustumCulled = false; zgRing.count = 0; scene.add(zgRing); Z2M.push(zgRing);
function zgStart() { grillons.P = []; grillons.rings = []; for (let k = 0; k < 90 && grillons.P.length < GRIL.pres; k++) { const c = Sphere.chercherLieu(q => Planete.convientAuxFleurs(q) && Planete.bruitDeForet(q) < .5 && grillons.P.every(p => p.c.dot(q) < Math.cos(.24)), 60); if (!c) continue; const G = { c, G: [], r: 0, sy: 0, loud: 0 }; for (let i = 0; i < GRIL.par * 6 && G.G.length < GRIL.par; i++) { const p = Sphere.autourDe(c, .085, Planete.convientAuxFleurs, 4); if (p && !G.G.some(o => o.p.dot(p) > Math.cos(.013))) G.G.push({ p, h: Sphere.capAuHasard(p), phi: Math.random(), w: 1 + rnd(-1, 1) * GRIL.ecart, q: 0, s: 0, f: rnd(4150, 4750) }); } if (G.G.length > 4) { for (const a of G.G) a.N = G.G.filter(b => b !== a && b.p.dot(a.p) > Math.cos(GRIL.oreille)); grillons.P.push(G); } } }
const zgWarm = p => clamp((ecosysteme.si === 1 ? 1 : ecosysteme.si === 0 ? .55 + .3 * ecosysteme.f : ecosysteme.si === 2 ? .7 - ecosysteme.f : 0) - .35 * clamp(-p.dot(directionDuSoleil) - .1, 0, 1), 0, 1);
 
 
function zgSing(g, P) { if (!sortieAudio || sndMode === 2 || enPause || sortieAudio.ctx.state !== 'running') return; const v = .011 * clamp(1.25 - Sphere.distance(g.p, contemplation.vc) / .36, .12, 1), t = sortieAudio.ctx.currentTime + .015; for (let k = 0; k < 3; k++) tone('sine', g.f, 0, t + k * .042, .032, v, sortieAudio.amb, { a: .008 }); }
 
const _zgC = new THREE.Color();

