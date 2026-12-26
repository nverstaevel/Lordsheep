/* ---------- Bulles de pensée ---------- */
const TH = ['toutes', 'changements', 'aucune'];
let thMode = 0;
const thEl = $('th'),
  pool = [],
  pv = new V3(),
  camN = new V3();
function thought(e) {
  const sh = e.wolf ? WSHORT : SHORT,
    na = e.na;
  if (slowmo) {
    let best = null,
      bk = 0;
    for (const m of e.mem) {
      const k = m.w * Math.exp(-(T - m.t) / 4);
      if (T - m.t < 12 && k > bk) {
        bk = k;
        best = m;
      }
    }
    if (best) return { txt: strip(best.s, best.a, null, e.wolf), cls: 'now', pri: 1 };
  }
  const chg = e.chg && T - e.chg.t < 3 ? e.chg : null;
  if (chg) return { txt: strip((chg.i / na) | 0, chg.i % na, chg.d, e.wolf), cls: chg.d > 0 ? 'up' : 'dn', pri: 2 };
  if (thMode === 0 || e === choisi || e.prophet) {
    let bi = -1,
      bv = 0;
    for (let a = 0; a < na; a++) {
      const v = e.Q[e.st * na + a];
      if (Math.abs(v) > Math.abs(bv)) {
        bv = v;
        bi = a;
      }
    }
    if (Math.abs(bv) > 0.15) return { txt: strip(e.st, bi, bv, e.wolf), cls: '', pri: 0 };
  }
  return null;
}
let thFrame = 0;
function drawThoughts() {
  if (performances.lowFx && thFrame++ & 1) return;
  drawBadges();
  const W = innerWidth,
    Hh = innerHeight,
    list = [],
    boxes = [];
  let used = 0;
  if (thMode < 2 || slowmo) {
    camN.copy(camera.position).normalize();
    for (const e of [...moutons, ...loups]) {
      if (e.p.dot(camN) < 0.2) continue;
      let t = thought(e);
      if (e === choisi) {
        t = t || { txt: '<b>…</b>', cls: '' };
        t = { ...t };
        t.pri = 3;
        t.cls += ' sel';
      }
      if (!t) continue;
      if (e.wolf) t.cls += ' w';
      if (e.prophet) {
        t = { ...t, pri: Math.max(t.pri, 2.5) };
        t.cls += ' pro';
      }
      const r = e.wolf
        ? R * (1 + Math.max(Planete.altitude(e.p), 0)) + 0.9 * CHS
        : (e.wet ? R - 0.2 : R * (1 + Planete.altitude(e.p))) + (e.cargo ? 1 : 0.8) * CHS * e.grow;
      pv.copy(e.p).multiplyScalar(r).project(camera);
      if (pv.z > 1) continue;
      const x = ((pv.x + 1) / 2) * W,
        y = ((1 - pv.y) / 2) * Hh;
      if (x < 0 || x > W || y < 0 || y > Hh) continue;
      list.push({ x, y, z: pv.z, ...t });
    }
    list.sort((a, b) => b.pri - a.pri || a.z - b.z);
    for (const it of list) {
      if (used >= (performances.lowFx ? 18 : 40)) break;
      if (boxes.some(b => Math.abs(b.x - it.x) < 84 && Math.abs(b.y - it.y) < 32)) continue;
      boxes.push(it);
      let el = pool[used];
      if (!el) {
        el = document.createElement('div');
        thEl.appendChild(el);
        pool.push(el);
      }
      if (el._t !== it.txt) {
        el.innerHTML = it.txt;
        el._t = it.txt;
      }
      const c = 'tb ' + it.cls;
      if (el.className !== c) el.className = c;
      el.style.transform = `translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px) translate(-50%,calc(-100% - 16px))`;
      el.style.display = '';
      used++;
    }
  }
  for (let i = used; i < pool.length; i++) pool[i].style.display = 'none';
}
function setTh(m) {
  thMode = m;
  $('thBtn').textContent = 'Pensées : ' + TH[m];
}
$('thBtn').addEventListener('click', () => setTh((thMode + 1) % 3));
