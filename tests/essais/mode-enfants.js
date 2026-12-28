/* La promesse du mode enfants : la question vient à la première visite, puis, une année entière durant,
   personne ne chasse, personne ne meurt, aucun éclair, et aucun mot dur ne s'affiche. Le mode normal, lui, reste entier. */
const { chromium } = require('playwright'),
  fs = require('fs');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }),
    ctx = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true }),
    p = await ctx.newPage(),
    mal = [];
  p.on('pageerror', e => mal.push(e.message));
  await ctx.route('**/index.html*', r =>
    r.fulfill({
      contentType: 'text/html',
      body: fs
        .readFileSync(process.env.PAGES + '/index.html', 'utf8')
        .replace('window.__lordsheep = ', 'window.__ev = s => eval(s); window.__lordsheep = ')
    })
  );
  const url = 'file://' + process.env.PAGES + '/index.html#premiere-visite',
    prete = () => p.waitForFunction(() => window.__ev && document.getElementById('load').dataset.ok, null, { timeout: 90000 });

  await p.goto(url);
  await p.waitForSelector('#modeQ[open]', { timeout: 60000 });
  const boite = await p.locator('#modeQ').boundingBox();
  if (boite.x < 0 || boite.y < 0 || boite.x + boite.width > 360 || boite.y + boite.height > 640) mal.push('la question déborde');
  await p.keyboard.press('Escape');
  if (!(await p.evaluate(() => document.getElementById('modeQ').open))) mal.push('Échap ferme la question sans réponse');
  await p.waitForFunction(() => window.__ev && document.getElementById('ldB').getAttribute('aria-valuenow') === '100', null, {
    timeout: 60000
  });
  if (await p.evaluate(() => document.getElementById('load').dataset.ok)) mal.push('le voyage commence dans le dos de la question');
  if (!(await p.evaluate(() => __ev('modeEnfants.on')))) mal.push('sans réponse, la planète n’est pas douce');
  if (process.env.IMAGES) await p.screenshot({ path: process.env.IMAGES + '/question.png' });
  await p.click('#modeQ [data-m=enfants]');
  await prete();

  const vu = await p.evaluate(
    secondes => {
      /* on vit, on ne peint pas */
      window.requestAnimationFrame = () => 0;
      const gl = __ev('renderer').getContext();
      for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[n] = () => {};
      const mal = {},
        brutes = {},
        dire = (x, y) => (mal[x] = mal[x] || y || ''),
        DURS = __ev('ModeEnfants.DURS'),
        CHASSE =
          /^(hunt|feast|chase|stalk|listen|dive|steal|scav|strike|swoop|bond|rampe|ronde|vague|versglace|charge|approche|happe|mulote|pique|glisse|guette)$/;
      /* ce que la planète voulait raconter, avant que les mots soient triés : une scène dure est une chasse oubliée */
      const PERMISES =
          'guepierchasse huppelance treve cadeau alarm zigzag lkpeur rosace requinfuit faitlemort ressuscite muscercle encre renardsuit tbdrosera'.split(
            ' '
          ), // un insecte au vol, un sursaut, un voisin que l'on évite : on se tait, c'est tout
        C = __ev('contemplation'),
        dit = C.evenement;
      C.evenement = function (k, q) {
        if (__ev('modeEnfants').tait(k) && !PERMISES.includes(k)) dire('scène ' + k);
        return dit.call(this, k, q);
      };
      const poeme = C.poem;
      C.poem = function (t) {
        if (DURS.test(t)) dire('haïku ' + t);
        return poeme.call(this, t);
      };
      __ev('arrivee').finir();
      const morts0 = __ev('cercleDeVie').st.mort,
        an = __ev('heureDuMonde'),
        n0 = __ev('betes').flock.length;
      for (let i = 0; i < 48; i++) {
        const a = i * 2.4,
          y = 1 - (2 * i + 1) / 48,
          r = Math.sqrt(1 - y * y);
        window.__q = [r * Math.cos(a), y, r * Math.sin(a)];
        __ev('Regard.viser(new V3(...__q))');
        __ev('contemplation.vc.set(...__q)');
        __ev(`(heureDuMonde = ${an + i * 6})`);
        for (let j = 0; j < secondes * 10; j++) {
          __ev('sim(0.1)');
          if (j % 10) continue;
          const B = __ev('betes'),
            etats = {
              loups: [B.pack],
              renards: B.foxes,
              aigle: [B.eagle],
              chouettes: B.owls,
              hérons: B.herons,
              lynx: [__ev('alliances').L],
              orques: [__ev('ocean').K],
              requins: __ev('ocean').Q,
              baudroie: [__ev('grandsFonds').B]
            };
          for (const k in etats)
            for (const e of etats[k])
              if (
                e &&
                CHASSE.test(e.st) &&
                !(k === 'hérons' && e.st === 'stalk') &&
                !(k === 'renards' && /listen|stalk/.test(e.st) && !e.vole && !e.gibier)
              )
                dire(`${k} : ${e.st}`);
          if (B.carcass.length) dire('dépouille');
          if (B.flock.some(e => e.adieu > 0)) dire('adieu');
          if (__ev('orages').flash > 0 || __ev('orages').th.length) dire('éclair');
        }
        __ev('contemplation.dessiner(0.05)');
        for (const o of C.toutRaconter()) if (o.t && DURS.test(o.t)) brutes[o.k] = o.t;
        for (const o of C.lookAll()) if (o.t && DURS.test(o.t)) dire('ÉTIQUETTE ' + o.t);
      }
      if (__ev('cercleDeVie').st.mort !== morts0) dire('mort');
      if (__ev('betes').flock.length < n0) dire('moutons perdus');
      for (const x of __ev('BOOK')) if (DURS.test(x.slice(2).join(' '))) dire('page ' + x[0]);
      return {
        brutes,
        mal: Object.entries(mal).map(x => x.join(' ')),
        pages: __ev('BOOK').length,
        haiku: __ev('HAIKUS').length,
        lapins: __ev('lapins').length
      };
    },
    +(process.argv[2] || 8)
  );
  mal.push(...vu.mal);
  if (process.argv.includes('--mots')) console.log(vu.brutes);
  delete vu.brutes;

  /* le réglage : on change d'avis, puis la réponse est retenue */
  const normal = await p.evaluate(() => {
    document.getElementById('czpEnf').click();
    return { on: __ev('modeEnfants.on'), pages: __ev('BOOK').length, haiku: __ev('HAIKUS').length };
  });
  if (normal.on || normal.pages <= vu.pages || normal.haiku <= vu.haiku) mal.push('le mode normal n’est pas entier');
  await p.reload();
  await prete();
  if (await p.evaluate(() => document.getElementById('modeQ').open || __ev('modeEnfants.on'))) mal.push('la réponse n’est pas retenue');
  console.log(mal.length ? 'KO ' + mal.join('\nKO ') : 'oui une année sans chasse ni mort', JSON.stringify(vu), JSON.stringify(normal));
  await b.close();
})();
