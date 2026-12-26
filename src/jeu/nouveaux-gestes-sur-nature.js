/* ---------- v24 : nouveaux gestes sur la nature, balance de la Nature, catastrophes ---------- */
function mkZone(k, p, r, t, n) {
  const z = { k, p: p.clone(), r, cr: Math.cos(r), t, pts: [] };
  for (let i = 0; i < n; i++) z.pts.push(i ? Sphere.decaler(p, Math.sqrt(Math.random()) * r * 0.85, rnd(0, TAU), new V3()) : p.clone());
  zones.push(z);
  return z;
}
const tangentTo = (p, q) => {
  const v = q.clone().addScaledVector(p, -p.dot(q));
  return v.lengthSq() < 1e-9 ? Sphere.capAuHasard(p) : v.normalize();
};
function aimPreview(tool, hp, cr, env, tm, R) {
  const L = [],
    bolt = tool === 'bolt',
    ln = (i, t, c = '') => L.push(`<span class="ln ${c}">${i} ${t}</span>`);
  const W = moutons.filter(s => s.alive && s.p.dot(hp) > cr),
    WW = loups.filter(w => !w.gone && w.p.dot(hp) > cr);
  if (bolt) {
    const spared = s => s.love && !Animal.estMort(s.love) && s.love.p.dot(s.p) > Math.cos(0.06);
    const kk = killK(R || 0.28),
      dead = W.filter(s => s.p.dot(hp) > Math.cos(0.035 * kk) && !spared(s)),
      dw = WW.filter(w => w.p.dot(hp) > Math.cos(0.06 * kk));
    const dp = cochons.filter(pg => pg.alive && !pg.in && pg.p.dot(hp) > Math.cos(0.035)),
      dd = chiens.filter(d => !d.gone && d.p.dot(hp) > Math.cos(0.05 * kk));
    const kill = [...dead, ...dw, ...dp, ...dd];
    if (kill.length)
      ln(
        '☠',
        `tue ${kill.length > 2 ? kill.length + ' animaux' : kill.map(e => esc(e.name)).join(' et ')}${dead.some(s => s === prophete) ? ' (votre prophète !)' : ''}`,
        'w'
      );
    if (W.some(spared) && W.some(s => s.p.dot(hp) > Math.cos(0.035 * kk))) ln('💘', 'les amoureux seront épargnés', 'g');
  }
  if (W.length) {
    const t = {};
    for (const s of W) t[s.act] = (t[s.act] || 0) + 1;
    const top = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
    ln(
      '🐑',
      `${plural(W.length, 'témoin')} · surtout <b>${ACTS[top[0]]}</b> (${top[1]}) → ${bolt ? 'ils le feront moins' : 'ils le feront plus'}`
    );
    const pr = colonies.find(c => c.prayer && W.some(s => s.col === colonies.indexOf(c)));
    if (pr && !bolt) ln('🙏', `${esc(pr.name)} prie : « ${esc(pr.prayer.txt)} »`, 'm');
  }
  if (WW.length) {
    const hunt = WW.filter(w => w.act >= 1 && w.act <= 4);
    if (bolt) ln('🐺', `${plural(WW.length, 'loup')} ${hunt.length ? 'regretteront la chasse' : 'apeurés'}`);
    else if (tm) ln('🐺', `${tm} apprivoisable${tm > 1 ? 's' : ''} ♥ (bénir encore : chien de berger)`, 'g');
    else
      ln(
        '🐺',
        hunt.length
          ? `${plural(WW.length, 'loup')} · il${WW.length > 1 ? 's chassent' : ' chasse'} : ça l'encourage !`
          : `${plural(WW.length, 'loup')} · trop affamé${WW.length > 1 ? 's' : ''} ou trop loin du troupeau pour s'apprivoiser`,
        hunt.length ? 'w' : 'm'
      );
  }
  {
    const seen = new Set();
    for (const a of [...W, ...WW]) {
      const o = a.love;
      if (!o || Animal.estMort(o) || seen.has(a)) continue;
      seen.add(o);
      seen.add(a);
      if (env && env.includes(a.name)) continue;
      if (bolt)
        ln(
          '💔',
          a.wolf
            ? `${esc(a.name)} et ${esc(o.name)} : amour interdit, pas de louveteau`
            : a.frus
              ? `${esc(a.name)} et ${esc(o.name)} vont s’enfuir ensemble !`
              : `${esc(a.name)} et ${esc(o.name)} : amour interdit`,
          a.frus ? 'w' : ''
        );
      else {
        const heir = a.wolf
          ? ''
          : [...new Set([...(a.tr || []), ...(o.tr || [])])]
              .filter(k => TRAITS[k].good)
              .map(k => TRAITS[k].i)
              .join('');
        ln(
          '💞',
          a.wolf
            ? `${esc(a.name)} et ${esc(o.name)} : un louveteau`
            : a.elope > 0 || a.frus
              ? `${esc(a.name)} et ${esc(o.name)} : fin heureuse`
              : `${esc(a.name)} et ${esc(o.name)} : un agneau béni${heir ? ' ' + heir : ''}`,
          a.wolf ? '' : 'g'
        );
      }
    }
  }
  if (env) ln(bolt ? '⚡' : '✨', esc(env));
  if (!bolt) {
    const nb = lapins.filter(b => b.alive && b.p.dot(hp) > cr).length;
    if (nb >= 3) ln('🐇', `${plural(nb, 'lapin')} béni${nb > 1 ? 's' : ''} : ils vont pulluler`, 'm');
  }
  const ko = !L.length;
  if (ko) ln('·', 'personne, rien', 'm');
  const t = TOOLS.find(x => x.id === tool);
  const rr = R || t.quick || t.r,
    sz = chargeOn() ? ` · cercle ${Math.round((rr / t.r) * 100)} %` : '';
  if (!bolt && rr < R_SNAP && W.length + WW.length === 1) L.unshift(`<span class="ln g">🎯 ${esc((W[0] || WW[0]).name)} seul</span>`);
  return {
    html: `<span class="hd">${bolt ? '⚡ Punir ici' : '✨ Bénir ici'}<i>−${gestCost(t, rr)} foi${sz}</i></span>${L.slice(0, 6).join('')}${chargeOn() ? '' : '<span class="ln m">maintenez pour régler la taille</span>'}`,
    ko
  };
}
function envAim(tool, p) {
  for (const pg of cochons) {
    const hs = pg.house;
    if (hs.prog > 0 && hs.p.dot(p) > Math.cos(0.04)) {
      if (tool === 'bolt') return hs.t === 'brique' ? 'la brique résiste' : `détruit la maison de ${PIGT[hs.t].n}`;
      if (tool === 'bless') return hs.prog < 1 ? 'aide à bâtir la maison' : 'répare et rassure';
    }
  }
  {
    const pg = cochons.find(x => x.alive && !x.in && x.p.dot(p) > Math.cos(0.06));
    if (pg) return tool === 'bless' ? `rassure ${pg.name} (méfiant, bâtit vite)` : tool === 'bolt' ? `foudroie ${pg.name}` : '';
  }
  {
    const lv = [...moutons, ...loups].find(s => s.love && !Animal.estMort(s) && !Animal.estMort(s.love) && s.p.dot(p) > Math.cos(0.05));
    if (lv && (tool === 'bless' || tool === 'bolt')) {
      const o = lv.love;
      const heir = lv.wolf
        ? ''
        : [...new Set([...(lv.tr || []), ...(o.tr || [])])]
            .filter(k => TRAITS[k].good)
            .map(k => TRAITS[k].i)
            .join('');
      if (tool === 'bless')
        return lv.elope > 0
          ? `ramène ${lv.name} et ${o.name} : fin heureuse`
          : lv.wolf
            ? `bénit ${lv.name} et ${o.name} : un louveteau`
            : `${o.col !== lv.col ? 'unit' : 'bénit'} ${lv.name} et ${o.name} : un agneau béni${heir ? ' ' + heir : ''}`;
      if (lv.wolf)
        return lv.p.dot(p) > Math.cos(0.06) || o.p.dot(p) > Math.cos(0.06)
          ? `foudroie ${lv.name} (pour interdire leur amour, frappez à côté)`
          : `amour interdit pour ${lv.name} et ${o.name}`;
      if (!lv.wolf)
        return lv.elope > 0
          ? 'foudroie les fugitifs…'
          : lv.frus
            ? `${lv.name} et ${o.name} vont s’enfuir ensemble !`
            : `amour interdit pour ${lv.name} et ${o.name}`;
    }
  }
  const h = Planete.altitude(p),
    st = Sphere.plusProche(averses, p, 0.09, () => true);
  if (tool === 'bolt' && !st) {
    if (lesBarrages.site && p.dot(lesBarrages.site) > Math.cos(0.08) && lesBarrages.prog > 0.15)
      return 'brise le barrage : du bois flotté, mais adieu l’étang';
    if (corbeaux.some(k => k.p.dot(p) > Math.cos(0.045))) return 'foudroie les corbeaux (les autres fuient)';
    if (corbeaux.some(k => k.p.dot(p) > Math.cos(0.6))) return 'effraie les corbeaux : ils fuient 40 s';
    if (castors.some(b => b.p.dot(p) > Math.cos(0.06))) return 'foudroie le castor';
    if (h > NIVEAU_DES_TERRES && biomes.dessin(p) && !zoneAt('oasis', p)) return 'vitrifie le sable : de la pierre';
  }
  if (tool === 'bless' && !st) {
    if (corbeaux.some(k => k.p.dot(p) > Math.cos(0.12))) return 'nourrit les corbeaux : ils sèment au lieu de piller';
    if (
      lesBarrages.site &&
      (p.dot(lesBarrages.site) > Math.cos(0.1) || p.dot(lesBarrages.w) > Math.cos(0.1) || castors.some(b => b.p.dot(p) > Math.cos(0.08)))
    )
      return lesBarrages.done ? 'fait reverdir l’étang des castors' : 'les castors bâtissent deux fois plus vite';
    if (h < 0 && zones.some(z => z.k === 'crack' && z.p.dot(p) > Math.cos(0.15))) return 'ressoude la glace';
    if (Planete.estPolaire(p)) return biomes.aurT > 0 ? '' : 'aurore boréale : apaise la colère';
    if (h > NIVEAU_DES_TERRES && biomes.dessin(p)) return zoneAt('oasis', p) ? 'fait fleurir l’oasis' : 'fait jaillir une oasis';
  }
  if (tool === 'bless' && !st && h > NIVEAU_DES_TERRES && !biomes.dessin(p)) {
    const tr = arbres.some(t => t.amt >= 1 && !t.burnt && !(t.fire > 0) && t.p.dot(p) > Math.cos(0.07));
    if (tr) return corbeaux.length ? 'fait fructifier : attire les corbeaux, les castors l’épargnent' : 'fait fleurir l’arbre';
    if (lapins.length && herbes.some(g => g.p.dot(p) > Math.cos(0.08))) return 'fait fleurir le pré : attire les lapins';
  }
  if (tool === 'bolt') {
    if (st) return st.thunder > 0 ? 'l’orage gronde déjà' : 'déchaîne un orage (grêle !)';
    if (h < 0) return Planete.estGelee(p) ? 'fend la glace' : 'évapore l’eau : un nuage de pluie';
    if (h > SUMMIT) return 'provoque un éboulement';
  }
  if (tool === 'bless') {
    if (catastrophes.blaze && p.dot(catastrophes.blaze.c.p) > Math.cos(0.16)) return 'protège le village des flammes';
    if (flood && p.dot(flood.p) > flood.cr) return 'fait refluer la crue';
    if (st) return 'fait pleuvoir ici';
    if (h < 0) return Planete.estGelee(p) ? '' : ecosysteme.si === 3 ? 'pont de glace' : 'calme les eaux : on y nage sans danger';
    if (h > SUMMIT) return zoneAt('spring', p) ? 'la source coule déjà' : 'fait jaillir une source';
    if (zones.length && zoneAt('desert', p)) return 'fait reculer le désert';
    if (ecosysteme.snow > 0.5 && !arbres.some(t => t.p.dot(p) > Math.cos(0.07))) return 'fait fondre la neige';
  }
  return '';
}

