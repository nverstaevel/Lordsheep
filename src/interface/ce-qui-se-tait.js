/* ================= v497 : ce qui se tait =================
   Les scènes racontent leurs bêtes. Le reste (un rocher, un arbre, une algue, une plume sur la grève) se nomme ici, à voix basse,
   quand le doigt s'y pose et que personne n'a rien à dire de plus précis. Rien n'est calculé tant qu'on ne touche pas. */
class CeQuiSeTait {
  /* [les maillages, la phrase]. La phrase est un texte, ou une fonction de l'endroit :
     s la saison (0 printemps … 3 hiver ; -1 là où elles ne passent pas), n la nuit, p le lieu */
  static liste() {
    return [
      [
        [treeMesh],
        ({ s, n }) =>
          n
            ? 'Un arbre, dans le noir. Quelqu’un y dort sûrement'
            : s < 0
              ? 'Un arbre qui sait attendre la pluie'
              : [
                  'Un arbre, en feuilles neuves',
                  'Un arbre, et l’ombre qu’il prête',
                  'Un arbre qui change de couleur',
                  'Un arbre, au repos'
                ][s]
      ],
      [[rockMesh], ({ n }) => (n ? 'Un rocher. Il garde un peu de la chaleur du jour' : 'Un rocher. Il était là avant tout le monde')],
      [[cactMesh], 'Un cactus. Il boit une fois, et s’en souvient longtemps'],
      [
        [flCenM],
        ({ s, n }) =>
          n
            ? 'Une fleur, dans la nuit'
            : s === 0
              ? 'Une fleur, ouverte de ce matin'
              : s === 2
                ? 'Une fleur tardive'
                : 'Une fleur, et le vent dedans'
      ],
      [[fgBouton], 'Une fleur encore fermée. Elle prend son temps'],
      [[fgTete], 'Une tête pleine de graines. Le vent passera'],
      [[jpTige, jpCoty], 'Une pousse, avec ses deux premières feuilles'],
      [[hhT], 'L’herbe haute. Elle écrit ce que fait le vent'],
      [[tsT], 'Un tournesol, le visage au soleil'],
      [[jdMouM], 'De la mousse, douce comme un oreiller'],
      [[liL], 'Du lierre. Il monte sans se presser'],
      [
        [clR, foRon, rhBois, rhFleur, rhBaie],
        ({ s }) => (s === 2 ? 'Des ronces, et leurs mûres' : 'Des ronces. Les petits oiseaux s’y sentent à l’abri')
      ],
      [[rhOmbelle], 'Une ombelle, large comme une table pour les insectes'],
      [[rhGrappe], 'Une grappe de fleurs, qui sent le miel'],
      [[clE, foEpi, lqEpilobe], 'Des épilobes. Ils aiment les places toutes neuves'],
      [[foHer], 'De jeunes herbes. Elles arrivent toujours les premières'],
      [[foSou, lqSouche, stumpMesh], 'Une souche. On peut y compter les années'],
      [[foTro, lqTronc], 'Un tronc couché. Tout un monde s’y installe'],
      [[foRou], 'Un rouge-gorge, le cœur dehors'],
      [[vxPo], 'Un champignon en étagère, sur le vieux tronc'],
      [[vxBr], 'Une branche tombée. La forêt s’en servira'],
      [[vxMe], 'Une mésange, tout près de chez elle'],
      [[otRos, rvReed], 'Des roseaux. Ils plient, et se relèvent'],
      [[rvPad], 'Une feuille de nénuphar, posée comme une assiette'],
      [[rvLot], ({ n }) => (n ? 'Un nénuphar. Sa fleur dort' : 'Un nénuphar en fleur')],
      [[vsPierre], 'Une pierre, au bord du sentier'],
      [[vsPlantain], 'Du plantain. Il pousse là où l’on passe souvent'],
      [[trTer], 'De la terre grattée. Quelqu’un dit : ici, c’est chez moi'],
      [[mtSap], ({ s }) => (s === 3 ? 'Un sapin, les bras pleins de neige' : 'Un sapin de montagne. Il ne craint pas le froid')],
      [[mtBloc], 'Un bloc descendu de la montagne'],
      [[bqBl], 'Une dalle de glace, montée sur sa voisine'],
      [[isPim], 'Des coussins roses, fleuris face à la mer'],
      [[knTer, zsHole, otTrou], 'Un terrier. Il y a peut-être quelqu’un'],
      [[zsPerch], 'Une vieille termitière. On y voit loin'],
      [[alTrM], 'Un petit entonnoir de sable. Un fourmilion y habite'],
      [[zaBranch], 'La branche où pend la ruche'],
      [[hbBou], 'Une boule d’herbes, tressée brin à brin'],
      [[moSau], 'Une sauterelle, prête à partir'],
      [[moMan], 'Une mante, immobile comme une tige'],
      [[moClo], 'Un cloporte. Au moindre bruit, il se met en boule'],
      [[moFeu, moTig], 'Un brin d’herbe, vu de tout près'],
      [[cgX], 'Une peau vide. La cigale est partie chanter'],
      [[csCorps, csSyr], 'Une visiteuse des fleurs'],
      [[a4Pl], 'Une belle-dame. Elle vient de très loin'],
      [[...pdpAiles.map(a => a[0]).filter(Boolean)], 'Un papillon'],
      [[sgcO], 'Un oiseau de passage'],
      [[klCho], 'Un chocard, joueur comme le vent'],
      [[czBird], 'Une mouette, portée par l’air'],
      [[flqGerris], 'Un gerris. Il marche sur l’eau sans la mouiller'],
      [[flqLarve], 'De toutes petites larves. Bientôt, elles voleront'],
      [[flqBoue], 'Une flaque. Le ciel tient dedans'],
      /* la grève */
      [[ltAlg, mrLai], 'Du varech. La mer reviendra le recoiffer'],
      [[ltEto, bmEto], 'Une étoile de mer. Elle marche, mais il faut être patient'],
      [[ltAne, bmAne], 'Une anémone. À marée basse, elle se referme'],
      [[ltOur, smOu], 'Un oursin. Il se promène sur ses piquants'],
      [[ltCoq], 'Un coquillage, à demi enfoui'],
      [[ltMar], 'Une mare laissée par la mer'],
      [[ltPoi], 'Un petit poisson. Il attend que la mer revienne'],
      [[ltBec], 'Un bécasseau. Il court plus vite que la vague'],
      [[ltCou], 'Un courlis. Son bec est aussi long que la vase est profonde'],
      [[ltCra], 'Un crabe. Il a toujours raison d’aller de côté'],
      [[mrCai], 'Des galets, polis un par un'],
      [[ldmM.bois, crBo], 'Du bois flotté. Il a vu plus de mer que nous'],
      [[ldmM.os], 'Un os de seiche, léger comme de la craie'],
      [[ldmTous[2]], 'L’étui d’un œuf de raie. Le petit est déjà parti'],
      [[ldmTous[3]], 'Une méduse, posée là par la marée'],
      [[ldmTous[4]], 'Une coquille. Elle garde le bruit de la mer'],
      [[ldmTous[5]], 'Une plume, rendue par la mer'],
      [[ldmPuce], 'Une puce de mer. Elle saute, puis elle recommence'],
      /* sous l'eau */
      [[mdsS], 'Des salpes, transparentes comme l’eau'],
      [[crMe, jlM], 'Une méduse. Elle va où va l’eau'],
      [[prAlg, prCra], 'Une algue géante. Elle grandit presque à vue d’œil'],
      [[prGar], 'Une demoiselle orange, fière de son algue'],
      [[prVer], 'Un poisson de verre, dans l’ombre de la grotte'],
      [[prRaC], 'Une rascasse volante. On l’admire, on ne la touche pas'],
      [[prRoc], 'Une grotte, sous la mer'],
      [[smHi], 'Un hippocampe, la queue nouée à son brin d’herbe'],
      [[nurH], 'Un herbier. Les plus petits y grandissent'],
      [[nurA], 'Des alevins, tous du même âge'],
      [[nurS], 'Un syngnathe se prend pour un brin d’herbe'],
      [[nurC], 'Une seiche. Elle change de robe quand elle veut'],
      [[muGorgone], 'Une gorgone. Ce n’est pas une plante, c’est une foule'],
      [[muEponge, obEponge], 'Une éponge. La mer passe au travers'],
      [[muCarangue], 'Des carangues, tout en éclats'],
      [[muMarteau], 'Un requin-marteau, tranquille'],
      [[obAnemone], 'Une anémone des profondeurs'],
      [[obGalathee], 'Une galathée. Elle marche à reculons'],
      [[obOphiure], 'Une ophiure, cinq bras et pas un bruit'],
      [[agVerre, agTeteVerre], 'Des civelles, claires comme du verre'],
      [[czFishM], 'Un poisson, qui saute pour voir']
    ];
  }

