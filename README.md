# Site vitrine Meranto Studio

Site statique (HTML, CSS, JavaScript, sans framework ni dépendance) pour **meranto-studio.com**.
Parti pris graphique (détail dans `DESIGN.md`) : palette tirée du logo (ruban bleu → cyan → turquoise sur bleu nuit), titres en Bricolage Grotesque, texte en Figtree. Une seule audace : sur l'accueil, **l'étoile du logo, en 3D, traverse un vieux site et le remet à neuf** (WebGL écrit à la main, aucune bibliothèque). La réalisation Maison Bleue est présentée sur un ordinateur et un téléphone en 3D (CSS), avec un avant/après qu'on fait défiler de haut en bas.

## Les pages
| Page | À quoi elle sert |
|---|---|
| `index.html` | Accueil : l'étoile qui transforme un ancien site (4 métiers au choix), la réalisation, la première question du test. |
| `offres.html` | Sites web : les deux formules, comparées ligne par ligne. |
| `logiciels.html` | Les logiciels : HarmoVet, l'assistant compte rendu et le sur mesure, avec leur prix d'appel. |
| `harmovet.html` | HarmoVet : modules, formules Essentiel et Clinique, tarifs TTC, bouton « Essayer la démo ». |
| `assistant-compte-rendu.html` | L'assistant compte rendu : fonctionnement, tarifs par poste, essai gratuit d'une heure. |
| `sur-mesure.html` | Développement d'outils sur mesure, sur devis. |
| `tarifs.html` | Tous les prix sur une page (logiciels au prix fixe, sites et sur mesure sur devis). |
| `methode.html` | Le déroulé, et « Et si vous nous écriviez aujourd'hui ? » : les dates calculées en jours ouvrés. |
| `exemple.html` | La réalisation : comparateur, puis six besoins montrés avant et maintenant. |
| `site-web-veterinaire.html` | Page pour les cliniques vétérinaires : le site un mardi à 10 h ou un dimanche à 22 h, et les règles du code de déontologie. |
| `tester-mon-site.html` | « Votre site est-il à refaire ? » : dix questions, un bilan immédiat. Rien n'est envoyé ; les points à revoir peuvent être repris dans le formulaire. |
| `faq.html`, `contact.html` | Questions fréquentes, demande de devis. |
| `mentions-legales.html`, `confidentialite.html`, `accessibilite.html`, `404.html` | Pages légales et page d'erreur. |

**Aperçu en ligne (GitHub Pages)** : https://meranto68.github.io/site-vitrine/ (redirige vers le dossier `site/`).

## Organisation
- `src/pages/` : le contenu de chaque page (un bloc `<!--meta {...} -->` en tête : titre, description, lien actif du menu, et si besoin `styles` et `scripts` propres à la page, `image` / `imageAlt` pour l'image de partage, `faq` et `service` pour les données structurées).
- `src/partials/` : en-tête et pied de page communs. `src/gabarit.html` : squelette commun.
- `site/` : **le site prêt à publier** (pages assemblées, styles, scripts, polices, images, `.htaccess`, `sitemap.xml`, `robots.txt`).
- `outils/assembler.mjs` : assemble `src/` vers `site/` ; ajoute aussi les données structurées (organisation, fil d'Ariane, services, questions fréquentes), le plan du site avec la date de dernière modification de chaque page, et un numéro de version aux styles et scripts.
- `DESIGN.md` : le système visuel (couleurs, polices, espacements, composants, mouvement). Les valeurs sont dans `site/assets/css/tokens.css`.
- `site/assets/css/styles.css` : les styles communs. Une page qui a ses propres éléments a sa propre feuille : `mue.css` (accueil), `test.css`, `realisation.css`, `veterinaire.css`, `methode.css`.
- `site/assets/js/etoile3d.js` : l'étoile 3D de l'accueil et de la page 404 (s'arrête hors écran, figée si « réduire les animations », étoile plate si la 3D n'est pas disponible). `mue.js` : la fenêtre avant / après de l'accueil.
- **Démo HarmoVet et essai de l'assistant** : les boutons « Essayer la démo » et « Essayer gratuitement 1 heure » ouvrent le formulaire de contact déjà rempli. Quand la démo ou la page d'essai existe, collez son adresse dans `site/assets/js/config.js` (`MERANTO_LIENS`) : tous les boutons y mènent.
- `site/assets/css/logiciels.css` : les pages Logiciels, HarmoVet, Assistant, Sur mesure, Tarifs, et le bloc Logiciels de l'accueil.
- `site/assets/js/calendrier.js` : les jours ouvrés (mêmes règles que l'application). **Vos congés** se notent dans `site/assets/js/config.js` (`MERANTO_CONGES`) : les dates annoncées sur les pages Contact et Méthode les sautent.
- `index.html` (racine) : simple redirection vers `site/` pour l'aperçu GitHub Pages ; ne pas l'envoyer chez OVH.
- `assets/logos/` : la banque de logos complète (SVG, PNG, favicons, image de partage). Seuls les fichiers utiles sont copiés dans `site/` ; ce dossier-là ne s'envoie pas chez l'hébergeur.

## Modifier puis publier
1. Modifier une page dans `src/pages/` (ou le style dans `site/assets/css/`).
2. `npm run construire` (ou `node outils/assembler.mjs`) : régénère les pages de `site/`.
3. Aperçu local : `npm run apercu` puis ouvrir http://localhost:8000.
4. Publication chez OVH : envoyer **le contenu du dossier `site/`** (y compris le fichier caché `.htaccess`) à la racine de l'hébergement (dossier `www`), par FTP ou SFTP. Tant que ce n'est pas fait, meranto-studio.com affiche la page « Site en construction » d'OVH.
5. Une fois en ligne : déclarer le site dans Google Search Console et y envoyer le plan du site (`https://meranto-studio.com/sitemap.xml`).

## Formulaire de contact
Il envoie la demande à l'application Meranto (fonction `contactSite`) : un dossier est créé et l'accusé de réception attend votre validation dans « À valider ».
- Après le déploiement de l'application, renseigner son adresse dans `site/assets/js/config.js` (`ADRESSE_REELLE`).
- Tant qu'elle est vide, le formulaire ouvre un e-mail prérempli vers contact@meranto-studio.com, avec un bouton « Copier le message » si aucune messagerie ne s'ouvre.
- En local (`localhost`), il utilise les émulateurs de l'application.

## Avant publication
- Compléter les éléments surlignés « À COMPLÉTER » des pages Mentions légales et Confidentialité, puis les faire relire (À VALIDER PAR UN PROFESSIONNEL).
- Faire relire la partie « Les règles de la profession » de la page vétérinaires (À VALIDER PAR UN PROFESSIONNEL). Elle résume les articles R. 242-35 et R. 242-72 du code rural, lus sur Légifrance le 21 décembre 2026 ; à revérifier si le code change.
- Vérifier que l'accord écrit de la Clinique Maison Bleue est archivé (page Réalisation : captures du site, photos de l'équipe floutées).

Polices Bricolage Grotesque et Figtree : SIL Open Font License 1.1 (licences dans `site/assets/fonts/`), hébergées sur le site.
