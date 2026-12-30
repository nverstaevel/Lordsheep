/* ================= v463 : les dessins des boutons =================
   Les images des boutons venaient du téléphone, chacun avait les siennes. Elles sont maintenant dessinées d'un même trait, celui de la planète. */
class DessinsDesBoutons {
  static TRAITS = {
    balade:
      '<circle cx="12" cy="12" r="4.600"/><path d="M6.300 13.500C2.500 16.800 2.600 19 6.500 18.300 11 17.500 18.500 12.500 20.500 8.700M20.900 12.600l-.2-4.200-4 1.300"/>',
    poemes: '<path d="M4 20C6 11 11 4.500 20 3.500 20.500 11 16 16.500 8 16.500"/><path d="M7.500 16.500c2-4 4.500-6.500 8-8.500"/>',
    temps: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
    pause: '<path d="M8.500 6v12M15.500 6v12"/>',
    fort: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9.500a3.600 3.600 0 0 1 0 5M18 6.500a8 8 0 0 1 0 11"/>',
    doux: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9.500a3.600 3.600 0 0 1 0 5"/>',
    muet: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
    grand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    menu: '<path d="M4.500 7h15M4.500 12h15M4.500 17h15"/>',
    photo: '<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13.200" r="3.200"/>'
  };

  static trait(nom) {
    return `<svg class="bd" viewBox="0 0 24 24" aria-hidden="true">${DessinsDesBoutons.TRAITS[nom]}</svg>`;
  }

  /* un bouton ne se redessine que s'il change */
  static poser(id, nom, dit, plus = '') {
    const b = $(id),
      cle = nom + dit + plus;
    if (b._dessin === cle) return;
    b._dessin = cle;
    const point = b.querySelector('.clmP');
    b.innerHTML = DessinsDesBoutons.trait(nom) + (plus ? `<span class="fois">${plus}</span>` : '');
    if (point) b.appendChild(point);
    b.setAttribute('aria-label', dit);
    b.title = dit;
  }

  static brancher() {
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>
.bd{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
body.cozy #czBar{left:max(16px,env(safe-area-inset-left));right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));width:auto;max-width:none;margin:0;padding:0;gap:8px;flex-wrap:nowrap;justify-content:flex-end;align-items:flex-start}
body.cozy #czBar .czb,body.cozy #czPho,body.cozy #czTh{position:relative;place-items:center;flex:none;width:46px;height:46px;min-width:46px;min-height:46px;padding:0;border:0;border-radius:50%;background:#fffaf0eb;color:#2a201a;box-shadow:0 2px 8px #0b1a2e33;text-decoration:none;transition:background .25s,transform .2s}
body.cozy #czBar .czb,body.cozy #czPho{display:grid}@media (max-width:600px){body.cozy #czBar :is(#czPoe,#czFs){display:none}}@media (pointer:coarse) and (max-width:700px) and (orientation:portrait){body.cozy #czBar #czMenu{display:none}}
body.cozy #czPho,body.cozy #czTh{position:fixed;opacity:1}
body.cozy #czTh{display:none}@media (pointer:coarse) and (max-width:700px) and (orientation:portrait){body.cozy #czTh{display:grid}}
#czBar::before{content:"";position:fixed;left:0;right:0;top:0;height:132px;background:linear-gradient(#0b1a2e6b,#0b1a2e2e 55%,#0b1a2e00);pointer-events:none;z-index:-1}
body.cozy #czBar .czb[aria-pressed=true]{background:#ffe7a3;box-shadow:0 2px 8px #0b1a2e33}
body.cozy #czBar .czb[aria-pressed=false]{opacity:1}
body.cozy #czBar :is(#czBal,#czPoe)[aria-pressed=false] .bd{opacity:.45}
body.cozy #czBar .czb:active,body.cozy #czPho:active,body.cozy #czTh:active{transform:scale(.93)}
body.ua #czPho{display:none!important}
@media (hover:hover){body.cozy #czBar .czb:hover,body.cozy #czPho:hover{background:#fff}}
#czSpd .fois{position:absolute;right:-3px;bottom:-3px;min-width:20px;padding:1px 4px;border-radius:9px;background:#2a201a;color:#fffaf0;font:700 12px/16px "Comic Neue",sans-serif;text-align:center}
#czSpd .fois:empty{display:none}
body.cozy #czInfo{flex:1 1 0;width:auto;min-width:0;margin:0;padding:1px 0 0!important;background:none;text-align:left;white-space:normal;font:italic 400 calc(16px * min(var(--czt,1),1.4))/1.3 Fraunces,Georgia,serif;color:#fffdf5;text-shadow:0 1px 2px #0b1a2ecc,0 0 14px #0b1a2e99}
#czInfo b{display:block;font-weight:600;font-size:1.5em;line-height:1.15;letter-spacing:-.005em}
#czInfo i{display:none}
@media (max-width:600px){body.cozy #czBar{padding:0;gap:7px}}
@media (min-width:1800px) and (min-height:900px){body.cozy #czBar{zoom:1.25}}
</style>`
    );
    DessinsDesBoutons.poser('czBal', 'balade', 'Balade : la caméra flâne d’elle-même');
    DessinsDesBoutons.poser('czPoe', 'poemes', 'Poèmes : quelques mots, de temps en temps');
    DessinsDesBoutons.poser('czFs', 'grand', 'Plein écran');
    DessinsDesBoutons.poser('czMenu', 'menu', 'Menu');
    DessinsDesBoutons.poser('czTh', 'menu', 'Menu');
    DessinsDesBoutons.poser('czPho', 'photo', 'Prendre une photo');
  }

  /* le lieu en grand, le moment en dessous */
  static situer(texte) {
    const k = texte.indexOf(' · '),
      e = $('czInfo');
    e.textContent = '';
    if (k < 0) return void (e.textContent = texte);
    const b = document.createElement('b'),
      i = document.createElement('i'),
      s = document.createElement('span');
    b.textContent = texte.slice(0, k);
    i.textContent = ' · ';
    s.textContent = insecable(texte.slice(k + 3));
    e.append(b, i, s);
  }
}
DessinsDesBoutons.brancher();
