/* ---------- Carte des croyances ---------- */
const carteDesReperes = { on: false, rule: null, wolf: false, hist: [], cand: [], tH: 0, tC: 0, tR: 0 };
const mapPos = new Float32Array(NV * 3),
  mapCol = new Float32Array(NV * 3);
const mapGeo = new THREE.BufferGeometry();
mapGeo.setAttribute('position', new THREE.BufferAttribute(mapPos, 3));
mapGeo.setAttribute('color', new THREE.BufferAttribute(mapCol, 3));
const mapMesh = new THREE.Mesh(
  mapGeo,
  new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4
  })
);
mapMesh.visible = false;
mapMesh.frustumCulled = false;
mapMesh.renderOrder = 1;
scene.add(mapMesh);
const udir = new Float32Array(NU * 3);
for (let i = 0; i < NV; i++) {
  const u = vid[i];
  udir[u * 3] = dirs[i * 3];
  udir[u * 3 + 1] = dirs[i * 3 + 1];
  udir[u * 3 + 2] = dirs[i * 3 + 2];
}
const uHeat = new Float32Array(NU),
  uW = new Float32Array(NU);
const GRID = 16,
  gridKey = (x, y, z) =>
    (Math.min(GRID - 1, (((x + 1) / 2) * GRID) | 0) * GRID + Math.min(GRID - 1, (((y + 1) / 2) * GRID) | 0)) * GRID +
    Math.min(GRID - 1, (((z + 1) / 2) * GRID) | 0);
const ugrid = (() => {
  const cells = Array.from({ length: GRID * GRID * GRID }, () => []);
  for (let u = 0; u < NU; u++) cells[gridKey(udir[u * 3], udir[u * 3 + 1], udir[u * 3 + 2])].push(u);
  return cells.map(a => Int32Array.from(a));
})();
const cellR = Math.ceil(0.21 / (2 / GRID));
const PAPER = new THREE.Color('#efe4c8'),
  PSEA = new THREE.Color('#cfe0e8'),
  MPOS = new THREE.Color('#2f9e44'),
  MNEG = new THREE.Color('#e0452f'),
  MMID = new THREE.Color('#8f877a'),
  _mc = new THREE.Color();
