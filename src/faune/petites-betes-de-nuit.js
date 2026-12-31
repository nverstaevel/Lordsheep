const PMC = SUR_TELEPHONE
  ? { web: 4, esc: 7, che: 4, luc: 2, ver: 3, bel: 3, crap: 8, herbe: 420, sil: 2 }
  : { web: 6, esc: 11, che: 6, luc: 3, ver: 4, bel: 4, crap: 13, herbe: 950, sil: 3 };
const _g7a = new V3(),
  _g7b = new V3(),
  _g7c = new V3(),
  _g7d = new V3(),
  _g7K = new THREE.Color(),
  _g7M = new THREE.Matrix4(),
  _g7N = new THREE.Matrix4();
const pmLeve = p => p.z * directionDuSoleil.x - p.x * directionDuSoleil.z > 0,
  pmEl = p => p.dot(directionDuSoleil);
/* la rosée : elle se pose en fin de nuit et s'en va avec le premier soleil */
const pmRosee = p => (ecosysteme.si === 3 ? 0 : pmLeve(p) ? clamp((pmEl(p) + 0.5) * 4, 0, 1) * clamp((0.42 - pmEl(p)) * 5, 0, 1) : 0);
const convientEnPlaine = q => Planete.convientAuxFleurs(q) && Planete.altitude(q) > 0.016 && !Planete.estMouille(q, 0.012),
  pmPres = a => p => p.dot(contemplation.vc) > Math.cos(a);

/* ---------- la caméra au ras du sol ---------- */
const rsP = new V3(),
  rsL = new V3(),
  rsU = new V3(),
  rsA = new V3();
const estSurTerreOuGlace = q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.0015 || Planete.estGelee(q);
function rsVise() {
  if (confortDeVue.fol) return estSurTerreOuGlace(faceAuCiel) ? faceAuCiel.clone() : null;
  const p = plongee.mx !== undefined ? pickDir(plongee.mx, plongee.my) : null;
  return p && Sphere.distance(p, faceAuCiel) < 0.3
    ? estSurTerreOuGlace(p)
      ? p.clone()
      : null
    : estSurTerreOuGlace(faceAuCiel)
      ? faceAuCiel.clone()
      : null;
}

function rsPas(h, d) {
  for (const a of [0, 0.5, -0.5, 1, -1, 1.4, -1.4]) {
    offsetTo(faceAuCiel, h, a, d * Math.cos(a * 0.8), _oc);
    if (estSurTerreOuGlace(_oc)) {
      faceAuCiel.copy(_oc);
      nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
      Regard.relireLesAngles();
      return;
    }
  }
}

const rsPres = k =>
  ['sheep', 'deer', 'stag', 'camel', 'wolf', 'bear', 'boar', 'lynx', 'bouquetin', 'heron', 'flamant', 'elephant'].includes(k)
    ? 1.5
    : {
        escargot: 0.34,
        lucane: 0.32,
        chenille: 0.45,
        araignee: 0.45,
        crapaud: 0.42,
        pisaure: 0.4,
        cigale: 0.42,
        moineau: 0.5,
        etourneau: 0.55,
        hamster: 0.45,
        limace: 0.32,
        cepe: 0.42,
        gerboise: 0.42,
        piqueboeuf: 0.42,
        indicateur: 0.45,
        girafe: 1.9,
        kangourou: 1.15,
        emeu: 1.15,
        koala: 0.6,
        ornitho: 0.5,
        echidne: 0.45,
        wombat: 0.6,
        kooka: 0.5,
        cacatoes: 0.5,
        jardinier: 0.45,
        jaguar: 1.2,
        capybara: 0.95,
        caiman: 1,
        paresseux: 0.7,
        sapajou: 0.6,
        agouti: 0.5,
        toucan: 0.55,
        aras: 0.6,
        colibri: 0.34,
        tapir: 1.3,
        tamanoir: 1.15,
        dendrobate: 0.3,
        coupefeuille: 0.35,
        morpho: 0.42,
        jacana: 0.45,
        violoniste: 0.3,
        periophtalme: 0.3,
        ibisrouge: 0.6,
        lamantin: 1,
        archerp: 0.35,
        requincitron: 0.4,
        raton: 0.6,
        paletuvier: 1,
        tapismousse: 0.3,
        tardigrade: 0.16,
        cloporte: 0.22,
        vessedeloup: 0.26,
        sauterelle: 0.26,
        mante: 0.3,
        tenebrion: 0.3,
        gouttetombe: 0.24,
        champinuit: 0.28,
        loutremer: 0.4,
        oursin: 0.8,
        hippocampe: 1,
        gorette: 0.7,
        choucas: 0.8,
        brumevallee: 0.3,
        nuagechapeau: 0.3,
        arbredrapeau: 0.5,
        zebre: 1.35,
        gnou: 1.35,
        piste: 0.4,
        arbrisseau: 0.5,
        fauvettelisiere: 0.3,
        volcan: 2.6,
        iguanemarin: 0.3,
        fregate: 0.7,
        tortuegeante: 0.55,
        ohia: 0.8,
        fougereile: 0.25,
        bassin: 0.5,
        etoilemer: 0.24,
        anemone: 0.2,
        ermite: 0.2,
        huitrier: 0.4,
        gravelot: 0.24,
        oyat: 0.3,
        macareux: 0.38,
        mouette: 0.42,
        goeland: 0.75,
        falaise: 1.6,
        milan: 0.75,
        picnoir: 0.32,
        perdrix: 0.36,
        pinlande: 1.2,
        bruyere: 0.3,
        epilobe: 0.3,
        morille: 0.2,
        remiz: 0.3,
        sourismoisson: 0.2,
        crecerelle: 0.5,
        belledame: 0.22,
        macaque: 0.5,
        saule: 1.3,
        bouleau: 1.3,
        cerisier: 1.1,
        geyser: 1.2,
        sourcechaude: 1,
        iceberg: 1.3,
        coquelicot: 0.3,
        lavande: 0.3,
        fleurdesert: 0.25,
        virevoltant: 0.3,
        lanterne: 0.4,
        baudroie: 0.42,
        cachalot: 1.6,
        calmar: 0.8,
        dumbo: 0.34,
        cteno: 0.3,
        siphono: 0.7,
        requinbaleine: 1.5,
        osedax: 1,
        myxine: 1,
        boeufmusque: 1,
        loupblanc: 0.85,
        renardpolaire: 0.6,
        harfang: 0.6,
        lemming: 0.24,
        lagopede: 0.42,
        renne: 0.95,
        sterne: 0.5,
        linaigrette: 0.3,
        pavotarctique: 0.28,
        guepier: 0.42,
        cocotier: 1,
        orchidee: 0.32
      }[k] || 0.62;
