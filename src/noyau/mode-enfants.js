/* ================= v444 : le mode enfants =================
   La même planète, sans chasse, sans mort, et avec moins d'effets à l'écran. Tant que personne n'a choisi, c'est lui.
   Ici : le choix, et les mots. Ce que font les bêtes est dans faune/apaisement.js, la question dans interface/choix-du-mode.js. */
class ModeEnfants {
  on = 1;
  choisi = 0;

  /* les mots qu'un petit n'a pas à lire ici ; en cas de doute, on se tait : il reste bien assez de phrases */
  static DURS = new RegExp(
    '(?<!\\p{L})(?:chass(?:e|es|er|ent|ait|eurs?|eresse)|proies?|prédateurs?|tu(?:er|ent|é|és)|(?<!bras )morts?|mortes?|meur(?:t|s|ent)|mourir|' +
      'dévor\\p{L}*|croqu\\p{L}*|carcasses?|charogn\\p{L}*|cadavres?|squelettes?|ossements?|os|embu[sc]\\p{L}*|assomm\\p{L}*|affam\\p{L}*|famine|' +
      'fossoy\\p{L}*|nécroph\\p{L}*|adieux?|sang|traqu\\p{L}*|captur\\p{L}*|attrap\\p{L}*|poursui\\p{L}*|aval(?:e|ent|er|é)|gob(?:e|er|ent|é)|' +
      'happ(?:e|er|ent|é)|guett(?:e|er|ent)|bless(?:e|er|é|ée|és|ures?)|foudre|venin|' +
      's’est (?:endormi|couché)e? pour|dernier (?:souffle|été|hiver)|ne (?:se relèvera|reviendra) (?:pas|plus)|sont partis pour toujours)(?!\\p{L})',
    'iu'
  );

  /* ces scènes-là n'ont pas lieu, et n'ont donc ni page ni haïku, même quand leurs mots sont doux */
  static ABSENTES = new Set(
    (
      'scav curee feast foxmeal foxmouse foxmiss chase circle hunt owlhunt owlswoop owlmiss owleat owlgulp heron heronsard otter steal stealmiss ' +
      'eaglefish eaglemiss eaglecatch eagle bearfish oursaumon foretnourrie arbresaumon partage corbeauplat adieu releve recueil matriarche os necro cadavre ' +
      'bond bondrate duo duoprise carrousel requin requinfuit parabole encre calmarencre rosace vague orquelecon dolphhunt gulldive fousonde fousaide ' +
      'plongeon chute baleinetombe baleinepose baleinefestin baleineos osedax baudroiehappe crochetgerb gerbzig jagguette jagpeche muscercle loupblanc louprenonce ' +
      'harfangprise harfangrate renardplonge mantefrappe manterate archer archerrate crecerelle crecerellerate sourisplonge milanfeu orasec feulande pluiefeu ' +
      'vaguenoire fauconpart mulote muloterate prise chutenoct chassenoct guepierchasse kookaplonge cobra pengseal sealfish huppelance ' +
      'renardsuit tbdrosera treve lmmefie lkpeur zigzag alarm thunder faitlemort ressuscite cadeau vieuxos chasse danger mefie'
    ).split(' ')
  );

  /* les bêtes que l'on garde, racontées autrement */
  static AUTREMENT = {
    fox: 'Il dort en boule le jour et part se promener à la nuit tombée.',
    wolf: 'La meute dort le jour, se promène au crépuscule, puis chante à la lune.',
    bear: 'Il se dresse pour humer l’air, se gratte aux arbres et dort tout l’hiver.',
    otter: 'Elle nage, fait la planche, et du toboggan sur les berges.',
    lynx: 'Il marche seul, à l’heure où les ombres s’allongent. On voit d’abord ses oreilles.',
    vautour: 'Il plane très haut, longtemps, sans un battement d’ailes.',
    gypaete: 'Le plus grand planeur des falaises.',
    merou: 'L’un vit dehors, l’autre dans les trous. Ils sont voisins.',
    orque: 'Une famille qui respire ensemble, voyage ensemble, et apprend tout au petit.',
    ornitho: 'Il ferme les yeux sous l’eau et se guide avec son bec.',
    kooka: 'Son rire ouvre et ferme la journée.',
    harfang: 'Il vit au grand jour, il n’a pas le choix : l’été, il n’y a pas de nuit.',
    baudroie: 'Une petite lampe qui se promène dans le noir.',
    cachalot: 'Il retient sa respiration une heure et descend dans le noir.',
    jaguar: 'Le seul grand chat qui aime l’eau.',
    macareux: 'Il niche dans un terrier, nage sous l’eau, et retrouve la même compagne chaque printemps.',
    orage: 'Le ciel devient tout gris, il pleut fort, et tout le monde s’abrite.',
    s_clsec: 'De gros nuages passent, et pas une goutte.'
  };