function mapShape() {
  for (let i = 0; i < NV; i++) {
    const r = R * (1 + Math.max(clamp(hv[i], HMIN, HMAX), 0)) + 0.03;
    mapPos[i * 3] = dirs[i * 3] * r;
    mapPos[i * 3 + 1] = dirs[i * 3 + 1] * r;
    mapPos[i * 3 + 2] = dirs[i * 3 + 2] * r;
  }
  mapGeo.attributes.position.needsUpdate = true;
  mapGeo.computeBoundingSphere();
}
const mapList = () => (carteDesReperes.wolf ? loups.filter(w => !w.gone) : moutons.filter(s => s.alive));
function mapHeat() {
  const list = mapList(),
    i0 = carteDesReperes.rule,
    inv = 1 / (0.07 * 0.07),
    cut = Math.cos(0.2);
  uHeat.fill(0);
  uW.fill(0);
  if (i0 != null)
    for (const e of list) {
      const v = e.Q[i0],
        px = e.p.x,
        py = e.p.y,
        pz = e.p.z,
        k = e.prophet ? 1.6 : 1;
      const cx = Math.min(GRID - 1, (((px + 1) / 2) * GRID) | 0),
        cy = Math.min(GRID - 1, (((py + 1) / 2) * GRID) | 0),
        cz = Math.min(GRID - 1, (((pz + 1) / 2) * GRID) | 0);
      for (let gx = Math.max(0, cx - cellR); gx <= Math.min(GRID - 1, cx + cellR); gx++)
        for (let gy = Math.max(0, cy - cellR); gy <= Math.min(GRID - 1, cy + cellR); gy++)
          for (let gz = Math.max(0, cz - cellR); gz <= Math.min(GRID - 1, cz + cellR); gz++) {
            const cell = ugrid[(gx * GRID + gy) * GRID + gz];
            for (let n = 0; n < cell.length; n++) {
              const u = cell[n],
                j = u * 3,
                d = udir[j] * px + udir[j + 1] * py + udir[j + 2] * pz;
              if (d < cut) continue;
              const w = Math.exp(-(1 - d) * inv) * k;
              uW[u] += w;
              uHeat[u] += w * v;
            }
          }
    }
  for (let i = 0; i < NV; i++) {
    const u = vid[i],
      w = uW[u];
    _mc.copy(hv[i] < NIVEAU_DES_TERRES ? PSEA : PAPER);
    if (w > 0.02) {
      const v = clamp(uHeat[u] / w / 1.1, -1, 1),
        k = Math.min(1, w * 1.6);
      _mc.lerp(MMID, k * 0.5 * (1 - Math.abs(v))).lerp(v > 0 ? MPOS : MNEG, k * Math.min(1, Math.abs(v) * 1.2));
    }
    mapCol[i * 3] = _mc.r;
    mapCol[i * 3 + 1] = _mc.g;
    mapCol[i * 3 + 2] = _mc.b;
  }
  mapGeo.attributes.color.needsUpdate = true;
}
function mapCands() {
  const out = [];
  const add = (list, len, wolf, n) => {
    if (!list.length) return;
    const q = avgQ(list, len),
      idx = [...q.keys()].sort((a, b) => Math.abs(q[b]) - Math.abs(q[a])).slice(0, n);
    for (const i of idx) if (Math.abs(q[i]) > 0.08) out.push({ i, wolf, v: q[i] });
  };
  add(
    moutons.filter(s => s.alive),
    8 * NA,
    false,
    7
  );
  add(
    loups.filter(w => !w.gone),
    8 * WNA,
    true,
    3
  );
  for (const c of colonies)
    for (const i of c.rites.keys()) if (!out.some(o => !o.wolf && o.i === i)) out.push({ i, wolf: false, v: c.q ? c.q[i] : 0 });
  if (carteDesReperes.rule != null && !out.some(o => o.i === carteDesReperes.rule && o.wolf === carteDesReperes.wolf)) {
    const l = mapList();
    out.unshift({
      i: carteDesReperes.rule,
      wolf: carteDesReperes.wolf,
      v: l.length ? l.reduce((k, e) => k + e.Q[carteDesReperes.rule], 0) / l.length : 0
    });
  }
  return out;
}
const ruleTxt = r =>
  r.wolf ? `Loups : ${wctxTxt((r.i / WNA) | 0)}, ${WACTS[r.i % WNA]}` : `${cap(ctxTxt((r.i / NA) | 0))}, ${ACTS[r.i % NA]}`;
