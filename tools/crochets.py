#!/usr/bin/env python3
"""Une méthode qui porte par mégarde le nom d'un crochet (toucher, signaler...) serait appelée avec les mauvais arguments.
Ce contrôle compare le nombre d'arguments attendus par chaque crochet et par la méthode qui en prend le nom."""
import pathlib, re, sys

ATTENDUS = {'recommencer': 0, 'vivre': 1, 'dessiner': 2, 'raconter': 1, 'signaler': 1, 'toucher': 1, 'encombrer': 3, 'espacer': 1, 'compterVies': 1, 'relire': 1, 'centreDuPays': 0}
fautes = []
for f in (pathlib.Path(__file__).parent.parent / 'src').rglob('*.js'):
    dedans = False
    for n, l in enumerate(f.read_text().split('\n'), 1):
        if l.startswith('class '):
            dedans = 'extends Systeme' in l
        m = dedans and re.match(r'  (\w+)\(([^)]*)\) \{', l)
        if m and m[1] in ATTENDUS and len([a for a in m[2].split(',') if a.strip()]) > ATTENDUS[m[1]]:
            fautes.append(f'{f}:{n} {l.strip()}')
print('\n'.join(fautes) or 'crochets : rien à dire')
sys.exit(bool(fautes))
