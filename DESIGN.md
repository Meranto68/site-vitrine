# DESIGN.md · Meranto Studio

Système visuel du site vitrine. Chaque page l'applique via les variables de `site/assets/css/tokens.css` : jamais de valeur en dur dans les pages.

## Direction
- **Pour qui** : cliniques vétérinaires et petites entreprises, peu techniciennes, qui veulent régler un problème précis sans y passer de temps.
- **Ce que le site doit faire** : montrer que Meranto Studio fait des logiciels, des outils sur mesure **et** des sites, puis envoyer chacun vers la bonne page. Donner les prix sans détour.
- **Idée** : on part de la phrase que la personne dit déjà au travail (« Qui travaille mardi ? », « Le tableur a encore cassé. »), et on lui met le produit dans les mains. Pas de promesse générale, pas de carte d'arguments.
- **Élément signature** : les **quatre portes** de l'accueil, bord à bord, en couleur pleine. Chaque porte montre un vrai morceau de ce qu'il y a derrière. Aucune activité ne passe avant les autres.
- **Sur chaque page, une chose qu'on manipule** : la démo (HarmoVet), la consultation de Rose (assistant), l'étoile sur le tableur (sur mesure), l'étoile sur le vieux site (sites web), les calculateurs (tarifs). Le reste de la page est calme.

### La couleur de chaque activité
| Activité | Jeton | Clair | Sombre |
|---|---|---|---|
| HarmoVet | `--corail` | `#C5432B` | `#B23A24` |
| Assistant compte rendu | `--vert` | `#0B6B5D` | `#0A5D51` |
| Outil sur mesure | `--feuille` | `#FFFFFF` quadrillé | `#E9EEF7` quadrillé |
| Sites web | `--cobalt` | `#2257E7` | `#1D4CCB` |

Définies dans `atelier.css`. Elles servent à la porte de l'accueil, à l'en-tête de la page du logiciel et au total du calculateur, toujours en aplat, texte blanc dessus (≥ 4,5:1). Les autres éléments gardent les couleurs de Meranto ci-dessous.

## Couleurs
Couleurs communes, tirées du logo : ruban bleu `#2460EA` → cyan `#3FC3F2` → turquoise `#1FE0BC`, étoile `#EEF2F8`.

| Jeton | Sombre (défaut) | Clair | Rôle |
|---|---|---|---|
| `--paper` | `#071430` | `#F3F6FC` | Fond de page (bleu nuit, pas du noir) |
| `--surface` | `#0C1C3E` | `#FFFFFF` | Panneaux, formulaire, tableau |
| `--surface-soft` | `#132755` | `#E6EDF8` | Survol, en-têtes de groupe |
| `--line` | `#1F3567` | `#D5DDEB` | Séparateurs (décoratifs) |
| `--border` | `#5A73AB` | `#7685A6` | Bordures de champs et boutons (≥ 3:1) |
| `--ink` | `#F2F6FF` | `#0A1A3F` | Texte principal |
| `--muted` | `#A9B9DB` | `#46557A` | Texte secondaire (≥ 6:1) |
| `--action` / `--action-text` | `#5CE1F2` / `#061230` | `#2159E6` / `#FFFFFF` | Bouton principal, état actif |
| `--accent-text` | `#7DD8F7` | `#1B4FB0` | Liens, petits repères |
| `--live` | `#2EE6C3` | `#08756C` | « Inclus », validations |
| `--warn` / `--error` | `#F5B865` / `#FF8A80` | `#8A4B00` / `#B42318` | À compléter, erreurs |

- `--ruban` : dégradé de marque, **décoratif uniquement** (jamais pour du texte).
- Modes « contraste renforcé » (noir/blanc) conservés, réglables dans le panneau Accessibilité.

## Typographie
- **Titres** : Bricolage Grotesque (variable 200–800), graisse 700, interlettrage serré. Caractère éditorial, sans rien de « par défaut ».
- **Texte** : Figtree (variable 300–900), 400 / 600, proche des formes rondes du mot « Studio » du logo.
- Échelle (rem) : 0,875 · 1 · 1,0625 (texte) · 1,25 · 1,5 · 2 · 3 · titre d'accueil `clamp(2.7rem, 5vw, 4.5rem)`, titres de produit jusqu'à 6,4rem.
- Lignes de 60 à 70 caractères ; titres en casse de phrase, sans capitales décoratives ni mot isolé en couleur.

