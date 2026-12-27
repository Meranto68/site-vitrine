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
const gabarit = lire("src/gabarit.html");
const entete = lire("src/partials/entete.html");
const pied = lire("src/partials/pied.html");

const URL_LOGO = `${URL_SITE}/assets/logos/icone-512.png`;
const ID_ORGANISATION = `${URL_SITE}/#organisation`;
// Image de partage par défaut (réseaux sociaux, messageries). Une page peut avoir la sienne : "image" et "imageAlt" dans son bloc meta.
const IMAGE_DEFAUT = "assets/img/og-image.png";
const IMAGE_DEFAUT_ALT = "Qu'est-ce qui vous fait perdre du temps ? Les quatre activités de Meranto Studio : HarmoVet, assistant compte rendu, outil sur mesure, site web";

/** Ajoute « ?v=empreinte » aux feuilles de style et scripts : après une mise à jour, les navigateurs
 *  rechargent les fichiers modifiés au lieu de garder l'ancienne version en cache (7 jours chez l'hébergeur). */
const empreintes = new Map();
function versionner(html) {
  return html.replace(/(["'])(assets\/(?:css|js)\/[\w.-]+\.(?:css|js))\1/g, (tout, guillemet, chemin) => {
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

/** Données structurées (lues par les moteurs de recherche), au format JSON-LD. */
function donneesStructurees(meta, contenu, chemin) {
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
      description: meta.description,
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
  // Fil d'Ariane : repris du fil affiché en haut de la page (Accueil / Nom de la page).
  const fil = contenu.match(/<p class="fil"><a href="\.\/">Accueil<\/a>([\s\S]*?)<\/p>/);
  if (fil && meta.indexer !== false) {
    const nom = texte(fil[1]).replace(/^\/\s*/, "");
    blocs.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: `${URL_SITE}/` },
        { "@type": "ListItem", position: 2, name: nom, item: `${URL_SITE}/${chemin}` },
      ],
    });
  }
  if (meta.service) {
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

/** Espaces insécables du français (avant : ; ? ! » € % et après «), dans le texte seulement, jamais dans les balises ni les scripts. */
const insecables = (html) => html.replace(/>[^<]+/g, (t) => t.replace(/ ([:;?!»€%])/g, "\u00a0$1").replace(/« /g, "«\u00a0"));

const pages = [];
for (const fichier of readdirSync(join(racine, "src/pages")).filter((f) => f.endsWith(".html")).sort()) {
  const brut = lire(`src/pages/${fichier}`);
  const m = brut.match(/^<!--meta\s+([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${fichier} : bloc <!--meta {...} --> absent`);
  const meta = JSON.parse(m[1]);
  for (const cle of ["titre", "description"]) if (!meta[cle]) throw new Error(`${fichier} : « ${cle} » manquant`);
  const contenu = insecables(brut.slice(m[0].length));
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
    .replace("{{donnees}}", donneesStructurees(meta, contenu, chemin))
    .replace("{{base}}", meta.base ? `<base href="${meta.base}">` : "")
    .replaceAll("{{robots}}", indexable ? "index, follow" : "noindex, follow")
    .replace("{{entete}}", enteteActif)
    .replace("{{pied}}", pied)
    .replace("{{contenu}}", contenu)
    .replace("{{styles}}", (meta.styles ?? []).map((f) => `<link rel="stylesheet" href="assets/css/${f}">`).join("\n  "))
    .replace("{{scripts}}", (meta.scripts ?? []).map((s) => `<script src="assets/js/${s}" defer></script>`).join("\n  "));
  if (/\{\{[a-z]+\}\}/.test(html)) throw new Error(`${fichier} : variable du gabarit non remplacée`);
  writeFileSync(join(racine, "site", fichier), versionner(html));
  if (indexable) pages.push({ chemin, modifie: derniereModification(`src/pages/${fichier}`) });
}

// Plan du site : l'accueil d'abord, puis les autres pages.
pages.sort((a, b) => (a.chemin === "" ? -1 : b.chemin === "" ? 1 : a.chemin.localeCompare(b.chemin)));
writeFileSync(join(racine, "site/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${URL_SITE}/${p.chemin}</loc>${p.modifie ? `<lastmod>${p.modifie}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
writeFileSync(join(racine, "site/robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${URL_SITE}/sitemap.xml\n`);
console.log(`${String(pages.length)} pages indexables assemblées dans site/`);