function mapSample() {
  if (carteDesReperes.rule == null) return;
  const row = { T, v: [] };
  if (carteDesReperes.wolf) {
    const l = mapList();
    row.v.push(l.length ? l.filter(w => w.Q[carteDesReperes.rule] > 0.3).length / l.length : 0);
  } else
    colonies.forEach((c, ci) => {
      const l = moutons.filter(s => s.alive && s.col === ci);
      row.v.push(l.length ? l.filter(s => s.Q[carteDesReperes.rule] > 0.3).length / l.length : 0);
    });
  carteDesReperes.hist.push(row);
  if (carteDesReperes.hist.length > 60) carteDesReperes.hist.shift();
}
function renderMap() {
  if (!carteDesReperes.on) return;
  const btn = r => {
    const on = r.i === carteDesReperes.rule && r.wolf === carteDesReperes.wolf,
      na = r.wolf ? WNA : NA;
    return `<button data-bm="${r.wolf ? 'w' : 's'}:${r.i}" class="${r.wolf ? 'w' : ''}" aria-pressed="${on}">${strip((r.i / na) | 0, r.i % na, r.v, r.wolf)}<span>${esc(ruleTxt(r))}</span><b>${fmt(r.v)}</b></button>`;
  };
  const h = carteDesReperes.cand.length
    ? carteDesReperes.cand.map(btn).join('')
    : '<p class="empty">Aucune croyance marquée pour l’instant.</p>';
  if ($('bmRules')._h !== h) {
    $('bmRules').innerHTML = h;
    $('bmRules')._h = h;
  }
  if (carteDesReperes.rule == null) {
    $('bmStats').innerHTML = '';
    return;
  }
  const H2 = carteDesReperes.hist,
    spark = k => {
      if (H2.length < 2) return '<svg viewBox="0 0 120 30"></svg>';
      const pts = H2.map((r, j) => `${((j / (H2.length - 1)) * 118 + 1).toFixed(1)},${(29 - (r.v[k] || 0) * 28).toFixed(1)}`).join(' ');
      return `<svg viewBox="0 0 120 30" aria-hidden="true"><line x1="0" y1="15" x2="120" y2="15" stroke="#ddd"/><polyline points="${pts}" fill="none" stroke="${carteDesReperes.wolf ? '#555' : colonies[k].ui}" stroke-width="2.4"/></svg>`;
    };
  let rows;
  if (carteDesReperes.wolf) {
    const l = mapList(),
      a = l.filter(w => w.Q[carteDesReperes.rule] > 0.3).length,
      n = l.filter(w => w.Q[carteDesReperes.rule] < -0.3).length;
    rows = `<div class="cs"><span><b>Loups</b> : ${a} y croient, ${n} la rejettent, sur ${l.length}</span>${spark(0)}</div>`;
  } else
    rows = colonies
      .map((c, ci) => {
        const l = moutons.filter(s => s.alive && s.col === ci),
          a = l.filter(s => s.Q[carteDesReperes.rule] > 0.3).length,
          n = l.filter(s => s.Q[carteDesReperes.rule] < -0.3).length;
        return `<div class="cs"><span><i class="dot" style="background:${c.ui}"></i> <b>${esc(c.name)}</b> : ${a} y croient, ${n} la rejettent, sur ${l.length}${c.rites.has(carteDesReperes.rule) ? ' · <b>rite</b>' : ''}${c.taboos.has(carteDesReperes.rule) ? ' · <b>tabou</b>' : ''}${prophete && prophete.alive && prophete.col === ci ? ` · prophète ${fmt(prophete.Q[carteDesReperes.rule])}` : ''}</span>${spark(ci)}</div>`;
      })
      .join('');
  $('bmStats').innerHTML =
    `<h3 style="margin:6px 0 2px">« ${esc(ruleTxt({ i: carteDesReperes.rule, wolf: carteDesReperes.wolf }))} »</h3><p class="lead2">Courbes : part des croyants ces deux dernières minutes.</p>${rows}`;
}
function setMapRule(r) {
  carteDesReperes.rule = r.i;
  carteDesReperes.wolf = r.wolf;
  carteDesReperes.hist = [];
  mapSample();
  mapHeat();
  renderMap();
  announce(`Carte : ${ruleTxt(r)}`);
}
function toggleMap(on, rule) {
  carteDesReperes.on = on;
  mapMesh.visible = on;
  $('bmap').hidden = !on;
  document.body.classList.toggle('bmap', on);
  $('mapBtn').setAttribute('aria-pressed', on);
  if (!on) {
    announce('Carte des croyances fermée');
    return;
  }
  mapShape();
  carteDesReperes.cand = mapCands();
  if (rule) {
    carteDesReperes.rule = rule.i;
    carteDesReperes.wolf = rule.wolf;
    carteDesReperes.hist = [];
    carteDesReperes.cand = mapCands();
  } else if (carteDesReperes.rule == null && carteDesReperes.cand.length) {
    carteDesReperes.rule = carteDesReperes.cand[0].i;
    carteDesReperes.wolf = carteDesReperes.cand[0].wolf;
    carteDesReperes.hist = [];
  }
  mapSample();
  mapHeat();
  renderMap();
  announce(
    carteDesReperes.rule != null
      ? `Carte des croyances : ${ruleTxt({ i: carteDesReperes.rule, wolf: carteDesReperes.wolf })}`
      : 'Carte des croyances'
  );
}
function mapTick(rdt) {
  if (!carteDesReperes.on) return;
  if ((carteDesReperes.tH -= rdt) <= 0) {
    carteDesReperes.tH = performances.lowFx ? 2 : 1;
    mapHeat();
  }
  if ((carteDesReperes.tR -= rdt) <= 0) {
    carteDesReperes.tR = 2;
    mapSample();
    renderMap();
  }
  if ((carteDesReperes.tC -= rdt) <= 0) {
    carteDesReperes.tC = 5;
    carteDesReperes.cand = mapCands();
  }
}