function envBolt2(p) {
  const h = Planete.altitude(p),
    st = Sphere.plusProche(averses, p, 0.09, () => true);
  if (!st && lesBarrages.site && p.dot(lesBarrages.site) > Math.cos(0.08) && damBreak()) return true;
  if (st) {
    if (st.thunder > 0) {
      st.thunder += 8;
      return true;
    }
    st.thunder = 26;
    st.god = true;
    st.hold = 26;
    st.water = 1;
    natAdd('eau', 0.12);
    natAdd('feu', 0.03);
    onomatopee('GRRROOOOM !', p, '#fff27a', 1.5);
    ecrireAuJournal('Votre foudre déchaîne le nuage : orage, grêle et éclairs ! Les champs souffrent.');
    return true;
  }
  if (h < 0) {
    if (Planete.estGelee(p)) {
      mkZone('crack', p, 0.07, 60, 10);
      ach('glace');
      onomatopee('CRAAAC !', p, '#cfe6ff', 1.4);
      lancerGerbe(0, p, ['#ffffff', '#bfe8ff', '#6fa8ff'], 18, 1.2, 1.4, 1, 0.06, 2);
      ecrireAuJournal('La glace se fend : qui marche dessus tombe à l’eau. Piège à loups… ou à moutons.');
      return true;
    }
    const tg = colonies.length ? colonies.reduce((a, c) => (c.p.dot(p) > a.p.dot(p) ? c : a)) : null;
    const s2 = makeStorm(p, { water: 1, life: 150, evap: true });
    s2.v = (tg ? tangentTo(p, tg.p) : Sphere.capAuHasard(p)).multiplyScalar(0.02);
    natAdd('eau', 0.14);
    onomatopee('FSSSHHH !', p, '#e8f6ff', 1.3);
    for (let i = 0; i < 4; i++) lancerGerbe(0, p, ['#ffffff', '#dfe9f5'], 8, 0.5, 2.4, 2, 0.1, -1.2);
    ecrireAuJournal(`La foudre fait bouillir l'eau : un nuage se forme et file pleuvoir${tg ? ` vers ${tg.name}` : ' sur les terres'}`);
    return true;
  }
  if (h > SUMMIT) {
    let k = 0;
    for (const s of moutons)
      if (s.alive && s.p.dot(p) > Math.cos(0.07)) {
        kill(s, 'eboulement');
        k++;
      }
    for (const w of loups) if (!w.gone && w.p.dot(p) > Math.cos(0.07)) killWolf(w, 'eboulement');
    for (const b of lapins) if (b.alive && b.p.dot(p) > Math.cos(0.07)) b.alive = false;
    for (let i = 0; i < 2; i++) {
      const q = Sphere.autourDe(p, 0.08, q => Planete.altitude(q) > 0.02, 10);
      if (q) addRes(rochers, MAXR, q, rnd(1.5, 3));
    }
    for (let i = 0; i < 3; i++) lancerGerbe(0, p, ['#bdb6aa', '#8f887e', '#6b6458'], 12, 1.6, 1.2, 1.4, 0.09, 3);
    natAdd('sol', 0.08);
    onomatopee('ÉBOULEMENT !', p, '#d8d2c8', 1.4);
    ecrireAuJournal(`Le sommet s'effondre${k ? ` : ${plural(k, 'mouton')} sous les pierres` : ''} — de la pierre à tailler en contrebas`);
    return false;
  }
  if (h > NIVEAU_DES_TERRES && biomes.dessin(p) && !zoneAt('oasis', p) && !arbres.some(t => t.p.dot(p) > Math.cos(0.05))) return vitrify(p);
  return false;
}
function thunderTick(s, dt, h) {
  s.thunder -= dt;
  s.hold = Math.max(s.hold, 0.5);
  s.water = Math.max(s.water, 0.5);
  if (h < 0) return;
  for (const g of herbes)
    if (g.p.dot(s.p) > Math.cos(0.2)) {
      g.amount = Math.max(0, g.amount - dt * 0.03);
    }
  for (const c of colonies)
    if (c.field && c.field.sown && c.field.p.dot(s.p) > Math.cos(0.24)) {
      c.field.g = Math.max(0, c.field.g - dt * 0.012);
      if (Math.random() < dt * 0.4) onomatopeeLegere('GRÊLE !', c.field.p, '#e8f6ff', 3);
    }
  if (Math.random() < dt * 4) lancerParticule(0, surf(s.p, 1.6 + Math.random()), s.p, 0.8, -0.5, 0.7, 0.05, '#ffffff', 3);
  if (Math.random() < dt * 0.35) {
    const q = Sphere.autourDe(s.p, 0.18, Planete.estTerre, 6);
    if (!q) return;
    fxBolt(q);
    onomatopeeLegere('BRAOUM !', q, '#fff27a', 1);
    for (const x of moutons) if (x.alive && x.p.dot(q) > Math.cos(0.015)) kill(x, 'foudre');
    const t = Sphere.plusProche(arbres, q, 0.04, t => t.amt >= 1 && !(t.fire > 0));
    if (t && Math.random() < 0.3) {
      t.wet = 0;
      ignite(t, true);
    }
  }
}

