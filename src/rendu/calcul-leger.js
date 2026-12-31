/* ================= v160 : le calcul léger =================
   Three.js r128 redéclare chaque tableau de chaque troupe à chaque image. Un filtre devant la carte graphique ne laisse passer que ce qui change vraiment. */
class GardeFousGraphiques {
  on = 0;
  vide = null;

  /* faut-il vraiment envoyer ces nombres ? La copie est mise à jour au passage */
  static aChange(copies, tampon, ou, d, de = 0, combien = 0) {
    /* sans compte, ou avec zéro, la carte lit jusqu'au bout du tableau */
    const n = combien || d.length - de;
    if (!(d instanceof Float32Array) || n > 4096) {
      copies.delete(tampon);
      return true;
    }
    const o = ou / 4;
    let c = copies.get(tampon);
    if (!c || c.length < o + n) {
      const plus = new Float32Array(Math.ceil((o + n) * 1.25)).fill(NaN);
      if (c) plus.set(c);
      copies.set(tampon, (c = plus));
    }
    let i = 0;
    while (i < n && c[o + i] === d[de + i]) i++;
    if (i === n) return false;
    for (; i < n; i++) c[o + i] = d[de + i];
    return true;
  }

  filtrer() {
    const g = renderer.getContext();
    if (this.on || typeof WebGL2RenderingContext === 'undefined' || !(g instanceof WebGL2RenderingContext)) return;
    const AB = g.ARRAY_BUFFER,
      EB = g.ELEMENT_ARRAY_BUFFER,
      O = {};
    for (const k of [
      'bindBuffer',
      'vertexAttribPointer',
      'vertexAttribIPointer',
      'bindVertexArray',
      'bufferData',
      'bufferSubData',
      'deleteBuffer',
      'deleteVertexArray'
    ])
      O[k] = g[k].bind(g);
    let copies = new WeakMap(),
      W = new WeakMap(),
      nul = { A: [], el: undefined },
      V = nul,
      veut = null,
      vrai = null;
    const pose = () => {
      if (veut !== vrai) O.bindBuffer(AB, (vrai = veut));
    };
    g.bindBuffer = (t, b) => {
      if (t === AB) veut = b;
      else if (t === EB) {
        if (V.el !== b) {
          V.el = b;
          O.bindBuffer(t, b);
        }
      } else O.bindBuffer(t, b);
    };
    g.bindVertexArray = v => {
      if (v) {
        V = W.get(v);
        if (!V) W.set(v, (V = { A: [], el: undefined }));
      } else V = nul;
      O.bindVertexArray(v);
    };
    g.vertexAttribPointer = (i, n, t, z, s, o) => {
      const a = V.A[i];
      if (a && a.b === veut && a.n === n && a.t === t && a.z === z && a.s === s && a.o === o) return;
      if (a) {
        a.b = veut;
        a.n = n;
        a.t = t;
        a.z = z;
        a.s = s;
        a.o = o;
      } else V.A[i] = { b: veut, n, t, z, s, o };
      pose();
      O.vertexAttribPointer(i, n, t, z, s, o);
    };
    g.vertexAttribIPointer = (i, ...r) => {
      V.A[i] = null;
      pose();
      O.vertexAttribIPointer(i, ...r);
    };
    g.bufferData = (t, ...r) => {
      if (t === AB) {
        if (veut) copies.delete(veut);
        pose();
      }
      O.bufferData(t, ...r);
    };
    /* deux envois sur trois recopiaient ce que la carte avait déjà : on garde une copie, et l'on n'envoie que ce qui a changé */
    g.bufferSubData = (t, ou, d, de, n) => {
      if (t === AB) {
        if (veut && !GardeFousGraphiques.aChange(copies, veut, ou, d, de, n)) return;
        pose();
      }
      if (n === undefined) O.bufferSubData(t, ou, d);
      else O.bufferSubData(t, ou, d, de, n);
    };
    g.deleteBuffer = b => {
      if (veut === b) veut = null;
      if (vrai === b) vrai = null;
      if (V.el === b) V.el = undefined;
      for (let i = 0; i < V.A.length; i++) if (V.A[i] && V.A[i].b === b) V.A[i] = null;
      O.deleteBuffer(b);
    };
    g.deleteVertexArray = v => {
      if (v && W.get(v) === V) V = nul;
      O.deleteVertexArray(v);
    };
    O.bindBuffer(AB, null);
    O.bindVertexArray(null);
    renderer.resetState && renderer.resetState();
    this.vide = () => {
      copies = new WeakMap();
      W = new WeakMap();
      V = nul = { A: [], el: undefined };
      veut = null;
      vrai = undefined;
    };
    canvas.addEventListener('webglcontextrestored', this.vide, true);
    this.on = 1;
  }
}
const gardeFousGraphiques = new GardeFousGraphiques();

gardeFousGraphiques.filtrer();
/* une troupe entièrement hors de l'image ne se repose que tous les quatre pas : elle garde sa pose, et rattrape le temps passé */
class SommeilDuCalcul {
  on = 1;
  n = 0;
  tour = 0;
  M = new Map();
  dort = 0;
  ok = new Set([
    'LTO',
    'DP',
    'NT',
    'RO',
    'SM',
    'MO',
    'VT',
    'RIV',
    'FOM',
    'ISL',
    'GSG',
    'MG',
    'TU',
    'LI',
    'PRO',
    'RHA',
    'HB',
    'SOU',
    'PLB',
    'GMA',
    'CIC'
  ]);

  mesurerSysteme(f, rdt, now) {
    let m = this.M.get(f);
    if (!m) this.M.set(f, (m = { i: this.M.size, r: 0, L: new Set(), t: 0 }));
    m.t++;
    m.r += rdt;
    let calme = 0;
    if (this.on && m.t > 3 && vuesAllegees.tour <= this.tour + 2 && m.L.size) {
      let vu = 0;
      for (const o of m.L)
        if (o.count && o._cache !== vuesAllegees.tour) {
          vu = 1;
          break;
        }
      if (!vu) {
        calme = 1;
        if ((this.n + m.i) & 3) {
          this.dort++;
          return;
        }
      }
    }
    const r = Math.min(0.2, m.r);
    m.r = 0;
    if ((calme && (m.q = (m.q || 0) + 1) % 10 === 0) || m.t <= 3 || (this.n + m.i * 7) % 120 < 1) {
      const G = carteGraphique.L,
        V = this.v || (this.v = []);
      for (let i = 0; i < G.length; i++) {
        const o = G[i][0];
        V[i * 2] = o.count;
        V[i * 2 + 1] = o.instanceMatrix.version;
      }
      f(r, now);
      for (let i = 0; i < G.length; i++) {
        const o = G[i][0];
        if (o.count !== V[i * 2] || o.instanceMatrix.version !== V[i * 2 + 1]) m.L.add(o);
      }
    } else f(r, now);
  }
}
const sommeilDuCalcul = new SommeilDuCalcul();
