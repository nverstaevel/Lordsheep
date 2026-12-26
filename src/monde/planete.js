/** La planète : son relief, ses eaux, et ce qui convient à chacun. Tout se demande en un lieu, un vecteur unitaire. */
class Planete {
  static altitude(p) { if (!p) return 0; if (ilF) return ilF(p, MT.hauteurAuRepos(p)); return MT.hauteurAuRepos(p); }

  static rayonDuSol(p) { return R * (1 + Math.max(Planete.altitude(p), 0)); }

  static estPolaire(q) { return Math.abs(q.y) > POLE; }

  static estGelee(q) { const h = Planete.altitude(q); if (h > LAND) return false; if (zones.length && zoneAt('crack', q)) return false; if (Planete.estPolaire(q)) return true; if (h <= -.035) return false; return ECO.frozen || (zones.length > 0 && !!zoneAt('bridge', q)); }

  static estTerre(q) { return (Planete.altitude(q) > LAND || Planete.estGelee(q)) && !(MT.on && Planete.estTropRaide(q)); }

  static estDesert(q) { return (BIO.dessin(q) || (zones.length > 0 && !!zoneAt('desert', q))) && !(zones.length && zoneAt('oasis', q)); }

  static estTropRaide(q) { const h = mtAt(MT.h, q.x, q.y, q.z); return h > .03 && (h > .23 || Planete.pente(q) > .8) || RU.L.length > 0 && !!Planete.lacEn(q, -.003) || EA.v > .05 && eaIn(q, -.003) || !!EA.o && BEAV.prog > .1 && q.distanceTo(EA.o.p) < .036; }

  static pente(q) { return mtAt(MT.sl, q.x, q.y, q.z); }

  static estMouille(q, m) { return RU.on ? Planete.distanceAuRuisseau(q) < m || !!Planete.lacEn(q, m) : !!(RU.L.length && Planete.lacEn(q, m)); }

  static lacEn(q, m = 0) { for (const l of RU.L) if (ruLd(l, q) < 1 + m / l.r) return l; return null; }

  static distanceAuRuisseau(q) { _ruO = null; if (!RU.nb) return 9; const L = RU.nb[ruN(q)]; if (!L) return 9; let b = 9; for (const o of L) { const d = q.distanceTo(o.p) - (o.w || o.w0) / R * (1 + .9 * (o.r.ov || 0)); if (d < b) { b = d; _ruO = o; } } if (EA.v > .05) b = Math.min(b, eaD(q)); return b; }

  static bruitDeForet(p) { return noise(p.x * 3 + 40, p.y * 3 + 2, p.z * 3 + 17); }

  /* quel pays est-ce, là-bas ? */
  static pays(q) { if (JG.on && Sphere.distance(q, JG.c) < .2) return 'jungle'; if (Planete.estPolaire(q)) return Planete.altitude(q) < 0 && ECO.freeze < .3 ? 'mer' : 'glace'; if (Planete.altitude(q) < -.004) return 'mer'; if (RU.on && Planete.lacEn(q)) return 'eau'; if (Planete.altitude(q) > .13) return 'mont'; if (SV.on && SV.G && SV.G.c && Sphere.distance(q, SV.G.c) < .24) return 'savane'; if (Planete.estDesert(q)) return 'sable'; return Planete.bruitDeForet(q) > .08 ? 'foret' : 'herbe'; }

  static paysDuSousSol(p) { const k = Planete.pays(p); return k === 'herbe' && OZ.on && OZ.c && Sphere.distance(p, OZ.c) < .22 ? 'rouge' : k; }

  static pleut(p) { return storms.some(s => s.raining && s.p.dot(p) > Math.cos(.17)) || WX.entrer(p, 'blizzard') || WX.entrer(p, 'orage') || WX.entrer(p, 'bruine') || WX.entrer(p, 'neige'); }

  static estEnneige(q) { return Planete.estPolaire(q) || CY.te - 3.1 * Math.max(0, Planete.altitude(q)) < 0 && CLX.aleatoire(q) < .5; }

  static convientAuxCerfs(q) { const h = Planete.altitude(q); return h > .02 && h < .12 && !Planete.estPolaire(q) && !Planete.estDesert(q) && !(MT.on && Planete.estTropRaide(q)) && !cols.some(c => c.p.dot(q) > Math.cos(.28)); }

  static convientALaCourse(q) { return Planete.altitude(q) > LAND && !Planete.estPolaire(q) && !(MT.on && Planete.estTropRaide(q)); }

  static convientAuxFleurs(q) { const h = Planete.altitude(q); return !Planete.estMouille(q, .005) && h > LAND + .002 && h < .1 && !Planete.estPolaire(q) && !Planete.estDesert(q) && !Planete.estGelee(q); }

  static convientAuxElephants(q) { const h = Planete.altitude(q); return h > LAND + .001 && h < .15 && !Planete.estPolaire(q) && !(MT.on && Planete.estTropRaide(q)); }

  static convientALHerbe(q) { const h = Planete.altitude(q); return !Planete.estMouille(q, .012) && h > .012 && h < .11 && !Planete.estPolaire(q) && !Planete.estDesert(q); }

  static convientALaMarche(q) { return Planete.altitude(q) > -.003 && !Planete.estPolaire(q) && !(MT.on && Planete.estTropRaide(q)); }

  static convientAuxArbres(q) { const h = Planete.altitude(q); return h > LAND + .004 && h < .11 && !Planete.estPolaire(q) && !Planete.estDesert(q) && !Planete.estMouille(q, .012) && !(MT.on && (Planete.estTropRaide(q) || Planete.pente(q) > .6)); }

  static estDegage(q, d) { return trees.every(t => t.dead || t.p.dot(q) < Math.cos(d)) && rocks.every(t => t.dead || t.p.dot(q) < Math.cos(d * .8)); }

  static estLibrePourPousser(q) { return Planete.convientAuxFleurs(q) && !trees.some(t => !t.dead && t.p.dot(q) > Math.cos(.036)) && !rocks.some(r => !r.dead && r.p.dot(q) > Math.cos(.03)); }
}
