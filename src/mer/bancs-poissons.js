/* ================= Les bancs de poissons : les trois zones de Couzin (2002) =================
   Chaque sardine nage à vitesse presque constante et ne voit que ses voisines : trop près (rR) elle s'écarte, à mi-distance (rA) elle prend
   leur cap, plus loin (rT) elle s'en rapproche. Avec une grande zone d'alignement, le banc file droit ; avec une petite, il s'enroule en tourbillon.
   Un prédateur : on fuit de côté et vers l'arrière, ce qui ouvre le banc comme une fontaine ; l'alarme saute de voisine en voisine. */
class BancsDePoissons {
  n = SUR_TELEPHONE ? 36 : 70;
  max = 3;
  rR = 0.019;
  rA = 0.06;
  rAm = 0.03;
  rT = 0.18;
  sep = 2.2;
  ali = 1;
  coh = 0.8;
  tan = 0.7;
  R = 0.042;
  v = 0.015;
  turn = 2.6;
  noise = 3;
  fuite = 0.07;
  alarme = 0.034;

  creer(p) {
    Sphere.repere(p);
    const S = {
        p: p.clone(),
        u: _b1.clone(),
        v: _b2.clone(),
        home: p.clone(),
        F: [],
        mode: 'banc',
        mt: rnd(15, 30),
        spin: Math.random() < 0.5 ? 1 : -1,
        grow: 0,
        al: 0,
        pol: 0,
        rot: 0,
        rotT: 0,
        cd: rnd(20, 40),
        wob: rnd(0, 9)
      },
      a = rnd(0, TAU);
    for (let i = 0; i < this.n; i++) S.F.push(z9Fishy(a));
    return S;
  }

  /* un prédateur attrape une sardine à portée */
  manger(p, r) {
    for (const S of vieDesBancs.S) {
      const d = p.dot(S.p);
      if (d < Math.cos(0.3) || S.F.length < this.n * 0.6) continue;
      const x = p.dot(S.u) / d,
        y = p.dot(S.v) / d,
        i = S.F.findIndex(f => (f.x - x) ** 2 + (f.y - y) ** 2 < r * r);
      if (i >= 0) {
        S.F.splice(i, 1);
        return true;
      }
    }
    return false;
  }
}
const bancsDePoissons = new BancsDePoissons();
class VieDesBancs {
  S = [];
  taps = [];
  T = 0;

  /* les menaces autour d'un banc, à plat : [x, y, rayon, cap ou null, qui] */
  menaces(S) {
    const L = [],
      add = (p, r, h, who) => {
        const d = p.dot(S.p);
        if (d < Math.cos(0.3)) return;
        const x = p.dot(S.u) / d,
          y = p.dot(S.v) / d;
        L.push([x, y, r, h ? Math.atan2(h.dot(S.v), h.dot(S.u)) : null, who]);
      };
    for (const pod of betes.dolph)
      for (const d of pod.m)
        if (!(d.t < 0 && -d.t / d.dur > 0.25 && -d.t / d.dur < 0.75)) add(d.p, pod.hunt ? 0.062 : 0.022, pod.h, pod.hunt ? 'd' : 'p');
    for (const w of contemplation.whales) if (w.st !== 'swim') add(w.p, 0.095, w.h, 'w');
    for (const o of betesDesPays.otters) if (o.st !== 'float' && o.st !== 'bank' && o.st !== 'slide') add(o.p, 0.028, o.h, 'o');
    for (const h of betes.herons) if (h.st !== 'fly') add(h.p, h.st === 'strike' ? 0.06 : 0.026, null, 'h');
    const E = betes.eagle;
    if (E && E.st === 'fish' && E.alt < 1) add(E.p, 0.07, null, 'e');
    for (const t of this.taps) add(t.p, 0.1, null, 't');
    for (const f of contemplation.flocks)
      if (f.k.n === 'mouettes') for (const b of f.birds) if (b.dk > 0.3 && b.dk < 0.7 && b.dp) add(b.dp, 0.05, null, 'g');
    if (ocean.on) ocean.tenirLaMenace(add);
    return L;
  }