function rsNear(n) {
  if (camera.near !== n) {
    camera.near = n;
    camera.updateProjectionMatrix();
  }
}
/* pas d'œil dans un tronc ni dans un rocher : on glisse à côté */
function rsBord(q) {
  const f = (p, r) => {
    const d = Sphere.distance(p, q);
    if (d >= r || d < 1e-5) return;
    rsA.copy(q).sub(p).normalize();
    q.copy(p).addScaledVector(rsA, r).normalize();
  };
  for (const t of arbres) if (!t.dead && t.p.dot(q) > 0.994) f(t.p, Dessin.rayonDuTronc(t, 0) + 0.013);
  for (const r of rochers) if (r.p.dot(q) > 0.994) f(r.p, 0.012 + 0.02 * r.s * Math.min(1.4, 0.42 + r.amt * 0.3));
  for (const n of vieDesFourmis.nests) f(n.p, 0.034);
  for (const c of CACTI) if (c.p.dot(q) > 0.994) f(c.p, c.r + 0.024);
  for (const e of contemplation.walkers) if (e.p.dot(q) > 0.994) f(e.p, 0.03);
}

/* au ras du sol, on désigne ce que touche vraiment le doigt */
function rsPick() {
  let b = null,
    bd = 0.09;
  for (const o of contemplation.lookAll()) {
    if (o.p.dot(faceAuCiel) < Math.cos(0.35)) continue;
    const y = o.o && o.o.pmy ? o.o.pmy : 0.05;
    rsA.copy(o.p).multiplyScalar(Planete.rayonDuSol(o.p) + y);
    const t = rsA.distanceTo(camera.position),
      d = Math.sqrt(ray.ray.distanceSqToPoint(rsA)) - t * 0.02;
    if (d < bd) {
      bd = d;
      b = o;
    }
  }
  plongee.pk = b ||= ceQuiSeTait.auBoutDuRayon(ray.ray);
  if (b) return b.p.clone();
  const h = ray.ray.intersectSphere(rsS.set(rsA.set(0, 0, 0), Planete.rayonDuSol(faceAuCiel)), rsA);
  return h ? h.clone().normalize() : null;
}
const rsS = new THREE.Sphere();

/* ---------- les formes ---------- */
const placerEnMatrice = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
const pmFil = Forme.enNombre(
    new THREE.BoxGeometry(1, 1, 1),
    PMC.web * 112,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false })
  ),
  pmGou = Forme.enNombre(Forme.sphere(0.0036, 6, 5), PMC.web * 80 + 260, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
const pmTige = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.004, 0.0065, 0.34, 5), '#8a6a42', placerEnMatrice(0, 0.17, 0)],
    [Forme.cylindre(0.002, 0.003, 0.07, 4), '#8a6a42', placerEnMatrice(0.016, 0.25, 0, 1, 1, 1, 0, 0, -0.7)]
  ]),
  PMC.web * 2,
  0.0025
);
const pmAra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 9, 7), '#a5622c', placerEnMatrice(0, 0, -0.012, 0.9, 0.8, 1.15)],
    [Forme.sphere(0.0035, 5, 4), '#f7e8c8', placerEnMatrice(0, 0.0085, -0.012)],
    [Forme.sphere(0.003, 5, 4), '#f7e8c8', placerEnMatrice(0, 0.0075, -0.02)],
    [Forme.sphere(0.0068, 7, 6), '#6b3d1c', placerEnMatrice(0, 0, 0.004)],
    ...[1, -1].flatMap(k =>
      [1.25, 0.45, -0.4, -1.2].flatMap(a => [
        [
          Forme.boite(0.02, 0.0019, 0.0019),
          '#4b2a14',
          placerEnMatrice(k * Math.cos(a) * 0.013, 0.006, 0.003 + Math.sin(a) * 0.013, 1, 1, 1, 0, -k * a, k * 0.5)
        ],
        [
          Forme.boite(0.022, 0.0015, 0.0015),
          '#7a4a26',
          placerEnMatrice(k * Math.cos(a) * 0.03, 0.003, 0.003 + Math.sin(a) * 0.03, 1, 1, 1, 0, -k * a, -k * 0.65)
        ]
      ])
    )
  ]),
  PMC.web,
  0.0015
);
const pmMou = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.004074, 7, 5), '#3a4048', placerEnMatrice(0, 0, 0.000485, 1, 0.95, 1.1)],
      [Forme.sphere(0.004268, 7, 5), '#3a4048', placerEnMatrice(0, -0.000388, -0.005044, 0.95, 0.85, 1.25)],
      ...[1, -1].map(k => [Forme.sphere(0.002522, 6, 4), '#8a2f2a', placerEnMatrice(k * 0.001746, 0.000485, 0.005044, 0.9, 1.1, 0.9)]),
      ...Modelage.ailettes(0.01213, 0.005044, 0.001358, 0.003686, 0.000485, '#dfe9f2'),
      ...Modelage.pattes(3, {
        z0: 0.002522,
        dz: 0.002134,
        x: 0.00194,
        y: -0.002425,
        X: 0.006402,
        h: -0.002134,
        e: 0.45,
        sol: -0.006014,
        r: 0.0004074,
        c: '#22262c'
      })
    ]),
    PMC.web
  ),
  pmCoc = Forme.enNombre(Forme.sphere(0.009, 8, 6), PMC.web);
const pmEscC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 9, 6), '#cdb48f', placerEnMatrice(0, 0.009, 0, 0.62, 0.5, 2.1)],
      [Forme.cone(0.008, 0.03, 6), '#cdb48f', placerEnMatrice(0, 0.006, -0.042, 1, 1, 0.5, -Math.PI / 2)],
      [Forme.cylindre(0.0016, 0.002, 0.022, 5), '#cdb48f', placerEnMatrice(0.006, 0.024, 0.034, 1, 1, 1, 0.5, 0, -0.25)],
      [Forme.cylindre(0.0016, 0.002, 0.022, 5), '#cdb48f', placerEnMatrice(-0.006, 0.024, 0.034, 1, 1, 1, 0.5, 0, 0.25)],
      [Forme.sphere(0.0027, 5, 4), '#3a2c20', placerEnMatrice(0.009, 0.034, 0.04)],
      [Forme.sphere(0.0027, 5, 4), '#3a2c20', placerEnMatrice(-0.009, 0.034, 0.04)]
    ]),
    PMC.esc,
    0.002
  ),
  pmEscS = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.022, 11, 8), '#ffffff', placerEnMatrice(0, 0.024, -0.008, 0.72, 1, 1.05)],
      ...[1, -1].flatMap(k =>
        [
          [0.0172, 0.0095],
          [0.0105, 0.0135],
          [0.004, 0.0155]
        ].map(([r, x]) => [
          new THREE.TorusGeometry(r, 0.0021, 5, 16),
          '#7a4e2c',
          placerEnMatrice(k * x, 0.024, -0.008, 1, 1, 1, 0, Math.PI / 2)
        ])
      )
    ]),
    PMC.esc,
    0.002
  );
