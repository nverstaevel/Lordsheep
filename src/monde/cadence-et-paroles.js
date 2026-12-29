/* la cadence : sur un appareil lent, une région sur deux avance à chaque image, d'un pas deux fois plus grand */
class Cadence {
  t = 0;
  n = 0;
  r = [];
  H = [];
  W = null;
  L = null;

  vivre(dt) {
    if ((this.t -= dt) <= 0 || this.W !== contemplation.walkers) {
      this.t = 0.4;
      this.W = contemplation.walkers;
      this.H = [];
      for (const L of new Set(contemplation.walkers.filter(e => e.kind === 'deer').map(e => e.hc))) {
        const m = contemplation.walkers.filter(e => e.kind === 'deer' && e.hc === L).sort((a, b) => a.id - b.id);
        this.H.push([m, m[0]]);
      }
      for (const hd of betes.herds)
        if (hd.lead) this.H.push([[hd.lead, ...betes.flock.filter(s => s.hd === hd && s !== hd.lead)], hd.lead]);
    }
    for (const [m, a] of this.H) betesDesPays.suivreLeTroupeau(m, a, dt);
    this.n++;
    this.L = this.L || [
      z3Boars,
      z3Wps,
      z3Otters,
      z3Lizards,
      z3Voles,
      z3Ground,
      vieDesOrages,
      fl3Sim,
      z5Duel,
      z5Sim,
      z8Sim,
      z9Sim,
      journeeDesAbeilles,
      vieDeLaVegetation,
      journeeDesSuricates,
      pgSim,
      vieDeLaRive,
      vieDesRuisseaux,
      vieDeLaGoutte,
      vieDesGensDeLEtang,
      vieDuCercleDeVie,
      vieDesAlliances,
      journeeDuRecif,
      vieDeLOcean,
      vieDeLaLagune,
      vieDesMigrations,
      vieDesBetesDeNuit,
      vieDuJardin,
      vieDesPlaces,
      vieDesPetitesFamilles,
      vieDeLHiver,
      vieDuPrintemps,
      vieDeLEte,
      vieDeLAutomne,
      vieDeLaSavane,
      vieDuBush,
      vieDeLaJungle,
      ...REGISTRE.map(g => g.sim)
    ];
    if (!this.lx) {
      this.lx = [];
      for (const g of REGISTRE) if (g.lieu) this.lx[this.L.indexOf(g.sim)] = g.lieu;
    }
    if (Systeme.occupe > 0) Systeme.occupe--;
    const lent = performances.demi && dt < 0.034;
    for (let i = 0; i < this.L.length; i++) {
      const d = dt + (this.r[i] || 0);
      if (lent && (this.n + i) & 1) {
        this.r[i] = d;
        continue;
      }
      if (this.lx[i] && d < 0.19 && (this.n + i) & 3) {
        const c = this.lx[i]();
        if (c && c.dot(contemplation.vc) < 0.55) {
          this.r[i] = d;
          continue;
        }
      }
      this.r[i] = 0;
      Secours.tenter(this.L[i], this.L[i], d);
    }
    petitsRiens.vivre(dt);
    cxGarde(1);
    collisions.propager(dt);
    cxGarde(0);
    /* corbeaux : bain dans les flaques */
    for (const k of corbeaux) {
      const c = k.cz;
      if (!c || Horloge.faitNuit(k.p) || !['forage', 'roost'].includes(c.job) || Math.random() > dt * 0.03) continue;
      const pd = Sphere.plusProcheParmi(
        betesDesPays.puds.filter(p => p.t < p.life * 0.6 && !Planete.pleut(p.p)),
        k.p,
        0.35
      );
      if (pd) {
        c.job = 'bath';
        c.on = 0;
        c.pd = pd;
        c.spot = Sphere.decaler(pd.p, rnd(0, 0.004), rnd(0, TAU), new V3());
        c.t = rnd(8, 14);
      }
    }
  }
}
const cadence = new Cadence();

