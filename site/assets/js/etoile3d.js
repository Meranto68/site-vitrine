// Étoile 3D du logo (accueil et page 404), taillée à facettes et teintée comme le ruban du logo.
// Elle s'attarde de face puis se retourne ; sur l'accueil, elle roule aussi quand on la déplace (attribut data-tour).
// WebGL écrit à la main, sans bibliothèque.
// - « Réduire les animations » (système ou panneau Accessibilité) : étoile immobile.
// - Pas de WebGL, ou erreur : l'étoile plate (dessin SVG dans la page) reste affichée.
// - Le calcul s'arrête quand l'étoile n'est plus visible ou que l'onglet est en arrière-plan.
(() => {
  const boite = document.querySelector("[data-etoile3d]");
  if (!boite) return;
  const root = document.documentElement;
  const reduit = () => root.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "etoile3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  let gl = null;
  try {
    gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
  } catch { gl = null; }
  if (!gl) return;

  // ---------- Forme : le contour exact de l'étoile du logo (courbes de Bézier) ----------
  // Centre (862, 117), branches de 96 unités : on ramène tout à un rayon de 1.
  // Le centre est relevé des deux côtés : quatre creux arrondis, et une arête vive le long de chaque branche.
  const COURBES = [
    [[862, 18], [868, 80], [890, 108], [958, 117]],
    [[958, 117], [890, 126], [868, 150], [862, 214]],
    [[862, 214], [856, 150], [834, 126], [768, 117]],
    [[768, 117], [834, 108], [856, 80], [862, 18]],
  ];
  const RELIEF = .3;
  const PAS = 16;
  const bezier = (p, t) => {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]);
  };
  const normer = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const pos = [], nor = [];
  for (const face of [1, -1]) {
    for (const courbe of COURBES) {
      const bord = [];
      for (let i = 0; i <= PAS; i++) {
        const [x, y] = bezier(courbe, i / PAS);
        bord.push([(x - 862) / 97, (117 - y) / 97, 0]);
      }
      // Orientation de chaque petit triangle (centre, bord i, bord i+1).
      const plan = [];
      for (let i = 0; i < PAS; i++) {
        const [a, b] = [bord[i], bord[i + 1]];
        const u = [a[0], a[1], -RELIEF], v = [b[0], b[1], -RELIEF];
        const n = normer([v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]);
        plan.push([n[0], n[1], Math.abs(n[2]) * face]);
      }
      // Lissé à l'intérieur d'un creux, cassé net d'une branche à l'autre.
      const lisse = (i) => normer([0, 1, 2].map((k) => (plan[Math.max(0, i - 1)][k] + plan[Math.min(PAS - 1, i)][k]) / 2));
      for (let i = 0; i < PAS; i++) {
        pos.push(0, 0, RELIEF * face, ...bord[i], ...bord[i + 1]);
        nor.push(...plan[i], ...lisse(i), ...lisse(i + 1));
      }
    }
  }
  const NB = pos.length / 3;

  // ---------- WebGL ----------
  const VS = `
    attribute vec3 aPos; attribute vec3 aNor;
    uniform mat4 uProj; uniform mat4 uVue;
    varying vec3 vN; varying vec3 vP;
    void main() {
      vec4 p = uVue * vec4(aPos, 1.0);
      vP = p.xyz; vN = mat3(uVue) * aNor;
      gl_Position = uProj * p;
    }`;
  const FS = `
    precision mediump float;
    varying vec3 vN; varying vec3 vP;
    uniform float uAlpha;
    const vec3 BLEU = vec3(.141, .376, .918);
    const vec3 CYAN = vec3(.247, .765, .949);
    const vec3 TURQUOISE = vec3(.122, .878, .737);
    void main() {
      vec3 n = normalize(vN);
      vec3 v = normalize(-vP);
      vec3 l = normalize(vec3(-.45, .8, .75));
      float t = clamp(.5 + .75 * n.x - .35 * n.y, 0.0, 1.0);
      vec3 teinte = t < .5 ? mix(BLEU, CYAN, t * 2.0) : mix(CYAN, TURQUOISE, (t - .5) * 2.0);
      float d = max(dot(n, l), 0.0);
      float eclat = pow(max(dot(n, normalize(l + v)), 0.0), 34.0);
      float bord = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 c = teinte * (.5 + .72 * d) + vec3(.55, .85, 1.0) * bord * .3 + vec3(1.0) * (eclat * .75 + .1 * d);
      gl_FragColor = vec4(min(c, vec3(1.0)) * uAlpha, uAlpha);
    }`;
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
  } catch { return; }
  gl.useProgram(prog);

  for (const [nom, donnees] of [["aPos", pos], ["aNor", nor]]) {
    const ou = gl.getAttribLocation(prog, nom);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(donnees), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(ou);
    gl.vertexAttribPointer(ou, 3, gl.FLOAT, false, 0, 0);
  }
  const U = { proj: gl.getUniformLocation(prog, "uProj"), vue: gl.getUniformLocation(prog, "uVue"), alpha: gl.getUniformLocation(prog, "uAlpha") };
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // Matrices 4×4 (colonnes).
  const perspective = (fov, pr, lo) => {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (pr - lo);
    return new Float32Array([f, 0, 0, 0, 0, f, 0, 0, 0, 0, (lo + pr) * nf, -1, 0, 0, 2 * lo * pr * nf, 0]);
  };
  const vueEtoile = (angle, echelle, dist) => {
    const c = Math.cos(angle) * echelle, s = Math.sin(angle) * echelle;
    return new Float32Array([c, 0, -s, 0, 0, echelle, 0, 0, s, 0, c, 0, 0, 0, -dist, 1]);
  };

  const FOV = 30 * Math.PI / 180;
  const MARGE = 1.45; // la boîte est plus grande que l'étoile : la rotation ne la coupe jamais
  const DIST = MARGE / Math.tan(FOV / 2);
  const etat = { debut: 0, boucle: 0, visible: true, tour: null };

  function dimensionner() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const t = Math.max(1, Math.round(Math.min(boite.clientWidth, boite.clientHeight) * dpr));
    if (canvas.width !== t) { canvas.width = t; canvas.height = t; }
    gl.viewport(0, 0, t, t);
  }

  function dessiner(temps) {
    const anime = !reduit();
    if (!etat.debut) etat.debut = temps;
    const t = (temps - etat.debut) / 1000;
    // Apparition : petite montée en taille (0,7 s), puis rotation continue.
    const x = anime ? Math.min(1, Math.max(0, (t - .15) / .7)) : 1;
    const apparition = 1 - Math.pow(1 - x, 3);
    // Rotation : l'étoile s'attarde de face (légèrement tournée, pour que les facettes accrochent la lumière), puis se retourne.
    const u = t * .55;
    const repos = -.38;
    // Déplacement : elle roule avec le geste, avec un léger retard.
    const cible = Number(boite.dataset.tour || 0);
    if (etat.tour === null || !anime) etat.tour = cible;
    etat.tour += (cible - etat.tour) * .2;
    const angle = repos + (anime ? u - .36 * Math.sin(2 * u) + etat.tour * 2 * Math.PI : 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.proj, false, perspective(FOV, .1, 50));
    gl.uniformMatrix4fv(U.vue, false, vueEtoile(angle, .72 + .28 * apparition, DIST));
    gl.uniform1f(U.alpha, apparition);
    gl.drawArrays(gl.TRIANGLES, 0, NB);
  }

  function image(temps) {
    etat.boucle = 0;
    if (!etat.visible || document.hidden) return;
    dessiner(temps);
    if (!reduit()) etat.boucle = requestAnimationFrame(image);
  }
  const relancer = () => { if (!etat.boucle) etat.boucle = requestAnimationFrame(image); };

  new ResizeObserver(() => { dimensionner(); relancer(); }).observe(boite);
  new IntersectionObserver((e) => { etat.visible = e[e.length - 1].isIntersecting; relancer(); }).observe(boite);
  document.addEventListener("visibilitychange", relancer);
  new MutationObserver(relancer).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); boite.classList.remove("pret"); canvas.remove(); });

  boite.append(canvas);
  dimensionner();
  try {
    dessiner(performance.now());
  } catch {
    canvas.remove();
    return;
  }
  boite.classList.add("pret");
  relancer();
})();
