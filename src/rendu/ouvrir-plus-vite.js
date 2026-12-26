/* ================= v245 : s'ouvrir plus vite =================
   Les matières étaient préparées une à une, en attendant chacune. On les demande maintenant toutes d'abord ; la carte graphique y travaille en même temps, et l'image ne vient qu'ensuite. */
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
      renderer.compile(scene, camera);
    } finally {
      scene.traverse = tr;
    }
    yield (i / L.length) * 0.3;
  }
  if (!X) return;
  const gl = renderer.getContext(),
    t0 = performance.now(),
    P = renderer.info.programs;
  while (performance.now() - t0 < 14000) {
    let n = 0;
    for (const p of P) if (gl.getProgramParameter(p.program, X.COMPLETION_STATUS_KHR)) n++;
    if (n >= P.length) break;
    yield 0.3 + (0.4 * n) / P.length;
  }
}
