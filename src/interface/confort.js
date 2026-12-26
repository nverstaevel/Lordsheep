/* ================= v63 : le confort =================
   Suivre une bête, zoomer en douceur, glisser avec un peu d'élan, voir à travers les arbres, régler le son, le texte et l'image. */
var confortDeVue = { fol: null, zd: null, vx: 0, vy: 0, lx: 0, ly: 0, drag: 0, vm: 1, vn: 1, txt: 1, q: 'auto', lost: 0 };
const zMin = () => (enContemplation() ? 12.4 : 13.6);
function zoomBy(f) {
  entreeSousLeSol.but = null;
  if (dansLesNuages.on) {
    if (Math.abs((dansLesNuages.v0 = (contemplation.idle < 1.5 ? dansLesNuages.v0 : 0) + Math.log(f))) > 0.12) {
      dansLesNuages.v0 = 0;
      dansLesNuages.sortir();
    }
    contemplation.idle = 0;
    return;
  }
  if (sousLaTerre && sousLaTerre.on) return sousLaTerre.zoomer(f);
  if (vieNocturne.on) {
    czPoke();
    if (vieNocturne.lock > 0) return;
    f = Math.pow(f, 1.3);
    if (sousLaTerre.ac > 0 && f > 1) {
      utInsiste(f);
      return;
    }
    const n = vieNocturne.D * f;
    if (n > 1.7) return vieNocturne.sortir();
    if (n < 0.15 && vieNocturne.k > 0.95) {
      vieNocturne.D = 0.15;
      if (utInsiste(f)) return;
    } else sousLaTerre.ac = 0;
    vieNocturne.D = clamp(n, 0.15, 1.7);
    return;
  }
  if (plongee.on) {
    czPoke();
    if (plongee.lock > 0) return;
    const n = plongee.D * f;
    if (sousLaTerre.ac > 0 && f > 1) {
      utInsiste(f);
      return;
    }
    if (n > 1.5) return dvOut();
    plongee.D = clamp(n, 0.3, 1.5);
    if (n < 0.3 && plongee.k > 0.95 && !plongee.tp) utInsiste(f);
    return;
  }
  if (!enContemplation()) {
    positionDeVue.d = clamp(positionDeVue.d * f, 13.6, 42);
    return;
  }
  czPoke();
  if (plongee.k > 0 || vieNocturne.k > 0) return;
  const z = (confortDeVue.zd ?? positionDeVue.d) * f;
  if (f < 1 && z < zMin() && positionDeVue.d < 13.3) {
    if ((plongee.ac = (plongee.ac || 0) - Math.log(f)) > 0.1) {
      const g = rsVise();
      if (g && vieNocturne.entrer(0, g)) return;
      const p = dvVise();
      if (p && dvIn(0, p)) return;
    }
  } else if (f > 1) plongee.ac = 0;
  confortDeVue.zd = clamp(z, zMin(), 42);
}

