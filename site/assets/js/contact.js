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

  // Code de parrainage tel qu'on le recopie (« p ab3cd4 », « AB3CD4 ») : même règle que l'application. "" s'il est incomplet.
  function codeParrain(saisi) {
    const brut = String(saisi).toUpperCase().replace(/[\s_–—-]/g, "");
    const code = brut.length === 7 && brut.startsWith("P") ? brut.slice(1) : brut;
    return /^[A-HJ-NP-Z2-9]{6}$/.test(code) ? `P-${code}` : "";
  }

  // Arrivée depuis une autre page : formule (Offres), activité (page vétérinaires), points relevés (Tester mon site),
  // ou depuis le lien donné par un client (« contact.html#parrain=P-AB3CD4 »).
  // Seuls des codes connus sont acceptés : rien de ce qui est écrit dans l'adresse n'est recopié tel quel.
  const parametres = new URLSearchParams(`${location.search.slice(1)}&${location.hash.slice(1)}`);
  const formule = parametres.get("formule");
  if (formule === "A" || formule === "B") {
    const radio = form.querySelector(`input[name="formule"][value^="${formule} "]`);
    if (radio) radio.checked = true;
  }

  const recommande = codeParrain(parametres.get("parrain") || "");
  if (recommande) {
    document.getElementById("codeParrain").value = recommande;
    document.getElementById("aide-codeParrain").textContent = "Votre code est déjà inscrit\u00a0: 10\u00a0% de remise sur votre devis.";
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
    // Un « : » ou un « % » ne passe jamais seul à la ligne suivante.
    p.textContent = texte.replace(/ (?=[:;?!%»])/g, "\u00a0").replace(/« /g, "«\u00a0");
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
    const lire = (nom) => String(f.get(nom) || "").trim();
    return {
      nom_clinique: lire("nom_clinique"),
      activite: lire("activite"),
      ville: lire("ville"),
      site: lire("site"),
      email: lire("email"),
      formule: /^[AB] /.test(lire("formule")) ? lire("formule")[0] : "",
      code_parrain: codeParrain(lire("code_parrain")),
      message: lire("message"),
      consentement: f.get("consentement") === "on",
      piege: lire("piege"),
      duree_ms: Date.now() - ouvertLe,
    };
  }

  // La même demande, écrite dans un e-mail : l'application la lit et la reconnaît aussi.
  function enEmail(d) {
    const lignes = [
      `Entreprise : ${d.nom_clinique} (${d.ville})`,
      `Activité : ${d.activite}`,
      `Site : ${d.site || "aucun"}`,
      ...(d.formule ? [`Formule : ${d.formule}`] : []),
      ...(d.code_parrain ? [`Code de parrainage : ${d.code_parrain}`] : []),
    ];
    const objet = `Demande de devis : ${d.nom_clinique}`;
    const corps = `${lignes.join("\n")}\n\n${d.message}`;
    return {
      lien: `mailto:${EMAIL}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`,
      texte: `À\u00a0: ${EMAIL}\nObjet\u00a0: ${objet}\n\n${corps}`,
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!verifier()) return;
    const d = donnees();
    if (!ADRESSE) {
      // Application pas encore branchée : e-mail prérempli.
      const courriel = enEmail(d);
      location.href = courriel.lien;
      montrer(true, "Votre messagerie s'ouvre.", `Il reste à envoyer le message prérempli. Rien ne s'ouvre\u00a0? Copiez-le, puis envoyez-le à ${EMAIL}.`, boutonCopier(courriel.texte));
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
      montrer(false, "Envoi impossible.", `${j.message || "Une erreur est survenue."} Vous pouvez aussi copier votre demande et l'envoyer à ${EMAIL}.`, boutonCopier(enEmail(d).texte));
    } catch {
      montrer(false, "Envoi impossible pour le moment.", `Vérifiez votre connexion et réessayez, ou copiez votre demande et envoyez-la à ${EMAIL}.`, boutonCopier(enEmail(d).texte));
    }
    bouton.disabled = false;
    bouton.firstChild.textContent = "Envoyer ma demande ";
  });
})();
