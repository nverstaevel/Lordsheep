#!/usr/bin/env python3
"""Assemble src/ en pages autonomes.

    python3 tools/assembler.py              écrit jeu.html, index.html et contemplation.html
    python3 tools/assembler.py --verifier   dit seulement si les pages sont à jour

L'ordre des morceaux est dans src/ordre.txt : tout le code partage une seule portée,
un morceau doit donc venir après ceux dont il se sert dès son chargement.
"""
import pathlib
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
SRC = RACINE / 'src'


def assembler_jeu():
    """La page du jeu : tous les morceaux, bout à bout."""
    morceaux = (SRC / 'ordre.txt').read_text(encoding='utf-8').split()
    oublies = {str(f.relative_to(SRC)) for f in SRC.rglob('*') if f.is_file()} - set(morceaux) - {'ordre.txt', 'LISEZMOI.md'}
    if oublies:
        sys.exit('Absents de src/ordre.txt : ' + ', '.join(sorted(oublies)))
    if len(set(morceaux)) != len(morceaux):
        sys.exit('Un morceau est cité deux fois dans src/ordre.txt')
    return ''.join((SRC / m).read_text(encoding='utf-8') for m in morceaux)[:-1]


def main():
    from build_contemplation import page_contemplation, REDIRECTION
    jeu = assembler_jeu()
    pages = {'jeu.html': jeu, 'index.html': page_contemplation(jeu), 'contemplation.html': REDIRECTION}
    if '--verifier' in sys.argv:
        vieux = [n for n, t in pages.items() if (RACINE / n).read_text(encoding='utf-8') != t]
        sys.exit('À réassembler : ' + ', '.join(vieux) if vieux else 0)
    for nom, texte in pages.items():
        (RACINE / nom).write_text(texte, encoding='utf-8')
    print(f'{len(pages)} pages assemblées')


if __name__ == '__main__':
    main()