  plusProche(p, r) {
    return Sphere.plusProcheParmi(this.S, p, r);
  }

  /* les mouettes : tourner au-dessus du banc, puis plonger une à une */
  vivreMouettes(dt) {
    for (const f of contemplation.flocks) {
      if (f.k.n !== 'mouettes') continue;
      f.dcd = (f.dcd ?? rnd(5, 15)) - dt;
      for (const b of f.birds)
        if (b.dk !== undefined) {
          const k0 = b.dk;
          b.dk += dt / 1.5;
          if (k0 < 0.5 && b.dk >= 0.5) {
            const p = b.dp;
            lancerParticule(2, p.clone().multiplyScalar(R + 0.012), p, 0, 0, 1.2, 0.14, '#fff');
            lancerGerbe(0, p, ['#ffffff', '#cfe8ff'], 5, 0.3, 1.2, 0.5, 0.04, 3);
            Sons.bruit('plip', p);
            b.fish = bancsDePoissons.manger(p, 0.04) ? 6 : 0;
            if (b.fish) {
              contemplation.evenement('gulldive', p);
              Carnet.remarquer('gulldive', p);
            }
          }
          if (b.dk >= 1) b.dk = undefined;
        } else if (b.fish > 0) b.fish -= dt;
      if (f.st !== 'fly' || Horloge.faitNuit(f.p) || f.dcd > 0) continue;
      const S = f.sch && this.S.includes(f.sch) ? f.sch : (f.sch = this.plusProche(f.p, 0.8));
      if (!S) {
        f.dcd = 8;
        continue;
      }
      const d = Sphere.distance(f.p, S.p);
      if (d > 0.06) Animal.orienter(f, S.p, Math.min(1, dt * 1.6));
      else Animal.faireTourner(f, dt * 1.1);
      f.dt9 = (f.dt9 || 0) + dt;
      if (d < 0.1 && Math.random() < dt * (S.al > 0.2 ? 0.8 : 0.22)) {
        const b = f.birds.find(b => b.dk === undefined && !(b.fish > 0)),
          t = S.F[Math.floor(Math.random() * S.F.length)];
        if (b && t) {
          b.dk = 0;
          b.dp = z9At(S, t.x, t.y, new V3());
        }
      }
      if (f.dt9 > 24) {
        f.dt9 = 0;
        f.dcd = rnd(45, 90);
        f.sch = null;
      }
    }
  }
}
var vieDesBancs = new VieDesBancs();
/* les poissons sont dessinés à travers l'eau : on les rapproche un peu de l'œil dans le tampon de profondeur, sans les bouger à l'image */
const z9Mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: true });
z9Mat.onBeforeCompile = sh => {
  sh.vertexShader = sh.vertexShader.replace(
    '#include <project_vertex>',
    '#include <project_vertex>\n  { vec4 q9 = projectionMatrix * vec4(mvPosition.xyz * (1.0 - .42 / max(1.0, length(mvPosition.xyz))), 1.0); gl_Position.z = q9.z / q9.w * gl_Position.w; }'
  );
};
z9Mat.customProgramCacheKey = () => 'banc';
const z9Fish = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0, 0.34, 0.5, 1.3)],
    [Forme.sphere(0.047, 8, 5), '#5f86a8', Forme.placeSimple(0, 0.008, -0.002, 0.33, 0.46, 1.24)],
    [Forme.cone(0.034, 0.05, 4), '#8fb0c8', Forme.placeSimple(0, 0, -0.082, 0.35, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.008, 5, 4), '#10202c', Forme.placeSimple(0.013, 0.008, 0.045)],
    [Forme.sphere(0.008, 5, 4), '#10202c', Forme.placeSimple(-0.013, 0.008, 0.045)]
  ]),
  bancsDePoissons.n * bancsDePoissons.max,
  z9Mat
);
z9Fish.renderOrder = 3;
Z2M.push(z9Fish);
const okBanc = q => Planete.altitude(q) < -0.016 && !Planete.estPolaire(q) && !Planete.estGelee(q);

