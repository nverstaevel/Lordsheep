/* ================= v444 : la question du départ =================
   À la première visite, un seul message : avec ou sans la chasse et la mort. On répond pendant que la planète se prépare.
   La réponse est gardée dans l'appareil et se change dans les réglages. Sans réponse, la planète reste douce. */
class ChoixDuMode {
  /* tenue dès qu'on a répondu, ou tout de suite s'il n'y a rien à demander */
  repondu = Promise.resolve();

  static AGNEAU =
    '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#cfe9b8"/><g stroke="#2a201a" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M27 54v11M35 56v10M46 56v10M53 54v11"/><path d="M22 52a9 9 0 0 1-4-15 9 9 0 0 1 9-11 10 10 0 0 1 17-2 9 9 0 0 1 13 9 9 9 0 0 1 1 16 9 9 0 0 1-12 6 11 11 0 0 1-13 0 8 8 0 0 1-11-3z" fill="#fffdf6"/><path d="M52 31c5-4 14-3 16 3 1 6-3 12-8 12s-10-8-8-15z" fill="#4a4038"/><path d="M53 33c-4-2-8 0-8 3 1 3 5 3 8 1z" fill="#4a4038"/></g><circle cx="61.500" cy="36" r="1.900" fill="#fff"/></svg>';
  static LOUP =
    '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#33456f"/><circle cx="57" cy="23" r="8" fill="#ffe9ae"/><path d="M4 53q18-10 36-5t37-3A38 38 0 0 1 4 53z" fill="#5c7f55"/><g stroke="#1c1826" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M22 60c-6-1-10-6-10-12 5 2 8 3 11 7z" fill="#8a909c"/><path d="M22 62c-1-14 6-22 14-26l3-9 5-7 2 6 8-9-1 9c-1 8-4 11-5 17l1 19h-6l-3-9-4 9z" fill="#8a909c"/><path d="M41 45c0 6 0 11 3 17" fill="none"/></g></svg>';
  constructor() {
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>
#modeQ{border:0;width:min(760px,calc(100vw - 24px));max-height:calc(100dvh - 16px);box-sizing:border-box;margin:auto auto max(18px,env(safe-area-inset-bottom));padding:6px 6px 14px;overflow:auto;background:none;color:#2a201a;text-align:center;font:17px/1.35 "Comic Neue",sans-serif}
#modeQ::backdrop{background:none}
#modeQ h2{margin:0 0 14px;outline:none;letter-spacing:-.005em;white-space:nowrap;font:italic 600 clamp(20px,6vw,30px)/1.15 Fraunces,Georgia,serif;color:#2b2a3a}
#modeQ .choix{display:grid;grid-template-columns:1fr 1fr;gap:14px}
#modeQ button{display:grid;grid-template-columns:78px 1fr;gap:0 14px;align-items:center;margin:0;padding:14px 16px;border:0;border-radius:24px;background:#fffdf6;color:inherit;font:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 0 #2b2a3a1f,0 5px 14px #2b2a3a24;transition:transform .25s,box-shadow .25s}
#modeQ button:focus-visible{outline:2px solid #2b4a6f;outline-offset:2px}
@media (hover:hover){#modeQ button:hover{transform:translateY(-3px);box-shadow:0 2px 0 #2b2a3a1f,0 8px 18px #2b2a3a33}}
#modeQ button:active{transform:scale(.98)}
#modeQ button svg{width:78px;height:78px}
#modeQ b{display:block;font-size:21px;line-height:1.2;margin-bottom:3px}
#modeQ p{margin:14px 0 0;text-wrap:balance;font-size:16px;color:#4a3f45}
#modeQ #modeI{display:inline-flex;gap:8px;min-height:44px;margin:10px auto 0;padding:8px 18px;border-radius:22px;font-size:16px;font-weight:700}
#modeQ #modeI[hidden]{display:none}
/* le geste prend la place de l'autre ligne : la question ne grandit pas sous le doigt */
#modeQ:has(#modeG:not([hidden])) #modeC{display:none}
#modeQ #modeG{margin-top:8px}
/* la place que prend le bouton, la planète qui tourne la rend */
@media (min-width:680px){body.demande #load svg{max-width:calc(100dvh - 530px)}}
@media (max-width:679px){body.demande #load svg{width:clamp(0px,calc(100dvh - 650px),300px)}}
@media (max-height:760px) and (max-width:679px),(max-height:640px){body.demande #load svg{display:none}}
@media (max-height:480px){body.demande #load .sous{display:none}}
@media (max-width:679px){#modeQ .choix{grid-template-columns:1fr;gap:10px}#modeQ button{grid-template-columns:64px 1fr;padding:11px 14px}#modeQ button svg{width:64px;height:64px}#modeQ p{margin-top:10px}}
@media (max-height:480px){#modeQ{margin-bottom:6px;font-size:16px}#modeQ h2{margin-bottom:8px}#modeQ .choix{grid-template-columns:1fr 1fr}#modeQ button{padding:8px 12px;grid-template-columns:48px 1fr}#modeQ button svg{width:48px;height:48px}#modeQ p{margin-top:6px}#modeQ #modeI{margin-top:6px}}
</style>`
    );
    document.body.insertAdjacentHTML(
      'beforeend',
      `<dialog id="modeQ" aria-labelledby="modeT"><h2 id="modeT" tabindex="-1" autofocus>Quelle planète aujourd’hui ?</h2>
<div class="choix"><button data-m="enfants">${ChoixDuMode.AGNEAU}<span><b>Mode enfants</b>Pas de chasse, pas de mort, et moins d’effets à l’écran.</span></button>
<button data-m="nature">${ChoixDuMode.LOUP}<span><b>Mode normal</b>La nature entière : des animaux chassent et meurent, et les orages font des éclairs.</span></button></div>
<p id="modeC">On peut changer quand on veut : Menu, puis Réglages.</p>
<button id="modeI" hidden><span aria-hidden="true">📲</span> Installer sur cet appareil</button><p id="modeG" role="status" hidden></p></dialog>`
    );
    const q = $('modeQ');
    /* on répond, on ne passe pas à côté */
    q.addEventListener('cancel', e => e.preventDefault());
    q.addEventListener('click', e => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      modeEnfants.choisir(b.dataset.m, 1);
      q.close();
      document.body.classList.remove('demande');
      this.repondre();
    });
    /* les touches de la planète attendent la réponse */
    addEventListener('keydown', e => q.open && e.stopImmediatePropagation(), true);
    $('czpNet').insertAdjacentHTML('beforebegin', '<button id="czpEnf">🐣 Mode enfants <span></span></button>');
    $('czpEnf').addEventListener('click', () => modeEnfants.choisir(modeEnfants.on ? 'nature' : 'enfants', 1));
  }

  async commencer() {
    if (await modeEnfants.relire()) return;
    if (/[?&#]mesure\b/.test(location.search + location.hash)) return modeEnfants.choisir('nature');
    modeEnfants.appliquer();
    if ($('modeQ').open) return;
    this.repondu = new Promise(r => (this.repondre = r));
    document.body.classList.add('demande');
    $('modeQ').showModal();
  }
}
const choixDuMode = new ChoixDuMode();
