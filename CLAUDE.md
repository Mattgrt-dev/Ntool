# NTOOL — consignes pour Claude

NTOOL est une app web installable (PWA) pour techniciens lumière (spectacle), utilisée sur téléphone par Matt et ses collègues.
Elle est en ligne via GitHub Pages depuis ce dépôt (Mattgrt-dev/Ntool, branche `main`, fichier `index.html`).
**Ce lien doit toujours fonctionner** : ne jamais renommer `index.html`, `sw.js`, `manifest.webmanifest` ni les icônes, ne pas changer de branche de publication.

Langue : l'utilisateur écrit en français, on répond en français. Textes de l'app en français.

## Règles permanentes (données)

- **Valeurs constructeur prioritaires.** Si une info manque ou est contradictoire, **demander à l'utilisateur** plutôt que deviner.
- **cos φ 0,85 par défaut** (`PF_DEFAULT`) quand le constructeur ne le donne pas (`pf: PF_DEFAULT, pfKnown: false`).
  Si le constructeur le donne : `pf: 0.99, pfKnown: true`.
- **Petit pictogramme pour toute donnée non constructeur** (revendeur, calcul) : champ `ext: '…'` sur la fiche, ou 3ᵉ élément `true` dans `LS`.
- Fiche incomplète (noms de modes inconnus, valeurs à confirmer) : `check: true`. Fiche inutilisable : `missing: true`.
- Puissance en VA au lieu de W : `va: true`.
- Les PDF envoyés par l'utilisateur (DMX charts, manuels) sont la source de référence ; prendre les modes **avec leurs noms et nombres de canaux exacts**, et seulement les pages qu'il indique.

## Règle permanente (mode PC / mode téléphone)

NTOOL a deux modes d'affichage (icône PC / MOBILE en haut à droite de l'accueil, confirmation par popup ; localStorage `ntool-mode-v1`, état `uiMode`).
**Quand on crée ou modifie un outil et que la demande ne précise pas le mode : demander à l'utilisateur si c'est pour le mode PC, le mode téléphone, ou les deux**, avant de faire.
- Dans le gabarit : `{{isPc}}` / `{{isMob}}` (ex. `<sc-if value="{{isPc}}">…</sc-if>`) pour réserver une tuile, un bouton ou un écran à un seul mode.
- Mise en page PC : classe `pc` sur `<body>` (CSS en tête de `src/web.html`), `appS`, `homeS`, `tilesS` dans `renderVals`.

## Règle permanente (publication)

