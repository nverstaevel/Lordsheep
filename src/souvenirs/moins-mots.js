/* ================= v173 : moins de mots =================
   La planète n'annonce plus ce qu'elle fait. Une page du carnet s'écrit sans bruit : une petite marque sur le bouton de pause, rien d'autre.
   De loin en loin, un poème ; jamais deux textes à la fois. Ce qu'on demande soi-même répond toujours. */
class CalmeDesMots extends Systeme {
  peu = 1;
  t = 60;
  nv = 0;
  tu = 0;
  dit = 0;
  gap = 38;

  constructor() {
    super('CLM');
  }

  recommencer() {
    this.t = 60;
  }

  dessiner(rdt) {
    if (this.t > 0) this.t -= rdt;
  }

  /* une nouvelle page : on ne coupe pas le regard */
  page(nom) {
    this.nv++;
    if (!this.peu) Array.prototype.push.call(contemplation.noteQ, `📖 Nouvelle page du carnet : ${nom}`);
    this.marquer();
  }

  marquer() {
    document.body.classList.toggle('clmN', this.nv > 0 && !!this.peu);
  }

  lu() {
    if (!this.nv) return;
    this.nv = 0;
    this.marquer();
  }

  mode(v, garde) {
    this.peu = v ? 1 : 0;
    const b = $('czpMo');
    if (b) {
      b.setAttribute('aria-pressed', !v);
      $('czpMoV').textContent = v ? 'rares' : 'tous';
    }
    this.marquer();
    if (garde) store.set('mots', this.peu);
  }
}
const calmeDesMots = new CalmeDesMots();
/* ce qui se dit tout seul passe par push : le plus souvent, on garde le silence (tout est au journal) */
function clmPush(...L) {
  for (const t of L) {
    if (!calmeDesMots.peu) {
      Array.prototype.push.call(this, t);
      continue;
    }
    if (calmeDesMots.t > 0 || this.length || contemplation.poemGap < 16 || histoires.on || sousLaTerre.on || !chaNeuf(t)) {
      calmeDesMots.tu++;
      continue;
    }
    calmeDesMots.t = 240;
    calmeDesMots.dit++;
    Array.prototype.push.call(this, String(t).replace(/^[^\p{L}\p{N}«]+/u, ''));
  }
  return this.length;
}

{
  const i = document.createElement('i');
  i.className = 'clmP';
  i.setAttribute('aria-hidden', 'true');
  $('czTh').appendChild(i);
}

{
  const b = $('czpPo');
  b.insertAdjacentHTML('afterend', '<button id="czpMo" aria-pressed="false">💬 Messages <span id="czpMoV">rares</span></button>');
  $('czpMo').addEventListener('click', () => calmeDesMots.mode(!calmeDesMots.peu, 1));
  setTimeout(() =>
    store.get('mots').then(v => {
      if (v === 0) calmeDesMots.mode(0);
    })
  );
}
/* le même souffle que les poèmes : pas de carton blanc, des mots posés sur l'image */
document.head.insertAdjacentHTML(
  'beforeend',
  '<style>#czNote{background:radial-gradient(closest-side,#0b1a2e99 40%,#0b1a2e00);color:#fffdf5;box-shadow:none;border-radius:0;padding:12px 34px;text-shadow:0 1px 3px #000d,0 0 10px #000b;transition:opacity 1.8s,transform 1.8s}.clmP{position:absolute;top:5px;right:7px;width:8px;height:8px;border-radius:50%;background:#e0a63a;opacity:0;transition:opacity 1.6s;pointer-events:none}body.clmN .clmP{opacity:1}@media (prefers-reduced-motion:reduce){#czNote,.clmP{transition:none}}</style>'
);
calmeDesMots.brancher();
