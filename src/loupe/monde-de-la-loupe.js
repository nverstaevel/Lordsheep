/* ================= v448 : le petit monde de la loupe =================
   Une vraie scène en relief, dessinée par-dessus la planète, dans le rond de la loupe : la surface du pays, et la paroi de terre dessous.
   Une unité vaut la moitié de la hauteur du verre. La terre s'enfonce vers le bas ; ce qui est creusé s'ouvre derrière la paroi. */
class MondeDeLaLoupe {
  static PAS = 32;
  static CAILLOUX = 26;
  static CREUX = 12;
  static GALERIES = 20;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
  /* trois terres peintes à l'avance : quand un pays entre sous le verre, sa terre arrive par le bord avec lui */
  parois = [new ParoiDesCouches()];
  static PAROIS = 3;
  pays = 'herbe';
  /* de combien la terre a glissé sous le verre */
  glisse = 0;
  creux = Array.from({ length: MondeDeLaLoupe.CREUX }, () => new THREE.Vector4(0, 0, -1, -1));
  galeries = Array.from({ length: MondeDeLaLoupe.GALERIES }, () => new THREE.Vector4(0, 99, 0, 99));

  constructor() {
    this.lumiere = new THREE.HemisphereLight('#ffffff', '#b9a48e', 0.72);
    const soleil = new THREE.DirectionalLight('#fff4dd', 0.62);
    soleil.position.set(-1.5, 3, 3);
    this.scene.add(this.lumiere, soleil);
    this.batirLeRond();
    this.batirLaParoi();
    this.batirLeDehors();
    this.batirLesCailloux();
    this.habitants = new HabitantsDeLaLoupe(this);
  }