/* haïkus : trois lignes, une respiration */
HAIKUS.push(
  ['*', 'Sur la planète ronde\nchaque chose à sa place —\nmême le silence'],
  ['*', 'Un souffle passe\nl’herbe s’incline, se relève\nrien n’est arrivé'],
  ['*', 'Petit monde bleu\nqui tourne sans y penser —\nmoi, je le regarde'],
  ['spring', 'Bourgeon qui hésite —\nle vent du matin lui dit\n« vas-y, c’est le moment »'],
  ['spring', 'Pluie de printemps\nles agneaux secouent la tête\npuis broutent encore'],
  ['spring', 'Pétales au vent\nils ne savent pas où ils vont\net c’est bien ainsi'],
  ['summer', 'Midi de l’été\nmême l’ombre de l’arbre\nfait la sieste'],
  ['summer', 'Chaleur sur les pierres —\nle lézard et le soleil\nse regardent'],
  ['summer', 'Soir d’été\nles grillons accordent\nla nuit qui vient'],
  ['autumn', 'Vent d’automne\nune feuille rousse s’envole —\nle bois la regarde partir'],
  ['autumn', 'Les glands tombent\nla laie lève le groin\nmerci, le chêne'],
  ['autumn', 'Brume d’octobre\nla forêt range ses couleurs\npour l’an prochain'],
  ['winter', 'Neige sur la neige\nle renard pose ses pas\ndans ses propres pas'],
  ['winter', 'Matin de givre\nle souffle du troupeau\nmonte en petits nuages'],
  ['winter', 'Nuit d’hiver\nles étoiles plus proches\nse réchauffent ensemble'],
  ['nuit', 'Lune ronde\nla chouette tourne la tête —\nla nuit tourne aussi'],
  ['nuit', 'Dans le noir\nun hululement doux\nla forêt respire'],
  ['aube', 'Première lueur\nle coq n’existe pas ici —\nle merle s’en charge'],
  ['crep', 'Crépuscule\nles mulots sortent\nles ombres s’allongent'],
  ['sea', 'Vagues sur le sable\nla mer écrit, efface,\nrecommence'],
  ['sea', 'Au large\nune baleine soupire —\nl’océan l’écoute'],
  ['desert', 'Dunes immobiles\nmême le vent marche ici\nà pas de dromadaire'],
  ['mountain', 'Sur la montagne\nles nuages s’accrochent\nle temps de souffler'],
  ['forest', 'Sous les grands arbres\nun pic vert frappe trois fois —\nquelqu’un ouvre ?'],
  ['rain', 'Averse soudaine\nles corbeaux se secouent\nles flaques sourient'],
  ['rain', 'Gouttes sur la mer\nmille petits cercles\nqui ne se gênent pas'],
  ['snow', 'Flocons lents\nils hésitent avant de\nse poser sur l’herbe'],
  ['wind', 'Le vent se lève\nl’herbe court sans bouger\nles nuages filent'],
  ['wind', 'Rafale —\nles arbres disent oui\ntous en même temps'],
  ['wind', 'Le vent ne se voit pas\nmais regarde les nuages :\nils lui obéissent'],
  ['wind', 'Un coup de vent\nemporte les pétales\net le bruit du monde'],
  ['gust', 'Une rafale passe\nles moutons ferment les yeux\npuis broutent encore'],
  ['gust', 'Souffle soudain\nla chouette gonfle ses plumes\net reste digne'],
  ['orageStart', 'Le ciel s’assombrit\nles cerfs lèvent la tête —\nl’orage arrive'],
  ['orage', 'Éclair, puis silence\non compte un, deux, trois —\nle tonnerre roule'],
  ['orage', 'L’orage gronde\nles moutons se serrent\nle ciel se vide'],
  ['thunder', 'Un éclair blanc\npendant un instant le monde\nretient son souffle'],
  ['thunder', 'Le tonnerre roule\nsur les collines lointaines —\nla pluie suit'],
  ['orageEnd', 'L’orage s’éloigne\nl’herbe mouillée brille —\nun merle reprend'],
  ['blizzardStart', 'Le blizzard se lève\nles traces s’effacent\nl’une après l’autre'],
  ['blizzard', 'Tempête de neige\nles bêtes sous les sapins\nattendent, patientes'],
  ['blizzard', 'Tout est blanc\nle ciel et la terre\nont la même couleur'],
  ['blizzardEnd', 'Le blizzard s’apaise\nun cerf sort du bois\nla neige est neuve'],
  ['sableStart', 'Le désert se lève\nun mur ocre avance —\nles dromadaires s’agenouillent'],
  ['sable', 'Tempête de sable\nle dromadaire ferme les yeux\nil a vu pire'],
  ['sable', 'Grains qui sifflent\nle lézard sous sa pierre\nattend que ça passe'],
  ['sableEnd', 'Le sable retombe\nles dunes ont changé de place —\npersonne ne s’en plaint'],
  ['tourbillonStart', 'Un tourbillon danse\nil ramasse la poussière\net la fait tourner'],
  ['tourbillon', 'Petite tornade\nles feuilles montent en spirale\npuis redescendent'],
  ['tourbillonEnd', 'Le tourbillon s’éteint\nles feuilles retombent\nun peu plus loin'],
  ['owl', 'Yeux ronds dans le noir\nla chouette ne dit rien —\nelle écoute tout'],
  ['eagle', 'Très haut, un aigle\nses ailes ne bougent pas\nle ciel le porte'],
  ['eaglefish', 'Un éclat d’argent\nl’aigle remonte —\nla rivière compte ses poissons'],
  ['vole', 'Petit mulot\ndressé sur ses pattes —\nle monde est si grand'],
  ['foxmouse', 'Le renard écoute\nla neige parle tout bas\nhop ! il plonge'],
  ['deer', 'Les cerfs au matin\nla rosée sur leurs dos\nbrille un instant'],
  ['sheep', 'Le troupeau broute\nchaque brin d’herbe\nest une petite fête'],
  ['camel', 'Dromadaire lent\nil porte sa bosse\ncomme un souvenir'],
  ['whale', 'Souffle de baleine\nun nuage sort de la mer\npuis s’en va'],
  ['aurora', 'Aurore du sud\nle ciel danse en silence\nles manchots regardent']
);
