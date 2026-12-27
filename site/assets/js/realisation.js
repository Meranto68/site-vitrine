// Page Réalisation : l'ordinateur et le téléphone de l'en-tête, le comparateur avant / après.
(() => {
  const root = document.documentElement;
  const animationsReduites = () => root.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Comparateur avant / après ----------
  // La poignée (souris, doigt) et la réglette (clavier) règlent la part de l'ancien site visible.
  // On fait défiler l'écran pour parcourir les deux pages : chacune avance au prorata de sa hauteur.
  for (const comp of document.querySelectorAll("[data-comparateur]")) {
    const curseur = comp.querySelector(".comparateur-curseur");
    const maj = () => {
      comp.style.setProperty("--position", `${curseur.value}%`);
      curseur.setAttribute("aria-valuetext", `${curseur.value} % de l'ancien site visible`);
    };
    curseur.addEventListener("input", maj);
    maj();

    const cadre = comp.querySelector(".comparateur-cadre");
    const defil = comp.querySelector(".comparateur-defil");
    const piste = comp.querySelector(".comparateur-piste");
    const vue = comp.querySelector(".comparateur-vue");
    const poignee = comp.querySelector(".comparateur-poignee");
    if (!cadre || !defil || !piste || !vue) continue;
    const images = [...vue.querySelectorAll("img")];

    const caler = () => {
      const hauteur = defil.clientHeight;
      const reste = defil.scrollHeight - hauteur;
      const part = reste > 0 ? defil.scrollTop / reste : 0;
      for (const img of images) {
        const course = Math.max(0, img.offsetHeight - hauteur);
        img.style.transform = `translateY(${(-part * course).toFixed(1)}px)`;
      }
    };
    const mesurer = () => {
      const hauteur = defil.clientHeight;
      vue.style.height = `${hauteur}px`;
      piste.style.height = `${Math.max(hauteur, ...images.map((img) => img.offsetHeight))}px`;
      caler();
    };
    defil.addEventListener("scroll", caler, { passive: true });
    for (const img of images) img.addEventListener("load", mesurer);
    if ("ResizeObserver" in window) new ResizeObserver(mesurer).observe(defil);
    comp.addEventListener("comparateur:reinitialiser", () => {
      defil.scrollTop = 0;
      mesurer();
    });
    mesurer();

    if (poignee) {
      const placer = (x) => {
        const zone = defil.getBoundingClientRect();
        const valeur = Math.round(Math.min(100, Math.max(0, ((x - zone.left) / zone.width) * 100)));
        curseur.value = String(valeur);
        maj();
      };
      poignee.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        poignee.setPointerCapture(e.pointerId);
        placer(e.clientX);
      });
      poignee.addEventListener("pointermove", (e) => {
        if (poignee.hasPointerCapture(e.pointerId)) placer(e.clientX);
      });
    }
  }
  // Bascule ordinateur / téléphone (page Réalisation).
  for (const bouton of document.querySelectorAll("[data-ecran]")) {
    bouton.addEventListener("click", () => {
      const ecran = bouton.dataset.ecran;
      for (const b of document.querySelectorAll("[data-ecran]")) b.setAttribute("aria-pressed", String(b === bouton));
      for (const comp of document.querySelectorAll("[data-ecran-actif]")) {
        comp.dataset.ecranActif = ecran;
        for (const img of comp.querySelectorAll("img[data-ordinateur]")) {
          img.src = img.dataset[ecran];
          img.alt = img.alt.replace(/sur (ordinateur|téléphone)/, `sur ${ecran === "telephone" ? "téléphone" : "ordinateur"}`);
        }
        comp.dispatchEvent(new Event("comparateur:reinitialiser"));
      }
    });
  }

  // ---------- Scène 3D : ordinateur et téléphone ----------
  // L'écran défile au rythme de la page ; la scène s'incline vers la souris. Rien ne bouge si les animations sont réduites.
  const scenes = [...document.querySelectorAll("[data-scene]")];

  // Avancement : 0 quand la scène est entièrement visible (ou à l'ouverture de la page), 1 quand elle sort par le haut.
  const avancementBrut = (r, h) => (h * .92 - r.bottom) / (h * .8);
  const depart = new Map(scenes.map((s) => [s, Math.max(0, avancementBrut(s.getBoundingClientRect(), window.innerHeight))]));
  let attente = 0;
  function majScenes() {
    attente = 0;
    const h = window.innerHeight;
    for (const scene of scenes) {
      if (animationsReduites()) {
        scene.style.setProperty("--defil", "0");
        scene.style.removeProperty("--rx");
        scene.style.removeProperty("--ry");
        continue;
      }
      const r = scene.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) continue;
      const d = depart.get(scene) || 0;
      const p = Math.min(1, Math.max(0, (avancementBrut(r, h) - d) / (1 - d)));
      scene.style.setProperty("--defil", (p * p * (3 - 2 * p)).toFixed(4));
    }
  }
  const demander = () => { if (!attente) attente = requestAnimationFrame(majScenes); };
  window.addEventListener("scroll", demander, { passive: true });
  window.addEventListener("resize", demander, { passive: true });
  new MutationObserver(demander).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  majScenes();

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    for (const scene of scenes) {
      scene.addEventListener("pointermove", (e) => {
        if (animationsReduites()) return;
        const r = scene.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        scene.style.setProperty("--ry", `${(-17 + x * 18).toFixed(2)}deg`);
        scene.style.setProperty("--rx", `${(9 - y * 10).toFixed(2)}deg`);
      });
      scene.addEventListener("pointerleave", () => {
        scene.style.removeProperty("--rx");
        scene.style.removeProperty("--ry");
      });
    }
  }
})();
