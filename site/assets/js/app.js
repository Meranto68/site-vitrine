// Comportements communs : panneau « Adapter l'affichage », menu sur petit écran.
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  // ---------- Adapter l'affichage (préférences : preferences.js) ----------
  const affichage = window.MerantoAffichage;
  const accessToggle = $("accessToggle"), accessPanel = $("accessPanel"), accessForm = $("accessForm");
  const PROFILS = {
    grand: { taille: 130, contraste: true, curseur: true },
    lecture: { police: true, espace: true, liens: true },
    calme: { doux: true, calme: true },
  };
  let prefs = affichage.lire();
  let ouvreur = accessToggle;

  // Règle de lecture : une bande claire, le reste de la page un peu assombri.
  const regle = document.createElement("div");
  regle.className = "regle-lecture";
  regle.setAttribute("aria-hidden", "true");
  regle.hidden = true;
  // Le panneau et la règle sortent de <body> : ils restent ainsi collés à la fenêtre (body sert de repère aux mises en page).
  root.append(regle, accessPanel);
  const placerRegle = (y) => regle.style.setProperty("--y", `${Math.round(y)}px`);
  const suivrePointeur = (e) => { if (prefs.regle) placerRegle(e.clientY); };
  window.addEventListener("pointermove", suivrePointeur, { passive: true });
  window.addEventListener("pointerdown", suivrePointeur, { passive: true });
  document.addEventListener("focusin", (e) => { if (prefs.regle && e.target.matches(":focus-visible")) { const r = e.target.getBoundingClientRect(); placerRegle(r.top + r.height / 2); } });

  const montrerPrefs = () => {
    affichage.appliquer(prefs);
    for (const [k, v] of Object.entries(prefs)) {
      const champ = accessForm.elements[k];
      if (!champ) continue;
      if (k === "theme") champ.value = v; else champ.checked = v;
    }
    $("textSizeValue").textContent = `${prefs.taille} %`;
    $("decreaseText").disabled = prefs.taille <= 100;
    $("increaseText").disabled = prefs.taille >= 200;
    for (const b of accessForm.querySelectorAll("[data-profil]")) b.setAttribute("aria-pressed", String(Object.entries(PROFILS[b.dataset.profil]).every(([k, v]) => (k === "taille" ? prefs.taille >= v : prefs[k] === v))));
    if (regle.hidden && prefs.regle) placerRegle(window.innerHeight * .4);
    regle.hidden = !prefs.regle;
    const n = Object.entries(prefs).filter(([k, v]) => k !== "theme" && v !== affichage.DEPART[k]).length;
    $("accessCompte").hidden = !n;
    $("accessCompte").textContent = String(n);
    accessToggle.setAttribute("aria-label", n ? `Adapter l'affichage (${n} réglage${n > 1 ? "s" : ""} actif${n > 1 ? "s" : ""})` : "Adapter l'affichage");
    $("resetAccess").disabled = !n && prefs.theme === "auto";
  };
  const changer = (x) => {
    prefs = { ...prefs, ...x };
    affichage.garder(prefs);
    montrerPrefs();
  };

  accessForm.addEventListener("change", (e) => { const c = e.target; changer({ [c.name]: c.type === "checkbox" ? c.checked : c.value }); });
  accessForm.addEventListener("submit", (e) => e.preventDefault());
  $("increaseText").addEventListener("click", () => changer({ taille: Math.min(200, prefs.taille + 10) }));
  $("decreaseText").addEventListener("click", () => changer({ taille: Math.max(100, prefs.taille - 10) }));
  $("resetAccess").addEventListener("click", () => { changer({ ...affichage.DEPART }); $("accessTitle").focus({ preventScroll: true }); });
  // Un raccourci pressé une seconde fois se retire.
  for (const b of accessForm.querySelectorAll("[data-profil]")) {
    b.addEventListener("click", () => {
      const profil = PROFILS[b.dataset.profil], actif = b.getAttribute("aria-pressed") === "true";
      changer(actif ? Object.fromEntries(Object.keys(profil).map((k) => [k, affichage.DEPART[k]])) : profil);
    });
  }

  const ouvrirPanneau = (bouton) => {
    ouvreur = bouton;
    accessPanel.hidden = false;
    accessToggle.setAttribute("aria-expanded", "true");
    $("accessTitle").focus({ preventScroll: true });
  };
  const fermerPanneau = () => {
    accessPanel.hidden = true;
    accessToggle.setAttribute("aria-expanded", "false");
    ouvreur.focus({ preventScroll: true });
  };
  accessToggle.addEventListener("click", () => (accessPanel.hidden ? ouvrirPanneau(accessToggle) : fermerPanneau()));
  $("accessFermer").addEventListener("click", fermerPanneau);
  for (const b of document.querySelectorAll("[data-ouvrir-affichage]")) b.addEventListener("click", () => ouvrirPanneau(b));

  // ---------- Menu sur petit écran ----------
  const menuToggle = $("menuToggle");
  const menu = $("menuPrincipal");
  const fermerMenu = () => { menuToggle.setAttribute("aria-expanded", "false"); menu.classList.remove("ouvert"); };
  menuToggle.addEventListener("click", () => {
    const ouvert = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!ouvert));
    menu.classList.toggle("ouvert", !ouvert);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!accessPanel.hidden) { fermerPanneau(); return; }
    if (menuToggle.getAttribute("aria-expanded") === "true") {
      fermerMenu();
      menuToggle.focus();
    }
  });

  montrerPrefs();
})();

// Boutons « Essayer gratuitement 1 heure » : leur adresse se règle dans assets/js/config.js (MERANTO_LIENS).
// Seule une adresse https:// est acceptée ; sinon le bouton garde son lien vers le formulaire de contact.
(() => {
  const liens = window.MERANTO_LIENS || {};
  for (const a of document.querySelectorAll("a[data-lien]")) {
    const adresse = Object.hasOwn(liens, a.dataset.lien) ? String(liens[a.dataset.lien] || "") : "";
    if (/^https:\/\/[^\s]+$/.test(adresse)) a.href = adresse;
  }
})();
