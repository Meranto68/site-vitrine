// Démo d'HarmoVet : la vraie appli (dossier harmovet-app) dans un cadre, avec le choix de la formule et de la personne.
// La page démo coche aussi les choses à essayer, quand l'appli signale qu'elles sont faites.
(() => {
  const DIT = {
    "clinique-responsable": "Formule Clinique, vue par Claire, la responsable : tous les modules sont dans le menu.",
    "clinique-equipe": "Formule Clinique, vue par Hugo, assistant : il ne voit que ce qui le concerne.",
    "essentiel-responsable": "Formule Essentiel, vue par Claire : planning, congés, heures, tâches, objectifs et statistiques. La pharmacie, les procédures et les réunions sont dans Clinique.",
    "essentiel-equipe": "Formule Essentiel, vue par Hugo, assistant : son planning, ses tâches et ses congés.",
  };
  const demo = document.querySelector("[data-demo]");
  if (!demo) return;
  const form = demo.querySelector("form"), cadre = demo.querySelector("iframe"), dit = demo.querySelector("[data-demo-dit]"), voile = demo.querySelector("[data-demo-voile]");
  // La présentation de l'appli s'ouvre à l'arrivée sur la page HarmoVet, puis plus : changer de formule ou de personne montre l'appli directement.
  // Sur téléphone, le cadre n'est qu'un aperçu : elle s'ouvre avec l'appli en entier.
  const tuto = voile.search.includes("tuto=1") ? "&tuto=1" : "";
  const missions = [...document.querySelectorAll("[data-missions] li")];
  const choix = () => ({ formule: form.elements.formule.value, vue: form.elements.vue.value });

  const montrer = () => {
    const { formule, vue } = choix();
    for (const li of missions) li.hidden = Boolean((li.dataset.formule && li.dataset.formule !== formule) || (li.dataset.vue && li.dataset.vue !== vue));
  };
  form.addEventListener("change", () => {
    const { formule, vue } = choix(), adresse = `harmovet-app/index.html?formule=${formule}&vue=${vue}`;
    // « replace » : changer de formule n'ajoute pas d'étape au bouton Retour du navigateur
    if (cadre.contentWindow) cadre.contentWindow.location.replace(new URL(adresse, document.baseURI).href); else cadre.src = adresse;
    demo.querySelector("[data-demo-plein]").href = adresse;
    voile.href = adresse + tuto;
    dit.textContent = DIT[`${formule}-${vue}`];
    montrer();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  montrer();

  window.addEventListener("message", (e) => {
    if (e.source !== cadre.contentWindow) return;
    const li = missions.find((x) => x.dataset.mission === e.data?.harmovet);
    if (!li || li.classList.contains("faite")) return;
    li.classList.add("faite");
    li.append(Object.assign(document.createElement("span"), { className: "visually-hidden", textContent: " (fait)" }));
  });
})();
