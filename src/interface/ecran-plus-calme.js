/* ================= v217 : un écran plus calme =================
   Plus de bandeau : l'heure et le lieu sont posés sur le ciel, les boutons sont légers. Au bout de quelques secondes sans toucher, tout s'efface, et il ne reste que la planète. Un doigt posé, et tout revient. */
document.head.insertAdjacentHTML(
  'beforeend',
  `<style>
body.cozy #czBar{background:none;border-color:transparent;box-shadow:none;pointer-events:none}body.cozy #czBar .czb,body.cozy #czPho,body.cozy #czTh{pointer-events:auto;background:#fffaf0d0;border:0;box-shadow:0 2px 0 #2a2a3540}
body.cozy #czBar .czb[aria-pressed=true]{background:#ffe9a8;box-shadow:0 0 0 2px #2a2a35}
body.cozy #czInfo{color:#fffdf5;font:italic 600 calc(17px * min(var(--czt,1),1.4))/1.25 Fraunces,Georgia,serif;text-shadow:0 1px 3px #000e,0 0 10px #000b}
body.cozy #czCmp.nord{opacity:.55}@media (max-width:600px){body.cozy #czInfo{background:radial-gradient(closest-side,#0b1a2e70 30%,#0b1a2e00);margin:-6px 0;padding:6px 8px 6px 4px!important}}
body.cozy.czquiet :is(#czBar,#czCmp,#czCmp.nord,#czPho,#czTh,#czFol,#czVieB,#hisB,#amB,#ech.on):not(:focus-within):not(:focus-visible){opacity:0;pointer-events:none}body.cozy.czquiet :is(#czBar,#ech.on):not(:focus-within) button{pointer-events:none}
:is(#czFol,#czVieB,#hisB,#amB,#czPho,#czTh){transition:opacity .9s}
@media (max-width:600px){body.cozy #czBar{left:0;right:0;width:auto;max-width:none;margin:0;padding:0 14px;flex-wrap:nowrap;justify-content:flex-end;gap:6px}body.cozy #czInfo{flex:1 1 0;width:auto;min-width:0;text-align:left;white-space:normal;text-wrap:balance;padding:0}}
@media (prefers-reduced-motion:reduce){:is(#czFol,#czVieB,#hisB,#amB,#czPho,#czTh){transition:none}}</style>`
);
/* au clavier, l'écran se réveille aussi */
for (const n of ['keydown', 'focusin'])
  addEventListener(n, () => {
    if (document.body.classList.contains('czquiet')) dispatchEvent(new Event('pointermove'));
  });
