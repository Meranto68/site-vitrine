// Page Assistant : la consultation de Rose. Au départ, tout est affiché (paroles à gauche, fiche à droite).
// - Toucher une phrase montre où elle arrive dans la fiche.
// - « Rejouer » refait la consultation : les phrases arrivent une à une, puis la fiche se remplit, comme avec le logiciel.
// - « Réduire les animations » : pas de lecture animée, les phrases restent à toucher.
(() => {
  const scene = document.querySelector("[data-consultation]");
  if (!scene) return;
  const root = document.documentElement;
  const reduit = () => root.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const paroles = [...scene.querySelectorAll(".cs-paroles li")];
  const lignes = [...scene.querySelectorAll("[data-l]")];
  const barre = scene.querySelector(".cs-barre");
  const bouton = barre.querySelector("button");
  const titre = barre.querySelector("[data-titre]");
  const detail = barre.querySelector("[data-detail]");
  const RYTHME = 1150; // une phrase toutes les 1,15 seconde
  let minuterie = 0;

  function montrer(li) {
    const deja = li && li.classList.contains("choisie");
    for (const p of paroles) {
      const oui = p === li && !deja;
      p.classList.toggle("choisie", oui);
      p.querySelector("button").setAttribute("aria-pressed", String(oui));
    }
    const vers = li && !deja ? li.querySelector("button").dataset.vers.split(" ") : [];
    for (const l of lignes) l.classList.toggle("choisie", vers.includes(l.dataset.l));
    scene.classList.toggle("cs-lien", Boolean(li) && !deja);
  }
  scene.querySelector(".cs-paroles").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && scene.dataset.etat === "fini") montrer(b.closest("li"));
  });

  function dire(etat, t, d, texteBouton) {
    scene.dataset.etat = etat;
    titre.textContent = t;
    detail.textContent = d;
    bouton.textContent = texteBouton;
    bouton.disabled = etat === "redaction";
  }
  const finir = () => {
    for (const x of [...paroles, ...lignes]) x.classList.remove("cachee");
    dire("fini", "Rose : fiche remplie", "3 points à vérifier avant de valider", "Rejouer");
  };
  function rediger() {
    clearTimeout(minuterie);
    for (const p of paroles) p.classList.remove("cachee");
    dire("redaction", "Rédaction du compte rendu", "Puis relecture : rien d'inventé, rien d'oublié", "Un instant");
    let i = 0;
    const suivante = () => {
      if (i === lignes.length) { finir(); return; }
      lignes[i++].classList.remove("cachee");
      minuterie = setTimeout(suivante, 170);
    };
    minuterie = setTimeout(suivante, 1100);
  }
  function ecouter() {
    montrer(null);
    if (reduit()) { finir(); return; }
    for (const x of [...paroles, ...lignes]) x.classList.add("cachee");
    dire("ecoute", "J'écoute", "Le vétérinaire parle normalement", "Terminer");
    let i = 0;
    const suivante = () => {
      if (i === paroles.length) { rediger(); return; }
      paroles[i++].classList.remove("cachee");
      minuterie = setTimeout(suivante, RYTHME);
    };
    minuterie = setTimeout(suivante, 500);
  }
  bouton.addEventListener("click", () => (scene.dataset.etat === "ecoute" ? rediger() : ecouter()));
  barre.hidden = false;
})();