const z9Fishy = a => {
  const r = 0.06 * Math.sqrt(Math.random()),
    b = rnd(0, TAU);
  return {
    x: r * Math.cos(b),
    y: r * Math.sin(b),
    a: a + rnd(-0.4, 0.4),
    w: 0,
    al: 0,
    z: rnd(0.03, 0.24),
    ph: rnd(0, 9),
    wt: rnd(0, 0.3),
    wd: 0,
    sp: 1,
    fl: 0
  };
};
function z9Start() {
  vieDesBancs.S = [];
  vieDesBancs.taps = [];
  const far = q => vieDesBancs.S.every(s => s.p.dot(q) < Math.cos(0.5)),
    room = q => {
      for (let i = 0; i < 6; i++) {
        if (!okBanc(Sphere.decaler(q, 0.07, i, _v5))) return false;
      }
      return true;
    },
    pod = betes.dolph[0],
    her = betes.herons[0];
  const add = p => {
    if (p) vieDesBancs.S.push(bancsDePoissons.creer(p));
  };
  if (pod) add(Sphere.chercherLieu(q => okBanc(q) && room(q), 400, pod.p, 0.4)); /* un banc au large, près des dauphins */
  add(
    Sphere.chercherLieu(
      q => okBanc(q) && far(q) && room(q) && Planete.altitude(q) > -0.045,
      1500,
      her ? her.p : undefined,
      her ? 0.35 : undefined
    ) || Sphere.chercherLieu(q => okBanc(q) && far(q) && room(q), 3000)
  ); /* un près de la côte */
  while (vieDesBancs.S.length < bancsDePoissons.max) {
    const p = Sphere.chercherLieu(q => okBanc(q) && far(q) && room(q), 3000);
    if (!p) break;
    add(p);
  }
}
const z9At = (S, x, y, out) => out.copy(S.p).addScaledVector(S.u, x).addScaledVector(S.v, y).normalize();

