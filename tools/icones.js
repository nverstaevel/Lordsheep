/* Refait les images de icones/ à partir de icones/icone.glsl, en moins d'une minute :  node tools/icones.js
   L'image est calculée par morceaux, en grand, puis réduite. « Ronde » : plus de ciel autour, le téléphone découpe lui-même la forme.
   Arrondies : pour l'ordinateur et l'onglet. */
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path');
const DOSSIER = path.join(__dirname, '..', 'icones'),
  source = fs.readFileSync(path.join(DOSSIER, 'icone.glsl'), 'utf8'),
  GRAND = 1024;

/* dans la page : le dessin, morceau par morceau */
function peindre({ source, cote, recul }) {
  const T = 64,
    c = document.createElement('canvas'),
    o = document.createElement('canvas');
  c.width = c.height = T;
  o.width = o.height = cote;
  const g = c.getContext('webgl2', { preserveDrawingBuffer: true }),
    x = o.getContext('2d'),
    P = g.createProgram();
  for (const [type, s] of [
    [g.VERTEX_SHADER, 'in vec2 a;void main(){gl_Position=vec4(a,0,1);}'],
    [g.FRAGMENT_SHADER, source]
  ]) {
    const n = g.createShader(type);
    g.shaderSource(n, '#version 300 es\n' + s);
    g.compileShader(n);
    if (!g.getShaderParameter(n, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(n));
    g.attachShader(P, n);
  }
  g.linkProgram(P);
  g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const u = n => g.getUniformLocation(P, n);
  g.uniform2f(u('taille'), cote, cote);
  g.uniform1f(u('lissage'), 1);
  g.uniform1f(u('recul'), recul);
  for (let Y = 0; Y < cote; Y += T)
    for (let X = 0; X < cote; X += T) {
      g.uniform2f(u('coin'), X, Y);
      g.drawArrays(g.TRIANGLES, 0, 3);
      x.drawImage(c, X, cote - Y - T);
    }
  return o.toDataURL();
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }),
    p = await b.newPage(),
    vues = {};
  for (const recul of [1, 1.26]) vues[recul] = await p.evaluate(peindre, { source, cote: GRAND, recul });
  for (const [nom, cote, rond, recul] of [
    ['lune-192', 192, 22, 1],
    ['lune-512', 512, 22, 1],
    ['lune-ronde-512', 512, 0, 1.26],
    ['lune-180', 180, 0, 1]
  ]) {
    await p.setViewportSize({ width: cote, height: cote });
    await p.setContent(
      `<style>body{margin:0}img{display:block;border-radius:${rond}%}</style><img width=${cote} height=${cote} src="${vues[recul]}">`
    );
    await p.evaluate(() => document.images[0].decode());
    await p.screenshot({ path: path.join(DOSSIER, nom + '.png'), omitBackground: true });
  }
  await b.close();
})();
