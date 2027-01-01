/* ================= v503 : les matières jumelles =================
   La planète compte des centaines de matières, et la plupart ne diffèrent que de nom : même pinceau, même couleur, mêmes réglages.
   Entre deux jumelles, Three.js renvoie pourtant tous les réglages. Ici, la seconde garde ceux de la première.
   C'est surtout utile aux navigateurs qui calculent sans accélération. */
class MatieresJumelles {
  /* une famille par pinceau et par jeu de réglages à nous */
  familles = new Map();
  noms = new WeakMap();
  nom = 0;
  /* combien de réglages épargnés depuis le début */
  epargnes = 0;
  static IMAGES = ['alphaMap', 'aoMap', 'lightMap', 'emissiveMap', 'bumpMap', 'normalMap', 'displacementMap', 'specularMap', 'envMap'];

  brancher() {
    renderer.jumelles = (a, b) => this.pareilles(a, b);
  }

  /** La famille d'une matière, ou zéro si elle n'en a pas. On la cherche une fois, quand son pinceau est prêt */
  famille(m, { currentProgram: programme, uniforms }) {
    m._jumelleDe = m.version;
    m._famille = 0;
    const modele = m.isMeshToonMaterial ? 'toon' : m.isMeshBasicMaterial ? 'basic' : '';
    if (!modele || !programme || !uniforms || MatieresJumelles.IMAGES.some(k => m[k])) return;
    const connus = THREE.ShaderLib[modele].uniforms;
    let cle = programme.id + ' ' + m.color.getHexString();
    for (const k of Object.keys(uniforms).sort()) if (!connus[k]) cle += ' ' + k + this.nommer(uniforms[k]);
    if (!this.familles.has(cle)) this.familles.set(cle, this.familles.size + 1);
    m._famille = this.familles.get(cle);
  }

  nommer(reglage) {
    if (!this.noms.has(reglage)) this.noms.set(reglage, ++this.nom);
    return this.noms.get(reglage);
  }

  /* la famille dit ce qui ne change pas ; la couleur et l'opacité, elles, peuvent bouger en route : on les compare à chaque fois */
  pareilles(a, b) {
    if (!b._famille || a._famille !== b._famille || a._jumelleDe !== a.version || b._jumelleDe !== b.version) return false;
    const c = a.color,
      d = b.color;
    if (c.r !== d.r || c.g !== d.g || c.b !== d.b || a.opacity !== b.opacity || a.map !== b.map || a.fog !== b.fog) return false;
    if (a.isMeshToonMaterial) {
      const e = a.emissive,
        f = b.emissive;
      if (a.gradientMap !== b.gradientMap || a.emissiveIntensity !== b.emissiveIntensity) return false;
      if (e.r !== f.r || e.g !== f.g || e.b !== f.b) return false;
    } else if (a.reflectivity !== b.reflectivity) return false;
    this.epargnes++;
    return true;
  }
}
const matieresJumelles = new MatieresJumelles();
matieresJumelles.brancher();
