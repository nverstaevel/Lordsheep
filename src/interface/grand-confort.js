/* ================= v119 : le grand confort =================
   Ouvrir vite, lire sans effort, toucher sans viser. */
renderer.debug.checkShaderErrors = false; /* demander au pilote son verdict, programme par programme, bloquait toute l'ouverture */
/* tous les programmes d'un coup : le pilote les prépare pendant que la planète se construit */
function cfPrepare() { if (LOAD.chaud || LOAD.pre) return; LOAD.pre = 1; try { renderer.compile(scene, cam); } catch (e) {} }
{ const b = $('czpTxt'); b.insertAdjacentHTML('beforebegin', '<button id="czpPo" aria-pressed="true">🪶 Poèmes <span id="czpPoV">oui</span></button>'); $('czpPo').addEventListener('click', () => $('czPoe').click()); }
