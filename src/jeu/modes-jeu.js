/* ---------- Modes de jeu : tutoriel, scénarios, bac à sable ---------- */
const fmtT = t => {
  t = Math.max(0, Math.ceil(t));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
let scenMarks = [];
function resetWorld() {
  contemplation.terminer();
  fauneSauvage.crow = 1;
  fauneSauvage.beav = 1;
  scenMarks.forEach(g => coloniesGroup.remove(g));
  scenMarks = [];
  if (slowmo) setSlow(false);
  reset();
  bumps = [];
  relief.on = 0;
  relief.L = [];
  ruisseaux.recommencer();
  hTop = HMAX;
  hv.set(hv0);
  refresh();
  for (const e of effects) scene.remove(e.m);
  effects = [];
  for (const o of onos) o.el.remove();
  onos.length = 0;
  for (const o of cards) o.el.remove();
  cards.length = 0;
  fxEl.querySelectorAll('.pray').forEach(e => e.remove());
  T = 0;
  heureDuMonde = 0;
  foi = 60;
  logs = [];
  news.forEach(o => o.el.remove());
  news = [];
  renderLog();
  choisi = null;
  follow = false;
  nextGrass = 0;
  sec = 0;
  slow = 0;
  preachT = 12;
  wolfQ = null;
  for (const k in deaths) delete deaths[k];
  Object.assign(compteurs, freshStats());
  rival.foi = 0;
  rival.cd = 60;
  if (carteDesReperes.on) toggleMap(false);
  carteDesReperes.rule = null;
  carteDesReperes.hist = [];
  scen = null;
  tutoS = null;
  taleClear();
  document.body.classList.remove('tuto');
  $('obj').classList.remove('on');
  setAllowed(null);
}
function makeIsland(c) {
  let best = null;
  for (let k = 0; k < 24; k++) {
    const I = Sphere.decaler(c.p, 0.36, (k / 24) * TAU, new V3());
    let mx = -1;
    for (let j = 0; j < 12; j++) mx = Math.max(mx, Planete.altitude(Sphere.decaler(I, 0.11, (j / 12) * TAU, new V3())));
    const sc = mx + Math.abs(Planete.altitude(I) - 0.04);
    if (!best || sc < best.sc) best = { I, sc };
  }
  const I = best.I,
    plan = [];
  for (let j = 0; j < 12; j++) {
    const q = Sphere.decaler(I, 0.11, (j / 12) * TAU, new V3());
    plan.push([q, -(Math.max(Planete.altitude(q), 0) + 0.07), 0.06]);
  }
  plan.push([I, Math.max(0, 0.06 - Planete.altitude(I)), 0.055]);
  for (const [q, a, r] of plan) {
    const b = { x: q.x, y: q.y, z: q.z, a, c: Math.cos(r) };
    bumps.push(b);
    for (let i = 0; i < NV; i++) hv[i] += bumpAt(b, dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
  }
  refresh();
  afterTerrain(I);
  buildHome(c);
  for (let i = 0; i < 6; i++) {
    const q = Sphere.autourDe(I, 0.045, Planete.convientALHerbe, 40);
    if (q) teintesDeNuit.herbe(q, 1);
  }
  const m = Forme.contour(new THREE.Mesh(baitGeo, Forme.matiereBD({ vertexColors: true })), 1.12);
  const g = new THREE.Group();
  g.add(m);
  m.scale.setScalar(2.2);
  place(g, I, 0.05);
  coloniesGroup.add(g);
  scenMarks.push(g);
  return I;
}
const SCEN = {
  gue: {
    n: 'Le Gué',
    time: 420,
    star: '★★★ : au plus 1 noyé · ★★ : au plus 3 noyés',
    brief:
      "Sur l'autre rive, une île couverte de trèfles dorés. Mais les moutons de Prés-Salés ont peur de l'eau. Apprenez-leur à nager et faites traverser 4 moutons en 7 minutes. Astuce : au Ralenti, bénissez ceux qui se jettent à l'eau… avant qu'ils coulent. Sur la voie de la Laine, la Nage les rendra insubmersibles.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 8 });
      foi = 80;
      this.I = makeIsland(colonies[0]);
      this.reached = new Set();
    },
    prog() {
      for (const s of moutons) if (s.col === 0 && !s.wet && s.p.dot(this.I) > Math.cos(0.075)) this.reached.add(s.id);
      return [this.reached.size, 4];
    },
    label(v, n) {
      return `Traversées : ${v}/${n} · noyés : ${deaths.noyade || 0}`;
    },
    fail() {
      return moutons.filter(x => x.col === 0 && !this.reached.has(x.id)).length < 4 - this.reached.size
        ? 'Il ne reste plus assez de moutons pour traverser.'
        : null;
    },
    stars() {
      const d = deaths.noyade || 0;
      return d <= 1 ? 3 : d <= 3 ? 2 : 1;
    }
  },
  nuit: {
    n: 'La Nuit des loups',
    time: 425,
    star: '★★★ : 80 % du troupeau debout à l’aube · ★★ : 50 %',
    brief:
      "Les éclaireurs l'ont vu : une horde de loups (d'autant plus nombreuse que le troupeau est gros : un loup de plus pour trois moutons) attaquera Prés-Salés dans 4 minutes. Des loups isolés rôdent déjà : bénissez ceux qui les chargent et ceux qui montent la garde, punissez les fuyards, menez le village sur la voie du Bélier… puis tenez 3 minutes jusqu'à l'aube. Le Grand Loup soufflera sur ses chasseurs.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 1, sheep: 12 });
      const c = colonies[0];
      c.tech.add('charpente');
      c.tech.add('cornes');
      c.tech.add('vigilance');
      c.way.agr = 20;
      c.way.coo = 8;
      c.bld.palissade = 1;
      c.palHp = 100;
      c.res.bois = 30;
      buildHome(c);
      foi = 70;
      tanieres[0].spawnT = T + 25;
      this.hit = false;
    },
    tick() {
      if (this.hit) {
        for (const w of loups)
          if (w.horde && !w.gone && !(w.flee > 0) && !(w.eatT > 0) && w.act !== 4) {
            w.act = 4;
            w.actT = 30;
            w.done = false;
          }
      }
      if (this.hit || T < 240) return;
      this.hit = true;
      const d = tanieres[0];
      d.kills = 15;
      d.food = 0;
      d.spawnT = T + 50;
      for (let st = 0; st < 8; st++) {
        d.q[st * WNA + 1] = 0.4;
        d.q[st * WNA + 2] = 0.7;
        d.q[st * WNA + 4] = 0.9;
      }
      const nW = Math.min(6 + Math.floor(colonies[0].pop / 3), MAXW - loups.length);
      this.p0 = colonies[0].pop;
      for (let i = 0; i < nW; i++) {
        const c0 = colonies[0],
          q =
            Sphere.autourDe(
              Sphere.decaler(c0.p, protR(c0) + 0.14, rnd(0, TAU), new V3()),
              0.06,
              q => Planete.estTerre(q) && q.dot(c0.p) < Math.cos(protR(c0) + 0.06),
              30
            ) ||
            Sphere.autourDe(d.p, 0.05, Planete.estTerre, 20) ||
            d.p;
        const w = makeWolf(d, q);
        w.hunger = 0.6;
        w.horde = 1;
        fxPuff(q, '#8a8f98');
      }
      rival.foi = 40;
      rival.cd = 20;
      ecrireAuJournal('La horde surgit de la forêt, aux portes du village !', { ui: '#8a8f98' });
      onomatopee('AOUUUH !', d.p, '#ff5a3c', 1.6);
      announce('La horde attaque !');
    },
    prog() {
      return T < 240 ? [0, 1] : [Math.floor(T - 240), 180];
    },
    label() {
      return T < 240
        ? `La horde arrive dans ${fmtT(240 - T)} : préparez la défense`
        : `Tenez jusqu'à l'aube : ${colonies[0].pop}/${this.p0} moutons debout`;
    },
    fail() {
      return colonies[0].pop < 3 || (this.p0 && colonies[0].pop < this.p0 * 0.25) ? 'Le village est tombé.' : null;
    },
    stars() {
      const r = colonies[0].pop / Math.max(1, this.p0);
      return r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1;
    }
  },
  chien: {
    n: 'Le Bon Chien',
    time: 480,
    star: '★★★ : au plus 2 moutons dévorés · ★★ : au plus 5',
    brief:
      "Chaque soir, les loups de la Combe rôdent autour de Prés-Salés : la palissade protège le troupeau, mais pas les égarés. Et si l'un d'eux devenait votre allié ? Bénissez un loup quand il rôde près du troupeau SANS chasser : au bout de quatre bénédictions, il devient chien de berger. Obtenez 2 chiens en 8 minutes. Attention : bénir un loup en pleine chasse lui apprend à chasser, et la nuit le Grand Loup rappelle ses enfants (bénissez vos chiens pour les garder).",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 1, sheep: 12 });
      foi = 80;
      const c = colonies[0];
      let d = tanieres[0];
      for (let k = 0; k < 24; k++) {
        const q = Sphere.decaler(c.p, 0.7, (k / 24) * TAU, new V3());
        if (Planete.estTerre(q) && Planete.altitude(q) > 0.03) {
          coloniesGroup.remove(d.g);
          tanieres[0] = d = mkDen(0, q);
          break;
        }
      }
      c.tech.add('charpente');
      c.way.coo = 8;
      c.bld.palissade = 1;
      c.palHp = 100;
      buildHome(c);
      d.stage = 1;
      d.kills = 3;
      d.food = 4;
      buildDen(d);
      d.spawnT = T + 120;
      for (let i = 0; i < 2; i++) {
        const w = makeWolf(d, Sphere.autourDe(d.p, 0.05, Planete.estTerre, 20) || d.p);
        w.hunger = rnd(0.2, 0.5);
      }
      rival.foi = 20;
    },
    prog() {
      return [Math.min(2, compteurs.dogs), 2];
    },
    label(v, n) {
      return `Chiens de berger : ${v}/${n} · dévorés : ${deaths.loup || 0}`;
    },
    fail() {
      return colonies[0].pop < 4 ? 'Le troupeau a été décimé.' : null;
    },
    stars() {
      const k = deaths.loup || 0;
      return k <= 2 ? 3 : k <= 5 ? 2 : 1;
    }
  },
  rites: {
    n: 'Les Faux Rites',
    time: 480,
    star: '★★★ : ferveur moyenne ≥ 60 % · ★★ : ≥ 35 %',
    brief:
      "Deux colonies se sont inventé des rites dangereux : à Prés-Salés, « face au loup, errer au hasard » ; à Combe-Laineuse, « quand j'ai faim, aller nager ». Faites-les abandonner en 8 minutes sans perdre la foi des fidèles : chaque rite abandonné provoque une crise de foi. Astuce : punissez pendant les danses, la faim et les loups révèlent les fautifs, et exaucez les prières pour garder la ferveur.",
    tools: null,
    setup() {
      newWorld({ cols: 2, dens: 0, sheep: 9 });
      foi = 70;
      this.rr = [
        [0, 2 * NA + 0],
        [1, 1 * NA + 2]
      ];
      for (const [ci, i] of this.rr) {
        const c = colonies[ci];
        c.rites.set(i, { since: 0 });
        c.piety = 0.45;
        c.riteT = 15 + ci * 10;
        c.prayT = 40 + ci * 20;
        for (const s of moutons) if (s.col === ci) s.Q[i] = rnd(1.1, 1.4);
        buildHome(c);
      }
    },
    prog() {
      return [this.rr.filter(([ci, i]) => !colonies[ci].rites.has(i)).length, 2];
    },
    label(v, n) {
      return `Rites abandonnés : ${v}/${n} · ferveur ${Math.round((colonies[0].piety + colonies[1].piety) * 50)} %`;
    },
    fail() {
      return colonies.some(c => c.pop < 4) ? 'Une colonie s’est vidée.' : null;
    },
    stars() {
      const f = (colonies[0].piety + colonies[1].piety) / 2;
      return f >= 0.6 ? 3 : f >= 0.35 ? 2 : 1;
    }
  }
};
const nearSpot = (p, a, ok) => {
  for (let r = a; r < a + 0.5; r += 0.05)
    for (let k = 0; k < 24; k++) {
      const q = Sphere.decaler(p, r, (k / 24) * TAU, new V3());
      if (ok(q)) return q;
    }
  return null;
};
const denAt = q => {
  let d = tanieres[0];
  if (d) coloniesGroup.remove(d.g);
  tanieres[0] = d = mkDen(0, q);
  buildDen(d);
  return d;
};
const housesUp = () => cochons.filter(pg => pg.alive && houseUp(pg.house)).length;
const builtPigs = () => {
  for (const pg of cochons) {
    const h = pg.house;
    h.prog = 1;
    h.hp = PIGT[pg.t].hp;
    buildPigHouse(h);
  }
};
const natMax = () => Math.max(...NATK.map(k => NAT[k]));
Object.assign(SCEN, {
  troupeau: {
    n: 'Le Troupeau',
    time: 480,
    star: '★★★ : en moins de 4 min · ★★ : en moins de 6 min',
    brief:
      "Il était une fois six moutons perdus sur une planète trop grande. Ils ne savent rien faire, sauf brouter… et encore. Apprenez-leur l'essentiel : bénissez 5 fois des moutons en train de brouter (au Ralenti, les bulles « ? » aident à viser), et faites grandir Prés-Salés jusqu'à 14 moutons. La nuit, les moutons bien nourris font des agneaux.",
    moral: "Morale : on n'ordonne rien à un troupeau. On récompense ce qui marche, et le troupeau l'apprend… et le transmet à ses agneaux.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 6 });
      foi = 90;
      const c = colonies[0];
      for (let i = 0; i < 8; i++) {
        const q = Sphere.autourDe(c.p, 0.22, Planete.convientALHerbe, 30);
        if (q) teintesDeNuit.herbe(q, 1);
      }
      this.gz = 0;
      this.b = 0;
    },
    tick() {
      const g = compteurs.grazeBless || 0;
      if (g > this.gz) {
        this.gz = g;
        if (g <= 5) onomatopee(`BROUTER ${g}/5`, colonies[0].p, '#9be07a', 1);
      }
    },
    prog() {
      return [(this.gz >= 5 ? 1 : 0) + (colonies[0].pop >= 14 ? 1 : 0), 2];
    },
    label() {
      return `Brouteurs bénis : ${Math.min(5, this.gz)}/5 · moutons : ${Math.min(14, colonies[0].pop)}/14`;
    },
    fail() {
      return colonies[0].pop < 2 ? 'Le troupeau s’est éteint.' : null;
    },
    stars() {
      return T <= 240 ? 3 : T <= 360 ? 2 : 1;
    }
  },
  feu1: {
    n: 'Le Premier Feu',
    time: 480,
    star: '★★★ : au plus 3 feux allumés · ★★ : au plus 6',
    brief:
      "L'herbe ne suffit plus : il faut du blé. Mais le blé ne pousse que sur une terre fertile, et la cendre est fertile. Punissez un bosquet pour l'enflammer, attendez que le blé sauvage pousse sur la cendre, puis bénissez les moutons qui le broutent : ils découvriront l'Agriculture. Puis bénissez semeurs et faucheurs jusqu'à la première récolte. Attention : le feu se propage, et chaque incendie dérègle la planète.",
    moral:
      'Morale : le feu détruit et nourrit à la fois. Un petit feu maîtrisé rend la terre fertile ; trop de feux et la forêt disparaît.',
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 8 });
      foi = 90;
      const c = colonies[0];
      const q0 = Sphere.decaler(c.p, 0.24, c.rot + 1.2, new V3());
      for (let i = 0; i < 5; i++) {
        const q = Sphere.autourDe(q0, 0.04, q => Planete.altitude(q) > 0.015, 20);
        if (q) addRes(arbres, MAXT, q, 2.5);
      }
    },
    prog() {
      const c = colonies[0];
      return [(c.tech.has('agri') ? 1 : 0) + (c.prac[12] > 0 ? 1 : 0), 2];
    },
    label() {
      const c = colonies[0],
        f = c.field;
      return (
        (c.tech.has('agri')
          ? `Agriculture ✓ · champ : ${!f ? 'à tracer' : f.g >= 1 ? 'mûr, à faucher' : f.sown ? `pousse ${Math.round(f.g * 100)} %` : 'à semer'}`
          : `Bouchées de blé sauvage : ${Math.min(5, c.wheatEat || 0)}/5`) + ` · feux allumés : ${compteurs.fires || 0}`
      );
    },
    fail() {
      return colonies[0].pop < 3 ? 'Le village s’est vidé.' : null;
    },
    stars() {
      const f = compteurs.fires || 0;
      return f <= 3 ? 3 : f <= 6 ? 2 : 1;
    }
  },
  hiver: {
    n: 'L’Hiver long',
    time: 4 * SEASON + 5,
    star: '★★★ : 10 moutons au printemps · ★★ : 7 moutons',
    brief:
      "L'automne est là, l'hiver sera long. En hiver, l'herbe ne pousse plus, les arbres dorment et la bergerie brûle du bois pour chauffer le troupeau. Prés-Salés a son champ : bénissez ceux qui fauchent, coupent du bois et rentrent le foin. Tenez jusqu'au printemps avec au moins 6 moutons. Attention : chaque agneau né en hiver est une bouche de plus à nourrir.",
    moral:
      "Morale : la nature a ses saisons. Ce qu'on récolte en automne nourrit l'hiver : le troupeau qui ne fait pas de réserves ne voit pas le printemps.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 10 });
      foi = 90;
      T = 2 * SEASON + 10;
      this.t0 = T;
      ecosysteme.decrireLEtat();
      const c = colonies[0];
      c.tech.add('agri');
      c.res.foin = 8;
      c.res.bois = 4;
      const q = nearSpot(c.p, 0.2, q => Planete.convientALHerbe(q)) || Sphere.decaler(c.p, 0.2, 0, new V3());
      addSoil(q, 1);
      for (const so of soils) so.t = Math.max(so.t, 40);
      ensureField(c);
      buildHome(c);
    },
    prog() {
      return [Math.max(0, Math.floor(T - this.t0)), 4 * SEASON - this.t0];
    },
    label() {
      const c = colonies[0];
      return `${SEAS[ecosysteme.si]} · ${c.pop} moutons · foin ${Math.floor(c.res.foin)} · bois ${Math.floor(c.res.bois)}`;
    },
    fail() {
      return colonies[0].pop < 6 ? 'Moins de 6 moutons : le troupeau ne passera pas l’hiver.' : null;
    },
    stars() {
      const n = colonies[0].pop;
      return n >= 10 ? 3 : n >= 7 ? 2 : 1;
    }
  },
  pluie: {
    n: 'La Pluie des dieux',
    time: 0,
    star: '★★★ : jauge Eau toujours sous 45 % · ★★ : sous 70 %',
    brief:
      "Un été brûlant : l'herbe jaunit autour de Prés-Salés. Faites pleuvoir cinq fois sur le village. Deux gestes : bénir un nuage le fait crever sur place, et la foudre sur la mer fait bouillir l'eau en un nuage qui file vers le village. Mais chaque nuage arraché à la mer remplit fort la jauge Eau ; crever un nuage qui passe la remplit peu. Trop d'eau, et c'est le déluge.",
    moral: "Morale : l'eau voyage en cercle, de la mer au nuage, du nuage à la terre, de la terre à la mer. Forcer le cycle a un prix.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 9 });
      foi = 100;
      T = SEASON + 20;
      ecosysteme.decrireLEtat();
      this.t0 = T;
      this.time = T + 360;
      this.got = 0;
      this.mx = 0;
    },
    tick() {
      const c = colonies[0];
      this.mx = Math.max(this.mx, NAT.eau);
      for (const st of averses)
        if (!st.cnt && st.raining && (st.god || st.evap) && st.p.dot(c.p) > Math.cos(0.3)) {
          st.cnt = 1;
          this.got++;
          onomatopee(`PLUIE ${this.got}/5 !`, c.p, '#6fa8ff', 1.3);
        }
    },
    prog() {
      return [Math.min(5, this.got), 5];
    },
    label(v, n) {
      return `Pluies sur le village : ${v}/${n} · jauge Eau ${Math.round(NAT.eau * 100)} %`;
    },
    fail() {
      return NAT.eau >= 0.97
        ? 'La jauge Eau a débordé : trop de nuages arrachés à la mer.'
        : colonies[0].pop < 3
          ? 'Le village a péri de soif.'
          : null;
    },
    stars() {
      return this.mx < 0.45 ? 3 : this.mx < 0.7 ? 2 : 1;
    }
  },
  cochons: {
    n: 'Les Trois Petits Cochons',
    time: 540,
    star: '★★★ : en moins de 3 min · ★★ : en moins de 5 min',
    brief:
      "Trois petits cochons à casquette s'installent : Paillette (jaune) bâtit en paille, Copeau (brun) en bois, Mortier (rouge) en brique. Ils échangent des pommes contre du foin, du bois et de la pierre. Bénissez les moutons qui commercent avec eux : après 4 échanges, Prés-Salés découvrira le Commerce. Et les trois maisons doivent être debout.",
    moral: "Morale : échanger, c'est donner ce qu'on a en trop contre ce qui nous manque. Chacun y gagne… si l'on construit solide.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 10 });
      foi = 90;
      const c = colonies[0];
      c.res.bois = 6;
      c.res.pierre = 3;
      spawnPigs();
    },
    prog() {
      const c = colonies[0];
      return [(c.tech.has('commerce') ? 1 : 0) + housesUp(), 4];
    },
    label() {
      const c = colonies[0];
      return `Échanges : ${Math.min(4, c.pigTrades || 0)}/4 · maisons debout : ${housesUp()}/3`;
    },
    fail() {
      return !cochons.some(pg => pg.alive) ? 'Les cochons ont disparu.' : colonies[0].pop < 3 ? 'Le village s’est vidé.' : null;
    },
    stars() {
      return T <= 180 ? 3 : T <= 300 ? 2 : 1;
    }
  },
  grandloup: {
    n: 'Le Grand Méchant Loup',
    time: 305,
    star: '★★★ : les 3 cochons vivants · ★★ : 2 cochons',
    brief:
      "« Je vais souffler, souffler, et ta maison s'envolera ! » La meute de la Combe a flairé les cochons. Les loups savent déjà souffler la paille ; ils apprendront vite à enfoncer le bois à trois. Protégez les cochons pendant 5 minutes : bénir une maison la répare, la foudre fait fuir les loups. La brique, elle, ne craint rien.",
    moral: "Morale : la paille se monte vite et s'envole vite. Ce qui protège vraiment demande du temps et des efforts.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 1, sheep: 10 });
      foi = 100;
      const c = colonies[0];
      c.res.bois = 10;
      c.res.pierre = 6;
      spawnPigs();
      builtPigs();
      const d = denAt(
        nearSpot(petitsCochons.camp, 0.35, q => Planete.estTerre(q) && Planete.altitude(q) > 0.02 && q.dot(c.p) < Math.cos(0.4)) ||
          Sphere.decaler(petitsCochons.camp, 0.35, 0, new V3())
      );
      d.stage = 1;
      d.food = 0;
      d.kills = 4;
      d.know.add('souffle');
      d.spawnT = T + 80;
      for (let i = 0; i < 3; i++) {
        const w = makeWolf(d, Sphere.autourDe(d.p, 0.05, Planete.estTerre, 20) || d.p);
        w.hunger = 1;
      }
    },
    prog() {
      return [Math.min(300, Math.floor(T)), 300];
    },
    label() {
      return `Tenez ${fmtT(Math.max(0, 300 - T))} · cochons vivants : ${cochons.filter(pg => pg.alive).length}/3 · maisons : ${housesUp()}/3`;
    },
    fail() {
      return !cochons.some(pg => pg.alive) ? 'Le loup a mangé les trois petits cochons.' : null;
    },
    stars() {
      const n = cochons.filter(pg => pg.alive).length;
      return n >= 3 ? 3 : n >= 2 ? 2 : 1;
    }
  },
  meregrand: {
    n: 'Mère-Grand ?',
    time: 360,
    star: '★★★ : au plus 1 mouton dévoré · ★★ : au plus 3',
    brief:
      "Toc toc toc ! « C'est Mère-Grand, ouvre-moi ! » Les vieux loups de la Combe connaissent tous les tours : souffler, enfoncer… et se déguiser. Un loup déguisé (teinte violette) passe pour une vieille brebis : les moutons ne le fuient pas. Quand un loup frappe chez Mortier, il enfile un châle : foudroyez les faux Mère-Grand. Après deux loups démasqués, Prés-Salés apprendra la Méfiance. Mortier se méfie aux deux premières visites, mais à la troisième il ouvre… sauf si vous l'avez béni entre-temps : votre bénédiction le rassure et le compte repart de zéro. Gardez Mortier en vie et découvrez la Méfiance en 6 minutes.",
    moral: "Morale : l'apparence trompe. Un troupeau qui a été trompé apprend à se méfier ; c'est l'expérience, pas la peur, qui protège.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 1, sheep: 12 });
      foi = 100;
      const c = colonies[0];
      spawnPigs();
      builtPigs();
      for (const pg of cochons) pg.wary = 0;
      this.nx = T + 50;
      const mid = petitsCochons.camp.clone().lerp(c.p, 0.15).normalize(),
        d = denAt(nearSpot(mid, 0, q => Planete.estTerre(q) && Planete.altitude(q) > 0.02 && q.dot(c.p) < Math.cos(0.3)) || mid);
      d.stage = 1;
      d.food = 0;
      d.kills = 8;
      for (const k of ['souffle', 'enfonce', 'deguise']) d.know.add(k);
      d.spawnT = T + 70;
      for (let i = 0; i < 3; i++) {
        const w = makeWolf(d, Sphere.autourDe(d.p, 0.05, Planete.estTerre, 20) || d.p);
        w.hunger = 0.25 + i * 0.1;
        w.pgCd = 45 + i * 25;
      }
    },
    tick() {
      const m = cochons.find(pg => pg.t === 'brique' && pg.alive);
      if (!m || T < this.nx) return;
      if (loups.some(w => !w.gone && w.pg && w.pg.pig === m)) return;
      const w = loups
        .filter(w => !w.gone && !(w.flee > 0))
        .sort((a, b) => a.p.dot(m.house.p) - b.p.dot(m.house.p))
        .pop();
      if (w) {
        w.hunger = Math.max(w.hunger, 0.8);
        w.pg = { pig: m, t: 0, at: 0 };
        this.nx = T + 45;
        onomatopeeLegere('MIAM, DU COCHON…', w.p, '#ff8a6a', 1.5);
      }
    },
    prog() {
      const c = colonies[0];
      return [c.tech.has('mefiance') ? 2 : Math.min(1, c.disgK || 0), 2];
    },
    label(v) {
      const m = cochons.find(pg => pg.t === 'brique');
      return `Faux Mère-Grand démasqués : ${v}/2 · dévorés : ${deaths.loup || 0} · Mortier ${m && m.alive ? `: visites ${Math.min(3, m.house.knocks || 0)}/3` : '✝'}`;
    },
    fail() {
      const m = cochons.find(pg => pg.t === 'brique');
      return !m || !m.alive ? 'Mortier a ouvert la porte à « Mère-Grand »…' : colonies[0].pop < 4 ? 'Le troupeau a été décimé.' : null;
    },
    stars() {
      const k = deaths.loup || 0;
      return k <= 1 ? 3 : k <= 3 ? 2 : 1;
    }
  },
  deluge: {
    n: 'Le Déluge',
    time: 245,
    star: '★★★ : village intact, au plus 2 noyés · ★★ : village intact',
    brief:
      "Pendant des années, les dieux ont arraché trop d'eau à la mer. Le ciel est plein à craquer : dans une minute, tout va retomber d'un coup sur Prés-Salés. Préparez-vous, puis, quand la crue monte, bénissez l'eau plusieurs fois pour la faire refluer. Et méfiez-vous : le ciel n'est peut-être pas vide après la première vague. Les moutons qui savent nager s'en sortiront mieux. Tenez 4 minutes avec au moins 5 moutons.",
    moral: "Morale : une catastrophe n'arrive jamais d'un coup ; elle s'accumule en silence. Les présages sont là pour qu'on agisse avant.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 12 });
      foi = 100;
      const c = colonies[0];
      c.tech.add('charpente');
      c.res.bois = 20;
      c.res.pierre = 6;
      c.bld.maison = 2;
      buildHome(c);
      NAT.eau = 0.7;
      NAT.omen.eau = 1;
      this.hit = 0;
    },
    tick() {
      if (this.hit < 1) {
        NAT.eau = Math.max(NAT.eau, 0.7 + (T / 60) * 0.28);
        if (T >= 60) {
          this.hit = 1;
          NAT.eau = 0.3;
          catastrophes.declencher('eau');
          flood.need = 3;
        }
      } else if (this.hit < 2) {
        if (T > 120 && !flood) {
          NAT.eau = Math.max(NAT.eau, 0.3 + ((T - 120) / 40) * 0.68);
          if (NAT.eau >= 0.97) {
            this.hit = 2;
            NAT.eau = 0.3;
            catastrophes.declencher('eau');
            flood.need = 4;
            announce('Seconde vague !');
          }
        }
      }
    },
    prog() {
      return [Math.min(240, Math.floor(T)), 240];
    },
    label() {
      return T < 60
        ? `Le déluge tombe dans ${fmtT(60 - T)} · ${colonies[0].pop} moutons`
        : `${flood ? `Crue : encore ${Math.max(0, flood.ph === 'down' ? 0 : flood.need || 1)} bénédiction(s) · ` : ''}Tenez ${fmtT(Math.max(0, 240 - T))} · ${colonies[0].pop} moutons · noyés : ${deaths.noyade || 0}`;
    },
    fail() {
      return colonies[0].pop < 5 ? 'Les eaux ont emporté le troupeau.' : null;
    },
    stars() {
      const rz = !!colonies[0].razed,
        d = deaths.noyade || 0;
      return !rz && d <= 2 ? 3 : !rz ? 2 : 1;
    }
  },
  barrage: {
    n: 'Le Barrage',
    time: 420,
    star: '★★★ : barrage fini en moins de 2:00 · ★★ : en moins de 3:00',
    brief:
      "Une famille de castors s'installe au bord de l'eau, près de Prés-Salés. S'ils finissent leur barrage, un étang naîtra : de l'herbe grasse pour le troupeau, et un rempart contre le feu. Bénissez les castors pour qu'ils travaillent plus vite. Mais ils rongent les arbres : bénir un arbre le fait fleurir… et les castors l'épargnent. La foudre sur le barrage le briserait.",
    moral:
      "Morale : le castor abat des arbres, mais son étang nourrit toute la vallée. Un ingénieur de la nature, à condition qu'on ne lui gâche pas le travail.",
    tools: null,
    setup() {
      for (let k = 0; k < 8; k++) {
        newWorld({ cols: 1, dens: 0, sheep: 8 });
        if (lesBarrages.site && castors.length) break;
        resetWorld();
      }
      foi = 80;
      fauneSauvage.beav = 0.5;
      this.t0 = T;
      this.cut0 = compteurs.beavCut || 0;
      lesBarrages.prog = 0;
      lesBarrages.done = false;
      corbeaux.length = Math.min(corbeaux.length, 2);
    },
    prog() {
      return [lesBarrages.done ? 1 : Math.min(0.99, lesBarrages.prog), 1];
    },
    label() {
      return `Barrage : ${Math.round(Math.min(1, lesBarrages.prog) * 100)} % · arbres rongés : ${(compteurs.beavCut || 0) - this.cut0}`;
    },
    fail() {
      return !lesBarrages.site
        ? 'Le barrage a disparu.'
        : !castors.some(b => b.alive)
          ? 'Il n’y a plus de castors.'
          : colonies[0].pop < 3
            ? 'Le village s’est vidé.'
            : null;
    },
    stars() {
      const t = T - this.t0;
      return t <= 120 ? 3 : t <= 180 ? 2 : 1;
    }
  },
  corbeaux: {
    n: 'Les Corbeaux',
    time: 480,
    star: '★★★ : en moins de 4:00 · ★★ : en moins de 6:00',
    brief:
      "Prés-Salés a semé son premier champ. Mais une bande de corbeaux affamés guette chaque épi. Rentrez 30 bottes de foin du champ en 8 minutes. La foudre effraie les corbeaux un moment ; un arbre béni porte des fruits qui les attirent loin du champ ; un corbeau béni et rassasié sème au lieu de piller. Ces corbeaux-là sont voraces : seuls des moutons sentinelles les font fuir. Bénissez ceux qui les chassent, ils inventeront l'Épouvantail.",
    moral:
      "Morale : on ne gagne pas contre la faim d'un corbeau, on la détourne. Mieux vaut un arbre à partager qu'une guerre perdue d'avance.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 0, sheep: 10 });
      foi = 90;
      const c = colonies[0];
      c.tech.add('agri');
      c.res.foin = 6;
      const ax = new V3(0, 1, 0).cross(c.p).normalize();
      let fp = null;
      for (let k = 0; k < 16 && !fp; k++) {
        const q = c.p
          .clone()
          .applyAxisAngle(ax.clone().applyAxisAngle(c.p, (k / 16) * TAU), 0.16)
          .normalize();
        if (Planete.altitude(q) > NIVEAU_DES_TERRES + 0.01 && !arbres.some(t => t.p.dot(q) > Math.cos(0.05))) fp = q;
      }
      fp = fp || c.p.clone().applyAxisAngle(ax, 0.16).normalize();
      arbres = arbres.filter(t => t.p.dot(fp) < Math.cos(0.1));
      c.field = { p: fp, g: 0.35, sown: true, stock: 0, tend: 0 };
      for (let i = corbeaux.length; i < 6; i++) {
        const t = pick(arbres.filter(t => roostOk(t) && t.p.dot(fp) > Math.cos(0.7))) || pick(arbres.filter(roostOk));
        if (t) makeCrow(t);
      }
      for (const k of corbeaux) {
        k.hunger = 0.85;
        k.fed = 0;
      }
      fauneSauvage.crow = 3;
      this.t0 = T;
      this.peck0 = compteurs.crowPeck || 0;
      this.foin0 = compteurs.fieldFoin || 0;
    },
    prog() {
      return [Math.min(30, (compteurs.fieldFoin || 0) - this.foin0), 30];
    },
    label(v, n) {
      return `Foin rentré du champ : ${v}/${n} · corbeaux au champ : ${Math.round((compteurs.crowPeck || 0) - this.peck0)} s`;
    },
    fail() {
      return !colonies[0].field ? 'Le champ a disparu.' : colonies[0].pop < 3 ? 'Le village s’est vidé.' : null;
    },
    stars() {
      const t = T - this.t0;
      return t <= 240 ? 3 : t <= 360 ? 2 : 1;
    }
  },
  amants: {
    n: 'Roméo et Juliette',
    time: 480,
    star: '★★★ : au moins 2 agneaux 🌊 Nageurs, aucune fugue · ★★ : aucune fugue',
    brief:
      "Le printemps est là, et les cœurs s'emballent. Faites naître 4 agneaux bénis et unissez le couple impossible : Roméo, de Prés-Salés, aime Juliette, de Combe-Laineuse. Un agneau béni hérite des bons traits de ses parents. Survolez un couple avec Bénir pour voir ce qu'il transmettrait : les 🌊 Nageurs survivront mieux aux crues à venir. Les couples que vous ne voulez pas voir se reproduire, punissez-les… mais deux punitions, et ils s'enfuient.",
    moral: "Morale : chaque génération hérite de la précédente. Choisir qui l'on aide, c'est choisir qui seront les enfants.",
    tools: null,
    setup() {
      newWorld({ cols: 2, dens: 0, sheep: 6 });
      foi = 100;
      const [c0, c1] = colonies;
      c0.bld.maison = Math.max(c0.bld.maison, 1);
      c1.bld.maison = Math.max(c1.bld.maison, 1);
      const A = moutons.filter(s => s.col === 0),
        B = moutons.filter(s => s.col === 1);
      const mk = (s, tr, nm) => {
        s.tr = [];
        s.hp = 2;
        setTraits(s, tr);
        s.age = Math.max(s.age, 40);
        s.grow = 1;
        s.cd = 0;
        s.hunger = 0.1;
        if (nm) s.name = nm;
      };
      mk(A[0], ['nageur', 'vif']);
      mk(A[1], ['nageur']);
      pairUp(A[0], A[1]);
      mk(A[2], ['gourmand']);
      mk(A[3], ['fragile', 'gourmand']);
      pairUp(A[2], A[3]);
      mk(A[4], ['nageur', 'sobre'], 'Roméo');
      mk(B[0], ['pieux'], 'Juliette');
      B[0].p.copy(Sphere.decaler(A[4].p, 0.012, 0, new V3()));
      pairUp(A[4], B[0]);
      for (const s of [A[5], ...B.slice(1)]) if (s) mk(s, s.tr || []);
      this.t0 = T;
      this.bb0 = compteurs.blessBirth || 0;
      this.un0 = compteurs.unions || 0;
      this.el0 = compteurs.elopeN || 0;
      this.romeo = A[4];
      this.juliette = B[0];
    },
    prog() {
      return [Math.min(4, (compteurs.blessBirth || 0) - this.bb0) + Math.min(1, (compteurs.unions || 0) - this.un0), 5];
    },
    label() {
      return `Agneaux bénis : ${Math.min(4, (compteurs.blessBirth || 0) - this.bb0)}/4 · Roméo et Juliette unis : ${(compteurs.unions || 0) - this.un0 ? 'oui' : 'non'} · nageurs nés : ${moutons.filter(s => s.blessed && hasT(s, 'nageur')).length}`;
    },
    fail() {
      const el = (compteurs.elopeN || 0) - this.el0;
      return el >= 2
        ? 'Deux couples se sont enfuis : l’amour ne se commande pas.'
        : (Animal.estMort(this.romeo) || Animal.estMort(this.juliette)) && !((compteurs.unions || 0) - this.un0)
          ? 'Roméo et Juliette ne seront jamais réunis.'
          : colonies[0].pop < 3
            ? 'Le village s’est vidé.'
            : null;
    },
    stars() {
      const el = (compteurs.elopeN || 0) - this.el0,
        nag = moutons.filter(s => s.blessed && hasT(s, 'nageur')).length;
      return !el && nag >= 2 ? 3 : !el ? 2 : 1;
    }
  },
  doctrine: {
    n: 'La Doctrine',
    time: 600,
    star: '★★★ : aucune jauge de la Nature au-dessus de 60 % · ★★ : 90 %',
    brief:
      "Prés-Salés hésite entre trois chemins : le Bélier (charger, garder), la Laine (brouter, apprivoiser) et le Troupeau (bâtir, échanger). Menez le village à une doctrine (palier 3 d'une voie), puis tenez 3 minutes. Mais la planète vous regarde : feu, eau, vie, colonie, sol. Chaque doctrine a ses conséquences : le Bélier chasse les loups (et les lapins pullulent), la Cité dévore les forêts… Gardez l'équilibre.",
    moral: "Morale : chaque voie peut réussir, mais aucune ne vit hors de la nature. Le meilleur berger est celui qui garde l'équilibre.",
    tools: null,
    setup() {
      newWorld({ cols: 1, dens: 1, sheep: 12 });
      foi = 90;
      const c = colonies[0];
      c.res.bois = 12;
      buildHome(c);
      this.mx = 0;
      this.dT = 0;
      const d = tanieres[0];
      const w = makeWolf(d, Sphere.autourDe(d.p, 0.05, Planete.estTerre, 20) || d.p);
      w.hunger = 0.2;
    },
    tick() {
      this.mx = Math.max(this.mx, natMax());
      if (colonies[0].doct && !this.dT) {
        this.dT = T;
        announce('Doctrine atteinte : tenez 3 minutes');
      }
    },
    prog() {
      return [this.dT ? 1 + Math.floor(Math.min(180, T - this.dT) / 60) : 0, 4];
    },
    label() {
      const c = colonies[0];
      if (this.dT)
        return `Doctrine ${WAYS[c.doct].n} ✓ · tenez ${fmtT(Math.max(0, 180 - (T - this.dT)))} · nature max ${Math.round(this.mx * 100)} %`;
      return `Bélier ${Math.floor(c.way.agr)} · Laine ${Math.floor(c.way.pac)} · Troupeau ${Math.floor(c.way.coo)} (doctrine à 35) · nature max ${Math.round(this.mx * 100)} %`;
    },
    fail() {
      return colonies[0].pop < 4 ? 'Le village s’est vidé.' : null;
    },
    stars() {
      return this.mx < 0.6 ? 3 : this.mx < 0.9 ? 2 : 1;
    }
  }
});
Object.assign(SCEN.gue, { moral: "Morale : on n'apprend pas à nager sans se mouiller. L'erreur bien accompagnée devient un savoir." });
Object.assign(SCEN.nuit, { moral: "Morale : on ne se défend pas la veille de l'attaque. Une défense se prépare, comme une récolte." });
Object.assign(SCEN.chien, {
  moral: "Morale : l'ennemi d'hier peut devenir l'allié de demain, si on récompense le calme et non la violence."
});
Object.assign(SCEN.rites, {
  moral: "Morale : une superstition naît d'une coïncidence récompensée. Pour la défaire, il faut de la patience… et garder la confiance."
});
