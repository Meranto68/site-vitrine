// Page démo d'HarmoVet : les quatre choses à essayer se cochent quand on les fait (événement « harmovet:action » de demo-harmovet.js).
(() => {
  const liste = document.querySelector("[data-missions]");
  if (!liste) return;
  document.addEventListener("harmovet:action", (e) => {
    const mission = [...liste.children].find((li) => li.dataset.mission === e.detail.type);
    if (!mission || mission.classList.contains("faite")) return;
    mission.classList.add("faite");
    const lu = document.createElement("span");
    lu.className = "visually-hidden";
    lu.textContent = " (fait)";
    mission.append(lu);
  });
})();
