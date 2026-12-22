#!/usr/bin/env python3
"""Génère index.html (Contemplation, la page principale) à partir de jeu.html.

Les deux pages partagent tout le code : index.html n'en diffère que par
l'attribut data-page="cozy" (qui ouvre directement le mode Contemplation, avec
son écran de chargement, sa pause et son carnet) et par son titre.
contemplation.html, l'ancienne adresse, y renvoie.
À relancer après chaque modification de jeu.html :  python3 tools/build_contemplation.py
"""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'jeu.html').read_text(encoding='utf-8')

def sub(old, new, text, regex=False):
    out, n = (re.subn(old, lambda m: new, text, count=1) if regex else (text.replace(old, new, 1), text.count(old)))
    if n < 1:
        sys.exit(f'Introuvable dans jeu.html : {old[:60]}')
    return out

desc = ("Contemplation : une petite planète en 3D qui vit sa vie, sans but ni score. Jours et nuits, saisons, "
        "cycle de l'eau, aurores et étoiles filantes ; renards, ours, cerfs, baleines, dauphins, canards, "
        "chouettes, abeilles et papillons ; musique générative et poèmes. Un carnet du naturaliste garde "
        "trace de chaque rencontre.")
out = sub('<html lang="fr">', '<html lang="fr" data-page="cozy">', src)
out = sub('<title>Lordsheep</title>', '<title>Contemplation · Lordsheep</title>', out)
out = sub(r'<meta name="claude:search" content="[^"]*">', f'<meta name="claude:search" content="{desc}">\n<meta name="description" content="{desc}">', out, regex=True)
out = sub('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Fichier généré depuis jeu.html par tools/build_contemplation.py : ne pas le modifier à la main. -->\n', out)
(root / 'index.html').write_text(out, encoding='utf-8')
(root / 'contemplation.html').write_text('''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Contemplation · Lordsheep</title>
<link rel="canonical" href="index.html">
<script>location.replace('index.html' + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=index.html"></noscript>
</head>
<body><p>La page a déménagé : <a href="index.html">Contemplation</a>.</p></body>
</html>
''', encoding='utf-8')
print('index.html et contemplation.html générés')