  /* hors du rond, rien ne se dessine : un masque invisible, tout devant */
  batirLeRond() {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(1, 2, 64),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide })
    );
    const d = 0.2,
      r = d * Math.tan((this.camera.fov * Math.PI) / 360);
    m.position.z = -d;
    m.scale.setScalar(r);
    m.renderOrder = -9;
    this.camera.add(m);
    this.scene.add(this.camera);
  }

  static contour(epaisseur) {
    const m = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed += normalize(normal) * ' + epaisseur.toFixed(4) + ';'
      );
    };
    m.customProgramCacheKey = () => 'loupe' + epaisseur;
    return m;
  }

  /* un petit peuple d'objets semblables, et leur trait d'encre */
  peuple(geometrie, n, epaisseur) {
    const m = new THREE.InstancedMesh(
        geometrie,
        new THREE.MeshToonMaterial({ gradientMap: GM, vertexColors: !!geometrie.attributes.color }),
        n
      ),
      L = [m];
    for (let i = 0; i < n; i++) m.setColorAt(i, WHITE);
    if (epaisseur) {
      const h = new THREE.InstancedMesh(geometrie, MondeDeLaLoupe.contour(epaisseur), n);
      h.instanceMatrix = m.instanceMatrix;
      m.trait = h;
      L.push(h);
    }
    for (const x of L) {
      x.frustumCulled = false;
      x.count = 0;
      this.scene.add(x);
    }
    return m;
  }

  static compter(m, n) {
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (m.trait) m.trait.count = n;
  }

  batirLaParoi() {
    const L = 3.6,
      H = ParoiDesCouches.HAUTE,
      g = (this.geometrieDeLaParoi = new THREE.PlaneGeometry(L, H, MondeDeLaLoupe.PAS, 1));
    g.translate(0, -H / 2, 0);
    const P = g.attributes.position;
    this.bords = Array.from({ length: MondeDeLaLoupe.PAS + 1 }, (_, i) => ({ x: P.getX(i), y: 0 }));
    for (let i = 0; i < P.count; i++) P.setZ(i, MondeDeLaLoupe.creusement(P.getX(i)));
    g.setAttribute('aPays', new THREE.BufferAttribute(new Float32Array(P.count * 3), 3));
    g.setAttribute('aTop', new THREE.BufferAttribute(new Float32Array(P.count), 1));
    this.uParoi = {
      uCr: { value: this.creux },
      uGa: { value: this.galeries },
      uGl: { value: 0 },
      uJo: { value: 1 },
      uVu: { value: new V3(1, 0, 0) },
      uNb: { value: new THREE.Vector2() }
    };
    for (let i = 0; i < 3; i++) this.uParoi['uT' + i] = { value: this.parois[0].texture };
    const matiere = fond => {
      const m = new THREE.MeshBasicMaterial({ map: this.parois[0].texture });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, this.uParoi, { uFond: { value: fond } });
        sh.vertexShader = sh.vertexShader
          .replace(
            'void main() {',
            'varying vec2 vLo; varying float vSo; varying vec3 vPa; attribute vec3 aPays; attribute float aTop; uniform float uGl; void main() {'
          )
          .replace(
            '#include <uv_vertex>',
            `vPa = aPays; vLo = position.xy; vSo = aTop - position.y; vUv = vec2((position.x + uGl) / ${ParoiDesCouches.LARGE.toFixed(1)}, 1. - vSo / ${H.toFixed(1)});`
          );
        sh.fragmentShader = sh.fragmentShader
          .replace(
            'void main() {',
            `varying vec2 vLo; varying float vSo; varying vec3 vPa; uniform sampler2D uT0; uniform sampler2D uT1; uniform sampler2D uT2; uniform vec3 uVu; uniform vec2 uNb; uniform float uJo; uniform vec4 uCr[${MondeDeLaLoupe.CREUX}]; uniform vec4 uGa[${MondeDeLaLoupe.GALERIES}]; uniform float uFond;
            float creuse(vec2 p) {
              float d = 9.;
              for (int i = 0; i < ${MondeDeLaLoupe.CREUX}; i++) { if (float(i) >= uNb.x) break; d = min(d, (length((p - uCr[i].xy) / uCr[i].zw) - 1.) * min(uCr[i].z, uCr[i].w)); }
              for (int i = 0; i < ${MondeDeLaLoupe.GALERIES}; i++) { if (float(i) >= uNb.y) break; vec2 a = p - uGa[i].xy, b = uGa[i].zw - uGa[i].xy; d = min(d, length(a - b * clamp(dot(a, b) / dot(b, b), 0., 1.)) - .1); }
              return d;
            }
            void main() {
              float dc = creuse(vLo);
              if (uFond < .5 ? dc < 0. : vSo < .3) discard;`
          )
          .replace(
            '#include <map_fragment>',
            `float ond = .2 * sin(vSo * 3.7) + .1 * sin(vSo * 9.);
            vec3 pa = clamp((vPa + vec3(ond, -ond, 0.) - .5) * 3. + .5, 0., 1.);
            pa /= max(.001, pa.x + pa.y + pa.z);
            vec3 terre = vec3(0.);
            if (uVu.x > .5) terre += pa.x * texture2D(uT0, vUv).rgb;
            if (uVu.y > .5) terre += pa.y * texture2D(uT1, vUv).rgb;
            if (uVu.z > .5) terre += pa.z * texture2D(uT2, vUv).rgb;
            diffuseColor.rgb *= terre * mix(.35, 1., smoothstep(.5, .75, max(pa.x, max(pa.y, pa.z))));
            diffuseColor.rgb *= 1. - .16 * smoothstep(.55, 1.15, abs(vLo.x));
            /* le bord prend la lumière du dehors ; dessous, la loupe éclaire */
            diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.34, .42, .62), vec3(1.), uJo), smoothstep(.3, .05, vSo));
            if (uFond > .5) diffuseColor.rgb = mix(diffuseColor.rgb * .3, vec3(.09, .06, .05), .45);
            else diffuseColor.rgb = mix(vec3(.1, .07, .06), diffuseColor.rgb, smoothstep(.018, .03, dc));`
          );
      };
      m.customProgramCacheKey = () => 'loupeparoi' + fond;
      return m;
    };
    const paroi = new THREE.Mesh(g, matiere(0)),
      fond = new THREE.Mesh(g, matiere(1));
    fond.position.z = -0.6;
    this.scene.add(paroi, fond);
  }

  /* la paroi s'arrondit autour du regard */
  static creusement(x) {
    return 0.04 * x * x;
  }

  batirLesCailloux() {
    this.cailloux = this.peuple(new THREE.DodecahedronGeometry(0.07, 0), MondeDeLaLoupe.CAILLOUX, 0.014);
    this.pierres = Array.from({ length: MondeDeLaLoupe.CAILLOUX }, (_, i) => ({
      x: ((i * 0.618034) % 1) * ParoiDesCouches.LARGE,
      y: -0.3 - (ParoiDesCouches.HAUTE - 0.4) * ((i * 0.754877) % 1),
      t: 0.6 + 0.9 * ((i * 0.5698) % 1),
      a: i * 1.7
    }));
  }

  /* une place de la planète revient toujours au même endroit sous le verre */
  enroule(x, large) {
    return ((((x - this.glisse) % large) + large * 1.5) % large) - large / 2;
  }

  /* une seule terre partout */
  changer(pays) {
    for (const g of this.bords) ((g.pays = pays), (g.part = 0.5), (g.voisin = undefined));
    this.etendre(pays);
  }

  /* les terres le long de la coupe : chacune à sa vraie place, avec sa limite */
  etendre(pays) {
    if (this.pays !== pays) {
      this.pays = pays;
      this.mer = /^f/.test(pays) && pays !== 'foret';
    }
    this.compteur = (this.compteur || 0) + 1;
    const N = MondeDeLaLoupe.PAS + 1,
      A = this.geometrieDeLaParoi.attributes.aPays,
      vues = this.uParoi.uVu.value.set(0, 0, 0);
    let place = this.chercherLaParoi(pays);
    /* du milieu vers les bords : si les terres sont trop nombreuses, c'est la plus lointaine qui attend */
    const mil = N >> 1,
      P = new Array(N);
    for (const s of [1, -1]) {
      let q = place;
      for (let i = mil; i >= 0 && i < N; i += s) {
        q = this.chercherLaParoi(this.bords[i].pays, q);
        P[i] = q;
      }
    }
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < 3; k++) {
        /* la limite tombe où elle est vraiment, même entre deux points de la paroi */
        const c = this.bords[i],
          autre = c.voisin === undefined ? P[i] : P[c.voisin];
        A.array[i * 3 + k] = A.array[(i + N) * 3 + k] = (k === P[i] ? 0.5 + c.part : 0) + (k === autre ? 0.5 - c.part : 0);
      }
      vues.setComponent(P[i], 1);
    }
    A.needsUpdate = true;
  }

  /* la paroi déjà peinte de ce pays, ou la plus anciennement vue, repeinte */
  chercherLaParoi(pays, sinon = 0) {
    const L = this.parois;
    let i = L.findIndex(p => p.pays === pays);
    if (i < 0) {
      if (L.length < MondeDeLaLoupe.PAROIS && L[0].pays) i = L.push(new ParoiDesCouches()) - 1;
      else i = L.reduce((b, p, j) => ((p.vue || 0) < (L[b].vue || 0) ? j : b), 0);
      if (L[i].vue === this.compteur) return sinon;
      const mer = /^f/.test(pays) && pays !== 'foret';
      L[i].peindre(pays, mer ? COUCHES[pays][0][1] : pays === 'lacgel' ? '#4aa6c8' : (SOLC[pays] || SOLC.herbe)[0]);
      this.uParoi['uT' + i].value = L[i].texture;
    }
    L[i].vue = this.compteur;
    return i;
  }

  static HERBEUX = ['herbe', 'foret', 'jungle', 'savane', 'tourbe'];

  paysEn(x) {
    return this.bords[Math.round(clamp(x / 3.6 + 0.5, 0, 1) * MondeDeLaLoupe.PAS)].pays || this.pays;
  }

  /* --- le dehors : la vraie planète, vue de tout près et coupée devant nous ---
     Le verre a son propre œil, posé au ras du sol. Tout ce qui est devant la coupe disparaît : son image commence là. */
  batirLeDehors() {
    this.oeil = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    this.image = new THREE.WebGLMultisampleRenderTarget(16, 16);
    this.fondDuVerre = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map: this.image.texture, depthWrite: false })
    );
    const d = 12;
    this.fondDuVerre.position.z = -d;
    this.fondDuVerre.scale.setScalar(d * Math.tan((this.oeil.fov * Math.PI) / 360));
    this.fondDuVerre.renderOrder = -5;
    this.camera.add(this.fondDuVerre);
    /* la tranche d'eau, entre la surface et le fond */
    this.tranche = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1, MondeDeLaLoupe.PAS, 1),
      new THREE.MeshBasicMaterial({ color: '#2f9fd0', transparent: true, opacity: 0.32, depthWrite: false })
    );
    this.tranche.frustumCulled = false;
    this.tranche.renderOrder = -4;
    this.scene.add(this.tranche);
  }

  static ENCRE_FINE = 4.4;
  static COUPE = 0.3;
  static CIEL = new THREE.Color();
  static M = new THREE.Matrix4();
  static PLAN = new THREE.Plane();
  static Q = new THREE.Vector4();

  /* le repère du verre sur la planète : x à droite, y vers le ciel, z vers nous ; une unité vaut le rayon du verre */
  /* le vrai sol, même au fond de la mer ; sur la glace, on reste à la surface */
  fond(q, pays) {
    return pays === 'banquise' || pays === 'lacgel' ? Planete.rayonDuSol(q) : R * (1 + Planete.altitude(q));
  }

  installer(p, droite, rayon, rdt) {
    this.echelle = rayon * R;
    const z = _nc.crossVectors(droite, p).normalize(),
      centre = _nb
        .copy(p)
        .addScaledVector(z, rayon * MondeDeLaLoupe.COUPE)
        .normalize(),
      x = _na.crossVectors(centre, z).normalize().negate();
    if (x.dot(droite) < 0) x.negate();
    z.crossVectors(x, centre).normalize();
    const ici = Loupe.sol(p),
      but = this.fond(centre, ici);
    /* le regard monte et descend doucement avec le relief, il ne saute pas d'une marche à l'autre */
    if (!this.neuve) but === this.haut || (this.haut += (but - this.haut) * Math.min(1, rdt * 5));
    else this.haut = but;
    this.pose = Math.abs(but - this.haut) < 1e-4;
    /* la hauteur d'eau au-dessus du fond */
    this.eau = Math.max(0, (R - this.haut) / this.echelle);
    (this.repere = this.repere || new THREE.Matrix4()).makeBasis(x, centre, z).scale(MondeDeLaLoupe.O.scale.setScalar(this.echelle));
    this.repere.setPosition(centre.x * this.haut, centre.y * this.haut, centre.z * this.haut);
    /* le haut de la paroi épouse le vrai relief */
    const q = new V3();
    this.bords.forEach((g, i) => {
      q.copy(centre)
        .addScaledVector(x, g.x * rayon)
        .normalize();
      if (i % 2 === 0 || !g.pays) g.pays = Loupe.sol(q);
      const h = this.fond(q, g.pays),
        c = q.dot(centre);
      g.y = (h * c - this.haut) / this.echelle;
      g.eau = Math.max(g.y, (R * 0.998 * c - this.haut) / this.echelle);
    });
    for (const g of this.bords) ((g.part = 0.5), (g.voisin = undefined));
    for (let i = 0; i < MondeDeLaLoupe.PAS; i += 2) {
      const a = this.bords[i],
        b = this.bords[i + 1],
        c = this.bords[i + 2];
      b.pays = c.pays;
      if (a.pays === c.pays) continue;
      let u = 0,
        v = 1;
      for (let n = 0; n < 5; n++) {
        const m = (u + v) / 2;
        q.copy(centre)
          .addScaledVector(x, lerp(a.x, c.x, m) * rayon)
          .normalize();
        if (Loupe.sol(q) === a.pays) u = m;
        else v = m;
      }
      /* à un pas de part et d'autre, une terre est entièrement elle-même */
      const l = u * 2;
      if (l > 1) b.pays = a.pays;
      a.part = Math.min(a.part, l / 2);
      a.voisin = i + 2;
      b.part = Math.abs(l - 1) / 2;
      b.voisin = l > 1 ? i + 2 : i;
      c.part = Math.min(c.part, (2 - l) / 2);
      c.voisin = i;
    }
    this.etendre(ici);
    const P = this.geometrieDeLaParoi.attributes.position;
    const N = MondeDeLaLoupe.PAS + 1,
      T = this.geometrieDeLaParoi.attributes.aTop;
    for (let i = 0; i < N; i++) {
      const h = this.bords[i].y + 0.015;
      P.setY(i, h);
      T.setX(i, h);
      T.setX(i + N, h);
    }
    P.needsUpdate = T.needsUpdate = true;
    const E = this.tranche.geometry.attributes.position;
    for (let i = 0; i < N; i++) {
      E.setY(i, this.bords[i].eau);
      E.setY(i + N, this.bords[i].y);
    }
    E.needsUpdate = true;
  }

  /* y : la profondeur du regard, 0 à la surface ; jour : 0 la nuit, 1 à midi */
  cadrer(y, jour) {
    const h = this.eau > 0.3 ? 0.25 : 1.25 - 0.95 * clamp(y / 1.3, 0, 1);
    this.camera.position.set(0, -y + h, 3.62);
    this.camera.lookAt(0, -y, 0);
    this.jour = jour;
    this.fondu = y;
    this.fondDuVerre.visible = y < 1.6;
    this.tranche.visible = this.fondDuVerre.visible && this.eau > 0.02;
    this.tranche.material.color.set('#17406e').lerp(MondeDeLaLoupe.CIEL.set('#38acd8'), jour);
  }

  /* une image du dehors, toutes les deux ou trois images : le reste du temps, le verre garde la précédente */
  photographier(points) {
    if (!this.fondDuVerre.visible || !this.repere) return;
    const t = Math.max(16, Math.round(points * renderer.getPixelRatio()));
    if (this.image.width !== t) this.image.setSize(t, t);
    const o = this.oeil,
      c = this.camera;
    c.updateMatrixWorld();
    o.matrixAutoUpdate = false;
    /* le même regard que celui du petit monde, posé sur la planète ; l'échelle passe dans la distance */
    MondeDeLaLoupe.M.copy(this.repere).multiply(c.matrixWorld).decompose(o.position, o.quaternion, MondeDeLaLoupe.O.scale);
    o.matrix.compose(o.position, o.quaternion, MondeDeLaLoupe.UN);
    o.near = 0.05;
    o.far = 40;
    o.updateProjectionMatrix();
    o.updateMatrixWorld(true);
    this.couper(o);
    const A = renderer.autoClear,
      ras = rsK.value;
    /* de si près, le trait d'encre doit s'affiner ; et le contour de la planète n'a rien à faire dans la coupe */
    rsK.value = MondeDeLaLoupe.ENCRE_FINE;
    planetHull.visible = false;
    if (this.eau > 0.02) vagues.hm.color.set('#1b4a7a').lerp(MondeDeLaLoupe.CIEL.set('#4fb6dc'), this.jour);
    renderer.setRenderTarget(this.image);
    renderer.setClearColor(MondeDeLaLoupe.CIEL.set('#1c2a4c').lerp(_nC.set('#aee0f4'), this.jour), 1);
    renderer.autoClear = true;
    scene.autoUpdate = false;
    try {
      fluidite.rendre(o);
    } finally {
      scene.autoUpdate = true;
      rsK.value = ras;
      planetHull.visible = true;
      vagues.hm.color.set(ENCRE);
      renderer.autoClear = A;
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 0);
    }
  }

  static UN = new V3(1, 1, 1);

  /* le premier plan de l'œil devient la coupe elle-même (projection oblique) : ce qui est devant n'est pas dessiné */
  couper(o) {
    const e = this.repere.elements,
      n = _na.set(-e[8], -e[9], -e[10]).normalize(),
      P = MondeDeLaLoupe.PLAN.setFromNormalAndCoplanarPoint(n, _nb.set(e[12], e[13], e[14])).applyMatrix4(o.matrixWorldInverse),
      m = o.projectionMatrix.elements,
      q = MondeDeLaLoupe.Q,
      c = q.set((Math.sign(P.normal.x) + m[8]) / m[0], (Math.sign(P.normal.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]),
      k = 2 / (P.normal.x * c.x + P.normal.y * c.y + P.normal.z * c.z + P.constant * c.w);
    m[2] = P.normal.x * k;
    m[6] = P.normal.y * k;
    m[10] = P.normal.z * k + 1;
    m[14] = P.constant * k;
    o.projectionMatrixInverse.copy(o.projectionMatrix).invert();
  }

  vivre(now) {
    this.uParoi.uGl.value = this.glisse % ParoiDesCouches.LARGE;
    this.uParoi.uJo.value = this.jour;
    let n = 0;
    for (const p of this.pierres) {
      const x = this.enroule(p.x, ParoiDesCouches.LARGE),
        c = ParoiDesCouches.couche(this.paysEn(x), -p.y);
      if (['eau', 'flots', 'lave', 'bulles'].includes(c[3]) || p.y > this.sommet(x) - 0.2 || this.estCreuse(x, p.y, 0.14)) continue;
      MondeDeLaLoupe.poser(this.cailloux, n, x, p.y, MondeDeLaLoupe.creusement(x), p.t, p.a, p.a);
      _nC.set(c[1]).lerp(WHITE, 0.28);
      this.cailloux.setColorAt(n++, _nC);
    }
    MondeDeLaLoupe.compter(this.cailloux, n);
    this.habitants.vivre(now);
  }

  /* la hauteur du sol, à cet endroit de la coupe */
  sommet(x) {
    const u = clamp(x / 3.6 + 0.5, 0, 0.9999) * MondeDeLaLoupe.PAS,
      i = Math.floor(u);
    return lerp(this.bords[i].y, this.bords[i + 1].y, u - i);
  }

  estCreuse(x, y, marge) {
    return (
      this.creux.some(c => c.z > 0 && Math.hypot((x - c.x) / (c.z + marge), (y - c.y) / (c.w + marge)) < 1) ||
      this.galeries.some(g => {
        if (g.y > 50) return false;
        const bx = g.z - g.x,
          by = g.w - g.y,
          t = clamp(((x - g.x) * bx + (y - g.y) * by) / (bx * bx + by * by || 1), 0, 1);
        return Math.hypot(x - g.x - bx * t, y - g.y - by * t) < 0.1 + marge;
      })
    );
  }

  static O = new THREE.Object3D();

  static poser(m, i, x, y, z, taille, tour = 0, penche = 0, tangue = 0) {
    const o = MondeDeLaLoupe.O;
    o.position.set(x, y, z);
    o.rotation.set(tangue, tour, penche);
    o.scale.setScalar(taille);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }

  /* x, y : le centre du verre, en points de l'écran ; r : son rayon */
  rendre(x, y, r, bouge) {
    this.tour = (this.tour || 0) + 1;
    const tous = (bouge ? 1 : 3) + (performances.lent || cadenceAlternee.on ? 1 : 0);
    if (this.tour % tous === 0 || this.neuve) this.photographier(r * 2);
    this.neuve = false;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setScissorTest(true);
    renderer.setScissor(x - r, innerHeight - y - r, r * 2, r * 2);
    renderer.setViewport(x - r, innerHeight - y - r, r * 2, r * 2);
    try {
      renderer.clearDepth();
      renderer.render(this.scene, this.camera);
    } finally {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, innerWidth, innerHeight);
      renderer.autoClear = auto;
    }
  }
}