  get table() {
    return (this.T ||= CeQuiSeTait.liste().flatMap(([M, t]) => M.filter(Boolean).map(m => [m, t])));
  }

  /* chaque chose dessinée près de l'endroit regardé : f(maillage, place, phrase) */
  #parcourir(p, a, f) {
    const c = Math.cos(a);
    for (const [m, t] of this.table) {
      if (!m.visible) continue;
      const E = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) {
        const o = i * 16;
        if (Math.abs(E[o]) + Math.abs(E[o + 1]) + Math.abs(E[o + 2]) < 1e-3) continue; /* rentrée, fanée, partie */
        _cqtA.set(E[o + 12], E[o + 13], E[o + 14]);
        const r = _cqtA.length();
        if (r > 1 && _cqtA.dot(p) > c * r) f(_cqtA, t, r);
      }
    }
  }

  #dire(t, p) {
    const mot =
      typeof t === 'function'
        ? t({ p, n: Horloge.faitNuit(p), s: climats.emprise(p) > 0.4 && !Planete.estPolaire(p) ? -1 : ecosysteme.si })
        : t;
    return modeEnfants.convient(mot) ? mot : null;
  }

  /* du ciel : la chose la plus proche du point touché ; `mieux` = ce qu'une scène propose déjà, à quel angle */
  sousLeDoigt(p, a, mieux = 9) {
    let b = null,
      bd = Math.min(a, mieux * 0.4);
    this.#parcourir(p, a, (q, t, r) => {
      if (r < R - 0.03) return; /* au fond de l'eau : on le nommera en plongeant */
      const d = q.angleTo(p);
      if (d < bd) {
        bd = d;
        b = t;
      }
    });
    return b && this.#dire(b, p);
  }

  /* au ras du sol ou sous l'eau : la plus proche du rayon qui part du doigt */
  auBoutDuRayon(rayon, large = 0.09) {
    let b = null,
      bd = 1;
    this.#parcourir(faceAuCiel, 0.4, (q, t, r) => {
      const loin = q.distanceTo(rayon.origin),
        d = Math.sqrt(rayon.distanceSqToPoint(q)) / (large * (0.5 + loin * 0.4)) + loin * 0.03;
      if (d < bd) {
        bd = d;
        b = { p: q.clone().divideScalar(r), r, t, muet: 1 };
      }
    });
    if (b) b.t = this.#dire(b.t, b.p);
    return b && b.t ? b : null;
  }
}
const _cqtA = new V3();
const ceQuiSeTait = new CeQuiSeTait();
