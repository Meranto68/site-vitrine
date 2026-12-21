// Page Méthode : « Et si vous nous écriviez aujourd'hui ? » Dates calculées en jours ouvrés, dans la page.
(() => {
  const zone = document.getElementById("estimation");
  const cal = window.MerantoCalendrier;
  if (!zone || !cal) return;
  const form = zone.querySelector("form");
  const barre = zone.querySelector(".estimation-barre");
  const jours = (n) => `${n} jour${n > 1 ? "s" : ""} ouvré${n > 1 ? "s" : ""}`;
  const CREATION = { A: 5, B: 10 };

  function calculer() {
    const signature = Number(form.signature.value);
    const relecture = Number(form.relecture.value);
    const creation = CREATION[form.formule.value];
    form.querySelector("[for=estimSignature][data-valeur]").textContent = jours(signature);
    form.querySelector("[for=estimRelecture][data-valeur]").textContent = jours(relecture);
    form.signature.setAttribute("aria-valuetext", jours(signature));
    form.relecture.setAttribute("aria-valuetext", jours(relecture));

    const depart = cal.aujourdhui();
    const devis = cal.ajouter(depart, 2);
    const demarrage = cal.ajouter(devis, signature);
    const apercu = cal.ajouter(demarrage, creation);
    const accord = cal.ajouter(apercu, relecture);
    const ligne = cal.ajouter(accord, 1);
    const dates = { demande: depart, reponse: cal.ajouter(depart, 1), devis, demarrage, apercu, accord, ligne };
    for (const [nom, d] of Object.entries(dates)) {
      for (const el of zone.querySelectorAll(`[data-date="${nom}"]`)) {
        el.textContent = cal.formater(d, el.dataset.annee ? { year: "numeric" } : {});
      }
    }
    // Largeur de chaque morceau : proportionnelle au nombre de jours ouvrés.
    barre.style.gridTemplateColumns = [2, signature, creation, relecture, 1].map((n) => `${n}fr`).join(" ");
    const nous = 2 + creation + 1;
    zone.querySelector("[data-part=nous]").textContent = jours(nous);
    zone.querySelector("[data-part=vous]").textContent = jours(signature + relecture);
  }

  form.addEventListener("input", calculer);
  form.addEventListener("submit", (e) => e.preventDefault());
  calculer();
  zone.hidden = false;
})();
