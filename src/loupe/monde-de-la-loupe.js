/* ================= v448 : le petit monde de la loupe =================
   Une vraie scène en relief, dessinée par-dessus la planète, dans le rond de la loupe : la surface du pays, et la paroi de terre dessous.
   Une unité vaut la moitié de la hauteur du verre. La terre s'enfonce vers le bas ; ce qui est creusé s'ouvre derrière la paroi. */
class MondeDeLaLoupe {
  static BRINS = 70;
  static CAILLOUX = 26;
  static CREUX = 6;
  static GALERIES = 10;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
  paroi = new ParoiDesCouches();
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
    this.batirLaSurface();
    this.batirLesCailloux();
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
      g = new THREE.PlaneGeometry(L, H, 24, 1);
    g.translate(0, -H / 2, 0);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setZ(i, MondeDeLaLoupe.creusement(P.getX(i)));
    this.uParoi = { uCr: { value: this.creux }, uGa: { value: this.galeries }, uGl: { value: 0 }, uFond: { value: 0 } };
    const matiere = fond => {
      const m = new THREE.MeshBasicMaterial({ map: this.paroi.texture });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, this.uParoi, { uFond: { value: fond } });
        sh.vertexShader = sh.vertexShader
          .replace('void main() {', 'varying vec2 vLo; uniform float uGl; void main() {')
          .replace(
            '#include <uv_vertex>',
            `vLo = position.xy; vUv = vec2((position.x + uGl) / ${ParoiDesCouches.LARGE.toFixed(1)}, 1. + position.y / ${H.toFixed(1)});`
          );
        sh.fragmentShader = sh.fragmentShader
          .replace(
            'void main() {',
            `varying vec2 vLo; uniform vec4 uCr[${MondeDeLaLoupe.CREUX}]; uniform vec4 uGa[${MondeDeLaLoupe.GALERIES}]; uniform float uFond;
            float creuse(vec2 p) {
              float d = 9.;
              for (int i = 0; i < ${MondeDeLaLoupe.CREUX}; i++) if (uCr[i].z > 0.) d = min(d, (length((p - uCr[i].xy) / uCr[i].zw) - 1.) * min(uCr[i].z, uCr[i].w));
              for (int i = 0; i < ${MondeDeLaLoupe.GALERIES}; i++) if (uGa[i].y < 50.) { vec2 a = p - uGa[i].xy, b = uGa[i].zw - uGa[i].xy; d = min(d, length(a - b * clamp(dot(a, b) / dot(b, b), 0., 1.)) - .1); }
              return d;
            }
            void main() {
              float dc = creuse(vLo);
              if (uFond < .5 && dc < 0.) discard;`
          )
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
            diffuseColor.rgb *= 1. - .16 * smoothstep(.55, 1.15, abs(vLo.x));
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
    return 0.16 * x * x;
  }

  batirLaSurface() {
    this.ciel = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial());
    this.ciel.position.set(0, 3, -5);
    this.dessus = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.6, 1, 1), new THREE.MeshBasicMaterial());
    this.dessus.rotation.x = -Math.PI / 2;
    this.dessus.position.set(0, 0, -2.35);
    this.scene.add(this.ciel, this.dessus);
    const g = Forme.assembler([
      [Forme.cone(0.03, 0.24, 4), '#ffffff', matriceTournee(0, 0.09, 0, 1, 1, 1, 0.1, 0)],
      [Forme.cone(0.026, 0.18, 4), '#e8e8e8', matriceTournee(0.03, 0.06, 0.01, 1, 1, 1, 0.4, 1.4)],
      [Forme.cone(0.026, 0.19, 4), '#dddddd', matriceTournee(-0.03, 0.07, 0, 1, 1, 1, 0.4, -1.6)]
    ]);
    this.brins = this.peuple(g, MondeDeLaLoupe.BRINS, 0.006);
    this.places = Array.from({ length: MondeDeLaLoupe.BRINS }, (_, i) => ({
      x: (i * 0.618034 * 5) % 5,
      z: 0.12 - 3 * Math.pow((i * 0.754877) % 1, 1.6),
      t: 0.7 + 0.7 * ((i * 0.5698) % 1),
      a: i * 2.4
    }));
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

  changer(pays) {
    this.pays = pays;
    const c = SOLC[pays] || SOLC.herbe;
    this.mer = /^f/.test(pays) && pays !== 'foret';
    this.herbeux = ['herbe', 'foret', 'jungle', 'savane', 'tourbe', 'mont', 'rouge'].includes(pays);
    this.couleur = this.mer ? COUCHES[pays][0][1] : pays === 'lacgel' ? '#4aa6c8' : c[0];
    this.paroi.peindre(pays, this.couleur);
  }

  /* y : la profondeur du regard, 0 à la surface ; jour : 0 la nuit, 1 à midi */
  cadrer(y, jour) {
    const h = 0.9 - 0.7 * clamp(y / 1.2, 0, 1);
    this.camera.position.set(0, -y + h, 3.62);
    this.camera.lookAt(0, -y, 0);
    const l = 0.42 + 0.58 * jour;
    this.dessus.material.color.set(this.couleur).multiplyScalar(l);
    this.ciel.material.color.set('#16223f').lerp(MondeDeLaLoupe.CIEL.set(this.mer ? '#3b9cc8' : '#aee0f4'), jour);
    this.clarte = l;
    this.fondu = y;
  }

  static CIEL = new THREE.Color();

  vivre(now) {
    this.uParoi.uGl.value = this.glisse;
    const vus = this.fondu < 1.3;
    this.dessus.visible = this.ciel.visible = vus;
    let n = 0;
    if (vus && this.herbeux) {
      _nC.set(this.couleur).multiplyScalar(1.3 * this.clarte);
      for (const b of this.places) {
        const x = this.enroule(b.x, 5);
        MondeDeLaLoupe.poser(
          this.brins,
          n,
          x,
          0,
          b.z + (b.z > -0.1 ? MondeDeLaLoupe.creusement(x) : 0),
          b.t,
          b.a,
          0.1 * Math.sin(now * 1.6 + b.a)
        );
        this.brins.setColorAt(n++, _nC);
      }
    }
    MondeDeLaLoupe.compter(this.brins, n);
    n = 0;
    for (const p of this.pierres) {
      const x = this.enroule(p.x, ParoiDesCouches.LARGE),
        c = ParoiDesCouches.couche(this.pays, -p.y);
      if (['eau', 'flots', 'lave', 'bulles'].includes(c[3]) || this.estCreuse(x, p.y, 0.14)) continue;
      MondeDeLaLoupe.poser(this.cailloux, n, x, p.y, MondeDeLaLoupe.creusement(x), p.t, p.a, p.a);
      _nC.set(c[1]).lerp(WHITE, 0.28);
      this.cailloux.setColorAt(n++, _nC);
    }
    MondeDeLaLoupe.compter(this.cailloux, n);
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
  rendre(x, y, r) {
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
