class LoupSauvage extends Animal {
  peutAller() {
    return Planete.altitude(this.p) <= NIVEAU_DES_TERRES || this.lost > 4 ? okSwim : Planete.convientALaCourse;
  }

  aPerduSaProie(tp, dt) {
    const d = Sphere.distance(this.p, tp);
    this.lost =
      d > 0.12 && d > (this.ld ?? 9) - 0.002 * dt ? (this.lost || 0) + dt : d < 0.1 ? 0 : Math.max(0, (this.lost || 0) - dt * 0.2);
    this.ld = d;
    if (Planete.altitude(this.p) < 0 && this.moving && Math.random() < dt * 3)
      lancerParticule(2, this.p.clone().multiplyScalar(R + 0.01), this.p, 0, 0, 0.8, 0.1, '#fff');
  }

  jouerAvecPapa(W, dt) {
    if (this.adieu > 0) return false;
    this.pt = (this.pt ?? rnd(2, 6)) - dt;
    if (!this.pj) {
      if (this.pt > 0) return false;
      const A = W.filter(o => !o.pup && !(o.adieu > 0) && !o.moving && Sphere.distance(o.p, this.p) < 0.16);
      if (!A.length) {
        this.pt = 5;
        return false;
      }
      this.pa = pick(A);
      this.pj = 'va';
      this.pt = 9;
      this.pn = 0;
    }
    const a = this.pa;
    if (!a || a.moving || !W.includes(a) || a.adieu > 0) {
      this.pj = null;
      this.pt = rnd(6, 12);
      return false;
    }
    _pfT.copy(a.p).addScaledVector(a.head, -0.034).normalize();
    if (!this.pq) this.pq = new V3();
    if (this.pj === 'va') {
      this.pq.copy(_pfT);
      if (Sphere.distance(this.p, this.pq) < 0.026) {
        this.pj = 'guette';
        this.pt = rnd(0.9, 1.7);
        this.moving = 0;
      } else if (Animal.marcherVers(this, this.pq, 0.015, dt, Planete.convientAuxCerfs) || this.pt <= 0) {
        this.pj = 'guette';
        this.pt = 1;
        this.done = false;
      }
    } else if (this.pj === 'guette') {
      this.moving = 0;
      tournerLeCorps(this, a.p, dt, 6);
      if (this.pt <= 0) {
        this.pj = 'saut';
        this.sa = 0;
      }
    } else if (this.pj === 'saut') {
      this.moving = 0;
      const k = this.sa;
      this.sa += dt / 0.55;
      if (k < 0.8 && Sphere.distance(this.p, a.p) > 0.024) this.p.addScaledVector(this.head, dt * 0.02).normalize();
      if (this.sa >= 1) {
        this.sa = 0;
        a.agT = 1.6;
        pfPoudre(this.p);
        petitesFamilles.noter('queue', this.p);
        this.pn++;
        this.pj = 'fuit';
        this.pt = 2.2;
        const q = betes.fuirLoinDe(this, a, 0.07);
        this.pq.copy(q && Planete.convientAuxCerfs(q) ? q : this.rs || this.p);
      }
    } else if (this.pj === 'fuit') {
      if (Animal.marcherVers(this, this.pq, 0.03, dt, Planete.convientAuxCerfs) || this.pt <= 0 || this.done) {
        this.done = false;
        if (this.pn < 3) {
          this.pj = 'va';
          this.pt = 9;
        } else {
          this.pj = null;
          this.pt = rnd(18, 30);
        }
      }
    }
    return true;
  }

  hurler(dt) {
    if (!this.pup) {
      this.hu = 0;
      return;
    }
    this.ht = (this.ht ?? rnd(0.8, 1.8)) - dt;
    if (this.hu > 0) {
      this.hu -= dt;
      return;
    }
    if (this.ht > 0) return;
    this.hu = 0.7 + 1.2 * (this.app || 0);
    this.ht = this.hu + rnd(0.9, 1.7);
    const ok = carnetDeFamille.reussir(this);
    petitesFamilles.noter(ok ? 'louvhurle' : 'louvcouac', this.p);
    if (!sortieAudio || !sortieAudio.czF || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
    const v = 0.02 * (0.35 + 0.65 * Math.max(0, this.p.dot(_zt.copy(camera.position).normalize()))),
      t = sortieAudio.ctx.currentTime + 0.04,
      F = muPan(this.p, sortieAudio.czF);
    if (ok) {
      tone('sine', 560, 860, t, 0.7, v, F, { a: 0.12, glide: 0.5, vib: 6, vd: 9 });
      tone('sine', 860, 640, t + 0.68, 0.7, v * 0.8, F, { a: 0.06, glide: 0.6, vib: 6, vd: 9 });
    } else {
      tone('triangle', 520, 900, t, 0.22, v, F, { a: 0.03, glide: 0.18 });
      tone('triangle', 1250, 700, t + 0.24, 0.16, v * 0.8, F, { a: 0.01, glide: 0.12 });
    }
  }

  bondirSurLaQueue() {
    return this.pj === 'saut' ? Math.sin(Math.PI * clamp(this.sa, 0, 1)) : 0;
  }
}
