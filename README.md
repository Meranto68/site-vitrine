# Site vitrine Meranto Studio

Site statique (HTML, CSS, JavaScript, sans framework ni dépendance) pour **meranto-studio.com**.
Parti pris graphique (détail dans `DESIGN.md`) : l'accueil pose une question et ouvre **quatre portes**, une par activité, chacune avec sa couleur (corail pour HarmoVet, vert pour l'assistant, feuille de tableur pour le sur mesure, bleu pour les sites). Sur chaque page, on se sert du produit au lieu de lire des promesses. Titres en Bricolage Grotesque, texte en Figtree.

## Les pages
| Page | À quoi elle sert |
|---|---|
| `index.html` | Accueil : « Qu'est-ce qui vous fait perdre du temps ? », les quatre activités à égalité, d'où vient HarmoVet, le site de la Maison Bleue avant et après, les prix d'appel. |
| `harmovet.html` | HarmoVet : la vraie appli en démo dans la page (formules Essentiel et Clinique), comment elle est née, une journée type, les 22 modules, le calculateur de prix, les questions fréquentes. |
| `demo-harmovet.html` | La même démo en grand, avec des choses à essayer qui se cochent toutes seules. |
| `assistant-compte-rendu.html` | L'assistant : la consultation de Rose rejouée phrase par phrase, ce qu'il faut pour l'utiliser, les IA à brancher et leurs limites, le prix par poste (année comparée à 12 mois), l'essai d'une heure. |
| `sur-mesure.html` | Outils sur mesure, sur devis : un tableur fatigué devient un outil (trois exemples imaginés). |
| `offres.html` | Sites web : l'étoile qui remet un vieux site à neuf, puis les deux formules, ligne par ligne. |
| `tarifs.html` | Tous les prix : deux calculateurs (HarmoVet, assistant) et ce qui est sur devis. |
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
- `site/` : **le site prêt à publier** (pages assemblées, styles, scripts, polices, images, `.htaccess`, `sitemap.xml`, `robots.txt`, `llms.txt`).
- `outils/assembler.mjs` : assemble `src/` vers `site/` ; ajoute aussi les données structurées (organisation, fil d'Ariane, services, questions fréquentes), le plan du site avec la date de dernière modification de chaque page, un numéro de version aux styles et scripts, et les espaces insécables du français (avant : ; ? ! » € %).
- `DESIGN.md` : le système visuel (couleurs, polices, espacements, composants, mouvement). Les valeurs sont dans `site/assets/css/tokens.css`.
- `site/assets/css/styles.css` : les styles communs. `atelier.css` : ce que partagent l'accueil et les pages logiciels (couleur de chaque activité, affiche des prix, calculateurs). Une page qui a ses propres éléments a sa propre feuille : `accueil.css`, `produits.css`, `demo.css`, `consultation.css`, `tableur.css`, `mue.css` (Sites web et Sur mesure), `test.css`, `realisation.css`, `veterinaire.css`, `methode.css`.
- `site/assets/js/etoile3d.js` : l'étoile 3D des pages Sites web et Sur mesure et de la page 404 (s'arrête hors écran, figée si « réduire les animations », étoile plate si la 3D n'est pas disponible). `mue.js` : la fenêtre avant / après.
- **Démo HarmoVet** : `site/harmovet-app/` est la vraie application, fabriquée depuis le dépôt `gestion-equipe` (dossier `demo/`, mode d'emploi dans `demo/LISEZ-MOI.md`) : ne rien modifier ici à la main, remplacer tout le dossier. Clinique, équipe et produits imaginaires ; aucun appel réseau, tout s'efface en rechargeant. `src/partials/demo.html` (placé par `{{demo}}` dans une page), `demo.js` et `demo.css` : le cadre et le choix de la formule et de la personne. Le `.htaccess` autorise ce cadre pour le site lui-même seulement (`X-Frame-Options SAMEORIGIN`).
- **Adapter l'affichage** (bouton « Aa ») : le panneau est dans `src/partials/entete.html`, les réglages dans `preferences.js` (appliqués avant l'affichage) et `app.js` (le panneau). Pour ajouter une option : une clé dans `DEPART`, un champ du même nom dans le panneau, une règle CSS.
- **Prix** : tous les montants des calculateurs sont en haut de `site/assets/js/calcul.js` (`PRIX`). Si un prix change, changez aussi les textes des pages (accueil, HarmoVet, assistant, tarifs).
- **Essai d'une heure de l'assistant** : le bouton ouvre le formulaire de contact déjà rempli. Quand la page d'essai existe, collez son adresse dans `site/assets/js/config.js` (`MERANTO_LIENS`) : tous les boutons y mènent.
- `site/assets/js/consultation.js` : la consultation de Rose, page de l'assistant (dialogue écrit pour nos essais).
- `outils/image-partage.html` : le modèle de l'image de partage par défaut. L'ouvrir dans une fenêtre de 1200 × 630, faire une capture, remplacer `site/assets/img/og-image.png`.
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
- Les pages légales et le pied de page suivent : dès que l'adresse est renseignée, `npm run construire` y remet les paragraphes sur l'application et la mesure d'audience (blocs `<!--si-appli-->…<!--sinon-->…<!--fin-->`). D'autres points sont alors à compléter.

## Référencement (Google et assistants IA)
Fait automatiquement par `outils/assembler.mjs`, à chaque `npm run construire` : titre et description propres à chaque page, adresse canonique, image et titre de partage, plan du site, `robots.txt` (tous les robots admis, ceux des IA compris), `llms.txt` (résumé du site en texte simple ; Google n'en tient pas compte, d'autres outils peuvent le lire) et données structurées : organisation, fil d'Ariane, logiciels avec leurs prix, services, questions fréquentes.
- Une page qui change de nom : ajouter une ligne `RewriteRule … [L,R=301]` dans `site/.htaccess` (un modèle y est).
- Une question fréquente se modifie dans la page : les données lues par les moteurs suivent.
- `{{maj}}` dans une page affiche la date de sa dernière modification.
- Ne jamais ajouter de faux avis ni de fausse note dans les données structurées.

À faire une fois le site en ligne (comptes à votre nom) : Google Search Console et Bing Webmaster Tools (y envoyer le plan du site), fiche d'établissement Google si vous y avez droit, et un témoignage signé de la Maison Bleue. Les avis et citations réels d'autres sites comptent plus que les réglages.

## Avant publication
- Prix confirmés par Nicolas le 27 décembre 2026. Ajouter la mention de TVA qui correspond à votre situation.
- Compléter les éléments surlignés « À COMPLÉTER » des pages Mentions légales et Confidentialité, puis les faire relire (À VALIDER PAR UN PROFESSIONNEL).
- Faire relire la partie « Les règles de la profession » de la page vétérinaires (À VALIDER PAR UN PROFESSIONNEL). Elle résume les articles R. 242-35 et R. 242-72 du code rural, lus sur Légifrance le 21 décembre 2026 ; à revérifier si le code change.
- Vérifier que l'accord écrit de la Clinique Maison Bleue est archivé (page Réalisation : captures du site, photos de l'équipe floutées).

Polices Bricolage Grotesque et Figtree : SIL Open Font License 1.1 (licences dans `site/assets/fonts/`), hébergées sur le site.
