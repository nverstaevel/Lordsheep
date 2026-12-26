# Les tests

```
cd tests && npm install
node lancer.js                     # tous les essais, une dizaine de minutes
node lancer.js lumiere manchots    # seulement ceux-là
```

- `essais/` : chaque fichier ouvre la page dans un vrai navigateur, fait vivre la planète, et regarde si quelque chose casse.
- `methodes.js` : vérifie que chaque méthode appelée existe (quelques secondes, à lancer d’abord).
- `temoin.js` : le filet du remaniement. Même hasard, même horloge : deux versions doivent donner **exactement** le même monde, objet par objet.
  `node acces.js ../index.html AVANT/contemplation.html`, puis `node temoin.js AVANT 4`, et de même après le changement.
- `acces.js` et `porte.js` : la page livrée ne montre rien de son intérieur ; on y ouvre une porte pour les tests.
- `anciens-noms.json` : les essais emploient encore les abréviations d'avant le remaniement (`trees`, `KN`…), traduites au passage.
