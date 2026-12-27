// Formulaire de contact : vérifications dans la page, puis envoi à l'application Meranto (dossier + accusé de réception à valider).
// Si l'adresse de l'application n'est pas encore configurée, le formulaire ouvre un e-mail prérempli à la place.
(() => {
  // Adresse de l'application : voir assets/js/config.js.
  const ADRESSE = window.MERANTO_API ? `${window.MERANTO_API}/contactSite` : "";
  const EMAIL = "contact@meranto-studio.com";

  const form = document.getElementById("formulaireContact");
  const retour = document.getElementById("retour");
  const bouton = document.getElementById("envoyer");
  const ouvertLe = Date.now();

  // Code de parrainage tel qu'on le recopie (« p ab3cd4 », « AB3CD4 ») : même forme que dans l'application, « P- » et six caractères.
  // "" s'il en manque un : « P-AB3CD » est signalé, pas transformé en un autre code.
  function codeParrain(saisi) {
    const lu = String(saisi).toUpperCase().trim(), sansPrefixe = lu.replace(/^P[\s_–—-]+/, "");
    const brut = sansPrefixe.replace(/[\s_–—-]/g, "");
    const code = sansPrefixe === lu && brut.length === 7 && brut.startsWith("P") ? brut.slice(1) : brut;
    return /^[A-HJ-NP-Z2-9]{6}$/.test(code) ? `P-${code}` : "";
  }

  // Arrivée depuis une autre page : formule et options (Sites web), activité (page vétérinaires), points relevés (Tester mon site),
  // ou depuis le lien qu'un client a transmis (« contact.html#parrain=P-AB3CD4 »).
  // Seuls des codes connus sont acceptés : rien de ce qui est écrit dans l'adresse n'est recopié tel quel.
  const parametres = new URLSearchParams(`${location.search.slice(1)}&${location.hash.slice(1)}`);
  const formule = parametres.get("formule");
  if (formule === "A" || formule === "B") {
    const radio = form.querySelector(`input[name="formule"][value^="${formule} "]`);
    if (radio) radio.checked = true;
    // Options cochées sur la page Sites web (« Et avec ceci ? », options.js).
    const OPTIONS = { textes: "la rédaction des textes", fiche: "la fiche Google", page: "des pages en plus", referencement: "le référencement", langue: "une autre langue", suivi: "le suivi mensuel" };
    const choisies = [...new Set(parametres.getAll("options"))].filter((o) => Object.hasOwn(OPTIONS, o)).map((o) => OPTIONS[o]);
    if (choisies.length) {
      document.getElementById("message").value = `Avec : ${choisies.join(", ")}.\n`;
      document.getElementById("messageRepris").textContent = "Vos options sont reprises ici. Complétez ou effacez ce que vous voulez.";
      document.getElementById("messageRepris").hidden = false;
    }
  }

  const champCode = document.getElementById("codeParrain"), recommande = codeParrain(parametres.get("parrain") ?? "");
  if (recommande) {
    champCode.value = recommande;
    document.getElementById("aide-codeParrain").textContent = "Votre code est inscrit\u00a0: 10\u00a0% de remise sur votre site.";
  }
  // Recopié à la main : remis en forme dès qu'on quitte le champ.
  champCode.addEventListener("blur", () => { champCode.value = codeParrain(champCode.value) || champCode.value; });

  // Arrivée depuis une page logiciel : le sujet coche le bon choix et prépare le message (essai, ou formule et nombre choisis sous les prix).
  const compter = (nom, max, mot) => { const n = Number(parametres.get(nom)); return Number.isInteger(n) && n >= 1 && n <= max ? `${n} ${mot}${n > 1 ? "s" : ""}` : ""; };
  const personnes = compter("personnes", 60, "personne"), postes = compter("postes", 20, "poste");
  const formuleHarmoVet = { essentiel: "Essentiel", clinique: "Clinique" }[parametres.get("choix")];
  const payeeA = { an: "à l'année", mois: "au mois" }[parametres.get("rythme")] ?? "";
  const SUJETS = {
    harmovet: { choix: "HarmoVet", message: formuleHarmoVet && `Formule ${formuleHarmoVet}${payeeA && ` ${payeeA}`}${personnes && `, pour ${personnes}`}.\n` },
    assistant: { choix: "Assistant compte rendu", message: postes && `Assistant compte rendu${payeeA && ` ${payeeA}`}, pour ${postes}.\n` },
    "essai-assistant": { choix: "Assistant compte rendu", message: "Je souhaite essayer l'assistant compte rendu pendant 1 heure.\nLogiciel vétérinaire utilisé : " },
    "sur-mesure": { choix: "Sur mesure" },
  };
  const cleSujet = parametres.get("sujet") ?? "";
  const sujet = Object.hasOwn(SUJETS, cleSujet) ? SUJETS[cleSujet] : null;
  if (sujet) {
    const radio = [...form.querySelectorAll('input[name="formule"]')].find((r) => r.value === sujet.choix);
    if (radio) radio.checked = true;
    if (sujet.message) document.getElementById("message").value = sujet.message;
  }

  if (parametres.get("activite") === "clinique-veterinaire") document.getElementById("activite").value = "Clinique vétérinaire";
  const POINTS = {
    mobile: "la lecture sur téléphone", https: "l'adresse non sécurisée", contact: "le contact en un geste", vitesse: "la vitesse d'affichage",
    mentions: "les mentions légales", infos: "les informations à jour", date: "les dates dépassées", photos: "les photos",
    modifier: "les modifications difficiles à faire", fierte: "l'image générale du site",
  };
  const liste = (nom) => [...new Set((parametres.get(nom) || "").split(","))].filter((c) => Object.hasOwn(POINTS, c)).map((c) => POINTS[c]).join(", ");
  const repris = [["À revoir sur mon site", liste("points")], ["À vérifier", liste("verifier")]].filter(([, l]) => l).map(([t, l]) => `${t}\u00a0: ${l}.`);
  if (repris.length) {
    document.getElementById("message").value = `${repris.join("\n")}\n\n`;
    document.getElementById("messageRepris").hidden = false;
  }

  // Dates réelles à côté des délais (« au plus tard mardi 22 décembre »).
  if (window.MerantoCalendrier) {
    const { aujourdhui, ajouter, formater } = window.MerantoCalendrier;
    for (const el of document.querySelectorAll("[data-delai]")) {
      el.textContent = `Au plus tard le ${formater(ajouter(aujourdhui(), Number(el.dataset.delai)))}`;
      el.hidden = false;
    }
  }

  const champs = {
    nomClinique: (v) => (v.trim().length >= 2 ? "" : "Indiquez le nom de votre entreprise."),
    activite: (v) => (v.trim().length >= 2 ? "" : "Indiquez votre activité, par exemple « boulangerie »."),
    ville: (v) => (v.trim() ? "" : "Indiquez la ville."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Indiquez une adresse e-mail valide, par exemple nom@exemple.fr."),
    site: (v) => (!v.trim() || /^https?:\/\/[^\s.]+\.[^\s]+$/.test(v.trim()) ? "" : "Indiquez l'adresse complète, qui commence par https://"),
    codeParrain: (v) => (!v.trim() || codeParrain(v) ? "" : "Un code ressemble à P-AB3CD4. Vérifiez-le, ou laissez ce champ vide."),
    message: (v) => (v.trim().length >= 10 ? "" : "Décrivez votre besoin en quelques mots (10 caractères au moins)."),
  };

  // Un « : », un « % » ou un guillemet ne passe jamais seul à la ligne.
  const typo = (texte) => texte.replace(/ (?=[:;?!%»])/g, "\u00a0").replace(/« /g, "«\u00a0");

  function afficherErreur(id, texte) {
    const champ = document.getElementById(id);
    const zone = document.getElementById(`erreur-${id}`);
    champ.setAttribute("aria-invalid", texte ? "true" : "false");
    zone.textContent = typo(texte);
    zone.hidden = !texte;
  }

  function verifier() {
    let premier = null;
    for (const [id, regle] of Object.entries(champs)) {
      const texte = regle(document.getElementById(id).value);
      afficherErreur(id, texte);
      if (texte && !premier) premier = id;
    }
    const consent = document.getElementById("consentement");
    afficherErreur("consentement", consent.checked ? "" : "Cochez la case pour que nous puissions vous répondre.");
    if (!consent.checked && !premier) premier = "consentement";
    if (premier) document.getElementById(premier).focus();
    return !premier;
  }

  // Une erreur disparaît dès que le champ est corrigé.
  for (const id of Object.keys(champs)) {
    document.getElementById(id).addEventListener("blur", (e) => {
      if (e.target.getAttribute("aria-invalid") === "true") afficherErreur(id, champs[id](e.target.value));
    });
  }

  function montrer(ok, titre, texte, action) {
    retour.className = `formulaire-retour${ok ? "" : " erreur"}`;
    retour.innerHTML = "";
    const t = document.createElement("strong");
    t.textContent = titre;
    const p = document.createElement("p");
    p.textContent = typo(texte);
    retour.append(t, p);
    if (action) retour.append(action);
    retour.hidden = false;
    retour.focus();
  }

  // Sans messagerie installée, rien ne s'ouvre : le texte peut être copié.
  function boutonCopier(texteComplet) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "button button-secondary";
    b.textContent = "Copier le message";
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(texteComplet);
        b.textContent = "Message copié";
      } catch {
        // Copie refusée par le navigateur : on affiche le texte, prêt à être sélectionné.
        const zone = document.createElement("textarea");
        zone.readOnly = true;
        zone.rows = 8;
        zone.value = texteComplet;
        zone.setAttribute("aria-label", "Message à copier");
        b.replaceWith(zone);
        zone.focus();
        zone.select();
      }
    });
    return b;
  }

  const lire = (nom) => String(new FormData(form).get(nom) ?? "").trim();

  function donnees() {
    const choix = lire("formule"), formule = /^[AB] /.test(choix) ? choix[0] : "";
    return {
      nom_clinique: lire("nom_clinique"),
      activite: lire("activite"),
      ville: lire("ville"),
      site: lire("site"),
      email: lire("email"),
      formule,
      code_parrain: codeParrain(lire("code_parrain")),
      // L'application ne connaît que les formules A et B : un logiciel ou un outil sur mesure est annoncé en tête du message.
      message: formule || choix === "ne sait pas" ? lire("message") : `[Demande : ${choix}]\n${lire("message")}`,
      consentement: lire("consentement") === "on",
      piege: lire("piege"),
      duree_ms: Date.now() - ouvertLe,
    };
  }

  /** La même demande, écrite dans un e-mail : tant que l'application n'est pas branchée, ou si elle ne répond pas. */
  function enEmail() {
    const choix = lire("formule"), code = codeParrain(lire("code_parrain"));
    const lignes = [`Entreprise : ${lire("nom_clinique")} (${lire("ville")})`, `Activité : ${lire("activite")}`, `Site : ${lire("site") || "aucun"}`];
    if (choix !== "ne sait pas") lignes.push(`${/^[AB] /.test(choix) ? "Formule" : "Demande"} : ${choix}`);
    if (code) lignes.push(`Code de parrainage : ${code}`);
    const objet = `Demande : ${lire("nom_clinique")}`, corps = `${lignes.join("\n")}\n\n${lire("message")}`;
    return {
      lien: `mailto:${EMAIL}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`,
      texte: `À : ${EMAIL}\nObjet : ${objet}\n\n${corps}`,
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!verifier()) return;
    const d = donnees(), courriel = enEmail();
    if (!ADRESSE) {
      // Application pas encore branchée : e-mail prérempli.
      location.href = courriel.lien;
      montrer(true, "Votre messagerie s'ouvre.", `Il reste à envoyer le message prérempli. Rien ne s'ouvre ? Copiez-le, puis envoyez-le à ${EMAIL}.`, boutonCopier(courriel.texte));
      return;
    }
    bouton.disabled = true;
    bouton.firstChild.textContent = "Envoi en cours… ";
    try {
      const r = await fetch(ADRESSE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        form.querySelectorAll("input, textarea, button").forEach((el) => { el.disabled = true; });
        bouton.firstChild.textContent = "Demande envoyée ";
        montrer(true, "C'est envoyé.", j.message || "Nous vous répondons par e-mail sous 24 heures ouvrées.");
        return;
      }
      montrer(false, "Envoi impossible.", `${j.message || "Une erreur est survenue."} Vous pouvez aussi copier votre demande et l'envoyer à ${EMAIL}.`, boutonCopier(courriel.texte));
    } catch {
      montrer(false, "Envoi impossible pour le moment.", `Vérifiez votre connexion et réessayez, ou copiez votre demande et envoyez-la à ${EMAIL}.`, boutonCopier(courriel.texte));
    }
    bouton.disabled = false;
    bouton.firstChild.textContent = "Envoyer ma demande ";
  });
})();
