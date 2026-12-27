/* ================= v246 : la musique se prépare à côté =================
   Calculer un son de violon arrêtait l'image un instant. Un autre fil s'en charge ; en attendant, la note voisine fait l'affaire. */
class AtelierDeMusique {
  w = null;
  ko = 0;
  V = new Set();
  n = 0;

  demander(k, i, r) {
    if (this.ko || this.V.has(k)) return this.ko ? 0 : 1;
    if (!this.w) {
      try {
        const I =
          '{' +
          Object.entries(MUI)
            .map(
              ([n, d]) =>
                JSON.stringify(n) +
                ':{' +
                Object.entries(d)
                  .map(([a, b]) =>
                    typeof b === 'function' ? (/^f\s*\(/.test(b + '') ? b + '' : a + ':' + b) : a + ':' + JSON.stringify(b)
                  )
                  .join(',') +
                '}'
            )
            .join(',') +
          '}';
        const src = `const TAU = Math.PI * 2, MUR = ${MUR}, MUI = ${I}, MUCO = ${JSON.stringify(MUCO)}, rnd = (a, b) => a + (b - a) * Math.random(), mtof = m => 440 * Math.pow(2, (m - 69) / 12), muCo = ${muCo};\n${muCalc}\nonmessage = e => { const [k, i, r] = e.data; const x = muCalc(i, r); postMessage([k, x], [x.buffer]); };`;
        const u = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        this.w = new Worker(u);
        this.w.onmessage = e => {
          const [k, x] = e.data;
          this.V.delete(k);
          this.n++;
          if (sortieAudio && sortieAudio.ctx && !musique.B[k]) {
            const b = sortieAudio.ctx.createBuffer(1, x.length, MUR);
            b.copyToChannel(x, 0);
            musique.B[k] = b;
          }
        };
        this.w.onerror = () => {
          this.ko = 1;
          this.V.clear();
        };
      } catch (e) {
        this.ko = 1;
        return 0;
      }
    }
    this.V.add(k);
    this.w.postMessage([k, i, r]);
    return 1;
  }
}
const atelierDeMusique = new AtelierDeMusique();

/* la note la plus proche déjà prête */
function muProche(i, r) {
  for (const d of [4, -4, 8, -8]) if (musique.B[i + (r + d)]) return r + d;
  return null;
}
/* le temps accéléré ne coûte plus quatre fois le prix : des pas plus longs, et jamais plus que ce que l'image peut porter */
class PhrasesDeBallade {
  sim = 0;
  n = 0;
  c0 = 0;
  c1 = 0;
  s = 0;
  sp = 1;

  commencer() {
    this.sp = speed;
    reglerLaVitessepgSim(1);
    relireLaBarre();
    this.c0 = phnTest();
    this.sim = this.n = 0;
  }

  finir() {
    phnMuet();
    this.s = this.sim / Math.max(1, this.n);
    this.c1 = phnTest();
    if (this.sp > 1) {
      reglerLaVitessepgSim(this.sp);
      relireLaBarre();
    }
  }

  ligne() {
    return `étalon ${this.c0.toFixed(1)}/${(this.c1 || this.c0).toFixed(1)} ms, vie ${(this.s || this.sim / Math.max(1, this.n)).toFixed(1)} ms, vitesse x${this.sp}${this.c2 ? `\nsans son : étalon ${this.c2.toFixed(1)} ms` : ''}, entier ${phnEntier().toFixed(1)} ms, ${this.pl ? 'pluie' : 'sec'}`;
  }
}
const phrasesDeBallade = new PhrasesDeBallade();
/* un petit calcul toujours pareil : il dit si le téléphone tourne à pleine vitesse ou s'il se ménage */
function phnTest() {
  let b = 99;
  for (let k = 0; k < 5; k++) {
    const t = performance.now();
    let x = 1.1;
    for (let i = 0; i < 400000; i++) x = Math.sin(x) + 1.3;
    const d = performance.now() - t + (x > 9 ? 1 : 0);
    b = Math.min(b, d);
  }
  return b;
}
