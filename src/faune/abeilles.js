/* ================= Les abeilles : la ruche décide sans chef (Seeley, Camazine et Sneyd) =================
   Une éclaireuse trouve un pré, revient et danse d'autant plus longtemps que le pré est bon. Les oisives suivent une danseuse au hasard :
   les bons prés recrutent donc davantage. Pré épuisé, danse courte, et la foule se déplace. L'essaim choisit sa maison de la même façon,
   avec un quorum : quand assez d'éclaireuses se retrouvent au même arbre, tout le monde s'envole. */

class Ruche {
  n = SUR_TELEPHONE ? 14 : 24;
  max = 3;
  range = 0.34;
  v = 0.045;
  danse = 10;
  suivre = 0.22;
  scout = 0.025;
  sip = 0.012;
  regen = 0.011;
  quorum = 7;

  /* les prés à portée de vol */
  patches(h) {
    h.pT = 15;
    const old = h.pat,
      L = [];
    for (const f of reveries.fl) {
      const d = Sphere.distance(f.p, h.p);
      if (d > this.range) continue;
      let g = L.find(g => g.c.dot(f.p) > Math.cos(0.05));
      if (!g) L.push((g = { c: f.p.clone(), fl: [], nec: rnd(0.7, 1) }));
      g.fl.push(f);
    }
    h.pat = L.filter(g => g.fl.length > 2).map(g => {
      const o = old.find(o => o.c && o.c.dot(g.c) > Math.cos(0.02));
      if (o) {
        o.fl = g.fl;
        return o;
      }
      return g;
    });
    for (const g of h.pat) g.d = Sphere.distance(g.c, h.p);
    for (const b of h.B) if (b.pat && !h.pat.includes(b.pat)) b.pat = null;
  }

  pointEn(h, g) {
    return h.kind === 'essaim' ? g.q : clamp(g.nec * Math.min(1, g.bl / 8) * (1.05 - (0.6 * g.d) / this.range), 0, 1);
  }

  essaim(h) {
    /* le trop-plein de la ruche part chercher une maison */
    const near = arbres.filter(
        t => t !== h.tree && !vieDesAbeilles.pris(t) && t.p.dot(h.p) > Math.cos(0.42) && t.p.dot(h.p) < Math.cos(0.08)
      ),
      spots = [];
    for (let i = 0; i < 60 && spots.length < 4 && near.length; i++) {
      const t = near.splice(Math.floor(Math.random() * near.length), 1)[0],
        sp = zaSpot(t);
      if (sp && (sp.open > 0.05 || i > 35)) spots.push(sp);
    }
    if (spots.length < 3) return null;
    spots.sort((a, b) => Sphere.distance(a.p, h.p) - Sphere.distance(b.p, h.p));
    const c = spots.shift(),
      S = vieDesAbeilles.creer(c, 'essaim', Math.min(this.n, SUR_TELEPHONE ? 12 : 20)),
      Q = [0.95, 0.55, 0.35];
    spots.sort(() => Math.random() - 0.5);
    S.pat = spots.map((p, i) => ({ c: p.p, tree: p.t, sp: p, q: Q[i], d: Sphere.distance(p.p, c.p), n: 0, nec: 1, fl: [] }));
    for (const b of S.B) {
      b.p.copy(h.p);
      b.alt = h.alt;
      b.st = 'back';
    }
    S.life = 0;
    vieDesAbeilles.H.push(S);
    contemplation.evenement('essaim', S.p);
    Carnet.remarquer('essaim', S.p);
    Sons.bruit('buzz', S.p);
    return S;
  }
}
const ruche = new Ruche();
class VieDesAbeilles {
  H = [];
  T = 0;
  swT = 60;

  pris(t) {
    return this.H.some(h => h.tree === t || (h.pat || []).some(p => p.tree === t));
  }

  creer(sp, kind, n) {
    const h = { kind, tree: sp.t, p: sp.p, alt: sp.alt, B: [], pat: [], pT: 0, stock: 0.35, n, dance: 0, told: 0, id: this.T++ };
    zaFace(h);
    for (let i = 0; i < n; i++)
      h.B.push(
        new Abeille({ st: 'in', p: h.p.clone(), alt: h.alt, t: rnd(0, 4), ph: rnd(0, 9), i, pat: null, h: Sphere.capAuHasard(h.p) })
      );
    return h;
  }