const pmTra = Forme.enNombre(
  new THREE.CircleGeometry(0.0085, 7).rotateX(-Math.PI / 2),
  170,
  new THREE.MeshBasicMaterial({ color: '#f2fbff', transparent: true, opacity: 0.32, depthWrite: false })
);
const pmPla = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.006, 0.3, 6), '#5d9a3c', placerEnMatrice(0, 0.15, 0)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.012, 7, 5),
        i % 2 ? '#e79ac0' : '#f3bcd6',
        placerEnMatrice(0.014 * Math.cos(i * 1.26), 0.305, 0.014 * Math.sin(i * 1.26))
      ]),
      [Forme.sphere(0.012, 7, 5), '#f6cfe2', placerEnMatrice(0, 0.316, 0)]
    ]),
    PMC.che,
    0.0025
  ),
  pmFeu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 5), '#6fb548', placerEnMatrice(0.036, 0, 0, 1.25, 0.1, 0.6)],
      [Forme.boite(0.07, 0.0025, 0.003), '#4c8a30', placerEnMatrice(0.036, 0.003, 0)]
    ]),
    PMC.che * 4,
    0.002
  );
const pmChe = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0088, 7, 6), '#f4f0d6', placerEnMatrice(0, 0, 0)],
      [Forme.cylindre(0.0092, 0.0092, 0.003, 8), '#1f1f1f', placerEnMatrice(0, 0, 0.0022, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.0091, 0.0091, 0.002, 8), '#e9b52c', placerEnMatrice(0, 0, -0.003, 1, 1, 1, Math.PI / 2)]
    ]),
    PMC.che * 8,
    0.0012
  ),
  pmChr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.013, 9, 8), '#ffffff', placerEnMatrice(0, -0.018, 0, 0.85, 1.35, 0.85)],
      [Forme.cone(0.008, 0.018, 7), '#ffffff', placerEnMatrice(0, -0.036, 0, 1, 1, 1, Math.PI)],
      [Forme.cylindre(0.0012, 0.0012, 0.01, 4), '#2a2a2a', placerEnMatrice(0, 0.003, 0)]
    ]),
    PMC.che,
    0.0018
  );
const pmPap = [1, -1].map(k =>
  Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.03, 0.03, 0.002, 9), '#1d1512', placerEnMatrice(k * 0.032, 0, 0.012, 1.15, 1, 0.75, 0, k * 0.35)],
      [Forme.cylindre(0.0235, 0.0235, 0.003, 9), '#ea741c', placerEnMatrice(k * 0.031, 0, 0.0115, 1.15, 1, 0.7, 0, k * 0.35)],
      [Forme.cylindre(0.023, 0.023, 0.002, 9), '#1d1512', placerEnMatrice(k * 0.022, 0, -0.02)],
      [Forme.cylindre(0.0185, 0.0185, 0.003, 9), '#f39a38', placerEnMatrice(k * 0.021, 0, -0.0195)]
    ]),
    PMC.che
  )
);
const pmLuc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 9, 7), '#5a2c18', placerEnMatrice(0, 0.014, -0.014, 0.85, 0.62, 1.35)],
      [Forme.boite(0.001, 0.003, 0.044), '#2c140a', placerEnMatrice(0, 0.0245, -0.015)],
      [Forme.sphere(0.0135, 8, 6), '#3a1c10', placerEnMatrice(0, 0.014, 0.013, 1.05, 0.7, 0.8)],
      [Forme.sphere(0.0095, 7, 6), '#2a140c', placerEnMatrice(0, 0.014, 0.025, 1.2, 0.7, 0.8)],
      ...[1, -1].flatMap(k => [
        [Forme.boite(0.004, 0.004, 0.024), '#7a3a1c', placerEnMatrice(k * 0.009, 0.015, 0.04, 1, 1, 1, 0, k * 0.3)],
        [Forme.boite(0.0035, 0.0035, 0.014), '#7a3a1c', placerEnMatrice(k * 0.0075, 0.015, 0.055, 1, 1, 1, 0, -k * 0.7)]
      ])
    ]),
    PMC.luc * 3,
    0.002
  ),
  pmPat = Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.022, 0.0022, 0.0022), '#241008', placerEnMatrice(0.011, 0, 0)],
      [Forme.boite(0.014, 0.002, 0.002), '#241008', placerEnMatrice(0.025, -0.005, 0, 1, 1, 1, 0, 0, -0.9)]
    ]),
    PMC.luc * 18
  );
const pmVer = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.007, 7, 5), '#6a5236', placerEnMatrice(0, 0, 0.004, 0.8, 0.5, 1.9)]]),
    PMC.ver * 5
  ),
  pmLan = Forme.enNombre(Forme.sphere(0.0065, 7, 5), PMC.ver * 5 + 24, new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  pmHal = Forme.enNombre(
    new THREE.PlaneGeometry(2, 2),
    PMC.ver * 5 + 70,
    new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0.75, ...LUEUR, depthWrite: false })
  );
const pmBel = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0035, 0.005, 0.17, 5), '#4f8a4a', placerEnMatrice(0, 0.085, 0)],
      [Forme.sphere(0.02, 7, 4), '#4f8a4a', placerEnMatrice(0.022, 0.05, 0, 1.2, 0.15, 0.6)],
      [Forme.sphere(0.02, 7, 4), '#4f8a4a', placerEnMatrice(-0.022, 0.075, 0.004, 1.2, 0.15, 0.6)]
    ]),
    PMC.bel * 6,
    0.0025
  ),
  pmBel2 = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.017, 7, 5),
        '#fffbe6',
        placerEnMatrice(0.017 * Math.cos((i * TAU) / 5), 0.006, 0.017 * Math.sin((i * TAU) / 5), 1, 0.3, 0.85, 0, (-i * TAU) / 5)
      ]),
      [Forme.sphere(0.0065, 6, 5), '#ffe27a', placerEnMatrice(0, 0.01, 0)]
    ]),
    PMC.bel * 6,
    0.002
  );
