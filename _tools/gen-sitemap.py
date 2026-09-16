"""Genera sitemap.xml dalle pagine, non da una lista scritta a mano.

    python _tools/gen-sitemap.py            scrive sitemap.xml
    python _tools/gen-sitemap.py --check    non scrive: esce 1 se il file e' da rifare

DA ESEGUIRE PER ULTIMO, dopo i generatori. Legge le pagine come stanno su disco.

LA REGOLA, presa da MINA RANK/.build/gen_sitemap.py:
l'unica fonte dell'URL di una pagina e' la canonical DELLA PAGINA STESSA, e
l'unica fonte del suo gruppo di lingue sono i suoi <link rel="alternate">.
Niente qui dentro compone un URL, quindi niente qui dentro puo' comporre un URL
che il sito non serve. Una lista di slug in cima a un generatore e' esattamente
il modo in cui una sitemap comincia a promettere pagine che non esistono.

IL LASTMOD VIENE DA GIT, non dal filesystem. Questa cartella sta dentro OneDrive,
e OneDrive riscrive gli mtime quando sincronizza: un lastmod preso da li' direbbe
che tutto il sito e' cambiato il giorno in cui qualcuno ha aperto il portatile.
Stessa scelta, e stessa ragione, di VillaDDenis/_tools/build_sitemap.py.

Un lastmod sempre uguale e sempre fresco e' un segnale che un crawler impara a
ignorare: le 16 URL di prima non ne avevano nessuno, che e' l'altro estremo.
"""
import io
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SKIP_DIRS = {"_tools", "_source", "node_modules", ".git", ".wrangler"}

CHECK = "--check" in sys.argv


def pages():
    out = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        for fn in filenames:
            if not fn.endswith(".html"):
                continue
            fp = os.path.join(dirpath, fn)
            rel = os.path.relpath(fp, ROOT).replace("\\", "/")
            if rel.endswith("404.html"):
                continue          # una pagina di errore non si indicizza
            out.append((rel, fp))
    return sorted(out)


def lastmod(rel):
    """La data dell'ultimo commit che ha toccato il file, in YYYY-MM-DD."""
    try:
        r = subprocess.run(["git", "log", "-1", "--format=%cs", "--", rel],
                           cwd=ROOT, capture_output=True, text=True, timeout=20)
        d = r.stdout.strip()
        return d if re.fullmatch(r"\d{4}-\d{2}-\d{2}", d) else None
    except Exception:
        return None


def build():
    entries, problems = [], []
    for rel, fp in pages():
        s = io.open(fp, encoding="utf-8", newline="").read()
        mc = re.search(r'<link rel="canonical" href="([^"]+)"', s)
        if not mc:
            problems.append(f"{rel}: nessuna canonical, non finisce in sitemap")
            continue
        alts = re.findall(r'<link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)"', s)
        entries.append((mc.group(1), alts, lastmod(rel), rel))

    # ordine stabile e leggibile: prima l'italiano, poi /en/, per URL
    entries.sort(key=lambda e: (e[0].count("/en/"), e[0]))

    L = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
         '        xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for loc, alts, mod, rel in entries:
        L.append("  <url>")
        L.append(f"    <loc>{loc}</loc>")
        for lang, href in alts:
            L.append(f'    <xhtml:link rel="alternate" hreflang="{lang}" href="{href}"/>')
        if mod:
            L.append(f"    <lastmod>{mod}</lastmod>")
        else:
            problems.append(f"{rel}: git non sa quando e' cambiata, esce senza lastmod")
        L.append("  </url>")
    L.append("</urlset>")
    return "\n".join(L) + "\n", entries, problems


def main():
    xml, entries, problems = build()
    for p in problems:
        print("  ! " + p)

    fp = os.path.join(ROOT, "sitemap.xml")
    old = io.open(fp, encoding="utf-8", newline="").read() if os.path.exists(fp) else ""

    if CHECK:
        if old == xml:
            print(f"sitemap.xml aggiornata: {len(entries)} URL")
            return 0
        print("sitemap.xml e' da rifare: python _tools/gen-sitemap.py")
        return 1

    io.open(fp, "w", encoding="utf-8", newline="\n").write(xml)
    n_mod = sum(1 for e in entries if e[2])
    print(f"sitemap.xml: {len(entries)} URL, {n_mod} con lastmod da git")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
