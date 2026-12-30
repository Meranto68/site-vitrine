// Adresses de l'application Meranto (Cloud Functions), une pour chaque usage : l'un se branche sans l'autre.
// - ADRESSE_REELLE : le formulaire de contact. Vide, il ouvre un e-mail prérempli.
// - MESURE_REELLE : le comptage des visites (mesure.js). Vide, rien n'est compté.
// Les pages légales suivent toutes seules : relancer « npm run construire » après un changement.
// En local (localhost), les émulateurs de l'application sont utilisés.
(() => {
  const ADRESSE_REELLE = "https://europe-west1-meranto-studio.cloudfunctions.net";
  const MESURE_REELLE = "https://europe-west1-meranto-studio.cloudfunctions.net";
  const local = ["localhost", "127.0.0.1"].includes(location.hostname), emulateurs = "http://127.0.0.1:5001/demo-meranto/europe-west1";
  window.MERANTO_API = local ? emulateurs : ADRESSE_REELLE;
  window.MERANTO_MESURE = local ? emulateurs : MESURE_REELLE;
})();

// Vos jours de congé, au format "AAAA-MM-JJ". Les dates annoncées sur les pages Contact et Méthode les sautent.
// Exemple : window.MERANTO_CONGES = ["2027-02-15", "2027-02-16"];
window.MERANTO_CONGES = [];

// Essai gratuit d'une heure de l'assistant compte rendu. Tant que l'adresse est vide, les boutons « Essayer gratuitement 1 heure »
// ouvrent le formulaire de contact, déjà rempli. Une fois la page d'essai prête, collez ici son adresse complète (https://…).
window.MERANTO_LIENS = {
  "essai-assistant": "",
};
