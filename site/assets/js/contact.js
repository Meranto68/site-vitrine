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

  // Arrivée depuis une autre page : formule (Offres), activité (page vétérinaires), points relevés (Tester mon site).
  // Seuls des codes connus sont acceptés : rien de ce qui est écrit dans l'adresse n'est recopié tel quel.
  const parametres = new URLSearchParams(`${location.search.slice(1)}&${location.hash.slice(1)}`);
  const formule = parametres.get("formule");
  if (formule === "A" || formule === "B") {
    const radio = form.querySelector(`input[name="formule"][value^="${formule} "]`);
    if (radio) radio.checked = true;
  }

  // Arrivée depuis une page logiciel : le sujet coche le bon choix et, pour une démo ou un essai, prépare le message.
  const SUJETS = {
    harmovet: { choix: "HarmoVet" },
    "demo-harmovet": { choix: "HarmoVet", message: "Je souhaite essayer la démo d'HarmoVet.\nNombre de personnes dans l'équipe : " },
    assistant: { choix: "Assistant compte rendu" },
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
    message: (v) => (v.trim().length >= 10 ? "" : "Décrivez votre besoin en quelques mots (10 caractères au moins)."),
  };

  function afficherErreur(id, texte) {
    const champ = document.getElementById(id);
    const zone = document.getElementById(`erreur-${id}`);
    champ.setAttribute("aria-invalid", texte ? "true" : "false");
    zone.textContent = texte;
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
    p.textContent = texte;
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

  function donnees() {
    const f = new FormData(form);
    const choix = String(f.get("formule") || "ne sait pas");
    const activite = String(f.get("activite") || "").trim();
    const message = `[Activité : ${activite}]\n${String(f.get("message")).trim()}`;
    return {
      nom_clinique: String(f.get("nom_clinique")).trim(),
      ville: String(f.get("ville")).trim(),
      site: String(f.get("site")).trim(),
      email: String(f.get("email")).trim(),
      message: choix === "ne sait pas" ? message : `[Formule : ${choix}]\n${message}`,
      consentement: f.get("consentement") === "on",
      piege: String(f.get("piege") || ""),
      duree_ms: Date.now() - ouvertLe,
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!verifier()) return;
    const d = donnees();
    if (!ADRESSE) {
      // Application pas encore branchée : e-mail prérempli.
      const corps = `Entreprise : ${d.nom_clinique} (${d.ville})\nSite : ${d.site || "aucun"}\n\n${d.message}`;
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Demande : ${d.nom_clinique}`)}&body=${encodeURIComponent(corps)}`;
      montrer(true, "Votre messagerie s'ouvre.", `Il reste à envoyer le message prérempli. Rien ne s'ouvre\u00a0? Copiez-le, puis envoyez-le à ${EMAIL}.`, boutonCopier(`À\u00a0: ${EMAIL}\nObjet\u00a0: Demande\u00a0: ${d.nom_clinique}\n\n${corps}`));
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
      montrer(false, "Envoi impossible.", `${j.message || "Une erreur est survenue."} Vous pouvez aussi écrire à ${EMAIL}.`);
    } catch {
      montrer(false, "Envoi impossible pour le moment.", `Vérifiez votre connexion, ou écrivez-nous directement à ${EMAIL}.`);
    }
    bouton.disabled = false;
    bouton.firstChild.textContent = "Envoyer ma demande ";
  });
})();
