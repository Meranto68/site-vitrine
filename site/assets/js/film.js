// Vidéo d'HarmoVet : un seul grand bouton sur l'image d'attente, puis les commandes du navigateur. Sans JavaScript, elles sont là dès le début.
(() => {
  const cadre = document.querySelector("[data-film]"), video = cadre?.querySelector("video");
  if (!video) return;
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "film-lire";
  bouton.innerHTML = '<span class="button"><svg viewBox="0 0 16 18" width="16" height="18" aria-hidden="true"><path d="M1 1.8v14.4a1 1 0 0 0 1.5.9l12.4-7.2a1 1 0 0 0 0-1.8L2.5.9A1 1 0 0 0 1 1.8Z" fill="currentColor"/></svg>Lancer la vidéo</span>';
  const attendre = () => { video.controls = false; bouton.hidden = false; };
  bouton.addEventListener("click", () => {
    bouton.hidden = true;
    video.controls = true;
    video.focus();
    video.play().catch(() => {});
  });
  // À la fin, l'image d'attente et le bouton reviennent.
  video.addEventListener("ended", () => {
    if (document.fullscreenElement) return;
    const auClavier = document.activeElement === video;
    video.load();
    attendre();
    if (auClavier) bouton.focus({ preventScroll: true });
  });
  attendre();
  cadre.append(bouton);
})();
