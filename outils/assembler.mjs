// Assemble les pages du site : src/pages/*.html + gabarit commun (en-tête, pied de page) → site/*.html.
// Aucune dépendance : « node outils/assembler.mjs » (ou « npm run construire »). Le dossier site/ est ce qu'on envoie chez l'hébergeur.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const URL_SITE = "https://meranto-studio.com";
const lire = (chemin) => readFileSync(join(racine, chemin), "utf8");
// <!--si-appli-->A<!--sinon-->B<!--fin--> : A quand le formulaire est relié à l'application Meranto, B sinon. <!--si-mesure--> : pareil pour
// le comptage des visites. Les deux adresses sont dans site/assets/js/config.js. Les pages légales disent ainsi toujours ce que le site fait vraiment.
const branche = (nom) => new RegExp(`${nom} = "[^"]+"`).test(lire("site/assets/js/config.js"));
const BRANCHES = { appli: branche("ADRESSE_REELLE"), mesure: branche("MESURE_REELLE") };
const selonAppli = (html) => html.replace(/<!--si-(appli|mesure)-->([\s\S]*?)<!--sinon-->([\s\S]*?)<!--fin-->/g, (_, quoi, avec, sans) => (BRANCHES[quoi] ? avec : sans));
const gabarit = lire("src/gabarit.html");
const entete = lire("src/partials/entete.html");
// Démo d'HarmoVet, la même sur deux pages : {{demo}}. "tuto": true dans le bloc meta (page HarmoVet) : la présentation de l'appli
// s'ouvre à l'arrivée, et le choix de la formule passe sous le cadre pour qu'elle se voie sans défiler.
const [demoDebut, demoBarre, demoCadre, demoSuite] = lire("src/partials/demo.html").trim().split(/<!--(?:barre|cadre|suite)-->\n/);
const demo = (tuto) => (tuto ? [demoDebut, demoCadre, demoBarre, demoSuite] : [demoDebut, demoBarre, demoCadre, demoSuite]).join("").replaceAll("{{tuto}}", tuto ? "&amp;tuto=1" : "");
const pied = selonAppli(lire("src/partials/pied.html"));

const URL_LOGO = `${URL_SITE}/assets/logos/icone-512.png`;
const ID_ORGANISATION = `${URL_SITE}/#organisation`;
// Image de partage par défaut (réseaux sociaux, messageries). Une page peut avoir la sienne : "image" et "imageAlt" dans son bloc meta.
const IMAGE_DEFAUT = "assets/img/og-image.png";
const IMAGE_DEFAUT_ALT = "Le désordre, on s'en occupe. Logiciels, outils sur mesure et sites web, Meranto Studio";

/** Ajoute « ?v=empreinte » aux feuilles de style, aux scripts et à la vidéo : après une mise à jour, les navigateurs
 *  rechargent les fichiers modifiés au lieu de garder l'ancienne version en cache (7 jours chez l'hébergeur). */
