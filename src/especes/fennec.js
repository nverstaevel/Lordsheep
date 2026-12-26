class Fennec extends Animal {
  tendreLesOreilles() {
    return (
      {
        dort: 'Deux grandes oreilles dépassent du terrier',
        guet: 'Le fennec écoute le sable',
        va: 'Le fennec trotte sur ses pattes fourrées',
        gratte: 'Le fennec creuse',
        ecoute: 'Le fennec a entendu une gerboise',
        chasse: 'Le fennec court après une gerboise',
        souffle: 'Elle lui a échappé. Il fait celui qui s’en moque',
        rentre: 'Le fennec rentre au terrier'
      }[this.st] || 'Un fennec'
    );
  }
}
