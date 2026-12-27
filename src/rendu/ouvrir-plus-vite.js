/* ================= v245 : s'ouvrir plus vite =================
   Les matières étaient préparées une à une, en attendant chacune. On les demande maintenant toutes d'abord ; la carte graphique y travaille en même temps, et l'image ne vient qu'ensuite. */

/* v374 : le moteur 3D demandait à chaque matière la liste de ses réglages dès sa création, et attendait donc qu'elle soit prête avant de passer à la suivante.
   On les lance toutes sans rien demander ; quand la carte graphique a fini, on relève les listes d'un coup. */
class MatieresEnParallele {
  static REGLAGES = 0x8b86; // ACTIVE_UNIFORMS
  enAttente = new Set();

  /* f compile ; les réglages paraîtront vides jusqu'à relever() */
  lancer(f) {
    const gl = renderer.getContext(),
      demander = gl.getProgramParameter,
      avant = new Set(renderer.info.programs);
    gl.getProgramParameter = (p, quoi) => (quoi === MatieresEnParallele.REGLAGES ? 0 : demander.call(gl, p, quoi));
    try {
      f();
    } finally {
      delete gl.getProgramParameter;
      if (gl.getProgramParameter !== demander) gl.getProgramParameter = demander;
      for (const p of renderer.info.programs) if (!avant.has(p)) this.enAttente.add(p);
    }
  }

  relever() {
    if (!this.enAttente.size) return;
    const gl = renderer.getContext();
    for (const p of this.enAttente) {
      const vide = p.getUniforms(),
        plein = new vide.constructor(gl, p.program);
      vide.seq.push(...plein.seq);
      vide.map = plein.map;
    }
    scene.traverse(o => {
      for (const m of o.material ? [].concat(o.material) : []) {
        const e = renderer.properties.get(m),
          p = e.currentProgram;
        if (p && this.enAttente.has(p)) {
          const u = p.getUniforms();
          e.uniformsList = u.constructor.seqWithValue(u.seq, e.uniforms);
        }
      }
    });
    this.enAttente.clear();
  }
}
const matieresEnParallele = new MatieresEnParallele();

function* luDemande(M) {
  const tr = scene.traverse,
    X = renderer.getContext().getExtension('KHR_parallel_shader_compile'),
    L = [];
  const vus = new Set();
  for (const o of M) {
    const m = Array.isArray(o.material) ? o.material[0] : o.material,
      k = m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '');
    if (vus.has(k)) continue;
    vus.add(k);
    L.push(o);
  }
  for (let i = 0; i < L.length; i += 40) {
    const P = L.slice(i, i + 40);
    scene.traverse = f => P.forEach(f);
    try {
      matieresEnParallele.lancer(() => renderer.compile(scene, camera));
    } finally {
      scene.traverse = tr;
    }
    yield (i / L.length) * 0.3;
  }
  if (!X) return matieresEnParallele.relever();
  const gl = renderer.getContext(),
    t0 = performance.now(),
    P = renderer.info.programs;
  while (performance.now() - t0 < 14000) {
    let n = 0;
    for (const p of P) if (gl.getProgramParameter(p.program, X.COMPLETION_STATUS_KHR)) n++;
    if (n >= P.length) break;
    yield 0.3 + (0.4 * n) / P.length;
  }
  matieresEnParallele.relever();
}
