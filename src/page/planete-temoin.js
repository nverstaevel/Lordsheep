/* Une adresse qui contient ?mesure montre la planète témoin : toujours la même, au même moment, pour comparer deux relevés.
   Ce que le visiteur a gardé n'est ni lu ni changé.
   Avec ?mesure=versions, le relevé se fait trois fois : cette version, la 1.0, puis cette version. Ce fichier sert aussi à la page 1.0. */
(() => {
  if (!/[?&#]mesure\b/.test(location.search + location.hash)) return;
  const DEPART = 20261231;
  let a = DEPART;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const { getItem, setItem } = Storage.prototype,
    aLui = k => String(k).startsWith('lordsheep.');
  Storage.prototype.getItem = function (k) {
    /* la planète tire sa graine juste après avoir cherché ses souvenirs : d'une version à l'autre, c'est donc la même */
    if (k === 'lordsheep.memoire') a = DEPART;
    return aLui(k) ? null : getItem.call(this, k);
  };
  Storage.prototype.setItem = function (k, v) {
    if (!aLui(k)) setItem.call(this, k, v);
  };

  if (!/[?&#]mesure=versions\b/.test(location.search + location.hash)) return;
  const CLE = 'mesure.versions',
    ancienne = /\/v1\.0\.html$/.test(location.pathname);
  let suite = [];
  try {
    const s = JSON.parse(sessionStorage.getItem(CLE));
    if (s && Date.now() - s.quand < 600000) suite = s.releves;
  } catch (e) {}
  if (suite.length !== 2 && !ancienne) suite = [];
  const garder = () => sessionStorage.setItem(CLE, JSON.stringify({ quand: Date.now(), releves: suite }));

  /* trois minutes sans toucher l'écran : on demande au téléphone de ne pas s'endormir */
  const veiller = () => navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {});
  veiller();
  document.addEventListener('visibilitychange', () => document.hidden || veiller());

  const montrer = () => {
    sessionStorage.removeItem(CLE);
    const vues = suite.map(s => [...s.matchAll(/^(.+?) : (\d+) i\/s,.*?calcul ([\d.]+) ms/gm)]),
      nom = s => s.match(/Lordsheep (v\d+)/)[1],
      texte = suite.join('\n\n');
    const f = document.createElement('div');
    f.id = 'veR';
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-label', 'Comparaison des versions');
    f.innerHTML =
      '<style>#veR{position:fixed;inset:0;z-index:99;overflow:auto;background:#fffdf6;color:#2a2a35;padding:20px 16px;font:16px/1.4 "Comic Neue",sans-serif}#veR>div{max-width:560px;margin:auto}#veR h3{margin:0 0 8px;font-size:21px}#veR table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}#veR th,#veR td{padding:8px 4px;border-bottom:1px solid #ddd8c6;text-align:right}#veR th:first-child,#veR td:first-child{text-align:left}#veR textarea{width:100%;box-sizing:border-box;margin:14px 0;font:13px/1.4 monospace}#veR button{min-height:48px;width:100%;border-radius:14px;border:1px solid #2a2a35;background:#2f7d4a;color:#fff;font:inherit;margin-bottom:10px}#veR button+button{background:#fff;color:#2a2a35}</style>' +
      '<div><h3>Images par seconde</h3><table><thead><tr><th>Vue</th>' +
      suite.map(s => `<th>${nom(s)}</th>`).join('') +
      '</tr></thead><tbody>' +
      vues[0].map((v, i) => `<tr><td>${v[1]}</td>${vues.map(L => `<td>${L[i] ? L[i][2] : '–'}</td>`).join('')}</tr>`).join('') +
      '</tbody></table><textarea readonly rows="6" aria-label="Le relevé complet"></textarea><button>Copier le relevé</button><button>Retrouver ma planète</button></div>';
    document.body.appendChild(f);
    const x = f.querySelector('textarea'),
      [copier, partir] = f.querySelectorAll('button');
    x.value = texte;
    copier.onclick = () => {
      x.select();
      const ok = () => (copier.textContent = 'Copié');
      const autrement = () => document.execCommand('copy') && ok();
      try {
        versLePressePapiers(texte).then(ok, autrement);
      } catch (e) {
        autrement();
      }
    };
    partir.onclick = () => location.replace(location.pathname);
  };

  /* la page écrit son relevé quand on touche « Copier » : on le prend au passage */
  const presse = navigator.clipboard,
    versLePressePapiers = t => presse.writeText(t);
  let recu = false;
  const guetter = setInterval(() => {
    const r = document.getElementById('fuR');
    if (!r || r.hidden || recu) return;
    recu = true;
    clearInterval(guetter);
    const prendre = t => {
      suite.push(t);
      if (suite.length === 3) return (montrer(), Promise.resolve());
      garder();
      location.replace(ancienne ? './?mesure=versions' : 'v1.0.html?mesure=versions');
      return Promise.resolve();
    };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: prendre } });
    document.getElementById('fuC').click();
    r.hidden = true;
  }, 500);
})();
