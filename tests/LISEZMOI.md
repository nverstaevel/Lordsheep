# Les tests

```
cd tests && npm install
node methodes.js                   # quelques secondes : chaque méthode appelée existe
node lancer.js                     # l'essentiel, une minute : après chaque changement
node lancer.js --tout              # tous les essais, une dizaine de minutes : avant de livrer
node lancer.js lumiere manchots    # seulement ceux-là
```

- `essais/essentiel.js` : une seule page ouverte, une question par épreuve, une réponse par oui ou non. C'est là qu'on ajoute une épreuve quand on ajoute une part du monde.
- `essais/` : chaque fichier ouvre la page dans un vrai navigateur, fait vivre la planète, et regarde si quelque chose casse.
- `essais/sans-acceleration.js` : la vitesse du jeu dans un navigateur qui n'accélère pas JavaScript, comme Chrome quand on y coupe l'optimisation.
- `methodes.js` : vérifie que chaque méthode appelée existe (quelques secondes, à lancer d’abord).
- `temoin.js` : le filet du remaniement. Même hasard, même horloge : deux versions doivent donner **exactement** le même monde, objet par objet.
  `node acces.js ../index.html AVANT/contemplation.html`, puis `node temoin.js AVANT 4`, et de même après le changement.
- `acces.js` et `porte.js` : la page livrée ne montre rien de son intérieur ; on y ouvre une porte pour les tests.
- `anciens-noms.json` : les essais emploient encore les abréviations d'avant le remaniement (`trees`, `KN`…), traduites au passage.