/* La balance de la Nature : 5 jauges qui montent quand le dieu (ou le troupeau) dérègle le système */
const NATK = ['feu', 'eau', 'vie', 'col', 'sol'];
const NATD = {
  feu: {
    n: 'Feu',
    c: '#e0602f',
    why: 'arbres foudroyés, incendies, forêt rasée',
    risk: 'GRAND INCENDIE : le feu entre dans un village, puis la sécheresse',
    omen: 'le ciel rougit, la cendre tombe sur les prés'
  },
  eau: {
    n: 'Eau',
    c: '#2f7fd8',
    why: 'eau évaporée par la foudre, pluies forcées, orages divins, sources',
    risk: 'DÉLUGE : une crue engloutit un village',
    omen: 'les grenouilles coassent sans arrêt, les rivières gonflent'
  },
  vie: {
    n: 'Vie',
    c: '#3fa24a',
    why: 'lapins bénis, trop de lapins, pas assez de loups pour les chasser',
    risk: 'PULLULATION : les lapins rasent les prés et les champs',
    omen: 'les terriers grouillent, l’herbe est rongée jusqu’à la racine'
  },
  col: {
    n: 'Colère',
    c: '#7a4bc4',
    why: 'moutons punis ou foudroyés, prières déçues (bénir apaise)',
    risk: 'SCHISME : une partie du troupeau renie son dieu et s’en va',
    omen: 'les moutons murmurent contre leur dieu'
  },
  sol: {
    n: 'Sol',
    c: '#a0703a',
    why: 'surpâturage, prés morts, éboulements',
    risk: 'DÉSERT : plus rien ne repousse autour d’un village',
    omen: 'la terre se craquelle, la poussière vole'
  }
};
const NAT = { feu: 0, eau: 0, vie: 0, col: 0, sol: 0, omen: {}, t0: 0 };
class Catastrophes {
  blaze = null;
  drought = 0;
  plague = 0;
  cdT = 0;
  n = 0;

