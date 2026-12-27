/* ================= v63 : un squelette pour les bêtes =================
   Chaque morceau de modèle porte une lettre : B corps, L patte, N cou, H tête, T queue, W aileron, S échine qui ondule (de haut en bas), Q (de côté).
   Le nuanceur plie les articulations ; la foulée avance avec la distance vraiment parcourue, donc les pattes ne glissent plus. */
const RIGGL = `attribute vec4 aRig; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 aE; uniform vec4 uJn; uniform vec4 uJb; uniform float uLv;
  vec2 rgR(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
  varying vec4 vPel; varying vec3 vPeP;
  float peH(vec3 p) { p = fract(p * vec3(13.1, 17.7, 11.3)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
  float rigSou() { return iC.z < .5 ? iC.z : (fract(iC.z) - .5) * .2; }
  /* le pelage : mouillé il colle au corps, rebroussé il fait des épis (pelage.js) */
  void rigPel(inout vec3 p, vec3 n, vec3 o, float t) { vPel = vec4(0.); vPeP = p; if (iC.z < .5) return; float w = floor(iC.z) - 1., m = mod(w, 16.), r = floor((w + .5) / 16.), d = mod(r, 16.), q = floor((r + .5) / 16.), k = mod(q, 3.), h = floor((q + .5) / 3.) / 7.; m /= 15.; d /= 15.;
    if (abs(o.y) > .5) return; if (k < 1.5 && aRig.x > .5 && aRig.x < 1.5) d *= .3; vPel = vec4(m, d, k + 1., p.y / uJb.x); if (o.z > 0.) { float e = peH(floor(p * 90. + .5) / 90.); p += n * o.z * (h * (1. - .6 * m) * (4.2 * e * e + .6 * sin(t * 9. + e * 40.)) - 1.1 * m * (.5 + .5 * e)); } }
  float rigOeil(inout vec3 p, vec3 o, float w, float vb, float dort) { if (w < .5) return min(1., vb + dort); w -= 1.; float r = floor((w + .5) / 31.), l = (w - 31. * r) / 24. - .25, x = floor((r + .5) / 15.), y = (r - 15. * x) / 7. - 1.; x = x / 31. - 1.; l = min(1., max(l, dort)); float k = o.z * .42 * (1. - max(0., l)), s = p.x < 0. ? -1. : 1.; if (o.y > 1.5) p.x -= s * o.z * 1.1 * smoothstep(.55, 1., l); if (o.y > 1.5 && o.y < 2.5) k = 0.; vec2 n = vec2(s * .78, .63), d = vec2(sin(x * 1.2), cos(x * 1.2)); d -= n * dot(n, d); p.x += d.x * k; p.z += d.y * k; p.y += k * .8 * y - o.z * .3 * max(0., l); return l; }
  /* le petit : la tête grande, le corps court (enfances.js) */
  void rigP(inout vec3 p, inout vec3 n) { float k = aRig.x, jn = floor(iB.z * .5 + .001) / 20., gal = iB.z - 40. * jn;
    if (jn > 0.) { if (k > 2.5 && k < 3.5) { p.yz = uJn.zw + (p.yz - uJn.zw) * (1. + .34 * jn); p.x *= 1. + .3 * jn; } else if (k < .5) { p.x *= 1. - .06 * jn; p.y = uJb.x + (p.y - uJb.x) * (1. - .08 * jn); } }
    if (abs(aE.w) > .5) { float og = aE.w > 0. ? iC.x : iC.y, sd = sign(aE.w); vec3 o = p - aE.xyz; if (abs(aE.w) < 1.5) { o.yz = rgR(o.yz, -og); n.yz = rgR(n.yz, -og); o.xy = rgR(o.xy, -sd * max(0., og) * .45); } else { o.xy = rgR(o.xy, -sd * og); n.xy = rgR(n.xy, -sd * og); o.xz = rgR(o.xz, sd * max(0., og) * .5); } p = aE.xyz + o; }
    else if (k < .5) { float so = rigSou(); p.x *= 1. + so; p.y += max(0., so - .012) * .25 * (1. - abs(clamp(n.y, -1., 1.))) * .1; }
    if (k > .5 && k < 1.5) { float ar = step(2., aRig.z), fo = iB.y < 0. ? -iB.y * ar : uLv == 0. ? iB.y : (uLv > 0. ? ar > .5 : ar < .5) ? smoothstep(.4, 1., iB.y) : smoothstep(0., .55, iB.y), ph = iA.x + mix(aRig.y, aRig.z, gal), a = (cos(ph) > 0. ? asin(sin(ph)) * .63662 : sin(ph)) * max(0., iA.y) * (1. - abs(iB.y)), lev = max(0., -cos(ph)) * iA.y * (1. - abs(iB.y)), kn = uJb.x * .5, bas = smoothstep(.62, .38, p.y / uJb.x); if (lev > 0.) { vec2 g = rgR(vec2(p.y - kn, p.z - aRig.w), min(1.25, lev * 2.1) * bas); if (bas > 0.) { p.y = mix(p.y, kn + g.x, bas); p.z = mix(p.z, aRig.w + g.y, bas); } } float l = (p.y - uJb.x) * (1. - min(.14, lev * .25) - .8 * fo);
      a += .6 * max(0., -iB.y) + max(0., -iA.y); vec2 q = rgR(vec2(l, p.z - aRig.w), a); p.y = uJb.x + q.x; p.z = aRig.w + q.y; n.yz = rgR(n.yz, a); }
    else if (k > 1.5 && k < 3.5) { float w = aRig.y;
      if (k > 2.5) { float hp = iA.z > 0. ? -iA.z * uJb.w : iA.z * .25; vec2 q = rgR(p.yz - uJn.zw, hp); p.yz = uJn.zw + q; n.yz = rgR(n.yz, hp); q = rgR(vec2(p.x, p.z - uJn.w), -iB.x * .7); p.x = q.x; p.z = uJn.w + q.y; n.xz = rgR(n.xz, -iB.x * .7); }
      float a = iA.z * w, y = -iB.x * .4 * w; vec2 q = rgR(p.yz - uJn.xy, a), d = rgR(normalize(uJn.zw - uJn.xy + vec2(1e-4)), a); q += d * max(0., iA.z) * aRig.w * w; p.yz = uJn.xy + q; n.yz = rgR(n.yz, a);
      q = rgR(vec2(p.x, p.z - uJn.y), y); p.x = q.x; p.z = uJn.y + q.y; n.xz = rgR(n.xz, y); }
    else if (k > 3.5 && k < 4.5) { float w = aRig.y; vec2 q = rgR(p.yz - uJb.yz, iB.w * w); p.yz = uJb.yz + q; n.yz = rgR(n.yz, iB.w * w); q = rgR(vec2(p.x, p.z - uJb.z), iA.w * w); p.x = q.x; p.z = uJb.z + q.y; n.xz = rgR(n.xz, iA.w * w); }
    else if (k > 4.5 && k < 5.5) { float a = iA.w * aRig.z; vec2 v0 = vec2(aRig.y, aRig.w), q = rgR(p.xy - v0, a); p.xy = v0 + q; n.xy = rgR(n.xy, a); }
    else if (k > 5.5) { float w = clamp(.35 - p.z / uJb.x, 0., 1.5), o = iA.y * w * w * sin(iA.x + p.z / uJb.x * 1.6); if (k < 6.5) p.y += o; else p.x += o; }
    if (jn > 0.) p.z *= 1. - .15 * jn; }`;