function z9Sim(dt) {
  for (const t of vieDesBancs.taps) t.t -= dt;
  vieDesBancs.taps = vieDesBancs.taps.filter(t => t.t > 0);
  z9Pod(dt);
  vieDesBancs.vivreMouettes(dt);
  z9Heron(dt);
  for (const S of vieDesBancs.S) {
    const F = S.F,
      n = F.length;
    if (!n) continue;
    if (S.p.dot(contemplation.vc) < Math.cos(0.95)) {
      if (n < bancsDePoissons.n && (S.grow += dt) > naissances.pousser()) {
        S.grow = 0;
        F.push(Object.assign(z9Fishy(F[0].a), { x: F[0].x, y: F[0].y }));
      }
      continue;
    }
    const night = Horloge.faitNuit(S.p),
      T9 = vieDesBancs.menaces(S);
    /* humeur du banc : filer, tourner ; la peur le met en boule */
    if ((S.mt -= dt) <= 0) {
      S.mode = S.mode === 'banc' && !night ? 'tour' : 'banc';
      S.mt = S.mode === 'tour' ? rnd(18, 30) : rnd(20, 38);
      if (S.mode === 'tour') S.spin = Math.random() < 0.5 ? 1 : -1;
    }
    S.fear = Math.max(0, (S.fear || 0) - dt);
    const mill = S.fear > 0 || S.mode === 'tour',
      rA = mill ? bancsDePoissons.rAm : bancsDePoissons.rA,
      Rm = bancsDePoissons.R * Math.sqrt(n / 70) * (S.fear > 0 ? 0.8 : 1);
    if (n < bancsDePoissons.n && (S.grow += dt) > naissances.pousser()) {
      S.grow = 0;
      F.push(Object.assign(z9Fishy(F[0].a), { x: F[0].x, y: F[0].y }));
    }
    /* retour vers les eaux connues, avec un long balancement */
    let hx = 0,
      hy = 0;
    if (S.p.dot(S.home) < Math.cos(0.28)) {
      hx = S.home.dot(S.u);
      hy = S.home.dot(S.v);
      const l = Math.hypot(hx, hy) || 1;
      hx *= 0.45 / l;
      hy *= 0.45 / l;
    }
    if (S.refT > 0) {
      /* le temps d'aller se cacher entre les algues, et d'y rester un peu */
      S.refT -= dt;
      hx = S.ref.p.dot(S.u);
      hy = S.ref.p.dot(S.v);
      const l = Math.hypot(hx, hy) || 1;
      hx *= 0.8 / l;
      hy *= 0.8 / l;
    }
    let nal = 0,
      vx = 0,
      vy = 0,
      L = 0;
    const slow = night ? 0.6 : 1;
    for (const f of F) {
      f.ca = Math.cos(f.a);
      f.sa = Math.sin(f.a);
    }
    nuees.eclairer(S, dt, S.mode === 'banc' && !night && !(S.fear > 0));
    const rT2 = bancsDePoissons.rT * bancsDePoissons.rT;
    for (const f of F) {
      const ca = f.ca,
        sa = f.sa;
      let sx = 0,
        sy = 0,
        ax = 0,
        ay = 0,
        cx = 0,
        cy = 0,
        na = 0,
        nc = 0,
        fris = false,
        scare = null;
      for (const o of F) {
        if (o === f) continue;
        const dx = o.x - f.x,
          dy = o.y - f.y,
          d2 = dx * dx + dy * dy;
        if (d2 > rT2) continue;
        const d = Math.sqrt(d2) + 1e-6;
        if (o.fr > 0 && o.fr < 0.33 && d < 0.03) fris = true;
        if (o.al > 0 && o.at > 0.06 && o.gen < 4 && d < bancsDePoissons.alarme && (!scare || o.gen < scare.gen)) scare = o;
        if (d < bancsDePoissons.rR) {
          const k = (1 - d / bancsDePoissons.rR) / d;
          sx -= dx * k;
          sy -= dy * k;
        } else if ((dx * ca + dy * sa) / d < -0.5) continue;
        else if (d < rA) {
          ax += o.ca;
          ay += o.sa;
          na++;
        } else {
          cx += dx / d;
          cy += dy / d;
          nc++;
        }
      }
      let X = sx * bancsDePoissons.sep + ca * 0.3 + hx,
        Y = sy * bancsDePoissons.sep + sa * 0.3 + hy;
      Nuees.frissonner(f, fris, dt);
      if (f.ecl > 0) {
        /* en éclaireur : droit devant, puis retour vers les siens */
        f.ecl -= dt;
        const d = Math.hypot(f.x, f.y) + 1e-6;
        cx = cy = nc = 0;
        if (f.ecl < 1) {
          X -= (f.x / d) * 3;
          Y -= (f.y / d) * 3;
        }
      }
      const kA = night ? 0.5 : f.ecl > 0 ? 0.2 : 1;
      if (na) {
        X += (ax / na) * bancsDePoissons.ali * kA;
        Y += (ay / na) * bancsDePoissons.ali * kA;
      }
      if (nc) {
        X += (cx / nc) * bancsDePoissons.coh;
        Y += (cy / nc) * bancsDePoissons.coh;
      }
      if (mill && !night) {
        const d = Math.hypot(f.x, f.y) + 1e-6,
          k = Math.max(0, d / Rm - 1) * 1.5;
        X += ((-f.y / d) * S.spin - (f.x / d) * k) * bancsDePoissons.tan;
        Y += ((f.x / d) * S.spin - (f.y / d) * k) * bancsDePoissons.tan;
      }
      /* la menace */
      let hit = null,
        hd = 9;
      for (const t of T9) {
        const d = Math.hypot(t[0] - f.x, t[1] - f.y);
        if (d < t[2] && d < hd) {
          hd = d;
          hit = t;
        }
      }
      if (f.al > 0) {
        f.al -= dt;
        f.at += dt;
        if (f.al <= 0) f.calm = 3;
      } else f.calm = Math.max(0, (f.calm || 0) - dt);
      if (hit) {
        if (!(f.al > 0)) f.at = 0;
        f.al = 0.7;
        f.gen = 0;
        const d = hd + 1e-6,
          k = 5.5 * (1.3 - hd / hit[2]);
        X += ((f.x - hit[0]) / d) * k;
        Y += ((f.y - hit[1]) / d) * k;
        if (hit[3] !== null) {
          X -= Math.cos(hit[3]) * k * 0.55;
          Y -= Math.sin(hit[3]) * k * 0.55;
        }
        S.last = hit[4];
      } else if (scare && !(f.al > 0) && !(f.calm > 0) && Math.random() < dt * 9) {
        f.al = 0.45;
        f.at = 0;
        f.gen = scare.gen + 1;
      }
      if (f.al > 0) nal++;
      /* la côte : regarder devant, tourner du côté le plus profond */
      if ((f.wt -= dt) <= 0) {
        f.wt = rnd(0.2, 0.35);
        const look = o => {
            z9At(S, f.x + Math.cos(f.a + o) * 0.028, f.y + Math.sin(f.a + o) * 0.028, _v5);
            return Planete.estPolaire(_v5) || Planete.estGelee(_v5) ? 1 : Planete.altitude(_v5);
          },
          h0 = look(0);
        f.wd = h0 > -0.018 ? (look(0.9) < look(-0.9) ? 1 : -1) : 0;
      }
      let e = Math.atan2(Y, X) - f.a;
      e = Math.atan2(Math.sin(e), Math.cos(e));
      const fast = f.al > 0,
        lim = fast ? 8 : bancsDePoissons.turn;
      let w = clamp(e * (fast ? 9 : 5), -lim, lim) + rnd(-0.5, 0.5) * bancsDePoissons.noise;
      if (f.wd) w = f.wd * 5;
      f.nw = w;
      f.sp += ((fast ? bancsDePoissons.fuite / bancsDePoissons.v : f.ecl > 0 ? 2.1 : 1) - f.sp) * Math.min(1, dt * (fast ? 14 : 2));
    }
    let mx = 0,
      my = 0;
    for (const f of F) {
      f.w += (f.nw - f.w) * Math.min(1, dt * 12);
      f.a += f.nw * dt;
      const v = bancsDePoissons.v * f.sp * slow * dt,
        x = f.x + Math.cos(f.a) * v,
        y = f.y + Math.sin(f.a) * v;
      z9At(S, x, y, _v5);
      if (Planete.altitude(_v5) < -0.01 || Planete.altitude(z9At(S, f.x, f.y, _v5b)) > -0.01) {
        f.x = x;
        f.y = y;
      } else f.a += dt * 8;
      mx += f.x;
      my += f.y;
    }
    mx /= n;
    my /= n;
    for (const f of F) {
      f.x -= mx;
      f.y -= my;
      const d = Math.hypot(f.x, f.y) + 1e-6;
      vx += Math.cos(f.a);
      vy += Math.sin(f.a);
      L += (f.x * Math.sin(f.a) - f.y * Math.cos(f.a)) / d;
      if (d > 0.3) {
        f.x *= 0.3 / d;
        f.y *= 0.3 / d;
      }
    }
    z9At(S, mx, my, S.p);
    S.u.addScaledVector(S.p, -S.u.dot(S.p)).normalize();
    S.v.crossVectors(S.p, S.u).normalize();
    S.pol = Math.hypot(vx, vy) / n;
    S.rot = L / n;
    S.al = nal / n;
    const vis = S.p.dot(contemplation.vc) > Math.cos(0.25);
    if (S.al > (S.last === 'g' || S.last === 'p' ? 0.7 : 0.3) && !(S.fear > 0)) {
      S.fear = rnd(7, 11);
      S.ref = foretsDeKelp.refuge(S.p);
      if (S.ref) {
        S.fear = 3;
        S.mode = 'banc';
        S.refT = S.mt = rnd(20, 30);
        foretsDeKelp.st.refuges++;
      }
      S.spin = L >= 0 ? 1 : -1;
      contemplation.evenement(S.last === 'h' || S.last === 't' ? 'schoolsplit' : 'schoolfear', S.p);
      Carnet.remarquer('split', S.p);
    }
    if (Math.abs(S.rot) > 0.75) {
      if ((S.rotT += dt) > 3) {
        S.rotT = -60;
        contemplation.evenement('mill', S.p);
        Carnet.remarquer('mill', S.p);
      }
    } else if (S.rotT > 0) S.rotT = 0;
    if (vis) Carnet.inscrire('sardine');
    if (nal > 6 && Math.random() < dt * 5) {
      const f = pick(F);
      z9At(S, f.x, f.y, _v5);
      lancerParticule(2, _v5.clone().multiplyScalar(R + 0.012), _v5, 0, 0, 0.8, 0.08, '#fff');
      if (Math.random() < 0.35 && contemplation.fish.length < MAXFI - 2)
        contemplation.fish.push({
          p: _v5.clone(),
          h: S.u.clone().multiplyScalar(Math.cos(f.a)).addScaledVector(S.v, Math.sin(f.a)).normalize(),
          t: 0,
          dur: rnd(0.6, 0.8),
          hi: rnd(0.15, 0.3),
          c: '#d6e4ee'
        });
    }
  }
}

