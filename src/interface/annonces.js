/* ---------- Les annonces : dites à voix haute par le lecteur d'écran, jamais affichées ---------- */
const announce = txt => {
  const l = $('live');
  l.textContent = '';
  setTimeout(() => {
    l.textContent = txt;
  }, 30);
};
