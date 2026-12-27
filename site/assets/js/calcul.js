// Calculateurs de prix (HarmoVet : formule et nombre de personnes ; assistant : postes et rythme de paiement).
// Tous les montants sont TTC et réunis ici. Si un prix change, changez aussi les textes des pages (« dès 49 € », exemples affichés sans JavaScript).
(() => {
  const PRIX = {
    harmovet: { essentiel: { nom: "Essentiel", mois: 49, an: 490 }, clinique: { nom: "Clinique", mois: 89, an: 890 }, compris: 5, groupe: 5, parGroupe: 10 },
    assistant: { mois: 29, an: 249, engagement: 6 },
  };
  const euros = (v) => `${v.toLocaleString("fr-FR")} €`;
  const ligne = (texte, montant) => {
    const li = document.createElement("li"), s = document.createElement("span"), b = document.createElement("b");
    s.textContent = texte;
    b.textContent = montant;
    li.append(s, b);
    return li;
  };

  const CALCULS = {
    harmovet(form, n) {
      const p = PRIX.harmovet, f = p[form.elements.formule.value];
      const enPlus = Math.max(0, n - p.compris), groupes = Math.ceil(enPlus / p.groupe);
      const lignes = [ligne(`Formule ${f.nom}, ${p.compris} utilisateurs compris`, euros(f.mois))];
      if (groupes) lignes.push(ligne(`${enPlus} personne${enPlus > 1 ? "s" : ""} de plus : ${groupes} groupe${groupes > 1 ? "s" : ""} de ${p.groupe}`, euros(groupes * p.parGroupe)));
      const equipe = form.querySelector(".equipe");
      equipe.replaceChildren(...Array.from({ length: 1 + groupes }, (_, g) => {
        const li = document.createElement("li"), rang = document.createElement("span"), prix = document.createElement("small");
        rang.append(...Array.from({ length: p.groupe }, (__, i) => { const x = document.createElement("i"); if (g * p.groupe + i < n) x.className = "la"; return x; }));
        prix.textContent = g ? `+ ${euros(p.parGroupe)}` : "compris";
        li.append(rang, prix);
        return li;
      }));
      return { somme: f.mois + groupes * p.parGroupe, lignes, note: `La formule payée à l'année coûte ${euros(f.an)} au lieu de ${euros(f.mois * 12)}.` };
    },
    assistant(form, n) {
      const p = PRIX.assistant, an = form.elements.rythme.value === "an", unite = an ? p.an : p.mois;
      const gain = n * (p.mois * 12 - p.an), postes = `${n} poste${n > 1 ? "s" : ""}`;
      return {
        somme: n * unite, avant: an ? n * p.mois * 12 : 0, unite: an ? "TTC par an" : "TTC par mois",
        lignes: [ligne(`${postes} × ${euros(unite)}`, euros(n * unite))],
        note: an ? `Le prix barré, c'est 12 mois à ${euros(p.mois)} : vous gardez ${euros(gain)}.` : `Engagement de ${p.engagement} mois. À l'année, ce serait ${euros(n * p.an)} : ${euros(gain)} de moins que 12 mois payés un par un.`,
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
      if (avant) { avant.hidden = !r.avant; avant.textContent = euros(r.avant || 0); }
      if (r.unite) zone("unite").textContent = r.unite;
      zone("lignes").replaceChildren(...r.lignes);
      zone("note").textContent = r.note;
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
