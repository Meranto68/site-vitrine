# Site vitrine Meranto Studio

Site statique (HTML, CSS, JavaScript, sans framework ni dépendance) pour **meranto-studio.com**.
Parti pris (détail dans `DESIGN.md`) : **un écran, une phrase**. L'accueil est une seule scène 3D : un tas de blocs en désordre qui se range au fil du défilement et devient, tour à tour, un site, un outil, un planning, une fiche de consultation, un clavier. **Le site s'adresse à tous les métiers** : les sites web et le sur mesure passent toujours en premier (accueil, menu, tarifs, questions) ; HarmoVet et l'assistant sont annoncés « pour les cliniques vétérinaires ». Une couleur par activité (corail HarmoVet, vert assistant, feuille de tableur sur mesure, bleu sites). Les pages intérieures montrent le produit, disent une chose à la fois, et replient le reste.

## Les pages
| Page | À quoi elle sert |
|---|---|
| `index.html` | Accueil : « Le désordre, on s'en occupe. » Six écrans, une activité chacun, avec son prix et un seul bouton. |
| `harmovet.html` | HarmoVet : la vraie appli en démo dès l'ouverture, avec sa présentation (le « mini tuto ») qui s'ouvre toute seule ; une vidéo de 50 secondes ; les deux formules côte à côte, au mois ou à l'année (deux mois offerts, −17 %), avec le prix selon le nombre de personnes et les modules de chacune. |
| `demo-harmovet.html` | La même démo en grand, avec des choses à essayer qui se cochent toutes seules. |
| `assistant-compte-rendu.html` | L'assistant : la consultation de Rose jouée phrase par phrase, ce qu'il faut, le prix par poste au mois ou à l'année (−28 %), l'essai d'une heure. |
| `sur-mesure.html` | Outils sur mesure, sur devis : un tableur fatigué devient un outil (trois exemples imaginés). |
| `offres.html` | Sites web : l'étoile qui remet un vieux site à neuf, les deux formules, les options à cocher (« Et avec ceci ? » : des touches de caisse, et un ticket qui prépare la demande de devis), et la date de mise en ligne « si vous écriviez aujourd'hui » (remplace l'ancienne page Méthode). |
| `tarifs.html` | Deux colonnes, « Pour tous les métiers » et « Pour les cliniques vétérinaires », avec l'économie à l'année, puis le détail. |
| `exemple.html` | La réalisation : comparateur avant / après, puis six détails, un à la fois. |
| `site-web-veterinaire.html` | Page pour les cliniques : le site un mardi à 10 h ou un dimanche à 22 h, les règles du code de déontologie (à déplier), et les deux outils pour l'équipe (`#outils` : le premier e-mail de l'application aux cliniques y mène, ne pas renommer cette ancre). |
| `tester-mon-site.html` | « Votre site est-il à refaire ? » : une question à la fois, puis un bilan. Rien n'est envoyé ; les points à revoir peuvent être repris dans le formulaire. |
| `faq.html` | Toutes les questions, classées par sujet (HarmoVet, assistant, sites…). C'est ici que vont les précisions : les autres pages restent courtes. |
| `contact.html` | Demande de devis, d'essai, ou simple question. |
| `mentions-legales.html`, `confidentialite.html`, `accessibilite.html`, `404.html` | Pages légales et page d'erreur. |

**Aperçu en ligne (GitHub Pages)** : https://meranto68.github.io/site-vitrine/ (redirige vers le dossier `site/`).