## Espacements et formes
- Base 8 px. Sections : `clamp(4rem, 7.5vw, 6.5rem)`. Largeur de contenu : 76rem.
- Les mises en page changent selon la place réelle **en rem** (`@container page` sur `body`, `@container entete` sur l'en-tête), pas selon la largeur en pixels : un texte agrandi à 200 % passe à la version étroite au lieu de déborder. Ne pas ajouter de `@media (width …)`.
- Rayons : 10 px (champs, boutons), 18 px (panneaux), 28 px (scènes 3D, grands blocs), pilule pour les badges.
- Une seule ombre (`--shadow`), pour ce qui flotte : appareils 3D, menu ouvert.

## Composants
- Boutons : principal (plein), secondaire (contour), discret (lien souligné). Survol, focus visible 3 px, désactivé. Pas de flèche ajoutée au texte.
- Phases (Méthode) : vraie séquence, donc numérotée ; reliée par le fil dégradé.
- Cartes des formules (Sites web). La pile de feuilles en 3D (CSS) donne le nombre de pages d'un coup d'œil : 5 feuilles pour la A, 10 pour la B ; la feuille du dessus est une page de site en miniature. Au survol, la pile s'évase.
- Tableau des formules : sur téléphone, chaque ligne devient une fiche (A et B côte à côte), sans défilement horizontal.
- Coches des listes : une seule pastille (`--coche`), déclinée pour chaque thème.
- Questions fréquentes : sommaire des thèmes à côté des questions (en pastilles sur téléphone).
- Scène 3D d'appareils (ordinateur + téléphone, qui ne se chevauchent pas) : CSS 3D, caméra et léger reflet sur les écrans, s'incline au survol, l'écran défile avec la page ; bascule Avant / Après en fondu (l'ancien site n'est chargé qu'au premier clic).
- Comparateur avant / après : poignée à glisser (réglette au clavier), défilement de haut en bas dans l'écran ; en mode téléphone, un vrai cadre de téléphone.
- Fenêtre avant / après des pages Sites web et Sur mesure (`mue.css`, `mue.js`) : quatre petits sites imaginés, dessinés en HTML et SVG (aucune image à charger). Les anciens reprennent les vrais défauts d'époque (compteur, menus gris, « Non sécurisé ») ; chaque nouveau a sa propre identité, jamais les couleurs de Meranto.
- Six besoins de la Réalisation (`realisation.css`) : texte, image avant, image maintenant. Le nouveau est un peu plus grand, cadré de turquoise. Les autres changements restent dans un tableau : Sujet · Avant · Maintenant.
- Test (`test.css`, `test.js`) : la pile de feuilles des formules devient un bilan, une feuille par question ; elle se teinte de turquoise (bien) ou se décale en ambre (à revoir). Le compte est toujours écrit en toutes lettres à côté.
- Page vétérinaires (`veterinaire.css`) : de vraies captures sur un téléphone incliné, trois repères reliés par un trait ; soleil le mardi matin, lune le dimanche soir.
- Estimation des dates (`methode.css`) : une barre proportionnelle aux jours, mêmes couleurs que les repères « Vous » et « Nous ».

- Affiche des prix (`.affiche`) : une ligne par prix, comme un tarif au mur. Pas de cartes de tarif.
- Calculateur (`.calcul`) : à gauche les questions, à droite le total dans la couleur du logiciel, avec le détail ligne par ligne. Pour HarmoVet, l'équipe est dessinée par groupes de cinq : on voit d'où vient chaque tranche de 10 €.
- Démo HarmoVet (`demo.css`) : la vraie appli dans un cadre sombre, le choix de la formule et de la personne au-dessus. Elle garde ses couleurs (corail, encre, sable) quel que soit le thème du site. Sur téléphone, le cadre est un aperçu et un bouton ouvre l'appli en entier.
- Prix barré (`s.avant`) : seulement pour comparer 12 mois payés un par un au prix à l'année, et toujours expliqué à côté.
- Adapter l'affichage : panneau à droite (en bas sur téléphone), la page reste visible pour voir l'effet de chaque réglage.
- Consultation (`consultation.css`) : les paroles à gauche, la fiche à droite ; toucher une phrase montre où elle arrive. Une parole écartée est barrée, avec la raison en toutes lettres.
- Tableur (`tableur.css`) : les vrais défauts d'un fichier fatigué (« NE PAS TOUCHER », #REF!). L'outil « après » n'a jamais les couleurs de Meranto.

## Mouvement
- Un seul moment orchestré : l'étoile traverse la fenêtre (Sites web, Sur mesure) ou la fiche de Rose se remplit (assistant), une fois par page (étoile : 1,9 s, une seule fois, quand la fenêtre est visible).
- D'une page à l'autre : fondu court, l'en-tête reste en place (navigateurs récents).
- Le fil des phases (Méthode) se dessine au défilement, là où le navigateur le permet ; sinon il est simplement affiché.
- Le reste ne bouge qu'en réponse au visiteur (survol, défilement, clic), en `ease-out`, 150 à 250 ms.
- « Réduire les animations » (système ou panneau) : étoile posée au milieu, ancien et nouveau site visibles d'emblée, aucune inclinaison ni défilement automatique.

## Images
- Captures réelles de réalisations, publiées avec l'accord du client, visages flous.
- Images de partage (1200 × 630) : `og-image.png` par défaut (modèle : `outils/image-partage.html`), `og-sites.png` pour la page Sites web, `og-realisation.png` pour la page Réalisation ; mêmes couleurs et polices que le site.
- Icônes : trait 1,8 px, coins arrondis, même jeu partout. Pas d'émoji.
