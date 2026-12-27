/* La promesse faite aux familles : la page ne contacte personne, ne pose aucun cookie, et ses souvenirs s'effacent.
   On ouvre les vraies pages du dépôt, servies comme en ligne, et l'on note toute demande qui sortirait. */
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const RACINE = path.join(__dirname, '..', '..');

(async () => {
  const serveur = http.createServer((q, r) => {
    const f = path.join(RACINE, path.basename(q.url.split('?')[0]) || 'index.html');
    if (!fs.existsSync(f) || !f.endsWith('.html')) return r.writeHead(404).end();
    r.writeHead(200, { 'Content-Type': 'text/html' }).end(fs.readFileSync(f));
  });
  await new Promise(ok => serveur.listen(0, '127.0.0.1', ok));
  const ici = `http://127.0.0.1:${serveur.address().port}/`,
    b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }),
    ctx = await b.newContext({ viewport: { width: 390, height: 700 } }),
    p = await ctx.newPage(),
    dehors = [],
    mal = [];
  await ctx.route(/.*/, r => {
    const u = r.request().url();
    if (u.startsWith(ici) || /^(data|blob):/.test(u)) return r.continue();
    dehors.push(u);
    return r.abort();
  });
  p.on('websocket', w => dehors.push(w.url()));
  p.on('pageerror', e => mal.push(e.message));

  await p.goto(ici);
  await p.waitForFunction(() => window.__lordsheep, null, { timeout: 40000 });
  await p.waitForTimeout(4000);
  const police = await p.evaluate(() => document.fonts.load('16px "Comic Neue"').then(l => l.length));
  if (!police) mal.push('la police n’est pas dans la page');
  await p.evaluate(() => localStorage.setItem('lordsheep.essai', '1'));

  await p.evaluate(() => document.querySelector('.czInf').click());
  await p.waitForURL('**/infos.html');
  const large = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (large > 0) mal.push(`infos.html déborde de ${large} points`);
  if (await p.evaluate(() => document.body.innerText.includes('{{'))) mal.push('un repère n’a pas été remplacé');
  if (process.env.IMAGES) await p.screenshot({ path: process.env.IMAGES + '/infos.png', fullPage: true, timeout: 60000 });
  await p.click('#effacer');
  if (!(await p.evaluate(() => localStorage.length))) mal.push('effacé sans confirmation');
  await p.click('#effacer');
  const reste = await p.evaluate(() => Object.keys(localStorage));
  if (reste.length) mal.push('souvenirs restants : ' + reste.join(', '));
  if ((await ctx.cookies()).length) mal.push('un cookie a été posé');
  if (dehors.length) mal.push('demandes vers l’extérieur : ' + [...new Set(dehors)].join(', '));
  console.log(mal.length ? 'KO ' + mal.join(' | ') : 'oui la page ne contacte personne et tout s’efface');
  await b.close();
  serveur.close();
})();
