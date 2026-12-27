// Onglets : un seul sujet affiché à la fois (pages Questions et Réalisation).
// Les autres restent dans la page : la recherche du navigateur (Ctrl + F) et les moteurs les trouvent. Sans JavaScript, tout est affiché.
(() => {
  // « until-found » : caché, mais trouvable par la recherche. Les navigateurs plus anciens cachent simplement.
  const CACHE = "onbeforematch" in window ? "until-found" : true;
  for (const nav of document.querySelectorAll("[data-onglets]")) {
    const liens = [...nav.querySelectorAll('a[href^="#"]')];
    const panneau = (a) => document.getElementById(a.hash.slice(1));
    const montrer = (choisi) => {
      for (const a of liens) {
        const oui = a === choisi;
        if (oui) { a.setAttribute("aria-current", "true"); panneau(a).hidden = false; } else { a.removeAttribute("aria-current"); panneau(a).hidden = CACHE; }
      }
    };
    const selonAdresse = () => liens.find((a) => a.hash === location.hash);
    nav.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a || !liens.includes(a)) return;
      // L'adresse change (lien à partager, bouton Retour), sans que la page saute.
      e.preventDefault();
      history.pushState(null, "", a.hash);
      montrer(a);
    });
    window.addEventListener("popstate", () => montrer(selonAdresse() ?? liens[0]));
    for (const a of liens) panneau(a).addEventListener("beforematch", () => montrer(a));
    nav.classList.add("actif");
    montrer(selonAdresse() ?? liens[0]);
  }
})();
