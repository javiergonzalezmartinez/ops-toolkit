"""Checks on the published calculator pack (docs/pack)."""
import importlib.util
import os
import re

PACK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs", "pack")
PAGES = 92  # 91 tools + the index


def _names():
    return sorted(f for f in os.listdir(PACK) if f.endswith(".html"))


def _read(name):
    with open(os.path.join(PACK, name), encoding="utf-8") as f:
        return f.read()


def test_pack_present():
    names = _names()
    assert len(names) == PAGES, len(names)
    assert "00_Indice.html" in names


def test_index_lists_every_page():
    links = set(re.findall(r'href="([^"#?]+\.html)"', _read("00_Indice.html")))
    missing = set(_names()) - {"00_Indice.html"} - links
    assert missing == set(), sorted(missing)


def test_links_resolve():
    names = set(_names())
    broken = []
    for name in names:
        for href in re.findall(r'href="([^"#?]+)"', _read(name)):
            if href.startswith(("http", "mailto:", "data:", "javascript:", "..", "#")):
                continue
            if href not in names:
                broken.append((name, href))
    assert broken == [], broken


def test_pages_stay_offline():
    for name in _names():
        html = _read(name)
        assert "Content-Security-Policy" in html, name
        external = re.findall(r'(?:src|href)="https?://[^"]+"', html)
        assert external == [], (name, external)


def test_pages_say_the_data_is_illustrative():
    for name in _names():
        if name == "00_Indice.html":
            continue
        html = _read(name)
        assert re.search(r"ejemplo|example", html, re.I), name


