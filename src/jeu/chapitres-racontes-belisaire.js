/* ---------- v27 : les chapitres racontés par Bélisaire ---------- */
const P = f => () => {
  try {
    const v = f();
    return (v && v.p) || v || colonies[0].p;
  } catch (e) {
    return colonies[0].p;
  }
};
const seaNear = () =>
  (cine && cine.sea) || (cine && (cine.sea = nearSpot(colonies[0].p, 0.3, q => Planete.altitude(q) < -0.03))) || colonies[0].p;
const pigOf = t => cochons.find(pg => pg.t === t);
const VIL = (r = 15, tilt = 0.7, orb = 0.15) => ({ tg: () => colonies[0].p, r, tilt, orb });
const STORY = {
  troupeau: {
    ico: ['grass', 'sheep', 'heart'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: 'Il était une fois six moutons perdus sur une planète <b>beaucoup trop grande</b> pour eux.',
        shot: VIL(30, 0.2, 0.1)
      },
      {
        d: 7,
        th: 'calm',
        txt: 'Ils ne savaient rien. Pas même brouter correctement : ils mâchonnaient surtout des cailloux.',
        shot: { tg: P(() => cineSheep()), follow: 1, r: 13.4, tilt: 0.62, orb: 0.12 },
        at: [
          [
            2.2,
            () => {
              const s = cineSheep();
              if (s) onomatopee('CRONCH ?', s.p, '#ffffff', 1);
            }
          ]
        ]
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Moi, c'est <b>Bélisaire</b>, le doyen. Je vous dirai qui bénir. Le reste, c'est votre affaire de dieu.",
        shot: VIL(15, 0.7, 0.2)
      }
    ],
    beats: [
      {
        w: d => T > 25 && !d.gz,
        t: "Regardez ceux qui broutent, là, dans l'herbe : un coup de <b>Bénir</b>, et ils comprendront que c'est bien."
      },
      { w: d => d.gz >= 1, t: "Vous voyez ? Ils retiennent. Encore quatre fois, qu'ils n'aient plus le moindre doute." },
      {
        w: () => Horloge.faitNuit(colonies[0].p),
        t: 'La nuit tombe : les moutons rassasiés rentrent… et font des agneaux. Ne me demandez pas comment.'
      },
      { w: d => d.gz >= 5, t: "Ils broutent comme des chefs. Reste à grossir le troupeau : 14, c'est un vrai village." }
    ],
    epi: "Et c'est ainsi que Prés-Salés devint un village : non parce qu'on le lui avait ordonné, mais parce qu'on avait applaudi au bon moment."
  },
  feu1: {
    ico: ['fire', 'wheat', 'hay'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "L'herbe ne suffisait plus. Il fallait du <b>blé</b>. Personne n'en avait jamais vu.",
        shot: VIL(28, 0.25, 0.1)
      },
      {
        d: 7,
        th: 'calm',
        txt: 'Le blé, dit la légende, pousse sur la cendre. Et la cendre… vient du <b>feu</b>.',
        shot: {
          tg: P(() => Sphere.plusProche(arbres, colonies[0].p, 0.5, t => t.amt >= 1 && t.p.dot(colonies[0].p) < Math.cos(0.16))),
          r: 13,
          tilt: 0.6,
          orb: 0.14
        },
        at: [[2.4, () => onomatopee('HUM…', colonies[0].p, '#ffffff', 1)]]
      },
      {
        d: 7.5,
        th: 'danger',
        txt: "Un dieu qui met le feu à une forêt, ça s'est déjà vu. Un dieu qui sait <b>s'arrêter</b>, beaucoup moins.",
        shot: VIL(16, 0.7, 0.18)
      }
    ],
    beats: [
      {
        w: () => (compteurs.fires || 0) >= 1,
        t: "Ça brûle ! Les moutons fuient, c'est normal. Attendez que la cendre refroidisse : le blé sauvage viendra."
      },
      {
        w: () => herbes.some(g => g.wheat),
        t: "Des touffes dorées ! <b>Bénissez</b> ceux qui les broutent : ils comprendront qu'on peut les semer."
      },
      {
        w: () => colonies[0].tech.has('agri'),
        t: "L'Agriculture ! Maintenant il faut semer, attendre, faucher. Bénissez ceux qui travaillent au champ."
      },
      {
        w: () => (compteurs.fires || 0) >= 4,
        t: 'Doucement avec la foudre… chaque incendie abîme la forêt. Regardez la jauge du Feu, en haut.'
      }
    ],
    epi: "Et c'est ainsi que naquit le premier champ de Prés-Salés, sur les cendres d'un bosquet qu'on remercie encore."
  },
  hiver: {
    ico: ['hay', 's3', 'log'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: 'Les feuilles tombaient. Bientôt la neige. Et la neige, ça ne se <b>broute pas</b>.',
        shot: VIL(28, 0.25, 0.1)
      },
      {
        d: 7,
        th: 'calm',
        txt: 'Heureusement, Prés-Salés avait son champ. Encore fallait-il le moissonner à temps.',
        shot: { tg: P(() => colonies[0].field), r: 13, tilt: 0.6, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'sad',
        txt: "Du foin pour manger, du bois pour chauffer la bergerie. Ce qu'on ne récolte pas en automne… on le regrette en hiver.",
        shot: VIL(15, 0.7, 0.2)
      }
    ],
    beats: [
      { w: () => ecosysteme.si === 3, t: "L'hiver est là. L'herbe dort, le champ aussi. On vit sur les réserves, maintenant." },
      {
        w: () => ecosysteme.si === 3 && colonies[0].res.foin < 4,
        t: "Le foin s'épuise ! S'il reste du blé au champ, bénissez les faucheurs."
      },
      { w: () => colonies[0].pop >= 16, t: "Beaucoup d'agneaux… c'est mignon, mais chacun mange. Attention aux réserves." },
      { w: () => T >= 4 * SEASON - 60, t: "Plus qu'une minute ! Je sens déjà le printemps… ou c'est le foin moisi." }
    ],
    epi: "Et c'est ainsi que Prés-Salés vit fondre la neige : le ventre un peu creux, mais les granges en ordre."
  },
  gue: {
    ico: ['swim', 'sheep', 'heart'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "Sur l'autre rive brillait une île couverte de <b>trèfles dorés</b>.",
        shot: { tg: P(() => SCEN.gue.I), r: 15, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7,
        th: 'calm',
        txt: "Mais un mouton, ça flotte comme un caillou. Enfin, c'est ce qu'ils croyaient.",
        shot: { tg: P(() => cineSheep()), follow: 1, r: 13.4, tilt: 0.6, orb: 0.1 }
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Apprendre à nager, c'est d'abord se mouiller. Et parfois boire la tasse. Soyez là quand ils coulent.",
        shot: VIL(17, 0.65, 0.2)
      }
    ],
    beats: [
      { w: () => (deaths.noyade || 0) >= 1, t: "Glou… Un de moins. Au Ralenti, bénissez-les <b>pendant</b> qu'ils nagent, pas après !" },
      { w: d => d.reached && d.reached.size >= 1, t: "Un premier sur l'île ! Les autres l'ont vu : ils vont l'imiter." },
      { w: d => d.reached && d.reached.size >= 3, t: "Encore un, et c'est gagné !" }
    ],
    epi: "Et c'est ainsi que les moutons de Prés-Salés apprirent à nager. Ils le racontent encore, en exagérant la taille des vagues."
  },
  pluie: {
    ico: ['sun', 'storm', 'grass'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "Cet été-là, le soleil tapait si fort que l'herbe <b>craquait</b> sous les sabots.",
        shot: VIL(26, 0.3, 0.1)
      },
      {
        d: 7,
        th: 'calm',
        txt: "Là-bas, sur la mer, l'eau attendait. Il suffisait de la faire monter au ciel… et de la ramener.",
        shot: { tg: seaNear, r: 15, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'danger',
        txt: "Mais l'eau que l'on arrache à la mer, il faut bien qu'elle <b>retombe</b> quelque part.",
        shot: VIL(18, 0.6, 0.18)
      }
    ],
    beats: [
      { w: d => d.got >= 1, t: "Plic, ploc ! L'herbe reverdit déjà." },
      { w: () => NAT.eau >= 0.45, t: 'La jauge Eau grimpe ! Laissez la mer souffler un peu, ou crevez plutôt les nuages qui passent.' },
      { w: () => NAT.eau >= 0.8, t: "Trop d'eau ! Encore un nuage forcé et c'est le <b>déluge</b> !" },
      { w: d => d.got >= 4, t: 'Une dernière pluie !' }
    ],
    epi: "Et c'est ainsi que l'été fut sauvé, et que les moutons apprirent que la pluie fait le tour du monde avant de tomber."
  },
  cochons: {
    ico: ['pig', 'coins', 'hut'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: 'Un matin, trois petits cochons à casquette arrivèrent avec des paniers de <b>pommes</b>.',
        shot: { tg: P(() => petitsCochons.camp), r: 15, tilt: 0.5, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'calm',
        txt: 'Paillette bâtissait en paille, Copeau en bois, Mortier en brique. Tous manquaient de matériaux.',
        shot: { tg: P(() => pigOf('paille')), follow: 1, r: 13, tilt: 0.6, orb: 0.1 },
        at: [
          [
            2,
            () => {
              const pg = pigOf('paille');
              if (pg) onomatopee('GROIN !', pg.p, '#f6b3c1', 1);
            }
          ]
        ]
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Les moutons avaient du foin et du bois. Les cochons avaient des pommes. Il ne manquait qu'une idée : <b>échanger</b>.",
        shot: VIL(16, 0.65, 0.18)
      }
    ],
    beats: [
      { w: () => (colonies[0].pigTrades || 0) >= 1, t: "Un échange ! Bénissez les moutons au marché : ils en prendront l'habitude." },
      {
        w: () => colonies[0].tech.has('commerce'),
        t: "Le Commerce ! Aidez maintenant les cochons à finir leurs maisons : bénir une maison l'aide à se bâtir."
      },
      { w: () => housesUp() >= 3 && !colonies[0].tech.has('commerce'), t: 'Trois maisons debout. Reste le Commerce !' }
    ],
    epi: "Et c'est ainsi que Prés-Salés découvrit le commerce, et que trois petits cochons eurent un toit. Les loups, eux, prenaient des notes."
  },
  grandloup: {
    ico: ['wolf', 'hut', 'pig'],
    open: [
      {
        d: 6.5,
        th: 'danger',
        title: 1,
        txt: 'Dans la Combe, la meute avait flairé une odeur nouvelle : celle du <b>cochon</b>.',
        shot: { tg: P(() => tanieres[0]), r: 15, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'danger',
        txt: "« Je vais souffler, souffler, et ta maison s'envolera ! » répétait le plus grand, qui s'entraînait depuis des semaines.",
        shot: { tg: P(() => cineWolf()), follow: 1, r: 13.6, tilt: 0.6, orb: -0.1 },
        at: [
          [
            2.4,
            () => {
              const w = cineWolf();
              if (w) onomatopee('FFFFOUH !', w.p, '#ff8a6a', 1.2);
            }
          ]
        ]
      },
      {
        d: 7,
        th: 'danger',
        txt: 'La paille ne tiendrait pas longtemps. Le bois, un peu plus. La brique… on verrait bien.',
        shot: { tg: P(() => petitsCochons.camp), r: 14, tilt: 0.6, orb: 0.16 }
      }
    ],
    beats: [
      { w: () => housesUp() < 3, t: "Une maison s'est envolée ! Le cochon court se réfugier chez son frère." },
      {
        w: () => tanieres[0] && tanieres[0].know.has('enfonce'),
        t: "Les loups ont appris à enfoncer le bois à trois ! Foudroyez-les avant qu'ils se regroupent."
      },
      { w: () => T >= 150, t: 'La moitié du chemin ! Tenez bon.' },
      { w: () => cochons.some(pg => !pg.alive), t: 'Un cochon de moins… Protégez les autres !' }
    ],
    epi: "Et c'est ainsi que le Grand Méchant Loup souffla, souffla… et repartit le ventre vide, avec un gros mal de tête."
  },
  meregrand: {
    ico: ['wolf', 'shield', 'pig'],
    open: [
      {
        d: 6.5,
        th: 'danger',
        title: 1,
        txt: 'Les vieux loups de la Combe connaissaient tous les tours. Mais ils en gardaient <b>un pour la fin</b>.',
        shot: { tg: P(() => tanieres[0]), r: 15, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7,
        th: 'danger',
        txt: "Un châle, un bonnet, une voix chevrotante : « C'est <b>Mère-Grand</b>, mon petit ! »",
        shot: { tg: P(() => cineWolf()), follow: 1, r: 13.4, tilt: 0.6, orb: -0.1 },
        at: [
          [
            2.2,
            () => {
              const w = cineWolf();
              if (w) onomatopee('HÉ HÉ HÉ…', w.p, '#c9a0dc', 1.2);
            }
          ]
        ]
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Mortier se méfiait. Deux fois. Mais personne ne se méfie éternellement… sauf si on l'y aide.",
        shot: { tg: P(() => pigOf('brique').house), r: 13.5, tilt: 0.6, orb: 0.14 }
      }
    ],
    beats: [
      {
        w: () => loups.some(w => !w.gone && w.disg > 0),
        t: 'Là ! Cette « Mère-Grand » a des oreilles bien poilues. Un coup de <b>foudre</b>, et le bonnet tombe !'
      },
      {
        w: () => {
          const m = pigOf('brique');
          return m && m.alive && (m.house.knocks || 0) >= 2;
        },
        t: "Mortier hésite… <b>Bénissez</b>-le vite, qu'il reprenne courage !"
      },
      { w: () => (colonies[0].disgK || 0) >= 1, t: 'Démasqué ! Encore un, et le troupeau apprendra la Méfiance.' }
    ],
    epi: "Et c'est ainsi que Prés-Salés apprit la Méfiance. Depuis, on demande à toutes les grand-mères de montrer leurs dents. Ça crée des malaises."
  },
  nuit: {
    ico: ['wolf', 'shield', 'sun'],
    open: [
      {
        d: 6.5,
        th: 'danger',
        title: 1,
        txt: 'Les éclaireurs revinrent en courant : la <b>horde</b> se rassemblait dans la forêt.',
        shot: { tg: P(() => tanieres[0]), r: 16, tilt: 0.5, orb: 0.12 }
      },
      {
        d: 7,
        th: 'danger',
        txt: "Il restait quatre minutes avant la nuit la plus longue de l'histoire de Prés-Salés.",
        shot: VIL(20, 0.55, 0.16)
      },
      {
        d: 7.5,
        th: 'danger',
        txt: 'Bénissez ceux qui chargent, ceux qui montent la garde. Et priez pour que la palissade tienne.',
        shot: { tg: P(() => cineSheep()), follow: 1, r: 13.4, tilt: 0.62, orb: 0.12 }
      }
    ],
    beats: [
      { w: d => T >= 180 && !d.hit, t: "Plus qu'une minute ! Tout le monde à son poste !" },
      { w: d => d.hit, t: 'LES VOILÀ ! Foudroyez ceux qui rongent la palissade !' },
      { w: d => d.hit && !colonies[0].bld.palissade, t: 'La palissade est tombée ! Bénissez les béliers qui chargent !' },
      { w: () => T >= 360, t: "L'aube approche… tenez encore !" }
    ],
    epi: "Et c'est ainsi que Prés-Salés vit se lever le soleil. La horde, elle, cherche encore ses dents."
  },
  chien: {
    ico: ['wolf', 'heart', 'sheep'],
    open: [
      {
        d: 6.5,
        th: 'danger',
        title: 1,
        txt: 'Chaque soir, les loups de la Combe rôdaient autour du troupeau.',
        shot: { tg: P(() => tanieres[0]), r: 15, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Mais tous les loups ne sont pas méchants. Certains ont juste… faim. Et envie qu'on les aime un peu.",
        shot: { tg: P(() => cineWolf()), follow: 1, r: 13.6, tilt: 0.6, orb: 0.1 }
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Un loup calme qu'on bénit apprend la confiance. Un loup qu'on bénit en pleine chasse apprend… <b>la chasse</b>.",
        shot: VIL(16, 0.65, 0.18)
      }
    ],
    beats: [
      { w: () => compteurs.dogs >= 1, t: 'Un chien de berger ! Bénissez-le de temps en temps, sinon le Grand Loup le rappellera.' },
      { w: () => (deaths.loup || 0) >= 2, t: 'Ils ont dévoré un mouton… Ne bénissez jamais un loup qui chasse !' },
      { w: () => Horloge.faitNuit(colonies[0].p), t: 'La nuit, le Grand Loup appelle ses enfants. Gardez vos chiens près de vous.' }
    ],
    epi: "Et c'est ainsi que les loups de la Combe devinrent des chiens. Ils aboient encore un peu « aou », par habitude."
  },
  deluge: {
    ico: ['storm', 'swim', 'hut'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "Depuis des années, les dieux arrachaient de l'eau à la mer pour arroser leurs prés.",
        shot: { tg: seaNear, r: 18, tilt: 0.45, orb: 0.12 }
      },
      {
        d: 7,
        th: 'danger',
        txt: 'Le ciel avait tout gardé. Il était plein. Gonflé. <b>Prêt à craquer</b>.',
        shot: VIL(26, 0.3, 0.12),
        at: [[1.8, () => onomatopee('GRRROOOM…', colonies[0].p, '#8e99ad', 1.3)]]
      },
      {
        d: 7.5,
        th: 'danger',
        txt: "Quand la crue montera, bénissez l'eau, encore et encore. Et regardez le ciel : il ne se vide jamais d'un coup.",
        shot: VIL(16, 0.65, 0.18)
      }
    ],
    beats: [
      { w: () => !!flood, t: "Le déluge ! <b>Bénissez</b> l'eau au cœur de la crue, plusieurs fois !" },
      { w: () => flood && flood.ph === 'down', t: 'Elle reflue ! Mais le ciel gronde encore…' },
      { w: d => d.hit >= 2, t: 'Seconde vague ! Encore un effort !' },
      { w: () => !!colonies[0].razed, t: "Le village est rasé… mais tant qu'il reste des moutons, rien n'est perdu." }
    ],
    epi: "Et c'est ainsi que les eaux redescendirent. Depuis, à Prés-Salés, on regarde les nuages d'un autre œil."
  },
  barrage: {
    ico: ['axe', 'swim', 'grass'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "Un matin, l'eau de la rivière se mit à clapoter d'une drôle de façon : des <b>castors</b> étaient arrivés.",
        shot: { tg: P(() => lesBarrages.site), r: 15, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7,
        th: 'calm',
        txt: 'Ils rongeaient, portaient, empilaient. Ils voulaient un <b>barrage</b>, et derrière lui un étang.',
        shot: { tg: P(() => castors[0]), follow: 1, r: 13, tilt: 0.6, orb: 0.1 }
      },
      {
        d: 6.5,
        th: 'calm',
        txt: "Les moutons de Prés-Salés regardaient leurs arbres tomber un à un, et ne savaient pas s'il fallait s'en réjouir.",
        shot: VIL(16, 0.65, 0.18)
      }
    ],
    beats: [
      { w: () => lesBarrages.prog > 0.3, t: 'Le barrage monte ! Bénissez encore les castors : ils travaillent deux fois plus vite.' },
      {
        w: d => (compteurs.beavCut || 0) - d.cut0 >= 4,
        t: "Ils rongent beaucoup d'arbres… Bénir un arbre le fait fleurir, et les castors l'épargnent."
      },
      { w: () => lesBarrages.prog > 0.75, t: 'Presque fini ! Surtout, pas de foudre sur le barrage.' }
    ],
    epi: "Et c'est ainsi que naquit l'étang de Prés-Salés. L'herbe y poussa si grasse que les moutons pardonnèrent les arbres. Presque tous."
  },
  corbeaux: {
    ico: ['wheat', 't_hay', 'shield'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: 'Prés-Salés avait semé son premier <b>champ</b>. Les épis levaient, dorés, prometteurs.',
        shot: { tg: P(() => colonies[0].field), r: 14, tilt: 0.55, orb: 0.12 }
      },
      {
        d: 7,
        th: 'calm',
        txt: 'Mais dans les arbres, des yeux noirs comptaient chaque grain. « Croâ », dirent les <b>corbeaux</b>.',
        shot: { tg: P(() => corbeaux[0]), follow: 1, r: 12, tilt: 0.6, orb: 0.1 }
      }
    ],
    beats: [
      {
        w: d => (compteurs.crowPeck || 0) - d.peck0 > 8,
        t: 'Ils pillent le champ ! Foudroyez-les pour les effrayer, ou bénissez un arbre proche : ses fruits les attireront ailleurs.'
      },
      { w: () => corbeaux.some(k => k.fed > 0), t: 'Un corbeau béni est rassasié : il sème des graines au lieu de piller.' },
      { w: () => colonies[0].tech.has('epouv'), t: "L'Épouvantail ! Il gardera le champ à votre place." },
      { w: d => (compteurs.fieldFoin || 0) - d.foin0 >= 15, t: 'La moitié de la récolte est rentrée. Tenez bon.' }
    ],
    epi: "Et c'est ainsi que les corbeaux de Prés-Salés apprirent à aimer les cerises, et les moutons à aimer les corbeaux. Enfin, de loin."
  },
  amants: {
    ico: ['heart', 'sheep', 'heart'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "C'était le printemps, et dans les prés, des <b>cœurs</b> flottaient au-dessus des moutons.",
        shot: VIL(15, 0.6, 0.14)
      },
      {
        d: 7,
        th: 'calm',
        txt: "Roméo, de Prés-Salés, n'avait d'yeux que pour Juliette, de Combe-Laineuse. Deux villages qui ne se parlaient pas.",
        shot: { tg: P(() => SCEN.amants.romeo), follow: 1, r: 12, tilt: 0.6, orb: 0.1 }
      },
      { d: 6.5, th: 'calm', txt: 'Seul un dieu pouvait les unir. Ou les séparer.', shot: VIL(18, 0.7, 0.2) }
    ],
    beats: [
      {
        w: d => (compteurs.blessBirth || 0) - d.bb0 >= 1,
        t: 'Un agneau béni ! Il hérite des bons traits de ses parents : regardez sa fiche.'
      },
      { w: d => (compteurs.unions || 0) - d.un0 >= 1, t: 'Roméo et Juliette sont unis ! Juliette rejoint Prés-Salés.' },
      { w: () => moutons.some(s => s.frus > 0), t: "Un amour interdit… Une seconde punition, et ils s'enfuiront ensemble." }
    ],
    epi: "Et c'est ainsi que les enfants de Roméo et Juliette nagèrent mieux que tous les autres. Les deux villages finirent par se parler. Surtout pour se disputer les agneaux."
  },
  doctrine: {
    ico: ['horns', 'grass', 'hammer'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: "Prés-Salés avait grandi. Il était temps de choisir ce qu'il <b>deviendrait</b>.",
        shot: VIL(26, 0.3, 0.1)
      },
      {
        d: 7,
        th: 'calm',
        txt: 'Des guerriers ? Des sages ? Des bâtisseurs ? Chaque bénédiction pousse un peu la balance.',
        shot: { tg: P(() => cineSheep()), follow: 1, r: 13.4, tilt: 0.62, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'calm',
        txt: 'Mais la planète regarde, elle aussi. Feu, eau, vie, colonie, sol : un dieu trop pressé <b>dérègle tout</b>.',
        shot: VIL(30, 0.2, 0.1)
      }
    ],
    beats: [
      { w: d => !!d.dT, t: 'Une doctrine ! Maintenant, tenez trois minutes… et surveillez les jauges de la Nature, en haut.' },
      { w: () => natMax() >= 0.6, t: "Une jauge s'emballe ! Lisez le présage : il dit quoi corriger." },
      { w: d => d.dT && T - d.dT >= 120, t: "Encore une minute d'équilibre !" }
    ],
    epi: "Et c'est ainsi que Prés-Salés trouva sa voie, sans perdre celle de la nature. Ce qui, pour des moutons, est déjà beaucoup."
  },
  rites: {
    ico: ['hut', 'heart', 'sheep'],
    open: [
      {
        d: 6.5,
        th: 'calm',
        title: 1,
        txt: 'À Prés-Salés et à Combe-Laineuse, on dansait beaucoup. <b>Trop.</b>',
        shot: VIL(18, 0.6, 0.12),
        at: [[2, () => onomatopee('TAM-TAM !', colonies[0].p, '#ffd23f', 1.1)]]
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "« Face au loup, errer au hasard. » « Quand j'ai faim, aller nager. » Plus personne ne savait pourquoi.",
        shot: { tg: P(() => cineSheep()), follow: 1, r: 13.4, tilt: 0.62, orb: 0.12 }
      },
      {
        d: 7.5,
        th: 'calm',
        txt: "Une superstition ne s'arrache pas d'un coup. Il faut de la patience… et garder la foi des fidèles.",
        shot: VIL(28, 0.25, 0.1)
      }
    ],
    beats: [
      { w: d => d.prog()[0] >= 1, t: 'Un rite abandonné ! Exaucez une prière pour regonfler la ferveur.' },
      { w: () => colonies.some(c => c.piety < 0.25), t: "La ferveur s'effondre ! Exaucez une prière, vite." }
    ],
    epi: "Et c'est ainsi que les moutons cessèrent de nager le ventre vide. Ils dansent encore, mais pour le plaisir."
  }
};
const TALE_KO = [
  'Bah. Même les dieux ratent leur premier essai. On recommence ?',
  "Ce n'est pas fini : c'est une page qu'on réécrit. Rejouez !",
  'Les moutons ne vous en veulent pas. Enfin, ceux qui restent.'
];
let taleQ = [],
  taleT = null;
