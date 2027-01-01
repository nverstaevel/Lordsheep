/* ================= v468 : les dessins du menu =================
   Les lignes du menu commençaient par une petite image du téléphone, différente sur chaque appareil. Elles sont maintenant dessinées
   du même trait que les boutons. On garde l'image dans le texte d'origine : c'est elle qui dit quel dessin poser. */
class DessinsDuMenu {
  static TRAITS = {
    '🌍': '<circle cx="12" cy="12" r="8.500"/><path d="M4.500 9c3 .8 4-1 6.500-.5s1 3.500 3.500 4-.5 4.500-1.500 7.500M14.500 4c-.5 2 1.500 3 5 3.500"/>',
    '📖': '<path d="M12 6.500C9.500 5 6.500 4.800 3.500 5.300v13c3-.5 6-.3 8.500 1.200 2.500-1.500 5.500-1.700 8.500-1.200v-13c-3-.5-6-.3-8.500 1.200zM12 6.500v13"/>',
    '🎚': '<path d="M4 8h8M16.500 8H20M4 16h3.500M12 16h8"/><circle cx="14.200" cy="8" r="2.200"/><circle cx="9.700" cy="16" r="2.200"/>',
    '🎬': '<path d="M4 10h16v9H4zM4 10l1-4.500 15-1 .3 3.500zM9 5.300l2 4.500M14.500 4.900l2 4.500"/>',
    '🎞': '<path d="M4 5h16v14H4zM8 5v14M16 5v14M4 9.700h4M4 14.300h4M16 9.700h4M16 14.300h4"/>',
    '🧳': '<path d="M4 8.500h16V19H4zM9 8.500V5h6v3.500M8 8.500V19M16 8.500V19"/>',
    '💞': '<path d="M12 19.500C6 15.500 3.500 12.500 3.500 9.300 3.500 5.300 9 4 12 8c3-4 8.500-2.700 8.500 1.300 0 3.200-2.500 6.200-8.500 10.200z"/>',
    '📷': DessinsDesBoutons.TRAITS.photo,
    '📌': '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.300"/>',
    '🌙': '<path d="M19.500 14.500A8.200 8.200 0 0 1 9.500 4.500a8.200 8.200 0 1 0 10 10z"/>',
    '🌆': '<path d="M3 16.500h18M6 20h12M7 16.500a5 5 0 0 1 10 0M12 8V5M5.500 10.500l-1.700-1.700M18.500 10.500l1.700-1.700"/>',
    '✨': '<path d="M11 4c.8 4.700 2.300 6.200 7 7-4.700.8-6.200 2.300-7 7-.8-4.700-2.300-6.200-7-7 4.700-.8 6.200-2.300 7-7zM18.500 16v4M16.500 18h4"/>',
    '🐣': '<path d="M5 13l2.300 1.800L9.700 13l2.300 1.800 2.300-1.800 2.400 1.800L19 13c0 4.500-3 7-7 7s-7-2.500-7-7zM6.800 11.500C7 7.500 9 4.500 12 4.500s5 3 5.200 7M10 9.500v.1M14 9.500v.1"/>',
    '🔎': '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>',
    '🌱': '<path d="M12 20v-8M12 12c0-4-2.500-6.500-7.500-6.500C4.500 10 7.500 12 12 12zM12 14.500c0-3.500 2.500-5.500 7.500-5.500 0 4-3 5.500-7.500 5.500z"/>',
    '💧': '<path d="M12 3.500c3.500 4.500 6 7.500 6 10.700a6 6 0 0 1-12 0c0-3.200 2.500-6.200 6-10.700zM9 14.500c.2 1.500 1.200 2.500 2.700 2.800"/>',
    '🌡': '<path d="M9.500 13.500V6a2.500 2.500 0 0 1 5 0v7.500a4.200 4.200 0 1 1-5 0zM12 9v7.500"/>',
    '🧭': '<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    '⛰': '<path d="M3 19l6.500-12 4 7 2-3L21 19zM7.700 10.500l1.800 1.700 1.900-1.500"/>',
    '♾': '<path d="M12 12c-2-3-3.500-4-5.300-4a4 4 0 0 0 0 8c1.800 0 3.300-1 5.300-4s3.500-4 5.300-4a4 4 0 0 1 0 8c-1.800 0-3.300-1-5.300-4z"/>',
    '🔄': '<path d="M5 10.500A7.500 7.500 0 0 1 18.500 8M19 13.500A7.500 7.500 0 0 1 5.500 16M18.800 4v4.200h-4.200M5.200 20v-4.200h4.200"/>',
    '🧵': '<circle cx="5.500" cy="17.500" r="2"/><circle cx="18.500" cy="6.500" r="2"/><path d="M7.500 17.300C14 17 9 7.500 16.500 6.700"/>',
    '🍃': DessinsDesBoutons.TRAITS.poemes,
    '🪶': '<path d="M5 20L15 9M19.500 4c-6 0-11 4-11 9.500 0 1 0 2 .5 2.500 6 0 10.500-5.500 10.500-12zM9 16h4.500M11.500 12.800h5"/>',
    '☀': '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.700 5.700l1.400 1.400M16.900 16.900l1.400 1.400M5.700 18.300l1.400-1.400M16.900 7.100l1.400-1.400"/>',
    '💬': '<path d="M4 5.500h16V16h-9l-4 3.500V16H4z"/>',
    '🔤': '<path d="M3.500 18.500L8.500 6l5 12.500M5.200 14.500h6.600M20 12.500v6"/><circle cx="17.500" cy="15.500" r="2.700"/>',
    '👓': '<circle cx="7" cy="14" r="3.500"/><circle cx="17" cy="14" r="3.500"/><path d="M10.500 13.500c1-.8 2-.8 3 0M3.500 13L5.500 7M20.500 13l-2-6"/>',
    '🧘': '<circle cx="12" cy="5.800" r="2.300"/><path d="M12 9.500v5M12 10.500c-2.500.5-4 2.500-5.500 5M12 10.500c2.500.5 4 2.500 5.500 5M4.500 19c4 0 5-1.500 7.500-4 2.500 2.500 3.500 4 7.500 4z"/>',
    '🔋': '<path d="M3.500 8H18v8.500H3.500zM20.500 10.700v3M7 11v2.500M10.500 11v2.500"/>',
    '📏': '<path d="M4 16a8 8 0 0 1 16 0M12 16l3.500-5M4 19h16"/>',
    '🎼': '<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.700" cy="17.500" r="2.300"/><circle cx="16.700" cy="15.500" r="2.300"/>',
    '🎵': '<path d="M10.500 17.500v-13c1 3 6 3 6 7.500"/><circle cx="8" cy="17.500" r="2.500"/>',
    '🎻': '<path d="M5 20V9M5 9c0-4 4-5.500 6.500-3s4 2 7.500 1.500V20zM8.500 20V8M12 20V9M15.500 20v-8"/>',
    '🐾': '<path d="M12 12.500c2.500 0 5 2.500 5 5 0 2-1.700 2.300-5 2.300s-5-.3-5-2.300c0-2.500 2.500-5 5-5z"/><ellipse cx="9.300" cy="7" rx="1.500" ry="2.200"/><ellipse cx="14.700" cy="7" rx="1.500" ry="2.200"/><ellipse cx="5.300" cy="11.300" rx="1.300" ry="1.900"/><ellipse cx="18.700" cy="11.300" rx="1.300" ry="1.900"/>',
    '💡': '<path d="M9.500 17c0-2.500-3-3.500-3-7.200a5.500 5.500 0 0 1 11 0c0 3.700-3 4.700-3 7.200zM10 20h4"/>',
    '⛶': DessinsDesBoutons.TRAITS.grand,
    '📲': '<path d="M7 3.500h10v17H7zM12 7v7M9.300 11.500L12 14.200l2.700-2.700M10.800 17.500h2.400"/>',
    '↺': '<path d="M5 4.500v4.700h4.700M5.300 9A8 8 0 1 1 4 13"/>',
    '🎨': '<path d="M4 20c3 .3 5-.5 5-3a2.300 2.300 0 0 0-4-1.500C4 17 5 18.500 4 20zM8.500 14.500L18 4.500c1.500-1 3 .5 2 2L10.700 16.200"/>',
    '📜': '<path d="M7 4.500h11.500V17M7 4.500A2 2 0 0 0 5 6.500V8h3.500M8.500 6.500V18a2 2 0 0 0 2 2H19a2 2 0 0 0 2-2v-1h-9v1a1.700 1.700 0 0 1-3.500 0M11.500 9h4M11.500 12.500h4"/>',
    '📔': '<path d="M6 4h12.500v16H6zM9 4v16M4.500 8H7M4.500 12H7M4.500 16H7M12 8.500h3.500"/>',
    '🗓': '<path d="M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7M8 14h.1M12 14h.1M16 14h.1M8 17h.1M12 17h.1"/>',
    '🖼': '<path d="M4 5h16v14H4zM4 16l4.500-5 4 4 2.500-2.500L20 17"/><circle cx="15.500" cy="9" r="1.300"/>',
    '🍂': '<path d="M12 20.500V11M12 16c-5 0-7-3-6.500-9C8 7 9 8 9.500 9 10 6.500 11 5 12 3.500 13 5 14 6.500 14.500 9 15 8 16 7 18.500 7c.5 6-1.500 9-6.500 9z"/>',
    '❄': '<path d="M12 3.500v17M4.600 7.700l14.800 8.600M19.400 7.700L4.600 16.300M9.800 4.800L12 7l2.200-2.200M9.800 19.200L12 17l2.200 2.200"/>'
  };

