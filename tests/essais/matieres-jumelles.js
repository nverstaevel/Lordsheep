/* Entre deux matières jumelles, on n'envoie pas les réglages deux fois. L'image doit rester la même, au point près :
   on dessine chaque scène avec et sans ce raccourci, au fil des saisons, des heures et des lieux. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 260, height: 340 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    const moteur = __ev('renderer'),
      gl = moteur.getContext(),
      scene = __ev('scene'),
      camera = __ev('camera'),
      jumelles = __ev('matieresJumelles'),
      raccourci = moteur.jumelles,
      L = gl.drawingBufferWidth,
      H = gl.drawingBufferHeight,
      lire = () => {
        moteur.render(scene, camera);
        const t = new Uint8Array(L * H * 4);
        gl.readPixels(0, 0, L, H, gl.RGBA, gl.UNSIGNED_BYTE, t);
        return t;
      },
      arbres = __ev('arbres'),
      ecarts = [];
    let epargnes = 0,
      pleins = 0;
    for (let s = 0; s < 12; s++) {
      __ev('heureDuMonde += CZSEASON * 0.37; 0');
      __ev('faceAuCiel').copy(arbres[(s * 17) % arbres.length].p);
      __ev('positionDeVue').d = [14, 20, 12.8][s % 3];
      for (let k = 0; k < 8; k++) __frame(0.03);
      moteur.jumelles = null;
      const sans = lire();
      moteur.jumelles = raccourci;
      const avant = jumelles.epargnes,
        avec = lire();
      epargnes += jumelles.epargnes - avant;
      let n = 0;
      for (let i = 0; i < sans.length; i++) if (sans[i] !== avec[i]) n++;
      for (let i = 0; i < sans.length; i += 400) if (sans[i] !== sans[0]) pleins++;
      if (n) ecarts.push('scène ' + s + ' : ' + n);
    }
    return { epargnes: Math.round(epargnes / 12), ecarts, pleins };
  });
  console.log(r.epargnes + ' réglages épargnés par image');
  if (r.epargnes < 60) console.log('MAUVAIS : presque aucune matière jumelle');
  if (r.pleins < 200) console.log('MAUVAIS : les images sont vides');
  for (const e of r.ecarts) console.log('MAUVAIS : image différente, ' + e);
  if (!r.ecarts.length) console.log('images identiques, au point près');
  await h.end();
  process.exit(r.epargnes < 60 || r.pleins < 200 || r.ecarts.length ? 1 : 0);
});
