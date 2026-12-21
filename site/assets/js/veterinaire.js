// Page vétérinaires : la même page de clinique, un mardi à 10 h ou un dimanche à 22 h (vraies captures).
(() => {
  const demo = document.querySelector("[data-demo]");
  if (!demo) return;
  const boutons = [...demo.querySelectorAll(".bascule-bouton")];
  for (const bouton of boutons) {
    bouton.addEventListener("click", () => {
      demo.dataset.moment = bouton.dataset.moment;
      for (const b of boutons) b.setAttribute("aria-pressed", String(b === bouton));
    });
  }
})();