  /* le pollen : de fleur en fleur de la même espèce, le pré s'agrandit */
  pollen(b, g) {
    const f = b.f;
    if (b.pol === f.sp && Math.random() < 0.1 && g.fl.length < 24) {
      const o =
          reveries.fl.find(x => !x.ant && !x.bee && x.p.dot(contemplation.vc) < Math.cos(0.75) && x.b < 0.5) ||
          reveries.fl.find(x => !x.ant && !x.bee && x.p.dot(contemplation.vc) < Math.cos(0.75)),
        q = o && Sphere.autourDe(f.p, 0.022, q => Planete.convientAuxFleurs(q) && q.dot(f.p) < Math.cos(0.006), 8);
      if (q) {
        o.p = q;
        o.sp = f.sp;
        o.b = 0;
        o.bee = 1;
        o.col = f.col.clone();
        o.cc = f.cc.clone();
        g.fl.push(o);
        this.sown = (this.sown || 0) + 1;
        if (this.sown % 4 === 0) {
          contemplation.evenement('beeseed', q);
          Carnet.remarquer('beeseed', q);
        }
      }
    }
    b.pol = f.sp;
  }

  foret(b) {
    return (
      (ecosysteme.si < 3 &&
        !((b.hcd ?? 1) > 0) &&
        this.H.find(h => h.kind === 'ruche' && h.act && h.stock > 0.4 && h.p.dot(b.p) > Math.cos(0.45))) ||
      null
    );
  }
}
var vieDesAbeilles = new VieDesAbeilles();
const zaHive = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.1, 12, 8), '#d99a3a', Forme.placeSimple(0, 0.05, 0, 0.72, 0.5, 0.72)],
    [Forme.sphere(0.1, 12, 8), '#e8b04a', Forme.placeSimple(0, 0, 0, 0.95, 0.55, 0.95)],
    [Forme.sphere(0.1, 12, 8), '#d99a3a', Forme.placeSimple(0, -0.055, 0, 0.86, 0.5, 0.86)],
    [Forme.sphere(0.1, 10, 7), '#c8842a', Forme.placeSimple(0, -0.1, 0, 0.55, 0.42, 0.55)],
    [Forme.cylindre(0.012, 0.016, 0.07, 6), '#6b4528', Forme.placeSimple(0, 0.115, 0)],
    [Forme.sphere(0.022, 8, 6), '#2a160a', Forme.placeSimple(0, -0.055, 0.076, 1, 1, 0.5)]
  ]),
  ruche.max,
  0.009
);
const zaBranch = Forme.enNombreAvecContour(
  Forme.assembler([[Forme.boite(0.032, 0.032, 1), '#7a5030', Forme.placeSimple(0, 0, 0.5)]]),
  ruche.max,
  0.008
);
const ZAN = ruche.n * ruche.max,
  zaBee = Forme.enNombreAvecContour(z2BeeGeo, ZAN, 0.0013),
  zaWm = Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.75 }),
  zaL = Forme.enNombre(betes.modeleAileDAbeille(1), ZAN, zaWm),
  zaR = Forme.enNombre(betes.modeleAileDAbeille(-1), ZAN, zaWm);
Z2M.push(zaL, zaR);
/* un arbre où accrocher une ruche : solide, avec un côté dégagé */
function zaSpot(t) {
  if (!t || t.dead || t.amt < 1.5 || t.sap || Planete.estPolaire(t.p) || Planete.estDesert(t.p)) return null;
  const S = clamp(Dessin.hauteurDuTronc(t), 0.75, 1.4);
  let best = null,
    bd = -9;
  for (let i = 0; i < 10; i++) {
    const o = rnd(0, TAU),
      q = Sphere.decaler(t.p, 0.041 * S, o, new V3()),
      h = Planete.altitude(q);
    if (h < NIVEAU_DES_TERRES + 0.006) continue;
    let m = 1;
    for (const x of arbres) if (x !== t && !x.dead && x.p.dot(q) > Math.cos(0.075)) m = Math.min(m, Sphere.distance(x.p, q));
    for (const r of rochers) if (!r.dead && r.p.dot(q) > Math.cos(0.05)) m = Math.min(m, 0.03);
    if (m < 0.05) continue;
    /* et la vue dégagée devant */ const o1 = Sphere.decaler(t.p, 0.1 * S, o, _v5b),
      o2 = Sphere.decaler(t.p, 0.16 * S, o, _v5);
    let fr = 0;
    for (const x of arbres) if (x !== t && !x.dead && (x.p.dot(o1) > Math.cos(0.06) || x.p.dot(o2) > Math.cos(0.06))) fr++;
    const sc = Math.min(m, 0.1) - fr * 0.03;
    if (sc > bd) {
      bd = sc;
      best = q;
    }
  }
  return best && { t, p: best, open: bd, alt: Math.min(0.62, Dessin.cime(t) * 0.56) + Planete.rayonDuSol(t.p) - Planete.rayonDuSol(best) };
}

