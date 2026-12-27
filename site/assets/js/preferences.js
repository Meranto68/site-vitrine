// Applique les préférences d'affichage AVANT le premier affichage (pas de flash de thème).
// app.js s'en sert aussi pour le panneau « Adapter l'affichage » : MerantoAffichage.lire(), .appliquer(p), .garder(p).
window.MerantoAffichage = (() => {
  const root = document.documentElement, CLE = "meranto-preferences";
  const DEPART = { theme: "auto", taille: 100, contraste: false, doux: false, police: false, espace: false, liens: false, regle: false, calme: false, curseur: false };
  const sombre = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function lire() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch { p = {}; }
    // Réglages gardés par l'ancienne version du panneau
    if (p.contrast !== undefined || p.scale !== undefined) p = { theme: p.theme, taille: p.scale, contraste: p.contrast === "high", espace: p.spacious, calme: p.reduceMotion };
    const r = { ...DEPART };
    for (const k of Object.keys(DEPART)) if (typeof p[k] === typeof DEPART[k]) r[k] = p[k];
    if (!["auto", "light", "dark"].includes(r.theme)) r.theme = "auto";
    r.taille = Math.min(200, Math.max(100, Math.round(r.taille) || 100));
    return r;
  }
  function appliquer(p) {
    root.dataset.theme = p.theme === "auto" ? (sombre && sombre.matches ? "dark" : "light") : p.theme;
    root.dataset.contrast = p.contraste ? "high" : "normal";
    root.style.setProperty("--user-scale", String(p.taille / 100));
    if (p.calme) root.dataset.motion = "reduce"; else delete root.dataset.motion;
    for (const k of ["doux", "police", "espace", "liens", "curseur"]) if (p[k]) root.dataset[k] = "oui"; else delete root.dataset[k];
  }
  function garder(p) {
    try { localStorage.setItem(CLE, JSON.stringify(p)); } catch { /* Stockage indisponible : le site reste utilisable, sans mémoriser les choix. */ }
  }
  appliquer(lire());
  if (sombre && sombre.addEventListener) sombre.addEventListener("change", () => appliquer(lire()));
  return { DEPART, lire, appliquer, garder };
})();
