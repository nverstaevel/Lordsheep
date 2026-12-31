/* ---------- Bruit et relief ---------- */
const perm = new Uint8Array(512);
{
  let s = 20261217;
  const p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const fade = t => t * t * t * (t * (t * 6 - 15) + 10),
  lerp = (a, b, t) => a + (b - a) * t;
function grad(h, x, y, z) {
  h &= 15;
  const u = h < 8 ? x : y,
    v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return (h & 1 ? -u : u) + (h & 2 ? -v : v);
}
function noise(x, y, z) {
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z);
  x -= X;
  y -= Y;
  z -= Z;
  const xi = X & 255,
    yi = Y & 255,
    zi = Z & 255,
    u = fade(x),
    v = fade(y),
    w = fade(z);
  const A = perm[xi] + yi,
    AA = perm[A] + zi,
    AB = perm[A + 1] + zi,
    B = perm[xi + 1] + yi,
    BA = perm[B] + zi,
    BB = perm[B + 1] + zi;
  return lerp(
    lerp(
      lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
      lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u),
      v
    ),
    lerp(
      lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
      lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u),
      v
    ),
    w
  );
}
function baseH(x, y, z) {
  let n = 0,
    a = 1,
    f = 1.3;
  for (let o = 0; o < 5; o++) {
    n += a * noise(x * f + 5.3, y * f + 1.7, z * f + 9.1);
    a *= 0.5;
    f *= 2.1;
  }
  return n * 0.17 + 0.02;
}
let bumps = [];
function bumpAt(b, x, y, z) {
  const d = x * b.x + y * b.y + z * b.z;
  if (d <= b.c) return 0;
  const k = (d - b.c) / (1 - b.c);
  return b.a * k * k * (3 - 2 * k);
}
const HMIN = -0.1,
  HMAX = 0.2,
  NIVEAU_DES_TERRES = 0.004;
/* v498 : passé le plateau, la mer plonge ; une baleine tient debout entre le fond et les vagues */
const PLATEAU = -0.022,
  PENTE_DU_LARGE = 3,
  FOND_DES_MERS = PLATEAU + (HMIN - PLATEAU) * PENTE_DU_LARGE,
  creuserLeLarge = h => (h < PLATEAU ? PLATEAU + (h - PLATEAU) * PENTE_DU_LARGE : h);
/* v64 : en Contemplation, le relief se lit directement sur le maillage (MT.on), montagnes comprises */
class Relief {
  on = 0;
  L = [];

  hauteurAuRepos(p) {
    if (this.on) return mtH(p.x, p.y, p.z);
    let h = baseH(p.x, p.y, p.z);
    for (const b of bumps) h += bumpAt(b, p.x, p.y, p.z);
    return clamp(h, HMIN, HMAX);
  }
}
var relief = new Relief();
let hTop = HMAX;
var ilF = null;
