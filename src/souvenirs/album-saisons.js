/* ================= v228 : l'album des saisons =================
   Le même endroit, quatre fois par an, d'année en année. On fait glisser le doigt, et le temps passe. */
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>.alv{margin:4px auto 18px;width:100%;max-width:460px}.alv .im{position:relative;aspect-ratio:3/2;border-radius:12px;overflow:hidden;background:#dfe9f2}.alv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .45s}.alv img.on{opacity:1}.alv input[type=range]{display:block;width:100%;min-height:44px;margin:2px 0 0;accent-color:#2f6f9e;cursor:pointer}.alv .cap{font:italic calc(16px*var(--czt,1))/1.3 Fraunces,Georgia,serif;color:#3a4a5a;text-align:center}.alv .sai{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:6px}.alv .sai button{min-height:44px;border:0;border-radius:12px;background:#e6edf3;font-size:18px;cursor:pointer}.alv .sai button[aria-pressed=true]{background:#ffe9a8;box-shadow:0 0 0 2px #2a2a35}.alv .sai button:disabled{opacity:.35;cursor:default}@media (prefers-reduced-motion:reduce){.alv img{transition:none}}</style>'
);
const ALBS = ['🌸', '☀️', '🍂', '❄️'],
  ALBN = ['printemps', 'été', 'automne', 'hiver'],
  albS = (l, i) => (Number.isInteger(i.s) && i.s >= 0 && i.s < 4 ? i.s : (l.s ?? 0)),
  albOk = u => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u || '');
/* douze images par endroit : on garde la première et les dernières, et l'on éclaircit au milieu */
function albElague(l) {
  while (l.I.length > 12) {
    let b = 1,
      g = 1e9;
    for (let i = 1; i < l.I.length - 3; i++) {
      const m = l.I.filter(x => albS(l, x) === albS(l, l.I[i])).length,
        x = l.I[i + 1].a - l.I[i - 1].a - m * 0.6;
      if (x < g) {
        g = x;
        b = i;
      }
    }
    l.I.splice(b, 1);
  }
}
function albVue(l, n) {
  const I = l.I.filter(i => albOk(i.u));
  if (!I.length) return '';
  const d = I.length - 1,
    c = i => `${enTexteSur(ALBN[albS(l, i)])}, ${enOrdinal(+i.a)} année`;
  return `<div class="alv" data-n="${n}"><div class="im">${I.map((i, k) => `<img src="${i.u}" class="${k === d ? 'on' : ''}" data-s="${albS(l, i)}" data-c="${c(i)}" alt="${k === d ? 'Le même endroit, ' + c(i) : ''}">`).join('')}</div>${d ? `<input type="range" min="0" max="${d}" value="${d}" step="1" aria-label="Faire passer le temps" aria-valuetext="${c(I[d])}">` : ''}<div class="cap" aria-live="polite">${c(I[d])}</div>${d ? `<div class="sai" role="group" aria-label="Quelle saison"><button type="button" data-f="" aria-pressed="true" aria-label="Toutes les saisons">🌍</button>${ALBS.map((e, k) => `<button type="button" data-f="${k}" aria-pressed="false" aria-label="Seulement : ${ALBN[k]}" ${I.some(i => albS(l, i) === k) ? '' : 'disabled'}>${e}</button>`).join('')}</div>` : ''}</div>`;
}
function albMontre(v, k) {
  const f = v.dataset.f || '',
    L = [...v.querySelectorAll('img')],
    G = f === '' ? L : L.filter(i => i.dataset.s === f),
    r = v.querySelector('input');
  if (!G.length || !r) return;
  r.max = Math.max(0, G.length - 1);
  r.disabled = G.length < 2;
  const i = G[clamp(k ?? G.length - 1, 0, G.length - 1)];
  r.value = G.indexOf(i);
  for (const x of L) {
    x.classList.toggle('on', x === i);
    x.alt = x === i ? 'Le même endroit, ' + i.dataset.c : '';
  }
  v.querySelector('.cap').textContent = i.dataset.c;
  r.setAttribute('aria-valuetext', i.dataset.c);
}
document.addEventListener('input', e => {
  const v = e.target.closest && e.target.closest('.alv');
  if (v) {
    albMontre(v, +e.target.value);
    Carnet.remarquer('albtemps', contemplation.vc);
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.alv [data-f]');
  if (!b || b.disabled) return;
  const v = b.closest('.alv');
  v.dataset.f = b.dataset.f;
  for (const x of v.querySelectorAll('[data-f]')) x.setAttribute('aria-pressed', x === b);
  albMontre(v);
});