function tale(t) {
  taleQ.push(t);
  if (!taleT) taleNext();
}
function taleNext() {
  const el = $('tale');
  clearTimeout(taleT);
  taleT = null;
  if (!taleQ.length) {
    el.classList.remove('on');
    return;
  }
  const t = taleQ.shift(),
    av = el.querySelector('.av');
  if (!av.firstChild) av.innerHTML = BELI;
  el.querySelector('p').innerHTML = t;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  announce('Bélisaire : ' + t.replace(/<[^>]+>/g, ''));
  taleT = setTimeout(taleNext, Math.max(7000, t.length * 70));
}
function taleClear() {
  taleQ = [];
  clearTimeout(taleT);
  taleT = null;
  $('tale').classList.remove('on');
}
$('tale').addEventListener('click', taleNext);
function storyBeats() {
  const st = STORY[scen.k];
  if (!st || !st.beats) return;
  scen.bt = scen.bt || [];
  st.beats.forEach((b, i) => {
    if (scen.bt[i]) return;
    let ok = false;
    try {
      ok = b.w(scen.d);
    } catch (e) {
      ok = false;
    }
    if (ok) {
      scen.bt[i] = 1;
      tale(b.t);
    }
  });
}
function playChapter(k) {
  if (STORY[k] && STORY[k].open) startChapCine(k);
  else startMode(k);
}
function startChapCine(k) {
  const d = SCEN[k],
    st = STORY[k];
  audioInit();
  taleClear();
  $('cineGate').hidden = true;
  $('intro').hidden = true;
  $('end').hidden = true;
  if (slowmo) setSlow(false);
  resetWorld();
  mode = 'cine';
  d.setup();
  scen = null;
  tutoS = null;
  setAllowed(null);
  colonies.forEach(c => {
    c.prayT = 1e9;
  });
  const c = colonies[0],
    tc = ((Math.atan2(c.p.z, c.p.x) / TAU) * DAY + DAY) % DAY;
  cine = {
    i: -1,
    t: 0,
    bt: 0,
    sunT: tc - 8,
    theme: 'calm',
    cp: camera.position.clone().normalize().multiplyScalar(60),
    cl: c.p.clone().multiplyScalar(R),
    up: c.p.clone(),
    orb0: 0,
    shown: 0,
    done: [],
    list: st.open,
    chap: k
  };
  colonies.forEach((cc, ci) => colonyTick(cc, ci, 0));
  $('cineTitle').innerHTML = `${d.ch ? `Chapitre ${d.ch}` : 'Bonus'}<small>${esc(d.n)}</small>`;
  $('cineTitle').classList.add('chap');
  $('cine').querySelector('.who').textContent = 'Bélisaire';
  $('cineSkip').textContent = 'Passer ▸▸';
  document.body.classList.add('cine');
  $('cine').hidden = false;
  $('cineTitle').classList.remove('on');
  $('cineDots').innerHTML = st.open.map(() => '<i></i>').join('');
  commence = true;
  enPause = false;
  choisi = null;
  setTool('look', true);
  setSpeed(1);
  applySnd();
  cineNext();
}
const CAMP = [
  'troupeau',
  'feu1',
  'hiver',
  'gue',
  'pluie',
  'cochons',
  'grandloup',
  'meregrand',
  'nuit',
  'chien',
  'deluge',
  'doctrine',
  'barrage',
  'corbeaux',
  'amants'
];
CAMP.forEach((k, i) => {
  SCEN[k].ch = i + 1;
});
const chLocked = k => {
  const i = CAMP.indexOf(k);
  return i > 0 && !bestStars[CAMP[i - 1]];
};
let bestStars = {};
function scenTick() {
  const d = scen.d;
  d.tick && d.tick();
  storyBeats();
  const [v, n] = d.prog();
  scen.v = v;
  scen.n = n;
  if (v >= n) scenEnd(true);
  else {
    const why = d.fail();
    if (why) scenEnd(false, why);
    else if (T >= d.time) scenEnd(false, 'Le temps est écoulé.');
  }
}
function renderObj() {
  if (!scen) return;
  const d = scen.d,
    [v, n] = d.prog(),
    left = d.time - T;
  const h = `<b>${esc(d.n)}</b><span class="ot${left < 30 ? ' late' : ''}">${scen.done ? 'Terminé' : fmtT(left)}</span>${esc(d.label(v, n))}<i class="op"><u style="width:${clamp(v / n, 0, 1) * 100}%"></u></i><small>${esc(d.star)}</small>`;
  const el = $('obj');
  if (el._h !== h) {
    el.innerHTML = h;
    el._h = h;
  }
}
function scenEnd(win, why) {
  scen.done = true;
  const k = scen.k,
    st = win ? scen.d.stars() : 0;
  setSpeed(0);
  renderObj();
  taleClear();
  {
    const S = STORY[k];
    $('endPic').innerHTML = S
      ? `<div class="vg${win ? '' : ' ko'}">${(win ? S.ico : ['sheep', 'wolf', 'storm']).map(i => `<span>${svg(i)}</span>`).join('')}</div><p class="epi">${BELI}<span><b>Bélisaire :</b> ${esc(win ? S.epi : pick(TALE_KO))}</span></p>`
      : '';
  }
  if (win && st > (bestStars[k] || 0)) {
    bestStars[k] = st;
    store.set('stars', bestStars);
    renderStars();
  }
  const h = $('endT');
  h.textContent = win ? 'VICTOIRE !' : 'ÉCHEC…';
  h.classList.toggle('ko', !win);
  $('endStars').innerHTML = '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i>';
  $('endStars').setAttribute('aria-label', `${st} étoile${st > 1 ? 's' : ''} sur 3`);
  $('endTxt').textContent = win ? `${scen.d.n} : réussi en ${fmtT(T - (scen.d.t0 || 0))}. ${scen.d.star}.` : `${scen.d.n} : ${why}`;
  const ci = CAMP.indexOf(k),
    nx = ci >= 0 ? CAMP[ci + 1] : null;
  $('endMoral').textContent = win ? scen.d.moral || '' : '';
  if (win && ci === CAMP.length - 1) $('endTxt').textContent += ' Vous avez terminé le Livre des Moutons ! Le bac à sable vous attend.';
  $('endBtns').innerHTML =
    `<button class="btn on" data-e="again">Rejouer</button>${win && nx ? `<button class="btn" data-e="next">Chapitre ${ci + 2} : ${esc(SCEN[nx].n)}</button>` : ''}<button class="btn" data-e="menu">Menu</button>`;
  $('endBtns').dataset.nx = nx || '';
  $('end').hidden = false;
  $('endBtns').querySelector('button').focus();
  sfx(win ? 'GLOIRE' : 'BOUH', true);
  announce(win ? `Victoire, ${st} étoiles sur 3.` : `Échec. ${why}`);
}
function brief(k) {
  const d = SCEN[k],
    h = $('endT');
  h.textContent = (d.ch ? `Chapitre ${d.ch} · ` : 'Bonus · ') + d.n;
  h.classList.remove('ko');
  $('endMoral').textContent = '';
  $('endPic').innerHTML = '';
  $('endStars').innerHTML = bestStars[k] ? '★'.repeat(bestStars[k]) + '<i>' + '★'.repeat(3 - bestStars[k]) + '</i>' : '';
  $('endTxt').textContent = d.brief + ' ' + d.star + '.';
  $('endBtns').innerHTML =
    `<button class="btn on" data-e="go">C'est parti !</button>${STORY[k] ? '<button class="btn" data-e="tale">Revoir l’histoire</button>' : ''}<button class="btn" data-e="menu">Menu</button>`;
  $('end').hidden = false;
  $('endBtns').querySelector('button').focus();
}
$('endBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-e]');
  if (!b) return;
  const a = b.dataset.e;
  if (a === 'go') {
    $('end').hidden = true;
    play();
  } else if (a === 'again') startMode(scen ? scen.k : CAMP[0]);
  else if (a === 'next') playChapter($('endBtns').dataset.nx);
  else if (a === 'tale') playChapter(scen ? scen.k : CAMP[0]);
  else if (a === 'menu') {
    $('end').hidden = true;
    openMenu();
  }
});