  /* --- le choix --- */

  /* ce que l'on avait choisi la dernière fois ; faux si personne n'a encore répondu */
  async relire() {
    if (this.choisi) return true;
    const v = await store.get('mode');
    if (v !== 'enfants' && v !== 'nature') return false;
    this.choisir(v);
    return true;
  }

  choisir(v, garder) {
    this.choisi = 1;
    this.on = v === 'nature' ? 0 : 1;
    if (garder) store.set('mode', v);
    this.appliquer();
  }

  appliquer() {
    this.rangerLesMots();
    apaisement.changer();
    pourTous.appliquer();
    const b = $('czpEnf');
    b.setAttribute('aria-pressed', !!this.on);
    b.querySelector('span').textContent = this.on ? 'oui' : 'non';
  }

  /* --- les mots --- */

  convient(t) {
    return !this.on || !ModeEnfants.DURS.test(t);
  }

  /* une scène qui n'a pas lieu dans ce mode */
  tait(k) {
    return !!this.on && ModeEnfants.ABSENTES.has(k);
  }

  gardeLaPage([k, , nom, texte, ou]) {
    if (ModeEnfants.AUTREMENT[k]) return true;
    return !ModeEnfants.ABSENTES.has(k.replace(/^s_/, '')) && k !== 'necro' && !ModeEnfants.DURS.test(`${nom} ${texte} ${ou}`);
  }

  /* le carnet et les haïku changent de contenu, à leur place : ceux qui les lisent n'ont rien à savoir */
  rangerLesMots() {
    if (!this.tout) this.tout = { pages: BOOK.map(b => b.slice()), haiku: HAIKUS.slice() };
    const { pages, haiku } = this.tout,
      P = this.on ? pages.filter(b => this.gardeLaPage(b)) : pages;
    BOOK.length = HAIKUS.length = 0;
    for (const k in PAGES_DU_CARNET) delete PAGES_DU_CARNET[k];
    for (const page of P) {
      const b = page.slice();
      if (this.on) {
        b[2] = ModeEnfants.adoucir(b[2]);
        b[3] = ModeEnfants.AUTREMENT[b[0]] || b[3];
        if (ModeEnfants.DURS.test(b[4])) b[4] = 'Quelque part sur la planète';
      }
      BOOK.push(b);
      PAGES_DU_CARNET[b[0]] = b;
    }
    for (const h of haiku) if (!this.on || !(ModeEnfants.ABSENTES.has(h[0]) || ModeEnfants.DURS.test(h[1]))) HAIKUS.push(h);
    betesAuCalme.C = null;
  }

  /* ce que l'on peut toucher : une phrase qui ne convient pas laisse la place au nom de la bête */
  trier(L) {
    if (!this.on) return L;
    return L.filter(o => {
      if (!o.t) return true;
      const t = ModeEnfants.adoucir(o.t);
      if (t !== o.t || !this.convient(t)) o.t = this.convient(t) ? t : (PAGES_DU_CARNET[o.k] || [])[2];
      return !!o.t && this.convient(o.t);
    });
  }

  static adoucir(t) {
    return t
      .replace(/martin-chasseur/g, 'kookaburra')
      .replace(/(?<!\p{L})guette(?!\p{L})/gu, 'regarde')
      .replace(/(?<!\p{L})guettent(?!\p{L})/gu, 'regardent');
  }

  /* le journal : les départs d'autrefois restent écrits, on ne les montre pas ici */
  journal(J) {
    return this.on ? J.filter(j => j.e !== '🍂' && this.convient(j.t)) : J;
  }
}
const modeEnfants = new ModeEnfants();
