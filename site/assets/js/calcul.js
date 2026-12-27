// Prix d'HarmoVet (nombre de personnes) et de l'assistant (postes et rythme de paiement) : on règle, les montants changent.
// Tous les montants sont TTC et réunis ici. Si un prix change, changez aussi les textes des pages (« dès 49 € », prix affichés sans JavaScript).
(() => {
  const PRIX = {
    harmovet: { essentiel: { nom: "Essentiel", mois: 49, an: 490 }, clinique: { nom: "Clinique", mois: 89, an: 890 }, compris: 5, groupe: 5, parGroupe: 10 },
    assistant: { mois: 29, an: 249, engagement: 6 },
  };
  const euros = (v) => `${v.toLocaleString("fr-FR")}\u00a0€`;
  const pluriel = (n, mot) => `${n}\u00a0${mot}${n > 1 ? "s" : ""}`;

  // Chaque calcul rend les textes à placer dans la page (data-zone), ce qu'un lecteur d'écran annonce, et la suite de l'adresse des boutons.
  const CALCULS = {
    harmovet(form, n) {
      const p = PRIX.harmovet, enPlus = Math.max(0, n - p.compris), supplement = Math.ceil(enPlus / p.groupe) * p.parGroupe;
      const zones = {};
      for (const cle of ["essentiel", "clinique"]) {
        zones[`somme-${cle}`] = euros(p[cle].mois + supplement);
        zones[`detail-${cle}`] = enPlus ? `${euros(p[cle].mois)} + ${euros(supplement)} pour ${pluriel(enPlus, "personne")} de plus` : "Cinq personnes comprises";
      }
      return { zones, annonce: `${pluriel(n, "personne")} : Essentiel ${zones["somme-essentiel"]} TTC par mois, Clinique ${zones["somme-clinique"]} TTC par mois.`, adresse: `&personnes=${n}` };
    },
    assistant(form, n) {
      const p = PRIX.assistant, an = form.elements.rythme.value === "an", avant = n * p.mois * 12, somme = n * (an ? p.an : p.mois);
      const economie = `${Math.floor((1 - p.an / (p.mois * 12)) * 100)}\u00a0%`;
      const zones = {
        somme: euros(somme), rythme: an ? "par an" : "par mois", avant: an ? euros(avant) : "", economie: `${economie} d'économie`,
        note: an ? `Vous économisez ${euros(avant - somme)}, soit ${economie}, par rapport à 12 mois à ${euros(p.mois)}.` : `Engagement de ${p.engagement} mois. À l'année, vous économisez ${economie}.`,
      };
      return { zones, annonce: `${pluriel(n, "poste")} : ${zones.somme} TTC ${zones.rythme}. ${zones.note}`, adresse: `&postes=${n}&rythme=${an ? "an" : "mois"}` };
    },
  };

  for (const form of document.querySelectorAll("form[data-calcul]")) {
    const nombre = form.elements.nombre, annonce = form.querySelector("[data-annonce]");
    const min = Number(nombre.min), max = Number(nombre.max);
    const borner = (v) => Math.min(max, Math.max(min, Math.round(v) || min));
    const liens = [...form.querySelectorAll("a[data-demande]")].map((a) => [a, a.getAttribute("href")]);
    const calculer = (e) => {
      const n = borner(Number(nombre.value));
      const r = CALCULS[form.dataset.calcul](form, n);
      for (const [nom, texte] of Object.entries(r.zones)) {
        const zone = form.querySelector(`[data-zone="${nom}"]`);
        // Au mois, l'ancien prix n'a plus lieu d'être : il s'efface en gardant sa place, rien ne bouge sous le doigt.
        if (texte) zone.textContent = texte;
        (zone.closest("s") ?? zone).style.visibility = texte ? "" : "hidden";
      }
      for (const [a, adresse] of liens) a.href = adresse + r.adresse;
      for (const b of form.querySelectorAll("[data-pas]")) b.disabled = borner(n + Number(b.dataset.pas)) === n;
      if (e) annonce.textContent = r.annonce;
    };
    form.addEventListener("input", calculer);
    nombre.addEventListener("change", (e) => { nombre.value = String(borner(Number(nombre.value))); calculer(e); });
    form.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pas]");
      if (!b) return;
      nombre.value = String(borner(Number(nombre.value) + Number(b.dataset.pas)));
      calculer(e);
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    calculer();
  }
})();
