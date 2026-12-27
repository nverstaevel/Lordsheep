const _rul = new V3();

/* distance (en radians) à la berge ; négatif dans l'eau */
let _ruO = null;

const _rup = new V3(),
  _ruq = new V3();

const RUU = { t: { value: 0 }, i: { value: 0 } };
{
  const m = Forme.matiereBD({
    color: '#48aee6',
    transparent: true,
    opacity: 0.95,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4
  });
  m.onBeforeCompile = sh => {
    nightPatch(sh);
    Object.assign(sh.uniforms, { uRt: RUU.t, uRi: RUU.i, uEp: EDP, uTrc: { value: trTex } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aF; attribute vec3 aK; varying vec4 vF; varying vec3 vK;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF; vK = aK;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uRt, uRi; uniform vec4 uEp; uniform sampler2D uTrc; varying vec4 vF; varying vec3 vK;'
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    { float lac = step(.5, vK.z), u = vF.x, v = vF.y, ca = vF.z * (1. - lac), dep = lac * clamp(vK.z - 1., 0., 1.);
      float w1 = sin(u * 7. - uRt * 3.1 + sin(v * 3.3 + u * 1.7) * 1.3), w2 = sin(u * 12.7 - uRt * 4.4 + v * 5.1 + sin(u * 3.1) * 1.6), w3 = sin(v * 13. + sin(u * 4. - uRt * 2.) * 1.1);
      vec3 q = vWP; float l1 = sin(q.x * 5.1 + q.z * 3.7 + uRt * .7) * sin(q.y * 4.7 - q.x * 2.9 - uRt * .5);
      vec3 col = mix(diffuseColor.rgb, vec3(.62, .9, .97), smoothstep(.55, .8, w1 * w3) * .75 * (1. - lac));
      col = mix(col, vec3(.13, .47, .74), lac * smoothstep(.12, .75, dep) * .75); col = mix(col, vec3(.72, .93, .99), lac * smoothstep(.8, .86, l1) * .6);
      col = mix(col, vec3(.45, .68, .5), smoothstep(0., .45, vK.y)); col = mix(col, vec3(.74, .55, .3), smoothstep(.3, .9, vK.y));
      /* v326 : de près, la vase selon la saison, puis ce que la surface renvoie : le ciel, et les arbres d'en face */
      float clr = 1.; if (uEp.w > .5) { vec3 up = normalize(q), av = normalize(q - cameraPosition), tg = av - up * dot(av, up); float gz = 1. - clamp(-dot(av, up), 0., 1.), fr = pow(gz, 1.5) * (1. - .5 * uRi);
        float tb = 1. - uEp.x; col = mix(col, vec3(.56, .55, .38), tb * .42 * (1. - .4 * lac * smoothstep(.2, .8, dep))); clr = mix(1., .66, uEp.x * lac * (1. - smoothstep(.1, .7, dep)));
        if (lac > .5) { vec3 on = uEp.y * .006 * vec3(sin(q.y * 21. + uRt * 1.9), sin(q.z * 23. - uRt * 1.6), sin(q.x * 19. + uRt * 1.4)); vec3 ta = normalize(tg + .0001) ; float ar = 0.; for (int i = 1; i < 5; i++) { vec3 s = normalize(up + ta * (.032 * float(i)) + on); ar = max(ar, texture2D(uTrc, vec2(atan(s.z, s.x) / 6.2831853 + .5, asin(s.y) / 3.1415927 + .5)).a * (1.2 - .16 * float(i))); }
          col = mix(col, mix(vec3(.74, .88, .98), vec3(.98, .8, .62), smoothstep(.35, .05, dot(up, uSun))), fr * .5); col = mix(col, vec3(.2, .4, .27), ar * min(1., .3 + fr) * .85); col = mix(col, vec3(.36, .5, .3), min(1., fr * 1.5) * smoothstep(.3, .85, vF.z + .07 * sin(q.x * 31. + q.y * 27. + uRt * 1.7) * uEp.y) * .8); } }
      float rap = smoothstep(.55, .8, w2 * (.55 + .5 * w3)) * smoothstep(.0, .5, ca + (vK.x - 1.) * .16) ;
      float fall = smoothstep(.35, .8, ca) * (.72 + .28 * sin(v * 21. + sin(u * 3. - uRt * 7.) * 1.4));
      float bord = smoothstep(.74 + .09 * sin(u * 5.3 - uRt * 1.3), .93, abs(v)) * (1. - lac) + lac * smoothstep(.2 + .05 * sin(uRt * 1.2 + q.x * 9.), .06, dep);
      float ec = clamp(max(max(rap, fall), bord * .85), 0., 1.); col = mix(col, vec3(.96, .99, 1.), ec);
      float cr = smoothstep(.93, .97, abs(sin(q.x * 4.3 + sin(q.z * 5.1) * 1.4) * sin(q.y * 5.7 + sin(q.x * 3.9) * 1.7))); vec3 ice = mix(vec3(.56, .8, .94), vec3(.93, .98, 1.), .45 * ec + .3 * smoothstep(.3, .7, l1)) - cr * vec3(.2, .12, .05);
      float gl = smoothstep(0., .25, uRi * 1.25 - .25 * (1. - abs(v)) * (1. - lac) - .12 * sin(q.x * 3. + q.y * 4.) * uRi); col = mix(col, ice, gl); diffuseColor.rgb = col; diffuseColor.a *= vF.w * mix(clr, 1., max(ec, gl)); if (diffuseColor.a < .02) discard; }`
      );
  };
  m.customProgramCacheKey = () => 'ruis';
  ruisseaux.m = new THREE.Mesh(new THREE.BufferGeometry(), m);
  ruisseaux.m.frustumCulled = false;
  ruisseaux.m.visible = false;
  ruisseaux.m.renderOrder = 1;
  scene.add(ruisseaux.m);
}
/* --- galets, brume, arc-en-ciel, feuilles et glaçons --- */
const ruGal = Forme.enNombreAvecContour(
    Forme.assembler([[new THREE.DodecahedronGeometry(0.05, 0), '#ffffff', Forme.placeSimple(0, 0, 0, 1.1, 0.8, 1)]]),
    SUR_TELEPHONE ? 90 : 170,
    0.009
  ),
  ruFeu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.1, 0.008, 0.06), '#ffffff', Forme.placeSimple(0, 0, 0)],
      [Forme.boite(0.05, 0.01, 0.035), '#e8e8e8', Forme.placeSimple(0.055, 0, 0)]
    ]),
    40,
    0.006
  ),
  ruBru = Forme.enNombre(
    Forme.sphere(0.1, 8, 6),
    48,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false })
  );
Z2M.push(ruBru);
const ruArc = new THREE.Group();
ruArc.visible = false;
scene.add(ruArc);
['#ff5a5a', '#ffb03f', '#ffee5a', '#6fdc6f', '#5ab4ff', '#a07aff'].forEach((c, i) =>
  ruArc.add(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.62 - i * 0.032, 0.016, 4, 30, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })
    )
  )
);

function vieDesRuisseaux(dt) {
  if (!ruisseaux.on || !relief.on) return;
  if ((ruisseaux.t += dt) > 0.25) {
    ruisseaux.vivreUnPas(ruisseaux.t);
    ruisseaux.t = 0;
  }
  const vc = contemplation.vc;
  if (ecosysteme.si === 0 && ruisseaux.ice < 0.5 && ruisseaux.icb && !ruisseaux.deb) {
    ruisseaux.deb = 14;
    const o = ruisseaux.J[0] || ruisseaux.S[0];
    contemplation.evenement('debacle', o.p);
    Carnet.remarquer('debacle', o.p);
    Sons.bruit('debacle', vc);
  }
  if (ruisseaux.ice > 0.9) ruisseaux.icb = 1;
  if (ruisseaux.deb > 0) {
    ruisseaux.deb -= dt;
    if (ruisseaux.deb <= 0) {
      ruisseaux.icb = 0;
      ruisseaux.deb = 0;
    }
  }
  /* feuilles d'automne, pétales de printemps, glaçons de la débâcle */
  if (
    ruisseaux.B.length < 32 &&
    ruisseaux.ice < 0.6 &&
    Math.random() < dt * (ruisseaux.deb > 0 ? 5 : ecosysteme.si === 2 ? 1.1 : ecosysteme.si === 0 ? 0.5 : 0.12)
  ) {
    const o = pick(ruisseaux.P);
    if (o.p.dot(vc) > Math.cos(0.6) && o.i < o.r.P.length - 6)
      ruisseaux.deb > 0
        ? ruisseaux.bateau(o.r, o.i, { c: '#eaf7ff', sz: rnd(1.1, 2.3), ice: 1 })
        : ruisseaux.bateau(o.r, o.i, {
            c: pick(
              ecosysteme.si === 2
                ? ['#e0662e', '#d98a2b', '#c7452b', '#e8b93a']
                : ecosysteme.si === 0
                  ? ['#ffc4dd', '#ffffff', '#ffd9e8']
                  : ['#7fce4a', '#a5b84a']
            )
          });
  }
  for (const b of ruisseaux.B) {
    b.t += dt;
    if (b.sea) {
      b.sea += dt;
      Animal.faireAvancer(b, 0.006, dt);
      if (b.sea > 9 || Planete.altitude(b.p) > NIVEAU_DES_TERRES + 0.01) b.dead = 1;
      continue;
    }
    const Q = b.r.P,
      n = Q.length - 1,
      o = (b.o = Q[Math.min(n, b.s | 0)]),
      v = (o.lac ? 0.006 : 0.012 + 0.026 * Math.min(1, o.s)) * clamp(0.55 + 0.45 * (b.r.k ?? 1), 0.5, 1.8) * (1 - ruisseaux.ice * 0.97);
    b.v += (v - b.v) * Math.min(1, dt * 3);
    b.s += (b.v * dt) / (b.r.len / n);
    b.lat += Math.sin(b.t * 0.9 + b.sp) * dt * 0.12;
    b.lat = clamp(b.lat, -0.6, 0.6);
    if (b.s >= n) {
      if (b.r.dn) {
        const w0 = b.p.clone();
        b.r = b.r.dn;
        b.s = 0;
        b.lat = clamp((w0.sub(b.r.P[0].p).dot(b.r.P[0].n) * R) / b.r.P[0].w0, -0.6, 0.6);
        if (b.tap) contemplation.evenement('joint', b.p);
        continue;
      }
      b.sea = 0.01;
      b.h.copy(o.d);
      if (b.tap && confortDeVue.fol && confortDeVue.fol.p === b.p) $('czFolT').textContent = confortDeVue.fol.t = ruisseaux.dire(b);
      continue;
    }
    const i = b.s | 0,
      f = b.s - i,
      a = Q[i],
      c = Q[Math.min(n, i + 1)];
    _ruq
      .copy(a.p)
      .lerp(c.p, f)
      .addScaledVector(a.n, (b.lat * (a.lac ? 0.3 : a.w)) / R)
      .normalize();
    b.p.lerp(_ruq, Math.min(1, dt * 7)).normalize();
    b.h
      .lerp(a.d, Math.min(1, dt * 3))
      .addScaledVector(b.p, -b.h.dot(b.p))
      .normalize();
  }
  ruisseaux.B = ruisseaux.B.filter(b => !b.dead);
  /* passer à gué : l'eau gicle sous les pattes */
  if ((ruisseaux.gt = (ruisseaux.gt || 0) - dt) <= 0) {
    ruisseaux.gt = 0.16;
    if (ruisseaux.ice < 0.6) {
      let n = 0;
      for (const L of [betes.flock, contemplation.walkers, betes.wolves, betes.foxes, betes.bears, betes.hogs, lapins])
        for (const e of L || []) {
          if (!e || !e.p || e.p.dot(vc) < Math.cos(0.6) || Planete.distanceAuRuisseau(e.p) > (e.moving ? -0.001 : 0.004)) continue;
          if (!e.moving) {
            /* on ne dort pas dans l'eau : un petit pas vers la berge */ const o = _ruO,
              sd = _ruq.copy(e.p).sub(o.p).dot(o.n) < 0 ? -1 : 1;
            e.p.addScaledVector(o.n, sd * 0.0012).normalize();
            continue;
          }
          n++;
          const w = _ruO.p;
          lancerParticule(2, e.p.clone().multiplyScalar(ruisseauxVivants.rayon(e.p)), e.p, 0, 0, 0.7, 0.09, '#fff');
          if (Math.random() < 0.6) lancerGerbe(0, e.p, ['#ffffff', '#cfeaff'], 2, 0.45, 1.3, 0.45, 0.035, 3.2);
          if (Math.random() < 0.3) Sons.bruit('gue', e.p);
          ruisseaux.ev.gue = (ruisseaux.ev.gue || 0) + 1;
          if (!e.gu || T - e.gu > 60) {
            if (L === betes.flock || L === contemplation.walkers) {
              contemplation.evenement('gue', w);
              Carnet.remarquer('gue', w);
            }
          }
          e.gu = T;
        }
    }
  }
}
