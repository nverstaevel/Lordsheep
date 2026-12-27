/* ---------- Le cours du temps : démarrer, suspendre, accélérer ---------- */
function play() {
  audioInit();
  setTimeout(applySnd, 50);

  commence = true;
  enPause = false;
  reglerLaVitessepgSim(speed || 1);
}

function reglerLaVitessepgSim(s) {
  if (!commence) return;
  enPause = s === 0;
  if (s) speed = s;
}
