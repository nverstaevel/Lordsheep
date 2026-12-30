/* Les couleurs s'écrivent en toutes lettres ('#ffcf2e') et se relisent plusieurs centaines de fois par image.
   Chacune n'est déchiffrée qu'une fois : ensuite, on retient ses trois composantes. */
class CouleursRetenues {
  static PLACES = 4096;
  connues = new Map();

  brancher() {
    const connues = this.connues,
      dechiffrer = THREE.Color.prototype.setStyle;
    THREE.Color.prototype.setStyle = function (texte) {
      const c = connues.get(texte);
      if (c) {
        this.r = c.r;
        this.g = c.g;
        this.b = c.b;
        return this;
      }
      dechiffrer.call(this, texte);
      if (connues.size >= CouleursRetenues.PLACES) connues.clear();
      connues.set(texte, { r: this.r, g: this.g, b: this.b });
      return this;
    };
    return this;
  }
}
const couleursRetenues = new CouleursRetenues().brancher();
