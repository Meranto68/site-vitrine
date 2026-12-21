// Accueil : la fenêtre « avant / après ». L'étoile du logo passe sur un site ancien et laisse le nouveau derrière elle.
// - À l'arrivée dans l'écran, elle fait le trajet une fois ; ensuite, c'est le visiteur qui la fait glisser
//   (souris, doigt, ou flèches du clavier).
// - Le choix d'un métier change l'exemple, puis l'étoile repasse.
// - « Réduire les animations » : pas de trajet, l'étoile est posée d'emblée ; elle reste déplaçable.
(() => {
  const mue = document.querySelector("[data-mue]");
  if (!mue) return;
  const root = document.documentElement;
  const reduit = () => root.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const corps = mue.querySelector(".mue-corps");
  const ecran = mue.querySelector(".mue-ecran");
  const etoile = mue.querySelector(".mue-etoile");
  const curseur = mue.querySelector(".mue-curseur");
  const metiers = mue.querySelector(".mue-metiers");

  const REPOS = 38; // position de l'étoile après son passage
  const TOURS = 1.5; // tours sur elle-même entre les deux bords : elle « roule » avec le déplacement
  let valeur = REPOS;
  let animation = 0;
  let passee = false;

  function poser(v) {
    valeur = Math.min(100, Math.max(0, v));
    mue.style.setProperty("--pn", valeur.toFixed(2));
    mue.dataset.cote = valeur > 55 ? "avant" : "apres";
    etoile.dataset.tour = ((valeur / 100) * TOURS).toFixed(4);
    curseur.value = String(Math.round(valeur));
    curseur.setAttribute("aria-valuetext", `${Math.round(valeur)} % de l'ancien site visible`);
  }
  const arreter = () => { if (animation) cancelAnimationFrame(animation); animation = 0; };

  /** Déplace l'étoile jusqu'à « cible » en « duree » millisecondes (départ et arrivée en douceur). */
  function glisser(cible, duree) {
    arreter();
    if (reduit()) { poser(cible); return; }
    const depart = valeur;
    let debut = 0;
    const image = (t) => {
      if (!debut) debut = t;
      const x = Math.min(1, (t - debut) / duree);
      const e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      poser(depart + (cible - depart) * e);
      animation = x < 1 ? requestAnimationFrame(image) : 0;
    };
    animation = requestAnimationFrame(image);
  }

  // ---------- Premier passage : quand la fenêtre est bien visible ----------
  if (reduit()) {
    passee = true;
    poser(REPOS);
  } else {
    poser(100);
    new IntersectionObserver((entrees, obs) => {
      if (passee) { obs.disconnect(); return; }
      if (!entrees.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      setTimeout(() => { if (!passee) { passee = true; glisser(REPOS, 1900); } }, 550);
    }, { threshold: .4 }).observe(mue);
  }

  // ---------- Glisser à la souris ou au doigt ----------
  const biais = () => parseFloat(getComputedStyle(mue).getPropertyValue("--b")) || 9;
  const versValeur = (x) => {
    const r = ecran.getBoundingClientRect();
    const b = biais();
    return ((((x - r.left) / r.width) * 100 + b) * 100) / (100 + 2 * b);
  };
  let prise = null;
  corps.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    arreter();
    passee = true;
    const surEtoile = etoile.contains(e.target);
    prise = { id: e.pointerId, x: e.clientX, ecart: surEtoile ? valeur - versValeur(e.clientX) : 0, bouge: false, surEtoile };
    corps.setPointerCapture(e.pointerId);
    if (e.pointerType === "mouse") e.preventDefault();
  });
  corps.addEventListener("pointermove", (e) => {
    if (!prise || e.pointerId !== prise.id) return;
    if (!prise.bouge && Math.abs(e.clientX - prise.x) < 4) return;
    prise.bouge = true;
    poser(versValeur(e.clientX) + prise.ecart);
  });
  const lacher = (e) => {
    if (!prise || e.pointerId !== prise.id) return;
    // Simple clic à côté de l'étoile : elle vient jusque-là.
    if (e.type === "pointerup" && !prise.bouge && !prise.surEtoile) glisser(versValeur(e.clientX), 500);
    prise = null;
  };
  corps.addEventListener("pointerup", lacher);
  corps.addEventListener("pointercancel", lacher);
  curseur.addEventListener("input", () => { arreter(); passee = true; poser(Number(curseur.value)); });

  // ---------- Choix du métier ----------
  metiers.hidden = false;
  const reserve = new Map([...mue.querySelectorAll("template[data-metier]")].map((t) => [t.dataset.metier, [...t.content.children]]));
  const montrees = [...ecran.querySelectorAll(".mini")];
  reserve.set(montrees[0].dataset.metier, montrees);
  metiers.addEventListener("click", (e) => {
    const bouton = e.target.closest("button[data-metier]");
    if (!bouton || bouton.getAttribute("aria-pressed") === "true") return;
    for (const b of metiers.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === bouton));
    for (const m of ecran.querySelectorAll(".mini")) m.remove();
    ecran.prepend(...reserve.get(bouton.dataset.metier));
    arreter();
    passee = true;
    if (reduit()) return;
    poser(100);
    setTimeout(() => glisser(REPOS, 1500), 260);
  });
})();
