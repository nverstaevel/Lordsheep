/* ================= v444 : la question du départ =================
   À la première visite, un seul message : avec ou sans la chasse et la mort. On répond pendant que la planète se prépare.
   La réponse est gardée dans l'appareil et se change dans les réglages. Sans réponse, la planète reste douce. */
class ChoixDuMode {
  constructor() {
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>
#modeQ{border:0;border-radius:24px;width:min(460px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;padding:24px 20px;background:#fffdf6;color:#2a2a35;text-align:center;font:18px/1.45 "Comic Neue",sans-serif;box-shadow:0 18px 50px #0007}
#modeQ::backdrop{background:#0b1a2e99}
#modeQ h2{margin:0 0 16px;font-size:28px;line-height:1.15;color:#2b4a6f}
#modeQ button{display:block;width:100%;margin:0 0 12px;padding:16px;border:2px solid #b9c9d8;border-radius:18px;background:#f6f9fc;color:inherit;font:inherit;text-align:left;cursor:pointer}
#modeQ button:first-of-type{background:#e4f4dc;border-color:#7fb06a}
#modeQ button:focus-visible{outline:3px solid #2b4a6f;outline-offset:2px}
#modeQ b{display:block;font-size:22px;margin-bottom:2px}
#modeQ p{margin:4px 0 0;font-size:16px;color:#43525f}
@media (max-height:480px){#modeQ{padding:14px;font-size:16px}#modeQ h2{font-size:22px;margin-bottom:8px}#modeQ button{padding:9px 14px;margin-bottom:8px}#modeQ b{font-size:18px}}
</style>`
    );
    document.body.insertAdjacentHTML(
      'beforeend',
      `<dialog id="modeQ" aria-labelledby="modeT"><h2 id="modeT">Quelle planète aujourd’hui ?</h2>
<button data-m="enfants"><b>🐣 Mode enfants</b>Pas de chasse, pas de mort, et moins d’effets à l’écran.</button>
<button data-m="nature"><b>🌍 Mode normal</b>La nature entière : des animaux chassent et meurent, et les orages font des éclairs.</button>
<p>On peut changer quand on veut : Menu, puis Réglages.</p></dialog>`
    );
    const q = $('modeQ');
    /* on répond, on ne passe pas à côté */
    q.addEventListener('cancel', e => e.preventDefault());
    q.addEventListener('click', e => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      modeEnfants.choisir(b.dataset.m, 1);
      q.close();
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
    if (!$('modeQ').open) $('modeQ').showModal();
  }
}
const choixDuMode = new ChoixDuMode();