const z9Away = (p, q) => _v5b.copy(p).multiplyScalar(2).sub(q).normalize();
/* les dauphins : foncer dans le banc, le traverser en sautant, revenir */
function z9Pod(dt) {
  for (const pod of betes.dolph) {
    pod.cd = (pod.cd ?? rnd(12, 30)) - dt;
    if (!pod.hunt) {
      const N = vieDesBancs.plusProche(pod.p, 0.2);
      if (N && pod.cd > 0) {
        Animal.orienter(pod, z9Away(pod.p, N.p), Math.min(1, dt * 0.8));
      }
      /* rassasiés, ils passent au large */ if (pod.cd > 0 || Horloge.faitNuit(pod.p)) continue;
      pod.cd = 6;
      const S = vieDesBancs.plusProche(pod.p, 0.5);
      if (!S) continue;
      pod.hunt = S;
      pod.pass = 0;
      pod.ht = 0;
      pod.out = 0;
      contemplation.evenement('dolphhunt', S.p);
    }
    const S = pod.hunt,
      d = Sphere.distance(pod.p, S.p);
    pod.ht += dt;
    if (pod.out > 0) {
      pod.out -= dt;
    } else {
      Animal.orienter(pod, S.p, Math.min(1, dt * 2.2));
      const q = _v5b.copy(pod.p).addScaledVector(pod.h, 0.05).normalize();
      if (Planete.altitude(q) < -0.014) Animal.faireAvancer(pod, 0.022, dt);
      if (d < 0.03) {
        pod.pass++;
        pod.out = rnd(3, 4.5);
        for (const m of pod.m) {
          if (bancsDePoissons.manger(m.p, 0.035)) lancerGerbe(0, m.p, ['#d6e4ee', '#ffffff'], 4, 0.3, 1, 0.5, 0.035, 3);
          if (m.t > 0.6) m.t = rnd(0.05, 0.5);
        }
        if (pod.pass === 1) Carnet.remarquer('dolphhunt', S.p);
      }
    }
    if (pod.pass >= 3 || pod.ht > 40) {
      pod.hunt = null;
      pod.cd = rnd(80, 130);
    }
  }
}

