"""Checks on the published calculator pack (docs/pack)."""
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