const empreintes = new Map();
function versionner(html) {
  return html.replace(/(["'])(assets\/(?:css|js|video)\/[\w.-]+\.(?:css|js|mp4|webp))\1/g, (tout, guillemet, chemin) => {
    if (!empreintes.has(chemin)) {
      empreintes.set(chemin, createHash("sha256").update(readFileSync(join(racine, "site", chemin))).digest("hex").slice(0, 8));
    }
    return `${guillemet}${chemin}?v=${empreintes.get(chemin)}${guillemet}`;
  });
}

/** Date de dernière modification d'une page (pour le plan du site) : celle du dernier commit qui l'a touchée,
 *  ou aujourd'hui si elle a des modifications pas encore enregistrées. Sans Git, pas de date. */
function derniereModification(chemin) {
  try {
    const options = { cwd: racine, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
    const enCours = execFileSync("git", ["status", "--porcelain", "--", chemin], options).trim();
    if (enCours) return new Date().toISOString().slice(0, 10);
    return execFileSync("git", ["log", "-1", "--format=%cs", "--", chemin], options).trim() || null;
  } catch {
    return null;
  }
}

const texte = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const echapper = (valeur) => valeur.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Les prix viennent du calculateur (site/assets/js/calcul.js) : un seul endroit à changer pour les données lues par les moteurs.
const PRIX = Function(`return ${lire("site/assets/js/calcul.js").match(/const PRIX = (\{[\s\S]*?\n  \});/)[1]}`)();
const offre = (nom, prix, unite) => ({
  "@type": "Offer",
  name: nom,
  price: prix,
  priceCurrency: "EUR",
  priceSpecification: { "@type": "UnitPriceSpecification", price: prix, priceCurrency: "EUR", unitCode: unite },
  seller: { "@id": ID_ORGANISATION },
});
// Codes d'unité : MON = par mois, ANN = par an.
const LOGICIELS = {
  harmovet: {
    "@type": "WebApplication",
    "@id": `${URL_SITE}/harmovet.html#logiciel`,
    name: "HarmoVet",
    description: "Application en ligne de gestion d'équipe pour cliniques vétérinaires : planning, congés, heures, pharmacie, procédures, tâches et messages.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Tous (navigateur web)",
    audience: { "@type": "BusinessAudience", audienceType: "Cliniques vétérinaires" },
    featureList: ["Planning", "Hospit", "Congés et absences", "Heures supplémentaires et récupération", "Tâches", "Objectifs", "Statistiques", "Messages", "Pharmacie", "Stock", "Procédures", "Réunions et entretiens", "Recrutement"],
    offers: Object.values(PRIX.harmovet).filter((f) => f.mois).flatMap((f) => [
      offre(`Formule ${f.nom}, au mois, ${PRIX.harmovet.compris} utilisateurs compris`, f.mois, "MON"),
      offre(`Formule ${f.nom}, à l'année, ${PRIX.harmovet.compris} utilisateurs compris`, f.an, "ANN"),
    ]),
  },
  assistant: {
    "@type": "SoftwareApplication",
    "@id": `${URL_SITE}/assistant-compte-rendu.html#logiciel`,
    name: "Assistant compte rendu Meranto Studio",
    description: "Logiciel qui écoute la consultation vétérinaire, rédige l'anamnèse et l'examen clinique, et remplit la fiche du logiciel vétérinaire : seul dans VetoPartner, avec un collage guidé dans les autres. Le vétérinaire relit et valide.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Windows 10, Windows 11",
    audience: { "@type": "BusinessAudience", audienceType: "Vétérinaires" },
    offers: [offre(`Licence pour un poste, au mois, engagement de ${PRIX.assistant.engagement} mois`, PRIX.assistant.mois, "MON"), offre("Licence pour un poste, à l'année", PRIX.assistant.an, "ANN")],
  },
};

/** Données structurées (lues par les moteurs de recherche), au format JSON-LD. */
function donneesStructurees(meta, contenu, chemin, modifie) {
  const blocs = [];
  if (meta.nav === "accueil") {
    blocs.push({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ID_ORGANISATION,
      name: "Meranto Studio",
      url: `${URL_SITE}/`,
      logo: URL_LOGO,
      email: "contact@meranto-studio.com",
      description: "Meranto Studio crée des sites web et des outils sur mesure pour tous les métiers (artisans, commerces, cabinets), et des logiciels pour les cliniques vétérinaires (HarmoVet, assistant compte rendu).",
      areaServed: { "@type": "Country", name: "France" },
      knowsAbout: ["Création et refonte de sites web", "Application métier sur mesure", "Logiciel de planning pour clinique vétérinaire", "Compte rendu de consultation vétérinaire"],
      contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: "contact@meranto-studio.com", availableLanguage: "French" },
    });
    blocs.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Meranto Studio",
      url: `${URL_SITE}/`,
      inLanguage: "fr-FR",
      publisher: { "@id": ID_ORGANISATION },
    });
  }
  // Fil d'Ariane, pour les moteurs seulement : le nom de la page ("fil") et, au besoin, sa page parente ("parent": ["HarmoVet", "harmovet.html"]).
  if (meta.fil && meta.indexer !== false) {
    const etapes = [{ name: "Accueil", item: `${URL_SITE}/` }, ...(meta.parent ? [{ name: meta.parent[0], item: `${URL_SITE}/${meta.parent[1]}` }] : []), { name: meta.fil, item: `${URL_SITE}/${chemin}` }];
    blocs.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: etapes.map((e, i) => ({ "@type": "ListItem", position: i + 1, ...e })),
    });
  }
  if (meta.logiciel) {
    blocs.push({
      "@context": "https://schema.org",
      ...LOGICIELS[meta.logiciel],
      url: `${URL_SITE}/${chemin}`,
      image: `${URL_SITE}/${IMAGE_DEFAUT}`,
      inLanguage: "fr-FR",
      ...(modifie ? { dateModified: modifie } : {}),
      publisher: { "@type": "Organization", "@id": ID_ORGANISATION, name: "Meranto Studio", url: `${URL_SITE}/` },
    });
  } else if (meta.service) {
    blocs.push({
      "@context": "https://schema.org",
      "@type": "Service",
      name: meta.service,
      description: meta.description,
      url: `${URL_SITE}/${chemin}`,
      areaServed: { "@type": "Country", name: "France" },
      availableChannel: { "@type": "ServiceChannel", serviceUrl: `${URL_SITE}/contact.html` },
      provider: { "@type": "Organization", "@id": ID_ORGANISATION, name: "Meranto Studio", url: `${URL_SITE}/` },
    });
  }
  if (meta.video) {
    const v = meta.video;
    blocs.push({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: v.titre,
      description: v.texte,
      thumbnailUrl: `${URL_SITE}/${v.image}`,
      contentUrl: `${URL_SITE}/${v.fichier}`,
      uploadDate: `${v.date}T12:00:00+01:00`,
      duration: v.duree,
      inLanguage: "fr-FR",
      publisher: { "@id": ID_ORGANISATION },
    });
  }
  if (meta.faq) {
    // Questions et réponses tirées de la page elle-même : toujours identiques à ce qui est affiché.
    const questions = [...contenu.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<div>([\s\S]*?)<\/div>/g)].map((m) => ({
      "@type": "Question",
      name: texte(m[1]),
      acceptedAnswer: { "@type": "Answer", text: texte(m[2]) },
    }));
    if (questions.length > 0) blocs.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions });
  }
  return blocs.map((b) => `<script type="application/ld+json">${JSON.stringify(b).replace(/</g, "\\u003c")}</script>`).join("\n  ");
}

