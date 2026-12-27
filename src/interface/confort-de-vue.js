class ConfortDeVue {
  fol = null;
  zd = null;
  vx = 0;
  vy = 0;
  lx = 0;
  ly = 0;
  drag = 0;
  vm = 1;
  vn = 1;
  txt = 1;
  q = 'auto';
  lost = 0;
  /* le zoom et le suivi ont leur élan ; sous le doigt, le zoom répond plus vite */
  zoom = new Amorti();
  suivi = new Amorti();
  doigt = 0;

  rapprocher(f) {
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
      reveillerLaVue();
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
      reveillerLaVue();
      if (plongee.lock > 0) return;
      const n = plongee.D * f;
      if (sousLaTerre.ac > 0 && f > 1) {
        utInsiste(f);
        return;
      }
      if (n > 1.5) return plongee.sortir();
      plongee.D = clamp(n, 0.3, 1.5);
      if (n < 0.3 && plongee.k > 0.95 && !plongee.tp) utInsiste(f);
      return;
    }

    reveillerLaVue();
    if (plongee.k > 0 || vieNocturne.k > 0) return;
    const z = (this.zd ?? positionDeVue.d) * f;
    if (f < 1 && z < zMin() && positionDeVue.d < 13.3) {
      if ((plongee.ac = (plongee.ac || 0) - Math.log(f)) > 0.1) {
        const g = rsVise();
        if (g && vieNocturne.entrer(0, g)) return;
        const p = plongee.vise();
        if (p && plongee.entrer(0, p)) return;
      }
    } else if (f > 1) plongee.ac = 0;
    this.zd = clamp(z, zMin(), 42);
    this.doigt = this.zd;
  }

  cadrer(rdt) {
    arrivee.cadrer(rdt);

    if (this.zd !== null) {
      positionDeVue.d = this.zoom.vers(positionDeVue.d, this.zd, this.doigt === this.zd ? 0.32 : 1.1, rdt);
      if (Math.abs(this.zd - positionDeVue.d) < 0.02 && Math.abs(this.zoom.v) < 0.05) {
        this.zd = null;
        this.zoom.arreter();
      }
    } else this.zoom.arreter();
    if (!this.drag && Math.abs(this.vx) + Math.abs(this.vy) > 1e-4) {
      camRot(this.vx * rdt, this.vy * rdt);
      const k = Math.exp(-rdt * 3.4);
      this.vx *= k;
      this.vy *= k;
    }
    const f = this.fol;
    if (f) {
      if ((this.lost += rdt) > 1.2) {
        this.lost = 0;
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

      const a = Math.acos(clamp(faceAuCiel.dot(f.p), -1, 1));
      if (a > 1e-4) {
        _ca.crossVectors(faceAuCiel, f.p);
        if (_ca.lengthSq() > 1e-12) {
          _ca.normalize();
          _cqq.setFromAxisAngle(_ca, a - this.suivi.vers(a, 0, 0.9 + 0.5 * Math.min(1, a), rdt));
          faceAuCiel.applyQuaternion(_cqq).normalize();
          nordDeLaVue.applyQuaternion(_cqq);
          nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
          Regard.relireLesAngles();
        }
      }
    }
    if (!f) this.suivi.arreter();
    fondusDeVue.uFoc.value.copy(faceAuCiel).multiplyScalar(R + 0.25 + relief.lt);
    vueDegagee.cadrer(rdt);
    fondusDeVue.uFk.value +=
      ((f || vueDegagee.pc || (contemplation.camTg && contemplation.balade && contemplation.idle > 12) ? 1 : 0) - fondusDeVue.uFk.value) *
      Math.min(1, rdt * 2.5);
  }

  cacherCeQuiEstDerriere() {
    if (window.__camHook) {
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

  reglerLaFinesse(q, save) {
    this.q = q;
    performances.max = q === 'eco' ? 1 : Math.min(devicePixelRatio, q === 'belle' ? 2 : SUR_TELEPHONE ? 1.5 : 2);
    performances.pr = q === 'eco' ? Math.min(1, devicePixelRatio) : performances.max;
    performances.lowFx = q === 'eco' || (q === 'auto' && SUR_TELEPHONE);
    performances.demi = q === 'eco';
    performances.cap = q === 'eco' ? 31 : 0;
    if (save) store.set('czQ', q);
    $('czpQV').textContent = { auto: 'auto', eco: 'économe', belle: 'belle' }[q];
  }

  reglerLeTexte(k, save) {
    this.txt = k;
    document.documentElement.style.setProperty('--czt', k);
    $('czpTV').textContent = k > 1.2 ? 'grand' : k > 1.05 ? 'moyen' : 'normal';
    if (save) store.set('czTxt', k);
  }

  initialiser() {
    for (const [k, v, id] of [
      ['czVm', 'vm', 'czpVm'],
      ['czVn', 'vn', 'czpVn']
    ])
      store.get(k).then(x => {
        if (typeof x === 'number') {
          this[v] = clamp(x, 0, 1.5);
          $(id).value = this[v] * 100;
          applySnd();
        }
      });
    pourTous.relireLesChoix();
    store.get('czTxt').then(x => this.reglerLeTexte(x || 1));
    store.get('czQ').then(x => {
      if (x) this.reglerLaFinesse(x);
    });
    store.get('czRep').then(x => {
      if (x === 0) reposDeLEcran.on = 0;
      reposDeLEcran.noter();
    });
    $('czpVm').addEventListener('input', e => {
      this.vm = e.target.value / 100;
      store.set('czVm', this.vm);
      applySnd();
    });
    $('czpVn').addEventListener('input', e => {
      this.vn = e.target.value / 100;
      store.set('czVn', this.vn);
      applySnd();
    });
    $('czpTxt').addEventListener('click', () => this.reglerLeTexte(this.txt > 1.2 ? 1 : this.txt > 1.05 ? 1.3 : 1.15, 1));
    $('czpQ').addEventListener('click', () => this.reglerLaFinesse({ auto: 'belle', belle: 'eco', eco: 'auto' }[this.q], 1));
    $('czFol').addEventListener('click', () => {
      anneeEntiere.main();
      Regard.suivre(null);
    });
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.fol) Regard.suivre(null);
    });
  }

  /* demander au pilote son verdict, programme par programme, bloquait toute l'ouverture */
  /* tous les programmes d'un coup : le pilote les prépare pendant que la planète se construit */
  preparer() {
    if (chargement.chaud || chargement.pre) return;
    chargement.pre = 1;
    try {
      matieresEnParallele.lancer(() => renderer.compile(scene, camera));
    } catch (e) {}
  }
}
var confortDeVue = new ConfortDeVue();