const pmSph = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.011, 8, 6), '#9a7f73', placerEnMatrice(0, 0, 0, 0.85, 0.85, 2)],
    [Forme.sphere(0.0085, 7, 5), '#b89c8c', placerEnMatrice(0, 0.002, 0.021)],
    [Forme.boite(0.0012, 0.0012, 0.034), '#4a3a34', placerEnMatrice(0, -0.004, 0.044, 1, 1, 1, 0.35)],
    [Forme.boite(0.0012, 0.0012, 0.016), '#d8c4b4', placerEnMatrice(0.005, 0.008, 0.032, 1, 1, 1, -0.4, 0.4)],
    [Forme.boite(0.0012, 0.0012, 0.016), '#d8c4b4', placerEnMatrice(-0.005, 0.008, 0.032, 1, 1, 1, -0.4, -0.4)]
  ]),
  26,
  0.002
);
const pmSpA = [1, -1].map(k =>
  Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 4), '#a58a76', placerEnMatrice(k * 0.03, 0, 0.005, 1.2, 0.06, 0.55, 0, k * 0.3)],
      [Forme.sphere(0.016, 7, 4), '#e09a8e', placerEnMatrice(k * 0.018, -0.0005, -0.014, 1, 0.07, 0.8)],
      [Forme.sphere(0.005, 6, 4), '#3d2c3c', placerEnMatrice(k * 0.034, 0.0014, 0.003, 1, 0.2, 1)],
      [Forme.sphere(0.0022, 5, 4), '#f7ead2', placerEnMatrice(k * 0.034, 0.0022, 0.003, 1, 0.3, 1)]
    ]),
    26
  )
);
const pmCra = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.026, 10, 8), '#8d6b43', placerEnMatrice(0, 0.021, 0, 0.95, 0.72, 1.15)],
    [Forme.sphere(0.017, 8, 6), '#94744a', placerEnMatrice(0, 0.029, 0.024, 1.1, 0.75, 0.9)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.006, 7, 6), '#e0a92c', placerEnMatrice(k * 0.012, 0.04, 0.027)],
      [Forme.sphere(0.003, 5, 4), '#17120c', placerEnMatrice(k * 0.0155, 0.041, 0.029, 0.7, 1, 1)],
      [Forme.sphere(0.011, 7, 5), '#7d5e3a', placerEnMatrice(k * 0.024, 0.011, -0.015, 0.8, 0.7, 1.4)],
      [Forme.boite(0.007, 0.02, 0.007), '#7d5e3a', placerEnMatrice(k * 0.02, 0.01, 0.02, 1, 1, 1, 0, 0, k * 0.3)]
    ]),
    ...[
      [0, 0.041, -0.006],
      [0.011, 0.038, -0.012],
      [-0.012, 0.038, -0.004],
      [0.008, 0.039, 0.008],
      [-0.006, 0.038, -0.02]
    ].map(q => [Forme.sphere(0.0035, 5, 4), '#6c4f2e', placerEnMatrice(...q)]),
    [Forme.sphere(0.017, 8, 6), '#d8c39a', placerEnMatrice(0, 0.014, 0.02, 1, 0.6, 0.9)]
  ]),
  PMC.crap,
  0.0025
);
const pmRon = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0055, 0.0075, 0.034, 6), '#efe8dc', placerEnMatrice(0, 0.017, 0)],
    [new THREE.SphereGeometry(0.021, 9, 6, 0, TAU, 0, Math.PI / 2), '#e9dcc4', placerEnMatrice(0, 0.03, 0, 1, 0.8, 1)],
    [Forme.cylindre(0.019, 0.012, 0.004, 9), '#cbb89c', placerEnMatrice(0, 0.029, 0)]
  ]),
  26,
  0.002
);
const pmHer = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4].map(i => [
        Forme.cone(0.0062, 0.1 + 0.025 * (i % 3), 4),
        i % 2 ? '#ffffff' : '#dfeccf',
        placerEnMatrice(
          0.013 * Math.cos(i * 1.3),
          0.05,
          0.013 * Math.sin(i * 1.3),
          1,
          1,
          0.45,
          0.28 * Math.sin(i * 1.3),
          0,
          -0.28 * Math.cos(i * 1.3)
        )
      ])
    ),
    PMC.herbe
  ),
  pmTre = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0018, 0.002, 0.034, 4), '#7dbb55', placerEnMatrice(0, 0.017, 0)],
      ...[0, 1, 2].map(i => [
        Forme.sphere(0.0105, 6, 4),
        '#ffffff',
        placerEnMatrice(0.01 * Math.cos((i * TAU) / 3), 0.035, 0.01 * Math.sin((i * TAU) / 3), 1, 0.18, 0.85, 0, (-i * TAU) / 3)
      ])
    ]),
    Math.round(PMC.herbe / 4)
  ),
  pmCai = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.013, 6, 5), '#ffffff', placerEnMatrice(0, 0.004, 0, 1.2, 0.6, 0.9)],
      [Forme.sphere(0.007, 5, 4), '#e8e2d6', placerEnMatrice(0.02, 0.002, 0.009, 1, 0.6, 1.2)]
    ]),
    Math.round(PMC.herbe / 5)
  );
const pmAll = [
  pmFil,
  pmGou,
  pmTige,
  pmAra,
  pmMou,
  pmCoc,
  pmEscC,
  pmEscS,
  pmTra,
  pmPla,
  pmFeu,
  pmChe,
  pmChr,
  ...pmPap,
  pmLuc,
  pmPat,
  pmVer,
  pmLan,
  pmHal,
  pmBel,
  pmBel2,
  pmSph,
  ...pmSpA,
  pmCra,
  pmRon,
  pmHer,
  pmTre,
  pmCai
];
/* une toile d'épeire : le cadre et les rayons d'abord, puis la spirale, du bord vers le milieu */
const PMT = (() => {
  const S = [],
    N = 11,
    r0 = 0.112,
    w = i => 0.012 * Math.sin(i * 2.7);
  const pt = (i, r) => {
      const a = (i * TAU) / N + 0.2 * w(i) * 10;
      return [Math.cos(a) * r * (1.12 + w(i)), Math.sin(a) * r];
    },
    seg = (a, b, t) =>
      S.push({
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        l: Math.hypot(a[0] - b[0], a[1] - b[1]),
        a: Math.atan2(b[1] - a[1], b[0] - a[0]),
        ex: b[0],
        ey: b[1],
        t
      });
  for (const [i, x, y] of [
    [1, 0.145, 0.15],
    [4, -0.145, 0.14],
    [7, -0.145, -0.12],
    [10, 0.145, -0.12]
  ])
    seg([x, y], pt(i, r0), 1);
  for (let i = 0; i < N; i++) seg([0, 0], pt(i, r0 * 1.02), 1);
  const T = 7;
  for (let t = 0; t < T; t++)
    for (let i = 0; i < N; i++) {
      const f = u => r0 * (1 - (0.87 * u) / (T * N));
      seg(pt(i, f(t * N + i)), pt(i + 1, f(t * N + i + 1)), 0);
    }
  return S;
})();