/* mouillé : plus sombre, par mèches ; la neige et le sable se posent sur ce qui regarde le ciel, la boue remonte des pattes */
const PELGL = `
  if (vPel.z > .5) { vec3 pq = vPeP * 46.; float pb = sin(pq.x * 1.3 + 1.7 * sin(pq.y * .9)) * sin(pq.y * 1.1 + pq.z * .8 + 1.3 * sin(pq.z * 1.2)), pm = sin(vPeP.z * 150. + vPeP.y * 45. + 2.2 * sin(vPeP.y * 38. + vPeP.x * 60.)), pk = vPel.z - 1.;
    float mm = clamp(vPel.x * 1.25 + .1 * pb - .08, 0., 1.) * step(.02, vPel.x); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(.63, .61, .63), vec3(.72, .70, .73), smoothstep(.35, .6, pm * (.4 + pb))), mm);
    float dd = pk > 1.5 ? smoothstep(.0, .18, vPel.y * 1.25 + .1 * pb - vPel.w) : smoothstep(-.02, .05, vPel.w - .98 + vPel.y * .74 + .13 * pb) * step(.02, vPel.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, pk < .5 ? vec3(.93, .96, 1.) : pk < 1.5 ? vec3(.86, .69, .45) : vec3(.34, .24, .16), dd * (pk < .5 ? .97 : .85)); }`;
