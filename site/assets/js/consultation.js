// Page Assistant : la consultation de Rose se joue une phrase à la fois, et la fiche se remplit.
// - Elle démarre quand on la voit, une seule fois ; Pause, Phrase précédente et Phrase suivante la commandent.
// - « Réduire les animations » : rien ne part tout seul, on avance phrase par phrase.
// - Sans JavaScript : toutes les phrases et toute la fiche sont affichées.
(() => {
  const scene = document.querySelector("[data-consultation]");
  if (!scene) return;
  const root = document.documentElement;
  const reduit = () => root.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const paroles = [...scene.querySelectorAll(".cs-paroles li")], lignes = [...scene.querySelectorAll("[data-l]")];
  const commandes = scene.querySelector(".cs-commandes"), lire = commandes.querySelector("[data-lire]"), reperes = commandes.querySelector(".cs-reperes");
  const dernier = paroles.length - 1;
  let ici = 0, minuterie = 0, joue = false;

  reperes.append(...paroles.map(() => document.createElement("i")));
  const vers = (p) => (p.dataset.vers || "").split(" ").filter(Boolean);
  function montrer(n) {
    ici = Math.max(0, Math.min(dernier, n));
    const dites = new Set(paroles.slice(0, ici + 1).flatMap(vers)), neuves = vers(paroles[ici]);
    paroles.forEach((p, k) => p.classList.toggle("ici", k === ici));
    for (const l of lignes) { l.classList.toggle("a-venir", !dites.has(l.dataset.l)); l.classList.toggle("neuve", neuves.includes(l.dataset.l)); }
    [...reperes.children].forEach((r, k) => r.classList.toggle("passe", k <= ici));
    commandes.querySelector('[data-aller="-1"]').disabled = ici === 0;
    commandes.querySelector('[data-aller="1"]').disabled = ici === dernier;
    lire.textContent = joue ? "Pause" : ici === dernier ? "Rejouer" : "Lire";
    scene.classList.toggle("parle", joue && ici < dernier);
  }
  function suite() {
    clearTimeout(minuterie);
    if (!joue) return;
    // Le temps de lire la phrase, et sa remarque s'il y en a une.
    minuterie = setTimeout(() => { if (ici + 1 >= dernier) joue = false; montrer(ici + 1); suite(); }, 1500 + paroles[ici].textContent.length * 26);
  }
  function jouer(oui) { joue = oui; montrer(ici); suite(); }

  lire.addEventListener("click", () => { if (!joue && ici === dernier) ici = 0; jouer(!joue); });
  commandes.addEventListener("click", (e) => {
    const b = e.target.closest("[data-aller]");
    if (!b) return;
    joue = false;
    montrer(ici + Number(b.dataset.aller));
    suite();
  });

  scene.classList.add("pas-a-pas");
  commandes.hidden = false;
  montrer(reduit() ? dernier : 0);
  if (reduit()) return;
  new IntersectionObserver((entrees, obs) => {
    if (!entrees.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    setTimeout(() => { if (ici === 0 && !joue) jouer(true); }, 700);
  }, { threshold: .5 }).observe(scene);
})();
