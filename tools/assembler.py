#!/usr/bin/env python3
"""Assemble src/ en pages autonomes.

    python3 tools/assembler.py              écrit index.html, contemplation.html et infos.html
    python3 tools/assembler.py --verifier   dit seulement si les pages sont à jour

L'ordre des morceaux est dans src/ordre.txt : tout le code partage une seule portée,
un morceau doit donc venir après ceux dont il se sert dès son chargement.
Trois repères sont remplacés par un fichier du dépôt, pour que la page ne demande rien à personne :
{{texte:…}} tel quel, {{html:…}} avec les signes < > & protégés, {{base64:…}} pour une police. {{version}} vient de CHANGELOG.md.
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
TEMOIN = 'page/planete-temoin.js'  # citée par page/tete.html

# Deux retouches à une bibliothèque, faites dans la page et pas dans le fichier d'origine.
# 1. Three.js r128 redécrit la forme de chaque troupe (InstancedMesh) à chaque image, même quand elle n'a pas changé de tampons.
# 2. Il renvoie tous les réglages entre deux matières identiques (src/rendu/matieres-jumelles.js).
RETOUCHES = {
    'bibliotheques/three.min.js': [
        (
            '!0===r.isInstancedMesh&&(_=!0)',
            '!0===r.isInstancedMesh&&(c.jm=n.get(r.instanceMatrix),c.jc=r.instanceColor?n.get(r.instanceColor):null,'
            'c.im===c.jm&&c.ic===c.jc||(_=!0,c.im=c.jm,c.ic=c.jc))',
        ),
        (
            'n.id!==w&&(w=n.id,g=!0)',
            'n.id!==w&&(-1!==w&&f.jumelles&&f.jumelles(f.jumelleDAvant,n)||(g=!0),w=n.id,f.jumelleDAvant=n)',
        ),
    ]
}


def version():
    """La dernière version du journal des changements."""
    return re.search(r'^## (\d[\d.]*) ', (RACINE / 'CHANGELOG.md').read_text(encoding='utf-8'), re.M)[1]


def integrer(texte):
    """Met dans la page les fichiers qu'elle cite, et son numéro de version."""
    texte = texte.replace('{{version}}', version())

    def fichier(m):
        contenu = (RACINE / m[2]).read_bytes()
        if m[1] == 'base64':
            return base64.b64encode(contenu).decode()
        contenu = contenu.decode('utf-8')
        if m[2] in RETOUCHES:
            for avant, apres in RETOUCHES[m[2]]:
                if contenu.count(avant) != 1:
                    sys.exit(f'Une retouche de {m[2]} ne trouve plus sa place')
                contenu = contenu.replace(avant, apres)
        return html.escape(contenu, quote=False) if m[1] == 'html' else contenu

    return re.sub(r'\{\{(texte|html|base64):([\w./-]+)\}\}', fichier, texte)


def assembler():
    """La page : tous les morceaux, bout à bout."""
    morceaux = (SRC / 'ordre.txt').read_text(encoding='utf-8').split()
    presents = {str(f.relative_to(SRC)) for f in SRC.rglob('*') if f.is_file()}
    oublies = presents - set(morceaux) - {'ordre.txt', 'LISEZMOI.md', REDIRECTION, INFOS, TEMOIN}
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
