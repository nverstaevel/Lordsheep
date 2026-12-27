/* ================= v218 : des haïku à leur place =================
   Avant de choisir un poème, on regarde ce qu'il y a sous les yeux : la bête qu'on suit, celles qui passent, le pays, l'heure et la saison. */
const HKU = [
  ['sable', 'La dune avance\nd’un grain, puis d’un autre grain.\nElle a tout son temps'],
  ['sable', 'Sur le sable lisse\nune seule ligne de pas\net puis le vent passe'],
  ['sable&nuit', 'Le désert, la nuit,\nrend au ciel toute sa chaleur.\nLes étoiles boivent'],
  ['sable&jour', 'Midi sur le sable.\nMême les ombres se couchent\nsous les pierres plates'],
  ['sable&aube', 'Un peu de rosée\nsur le dos d’un scarabée :\nc’est toute la source'],
  ['glace', 'Blanc sur blanc sur blanc.\nQuelque chose a bougé là,\nou bien c’est la neige'],
  ['glace', 'La glace craque un peu.\nDessous, la mer se retourne\ndans son grand sommeil'],
  ['glace&nuit', 'Nuit sur la banquise.\nLe silence a la couleur\nbleue des vieux glaciers'],
  ['glace&jour', 'Le soleil est bas.\nChaque bosse de la neige\nporte son ombre'],
  ['glace&summer', 'L’été, au pôle,\nune goutte se décide.\nPuis une autre suit'],
  ['mont', 'La montagne attend.\nUn nuage vient s’asseoir\nun moment sur elle'],
  ['mont', 'Pierre sur la pierre.\nEntre les deux, une fleur\nqui n’a pas eu peur'],
  ['mont&aube', 'Le sommet d’abord\nreçoit toute la lumière.\nEn bas, on dort encore'],
  ['mont&winter', 'Neige sur les cimes.\nLe torrent parle plus bas\npour ne rien réveiller'],
  ['mont&nuit', 'Tout là-haut, la nuit,\nla roche touche une étoile\ndu bout de l’épaule'],
  ['savane', 'Herbe jaune et haute.\nDes oreilles au milieu,\npuis plus rien du tout'],
  ['savane', 'L’acacia tient\nune assiette d’ombre fraîche\npour tous ceux qui passent'],
  ['savane&crep', 'Soir sur la savane.\nLes longues pattes marchent\nau bord du soleil'],
  ['savane&nuit', 'Quelqu’un a grondé.\nToute l’herbe de la nuit\nretient ses criquets'],
  ['savane&summer', 'La poussière monte\nderrière les grands troupeaux\net redescend seule'],
  ['jungle', 'Une feuille immense\ngarde la pluie de ce matin\npour un seul crapaud'],
  ['jungle', 'Vert sous d’autres verts.\nUn cri rouge les traverse\net laisse un silence'],
  ['jungle&nuit', 'La nuit de la jungle\na mille petites voix\net pas un visage'],
  ['jungle&aube', 'Vapeur dans les arbres.\nLa forêt respire encore\nson rêve d’hier'],
  ['rouge', 'Terre rouge, ciel bleu.\nEntre eux, un eucalyptus\na perdu sa manche'],
  ['rouge', 'Le rocher rougit\ncomme s’il se souvenait\nd’un ancien soleil'],
  ['rouge&nuit', 'Sur la terre rouge\nla lune dessine en blanc\nles troncs des gommiers'],
  ['rouge&crep', 'Le soir du bush\ns’allume par le dessous,\nbraise après braise'],
  ['foret', 'Un rai de soleil\ndescend l’escalier des branches\net s’assoit par terre'],
  ['foret', 'Un gland est tombé.\nDans cent ans, à cet endroit,\non cherchera l’ombre'],
  ['foret&nuit', 'Forêt dans le noir.\nChaque tronc est le voisin\nqu’on n’avait pas vu'],
  ['foret&autumn', 'Une feuille hésite.\nLa branche ne la tient plus,\nl’air pas tout à fait'],
  ['foret&winter', 'Les arbres tout nus\nlaissent voir ce qu’ils portaient :\ntrois nids, un peu de ciel'],
  ['foret&spring', 'Bourgeon ce matin,\nce soir une main ouverte\nqui apprend le vert'],
  ['herbe', 'L’herbe s’est couchée\nlà où le vent s’est assis.\nDéjà il repart'],
  ['herbe', 'Un brin plus grand\nque tous les autres du pré\nvoit venir la pluie'],
  ['herbe&nuit', 'Le pré, dans la nuit,\ngarde au creux de ses herbes\nla place des bêtes'],
  ['herbe&aube', 'La rosée compte\nles brins d’herbe un à un\net n’en oublie pas'],
  ['herbe&summer', 'L’après-midi chante\ndans l’herbe chaude. On s’approche :\nl’après-midi se tait'],
  ['mer', 'La vague s’en va.\nElle a laissé sur le sable\nsa plus belle phrase'],
  ['mer', 'Bleu jusqu’au bord\net derrière le bord, encore\ndu bleu qui revient'],
  ['mer&nuit', 'La mer, dans le noir,\ncontinue de raconter\nsans qu’on lui demande'],
  ['mer&crep', 'Le soleil descend\ndans l’eau sans faire de bruit,\njuste un chemin d’or'],
  ['mer&winter', 'Mer d’hiver, gris clair.\nUne mouette et son cri\ncherchent l’horizon'],
  ['eau', 'Le lac ne dit rien.\nIl montre au ciel son visage\net le ciel se coiffe'],
  ['eau&aube', 'Brume sur l’eau plate.\nUn cercle s’ouvre, s’élargit,\net tout recommence'],
  ['rain', 'Il pleut doucement.\nChaque feuille à son tour\ndit oui de la tête'],
  ['rabbit', 'Deux oreilles hautes.\nTout le reste du lapin\nfait semblant d’être herbe'],
  ['rabbit&crep', 'Le soir est venu.\nLe pré se met à bondir\npar petites touffes'],
  ['deer', 'Un cerf s’est arrêté.\nLa forêt entière attend\nqu’il baisse la tête'],
  ['camel', 'Il porte le désert\nsur son dos, à petits pas,\nsans en faire un drame'],
  ['peng', 'Ils marchent en file.\nLe premier ne sait pas où.\nLes autres sont sûrs'],
  ['peng&winter', 'Serrés dans la neige,\ncent dos noirs et un seul cœur\nqui tourne en dedans'],
  ['sheep', 'Le mouton mâche\nle matin, puis l’après-midi.\nLe soir a bon goût'],
  ['sheep&nuit', 'Laine sous la lune.\nLes moutons comptent sans doute\nquelqu’un d’autre que nous'],
  ['wolf', 'Entre deux troncs noirs\nun regard, puis les deux troncs.\nC’était donc un loup'],
  ['wolf&nuit', 'Un hurlement monte.\nDe l’autre côté du monde\nquelqu’un lui répond'],
  ['fox', 'Le renard s’en va\nsa queue rousse encore un peu\nau bout du sentier'],
  ['bear', 'L’ours gratte son dos\nau même arbre qu’hier.\nL’arbre s’y est fait'],
  ['frog', 'Une grenouille,\ndeux yeux posés sur la mare,\net le ciel autour'],
  ['duck', 'Les canards glissent.\nDessous, personne ne voit\nles pattes qui courent'],
  ['swan', 'Le cygne passe.\nL’étang met un long moment\nà se refermer'],
  ['owl', 'Le hibou écoute\nsi fort que toute la nuit\nmarche sur la pointe'],
  ['beaver', 'Une branche encore.\nLe castor donne à l’eau\nune bonne raison'],
  ['otter', 'La loutre plonge.\nTrois bulles, puis un poisson\nqui n’a pas compris'],
  ['seal', 'Le phoque au soleil\na oublié depuis hier\nde changer de côté'],
  ['whale', 'Un souffle au large.\nOn croyait voir une île,\nelle est repartie'],
  ['dolph', 'Un dauphin, deux dauphins,\nla mer coud à grands points\nsa robe de fête'],
  ['eleph', 'Vieille éléphante.\nElle touche du bout de trompe\nles os de l’année'],
  ['girafe', 'Tout en haut, là-haut,\nla girafe mange un peu\ndu nuage vert'],
  ['zebre', 'Les zèbres se mêlent.\nOn ne sait plus qui est qui,\net c’est bien l’idée'],
  ['gnou', 'Le premier traverse.\nAussitôt, toute la plaine\na des sabots'],
  ['flamant', 'Une patte au chaud\nle flamant dort sur l’autre.\nLa lagune aussi'],
  ['kangourou', 'Un bond, puis un bond.\nDans la poche, le petit\nregarde à l’envers'],
  ['koala', 'Il dort. Il s’éveille,\nil change de branche un peu,\net le jour est fait'],
  ['wombat', 'Le wombat creuse.\nLa colline a désormais\nune chambre de plus'],
  ['emeu', 'L’émeu te regarde.\nIl est sûr d’avoir raison.\nOn ne sait de quoi'],
  ['capybara', 'Le capybara\npartage son bain, son dos,\net son avis : rien'],
  ['paresseux', 'Hier il tendait\nla patte vers cette feuille.\nIl l’a presque eue'],
  ['toucan', 'Un bec de soleil\nse penche sur un fruit mûr.\nLe fruit rougit plus'],
  ['jaguar', 'Des taches de jour\nsur le sol de la jungle.\nL’une d’elles marche'],
  ['aras', 'Cris rouges et bleus.\nLe ciel vient de déchirer\nson plus beau papier'],
  ['colibri', 'Tremblement de l’air\ndevant une fleur ouverte :\nun oiseau y boit'],
  ['fennec', 'De grandes oreilles\npour un si petit renard.\nIl entend le sable'],
  ['suri', 'L’un d’eux est debout.\nTous les autres ont le droit\nd’oublier la peur'],
  ['renne', 'Ils passent, clic clic,\ncomme une horloge de laine\nen route vers le nord'],
  ['macaque', 'Neige sur la tête\net de l’eau jusqu’au menton :\nils ferment les yeux'],
  ['boeufmusque', 'Rochers sous la laine.\nLe blizzard tourne autour d’eux\nsans trouver la porte'],
  ['loupblanc', 'Il n’était que neige.\nLa neige a tourné la tête\net t’a regardé'],
  ['mouette', 'La mouette rit.\nLe vent la porte sans rien\ndemander en échange'],
  ['heron', 'Le héron est droit.\nL’eau a fini par le prendre\npour un vieux roseau'],
  ['eagle', 'Un cercle, très haut.\nEn bas, tous les petits dos\nsavent son nom'],
  ['crow', 'Le corbeau penche\nla tête, puis l’autre côté.\nIl prend des notes'],
  ['ibex', 'Le vide à deux pas\nle bouquetin réfléchit\net choisit le vide'],
  ['marmotte', 'Un sifflet, plus rien.\nLa pente était habitée\nil y a un instant'],
  ['hog', 'Une boule grise\npasse dans le bruit des feuilles.\nC’est elle, le bruit'],
  ['squirrel', 'Il cache un trésor.\nAu printemps, un arbre pousse :\nil l’avait perdu'],
  ['tortue', 'La tortue arrive.\nOn ne l’a pas vue partir.\nElle non plus'],
  ['crabe', 'Le crabe s’en va\nde côté, pour n’avoir pas\nl’air de s’en aller'],
  ['truite', 'Une ombre remonte\nle courant sans se presser.\nL’eau fait le travail'],
  ['ant', 'Une miette énorme\ntraverse tout le jardin\nsur quarante pattes'],
  ['bee', 'De fleur en fleur, elle\nraconte à la suivante\nce qu’a dit l’autre'],
  ['libel', 'La libellule\ns’arrête au milieu de l’air\ncomme sur un clou'],
  ['escargot', 'Il a mis la nuit\nà traverser une feuille.\nQuel beau voyage'],
  ['belledenuit', 'Quand tout se ferme,\nune fleur attend le noir\npour dire bonsoir'],
  ['bouleau', 'Le bouleau s’écaille.\nUne page après l’autre,\nil écrit l’hiver'],
  ['cerisier&spring', 'Le cerisier neige.\nPersonne n’a froid dessous,\npas même le vent'],
  ['saule', 'Le saule se penche.\nDepuis cent ans la rivière\nlui parle à l’oreille'],
  ['cocotier', 'Il s’incline un peu\nvers la mer, le cocotier.\nUne noix écoute'],
  ['cascade', 'L’eau tombe et tombe.\nAu pied, elle se relève\net part en chantant'],
  ['source', 'Ici, presque rien :\nun filet entre deux pierres.\nLa mer y commence'],
  ['lac', 'Le ciel est tombé\nau milieu de la forêt.\nDes poissons y nagent'],
  ['souche', 'Un arbre est couché.\nSur son dos, d’autres plus jeunes\napprennent debout']
];
const _hk = {};
function hkIci() {
  const s = {},
    c = (confortDeVue.fol && confortDeVue.fol.p) || faceAuCiel,
    r = clamp((positionDeVue.d - 10.4) * 0.045, 0.09, 0.34),
    co = Math.cos(r);
  s[Planete.paysDuSousSol(c)] = 1;
  const f = confortDeVue.fol && confortDeVue.fol.k;
  if (f) s[f] = 6;
  if (positionDeVue.d < 21) for (const o of contemplation.inventaire()) if (o.p && o.p.dot(c) > co && !s[o.k]) s[o.k] = 2.5;
  return s;
}
/* un poème d'ici, ou rien */
function hkPlace() {
  if (sousLaTerre.on || plongee.on || dansLesNuages.on || heureBleue.on) return 0;
  const s = hkIci(),
    C = contemplation.C,
    L = [],
    W = [];
  let n = 0;
  for (const h of HKU) {
    if (contemplation.lastPoems.includes(h[1])) continue;
    const [k, q] = h[0].split('&'),
      v = s[k] || (C[k] ? 1.5 : 0);
    if (!v || (q && !C[q])) continue;
    const w = v * (q ? 1.6 : 1);
    L.push(h[1]);
    W.push(w);
    n += w;
  }
  if (!n) return 0;
  let x = Math.random() * n;
  for (let i = 0; i < L.length; i++)
    if ((x -= W[i]) <= 0) {
      _hk.n = (_hk.n || 0) + 1;
      contemplation.poem(L[i]);
      return 1;
    }
  return 0;
}
