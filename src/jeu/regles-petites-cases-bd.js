/* ---------- Règles en petites cases de BD ---------- */
const SK = 'stroke="#1b1410" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const wolfHead = (x = 0, y = 0, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M5 4l4 5h6l4-5v9l-7 7-7-7z" fill="#6b7280" ${SK}/><circle cx="9.5" cy="12" r="1.2" fill="#ff5a3c"/><circle cx="14.5" cy="12" r="1.2" fill="#ff5a3c"/><path d="M11 17h2" ${SK}/></g>`;
const sheepHead = (x = 0, y = 0, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M6 10a3 3 0 0 1 3-4 3 3 0 0 1 6 0 3 3 0 0 1 3 4 3 3 0 0 1-2 5H8a3 3 0 0 1-2-5z" fill="#fff" ${SK}/><ellipse cx="12" cy="15" rx="3.2" ry="4" fill="#3a2e28" ${SK}/><circle cx="10.8" cy="14" r=".7" fill="#fff"/><circle cx="13.2" cy="14" r=".7" fill="#fff"/></g>`;
const ICO = {
  sun: `<circle cx="12" cy="12" r="5" fill="#ffc42e" ${SK}/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2" ${SK}/>`,
  moon: `<path d="M15 4a8 8 0 1 0 5 12A7 7 0 0 1 15 4z" fill="#ffe9a0" ${SK}/>`,
  bowl: `<path d="M3 11h18a9 7 0 0 1-18 0z" fill="#c98b4a" ${SK}/><path d="M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4" fill="none" ${SK}/>`,
  bone: `<path d="M7 8a2.5 2.5 0 1 1 1 -3.5l7.5 7.5a2.5 2.5 0 1 1 3.5 1 2.5 2.5 0 1 1-1 3.5L8.5 9a2.5 2.5 0 1 1-1.5-1z" fill="#fff" ${SK}/>`,
  wolf: wolfHead(),
  sheep: sheepHead(),
  walk: `<ellipse cx="8" cy="16" rx="2.2" ry="3" fill="#3a2e28"/><ellipse cx="15" cy="8" rx="2.2" ry="3" fill="#3a2e28"/><path d="M4 21l3-2M18 4l2-1" ${SK} opacity=".5"/>`,
  grass: `<path d="M4 21c1-5 1-8 0-12M8 21c0-6 2-10 4-14M12 21c0-5 1-8 0-11M16 21c0-6-1-9-3-13M20 21c-1-5-1-8 1-11" fill="none" stroke="#2c8a3a" stroke-width="2.2" stroke-linecap="round"/><path d="M2 21h20" ${SK}/>`,
  swim: `<path d="M2 10c2.5-3 5-3 7 0s4.5 3 7 0 4.5-3 6 0M2 16c2.5-3 5-3 7 0s4.5 3 7 0 4.5-3 6 0" fill="none" stroke="#2f6fd8" stroke-width="2.4" stroke-linecap="round"/>`,
  hut: `<path d="M5 12h14v9H5z" fill="#e8c89a" ${SK}/><path d="M2 13L12 3l10 10z" fill="#e0a73a" ${SK}/><path d="M10 21v-5h4v5" fill="#6b4a2b" ${SK}/>`,
  flee: `${sheepHead(5, 2, 0.8)}<path d="M2 8h5M1 12h5M2 16h5" ${SK}/>`,
  follow: `${sheepHead(-2, 2, 0.7)}${sheepHead(8, 6, 0.7)}`,
  horns: `<path d="M11 13a5 5 0 1 0-6-5c0 2 2 3 3.5 2" fill="none" stroke="#c9a46b" stroke-width="2.6" stroke-linecap="round"/><path d="M13 13a5 5 0 1 1 6-5c0 2-2 3-3.5 2" fill="none" stroke="#c9a46b" stroke-width="2.6" stroke-linecap="round"/><path d="M8 17l4 4 4-4" ${SK} fill="none"/>`,
  axe: `<path d="M6 21L17 6" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M13 4l7 1-3 7z" fill="#b8c0c8" ${SK}/>`,
  pick: `<path d="M3 9c5-6 13-6 18 0-5-3-13-3-18 0z" fill="#b8c0c8" ${SK}/><path d="M12 6v16" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/>`,
  hammer: `<path d="M5 21L14 10" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M10 7l5-5 6 6-5 5z" fill="#7d8790" ${SK}/>`,
  coins: `<ellipse cx="9" cy="15" rx="6" ry="3.5" fill="#ffc42e" ${SK}/><ellipse cx="15" cy="9" rx="6" ry="3.5" fill="#ffd96b" ${SK}/>`,
  shield: `<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="#e8432e" ${SK}/><path d="M12 6v12M7 11h10" stroke="#fff" stroke-width="2.2"/>`,
  paw: `<ellipse cx="12" cy="16" rx="4.5" ry="3.6" fill="#3b3f47"/><circle cx="6" cy="10" r="2" fill="#3b3f47"/><circle cx="10" cy="6.5" r="2" fill="#3b3f47"/><circle cx="14" cy="6.5" r="2" fill="#3b3f47"/><circle cx="18" cy="10" r="2" fill="#3b3f47"/>`,
  aim: `<circle cx="12" cy="12" r="7" fill="none" stroke="#e8432e" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#e8432e"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="#e8432e" stroke-width="2"/>`,
  pack: `${wolfHead(-3, 1, 0.7)}${wolfHead(9, 6, 0.7)}`,
  bush: `<path d="M3 20c-2-5 2-9 5-8 0-4 6-6 8-2 4-1 7 4 5 10z" fill="#2c8a3a" ${SK}/><circle cx="10" cy="15" r="1.4" fill="#ffd23f"/><circle cx="14" cy="15" r="1.4" fill="#ffd23f"/>`,
  stakes: `<path d="M4 22V8l2-4 2 4v14zM10 22V6l2-4 2 4v16zM16 22V8l2-4 2 4v14z" fill="#b07a45" ${SK}/><path d="M2 14h20" ${SK}/>`,
  cave: `<path d="M2 22c0-12 5-18 10-18s10 6 10 18z" fill="#8a8f98" ${SK}/><path d="M7 22c0-7 2-10 5-10s5 3 5 10z" fill="#1b1410"/>`,
  t_look: `<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="#fff" ${SK}/><circle cx="12" cy="12" r="3.5" fill="#2f6fd8" ${SK}/>`,
  t_bless: `<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z" fill="#ffd23f" ${SK}/>`,
  t_bolt: `<path d="M13 2L5 13h6l-2 9 9-12h-6l2-8z" fill="#ffe14a" ${SK}/>`,
  t_bait: `<circle cx="12" cy="7" r="4" fill="#ffd23f" ${SK}/><circle cx="7.5" cy="13" r="4" fill="#ffd23f" ${SK}/><circle cx="16.5" cy="13" r="4" fill="#ffd23f" ${SK}/><path d="M12 14v8" stroke="#2c8a3a" stroke-width="2.4" stroke-linecap="round"/>`,
  t_decoy: wolfHead().replace('#6b7280', '#b9a0ff') + `<path d="M3 3l3 3M21 3l-3 3" ${SK}/>`,
  t_prophet: `<ellipse cx="12" cy="3.5" rx="6" ry="2" fill="none" stroke="#e0a400" stroke-width="2.4"/>${sheepHead(1.8, 4.5, 0.85)}`,
  t_grass: `<path d="M4 21c1-5 1-8 0-12M8 21c0-6 2-10 4-14M12 21c0-5 1-8 0-11M16 21c0-6-1-9-3-13M20 21c-1-5-1-8 1-11" fill="none" stroke="#2c8a3a" stroke-width="2.4" stroke-linecap="round"/>`,
  t_raise: `<path d="M2 21l7-10 4 5 3-4 6 9z" fill="#98d85c" ${SK}/><path d="M12 9V2M9 5l3-3 3 3" fill="none" ${SK}/>`,
  t_lower: `<path d="M2 13h5c1 6 9 6 10 0h5" fill="none" ${SK}/><path d="M7 13c1 6 9 6 10 0z" fill="#2f6fd8" ${SK}/><path d="M12 2v8M9 7l3 3 3-3" fill="none" ${SK}/>`,
  ask: `<path d="M12 1l2.5 5 5.5-1-3 4.5 4 4-5.5.5L14 20l-2-4-2 4-1.5-6L3 13.5l4-4L4 5l5.5 1z" fill="#ffd23f" ${SK}/><text x="12" y="15" text-anchor="middle" font-size="9" font-weight="700" font-family="sans-serif" fill="#1b1410">?</text>`,
  heart: `<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13z" fill="#e8432e" ${SK}/>`,
  wheat: `<path d="M12 22V6M7 22c0-4 2-6 5-7M17 22c0-4-2-6-5-7" fill="none" stroke="#8a6a2b" stroke-width="2"/><path d="M12 2c2 1 2 4 0 5-2-1-2-4 0-5zM8.5 7c2 0 3 2 2.5 4-2 0-3-2-2.5-4zM15.5 7c.5 2-.5 4-2.5 4-.5-2 .5-4 2.5-4z" fill="#f0c94a" ${SK}/>`,
  t_hay: `<path d="M3 13h18l-2 8H5z" fill="#a8743f" ${SK}/><path d="M4 13c1-6 4-8 8-8s7 2 8 8z" fill="#f0d26a" ${SK}/><path d="M8 9l1 4M12 7v6M16 9l-1 4" stroke="#b98a2a" stroke-width="1.6"/>`,
  t_rain: `<path d="M6 13a4 4 0 0 1 0-8 6 6 0 0 1 11 0 4 4 0 0 1 1 8z" fill="#b8c2d6" ${SK}/><path d="M8 16l-1.5 4M12 16l-1.5 4M16 16l-1.5 4" stroke="#2f6fd8" stroke-width="2.2" stroke-linecap="round"/>`,
  s0: `<circle cx="12" cy="12" r="3" fill="#ffd23f" ${SK}/><path d="M12 9c-2-5 2-7 0-7s2 2 0 7M15 12c5-2 7 2 7 0s-2 2-7 0M12 15c2 5-2 7 0 7s-2-2 0-7M9 12c-5 2-7-2-7 0s2-2 7 0" fill="#ff8fb0" ${SK}/>`,
  s1: `<circle cx="12" cy="12" r="5" fill="#ffc42e" ${SK}/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2" ${SK}/>`,
  s2: `<path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#e8822e" ${SK}/><path d="M4 20L14 10" ${SK}/>`,
  s3: `<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9 3l3 3 3-3M9 21l3-3 3 3" fill="none" stroke="#5aa0e0" stroke-width="2.2" stroke-linecap="round"/>`,
  storm: `<path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 0 4 4 0 0 1 1 8z" fill="#8a8f98" ${SK}/><path d="M12 13l-3 5h3l-2 5 5-7h-3l2-3z" fill="#ffd23f" ${SK}/>`
};
const SACT = ['walk', 'grass', 'swim', 'hut', 'flee', 'follow', 'horns', 'axe', 'pick', 'hammer', 'coins', 'shield', 'wheat'];
const WACT = ['paw', 'aim', 'pack', 'bush', 'stakes', 'cave'];
const WJOB = [
  null,
  { l: 'flaire une piste', i: 'wj1', c: 'calm' },
  { l: 'poursuit une proie !', i: 'wj2', c: 'hunt' },
  { l: "à l'affût", i: 'wj3', c: 'lurk' },
  { l: 'bondit !', i: 'wj4', c: 'hunt' },
  { l: 'ronge la palissade', i: 'wj5', c: 'hunt' },
  { l: 'dort à la tanière', i: 'wj6', c: 'calm' },
  { l: 'dévore sa proie', i: 'wj7', c: 'calm' },
  { l: 'hurle à la lune', i: 'wj8', c: 'calm' },
  { l: "s'enfuit", i: 'wj9', c: 'flee' },
  { l: 'guette la bergerie', i: 'wj10', c: 'lurk' }
];
Object.assign(ICO, {
  sheep: `<ellipse cx="10.5" cy="13" rx="8.2" ry="5.8" fill="#fff" stroke="#1b1410" stroke-width="1.8"/><circle cx="6" cy="10" r="3" fill="#fff" stroke="#1b1410" stroke-width="1.6"/><circle cx="12" cy="8.6" r="3.2" fill="#fff" stroke="#1b1410" stroke-width="1.6"/><ellipse cx="19.6" cy="11.4" rx="3.2" ry="2.6" fill="#1b1410"/><path d="M7 18.5v3M14 18.5v3" stroke="#1b1410" stroke-width="2.2" stroke-linecap="round"/>`,
  wool: `<circle cx="8" cy="14" r="4.6" fill="#fff" stroke="#1b1410" stroke-width="1.8"/><circle cx="15.5" cy="13.5" r="5" fill="#fff" stroke="#1b1410" stroke-width="1.8"/><circle cx="12" cy="8.5" r="4.4" fill="#fff" stroke="#1b1410" stroke-width="1.8"/>`,
  log: `<rect x="3" y="8" width="16" height="8" rx="2" fill="#c08850" stroke="#1b1410" stroke-width="1.8"/><ellipse cx="19" cy="12" rx="2.6" ry="4" fill="#e9c08a" stroke="#1b1410" stroke-width="1.8"/><path d="M6 10.5h7M8 13.5h8" stroke="#8a5a2c" stroke-width="1.4"/>`,
  stone: `<path d="M4 17l2.5-7 5-3.5 6 2 3 7-3.5 3.5H7z" fill="#bdb6aa" stroke="#1b1410" stroke-width="1.8" stroke-linejoin="round"/><path d="M11.5 6.5l1 6 5.5 3.5M12.5 12.5L6.5 10" fill="none" stroke="#8f887e" stroke-width="1.3"/>`,
  hay: `<path d="M4 19l2-9h12l2 9z" fill="#ecc24a" stroke="#1b1410" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 10l1-4M11 10l.5-5M15 10l-.5-4.5M18 10l-2-3.5" stroke="#b8901f" stroke-width="1.6" stroke-linecap="round"/><path d="M5 14.5h14" stroke="#b8901f" stroke-width="1.4"/>`,
  wj1: `<ellipse cx="9" cy="16" rx="3.6" ry="3"/><circle cx="4.5" cy="11" r="1.7"/><circle cx="8" cy="8.3" r="1.7"/><circle cx="11.6" cy="8.6" r="1.7"/><circle cx="14" cy="11.6" r="1.6"/><path d="M15 4.5q3 1 2.5 4M18 3q4 2 3 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  wj2: `<path d="M12 2.5v12" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/><circle cx="12" cy="20" r="2.5"/>`,
  wj3: `<path d="M1.5 12.5q4.5-5 9 0q-4.5 5-9 0zM13.5 12.5q4.5-5 9 0q-4.5 5-9 0z" fill="#fff" stroke="currentColor" stroke-width="1.8"/><circle cx="6.6" cy="12.5" r="1.9"/><circle cx="17.4" cy="12.5" r="1.9"/><path d="M2 7l7 2.5M22 7l-7 2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  wj4: `<path d="M7.5 2.5v12M16.5 2.5v12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="7.5" cy="20" r="2.3"/><circle cx="16.5" cy="20" r="2.3"/>`,
  wj5: `<path d="M2 5h20v3l-2.5 5-2.5-5-2.5 5-2.5-5-2.5 5-2.5-5-2.5 5L2 8zM2 19h20v-1.5l-2.5-4-2.5 4-2.5-4-2.5 4-2.5-4-2.5 4-2.5-4L2 17.5z"/>`,
  wj6: `<text x="2" y="21" font-size="15" font-weight="900" font-family="Arial,sans-serif">Z</text><text x="13" y="12" font-size="10" font-weight="900" font-family="Arial,sans-serif">z</text>`,
  wj7: `<g transform="rotate(-40 12 12)"><rect x="5" y="10.2" width="14" height="3.6" rx="1"/><circle cx="5" cy="10" r="2.6"/><circle cx="5" cy="14" r="2.6"/><circle cx="19" cy="10" r="2.6"/><circle cx="19" cy="14" r="2.6"/></g>`,
  wj8: `<path d="M13 2.5a8.5 8.5 0 1 0 8.5 12.5A7 7 0 0 1 13 2.5z"/><path d="M3 6q1.5-2 3 0M2 10q2.5-3 5 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  wj9: `<path d="M8 2.5c3 5 4.5 7.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2.5 1.5-5 4.5-10zM17.5 9c2 3 3.2 4.6 3.2 6.3a3.2 3.2 0 0 1-6.4 0c0-1.7 1.2-3.3 3.2-6.3z"/>`,
  wj10: `<path d="M1.5 12q10.5-11 21 0q-10.5 11-21 0z" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.8"/>`
});
const wbPool = [];
function drawBadges() {
  const box = $('wbx'),
    W = innerWidth,
    Hh = innerHeight;
  let used = 0;
  camN.copy(camera.position).normalize();
  const words = slowmo || positionDeVue.d < 16.5;
  for (const w of loups) {
    const j = WJOB[w.job || 0];
    const q = w.vp || w.p;
    if (!j || q.dot(camN) < 0.2) continue;
    pv.copy(q)
      .multiplyScalar(R * (1 + Math.max(Planete.altitude(q), 0)) + 0.5)
      .project(camera);
    if (pv.z > 1) continue;
    const x = ((pv.x + 1) / 2) * W,
      y = ((1 - pv.y) / 2) * Hh;
    if (x < -20 || x > W + 20 || y < -20 || y > Hh + 20) continue;
    let el = wbPool[used];
    if (!el) {
      el = document.createElement('div');
      box.appendChild(el);
      wbPool.push(el);
    }
    const sel = w === choisi,
      txt = `<i>${svg(j.i)}</i>${words || sel ? `<span>${j.l}</span>` : ''}`;
    if (el._t !== txt) {
      el.innerHTML = txt;
      el._t = txt;
    }
    const c = 'wb ' + j.c + (sel ? ' sel' : '');
    if (el.className !== c) el.className = c;
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,calc(-100% - 10px))`;
    el.style.display = '';
    used++;
  }
  for (let i = used; i < wbPool.length; i++) wbPool[i].style.display = 'none';
}
ICO.pig = `<ellipse cx="12" cy="13" rx="8" ry="7" fill="#f6b3c1" ${SK}/><path d="M6 8 4 3l5 3M18 8l2-5-5 3" fill="#f6b3c1" ${SK}/><ellipse cx="12" cy="15" rx="3.4" ry="2.4" fill="#f08aa0" ${SK}/><circle cx="10.8" cy="15" r=".7" fill="#1a1410"/><circle cx="13.2" cy="15" r=".7" fill="#1a1410"/><circle cx="9" cy="10.5" r=".9" fill="#1a1410"/><circle cx="15" cy="10.5" r=".9" fill="#1a1410"/>`;
ICO.fire = `<path d="M12 22c-4.5 0-7-3-7-6.5 0-4 3.5-6 4-10 2.5 2 3 4 3 5.5 1-1 1.5-2.5 1.5-4 3 2.5 5.5 5.5 5.5 9 0 3.5-2.5 6-7 6z" fill="#ff8a2c" ${SK}/><path d="M12 22c-2 0-3.2-1.3-3.2-3 0-2 1.7-3 2.2-5 1.5 1.5 4.2 2.8 4.2 5 0 1.7-1.2 3-3.2 3z" fill="#ffd23f" ${SK}/>`;
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const stripCache = new Map();
function strip(st, a, v, wolf) {
  const big = v != null && Math.abs(v) > 1.2,
    key = `${wolf ? 1 : 0}|${st}|${a}|${v == null ? 2 : v >= 0 ? 1 : 0}|${big ? 1 : 0}`;
  let h = stripCache.get(key);
  if (h) return h;
  const night = st & 4,
    ic = [];
  if (st & 1) ic.push(wolf ? 'bone' : 'bowl');
  if (st & 2) ic.push(wolf ? 'sheep' : 'wolf');
  const inner =
    ic.length === 0
      ? ICO[night ? 'moon' : 'sun']
      : ic.length === 1
        ? ICO[ic[0]]
        : `<g transform="translate(-1 -1) scale(.62)">${ICO[ic[0]]}</g><g transform="translate(10 10) scale(.6)">${ICO[ic[1]]}</g>`;
  const vd = `<i class="vd">${svg(v == null ? 'ask' : v >= 0 ? 'heart' : 'storm')}</i>`;
  h = `<span class="strip"><i class="pn${night ? ' nt' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg></i><i class="pn ac">${svg((wolf ? WACT : SACT)[a])}</i><span class="ar">=</span>${vd}${big ? vd : ''}</span>`;
  stripCache.set(key, h);
  return h;
}
$('legendStrip').innerHTML = `<span class="tb">${strip(4, 2, 1, false)}</span>`;
