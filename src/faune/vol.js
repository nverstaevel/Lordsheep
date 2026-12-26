/* ================= v230 : le vol =================
   Chacun vole à sa manière. L'hirondelle donne trois coups d'aile et file ; la mouette plane et se laisse porter ; le moineau monte en battant, ferme les ailes, retombe, recommence ;
   l'oie rame, et le battement descend le long du V, d'une oie à l'autre. Pour décoller, tout le monde rame fort ; pour se poser, on freine, le corps droit, les ailes grandes ouvertes. */
const volSol = (b, y, rdt) => b.vso = b.vso === undefined || Math.abs(y - b.vso) > 1.5 ? y : b.vso + (y - b.vso) * Math.min(1, rdt * 2.2);
const VOS = { hirondelles: { w: 15, a: .8, pl: .5, T: 1.5, on: 1.1 }, mouettes: { w: 5.6, a: .5, pl: .72, T: 4.2, on: .3 }, moineaux: { w: 21, a: .95, pl: .46, T: .95, on: 2.6, fe: 1 }, 'oies sauvages': { w: 6.4, a: .62, pl: 0, T: 1, on: .25 }, flamants: { w: 7.2, a: .55, pl: .22, T: 5, on: .3 } };
 
