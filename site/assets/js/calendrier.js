// Calendrier en jours ouvrés, partagé par les pages Méthode et Contact.
// Mêmes règles que l'application de gestion (config/calendrier.json) : du lundi au vendredi, hors jours fériés d'Alsace-Moselle.
// Les dates sont manipulées en UTC à minuit, pour éviter les pièges d'heure d'été.
window.MerantoCalendrier = (() => {
  const FIXES = ["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25", "12-26"];
  // En jours après Pâques : vendredi saint, lundi de Pâques, Ascension, lundi de Pentecôte.
  const MOBILES = [-2, 1, 39, 50];
  // Vos congés (voir config.js) : ces jours ne comptent pas.
  const CONGES = Array.isArray(window.MERANTO_CONGES) ? window.MERANTO_CONGES : [];
  const JOUR = 86400000;
  const texte = (d) => d.toISOString().slice(0, 10);

  // Dimanche de Pâques (algorithme de Meeus).
  function paques(annee) {
    const a = annee % 19, b = Math.floor(annee / 100), c = annee % 100;
    const g = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3);
    const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return new Date(Date.UTC(annee, Math.floor(n / 31) - 1, (n % 31) + 1));
  }

  function estOuvre(d) {
    const semaine = d.getUTCDay();
    if (semaine === 0 || semaine === 6 || FIXES.includes(texte(d).slice(5)) || CONGES.includes(texte(d))) return false;
    const p = paques(d.getUTCFullYear()).getTime();
    return !MOBILES.some((n) => p + n * JOUR === d.getTime());
  }

  // Une demande reçue un jour non ouvré est comptée à partir du jour ouvré suivant.
  function ajouter(date, jours) {
    let d = new Date(date);
    while (!estOuvre(d)) d = new Date(d.getTime() + JOUR);
    for (let reste = jours; reste > 0;) {
      d = new Date(d.getTime() + JOUR);
      if (estOuvre(d)) reste--;
    }
    return d;
  }

  // La date du jour en France, quel que soit le fuseau du visiteur.
  const aujourdhui = () => new Date(`${new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date())}T00:00:00Z`);
  const formater = (d, options) => new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC", ...options }).format(d).replace(/\b1 (?=\p{L})/u, "1er ");
  return { ajouter, aujourdhui, estOuvre, formater };
})();
