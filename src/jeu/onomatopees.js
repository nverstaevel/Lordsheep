/* ---------- Onomatopées ---------- */
const fxEl = $('fx'),
  onos = [],
  cards = [];
function card(html, p, cls) {
  if (!commence) return;
  if (cards.length > 2) {
    cards[0].el.remove();
    cards.shift();
  }
  const el = document.createElement('div');
  el.className = 'lesson ' + (cls || '');
  el.innerHTML = html;
  fxEl.appendChild(el);
  cards.push({ el, p: p.clone(), t: 0 });
}
const announce = txt => {
  const l = $('live');
  l.textContent = '';
  setTimeout(() => {
    l.textContent = txt;
  }, 30);
};
function onomatopee(txt, p, color = '#ffd23f', big = 1) {
  if (mode === 'cozy') return;
  achOno(txt);
  if (!p || !commence) return;
  camN.copy(camera.position).normalize();
  const vis = p.dot(camN) >= 0.25;
  sfx(txt, vis);
  if (!vis) return;
  if (onos.length > 9) {
    onos[0].el.remove();
    onos.shift();
  }
  const el = document.createElement('span');
  el.className = 'ono';
  const b = document.createElement('b');
  b.textContent = txt;
  b.style.color = color;
  b.style.fontSize = Math.round(28 * big) + 'px';
  el.appendChild(b);
  fxEl.appendChild(el);
  onos.push({ el, p: p.clone(), t: 0, r: rnd(-12, 12) });
}
function updOnos(rdt) {
  const W = innerWidth,
    Hh = innerHeight;
  for (const o of onos) {
    o.t += rdt;
    pv.copy(o.p)
      .multiplyScalar(R * (1 + Math.max(Planete.altitude(o.p), 0)) + 1.1 + o.t * 0.5)
      .project(camera);
    o.el.style.transform = `translate(${(((pv.x + 1) / 2) * W).toFixed(1)}px,${(((1 - pv.y) / 2) * Hh).toFixed(1)}px) translate(-50%,-50%) rotate(${o.r}deg)`;
    o.el.style.opacity = o.t > 1.1 ? Math.max(0, 1 - (o.t - 1.1) / 0.4) : 1;
  }
  while (onos.length && onos[0].t > 1.5) {
    onos[0].el.remove();
    onos.shift();
  }
  for (const o of cards) {
    o.t += rdt;
    pv.copy(o.p)
      .multiplyScalar(R * (1 + Math.max(Planete.altitude(o.p), 0)) + 0.6)
      .project(camera);
    o.el.style.transform = `translate(${(((pv.x + 1) / 2) * W).toFixed(1)}px,${(((1 - pv.y) / 2) * Hh).toFixed(1)}px) translate(-50%,10px)`;
    o.el.style.opacity = o.t > 3.6 ? Math.max(0, 1 - (o.t - 3.6) / 0.5) : 1;
  }
  while (cards.length && cards[0].t > 4.1) {
    cards[0].el.remove();
    cards.shift();
  }
  updNews(rdt, W, Hh);
  camN.copy(camera.position).normalize();
  for (const c of colonies) {
    const pr = c.prayer;
    if (!c.prEl) {
      c.prEl = document.createElement('div');
      c.prEl.className = 'pray';
      fxEl.appendChild(c.prEl);
    }
    const el = c.prEl;
    if (!pr || c.p.dot(camN) < 0.3) {
      el.style.display = 'none';
      continue;
    }
    pv.copy(c.p)
      .multiplyScalar(R * (1 + Math.max(Planete.altitude(c.p), 0)) + 1.4)
      .project(camera);
    const h = `<b>« ${esc(pr.txt)} »</b><small>${esc(c.name)} · ${Math.max(0, Math.min(pr.v, pr.n))}/${pr.n}${PRAYERS[pr.k].unit} · ${Math.ceil(Math.max(0, pr.left))} s</small><i class="pt"><u style="width:${clamp(pr.left / pr.dur, 0, 1) * 100}%"></u></i>`;
    if (el._h !== h) {
      el.innerHTML = h;
      el._h = h;
    }
    el.classList.toggle('late', pr.left < 15);
    el.style.display = '';
    el.style.transform = `translate(${(((pv.x + 1) / 2) * W).toFixed(1)}px,${(((1 - pv.y) / 2) * Hh).toFixed(1)}px) translate(-50%,calc(-100% - 14px))`;
  }
}