  bless2(p) {
    const h = Planete.altitude(p);
    if (this.blaze && p.dot(this.blaze.c.p) > Math.cos(0.16)) {
      const b = this.blaze;
      b.vil = 0;
      b.ext = 10;
      for (const f of fires) if (f.p.dot(b.c.p) > Math.cos(0.3)) f.fire = 0;
      onomatopee('SAUVÉS !', b.c.p, '#cfe6ff', 1.3);
      ecrireAuJournal(`Votre bénédiction protège ${b.c.name} des flammes… pour un temps`, b.c);
      return true;
    }
    if (flood && p.dot(flood.p) > flood.cr) {
      if ((flood.need || 0) > 1 && flood.ph !== 'down') {
        flood.need--;
        onomatopee(`ENCORE ${flood.need} !`, p, '#9adfff', 1.2);
        ecrireAuJournal(`L'eau résiste : encore ${flood.need} bénédiction${flood.need > 1 ? 's' : ''}`);
        return true;
      }
      if (flood.ph !== 'down') {
        flood.ph = 'down';
        flood.t = 0;
      }
      flood.k = 2.2;
      onomatopee('REFLUE !', p, '#9adfff', 1.3);
      ecrireAuJournal('Votre bénédiction apaise les eaux : la crue reflue');
      return true;
    }
    const st = Sphere.plusProche(averses, p, 0.09, s => !(s.thunder > 0));
    if (st) {
      st.god = true;
      st.hold = 15;
      st.water = Math.max(st.water, 0.8);
      natAdd('eau', 0.06);
      onomatopee('PLIC PLOC !', p, '#9adfff', 1.2);
      ecrireAuJournal('Votre bénédiction fait crever le nuage : il pleut ici');
      return true;
    }
    if (h < 0) {
      {
        const cz = zones.filter(z => z.k === 'crack' && z.p.dot(p) > Math.cos(0.15));
        if (cz.length) {
          zones = zones.filter(z => !cz.includes(z));
          onomatopee('LA GLACE SE RESSOUDE', p, '#e8f6ff', 1.2);
          lancerGerbe(0, p, ['#ffffff', '#e8f6ff'], 14, 0.8, 1.2, 1.2, 0.05, 0.5);
          ecrireAuJournal('Votre bénédiction referme les crevasses : la banquise tient de nouveau');
          return true;
        }
      }
      if (Planete.estGelee(p)) return Planete.estPolaire(p) ? aurora(p) : false;
      if (ecosysteme.si === 3) {
        mkZone('bridge', p, 0.07, 70, 9);
        onomatopee('PONT DE GLACE !', p, '#e8f6ff', 1.2);
        ecrireAuJournal("L'eau gèle sous votre bénédiction : un pont de glace… que les loups emprunteront aussi");
      } else {
        mkZone('calm', p, 0.09, 45, 8);
        onomatopee('CALME…', p, '#bfe8ff', 1.1);
        ecrireAuJournal('Les eaux se calment : ici, on nage sans se noyer (un moment)');
      }
      lancerGerbe(0, p, ['#ffffff', '#bfe8ff'], 14, 0.8, 1.2, 1.2, 0.05, 0.5);
      return true;
    }
    if (h > SUMMIT) {
      if (zoneAt('spring', p)) return false;
      if (zones.filter(z => z.k === 'spring').length >= 4) {
        ecrireAuJournal('Trop de sources déjà : la montagne ne donne plus d’eau.');
        return false;
      }
      mkZone('spring', p, 0.1, 1e9, 6);
      natAdd('eau', 0.05);
      onomatopee('SOURCE !', p, '#6cc8ff', 1.3);
      lancerGerbe(0, p, ['#6cc8ff', '#ffffff'], 18, 0.7, 2, 1.4, 0.05, 2);
      ecrireAuJournal('Une source jaillit du sommet : les prés en contrebas resteront verts, même l’été');
      return true;
    }
    if (h > NIVEAU_DES_TERRES && Planete.estPolaire(p)) return aurora(p);
    if (h > NIVEAU_DES_TERRES && biomes.dessin(p) && !zoneAt('oasis', p)) return oasis(p);
    const dz = zones.length && zoneAt('desert', p);
    if (dz) {
      dz.t -= 60;
      onomatopee('ÇA REVERDIT ?', p, '#9be07a', 1.1);
      ecrireAuJournal(`Le désert recule un peu (encore ${Math.max(0, Math.round(dz.t))} s)`);
    }
    if (ecosysteme.snow > 0.5) {
      let m = 0;
      for (const g of herbes)
        if (g.p.dot(p) > Math.cos(0.09)) {
          g.amount = Math.max(g.amount, 0.8);
          g.wet = 30;
          m++;
        }
      if (m) {
        onomatopee('ÇA FOND !', p, '#cfe6ff', 1);
        ecrireAuJournal('La neige fond sous votre bénédiction : un peu d’herbe pour l’hiver');
      }
    }
    return false;
  }

