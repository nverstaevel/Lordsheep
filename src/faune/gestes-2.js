/* ================= v193 : les gestes =================
   Rien ne doit gêner le doigt ni cacher le paysage : les boutons d'à côté deviennent de petits ronds, et seule la croix ferme la bulle de suivi. */
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>body.cozy #side{pointer-events:none}body.cozy #side>#insp{pointer-events:auto}
#czFol{pointer-events:none;padding:4px 4px 4px 16px;gap:4px;min-height:38px}#czFol b{pointer-events:auto;min-width:44px;min-height:38px;display:grid;place-items:center;cursor:pointer}
#czVieB,#hisB,#czDrop,#amB{width:46px;height:46px;min-height:46px;padding:0;border-radius:50%;display:grid;place-items:center;font:20px/1 system-ui,sans-serif;overflow:hidden}
#czVieB{margin-left:-28px}#czVieB[hidden]+#hisB,#hisB{margin-left:28px}#czDrop{background:#fffdf6e6}</style>`
);
/* un rond, son image, et son nom pour qui écoute l'écran */
function geRond(b, ic, nom) {
  if (b._ge === ic + nom) return;
  b._ge = ic + nom;
  b.textContent = ic;
  b.setAttribute('aria-label', nom);
  b.title = nom;
}
geRond($('czDrop'), '💧', 'Suivre cette goutte');
