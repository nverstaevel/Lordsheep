/* ================= v501 : la planète s'installe =================
   Une icône sur l'écran d'accueil, le plein écran, et la planète qui s'ouvre sans connexion. Rien ne s'affiche tout seul :
   la proposition attend dans le menu Pause, et sous la question de la première visite. Une page ouverte depuis un fichier, ou logée dans une autre, n'est pas concernée. */
class Installation {
  constructor() {
    this.invite = null;
    this.dedans = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    /* sur iPhone et iPad, c'est à la main : la page des parents montre les gestes */
    this.aLaMain = navigator.standalone === false;
    this.android = /Android/.test(navigator.userAgent);
  }

  static possible() {
    return 'serviceWorker' in navigator && isSecureContext && /^http/.test(location.protocol) && self === top;
  }

  brancher() {
    if (!Installation.possible()) return;
    document.head.insertAdjacentHTML(
      'beforeend',
      `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="icones/lune-192.png">
<link rel="apple-touch-icon" href="icones/lune-180.png"><meta name="apple-mobile-web-app-title" content="Lordsheep"><meta name="theme-color" content="#23255f">`
    );
    if (this.dedans) {
      /* la planète va jusqu'aux bords ; les boutons, eux, évitent l'encoche */
      document.querySelector('meta[name=viewport]').content += ',viewport-fit=cover';
      navigator.storage?.persist?.().catch(() => {});
    }
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      this.invite = e;
      this.montrer();
    });
    addEventListener('appinstalled', () => {
      this.invite = null;
      this.dedans = true;
      this.montrer();
    });
    $('czpIns').addEventListener('click', () => this.installer());
    $('modeI').addEventListener('click', () => this.installerDEmblee());
    this.montrer();
    /* la copie pour les jours sans connexion attend que la planète soit née ; une mesure reste seule avec elle-même */
    if (!/[?&#]mesure\b/.test(location.search + location.hash))
      setTimeout(() => navigator.serviceWorker.register('hors-connexion.js').catch(() => {}), 15000);
  }

  montrer() {
    $('czpIns').hidden = this.dedans || !(this.invite || this.aLaMain);
    $('modeI').hidden = this.dedans || !(this.invite || this.aLaMain || this.android);
    if (this.dedans || this.invite) $('modeG').hidden = true;
  }

  /* À la première visite, le navigateur n'a souvent pas encore donné son invitation : on montre alors le geste,
     sans quitter la question */
  installerDEmblee() {
    if (this.invite) return this.installer();
    $('modeG').textContent = this.aLaMain
      ? 'Touchez le bouton Partager, puis « Sur l’écran d’accueil ».'
      : 'Ouvrez le menu du navigateur, puis « Ajouter à l’écran d’accueil ».';
    $('modeG').hidden = false;
    $('modeG').scrollIntoView({ block: 'nearest' });
  }

  installer() {
    if (!this.invite) {
      location.href = 'infos.html#installer';
      return;
    }
    const e = this.invite;
    /* une invitation ne sert qu'une fois ; le navigateur en redonnera une */
    this.invite = null;
    this.montrer();
    e.prompt();
  }
}
const installation = new Installation();
installation.brancher();
