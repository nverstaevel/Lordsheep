/* La planète s'installe, s'ouvre sans connexion, et prend toujours la dernière version quand il y a du réseau. */
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const RACINE = path.join(__dirname, '..', '..'),
  TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

(async () => {
  let marque = 'une',
    envois = 0,
    lent = 0,
    coupe = false;
  const serveur = http.createServer(async (q, r) => {
    if (coupe) return q.socket.destroy();
    const n = decodeURIComponent(q.url.split('?')[0]).replace(/^\/Lordsheep\//, '') || 'index.html',
      f = path.join(RACINE, n),
      etag = `"${n}-${marque}"`;
    if (n.includes('..') || !TYPES[path.extname(f)] || !fs.existsSync(f)) return r.writeHead(404).end();
    if (lent) await new Promise(ok => setTimeout(ok, lent));
    if (q.headers['if-none-match'] === etag) return r.writeHead(304, { ETag: etag }).end();
    let corps = fs.readFileSync(f);
    if (n === 'index.html') {
      envois++;
      corps = corps.toString().replace('<title>', () => `<title>${marque} `);
    }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)], 'Cache-Control': 'max-age=600', ETag: etag }).end(corps);
  });
  await new Promise(ok => serveur.listen(0, '127.0.0.1', ok));
  const ici = `http://127.0.0.1:${serveur.address().port}/Lordsheep/`,
    b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }),
    ctx = await b.newContext({ viewport: { width: 360, height: 640 } }),
    p = await ctx.newPage(),
    mal = [];
  const verifier = (ok, quoi) => ok || mal.push(quoi);
  p.on('pageerror', e => mal.push(e.message));

  await p.goto(ici);
  await p.waitForFunction(() => window.__lordsheep, null, { timeout: 40000 });
  const c = await ctx.newCDPSession(p),
    m = await c.send('Page.getAppManifest'),
    refus = (await c.send('Page.getInstallabilityErrors')).installabilityErrors.map(e => e.errorId).filter(e => e !== 'in-incognito');
  verifier(m.url.endsWith('manifest.webmanifest') && !m.errors.length, 'manifeste : ' + JSON.stringify(m.errors));
  verifier(!refus.length, 'pas installable : ' + refus.join(', '));

  /* la ligne du menu : absente d'abord, là quand le navigateur invite, partie une fois servie */
  const ligne = () => p.evaluate(() => !document.getElementById('czpIns').hidden);
  verifier(!(await ligne()), 'la ligne se montre sans invitation');
  await p.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => (window.invite = 1);
    dispatchEvent(e);
    window.retenue = e.defaultPrevented;
  });
  verifier(await ligne(), 'la ligne manque au menu');
  verifier(await p.evaluate(() => window.retenue), 'le navigateur affiche sa propre bannière');
  await p.evaluate(() => document.getElementById('czpIns').click());
  verifier((await p.evaluate(() => window.invite)) && !(await ligne()), 'la ligne n’installe pas');

  /* la copie se range, sans redemander toute la page */
  await p.evaluate(() => navigator.serviceWorker.ready);
  verifier(envois === 1, `page envoyée ${envois} fois pour la ranger`);

  /* le reste se joue sans faire naître la planète à chaque fois */
  const titre = async (u = '') => {
    await p.goto(ici + u, { waitUntil: 'commit' });
    await p.waitForFunction(() => document.title);
    return p.title();
  };
  marque = 'deux';
  verifier((await titre()).startsWith('deux'), 'avec du réseau, ce n’est pas la dernière version');
  await p.waitForFunction(async () => (await (await (await caches.open('lordsheep')).match('./')).text()).includes('<title>deux'));
  coupe = true;
  for (const u of ['', 'index.html?mode=enfants', '#premiere-visite'])
    verifier((await titre(u)).startsWith('deux'), 'sans connexion, « ' + u + ' » ne s’ouvre pas');
  await p.goto(ici + 'infos.html');
  verifier(await p.locator('#installer').count(), 'sans connexion, la page des parents manque');
  coupe = false;
  lent = 12000;
  marque = 'trois';
  const t = Date.now();
  verifier((await titre()).startsWith('deux') && Date.now() - t < 9000, 'un réseau trop lent fait attendre');
  lent = 0;

  /* sous la question de la première visite : le même bouton, ou le geste à faire quand le navigateur n'a pas encore invité */
  for (const [nom, agent, geste, tailles] of [
    [
      'Android',
      'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36',
      /menu du navigateur/,
      [
        [360, 640],
        [411, 914],
        [820, 1180],
        [1180, 820],
        [640, 360]
      ]
    ],
    [
      'iPhone',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605 Version/18.0 Mobile Safari/604',
      /Partager/,
      [
        [375, 667],
        [414, 896]
      ]
    ],
    ['ordinateur', undefined, null, [[1200, 800]]]
  ]) {
    const cx = await b.newContext({ viewport: { width: tailles[0][0], height: tailles[0][1] }, userAgent: agent }),
      q = await cx.newPage();
    if (nom === 'iPhone') await q.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: false }));
    await q.goto(ici);
    await q.waitForSelector('#modeQ[open]', { timeout: 40000 });
    /* la réponse ne doit pas faire naître la planète ici : on ne regarde que la question */
    const bouton = q.locator('#modeI'),
      inviter = () =>
        q.evaluate(() => {
          const e = new Event('beforeinstallprompt', { cancelable: true });
          e.prompt = () => (window.invite = 1);
          dispatchEvent(e);
        });
    await q.waitForFunction(() => window.__lordsheep, null, { timeout: 40000 });
    verifier((await bouton.isVisible()) === !!geste, nom + ' : le bouton n’est pas là où il faut');
    if (geste) {
      await bouton.click();
      verifier(geste.test(await q.locator('#modeG').innerText()), nom + ' : le geste n’est pas montré');
      verifier(await q.evaluate(() => document.getElementById('modeQ').open), nom + ' : la question s’est fermée');
      for (const [width, height] of tailles) {
        await q.setViewportSize({ width, height });
        const t = await q.evaluate(() => {
          const d = document.getElementById('modeQ'),
            r = d.getBoundingClientRect();
          /* rien de l'écran d'attente ne passe sous la question */
          const dessous = [...document.querySelectorAll('#load h1,#load .sous,#load svg')].filter(e => {
            const c = e.getBoundingClientRect();
            return c.height > 0 && c.width > 0 && c.bottom > r.top + 8;
          });
          return {
            sur: dessous.length,
            dehors: r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth,
            cache: d.scrollHeight - d.clientHeight
          };
        });
        verifier(!t.sur, `${nom} ${width}x${height} : la question recouvre le titre ou la planète`);
        verifier(!t.dehors && t.cache < 2, `${nom} ${width}x${height} : la question déborde de ${t.cache}`);
        if (process.env.IMAGES) await q.screenshot({ path: `${process.env.IMAGES}/installer-${nom}-${width}.png` });
      }
    }
    await inviter();
    verifier((await bouton.isVisible()) && !(await q.locator('#modeG').isVisible()), nom + ' : l’invitation ne remplace pas le geste');
    if (process.env.IMAGES && !geste) await q.screenshot({ path: `${process.env.IMAGES}/installer-${nom}.png` });
    await bouton.click();
    verifier(await q.evaluate(() => window.invite), nom + ' : le bouton n’installe pas');
    await q.evaluate(() => dispatchEvent(new Event('appinstalled')));
    verifier(!(await bouton.isVisible()), nom + ' : le bouton reste une fois la planète installée');
    await cx.close();
  }

  console.log(mal.length ? 'KO ' + mal.join(' | ') : 'oui la planète s’installe et s’ouvre sans connexion');
  await b.close();
  serveur.closeAllConnections();
  serveur.close();
  process.exit(mal.length ? 1 : 0);
})();
