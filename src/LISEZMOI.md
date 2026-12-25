# Le code de Contemplation

Le code vit ici, dans `src/`. Les pages `index.html`, `jeu.html` et `contemplation.html` sont **générées** : on ne les modifie pas à la main.

```
python3 tools/assembler.py              # refait les pages
python3 tools/assembler.py --verifier   # dit si elles sont à jour
```

## Où trouver quoi

| Dossier | Ce qu’il contient |
|---|---|
| `noyau` | les briques communes : calculs, sphère, `Systeme`, `Etat`, `Regard`, `OiseauDeScene` |
| `monde` | le relief, l’eau, le temps qu’il fait, les saisons, `Horloge` |
| `ciel` | nuages, étoiles, aubes, lune |
| `sol` | ce qu’il y a sous nos pieds |
| `mer` | récifs, grands fonds, marées |
| `pays` | ce qui n’existe que dans un pays : savane, bush, jungle, toundra… |
| `flore` | arbres, fleurs, graines |
| `faune` | gestes et vies des bêtes |
| `liens` | amitiés, rivalités, transmission, territoires |
| `son` | ballade, voix, ambiances |
| `souvenirs` | carnet, haïku, photos, histoires |
| `rendu` | scène, caméra, dessin, fluidité |
| `interface` | menus, pause, démarrage |
| `jeu` | l’ancien jeu, sur lequel Contemplation s’appuie encore |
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

## Règles de style

- Des noms complets, en français, tirés du monde : `estSonHeure`, `balayer`, `commencerAChanter`.
- Une méthode fait une chose. Les nombres qui comptent ont un nom.
- La simulation (`vivre`) ne dessine rien, le dessin (`dessiner`) ne décide rien.
- Remanier ne change rien à l’écran : même planète, mêmes tests, même fluidité.

## Où en est le remaniement

L’ancien style (fonctions courtes aux noms abrégés, objets globaux en majuscules) est encore majoritaire. On le remplace morceau par morceau ; l’avancement est dans le jalon « Architecture du code ».
