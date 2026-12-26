/** La planète : son relief, ses eaux, et ce qui convient à chacun. Tout se demande en un lieu, un vecteur unitaire. */
class Planete {
  static altitude(p) {
    if (!p) return 0;
    if (ilF) return ilF(p, relief.hauteurAuRepos(p));
    return relief.hauteurAuRepos(p);
  }

  static rayonDuSol(p) {
    return R * (1 + Math.max(Planete.altitude(p), 0));
  }

  static estPolaire(q) {
    return Math.abs(q.y) > POLE;
  }

  static estGelee(q) {
    const h = Planete.altitude(q);
    if (h > NIVEAU_DES_TERRES) return false;
    if (zones.length && zoneAt('crack', q)) return false;
    if (Planete.estPolaire(q)) return true;
    if (h <= -0.035) return false;
    return ecosysteme.frozen || (zones.length > 0 && !!zoneAt('bridge', q));
  }

  static estTerre(q) {
    return (Planete.altitude(q) > NIVEAU_DES_TERRES || Planete.estGelee(q)) && !(relief.on && Planete.estTropRaide(q));
  }

  static estDesert(q) {
    return (biomes.dessin(q) || (zones.length > 0 && !!zoneAt('desert', q))) && !(zones.length && zoneAt('oasis', q));
  }

  static estTropRaide(q) {
    const h = mtAt(relief.h, q.x, q.y, q.z);
    return (
      (h > 0.03 && (h > 0.23 || Planete.pente(q) > 0.8)) ||
      (ruisseaux.L.length > 0 && !!Planete.lacEn(q, -0.003)) ||
      (ruisseauxVivants.v > 0.05 && eaIn(q, -0.003)) ||
      (!!ruisseauxVivants.o && lesBarrages.prog > 0.1 && q.distanceTo(ruisseauxVivants.o.p) < 0.036)
    );
  }

  static pente(q) {
    return mtAt(relief.sl, q.x, q.y, q.z);
  }

  static estMouille(q, m) {
    return ruisseaux.on ? Planete.distanceAuRuisseau(q) < m || !!Planete.lacEn(q, m) : !!(ruisseaux.L.length && Planete.lacEn(q, m));
  }

  static lacEn(q, m = 0) {
    for (const l of ruisseaux.L) if (ruisseaux.distanceAuLac(l, q) < 1 + m / l.r) return l;
    return null;
  }

  static distanceAuRuisseau(q) {
    _ruO = null;
    if (!ruisseaux.nb) return 9;
    const L = ruisseaux.nb[ruisseaux.caseDe(q)];
    if (!L) return 9;
    let b = 9;
    for (const o of L) {
      const d = q.distanceTo(o.p) - ((o.w || o.w0) / R) * (1 + 0.9 * (o.r.ov || 0));
      if (d < b) {
        b = d;
        _ruO = o;
      }
    }
    if (ruisseauxVivants.v > 0.05) b = Math.min(b, eaD(q));
    return b;
  }

  static bruitDeForet(p) {
    return noise(p.x * 3 + 40, p.y * 3 + 2, p.z * 3 + 17);
  }

  /* quel pays est-ce, là-bas ? */
  static pays(q) {
    if (jungle.on && Sphere.distance(q, jungle.c) < 0.2) return 'jungle';
    if (Planete.estPolaire(q)) return Planete.altitude(q) < 0 && ecosysteme.freeze < 0.3 ? 'mer' : 'glace';
    if (Planete.altitude(q) < -0.004) return 'mer';
    if (ruisseaux.on && Planete.lacEn(q)) return 'eau';
    if (Planete.altitude(q) > 0.13) return 'mont';
    if (savaneEtLagune.on && savaneEtLagune.G && savaneEtLagune.G.c && Sphere.distance(q, savaneEtLagune.G.c) < 0.24) return 'savane';
    if (Planete.estDesert(q)) return 'sable';
    return Planete.bruitDeForet(q) > 0.08 ? 'foret' : 'herbe';
  }

  static paysDuSousSol(p) {
    const k = Planete.pays(p);
    return k === 'herbe' && bushAustralien.on && bushAustralien.c && Sphere.distance(p, bushAustralien.c) < 0.22 ? 'rouge' : k;
  }

  static pleut(p) {
    return (
      averses.some(s => s.raining && s.p.dot(p) > Math.cos(0.17)) ||
      orages.entrer(p, 'blizzard') ||
      orages.entrer(p, 'orage') ||
      orages.entrer(p, 'bruine') ||
      orages.entrer(p, 'neige')
    );
  }

  static estEnneige(q) {
    return Planete.estPolaire(q) || (eauDuMonde.te - 3.1 * Math.max(0, Planete.altitude(q)) < 0 && climats.aleatoire(q) < 0.5);
  }

  static convientAuxCerfs(q) {
    const h = Planete.altitude(q);
    return (
      h > 0.02 &&
      h < 0.12 &&
      !Planete.estPolaire(q) &&
      !Planete.estDesert(q) &&
      !(relief.on && Planete.estTropRaide(q)) &&
      !colonies.some(c => c.p.dot(q) > Math.cos(0.28))
    );
  }

  static convientALaCourse(q) {
    return Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.estPolaire(q) && !(relief.on && Planete.estTropRaide(q));
  }

  static convientAuxFleurs(q) {
    const h = Planete.altitude(q);
    return (
      !Planete.estMouille(q, 0.005) &&
      h > NIVEAU_DES_TERRES + 0.002 &&
      h < 0.1 &&
      !Planete.estPolaire(q) &&
      !Planete.estDesert(q) &&
      !Planete.estGelee(q)
    );
  }

  static convientAuxElephants(q) {
    const h = Planete.altitude(q);
    return h > NIVEAU_DES_TERRES + 0.001 && h < 0.15 && !Planete.estPolaire(q) && !(relief.on && Planete.estTropRaide(q));
  }

  static convientALHerbe(q) {
    const h = Planete.altitude(q);
    return !Planete.estMouille(q, 0.012) && h > 0.012 && h < 0.11 && !Planete.estPolaire(q) && !Planete.estDesert(q);
  }

  static convientALaMarche(q) {
    return Planete.altitude(q) > -0.003 && !Planete.estPolaire(q) && !(relief.on && Planete.estTropRaide(q));
  }

  static convientAuxArbres(q) {
    const h = Planete.altitude(q);
    return (
      h > NIVEAU_DES_TERRES + 0.004 &&
      h < 0.11 &&
      !Planete.estPolaire(q) &&
      !Planete.estDesert(q) &&
      !Planete.estMouille(q, 0.012) &&
      !(relief.on && (Planete.estTropRaide(q) || Planete.pente(q) > 0.6))
    );
  }

  static estDegage(q, d) {
    return arbres.every(t => t.dead || t.p.dot(q) < Math.cos(d)) && rochers.every(t => t.dead || t.p.dot(q) < Math.cos(d * 0.8));
  }

  static estLibrePourPousser(q) {
    return (
      Planete.convientAuxFleurs(q) &&
      !arbres.some(t => !t.dead && t.p.dot(q) > Math.cos(0.036)) &&
      !rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(0.03))
    );
  }

  /** Où pointe le i-ème point de la grille du relief. */
  static directionDuPoint(i, o) {
    return o.set(mtDir[i * 3], mtDir[i * 3 + 1], mtDir[i * 3 + 2]).normalize();
  }

  static estUnDesertASec(q) {
    return Planete.estDesert(q) && Planete.altitude(q) > NIVEAU_DES_TERRES;
  }

  static estUneTerreDouce(q) {
    return Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.estPolaire(q);
  }
}