## Organisation
- `src/pages/` : le contenu de chaque page (un bloc `<!--meta {...} -->` en tête : titre, description, lien actif du menu, `fil` et `parent` pour le fil d'Ariane lu par les moteurs, `fin` pour le bandeau de fin de page, et si besoin `styles` et `scripts` propres à la page, `image` / `imageAlt` pour l'image de partage, `faq`, `service`, `logiciel` et `video` pour les données structurées, `tuto` pour ouvrir la présentation de l'appli dans la démo).
- `src/partials/` : en-tête et pied de page communs. `src/gabarit.html` : squelette commun.
- `site/` : **le site prêt à publier** (pages assemblées, styles, scripts, polices, images, `.htaccess`, `sitemap.xml`, `robots.txt`, `llms.txt`).
- `outils/assembler.mjs` : assemble `src/` vers `site/` ; ajoute aussi les données structurées (organisation, fil d'Ariane, services, questions fréquentes), le plan du site avec la date de dernière modification de chaque page, un numéro de version aux styles et scripts, et les espaces insécables du français (avant : ; ? ! » € %).
- `DESIGN.md` : le système visuel (couleurs, polices, espacements, composants, mouvement). Les valeurs sont dans `site/assets/css/tokens.css`.
- `site/assets/css/styles.css` : ce que toutes les pages partagent (base, en-tête, panneau d'affichage, boutons, pied de page). `pages.css` : les pages intérieures (panneau d'ouverture, listes, questions, fin de page). `prix.css` : tout ce qui touche aux prix (au mois / à l'année, cartes d'abonnement, macaron de remise, compteur), pour HarmoVet, l'assistant et les tarifs. `accueil.css` : l'accueil. Une page qui a ses propres éléments a sa petite feuille : `demo.css`, `consultation.css`, `offres.css`, `mue.css` (fenêtre avant / après), `tableur.css`, `tarifs.css`, `test.css`, `realisation.css`, `veterinaire.css`, `contact.css`.
- `site/assets/js/scene3d.js` : la scène 3D de l'accueil, écrite à la main (WebGL 2, aucune bibliothèque). Les étiquettes des blocs et leur place se changent dans les fonctions `vrac`, `planning`, `onde`, `tableur`, `outil`, `site` et `clavier`. Sans 3D (appareil ancien, « Sans animation », contraste renforcé, texte très agrandi, pas de JavaScript), l'accueil montre des images fixes : `site/assets/img/accueil/`, fabriquées par `outils/images-accueil.py` (à relancer si un rangement change).
- `etoile3d.js` : l'étoile 3D des pages Sites web et Sur mesure et de la page 404. `mue.js` : la fenêtre avant / après. `onglets.js` : un sujet à la fois (Questions, Réalisation). `dates.js` et `options.js` : les dates et les options de la page Sites web. `realisation.js` : le comparateur.
- **Démo HarmoVet** : `site/harmovet-app/` est la vraie application, fabriquée depuis le dépôt `gestion-equipe` (dossier `demo/`, mode d'emploi dans `demo/LISEZ-MOI.md`) : ne rien modifier ici à la main, remplacer tout le dossier. Clinique, équipe et produits imaginaires ; aucun appel réseau, tout s'efface en rechargeant. `src/partials/demo.html` (placé par `{{demo}}` dans une page), `demo.js` et `demo.css` : le cadre et le choix de la formule et de la personne. Le `.htaccess` autorise ce cadre pour le site lui-même seulement (`X-Frame-Options SAMEORIGIN`). Sur la page HarmoVet (`"tuto": true` dans son bloc meta), la présentation de l'appli s'ouvre à l'arrivée (`&tuto=1` dans l'adresse du cadre) et le choix de la formule passe sous le cadre ; changer de formule ou de personne ne la rouvre pas.
- **Vidéo HarmoVet** : `site/assets/video/harmovet.mp4` (50 secondes, sans son, 5 Mo) et son image d'attente ; `film.js` pour le bouton. Elle montre la vraie appli avec la clinique imaginaire. Pour la refaire après une nouveauté : `python3 -m http.server 8900` à la racine, `python3 outils/film/prises.py` (photographie la démo), puis `python3 outils/film/filmer.py` (deux minutes ; il faut Chrome, Playwright pour Python et ffmpeg). Le scénario, les textes et les durées sont en haut du script de `outils/film/film.html`. Si la durée change, corriger aussi `duree` dans le bloc meta de `harmovet.html`.
- **Adapter l'affichage** (bouton « Aa ») : le panneau est dans `src/partials/entete.html`, les réglages dans `preferences.js` (appliqués avant l'affichage) et `app.js` (le panneau). Pour ajouter une option : une clé dans `DEPART`, un champ du même nom dans le panneau, une règle CSS.
- **Prix** : tous les montants des calculateurs sont en haut de `site/assets/js/calcul.js` (`PRIX`) ; l'ancien prix barré (douze mois), les mois offerts, l'économie et le pourcentage s'en déduisent. À l'année, HarmoVet coûte dix mois, groupes de cinq personnes compris (100 € par an et par groupe au lieu de 120 € : `parGroupe`). Si un prix change, changez aussi les textes des pages (accueil, HarmoVet, assistant, tarifs, questions, barre de la démo) et les macarons « −17 % » et « −28 % » de l'accueil et des tarifs. « TTC » est toujours écrit juste à côté du montant. Les boutons « Demander… » emportent la formule et le nombre choisis dans le message du formulaire de contact.
- **Options et retouches (page Sites web)** : les options cochées partent avec la formule vers le formulaire de contact, qui les reprend dans le message (`contact.js`, liste `OPTIONS`). Aucun prix n'est affiché : tout est « sur devis ». Tours de retouches, au maximum : deux pour le rafraîchissement, trois pour la refonte (décidé le 27 décembre 2026). Ils sont écrits dans `offres.html`, `faq.html` et `options.js`, et dans l'application (`config/vente.json`, `retouches_tours`), qui les reporte dans les conditions de vente : à changer partout en même temps.
- **Essai d'une heure de l'assistant** : le bouton ouvre le formulaire de contact déjà rempli. Quand la page d'essai existe, collez son adresse dans `site/assets/js/config.js` (`MERANTO_LIENS`) : tous les boutons y mènent.
- `site/assets/js/consultation.js` : la consultation de Rose, page de l'assistant (dialogue écrit pour nos essais).
- `outils/image-partage.html` : le modèle de l'image de partage par défaut. L'ouvrir dans une fenêtre de 1200 × 630, faire une capture, remplacer `site/assets/img/og-image.png`.
- `site/assets/js/calendrier.js` : les jours ouvrés (mêmes règles que l'application). **Vos congés** se notent dans `site/assets/js/config.js` (`MERANTO_CONGES`) : les dates annoncées sur les pages Contact et Sites web les sautent.
- `outils/publier.sh` : l'envoi chez OVH, par SFTP.
- `index.html` (racine) : simple redirection vers `site/` pour l'aperçu GitHub Pages ; ne pas l'envoyer chez OVH.
- `assets/logos/` : la banque de logos complète (SVG, PNG, favicons, image de partage). Seuls les fichiers utiles sont copiés dans `site/` ; ce dossier-là ne s'envoie pas chez l'hébergeur.

## Modifier puis publier
1. Modifier une page dans `src/pages/` (ou le style dans `site/assets/css/`).
2. `npm run construire` (ou `node outils/assembler.mjs`) : régénère les pages de `site/`.
3. Aperçu local : `npm run apercu` puis ouvrir http://localhost:8000.
4. Enregistrer sur la branche `main` : **GitHub publie tout seul** le contenu de `site/` chez OVH (`.github/workflows/publier.yml`, puis `outils/publier.sh`), et vérifie que meranto-studio.com a bien changé. Pour relancer : onglet « Actions », « Publier le site chez OVH », « Run workflow ».
   - Il lui faut le mot de passe FTP de l'hébergement, une seule fois : « Settings », « Secrets and variables », « Actions », secret `OVH_MOT_DE_PASSE`. Si vous le changez chez OVH, changez-le aussi là. Il n'est écrit nulle part ailleurs, et GitHub ne le remontre jamais.
   - Minutes gratuites de GitHub épuisées (elles reviennent le 1er du mois) : dans un Codespace, à la racine de ce dépôt, `read -rs LFTP_PASSWORD && export LFTP_PASSWORD && outils/publier.sh`, en tapant le mot de passe FTP (il faut `lftp` : `sudo apt-get install lftp`).
   - Rien n'est supprimé chez OVH : une page retirée du dépôt se retire là-bas à la main.
   - L'identité du serveur (`outils/ovh-serveur.txt`) est vérifiée avant de donner le mot de passe.
5. Une fois en ligne : déclarer le site dans Google Search Console et y envoyer le plan du site (`https://meranto-studio.com/sitemap.xml`).

## Formulaire de contact
Il envoie la demande à l'application Meranto (fonction `contactSite`) : un dossier est créé, avec l'activité, la formule choisie et le code de parrainage. L'accusé de réception suit la règle des e-mails de l'application : vous validez les premiers, puis ils partent seuls si vous avez activé l'autonomie. Le formulaire est fait pour la version de l'application qui contient la branche `options-vendues`.
- **Branché depuis le 30 décembre 2026** : `ADRESSE_REELLE`, dans `site/assets/js/config.js`. La demande arrive aussi en entier dans contact@meranto-studio.com.
- Pour le débrancher : vider `ADRESSE_REELLE`, puis `npm run construire`. Le formulaire ouvre alors un e-mail prérempli, avec un bouton « Copier le message ».
- Si l'application ne répond pas, la demande n'est pas perdue : le visiteur peut la copier et l'envoyer par e-mail.
- **Code de parrainage** : champ facultatif. Le lien envoyé au parrain le remplit tout seul (`contact.html#parrain=P-AB3CD4`). La remise de 10 % est écrite dans `src/pages/contact.html`, `src/pages/faq.html` et `site/assets/js/contact.js` : si vous la changez dans l'application (`config/croissance.json`), changez-la aussi ici. Elle porte sur la création d'un site seulement, hors suivi mensuel (article 17 des CGV ; pas les outils sur mesure, confirmé le 27 décembre 2026).
- En local (`localhost`), il utilise les émulateurs de l'application.
- Les pages légales suivent : dès que l'adresse est renseignée, `npm run construire` y remet les paragraphes sur l'application (blocs `<!--si-appli-->…<!--sinon-->…<!--fin-->`). D'autres points sont alors à compléter.

## Comptage des visites
Branché depuis le 30 décembre 2026 : `MESURE_REELLE`, dans `site/assets/js/config.js`. Chaque page vue envoie un petit message anonyme à l'application (fonction `visiteSite`) : la page, le domaine d'où vient le visiteur, le type d'écran. Ni cookie, ni identifiant. Les chiffres se lisent dans le panneau : « Agence web › Prospection › Visites de votre site vitrine ».
- Seul meranto-studio.com est compté : ni l'aperçu GitHub Pages, ni `localhost`, ni les robots, ni un navigateur réglé pour ne pas être suivi.
- Pour l'arrêter : vider `MESURE_REELLE`, puis `npm run construire`. La page Confidentialité suit toute seule (blocs `<!--si-mesure-->`).
- Une page ajoutée au site se range dans « Autres adresses » tant qu'elle n'est pas dans la liste de l'application (`devweb`, `functions/src/serveur/mesure.ts`).

## Référencement (Google et assistants IA)
Fait automatiquement par `outils/assembler.mjs`, à chaque `npm run construire` : titre et description propres à chaque page, adresse canonique, image et titre de partage, plan du site, `robots.txt` (tous les robots admis, ceux des IA compris), `llms.txt` (résumé du site en texte simple ; Google n'en tient pas compte, d'autres outils peuvent le lire) et données structurées : organisation, fil d'Ariane, logiciels avec leurs prix, services, questions fréquentes.
- Une page qui change de nom : ajouter une ligne `RewriteRule … [L,R=301]` dans `site/.htaccess` (un modèle y est).
- Une question fréquente se modifie dans `src/pages/faq.html` : les données lues par les moteurs suivent. Trois questions sont reprises en bref sur les pages HarmoVet et Assistant : les garder d'accord.
- `{{maj}}` dans une page affiche la date de sa dernière modification.
- Ne jamais ajouter de faux avis ni de fausse note dans les données structurées.

À faire une fois le site en ligne (comptes à votre nom) : Google Search Console et Bing Webmaster Tools (y envoyer le plan du site), fiche d'établissement Google si vous y avez droit, et un témoignage signé de la Maison Bleue. Les avis et citations réels d'autres sites comptent plus que les réglages.

## Avant publication
- Prix confirmés par Nicolas le 27 décembre 2026. Pas de numéro de TVA (confirmé par Nicolas le même jour) : les pages Tarifs, HarmoVet et Assistant précisent « TVA non applicable ». Si vous passez un jour à la TVA, retirez cette phrase (`tarifs.html`, `harmovet.html`, `assistant-compte-rendu.html`) et ajoutez votre numéro dans les Mentions légales.
- Faire relire les pages Mentions légales et Confidentialité (À VALIDER PAR UN PROFESSIONNEL). Identité : Kbis du 22 décembre 2026. Obligations de l'éditeur : article 1-1 de la loi n° 2004-575, créé par l'[article 48 de la loi du 21 mai 2024](https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000049563632). Quand le formulaire est branché, un passage surligné apparaît dans Confidentialité : le compléter.
- Faire relire la partie « Les huit points que nous relisons » de la page vétérinaires (À VALIDER PAR UN PROFESSIONNEL). Elle résume les articles R. 242-35 et R. 242-72 du code rural, lus sur Légifrance le 21 décembre 2026, et l'arrêté du 30 juillet 2026 sur les conditions générales de fonctionnement ; à revérifier si les textes changent.
- Vérifier que l'accord écrit de la Clinique Maison Bleue est archivé (page Réalisation : captures du site, photos de l'équipe floutées).

Polices Bricolage Grotesque et Figtree : SIL Open Font License 1.1 (licences dans `site/assets/fonts/`), hébergées sur le site.