  /* « 🌙 S'endormir » : le premier mot de la ligne est l'image, on pose le dessin à sa place */
  static habiller(ligne) {
    const texte = [...ligne.childNodes].find(n => n.nodeType === 3 && n.data.trim());
    if (!texte) return;
    const m = /^\s*(\p{Extended_Pictographic}|⛶|↺)[\u{1F3FB}-\u{1F3FF}\uFE0F]*\s*/u.exec(texte.data),
      trait = m && DessinsDuMenu.TRAITS[m[1] === '🌞' ? '☀' : m[1]];
    if (!trait) return;
    const avant = ligne.querySelector(':scope>.md');
    if (avant) avant.remove();
    texte.data = texte.data.slice(m[0].length);
    texte.before(document.createRange().createContextualFragment(`<svg class="md" viewBox="0 0 24 24" aria-hidden="true">${trait}</svg>`));
  }

  static brancher() {
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>
.md{flex:none;width:22px;height:22px;margin-right:3px;fill:none;stroke:#7a5634;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#czPanel .czlist :is(button,summary,.czrg):not(#czpRes,#thO button){justify-content:flex-start;align-items:center;gap:8px}
#czPanel .czlist :is(button:not(#czpRes),.czrg)>:is(span,select,input){margin-left:auto}
#czPanel .czlist button>span{flex-shrink:1000}
#czPanel #czpDo{padding:11px 16px;font-size:inherit}
#czPanel summary::after{margin-left:auto}
#thO button{display:flex;gap:4px}#thO .md{width:19px;height:19px;margin:0}
</style>`
    );
    const lignes = () => $('czPanel').querySelectorAll('button,summary,label.czrg');
    lignes().forEach(DessinsDuMenu.habiller);
    /* une ligne qui change de texte, comme les scènes de la saison, retrouve son dessin */
    new MutationObserver(L => {
      const S = new Set(L.map(m => (m.target.nodeType === 3 ? m.target.parentElement : m.target)?.closest('button,summary,label.czrg')));
      if (S.has(undefined) || S.has(null)) lignes().forEach(DessinsDuMenu.habiller);
      else S.forEach(DessinsDuMenu.habiller);
    }).observe($('czPanel'), { childList: true, characterData: true, subtree: true });
  }
}
DessinsDuMenu.brancher();
