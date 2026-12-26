/** Ce dont on tient la chronique : on compte ce qui arrive, on le signale au monde, et le carnet le retient. */
class Chronique {
  noter(quoi, lieu) {
    this.st[quoi] = (this.st[quoi] || 0) + 1;
    contemplation.evenement(quoi, lieu);
    Carnet.remarquer(quoi, lieu);
  }
}