  declencher(k) {
    if (mode === 'cozy') return;
    this.n++;
    compteurs.cats = (compteurs.cats || 0) + 1;
    const near = (c, list, a) => list.filter(o => o.p.dot(c.p) > Math.cos(a)).length;
    if (k === 'feu') {
      const c = colonies.reduce((a, c) => (near(c, arbres, 0.35) > near(a, arbres, 0.35) ? c : a));
      this.blaze = { c, t: 55, vil: 0, ext: 0, razed: false };
      const ts = arbres
        .filter(t => t.amt >= 0.3 && !(t.fire > 0) && t.p.dot(c.p) > Math.cos(0.4))
        .sort((a, b) => b.p.dot(c.p) - a.p.dot(c.p))
        .slice(0, 6);
      for (const t of ts) {
        t.wet = 0;
        ignite(t, true);
      }
      for (const g of herbes.filter(g => g.p.dot(c.p) > Math.cos(0.3)).slice(0, 4)) {
        g.wet = 0;
        ignite(g);
      }
      onomatopee('GRAND INCENDIE !', c.p, '#ff4a1f', 1.8);
      announce(`Grand incendie autour de ${c.name} !`);
      ecrireAuJournal(
        `GRAND INCENDIE ! Trop de feu a desséché la terre : les flammes courent vers ${c.name}. Bénissez le village pour le protéger, la pluie aide.`,
        { ui: '#e0602f' }
      );
    } else if (k === 'eau') {
      const c = colonies.reduce((a, c) =>
        (c.water ? 0 : 1) + Planete.altitude(c.p) * 10 < (a.water ? 0 : 1) + Planete.altitude(a.p) * 10 ? c : a
      );
      const top = Planete.altitude(c.p) + 0.03;
      flood = { c, p: c.p.clone(), r: 0.3, cr: Math.cos(0.3), lvl: 0, top, ph: 'up', t: 0, k: 1, sub: new Map() };
      const st = makeStorm(c.p, { water: 1, god: true, hold: 45, life: 90 });
      st.thunder = 20;
      onomatopee('DÉLUGE !', c.p, '#2f7fd8', 1.8);
      announce(`Déluge sur ${c.name} !`);
      ecrireAuJournal(
        `DÉLUGE ! Toute l'eau arrachée à la mer retombe d'un coup : la crue monte vers ${c.name}. Bénissez l'eau pour la faire refluer.`,
        { ui: '#2f7fd8' }
      );
    } else if (k === 'vie') {
      this.plague = 90;
      let n = 0;
      for (const c of colonies)
        for (let i = 0; i < 10; i++) {
          const q = Sphere.autourDe(c.p, 0.32, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.1), 10);
          if (q) {
            const r = makeRabbit(q, 50);
            if (r) {
              r.hunger = 0.5;
              n++;
            }
          }
        }
      if (colonies[0]) onomatopee('PULLULATION !', colonies[0].p, '#c8a27a', 1.6);
      announce('Pullulation de lapins !');
      ecrireAuJournal(
        `PULLULATION ! Trop de vie sans prédateurs : ${n} lapins surgissent et rongent prés et champs. Les loups, eux, auraient su quoi faire…`,
        { ui: '#3fa24a' }
      );
    } else if (k === 'col') {
      const ci = colonies.reduce((a, c, i) => ((c.wrath || 0) > (colonies[a].wrath || 0) ? i : a), 0),
        c = colonies[ci];
      const adults = moutons.filter(s => s.alive && s.col === ci && s.grow >= 1 && !s.prophet && !s.exile).sort(() => Math.random() - 0.5),
        n = Math.max(c.pop >= 3 ? 1 : 0, Math.floor(c.pop / 3));
      for (const s of adults.slice(0, n)) {
        s.exile = 30;
        s.exTg =
          Sphere.autourDe(Sphere.decaler(c.p, 1.2, rnd(0, TAU), new V3()), 0.4, Planete.estTerre, 30) ||
          Sphere.autourDe(c.p, 0.9, Planete.estTerre, 30) ||
          c.p.clone();
        s.tg = null;
      }
      c.piety = Math.max(0, c.piety - 0.3);
      c.rites.clear();
      c.taboos.clear();
      c.wrath = 0;
      c.totem = null;
      buildHome(c);
      compteurs.exiles = (compteurs.exiles || 0) + n;
      onomatopee('SCHISME !', c.p, '#7a4bc4', 1.8);
      announce(`Schisme à ${c.name} !`);
      ecrireAuJournal(
        `SCHISME ! Trop de colère : ${plural(n, 'mouton')} de ${c.name} renient leur dieu et s'en vont. Les rites sont oubliés, la piété s'effondre.`,
        { ui: '#7a4bc4' }
      );
    } else if (k === 'sol') {
      const c = colonies.reduce((a, c) => (c.pop / (1 + near(c, herbes, 0.35)) > a.pop / (1 + near(a, herbes, 0.35)) ? c : a));
      mkZone('desert', Sphere.decaler(c.p, 0.1, rnd(0, TAU), new V3()), 0.26, 240, 22);
      onomatopee('DÉSERT !', c.p, '#c9a46b', 1.8);
      announce(`Le désert s'étend autour de ${c.name}`);
      ecrireAuJournal(
        `DÉSERT ! Trop de bouches pour trop peu d'herbe : le sol s'épuise autour de ${c.name}. Plus rien n'y pousse avant longtemps ; la pluie et vos bénédictions le font reculer.`,
        { ui: '#a0703a' }
      );
    }
    camN.copy(camera.position).normalize();
  }

  battre(dt) {
    if (this.drought > 0 && (this.drought -= dt) <= 0)
      ecrireAuJournal('La sécheresse prend fin : les nuages crèvent à nouveau sur les terres.');
    if (this.plague > 0) {
      for (const c of colonies)
        if (c.field && c.field.sown) {
          const n = lapins.filter(r => r.p.dot(c.field.p) > Math.cos(0.16)).length;
          if (n) {
            c.field.g = Math.max(0, c.field.g - n * 0.006 * dt);
            c.field.stock = Math.max(0, (c.field.stock || 0) - n * 0.05 * dt);
          }
        }
      if ((this.plague -= dt) <= 0) {
        this.plEnd = T;
        ecrireAuJournal('La pullulation retombe : sans herbe, les lapins en trop dépérissent.');
        for (const r of lapins.slice(24)) r.hunger = 1.58;
      }
    }
    const b = this.blaze;
    if (b) {
      b.t -= dt;
      if (b.ext > 0) b.ext -= dt;
      if (!b.razed && b.ext <= 0 && fires.some(f => f.p.dot(b.c.p) > Math.cos(protR(b.c) + 0.12))) {
        b.vil += dt;
        if (b.vil === dt) ecrireAuJournal(`Le feu atteint ${b.c.name} ! Bénissez le village, vite !`, b.c);
        if (b.vil > 6) {
          b.razed = true;
          razeColony(b.c, 'feu');
        }
      }
      if (b.t <= 0 || (!fires.length && b.t < 45)) {
        this.blaze = null;
        this.drought = 120;
        ecrireAuJournal(
          'Après le grand feu, la SÉCHERESSE : les nuages ne crèvent plus sur les terres pendant deux minutes, l’herbe jaunit.',
          { ui: '#e0a030' }
        );
      }
    }
    if (flood) {
      for (const g of herbes)
        if (inFlood(g.p)) {
          g.amount = Math.max(0, g.amount - 0.08 * dt);
          g.hp -= 0.04 * dt;
        }
      for (const c of colonies) {
        if (Planete.altitude(c.p) < flood.lvl && c.p.dot(flood.p) > flood.cr) {
          const v = (flood.sub.get(c) || 0) + dt;
          flood.sub.set(c, v);
          if (v === dt) ecrireAuJournal(`L'eau entre dans ${c.name} ! Bénissez la crue pour la faire refluer.`, c);
          if (v > 6 && !c.razedF) {
            c.razedF = 1;
            razeColony(c, 'eau');
          }
        }
      }
    }
  }

  dessiner(dt) {
    const b = this.blaze;
    if (b && b.vil > 0 && !b.razed)
      for (const x of b.c.blds)
        if (Math.random() < dt * 6)
          lancerParticule(0, surf(x.p, 0.2 + Math.random() * 0.4), x.p, 0.3, 1.4, 0.9, 0.14, pick(['#ff6a1f', '#ffb13b', '#ffe14a']), -1.6);
    if (!flood) return;
    const f = flood;
    f.t += dt;
    if (f.ph === 'up') {
      f.lvl = Math.min(f.top, f.lvl + (dt * f.top) / 28);
      if (f.lvl >= f.top && f.t > 28) {
        f.ph = 'hold';
        f.t = 0;
      }
    } else if (f.ph === 'hold') {
      if (f.t > 30) {
        f.ph = 'down';
        f.t = 0;
      }
    } else {
      f.lvl -= ((dt * f.top) / 26) * (f.k || 1);
      if (f.lvl <= 0) {
        let n = 0;
        for (let i = 0; i < 8 && n < 3; i++) {
          const q = Sphere.autourDe(
            f.p,
            f.r * 0.9,
            q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 && Planete.altitude(q) < f.top,
            10
          );
          if (q) {
            addSoil(q, 1);
            const so = soils[soils.length - 1];
            if (so) so.t = Math.max(so.t, 20);
            n++;
          }
        }
        ecrireAuJournal(`La crue se retire${n ? ' et laisse un limon fertile : du blé y poussera' : ''}.`);
        for (const c of colonies) c.razedF = 0;
        flood = null;
        if (floodMesh) {
          scene.remove(floodMesh);
          floodMesh.geometry.dispose();
          floodMesh = null;
        }
        return;
      }
    }
    if (!floodMesh) {
      const g = new THREE.SphereGeometry(1, 56, 14, 0, TAU, 0, f.r);
      floodMesh = new THREE.Mesh(g, floodMat);
      floodMesh.quaternion.setFromUnitVectors(UP, f.p);
      scene.add(floodMesh);
    }
    floodMesh.scale.setScalar(R * (1 + Math.max(0, f.lvl)) + 0.01);
    floodMesh.visible = f.lvl > 0.002;
    floodMat.opacity = 0.72 + 0.1 * Math.sin(T * 3);
    if (Math.random() < dt * 3) {
      const q = Sphere.autourDe(f.p, f.r, inFlood, 4);
      if (q) lancerParticule(0, surf(q, 0.05), q, 0.2, 0.5, 0.6, 0.05, '#e8f6ff', 1.5);
    }
  }
}
const catastrophes = new Catastrophes();
function natAdd(k, v) {
  NAT[k] = clamp(NAT[k] + v, 0, 1.2);
}
const natCol = v => (v < 0.45 ? '#5bb24a' : v < 0.75 ? '#f0b429' : '#e0452f');
function natHtml() {
  return `<span class="nat" title="La balance de la Nature : quand une jauge déborde, la nature se venge">${NATK.map(k => {
    const v = clamp(NAT[k], 0, 1),
      D = NATD[k],
      pc = Math.round(v * 20) * 5;
    return `<span class="ng${v >= 0.6 ? ' hot' : ''}" title="${esc(`${D.n} : ${pc} %. Monte avec : ${D.why}. À 100 % : ${D.risk}.`)}"><b style="color:${D.c}">${D.n[0]}</b><i><u style="width:${pc}%;background:${natCol(v)}"></u></i></span>`;
  }).join('')}</span>`;
}
function natTick(dt) {
  if (!NAT.t0) NAT.t0 = Math.max(10, arbres.length);
  if (fires.length) natAdd('feu', Math.min(0.012, fires.length * 0.0012) * dt);
  if (arbres.length < NAT.t0 * 0.45) natAdd('feu', 0.003 * dt);
  const rb = lapins.length,
    wn = loups.filter(w => !w.gone).length;
  if (catastrophes.plague <= 0 && T > (catastrophes.plEnd || 0) + 60) {
    if (rb > 30) natAdd('vie', (rb - 30) * 0.0005 * dt);
    if (rb > 22 && wn < 2) natAdd('vie', 0.002 * dt);
  }
  if (herbes.length < 22) natAdd('sol', (22 - herbes.length) * 0.0003 * dt);
  if (moutons.length > herbes.length * 1.4 + 10) natAdd('sol', 0.0015 * dt);
  if (averses.length > 6) natAdd('eau', 0.002 * dt);
  const dec = {
    feu: ecosysteme.si === 3 ? 0.008 : 0.004,
    eau: 0.0035,
    vie: ecosysteme.si === 3 ? 0.007 : 0.003,
    col: 0.003,
    sol: ecosysteme.si === 0 ? 0.006 : 0.003
  };
  for (const k of NATK) NAT[k] = Math.max(0, NAT[k] - dec[k] * dt);
  for (const c of colonies) if (c.wrath) c.wrath = Math.max(0, c.wrath - 0.004 * dt);
  for (const k of NATK) {
    if (NAT[k] >= 0.6 && !NAT.omen[k]) {
      NAT.omen[k] = 1;
      omen(k);
    }
    if (NAT[k] < 0.45) NAT.omen[k] = 0;
  }
  if (catastrophes.cdT > 0) catastrophes.cdT -= dt;
  const k = NATK.find(k => NAT[k] >= 1);
  if (k) {
    if (mode === 'sandbox' && commence && T > 120 && catastrophes.cdT <= 0 && colonies.length) {
      NAT[k] = 0.3;
      NAT.omen[k] = 0;
      catastrophes.cdT = 150;
      catastrophes.declencher(k);
    } else NAT[k] = Math.min(NAT[k], 0.98);
  }
  for (const z of zones) {
    if (z.t < 1e8) z.t -= dt;
    if (z.k === 'spring') {
      rainOn(z.p, z.r, false);
      if (Math.random() < 0.5) lancerGerbe(0, z.p, ['#6cc8ff', '#ffffff'], 3, 0.4, 1.2, 0.8, 0.04, 2);
    }
  }
  if (zones.some(z => z.t <= 0))
    zones = zones.filter(z => {
      if (z.t > 0) return true;
      if (z.k === 'desert') ecrireAuJournal('Le désert s’efface : l’herbe peut revenir');
      return false;
    });
  catastrophes.battre(dt);
}
function omen(k) {
  if (mode === 'cozy') return;
  const D = NATD[k],
    c = colonies.length ? pick(colonies) : null;
  ecrireAuJournal(`Présage — ${D.omen}. ${D.n} déréglé (${D.why}). Si ça continue : ${D.risk}.`, { ui: D.c });
  announce(`Présage : ${D.omen}…`);
  if (c) {
    onomatopee('PRÉSAGE…', c.p, D.c, 1.2);
    const cl = {
      feu: ['#6b6b6b', '#3a3230', '#ff8a3c'],
      eau: ['#6fa8ff', '#3c8a3c'],
      vie: ['#c8a27a', '#9be07a'],
      col: ['#4a3a6b', '#2b2238'],
      sol: ['#c9a46b', '#a08850']
    }[k];
    for (let i = 0; i < 3; i++) lancerGerbe(0, c.p, cl, 14, 1.4, 1.6, 2, 0.07, 0.4);
  }
}

