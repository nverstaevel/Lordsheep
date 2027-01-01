/* L'icône de Lordsheep : la nature qui se regarde. L'agneau regarde le renard, le renard regarde la lune, et le lièvre de la lune les regarde.
   Sous eux, la planète passe du printemps à l'hiver, et une baleine souffle au large.
   Tout est sculpté ici, sans image ni modèle : des boules fondues entre elles, une lumière douce à gauche, et le clair de lune derrière.
   Tout l'important tient dans le cercle du milieu (rayon 0,8), que les téléphones découpent à leur façon. */
precision highp float;
precision highp int;
uniform vec2 taille, coin;
uniform float lissage, recul;
out vec4 sortie;
#define LAINE 1.
#define NEZ 5.
#define MER 7.
#define TERRE 8.
#define FEUILLE 9.
#define TRONC 10.
#define VISAGE 13.
#define RENARD 14.
#define FLEUR 15.
#define BALEINE 17.
#define SOUFFLE 18.
#define ROSE 19.
#define ROUX 20.
#define QUEUE 16.
const vec3 MONDE = vec3(0., -1.20, 0.);
const float RAYON = .78;

float hasard(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bruit(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hasard(i), hasard(i + vec3(1,0,0)), f.x), mix(hasard(i + vec3(0,1,0)), hasard(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hasard(i + vec3(0,0,1)), hasard(i + vec3(1,0,1)), f.x), mix(hasard(i + vec3(0,1,1)), hasard(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fondre(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float boule(vec3 p, vec3 r){ float k = length(p / r), q = length(p / (r * r)); return k * (k - 1.) / q; }
float baton(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 u = p - a, v = b - a; float h = clamp(dot(u, v) / dot(v, v), 0., 1.); return length(u - v * h) - mix(r, s, h); }
mat2 tour(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 pres(vec2 a, float d, float m){ return d < a.x ? vec2(d, m) : a; }
/* se tourner : l'avant devient x, le flanc droit vient vers nous */
vec3 tourne(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
vec3 renard(vec3 p){ return tourne(p - vec3(-.17, -.45, .02), .75) / 1.06; }
/* la tête, levée vers la lune */
vec3 tete(vec3 p){ vec3 q = tourne(p - vec3(-.17, -.45, .02), .42) / 1.06 - vec3(.10, .575, 0.); q.xy = mat2(cos(.34), -sin(.34), sin(.34), cos(.34)) * q.xy; q.yz *= tour(-.24); return q; }
vec2 goupil(vec3 p){
  vec3 q = renard(p), m = vec3(q.xy, abs(q.z));
  float d = baton(q, vec3(-.10, .17, 0), vec3(.055, .44, 0), .158, .105);
  d = fondre(d, boule(m - vec3(-.07, .135, .085), vec3(.17, .145, .115)), .05);
  d = fondre(d, baton(m, vec3(.10, .32, .055), vec3(.15, .02, .06), .06, .04), .05);
  d = fondre(d, boule(m - vec3(.18, .02, .06), vec3(.06, .035, .042)), .02);
  d = fondre(d, boule(m - vec3(.06, .02, .13), vec3(.09, .035, .045)), .02);
  vec3 t = tete(p), n = vec3(t.xy, abs(t.z));
  float h = boule(t, vec3(.145, .135, .15));
  h = fondre(h, boule(n - vec3(.01, -.05, .09), vec3(.10, .075, .08)), .05);
  h = fondre(h, baton(t, vec3(.08, -.035, 0), vec3(.225, -.045, 0), .075, .03), .06);
  vec3 o = n - vec3(-.035, .09, .082); o.yz *= tour(.30);
  float e = baton(o, vec3(0), vec3(-.035, .175, 0), .078, .014); e = max(e, abs(o.x + o.y * .19) - .052);
  h = fondre(h, e, .035);
  d = fondre(d, h, .06);
  vec2 r = vec2(d * .85, RENARD);
  r = pres(r, length(t - vec3(.256, -.032, 0)) - .027, NEZ);
  return r; }
/* la queue, ramenée vers nous sur l'herbe : x, sa distance ; y, où l'on en est, de la base au bout */
vec2 queue(vec3 p){ vec2 r = vec2(9., 0.);
  vec3 a = vec3(-.30, -.34, .10), b = vec3(-.74, -.50, .22), c = vec3(-.36, -.55, .46);
  for (int i = 0; i < 18; i++) { float h = float(i) / 17., g = 1. - h; vec3 k = a * g * g + 2. * b * g * h + c * h * h;
    float d = length(p - k) - mix(.055, .03, h) - .078 * sin(3.1416 * pow(h, .95)); if (d < r.x) r.y = h; r.x = fondre(r.x, d, .03); }
  return vec2((r.x - .004 * (bruit(p * vec3(30., 30., 12.)) - .5)) * .9, r.y); }
/* l'agneau, assis tout contre lui ; sa tête se tourne et se lève vers le renard */
const vec3 PLACE = vec3(.205, -.49, .12);
vec3 chef(vec3 p){ vec3 t = tourne(p - PLACE - vec3(-.03, .44, .03), 3.55) / 1.55; t.xy = mat2(cos(.38), -sin(.38), sin(.38), cos(.38)) * t.xy; return t; }
vec2 agneau(vec3 p){
  vec3 q = p - PLACE; float d = boule(q - vec3(0, .18, 0), vec3(.15, .18, .15));
  for (int i = 0; i < 34; i++) { float f = float(i) + .5, y = 1. - 2. * f / 34., a = f * 2.39996, r = sqrt(1. - y * y);
    /* plus large en bas : il est assis */
    d = fondre(d, length(q - vec3(0, .18, 0) - vec3(cos(a) * r, y, sin(a) * r) * vec3(vec2(.150 - .028 * y, .168), .150 - .028 * y)) - .062, .018); }
  /* la petite queue, et le cou */
  d = fondre(d, length(q - vec3(-.02, .075, .205)) - .045, .012);
  d = fondre(d, length(q - vec3(.0, .37, .0)) - .085, .03);
  vec3 t = chef(p); float v = boule(t, vec3(.07, .07, .066));
  v = fondre(v, boule(t - vec3(.026, -.018, .008), vec3(.046, .038, .042)), .03);
  vec3 o = vec3(t.x + .012, t.y - .012, abs(t.z) - .068); o.yz *= tour(-.45);
  v = min(v, boule(o, vec3(.02, .017, .04)));
  float b = length(t - vec3(-.02, .055, 0)) - .042; b = fondre(b, length(t - vec3(.012, .058, .022)) - .03, .012); b = fondre(b, length(t - vec3(.008, .058, -.024)) - .03, .012);
  b = fondre(b, length(t - vec3(-.055, .01, 0)) - .042, .012);
  d = fondre(d, b * 1.5, .012); v *= 1.5;
  /* le bout des sabots, de chaque côté */
  v = min(v, boule(vec3(abs(q.x) - .125, q.y - .015, q.z - .085), vec3(.05, .03, .055)));
  return v < d ? vec2(v, VISAGE) : vec2(d, LAINE); }
/* les continents */
float continents(vec3 n){
  /* l'herbe en haut, sous les bêtes, et la mer devant, avec ses rives découpées */
  return .53 + 1.05 * (n.y - .775 - .10 * n.x) + .34 * (bruit(n * 5.2 + vec3(1.3, 4., 2.2)) - .5) + .07 * (bruit(n * 15.) - .5) + .35 * smoothstep(.1, .5, n.x - n.z * .25);
}
float sapin(vec3 p, vec3 dir, float s, out float tronc){
  vec3 v = normalize(dir), u = normalize(cross(v, vec3(.3, .1, 1))), w = cross(u, v);
  p -= MONDE + v * (RAYON + .012); p = vec3(dot(p, u), dot(p, v), dot(p, w)) / s;
  tronc = (baton(p, vec3(0), vec3(0, .06, 0), .016, .016)) * s;
  float d = 9.;
  for (int i = 0; i < 3; i++) { float y = .06 + .052 * float(i), r = .084 - .018 * float(i);
    d = fondre(d, baton(p, vec3(0, y, 0), vec3(0, y + .062, 0), r, .01), .012); }
  return d * s;
}

/* un arbre rond : x, le feuillage ; y, le tronc */
vec2 rond(vec3 p, vec3 dir, float s){
  vec3 v = normalize(dir), u = normalize(cross(v, vec3(.3, .1, 1))), w = cross(u, v);
  p -= MONDE + v * (RAYON + .01); p = vec3(dot(p, u), dot(p, v), dot(p, w)) / s;
  float d = length(p - vec3(0, .155, 0)) - .068;
  for (int i = 0; i < 5; i++) { float a = float(i) * 1.2566; d = fondre(d, length(p - vec3(cos(a) * .052, .125 + .012 * sin(a * 2.), sin(a) * .052)) - .05, .018); }
  return vec2(d, baton(p, vec3(0), vec3(0, .1, 0), .019, .014)) * s; }
/* la baleine, à fleur d'eau : x, le dos ; y, le souffle */
vec2 baleine(vec3 c){
  vec3 v = normalize(vec3(-.06, .575, .81)), w = c - v * (RAYON - .012); v = normalize(vec3(-.10, 1., .42)); vec3 u = normalize(cross(v, vec3(.12, .0, 1.))), z = cross(u, v);
  w = vec3(dot(w, u), dot(w, v), dot(w, z));
  float d = boule(w - vec3(0, .005, 0), vec3(.165, .088, .085));
  d = fondre(d, baton(w, vec3(.11, .0, 0), vec3(.245, .035, 0), .045, .018), .05);
  vec3 y = vec3(w.x - .262, w.y - .058, abs(w.z)); y.xy *= tour(-.7); y.yz *= tour(.35);
  d = fondre(d, boule(y - vec3(0, .0, .040), vec3(.032, .014, .055)), .02);
  /* le jet monte droit, s'ouvre en deux et retombe */
  float j = baton(w, vec3(-.06, .06, 0), vec3(-.06, .20, 0), .012, .020);
  for (int i = 0; i < 10; i++) { float q = i < 5 ? 1. : -1., h = float(i < 5 ? i + 1 : i - 4) / 5.;
    j = fondre(j, length(w - vec3(-.06 + q * .095 * h, .205 + .06 * sin(h * 3.4), 0)) - mix(.022, .030, h), .025); }
  return vec2(d, j); }
vec2 scene(vec3 p){
  vec2 r = goupil(p), b;
  b = queue(p); r = pres(r, b.x, QUEUE);
  b = agneau(p); r = pres(r, b.x, b.y);
  vec3 c = p - MONDE; float R = length(c);
  if (R < RAYON + .9) {
    float k = continents(c / R), h = smoothstep(.5, .53, k);
    r = pres(r, (R - RAYON - .016 * h) * .55, h > .35 ? TERRE : MER);
    float tr;
    #define ARBRE(D, T) { float a = sapin(p, D, T, tr); r = pres(r, a, FEUILLE + .5); r = pres(r, tr, TRONC); }
    /* un arbre par saison : fleurs roses, sapin vert, feuilles rousses, sapin sous la neige */
    vec2 a = rond(c + MONDE, vec3(-.70, .71, .02), 1.95); r = pres(r, a.x, ROSE); r = pres(r, a.y, TRONC);
    ARBRE(vec3(-.47, .83, -.34), 2.15)
    a = rond(c + MONDE, vec3(.56, .82, -.20), 2.2); r = pres(r, a.x, ROUX); r = pres(r, a.y, TRONC);
    ARBRE(vec3(.76, .63, .06), 1.6)
    a = baleine(c); r = pres(r, a.x, BALEINE); r = pres(r, a.y, SOUFFLE);
    /* des fleurs dans l'herbe */
    for (int i = 0; i < 7; i++) { float f = float(i); vec3 v = normalize(vec3(-.50 + .05 * f, .80, .42 + .05 * sin(f * 4.3) + .02 * f));
      if (i > 3) v = normalize(vec3(-.36 + .09 * f, .84, .40 + .05 * sin(f * 9.)));
      r = pres(r, length(c - v * (RAYON + .032)) - .0165, FLEUR + .1 * mod(f, 3.)); }
  }
  return r;
}
vec3 normale(vec3 p){ vec2 e = vec2(.0012, -.0012);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x + e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x); }
float ombre(vec3 p, vec3 l){ float r = 1., t = .02;
  for (int i = 0; i < 40; i++) { float h = scene(p + l * t).x; r = min(r, 9. * h / t); t += clamp(h, .012, .1); if (r < .01 || t > 1.6) break; }
  r = clamp(r, 0., 1.); return r * r * (3. - 2. * r); }
float creux(vec3 p, vec3 n){ float o = 0., s = 1.;
  for (int i = 1; i < 7; i++) { float h = .028 * float(i); o += (h - scene(p + n * h).x) * s; s *= .78; }
  return clamp(1. - 2.1 * o, 0., 1.); }

vec3 ciel(vec2 u){
  vec3 c = mix(vec3(.62, .20, .46), vec3(.12, .10, .46), smoothstep(-.9, .15, u.y));
  c = mix(c, vec3(.022, .035, .20), smoothstep(-.1, 1., u.y));
  /* la lune, immense, et son halo */
  vec2 l = (u - vec2(.10, .15)) / .68; float a = length(l);
  c += vec3(.62, .50, .74) * .9 * exp(-3.4 * max(a - 1., 0.)) ;
  vec3 lune = mix(vec3(1., .80, .50), vec3(1., .95, .78), smoothstep(-.8, .6, l.y));
  /* ses taches : un lièvre assis, le nez en l'air */
  vec2 q = l - vec2(.40, .36); float h = length((q - vec2(.02, -.10)) / vec2(.21, .18)) - 1.;
  h = fondre(h, length((q - vec2(-.15, .12)) / vec2(.115, .10)) - 1., .5);
  vec2 o = (q - vec2(-.07, .32)) * tour(.35); h = fondre(h, length(o / vec2(.042, .17)) - 1., .3);
  o = (q - vec2(.02, .28)) * tour(.75); h = fondre(h, length(o / vec2(.042, .17)) - 1., .3);
  h = min(h, length((q - vec2(.24, -.14)) / vec2(.055, .05)) - 1.);
  float t = smoothstep(.1, -.1, h + .25 * (bruit(vec3(l * 9., 1.)) - .5));
  t = max(t, .55 * smoothstep(.60, .70, bruit(vec3(l * 3.1 + 7., 4.))) * smoothstep(.1, .5, h));
  lune = mix(lune, vec3(.93, .70, .50), .62 * t);
  lune *= 1. - .16 * smoothstep(.7, 1., a);
  c = mix(c, lune, smoothstep(1.006, .996, a));
  /* quelques étoiles rondes */
  #define ETOILE(P, T) { vec2 e = abs(u - P) / T; float a = length(u - P) / T; c += vec3(1., .93, .74) * (smoothstep(1., .55, a * .0 + pow(e.x, .6) + pow(e.y, .6)) + .22 * exp(-2.2 * a)); }
  if (a > 1.02) { ETOILE(vec2(-.72, .62), .085) ETOILE(vec2(-.46, .84), .05) ETOILE(vec2(-.86, .18), .05) ETOILE(vec2(.88, .74), .06) ETOILE(vec2(-.88, .90), .045) ETOILE(vec2(.93, .10), .045) ETOILE(vec2(-.62, .30), .035) }
  return c;
}
const vec3 CLE = normalize(vec3(-.55, .8, .75)), DOS = normalize(vec3(.30, .62, -.72)), DOS2 = normalize(vec3(-.5, .4, -.75));

vec3 rendre(vec2 u){
  vec3 o = vec3(0, .12, 6.), d = normalize(vec3(u * 1.0, 0.) + vec3(0, 0, .1) - o * vec3(1, 1, 1));
  d = normalize(vec3(u * .95 + vec2(0., 0.), .2) - o);
  float t = 4.6; vec2 h; bool ok = false;
  for (int i = 0; i < 150; i++) { h = scene(o + d * t); if (h.x < .0007) { ok = true; break; } t += h.x * .8; if (t > 7.6) break; }
  if (!ok) return ciel(u);
  vec3 p = o + d * t, n = normale(p), G = p, T = tete(p), c;
  float m = h.y, brille = .0, dur = 30., peluche = 0., passe = 0., oeil = 0.;
  if (m == LAINE) { c = vec3(1., .985, .95); peluche = 1.; passe = .7; }
  else if (m == RENARD) {
    vec3 q = renard(p); float h = abs(T.z);
    c = vec3(1., .42, .10); passe = .35; brille = .06;
    c = mix(c, vec3(1., .56, .20), .25 * smoothstep(.3, .8, bruit(p * 7.)));
    bool face = length(T) < .34 && T.y > -.15;
    if (face) {
      /* les joues et le dessous du museau, blancs ; le bout des oreilles, sombre */
      c = mix(c, vec3(1., .95, .88), smoothstep(-.012, -.035, T.y - .55 * (T.x - .06) * step(T.x, .06) - .022) * smoothstep(-.06, .02, T.x + .4 * h));
      c = mix(c, vec3(.20, .10, .13), smoothstep(.19, .215, T.y));
      vec2 e = (T.xy - vec2(.098, .018)) / vec2(.029, .036); float a = length(e);
      c = mix(c, vec3(.05, .02, .07), smoothstep(1.08, .9, a)); if (a < 1.) { passe = 0.; oeil = 1.; }
      c = mix(c, vec3(1.9), smoothstep(.40, .28, length(e - vec2(.30, .38))));
    } else {
      c = mix(c, vec3(1., .95, .88), smoothstep(.10, .15, q.x - .1 * (q.y - .3)) * smoothstep(.16, .24, q.y));
      c = mix(c, vec3(.20, .10, .13), smoothstep(.15, .09, q.y) * smoothstep(.07, .10, q.x));
    }
  }
  else if (m == QUEUE) { c = mix(vec3(1., .42, .10), vec3(1., .96, .90), smoothstep(.70, .76, queue(p).y + .07 * (bruit(p * 26.) - .5))); passe = .45; }
  else if (m == BALEINE) { c = vec3(.12, .27, .58); brille = .4;
    /* son œil, tourné vers nous */
    float e = length(p.xy - vec2(-.158, -.762)); c = mix(c, vec3(1.), smoothstep(.017, .013, e)); c = mix(c, vec3(.02), smoothstep(.011, .007, e)); }
  else if (m == NEZ) { c = vec3(.10, .05, .09); brille = .5; }
  else if (m >= FLEUR && m < QUEUE) c = m < 15.05 ? vec3(1., .96, .9) : m < 15.15 ? vec3(1., .80, .22) : vec3(1., .46, .62);
  else if (m == VISAGE) { vec3 q = chef(p); c = vec3(.42, .25, .34); brille = .2; passe = .3;
    c = mix(c, vec3(.05, .02, .07), smoothstep(.025, .021, length(vec3(q.xy - vec2(.050, .010), abs(q.z) - .038)))); c = mix(c, vec3(1.6), smoothstep(.0105, .0075, length(vec3(q.xy - vec2(.052, .021), abs(q.z) - .047)))); }
  else if (m == MER) { vec3 s = normalize(G - MONDE); float k = continents(s);
    c = mix(vec3(.03, .36, .83), vec3(.16, .78, .93), smoothstep(.36, .5, k));
    /* l'écume, autour de la baleine */
    float e = baleine(p - MONDE).x; c = mix(c, vec3(1.), .9 * smoothstep(.020, .008, e + .012 * bruit(s * 26.))); brille = .75; dur = 60.; }
  else if (m == TERRE) { vec3 s = normalize(G - MONDE); float k = continents(s);
    /* printemps, été, automne, hiver : d'un bord à l'autre de la planète */
    float x = s.x + .05 * (bruit(s * 9.) - .5);
    vec3 sol = mix(vec3(.55, .88, .34), vec3(.28, .70, .24), smoothstep(-.40, -.12, x));
    sol = mix(sol, vec3(1., .68, .20), smoothstep(.14, .24, x)); sol = mix(sol, vec3(.93, .97, 1.), smoothstep(.46, .50, x));
    c = mix(vec3(1., .88, .56), sol, smoothstep(.518, .532, k)); passe = .2; }
  else if (m == ROSE) { c = mix(vec3(1., .50, .68), vec3(1., .74, .82), bruit(p * 30.)); passe = .6; }
  else if (m == ROUX) { c = mix(vec3(.80, .10, .12), vec3(1., .34, .12), bruit(p * 20.)); passe = .4; }
  else if (m == SOUFFLE) { c = vec3(.86, .96, 1.); passe = .9; }
  else if (m == FEUILLE + .5) { c = vec3(.07, .52, .30); passe = .2; if (p.x > .3) c = mix(c, vec3(.95, .98, 1.), smoothstep(.0, .35, n.y + .3 * n.x)); }
  else if (m == TRONC) c = vec3(.48, .27, .16);
  else { c = vec3(1.); passe = .5; }
  float ao = creux(p, n), om = ombre(p + n * .006, CLE), k = dot(n, CLE);
  float dif = clamp((k + passe * .6) / (1. + passe * .6), 0., 1.) * mix(om, 1., passe * .28);
  vec3 l = vec3(1.22, 1.04, .92) * dif;
  l += mix(vec3(.52, .30, .46), vec3(.40, .42, .80), .5 + .5 * n.y) * .74 * ao;
  l += vec3(1., .50, .30) * .22 * ao * clamp(-n.y * .6 + .4, 0., 1.);
  /* dans les creux de la laine, l'ombre est mauve, jamais grise */
  vec3 r = c * l * mix(mix(vec3(.62, .40, .66), vec3(.5, .34, .5), peluche), vec3(1.), ao);
  float f = pow(1. - clamp(dot(n, -d), 0., 1.), 2.6), bord = 1. - oeil;
  r += bord * (vec3(1.5, 1.2, .78) * f * clamp(dot(n, DOS) + .45, 0., 1.) * 1.15 + vec3(.75, .62, 1.1) * f * clamp(dot(n, DOS2) + .35, 0., 1.) * .8) * (.35 + .65 * ao);
  vec3 H = normalize(CLE - d);
  r += brille * pow(max(dot(n, H), 0.), dur) * vec3(1., .95, .88) * om;
  if (m == MER) r += vec3(.55, .7, 1.) * .35 * f;
  return r;
}
void main(){
  vec3 s = vec3(0);
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) {
    vec2 f = gl_FragCoord.xy + coin + (vec2(i, j) - .5) * .5 * lissage;
    vec2 u = (f / taille * 2. - 1.) * recul;
    vec3 c = rendre(u);
    c = c / (1. + .16 * c); c = clamp(c * 1.1, 0., 1.);
    s += pow(c, vec3(.4545 * 1.55));
  }
  sortie = vec4(s / 4., 1.);
}
