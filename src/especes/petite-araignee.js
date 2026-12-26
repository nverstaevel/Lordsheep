class PetiteAraignee extends Animal {
  inclinerSonFil() {
    return {
      monte: 'Une petite araignée grimpe au plus haut brin',
      pointe: 'Sur la pointe des pieds, elle lance son fil',
      vole: 'Elle voyage au bout d’un fil de soie'
    }[this.st];
  }
}
