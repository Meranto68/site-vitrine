"""Fabrique les images fixes de l'accueil (site/assets/img/accueil/) à partir de la scène 3D elle-même.

Elles servent quand la 3D n'est pas possible ou pas souhaitée : appareil ancien, « Sans animation », contraste renforcé, pas de JavaScript.
À relancer seulement si un rangement change dans site/assets/js/scene3d.js :
    npm run construire
    python3 -m http.server 8800 --directory site &
    python3 outils/images-accueil.py            (demande : pip install playwright pillow, et Google Chrome)
"""
import base64, io, sys
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ADRESSE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8800/"
DOSSIER = Path(__file__).resolve().parent.parent / "site/assets/img/accueil"
# nom : (numéro du rangement, largeur, hauteur, marge)
IMAGES = {"vrac": (0, 1100, 980, .12), "planning": (1, 1100, 860, .07), "fiche": (2, 1000, 1040, .06), "outil": (4, 1100, 840, .08), "site": (5, 1100, 760, .06), "clavier": (6, 1200, 600, .06)}
# Sans carte graphique, Chrome refuserait la scène : on lève cette réserve ici, pas sur le site.
PREPARER = """
const contexte = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (type, o) { return contexte.call(this, type, o ? { ...o, failIfMajorPerformanceCaveat: false } : o); };
window.MERANTO_ESSAI = { pret(scene) { window.scene = scene; } };
"""
RENDRE = """([n, l, h, m]) => {
  const s = window.scene;
  s.vue.l = l; s.vue.h = h;
  s.vue.cadres = s.rangements().map((r) => s.cadrer(r, { x: l * m, y: h * m, l: l * (1 - 2 * m), h: h * (1 - 2 * m) }));
  s.canvas.width = l; s.canvas.height = h;
  s.etat.pos = s.etat.vise = n;
  s.dessiner(0); s.dessiner(1.3);
  return s.canvas.toDataURL("image/png");
}"""



def fondre(image, bord=60):
    """Les ombres s'effacent avant le bord : l'image se pose sur n'importe quelle couleur sans trait de coupe."""
    l, h = image.size
    rampe = lambda n: Image.frombytes("L", (n, 1), bytes(min(255, 255 * min(i, n - 1 - i) // bord) for i in range(n)))
    masque = ImageChops.multiply(rampe(l).resize((l, h)), rampe(h).rotate(90, expand=True).resize((l, h)))
    image.putalpha(ImageChops.multiply(image.getchannel("A"), masque))
    return image


with sync_playwright() as p:
    navigateur = p.chromium.launch(channel="chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = navigateur.new_page(viewport={"width": 1440, "height": 900})
    page.add_init_script(PREPARER)
    page.goto(ADRESSE)
    page.wait_for_function("window.scene", timeout=60000)
    for nom, reglage in IMAGES.items():
        png = base64.b64decode(page.evaluate(RENDRE, list(reglage)).split(",")[1])
        fondre(Image.open(io.BytesIO(png)).convert("RGBA")).save(DOSSIER / f"{nom}.webp", quality=80, method=6)
        print(nom, (DOSSIER / f"{nom}.webp").stat().st_size // 1024, "Ko")
    navigateur.close()
