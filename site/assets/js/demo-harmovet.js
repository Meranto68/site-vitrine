// Démo d'HarmoVet : une clinique imaginaire qu'on manipule dans la page (page HarmoVet, page démo).
// Version simplifiée, sans compte et sans serveur : rien n'est enregistré ni envoyé, tout s'efface en quittant la page.
// Posée dans chaque <div data-harmovet>. Elle signale ce que fait le visiteur par l'événement « harmovet:action » (page démo).
(() => {
  const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const POSTES = {
    consult: { nom: "Consultations", c: "#CFE2F8" },
    chir: { nom: "Chirurgie", c: "#F9D0C5" },
    accueil: { nom: "Accueil", c: "#FBE2A9" },
    hospit: { nom: "Hospit", c: "#CBE6D8" },
    gestion: { nom: "Gestion", c: "#E2D8F3" },
  };
  const HORAIRES = {
    matin: { nom: "Matin", h: [[8, 12.5]] },
    journee: { nom: "Journée", h: [[8, 12], [14, 18]] },
    fermeture: { nom: "Fermeture", h: [[11, 13], [14, 19]] },
  };
  const EQUIPE = [
    { id: "paul", nom: "Paul Renard", court: "Paul", role: "Vétérinaire", contrat: 35 },
    { id: "ines", nom: "Inès Colombe", court: "Inès", role: "Vétérinaire", contrat: 35 },
    { id: "claire", nom: "Claire Lelièvre", court: "Claire", role: "ASV, responsable", contrat: 35 },
    { id: "hugo", nom: "Hugo Loriot", court: "Hugo", role: "ASV", contrat: 35 },
    { id: "lea", nom: "Léa Moineau", court: "Léa", role: "ASV", contrat: 30 },
    { id: "nora", nom: "Nora Lecoq", court: "Nora", role: "ASV", contrat: 35 },
  ];
  // Semaines types A et B : « poste horaire », « - » pour un repos.
  const TYPES = {
    A: {
      paul: ["chir journee", "consult journee", "-", "consult journee", "chir journee", "consult matin"],
      ines: ["consult journee", "chir journee", "consult journee", "-", "consult journee", "-"],
      claire: ["gestion journee", "accueil fermeture", "accueil journee", "chir journee", "-", "accueil matin"],
      hugo: ["accueil fermeture", "-", "chir journee", "accueil fermeture", "accueil journee", "hospit matin"],
      lea: ["-", "chir journee", "accueil fermeture", "hospit journee", "chir journee", "-"],
      nora: ["hospit journee", "hospit journee", "hospit journee", "-", "hospit fermeture", "-"],
    },
    B: {
      paul: ["consult journee", "chir journee", "consult journee", "-", "consult journee", "-"],
      ines: ["chir journee", "consult journee", "-", "consult journee", "chir journee", "consult matin"],
      claire: ["accueil journee", "chir journee", "gestion journee", "accueil fermeture", "accueil journee", "-"],
      hugo: ["hospit journee", "accueil fermeture", "accueil journee", "chir journee", "-", "accueil matin"],
      lea: ["accueil fermeture", "-", "chir journee", "accueil journee", "hospit journee", "-"],
      nora: ["-", "hospit journee", "accueil fermeture", "hospit journee", "chir journee", "hospit matin"],
    },
  };
  const COULEURS = [
    { id: "harmovet", nom: "Corail HarmoVet", c: "#C5432B" },
    { id: "bleu", nom: "Bleu clinique", c: "#1A64A3" },
    { id: "vert", nom: "Vert clinique", c: "#12805C" },
  ];
  const PROCEDURES = [
    { titre: "Fermer la clinique le soir", etapes: [
      ["Compter la caisse", "Billets, pièces, chèques. Le total va dans le cahier du soir."],
      ["Faire le tour de l'hospit", "Eau, couverture, fiche de soins du soir signée."],
      ["Éteindre et ranger", "Autoclave, microscope, imagerie, postes informatiques."],
      ["Basculer le téléphone", "Sur le numéro de garde, puis un appel pour vérifier."],
      ["Mettre l'alarme", "La porte de derrière d'abord, l'entrée en dernier."],
    ] },
    { titre: "Accueillir une urgence", etapes: [
      ["Prévenir un vétérinaire", "Tout de suite, avant de remplir la fiche."],
      ["Installer l'animal", "Salle 2, table dégagée, propriétaire à côté."],
      ["Noter l'heure d'arrivée", "Et ce que le propriétaire a vu, avec ses mots."],
      ["Ouvrir la fiche", "Poids du jour, téléphone joignable, accord pour les soins."],
    ] },
    { titre: "Recevoir une livraison", etapes: [
      ["Ranger le froid en premier", "Vaccins au réfrigérateur avant d'ouvrir le reste."],
      ["Pointer le bon de livraison", "Quantités et dates de péremption."],
      ["Entrer les produits", "Dans Pharmacie, avec le lot et la date."],
      ["Signaler ce qui manque", "Dans les demandes, pour que le prochain bon soit juste."],
    ] },
  ];
  const ICONES = {
    planning: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    conges: '<path d="M12 21V10M12 10c-1-4-5-5-8-3 3-.4 6 0 8 3Zm0 0c1-4 5-5 8-3-3-.4-6 0-8 3Zm0 0c-3-1-6 1-6 4 2-2 4-3 6-4Zm0 0c3-1 6 1 6 4-2-2-4-3-6-4Z"/>',
    pharmacie: '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="m9.3 9.7 5.4 4.6"/>',
    procedures: '<path d="M5 4h11l3 3v13H5z"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
    taches: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
  };
  const VUES = [["planning", "Planning"], ["conges", "Congés"], ["pharmacie", "Pharmacie"], ["procedures", "Procédures"], ["taches", "Mes tâches"]];

  const icone = (cle) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[cle]}</svg>`;
  const de = (prenom) => (/^[AEIOUÉÈ]/.test(prenom) ? `d'${prenom}` : `de ${prenom}`);
  const personne = (id) => EQUIPE.find((p) => p.id === id);
  const heure = (v) => `${Math.floor(v)}h${v % 1 ? String(Math.round((v % 1) * 60)).padStart(2, "0") : ""}`;
  const duree = (v) => { const s = Math.abs(v); return `${heure(s)}`; };
  const euros = (v) => v.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const heures = (c) => (c && c.t === "travail" ? HORAIRES[c.h].h.reduce((s, [a, b]) => s + b - a, 0) : 0);
  const plages = (c) => HORAIRES[c.h].h.map(([a, b]) => `${heure(a)}–${heure(b)}`);
  const jourPlus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const lundiDe = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return jourPlus(x, -((x.getDay() + 6) % 7)); };
  // Jours fériés de métropole (Pâques : calcul de Meeus). Les cases de ces jours sont fermées, comme dans l'appli.
  const paques = (a) => {
    const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const l = i - ((a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7), m = 3 + Math.floor((l + 40) / 44);
    return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4));
  };
  const estFerie = (d) => {
    const jm = `${d.getDate()}/${d.getMonth() + 1}`, p = paques(d.getFullYear());
    return ["1/1", "1/5", "8/5", "14/7", "15/8", "1/11", "11/11", "25/12"].includes(jm)
      || [1, 39, 50].some((n) => jourPlus(p, n).toDateString() === d.toDateString());
  };
  const lire = (code) => { if (code === "-") return { t: "repos" }; const [p, h] = code.split(" "); return { t: "travail", p, h }; };

  function monter(racine) {
    // La démo s'ouvre sur une semaine complète : celle en cours, ou la suivante sans jour férié (le dimanche, on montre la semaine qui vient).
    const maintenant = new Date();
    const auj = maintenant.getDay() === 0 ? jourPlus(maintenant, 1) : maintenant;
    let lundi0 = lundiDe(auj);
    while (JOURS.some((_, j) => estFerie(jourPlus(lundi0, j)))) lundi0 = jourPlus(lundi0, 7);
    const indexAuj = lundi0 > auj ? -1 : (auj.getDay() + 6) % 7;
    const semaines = new Map();
    let numeroDemande = 3;
    const dansMois = (n) => new Date(auj.getFullYear(), auj.getMonth() + n + 1, 0);
    const etat = {
      vue: "planning", semaine: 0, jour: Math.max(0, indexAuj), fiche: null, message: null, filtre: 1, procedure: 0, pertes: 0,
      demandes: [
        { n: 1, qui: "lea", semaine: 0, jours: [4], statut: "attente", motif: "Mariage de ma sœur" },
        { n: 2, qui: "nora", semaine: 1, jours: [0, 1], statut: "attente", motif: "" },
      ],
      produits: [
        { nom: "Vaccin chien, 1 dose", mois: 0, stock: 3, prix: 9.4 },
        { nom: "Collyre antibiotique, 5 ml", mois: 0, stock: 2, prix: 6.9 },
        { nom: "Anti-inflammatoire oral, 32 ml", mois: 1, stock: 4, prix: 14.2 },
        { nom: "Antivomitif injectable, 20 ml", mois: 2, stock: 1, prix: 38.5 },
        { nom: "Gouttes auriculaires, 10 ml", mois: 5, stock: 7, prix: 8.1 },
        { nom: "Soluté de perfusion, 500 ml", mois: 9, stock: 18, prix: 2.6 },
      ],
      taches: [
        { nom: "Relever la température du réfrigérateur", quand: "Tous les matins", fait: true },
        { nom: "Rappeler les propriétaires des opérés d'hier", quand: "Du lundi au vendredi", fait: false },
        { nom: "Commander les compresses", quand: "Confiée par Claire", fait: false },
        { nom: "Vérifier le chariot d'urgence", quand: "Le premier lundi du mois", fait: false },
      ],
    };

    const lettre = (s) => (Math.abs(s) % 2 ? "B" : "A");
    function planning(s) {
      if (!semaines.has(s)) semaines.set(s, Object.fromEntries(EQUIPE.map((p) => [p.id, TYPES[lettre(s)][p.id].map((c, j) => (estFerie(dateDe(s, j)) ? { t: "ferie" } : lire(c)))])));
      return semaines.get(s);
    }
    // Un jour férié en semaine retire un cinquième du contrat à faire.
    const contratDe = (s, p) => p.contrat - planning(s)[p.id].filter((c, j) => c.t === "ferie" && j < 5).length * (p.contrat / 5);
    const total = (s, id) => planning(s)[id].reduce((t, c) => t + heures(c), 0);
    const attente = () => etat.demandes.filter((d) => d.statut === "attente").length;
    const dateDe = (s, j) => jourPlus(lundi0, s * 7 + j);
    const jourLong = (s, j) => dateDe(s, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    const joursDemande = (d) => (d.jours.length === 1 ? jourLong(d.semaine, d.jours[0])
      : `du ${jourLong(d.semaine, d.jours[0])} au ${jourLong(d.semaine, d.jours[d.jours.length - 1])}`);
    const signaler = (type) => racine.dispatchEvent(new CustomEvent("harmovet:action", { bubbles: true, detail: { type } }));

    // ---------- Contenu d'une case ----------
    const resume = (c) => (c.t === "ferie" ? "jour férié" : c.t === "repos" ? "repos" : c.t === "conge" ? "en congé" : `${POSTES[c.p].nom}, ${plages(c).join(" et ")}`);
    const contenuCase = (c) => (c.t === "ferie" ? "<strong>Férié</strong>" : c.t === "repos" ? "<span>Repos</span>" : c.t === "conge" ? "<strong>Congés</strong>"
      : `${plages(c).map((p) => `<b>${p}</b>`).join("")}<small>${POSTES[c.p].nom}</small>`);
    const classeCase = (c) => `hv-case hv-${c.t}`;
    const styleCase = (c) => (c.t === "travail" ? ` style="--p:${POSTES[c.p].c}"` : "");
    const choisie = (p, j) => etat.fiche && etat.fiche.qui === p.id && etat.fiche.jour === j;
    const boutonCase = (p, j, c) => `<button type="button" class="${classeCase(c)}${choisie(p, j) ? " hv-choisie" : ""}"${c.t === "ferie" ? " disabled" : ""}${styleCase(c)} data-k="case-${p.id}-${j}" data-a="case" data-qui="${p.id}" data-jour="${j}"
      aria-label="${p.court}, ${JOURS[j]} : ${resume(c)}${c.t === "ferie" ? "" : ". Modifier"}">${contenuCase(c)}</button>`;

    // ---------- Vues ----------
    function vuePlanning() {
      const s = etat.semaine, plan = planning(s);
      const depasse = EQUIPE.map((p) => [p, total(s, p.id) - contratDe(s, p)]).filter(([, e]) => e > 2);
      const debut = dateDe(s, 0), fin = dateDe(s, 5);
      const memeMois = debut.getMonth() === fin.getMonth();
      const periode = `${debut.toLocaleDateString("fr-FR", { day: "numeric", ...(memeMois ? {} : { month: "short" }) })} au ${fin.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
      const ecart = (p) => {
        const e = total(s, p.id) - contratDe(s, p);
        return `<span class="hv-ecart ${e > 0 ? "plus" : e < 0 ? "moins" : ""}">${e === 0 ? "=" : `${e > 0 ? "+" : "−"}${duree(e)}`}</span>`;
      };
      return `
        <div class="hv-barre">
          <div class="hv-semaine"><button type="button" data-k="avant" data-a="semaine" data-pas="-1" aria-label="Semaine précédente">‹</button>
            <strong aria-live="polite">${periode}</strong><button type="button" data-k="apres" data-a="semaine" data-pas="1" aria-label="Semaine suivante">›</button></div>
          <span class="hv-lettre">Semaine ${lettre(s)}</span>
          <ul class="hv-legende" aria-hidden="true">${Object.values(POSTES).map((p) => `<li style="--p:${p.c}">${p.nom}</li>`).join("")}</ul>
        </div>
        ${depasse.length ? `<p class="hv-alerte">${depasse.map(([p, e]) => `${p.court} dépasse son contrat de ${duree(e)}`).join(" · ")}</p>` : ""}
        <div class="hv-table-cadre">
          <table class="hv-table">
            <thead><tr><th scope="col">Équipe</th>${JOURS.map((j, i) => `<th scope="col"${s === 0 && i === indexAuj ? ' class="auj"' : ""}>${j.slice(0, 3)}. ${dateDe(s, i).getDate()}</th>`).join("")}<th scope="col">Total</th><th scope="col">Écart</th></tr></thead>
            <tbody>${EQUIPE.map((p) => `<tr><th scope="row">${p.nom}<small>${p.role}</small></th>${plan[p.id].map((c, j) => `<td>${boutonCase(p, j, c)}</td>`).join("")}<td class="hv-total">${duree(total(s, p.id))}</td><td class="hv-total">${ecart(p)}</td></tr>`).join("")}</tbody>
          </table>
        </div>
        <div class="hv-journee">
          <div class="hv-jours" role="group" aria-label="Jour affiché">${JOURS.map((j, i) => `<button type="button" data-k="jour-${i}" data-a="jour" data-jour="${i}" aria-pressed="${i === etat.jour}" aria-label="${jourLong(s, i)}">${j.slice(0, 1).toUpperCase()}<b>${dateDe(s, i).getDate()}</b></button>`).join("")}</div>
          <ul>${EQUIPE.map((p) => `<li><span>${p.nom}<small>${p.role}</small></span>${boutonCase(p, etat.jour, plan[p.id][etat.jour]).replace(`data-k="case-`, `data-k="jourcase-`)}</li>`).join("")}</ul>
        </div>`;
    }

    function vueConges() {
      const ligne = (d) => {
        const p = personne(d.qui);
        const fin = d.statut === "attente"
          ? `<span class="hv-actions"><button type="button" class="hv-btn" data-k="ok-${d.n}" data-a="valider" data-n="${d.n}">Valider</button><button type="button" class="hv-btn hv-btn-2" data-k="non-${d.n}" data-a="refuser" data-n="${d.n}">Refuser</button></span>`
          : `<span class="hv-statut ${d.statut}">${d.statut === "valide" ? "Validée" : "Refusée"}</span>`;
        return `<li><div><strong>${p.nom}</strong><span>${joursDemande(d)}</span>${d.motif ? `<em>« ${d.motif} »</em>` : ""}</div>${fin}</li>`;
      };
      return `
        <ul class="hv-liste">${etat.demandes.map(ligne).join("")}</ul>
        <form class="hv-form" data-f="demande">
          <strong>Poser une demande à la place de…</strong>
          <label>Personne<select name="qui">${EQUIPE.map((p) => `<option value="${p.id}"${p.id === "hugo" ? " selected" : ""}>${p.nom}</option>`).join("")}</select></label>
          <label>Jour<select name="jour">${JOURS.map((j, i) => `<option value="${i}"${i === 2 ? " selected" : ""}>${j} ${dateDe(0, i).getDate()}</option>`).join("")}</select></label>
          <button type="submit" class="hv-btn hv-btn-2" data-k="demander">Envoyer la demande</button>
        </form>`;
    }

    function vuePharmacie() {
      const filtres = [[1, "Périme bientôt"], [3, "Dans les 3 mois"], [99, "Tout le stock"]];
      const garde = etat.produits.filter((p) => p.mois < etat.filtre);
      return `
        <div class="hv-barre">
          <div class="hv-puces" role="group" aria-label="Produits affichés">${filtres.map(([m, n]) => `<button type="button" data-k="filtre-${m}" data-a="filtre" data-mois="${m}" aria-pressed="${m === etat.filtre}">${n}<b>${etat.produits.filter((p) => p.mois < m && p.stock).length}</b></button>`).join("")}</div>
          <p class="hv-pertes">Pertes du mois <strong>${euros(etat.pertes)}</strong></p>
        </div>
        <ul class="hv-liste">${garde.map((p) => {
          const i = etat.produits.indexOf(p);
          return `<li class="${p.stock ? "" : "vide"}"><div><strong>${p.nom}</strong><span>Périme le ${dansMois(p.mois).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span></div>
            <span class="hv-stock ${p.mois === 0 ? "rouge" : ""}">${p.stock} en stock</span>
            <button type="button" class="hv-btn hv-btn-2" data-k="retirer-${i}" data-a="retirer" data-i="${i}" ${p.stock ? "" : "disabled"} aria-label="Retirer 1 ${p.nom}">Retirer 1</button></li>`;
        }).join("")}</ul>`;
    }

    function vueProcedures() {
      const p = PROCEDURES[etat.procedure];
      return `
        <div class="hv-barre"><div class="hv-puces" role="group" aria-label="Procédure affichée">${PROCEDURES.map((x, i) => `<button type="button" data-k="proc-${i}" data-a="procedure" data-i="${i}" aria-pressed="${i === etat.procedure}">${x.titre}</button>`).join("")}</div></div>
        <ol class="hv-etapes" aria-label="${p.titre}">${p.etapes.map(([t, d]) => `<li><div><strong>${t}</strong><span>${d}</span></div></li>`).join("")}</ol>`;
    }

    function vueTaches() {
      const faites = etat.taches.filter((t) => t.fait).length;
      return `
        <p class="hv-avance"><span style="--part:${faites / etat.taches.length}"></span>${faites} sur ${etat.taches.length} ${faites > 1 ? "faites" : "faite"}</p>
        <ul class="hv-liste hv-coches">${etat.taches.map((t, i) => `<li><label><input type="checkbox" data-k="tache-${i}" data-i="${i}" ${t.fait ? "checked" : ""}><span><strong>${t.nom}</strong><span>${t.quand}</span></span></label></li>`).join("")}</ul>`;
    }

    const TETES = {
      planning: ["Planning", "Cliquez sur une case pour changer un poste ou un horaire."],
      conges: ["Congés", "Une demande validée s'inscrit toute seule dans le planning."],
      pharmacie: ["Pharmacie", "Ce qui périme d'abord, et ce que cela coûte."],
      procedures: ["Procédures", "Une fiche claire, la même pour toute l'équipe."],
      taches: ["Mes tâches", "Les vôtres, celles qui reviennent, celles qu'on vous confie."],
    };
    const CONTENUS = { planning: vuePlanning, conges: vueConges, pharmacie: vuePharmacie, procedures: vueProcedures, taches: vueTaches };

    function fiche() {
      if (!etat.fiche) return "";
      const { qui, jour } = etat.fiche, p = personne(qui), c = planning(etat.semaine)[qui][jour];
      const poste = c.t === "travail" ? c.p : "", h = c.t === "travail" ? c.h : "";
      return `<div class="hv-fiche${jour > 2 ? " hv-gauche" : ""}" role="dialog" aria-label="Modifier la journée ${de(p.court)}">
        <div class="hv-fiche-tete"><strong>${p.nom}</strong><span>${jourLong(etat.semaine, jour)}</span>
          <button type="button" class="hv-x" data-k="fermer" data-a="fermer" aria-label="Fermer">×</button></div>
        <div role="group" aria-label="Poste" class="hv-choix">${Object.entries(POSTES).map(([k, v]) => `<button type="button" style="--p:${v.c}" data-k="poste-${k}" data-a="poste" data-v="${k}" aria-pressed="${k === poste}">${v.nom}</button>`).join("")}</div>
        <div role="group" aria-label="Horaires" class="hv-choix hv-choix-h">${Object.entries(HORAIRES).map(([k, v]) => `<button type="button" data-k="horaire-${k}" data-a="horaire" data-v="${k}" aria-pressed="${k === h}">${v.nom}<small>${v.h.map(([a, b]) => `${heure(a)}–${heure(b)}`).join(", ")}</small></button>`).join("")}</div>
        <button type="button" class="hv-btn hv-btn-2" data-k="repos" data-a="repos" ${c.t === "repos" ? "disabled" : ""}>Mettre au repos</button>
      </div>`;
    }

    racine.classList.add("hv");
    racine.dataset.couleur = "harmovet";
    racine.innerHTML = `
      <div class="hv-bandeau">
        <span class="hv-clinique"><img src="assets/img/logiciels/harmovet-icone.svg" alt="" width="28" height="28">Clinique des Trois Moustaches</span>
        <span class="hv-imaginaire">Clinique imaginaire</span>
      </div>
      <div class="hv-corps">
        <div class="hv-menu"><nav aria-label="Modules de la démo"></nav>
          <div class="hv-couleurs" role="group" aria-label="Couleurs de la clinique"><span>Vos couleurs</span>${COULEURS.map((c) => `<button type="button" data-a="couleur" data-v="${c.id}" style="--c:${c.c}" aria-label="${c.nom}" title="${c.nom}" aria-pressed="${c.id === "harmovet"}"></button>`).join("")}</div>
        </div>
        <div class="hv-page"><div class="hv-tete"></div><div class="hv-contenu"></div></div>
        <div class="hv-tiroir"></div>
        <p class="hv-message" role="status" aria-live="polite"></p>
      </div>`;
    const zone = (c) => racine.querySelector(c);

    function afficher(focus) {
      const actif = focus ?? (racine.contains(document.activeElement) ? document.activeElement.dataset.k : null);
      const defil = zone(".hv-table-cadre")?.scrollLeft ?? 0;
      const n = attente();
      zone(".hv-menu nav").innerHTML = VUES.map(([k, nom]) => `<button type="button" data-k="vue-${k}" data-a="vue" data-v="${k}"${k === etat.vue ? ' aria-current="page"' : ""}>${icone(k)}<span>${nom}</span>${k === "conges" && n ? `<b aria-label="${pluriel(n, "demande")} en attente">${n}</b>` : ""}</button>`).join("");
      zone(".hv-tete").innerHTML = `<p class="hv-titre">${TETES[etat.vue][0]}</p><p>${TETES[etat.vue][1]}</p>`;
      zone(".hv-contenu").innerHTML = CONTENUS[etat.vue]();
      zone(".hv-tiroir").innerHTML = fiche();
      const cadre = zone(".hv-table-cadre");
      if (cadre) cadre.scrollLeft = defil;
      if (actif) [...racine.querySelectorAll(`[data-k="${actif}"]`)].find((e) => e.offsetParent !== null)?.focus({ preventScroll: true });
    }
    let minuterie = 0;
    function dire(texte) {
      const m = zone(".hv-message");
      m.textContent = texte;
      m.classList.add("visible");
      clearTimeout(minuterie);
      minuterie = setTimeout(() => m.classList.remove("visible"), 4200);
    }
    const allerA = (vue) => { etat.vue = vue; etat.fiche = null; };
    let retour = null; // la case d'où l'on vient, pour y remettre le clavier en fermant
    const fermerFiche = () => { etat.fiche = null; afficher(retour); };
    function changer(maj) {
      const { qui, jour } = etat.fiche, plan = planning(etat.semaine)[qui], avant = plan[jour];
      const base = avant.t === "travail" ? avant : { t: "travail", p: personne(qui).role === "Vétérinaire" ? "consult" : "accueil", h: "journee" };
      plan[jour] = maj === "repos" ? { t: "repos" } : { ...base, t: "travail", ...maj };
      const p = personne(qui), e = total(etat.semaine, qui) - contratDe(etat.semaine, p);
      afficher();
      dire(`${p.court}, ${JOURS[jour]} : ${resume(plan[jour])}. Total ${duree(total(etat.semaine, qui))}${e > 0 ? `, soit ${duree(e)} de plus que son contrat` : ""}.`);
      signaler("planning");
    }

    const ACTIONS = {
      vue: (b) => { allerA(b.dataset.v); afficher(); signaler(`vue-${b.dataset.v}`); },
      semaine: (b) => { etat.semaine = Math.min(8, Math.max(-8, etat.semaine + Number(b.dataset.pas))); etat.fiche = null; afficher(); },
      jour: (b) => { etat.jour = Number(b.dataset.jour); etat.fiche = null; afficher(); },
      case: (b) => {
        const memes = etat.fiche && etat.fiche.qui === b.dataset.qui && etat.fiche.jour === Number(b.dataset.jour);
        retour = b.dataset.k;
        if (memes) { fermerFiche(); return; }
        etat.fiche = { qui: b.dataset.qui, jour: Number(b.dataset.jour) };
        afficher("fermer");
      },
      fermer: fermerFiche,
      poste: (b) => changer({ p: b.dataset.v }),
      horaire: (b) => changer({ h: b.dataset.v }),
      repos: () => { changer("repos"); afficher("fermer"); },
      valider: (b) => {
        const d = etat.demandes.find((x) => x.n === Number(b.dataset.n));
        d.statut = "valide";
        for (const j of d.jours) if (planning(d.semaine)[d.qui][j].t !== "ferie") planning(d.semaine)[d.qui][j] = { t: "conge" };
        afficher("vue-planning");
        dire(`C'est validé. ${personne(d.qui).court} est en congé dans le planning, ${joursDemande(d)}.`);
        signaler("conge");
      },
      refuser: (b) => {
        const d = etat.demandes.find((x) => x.n === Number(b.dataset.n));
        d.statut = "refuse";
        afficher("vue-conges");
        dire(`Demande ${de(personne(d.qui).court)} refusée. Le planning ne change pas.`);
      },
      filtre: (b) => { etat.filtre = Number(b.dataset.mois); afficher(); },
      retirer: (b) => {
        const p = etat.produits[Number(b.dataset.i)];
        if (!p.stock) return;
        p.stock -= 1;
        etat.pertes += p.prix;
        afficher();
        dire(`Un produit retiré : ${p.nom}. ${euros(p.prix)} de perte notée.`);
        signaler("pharmacie");
      },
      procedure: (b) => { etat.procedure = Number(b.dataset.i); afficher(); signaler("procedure"); },
      couleur: (b) => {
        racine.dataset.couleur = b.dataset.v;
        for (const x of racine.querySelectorAll('[data-a="couleur"]')) x.setAttribute("aria-pressed", String(x === b));
        signaler("couleur");
      },
    };
    racine.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]");
      if (b && racine.contains(b)) ACTIONS[b.dataset.a](b);
    });
    racine.addEventListener("change", (e) => {
      if (e.target.type !== "checkbox") return;
      etat.taches[Number(e.target.dataset.i)].fait = e.target.checked;
      afficher();
      signaler("tache");
    });
    racine.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target), qui = f.get("qui");
      etat.demandes.unshift({ n: numeroDemande++, qui, semaine: 0, jours: [Number(f.get("jour"))], statut: "attente", motif: "" });
      afficher();
      dire(`Demande envoyée. Claire, la responsable, est prévenue : à vous de valider pour ${personne(qui).court}.`);
    });
    racine.addEventListener("keydown", (e) => { if (e.key === "Escape" && etat.fiche) { e.stopPropagation(); fermerFiche(); } });
    afficher();
  }

  for (const racine of document.querySelectorAll("[data-harmovet]")) monter(racine);
})();