/* aO.y : 1 la pupille, 2 le blanc, qui ne suit pas le regard, 3 l'éclat ; paupière close, le blanc et l'éclat rentrent */
/* couché, la nuit : les yeux se ferment. Le jour, ils regardent (yeux-vivants.js) */
const RIGDO = 'rigOeil(transformed, aO, iC.w, vb, step(.8, iB.y) * smoothstep(-.02, -.12, dot(normalize(instanceMatrix[3].xyz), uSun)))';
const VIE_ARTICULEE = VIEGL.replace('VDORT', RIGDO).replace('VEPIS', '0.');
const RIGK = { B: 0, L: 1, N: 2, H: 3, T: 4, W: 5, S: 6, Q: 7, O: 3, P: 3 };
/* J : cou [y, z], tête [y, z], hanche y, queue [y, z], pli de la nuque (0..1), allonge du cou */
/* v424, sous les arbres : la même ombre et les mêmes taches de soleil passent du sol au dos des bêtes */
const SOUS_LES_ARBRES = `
{ vec3 aW = normalize(vWP); float aS = dot(aW, uSun); if (aS > .02 && uFeu.z > .5 && distance(cameraPosition, vWP) < 16.) { vec3 ap = normalize(aW + (uSun - aW * aS) * min(.05, .022 / (aS + .12))); float av = omFe(uTrc, ap) * smoothstep(.02, .16, aS);
  if (av > .02) { vec3 aq = vWP * 9. + uFeu.y * .3 * vec3(sin(uFeu.x * .9 + vWP.y * 3.), sin(uFeu.x * 1.1 + vWP.z * 3.), sin(uFeu.x * .8 + vWP.x * 3.)); float at = smoothstep(.5, .85, .5 + .5 * sin(aq.x + 1.7 * sin(aq.y * .8)) * sin(aq.z * 1.1 + 1.4 * sin(aq.x * .7)) + .12 * sin(aq.y * 2.3)); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.66, .73, .82), vec3(1.22, 1.13, .9), at), av); } } }
`;
function rigGeo(g0, tags, J, iA, iB, iC) {
  const N = g0.attributes.position.count,
    P = g0.attributes.position,
    cnt = g0.userData.n,
    a = new Float32Array(N * 4),
    aE = new Float32Array(N * 4),
    oP = {},
    nk = J.n || [0, 0],
    hd = J.h || nk,
    tl = J.t || [0, 0],
    dy = hd[0] - nk[0],
    dz = hd[1] - nk[1],
    L2 = Math.max(1e-6, dy * dy + dz * dz);
  if (tags.length === 1) tags = tags.repeat(cnt.length);
  if (tags.length !== cnt.length) throw new Error('rigUp ' + tags + ' ' + cnt.length);
  {
    let u = 0;
    cnt.forEach((c, j) => {
      const k = tags[j];
      if (k === 'O' || k === 'P') {
        let x = 0;
        for (let i = u; i < u + c; i++) x += P.getX(i) / c;
        const o = oP[x > 0 ? 1 : -1] || (oP[x > 0 ? 1 : -1] = [9, 9, 0, 0, 0]);
        for (let i = u; i < u + c; i++) {
          o[0] = Math.min(o[0], Math.abs(P.getX(i)));
          o[1] = Math.min(o[1], P.getY(i));
          o[2] += P.getX(i);
          o[3] += P.getZ(i);
          o[4]++;
          o[5] = (o[5] || 0) + P.getY(i);
        }
      }
      u += c;
    });
    u = 0;
    cnt.forEach((c, j) => {
      const k = tags[j];
      if (k === 'O' || k === 'P') {
        let x = 0;
        for (let i = u; i < u + c; i++) x += P.getX(i) / c;
        const s = x > 0 ? 1 : -1,
          o = oP[s];
        for (let i = u; i < u + c; i++) {
          aE[i * 4] = k === 'P' ? s * o[0] : o[2] / o[4];
          aE[i * 4 + 1] = k === 'P' ? o[5] / o[4] : o[1];
          aE[i * 4 + 2] = o[3] / o[4];
          aE[i * 4 + 3] = k === 'P' ? 2 * s : s;
        }
      }
      u += c;
    });
  }
  let v = 0;
  cnt.forEach((c, j) => {
    const k = tags[j];
    let mx = 0,
      my = 0,
      mz = 0,
      far = 0;
    for (let i = v; i < v + c; i++) {
      mx += P.getX(i) / c;
      my = Math.max(my, P.getY(i));
      mz += P.getZ(i) / c;
    }
    for (let i = v; i < v + c; i++) {
      const y = P.getY(i),
        z = P.getZ(i);
      a[i * 4] = RIGK[k];
      if (k === 'L') {
        a[i * 4 + 1] = mx > 0 === mz > 0 ? 0 : Math.PI;
        a[i * 4 + 2] = (mz > 0 ? 0 : 2.5) + (mx > 0 ? 0.55 : 0);
        a[i * 4 + 3] = mz;
      } else if (k === 'N') {
        a[i * 4 + 1] = clamp(((y - nk[0]) * dy + (z - nk[1]) * dz) / L2, 0, 1);
        a[i * 4 + 3] = J.l || 0;
      } else if (k === 'H' || k === 'O' || k === 'P') {
        a[i * 4 + 1] = 1;
        a[i * 4 + 3] = J.l || 0;
      } else if (k === 'T') a[i * 4 + 1] = clamp(Math.hypot(y - tl[0], z - tl[1]) / (J.tl || 0.12), 0, 1);
      else if (k === 'W') {
        const sd = mx > 0 ? 1 : -1;
        a[i * 4 + 1] = sd * (J.w ? J.w[0] : Math.abs(mx));
        a[i * 4 + 2] = sd;
        a[i * 4 + 3] = J.w ? J.w[1] : my;
      }
    }
    v += c;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', P);
  g.setAttribute('normal', g0.attributes.normal);
  g.setAttribute('color', g0.attributes.color);
  g.setAttribute('aRig', new THREE.BufferAttribute(a, 4));
  g.userData.n = cnt;
  g.setAttribute('aE', new THREE.BufferAttribute(aE, 4));
  g.setAttribute('iA', iA);
  g.setAttribute('iB', iB);
  g.setAttribute('iC', iC);
  return g;
}
/* le cou : un tube souple entre le poitrail et la nuque, qui s'étire avec la tête. J.cou = [rayon au corps, rayon à la tête] */
function monterLeCou(g0, J) {
  const A = J.n,
    B = J.h,
    dy = B[0] - A[0],
    dz = B[1] - A[1],
    L = Math.hypot(dy, dz),
    av = J.cou[2] || 0.03,
    c = new THREE.CylinderGeometry(J.cou[1], J.cou[0], L + av, 9, 6, true),
    g = new THREE.BufferGeometry();
  g.setIndex(c.index);
  g.setAttribute('position', c.attributes.position);
  g.setAttribute('normal', c.attributes.normal);
  const k = (L - av) / 2 / L,
    m = new THREE.Matrix4().compose(
      new V3(0, A[0] + dy * k, A[1] + dz * k),
      new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(0, dy / L, dz / L)),
      new V3(1, 1, 1)
    ),
    x = Forme.assembler([...g0.userData.parts, [g, g0.userData.parts[0][1], m]]);
  for (const q of ['position', 'normal', 'color']) g0.setAttribute(q, x.attributes[q]);
  g0.userData.n = x.userData.n;
  g0.userData.parts = x.userData.parts;
  g0.boundingBox = g0.boundingSphere = null;
}
function monterLeSquelette(mesh, tags, J) {
  if (J.cou) {
    monterLeCou(mesh.geometry, J);
    tags += 'N';
  }
  const g0 = mesh.geometry,
    n = mesh.instanceMatrix.count,
    nk = J.n || [0, 0],
    hd = J.h || nk,
    tl = J.t || [0, 0];
  if (tags.length === 1) tags = tags.repeat(g0.userData.n.length);
  const iA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4),
    iB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  iA.setUsage(THREE.DynamicDrawUsage);
  iB.setUsage(THREE.DynamicDrawUsage);
  const iC = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  iC.setUsage(THREE.DynamicDrawUsage);
  mesh.rigC = iC;
  const g = rigGeo(g0, tags, J, iA, iB, iC);
  mesh.rigT = { g0, tags, J };
  const U = {
    uJn: { value: new THREE.Vector4(nk[0], nk[1], hd[0], hd[1]) },
    uJb: { value: new THREE.Vector4(J.hip || 0.2, tl[0], tl[1], J.k ?? 0.45) },
    uLv: { value: J.lv || 0 }
  };
  const mat = Forme.matiereBD({ vertexColors: true });
  mat.onBeforeCompile = sh => {
    sh.vieFait = 1;
    nightPatch(sh);
    Object.assign(sh.uniforms, U, { uTrc: { value: trTex }, uFeu: SBU });
    souffleVivant.nuancer(sh, VIE_ARTICULEE);
    sh.vertexShader = sh.vertexShader
      .replace(VIE_ARTICULEE, '\n@VIE@')
      .replace('#include <common>', '#include <common>\nuniform vec3 uSun;\n' + RIGGL)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ vec3 p0 = position; rigP(p0, objectNormal); }')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n{ vec3 n0 = normal; rigPel(transformed, n0, aO, uVie); rigP(transformed, n0); if (vPel.z < 2.5) vPel.w = dot(normalize(mat3(instanceMatrix) * n0), normalize(instanceMatrix[3].xyz)); }'
      )
      .replace('#include <begin_vertex>\n{ vec3 n0', '#include <begin_vertex>\n' + VIE_ARTICULEE + '{ vec3 n0')
      .replace('@VIE@', '');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec4 vPel; varying vec3 vPeP; uniform sampler2D uTrc; uniform vec4 uFeu;\n' + OMFGL
      )
      .replace('#include <color_fragment>', '#include <color_fragment>' + PELGL + SOUS_LES_ARBRES);
  };
  mat.customProgramCacheKey = () => 'nightrig';
  mesh.geometry = g;
  mesh.material = mat;
  mesh.rig = [iA, iB, iC];
  for (const [m, h] of hulls)
    if (m === mesh) {
      const th = h.material.userData.th || 0.012,
        hm = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide });
      hm.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.uniforms.uSun = NIGHT_U;
        sh.uniforms.uVie = souffleVivant;
        hkSh(sh);
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform vec3 uSun;\n' + VIEU + RIGGL)
          .replace(
            HULLK,
            HULLK +
              VIE_ARTICULEE +
              '\n{ vec3 n0 = normal; rigPel(transformed, n0, aO, uVie); rigP(transformed, n0); transformed += normalize(n0) * hk * ' +
              th.toFixed(4) +
              '; }'
          );
      };
      hm.customProgramCacheKey = () => 'hullrig' + th;
      h.geometry = g;
      h.material = hm;
    }
  return mesh;
}
function poserLeSquelette(m, i, ph, amp, hd, tail, yaw = 0, fold = 0, gal = 0, tp = 0) {
  const [A, B] = m.rig;
  A.setXYZW(i, ph, amp, hd, tail);
  B.setXYZW(i, yaw, fold, gal, tp);
  A.needsUpdate = B.needsUpdate = true;
}
/* la foulée : phase et ampleur tirées du déplacement réel ; q = { h: tête, y: regard, f: pattes repliées, g: galop, t: queue, tp: queue levée } ; leg = longueur de patte à l'écran */
const _tq = new V3();
var _roul = 0;
class Gestes {
  et = 0;
  eb = 0;
  rang = 0;

