# Lordsheep

Jeu de dieu en 3D sur une petite planète. Vous êtes le dieu des moutons : vous n'agissez qu'indirectement, par deux gestes, **Bénir** et **Punir**. Les moutons apprennent de vos signes, se forgent des croyances et des traditions, bâtissent leurs villages, tombent amoureux… pendant que loups, corbeaux, castors, lapins et trois petits cochons vivent leur vie autour d'eux.

## Jouer

- La page principale est désormais **Contemplation** (voir plus bas) : **https://nverstaevel.github.io/Lordsheep/**
- Le jeu, en ligne : **https://nverstaevel.github.io/Lordsheep/jeu.html**
- En local : ouvrir `index.html` (Contemplation) ou `jeu.html` (le jeu) dans un navigateur récent (Three.js est chargé depuis un CDN, une connexion est nécessaire).

## Contemplation

La page principale : **https://nverstaevel.github.io/Lordsheep/** (en local, `index.html`). L’ancienne adresse, `contemplation.html`, y renvoie. Un écran de chargement montre la planète se former pendant que le monde se construit, étape par étape.
Une petite planète qui vit sa vie, sans but ni score : on regarde, on touche, on écoute. Rien du jeu : ni village, ni bergerie, ni construction. Seulement des bêtes qui vivent : un troupeau de moutons sauvages qui suit son meneur de pré en pré et dort serré la nuit (agneaux au printemps), une meute de loups qui dort le jour, chasse au crépuscule et chante à la lune, un renard qui attrape parfois un lapin. Les espèces se croisent : les corbeaux picorent derrière les troupeaux, voyagent sur le dos des moutons, houspillent l'aigle et la chouette, et nettoient les restes laissés par les loups ; l'aigle tourne très haut et pique sur les lapins ; le héron harponne les poissons et s'envole quand un ours ou un loup approche ; l'écureuil file dans son arbre devant le renard ; le hérisson se met en boule quand le renard vient le renifler ; les mouettes suivent les dauphins. La planète fait partie de la vie des bêtes : hardes, troupeaux et loups descendent boire à la rivière, s'abritent sous les arbres quand il pleut et font la sieste à l'ombre les midis d'été ; la pluie laisse des flaques où les corbeaux se baignent et où la laie se roule ; la neige et le sable gardent les traces des pas ; les matins d'hiver, le souffle des bêtes fume ; l'ours se gratte le dos contre les arbres et fait tomber des feuilles. D'autres espèces : sangliers et marcassins (ils retournent la terre, cherchent des glands à l'automne, la laie charge le renard), pic vert qui tambourine, loutres qui pêchent et font du toboggan, lézards qui filent sous leur pierre quand une ombre passe. Les dromadaires marchent à l'amble, ruminent et se couchent pattes repliées. L'aigle royal se tient droit sur sa branche, tourne la tête, se lisse les plumes, s'ébroue, couvre sa proie de ses ailes ; il pêche à la surface de l'eau et vole parfois le poisson des loutres ; les lapins et les mulots fuient son ombre quand il pique. Le temps qu'il fait se sent : un vent qui tourne et souffle par rafales (filets de vent qui ondulent et bouclent, herbe et arbres qui plient, pétales et feuilles emportés, nuages qui filent), des orages (ciel qui s'assombrit, éclairs, tonnerre qui roule après le compte des secondes, cerfs qui détalent, bêtes qui s'abritent), des blizzards en hiver, des tempêtes de sable dans le désert (les dromadaires s'agenouillent, les lézards se cachent) et des tourbillons de poussière ou de feuilles. Des haïkus accompagnent les saisons, les bêtes et la météo. La nuit appartient à la chouette hulotte : elle dort les yeux fermés le jour (les corbeaux la réveillent), tourne la tête presque à l'envers, chante « hou-hou-houuu » et sa voisine répond « kiwitt », puis fond sans un bruit sur les mulots, ailes déployées, et rapporte sa proie au perchoir. Les mulots sortent de leur trou au crépuscule, grignotent, se dressent et filent au moindre danger ; le renard les « mulote » : il écoute la tête penchée, bondit très haut et plonge le museau dans l'herbe ou la neige. Les prés se couvrent de fleurs selon la saison (pâquerettes, boutons d'or et primevères au printemps, coquelicots et bleuets l'été, asters à l'automne) : elles se ferment la nuit, plient sous le vent, les papillons s'y posent et les abeilles y butinent ; les rafales passent sur les prés et les forêts comme une vague, arrachent feuilles et pétales et emportent les aigrettes de pissenlit. La mer a sa houle : les vagues roulent vers les côtes, l'écume dessine les plages, le large moutonne quand le vent forcit, et l'on entend le ressac. Pour rêver : une poussière de soleil flotte à l'heure dorée, l'heure bleue colore le soir, des feux follets errent la nuit à l'orée des bois et des méduses s'allument sous la vague. Nouvelles rencontres : à l'automne, deux cerfs croisent leurs bois (le brame), les agneaux jouent à chat autour de leur mère, et l'ours qui se gratte contre un arbre trouve parfois du miel… et les abeilles. Certains comportements viennent des modèles multi-agents : les vols suivent les règles pondérées de Reynolds (séparation, alignement, cohésion ; table `BOIDS`), une nuée d'étourneaux danse au crépuscule à l'automne et en hiver, et les lucioles se synchronisent comme les oscillateurs de Mirollo et Strogatz (table `FFS`), sans chef, en une vingtaine de secondes. Moutons et cerfs n'ont pas de meneur fixe (zones de Couzin, imitation des voisins de Ginelli ; table `HERD`), l'alarme passe de proche en proche (`ALARM`), et la meute encercle sa proie avec les deux règles de Muro (`PACK`). Les fourmis trouvent et suivent leurs pistes par stigmergie (choix de Deneubourg, sorties réglées par les retours comme chez Gordon ; table `FOURMI`) : la pluie efface l'odeur, les sabots la coupent, le pic vert et le hérisson viennent les manger, et les graines perdues fleurissent près du nid. Trois bancs de sardines nagent sous la surface selon les zones de Couzin (table `BANC`) : ils filent, s'enroulent en tourbillon, s'ouvrent en fontaine devant les dauphins, les mouettes, le héron ou un doigt posé sur l'eau. Les ruches (table `RUCHE`) recrutent par la danse d'après Seeley : l'angle dit la direction par rapport au soleil, la longueur dit la distance, et les bons prés attirent plus de butineuses ; au printemps un essaim choisit son arbre par quorum, et l'ours vient voler le miel. La végétation est vivante (table `VIE`) : herbe, lapins et renards oscillent façon Lotka-Volterra, bête par bête et avec des refuges contre l'extinction ; les trajets répétés tracent des sentiers (marcheurs actifs de Helbing) ; les noisettes oubliées par les écureuils deviennent des arbres. Le carnet en tient le relevé. Au désert, les suricates montent la garde sans chef (table `VEILLE`) : ventre plein, je veille ; faim, je descends ; à la moindre alerte, tous aux terriers. La nuit, les grillons (table `GRIL`) sont des oscillateurs couplés qui accordent leur chant de proche en proche, plus vite quand il fait tiède. Les bêtes ont un squelette simple dans le nuanceur : les pattes avancent avec la distance parcourue, la tête descend vraiment jusqu'à l'herbe, et les tailles suivent une même règle (taille réelle à la puissance 0,6). Les manchots vont en file jusqu'au bord de la banquise, hésitent, sautent ensemble dès que l'un ose (seuil collectif de Granovetter), pêchent, reviennent nourrir les petits et font la tortue la nuit ; des phoques partagent la glace. Au bord des mares poussent roseaux et nénuphars, avec des libellules que guettent les grenouilles ; l'automne amène des champignons. Toucher une bête la suit, les arbres qui la cachent deviennent transparents, et le menu règle musique, nature, textes et image. La planète a de vraies montagnes : deux ou trois massifs, différents à chaque monde, que la roche soulève et que la pluie creuse (érosion fluviale selon Braun et Willett, écoulement par inondation selon Barnes). Leurs vallons mènent tous à la mer. Les sapins s'arrêtent à la lisière, la neige des sommets monte et descend avec les saisons, les bêtes contournent les falaises, et « Voir naître les montagnes », dans le menu, rejoue quatre millions d'années en douze secondes. Des ruisseaux en descendent : sources dans les creux, affluents, petits lacs, chutes avec leur brume et leur arc-en-ciel. Le débit est simulé tronçon par tronçon (réservoirs linéaires en cascade) : l'orage gonfle d'abord la source, puis la crue, brune, descend jusqu'à la mer. L'été les réduit à un filet, l'hiver les gèle, le printemps les libère en débâcle. Les troupeaux y boivent et passent à gué ; touchez l'eau, et une feuille part au fil du courant. L’eau tourne en circuit fermé (`CYC`, `CY`) : mille unités, jamais une de plus ni de moins, réparties entre six réservoirs, la mer, les nuages, la neige, le sol, les ruisseaux et les lacs. Le soleil évapore la mer, le vent pousse les nuages, la montagne les soulève et les fait pleuvoir sur le versant au vent, si bien que l’autre versant reste plus sec. La neige tombée fond au printemps, le sol nourrit les sources, les plantes transpirent ; le débit de chaque ruisseau en découle. Menu › « Suivre une goutte d’eau » (ou un toucher sur l’eau) accompagne une goutte jusqu’à son retour à la mer, avec un schéma vivant des réservoirs (Menu › « Le cycle de l’eau »). Les proportions et les vitesses sont arrangées pour que tout se voie en quelques minutes. Au bord de l'eau, la vie s'organise. À l'automne, les saumons remontent le ruisseau, sautent la cascade et fraient dans une vasque de gravier ; leurs alevins partent en mer au printemps et décident du nombre de saumons suivant. L'ours les attend sur la berge, et ses restes nourrissent les arbres. Les castors barrent le courant : leur étang retient de la vraie eau du cycle, jusqu'à ce qu'une grosse crue l'emporte. Les truites tiennent leur poste face au courant, le martin-pêcheur plonge, et les bouquetins sautent de rebord en rebord, là où les autres bêtes ne vont pas. Tout forme un cercle. Les bêtes ont un âge : faons et louveteaux naissent au printemps, les anciens se couchent, les leurs les veillent, un plus jeune prend la relève. Vautours, gypaète, nécrophores, bousiers, vers et champignons rendent tout au sol, et la terre nourrie donne des fleurs plus hautes et de jeunes arbres. Les pissenlits voyagent au vent, les ronces dans le ventre des merles. « Suivre une vie », dans le menu, accompagne une étincelle de l'herbe au mouton, du mouton à la terre, et de la terre à l'herbe. Les espèces se parlent, s'aident et se trompent. Le geai crie quand il voit le lynx, et toute la forêt l'écoute ; la marmotte siffle, le bouquetin lève la tête. Le renard loge chez le blaireau, les fourmis gardent les pucerons contre les coccinelles, le coucou confie son œuf au merle, la biche fait face pour son faon. Les tortues marines pondent la nuit, leurs petits courent vers la mer entre les crabes violonistes, qui saluent en cadence. Un gland oublié par un geai devient un arbre. Les bêtes gardent leurs distances, sans s'agglutiner ni se traverser, et contournent troncs, rochers et cactus (le prédateur, lui, peut toujours rejoindre sa proie). Le ciel tourne plus lentement qu'en jeu : une journée dure 4 minutes (2 min 30 ou 8 min au choix, dans la pause), et les saisons défilent vite : un peu moins d'une journée chacune, une année complète en 13 minutes environ. Un carnet du naturaliste garde trace de chaque rencontre (espèces, scènes de vie et saisons ; les pages vides disent où chercher). Échap ouvre la pause, Espace arrête le temps, C ouvre le carnet. Dans un lagon où l'eau s'éclaircit vit un récif fondé sur la symbiose : le corail et les algues qu'il héberge (il blanchit certains étés, puis guérit), l'anémone et ses poissons-clowns, le labre nettoyeur et la file de ses clients (il triche moins quand on le regarde), les demoiselles qui nourrissent le corail où elles se cachent, le perroquet qui gratte les algues et dort dans une bulle, le mérou qui invite la murène à chasser, le gobie qui veille pour la crevette, le pagure qui déménage avec son anémone, la raie manta et ses rémoras. Le fond marin vit partout : herbiers près des côtes, forêts de laminaires, gorgones, éponges, sources chaudes des grands fonds. Pour y aller, il suffit de zoomer sur la mer : la caméra passe sous la surface, puis glisser de côté tourne la vue, glisser de haut en bas fait avancer, et reculer fait remonter. La mer a ses chasseurs : requins, orques (le carrousel autour d'un banc, la vague qui fait glisser le phoque de la glace), thons qui chassent en arc, barracudas en tourbillon, poulpe qui change de couleur et jette son encre, baleine qui tisse un filet de bulles. Les langoustes marchent en file et se défendent en rosace, les anguilles de sable rentrent l'une après l'autre. Dans le blizzard, les manchots s'enroulent en une double spirale où chacun passe au chaud à son tour, et les moutons se serrent, dos au vent. Dans la savane, une matriarche éléphant mène les siens en file, creuse un puits où les dromadaires viendront boire après elle, et tous se serrent autour du petit quand le danger ou l'orage approche ; les garde-bœufs mangent les insectes qu'ils font lever et donnent l'alerte. Le drongo prévient les suricates pour de vrai, puis leur ment pour voler leur repas, jusqu'à ce qu'on ne le croie plus ; le cobra trouve toute la colonie debout face à lui. Dans une lagune, les flamants accordent leur danse de voisin en voisin et rosissent en mangeant ; au large, les fous de Bassan plongent en pluie sur les bancs que les orques et les thons ont poussés vers le haut.

**Naître, grandir, partir, revenir.** L'année commande. Au printemps, les flamants dansent, bâtissent des tours de boue, couvent à deux et versent un lait rouge à leurs poussins, qui passent l'été en crèche avant de s'envoler gris. Un éléphanteau naît au milieu du cercle et met des mois à maîtriser sa trompe. À l'automne, les éléphants marchent vers l'herbe et l'eau, les flamants volent en V vers une autre lagune, les baleines descendent vers les mers chaudes (où naît un baleineau) et les monarques traversent la planète jusqu'à un arbre où ils passent l'hiver en grappe. Au printemps, chacun revient. La matriarche retrouve ses anciens puits ; quand elle meurt, la suivante connaît déjà les chemins. Les sardines se font rares en hiver et les fous vont chercher plus loin ; des arbres poussent où les éléphants sont passés. Menu, « Suivre un voyage » pour accompagner un départ.

**La nuit et les petits mondes.** On zoome encore, sans bouton, et l'herbe devient une forêt : la caméra descend au ras du sol (glisser pour tourner et avancer, dézoomer pour remonter ; la balade y descend aussi toute seule). En bas : l'épeire tisse sa toile fil par fil, y porte la rosée à l'aube et court vers ce qui tremble ; les escargots sortent avec la pluie et laissent leur chemin ; la chenille mange sa plante feuille à feuille, se suspend et devient papillon ; deux lucanes se battent, les soirs d'été, jusqu'à ce que l'un finisse sur le dos ; les champignons font des ronds de sorcière, qui luisent la nuit. La nuit, les belles-de-nuit s'ouvrent pour les sphinx, qui se laissent tomber quand ils entendent la chauve-souris ; les vers luisants allument leur lampe et l'éteignent quand le mâle arrive ; les grands paons remontent un parfum dans le vent, tout droit dans l'odeur et en zigzag quand ils la perdent ; et, une nuit de printemps, tous les crapauds partent vers leur mare.

**De près.** Quand la caméra s'approche, chaque bête change de modèle sans qu'on le voie : formes rondes, laine bouclée, ailes profilées, moustaches, doigts des oiseaux, vraie main tendue de peau chez la chauve-souris. Elles respirent, clignent des yeux, les ferment pour dormir, plient le genou en marchant, et regardent parfois celui qui les regarde. Les modèles fins sont fabriqués à la demande, dans un budget de triangles qui sert les animaux avant les plantes.

**Le grand jardin.** De près, les plantes ont elles aussi leur version fine : écorce à côtes et racines, feuillage feuille à feuille qui frémit au vent, sapins à étages d'aiguilles et cônes, pierres fissurées tachées de lichen, roseaux et brins d'herbe qui plient, cactus à épines. Chaque fleur ouvre et ferme ses pétales à son heure, certaines suivent le soleil, et la mousse, terne et plate quand il fait sec, gonfle et reverdit sous la pluie.

**Chacun sa place.** Une abeille par fleur : les suivantes attendent leur tour en vol. Les petits oiseaux se rangent côte à côte sur les branches et se poussent un peu ; moutons, cerfs, lapins et canards gardent leurs distances. Chaque espèce laisse ses propres traces (sabots, coussinets, tridents, bonds de lapin, grands pas ronds) dans la neige, le sable et la boue d'après la pluie. De près, le sol a son grain : herbe, rides de sable, galets des chemins, neige qui scintille.

**Pivoter, et la boussole.** Deux doigts qui tournent, clic droit ou Maj + glisser, ou les touches A et E font pivoter la vue. La boussole montre toujours le nord : un clic (ou N) le remet en haut, et on peut aussi la faire tourner comme un cadran.

**Les gestes justes.** Après chaque pose, l'animal regarde le terrain sous ses pattes et sous son museau : une patte ne s'enfonce plus dans la pente, une tête s'arrête à la surface, et qui mange descend le nez jusqu'au sol. Renards et lynx s'assoient vraiment (arrière-train replié, poitrail redressé), les loups hurlent assis. Les regards tournent au lieu de sauter d'un point à l'autre.

**Les petites familles.** Les jeunes apprennent en imitant, et chacun progresse d'essai en essai. Le renardeau copie le bond de sa mère et finit d'abord en culbute ; le faon met trois essais à tenir debout, puis fait des cabrioles autour de la biche ; les louveteaux chassent la queue des grands et hurlent faux avec la meute ; au printemps, un ourson se gratte, pêche et se dresse juste après l'ourse ; les canetons plongent chacun leur tour ; les oisillons du merle hésitent au bord du nid, retombent dans l'herbe, puis rejoignent la branche.

**La grande nuit d'hiver.** Une aurore à trois rideaux passe sur le nord et colore la neige et la glace, qui se met à chanter. De près, les terriers s'ouvrent en coupe : la boule des marmottes, l'ours dans sa tanière, le blaireau sur son foin, le hérisson sous ses feuilles. Les biches se serrent en cercle, la neige tient sur le dos des dormeurs, huit mésanges à longue queue se tassent sur une branche et passent au milieu chacune leur tour. Le renard écoute, se tourne vers le nord-nord-est et plonge la tête la première (d'après Červený et al., 2011). Puis viennent le goutte-à-goutte, les paquets de neige et les perce-neige.

**La grande scène du printemps.** Au printemps, chacun se plaît à sa façon. Deux grèbes huppés se saluent en secouant la tête, plongent, remontent une herbe au bec et dansent debout sur l'eau ; plus tard viennent le nid flottant, puis les petits sur le dos d'un parent. Les lièvres suivent la hase en ronde, et elle les boxe quand ils insistent. Au lever du jour, les tétras-lyres ouvrent leur arène : chaque coq a sa place, la meilleure est au milieu, et ce sont les poules qui choisissent. Le soir, les rainettes chantent chacune leur tour : des horloges qui se repoussent (modèle d'Aihara), et qui se taisent si l'on approche. De très près, sur une feuille, la pisaure offre une mouche emballée dans la soie ; parfois le paquet est vide.

**Les grandes chaleurs d'été.** Au milieu d'un pré, une mare vraie : pleine au printemps, elle rétrécit pendant l'été, la boue se craquelle, et cerfs, moutons, sangliers, lapins et renards viennent s'y serrer sans se battre. Sur les troncs, les cigales s'accordent entre elles (modèle de Kuramoto), se taisent d'un coup, donnent l'alarme d'arbre en arbre, et l'une d'elles change de peau. Les moineaux se baignent dans la poussière puis vont boire, la huppe ouvre son éventail et lance ses larves en l'air, et dans le désert un lac disparaît quand on s'approche. Vers la fin de l'été, un orage vient remplir la mare.

**Le grand théâtre de l'automne.** Au coucher du soleil, les étourneaux se donnent rendez-vous au-dessus d'une roselière (modèle des boids) ; un faucon pèlerin plonge, la nuée s'ouvre, puis tous tombent dans les roseaux, bavardent, et repartent à l'aube par vagues. Cèpes, girolles, coprins et vesses-de-loup sortent en une nuit, une limace grignote les chapeaux. Les petites araignées grimpent en haut des herbes et s'envolent sur un fil de soie, le grand hamster remplit ses joues puis son grenier, les corbeaux et le renard finissent le saumon de l'ours, et la brume du matin remplit les creux.

**Une année entière.** « 🎬 Une année entière », dans le menu, est une visite guidée d'environ huit minutes : la caméra s'arrête aux plus belles scènes de chaque saison, plonge parfois sous la mer, et le temps file entre deux arrêts. Toucher ou glisser met la visite en attente ; à la fin, une page rappelle ce qu'on a vu. Un seul bouton du menu suit désormais la saison et passe d'une scène du moment à l'autre ; le reste est rangé dans « Suivre et comprendre » et « Réglages ».

**Les petits riens.** Entre les grandes scènes, les bêtes tranquilles ont une vie discrète : elles bâillent (et c'est contagieux), éternuent (tout le monde se retourne), se grattent, s'étirent, rêvent qu'elles courent, se roulent sur le dos, suivent un papillon des yeux jusqu'à ce qu'il se pose sur leur nez, ou regardent passer les oiseaux. L'hiver, un flocon se pose sur un museau ; le renard, lui, joue avec une feuille ou court après sa queue. Il suffit de rester près d'une bête, de la toucher, ou de choisir « 🍃 Un petit rien » dans le menu.

**Le bush australien.** Un coin de terre rouge, avec un billabong, des eucalyptus au tronc blanc, des banksias, des pattes-de-kangourou, des termitières et un grand rocher. Les kangourous bondissent, boxent, font la sieste à midi, et le petit plonge dans la poche. L'émeu promène ses poussins rayés, le koala dort vingt heures, l'ornithorynque plonge le soir, le wombat fait des cubes et ouvre son terrier à l'échidné quand il pleut. Les martins-chasseurs rient à l'aube et au couchant, les cacatoès se douchent la tête en bas, et le jardinier satiné collectionne tout ce qui est bleu pour danser devant son allée.

**Ambiance musicale.** Huit ambiances de plus : le printemps, l'été, l'automne, la pluie, le bush, le billabong, la nuit d'été, la nuit d'hiver. En mode auto, la page choisit d'après le lieu, le temps, la saison et l'heure. Six timbres de plus (marimba, boîte à musique, violoncelle, chœur, bourdon, ocarina). Comme dans « Pierre et le loup », la bête qu'on suit joue sa petite phrase, dans la tonalité du moment. La pluie et les lucioles posent quelques notes, et la musique se tait par moments pour laisser entendre la planète. Quinze bêtes de la savane et du bush ont leur propre voix.

**Ambiance lumineuse.** Le ciel suit le soleil sans saut, du bleu de midi à l'or, au rose, au violet puis à la nuit, et s'éclaire du côté où il se couche. À l'heure dorée, un liseré souligne les silhouettes et des rayons passent entre les arbres. Les nuages promènent leur ombre au sol. La mer scintille sous le soleil bas et sous la lune. La lune a de vraies phases (huit nuits) : la pleine lune éclaire, la nouvelle laisse la nuit aux lucioles, dont la lueur se pose sur l'herbe. Un réglage « Lumière » va de 0 (l'ancien rendu) à 150 %.

**La jungle.** Une forêt chaude pousse autour d'un bras mort : fromagers à contreforts et lianes, héliconias, nénuphars géants, falaise d'argile. Quinze animaux y vivent les uns des autres. Les sapajous font tomber les fruits que ramassent les capybaras, cassent des noix avec un caillou et crient quand le jaguar passe ; les capybaras plongent alors tous ensemble. Le jaguar dort sur sa branche, pêche du bout de la queue et recule devant le tamanoir debout, son petit sur le dos. Le caïman prend le soleil pendant que des papillons boivent ses larmes. L'agouti ouvre les noix, les enterre et en oublie : des arbres poussent. La nuit, le tapir et son petit rayé broutent ces pousses, nagent et en sèment d'autres. On y suit aussi le paresseux, les toucans, les aras, les colibris, les dendrobates, la jacana, les morphos et les fourmis coupe-feuilles. La jungle a son thème, ses voix, 31 haïkus et ses pages du carnet.

**La mangrove et la marée.** Une vasière en pente, plantée de palétuviers sur échasses, que la mer couvre et découvre toutes les minutes. À marée basse, les crabes violonistes saluent, se serrent la pince et bouchent leur terrier quand l'eau revient ; les ibis rouges sondent la vase et, la nuit, un raton crabier fouille les flaques. À marée haute entrent les lamantins, les poissons-archers qui crachent sur les moucherons et les bébés requins-citrons. Les périophthalmes suivent le bord de l'eau, et grimpent aux racines quand il n'y en a plus. Les graines se plantent dans la vase nue ou partent avec le courant. La nuit, les lucioles d'un arbre finissent par clignoter ensemble (modèle de Kuramoto).

**Le soin et les appareils lents.** Le héron, le canard, le cygne, la grenouille et le hérisson ont été redessinés. Un audit automatique (`t690`, hors dépôt) suit chaque bête et relève les glissades, les volte-face et les chevauchements. Sur un appareil lent, une région sur deux avance à chaque image, d'un pas deux fois plus grand ; en qualité « économe », l'image est limitée à trente par seconde pour que le téléphone reste froid.

**Les liens entre régions.** Un guêpier arc-en-ciel passe l'été dans le bush et l'hiver dans la jungle, en groupe, par-dessus la mer. La poussière du désert traverse le ciel et fait fleurir les orchidées de la jungle. Une noix de coco tombe, dérive au large et germe sur une autre plage. Les saumons que l'ours laisse sous les arbres nourrissent la forêt. Des fils de lumière relient un instant les deux bouts de chaque lien.

**La toundra.** Au pôle opposé aux manchots. Les bœufs musqués font cercle autour des petits quand les loups blancs tournent, et se serrent dans le blizzard. Le renard polaire écoute sous la neige et plonge ; le harfang guette de sa butte ; les lemmings courent d'un trou à l'autre ; les rennes voyagent en file et creusent la neige ; les sternes vont d'un pôle à l'autre. Au printemps, la neige fond en taches et les pavots suivent le soleil.

**Les grands fonds.** Tout en bas, chacun fabrique sa lumière : poissons-lanternes qui montent la nuit, baudroie à la lampe, cténophores, siphonophore. Le cachalot souffle, dort debout et descend chercher le calmar géant. La nuit où le corail pond, un requin-baleine vient se nourrir. Une vieille baleine tombe et nourrit le fond : un festin, puis des os, puis un jardin.

**La mémoire de la planète.** Une graine enregistrée redonne la même planète à chaque visite. Une quarantaine de bêtes portent un nom, un âge et un caractère ; elles ont des petits, vieillissent et s'endorment. Une absence d'un jour vaut une année (huit au plus), racontée dans le journal, où l'on touche un nom pour aller voir la bête. « Nouvelle planète » garde la précédente et permet d'y retourner.

**La révision (v99).** Relecture complète du code et des comportements : catalogue photo des espèces, comptage de toutes les scènes, audit des mouvements, mesure des voix et des musiques, lumières à toute heure. Corrigés : des fleurs qui restaient invisibles, des demi-tours instantanés (dendrobates, périophthalmes, écureuils), des voix trop fortes ou inaudibles, les blancs brûlés sur la neige, une page de carnet en double et du code mort.

**La nature (v100).** Une source chaude où les macaques prennent leur bain l'hiver, et son geyser ; des icebergs qui se détachent de la banquise, dérivent et fondent ; des saules au bord des ruisseaux, un bosquet de bouleaux, un verger de cerisiers sauvages qui neige ses pétales au printemps ; un désert qui fleurit après la pluie, avec ses virevoltants ; un champ de blé et de coquelicots et une lavande où l'on voit passer le vent.

**La nature habitée (v101).** Les lieux de la v100 trouvent leurs habitants : les abeilles se partagent la lavande, une fleur chacune ; les merles volent les cerises et leurs noyaux donnent de nouveaux cerisiers ; des manchots et un phoque voyagent sur les icebergs ; la rémiz tisse son nid suspendu au saule ; les souris des moissons grimpent aux épis sous la crécerelle ; les belles-dames naissent du désert en fleurs et traversent la planète jusqu'à la lavande.

**Le feu et la repousse (v102).** Un été sur trois ou quatre, un orage sec allume la lande aux pins. Les animaux s'écartent, les milans suivent la fumée, la pluie arrive. Ensuite tout recommence : la chaleur a ouvert les pommes de pin, le pic à dos noir s'installe dans les troncs, les morilles puis les épilobes sortent de la cendre, et de tout petits pins reprennent la place en deux ans.

**Le bord de mer (v103).** La mer monte et descend partout, deux fois par saison. Sur un rivage, elle remplit puis découvre des bassins de rochers : anémones qui s'ouvrent, étoiles de mer, et des bernard-l'ermite qui font la queue pour déménager tous ensemble. Les huîtriers vivent à l'heure de la marée, le gravelot fait semblant d'être blessé pour protéger son nid dans la dune, et les macareux rentrent à la falaise le bec plein, sous l'œil du goéland.

**Des animaux qu'on reconnaît (v104).** Chaque bête nommée a maintenant une biographie : sa naissance, ses petits, ses rencontres, les orages qu'elle a traversés. Son caractère change sa façon de bouger, elle se fait des amis, et l'on peut lire ce qu'elle pense quand on la suit. Une fiche s'ouvre depuis le journal ou le bouton de suivi, et un cœur permet de garder un œil sur ses préférées d'une visite à l'autre.

**L'île-volcan (v105).** Au large, une île sort de la mer. Sa lave touche l'eau et devient plage ; puis viennent la première fougère, un radeau de branches avec ses iguanes, les frégates au ballon rouge, les cocotiers, les ohias, une tortue géante, une forêt. Son âge est gardé dans la mémoire de la planète : elle a grandi quand on revient.

**Le confort et le partage (v106).** Une photo encadrée, avec la légende du moment, à garder ou à partager (bouton 📷 ou touche P). Une visite guidée qui passe d'un lieu à l'autre au rythme de la musique. Un minuteur pour s'endormir : la musique s'éloigne, la lumière baisse, la planète s'arrête et attend. Un bouton pour revenir aux réglages d'origine. Et la page calcule et dessine moins ce qui se trouve de l'autre côté de la planète.

**Les lisières (v107).** Les milieux ne sont plus des disques : chaque endroit de la planète a un dosage (un peu de forêt, beaucoup de prairie, un soupçon de désert), qui décide de la couleur du sol, de l'herbe et des buissons. Entre deux mondes, on traverse de hautes herbes, des buissons, de jeunes arbres partis en éclaireurs. Les fauvettes mangent d'un côté et sèment de l'autre : elles déplacent les frontières. Les troupeaux marchent plus au large, et les éléphants partent du bord du désert.

**Les chemins des bêtes (v108).** Les points d'eau sont reliés par des pistes que les pas entretiennent. Un troupeau de zèbres et de gnous les parcourt toute l'année, en file, les petits derrière leur mère ; les cerfs et les dromadaires quittent leur coin pour aller boire, puis rentrent. On se croise en route et on s'arrête pour regarder. Autour de l'eau, plusieurs espèces boivent côte à côte.

**Le ciel et les climats (v109).** Chaque planète a son vent dominant, choisi pour que la carte ait un sens : la jungle du côté humide, le désert à l'abri de la pluie. Le versant au vent est vert et couvert de fougères, l'autre est blond et caillouteux ; sur les crêtes, les petits arbres poussent penchés. La brume descend dans les creux à l'aube, un nuage chapeau s'accroche aux sommets par grand vent, et des choucas jouent autour.

**Sous la surface (v110).** Le fond de la mer n'a plus de marches : sable, herbier, laminaires, roche, corail, tombant et abysse se mélangent selon la profondeur et l'endroit, dans les plantes, dans la couleur du sol et jusque dans la teinte de l'eau. Les milieux se parlent : les oursins broutent la forêt de laminaires, les loutres de mer mangent les oursins sur leur ventre et la forêt repousse. Des hippocampes dansent au matin dans l'herbier, et les gorettes font chaque soir le trajet du récif aux herbes, en file.

**Les petits mondes (v111).** À hauteur d'herbe, des tapis de mousse boivent, sèchent et reverdissent à la pluie. Des champignons sortent en une nuit, les vesses-de-loup soupirent, les gouttes grossissent au bout des feuilles, les font plier et tombent. On y croise des cloportes qui se roulent en boule, des sauterelles, une mante à l'affût, des ténébrions qui boivent la brume du désert la tête en bas et, de tout près, l'ours d'eau. On peut maintenant s'approcher davantage.

**Le grand soin (v112).** Revue des bêtes, des collisions et de la fluidité. Ce qui se trouve derrière l'horizon ne se dessine plus : jusqu'à deux tiers des arbres et presque tout le troupeau selon l'endroit. Les cloportes et les gorettes gardent leurs distances, les kangourous et les bernard-l'ermite posent leurs pattes au bon moment.

**La légèreté (v113).** Juste avant chaque image, on ne garde que ce que l'objectif peut voir : ni hors du cadre, ni derrière la courbure, bêtes, plantes, sol et eau compris. Trois à cinq fois moins de triangles au téléphone, pour une image identique au pixel près.

**Le regard (v114).** En balade, la caméra sait ce qui se passe : elle choisit la scène la plus rare et la mieux éclairée, trouve un angle dégagé, s'approche en douceur, suit la bête, reste, puis recule. Les trajets et les reliefs se passent en planant.

**Les liens (v115).** Chaque année a son climat, et tout s'enchaîne : la pluie fait l'herbe, l'herbe les faons, les faons les loups, et la peur du loup laisse pousser les jeunes arbres. Années à glands, grands printemps, loups solitaires. Le journal en trace les courbes, et la planète s'en souvient d'une visite à l'autre.

**Les gestes (v116).** Le corps a un poids : il s'élance, se retient, penche dans les virages. La tête part avant lui, on piétine pour se retourner, et un éléphant ne pivote plus comme un lapin. On se couche par l'avant, on se tourne avant de marcher, on ralentit en arrivant.

**Le temps long (v117).** La planète vieillit pour de bon. La lisière avance ou recule d'une année à l'autre, les boucles des rivières se déplacent en plaine, et trois vieux arbres portent un nom et un âge. Le journal garde un album : le même endroit, photographié une fois par an à la même saison. On peut y ajouter ses propres endroits (« Une photo d'ici, chaque année »).

**Le paysage sonore (v118).** On entend un pays avant de le voir : la mer, la forêt, la jungle ou la prairie arrivent du bon côté, et des voix appellent d'au-delà de la colline. À l'aube, au printemps et en été, les oiseaux entrent un par un, chacun à sa lumière. La neige étouffe les aigus et les échos. En ambiance automatique, la musique se tait dix mesures sur quarante-huit. Corrigé aussi : à la toute première image, le centre du regard n'était pas défini.

**Le paysage sonore (v118).** On entend un pays avant de le voir : la mer, la forêt, la jungle ou la prairie arrivent du bon côté, et des voix appellent d'au-delà de la colline. À l'aube, au printemps et en été, les oiseaux entrent un par un, chacun à sa lumière. La neige étouffe les aigus et les échos. En ambiance automatique, la musique se tait dix mesures sur quarante-huit. Corrigé aussi : à la toute première image, le centre du regard n'était pas défini ; et revenir sur une ancienne planète pouvait déplacer une région, à cause de l'île de la planète quittée.

**Le grand confort (v119).** La planète s'ouvre plus vite : le sol n'est peint qu'une fois, à la fin de la genèse, et les programmes graphiques se préparent tous ensemble pendant la construction. Sur téléphone, les boutons du haut ont la taille d'un doigt ; les poèmes et le plein écran passent dans les réglages. Les consignes tiennent en entier et suivent la taille de texte choisie.

**Les pattes au sol (v120).** Le lapin pousse, vole et retombe au lieu de glisser ; pingouins, gravelots et kangourous posent leurs pas. Les oiseaux se jettent dans le vide, planent, freinent avant de se poser, puis replient les ailes. Les arbrisseaux des lisières sont redessinés : un vrai houppier, un tronc fin, et le vent les berce sans les coucher. Tous les textes restent dans l'écran, sous la barre du haut, et se lisent sur fond clair (`txGarde`).

**Une vie entière (v121).** Chaque bête nommée retient où elle a passé ses saisons. Sa page propose « Le film de sa vie » : la caméra retourne sur ses lieux, dans l'ordre, le long d'un fil de lumière. « Suivre un petit » (menu) choisit un nouveau-né et garde un œil sur lui jusqu'au bout. Là où quelqu'un s'est endormi, des fleurs blanches poussent au printemps.

**Sous la terre (v122).** On zoome dans l'herbe, on zoome encore, et le sol s'ouvre sur une grande coupe à l'encre : terrier, maison du blaireau, fourmilière, racines d'un arbre, ou simple pré. Lapins, taupe, vers, larves, loir et ouvrières y vivent à l'heure et à la saison d'en haut ; la pluie descend jusqu'à la nappe, le gel s'arrête à une main de profondeur, les champignons relient les arbres. Dézoomer remonte. La 3D se met en pause dessous.

**Le ciel (v123).** De vraies étoiles à leur vraie place, la Voie lactée et dix constellations qui se dessinent quand on regarde le ciel au ras du sol (toucher le ciel lève les yeux) : Orion l'hiver, le Cygne l'été. Une année sur deux, une éclipse : l'ombre de la lune traverse la planète, la lumière tombe, les étoiles sortent. Et l'on voit monter le souffle de la mer sous les nuages qui se forment.

**Le rendez-vous (v124).** Une chose rare par vrai jour, annoncée à demi-mot : la fleur d'une nuit, la baleine bleue et son petit, la pluie d'étoiles, l'arbre à monarques. Aucun score ; si on la manque, elle revient un autre jour. Les fils des voyages (guêpiers, poussière, noix de coco, saumons, sternes) ne s'affichent plus d'eux-mêmes : on les demande dans le menu, et chacun dit son nom.

**Le grand ménage (v125).** Revue des 727 modèles un par un. Les ailes en planche deviennent de vraies ailes à plumes, les queues des éventails, les pattes en bâton gagnent cuisse, jarret et sabot, pour toutes les espèces d'un coup. Cornes du bouquetin redessinées, gouttes et flocons ronds et non plus carrés, l'aurore ne coupe plus l'écran quand on est dedans.

**La fluidité (v126).** Dans les réglages, « 📏 Mesurer la fluidité » : une minute, cinq vues, puis un relevé clair à copier (images par seconde, pire image, temps de calcul, nombre d'objets). Le mode automatique tient désormais compte du temps de calcul, et plus seulement du temps d'image. Les troupes sans personne ne sont plus parcourues au moment de dessiner.

**Les caractères (v127).** Le caractère écrit dans le journal se voit : le curieux s'approche le cou tendu, le prudent vérifie à gauche et à droite, le joueur gambade et invite son ami, le solitaire broute dos au troupeau, le tendre toilette son voisin. Chacun a un ami, gardé d'une visite à l'autre, et un coin préféré où il revient quand le soleil baisse.

**Le littoral et les marées (v128).** Toute la mer monte et descend, plus fort à la pleine et à la nouvelle lune. Elle découvre du sable mouillé, des algues, des mares où vivent étoiles, oursins, anémones et petits poissons. Les crabes sortent et marchent de côté, les bécasseaux courent devant la vague, le courlis plonge son bec entier dans le sable. Touchez la bande d'oiseaux : elle s'envole.

**La forêt qui se souvient (v129).** Une clairière ouverte par le grand vent se referme année après année, y compris entre deux visites : herbes, épilobes roses, ronces, bouleaux, puis chênes, fougères et jacinthes. Le rouge-gorge chante toujours du plus haut perchoir du moment. Un jour d'orage, le vieux bois s'ouvre et tout recommence. Touchez la souche : seize ans défilent en une demi-minute, légendés.

**Le concert du monde (v130).** La musique naît de ce qu'on regarde : grillons, cigales, grenouilles ou sabots donnent le tempo, les oiseaux se répondent, les petits brodent, la mer et les géants tiennent la basse, dans la gamme du lieu, de l'heure et de la saison. L'animal suivi devient soliste, et une petite lumière monte de celui qui joue. Automatique de près, ou tout le temps avec l'ambiance « Le concert du monde ».

**Le concert du monde (v130).** La musique naît de ce qu'on regarde : grillons, cigales, grenouilles ou sabots donnent le tempo, les oiseaux se répondent, les petits brodent, la mer et les géants tiennent la basse, dans la gamme du lieu, de l'heure et de la saison. L'animal suivi devient soliste, et une petite lumière monte de celui qui joue. Automatique de près, ou tout le temps avec l'ambiance « Le concert ».

**L'écume fine (v131).** Sur les plages très plates, l'écume garde une largeur constante et laisse derrière elle une dentelle, au lieu d'une grande nappe blanche.

**Le thème de la planète (v132).** Toute la musique vient désormais d'un seul air de seize mesures, romantique et rêveur. Chaque milieu lui donne sa gamme, son rythme et son instrument ; les saisons le colorent (ornements au printemps, tierces l'été, violoncelle et accords plus sombres l'automne, célesta l'hiver) ; les événements le citent : berceuse pour une naissance, lent et mineur pour un adieu, pressé pour une chasse, chœur pour une aurore. D'un lieu à l'autre, l'air continue là où il en était.

**Le nocturne (v133).** L'air de la planète est réécrit au piano, dans l'esprit d'un nocturne romantique : une longue, une brève, une longue, trois marches descendues, un bond d'octave. Larges arpèges à la main gauche, ornements, rubato, couplet mineur en automne, la nuit et dans la tempête. Chaque milieu change la main gauche (nocturne, valse, berceuse, choral, tempête) et l'instrument qui double le chant.

**La ballade de la planète (v134).** L'air devient une ballade : un couplet simple au piano, puis un refrain qui s'élève (mi, sol, do tenu) porté par les cordes et l'instrument du lieu, sur une basse qui descend marche à marche. Plus d'ornements qui recouvrent le chant. L'automne, le couplet passe en mineur et le refrain garde sa lumière.

**La ballade irlandaise (v135).** Un air de voyage original à trois temps, sur cinq notes, en A A B A. Flûte irlandaise et violon au chant, harpe qui balance, bourdon et bodhrán de loin. Au second tour, l'instrument du lieu mène. Le même air existe en mineur (nuit, désert, tempête, reprise d'automne), et les événements le citent.

**L'air du large (v136).** Un second air, parent du premier, pour la mer, les grands fonds, la montagne, la toundra et les migrations. Quand on change de lieu, la musique attend la fin de la phrase, et un trait de harpe ouvre la nouvelle tonalité.

**Le grain des instruments (v137).** Le violon a une caisse, la flûte une attaque de souffle, les notes tenues s'ouvrent puis s'allègent et ne traînent plus les unes sur les autres.

**Le mixage (v138).** Les 147 voix d'animaux ont été mesurées une à une et rapprochées (il y avait 30 dB d'écart entre le requin et le papillon). Quand une bête parle, la musique s'efface un instant.

**La légèreté, suite (v139).** Vues de loin, les bêtes gardent leurs sommets mais ne dessinent que les faces qui comptent, sans contour quand il serait plus épais qu'elles, et rien sous le pixel. Environ 10 % de triangles en moins sur la planète entière, sans différence à l'œil.

**L'arrivée (v140).** La planète entière d'abord, seule dans l'espace, avec son nom ; on descend vers elle, puis les boutons se posent. Un geste suffit pour arriver tout de suite. La génération attend un peu moins entre deux étapes.

**Les écrans (v141).** Chaque panneau vérifié de 320 à 2560 points de large, avec le texte normal et agrandi : boutons assez grands pour un doigt, pages vides du carnet lisibles, et tout grandit sur les très grands écrans.

**La marche (v142).** Les pattes suivaient un chronomètre ; elles suivent maintenant le chemin vraiment parcouru, avec un appui régulier : la patte posée reste où elle est. Jaguar, tapir, renne, bœuf musqué, gnou, zèbre, girafe, émeu, fennec, ratel, wombat, manchots… et tous les quadrupèdes de la première heure.

**Les regards (v143).** Quelqu'un court, crie ou passe au-dessus : les têtes se tournent de proche en proche, chacune à son heure, puis chacun reprend ce qu'il faisait. Et qui marche regarde où il va avant d'y tourner.

**Le toucher (v144).** On se touche sans se traverser : nez à nez pour se saluer, tête-bêche pour se gratter le dos, flanc contre flanc pour dormir, le côté contre un arbre qui tremble un peu. Chaque espèce connaît sa largeur et la portée de son museau. Moutons, cerfs, loups et renards. 3 pages, 3 haïkus.

**Des caractères pour tous (v145).** Éléphants, girafes, kangourous, capybaras, bœufs musqués, loups blancs et ours ont maintenant leurs envies : regarder au loin, faire un tour pour rire, se frotter à un arbre, saluer un ami du bout du museau (ou de la trompe), se coucher flanc contre flanc. Une seule couche pour toutes ces espèces ; elle lâche prise dès que le troupeau file. 3 pages, 3 haïkus.

**Les petits (v146).** L'agneau, le faon, l'éléphanteau, le girafon et les autres viennent près d'un grand, le regardent, puis essaient : trop haut, de travers, à contretemps. Chaque essai apprend un peu, et ceux qui portent un nom gardent leurs progrès en mémoire. Parfois les pattes s'emmêlent. 3 pages, 3 haïkus.

**Les vieux (v147).** L'âge se voit : pas plus court, tête plus basse, plus de temps pour se lever, davantage de siestes. Quand un vieux traîne, quelqu'un s'arrête et l'attend. Chez les moutons et les loups, le meneur âgé va un jour trouver le suivant, nez contre nez, et lui laisse la place ; le journal le raconte. 3 pages, 3 haïkus.

**Les rivières vivantes (v148).** Après de grosses pluies, la rivière sort de son lit et couvre les prés ; en se retirant, elle laisse du limon et l'herbe repart. Bancs de gravier dans les virages, découverts à eau basse, où court le chevalier guignette. Gués de grosses pierres plates. Bras morts en croissant, avec roseaux et nénuphars. 6 pages, 5 haïkus.

**Le sol (v149).** Les feuilles s'amassent au pied des arbres à l'automne ; la pluie, les vers et les champignons les défont, et l'arbre s'en nourrit au printemps. Les bêtes les bousculent en passant, merles, hérissons et sangliers y fouillent, cèpes et girolles y poussent après la pluie. Une nouvelle venue : la salamandre, les nuits mouillées. 6 pages, 5 haïkus.

**Les ciels (v150).** Chaque jour a le sien : cirrus peignés par le vent, ciel moutonné, et l'été une tour de nuages qui monte tout l'après-midi, s'étale en enclume, puis clignote la nuit sans un bruit. Des nuages en pile d'assiettes au-dessus des sommets, les jours de vent. Après la pluie, la terre fume, les arbres s'égouttent, la lumière est plus vive. 6 pages, 6 haïkus.

**La neige (v151).** Elle s'accumule derrière les troncs, coiffe les pierres, garde les pas jusqu'à la prochaine averse blanche et la place tiède des bêtes endormies. Au redoux, les pentes au soleil verdissent d'abord, les branches lâchent leur paquet, les glaçons s'égouttent, une boule de neige dévale parfois la montagne. Une nouvelle espèce : le bruant des neiges, dont la bande avance en roulant comme une vague. 8 pages, 7 haïkus.

**Les îles (v152).** Trois petites terres au large, chacune avec ses plantes et ses habitants : l'île aux palmes et ses fous à pieds bleus qui dansent puis plongent en flèche ; l'île rose, ses coussins d'armérie et ses otaries ; l'île au baobab et ses makis qui saluent le soleil les bras ouverts et passent en file, la queue levée. Un fou rend parfois visite aux voisins. Le relief d'avant ne change pas. 14 pages, 8 haïkus, 6 voix.

**Les profondeurs (v153).** Des algues géantes montent du fond et se couchent sur l'eau, la lumière descend entre elles, chaque demoiselle orange y tourne autour de son algue. Deux grottes ouvertes des deux côtés abritent un nuage de poissons de verre et une rascasse volante qui déplie ses voiles. Un banc de fusiliers voyage d'un fond à l'autre par le plus court chemin, en traversant les grottes. 5 espèces, 7 scènes, 7 haïkus.

**La promenade (v154).** Quand on ne touche à rien, la caméra se promène seule, au pas de la ballade : elle marche d'un lieu à son voisin, s'approche, tourne le temps d'une phrase, monte voir de haut et redescend. Elle préfère les chemins neufs, et laisse les rencontres prendre leur tour sans jamais couper un plan.

**Les histoires (v155).** En suivant un animal qui a un nom, on peut demander sa journée : la planète regarde ce qu'il fait, qui il croise, le temps qu'il fait, et l'écrit en quelques phrases, du matin au matin. Rien n'est inventé d'avance. Les douze dernières journées se relisent depuis le panneau.

**Les rendez-vous (v156).** Quelques moments rares, une fois par saison, annoncés tout bas : la course des petites tortues vers la mer une nuit de printemps, le bal des éphémères un soir d'été, le grand V des grues à l'automne, les trois soleils au lever d'un matin d'hiver, et parfois la lune rousse. Un bouton y emmène, un almanach se souvient de ceux qu'on a vus.

**Le carnet illustré (v157).** Chaque rencontre est dessinée d'après nature au moment où elle a lieu, à l'encre et à l'aquarelle, à partir de ce que l'on voit vraiment à l'écran. Les dessins se glissent dans le carnet du naturaliste et se feuillettent page après page.

**Les photos (v158).** L'appareil photo suspend le temps et ouvre un petit studio : le cadre (libre, carré, portrait, large, carte postale), la lumière (du moment, dorée, de lune, brume, souvenir, aquarelle), puis un tirage légendé. La carte postale est timbrée et tamponnée par la planète. Les douze dernières photos gardées restent accrochées dans « Mes cartes ».

**La grande révision (v159).** Chaque espèce a été regardée de près sur une planche, écoutée et suivie pendant plusieurs années simulées. Quand on suit une bête cachée, les arbres deviennent vraiment transparents (leur contour restait noir), et c'est vrai aussi des acacias, des eucalyptus, de la canopée, des saules, des bouleaux et des cerisiers. Onze voix nouvelles : moineau, mésange, huppe, courlis, bécasseau, grèbe, tétras, pic noir, faucon, crapaud, hamster. Les moineaux changent d'arbre et cherchent des graines toute l'année ; les troupeaux ne s'oublient plus debout dans un pré ; la guignette et les petits oiseaux des bois volent à une vitesse régulière. Environ un tiers de dessins en moins de près.

**Le calcul léger (v160).** Un filtre devant la carte graphique ne laisse passer que les ordres qui changent quelque chose : environ moitié moins d'ordres par image de près et à mi-distance, image identique au pixel près. Une douzaine de modules d'animation dont aucune bête n'est à l'écran se reposent trois pas sur quatre. Le tri des bêtes visibles écarte d'abord la face cachée. Le relevé de fluidité affiche la vraie version.

**Les longues contemplations (v161).** Quand personne ne touche l'écran pendant 45 secondes, la planète passe à 30 images par seconde ; un doigt posé, et elle redevient vive (réglage « Au repos »). Pendant une pause ou un endormissement terminé, elle ne se dessine presque plus. Batterie basse : le repos vient plus vite. L'écran reste allumé pendant une balade, une visite ou un endormissement, si le navigateur le permet. Démarrage un peu plus court.

**Le confort du pouce (v162).** Sur téléphone, le menu a son bouton en bas à droite, au-dessus de l'appareil photo et de la boussole. La pause s'ouvre depuis le bas et se range en trois onglets : Regarder, Souvenirs, Réglages. Le carnet montre d'abord les pages trouvées, avec une recherche et trois filtres ; son bouton Fermer reste toujours visible. Toutes les cibles font au moins 44 pixels.

**La météo (v163).** La pluie tombe de son nuage, penchée par le vent, fait des ronds sur l'eau et des couronnes au sol ; de loin on voit son rideau. Six temps nouveaux : averse, giboulée (la grêle rebondit), déluge, bruine, grands flocons sans vent, trombe marine. L'orage a sa tour et son enclume, l'éclair se ramifie et reprend, le nuage s'allume de l'intérieur. Le sable arrive en mur, le blizzard soulève sa poudrerie. Le ciel et le sol s'assombrissent sous la pluie.

**Les corps expressifs (v164).** Chaque oreille bouge seule (mouton, loup, cerf, renard, ours, laie, dromadaire, lynx, écureuil, hérisson, lapin) : dressée vers ce qui bouge, couchée dans la course, en veille pendant le sommeil, agitée par les mouches l'été. Les flancs battent après l'effort, la queue chasse les mouches et se lève dans la fuite.

**Les démarches (v165).** Chaque espèce a son pas : l'ours roule des épaules, le cerf rebondit et s'arrête net pour écouter, le loup et le renard portent la tête basse, la laie trottine, le lynx glisse. On s'élance d'un ressort et on s'arrête comme on est fait.

**Les gestes du quotidien (v166).** S'étirer, se secouer du museau à la queue, humer le vent, se laver, ruminer, se gratter le ventre assis : chaque espèce a ses gestes et sa façon de les faire, et les oreilles suivent.

**Grandir (v167).** Les petits d'une même portée jouent à se battre : le salut coudes au sol, la poursuite, le corps à corps où l'un roule sur le dos, puis on échange. Quand un renardeau, un ourson ou un louveteau est grand, il touche une dernière fois le museau de sa mère, s'en va, s'arrête et se retourne. Le journal s'en souvient.

**Les liens (v168).** Renards, loups et loups blancs vivent en couple d'une année à l'autre : ils se retrouvent, dorment l'un contre l'autre, et le survivant reste seul un temps. Chaque bête nommée a aussi un rival, toujours le même : on se regarde, on marche côte à côte, l'un baisse la tête, personne n'est blessé.

**Les meneurs (v169).** Chaque troupeau a quelqu'un qui choisit le chemin, à sa manière : loin, tout près, vers la meilleure herbe. Les éléphants votent avant de partir, et la première se retourne pour compter les siens. Quand l'âge vient, la place se donne nez contre nez, chez les éléphants, les girafes, les capybaras, les loups blancs et les cerfs.

**La mémoire des lieux (v170).** Les sentiers usés par les pas restent d'une visite à l'autre. Chaque troupeau a son arbre pour la pluie et le grand soleil, et la terre s'y creuse. Là où la meute a pris une bête, on s'arrête, on regarde et on fait le tour, plusieurs années de suite ; l'herbe y pousse plus haut.

**Les langages (v171).** Une alerte passe d'une espèce à l'autre : le geai voit le renard, le mouton comprend, puis la biche, puis le lapin. Le cri n'est pas le même pour le ciel et pour le sol. Un geai menteur finit par ne plus être cru. Les loups blancs se répondent de loin, et chaque bête a sa voix.

**Les lignées (v172).** Un petit tient de sa mère et de son père : la robe, la taille, le caractère, parfois celui d'une grand-mère. La page de chaque vie montre sa famille en arbre, et le journal garde les plus longues lignées. Les ancêtres ne s'effacent plus tant que quelqu'un descend d'eux.

**Moins de mots (v173).** La planète n'annonce plus ce qu'elle fait. Les pages du carnet s'écrivent sans bruit : un point ocre sur le menu suffit. Les poèmes prennent leur temps et ne se bousculent plus avec les messages, qui se posent sur l'image sans carton. Sur huit minutes, 18 textes au lieu de 125. Réglages, « Messages » : rares ou tous.

**Les climats (v174).** La planète n'a plus un seul temps pour tout le monde. Il ne neige jamais sur la savane, le bush, la jungle, la mangrove ni le désert ; la neige s'arrête à leurs bords, par taches. La savane a sa saison sèche et sa première pluie, le bush ses orages sans eau et sa poussière rouge, la jungle sa pluie de quatre heures, le désert ses fleurs d'après l'averse, le rivage sa brume. De près, la ligne du haut dit où l'on est ; Menu, « Les climats », explique chacun.

**Descendre (v175).** Une petite échelle au bord de l'image : la planète, l'herbe, la terre (ou la mer). Elle montre où l'on est et ce qu'il y a juste dessous ; on touche, on y va. Au doigt, on zoome dans l'herbe : le sol se soulève un peu, s'ouvre si l'on insiste, se referme si l'on s'arrête. S'il y a de la roche ou de la glace, la terre s'ouvre juste à côté.

**Le climat qui change (v176).** Les années sèches et les années de pluie se suivent. Les lacs le montrent : la rive recule et laisse une vase craquelée, ou l'eau monte dans l'herbe.

**Les forêts qui marchent (v177).** Une forêt sème d'un côté et perd ses vieux arbres de l'autre. D'une année à l'autre, elle se déplace, et la planète s'en souvient.

**Après la crue (v178).** Les crues emportent des troncs et les posent plus bas, où ils blanchissent. Dans les bras morts, des petits poissons attendent que l'eau revienne.

**Le grand large (v179).** Deux grands courants portent des radeaux d'algues et leurs passagers. Au printemps le plancton fleurit ; le poisson, les oiseaux et les baleines s'y retrouvent.

**La pluie, à hauteur d'insecte (v180).** Au ras du sol, chaque goutte tombe, s'écrase et fait une couronne. Après l'averse, l'herbe garde ses gouttes un moment.

**Les équilibres (v181).** Beaucoup de lapins attirent des renards ; trop de renards, et les lapins se font rares. Alors les fleurs reviennent.

**La matière des sols (v182).** L'herbe a ses touffes, le sable ses rides, la terre ses cailloux, la roche ses fissures, la neige ses vagues : le sol est dessiné au trait, comme les bêtes et les arbres, de près comme de loin.

**La ballade du monde (v183).** Le même air, porté autrement : gigue au printemps, notes tenues l'automne, presque rien l'hiver ; la montagne répond. Quand il est fini, il se tait vraiment.

**Près et loin (v184).** La montagne renvoie les cris, la neige crisse sous les pas, les branches s'égouttent après l'averse, le vent siffle sur les sommets.

**La couleur des soirs (v185).** L'air garde la mémoire du jour : rose après la pluie, braise dans la poussière, pastel au pôle. Par grand froid, un anneau et deux faux soleils.

**La nuit, tout près (v186).** L'été, des nuages de glace brillent en bleu à minuit. L'hiver, la pleine lune éclaire la neige. Et les yeux des bêtes luisent dans le noir.

**Le film de l'année (v187).** Menu, « L'année en un plan » : un seul endroit, quatre saisons en deux minutes, sans une coupure. Toucher l'écran l'arrête.

**La grande révision (v188).** Plus de taches blanches quand de petits nuages passent entre l'œil et le sol ; des sols plus nets et moins coûteux à dessiner ; un peu de calcul rendu.

**Chaque sol a son dessous (v189).** La coupe dépend de l'endroit : pays, eau et arbres voisins, galeries tirées au sort, quatorze habitats. L'échelle n'a plus de texte et ne gêne plus le doigt.

**Le dessous de tout (v190).** Fonds marins (sable, récif, roche, abysses), banquise, glacier, lac, volcan, geyser, grottes et plage ont leur coupe. Sous l'eau, on insiste vers le fond et il s'ouvre.

**Plus léger encore (v191).** Les troupes hors de vue de quatre modules de plus se reposent, et ce qui ne bouge pas ne remesure plus le sol à chaque image.

**Tout près (v192).** Le bouquetin a enfin des oreilles, celles du blaireau bougent, et le nuage des sommets épouse la montagne au lieu d'y poser des assiettes.

**Les gestes (v193).** La bulle de suivi ne gêne plus le doigt, les boutons autour deviennent de petits ronds, et un panneau invisible qui avalait les touches a disparu.

**Le calme (v194).** Moins de messages et plus de haïkus, qu'on retrouve ensuite ; le carnet du naturaliste s'ouvre par chapitres.

**Les mêmes bêtes (v195).** Le terrier qu'on ouvre est celui de quelqu'un : suricates, marmottes, blaireau, fennec, gerboises, wombat et hamsters y entrent, y dorment et en sortent en même temps qu'en surface. Ailleurs, un lit vide.

**De porte en porte (v196).** Sous terre, au bord de la coupe, on continue de glisser : le terrier voisin arrive, puis la berge, la plage et le fond de la mer, sans remonter. Une petite flèche le rappelle au bord.

**Le voyage de l'eau (v197).** Quand la goutte que l'on suit s'enfonce, on descend avec elle : entre les cailloux et les racines, jusqu'à la nappe, puis de voisin en voisin jusqu'à la berge. Au pied d'un arbre, une racine la boit.

**Le temps long (v198).** D'une année à l'autre, les racines descendent jusqu'à la nappe, les terriers gagnent une chambre tous les deux ans, la grotte s'agrandit et ses stalactites s'allongent. Quand on revient, un trait pâle montre où la terre s'arrêtait.

**Le marais et la tourbière (v199).** Un creux de la plaine garde son eau : coussins de sphaigne, mares noires, linaigrettes, droséras qui se referment sur une mouche, sarracénies. Des grues cendrées y marchent, y dansent au printemps, y dorment debout, partent aux premiers froids et reviennent. Brume à l'aube, feux follets par les nuits douces. Dessous, la tourbe garde tout : un chêne de cinq mille ans, les bois d'un grand cerf, des pollens. La lisière se fond dans le pré. L'empreinte des couleurs du sol change donc ; celles du relief et des arbres, non.

**La haute montagne (v200).** L'été, l'alpage fleurit au-dessus des sapins (edelweiss, gentianes, rhododendrons) et des névés tiennent dans les creux jusqu'à l'automne. Une volée de chocards joue autour du sommet, un tichodrome grimpe la paroi en ouvrant ses ailes rouges, les bouquetins vont lécher le sel de la falaise. Au lever du soleil, une mer de nuages noie les vallées et laisse la montagne en île. L'hiver, une avalanche descend parfois au loin, là où il n'y a personne.

**La mer profonde (v201).** Au-dessus de la grande fosse, zoomer encore ne mène plus sous le sable mais dans l'eau, sur quatre mille mètres : la lumière et ses sardines, le crépuscule des lanternes et des cténophores, puis le noir, où chacun porte sa lampe (grandgousier, baudroie, poisson-dragon, vampire, méduse couronnée qui appelle quand on touche l'eau). Un cachalot descend, trouve le calmar géant, remonte souffler. Tout en bas, un village vit sous une baleine tombée. La profondeur s'affiche en petit ; en balade, la vue descend toute seule.

**La musique des lieux (v202).** Un seul air, celui de la ballade, et d'autres mains selon l'endroit : concertina sur le rivage, cornemuse irlandaise en montagne, ocarina et kalimba au chaud, boîte à musique sous les racines, tambour d'acier dans la grotte, verre dans la glace, violoncelle sous le volcan, choeur dans les grands fonds. Sous la terre et sous l'eau, le son s'étouffe ou résonne, et s'assombrit avec la profondeur. La flûte et le violon gardent la prairie, la forêt et les saisons. Volumes équilibrés par mesure, non jugés à l'oreille.

**À votre oreille (v203).** Chaque instrument de la ballade s'écoute d'un toucher ; celui qu'on écarte laisse l'air à un autre, partout sur la planète.

**De l'air entre les troupeaux (v204).** Quand deux troupes se croisent, chacune fait un détour. On ne pousse que ceux qui marchent.

**Les échelles (v205).** Les tétras rapetissent, zèbres et gnous grandissent, le jaguar n'est plus plus grand qu'eux.

**La vue dégagée (v206).** Un arbre devant ? On voit à travers ; et si personne ne touche à rien, la caméra fait un pas de côté.

**Le fil d'une vie (v207).** Le soir, les siens viennent contre celui qu'on suit ; quand il s'endort pour de bon, on suit son petit ; la visite d'après commence près de lui.

**Se laisser approcher (v208).** Le curieux vient voir, le timide s'écarte si l'on arrive trop vite, et l'on finit par être connu.

**Les traces (v209).** Plumes, touffes de poils, noisettes ouvertes, nids tombés : touchez-les, on va voir qui est passé.

**Les grandes rencontres (v210).** Rarement, deux espèces s'arrêtent l'une devant l'autre et se regardent longtemps. Rien ne l'annonce.

**Le ciel de nuit (v211).** L'étoile du berger, une comète tous les quatre ans, et les étoiles filées quand on garde les yeux levés.

**Vivre dans les nuages (v212).** Touchez un nuage : on monte au-dessus de la mer de nuages, avec les martinets et les oies.

**La forêt se souvient (v213).** L'arbre tombé nourrit la mousse, les champignons, puis de jeunes arbres en ligne sur son dos.

**L'heure bleue (v214).** Un mode très lent, sans un mot, qui suit le soir autour de la planète.

**Les haïku reviennent (v215).** Un haïku toutes les quarante à soixante-dix secondes environ, qui reste seize secondes ; un évènement sans poème ne lui prend plus sa place.

**Savoir où l'on plonge (v216).** Le bouton du sol est une petite coupe de l'endroit regardé : sable, terre rouge, glace, corail, volcan, et l'habitant du terrier s'il y en a un.

**Un écran plus calme (v217).** Plus de bandeau : le lieu et l'heure sont posés sur le ciel, et tout s'efface après cinq secondes sans toucher.

**Des haïku à leur place (v218).** Cent treize haïku nouveaux, choisis d'après la bête qu'on suit, le pays, l'heure et la saison.

**Trouver sans chercher (v219).** Des martinets tournent autour du nuage où l'on peut monter, une trace fraîche luit, l'étoile du berger mène à l'heure bleue. Le ciel se touche aussi.

**La fluidité (v220).** Vue de loin, la vie se calcule une image sur deux.

**Les gestes (v221).** On se tourne vers où l'on va au lieu de glisser de côté, les tout petits virent en courbe, une patte reste en suspens quand quelque chose bouge. L'aigle plane pour de bon : il penche dans le virage et ne suit plus les bosses du sol, comme tout ce qui vole. L'allègement de la v220, qui saccadait les vols vus de loin, est retiré.

**Les regards (v222).** Les têtes suivent l'oiseau qui passe, les petits cherchent leur mère des yeux, et l'on regarde ce que l'autre regarde. Un loup au loin se sait avant de se voir.

**Apprendre (v223).** Le grand s'arrête et regarde l'essai, vient nez contre nez quand c'est raté, et les autres petits apprennent en regardant.

**Les sous-sols habités (v224).** On voit passer au-dessus les bêtes qui sont vraiment là, la terre tombe en miettes, la pluie s'installe au fond, le gel descend, les nids respirent au printemps.

**Les rivières changent (v225).** Un bras mort se resserre, les roseaux le prennent, puis l'herbe et les fleurs, en treize ans.

**Après le feu, après la crue (v226).** Le feu, la crue et l'avalanche laissent une marque qui change pendant neuf ans.

**Des années différentes (v227).** Papillons, puis coquelicots, puis mulots, puis chouettes : quatre années qui s'enchaînent, et trois tranquilles.

**L'album des saisons (v228).** Le même endroit photographié à chaque saison, à feuilleter du doigt dans le journal.

**La banquise (v229).** La calotte polaire n'est plus un disque blanc : des plaques, des fissures bleues, de la neige soufflée, un bord cassé et des crêtes de pression. Elle monte et descend avec la marée.

**Le vol (v230).** Hirondelles, mouettes, moineaux, oies et flamants battent chacun à leur rythme. Envol et atterrissage ont leur propre geste.

**Les transitions (v231).** Les objets fixes gardent une orientation stable ; plus de sauts d'une image à l'autre.

**La caméra (v232).** Quand un obstacle passe devant, la caméra fait un pas de côté avec de l'élan au lieu d'un à-coup.

**Une journée entière (v233).** Depuis la page de vie d'un animal, on peut passer une journée avec lui, de l'aube à la nuit. Le soleil ralentit, son chemin s'allume le soir, et le récit reste dans sa page.

**Les caractères (v234).** Le caractère se voit de loin : démarche, port de tête, distance au groupe.

**Les territoires (v235).** Bornes odorantes des loups et des renards, arbres griffés de l'ours, demi-tour devant une borne fraîche, chacun son tour à la mare d'été.

**Les vieux jours (v236).** Le troupeau ralentit pour l'ancien. Après lui, sa place reste vide un temps, et un ami vient s'y coucher à côté.

**La mer s'en va (v237).** À marée basse, des mares et une laisse de mer sur tous les rivages, et des huîtriers pies qui y cherchent à manger.

**Les grands fonds (v238).** Quinze lieux au large, de cinq sortes : canyon, grand arbre coulé, cheminées chaudes, jardin d'éponges de verre, plaine aux concombres. Chimères et grenadiers y passent.

**La nuit vivante (v239).** Dans chaque troupeau quelqu'un veille debout et se fait relever. Les nuits d'été, des lucioles se posent sur les dormeurs. Le matin, on se réveille l'un après l'autre.

**La musique du lieu (v240).** La ballade suit ce que l'on regarde : orchestre de loin, un seul instrument de près, berceuse pour une bête endormie, pas plus vif quand elle court, et l'instrument de l'animal que l'on suit.

**La vue dégagée (v241).** La caméra contourne aussi les grosses bêtes qui passent devant ; trois grandes plantes oubliées deviennent transparentes comme les arbres.

**Chacun son tour (v242).** À la mare d'été, les plus grands boivent d'abord, les petits attendent à quelques pas. Personne n'est chassé.

**Les pattes dans la pente (v243).** Le corps suit la pente en travers : l'écart au sol entre les pattes est divisé par deux environ.

**Chacun a son corps (v244).** Les bêtes, les troncs et les rochers se traversent beaucoup moins.

**S'ouvrir plus vite (v245).** Les matières sont demandées toutes ensemble à la carte graphique avant la première image.

**Le téléphone (v246).** Le temps accéléré ne multiplie plus le calcul, les sons se préparent sur un autre fil, et le relevé de fluidité indique la vitesse et l'état du téléphone.

**Cygnes et manchots (v247).** Les cygnes nagent côte à côte sans se rentrer dedans. Par beau temps, les manchots se dispersent sur la glace.

**Musique et voix.** Quatorze ambiances calculées en direct (prairie, forêt, rivage, savane, désert, montagne, banquise, sous la mer, nuit, aurore, tempête…) suivent le lieu, l'heure et le temps ; chacune a ses instruments, son mode et un thème qui revient en variant. On peut aussi en fixer une dans le menu. Chaque espèce a sa voix, placée à gauche ou à droite selon l'endroit où se trouve la bête : on l'entend en s'approchant, ou en la touchant. Trois réglages séparés : musique, nature, animaux. Le son démarre au premier geste, même pendant le chargement (les navigateurs l'interdisent avant). Plein écran : bouton ⛶ ou touche F.


`index.html` est **généré** depuis `jeu.html` (les deux pages partagent tout le code) : après chaque modification de `jeu.html`, lancer `python3 tools/build_contemplation.py`.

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

Le jeu tient dans un seul fichier, `jeu.html`. La bande-annonce (`lordsheep_intro.mp4`, 720p, 12 Mo) se lance depuis le menu. Les sauvegardes sont stockées dans le navigateur (localStorage).

## Licence

AGPL-3.0, voir [LICENSE](LICENSE).