/** Fin de page, la même partout : une phrase, un bouton, le clavier. Textes dans le bloc meta ("fin": {titre, texte, lien, bouton}). */
const finDePage = (f) => `
    <section class="fin" aria-labelledby="finTitre">
      <div class="container fin-grille">
        <div>
          <h2 id="finTitre">${f.titre}</h2>
          <p>${f.texte}</p>
          <a class="button button-primary" href="${f.lien}">${f.bouton}</a>
        </div>
        <img src="assets/img/accueil/clavier.webp" alt="" width="1200" height="600" loading="lazy">
      </div>
    </section>
`;

/** Espaces insécables du français (avant : ; ? ! » € %, après « et dans « 1 068 »), dans le texte seulement, jamais dans les balises ni les scripts. */
const insecables = (html) => html.replace(/>[^<]+/g, (t) => t.replace(/ ([:;?!»€%])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (\d{3})(?!\d)/g, "$1\u00a0$2"));

const pages = [];
for (const fichier of readdirSync(join(racine, "src/pages")).filter((f) => f.endsWith(".html")).sort()) {
  const brut = lire(`src/pages/${fichier}`);
  const m = brut.match(/^<!--meta\s+([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${fichier} : bloc <!--meta {...} --> absent`);
  const meta = JSON.parse(m[1]);
  for (const cle of ["titre", "description"]) if (!meta[cle]) throw new Error(`${fichier} : « ${cle} » manquant`);
  const modifie = derniereModification(`src/pages/${fichier}`);
  // {{maj}} dans une page : la date de sa dernière modification, écrite en toutes lettres.
  const dateLongue = new Date(`${modifie ?? new Date().toISOString().slice(0, 10)}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const contenu = insecables(selonAppli(brut.slice(m[0].length)).replaceAll("{{maj}}", dateLongue).replace("{{demo}}", demo(meta.tuto)) + (meta.fin ? finDePage(meta.fin) : ""));
  // Lien de la page courante dans le menu : aria-current="page".
  const enteteActif = entete.replace(new RegExp(`data-nav="${meta.nav ?? "aucun"}"`, "g"), `data-nav="${meta.nav}" aria-current="page"`);
  const chemin = fichier === "index.html" ? "" : fichier;
  const indexable = meta.indexer !== false;
  const adresse = `${URL_SITE}/${chemin}`;
  const html = gabarit
    .replaceAll("{{titre}}", meta.titre)
    .replaceAll("{{description}}", meta.description)
    // Une page exclue des moteurs (404) n'annonce pas d'adresse officielle.
    .replace("{{canonique}}", indexable ? `<link rel="canonical" href="${adresse}">` : "")
    .replace("{{ogurl}}", indexable ? `<meta property="og:url" content="${adresse}">` : "")
    .replace("{{image}}", `${URL_SITE}/${meta.image ?? IMAGE_DEFAUT}`)
    .replace("{{imagealt}}", echapper(meta.imageAlt ?? IMAGE_DEFAUT_ALT))
    .replace("{{donnees}}", donneesStructurees(meta, contenu, chemin, modifie))
    .replace("{{base}}", meta.base ? `<base href="${meta.base}">` : "")
    .replaceAll("{{robots}}", indexable ? "index, follow" : "noindex, follow")
    .replace("{{entete}}", enteteActif)
    .replace("{{pied}}", pied)
    .replace("{{contenu}}", contenu)
    .replace("{{styles}}", (meta.styles ?? []).map((f) => `<link rel="stylesheet" href="assets/css/${f}">`).join("\n  "))
    .replace("{{scripts}}", (meta.scripts ?? []).map((s) => `<script src="assets/js/${s}" defer></script>`).join("\n  "));
  const vides = [...contenu.matchAll(/class="a-completer">([^<]+)</g)].map((v) => v[1]);
  if (vides.length) console.warn(`À compléter avant publication, src/pages/${fichier} : ${vides.join(" ")}`);
  if (/\{\{[a-z]+\}\}/.test(html)) throw new Error(`${fichier} : variable du gabarit non remplacée`);
  writeFileSync(join(racine, "site", fichier), versionner(html));
  if (indexable) pages.push({ chemin, modifie, titre: meta.titre.replace(/ · Meranto Studio$/, ""), description: meta.description });
}

// Plan du site : l'accueil d'abord, puis les autres pages.
pages.sort((a, b) => (a.chemin === "" ? -1 : b.chemin === "" ? 1 : a.chemin.localeCompare(b.chemin)));
writeFileSync(join(racine, "site/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${URL_SITE}/${p.chemin}</loc>${p.modifie ? `<lastmod>${p.modifie}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
// Tous les robots sont admis, y compris ceux des IA (ChatGPT, Claude, Perplexity, Gemini…) : c'est ce qui permet d'être cité dans leurs réponses.
writeFileSync(join(racine, "site/robots.txt"), `# Moteurs de recherche et assistants IA bienvenus.
User-agent: *
Allow: /

Sitemap: ${URL_SITE}/sitemap.xml
`);

// llms.txt : un résumé du site en texte simple pour les assistants IA. Google n'en tient pas compte ; d'autres outils peuvent le lire.
const parChemin = new Map(pages.map((p) => [p.chemin, p]));
const lien = (chemin) => { const p = parChemin.get(chemin); return `- [${p.titre}](${URL_SITE}/${chemin}) : ${p.description}`; };
const h = PRIX.harmovet, a = PRIX.assistant;
writeFileSync(join(racine, "site/llms.txt"), `# Meranto Studio

> Meranto Studio crée des sites web et des outils sur mesure pour tous les métiers (artisans, commerces, cabinets), et des logiciels pour les cliniques vétérinaires, partout en France. Tout se fait par écrit : contact@meranto-studio.com.

## Prix (TTC)

- HarmoVet, gestion d'équipe pour clinique vétérinaire : Essentiel ${h.essentiel.mois} € par mois (${h.essentiel.an} € par an), Clinique ${h.clinique.mois} € par mois (${h.clinique.an} € par an), ${h.compris} utilisateurs compris, puis ${h.parGroupe.mois} € par mois (${h.parGroupe.an} € par an) par groupe de ${h.groupe}. Démo sans compte : la vraie application, en formule Essentiel ou Clinique.
- Assistant compte rendu pour vétérinaires : ${a.mois} € par mois (engagement de ${a.engagement} mois) ou ${a.an} € par an, par poste. Essai gratuit d'une heure. Plusieurs IA peuvent être connectées, même gratuites avec leurs limites (Gemini, Mistral, GitHub Copilot, OpenRouter), ou avec un abonnement (ChatGPT, Claude, Grok).
- Sites web et outils sur mesure, tous métiers : sur devis, envoyé sous 48 heures ouvrées.

## Sites web

${["offres.html", "exemple.html", "site-web-veterinaire.html", "tester-mon-site.html", "faq.html"].map(lien).join("\n")}

## Outils sur mesure et logiciels

${["sur-mesure.html", "harmovet.html", "demo-harmovet.html", "assistant-compte-rendu.html", "tarifs.html"].map(lien).join("\n")}

## Contact

${lien("contact.html")}
`);
console.log(`${String(pages.length)} pages indexables assemblées dans site/`);
