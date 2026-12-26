/* ---------- Interface ---------- */
const keyLbl = i => (i < 9 ? i + 1 : i === 9 ? 0 : '-');
const visTools = () => TOOLS.filter(t => !allowed || allowed.includes(t.id));
function setAllowed(list) {
  allowed = list;
  renderTools();
  if (!visTools().some(t => t.id === outil)) setTool('look');
}
const GRP = { div: ['Divin', 'sur les esprits'], nat: ['Nature', 'sur le monde'] };
function toolBtn(t, i) {
  const qc = t.c ? gestCost(t, t.quick || t.r) : 0;
  return `<button data-t="${t.id}" aria-pressed="${t.id === outil}" aria-keyshortcuts="${keyLbl(i)}" aria-label="${esc(`${t.n}${t.g ? ' (' + GRP[t.g][0].toLowerCase() + ')' : ''}, ${t.c ? qc + ' foi' : 'gratuit'}, touche ${keyLbl(i)}. ${t.h}`)}"><span class="ti">${svg('t_' + t.id)}</span><b>${t.n}</b>${t.c ? `<span class="cost" aria-hidden="true">${qc}</span>` : ''}<kbd aria-hidden="true">${keyLbl(i)}</kbd></button>`;
}
let toolCat = 'div';
function renderTools() {
  $('tools').innerHTML = visTools().map(toolBtn).join('');
}
renderTools();
document.body.classList.add('tlook');
function setHint(id = outil) {
  const t = TOOLS.find(x => x.id === id);
  $('hint').innerHTML =
    `<b>${t.n}</b> — ${esc(t.h)}${t.c ? ` <span class="hc${foi < t.c ? ' no' : ''}">${t.c} foi${foi < t.c ? ' : pas assez' : ''}</span>` : ''}${kbdMode && id === outil ? ' <span class="hc">· Entrée sous le viseur</span>' : ''}`;
}
function setTool(id, quiet) {
  if (allowed && !allowed.includes(id)) return;
  if (!quiet && id !== outil) {
    const tt = TOOLS.find(x => x.id === id);
    uiSnd(tt && tt.g ? tt.g : 'look', TOOLS.indexOf(tt) % 5);
  }
  outil = id;
  document.body.classList.toggle('tlook', id === 'look');
  {
    const t = TOOLS.find(x => x.id === id);
    if (t && t.g && t.g !== toolCat) {
      toolCat = t.g;
      renderTools();
      uiTick.dh = 0;
    }
  }
  for (const b of $('tools').querySelectorAll('button[data-t]')) b.setAttribute('aria-pressed', b.dataset.t === id);
  setHint();
  canvas.classList.toggle('tool', id !== 'look');
}
$('tools').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.cat) {
    if (toolCat !== b.dataset.cat) uiSnd('cat');
    toolCat = b.dataset.cat;
    renderTools();
    setHint();
    return;
  }
  setTool(b.dataset.t);
});
$('tools').addEventListener('mouseover', e => {
  const b = e.target.closest('button');
  if (b && b.dataset.t) setHint(b.dataset.t);
});
$('tools').addEventListener('focusin', e => {
  const b = e.target.closest('button');
  if (b && b.dataset.t) setHint(b.dataset.t);
});
$('tools').addEventListener('mouseleave', () => setHint());
$('tools').addEventListener('focusout', () => setHint());
function setSlow(on) {
  if (on && foi < 3) {
    ecrireAuJournal('Pas assez de foi pour le ralenti.');
    $('faith').classList.remove('low');
    void $('faith').offsetWidth;
    $('faith').classList.add('low');
    return;
  }
  if (on === slowmo) return;
  slowmo = on;
  document.body.classList.toggle('slow', on);
  $('slowBtn').setAttribute('aria-pressed', on);
  applySnd();
  if (sortieAudio && sndMode < 2 && sortieAudio.ctx.state === 'running') {
    const t0 = sortieAudio.ctx.currentTime;
    tone('sine', on ? 900 : 180, on ? 160 : 900, t0, 0.45, 0.35, null, { a: 0.02 });
    hiss(t0, 0.4, 0.25, 'bandpass', on ? 2000 : 500, null, { f1: on ? 400 : 2500, q: 2 });
  }
  applySnd();
  announce(on ? 'Ralenti divin activé' : 'Ralenti divin désactivé');
}
$('slowBtn').addEventListener('click', () => setSlow(!slowmo));
let helpFrom = null;
function openHelp(on) {
  $('help').hidden = !on;
  if (on) {
    helpFrom = document.activeElement;
    $('helpLegend').innerHTML =
      `<span><span class="tb">${strip(4, 2, 1, false)}</span> la nuit, nager : bien</span><span><span class="tb">${strip(2, 4, -2, false)}</span> face au loup, fuir : très mal</span><span><span class="tb now">${strip(0, 7, null, false)}</span> ralenti : ce qu'une bénédiction renforcerait</span><span><span class="tb up">${strip(1, 1, 1, false)}</span> croyance qui se renforce</span><span><span class="tb w">${strip(3, 1, 1, true)}</span> pensée d'un loup</span>`;
    $('wolfLegend').innerHTML = WJOB.filter(Boolean)
      .map(j => `<span><span class="wb ${j.c}"><i>${svg(j.i)}</i></span>${j.l}</span>`)
      .join('');
    $('helpClose').focus();
  } else if (helpFrom) helpFrom.focus();
}
$('helpBtn').addEventListener('click', () => openHelp(true));
$('tuneOpen').addEventListener('click', () => {
  openHelp(false);
  toggleTune();
});
$('helpClose').addEventListener('click', () => openHelp(false));
$('help').addEventListener('click', e => {
  if (e.target.id === 'help') openHelp(false);
});
let colCycle = 0;
function setSpeed(s) {
  if (!commence) return;
  enPause = s === 0;
  if (s) speed = s;
  for (const b of $('speed').children) b.setAttribute('aria-pressed', +b.dataset.s === (enPause ? 0 : speed));
}
$('speed').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) setSpeed(+b.dataset.s);
});
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('help').hidden) {
    if (e.key === 'Escape' || e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      openHelp(false);
    }
    return;
  }
  if (e.key === 'F2') {
    e.preventDefault();
    toggleTune();
    return;
  }
  if (!$('end').hidden) return;
  if (!$('intro').hidden) {
    if (e.key === 'Escape' && commence) resumeMenu();
    return;
  }
  const k = e.key,
    n = +k,
    onBtn = e.target.closest('button');
  const vt = visTools(),
    cd = e.code || '',
    nk = /^(Digit|Numpad)[0-9]$/.test(cd) ? +cd.slice(-1) || 10 : cd === 'Minus' || cd === 'NumpadSubtract' ? 11 : k === '0' ? 10 : n;
  if (nk >= 1 && nk <= vt.length && !e.ctrlKey && !e.metaKey) setTool(vt[nk - 1].id);
  else if (k === ' ' && !onBtn) {
    e.preventDefault();
    setSpeed(enPause ? speed : 0);
  } else if (k === 'Escape') {
    if (!$('tree').hidden) $('tree').hidden = true;
    else if (outil !== 'look') setTool('look');
    else {
      choisi = null;
      follow = false;
      uiTick();
    }
  } else if (k === 'r' || k === 'R') setSlow(!slowmo);
  else if (k === 'h' || k === 'H' || k === '?') openHelp(true);
  else if (k === 'b' || k === 'B') toggleMap(!carteDesReperes.on);
  else if (k === 'j' || k === 'J') toggleJrn($('jrn').hidden);
  else if (k === 'k' || k === 'K') toggleAch($('achP').hidden);
  else if (k === 'v' || k === 'V') {
    const t = $('tree');
    t.hidden = !t.hidden;
    if (!t.hidden) renderTree();
  } else if (k === 'c' || k === 'C') {
    follow = false;
    colCycle = (colCycle + 1) % colonies.length;
    Regard.viser(colonies[colCycle].p);
    announce(`Vue sur ${colonies[colCycle].name}`);
  } else if (k.startsWith('Arrow')) {
    e.preventDefault();
    if (!kbdMode) setKbd(true);
    const st = (0.07 * positionDeVue.d) / 26;
    positionDeVue.tth = null;
    follow = false;
    if (k === 'ArrowLeft') camRot(st, 0);
    else if (k === 'ArrowRight') camRot(-st, 0);
    else if (k === 'ArrowUp') camRot(0, st);
    else camRot(0, -st);
  } else if (k === '+' || k === '=') confortDeVue.rapprocher(0.9);
  else if (k === '-' || k === '_') confortDeVue.rapprocher(1.1);
  else if (k === 'Enter' && !onBtn && commence) {
    e.preventDefault();
    if (!kbdMode) setKbd(true);
    act(pickDir(innerWidth / 2, innerHeight / 2));
  }
});
$('cols').addEventListener('pointerdown', e => {
  const tb = e.target.closest('[data-tool]');
  if (!tb) return;
  e.preventDefault();
  setTool(tb.dataset.tool);
  follow = false;
  const ci = tb.dataset.c;
  Regard.viser(ci === 'w' ? (loups.find(w => !w.gone && tameable(w)) || tanieres[0] || colonies[0]).p : colonies[+ci].p);
  positionDeVue.d = Math.min(positionDeVue.d, 22);
});
$('cols').addEventListener('click', e => {
  if (e.target.closest('[data-tool]')) return;
  const b = e.target.closest('[data-c]');
  if (b) {
    follow = false;
    const k = b.dataset.c;
    Regard.viser(k === 'w' ? (tanieres[0] || colonies[0]).p : k === 'p' ? (cochons.find(p => p.alive) || cochons[0]).p : colonies[+k].p);
  }
});
$('insp').addEventListener('click', e => {
  const bi = e.target.closest('[data-bi]');
  if (bi) {
    const [k, i] = bi.dataset.bi.split(':');
    toggleMap(true, { i: +i, wolf: k === 'w' });
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'fol') follow = !follow;
  if (b.id === 'cls') {
    choisi = null;
    follow = false;
  }
  uiTick();
});
$('treeBtn').addEventListener('click', () => {
  $('tree').hidden = false;
  renderTree();
});
const toggleJrn = on => {
  $('jrn').hidden = !on;
  if (on) renderJrn();
};
$('jrnBtn').addEventListener('click', () => toggleJrn($('jrn').hidden));
$('achBtn').addEventListener('click', () => toggleAch($('achP').hidden));
$('achClose').addEventListener('click', () => toggleAch(false));
$('jrnClose').addEventListener('click', () => toggleJrn(false));
$('jrnList').addEventListener('click', e => {
  const b = e.target.closest('[data-j]');
  if (!b) return;
  const l = logs[+b.dataset.j];
  if (l && l.p) {
    follow = false;
    Regard.viser(l.ent && !Animal.estMort(l.ent) ? l.ent.p : l.p);
    positionDeVue.d = Math.min(positionDeVue.d, 20);
  }
});
$('treeClose').addEventListener('click', () => {
  $('tree').hidden = true;
});
$('tree').addEventListener('click', e => {
  if (e.target.id === 'tree') $('tree').hidden = true;
  const b = e.target.closest('[data-tab]');
  if (b) {
    treeTab = +b.dataset.tab;
    renderTree();
  }
});
function ecrireAuJournal(txt, c, at) {
  const now = performance.now();
  if (logs[0] && logs[0].txt === txt && now - logs[0].t < 3000) return;
  const L = { txt, c, t: now, T, day: Math.floor(T / DAY) + 1 };
  L.ent = at && at.p ? at : at ? null : logAnchor(txt);
  L.p = at && !at.p ? at.clone() : L.ent ? L.ent.p.clone() : c && c.p ? c.p.clone() : logPlace(txt);
  logs.unshift(L);
  logs = logs.slice(0, 40);
  newsAdd(L);
  if (!$('jrn').hidden) renderJrn();
}
const nameEnd = (t, i) => {
  const ch = t[i];
  return !ch || !/[0-9A-Za-zÀ-ÿ’'-]/.test(ch);
};
function logAnchor(txt) {
  let best = null,
    bl = 0;
  for (const L of [moutons, loups, chiens, cochons, corbeaux, castors, lapins])
    for (const e of L) {
      const n = e.name;
      if (!n || n.length <= bl || Animal.estMort(e) || e.dead) continue;
      const i = txt.indexOf(n);
      if (i >= 0 && nameEnd(txt, i + n.length) && (i === 0 || nameEnd(txt, i - 1))) {
        best = e;
        bl = n.length;
      }
    }
  return best;
}
function logPlace(txt) {
  for (const c of colonies) if (txt.includes(c.name)) return c.p.clone();
  for (const d of tanieres) if (d.name && txt.includes(d.name)) return d.p.clone();
  if (/cochon|Mère-Grand/i.test(txt) && petitsCochons.camp) return petitsCochons.camp.clone();
  if (/castor|barrage|étang/i.test(txt) && lesBarrages.site) return lesBarrages.site.clone();
  if (/oasis|désert/i.test(txt) && biomes.des) return biomes.des.p.clone();
  return null;
}
let news = [];
const _nq = new V3();
const NEWS0 =
  /prie :|tradition à|commence :|achève :|échange d|n'a plus de place|n’a plus de place|sort de la tanière|part vendre|pleure|évolue sur|meurt : vieillesse|^Naissance de|donne du|offre du|reçoit|Foudre :|Bénédiction :/;
const NEWS2 =
  /famine|attaque de loup|dévoré|doute de vous|Grand Loup|feu|incendie|s’enfuient|fugue|FIN HEUREUSE|Fin heureuse|horde|Mère-Grand|crue|déluge|sécheresse|peste|meurt de froid|gèle/i;
const newsLvl = L =>
  NEWS0.test(L.txt) ? 0 : NEWS2.test(L.txt) || (L.txt.length > 80 && /Bénissez|Punissez|bénissez|punissez/.test(L.txt)) ? 2 : 1;
function newsAdd(L) {
  const lv = newsLvl(L);
  if (!lv) return;
  camN.copy(camera.position).normalize();
  if (L.p && L.p.dot(camN) < 0.2) {
    if (lv < 2) return;
    L = Object.assign({}, L, { p: null, ent: null });
  }
  {
    const live = news.filter(n => n.t < n.dur - 0.4);
    if (live.length >= 4) {
      const low = live.find(n => n.lv < 2) || live[0];
      low.t = Math.max(low.t, low.dur - 0.4);
    }
  }
  const el = document.createElement('div');
  el.className = 'news';
  el.setAttribute('aria-hidden', 'true');
  const tx = L.txt.length > 90 && lv < 2 ? L.txt.slice(0, 86).replace(/\s+\S*$/, '') + '…' : L.txt;
  el.innerHTML = `${L.c && L.c.ui ? `<i class="dot" style="background:${L.c.ui}"></i>` : ''}${esc(tx)}`;
  if (lv === 2) el.classList.add('hot');
  const dur = clamp(3.2 + L.txt.length / 28, 4, 8),
    o = { L, el, t: 0, dur, k: 0, lv };
  // max 2 bulles par endroit : la plus vieille s'efface
  const near = news.filter(n => n.L.p && L.p && n.L.p.dot(L.p) > Math.cos(0.12) && n.t < n.dur - 0.4);
  if (near.length >= 2) near[0].t = Math.max(near[0].t, near[0].dur - 0.4);
  (L.p ? fxEl : $('ticker')).appendChild(el);
  news.push(o);
  if (!L.p) {
    const tk = news.filter(n => !n.L.p && n.t < n.dur - 0.4);
    if (tk.length > 2) tk[0].t = tk[0].dur - 0.4;
  }
}
function updNews(rdt, W, Hh) {
  camN.copy(camera.position).normalize();
  const stackAt = [];
  for (let i = news.length - 1; i >= 0; i--) {
    const o = news[i];
    o.t += rdt;
    const el = o.el,
      fade = o.t > o.dur - 0.4 ? Math.max(0, (o.dur - o.t) / 0.4) : Math.min(1, o.t / 0.2);
    if (o.L.ent && !Animal.estMort(o.L.ent) && !o.L.ent.dead) o.L.p.copy(o.L.ent.p);
    if (!o.L.p) {
      el.style.opacity = fade;
      continue;
    }
    const vis = o.L.p.dot(camN),
      q =
        vis < 0.25
          ? _nq
              .copy(o.L.p)
              .addScaledVector(camN, 0.25 - vis)
              .normalize()
          : o.L.p;
    pv.copy(q)
      .multiplyScalar(R * (1 + Math.max(Planete.altitude(q), 0)) + (o.L.ent ? 0.35 : 1.0))
      .project(camera);
    let x = ((pv.x + 1) / 2) * W,
      y = ((1 - pv.y) / 2) * Hh;
    let k = 0;
    for (const p2 of stackAt) if (Math.abs(p2[0] - x) < 120 && Math.abs(p2[1] - y) < 34) k++;
    stackAt.push([x, y]);
    y -= k * 40;
    const off = vis < 0.25 || x < 110 || x > W - 300 || y < 110 || y > Hh - 130;
    if (off) {
      x = clamp(x, 110, W - 300);
      y = clamp(y, 110, Hh - 130);
    }
    el.classList.toggle('off', off);
    el.style.opacity = fade * (off ? 0.85 : 1);
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,calc(-100% - 10px))${o.t < 0.2 ? ` scale(${(0.7 + o.t * 1.5).toFixed(2)})` : ''}`;
  }
  news = news.filter(o => {
    if (o.t >= o.dur) {
      o.el.remove();
      return false;
    }
    return true;
  });
}
function renderJrn() {
  $('jrnList').innerHTML = logs.length
    ? logs
        .map(
          (l, i) =>
            `<li><button data-j="${i}"${l.p ? '' : ' disabled'} title="${l.p ? 'Y aller' : ''}">${l.c && l.c.ui ? `<i class="dot" style="background:${l.c.ui}"></i>` : ''}<span>${esc(l.txt)}</span><small>j${l.day}</small></button></li>`
        )
        .join('')
    : '<li class="sub">Rien pour l’instant.</li>';
}
function renderLog() {
  /* le journal du jeu est fermé */
}
const resTxt = c => RES.map(r => `${r} <b>${Math.floor(c.res[r])}</b>`).join(' · ');
function rolesTxt(ci) {
  const n = {};
  for (const s of moutons)
    if (s.col === ci) {
      const r = roleOf(s);
      if (r) n[r] = (n[r] || 0) + 1;
    }
  return Object.entries(n)
    .map(([r, k]) => plural(k, r))
    .join(', ');
}
function uiTick() {
  {
    const dh = $('dock').offsetHeight;
    if (dh && dh !== uiTick.dh) {
      uiTick.dh = dh;
      document.documentElement.style.setProperty('--dock', dh + 'px');
    }
  }
  $('manaBar').style.width = foi + '%';
  $('manaTxt').textContent = Math.floor(foi);
  for (const b of $('tools').querySelectorAll('button[data-t]')) {
    const t = TOOLS.find(x => x.id === b.dataset.t);
    b.classList.toggle('poor', foi < t.c);
  }
  if (!$('tools').matches(':hover') && !$('tools').contains(document.activeElement)) setHint();
  {
    const vp = pickDir(innerWidth / 2, innerHeight / 2) || camN.copy(camera.position).normalize().clone(),
      nt = Horloge.faitNuit(vp),
      left = flipIn(vp),
      len = nt ? nightLen(vp) : DAY - nightLen(vp);
    const h = `<span class="dn${nt ? ' nt' : ''}" title="Jour ${Math.floor(T / DAY) + 1} · ${nt ? `Nuit ici : l’aube dans ${fmtT(left)}. Loups plus rapides, moutons à la bergerie` : `Jour ici : la nuit dans ${fmtT(left)}`}">${svg(nt ? 'moon' : 'sun')}${fmtT(left)}<i><u style="width:${Math.round(clamp(1 - left / Math.max(1, len), 0, 1) * 100)}%"></u></i></span><span class="sz s${ecosysteme.si}" title="${esc(SEAS_TXT[ecosysteme.si] + ' · an ' + ecosysteme.year)}">${svg('s' + ecosysteme.si)}${SEAS[ecosysteme.si]}</span><span class="pop"><span title="Moutons">${svg('sheep')}${moutons.length}</span><span title="Loups">${svg('wolf')}${loups.length}</span>${chiens.length ? `<span title="Chiens de berger">${svg('paw')}${chiens.length}</span>` : ''}<span title="Lapins">🐇${lapins.length}</span></span>`;
    const h2 = h + natHtml(),
      ck = $('clock');
    if (ck._h !== h2) {
      ck.innerHTML = h2;
      ck._h = h2;
    }
  }
  const colHtml = colonies.map((c, ci) => colCard(c, ci)).join('');
  const tm = loups.filter(w => !w.gone && tameable(w)).length,
    wn = loups.filter(w => !w.gone).length;
  const wolfHtml = `<div class="col panel wolves${tm ? '' : ' calm'}" data-c="w" role="group" aria-label="Les loups"><span class="nm"><i class="dot" style="background:#8a8f98"></i>Les loups</span>
    <span class="kp"><span class="k" title="Loups">${svg('wolf')}<b>${wn}</b></span><span class="k" title="Tanières">${svg('cave')}<b>${tanieres.length}</b></span>${chiens.filter(d => !d.gone).length ? `<span class="k" title="Chiens de berger">${svg('paw')}<b>${chiens.filter(d => !d.gone).length}</b></span>` : ''}</span>
    ${wn || rival.foi ? `<span class="gg"><span class="g" style="grid-column:1/3" title="Foi du Grand Loup : quand elle est pleine, il bénit ses loups">${svg('wolf')}<span style="font-size:12px;white-space:nowrap">Grand Loup</span><i class="bar"><u style="width:${Math.round(rival.foi)}%;background:#e8432e"></u></i></span></span>` : ''}
    ${tm ? todoHtml({ cls: 'goal', ic: 'heart', t: `${tm} loup${tm > 1 ? 's' : ''} apprivoisable${tm > 1 ? 's' : ''} !`, sub: 'Il est calme près du troupeau : bénissez-le pour en faire un chien de berger.', tools: ['bless'] }, 'w') : ''}</div>`;
  {
    const h = colHtml + wolfHtml + pigHtml(),
      ce = $('cols');
    if (ce._h !== h) {
      ce.innerHTML = h;
      ce._h = h;
    }
    setHTML($('colChips'), petitsCochons.enHtml());
  }
  const el = $('insp');
  $('side').classList.toggle('sel', !!choisi);
  if (!$('tree').hidden && Math.random() < 0.5) renderTree();
  if (!choisi) {
    el.hidden = true;
    return;
  }
  if (Animal.estMort(choisi) || choisi.dead || choisi.in) {
    choisi = null;
    follow = false;
    el.hidden = true;
    return;
  }
  if (choisi.kind || choisi.house) {
    el.hidden = false;
    setHTML(el, animalInsp(choisi));
    return;
  }
  if (choisi.dog) {
    el.hidden = false;
    setHTML(el, dogInsp(choisi));
    return;
  }
  const s = choisi,
    wolf = !!s.wolf,
    na = s.na;
  el.hidden = false;
  const acts = wolf ? WACTS : ACTS,
    ctx = wolf ? wctxTxt : ctxTxt;
  const bel = [...s.Q]
    .map((v, i) => [i, v])
    .filter(x => Math.abs(x[1]) > 0.05)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 6);
  const mem = s.mem
    .map(m => ({ m, k: m.w * Math.exp(-(T - m.t) / 4) }))
    .filter(x => T - x.m.t < 12)
    .sort((a, b) => b.k - a.k)
    .slice(0, 6);
  const mk = mem.length ? mem[0].k : 1,
    verbs = wolf ? WACTS : VERB;
  const memTxt = m =>
    m.pro
      ? `Écouté le prophète ${m.who} ${verbs[m.a]}`
      : m.ev === 'naissance'
        ? `Naissance de ${m.who} à la bergerie`
        : m.ev === 'festin'
          ? `Vu ${m.who} dévorer un mouton en train de ${verbs[m.a]}`
          : m.ev === 'repoussé'
            ? `Vu ${m.who} se faire repousser en train de ${verbs[m.a]}`
            : m.ev
              ? `Vu ${m.who} mourir (${CAUSE[m.ev]}) en train de ${verbs[m.a]}`
              : m.self
                ? `Moi : ${verbs[m.a]}`
                : `Vu ${m.who} ${verbs[m.a]}`;
  const meter = (l, cls, v) =>
    `<div class="meter"><span>${l}</span><div class="bar ${cls}"><i style="width:${clamp(v, 0, 1) * 100}%"></i></div></div>`;
  const owner = wolf ? { name: `Tanière ${tanieres[s.den].name}`, ui: '#8a8f98' } : colonies[s.col];
  const role = wolf ? null : roleOf(s);
  const skills = wolf
    ? ''
    : [7, 8, 9, 10, 11]
        .filter(a => s.sk[a] > 0.05)
        .map(a => `<span class="chip">${SHORT[a]} ${s.sk[a].toFixed(1).replace('.', ',')}</span>`)
        .join('');
  const jb = wolf ? WJOB[s.job || 0] : null,
    doing = wolf
      ? jb
        ? `<span class="wb ${jb.c}" style="position:relative;transform:none"><i>${svg(jb.i)}</i></span>${jb.l}`
        : `${svg('paw')}${WACTS[s.act]}`
      : `<i class="pn ac">${svg(SACT[s.act])}</i>${NOW[s.act]}`;
  setHTML(
    el,
    `<h2>${esc(s.name)}</h2>
    <div class="doing">${doing}</div>${loveTxt(s)}${wolf ? '' : `<p class="sub gen">Génération ${s.gen || 1}${s.par ? ` · enfant de ${esc(s.par[0])} et ${esc(s.par[1])}` : ' · fondateur'}${s.blessed ? ' · <b>né béni</b>' : ''}</p>${trChips(s)}`}
    <p class="sub"><i class="dot" style="background:${owner.ui}"></i>${esc(owner.name)}${wolf ? '' : ` · ${Math.floor(s.age)} s`}${s.prophet ? ' · <b>prophète</b>' : ''} · <span class="now">${wolf ? (WJOB[s.job || 0] ? `<b>${WJOB[s.job].l}</b> · ` : '') + WACTS[s.act] : NOW[s.act]}</span> <span>${esc(ctx(wolf ? wstate(s) : stateOf(s)))}</span></p>
    ${wolf ? meter('Santé', 'hp', s.hp / 3) + meter('Satiété', 'hu', 1 - s.hunger / 2.6) + (s.tame ? meter('Apprivoisé', 'st', s.tame) : '') + `<p class="sub">${tameable(s) ? '<b>Il est calme près du troupeau : bénissez-le pour l’apprivoiser.</b>' : 'Bénissez-le quand il rôde près des moutons sans chasser, ou quand il est repu : il deviendra chien de berger.'}</p>` : meter('Santé', 'hp', s.hp / 2) + meter('Satiété', 'hu', 1 - s.hunger / 1.3) + (s.stam < 100 ? meter('Souffle', 'st', s.stam / 100) : '')}
    ${wolf ? '' : `<p class="sub">Métier : <b>${role || 'aucun'}</b>${s.carry ? ` · porte ${s.carry} ${s.cargo}` : ''}</p>${skills ? `<div class="chips">${skills}</div>` : ''}`}
    <h3>Croyances apprises <small style="font-weight:400;font-size:13px">(cliquez : voir sur la carte)</small></h3>
    ${
      bel.length
        ? bel
            .map(([i, v]) => {
              const w = Math.min(50, (Math.abs(v) / 2.5) * 50);
              return `<button class="bel" data-bi="${wolf ? 'w' : 's'}:${i}" title="Voir cette croyance sur la carte">${strip((i / na) | 0, i % na, v, wolf)}<span>${cap(ctx((i / na) | 0))}, ${acts[i % na]}</span><i class="b"><u class="${v < 0 ? 'n' : ''}" style="left:${v < 0 ? 50 - w : 50}%;width:${w}%"></u></i><b>${fmt(v)}</b></button>`;
            })
            .join('')
        : '<p class="empty">Pas encore d’opinion : tout est nouveau.</p>'
    }
    <h3>Un signal divin renforcerait maintenant</h3>
    ${mem.length ? `<p class="tip">${svg('t_bless')}Bénir maintenant : ${strip(mem[0].m.s, mem[0].m.a, 1, wolf)} · ${svg('t_bolt')}Foudre : ${strip(mem[0].m.s, mem[0].m.a, -1, wolf)}</p>` + mem.map(x => `<div class="mem${x.m.ev ? ' ev' : ''}">${strip(x.m.s, x.m.a, null, wolf)}<span>${esc(memTxt(x.m))}</span><i class="bar"><u style="width:${Math.round((x.k / mk) * 100)}%"></u></i></div>`).join('') : '<p class="empty">Aucun souvenir récent : attendez qu’il agisse.</p>'}
    <div class="row"><button id="fol" class="btn${follow ? ' on' : ''}">${follow ? 'Caméra liée' : 'Suivre'}</button><button id="cls" class="btn">Fermer</button></div>`
  );
}
const RESI = { bois: 'log', pierre: 'stone', laine: 'wool', foin: 'hay' };
const PR_TOOLS = {
  feu: ['bless'],
  faim: ['bless'],
  res: ['bless'],
  loup: ['bolt', 'bless'],
  garde: ['bless'],
  chantier: ['bless'],
  agneaux: ['bless'],
  nage: ['bless']
};
function colTodo(c, ci) {
  const night = Horloge.faitNuit(c.p);
  if (c.prayer) {
    const pr = c.prayer,
      v = Math.max(0, Math.min(pr.v, pr.n));
    return {
      cls: 'prr',
      ic: 'ask',
      t: `<b>Prière</b> « ${esc(pr.txt)} »`,
      sub: pr.hint,
      prog: v / pr.n,
      ptxt: `${v}/${pr.n}${PRAYERS[pr.k].unit}`,
      left: pr.left,
      tools: PR_TOOLS[pr.k] || ['bless']
    };
  }
  if (c.alertT > 0 || loups.some(w => !w.gone && w.p.dot(c.p) > Math.cos(0.3)))
    return {
      cls: 'danger',
      ic: 'wolf',
      t: '<b>Loup près du village !</b>',
      sub: 'Punissez-le, ou bénissez ceux qui le chargent : ils gagnent en Bélier.',
      tools: ['bolt', 'bless']
    };
  const sa = sated(c);
  if (sa < 0.55)
    return {
      cls: 'warn',
      ic: 'bowl',
      t: '<b>Le troupeau a faim</b>',
      sub: night
        ? 'La nuit, ils mangent le foin récolté : bénissez les faneurs demain.'
        : 'Bénissez ceux qui broutent, punissez ceux qui traînent loin des prés.',
      prog: sa,
      ptxt: `${Math.round(sa * 100)} % rassasiés`,
      tools: ['bless']
    };
  if (fires.length && fireNear(c.p, 0.4))
    return {
      cls: 'danger',
      ic: 'storm',
      t: '<b>Le feu approche !</b>',
      sub: 'Bénissez les flammes pour les éteindre. La pluie aussi les noie.',
      tools: ['bless']
    };
  if (c.cold)
    return {
      cls: 'warn',
      ic: 'log',
      t: '<b>On gèle !</b>',
      sub: "Plus de bois pour l'hiver : bénissez les bûcherons dès l'automne.",
      tools: ['bless']
    };
  if (ecosysteme.si >= 2 && c.res.bois < winterNeed(c) && c.pop)
    return {
      cls: 'warn',
      ic: 'log',
      t: `<b>${ecosysteme.si === 2 ? "L'hiver approche" : 'Hiver'} : bois de chauffage</b>`,
      sub: 'Chaque nuit d’hiver, la bergerie brûle du bois. Bénissez les bûcherons.',
      prog: c.res.bois / winterNeed(c),
      ptxt: `${Math.floor(c.res.bois)}/${winterNeed(c)}`,
      tools: ['bless']
    };
  if (!c.tech.has('agri') && c.tech.has('charpente') && !soils.some(o => o.p.dot(c.p) > Math.cos(0.45)))
    return {
      cls: 'goal',
      ic: 'wheat',
      t: '<b>Découvrir l’agriculture</b>',
      sub: 'Il faut une terre fertile près du village : punissez un bosquet voisin, la cendre deviendra du blé sauvage.',
      tools: ['bolt']
    };
  if (!c.tech.has('agri') && soils.some(o => o.p.dot(c.p) > Math.cos(0.45)))
    return {
      cls: 'goal',
      ic: 'wheat',
      t: '<b>Du blé sauvage pousse !</b>',
      sub: 'Bénissez les moutons qui le broutent : ils comprendront qu’on peut le cultiver.',
      prog: (c.wheatEat || 0) / 5,
      ptxt: `${Math.floor(c.wheatEat || 0)}/5`,
      tools: ['bless']
    };
  if (c.res.foin < 3)
    return {
      cls: 'warn',
      ic: 'hay',
      t: '<b>Râtelier presque vide</b>',
      sub: c.field ? 'Bénissez ceux qui font les foins au champ.' : 'Sans champ, le foin ne revient pas : découvrez l’agriculture.',
      tools: ['bless']
    };
  if (c.piety < 0.3)
    return {
      cls: 'warn',
      ic: 't_bless',
      t: '<b>La foi vacille</b>',
      sub: 'Bénissez-les quand ils font bien, exaucez leurs prières.',
      tools: ['bless']
    };
  if (c.era < 4) {
    const g = ERAS[c.era].g.find(g => {
      const [v, n] = goalVal(c, g);
      return v < n;
    });
    if (g) {
      const [v, n] = goalVal(c, g);
      return {
        cls: 'goal',
        ic: 'hut',
        t: `<b>Prochain cap :</b> ${esc(goalTxt(g, c))}`,
        sub: `Pour passer à l'ère suivante. ${g[0] === 'pop' ? 'Rassasiés et rentrés la nuit, ils font des agneaux.' : g[0] === 'nodes' || g[0] === 'doct' ? 'Bénissez les gestes de la voie que vous voulez renforcer, punissez les autres.' : 'Bénissez les bons gestes au bon moment.'}`,
        prog: v / n,
        ptxt: `${Math.min(v, n)}/${n}`,
        tools: ['bless']
      };
    }
  }
  return null;
}
function todoHtml(td, ci) {
  if (!td) return '';
  const vt = visTools().map(t => t.id),
    tools = td.tools.filter(id => vt.includes(id));
  return `<span class="todo ${td.cls}"><span class="th">${svg(td.ic)}<span>${td.t}</span>${td.left != null ? `<em class="${td.left < 15 ? 'late' : ''}">${Math.ceil(Math.max(0, td.left))} s</em>` : ''}</span>
    ${td.prog != null ? `<span class="pb"><i class="bar"><u style="width:${Math.round(clamp(td.prog, 0, 1) * 100)}%;background:${td.cls === 'warn' ? '#e8432e' : td.cls === 'goal' ? '#2f6fd8' : 'var(--gold)'}"></u></i>${td.ptxt}</span>` : ''}
    <small class="hi">${esc(td.sub)}</small>
    ${
      tools.length
        ? `<span class="tt">${tools
            .map(id => {
              const t = TOOLS.find(x => x.id === id);
              return `<button class="tch ${t.g}${foi < t.c ? ' poor' : ''}" data-tool="${id}" data-c="${ci}" title="Choisir ${t.n} et viser ${ci === 'w' ? 'les loups' : 'cette colonie'}">${svg('t_' + id)}${t.n}<span class="c">${t.c}</span></button>`;
            })
            .join('')}</span>`
        : ''
    }</span>`;
}
function colLine(c, ci) {
  const n = {};
  let tot = 0;
  for (const s of moutons)
    if (s.col === ci && s.tr) {
      tot++;
      for (const k of s.tr) n[k] = (n[k] || 0) + 1;
    }
  const top = Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  return top.length || (c.genMax || 1) > 1
    ? `<span class="lin" title="Lignée : génération la plus avancée et traits les plus répandus">Gén. ${c.genMax || 1}${top.map(([k, v]) => ` <span class="${TRAITS[k].good ? '' : 'bad'}" title="${esc(TRAITS[k].n + ' : ' + v + ' moutons')}">${TRAITS[k].i}${v}</span>`).join('')}</span>`
    : '';
}
function colCard(c, ci) {
  const night = Horloge.faitNuit(c.p),
    sa = sated(c),
    wn = loups.some(w => !w.gone && w.p.dot(c.p) > Math.cos(0.3)),
    dg = chiens.filter(d => !d.gone && d.col === ci);
  const tr = [...c.tr]
      .filter(i => !c.rites.has(i))
      .sort((a, b) => c.q[b] - c.q[a])
      .slice(0, 2),
    td = colTodo(c, ci);
  return `<div class="col panel${!td || td.cls === 'goal' ? ' calm' : ''}" data-c="${ci}" role="group" aria-label="${esc(c.name)}"><span class="nm"><i class="dot" style="background:${c.ui}"></i>${esc(c.name)}<em>${esc(eraName(c))}</em></span>
    <span class="kp"><span class="k" title="Moutons / places à la bergerie">${svg('sheep')}<b>${c.pop}</b><small>/${capOf(c)}</small></span><span class="k" title="${night ? 'Nuit : ils rentrent à la bergerie' : 'Jour : ils sortent travailler et brouter'}">${svg(night ? 'moon' : 'sun')}</span>${wn ? `<span class="k bad" title="Loup tout près">${svg('wolf')}</span>` : ''}${prophete && prophete.col === ci ? `<span class="k" title="Prophète : ${esc(prophete.name)}">${svg('t_prophet')}</span>` : ''}${dg.length ? `<span class="k" title="Chien${dg.length > 1 ? 's' : ''} de berger : ${esc(dg.map(d => d.name).join(', '))}">${svg('paw')}<b>${dg.length}</b></span>` : ''}</span>
    <span class="gg"><span class="g" title="Rassasiés : ${Math.round(sa * 100)} %">${svg('bowl')}<i class="bar"><u style="width:${Math.round(sa * 100)}%;background:${sa < 0.5 ? '#e8432e' : sa < 0.75 ? '#f0a030' : '#58b84a'}"></u></i></span><span class="g" title="Ferveur : ${Math.round(c.piety * 100)} %">${svg('t_bless')}<i class="bar"><u style="width:${Math.round(c.piety * 100)}%;background:var(--gold)"></u></i></span></span>
    <span class="wy">${WAYK.map(k => `<span class="w${c.doct === k ? ' d' : ''}" style="--wc:${WAYS[k].c}" title="${esc(`${WAYS[k].v} (${WAYS[k].adj}) : palier ${wayTier(c, k)}/4, ${Math.floor(c.way[k])} pts`)}">${svg(WAYS[k].ic)}<i class="bar"><u style="width:${Math.round(wayProg(c, k) * 100)}%"></u></i><b>${wayTier(c, k)}</b></span>`).join('')}</span>
    <span class="rs">${RES.map(r => `<span class="r${c.res[r] < 2 ? ' low' : ''}${c.res[r] >= capR(c, r) * 0.9 ? ' full' : ''}" title="${cap(r)} : ${Math.floor(c.res[r])} sur ${capR(c, r)} places">${svg(RESI[r])}<b>${Math.floor(c.res[r])}</b><small>/${capR(c, r)}</small></span>`).join('')}</span>
    ${todoHtml(td, ci)}
    ${colLine(c, ci)}
    ${c.site ? `<span class="bs" title="Chantier">${svg('hammer')}${BLD[c.site.t].n}<i class="bar"><u style="width:${Math.floor((c.site.prog / BLD[c.site.t].work) * 100)}%;background:#c08850"></u></i></span>` : ''}
    ${c.taboos.size ? `<span class="chips">${[...c.taboos].map(i => `<span class="tabou" title="${esc('Tabou : ' + riteTxt(i))}">Tabou ${strip((i / NA) | 0, i % NA, -1, false)}<span class="sr">${esc(riteTxt(i))}</span></span>`).join('')}</span>` : ''}
    ${c.rites.size ? `<span class="chips">${[...c.rites.keys()].map(i => `<span class="rite" title="${esc('Rite : ' + riteTxt(i))}">Rite ${strip((i / NA) | 0, i % NA, 1, false)}<span class="sr">${esc(riteTxt(i))}</span></span>`).join('')}</span>` : ''}
    ${tr.length ? `<span class="chips">${tr.map(i => `<span class="tag" title="Tradition">${strip((i / NA) | 0, i % NA, 1, false)}</span>`).join('')}</span>` : ''}</div>`;
}
function setHTML(el, h) {
  if (el._h !== h) {
    el.innerHTML = h;
    el._h = h;
  }
}
function dogInsp(d) {
  const c = colonies[d.col],
    meter = (l, cls, v) =>
      `<div class="meter"><span>${l}</span><div class="bar ${cls}"><i style="width:${clamp(v, 0, 1) * 100}%"></i></div></div>`;
  return `<h2>${esc(d.name)}</h2>
    <p class="sub"><i class="dot" style="background:${c ? c.ui : '#999'}"></i>Chien de berger${c ? ' de ' + esc(c.name) : ''}${d.wolfName ? ` · autrefois le loup ${esc(d.wolfName)}` : ''} · <span class="now">${esc(d.state)}</span></p>
    ${meter('Santé', 'hp', d.hp / 3)}${meter('Fidélité', 'st', d.loyal)}
    <p class="sub">Il chasse les loups qui approchent et ramène à la bergerie les moutons égarés. La nuit, le Grand Loup tente de le rappeler : bénissez-le pour raffermir sa fidélité. La foudre le blesse et le trouble.</p>
    <div class="row"><button id="fol" class="btn${follow ? ' on' : ''}">${follow ? 'Caméra liée' : 'Suivre'}</button><button id="cls" class="btn">Fermer</button></div>`;
}
function renderTree() {
  $('tabs').innerHTML =
    colonies
      .map(
        (c, i) =>
          `<button data-tab="${i}" aria-pressed="${treeTab === i}"><i class="dot" style="background:${c.ui}"></i>${esc(c.name)}</button>`
      )
      .join('') + `<button data-tab="3" aria-pressed="${treeTab === 3}"><i class="dot" style="background:#8a8f98"></i>Loups</button>`;
  const pg = (v, n) => `<div class="prog"><i style="width:${clamp(v / n, 0, 1) * 100}%"></i></div>`;
  if (treeTab === 3) {
    $('treeBody').innerHTML = `<h3>Tanières</h3><div class="eras">${tanieres
      .map((d, di) => {
        const nx = DEN_AT[d.stage + 1];
        return `<div class="era cur"><h4>${esc(d.name)} · ${DEN_ST[d.stage]}</h4>
      <div class="goal"><span>Proies dévorées</span><span>${d.kills}${nx ? ' / ' + nx : ''}</span></div><div class="goal"><span>Réserve de viande</span><span>${Math.floor(d.food)}</span></div><div class="goal"><span>Loups</span><span>${loups.filter(w => w.den === di).length} / ${DEN_MAX[d.stage]}</span></div></div>`;
      })
      .join('')}</div>
      <h3>Savoirs des loups : débloqués quand une tanière grandit en dévorant des moutons</h3>
      <div class="techs">${WTECH.map(t => {
        const k = tanieres.some(d => d.stage >= t.st);
        return `<div class="tech ${k ? 'known' : 'lock'}"><b>${t.n}</b><p>${t.d}</p><p class="req">${k ? 'Découvert' : `Requiert le stade ${DEN_ST[t.st].toLowerCase()} (${DEN_AT[t.st]} proies)`}</p></div>`;
      }).join('')}${WPIG.map(t => {
        const k = tanieres.some(d => d.know && d.know.has(t.k)),
          pr = Math.max(0, ...tanieres.map(d => (d.pk && d.pk[t.k]) || 0));
        return `<div class="tech ${k ? 'known' : 'lock'}"><b>${t.n}</b><p>${t.d}</p><p class="req">${k ? 'Découvert' : `${t.how} : ${Math.min(99, Math.round((pr / WLEARN[t.k]) * 100))} %`}</p></div>`;
      }).join('')}</div>
      <p class="facts">Les loups apprennent comme les moutons : un festin renforce ce qu'ils viennent de faire, être repoussé ou foudroyé le punit. Une bénédiction près d'eux les récompense aussi.</p>`;
    return;
  }
  const c = colonies[treeTab];
  if (!c) return;
  const eras =
    ERAS.map(
      (e, i) =>
        `<div class="era ${i === c.era ? 'cur' : i < c.era ? 'done' : ''}"><h4>${i + 1}. ${esc(eraName(c, i))}${i < c.era ? ' ✓' : ''}</h4>${e.g
          .map(g => {
            const [v, n] = goalVal(c, g);
            return `<div class="goal${v >= n ? ' ok' : ''}"><span>${esc(goalTxt(g, c))}</span><span>${Math.min(v, n)}/${n}</span></div>`;
          })
          .join('')}</div>`
    ).join('') +
    `<div class="era ${c.era >= 4 ? 'done cur' : ''}"><h4>5. ${esc(eraName(c, 4))}${c.era >= 4 ? ' ✓' : ''}</h4><div class="goal"><span>But ultime</span><span>${c.era >= 4 ? '★' : '…'}</span></div></div>`;
  const ways = WAYK.map(k => {
    const W = WAYS[k],
      tier = wayTier(c, k),
      x = c.way[k];
    return `<div class="way${c.doct === k ? ' doct' : ''}" style="--wc:${W.c}"><h4>${svg(W.ic)}${W.v}<small>${W.adj}</small></h4><p class="wd">${esc(W.d)}</p>
      <div class="wbar"><u style="width:${Math.min(1, x / 55) * 100}%"></u>${WAY_AT.map(a => `<i style="left:${(a / 55) * 100}%"></i>`).join('')}</div><p class="wx">${Math.floor(x)} pts${tier < 4 ? ` · prochain palier à ${WAY_AT[tier]}` : ' · voie accomplie'}</p>
      ${TECHS.filter(t => t.way === k)
        .map(t => {
          const kn = c.tech.has(t.id),
            shut = t.doct && c.doct && c.doct !== k;
          return `<div class="tech ${kn ? 'known' : shut ? 'lock shut' : t.tier === tier ? 'avail' : 'lock'}"><b>${t.doct ? '★ ' : ''}${t.n}</b><p>${esc(t.d)}</p><p class="req">${kn ? 'Acquis' : shut ? `Fermé : ${esc(c.name)} a choisi la ${WAYS[c.doct].v}` : `À ${WAY_AT[t.tier]} pts`}</p></div>`;
        })
        .join('')}</div>`;
  }).join('');
  const blds =
    Object.entries(c.bld)
      .filter(([, v]) => v)
      .map(([k, v]) => `${v > 1 ? v + ' × ' : ''}${BLD[k].n}${k === 'palissade' ? ` (${Math.round(c.palHp)} %)` : ''}`)
      .join(', ') || 'Aucun';
  $('treeBody').innerHTML =
    `<h3>Les trois voies de ${esc(c.name)} : bénir y fait avancer, punir fait reculer</h3><div class="ways">${ways}</div>
    <p class="facts">Bénir un mouton qui <b>charge ou monte la garde</b> nourrit le Bélier ; qui <b>broute, nage, rentre ou fuit</b>, la Laine ; qui <b>coupe, fauche, bâtit ou commerce</b>, le Troupeau. Ce qu'ils font d'eux-mêmes compte un peu aussi. Punir fait reculer la voie du geste puni, jamais sous un palier acquis. Le 4e palier ★ est une <b>doctrine</b> : une seule par colonie, elle ferme les deux autres.</p>
    <h3>Découvertes : la pratique, pas la prière</h3><div class="techs">${TECHS.filter(t => t.disc)
      .map(t => {
        const k = c.tech.has(t.id),
          [v, n] = t.prog(c);
        return `<div class="tech ${k ? 'known' : 'avail'}"><b>${t.n}</b><p>${esc(t.d)}</p><p class="req">${k ? 'Découvert' : `${t.cond} : ${Math.min(v, n)}/${n}`}</p></div>`;
      })
      .join('')}</div>
    <h3>Ères de ${esc(c.name)}</h3><div class="eras">${eras}</div>
    <p class="facts"><span>Réserves : ${resTxt(c)}</span><span>Bâtiments : ${esc(blds)}</span><span>Stocks : ${RES.map(r => `${r} ${Math.floor(c.res[r])}/${capR(c, r)}`).join(' · ')}${ecosysteme.si >= 2 ? ` · bois pour l'hiver : ${Math.floor(c.res.bois)}/${winterNeed(c)}` : ''}</span><span>Métiers : ${esc(rolesTxt(treeTab) || 'aucun')}</span><span>Échanges : ${c.trades} · Loups repoussés : ${c.repel} · abattus : ${c.wk}</span></p>`;
}
