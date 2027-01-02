#!/usr/bin/env python3
"""Builds docs/pack and docs/index.html from kit/. Run:  python3 kit/build.py   (no dependencies)

kit/pages/   the calculators: HTML, inputs and formulas. Edit a formula here.
kit/*.js|css the shared look and behaviour. Edit once, every page changes.
kit/catalog.py  titles, questions, groups and search words.
Every page in docs/pack stays a single file with no external requests."""
import base64
import html
import json
import os
import re
import sys

KIT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KIT)
import catalog  # noqa: E402

OUT = os.path.join(os.path.dirname(KIT), "docs", "pack")
CSP = ("default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; "
       "connect-src 'none'; form-action 'none'")
SITE = "https://javiergonzalezmartinez.github.io/ops-toolkit/"
FONTS = [("Barlow", 400, "barlow-400"), ("Barlow", 600, "barlow-600"), ("Barlow Semi Condensed", 600, "barlow-semi-condensed-600")]

ICON = '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%276%27 fill=%27%2314352e%27/%3E%3Cpath d=%27M6 6h9v9H6zM17 6h9v9h-9zM6 17h9v9H6z%27 fill=%27%2323ab7e%27/%3E%3Cpath d=%27M17 17h9v9h-9z%27 fill=%27%23e8604c%27/%3E%3C/svg%3E">'


def read(*p):
    with open(os.path.join(KIT, *p), encoding="utf-8") as f:
        return f.read()


