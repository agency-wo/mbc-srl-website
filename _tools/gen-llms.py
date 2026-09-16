"""Genera llms.txt dalle pagine.

    python _tools/gen-llms.py
    python _tools/gen-llms.py --check    non scrive: esce 1 se e' da rifare

DA ESEGUIRE PER ULTIMO, come gen-sitemap.py.

DUE REGOLE, prese da Essi/.build/gen-llms.py:

  SOLO PAGINE VIVE. L'elenco esce da quello che sta su disco e ha una canonical,
  non da una lista scritta qui. Una pagina tolta sparisce da sola.

  NESSUN FATTO CHE NON SIA SUL SITO. Ogni riga qui sotto e' il titolo, l'h1 o la
  description di una pagina vera. Non si riassume, non si abbellisce e non si
  aggiunge niente che un lettore non troverebbe aprendo quella pagina. Un file
  pensato per essere letto da una macchina e' il posto piu' facile in cui far
  entrare una frase che nessuno ha approvato.

I dati dell'azienda vengono dal JSON-LD della home, cioe' dalla stessa fonte che
la pagina pubblica gia', non da una copia tenuta qui.
"""
import io
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SKIP_DIRS = {"_tools", "_source", "node_modules", ".git", ".wrangler"}
CHECK = "--check" in sys.argv

ORDINE = ["/", "/soluzioni/", "/catalogo/", "/progetti/", "/chi-siamo/", "/contatti/",
          "/privacy/", "/cookie/"]


def testo(s):
    s = re.sub(r"<br\s*/?>", " ", s)   # senza questo, "benessere,<br>oggi" diventa "benessere,oggi"
    s = re.sub(r"<[^>]+>", "", s)
    s = re.sub(r"&#(\d+);", lambda m: chr(int(m.group(1))), s)
    for e, ch in (("&rsquo;", "’"), ("&agrave;", "à"), ("&egrave;", "è"),
                  ("&ugrave;", "ù"), ("&ograve;", "ò"), ("&igrave;", "ì"),
                  ("&eacute;", "é"), ("&mdash;", "—"), ("&amp;", "&"),
                  ("&nbsp;", " "), ("&Oslash;", "Ø"), ("&sup2;", "²")):
        s = s.replace(e, ch)
    return " ".join(s.split())


def pagine():
    out = []
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in SKIP_DIRS and not d.startswith(".")]
        for f in fn:
            if not f.endswith(".html") or f.endswith("404.html"):
                continue
            fp = os.path.join(dp, f)
            s = io.open(fp, encoding="utf-8", newline="").read()
            mc = re.search(r'<link rel="canonical" href="([^"]+)"', s)
            if not mc:
                continue
            h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
            d = re.search(r'<meta name="description" content="([^"]*)"', s)
            out.append({
                "url": mc.group(1),
                "h1": testo(h1.group(1)) if h1 else "",
                "desc": testo(d.group(1)) if d else "",
            })
    return out


def azienda():
    """Nome, descrizione e recapiti dal JSON-LD della home, non da una copia."""
    s = io.open(os.path.join(ROOT, "index.html"), encoding="utf-8", newline="").read()
    for chunk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        for n in json.loads(chunk).get("@graph", []):
            if str(n.get("@id", "")).endswith("#business"):
                return n
    raise SystemExit("  ! index.html non pubblica il nodo #business")


def build():
    az = azienda()
    host = az["url"].rstrip("/")
    byurl = {p["url"]: p for p in pagine()}

    L = ["# %s (%s)" % (az["name"], az["legalName"]), ""]
    L.append("> " + az["description"])
    L.append("")
    L.append("Sito in due lingue: italiano su %s/, inglese su %s/en/." % (host, host))
    L.append("P.IVA %s. Telefono %s. Email %s." % (az["taxID"], az["telephone"], az["email"]))
    L.append("")

    def sezione(titolo, prefisso, ordine):
        rows = []
        for path in ordine:
            p = byurl.get(host + path)
            if not p:
                continue
            rows.append("- [%s](%s): %s" % (p["h1"] or p["url"], p["url"], p["desc"]))
        for u, p in sorted(byurl.items()):
            want = u.startswith(host + "/en/") if prefisso else not u.startswith(host + "/en/")
            if want and not any(u in r for r in rows):
                rows.append("- [%s](%s): %s" % (p["h1"] or u, u, p["desc"]))
        if rows:
            L.append("## " + titolo)
            L.append("")
            L.extend(rows)
            L.append("")

    sezione("Pagine (italiano)", "", ORDINE)
    en_ordine = ["/en/", "/en/solutions/", "/en/catalogue/", "/en/projects/",
                 "/en/about/", "/en/contact/", "/en/privacy/", "/en/cookie/"]
    sezione("Pages (English)", "/en/", en_ordine)

    L.append("## Note")
    L.append("")
    L.append("- Il catalogo 2026 e' un PDF pubblico: %s/assets/pdf/mbc-catalogo-2026.pdf" % host)
    L.append("- Non sono pubblicati prezzi: i progetti si quotano su misura.")
    L.append("")
    return "\n".join(L)


def main():
    txt = build()
    fp = os.path.join(ROOT, "llms.txt")
    old = io.open(fp, encoding="utf-8", newline="").read() if os.path.exists(fp) else ""
    if CHECK:
        if old == txt:
            print("llms.txt aggiornato")
            return 0
        print("llms.txt e' da rifare: python _tools/gen-llms.py")
        return 1
    io.open(fp, "w", encoding="utf-8", newline="\n").write(txt)
    print("llms.txt: %d righe" % len(txt.splitlines()))
    return 0


if __name__ == "__main__":
    sys.exit(main())
