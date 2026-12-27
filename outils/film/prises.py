"""Prises de vue pour la vidéo d'HarmoVet : la vraie appli (la démo du site, clinique imaginaire), photographiée en haute définition.
Écrit les images dans outils/film/vues/ (hors du dépôt) et la place des boutons montrés dans outils/film/places.js.
Usage, depuis la racine du dépôt : python3 -m http.server 8900   puis   python3 outils/film/prises.py"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ICI = Path(__file__).parent
VUES = ICI / "vues"
DEMO = "http://localhost:8900/site/harmovet-app/index.html?formule=clinique&vue="
# Le jour du tournage. À cette date, Léa n'est ni d'hospit ni de garde pendant le congé qu'elle demande (la démo suit le calendrier).
JOUR = "2027-01-25T09:20:00"
HORLOGE = """(()=>{const D=Date,dec=new D('%s').getTime()-D.now();
class F extends D{constructor(...a){a.length?super(...a):super(D.now()+dec)} static now(){return D.now()+dec}}
window.Date=F;})()""" % JOUR
HUGO = "id:`hugo`,name:`Hugo Loriot`,email:`hugo@trois-moustaches.example`"
LEA = "id:`lea`,name:`Léa Moineau`,email:`lea@trois-moustaches.example`"
places = {}


def place(nom, element):
    b = element.bounding_box()
    places[nom] = [round(b[k]) for k in ("x", "y", "width", "height")]


def ouvrir(nav, vue, largeur, hauteur, tel=False, lea=False):
    ctx = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=3, is_mobile=tel, has_touch=tel, locale="fr-FR", timezone_id="Europe/Paris", reduced_motion="reduce")
    ctx.add_init_script(HORLOGE)
    if lea:  # la même démo, ouverte par Léa au lieu d'Hugo : seule la personne connectée change
        def remplacer(route):
            r = route.fetch()
            route.fulfill(response=r, body=r.text().replace(HUGO, LEA))
        ctx.route("**/assets/index-*.js", remplacer)
    page = ctx.new_page()
    page.on("dialog", lambda d: d.accept())
    page.goto(DEMO + vue)
    page.wait_for_selector(".contenu")
    page.add_style_tag(content=".demo-ligne{display:none!important} *{caret-color:transparent!important} ::-webkit-scrollbar{display:none}")
    page.wait_for_timeout(1300)
    if lea:
        assert page.get_by_text("Bonjour Léa").count(), "La démo ne s'est pas ouverte au nom de Léa : vérifier HUGO dans demo/depart.js"
    return page


def prendre(page, nom):
    if not page.evaluate("matchMedia('(hover: none)').matches"):
        page.mouse.move(2, 2)
    page.wait_for_timeout(500)
    page.screenshot(path=VUES / f"{nom}.jpg", type="jpeg", quality=95)


def ordinateur(nav):
    p = ouvrir(nav, "responsable", 1280, 1200)
    menu = lambda nom, i=0: p.locator("aside a, nav a").filter(has_text=nom).nth(i)

    def aller(nom, i=0):
        menu(nom, i).click()
        p.wait_for_timeout(900)

    for cle, nom, i in (("m-planning", "Planning", 0), ("m-pharmacie", "Pharmacie", 0), ("m-procedures", "Procédures", 0), ("m-taches", "Tâches & objectifs", 1)):
        place(cle, menu(nom, i))
    prendre(p, "accueil")
    aller("Planning")
    prendre(p, "planning")
    place("samedi", p.locator("th").filter(has_text="Sam.").first)
    place("noms", p.locator("th").filter(has_text="Collaborateur").first)
    place("grille", p.locator("table").filter(has=p.locator("th", has_text="Collaborateur")).first)
    aller("Validation")
    prendre(p, "validation")
    approuver = p.get_by_role("button", name="Approuver").first
    place("approuver", approuver)
    approuver.click()
    p.wait_for_timeout(900)
    prendre(p, "validation2")
    aller("Planning")
    for _ in range(2):
        p.locator('button[aria-label*="uivant"]').first.click()
        p.wait_for_timeout(600)
    prendre(p, "planning2")
    place("conge", p.locator("td").filter(has_text="du 10/02 au 12/02").first)
    aller("Pharmacie")
    prendre(p, "pharmacie")
    place("vaccin", p.locator("button:visible").filter(has_text="01/2027").first)
    aller("Procédures")
    prendre(p, "procedures")
    urgence = p.get_by_text("Accueillir une urgence").first
    place("urgence", urgence)
    urgence.click()
    p.wait_for_timeout(900)
    prendre(p, "urgence")
    place("etapes", p.locator(".modal-fond").get_by_text("Étapes").first)
    p.locator('.modal-fond button[title="Fermer"]').first.click()
    p.wait_for_timeout(500)
    aller("Tâches & objectifs", 1)
    prendre(p, "taches")
    place("jour", p.get_by_text("Aujourd'hui dans l'équipe").first)


def telephones(nav):
    def aller(p, nom):
        p.locator('button[aria-label*="enu"]').first.click()
        p.wait_for_timeout(500)
        p.locator("aside a, nav a").filter(has_text=nom).first.click()
        p.wait_for_timeout(1000)

    # Hugo regarde qui travaille samedi. Écran haut : tout tient sans défiler, c'est le film qui fait défiler.
    h = ouvrir(nav, "equipe", 390, 1500, tel=True)
    aller(h, "Planning")
    prendre(h, "tel-hugo1")
    samedi = h.locator("button:visible").filter(has_text="Sam.").first
    place("t-samedi", samedi)
    samedi.click()
    h.wait_for_timeout(700)
    prendre(h, "tel-hugo2")

    # Léa demande un congé. Sa demande existe déjà dans la démo : on la retire hors champ, puis on la refait aux mêmes dates.
    t = ouvrir(nav, "equipe", 390, 1700, tel=True, lea=True)
    aller(t, "Mes congés")
    t.locator(".contenu button:visible").filter(has_text="🗑️").first.click()
    t.wait_for_timeout(900)
    for bouton in ("Supprimer", "Confirmer", "Oui"):
        b = t.get_by_role("button", name=bouton, exact=True)
        if b.count():
            b.last.click()
            t.wait_for_timeout(700)
            break
    prendre(t, "tel-lea1")
    dates = t.locator("input[type=date]:visible")
    place("t-du", dates.nth(0))
    dates.nth(0).fill("2027-02-10")
    dates.nth(1).fill("2027-02-12")
    t.locator('input[placeholder="Facultatif"]:visible').first.fill("Mariage de ma sœur")
    t.evaluate("document.activeElement.blur()")
    prendre(t, "tel-lea2")
    envoyer = t.get_by_role("button", name="Envoyer la demande")
    place("t-envoyer", envoyer)
    envoyer.click()
    t.wait_for_timeout(1000)
    prendre(t, "tel-lea3")
    place("t-envoyee", t.get_by_text("Demande envoyée").first)


VUES.mkdir(exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--lang=fr-FR"], env={**os.environ, "LANGUAGE": "fr_FR", "LANG": "fr_FR.UTF-8"})
    ordinateur(nav)
    telephones(nav)
    nav.close()
(ICI / "places.js").write_text("// Écrit par prises.py : place des éléments montrés, [x, y, largeur, hauteur] en pixels de l'appli.\nconst PLACES = " + json.dumps(places, ensure_ascii=False) + ";\n", encoding="utf8")
print(places)