/* Tutoriel : Bélisaire, le doyen */
const BELI = `<svg viewBox="0 0 24 24" aria-hidden="true">${sheepHead(0, 1.5, 1)}<path d="M7.5 8c-4-2-6 3-2.5 5M16.5 8c4-2 6 3 2.5 5" fill="none" stroke="#c9a46b" stroke-width="2.4" stroke-linecap="round"/><path d="M10 21c1 2 3 2 4 0" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`;
const TUTO = [
  {
    t: "Bêêê ! Je suis <b>Bélisaire</b>, le doyen. Ici, personne ne vous obéit. Vous n'avez que <b>deux gestes</b> : <b>Bénir</b> ce qui vous plaît, <b>Punir</b> ce qui vous déplaît. Tout le reste vit sa vie.",
    next: 1
  },
  {
    t: 'Tournez la planète en glissant (ou avec les flèches), zoomez à la molette ou en pinçant.',
    on() {
      Object.assign(tutoS, { th0: positionDeVue.th, ph0: positionDeVue.ph, d0: positionDeVue.d });
    },
    ok: () =>
      Math.abs(positionDeVue.th - tutoS.th0) + Math.abs(positionDeVue.ph - tutoS.ph0) + Math.abs(positionDeVue.d - tutoS.d0) / 10 > 0.35,
    hint: 'Maintenez le clic sur la planète et déplacez la souris, ou appuyez sur les flèches.'
  },
  {
    t: "<b>Observer</b> (touche 1) : cliquez un mouton. Sa fiche dit ce qu'il fait, ce qu'il veut et ce qu'il croit.",
    ok: () => !!choisi && !choisi.wolf && !choisi.kind && !choisi.house && !choisi.dog,
    hint: "L'œil en bas est déjà choisi : cliquez directement sur un mouton."
  },
  {
    t: "Choisissez <b>Bénir</b> (touche 2) et <b>{hov}</b> : l'aperçu annonce ce qui arrivera. Quand il montre des moutons qui <b>broutent</b>, cliquez : ils brouteront plus souvent.",
    on() {
      const c = colonies[0];
      for (const s of moutons) s.hunger = Math.max(s.hunger, 0.75);
      for (let i = 0; i < 5; i++) {
        const q = Sphere.autourDe(c.p, 0.2, Planete.convientALHerbe, 20);
        if (q) teintesDeNuit.herbe(q, 1);
      }
      tutoS.gz0 = compteurs.grazeBless || 0;
      tutoS.ll0 = compteurs.lastLesson;
    },
    ok: () =>
      (compteurs.grazeBless || 0) > tutoS.gz0 ||
      (compteurs.lastLesson !== tutoS.ll0 && compteurs.lastLesson != null && compteurs.lastLesson % NA === 1),
    hint: "Visez un groupe de moutons dans l'herbe. L'aperçu doit dire « surtout : brouter ».",
    soft: 90
  },
  {
    t: "<b>Punir</b> (touche 3) fait regretter aux témoins ce qu'ils faisaient… et la foudre touche aussi la nature. {Hov} un bosquet <b>loin des moutons</b> : l'aperçu annonce « met le feu au bois ». Frappez !",
    on() {
      tutoS.f0 = compteurs.fires || 0;
      const c = colonies[0];
      if (!arbres.some(t => t.amt >= 1 && t.p.dot(c.p) > Math.cos(0.35) && t.p.dot(c.p) < Math.cos(0.16))) {
        const q0 = Sphere.decaler(c.p, 0.24, c.rot + 1.2, new V3());
        for (let i = 0; i < 4; i++) {
          const q = Sphere.autourDe(q0, 0.04, q => Planete.altitude(q) > 0.015, 20);
          if (q) addRes(arbres, MAXT, q, 2.5);
        }
      }
      const t = Sphere.plusProche(arbres, c.p, 0.35, t => t.amt >= 1 && t.p.dot(c.p) < Math.cos(0.16));
      if (t) Regard.viser(t.p);
    },
    ok: () => (compteurs.fires || 0) > tutoS.f0,
    hint: "Choisissez Punir et visez un arbre. Si l'aperçu affiche ☠, des moutons mourraient : visez à côté.",
    soft: 60
  },
  {
    t: "Le feu se propage ! Une bénédiction <b>éteint</b> les flammes. {Hov} le feu avec <b>Bénir</b> : l'aperçu dit « éteint le feu ».",
    on() {
      tutoS.e0 = compteurs.ext || 0;
      setTool('bless');
    },
    ok: () => (compteurs.ext || 0) > tutoS.e0 || !fires.some(f => f.fire > 0),
    hint: 'Visez les arbres en flammes. La cendre qui reste sera fertile : du blé sauvage y poussera.',
    soft: 45
  },
  {
    t: "Deux moutons s'aiment ♥. {Hov} le couple avec <b>Bénir</b> : l'aperçu promet un agneau béni, qui hérite des <b>qualités</b> de ses parents. (Les punir rendrait leur amour interdit… jusqu'à la fugue.)",
    on() {
      tutoS.l0 = compteurs.loveBless || 0;
      tutoLove();
      setTool('bless');
    },
    tick() {
      if (!moutons.some(s => s.love && !Animal.estMort(s) && !Animal.estMort(s.love))) tutoLove();
    },
    ok: () => (compteurs.loveBless || 0) > tutoS.l0,
    hint: "Les amoureux font des cœurs au-dessus du village. Visez l'un des deux.",
    soft: 60
  },
  {
    t: "Écoutez ! Le village vous <b>prie</b>. Exaucez-le avant la fin du compte à rebours : sa bulle et sa fiche donnent un indice, l'aperçu vous dit qui vous bénissez.",
    on() {
      tutoS.p0 = compteurs.prayOk;
      forcePrayer(colonies[0]);
    },
    ok: () => compteurs.prayOk > tutoS.p0,
    hint: "Lisez l'indice dans la fiche du village, à droite.",
    soft: 90,
    pray: 1
  },
  {
    t: "Un loup rôde, le ventre plein. Un loup <b>calme près du troupeau</b> peut changer de camp : bénissez-le trois ou quatre fois et il deviendra <b>chien de berger</b>. L'aperçu affiche « apprivoisable ♥ » au bon moment.",
    on() {
      tutoS.g0 = compteurs.dogs;
      tutoWolf();
      setTool('bless');
    },
    tick: tutoWolfTick,
    ok: () => compteurs.dogs > tutoS.g0,
    hint: "Si l'aperçu dit « il chasse », attendez : bénir un chasseur l'encourage à chasser !",
    soft: 120
  },
  {
    t: 'La planète cache des surprises : la foudre sur la mer ? Bénir la banquise ? Un nuage ? Chaque découverte rigolote débloque un <b>haut fait</b>. Ouvrez-les : menu ☰ → Hauts faits (touche K).',
    ok: () => !$('achP').hidden,
    hint: 'Le bouton ☰ en haut à droite de la barre, puis « Hauts faits ».',
    soft: 30,
    done() {
      setTimeout(() => {
        if (tutoS) toggleAch(false);
      }, 3000);
    }
  },
  {
    t: "Vous voilà dieu ! Vos gestes façonnent les croyances, les lignées et la nature : à vous d'en trouver l'équilibre. Le <b>Livre des Moutons</b> raconte quinze chapitres, le <b>bac à sable</b> est sans fin. Touche H pour l'aide.",
    end: 1
  }
];
function tutoLove() {
  const c = colonies[0];
  if (!c) return;
  const ad = moutons.filter(s => s.alive && !s.prophet && s.col === 0 && !s.love).sort((a, b) => (a.p.dot(c.p) < b.p.dot(c.p) ? 1 : -1));
  if (ad.length < 2) return;
  const [a, b] = ad;
  for (const s of [a, b]) {
    s.age = Math.max(s.age, 40);
    s.grow = 1;
    s.hunger = Math.min(s.hunger, 0.3);
    s.grief = 0;
  }
  b.p.copy(Sphere.decaler(a.p, 0.02, rnd(0, TAU), new V3()));
  pairUp(a, b);
  onomatopee('♥', a.p, '#ff5d8f', 1.2);
  Regard.viser(a.p);
}
function tutoWolf() {
  const c = colonies[0];
  if (!c) return;
  if (!tanieres.length) {
    let q = null;
    for (let k = 0; k < 24 && !q; k++) {
      const x = Sphere.decaler(c.p, 0.65, (k / 24) * TAU, new V3());
      if (Planete.estTerre(x)) q = x;
    }
    const d = mkDen(0, q || Sphere.decaler(c.p, 0.65, 0, new V3()));
    d.spawnT = 1e9;
    tanieres.push(d);
    buildDen(d);
  }
  if (!loups.some(w => !w.gone)) {
    const w = makeWolf(
      tanieres[0],
      Sphere.autourDe(c.p, 0.22, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.16), 40) || Sphere.decaler(c.p, 0.22, 1, new V3())
    );
    w.hunger = 0.1;
    w.name = 'Brume';
    onomatopee('AOU ?', w.p, '#cfd2d8', 1);
  }
}
function tutoWolfTick() {
  const c = colonies[0];
  if (!c) return;
  if (!loups.some(w => !w.gone) && !tutoS.ok && compteurs.dogs === tutoS.g0) tutoWolf();
  for (const w of loups) {
    w.hunger = Math.min(w.hunger, 0.15);
    if (w.p.dot(c.p) < Math.cos(0.32) && w.act !== 0) {
      w.act = 0;
      w.actT = 12;
      w.tg = Sphere.autourDe(c.p, 0.2, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.15), 20);
      w.done = false;
    }
  }
}
function forcePrayer(c) {
  const k = sated(c) < 0.7 ? 'faim' : 'res',
    pr = Object.assign({ k, v: 0, n: 1 }, PRAYERS[k].make(c));
  if (k === 'res') {
    pr.n = 6;
    pr.txt = `Il nous faut 6 ${pr.r} !`;
  }
  pr.dur = pr.left = 150;
  c.prayer = pr;
  [pr.v, pr.n] = PRAYERS[k].prog(c, pr);
  pr.lv = pr.v;
  ecrireAuJournal(`${c.name} prie : « ${pr.txt} »`, c);
  announce(`${c.name} prie : ${pr.txt}`);
  onomatopee('Ô GRAND BÉLIER !', c.p, '#ffffff', 1);
}
function tutoGo(i) {
  if (i >= TUTO.length) return endTuto();
  tutoS = Object.assign(tutoS || {}, { i, t: 0, ok: false, okT: 0, hint: false, soft: false, rp: 0 });
  foi = Math.max(foi, 90);
  const st = TUTO[i];
  st.on && st.on();
  renderTuto();
  announce(tutoTxt(st.t).replace(/<[^>]+>/g, ''));
}
const HOVT = () =>
  matchMedia('(hover: none)').matches
    ? ['posez le doigt dessus (glissez pour annuler)', 'Visez du doigt']
    : ['survolez sans cliquer', 'Survolez'];
