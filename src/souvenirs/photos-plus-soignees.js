/* ================= v286 : des photos plus soignées =================
   Le papier a du grain, l'image un filet, et le haïku garde ses trois lignes quand la photo est assez grande. */
function foPapier(g, W, H, m, b) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const x = c.getContext('2d'),
    I = x.createImageData(96, 96);
  for (let i = 0; i < I.data.length; i += 4) {
    const v = 150 + Math.random() * 90;
    I.data[i] = v;
    I.data[i + 1] = v * 0.96;
    I.data[i + 2] = v * 0.88;
    I.data[i + 3] = 16;
  }
  x.putImageData(I, 0, 0);
  g.save();
  g.fillStyle = g.createPattern(c, 'repeat');
  g.fillRect(0, 0, W + 2 * m, m);
  g.fillRect(0, m, m, H);
  g.fillRect(W + m, m, m, H);
  g.fillRect(0, H + m, W + 2 * m, b);
  g.strokeStyle = 'rgba(60,48,36,.35)';
  g.lineWidth = Math.max(1, m * 0.05);
  g.strokeRect(m, m, W, H);
  g.restore();
}
/* le cadre du bas : plus haut quand un haïku est à l'écran */
const foHaiku = () => {
  if (!$('poem').classList.contains('on')) return null;
  const L = $('poem')
    .textContent.split('\n')
    .map(x => x.trim())
    .filter(Boolean);
  return L.length === 3 ? L : null;
};
