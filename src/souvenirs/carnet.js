/* --- La page Contemplation : accueil, pause, carnet du naturaliste --- */
const BOOK = [
  [
    'sheep',
    '🐑',
    'Le mouton',
    'Le troupeau suit son meneur de pré en pré, dort serré la nuit, et les agneaux naissent au printemps.',
    'Dans les prés'
  ],
  ['rabbit', '🐇', 'Le lapin', 'Il grignote l’herbe en fleur et détale au moindre bruit.', 'Dans les prés'],
  ['deer', '🦌', 'Le cerf et la biche', 'La harde broute à l’orée des bois, s’élance parfois, et dort la nuit.', 'À l’orée des forêts'],
  ['fox', '🦊', 'Le renard', 'Il dort en boule le jour et chasse les lapins la nuit. Il en rate beaucoup.', 'La nuit, près des bois'],
  ['wolf', '🐺', 'Le loup', 'La meute dort le jour, chasse au crépuscule, puis chante à la lune.', 'La nuit, en meute, près des forêts'],
  ['bear', '🐻', 'L’ours', 'Il se dresse pour humer l’air, pêche au bord de l’eau en été et hiberne l’hiver.', 'Le jour, sur les hauteurs'],
  ['camel', '🐪', 'Le dromadaire', 'Patient comme le sable. Aux heures chaudes, il se couche et rumine.', 'Dans le désert'],
  ['peng', '🐧', 'Le manchot', 'Il se dandine, puis glisse sur le ventre.', 'Sur la banquise'],
  ['frog', '🐸', 'La grenouille', 'Elle saute de la rive à l’eau, très sérieuse.', 'Au bord de l’eau, hors de l’hiver'],
  ['duck', '🦆', 'La cane et ses canetons', 'Les petits la suivent en file et grandissent avec l’été.', 'Sur les lacs'],
  ['swan', '🦢', 'Le cygne', 'Toujours par deux.', 'Sur les lacs'],
  ['whale', '🐋', 'La baleine', 'Elle remonte souffler, puis replonge pour longtemps.', 'En haute mer'],
  ['dolph', '🐬', 'Le dauphin', 'Il saute, juste parce que c’est possible.', 'En haute mer'],
  ['fish', '🐟', 'Le poisson sauteur', 'Un bond, un plouf.', 'Partout dans l’eau'],
  [
    'birds',
    '🐦',
    'Les oiseaux',
    'En V au printemps et à l’automne ; ils se posent pour picorer et dorment dans les arbres.',
    'Dans le ciel'
  ],
  ['owl', '🦉', 'La chouette hulotte', 'Elle dort le jour. La nuit, elle chante à deux et vole sans un bruit.', 'Dans les arbres, la nuit'],
  [
    'vole',
    '🐭',
    'Le mulot',
    'Il sort de son trou au crépuscule, grignote, se dresse, et file au moindre souffle.',
    'Dans les prés, du soir au matin'
  ],
  ['bat', '🦇', 'La chauve-souris', 'Des zigzags au crépuscule.', 'Au crépuscule, hors de l’hiver'],
  ['crow', '🐦‍⬛', 'Le corbeau', 'Malin et bavard. Il voyage volontiers sur le dos des moutons.', 'Près des forêts'],
  [
    'eagle',
    '🦅',
    'L’aigle royal',
    'Il tourne très haut, puis tombe comme une pierre. Il craint une seule chose : les corbeaux.',
    'Dans le ciel, le jour'
  ],
  ['heron', '🪿', 'Le héron', 'Immobile dans l’eau peu profonde, il harponne les poissons.', 'Sur les rivages tranquilles'],
  ['squirrel', '🐿️', 'L’écureuil', 'Il file d’arbre en arbre et enterre des noisettes à l’automne.', 'Dans les forêts, le jour'],
  ['hog', '🦔', 'Le hérisson', 'Il trottine la nuit et se met en boule quand le renard approche.', 'La nuit, à l’orée des bois'],
  ['boar', '🐗', 'Le sanglier', 'La laie retourne la terre. Ses marcassins la suivent en file.', 'À l’orée des bois'],
  ['woodpecker', '🪵', 'Le pic vert', 'Il tambourine sur les troncs et vole en festons d’un arbre à l’autre.', 'Dans les forêts, le jour'],
  ['otter', '🦦', 'La loutre', 'Elle nage, pêche, fait la planche et du toboggan sur les berges.', 'Sur les lacs et les rivières'],
  ['lizard', '🦎', 'Le lézard', 'Il prend le soleil sur le sable et file sous sa pierre quand une ombre passe.', 'Dans le désert, le jour'],
  ['beaver', '🦫', 'Le castor', 'Toujours affairé.', 'Près des rivières'],
  ['bf', '🦋', 'Le papillon', 'Il hésite entre deux fleurs et se pose un instant.', 'Les jours de printemps et d’été'],
  ['bee', '🐝', 'L’abeille', 'Elle fait sa tournée des fleurs en bourdonnant.', 'Les jours de printemps et d’été'],
  ['ff', '✨', 'La luciole', 'De petites lanternes dans l’herbe.', 'Les nuits d’été'],
  ['bio', '💠', 'Le plancton lumineux', 'La mer s’allume de petites étoiles bleues.', 'La nuit, près des côtes'],
  ['fog', '🌫️', 'La brume du matin', 'Elle dort encore dans les vallées quand le jour se lève.', 'À l’aube'],
  ['rainbow', '🌈', 'L’arc-en-ciel', 'La pluie dit merci au soleil.', 'Une averse au soleil'],
  ['aurora', '🌌', 'L’aurore australe', 'Le ciel danse en vert et en violet.', 'Au pôle Sud, toujours dans la nuit'],
  ['shoot', '🌠', 'L’étoile filante', 'Le vœu, on le garde pour soi.', 'La nuit, en levant les yeux'],
  ['s_ride', '🐑', 'Le passager', 'Un corbeau voyage sur le dos d’un mouton.', 'Scène : un corbeau et un troupeau'],
  ['s_scav', '🦴', 'Les charognards', 'Les loups partis, les corbeaux se servent dans les restes.', 'Scène : après la chasse des loups'],
  ['s_mob', '🦅', 'Houspillé', 'Les corbeaux chassent l’aigle de leur ciel.', 'Scène : des corbeaux et un aigle'],
  [
    's_mobowl',
    '🦉',
    'Le réveil de la chouette',
    'Les corbeaux ont trouvé la chouette endormie.',
    'Scène : des corbeaux, le jour, près d’une chouette'
  ],
  ['s_eagle', '🐇', 'Le piqué', 'L’aigle fond sur un lapin.', 'Scène : l’aigle au-dessus des prés'],
  ['s_heron', '🐟', 'Le harpon', 'Le héron attrape un poisson.', 'Scène : un héron au bord de l’eau'],
  ['s_heronfly', '🐻', 'Dérangé', 'Un gros animal passe : le héron s’envole.', 'Scène : un ours ou un loup près d’un héron'],
  [
    's_squirrel',
    '🦊',
    'Là-haut !',
    'L’écureuil file dans son arbre et gronde le renard.',
    'Scène : un écureuil au sol, un renard qui passe'
  ],
  ['s_hog', '🦔', 'En boule', 'Le hérisson se met en boule devant le renard.', 'Scène : la nuit, un renard et un hérisson'],
  ['s_gulls', '🐬', 'Le banquet des mouettes', 'Les mouettes suivent les dauphins.', 'Scène : des mouettes au-dessus des dauphins'],
  [
    's_drink',
    '💧',
    'L’abreuvoir',
    'Les bêtes descendent boire à la rivière.',
    'Scène : une harde, un troupeau ou la meute au bord de l’eau'
  ],
  ['s_shelter', '☔', 'Sous l’arbre', 'Il pleut : on s’abrite sous les branches.', 'Scène : une averse sur un troupeau'],
  ['s_shade', '🌳', 'La sieste à l’ombre', 'Midi en été : tout le monde à l’ombre.', 'Scène : un midi d’été'],
  [
    's_prints',
    '🐾',
    'Des traces',
    'La neige et le sable gardent la mémoire des pas.',
    'Scène : des bêtes qui marchent dans la neige ou le sable'
  ],
  ['s_breath', '❄️', 'Le souffle', 'Les matins d’hiver, le souffle des bêtes fume.', 'Scène : un matin d’hiver'],
  ['s_wallow', '🐗', 'Bain de boue', 'La laie se roule dans une flaque.', 'Scène : une flaque après la pluie, des sangliers'],
  ['s_bath', '🐦‍⬛', 'Le bain du corbeau', 'Un corbeau éclabousse dans une flaque.', 'Scène : une flaque, des corbeaux'],
  ['s_scratch', '🐻', 'Le grattoir', 'L’ours se gratte le dos contre un arbre.', 'Scène : un ours près des arbres'],
  ['s_drum', '🪵', 'Toc toc toc', 'Le pic vert tambourine.', 'Scène : un pic vert sur son tronc'],
  ['s_otter', '🐟', 'La planche', 'La loutre mange son poisson sur le dos.', 'Scène : une loutre qui pêche'],
  ['s_slide', '🦦', 'Le toboggan', 'La loutre glisse sur la berge.', 'Scène : des loutres qui jouent'],
  ['s_lizard', '🦎', 'Une ombre passe', 'Le lézard file sous sa pierre.', 'Scène : l’aigle ou un dromadaire près d’un lézard'],
  [
    's_duet',
    '🦉',
    'Le duo',
    '« Hou-hou-houuu ! » « Kiwitt ! » Deux chouettes se répondent dans la nuit.',
    'Scène : deux chouettes, la nuit'
  ],
  [
    's_owlhunt',
    '🐭',
    'Ailes de velours',
    'La chouette fond sur un mulot sans faire un bruit.',
    'Scène : une chouette qui guette un pré, la nuit'
  ],
  [
    's_mouse',
    '🦊',
    'Le renard mulote',
    'Il écoute, la tête penchée, puis bondit et plonge le museau.',
    'Scène : un renard près des trous de mulots'
  ],
  ['s_vole', '🐭', 'Sauve qui peut', 'Le renard approche : les mulots filent à leur trou.', 'Scène : un renard au pré, des mulots'],
  ['s_eaglefish', '🐟', 'Serres en avant', 'L’aigle arrache un poisson à la surface de l’eau.', 'Scène : l’aigle au-dessus de l’eau'],
  [
    's_steal',
    '🦦',
    'Le voleur de poisson',
    'L’aigle fonce sur la loutre, qui lâche son poisson.',
    'Scène : une loutre qui mange, un aigle qui passe'
  ],
  [
    'vent',
    '🍃',
    'Le coup de vent',
    'Des filets de vent qui ondulent, bouclent et filent ; l’herbe, les arbres et les nuages suivent.',
    'Un jour de grand vent, surtout en automne'
  ],
  [
    'orage',
    '⛈️',
    'L’orage',
    'Un éclair, on compte… et le tonnerre roule. Tout le monde s’abrite.',
    'Au printemps et en été, sous les nuages'
  ],
  [
    'blizzard',
    '🌨️',
    'Le blizzard',
    'La neige file à l’horizontale ; le monde devient blanc et les bêtes se serrent sous les arbres.',
    'En hiver'
  ],
  [
    'sable',
    '🏜️',
    'La tempête de sable',
    'Un voile ocre avance sur le désert : les dromadaires s’agenouillent, les lézards se cachent.',
    'Dans le désert'
  ],
  ['s_ebroue', '💦', 'La secousse', 'Elle part du museau et finit au bout de la queue.', 'Près d’une bête au repos'],
  ['s_toilette', '🐾', 'La toilette', 'La patte d’abord, la joue ensuite.', 'Près d’un renard, d’un loup ou du lynx'],
  ['s_ventre', '🐻', 'Le ventre de l’ours', 'Assis dans l’herbe, il se gratte, sans se presser.', 'Près d’un ours au repos'],
  ['s_hume', '👃', 'Lire le vent', 'Le nez se lève, cherche à gauche, puis à droite.', 'Près d’un cerf, d’un loup ou d’un ours'],
  [
    's_luttejeu',
    '🤼',
    'Pour de rire',
    'Les coudes au sol, la queue en l’air : c’est une invitation.',
    'Deux petits d’une même portée, renardeaux ou louveteaux'
  ],
  [
    's_departregard',
    '🍃',
    'Le regard en arrière',
    'Grand, enfin. Il s’en va, s’arrête, se retourne une fois.',
    'Quand un renardeau, un ourson ou un louveteau a grandi'
  ],
  [
    's_lzdefi',
    '👁️',
    'Les rivaux',
    'Ils se regardent, marchent côte à côte. L’un baisse la tête. Personne n’est blessé.',
    'Deux bêtes de même force, toujours les mêmes'
  ],
  [
    's_lzretrouve',
    '💞',
    'Les retrouvailles',
    'Séparés un moment, ils se saluent comme après un long voyage.',
    'Un couple de renards ou de loups'
  ],
  ['s_lzdort', '🦊', 'Dormir à deux', 'Roulés l’un contre l’autre, tout le jour.', 'Un couple de renards, en plein jour'],
  [
    's_mnvote',
    '🐘',
    'Le vote du départ',
    'Avant de partir, chacun se tourne vers le chemin qu’il préfère. Puis tous vers le même.',
    'Les éléphants, quand ils ont fini de brouter'
  ],
  [
    's_mncompte',
    '👀',
    'Elle les compte',
    'La première s’arrête, se retourne, attend le dernier.',
    'Un troupeau d’éléphants qui s’étire en marchant'
  ],
  [
    's_mnreleve',
    '👣',
    'Une autre marche devant',
    'Nez contre nez, la place est donnée. L’ancienne suivra.',
    'Quand celui ou celle qui mène a vieilli'
  ],
  [
    's_lmarbre',
    '🌳',
    'Leur arbre',
    'Quand il pleut, ils vont toujours sous le même. La terre s’y est creusée.',
    'Un troupeau à l’abri de la pluie ou du soleil, après quelques averses'
  ],
  [
    's_lmmefie',
    '🌾',
    'Ici, on ne vient plus',
    'Il s’est passé quelque chose. On s’arrête, on regarde, on fait le tour.',
    'Là où la meute a chassé, les années qui suivent'
  ],
  [
    's_lgsol',
    '📣',
    'Un mot pour tous',
    'Le cri dit : « ça marche ». Le voisin comprend, et répète dans sa langue.',
    'Un renard, un lynx ou des loups près d’un pré, le jour'
  ],
  ['s_lgciel', '🦅', '« Ça vole »', 'Ce cri-là fait lever les yeux, pas tourner la tête.', 'Quand l’aigle plonge'],
  [
    's_lgmenteur',
    '🤥',
    'Le geai menteur',
    'Il a crié trop souvent pour rien. On ne se retourne même plus.',
    'Un geai qui s’ennuie, et des voisins patients'
  ],
  ['s_lgrepere', '👁️', 'Découvert', 'Tout le pré le regarde. Il s’assoit, l’air de rien.', 'Un chasseur dont l’approche a été criée'],
  [
    's_lgreponse',
    '🌙',
    'La réponse',
    'La meute hurle. Très loin, dans la neige, les loups blancs répondent.',
    'La nuit, quand les loups hurlent'
  ],
  [
    's_lnfamille',
    '🌳',
    'De mère en petit',
    'Le même poil, la même façon de marcher. La page de sa vie dit de qui.',
    'En suivant une bête qui porte un nom, près d’un de ses parents'
  ],
  [
    's_clmousson',
    '🌧️',
    'La première pluie',
    'La savane n’a que deux saisons. Entre les deux, il y a ce jour-là.',
    'Sur la savane, quand le printemps devient été'
  ],
  [
    's_clharmattan',
    '🌫️',
    'L’harmattan',
    'Un vent sec, chargé de poussière. Le soleil devient pâle comme la lune.',
    'Sur la savane, en hiver'
  ],
  ['s_clsec', '⚡', 'L’orage sec', 'Des éclairs, et pas une goutte.', 'Sur le bush, en été'],
  [
    's_clfleurs',
    '🌺',
    'Le désert en fleurs',
    'Les graines attendaient sous le sable, parfois depuis des années.',
    'Au désert ou dans le bush, après une averse'
  ],
  ['s_claprem', '🌴', 'La pluie de quatre heures', 'Sur la jungle, il pleut presque chaque après-midi.', 'Sur la jungle, l’après-midi'],
  ['s_clentree', '🌁', 'La brume de mer', 'L’air tiède passe sur l’eau froide, et le rivage disparaît.', 'Au bord de la mer'],
  [
    's_lacbas',
    '🏜️',
    'Le lac se retire',
    'Après des années sèches, la rive recule et la vase craque au soleil.',
    'Au bord d’un lac, pendant une année sèche'
  ],
  ['s_lachaut', '💧', 'Le lac déborde', 'Trop de pluie : l’eau monte dans l’herbe.', 'Au bord d’un lac, après de grandes pluies'],
  [
    's_frseme',
    '🌱',
    'La lisière avance',
    'Une forêt marche : un jeune arbre devant, un vieux qui tombe derrière.',
    'Au bord des bois, année après année'
  ],
  [
    's_frtombe',
    '🪵',
    'Un vieil arbre s’en va',
    'Là où il était, l’herbe et les fleurs prennent la lumière.',
    'Au bord des bois, en début d’année'
  ],
  [
    's_rxbois',
    '🪵',
    'Le bois flotté',
    'La crue l’a pris là-haut, elle l’a posé ici. La prochaine l’emmènera plus loin.',
    'Au bord d’une rivière, après de grosses pluies'
  ],
  [
    's_rxpris',
    '🐟',
    'Pris dans le bras mort',
    'La rivière s’est retirée, ils sont restés. Ils attendent la prochaine crue.',
    'Dans un bras mort, après une crue'
  ],
  [
    's_lrfleur',
    '🟢',
    'La mer en fleurs',
    'Au printemps, le plancton pousse d’un coup : une prairie verte au milieu du bleu.',
    'Au grand large, au printemps'
  ],
  [
    's_lrfete',
    '🐦',
    'Le rendez-vous du large',
    'Le plancton appelle le poisson, le poisson appelle les oiseaux et les baleines.',
    'Au grand large, à la fin du printemps'
  ],
  ['s_lrradeau', '🌿', 'Le radeau d’algues', 'Les courants l’emmènent faire le tour de l’océan, avec ses passagers.', 'Au grand large'],
  [
    's_gtbille',
    '💧',
    'La pluie vue d’en bas',
    'Une goutte pèse dix fois plus lourd qu’un moucheron. Elle s’écrase, et fait une couronne.',
    'Au ras de l’herbe, sous une averse'
  ],
  [
    's_eqlapins',
    '🐇',
    'L’année des lapins',
    'L’herbe est rase et les terriers débordent. Les renards l’ont remarqué.',
    'Dans les prés, un été de grande herbe'
  ],
  ['s_eqrenard', '🦊', 'Un renard s’installe', 'Il suit les lapins. S’ils se font rares, il repartira.', 'Dans les prés, à l’automne'],
  [
    's_eqfleurs',
    '🌼',
    'Les fleurs oubliées',
    'Moins de lapins, donc plus de fleurs. Les abeilles s’en chargent.',
    'Dans les prés, quand les lapins sont rares'
  ],
  [
    's_clbraise',
    '🌇',
    'Le soir de braise',
    'La poussière du jour laisse passer le rouge, et retient le reste.',
    'Au couchant, dans les pays secs'
  ],
  ['s_clrose', '🌸', 'Le soir lavé', 'Après la pluie, l’air est si clair que le ciel rosit.', 'Au couchant, après une averse'],
  [
    's_clanneau',
    '☀️',
    'Les faux soleils',
    'Un anneau et deux reflets : le soleil traverse des cristaux de glace.',
    'Dans le grand froid, quand le soleil est bas'
  ],
  [
    's_nlnuage',
    '🌌',
    'Les nuages de minuit',
    'De la glace, si haut que le soleil la touche encore. On les voit seulement l’été.',
    'Les nuits d’été, loin de l’équateur'
  ],
  ['s_nlneige', '🌕', 'La nuit claire', 'La neige rend à la lune toute sa lumière.', 'Une nuit de pleine lune, sur la neige'],
  [
    's_nlyeux',
    '👀',
    'Des yeux dans le noir',
    'Un miroir au fond de l’œil : il leur rend deux fois la même lumière.',
    'La nuit, tout près des renards et des loups'
  ],
  ['s_flannee', '🎞️', 'L’année en deux minutes', 'Un seul endroit, quatre saisons, sans une coupure.', 'Menu, puis « L’année en un plan »'],
  [
    'averse',
    '🌦️',
    'L’averse',
    'Un nuage passe, la pluie penche avec le vent, et chaque goutte fait son rond sur l’eau.',
    'Au printemps, en été et en automne'
  ],
  ['giboulee', '🌨️', 'La giboulée', 'Des grêlons qui rebondissent dans l’herbe, puis le soleil, puis encore des grêlons.', 'Au printemps'],
  ['deluge', '⛈️', 'Le déluge', 'Un rideau serré, de grosses gouttes, un ciel couleur d’ardoise.', 'En été et en automne'],
  ['bruine', '🌫️', 'La bruine', 'Une pluie si fine qu’elle flotte plus qu’elle ne tombe.', 'Au printemps et en automne'],
  ['neige', '❄️', 'Les grands flocons', 'Pas un souffle : la neige descend en se balançant.', 'En hiver'],
  ['trombe', '🌀', 'La trombe marine', 'Un entonnoir descend d’un nuage et boit la surface de la mer.', 'En été et en automne, au large'],
  [
    'tourbillon',
    '🌪️',
    'Le tourbillon',
    'Une petite colonne de poussière ou de feuilles qui danse et se promène.',
    'En été et en automne, sur les terres sèches'
  ],
  ['s_charge', '🐗', 'La laie veille', 'La laie charge le renard qui approchait ses petits.', 'Scène : un renard près des marcassins'],
  ['s_kneel', '🐪', 'Genoux pliés', 'Les dromadaires se couchent dans le sable.', 'Scène : le soir ou la grosse chaleur, dans le désert'],
  [
    'flower',
    '🌼',
    'Les fleurs des prés',
    'Pâquerettes au printemps, coquelicots en été, asters à l’automne. La nuit, elles se ferment.',
    'Dans les prés, hors de l’hiver'
  ],
  ['jelly', '🪼', 'La méduse', 'Elle s’allume la nuit et danse sous la vague.', 'La nuit, en mer'],
  ['waves', '🌊', 'Les vagues', 'La houle roule vers la côte, et l’écume dessine la plage.', 'Sur les côtes, un jour de vent'],
  ['gold', '🌅', 'L’heure dorée', 'Une poussière de soleil flotte au-dessus des prés.', 'Juste avant le coucher du soleil'],
  ['bluehour', '🌆', 'L’heure bleue', 'Entre le jour et la nuit, tout devient bleu.', 'Juste après le coucher du soleil'],
  ['wisp', '🔮', 'Les feux follets', 'De petites lueurs bleues errent à l’orée des bois.', 'La nuit, près des forêts'],
  [
    's_erosion',
    '💧',
    'Quatre millions d’années',
    'Chaque goutte emporte un grain. Il suffit de beaucoup de gouttes.',
    'Menu, « Voir naître les montagnes »'
  ],
  [
    'saumon',
    '🐟',
    'Le saumon',
    'Né dans le gravier, parti au large, il remonte à l’automne vers l’eau de son enfance.',
    'En automne, dans les ruisseaux'
  ],
  [
    'truite',
    '🎣',
    'La truite',
    'Face au courant, immobile, elle attend que le repas vienne à elle.',
    'Dans les lacs et les ruisseaux calmes'
  ],
  [
    'martin',
    '🐦',
    'Le martin-pêcheur',
    'Une flèche bleue. Le temps de dire « regarde », il est déjà loin.',
    'Sur une branche, au bord de l’eau'
  ],
  ['ibex', '🐐', 'Le bouquetin', 'Il marche là où il n’y a pas de chemin.', 'Sur les rochers des montagnes'],
  ['s_saut', '🌊', 'Le grand saut', 'La cascade dit non. Le saumon redemande.', 'À l’automne, au pied d’une cascade'],
  [
    's_oursaumon',
    '🐾',
    'Le rendez-vous de l’ours',
    'Chaque automne, il revient au même rocher.',
    'Au bord de la cascade, quand les saumons remontent'
  ],
  ['s_frai', '🟠', 'Des perles dans le gravier', 'Là où tout finit, tout commence.', 'En haut du ruisseau, à l’automne'],
  [
    's_alevin',
    '💫',
    'Les petits partent',
    'Pas plus longs qu’une aiguille de pin, et déjà la mer en tête.',
    'Au printemps, dans le ruisseau'
  ],
  ['s_plongeon', '💦', 'La flèche bleue', 'Un plongeon, un éclair d’argent, et la branche tremble encore.', 'Observez un martin-pêcheur'],
  ['s_cornes', '🪨', 'Le bruit des cornes', 'Deux bouquetins se dressent. La montagne répond.', 'Fin d’automne et hiver, sur les rochers'],
  [
    's_barrage',
    '🪵',
    'L’étang des castors',
    'Quelques branches, beaucoup de patience, et la prairie devient un miroir.',
    'Quand le barrage est fini'
  ],
  ['s_rupture', '🌊', 'Le barrage cède', 'L’eau reprend sa route. Les castors, eux, reprennent leur ouvrage.', 'Après une forte crue'],
  [
    'vautour',
    '🪶',
    'Le vautour fauve',
    'Il ne tue personne. Il plane, il attend, et il rend la prairie propre.',
    'Haut dans le ciel, le jour'
  ],
  [
    'gypaete',
    '🦴',
    'Le gypaète barbu',
    'Il passe le dernier et ne mange que les os. Il les laisse tomber sur les rochers pour les briser.',
    'Près des montagnes'
  ],
  [
    'bousier',
    '🪲',
    'Le bousier',
    'Il roule sa boule tout droit, guidé par le soleil, et la nuit par la Voie lactée.',
    'Derrière les troupeaux'
  ],
  [
    'necro',
    '🐞',
    'Le nécrophore',
    'Un petit fossoyeur en habit orange et noir. Il enterre ce que les grands ont oublié.',
    'Là où une petite vie s’est éteinte'
  ],
  [
    'merle',
    '🐦‍⬛',
    'Le merle',
    'Trois pas, un arrêt, la tête penchée : il cherche un ver. Le soir, il chante pour tout le monde.',
    'Sur l’herbe, surtout après la pluie'
  ],
  ['ver', '🪱', 'Le ver de terre', 'Il mange la terre et la rend meilleure.', 'Après la pluie'],
  [
    'pissenlit',
    '🌼',
    'Le pissenlit',
    'Un soleil, puis une lune, puis cent étoiles qui s’envolent.',
    'Dans les prés, du printemps à l’automne'
  ],
  ['ronce', '🫐', 'La ronce', 'Fleurs au printemps, mûres en fin d’été. Elle nourrit ceux qui la font voyager.', 'En lisière'],
  [
    's_cercle',
    '♾️',
    'Le cercle de la vie',
    'L’herbe devient mouton, le mouton devient terre, et la terre redevient herbe.',
    'Menu, puis « Suivre une vie »'
  ],
  ['s_adieu', '🍂', 'L’adieu', 'Une vieille bête se couche. Les siens viennent, et restent un moment.', 'Quand un ancien s’endort'],
  ['s_releve', '👑', 'La relève', 'Il était le plus petit de la troupe. Aujourd’hui, c’est lui que l’on suit.', 'Quand un chef s’en va'],
  ['s_louveteau', '🐺', 'Les louveteaux', 'Tout petits, et déjà dans les pas du chef.', 'Au printemps, près de la meute'],
  ['s_faon', '🦌', 'Le faon', 'Quatre pattes trop longues et tout un monde à sentir.', 'Au printemps, dans la harde'],
  ['s_curee', '🪶', 'Le grand ménage', 'Un vautour descend. De très loin, les autres l’ont vu descendre.', 'Près d’une dépouille, le jour'],
  ['s_os', '🦴', 'L’os et le rocher', 'Il monte, il lâche, il recommence.', 'Suivez le gypaète'],
  ['s_boule', '🪲', 'Tout droit', 'Il danse sur sa boule pour lire le ciel, puis il pousse à reculons.', 'Derrière un troupeau'],
  ['s_voielactee', '🌌', 'Guidé par la Voie lactée', 'Un insecte et une galaxie se sont mis d’accord.', 'Un bousier, la nuit'],
  ['s_tirever', '🪱', 'Le ver tire, le merle tire', 'Le plus têtu gagne.', 'Après la pluie'],
  ['s_tronc', '🍄', 'Le tronc-nourrice', 'L’arbre est tombé. Il n’a jamais abrité autant de monde.', 'Près d’un arbre tombé'],
  ['s_refleurit', '🌸', 'Là où il dormait', 'Les fleurs sont plus hautes ici. La terre se souvient.', 'Là où une vie s’est éteinte'],
  ['s_arbrene', '🌱', 'L’arbre du souvenir', 'Une pousse, exactement là.', 'Après l’hiver, sur une terre nourrie'],
  ['s_envol', '🌬️', 'Cent étoiles', 'Une rafale, et la prairie part en voyage.', 'Un pissenlit en graines, par grand vent'],
  ['s_semeur', '🫐', 'Le jardinier sans le savoir', 'Il a mangé une mûre là-bas. Une ronce pousse ici.', 'Après la saison des mûres'],
  ['geai', '🐦', 'Le geai des chênes', 'Un éclat bleu sur l’aile, et une voix que toute la forêt écoute.', 'Dans les arbres, le jour'],
  [
    'lynx',
    '🐈',
    'Le lynx',
    'Il chasse seul, à l’heure où les ombres s’allongent. On voit d’abord ses oreilles.',
    'En forêt, au crépuscule'
  ],
  ['marmotte', '🦫', 'La marmotte', 'Une veille, les autres broutent. En hiver, toutes dorment.', 'Sur les alpages, le jour'],
  ['blaireau', '🦡', 'Le blaireau', 'Un grand jardinier de nuit, au masque rayé.', 'En lisière, la nuit'],
  ['coucou', '🐦', 'Le coucou', 'On l’entend toujours. On le voit rarement. Demandez au merle.', 'Au printemps'],
  ['tortue', '🐢', 'La tortue marine', 'Elle revient pondre sur la plage où elle est née.', 'Près d’une plage, l’été'],
  ['crabe', '🦀', 'Le crabe violoniste', 'Il salue de sa grande pince, et tous ses voisins avec lui.', 'Sur les plages, le jour'],
  ['coccinelle', '🐞', 'La coccinelle', 'Sept points, et un appétit d’ogre.', 'Sur les ronces'],
  ['puceron', '🟢', 'Le puceron', 'Il boit la sève et la rend en sucre. Il a des amies fidèles.', 'Sur les ronces, au printemps et en été'],
  [
    's_geaicri',
    '📢',
    'La sentinelle bleue',
    'Le geai a vu le lynx. À présent, tout le monde le sait.',
    'Un geai, un prédateur, et des oreilles qui traînent'
  ],
  ['s_bond', '🐈', 'Le bond', 'Dix minutes d’immobilité, deux secondes de course.', 'Suivez le lynx'],
  ['s_mere', '🦌', 'La biche fait face', 'Le lynx regardait le faon. Il regarde maintenant ses sabots.', 'Un faon, au printemps'],
  [
    's_gland',
    '🌰',
    'La mémoire du geai',
    'Il cache mille glands et en oublie quelques-uns. Ce sont des chênes.',
    'Un geai au sol, en automne'
  ],
  [
    's_chene',
    '🌳',
    'Le gland oublié',
    'Personne n’a planté cet arbre. Enfin, presque personne.',
    'Au printemps, après une cachette oubliée'
  ],
  [
    's_sifflet',
    '🎵',
    'Le coup de sifflet',
    'Un sifflement pour le ciel, plusieurs pour la terre. Le bouquetin comprend les deux.',
    'Près des marmottes, quand un aigle passe'
  ],
  ['s_boxe', '🥊', 'Debout, à deux', 'Les marmottes se poussent des pattes, comme des enfants dans une cour.', 'Près des marmottes'],
  ['s_coloc', '🦊', 'Colocataires', 'Le blaireau a creusé, le renard s’est installé. Personne ne se plaint.', 'Un terrier, au crépuscule'],
  ['s_fouille', '🦡', 'Le laboureur', 'Là où il a creusé, les graines prennent mieux.', 'Un blaireau, la nuit'],
  ['s_ruse', '🥚', 'La ruse', 'Dix secondes suffisent : un œuf de plus, un œuf de moins.', 'Un nid de merle, au printemps'],
  [
    's_geant',
    '🐣',
    'Le petit géant',
    'Il est trois fois plus gros que ses parents. Ils le nourrissent quand même.',
    'Un nid visité par le coucou'
  ],
  ['s_ponte', '🌙', 'La ponte', 'Elle sort de l’eau, creuse, et repart sans se retourner.', 'Une plage, une nuit d’été'],
  [
    's_course',
    '🐢',
    'La course vers la mer',
    'Vingt pas dans le sable. Les plus longs de leur vie.',
    'Une plage, quelques semaines après la ponte'
  ],
  ['s_salut', '🦀', 'Le salut des crabes', 'L’un lève la pince. Bientôt, toute la plage.', 'Plusieurs crabes ensemble'],
  [
    's_garde',
    '🐜',
    'Les bergères',
    'Les fourmis gardent leurs pucerons comme un troupeau, et chassent la coccinelle.',
    'Une ronce près d’une fourmilière'
  ],
  [
    'corail',
    '🪸',
    'Le corail',
    'Un animal, qui loge des algues et vit de leur lumière. Ce sont elles qui lui donnent ses couleurs.',
    'Dans le lagon, là où l’eau s’éclaircit'
  ],
  [
    'clown',
    '🐠',
    'Le clown et l’anémone',
    'Elle le protège, il la défend et la nourrit. Personne d’autre n’a le droit d’entrer.',
    'Dans le récif'
  ],
  ['labre', '🐟', 'Le labre nettoyeur', 'Un trait bleu, une petite danse, et les gros poissons font la queue.', 'Dans le récif, le jour'],
  [
    'perroquet',
    '🐟',
    'Le poisson-perroquet',
    'Il gratte les algues qui étouffent le corail, et en fait du sable. La nuit, il dort dans une bulle.',
    'Dans le récif'
  ],
  ['merou', '🐡', 'Le mérou et la murène', 'L’un chasse dehors, l’autre dans les trous. Alors ils s’invitent.', 'Dans le récif, le jour'],
  [
    'gobie',
    '🦐',
    'Le gobie et la crevette',
    'Elle creuse mais voit mal. Il voit bien mais ne creuse pas. Ils ont un terrier.',
    'Sur le sable du récif'
  ],
  ['pagure', '🐚', 'Le pagure', 'Il loge dans une coquille, et porte une anémone en guise de garde.', 'Sur le sable du récif'],
  ['manta', '🌊', 'La raie manta', 'Elle vole sous l’eau, escortée de rémoras.', 'Autour du récif, à son heure'],
  [
    's_soin',
    '🧼',
    'À qui le tour ?',
    'Le client s’immobilise, ouvre la gueule, et le labre y entre sans crainte.',
    'À la station de nettoyage'
  ],
  [
    's_triche',
    '😠',
    'Le tricheur',
    'Une bouchée de trop ! Quand d’autres clients regardent, le labre se tient bien mieux.',
    'À la station, quand la file est courte'
  ],
  ['s_clown', '⚔️', 'Pas touche à ma maison', 'Dix fois plus petit, le clown charge le poisson-papillon.', 'Près d’une anémone'],
  ['s_duo', '🤝', 'Chasser à deux', 'Le mérou secoue la tête devant le trou, et la murène sort.', 'Dans le récif, le jour'],
  ['s_gobie', '🚨', 'Un coup de queue', 'Le gobie a vu le mérou. La crevette l’a senti par l’antenne.', 'Au terrier du gobie'],
  ['s_pagure', '📦', 'Le déménagement', 'La coquille est trop petite. L’anémone vient aussi.', 'Sur le sable du récif'],
  ['s_mantasoin', '🛁', 'La raie au salon', 'Elle ralentit, déploie ses ailes, et se laisse faire.', 'À la station de nettoyage'],
  ['s_boucle', '🌀', 'Le ballet du soir', 'La raie tourne sur elle-même pour mieux avaler le plancton.', 'Au récif, au crépuscule'],
  ['s_mantasaut', '🕊️', 'L’envol', 'Personne ne sait vraiment pourquoi les raies sautent.', 'Au large du récif'],
  [
    's_tortuesoin',
    '🐢',
    'La tortue se fait belle',
    'Elle a fait tout ce chemin pour qu’on lui brosse la carapace.',
    'À la station de nettoyage'
  ],
  [
    's_recifponte',
    '🌸',
    'La nuit du corail',
    'Une seule nuit par an, tous ensemble, les coraux pondent.',
    'Au récif, une nuit de printemps ou d’été'
  ],
  ['s_blanchi', '🤍', 'Le corail blanchi', 'L’eau trop chaude a chassé ses algues. Il peut encore guérir.', 'Au récif, certains étés'],
  ['s_baleinesaut', '🐋', 'La baleine s’envole', 'Trente tonnes hors de l’eau. Puis le silence, puis la gerbe.', 'Au large'],
  ['requin', '🦈', 'Le requin', 'Il fait sa ronde. Quand la faim vient, il fonce trois fois, puis s’en va.', 'Au large'],
  [
    'orque',
    '🐋',
    'L’orque',
    'Une famille qui respire ensemble, chasse ensemble, et apprend tout au petit.',
    'Au large, et près de la banquise'
  ],
  ['thon', '🐟', 'Le thon rouge', 'Un coureur. À plusieurs, ils dessinent un arc qui se referme sur les sardines.', 'Au large'],
  [
    'barracuda',
    '🌪️',
    'Les barracudas',
    'Le jour, ils tournent en colonne. Aucun ne mène, chacun suit ses voisins.',
    'En eau profonde, sous la surface'
  ],
  ['poulpe', '🐙', 'Le poulpe', 'Trois cœurs, huit bras, et la couleur des pierres quand il le décide.', 'Sur le fond, près des rochers'],
  [
    'anguille',
    '〰️',
    'Les anguilles de sable',
    'Un jardin d’anguilles, plantées face au courant. Approchez : il n’y a plus personne.',
    'Sur les fonds de sable, le jour'
  ],
  ['langouste', '🦞', 'La langouste', 'Timide, elle ne voyage qu’accompagnée.', 'Sur le fond, sous les rochers'],
  [
    'laminaire',
    '🌿',
    'La forêt sous la mer',
    'Des laminaires accrochées à la roche, qui montent jusqu’à la lumière.',
    'Partout où la mer n’est ni trop creuse ni trop plate'
  ],
  [
    'fumeur',
    '🌋',
    'La source chaude',
    'Tout au fond, l’eau sort brûlante de la roche. Des vers rouges en vivent, sans soleil.',
    'Dans les grands fonds'
  ],
  [
    's_spirale',
    '🌀',
    'La spirale',
    'Toute la colonie tourne, et chacun a son tour au chaud, au milieu.',
    'Chez les manchots, dans le blizzard'
  ],
  ['s_carrousel', '🎠', 'Le carrousel', 'Les orques tournent autour du banc, le serrent, puis l’assomment d’un coup de queue.', 'Au large'],
  [
    's_vague',
    '🌊',
    'La vague',
    'Côte à côte, elles nagent vers la glace. La vague qu’elles poussent fait glisser le phoque.',
    'Au bord de la banquise'
  ],
  [
    's_parabole',
    '🏹',
    'L’arc des thons',
    'Ceux des côtés avancent, le milieu attend : le banc est pris dans la courbe.',
    'Près des sardines'
  ],
  ['s_requin', '🦈', 'L’aileron plonge', 'Le banc s’ouvre devant lui, se referme derrière.', 'Près des sardines'],
  ['s_requinfuit', '💨', 'Plus grand que lui', 'Les orques arrivent. Le requin s’en va sans discuter.', 'Au large'],
  ['s_houspille', '🐬', 'Dehors !', 'À plusieurs, les dauphins raccompagnent le requin.', 'Au large'],
  ['s_tornade', '🌪️', 'La colonne vivante', 'Des dizaines de barracudas, un seul mouvement.', 'En eau profonde, le jour'],
  ['s_encre', '🖋️', 'Le nuage d’encre', 'Un écran noir, et le poulpe est déjà ailleurs.', 'Quand un chasseur passe trop près'],
  ['s_jardin', '🫣', 'Plus personne', 'Une anguille rentre, sa voisine aussi, et la peur traverse le jardin.', 'Approchez doucement'],
  [
    's_langfile',
    '🚶',
    'La longue marche',
    'En file, l’antenne de l’une sur la queue de l’autre.',
    'L’automne, la nuit, ou quand l’orage gronde'
  ],
  ['s_rosace', '🛡️', 'La rosace', 'Queues au centre, antennes dehors : une forteresse de langoustes.', 'Quand un chasseur approche'],
  [
    's_filet',
    '🫧',
    'Le filet de bulles',
    'Elle tourne sous les sardines en soufflant. Elles n’osent pas traverser. Alors elle monte.',
    'Au large, le jour'
  ],
  ['araignee', '🕸️', 'L’épeire', 'Elle ne voit presque rien. Elle écoute sa toile.', 'Au ras du sol, dans l’herbe'],
  ['escargot', '🐌', 'L’escargot', 'La pluie le réveille, le soleil le ferme.', 'Après la pluie, ou la nuit'],
  [
    'chenille',
    '🐛',
    'La chenille',
    'Elle change de peau, puis elle change de tout.',
    'Au printemps et en été, sur une tige à fleurs roses'
  ],
  ['lucane', '🪲', 'Le lucane', 'Ses grandes mandibules ne mordent pas. Elles soulèvent.', 'L’été, au crépuscule, près des arbres'],
  ['verluisant', '✨', 'Le ver luisant', 'Une femelle sans ailes, et une lampe pour appeler.', 'Les nuits d’été, dans l’herbe'],
  [
    'belledenuit',
    '🌼',
    'La belle-de-nuit',
    'Elle ouvre quand les autres ferment, pour d’autres invités.',
    'La nuit, au printemps et en été'
  ],
  ['sphinx', '🦋', 'Le sphinx', 'Il vole sur place devant les fleurs blanches.', 'La nuit, près des belles-de-nuit'],
  [
    'grandpaon',
    '🦋',
    'Le grand paon de nuit',
    'Il ne mange jamais. Il n’a que quelques nuits, et un parfum à suivre.',
    'Une nuit de printemps, au pied d’un arbre'
  ],
  ['crapaud', '🐸', 'Le crapaud', 'Il revient chaque année à la même mare.', 'Une nuit de printemps'],
  ['rondsorciere', '🍄', 'Le rond de sorcière', 'Un seul être, sous la terre, et ses fruits tout autour.', 'En automne, près des bois'],
  [
    'etourneau',
    '🌌',
    'L’étourneau',
    'Chacun suit ses sept voisins, et cela suffit pour dessiner le ciel.',
    'Le soir, en automne et en hiver, au-dessus des roseaux'
  ],
  [
    'faucon',
    '🦅',
    'Le faucon pèlerin',
    'Le plus rapide de tous, et pourtant il rate presque toujours.',
    'Au-dessus de la nuée d’étourneaux'
  ],
  ['hamster', '🐹', 'Le grand hamster', 'Ventre noir, joues blanches, et un grenier sous la terre.', 'Près de son terrier, en automne'],
  ['cepe', '🍄', 'Le cèpe', 'Il attendait sous les feuilles. Une nuit lui suffit.', 'Au pied des arbres, en automne'],
  ['limace', '🐌', 'La limace rousse', 'Pas de maison, mais beaucoup d’appétit.', 'Près des champignons, en automne'],
  [
    's_rendezvous',
    '🌀',
    'Le rendez-vous du soir',
    'La nuée se rassemble avant d’aller dormir.',
    'Au coucher du soleil, au-dessus des roseaux'
  ],
  ['s_vaguenoire', '🌊', 'La vague noire', 'Le faucon plonge, et la nuée s’ouvre.', 'Quand le faucon attaque les étourneaux'],
  ['s_fauconpart', '🪶', 'Bredouille', 'Trop d’oiseaux à la fois : il n’en a visé aucun.', 'Après la chasse du faucon'],
  ['s_pluieoiseaux', '🌧️', 'La pluie d’oiseaux', 'Ils tombent tous ensemble dans les roseaux.', 'À la tombée de la nuit, à la roselière'],
  ['s_dortoir', '💬', 'Le dortoir bavard', 'On se serre, on se pousse, on se raconte la journée.', 'La nuit, à la roselière'],
  ['s_exode', '⭕', 'Le départ en ronds', 'À l’aube, ils partent par vagues.', 'Au lever du soleil, à la roselière'],
  ['s_nuitchampi', '🌙', 'En une seule nuit', 'Le soir, de la mousse. Le matin, des chapeaux.', 'Une nuit d’automne, au pied d’un arbre'],
  [
    's_spores',
    '💨',
    'La vesse-de-loup',
    'Un doigt, une patte ou une goutte, et le nuage part.',
    'En touchant une boule blanche dans l’herbe'
  ],
  ['s_limacemange', '🍽️', 'Le chapeau grignoté', 'La limace a trouvé un toit à son goût.', 'Près des champignons, en automne'],
  [
    's_pointepieds',
    '🩰',
    'Sur la pointe des pieds',
    'L’araignée lève le ventre et laisse filer la soie.',
    'Une belle journée d’automne, en haut des herbes'
  ],
  ['s_envolfil', '🎈', 'Le grand départ', 'Sans ailes, on peut quand même voler.', 'Une belle journée d’automne, en haut des herbes'],
  ['s_filvierge', '🧵', 'Les fils de la Vierge', 'Ce qui reste du voyage des petites araignées.', 'Dans l’herbe, en automne'],
  ['s_bajoues', '😶', 'Les joues pleines', 'Ses joues servent de panier.', 'En suivant le hamster, en automne'],
  ['s_grenier', '🏺', 'Le grenier', 'Grain après grain, la provision de l’hiver.', 'En suivant longtemps le hamster'],
  ['s_hamsterfile', '🕳️', 'Tous aux abris', 'Un pas de trop, et il n’y a plus personne.', 'En touchant près du hamster'],
  ['s_partage', '🍽️', 'L’assiette de l’ours', 'L’ours mange le meilleur, le renard finit.', 'En automne, près de la cascade de l’ours'],
  ['s_corbeauplat', '🐦‍⬛', 'Les nettoyeurs', 'Rien ne se perd au bord de la rivière.', 'En automne, après le repas de l’ours'],
  ['s_merbrume', '🌫️', 'La mer de brume', 'La nuit a versé un lac blanc dans le pré.', 'À l’aube, en automne, près des cerfs'],
  ['s_baille', '🥱', 'Le grand bâillement', 'La mâchoire d’abord, les yeux ensuite.', 'En restant près d’une bête au repos'],
  ['s_contagion', '🥱', 'C’est contagieux', 'Un seul commence, et tout le troupeau y passe.', 'Près d’un troupeau au repos'],
  ['s_atchoum', '🤧', 'Atchoum', 'Tout le monde se retourne.', 'En restant près d’une bête au repos'],
  ['s_grattepuce', '🐾', 'Là, juste là', 'Une démangeaison, et plus rien d’autre ne compte.', 'En restant près d’une bête au repos'],
  ['s_nezpapillon', '🦋', 'Le papillon sur le nez', 'Il a trouvé une fleur un peu poilue.', 'Au printemps ou en été, le jour'],
  ['s_floconnez', '❄️', 'Un flocon sur le nez', 'Il fond avant qu’on ait pu le regarder.', 'En hiver, près d’une bête au repos'],
  ['s_touspasse', '👀', 'Tous le nez en l’air', 'Un vol passe, et le troupeau lève la tête.', 'Quand des oiseaux survolent un troupeau'],
  ['s_revecourt', '💭', 'Il court en dormant', 'Les pattes bougent, le reste dort.', 'Près d’une bête endormie'],
  [
    's_roulade',
    '🙃',
    'Les pattes en l’air',
    'L’ours, le renard et le lynx aiment ça. Ils n’en parlent pas.',
    'Près d’un ours, d’un renard ou d’un lynx'
  ],
  ['s_jeufeuille', '🍂', 'Le renard et la feuille', 'Trois bonds, et la feuille finit sur sa tête.', 'Près d’un renard assis'],
  ['s_tournequeue', '🌀', 'Après sa queue', 'Elle va exactement aussi vite que lui.', 'Près d’un renard assis'],
  [
    'girafe',
    '🦒',
    'La girafe',
    'Elle broute là où personne ne va, et boit là où tout le monde passe.',
    'Sous les acacias, au bord du désert'
  ],
  ['acacia', '🌳', 'L’acacia parasol', 'Des épines, un toit plat, et un caractère : trop brouté, il devient amer.', 'Au bord du désert'],
  [
    'piqueboeuf',
    '🐦',
    'Le piquebœuf',
    'Il vit sur la girafe : elle lui donne le couvert, il lui fait la toilette.',
    'Sur le cou des girafes'
  ],
  ['fennec', '🦊', 'Le fennec', 'Ses oreilles entendent un pas sous le sable. Et elles le rafraîchissent.', 'La nuit, au bord du désert'],
  ['gerboise', '🐭', 'La gerboise', 'Elle ne boit jamais, et ne va jamais tout droit.', 'La nuit, près de son terrier dans le sable'],
  [
    'indicateur',
    '🐤',
    'Le grand indicateur',
    'Il sait où est le miel, mais pas comment l’ouvrir. Alors il demande.',
    'Près d’un acacia à ruche, le jour'
  ],
  ['ratel', '🍯', 'Le ratel', 'La peau épaisse, le caractère aussi, et un grand faible pour le miel.', 'Au bord du désert, le jour'],
  ['s_girafboit', '💦', 'Le grand écart', 'La girafe descend jusqu’à l’eau.', 'Quand les girafes vont au puits des éléphants'],
  ['s_coudecou', '🤼', 'Cou contre cou', 'Deux mâles se mesurent, lentement.', 'Près des acacias, le jour'],
  [
    's_acaciaamer',
    '🍃',
    'L’arbre se défend',
    'Il change de goût, et les girafes changent d’arbre.',
    'Quand les girafes ont longtemps brouté le même acacia'
  ],
  ['s_tourguet', '🗼', 'La tour de guet', 'Elle voit venir le danger avant tout le monde.', 'Quand un prédateur approche des girafes'],
  ['s_tique', '💇', 'La toilette', 'Le piquebœuf cherche les tiques, plume après poil.', 'En restant près des girafes'],
  ['s_dodogirafe', '🌌', 'Dormir debout', 'La nuit, la girafe garde la tête haute, et l’oiseau reste à bord.', 'La nuit, près des girafes'],
  ['s_oreilles', '👂', 'Dans l’oreille', 'Très utile. Très agaçant.', 'En restant près des girafes'],
  ['s_crochetgerb', '⚡', 'Les zigzags', 'Quatre bonds, quatre directions, et le fennec est perdu.', 'La nuit, quand le fennec chasse'],
  ['s_sablegerb', '🏜️', 'Le bain de sable', 'Se laver sans une goutte d’eau.', 'La nuit, près d’une gerboise'],
  ['s_suismoi', '🧭', 'Suis-moi', 'L’oiseau vole un peu, attend, recommence. Le ratel suit.', 'Le jour, près du ratel'],
  ['s_ruchesauvage', '🐝', 'La ruche sauvage', 'Le ratel se dresse contre l’arbre, et le rayon tombe.', 'En suivant l’oiseau et le ratel'],
  ['s_cireamie', '🤝', 'Chacun sa part', 'Le miel pour le ratel, la cire pour l’oiseau.', 'Après le festin du ratel'],
  ['kangourou', '🦘', 'Le kangourou', 'Sa queue est une cinquième jambe, sa poche une maison.', 'Dans le bush, le jour'],
  ['emeu', '🪶', 'L’émeu', 'Chez lui, c’est le père qui couve et qui promène les petits rayés.', 'Dans le bush, le jour'],
  ['koala', '🐨', 'Le koala', 'Il mange une feuille que personne ne veut, puis il dort dessus.', 'Dans un eucalyptus'],
  ['wombat', '🟤', 'Le wombat', 'Il creuse, il tond, et il fait des crottes carrées.', 'Dans le bush, la nuit'],
  ['echidne', '🦔', 'L’échidné', 'Des piquants, un bec, un œuf : il n’a pas voulu choisir.', 'Près des termitières'],
  ['ornitho', '🦆', 'L’ornithorynque', 'Il ferme les yeux sous l’eau et sent battre ses proies.', 'Dans le billabong, du soir au matin'],
  ['kooka', '😄', 'Le martin-chasseur', 'Son rire ouvre et ferme la journée.', 'Sur une branche d’eucalyptus'],
  ['cacatoes', '🦜', 'Le cacatoès rosalbin', 'Rose et gris, jamais seul, jamais silencieux.', 'Dans le bush, le jour'],
  [
    'jardinier',
    '💙',
    'Le jardinier satiné',
    'Il bâtit une allée et la décore de bleu. Ce n’est pas un nid : c’est une galerie.',
    'Dans le bush, le jour'
  ],
  ['eucalyptus', '🌳', 'L’eucalyptus', 'Il perd son écorce et garde ses feuilles.', 'Dans le bush'],
  ['banksia', '🕯️', 'Le banksia', 'Ses fleurs sont des bougies, allumées de l’automne à l’hiver.', 'Dans le bush'],
  ['pattekang', '🌺', 'La patte-de-kangourou', 'Une fleur en velours rouge, qui a des doigts.', 'Dans le bush'],
  ['termitiere', '🏰', 'La termitière', 'Une ville debout, avec la climatisation.', 'Dans le bush'],
  ['billabong', '💧', 'Le billabong', 'L’eau oubliée par une rivière. Tout le monde s’en souvient.', 'Au milieu du bush'],
  ['rocrouge', '⛰️', 'Le grand rocher rouge', 'Il change de couleur avec les heures, sans bouger.', 'Au bord du bush'],
  ['s_kangboxe', '🥊', 'Le match', 'Deux mâles, quatre poings, une queue chacun.', 'Près des kangourous, le jour'],
  ['s_kangpoche', '🎒', 'Dans la poche', 'Un plongeon la tête la première.', 'Quand le petit rentre'],
  ['s_kangsieste', '😴', 'Midi', 'Tout le monde s’allonge à l’ombre.', 'Aux heures chaudes'],
  ['s_kangtambour', '🥁', 'Le tambour', 'Un pied frappe, et tous regardent.', 'Quand un danger approche'],
  ['s_emeucourse', '💨', 'La course pour rien', 'Il part très vite, il revient très digne.', 'En suivant l’émeu'],
  ['s_emeupapa', '🪹', 'Sous le père', 'Il s’assoit, et les petits disparaissent.', 'La nuit, près de l’émeu'],
  ['s_emeucurieux', '👀', 'Le curieux', 'L’émeu vient voir le kangourou de très près.', 'En suivant l’émeu'],
  ['s_koalafeuille', '🍃', 'Une feuille', 'Il l’a choisie avec soin.', 'En restant près du koala'],
  ['s_koalaterre', '🚶', 'Changer d’arbre', 'La seule aventure de la semaine.', 'Le soir, près du koala'],
  ['s_wombatcube', '🧊', 'Les cubes', 'Ils ne roulent pas : c’est l’idée.', 'La nuit, près du wombat'],
  ['s_wombatabri', '🏠', 'L’abri partagé', 'Quand il pleut, l’échidné s’invite chez le wombat.', 'Un jour de pluie, dans le bush'],
  ['s_ozboule', '⚫', 'La boule d’épines', 'Il se ferme.', 'En touchant près de l’échidné'],
  ['s_echidlape', '👅', 'Le repas de termites', 'Une langue plus longue que la tête.', 'Près d’une termitière'],
  ['s_echidtrain', '🚂', 'Le petit train', 'En hiver, les mâles suivent la femelle à la file.', 'L’hiver, dans le bush'],
  ['s_ornibulle', '🫧', 'Les bulles', 'Il plonge, puis remonte la bouche pleine.', 'Le soir, au billabong'],
  ['s_kookarire', '🤣', 'Le fou rire', 'Un rire, puis deux, puis toute la branche.', 'À l’aube et au couchant'],
  ['s_kookaplonge', '🎯', 'Le plongeon', 'Il tombe comme une pierre, il remonte servi.', 'Le jour, sous sa branche'],
  ['s_cacabain', '🚿', 'La douche', 'Pendus la tête en bas, les ailes ouvertes.', 'Quand il pleut sur le bush'],
  ['s_cacaenvol', '🌸', 'L’envol rose', 'Toute la bande part d’un coup.', 'Quand quelque chose l’effraie'],
  ['s_jardinbleu', '🔵', 'Un trésor bleu', 'Tout ce qui est bleu finit dans son allée.', 'Près de l’allée du jardinier'],
  ['s_jardindanse', '💃', 'La danse bleue', 'Il danse, elle juge.', 'Quand sa collection est belle'],
  ['s_jardinvol', '🕵️', 'Le voleur', 'Un rival vient se servir.', 'Pendant que le jardinier cherche'],
  ['s_brumebleue', '🌫️', 'La brume bleue', 'Les eucalyptus soufflent, et l’air bleuit.', 'Aux heures chaudes'],
  ['s_ecorceuc', '📜', 'L’écorce', 'Elle tombe en longs rubans.', 'L’été, sous les eucalyptus'],
  [
    'guepier',
    '🐦',
    'Le guêpier arc-en-ciel',
    'Il a deux maisons et ne loge dans chacune que l’été.',
    'Dans le bush l’été, dans la jungle l’hiver'
  ],
  ['cocotier', '🌴', 'Le cocotier', 'Il se penche vers l’eau pour y jeter ses enfants.', 'Sur une plage'],
  ['s_guepierpart', '🧳', 'Le grand départ', 'Tous ensemble, sans discours.', 'Au début de l’automne ou au printemps'],
  ['s_guepierroute', '🧭', 'La flèche', 'On se relaie devant.', 'Quand les guêpiers voyagent'],
  ['s_guepiermer', '🌊', 'La mi-chemin', 'Il en reste autant.', 'Quand les guêpiers voyagent'],
  ['s_guepierarrive', '🏡', 'L’autre maison', 'L’arbre était resté là.', 'À la fin du voyage'],
  ['s_guepierdort', '🕯️', 'La branche serrée', 'Le premier arrivé aura le plus froid.', 'La nuit, dans l’arbre des guêpiers'],
  ['s_poussiere', '🏜️', 'Le désert s’envole', 'Il part nourrir quelqu’un.', 'Au-dessus du désert'],
  ['s_poussierepluie', '✨', 'La pluie d’or', 'Le sable contient de quoi faire des fleurs.', 'Dans la jungle, après une tempête de sable'],
  ['s_poussierefleur', '🌸', 'Les orchidées du désert', 'Elles sont nées à l’autre bout du monde.', 'Dans la jungle, après la pluie d’or'],
  ['s_cocovoyage', '🥥', 'La noix prend la mer', 'Elle flotte, elle a à boire, elle n’est pas pressée.', 'Sous un cocotier'],
  ['s_cocolarge', '⛵', 'Au large', 'Personne à bord, et pourtant.', 'Entre deux plages'],
  ['s_cocopousse', '🌱', 'Un arbre a traversé', 'Une plage de plus.', 'Là où la noix est arrivée'],
  ['s_arbresaumon', '🌲', 'L’arbre qui a mangé la mer', 'L’ours pêche, l’arbre dîne.', 'Près de l’ours, à l’automne'],
  ['s_filsdumonde', '🧵', 'Les fils du monde', 'Chaque voyage laisse un fil.', 'Dans le menu, « Fils des voyages »'],
  [
    'pavotarctique',
    '🌼',
    'Le pavot arctique',
    'Sa fleur suit le soleil toute la journée, et il ne se couche presque pas.',
    'Dans la toundra, l’été'
  ],
  ['boeufmusque', '🐂', 'Le bœuf musqué', 'Il a connu les mammouths et n’a pas changé de coiffure.', 'Au pôle opposé aux manchots'],
  ['loupblanc', '🐺', 'Le loup arctique', 'Blanc toute l’année : ici, on ne sait jamais.', 'Dans la toundra'],
  ['renardpolaire', '🦊', 'Le renard polaire', 'Un manteau pour l’hiver, un pour l’été.', 'Dans la toundra'],
  [
    'harfang',
    '🦉',
    'Le harfang des neiges',
    'Il chasse de jour, il n’a pas le choix : l’été, il n’y a pas de nuit.',
    'Sur une butte de la toundra'
  ],
  ['lemming', '🐹', 'Le lemming', 'Non, il ne saute pas des falaises. Il a trop à faire.', 'Entre deux trous, dans la toundra'],
  ['lagopede', '🐦', 'Le lagopède', 'Des plumes jusque sous les pattes.', 'Dans la toundra, en cherchant bien'],
  ['renne', '🦌', 'Le renne', 'Ses yeux sont dorés l’été et bleus l’hiver.', 'Dans la toundra'],
  ['sterne', '🕊️', 'La sterne arctique', 'L’animal qui voit le plus de soleil au monde.', 'Dans la toundra, l’été'],
  ['linaigrette', '☁️', 'La linaigrette', 'Du coton, pour la beauté du geste.', 'Dans la toundra, l’été'],
  ['s_muscercle', '⭕', 'Le cercle', 'Sans un mot, et personne n’en sort.', 'Quand les loups blancs approchent'],
  ['s_musblizzard', '🌨️', 'Dans la tempête', 'On fait face, et on attend.', 'Un blizzard sur la toundra'],
  ['s_musbelier', '🐏', 'Les petits béliers', 'Toc.', 'Près des petits bœufs musqués'],
  ['s_louprenonce', '🚶', 'Les loups renoncent', 'Neuf fois sur dix, c’est ainsi.', 'Après le cercle'],
  ['s_louphurleblanc', '🌌', 'Le chœur blanc', 'Trois loups en font dix.', 'Dans la toundra'],
  ['s_harfangprise', '🎯', 'Le trait blanc', 'Une fois sur trois.', 'Près du harfang'],
  ['s_harfangrate', '🕳️', 'Raté', 'Deux fois sur trois.', 'Près du harfang'],
  ['s_renardplonge', '🤿', 'Le plongeon', 'Il a entendu quelque chose là-dessous.', 'Près du renard polaire'],
  ['s_renardsuit', '👣', 'Dans les pas du loup', 'De loin, poliment.', 'Dans la toundra'],
  ['s_manteaublanc', '🧥', 'Le manteau d’hiver', 'Tout le monde en blanc.', 'À la fin de l’automne, dans la toundra'],
  ['s_degel', '🌿', 'Le dégel', 'Le rouge était dessous.', 'Au printemps, dans la toundra'],
  ['s_lagofige', '🪨', 'Le caillou qui respire', 'Presque.', 'Près d’un lagopède'],
  ['s_rennefile', '➰', 'La file des rennes', 'Clic, clic, clic.', 'Dans la toundra'],
  ['s_rennecreuse', '🌾', 'Le garde-manger', 'L’hiver, on déjeune sous la neige.', 'L’hiver, près des rennes'],
  ['s_sterneete', '🌞', 'Le soleil de minuit', 'Elle a tout son temps.', 'L’été, dans la toundra'],
  ['s_sternetour', '🌍', 'D’un pôle à l’autre', 'Le plus long voyage du monde, aller et retour.', 'À la fin de l’été'],
  [
    'lanterne',
    '🏮',
    'Le poisson-lanterne',
    'Le poisson le plus nombreux du monde. Presque personne ne l’a vu.',
    'Au plus profond, sous l’eau'
  ],
  ['baudroie', '🎣', 'La baudroie', 'La canne, l’appât, le pêcheur : tout en un.', 'Au plus profond, sous l’eau'],
  ['cachalot', '🐳', 'Le cachalot', 'Il retient sa respiration une heure et chasse dans le noir.', 'Au-dessus des grands fonds'],
  ['calmar', '🦑', 'Le calmar géant', 'Des yeux grands comme des assiettes, pour voir venir le cachalot.', 'Au plus profond, sous l’eau'],
  ['dumbo', '🐙', 'Le poulpe dumbo', 'Il n’a pas d’encre : ici, à quoi bon ?', 'Au plus profond, sous l’eau'],
  ['cteno', '🌈', 'Le cténophore', 'Ni méduse, ni lampe.', 'Entre deux eaux, au large'],
  ['siphono', '🎇', 'Le siphonophore', 'Plus long qu’une baleine, plus fin qu’un doigt.', 'Entre deux eaux, au large'],
  [
    'requinbaleine',
    '🦈',
    'Le requin-baleine',
    'Le plus grand poisson du monde mange le plus petit repas.',
    'Près du récif, quand le corail pond'
  ],
  ['osedax', '🌺', 'Le ver mangeur d’os', 'Pas de bouche, pas d’estomac : des racines.', 'Sur les os d’une baleine'],
  ['myxine', '🪱', 'La myxine', 'Première invitée, dernière partie.', 'Autour d’une baleine tombée'],
  [
    's_lanternemonte',
    '⬆️',
    'La grande montée',
    'Chaque soir, le plus grand déplacement d’animaux du monde.',
    'Au large, à la tombée de la nuit'
  ],
  ['s_baudroiehappe', '💡', 'La lampe', 'Clac.', 'Près de la baudroie'],
  ['s_cachalotsonde', '🤿', 'La grande plongée', 'Tout droit.', 'Près du cachalot'],
  ['s_calmarencre', '🌫️', 'Le nuage', 'Ce n’était déjà plus lui.', 'Quand le cachalot trouve le calmar'],
  ['s_cachalotdort', '😴', 'Dormir debout', 'Un quart d’heure, à la verticale.', 'Près du cachalot, entre deux plongées'],
  ['s_dumbovole', '👂', 'Le vol des oreilles', 'Tout au fond, sans se presser.', 'Au plus profond, sous l’eau'],
  ['s_requinbaleinemange', '❄️', 'Le banquet de neige', 'Il vient chaque année, à la bonne nuit.', 'Près du récif, quand le corail pond'],
  ['s_baleinetombe', '🍂', 'La dernière plongée', 'Très lentement.', 'Au large, sous l’eau'],
  ['s_baleinefestin', '🍽️', 'La grande table', 'Tout le monde est prévenu.', 'Autour d’une baleine tombée'],
  ['s_baleineos', '🦴', 'Les plumes rouges', 'Elles boivent les os.', 'Autour d’une baleine tombée, plus tard'],
  ['s_baleinejardin', '🪸', 'Le jardin de la baleine', 'Une vie, puis mille.', 'Là où une baleine est tombée, bien plus tard'],
  [
    'sourcechaude',
    '♨️',
    'La source chaude',
    'Bleu au milieu, là où rien ne vit, puis vert, jaune, orange : des microbes rangés par température.',
    'Au creux d’un plateau'
  ],
  ['geyser', '⛲', 'Le geyser', 'Il se remplit, il gronde, il jaillit. Il ne peut pas se presser.', 'À côté de la source chaude'],
  ['macaque', '🐒', 'Le macaque des neiges', 'Le seul singe qui ait trouvé quoi faire de l’hiver : un bain.', 'Autour de la source chaude'],
  ['saule', '🌿', 'Le saule pleureur', 'Il ne pleure pas, il boit.', 'Au bord des ruisseaux'],
  ['bouleau', '🌳', 'Le bouleau', 'Le premier arbre revenu après les glaces. Son écorce se lit comme un carnet.', 'En bosquet, au frais'],
  [
    'cerisier',
    '🌸',
    'Le cerisier sauvage',
    'Blanc et rose une semaine, vert tout l’été, rouge avant tout le monde.',
    'Un verger que personne n’a planté'
  ],
  [
    'coquelicot',
    '🌺',
    'Le coquelicot',
    'Sa graine peut dormir des dizaines d’années. Il suffit qu’on remue la terre.',
    'Dans le blé sauvage, au début de l’été'
  ],
  ['lavande', '🪻', 'La lavande', 'Grise et ronde presque toute l’année, violette tout l’été.', 'Une pente au soleil'],
  ['iceberg', '🧊', 'L’iceberg', 'On n’en voit que le petit bout. Il pèse de tout ce qu’il cache.', 'Au large des glaces'],
  ['s_geysergronde', '🫧', 'Ça gronde', 'La terre fait des bulles avant de parler.', 'Scène : la source chaude'],
  [
    's_bainmacaque',
    '🛁',
    'L’heure du bain',
    'On entre lentement, on ferme les yeux, on ne bouge plus.',
    'Scène : la source, surtout l’hiver'
  ],
  ['s_neigemacaque', '⛄', 'Le bonnet', 'Froid dessus, chaud dessous.', 'Scène : la source sous la neige'],
  ['s_icebergnait', '💥', 'Une île se détache', 'La glace craque, plonge, remonte, et s’en va.', 'Scène : le bord de la banquise'],
  [
    's_icebergfond',
    '💧',
    'La dernière gorgée',
    'L’iceberg rend l’eau qu’il gardait depuis mille ans.',
    'Scène : un iceberg, jusqu’au bout'
  ],
  [
    's_desertfleurit',
    '🏜️',
    'Le désert en fleurs',
    'Les graines savaient. Elles attendaient la pluie.',
    'Scène : le désert, après l’orage ou au printemps'
  ],
  ['s_virevoltant', '🌾', 'Le virevoltant', 'Une plante morte qui voyage pour semer.', 'Scène : le désert, un jour de vent'],
  [
    's_petales',
    '🌸',
    'La neige du printemps',
    'Les pétales tombent sans un bruit, tous de leur côté.',
    'Scène : le verger sauvage, au printemps'
  ],
  ['s_cerisierfleurit', '💮', 'Le verger en fleurs', 'Il ouvre tout d’un coup.', 'Scène : le verger, au printemps'],
  ['s_sauleeau', '🍃', 'Les lettres du saule', 'Ses feuilles partent avec le courant.', 'Scène : un ruisseau, à l’automne'],
  ['s_feuillesor', '🍂', 'L’or des bouleaux', 'Trois jours de vent, et tout est par terre.', 'Scène : les bouleaux, à l’automne'],
  ['s_champvent', '🌬️', 'Le vent dans le blé', 'Le seul endroit où il se laisse voir.', 'Scène : le champ, un jour de vent, l’été'],
  [
    'remiz',
    '🪹',
    'La rémiz',
    'Un masque noir, dix grammes, et le plus beau nid du bord de l’eau : une bourse de duvet qui pend.',
    'Dans un saule, au printemps'
  ],
  [
    'sourismoisson',
    '🐁',
    'La souris des moissons',
    'Elle vit entre ciel et terre, à hauteur d’épi, et s’accroche avec la queue.',
    'Dans le blé sauvage'
  ],
  ['crecerelle', '🦅', 'La crécerelle', 'Un petit faucon qui sait s’arrêter en l’air.', 'Au-dessus du champ de blé'],
  [
    'belledame',
    '🦋',
    'La belle-dame',
    'Le papillon qui voyage le plus loin. Il faut plusieurs générations pour faire l’aller et le retour.',
    'Du désert en fleurs à la lavande'
  ],
  ['s_lavandeabeille', '🪻', 'Une fleur chacune', 'Quand une fleur est prise, l’abeille va à la suivante.', 'Scène : la lavande, l’été'],
  ['s_merlecerise', '🍒', 'Le voleur de cerises', 'Il choisit les plus mûres.', 'Scène : le verger, au début de l’été'],
  ['s_noyau', '🌰', 'Planter sans savoir', 'Le noyau tombe, et ce n’est pas perdu.', 'Scène : autour du verger'],
  ['s_jeunecerisier', '🌱', 'Le cerisier du merle', 'Un arbre de plus, sans jardinier.', 'Scène : autour du verger, plus tard'],
  ['s_merlechante', '🎶', 'Le chant du soir', 'Le premier à commencer, le dernier à finir.', 'Scène : le verger en fleurs, au crépuscule'],
  ['s_bacdeglace', '⛴️', 'Le bac de glace', 'Des manchots montent sur un iceberg et se laissent porter.', 'Scène : un iceberg au large'],
  ['s_terminus', '🐧', 'Terminus', 'La glace a trop fondu : tout le monde à l’eau.', 'Scène : un iceberg qui finit'],
  ['s_phoqueglace', '🦭', 'La sieste flottante', 'Le phoque dort mieux quand ça bouge un peu.', 'Scène : un second iceberg'],
  ['s_remiznid', '🧶', 'La bourse du saule', 'Un nid tissé de duvet, avec un petit couloir pour entrer.', 'Scène : le saule, au printemps'],
  ['s_remizpetits', '🐣', 'Trois becs', 'Ils dépassent du nid et réclament.', 'Scène : le saule, après la ponte'],
  ['s_remizenvol', '🍃', 'Le nid vide', 'Ils partent l’un après l’autre.', 'Scène : le saule, l’été'],
  ['s_sourisepi', '🌾', 'En haut de l’épi', 'Si légère que le blé ne plie pas.', 'Scène : le blé, l’été'],
  ['s_sourisplonge', '⬇️', 'Tout le monde en bas', 'L’ombre du faucon vide les épis.', 'Scène : le blé, sous la crécerelle'],
  ['s_crecerellerate', '💨', 'Trois brins de paille', 'Elle rate plus souvent qu’elle ne prend.', 'Scène : le blé, l’été'],
  ['s_belledamenait', '🐛', 'Nées du désert', 'Fleurs et papillons arrivent ensemble.', 'Scène : le désert en fleurs'],
  ['s_belledameroute', '🧭', 'La grande traversée', 'Un demi-gramme, et un très long voyage.', 'Scène : au départ du désert'],
  ['s_belledamelavande', '💜', 'L’arrivée', 'Elles trouvent la lavande sans jamais l’avoir vue.', 'Scène : la lavande, l’été'],
  [
    'milan',
    '🪶',
    'Le milan noir',
    'Il suit les incendies : devant les flammes, tout ce qui se cachait doit sortir.',
    'Au-dessus de la lande, quand elle brûle'
  ],
  [
    'picnoir',
    '🐦‍⬛',
    'Le pic à dos noir',
    'Couleur de tronc brûlé. Il arrive après le feu et repart quand la forêt est revenue.',
    'Sur les troncs noircis'
  ],
  [
    'perdrix',
    '🐔',
    'La perdrix',
    'Elle marche partout, et ne s’envole que quand il n’y a plus d’autre idée.',
    'Dans la bruyère de la lande'
  ],
  [
    'pinlande',
    '🌲',
    'Le pin de la lande',
    'Certaines de ses pommes restent collées par la résine. Seule la chaleur les ouvre.',
    'La lande aux pins'
  ],
  [
    'bruyere',
    '🌸',
    'La bruyère et l’ajonc',
    'Rose à la fin de l’été, jaune au printemps. Ils repartent de la souche.',
    'La lande aux pins'
  ],
  ['epilobe', '🌺', 'L’épilobe', 'L’herbe à feu : la première à fleurir sur la cendre.', 'La lande, l’été qui suit le feu'],
  [
    'morille',
    '🍄‍🟫',
    'La morille de feu',
    'Elle sort au printemps d’après, au pied des troncs noirs, et presque jamais deux ans de suite.',
    'La lande, le printemps qui suit le feu'
  ],
  ['s_orasec', '🌩️', 'L’orage sec', 'De la foudre, et pas une goutte.', 'Scène : la lande, au cœur de l’été'],
  ['s_feulande', '🔥', 'Le front', 'Il va où va le vent.', 'Scène : la lande, après l’orage sec'],
  ['s_milanfeu', '🎯', 'La chasse à la fumée', 'Le milan plonge devant les flammes.', 'Scène : la lande qui brûle'],
  ['s_perdrixvole', '💨', 'Le grand décollage', 'Toute la compagnie part d’un coup.', 'Scène : la lande, aux premières fumées'],
  ['s_pluiefeu', '🌧️', 'La main sur les braises', 'La pluie finit ce que le vent avait commencé.', 'Scène : la fin du feu'],
  ['s_pommepin', '🌰', 'Ouvertes par le feu', 'Les graines tombent sur la cendre tiède.', 'Scène : la lande, juste après'],
  ['s_pousse', '🌱', 'Le premier fil vert', 'Il ne faut pas longtemps.', 'Scène : la cendre'],
  ['s_perdreaux', '🐥', 'Six noix qui courent', 'Les perdreaux de l’année, dans les jeunes pousses.', 'Scène : la lande qui repousse'],
  ['s_troncmort', '🪵', 'Le vieux tronc se couche', 'Il laisse la lumière aux petits.', 'Scène : la jeune forêt'],
  ['s_foretneuve', '🌲', 'La même forêt', 'Tout a changé, on ne voit rien.', 'Scène : deux ans plus tard'],
  [
    'etoilemer',
    '⭐',
    'L’étoile de mer',
    'Cinq bras, des centaines de pieds, et aucune raison de se dépêcher.',
    'Dans les bassins de rochers'
  ],
  [
    'anemone',
    '🌺',
    'L’anémone des rochers',
    'Une goutte rouge à marée basse, une fleur à marée haute. C’est un animal.',
    'Sur les rochers que la mer visite'
  ],
  [
    'ermite',
    '🐚',
    'Le bernard-l’ermite du rivage',
    'Il grandit, sa coquille non. Alors il déménage, et souvent les voisins aussi.',
    'Autour des bassins'
  ],
  ['huitrier', '🐦', 'L’huîtrier-pie', 'Noir, blanc, et un bec orange qui sert de couteau. Il vit à l’heure des marées.', 'Sur l’estran'],
  [
    'gravelot',
    '🐤',
    'Le gravelot',
    'Il pond trois œufs à même le sable, et ment très bien pour les protéger.',
    'Entre la dune et les rochers'
  ],
  [
    'macareux',
    '🐧',
    'Le macareux',
    'Il niche dans un terrier, pêche sous l’eau, et retrouve la même compagne chaque printemps.',
    'Sur la falaise, au printemps et en été'
  ],
  ['mouette', '🕊️', 'La mouette tridactyle', 'Elle élève ses petits sur une corniche large comme une main.', 'Sur la falaise'],
  ['goeland', '🪽', 'Le goéland', 'Pourquoi plonger, quand quelqu’un d’autre rentre avec le poisson ?', 'Au-dessus de la falaise'],
  ['falaise', '🪨', 'La falaise', 'En bas la mer, en haut l’herbe, et tout le monde entre les deux.', 'Au bout du rivage'],
  ['bassin', '🪣', 'Le bassin de rochers', 'Un petit océan oublié, deux fois par saison.', 'À marée basse'],
  ['oyat', '🌾', 'La dune et l’oyat', 'Ses racines cousent le sable.', 'Derrière la plage'],
  ['s_mareehaute', '🌊', 'La pleine mer', 'Elle couvre tout, et n’insiste pas.', 'Scène : le rivage, à marée haute'],
  ['s_mareebasse', '🏖️', 'La basse mer', 'On voit enfin ce qu’il y avait dessous.', 'Scène : le rivage, à marée basse'],
  ['s_anemoneouvre', '🌸', 'La goutte ouvre la main', 'L’eau revient, l’anémone aussi.', 'Scène : la mer qui monte'],
  ['s_coquilleneuve', '🐚', 'Maison à louer', 'La marée a laissé une grande coquille vide.', 'Scène : après une marée haute'],
  [
    's_filecoquilles',
    '📏',
    'Par ordre de taille',
    'Ils se rangent tout seuls, du plus petit au plus grand.',
    'Scène : autour de la coquille vide'
  ],
  ['s_chainecoquilles', '🔁', 'La chaîne des coquilles', 'Une maison se libère, cinq déménagent.', 'Scène : la file des bernard-l’ermite'],
  ['s_huitrierdort', '🦵', 'Sur une patte', 'Ils attendent que la mer rende la plage.', 'Scène : les huîtriers, à marée haute'],
  ['s_huitrierouvre', '🔪', 'Le couteau orange', 'Un coup de bec au bon endroit.', 'Scène : les huîtriers, à marée basse'],
  ['s_gravelotfeint', '🎭', 'L’aile cassée', 'Elle n’est pas cassée.', 'Scène : quelqu’un approche du nid du gravelot'],
  ['s_gravelotgueri', '✨', 'Guérison immédiate', 'Le danger est assez loin.', 'Scène : juste après'],
  [
    's_graveletpoussin',
    '🐣',
    'Trois cailloux se lèvent',
    'Ils courent avant d’avoir une heure.',
    'Scène : le nid du gravelot, au début de l’été'
  ],
  ['s_macareuxretour', '🚪', 'Le retour des macareux', 'Chacun retrouve sa porte.', 'Scène : la falaise, au printemps'],
  ['s_macareuxpoisson', '🐟', 'Le bec plein', 'Bien rangés, tous dans le même sens ou presque.', 'Scène : un retour de pêche'],
  ['s_macareuxbec', '💕', 'Clac, clac', 'Ils se frottent le bec pour se dire bonjour.', 'Scène : deux macareux devant leur terrier'],
  [
    's_petitmacareux',
    '🌙',
    'La nuit du départ',
    'Le petit quitte la falaise seul, une nuit d’été.',
    'Scène : la falaise, une nuit de fin d’été'
  ],
  ['s_goelandvole', '🏴‍☠️', 'Le pirate', 'Il attend au-dessus de la falaise.', 'Scène : un macareux qui rentre chargé'],
  [
    's_amitie',
    '🤝',
    'Souvent ensemble',
    'À force de se croiser, deux bêtes finissent par se choisir.',
    'Scène : deux animaux qui portent un nom'
  ],
  ['volcan', '🌋', 'L’île-volcan', 'Sortie de la mer sous vos yeux. Elle grandit même quand vous n’êtes pas là.', 'Au large'],
  ['iguanemarin', '🦎', 'L’iguane marin', 'Le seul lézard qui broute sous la mer. Il rend le sel en éternuant.', 'Sur la plage noire'],
  [
    'fregate',
    '🎈',
    'La frégate',
    'Elle vole des semaines sans se poser. Au printemps, le mâle gonfle sa gorge comme un ballon.',
    'Au-dessus de l’île'
  ],
  [
    'tortuegeante',
    '🐢',
    'La tortue géante',
    'Elle flotte, elle dérive, elle arrive. Puis elle vit cent cinquante ans.',
    'Sur l’île, quand il y a de quoi manger'
  ],
  ['ohia', '🌺', 'L’ohia', 'Le premier arbre à oser la lave.', 'Sur les pentes de l’île'],
  ['fougereile', '🌿', 'La fougère de lave', 'Tout commence par une fissure.', 'Sur l’île, la première année'],
  ['s_merbout', '🫧', 'La mer bout', 'À un endroit précis.', 'Scène : au large, avant la naissance de l’île'],
  ['s_ilenait', '🌋', 'Naissance d’une île', 'Elle sort, elle fume, elle grandit.', 'Scène : au large, une seule fois par planète'],
  ['s_terreneuve', '🖤', 'Terre neuve', 'Personne n’a jamais marché ici.', 'Scène : l’île vient de finir de naître'],
  ['s_coulee', '🔥', 'La coulée', 'Elle descend au pas.', 'Scène : l’île, de temps en temps'],
  ['s_lavemer', '♨️', 'Le feu et l’eau', 'Là où ils se touchent, il y a une plage de plus.', 'Scène : une coulée qui atteint la mer'],
  ['s_fougere', '🌱', 'La première fissure', 'Le vent avait des graines dans les poches.', 'Scène : l’île, la première année'],
  ['s_radeau', '🪵', 'Le radeau', 'Des iguanes arrivent sur un tas de branches, sans l’avoir décidé.', 'Scène : l’île, la première année'],
  ['s_ohia', '🌳', 'Le premier arbre', 'À même la lave.', 'Scène : l’île, la deuxième année'],
  ['s_fregates', '🪽', 'Enfin un perchoir', 'Les frégates ont vu l’île de très loin.', 'Scène : l’île, la première année'],
  ['s_ballonrouge', '🎈', 'Le ballon rouge', 'Il attend un avis.', 'Scène : les frégates, au printemps'],
  ['s_iguanenage', '🌊', 'Le dragon à la mer', 'Il va brouter les algues.', 'Scène : les iguanes, quand ils ont assez chauffé'],
  ['s_iguanesel', '🤧', 'Atchoum', 'Le sel ressort par le nez.', 'Scène : un iguane qui revient du bain'],
  ['s_iguanetas', '🌙', 'Tous en tas', 'Pour garder le chaud.', 'Scène : les iguanes, la nuit'],
  ['s_tortue', '🐢', 'L’arrivée de la tortue', 'Personne ne l’a vue venir.', 'Scène : l’île, vers deux ans'],
  ['s_ileforet', '🏝️', 'L’île verte', 'On jurerait qu’elle a toujours été là.', 'Scène : l’île, vers trois ans'],
  ['arbrisseau', '🌱', 'L’éclaireur', 'Entre deux milieux, il y a toujours quelqu’un qui a dépassé la ligne.', 'À la lisière, partout'],
  [
    'fauvettelisiere',
    '🐦',
    'La fauvette',
    'Elle mange d’un côté et sème de l’autre. Les frontières lui doivent beaucoup.',
    'De buisson en buisson'
  ],
  [
    's_lisiere',
    '🌿',
    'La lisière',
    'Le meilleur endroit : on y a deux mondes pour le prix d’un.',
    'Scène : entre deux milieux, vu de près'
  ],
  ['s_grainelisiere', '🌰', 'La graine voyageuse', 'Une fauvette vient d’agrandir la forêt.', 'Scène : là où une fauvette se pose'],
  ['zebre', '🦓', 'Le zèbre', 'Noir à rayures blanches, ou l’inverse. Il n’a jamais tranché.', 'Sur les pistes, toujours en voyage'],
  ['gnou', '🐂', 'Le gnou', 'Des cornes, une barbe, et mille kilomètres dans les pattes.', 'Avec les zèbres, un peu derrière'],
  ['piste', '👣', 'La piste', 'Personne ne l’a tracée. Tout le monde l’a faite.', 'D’un point d’eau à l’autre'],
  ['s_granddepart', '🧭', 'Le grand départ', 'Une bête se lève, puis toutes.', 'Scène : quand l’herbe est finie'],
  ['s_abreuvoir', '💧', 'À l’abreuvoir', 'On boit côte à côte, une oreille derrière.', 'Scène : au bout d’une piste'],
  ['s_croisement', '🤝', 'La rencontre', 'Deux troupeaux sur la même piste. On ralentit, on regarde, on passe.', 'Scène : sur les pistes'],
  [
    's_treve',
    '🕊️',
    'La trêve de l’eau',
    'Autour du point d’eau, plusieurs espèces et pas une dispute.',
    'Scène : à un point d’eau partagé'
  ],
  [
    's_ruade',
    '💨',
    'La débandade',
    'Les rayures se mélangent, et le loup ne sait plus qui regarder.',
    'Scène : quand un prédateur approche'
  ],
  [
    's_hautbas',
    '🌾',
    'Le haut et le bas',
    'Le zèbre coupe les tiges, le gnou mange les feuilles. Ils ont besoin l’un de l’autre.',
    'Scène : quand le troupeau broute'
  ],
  [
    's_departboire',
    '🦌',
    'Aller boire',
    'Les cerfs et les dromadaires quittent leur coin pour l’eau, puis reviennent.',
    'Scène : le jour, en plein voyage'
  ],
  ['choucas', '🐦', 'Le choucas', 'Le vent fort vide le ciel. Lui, il sort jouer.', 'Autour du plus haut sommet'],
  [
    'versanthumide',
    '🌧️',
    'Le versant humide',
    'Le vent arrive de la mer et laisse ici tout ce qu’il porte.',
    'Du côté du vent, au pied des montagnes'
  ],
  ['versantsec', '🌾', 'Le versant sec', 'De l’autre côté, il ne reste au vent plus rien à pleuvoir.', 'Derrière les montagnes'],
  ['arbredrapeau', '🌲', 'L’arbre drapeau', 'Il indique le vent, même les jours où il n’y en a pas.', 'Sur les crêtes et les côtes'],
  [
    's_brumevallee',
    '🌫️',
    'La brume des creux',
    'Elle descend la nuit et s’en va au premier vrai soleil.',
    'Scène : à l’aube, dans une vallée'
  ],
  [
    's_merdenuages',
    '☁️',
    'La mer de nuages',
    'Les hauteurs flottent. Il faut un peu de recul pour la voir.',
    'Scène : à l’aube, vu de haut'
  ],
  [
    's_nuagechapeau',
    '🎩',
    'Le nuage chapeau',
    'Il se défait d’un bord et se refait de l’autre, si bien qu’il ne bouge pas.',
    'Scène : sur un sommet, par grand vent'
  ],
  [
    's_foehn',
    '🌬️',
    'Le vent qui descend',
    'Il a perdu son eau en montant. Il redescend chaud et sec.',
    'Scène : derrière une montagne, par grand vent'
  ],
  ['s_choucasjeu', '🎢', 'Les acrobates', 'Replier les ailes, tomber, les rouvrir. Recommencer.', 'Scène : autour du plus haut sommet'],
  [
    'loutremer',
    '🦦',
    'La loutre de mer',
    'Elle vit sur le dos. Le ventre sert de table, de berceau et d’établi.',
    'À la surface, au-dessus d’une forêt de laminaires'
  ],
  [
    'oursin',
    '🟣',
    'L’oursin',
    'Il broute le pied des laminaires. Seul, ce n’est rien. À trente, c’est un désert.',
    'Au fond, dans les laminaires'
  ],
  [
    'hippocampe',
    '🌾',
    'L’hippocampe',
    'Le poisson le plus lent de tous. Il se tient aux herbes pour ne pas être emporté.',
    'Dans l’herbier, sous l’eau'
  ],
  [
    'gorette',
    '🐟',
    'La gorette',
    'Le jour au récif, la nuit dans l’herbier. Elle porte à l’un ce qu’elle a mangé chez l’autre.',
    'Entre le récif et l’herbier'
  ],
  [
    'lisieremer',
    '🌊',
    'La lisière sous l’eau',
    'Quelques herbes entre les pierres, une laminaire toute seule : un pays commence dans un autre.',
    'Sous l’eau, entre deux fonds'
  ],
  [
    's_loutrepierre',
    '🪨',
    'Le bon outil',
    'Une pierre bien choisie se garde longtemps, dans un pli sous le bras.',
    'Scène : une loutre de mer casse un oursin'
  ],
  [
    's_radeauloutre',
    '🌙',
    'Le radeau',
    'Se tenir par la patte, pour se réveiller au même endroit.',
    'Scène : la nuit, au-dessus des laminaires'
  ],
  ['s_loutrecache', '🖤', 'L’ombre', 'Une orque passe. La forêt sert aussi à cela.', 'Scène : quand les orques approchent des loutres'],
  ['s_oursinfront', '🟣', 'La forêt couchée', 'Trop d’oursins, plus assez de loutres : la forêt recule.', 'Scène : dans les laminaires'],
  [
    's_foretrevient',
    '🌿',
    'La forêt revient',
    'Une laminaire peut prendre un empan par jour, si on la laisse.',
    'Scène : quand les oursins ont été mangés'
  ],
  [
    's_hippodanse',
    '💞',
    'La danse du matin',
    'Le même partenaire, chaque jour, toute la saison.',
    'Scène : dans l’herbier, au lever du soleil'
  ],
  [
    's_gorettedepart',
    '🌆',
    'La file du soir',
    'Les plus vieilles montrent le chemin aux plus jeunes.',
    'Scène : au récif, au coucher du soleil'
  ],
  [
    's_goretteretour',
    '🌅',
    'La file du matin',
    'Elles rentrent par le même chemin, à quelques brins près.',
    'Scène : dans l’herbier, avant le lever du soleil'
  ],
  [
    'tapismousse',
    '🌱',
    'Le tapis de mousse',
    'Une forêt haute d’un doigt. Elle n’a pas de racines et boit par les feuilles.',
    'Au pied des arbres, du côté humide'
  ],
  [
    'tardigrade',
    '🐻',
    'L’ours d’eau',
    'Plus petit qu’un point. Il survit au gel, au vide et à la soif. Il n’en tire aucune fierté.',
    'Dans la mousse, de tout près'
  ],
  [
    'cloporte',
    '🪲',
    'Le cloporte',
    'Un crustacé qui a quitté la mer. Il respire encore par des branchies.',
    'Sous la mousse, la nuit ou après la pluie'
  ],
  ['vessedeloup', '🍄', 'La vesse-de-loup', 'Une boule pleine de fumée. La pluie appuie dessus, le vent fait le reste.', 'Dans la mousse'],
  [
    'sauterelle',
    '🦗',
    'La sauterelle',
    'Elle entend avec ses pattes de devant et chante avec ses ailes.',
    'Dans le pré, au ras de l’herbe'
  ],
  ['mante', '🙏', 'La mante religieuse', 'Le seul insecte qui tourne la tête pour vous regarder.', 'Sur une tige, en été et en automne'],
  ['tenebrion', '🪲', 'Le ténébrion', 'Dans le désert, il ne pleut pas. Il a appris à boire la brume.', 'Dans les dunes, à l’aube'],
  [
    's_mousseverte',
    '💧',
    'La mousse se réveille',
    'Quelques minutes de pluie, et elle a tout oublié.',
    'Scène : dans la mousse sèche, quand il pleut'
  ],
  [
    's_oursdeau',
    '⏳',
    'Le retour de l’ours d’eau',
    'Il s’était vidé de son eau. Il se remplit et repart.',
    'Scène : dans la mousse, quand il pleut enfin'
  ],
  [
    's_champinuit',
    '🍄',
    'Une nuit plus tard',
    'Le champignon était là depuis longtemps, sous la terre. On ne voit que le fruit.',
    'Scène : dans la mousse humide, en automne'
  ],
  [
    's_gouttetombe',
    '💦',
    'La goutte de trop',
    'La feuille plie, lâche, et remonte en tremblant.',
    'Scène : au ras du sol, à l’aube ou sous la pluie'
  ],
  [
    's_vessepouf',
    '💨',
    'Le soupir',
    'Un nuage de spores, brun et doux. Une sur un milliard fera un champignon.',
    'Scène : dans la mousse, sous la pluie'
  ],
  [
    's_cloporteboule',
    '⚫',
    'La porte fermée',
    'Il ne craint plus rien, et il ne voit plus rien non plus.',
    'Scène : quand une bête passe près d’un cloporte'
  ],
  ['s_sautegerbe', '🌿', 'L’herbe qui saute', 'Chaque pas en fait partir trois.', 'Scène : quand un troupeau traverse le pré'],
  ['s_mantefrappe', '⚡', 'Le geste de la mante', 'Un vingtième de seconde. L’attente a duré la matinée.', 'Scène : dans le pré, en été'],
  ['s_manterate', '💫', 'Manqué', 'Elle se remet en place, comme si de rien n’était.', 'Scène : dans le pré, en été'],
  [
    's_boitbrume',
    '🌫️',
    'Boire la brume',
    'La goutte se forme sur le dos, grossit, et roule jusqu’à la bouche.',
    'Scène : dans les dunes, à l’aube'
  ],
  [
    's_grandprintemps',
    '🌷',
    'Le grand printemps',
    'Après une année de pluie, la prairie fleurit plus que de raison. Les faons aussi seront nombreux.',
    'Scène : au printemps d’une année pluvieuse'
  ],
  [
    's_glandee',
    '🌰',
    'L’année à glands',
    'Certains automnes, tous les chênes donnent à la fois. Il en restera assez pour faire une forêt.',
    'Scène : un automne sur trois ou quatre'
  ],
  [
    's_lkpeur',
    '🐺',
    'À l’ombre des loups',
    'Les cerfs évitent le territoire de la meute. Les jeunes arbres y grandissent tranquilles.',
    'Scène : de jeunes arbres près de la meute'
  ],
  [
    's_loupseul',
    '🐾',
    'Le nouveau venu',
    'Un loup solitaire a trouvé une meute à qui il manquait quelqu’un.',
    'Scène : quand la meute est petite et les cerfs nombreux'
  ],
  [
    's_choeuraube',
    '🌅',
    'Le chœur de l’aube',
    'Ils n’ont pas chanté ensemble : chacun est entré à sa lumière, toujours dans le même ordre.',
    'Au printemps, près des arbres, juste avant le jour'
  ],
  [
    's_vtfilm',
    '🎞',
    'Le film d’une vie',
    'Les lieux d’une bête, dans l’ordre où elle les a connus.',
    'Dans le journal, sur la page d’une bête'
  ],
  [
    's_vtfleurs',
    '🤍',
    'Les fleurs de quelqu’un',
    'Elles poussent là où une bête s’est endormie.',
    'Au printemps et en été, là où une vie s’est finie'
  ],
  ['s_vtpetit', '🐣', 'Depuis le début', 'Suivre un petit, et rester jusqu’à la fin.', 'Dans le menu, « Suivre un petit »'],
  [
    's_utterrier',
    '🐇',
    'Dans le terrier',
    'Deux portes, quatre chambres, et quelqu’un dort dans chacune.',
    'Zoomez dans l’herbe, près des lapins, puis zoomez encore'
  ],
  ['s_utblaireau', '🦡', 'Chez le blaireau', 'Une chambre, un tas de foin, un ronflement.', 'Sous le terrier du blaireau, de jour'],
  [
    's_utfourmi',
    '🐜',
    'Dans la fourmilière',
    'Un grenier, une nurserie, et une reine au milieu.',
    'Zoomez sur une fourmilière, puis zoomez encore'
  ],
  ['s_utracine', '🌳', 'Les racines', 'L’arbre est aussi grand dessous que dessus.', 'Zoomez au pied d’un arbre, puis zoomez encore'],
  [
    's_utterre',
    '🪱',
    'La terre',
    'Des vers, des bulbes, une taupe : le sol est habité.',
    'Zoomez n’importe où dans un pré, puis zoomez encore'
  ],
  ['s_utsable', '🦊', 'Sous le sable', 'À un mètre, il fait bon. Tout le monde le sait.', 'Zoomez dans le désert, puis zoomez encore'],
  [
    's_utsavane',
    '🏰',
    'Sous la savane',
    'Une termitière qui respire, ou des suricates en tas.',
    'Zoomez dans la savane, puis zoomez encore'
  ],
  ['s_utjungle', '🍄', 'Sous la jungle', 'Des fourmis jardinières, et leurs champignons.', 'Zoomez dans la jungle, puis zoomez encore'],
  [
    's_utrouge',
    '🍯',
    'Sous la terre rouge',
    'Un wombat, des pots de miel, une grenouille qui attend.',
    'Zoomez dans le bush, puis zoomez encore'
  ],
  ['s_utmont', '💎', 'Sous la montagne', 'Des marmottes entre les rochers, et une géode.', 'Zoomez sur la montagne, puis zoomez encore'],
  ['s_utrive', '🐀', 'Sous la berge', 'Une porte sur le pré, une porte sous l’eau.', 'Zoomez tout au bord de l’eau, puis zoomez encore'],
  ['s_utrenard', '🦊', 'Chez la renarde', 'Une grande chambre, de jour.', 'Zoomez dans la forêt, puis zoomez encore'],
  [
    's_utmer',
    '🐚',
    'Sous le fond de la mer',
    'Sous le sable, on filtre. Dans la roche, on guette.',
    'Plongez, puis zoomez encore vers le fond'
  ],
  ['s_utrecif', '🪸', 'Dans le récif', 'Une ville bâtie sur ses anciennes villes.', 'Plongez au-dessus du corail, puis zoomez encore'],
  [
    's_utabysse',
    '🌫️',
    'Sous les abysses',
    'L’eau descend froide, elle remonte noire.',
    'Plongez là où la mer est la plus profonde, puis zoomez encore'
  ],
  [
    's_utvolcan',
    '🌋',
    'Sous le volcan',
    'Une chambre de feu, et tout le poids de l’île dessus.',
    'Zoomez sur l’île-volcan, puis zoomez encore'
  ],
  ['s_utgeyser', '♨️', 'Sous le geyser', 'Une cocotte-minute, avec de la patience.', 'Zoomez près du geyser, puis zoomez encore'],
  ['s_utgrotte', '🦇', 'Dans la montagne', 'Une goutte, mille ans, une cathédrale.', 'Zoomez sur la montagne, puis zoomez encore'],
  ['s_utplage', '🏖️', 'Sous la plage', 'Des crabes, des palourdes, et des œufs qui attendent.', 'Zoomez sur une plage, puis zoomez encore'],
  ['s_utglacier', '🏔️', 'Dans le glacier', 'Chaque hiver y a laissé une ligne.', 'Zoomez sur les terres polaires, puis zoomez encore'],
  ['s_utbanquise', '🧊', 'Sous la banquise', 'Le dessous de la glace est un pré.', 'Zoomez sur la mer gelée, puis zoomez encore'],
  ['s_utlac', '🐟', 'Sous le lac', 'L’hiver, tout au fond, il fait encore quatre degrés.', 'Zoomez sur un lac, puis zoomez encore'],
  ['s_uthiver', '❄️', 'Dessous, en hiver', 'Le gel s’arrête à une main de profondeur. Plus bas, on dort.', 'Sous la terre, en hiver'],
  [
    's_utpetits',
    '🐰',
    'Les lapereaux',
    'Nés sans poils et sans rien voir, dans un nid doublé de fourrure.',
    'Au printemps, dans le terrier : touchez le nid'
  ],
  [
    's_utmycel',
    '🍄',
    'Les fils des champignons',
    'Ils relient les arbres entre eux, et font passer le sucre.',
    'Sous un arbre : touchez une lueur'
  ],
  ['s_uttaupe', '🕳️', 'La taupe', 'Elle fait sa ronde toutes les quatre heures, jour et nuit.', 'Sous un pré ou un arbre'],
  ['s_utreine', '👑', 'La reine', 'Elle ne commande rien. Elle pond.', 'Au fond de la fourmilière'],
  ['s_utloir', '🐭', 'Le loir', 'Sept mois de sommeil. C’est de là que vient l’expression.', 'Sous un arbre, de l’automne au printemps'],
  [
    's_utcigale',
    '🦗',
    'La cigale d’en bas',
    'Elle boit la sève des racines pendant des années, puis elle monte chanter.',
    'Sous la terre, touchez sa loge'
  ],
  [
    's_eclipse',
    '🌑',
    'L’éclipse',
    'La lune passe devant le soleil. Le monde se tait deux minutes.',
    'Un jour d’été ou d’automne, une année sur deux'
  ],
  [
    's_vapeurmer',
    '☁️',
    'La mer qui monte',
    'Au soleil, l’eau s’élève et devient nuage. Il ira se vider sur la montagne.',
    'De jour, près d’un nuage au-dessus de la mer'
  ],
  [
    's_cst_ourse',
    '🐻',
    'La Grande Ourse',
    'Prolongez le bord de la casserole : l’étoile Polaire est au bout.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_petiteourse',
    '⭐',
    'La Petite Ourse',
    'Au bout de sa queue, l’étoile qui ne bouge pas.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_cassiopee',
    '👑',
    'Cassiopée',
    'Cinq étoiles en zigzag, en face de l’Ourse.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_orion',
    '🏹',
    'Orion',
    'Une épaule rousse, un pied bleu, trois étoiles à la ceinture.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  ['s_cst_cygne', '🦢', 'Le Cygne', 'Il vole le long de la Voie lactée.', 'La nuit, au ras du sol : attendez qu’elle se dessine'],
  [
    's_cst_lyre',
    '🎵',
    'La Lyre',
    'Toute petite, avec Véga, l’une des plus brillantes.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_lion',
    '🦁',
    'Le Lion',
    'Un point d’interrogation à l’envers : sa crinière.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_scorpion',
    '🦂',
    'Le Scorpion',
    'Son cœur est rouge et s’appelle Antarès.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_taureau',
    '🐂',
    'Le Taureau',
    'Un V d’étoiles pour la tête, et les Pléiades sur le dos.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_cst_croixsud',
    '✨',
    'La Croix du Sud',
    'Quatre étoiles qui montrent le sud.',
    'La nuit, au ras du sol : attendez qu’elle se dessine'
  ],
  [
    's_rdfleur',
    '🌙',
    'La fleur d’une nuit',
    'Elle s’ouvre au noir, parfume jusqu’à l’aube, et se referme pour toujours.',
    'Certains jours seulement, la nuit'
  ],
  [
    's_rdgeant',
    '🐋',
    'Le géant de passage',
    'Une baleine bleue et son petit. Son cœur est grand comme un mouton, ou deux.',
    'Certains jours seulement, au large'
  ],
  ['s_rdpluie', '🌠', 'La pluie d’étoiles', 'Elles partent toutes du même coin de ciel.', 'Certaines nuits seulement'],
  [
    's_rdpapillons',
    '🦋',
    'L’arbre à papillons',
    'Les monarques voyagent des mois pour dormir sur le même arbre que leurs arrière-grands-parents.',
    'Certains jours seulement, au soleil'
  ],
  [
    's_carcurieux',
    '🐑',
    'La curiosité',
    'Une bête s’approche d’une autre qui n’est pas de sa famille, le cou tendu.',
    'Suivez une bête curieuse'
  ],
  ['s_caramis', '🤝', 'Les inséparables', 'Deux amis, côte à côte. Ils se sont choisis pour la vie.', 'Dans les troupeaux, le jour'],
  ['s_carjoue', '💫', 'Pour le plaisir', 'Un tour au galop, sans raison.', 'Suivez une bête joueuse'],
  ['s_carcoin', '🌳', 'Le coin préféré', 'Chacun a le sien, et y revient le soir.', 'Quand le soleil baisse'],
  ['s_carseul', '🌾', 'Un peu à l’écart', 'Ni triste ni perdu : il aime le calme.', 'Suivez une bête solitaire'],
  [
    'becasseau',
    '🐦',
    'Le bécasseau',
    'Petit, gris, toujours pressé. Il vit exactement au bord de la vague.',
    'Sur les grèves douces, à marée basse'
  ],
  ['courlis', '🪶', 'Le courlis', 'Son bec courbe sent les vers sans les voir.', 'Sur le sable mouillé'],
  ['etoilemer', '⭐', 'L’étoile de mer', 'Cinq bras, pas de cerveau, et beaucoup de patience.', 'Dans les mares, quand la mer est basse'],
  [
    's_ltbasse',
    '🌊',
    'La mer s’en va',
    'Elle découvre du sable mouillé, des algues et des mares pleines de monde.',
    'Restez près d’une côte'
  ],
  [
    's_ltvives',
    '🌕',
    'La grande marée',
    'À la pleine et à la nouvelle lune, la mer va plus loin.',
    'Au bord de la mer, lune pleine ou nouvelle'
  ],
  ['s_ltbecasseau', '🐦', 'Devant la vague', 'La bande court, la vague aussi. Personne ne gagne.', 'Sur une grève, à marée basse'],
  ['s_ltcrabe', '🦀', 'De côté', 'Un crabe traverse la plage sans regarder où il va.', 'Sur le sable découvert'],
  ['s_ltetoile', '⭐', 'L’étoile dans la mare', 'La mer reviendra la chercher.', 'Zoomez sur une mare'],
  ['s_ltcourlis', '🪶', 'Le bec du courlis', 'Il plonge entier, et ressort avec quelqu’un.', 'Suivez un courlis'],
  ['s_ltenvol', '💨', 'L’envol des bécasseaux', 'Gris d’un côté, blancs de l’autre : la bande clignote.', 'Touchez la bande'],
  [
    'clairiere',
    '🌳',
    'La clairière',
    'Un trou dans la forêt, ouvert un jour de grand vent. Elle se referme en douze ans.',
    'Quelque part dans un bois'
  ],
  ['s_foterre', '🪵', 'La terre nue', 'Des troncs couchés, du soleil, et tout à recommencer.', 'Dans une clairière qui vient de s’ouvrir'],
  ['s_foepilobe', '🌸', 'Les pionnières', 'Les épilobes roses arrivent les premières.', 'Dans la clairière, vers la deuxième année'],
  ['s_foronce', '🌿', 'La ronce', 'Elle pique, et protège les petits arbres.', 'Dans la clairière, après deux ans'],
  ['s_fobouleau', '🍃', 'Les bouleaux', 'Les premiers arbres : rapides, clairs, généreux.', 'Dans la clairière, après trois ans'],
  ['s_foombre', '🌱', 'À l’ombre des bouleaux', 'Les chênes grandissent sans se presser.', 'Dans la clairière, après six ans'],
  ['s_fochene', '🌳', 'Le tour des chênes', 'Les bouleaux se couchent, les chênes se touchent.', 'Dans la clairière, après dix ans'],
  [
    's_fofermee',
    '🌲',
    'La forêt refermée',
    'Fougères, jacinthes, et une souche couverte de mousse.',
    'Dans la clairière, après treize ans'
  ],
  ['s_fosouche', '🪵', 'La souche se souvient', 'Seize ans de forêt en une demi-minute.', 'Touchez la souche, au milieu de la clairière'],
  ['s_forecommence', '🌬️', 'Tout recommence', 'Le vieux bois s’ouvre, et la vie reprend du début.', 'Un soir d’orage, dans un vieux bois'],
  ['s_forouge', '🐦', 'Le plus haut perchoir', 'Le rouge-gorge monte à mesure que la forêt pousse.', 'Dans la clairière, le jour'],
  [
    's_ccnuit',
    '🎼',
    'Le concert de la nuit',
    'Les grillons donnent le tempo, la chouette pose la mélodie.',
    'Restez près du sol, une nuit douce, musique allumée'
  ],
  [
    's_ccmer',
    '🌊',
    'La basse de la mer',
    'La houle tient les notes graves, les oiseaux chantent dessus.',
    'Près du rivage, musique allumée'
  ],
  [
    's_ccreponse',
    '🐦',
    'Question, réponse',
    'Un oiseau propose un motif, un autre lui répond.',
    'Là où deux espèces d’oiseaux se croisent, musique allumée'
  ],
  ['s_cctempo', '👣', 'Au pas du troupeau', 'Les sabots marquent la mesure.', 'Près des bêtes, musique allumée'],
  ['s_ccsolo', '🎻', 'Le soliste', 'L’animal que vous suivez joue le thème.', 'Suivez un animal, musique allumée'],
  ['s_toumuseau', '👃', 'Nez à nez', 'Deux museaux se touchent. C’est ainsi qu’on se dit bonjour.', 'Dans les troupeaux, entre deux amis'],
  ['s_toubeche', '🤝', 'Tête-bêche', 'Chacun gratte le dos de l’autre, là où l’on n’arrive pas tout seul.', 'Dans les troupeaux, le jour'],
  [
    's_toufrotte',
    '🌳',
    'Le bon côté de l’arbre',
    'Le flanc contre l’écorce, et l’arbre qui tremble un peu.',
    'Près d’un arbre, dans un troupeau'
  ],
  [
    's_cxreve',
    '🌅',
    'Le regard au loin',
    'Une grande bête s’arrête, et regarde la lumière.',
    'Éléphants, girafes, kangourous, bœufs musqués, un jour calme'
  ],
  ['s_cxjoue', '🌀', 'Un tour pour rire', 'Un tour de piste, sans rien au bout.', 'Suivez les plus jeunes'],
  ['s_cxblotti', '🫂', 'Flanc contre flanc', 'Quand il fait frais, on se couche à deux.', 'Capybaras, kangourous, loups blancs'],
  [
    's_ptessai',
    '🐣',
    'Comme maman',
    'Un petit regarde un grand, puis essaie. Ce n’est pas encore ça.',
    'Suivez un agneau, un faon ou un éléphanteau'
  ],
  [
    's_ptchute',
    '🙃',
    'Les pattes emmêlées',
    'Le nez d’abord, le derrière ensuite. Puis debout, l’air de rien.',
    'Près des tout-petits, au printemps'
  ],
  ['s_ptsait', '🌱', 'Ça y est', 'À force d’essais, un petit fait enfin le geste au bon moment.', 'Suivez le même petit assez longtemps'],
  [
    's_vgvieux',
    '🍂',
    'Le pas des vieux',
    'La tête un peu plus basse, le pas plus court, et tout le temps devant soi.',
    'Suivez une bête au poil blanchi'
  ],
  ['s_vgattend', '⏳', 'Celui qu’on attend', 'Quand un vieux traîne, quelqu’un s’arrête et se retourne.', 'Dans un troupeau en marche'],
  [
    's_vgpasse',
    '👑',
    'Après moi',
    'Le plus vieux va trouver le suivant. Désormais, c’est lui qui mène.',
    'Chez les moutons et les loups, un jour calme'
  ],
  [
    'guignette',
    '🐦',
    'Le chevalier guignette',
    'Brun dessus, blanc dessous. Sa queue n’arrête jamais de hocher.',
    'Sur les bancs de gravier, dans les virages'
  ],
  [
    's_rideborde',
    '🌊',
    'Hors du lit',
    'La rivière couvre les prés, sans bruit, puis s’en retourne.',
    'Au bas des rivières, après de grosses pluies'
  ],
  ['s_rilimon', '🌱', 'Le cadeau de la crue', 'L’eau repart et laisse du limon. L’herbe s’en souvient.', 'Quand la crue redescend'],
  ['s_ribras', '🪷', 'Le bras mort', 'Un ancien virage, oublié par le courant. Les nénuphars s’y plaisent.', 'Près des virages, en plaine'],
  ['s_rigravier', '🪨', 'Les bancs de gravier', 'Ce que la rivière porte, elle finit par le poser.', 'Dans les virages, à eau basse'],
  ['s_riguign', '🪺', 'Changer de banc', 'L’eau monte, ou quelqu’un approche. On ira plus loin.', 'Près d’un chevalier guignette'],
  [
    'salamandre',
    '🦎',
    'La salamandre',
    'Noire et jaune, elle ne sort que quand tout est mouillé.',
    'Sous les arbres, la nuit ou sous la pluie, hors de l’hiver'
  ],
  [
    's_sotapis',
    '🍁',
    'Le tapis',
    'Toutes les feuilles sont descendues. Elles ne vont pas loin.',
    'Au pied des arbres, à la fin de l’automne'
  ],
  [
    's_soprintemps',
    '🌿',
    'Ce que l’arbre reprend',
    'Les feuilles défaites sont devenues de la terre, et la terre, un arbre.',
    'Au printemps, sous un arbre'
  ],
  [
    's_socepes',
    '🍄',
    'La cueillette de personne',
    'Des cèpes et des girolles, là où les feuilles sont épaisses.',
    'En automne, après la pluie'
  ],
  [
    's_sofouille',
    '🍂',
    'Sous les feuilles',
    'Merles, hérissons et sangliers retournent le tapis, une feuille après l’autre.',
    'En automne, près d’un merle ou d’un sanglier'
  ],
  ['s_sosala', '🌧️', 'La promenade mouillée', 'Elle marche comme on réfléchit.', 'Quand il pleut, au pied des arbres'],
  [
    's_nucirrus',
    '🪶',
    'Les cheveux du ciel',
    'Des filaments de glace, très haut, peignés par le vent.',
    'Certains jours, en regardant l’horizon'
  ],
  ['s_numoutons', '🐑', 'Le ciel moutonné', 'Des centaines de petits nuages, bien rangés.', 'Certains jours, en regardant l’horizon'],
  [
    's_nutour',
    '🏰',
    'La tour de l’été',
    'Elle pousse tout l’après-midi, puis s’étale contre le plafond du ciel.',
    'Un après-midi d’été, vers l’horizon'
  ],
  [
    's_nueclair',
    '⚡',
    'Les éclairs de chaleur',
    'Le nuage s’allume de l’intérieur. On n’entend rien.',
    'Une nuit d’été, après une journée lourde'
  ],
  [
    's_nulentille',
    '🥞',
    'Les assiettes du vent',
    'Une pile de nuages lisses, posée au-dessus d’un sommet.',
    'Au-dessus des montagnes, les jours de grand vent'
  ],
  [
    's_nuapres',
    '💧',
    'Après la pluie',
    'La terre fume, les arbres s’égouttent, la lumière est neuve.',
    'Quand une averse s’arrête, en plein jour'
  ],
  [
    'bruant',
    '🐦',
    'Le bruant des neiges',
    'Blanc dessous, roux sur la tête. Il aime ce que les autres fuient.',
    'En hiver, sur les champs blancs'
  ],
  ['s_neprofonde', '❄️', 'La neige épaisse', 'Elle s’est entassée derrière les troncs et coiffe les pierres.', 'Au cœur de l’hiver'],
  ['s_nefonte', '🌱', 'Le côté du soleil', 'La neige part d’abord des pentes qui regardent le soleil.', 'Au tout début du printemps'],
  ['s_nepaquet', '🌲', 'La branche qui lâche', 'Un paquet tombe, la branche remonte.', 'Sous les arbres enneigés, au soleil ou au vent'],
  [
    's_negite',
    '🦌',
    'La place tiède',
    'L’ovale laissé par une bête qui a dormi sous la neige.',
    'En hiver, au réveil des biches ou des loups'
  ],
  ['s_neboule', '⚪', 'La boule de neige', 'Elle roule toute seule, et grossit en chemin.', 'En hiver, sur les pentes des montagnes'],
  ['s_nevague', '🌊', 'La vague de bruants', 'Ceux de derrière passent devant, sans fin.', 'En hiver, sur les champs blancs'],
  ['s_neflocons', '🕊️', 'Les flocons qui remontent', 'Toute la bande se lève d’un coup.', 'En hiver, quand quelqu’un approche des bruants'],
  ['foubleu', '💙', 'Le fou à pieds bleus', 'Il lève un pied, puis l’autre. C’est toute une déclaration.', 'Sur l’île aux palmes'],
  ['otarie', '🦭', 'L’otarie', 'Elle dort au soleil comme si c’était un métier.', 'Sur l’île rose, au bord de l’eau'],
  ['maki', '🐒', 'Le maki', 'Une queue rayée, des yeux orange, et l’amour du matin.', 'Sur l’île au baobab'],
  ['s_isile0', '🏝️', 'L’île aux palmes', 'Cinq cocotiers, du sable, des oiseaux amoureux.', 'Au large'],
  ['s_isile1', '🌸', 'L’île rose', 'Des coussins d’armérie sur les rochers.', 'Au large'],
  ['s_isile2', '🌳', 'L’île au baobab', 'Un seul arbre, mais quel arbre.', 'Au large'],
  [
    's_isdanse',
    '🩵',
    'La danse des pieds bleus',
    'Un pied, l’autre pied, puis le bec vers le ciel.',
    'Sur l’île aux palmes, au printemps et en été'
  ],
  ['s_isplongeon', '🎯', 'Le grand plongeon', 'Il ferme les ailes et entre dans l’eau comme une flèche.', 'Autour de l’île aux palmes'],
  ['s_isaboie', '📣', 'La dispute au soleil', 'Elles s’expliquent, puis se rendorment.', 'Sur l’île rose, en journée'],
  ['s_isnage', '🌊', 'Les otaries à l’eau', 'Elles sautent hors de la vague pour respirer, et pour le plaisir.', 'Autour de l’île rose'],
  ['s_issalut', '🌞', 'Le salut au soleil', 'Assis, les bras ouverts, le ventre tourné vers la lumière.', 'Le matin, sur l’île au baobab'],
  ['s_isfile', '❓', 'La file aux queues levées', 'Pour ne perdre personne dans l’herbe.', 'Sur l’île au baobab, en journée'],
  ['s_isvisite', '✈️', 'La visite', 'Un fou passe voir l’île d’à côté. Il reste poli, puis il rentre.', 'Entre les îles, en journée'],
  ['s_isarchipel', '🗺️', 'L’archipel', 'Les trois îles, l’une après l’autre.', 'En visitant les trois îles'],
  ['kelpgeant', '🌿', 'L’algue géante', 'Du fond jusqu’à la surface, où elle se couche.', 'Dans les forêts sous-marines'],
  ['garibaldi', '🧡', 'La demoiselle orange', 'Chacune a son algue, et en fait le tour toute la journée.', 'Dans les algues géantes'],
  [
    'rascasse',
    '🦁',
    'La rascasse volante',
    'Des voiles, des rayures, des épines. Elle n’est jamais pressée.',
    'Dans les grottes sous-marines'
  ],
  ['poissonverre', '🫧', 'Le poisson de verre', 'On voit au travers. À cent, on ne voit plus qu’eux.', 'Dans les grottes sous-marines'],
  ['fusilier', '🐟', 'Le fusilier', 'Bleu et jaune, toujours en route entre deux fonds.', 'Sur les chemins de la mer'],
  ['s_prkelp', '🌊', 'La forêt debout', 'Les algues géantes touchent la surface.', 'Au-dessus d’une forêt sous-marine'],
  ['s_prnef', '⛪', 'La nef', 'La lumière descend entre les algues.', 'Sous l’eau, dans la forêt, en plein jour'],
  ['s_prgrotte', '🕳️', 'La grotte', 'Ouverte des deux côtés, avec un trou au plafond.', 'Au fond de la mer'],
  ['s_prvoiles', '🪭', 'Les voiles déployées', 'La rascasse ouvre tout, et avance.', 'Dans une grotte sous-marine'],
  ['s_prverre', '✨', 'Le nuage qui s’ouvre', 'Les poissons de verre s’écartent tous ensemble.', 'Dans une grotte sous-marine'],
  ['s_prtunnel', '🚇', 'Par la grotte', 'Le banc bleu et jaune la traverse sans ralentir.', 'Dans une grotte sous-marine'],
  ['s_prroute', '🧭', 'Le chemin de la mer', 'D’une forêt à une grotte, d’une grotte au récif.', 'En suivant le banc bleu et jaune'],
  ['s_pmdepart', '🚶', 'La promenade', 'La planète se montre toute seule, au pas de la ballade.', 'En ne touchant à rien, balade allumée'],
  ['s_pmarrive', '📍', 'Un lieu, puis le voisin', 'Elle préfère les chemins où vous n’êtes pas encore passés.', 'Pendant la promenade'],
  ['s_pmronde', '🎠', 'La ronde', 'Une phrase de musique, un tour.', 'Pendant la promenade'],
  ['s_pmenvol', '🎈', 'Voir de haut', 'Elle monte, elle regarde, elle redescend.', 'Pendant la promenade'],
  [
    's_hidebut',
    '✍️',
    'Une journée à raconter',
    'On suit quelqu’un, et la planète écrit ce qu’elle voit.',
    'En suivant un animal qui a un nom'
  ],
  ['s_hifin', '📜', 'Le point final', 'Une journée entière, du matin au matin.', 'En suivant quelqu’un jusqu’au bout'],
  [
    's_amtortues',
    '🐢',
    'La course des petites tortues',
    'Elles sortent du sable toutes ensemble, et filent vers les vagues.',
    'Au printemps, une nuit, sur une plage'
  ],
  ['s_amalamer', '🌊', 'Toutes à la mer', 'La dernière est arrivée.', 'En restant jusqu’au bout de la course'],
  [
    's_amephemeres',
    '🪽',
    'Le bal des éphémères',
    'Une colonne d’ailes au-dessus de l’eau, un seul soir.',
    'En été, au soir, près de l’eau'
  ],
  ['s_amneige', '🤍', 'La neige d’été', 'Le bal fini, ils se posent sur l’eau.', 'À la fin du bal des éphémères'],
  ['s_amgrues', '🕊️', 'Le passage des grues', 'Un grand V qui parle, très haut.', 'En automne, en plein jour'],
  ['s_amsoleils', '🌞', 'Les trois soleils', 'Le givre dans l’air dessine un anneau et deux faux soleils.', 'En hiver, au lever du soleil'],
  ['s_amrousse', '🌕', 'La lune rousse', 'Elle monte énorme, couleur de miel.', 'Certaines nuits de pleine lune'],
  [
    's_dspremier',
    '🎨',
    'Le premier dessin',
    'Une rencontre, reprise à l’encre et à l’aquarelle.',
    'En s’approchant d’un animal déjà rencontré'
  ],
  ['s_dscarnet', '📚', 'Vingt-quatre dessins', 'Le carnet commence à raconter quelque chose.', 'En regardant beaucoup, de près'],
  ['s_phcadre', '🖼️', 'Choisir un cadre', 'Le temps attend, le doigt sur les lèvres.', 'En touchant l’appareil photo'],
  ['s_phcarte', '💌', 'Une carte postale', 'Timbrée, tamponnée, prête à partir.', 'En prenant une photo au format carte postale'],
  ['s_utmaison', '🏠', 'Chez quelqu’un', 'Ce n’est pas un terrier. C’est le sien.', 'Sous terre, là où une bête a sa maison'],
  ['s_utretour', '🚪', 'Le retour', 'On entend les pas avant de le voir.', 'Sous terre, à l’heure où l’on rentre'],
  [
    's_utmarche',
    '👣',
    'De porte en porte',
    'Le terrier, les racines, la berge : tout se touche.',
    'Sous terre, en glissant au bord de la coupe'
  ],
  [
    's_utgoutte',
    '💧',
    'La marche dans le noir',
    'Certaines gouttes mettent mille ans. Celle-ci était pressée.',
    'En suivant une goutte jusque dans la terre'
  ],
  ['s_utbue', '🌳', 'Bue', 'Une racine l’attendait.', 'En suivant une goutte, au pied d’un arbre'],
  [
    's_utlent',
    '⏳',
    'D’une année à l’autre',
    'La terre bouge, mais à son heure.',
    'Sous terre, en revenant au même endroit un an plus tard'
  ],
  [
    's_utgoutteap',
    '🪨',
    'Un doigt de pierre',
    'Cent ans pour une main. La grotte a le temps.',
    'Dans une grotte, en revenant un an plus tard'
  ],
  ['tourbiere', '🪴', 'La tourbière', 'Un creux où l’eau ne part jamais. On y marche comme sur un matelas.', 'Dans un creux de la plaine'],
  [
    'grue',
    '🪶',
    'La grue cendrée',
    'De longues jambes, une tache rouge, et une voix qui porte loin.',
    'Dans la tourbière, du printemps à l’automne'
  ],
  ['drosera', '✴️', 'Le droséra', 'Ce n’est pas de la rosée.', 'Au bord des mares de la tourbière, de tout près'],
  ['sarracenie', '🏺', 'La sarracénie', 'Un cornet, un couvercle, de la pluie au fond.', 'Dans la tourbière, de tout près'],
  ['linaigrette', '☁️', 'La linaigrette', 'Un petit nuage au bout d’une tige.', 'Dans la tourbière, à la fin du printemps'],
  ['s_tbdanse', '💃', 'La danse des grues', 'On salue, on saute ailes ouvertes, on tourne.', 'Dans la tourbière, surtout au printemps'],
  [
    's_tbbrume',
    '🌫️',
    'La brume du marais',
    'Elle arrive avec le soleil et repart avec lui.',
    'Dans la tourbière, au lever ou au coucher du soleil'
  ],
  ['s_tbdort', '🌙', 'Dormir debout', 'Un pied dans l’eau : personne n’approche sans bruit.', 'Dans la tourbière, la nuit'],
  [
    's_tbdrosera',
    '🪰',
    'La feuille se referme',
    'Une mouche s’est posée. La feuille a tout son temps.',
    'Dans la tourbière, en regardant les droséras'
  ],
  ['s_tbfollet', '🔵', 'Les feux follets', 'Le marais respire, et parfois cela brille.', 'Dans la tourbière, par une nuit douce'],
  ['s_tbpart', '🧳', 'Le départ des grues', 'Au premier froid, elles montent toutes ensemble.', 'Dans la tourbière, au début de l’hiver'],
  ['s_tbrevient', '🏡', 'Le retour des grues', 'Au même endroit que l’an dernier.', 'Dans la tourbière, au début du printemps'],
  ['s_uttourbe', '🪵', 'La mémoire de la tourbe', 'Rien ne pourrit ici. Ni le chêne, ni les bois du grand cerf.', 'Sous la tourbière'],
  ['chocard', '🐦‍⬛', 'Le chocard', 'Bec jaune, pattes rouges, et tout le vent pour jouer.', 'Autour du plus haut sommet, le jour'],
  ['tichodrome', '🦋', 'Le tichodrome', 'Gris comme la pierre, jusqu’à ce qu’il ouvre l’aile.', 'Sur une paroi raide, de tout près'],
  ['edelweiss', '🤍', 'L’edelweiss', 'Une étoile en laine, pour ne pas avoir froid.', 'Sur l’alpage, en été'],
  ['gentiane', '💙', 'La gentiane', 'Le bleu qui manquait au ciel.', 'Sur l’alpage, en été'],
  ['rhododendron', '🌺', 'Le rhododendron', 'Le versant rosit au mois de juin.', 'Sur l’alpage, en été'],
  ['neve', '🏳️', 'Le névé', 'La neige de l’hiver dernier, qui n’a pas fini de partir.', 'Dans les creux de la montagne, en été'],
  [
    's_avalanche',
    '🌨️',
    'L’avalanche au loin',
    'Un nuage qui descend. Il n’y avait personne.',
    'En montagne, l’hiver, en regardant de loin'
  ],
  [
    's_merdenuages',
    '☁️',
    'La mer de nuages',
    'Les vallées sont restées en dessous.',
    'En montagne, au lever du soleil, surtout en automne'
  ],
  ['s_chocardjeu', '🎢', 'Tomber pour rire', 'Toute la volée ferme les ailes en même temps.', 'Autour du plus haut sommet'],
  ['s_paroi', '🧂', 'Le sel de la paroi', 'Le bouquetin tient sur trois centimètres de pierre.', 'En montagne, en suivant les bouquetins'],
  [
    's_utfosse',
    '🌌',
    'Vers le noir',
    'La lumière descend un peu avec nous, puis elle s’arrête.',
    'Plongez au-dessus de la grande fosse, puis zoomez encore'
  ],
  ['s_fosonde', '🐋', 'La grande plongée', 'Une respiration, et mille mètres plus bas.', 'Dans la grande fosse, en suivant le cachalot'],
  ['s_focalmar', '🦑', 'La rencontre', 'Personne ne l’a jamais vraiment vue.', 'Dans la grande fosse, quand le cachalot trouve le calmar'],
  [
    's_foalarme',
    '🚨',
    'L’appel de la méduse',
    'Une roue de lumière, pour que tout le monde regarde.',
    'Dans la grande fosse, en touchant l’eau près d’une méduse rouge'
  ],
  ['s_foremonte', '🫧', 'Remonter respirer', 'Il a encore un peu d’air. Juste ce qu’il faut.', 'Dans la grande fosse, avec le cachalot'],
  ['s_fodumbo', '🐙', 'Celui qui nage avec les oreilles', 'Tout en bas, quelqu’un de très doux.', 'Au plus profond de la grande fosse'],
  ['s_fobas', '🤍', 'Le village sous la baleine', 'Elle nourrit tout le monde, longtemps.', 'Au fond de la grande fosse'],
  [
    's_airlieux',
    '🎻',
    'Les habits de la ballade',
    'C’est toujours le même air. Ce sont les mains qui changent.',
    'En écoutant la musique dans six endroits différents, même sous la terre'
  ],
  ['s_filsoir', '🧵', 'Les siens', 'Le soir, on vient se serrer contre celui que vous suivez.', 'Suivez quelqu’un jusqu’au soir'],
  ['s_filan', '🧵', 'Une année ensemble', 'Quatre saisons derrière les mêmes pas.', 'Suivez le même animal d’un printemps à l’autre'],
  [
    's_filrelais',
    '🧵',
    'Le fil continue',
    'Il s’est endormi. Son petit, lui, est debout.',
    'Suivez une vie jusqu’au bout, sans rien toucher'
  ],
  [
    's_filretour',
    '🧵',
    'Là où on l’avait laissé',
    'La planète s’est souvenue de qui vous regardiez.',
    'Suivez quelqu’un, partez, puis revenez'
  ],
  ['s_privient', '🤲', 'Il vient voir', 'Quelques pas vers vous, le cou tendu.', 'Restez tout près d’un curieux, sans bouger'],
  ['s_priecart', '🤲', 'Trop vite', 'Le timide préfère qu’on frappe avant d’entrer.', 'Approchez d’un coup un prudent ou un solitaire'],
  [
    's_priconnu',
    '🤲',
    'Il vous connaît',
    'À force de revenir, vous faites partie du paysage.',
    'Passez du temps, tranquille, auprès du même animal'
  ],
  [
    's_pistrace',
    '🪶',
    'Quelqu’un est passé',
    'Une plume, une touffe de poils, une noisette ouverte.',
    'Touchez une trace, au sol ou contre un tronc'
  ],
  ['s_pissuivre', '🪶', 'Remonter la piste', 'Au bout de la trace, il y avait quelqu’un.', 'Touchez une trace, et laissez-vous conduire'],
  [
    's_pisflair',
    '👃',
    'Ce que dit la trace',
    'Un nez y lit un nom, une heure, une humeur.',
    'Quand un renard ou un loup s’arrête sur une trace'
  ],
  [
    's_grcerfrenard',
    '🤍',
    'Le cerf et le renard',
    'Ils se regardent, et la forêt retient son souffle.',
    'Rare. Là où leurs chemins se croisent'
  ],
  ['s_grmoutoncerf', '🤍', 'Le mouton et le cerf', 'L’un a de la laine, l’autre des bois. Ils comparent.', 'Rare. À la lisière des prés'],
  ['s_grgeants', '🤍', 'Les deux géants', 'La trompe se lève, le long cou descend.', 'Rare. Dans la savane'],
  ['s_grblancs', '🤍', 'Face à face dans le blanc', 'Le loup blanc et le bœuf musqué. Personne ne bouge.', 'Rare. Dans la toundra'],
  ['s_grours', '🤍', 'Le cerf et l’ours', 'Aujourd’hui, aucun des deux n’a faim.', 'Rare. Dans la forêt'],
  ['s_grloupours', '🤍', 'Le loup et l’ours', 'Deux vieilles histoires se saluent.', 'Rare. Quand la meute se repose'],
  [
    's_etberger',
    '⭐',
    'L’étoile du berger',
    'La première allumée, la dernière éteinte.',
    'Juste après le coucher du soleil, ou juste avant l’aube'
  ],
  ['s_etcomete', '☄️', 'La comète', 'Un trait de poussière et de glace, en visite.', 'Un automne et un hiver sur quatre ans, la nuit'],
  [
    's_etfile',
    '🌀',
    'Les étoiles filées',
    'Le ciel dessine des cercles autour du pôle.',
    'La nuit, au ras du sol, les yeux levés, longtemps'
  ],
  ['s_vounuage', '☁️', 'La mer de nuages', 'De l’autre côté du gris, il fait toujours beau.', 'Vu de loin, touchez un nuage'],
  ['s_voumart', '🐦', 'Les martinets', 'Ils mangent, dorment et vieillissent en l’air.', 'Au-dessus des nuages, à la belle saison'],
  [
    's_vouoies',
    '🪿',
    'Le trait des oies',
    'Chacune vole dans le souffle de la précédente.',
    'Au-dessus des nuages, en automne ou au début du printemps'
  ],
  [
    's_soutronc',
    '🪵',
    'Le tronc couché',
    'La mousse, puis les champignons. Tout le monde est servi.',
    'En forêt, là où un arbre est tombé'
  ],
  ['s_sounourrice', '🌲', 'L’arbre nourricier', 'De jeunes arbres grandissent sur le dos de l’ancien.', 'Quelques années après la chute'],
  ['s_souligne', '🌲', 'Des arbres en ligne', 'Personne ne les a plantés. Un tronc était là.', 'Une dizaine d’années après la chute'],
  ['s_souarbre', '🌲', 'La place est prise', 'L’un d’eux a rejoint la forêt.', 'Quand la boucle se referme'],
  ['s_blheure', '🌆', 'L’heure bleue', 'Le soir fait le tour du monde, et on le suit.', 'Dans le menu Pause : L’heure bleue'],
  [
    's_gfsus',
    '🦌',
    'Le pas suspendu',
    'Quelque chose a bougé. On ne pose pas la patte tout de suite.',
    'Suivez un cerf ou un renard, de près'
  ],
  ['s_regpasse', '👀', 'Qu’est-ce que c’est ?', 'L’un lève la tête, et tous la lèvent.', 'Restez près d’un troupeau quand un oiseau passe'],
  ['s_regsuit', '🐑', 'Voir ce que l’autre voit', 'Un regard se transmet plus vite qu’un cri.', 'Regardez un troupeau de près, un moment'],
  [
    's_leccalin',
    '🤍',
    'Ce n’est rien',
    'Le petit s’est trompé. Le grand vient quand même.',
    'Suivez un agneau, un faon ou un éléphanteau qui apprend'
  ],
  ['s_lecvu', '🎓', 'La classe', 'Un petit réussit, et tous les autres apprennent.', 'Plusieurs petits ensemble, au printemps'],
  [
    's_despas',
    '🐾',
    'Des pas au plafond',
    'Quelqu’un marche là-haut, et la terre tombe en miettes.',
    'Restez sous la terre, là où passent des bêtes'
  ],
  ['s_deseau', '💧', 'Le fond du terrier', 'La pluie finit toujours par descendre.', 'Sous la terre, par temps de pluie'],
  ['s_desnid', '🍼', 'Le nid sous la terre', 'Au printemps, on y respire à plusieurs.', 'Ouvrez un terrier au printemps'],
  ['s_brmarais', '🌾', 'Ni mare ni pré', 'Les roseaux ont presque tout bu.', 'Près d’un ancien bras de rivière, après quelques années'],
  [
    's_brpre',
    '🌼',
    'Le pré en virage',
    'Une rivière passait là. Il reste sa courbe, en fleurs.',
    'Près d’un ancien bras de rivière, bien des années plus tard'
  ],
  ['s_ciapres', '🌑', 'Juste après', 'La terre est nue. Elle ne le restera pas.', 'Là où le feu, la crue ou l’avalanche vient de passer'],
  ['s_cifleurs', '🌸', 'Les premières', 'Certaines graines n’attendaient que cela.', 'Le même endroit, un ou deux ans plus tard'],
  [
    's_cijeunes',
    '🌿',
    'Les jeunes d’après',
    'Ils ont tous le même âge, et l’on sait pourquoi.',
    'Le même endroit, quatre ou cinq ans plus tard'
  ],
  [
    's_a4papillons',
    '🦋',
    'L’année aux papillons',
    'Certaines années, ils passent par milliers.',
    'Une année sur sept, au printemps et en été'
  ],
  [
    's_a4coquelicots',
    '🌺',
    'L’année aux coquelicots',
    'Les fleurs visitées l’an dernier ont semé partout.',
    'L’été qui suit l’année aux papillons'
  ],
  ['s_a4mulots', '🐭', 'L’année aux mulots', 'Trop de graines pour si peu de bouches.', 'L’année qui suit les coquelicots'],
  ['s_a4chouettes', '🦉', 'L’année aux chouettes', 'Elles ont suivi les mulots.', 'Un soir, l’année qui suit les mulots'],
  [
    's_albtemps',
    '🎞️',
    'Le temps sous le doigt',
    'Un même endroit, et les années qui glissent.',
    'Dans le journal, l’album du même endroit'
  ],
  [
    's_bqcraque',
    '🧊',
    'La glace travaille',
    'Les plaques se poussent, et il en reste des crêtes de blocs dressés.',
    'Tout près de la banquise, en silence'
  ],
  [
    's_jrjour',
    '🌅',
    'Une journée entière',
    'De l’aube à la nuit, sans quitter la même bête.',
    'Dans la page d’une vie, passer une journée ensemble'
  ],
  [
    's_trborne',
    '🐾',
    'La frontière',
    'Les loups et les renards font le tour de leur pays, et signent chaque borne.',
    'Suivre un loup ou un renard qui ne chasse pas'
  ],
  ['s_trdemi', '↩️', 'Demi-tour', 'Un renard trouve la signature des loups. Il n’insiste pas.', 'Au bord du pays des loups'],
  ['s_trtour', '💧', 'Chacun son tour', 'À la mare, on attend que les autres aient bu.', 'L’été, près de la mare'],
  ['s_vdpas', '🐑', 'Au pas du plus vieux', 'Le troupeau ralentit pour que le doyen suive.', 'Un troupeau en marche, avec un vieux'],
  ['s_vdplace', '🌾', 'La place vide', 'Un ami revient se coucher à côté d’une place où personne ne va plus.', 'Le soir, dans un troupeau'],
  ['s_mrmare', '🪞', 'Un morceau de ciel', 'La mer se retire et laisse des mares sur tout le rivage.', 'Au bord de la mer, à marée basse'],
  ['s_mrhuitrier', '🧡', 'Les huîtriers', 'Noir, blanc, le bec orange : ils arrivent quand la mer s’en va.', 'À marée basse, le jour'],
  [
    's_mrretour',
    '🌊',
    'La mer est rentrée',
    'L’eau revient, les oiseaux reculent d’un pas, puis s’envolent.',
    'Rester jusqu’à la marée montante'
  ],
  [
    's_fdcanyon',
    '🏞️',
    'Le canyon',
    'Une rue de roche au fond de la mer, et des éventails roses.',
    'Plonger au large, dans une mer profonde'
  ],
  ['s_fdarbre', '🪵', 'L’arbre du fond', 'Un arbre venu d’une rivière. Des anémones ont pris la place des feuilles.', 'Plonger au large'],
  ['s_fdcheminees', '🌋', 'Les cheminées', 'De l’eau très chaude, des vers à plumes rouges, des crabes blancs.', 'Plonger au large'],
  ['s_fdeponges', '🏺', 'Le jardin de verre', 'Des éponges comme des vases, des lis qui se balancent.', 'Plonger au large'],
  ['s_fdplaine', '🥒', 'La grande plaine', 'Des concombres de mer y marchent, très lentement.', 'Plonger au large'],
  ['s_nvveille', '🌙', 'Celui qui veille', 'La nuit, dans chaque troupeau, quelqu’un reste debout.', 'La nuit, près d’un troupeau endormi'],
  ['s_nvreleve', '🔁', 'La relève', 'Le veilleur se couche, un autre se lève.', 'Rester un moment, la nuit'],
  [
    's_nvluciole',
    '✨',
    'Une luciole sur le dos',
    'Les nuits d’été, elles viennent se poser sur les dormeurs.',
    'Une nuit d’été, près d’un troupeau'
  ],
  ['s_nvreveil', '🌤️', 'Un œil, puis un autre', 'Au matin, le troupeau se réveille un par un.', 'À l’aube, près d’un troupeau'],
  ['s_gxsoir', '🌇', 'Regarder ensemble', 'L’un s’arrête devant le soir, un autre vient à côté.', 'En fin de journée, près d’un troupeau'],
  [
    's_dbbranche',
    '🌿',
    'La branche du dessus',
    'Un cerf dressé sur ses pattes arrière, le museau dans les feuilles.',
    'Près des arbres, sauf en hiver'
  ],
  [
    's_lnlaine',
    '🐑',
    'Un peu de laine',
    'Le mouton s’est frotté au tronc, un flocon est resté.',
    'Au printemps et en été, près des arbres'
  ],
  [
    's_lnoiseau',
    '🐦',
    'Un nid bien chaud',
    'Un oiseau vient chercher la laine laissée sur l’écorce.',
    'Près d’un tronc où il reste de la laine'
  ],
  ['s_gxbond', '🦌', 'D’un bond', 'Le ruisseau est étroit : on le saute.', 'Au bord des petits ruisseaux'],
  ['s_gxglisse', '🧊', 'Quatre pattes sur la glace', 'Chacune part de son côté.', 'En hiver, sur l’eau gelée'],
  ['s_gxculbute', '🤸', 'La culbute', 'Les petits qui courent trop vite finissent par tomber.', 'Près d’un petit qui joue'],
  ['s_plbambou', '🎋', 'La bambouseraie', 'Des cannes serrées qui se balancent toutes ensemble.', 'Près de l’équateur, loin du désert'],
  ['s_plerable', '🍁', 'Les érables', 'Verts tout l’été, puis rouges, tous en même temps.', 'À mi-chemin des pôles, surtout en automne'],
  ['s_plpin', '🌲', 'Les pins parasols', 'Penchés vers le large, un toit plat sur la tête.', 'Au bord de la mer'],
  ['s_plhetre', '🌳', 'La hêtraie', 'Des troncs lisses et hauts, une lumière verte.', 'À mi-chemin des pôles'],
  [
    's_smgraine',
    '🍁',
    'La graine qui tourne',
    'Les graines d’érable descendent en hélice. Certaines deviennent des arbres.',
    'Sous les érables, en automne'
  ],
  ['s_jableu', '🪻', 'Le sol bleu', 'Les jacinthes fleurissent avant que les hêtres ferment le ciel.', 'Dans la hêtraie, au printemps'],
  ['s_jarayon', '🌤️', 'Les colonnes de lumière', 'Entre les hêtres, le soleil descend et se déplace.', 'Dans la hêtraie, un jour d’été'],
  ['s_tssoleil', '🌻', 'Le champ qui suit le soleil', 'D’un bord à l’autre du ciel, les tournesols le regardent.', 'Un pré dégagé, en été'],
  [
    's_tsnuit',
    '🌙',
    'Les belles-de-nuit',
    'Elles s’ouvrent quand les autres fleurs se ferment. Et les tournesols se retournent vers l’est.',
    'Au champ de tournesols, la nuit'
  ],
  ['s_lilierre', '🌿', 'Le lierre', 'Il grimpe aux vieux arbres, un peu plus haut chaque année.', 'Tout près du tronc d’un vieil arbre'],
  ['s_livigne', '🍂', 'La vigne vierge', 'Elle rougit avant tout le monde.', 'Sur un tronc, au début de l’automne'],
  ['s_bdaccroche', '🌰', 'Une passagère', 'La bardane s’accroche au poil de qui la frôle.', 'À la fin de l’été et en automne'],
  ['s_bdtombe', '🌱', 'Terminus', 'La graine tombe plus loin. L’an prochain, une plante.', 'Derrière une bête qui a frôlé une bardane'],
  [
    's_dldelta',
    '🏖️',
    'Le delta',
    'La rivière pose son sable en éventail avant d’entrer dans la mer.',
    'À l’embouchure des grandes rivières'
  ],
  ['s_cincle', '🐦', 'Derrière la cascade', 'Le cincle traverse le rideau d’eau pour rentrer au nid.', 'Au pied des cascades, le jour'],
  [
    's_nuchapeau',
    '☁️',
    'Le chapeau de la montagne',
    'Un nuage lisse posé sur le sommet, qui ne bouge pas.',
    'Certains jours, au-dessus de la plus haute montagne'
  ],
  [
    's_brfume',
    '🌫️',
    'L’eau qui fume',
    'Après une nuit froide, le lac est plus chaud que l’air.',
    'Sur les lacs, à l’aube, au printemps et en automne'
  ],
  ['s_neigesentier', '❄️', 'Le chemin dans la neige', 'Chacun marche dans la trace du premier.', 'Derrière un troupeau, en hiver'],
  [
    's_amicompagnon',
    '🤍',
    'Deux qui ne se ressemblent pas',
    'Un mouton et un cerf qui se retrouvent, toujours les deux mêmes.',
    'Quand le troupeau et les cerfs sont voisins'
  ],
  [
    's_rvcede',
    '🐏',
    'Ça ne s’oublie pas',
    'Celui qui a cédé une fois laisse passer l’autre, sans discuter.',
    'Quelques jours après une rivalité'
  ],
  ['s_trscoin', '🌿', 'Le coin de sa mère', 'On l’a connu petit, on y revient grand.', 'Quand un petit né ici a grandi'],
  [
    's_natal',
    '🌱',
    'Là où l’on est né',
    'Certains y reviennent une fois l’an, sans se presser.',
    'Au printemps, quand un petit né ici a grandi'
  ],
  [
    's_nvronde',
    '👀',
    'La nouvelle passe',
    'Les têtes se lèvent l’une après l’autre, d’une espèce à l’autre.',
    'Quand un cerf ou un mouton a vu quelque chose'
  ],
  [
    's_jeuloup',
    '🐑',
    'C’est toi le loup',
    'On se poursuit, on se touche, on change de rôle.',
    'Le jour, entre jeunes, parfois entre espèces'
  ],
  [
    's_atcourt',
    '🪶',
    'La course des autruches',
    'Soixante-dix à l’heure, et les petits derrière.',
    'Dans la savane, tôt ou tard dans le jour'
  ],
  [
    's_atombre',
    '⛱️',
    'Le parasol',
    'À midi, le père ouvre ses ailes et tout le monde se met dessous.',
    'Dans la savane, à l’heure la plus chaude'
  ],
  [
    's_parhelie',
    '🌞',
    'Trois soleils',
    'Un anneau de cristaux et deux faux soleils, de chaque côté du vrai.',
    'Dans le grand froid, quand le soleil est bas'
  ],
  [
    's_dffleurs',
    '🌸',
    'Le désert en fleurs',
    'Une pluie a suffi. Les graines attendaient.',
    'Dans le désert, après la pluie, ou au printemps une année sur deux'
  ],
  [
    's_paradisier',
    '🎭',
    'Le paradisier',
    'Il balaie sa scène, l’appelle, puis devient un ovale noir au sourire bleu.',
    'Dans la jungle, à l’aube'
  ],
  ['s_oiseaulyre', '🪶', 'L’oiseau-lyre', 'Il ouvre sa queue comme un voile et redit les chants des autres.', 'Dans le bush, le matin'],
  [
    's_glissade',
    '🏔️',
    'La glissade',
    'Un petit bouquetin s’assoit sur la neige et descend. Puis il remonte.',
    'En haute montagne, le matin, quand il y a de la neige'
  ],
  ['s_clframboise', '🌅', 'L’aube framboise', 'Quelques minutes, puis elle pâlit.', 'Certains matins, sous un ciel clair'],
  ['s_clgivre', '🌄', 'L’aube de givre', 'Un ciel presque blanc, très haut, très calme.', 'L’hiver, au-dessus de la neige'],
  ['s_cheminlune', '🌕', 'Le chemin de lune', 'Une route de lumière tremble sur la mer.', 'Au bord de l’eau, une nuit de pleine lune'],
  [
    's_grandsilence',
    '🤫',
    'Le grand silence',
    'Plus un chant. Puis le plus petit essaie une note.',
    'Quand l’aigle pique ou que les loups courent'
  ],
  ['autruche', '🪶', 'L’autruche', 'Elle ne vole pas, elle court. À midi, le père ouvre ses ailes au-dessus des petits.', 'Dans la savane'],
  ['paradisier', '🎭', 'Le paradisier superbe', 'Noir, presque invisible, jusqu’à ce qu’il danse.', 'Dans la jungle, à l’aube'],
  ['oiseaulyre', '🪶', 'L’oiseau-lyre superbe', 'Il n’a pas de chanson à lui. Il redit celles des autres.', 'Dans le bush, le matin'],
  ['cincle', '🐦', 'Le cincle plongeur', 'Il marche sous l’eau et niche derrière la cascade.', 'Près d’une cascade'],
  [
    'violoniste',
    '🦀',
    'Le crabe violoniste',
    'Le mâle a une pince énorme, pour saluer. Il mange avec l’autre.',
    'À marée basse, sur la vasière'
  ],
  ['periophtalme', '🐟', 'Le périophthalme', 'Un poisson qui marche, saute et grimpe aux arbres.', 'Au bord de l’eau, dans la mangrove'],
  ['ibisrouge', '🔴', 'L’ibis rouge', 'Il naît gris. Ce sont les crabes qui le teignent.', 'À marée basse, le jour'],
  ['lamantin', '🩶', 'Le lamantin', 'Un cousin de l’éléphant qui broute sous l’eau.', 'À marée haute'],
  ['archerp', '🎯', 'Le poisson-archer', 'Il crache une goutte d’eau et fait tomber les insectes.', 'À marée haute, entre les racines'],
  ['requincitron', '🦈', 'Le requin-citron', 'Il grandit à l’abri des racines, puis part au large.', 'À marée haute'],
  ['raton', '🦝', 'Le raton crabier', 'Il voit avec les doigts.', 'La nuit, à marée basse'],
  ['paletuvier', '🌿', 'Le palétuvier', 'Un arbre qui boit la mer et recrache le sel.', 'Dans la mangrove'],
  ['s_mgsalut', '👋', 'La grande vague', 'Ils saluent tous ensemble, ou presque.', 'À marée basse, le jour'],
  ['s_mgduel', '🤼', 'Le bras de fer', 'Pince contre pince.', 'À marée basse, entre deux terriers voisins'],
  ['s_mgbouchon', '🚪', 'Fermer la porte', 'Une boule de boue, et la mer peut passer.', 'Quand la marée monte'],
  ['s_mgsaute', '🐾', 'La promenade du poisson', 'Par petits sauts.', 'Au bord de l’eau'],
  ['s_mgperche', '🌳', 'Le poisson dans l’arbre', 'Il attend que ça redescende.', 'À marée haute'],
  ['s_mgnageoire', '⛵', 'La voile', 'Une nageoire qui dit : c’est à moi.', 'Près des périophthalmes'],
  ['s_mgibis', '✍️', 'Les écrivains rouges', 'Ils sondent la vase tous ensemble.', 'À marée basse, le jour'],
  ['s_mgmonte', '🔥', 'Les braises', 'Ils s’envolent quand l’eau les rejoint.', 'Quand la marée monte'],
  ['s_mgdortoir', '🌺', 'L’arbre en fleurs', 'Ce ne sont pas des fleurs.', 'Le soir'],
  ['s_lamantinentre', '🚪', 'Les visiteurs', 'Ils entrent avec la mer.', 'Quand la marée est presque haute'],
  ['s_lamantinsouffle', '💨', 'Un souffle', 'Juste le museau.', 'En restant près des lamantins'],
  ['s_lamantinpetit', '🤱', 'Sous la nageoire', 'Sa place préférée.', 'À marée haute'],
  ['s_archer', '💦', 'En plein dans le mille', 'Une goutte, un moucheron.', 'À marée haute, entre les racines'],
  ['s_archerrate', '🙃', 'À côté', 'Même les archers ratent.', 'À marée haute, avec de la patience'],
  ['s_mgcreche', '🧸', 'La crèche des requins', 'Les grands ne passent pas.', 'À marée haute'],
  ['s_ratonlave', '🫧', 'Les mains dans l’eau', 'Il regarde ailleurs, ses doigts cherchent.', 'La nuit, à marée basse'],
  ['s_mgplante', '✏️', 'Le crayon vert', 'Une graine déjà germée se plante toute seule.', 'À marée basse, sous un palétuvier'],
  ['s_mgflotte', '🛶', 'Le départ', 'La graine part avec l’eau.', 'À marée haute, sous un palétuvier'],
  ['s_mgechoue', '🏝️', 'L’arrivée', 'Elle touche le fond, et décide de rester.', 'Quand la mer se retire'],
  ['s_mgluciole', '✨', 'Un seul battement', 'Mille lampes finissent par s’accorder.', 'La nuit, dans la mangrove'],
  ['s_mgbasse', '🌅', 'La mer s’en va', 'Tout le fond apparaît.', 'En attendant la marée basse'],
  ['s_mghaute', '🌊', 'La mer revient', 'Les arbres ont les pieds dans l’eau.', 'En attendant la marée haute'],
  ['jaguar', '🐆', 'Le jaguar', 'Le seul grand chat qui aime l’eau. Il pêche avec sa queue.', 'Dans la jungle, surtout le soir'],
  ['capybara', '🟫', 'Le capybara', 'Le plus gros rongeur du monde, et l’ami de tout le monde.', 'Au bord du bras mort'],
  ['caiman', '🐊', 'Le caïman', 'Une bûche qui regarde.', 'Dans l’eau, ou au soleil'],
  ['paresseux', '🦥', 'Le paresseux', 'Il va si lentement que des algues poussent sur lui.', 'Sous une branche'],
  ['sapajou', '🐒', 'Le sapajou', 'Il a inventé le marteau, et il s’en sert.', 'Dans les cimes, le jour'],
  ['agouti', '🐿️', 'L’agouti', 'Il plante la forêt parce qu’il oublie tout.', 'Sous le noyer, le jour'],
  ['toucan', '🍊', 'Le toucan', 'Un grand bec tout léger, pour cueillir au bout des branches.', 'Dans les cimes, le jour'],
  ['aras', '🦜', 'Les aras', 'Rouges ou bleus, toujours deux par deux.', 'Dans les cimes et sur la falaise'],
  ['colibri', '💚', 'Le colibri', 'Il bat des ailes cinquante fois par seconde.', 'Près des héliconias'],
  ['tapir', '🐾', 'Le tapir', 'Une petite trompe, de gros pas, et des graines partout.', 'La nuit, dans la jungle'],
  ['tamanoir', '🧹', 'Le tamanoir', 'Pas une dent, mais une langue de soixante centimètres.', 'Le jour, dans la jungle'],
  ['dendrobate', '🐸', 'La dendrobate', 'Minuscule, et de toutes les couleurs qu’il ne faut pas manger.', 'Au sol, près de la broméliacée'],
  [
    'coupefeuille',
    '🐜',
    'La fourmi coupe-feuille',
    'Elle cultive des champignons depuis cinquante millions d’années.',
    'Sur leur route, entre l’arbre et le nid'
  ],
  ['morpho', '🦋', 'Le morpho', 'Le bleu n’est pas une couleur : c’est un jeu de lumière.', 'Entre les arbres'],
  ['jacana', '🪷', 'Le jacana', 'Il a les plus longs doigts du marais.', 'Sur les nénuphars'],
  ['fromager', '🌳', 'Le fromager', 'Un arbre avec des murs et des lianes.', 'Dans la jungle'],
  ['heliconia', '🌺', 'L’héliconia', 'Une fleur dessinée pour un bec.', 'Dans la jungle'],
  ['nenugeant', '🪷', 'Le nénuphar géant', 'Un plateau rond, au bord relevé.', 'Sur le bras mort'],
  ['argile', '🧱', 'La falaise d’argile', 'La pharmacie des perroquets.', 'Au bord de la jungle'],
  ['s_capybain', '🛁', 'Le bain', 'Le nez dehors, le reste en vacances.', 'Aux heures chaudes, au bord du bras mort'],
  ['s_capyplonge', '💦', 'Tous à l’eau', 'Un seul aboie, tous plongent.', 'Quand le jaguar approche'],
  ['s_capyami', '🤝', 'La sieste avec le caïman', 'Personne ne sait pourquoi cela marche.', 'Au soleil, sur la berge'],
  ['s_capyoiseau', '🚌', 'L’oiseau-taxi', 'Il mange les mouches, et voyage gratis.', 'En suivant les capybaras'],
  ['s_jagarbre', '😴', 'La branche du jaguar', 'Quatre pattes dans le vide.', 'Le jour, dans son arbre'],
  ['s_jagguette', '👣', 'À pas de velours', 'Il rampe, une patte après l’autre.', 'En suivant le jaguar'],
  ['s_jagpeche', '🎣', 'La pêche à la queue', 'Tap, tap, tap.', 'Quand le jaguar va au bord de l’eau'],
  ['s_jagtamanoir', '🙌', 'Le face-à-face', 'Le tamanoir ouvre les bras, le jaguar s’en va.', 'Quand leurs chemins se croisent'],
  ['s_caimanlarme', '💧', 'Boire des larmes', 'Des papillons sur les yeux d’un caïman.', 'Quand le caïman prend le soleil'],
  ['s_paressefeuille', '🍃', 'La feuille du jour', 'Tout vient à point.', 'En restant sous le paresseux'],
  ['s_paressedesc', '🪜', 'La grande descente', 'L’événement de la semaine.', 'En restant près de son arbre'],
  ['s_singenoix', '🔨', 'Le marteau', 'Un caillou, une enclume, de la patience.', 'Près de la pierre plate'],
  ['s_singefruit', '🍽️', 'Le festin d’en bas', 'Les singes gaspillent, les autres ramassent.', 'Sous l’arbre des sapajous'],
  ['s_singealerte', '📣', 'L’alerte', 'Un cri de singe, et toute la forêt sait.', 'Quand le jaguar passe sous les sapajous'],
  ['s_singepoux', '🤲', 'La séance d’épouillage', 'Ce n’est pas pour les poux.', 'Dans les cimes'],
  ['s_agoutinoix', '🥥', 'La noix impossible', 'Il est le seul à savoir l’ouvrir.', 'Quand une noix tombe'],
  ['s_agoutioubli', '🌱', 'L’oubli', 'Une noix oubliée devient un arbre.', 'Un peu après que l’agouti a creusé'],
  ['s_toucanlance', '🤹', 'Le lancer de fruit', 'Et hop.', 'En regardant les toucans'],
  ['s_toucandort', '🌙', 'Le bec plié', 'Il se range tout seul.', 'La nuit, dans les cimes'],
  ['s_arasargile', '🧱', 'La falaise aux aras', 'Un petit-déjeuner d’argile.', 'Le matin ou le soir, près de la falaise'],
  ['s_arasvol', '🌈', 'Le grand vol', 'Toute la bande change d’arbre.', 'En suivant les aras'],
  ['s_colibrirecul', '↩️', 'En marche arrière', 'Aucun autre oiseau ne sait le faire.', 'Près des héliconias'],
  ['s_tapirnuit', '🤿', 'Le tuba', 'Une trompe qui dépasse.', 'La nuit, au bras mort'],
  ['s_tapirpetit', '🍉', 'Le petit rayé', 'Il se cache dans ses rayures.', 'En suivant le tapir'],
  ['s_tapirgraine', '🌰', 'Le jardinier de nuit', 'Il mange une pousse, il en sème une autre.', 'En suivant le tapir'],
  ['s_tamanoirfourmi', '👅', 'Une minute, pas plus', 'Il goûte, puis il s’en va.', 'Près de la fourmilière'],
  ['s_tamanoirdort', '🛌', 'La queue-couverture', 'La plus grande queue de la forêt.', 'La nuit'],
  ['s_dendropere', '🎒', 'Le père porteur', 'Un têtard sur le dos, vers une fleur pleine d’eau.', 'Près de la broméliacée'],
  ['s_fourmifeuille', '🍀', 'La file verte', 'Des feuilles qui marchent.', 'Sur la route des fourmis'],
  ['s_jacana', '👣', 'Marcher sur l’eau', 'De feuille en feuille.', 'Sur les nénuphars'],
  ['s_morphoeclat', '✨', 'L’éclair bleu', 'On le voit une fois sur deux.', 'Entre les arbres'],
  ['mare', '💧', 'La mare du pré', 'Pleine au printemps, presque rien en août.', 'Dans un pré, au milieu des bêtes'],
  ['cigale', '🎻', 'La cigale', 'Des années sous la terre, quelques semaines au soleil.', 'De près, sur les troncs, en été'],
  ['moineau', '🐦', 'Le moineau friquet', 'Une calotte brune, et toujours quelque chose à dire.', 'Près de la mare du pré'],
  ['huppe', '🪭', 'La huppe fasciée', 'Un éventail sur la tête, un long bec pour fouiller la terre.', 'Dans l’herbe rase, en été'],
  ['s_craquele', '🧩', 'La boue craquelée', 'L’eau recule, la terre se fend.', 'En été, au bord de la mare'],
  ['s_derniereflaque', '🥤', 'La dernière flaque', 'Il ne reste presque rien, et tout le monde le sait.', 'En plein été, à la mare'],
  ['s_treve', '🕊️', 'La trêve de l’eau', 'Le renard boit à côté de sa proie. Demain, on verra.', 'En été, à la mare'],
  ['s_tousmare', '🫂', 'Serrés autour de l’eau', 'Trois espèces, un seul point d’eau.', 'En été, à la mare'],
  [
    's_nuagenoir',
    '🌩️',
    'Le nuage qu’on attendait',
    'L’air ne bouge plus. Quelque chose arrive.',
    'À la fin de l’été, au-dessus de la mare'
  ],
  [
    's_petrichor',
    '👃',
    'L’odeur de la pluie',
    'Les premières gouttes réveillent la terre chaude.',
    'Quand l’orage crève sur la terre sèche'
  ],
  ['s_delivre', '🌧️', 'La délivrance', 'La mare est pleine, l’été peut finir.', 'Après l’orage, à la mare'],
  [
    's_choeurcigale',
    '🎶',
    'Le chœur des cigales',
    'Chacune écoute les autres, et toutes finissent par chanter ensemble.',
    'En été, près des arbres'
  ],
  [
    's_cigaletait',
    '🔇',
    'Le silence d’un coup',
    'Elles s’arrêtent ensemble, elles reprendront ensemble.',
    'En été, entre deux vagues de chant'
  ],
  ['s_cigalealarme', '🚨', 'L’alarme des troncs', 'Le silence court d’un arbre à l’autre.', 'En touchant près d’un arbre qui chante'],
  ['s_mue', '👻', 'La robe laissée', 'Elle sort par le dos de sa vieille peau, qui reste accrochée.', 'En été, sur un tronc à cigales'],
  [
    's_bainpoussiere',
    '🛁',
    'Le bain de poussière',
    'Contre les parasites, rien de tel que de la terre bien sèche.',
    'En été, près de la mare'
  ],
  ['s_huppeouvre', '🪭', 'L’éventail', 'À peine posée, la huppe ouvre sa huppe.', 'En été, quand la huppe se pose'],
  [
    's_huppelance',
    '🤹',
    'Le lancer de larve',
    'Son bec est trop long : elle lance, puis rattrape.',
    'En été, quand la huppe fouille la terre'
  ],
  ['s_mirage', '🏝️', 'Le mirage', 'De loin, un lac. De près, du sable.', 'En plein été, dans le désert'],
  ['grebe', '🦆', 'Le grèbe huppé', 'Une huppe noire, une collerette rousse, et des manières.', 'Sur un étang calme, hors du gel'],
  [
    'lievre',
    '🐇',
    'Le lièvre',
    'Plus grand que le lapin, le bout des oreilles noir. Il dort dehors, sans terrier.',
    'Dans une prairie ouverte'
  ],
  ['tetras', '🐓', 'Le tétras-lyre', 'Un coq noir à la queue en forme de lyre.', 'Au lever du jour, au printemps, dans un pré d’altitude'],
  [
    'pisaure',
    '🕷️',
    'La pisaure',
    'Une araignée sans toile, qui vit sur les feuilles.',
    'De très près, sur une grande feuille, au printemps'
  ],
  [
    's_grebesalut',
    '🙇',
    'Le salut des grèbes',
    'Face à face, ils secouent la tête l’un après l’autre.',
    'Au printemps, le jour, sur l’étang des grèbes'
  ],
  [
    's_grebedanse',
    '💃',
    'La danse des herbes',
    'Ils plongent, remontent une herbe au bec, et dansent debout, poitrine contre poitrine.',
    'Au printemps, après le salut'
  ],
  ['s_grebenid', '🛟', 'Le nid flottant', 'Un radeau d’herbes, et trois œufs.', 'À la fin du printemps, sur l’étang des grèbes'],
  ['s_grebepous', '⛵', 'À dos de grèbe', 'Les petits, tout rayés, voyagent sur le dos d’un parent.', 'En été, sur l’étang des grèbes'],
  [
    's_ronde',
    '🌀',
    'La ronde des lièvres',
    'Au printemps, les mâles suivent la hase en file.',
    'Au printemps, dans la prairie des lièvres'
  ],
  ['s_lievreboxe', '🥊', 'La boxe', 'C’est le plus souvent elle qui frappe : pas maintenant.', 'Au printemps, pendant la ronde'],
  ['s_lievrecouple', '🌾', 'Celui qui a tenu', 'Après la dernière course, il n’en reste qu’un.', 'Au printemps, après la boxe'],
  ['s_zigzag', '💨', 'Les crochets du lièvre', 'Devant un renard, toute la prairie se vide.', 'Quand un prédateur s’approche des lièvres'],
  ['s_arene', '🏟️', 'L’arène', 'Chaque coq a sa petite place. La meilleure est au milieu.', 'Au lever du jour, au printemps'],
  ['s_tetrasaut', '🪽', 'Le saut du coq', 'Un bond, un souffle, et tout le monde regarde.', 'Dans l’arène des tétras'],
  ['s_defi', '⚔️', 'Front à front', 'On avance, on recule. Presque personne ne se blesse.', 'Dans l’arène des tétras'],
  ['s_choixpoule', '👑', 'C’est elle qui choisit', 'Elle passe devant chacun, puis s’arrête.', 'Dans l’arène, quand une poule arrive'],
  [
    's_concert',
    '🎼',
    'Chacune son tour',
    'Les rainettes décalent leurs chants pour ne pas se couvrir.',
    'Les soirs de printemps, au bord de l’eau'
  ],
  [
    's_silence',
    '🤫',
    'Le grand silence',
    'Quelqu’un approche : tout s’arrête. Une première reprend, puis les autres.',
    'En touchant près d’un concert de rainettes'
  ],
  ['s_emballe', '🎁', 'Le papier cadeau', 'Il enroule une mouche dans la soie.', 'De très près, sur la feuille d’une pisaure'],
  ['s_cadeau', '💝', 'Le cadeau accepté', 'Elle mange. Lui peut rester un peu.', 'De très près, sur la feuille d’une pisaure'],
  ['s_cadeauvide', '📭', 'Le paquet vide', 'Certains trichent. Cela se voit vite.', 'De très près, sur la feuille d’une pisaure'],
  [
    's_faitlemort',
    '🎭',
    'Le mort qui tient bon',
    'Il fait le mort, accroché au cadeau. Souvent, ça marche.',
    'De très près, sur la feuille d’une pisaure'
  ],
  ['s_ressuscite', '✨', 'Le mort va mieux', 'Le danger est passé. Il se relève.', 'De très près, après le faux mort'],
  [
    's_boreale',
    '🌌',
    'L’aurore du nord',
    'Trois rideaux verts et violets passent sur le nord. La glace et la neige en prennent la couleur.',
    'Les nuits d’hiver, du côté nord'
  ],
  [
    's_terriermarmotte',
    '💤',
    'La boule des marmottes',
    'Toute la famille dort ensemble. Cinq battements de cœur par minute.',
    'En hiver, au-dessus de leur terrier, de près'
  ],
  [
    's_terrierours',
    '🐻',
    'La tanière',
    'L’ours dort tout l’hiver sans manger. Un peu de buée sort de l’entrée.',
    'En hiver, au-dessus de la tanière, de près'
  ],
  [
    's_terrierblaireau',
    '🦡',
    'La chambre du blaireau',
    'Il dort sur du foin. S’il fait doux, il sortira.',
    'En hiver, au-dessus de son terrier, de près'
  ],
  ['s_terrierherisson', '🍂', 'Sous le tas de feuilles', 'Le hérisson hiberne là, roulé en boule.', 'En hiver, près d’un tas de feuilles'],
  [
    's_taniere',
    '🚪',
    'La porte se ferme',
    'L’ours entre dans sa tanière à la fin de l’automne.',
    'À la fin de l’automne, en suivant l’ours'
  ],
  [
    's_feuilles',
    '🍁',
    'Bonne nuit',
    'Le hérisson se glisse sous ses feuilles jusqu’au printemps.',
    'À la fin de l’automne, en suivant un hérisson'
  ],
  ['s_reveil', '🥱', 'Le réveil', 'Il fait doux. Chacun sort de son trou.', 'Au tout début du printemps, près d’un terrier'],
  ['s_serres', '⭕', 'Le cercle des biches', 'Serrées, têtes dehors, le faon au milieu.', 'Les nuits d’hiver, près des biches'],
  [
    's_ebroue',
    '❄️',
    'Un manteau de neige',
    'La neige tient sur le dos de ceux qui dorment. Au réveil, ils se secouent.',
    'À l’aube, en hiver, près des biches ou des loups'
  ],
  ['s_oreille', '👂', 'L’oreille du renard', 'Il entend un mulot marcher sous la neige.', 'En hiver, à la tombée du jour ou la nuit'],
  [
    's_mulote',
    '🦊',
    'La tête la première',
    'Le renard plonge dans la neige. Tourné vers le nord-nord-est, il réussit bien plus souvent.',
    'En hiver, à la tombée du jour ou la nuit'
  ],
  ['s_muloterate', '🌨️', 'De la neige plein le nez', 'Raté. Le mulot est déjà loin.', 'En hiver, près d’un renard qui chasse'],
  ['s_ficelle', '🧵', 'La ficelle de mésanges', 'Quand l’une change d’arbre, toutes suivent.', 'Le jour, dans les bois'],
  [
    's_boule',
    '🪶',
    'La boule de mésanges',
    'La nuit, les mésanges à longue queue dorment collées sur une branche.',
    'La nuit, dans les bois'
  ],
  [
    's_milieu',
    '🔄',
    'Chacune son tour',
    'Au bout de la rangée, on a froid. Alors on passe au milieu.',
    'La nuit, près de la boule de mésanges'
  ],
  [
    's_glacechante',
    '🎶',
    'La glace chante',
    'Quand elle se tend, la glace lance un long « piou » qui file sous la surface.',
    'Les nuits d’hiver, près de l’eau gelée'
  ],
  ['s_paquet', '🌲', 'Pouf !', 'Un paquet de neige glisse d’une branche.', 'En hiver et au dégel, sous les arbres'],
  ['s_goutte', '💧', 'Goutte à goutte', 'Les arbres s’égouttent : c’est le dégel.', 'Au tout début du printemps'],
  ['s_perceneige', '🌱', 'Le perce-neige', 'La première fleur, avant même la fin de la neige.', 'À la fin de l’hiver, dans les sous-bois'],
  [
    's_kitrate',
    '🦊',
    'Raté !',
    'Le renardeau copie le bond de sa mère et finit en culbute.',
    'Près d’un renardeau, au printemps ou en été'
  ],
  [
    's_kitbond',
    '🎯',
    'Le premier vrai bond',
    'À force d’essayer, il retombe enfin sur ses pattes.',
    'Près d’un renardeau qui s’entraîne depuis un moment'
  ],
  ['s_faontombe', '🍼', 'Quatre baguettes', 'Un faon à peine né essaie de se lever, et retombe.', 'Près des biches, au printemps'],
  [
    's_faondebout',
    '🦌',
    'Debout !',
    'Au troisième essai, le faon tient sur ses pattes. Il tremble un peu.',
    'Près des biches, au printemps'
  ],
  ['s_cabriole', '🎠', 'Les cabrioles', 'Le faon court en rond autour de sa mère, sans raison.', 'Près d’un faon, le jour'],
  [
    's_queue',
    '🐺',
    'La queue des grands',
    'Un louveteau guette, bondit, et attrape une queue. L’adulte soupire.',
    'Le jour, là où la meute se repose'
  ],
  ['s_louvcouac', '🎵', 'Le couac', 'Le louveteau veut hurler avec les autres. Ça couine.', 'La nuit, quand la meute hurle'],
  ['s_louvhurle', '🌕', 'La voix neuve', 'Le louveteau hurle enfin presque juste.', 'La nuit, quand la meute hurle'],
  ['s_ourson', '🐻', 'L’ourson', 'Au printemps, l’ourse ne sort plus seule.', 'Au printemps, près de l’ourse'],
  [
    's_imite',
    '🪞',
    'Tout comme maman',
    'L’ourson se gratte, pêche et se dresse, un temps après sa mère.',
    'Près de l’ourse et de son petit'
  ],
  ['s_oursculb', '🤸', 'Patatras', 'Se dresser sur deux pattes, c’est tout un métier.', 'Près de l’ourse et de son petit'],
  [
    's_canecole',
    '🦆',
    'L’école de plongée',
    'La cane plonge, et les canetons essaient chacun leur tour.',
    'Sur l’eau calme, au printemps et en été'
  ],
  ['s_bordnid', '🪺', 'Le bord du nid', 'Il bat des ailes, il hésite, il saute.', 'Près d’un nid de merle, à la fin du printemps'],
  ['s_volrate', '🍃', 'Presque', 'Quelques battements d’ailes, et retour dans l’herbe.', 'Sous un nid de merle, à la fin du printemps'],
  ['s_premiervol', '🐦', 'Le premier vol', 'De l’herbe à la branche, tout seul.', 'Sous un nid de merle, à la fin du printemps'],
  ['s_grandit', '🌱', 'Devenu grand', 'Le renardeau quitte sa mère et choisit sa colline.', 'En suivant un renardeau assez longtemps'],
  [
    's_filedattente',
    '🐝',
    'La file d’attente',
    'Une fleur, une abeille : la suivante patiente en tournant au-dessus.',
    'Une prairie butinée, par beau temps'
  ],
  ['s_pousse', '🐦', 'Pousse-toi !', 'Sur la branche, l’un se décale et toute la rangée suit.', 'Un arbre où un vol d’oiseaux s’est posé'],
  [
    's_boue',
    '🟤',
    'Des pas dans la boue',
    'Quand il pleut, la terre se souvient de qui est passé.',
    'Près des bêtes qui marchent, sous la pluie'
  ],
  [
    's_pisteur',
    '🔎',
    'L’art du pisteur',
    'Sabot fendu, coussinets, trident ou bonds de lapin : à chacun sa trace.',
    'La neige ou le sable, là où plusieurs espèces se croisent'
  ],
  [
    's_horloge',
    '🌼',
    'L’horloge des fleurs',
    'Chaque fleur a son heure pour s’ouvrir : la primevère se lève tôt, le coquelicot tard.',
    'Une prairie, au petit matin'
  ],
  [
    's_tourne',
    '🌻',
    'Tournées vers le soleil',
    'Pâquerettes, boutons d’or et asters suivent le soleil toute la journée.',
    'Une prairie, matin ou soir'
  ],
  [
    's_mousse',
    '🟢',
    'La mousse qui reverdit',
    'Sèche, elle attend, terne et plate ; à la première pluie, elle gonfle et reverdit.',
    'Au pied des pierres et des arbres, sous la pluie'
  ],
  [
    's_regard',
    '👁️',
    'Le regard',
    'Approchez-vous sans bouger. Une bête au repos finit par vous regarder.',
    'Tout près d’un animal tranquille'
  ],
  ['s_rasdusol', '🔍', 'Au ras du sol', 'Zoomez encore : l’herbe devient une forêt.', 'N’importe où sur la terre ferme'],
  ['s_toile', '🕸️', 'Tisser', 'Les rayons d’abord, puis la spirale, du bord vers le milieu.', 'Le soir, près d’une épeire'],
  ['s_rosee', '💧', 'La rosée', 'Elle rend visible ce que la nuit avait caché.', 'À l’aube, une toile'],
  ['s_prise', '🕷️', 'Le fil qui tremble', 'Elle sait où, et presque quoi.', 'Touchez une toile'],
  ['s_escdeux', '🐌', 'La rencontre', 'Quatre cornes, beaucoup de temps.', 'Deux escargots, sous la pluie'],
  ['s_chrysalide', '🌿', 'La porte fermée', 'Dedans, la chenille se défait pour se refaire.', 'Suivez une chenille'],
  [
    's_eclopap',
    '🦋',
    'Déplier ses ailes',
    'Elles sont fripées comme du papier. Il faut attendre.',
    'Une chrysalide mûre, un jour de beau temps'
  ],
  ['s_lucanes', '⚔️', 'Le duel', 'Le vainqueur passe dessous et soulève.', 'Deux lucanes, un soir d’été'],
  ['s_lanterne', '🏮', 'La lampe éteinte', 'Quand il arrive, elle n’a plus besoin de lumière.', 'Un ver luisant, longtemps'],
  ['s_chutenoct', '🦇', 'L’oreille et le sonar', 'Le papillon entend la chauve-souris, et se laisse tomber.', 'La nuit, près des sphinx'],
  ['s_paondeux', '🌬️', 'Remonter un parfum', 'Tout droit dans l’odeur, en zigzag quand il la perd.', 'Suivez les grands paons'],
  ['s_crapauds', '🐸', 'La nuit des crapauds', 'Tous ensemble, vers l’eau où ils sont nés.', 'Une nuit de printemps'],
  [
    's_champluit',
    '🍄',
    'La lueur verte',
    'Certains champignons brillent, pour les insectes ou pour personne.',
    'Un rond de sorcière, la nuit'
  ],
  [
    'monarque',
    '🦋',
    'Le monarque',
    'Il part vers le sud sans avoir jamais vu la route. Ses petits-enfants la finiront.',
    'En automne et en hiver'
  ],
  ['s_naissel', '🐘', 'Le premier pas', 'Le cercle se ferme, puis s’ouvre. Un petit est là.', 'Près des éléphants, au printemps'],
  ['s_trompe', '🐘', 'Apprendre sa trompe', 'Des dizaines de milliers de muscles, et pas encore de mode d’emploi.', 'Suivez l’éléphanteau'],
  ['s_grandi', '🐘', 'Grandir', 'Il ne se cache plus sous sa mère.', 'Suivez l’éléphanteau longtemps'],
  [
    's_elephpart',
    '🧭',
    'La longue marche',
    'À l’automne, la matriarche emmène les siens vers l’herbe et l’eau.',
    'Près des éléphants, en automne'
  ],
  [
    's_memoire',
    '💧',
    'La mémoire des puits',
    'Le puits était refermé. Elle s’est arrêtée au bon endroit.',
    'Près des éléphants, à la saison sèche'
  ],
  [
    's_matriarche',
    '🐘',
    'La relève',
    'La plus vieille s’est couchée. La suivante connaît déjà les chemins.',
    'Près des éléphants, en hiver'
  ],
  ['s_heritage', '💧', 'L’héritage', 'Un puits qu’une autre avait appris.', 'Après la relève'],
  [
    's_semis',
    '🌱',
    'L’éléphant jardinier',
    'Des graines voyagent dans son ventre et poussent sur ses traces.',
    'Sur les pas des éléphants, au printemps'
  ],
  [
    's_nidf',
    '🏺',
    'Les tours de boue',
    'Un œuf par nid, à l’abri de l’eau. Les deux parents bâtissent et couvent.',
    'Une lagune, au printemps'
  ],
  [
    's_lait',
    '🩸',
    'Le lait rouge',
    'Le père et la mère nourrissent le petit d’un lait qui vient de la gorge. Ils en pâlissent.',
    'Une lagune, au début de l’été'
  ],
  ['s_creche', '🐥', 'La crèche', 'Les petits gris marchent ensemble, deux adultes les gardent.', 'Une lagune, en été'],
  ['s_flampart', '🧭', 'Le grand vol', 'Chacun profite de l’air que soulève celui de devant.', 'Une lagune, à la fin de l’automne'],
  [
    's_veau',
    '🐋',
    'Le baleineau',
    'Il naît dans l’eau chaude et tète des mois avant de remonter vers le froid.',
    'Les mers chaudes, en hiver'
  ],
  ['s_baleinesud', '🧭', 'La route des baleines', 'L’été au froid pour manger, l’hiver au chaud pour naître.', 'Une baleine, en automne'],
  [
    's_mongrappe',
    '🌳',
    'L’arbre aux papillons',
    'Serrés par milliers, ils attendent que l’hiver passe.',
    'Suivez les monarques jusqu’au bout'
  ],
  ['s_ecole', '🌊', 'L’école des vagues', 'Faire une vague à plusieurs, cela s’apprend. On rate beaucoup.', 'Suivez les orques'],
  [
    's_mermaigre',
    '🐟',
    'La mer maigre',
    'Moins de sardines, et les fous s’en vont. Le banc se refait, ils reviennent.',
    'Les fous de Bassan, en hiver'
  ],
  ['eleph', '🐘', 'L’éléphant', 'La plus âgée mène. Elle sait où l’eau se cache, et combien de temps marcher.', 'Autour du désert'],
  ['gardeboeuf', '🕊️', 'Le garde-bœuf', 'Il mange ce que l’éléphant fait lever, et crie quand le danger vient.', 'Près des éléphants'],
  [
    'drongo',
    '🐦‍⬛',
    'Le drongo',
    'Un bon guetteur. Un menteur, aussi, mais seulement quand le repas en vaut la peine.',
    'Près des suricates'
  ],
  ['cobra', '🐍', 'Le cobra', 'Il se dresse pour paraître grand. En face, ils font pareil.', 'Dans le désert, aux heures chaudes'],
  ['flamant', '🦩', 'Le flamant rose', 'Né gris. Son rose, il l’a mangé.', 'Dans une lagune peu profonde'],
  [
    'fou',
    '🪽',
    'Le fou de Bassan',
    'Il tombe de haut, les ailes repliées, sans éclabousser plus qu’il ne faut.',
    'Au large, au-dessus des sardines'
  ],
  ['s_puits', '🕳️', 'Le puits', 'Elle creuse avec la trompe et le pied. L’eau monte, lentement.', 'Quand les éléphants ont soif'],
  ['s_puits2', '💧', 'L’eau partagée', 'Les éléphants sont partis. Leur puits, lui, est resté.', 'Près d’un puits, un peu plus tard'],
  ['s_poudre', '🌫️', 'Le bain de poussière', 'De la terre plein le dos : l’ombre la moins chère du désert.', 'Après l’eau'],
  ['s_rempart', '🛡️', 'Le cercle', 'Le petit au milieu, les défenses dehors.', 'Quand les loups passent près des éléphants'],
  [
    's_recueil',
    '🦴',
    'Le recueillement',
    'Ils s’arrêtent devant les os et les touchent. Personne ne sait ce qu’ils pensent.',
    'Quand les éléphants croisent une carcasse'
  ],
  [
    's_gardeboeuf',
    '📯',
    'La sentinelle blanche',
    'Les oiseaux s’envolent. Les éléphants ont compris.',
    'Des garde-bœufs, et un loup qui approche'
  ],
  ['s_gardebec', '🦗', 'Dans les pas du géant', 'Chaque pas soulève un repas.', 'Un éléphant qui marche'],
  ['s_drongovrai', '🔔', 'L’alerte du drongo', 'Il a crié le premier, et c’était vrai.', 'Un drongo, un aigle, des suricates'],
  [
    's_drongoruse',
    '🎭',
    'La fausse alerte',
    'Tout le monde court. Le ver, lui, reste là. Le drongo aussi.',
    'Quand un suricate trouve à manger'
  ],
  ['s_drongorate', '🤨', 'On ne nous y prend plus', 'Trop de mensonges : cette fois, personne n’a bougé.', 'Un drongo qui a trop menti'],
  ['s_cobra', '⚔️', 'Le front commun', 'Un suricate seul fuit. Huit suricates avancent.', 'Un cobra trop près des terriers'],
  [
    's_parade',
    '💃',
    'La danse accordée',
    'Chacun règle son pas sur ses voisins. En une minute, ils ne font plus qu’un.',
    'Des flamants, patiemment'
  ],
  ['s_nuagerose', '🌸', 'L’envol', 'Un seul s’inquiète, et le nuage rose se lève.', 'Des flamants qu’on dérange'],
  ['s_fous', '🎯', 'La pluie de fous', 'Le premier plonge, et tous les autres comprennent.', 'Des fous au-dessus d’un banc'],
  [
    's_fousaide',
    '🤝',
    'La table des autres',
    'Les orques poussent les sardines vers le haut. Les fous attendaient là.',
    'Une chasse en mer, vue du ciel'
  ],
  [
    's_cycle',
    '🔄',
    'Le grand tour',
    'Mer, nuage, montagne, ruisseau, mer. La même goutte, depuis toujours.',
    'Suivez une goutte jusqu’à son retour'
  ],
  [
    's_versant',
    '⛰️',
    'L’autre versant',
    'Le nuage a tout donné en montant. De l’autre côté, il ne reste que le vent.',
    'Quand un nuage franchit une montagne'
  ],
  ['s_seve', '🌳', 'Bue par un arbre', 'Des racines aux feuilles, puis le ciel. Un arbre est une fontaine lente.', 'Suivez une goutte'],
  ['s_feuille', '🍃', 'La feuille au fil de l’eau', 'Elle ne sait pas où elle va. Le ruisseau, lui, le sait.', 'Touchez un ruisseau'],
  ['s_crue', '🌊', 'La crue', 'La pluie est tombée là-haut. Ici, l’eau l’apprend un peu plus tard.', 'Au bas des ruisseaux, après l’orage'],
  ['s_debacle', '🧊', 'La débâcle', 'La glace craque, et tout l’hiver descend vers la mer.', 'Au premier printemps'],
  ['s_gue', '💦', 'Le gué', 'L’eau est froide. On passe quand même.', 'Quand un troupeau traverse'],
  [
    's_nenuphar',
    '🪷',
    'L’île flottante',
    'La grenouille saute de feuille en feuille. L’étang est un gué.',
    'Au bord des mares, au printemps et en été'
  ],
  ['s_gobe', '👅', 'Un bond de trop', 'La libellule tournait un peu trop bas.', 'Près des grenouilles, le jour'],
  [
    's_champi',
    '🍄',
    'Les chapeaux rouges',
    'Il a plu, c’est l’automne, et le pied des arbres se couvre de chapeaux.',
    'Dans les bois, en automne'
  ],
  ['s_champimiam', '😋', 'La cueillette', 'Un groin, un museau, et plus de champignon.', 'Dans les bois, en automne'],
  [
    's_bearfish',
    '🎣',
    'La patte la plus rapide',
    'L’ours a attrapé son poisson. Il a l’air aussi surpris que lui.',
    'Avec les ours, sur la rive'
  ],
  [
    's_pengfile',
    '🐧',
    'La file',
    'La faim gagne trois ventres, puis tout un rang se met en marche vers la mer.',
    'Avec les manchots, le jour'
  ],
  [
    's_pengjump',
    '😬',
    'Qui saute le premier ?',
    'Ils se penchent, ils hésitent. L’un ose, et tous sautent.',
    'Au bord de la banquise, avec les manchots'
  ],
  ['s_pengfish', '🐟', 'La pêche', 'Maladroit sur la glace, le manchot vole sous l’eau.', 'Dans la mer, au pied de la banquise'],
  [
    's_pengout',
    '🚀',
    'Le jaillissement',
    'Il prend son élan sous l’eau et atterrit sur le ventre.',
    'Au bord de la banquise, au retour de la pêche'
  ],
  [
    's_pengfeed',
    '🍼',
    'La becquée',
    'Le poisson voyage de la mer au petit, dans un ventre bien chaud.',
    'Dans la colonie, au retour des pêcheurs'
  ],
  [
    's_tortue',
    '🌀',
    'La tortue',
    'Celui qui prend le vent fait le tour et s’abrite derrière. Chacun son tour.',
    'Dans la colonie, la nuit ou dans le blizzard'
  ],
  [
    's_pengseal',
    '🦭',
    'La frousse',
    'Une ombre sous l’eau, et tous les manchots veulent rentrer en même temps.',
    'Quand un phoque et des manchots nagent ensemble'
  ],
  ['s_sealfish', '🐠', 'Le plongeur', 'Le phoque traverse le banc et en ressort la bouche pleine.', 'Au bord de la banquise'],
  [
    's_guard',
    '🔭',
    'La relève',
    'La sentinelle a faim, elle descend. Un autre, le ventre plein, monte. Personne n’a tenu le planning.',
    'En restant près des suricates'
  ],
  ['s_surialarm', '📣', 'L’alerte', 'Un cri, et la plaine est vide.', 'Quand l’aigle, un renard ou un doigt s’approche des suricates'],
  [
    's_surilisten',
    '🦎',
    'L’écoute',
    'Le lézard ne surveille pas le ciel. Il écoute les suricates.',
    'Une alerte de suricates, avec des lézards alentour'
  ],
  [
    's_suribask',
    '🌅',
    'Le bain de soleil',
    'Avant de travailler, toute la famille se tient debout, le ventre face au soleil.',
    'Au lever du jour, dans le désert'
  ],
  ['s_suripup', '🦂', 'La leçon', 'Le petit réclame, l’adulte partage ce qu’il a déterré.', 'Près des suricates qui creusent'],
  [
    's_chorus',
    '🎶',
    'Le chœur',
    'Chacun a corrigé son tempo sur celui du voisin. Maintenant, le pré chante d’une seule voix.',
    'Une nuit tiède, en restant près d’un pré'
  ],
  [
    's_hush',
    '🤫',
    'Le rond de silence',
    'Un pas dans l’herbe, et le chant s’éteint tout autour. Il revient par les bords.',
    'Une nuit de grillons, quand quelque chose bouge'
  ],
  [
    's_dolbear',
    '🌡️',
    'Le thermomètre',
    'Plus la nuit est tiède, plus les grillons chantent vite. On pourrait lire la température à l’oreille.',
    'Les nuits d’été'
  ],
  [
    's_trail',
    '🐾',
    'Le sentier',
    'Personne ne l’a tracé. Chacun a suivi l’herbe déjà couchée, et l’herbe s’est couchée un peu plus.',
    'En suivant longtemps les mêmes bêtes'
  ],
  ['s_nut', '🌰', 'La cachette', 'L’écureuil enterre ses noisettes une à une, loin de son arbre.', 'Un jour d’automne, près d’un écureuil'],
  [
    's_sprout',
    '🌱',
    'L’oubli',
    'Une noisette que personne n’est venu chercher. Dans quelques saisons, un arbre.',
    'Au printemps, là où un écureuil a creusé'
  ],
  [
    's_browse',
    '🐇',
    'La pousse croquée',
    'Trop de lapins, et la forêt n’avance plus. Le renard, sans le savoir, protège les arbres.',
    'Quand une jeune pousse et un lapin se croisent'
  ],
  [
    's_treefall',
    '🪵',
    'La clairière',
    'Un vieil arbre se couche. À sa place, il y a soudain de la lumière.',
    'En restant longtemps près d’une forêt'
  ],
  [
    's_kit',
    '🦊',
    'Le renardeau',
    'L’année a été bonne en lapins : il y a un petit de plus.',
    'Au printemps ou en été, quand les lapins abondent'
  ],
  [
    's_flux',
    '📈',
    'La vague monte',
    'L’herbe était haute, les lapins sont partout. Les renards vont bientôt le savoir.',
    'Quand les lapins sont très nombreux'
  ],
  ['s_reflux', '📉', 'La vague descend', 'Peu de lapins, des renards maigres, et l’herbe qui remonte déjà.', 'Après une année de lapins'],
  [
    's_danse',
    '💃',
    'La danse',
    'L’angle dit la direction, la durée dit la distance. Les autres regardent, puis s’envolent.',
    'Près d’une ruche, un jour de fleurs'
  ],
  [
    's_beeseed',
    '🌼',
    'Le pré qui s’étend',
    'De fleur en fleur, l’abeille porte le pollen. Le pré gagne un peu de terrain.',
    'En suivant longtemps des abeilles'
  ],
  [
    's_essaim',
    '🐝',
    'L’essaim',
    'Une grappe d’abeilles attend sur une branche que les éclaireuses trouvent une maison.',
    'Au printemps, près d’une ruche prospère'
  ],
  [
    's_quorum',
    '🗳️',
    'Le vote',
    'Quand assez d’éclaireuses se retrouvent au même arbre, l’essaim entier s’envole vers lui.',
    'En restant près d’un essaim'
  ],
  ['source', '💧', 'La source', 'Un filet d’eau sort de la pierre. Tout commence là.', 'Haut dans la montagne'],
  ['cascade', '🌈', 'La cascade', 'Le ruisseau tombe, se relève, et continue.', 'Dans les gorges'],
  ['lac', '🏞️', 'Le lac', 'L’eau fait une pause et regarde le ciel.', 'Au creux d’un vallon'],
  ['mont', '⛰️', 'La montagne', 'La roche monte, la pluie descend. Entre les deux, des vallées.', 'Au cœur des terres'],
  [
    'libel',
    '🪰',
    'La libellule',
    'Quatre ailes, mille reflets : elle garde sa mare comme un trésor.',
    'Au bord des mares, les jours sans pluie'
  ],
  ['seal', '🦭', 'Le phoque', 'Sur la glace, un sac de sable. Dans l’eau, une flèche.', 'Au bord de la banquise'],
  [
    'suri',
    '🦦',
    'Le suricate',
    'Il creuse le sable pendant qu’un des siens, debout sur la butte, surveille le ciel.',
    'Dans le désert, le jour'
  ],
  ['grillon', '🦗', 'Le grillon', 'Minuscule, noir, et capable de remplir la nuit.', 'Dans les prés, les nuits de printemps et d’été'],
  [
    'sardine',
    '🐟',
    'La sardine',
    'Elle ne regarde que ses voisines. À soixante-dix, elles deviennent une seule bête, souple et brillante.',
    'En mer, juste sous la surface'
  ],
  [
    's_mill',
    '🌀',
    'Le tourbillon',
    'Chacune suit celle de devant, et le banc finit par tourner en rond.',
    'En restant près d’un banc, le jour'
  ],
  [
    's_split',
    '⛲',
    'La fontaine',
    'Le banc s’ouvre devant le danger et se referme derrière lui. Touchez l’eau, pour voir.',
    'Un banc, et n’importe quoi qui fasse peur'
  ],
  [
    's_dolphhunt',
    '🐬',
    'La charge des dauphins',
    'Ils traversent le banc, sautent, font demi-tour et recommencent.',
    'Des dauphins près d’un banc, le jour'
  ],
  [
    's_gulldive',
    '🕊️',
    'Le plongeon des mouettes',
    'Elles tournent au-dessus du banc, puis tombent, une par une.',
    'Des mouettes au-dessus d’un banc, le jour'
  ],
  [
    'ant',
    '🐜',
    'La fourmi',
    'Seule, elle erre. À quarante, elles tracent des routes, sans carte et sans chef.',
    'Le jour, hors de l’hiver, près d’un petit dôme de terre'
  ],
  [
    's_anttrail',
    '〰️',
    'La piste',
    'Une fourmi laisse une odeur, les autres la suivent. Le fruit fini, la piste s’efface.',
    'Près d’une fourmilière, quand un fruit est tombé'
  ],
  [
    's_antpic',
    '🪶',
    'Le pic et les fourmis',
    'Le pic vert descend de son arbre pour piocher dans la fourmilière.',
    'Le jour, une fourmilière près des bois'
  ],
  [
    's_anthog',
    '🦔',
    'Le festin du hérisson',
    'La nuit, le hérisson vient lécher les fourmis sur le pas de leur porte.',
    'La nuit, près d’une fourmilière'
  ],
  [
    's_antseed',
    '🌱',
    'Les petites jardinières',
    'Les fourmis rapportent des graines, en perdent quelques-unes, et des fleurs poussent autour du nid.',
    'En suivant longtemps une fourmilière'
  ],
  [
    's_herdgo',
    '🐑',
    'Qui a décidé ?',
    'Un mouton part, ses voisins le suivent. Demain, ce sera un autre.',
    'En suivant un troupeau, le jour'
  ],
  [
    's_alarm',
    '❗',
    'La vague d’alarme',
    'Un seul a vu le loup. La peur passe de proche en proche, plus vite que le loup.',
    'Quand la meute rôde près d’un troupeau ou d’une harde'
  ],
  [
    's_circle',
    '🐺',
    'Le cercle des loups',
    'Chaque loup garde ses distances avec la proie, et avec les autres loups. Le cercle se ferme tout seul.',
    'La nuit, quand la meute a faim'
  ],
  [
    'murm',
    '🐦',
    'La murmuration',
    'Personne ne commande. Chacun suit ses voisins, et la nuée entière ondule.',
    'À l’automne et en hiver, au crépuscule'
  ],
  [
    'ffsync',
    '🌟',
    'À l’unisson',
    'Chaque luciole écoute ses voisines. Bientôt, tout le pré clignote ensemble.',
    'Une nuit douce, en restant longtemps près des lucioles'
  ],
  ['s_nectar', '🦋', 'Le nectar', 'Un papillon se pose sur une fleur.', 'Scène : un papillon et des fleurs'],
  ['s_duel', '🦌', 'Le brame', 'Deux cerfs croisent leurs bois ; le vaincu s’en va au trot.', 'Scène : deux cerfs, à l’automne'],
  ['s_lambs', '🐑', 'Chat !', 'Deux agneaux jouent à chat autour de leur mère.', 'Scène : des agneaux, au printemps'],
  [
    's_honey',
    '🍯',
    'Le miel',
    'L’ours a trouvé une ruche ; les abeilles le poursuivent.',
    'Scène : un ours qui se gratte au printemps ou en été'
  ],
  ['spring', '🌸', 'Le printemps', 'Pétales, bourgeons et agneaux.', 'Patience…'],
  ['summer', '☀️', 'L’été', 'Long et doré.', 'Patience…'],
  ['autumn', '🍂', 'L’automne', 'Les forêts repeintes en or.', 'Patience…'],
  ['winter', '❄️', 'L’hiver', 'En chaussons de neige.', 'Patience…']
];
