/* ================= v119 : le grand confort =================
   Ouvrir vite, lire sans effort, toucher sans viser. */
renderer.debug.checkShaderErrors = false;
{
  const b = $('czpTxt');
  b.insertAdjacentHTML('beforebegin', '<button id="czpPo" aria-pressed="true">🪶 Poèmes <span id="czpPoV">oui</span></button>');
  $('czpPo').addEventListener('click', () => $('czPoe').click());
}
