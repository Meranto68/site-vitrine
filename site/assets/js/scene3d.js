// Accueil : une seule scène 3D pour toute la page. 44 blocs en vrac se rangent au fil du défilement et forment, tour à tour,
// un site web, un tableur puis l'outil qui le remplace, un planning, une onde et sa fiche, un clavier.
// WebGL 2 écrit à la main, sans bibliothèque. Les mots importants sont dans la page : la scène est un décor (aria-hidden).
// - Pas de WebGL 2, « Sans animation », contraste renforcé ou erreur : une image fixe par étape (voir accueil.css et preferences.js).
// - Le calcul s'arrête quand la scène n'est plus visible ou que l'onglet est en arrière-plan.
// - Machine lente : la netteté baisse d'elle-même.
(() => {
  const zone = document.querySelector("[data-rangement]");
  if (!zone) return;
  const root = document.documentElement;
  const scene = zone.querySelector(".rangement-scene");
  const arrets = [...zone.querySelectorAll("[data-arret]")];
  const essai = window.MERANTO_ESSAI; // outils/images-accueil.py : rendu image par image, sans boucle, pour fabriquer les images fixes
  const NB = 44;

  // ---------- Petites mathématiques ----------
  const borner = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const doux = (x) => { const t = borner(x); return t * t * t * (t * (6 * t - 15) + 10); };
  const mel = (a, b, t) => a + (b - a) * t;
  const hexa = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  // Hasard toujours identique d'une visite à l'autre.
  const hasard = (graine) => () => { graine = (graine + 0x6D2B79F5) | 0; let t = Math.imul(graine ^ (graine >>> 15), 1 | graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const produitQ = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const tourner = (rx = 0, ry = 0, rz = 0) => produitQ(produitQ([0, 0, Math.sin(rz / 2), Math.cos(rz / 2)], [0, Math.sin(ry / 2), 0, Math.cos(ry / 2)]), [Math.sin(rx / 2), 0, 0, Math.cos(rx / 2)]);
  const entreQ = (a, b, t) => {
    const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    const q = [0, 1, 2, 3].map((i) => mel(a[i], b[i] * s, t));
    const l = Math.hypot(...q);
    return q.map((x) => x / l);
  };
  // Matrices 4×4, rangées par colonnes.
  const fois = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };

  // ---------- Étiquettes : tout ce qui est écrit sur les blocs est dessiné une fois dans une grande image ----------
  // Grand écran : lettres très fines. Téléphone : une image quatre fois plus légère.
  const PETIT = Math.min(window.innerWidth, window.innerHeight) < 700, LARGEUR = PETIT ? 2048 : 4096, FINESSE = PETIT ? 84 : 164; // points par unité de la scène
  const TITRE = '"Bricolage Grotesque", Figtree, "Segoe UI", sans-serif', TABLEUR = 'Calibri, Carlito, "Segoe UI", sans-serif';
  const etiquettes = new Map();
  /** Une étiquette couvre toute la face avant du bloc (l × h, en unités de la scène). */
  function mot(texte, l, h, o = {}) {
    const cle = [texte, l.toFixed(2), h.toFixed(2), JSON.stringify(o)].join("|");
    if (!etiquettes.has(cle)) etiquettes.set(cle, { l, h, dessiner: (c, L, H) => ecrire(c, L, H, texte, o) });
    return etiquettes.get(cle);
  }
  function ecrire(c, L, H, texte, o) {
    const police = (t) => `${o.gras ?? 700} ${t}px ${o.tableur ? TABLEUR : TITRE}`;
    let taille = H * (o.taille ?? .5);
    c.textBaseline = "middle";
    c.fillStyle = o.encre ?? "#0A1A3F";
    c.font = police(taille);
    const marge = L * (o.marge ?? .07) + H * .06;
    const large = c.measureText(texte).width, place = L - marge * 2;
    if (large > place) { taille *= place / large; c.font = police(taille); }
    c.textAlign = o.cale ?? "center";
    c.fillText(texte, o.cale === "left" ? marge : L / 2, H * .53);
    if (o.droite) {
      c.font = police(taille * (o.tailleDroite ?? 1));
      c.fillStyle = o.encreDroite ?? c.fillStyle;
      c.textAlign = "right";
      c.fillText(o.droite, L - marge, H * .53);
    }
  }
  // Les deux captures du nouveau site de la Maison Bleue, découpées en carreaux.
  const CAPTURES = {
    ordinateur: { src: "assets/img/accueil/site-ordinateur.webp", l: 1000, h: 704 },
    telephone: { src: "assets/img/accueil/site-telephone.webp", l: 400, h: 822 },
  };
  for (const [nom, k] of Object.entries(CAPTURES)) {
    etiquettes.set(nom, { px: [k.l, k.h].map((x) => Math.round(x * (PETIT ? .6 : 1))), dessiner: (c, L, H) => { if (k.image) c.drawImage(k.image, 0, 0, L, H); } });
  }
  const carreau = (nom, x, y, l, h) => ({ de: nom, part: [x, y, l, h] });

  // ---------- Les rangements : une liste de places (position, taille, couleur, étiquette) ----------
  // Unités : 1 = la largeur d'une touche de clavier. Le mur est en z = 0, les blocs sont posés devant.
  const place = (x, y, l, h, o = {}) => ({ x, y, z: (o.z ?? 0) + (o.e ?? .5) / 2, l, h, e: o.e ?? .5, r: o.r ?? .13, q: o.q ?? tourner(o.rx, o.ry, o.rz), c: hexa(o.c ?? "#FFFFFF"), m: o.m ?? null, ecran: o.ecran ?? 0, sorte: o.sorte ?? "", n: o.n ?? 0 });
  /** Les blocs en trop se cachent, tout petits, dans l'épaisseur des autres. */
  const completer = (liste) => {
    const visibles = liste.length;
    for (let i = 0; liste.length < NB; i++) { const p = liste[(i * 7) % visibles]; liste.push({ ...p, z: p.e / 2, l: .12, h: .12, e: .12, r: .04, m: null, ecran: 0, q: tourner(), sorte: "cache" }); }
    return liste;
  };

  // 0. Le vrac.
  function vrac(debout) {
    const alea = hasard(debout ? 23 : 11);
    const ROUGE = "#E8563A", VERT = "#0E8C7A", BLEU = "#2F6BF6", JAUNE = "#FFD84D", ROSE = "#FFA3D3", CIEL = "#BDE8FA", BLANC = "#FFFFFF", CREME = "#FFF1E3";
    const ecrits = [["#REF!", 2.5, 1.15, BLANC, { encre: "#C5231B", tableur: 1, taille: .62 }], ["NE PAS TOUCHER", 3.5, 1, ROSE, { taille: .42 }], ["voir Marc", 2.5, .95, JAUNE], ["mardi ?", 2.2, 1.05, ROUGE, { encre: "#FFFFFF" }],
      ["v7 FINAL (2)", 2.9, .95, BLANC, { tableur: 1, taille: .56 }], ["Congés ?", 2.4, 1, CREME], ["à recopier", 2.5, .9, CIEL], ["URGENT", 2.3, .95, ROUGE, { encre: "#FFFFFF" }], ["39,2 °C", 2.1, 1, VERT, { encre: "#FFFFFF" }],
      ["Site 2011", 2.6, 1.05, BLEU, { encre: "#FFFFFF" }], ["TOTAL ?", 2.1, .9, BLANC, { tableur: 1, taille: .56 }], ["mot de passe", 2.8, .85, CREME], ["Stock ???", 2.3, .95, CIEL], ["Léa malade", 2.6, .9, JAUNE], ["OK ?", 1.5, 1, BLANC], ["à finir ce soir", 3, .9, VERT, { encre: "#FFFFFF" }]];
    const unis = [ROUGE, VERT, BLEU, JAUNE, ROSE, CIEL, BLANC, CREME, BLEU, VERT, BLANC, ROUGE];
    const l = [];
    for (let i = 0; i < NB; i++) {
      const e = ecrits[i], a = i * 2.39996 + .6, d = Math.sqrt((i + .6) / NB);
      const lar = e ? e[1] : .55 + alea() * 1.1, hau = e ? e[2] : .55 + alea() * .7;
      const tour = e ? .34 : 1.1;
      l.push(place(Math.cos(a) * d * (debout ? 4.3 : 5.6), Math.sin(a) * d * (debout ? 4.1 : 4.3), lar, hau, {
        z: .5 + alea() * 3.2 + (e ? 1.1 : 0), e: .42 + alea() * .3, c: e ? e[3] : unis[i % unis.length], m: e ? mot(e[0], lar, hau, e[4]) : null,
        rx: (alea() - .5) * tour, ry: (alea() - .5) * tour * 1.2, rz: (alea() - .5) * (e ? .9 : 2.4), sorte: "vrac", n: alea() * 6.28 }));
    }
    // On écarte ceux qui se traversent.
    for (let tours = 0; tours < 90; tours++) {
      for (let i = 0; i < NB; i++) for (let j = i + 1; j < NB; j++) {
        const A = l[i], B = l[j], dx = B.x - A.x, dy = B.y - A.y, dz = (B.z - A.z) * 1.5;
        const lim = ((A.l + B.l) * .27 + (A.h + B.h) * .25), dist = Math.hypot(dx, dy, dz) || .01;
        if (dist >= lim) continue;
        const p = (lim - dist) / dist * .25;
        A.x -= dx * p; B.x += dx * p; A.y -= dy * p; B.y += dy * p; A.z = Math.max(.6, A.z - dz * p * .6); B.z = Math.max(.6, B.z + dz * p * .6);
      }
    }
    return { l: debout ? 9.6 : 11.4, h: debout ? 9.6 : 8.8, e: 2, ry: -.16, rx: -.1, ombre: [.13, .3], blocs: l, etoile: debout ? [3.6, 4.2, 4.2, .95] : [4.7, 4.1, 4.2, 1.1] };
  }

  // 1. HarmoVet : la semaine de la clinique. Seul le mardi est écrit, c'est la question.
  function planning(debout) {
    const jours = debout ? ["Lun", "Mar", "Mer", "Jeu"] : ["Lun", "Mar", "Mer", "Jeu", "Ven"], noms = ["Claire", "Paul", "Inès", "Hugo", "Léa"];
    const mardi = [["Accueil", "#FFE1A3"], ["Chirurgie", "#FFD3C6"], ["Consult.", "#CFE3FA"], ["Congé", "#1F7A57", "#FFFFFF"], ["Hospit", "#CDE9DB"]];
    const TONS = ["#D9634A", "#E07A62", "#D3583E"], alea = hasard(5), l = [];
    const larNom = 2, lar = debout ? 1.7 : 1.5, hau = 1.12, vide = .15, larMardi = debout ? 2.3 : 2.15;
    const air = .34, total = larNom + (jours.length - 1) * lar + larMardi + jours.length * vide + air * 2, haut = .8 + noms.length * (hau + vide);
    let x = -total / 2;
    const colonnes = [larNom, ...jours.map((_, i) => (i === 1 ? larMardi : lar))].map((c, i) => { if (i === 2) x += air; const p = { x: x + c / 2, l: c }; x += c + vide + (i === 2 ? air : 0); return p; });
    jours.forEach((j, i) => l.push(place(colonnes[i + 1].x, haut / 2 - .4, colonnes[i + 1].l, .8, i === 1 ? { z: .55, c: "#FFFFFF", m: mot("Mardi", larMardi, .8, { encre: "#A33420", taille: .6 }) } : { c: "#CE523A", e: .35, m: mot(j, lar, .8, { encre: "#FFFFFF", taille: .5 }) })));
    noms.forEach((nom, r) => {
      const y = haut / 2 - .8 - vide - hau / 2 - r * (hau + vide);
      l.push(place(colonnes[0].x, y, larNom, hau, { e: .35, c: "#CE523A", m: mot(nom, larNom, hau, { encre: "#FFFFFF", taille: .42 }) }));
      jours.forEach((_, i) => l.push(place(colonnes[i + 1].x, y, colonnes[i + 1].l, hau, i === 1
        ? { z: .55, c: mardi[r][1], m: mot(mardi[r][0], larMardi, hau, { encre: mardi[r][2] ?? "#1E2433", taille: .4 }) }
        : { e: .35, c: TONS[Math.floor(alea() * 3)] })));
    });
    return { l: total, h: haut, e: 1, ry: -.24, rx: -.16, blocs: l, etoile: [colonnes[2].x, haut / 2 + 1, .95, .85] };
  }

  // 2. Assistant : la voix, puis la fiche.
  function onde() {
    const l = [], n = 38, larg = 9.6, pas = larg / n;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), voix = Math.exp(-(((t - .2) / .11) ** 2)) * .9 + Math.exp(-(((t - .5) / .1) ** 2)) + Math.exp(-(((t - .8) / .12) ** 2)) * .75;
      const h = .3 + 3 * voix * (.45 + .55 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * .7 + 1)));
      l.push(place(-larg / 2 + pas * (i + .5), 2.35, pas * .62, h, { e: .34, z: .15, r: .2, c: ["#FFFFFF", "#D8F6EE", "#8FE6D3"][i % 3], sorte: "onde", n: i }));
    }
    [["Poids", "13,8 kg"], ["Température", "39,2 °C"], ["Muqueuses", "rose pâle"], ["Abdomen", "souple"]].forEach(([a, b], i) => l.push(place(0, -.75 - i * 1.08, larg, .94, { e: .4, c: "#FFFFFF", m: mot(a, larg, .94, { cale: "left", marge: .035, taille: .46, gras: 500, encre: "#4B615B", droite: b, encreDroite: "#0B3B33" }) })));
    l.push(place(-larg / 2 + 1.35, 4.75, 2.7, .86, { e: .4, r: .4, c: "#C92A20", m: mot("J'écoute", 2.7, .86, { encre: "#FFFFFF", taille: .5 }) }));
    return { l: larg, h: 9.6, e: .8, ry: .3, rx: -.14, blocs: l, etoile: [larg / 2 - .5, 4.7, .9, .8] };
  }

  // 3. Le tableur cassé, puis l'outil qui prend la suite.
  function tableur() {
    const l = [], CL = 1.72, CH = .8, vide = .05, alea = hasard(9);
    const lignes = [["Client", "Qui ?", "Début", "Devis", "Payé", "Note"], ["Morel", "voir Marc*j", "3/4 ou 4/3", "4 200", "oui", ""], ["Petit", "???", "lundi", "1850", "#REF!*r", ""], ["Garnier", "", "voir mail", "", "", "NE PAS TOUCHER*p"], ["Roche", "absent*j", "mars", "960", "50 %", ""], ["", "", "TOTAL", "#VALEUR!*r", "", "copie ?"]];
    const X = (c) => (c - 2.5) * (CL + vide), Y = (r) => 1.95 - r * (CH + vide), foyer = [X(4), Y(2)];
    "ABCDEF".split("").forEach((t, c) => l.push(place(X(c), Y(-1) + .1, CL, .5, { e: .3, r: .06, c: "#DCE3EF", m: mot(t, CL, .5, { tableur: 1, encre: "#4C566A", taille: .62 }) })));
    lignes.forEach((ligne, r) => ligne.forEach((brut, c) => {
      const [t, genre] = brut.split("*"), dx = X(c) - foyer[0], dy = Y(r) - foyer[1], loin = Math.hypot(dx, dy * 1.4), choc = Math.exp(-((loin / 1.9) ** 2)), centre = loin < .1;
      const u = loin || 1;
      l.push(place(X(c) + (dx / u) * choc * .55, Y(r) + (dy / u) * choc * .4, centre ? CL * 1.16 : CL, centre ? CH * 1.16 : CH, {
        e: .3, r: .06, z: centre ? 1.55 : choc * 1.1 * (.5 + alea()), rx: centre ? .12 : (alea() - .5) * choc * 1.5, ry: centre ? -.25 : (alea() - .5) * choc * 1.4, rz: centre ? -.13 : (alea() - .5) * choc * .9,
        c: { j: "#FFEC5C", p: "#FFA9D5" }[genre] ?? "#FFFFFF",
        m: t ? mot(t, centre ? CL * 1.16 : CL, centre ? CH * 1.16 : CH, { tableur: 1, gras: genre || !r ? 700 : 500, encre: genre === "r" ? "#C00000" : "#1B2330", taille: centre ? .58 : .5 }) : null }));
    }));
    return { l: 6 * (CL + vide), h: 6.4, e: 1, ry: -.26, rx: -.24, blocs: l, etoile: [foyer[0] + .4, 4.15, 1.7, .9] };
  }
  function outil() {
    const L = 9.6, l = [place(0, 2.35, L, 1.15, { c: "#1D4CCB", m: mot("Mardi, trois chantiers", L, 1.15, { cale: "left", marge: .04, encre: "#FFFFFF", taille: .5 }) })];
    [["8 h", "Toiture, rue des Lilas", "Marc"], ["10 h", "Devis, impasse du Four", "Sofiane"], ["14 h", "Gouttière, zone nord", "Marc"]].forEach(([h, quoi, qui], i) => {
      const y = .92 - i * 1.4;
      l.push(place(-L / 2 + .95, y, 1.9, 1.22, { c: "#D6E4FF", m: mot(h, 1.9, 1.22, { encre: "#1B3F9E", taille: .44 }) }));
      l.push(place(-L / 2 + 2.05 + (L - 2.05) / 2, y, L - 2.05, 1.22, { c: "#FFFFFF", m: mot(quoi, L - 2.05, 1.22, { cale: "left", marge: .04, taille: .35, gras: 600, droite: qui, encreDroite: "#5A6880", tailleDroite: .85 }) }));
    });
    return { l: L, h: 6.4, e: .8, ry: -.26, rx: -.2, blocs: l, etoile: [L / 2 - .15, 3.05, .95, .85] };
  }

  // 4. Le site : la page s'assemble carreau par carreau, l'ordinateur et le téléphone côte à côte.
  function site(debout) {
    const l = [], L = debout ? 6.4 : 8.6, H = L * 704 / 1000, TL = debout ? 3.7 : 2.75, TH = TL * 822 / 400, vide = .6, total = L + vide + TL;
    const x0 = -total / 2, colonnes = 6, rangs = 5;
    l.push(place(x0 + L / 2, H / 2 + .31, L, .5, { e: .3, r: .14, c: "#FFFFFF", m: mot("● ● ●", L, .5, { cale: "left", marge: .02, encre: "#B8C4DE", taille: .5 }) }));
    for (let r = 0; r < rangs; r++) for (let c = 0; c < colonnes; c++) l.push(place(x0 + L * (c + .5) / colonnes, H / 2 - H * (r + .5) / rangs, L / colonnes + .006, H / rangs + .006, { e: .3, r: 0, ecran: 1, c: "#F4F8FD", m: carreau("ordinateur", c / colonnes, r / rangs, 1 / colonnes, 1 / rangs) }));
    const tx = total / 2 - TL / 2, ty = debout ? .25 : -(H + .5 - TH) / 2 + .1;
    l.push(place(tx, ty, TL + .34, TH + .34, { e: .34, r: .3, c: "#0E1830" }));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) l.push(place(tx - TL / 4 + c * TL / 2, ty + TH / 2 - TH * (r + .5) / 5, TL / 2 + .006, TH / 5 + .006, { e: .26, z: .16, r: 0, ecran: 1, c: "#F4F8FD", m: carreau("telephone", c / 2, r / 5, 1 / 2, 1 / 5) }));
    return { l: total + .4, h: debout ? TH + .5 : H + .9, e: .6, ry: debout ? .2 : .27, rx: -.1, blocs: l, etoile: debout ? [x0 + .9, H / 2 + 1.7, .95, .95] : [x0 + L + .2, H / 2 + .75, .95, .8] };
  }

  // 5. La fin : un clavier pour nous écrire. Il tape « bonjour » tout seul, puis Entrée.
  const FRAPPEES = { B: 0, O: 1, N: 2, J: 3, U: 4, R: 5, "Entrée": 6 }, FRAPPE = [0, 1, 2, 3, 1, 4, 5, 6];
  function clavier(debout) {
    const l = [], T = debout ? 1.45 : 1, v = .13, SOMBRE = "#D4DFF3", lettres = (t) => [...t].map((x) => [x]), gris = (w = 1) => ["", w, { c: SOMBRE }], entree = ["Entrée", debout ? 2.4 : 1.5, { c: "#2460EA", encre: "#FFFFFF" }];
    const rang = (n, touches) => {
      const y = (1.5 - n) * (T + v);
      let x = -touches.reduce((s, t) => s + (t[1] ?? 1) + v, -v) / 2;
      for (const [t, w = 1, o = {}] of touches) {
        l.push(place(x + w / 2, y, w, T, { e: .62, r: .17, c: o.c ?? "#FFFFFF", m: t ? mot(t, w, T, { encre: o.encre ?? "#0A1A3F", taille: (t.length > 1 ? .34 : .5) / (debout ? 1.2 : 1), marge: .1 }) : null, sorte: "touche", n: FRAPPEES[t] ?? -1 }));
        x += w + v;
      }
    };
    if (debout) [[...lettres("AZERTYUIOP")], [...lettres("QSDFGHJKLM")], [gris(1.56), ...lettres("WXCVBN'"), gris(1.56)], [gris(1.56), ["", 6.98], entree]].forEach((t, n) => rang(n, t));
    else [[...lettres("AZERTYUIOP"), gris(1.5)], [...lettres("QSDFGHJKLM"), entree], [gris(1.5), ...lettres("WXCVBN,!"), gris(1.13), gris(1.13)], [gris(1.25), gris(1.25), ["", 5.4], gris(1.25), gris(1.25), gris(1.13)]].forEach((t, n) => rang(n, t));
    return debout ? { l: 11.4, h: 6.3, e: .8, ry: -.05, rx: -.62, blocs: l, etoile: [4.9, 3.7, 1.3, .95] } : { l: 12.6, h: 4.5, e: .8, ry: -.06, rx: -.86, blocs: l, etoile: [5.55, .57, 1.9, .8] };
  }

  // L'ordre de la page. « arret » : le numéro de l'écran où le rangement s'affiche.
  const SUITE = [{ faire: vrac, arret: 0 }, { faire: site, arret: 1 }, { faire: tableur, arret: 2 }, { faire: outil, arret: 2 }, { faire: planning, arret: 3 }, { faire: onde, arret: 4 }, { faire: clavier, arret: 5 }];
  const RANG = (faire) => SUITE.findIndex((s) => s.faire === faire), RANG_ONDE = RANG(onde), RANG_CASSE = RANG(tableur);

  /** Qui va où ? Chaque bloc rejoint une place proche de la sienne : le total des trajets est le plus court possible (méthode hongroise). */
  function attribuer(de, vers, tailleDe, tailleVers) {
    const cout = (i, j) => { const a = de[i], b = vers[j]; return b.sorte === "cache" ? .02 : (a.x / tailleDe[0] - b.x / tailleVers[0]) ** 2 + (a.y / tailleDe[1] - b.y / tailleVers[1]) ** 2 + (a.sorte === "cache" ? .01 : 0); };
    const n = NB, u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), chemin = new Int32Array(n + 1);
    for (let i = 1; i <= n; i++) {
      p[0] = i;
      let j0 = 0;
      const min = new Float64Array(n + 1).fill(Infinity), vu = new Uint8Array(n + 1);
      do {
        vu[j0] = 1;
        const i0 = p[j0];
        let delta = Infinity, j1 = 0;
        for (let j = 1; j <= n; j++) {
          if (vu[j]) continue;
          const c = cout(i0 - 1, j - 1) - u[i0] - v[j];
          if (c < min[j]) { min[j] = c; chemin[j] = j0; }
          if (min[j] < delta) { delta = min[j]; j1 = j; }
        }
        for (let j = 0; j <= n; j++) if (vu[j]) { u[p[j]] += delta; v[j] -= delta; } else min[j] -= delta;
        j0 = j1;
      } while (p[j0]);
      do { const j1 = chemin[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const r = new Array(n);
    for (let j = 1; j <= n; j++) r[p[j] - 1] = vers[j - 1];
    return r;
  }

  let rangements = [], dessous = null;
  function ranger(debout) {
    dessous = debout;
    for (const cle of [...etiquettes.keys()]) if (!CAPTURES[cle]) etiquettes.delete(cle); // celles de l'autre format d'écran
    rangements = SUITE.map((s) => { const d = s.faire(debout); completer(d.blocs); return { ...d, arret: s.arret, etoileLibre: d.etoile }; });
    for (let k = 1; k < rangements.length; k++) {
      const a = rangements[k - 1], b = rangements[k];
      b.blocs = attribuer(a.blocs, b.blocs, [a.l, a.h], [b.l, b.h]);
    }
    // Départ décalé : le rangement se fait de gauche à droite, pas d'un seul bloc.
    const alea = hasard(3);
    for (const d of rangements) d.retard = d.blocs.map((p) => .3 * borner(.5 + p.x / d.l * .8 - p.y / d.h * .25) + .08 * alea());
    rangements.elans = Array.from({ length: NB }, () => [alea(), alea() - .5, alea() - .5]);
  }

  // ---------- Lumière de studio : une source douce, en haut à gauche ----------
  const SOLEIL = (() => { const v = [-.46, .66, .98], l = Math.hypot(...v); return v.map((x) => x / l); })();
  const CADRE = [-17, -13, 34, 26]; // la partie du mur qui reçoit des ombres : x, y, largeur, hauteur
  // La scène vue depuis la lumière : demi-largeur, demi-hauteur, demi-profondeur, puis les directions « droite » et « haut » de cette vue.
  const CHAMP = [18, 15, 30], DROITE = (() => { const l = Math.hypot(SOLEIL[2], SOLEIL[0]); return [SOLEIL[2] / l, 0, -SOLEIL[0] / l]; })();
  const HAUT = [SOLEIL[1] * DROITE[2] - SOLEIL[2] * DROITE[1], SOLEIL[2] * DROITE[0] - SOLEIL[0] * DROITE[2], SOLEIL[0] * DROITE[1] - SOLEIL[1] * DROITE[0]];
  const LUMIERE = new Float32Array([...[0, 1, 2].flatMap((i) => [DROITE[i] / CHAMP[0], HAUT[i] / CHAMP[1], -SOLEIL[i] / CHAMP[2], 0]), 0, 0, 0, 1]);

  // ---------- WebGL ----------
  const vec3 = (v, k = 1) => `vec3(${v.map((x) => (x * k).toFixed(6)).join(", ")})`;
  const VS_COMMUN = `#version 300 es
    precision highp float;
    vec3 tourner(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }`;
  const VS_BLOC = `${VS_COMMUN}
    layout(location=0) in vec3 aCoin; layout(location=1) in vec3 aNor; layout(location=2) in float aDevant;
    layout(location=3) in vec3 iPos; layout(location=4) in vec4 iTour; layout(location=5) in vec4 iDemi; layout(location=6) in vec4 iCoul;
    layout(location=7) in vec4 iA; layout(location=8) in vec4 iB; layout(location=9) in vec2 iFondu;
    uniform mat4 uVue;
    out vec3 vMonde; out vec3 vNor; out vec3 vCourbe; out vec2 vUV; out vec2 vPente; flat out vec4 vCoul; flat out vec4 vA; flat out vec4 vB; flat out vec3 vFondu;
    void main() {
      float r = min(iDemi.w, min(iDemi.x, min(iDemi.y, iDemi.z)));
      vec3 l = aCoin * (iDemi.xyz - r) + aNor * r;
      vMonde = iPos + tourner(iTour, l);
      vNor = tourner(iTour, aNor);
      vPente = vec2(dot(vNor, ${vec3(DROITE, CHAMP[0] / CHAMP[2])}), dot(vNor, ${vec3(HAUT, CHAMP[1] / CHAMP[2])})) / max(dot(vNor, ${vec3(SOLEIL)}), .12);
      vCourbe = aNor;
      vUV = vec2(l.x / iDemi.x, -l.y / iDemi.y) * .5 + .5;
      vCoul = iCoul; vA = iA; vB = iB; vFondu = vec3(iFondu, aDevant);
      gl_Position = uVue * vec4(vMonde, 1.0);
    }`;
  // Douze lectures autour du point, en spirale. Les quatre du bord d'abord : si elles sont d'accord (plein soleil, pleine ombre), elles suffisent.
  // vPente : l'inclinaison de la face vue depuis la lumière, pour qu'une face ne se fasse pas d'ombre à elle-même.
  const LECTURES = Array.from({ length: 12 }, (_, i) => { const r = Math.sqrt((i + .5) / 12) * .0055, t = i * 2.399963; return `o = q * vec2(${(r * Math.cos(t)).toFixed(7)}, ${(r * Math.sin(t)).toFixed(7)}); s += texture(uOmbre, vec3(c.xy + o, c.z + dot(o, vPente)));`; });
  const OMBRE = `
    uniform sampler2DShadow uOmbre; uniform mat4 uLum;
    float eclaire(vec3 p, vec3 n) {
      vec3 c = (uLum * vec4(p + n * .04, 1.0)).xyz * .5 + .5;
      c.z -= .0005 + dot(abs(vPente), vec2(.001));
      float a = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.0;
      vec2 k = vec2(cos(a), sin(a)), o;
      mat2 q = mat2(k.x, k.y, -k.y, k.x);
      ${LECTURES.slice(8).join("\n      ")}
      if (s < .01 || s > 3.99) return s * .25;
      ${LECTURES.slice(0, 8).join("\n      ")}
      return s / 12.0;
    }`;
  const FS_BLOC = `#version 300 es
    precision highp float; precision highp sampler2DShadow;
    in vec3 vMonde; in vec3 vNor; in vec3 vCourbe; in vec2 vUV; in vec2 vPente; flat in vec4 vCoul; flat in vec4 vA; flat in vec4 vB; flat in vec3 vFondu;
    uniform sampler2D uAtlas; uniform vec3 uOeil; uniform vec3 uSoleil;
    out vec4 sortie;
    ${OMBRE}
    void main() {
      vec3 n = normalize(vNor), v = normalize(uOeil - vMonde), base = vCoul.rgb;
      if (vFondu.z > .5) {
        vec4 a = texture(uAtlas, vA.xy + vUV * vA.zw) * vFondu.x, b = texture(uAtlas, vB.xy + vUV * vB.zw) * vFondu.y;
        base = base * (1.0 - a.a) + a.rgb;
        base = base * (1.0 - b.a) + b.rgb;
      }
      base = pow(base, vec3(2.2));
      float o = eclaire(vMonde, n), haut = .5 + .5 * n.y;
      vec3 ambiant = mix(vec3(.27, .29, .36), vec3(.53, .56, .62), haut) * mix(.72, 1.0, smoothstep(0.0, .7, vMonde.z));
      vec3 c = base * (ambiant + max(dot(n, uSoleil), 0.0) * o * vec3(.80, .765, .69));
      // Le reflet court sur les arrondis ; les faces plates gardent leur couleur exacte, le texte reste net.
      vec3 k = abs(normalize(vCourbe));
      float bord = 1.0 - smoothstep(.93, 1.0, max(k.x, max(k.y, k.z)));
      c += vec3(1.0, .98, .95) * pow(max(dot(n, normalize(uSoleil + v)), 0.0), 70.0) * mix(.02, .4, bord) * o * (1.0 - vCoul.a);
      c += vec3(.8, .9, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 4.0) * .22 * haut;
      c = mix(c, base * (n.z > .5 ? 1.0 : .55), vCoul.a * .88); // un écran éclaire, il ne reçoit pas d'ombre
      sortie = vec4(pow(min(c, vec3(1.0)), vec3(1.0 / 2.2)), 1.0);
    }`;
  const VS_ETOILE = `${VS_COMMUN}
    layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
    uniform mat4 uVue; uniform vec4 uOu; uniform vec4 uTour;
    out vec3 vMonde; out vec3 vNor;
    void main() { vMonde = uOu.xyz + tourner(uTour, aPos * uOu.w); vNor = tourner(uTour, aNor); gl_Position = uVue * vec4(vMonde, 1.0); }`;
  const FS_ETOILE = `#version 300 es
    precision highp float;
    in vec3 vMonde; in vec3 vNor;
    uniform vec3 uOeil; uniform vec3 uSoleil;
    out vec4 sortie;
    void main() {
      vec3 n = normalize(vNor), v = normalize(uOeil - vMonde);
      if (dot(n, v) < 0.0) n = -n;
      float t = clamp(.5 + .75 * n.x - .35 * n.y, 0.0, 1.0), d = max(dot(n, uSoleil), 0.0);
      vec3 teinte = t < .5 ? mix(vec3(.141, .376, .918), vec3(.247, .765, .949), t * 2.0) : mix(vec3(.247, .765, .949), vec3(.122, .878, .737), (t - .5) * 2.0);
      float eclat = pow(max(dot(n, normalize(uSoleil + v)), 0.0), 34.0), bord = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      sortie = vec4(min(teinte * (.52 + .7 * d) + vec3(.55, .85, 1.0) * bord * .3 + eclat * .75 + .1 * d, vec3(1.0)), 1.0);
    }`;
  const FS_VIDE = "#version 300 es\nprecision mediump float;\nvoid main() {}";
  // Le mur : invisible, il ne montre que les ombres. Elles sont relevées à plat, floutées deux fois (nettes près des blocs, larges autour).
  const VS_PLEIN = "#version 300 es\nout vec2 vUV;\nvoid main() { vUV = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vUV * 2.0 - 1.0, 0.0, 1.0); }";
  const FS_RELEVE = `#version 300 es
    precision highp float; precision highp sampler2DShadow;
    in vec2 vUV; uniform vec4 uCadre; uniform sampler2DShadow uOmbre; uniform mat4 uLum; out vec4 sortie;
    void main() { vec3 c = (uLum * vec4(uCadre.xy + vUV * uCadre.zw, 0.0, 1.0)).xyz * .5 + .5; sortie = vec4(1.0 - texture(uOmbre, vec3(c.xy, c.z - .001)), 0.0, 0.0, 1.0); }`;
  const FS_FLOU = `#version 300 es
    precision highp float;
    in vec2 vUV; uniform sampler2D uImage; uniform vec2 uPas; out vec4 sortie;
    float lire(vec2 d) { return texture(uImage, vUV + d).r + texture(uImage, vUV - d).r; }
    void main() { sortie = vec4(texture(uImage, vUV).r * .227027 + lire(uPas * .82) * .3162162 + lire(uPas * 1.913) * .0702703, 0.0, 0.0, 1.0); }`;
  const VS_MUR = `#version 300 es
    uniform mat4 uVue; uniform vec4 uCadre; out vec2 vUV;
    void main() { vUV = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = uVue * vec4(uCadre.xy + vUV * uCadre.zw, 0.0, 1.0); }`;
  const FS_MUR = `#version 300 es
    precision highp float;
    in vec2 vUV; uniform sampler2D uNet; uniform sampler2D uLarge; uniform vec2 uForce; out vec4 sortie;
    void main() {
      float a = 1.0 - (1.0 - uForce.x * texture(uNet, vUV).r) * (1.0 - uForce.y * texture(uLarge, vUV).r);
      vec2 b = smoothstep(vec2(0.0), vec2(.07), vUV) * smoothstep(vec2(0.0), vec2(.07), 1.0 - vUV);
      a = max(0.0, a * b.x * b.y + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 220.0 * step(.004, a));
      sortie = vec4(vec3(.015, .04, .13) * a, a);
    }`;

  let gl = null, canvas = null, moteur = null;
  function allumer() {
    canvas = document.createElement("canvas");
    // failIfMajorPerformanceCaveat : sans carte graphique, on garde les images fixes plutôt qu'une scène saccadée.
    gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: Boolean(essai) });
    if (!gl) return false;
    const programme = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "programme");
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const nom = gl.getActiveUniform(p, i).name; u[nom] = gl.getUniformLocation(p, nom); }
      return { p, u };
    };
    const m = {
      bloc: programme(VS_BLOC, FS_BLOC), blocOmbre: programme(VS_BLOC, FS_VIDE), etoile: programme(VS_ETOILE, FS_ETOILE), etoileOmbre: programme(VS_ETOILE, FS_VIDE),
      releve: programme(VS_PLEIN, FS_RELEVE), flou: programme(VS_PLEIN, FS_FLOU), mur: programme(VS_MUR, FS_MUR),
    };

    // Un seul bloc à coins ronds, répété 44 fois. Chaque sommet connaît son coin et sa direction : la taille et l'arrondi changent sans déformer.
    // Deux finitions sur les mêmes sommets : fine pour l'image, simplifiée pour les ombres, qui sont floues.
    const K = 3, cran = [], sommets = [], fins = [], simples = [];
    for (let i = 0; i <= K; i++) cran.push([-1, -Math.tan((1 - i / K) * Math.PI / 4)]);
    for (let i = 0; i <= K; i++) cran.push([1, Math.tan((i / K) * Math.PI / 4)]);
    const n = cran.length, tous = cran.map((_, i) => i), coins = [0, K, K + 1, n - 1];
    const quadriller = (liste, crans, base, sens) => {
      const s = (i, j) => base + crans[j] * n + crans[i];
      for (let j = 1; j < crans.length; j++) for (let i = 1; i < crans.length; i++) { const q = [s(i - 1, j - 1), s(i, j - 1), s(i, j), s(i - 1, j - 1), s(i, j), s(i - 1, j)]; liste.push(...(sens > 0 ? q : q.reverse())); }
    };
    for (const [axe, sens] of [[2, 1], [2, -1], [0, 1], [0, -1], [1, 1], [1, -1]]) {
      const a = (axe + 1) % 3, b = (axe + 2) % 3, base = sommets.length / 7;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const c = [0, 0, 0], d = [0, 0, 0];
        c[axe] = d[axe] = sens; [c[a], d[a]] = cran[i]; [c[b], d[b]] = cran[j];
        const l = Math.hypot(...d);
        sommets.push(...c, ...d.map((x) => x / l), axe === 2 && sens === 1 ? 1 : 0);
      }
      quadriller(fins, tous, base, sens);
      quadriller(simples, coins, base, sens);
    }
    m.nbFins = fins.length;
    m.nbSimples = simples.length;
    m.vaoBloc = gl.createVertexArray();
    gl.bindVertexArray(m.vaoBloc);
    const tampon = (cible, donnees, usage) => { const t = gl.createBuffer(); gl.bindBuffer(cible, t); gl.bufferData(cible, donnees, usage); return t; };
    tampon(gl.ARRAY_BUFFER, new Float32Array(sommets), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([ou, n, d]) => { gl.enableVertexAttribArray(ou); gl.vertexAttribPointer(ou, n, gl.FLOAT, false, 28, d); });
    tampon(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([...fins, ...simples]), gl.STATIC_DRAW);
    m.instances = new Float32Array(NB * 25);
    m.tamponInstances = tampon(gl.ARRAY_BUFFER, m.instances.byteLength, gl.DYNAMIC_DRAW);
    let d = 0;
    [[3, 3], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 2]].forEach(([ou, n]) => { gl.enableVertexAttribArray(ou); gl.vertexAttribPointer(ou, n, gl.FLOAT, false, 100, d); gl.vertexAttribDivisor(ou, 1); d += n * 4; });

    // L'étoile du logo : le même contour que etoile3d.js, taillé à facettes.
    const COURBES = [[[862, 18], [868, 80], [890, 108], [958, 117]], [[958, 117], [890, 126], [868, 150], [862, 214]], [[862, 214], [856, 150], [834, 126], [768, 117]], [[768, 117], [834, 108], [856, 80], [862, 18]]], RELIEF = .3, PAS = 14, et = [];
    const unite = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
    for (const face of [1, -1]) for (const c of COURBES) {
      const bord = Array.from({ length: PAS + 1 }, (_, i) => { const t = i / PAS, w = 1 - t, p = [0, 1].map((k) => w * w * w * c[0][k] + 3 * w * w * t * c[1][k] + 3 * w * t * t * c[2][k] + t * t * t * c[3][k]); return [(p[0] - 862) / 97, (117 - p[1]) / 97, 0]; });
      const plan = bord.slice(1).map((b, i) => { const a = bord[i], n = unite([a[1] * -RELIEF + RELIEF * b[1], -RELIEF * b[0] + a[0] * RELIEF, a[0] * b[1] - a[1] * b[0]]); return [n[0], n[1], Math.abs(n[2]) * face]; });
      const lisse = (i) => unite([0, 1, 2].map((k) => plan[Math.max(0, i - 1)][k] + plan[Math.min(PAS - 1, i)][k]));
      for (let i = 0; i < PAS; i++) et.push(0, 0, RELIEF * face, ...plan[i], ...bord[i], ...lisse(i), ...bord[i + 1], ...lisse(i + 1));
    }
    m.nbEtoile = et.length / 6;
    m.vaoEtoile = gl.createVertexArray();
    gl.bindVertexArray(m.vaoEtoile);
    tampon(gl.ARRAY_BUFFER, new Float32Array(et), gl.STATIC_DRAW);
    [[0, 0], [1, 12]].forEach(([ou, dec]) => { gl.enableVertexAttribArray(ou); gl.vertexAttribPointer(ou, 3, gl.FLOAT, false, 24, dec); });
    m.vaoVide = gl.createVertexArray();

    // Textures de travail.
    const texture = (l, h, interne, format, type, filtre) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, interne, l, h, 0, format, type, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    const toile = (t, attache) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, attache, gl.TEXTURE_2D, t, 0); return f; };
    m.coteOmbre = 1024;
    m.texOmbre = texture(m.coteOmbre, m.coteOmbre, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    m.toileOmbre = toile(m.texOmbre, gl.DEPTH_ATTACHMENT);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    // Mêmes proportions que CADRE : un point est carré, le flou aussi.
    m.plats = [[384, 294], [160, 122]].map(([l, h]) => [0, 1].map(() => { const t = texture(l, h, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR); return { l, h, t, f: toile(t, gl.COLOR_ATTACHMENT0) }; }));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("toile");
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // L'image des étiquettes.
    m.texAtlas = texture(4, 4, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const fin = gl.getExtension("EXT_texture_filter_anisotropic");
    if (fin) gl.texParameterf(gl.TEXTURE_2D, fin.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(fin.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); renoncer(); });
    scene.append(canvas);
    moteur = m;
    return true;
  }

  /** Range les étiquettes dans l'image, de la plus haute à la plus basse : chacune se pose là où la pile est la plus basse. */
  function dessinerAtlas() {
    const G = 8, pile = new Uint16Array(LARGEUR / G), liste = [...etiquettes.values()].map((e) => ({ e, l: e.px ? e.px[0] : Math.round(e.l * FINESSE), h: e.px ? e.px[1] : Math.round(e.h * FINESSE) }));
    pile[0] = 9999; // le bord gauche reste vide : c'est lui que lisent les blocs sans étiquette
    for (const p of liste.sort((a, b) => b.h - a.h || b.l - a.l)) {
      const n = Math.ceil((p.l + 6) / G);
      let bas = Infinity, ou = 1;
      for (let x = 1; x + n <= pile.length; x++) { let y = 0; for (let k = x; k < x + n; k++) if (pile[k] > y) y = pile[k]; if (y < bas) { bas = y; ou = x; } }
      pile.fill(bas + p.h + 6, ou, ou + n);
      p.x = ou * G; p.y = bas;
    }
    pile[0] = 0;
    const image = document.createElement("canvas"), c = image.getContext("2d");
    image.width = LARGEUR;
    image.height = Math.min(4096, Math.ceil(Math.max(...pile) / 256) * 256);
    for (const { e, l, h, x, y } of liste) {
      e.uv = [x / image.width, y / image.height, l / image.width, h / image.height];
      c.save();
      c.translate(x, y);
      e.dessiner(c, l, h);
      c.restore();
    }
    gl.bindTexture(gl.TEXTURE_2D, moteur.texAtlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    image.width = 0; // on rend la mémoire
  }
  const VIDE = [0, 0, 0, 0];
  const uv = (m) => {
    if (!m) return VIDE;
    if (!m.de) return m.uv ?? VIDE;
    const e = etiquettes.get(m.de), [x, y, l, h] = m.part;
    return e.uv && CAPTURES[m.de].image ? [e.uv[0] + x * e.uv[2], e.uv[1] + y * e.uv[3], l * e.uv[2], h * e.uv[3]] : VIDE;
  };
  async function chargerCaptures() {
    await Promise.all(Object.values(CAPTURES).map(async (k) => { const i = new Image(); i.src = k.src; try { await i.decode(); k.image = i; } catch { /* le carreau reste clair */ } }));
    dessinerAtlas();
  }

  // ---------- Caméra ----------
  // Un objectif un peu long. Chaque rangement est cadré dans la place laissée libre par le texte de son écran.
  const FOCALE = 1 / Math.tan(13 * Math.PI / 180);
  const vue = { l: 1, h: 1, cadres: [], efface: [] };
  const rotation = (rx, ry, rz) => { // colonnes de Rz·Rx·Ry
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    const rxy = [[cy, sx * sy, -cx * sy], [0, cx, sx], [sy, -sx * cy, cx * cy]];
    return rxy.map(([x, y, z]) => [cz * x - sz * y, sz * x + cz * y, z]);
  };
  const appliquer = (r, x, y, z) => [0, 1, 2].map((k) => r[0][k] * x + r[1][k] * y + r[2][k] * z);
  function cadrer(d, zoneLibre) {
    const r = rotation(d.rx, d.ry, d.rz ?? 0), aspect = vue.l / vue.h;
    const cible = { l: zoneLibre.l / vue.l * 2, h: zoneLibre.h / vue.h * 2, x: (zoneLibre.x + zoneLibre.l / 2) / vue.l * 2 - 1, y: 1 - (zoneLibre.y + zoneLibre.h / 2) / vue.h * 2 };
    let dist = 40, x0, x1, y0, y1;
    for (let tour = 0; tour < 8; tour++) {
      x0 = y0 = Infinity; x1 = y1 = -Infinity;
      for (const sx of [-.5, .5]) for (const sy of [-.5, .5]) for (const z of [0, d.e]) {
        const p = appliquer(r, sx * d.l, sy * d.h, z), w = dist - p[2], x = p[0] * FOCALE / aspect / w, y = p[1] * FOCALE / w;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (tour < 7) dist *= Math.max((x1 - x0) / cible.l, (y1 - y0) / cible.h);
    }
    return { rx: d.rx, ry: d.ry, rz: d.rz ?? 0, dist, sx: cible.x - (x0 + x1) / 2, sy: cible.y - (y0 + y1) / 2 };
  }

  // ---------- Une image ----------
  const etat = { pos: 0, vise: 0, entree: 0, souris: [0, 0], vers: [0, 0], survol: 0, echelle: 1, boucle: 0, visible: false, avant: 0, debut: 0 };
  const OMBRE_MUR = [.38, .34]; // force des ombres sur le mur : nette, large

  function composer(temps) {
    const p = borner(etat.pos, 0, rangements.length - 1), k = Math.min(rangements.length - 2, Math.floor(p)), f = p - k;
    const A = rangements[k], B = rangements[k + 1], out = moteur.instances;
    // Point de la scène sous la souris : les blocs proches se soulèvent.
    const main = etat.survol > .01 ? pointeur() : null;
    const poids = (n) => borner(1 - Math.abs(p - n) * 2.2);
    const wVrac = poids(0), wOnde = poids(RANG_ONDE), wCasse = poids(RANG_CASSE), wClavier = poids(rangements.length - 1);
    const frappe = (temps * 4.4) % 34, lettre = Math.floor(frappe), appui = Math.sin(borner((frappe - lettre) * 1.5) * Math.PI);
    for (let i = 0; i < NB; i++) {
      const a = A.blocs[i], b = B.blocs[i], t = doux((f - B.retard[i]) / .62), [e1, e2, e3] = rangements.elans[i];
      const arc = Math.sin(t * Math.PI);
      let x = mel(a.x, b.x, t), y = mel(a.y, b.y, t), z = mel(a.z, b.z, t) + arc * (.8 + e1 * 2.4), h = mel(a.h, b.h, t);
      const l = mel(a.l, b.l, t), e = mel(a.e, b.e, t);
      let q = entreQ(a.q, b.q, t);
      if (arc > .002) q = produitQ(tourner(e2 * arc * 1.1, e3 * arc * 1.3, 0), q);
      if (wVrac && a.sorte === "vrac") { // flotte doucement
        const s = wVrac * (1 - t), o = a.n;
        x += Math.sin(temps * .5 + o) * .07 * s; y += Math.sin(temps * .63 + o * 1.7) * .11 * s;
        q = produitQ(tourner(Math.sin(temps * .41 + o * 2.1) * .05 * s, Math.cos(temps * .37 + o) * .07 * s, Math.sin(temps * .33 + o) * .04 * s), q);
      }
      const barre = a.sorte === "onde" ? 1 - t : b.sorte === "onde" ? t : 0;
      if (wOnde && barre) { const n = (a.sorte === "onde" ? a : b).n; h *= 1 + wOnde * barre * .5 * (Math.sin(temps * 5.1 + n * .9) * .55 + Math.sin(temps * 3.3 - n * .5) * .45); }
      if (wCasse && k === RANG_CASSE && a.z > .6) z += Math.sin(temps * 9 + i) * .012 * wCasse * (1 - t);
      const touche = b.sorte === "touche" && k === rangements.length - 2;
      if (wClavier && touche && b.n >= 0 && FRAPPE[lettre] === b.n) z -= appui * .22 * wClavier;
      if (main) {
        const dx = x - main[0], dy = y - main[1], pres = Math.exp(-(dx * dx + dy * dy) / 2.4) * etat.survol;
        z += touche && wClavier ? -pres * .16 : pres * .42;
        if (wVrac && a.sorte === "vrac") { x += dx * pres * .35 * wVrac; y += dy * pres * .35 * wVrac; }
      }
      // Entrée : à l'ouverture de la page, les blocs arrivent du fond.
      const n = i * 25, ap = etat.entree >= 1 ? 1 : doux((etat.entree * 1.5 - .5 * (i / NB)) / 1);
      if (ap < 1) z += (1 - ap) * 3.5;
      const g = .5 * mel(.25, 1, ap) * (ap > 0 ? 1 : 0);
      out.set([x, y, z, q[0], q[1], q[2], q[3], l * g, h * g, e * g, mel(a.r, b.r, t) * g * 2,
        mel(a.c[0], b.c[0], t), mel(a.c[1], b.c[1], t), mel(a.c[2], b.c[2], t), mel(a.ecran, b.ecran, t)], n);
      out.set(uv(a.m), n + 15);
      out.set(uv(b.m), n + 19);
      const meme = a.m && a.m === b.m;
      out[n + 23] = meme ? 1 : borner(1 - t * 2.6);
      out[n + 24] = meme ? 0 : borner((t - .55) * 2.6);
    }
    // L'étoile suit, avec un détour.
    const t = doux((f - .12) / .76), arc = Math.sin(t * Math.PI), s = [0, 1, 2, 3].map((n) => mel(A.etoile[n], B.etoile[n], t));
    const u = temps * .5, angle = -.38 + u - .36 * Math.sin(2 * u) + t * Math.PI * 2;
    const ae = doux(etat.entree * 1.6 - .6);
    return { ou: [s[0], s[1] + arc * .3 + Math.sin(temps * .9) * .06, s[2] + arc * 2, s[3] * mel(.3, 1, ae) * (ae > 0 ? 1 : 0)], tour: produitQ(tourner(.1, 0, 0), tourner(0, angle, 0)), k, f, force: [0, 1].map((n) => mel((A.ombre ?? OMBRE_MUR)[n], (B.ombre ?? OMBRE_MUR)[n], f) * (n ? 1 : 1 - .6 * Math.sin(f * Math.PI))) }; // en plein vol, les ombres s'adoucissent
  }

  /** Fenêtre basse : l'étoile descend juste assez pour ne pas passer sous l'en-tête. */
  function sousEntete([x, y, z, t], c) {
    const r = rotation(c.rx, c.ry, c.rz);
    for (let tour = 0; tour < 3; tour++) {
      const p = appliquer(r, x, y + t * 1.08, z), w = c.dist - p[2], trop = p[1] * FOCALE / w + c.sy - (1 - 24 / vue.h);
      if (trop > 0) y -= trop * w / FOCALE / r[1][1];
    }
    return [x, y, z, t];
  }

  /** Mélange des deux cadrages, plus un léger suivi de la souris. */
  function camera(k, f) {
    const a = vue.cadres[k], b = vue.cadres[k + 1], t = doux((f - .06) / .88), c = {};
    for (const n of ["rx", "ry", "rz", "sx", "sy"]) c[n] = mel(a[n], b[n], t);
    c.dist = Math.exp(mel(Math.log(a.dist), Math.log(b.dist), t));
    c.ry += etat.souris[0] * .09; c.rx += etat.souris[1] * .06;
    const r = rotation(c.rx, c.ry, c.rz), pres = 1, loin = 200, aspect = vue.l / vue.h;
    const V = new Float32Array([...r[0], 0, ...r[1], 0, ...r[2], 0, 0, 0, -c.dist, 1]);
    const P = new Float32Array([FOCALE / aspect, 0, 0, 0, 0, FOCALE, 0, 0, -c.sx, -c.sy, (loin + pres) / (pres - loin), -1, 0, 0, 2 * loin * pres / (pres - loin), 0]);
    c.r = r; c.VP = fois(P, V);
    c.oeil = [0, 1, 2].map((i) => r[i][2] * c.dist);
    vue.camera = c;
    return c;
  }
  /** Où la souris touche le plan des blocs (z = 0,4). */
  function pointeur() {
    const c = vue.camera;
    if (!c) return null;
    const x = (etat.souris[0] * 2 - c.sx) * vue.l / vue.h / FOCALE, y = (-etat.souris[1] * 2 - c.sy) / FOCALE;
    const dir = [0, 1, 2].map((i) => c.r[i][0] * x + c.r[i][1] * y - c.r[i][2]);
    const t = (.4 - c.oeil[2]) / dir[2];
    return t > 0 ? [c.oeil[0] + dir[0] * t, c.oeil[1] + dir[1] * t] : null;
  }

  function dessiner(temps) {
    const m = moteur, e = composer(temps), c = camera(e.k, e.f);
    const blocs = (prog, vueM) => { gl.useProgram(prog.p); gl.uniformMatrix4fv(prog.u.uVue, false, vueM); gl.bindVertexArray(m.vaoBloc); };
    const etoile = (prog, vueM) => { gl.useProgram(prog.p); gl.uniformMatrix4fv(prog.u.uVue, false, vueM); gl.uniform4fv(prog.u.uOu, e.ou); gl.uniform4fv(prog.u.uTour, e.tour); gl.bindVertexArray(m.vaoEtoile); };
    const lire = (unite, t, prog, nom) => { gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(prog.u[nom], unite); };
    gl.bindBuffer(gl.ARRAY_BUFFER, m.tamponInstances);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.instances);
    gl.enable(gl.CULL_FACE);

    // 1. Ce que voit la lumière.
    gl.bindFramebuffer(gl.FRAMEBUFFER, m.toileOmbre);
    gl.viewport(0, 0, m.coteOmbre, m.coteOmbre);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    blocs(m.blocOmbre, LUMIERE);
    gl.drawElementsInstanced(gl.TRIANGLES, m.nbSimples, gl.UNSIGNED_SHORT, m.nbFins * 2, NB);
    gl.disable(gl.CULL_FACE);
    etoile(m.etoileOmbre, LUMIERE);
    gl.drawArrays(gl.TRIANGLES, 0, m.nbEtoile);

    // 2. Les ombres sur le mur, floutées.
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(m.vaoVide);
    const passe = (cible, prog) => { gl.bindFramebuffer(gl.FRAMEBUFFER, cible.f); gl.viewport(0, 0, cible.l, cible.h); gl.drawArrays(gl.TRIANGLES, 0, 3); return prog; };
    const [[n0, n1], [g0, g1]] = m.plats;
    gl.useProgram(m.releve.p);
    gl.uniform4fv(m.releve.u.uCadre, CADRE);
    gl.uniformMatrix4fv(m.releve.u.uLum, false, LUMIERE);
    lire(0, m.texOmbre, m.releve, "uOmbre");
    passe(n0, m.releve);
    gl.useProgram(m.flou.p);
    const flouter = (de, vers, x, y) => { lire(0, de.t, m.flou, "uImage"); gl.uniform2f(m.flou.u.uPas, x / CADRE[2], y / CADRE[3]); passe(vers, m.flou); };
    flouter(n0, n1, .15, 0); flouter(n1, n0, 0, .15);
    flouter(n0, g0, .35, 0); flouter(g0, g1, 0, .35); // le flou large se fait en trois fois, chaque fois sur une image déjà plus douce
    for (const pas of [.84, .55]) { flouter(g1, g0, pas, 0); flouter(g0, g1, 0, pas); }

    // 3. L'image.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    blocs(m.bloc, c.VP);
    gl.uniform3fv(m.bloc.u.uOeil, c.oeil);
    gl.uniform3fv(m.bloc.u.uSoleil, SOLEIL);
    gl.uniformMatrix4fv(m.bloc.u.uLum, false, LUMIERE);
    lire(0, m.texAtlas, m.bloc, "uAtlas"); lire(1, m.texOmbre, m.bloc, "uOmbre");
    gl.drawElementsInstanced(gl.TRIANGLES, m.nbFins, gl.UNSIGNED_SHORT, 0, NB);
    gl.disable(gl.CULL_FACE);
    etoile(m.etoile, c.VP);
    gl.uniform3fv(m.etoile.u.uOeil, c.oeil);
    gl.uniform3fv(m.etoile.u.uSoleil, SOLEIL);
    gl.drawArrays(gl.TRIANGLES, 0, m.nbEtoile);
    // Le mur en dernier : ce que les blocs cachent n'est pas calculé.
    gl.useProgram(m.mur.p);
    gl.bindVertexArray(m.vaoVide);
    gl.uniformMatrix4fv(m.mur.u.uVue, false, c.VP);
    gl.uniform4fv(m.mur.u.uCadre, CADRE);
    gl.uniform2f(m.mur.u.uForce, ...e.force);
    lire(0, n0.t, m.mur, "uNet"); lire(1, g1.t, m.mur, "uLarge");
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // ---------- Le défilement ----------
  let etapes = [];
  function mesurer() {
    const r = scene.getBoundingClientRect();
    if (!r.width || !r.height) return;
    vue.l = r.width; vue.h = r.height;
    const pose = (e) => getComputedStyle(e).getPropertyValue("--pose").trim();
    const debout = pose(zone) === "dessous";
    // Fenêtre trop basse ou texte très agrandi : pas de place pour les blocs sans gêner la lecture, on passe aux images fixes.
    if (!essai && arrets.some((a) => { const m = a.querySelector(".arret-mots"); return m.offsetHeight > vue.h * (pose(a) === "cote" ? .98 : .74); })) { eteindre("serre"); return; }
    if (debout !== dessous) { ranger(debout); if (etat.pret) dessinerAtlas(); }
    // La place libre sur chaque écran, selon la position des mots (--pose, dans accueil.css) : à côté, dessous ou au-dessus de la scène.
    const libres = arrets.map((a) => {
      const mots = a.querySelector(".arret-mots"), m = Math.max(14, vue.l * .025);
      if (pose(a) === "dessous") { const bas = Math.max(vue.h * .3, mots.offsetTop - 10); const haut = Math.max(16, vue.h * .07); return { x: m, y: haut, l: vue.l - m * 2, h: bas - haut - 8 }; }
      if (pose(a) === "dessus") { const y = mots.offsetTop + mots.offsetHeight + vue.h * .06; return { x: vue.l * .06, y, l: vue.l * .88, h: Math.max(vue.h * .3, vue.h * .95 - y) }; }
      const x = mots.offsetLeft + mots.offsetWidth + vue.l * .035;
      return { x, y: vue.h * .1, l: vue.l - x - Math.max(m, vue.l * .035), h: vue.h * .83 };
    });
    vue.cadres = rangements.map((d) => cadrer(d, libres[d.arret]));
    rangements.forEach((d, i) => { d.etoile = sousEntete(d.etoileLibre, vue.cadres[i]); });
    // À quel moment du défilement passe-t-on d'un rangement au suivant ?
    const haut = parseFloat(getComputedStyle(scene).top) || 0;
    const debuts = arrets.map((a) => a.getBoundingClientRect().top + window.scrollY - haut);
    etapes = rangements.slice(1).map((d, i) => {
      const avant = rangements[i], y = debuts[d.arret];
      if (avant.arret === d.arret) { const reste = arrets[d.arret].offsetHeight - vue.h; return [y + reste * .16, y + reste * .82]; }
      return [y - vue.h * .92, y - vue.h * .1];
    });
    vue.debuts = debuts;
    vue.dessus = arrets.map((a) => pose(a) === "dessus");
    vue.debout = debout;
    dimensionner();
  }
  function dimensionner() {
    if (!canvas) return;
    const max = Math.sqrt(3.4e6 / (vue.l * vue.h)), d = Math.min(window.devicePixelRatio || 1, 1.75, max) * etat.echelle;
    const l = Math.round(vue.l * d), h = Math.round(vue.h * d);
    if (canvas.width !== l || canvas.height !== h) { canvas.width = l; canvas.height = h; }
  }
  function viser() {
    const y = window.scrollY;
    let p = 0;
    etapes.forEach(([a, b], i) => { if (y > a) p = i + borner((y - a) / (b - a)); });
    etat.vise = p;
    // Petit écran : le texte s'efface en remontant, avant de passer derrière les blocs.
    arrets.forEach((a, i) => {
      const sortie = vue.debout && vue.debuts[i + 1] !== undefined ? borner((y - (vue.debuts[i + 1] - vue.h)) / (vue.h * .38)) : 0;
      // Dernier écran, en grand : les mots apparaissent quand les touches sont posées.
      const attente = vue.dessus[i] ? 1 - borner((y - (vue.debuts[i] - vue.h * .34)) / (vue.h * .22)) : 0;
      const efface = Math.max(sortie, attente).toFixed(2);
      if (efface !== vue.efface[i]) { vue.efface[i] = efface; a.style.setProperty("--efface", efface); }
    });
  }

  // Défilement saccadé : la netteté baisse d'un cran, puis d'un autre. Si rien n'y fait (écran limité à 30 images par seconde), elle revient.
  const rythme = { durees: [], depart: 0, fini: false };
  function rythmer(duree) {
    if (rythme.fini || rythme.durees.push(duree) < 24) return;
    const mediane = rythme.durees.sort((a, b) => a - b)[12], suivante = etat.echelle * .8; // la médiane : un à-coup isolé ne compte pas
    rythme.durees = [];
    if (mediane < 22) return;
    if (etat.echelle === 1) rythme.depart = mediane;
    if (suivante * Math.min(window.devicePixelRatio || 1, 1.75) >= .8) etat.echelle = suivante;
    else { rythme.fini = true; if (mediane < 45 && mediane > rythme.depart * .85) etat.echelle = 1; }
    dimensionner();
  }

  function image(maintenant) {
    etat.boucle = 0;
    if (!etat.visible || document.hidden || !root.dataset.relief) return;
    const dt = Math.min(.05, (maintenant - etat.avant) / 1000 || .016), ecart = etat.vise - etat.pos;
    const bouge = Math.abs(ecart) > .0004 || etat.entree < 1 || Math.hypot(etat.vers[0] - etat.souris[0], etat.vers[1] - etat.souris[1]) > .002;
    // Au repos, une image sur deux suffit : l'étoile tourne lentement, la batterie dure plus longtemps.
    if (bouge || maintenant - etat.avant > 30) {
      if (etat.avant && etat.entree >= 1 && Math.abs(ecart) > .0004) rythmer(maintenant - etat.avant);
      etat.pos += Math.abs(ecart) < .0004 ? ecart : ecart * (1 - Math.exp(-dt * 9));
      etat.entree = Math.min(1, etat.entree + dt / 1.5);
      for (const i of [0, 1]) etat.souris[i] += (etat.vers[i] - etat.souris[i]) * (1 - Math.exp(-dt * 6));
      etat.survol += ((etat.dedans ? 1 : 0) - etat.survol) * (1 - Math.exp(-dt * 5));
      dessiner((maintenant - etat.debut) / 1000);
      etat.avant = maintenant;
    }
    etat.boucle = requestAnimationFrame(image);
  }
  const relancer = () => { if (!etat.boucle && moteur && !essai) { etat.avant = 0; etat.boucle = requestAnimationFrame(image); } };

  /** Retour aux images fixes. « serre » : seulement tant que la place manque ; « oui » : pour toute la visite. */
  function eteindre(pourquoi) {
    root.dataset.sans3d = pourquoi;
    delete root.dataset.relief;
  }
  function renoncer() {
    eteindre("oui");
    if (canvas) canvas.remove();
    moteur = null;
  }
  window.addEventListener("resize", () => {
    if (root.dataset.sans3d !== "serre") return;
    delete root.dataset.sans3d;
    window.MerantoAffichage.appliquer(window.MerantoAffichage.lire());
  }, { passive: true });

  // Entre deux étapes de préparation, la page reste disponible (défilement, clics).
  const souffler = () => new Promise((r) => setTimeout(r));
  async function demarrer() {
    if (etat.pret || etat.enCours || root.dataset.sans3d) return;
    etat.enCours = true;
    try {
      if (!moteur && !allumer()) { renoncer(); return; }
      await Promise.race([document.fonts.load('700 40px "Bricolage Grotesque"', "Ranger"), new Promise((r) => setTimeout(r, 1500))]);
      mesurer();
      if (!root.dataset.relief) return; // pas la place : on recommencera si la fenêtre change
      await souffler();
      dessinerAtlas();
      await souffler();
      viser();
      etat.pos = etat.vise;
      // Page ouverte plus bas (retour arrière, lien vers une ancre) : pas d'entrée, tout est déjà en place.
      if (etat.vise > .2) etat.entree = 1;
      etat.debut = performance.now();
      if (essai) { etat.entree = 1; await chargerCaptures(); essai.pret({ mesurer, viser, cadrer, dessiner, etat, vue, rangements: () => rangements, canvas }); return; }
      dessiner(0);
    } catch { renoncer(); return; } finally { etat.enCours = false; }
    etat.pret = true;
    const captures = () => chargerCaptures().catch(() => {});
    if (window.requestIdleCallback) requestIdleCallback(captures, { timeout: 2000 }); else setTimeout(captures, 600);

    window.addEventListener("scroll", () => { viser(); relancer(); }, { passive: true });
    const refaire = () => { if (!moteur || !root.dataset.relief) return; mesurer(); if (!root.dataset.relief) return; viser(); relancer(); };
    new ResizeObserver(refaire).observe(scene);
    for (const a of arrets) new ResizeObserver(refaire).observe(a.querySelector(".arret-mots"));
    new IntersectionObserver((e) => { etat.visible = e[e.length - 1].isIntersecting; relancer(); }).observe(scene);
    document.addEventListener("visibilitychange", relancer);
    // Au clavier : l'écran dont on atteint le lien vient se placer en entier.
    zone.addEventListener("focusin", (e) => { if (root.dataset.relief && e.target.matches(":focus-visible")) e.target.closest("[data-arret]")?.scrollIntoView({ block: "start" }); });
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      window.addEventListener("pointermove", (e) => {
        const r = scene.getBoundingClientRect();
        etat.vers = [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5];
        etat.dedans = true;
        relancer();
      }, { passive: true });
      root.addEventListener("pointerleave", () => { etat.vers = [0, 0]; etat.dedans = false; });
    }
  }
  // Le visiteur change d'avis dans « Adapter l'affichage » : la scène s'allume ou s'éteint.
  new MutationObserver(() => {
    if (!root.dataset.relief) return;
    if (etat.pret) { mesurer(); viser(); relancer(); } else demarrer();
  }).observe(root, { attributes: true, attributeFilter: ["data-relief"] });
  // Les mots d'abord, la scène juste après : le titre s'affiche sans attendre.
  if (root.dataset.relief) requestAnimationFrame(() => setTimeout(demarrer));
})();
