// Page Sites web, « Et avec ceci ? » : on appuie sur une touche, sa ligne s'imprime sur le ticket. Le bouton emporte la formule et les
// options vers « Nous écrire » (contact.js), par l'adresse de la page : le formulaire marche donc aussi sans ce script.
(() => {
  const form = document.querySelector("#options form");
  if (!form) return;
  const touches = [...form.querySelectorAll('input[name="options"]')], annonce = form.querySelector("[data-annonce]");
  const ligne = (nom) => form.querySelector(`[data-ligne="${nom}"]`);
  const FORMULES = {
    A: { formule: "Rafraîchissement", pages: "jusqu'à 5", retouches: "2 tours au maximum" },
    B: { formule: "Refonte complète", pages: "6 à 10", retouches: "3 tours au maximum" },
  };
  // La refonte comprend déjà deux options : leurs touches restent allumées. Le choix fait avant revient avec le rafraîchissement.
  const voulues = new Set();

  function imprimer(e) {
    const refonte = form.elements.formule.value === "B";
    if (e?.target.name === "options") voulues[e.target.checked ? "add" : "delete"](e.target.value);
    for (const [nom, texte] of Object.entries(FORMULES[form.elements.formule.value])) ligne(nom).textContent = texte;
    const choisies = [];
    for (const touche of touches) {
      const comprise = refonte && touche.hasAttribute("data-compris"), li = ligne(touche.value);
      touche.disabled = comprise;
      touche.checked = comprise || voulues.has(touche.value);
      li.classList.toggle("absente", !touche.checked);
      li.lastElementChild.textContent = comprise ? li.dataset.compris : "en plus";
      if (touche.checked && !comprise) choisies.push(li.firstElementChild.textContent.replace(/^./, (l) => l.toLowerCase()));
    }
    if (e) annonce.textContent = `${ligne("formule").textContent}${choisies.length ? `, avec : ${choisies.join(", ")}` : ", sans option"}.`;
  }
  form.addEventListener("change", imprimer);
  imprimer();
})();
