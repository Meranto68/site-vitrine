// Page « Tester mon site » : le bilan se construit au fil des réponses, dans la page. Rien n'est envoyé ni enregistré.
// Règle (expliquée en clair au bas de la page) : formule B à partir de 3 points « fond » ou de 6 points au total, sinon formule A.
(() => {
  const form = document.getElementById("test");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const questions = [...form.querySelectorAll(".question")];
  const feuilles = [...document.querySelectorAll(".bilan-pile .pile > span")];
  const barre = $("bilanBarre");
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

  // Réponse donnée depuis l'accueil (tester-mon-site.html#mobile=oui) : ce qui suit « # » reste dans le navigateur.
  const recu = new URLSearchParams(location.hash.includes("=") ? location.hash.slice(1) : "");
  for (const q of questions) {
    const v = recu.get(q.dataset.code);
    if (["oui", "non", "ne-sait-pas"].includes(v)) q.querySelector(`input[value="${v}"]`).checked = true;
  }

  function remplir(zone, liste) {
    zone.hidden = liste.length === 0;
    zone.querySelector("ul").replaceChildren(...liste.map((q) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${q.id}`;
      a.textContent = q.dataset.court;
      li.append(a);
      return li;
    }));
  }

  function calculer() {
    const revoir = [], inconnus = [];
    let repondues = 0;
    questions.forEach((q, i) => {
      const choix = q.querySelector("input:checked");
      const pourquoi = q.querySelector(".question-pourquoi");
      let etat = "";
      if (choix) {
        repondues++;
        etat = choix.value === "ne-sait-pas" ? "inconnu" : choix.value === q.dataset.mauvais ? "revoir" : "bon";
      }
      if (etat === "revoir") revoir.push(q);
      if (etat === "inconnu") inconnus.push(q);
      pourquoi.hidden = etat !== "revoir";
      if (etat) feuilles[i].dataset.etat = etat; else delete feuilles[i].dataset.etat;
    });

    const total = questions.length;
    const fini = repondues === total;
    const fond = revoir.filter((q) => q.dataset.nature === "fond").length;
    const formule = fond >= 3 || revoir.length >= 6 ? "B" : "A";

    $("bilanCompte").textContent = repondues === 0
      ? "Aucune réponse pour l'instant"
      : `${pluriel(repondues, "réponse")} sur ${total}${revoir.length ? `, ${pluriel(revoir.length, "point")} à revoir` : ""}`;

    let titre = "Votre bilan";
    let texte = "Il se construit au fil de vos réponses. Chaque question est une feuille de la pile\u00a0: elle se décale quand il y a quelque chose à revoir.";
    if (fini && revoir.length === 0 && inconnus.length === 0) {
      titre = "Votre site tient la route";
      texte = "Rien à refaire. Gardez-le, et continuez à le mettre à jour. Si le temps vous manque, le suivi mensuel est là pour cela.";
    } else if (fini && revoir.length === 0) {
      titre = "Rien d'alarmant";
      texte = `Il reste ${pluriel(inconnus.length, "point")} à vérifier. Envoyez-nous l'adresse de votre site\u00a0: nous regardons pour vous.`;
    } else if (fini && formule === "A") {
      titre = "Un rafraîchissement devrait suffire";
      texte = "Le fond de votre site tient encore. Design modernisé, textes mis à jour, corrections techniques\u00a0: c'est la formule A, prête en 5 jours ouvrés.";
    } else if (fini) {
      titre = "Une refonte serait plus efficace";
      texte = "Trop de points se cumulent pour les corriger un par un. Mieux vaut repartir de vos besoins\u00a0: c'est la formule B, prête en 10 jours ouvrés.";
    } else if (repondues > 0) {
      titre = "Votre bilan prend forme";
      texte = revoir.length ? "Continuez\u00a0: le conseil s'affiche à la dixième réponse." : "Rien à signaler pour l'instant. Continuez\u00a0!";
    }
    $("bilanTitre").textContent = titre;
    $("bilanTexte").textContent = texte;
    remplir($("bilanRevoir"), revoir);
    remplir($("bilanVerifier"), inconnus);

    // Lien vers le formulaire : des codes connus, placés après « # » (non transmis au serveur), traduits en phrases par contact.js.
    const suite = $("bilanAction");
    suite.hidden = !(revoir.length || inconnus.length);
    const lien = suite.querySelector("a");
    const p = new URLSearchParams();
    if (fini && revoir.length) p.set("formule", formule);
    if (revoir.length) p.set("points", revoir.map((q) => q.dataset.code).join(","));
    if (inconnus.length) p.set("verifier", inconnus.map((q) => q.dataset.code).join(","));
    lien.href = `contact.html#${p.toString().replaceAll("%2C", ",")}`;
    lien.textContent = revoir.length ? "Demander un devis avec ces points" : "Faire vérifier mon site";
    $("bilanNote").hidden = !fini;

    barre.hidden = repondues === 0;
    barre.querySelector("span").textContent = `${repondues} sur ${total}${revoir.length ? ` · ${revoir.length} à revoir` : ""}`;
  }

  form.addEventListener("change", calculer);
  form.addEventListener("reset", () => setTimeout(calculer));
  form.addEventListener("submit", (e) => e.preventDefault());
  calculer();
  // Première question déjà répondue depuis l'accueil : on arrive directement sur la suivante.
  if ([...recu].length) questions.find((q) => !q.querySelector("input:checked"))?.scrollIntoView({ behavior: "instant" });

  // La barre du bas (téléphone) s'efface quand le bilan est à l'écran.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { barre.style.visibility = e[e.length - 1].isIntersecting ? "hidden" : ""; }).observe($("bilan"));
  }
})();
