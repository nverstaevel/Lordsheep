/* ================= v435 : pour tous =================
   Regarder ne demande ni de bons yeux, ni une souris, ni d'aimer que cela bouge.
   Des textes bien nets pour qui le souhaite, une vue qui ne part plus toute seule, et le clavier pour aller d'une bête à l'autre. On suit d'abord ce que l'appareil demande déjà. */
class PourTous {
  /* 'auto' : comme l'appareil le demande ; 'oui', 'non' : comme on l'a choisi ici */
  net = 'auto';
  doux = 'auto';
  vus = [];

  constructor() {
    this.netVoulu = matchMedia('(prefers-contrast: more)');
    this.douxVoulu = matchMedia('(prefers-reduced-motion: reduce)');
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>
body.net{--mute:#43372e;--line:#8a7a62}
body.net #czNote:not(:empty),body.net #poem,body.net #uaT:not(:empty){background:#0b1a2ef2;border-radius:18px;text-shadow:none;color:#fff;padding:12px 20px}
body.net.cozy #czInfo{background:#0b1a2ef2!important;color:#fff;text-shadow:none;border-radius:14px;padding:6px 12px!important}
body.net #czTip{background:#fffdf5;color:#000;border:2px solid #000}
body.net.cozy #czBar .czb,body.net.cozy #czPho,body.net.cozy #czTh{background:#fffdf5;box-shadow:0 0 0 2px #1b1410}
body.net.cozy.czquiet #czBar{opacity:1!important}
#ptsDit{position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
</style>`
    );
    document.body.insertAdjacentHTML('beforeend', '<div id="ptsDit" aria-live="polite"></div>');
    $('czpTxt').insertAdjacentHTML(
      'afterend',
      '<button id="czpNet">👓 Textes bien nets <span></span></button><button id="czpDoux">🧘 Vue immobile <span></span></button>'
    );
    $('czpNet').addEventListener('click', () => this.choisir('net', this.netActif() ? 'non' : 'oui', 1));
    $('czpDoux').addEventListener('click', () => this.choisir('doux', this.mouvementsDoux() ? 'non' : 'oui', 1));
    for (const m of [this.netVoulu, this.douxVoulu]) m.addEventListener('change', () => this.appliquer());
    $('c').setAttribute(
      'aria-label',
      'La planète, vue de l’espace. Les flèches la tournent, plus et moins rapprochent, V montre une bête voisine, Entrée dit ce que l’on regarde, Échap ouvre le menu.'
    );
    $('c').tabIndex = 0;
    this.appliquer();
  }

  /* ce que l'on avait choisi la dernière fois */
  relireLesChoix() {
    for (const q of ['net', 'doux'])
      store.get('pts_' + q).then(v => {
        if (v) this.choisir(q, v);
      });
  }

  netActif() {
    return this.net === 'auto' ? this.netVoulu.matches : this.net === 'oui';
  }

  mouvementsDoux() {
    return this.doux === 'auto' ? this.douxVoulu.matches || !!modeEnfants.on : this.doux === 'oui';
  }

  choisir(q, v, garder) {
    this[q] = v;
    if (garder) store.set('pts_' + q, v);
    this.appliquer();
  }

  appliquer() {
    const n = this.netActif(),
      d = this.mouvementsDoux();
    document.body.classList.toggle('net', n);
    for (const [id, on] of [
      ['czpNet', n],
      ['czpDoux', d]
    ]) {
      $(id).setAttribute('aria-pressed', on);
      $(id).querySelector('span').textContent = on ? 'oui' : 'non';
    }
  }

  dire(t) {
    $('ptsDit').textContent = t;
  }

  /* la bête la plus proche que l'on n'a pas encore vue */
  voisin() {
    let b = null,
      bd = -1;
    for (const o of contemplation.lookAll()) {
      /* une bête a un cap ou une occupation ; une mare, non */
      const e = o.o;
      if (!o.p || !o.t || o.k === 'lieu' || !e || !(e.head || e.st) || this.vus.includes(o.p)) continue;
      const d = o.p.dot(faceAuCiel);
      if (d > bd) {
        bd = d;
        b = o;
      }
    }
    if (!b) {
      this.vus = [];
      return;
    }
    this.vus.push(b.p);
    if (this.vus.length > 12) this.vus.shift();
    contemplation.idle = 0;
    Regard.viser(b.p);
    this.dire(b.t);
  }

  /* ce que l'on a devant soi, comme si l'on y posait le doigt */
  regarder() {
    contemplation.toucher(faceAuCiel.clone(), true, innerWidth / 2, innerHeight / 2);
    this.dire($('czTip').textContent);
  }

  touche(e) {
    if (e.target.closest('button,a,summary,[role=tab]')) return false;
    if (e.key === 'v' || e.key === 'V') this.voisin();
    else if (e.key === 'Enter') this.regarder();
    else return false;
    e.preventDefault();
    return true;
  }
}
const pourTous = new PourTous();
