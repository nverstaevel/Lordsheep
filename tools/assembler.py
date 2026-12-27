#!/usr/bin/env python3
"""Assemble src/ en pages autonomes.

    python3 tools/assembler.py              écrit index.html, contemplation.html et infos.html
    python3 tools/assembler.py --verifier   dit seulement si les pages sont à jour

L'ordre des morceaux est dans src/ordre.txt : tout le code partage une seule portée,
un morceau doit donc venir après ceux dont il se sert dès son chargement.
Trois repères sont remplacés par un fichier du dépôt, pour que la page ne demande rien à personne :
{{texte:…}} tel quel, {{html:…}} avec les signes < > & protégés, {{base64:…}} pour une police.
contemplation.html est l'ancienne adresse de la page : elle renvoie vers index.html.
"""
import base64
import html
import pathlib
import re
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
SRC = RACINE / 'src'
REDIRECTION = 'page/redirection.html'
INFOS = 'page/infos.html'


def integrer(texte):
    """Met dans la page les fichiers qu'elle cite."""

    def fichier(m):
        contenu = (RACINE / m[2]).read_bytes()
        if m[1] == 'base64':
            return base64.b64encode(contenu).decode()
        return html.escape(contenu.decode('utf-8'), quote=False) if m[1] == 'html' else contenu.decode('utf-8')

    return re.sub(r'\{\{(texte|html|base64):([\w./-]+)\}\}', fichier, texte)


def assembler():
    """La page : tous les morceaux, bout à bout."""
    morceaux = (SRC / 'ordre.txt').read_text(encoding='utf-8').split()
    presents = {str(f.relative_to(SRC)) for f in SRC.rglob('*') if f.is_file()}
    oublies = presents - set(morceaux) - {'ordre.txt', 'LISEZMOI.md', REDIRECTION, INFOS}
    if oublies:
        sys.exit('Absents de src/ordre.txt : ' + ', '.join(sorted(oublies)))
    if len(set(morceaux)) != len(morceaux):
        sys.exit('Un morceau est cité deux fois dans src/ordre.txt')
    return integrer(''.join((SRC / m).read_text(encoding='utf-8') for m in morceaux))[:-1]


def main():
    pages = {
        'index.html': assembler(),
        'contemplation.html': (SRC / REDIRECTION).read_text(encoding='utf-8'),
        'infos.html': integrer((SRC / INFOS).read_text(encoding='utf-8')),
    }
    if '--verifier' in sys.argv:
        vieux = [n for n, t in pages.items() if (RACINE / n).read_text(encoding='utf-8') != t]
        sys.exit('À réassembler : ' + ', '.join(vieux) if vieux else 0)
    for nom, texte in pages.items():
        (RACINE / nom).write_text(texte, encoding='utf-8')
    print(f'{len(pages)} pages assemblées')


if __name__ == '__main__':
    main()