def _kit():
    spec = importlib.util.spec_from_file_location("kit_build", os.path.join(os.path.dirname(PACK), "..", "kit", "build.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_pack_is_what_the_kit_builds():
    """docs/pack is generated: a hand edit there, or a forgotten build, fails here."""
    stale = [name for name, text in _kit().build().items() if _read(name) != text]
    assert stale == [], stale


def test_formulas_reach_the_page_untouched():
    """The block with the formulas is byte for byte the one in kit/pages."""
    kit = _kit()
    for t in kit.catalog.tools():
        src, out = kit.read("pages", t["file"] + ".html"), _read(t["file"] + ".html")
        if "/*CALC*/" in src:
            block = src[src.index("/*CALC*/"):src.index("/*ENDCALC*/")]
        elif "/* Shared page engine" in src:
            block = src[src.index("<script>") + 8:src.index("/* Shared page engine")].strip().rstrip(";")
        else:
            continue
        assert block in out, t["file"]


def test_catalog_matches_the_pages():
    kit = _kit()
    tools, groups = kit.catalog.tools(), {g[0] for g in kit.catalog.GROUPS}
    files = {t["file"] for t in tools}
    assert len(tools) == len(files) == PAGES - 1
    assert all(t["g"] in groups and t["q"]["es"] and t["q"]["en"] for t in tools)
    assert all(f in files for _, _, route in kit.catalog.ROUTES for f in route)


HOME = os.path.join(os.path.dirname(PACK), "index.html")


def _home():
    with open(HOME, encoding="utf-8") as f:
        return f.read()


def test_home_is_what_the_kit_builds():
    assert _home() == _kit().home()


def test_home_links_resolve_and_loads_nothing_external():
    text, names = _home(), set(_names())
    links = set(re.findall(r'href="pack/([^"#]+)', text))
    assert len(links) > 30 and links <= names, sorted(links - names)
    local = set(re.findall(r'href="([^"#:]+)"', text))  # every link that stays on the site
    missing = sorted(h for h in local if not os.path.exists(os.path.join(os.path.dirname(HOME), h)))
    assert not missing, missing
    assert "Content-Security-Policy" in text
    assert re.findall(r'<(?:script|img|iframe)[^>]+src=|<link[^>]+href="http', text) == []
    assert "e2building" not in text  # the public page stays clear of the commercial brand


def test_home_problems_and_next_steps_are_tools():
    kit = _kit()
    files = {t["file"] for t in kit.catalog.tools()}
    assert all(es and en and len(fs) == 3 and set(fs) <= files for es, en, fs in kit.catalog.PROBLEMS)
    assert set(re.findall(r"'([A-HX]\d\d_\w+)'", kit.read("home.js"))) <= files


PLANT = os.path.join(os.path.dirname(PACK), "planta.html")


def _node(code):
    import shutil
    import subprocess
    import pytest
    if not shutil.which("node"):
        pytest.skip("node is not installed")
    kit = os.path.join(os.path.dirname(PACK), "..", "kit", "plant.js")
    r = subprocess.run(["node", "-e", "const P=require(process.argv[1]);const p=P.read(%s);const out=x=>console.log(JSON.stringify(x));%s" % code, kit],
                       capture_output=True, text=True, check=True)
    import json
    return json.loads(r.stdout)


def test_plant_page_is_built_and_loads_nothing_external():
    with open(PLANT, encoding="utf-8") as f:
        text = f.read()
    assert text == _kit().plant()
    assert "Content-Security-Policy" in text and "e2building" not in text
    assert re.findall(r'<(?:script|img|iframe)[^>]+src=|<link[^>]+href="http', text) == []
    files = {t["file"] for t in _kit().catalog.tools()}
    assert set(re.findall(r"'([A-HX]\d\d_\w+)'", _kit().read("plant.js"))) <= files


# 10 lots a week, two products by halves: half of the lots bring a changeover.
# Press: 1 machine, 40 h a week, 2 h a lot + 1 h changeover -> 10 x (2 + 0.5) / 40 = 62.5 %
# Pack: 2 machines, 40 h, 3 h a lot, one person each -> 10 x 3 / 80 = 37.5 %
# The same person runs both, 40 h a week -> 10 x (2.5 + 3) / 40 = 137.5 %
BY_HAND = ("{v:1,n:'T',t:10,l:2,a:1,b:1,p:[['A',5],['B',5]],w:[['Ana',1,40]],s:[{n:'Press',k:'p',m:1,h:2,cv:0,c:1,g:1,z:0,o:40,q:6},"
           "{n:'Rest',k:'w',h:4},{n:'Pack',k:'p',m:2,h:3,cv:0,c:0,g:1,z:0,o:40,q:1}]}")


def test_plant_load_by_hand():
    got = _node((BY_HAND, "out([p.S.map(s=>s.load),p.W.map(s=>s.load),p.top.n,p.S[1].rest])"))
    assert [round(x, 4) for x in got[0]] == [0.625, 0.375]
    assert [round(x, 4) for x in got[1]] == [1.375]
    assert got[2:] == ["Ana", 4]


def test_plant_fills_the_calculators_with_consistent_numbers():
    """Capacity and takt must give the same load as the page; the stock of the value stream, the waiting hours (Little)."""
    t = {x["file"]: x["s"] for x in _node((BY_HAND, "out(P.tools(p,(a,b)=>a,String,String))"))}
    press = t["B03_Capacidad"]["tables"]["resources"][0]
    assert abs(press["demand"] * press["cycle"] / (press["hours"] * 3600 * press["oee"]) - 0.625) < 0.002
    flow = t["B02_VSM"]
    takt = flow["scalars"]["hours"] * 3600 / flow["scalars"]["demand"]
    for row, load, wait in zip(flow["tables"]["processes"], (0.625, 0.375), (6, 5)):
        assert abs(row["tc"] / row["avail"] / takt - load) < 0.005
        assert abs(row["stock"] / flow["scalars"]["demand"] * 24 - wait) < 0.05
    assert "X50_EPEI" not in t  # that page compares four products


def test_plant_rejects_what_is_not_a_plant():
    assert _node(("{v:1,t:0,p:[],s:[]}", "out([p,P.read(null),P.read({v:2}),P.read(P.EXAMPLE).S.length])")) == [None, None, None, 6]
