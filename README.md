# NTOOL

App web installable (PWA) pour techniciens lumière : Power, DMX, Rigg, Cotation, Réseau, outils (Couleurs Astera, Smoke, Univers, IP, chute de tension, faisceau, loi d'Ohm).

**Installer sur un téléphone :** ouvrir le site GitHub Pages du dépôt, puis « Ajouter à l'écran d'accueil ». L'app marche hors ligne et se met à jour toute seule.

## Pour modifier l'app

- Source : `src/web.html` (et sa copie maquette `src/maquette.dc.html`).
- `python3 tools/build.py` fabrique `index.html` (la version en ligne) et met à jour le cache.
- `node tools/check.js` vérifie que tout se charge sans erreur.
- Consignes détaillées (règles sur les données, Nouveautés, publication) : voir `CLAUDE.md`.