function cfCam(rdt) {
  arrivee.cadrer(rdt);
  if (!enContemplation()) return;
  const g = Math.min(1, rdt * 5);
  if (confortDeVue.zd !== null) {
    positionDeVue.d += (confortDeVue.zd - positionDeVue.d) * g;
    if (Math.abs(confortDeVue.zd - positionDeVue.d) < 0.02) confortDeVue.zd = null;
  }
  if (!confortDeVue.drag && Math.abs(confortDeVue.vx) + Math.abs(confortDeVue.vy) > 1e-4) {
    camRot(confortDeVue.vx * rdt, confortDeVue.vy * rdt);
    const k = Math.exp(-rdt * 3.4);
    confortDeVue.vx *= k;
    confortDeVue.vy *= k;
  }
  const f = confortDeVue.fol;
  if (f) {
    if ((confortDeVue.lost += rdt) > 1.2) {
      confortDeVue.lost = 0;
      const L = f.k === 'mont' ? [f] : contemplation.lookAll(),
        o = L.find(o => o.p === f.p) || L.filter(o => o.k === f.k).sort((a, b) => b.p.dot(f.p) - a.p.dot(f.p))[0];
      if (!o || o.p.dot(f.p) < 0.99) {
        Regard.suivre(null);
        return;
      }
      f.p = o.p;
      f.o = o.o;
      if (o.t !== f.t) $('czFolT').textContent = f.t = o.t;
    }
    contemplation.idle = 0;
    if (positionDeVue._th !== positionDeVue.th || positionDeVue._ph !== positionDeVue.ph) Regard.appliquerLesAngles();
    positionDeVue.tth = null;
    follow = false;
    const a = Math.acos(clamp(faceAuCiel.dot(f.p), -1, 1));
    if (a > 1e-4) {
      _ca.crossVectors(faceAuCiel, f.p);
      if (_ca.lengthSq() > 1e-12) {
        _ca.normalize();
        _cqq.setFromAxisAngle(_ca, a * Math.min(1, rdt * 1.8));
        faceAuCiel.applyQuaternion(_cqq).normalize();
        nordDeLaVue.applyQuaternion(_cqq);
        nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
        Regard.relireLesAngles();
      }
    }
  }
  fondusDeVue.uFoc.value.copy(faceAuCiel).multiplyScalar(R + 0.25 + relief.lt);
  vueDegagee.cadrer(rdt);
  fondusDeVue.uFk.value +=
    ((f || vueDegagee.pc || (contemplation.camTg && contemplation.balade && contemplation.idle > 12) ? 1 : 0) - fondusDeVue.uFk.value) *
    Math.min(1, rdt * 2.5);
}
/* arbres et rochers entre la caméra et ce qu'on regarde : on les perce de petits points */
class FondusDeVue {
  uFoc = { value: new V3(0, R, 0) };
  uFk = { value: 0 };
  uCm = { value: new V3() };

  matiere(m, hull) {
    const p = m.onBeforeCompile,
      k = m.customProgramCacheKey(),
      n = m.clone();
    n.onBeforeCompile = (sh, r) => {
      p.call(n, sh, r);
      sh.uniforms.uFoc = this.uFoc;
      sh.uniforms.uFk = this.uFk;
      sh.uniforms.uCm = this.uCm;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFP; varying float vFC; uniform vec3 uFoc, uCm;')
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvec4 fwp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nfwp = instanceMatrix * fwp;\n#endif\nvFP = (modelMatrix * fwp).xyz; vec4 fwc = vec4(0., .5, 0., 1.);\n#ifdef USE_INSTANCING\nfwc = instanceMatrix * fwc;\n#endif\nvFC = dot((modelMatrix * fwc).xyz - uCm, normalize(uFoc - uCm));'
        );
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFP; varying float vFC; uniform vec3 uFoc, uCm; uniform float uFk;')
        .replace(
          '#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\n' + FADEGL.replace('HULLX', hull ? '* 3. + .1' : '').replace('HULLN', hull ? '- .9' : '')
        );
    };
    n.customProgramCacheKey = () => k + 'fade';
    return n;
  }
}
const fondusDeVue = new FondusDeVue();
const FADEGL = `{ vec3 fa = uFoc - uCm; float fl = length(fa); fa /= fl; vec3 fp = vFP - uCm; float ft = dot(fp, fa), fr = length(fp - fa * ft); float fz = max((1. - smoothstep(.75, 1.25, fr)) * step(vFC, fl - .3) * step(0., ft) * uFk, 1. - smoothstep(.5, 1.3, length(fp) HULLN)) * .74; if (fz > .02) { vec2 fq = floor(gl_FragCoord.xy), fh = floor(fq * .5); float fb = fract(fh.x * .5 + fh.y * fh.y * .75) * .25 + fract(fq.x * .5 + fq.y * fq.y * .75); if (fb < fz HULLX) discard; } }`;