**`NTOOL_LOG`** (écran « Nouveautés » de l'accueil) = **récap global des ajouts et changements majeurs**, pas chaque petite modif.
Bloc par date (format `'JJ/MM/AAAA'`, en créer un en tête de liste si besoin) : `{ t: 'Bibliothèque' | 'Outils' | 'Réseau' | …, d: 'phrase courte' }`.
Une petite retouche d'un outil déjà listé ce jour-là → compléter l'entrée existante plutôt qu'en ajouter une.
Rester très synthétique : 4 à 6 entrées max par jour, titres courts (ajout d'outil, modif d'interface, ajout à la bibliothèque…), description d'une ligne (affichée seulement quand on touche le titre). Pas de détail de retouches.

## Règle permanente (récap à l'utilisateur)

À la fin de chaque mise en ligne, **toujours donner dans le récap l'heure de mise à jour** telle qu'elle apparaît dans l'app (valeur `NTOOL_BUILD` écrite par `tools/build.py`, ex. « Mise à jour : 24/12/2026 à 06h56 »).

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/web.html` | **Source de l'app** (un seul fichier : HTML + JS + données). C'est ici qu'on modifie. |
| `src/maquette.dc.html` | Même app au format « canvas » de claude.ai (maquette `Ntool — maquette`). Garder synchronisé : chaque modif de `src/web.html` doit être appliquée aussi ici (mêmes remplacements de texte ; les commentaires HTML n'existent que dans ce fichier). |
| `index.html` | **Généré** par `tools/build.py` à partir de `src/web.html` (+ `tools/pwa_head.html` + enregistrement du service worker). Ne pas modifier à la main. |
| `sw.js` | Service worker (hors ligne + mise à jour). `tools/build.py` change la version du cache à chaque build pour que les téléphones récupèrent la nouvelle version. |
| `tools/build.py` | Date de build (`NTOOL_BUILD`, heure de Paris) + génère `index.html` + version du cache. |
| `tools/check.js` | Test automatique (Playwright) : chargement sans erreur, cohérence de la bibliothèque, tuiles de l'accueil. |

## Où sont les données dans `src/web.html`

- `var FX = { id: { brand, src: 'led'|'laser'|'dis'|'trad'|'eff', range, ip, name, p (W), pf, pfKnown, kg, modes: [['nom', canaux], …], …flags } }` — bibliothèque projecteurs.
- `var FX_ORDER = [...]` — ordre d'affichage ; **tout id de FX doit y être**.
- `var LS = { id: [W ou null, 'libellé source', externe?] }` — source lumineuse.
- Tableaux de modes partagés : `ASTERA_PX`, `ASTERA_HYP`, `ASTERA_HEL`, `ASTERA_QUIK`, `ASTERA_1PX`.
- `var ASTERA_COLORS` — outil Couleurs Astera. `var SMOKE` — outil Smoke (charts DMX machines à fumée). L'outil « Base de données des projecteurs » (écran `bdd`) lit directement `FX` + `LS` : rien à faire quand on ajoute un projecteur.
- `var NTOOL_LOG` — Nouveautés. `var NTOOL_BUILD` — date de mise à jour (écrite par le build).
- Réseau : `NET_CAT`, `SW_CAT`, `MA_VER`, `ROLE_COL`, `NET_PROTOS`…
- Récap électrique (écran `elr`, Autre › Électricité) : données dans localStorage `ntool-elec-v1` (`elLoad`, `elLoadOf`), PDF `elecPdf` (script d'export, seulement dans `src/web.html`). Base d'armoires à venir (pour l'instant saisie libre : nom, type, lieu, position).
- Plus de 12 modes → l'app affiche une liste déroulante au lieu de boutons (automatique).

## Procédure de mise en ligne

1. Modifier `src/web.html` (et la même chose dans `src/maquette.dc.html`).
2. Ajouter l'entrée `NTOOL_LOG`.
3. `python3 tools/build.py`
4. `node tools/check.js` (doit afficher `OK`). Sans accès Internet : `NTOOL_VENDOR=<dossier avec reactshim.js et pdf-lib.min.js> node tools/check.js`.
5. Commit + `git push` sur `main` → GitHub Pages met le site à jour en ~1 min ; les téléphones prennent la nouvelle version à l'ouverture suivante.
6. Si la session a accès aux artefacts claude.ai : republier aussi la maquette (slug `9f0e82bb-baae-49b2-a94d-1560a1476f1f`, fichier `project/Main.dc.html` ← `src/maquette.dc.html`) et la version web (slug `c192ef65-c3e8-4f23-8c8f-c075bc56c312`, fichier `index.html` ← `src/web.html`).
   Dans l'artefact web, le convertisseur de plans (bloc `planConvert` / `window.__ntoolConvert` de `src/web.html`) est dans un fichier à part `ntool-convert.js` (chargé par `<script src="ntool-convert.js">`) : le modifier là-bas avec `publish_files`, et le reste de `index.html` avec `edit_version` (quelqu'un d'autre modifie aussi cet artefact : ne jamais le republier en entier).
   Le partage de l'artefact web change parfois (public ↔ privé) : vérifier `read` avec `get_artifact` avant d'écrire ; si `public`, passer `shared_live: "public"` et `artifact_title: "NTOOL"`, sinon ne pas les passer.
   Vérification : `read_file` avec `paths: ["index.html"]` enregistre la version en ligne sur disque ; appliquer les mêmes remplacements à cette copie puis comparer (`cmp`) avec la version relue après `edit_version`.

GitHub renvoie parfois 503 au push : réessayer un peu plus tard.
