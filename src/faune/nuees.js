/* ================= v309 : les bancs et les nuées =================
   Dans une nuée, chacun ne suit que ses sept plus proches voisins, si loin soient-ils (Ballerini, 2008). Personne ne décide pour tous : un oiseau du bord change d'avis,
   ses voisins tournent, puis les leurs, et l'on voit passer la vague. Chez les poissons, la même vague est un frisson d'argent.
   Avant de se poser, un seul descend, regarde autour de lui ; les autres attendent en rond, puis le rejoignent un à un. */
class Nuees extends Systeme {
  st = { virages: 0, vagues: 0, eclaireurs: 0, envols: 0, frissons: 0, curieux: 0 };

  constructor() {
    super('NUE');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  /* --- la murmuration --- */
  voisins(f, dt) {
    if ((f.vt7 = (f.vt7 || 0) - dt) > 0 && f.v7n === f.birds.length) return;
    f.vt7 = 0.25;
    f.v7n = f.birds.length;
    for (const b of f.birds) {
      const L = b.v7 || (b.v7 = []),
        D = b.d7 || (b.d7 = new Float32Array(7));
      L.length = 0;
      for (const o of f.birds) {
        if (o === b) continue;
        const d = (o.x - b.x) ** 2 + (o.y - b.y) ** 2 + (o.z - b.z) ** 2;
        if (L.length === 7 && d >= D[6]) continue;
        let i = Math.min(L.length, 6);
        for (; i > 0 && D[i - 1] > d; i--) {
          D[i] = D[i - 1];
          L[i] = L[i - 1];
        }
        D[i] = d;
        L[i] = o;
      }
    }
  }

  /* E : la menace, à plat, ou rien */
  murmurer(f, dt, E) {
    this.voisins(f, dt);
    const B = f.birds;
    if (!f.cap) {
      f.cap = { n: 1, x: 0, y: 0, z: 0 };
      f.capT = 1;
    }
    f.capT -= dt * (E ? 2.5 : 1);
    if (f.capT <= 0) {
      f.capT = rnd(2.4, 5);
      const a = E ? Math.atan2(f.cap.y - E[1], f.cap.x - E[0]) + rnd(-0.7, 0.7) : Math.atan2(-f.cap.y, -f.cap.x) + rnd(-1.3, 1.3),
        l = rnd(0.7, 1.35);
      f.cap = { n: f.cap.n + 1, x: Math.cos(a) * l, y: Math.sin(a) * l, z: rnd(-0.4, 0.4) };
      /* le premier à tourner est au bord : du côté du danger, ou du côté où l'on ira */
      let b = B[0],
        s = -1e9;
      for (const o of B) {
        const v = E ? -((o.x - E[0]) ** 2 + (o.y - E[1]) ** 2) : o.x * Math.cos(a) + o.y * Math.sin(a);
        if (v > s) {
          s = v;
          b = o;
        }
      }
      b.cap = f.cap;
      b.ct = 0;
      b.onde = 1;
      this.st.virages++;
    }
    for (const b of B) {
      if (!b.cap) b.cap = f.cap;
      b.ct = (b.ct || 0) + dt;
      if (b.onde > 0) b.onde = Math.max(0, b.onde - dt * 1.7);
      for (const o of b.v7)
        if (o.cap && o.cap.n > b.cap.n && o.ct > 0.1) {
          b.cap = o.cap;
          b.ct = 0;
          b.onde = 1;
          this.st.vagues++;
          break;
        }
    }
  }

  /* --- se poser, s'envoler : chacun son moment --- */
  vivre(dt) {
    for (const f of contemplation.flocks) {
      f.nts = (f.nts || 0) + dt;
      if (f.nst === f.st) continue;
      const av = f.nst;
      f.nst = f.st;
      f.nts = 0;
      if (f.murm || (av !== undefined && av !== 'ground' && f.st !== 'ground')) continue;
      const B = f.birds;
      if (f.st === 'ground') {
        const e = Math.floor(Math.random() * B.length);
        B.forEach((b, i) => (b.nd = i === e ? 0 : 3 + 0.45 * ((i - e + B.length) % B.length) + rnd(0, 0.3)));
        f.gt += 4;
        f.ngu = B[e];
        this.st.eclaireurs++;
      } else if (av === 'ground') {
        const p = B[Math.floor(Math.random() * B.length)];
        for (const b of B) b.nd = 0.55 * Math.hypot((b.x || 0) - (p.x || 0), (b.y || 0) - (p.y || 0)) + rnd(0, 0.12);
        this.st.envols++;
      }
    }
  }

  auSol(f, b) {
    return f.st === 'ground' && !f.murm && f.nst === 'ground' && f.nts >= (b.nd || 0);
  }

  /* la hauteur de chacun, plutôt que celle du vol */
  hauteur(f, b, rdt) {
    if (f.murm || (f.st !== 'ground' && f.st !== 'fly')) return (b.na = f.a);
    if (b.na === undefined) return (b.na = f.a);
    const sol = f.st === 'ground',
      parti = f.nts >= (b.nd || 0),
      vise = sol ? (parti ? 0 : f.alt * 0.5) : parti ? f.alt : b.na;
    return (b.na += (vise - b.na) * Math.min(1, rdt * (sol ? 0.95 : 0.7)));
  }

  /* --- les poissons --- */
  eclairer(S, dt, calme) {
    if ((S.ecT = (S.ecT ?? rnd(3, 9)) - dt) <= 0) {
      S.ecT = rnd(9, 20);
      if (calme) {
        /* les deux de devant partent voir, puis reviennent */
        let x = 0,
          y = 0;
        for (const f of S.F) {
          x += f.ca;
          y += f.sa;
        }
        for (const f of [...S.F].sort((a, b) => b.x * x + b.y * y - a.x * x - a.y * y).slice(0, 2)) f.ecl = rnd(2.4, 3.2);
        this.st.curieux++;
      }
    }
    if ((S.frT = (S.frT ?? rnd(2, 6)) - dt) <= 0) {
      S.frT = rnd(5, 13);
      const f = pick(S.F);
      f.fr = 0.4;
      f.frc = 2.6;
      this.st.frissons++;
    }
  }

  static frissonner(f, vu, dt) {
    f.fr = Math.max(0, (f.fr || 0) - dt);
    f.frc = Math.max(0, (f.frc || 0) - dt);
    if (vu && !(f.frc > 0)) {
      f.fr = 0.4;
      f.frc = 2.6;
    }
  }
}
const nuees = new Nuees();
nuees.brancher();
