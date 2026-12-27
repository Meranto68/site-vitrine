// Page « Tester mon site » : une question à la fois, puis le bilan. Tout se passe dans la page, rien n'est envoyé ni enregistré.
// Règle (écrite sous le bilan) : refonte à partir de 3 points de contenu (« fond ») ou de 6 points au total, sinon rafraîchissement.
// Sans JavaScript : les dix questions sont affichées, à se poser soi-même.
(() => {
  const jeu = document.getElementById("test");
  if (!jeu) return;
  const $ = (id) => document.getElementById(id);
  const questions = [...jeu.querySelectorAll("[data-code]")], reponses = questions.map(() => null);
  const avance = jeu.querySelector(".test-avance"), barre = jeu.querySelector(".test-barre"), choix = jeu.querySelector(".test-reponses");
  const liste = jeu.querySelector(".test-questions"), bilan = $("bilan"), retour = choix.querySelector("[data-retour]");
  const total = questions.length;
  let ici = 0;

  barre.append(...questions.map(() => document.createElement("i")));
  const etat = (i) => (reponses[i] === null ? "" : reponses[i] === "ne-sait-pas" ? "inconnu" : reponses[i] === questions[i].dataset.mauvais ? "revoir" : "bon");

  function montrer(n, focus) {
    ici = n;
    const fini = n >= total;
    questions.forEach((q, i) => { q.hidden = i !== n; });
    [...barre.children].forEach((b, i) => { b.className = `${etat(i)}${i === n ? " ici" : ""}`; });
    avance.hidden = choix.hidden = liste.hidden = fini;
    bilan.hidden = !fini;
    if (fini) { conclure(); $("bilanTitre").focus(); return; }
    avance.querySelector("[data-compte]").textContent = `Question ${n + 1} sur ${total}`;
    retour.disabled = n === 0;
    for (const b of choix.querySelectorAll("[data-rep]")) b.setAttribute("aria-pressed", String(b.dataset.rep === reponses[n]));
    if (focus) questions[n].querySelector("h2").focus({ preventScroll: true });
  }

  function conclure() {
    const revoir = questions.filter((_, i) => etat(i) === "revoir"), inconnus = questions.filter((_, i) => etat(i) === "inconnu");
    const formule = revoir.filter((q) => q.dataset.nature === "fond").length >= 3 || revoir.length >= 6 ? "B" : "A";
    const pluriel = (n) => `${n} point${n > 1 ? "s" : ""}`;
    let titre = "Votre site tient la route.", texte = "Rien à refaire. Gardez-le, et continuez à le mettre à jour.";
    if (!revoir.length && inconnus.length) {
      titre = "Rien d'alarmant.";
      texte = `Il reste ${pluriel(inconnus.length)} à vérifier. Envoyez-nous son adresse\u00a0: nous regardons pour vous.`;
    } else if (revoir.length && formule === "A") {
      titre = "Un rafraîchissement suffit.";
      texte = `${pluriel(revoir.length)} à revoir, le fond tient encore. Prêt en 5 jours ouvrés.`;
    } else if (revoir.length) {
      titre = "Mieux vaut le refaire.";
      texte = `${pluriel(revoir.length)} à revoir\u00a0: trop pour les corriger un par un. Prêt en 10 jours ouvrés.`;
    }
    $("bilanTitre").textContent = titre;
    $("bilanTexte").textContent = texte;
    $("bilanPoints").replaceChildren(...[...revoir, ...inconnus].map((q) => {
      const li = document.createElement("li"), nom = document.createElement("strong");
      nom.textContent = q.dataset.court;
      li.append(nom);
      if (inconnus.includes(q)) { li.className = "inconnu"; li.append("À vérifier."); } else li.append(...q.querySelector(".pourquoi").cloneNode(true).childNodes);
      return li;
    }));
    // Lien vers le formulaire : des codes connus, après « # » (non transmis au serveur), traduits en phrases par contact.js.
    const p = new URLSearchParams();
    if (revoir.length) { p.set("formule", formule); p.set("points", revoir.map((q) => q.dataset.code).join(",")); }
    if (inconnus.length) p.set("verifier", inconnus.map((q) => q.dataset.code).join(","));
    const lien = $("bilanLien");
    lien.hidden = !(revoir.length || inconnus.length);
    lien.href = `contact.html#${p.toString().replaceAll("%2C", ",")}`;
    lien.textContent = revoir.length ? "Demander un devis avec ces points" : "Faire vérifier mon site";
  }

  choix.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rep]");
    if (b) { reponses[ici] = b.dataset.rep; montrer(ici + 1, true); }
  });
  retour.addEventListener("click", () => montrer(ici - 1, true));
  jeu.querySelector("[data-refaire]").addEventListener("click", () => { reponses.fill(null); montrer(0, true); });
  jeu.classList.add("pas-a-pas");
  montrer(0, false);
})();