def fonts():
    out = []
    for fam, w, name in FONTS:
        with open(os.path.join(KIT, "fonts", name + ".woff2"), "rb") as f:
            b = base64.b64encode(f.read()).decode()
        out.append("@font-face{font-family:'%s';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, b))
    return "\n".join(out)


def js(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def only(src, code):
    """Keeps the shared part of a per-tool file and the entry of this tool (entries start with '  K.X00 = ')."""
    parts = re.split(r"(?m)^(?=  K\.[A-HX]\d\d = )", src)
    tail = ""
    if len(parts) > 1:
        i = parts[-1].rfind("\n  return K;")
        tail, parts[-1] = parts[-1][i:], parts[-1][:i]
    return parts[0] + "".join(p for p in parts[1:] if p.startswith("  K.%s = " % code)) + tail


def page(tool, body, scripts, css, head=""):
    return "\n".join([
        "<!doctype html>", '<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
        '<meta http-equiv="Content-Security-Policy" content="%s">' % CSP,
        "<title>%s · %s</title>" % (tool["code"], html.escape(tool["t"]["es"])),
        '<meta name="description" content="%s">' % html.escape(tool["q"]["es"], True), *([head] if head else []),
        "<style>", css, "</style>",
        "<script>document.documentElement.className='kit';addEventListener('error',function(){document.documentElement.className=''})</script>",
        "</head><body>", body, *("<script>\n%s\n</script>" % s for s in scripts), "</body></html>", ""])


def build():
    css = fonts() + "\n" + read("kit.css")
    shared = [read("viz.js"), read("shell.js"), read("xpage.js")]
    engine, heroes, retrace, extras = read("engine.js"), read("heroes.js"), read("retrace.js"), read("extras.js")
    pages = {}
    for t in catalog.tools():
        src = read("pages", t["file"] + ".html")
        meta = "var KIT_META=" + js({k: v for k, v in t.items() if k not in ("s", "g")}) + ";"
        if t["code"][0] != "X":
            s = src[src.index("<script>") + 8:]
            model = s[:s.index("/* Shared page engine")].rstrip().rstrip(";")
            scripts = [meta, model + ";", *shared, only(heroes, t["code"]), engine,
                       "HPBase.mount(HPModels.%s);document.documentElement.classList.add('ready');" % t["code"]]
            body = '<div id="app"></div><!-- datos de ejemplo ficticios / fictitious example data -->'
        else:
            body = src[src.index("<body>") + 6:src.index("<script>")].strip()
            own = src[src.index("<script>") + 8:src.rindex("</script>")].strip("\n")
            scripts = [own, meta, *shared, retrace, only(extras, t["code"]), "KX.mount(KIT_META);document.documentElement.classList.add('ready');"]
        pages[t["file"] + ".html"] = page(t, body, scripts, css)
    pages["00_Indice.html"] = index(css)
    return pages


def index(css):
    thumbs = json.loads(read("thumbs.json")) if os.path.exists(os.path.join(KIT, "thumbs.json")) else {}
    ts = catalog.tools()
    data = "var KIT_INDEX=" + js({"tools": [{k: t[k] for k in ("file", "code", "g", "t", "q", "s")} for t in ts],
                                  "groups": catalog.GROUPS, "routes": catalog.ROUTES}) + ";"
    links = "".join('<a class="tile" href="%s.html" data-c="%s"><span class="th">%s</span><b>%s</b><span class="tq">%s</span><i>%s</i></a>' % (
        t["file"], t["code"], thumbs.get(t["code"], ""), html.escape(t["t"]["es"]), html.escape(t["q"]["es"]), t["code"]) for t in ts)
    body = read("index.html").replace("<!--TILES-->", links)
    return page({"code": "Kit", "t": {"es": "91 calculadoras de fabricación"}, "q": {"es": "Calculadoras de operaciones, calidad, mantenimiento e industria digital. Sin instalación, con tus datos y en tu navegador."}},
                body, [data, read("viz.js"), read("shell.js"), read("search.js"), read("index.js")], css + "\n" + read("index.css"))


def two(tag, es, en, cls=""):
    """An element with its text in both languages; Spanish is what shows without JavaScript."""
    es, en = html.escape(es, True), html.escape(en, True)
    return '<%s%s data-es="%s" data-en="%s">%s</%s>' % (tag, ' class="%s"' % cls if cls else "", es, en, es, tag)


def home():
    """docs/index.html: the front door. Same look as the tools, one file, no external requests."""
    thumbs, ts = json.loads(read("thumbs.json")), catalog.tools()
    by = {t["file"]: t for t in ts}
    th = lambda f: '<span class="th">%s</span>' % thumbs[by[f]["code"]]
    url = lambda f: "pack/%s.html" % f
    problems = "".join('<article class="prob"><a class="pic" href="%s" tabindex="-1" aria-hidden="true">%s</a><div>%s<ul>%s</ul></div></article>' % (
        url(fs[0]), th(fs[0]), two("h3", es, en),
        "".join('<li><a href="%s">%s</a></li>' % (url(f), two("span", by[f]["t"]["es"], by[f]["t"]["en"])) for f in fs)) for es, en, fs in catalog.PROBLEMS)
    routes = "".join('<div class="route"><h3><a href="pack/00_Indice.html#r=%d">%s</a></h3><ol>%s</ol></div>' % (
        i, two("span", es, en), "".join('<li><a href="%s">%s%s</a></li>' % (url(f), th(f), two("span", by[f]["t"]["es"], by[f]["t"]["en"], "rn")) for f in fs))
        for i, (es, en, fs) in enumerate(catalog.ROUTES))
    fams = "".join('<a href="pack/00_Indice.html#f=%s"><b>%d</b>%s</a>' % (g, sum(t["g"] == g for t in ts), two("span", es, en)) for g, es, en in catalog.GROUPS)
    body = read("home.html").replace("<!--PROBLEMS-->", problems).replace("<!--ROUTES-->", routes).replace("<!--FAMILIES-->", fams)
    data = "var KIT_INDEX=" + js({"tools": [{k: t[k] for k in ("file", "code", "t", "q", "s")} for t in ts]}) + ";"
    title, desc = "91 calculadoras para tu fábrica", "Mira en qué se va un turno, cuánto cuesta tu hora y qué calculadora responde a tu problema. Gratis, sin instalar nada y con tus datos en tu navegador."
    head = "\n".join([
        '<meta property="og:type" content="website"><meta property="og:title" content="%s">' % title,
        '<meta property="og:description" content="%s">' % desc,
        '<meta property="og:url" content="%s"><meta property="og:image" content="%scalculadora.png">' % (SITE, SITE),
        '<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#14352e">',
        ICON])
    css = fonts() + "\n" + read("kit.css") + "\n" + read("index.css") + "\n" + read("home.css")
    return page({"code": "ops-toolkit", "t": {"es": title}, "q": {"es": desc}}, body, [data, read("search.js"), read("home.js")], css, head)


def plant():
    """docs/planta.html: the plant that line-sim takes from a production log, spread over the calculators."""
    title, desc = "Tu planta en las calculadoras", "Sube una vez el histórico de producción y las calculadoras de capacidad, flujo y colas se abren con los datos de tu planta."
    data = "var KIT_INDEX=" + js({"tools": [{k: t[k] for k in ("file", "t")} for t in catalog.tools()]}) + ";"
    css = "\n".join([fonts(), read("kit.css"), read("index.css"), read("home.css"), read("plant.css")])
    return page({"code": "ops-toolkit", "t": {"es": title}, "q": {"es": desc}}, read("plant.html"), [data, read("plant.js"), read("plant-page.js")], css, ICON)


if __name__ == "__main__":
    done = build()
    for name, text in done.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            f.write(text)
    with open(os.path.join(os.path.dirname(OUT), "index.html"), "w", encoding="utf-8") as f:
        f.write(home())
    with open(os.path.join(os.path.dirname(OUT), "planta.html"), "w", encoding="utf-8") as f:
        f.write(plant())
    print(len(done), "pages,", sum(len(t.encode()) for t in done.values()) // 1024, "KB")
