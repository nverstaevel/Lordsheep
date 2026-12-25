/* ================= v230 : le vol =================
   Chacun vole à sa manière. L'hirondelle donne trois coups d'aile et file ; la mouette plane et se laisse porter ; le moineau monte en battant, ferme les ailes, retombe, recommence ;
   l'oie rame, et le battement descend le long du V, d'une oie à l'autre. Pour décoller, tout le monde rame fort ; pour se poser, on freine, le corps droit, les ailes grandes ouvertes. */
const volSol = (b, y, rdt) => b.vso = b.vso === undefined || Math.abs(y - b.vso) > 1.5 ? y : b.vso + (y - b.vso) * Math.min(1, rdt * 2.2);
const VOS = { hirondelles: { w: 15, a: .8, pl: .5, T: 1.5, on: 1.1 }, mouettes: { w: 5.6, a: .5, pl: .72, T: 4.2, on: .3 }, moineaux: { w: 21, a: .95, pl: .46, T: .95, on: 2.6, fe: 1 }, 'oies sauvages': { w: 6.4, a: .62, pl: 0, T: 1, on: .25 }, flamants: { w: 7.2, a: .55, pl: .22, T: 5, on: .3 } };
/* rend l'angle de l'aile ; range dans b : vf aile fermée, vu montée et descente, vt tangage */
function volBat(f, b, rdt, serre, sol) { const S = VOS[f.k.n] || VOS.hirondelles, sys = f.k.n === 'oies sauvages', dt = Math.min(.05, rdt), k = (t, v) => 1 - Math.exp(-dt / t) || 0; if (b.vo === undefined) { b.vo = rnd(0, 9); b.vp = rnd(0, 9); b.va = .3; b.vf = serre ? 1 : 0; b.vu = b.vt = 0; b.vz0 = f.a || 0; b.vm = 0; }
  const ha = (f.a || 0) + (b.z || 0), mo = dt > 0 ? clamp((ha - b.vz0) / dt, -2, 2) : 0; b.vz0 = ha; b.vm += (mo - b.vm) * k(.25);
  const pose = sol && !serre, frein = pose ? smS(.75, .15, f.a) : 0, monte = clamp(b.vm * 2.2, 0, 1), pres = !sol && f.a < f.alt * .55;
  /* le rythme : une phrase de battements, puis on laisse filer */
  b.vo += dt / S.T * (1 + .25 * Math.sin(b.ph)); const u = b.vo % 1, rame = pres || monte > .35 || frein > .2 || f.st === 'home' && S.pl < .3 ? 1 : S.pl ? smS(0, .1, u) * (1 - smS(1 - S.pl - .12, 1 - S.pl, u)) : 1;
  const cad = S.w * (1 + .35 * monte + .5 * (pres ? 1 : 0) + .7 * frein); if (sys && !pres && !frein) { f.vp = (f.vp || 0); b.vp += (cad + clamp(Math.sin(f.vq - Math.ceil(b.i / 2) * .55 - b.vp), -1, 1) * 1.6) * dt; } else b.vp += cad * dt;
  const am = serre ? 0 : Math.min(.98, S.a * (.12 + .88 * rame) * (1 + .4 * (pres ? 1 : 0) + .3 * frein)); b.va += (am - b.va) * k(.09);
  b.vf += ((serre ? 1 : S.fe && rame < .3 && !pres ? .92 : 0) - b.vf) * k(serre ? .16 : .06);
  /* on monte quand on rame, on descend quand on file */
  const cu = S.fe || S.pl ? (sol ? 0 : S.fe ? .075 * Math.sin(TAU * (u - .12)) : .035 * Math.sin(TAU * (u - .1))) : .012 * Math.sin(b.vp + 1); b.vu += (cu - b.vu) * k(.1); b.vt += (-.55 * frein - (S.fe && !sol ? .32 * Math.cos(TAU * (u - .12)) : 0) - .25 * monte - b.vt) * k(.14);
  const di = S.fe ? 0 : f.k.n === 'mouettes' ? .16 : .1; return serre ? lerp(di, -.2, b.vf) : di * (1 - rame) + b.va * Math.sin(b.vp) + .22 * frein; }
