# Licences et crédits

Ce fichier dit ce que contient Lordsheep, d’où cela vient et ce que vous pouvez en faire. Les informations destinées aux familles (vie privée, contenu, mentions légales) sont sur la page [Parents, vie privée, licences](https://nverstaevel.github.io/Lordsheep/infos.html).

## Ce qui est à nous

© 2026 Nicolas Verstaevel

| Quoi | Où | Licence |
|---|---|---|
| Le code | `src/`, `tests/`, `tools/`, `.github/`, `hors-connexion.js`, et les pages assemblées | [GNU AGPL v3](LICENSE) |
| Les textes, les haïku, les mélodies, les sons, les dessins, les images et la documentation | dans les mêmes fichiers, `apercu.jpg`, `icones/`, les fichiers `.md` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) |

En pratique :

- **Vous modifiez le code et mettez votre version en ligne :** l’AGPL demande de proposer son code source à ceux qui l’utilisent.
- **Vous reprenez un haïku, une image ou la musique :** citez « Lordsheep, Nicolas Verstaevel », mettez un lien vers le projet et vers la licence, dites ce que vous avez changé, et gardez la même licence.

Une grande part du projet a été générée par IA (voir plus bas). Selon les pays, le droit d’auteur peut ne pas couvrir chaque élément : ces licences s’appliquent partout où des droits existent.

## Ce qui vient d’ailleurs

Ces trois éléments sont dans la page livrée. Ils sont copiés dans [`bibliotheques/`](bibliotheques), sans modification.

| Quoi | Version | Auteurs | Licence |
|---|---|---|---|
| [Three.js](https://threejs.org), le moteur 3D | r128 (npm `three` 0.128.0), une ligne retouchée par `tools/assembler.py` | © 2010-2021 three.js authors | [MIT](LICENSES/MIT-three.js.txt) |
| [Comic Neue](https://github.com/crozynski/comicneue), la police, en normal et gras | jeu de caractères latin, fichiers du paquet npm `@fontsource/comic-neue` | © 2014 The Comic Neue Project Authors | [SIL OFL 1.1](LICENSES/OFL-1.1-Comic-Neue.txt) |
| [Fraunces](https://github.com/undercasetype/Fraunces), la police des poèmes et des titres, en italique normal et demi-gras | jeu de caractères latin, fichiers du paquet npm `@fontsource/fraunces` 6.0.1 | © 2018 The Fraunces Project Authors | [SIL OFL 1.1](LICENSES/OFL-1.1-Fraunces.txt) |

Il n’y a rien d’autre : ni modèle 3D, ni texture, ni photo, ni enregistrement sonore venus de l’extérieur. Les formes, la musique et les sons sont calculés par le code. Les emojis sont ceux de l’appareil qui affiche la page.

## Les outils de développement

Ils servent à fabriquer et à tester la page, et n’y sont pas inclus.

| Outil | Licence |
|---|---|
| Playwright | Apache 2.0 |
| Prettier, acorn, acorn-walk, magic-string | MIT |
| eslint-scope | BSD 2 clauses |
| Python 3, Node.js | licences de leurs projets |
| GitHub Actions et GitHub Pages | services de GitHub |

## L’IA générative

Lordsheep a été fabriqué avec **Claude**, l’IA générative d’Anthropic, utilisée avec l’outil **Claude Code**.

- **Produit par l’IA, à la demande de l’auteur :** l’essentiel du code, et à travers lui les formes, les animations, la musique, les sons, les haïku, les textes ; les tests et cette documentation.
- **Fait par l’humain :** l’idée, la direction, les essais, les corrections demandées, le choix de ce qui est gardé.
- **Dans la page livrée :** aucune IA générative. Les animaux suivent des règles écrites à l’avance, et rien n’est envoyé à une IA.
- **Vérifications :** des tests automatiques contrôlent le fonctionnement. Les textes et les faits sur les animaux n’ont pas été relus un à un par un spécialiste : il peut rester des erreurs.
- **Traces :** beaucoup de commits portent une ligne `Co-Authored-By` qui signale l’usage de l’IA. Son absence ne veut pas dire que l’IA n’a pas servi.

## Les travaux qui ont inspiré les animaux

Aucun code n’en est repris. Ce sont des idées, simplifiées pour la contemplation.

| Dans la planète | D’après |
|---|---|
| Les vols d’oiseaux | Craig Reynolds, les « boids », 1987 |
| Les bancs de poissons | Iain Couzin et ses collègues, les trois zones, 2002 |
| Les lucioles qui s’accordent | Renato Mirollo et Steven Strogatz, 1990 |
| Les lucioles de la mangrove, les cigales, les flamants | le modèle de Yoshiki Kuramoto |
| La chasse des loups | Cristian Muro et ses collègues, 2011 |
| Les pistes des fourmis | les travaux de Jean-Louis Deneubourg |
| Les abeilles qui choisissent une maison | les travaux de Thomas Seeley |

Un oubli ou une erreur ? [Dites-le nous](https://github.com/nverstaevel/Lordsheep/issues).