const tutoTxt = t => t.replace(/\{hov\}/g, HOVT()[0]).replace(/\{Hov\}/g, HOVT()[1]);
function renderTuto() {
  const st = TUTO[tutoS.i],
    btn = (k, l, on) => `<button class="btn${on ? ' on' : ''}" data-tu="${k}">${l}</button>`;
  $('tuto').innerHTML =
    `<div class="who">${BELI}<div><b>Bélisaire</b><small>Tutoriel · étape ${tutoS.i + 1} sur ${TUTO.length}</small></div></div><p>${tutoTxt(st.t)}</p>${tutoS.ok ? '<p class="ok">✓ Réussi !</p>' : ''}${tutoS.hint && st.hint ? `<p class="hint">${st.hint}</p>` : ''}<div class="row">${st.end ? btn('scen', 'Le Livre', 1) + btn('sand', 'Bac à sable') : (st.hint && !tutoS.hint && !tutoS.ok ? btn('hint', 'Indice') : '') + (st.next || tutoS.soft ? btn('next', 'Suivant', 1) : '') + btn('skip', 'Passer le tutoriel')}</div>`;
}
function tutoUpdate(rdt) {
  if (!tutoS) return;
  const st = TUTO[tutoS.i];
  tutoS.t += rdt;
  if (st.tick && !tutoS.ok) st.tick();
  if (!tutoS.ok && st.ok && st.ok()) {
    tutoS.ok = true;
    st.done && st.done();
    renderTuto();
    onomatopee('BRAVO !', colonies[0].p, '#9be07a', 1.2);
    announce('Étape réussie !');
  }
  if (tutoS.ok && (tutoS.okT += rdt) > 1.8) return tutoGo(tutoS.i + 1);
  if (!tutoS.soft && st.soft && tutoS.t > st.soft) {
    tutoS.soft = true;
    renderTuto();
  }
  if (st.pray && !tutoS.ok && !colonies[0].prayer && (tutoS.rp += rdt) > 3) {
    tutoS.rp = 0;
    forcePrayer(colonies[0]);
  }
}
function endTuto() {
  tutoS = null;
  document.body.classList.remove('tuto');
  bestStars.tuto = 1;
  store.set('stars', bestStars);
}
$('tuto').addEventListener('click', e => {
  const b = e.target.closest('[data-tu]');
  if (!b || !tutoS) return;
  const a = b.dataset.tu;
  if (a === 'hint') {
    tutoS.hint = true;
    renderTuto();
  } else if (a === 'next') tutoGo(tutoS.i + 1);
  else if (a === 'skip') {
    endTuto();
    openMenu();
  } else if (a === 'scen') {
    endTuto();
    openMenu();
  } else if (a === 'sand') {
    endTuto();
    startMode('sandbox');
  }
});

