// Page Sites web : « Écrivez aujourd'hui, en ligne le… ». Dates calculées en jours ouvrés, dans la page (calendrier.js).
(() => {
  const zone = document.getElementById("dates"), cal = window.MerantoCalendrier;
  if (!zone || !cal) return;
  const form = zone.querySelector("form"), temps = form.elements.temps, sortie = form.querySelector("output");
  const CREATION = { A: 5, B: 10 }; // jours ouvrés, selon la formule

  function calculer() {
    const vous = Number(temps.value), signer = Math.ceil(vous / 2);
    sortie.textContent = `${vous} jours ouvrés`;
    temps.setAttribute("aria-valuetext", sortie.textContent);
    const demande = cal.aujourdhui(), devis = cal.ajouter(demande, 2);
    const apercu = cal.ajouter(cal.ajouter(devis, signer), CREATION[form.elements.formule.value]);
    const ligne = cal.ajouter(cal.ajouter(apercu, vous - signer), 1);
    const dates = { demande, devis, apercu, ligne };
    for (const el of zone.querySelectorAll("[data-date]")) {
      const enTitre = Boolean(el.closest("h2")), d = dates[el.dataset.date];
      el.textContent = enTitre ? `le ${cal.formater(d, { weekday: undefined })}` : cal.formater(d, { month: "short" });
    }
  }
  form.addEventListener("input", calculer);
  form.addEventListener("submit", (e) => e.preventDefault());
  calculer();
  form.hidden = false;
})();
