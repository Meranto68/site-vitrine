"""Filme outils/film/film.html, image par image, et écrit site/assets/video/harmovet.mp4 et son image d'attente.
Usage, depuis la racine du dépôt : python3 -m http.server 8900   puis   python3 outils/film/filmer.py   (il faut Chrome, Playwright pour Python et ffmpeg)"""
import base64
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ICI = Path(__file__).parent
SORTIE = ICI.parent.parent / "site/assets/video"
CADENCE = 30
AFFICHE = 2.95  # seconde choisie pour l'image d'attente
ENCODER = ["-vf", "scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", "27", "-g", "150",
           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-an"]


def page_du_film(p):
    nav = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
    page = nav.new_page(viewport={"width": 1920, "height": 1080})
    page.goto("http://localhost:8900/outils/film/film.html")
    return page, page.context.new_cdp_session(page), page.evaluate("window.pret")


def photo(cdp, qualite=92):
    return base64.b64decode(cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": qualite, "optimizeForSpeed": True})["data"])


def morceau(debut, fin, nom):
    """Les images de debut à fin, encodées dans un fichier provisoire, renommé seulement si tout s'est bien passé."""
    essai = ICI / "vues" / f"essai-{nom}.mp4"
    with sync_playwright() as p:
        page, cdp, _ = page_du_film(p)
        film = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(CADENCE), "-c:v", "mjpeg", "-i", "-", *ENCODER, str(essai)], stdin=subprocess.PIPE)
        empreinte, image, dessinees = None, b"", 0
        for i in range(debut, fin):
            e = page.evaluate("t => dessiner(t)", i / CADENCE)
            if e != empreinte:  # rien n'a bougé : la même image resservie
                empreinte, image, dessinees = e, photo(cdp), dessinees + 1
            film.stdin.write(image)
        film.stdin.close()
        if film.wait():
            sys.exit(f"ffmpeg a échoué sur le morceau {nom}")
    essai.rename(ICI / "vues" / f"{nom}.mp4")
    print(f"{nom} : {fin - debut} images, {dessinees} dessinées", flush=True)


if len(sys.argv) == 4:
    morceau(int(sys.argv[1]), int(sys.argv[2]), sys.argv[3])
else:
    SORTIE.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        page, cdp, duree = page_du_film(p)
        page.evaluate("t => dessiner(t)", AFFICHE)
        (ICI / "vues/affiche.jpg").write_bytes(photo(cdp, 100))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", ICI / "vues/affiche.jpg", "-vf", "scale=1600:-1:flags=lanczos", "-c:v", "libwebp", "-quality", "86", SORTIE / "harmovet.webp"], check=True)
    total = round(duree * CADENCE)
    # Deux morceaux filmés en même temps (deux cœurs), puis mis bout à bout sans réencoder
    bornes = [0, round(22.6 * CADENCE), total]
    films = [subprocess.Popen([sys.executable, __file__, str(a), str(b), f"morceau{k}"]) for k, (a, b) in enumerate(zip(bornes, bornes[1:]))]
    if any([f.wait() for f in films]):
        sys.exit("Le tournage a échoué")
    (ICI / "vues/liste.txt").write_text("file 'morceau0.mp4'\nfile 'morceau1.mp4'\n")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-i", ICI / "vues/liste.txt", "-c", "copy", "-movflags", "+faststart", SORTIE / "harmovet.mp4"], check=True)
    print("Écrit :", SORTIE / "harmovet.mp4", (SORTIE / "harmovet.mp4").stat().st_size // 1024, "Ko")
