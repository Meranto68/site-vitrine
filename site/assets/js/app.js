// Comportements communs : thème, accessibilité, menu, comparateur avant/après, scène 3D des appareils.
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const animationsReduites = () => root.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Adapter l'affichage (préférences : preferences.js) ----------
  const affichage = window.MerantoAffichage;
  const themeToggle = $("themeToggle"), accessToggle = $("accessToggle"), accessPanel = $("accessPanel"), accessForm = $("accessForm");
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
    const suivant = root.dataset.theme === "dark" ? "clair" : "sombre";
    themeToggle.setAttribute("aria-label", `Activer le thème ${suivant}`);
    themeToggle.title = `Activer le thème ${suivant}`;
  };
  const changer = (x) => {
    prefs = { ...prefs, ...x };
    affichage.garder(prefs);
    montrerPrefs();
    majScenes();
  };

  themeToggle.addEventListener("click", () => changer({ theme: root.dataset.theme === "dark" ? "light" : "dark" }));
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

  // ---------- Comparateur avant / après ----------
  // La poignée (souris, doigt) et la réglette (clavier) règlent la part de l'ancien site visible.
  // On fait défiler l'écran pour parcourir les deux pages : chacune avance au prorata de sa hauteur.
  for (const comp of document.querySelectorAll("[data-comparateur]")) {
    const curseur = comp.querySelector(".comparateur-curseur");
    const maj = () => {
      comp.style.setProperty("--position", `${curseur.value}%`);
      curseur.setAttribute("aria-valuetext", `${curseur.value} % de l'ancien site visible`);
    };
    curseur.addEventListener("input", maj);
    maj();

    const cadre = comp.querySelector(".comparateur-cadre");
    const defil = comp.querySelector(".comparateur-defil");
    const piste = comp.querySelector(".comparateur-piste");
    const vue = comp.querySelector(".comparateur-vue");
    const poignee = comp.querySelector(".comparateur-poignee");
    if (!cadre || !defil || !piste || !vue) continue;
    const images = [...vue.querySelectorAll("img")];

    const caler = () => {
      const hauteur = defil.clientHeight;
      const reste = defil.scrollHeight - hauteur;
      const part = reste > 0 ? defil.scrollTop / reste : 0;
      for (const img of images) {
        const course = Math.max(0, img.offsetHeight - hauteur);
        img.style.transform = `translateY(${(-part * course).toFixed(1)}px)`;
      }
    };
    const mesurer = () => {
      const hauteur = defil.clientHeight;
      vue.style.height = `${hauteur}px`;
      piste.style.height = `${Math.max(hauteur, ...images.map((img) => img.offsetHeight))}px`;
      caler();
    };
    defil.addEventListener("scroll", caler, { passive: true });
    for (const img of images) img.addEventListener("load", mesurer);
    if ("ResizeObserver" in window) new ResizeObserver(mesurer).observe(defil);
    comp.addEventListener("comparateur:reinitialiser", () => {
      defil.scrollTop = 0;
      mesurer();
    });
    mesurer();

    if (poignee) {
      const placer = (x) => {
        const zone = defil.getBoundingClientRect();
        const valeur = Math.round(Math.min(100, Math.max(0, ((x - zone.left) / zone.width) * 100)));
        curseur.value = String(valeur);
        maj();
      };
      poignee.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        poignee.setPointerCapture(e.pointerId);
        placer(e.clientX);
      });
      poignee.addEventListener("pointermove", (e) => {
        if (poignee.hasPointerCapture(e.pointerId)) placer(e.clientX);
      });
    }
  }
  // Bascule ordinateur / téléphone (page Réalisation).
  for (const bouton of document.querySelectorAll("[data-ecran]")) {
    bouton.addEventListener("click", () => {
      const ecran = bouton.dataset.ecran;
      for (const b of document.querySelectorAll("[data-ecran]")) b.setAttribute("aria-pressed", String(b === bouton));
      for (const comp of document.querySelectorAll("[data-ecran-actif]")) {
        comp.dataset.ecranActif = ecran;
        for (const img of comp.querySelectorAll("img[data-ordinateur]")) {
          img.src = img.dataset[ecran];
          img.alt = img.alt.replace(/sur (ordinateur|téléphone)/, `sur ${ecran === "telephone" ? "téléphone" : "ordinateur"}`);
        }
        comp.dispatchEvent(new Event("comparateur:reinitialiser"));
      }
    });
  }

  // ---------- Scène 3D : ordinateur et téléphone ----------
  // L'écran défile au rythme de la page ; la scène s'incline vers la souris. Rien ne bouge si les animations sont réduites.
  const scenes = [...document.querySelectorAll("[data-scene]")];

  // Bascule Avant / Après (accueil) : elle pilote la scène de la même section.
  for (const bouton of document.querySelectorAll("[data-version]:not([data-scene])")) {
    bouton.addEventListener("click", () => {
      const section = bouton.closest("section");
      const scene = section && section.querySelector("[data-scene]");
      if (!scene) return;
      scene.dataset.version = bouton.dataset.version;
      for (const b of section.querySelectorAll("button[data-version]")) b.setAttribute("aria-pressed", String(b === bouton));
    });
  }

  // Avancement : 0 quand la scène est entièrement visible (ou à l'ouverture de la page), 1 quand elle sort par le haut.
  const avancementBrut = (r, h) => (h * .92 - r.bottom) / (h * .8);
  const depart = new Map(scenes.map((s) => [s, Math.max(0, avancementBrut(s.getBoundingClientRect(), window.innerHeight))]));
  let attente = 0;
  function majScenes() {
    attente = 0;
    const h = window.innerHeight;
    for (const scene of scenes) {
      if (animationsReduites()) {
        scene.style.setProperty("--defil", "0");
        scene.style.removeProperty("--rx");
        scene.style.removeProperty("--ry");
        continue;
      }
      const r = scene.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) continue;
      const d = depart.get(scene) || 0;
      const p = Math.min(1, Math.max(0, (avancementBrut(r, h) - d) / (1 - d)));
      scene.style.setProperty("--defil", (p * p * (3 - 2 * p)).toFixed(4));
    }
  }
  const demander = () => { if (!attente) attente = requestAnimationFrame(majScenes); };
  montrerPrefs();
  if (scenes.length) {
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander, { passive: true });
    majScenes();
  }

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    for (const scene of scenes) {
      scene.addEventListener("pointermove", (e) => {
        if (animationsReduites()) return;
        const r = scene.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        scene.style.setProperty("--ry", `${(-17 + x * 18).toFixed(2)}deg`);
        scene.style.setProperty("--rx", `${(9 - y * 10).toFixed(2)}deg`);
      });
      scene.addEventListener("pointerleave", () => {
        scene.style.removeProperty("--rx");
        scene.style.removeProperty("--ry");
      });
    }
  }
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