function zaFace(H1) {
  H1.o = H1.p.clone().sub(H1.tree.p);
  H1.o.addScaledVector(H1.p, -H1.p.dot(H1.o)).normalize();
  H1.s = new V3().crossVectors(H1.p, H1.o).normalize();
}

function zaStart() {
  vieDesAbeilles.H = [];
  vieDesAbeilles.swT = rnd(40, 80);
  const far = q => vieDesAbeilles.H.every(h => h.p.dot(q) < Math.cos(0.6));
  const L = arbres
    .filter(t => !t.dead && t.amt >= 1.5)
    .map(t => [t, Math.min(60, reveries.fl.filter(f => f.p.dot(t.p) > Math.cos(0.24)).length) + rnd(0, 12)])
    .sort((a, b) => b[1] - a[1]);
  for (const min of [0.07, 0.04, -9])
    for (const [t] of L) {
      if (vieDesAbeilles.H.length >= 2) break;
      if (!far(t.p)) continue;
      const sp = zaSpot(t);
      if (sp && sp.open >= min) {
        const h = vieDesAbeilles.creer(sp, 'ruche', ruche.n);
        ruche.patches(h);
        vieDesAbeilles.H.push(h);
      }
    }
}

/* voler vers un point : on monte, on file, on descend */
function zaFly(b, tp, ta, v, dt) {
  const d = Sphere.distance(b.p, tp);
  _zt.copy(tp).addScaledVector(b.p, -b.p.dot(tp));
  if (_zt.lengthSq() > 1e-12) {
    b.h
      .lerp(_zt.normalize(), Math.min(1, dt * 6))
      .addScaledVector(b.p, -b.p.dot(b.h))
      .normalize();
    b.p.addScaledVector(_zt, Math.min(d, v * dt)).normalize();
  }
  const w = d > 0.035 ? 0.36 + 0.12 * Math.sin(b.ph * 5) : ta;
  b.alt += (w - b.alt) * Math.min(1, dt * (d > 0.035 ? 1.6 : 4));
  return d < 0.004;
}