/* le héron : il ne frappe pour de bon que si une sardine passe à portée */
function z9Heron(dt) {
  for (const h of betes.herons) {
    if (h.st !== 'stand' || Horloge.faitNuit(h.p)) continue;
    const S = vieDesBancs.plusProche(h.p, 0.2);
    if (!S) continue;
    const d = h.p.dot(S.p),
      x = h.p.dot(S.u) / d,
      y = h.p.dot(S.v) / d;
    if ((h.zc = (h.zc || 0) - dt) > 0) continue;
    const f = S.F.find(f => (f.x - x) ** 2 + (f.y - y) ** 2 < 0.036 * 0.036);
    if (f) {
      h.zc = 9;
      Animal.orienter(h, z9At(S, f.x, f.y, _v5), 1);
      h.st = 'strike';
      h.k = 0;
      h.hit = 0;
      h.sard = 1;
    }
  }
}
const z9C = [new THREE.Color('#9fc4dc'), new THREE.Color('#ffffff'), new THREE.Color('#2b4a86'), new THREE.Color('#58e6ff')];
function z9Frame(rdt, now) {
  let i = 0;
  const cv = Math.cos(0.62),
    h = _v5b;
  for (const S of vieDesBancs.S) {
    if (S.p.dot(contemplation.vc) < cv) continue;
    const nk = Horloge.partDeNuit(S.p),
      k = Math.min(1, rdt * 12);
    for (const f of S.F) {
      if (i >= z9Fish.instanceMatrix.count) break;
      const q = z9At(S, f.x, f.y, _v5);
      if (!f.vp) {
        f.vp = q.clone();
        f.va = f.a;
      } else {
        f.vp.lerp(q, k).normalize();
        f.va += Math.atan2(Math.sin(f.a - f.va), Math.cos(f.a - f.va)) * k;
      }
      h.set(0, 0, 0).addScaledVector(S.u, Math.cos(f.va)).addScaledVector(S.v, Math.sin(f.va));
      const roll = clamp(f.w * 0.16 + (f.fr > 0 ? 0.8 * Math.sin((Math.PI * f.fr) / 0.4) : 0), -1, 1),
        beat = Math.sin(now * (9 + f.sp * 5) + f.ph);
      const r9 = R - f.z * (S.fear > 0 ? 1.2 : 1) - 0.01;
      Dessin.repereEn(
        f.vp,
        h,
        r9,
        1.35 * (plongee.k > 0.5 ? clamp((_oa.copy(f.vp).multiplyScalar(r9).distanceTo(camera.position) - 0.16) / 0.3, 0.001, 1) : 1),
        0,
        roll,
        beat * 0.16
      );
      z9Fish.setMatrixAt(i, _zM);
      /* l'éclair d'argent quand une sardine vire ; la nuit, le plancton s'allume sur son passage */
      const fl = clamp(Math.abs(f.w) * 0.22 - 0.12 + (f.al > 0 ? 0.35 : 0) + (f.fr > 0 ? 0.75 : 0), 0, 1);
      f.fl += (fl - f.fl) * Math.min(1, rdt * 9);
      _zc
        .copy(z9C[0])
        .lerp(z9C[1], f.fl)
        .multiplyScalar((1 - f.z * 1.1) * (1 + f.fl * 0.35));
      if (nk > 0) {
        _zc.lerp(z9C[2], nk * 0.75);
        _zc.lerp(z9C[3], nk * clamp(f.fl * 1.1 + 0.12, 0, 0.9));
      }
      z9Fish.setColorAt(i++, _zc);
    }
  }
  z9Fish.count = i;
  z9Fish.instanceMatrix.needsUpdate = z9Fish.instanceColor.needsUpdate = true;
}