/* ---------- naissance de ce petit monde ---------- */

function departDesBetesDeNuit() {
  meVierge();
  [
    pmStart0,
    departDuJardin,
    remiseAZeroDesPlaces,
    remiseAZeroDesPetitesFamilles,
    remiseAZeroDeLHiver,
    remiseAZeroDuPrintemps,
    remiseAZeroDeLEte,
    remiseAZeroDeLAutomne,
    remiseAZeroDeLaSavane,
    remiseAZeroDuBush,
    remiseAZeroDeLaJungle,
    ...REGISTRE.map(g => g.reset),
    remiseAZeroDesPetitsRiens
  ].forEach((f, i) => {
    memoireDePlanete.tirer(i + 1);
    f();
  });
}
function pmStart0() {
  vieNocturne.recommencer();
  if (!cercleDeVie.on && !alliances.on) return;
  petitsMondesDeNuit.on = 1;
  store.get('czSol').then(v => {
    if (v) vieNocturne.vu = 1;
  });
  const far = (L, q, a) => L.every(o => (o.p || o.c).dot(q) < Math.cos(a)),
    lieu = (L, a, ok = convientEnPlaine) =>
      Sphere.chercherLieu(
        q =>
          ok(q) &&
          far(L, q, a) &&
          !arbres.some(t => t.p.dot(q) > Math.cos(0.03)) &&
          !rochers.some(r => r.p.dot(q) > Math.cos(0.032)) &&
          !vieDesFourmis.nests.some(n => n.p.dot(q) > Math.cos(0.05)),
        900
      );
  for (let i = 0; i < PMC.web; i++) {
    const p = lieu(petitsMondesDeNuit.W, 0.3);
    if (p)
      petitsMondesDeNuit.W.push(
        new Epeire({ p, h: Sphere.capAuHasard(p), u: rnd(0.2, 1), st: 'guet', t: 0, pt: rnd(15, 50), x: 0, y: 0, a: 0, pmy: 0.17 })
      );
  }
  for (let i = 0; i < PMC.esc; i++) {
    const o = i % 2 && petitsMondesDeNuit.S[i - 1],
      p = o ? Sphere.autourDe(o.p, 0.03, convientEnPlaine, 10) || o.p.clone() : lieu(petitsMondesDeNuit.S, 0.25);
    if (p)
      petitsMondesDeNuit.S.push(
        new Escargot({
          p,
          h: Sphere.capAuHasard(p),
          head: null,
          k: 0,
          t: rnd(0, 9),
          i,
          z: rnd(0.85, 1.25),
          c: new THREE.Color(pick(['#e8c48c', '#d99a5c', '#f0dcae', '#c98a6a'])),
          d: 0,
          pmy: 0.03
        })
      );
  }
  for (const s of petitsMondesDeNuit.S) s.head = s.h;
  for (let i = 0; i < PMC.che; i++) {
    const p = lieu(petitsMondesDeNuit.P, 0.3);
    if (p)
      petitsMondesDeNuit.P.push(
        new Chenille({
          p,
          h: Sphere.capAuHasard(p),
          st: i % 3 ? 'oeuf' : 'mange',
          t: rnd(0, 20),
          g: 0.3,
          y: 0.06,
          f: [1, 1, 1, 1],
          ph: rnd(0, 9),
          pmy: 0.17
        })
      );
  }
  for (let i = 0; i < PMC.luc; i++) {
    const t = pick(arbres.filter(t => t.amt >= 1.5 && !t.dead && far(petitsMondesDeNuit.L, t.p, 0.4))),
      c = t && Sphere.autourDe(t.p, 0.05, q => convientEnPlaine(q) && q.dot(t.p) < Math.cos(0.03), 20);
    if (c)
      petitsMondesDeNuit.L.push({
        c,
        p: c,
        M: [0, 1, 2].map(j => {
          const p = Sphere.autourDe(c, 0.03, convientEnPlaine, 10) || c.clone();
          return { p, h: Sphere.capAuHasard(p), j, w: 0, y: 0, rl: 0, pt: 0, pmy: 0.03 };
        }),
        st: 'jour',
        t: 0
      });
  }
  for (let i = 0; i < PMC.ver; i++) {
    const c =
      lieu(petitsMondesDeNuit.V, 0.35, q => convientEnPlaine(q) && Planete.bruitDeForet(q) > -0.1) || lieu(petitsMondesDeNuit.V, 0.3);
    if (c)
      petitsMondesDeNuit.V.push({
        c,
        p: c,
        F: Array.from({ length: 5 }, () => {
          const p = Sphere.autourDe(c, 0.045, convientEnPlaine, 10) || c.clone();
          return { p, h: Sphere.capAuHasard(p), k: 0, y: rnd(0.015, 0.07), off: 0, pmy: 0.06 };
        }),
        m: null,
        t: rnd(5, 20)
      });
  }
  for (let i = 0; i < PMC.bel; i++) {
    const c = lieu(petitsMondesDeNuit.B, 0.35);
    if (c)
      petitsMondesDeNuit.B.push({
        c,
        p: c,
        F: Array.from({ length: 6 }, (_, j) => {
          const p = Sphere.autourDe(c, 0.028, convientEnPlaine, 10) || c.clone();
          return { p, h: Sphere.capAuHasard(p), o: 0, s: rnd(0.85, 1.25), pmy: 0.17 };
        }),
        S: [],
        t: 0
      });
  }
  for (let i = 0; i < PMC.sil / 2 + 0.5; i++) {
    const c =
      lieu(petitsMondesDeNuit.R, 0.5, q => convientEnPlaine(q) && Planete.bruitDeForet(q) > 0.05) || lieu(petitsMondesDeNuit.R, 0.4);
    if (c)
      petitsMondesDeNuit.R.push({
        p: c,
        k: 0,
        M: Array.from({ length: 13 }, (_, j) => ({
          p: Sphere.decaler(c, 0.021 + rnd(-0.001, 0.001), (j * TAU) / 13, new V3()),
          z: rnd(0.75, 1.3),
          h: Sphere.capAuHasard(c)
        }))
      });
  }
}