function razeColony(c, why) {
  if (c.razed && T - c.razed < 40) return;
  c.razed = T;
  const nb = c.blds.length;
  for (let i = mills.length; i--;) {
    let o = mills[i];
    while (o.parent) o = o.parent;
    if (o === c.g) mills.splice(i, 1);
  }
  c.blds = [];
  for (const k in c.bld) c.bld[k] = 0;
  c.site = null;
  c.palHp = 0;
  c.totem = null;
  for (const k in c.res) c.res[k] = Math.floor(c.res[k] * 0.15);
  c.field = null;
  c.era = Math.max(0, c.era - 1);
  buildHome(c);
  compteurs.razed = (compteurs.razed || 0) + 1;
  for (let i = 0; i < 4; i++)
    lancerGerbe(
      0,
      c.p,
      why === 'feu' ? ['#3a3230', '#6b6b6b', '#ff8a3c', '#ffb13b'] : ['#6fa8ff', '#ffffff', '#6b4524'],
      16,
      1.6,
      1.8,
      2,
      0.1,
      1.5
    );
  onomatopee('RASÉ !', c.p, '#ff4a2f', 2);
  announce(`${c.name} est rasée !`);
  ecrireAuJournal(
    why === 'feu'
      ? `${c.name} est rasée par les flammes${nb ? ` (${plural(nb, 'bâtiment')} perdu${nb > 1 ? 's' : ''})` : ''}. Leçon : chaque arbre foudroyé dessèche la terre ; trop de feu, et plus rien ne l'arrête. Les savoirs, eux, restent.`
      : `${c.name} est engloutie par la crue${nb ? ` (${plural(nb, 'bâtiment')} perdu${nb > 1 ? 's' : ''})` : ''}. Leçon : l'eau que la foudre arrache à la mer retombe toujours quelque part. Les savoirs, eux, restent.`,
    c
  );
}

const floodMat = Forme.matiereBD({ color: '#4f9be0', transparent: true, opacity: 0.82 });
let floodMesh = null;
