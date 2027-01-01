/* La planète sans connexion.
   Avec du réseau, c'est toujours la page en ligne qui s'ouvre : recharger suffit pour avoir la dernière version.
   Sans réseau, ou s'il traîne trop, on ouvre la copie gardée dans l'appareil. Rien n'est noté, rien n'est envoyé. */
const COPIE = 'lordsheep',
  GARDEES = ['./', 'infos.html', 'manifest.webmanifest', 'icones/arrondie-192.png', 'icones/pleine-180.png'],
  PATIENCE = 5000;

const adresse = f => new URL(f, registration.scope).href,
  CONNUES = new Set(GARDEES.map(adresse));

/* ?mode=…, #premiere-visite, index.html : c'est toujours la même page */
function nomDe(requete) {
  const u = new URL(requete.url);
  const nom = u.origin + u.pathname.replace(/index\.html$/, '');
  return requete.method === 'GET' && CONNUES.has(nom) ? nom : null;
}

addEventListener('install', e => {
  skipWaiting();
  e.waitUntil(caches.open(COPIE).then(c => c.addAll(GARDEES.map(f => new Request(adresse(f), { cache: 'no-cache' })))));
});
addEventListener('activate', e => e.waitUntil(clients.claim()));

addEventListener('fetch', e => {
  const nom = nomDe(e.request);
  if (!nom) return;
  const enLigne = fetch(nom, { cache: 'no-cache' }),
    /* la copie suit la page en ligne, et seulement quand elle a changé */
    rangee = enLigne
      .then(async r => {
        if (!r.ok) return;
        const copie = r.clone(),
          c = await caches.open(COPIE),
          avant = await c.match(nom),
          marque = r.headers.get('etag');
        if (!avant || !marque || avant.headers.get('etag') !== marque) await c.put(nom, copie);
        else copie.body?.cancel();
      })
      .catch(() => {});
  e.waitUntil(rangee);
  e.respondWith(
    (async () => {
      const tard = new Promise(ok => setTimeout(ok, PATIENCE)),
        r = await Promise.race([enLigne.catch(() => null), tard]);
      if (r && r.ok) return r;
      return (await caches.match(nom, { cacheName: COPIE })) || enLigne;
    })()
  );
});