  /* derrière l'horizon, ou nettement hors du cadre */
  static horsDeVue(p) {
    if (relief.play) return false;
    if (horizon.sortir(p) || Regard.estCache(p)) return true;
    const P = vuesAllegees.fr.planes;
    for (let i = 0; i < 4; i++) {
      const n = P[i].normal;
      if ((n.x * p.x + n.y * p.y + n.z * p.z) * R + P[i].constant < -3) return true;
    }
    return false;
  }

  etape(e, rdt, leg, q, tau = 6) {
    const r = e.rg || (e.rg = { ph: rnd(0, 6), a: 0, h: 0, y: 0, f: 0, g: 0, tp: 0, q: e.vp.clone() });
    /* hors de vue, elle continue de vivre, mais ne prend la pose qu'une image sur quatre */
    if (Gestes.horsDeVue(e.vp)) {
      r.enRetard = (r.enRetard || 0) + rdt;
      if ((r.tourCache = (r.tourCache ?? this.rang++) + 1) & 3) {
        _tilt = _roul = 0;
        return r;
      }
    }
    if (r.enRetard) {
      rdt = Math.min(0.28, Math.max(rdt, r.enRetard));
      r.enRetard = 0;
    }
    let d = r.q.distanceTo(e.vp) * R;
    r.q.copy(e.vp);
    if (d > 0.4) d = 0;
    const sp = rdt > 0 ? d / rdt : 0;
    r.sp0 = sp;
    _roul = 0;
    if (r.rn) q = rnQ(r.rn, q, e);
    else if (e.cra) {
      q = caPose(q, e.cra.q);
      if (e.cra.rl) _roul += e.cra.rl;
    } else if (e.cax) {
      const u = e.cax.q;
      if (u.rl) _roul += u.rl;
      q = Object.assign({}, q, { h: u.hd || 0, y: u.ny || 0, g: u.g || 0, f: u.co && e.i === undefined ? 1 : 0 });
    } else if (e.me) q = crMarche(e, r, caracteres.pointEn(e, r, q));
    if (e.nvE) q = nuitVivante.poser(e, q);
    const vg = e.vag || 0;
    if (vg > 0.1 && !((q.f || 0) > 0.5) && !e.cax && !e.cra && (q.h || 0) < 0.8) q = Object.assign({}, q, { h: (q.h || 0) + 0.22 * vg });
    if (!enPause) {
      q = avantDeSeCoucher.nuancer(e, r, rdt, q, sp);
      gestesFins.avancer(e, r, rdt, leg, q, sp);
      q = partageDeLEau.regarder(e, q);
      q = entreDeux.nuancer(e, r, rdt, leg, q, sp);
      q = boireEtSeBaigner.nuancer(e, r, rdt, q, sp);
      q = mangerPourDeVrai.nuancer(e, r, rdt, q, sp);
      q = visages.nuancer(e, r, rdt, q, sp);
      if (!r.rn) q = intemperies.plier(e, r, rdt, q, sp);
    }
    const want = sp < 0.006 ? (r.sus > 0 ? 0.3 : 0) : clamp(0.2 + (sp / leg) * 0.16, 0.22, 0.8) * (1 - 0.3 * vg) * (r.dm_P ? r.dm_P.a : 1);
    r.a += (want - r.a) * Math.min(1, rdt * 7);
    r.ph = (r.ph + (d * TAU) / (4 * leg * Math.sin(Math.max(0.2, r.a)))) % (TAU * 8);
    if (sp > 0.42 && e.head) regards.poserEn(e.vp, sp > 0.8 ? 0.8 : 0.5, e);
    let qh = q.h || 0,
      qy = null;
    if (e.head && positionDeVue.d < 21 && !r.rn && !e.cra && !e.cax) {
      if (r.a < 0.3 && !(q.f > 0.5 && Horloge.faitNuit(e.vp)) && qh > -0.3 && Math.abs(q.y || 0) < 0.6) {
        qy = regards.voit(e, r, e.vp, e.head);
        if (qy !== null && qh > 0.3 && r.ra.f.w > 0.45) qh = -0.08;
        if (qy !== null && r.ra && r.ra.f.ht) qh = r.ra.f.ht;
      }
      if (r.a > 0.15 && sp > 0.02) {
        const tv = rgaTour(r, e.vp, e.head, rdt);
        if (qy === null && Math.abs(tv) > 0.03) qy = (q.y || 0) + tv;
      } else if (r.hh) r.hh.copy(e.head);
    }
    const w = tau * 1.6;
    EntreDeux.glisser(r, 'h', qh, w, rdt);
    EntreDeux.glisser(r, 'y', qy ?? grandSoin.regarder(e, r, q), qy === null ? w : 7.5, rdt);
    EntreDeux.glisser(r, 'f', q.f || 0, 3.6 * (1 - 0.55 * vg), rdt);
    r.f = clamp(r.f, 0, 1);
    if (q.as || r.as) {
      r.as = (r.as || 0) + ((q.as || 0) - (r.as || 0)) * Math.min(1, rdt * (q.g || (!q.as && q.h > 1) ? 16 : 3.2));
      if (r.as < 0.004) r.as = 0;
    }
    EntreDeux.glisser(r, 'g', q.g || 0, w, rdt);
    EntreDeux.glisser(r, 'tp', q.tp || 0, w, rdt);
    if (relief.on) {
      let g = 0;
      if (Planete.altitude(e.vp) > NIVEAU_DES_TERRES) {
        const h0 = Planete.altitude(_tq.copy(e.vp).addScaledVector(e.head, -0.016).normalize()),
          h1 = Planete.altitude(_tq.copy(e.vp).addScaledVector(e.head, 0.016).normalize());
        g = clamp(-Math.atan((h1 - h0) / 0.032), -0.6, 0.6);
      }
      r.sl = (r.sl || 0) + (g - (r.sl || 0)) * Math.min(1, rdt * 6);
      _tilt = Math.abs(r.sl) > 0.01 ? r.sl : 0;
      /* au lever on s'étire, l'avant bas et l'arrière haut ; mouillé, on attend d'être au sec pour s'ébrouer */
      if (!enPause) {
        const ai = !e.wings;
        if (r.f > 0.85) r.rep = (r.rep || 0) + rdt;
        else if (r.f < 0.5 && (r.rep || 0) > 6) {
          r.rep = 0;
          if (r.a < 0.3 && e.kind !== 'peng') {
            r.et = 1.9;
            this.et++;
          }
        }
        if ((r.wk = (r.wk || 0) - rdt) <= 0) {
          r.wk = 0.5;
          const eau = Planete.altitude(e.vp) < NIVEAU_DES_TERRES || (Planete.pleut(e.vp) && ecosysteme.si < 3);
          r.we = clamp((r.we || 0) + (eau ? 0.12 : -0.012), 0, 1);
          r.sec = eau ? 0 : (r.sec || 0) + 0.5;
          if (ai && r.we > 0.5 && r.sec > 1 && r.a < 0.12 && r.f < 0.3) {
            r.eb = 1.3;
            r.we = 0;
            this.eb++;
          }
        }
        if (r.et > 0) {
          r.et -= rdt;
          if (r.a > 0.3) r.et = 0;
          _tilt += r.gq_b ? gqEtire(r, clamp(r.et / 1.9, 0, 1)) : 0.34 * Math.sin(Math.PI * clamp(r.et / 1.9, 0, 1));
          r.h -= 0.5 * rdt;
        }
        if (r.eb > 0) {
          r.eb -= rdt;
          const k = Math.sin(Math.PI * clamp(r.eb / 1.3, 0, 1));
          _roul = 0.24 * k * Math.sin(r.eb * 42);
          r.y = 0.5 * k * Math.sin(r.eb * 42 + 1);
          if (e.vp.dot(contemplation.vc) > 0.9 && Math.random() < rdt * 26)
            lancerGerbe(0, e.vp, ['#dff4ff', '#a9d8f5'], 1, 1.1, 1.3, 0.5, 0.025, 3);
        }
      }
    }
    if (e.cax && e.cax.q.pi) _tilt += e.cax.q.pi;
    if (r.ed) entreDeux.balancer(r.ed);
    if (!enPause) {
      gestesDuQuotidien.corps(e, r, rdt, leg, q);
      demarches.avancer(e, r, rdt, leg);
      lePoids.avancer(e, r, rdt, leg);
      blessures.boiter(e, r, rdt, leg);
    }
    pattesDansLaPente.avancer(e, r, rdt);
    if (!enPause) e.poserLeCorps(r, rdt, leg);
    if (!enPause) enfances.avancer(e, r, rdt);
    if (r.rn) rnVif(r.rn, r, rdt);
    if (positionDeVue.d < 19 && e.head && !r.rn && regardsEchanges.B.length < 160 && e.vp.dot(contemplation.vc) > 0.92)
      regardsEchanges.B.push(e, r);
    if (!enPause) {
      humeurs.avancer(e, r, rdt, qy, q);
      yeuxVivants.avancer(e, r, rdt, qy ?? q.y ?? 0);
      pelages.avancer(e, r, rdt);
    }
    return r;
  }
}
const gestes = new Gestes();
