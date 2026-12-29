/* Le secours : une part du monde qui trébuche ne doit pas arrêter la planète.
   Elle se repose quelques secondes, puis reprend ; tout le reste continue de vivre et d'être dessiné.
   L'erreur n'est pas cachée pour autant : elle est relancée à part, une fois par endroit, là où les essais la voient. */
class Secours {
  static REPOS = 4000;
  static reposDe = new Map();
  static dites = new Set();

  /** Appelle f ; rend faux si elle se repose ou vient de trébucher. Une clé en toutes lettres désigne un grand ensemble : lui ne se repose pas, il retente à chaque image. */
  static tenter(cle, f, a, b, c) {
    if (Secours.reposDe.size && Secours.reposDe.get(cle) > performance.now()) return false;
    try {
      f(a, b, c);
      return true;
    } catch (e) {
      Secours.noter(cle, e);
      return false;
    }
  }

  static noter(cle, e) {
    if (typeof cle !== 'string') Secours.reposDe.set(cle, performance.now() + Secours.REPOS);
    const m = String((e && e.stack) || e).slice(0, 300);
    if (Secours.dites.has(m) || Secours.dites.size > 20) return;
    Secours.dites.add(m);
    setTimeout(() => {
      throw e;
    });
  }
}
