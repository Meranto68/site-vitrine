// Prix d'HarmoVet (nombre de personnes) et de l'assistant (nombre de postes), au mois ou à l'année : on règle, les montants changent.
// Tous les montants sont TTC et réunis ici. Si un prix change, changez aussi les textes des pages (« dès 49 € », prix affichés sans JavaScript).
(() => {
  const PRIX = {
    harmovet: { essentiel: { nom: "Essentiel", mois: 49, an: 490 }, clinique: { nom: "Clinique", mois: 89, an: 890 }, compris: 5, groupe: 5, parGroupe: { mois: 10, an: 100 } },
    assistant: { mois: 29, an: 249, engagement: 6 },
  };
  const euros = (v) => `${v.toLocaleString("fr-FR")}\u00a0€`;
  const pluriel = (n, mot) => `${n}\u00a0${mot}${n > 1 ? "s" : ""}`;

  // Un abonnement : ce qu'il coûte, et ce que l'année fait gagner (pourcentage, mois offerts, euros). Tout se déduit des deux prix.
  function abonnement(mois, an, annee) {
    const unAn = mois * 12, gagne = unAn - an, offerts = gagne / mois, parMois = an / 12;
    return {
      somme: euros(annee ? an : mois),
      avant: euros(unAn),
      pourcent: `−${Math.round((gagne / unAn) * 100)}\u00a0%`,
      gain: `${Number.isInteger(offerts) ? offerts : `Plus de ${Math.floor(offerts)}`} mois offerts : ${euros(gagne)} d'économie`,
      passer: `À l'année, ${euros(gagne)} de moins`,
      soit: annee ? (Number.isInteger(parMois) ? `Soit ${euros(parMois)} par mois` : `Moins de ${euros(Math.ceil(parMois))} par mois`) : `Soit ${euros(unAn)} sur un an`,
      dit: `${euros(annee ? an : mois)} TTC ${annee ? `par an, au lieu de ${euros(unAn)}` : "par mois"}`,
    };
  }

  // Chaque calcul rend les textes à placer dans la page (data-zone), ce qu'un lecteur d'écran annonce, et la suite de l'adresse des boutons.
  const CALCULS = {
    harmovet(n, annee) {
      const p = PRIX.harmovet, enPlus = Math.max(0, n - p.compris), groupes = Math.ceil(enPlus / p.groupe), zones = {}, dit = [];
      for (const cle of ["essentiel", "clinique"]) {
        const a = abonnement(p[cle].mois + groupes * p.parGroupe.mois, p[cle].an + groupes * p.parGroupe.an, annee);
        for (const nom of ["somme", "avant", "gain", "passer", "soit"]) zones[`${nom}-${cle}`] = a[nom];
        zones[`pour-${cle}`] = enPlus ? `Dont ${euros(groupes * p.parGroupe[annee ? "an" : "mois"])} pour ${pluriel(enPlus, "personne")} de plus` : "Cinq personnes comprises";
        zones.pourcent = a.pourcent;
        dit.push(`${p[cle].nom} ${a.dit}`);
      }
      return { zones, annonce: `${pluriel(n, "personne")} : ${dit.join(" ; ")}.`, adresse: `&personnes=${n}` };
    },
    assistant(n, annee) {
      const p = PRIX.assistant, { dit, ...zones } = abonnement(n * p.mois, n * p.an, annee);
      zones.titre = pluriel(n, "poste");
      if (!annee) zones.soit = `Engagement de ${p.engagement} mois`;
      return { zones, annonce: `${zones.titre} : ${dit}.`, adresse: `&postes=${n}` };
    },
  };

  for (const form of document.querySelectorAll("form[data-calcul]")) {
    const nombre = form.elements.nombre, annonce = form.querySelector("[data-annonce]");
    const min = Number(nombre.min), max = Number(nombre.max);
    const borner = (v) => Math.min(max, Math.max(min, Math.round(v) || min));
    const liens = [...form.querySelectorAll("a[data-demande]")].map((a) => [a, a.getAttribute("href")]);
    const calculer = (e) => {
      const n = borner(Number(nombre.value)), rythme = form.elements.rythme.value;
      const r = CALCULS[form.dataset.calcul](n, rythme === "an");
      r.zones.rythme = rythme === "an" ? "par an" : "par mois";
      for (const [nom, texte] of Object.entries(r.zones)) for (const zone of form.querySelectorAll(`[data-zone="${nom}"]`)) {
        zone.textContent = texte;
        if (nom.startsWith("somme")) zone.closest(".prix").classList.toggle("prix-long", texte.length > 6); // « 1 090 € »
      }
      for (const [a, adresse] of liens) a.href = `${adresse}${r.adresse}&rythme=${rythme}`;
      for (const b of form.querySelectorAll("[data-pas]")) b.disabled = borner(n + Number(b.dataset.pas)) === n;
      if (e) annonce.textContent = r.annonce;
    };
    form.addEventListener("input", calculer);
    nombre.addEventListener("change", (e) => { nombre.value = String(borner(Number(nombre.value))); calculer(e); });
    form.addEventListener("click", (e) => {
      const pas = e.target.closest("[data-pas]"), passer = e.target.closest("[data-passer]");
      if (pas) nombre.value = String(borner(Number(nombre.value) + Number(pas.dataset.pas)));
      else if (passer) {
        const choix = [...form.elements.rythme].find((x) => x.value === passer.dataset.passer);
        choix.checked = true;
        choix.focus({ preventScroll: true });
      } else return;
      calculer(e);
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    calculer();
  }
})();
