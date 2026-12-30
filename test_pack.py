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