let fadeOn = 0;
function cfFade() {
  if (fadeOn) return;
  fadeOn = 1;
  for (const m of [
    treeMesh,
    leafMesh,
    rockMesh,
    rvReed,
    mtSap,
    cactMesh,
    klBru,
    eaStk,
    lvC,
    plBam,
    plEraT,
    plEraC,
    plPin,
    plHeT,
    plHeC,
    knTro,
    knCim,
    ozEuT,
    ozEuC,
    jgArT,
    jgArC,
    ...['saule', 'bouleau', 'cerisier'].flatMap(k => [NTA[k].b, NTA[k].f])
  ]) {
    if (!m) continue;
    m.material = fondusDeVue.matiere(m.material);
    for (const [a, h] of hulls) if (a === m) h.material = fondusDeVue.matiere(h.material, 1);
  }
}
/* ce qui est de l'autre côté de la planète ne se dessine pas */
const _hcm = new V3();
let hidC = -2;
function cfHide() {
  if (!enContemplation() || window.__camHook) {
    hidC = -2;
    return;
  }
  const d = camera.position.length();
  if (d < R + 0.3) {
    hidC = -2;
    return;
  }
  _hcm.copy(camera.position).divideScalar(d);
  hidC = Math.cos(Math.min(3.1, Math.acos(Math.min(1, R / d)) + 0.58));
}

function cfQual(q, save) {
  confortDeVue.q = q;
  performances.max = q === 'eco' ? 1 : Math.min(devicePixelRatio, q === 'belle' ? 2 : SUR_TELEPHONE ? 1.5 : 2);
  performances.pr = q === 'eco' ? Math.min(1, devicePixelRatio) : performances.max;
  performances.lowFx = q === 'eco' || (q === 'auto' && SUR_TELEPHONE);
  performances.demi = q === 'eco';
  performances.cap = q === 'eco' ? 31 : 0;
  renderer.setPixelRatio(performances.pr);
  resize();
  if (save) store.set('czQ', q);
  $('czpQV').textContent = { auto: 'auto', eco: 'économe', belle: 'belle' }[q];
}
function cfTxt(k, save) {
  confortDeVue.txt = k;
  document.documentElement.style.setProperty('--czt', k);
  $('czpTV').textContent = k > 1.2 ? 'grand' : k > 1.05 ? 'moyen' : 'normal';
  if (save) store.set('czTxt', k);
}
function cfInit() {
  for (const [k, v, id] of [
    ['czVm', 'vm', 'czpVm'],
    ['czVn', 'vn', 'czpVn']
  ])
    store.get(k).then(x => {
      if (typeof x === 'number') {
        confortDeVue[v] = clamp(x, 0, 1.5);
        $(id).value = confortDeVue[v] * 100;
        applySnd();
      }
    });
  store.get('czTxt').then(x => cfTxt(x || 1));
  store.get('czQ').then(x => {
    if (x && enContemplation()) cfQual(x);
  });
  store.get('czRep').then(x => {
    if (x === 0) reposDeLEcran.on = 0;
    reposDeLEcran.noter();
  });
  $('czpVm').addEventListener('input', e => {
    confortDeVue.vm = e.target.value / 100;
    store.set('czVm', confortDeVue.vm);
    applySnd();
  });
  $('czpVn').addEventListener('input', e => {
    confortDeVue.vn = e.target.value / 100;
    store.set('czVn', confortDeVue.vn);
    applySnd();
  });
  $('czpTxt').addEventListener('click', () => cfTxt(confortDeVue.txt > 1.2 ? 1 : confortDeVue.txt > 1.05 ? 1.3 : 1.15, 1));
  $('czpQ').addEventListener('click', () => cfQual({ auto: 'belle', belle: 'eco', eco: 'auto' }[confortDeVue.q], 1));
  $('czFol').addEventListener('click', () => {
    anneeEntiere.main();
    Regard.suivre(null);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && confortDeVue.fol) Regard.suivre(null);
  });
}