function zaSim(dt) {
  vieDesAbeilles.swT -= dt;
  for (const h of vieDesAbeilles.H) {
    const swarm = h.kind === 'essaim',
      near = h.p.dot(contemplation.vc) > Math.cos(1);
    if (!near && !swarm) continue;
    h.act = !Horloge.faitNuit(h.p) && !Planete.pleut(h.p) && ecosysteme.si < 3 && ecosysteme.snow < 0.3;
    if (!swarm && (h.pT -= dt) <= 0) ruche.patches(h);
    const H0 = h;
    if (!swarm && (h.tree.dead || h.tree.amt < 1)) {
      const S = ruche.essaim(h);
      if (S) {
        h.gone = 1;
        continue;
      }
    }
    for (const g of h.pat) {
      g.nec = Math.min(1, g.nec + ruche.regen * dt);
      if (!swarm) {
        g.bT = (g.bT || 0) - dt;
        if (g.bT <= 0) {
          g.bT = 2;
          g.bl = g.fl.filter(f => f.b > 0.5).length;
        }
      }
      g.n = 0;
      g.go = 0;
    }
    const D = h.B.filter(b => b.st === 'dance');
    h.dance = D.length;
    let out = 0;
    for (const b of h.B) {
      if (b.pat && ['go', 'for', 'dance', 'back'].includes(b.st)) b.pat.go++;
      if (b.st !== 'in') out++;
    }
    for (const b of h.B) {
      b.t -= dt;
      if (b.st === 'angry') {
        const e = b.bear;
        if (!e || !(e.honey || e.chase > 0)) {
          b.st = 'back';
          b.bear = null;
          continue;
        }
        b.w = (b.w || 0) + dt * (2.6 + (b.i % 5) * 0.3);
        Sphere.decaler(e.p, 0.02 + 0.012 * Math.sin(b.w * 1.7 + b.ph), b.w * (b.i % 2 ? 1 : -1) + b.ph, _v5);
        _zt.copy(_v5).sub(b.p);
        b.h.lerp(_zt.normalize(), Math.min(1, dt * 8));
        b.p.lerp(_v5, Math.min(1, dt * 5)).normalize();
        b.alt += (0.35 + 0.22 * Math.sin(b.w * 1.3 + b.ph) - b.alt) * Math.min(1, dt * 4);
        continue;
      }
      if (!h.act && !['in', 'back', 'move'].includes(b.st)) {
        b.st = 'back';
        b.load = 0;
      }
      switch (b.st) {
        case 'in':
          b.p.copy(h.p);
          b.alt = h.alt;
          if (!h.act || b.t > 0) break;
          if (D.length && Math.random() < dt * ruche.suivre * Math.min(4, D.length)) {
            const g = pick(D).pat;
            if (g) {
              b.pat = g;
              b.st = 'go';
              b.err = Sphere.decaler(g.c, rnd(0, 0.02), rnd(0, TAU), new V3());
              break;
            }
          }
          if (Math.random() < dt * (swarm ? (out - D.length < 3 && h.life > 6 ? 0.03 : 0) : ruche.scout * (out < 4 ? 3 : 1))) {
            b.st = 'scout';
            b.t = rnd(14, 24);
            b.wp = null;
            b.pat = null;
          }
          break;
        case 'scout': {
          if (b.t <= 0) {
            b.st = 'back';
            break;
          }
          if (!b.wp)
            b.wp =
              swarm && Math.random() < 0.6
                ? pick(h.pat).c
                : Sphere.autourDe(h.p, ruche.range * 0.95, q => Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.estPolaire(q), 8) ||
                  h.p.clone();
          if (zaFly(b, b.wp, 0.3, ruche.v, dt)) b.wp = null;
          const g = h.pat.find(g => g.c.dot(b.p) > Math.cos(0.045) && (swarm || g.bl > 1));
          if (g) {
            b.pat = g;
            b.st = 'for';
            b.v = 0;
            b.f = null;
            b.t = 0;
          }
          break;
        }
        case 'go':
          if (!b.pat) {
            b.st = 'back';
            break;
          }
          if (zaFly(b, b.err || b.pat.c, 0.3, ruche.v, dt)) {
            b.st = 'for';
            b.v = 0;
            b.f = null;
            b.t = 0;
          }
          break;
        case 'for': {
          const g = b.pat;
          if (!g) {
            b.st = 'back';
            break;
          }
          if (swarm) {
            g.n++;
            if (!b.f) {
              b.f = 1;
              b.t = rnd(5, 9);
            }
            b.w = (b.w || b.ph) + dt * 1.8;
            Sphere.decaler(g.c, 0.009, b.w * (b.i % 2 ? 1 : -1), _v5);
            zaFly(b, _v5, g.sp.alt + 0.06 * Math.sin(b.w * 2 + b.ph), 0.03, dt);
            if (b.t <= 0) {
              b.st = 'back';
              b.load = 1;
              b.f = null;
            }
            break;
          }
          if (!b.f) {
            b.f = plFleur(g, b.lf, b);
            if (!b.f || b.v > 4) {
              b.st = 'back';
              b.load = b.v > 0 ? 1 : 0;
              if (!b.v) {
                g.nec *= 0.5;
                b.pat = null;
              }
              b.f = null;
              break;
            }
            b.on = 0;
          }
          if (!plPrend(b.f, b)) {
            b.on = 0;
            plAttend(b, dt);
            break;
          }
          if (!b.on) {
            b.att = 0;
            if (zaFly(b, b.f.p, flTop(b.f) + 0.012, 0.02, dt)) {
              b.on = 1;
              b.t = rnd(1.2, 2.4);
            }
          } else {
            b.p.copy(b.f.p);
            b.alt = flTop(b.f) + 0.012;
            if (b.t <= 0) {
              b.v++;
              g.nec = Math.max(0, g.nec - ruche.sip);
              vieDesAbeilles.pollen(b, g);
              b.lf = b.f;
              b.f = null;
            }
          }
          break;
        }
        case 'back':
          if (zaFly(b, h.p, h.alt, ruche.v * 1.05, dt)) {
            const g = b.pat;
            b.st = 'in';
            b.t = rnd(1, 4);
            if (b.load && g) {
              b.load = 0;
              if (!swarm) h.stock = Math.min(1, h.stock + 0.006);
              const q = ruche.pointEn(h, g);
              if (h.act && q > 0.3 && Math.random() < (swarm ? q * q * 1.1 : q * 1.1)) {
                b.st = 'dance';
                b.q = q;
                b.t = 1.5 + ruche.danse * q * q;
                b.t0 = b.t;
                b.da = zaAngle(h, g);
                b.dl = 0.02 + 0.05 * Math.min(1, g.d / ruche.range);
                b.slot = h.slot = ((h.slot || 0) + 1) % 4;
                if (h.p.dot(contemplation.vc) > Math.cos(0.25)) Carnet.remarquer('danse', h.p);
                if (Math.random() < 0.12) contemplation.evenement('danse', h.p);
              } else if (Math.random() < (1 - q) * 0.5) b.pat = null;
              else {
                b.t = rnd(1, 2);
                b.re = 1;
              }
            }
          }
          break;
        case 'dance':
          b.p.copy(h.p);
          b.alt = h.alt;
          if (b.t <= 0) {
            b.st = 'in';
            b.t = rnd(0.5, 1.5);
            b.re = swarm ? Math.random() < b.q * 0.7 : 1;
          }
          break;
        case 'move':
          if (b.t <= 0 && zaFly(b, h.p, h.alt, ruche.v * 0.8, dt)) {
            b.st = 'in';
            b.t = rnd(2, 5);
          }
          break;
      }
      if (b.st === 'in' && b.re && b.t <= 0.3 && h.act) {
        b.re = 0;
        if (b.pat) {
          b.st = 'go';
          b.err = b.pat.c;
        }
      }
    }
    /* le quorum de l'essaim */
    if (swarm) {
      h.life += dt;
      const g =
        h.pat.find(g => g.n >= ruche.quorum && h.life > 25) ||
        (h.life > 220 && h.act ? h.pat.reduce((a, b) => (b.go > a.go ? b : a)) : null);
      if (g) {
        h.kind = 'ruche';
        h.pick = g.q;
        h.votes = h.pat.map(p => p.q + ':' + p.go);
        h.tree = g.tree;
        h.p = g.c;
        h.alt = g.sp.alt;
        zaFace(h);
        h.stock = 0.15;
        h.pat = [];
        h.grow = 0;
        for (const b of h.B) {
          b.pat = b.f = null;
          b.load = b.re = 0;
          b.st = 'move';
          b.t = rnd(0, 2.5);
        }
        ruche.patches(h);
        contemplation.evenement('quorum', h.p);
        Carnet.remarquer('quorum', h.p);
        Sons.bruit('buzz', h.p);
      }
    } else {
      h.grow = (h.grow ?? 1) + (1 - (h.grow ?? 1)) * Math.min(1, dt * 0.08);
      if (h.B.length < ruche.n && h.stock > 0.3 && Math.random() < dt * 0.03)
        h.B.push(
          new Abeille({ st: 'in', p: h.p.clone(), alt: h.alt, t: 1, ph: rnd(0, 9), i: h.B.length, pat: null, h: Sphere.capAuHasard(h.p) })
        );
      if (!h.act && ecosysteme.si === 3) h.stock = Math.max(0.1, h.stock - dt * 0.0015);
      if (ecosysteme.si === 0 && vieDesAbeilles.swT <= 0 && h.act && h.stock > 0.45 && vieDesAbeilles.H.length < ruche.max && near) {
        vieDesAbeilles.swT = rnd(150, 260);
        const S = ruche.essaim(h);
        if (S) {
          h.stock *= 0.5;
          h.B.length = Math.max(10, h.B.length - 8);
          break;
        }
      }
    }
  }
  if (vieDesAbeilles.H.some(h => h.gone)) vieDesAbeilles.H = vieDesAbeilles.H.filter(h => !h.gone);
  for (const b of betes.bears) {
    b.hcd = (b.hcd ?? rnd(20, 50)) - dt;
    if (b.chase > 0) b.chase -= dt;
  }
}
/* l'angle de la danse : la direction du pré par rapport au soleil, reportée par rapport à la verticale */
function zaAngle(h, g) {
  const an = q => Math.atan2(q.dot(h.s), q.dot(h.o));
  return an(g.c) - an(directionDuSoleil);
}

