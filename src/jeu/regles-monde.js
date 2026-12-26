/* ---------- Règles du monde ---------- */

const _sd = new V3(),
  sunAt = t => {
    const a = (t / DAY) * TAU;
    return _sd.set(Math.cos(a), 0.35, Math.sin(a)).normalize();
  };
function flipIn(p) {
  const n = Horloge.faitNuit(p);
  for (let t = 1; t <= DAY; t++) if (p.dot(sunAt(T + t)) < -0.05 !== n) return t;
  return DAY;
}
function nightLen(p) {
  let n = 0;
  for (let t = 0; t < DAY; t += 2) if (p.dot(sunAt(t)) < -0.05) n += 2;
  return n;
}
const protR = c => (c.bld.muraille ? PR_MUR : c.bld.palissade ? PR_PAL : PR_BASE);
const capOf = c => Math.min(COLCAP, 8 + 4 * c.bld.maison + 2 * nNodes(c) + (c.tech.has('cite') ? 6 : 0));
const denTech = (d, i) => d.stage >= WTECH[i].st;
function wolfCanEnter(w, q) {
  for (const c of colonies)
    if (q.dot(c.p) > Math.cos(protR(c))) {
      if (c.bld.muraille || c.bld.palissade) return false;
      if (!(denTech(tanieres[w.den], 2) && Horloge.faitNuit(q))) return false;
    }
  return true;
}
function nearestWolf(p, maxA, cc) {
  let best = null,
    bd = Math.cos(maxA);
  for (const w of decoys.length ? [...loups, ...decoys] : loups)
    if (!w.flee && !w.gone && !(w.disg > 0 && !(cc && cc.tech.has('mefiance')))) {
      const d = p.dot(w.p);
      if (d > bd && (!w.hidden || d > Math.cos(0.08))) {
        bd = d;
        best = w;
      }
    }
  return best;
}
function nearBait(p, a = 0.4) {
  let b = null,
    bd = Math.cos(a);
  for (const x of baits)
    if (x.bites > 0) {
      const d = p.dot(x.p);
      if (d > bd) {
        bd = d;
        b = x;
      }
    }
  return b;
}

function stateOf(s) {
  const c = colonies[s.col],
    alert = c.alertT > 0 && s.p.dot(c.p) > Math.cos(0.45);
  return (
    (s.hunger > 0.55 ? 1 : 0) |
    (nearestWolf(s.p, 0.35, c) || alert || (fires.length && fireNear(s.p, 0.09)) || floodNear(s.p) ? 2 : 0) |
    (Horloge.faitNuit(s.p) ? 4 : 0)
  );
}
function ctxTxt(st) {
  const p = [];
  if (st & 4) p.push('la nuit');
  if (st & 1) p.push("quand j'ai faim");
  if (st & 2) p.push('face au loup');
  return p.length ? p.join(', ') : 'en temps normal';
}
function wctxTxt(st) {
  const p = [];
  if (st & 4) p.push('la nuit');
  if (st & 1) p.push("quand j'ai faim");
  if (st & 2) p.push('une proie en vue');
  return p.length ? p.join(', ') : 'repu, sans proie';
}
TOOLS.forEach(t => {
  t.c0 = t.c;
});
function inst(st, a) {
  let v = [0.2, 0.1, -0.25, 0, -0.6, 0.1, -0.6, -0.05, -0.05, -0.05, -0.1, -0.1, -0.05][a];
  if (st & 1 && a === 1) v += 0.9;
  if (st & 2) {
    if (a === 4) v += 1.1;
    if (a === 1 || a >= 7) v -= 0.3;
  }
  if (st & 4) {
    if (a === 3) v += 0.3;
    if (a === 0) v -= 0.2;
  }
  return v;
}
function winst(st, a) {
  let v = [0.2, 0.1, -0.1, -0.2, -0.3, 0][a];
  if (st & 1 && st & 2 && (a === 1 || a === 2)) v += 0.8;
  if (!(st & 1) && a === 5) v += 0.5;
  if (st & 4 && a === 1) v += 0.2;
  if (st & 1 && !(st & 2)) {
    if (a === 0) v += 0.3;
    if (a === 3 || a === 4) v += 0.2;
  }
  return v;
}
const partner = c => {
  let best = null;
  for (const o of colonies) if (o !== c && (!best || c.p.dot(o.p) > c.p.dot(best.p))) best = o;
  return best;
};
const surplus = (c, ex) => {
  let best = null;
  for (const r of RES) if (r !== ex && c.res[r] >= 6 && (!best || c.res[r] > c.res[best])) best = r;
  return best;
};
function avail(c, a) {
  if (a === 10 && cochons.length) {
    const pm = pigMarket(c);
    if (pm && pigWantFrom(c, pm)) return true;
  }
  const t = ACT_TECH[a];
  if (t && !c.tech.has(t) && !(a === 10 && c.tech.has('commerce'))) return false;
  if (a === 9) return !!c.site;
  if (a === 10) return (c.bld.marche > 0 || c.tech.has('commerce')) && !!surplus(c);
  if (a === 12) {
    const f = c.field;
    return !!f && (!f.sown || f.g >= 1 || (f.tend || 0) < 1.6);
  }
  return true;
}
