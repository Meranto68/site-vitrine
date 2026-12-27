# DESIGN.md · Meranto Studio

Système visuel du site vitrine. Chaque page l'applique via les variables de `site/assets/css/tokens.css` : jamais de valeur en dur dans les pages.

## Direction
- **Pour qui** : cliniques vétérinaires et petites équipes, peu techniciennes, qui veulent régler un problème précis sans y passer de temps.
- **Ce que le site doit faire** : montrer en quelques secondes les quatre activités, donner les prix sans détour, faire écrire.
- **Idée** : Meranto Studio range le désordre. L'accueil le montre au lieu de l'expliquer : un tas de blocs (« #REF! », « voir Marc », « Congés ? ») se range au fil du défilement et devient l'outil dont on parle.
- **Règle d'écriture** : un écran, une phrase. Un titre qui porte le message, une ligne en dessous, un bouton. Ce qui dépasse va dans `faq.html` ou se déplie. Avant d'ajouter un paragraphe, chercher ce qui pourrait le montrer.
- **Élément signature** : la scène 3D de l'accueil. Le reste du site est calme et reprend seulement son relief (cartes et touches posées sur une tranche plus sombre) et son clavier en fin de page.
- **Sur chaque page, une chose qu'on manipule** : la démo et le prix selon l'équipe (HarmoVet), la consultation (assistant), l'étoile (sur mesure, sites web), les dates (sites web), le comparateur (réalisation), les dix questions (test).

### La couleur de chaque activité
| Activité | Jeton | Clair | Sombre |
|---|---|---|---|
| HarmoVet | `--corail` | `#C5432B` | `#B23A24` |
| Assistant compte rendu | `--vert` | `#0B6B5D` | `#0A5D51` |
| Outil sur mesure | `--feuille` | `#FFFFFF` quadrillé | `#E9EEF7` quadrillé |
| Sites web | `--cobalt` | `#2257E7` | `#1D4CCB` |

Toujours en aplat plein écran ou en carte pleine, texte blanc dessus (≥ 4,5:1), encre sur la feuille.

## Couleurs communes
Tirées du logo : ruban bleu `#2460EA` → cyan `#3FC3F2` → turquoise `#1FE0BC`, étoile `#EEF2F8`.

| Jeton | Sombre | Clair | Rôle |
|---|---|---|---|
| `--paper` | `#071430` | `#F3F6FC` | Fond de page (bleu nuit, pas du noir) |
| `--surface` | `#0C1C3E` | `#FFFFFF` | Panneaux, formulaire, tableau |
| `--surface-soft` | `#132755` | `#E6EDF8` | Survol, fonds discrets |
| `--line` | `#1F3567` | `#D5DDEB` | Séparateurs (décoratifs) |
| `--border` | `#5A73AB` | `#7685A6` | Bordures de champs et boutons (≥ 3:1) |
| `--ink` | `#F2F6FF` | `#0A1A3F` | Texte principal, traits des listes |
| `--muted` | `#A9B9DB` | `#46557A` | Texte secondaire (≥ 6:1) |
| `--action` / `--action-text` | `#5CE1F2` / `#061230` | `#2159E6` / `#FFFFFF` | Bouton principal, état actif |
| `--accent-text` | `#7DD8F7` | `#1B4FB0` | Liens, dates |
| `--live` | `#2EE6C3` | `#08756C` | « Inclus », validations |
| `--warn` / `--error` | `#F5B865` / `#FF8A80` | `#8A4B00` / `#B42318` | À compléter, erreurs |

`--ruban` : dégradé de marque, **décoratif uniquement** (jamais pour du texte).

## Typographie
- **Titres** : Bricolage Grotesque (variable 200–800), graisse 700, très serrée (interligne .95, interlettrage −.045em). Accueil jusqu'à 6,6rem, pages 5,4rem, sections (`.grand`) 4,4rem.
- **Texte** : Figtree, 1,06rem au minimum ; les phrases sous les titres entre 1,15 et 1,45rem.
- Casse de phrase, pas de capitales décoratives, pas de petit titre au-dessus du titre, pas de mot isolé en couleur, pas de flèche ajoutée.

## Espacements et formes
- Beaucoup d'air : sections `clamp(4.5rem, 9vw, 8rem)`. Largeur de contenu : 76rem.
- Les mises en page changent selon la place réelle **en rem** (`@container page` sur `body`, `@container entete` sur l'en-tête) : un texte agrandi à 200 % passe à la version étroite au lieu de déborder. Ne pas ajouter de `@media (width …)`.
- Fenêtre basse (`@media (height <= 50rem)`, l'ordinateur portable courant) : titres un peu plus petits, mots alignés en haut. Le bouton principal d'une page se voit sans défiler dans une fenêtre de 1265 × 585 ; sur la page HarmoVet, c'est le « Suivant » de la présentation de l'appli.
- Le relief : une carte importante (28 px de rayon) est posée sur une tranche plus sombre de 0,6rem, avec une ombre large et douce. Les modules d'HarmoVet sont des touches de 14 px : blanches pour Essentiel, corail pour ce que Clinique ajoute, sous la carte de prix de la même couleur.
- Un prix (`.prix`) : le montant en très grand (jusqu'à 7,4rem, graisse 800), et juste à côté, en petit, l'ancien prix barré, « TTC », puis le rythme (« par an »).
- Vidéo : jamais lancée toute seule, sans son, tout est écrit à l'image. L'image d'attente est une vraie image du film ; un seul bouton, en bas à droite, là où il ne cache rien.
- Listes et questions : traits pleins de 2 px à l'encre, sans cadre.

## La scène de l'accueil (`scene3d.js`, `accueil.css`)
- 44 blocs, sept rangements : vrac, site (carreaux d'une vraie capture ; l'ordinateur et le téléphone ne se chevauchent jamais), tableur cassé, outil, planning (seul le mardi est écrit), onde et fiche, clavier. L'ordre se change dans `SUITE` (`scene3d.js`) et dans `index.html`, ensemble. Ce qui sert à tous les métiers vient avant ce qui est réservé aux cliniques.
- Le défilement commande : rien ne se range tout seul. Au repos, de petits mouvements (le tas flotte, la voix ondule, le clavier tape « bonjour ») et l'étoile qui tourne.
- La scène est un décor (`aria-hidden`) : tout ce qui compte est écrit à côté. Elle tourne à 30 images par seconde au repos, s'arrête hors écran, baisse sa netteté si le défilement saccade (et la reprend si cela n'aide pas). Objectif : moins de 7 ms par image sur une carte graphique de portable (Intel UHD 620).
- Le logo n'est jamais mis en 3D ; seule l'étoile l'est.
- Texte à gauche et blocs à droite ; sur écran étroit, blocs en haut et mots en bas ; dernier écran, clavier sur toute la largeur.

## Composants
- Panneau d'ouverture (`.tete`) : couleur de l'activité, titre, une phrase, un bouton, et l'objet à manipuler.
- Idées (`.idees`) : trois ou quatre mots forts, une ligne chacun. Lignes (`.lignes`) : à gauche ce que c'est, à droite la réponse. Suites (`.suites`) : de grands liens.
- Étapes (`.etapes`) : une vraie séquence, reliée par le ruban ; avec des dates sur la page Sites web.
- À déplier (`.deplier`) : questions, tableau des formules, règles de la profession.
- Onglets (`.onglets`) : un sujet à la fois ; les autres restent trouvables par la recherche du navigateur.
- Abonnement (`prix.css`) : l'année est choisie d'office, et tout dit ce qu'elle fait gagner : le pourcentage dans la bascule (`.bascule`), le macaron collé sur le coin de la carte (`.macaron`), l'ancien prix barré, les mois offerts et l'économie en euros. Au mois, ces éléments s'effacent sans que rien ne bouge, et la même ligne propose de passer à l'année. Prix barré : toujours douze paiements au mois, et c'est écrit dessous. Jamais de remise inventée ni de compte à rebours.
- Options d'un site (`.caisse`, page Sites web) : la caisse d'un commerçant. Une touche par option (« + » : à ajouter ; enfoncée, blanche et cochée : choisie ou déjà comprise), et le ticket qui s'imprime avec la formule, les tours de retouches et les options. Les dessins ont une seule partie qui bouge, quand on coche.
- Consultation : une phrase à la fois en grand, la fiche se remplit dessous ; pause, précédent, suivant.
- Fenêtre avant / après (`mue.css`) : petits sites imaginés, dessinés en HTML et SVG ; aucun n'a les couleurs de Meranto.
- Réalisation : ordinateur et téléphone en CSS 3D ; comparateur à défiler, avec un vrai cadre de téléphone.
- Fin de page (`fin` dans le bloc meta) : une phrase, un bouton, le clavier.
- Démo HarmoVet : la vraie appli dans un cadre sombre ; elle garde ses couleurs quel que soit le thème.
- Adapter l'affichage (« Aa ») : thème, taille, contraste, lecture, animations. Panneau à droite, en bas sur téléphone.

## Mouvement
- Un seul moment orchestré par page : la scène (accueil), l'étoile qui traverse la fenêtre (sites, sur mesure), la consultation (assistant).
- Le reste ne bouge qu'en réponse au visiteur, en `ease-out`, 150 à 300 ms, par `transform` et `opacity`. Survols seulement avec une souris (`hover: hover`).
- « Réduire les animations » (système ou panneau) : images fixes sur l'accueil, étoile posée, consultation phrase par phrase à la demande.

## Images
- Captures réelles de réalisations, publiées avec l'accord du client, visages flous. Une maquette pas encore en ligne est présentée comme telle.
- Images de partage (1200 × 630) : `og-image.png` par défaut (modèle : `outils/image-partage.html`), `og-sites.png` pour la page Sites web, `og-realisation.png` pour la Réalisation.
- Pas d'émoji.