/* Menu */
function play() {
  audioInit();
  setTimeout(applySnd, 50);
  bgFresh = false;
  $('intro').hidden = true;
  $('end').hidden = true;
  commence = true;
  enPause = false;
  setSpeed(speed || 1);
  uiTick();
}
function startMode(m, noPlay) {
  resetWorld();
  mode = m;
  $('end').hidden = true;
  if (m !== 'tuto') setColMin(true);
  if (m === 'sandbox') newWorld();
  else if (m === 'cozy') {
    mtBuild();
    newWorld({ cols: 0, dens: 0, sheep: 0 });
    contemplation.commencer();
  } else if (m === 'tuto') {
    newWorld({ cols: 1, dens: 0, sheep: 7 });
    foi = 100;
    colonies[0].prayT = 1e9;
    tutoS = { i: 0 };
    document.body.classList.add('tuto');
    setColMin(false);
  } else {
    const d = SCEN[m];
    d.setup();
    scen = { k: m, d, done: false };
    setAllowed(d.tools);
    $('obj').classList.add('on');
  }
  colonies.forEach((c, ci) => colonyTick(c, ci, 0));
  traditions();
  Regard.viser(colonies[0] ? colonies[0].p : betes.herds[0] ? betes.herds[0].c : UP);
  positionDeVue.th = positionDeVue.tth;
  positionDeVue.ph = positionDeVue.tph;
  positionDeVue.tth = null;
  positionDeVue.d = 22;
  if (scen) {
    renderObj();
    $('intro').hidden = true;
    commence = true;
    enPause = true;
    setSpeed(0);
    brief(m);
    ecrireAuJournal(`Scénario : ${scen.d.n}`);
  } else if (!noPlay) {
    play();
    if (m === 'tuto') tutoGo(0);
  }
}