/* l'ours et la vraie ruche */

function zaRaid(b) {
  const h = b.hive;
  if (!h || h.p.dot(b.p) < Math.cos(0.06)) {
    b.hive = null;
    return;
  }
  b.honey = 1;
  b.t = rnd(8, 11);
  b.chase = b.t + 5;
  h.stock *= 0.45;
  let n = 0;
  for (const x of h.B)
    if (n < 14) {
      x.st = 'angry';
      x.bear = b;
      x.w = rnd(0, 9);
      x.pat = x.f = null;
      n++;
    }
  Sons.bruit('buzz', b.p);
  contemplation.evenement('honey', b.p);
  Carnet.remarquer('honey', b.p);
}
function zaFrame(rdt, now) {
  let i = 0,
    n = 0,
    m = 0;
  const cv = Math.cos(0.62);
  const wing = (k, a, f) => {
    Dessin.aile(zaL, k, 1, a, 0, f);
    Dessin.aile(zaR, k, -1, a, 0, f);
  };
  for (const h of vieDesAbeilles.H) {
    if (h.p.dot(contemplation.vc) < cv) continue;
    const g0 = Planete.rayonDuSol(h.p),
      r = g0 + h.alt,
      swarm = h.kind === 'essaim',
      sway = Math.sin(now * 0.9 + h.id) * 0.05 * (0.5 + orages.s),
      sz = (0.95 + 0.4 * h.stock) * Math.max(0.05, h.grow ?? 1);
    Dessin.repereEn(h.p, h.o, r, 1.35 * sz, 0, sway, 0);
    if (!swarm) zaHive.setMatrixAt(n++, _zM);
    /* la branche, du tronc à la ruche */
    {
      const L = Sphere.distance(h.tree.p, h.p) * r + 0.035;
      Dessin.repereEn(h.tree.p, _v5b.copy(h.o), r + 0.135 * 1.35, 1);
      _zM.scale(_v5.set(1, 1, L));
      zaBranch.setMatrixAt(m++, _zM);
    }
    let rest = 0;
    const F = 0.1 * 1.35 * sz;
    for (const b of h.B) {
      if (i >= ZAN) break;
      if (b.st === 'dance') {
        /* le huit : une course frétillante, puis une boucle d'un côté, puis de l'autre */
        const T0 = 0.9 + b.dl * 14,
          c = (now + b.ph) / T0,
          side = Math.floor(c) % 2 ? 1 : -1,
          k = c % 1,
          L = b.dl * 1.5;
        let x, y, a;
        if (k < 0.55) {
          y = (k / 0.55 - 0.5) * L;
          x = Math.sin(now * 42) * 0.005;
          a = Math.sin(now * 42) * 0.28;
        } else {
          const u = ((k - 0.55) / 0.45) * Math.PI;
          y = (Math.cos(u) * L) / 2;
          x = Math.sin(u) * L * 0.42 * side;
          a = u * side;
        }
        const ca = Math.cos(b.da),
          sa = Math.sin(b.da),
          ox = b.slot % 2 ? 0.055 : -0.055,
          oy = b.slot > 1 ? 0.045 : -0.05,
          X = x * ca + y * sa + ox,
          Y = -x * sa + y * ca + oy,
          fa = b.da + a,
          z = Math.sqrt(Math.max(0.0004, F * F * 0.9 - X * X)) + 0.012;
        _zz.copy(h.p).multiplyScalar(Math.cos(fa)).addScaledVector(h.s, Math.sin(fa));
        _zy.copy(h.o);
        _zx.crossVectors(_zy, _zz).normalize();
        _zM.makeBasis(_zx, _zy, _zz).scale(_zS.set(1.7, 1.7, 1.7));
        _zM.setPosition(
          _zp
            .copy(h.p)
            .multiplyScalar(r + Y)
            .addScaledVector(h.s, X)
            .addScaledVector(h.o, z)
        );
        zaBee.setMatrixAt(i, _zM);
        wing(i, k < 0.55 ? Math.sin(now * 90) * 0.3 : -0.1, false);
        i++;
        b.vp = null;
        continue;
      }
      if (b.st === 'in') {
        b.vp = null;
        if (swarm) {
          /* la grappe */ const u = b.ph * 2.4 + b.i * 2.4,
            v = ((b.i + 0.5) / h.B.length) * 2 - 1,
            w = Math.sqrt(1 - v * v),
            rr = 0.075;
          _zy
            .set(0, 0, 0)
            .addScaledVector(h.o, Math.cos(u) * w)
            .addScaledVector(h.s, Math.sin(u) * w)
            .addScaledVector(h.p, v)
            .normalize();
          _zz
            .copy(h.p)
            .multiplyScalar(Math.sin(now * 0.5 + b.ph) > 0 ? 1 : -1)
            .addScaledVector(h.s, 0.4);
          _zz.addScaledVector(_zy, -_zz.dot(_zy)).normalize();
          _zx.crossVectors(_zy, _zz).normalize();
          _zM.makeBasis(_zx, _zy, _zz).scale(_zS.set(2.4, 2.4, 2.4));
          _zM.setPosition(
            _zp
              .copy(h.p)
              .multiplyScalar(r + 0.02)
              .addScaledVector(_zy, rr + 0.008 * Math.sin(now * 2 + b.ph))
          );
          zaBee.setMatrixAt(i, _zM);
          wing(i, -0.15, false);
          i++;
        } else if (h.act && rest++ < 4) {
          const u = now * 0.22 * (b.i % 2 ? 1 : -1) + b.ph * 3,
            yy = Math.sin(now * 0.3 + b.ph) * 0.05;
          _zy.set(0, 0, 0).addScaledVector(h.o, Math.cos(u)).addScaledVector(h.s, Math.sin(u)).normalize();
          _zz.crossVectors(h.p, _zy).multiplyScalar(b.i % 2 ? 1 : -1);
          _zx.crossVectors(_zy, _zz).normalize();
          _zM.makeBasis(_zx, _zy, _zz).scale(_zS.set(2, 2, 2));
          _zM.setPosition(
            _zp
              .copy(h.p)
              .multiplyScalar(r + yy)
              .addScaledVector(_zy, F * 0.97 + 0.012)
          );
          zaBee.setMatrixAt(i, _zM);
          wing(i, -0.15, false);
          i++;
        }
        continue;
      }
      if (!b.vp) {
        b.vp = b.p.clone();
        b.va = b.alt;
      } else {
        Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 9));
        b.va += (b.alt - b.va) * Math.min(1, rdt * 9);
      }
      const sit = b.st === 'for' && b.on && !swarm,
        wb = sit ? 0 : 1;
      Dessin.repereEn(
        b.vp,
        Dessin.tourDeFace(b.vp, b.h),
        Planete.rayonDuSol(b.vp) + b.va + wb * 0.03 * Math.sin(now * 5 + b.ph * 3),
        2.3,
        sit ? 0.25 : 0,
        Math.sin(now * 9 + b.ph) * 0.14 * wb
      );
      if (wb) _zM.setPosition(_zp.setFromMatrixPosition(_zM).addScaledVector(_zx, Math.sin(now * 3.7 + b.ph * 7) * 0.035));
      zaBee.setMatrixAt(i, _zM);
      wing(i, sit ? -0.1 : Math.sin(now * 60 + b.ph) * 0.8, false);
      i++;
    }
  }
  zaHive.count = n;
  zaBranch.count = m;
  zaBee.count = zaL.count = zaR.count = i;
  for (const x of [zaHive, zaBranch, zaBee, zaL, zaR]) x.instanceMatrix.needsUpdate = true;
}
