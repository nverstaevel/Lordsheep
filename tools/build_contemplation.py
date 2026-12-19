#!/usr/bin/env python3
"""Génère contemplation.html à partir de index.html.

Les deux pages partagent tout le code : contemplation.html n'en diffère que par
l'attribut data-page="cozy" (qui ouvre directement le mode Contemplation, avec
son accueil, sa pause et son carnet) et par son titre.
À relancer après chaque modification de index.html :  python3 tools/build_contemplation.py
"""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.html').read_text(encoding='utf-8')

def sub(old, new, text, regex=False):
    out, n = (re.subn(old, lambda m: new, text, count=1) if regex else (text.replace(old, new, 1), text.count(old)))
    if n < 1:
        sys.exit(f'Introuvable dans index.html : {old[:60]}')
    return out

desc = ("Contemplation : une petite planète en 3D qui vit sa vie, sans but ni score. Jours et nuits, saisons, "
        "cycle de l'eau, aurores et étoiles filantes ; renards, ours, cerfs, baleines, dauphins, canards, "
        "chouettes, abeilles et papillons ; musique générative et poèmes. Un carnet du naturaliste garde "
        "trace de chaque rencontre.")
out = sub('<html lang="fr">', '<html lang="fr" data-page="cozy">', src)
out = sub('<title>Lordsheep</title>', '<title>Contemplation · Lordsheep</title>', out)
out = sub(r'<meta name="claude:search" content="[^"]*">', f'<meta name="claude:search" content="{desc}">\n<meta name="description" content="{desc}">', out, regex=True)
out = sub('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Fichier généré depuis index.html par tools/build_contemplation.py : ne pas le modifier à la main. -->\n', out)
(root / 'contemplation.html').write_text(out, encoding='utf-8')
print('contemplation.html généré')
