# Lordsheep

Jeu de dieu en 3D sur une petite planète. Vous êtes le dieu des moutons : vous n'agissez qu'indirectement, par deux gestes, **Bénir** et **Punir**. Les moutons apprennent de vos signes, se forgent des croyances et des traditions, bâtissent leurs villages, tombent amoureux… pendant que loups, corbeaux, castors, lapins et trois petits cochons vivent leur vie autour d'eux.

## Jouer

- En ligne : **https://nverstaevel.github.io/Lordsheep/**
- En local : ouvrir `index.html` dans un navigateur récent (Three.js est chargé depuis un CDN, une connexion est nécessaire).

## Contemplation

Une page à part : **https://nverstaevel.github.io/Lordsheep/contemplation.html** (en local, `contemplation.html`).
Une petite planète qui vit sa vie, sans but ni score : on regarde, on touche, on écoute. Rien du jeu : ni village, ni bergerie, ni construction. Seulement des bêtes qui vivent : un troupeau de moutons sauvages qui suit son meneur de pré en pré et dort serré la nuit (agneaux au printemps), une meute de loups qui dort le jour, chasse au crépuscule et chante à la lune, un renard qui attrape parfois un lapin. Les espèces se croisent : les corbeaux picorent derrière les troupeaux, voyagent sur le dos des moutons, houspillent l'aigle et la chouette, et nettoient les restes laissés par les loups ; l'aigle tourne très haut et pique sur les lapins ; le héron harponne les poissons et s'envole quand un ours ou un loup approche ; l'écureuil file dans son arbre devant le renard ; le hérisson se met en boule quand le renard vient le renifler ; les mouettes suivent les dauphins. La planète fait partie de la vie des bêtes : hardes, troupeaux et loups descendent boire à la rivière, s'abritent sous les arbres quand il pleut et font la sieste à l'ombre les midis d'été ; la pluie laisse des flaques où les corbeaux se baignent et où la laie se roule ; la neige et le sable gardent les traces des pas ; les matins d'hiver, le souffle des bêtes fume ; l'ours se gratte le dos contre les arbres et fait tomber des feuilles. D'autres espèces : sangliers et marcassins (ils retournent la terre, cherchent des glands à l'automne, la laie charge le renard), pic vert qui tambourine, loutres qui pêchent et font du toboggan, lézards qui filent sous leur pierre quand une ombre passe. Les dromadaires marchent à l'amble, ruminent et se couchent pattes repliées. L'aigle royal se tient droit sur sa branche, tourne la tête, se lisse les plumes, s'ébroue, couvre sa proie de ses ailes ; il pêche à la surface de l'eau et vole parfois le poisson des loutres ; les lapins et les mulots fuient son ombre quand il pique. Le temps qu'il fait se sent : un vent qui tourne et souffle par rafales (filets de vent qui ondulent et bouclent, herbe et arbres qui plient, pétales et feuilles emportés, nuages qui filent), des orages (ciel qui s'assombrit, éclairs, tonnerre qui roule après le compte des secondes, cerfs qui détalent, bêtes qui s'abritent), des blizzards en hiver, des tempêtes de sable dans le désert (les dromadaires s'agenouillent, les lézards se cachent) et des tourbillons de poussière ou de feuilles. Des haïkus accompagnent les saisons, les bêtes et la météo. La nuit appartient à la chouette hulotte : elle dort les yeux fermés le jour (les corbeaux la réveillent), tourne la tête presque à l'envers, chante « hou-hou-houuu » et sa voisine répond « kiwitt », puis fond sans un bruit sur les mulots, ailes déployées, et rapporte sa proie au perchoir. Les mulots sortent de leur trou au crépuscule, grignotent, se dressent et filent au moindre danger ; le renard les « mulote » : il écoute la tête penchée, bondit très haut et plonge le museau dans l'herbe ou la neige. Les prés se couvrent de fleurs selon la saison (pâquerettes, boutons d'or et primevères au printemps, coquelicots et bleuets l'été, asters à l'automne) : elles se ferment la nuit, plient sous le vent, les papillons s'y posent et les abeilles y butinent ; les rafales passent sur les prés et les forêts comme une vague, arrachent feuilles et pétales et emportent les aigrettes de pissenlit. La mer a sa houle : les vagues roulent vers les côtes, l'écume dessine les plages, le large moutonne quand le vent forcit, et l'on entend le ressac. Pour rêver : une poussière de soleil flotte à l'heure dorée, l'heure bleue colore le soir, des feux follets errent la nuit à l'orée des bois et des méduses s'allument sous la vague. Nouvelles rencontres : à l'automne, deux cerfs croisent leurs bois (le brame), les agneaux jouent à chat autour de leur mère, et l'ours qui se gratte contre un arbre trouve parfois du miel… et les abeilles. Certains comportements viennent des modèles multi-agents : les vols suivent les règles pondérées de Reynolds (séparation, alignement, cohésion ; table `BOIDS`), une nuée d'étourneaux danse au crépuscule à l'automne et en hiver, et les lucioles se synchronisent comme les oscillateurs de Mirollo et Strogatz (table `FFS`), sans chef, en une vingtaine de secondes. Moutons et cerfs n'ont pas de meneur fixe (zones de Couzin, imitation des voisins de Ginelli ; table `HERD`), l'alarme passe de proche en proche (`ALARM`), et la meute encercle sa proie avec les deux règles de Muro (`PACK`). Les bêtes gardent leurs distances, sans s'agglutiner ni se traverser, et contournent troncs, rochers et cactus (le prédateur, lui, peut toujours rejoindre sa proie). Le ciel tourne plus lentement qu'en jeu : une journée dure 4 minutes (2 min 30 ou 8 min au choix, dans la pause), et les saisons défilent vite : un peu moins d'une journée chacune, une année complète en 13 minutes environ. Un carnet du naturaliste garde trace de chaque rencontre (espèces, scènes de vie et saisons ; les pages vides disent où chercher). Échap ouvre la pause, Espace arrête le temps, C ouvre le carnet.

`contemplation.html` est **généré** depuis `index.html` (les deux pages partagent tout le code) : après chaque modification de `index.html`, lancer `python3 tools/build_contemplation.py`.

## Commandes

| Action | Souris / tactile | Clavier |
| --- | --- | --- |
| Tourner autour de la planète | glisser | flèches |
| Zoomer | molette / pincer | + / − |
| Observer, Bénir, Punir | barre du bas | 1, 2, 3 |
| Aide | bouton « ? » | H |
| Journal des nouvelles | menu ☰ | J |
| Hauts faits | menu ☰ | K |
| Arbre des Voies | menu ☰ | V |
| Carte des croyances | menu ☰ | B |
| Ralenti divin | sablier | R |

## Contenu

- Tutoriel, campagne de 15 chapitres racontés (dont *Le Barrage*, *Les Corbeaux* et *Roméo et Juliette*) et bac à sable.
- Écologie : herbe, forêts, pluie, feu, saisons, biomes polaires et désertiques, jauges de la Nature et catastrophes.
- Faune : loups (apprivoisables), corbeaux, castors et leur barrage, lapins, trois petits cochons.
- Amours : bénir des amoureux fait naître un agneau ; les punir rend leur amour interdit… jusqu'à la fugue.
- Générations : chaque mouton porte des traits hérités (nageur, vif, costaud, laineux, pieux, sobre… ou gourmand, frileux, fragile). Un agneau béni hérite des bons traits de ses parents : vous façonnez la lignée.
- Contemplation (page à part, voir plus haut) : aucun objectif, juste la planète qui vit. Jours et nuits, saisons (pétales, pollen, feuilles mortes, neige), cycle de l'eau (brume sur la mer, nuages, pluie sur les montagnes, arcs-en-ciel), aurore australe et étoiles filantes. Animaux : cerfs, dromadaires, manchots, baleines, poissons sauteurs, vols d'oiseaux en V, papillons et lucioles. Une caméra « balade » qui flâne seule, de petits poèmes, une musique générative qui suit l'heure et la saison, et des ambiances (chouette, grenouilles, mouettes, chant des baleines). Toucher le monde fait fleurir l'herbe, ou rider l'eau. Plus de vie : renards (sieste en boule, bonds), ours (se dressent, hibernent), grenouilles, canes et canetons, cygnes, dauphins sauteurs, chauves-souris au crépuscule, chouettes de nuit ; arbres et herbe qui ondulent au vent, agneaux qui gambadent, cerfs qui s'élancent, manchots qui glissent, oiseaux qui se posent picorer ; fumée des cheminées, reflets du soleil sur la mer, plancton lumineux la nuit. Écosystème : le renard chasse les lapins la nuit (et en attrape parfois un), l'ours pêche au bord de l'eau en été, les abeilles butinent, les papillons se posent, la pluie ride la mer, la brume dort dans les vallées à l'aube, les canetons grandissent avec l'été.
- Hauts faits : 52 découvertes absurdes à débloquer (foudroyer la mer, bénir Mère-Grand, réconcilier des amants maudits…). Menu ☰ → Hauts faits, ou touche K.

Le jeu tient dans un seul fichier, `index.html`. La bande-annonce (`lordsheep_intro.mp4`, 720p, 12 Mo) se lance depuis le menu. Les sauvegardes sont stockées dans le navigateur (localStorage).

## Licence

AGPL-3.0, voir [LICENSE](LICENSE).