/* ---------- l'épeire : elle tisse, elle attend, elle sent ---------- */

/* ---------- les escargots : la pluie est leur soleil ---------- */

/* ---------- la chenille, la chrysalide, le papillon ---------- */

/* ---------- les lucanes : deux armures, une seule place ---------- */

/* ---------- les vers luisants : elle allume, il descend, elle éteint ---------- */

/* ---------- les fleurs de nuit, les sphinx, et l'oreille contre le sonar ---------- */

/* ---------- le grand paon : remonter une odeur dans le noir (surge et zigzag, Baker) ---------- */

/* ---------- la nuit des crapauds : une seule fois, au printemps, vers la mare où ils sont nés ---------- */

function vieDesBetesDeNuit(dt) {
  if (!petitsMondesDeNuit.on || relief.play) return;
  petitsMondesDeNuit.c += dt;
  petitsMondesDeNuit.vivreToiles(dt);
  petitsMondesDeNuit.vivreEscargots(dt);
  petitsMondesDeNuit.vivreChenilles(dt);
  petitsMondesDeNuit.vivreLucanes(dt);
  petitsMondesDeNuit.vivreLanternes(dt);
  petitsMondesDeNuit.vivreNuit(dt);
  petitsMondesDeNuit.vivrePaon(dt);
  petitsMondesDeNuit.vivreCrapauds(dt);
  petitsMondesDeNuit.vivreRonds(dt);
}

/* ---------- l'herbe, vue d'en bas ---------- */
const RSR = 0.105;

