#!/usr/bin/env python3
"""Prépare v1.0.html, la version 1.0 prête à être mesurée à côté de la version actuelle.

    git show v1.0:index.html | python3 tools/comparer.py > v1.0.html

La page 1.0 reste telle quelle : on lui ajoute la planète témoin, et le temps d'arriver au-dessus du lieu mesuré.
Elle n'est pas gardée dans le dépôt : le déploiement la refait à partir de l'étiquette v1.0.
"""
import pathlib
import sys

temoin = (pathlib.Path(__file__).resolve().parent.parent / 'src/page/planete-temoin.js').read_text(encoding='utf-8')
page = sys.stdin.buffer.read().decode('utf-8')
repere = '<meta charset="utf-8">\n'
attente = 'setTimeout(fuPart, 1500);'
if page.count(repere) != 1 or page.count(attente) != 1:
    sys.exit('repère introuvable dans la page 1.0')
page = page.replace(attente, 'setTimeout(fuPart, 6000);')
ajout = repere + '<meta name="robots" content="noindex">\n<script>\n' + temoin + '</script>\n'
sys.stdout.buffer.write(page.replace(repere, ajout).encode('utf-8'))
