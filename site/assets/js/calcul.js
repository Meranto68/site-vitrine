// Calculateurs de prix (HarmoVet : formule et nombre de personnes ; assistant : postes et rythme de paiement).
// Tous les montants sont TTC et réunis ici. Si un prix change, changez aussi les textes des pages (« dès 49 € », exemples affichés sans JavaScript).
(() => {
  const PRIX = {
    harmovet: { essentiel: { nom: "Essentiel", mois: 49, an: 490 }, clinique: { nom: "Clinique", mois: 89, an: 890 }, compris: 5, groupe: 5, parGroupe: 10 },
    assistant: { mois: 29, an: 249, engagement: 6 },
  };
  const euros = (v) => `${v.toLocaleString("fr-FR")} €`;

  const CALCULS = {
    harmovet(form, n) {
      const p = PRIX.harmovet, groupes = Math.ceil(Math.max(0, n - p.compris) / p.groupe);
      return { somme: p[form.elements.formule.value].mois + groupes * p.parGroupe };
    },
    assistant(form, n) {
      const p = PRIX.assistant, an = form.elements.rythme.value === "an";
      return {
        somme: n * (an ? p.an : p.mois), avant: an ? n * p.mois * 12 : 0, unite: an ? "TTC par an" : "TTC par mois",
        note: `${an ? `Au lieu de 12 mois à ${euros(p.mois)}.` : `Engagement de ${p.engagement} mois.`} L'abonnement éventuel à une IA n'est pas compris. TVA non applicable.`,
      };
    },
  };

  for (const form of document.querySelectorAll("form[data-calcul]")) {
    const nombre = form.elements.nombre;
    const min = Number(nombre.min), max = Number(nombre.max);
    const borner = (v) => Math.min(max, Math.max(min, Math.round(v) || min));
    const zone = (nom) => form.querySelector(`[data-${nom}]`);
    const calculer = () => {
      const n = borner(Number(nombre.value));
      const r = CALCULS[form.dataset.calcul](form, n);
      zone("somme").textContent = euros(r.somme);
      const avant = zone("avant");
      if (avant) { avant.closest("s").hidden = !r.avant; avant.textContent = euros(r.avant || 0); }
      if (r.unite) zone("unite").textContent = r.unite;
      if (r.note) zone("note").textContent = r.note;
      for (const b of form.querySelectorAll("[data-pas]")) b.disabled = borner(n + Number(b.dataset.pas)) === n;
    };
    form.addEventListener("input", calculer);
    nombre.addEventListener("change", () => { nombre.value = String(borner(Number(nombre.value))); calculer(); });
    form.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pas]");
      if (!b) return;
      nombre.value = String(borner(Number(nombre.value) + Number(b.dataset.pas)));
      calculer();
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    calculer();
  }
})();
