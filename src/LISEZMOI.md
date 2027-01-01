# Le code de Contemplation

Le code vit ici, dans `src/`. La page `index.html` est **générée** : on ne la modifie pas à la main. (`contemplation.html`, l’ancienne adresse, y renvoie ; `infos.html`, la page des parents, vient de `page/infos.html`.)

**La page ne contacte personne.** Le moteur 3D et la police sont dans `bibliotheques/`, l’assembleur les y intègre. N’ajoutez ni lien vers un service extérieur, ni mesure d’audience : c’est une promesse faite aux familles, et l’essai `rien-ne-sort` la vérifie.

```
python3 tools/assembler.py              # refait la page
python3 tools/assembler.py --verifier   # dit si elle est à jour
```

**Elle s’installe.** À la racine du dépôt, `manifest.webmanifest` et `icones/` en font une application, `hors-connexion.js` en garde une copie dans l’appareil. Avec du réseau, c’est toujours la page en ligne qui s’ouvre. Les images viennent de `icones/icone.glsl` (`node tools/icones.js`).

## Où trouver quoi

| Dossier | Ce qu’il contient |
|---|---|
| `noyau` | les briques communes : `Sphere`, `Chronique`, `Systeme`, `Etat`, `Regard`, `Amorti`, `OiseauDeScene` |
| `monde` | `Planete`, `Horloge`, le relief, l’eau, le temps qu’il fait, les climats |
| `especes` | `Animal`, puis une classe par espèce avec ses gestes : `Ours`, `Renard`, `Manchot`… |
| `faune` | les groupes et les grandes scènes : ruche, fourmilière, meute, printemps, hiver |
| `flore` | arbres, fleurs, graines |
| `pays` | ce qui n’existe que dans un pays : `Savane`, `Jungle`, `Toundra`, `Mangrove`… |
| `mer`, `ciel`, `sol` | récifs et marées, nuages et étoiles, ce qu’il y a sous nos pieds |
| `liens` | amitiés, rivalités, transmission, territoires |
| `son` | `Sons`, la ballade, les voix, les ambiances |
| `souvenirs` | carnet, haïku, photos, histoires |
| `rendu` | `Forme` (fabriquer), `Dessin` (poser à l’image), caméra, fluidité |
| `interface` | menus, pause, démarrage |
| `page` | le HTML et les styles |

`ordre.txt` donne l’ordre d’assemblage. Tout le code partage une seule portée : une classe vient après celle dont elle hérite.

## Ajouter une part du monde

On hérite de `Systeme`, on redéfinit ce dont on a besoin, on branche :

```js
class Cascade extends Systeme {
  constructor() { super('CASCADE'); }
  recommencer() { /* une nouvelle planète commence */ }
  vivre(dt) { /* le temps passe */ }
  dessiner(dtReel, maintenant) { /* une image */ }
  raconter(liste) { /* ce qu’on peut toucher */ }
}
const cascade = new Cascade().brancher();
```

Une part qui met du temps à se peupler déclare `essai = 6;` (des secondes) et attend son tour :

```js
vivre(dt) {
  if (!this.L) {
    if (this.monTour(dt)) this.peupler();
    return;
  }
}
```

Elle se prépare alors derrière l’écran d’attente, ou plus tard, jamais à la même image qu’une autre.

## Règles de style

- Des noms complets, en français, tirés du monde : `estSonHeure`, `balayer`, `commencerAChanter`.
- Un fichier dit ce qu’il contient : `courant-des-ruisseaux.js`, pas `ruisseaux-2.js`.
- Une méthode fait une chose. Les nombres qui comptent ont un nom.
- La simulation (`vivre`) ne dessine rien, le dessin (`dessiner`) ne décide rien.
- Remanier ne change rien à l’écran : même planète, mêmes tests, même fluidité.
- La mise en forme est celle de prettier (`.prettierrc.json`).

## Où en est le remaniement

Les états et leurs fonctions sont devenus des classes, les bêtes des espèces, et les abréviations partagées ont un vrai nom.
Il reste de l’ancien style : des fonctions libres aux noms courts (`ssEau`, `brDit`), et des champs d’une ou deux lettres (`p` : le lieu, `h` ou `head` : le cap, `st` : ce que la bête fait, `t` : depuis quand ou pour combien de temps, `sc` : la taille). On les reprend quand on touche à un morceau.

Les tests sont dans [`tests/`](../tests/LISEZMOI.md) : `node lancer.js` répond en une minute.