/* ---------- le dessin ---------- */
const pmSc = (m, x, y = x, z = x) => m.multiply(_g7N.makeScale(x, y, z));
function pmHalo(p, r, s, c, i) {
  s *= 1.7;
  _g7M
    .makeRotationFromQuaternion(camera.quaternion)
    .scale(_zS.set(s, s, s))
    .setPosition(_g7a.copy(p).multiplyScalar(r));
  Dessin.ajouter(pmHal, _g7M, _g7K.set(c).multiplyScalar(i));
}
function dessinDesBetesDeNuit(rdt, now) {
  for (const m of pmAll) m.count = 0;
  if (!petitsMondesDeNuit.on || relief.play) return;
  const vc = contemplation.vc,
    pre = vieNocturne.k > 0 ? 1 : Dessin.presence(17),
    cv = Math.cos(vieNocturne.k > 0.5 ? 0.3 : 0.55),
    see = p => p.dot(vc) > cv,
    lisse = (e, k) => {
      if (!e.vp || e.vp.dot(e.p) < 0.9997) e.vp = e.p.clone();
      else Dessin.suivreLeSol(e.vp, e.p, Math.min(1, rdt * k));
      return e.vp;
    };
  if (pre) {
    Dessin.fondu = pre;
    for (const W of petitsMondesDeNuit.W) {
      if (!see(W.p)) continue;
      const g = Planete.rayonDuSol(W.p),
        tr = W.sec > 0 ? 0.02 * Math.sin(now * 34) * Math.min(1, W.sec) : 0,
        br = 0.05 * leVent * Math.sin(now * 1.3 + W.pt);
      _g7b.crossVectors(W.p, W.h);
      for (const k of [1, -1]) {
        Dessin.repereEn(
          _g7a
            .copy(W.p)
            .addScaledVector(_g7b, k * 0.0145)
            .normalize(),
          W.h,
          Planete.rayonDuSol(_g7a) - 0.01,
          1
        );
        Dessin.ajouter(pmTige, _zM);
      }
      Dessin.repereEn(W.p, W.h, g + 0.17 - 0.004 * (W.mou || 0), 1, br + tr, 0, 0, 1 - 0.05 * (W.mou || 0));
      _g7M.copy(_zM);
      const n = Math.floor(W.u * PMT.length),
        ros = Math.max(pmRosee(W.p), 0.9 * (W.mou || 0)),
        ep = vieNocturne.k > 0.5 ? 0.0011 : 0.0022;
      for (let i = 0; i < n; i++) {
        if (W.trou && W.trou.has(i)) continue;
        const s = PMT[i];
        _sE.set(0, 0, s.a);
        _sC.makeRotationFromEuler(_sE).setPosition(s.x, s.y, 0);
        _sA.multiplyMatrices(_g7M, _sC);
        pmSc(_sA, s.l, ep * (s.t ? 1.3 : 1), ep);
        Dessin.ajouter(pmFil, _sA, toilesDesHeures.couleur(W, s, i, now, _g7K));
        if (ros > 0.15 && !s.t) {
          _sA.copy(_g7M).multiply(_g7N.makeTranslation(s.x, s.y - 0.001, 0.001));
          const z = ros * (0.55 + 0.45 * Math.sin(i * 7.3));
          pmSc(_sA, z);
          Dessin.ajouter(pmGou, _sA, _g7K.setHSL(0.55 + 0.1 * Math.sin(i), 0.7, 0.86 + 0.14 * Math.sin(now * 3 + i)));
        }
      }
      if (W.st !== 'nid') {
        _sE.set(-Math.PI / 2, 0, 0);
        _sC.makeRotationZ(W.a - Math.PI / 2).setPosition(W.x, W.y, 0.006);
        _sA.multiplyMatrices(_g7M, _sC);
        _sA.multiply(_g7N.makeRotationFromEuler(_sE.set(-Math.PI / 2, Math.PI, 0)));
        const mv = ['tisse', 'court', 'emballe'].includes(W.st);
        pmSc(_sA, 1 + (mv ? 0.06 * Math.sin(now * 22) : 0), 1, 1);
        Dessin.ajouter(pmAra, _sA);
      }
      if (W.m) {
        _sA.copy(_g7M).multiply(_g7N.makeTranslation(W.m.x, W.m.y, 0.006));
        if (W.m.k < 0.6) {
          _sB.makeRotationZ(W.st === 'sent' || W.st === 'court' ? 0.5 * Math.sin(now * 30) : 0);
          Dessin.ajouter(pmMou, _sL.multiplyMatrices(_sA, _sB));
        }
        if (W.m.k > 0.05) Dessin.ajouter(pmCoc, pmSc(_sA, W.m.k, W.m.k * 1.3, W.m.k), _g7K.set('#f4f1ea'));
      }
    }
    for (const s of petitsMondesDeNuit.S) {
      if (!see(s.p) || !(s.z > 0)) continue;
      lisse(s, 6);
      const u = Math.sin(now * 2.4 + s.i);
      Dessin.repereEn(
        s.vp,
        Dessin.tourDeFace(s.vp, s.h),
        Planete.rayonDuSol(s.vp),
        1.25 * s.z,
        0,
        0,
        s.bi > 0 ? 0.25 * Math.sin(now * 1.1 + s.i) : 0
      );
      _g7M.copy(_zM);
      _sA.copy(_g7M);
      if (s.k > 0.06) Dessin.ajouter(pmEscC, pmSc(_sA, 0.5 + 0.5 * s.k, 0.4 + 0.6 * s.k, s.k * (1 + (s.moving ? 0.05 * u : 0))));
      Dessin.attacher(_sB, _g7M, 0, -0.004 * (1 - s.k), 0, 0.05 * u * s.k, 0, 0);
      Dessin.ajouter(pmEscS, _sB, s.c);
    }
    for (const t of petitsMondesDeNuit.tr)
      if (see(t.p)) {
        Dessin.repereEn(t.p, _g7a.set(t.p.y, -t.p.x, 0.01), Planete.rayonDuSol(t.p) + 0.004, 1.2 * (1 - t.t / 95));
        Dessin.ajouter(pmTra, _zM);
      }
    for (const P of petitsMondesDeNuit.P) {
      if (!see(P.p)) continue;
      const v = 0.05 * leVent * Math.sin(now * 1.5 + P.ph),
        hiv = ecosysteme.si === 3;
      Dessin.repereEn(P.p, P.h, Planete.rayonDuSol(P.p) - 0.006, 1, v, v);
      _g7M.copy(_zM);
      if (!hiv || P.st === 'chrys') Dessin.ajouter(pmPla, _g7M);
      if (!hiv)
        for (let i = 0; i < 4; i++) {
          Dessin.attacher(_sA, _g7M, 0, 0.075 + i * 0.055, 0, 0, i * 2.2, 0.3);
          Dessin.ajouter(pmFeu, pmSc(_sA, 0.15 + 0.85 * P.f[i], 1, 0.4 + 0.6 * P.f[i]));
        }
      if (P.st === 'mange') {
        const z = 0.45 + 0.75 * P.g;
        for (let i = 0; i < 8; i++) {
          const on = P.moving ? 0.006 * Math.max(0, Math.sin(now * 6 - i * 0.9)) : i === 0 ? 0.003 * Math.sin(now * 13) : 0;
          Dessin.attacher(_sA, _g7M, 0, P.y + (3.5 - i) * 0.0125 * z, 0.0085 * z + on, -Math.PI / 2, 0, 0);
          Dessin.ajouter(pmChe, pmSc(_sA, z));
        }
      }
      if (P.st === 'pend')
        for (let i = 0; i < 8; i++) {
          const a = (i / 7) * 2.4;
          Dessin.attacher(
            _sA,
            _g7M,
            0.034 + 0.02 * Math.sin(a) * 0.7,
            0.232 - 0.0095 * i + 0.012 * (i > 5 ? i - 5 : 0),
            0.0,
            Math.PI / 2 + a * 0.3,
            0,
            0
          );
          Dessin.ajouter(pmChe, pmSc(_sA, 1.1));
        }
      if (P.st === 'chrys' || P.st === 'eclot') {
        const m = P.st === 'eclot' ? 1 : P.mur || 0;
        Dessin.attacher(_sA, _g7M, 0.034, 0.232, 0, 0.06 * Math.sin(now * 1.4 + P.ph) + (m > 0.8 ? 0.05 * Math.sin(now * 9) : 0));
        if (P.st === 'eclot') pmSc(_sA, 0.75, 1, 0.75);
        Dessin.ajouter(pmChr, _sA, _g7K.set('#9fdc8a').lerp(_g7d2.set(P.st === 'eclot' ? '#e8e4d6' : '#8a4a1c'), m));
      }
      if (P.st === 'eclot') {
        const o = clamp(P.t / 12, 0.12, 1),
          b = P.t > 15 ? 0.9 + 0.55 * Math.sin((P.t - 15) * 2.4) : 1.45;
        Dessin.attacher(_sB, _g7M, 0.034, 0.19 - 0.02 * o, 0.012, -Math.PI / 2, 0, 0);
        for (const i of [0, 1]) {
          Dessin.attacher(_sA, _sB, 0, 0, 0, 0, 0, (i ? -1 : 1) * b);
          Dessin.ajouter(pmPap[i], pmSc(_sA, 0.9 * o, 1, 0.35 + 0.6 * o));
        }
      }
    }
    for (const L of petitsMondesDeNuit.L)
      for (const m of L.M) {
        if (!(m.k > 0.02) || !see(m.p)) continue;
        lisse(m, 12);
        m.w += m.moving ? rdt * 13 : 0;
        Dessin.repereEn(
          m.vp,
          Dessin.tourDeFace(m.vp, m.h),
          Planete.rayonDuSol(m.vp) + m.y + (m.rl ? 0.024 * Math.sin(Math.min(Math.PI, m.rl) / 2) : 0),
          1.3 * m.k * (m.j === 2 ? 0.78 : 1),
          m.pt || 0,
          m.rl || 0
        );
        Dessin.ajouter(pmLuc, _zM);
        _g7M.copy(_zM);
        const fl = m.rl > 2;
        for (let i = 0; i < 6; i++) {
          const g = i % 2 ? -1 : 1,
            j = i >> 1,
            a = Math.sin((fl ? now * 17 : m.w) + j * 2.1 + (g > 0 ? 0 : Math.PI));
          Dessin.attacher(
            _sA,
            _g7M,
            g * 0.011,
            0.011,
            0.012 - j * 0.014,
            0,
            (g > 0 ? 0 : Math.PI) + g * (j - 1) * 0.5 + 0.35 * a,
            fl ? 0.5 * a : 0
          );
          Dessin.ajouter(pmPat, _sA);
        }
      }
    for (const B of petitsMondesDeNuit.B)
      for (const f of B.F) {
        if (!B.ok || !see(f.p)) continue;
        const v = 0.05 * leVent * Math.sin(now * 1.6 + f.s * 9);
        Dessin.repereEn(f.p, f.h, Planete.rayonDuSol(f.p) - 0.004, f.s, v, v);
        _g7M.copy(_zM);
        Dessin.ajouter(pmBel, _g7M);
        Dessin.attacher(_sA, _g7M, 0, 0.168, 0, 0.35);
        Dessin.ajouter(pmBel2, pmSc(_sA, 0.3 + 0.85 * f.o, 1.5 - 0.5 * f.o, 0.3 + 0.85 * f.o));
        if (f.o > 0.6 && pmEl(f.p) < -0.1) pmHalo(f.p, Planete.rayonDuSol(f.p) + 0.17 * f.s, 0.045, '#fff3c0', 0.5 * f.o);
      }
    const C = petitsMondesDeNuit.C;
    if (C)
      for (const k of C.K) {
        if (!see(k.p) || k.k <= 0) continue;
        lisse(k, 14);
        const eau = k.st === 'mare';
        Dessin.repereEn(
          k.vp,
          Dessin.tourDeFace(k.vp, k.h),
          Math.max(Planete.rayonDuSol(k.vp), eau ? R - 0.012 : 0) + k.y,
          1.35 * k.z * k.k * (1 + (k.co > 0 ? 0.06 * Math.sin(now * 26) : 0)),
          k.sa > 0 ? -0.35 * Math.cos((Math.PI * k.sa) / 0.42) : 0
        );
        Dessin.ajouter(pmCra, _zM);
      }
    for (const r of petitsMondesDeNuit.R) {
      if (r.k <= 0 || !see(r.p)) continue;
      const nu = clamp(-pmEl(r.p) * 6, 0, 1);
      for (const m of r.M) {
        Dessin.repereEn(m.p, m.h, Planete.rayonDuSol(m.p) - 0.003, 1.5 * m.z * enDouceur(r.k));
        Dessin.ajouter(pmRon, _zM, _g7K.set('#ffffff').lerp(_g7d2.set('#9affc0'), 0.7 * nu));
      }
      if (nu > 0.05)
        for (let i = 0; i < 13; i += 3)
          pmHalo(r.M[i].p, Planete.rayonDuSol(r.M[i].p) + 0.05, 0.06, '#58ffa0', 0.55 * nu * r.k * (0.8 + 0.2 * Math.sin(now * 1.3 + i)));
      if (vieNocturne.k > 0.5 && Math.random() < rdt * 5)
        lancerGerbe(0, pick(r.M).p, ['#e8dcc4', '#c8ffd8'], 1, 0.06, 0.16, 2.6, 0.012, -0.04);
    }
  }
  for (const V of petitsMondesDeNuit.V) {
    if (!see(V.c)) continue;
    for (const f of V.F) {
      if (f.k < 0.03) continue;
      const r = Planete.rayonDuSol(f.p) + f.y;
      Dessin.repereEn(f.p, f.h, r, 1.5);
      Dessin.ajouter(pmVer, _zM);
      _g7M.makeScale(1, 1, 1).setPosition(
        _g7a
          .copy(f.p)
          .addScaledVector(f.h, -0.0011)
          .normalize()
          .multiplyScalar(r + 0.001)
      );
      Dessin.ajouter(pmLan, _g7M, _g7K.set('#c8ff6a').multiplyScalar(f.k));
      pmHalo(f.p, r, 0.05 + 0.008 * Math.sin(now * 1.7 + f.y * 90), '#a8ff4a', 0.8 * f.k);
    }
    const m = V.m;
    if (m && !m.la) {
      _g7M.makeScale(0.5, 0.5, 0.5).setPosition(_g7a.copy(m.p).multiplyScalar(Planete.rayonDuSol(m.p) + m.y));
      Dessin.ajouter(pmLan, _g7M, _g7K.set('#6b5a3a'));
    }
  }
  const vole = (m, s, y, bat) => {
    if (!see(m.p)) return;
    lisse(m, 14);
    Dessin.repereEn(m.vp, Dessin.tourDeFace(m.vp, m.h), Planete.rayonDuSol(m.vp) + y, s, bat === null ? 0.9 : 0);
    if (Dessin.ajouter(pmSph, _zM) < 0) return;
    _g7M.copy(_zM);
    for (const i of [0, 1]) {
      Dessin.attacher(_sA, _g7M, 0, 0.004, 0.004, 0, 0, (i ? -1 : 1) * (bat ?? 0.15));
      Dessin.ajouter(pmSpA[i], _sA);
    }
  };
  for (const B of petitsMondesDeNuit.B)
    for (const m of B.S) vole(m, 1.15, m.y, m.st === 'tombe' ? null : 0.15 + 0.85 * Math.sin(now * (m.st === 'boit' ? 34 : 24) + m.ph));
  const G = petitsMondesDeNuit.G;
  if (G && see(G.p)) {
    const z = 1 - clamp((G.fin || 0) / 4, 0, 1),
      b = 0.3 + 0.12 * Math.sin(now * 1.2);
    G.h = G.h || Sphere.capAuHasard(G.p);
    Dessin.repereEn(G.p, Dessin.tourDeFace(G.p, _g7a.copy(G.p).sub(G.tr.p)), Planete.rayonDuSol(G.p) + 0.2, 1.9 * z, -Math.PI / 2);
    Dessin.ajouter(pmSph, _zM);
    _g7M.copy(_zM);
    for (const i of [0, 1]) {
      Dessin.attacher(_sA, _g7M, 0, 0.004, 0.004, 0, 0, (i ? -1 : 1) * b);
      Dessin.ajouter(pmSpA[i], _sA);
    }
    for (const m of G.M) vole(m, 1.7 * z, m.st === 'pose' ? 0.2 : m.y, m.st === 'pose' ? 0.2 : 0.1 + 0.95 * Math.sin(now * 13 + m.i));
    _g7d.crossVectors(G.p, G.v).normalize();
    for (const q of G.Q) {
      if (pmHal.count >= pmHal.instanceMatrix.count) break;
      _g7b.copy(G.p).addScaledVector(G.v, q.d).addScaledVector(_g7d, q.y).normalize();
      const f = clamp(1 - q.d / 0.34, 0, 1) * Math.min(1, q.t);
      pmHalo(_g7b, Planete.rayonDuSol(_g7b) + 0.2 + 0.02 * Math.sin(now + q.w * 9), 0.04 + 0.1 * q.d, '#ff9ad8', 0.5 * f);
    }
  }
  Dessin.fondu = 1;
  vieNocturne.dessinerHerbe(rdt, now);
  for (const m of pmAll)
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
}
const _g7d2 = new THREE.Color();

/* ---------- la balade, les mots ---------- */

function reperesDesBetesDeNuit(L) {
  for (const o of petitsMondesDeNuit.compterVies()) L.push({ ...o, w: o.w * 0.55 });
}
